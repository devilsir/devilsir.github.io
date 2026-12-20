// Compare the deployed WASM detector to the research probe on the same 16 kHz samples.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const file=n=>path.join(process.env.VAL,n);
require('./launch.cjs')(async (p,b)=>{
  await p.goto('http://127.0.0.1:4186/tests/build.html');
  const rows=JSON.parse(fs.readFileSync(file("audio2.json")));
  const cases=new Map(rows.filter(r=>r.kind!=="read").map(r=>[r.name,r]));
  assert.equal(cases.size,61);
  const stats={};
  for(const [name,row] of cases) {
    const raw=fs.readFileSync(file(name+".raw"));
    const result=await p.evaluate(async data=>{
      const {locateVoice}=await import("../src/vad.js");
      const audio=new Float32Array(Uint8Array.fromBase64(data).buffer);
      return locateVoice({data:audio,rate:16000},new AbortController().signal);
    },raw.toString("base64"));
    assert(!result.error,name);
    const ref=row.windows.map(w=>[w.start/16000,w.end/16000]);
    assert.deepEqual(result.spans,ref,name);
    const counter=stats[row.kind]??={total:0,positive:0};
    counter.total++;counter.positive+=+result.ok;
    if(row.kind!=="esc"||counter.total%10===0)console.log(name,result.spans.length);
  }
  const cancel=await p.evaluate(async()=>{
    const {locateVoice}=await import("../src/vad.js");
    const ctrl=new AbortController();
    const data=Float32Array.from({length:48000},(_,i)=>Math.sin(i)*.1);
    const r=locateVoice({data,rate:16000},ctrl.signal);
    ctrl.abort();
    try{await r;return false;}catch(e){return e.name==="AbortError"}
  });
  assert(cancel);
  console.log(b.version(),stats,"cancelamento OK");
}).catch(e=>{console.error(e);process.exitCode=1});
