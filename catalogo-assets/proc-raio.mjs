import {drawNpcAsset,drawItemIcon,npcRegistry} from './proc-raio-native.mjs';

const q=new URLSearchParams(location.search), project='animacoes/rpg_raio_atomico', id=q.get('asset');
const poster=q.get('poster')==='1', low=matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas=document.querySelector('#art'), status=document.querySelector('#status'), motion=document.querySelector('#motion'), pause=document.querySelector('#pause');
if(poster)document.body.classList.add('poster');
const ctx=canvas.getContext('2d',{alpha:false});
const tile=document.createElement('canvas');
tile.width=tile.height=220;
const t=tile.getContext('2d',{willReadFrequently:true});
const icon=document.createElement('canvas');icon.width=icon.height=24;
let asset, playing=!low&&!poster, start=performance.now(), offset=0, fixedBox, raf;
function send(fields){
 if(poster&&window.parent!==window)window.parent.postMessage({type:'devilsir-procedural-poster',project,asset:id,...fields},location.origin);
}
function clock(now){return (playing?(now-start)/1000:0)+offset}
function makeNative(time){
 t.clearRect(0,0,220,220);
 const raw=asset.id.split(':').slice(1).join(':');
 switch(asset.family){
  case 'scenery': window.CAMPUS_ART.draw(t,raw,110,151); break;
  case 'wildlife': {
   if(raw==='firefly'){
    const angle=time*1.4+.7;
    for(let i=0;i<3;i++){
     const x=Math.round(110+Math.sin(angle+i*2)*12),y=Math.round(110+Math.cos(angle*(1+i*.34))*7);
     t.globalAlpha=.25+(Math.sin(angle*1.6+i)+1)*.35;t.fillStyle='#f2e6a3';t.fillRect(x,y,2,2);
     t.globalAlpha*=.28;t.fillRect(x-2,y-2,6,6);t.globalAlpha=1;
    }
    break;
   }
   const ground=['rabbit','frog','deer'].includes(raw);
   const angle=time*(ground?.83:1.4)+.7;
   const x=110+Math.sin(angle)*(ground?10:15),y=115+Math.cos(angle*.82)*(ground?3:8);
   const frame=Math.floor(time*(ground?3:8)+.7)%2;
   const bounce=raw==='rabbit'?Math.max(0,Math.sin(angle*3))*4:0;
   window.CAMPUS_ART.drawCreature(t,raw,x,y-bounce,frame,Math.cos(angle)<0);
   break;
  }
  case 'npc':{
   const npc=npcRegistry().find(p=>p.id===raw);
   const walk=motion.value==='Caminhada';
   drawNpcAsset(t,npc,{direction:motion.value==='Costas'?'up':motion.value==='Perfil'?'right':'down',moving:walk,time},102,102);
   break;
  }
  case 'item':{
   const item=window.GAME_DATA.ITEMS.find(p=>p.id===raw);
   drawItemIcon(icon,item);t.drawImage(icon,98,98);break;
  }
  default: throw Error('Tipo não encontrado');
 }
}
function crop(){
 const {data}=t.getImageData(0,0,tile.width,tile.height);
 let x0=220,y0=220,x1=-1,y1=-1;
 for(let i=3;i<data.length;i+=4){if(data[i]<10)continue;const n=(i-3)/4,x=n%220,y=(n-x)/220;
  x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);
 }
 if(x1<0)throw Error('Sprite vazio');
 return [x0,y0,x1-x0+1,y1-y0+1];
}
function paint(time){
 makeNative(time);
 if(!fixedBox)fixedBox=asset.family==='wildlife'?[75,76,74,55]:asset.family==='npc'?[100,100,20,21]:crop();
 const [x,y,w,h]=fixedBox;
 ctx.fillStyle='#304359';ctx.fillRect(0,0,640,400);
 const grd=ctx.createRadialGradient(320,187,30,320,190,345);
 grd.addColorStop(0,'#536983');grd.addColorStop(1,'#26374b');ctx.fillStyle=grd;ctx.fillRect(0,0,640,400);
 const scale=Math.min(16,Math.floor(Math.min(510/w,306/h)));
 ctx.imageSmoothingEnabled=false;
 ctx.drawImage(tile,x,y,w,h,Math.round((640-w*scale)/2),Math.round((400-h*scale)/2),w*scale,h*scale);
}
function tick(now){if(!playing||document.hidden){raf=null;return;}paint(clock(now));raf=requestAnimationFrame(tick)}
function play(){if(!raf&&playing&&asset.clips.length)raf=requestAnimationFrame(tick)}
try{
 if(q.get('project')!==project)throw Error('Projeto não associado');
 const response=await fetch('./proc-raio.json',{cache:'no-cache'});
 asset=(await response.json()).find(a=>a.id===id);
 if(!asset)throw Error('Asset não cadastrado');
 canvas.setAttribute('aria-label',asset.name);status.textContent=asset.name+' · sprite original 2D';
 for(const c of asset.clips)motion.add(new Option(c,c));
 motion.hidden=asset.clips.length<2;pause.hidden=!asset.clips.length;
 pause.textContent=playing?'Pausar':'Reproduzir';
 motion.onchange=()=>{start=performance.now();offset=0;paint(0);play()};
 pause.onclick=()=>{offset=clock(performance.now());start=performance.now();playing=!playing;pause.textContent=playing?'Pausar':'Reproduzir';play()};
 document.addEventListener('visibilitychange',play);
 paint(poster?.21:0); document.body.dataset.preview='ready';
 if(poster){
  const small=document.createElement('canvas');small.width=256;small.height=160;
  const g=small.getContext('2d',{alpha:false});g.imageSmoothingEnabled=false;g.drawImage(canvas,0,0,256,160);
  send({dataUrl:small.toDataURL('image/png')});
 }else play();
}catch(e){status.textContent='Prévia indisponível. '+e.message;document.body.dataset.preview='error';send({error:true})}
