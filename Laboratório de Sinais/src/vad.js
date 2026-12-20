import { signalReport } from "./speech-gate.js";
export async function locateVoice(input,signal) {
  const result=signalReport(input);
  if(!result.ok) return {...result,spans:[]};
  signal.throwIfAborted();
  const {rate,data}=input;
  let audio=data;
  if(rate!==16000){
    const ctx=new OfflineAudioContext(1,Math.ceil(data.length*16000/rate),16000);
    const source=ctx.createBufferSource();
    source.buffer=ctx.createBuffer(1,data.length,rate);
    source.buffer.copyToChannel(data,0);
    source.connect(ctx.destination);
    source.start();
    audio=(await ctx.startRendering()).getChannelData(0);
  }
  signal.throwIfAborted();
  const worker=new Worker(new URL("./vad-worker.js",import.meta.url),{type:"module"});
  let cancel,timeout;
  try{
    const spans=await new Promise((resolve,reject)=>{
      cancel=()=>reject(signal.reason);
      signal.addEventListener("abort",cancel,{once:true});
      timeout=setTimeout(()=>reject(Error("Tempo excedido")),90000);
      worker.onerror=()=>reject(Error("Falha no detector"));
      worker.onmessage=({data})=>data.error?reject(Error(data.error)):resolve(data.spans);
      worker.postMessage(audio);
    });
    return {ok:spans.length>0, spans, text:(spans.length ?
      "Possível atividade vocal em "+spans.length+" intervalo(s). " :
      "Nenhuma atividade vocal detectada. Fala baixa ou breve pode passar despercebida. ")+result.text};
  } catch(error) {
    signal.throwIfAborted();
    return {ok:false,spans:[],error:true,text:"Detector de voz indisponível. "+result.text};
  } finally{
    clearTimeout(timeout);
    signal.removeEventListener("abort",cancel);
    worker.terminate();
  }
}
