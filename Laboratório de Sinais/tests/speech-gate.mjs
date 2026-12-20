import assert from "node:assert/strict";
import { assessSignal, signalReport } from "../src/speech-gate.js";
for (const rate of [8000,16000,44100,48000]) {
  const data = new Float32Array(rate);
  const check = () => assessSignal({rate,data});
  assert.equal(check().ok,false);
  assert.equal(check().peakDb,null);
  data.fill(.9);
  assert.equal(check().ok,false);
  data[101]=-.9;
  assert.equal(check().ok,false);
  for (let i=0;i<rate;i++) data[i]=.0001*Math.sin(2*Math.PI*400*i/rate);
  assert.equal(check().ok,false);
  for (let i=0;i<.06*rate;i++) data[i]=.1*Math.sin(2*Math.PI*400*i/rate);
  assert.equal(check().ok,true);
  assert.equal(check().activeMs,60);
  assert(Math.abs(check().peakDb+23.0103)<.001);
  assert.equal(assessSignal({rate,data,coverage:.5}).ok,false);
  assert.equal(assessSignal({rate,data:data.slice(0,rate/10)}).ok,false);
  assert.match(signalReport({rate,data,cancellation:true}).text,/primeiro canal/);
  data[data.length-1]=NaN;
  assert.equal(check().ok,false);
}
console.log("Energia e abstenção OK em quatro taxas de amostragem");
