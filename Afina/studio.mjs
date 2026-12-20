import {note} from './dsp.mjs'
import {clean,summarize,formatText,validate} from './music.mjs'
import {lessons,lessonMap,tutor,tone} from './lessons.mjs'
import {staff,setupViews} from './views.mjs'
const $=id=>document.getElementById(id)
function el(tag,msg='',cl=''){
 const e=document.createElement(tag);e.textContent=msg;e.className=cl;return e
}
function button(msg,action,cl=''){
 const b=el('button',msg,cl);b.onclick=action;return b
}
function download(data,name){
 const link=document.createElement('a');link.href=URL.createObjectURL(data instanceof Blob?data:new Blob([data]))
 link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),20000)
}
const pages=['home','learn','sing','catalog','history','piano']
const fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
export function start(api){
 const {audio,read,write,storage,state,hooks,slots,pause,play,micOff,loadTrack,choose,draw,jump,loopAt,releaseAll,tolerance}=api
 const views=setupViews(api)
 let list=[],resumeTime=0,capture,currentPage,activeRecord=false
 const records=()=>read('attempts',[])
 const record=r=>write('attempts',[{...r,date:Date.now()},...records()].slice(0,250))
 function openScore(p){openItem({map:p,id:p.id,kind:'score',name:p.title})}
 const teacher=tutor({...api,record,openScore,staff})
 const demo={id:'demo',name:'Manhã de sol',kind:'demo',artist:'Afina',category:'Original'}
 const key=item=>item.local?'local.'+item.id:item.id
 function openItem(item,pos=0){
   resumeTime=pos;route('sing',false)
   if(!item.from&&!item.to&&state().songMap?.id===key(item)&&!item.replace){jump(pos||state().position);return}
   loadTrack(item)
 }
 function lesson(id,resume=false){
   micOff()
   route('piano',false)
   $('practiceFeedback').append($('feedback'));$('piano').querySelector('.title').hidden=true
   teacher.setup(id,resume)
 }
 function classic(){
   route('piano',false);$('lesson').hidden=true;$('classic').hidden=false
   $('piano').querySelector('.title').hidden=false;$('exercise').parentElement.hidden=false
   $('classic').querySelector('.bottom').prepend($('feedback'));$('reset').click()
   write('last',{classic:true})
 }
 function route(page,auto=true){
   if(!pages.includes(page))page='home'
   if(currentPage!==page){
     pause();micOff();teacher.close();releaseAll();capture?.stopAudio()
   }
   currentPage=page
   for(const s of pages)$(s).hidden=page!==s
   for(const b of document.querySelectorAll('nav [data-page]'))b.setAttribute('aria-pressed',b.dataset.page===page||page==='piano'&&b.dataset.page==='learn')
   history.replaceState(null,'','#'+page);window.scrollTo(0,0)
   if(page==='home')home()
   if(page==='learn')courses()
   if(page==='catalog')catalog()
   if(page==='history')progress()
   if(page==='sing'){
      if(auto&&!state().songMap)loadTrack(demo)
      else {draw();views.render()}
   }
 }
 for(const b of document.querySelectorAll('[data-page],[data-go],[data-page-link]'))b.onclick=()=>route(b.dataset.page||b.dataset.go||b.dataset.pageLink)
 $('pianoTab').onclick=classic
 $('first').onclick=()=>lesson(0)
 $('vocal').onclick=()=>route('sing')
 $('importHome').onclick=$('importLibrary').onclick=()=>choose(null)
 hooks.beforeImport=()=>route('sing',false)
 $('cover').innerHTML=staff(lessonMap(0),0,0,{hideCursor:true})
 $('preview').onclick=()=>{const ac=audio();lessonMap(0).events.forEach(n=>tone(ac,n.m,ac.currentTime+n.a*.38,.45))}
 async function resume(){
   const last=read('last',{})
   if(last.classic)return classic()
   if(last.lesson!==undefined)return lesson(last.lesson,true)
   if(!last.id)return lesson(0)
   const found=(await inventory()).find(x=>key(x)===last.id)
   if(found&&!found.missing)openItem(found,last.position)
   else route('catalog')
 }
 $('resume').onclick=$('continue').onclick=resume
 function home(){
   const last=read('last',{})
   $('lastTitle').textContent=last.name?last.name+' · '+fmt(last.position||0):last.lesson!==undefined?lessons[last.lesson][1]:'Comece com cinco notas no piano.'
   const area=$('recent');area.replaceChildren()
   for(const i of [...new Set([read('lastLesson',0),9,14,8])].slice(0,3)){
     const [track,title]=lessons[i]
     const card=el('div','','card')
     card.append(el('small',track+' · '+(read('checkpoint.'+i,0)?'Em andamento':'Prática')),el('h3',title),button('Praticar',()=>lesson(i,true)))
     area.append(card)
   }
 }
 function courses(){
   const area=$('courses');area.replaceChildren()
   for(const type of ['Piano','Canto','Leitura']){
     const grid=el('div','','cards');let previous=''
     area.append(el('h2',type==='Leitura'?'Leitura e teoria':type,'section'),grid)
     lessons.forEach(([track,title,desc],i)=>{
       if(type!==track)return
       const card=el('article','','card'),done=records().find(r=>r.id==='aula'+i)
       card.append(el('small',(grid.children.length<3?'Inicial':'Prática')+' · '+(done?'Revisão':'Aula '+(grid.children.length+1))),el('h3',title),el('p',desc),
        el('small',previous?'Antes · '+previous:'Sem pré-requisitos'),button(read('checkpoint.'+i,0)?'Continuar':'Começar',()=>lesson(i,true)))
       previous=title;grid.append(card)
     })
   }
 }
 function progress(){
   const area=$('attempts');area.replaceChildren()
   const rows=records()
   if(!rows.length)area.append(el('p','Complete uma aula ou cante no Estúdio para registrar uma tentativa.','panel'))
   for(const r of rows){
     const box=el('article','','panel')
     const details=r.skill==='Voz'?'Cobertura '+r.coverage+'% · afinação das amostras '+(r.accuracy??'—')+'% · desvio '+(r.dev??'—')+' ¢ · duração avaliada '+r.seconds+' s':
      r.wrong+' erros · '+r.total+' etapas · desvio de ritmo '+(r.rhythm??'—')+' ms'
     box.append(el('small',new Date(r.date).toLocaleString('pt-BR')+' · '+r.skill),el('h3',r.name+' · '+(r.score??'—')+'%'),
       el('p',[r.mode,r.hand,r.speed+'×',r.section].filter(Boolean).join(' · ')),el('p',details))
     if(r.id.startsWith('aula')&&r.skill!=='Voz')box.append(button('Rever aula',()=>lesson(+r.id.slice(4))))
     else box.append(button('Praticar trecho',async()=>{const found=(await inventory()).find(x=>key(x)===r.id)
       if(found){openItem(found,r.a);if(state().songMap?.id===r.id)loopAt(r.a,r.b);else pendingLoop=r}
       else route('catalog')}))
     area.append(box)
   }
 }
 async function inventory(){
   let saved=[],local=[]
   try{saved=await storage('getAll')}catch{$('libraryNote').textContent='Armazenamento do navegador indisponível.'}
   if(['127.0.0.1','localhost'].includes(location.hostname))try{
     const response=await fetch('./tracks.json',{redirect:'error'});if(response.ok)local=await response.json()
   }catch{}
   const items=[demo,...slots.map(s=>({...s,kind:'mix',category:'Local',local:true,missing:!local.includes(s.id)})),
    ...saved.map(s=>({...s,category:s.map?'Projeto':'Importação'})),
    ...lessons.map(([type,name],i)=>({name,id:'aula'+i,kind:'score',map:lessonMap(i),category:'Lição',tag:type,lesson:i}))]
   return items.map(item=>{
     const id=key(item),meta=read('meta.'+id,{}),info=read('info.'+id,null)
     const status=item.missing?'Arquivo indisponível':read('edit.'+id,null)?'Revisado':item.map||item===demo?'Composição original':info?'Resultado estimado':'Ainda não analisado'
     return {...item,...meta,info,status,ext:item.local&&!item.missing?'mp4':item.file?.name.split('.').pop().toLowerCase()||(item.missing?'—':item.localRef?'mp4':'Notas')}
   })
 }
 async function catalog(){
   list=await inventory()
   const prev=$('filetype').value
   $('filetype').replaceChildren(new Option('Todos os formatos',''),...[...new Set(list.map(x=>x.ext))].map(s=>new Option(s,s)))
   $('filetype').value=prev;filter()
 }
 function filter(){
   const area=$('shelves');area.replaceChildren()
   const match=x=>[x.name,x.artist,x.tag].join(' ').toLowerCase().includes($('search').value.toLowerCase())
   for(const x of list){
     if(!match(x)||['category','status','filetype'].some(k=>$(k).value&&$(k).value!==x[k==='filetype'?'ext':k]))continue
     const card=el('article','','card'),id=key(x),info=x.info
     const row=el('div','','controls'),r=records().find(r=>r.id===id)
     card.append(el('small',x.category+' · '+x.status),el('h3',x.name),el('p',[x.artist,x.tag].filter(Boolean).join(' · ')),
       el('small',[x.missing?'':x.ext,x.key||x.map?.key,info?fmt(info.duration):'',info?.range,r?'Última tentativa '+r.score+'%':''].filter(Boolean).join(' · ')))
     row.append(button(x.missing?'Importar':'Praticar',()=>x.missing?choose({name:x.name,id:x.id,artist:x.artist}):x.lesson!==undefined?lesson(x.lesson,true):openItem(x),'primary'))
     if(!x.missing){
       row.append(button('Dados',()=>metadata(x)))
       if(x.file||x.local||x.localRef)row.append(button('Trecho',()=>{
         const from=prompt('Início em segundos (do original)',String(x.from||0))
         if(from===null)return
         const to=prompt('Fim em segundos (do original)',String(x.to||(+from+30)))
         if(to===null)return
         if(!Number.isFinite(+from)||!Number.isFinite(+to)||+from<0||+to<=+from||+to>360){$('libraryNote').textContent='Confira os limites do trecho.';return}
         const clip={id:crypto.randomUUID(),name:x.name+' · '+from+'–'+to+' s',kind:x.kind,from:+from,to:+to,file:x.file,back:x.back,localRef:x.local?x.id:x.localRef}
         route('sing',false);loadTrack(clip,true)
       }))
       if(x.lesson!==undefined)row.append(button('Estúdio',()=>openScore(x.map)))
       if(x.category==='Importação'||x.category==='Projeto'){
         if(x.file)row.append(button('Trocar arquivo',()=>{if(confirm('Trocar a cópia importada? O arquivo original será preservado.'))choose({id:x.id,name:x.name,artist:x.artist,replace:true})}))
         row.append(button('Remover',async()=>{if(confirm('Remover apenas esta cópia da biblioteca?')){await storage('delete',id);catalog()}}))
       }
       row.append(button('Duplicar',async()=>{
         try{
           const uuid=crypto.randomUUID(),map=x.map?{...x.map,id:uuid}:null
           const copy={id:uuid,name:x.name+' · cópia',artist:x.artist,kind:x.kind,map,file:x.file,back:x.back,from:x.from,to:x.to,localRef:x.local?x.id:x.localRef}
           await storage('put',copy)
           const edit=read('edit.'+id,null);if(edit)write('edit.'+uuid,{...edit,id:uuid})
           catalog()
         }catch{$('libraryNote').textContent='Sem espaço para duplicar. Remova uma cópia dispensável.'}
       }))
     }
     card.append(row);area.append(card)
   }
   if(!area.children.length)area.append(el('p','Nenhum exercício com estes filtros.'))
 }
 function metadata(x){
   const fields={Name:'name',Artist:'artist',Tag:'tag',Key:'key'}
   for(const [id,k] of Object.entries(fields))$('meta'+id).value=x[k]||''
   $('metaForm').onsubmit=e=>{
     e.preventDefault();write('meta.'+key(x),Object.fromEntries(Object.entries(fields).map(([id,k])=>[k,$('meta'+id).value])))
     $('meta').close();catalog()
   }
   $('meta').showModal()
 }
 for(const id of ['search','category','filetype','status'])$(id).oninput=filter
 let pendingLoop
 function remember(){
   const s=state()
   if(currentPage==='sing'&&s.songMap)write('last',{id:s.songMap.id,name:s.name,position:s.position})
 }
 hooks.loaded=changing=>{
   const s=state(),ms=s.notes.map(n=>n.m)
   write('info.'+s.songMap.id,{duration:s.duration,range:ms.length?note(Math.min(...ms))+' – '+note(Math.max(...ms)):''})
   if(!changing&&resumeTime){jump(Math.min(resumeTime,s.duration));resumeTime=0}
   if(pendingLoop){loopAt(pendingLoop.a,pendingLoop.b);pendingLoop=null}
   views.loaded(changing);remember()
   if(!changing)$('report').replaceChildren()
   if(!capture)import('./capture.mjs').then(m=>{capture??=m.recorder({...api,download});capture.list()})
   else capture.list()
 }
 hooks.time=t=>{views.render()}
 hooks.start=()=>capture?.stopAudio()
 hooks.stop=()=>{
   remember();capture?.finish()
   const {vocalNotes:notes,samples,firstTime,position,songMap,name,speed,shift}=state()
   if(!samples.length||position<=firstTime)return
   const {coverage,accuracy,rows}=summarize(notes,samples,firstTime,position,speed,tolerance())
   const sorted=rows.filter(r=>r.total>=2).sort((a,b)=>Math.abs(b.cents)-Math.abs(a.cents))
   const score=Math.round((accuracy||0)*coverage/100)
   const section=fmt(firstTime)+'–'+fmt(position)+' · '+shift+' st · ±'+tolerance()+' ¢'
   record({id:songMap.id,name,skill:'Voz',mode:$('practiceMode').selectedOptions[0].textContent,section,speed,a:firstTime,b:position,score,accuracy,coverage,
     seconds:rows.reduce((t,n)=>t+n.covered,0).toFixed(2),dev:Math.round(samples.reduce((v,s)=>v+Math.abs(s.cents),0)/samples.length)})
   const area=$('report')
   area.replaceChildren(el('h3','Prática · '+score+'%'),el('p','Cobertura '+coverage+'% · acertos nas amostras válidas '+accuracy+'%. Entradas estimadas pelo primeiro sinal estável.'))
   for(const n of sorted.slice(0,4)){
      const box=el('div','','controls')
      box.append(el('p',fmt(n.a)+' · '+note(n.m+shift)+' · '+(Math.abs(Math.abs(n.cents)-1200)<65?'oitava diferente · ':'')+n.cents+' ¢ · variação '+n.sd+' ¢ · '+(n.onset===null?'ataque incerto':Math.abs(n.onset)+' ms '+(n.onset<0?'antes':'depois'))+' · voz '+n.covered.toFixed(2)+' / '+n.len.toFixed(2)+' s'),
       button('Praticar este trecho',()=>loopAt(Math.max(0,n.a-.35),n.b+.35)))
      area.append(box)
   }
 }
 hooks.micStop=()=>{capture?.finish();$('lessonMic').textContent='Microfone · uma nota'}
 hooks.micOn=()=>{$('lessonMic').textContent='Desligar microfone'}
 $('record').onclick=async()=>{
   try{
     if(!capture)capture=(await import('./capture.mjs')).recorder({...api,download})
     await capture.toggle()
   }catch(e){$('recordState').textContent=e.message}
 }
 $('projectOpen').onclick=()=>$('projectFile').click()
 $('projectFile').onchange=async e=>{
    const f=e.target.files[0];if(!f)return
    try{
      if(f.size>2000000)throw Error('Limite de 2 MB por projeto.')
      const p=validate(/\.mid(i)?$/i.test(f.name)?(await import('./formats.mjs')).parseMidi(new Uint8Array(await f.arrayBuffer())):JSON.parse(await f.text()))
      p.id=crypto.randomUUID()
      const item={id:p.id,name:p.title,map:p,kind:'score'}
      await storage('put',item);openScore(p)
    }catch(e){$('libraryNote').textContent='Arquivo inválido ou indisponível. '+e.message}
    finally{$('projectFile').value=''}
 }
 $('importText').onchange=async e=>{const f=e.target.files[0];if(f&&f.size<80000)$('words').value=await f.text();else $('editMsg').textContent='Use texto de até 80 kB.'}
 for(const id of ['export','exportMidi','exportText','exportXML'])$(id).onclick=async()=>{
   try{
     const {songMap:p,notes,name}=state(),q={...p,title:name,events:clean(notes)}
     if(id==='exportText'){if(!q.lyrics.length)throw Error('Adicione a letra primeiro.');return download(formatText(q),'afina.txt')}
     validate(q)
     if(id==='export')return download(JSON.stringify(q,null,2),'afina.json')
     if(!q.tempo.length)throw Error('Confirme a grade no editor antes de exportar.')
     const formats=await import('./formats.mjs')
     if(id==='exportMidi')download(formats.midi(q),'afina.mid')
     else download(formats.xml(q),'afina.musicxml')
   }catch(e){$('message').textContent=e.message}
 }
 $('namesOn').onchange=()=>$('keyboard').classList.toggle('noNames',!$('namesOn').checked)
 addEventListener('pagehide',remember)
 const page=location.hash.slice(1)
 if(page==='piano'&&read('last',{}).lesson!==undefined)lesson(read('lastLesson',0),true)
 else if(page==='piano')classic()
 else route(page||'home')
}
