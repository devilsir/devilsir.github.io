// “Âmbar suspenso” — partitura original, em nove frases de oito segundos.
// Uma única mixagem em memória permite retomar por deslocamento exato.
async function score(){
 const rate=32000,off=new OfflineAudioContext(2,72*rate,rate);
 const master=off.createGain();master.gain.value=.67;
 master.gain.setValueAtTime(.67,68);master.gain.linearRampToValueAtTime(0,72);
 master.connect(off.destination);
 function note(midi,t,len,gain,attack,pan,detune=0){
   const tone=off.createOscillator(),env=off.createGain(),space=off.createStereoPanner();
   space.pan.value=pan; tone.frequency.value=440*2**((midi-69)/12);tone.detune.value=detune;
   env.gain.setValueAtTime(0,t);env.gain.linearRampToValueAtTime(gain,t+attack);env.gain.exponentialRampToValueAtTime(.00001,t+len);
   tone.connect(env).connect(space).connect(master);tone.start(t);tone.stop(t+len);
 }
 const phrases=[[38,45,53,64,69],[34,41,50,60,65],[36,43,52,62,67],[33,40,48,59,64],[38,45,53,65,69],[41,48,55,64,72],[34,41,50,62,69],[36,43,52,67,74],[38,45,53,64,69]];
 phrases.forEach((ch,i)=>{
   const start=i*8;
   ch.slice(0,3).forEach((m,j)=>{
     note(m,start+j*.21,15,.131,2.42,j*.41-.43);
     note(m+12,start+j*.21,12,.049,2.8,.43-j*.41,5);
   });
   const pattern=i%2?[4,3,2,3]:[2,3,4,3];
   pattern.forEach((idx,j)=>{
     const m=ch[idx],t=start+[.41,2.25,3.74,6.1][j],pan=.46*Math.sin(j*3+i);
     note(m,t,5.8,.104,.034,pan);note(m+12,t,2.44,.021,.017,pan,3);
     note(m,t+.51,4.3,.033,.07,-pan,-4);
   });
 });
 note(81,9,3,.123,.008,.05);note(86,9.12,2,.054,.009,.27);
 return off.startRendering();
}
let output,bus,track,buffer,stamp;
export function context(){
 if(!output){output=new AudioContext();bus=output.createGain();bus.connect(output.destination)}
 return output;
}
// Abaixa a trilha enquanto a voz fala. Recebe [início, fim] no relógio de áudio.
export function duck(spans){
 const g=bus.gain,now=output.currentTime;
 g.cancelScheduledValues(now);g.setTargetAtTime(1,now,.35);
 for(const [a,b] of spans){g.setTargetAtTime(.42,Math.max(now,a-.15),.2);g.setTargetAtTime(1,Math.max(now,b),.35)}
}
export async function unlock(){
 await context().resume();buffer??=score();await buffer;
}
export function stopMusic(){
 stamp=null;
 if(track){const {src,g}=track,now=output.currentTime;g.gain.cancelScheduledValues(now);g.gain.setTargetAtTime(0,now,.012);src.stop(now+.08);track=null}
}
export async function playMusic(time){
 stopMusic();if(!output||!buffer||time>=72)return;
 const request=stamp={},data=await buffer;
 if(stamp!==request)return;
 const src=output.createBufferSource(),g=output.createGain();
 src.buffer=data;src.connect(g).connect(bus);
 g.gain.setValueAtTime(0,output.currentTime);g.gain.linearRampToValueAtTime(1,output.currentTime+.07);
 src.start(0,time);track={src,g};
}
