const $=id=>document.getElementById(id)
const temporary=new Map()
function store(op,value){
 return new Promise((resolve,reject)=>{
  const r=indexedDB.open('afina-takes',1)
  r.onupgradeneeded=()=>r.result.createObjectStore('takes',{keyPath:'id'})
  r.onerror=()=>reject(r.error)
  r.onsuccess=()=>{
   const db=r.result,tx=db.transaction('takes',op==='getAll'?'readonly':'readwrite')
   const res=tx.objectStore('takes')[op](value)
   tx.oncomplete=()=>{resolve(res.result);db.close()}
   tx.onabort=()=>{reject(tx.error);db.close()}
  }
 })
}
export function recorder({audio,state,play,pause,micOff,loopAt,download}){
 let rec,nodes=[],timer
 const status=t=>$('recordState').textContent=t
 function finish(){
   if(!rec||rec.state==='inactive')return
   clearTimeout(timer);rec.end=state().position;rec.stop();rec=null
   $('record').setAttribute('aria-pressed','false');$('record').textContent='● Gravar tentativa'
   status('Finalizando…')
 }
 async function toggle(){
   if(rec){finish();return}
   if(!window.MediaRecorder)throw Error('Gravação indisponível neste navegador.')
   const {stream,songMap,shift,speed,playing}=state()
   if(!stream)throw Error('Ative o microfone antes de gravar.')
   if(!songMap)return
   stopAudio()
   if(!playing)play()
   const s=state(),a=s.position,lead=Math.max(0,s.startTime-audio().currentTime)
   const parts=[],r=rec=new MediaRecorder(stream),id=crypto.randomUUID()
   r.ondataavailable=e=>{if(e.data.size)parts.push(e.data)}
   r.onstop=async()=>{
     const blob=new Blob(parts,{type:r.mimeType||'audio/webm'})
     if(!blob.size){status('Nenhum áudio foi capturado.');return}
     const item={id,key:songMap.id,shift,speed,a,lead,blob,date:Date.now(),end:r.end}
     temporary.set(id,item)
     status('Tentativa temporária. Salve antes de sair.');await list()
   }
   r.start(1000);$('record').setAttribute('aria-pressed','true');$('record').textContent='■ Parar gravação'
   status('● Gravando voz seca · até 6 min. Pausa, busca ou volta encerram esta tentativa.')
   timer=setTimeout(finish,360000)
 }
 function stopAudio(){
   for(const n of nodes){try{n.stop()}catch{};n.disconnect()}
   nodes=[]
 }
 async function listen(x,mix){
   pause();micOff();stopAudio()
   const ac=audio(),dry=await ac.decodeAudioData(await x.blob.arrayBuffer())
   const s=state(),sources=[]
   if(mix&&(!s.buffers.base||s.shift!==x.shift||s.speed!==x.speed))throw Error('Para a mixagem, use a mesma base, velocidade e tom da tentativa.')
   function prepare(buffer){
     const n=ac.createBufferSource(),g=ac.createGain()
     n.buffer=buffer;n.connect(g).connect(ac.destination)
     nodes.push(n);sources.push(g);return n
   }
   const voice=prepare(dry)
   let back
   if(mix){
     const buf=ac.createBuffer(1,s.buffers.base.length,22050)
     buf.copyToChannel(s.buffers.base,0)
     back=prepare(buf);back.playbackRate.value=x.speed
   }
   const balance=()=>{
     const v=+$('balance').value/100
     sources[0].gain.value=mix?1-v:1
     if(mix)sources[1].gain.value=v
   }
   $('balance').oninput=balance;balance()
   const t=ac.currentTime+.05
   voice.start(t)
   if(back)back.start(t+x.lead,x.a,Math.max(.01,dry.duration-x.lead)*x.speed)
   status(mix?'Reproduzindo voz e base':'Reproduzindo voz seca')
   voice.onended=()=>{if(nodes.includes(voice))status('Reprodução concluída')}
 }
 async function list(){
   const box=$('takeList');let saved=[]
   try{saved=await store('getAll')}catch{status('Armazenamento indisponível. Exporte a tentativa temporária.')}
   const items=[...temporary.values(),...saved].filter(x=>x.key===state().songMap?.id).sort((a,b)=>b.date-a.date)
   box.replaceChildren()
   for(const x of items){
     const row=document.createElement('div');row.className='controls'
     row.textContent=new Date(x.date).toLocaleString('pt-BR')+' · '+x.a.toFixed(2)+' s · '+x.shift+' st · '+x.speed+'×'
     const button=(msg,fn)=>{
       const b=document.createElement('button');b.textContent=msg
       b.onclick=async()=>{try{await fn()}catch(e){status(e.name==='QuotaExceededError'?'Sem espaço. Exporte ou remova tentativas.':e.message)}}
       row.append(b)
     }
     button('Voz seca',()=>listen(x,false));button('Com base',()=>listen(x,true));button('Parar',stopAudio)
     button('Referência',()=>{stopAudio();pause();loopAt(x.a,x.end||x.a+4);play()})
     if(temporary.has(x.id))button('Salvar',async()=>{await store('put',x);temporary.delete(x.id);status('Salva neste navegador.');list()})
     button('Exportar voz',()=>download(x.blob,'voz-'+x.date+(x.blob.type.includes('ogg')?'.ogg':x.blob.type.includes('mp4')?'.m4a':'.webm')))
     button('Remover',async()=>{if(confirm('Remover esta tentativa?')){stopAudio();if(!temporary.delete(x.id))await store('delete',x.id);list()}})
     box.append(row)
   }
 }
 return {list,toggle,stopAudio,finish}
}
