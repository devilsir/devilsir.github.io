import * as THREE from 'three';
import { CatalogPreview } from '../BackRooms/game/catalog/preview.js';
import { HUB_DOORS } from '../BackRooms/game/biomes.js';
import { BuildSystem } from '../BackRooms/game/building/system.js';
import { LINES } from '../BackRooms/game/jerry/data.js';
import { lightPanelTexture, particleSprite } from '../BackRooms/engine/textures/index.js';
import { loadCatalogRig } from './proc-backrooms-native.mjs';
import { entries, nativeId, nativeModelKey } from './proc-backrooms-catalog-meta.mjs';

const params=new URLSearchParams(location.search),asset=params.get('asset'),poster=params.get('poster')==='1',worker=params.get('worker')==='1';
const entry=worker?entries[0]:entries.find(x=>nativeId(x)===asset);
if(!entry)throw Error('Registro não encontrado.');
const $=id=>document.getElementById(id);
const stage=$('stage'),controls=$('controls'),status=$('status');
const game={sprite:particleSprite(),panelTexture:lightPanelTexture(),hubDoors:HUB_DOORS,inventory:{onChange(){}}};
game.build=new BuildSystem(game);
const media=matchMedia('(prefers-reduced-motion: reduce)');
const getOption=(value,text,cb)=>new Option(text,value);
const buildChoice=(label,name,options,action)=>{
 const select=document.createElement('select');select.id=select.name=name;
 select.replaceChildren(...options.map(([value,text])=>getOption(value,text)));
 const wrap=document.createElement('label');wrap.append(label+' ',select);wrap.hidden=!options.length;controls.append(wrap);
 select.onchange=()=>action(select.value);return {wrap,select};
};
const button=(label,action)=>{const x=document.createElement('button');x.type='button';x.textContent=label;x.onclick=action;controls.append(x);return x};
async function prepare(target,still){
 const dep=nativeModelKey(target);
 if(!dep)return [];
 try{const {rig,notes}=await loadCatalogRig(dep,{poster:still});rig.dispose();return notes}
 catch(err){if(dep!=='xbot')throw err;console.warn(err);return ['O modelo de referência não carregou. A prévia usa a versão procedural do jogo.']}
}
const warnings=worker?[]:await prepare(entry,poster);
const preview=new CatalogPreview(stage,game);
let model;
const seeds=[0x0b4c,0x5a314,0x98cf3];
const motion=buildChoice('Animação','br-native-animation',[],value=>{
 audio.pause();preview.setAnimation(value);preview.setPaused(media.matches);syncPause();
});
const room=buildChoice('Ambiente','br-native-room',[],value=>preview.selectView(Number(value)));
buildChoice('Semente','br-native-seed',entry.type==='room'?seeds.map(n=>[n,String(n)]):[],value=>show(Number(value)));
const pause=button('Pausar',()=>{preview.setPaused(!preview.paused);syncPause()});
button('Centralizar',()=>preview.resetCamera());
const audio=new Audio();
audio.preload='none';
const voiceRecords=new Map();
const voicePicker=buildChoice('Fala do Jerry','br-native-voice',[],()=>{
 stopVoice();
 voiceNote.textContent=voiceRecords.get(voicePicker.select.value)?.text||'';
});
const voice=button('Ouvir fala',async()=>{
 if(!audio.paused){stopVoice();return}
 const record=voiceRecords.get(voicePicker.select.value);
 if(!record)return;
 try{
  motion.select.value='talk';preview.setAnimation('talk');preview.setPaused(media.matches);syncPause();
  if(audio.src!==record.url)audio.src=record.url;
  if(Number.isFinite(audio.duration))audio.currentTime=0;
  await audio.play();
 }catch(err){voiceNote.textContent='Não consegui tocar essa fala.';console.warn(err);endTalk()}
});
const voiceNote=document.createElement('p');
voiceNote.className='voice-note';voiceNote.setAttribute('role','status');
voiceNote.hidden=worker||poster||entry.id!=='jerry';
controls.append(voiceNote);
voice.hidden=voiceNote.hidden;
voice.disabled=true;
function endTalk(){
 voice.textContent='Ouvir fala';
 if(motion.select.value==='talk'&&model?.animations.some(([id])=>id==='idle')){
  motion.select.value='idle';preview.setAnimation('idle');syncPause();
 }
}
function stopVoice(){audio.pause();endTalk()}
audio.onplay=()=>{voice.textContent='Parar fala';voiceNote.textContent=voiceRecords.get(voicePicker.select.value)?.text||''};
audio.onended=audio.onpause=endTalk;
audio.onerror=()=>{voiceNote.textContent='Não consegui carregar essa fala.';endTalk()};
async function loadVoices(){
 const dir=new URL('../BackRooms/sounds/voices/jerry/',import.meta.url);
 const response=await fetch(new URL('index.json',dir));
 if(!response.ok)throw Error('Gravações indisponíveis.');
 const records=Object.values(await response.json()).filter(x=>x?.who==='jerry'&&typeof x.text==='string'&&x.text.trim()&&/^jerry_[a-f0-9]+.mp3$/i.test(x.file||''));
 // Keep every generated recording, but lead with the greeting used in the game.
 records.sort((a,b)=>Number(b.text===LINES.untamed[0])-Number(a.text===LINES.untamed[0]));
 records.forEach(({file,text})=>voiceRecords.set(file,{text,url:new URL(file,dir).href}));
 if(!voiceRecords.size)throw Error('Nenhuma gravação do Jerry.');
 const choices=[...voiceRecords].map(([file,r],i)=>[file,String(i+1).padStart(2,'0')+' · '+r.text]);
 setOptions(voicePicker,choices);
 voicePicker.wrap.firstChild.textContent='Falas do Jerry ('+choices.length+') ';
 voiceNote.textContent=voiceRecords.get(voicePicker.select.value).text;
 voice.disabled=false;
}
if(!voice.hidden){
 voiceNote.textContent='Carregando falas do Jerry…';
 loadVoices().catch(err=>{voiceNote.textContent='Falas do Jerry indisponíveis.';console.warn(err)});
}
const floor=new THREE.GridHelper(8,20,0x6b8399,0x3a5168);
floor.visible=false;preview.scene.add(floor);
const check=document.createElement('input');check.id=check.name='br-native-grid';check.type='checkbox';
const gl=document.createElement('label');gl.append('Grade ',check);controls.append(gl);
check.onchange=()=>{floor.visible=check.checked;preview.dirty=true};
const exposure=document.createElement('input');exposure.id=exposure.name='br-native-light';exposure.type='range';exposure.min='.3';exposure.max='2.2';exposure.step='.05';exposure.value='1.05';
const lux=document.createElement('label');lux.append('Luz ',exposure);controls.append(lux);
exposure.oninput=()=>{preview.renderer.toneMappingExposure=Number(exposure.value);preview.dirty=true};
if(warnings.length){const p=document.createElement('span');p.className='warning';p.textContent=warnings.join(' ');controls.append(p)}
const syncPause=()=>{pause.textContent=preview.paused?'Reproduzir':'Pausar'};
function setOptions(target,options){
 target.select.replaceChildren(...options.map(([value,text])=>getOption(value,text)));target.wrap.hidden=!options.length;
}
function show(seed){
 model=preview.show(entry,seed);
 if(!model)throw Error('Prévia nativa do catálogo indisponível.');
 preview.setPaused(poster||media.matches);syncPause();
 setOptions(motion,model.animations);setOptions(room,(model.views||[]).map(({label},i)=>[i,label]));
 pause.hidden=!model.animations.length;gl.hidden=!!model.views;floor.visible=!model.views&&check.checked;
 if(!model.views){
  const size=new THREE.Box3().setFromObject(model.group);const s=size.getSize(new THREE.Vector3());
  const c=size.getCenter(new THREE.Vector3());
  floor.position.set(c.x,size.min.y-.005,c.z);floor.scale.setScalar(Math.max(s.x,s.y,s.z,.1)*.85);
 }
 let maps=0;
 model.group.traverse(node=>{for(const m of Array.isArray(node.material)?node.material:[node.material])if((m?.map?.image?.width||m?.map?.image?.naturalWidth)>1)maps++});
 document.body.dataset.textureMaps=String(maps);
 document.body.dataset.animationClips=String(model.animations.length);
 document.body.dataset.preview='ready';status.hidden=true;
}
function sample(){
 // Read back in the same call as the render; no preserved buffers during interactive use.
 cancelAnimationFrame(preview.handle);
 preview.frame(performance.now());
 return preview.renderer.domElement.toDataURL('image/jpeg',.86);
}
const send=(type,extra={})=>{if(parent!==window)parent.postMessage({type,project:'BackRooms',...extra},location.origin)};
if(worker){
 let queue=Promise.resolve();
 addEventListener('message',ev=>{
  if(ev.origin!==location.origin||ev.source!==parent||ev.data?.type!=='br-native-thumbnail')return;
  const key=ev.data.asset;
  queue=queue.then(async()=>{
   try{
    const target=entries.find(x=>nativeId(x)===key);
    if(!target)throw Error('Registro desconhecido.');
    await prepare(target,true);
    preview.show(target,seeds[0]);
    preview.setPaused(true);
    send('devilsir-procedural-poster',{asset:key,dataUrl:sample()});
   }catch(err){console.warn('[miniatura BackRooms]',err);send('devilsir-procedural-poster',{asset:key,error:true})}
   finally{preview.close()}
  });
 });
 status.hidden=true;document.body.dataset.preview='ready';
 send('br-native-ready');addEventListener('pagehide',close,{once:true});
}else{
 show(seeds[0]);
 if(poster){send('devilsir-procedural-poster',{asset,dataUrl:sample()});close()}
 else{controls.hidden=false;preview.measure();addEventListener('pagehide',close,{once:true})}
}
function close(){
 audio.pause();preview.close();preview.resize.disconnect();preview.controls.dispose();preview.renderer.dispose();preview.renderer.forceContextLoss();
 floor.geometry.dispose();floor.material.dispose();game.sprite.dispose();game.panelTexture.dispose();
}
