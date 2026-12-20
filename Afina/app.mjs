import {hz,label,note,clamp,rate,detect,targetAt,judge,isPlaybackEcho} from './dsp.mjs'
import {elapsed,atTime,beats,seconds,barSize,project,clean,summarize,parseText} from './music.mjs'
import {start} from './studio.mjs'
const $=id=>document.getElementById(id)
const paths={
  keys:'M3 4h18v16H3z M9 4v16M15 4v16M8 5h2v8H8zM14 5h2v8h-2z',
  mic:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0zM5 10v2a7 7 0 0 0 14 0v-2M12 19v3M8 22h8',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M9 9a3 3 0 1 1 4 2.8q-1 .4-1 2M12 17h.1',
  reset:'M3 4v6h6 M3 10a9 9 0 1 1 2 8',
  sound:'M3 9v6h4l5 4V5L7 9zM16 9q3 3 0 6M19 6q6 6 0 12',
  keyboard:'M2 5h20v14H2zM6 9h.2M10 9h.2M14 9h.2M18 9h.2M6 12h.2M10 12h.2M14 12h.2M18 12h.2M9 15h6',
  list:'M3 6h2M9 6h12M3 12h2M9 12h12M3 18h2M9 18h12',
  upload:'M12 16V3M7 8l5-5 5 5M4 15v5h16v-5',
  play:'M6 4l13 8-13 8z',pause:'M8 5v14M16 5v14'
}
const icon=name=>'<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>'
document.querySelectorAll('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i))
document.querySelectorAll('.close').forEach(el=>el.onclick=()=>el.closest('dialog').close())
$('help').onclick=()=>$('manual').showModal()

let ctx,inputCtx,pendingMic=false,hideTimer,healthTimer
const stalled=ac=>ac?.state==='suspended'||ac?.state==='interrupted'
function recoverAudio(){
  // Keep the source graph and its clock intact, including any scheduled loop or count-in.
  if(document.hidden)return
  const blocked=playing&&stalled(ctx)
  $('resumeAudio').hidden=!(blocked||stalled(inputCtx))
  for(const ac of [blocked?ctx:null,inputCtx]){
    if(stalled(ac))ac.resume().catch(()=>{if(ac===ctx||ac===inputCtx)$('resumeAudio').hidden=false})
  }
}
const audio=()=>{
  if(!ctx){
    ctx=new AudioContext({latencyHint:'interactive'})
    ctx.addEventListener('statechange',recoverAudio)
    ctx.addEventListener('sinkchange',routeChanged)
  }
  if(stalled(ctx))ctx.resume().catch(recoverAudio)
  return ctx
}
$('resumeAudio').onclick=recoverAudio
addEventListener('focus',recoverAudio)
function routeChanged(){
  recoverAudio()
  listDevices()
  $('diagnostics').textContent='Os dispositivos mudaram. Confira a saída do navegador e do sistema.'
}
const keyboard=$('keyboard'), layout=matchMedia('(max-width:720px)')
const exercises=[[0,2,4,5,7,9,11,12],[0,4,7,12,7,4,0],[0,1,2,3,4,5,6,7],[]]
const bindings='AWSEDFTGYHUJKOLPZXCVBNM,.'
let octave=4, index=0, seq=[], keys=[]
const held=new Map()
function release(id){
  const key=held.get(id)
  if(!key) return
  held.delete(id)
  const t=ctx.currentTime
  const level=key.gain.gain.value
  key.gain.gain.cancelScheduledValues(t)
  key.gain.gain.setValueAtTime(level,t)
  key.gain.gain.setTargetAtTime(.0001,t+.045,.055)
  key.oscs.forEach(o=>o.stop(t+.42))
  if(![...held.values()].some(k=>k.m===key.m)) keys[key.m]?.classList.remove('pressed')
}
function releaseAll(){for(const id of held.keys()) release(id)}
function press(m,id,exercise=true,velocity=1){
  if(held.has(id)) return
  const ac=audio(), t=ac.currentTime, gain=ac.createGain()
  gain.connect(ac.destination)
  const vol=+$('pVol').value*.0018*velocity
  gain.gain.setValueAtTime(0,t)
  gain.gain.linearRampToValueAtTime(vol,t+.008)
  gain.gain.setTargetAtTime(vol*.42,t+.01,.13)
  gain.gain.setTargetAtTime(0,t+.25,1.2)
  const oscs=[1,.42,.19,.09,.04].map((v,i)=>{
    const osc=ac.createOscillator(),level=ac.createGain()
    level.gain.value=v
    osc.frequency.value=hz(12*(octave+1)+m)*(i+1)*(1+.00035*i*i)
    osc.connect(level).connect(gain);osc.start();osc.stop(t+7)
    return osc
  })
  held.set(id,{gain,oscs,m})
  keys[m]?.classList.add('pressed')
  if(!exercise) return
  if(!$('lesson').hidden){hooks.key(12*(octave+1)+m,String(id).startsWith('midi')?'midi':'key');return}
  const n=note(12*(octave+1)+m)
  if(!seq.length) $('target').textContent=n
  else if(index<seq.length){
    const correct=seq[index]===m
    if(correct) index++
    renderExercise(correct?'Muito bem! '+n+' correto.':'Você tocou '+n+'. Tente de novo.')
  }
}
function renderExercise(msg){
  const free=!seq.length, end=!free && index===seq.length
  const percent=free?0:Math.round(100*index/seq.length)
  $('cueLabel').textContent=free?'Nota tocada':end?'Concluído':'Próxima nota'
  $('target').textContent=free?'—':end?'✓':note(12*(octave+1)+seq[index])
  $('listen').disabled=end||free
  $('counter').textContent=free?'':index+' / '+seq.length
  $('percent').textContent=free?'':percent+'%'
  $('fill').style.width=percent+'%'
  $('feedback').textContent=free?'Explore notas e acordes.':end?'Sequência completa! Use ↻ para repetir.':msg||($('hints').checked?'Toque a tecla destacada para começar.':'Encontre a nota no teclado.')
  keys.forEach((el,i)=>el.classList.toggle('hint',$('hints').checked && i===seq[index]))
  const dots=seq.map((m,i)=>[6+88*i/(seq.length-1),78-56*m/12])
  const lines=[22,36,50,64,78].map(y=>'<path stroke="#ffffff18" vector-effect="non-scaling-stroke" d="M0 '+y+'H100"/>').join('')
  $('path').innerHTML=free?'<div class="free">Toque livre</div>':
    '<svg viewBox="0 0 100 100" preserveAspectRatio="none">'+lines+'<polyline stroke="#91b9a9" stroke-width="2" stroke-dasharray="4 5" vector-effect="non-scaling-stroke" fill="none" points="'+dots.join(' ')+'"/></svg>'+
    dots.map(([x,y],i)=>'<span class="'+(index===i?'current':index>i?'done':'')+'" style="left:'+x+'%;top:'+y+'%">'+(i<index?'✓':label(seq[i]))+'</span>').join('')
}
function buildKeys(){
  releaseAll(); keyboard.replaceChildren(); keys=[]
  const count=layout.matches?8:15
  let whites=0
  for(let i=0;i<=(count===8?12:24);i++){
    const m=12*(octave+1)+i, key=document.createElement('button')
    if(m===60)key.dataset.middle='true'
    const black=label(m).includes('♯')
    if(black){
      key.className='black';key.style.left=100*whites/count+'%';key.style.width=64/count+'%'
    } else whites++
    key.innerHTML='<span>'+label(m)+'</span><kbd>'+(bindings[i]||'')+'</kbd>'
    key.setAttribute('aria-label',note(m))
    key.onpointerdown=e=>{e.preventDefault();key.setPointerCapture(e.pointerId);press(i,e.pointerId)}
    key.onlostpointercapture=key.onpointercancel=key.onpointerup=e=>release(e.pointerId)
    key.onclick=e=>{if(e.detail===0){press(i,'access');setTimeout(()=>release('access'),400)}}
    keys.push(key);keyboard.append(key)
  }
  renderExercise()
}
function restart(){
  index=0;seq=exercises[$('exercise').selectedIndex]
  $('octave').textContent='Oitava '+octave
  $('up').disabled=octave>=6;$('down').disabled=octave<=2
  buildKeys()
}
$('up').onclick=()=>{octave++;restart()}
$('down').onclick=()=>{octave--;restart()}
$('reset').onclick=restart
$('exercise').onchange=()=>{$('exercise').blur();restart()}
$('hints').onchange=()=>renderExercise()
$('listen').onclick=()=>{release('listen');press(seq[index],'listen',false);setTimeout(()=>release('listen'),650)}
layout.onchange=buildKeys
addEventListener('keydown',e=>{
  if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||$('piano').hidden||document.querySelector('dialog[open]')||e.target.closest('input,textarea,select,[contenteditable]')) return
  const i=bindings.indexOf(e.key.toUpperCase())
  if(keys[i]){e.preventDefault();press(i,e.code)}
})
addEventListener('keyup',e=>release(e.code))
addEventListener('blur',releaseAll)
restart()

let vocalNotes=[]
let original, buffers, playback={}, notes=[], shift=0, duration=0, name='', mode='', position=0
let job=null, playing=false, startTime=0, offset=0, nodes=[], gains={}
let stream,analyser,frame,connected,trace=[],counts=[],lastCheck=0,attempt=0
let referenceLine=[],onsets=[],priorVoice=null,cleanWindow=null
let output,reference,speed=1,turn=false,timer,reader,calibration=0,lastBucket=-1,historyPitch=[],samples=[],songMap,active,estimate=[],firstTime=0
const hooks={}
const tolerance=()=>+$('level').value||clamp(+$('tolerance').value,5,100)
const beat=()=>60/clamp(+$('bpm').value,30,260)
const currentPos=()=>playing?Math.min(range()[1],atTime(ctx.currentTime,startTime,offset,speed)):position
const prefIds=['level','tolerance','tuning','lite','echo','practiceMode','voice','base','guide','count','clickVol','division','pVol','lowNote','highNote']
const read=(key,def)=>{try{return JSON.parse(localStorage.getItem('afina.1.'+key))??def}catch{return def}}
function write(key,value){
  try{localStorage.setItem('afina.1.'+key,JSON.stringify(value));return true}
  catch{$('message').textContent='Sem espaço local. Exporte o projeto antes de sair.';return false}
}
for(const id of prefIds){
  const el=$(id),field=el.type==='checkbox'?'checked':'value'
  el[field]=read(id,el[field])
  el.addEventListener('change',()=>write(id,el[field]))
}
$('settings').onclick=async()=>{
  listDevices();$('options').showModal()
  const probe=new Float32Array(32768)
  let last=-1
  function health(){
    const ac=ctx
    if(!ac||!playing){$('outputStatus').textContent='Reprodução parada.';return}
    const running=ac.state==='running'&&ac.currentTime>last
    last=ac.currentTime
    let power=0
    output.getFloatTimeDomainData(probe)
    for(let i=probe.length-4096;i<probe.length;i++)power+=probe[i]*probe[i]
    const level=power>0?Math.round(10*Math.log10(power/4096))+' dBFS':'silêncio digital'
    $('outputStatus').textContent=(running?'Saída após a mixagem · '+level:'Relógio parado · '+ac.state)+' · '+ac.sampleRate+' Hz · saída '+(ac.sinkId?'selecionada':'padrão')+'. Se há sinal sem som, confira a saída do sistema.'
  }
  health();clearInterval(healthTimer);healthTimer=setInterval(health,400)
  try{
    const perm=await navigator.permissions.query({name:'microphone'})
    $('micPermission').textContent='Permissão do microfone · '+({granted:'concedida',denied:'negada',prompt:'aguardando autorização'})[perm.state]
  }catch{$('micPermission').textContent='Permissão não informada pelo navegador.'}
}
$('options').addEventListener('close',()=>clearInterval(healthTimer))
$('options').onclose=()=>{if($('sing').hidden&&(stream||$('mic').disabled))micOff()}
let deviceID=read('device','')
function restoreDelay(){$('delay').value=read('lag.'+deviceID,80)}
restoreDelay()
$('delay').onchange=()=>write('lag.'+deviceID,clamp(+$('delay').value,0,800))
async function listDevices(){
  try{
    const inputs=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='audioinput'&&d.deviceId)
    $('device').replaceChildren(new Option('Padrão do sistema',''),...inputs.map((d,i)=>new Option(d.label||'Entrada '+(i+1),d.deviceId)))
    if(deviceID&&!inputs.some(d=>d.deviceId===deviceID))$('device').add(new Option('Entrada salva · conferir permissão',deviceID))
    $('device').value=deviceID
  }catch{$('diagnostics').textContent='Seleção indisponível neste navegador.'}
}
$('device').onchange=()=>{micOff();deviceID=$('device').value;write('device',deviceID);restoreDelay()}
$('echo').onchange=()=>micOff()
navigator.mediaDevices?.addEventListener?.('devicechange',routeChanged)
$('testMic').onclick=()=>$('mic').click()
$('options').addEventListener('cancel',()=>{if(!playing)micOff()})
$('calibrate').onclick=()=>{
  if(!stream||playing){$('diagnostics').textContent='Pause a música e ative o teste do microfone.';return}
  calibration=ctx.currentTime+.25
  tick(ctx,ctx.destination,calibration,.24,1200)
  $('diagnostics').textContent='Medindo retorno do alto-falante…'
}
const parts=['voice','base','guide']
const say=msg=>$('message').textContent=msg
const timeStr=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
const showPitch=s=>(s>0?'+':'')+s+' st'
function cancelJob(){
  job?.request?.abort();job?.worker?.terminate();job=null;$('busy').close()
}
$('cancel').onclick=cancelJob
$('busy').oncancel=cancelJob
async function decode(file){
  if(!file || file.size>65e6) throw Error('Escolha um arquivo de até 65 MB.')
  const offline=new OfflineAudioContext(1,1,rate)
  let buf
  try{buf=await offline.decodeAudioData(await file.arrayBuffer())}
  catch{throw Error('Formato não reconhecido. Tente WAV ou MP3.')}
  if(buf.duration>360 || buf.duration<.3) throw Error('Use um trecho de 0,3 s até 6 minutos.')
  const mono=new Float32Array(buf.length)
  for(let c=0;c<buf.numberOfChannels;c++){
    const ch=buf.getChannelData(c)
    for(let i=0;i<mono.length;i++) mono[i]+=ch[i]/buf.numberOfChannels
  }
  return mono
}
async function loadTrack(item,save=false){
  if(job)return
  pause();micOff();say('')
  const current=job={}, changing=item.kind==='shift'
  if(changing)$('speed').value=speed===1?'1':speed.toFixed(2)
  $('task').textContent=changing?'Alterando o tom':'Preparando áudio'
  $('progress').removeAttribute('value');$('busy').showModal()
  try{
    const data={kind:item.kind,shift:item.shift,speed:item.speed??speed}
    if(changing) Object.assign(data,original)
    else if(item.kind==='score'){
      data.events=clean(item.map.events);data.duration=Math.max(...data.events.map(n=>n.b))+.15
    }else if(item.kind!=='demo'){
      let file=item.file
      if(item.local||item.localRef){
        current.request=new AbortController()
        const response=await fetch('./tracks/'+(item.localRef||item.id),{signal:current.request.signal,redirect:'error'})
        if(!response.ok) throw Error('Arquivo local indisponível. Confira a pasta do Afina.')
        file=await response.blob()
        if(job!==current) return
      }
      const clip=x=>x.subarray(Math.round((item.from||0)*rate),item.to?Math.round(item.to*rate):x.length)
      data.voice=clip(await decode(file))
      if(data.voice.length<rate*.25)throw Error('Trecho vazio ou curto demais.')
      if(job!==current) return
      if(item.kind==='pair'){
        data.base=clip(await decode(item.back))
        if(Math.abs(data.base.length-data.voice.length)>rate*.25) throw Error('Use faixas alinhadas com a mesma duração (até 0,25 s de diferença).')
      }
    }
    if(job!==current) return
    const worker=current.worker=new Worker('./worker.mjs',{type:'module'})
    worker.onerror=()=>{cancelJob();say('Falha no processamento. Abra pelo servidor local ou tente um trecho menor.')}
    worker.onmessage=({data:r})=>{
      if(job!==current) return
      if(r.task){$('task').textContent=r.task;$('progress').value=r.percent;return}
      cancelJob()
      if(r.error){say(r.error);return}
      if(!changing){
        shift=0;speed=1;active=item;name=item.name;mode=item.kind
        estimate=clean(r.notes);referenceLine=r.curve||[];$('suggestion').textContent=''
        const id=(item.local?'local.':'')+(item.id||'demo')
        songMap=item.map||project(id,name,estimate,item.kind==='demo'?60:0)
        if(item.kind==='demo')Object.assign(songMap,parseText('0.5 [C]Vem\n1.5 ver\n2.5 o\n3.5 sol\n4.5 [Am]lá\n5.5 no\n6.5 jar\n7.5 dim\n8.5 [F]can\n9.5 ta\n10.5 [G]pra\n11.5 [C]mim'))
        else if(!item.map){songMap.key='';songMap.source=item.kind}
        const saved=read('edit.'+id,null)
        if(saved&&!item.replace)songMap=saved
        if(item.replace&&saved){write('previous.'+id,saved);write('edit.'+id,null)}
        songMap.title=name
        $('bpm').value=songMap.tempo[0]?.bpm||90
        notes=songMap.events;original={voice:r.voice,base:r.base}
        position=0;duration=r.voice.length/rate
        $('song').textContent=name
        $('source').textContent=({demo:'Demonstração sintética',mix:'Separação estimada',solo:'Voz isolada',pair:'Faixas importadas',score:'Partitura sintetizada',instrument:'Base instrumental',light:'Mix sem separação'})[mode]
        $('a').value=0;$('b').value=duration.toFixed(2);$('loop').checked=false
        $('time').max=duration;$('time').value=0;$('length').textContent=timeStr(duration)
        if(save) storage('put',item).catch(()=>say('Sem espaço ou acesso à biblioteca. Áudio disponível só nesta sessão.'))
      }else {shift=item.shift;speed=data.speed}
      $('speed').value=String(speed===1?1:speed.toFixed(2))
      $('base').disabled=!r.base
      $('tone').textContent=showPitch(shift)
      $('lower').disabled=shift<=-6;$('higher').disabled=shift>=6
      $('info').textContent=(mode==='mix'?'Separação aproximada. Confira a voz sozinha antes de treinar. ':'')+
        (r.base?'Voz, base e guia':'Voz e guia')+' em '+showPitch(shift)+' · '+speed+'×. '+
        (notes.length===1?'1 nota detectada.':notes.length?notes.length+' notas detectadas.':'Sem melodia confiável. Tente uma voz isolada.')
      buffers={voice:r.voice,base:r.base}
      playback={}
      resetScore();updateTime();hooks.loaded?.(changing);draw()
    }
    worker.postMessage(data,changing?[]:[data.voice?.buffer,data.base?.buffer].filter(Boolean))
  }catch(e){if(job===current){cancelJob();say(e.message)}}
}
$('suggest').onclick=()=>{
  const pitches=notes.filter(n=>n.hand!=='L').map(n=>n.m)
  const lo=clamp(+$('lowNote').value,28,90),hi=clamp(+$('highNote').value,35,100)
  if(!pitches.length||hi<=lo){$('suggestion').textContent='Confira a extensão e a melodia.';return}
  const a=Math.min(...pitches),b=Math.max(...pitches)
  const delta=clamp(Math.round((lo+hi-a-b)/2),-6,6)
  $('suggestion').textContent=note(lo)+' – '+note(hi)+' · sugestão '+showPitch(delta)+(a+delta<lo||b+delta>hi?' · ainda há notas fora do intervalo':'')
}
$('speed').onchange=()=>loadTrack({kind:'shift',shift,speed:+$('speed').value})
$('higher').onclick=()=>loadTrack({kind:'shift',shift:shift+1})
$('lower').onclick=()=>loadTrack({kind:'shift',shift:shift-1})

function range(){
  const a=clamp(+$('a').value,0,Math.max(0,duration-.25))
  return $('loop').checked?[a,clamp(+$('b').value,a+.25,duration)]:[0,duration]
}
function volumes(){
  const quiet=(stream && $('practiceMode').value==='silent')||turn
  for(const id of parts) if(gains[id]) gains[id].gain.value=quiet?0:+$(id).value/100
}
for(const id of parts) $(id).oninput=volumes
$('practiceMode').onchange=()=>{turn=false;volumes();micHint()}
function pause(){
  if(playing){position=currentPos();hooks.stop?.();updateTime();$('pulse').textContent=''}
  playing=false;clearInterval(timer);$('resumeAudio').hidden=true
  for(const n of nodes){try{n.stop()}catch{} n.disconnect()}
  for(const g of Object.values(gains)) g.disconnect()
  nodes=[];gains={}
  $('play').innerHTML=icon('play');$('play').setAttribute('aria-label','Reproduzir')
  if(stream) $('result').textContent='Em pausa'
}
function tick(ac,dest,t,volume,freq){
  const o=ac.createOscillator(),g=ac.createGain()
  o.frequency.value=freq;g.gain.setValueAtTime(volume,t);g.gain.exponentialRampToValueAtTime(.0001,t+.045)
  o.connect(g).connect(dest);o.start(t);o.stop(t+.05)
  return o
}
function play(repeat=false){
  if(!buffers) return
  const ac=audio(),[a,b]=range()
  if(position<a||position>=b-.001) position=a
  if(!repeat)turn=false
  offset=position;firstTime=offset;lastBucket=-1;historyPitch=[]
  samples=[];onsets=[];priorVoice=null;cleanWindow=null;hooks.start?.()
  if(!output){
    // Only the playback mix reaches the speakers. Keep its recent samples for echo checks.
    output=ac.createAnalyser();output.fftSize=32768
    reference=new Float32Array(output.fftSize)
    output.connect(ac.destination)
  }
  for(const id of parts){
    gains[id]=ac.createGain();gains[id].connect(output)
    const samples=buffers[id]
    if(!samples) continue
    const src=ac.createBufferSource()
    if(!playback[id]){
      playback[id]=ac.createBuffer(1,samples.length,rate)
      playback[id].copyToChannel(samples,0)
    }
    src.buffer=playback[id];src.playbackRate.value=speed
    src.connect(gains[id]);nodes.push(src)
  }
  volumes()
  const pre=repeat?0:+$('count').value,step=beat()/speed
  startTime=ac.currentTime+.06+pre*step
  const first=nodes[0]
  first.onended=()=>{
    if(!playing||nodes[0]!==first)return
    position=b;pause();position=b;updateTime()
    if($('practiceMode').value==='turns'&&!turn){turn=true;position=offset;trace=[];play(true)}
    else if($('loop').checked){turn=false;position=a;trace=[];play(true)}
    else {turn=false;draw()}
  }
  for(const src of nodes) src.start(startTime,offset,b-offset)
  for(let i=pre;i>0;i--)nodes.push(tick(ac,output,startTime-i*step,.14,850))
  const sub=+$('division').value,click=+$('clickVol').value*.0018
  const map=songMap.tempo.length>1?songMap.tempo:[{beat:0,bpm:60/beat()}]
  if(click&&!turn)for(let i=Math.ceil(beats(offset,map)*sub);i<beats(b,map)*sub;i++){
    const t=startTime+(seconds(i/sub,map)-offset)/speed
    nodes.push(tick(ac,output,t,click,i%(4*sub)===0?1300:i%sub?600:950))
  }
  for(const n of notes){
    if(n.b<=offset || n.a>=b||(n.hand==='L'&&vocalNotes!==notes)) continue
    const t=startTime+Math.max(n.a-offset,0)/speed, end=startTime+(Math.min(n.b,b)-offset)/speed
    if(end-t<.025) continue
    const osc=ac.createOscillator(),g=ac.createGain()
    osc.frequency.value=hz(n.m+shift)
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.22,t+.01)
    g.gain.setValueAtTime(.22,end-.01);g.gain.linearRampToValueAtTime(0,end)
    osc.connect(g).connect(gains.guide);osc.start(t);osc.stop(end);nodes.push(osc)
  }
  playing=true;cancelAnimationFrame(visual);visual=requestAnimationFrame(animate)
  timer=setInterval(()=>{
    if(!playing)return
    position=currentPos()
    $('pulse').textContent=ctx.currentTime<startTime?'Entrada '+Math.ceil((startTime-ctx.currentTime)/step):
      $('practiceMode').value==='turns'?(turn?'Repita':'Ouça'):'Pulso '+(Math.floor(position/beat())%4+1)
    updateTime();hooks.time?.(position)
  },50)
  $('play').innerHTML=icon('pause');$('play').setAttribute('aria-label','Pausar')
}
$('play').onclick=()=>playing?pause():play()
for(const id of ['clickVol','division','bpm'])$(id).addEventListener('change',()=>{if(playing)jump(currentPos())})
function loopAt(a,b){
  $('a').value=Math.max(0,a).toFixed(2);$('b').value=Math.min(duration,b).toFixed(2);$('loop').checked=true;jump(range()[0])
}
$('phrase').onclick=()=>{const n=notes.find(n=>n.b>position);loopAt(n?.a??position,(n?.a??position)+4*beat())}
$('markA').onclick=()=>{$('a').value=currentPos().toFixed(2)}
$('markB').onclick=()=>loopAt(+$('a').value,currentPos())
addEventListener('keydown',e=>{
  if(e.code==='Space'&&!e.repeat&&!$('sing').hidden&&!document.querySelector('dialog[open]')&&!e.target.closest('input,textarea,select,button,[contenteditable]')){
    e.preventDefault();$('play').click()
  }
})
function jump(t){
  const resume=playing;pause();position=t;trace=[];updateTime();hooks.time?.(t);draw()
  if(resume) play()
}
$('rewind').onclick=()=>jump(range()[0])
$('time').onchange=()=>jump(+$('time').value)
let scrub=false
$('time').oninput=()=>{scrub=true;$('now').textContent=timeStr(+$('time').value)}
$('time').addEventListener('change',()=>scrub=false)
for(const id of ['a','b','loop']) $(id).onchange=()=>{
  if(id!=='loop') $('loop').checked=true
  const [a,b]=range()
  if($('loop').checked){$('a').value=a.toFixed(2);$('b').value=b.toFixed(2)}
  jump(a)
}
function updateTime(){
  if(!scrub){$('time').value=position;$('now').textContent=timeStr(position)}
  const n=targetAt(vocalNotes,position)
  $('goal').textContent=n?note(n.m+shift):'—'
}
function micHint(){
  say(!stream?'':$('practiceMode').value==='silent'?
    'Treino silencioso. Selecione Ouvir música para escutar a faixa.':
    'Microfone ativo. Se ele captar a música, reduza o volume ou use fones.')
}
function micOff(){
  attempt++;pendingMic=false;cleanWindow=null;historyPitch=[];clearInterval(reader);calibration=0;hooks.micStop?.()
  $('tuner').textContent='';$('signal').textContent='Microfone desligado';$('testMic').textContent='Testar microfone';$('meter').value=0
  stream?.getTracks().forEach(track=>track.stop())
  connected?.disconnect();connected=null;stream=null;analyser=null;frame=null
  if(inputCtx){
    const old=inputCtx;inputCtx=null
    old.removeEventListener('statechange',recoverAudio)
    old.close().catch(()=>{})
  }
  $('mic').disabled=false;$('mic').lastElementChild.textContent='Ativar microfone'
  $('lessonMic').classList.remove('active');$('mic').setAttribute('aria-pressed','false')
  $('mine').textContent='—';$('result').textContent='Microfone desligado';$('result').style.color=''
  if($('practiceMode').value==='silent')volumes()
  micHint();recoverAudio()
}
$('mic').onclick=async()=>{
  if(stream){micOff();return}
  const ac=audio(),id=++attempt
  pendingMic=true;$('mic').disabled=true
  $('mic').lastElementChild.textContent='Aguardando permissão…'
  try{
    if(!isSecureContext||!navigator.mediaDevices?.getUserMedia)throw Error('Use localhost ou HTTPS com suporte ao microfone.')
    const input=await navigator.mediaDevices.getUserMedia({audio:{...(deviceID?{deviceId:{exact:deviceID}}:{}),echoCancellation:$('echo').checked,noiseSuppression:false,autoGainControl:false}})
    if(id!==attempt){input.getTracks().forEach(t=>t.stop());return}
    if(document.hidden){input.getTracks().forEach(t=>t.stop());micOff();say('Ative a entrada com o Afina visível.');return}
    stream=input
    // Separate, analysis-only clock. Match sample rates for the reference echo comparison.
    const options={sampleRate:ac.sampleRate}
    if('sinkId' in AudioContext.prototype)options.sinkId={type:'none'}
    try{inputCtx=new AudioContext(options)}
    catch(e){
      if(!options.sinkId)throw e
      inputCtx=new AudioContext({sampleRate:ac.sampleRate})
    }
    inputCtx.addEventListener('statechange',recoverAudio)
    analyser=inputCtx.createAnalyser();analyser.fftSize=4096
    connected=inputCtx.createMediaStreamSource(input);connected.connect(analyser)
    frame=new Float32Array(analyser.fftSize)
    stream.getAudioTracks()[0].onended=()=>{if(id===attempt){micOff();say('Microfone desconectado.')}}
    hooks.micOn?.();$('lessonMic').classList.add('active');$('mic').setAttribute('aria-pressed','true');$('mic').lastElementChild.textContent='Desligar microfone'
    const settings=input.getAudioTracks()[0].getSettings()
    $('actual').textContent=['sampleRate','echoCancellation','noiseSuppression','autoGainControl'].map((k,i)=>['Hz','Eco','Redução de ruído','Ganho automático'][i]+' '+(settings[k]??'n/d')).join(' · ')
    listDevices();$('testMic').textContent='Desligar microfone'
    lastBucket=-1;reader=setInterval(evaluate,20)
    $('result').textContent=playing?'Aguardando':'Dê play para cantar'
    if($('practiceMode').value==='silent')volumes()
    micHint()
  }catch(e){
    if(id===attempt){micOff();const msg=({NotAllowedError:'Permissão de microfone negada.',NotFoundError:'Entrada não encontrada.',NotReadableError:'Entrada ocupada ou indisponível.',OverconstrainedError:'Entrada salva indisponível. Selecione outra.'})[e.name]||e.message;say(msg);$('diagnostics').textContent=msg}
  }finally{
    if(id===attempt){pendingMic=false;$('mic').disabled=false}
    recoverAudio()
  }
}
document.addEventListener('visibilitychange',()=>{
  clearTimeout(hideTimer)
  if(document.hidden){
    releaseAll()
    // A permission sheet can temporarily obscure the tab. Never capture in the background.
    if(stream)micOff()
    if(pendingMic)return
    hideTimer=setTimeout(()=>{if(document.hidden&&!pendingMic)pause()},650)
    return
  }
  recoverAudio()
  if(playing){cancelAnimationFrame(visual);visual=requestAnimationFrame(animate)}
})
function resetScore(){
  vocalNotes=notes.filter(n=>n.hand!=='L')
  if(!vocalNotes.length)vocalNotes=notes
  trace=[];counts=[0,0,0];samples=[];cleanWindow=null
  $('score').textContent='Sem avaliação'
  $('stats').textContent='Amostras de voz por nota. Margem de ±'+tolerance()+' cents. O percentual ao vivo considera somente amostras válidas.'
  $('notes').replaceChildren()
  for(const n of notes){
    const row=$('notes').insertRow()
    n.cells=[note(n.m+shift),n.a.toFixed(2)+' s',n.b.toFixed(2)+' s',0,0,0].map(x=>{
      const cell=row.insertCell();cell.textContent=x;return cell
    })
  }
}
$('clear').onclick=()=>{resetScore();draw()}
function evaluate(){
  if(!stream||!analyser||inputCtx?.state!=='running'||ctx.state!=='running')return
  const bucket=Math.floor(ctx.currentTime/.04)
  if(bucket===lastBucket)return
  lastBucket=bucket
  analyser.getFloatTimeDomainData(frame)
  let peak=0,sum=0
  for(const x of frame){peak=Math.max(peak,Math.abs(x));sum+=x*x}
  const rms=Math.sqrt(sum/frame.length),db=Math.round(20*Math.log10(rms||.000001))
  $('meter').value=peak
  $('signal').textContent=peak>.985?'Saturação · reduza o ganho':db+' dBFS · '+(rms<.005?'Ruído de fundo / silêncio':'Sinal presente')
  if(calibration&&ctx.currentTime>calibration){
    const t=ctx.currentTime-calibration
    if(peak>.04||t>.8){
      if(t<=.8){
        const onset=frame.findIndex(v=>Math.abs(v)>.04)
        $('delay').value=clamp(Math.round(1000*(t-(frame.length-onset)/ctx.sampleRate-(ctx.outputLatency||0))),0,800)
        $('delay').onchange();$('diagnostics').textContent='Estimativa '+$('delay').value+' ms. Ruído pode interferir.'
      }else $('diagnostics').textContent='Clique não detectado. Ajuste o atraso manualmente.'
      calibration=0
    }
  }
  const len=Math.min(frame.length,Math.ceil(ctx.sampleRate*.055))
  const p=detect(frame,ctx.sampleRate,frame.length-len)
  const hzValue=p.state==='ok'?hz(p.midi):null
  if(peak>.985)p.state='saturação'
  const tuning=clamp(+$('tuning').value,415,466)
  if(hzValue)p.midi-=12*Math.log2(tuning/440)
  const ok=p.state==='ok'
  if(!ok)historyPitch=[]
  else{historyPitch.push(p.midi);if(historyPitch.length>9)historyPitch.shift()}
  const spread=Math.max(...historyPitch)-Math.min(...historyPitch)
  const movement=!ok?(p.state==='silêncio'?'Sem voz detectada':p.state==='saturação'?'Saturação':db<-32?'Sopro ou ruído fraco':'Leitura incerta'):
    historyPitch.length<2?'Ataque':Math.abs(historyPitch.at(-1)-historyPitch[0])>1.5?'Deslize':spread>.35?'Oscilação':'Estável'
  $('tuner').textContent=ok?note(p.midi)+' · '+hzValue.toFixed(1)+' Hz · '+Math.round(100*(p.midi-Math.round(p.midi)))+' ¢ · confiança '+Math.round(100*p.confidence)+'% · '+movement:movement
  hooks.pitch?.(ok?p.midi:null)
  if(!playing||($('practiceMode').value==='turns'&&!turn))return
  const t=currentPos()-speed*(clamp(+$('delay').value,0,800)/1000+(ctx.outputLatency||0)+len/2/ctx.sampleRate)
  const n=targetAt(vocalNotes,t)
  const verdict=judge(p,n,shift,t<offset?-1:t,tolerance())
  // Estimate attacks from stable input independently of the expected pitch.
  if(ok&&t>=offset){
    if(!priorVoice||Math.abs(priorVoice.m-p.midi)>1.25||t-priorVoice.t>.1*speed){
      priorVoice={m:p.midi,t,start:t,count:1}
    }else{
      priorVoice.t=t;priorVoice.m=p.midi
      if(++priorVoice.count===2)onsets.push({t:priorVoice.start,m:p.midi})
    }
  }else priorVoice=null
  if(p.state==='saturação')verdict.state='Saturação'
  // A delayed echo can still arrive just after switching to silent practice.
  const valid=Number.isFinite(verdict.cents)
  if(valid){
    output.getFloatTimeDomainData(reference)
    if(isPlaybackEcho(frame,reference,ctx.sampleRate)){
      cleanWindow=null;priorVoice=null;historyPitch=[]
      $('mine').textContent='—';$('result').textContent='Eco da música'
      $('result').style.color=''
      return
    }
  }
  $('mine').textContent=p.state==='ok'?note(p.midi):'—'
  $('result').textContent=verdict.state+(valid?' '+(verdict.cents>0?'+':'')+verdict.cents+' ¢':'')
  $('result').style.color=''
  // The two clocks can disagree briefly around a guide attack. An isolated
  // non-correlated frame next to echo is insufficient evidence of a singer.
  const preceding=cleanWindow
  cleanWindow=valid?{bucket,n,m:p.midi}:null
  if(!valid||preceding?.n!==n||bucket-preceding.bucket>2||Math.abs(preceding.m-p.midi)>1.5)return
  const onset=onsets.findLast(x=>x.t>=n.a-.28*speed&&x.t<=n.a+.3*speed&&Math.abs(x.m-p.midi)<1.5)
  samples.push({note:n,t,cents:verdict.cents,onset:onset?.t})
  const idx=['Afinado','Acima','Abaixo'].indexOf(verdict.state)
  counts[idx]++
  const cell=n.cells[3+idx];cell.textContent=+cell.textContent+1
  const total=counts.reduce((a,b)=>a+b)
  $('score').textContent=Math.round(counts[0]/total*100)+'% · '+total+(total===1?' amostra válida':' amostras válidas')
  const color=['#9cf4b5','#ff9f78','#87caff'][idx]
  $('result').style.color=color
  trace.push({t,p:p.midi,color})
  if(trace.length>350) trace.shift()
}
function draw(){
  if($('sing').hidden||$('roll').hidden) return
  const cv=$('roll'),c=cv.getContext('2d'),w=cv.clientWidth,h=cv.clientHeight,d=Math.min(2,devicePixelRatio)
  if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}
  c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h)
  const scale=(w<600?72:110)*+$("zoom").value/100, cursor=Math.round(w*.33)
  const x=t=>cursor+(t-position)*scale
  const shown=notes.filter(n=>x(n.b)>36 && x(n.a)<w)
  const ms=shown.map(n=>n.m+shift),low=ms.length?Math.min(...ms)-2:56,high=ms.length?Math.max(...ms)+2:72
  const gap=Math.min(22,(h-20)/(high-low)),y=m=>h/2+((high+low)/2-m)*gap
  c.font='12px Segoe UI, sans-serif';c.textBaseline='middle'
  for(let m=low;m<=high;m++){
    c.fillStyle='#ffffff18';c.fillRect(36,y(m),w,1)
    const black=label(m).includes('♯')
    c.fillStyle=black?'#142d2c':'#e8eee8';c.fillRect(0,y(m)-gap/2,black?24:34,Math.max(1,gap-1))
    if(!black&&(gap>=12||m%12===0)){c.fillStyle='#153934';c.fillText(note(m),2,y(m))}
  }
  c.save();c.beginPath();c.rect(36,0,w,h);c.clip()
  const map=songMap?.tempo||[],size=map.length?barSize(songMap):4
  const left=Math.max(0,position-w/scale)
  for(let i=Math.floor(map.length?beats(left,map):left);i<5000;i++){
    const t=map.length?seconds(i,map):i
    if(x(t)>w)break
    c.fillStyle=i%size?'#ffffff24':'#ffffff70';c.fillRect(x(t),0,1,h)
    if(!map.length||!(i%size))c.fillText(map.length?'c.'+(i/size+1):i+'s',x(t)+3,12)
  }
  if($('loop').checked)for(const t of range()){c.fillStyle='#f9e385';c.fillRect(x(t),0,2,h)}
  
  for(const n of shown){
    const height=Math.min(17,gap*.86)
    c.fillStyle=n.a<=position&&position<n.b?'#ffc09c':n.hand==='L'?'#87caff':n.reviewed?'#aceda2':'#86c7b5'
    c.beginPath();c.roundRect(x(n.a),y(n.m+shift)-height/2,Math.max(2,x(n.b)-x(n.a)-2),height,5);c.fill()
    if(height>=12 && x(n.b)-x(n.a)>38){c.fillStyle='#143a34';c.fillText((n.hand==='L'?'E ':n.hand==='R'?'D ':'')+note(n.m+shift),x(n.a)+6,y(n.m+shift))}
  }
  c.strokeStyle='#fff5ad';c.lineWidth=1.5;c.beginPath()
  let pen=false
  for(let i=Math.max(0,Math.floor(left/.04));i<referenceLine.length&&x(i*.04)<w;i++){
    const m=referenceLine[i],px=x(i*.04)
    if(m<=0){
      pen=false
      if(m<0){c.fillStyle='#f9d0ba';c.fillRect(px,h-7,2,3)}
      continue
    }
    if(pen)c.lineTo(px,y(m+shift));else c.moveTo(px,y(m+shift))
    pen=true
  }
  c.stroke()
  c.fillStyle='#ff9973';c.fillRect(cursor,0,2,h)
  for(const v of trace){
    c.fillStyle=v.color;c.beginPath();c.arc(x(v.t),clamp(y(v.p),3,h-3),3.5,0,7);c.fill()
    c.strokeStyle='#133a34';c.stroke()
  }
  c.restore()
}
addEventListener('resize',draw)
function animate(now){
  if(!playing||document.hidden)return
  if(now-lastCheck>($('lite').checked?110:32)){lastCheck=now;draw()}
  visual=requestAnimationFrame(animate)
}
let visual
addEventListener('pagehide',()=>{pause();micOff();releaseAll()})

const slots=[
  {id:'ChOiAsrVy4k',name:'Break Even',artist:'Jourdan Blue'},
  {id:'u2ah9tWTkmk',name:'Ordinary',artist:'Alex Warren'},
  {id:'XXST0YrYHKY',name:'What Was I Made For?',artist:'Ashford Sanders'},
  {id:'py_P2TI-gNg',name:'Golden',artist:'Kelly Clarkson · Kellyoke'}
]
function storage(op,value){
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open('afina-audio',1)
    req.onupgradeneeded=()=>req.result.createObjectStore('tracks',{keyPath:'id'})
    req.onerror=()=>reject(req.error)
    req.onsuccess=()=>{
      const db=req.result,tx=db.transaction('tracks',op==='getAll'?'readonly':'readwrite')
      const result=tx.objectStore('tracks')[op](value)
      tx.oncomplete=()=>{resolve(result.result);db.close()}
      tx.onabort=()=>{reject(tx.error);db.close()}
    }
  })
}
let slot
function choose(item){
  pause();micOff();slot=item
  $('shelf').close();$('files').reset();$('kind').onchange()
  $('slotName').textContent=item?item.name+' · '+item.artist:'Escolha um áudio do dispositivo.'
  $('picker').showModal()
}
$('upload').onclick=()=>choose(null)
$('kind').onchange=()=>{
  const kind=$('kind').value
  $('second').hidden=kind!=='pair';$('back').required=kind==='pair'
  $('method').hidden=kind!=='mix'
  $('fileLabel').textContent=['mix','light','instrument'].includes(kind)?'Música':'Voz'
}
$('files').onsubmit=e=>{
  e.preventDefault()
  const file=$('audio').files[0],kind=$('kind').value
  const item={...slot,from:+$('cropA').value,to:+$('cropB').value,id:slot?.id||crypto.randomUUID(),name:slot?.name||file.name,kind,file,back:kind==='pair'?$('back').files[0]:null}
  if(item.replace&&!$('save').checked){delete item.replace;item.id=crypto.randomUUID()}
  $('picker').close();hooks.beforeImport?.()
  loadTrack(item,$('save').checked)
  $('files').reset()
}
async function library(){
  pause();micOff()
  const box=$('collection');box.replaceChildren()
  let saved=[]
  try{saved=await storage('getAll')}catch{box.textContent='Armazenamento local indisponível.'}
  let local=[]
  if(['127.0.0.1','localhost'].includes(location.hostname)){
    try{
      const response=await fetch('./tracks.json',{redirect:'error'})
      if(response.ok) local=await response.json()
    }catch{} // Servidores estáticos podem não oferecer o catálogo local.
  }
  function entry(item,available){
    const row=document.createElement('div'),title=document.createElement('div'),subtitle=document.createElement('small')
    title.textContent=item.name
    subtitle.textContent=(item.artist?item.artist+' · ':'')+(item.local?'Arquivo local':available?(item.file||item.map||item.localRef?'Salvo neste navegador':'Demonstração sintética'):'Falta o arquivo')
    title.append(subtitle);row.append(title);row.className='entry'
    const action=document.createElement('button')
    action.textContent=available?'Praticar':'Importar'
    action.onclick=()=>{if(!available) return choose(item);$('shelf').close();loadTrack(item)}
    row.append(action)
    if(item.file){
      const del=document.createElement('button')
      del.textContent='Excluir'
      del.onclick=async()=>{
        if(confirm('Excluir a cópia local de '+item.name+'?')){
          try{await storage('delete',item.id);await library()}catch{subtitle.textContent='Não foi possível excluir.'}
        }
      }
      row.append(del)
    }
    box.append(row)
  }
  entry({kind:'demo',name:'Manhã de sol'},true)
  for(const s of slots){
    const match=saved.find(i=>i.id===s.id)
    if(local.includes(s.id)) entry({...s,kind:'mix',local:true},true)
    else if(!match) entry(s,false)
    if(match) entry(match,true)
  }
  saved.filter(i=>!slots.some(s=>s.id===i.id)).forEach(i=>entry(i,true))
  if(!$('shelf').open) $('shelf').showModal()
}
$('library').onclick=library


$('sing').insertBefore(document.querySelector('.seek'),document.querySelector('.transport'))
const state=()=>({songMap,notes,vocalNotes,estimate,active,position:currentPos(),duration,playing,shift,speed,stream,ctx,firstTime,samples,name,buffers,offset,startTime,connected})
function apply(p){
  songMap=p;notes=p.events;resetScore();updateTime();draw()
}
function oct(next,targets,show){
  if(octave!==next){octave=next;buildKeys();$('octave').textContent='Oitava '+octave}
  keys.forEach((key,i)=>{
    key.classList.remove('hint')
    key.classList.toggle('expected',show&&targets.includes((octave+1)*12+i))
  })
}
start({audio,hooks,read,write,state,apply,oct,storage,slots,pause,play,micOff,loadTrack,choose,draw,jump,loopAt,releaseAll,release,tolerance,
 press:(m,id,v)=>press(m-12*(octave+1),id,true,v)})
