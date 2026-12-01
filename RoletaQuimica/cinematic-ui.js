/* =====================================================================
   CAMADA CINEMATOGRÁFICA DO JOGO (mesmo estilo da tela de créditos)
   - Transições entre telas (corte do preto + "focus pull" do fundo)
   - Luz ambiente: lâmpadas acesas, lanterna que segue o cursor, poeira/vapor
   - Letterbox nos vídeos, mergulho na xícara ao entrar no jogo
   - Glow/brilho nos botões do menu, halo da roleta, explosões de acerto/erro
   Tudo é aditivo: não altera a lógica do jogo. Os eventos de jogo chegam por
   window 'roleta:fx' (disparados em index.js). Estilos: cinematic-ui.css
   ===================================================================== */
(()=>{'use strict';
const stage=document.getElementById('stage');
if(!stage)return;
const W=1366,H=705;
const reduce=()=>!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>Array.from(r.querySelectorAll(s));

/* Lâmpadas desenhadas nos fundos (coordenadas do palco 1366x705) */
const LAMPS={
  // intro: borda inferior (abertura) de cada cúpula em 'introdução cartoon.jpg' — x, y, largura
  intro:[[1318,97,94],[1010,180,85],[1127,222,68]],
  home:[[1178,92]],
  list:[[1178,84],[1025,170]],
  predef:[[1186,84],[888,96]]
};
const AMBIENT=['intro','home','list','predef','addedit','game'];

/* ---------- camadas globais ---------- */
const film=document.createElement('div');
film.className='fxFilm';film.setAttribute('aria-hidden','true');
film.innerHTML='<div class="fxVignette"></div><div class="fxGrain"></div><div class="fxBar top"></div><div class="fxBar bottom"></div>';
const curtain=document.createElement('div');
curtain.className='fxCurtain';curtain.setAttribute('aria-hidden','true');
const edge=document.createElement('div');
edge.className='fxEdge';edge.setAttribute('aria-hidden','true');
const burst=document.createElement('canvas');
burst.className='fxBurst';burst.width=W;burst.height=H;burst.setAttribute('aria-hidden','true');
stage.append(film,curtain,edge,burst);

/* ---------- camada ambiente por tela ---------- */
const dust=document.createElement('canvas');
dust.className='fxDust';dust.width=W;dust.height=H;dust.setAttribute('aria-hidden','true');
const dctx=dust.getContext('2d');
function ambientOf(screen){
  let a=$(':scope > .fxAmbient',screen);
  if(a)return a;
  a=document.createElement('div');
  a.className='fxAmbient';a.setAttribute('aria-hidden','true');
  const lamps=(LAMPS[screen.id]||[]).map(([x,y,w],i)=>`<div class="fxLamp" style="left:${x}px;top:${y}px;--d:${i*-1.7}s${w?`;--w:${w}px`:''}"><i class="fxLampCone"></i><i class="fxLampGlow"></i></div>`).join('');
  a.innerHTML=`<div class="fxGrade"></div>${lamps}<div class="fxLantern"></div>`;
  // logo acima do fundo (e do vídeo, na introdução), abaixo de todos os controles
  const anchor=$(':scope > video',screen)||$(':scope > .bg',screen);
  if(anchor)anchor.after(a);else screen.prepend(a);
  return a;
}

/* ---------- partículas (poeira, bokeh, moléculas, vapor) ---------- */
const R=Math.random;
function makeParts(id){
  const P=[],n=id==='game'?42:70;
  for(let i=0;i<n;i++)P.push({k:0,x:R()*W,y:R()*H,r:.5+R()*1.5,vx:(R()-.5)*.14,vy:-.05-R()*.18,a:.2+R()*.45,ph:R()*6.28});
  for(let i=0;i<(id==='game'?6:12);i++)P.push({k:1,x:R()*W,y:R()*H,r:8+R()*22,vx:(R()-.5)*.08,vy:-.03-R()*.07,a:.04+R()*.08,ph:R()*6.28,c:R()<.7?'255,206,140':'200,150,235'});
  for(let i=0;i<5;i++)P.push({k:2,x:R()*W,y:R()*H,r:9+R()*12,vx:(R()-.5)*.1,vy:-.04-R()*.05,a:.05+R()*.06,ph:R()*6.28,rot:R()*6.28,vr:(R()-.5)*.004});
  for(let i=0;i<(id==='game'?0:4);i++)P.push({k:3,x:R()*W,y:H*.4+R()*H*.6,len:60+R()*90,vy:-.25-R()*.25,a:.05+R()*.05,ph:R()*6.28,w:1.5+R()*2});
  return P;
}
let parts=makeParts('intro');
function drawDust(t,move){
  const L=light;
  dctx.clearRect(0,0,W,H);dctx.globalCompositeOperation='lighter';
  for(const p of parts){
    if(move){
      p.x+=(p.vx||0)+Math.sin(t/2400+p.ph)*.07;p.y+=p.vy;
      if(p.k===2)p.rot+=p.vr;
      if(p.y<-(p.len||40)){p.y=H+40;p.x=R()*W}
      if(p.x<-40)p.x=W+40;else if(p.x>W+40)p.x=-40;
    }
    const d=Math.hypot(p.x-L.x,p.y-L.y),boost=1+Math.max(0,1-d/360)*2.2;
    const al=Math.min(1,p.a*(.55+.45*Math.sin(t/950+p.ph))*boost);
    if(p.k===0){
      dctx.fillStyle=`rgba(255,232,194,${al})`;dctx.beginPath();dctx.arc(p.x,p.y,p.r,0,6.2832);dctx.fill();
    }else if(p.k===1){
      const g=dctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r);
      g.addColorStop(0,`rgba(${p.c},${al})`);g.addColorStop(.6,`rgba(${p.c},${al*.4})`);g.addColorStop(1,`rgba(${p.c},0)`);
      dctx.fillStyle=g;dctx.beginPath();dctx.arc(p.x,p.y,p.r,0,6.2832);dctx.fill();
    }else if(p.k===2){
      dctx.save();dctx.translate(p.x,p.y);dctx.rotate(p.rot);
      dctx.strokeStyle=`rgba(255,222,170,${al})`;dctx.lineWidth=1.1;dctx.beginPath();
      for(let k=0;k<6;k++){const a=k*1.0472;dctx[k?'lineTo':'moveTo'](Math.cos(a)*p.r,Math.sin(a)*p.r)}
      dctx.closePath();dctx.stroke();dctx.beginPath();dctx.arc(0,0,p.r*.52,0,6.2832);dctx.stroke();dctx.restore();
    }else{
      // fio de vapor: curva sinuosa que sobe e some
      const a=al*(1-Math.max(0,(H*.35-p.y)/(H*.35)));
      if(a<=0.003)continue;
      dctx.strokeStyle=`rgba(255,240,220,${a})`;dctx.lineWidth=p.w;dctx.lineCap='round';dctx.beginPath();
      for(let s=0;s<=12;s++){const yy=p.y-s*p.len/12,xx=p.x+Math.sin(s*.55+t/1100+p.ph)*10*(s/12);s?dctx.lineTo(xx,yy):dctx.moveTo(xx,yy)}
      dctx.stroke();
    }
  }
  dctx.globalCompositeOperation='source-over';
}

/* ---------- explosões (acerto, giro, +5/-5) ---------- */
let bursts=[];
const bctx=burst.getContext('2d');
function spawnBurst(x,y,kind){
  if(reduce())return;
  const cols=kind==='err'?['255,90,70','255,150,110','120,20,10']:['255,214,140','255,245,220','255,180,90','190,150,235','140,220,160'];
  const n=kind==='spin'?46:kind==='err'?30:90;
  for(let i=0;i<n;i++){
    const a=R()*6.2832,sp=(kind==='err'?2:3)+R()*(kind==='spin'?5:7);
    bursts.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-(kind==='ok'?2:0),life:1,decay:kind==='spin'?.025+R()*.02:.009+R()*.012,r:1.2+R()*2.6,c:cols[(R()*cols.length)|0],rect:kind==='ok'&&R()<.45,rot:R()*6,vr:(R()-.5)*.3});
  }
}
function drawBursts(){
  if(!bursts.length){if(burst._dirty){bctx.clearRect(0,0,W,H);burst._dirty=false}return}
  burst._dirty=true;
  bctx.clearRect(0,0,W,H);bctx.globalCompositeOperation='lighter';
  for(const p of bursts){
    p.x+=p.vx;p.y+=p.vy;p.vx*=.97;p.vy=p.vy*.97+.06;p.life-=p.decay;p.rot+=p.vr;
    const al=Math.max(0,p.life);
    bctx.fillStyle=`rgba(${p.c},${al})`;
    if(p.rect){bctx.save();bctx.translate(p.x,p.y);bctx.rotate(p.rot);bctx.fillRect(-p.r*1.6,-p.r*.6,p.r*3.2,p.r*1.2);bctx.restore()}
    else{bctx.beginPath();bctx.arc(p.x,p.y,p.r*(.6+al*.6),0,6.2832);bctx.fill()}
  }
  bctx.globalCompositeOperation='source-over';
  bursts=bursts.filter(p=>p.life>0);
}

/* ---------- luz que segue o cursor ---------- */
const light={x:W*.6,y:120,tx:W*.6,ty:120};
let lastPointer=-1e9;
stage.addEventListener('pointermove',e=>{
  const r=stage.getBoundingClientRect();if(!r.width)return;
  light.tx=(e.clientX-r.left)*W/r.width;light.ty=(e.clientY-r.top)*H/r.height;lastPointer=performance.now();
},{passive:true});
stage.addEventListener('pointerleave',()=>{lastPointer=-1e9});

/* ---------- loop ---------- */
let cur=null,raf=0;
function loop(t){
  raf=0;
  const id=cur&&cur.id;
  const ambient=id&&AMBIENT.includes(id)&&!document.body.classList.contains('rouletteCinematic');
  const rm=reduce();
  if(ambient){
    if(!rm&&performance.now()-lastPointer>12000){light.tx=W*.5+Math.sin(t/5600)*W*.38;light.ty=110+Math.sin(t/3900)*70}
    const k=rm?1:.07;light.x+=(light.tx-light.x)*k;light.y+=(light.ty-light.y)*k;
    stage.style.setProperty('--fx-lx',light.x.toFixed(1)+'px');
    stage.style.setProperty('--fx-ly',light.y.toFixed(1)+'px');
    drawDust(t,!rm);
  }
  drawBursts();
  if(ambient||bursts.length)raf=requestAnimationFrame(loop);
}
function wake(){if(!raf)raf=requestAnimationFrame(loop)}

/* ---------- troca de tela ---------- */
function replay(el,cls,ms){
  el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls);
  clearTimeout(el['_t'+cls]);el['_t'+cls]=setTimeout(()=>el.classList.remove(cls),ms);
}
function onEnter(scr,prev){
  if(AMBIENT.includes(scr.id)){
    const a=ambientOf(scr);
    a.appendChild(dust);
    parts=makeParts(scr.id);
  }
  if(reduce()||scr.id==='credits')return wake();
  if(prev&&prev.id==='transition'&&scr.id==='game'){
    replay(scr,'fxDive',1500);            // mergulho na xícara, continuação do vídeo
  }else{
    replay(curtain,'fxCut',700);
    replay(scr,'fxEnter',1800);
  }
  if(scr.id==='game'){placeSpinSpot();setTimeout(placeSpinSpot,450)}
  wake();
}
const screens=$$('.screen',stage);
const pick=()=>{
  const a=screens.find(s=>s.classList.contains('active'));
  if(a&&a!==cur){const prev=cur;cur=a;onEnter(a,prev)}
};
const mo=new MutationObserver(pick);
screens.forEach(s=>mo.observe(s,{attributes:true,attributeFilter:['class']}));

/* fim do vídeo da introdução: revela o menu com brilho */
let wasCine=document.body.classList.contains('rouletteCinematic');
new MutationObserver(()=>{
  const now=document.body.classList.contains('rouletteCinematic');
  if(wasCine&&!now&&cur&&cur.id==='intro'&&!reduce())replay(cur,'fxReveal',2600);
  if(now!==wasCine)wake();
  wasCine=now;
}).observe(document.body,{attributes:true,attributeFilter:['class']});

/* ---------- botões: brilho recortado no formato do PNG ---------- */
function tagButtons(root){
  $$('.kbtn',root).forEach(b=>{
    const im=$(':scope > img',b);
    if(!im||b.dataset.fxMask===im.getAttribute('src'))return;
    const src=im.getAttribute('src')||'';
    if(!src||/transparent-pixel/.test(src))return;
    b.dataset.fxMask=src;
    b.style.setProperty('--fxmask',`url("${src.replace(/"/g,'%22')}")`);
    b.classList.add('fxMasked');
  });
}
new MutationObserver(recs=>{
  for(const r of recs)for(const n of r.addedNodes)if(n.nodeType===1){
    if(n.classList&&n.classList.contains('kbtn'))tagButtons(n.parentNode||stage);
    else if(n.querySelector&&n.querySelector('.kbtn'))tagButtons(n);
  }
}).observe(stage,{childList:true,subtree:true});
tagButtons(stage);

/* ---------- jogo: holofote no botão de girar, placar ---------- */
function placeSpinSpot(){
  const ins=$('#instruction'),b=$('#spinBtn2');
  if(!ins||!b)return;
  requestAnimationFrame(()=>{
    const r=stage.getBoundingClientRect(),q=b.getBoundingClientRect();if(!r.width||!q.width)return;
    const s=W/r.width;
    ins.style.setProperty('--sx',((q.left+q.width/2-r.left)*s).toFixed(0)+'px');
    ins.style.setProperty('--sy',((q.top+q.height/2-r.top)*s).toFixed(0)+'px');
  });
}
const score=$('#scoreboard');
if(score){
  let prevScores=[];
  new MutationObserver(()=>{
    const labels=$$('.scoreLabel',score),vals=labels.map(l=>l.textContent);
    labels.forEach((l,i)=>{if(prevScores.length===vals.length&&prevScores[i]!==vals[i])replay(l,'fxBump',900)});
    prevScores=vals;
  }).observe(score,{childList:true,subtree:true,characterData:true});
}
function wheelCenter(){
  const c=$('#wheelCanvas');if(!c)return[W/2,H/2];
  const r=stage.getBoundingClientRect(),q=c.getBoundingClientRect();if(!r.width||!q.width)return[W/2,H/2];
  const s=W/r.width;return[(q.left+q.width/2-r.left)*s,(q.top+q.height/2-r.top)*s];
}
const game=$('#game');
const wrap=$('#wheelWrap');
if(wrap&&!$('.fxWheelHalo',wrap)){
  const h=document.createElement('div');
  h.className='fxWheelHalo';h.setAttribute('aria-hidden','true');
  h.innerHTML='<i class="fxHaloGlow"></i><i class="fxHaloSweep"></i><i class="fxHaloRing"></i>';
  wrap.prepend(h);
  // aro de luz POR CIMA da borda do disco (o halo de trás some na borda creme da xícara)
  const rim=document.createElement('div');
  rim.className='fxWheelRim';rim.setAttribute('aria-hidden','true');
  const cv=$('#wheelCanvas',wrap);
  if(cv)cv.after(rim);else wrap.appendChild(rim);
}
window.addEventListener('roleta:fx',e=>{
  const k=e.detail;
  if(k==='spin'){game&&game.classList.add('fxSpinning')}
  else if(k==='spinEnd'){
    game&&game.classList.remove('fxSpinning');
    if(game){replay(game,'fxLanded',1400)}
    const[x,y]=wheelCenter();spawnBurst(x,y,'spin');
  }else if(k==='ok'){
    replay(edge,'fxOk',1300);
    spawnBurst(W/2,H*.42,'ok');
  }else if(k==='err'){
    replay(edge,'fxErr',1100);
    const p=$('#popupHost .popup');if(p&&!reduce())replay(p,'fxShake',600);
    spawnBurst(W/2,H*.42,'err');
  }
  wake();
});
window.addEventListener('resize',()=>{if(cur&&cur.id==='game')placeSpinSpot()});

pick();
if(cur&&AMBIENT.includes(cur.id)){ambientOf(cur).appendChild(dust)}
wake();
})();
