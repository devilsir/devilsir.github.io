import * as T from '../vendor/three.module.js';
import { GLTFLoader } from '../vendor/GLTFLoader.js';
import { PETS, ROOMS, OUTDOOR_WILDLIFE, ROBOT_COMPANIONS, ROBOT_COMPANIONS_ENABLED } from './config.js';
import { FURNITURE, ACCESSORIES, WALK_LOCATIONS } from './living-data.js';
import { activitiesMethods } from './scene/activities.js';
import { refineAccessorySurface } from './scene/accessory-finish.js';
import { effectsMethods } from './scene/effects.js';
import { environmentMethods } from './scene/environment.js';

const dialog = document.getElementById('asset-catalog');
const $ = id => dialog.querySelector('#catalog-' + id);
const roomNames = { living:'Sala', bedroom:'Quarto', kitchen:'Cozinha', bathroom:'Banheiro', playroom:'Brinquedoteca', garden:'Jardim',park:'Parque',training:'Treino' };
const colors = () => [0x92c7ae,0xfff5df,0x9c7154].map(color => new T.MeshStandardMaterial({color,roughness:.85}));
const makeEnv = () => ({...environmentMethods,...effectsMethods, environment:new T.Group(), bowls:{}});
const furniture = id => { const env=makeEnv();return env.createDecorationMesh(id); };
const sceneItem = (method,args) => { const env=makeEnv();return env[method](...args(colors())); };
const stock = [
 ['Cama da casa','bedroom','addBed', ([a,b])=>[0,0,a,b]],
 ['Sofá da sala','living','addSofa', ([a,b])=>[0,0,a,b]],
 ['Poltrona do quarto','bedroom','addArmchair', ([a,b])=>[0,0,a,b]],
 ['Mesa de centro da casa','living','addCoffeeTable', ([,,w])=>[0,0,w]],
 ['Estante da casa','bedroom','addShelf', ([,b,w])=>[0,0,w,b]],
 ['Cômoda do quarto','bedroom','addDresser', ([,b,w])=>[0,0,w,b]],
 ['Rack da sala','living','addMediaConsole', ([a,b,w])=>[0,0,w,b,a,false]],
 ['Escrivaninha do quarto','bedroom','addDesk', ([a,b,w])=>[0,0,w,b,a,false]],
 ['Luminária da casa','living','addLamp', ([a,b])=>[0,0,a,b]],
 ['Tigelas da casa','living','addBowls', ([a,b])=>[0,0,a,b]],
 ['Túnel da brinquedoteca','playroom','addPlayTunnel', ([a,b])=>[0,0,a,b]],
 ['Mesa baixa da brinquedoteca','playroom','addLowTable', ([,b,w])=>[0,0,w,b]],
 ['Torre da brinquedoteca','playroom','addCatTree', ([a,b,w])=>[0,0,w,a,b]],
 ['Banco do parque','park','addBench', ([,,w])=>[0,0,w]],
 ['Mesa de piquenique do parque','park','addPicnicTable', ([,b,w])=>[0,0,w,b]],
 ['Jardineira do parque','park','addPlanterBox', ([a,b,w])=>[0,0,w,a,b]],
].map(([name,room,method,args],i)=>({id:'stock-'+i,name,group:'Cenário',room:roomNames[room],build:()=>sceneItem(method,args)}));
const kitchen = [
 ['counter','Bancada da cozinha'],['stove','Fogão da cozinha'],['dining-table','Mesa da cozinha'],['stools','Banquetas da cozinha'],
 ['fridge','Geladeira da cozinha'],['pantry','Despensa da cozinha'],['cabinet','Armário da cozinha'],['upper-cabinets','Armários aéreos'],
].map(([key,name])=>({id:'kitchen-'+key,name,group:'Cenário',room:'Cozinha',build:()=>{
 const env=makeEnv(), all=env.addKitchen(...colors());const found=all.find(x=>x.key===key);
 if(!found)throw Error('Modelo não encontrado.');
 found.object.removeFromParent();
 const keep=new Set(); found.object.traverse(o=>{if(o.geometry)keep.add(o.geometry); for(const m of [].concat(o.material||[]))keep.add(m);});
 dispose(env.environment,keep);
 return found.object;
}}));
const locations={...Object.fromEntries(Object.entries(WALK_LOCATIONS).map(([id,x])=>[id,x.name.pt])),clinic:'Clínica veterinária'};
const environments=[
 ...Object.keys(ROOMS).map(id=>({id,name:roomNames[id]||ROOMS[id].name,room:'Casa e arredores'})),
 ...Object.entries(locations).map(([id,name])=>({id,name,room:'Destinos',travel:true})),
].map(x=>({...x,id:'environment-'+x.id,group:'Ambientes',environment:true,
 build:()=>buildScenery(x.id,x.travel)}));

async function buildScenery(place,travel,part){
 const env=makeEnv(), captures=new Map();
 Object.assign(env,{
  worldState:{weather:'clear',season:'spring'}, decorationRecords:[],
  settingsProvider:()=>({fixedVisualTime:'day'}),scene:{background:new T.Color()},
  hemisphere:{},keyLight:{},fillLight:{},lampLight:{},
  dispatchEvent(){},setWorldState(){},setDecorations(){},renderStableFrame(){},disposeObject:dispose,
  catalogScenery(id,parts,instances){if(part&&!captures.has(id))captures.set(id,{parts,instances});},
 });
 try{
  if(travel)await env.buildTravelEnvironment(place);else env.buildEnvironment(place);
  if(!part){
   const floor=env.environment.getObjectByName('walk-floor');
   const bounds=new T.Box3().setFromObject(floor);
   const walls=env.environment.getObjectByName('room-structure-shell');
   if(walls)bounds.expandByObject(walls);
   else bounds.max.y=Math.max(bounds.max.y,4.5);
   env.environment.userData.catalogBounds=bounds;
   env.environment.userData.catalogSky=env.scene.background.getHex();
   env.environment.traverse(o=>{
     for(const effect of o.userData.furnitureEffects||[]){
       effectsMethods.animateFurnitureEffect(effect,effect.defaultLit?2:0,Boolean(effect.defaultLit));
       if(effect.defaultLit&&effect.point)effect.point.visible=false;
       if(effect.pool?.userData.catalogEffectOnly)effect.pool.visible=false;
     }
     if(o.userData.showerDrops)effectsMethods.setShowerFlowVisible(o.userData.showerDrops,false);
   });
   return env.environment;
  }
  const captured=captures.get(part);
  if(!captured)throw Error('Elemento de cenário não encontrado: '+part);
  const object=new T.Group();
  if(!captured.instances&&captured.parts.length===1){
   const only=captured.parts[0];
   object.userData.furnitureEffects=only.userData.furnitureEffects;
   object.userData.furnitureClips=only.userData.furnitureClips;
   object.userData.doorView=only.userData.doorView;
  }
  env.environment.updateMatrixWorld(true);
  captured.parts.forEach((piece,i)=>{
    if(!captured.instances){object.attach(piece);return;}
    const matrix=new T.Matrix4();piece.getMatrixAt(captured.instances[i],matrix);
    const material=piece.material.clone(),color=new T.Color();
    if(piece.instanceColor){piece.getColorAt(captured.instances[i],color);material.color.multiply(color);}
    const mesh=new T.Mesh(piece.geometry.clone(),material);
    matrix.premultiply(piece.matrixWorld).decompose(mesh.position,mesh.quaternion,mesh.scale);
    object.add(mesh);
  });
  dispose(env.environment,resourcesOf(object));
  return object;
 }catch(error){dispose(env.environment);throw error;}
}

const sceneryProps=[
 ['garden-tree','Árvore do jardim com poleiro','garden'],['backdrop-tree','Árvore do fundo do parque','park'],
 ['park-shrub','Arbusto do parque','park'],
 ['window','Janela com moldura','living'],['door','Porta de madeira e vista','living'],['bedside-lamp','Abajur com criado-mudo','bedroom'],
 ['wall-art','Conjunto de quadros de parede','living'],['candle-tray','Bandeja de velas','bathroom'],
 ['travel-tree-pine','Pinheiro da floresta','forest'],['travel-tree-round','Árvore da praça','town-square'],
 ['travel-tree-snow','Pinheiro com neve','snow-trail'],['travel-tree-night','Árvore do parque noturno','night-park'],['street-lamp','Poste de rua','city-street'],['night-lamp','Poste aceso do parque','night-park'],
 ['umbrella','Guarda-sol da praia','beach'],['beach-bench','Banco baixo da praia','beach'],
 ['barn','Celeiro','farm'],['crops','Canteiro de cultivo','farm'],['hay-bale','Fardo de feno','farm'],
 ['clinic-counter','Balcão da clínica','clinic'],['exam-table','Mesa de exame veterinário','clinic'],
 ['pet-scale','Balança veterinária','clinic'],['clinic-sign','Placa da clínica','clinic'],
 ['clinic-waiting','Assentos e mesa de espera','clinic'],['clinic-cabinet','Armário de materiais veterinários','clinic'],
 ['clinic-handwash','Pia clínica','clinic'],['clinic-cart','Carrinho de procedimento','clinic'],
 ['clinic-exam-light','Luminária de exame','clinic'],['clinic-carrier','Caixa de transporte ventilada','clinic'],
 ['clinic-divider','Biombo da área de exame','clinic'],['clinic-paw-art','Quadros da clínica','clinic'],['clinic-monitor','Monitor veterinário simulado','clinic'],
 ...['Terracota','Areia','Azul','Rosa'].map((color,i)=>['house-'+i,'Casa da rua · '+color,'city-street']),
 ...['Laranja','Verde','Lilás','Azul'].map((color,i)=>['stall-'+i,'Barraca da feira · '+color,'pet-fair']),
].map(([id,name,place])=>({id:'scenery-'+id,name,group:'Cenário',room:roomNames[place]||locations[place], keywords:/-tree(?:-|$)/.test(id)?'árvore vegetação pinheiro':'',
 build:()=>buildScenery(place,Boolean(locations[place]),id)}));

const activityProps=[
 ['fetch',0,'Bola de buscar'],['hide-treat',0,'Copinho do petisco escondido'],
 ['obstacle-course',0,'Barreira do circuito'],['obstacle-course',1,'Aro do circuito'],
 ['toy-selection',0,'Bola listrada'],['toy-selection',1,'Corda trançada'],['toy-selection',2,'Varinha de pena'],
].map(([id,n,name])=>({id:'activity-'+id+'-'+n,name,group:'Atividades',build:()=>{
 const context={activityGroup:new T.Group()};
 const prop=activitiesMethods.createActivityProp.call(context,id,[0,0],n);
 const highlight=prop.getObjectByName('spotlight');
 if(highlight){highlight.removeFromParent();dispose(highlight);}
 return prop;
}}));

const table = [
 ...stock, ...environments, ...sceneryProps, ...kitchen, ...activityProps,
 ...['Amarela','Branca','Rosa'].map((name,i)=>({id:'scenery-wildflower-'+i,name:'Flor silvestre · '+name,
   group:'Cenário',room:roomNames.garden,build:()=>sceneItem('createGardenFlower',([accent,cream])=>{
     accent.color.setHex(0xf4c96e);
     return [i,accent,cream];
   })})),
 ...Object.entries(FURNITURE).map(([id,x])=>({id:'furniture-'+id,name:x.name.pt,group:'Móveis e objetos',room:(x.rooms||[]).map(r=>roomNames[r]||r).join(' · '),build:()=>furniture(id)})),
 ...Object.entries({...PETS,...(ROBOT_COMPANIONS_ENABLED?ROBOT_COMPANIONS:{})}).map(([id,x])=>({id:'pet-'+id,name:id==='lilith'?'Lilith · Clássica':x.name,group:'Animais',url:x.model})),
 {id:'pet-pacoca-mel',name:'Paçoca · Mel',group:'Animais',url:PETS.pacoca.alternateModel},
 {id:'pet-lilith-onix',name:'Lilith · Ônix',group:'Animais',url:PETS.lilith.alternateModel},
 ...Object.entries(OUTDOOR_WILDLIFE).map(([id,x])=>({id:'wild-'+id,name:{rabbit:'Coelho',butterfly:'Borboleta Ulisses',butterfly2:'Borboleta'}[id]||id,group:'Animais',url:x.model})),
 ...Object.entries(ACCESSORIES).filter(([,x])=>x.model).map(([id,x])=>({id:'accessory-'+id,name:x.name.pt,group:'Acessórios',url:x.model,accessory:id})),
];
const canvas=$('canvas'), search=$('search'), list=$('list'), filter=$('filter'), status=$('status'), anim=$('animation');
const center=new T.Vector3(0,.8,0);
const frameBounds=new T.Box3();
const frameDelta=new T.Vector3(), frameOut=new T.Vector3(), frameRight=new T.Vector3(), frameUp=new T.Vector3();
function fitDistance(target,aspect) {
 if(frameBounds.isEmpty())return 0;
 frameOut.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
 frameRight.set(Math.cos(yaw),0,-Math.sin(yaw));
 frameUp.crossVectors(frameOut,frameRight);
 const halfV=Math.tan(T.MathUtils.degToRad(camera.fov*.5))*.87;
 const halfH=halfV*aspect;
 let needed=0;
 for(let k=0;k<8;k++){
   frameDelta.set(k&1?frameBounds.max.x:frameBounds.min.x,k&2?frameBounds.max.y:frameBounds.min.y,k&4?frameBounds.max.z:frameBounds.min.z).sub(target);
   const depth=frameDelta.dot(frameOut);
   needed=Math.max(needed,depth+Math.abs(frameDelta.dot(frameRight))/halfH,depth+Math.abs(frameDelta.dot(frameUp))/halfV);
 }
 return needed;
}
let renderer,scene,camera,stage,grid,model,mixer,action,frame=0,last=0,serial=0,open=false,trigger,activeId=table[0].id,clips=[];
let yaw=.66,pitch=.34,distance=5.8,zoom=1,drag,effectTime=0;
function resourcesOf(root){
 const resources=new Set();
 root?.traverse(o=>{if(o.geometry)resources.add(o.geometry); for(const m of [].concat(o.material||[])){resources.add(m);for(const v of Object.values(m)){if(v?.isTexture)resources.add(v);}}if(o.skeleton)resources.add(o.skeleton);if(o.isInstancedMesh)resources.add(o);});
 return resources;
}
function dispose(root,keep=new Set()){
 resourcesOf(root).forEach(x=>{if(!keep.has(x))x.dispose?.();});
}
function setup(){
 if(renderer)return;
 renderer=new T.WebGLRenderer({canvas,antialias:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5)); renderer.setClearColor(0xf1e5d6);
 scene=new T.Scene(); camera=new T.PerspectiveCamera(34,1,.02,80); stage=new T.Group();scene.add(stage);
 grid=new T.GridHelper(12,24,0xc5aa94,0xddcab6);grid.position.y=-.015;scene.add(grid);
 scene.add(new T.HemisphereLight(0xfff1df,0x82758a,2.2));
 for(const [x,y,z,intensity,tint] of [[-3,7,5,2.5,0xffefe0],[3,4,-4,1.45,0xd8eaff]]){
  const light=new T.DirectionalLight(tint,intensity);light.position.set(x,y,z);scene.add(light);
 }
}
function render(){
 if(!open||!renderer)return;
 const w=Math.max(1,canvas.clientWidth), h=Math.max(1,canvas.clientHeight);
 const dpr=renderer.getPixelRatio(); if(Math.abs(canvas.width-w*dpr)>1||Math.abs(canvas.height-h*dpr)>1){ renderer.setSize(w,h,false); }
 camera.aspect=w/h;camera.updateProjectionMatrix();
 const animatedFurniture=Boolean(action&&model?.children[0]?.userData.furnitureClips);
 const tallOpening=animatedFurniture&&activeId==='furniture-hamper';
 const furniture=model?.children[0];
 const effect=action?furniture?.userData.furnitureEffects?.[action.getClip().furnitureEffect]:null;
 const tap=activeId==='kitchen-counter'&&effect?.type==='tap'?effect:null;
 const display=effect?.program||effect?.screen;
 const focus=display?display.getWorldPosition(frameDelta):
   tap?furniture.localToWorld(new T.Vector3(tap.end[0],(tap.start[1]+tap.end[1])*.5,tap.end[2])):center;
 const scale=display?.getWorldScale(frameRight);
 const baseDistance=animatedFurniture?distance*(tallOpening?1.44:1.22):distance;
 const d=(display?Math.max(scale.x*1.92/camera.aspect,scale.y*2.15)+.16:
   tap?Math.max(.77,.63/camera.aspect):Math.max(baseDistance,fitDistance(focus,camera.aspect)))*zoom;
 const targetY=focus.y+(tallOpening?.42:0);
 camera.position.set(focus.x+Math.sin(yaw)*Math.cos(pitch)*d,targetY+Math.sin(pitch)*d,focus.z+Math.cos(yaw)*Math.cos(pitch)*d);camera.lookAt(focus.x,targetY,focus.z);
 const spray=furniture?.userData.showerDrops;
 if(spray){
   const sprayOn=Boolean(action&&furniture.getObjectByName('registro-chuveiro').rotation.z<-.18);
   effectsMethods.setShowerFlowVisible(spray,sprayOn);
   if(sprayOn)effectsMethods.poseShowerSpray(spray,(effectTime*1.72)%1);
 }
 for(const [i,fx] of (furniture?.userData.furnitureEffects||[]).entries()){
   const on=action?.getClip().furnitureEffect===i;
   effectsMethods.animateFurnitureEffect(fx,on?effectTime:0,on,action?.getClip().program);
   if(fx.pool?.userData.catalogEffectOnly)fx.pool.visible=on;
 }
 scene.background=model?.children[0]?.userData.catalogSky!==undefined
   ? (scene.background||new T.Color()).setHex(model.children[0].userData.catalogSky) : null;
 grid.visible=!model?.userData.catalogBounds&&$('grid').getAttribute('aria-pressed')==='true';
 $('grid').disabled=Boolean(model?.userData.catalogBounds);
 renderer.render(scene,camera);
}
function update(ts){
 frame=0;
 if(!open||!action||document.hidden){last=0;return;}
 if(last){const dt=Math.min((ts-last)/1000,.05);mixer.update(dt);effectTime+=dt;}
 last=ts;render();frame=requestAnimationFrame(update);
}
function stopFrame(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;}
function clear(){
 stopFrame(); action=null; clips=[];anim.hidden=true;$('animation-label').hidden=true;anim.replaceChildren();
 frameBounds.makeEmpty();
 if(model){mixer?.stopAllAction();mixer?.uncacheRoot(mixer.getRoot());model.removeFromParent();dispose(model);model=null;}
 mixer=null;
}
function reset(){
 const trophy=activeId==='furniture-trophy-shelf';
 const environment=model?.userData.catalogBounds;
 yaw=environment?.53:trophy?.33:.66;pitch=environment?.64:trophy?.15:((activeId==='stock-9'||activeId==='furniture-bowl')?.61:.34);zoom=1;
 if(model){
   const b=environment?frameBounds.copy(environment):frameBounds.setFromObject(model),s=b.getSize(new T.Vector3());
   center.set(0,Math.max(.1,s.y*.49),0);
   const a=canvas.clientWidth/Math.max(1,canvas.clientHeight);
   distance=environment?2.6:Math.max(4.5,3.45/Math.min(1,Math.max(.5,a)));
   if(['furniture-jump-ring','furniture-cat-tree','stock-12','furniture-trophy-shelf','furniture-fountain'].includes(activeId)) distance*=1.14;
 }render();
}
function addModel(object,animations){
 for(const fx of object.userData.furnitureEffects||[]){
   effectsMethods.animateFurnitureEffect(fx,0,false);
   if(fx.pool?.userData.catalogEffectOnly)fx.pool.visible=false;
 }
 const bounds=object.userData.catalogBounds;
 const b=bounds?.clone()||new T.Box3().setFromObject(object),s=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3());
 if(b.isEmpty()||![s.x,s.y,s.z].every(Number.isFinite)||s.lengthSq()===0){dispose(object);throw Error('Modelo sem geometria visível.');}
 const size=2.4/Math.max(s.x,s.y,s.z);
 const shell=new T.Group();shell.scale.setScalar(size);
 object.position.x-=c.x;object.position.z-=c.z;object.position.y-=b.min.y;shell.add(object);stage.add(shell);model=shell;
 if(bounds){
   shell.updateMatrixWorld(true);
   shell.userData.catalogBounds=bounds.clone().applyMatrix4(object.matrixWorld);
 }
 if(animations.length){
   mixer=new T.AnimationMixer(object);clips=animations;
   anim.append(new Option('Pose inicial',''));
   clips.forEach((clip,i)=>anim.append(new Option(clip.name||('Animação '+(i+1)),String(i))));
   anim.hidden=false;$('animation-label').hidden=false;
 }
 reset();
}
function normalize(s){return s?.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()||'';}
function filtered(){
 const term=normalize(search.value).trim().split(/\s+/).filter(Boolean);
 return table.filter(x=>(!filter.value||filter.value===x.group)&&term.every(t=>normalize([x.name,x.room,x.group,x.id,x.keywords].join(' ')).includes(t)));
}
function drawList(){
 const entries=filtered();
 $('count').textContent=entries.length+' de '+table.length+' modelos';
 list.replaceChildren(...entries.map(x=>{
   const b=document.createElement('button');b.type='button';b.dataset.model=x.id;b.className='catalog-item';
   b.setAttribute('aria-pressed',String(x.id===activeId));
   const strong=document.createElement('strong');strong.textContent=x.name;
   const small=document.createElement('small');small.textContent=[x.group,x.room].filter(Boolean).join(' · ');
   b.append(strong,small);return b;
 }));
 if(!entries.length){const p=document.createElement('p');p.textContent='Nenhum modelo encontrado.';list.append(p);}
}
async function select(id){
 const entry=table.find(x=>x.id===id);if(!entry||!open)return;
 const mine=++serial;activeId=id;list.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.model===id)));
 $('name').textContent=entry.name;$('where').textContent=[entry.group,entry.room].filter(Boolean).join(' · ');
 clear();status.textContent='Carregando modelo…';
 try{
   setup();render();
   const gltf=entry.url?await new GLTFLoader().loadAsync(new URL('../'+entry.url.replace(/^\.\//,''),import.meta.url).href):null;
   const raw=gltf?.scene||await entry.build();
   if(!open||mine!==serial){dispose(raw);return;}
   const object=entry.accessory?refineAccessorySurface(raw,entry.accessory):raw;
   const made=(object.userData.furnitureClips||[]).filter(clip=>clip.catalog!==false).map(clip=>{
     const tracks=clip.targets.flatMap(([name,axis,amount])=>{
       const part=object.getObjectByName(name);if(!part)return [];
       if(axis.startsWith('p')){
         const base=part.position.clone(),values=[];
         for(const factor of [0,.22,.78,1,1,.78,.22,0]){
           const v=base.clone();v[axis.at(-1)]+=amount*factor;values.push(...v.toArray());
         }
         return [new T.VectorKeyframeTrack(name+'.position',[0,.13,.29,.45,.85,1.01,1.17,1.30],values)];
       }
       const base=part.rotation.clone(),values=[];
       for(const factor of [0,.22,.78,1,1,.78,.22,0]){
         const q=base.clone();q[axis]+=amount*factor;values.push(...new T.Quaternion().setFromEuler(q).toArray());
       }
       return [new T.QuaternionKeyframeTrack(name+'.quaternion',[0,.13,.29,.45,.85,1.01,1.17,1.30],values)];
     });
     const animation=new T.AnimationClip(clip.name,1.3,tracks);
     animation.furnitureEffect=clip.effect;
     animation.program=clip.program;
     return animation;
   });
   addModel(object,gltf?.animations||made);status.textContent='';
 }catch(error){if(mine===serial){status.textContent='Não foi possível exibir este modelo.';console.warn('[Catálogo 3D]',entry.id,error);}}
}
function openCatalog(from){
 if(dialog.open)return;trigger=from;open=true;drawList();dialog.showModal();select(activeId);
}
for(const b of document.querySelectorAll('[data-asset-catalog]'))b.addEventListener('click',()=>openCatalog(b));
$('close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('close',()=>{open=false;++serial;clear();trigger?.focus();});
list.addEventListener('click',e=>{const b=e.target.closest('[data-model]');if(b)select(b.dataset.model);});
search.addEventListener('input',drawList);filter.addEventListener('change',drawList);
$('grid').addEventListener('click', e=>{if(!grid||e.currentTarget.disabled)return;const on=e.currentTarget.getAttribute('aria-pressed')==='true';e.currentTarget.setAttribute('aria-pressed',String(!on));render();});
$('reset').addEventListener('click',reset);
anim.addEventListener('change',()=>{
 if(!mixer)return;stopFrame();mixer.stopAllAction();action=null;effectTime=0;
 if(anim.value!==''){
   action=mixer.clipAction(clips[Number(anim.value)]).reset().play();
   const active=model?.children[0]?.userData.furnitureEffects?.[action.getClip().furnitureEffect];
   if(active?.program||active?.screen){yaw=.20;pitch=active.mode==="scale"?.55:.10;zoom=1;}
   frame=requestAnimationFrame(update);
 }
 render();
});
document.addEventListener('visibilitychange',()=>{stopFrame();if(open&&action&&!document.hidden)frame=requestAnimationFrame(update);});
new ResizeObserver(render).observe(canvas);
canvas.addEventListener('pointerdown',e=>{if(!renderer||!e.isPrimary)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener('pointermove',e=>{if(e.pointerId!==drag?.id)return;yaw-=(e.clientX-drag.x)*.012;pitch=Math.max(-.2,Math.min(1.38,pitch+(e.clientY-drag.y)*.009));drag.x=e.clientX;drag.y=e.clientY;render();});
for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,()=>{drag=null;});
canvas.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(.45,Math.min(3,zoom*Math.exp(e.deltaY*.0014)));render();},{passive:false});
canvas.addEventListener('keydown',e=>{
 if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-'].includes(e.key))return;e.preventDefault();
 if(e.key==='ArrowLeft')yaw-=.2;if(e.key==='ArrowRight')yaw+=.2;
 if(e.key==='ArrowUp')pitch=Math.min(1.38,pitch+.15);if(e.key==='ArrowDown')pitch=Math.max(-.2,pitch-.15);
 if(e.key==='+'||e.key==='=')zoom=Math.max(.45,zoom*.9);if(e.key==='-')zoom=Math.min(3,zoom*1.1);render();
});
if(new URLSearchParams(location.search).get('catalogo')==='1')openCatalog();
