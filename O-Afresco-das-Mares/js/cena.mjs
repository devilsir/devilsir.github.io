import {zonas} from './conteudo.mjs'
export const obra = new Image()
obra.src='./arte/festa.webp'
const W=1859,H=846
export const alt='Festa à beira-mar ao entardecer. Músicos e figuras em carmim descem dos terraços. Entre os barcos e o reflexo do sol, um veio branco atravessa o azul.'
export function sorte(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
let sementes
function gerarGraos(){
  const rand=sorte(71)
  const ramos=[
    [[1018,485],[1045,506],[1040,515],[1076,538],[1081,558],[1104,578],[1100,589],[1115,600],[1147,611],[1162,637],[1181,646],[1190,672],[1212,701]],
    [[1101,584],[1073,594],[1060,614],[1040,615],[1021,634]],
    [[1143,611],[1163,595],[1170,580],[1207,571]],
    [[1081,554],[1100,544],[1108,520]]
  ]
  let granulos=[]
  ramos.forEach((p,j)=>{
    for(let i=1;i<p.length;i++){
      const [x,y]=p[i-1], dx=p[i][0]-x, dy=p[i][1]-y
      for(let k=0;k<Math.hypot(dx,dy)*7;k++){
        let u=rand(),esp=(j?.42:1)*(.14+Math.sin((i-1+u)*Math.PI/(p.length-1)))
        let raio=esp*(.28+rand()**3*2.3),d=(rand()-.5)*(rand()<.18?32:9)*esp
        granulos.push([x+dx*u+d+Math.sin(u*15),y+dy*u+d*.3+Math.sin(u*10)*2,raio,rand()])
      }
    }
  })
  const limiar=sorte(409)
  granulos.push([1101,584,2.4,.72])
  // Pequenos núcleos aparecem primeiro. Os ramos mais finos crescem depois.
  return granulos.map(g=>{
    const [x,y]=g
    const distancia=Math.min(Math.hypot(x-1101,y-582),Math.hypot(x-1147,y-611)+12,Math.hypot(x-1052,y-524)+24)
    return [...g,distancia===0?0:Math.min(.82,distancia/176+limiar()*.32)]
  })
}
export function veio(c,luz=0,fracao=1){
  sementes??=gerarGraos()
  const granulos=fracao>=1?sementes:sementes.filter(g=>g[4]<fracao).map(([x,y,r,n,inicio])=>
    [x,y,r*Math.min(1,Math.sqrt((fracao-inicio)/.18)),n])
  c.save()
  c.fillStyle=luz?'#121129a1':'#30334840'
  for(const [x,y,r] of granulos){
    c.beginPath()
    c.ellipse(x+r*(luz?1.65:.36),y+r*(luz?1.16:.34),r*(luz?2.6:1.1),r*.93,.6,0,Math.PI*2)
    c.fill()
  }
  for(const [x,y,r,n] of granulos){
    c.save();c.translate(x,y);c.rotate(n*3)
    c.fillStyle=n<.25?'#b5c0c2':n<.64?'#f9f6df':'#e4e1ce'
    c.scale(r,r)
    c.beginPath();c.moveTo(-.9,-.58);c.lineTo(-.15,-1);c.lineTo(1,-.67)
    c.lineTo(.82,.53);c.lineTo(.16,1);c.lineTo(-1,.65);c.closePath();c.fill()
    c.fillStyle=luz?(n>.6?'#fffff8':'#fff0cd'):'#ffffffbc'
    c.beginPath();c.moveTo(-.9,-.58);c.lineTo(-.15,-1);c.lineTo(1,-.67);c.lineTo(.17,-.17);c.fill()
    c.fillStyle=luz?(n>.5?'#748594':'#b79a74'):'#b8b7ae'
    c.beginPath();c.moveTo(.17,-.17);c.lineTo(1,-.67);c.lineTo(.82,.53);c.lineTo(.16,1);c.fill()
    c.restore()
  }
  c.restore()
}
export function salao(final=false){
  // A luz se move no salão. As pinceladas e os depósitos ficam imóveis.
  const rand=sorte(432)
  const leve=navigator.hardwareConcurrency<=4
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
export function moldura(seletor='.pintura canvas'){
  veio(document.querySelector(seletor).getContext('2d'))
}
// Os recortes usam a mesma iluminação e os mesmos grãos vistos na inspeção.
let rasanteBase
export function detalhe(tela,i,largura){
  const c=tela.getContext('2d'),z=zonas[i],k=tela.width/largura
  c.save()
  c.translate(tela.width/2,tela.height/2)
  c.scale(k,k)
  c.translate(-z.x*W,-z.y*H)
  rasanteBase??=superficie(1)
  c.drawImage(rasanteBase,0,0)
  if(i===1)veio(c,1)
  c.restore()
}
function superficie(luz){
  let a=document.createElement('canvas')
  a.width=W;a.height=H
  const c=a.getContext('2d')
  c.drawImage(obra,0,0)
  let dados=c.getImageData(0,0,W,H),b=dados.data,rand=sorte(23)
  // Microcontraste lateral da trama. O relevo maior é desenhado separadamente.
  for(let i=b.length-4;i>4*W;i-=4){
    let grad=(b[i+1]-b[i-3])*.56+(b[i+1]-b[i-W*4+1])*.26
    let luzLocal=(rand()-.5)*(luz?38:13)+(luz?grad-12:0)
    for(let j=0;j<3;j++)b[i+j]+=luzLocal
  }
  c.putImageData(dados,0,0)
  return a
}
export function inspecao(p,selecionar){
  const quadro=document.querySelector('#quadro'), tela=quadro.querySelector('canvas')
  const barra=document.querySelector('.barraLupa')
  let centro={...zonas[p.zona]}, zoom=1, cache=[],arraste=null,ativos=true,lupa=true
  let w,h,larg,altu,left,top,r,frame,dividida=false
  let foco={...centro},viagem,transicao,luzAnterior=p.luz,divisao=null,ponteiro=null
  const linha=quadro.querySelector('.linhaLuz'),alca=linha.querySelector('button')
  const limite=(n,lo,hi)=>Math.max(lo,Math.min(hi,n))
  // Só há grãos nesta área. A resolução extra fica restrita ao recorte.
  function camada(luz){
    if(cache[luz])return cache[luz]
    const a=document.createElement('canvas'),d=navigator.hardwareConcurrency<=4?3:5
    a.width=250*d;a.height=260*d
    const g=a.getContext('2d')
    g.scale(d,d);g.translate(-990,-460);veio(g,luz)
    return cache[luz]={base:luz?(rasanteBase??=superficie(1)):superficie(0),detalhe:a}
  }
  const marcas=zonas.map((z,i)=>{
    let b=document.createElement('button')
    b.className='marca'; b.textContent='0'+(i+1);b.title=z.nome;b.setAttribute('aria-label','Examinar '+z.nome)
    quadro.append(b)
    b.onclick=()=>{selecionar(i);tela.focus({preventScroll:true})}
    return b
  })
  const moverLupa=document.createElement('div')
  moverLupa.className='direcoes'
  for(const [direcao,rotulo,seta] of [['Left','esquerda','←'],['Up','cima','↑'],['Down','baixo','↓'],['Right','direita','→']]){
    const b=document.createElement('button')
    b.textContent=seta;b.title='Mover para '+rotulo;b.dataset.a='Arrow'+direcao;b.setAttribute('aria-label',b.title)
    moverLupa.append(b)
  }
  moverLupa.hidden=true
  const toggle=barra.querySelector('[data-a=direcoes]')
  toggle.setAttribute('aria-expanded','false')
  barra.append(moverLupa)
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
  function desenhar(agora){
    if(!ativos||!obra.naturalWidth)return
    let d=Math.min(devicePixelRatio, navigator.hardwareConcurrency<=4?1:1.7)
    w=quadro.clientWidth;h=quadro.clientHeight
    if(!w||!h)return
    if(tela.width!==Math.round(w*d)||tela.height!==Math.round(h*d)){
      tela.width=Math.round(w*d);tela.height=Math.round(h*d)
    }
    let c=tela.getContext('2d');c.setTransform(d,0,0,d,0,0)
    if(viagem){
      const t=p.reduzido?1:limite((agora-viagem.inicio)/460,0,1)
      const u=t*t*(3-2*t)
      for(const eixo of ['x','y']){
        centro[eixo]=viagem.de[eixo]*(1-u)+viagem.para[eixo]*u
        foco[eixo]=viagem.foco[eixo]*(1-u)+viagem.para[eixo]*u
      }
      if(t===1)viagem=null
    }
    const topo=dividida?52:0
    larg=Math.max(w,h*W/H)*zoom;altu=larg*H/W
    left=limite(w/2-foco.x*larg,w-larg,0)
    top=limite((h+topo)/2-foco.y*altu,h-altu,0)
    // O aro cabe no quadro mesmo ao examinar a borda da pintura. O ponto
    // amostrado pelo vidro continua a acompanhar a mão no trecho ampliado.
    const px=centro.x*larg+left,py=centro.y*altu+top
    r=Math.max(1,Math.min(w*.29,(h-topo)*.39,192,(h-topo)/2-13))
    const margem=r+12
    const x=lupa?limite(px,margem,w-margem):px
    const y=lupa?limite(py,topo+margem,h-margem):py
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
    const mistura=transicao&&!p.reduzido?limite((agora-transicao.inicio)/480,0,1):1
    function aplicar(k,luz){
      const {base,detalhe}=camada(luz)
      c.save()
      if(k!==1){
        const mx=limite(px,left+r/k,left+larg-r/k)
        const my=limite(py,top+r/k,top+altu-r/k)
        c.translate(x,y);c.scale(k,k);c.translate(-mx,-my)
      }
      c.drawImage(base,left,top,larg,altu)
      if(luz){
        const obliqua=c.createLinearGradient(left,top,left+larg,top+altu*.4)
        obliqua.addColorStop(0,'#ffda8650');obliqua.addColorStop(.56,'#e8af5d14');obliqua.addColorStop(1,'#10113252')
        c.fillStyle=obliqua;c.fillRect(left,top,larg,altu)
      }
      c.translate(left,top);c.scale(larg/W,altu/H)
      c.drawImage(detalhe,990,460,250,260)
      c.restore()
    }
    function compor(k){
      if(transicao&&mistura<1&&!dividida){
        aplicar(k,transicao.de)
        c.globalAlpha=mistura
      }
      aplicar(k,dividida?0:p.luz)
      c.globalAlpha=1
      if(dividida){
        c.save();c.beginPath();c.rect(corte,0,w,h);c.clip();aplicar(k,1);c.restore()
      }
    }
    compor(1)
    if(transicao&&mistura<1){
      const pos=(p.luz?mistura:1-mistura)*(w+h*.24+w*.54)-w*.27
      const feixe=c.createLinearGradient(pos-w*.26,0,pos+w*.26,h*.12)
      feixe.addColorStop(0,'#ffd99400');feixe.addColorStop(.5,'#ffdb9044');feixe.addColorStop(1,'#ffeabb00')
      c.fillStyle=feixe;c.fillRect(0,0,w,h)
    }
    if(lupa){
      const sombra=c.createRadialGradient(x,y,r,x,y,Math.max(r+1,w,h))
      sombra.addColorStop(0,'#110c0508');sombra.addColorStop(1,'#0f080786')
      c.fillStyle=sombra;c.fillRect(0,0,w,h)
      c.save();c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.clip();compor(2.65)
      let vidro=c.createRadialGradient(x,y,r*.75,x,y,r)
      vidro.addColorStop(0,'#1b100000');vidro.addColorStop(1,'#120d0a70')
      c.fillStyle=vidro;c.fillRect(0,0,w,h)
      const brilho=c.createLinearGradient(x-r,y-r,x+r*.12,y+r*.1)
      brilho.addColorStop(0,'#fff8d451');brilho.addColorStop(.3,'#fff8d413');brilho.addColorStop(.55,'#fff8d400')
      c.fillStyle=brilho;c.fillRect(0,0,w,h);c.restore()
      c.save();c.translate(x,y);c.shadowColor='#130800ad';c.shadowBlur=13;c.shadowOffsetY=6
      for(let [offset,cor,linha] of [[4,'#312012',9],[6,'#dabe84',3],[2,'#806136',3],[0,'#ffedbc',1.5]]){
        c.strokeStyle=cor;c.lineWidth=linha;c.beginPath();c.arc(0,0,r+offset,0,7);c.stroke()
        c.shadowBlur=c.shadowOffsetY=0
      }
      for(let i=0;i<72;i++){
        c.rotate(Math.PI/36);c.fillStyle='#fff1cbb0';c.fillRect(-.5,r-3-(i%6?0:6),1,i%6?3:9)
      }
      c.restore()
    }
    marcas.forEach((b,i)=>{
      const mx=left+zonas[i].x*larg,alvo=top+zonas[i].y*altu
      const altura=i===2?58:Math.max(54,.117*altu+32),my=alvo-altura
      b.hidden=i===p.zona||mx<30||mx>w-30||my<topo+30||alvo>h-8||dividida&&Math.abs(mx-corte)<38||lupa&&Math.hypot(mx-x,limite(y,my,alvo)-y)<r+40
      b.style.setProperty('--haste',(altura-35)+'px')
      b.style.left=mx+'px';b.style.top=my+'px'
    })
    if(mistura>=1)transicao=null
    if(viagem||transicao)pintar()
  }
  const pintar=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(desenhar)}
  function mover(x,y){
    if(!Number.isFinite(x+y))return
    viagem=null
    centro.x=limite(x,0,1);centro.y=limite(y,0,1)
    if(!lupa){foco={...centro}}
    else{
      // O vidro segue o dedo. Perto da borda, desloque o mural com ele.
      const margem=r+12, topo=dividida?52:0
      const px=centro.x*larg+left,py=centro.y*altu+top
      const dx=px-limite(px,margem,w-margem),dy=py-limite(py,topo+margem,h-margem)
      if(dx)foco.x=limite((w/2-left+dx)/larg,0,1)
      if(dy)foco.y=limite(((h+topo)/2-top+dy)/altu,0,1)
    }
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
    if(dedos.has(e.pointerId)&&dedos.size===1&&arraste&&!arraste.movido)
      mover((e.offsetX-left)/larg,(e.offsetY-top)/altu)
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
  function centralizar(animar){
    const para=zonas[p.zona]
    divisao=null
    if(animar&&!p.reduzido&&larg){
      viagem={de:{...centro},foco:{...foco},para,inicio:performance.now()}
    }else{viagem=null;centro={...para};foco={...para}}
  }
  function comando(a){
    if(a==='dividir'){dividida=true;lupa=true;divisao=null;transicao=null}
    if(a==='iluminar'){
      if(!dividida&&!p.reduzido&&luzAnterior!==p.luz)transicao={de:luzAnterior,inicio:performance.now()}
      dividida=false
    }
    luzAnterior=p.luz
    if(a==='zona'){lupa=true;centralizar(true)}
    if(a==='direcoes'){
      moverLupa.hidden=!moverLupa.hidden
      toggle.setAttribute('aria-expanded',!moverLupa.hidden)
    }
    quadro.classList.toggle('duas',dividida)
    if(a==='mais'||a==='menos')zoom=Math.max(1,Math.min(3,zoom+(a==='mais'?.5:-.5)))
    if(a==='lupa')lupa=!lupa
    if(a==='centro'){centralizar(true);lupa=true;zoom=1}
    if(['mais','menos','zoom','lupa'].includes(a)){
      if(viagem)centralizar(false)
      foco={...centro}
    }
    if(a.startsWith('Arrow'))mover(centro.x+((a==='ArrowRight')-(a==='ArrowLeft'))*30/larg,centro.y+((a==='ArrowDown')-(a==='ArrowUp'))*30/altu)
    document.querySelector('#escala').textContent=(zoom*(lupa?2.65:1)).toLocaleString('pt-BR',{maximumFractionDigits:1})+'×'
    document.querySelector('[data-a="lupa"]').setAttribute('aria-pressed',lupa)
    const dica=document.querySelector('#comoOlhar')
    if(!dividida)dica.textContent=lupa?'Arraste a lupa. A luz rasante realça o relevo.':'Arraste o mural ou toque na lupa para ampliar.'
    document.querySelector('[data-a="menos"]').disabled=zoom<=1
    document.querySelector('[data-a="mais"]').disabled=zoom>=3
    pintar()
  }
  tela.onkeydown=e=>{
    if(e.key.startsWith('Arrow')||['+','-','='].includes(e.key)){e.preventDefault();comando(e.key==='-'?'menos':['+','='].includes(e.key)?'mais':e.key)}
  }
  const ro=new ResizeObserver(pintar);ro.observe(quadro)
  obra.decode().then(pintar).catch(()=>{if(ativos)quadro.setAttribute('aria-label',alt)})
  comando('centro')
  return {comando,parar(){ativos=false;ro.disconnect();cancelAnimationFrame(frame);cache=[]}}
}
