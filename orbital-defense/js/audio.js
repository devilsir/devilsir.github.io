/* Som sintetizado: efeitos com ruído filtrado e uma trilha ambiente em acordes longos. */
const AudioSystem=(()=>{
 let ctx=null,master,music,sfx,noise,nextChord=0,chord=0
 const settings=()=>Progress.data.settings,lastPlayed={}
 function unlock(){
  try{
   if(!ctx){
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false
    ctx=new AC();master=ctx.createGain();music=ctx.createGain();sfx=ctx.createGain()
    const limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-16;limiter.ratio.value=8;limiter.release.value=.2
    const echo=ctx.createDelay(1),wet=ctx.createGain(),back=ctx.createGain();echo.delayTime.value=.37;wet.gain.value=.32;back.gain.value=.42
    music.connect(master);music.connect(echo);echo.connect(back);back.connect(echo);echo.connect(wet);wet.connect(master);sfx.connect(master);master.connect(limiter);limiter.connect(ctx.destination)
    noise=ctx.createBuffer(1,ctx.sampleRate*1.5,ctx.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
    volumes()
   }
   if(ctx.state==='suspended')ctx.resume().catch(()=>{})
   return ctx.state==='running'
  }catch{return false}
 }
 function volumes(){if(ctx)for(const [node,id] of [[master,'master'],[music,'music'],[sfx,'sfx']])node.gain.setTargetAtTime(settings()[id],ctx.currentTime,.03)}
 function envelope(gain,t,attack,length,volume){gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(volume,t+attack);gain.gain.exponentialRampToValueAtTime(.0001,t+length)}
 function tone(from,to,length,type,volume,delay=0,out=sfx,attack=.008){
  const t=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(from,t);if(to!==from)o.frequency.exponentialRampToValueAtTime(to,t+length);envelope(g,t,attack,length,volume);o.connect(g);g.connect(out);o.start(t);o.stop(t+length+.05);o.onended=()=>g.disconnect()
 }
 function hiss(from,to,length,volume,delay=0,kind='lowpass',q=.8){
  const t=ctx.currentTime+delay,s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noise;f.type=kind;f.Q.value=q;f.frequency.setValueAtTime(from,t);f.frequency.exponentialRampToValueAtTime(to,t+length);envelope(g,t,.006,length,volume);s.connect(f);f.connect(g);g.connect(sfx);s.start(t,Math.random()*.4);s.stop(t+length+.05);s.onended=()=>g.disconnect()
 }
 const chime=(notes,gap,length,volume)=>notes.forEach((n,i)=>{tone(n,n,length,'sine',volume,i*gap);tone(n*2,n*2,length*.6,'sine',volume*.25,i*gap)})
 const shots={
  kinetic(){tone(420,120,.09,'triangle',.05);hiss(3200,700,.07,.03)},plasma(){hiss(900,2600,.18,.05,0,'bandpass',2);tone(210,95,.18,'sawtooth',.018)},gravity(){tone(150,58,.3,'sine',.08)},
  cryo(){tone(1500,2300,.14,'sine',.022);hiss(6000,3000,.16,.022,0,'highpass')},solar(){hiss(500,1500,.22,.055,0,'bandpass',1.4)},electric(){hiss(4200,1800,.1,.05,0,'bandpass',5);tone(90,60,.08,'square',.014)},pierce(){tone(980,240,.2,'sawtooth',.018);tone(1960,480,.2,'sine',.03)}
 }
 const bank={
  shot:type=>(shots[type]||shots.kinetic)(),heavy(){tone(120,32,.7,'sine',.2);hiss(1800,120,.5,.09)},impact(){hiss(1500,260,.09,.035);tone(130,60,.09,'triangle',.03)},shield(){tone(1200,300,.4,'sine',.05);hiss(5000,1200,.3,.04,0,'highpass')},
  explode(){hiss(1300,90,.5,.13);tone(110,34,.42,'sine',.12)},bossDown(){hiss(2400,50,1.9,.26);tone(90,24,1.7,'sine',.28);tone(60,22,2.1,'triangle',.12,.18)},lost(){hiss(900,70,.7,.16);tone(180,40,.7,'triangle',.09)},core(){tone(80,30,.9,'sine',.3);hiss(700,60,.8,.2)},
  collect(){tone(880,1320,.16,'sine',.05);tone(1760,2640,.2,'sine',.018,.05)},place(){tone(220,440,.2,'sine',.07);hiss(600,2200,.18,.022,0,'bandpass',2)},click(){tone(620,620,.045,'sine',.03)},deny(){tone(190,150,.14,'triangle',.05)},undo(){tone(390,220,.18,'sine',.05)},
  upgrade(){chime([440,554,659],.07,.42,.05)},perk(){chime([523,659,784,988],.06,.5,.045)},combo(){chime([740,988],.05,.24,.03)},question(){chime([392,523],.12,.7,.04)},correct(){chime([523,659,784,1047],.09,.7,.055)},wrong(){tone(233,220,.45,'triangle',.06);tone(175,165,.5,'triangle',.06,.12)},
  power(){tone(140,720,.55,'sine',.1);hiss(300,4200,.55,.07,0,'bandpass',1.4)},nova(){hiss(200,7000,.4,.1,0,'bandpass',1);hiss(5000,40,2.6,.3,.35);tone(70,20,2.4,'sine',.3,.35)},pulse(){tone(96,48,.5,'sine',.1);hiss(260,900,.4,.03,0,'bandpass',3)},
  boss(){tone(55,41,1.6,'sawtooth',.07);tone(82,62,1.6,'sawtooth',.04,.1);hiss(300,60,1.4,.12)},event(){chime([330,311],.22,.6,.04)},start(){tone(65,130,1.4,'sine',.16);hiss(200,2400,1.2,.08,0,'bandpass',1);chime([262,392,523],.14,.9,.045)},
  victory(){chime([392,523,659,784,1047],.13,1.2,.06);tone(131,131,1.9,'sine',.12)},defeat(){tone(220,55,1.8,'triangle',.11);tone(165,41,2.2,'sine',.14,.2);hiss(1200,40,2,.16)}
 }
 // Sons repetidos no mesmo instante viram chiado: cada um tem um intervalo mínimo.
 const GAP={impact:.055,shot:.05,explode:.07,collect:.04,shield:.1,pulse:.12,core:.2}
 function play(name,detail){if(!ctx||ctx.state!=='running'||!bank[name]||settings().sfx<=0)return;const now=ctx.currentTime;if(now-(lastPlayed[name]??-9)<(GAP[name]||.02))return;lastPlayed[name]=now;bank[name](detail)}
 const calm=[[130.8,196,261.6,329.6],[110,164.8,220,329.6],[87.3,174.6,261.6,349.2],[98,146.8,246.9,293.7]],tense=[[110,164.8,220,261.6],[87.3,130.8,207.7,261.6],[98,146.8,233.1,293.7],[82.4,123.5,207.7,246.9]]
 function tick(visible,battle){
  if(!ctx||!visible||ctx.state!=='running'||settings().music<=0||ctx.currentTime<nextChord)return
  const length=battle?6:8.5,notes=(battle?tense:calm)[chord++%4];nextChord=ctx.currentTime+length
  notes.forEach((n,i)=>{tone(n,n,length*1.35,'sine',i?.05:.09,0,music,length*.4);tone(n*1.004,n*1.004,length*1.3,'triangle',.016,0,music,length*.45)})
  for(let i=0;i<(battle?5:3);i++){const n=notes[1+Math.floor(Math.random()*3)]*2*(Math.random()<.3?2:1);tone(n,n,1.6,'sine',.022,.6+Math.random()*(length-1.4),music,.02)}
 }
 for(const type of ['pointerdown','touchstart','keydown'])document.addEventListener(type,unlock,{capture:true,passive:true})
 document.addEventListener('visibilitychange',()=>{if(ctx)document.hidden?ctx.suspend().catch(()=>{}):ctx.resume().catch(()=>{})})
 return {unlock,play,tick,volumes}
})()
