// Use the native VOICES Salon renderer with an isolated, read-only adapter.
// Bootstrap no game world, profiles, audio, or storage.
const base = new URL('../VOICES/', import.meta.url);
const jp = (...items) => new URL(items.join('/'), base);
const none = () => {};
const types = {nia:'Nia',leo:'Leo',taina:'Tainá',sol:'Sol'};
const directions = [['0','Frente'],['1','Esquerda'],['2','Direita'],['3','Costas']];
const colorLabels = {
  top:'Cor da parte de cima',bottom:'Cor da parte de baixo',hair:'Cor do cabelo',band:'Cor da faixa',
  glasses:'Cor dos óculos',scarf:'Cor do lenço',headwear:'Cor do turbante ou gorro',
  paint:'Cor da pintura',paintAccent:'Detalhe da pintura',pano:'Cor do pano',earrings:'Cor dos brincos',
  necklace:'Cor do colar',bracelets:'Cor das pulseiras'
};
const htmlEscape = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const select = (label,rows) => ({label,choices:rows.map(([value,label,color])=>({value,label,color}))});
const swatches = (label,rows) => ({...select(label,rows),swatches:true});
const pick = (rows,rng) => rows[Math.floor(rows.length*rng())];

let isolatedRuntime;
export async function createVoicesNpc(loadScript){
  const V=window.V=isolatedRuntime??={
    Assets:{sprite:none,spritePart:none,addLoader:none,image:()=>new Image(),errors:[]},
    Animations:{draw:none},Player:{render:none},Hooks:{around:none},Cozy:{},Progress:{character:none},
    Game:{customize:none},NewPlayableCharacters:[],AssetLoader:{register:none},settings:{reducedMotion:true},
    clamp:(x,min,max)=>Math.min(max,Math.max(min,x)),escape:htmlEscape
  };
  for(const name of ['optimized-images','image-delivery-data','salon-culture-data','salon-art-data','salon-culture-art','salon-fit-data','player-appearance']){
    const script=jp('js',name+'.js');
    script.searchParams.set('npc',name==='player-appearance'?'iris-art3':'1');
    await loadScript(script.href);
  }
  const A=V.Appearance, D=V.SalonArtData;
  if(!A?.draw||!D?.files?.length)throw Error('O editor de visual do VOICES não carregou.');
  const assetRecords = new Map(D.files.map(f=>[f.id,f]));
  const pending = new Map();
  function load(id){
    if(A.images.has(id)||!assetRecords.has(id))return Promise.resolve();
    if(pending.has(id))return pending.get(id);
    const f=assetRecords.get(id),url=new URL(f.file,base);
    url.searchParams.set('v',f.cacheVersion||'20261029-fit1');
    const loading=new Promise((resolve,reject)=>{
      const image=new Image();
      const timer=setTimeout(()=>failed(),12000);
      function failed(){clearTimeout(timer);image.onload=image.onerror=null;reject(Error('Não consegui carregar a arte do VOICES: '+id));}
      image.onload=()=>{clearTimeout(timer);A.images.set(id,image);resolve();};
      image.onerror=failed;image.src=V.ImageFormats.resolve(url.href);
    }).finally(()=>pending.delete(id));
    pending.set(id,loading);
    return loading;
  }
  function rawLook(value,kind){
    const base=A.defaults(kind),colors={},accessories={};
    for(const key of Object.keys(base.colors))colors[key]=value?.['color-'+key]??base.colors[key];
    for(const [key] of A.accessories){
      const v=value?.['accessory-'+key];accessories[key]=v===undefined?base.accessories[key]===true:v==='sim';
    }
    return A.normalise({enabled:true,outfit:value?.outfit??base.outfit,hair:value?.hair??base.hair,headwear:value?.headwear??base.headwear,facepaint:value?.facepaint??base.facepaint,colors,accessories},kind);
  }
  function flat(look,direction='0'){
    return {outfit:look.outfit,hair:look.hair,headwear:look.headwear,facepaint:look.facepaint,direction,
      ...Object.fromEntries(Object.entries(look.colors).map(([k,v])=>['color-'+k,v])),
      ...Object.fromEntries(Object.entries(look.accessories).map(([k,v])=>['accessory-'+k,v?'sim':'nao']))};
  }
  function defaults(kind){return flat(rawLook(null,kind));}
  function fields(kind){
    const f={outfit:select('Roupa',A.outfits),hair:select('Penteado',A.hairs),
      headwear:select('Turbante ou gorro',A.headwear),facepaint:select('Pintura facial',A.paints),
      direction:select('Direção',directions)};
    for(const [key,name] of A.accessories)f['accessory-'+key]=select(name,[['nao','Não'],['sim','Sim']]);
    for(const [key,value] of Object.entries(A.defaults(kind).colors)){
      const swatchOptions=[[value,'Original',value],...A.palette.filter(([hex])=>hex!==value).map(([hex,n])=>[hex,n,hex])];
      f['color-'+key]=swatches(colorLabels[key]||key,swatchOptions);
    }
    return f;
  }
  function normalize(kind,value){
    const options=fields(kind), allowed={};
    for(const [key,f] of Object.entries(options))if(f.choices.some(c=>c.value===value?.[key]))allowed[key]=value[key];
    return flat(rawLook(allowed,kind),allowed.direction);
  }
  function random(kind,rng){
    const v=defaults(kind);
    for(const [key,f] of Object.entries(fields(kind))){
      if(key.startsWith('accessory-'))v[key]=rng()<.28?'sim':'nao';
      else if(key==='headwear'||key==='facepaint')v[key]=rng()<.58?'none':pick(f.choices,rng).value;
      else v[key]=pick(f.choices,rng).value;
    }
    if(v.headwear!=='none')v['accessory-band']='nao';
    return v;
  }
  function forLook(look){
    const ids=['base','skin','top','bottom'].map(s=>'avatar-'+look.outfit+'-'+s);
    ids.push('face-protect-'+look.outfit,'face-mask-'+look.outfit);
    if(look.headwear!=='none')ids.push('headwear-'+look.headwear);
    else if(look.hair!=='none')ids.push('hair-'+look.hair);
    if(look.facepaint!=='none')ids.push('paint-'+look.facepaint+'-primary','paint-'+look.facepaint+'-accent');
    for(const [id,value] of Object.entries(look.accessories))if(value)ids.push('accessory-'+id);
    const body='avatar-'+look.outfit+'-base';
    if(!assetRecords.has(body))return Promise.reject(Error('Roupa sem arte nativa no VOICES.'));
    return Promise.all(ids.map(load));
  }
  let token=0;
  return {
    types,mode:'Sprite 2D',source:'Nia, Leo, Tainá e Sol com roupas, penteados e acessórios do salão original de VOICES.',
    defaults,fields,normalize,random,
    release(){token++;},
    preview(out,kind,value){
      const turn=++token,look=rawLook(value,kind),canvas=document.createElement('canvas'),loading=document.createElement('p');
      canvas.width=320;canvas.height=300;
      canvas.className='voices-preview';canvas.setAttribute('role','img');canvas.setAttribute('aria-label','Sprite de '+types[kind]);
      loading.textContent='Carregando o visual do VOICES…';out.replaceChildren(loading);
      const painted=forLook(look).then(()=>{
        if(turn!==token)return false;
        const ctx=canvas.getContext('2d'),dir=Number(value.direction);
        ctx.imageSmoothingEnabled=false;
        A.drawPreview(ctx,kind,look,dir,0);
        const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data;
        if(!pixels.some((alpha,index)=>index%4===3&&alpha>0))throw Error('O sprite do VOICES não foi desenhado.');
        out.replaceChildren(canvas);return true;
      }).catch(error=>{if(turn===token)loading.textContent=error.message;return false;});
      return {art:async()=>{
        if(!await painted)throw Error('O sprite não está disponível.');
        const data=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
        if(!data)throw Error('Não foi possível gerar a imagem.');
        return {mime:'image/png',ext:'png',data};
      }};
    }
  };
}

