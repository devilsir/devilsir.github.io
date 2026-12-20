import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright')
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
 const page=await browser.newPage({viewport:{width:375,height:812},hasTouch:true})
 const root='http://127.0.0.1:4187/',errors=[],media=[]
 page.setDefaultTimeout(12000)
 await page.route('**/*',r=>r.request().url().startsWith(root)?r.continue():r.abort())
 page.on('request',r=>{if(r.url().includes('/tracks/'))media.push(r.url())})
 page.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.addInitScript(()=>{
   window.midiIn={id:'test',name:'Simulado'}
   navigator.requestMIDIAccess=async()=>({inputs:new Map([['test',midiIn]])})
   window.ctxs=[]
   const Original=AudioContext
   window.AudioContext=class extends Original{constructor(...args){super(...args);ctxs.push(this)}}
   navigator.mediaDevices.getUserMedia=async()=>{
     const ac=ctxs[0],o=ac.createOscillator(),g=ac.createGain(),dest=ac.createMediaStreamDestination()
     o.frequency.value=220;g.gain.value=.24;o.connect(g).connect(dest);o.start()
     return dest.stream
   }
 })
 await page.goto(root)
 const click=id=>page.click('#'+id),read=id=>page.textContent('#'+id)
 const nav=s=>page.click('nav [data-page="'+s+'"]')
 const select=async name=>{await nav('learn');await page.locator('#courses article').filter({hasText:name}).first().locator('button').click()}
 const fit=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow '+page.url())
 const ready=()=>page.waitForSelector('#busy',{state:'hidden'})
 await fit();await page.tap('#first');await fit()
 for(const n of ['Dó','Ré','Mi','Ré','Dó'])await page.tap('#keyboard [aria-label="'+n+'4"]')
 assert.equal(await read('cue'),'Concluído')
 await page.keyboard.down('a');await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
 assert.equal(await page.locator('#keyboard .pressed').count(),0);await page.keyboard.up('a')
 console.log('touch, blur OK')
 await page.setViewportSize({width:1366,height:840})
 await click('timed')
 await page.evaluate(async()=>{
   const ac=ctxs[0],t=ac.currentTime
   for(const [i,key] of [...'asdsa'].entries()){
     while(ac.currentTime<t+4.05+i)await new Promise(r=>setTimeout(r,8))
     for(const type of ['keydown','keyup'])document.body.dispatchEvent(new KeyboardEvent(type,{key,code:'Key'+key.toUpperCase(),bubbles:true}))
   }
 })
 console.log('timed',await read('feedback'))
 assert.equal(await read('cue'),'Concluído')
 await select('Linhas e espaços')
 for(const key of 'dfgfd')await page.keyboard.press(key)
 assert.equal(await read('cue'),'Concluído')
 await select('Eco de alturas')
 await page.keyboard.down('a');assert.equal(await read('stepCount'),'1 / 4')
 await page.keyboard.up('a')
 for(const key of 'ass')await page.keyboard.press(key)
 assert.equal(await read('cue'),'Concluído')
 await select('Sustentar');await click('lessonMic')
 await page.waitForFunction(()=>document.querySelector('#cue').textContent==='Concluído')
 await select('Tríades e inversões');await click('connectMidi')
 await page.evaluate(()=>{for(const m of [60,64,67])midiIn.onmidimessage({data:[144,m,91]});for(const m of [60,64,67])midiIn.onmidimessage({data:[128,m,0]})})
 assert.equal(await read('stepCount'),'1 / 6')
 await nav('history');assert.ok(await page.locator('#attempts article').count()>=5)
 await page.reload();await page.waitForSelector('#attempts article')
 console.log('lessons, MIDI, history OK')
 await nav('sing');await ready();await click('play');await page.waitForTimeout(1100)
 for(const v of ['staff','lyrics','diagram','roll']){await page.click('[data-view="'+v+'"]');assert.equal(await page.getAttribute('#play','aria-label'),'Pausar')}
 await click('play')
 await page.click('[data-view=lyrics]');await page.locator('#paper [data-chord]').first().click();await click('block');await click('arp')
 await page.click('[data-view=roll]');await page.click('#editor summary')
 await click('octPlus');assert.match(await page.locator('#notes td').first().textContent(),/Dó5/)
 await page.click('[data-view=staff]');assert.ok(await page.locator('#paper [aria-label="Ouvir Dó5"]').count())
 await click('undo');assert.equal(await page.locator('#notes td').first().textContent(),'Dó4')
 await click('redo');await click('undo')
 await page.selectOption('#speed','0.80');await ready()
 await click('rewind');await click('mic');await click('record')
 await page.waitForTimeout(2300);await click('play')
 await page.waitForSelector('#takeList button')
 await page.locator('#takeList').getByText('Voz seca').click();await page.waitForTimeout(500)
 console.log('take',await read('recordState'))
 await page.locator('#takeList').getByText('Com base').click();await page.waitForTimeout(500)
 console.log('mix',await read('recordState'))
 await page.locator('#takeList').getByText('Salvar').click()
 await page.waitForFunction(()=>document.querySelector('#recordState').textContent.includes('Salva'))
 await click('settings');await page.selectOption('#level','20');await page.click('#options .close')
 await page.reload();await ready();assert.equal(await page.inputValue('#level'),'20')
 await nav('catalog');await page.setInputFiles('#projectFile',{name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{}')})
 await page.waitForFunction(()=>document.querySelector('#libraryNote').textContent.includes('inválido'))
 await fit();assert.deepEqual(media,[]);assert.deepEqual(errors,[])
 console.log('views, settings, recording and invalid file OK')
}finally{await browser.close()}
