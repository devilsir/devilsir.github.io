import assert from 'node:assert/strict'
import {rate,detect,transpose,hz,judge,isPlaybackEcho} from './dsp.mjs'
import {project,clean,validate,beats,seconds,atTime,compensate,elapsed,chord,parseText,formatText,summarize} from './music.mjs'
import {midi,parseMidi,xml} from './formats.mjs'
import {lessonMap,lessons} from './lessons.mjs'
const signal=fn=>Float32Array.from({length:rate*2},(_,i)=>fn(i/rate))
const wave=(f,t)=>Math.sin(2*Math.PI*f*t)
const tone=f=>signal(t=>.45*wave(f,t))
const a=tone(220),b=tone(440),at=(x,i=0)=>hz(detect(x,rate,i).midi)
for(const f of [110,220,440,220*2**(.25/12)]){
 const found=at(tone(f))
 console.log(f,found,'Hz',1200*Math.log2(found/f),'cents')
 assert.ok(Math.abs(found-f)<.8)
}
const vib=signal(t=>.5*Math.sin(2*Math.PI*220*t+1.1*wave(5,t)))
const lead=signal(t=>.16*wave(220,t)+.58*wave(440,t)+.12*wave(660,t))
const clipped=signal(t=>Math.max(-1,Math.min(1,2*wave(220,t))))
for(const [label,arr] of [['vibrato',vib],['harmônicos',lead],['saturação',clipped]]){
 const results=Array.from({length:40},(_,i)=>at(arr,880*i))
 console.log(label,Math.min(...results),Math.max(...results))
 assert.ok(results.every(f=>Math.abs(f-220)<9))
}
assert.equal(detect(new Float32Array(rate),rate).state,'silêncio')
assert.equal(judge(detect(b,rate),{m:57,a:0,b:1},0,.5).state,'Acima')
for(const shift of [-3,3,0]){
 const samples=transpose(a,shift)
 assert.ok(Math.abs(at(samples,7000)-220*2**(shift/12))<1)
 assert.equal(samples.length,a.length)
}
const slower=transpose(a,compensate(0,.8))
const out=Float32Array.from({length:rate*2},(_,i)=>slower[Math.floor(i*.8)])
console.log('0.8x',at(out,9000),elapsed(1.25,.8))
assert.ok(Math.abs(at(out,9000)-220)<1)
assert.equal(elapsed(1.25,.8),1.5625)
assert.equal(atTime(5.5625,4,0,.8),1.25)
const p=lessonMap(8)
p.tempo.push({beat:5,bpm:120})
for(const t of [0,.25,1,4,5,6,7,10,17])assert.equal(seconds(beats(t,p.tempo),p.tempo),t)
const restored=parseMidi(midi(p))
assert.deepEqual(restored.tempo,p.tempo)
const values=p=>clean(p.events).map(n=>[n.a,n.b,n.m])
assert.deepEqual(values(restored),values(p))
assert.ok(xml(p).includes('<pitch>'))
assert.deepEqual(parseText(formatText(p)),{lyrics:p.lyrics,chords:p.chords})
assert.deepEqual(validate(JSON.parse(JSON.stringify(p))),validate(p))
assert.throws(()=>parseMidi(new Uint8Array([1,2,3])))
assert.throws(()=>validate({version:2}))
for(const s of ['C','Cm','Cdim','Caug','Dm7','Gsus4','G7','Fmaj7','C/E','C/Bb'])assert.ok(chord(s).notes.length>=3)
assert.equal(chord('C/E',2).symbol,'D/F#')
assert.equal(chord('C/E').inv,1)
for(const i of lessons.keys())validate(lessonMap(i))
const notes=Array.from({length:100},(_,i)=>({a:i,b:i+1,m:60}))
assert.equal(summarize(notes,Array.from({length:25},(_,i)=>({note:notes[0],t:i*.04,cents:0})),0,100,1,50).coverage,1)
const sung=signal(t=>.4*wave(222,t)+.29*wave(444,t)+.16*wave(666,t))
assert.equal(isPlaybackEcho(sung.slice(-4096),a,rate),false)
assert.equal(isPlaybackEcho(a.slice(-4096),a,rate),true)
console.log('Modelo, MIDI, cifras, aula, tempo, cobertura e eco OK')
