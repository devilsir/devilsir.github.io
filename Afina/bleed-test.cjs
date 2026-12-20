const {chromium}=require(process.env.PLAYWRIGHT_PATH),assert=require('node:assert/strict')
;(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
 const page=await browser.newPage()
 const root='http://127.0.0.1:4187/',errors=[]
 await page.route('**/*',route=>route.request().url().startsWith(root)?route.continue():route.abort())
 page.on('pageerror',e=>errors.push(e.message))
 await page.addInitScript(()=>{
  const connect=AudioNode.prototype.connect,start=AudioBufferSourceNode.prototype.start
  window.starts=0;window.sinks=[];window.echo=false
  AudioBufferSourceNode.prototype.start=function(...args){starts++;return start.apply(this,args)}
  AudioNode.prototype.connect=function(dst,...args){
   if(dst===this.context.destination){window.bus=this;
    if(!window.out){
      window.ac=this.context;window.out=ac.createAnalyser();out.fftSize=2048
      window.delay=ac.createDelay();delay.delayTime.value=.068;out.connect(delay);out.connect(ac.createMediaStreamDestination())
    }
    connect.call(this,out)
   }
   if(dst===window.bus&&this instanceof GainNode)sinks.push(this);return connect.call(this,dst,...args)
  }
  window.meter=()=>{
   const x=new Float32Array(2048);out.getFloatTimeDomainData(x)
   return {time:+document.querySelector('#time').value,clock:ac.currentTime,starts,rms:Math.sqrt(x.reduce((s,v)=>s+v*v,0)/x.length),gains:sinks.slice(-3).map(x=>x.gain?.value),mode:document.querySelector('#phones')?.checked??document.querySelector('#practiceMode')?.value,score:document.querySelector('#score').textContent,result:document.querySelector('#result').textContent}
  }
  navigator.mediaDevices.getUserMedia=async()=>{
   const ctx=window.ac||new AudioContext(),dest=ctx.createMediaStreamDestination(),gain=ctx.createGain()
   if(window.echo){gain.gain.value=.35;delay.connect(gain);gain.connect(dest)}
   return dest.stream
  }
 })
 await page.goto(root)
 const click=id=>page.click('#'+id),read=id=>page.textContent('#'+id)
 const wait=()=>page.waitForSelector('#busy',{state:'hidden',timeout:180000})
 const measure=async label=>{await page.waitForTimeout(800);const m=await page.evaluate(()=>meter());console.log(label,m);return m}
 await click('singTab');await wait()
 
 
 await click('library');await page.waitForSelector('#shelf[open]')
 await page.locator('#collection .entry').filter({hasText:'Break Even'}).getByText('Praticar').click()
 await wait();assert.equal(await read('song'),'Break Even')
 for(const [id,v] of [['a','30'],['b','80']]){await page.fill('#'+id,v);await page.press('#'+id,'Tab')}
 for(const [id,v] of [['voice',61],['base',42],['guide',12]])await page.locator('#'+id).evaluate((el,v)=>{el.value=v;el.dispatchEvent(new Event('input'))},v)
 await click('play');const a=await measure('play')
 await click('mic');const b=await measure('play then mic')
 
 await click('mic');const c=await measure('mic off')
 await click('play')
 
 await click('mic');await click('play');const d=await measure('mic then play')
 await click('mic');const e=await measure('mic off again')
 await page.evaluate(()=>window.echo=true)
 await click('mic');
 await page.waitForTimeout(4000);const f=await measure('bleed')
 for(const [id,v] of [['voice',0],['base',0],['guide',90]])await page.locator('#'+id).evaluate((el,v)=>{el.value=v;el.dispatchEvent(new Event('input'))},v)
 await page.click('#results summary');await click('clear')
 await page.evaluate(()=>{window.results={};window.inter=setInterval(()=>{const r=document.querySelector('#result').textContent;results[r]=(results[r]||0)+1},40)})
 await page.waitForTimeout(7000)
 const g=await measure('only guide via simulated leakage')
 console.log(await page.evaluate(()=>{clearInterval(inter);return results}))
 {
  assert.equal(g.score,'Sem avaliação')
  for(const m of [a,b,c,d,e,f]){assert.ok(m.rms>.0001);assert.equal(m.mode,'music');assert.deepEqual(m.gains.map(x=>Math.round(100*x)),[61,42,12])}
  for(const [prev,m] of [[a,b],[b,c],[d,e],[e,f]]){
    assert.equal(m.starts,prev.starts)
    assert.ok(Math.abs(m.time-prev.time-(m.clock-prev.clock))<.13)
  }
  assert.equal(f.score,'Sem avaliação')
  await page.waitForFunction(()=>document.querySelector('#result').textContent==='Eco da música',null,{timeout:14000})
  await page.selectOption('#practiceMode','silent')
  const silent=await measure('silent requested');assert.equal(silent.rms,0);assert.equal(silent.score,'Sem avaliação')
  await page.selectOption('#practiceMode','music')
  for(const [id,v] of [['voice',61],['base',42],['guide',12]])await page.locator('#'+id).evaluate((el,v)=>{el.value=v;el.dispatchEvent(new Event('input'))},v)
  const resumed=await measure('back to music');assert.ok(resumed.rms>.0001);assert.equal(resumed.starts,silent.starts);assert.equal(resumed.score,'Sem avaliação')
  await click('mic');await page.evaluate(()=>{
    navigator.mediaDevices.getUserMedia=async()=>{
      const dest=ac.createMediaStreamDestination(),osc=ac.createOscillator(),gain=ac.createGain()
      osc.frequency.value=247;gain.gain.value=.23;osc.connect(gain).connect(dest);osc.start()
      return dest.stream
    }
  })
  await click('clear');await click('rewind');await click('mic')
  await page.waitForFunction(()=>document.querySelector('#score').textContent.includes('amostra'),null,{timeout:17000})
  console.log('Independent signal',await read('score'),await read('result'))
 }
 assert.deepEqual(errors,[]);console.log('OK')
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})