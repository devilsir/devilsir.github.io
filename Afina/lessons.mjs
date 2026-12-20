import {hz,note} from './dsp.mjs'
import {project,chord,parseText} from './music.mjs'
const $=id=>document.getElementById(id)
const scale=[60,62,64,65,67,69,71,72]
const triad=s=>chord(s).notes
export const lessons=[
 ['Piano','Primeiros passos','Ache o Dó antes do grupo de duas pretas. Toque Dó, Ré, Mi e volte.',[60,62,64,62,60]],
 ['Piano','Duas e três pretas','Dó♯ também é Ré♭. Toque os dois grupos e termine no Dó da próxima oitava.',[61,63,66,68,70,72]],
 ['Piano','Caminho maior','Dó a Si nas teclas brancas, depois o Dó seguinte. Passe o polegar sob o dedo 3.',scale],
 ['Piano','Cinco dedos','Mão direita: polegar no Dó, um dedo por tecla.',[60,62,64,65,67,65,64,62,60]],
 ['Piano','Mão esquerda','Comece com o dedo mínimo em Dó3.',[48,50,52,53,55,53,52,50,48]],
 ['Piano','Alternância','Esquerda nos graves, direita nos agudos. Alterne sem sobrepor.',[48,60,52,64,55,67,52,64]],
 ['Piano','Tríades e inversões','Tente as notas juntas em até 180 ms. No toque pode montá-las em sequência no passo a passo.', ['C','Cm','Cdim','Caug','C/E','C7'].map(triad)],
 ['Piano','Acordes em movimento','Progressão I, IV, V, I. Toque como arpejo, uma tecla de cada vez.', ['C','F','G','C'].flatMap(triad)],
 ['Piano','Janela aberta','Peça original. A esquerda sustenta o baixo por dois tempos. A direita toca uma melodia independente.',[[48,60],64,[55,67],64,[45,69],67,[53,65],64,[50,62],65,[55,67],71,[48,72],67,[48,60],60]],
 ['Leitura','Linhas e espaços','Clave de Sol: Mi4 na primeira linha, Fá4 no espaço acima, Sol4 na segunda linha.',[64,65,67,65,64]],
 ['Leitura','Clave de Fá','Sol3 na linha do ponto da clave. Dó4 na primeira linha suplementar acima.',[55,57,59,60,59,55]],
 ['Leitura','Pulso e pausa','Bata nos ataques. No tempo, deixe o terceiro pulso vazio e toque a síncope no contratempo.',[60,60,null,60,60,null,60,60]],
 ['Leitura','Tons e intervalos','Ouça antes de revelar. Compare a terça maior e a menor a partir de Dó.',[60,64,60,63,60]],
 ['Leitura','Menor natural','Dó menor usa Mi♭, Lá♭ e Si♭. Encontre as teclas pretas.',[60,62,63,65,67,68,70,72]],
 ['Canto','Sustentar','Ouça o Lá3 e mantenha a vogal em volume confortável por três segundos.',[57]],
 ['Canto','Eco de alturas','Repita a mesma altura com um novo ataque após cada pausa.',[60,60,62,62]],
 ['Canto','Subir e descer','Terça maior ascendente e descendente. Cante sem deslizar entre as notas.',[60,64,60,64,60]],
 ['Canto','Escala cantada','Suba degrau a degrau. Escolha um tom confortável antes de iniciar.',scale],
 ['Canto','Resposta cantada','Use Ouça → repita no Estúdio para imitar a frase.',[60,62,64,67,65,64,60]],
 ['Canto','Melodia e base','Abra no Estúdio e zere Voz e Guia para praticar com o baixo.',[[48,60],62,[55,64],67,[53,65],64,[55,62],60]]
]
export function lessonMap(i){
 const [type,title,,pattern]=lessons[i],events=[]
 pattern.forEach((v,j)=>{
   if(!v)return
   const a=i===11&&j===6?5.5:j
   for(const m of [v].flat()){
     const left=m<60&&type!=='Canto'||(Array.isArray(v)&&m<60)
     events.push({m,a,b:a+(i===14?3:i===11?.45:left&&Array.isArray(v)?2:1),hand:left?'L':'R',velocity:80,
       ...(i===3||i===4?{finger:left?5-Math.min(j,8-j):1+Math.min(j,8-j)}:{})})
   }
 })
 const p=project('aula'+i,title,events,60)
 if(i===8)Object.assign(p,parseText('0 [C]Abre\n2 a\n3 ja\n4 [Am]nela\n6 [F]vem\n8 [Dm]ver\n10 [G]o\n12 [C]dia'))
 return p
}
export function tone(ctx,m,t=ctx.currentTime,len=.55,vol=.15){
 const osc=ctx.createOscillator(),g=ctx.createGain()
 osc.frequency.value=hz(m);osc.type='triangle'
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.012)
 g.gain.exponentialRampToValueAtTime(.0001,t+Math.max(.08,len))
 osc.connect(g).connect(ctx.destination);osc.start(t);osc.stop(t+len+.03)
 return osc
}
export function tutor({audio,hooks,read,write,record,openScore,oct,releaseAll,press,release,staff}){
 let i=null,p,steps=[],cursor=0,wrong=0,timing=[],pending=new Set(),started=0,timer,mode='guided',sources=[],lastHit=0,hand='both',first=null
 let ignoreMicUntil=0
 let access,device,pedal=false,sustained=new Set(),sung=null,repeats=0
 const context=()=>Number($('lessonSpeed').value)
 const step=()=>steps[cursor]
 const info=t=>$('feedback').textContent=t
 function stop(){
  clearInterval(timer);for(const s of sources){try{s.stop()}catch{}}
  sources=[];pending.clear();started=0
 }
 function close(){stop();releaseAll();i=null;$('lesson').hidden=false;pedal=false;sustained.clear()}
 function setup(id,resume=false){
   stop();i=id
   const [type,title,desc]=lessons[i]
   $('lesson').querySelector('.controls').scrollLeft=0
   p=read('edit.aula'+i,null)||lessonMap(i)
   const all=p.events.filter(n=>hand==='both'||n.hand===hand)
   if(!all.length){hand='both';$('hand').value=hand;return setup(i)}
   steps=[...new Set(all.map(n=>n.a))].sort((a,b)=>a-b).map(t=>({t,notes:all.filter(n=>n.a===t)}))
   cursor=resume?Math.min(steps.length-1,read('checkpoint.'+i,0)):0
   mode='guided';wrong=0;timing=[];sung=null;repeats=0
   $('lessonName').textContent=title;$('explain').textContent=desc
   $('lesson').hidden=false;$('classic').hidden=true;$('exercise').parentElement.hidden=true
   $('lessonMic').hidden=steps.some(s=>s.notes.length>1)||i===11
   $('tapBeat').hidden=i!==11
   $('lessonStudio').textContent=type==='Canto'?'Cantar no Estúdio':'Abrir no Estúdio'
   $('lessonKeys').textContent=type==='Canto'?'Cante com o microfone ou toque a nota.':'Toque nas teclas ou use as letras do teclado.'
   write('lastLesson',i);write('last',{lesson:i})
   paint('Comece pelo exemplo ou toque a primeira nota.')
 }
 function paint(msg){
   const s=step(),show=mode!=='solo'
   const label=n=>note(n.m)+(n.finger?' · '+n.finger:'')
   if(s){
     const min=Math.min(...s.notes.map(n=>n.m))
     oct(Math.max(2,Math.min(6,Math.floor(min/12)-1)),s.notes.map(n=>n.m),show)
   }
   $('cue').textContent=!s?'Concluído':!show?'Sua vez':i===11?'Bata o pulso':s.notes.map(label).join(' + ')
   $('stepCount').textContent=cursor+' / '+steps.length
   $('lessonFill').value=cursor/steps.length
   $('lessonStaff').innerHTML=staff(p,s?.t??0,0,{grand:i===8||i===5,bass:i===10||i===4,selected:s?.t,hideNames:!show})
   $('lessonStaff').querySelectorAll('[data-note]').forEach(el=>el.onclick=()=>{ignoreMicUntil=audio().currentTime+.85;tone(audio(),p.events[+el.dataset.note].m)})
   if(msg)info(msg)
 }
 function finish(){
   stop()
   const score=Math.round(100*Math.max(0,(steps.length-wrong)/steps.length))
   const rhythm=timing.length?Math.round(timing.reduce((s,v)=>s+Math.abs(v),0)/timing.length):null
   record({name:p.title,id:p.id,skill:lessons[i][0],mode:({guided:'Passo a passo',solo:'Sozinho',timed:'No tempo'})[mode],hand:({both:'Ambas',R:'Direita',L:'Esquerda'})[hand],speed:context(),score,rhythm,wrong,total:steps.length})
   write('checkpoint.'+i,0);paint('Revisão · '+wrong+' erros em '+steps.length+' etapas.'+(rhythm!==null?' Desvio médio '+rhythm+' ms.':'')+' Repita ou tente sozinho.')
   $('cue').textContent=wrong?'Revisar':'Concluído'
 }
 function advance(msg){
   cursor++;pending.clear()
   if(cursor>=steps.length)return finish()
   write('checkpoint.'+i,cursor);paint(msg)
 }
 function input(m,source='key'){
   if(i===null||!step()||mode==='demo')return
   const now=audio().currentTime,s=step()
   const delta=started?Math.round(1000*(now-started-s.t/context())):0
   if(started&&delta< -240){if(now>=started){wrong++;info('Nota extra · '+(-delta)+' ms antes')}return}
   if(i!==11&&!s.notes.some(n=>n.m===m)){wrong++;info('Você tocou '+note(m)+'. Confira a posição na pauta.');return}
   if(source==='midi'&&now-lastHit>.18)pending.clear()
   if(!pending.size)lastHit=now
   if(source!=='mic')ignoreMicUntil=now+.7
   pending.add(m)
   if(pending.size<s.notes.length){info('Complete o acorde · '+pending.size+' de '+s.notes.length);return}
   if(started)timing.push(delta)
   advance(started?(Math.abs(delta)<60?'No pulso':Math.abs(delta)+' ms '+(delta<0?'antes':'depois')):'Certo · '+note(m))
 }
 function run(kind){
   stop();mode=kind;wrong=cursor=0;timing=[]
   if(kind==='guided'||kind==='solo'){paint('Sua vez');return}
   const ac=audio(),speed=context(),demo=kind==='demo'
   started=ac.currentTime+.08+(demo?0:4/speed)
   if(!demo)for(let b=-4;b<=steps.at(-1).t;b++)sources.push(tone(ac,b%4===0?86:81,started+b/speed,.08,.12))
   else for(const s of steps)for(const n of s.notes)sources.push(tone(ac,n.m,started+s.t/speed,(n.b-n.a)/speed))
   paint(demo?'Ouça e acompanhe':'Prepare-se · quatro pulsos')
   timer=setInterval(()=>{
     const t=(ac.currentTime-started)*speed
     if(t<0){info('Entrada · '+Math.ceil(-t));return}
     if(demo){
       const next=steps.findLastIndex(s=>s.t<=t)
       if(next!==cursor&&next>=0){cursor=next;paint()}
       if(t>=steps.at(-1).notes[0].b){ignoreMicUntil=ac.currentTime+.4;run('guided')}
     }else if(step()&&(t-step().t)/speed>.26){wrong++;advance('Sem entrada no pulso · etapa pulada.')}
   },25)
 }
 hooks.key=input
 hooks.pitch=m=>{
   if(i===null||$('piano').hidden||mode==='demo'||audio().currentTime<ignoreMicUntil)return
   const v=m===null?null:Math.round(m)
   if(v!==sung){sung=v;repeats=0}
   if(v!==null&&++repeats===(i===14?40:4))input(v,'mic')
 }
 for(const id of ['guided','solo','timed','demo'])$(id).onclick=()=>run(id)
 $('example').onclick=()=>{ignoreMicUntil=audio().currentTime+.85;if(step())for(const n of step().notes)tone(audio(),n.m)}
 $('lessonMic').onclick=()=>$('mic').click()
 $('tapBeat').onclick=()=>input(60)
 $('lessonStudio').onclick=()=>openScore(p)
 $('lesson').querySelector('.controls').setAttribute('aria-label','Controles da aula · deslize para ver mais')
 $('hand').onchange=()=>{hand=$('hand').value;setup(i)}
 $('lessonSpeed').onchange=()=>run('guided')
 $('againBar').onclick=()=>{stop();mode='guided';const a=Math.floor((step()||steps.at(-1)).t/4)*4;cursor=steps.findIndex(s=>s.t>=a);paint('Retome no início do compasso.')}

 function midi({data}){
   if($('piano').hidden||document.querySelector('dialog[open]'))return
   const [cmd,m,v]=data,op=cmd&240,ch=(cmd&15)+1,id='midi'+ch+'.'+m
   if(+$('channel').value&&+$('channel').value!==ch)return
   if(op===144&&v){
     if(sustained.delete(id))release(id)
     press(m,id,v/127)
   }else if(op===128||op===144){if(pedal)sustained.add(id);else release(id)}
   else if(op===176&&m===64){
     pedal=v>=64
     if(!pedal){for(const id of sustained)release(id);sustained.clear()}
   }
 }
 function select(){
   releaseAll();pedal=false;sustained.clear()
   if(device)device.onmidimessage=null
   device=access.inputs.get($('midi').value)
   if(device)device.onmidimessage=midi
 }
 function update(){
   const options=[...access.inputs.values()]
   $('midi').replaceChildren(...options.map(d=>new Option(d.name,d.id)))
   $('midiStatus').textContent=options.length?'Entrada conectada · acorde em até 180 ms':'Nenhuma entrada encontrada'
   if(access.inputs.has(device?.id))$('midi').value=device.id
   select()
 }
 $('channel').onchange=()=>{releaseAll();pedal=false;sustained.clear()}
 $('midi').onchange=select
 $('connectMidi').onclick=async()=>{
   try{access=await navigator.requestMIDIAccess();access.onstatechange=update;update()}
   catch{$('midiStatus').textContent='MIDI indisponível ou sem permissão. Use as teclas virtuais.'}
 }
 $('channel').append(...Array.from({length:16},(_,i)=>new Option('Canal '+(i+1),i+1)))
 return {setup,close,input,current:()=>i}
}
