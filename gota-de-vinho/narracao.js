// Narração das legendas na voz do Antonio. Os MP3 e os tempos vêm de narracao/gerar.py.
import {tempos,versao} from './narracao/tempos.js';
import {context,duck} from './trilha.js';
// As legendas seguem a fala: mesmo texto, com início e fim ajustados à narração.
export const cues=(film,captions)=>captions.map(([a,b,text],i)=>{const t=tempos[film]?.[i];return t?[t[0],t[1],text]:[a,b,text]});
const clips=new Map();
function clip(film,i){
 const path='narracao/'+film+'/'+i+'.mp3?v='+versao;
 if(!clips.has(path)){
   const load=fetch(path).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()})
     // Decodificar fora do contexto principal dispensa um gesto do usuário.
     .then(data=>new OfflineAudioContext(1,1,24000).decodeAudioData(data))
     .then(sound=>trim(sound,tempos[film][i][3]));
   load.catch(()=>clips.delete(path));clips.set(path,load);
 }
 return clips.get(path);
}
// Encurta o silêncio entre frases para a fala caber no ritmo do filme.
function trim(sound,cuts){
 if(!cuts.length)return sound;
 const rate=sound.sampleRate,data=sound.getChannelData(0),parts=[];let from=0;
 for(const [a,b] of cuts){parts.push(data.subarray(from,Math.round(a*rate)));from=Math.round(b*rate)}
 parts.push(data.subarray(from));
 const out=new AudioBuffer({length:parts.reduce((n,p)=>n+p.length,0),sampleRate:rate,numberOfChannels:1});
 let at=0;for(const p of parts){out.copyToChannel(p,0,at);at+=p.length}
 return out;
}
// Uma fala por vez, para não disputar conexões com as cenas em 3D.
let wanted;
export async function preload(film){
 wanted=film;
 for(let i=0;i<(tempos[film]?.length||0)&&wanted===film;i++)await clip(film,i).catch(()=>{});
}
// Mesmo tratamento da marcha dos cátions: graves um pouco mais cheios e uma sala discreta.
let voice;
function output(){
 if(voice)return voice;
 const c=context(),input=c.createGain(),body=c.createBiquadFilter(),room=c.createConvolver(),wet=c.createGain();
 const n=Math.floor(c.sampleRate*3.6),echo=c.createBuffer(2,n,c.sampleRate);
 for(let ch=0;ch<2;ch++){const d=echo.getChannelData(ch);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**2.6}
 body.type='lowshelf';body.frequency.value=190;body.gain.value=3.5;
 room.buffer=echo;wet.gain.value=.2;input.gain.value=1.15;
 input.connect(body);body.connect(c.destination);body.connect(room);room.connect(wet).connect(c.destination);
 return voice=input;
}
let stamp,active=[];
export function stopVoice(){
 if(!stamp)return;
 stamp=null;
 const now=context().currentTime;
 for(const {src,g} of active){g.gain.cancelScheduledValues(now);g.gain.setTargetAtTime(0,now,.02);src.stop(now+.15)}
 active=[];duck([]);
}
// Agenda no relógio de áudio todas as falas que restam a partir do instante pedido.
export async function playVoice(film,time){
 stopVoice();const list=tempos[film];if(!list||time>=72)return;
 const request=stamp={},asked=performance.now(),c=context();
 await c.resume();
 if(stamp!==request)return;
 const out=output(),zero=c.currentTime-(performance.now()-asked)/1000-time; // instante 0 do filme no relógio de áudio
 duck(list.filter(([a,,d])=>a+d>time).map(([a,,d])=>[zero+a,zero+a+d]));
 for(const [i,[a,,d]] of list.entries()){
   if(a+d<=time)continue;
   try{
     const sound=await clip(film,i);if(stamp!==request)return;
     const start=Math.max(c.currentTime,zero+a),offset=Math.max(0,start-zero-a);
     if(offset>=sound.duration)continue;
     const src=c.createBufferSource(),g=c.createGain();
     src.buffer=sound;src.connect(g).connect(out);
     if(offset>0){g.gain.setValueAtTime(0,start);g.gain.linearRampToValueAtTime(1,start+.04)}
     src.start(start,offset);active.push({src,g});
   }catch(error){console.warn('Narração indisponível.',error)}
 }
}
