import {project,beats,seconds,validate,labels,barSize} from './music.mjs'
const u32=n=>[n>>>24,n>>>16&255,n>>>8&255,n&255]
const u16=n=>u32(n).slice(2)
const text=s=>Array.from(new TextEncoder().encode(s))
function vlq(n){
 let arr=[n&127]
 while(n>>>=7)arr.unshift(128|n&127)
 return arr
}
export function midi(p){
 validate(p)
 if(!p.tempo.length)throw Error('Confirme a grade.')
 const tick=t=>Math.round(beats(t,p.tempo)*480),tracks=new Map([['meta',[]]])
 const meta=tracks.get('meta')
 meta.push([0,255,88,4,p.meter[0],Math.log2(p.meter[1]),24,8])
 for(const v of p.tempo)meta.push([Math.round(v.beat*480),255,81,3,...u32(Math.round(6e7/v.bpm)).slice(1)])
 for(const n of p.events){
  const k=n.track??(n.hand==='L'?2:1)
  if(!tracks.has(k))tracks.set(k,[])
  const events=tracks.get(k),channel=(n.channel??(n.hand==='L'?1:0))&15
  events.push([tick(n.a),144+channel,n.m,Math.min(127,Math.max(1,n.velocity||80))],[Math.max(tick(n.a)+1,tick(n.b)),128+channel,n.m,0])
 }
 if(tracks.size>128)throw Error('Muitas trilhas MIDI.')
 const bytes=[...text('MThd'),...u32(6),0,1,...u16(tracks.size),...u16(480)]
 for(const events of tracks.values()){
   let last=0
   const data=[]
   for(const [t,...args] of events.sort((a,b)=>a[0]-b[0]||a[1]-b[1])){data.push(...vlq(t-last),...args);last=t}
   data.push(0,255,47,0);bytes.push(...text('MTrk'),...u32(data.length),...data)
 }
 return new Uint8Array(bytes)
}
export function parseMidi(bytes){
 let i=0,limit=bytes.length
 function expect(test){if(!test)throw Error('MIDI inválido ou formato não suportado.')}
 function byte(){expect(i<limit);return bytes[i++]}
 function read(n){let x=0;while(n--)x=x*256+byte();return x}
 function varint(){let v=0;for(let j=0;j<4;j++){const b=byte();v=v*128+(b&127);if(b<128)return v}expect(false)}
 expect(read(4)===0x4d546864&&read(4)===6&&read(2)<=1)
 const tracks=read(2),ppq=read(2)
 expect(tracks>0&&tracks<=128&&ppq>0&&ppq<32768)
 const tempo=new Map([[0,120]]),p=project('midi','Sequência MIDI')
 p.source='MIDI';p.key=''
 let meterSeen=false
 for(let track=0;track<tracks;track++){
   limit=bytes.length;expect(read(4)===0x4d54726b)
   const length=read(4);limit=i+length;expect(limit<=bytes.length)
   let tick=0,running=0
   const pending=new Map()
   while(i<limit){
     tick+=varint()
     let status=byte()
     if(status<128){expect(running>=128);status=running;i--}
     if(status===255){
       const kind=byte(),size=varint()
       if(kind===81&&size===3)tempo.set(tick/ppq,6e7/read(3))
       else if(kind===88&&size===4){
         const num=byte(),den=2**byte();read(2)
         if(!meterSeen){p.meter=[num,den];meterSeen=true}
         else if(num!==p.meter[0]||den!==p.meter[1])throw Error('Mudança de métrica não suportada.')
       }else i+=size
       expect(i<=limit);continue
     }
     if(status===240||status===247){const n=varint();i+=n;expect(i<=limit);continue}
     expect(status<240);running=status
     const op=status>>4,channel=status&15,m=byte(),v=op===12||op===13?0:byte()
     expect(m<128&&v<128)
     const key=channel*128+m
     if(op===9&&v){
       if(!pending.has(key))pending.set(key,[])
       pending.get(key).push({m,start:tick,velocity:v,channel,track})
     }else if(op===8||op===9){
       const n=pending.get(key)?.shift()
       if(n&&tick>n.start)p.events.push({...n,end:tick})
       expect(p.events.length<=3000)
     }
   }
 }
 p.tempo=[...tempo].map(([beat,bpm])=>({beat,bpm})).sort((a,b)=>a.beat-b.beat)
 expect(p.tempo.length<257)
 p.events=p.events.map(({start,end,...n})=>({...n,a:seconds(start/ppq,p.tempo),b:seconds(end/ppq,p.tempo)}))
 return validate(p)
}
export function xml(p){
 if(!p.tempo.length||!p.events.length)throw Error('Sem notas ou andamento.')
 const at=t=>Math.round(beats(t,p.tempo)*480),size=barSize(p)*480,end=Math.max(...p.events.map(n=>at(n.b)))
 let s='<?xml version="1.0" encoding="UTF-8"?><score-partwise version="4.0"><part-list><score-part id="P1"><part-name>Afina</part-name></score-part></part-list><part id="P1">'
 const rest=d=>d>0?'<note><rest/><duration>'+d+'</duration></note>':''
 for(let t=0;t<end;t+=size){
   s+='<measure number="'+(1+t/size)+'">'
   if(!t)s+='<attributes><divisions>480</divisions><time><beats>'+p.meter[0]+'</beats><beat-type>'+p.meter[1]+'</beat-type></time><clef><sign>G</sign><line>2</line></clef></attributes>'
   for(const v of p.tempo){
     const k=Math.round(v.beat*480)-t
     if(k>=0&&k<size)s+='<direction><direction-type><words>'+v.bpm+' BPM</words></direction-type><offset>'+k+'</offset><sound tempo="'+v.bpm+'"/></direction>'
   }
   let pos=t
   for(const n of p.events){
     const a=at(n.a),b=at(n.b)
     if(b<=t||a>=t+size)continue
     const u=Math.max(a,t),v=Math.min(b,t+size),letter=labels[n.m%12]
     s+=u<pos?'<backup><duration>'+(pos-u)+'</duration></backup>':rest(u-pos)
     s+='<note><pitch><step>'+letter[0]+'</step>'+(letter.length>1?'<alter>1</alter>':'')+'<octave>'+(Math.floor(n.m/12)-1)+'</octave></pitch><duration>'+(v-u)+'</duration>'+(a<t?'<tie type="stop"/>':'')+(b>t+size?'<tie type="start"/>':'')+'<voice>'+(n.hand==='L'?2:1)+'</voice></note>'
     pos=v
   }
   s+=rest(t+size-pos)+'</measure>'
 }
 return s+'</part></score-partwise>'
}
