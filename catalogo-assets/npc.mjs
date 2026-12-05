const $=id=>document.getElementById(id);
const cache=new Map();
const ids={noctis:'Noctis Eclipse',quimi:'QuimiCraft',raio:'animacoes/rpg_raio_atomico',hotel:'animacoes/hotel-alchy',voices:'VOICES',echo:'ECHOBOUND'};
const $kind=$('kind'),$name=$('name'),$project=$('project'),$visual=$('visual'),$status=$('status');
let model, project=ids.noctis, type='', style={}, serial=0, artFactory, angle=16;
const title=s=>String(s??'').trim().slice(0,70);
const labelOf=s=>window.WB_I18N?.label(s)||s;
const option=(v,text=v)=>new Option(text,v);
const element=(tag,text)=>Object.assign(document.createElement(tag),text===undefined?{}:{textContent:text});
const randomFrom=(a,rng=Math.random)=>a[Math.floor(rng()*a.length)];
const randomType='@aleatorio';
const enumField=(label,values)=>({label,choices:values});
const swatchField=(label,values)=>({label,choices:values,swatches:true});
const choice=(value,label=value,color='')=>({value,label,color});
const floatHue=s=>/^#[\da-f]{6}$/i.test(s);
const noop=()=>null;
const loadedScripts=new Map();
function script(url){
  if(loadedScripts.has(url))return loadedScripts.get(url);
  const request=new Promise((resolve,reject)=>{
    const node=element('script'),timer=setTimeout(()=>failed(),25000);
    function failed(){clearTimeout(timer);node.remove();reject(Error('Não consegui carregar '+decodeURI(url)));}
    node.src=url;node.onload=()=>{clearTimeout(timer);resolve()};node.onerror=failed;document.head.append(node);
  }).catch(error=>{loadedScripts.delete(url);throw error;});
  loadedScripts.set(url,request);return request;
}
const paths={
  Noctis:['config','data','i18n-ptbr','portrait-presets','character-art'].map(name=>'../Noctis%20Eclipse/js/'+name+'.js'),
  Quimi:['../QuimiCraft/assets/three.min.js','../QuimiCraft/js/arsenal.js','../QuimiCraft/js/player-models.js']
};
const noctisControls=[['portrait','Retrato',''],['skin','Pele ou pelagem','skin'],['eyes','Cor dos olhos','eyes'],['eyeGlow','Brilho dos olhos','eyeGlow'],['hairColor','Cor do cabelo / crina','hairColor'],['marking','Marcas','markings'],['accessory','Acessório','accessories'],['metal','Metal','metals'],['accent','Destaques','accents'],['background','Fundo','backgrounds']];
const noctisSwatches=new Set(['skin','eyes','hairColor','metal','accent']);
async function createNoctis(){
  for(const url of paths.Noctis)await script(url+(url.endsWith('/portrait-presets.js')?'?npc=5':'?npc=3'));
  const original=window.WB_CHARACTER_ART;
  if(!original?.render)throw Error('Retratos do Noctis Eclipse indisponíveis.');
  const types={moonborn:'Moonborn · lobisomem',bloodbound:'Bloodbound · vampiro'};
  return {
    types,mode:'Retrato SVG',source:'Retratos e personalização nativos do Noctis Eclipse.',
    fields(kind){
      return Object.fromEntries(noctisControls.map(([key,label,source])=>[
        key,key==='portrait'?enumField(label,original.presetOptions(kind).map(p=>choice(p.id,labelOf(p.label)))):
          (noctisSwatches.has(key)?swatchField:enumField)(label,original.optionsFor(source,kind).map(s=>choice(s.toLowerCase(),labelOf(s),original.swatchStyle(source,s,kind))))
      ]));
    },
    defaults:kind=>original.defaultAppearance(kind),
    random(kind,rng){return Object.fromEntries(Object.entries(this.fields(kind)).map(([key,field])=>[key,randomFrom(field.choices,rng)?.value]));},
    normalize:(kind,v)=>original.normalizeAppearance(v,kind),
    preview(out,kind,v){
      const markup=element('template');
      markup.innerHTML=original.render({faction:kind,appearance:v},'full');
      const svg=markup.content.querySelector('svg');
      if(!svg||!svg.hasAttribute('viewBox'))throw Error('A prévia SVG não abriu.');
      svg.setAttribute('role','img');svg.setAttribute('aria-label',types[kind]);svg.setAttribute('width','100%');svg.setAttribute('height','100%');svg.setAttribute('preserveAspectRatio','xMidYMid meet');
      // Os presets vêm dentro de dois spans do jogo; o painel dimensiona o próprio SVG.
      out.replaceChildren(svg);
      return {art:async()=>{const copy=svg.cloneNode(true),vb=svg.viewBox.baseVal;copy.setAttribute('width',String(vb.width));copy.setAttribute('height',String(vb.height));return {mime:'image/svg+xml',ext:'svg',data:new XMLSerializer().serializeToString(copy)};}};
    }
  };
}
const quimiLabels={skin:'Tom de pele',hair:'Cor do cabelo',coat:'Cor da roupa',accent:'Cor dos detalhes',pants:'Cor da calça',hairStyle:'Penteado',silhouette:'Silhueta',badge:'Insígnia',outfit:'Traje',beard:'Barba',shoes:'Calçado'};
const quimiOrder=['silhouette','skin','hairStyle','hair','beard','outfit','coat','accent','pants','shoes','badge'];
const quimiBase={skin:2,hair:1,coat:0,accent:0,pants:0,hairStyle:0,silhouette:0,badge:0,outfit:0,beard:0,shoes:0};
async function createQuimi(){
  const raw=await fetch('./npc-quimicraft.json').then(r=>{if(!r.ok)throw Error('Opções do QuimiCraft indisponíveis.');return r.json()});
  for(const url of paths.Quimi)await script(url);
  const T=window.THREE;
  const native=window.QuimiCraftModels.create(T,{blocks:{},block:{},atlas:{texture:null},texFor:noop,uvTile:noop,itemColor:()=>0xffffff,shadows:()=>false,detailedBlockMiniature:noop,produceMiniature:noop});
  const material=()=>new T.MeshLambertMaterial({color:0xffffff});
  const mats=Object.fromEntries(['skin','skinLight','skinShade','sleeve','coat','coatShade','pants','hair','boot'].map(k=>[k,material()]));
  const avatar=native.avatar(mats);
  const badgeMarks=[];
  avatar.root.traverse(part=>{if(part.userData.aura)badgeMarks.push(part)});
  let r,scene,cam;
  function init(){
    if(r)return;
    r=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power',preserveDrawingBuffer:true});
    r.setPixelRatio(1);
    r.domElement.setAttribute('aria-label','Modelo 3D do QuimiCraft');
    scene=new T.Scene();scene.background=new T.Color('#323940');
    cam=new T.PerspectiveCamera(36,1,.03,40);
    const hemi=new T.HemisphereLight(0xfff5df,0x85a9bf,1.12), key=new T.DirectionalLight(0xffeacb,1.05), rim=new T.DirectionalLight(0xa6ddff,.60);
    key.position.set(-3,4,-5);rim.position.set(3,2,2);scene.add(hemi,key,rim,new T.GridHelper(7,21,0x859299,0x525e64),avatar.root);
  }
  function paint(v){
    const col=(target,c,shift=0)=>{mats[target].color.set(c);if(shift)mats[target].color.offsetHSL(0,0,shift);};
    const o=raw.options; col('skin',o.skin[v.skin]);col('skinLight',o.skin[v.skin],.12);col('skinShade',o.skin[v.skin],-.1);
    col('sleeve',o.accent[v.accent]);col('coat',o.coat[v.coat]);col('coatShade',o.coat[v.coat],-.13);col('pants',o.pants[v.pants]);col('hair',o.hair[v.hair]);col('boot','#40382f');
    avatar.setAppearance(v);
    if(v.badge===-1)for(const mark of badgeMarks)mark.visible=false;
  }
  function draw(out){
    if(!r||!out.contains(r.domElement))return;
    const width=Math.min(900,Math.max(240,out.clientWidth)), height=Math.min(720,Math.max(260,out.clientHeight)), a=angle*Math.PI/180;
    r.setSize(width,height,false);cam.aspect=width/height;
    const distance=3.9*Math.max(1,0.9/cam.aspect);
    cam.position.set(Math.sin(a)*distance,1.44,-Math.cos(a)*distance);cam.lookAt(0,1.04,0);cam.updateProjectionMatrix();r.render(scene,cam);
  }
  return {
    types:Object.fromEntries(Object.entries(raw.types).map(([k,v])=>[k,v.name])),
    mode:'Modelo 3D',source:'Estilos inspirados nos tipos reais da vila, aplicados ao modelo personalizável do QuimiCraft; não são cópias dos NPCs da campanha.',
    fields(){return Object.fromEntries(quimiOrder.map(k=>{const vals=raw.options[k],colors=floatHue(vals[0]);const choices=vals.map((s,i)=>choice(String(i),colors?('Tom '+(i+1)+' · '+s):s,colors?s:''));if(k==='badge')choices.unshift(choice('-1','Sem insígnia'));return [k,(colors?swatchField:enumField)(quimiLabels[k],choices)];}));},
    defaults:kind=>({...quimiBase,...raw.types[kind].base}),
    random(kind,rng){return Object.fromEntries(quimiOrder.map(key=>[key,Math.floor(rng()*(raw.options[key].length+(key==='badge'?1:0)))-(key==='badge'?1:0)]));},
    normalize(kind,v){const base=this.defaults(kind);return Object.fromEntries(quimiOrder.map(k=>{const i=Number(v?.[k]);return [k,(k==='badge'&&i===-1)||(Number.isInteger(i)&&i>=0&&i<raw.options[k].length)?i:base[k]];}));},
    preview(out,kind,v){
      init();paint(v);out.replaceChildren(r.domElement);draw(out);
      return {draw:()=>draw(out),art:async()=>{draw(out);return {mime:'image/png',ext:'png',data:await new Promise((resolve,reject)=>r.domElement.toBlob(b=>b?resolve(b):reject(Error('Não foi possível gerar o PNG.')),'image/png'))};}};
    }
  };
}
const sprTypes={
 professor:{name:'Professor',skin:'#d39a68',coat:'#5c7a9c',accent:'#dab874'},
 assistant:{name:'Assistente',skin:'#d3a478',coat:'#5364a5',accent:'#e0bf5f'},
 technician:{name:'Técnico',skin:'#b57c55',coat:'#319480',accent:'#d5ad58'},
 student:{name:'Estudante',skin:'#b58a72',coat:'#844eaa',accent:'#edce65'},
 researcher:{name:'Pesquisador',skin:'#d1a884',coat:'#3e6892',accent:'#6cd5b9'},
 scientist:{name:'Cientista',skin:'#d7ab81',coat:'#d1d8e2',accent:'#376f98'},
 caretaker:{name:'Zelador',skin:'#a8775c',coat:'#796f57',accent:'#91bf76'}
};
const spriteDirection=[choice('down','Frente'),choice('right','Direita'),choice('left','Esquerda'),choice('up','Costas')];
async function createRaio(){
  const {createRaioAprendiz}=await import('./npc-raio-aprendiz.mjs');
  const aprendiz=createRaioAprendiz();
  const {drawNpcAsset}=await import('./proc-raio-native.mjs');
  if(!drawNpcAsset)throw Error('Prévias de NPC do Raio Atômico indisponíveis.');
  const buffer=element('canvas');buffer.width=16;buffer.height=16;const ctx=buffer.getContext('2d');
  const sprites={
    types:Object.fromEntries(Object.entries(sprTypes).map(([k,v])=>[k,v.name])),mode:'Sprite 2D',source:'Estilos e desenho em pixels originais do RPG Raio Atômico, com cores personalizáveis.',
    fields(){return {skin:{label:'Tom de pele',color:true},coat:{label:'Cor da roupa',color:true},accent:{label:'Cor dos detalhes',color:true},direction:enumField('Direção',spriteDirection)};},
    defaults:kind=>({...Object.fromEntries(['skin','coat','accent'].map(k=>[k,sprTypes[kind][k]])),direction:'down'}),
    random(kind,rng){const d=this.defaults(kind);for(const k of ['skin','coat','accent'])d[k]=randomFrom(Object.values(sprTypes),rng)[k];return {...d,direction:randomFrom(spriteDirection,rng).value};},
    normalize(kind,v){const d=this.defaults(kind);for(const k of ['skin','coat','accent'])if(floatHue(v?.[k]))d[k]=v[k];if(spriteDirection.some(s=>s.value===v?.direction))d.direction=v.direction;return d;},
    preview(out,kind,v){
      ctx.clearRect(0,0,16,16);
      drawNpcAsset(ctx,{style:kind,skin:v.skin,coat:v.coat,accent:v.accent},{direction:v.direction,moving:false,time:0},0,0);
      const draw=element('canvas');draw.width=288;draw.height=288;draw.className='pixel-preview';draw.setAttribute('aria-label','Sprite do Raio Atômico');
      const to=draw.getContext('2d');to.imageSmoothingEnabled=false;to.drawImage(buffer,0,0,288,288);out.replaceChildren(draw);
      return {art:async()=>({mime:'image/png',ext:'png',data:await new Promise(resolve=>draw.toBlob(resolve,'image/png'))})};
    }
  };
  return {
    ...sprites,
    types:{aprendiz:"Aprendiz · personagem personalizável",...sprites.types},
    source:"Aprendiz com o editor nativo do jogo; NPCs clássicos também disponíveis.",
    ...Object.fromEntries(["fields","defaults","random","normalize"].map(method=>[method,(kind,...args)=>(kind==="aprendiz"?aprendiz:sprites)[method](kind,...args)])),
    preview(out,kind,v){return (kind==="aprendiz"?aprendiz:sprites).preview(out,kind,v);}
  };
}
async function createHotel(){
  const {loadHotelNative}=await import('./proc-hotel-native.mjs');
  const kit=await loadHotelNative();
  const {defaultCharacter:base,characterChoices:lists,characterLabels:names,characterColors:palette,characterAnimations}=kit;
  const J=kit.jsx.jsx, JJ=kit.jsx.jsxs;
  if(!base||!lists?.top?.length||!kit.character)throw Error('Editor de visitantes do Hotel Alchy indisponível.');
  const topName=k=>names.top?.[k]||k;
  const types=Object.fromEntries(lists.top.map(k=>[k,topName(k)]));
  const choicesTable=[
    ['hairStyle','Penteado','hair'],['eyeStyle','Expressão dos olhos','eye'],['eyeShape','Formato dos olhos','eyeShape'],
    ['noseStyle','Nariz','nose'],['chinStyle','Queixo','chin'],['mouthStyle','Expressão da boca','mouth'],['facialHair','Barba','facialHair'],['accessory','Acessório','accessory']
  ];
  const colorTable=[['skinColor','Tom de pele','skin'],['eyeColor','Cor dos olhos','eye'],['hairColor','Cor do cabelo','hair'],['topColor','Cor da roupa','clothes'],['pantsColor','Cor da calça','clothes'],['shoesColor','Cor dos sapatos','shoes']];
  const labels=(key, values)=>values.map(v=>choice(v,names[key]?.[v]||v));
  const anims=Array.isArray(characterAnimations)?characterAnimations.filter(x=>x?.id).map(x=>choice(x.id,x.lb||x.label||x.id)):[];
  const motion=[choice('idle','Em repouso'),...anims.filter(x=>x.value!=='idle')];
  const fields={
   bodyType:enumField('Silhueta',[choice('masculine','Masculina'),choice('feminine','Feminina')]),
   ...Object.fromEntries(choicesTable.filter(([, ,key])=>Array.isArray(lists[key])&&lists[key].length).map(([id,text,key])=>[id,enumField(text,labels(key,lists[key]))])),
   ...Object.fromEntries(colorTable.map(([id,text,key])=>[id,(Array.isArray(palette[key])&&palette[key].length)?swatchField(text,palette[key].map((v,i)=>choice(v,'Tom '+(i+1)+' · '+v,v))):{label:text,color:true}])),
   action:enumField('Movimento',motion)
  };
  let root,node;
  const defaults=kind=>({...base,topStyle:kind,action:'idle'});
  return {
    types,mode:'Modelo 3D',source:'Avatar, roupas, acessórios e movimentos nativos do Hotel Alchy. O tipo escolhe o traje-base; arraste na prévia para girar.',
    fields:()=>fields,defaults,
    random(kind,rng){
      const data=defaults(kind);for(const [key,f] of Object.entries(fields))if(f.choices?.length&&key!=='action')data[key]=randomFrom(f.choices,rng).value;return data;
    },
    normalize(kind,v){
      const data=defaults(kind);
      for(const [key,f] of Object.entries(fields)){if(f.choices?.some(c=>c.value===v?.[key])||f.color&&floatHue(v?.[key]))data[key]=v[key];}
      return data;
    },
    release(){if(root){root.unmount();root=null;node=null;}},
    preview(out,kind,v){
      if(!root){node=element('div');node.className='hotel-scene';out.replaceChildren(node);root=kit.root.createRoot(node);}
      const {action,...customization}=v;
      root.render(JJ(kit.canvas,{camera:{position:[.06,1.22,3.05],fov:36},dpr:1,gl:{preserveDrawingBuffer:true,antialias:true,powerPreference:'low-power'},children:[
        J('color',{attach:'background',args:['#323940']}),
        J('ambientLight',{intensity:1.3}),
        J('hemisphereLight',{args:['#fce5ba','#8bacc3',1.0]}),
        J('directionalLight',{position:[4,7,5],intensity:2.0}),
        J('gridHelper',{args:[6,18,'#859299','#525e64']}),
        J(kit.character,{previewMode:true,action:action||'idle',position:[0,0,0],customization}),
        J(kit.controls,{target:[0,.84,0],enableZoom:true,enablePan:false})
      ]}));
      return {art:async()=>{const c=node?.querySelector('canvas');if(!c)throw Error('Aguarde a prévia carregar.');return {mime:'image/png',ext:'png',data:await new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(Error('PNG não disponível')),'image/png'))};}};
    }
  };
}

const builders={[ids.noctis]:createNoctis,[ids.quimi]:createQuimi,[ids.raio]:createRaio,[ids.hotel]:createHotel,[ids.voices]:async()=>{const {createVoicesNpc}=await import('./npc-voices.mjs?v=2');return createVoicesNpc(script);},[ids.echo]:async()=>{const {createEchoNpc}=await import('./npc-echo.mjs');return createEchoNpc();}};
async function make(id){
 if(!cache.has(id)){const p=builders[id]();cache.set(id,p);try{return await p}catch(err){cache.delete(id);throw err}}return cache.get(id);
}
function caption(){ $('caption').textContent=title($name.value)||model?.types[type]||''; }
function redraw(){
 if(!model)return false;
 try{artFactory=model.preview($visual,type,style);$('art').disabled=!artFactory?.art;caption();return true;}
 catch(error){console.error(error);artFactory=null;$visual.replaceChildren(element('p','Prévia indisponível.'));$('art').disabled=true;
  $status.textContent=/WebGL|context/i.test(error.message)?'O navegador não conseguiu abrir a prévia 3D. Tente outro navegador ou escolha um jogo 2D.':('Não consegui abrir a prévia: '+error.message);
  $('retry').hidden=false;return false;}
}
function controls(){
 const boxes=[];
 for(const [key,field] of Object.entries(model.fields(type))){
   if(!field.color&&!field.choices.length)continue;
   const label=element('label',field.label), group=element('span');group.className='control';
   if(field.color){
     const input=element('input');input.type='color';input.id='npc-setting-'+key;input.name=input.id;input.autocomplete='off';label.htmlFor=input.id;input.value=style[key];input.oninput=()=>{style=model.normalize(type,{...style,[key]:input.value});redraw();};
     group.append(input);
   }else{
     const input=element('select'), swatch=element('span');input.id='npc-setting-'+key;input.name=input.id;input.autocomplete='off';label.htmlFor=input.id;swatch.className='swatch';swatch.setAttribute('aria-hidden','true');
     input.replaceChildren(...field.choices.map(v=>option(v.value,v.label)));input.value=String(style[key]); 
     const sync=()=>{if(field.swatches)swatch.style.background=field.choices.find(v=>String(v.value)===input.value)?.color||'#66717c'};
     input.onchange=()=>{style=model.normalize(type,{...style,[key]:input.value});sync();redraw();};
     group.append(input);if(field.swatches)group.append(swatch);sync();
   }
   label.append(group);boxes.push(label);
 }
 $('choices').replaceChildren(...boxes);
}
async function selectProject(id,kind='',values=null){
 const k=++serial;model?.release?.();model=null;artFactory=null;project=id;$('retry').hidden=true;
 $('fields').disabled=true;$kind.disabled=true;$('art').disabled=true;$('json').disabled=true;$('reset').disabled=true;$('shuffle').disabled=true;
 $('source').textContent='';$('mode').textContent='';$('angle-row').hidden=true;$kind.replaceChildren();$('choices').replaceChildren();$visual.replaceChildren(element('p','Carregando prévia…'));$status.textContent='Carregando modelos…';
 try{
   const m=await make(id);if(k!==serial)return false;
   model=m;type=Object.hasOwn(m.types,kind)?kind:Object.keys(m.types)[0];
   style=values?m.normalize(type,values):m.defaults(type);
   $kind.replaceChildren(...Object.entries(m.types).map(([id,name])=>option(id,name)),option(randomType,'Aleatório'));$kind.value=type;
   $('mode').textContent=m.mode;$('source').textContent=m.source;$('angle-row').hidden=id!==ids.quimi;
   $('fields').disabled=false;$kind.disabled=false;$('json').disabled=false;$('reset').disabled=false;$('shuffle').disabled=false;controls();if(redraw())$status.textContent='';return true;
 }catch(error){if(k===serial){$visual.replaceChildren(element('p','Prévia indisponível.'));$status.textContent=error.message;$('retry').hidden=false;}return false;}
}
function download(data,mime,name){
 const blob=data instanceof Blob?data:new Blob([data],{type:mime});
 const url=URL.createObjectURL(blob), a=element('a');a.href=url;a.download=name;
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
const baseName=()=>((title($name.value)||model?.types[type]||'npc').normalize('NFD').replace(/\p{Diacritic}/gu,'').replace(/[^a-z0-9]+/gi,'-').replace(/^-|-$/g,'').toLowerCase()||'npc');
$project.onchange=()=>selectProject($project.value);
function withPreviewDirection(next,previous){
 return previous?.direction===undefined?next:{...next,direction:previous.direction};
}
function rollAppearance(kind,previous=null,rng=Math.random,view=previous){
 const before=JSON.stringify(previous);
 let result;
 for(let i=0;i<6;i++){
   result=model.normalize(kind,withPreviewDirection(model.random(kind,rng),view));
   if(JSON.stringify(result)!==before)return result;
 }
 for(const [key,field] of Object.entries(model.fields(kind))){
   if(key==='direction')continue;
   const different=field.choices?.find(c=>String(c.value)!==String(result[key]));
   if(!different)continue;
   const next=model.normalize(kind,{...result,[key]:different.value});
   if(JSON.stringify(next)!==before)return next;
 }
 return result;
}
$kind.onchange=()=>{
 if(!model)return;
 if($kind.value===randomType){
   const types=Object.keys(model.types),other=types.filter(k=>k!==type);
   type=randomFrom(other.length?other:types);
   $kind.value=type;
   style=rollAppearance(type,null,Math.random,style);
   controls();if(redraw())$status.textContent='Tipo e aparência sorteados: '+model.types[type]+'.';
   return;
 }
 if(!Object.hasOwn(model.types,$kind.value))return;
 type=$kind.value;style=model.normalize(type,withPreviewDirection(model.defaults(type),style));controls();if(redraw())$status.textContent='';
};
$name.oninput=caption;
$('angle').oninput=e=>{angle=Number(e.target.value);artFactory?.draw?.();};
$('retry').onclick=()=>selectProject(project,type,model?style:null);
$('shuffle').onclick=()=>{if(model){style=rollAppearance(type,style);controls();if(redraw())$status.textContent='Nova aparência gerada.';}};
$('reset').onclick=()=>{if(model){style=model.normalize(type,withPreviewDirection(model.defaults(type),style));controls();if(redraw())$status.textContent='Aparência padrão restaurada.';}};
$('json').onclick=()=>{
 if(!model)return;
 const npc={format:'devilsir.catalog.npc',version:1,project,type,name:title($name.value)||model.types[type],appearance:style,visual:model.mode,previewAngle:angle};
 download(JSON.stringify(npc,null,2)+'\n','application/json',baseName()+'.npc.json');$status.textContent='Ficha JSON exportada.';
};
$('art').onclick=async()=>{
 if(!artFactory?.art)return;
 try{const res=await artFactory.art();if(!res?.data)throw Error('imagem vazia');download(res.data,res.mime,baseName()+'.'+res.ext);$status.textContent='Arte exportada.';}
 catch(error){$status.textContent='Não foi possível exportar a arte.';}
};
$('import').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;
 try{
   if(f.size>131072)throw Error('O arquivo é maior que uma ficha.');
   const j=JSON.parse(await f.text());if(j.format!=='devilsir.catalog.npc'||j.version!==1||!Object.hasOwn(builders,j.project))throw Error('Formato de ficha desconhecido.');
   const m=await make(j.project);if(!Object.hasOwn(m.types,j.type))throw Error('Tipo de personagem não reconhecido.');
   $project.value=j.project;$name.value=title(j.name);
   angle=typeof j.previewAngle==='number'?Math.min(180,Math.max(-180,j.previewAngle)):16;$('angle').value=String(angle);
   if(await selectProject(j.project,j.type,j.appearance))$status.textContent='Ficha aberta.';
 }catch(error){$status.textContent=error.message;}
 finally{e.target.value='';}
};
new ResizeObserver(()=>artFactory?.draw?.()).observe($visual);
selectProject(project);
