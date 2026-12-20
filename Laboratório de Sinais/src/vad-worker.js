// Silero v6 as packaged with faster-whisper 1.2.1. State is per selection.
import * as ort from "../vendor/vad/ort.wasm.min.mjs";
ort.env.wasm.numThreads=1;
ort.env.wasm.wasmPaths=new URL("../vendor/vad/",import.meta.url).href;

function locate(values, length) {
  const spans=[];
  let begin=null, quiet=null;
  function finish(end) {
    if (begin!==null && end-begin>3072) spans.push([Math.max(0,begin-2560)/16000,Math.min(length,end+2560)/16000]);
    begin=quiet=null;
  }
  for(let i=0;i<values.length;i++){
    const value=values[i], pos=i*512;
    if(!Number.isFinite(value)) throw Error("VAD");
    if(value>=.65) {
      begin??=pos;
      quiet=null;
    } else if(begin!==null && value<.5){
      quiet??=pos;
      if(pos-quiet>=6720) finish(quiet);
    }
  }
  finish(length);
  return spans;
}
self.onmessage=async ({data:audio})=>{
  try {
    const file=new URL("../vendor/vad/silero_vad_v6.onnx",import.meta.url);
    const session=await ort.InferenceSession.create(file.href,{executionProviders:["wasm"]});
    const n=Math.floor(audio.length/512)+1;
    const frames=new Float32Array(n*576);
    for(let i=0;i<n;i++){
      const pos=i*512;
      frames.set(audio.subarray(Math.max(0,pos-64),pos+512),i*576+(i?0:64));
    }
    const state=()=>new ort.Tensor("float32",new Float32Array(128),[1,1,128]);
    const out=await session.run({input:new ort.Tensor("float32",frames,[n,576]),h:state(),c:state()});
    const scores=out[session.outputNames[0]].data;
    if(scores.length!==n) throw Error("dimensão");
    const spans=locate(scores,audio.length);
    await session.release();
    postMessage({spans});
  }catch(error){postMessage({error:String(error.message)})}
};
