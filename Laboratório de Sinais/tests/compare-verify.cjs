const assert=require("node:assert/strict");
const current=require("./comparison-results.json");
const baseline=require("./independent-results.json");
const check=(r,n)=>{
  assert.equal(r.samples,n);
  assert(r.emitted>=0 && r.emitted<=n);
  assert.equal(r.coverage,Math.round(10000*r.emitted/n)/100);
  assert.equal(r.inconclusive,Math.round(10000*(n-r.emitted)/n)/100);
  for(const k of ["wer","cer"]){
    const all=r.withOmissions[k], ans=r.answers[k];
    assert.equal(all.errors-ans.errors,all.total-ans.total);
    for(const score of [all,ans])assert.equal(score.pct,score.total?Math.round(10000*score.errors/score.total)/100:null);
  }
};
for(const lang of ["pt","en"]){
  const {audio,visual,writing}=current[lang], n=lang==="pt"?2:6;
  check(audio.read,20);
  check(audio.baseRead,20);
  for(const method of ["raw","out","continuous",...(lang==="pt"?["cv"]:[])]){
    const a=audio[method];
    check(a.video,n);
    assert.equal(a.silence.tested,1);
    assert.equal(a.controls.tested,2);
    if(method!=="raw"){
      const bg=method==="out"?audio.environmental:a.environmental;
      assert.equal(bg.tested,50);
      assert.equal(bg.lexicalOutputs+a.silence.lexicalOutputs+a.controls.lexicalOutputs,0);
    }
    for(const unit of ["wer","cer"])assert.equal(a.video.withOmissions[unit].total,baseline.audio[lang].videos.withOmissions[unit].total);
  }
  for(const k of ["clear","blur","hidden"])check(visual[k],n);
  assert.equal(visual.controls.tested,2);
  for(const item of Object.values(writing)){
    check(item.lines,100);
    check(item.video,lang==="pt"?2:1);
    assert.equal(item.controls.tested,2);
    for(const unit of ["wer","cer"])assert.equal(item.lines.withOmissions[unit].total,baseline.handwriting[lang].lines.withOmissions[unit].total);
  }
  console.log(lang,"OK");
}
