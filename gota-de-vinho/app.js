import {icons} from './conteudo.js';
import {films,annotation,notes} from './colecao.js';
import {processos,roteiro,recalcular} from './processos.js';
const fromURL=()=>Object.hasOwn(films,location.hash.slice(1))?location.hash.slice(1):'vinho';
let film=fromURL(),{chapters,captions,facts}=films[film],version=0;
const positions=new Map();
const assets=()=>film==='vinho'?'quadros/':'quadros/'+film+'/';
import {unlock,playMusic,stopMusic} from './trilha.js';
import {cues,preload,playVoice,stopVoice} from './narracao.js';
const $=id=>document.getElementById(id),body=document.body;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const format=t=>[Math.floor(t/60),Math.floor(t%60)].map(n=>String(n).padStart(2,'0')).join(':');
const icon=(el,name)=>el.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[name]+'</svg>';
const label=(button,value)=>{button.title=value;button.setAttribute('aria-label',value)};
document.querySelectorAll('[data-icon]').forEach(i=>icon(i,i.dataset.icon));
const stage=$('stage'),world=$('world'),slider=$('timeline'),music=$('music'),cc=$('captions'),narration=$('narration'),motion=$('motion'),quality=$('quality');
const narrow=()=>innerWidth<=innerHeight;
const weak=matchMedia('(pointer: coarse)').matches||navigator.hardwareConcurrency<=4||navigator.deviceMemory<=4||/Android|iPhone|iPad/i.test(navigator.userAgent);
// A escolha deste filme é explícita e independente das animações da interface do sistema.
const preference='gota-de-vinho:movimento';
motion.checked=false;
try{motion.checked=localStorage.getItem(preference)==='reduzido'}catch{}
const voicePreference='gota-de-vinho:narracao';
try{narration.checked=localStorage.getItem(voicePreference)!=='desligada'}catch{}
let inspectStart=0;
let time=0,playing=false,seekHeld=false,resumeDrag=false,muted=true,exploring=false,returning=null,selected='',chapter=-1;
let backend,flat=false,waiting=false,autoLow=weak,low=weak,startTime=0,frames=0,measuring=0;
const neutral=()=>({x:0,y:0,z:1,inspect:0,ambient:0});
let orbit=neutral(),home=null,goal=null,lastFrame=0;
// Acumula a distância pedida pela roda/pinça e a órbita do ponteiro.
// Cada quadro consome apenas uma atualização, mesmo em mouses de alta frequência.
function steer(x,y,z){
 home=null;
 if(motion.checked){Object.assign(orbit,{x,y,z});draw();return}
 goal={x,y,z};
}
function advanceCamera(now){
 const elapsed=lastFrame?clamp(now-lastFrame,0,90):16;
 lastFrame=now;
 if(!goal)return false;
 const gain=1-Math.exp(-elapsed/(fingers.size?31:53));
 let moving=false;
 for(const key of ['x','y','z']){
   const gap=goal[key]-orbit[key];
   if(Math.abs(gap)<.00045||motion.checked)orbit[key]=goal[key];
   else {orbit[key]+=gain*gap;moving=true}
 }
 if(!moving)goal=null;
 return true;
}
const adjusted=()=>orbit.x!==0||orbit.y!==0||orbit.z!==1;
function recenter(delay=0){
 if(exploring){steer(0,0,1);return}
 if(!delay)goal=null;
 if(!adjusted()&&!goal)return;
 if(motion.checked){orbit=neutral();draw();return}
 home={from:null,start:performance.now()+delay,duration:delay?1460:560};
}
$('resetView').onclick=()=>recenter();
const backup=$('backup');
let lostPlayer,videoPath='',failedPath='',playingRequest=null;
let movieURL,download;
function releaseVideo(){
 download?.abort();download=null;videoPath='';
 backup.pause();backup.removeAttribute('src');backup.load();
 if(movieURL)URL.revokeObjectURL(movieURL);
 movieURL=null;backup.hidden=true;
}
async function loadVideo(path){
 if(videoPath)releaseVideo();
 videoPath=path;
 const {signal}=download=new AbortController();
 try{
   // Um arquivo local em memória permite busca mesmo sem suporte a HTTP Range.
   const response=await fetch(path,{signal});
   if(!response.ok)throw Error(response.status);
   const movie=await response.blob();
   if(signal.aborted)return;
   movieURL=URL.createObjectURL(movie);
   backup.muted=true;backup.preload='auto';backup.src=movieURL;
   updateBackup();
 }catch{if(!signal.aborted)videoFailure()}
}
function updateBackup(){
 const path=assets()+(narrow()?'v':'h')+'.webm';
 const enabled=flat&&!motion.checked&&failedPath!==path&&backup.canPlayType('video/webm; codecs="vp8"');
 if(!enabled){
   if(videoPath)releaseVideo();
   backup.hidden=true;
 }else{
   if(videoPath!==path)loadVideo(path);
   if(!movieURL)return;
   const advance=playing&&!seekHeld&&time<72;
   if(!advance&&!backup.paused)backup.pause();
   if(backup.readyState>=1){
     const delta=Math.abs(backup.currentTime-time);
     if(delta>(advance?.24:.018)&&(!advance||!backup.seeking))backup.currentTime=time;
   }
   if(advance&&backup.paused&&!playingRequest){
     playingRequest=backup.play().catch(err=>{
       if(err.name!=='AbortError'&&path===videoPath)videoFailure();
     }).finally(()=>{playingRequest=null});
   }
   if(backup.readyState>=2&&!backup.seeking)backup.hidden=false;
 }
 const status=backup.hidden?'Quadros ilustrados':'Filme pré-renderizado';
 if($('flat').textContent!==status)$('flat').textContent=status;
}
function videoFailure(){
 if(!videoPath)return;
 failedPath=videoPath;updateBackup();
}
backup.onerror=videoFailure;
backup.onloadedmetadata=backup.onloadeddata=backup.onseeked=()=>{if(flat)updateBackup()};
const stillTimes=[0,5,8,10,12,17,21,27,30,35,40,44,48,50,54,58,62,65,68,72];
function stillTime(t){
 const stops=[0,3.5,7,9.25,11.5,14,19.3,24.4,29.6,32,37.45,41.9,46,49.5,52,56.5,60,64,66.8,70.7];
 return stillTimes[stops.findLastIndex(x=>t>=x)];
}
function fallback(error){
 if(error)console.warn('Usando quadros ilustrados.',error);
 flat=true;waiting=false;backend=null;goal=home=null;orbit=neutral();fingers.clear();
 $('retry3d').hidden=false;
 world.hidden=true;$('still').hidden=false;$('flat').hidden=false;$('loading').hidden=true;
 $('explore').disabled=true;$('explore').title='A órbita requer WebGL 2';quality.disabled=true;
 if(exploring||returning)exitMode(false,true);
 resize();sync();
}
function resize(){
 low=quality.value==='auto'?autoLow:quality.value==='low';
 backend?.resize(low);
 $('choice').textContent=flat?'O 3D está indisponível. O filme usa vídeo local quando possível. Movimento reduzido exibe quadros ilustrados.':(quality.value==='auto'?'Auto selecionou qualidade '+(low?'baixa':'alta')+'. ':'')+'Movimento reduzido troca a câmera em movimento por quadros fixos. A preferência vale para os sete filmes.';
 draw();
}
const originalNotes=$('notesBody').innerHTML;
let chapterEls;
const tabs=Object.keys(films).map((id,i)=>{
 const el=document.createElement('button');
 el.id='aba-'+id;el.setAttribute('role','tab');el.setAttribute('aria-controls','stage');
 el.textContent=films[id].name;
 el.onclick=()=>{if(film!==id){history.pushState(null,'','#'+id);switchFilm(id)}};
 el.onkeydown=e=>{
   if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
   e.preventDefault();e.stopPropagation();
   const j=e.key==='Home'?0:e.key==='End'?tabs.length-1:(i+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;
   tabs[j].focus();tabs[j].click();
 };
 $('films').append(el);return el;
});
function layout(){
 const data=films[film];
 ({chapters,captions,facts}=data);captions=cues(film,captions);
 if(narration.checked)preload(film);
 chapter=-1;body.dataset.film=film;
 document.title=data.title.join(' ');$('film').setAttribute('aria-label',document.title);
 $('stage').setAttribute('aria-labelledby','aba-'+film);
 document.querySelector('h1').innerHTML=data.title[0]+'<br><em>'+data.title[1]+'</em>';
 $('notesBody').innerHTML=film==='vinho'?originalNotes+roteiro(film):notes(film);
 for(const el of tabs){
   const active=el.id==='aba-'+film;
   el.setAttribute('aria-selected',String(active));el.tabIndex=active?0:-1;
   if(active)$('films').scrollLeft=el.offsetLeft+(el.offsetWidth-$('films').clientWidth)/2;
 }
 $('chapters').replaceChildren();$('ticks').replaceChildren();
 chapterEls=chapters.map(([t,name],i)=>{
 const b=document.createElement('button'),mark=document.createElement('b');
 b.innerHTML='<span>0'+(i+1)+'</span>'+name;
 b.title=format(t)+' · '+name;b.style.left=mark.style.left=(100*t/72)+'%';
 b.onclick=()=>seek(exploring?[0,26,40,58][i]:t);
 $('chapters').append(b);$('ticks').append(mark);return {b,mark};
});
}
layout();
function switchFilm(id){
 if(film===id)return;
 hidePreview();
 positions.set(film,time===72?0:time);
 if(exploring||returning)exitMode(false,true);
 version++;film=id;time=positions.get(id)||0;
 orbit=neutral();goal=home=null;fingers.clear();seekHeld=resumeDrag=false;waiting=false;
 backend?.change(film);lostPlayer?.change(film);
 detail();pins([]);layout();clean(false);setRunning(false);
}
window.addEventListener('popstate',()=>switchFilm(fromURL()));
window.addEventListener('hashchange',()=>switchFilm(fromURL()));
function updateUI(){
 const index=chapters.findLastIndex(([t])=>t<=time);
 if(chapter!==index){
   chapter=index;
   chapterEls.forEach(({b,mark},i)=>{b.setAttribute('aria-current',String(i===index));mark.classList.toggle('done',i<=index)});
   world.setAttribute('aria-label',chapters[index][1]+' · Visualização 3D');
 }
 $('fullMotion').hidden=flat||!motion.checked||exploring||time>1;
 $('resetView').hidden=flat||exploring||returning!==null||!adjusted();
 const intro=!playing&&!exploring&&!returning&&!adjusted()&&(time===0||time===72);
 body.classList.toggle('playing',playing);
 body.classList.toggle('intro',intro);
 if(intro)$('startText').textContent=time===72?'Rever filme':'Iniciar filme';
 const f=format(time);if($('current').textContent!==f)$('current').textContent=f;
 slider.value=time;
 const description=f+' de 01:12 · '+chapters[index][1];
 if(slider.getAttribute('aria-valuetext')!==description)slider.setAttribute('aria-valuetext',description);
 $('rail').style.setProperty('--pos',(time/72*100)+'%');
 const cue=cc.checked&&captions.find(([a,b])=>a<=time&&time<b);
 const subtitle=cue?cue[2]:'';
 const ease=x=>clamp(x)**2*(3-2*clamp(x));
 $('subtitle').style.opacity=cue&&playing&&!motion.checked?ease(Math.min(time-cue[0],cue[1]-time)/.21):1;
 const head=$('hero');
 const titleFade=!adjusted()&&!motion.checked&&playing&&(time<1||time>70.7);
 head.classList.toggle('dissolve',titleFade);
 head.style.opacity=titleFade?1-ease(Math.min(time,(72-time)/1.3)):1;
 if(titleFade)$('startText').textContent=time>70?'Rever filme':'Iniciar filme';
 const cap=$('subtitle').firstElementChild;if(cap.textContent!==subtitle)cap.textContent=subtitle;
 const {scale,formula,detail:step,key}=annotation(film,time);
 const gap=Math.min(...[13.7,19.4,29.6,31.35,52,62.5].map(at=>Math.abs(time-at)));
 const changes=processos[film].passos.map(([at])=>at);
 const change=Math.min(...changes.map(at=>Math.abs(time-at)));
 $('formula').style.opacity=$('step').style.opacity=playing&&!motion.checked?ease(change/.225):1;
 $('context').style.opacity=playing&&!motion.checked?ease(gap/.36):1;
 if($('scale').textContent!==scale)$('scale').textContent=scale;
 if(shownFormula!==formula){shownFormula=formula;$('formula').innerHTML=formula.replace(/[₀-₉ₙ]+/g,x=>'<sub>'+[...x].map(c=>c==='ₙ'?'n':c.charCodeAt(0)-8320).join('')+'</sub>')}
 if($('step').textContent!==step)$('step').textContent=step;
 legend(key);
}
// Legenda de cores dos corpos luminosos. Só é refeita quando o conjunto muda.
let shownKey,shownFormula='';
function legend(key){
 if(shownKey===key)return;shownKey=key;
 $('key').replaceChildren(...(key||[]).map(([color,name])=>{
   const item=document.createElement('span'),dot=document.createElement('i');
   dot.style.background=color;dot.style.boxShadow='0 0 9px '+color;item.append(dot,name);return item;
 }));
}
$('notesBody').addEventListener('input',e=>recalcular(e.target));
function detail(name=''){
 selected=name;$('detail').hidden=!name;
 if(name){
   $('detail').querySelector('h2').textContent=name;
   $('detail').querySelector('p').textContent=facts[name];
 }
 for(const pin of $('spots').children)pin.setAttribute('aria-expanded',String(pin.title===selected));
}
$('dismiss').onclick=()=>detail();
function pins(points){
 const seen=[],box=$('spots');
 const short=innerHeight<=560&&innerWidth>innerHeight;
 const top=short?107:innerWidth<=660?136:Math.max(136,innerHeight*.044+124);
 const bottom=innerHeight-(short?136:innerWidth<=660?205:Math.max(190,innerHeight*.047+163));
 for(const p of points){
   if(!facts[p.title]||p.z>1||p.z< -1||p.x<0||p.x>1||p.y<0||p.y>1)continue;
   const ax=innerWidth*p.x,ay=innerHeight*p.y;
   const x=clamp(ax,28,innerWidth-28),y=clamp(ay,top,bottom);
   // Desvia o botão, mantendo o traço no ponto efetivo do modelo.
   const candidates=[[0,0],[54,0],[-54,0],[0,-54],[0,54],[47,39],[-47,-39]];
   for(const [dx,dy] of candidates){
     const px=x+dx,py=y+dy;
     if(px<26||px>innerWidth-26||py<top||py>bottom||seen.some(q=>Math.hypot(px-q.x,py-q.y)<49))continue;
     seen.push({x:px,y:py,ax,ay,title:p.title});break;
   }
 }
 const names=seen.map(p=>p.title).join('|');
 if(box.dataset.ids!==names){
   box.replaceChildren();box.dataset.ids=names;
   for(const p of seen){
     const b=document.createElement('button');b.className='pin';label(b,p.title);b.textContent='+';
     b.setAttribute('aria-controls','detail');
     b.onclick=()=>detail(selected===p.title?'':p.title);box.append(b);
   }
   detail(seen.some(p=>p.title===selected)?selected:'');
 }
 seen.forEach(({x,y,ax,ay,title},i)=>{
   const el=box.children[i];el.style.left=x+'px';el.style.top=y+'px';
   const dist=Math.hypot(ax-x,ay-y);
   el.style.setProperty('--leader',Math.max(0,dist-21)+'px');
   el.style.setProperty('--angle',Math.atan2(ay-y,ax-x)+'rad');
   el.style.setProperty('--hint',(clamp(x,105,innerWidth-105)-x)+'px');
   if(title===selected)$('detail').classList.toggle('right',x<innerWidth*.5);
 });
}
let lastImage='';
function draw(){
 updateUI();
 const t=motion.checked?stillTime(time):time;
 if(flat){
   const path=assets()+(narrow()?'v':'h')+stillTime(time)+'.webp';
   if(path!==lastImage){lastImage=path;$('still').src=path;$('still').alt=chapters[chapter][1]+' · quadro ilustrado'}
   updateBackup();
   return;
 }
 if(!backend||waiting)return;
 const result=backend.render(t,orbit);
 if(result instanceof Promise){
   waiting=true;stopMusic();stopVoice();$('loading').hidden=false;
   const player=backend,ticket=version;
   result.then(()=>{if(player!==backend||ticket!==version)return;waiting=false;$('loading').hidden=true;draw();sync()}).catch(err=>{if(player===backend&&ticket===version)fallback(err)});
 }else if(exploring)pins(result);
}
function sync(){
 startTime=performance.now()-time*1000;frames=0;measuring=performance.now();
 if(playing&&!muted&&!waiting&&!seekHeld)playMusic(time);else stopMusic();
 if(playing&&narration.checked&&!waiting&&!seekHeld)playVoice(film,time).catch(err=>console.warn('Narração indisponível.',err));else stopVoice();
}
function setRunning(value){
 playing=value;home=null;
 if(value&&time>=72)time=0;
 if(value&&(adjusted()||goal))recenter(180);
 icon($('play').firstElementChild,value?'pause':'play');
 label($('play'),value?'Pausar (Espaço)':'Reproduzir (Espaço)');
 sync();draw();
}
function toggle(){
 if(exploring)return exitMode(true);
 if(returning){returning.play=!returning.play;return}
 setRunning(!playing);
}
$('play').onclick=$('start').onclick=toggle;
$('fullMotion').onclick=()=>{motion.checked=false;motion.onchange()};
let dragged=false,downX=0,downY=0;
stage.onclick=()=>{if(!dragged&&body.classList.contains('clean'))clean(false)};
function seek(t){
 time=clamp(t,0,72);detail();
 if(!exploring){goal=home=null;orbit=neutral()}
 else if(motion.checked){orbit.inspect=1;orbit.ambient=0}
 if(returning){returning=null;orbit=neutral()}
 if(time>=72&&playing)setRunning(false);
 else {sync();draw()}
}
function step(now){
 const moved=advanceCamera(now);
 if(home&&!exploring&&!returning&&!waiting&&now>=home.start){
   if(!home.from){home.from={...orbit};goal=null}
   let s=clamp((now-home.start)/home.duration);s=s*s*(3-2*s);
   for(const k of ['x','y','z'])orbit[k]=home.from[k]*(1-s)+(k==='z'?s:0);
   if(s===1){home=null;orbit=neutral()}
   if(!playing)draw();
 }else if(moved&&!playing&&!exploring&&!returning)draw();
 if(returning){
   let d=clamp((now-returning.start)/720);d=d*d*(3-2*d);
   for(const key of ['x','y','z','inspect'])orbit[key]=returning.from[key]*(1-d)+(key==='z'?d:0);
   orbit.ambient=returning.from.ambient;
   if(d===1){orbit=neutral();const p=returning.play;returning=null;setRunning(p)}
   else draw();
 }else if(exploring&&!motion.checked&&!waiting&&!document.hidden){
   orbit.ambient=Math.max(0,(now-inspectStart)/1000);
   const f=clamp(orbit.ambient/.46);
   orbit.inspect=f*f*(3-2*f);
   draw();
 }else if(playing&&!seekHeld&&!waiting){
   time=clamp((now-startTime)/1000,0,72);
   if(time>=72){orbit=neutral();goal=null;setRunning(false)}
   else if(!motion.checked||stillTime(time)!==stillTime(+slider.value))draw();
   else if(Math.floor(time*10)!==Math.floor(+slider.value*10))updateUI();
   if(!flat&&!low&&quality.value==='auto'&&!motion.checked&&++frames>=65){
     if(now-measuring>3300){autoLow=true;resize()}
     frames=0;measuring=now;
   }
 }
 requestAnimationFrame(step);
}
function enter(){
 if(flat||exploring)return;
 hidePreview();
 returning=null;exploring=true;orbit.inspect=motion.checked?1:0;inspectStart=performance.now();
 body.classList.add('exploring');$('explore').setAttribute('aria-pressed','true');$('watch').setAttribute('aria-pressed','false');
 setRunning(false);
}
function exitMode(play,instant=false){
 if(!exploring&&!returning)return;
 exploring=false;goal=null;body.classList.remove('exploring');$('watch').setAttribute('aria-pressed','true');$('explore').setAttribute('aria-pressed','false');
 pins([]);detail();fingers.clear();
 if(instant||motion.checked){orbit=neutral();returning=null;setRunning(play)}
 else returning={from:{...orbit},play,start:performance.now()};
}
$('explore').onclick=enter;
$('watch').onclick=()=>exploring?exitMode(true):!playing&&toggle();
$('resume').onclick=()=>exitMode(true);
function zoom(f){
 if(flat||returning||!backend)return;
 home=null;
 if(playing)setRunning(false);
 const a=goal||orbit;
 steer(a.x,a.y,clamp(a.z*f,.48,1.8));
}
function spin(dx,dy){
 const a=goal||orbit;
 steer(clamp(a.x+dx,-Math.PI,Math.PI),clamp(a.y+dy,-1.14,1.14),a.z);
}
$('center').onclick=()=>recenter();
$('in').onclick=()=>zoom(.8);$('out').onclick=()=>zoom(1.25);
const fingers=new Map();
function span(){const [a,b]=fingers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
stage.onpointerdown=e=>{
 if(!backend||flat||returning||fingers.size>=2||e.button!==0)return;
 home=null;
 if(!fingers.size){downX=e.clientX;downY=e.clientY;dragged=false}else dragged=true;
 stage.setPointerCapture(e.pointerId);fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
};
stage.onpointermove=e=>{
 const a=fingers.get(e.pointerId);if(!a)return;home=null;
 if(Math.hypot(e.clientX-downX,e.clientY-downY)>5)dragged=true;
 const d=fingers.size===2?span():0;
 fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(d)zoom(clamp(d/Math.max(1,span()),.75,1.34));
 else spin((a.x-e.clientX)*.007,(e.clientY-a.y)*.006);
};
stage.onlostpointercapture=stage.onpointercancel=stage.onpointerup=e=>{
 if(fingers.delete(e.pointerId)&&!fingers.size&&playing&&!exploring)recenter(1250);
};
$('film').addEventListener('wheel',e=>{
 if(!backend||flat||!e.deltaY||e.ctrlKey||e.metaKey||e.target.closest('#films,footer,#detail,#guidance,header'))return;
 e.preventDefault();
 if(returning){returning=null;orbit.inspect=0;orbit.ambient=0}
 zoom(Math.exp(clamp(e.deltaY*(e.deltaMode===1?19:e.deltaMode===2?innerHeight:1),-260,260)*.0018));
},{passive:false});
slider.onpointerdown=e=>{hidePreview();seekHeld=true;resumeDrag=playing;stopMusic();stopVoice();if(flat)backup.pause();slider.setPointerCapture(e.pointerId)};
slider.oninput=()=>seek(+slider.value);
slider.onpointerup=slider.onpointercancel=slider.onlostpointercapture=()=>{
 if(!seekHeld)return;seekHeld=false;
 if(resumeDrag&&time<72&&!playing)setRunning(true);else sync();
};
const preview=$('preview'),thumb=$('thumb'),previewTime=$('previewTime');
let thumbDelay=0,pendingFrame='';
function hidePreview(){
 preview.hidden=true;clearTimeout(thumbDelay);pendingFrame='';
}
slider.onpointermove=e=>{
 if(e.pointerType==='touch'||seekHeld||innerWidth<=660||exploring)return;
 const rect=slider.getBoundingClientRect(),fraction=clamp((e.clientX-rect.x-7)/(rect.width-14));
 const at=fraction*72;
 preview.hidden=false;
 previewTime.textContent=format(at)+' · '+chapters.findLast(([t])=>t<=at)[1];
 preview.style.left=fraction*100+'%';
 const src=assets()+'h'+stillTime(at)+'.webp';
 if(pendingFrame===src)return;
 clearTimeout(thumbDelay);pendingFrame=src;
 thumb.hidden=true;
 if(innerHeight>560&&!motion.checked){
   thumbDelay=setTimeout(()=>{
     if(pendingFrame!==src)return;
     const image=new Image();
     image.onload=()=>{if(pendingFrame===src){thumb.src=src;thumb.hidden=false}};
     image.src=src;
   },125);
 }
};
slider.onpointerleave=hidePreview;
slider.onkeydown=e=>{
 if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key)){
   e.preventDefault();e.stopPropagation();seek(e.key==='Home'?0:e.key==='End'?72:time+(['ArrowLeft','ArrowDown'].includes(e.key)?-1:1));
 }
};
async function sound(enabled){
 muted=!enabled;music.checked=enabled;
 if(enabled){
  try{await unlock()}catch(err){console.warn(err);sound(false);$('choice').textContent='Áudio indisponível neste navegador.';return}
  if(muted)return;
 }
 icon($('sound').firstElementChild,enabled?'on':'mute');
 label($('sound'),enabled?'Desativar trilha sonora (M)':'Ativar trilha sonora (M)');sync();
}
$('sound').onclick=()=>sound(muted);music.onchange=()=>sound(music.checked);
function showNarration(){
 const on=narration.checked;
 icon($('voice').firstElementChild,on?'voice':'voiceOff');
 label($('voice'),on?'Desativar narração (N)':'Ativar narração (N)');
}
showNarration();
narration.onchange=()=>{
 try{localStorage.setItem(voicePreference,narration.checked?'ligada':'desligada')}catch{}
 if(narration.checked)preload(film);
 showNarration();sync();
};
$('voice').onclick=()=>narration.click();
cc.onchange=()=>{$('cc').setAttribute('aria-pressed',String(cc.checked));draw()};
$('cc').onclick=()=>cc.click();
quality.onchange=resize;
motion.onchange=()=>{
 try{localStorage.setItem(preference,motion.checked?'reduzido':'completo')}catch{}
 orbit.ambient=0;inspectStart=performance.now();if(exploring)orbit.inspect=motion.checked?1:0;draw();
};
function clean(v){hidePreview();body.classList.toggle('clean',v);$('reveal').hidden=!v}
$('hide').onclick=()=>clean(true);$('reveal').onclick=()=>clean(false);
if(!document.fullscreenEnabled)$('fullscreen').hidden=true;
$('fullscreen').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{});
document.onfullscreenchange=()=>label($('fullscreen'),document.fullscreenElement?'Sair da tela cheia (F)':'Tela cheia (F)');
function dialog(id){
 const d=$(id),resume=playing;
 if(returning)returning.play=false;
 if(playing)setRunning(false);
 d.showModal();d.scrollTop=0;
 d.onclose=()=>{if(resume&&!document.hidden)setRunning(true)};
}
$('more').onclick=()=>{const resume=$('settings').onclose;$('settings').onclose=null;$('settings').close();dialog('science');$('science').onclose=resume};
$('prefs').onclick=()=>dialog('settings');$('notes').onclick=()=>dialog('science');
window.addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey||document.querySelector('dialog[open]'))return;
 const k=e.key.toLowerCase();
 if(k===' '&&e.target.closest('button:focus-visible'))return;
 const keys={
  ' ':toggle,k:toggle,m:()=>$('sound').click(),n:()=>narration.click(),c:()=>$('cc').click(),h:()=>clean(!body.classList.contains('clean')),
  f:()=>$('fullscreen').click(),e:()=>exploring?exitMode(true):enter(),r:()=>recenter(),
  escape:()=>selected?detail():body.classList.contains('clean')?clean(false):exitMode(true),
  arrowleft:()=>exploring?spin(-.16,0):seek(time-5),arrowright:()=>exploring?spin(.16,0):seek(time+5),
  arrowup:()=>exploring&&spin(0,.13),arrowdown:()=>exploring&&spin(0,-.13),
  '+':()=>zoom(.86),'=':()=>zoom(.86),'-':()=>zoom(1.16),
  home:()=>seek(0),end:()=>seek(72)
 };
 if(/^[1-4]$/.test(k))chapterEls[+k-1].b.click();
 if(keys[k]){e.preventDefault();keys[k]()}
});
window.addEventListener('resize',resize);
document.addEventListener('visibilitychange',()=>{if(document.hidden){hidePreview();fingers.clear();seekHeld=resumeDrag=false;if(returning)returning.play=false;if(playing)setRunning(false)}});
world.addEventListener('webglcontextlost',e=>{e.preventDefault();lostPlayer=backend;fallback()});
world.addEventListener('webglcontextrestored',()=>{
 // Aguarda os ouvintes do Three.js restaurarem os recursos na GPU.
 requestAnimationFrame(()=>{
   if(!flat||!lostPlayer)return;
   backend=lostPlayer;lostPlayer=null;flat=false;updateBackup();
   world.hidden=false;$('still').hidden=$('flat').hidden=$('retry3d').hidden=true;
   $('explore').disabled=quality.disabled=false;$('explore').removeAttribute('title');
   resize();sync();
 });
});
const bookmark=()=>'gota-de-vinho:retomar:'+film;
$('retry3d').onclick=()=>{
 try{sessionStorage.setItem(bookmark(),String(time))}catch{}
 location.reload();
};
try{time=clamp(Number(sessionStorage.getItem(bookmark()))||0,0,72);sessionStorage.removeItem(bookmark())}catch{}
async function init(){
 try{
   const context=world.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});
   if(!context)return fallback();
   const {engine}=await import('./motor.js');
   const built=film,player=engine(world,context,built);
   await player.prepare();if(built!==film)player.change(film);backend=player;
   $('loading').hidden=true;resize();
 }catch(error){fallback(error)}
}
await init();sync();requestAnimationFrame(step);
