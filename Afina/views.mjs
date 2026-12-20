import {note,clamp} from './dsp.mjs'
import {barSize,beats,seconds,labels,chord,parseText,formatText,clean} from './music.mjs'
import {tone} from './lessons.mjs'
const $=id=>document.getElementById(id)
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const degree=m=>Math.floor(m/12)*7+[0,0,1,1,2,3,3,4,4,5,5,6][m%12]
const line=(x,y,x2,y2,attrs='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+x2+'" y2="'+y2+'" stroke="currentColor" '+attrs+'/>'
const txt=(x,y,t,size=13)=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="currentColor">'+esc(t)+'</text>'
const clef=(bass,y)=>bass?
 '<path d="M17 '+(y+14)+'c-6-14 22-18 19 0q-1 14-22 28q29-12 26-31c-3-19-37-11-23 3" fill="currentColor"/><circle cx="18" cy="'+(y+12)+'" r="4"/><circle cx="44" cy="'+(y+5)+'" r="2"/><circle cx="44" cy="'+(y+15)+'" r="2"/>':
 '<path d="M29 '+(y+38)+'c-17-8 3-26 11-11s-20 23-25 5C9 16 40 8 31 -15C10 -4 42 60 26 58q-10 0-7-8" stroke="currentColor" fill="none" stroke-width="3"/><circle cx="20" cy="'+(y+50)+'" r="3"/>'
export function staff(p,t=0,shift=0,opt={}){
 if(!p.tempo.length)return '<p>Tempo livre. Use o roll ou indique o andamento e confirme a grade no editor.</p>'
 const size=barSize(p),cur=beats(t,p.tempo),bar=opt.bar??Math.floor(cur/size)
 const start=bar*size,limit=start+size,unit=300/size,x=b=>94+(b-start)*unit
 const rows=opt.grand?[false,true]:[!!opt.bass]
 let svg='<svg aria-label="Compasso '+(bar+1)+'" viewBox="0 0 410 '+(rows.length*126+12)+'" xmlns="http://www.w3.org/2000/svg">'
 for(const [j,bass] of rows.entries()){
  const top=44+j*126,base=bass?43:64
  for(let k=0;k<5;k++)svg+=line(12,top+k*10,400,top+k*10,'opacity=".5"')
  svg+=clef(bass,top)+txt(55,top+17,p.meter[0],18)+txt(55,top+36,p.meter[1],18)+line(400,top,400,top+40,'stroke-width="2"')
  if(!j)svg+=txt(57,14,'c. '+(bar+1)+'  ·  '+(shift?'transp. '+shift+' st':p.key||'grade estimada'),11)
  let last=start
  function rest(a,b){
    if(b-a<.45)return
    const cx=x(a)+9
    if(b-a>=1.95)svg+='<rect x="'+cx+'" y="'+(top+(b-a>3.9?10:16))+'" width="12" height="5" fill="currentColor"/>'
    else svg+='<path d="M'+cx+' '+(top+5)+'l6 9 -7 8 6 5q-12-5-5 8" stroke="currentColor" fill="none" stroke-width="3"/>'
  }
  p.events.forEach((n,i)=>{
    if(opt.grand&&(n.hand?n.hand==='L':n.m<60)!==bass)return
    const a=beats(n.a,p.tempo),b=beats(n.b,p.tempo)
    if(a>=limit-.0001||b<=start+.0001)return
    const u=Math.max(a,start),len=Math.min(limit,b)-u
    rest(last,u);last=Math.max(last,b)
    const m=n.m+shift,dy=degree(m)-degree(base),y=top+40-5*dy,cx=x(u)+8
    const selected=opt.selected===n.a||(!opt.hideCursor&&n.a<=t&&t<n.b)
    svg+='<g tabindex="0" role="button" aria-label="Ouvir '+note(m)+'" data-note="'+i+'" style="cursor:pointer;color:'+(selected?'#b64820':bass?'#285996':'#16493f')+'">'
    for(let k=dy<0?-2:10;dy<0?k>=dy:k<=dy;k+=dy<0?-2:2)svg+=line(cx-10,top+40-5*k,cx+10,top+40-5*k)
    if(labels[m%12]?.includes('#'))svg+=txt(cx-17,y+5,'♯',15)
    svg+='<ellipse cx="'+cx+'" cy="'+y+'" rx="6.4" ry="4.2" transform="rotate(-20 '+cx+' '+y+')" stroke="currentColor" stroke-width="1.8" fill="'+(len>=1.85?'white':'currentColor')+'"/>'
    const dir=dy>=4?-1:1,sx=cx+6*dir
    if(len<3.85)svg+=line(sx,y,sx,y-dir*28,'stroke-width="1.5"')
    if(len<.72)svg+=line(sx,y-dir*28,sx+8,y-dir*18,'stroke-width="3"')
    if(len>=1.4&&len<1.7)svg+=txt(cx+8,y,'•')
    if(a<start||b>limit)svg+='<path d="M'+(a<start?82:cx)+' '+(y+8)+' Q'+(a<start?91:(400+cx)/2)+' '+(y+21)+' '+(a<start?cx:400)+' '+(y+8)+'" fill="none" stroke="currentColor"/>'
    if(!opt.hideNames)svg+=txt(cx-8,top+69,note(m),11)
    if(n.finger&&opt.fingers!==false)svg+=txt(cx-3,top-13,n.finger,12)
    svg+='</g>'
  })
  rest(last,limit)
 }
 if(!opt.hideCursor&&cur>=start&&cur<limit)svg+=line(x(cur),24,x(cur),rows.length*126-15,'stroke="#b64820" stroke-width="2" stroke-dasharray="4 3"')
 return svg.replaceAll('stroke="currentColor" stroke="#b64820"','stroke="#b64820"')+'</svg>'
}
export function setupViews({state,audio,jump,loopAt,pause,apply,write,read,draw}){
 let view='roll',selected=0,bar=0,last='',symbol='C',alt=0,undo=[],redo=[],focusChord=false
 const p=()=>state().songMap
 const item=()=>p()?.events[selected]
 function refresh(){
   const n=item()
   $('startNote').value=n?.a.toFixed(3)||0;$('endNote').value=n?.b.toFixed(3)||.5
   $('midiNote').value=n?.m??60;$('pitchLabel').textContent=note(n?.m??60)
   $('noteIndex').textContent=(p()?.events.length?selected+1:0)+' / '+(p()?.events.length||0)
   $('undo').disabled=!undo.length;$('redo').disabled=!redo.length
 }
 function save(next,checkpoint=true){
   pause()
   if(checkpoint){undo.push({...p(),events:clean(p().events)});if(undo.length>20)undo.shift();redo=[]}
   next.revision=(p().revision||0)+1;next.events=clean(next.events)
   write('edit.'+p().id,next);apply(next)
   selected=Math.min(selected,Math.max(0,next.events.length-1))
   refresh();last='';render()
 }
 function choose(i,seek=true){
   selected=clamp(i,0,Math.max(0,p().events.length-1));refresh()
   if(item()&&seek)jump(item().a)
   last='';render()
 }
 function change(kind){
   if(!p())return
   const list=clean(p().events),old=list[selected],next={...p(),events:list}
   let a=+$('startNote').value,b=+$('endNote').value,m=+$('midiNote').value
   if($('snap').checked&&p().tempo.length){
     const snap=t=>seconds(Math.round(beats(t,p().tempo)*4)/4,p().tempo)
     a=snap(a);b=snap(b)
   }
   if(kind==='insert'||kind==='change'){
     if(a<0||b-a<.04||b>state().duration+.001||m<12||m>115||!Number.isInteger(m))return warn('Use uma altura de 12 a 115 e um trecho de pelo menos 40 ms dentro da música.')
     const n={...(kind==='change'?old:{}),a,b,m,reviewed:true}
     list.splice(kind==='insert'?list.length:selected,kind==='insert'?0:1,n)
     selected=clean(list).findIndex(x=>x.a===a&&x.m===m)
   }else if(!old)return
   else if(kind==='removeNote')list.splice(selected,1)
   else if(kind==='cut'){
     let t=state().position
     if(t<old.a+.05||t>old.b-.05)t=(old.a+old.b)/2
     list.splice(selected,1,{...old,b:t},{...old,a:t})
   }else if(kind==='merge'){
     const other=list[selected+1]
     if(!other||other.a<old.b-.001)return warn('Selecione duas notas consecutivas sem sobreposição.')
     old.b=other.b;list.splice(selected+1,1)
   }else old.m=clamp(old.m+(kind==='octPlus'?12:-12),12,115)
   warn('Revisão local salva. A estimativa original continua disponível.');save(next)
 }
 function warn(msg){$('editMsg').textContent=msg}
 for(const id of ['removeNote','cut','merge','insert','change','octPlus','octMinus'])$(id).onclick=()=>change(id)
 $('midiNote').oninput=()=>$('pitchLabel').textContent=note(+$('midiNote').value)
 $('prevNote').onclick=()=>choose(selected-1);$('nextNote').onclick=()=>choose(selected+1)
 $('undo').onclick=()=>{if(undo.length){redo.push(p());save(undo.pop(),false)}}
 $('redo').onclick=()=>{if(redo.length){undo.push(p());save(redo.pop(),false)}}
 $('restoreNotes').onclick=()=>{if(confirm('Usar a estimativa original? É possível desfazer.'))save({...p(),events:state().estimate})}
 $('saveText').onclick=()=>{
   try{const text=parseText($('words').value);if(text.lyrics.some(l=>l.t>state().duration))throw Error('Tempo fora da faixa.')
    save({...p(),...text});warn('Texto salvo.');show('lyrics')}
   catch(e){warn(e.message)}
 }
 $('setGrid').onclick=()=>{if(confirm('Usar uma grade 4/4 com o BPM indicado? Isto substitui o mapa de andamentos apenas na revisão.'))save({...p(),tempo:[{beat:0,bpm:clamp(+$('bpm').value,30,260)}],meter:[4,4],estimated:true})}
 function show(id){
   view=id;last=''
   $('roll').hidden=id!=='roll';$('paper').hidden=id==='roll'
   for(const b of document.querySelectorAll('[data-view]'))b.setAttribute('aria-pressed',b.dataset.view===id)
   if(id==='diagram'&&p()?.chords.length&&!focusChord)symbol=p().chords.findLast(c=>c.t<=state().position)?.text||p().chords[0].text
   if(id!=='diagram')focusChord=false
   render()
 }
 for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>show(b.dataset.view)
 function go(d){
   const map=p().tempo
   if(!map.length)return warn('Defina primeiro uma grade no editor.')
   bar=Math.max(0,bar+d);jump(Math.min(state().duration,seconds(bar*barSize(p()),map)));last='';render()
 }
 $('priorBar').onclick=()=>go(-1);$('nextBar').onclick=()=>go(1)
 $('loopBar').onclick=()=>{
   const size=barSize(p()),map=p().tempo
   if(map.length)loopAt(seconds(bar*size,map),seconds((bar+clamp(+$('bars').value,1,12))*size,map))
   else loopAt(state().position,state().position+60/+$('bpm').value*4)
 }
 for(const id of ['follow','grand','zoom','karaoke','names','fingers'])$(id).onchange=()=>{last='';render()}
 function render(){
   if(!p())return
   const {position:t,shift,playing}=state(),map=p().tempo
   if(map.length&&($('follow').checked||!playing))bar=Math.max(0,Math.floor(beats(t,map)/barSize(p())))
   if(view==='roll'){if(!playing)draw();return}
   const el=$('paper'),units=p().lyrics,idx=units.findLastIndex(l=>l.t<=t)
   const key=[view,shift,view==='staff'?Math.round(t*10):view==='lyrics'?idx:symbol,bar,alt].join('/')
   if(key===last)return
   last=key
   if(view==='staff'){
     el.innerHTML=staff(p(),t,shift,{bar,grand:$('grand').checked,fingers:$('fingers').checked})
     if(el.firstElementChild)el.firstElementChild.style.width=$('zoom').value+'%'
     el.querySelectorAll('[data-note]').forEach(b=>b.onclick=()=>{
       choose(+b.dataset.note,false);tone(audio(),item().m+shift)
     })
     const svg=el.querySelector('svg')
     if(svg)svg.onclick=e=>{if(!e.target.closest('[data-note]'))go(0)}
   }else if(view==='lyrics'){
     if(!units.length){el.textContent='Esta faixa não tem letra ou cifra. Adicione texto no editor ou use o roll.';return}
     el.innerHTML=units.map((l,i)=>{
       const c=p().chords.find(c=>c.t===l.t)
       if($('karaoke').checked&&Math.abs(i-idx)>4)return ''
       return '<span class="word '+(idx===i?'current':'')+'">'+(c?'<button data-chord="'+i+'">'+esc(chord(c.text,shift).symbol)+'</button>':'<br>')+'<button data-line="'+i+'">'+esc(l.text||'♪')+'</button></span>'
     }).join('')
     el.querySelectorAll('[data-line]').forEach(b=>b.onclick=()=>jump(units[+b.dataset.line].t))
     el.querySelectorAll('[data-chord]').forEach(b=>b.onclick=()=>{
       symbol=p().chords.find(c=>c.t===units[+b.dataset.chord].t).text;focusChord=true;alt=0;show('diagram')
     })
     if($('follow').checked&&el.querySelector('.current'))el.scrollTop=Math.max(0,el.querySelector('.current').offsetTop-55)
   }else{
     const c=chord(symbol,shift,alt),n=c.notes,lo=12*Math.floor(n[0]/12)
     const keys=Array.from({length:24},(_,i)=>i+lo).map(m=>'<span class="'+(labels[m%12].includes('#')?'blackKey ':'')+(n.includes(m)?'lit':'')+'">'+(n.includes(m)?'●':'')+'</span>').join('')
     el.innerHTML='<div class="diagram"><h2>'+c.symbol+' · '+n.map(m=>$('names').checked?labels[m%12]+(Math.floor(m/12)-1):note(m)).join(' · ')+'</h2><p>'+(!c.inv?'Fundamental':c.inv<0?'Baixo adicional':c.inv+'ª inversão')+' · graus '+c.intervals.map(i=>['1','♭2','2','♭3','3','4','♭5','5','♯5','6','♭7','7'][i]).join(' · ')+'</p><div class="mini">'+keys+'</div><p>'+ (n.at(-1)-n[0]>12?'Extensão acima de uma oitava. Divida entre as mãos.':!alt&&n.length===3&&!c.inv?'Mão direita · dedos 1, 3, 5':'Ajuste os dedos à posição.')+'</p><div class="controls"><button id="block">Bloco</button><button id="arp">Arpejo</button><button id="alt">Outra posição</button><input aria-label="Cifra" id="symbol" size="7" value="'+esc(symbol)+'"><button id="build">Montar</button></div></div>'
     for(const id of ['block','arp'])$(id).onclick=()=>{const a=audio();n.forEach((m,i)=>tone(a,m,a.currentTime+(id==='arp'?i*.25:0),1))}
     $('alt').onclick=()=>{alt=1-alt;render()}
     $('build').onclick=()=>{try{symbol=chord($('symbol').value).symbol;alt=0;render()}catch(e){$('symbol').setCustomValidity(e.message);$('symbol').reportValidity();$('symbol').oninput=()=>$('symbol').setCustomValidity('')}}
   }
 }
 $('paper').onkeydown=e=>{if(e.key==='Enter'&&e.target.matches('g[data-note]'))e.target.onclick()}
 $('roll').onwheel=e=>{
   if(!p()||state().playing||!e.shiftKey)return
   e.preventDefault();jump(clamp(state().position+Math.sign(e.deltaY),0,state().duration))
 }
 $('roll').onclick=e=>{
   const r=e.currentTarget.getBoundingClientRect(),t=state().position+(e.clientX-r.left-r.width*.33)/((r.width<600?72:110)*+$('zoom').value/100)
   const idx=p().events.findIndex(n=>n.a<=t&&t<n.b)
   if(idx>=0){choose(idx,false);$('editor').open=true}
   jump(clamp(t,0,state().duration))
 }
 return {render,loaded(changing){
   if(!changing){$('grand').checked=p().events.some(n=>n.hand==='L');selected=bar=0;undo=[];redo=[];$('words').value=formatText(p());$('editMsg').textContent='';focusChord=false}
   refresh();show(view)
 }}
}
