import {sample,melody,transpose} from './dsp.mjs'
import {compensate,synth} from './music.mjs'
import {rate} from './dsp.mjs'
import {separate} from './separate.mjs'
self.onmessage=({data})=>{
  try {
    const progress=(task,start,size)=>v=>self.postMessage({task,percent:Math.round(start+size*v)})
    const split=data.kind==='mix'
    if(data.kind==='instrument'){data.base=data.voice;data.voice=new Float32Array(data.base.length)}
    const {voice,base}=data.kind==='score'?synth(data.events,data.duration,rate):split?separate(data.voice,progress('Separando voz e base',0,75)):data.kind==='demo'?sample():data
    const st=compensate(data.shift||0,data.speed||1)
    const curve=[]
    const result=data.kind==='shift'?
      {voice:transpose(voice,st,progress('Transpondo voz',0,base?50:100)),base:base&&transpose(base,st,progress('Transpondo base',50,50))}:
      {voice,base,curve,notes:data.events|| (data.kind==="instrument"?[]:melody(voice,progress('Extraindo melodia',split?75:0,split?25:100),split,curve))}
    self.postMessage(result,[result.voice.buffer,...(result.base?[result.base.buffer]:[])])
  } catch(e){self.postMessage({error:e.message})}
}
