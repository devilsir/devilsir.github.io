const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright')
const assert=require('node:assert/strict')
const base='http://127.0.0.1:4187/'
;(async()=>{
const browser=await chromium.launch({channel:'chrome', headless:true})
try{
 const p=await browser.newPage()
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort())
 await p.addInitScript(()=>{
   const connect=AudioNode.prototype.connect,start=AudioBufferSourceNode.prototype.start
   const tracks=[],meters=[],sources=[]
   window.started=0;window.ctxChanges=[];window.sinks=[];window.inputNodes=[]
   AudioNode.prototype.connect=function(dst,...args){
     if(dst===this.context.destination&&this instanceof AnalyserNode){
       window.bus=this;window.ac=this.context
       ac.addEventListener('statechange',()=>ctxChanges.push(ac.state))
     }
     if(dst===window.bus&&this instanceof GainNode)sinks.push(this)
     if(this instanceof MediaStreamAudioSourceNode)inputNodes.push({same:this.context===ac,dest:dst.constructor.name,sr:this.context.sampleRate})
     return connect.call(this,dst,...args)
   }
   AudioBufferSourceNode.prototype.start=function(...args){
     if(this.context===ac){started++;sources.push(this)}
     return start.apply(this,args)
   }
   window.report=()=>{
     const a=new Float32Array(bus.fftSize);bus.getFloatTimeDomainData(a)
     const x=a.subarray(-4096)
     return {t:+document.querySelector('#time').value,clock:ac.currentTime,rms:Math.sqrt(x.reduce((s,v)=>s+v*v,0)/x.length),
       state:ac.state,starts:started,playing:document.querySelector('#play').ariaLabel,mic:document.querySelector('#mic').getAttribute('aria-pressed'),
       gains:sinks.slice(-3).map(g=>Math.round(100*g.gain.value)),route:ac.sinkId||'default',sr:ac.sampleRate,inputs:inputNodes.length,live:tracks.filter(t=>t.readyState==='live').length}
   }
   window.simulate=()=>{
     navigator.mediaDevices.getUserMedia=()=>new Promise((resolve,reject)=>{
       window.answer=ok=>{
         if(!ok){reject(new DOMException('Permission denied','NotAllowedError'));return}
         const d=ac.createMediaStreamDestination(),g=ac.createGain(),o=ac.createOscillator()
         o.frequency.value=247;g.gain.value=.14;o.connect(g).connect(d);o.start()
         tracks.push(...d.stream.getTracks());meters.push(d)
         o.stop(ac.currentTime+12)
         resolve(d.stream)
       }
     })
     window.hide=hidden=>{
       Object.defineProperty(document,'hidden',{configurable:true,value:hidden})
       document.dispatchEvent(new Event('visibilitychange'))
     }
   }
 })
 await p.goto(base)
 const click=id=>p.click('#'+id),wait=()=>p.waitForSelector('#busy',{state:'hidden',timeout:180000})
 const permission=await p.evaluate(async()=>({state:(await navigator.permissions.query({name:'microphone'})).state,devices:(await navigator.mediaDevices.enumerateDevices()).map(d=>d.kind)}))
 console.log('existing permission',permission)
 const snap=async(label,ms=450)=>{
   await p.waitForTimeout(ms)
   const d=await p.evaluate(()=>report())
   console.log(label,JSON.stringify(d))
   return d
 }
 const answer=ok=>p.evaluate(ok=>window.answer(ok),ok)
 const hide=hidden=>p.evaluate(hidden=>window.hide(hidden),hidden)
 const practice=async()=>{
   await p.click('nav [data-page="catalog"]')
   await p.locator('#shelves article').filter({hasText:'Break Even'}).getByText('Praticar').click()
   await wait();assert.equal(await p.textContent('#song'),'Break Even')
   await p.fill('#a','30');await p.press('#a','Tab');await p.fill('#b','85');await p.press('#b','Tab')
   await p.selectOption('#practiceMode','music')
   for(const [id,v] of [['voice',61],['base',42],['guide',12]])await p.locator('#'+id).evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event('input'))},v)
 }
 await click('vocal');await wait()
 await p.evaluate(()=>simulate())

 const check=(prev,now,active)=>{
   assert.equal(now.state,'running');assert.equal(now.playing,'Pausar')
   assert.equal(now.mic,active?'true':'false');assert.equal(now.live,active?1:0)
   assert.ok(now.rms>.0001,'RMS after mixer')
   assert.ok(now.clock>prev.clock+.1,'audio clock moving')
   assert.ok(now.t>prev.t+.1,'transport moving')
   assert.ok(Math.abs(now.t-prev.t-now.clock+prev.clock)<.15,'musical position matches clock')
   assert.equal(now.starts,prev.starts);assert.deepEqual(now.gains,prev.gains)
 }
 await click('play')
 const a=await snap('Sing before',1300)
 await click('mic');const b=await snap('Sing pending');check(a,b,false)
 await p.evaluate(()=>ac.suspend());await answer(true)
 const c=await snap('Sing grant after suspension',800);check(b,c,true)
 assert.ok((await p.textContent('#tuner')).includes('Hz'),'input analysed')
 await click('mic');check(c,await snap('Sing off'),false)
 await click('play')
 await practice();await click('play')
 let prev=await snap('Break before',1000)
 for(const path of ['deny','grant','hidden','suspended','devicechange']){
   await click('mic')
   if(path==='hidden'){await hide(true);await p.waitForTimeout(250);await hide(false)}
   if(path==='suspended')await p.evaluate(()=>ac.suspend())
   const pending=await snap(path+' pending',650);check(prev,pending,false)
   await answer(path!=='deny')
   if(path==='devicechange')await p.evaluate(()=>navigator.mediaDevices.dispatchEvent(new Event('devicechange')))
   const after=await snap(path+' result',650);check(pending,after,path!=='deny')
   if(path==='deny'){assert.match(await p.textContent('#message'),/negada/);prev=after;continue}
   if(path==='suspended'){
     await p.evaluate(()=>ac.suspend())
     check(after,await snap('active suspended recovery',650),true)
   }
   await click('mic');prev=await snap(path+' off');check(after,prev,false)
 }
 await click('settings');console.log('health',await p.textContent('#outputStatus'));await p.click('#options .close')
 await click('play');await click('mic');await answer(true);await p.waitForTimeout(350)
 assert.equal(await p.getAttribute('#play','aria-label'),'Reproduzir')
 await click('play');const second=await snap('mic then play',700)
 assert.equal(second.starts,prev.starts+2);assert.ok(second.rms>.0001)
 await click('mic');check(second,await snap('off again'),false)
 const trace=await p.evaluate(()=>({ctxChanges,inputNodes}))
 console.log(trace)
 assert.ok(trace.inputNodes.every(i=>!i.same&&i.dest==='AnalyserNode'&&i.sr===a.sr))
 await click('play');await click('mic');await p.click('nav [data-page="home"]');await answer(true)
 const late=await snap('stale grant after leaving')
 assert.equal(late.live,0);assert.equal(late.playing,'Reproduzir')
 assert.deepEqual(errors,[]);console.log('PASS')
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})