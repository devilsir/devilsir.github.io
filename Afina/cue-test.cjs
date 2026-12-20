const {chromium}=require(process.env.PLAYWRIGHT_PATH),assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage()
 await p.addInitScript(()=>{
   window.values=[]
   const start=AudioBufferSourceNode.prototype.start
   AudioBufferSourceNode.prototype.start=function(...args){
     const buf=this.buffer,rate=buf.sampleRate,x=buf.getChannelData(0),speed=this.playbackRate.value
     let first=x.findIndex(v=>Math.abs(v)>.03),count=0
     for(let i=Math.floor(2*rate);i<Math.floor(4*rate);i++)if(x[i]<=0&&x[i+1]>0)count++
     values.push({first:first/rate/speed,freq:count/2*speed,speed})
     return start.apply(this,args)
   }
 })
 await p.goto('http://127.0.0.1:4187/')
 const click=id=>p.click('#'+id),wait=()=>p.waitForSelector('#busy',{state:'hidden',timeout:30000})
 await click('vocal');await wait();await click('upload');await p.selectOption('#kind','solo')
 const sr=22050,len=sr*5,wav=Buffer.alloc(len*2+44)
 wav.write('RIFF');wav.writeUInt32LE(len*2+36,4);wav.write('WAVEfmt ',8);wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);wav.writeUInt32LE(sr,24);wav.writeUInt32LE(sr*2,28);wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(len*2,40)
 for(let i=Math.ceil(sr*1.25);i<len;i++)wav.writeInt16LE(Math.round(14000*Math.sin(2*Math.PI*220*i/sr)),44+2*i)
 await p.setInputFiles('#audio',{name:'cue.wav',mimeType:'audio/wav',buffer:wav})
 await p.click('#files button.primary');await wait()
 for(const delta of [3,-4,1,0]){
   for(let i=0;i<Math.abs(delta);i++){await click(delta<0?'lower':'higher');await wait()}
   if(delta===0){await p.selectOption('#speed','0.80');await wait()}
   await click('play');await p.waitForTimeout(300);await click('play')
   const data=await p.evaluate(()=>values.at(-1))
   console.log(await p.textContent('#tone'),data,await p.locator('#notes td').nth(1).textContent())
   const goal=delta===3?261.626:delta===-4?207.652:220
   assert.ok(Math.abs(data.freq-goal)<1.5)
   assert.ok(Math.abs(data.first-(delta===0?1.5625:1.25))<.04)
 }
 console.log('latency',await p.evaluate(()=>{const a=new AudioContext();const result=[a.baseLatency,a.outputLatency,a.sampleRate];a.close();return result}))
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
