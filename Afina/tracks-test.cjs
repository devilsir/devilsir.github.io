const {chromium}=require(process.env.PLAYWRIGHT_PATH),assert=require('node:assert/strict')
;(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
 const page=await browser.newPage()
 const root='http://127.0.0.1:4187/',requests=[],errors=[]
 await page.route('**/*',route=>route.request().url().startsWith(root)?route.continue():route.abort())
 page.on('request',r=>{if(r.url().startsWith(root+'tracks/'))requests.push(r.url().slice(root.length))})
 page.on('pageerror',e=>errors.push(e.message))
 await page.addInitScript(()=>{
   const start=AudioBufferSourceNode.prototype.start
   window.metrics=[]
   AudioBufferSourceNode.prototype.start=function(...args){
     const x=this.buffer.getChannelData(0),sr=this.buffer.sampleRate
     const chunk=x.slice(30*sr,45*sr)
     const rms=Math.sqrt(chunk.reduce((sum,v)=>sum+v*v,0)/chunk.length)
     window.metrics.push({rms,length:x.length,chunk})
     return start.apply(this,args)
   }
 })
 await page.goto(root)
 const click=id=>page.click('#'+id),read=id=>page.textContent('#'+id)
 const wait=()=>page.waitForSelector('#busy',{state:'hidden',timeout:180000})
 const play=async()=>{
  await click('play')
  await page.waitForFunction(()=>Number(document.getElementById('time').value)>30.8);await page.waitForFunction(()=>Number(document.getElementById('time').value)<30.65);assert.ok(await page.evaluate(()=>metrics.length>=4))
  assert.equal(await page.getAttribute('#play','aria-label'),'Pausar')
  await click('play')
  console.log('play',await page.inputValue('#time'),await page.evaluate(()=>metrics.slice(-2).map(({rms,length})=>({rms,length}))))
 }
 console.log('navigation',await page.evaluate(()=>performance.getEntriesByType('navigation')[0].loadEventEnd),'ms')
 const clickCatalog=()=>page.click('nav [data-page=catalog]')
 const names=['Break Even','What Was I Made For?','Golden']
 for(const [i,name] of names.entries()){
   await clickCatalog();await page.waitForSelector('#shelves .card')
   assert.equal(requests.length,i)
   const rows=page.locator('#shelves .card')
   assert.equal(await rows.filter({hasText:'mp4'}).count(),3)
   assert.equal(await rows.filter({hasText:'Ordinary'}).getByText('Importar').count(),1)
   const stamp=Date.now();console.log('select',name)
   await rows.filter({hasText:name}).getByText('Praticar').click()
   await wait()
   console.log('elapsed',Date.now()-stamp,'ms',await page.evaluate(()=>performance.memory?.usedJSHeapSize),await read('song'),await read('length'),await read('info'),await read('message'),requests.at(-1))
   assert.equal(await read('song'),name)
   assert.equal(requests.length,i+1)
   assert.ok(await page.locator('#notes tr').count()>0)
   assert.ok(await page.isEnabled('#base'))
   await page.fill('#a','30');await page.press('#a','Tab')
   await page.fill('#b','31.5');await page.press('#b','Tab')
   await play()
   if(name!=='Golden')continue
   const notes=()=>page.locator('#notes tr').evaluateAll(rows=>rows.map(r=>[r.cells[0].textContent,parseFloat(r.cells[1].textContent),parseFloat(r.cells[2].textContent)]))
   await page.evaluate(()=>window.originalChunk=metrics.slice(-2));const before=await notes()
   console.log('Golden 30-45',before.filter(n=>n[1]>=30&&n[1]<45))
   const jumps=before.filter(([m,t],i)=>i&&t-before[i-1][2]<.35&&m.slice(0,-1)===before[i-1][0].slice(0,-1)&&Math.abs(+m.at(-1)-Number(before[i-1][0].at(-1)))===1)
   console.log('direct octave jumps',jumps.length,jumps.slice(0,5))
   await click('higher');await wait();assert.equal(await read('tone'),'+1 st')
   const after=await notes()
   assert.deepEqual(before.map(n=>n.slice(1)),after.map(n=>n.slice(1)))
   await click('rewind');await play()
   const report=await page.evaluate(async()=>{
     const {detect,rate}=await import('./dsp.mjs')
     const [v,b,v2,b2]=[...originalChunk,...metrics.slice(-2)]
     const measure=(a,c)=>{
       const diffs=[]
       for(let j=0;j<a.chunk.length-1400;j+=882){
         const f=detect(a.chunk,rate,j),g=detect(c.chunk,rate,j)
         if(f.state==='ok'&&g.state==='ok')diffs.push(g.midi-f.midi)
       }
       diffs.sort((x,y)=>x-y)
       return {frames:diffs.length,median:diffs[diffs.length>>1],sameLength:a.length===c.length}
     }
     return {voice:measure(v,v2),base:measure(b,b2),correlation:v.chunk.reduce((s,x,i)=>s+x*b.chunk[i],0)/v.chunk.length/v.rms/b.rms}
   })
   console.log('Golden +1 st',report)
   assert.ok(Math.abs(report.voice.median-1)<.2&&report.voice.sameLength&&report.base.sameLength)
 }
 await page.reload();await clickCatalog();await page.waitForSelector('#shelves .card');assert.equal(requests.length,3);assert.deepEqual(errors,[]);console.log('OK',requests)
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})