import {createRequire} from 'node:module'
import {rate,hz,sample} from './dsp.mjs'
import assert from 'node:assert/strict'
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright')
const browser=await chromium.launch({channel:'chrome',headless:true})
const errors=[]
function wav(samples,name='ensaio.wav'){
 const len=samples.length*2,b=Buffer.alloc(len+44)
 b.write('RIFF');b.writeUInt32LE(36+len,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16)
 b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(rate,24);b.writeUInt32LE(2*rate,28)
 b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(len,40)
 samples.forEach((v,i)=>b.writeInt16LE(Math.round(v*30000),44+i*2))
 return {name,mimeType:'audio/wav',buffer:b}
}
try{
 const page=await browser.newPage({viewport:{width:1366,height:768},hasTouch:true})
 page.setDefaultTimeout(5500)
 page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 page.on('console',m=>{if(m.type()==='error') console.log(m.text())})
 const click=id=>page.click('#'+id),get=id=>page.textContent('#'+id)
 const ready=()=>page.waitForSelector('#busy',{state:'hidden',timeout:18000})
 const fit=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await page.goto('http://127.0.0.1:4187/')
 await page.click('[data-page="learn"]');await page.click('#pianoTab')
 await page.waitForSelector('#keyboard button')
 console.log('Inputs',await page.evaluate(async()=>(await navigator.mediaDevices.enumerateDevices()).filter(x=>x.kind==='audioinput').length))
 await fit()
 if(process.env.CAPTURAS) await page.screenshot({path:'qa-desktop.png',fullPage:true})
 await page.click('[aria-label="Ré4"]')
 assert.equal(await get('counter'),'0 / 8')
 await page.click('[aria-label="Dó4"]')
 assert.equal(await get('target'),'Ré4')
 for(const c of 'sdfghjk') await page.keyboard.press(c)
 assert.equal(await get('percent'),'100%')
 await click('reset')
 await page.setViewportSize({width:375,height:812});await page.waitForTimeout(200)
 await fit();if(process.env.CAPTURAS) await page.screenshot({path:'qa-mobile.png',fullPage:true})
 await page.tap('[aria-label="Dó4"]');assert.equal(await get('target'),'Ré4')
 await page.setViewportSize({width:320,height:720});await fit()
 await page.setViewportSize({width:375,height:812})
 console.log('Piano OK')
 await click('singTab');await ready();await fit()
 console.log(await get('info'))
 if(process.env.CAPTURAS) await page.screenshot({path:'qa-voice.png',fullPage:true})
 await click('library');await page.waitForSelector('#shelf[open]');assert.equal(await page.locator('.entry button').count(),5)
 await page.locator('#shelf .close').click()
 await page.setViewportSize({width:1240,height:910})
 if(process.env.CAPTURAS) await page.screenshot({path:'qa-sing.png',fullPage:true})
 // Route an attenuated, delayed copy of the demo to a simulated mic.
 // Observe the actual speaker path without opening a physical device.
 await page.evaluate(()=>{
   const connect=AudioNode.prototype.connect
   AudioNode.prototype.connect=function(dest,...args){
     if(dest===this.context.destination && this instanceof AnalyserNode){
       AudioNode.prototype.connect=connect
       const ctx=this.context,delay=ctx.createDelay(),gain=ctx.createGain()
       delay.delayTime.value=.068;gain.gain.value=.35
       this.connect(delay).connect(gain)
       navigator.mediaDevices.getUserMedia=async()=>{
         const input=ctx.createMediaStreamDestination()
         gain.connect(input);return input.stream
       }
     }
     return connect.call(this,dest,...args)
   }
 })
 const echo=()=>page.waitForFunction(()=>document.querySelector('#result').textContent==='Eco da música')
 await click('play');await page.waitForFunction(()=>+document.querySelector('#time').value>.3)
 const beforeMic=+await page.inputValue('#time')
 await click('mic');await echo()
 assert.ok(+await page.inputValue('#time')>beforeMic)
 assert.equal(await get('score'),'Sem avaliação')
 await page.selectOption('#practiceMode','silent');await page.waitForTimeout(300)
 assert.equal(await get('score'),'Sem avaliação')
 await click('play');await click('mic')
 assert.equal(await page.inputValue('#practiceMode'),'silent')
 await page.selectOption('#practiceMode','music')
 await click('rewind');await click('mic');await click('play');await echo()
 assert.equal(await get('score'),'Sem avaliação')
 await click('play');await click('mic')
 console.log('Playback and echo OK')
 const {voice,base}=sample()
 async function upload(kind,file,back){
   await click('upload');await page.selectOption('#kind',kind)
   await page.setInputFiles('#audio',file)
   if(back) await page.setInputFiles('#back',back)
   await page.click('#files .primary');await ready()
   console.log(kind,await get('info'),await get('message'))
   assert.equal(await get('song'),file.name)
 }
 await upload('mix',wav(voice.map((v,i)=>v+base[i]),'mistura.wav'))
 assert.equal(await page.locator('#notes tr').count(),12)
 await click('higher');await ready();assert.equal(await get('tone'),'+1 st')
 await upload('pair',wav(voice,'voz.wav'),wav(base,'base.wav'))
 await page.reload();await page.waitForSelector('#sing:not([hidden])');await ready();await click('library');await page.waitForSelector('#shelf[open]')
 assert.equal(await page.locator('.entry').count(),7)
 await page.locator('#shelf .close').click()
 const track=Float32Array.from({length:rate*5},(_,i)=>i<1.25*rate?0:.4*Math.sin(2*Math.PI*220*i/rate))
 await upload('solo',wav(track,'A3.wav'))
 const stamp=await page.locator('#notes td').nth(1).textContent()
 for(let i=0;i<3;i++){await click('higher');await ready()}
 assert.equal(await page.locator('#notes td').first().textContent(),'Dó4')
 assert.equal(await page.locator('#notes td').nth(1).textContent(),stamp)
 assert.equal(stamp,'1.25 s')
 console.log('Timestamp preserved',stamp)
 await page.evaluate(()=>{
   const ac=new AudioContext(),osc=ac.createOscillator(),level=ac.createGain(),dest=ac.createMediaStreamDestination()
   level.gain.value=0;osc.frequency.value=261.6256;osc.connect(level).connect(dest);osc.start()
   window.testSignal=f=>{level.gain.value=f?.3:0;osc.frequency.value=f||220}
   navigator.mediaDevices.getUserMedia=async()=>dest.stream
 })
 assert.equal(await page.inputValue('#practiceMode'),'music')
 // The test oscillator matches the reference sine exactly. Isolate it for pitch tests.
 await page.selectOption('#practiceMode','silent')
 await click('mic');await click('play')
 await page.waitForTimeout(1900)
 console.log('silent input',await get('result'),await get('score'),await get('now'))
 assert.equal(await get('score'),'Sem avaliação')
 for(const [freq,status] of [[261.626,'Afinado'],[293.66,'Acima'],[220,'Abaixo']]){
   await page.evaluate(f=>window.testSignal(f),freq);await page.waitForTimeout(340)
   const answer=await get('result');console.log(answer);assert.ok(answer.includes(status))
 }
 await click('play');await click('mic')
 assert.equal(await page.inputValue('#practiceMode'),'silent')
 await page.selectOption('#practiceMode','music')
 await page.fill('#a','1.5');await page.press('#a','Tab');await page.fill('#b','2.1');await page.press('#b','Tab')
 await click('play');await page.waitForTimeout(1300)
 assert.ok(+await page.inputValue('#time')<2.11)
 assert.equal(await page.getAttribute('#play','aria-label'),'Pausar')
 await click('play')
 console.log('loop OK')
 await click('library');await page.waitForSelector('#shelf[open]')
 await page.locator('.entry').filter({hasText:'Ordinary'}).getByText('Importar').click()
 assert.ok((await get('slotName')).includes('Alex Warren'))
 await page.setInputFiles('#audio',wav(new Float32Array(60*rate)))
 await page.click('#files .primary');await click('cancel')
 assert.equal(await get('song'),'A3.wav')
 console.log('Cancel OK')
 assert.deepEqual(errors,[])
}finally{await browser.close()}
