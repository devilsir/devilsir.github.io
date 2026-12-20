import assert from 'node:assert/strict'
import {isPlaybackEcho,detect,rate,judge,melody,transpose,targetAt,sample,hz,note} from './dsp.mjs'
import {separate} from './separate.mjs'
const tone=n=>Float32Array.from({length:rate*2},(_,i)=>.5*Math.sin(2*Math.PI*hz(n)*i/rate))
for(const n of [38,48,60,69,79,84]) assert.ok(Math.abs(detect(tone(n),rate).midi-n)<.05,note(n))
assert.equal(detect(new Float32Array(3000),rate).state,'silêncio')
let seed=123
assert.equal(detect(Float32Array.from({length:3000},()=>((seed=seed*16807%2147483647)/2147483647)-.5),rate).state,'incerto')
const {voice,base}=sample(), notes=melody(voice)
const playback=voice.slice(0,rate)
const echo=playback.slice(-4096-1680,-1680).map(v=>-.22*v)
assert.ok(isPlaybackEcho(echo,playback,rate))
assert.ok(!isPlaybackEcho(tone(67).slice(-4096),playback,rate))
assert.ok(!isPlaybackEcho(echo,new Float32Array(rate),rate))
assert.ok(!isPlaybackEcho(new Float32Array(4096),playback,rate))
console.log(notes.map(x=>[note(x.m),x.a,x.b]))
const seq=[60,62,64,67,69,67,64,62,65,64,62,60]
assert.deepEqual(notes.map(x=>x.m),seq)
const target=targetAt(notes,1)
for(const shift of [-6,-2,3,6]){
  for(const src of [tone(60),tone(48)]){
    const out=transpose(src,shift)
    assert.equal(out.length,src.length)
    for(let i=3000;i<38000;i+=4000) assert.ok(Math.abs(detect(out,rate,i).midi-detect(src,rate).midi-shift)<.15)
  }
  const shifted=transpose(voice,shift)
  const p=detect(shifted,rate,rate)
  assert.equal(judge(p,target,shift,1).state,'Afinado')
  assert.equal(judge(p,target,shift-1,1).state,'Acima')
  assert.equal(judge(p,target,shift+1,1).state,'Abaixo')
  assert.equal(judge(p,target,shift,-1).state,'Sincronizando')
  assert.deepEqual(melody(shifted).map(x=>x.m),seq.map(n=>n+shift))
}
const mix=voice.map((x,i)=>x+base[i]), stems=separate(mix)
let e0=0,e1=0
for(let i=0;i<mix.length;i++){
  assert.ok(Math.abs(mix[i]-stems.voice[i]-stems.base[i])<1e-6)
  e0+=base[i]**2; e1+=(stems.voice[i]-voice[i])**2
}
const recovered=melody(stems.voice,undefined,true)
const hits=seq.filter((n,i)=>targetAt(recovered,i+.92)?.m===n).length
console.log({hits,improvementDB:10*Math.log10(e0/e1)})
assert.ok(e1<e0 && hits>=9)
console.log('OK')
const noteA=tone(57),plus3=transpose(noteA,3)
const stamp={m:57,a:1.25,b:1.85}
const freq=hz(detect(plus3,rate,Math.floor(1.25*rate)).midi)
assert.ok(Math.abs(freq-261.626)<1)
assert.equal(targetAt([stamp],1.25).a,1.25)
assert.equal(judge(detect(plus3,rate,rate),stamp,3,1.55).state,'Afinado')
const held=voice.map((v,i)=>.61*Math.sin(2*Math.PI*hz(71)*i/rate))
const strong=separate(voice.map((v,i)=>v+held[i]))
const extracted=melody(strong.voice,undefined,true)
const strongHits=seq.filter((n,i)=>targetAt(extracted,i+.92)?.m===n).length
console.log({freq,stamp:stamp.a,strongHits,melody:extracted.map(n=>note(n.m))})
assert.deepEqual(extracted.map(n=>n.m),seq)
assert.deepEqual(recovered.map(n=>n.m),seq)
console.log('Sequências confirmadas')

