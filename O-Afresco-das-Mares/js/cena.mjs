import {zonas} from './conteudo.mjs'
import {W,H,alt,obra,pronta,sorte,veio,temObra} from './pintura.mjs'
import {relevo} from './relevo.mjs'

const leve=navigator.hardwareConcurrency<=4
const limite=(n,lo,hi)=>Math.max(lo,Math.min(hi,n))
// A luz da janela vem do alto, à esquerda.
export const SOL=-2.67

export function salao(final=false){
  // A luz se move no salão. As pinceladas e os depósitos ficam imóveis.
  const rand=sorte(432)
  const po=Array.from({length:leve?16:38},()=>{
    const x=rand()*48,y=30+x*.87+rand()*23
    return `<i style="left:${x}%;top:${y}%;animation-duration:${8+rand()*10}s;animation-delay:-${rand()*16}s"></i>`
  }).join('')
  const reflexos=Array.from({length:leve?22:50},(_,i)=>{
    const y=346+rand()*242,x=1387+(rand()-.5)*(94+(y-346)*.63)
    return `<path d="M${x} ${y}l${4+rand()*25} ${rand()*2-1}" stroke-width="${1+rand()*2.5}" style="animation-delay:-${i*.63}s"/>`
  }).join('')
  return `<div class="ambiente ${final?'tarde':''}"><div class="arquitetura">
  <div class="pintura"><div class="telaObra"><img src="./arte/festa.webp" alt="${alt}"><canvas width="1859" height="846" aria-hidden="true"></canvas>
  <svg class="cintilo" viewBox="0 0 1859 846" preserveAspectRatio="none" aria-hidden="true">${reflexos}</svg></div><i class="sol"></i></div>
  <div class="luzJanela"></div><div class="po" aria-hidden="true">${po}</div><div class="reflexo"></div></div></div>`
}
export function moldura(seletor){
  veio(document.querySelector(seletor).getContext('2d'))
}

// No salão, o ponteiro leva uma vela pela parede e o relevo responde.
export function vela(p){
  const tela=document.querySelector('.pintura canvas'),c=tela.getContext('2d')
  const inicio={x:330,y:250},luz={...inicio},alvo={...inicio}
  let frame,ultimo=0,parado=false,conduzida=false
  function desenhar(agora=0){
    if(parado||!tela.isConnected)return
    const vivo=!p.reduzido&&!document.hidden&&!document.querySelector('dialog[open]')
    if(agora-ultimo>=(leve?38:22)||!agora){
      ultimo=agora
      const passo=p.reduzido?1:.16
      if(!conduzida&&vivo){
        alvo.x=930+760*Math.sin(agora/9000-1);alvo.y=430+190*Math.sin(agora/5300)
      }
      luz.x+=(alvo.x-luz.x)*passo;luz.y+=(alvo.y-luz.y)*passo
      const pintar=relevo()
      if(pintar){
        if(tela.width===W){tela.width=leve?1080:1600;tela.height=Math.round(tela.width*H/W)}
        const tremor=vivo?1+.05*Math.sin(agora/170)+.04*Math.sin(agora/67):1
        pintar(c,tela.width,tela.height,{quadro:[0,0,tela.width,tela.height],vela:[luz.x,luz.y,150,1.05*tremor]})
      }else{c.clearRect(0,0,tela.width,tela.height);veio(c)}
    }
    if(vivo||Math.hypot(alvo.x-luz.x,alvo.y-luz.y)>1)agendar()
  }
  const agendar=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(desenhar)}
  function mover(e){
    const q=tela.getBoundingClientRect()
    conduzida=true
    alvo.x=limite((e.clientX-q.left)/q.width*W,0,W)
    alvo.y=limite((e.clientY-q.top)/q.height*H,0,H)
    agendar()
  }
  const palco=document.querySelector('main')
  palco.addEventListener('pointermove',mover)
  pronta.then(()=>desenhar(),()=>{})
  desenhar()
  return {retomar:agendar,parar(){parado=true;cancelAnimationFrame(frame);palco.removeEventListener('pointermove',mover)}}
}

// Os recortes usam a mesma iluminação e os mesmos grãos vistos na inspeção.
let rasanteBase
export function detalhe(tela,i,largura){
  const c=tela.getContext('2d'),z=zonas[i],k=tela.width/largura
  const pintar=relevo()
  if(pintar){
    pintar(c,tela.width,tela.height,{quadro:[tela.width/2-z.x*W*k,tela.height/2-z.y*H*k,W*k,H*k],ang:SOL})
    return
  }
  c.save()
  c.translate(tela.width/2,tela.height/2)
  c.scale(k,k)
  c.translate(-z.x*W,-z.y*H)
  rasanteBase??=superficie(1)
  c.drawImage(rasanteBase,0,0)
  if(i===1)veio(c,1)
  c.restore()
}
// Alternativa sem WebGL: microcontraste lateral fixo, com a luz à esquerda.
function superficie(luz){
  let a=document.createElement('canvas')
  a.width=W;a.height=H
  const c=a.getContext('2d')
  c.drawImage(obra,0,0)
  let dados=c.getImageData(0,0,W,H),b=dados.data,rand=sorte(23)
  for(let i=b.length-4;i>4*W;i-=4){
    let grad=(b[i+1]-b[i-3])*.56+(b[i+1]-b[i-W*4+1])*.26
    let luzLocal=(rand()-.5)*(luz?38:13)+(luz?grad-12:0)
    for(let j=0;j<3;j++)b[i+j]+=luzLocal
  }
  c.putImageData(dados,0,0)
  return a
}

export function inspecao(p,selecionar,{pinos=true,inicio,aoMover,aoGirar,aoPintar}={}){
  const quadro=document.querySelector('#quadro'),tela=quadro.querySelector('canvas'),c=tela.getContext('2d')
  const barra=document.querySelector('.barraLupa'),aro=quadro.querySelector('.aro'),sol=quadro.querySelector('.solLente')
  let centro={...(inicio??zonas[p.zona])},zoom=1,cache=[],arraste=null,ativos=true,lupa=true
  let w,h,larg,altu,left,top,r,frame,dividida=false
  let foco={...centro},viagem,divisao=null,ponteiro=null
  let ang=SOL,elev=p.luz?0:1,giro=null,girado=0,transicao,vidro={x:0,y:0}
  const linha=quadro.querySelector('.linhaLuz'),alca=linha.querySelector('button')

  // Só há grãos nesta área. A resolução extra fica restrita ao recorte.
  function camada(luz){
    if(cache[luz])return cache[luz]
    const a=document.createElement('canvas'),d=leve?3:5
    a.width=250*d;a.height=260*d
    const g=a.getContext('2d')
    g.scale(d,d);g.translate(-990,-460);veio(g,luz)
    return cache[luz]={base:luz?(rasanteBase??=superficie(1)):superficie(0),detalhe:a}
  }
  const marcas=pinos?zonas.map((z,i)=>{
    const b=document.createElement('button')
    b.className='marca'; b.textContent='0'+(i+1);b.title=z.nome;b.setAttribute('aria-label','Examinar '+z.nome)
    quadro.append(b)
    b.onclick=()=>{selecionar(i);tela.focus({preventScroll:true})}
    return b
  }):[]
  let moverLupa,toggle
  if(barra){
    moverLupa=document.createElement('div')
    moverLupa.className='direcoes'
    for(const [direcao,rotulo,seta] of [['Left','esquerda','←'],['Up','cima','↑'],['Down','baixo','↓'],['Right','direita','→']]){
      const b=document.createElement('button')
      b.textContent=seta;b.title='Mover para '+rotulo;b.dataset.a='Arrow'+direcao;b.setAttribute('aria-label',b.title)
      moverLupa.append(b)
    }
    moverLupa.hidden=true
    toggle=barra.querySelector('[data-a=direcoes]')
    toggle.setAttribute('aria-expanded','false')
    barra.append(moverLupa)
  }
  const [frontal,rasante]=quadro.querySelectorAll('.legendasLuz span')
  function comparar(valor){
    divisao=limite(valor,0,1)
    pintar()
  }
  const arrastar=e=>comparar((e.clientX-quadro.getBoundingClientRect().left)/w)
  linha.onpointerdown=e=>{
    ponteiro=e.pointerId
    linha.setPointerCapture(ponteiro)
    alca.focus({preventScroll:true})
    arrastar(e)
  }
  linha.onpointermove=e=>{if(e.pointerId===ponteiro)arrastar(e)}
  linha.onlostpointercapture=()=>{ponteiro=null}
  alca.onkeydown=e=>{
    const passos={ArrowLeft:-.03,ArrowRight:.03,ArrowUp:.03,ArrowDown:-.03,Home:-1,End:1}
    if(!(e.key in passos))return
    e.preventDefault()
    comparar(Number(alca.getAttribute('aria-valuenow'))/100+passos[e.key])
  }

  // O sol corre pelo aro. A sombra de cada grão cai para o lado oposto.
  function girar(novo){
    const delta=Math.atan2(Math.sin(novo-ang),Math.cos(novo-ang))
    ang=novo;girado+=Math.abs(delta)
    const graus=Math.round(((-ang*180/Math.PI)%360+360)%360)
    sol.setAttribute('aria-valuenow',graus)
    sol.setAttribute('aria-valuetext','Luz a '+graus+' graus')
    aoGirar?.(girado,p.zona)
    pintar()
  }
  sol.onpointerdown=e=>{
    giro=e.pointerId
    sol.setPointerCapture(giro)
    sol.focus({preventScroll:true})
    e.stopPropagation()
  }
  sol.onpointermove=e=>{
    if(e.pointerId!==giro)return
    const q=quadro.getBoundingClientRect()
    girar(Math.atan2(e.clientY-q.top-vidro.y,e.clientX-q.left-vidro.x))
  }
  sol.onlostpointercapture=()=>{giro=null}
  sol.onkeydown=e=>{
    const passo={ArrowLeft:-.2,ArrowUp:-.2,ArrowRight:.2,ArrowDown:.2}[e.key]
    if(!passo)return
    e.preventDefault();e.stopPropagation()
    girar(ang+passo)
  }

  function desenhar(agora){
    if(!ativos||!temObra())return
    let d=Math.min(devicePixelRatio,leve?1:1.7)
    w=quadro.clientWidth;h=quadro.clientHeight
    if(!w||!h)return
    if(tela.width!==Math.round(w*d)||tela.height!==Math.round(h*d)){
      tela.width=Math.round(w*d);tela.height=Math.round(h*d)
    }
    c.setTransform(d,0,0,d,0,0)
    if(viagem){
      const t=p.reduzido?1:limite((agora-viagem.inicio)/viagem.duracao,0,1)
      const u=t*t*(3-2*t)
      for(const eixo of ['x','y']){
        centro[eixo]=viagem.de[eixo]*(1-u)+viagem.para[eixo]*u
        foco[eixo]=viagem.foco[eixo]*(1-u)+viagem.para[eixo]*u
      }
      if(t===1)viagem=null
    }
    if(transicao){
      const t=p.reduzido?1:limite((agora-transicao.inicio)/760,0,1)
      elev=transicao.de+(transicao.para-transicao.de)*t*t*(3-2*t)
      if(t===1)transicao=null
    }
    const topo=dividida?52:0
    larg=Math.max(w,h*W/H)*zoom;altu=larg*H/W
    left=limite(w/2-foco.x*larg,w-larg,0)
    top=limite((h+topo)/2-foco.y*altu,h-altu,0)
    // O aro cabe no quadro mesmo ao examinar a borda da pintura. O ponto
    // amostrado pelo vidro continua a acompanhar a mão no trecho ampliado.
    const px=centro.x*larg+left,py=centro.y*altu+top
    r=Math.max(1,Math.min(w*.29,(h-topo)*.38,196,(h-topo)/2-27))
    const margem=r+25
    const x=lupa?limite(px,margem,w-margem):px
    const y=lupa?limite(py,topo+margem,h-margem):py
    vidro={x,y}
    // A divisão acompanha a lente até o visitante arrastar a alça.
    const corte=limite(divisao===null?x:divisao*w,0,w)
    if(dividida){
      linha.style.left=corte+'px'
      alca.style.left=(limite(corte,24,w-24)-corte)+'px'
      frontal.style.visibility=corte<frontal.offsetWidth+42?'hidden':''
      rasante.style.visibility=w-corte<rasante.offsetWidth+42?'hidden':''
      const parte=Math.round(corte/w*100)
      alca.setAttribute('aria-valuenow',parte)
      alca.setAttribute('aria-valuetext',parte+'% frontal e '+(100-parte)+'% rasante')
    }
    const k=2.65
    const mx=limite(px,left+r/k,left+larg-r/k),my=limite(py,top+r/k,top+altu-r/k)
    const luzes=relevo()
    if(luzes)luzes(c,tela.width,tela.height,{
      quadro:[left*d,top*d,larg*d,altu*d],lente:lupa?[x*d,y*d,r*d,k]:null,
      alvo:[mx*d,my*d],corte:dividida?corte*d:-1,elev,ang})
    else simples(k,x,y,mx,my,corte)
    aro.hidden=!lupa
    sol.hidden=!luzes||!lupa||(!dividida&&elev>.55)
    if(lupa){
      aro.style.width=aro.style.height=2*r+18+'px'
      aro.style.transform=`translate(${x-r-9}px,${y-r-9}px)`
      sol.style.transform=`translate(${x+Math.cos(ang)*(r+4)-22}px,${y+Math.sin(ang)*(r+4)-22}px)`
    }
    marcas.forEach((b,i)=>{
      const mx=left+zonas[i].x*larg,alvo=top+zonas[i].y*altu
      const altura=i===2?58:Math.max(54,.117*altu+32),my=alvo-altura
      b.hidden=i===p.zona||mx<30||mx>w-30||my<topo+30||alvo>h-8||dividida&&Math.abs(mx-corte)<38||lupa&&Math.hypot(mx-x,limite(y,my,alvo)-y)<r+48
      b.style.setProperty('--haste',(altura-35)+'px')
      b.style.left=mx+'px';b.style.top=my+'px'
    })
    aoPintar?.({x,y,r,ang,sol:!sol.hidden,pontos:zonas.map(z=>[left+z.x*larg,top+z.y*altu]),w,h})
    if(viagem||transicao)pintar()
  }
  // Desenho sem WebGL, com a luz rasante fixa à esquerda.
  function simples(k,x,y,mx,my,corte){
    function aplicar(zoomLente,luz){
      const {base,detalhe}=camada(luz)
      c.save()
      if(zoomLente!==1){c.translate(x,y);c.scale(k,k);c.translate(-mx,-my)}
      c.drawImage(base,left,top,larg,altu)
      c.translate(left,top);c.scale(larg/W,altu/H)
      c.drawImage(detalhe,990,460,250,260)
      c.restore()
    }
    function compor(zoomLente){
      aplicar(zoomLente,dividida?0:Number(elev<.5))
      if(dividida){c.save();c.beginPath();c.rect(corte,0,w,h);c.clip();aplicar(zoomLente,1);c.restore()}
    }
    compor(1)
    if(!lupa)return
    c.fillStyle='#0f080766';c.fillRect(0,0,w,h)
    c.save();c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.clip();compor(k);c.restore()
  }
  const pintar=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(desenhar)}
  function mover(x,y){
    if(!Number.isFinite(x+y))return
    viagem=null
    centro.x=limite(x,0,1);centro.y=limite(y,0,1)
    if(!lupa){foco={...centro}}
    else{
      // O vidro segue o dedo. Perto da borda, desloque o mural com ele.
      const margem=r+25, topo=dividida?52:0
      const px=centro.x*larg+left,py=centro.y*altu+top
      const dx=px-limite(px,margem,w-margem),dy=py-limite(py,topo+margem,h-margem)
      if(dx)foco.x=limite((w/2-left+dx)/larg,0,1)
      if(dy)foco.y=limite(((h+topo)/2-top+dy)/altu,0,1)
    }
    aoMover?.(centro.x,centro.y)
    pintar()
  }
  const dedos=new Map()
  const distancia=()=>{const [a,b]=[...dedos.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
  tela.onpointerdown=e=>{
    if(!larg||dedos.size>=2)return
    tela.setPointerCapture(e.pointerId)
    dedos.set(e.pointerId,{x:e.clientX,y:e.clientY})
    if(dedos.size===2){arraste={base:Math.max(10,distancia()),zoom};return}
    arraste={x:e.clientX,y:e.clientY,cx:centro.x,cy:centro.y,movido:false}
  }
  tela.onpointermove=e=>{
    if(!dedos.has(e.pointerId)||!arraste)return
    dedos.set(e.pointerId,{x:e.clientX,y:e.clientY})
    if(dedos.size===2){zoom=limite(arraste.zoom*distancia()/arraste.base,1,3);comando('zoom');return}
    const dx=e.clientX-arraste.x,dy=e.clientY-arraste.y
    if(!arraste.movido && Math.hypot(dx,dy)<3)return
    arraste.movido=true
    const sinal=lupa?1:-1
    mover(arraste.cx+sinal*dx/larg,arraste.cy+sinal*dy/altu)
  }
  tela.onpointerup=e=>{
    if(dedos.has(e.pointerId)&&dedos.size===1&&arraste&&!arraste.movido){
      const q=tela.getBoundingClientRect()
      mover((e.clientX-q.left-left)/larg,(e.clientY-q.top-top)/altu)
    }
  }
  tela.onlostpointercapture=e=>{
    dedos.delete(e.pointerId)
    const [restante]=dedos.values()
    arraste=restante?{...restante,cx:centro.x,cy:centro.y,movido:true}:null
  }
  tela.onwheel=e=>{
    if(e.ctrlKey||!e.deltaY)return
    if(e.shiftKey||document.activeElement===tela){
      e.preventDefault();zoom=limite(zoom-Math.sign(e.deltaY)*.25,1,3);comando('zoom')
    }
  }
  function centralizar(animar,duracao=520){
    const para=zonas[p.zona]
    divisao=null
    if(animar&&!p.reduzido&&larg){
      viagem={de:{...centro},foco:{...foco},para,inicio:performance.now(),duracao}
    }else{viagem=null;centro={...para};foco={...para}}
  }
  function acender(){
    const para=p.luz?0:1
    if(p.reduzido){elev=para;transicao=null}
    else if(elev!==para)transicao={de:elev,para,inicio:performance.now()}
  }
  function comando(a){
    if(a==='dividir'){dividida=true;lupa=true;divisao=null}
    if(a==='iluminar'){dividida=false;acender()}
    if(a==='zona'){lupa=true;centralizar(true)}
    if(a==='direcoes'){
      moverLupa.hidden=!moverLupa.hidden
      toggle.setAttribute('aria-expanded',!moverLupa.hidden)
    }
    quadro.classList.toggle('duas',dividida)
    if(a==='mais'||a==='menos')zoom=limite(zoom+(a==='mais'?.5:-.5),1,3)
    if(a==='lupa')lupa=!lupa
    if(a==='centro'){centralizar(true);lupa=true;zoom=1}
    if(['mais','menos','zoom','lupa'].includes(a)){
      if(viagem)centralizar(false)
      foco={...centro}
    }
    if(a.startsWith('Arrow'))mover(centro.x+((a==='ArrowRight')-(a==='ArrowLeft'))*30/larg,centro.y+((a==='ArrowDown')-(a==='ArrowUp'))*30/altu)
    if(barra){
      document.querySelector('#escala').textContent=(zoom*(lupa?2.65:1)).toLocaleString('pt-BR',{maximumFractionDigits:1})+'×'
      barra.querySelector('[data-a="lupa"]').setAttribute('aria-pressed',lupa)
      barra.querySelector('[data-a="menos"]').disabled=zoom<=1
      barra.querySelector('[data-a="mais"]').disabled=zoom>=3
      const dica=document.querySelector('#comoOlhar')
      if(!dividida)dica.textContent=!lupa?'Arraste o mural ou toque na lupa para ampliar.':
        p.luz&&relevo()?zonas[p.zona].girar:'Arraste a lupa. A luz rasante realça o relevo.'
    }
    pintar()
  }
  tela.onkeydown=e=>{
    if(e.key.startsWith('Arrow')||['+','-','='].includes(e.key)){e.preventDefault();comando(e.key==='-'?'menos':['+','='].includes(e.key)?'mais':e.key)}
  }
  const ro=new ResizeObserver(pintar);ro.observe(quadro)
  pronta.then(()=>{if(ativos)comando('nada')},()=>{if(ativos)tela.setAttribute('aria-label',alt)})
  sol.setAttribute('aria-valuenow',153)
  if(inicio){comando('iluminar');foco={...inicio}}
  else comando('centro')
  return {comando,girar,angulo:()=>ang,viajar(duracao){centralizar(true,duracao);pintar()},parar(){ativos=false;ro.disconnect();cancelAnimationFrame(frame);cache=[]}}
}
export {pronta,alt}