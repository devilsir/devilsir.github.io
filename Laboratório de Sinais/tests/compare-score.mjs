import { summary,negative,ink,speech } from "./score-helpers.mjs";
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {assessSignal} from '../src/speech-gate.js';
const file=n=>path.join(process.env.VAL,n);
const read=n=>JSON.parse(fs.readFileSync(file(n+'.json'),'utf8').replace(/^\uFEFF/,''));
const save=process.argv.includes('--save');
const report={};
const old=JSON.parse(fs.readFileSync('tests/independent-results.json','utf8'));
const clips=read('clips').slice(0,8).map((v,i)=>({...v,ref:read('refs')[i]}));
const audio=read('audio2');
for(const row of audio){
  const raw=fs.readFileSync(file(row.name+'.raw'));
  assert.equal(assessSignal({data:new Float32Array(raw.buffer,raw.byteOffset,raw.length/4),rate:16000}).ok,row.energy);
  if(!row.energy)assert.equal(row.windows.length,0);
  if(!row.windows.length)assert.equal(row.out,'');
}
for(const lang of ['pt','en']){
  const r=report[lang]={audio:{},writing:{},visual:null};
  const rows=audio.filter(v=>v.lang===lang);
  const videos=clips.filter(v=>v.lang===lang);
  const outputs=(kind,key)=>rows.filter(x=>x.kind===kind).map(x=>x[key]);
  for(const key of ['raw','out']){
    r.audio[key]={
      video:summary(videos.map(v=>[v.ref,rows.find(a=>a.name===v.name)?.[key]])),
      silence:negative(outputs('silence',key)),
      controls:negative(outputs('control',key))
    };
    for (const v of videos) {
      const prior=old.clips.find(x=>x.id===v.name);
      const m=summary([[v.ref,v.ref]]).answers;
      for (const unit of ['wer','cer']) assert.equal(m[unit].total,prior.audio[unit].total,v.name+' '+unit+' '+m[unit].total+' vs '+prior.audio[unit].total);
    }
  }
  for(const candidate of lang==='pt'?['continuous','cv']:['continuous']){
    if(!fs.existsSync(file(candidate+'.json')))continue;
    const alt=read(candidate).filter(a=>a.lang===lang);
    const control=kind=>negative(alt.filter(a=>a.kind===kind).map(a=>a.out));
    r.audio[candidate]={video:summary(videos.map(v=>[v.ref,alt.find(a=>a.name===v.name)?.out])),silence:control("silence"),controls:control("control"),environmental:control("esc")};
    if(save){
      assert.equal(r.audio[candidate].video.samples,videos.length);
      assert.equal(r.audio[candidate].environmental.tested,50);
    }
  }
  r.audio.environmental=negative(outputs('esc','out'));
  r.audio.read=summary(read(lang).slice(0,20).map(a=>[a.ref,rows.find(x=>x.name===a.name)?.out]));
  if(fs.existsSync(file('baseline2.json'))){
    const baseline=read('baseline2');
    r.audio.baseRead=summary(read(lang).slice(0,20).map(a=>[a.ref,baseline.find(x=>x.name===a.name)?.out]));
    if(save)assert.equal(r.audio.baseRead.samples,20);
  }
  for (const model of ['htr','latin']){
    const o=read(model+'-results');
    const lines=read('lines-'+lang);
    assert.equal(new Set(lines.map(x=>x.sourceId)).size,100);
    r.writing[model]={
      lines:summary(lines.map(a=>[a.ref,o[a.name]]),ink),
      video:summary(lang==='pt'?[['UMA ÚNICA SÍLABA',o.kh],['SERVEM PARA',o.kh2]]:[['quickly',o.hand]],ink),
      controls:negative([o.negative,o.covered],ink)
    };
    assert.equal(r.writing[model].lines.samples,100);
  }
  if(fs.existsSync(file('beam-'+lang+'.json'))){
    const {rows:pred,negatives}=read('beam-'+lang);
    r.visual={};
    for(const [i,v] of pred.entries()){
      assert.equal(v.start,videos[i].start);assert.equal(v.end,videos[i].end);
    }
    for (const key of ['clear','blur','hidden']) r.visual[key]=summary(pred.map((v,i)=>[videos[i].ref,v[key]]));
    const unknown=x=>/^(?:<unk>\s*)+$/i.test(x.trim());
    r.visual.controls=negative(negatives.map(x=>unknown(x)?'':x));
    r.visual.controls.unknownOnly=negatives.filter(unknown).length;
    r.visual.persistedHidden=pred.filter(x=>speech(x.clear)&&speech(x.clear)===speech(x.hidden)).length;
  }
  function print(name,v){
    if(v?.answers) console.log(lang,name,v.emitted,v.samples,v.answers.wer.pct,v.answers.cer.pct,v.withOmissions.wer.pct,v.withOmissions.cer.pct);
    else if(v) console.log(lang,name,v.lexicalOutputs,v.tested);
  }
  for (const [name,v] of Object.entries(r.audio))if(v.video)for(const [k,item] of Object.entries(v))print(name+k,item);else print(name,v);
  for (const [name,v] of Object.entries(r.writing))for(const [k,item] of Object.entries(v))print(name+k,item);
  for(const [k,item] of Object.entries(r.visual||{}))print(k,item);
  if(save){
    assert.equal(r.audio.read.samples,20);
    assert.equal(r.audio.environmental.tested,50);
    assert.equal(r.audio.out.video.samples,videos.length);
    assert.equal(r.audio.out.controls.tested,2);
    assert.equal(r.audio.out.silence.tested,1);
    assert.equal(r.visual.clear.samples,videos.length);
    assert.equal(r.visual.controls.tested,2);
  }
}
if(save) fs.writeFileSync('tests/comparison-results.json',JSON.stringify(report,null,2)+'\n');
