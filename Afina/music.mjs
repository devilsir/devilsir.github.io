// Afina 1. Quarter notes are the beat unit. Measured audio seconds remain authoritative.
import {note,hz,clamp} from './dsp.mjs'
export const PPQ=480
export const elapsed=(t,speed)=>t/speed
export const atTime=(clock,start,offset,speed)=>offset+Math.max(0,clock-start)*speed
export const compensate=(st,speed)=>st-12*Math.log2(speed)
export function seconds(beat,map){
  let t=0
  for(let i=0;i<map.length&&map[i].beat<beat;i++)
    t+=(Math.min(beat,map[i+1]?.beat??Infinity)-map[i].beat)*60/map[i].bpm
  return t
}
export function beats(t,map){
  let beat=0
  for(let i=0;i<map.length;i++){
    const n=map[i], d=((map[i+1]?.beat??Infinity)-n.beat)*60/n.bpm
    beat=n.beat+Math.min(t,d)*n.bpm/60
    if(t<=d)break
    t-=d
  }
  return beat
}
export function project(id,title,events=[],bpm=0){
  return {version:1,id,title,source:'original',ppq:PPQ,meter:[4,4],key:'C',tempo:bpm?[{beat:0,bpm}]:[],
    events,chords:[],lyrics:[],revision:0,analysis:'afina-2'}
}
export function clean(events){
  return events.map(({cells,...n})=>n).sort((a,b)=>a.a-b.a||b.m-a.m)
}
export const barSize=p=>p.meter[0]*4/p.meter[1]
export function validate(p){
  const ok=(v,min,max)=>Number.isFinite(v)&&v>=min&&v<=max
  if(!p||p.version!==1||typeof p.title!=='string'||p.title.length>200||!Array.isArray(p.events)||!Array.isArray(p.tempo)||
    p.ppq!==480||!Array.isArray(p.meter)||!Number.isInteger(p.meter[0])||!ok(p.meter[0],1,16)||![2,4,8,16].includes(p.meter[1])||
    p.tempo.length>256||p.tempo.some((e,i)=>!ok(e.bpm,10,500)||!ok(e.beat,0,5000)||(i?e.beat<=p.tempo[i-1].beat:e.beat!==0))||
    !p.events.length||p.events.length>3000||p.events.some(n=>!Number.isInteger(n.m)||!ok(n.m,0,127)||!ok(n.a,0,360)||!ok(n.b,n.a+.005,360.01))||
    ![p.lyrics,p.chords].every(a=>Array.isArray(a)&&a.length<=3000&&a.every(x=>ok(x.t,0,360)&&typeof x.text==='string'&&x.text.length<=500)))
    throw Error('Projeto inválido. Use Afina v1, até 6 minutos e 3.000 notas.')
  for(const c of p.chords)chord(c.text)
  p.events=clean(p.events);return p
}
export const labels=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B']
const pc=s=>({C:0,D:2,E:4,F:5,G:7,A:9,B:11}[s[0]]+(s[1]==='#'?1:s[1]==='b'?-1:0)+12)%12
const forms={'':[0,4,7],m:[0,3,7],dim:[0,3,6],aug:[0,4,8],sus:[0,5,7],sus4:[0,5,7],sus2:[0,2,7],
  '7':[0,4,7,10],maj7:[0,4,7,11],m7:[0,3,7,10],dim7:[0,3,6,9],m7b5:[0,3,6,10]}
export function chord(symbol,shift=0,alt=0){
  const m=/^([A-G][#b]?)(m|dim|aug|sus[24]?|7|maj7|m7|dim7|m7b5)?(?:\/([A-G][#b]?))?$/.exec(symbol)
  if(!m)throw Error('Cifra não suportada: '+symbol)
  const root=(pc(m[1])+shift+24)%12,bass=m[3]?(pc(m[3])+shift+24)%12:root
  const intervals=forms[m[2]||''], inv=intervals.indexOf((bass-root+12)%12)
  const notes=intervals.map(x=>60+root+x)
  if(inv<0)notes.unshift(48+bass)
  else for(let i=0;i<inv;i++)notes.push(notes.shift()+12)
  if(alt)notes[1]+=12
  while(notes[0]>65)for(let i=0;i<notes.length;i++)notes[i]-=12
  return {notes:notes.sort((a,b)=>a-b),inv,intervals,symbol:labels[root]+(m[2]||'')+(m[3]?'/'+labels[bass]:'')}
}
// Each line: seconds [optional chord]one syllable or a whole line
export function parseText(raw){
  const lyrics=[],chords=[]
  if(raw.length>80000)throw Error('Texto muito longo.')
  for(const line of raw.split(/\r?\n/).filter(x=>x.trim())){
    const match=/^(\d+(?:[.,]\d+)?)\s+(?:\[([^\]]+)\])?(.*)$/.exec(line.trim())
    if(!match)throw Error('Use segundos e texto. Exemplo: 1.50 [Am]sol')
    const t=Number(match[1].replace(',','.'))
    if(t>360||t<(lyrics.at(-1)?.t??0))throw Error('Tempos fora de ordem ou acima de 6 minutos.')
    if(match[2])chords.push({t,text:chord(match[2]).symbol})
    lyrics.push({t,text:match[3]})
  }
  return {lyrics,chords}
}
export const formatText=p=>p.lyrics.map(l=>{
  const c=p.chords.find(c=>c.t===l.t)
  return l.t+' '+(c?'['+c.text+']':'')+l.text
}).join('\n')
export function summarize(notes,samples,a,b,speed,tol){
  const rows=[]
  for(const n of notes){
    const left=Math.max(n.a,a), right=Math.min(n.b,b)
    if(right-left<.1)continue
    const list=samples.filter(s=>s.note===n&&s.t>=left&&s.t<right)
    const mean=list.reduce((sum,s)=>sum+s.cents,0)/(list.length||1)
    const sd=Math.sqrt(list.reduce((sum,s)=>sum+(s.cents-mean)**2,0)/(list.length||1))
    const len=(right-left)/speed
    const covered=Math.min(len,list.length*.04)
    rows.push({a:left,b:right,m:n.m,len,covered,cents:list.length?Math.round(mean):null,sd:list.length?Math.round(sd):null,
      onset:Number.isFinite(list[0]?.onset)?Math.round(1000*(list[0].onset-left)/speed):null,
      hits:list.filter(s=>Math.abs(s.cents)<=tol).length,total:list.length})
  }
  const sum=k=>rows.reduce((v,r)=>v+r[k],0)
  return {rows,coverage:Math.round(100*sum('covered')/(sum('len')||1)),accuracy:sum('total')?Math.round(100*sum('hits')/sum('total')):null}
}
export function synth(events,duration,sr){
  const voice=new Float32Array(Math.ceil(duration*sr)),base=new Float32Array(voice.length)
  for(const n of events){
    const dst=n.hand==='L'?base:voice,f=hz(n.m),v=.18*clamp((n.velocity||85)/90,.1,1.35)
    for(let i=Math.round(n.a*sr);i<n.b*sr&&i<dst.length;i++){
      const u=i/sr-n.a,w=f*u*2*Math.PI
      dst[i]+=v*Math.min(1,u*90,(n.b-i/sr)*35)*Math.exp(-.8*u)*(Math.sin(w)+.23*Math.sin(2*w)+.09*Math.sin(3*w))
    }
  }
  return {voice,base}
}
