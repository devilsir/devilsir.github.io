import {h} from './dom.js';

const ZONA_MORTA=.145;
const limite=(v,a,b)=>Math.max(a,Math.min(b,v));
export function eixoJoystick(x,y){
  const m=Math.hypot(x,y);
  if(m<=ZONA_MORTA)return [0,0];
  const forca=limite((m-ZONA_MORTA)/(1-ZONA_MORTA),0,1);
  return [x/m*forca,-y/m*forca];
}

export function controlesPrimeiraPessoa(explorador, usar=()=>explorador()?.usar(), {corrida=false}={}) {
  let contato=null;
  const polegar=h('span',{class:'walk-joystick-thumb','aria-hidden':'true'});
  const base=h('div',{class:'walk-joystick',role:'group',
    'aria-label':'Joystick de movimento. Arraste para andar; toque e arraste a área livre para ajustar a câmera.'},
    h('span',{class:'walk-joystick-ring','aria-hidden':'true'}),
    h('span',{class:'walk-joystick-face','aria-hidden':'true'},'◆'),polegar);
  function soltar(e) {
    if(!contato||e&&contato.id!==e.pointerId)return;
    const {alvo,id}=contato;
    contato=null;
    if(alvo.cancelarJoystick===soltar)alvo.cancelarJoystick=null;
    alvo.moverJoystick(0,0);
    base.classList.remove('em-uso');
    polegar.style.transform='';
    if(base.hasPointerCapture?.(id))base.releasePointerCapture(id);
  }
  function amostrar(e) {
    if(contato?.id!==e.pointerId)return;
    if(explorador()!==contato.alvo||!contato.alvo.emCena()){soltar();return;}
    e.preventDefault();
    const dx=e.clientX-contato.cx, dy=e.clientY-contato.cy, n=Math.hypot(dx,dy);
    const normalizar=Math.max(contato.raio,n);
    const [x,z]=eixoJoystick(dx/contato.raio,dy/contato.raio);
    polegar.style.transform='translate3d('+(dx/normalizar*contato.raio)+'px,'+(dy/normalizar*contato.raio)+'px,0)';
    contato.alvo.moverJoystick(x,z);
  }
  base.addEventListener('pointerdown',e=>{
    if(contato||(e.pointerType==='mouse'&&e.button!==0))return;
    const alvo=explorador();
    if(!alvo?.emCena())return;
    e.preventDefault();e.stopPropagation();
    alvo.cancelarJoystick?.();
    const r=base.getBoundingClientRect();
    contato={alvo,id:e.pointerId,cx:r.left+r.width*.5,cy:r.top+r.height*.5,raio:Math.max(18,r.width*.32)};
    alvo.cancelarJoystick=soltar;
    base.classList.add('em-uso');
    try{base.setPointerCapture(e.pointerId);}catch{}
    amostrar(e);
  });
  base.addEventListener('pointermove',amostrar);
  for(const fim of ['pointerup','pointercancel','lostpointercapture'])base.addEventListener(fim,soltar);
  base.addEventListener('contextmenu',e=>e.preventDefault());
  const acao=(nome,simbolo,fn)=>h('button',{class:'bt mini',type:'button','aria-label':nome,onclick:fn},
    h('span',{'aria-hidden':'true',class:'walk-acao-icone'},simbolo),h('span',{},nome));
  let agachamento=null;
  const liberar=e=>{
    if(e.pointerId!==agachamento?.id)return;
    const alvo=agachamento.alvo;
    agachamento=null;alvo.moverToque('c',false);
  };
  const agachar=acao('Agachar','⬇',e=>{
    if(e.detail!==0)return;
    const alvo=explorador();if(alvo?.emCena())alvo.moverToque('c',!alvo.comandos.has('c'));
  });
  agachar.addEventListener('pointerdown',e=>{
    if(agachamento)return;
    const alvo=explorador();if(!alvo?.emCena())return;
    agachamento={id:e.pointerId,alvo};
    try{agachar.setPointerCapture(e.pointerId);}catch{}
    alvo.moverToque('c',true);
  });
  for(const fim of ['pointerup','pointercancel','lostpointercapture'])agachar.addEventListener(fim,liberar);
  let arranque=null;
  const correr=corrida&&acao('Correr','➟',e=>{
    if(e.detail!==0)return;
    const alvo=explorador();if(!alvo?.emCena()||!alvo.corridaDisponivel)return;
    if(arranque?.alvo===alvo){soltarCorrida();return;}
    iniciarCorrida(alvo,null);
  });
  function soltarCorrida(e){
    if(!arranque||(e&&arranque.id!==e.pointerId))return;
    const {alvo,id}=arranque;arranque=null;
    if(alvo.cancelarCorridaToque===soltarCorrida)alvo.cancelarCorridaToque=null;
    alvo.moverToque('corrida',false);correr.setAttribute('aria-pressed','false');
    if(id!=null&&correr.hasPointerCapture?.(id))correr.releasePointerCapture(id);
  }
  function iniciarCorrida(alvo,id){
    soltarCorrida();
    arranque={alvo,id};alvo.cancelarCorridaToque=soltarCorrida;
    alvo.moverToque('corrida',true);correr.setAttribute('aria-pressed','true');
  }
  if(correr){
    correr.setAttribute('aria-pressed','false');
    correr.title='Segure junto com o joystick';
    correr.addEventListener('pointerdown',e=>{
      if(e.pointerType==='mouse'&&e.button!==0)return;
      const alvo=explorador();if(!alvo?.emCena()||!alvo.corridaDisponivel)return;
      e.preventDefault();e.stopPropagation();
      iniciarCorrida(alvo,e.pointerId);
      try{correr.setPointerCapture(e.pointerId);}catch{}
    });
    for(const fim of ['pointerup','pointercancel','lostpointercapture'])correr.addEventListener(fim,soltarCorrida);
    correr.addEventListener('contextmenu',e=>e.preventDefault());
  }
  return h('div',{class:'walk-pad walk-mobile'+(corrida?' walk-com-corrida':''),role:'group','aria-label':'Movimentação por toque'},
    h('div',{class:'walk-joystick-wrap'},base,h('span',{class:'walk-touch-hint','aria-hidden':'true'},'Andar')),
    h('div',{class:'walk-mobile-acoes'},acao('Usar','✦',usar),acao('Pular','⬆',()=>explorador()?.pular()),
      correr,agachar,acao('Câmera','◉',()=>explorador()?.alternarCamera()),acao('Zoom','＋',()=>explorador()?.alternarZoom())));
}
