/* Sons, música gerada na hora e falas gravadas (assets/audio). Sem gravação, usa a voz em inglês do aparelho. */
(function(){
  window.EQ=window.EQ||{};
  const S=()=>EQ.Store.get().settings;
  let ctx=null, master=null;
  function context(){
    if(!ctx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;ctx=new AC();master=ctx.createGain();master.connect(ctx.destination)}
    if(ctx.state==='suspended')ctx.resume().catch(()=>{});
    master.gain.value=S().volume; return ctx;
  }
  function tone(freq,at,len,gain,type,to){
    const c=context(); if(!c)return; const t=c.currentTime+at,o=c.createOscillator(),g=c.createGain();
    o.type=type||'sine';o.frequency.setValueAtTime(freq,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+len);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(gain,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+len);
    o.connect(g).connect(master);o.start(t);o.stop(t+len+.02);
  }
  let noiseBuf=null;
  function noise(at,len,gain,from,to,q){
    const c=context(); if(!c)return; const t=c.currentTime+at;
    if(!noiseBuf){noiseBuf=c.createBuffer(1,c.sampleRate,c.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
    const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=noiseBuf;s.loop=true;f.type='bandpass';f.Q.value=q||1.2;
    f.frequency.setValueAtTime(from,t);f.frequency.exponentialRampToValueAtTime(to,t+len);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(gain,t+.03);g.gain.exponentialRampToValueAtTime(.0001,t+len);
    s.connect(f).connect(g).connect(master);s.start(t);s.stop(t+len+.02);
  }
  const fx=fn=>(...a)=>{if(S().sound){try{fn(...a)}catch(e){}}};
  const tap=fx(()=>tone(620,0,.05,.05,'sine',480));
  const good=fx(()=>{tone(587,0,.22,.11);tone(880,.09,.42,.1);tone(1174,.18,.5,.045,'triangle')});
  const bad=fx(()=>{tone(196,0,.22,.1,'triangle',165);noise(0,.16,.05,900,300)});
  const tune=fx(()=>{noise(0,.5,.09,500,2600,3);tone(300,.05,.4,.02,'sine',900)});
  const light=fx(()=>{noise(0,.05,.12,2500,1200);[392,494,587,784,988].forEach((f,i)=>tone(f,.12+i*.11,1.1-i*.08,.07,i%2?'triangle':'sine'))});
  const tick=fx(()=>tone(1500+Math.random()*300,0,.03,.022,'square'));

  /* Falas: uma por vez. Devolve uma promessa que termina junto com a fala. */
  let el=null, stopNow=null;
  function hush(){if(stopNow){const f=stopNow;stopNow=null;f()}}
  function englishVoice(){
    if(!('speechSynthesis' in window))return null;
    const v=speechSynthesis.getVoices().filter(x=>/^en([-_]|$)/i.test(x.lang));
    return v.find(x=>/natural|google us|samantha|aria|jenny/i.test(x.name))||v.find(x=>/^en[-_]us/i.test(x.lang))||v[0]||null;
  }
  if('speechSynthesis' in window)speechSynthesis.getVoices(); // alguns navegadores só carregam a lista depois do primeiro pedido
  function synth(text,slow,done){
    const v=englishVoice(); if(!v)return false; // sem voz em inglês, ler com sotaque de português atrapalharia
    const u=new SpeechSynthesisUtterance(text.replace(/_{2,}/g,'…'));u.voice=v;u.lang=v.lang;u.rate=slow?.65:.92;u.volume=S().volume;
    u.onend=()=>done(true);u.onerror=()=>done(false);stopNow=()=>{u.onend=u.onerror=null;speechSynthesis.cancel();done(true)};
    speechSynthesis.cancel();speechSynthesis.speak(u);return true;
  }
  /** id = arquivo gravado (ou null); text = texto para a voz do aparelho se não houver gravação.
      Resolve true (tocou), false (sem voz disponível) ou null (o navegador bloqueou). */
  function say(id,text,slow){
    hush();
    return new Promise(ok=>{
      let over=false; const done=r=>{if(over)return;over=true;stopNow=null;ok(r)};
      const plan=()=>{if(over)return;if(!synth(text||'',slow,done))done(false)};
      if(!id)return plan();
      el=el||new Audio(); const a=el;
      a.onended=()=>done(true); a.onerror=plan; a.src='assets/audio/'+id+'.mp3'; a.volume=S().volume; a.defaultPlaybackRate=a.playbackRate=slow?.72:1; a.preservesPitch=true;
      stopNow=()=>{a.onended=a.onerror=null;a.pause();done(true)};
      const p=a.play(); if(p)p.catch(e=>{if(e&&e.name==='NotAllowedError')done(null)}); // antes do primeiro toque o navegador não deixa tocar
    });
  }

  /* Música: um acorde longo e notas soltas, na escala de cada distrito. */
  const SCALES={0:[146.8,174.6,220,261.6,293.7],6:[130.8,164.8,196,246.9,293.7],7:[138.6,174.6,207.7,261.6,311.1],8:[123.5,146.8,185,220,277.2],9:[116.5,146.8,174.6,220,261.6]};
  let music=null, station=0;
  function stopMusic(){if(!music)return;const m=music;music=null;clearInterval(m.id);const t=ctx.currentTime;m.bus.gain.cancelScheduledValues(t);m.bus.gain.setTargetAtTime(0,t,.5);setTimeout(()=>{try{m.bus.disconnect()}catch(e){}},2600)}
  function startMusic(){
    const c=context(); if(!c||music)return;
    const bus=c.createGain(),lp=c.createBiquadFilter(),dl=c.createDelay(1.5),fb=c.createGain();lp.type='lowpass';lp.frequency.value=1100;dl.delayTime.value=.62;fb.gain.value=.42;bus.gain.value=.5;
    lp.connect(bus);lp.connect(dl);dl.connect(fb).connect(dl);dl.connect(bus);bus.connect(master);
    const note=(f,at,len,g,type)=>{const t=c.currentTime+at,o=c.createOscillator(),v=c.createGain();o.type=type;o.frequency.value=f;o.detune.value=Math.random()*8-4;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+len*.35);v.gain.linearRampToValueAtTime(0,t+len);o.connect(v).connect(lp);o.start(t);o.stop(t+len+.05)};
    let n=0; const beat=()=>{if(document.hidden)return;const s=SCALES[station]||SCALES[0],r=n++%4;[0,2,4].forEach(i=>note(s[(i+[0,1,3,2][r])%5]*(i===4?1:.5),0,7.5,.05,'triangle'));for(let i=0;i<3;i++)if(Math.random()<.62)note(s[(Math.random()*5)|0]*(Math.random()<.4?4:2),.4+i*1.7+Math.random()*.5,1.6,.022,'sine')};
    beat();music={bus,id:setInterval(beat,5600)};
  }
  function ambient(g){if(g!=null)station=g;if(S().music)startMusic();else stopMusic()}
  /* O navegador só libera áudio depois de um gesto. */
  addEventListener('pointerdown',()=>{if(S().music)ambient()},{once:true});
  function refresh(){if(master)master.gain.value=S().volume;if(el)el.volume=S().volume;ambient()}
  EQ.Audio={tap,good,bad,tune,light,tick,say,hush,ambient,refresh,hasEnglish:()=>!!englishVoice()};
})();
