const $=id=>document.getElementById(id), make=(tag,txt)=>{const n=document.createElement(tag);if(txt)n.textContent=txt;return n};
const imageExt=new Set('png jpg jpeg webp avif gif svg bmp ico apng'.split(' '));
const norm=s=>s.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
let data,byId=new Map(),type='2D',limit=72,cleanup=()=>{},epoch=0,loading=false;
const tabs=['2D','3D','Animados','Em código','Vídeo','Áudio','Projetos','Tudo'];
function procURL(r,poster=false){
 const query=new URLSearchParams({project:r.project,asset:r.adapter});
 if(poster)query.set('poster','1');
 const path=(r.nativeBack?'./proc-backrooms-catalog.html':null)||(r.nativeQuimi?'./quimicraft-native/index.html':null)||(r.project==='BackRooms'&&r.adapter!=='stalker-fallback'?'./proc-backrooms.html':null)||{'simoens-vidrarias':'./simoens-vidrarias/preview.html','animacoes/hotel-alchy':'./proc-hotel.html','animacoes/rpg_raio_atomico':'./proc-raio.html','simoens-xadrez':'./simoens-xadrez/preview.html'}[r.project]||'./procedural.html';
 return path+'?'+query;
}
const modelFormats=new Set(['glb','gltf','fbx','blend']);
function thumbState(el,label,busy=false){
 el.replaceChildren(make('span',label));
 el.classList.toggle('thumb-pending',busy);
 el.setAttribute('aria-busy',String(busy));
 if(!busy)el.title=label;
}
function thumbImage(el,im){
 el.replaceChildren(im);el.classList.remove('thumb-pending');el.setAttribute('aria-busy','false');el.title='';
}
function thumbSrc(el,src){
 const im=make('img');im.alt='';im.onerror=()=>thumbState(el,'Miniatura indisponível');im.src=src;thumbImage(el,im);
}
let posterQueue=Promise.resolve();
const proceduralPosters=new Map();
const posterWorkers={
 QuimiCraft:{page:'./quimicraft-native/index.html',ready:'qc-native-ready',error:'qc-native-error',request:'qc-native-thumbnail'},
 BackRooms:{page:'./proc-backrooms-catalog.html',ready:'br-native-ready',error:'br-native-error',request:'br-native-thumbnail'}
};
let qcPosterFrame,qcPosterReady,qcPosterIdle,posterProject;
function qcPosterWorker(project){
 const config=posterWorkers[project];
 clearTimeout(qcPosterIdle);
 if(qcPosterFrame&&posterProject!==project){qcPosterFrame.remove();qcPosterFrame=null}
 if(!qcPosterFrame){
  posterProject=project;
  const frame=qcPosterFrame=make('iframe');frame.title='Miniaturas de '+project;frame.tabIndex=-1;frame.setAttribute('aria-hidden','true');
  frame.style.cssText='position:fixed;left:-450px;top:0;width:380px;height:228px;visibility:hidden';
  qcPosterReady=new Promise(resolve=>{
   const finish=ready=>{clearTimeout(timer);window.removeEventListener('message',read);if(!ready){frame.remove();qcPosterFrame=null}resolve(ready?frame:null)};
   const read=e=>{
    if(e.origin!==location.origin||e.source!==frame.contentWindow)return;
    if(e.data?.type===config.ready)finish(true);
    if(e.data?.type===config.error)finish(false);
   };
   const timer=setTimeout(()=>finish(false),30000);
   window.addEventListener('message',read);
   frame.src=config.page+'?worker=1';document.body.append(frame);
  });
 }
 return qcPosterReady;
}
async function qcThumbnail(r){
 const frame=await qcPosterWorker(r.project);
 if(!frame)return null;
 return new Promise(resolve=>{
  const finish=src=>{
   clearTimeout(timer);window.removeEventListener('message',read);
   qcPosterIdle=setTimeout(()=>{if(qcPosterFrame===frame){frame.remove();qcPosterFrame=null}},12000);
   resolve(src);
  };
  const read=e=>{if(e.origin===location.origin&&e.source===frame.contentWindow&&e.data?.type==='devilsir-procedural-poster'&&e.data.asset===r.adapter)finish(e.data.dataUrl)};
  const timer=setTimeout(()=>finish(null),14000);
  window.addEventListener('message',read);
  frame.contentWindow.postMessage({type:posterWorkers[r.project].request,asset:r.adapter},location.origin);
 });
}
const posterCache=typeof caches==='undefined'?Promise.resolve(null):caches.open('catalogo-procedurais-v2').catch(()=>null);
function proceduralPoster(r,target){
 const run=async()=>{
 const cache=await posterCache;
 const key=new URL(procURL(r,true),location.href);
 const saved=await cache?.match(key.href).then(v=>v?.text()).catch(()=>null);
 if(saved)proceduralPosters.set(r.id,saved);
 if(r.nativeQuimi||r.nativeBack){
  if(!target.isConnected)return;
  const src=proceduralPosters.get(r.id)||await qcThumbnail(r);
  if(typeof src==='string'&&src.startsWith('data:image/')){
   proceduralPosters.set(r.id,src);cache?.put(key.href,new Response(src)).catch(()=>{});
   if(target.isConnected)thumbSrc(target,src);
  }else if(target.isConnected)thumbState(target,'Miniatura indisponível');
  return;
 }
 return new Promise(resolve=>{
  if(!target.isConnected){resolve();return}
  const paint=src=>{if(target.isConnected)thumbSrc(target,src)};
  if(proceduralPosters.has(r.id)){paint(proceduralPosters.get(r.id));resolve();return}
  const frame=make('iframe');frame.title='Gerar miniatura';frame.tabIndex=-1;frame.setAttribute('aria-hidden','true');
  frame.style.cssText='position:fixed;left:-450px;top:0;width:380px;height:228px;visibility:hidden';
  const finish=(error=false)=>{if(error&&target.isConnected)thumbState(target,'Miniatura indisponível');clearTimeout(timer);window.removeEventListener('message',receive);frame.remove();resolve()};
  const receive=e=>{
    if(e.origin!==location.origin||e.source!==frame.contentWindow)return;
    const d=e.data;
    if(d?.type!=='devilsir-procedural-poster'||d.project!==r.project||d.asset!==r.adapter)return;
    if(typeof d.dataUrl==='string'&&d.dataUrl.startsWith('data:image/')){proceduralPosters.set(r.id,d.dataUrl);cache?.put(key.href,new Response(d.dataUrl)).catch(()=>{});paint(d.dataUrl);finish()}else finish(true);
  };
  const timer=setTimeout(()=>finish(true),22000);
  window.addEventListener('message',receive);frame.src=procURL(r,true);document.body.append(frame);
 });};
 posterQueue=posterQueue.then(run,run);
}
let videoQueue=Promise.resolve();
const videoPosters=new Map();
function videoPoster(r,el){
 const paint=src=>{if(el.isConnected)thumbSrc(el,src)};
 const take=()=>new Promise(resolve=>{
   if(!el.isConnected){resolve();return}
   if(videoPosters.has(r.id)){paint(videoPosters.get(r.id));resolve();return}
   const v=make('video');v.muted=true;v.preload='auto';v.playsInline=true;
   const done=(error)=>{if(error&&el.isConnected)thumbState(el,'Miniatura indisponível');clearTimeout(timer);v.onloadeddata=v.onerror=null;v.removeAttribute('src');v.load();resolve()};
   v.onloadeddata=()=>{
     try{
      const c=make('canvas');c.width=240;c.height=144;const ctx=c.getContext('2d'),d=Math.min(240/v.videoWidth,144/v.videoHeight);
      ctx.fillStyle='#24262a';ctx.fillRect(0,0,240,144);ctx.drawImage(v,(240-d*v.videoWidth)/2,(144-d*v.videoHeight)/2,d*v.videoWidth,d*v.videoHeight);
      const src=c.toDataURL('image/webp',.8);videoPosters.set(r.id,src);paint(src);
     }catch{done(true);return}done(false)
   };
   v.onerror=()=>done(true);const timer=setTimeout(()=>done(true),9000);v.src=r.url;
 });
 videoQueue=videoQueue.then(take,take);
}
const screenThumbs=new IntersectionObserver((obs,self)=>{
 for(const entry of obs) if(entry.isIntersecting){
   self.unobserve(entry.target); const el=entry.target, asset=el.asset;
   if(!asset)continue;
   thumbState(el,'Gerando miniatura…',true);
   if(asset.poster){
     const im=make('img');im.alt='';
     im.onload=()=>thumbImage(el,im);
     im.onerror=()=>proceduralPoster(asset,el);
     im.src=asset.poster;continue;
   }
   if(asset.adapter){proceduralPoster(asset,el);continue}
   if(asset.kind==='Vídeo'){videoPoster(asset,el);continue}
   import('./thumbnails.mjs').then(m=>m.thumbnail(asset,()=>{const rect=el.getBoundingClientRect();return el.isConnected&&rect.bottom>=-60&&rect.top<=innerHeight+60})).then(blob=>{
     if(!el.isConnected)return;if(!blob){screenThumbs.observe(el);return}
     const im=make('img');im.alt='';const u=URL.createObjectURL(blob);
     im.onload=()=>URL.revokeObjectURL(u);im.onerror=()=>{URL.revokeObjectURL(u);thumbState(el,'Miniatura indisponível')};im.src=u;thumbImage(el,im);
   }).catch(err=>{if(el.isConnected){thumbState(el,'Miniatura indisponível');el.title=err.message||'Abra para tentar a prévia 3D interativa'}});
 }
},{rootMargin:'60px'});
const hasMotion=r=>Boolean(r.hasMotion||r.clips?.length||r.kind==='Vídeo'||['gif','apng'].includes(r.format));
for(const t of tabs){const b=make('button',t);b.onclick=()=>{type=t;limit=72;render()};$('tabs').append(b)}
function counts(p){
return Object.entries(p.counts).map(([k,v])=>v+' '+k).join(' · ')||'Sem arquivos visuais avulsos';
}
function fillNativeCategories(project){
 const category=$('qc-category'),last=category.dataset.project===project?category.value:'';
 const scoped=data.assets.filter(r=>r.project===project&&(r.nativeQuimi||r.nativeBack));
 const ordered=key=>[...new Set(scoped.map(r=>r[key]).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pt-BR'));
 const groups=ordered('faction');
 const group=make('optgroup');group.label='Facções';group.append(...groups.map(label=>new Option(label,label)));
 category.replaceChildren(new Option('Todas as categorias',''),...ordered('category').map(label=>new Option(label,label)),...(groups.length?[group]:[]));
 category.value=[...category.options].some(o=>o.value===last)?last:'';
 category.dataset.project=project;
}
function render(){
 if(!data)return;
 Array.from($('tabs').children).forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===type)));
 const project=$('project').value, words=norm($('q').value.trim()).split(/\s+/);
 const isProject=type==='Projetos';
 const categorySelect=$('qc-category'),native=['QuimiCraft','BackRooms'].includes(project)&&!isProject&&data.assets.some(r=>r.project===project&&(r.nativeQuimi||r.nativeBack));
 if(categorySelect.dataset.project!==project)fillNativeCategories(project);
 $('qc-category-filter').hidden=!native;
 $('native-category-label').textContent='Categoria · '+(byId.get(project)?.name||'Projeto');
 const category=native?categorySelect.value:'';
 const pool=isProject?data.projects.filter(p=>p.url):data.assets;
 const rows=pool.filter(r=>(!project||project===(isProject?r.id:r.project))&&(!category||category===r.category||category===r.faction)&&(isProject||type==='Tudo'||type===r.kind||(type==='3D'&&r.adapter&&r.kind!=='2D')||(type==='Animados'&&hasMotion(r)))&&words.every(w=>norm([r.name,r.path,r.kind,r.format,r.category,r.faction,r.alias,byId.get(r.project)?.name].join(' ')).includes(w)));
 $('status').textContent=rows.length+' resultado(s) · '+data.projectCount+' projetos lidos · '+data.assets.length+' entradas no catálogo';
 screenThumbs.disconnect();
 const frag=document.createDocumentFragment();
 for(const r of rows.slice(0,limit)){
  const b=make('button');b.className='card';
  const thumb=make('span',isProject?'PROJETO':r.kind==='Em código'?'NO PROJETO':r.format.toUpperCase());thumb.className='thumb';
  if(!r.adapter&&r.kind==='2D'&&imageExt.has(r.format)){
    thumbState(thumb,'Carregando imagem…',true);
    const img=make('img');img.loading='lazy';img.decoding='async';img.alt='';img.className='pending-image';
    img.onload=()=>{img.className='';thumbImage(thumb,img)};
    img.onerror=()=>thumbState(thumb,'Imagem indisponível');
    img.src=r.url;thumb.append(img);
  }
  if(r.adapter||r.kind==='Vídeo'||r.kind==='3D'&&modelFormats.has(r.format)){
    thumbState(thumb,'Aguardando prévia…',true);
    thumb.asset=r;screenThumbs.observe(thumb);
  }
  const label=make('span',r.name);label.className='label';label.append(make('small',isProject?counts(r):[byId.get(r.project)?.name,r.category].filter(Boolean).join(' · ')));
  if(!isProject&&r.credit?.author){const credit=make('span',r.credit.author);credit.className='card-credit';label.append(credit)}
  if(!isProject&&(r.clips?.length||r.hasMotion)){const badge=make('span',r.clips?.length?r.clips.length+' anim.':'Animado');badge.className='clip-count';thumb.after(badge);b.append(badge)}

  b.append(thumb,label);b.onclick=()=>show(r,isProject);frag.append(b);
 }
 $('grid').replaceChildren(frag);
 $('more').hidden=rows.length<=limit;
}
const link=(txt,url,dl=false)=>{const a=make('a',txt);a.className='action';a.href=url;if(dl)a.download='';else{a.target='_blank';a.rel='noopener'}return a};
async function show(r,isProject){
 const token=++epoch;cleanup();cleanup=()=>{};
 $('title').textContent=r.name;
 $('meta').textContent=isProject?counts(r):(r.path+(r.size?' · '+(r.size/1048576).toLocaleString('pt-BR',{maximumFractionDigits:2})+' MB':''));
 const p=$('preview'), a=$('actions');p.replaceChildren();a.replaceChildren();$('detail').showModal();
 if(r.relatedJerry&&data.assets.some(item=>item.adapter==='br-native:entity:jerry'))a.append(link('Ver Jerry animado no poleiro', './proc-backrooms-catalog.html?project=BackRooms&asset=br-native%3Aentity%3Ajerry'));
 if(isProject){
   p.append(make('p',Object.keys(r.signals).join(' · ')||'Sem indícios detectados automaticamente nos arquivos de código.'));
   a.append(link(r.origin?'Abrir cópia local':'Abrir projeto de origem',r.url));if(r.origin)a.append(link('Abrir original',r.origin));
   const b=make('button','Ver os assets deste projeto');b.onclick=()=>{$('detail').close();$('project').value=r.id;type='Tudo';limit=72;render()};a.append(b);return;
 }
 if(r.credit){
   const parts=[r.credit.author,r.credit.license].filter(Boolean);
   if(parts.length)$('meta').append(make('span','Crédito: '+parts.join(' · ')));
   if(r.credit.note)$('meta').append(make('span',r.credit.note));
   try{if(r.credit.source&&new URL(r.credit.source).protocol==='https:')a.append(link('Fonte do asset',r.credit.source))}catch{}
 }
 if(r.adapter||r.kind==='Em código'){
   if(r.nativeQuimi)a.append(link('Catálogo nativo completo','./quimicraft-native/index.html'));
   if(r.adapter){
     const frame=make('iframe');frame.className='proc-frame';frame.title='Prévia de '+r.name;frame.src=procURL(r);p.append(frame);
     const retry=make('button','Recarregar prévia');retry.onclick=()=>{frame.src=procURL(r)+'&retry='+Date.now()};a.append(retry);
   }
   p.append(make('p',r.note));if(r.assetUrl)a.append(link('Baixar original',r.assetUrl,true));const source=byId.get(r.project)?.url||r.url;if(source)a.append(link(byId.get(r.project)?.origin?'Abrir cópia local':'Abrir projeto de origem',source));return;
 }
 a.append(link('Baixar original',r.url,true));
 const cp=make('button','Copiar caminho');cp.onclick=async()=>{try{await navigator.clipboard.writeText(r.path);cp.textContent='Copiado'}catch{cp.textContent=r.path}};a.append(cp);
 const origin=byId.get(r.project)?.url;if(origin)a.append(link('Abrir projeto',origin));
 if(r.note)p.append(make('p',r.note));
 if(r.kind==='2D'&&imageExt.has(r.format)){const im=make('img');im.alt=r.name;im.src=r.url;im.onerror=()=>p.append(make('p','Não consegui pré-visualizar este arquivo.'));p.append(im)}
 else if(['Vídeo','Áudio'].includes(r.kind)){
   const el=make(r.kind==='Vídeo'?'video':'audio');el.controls=true;el.preload='metadata';el.src=r.url;el.onerror=()=>p.append(make('p','Formato não reproduzido neste navegador. Baixe o original.'));p.append(el);
 }
 else if(modelFormats.has(r.format)){
   const div=make('div');p.append(div);
   const hint=make('p',!r.previewModel&&(r.format==='blend'||r.format==='fbx')?'Preparando a prévia no Blender…':'Carregando o modelo…');div.append(hint);
   const controller=new AbortController();cleanup=()=>controller.abort();
   try{
     const m=await import('./viewer.mjs');if(token!==epoch||controller.signal.aborted)return;
     await m.preview(div,r.previewModel||r.url,controller.signal);
   }catch(e){if(token===epoch&&!controller.signal.aborted){div.replaceChildren(make('p','Prévia indisponível: '+e.message));}}
 }else p.append(make('p','Formato inventariado. Abra o arquivo original no editor compatível.'));
}
$('detail').addEventListener('close',()=>{if(document.getElementById('detail').open)return;++epoch;cleanup();cleanup=()=>{};$('preview').replaceChildren();});
$('more').onclick=()=>{limit+=72;render()};$('q').oninput=$('qc-category').onchange=()=>{limit=72;render()};
$('project').onchange=()=>{$('qc-category').value='';if(['QuimiCraft','BackRooms'].includes($('project').value)&&type==='2D')type='3D';limit=72;render()};
let restoreFocus=null, requestedRefresh=false;
const loadingScreen=$('catalog-loading');
const contentAreas=[document.querySelector('header'),document.querySelector('main')];
function setLoadingPercent(value){
 $('loading-meter').value=value;
 $('loading-percent').textContent=value+'%';
}
async function getCatalog(refresh){
 const query=refresh?'?refresh=1':'',signal=AbortSignal.timeout(180000);
 const options={cache:'no-store',signal};
 const res=await fetch('./api/catalogo-progresso'+query,options);
 if(res.status===404){
   const old=await fetch('./api/catalogo'+query,options);
   if(!old.ok)throw Error('Inventário indisponível');
   return old.json();
 }
 if(!res.ok||!res.body)throw Error('Inventário indisponível');
 const reader=res.body.pipeThrough(new TextDecoderStream()).getReader();
 let buffer='',result;
 try{
   for(;;){
     const {done,value}=await reader.read();
     if(done)break;
     buffer+=value;
     const lines=buffer.split('\n');
     buffer=lines.pop();
     for(const line of lines){
       if(!line)continue;
       const event=JSON.parse(line);
       if(event.error)throw Error('Inventário indisponível');
       if(event.catalog){result=event.catalog;continue;}
       if(Number.isInteger(event.done)&&Number.isInteger(event.total)&&event.total>0&&event.done>=0&&event.done<event.total){
         setLoadingPercent(Math.floor(100*event.done/event.total));
         if(event.done===event.total-1)$('loading-note').textContent='Organizando os modelos, as animações e os créditos.';
       }
     }
   }
 }finally{
   reader.releaseLock();
 }
 return result;
}
function revealLoading(mode,refresh=false){
 const busy=mode==='busy';
 loadingScreen.hidden=false;
 loadingScreen.dataset.mode=mode;
 contentAreas.forEach(n=>{n.inert=true});
 contentAreas[1].setAttribute('aria-busy',String(busy));
 $('loading-title').textContent=busy?(refresh?'Atualizando os projetos':'Carregando os projetos'):'Não foi possível carregar os projetos';
 $('loading-note').textContent=busy?(refresh?'Conferindo mudanças nas pastas.':'Lendo as pastas e preparando o catálogo.'):'Confira se o servidor foi aberto pelo iniciador do catálogo e tente novamente.';
 $('loading-progress').hidden=!busy;
 if(busy)setLoadingPercent(0);
 $('loading-actions').hidden=busy;
 $('loading-dismiss').hidden=!data;
 if(!busy)$('loading-retry').focus();
}
function closeLoading(){
 loadingScreen.hidden=true;
 loadingScreen.dataset.mode='ready';
 contentAreas.forEach(n=>{n.inert=false});
 contentAreas[1].setAttribute('aria-busy','false');
 if(restoreFocus?.isConnected)restoreFocus.focus();
 restoreFocus=null;
}
async function load(refresh=false){
 if(loading)return;
 if(loadingScreen.hidden&&document.activeElement!==document.body)restoreFocus=document.activeElement;
 requestedRefresh=refresh;
 loading=true;$('reload').disabled=true;
 $('status').textContent='Lendo as pastas.';
 revealLoading('busy',refresh);
 let ok=false;
 try{
   const next=await getCatalog(refresh);
   if(!Array.isArray(next?.projects)||!Array.isArray(next.assets))throw Error();
   data=next;
   data.projects.sort((a,b)=>a.name.localeCompare(b.name,'pt-BR'));
   byId=new Map(data.projects.map(p=>[p.id,p]));
   const preferred=r=>/\/(assets|models|imagens|sprites|art|video)\//i.test(r.path)?0:1;
   data.assets.sort((a,b)=>preferred(a)-preferred(b)||a.name.localeCompare(b.name,'pt-BR'));
   const project=$('project'), previous=project.value;
   project.replaceChildren(new Option('Todos os projetos',''),...data.projects.map(p=>new Option(p.name,p.id)));
   project.value=byId.has(previous)?previous:'';
   fillNativeCategories(project.value);
   render();
   setLoadingPercent(100);
   ok=true;
   if(!document.hidden)await new Promise(resolve=>setTimeout(resolve,120));
 }catch{
   const hint='Não consegui atualizar o inventário.';
   if(data)render();
   $('status').textContent=(data?$('status').textContent+' · ':'')+hint;
   revealLoading('error');
 }finally{
   loading=false;$('reload').disabled=false;
   if(ok)closeLoading();
 }
}
$('reload').onclick=()=>load(true);
$('loading-retry').onclick=()=>load(requestedRefresh);
$('loading-dismiss').onclick=closeLoading;
load();