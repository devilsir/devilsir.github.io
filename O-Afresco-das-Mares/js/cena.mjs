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
  return granulos.map(g=>[...g,limiar()])
}
export function veio(c,luz=0,fracao=1){
  sementes??=gerarGraos()
  const granulos=fracao>=1?sementes:sementes.filter(g=>g[4]<fracao)
  c.save()
  for(const [x,y,r] of granulos){
    c.fillStyle=luz?'#0b091bbb':'#30334840'
    c.fillRect(x-r+r*(luz?2.8:.45),y-r+r*(luz?1.7:.4),2*r,2*r)
  }
  for(const [x,y,r,n] of granulos){
    c.save();c.translate(x,y);c.rotate(n*3)
    c.fillStyle=n<.25?'#b5c0c2':n<.64?'#f9f6df':'#e4e1ce'
    c.scale(r,r)
    c.beginPath();c.moveTo(-.9,-.58);c.lineTo(-.15,-1);c.lineTo(1,-.67)
    c.lineTo(.82,.53);c.lineTo(.16,1);c.lineTo(-1,.65);c.closePath();c.fill()
    c.fillStyle=luz?'#fffbe2':'#ffffffbc'
    c.beginPath();c.moveTo(-.9,-.58);c.lineTo(-.15,-1);c.lineTo(1,-.67);c.lineTo(.17,-.17);c.fill()
    c.fillStyle=luz?'#937653':'#b8b7ae'
    c.beginPath();c.moveTo(.17,-.17);c.lineTo(1,-.67);c.lineTo(.82,.53);c.lineTo(.16,1);c.fill()
    c.restore()
  }
  c.restore()
}
export function salao(final=false){
  return `<div class="ambiente ${final?'tarde':''}"><div class="arquitetura">
  <div class="pintura"><img src="./arte/festa.webp" alt="${alt}"><canvas width="1859" height="846" aria-hidden="true"></canvas><i class="sol"></i></div>
  <div class="luzJanela"></div><div class="reflexo"></div></div></div>`
}
export function moldura(seletor='.pintura canvas'){
  veio(document.querySelector(seletor).getContext('2d'))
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
  let centro={...zonas[p.zona]}, zoom=1, cache=[],arraste=null,ativos=true,lupa=true
  let w,h,larg,altu,left,top,r,frame,dividida=false
  const limite=(n,lo,hi)=>Math.max(lo,Math.min(hi,n))
  // Só há grãos nesta área. A resolução extra fica restrita ao recorte.
  function camada(luz){
    if(cache[luz])return cache[luz]
    const a=document.createElement('canvas'),d=navigator.hardwareConcurrency<=4?3:5
    a.width=250*d;a.height=260*d
    const g=a.getContext('2d')
    g.scale(d,d);g.translate(-990,-460);veio(g,luz)
    return cache[luz]={base:superficie(luz),detalhe:a}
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
  quadro.append(moverLupa)
  function desenhar(){
    if(!ativos||!obra.naturalWidth)return
    let d=Math.min(devicePixelRatio, navigator.hardwareConcurrency<=4?1:1.7)
    w=quadro.clientWidth;h=quadro.clientHeight
    if(!w||!h)return
    if(tela.width!==Math.round(w*d)||tela.height!==Math.round(h*d)){
      tela.width=Math.round(w*d);tela.height=Math.round(h*d)
    }
    let c=tela.getContext('2d');c.setTransform(d,0,0,d,0,0)
    larg=Math.max(w,h*W/H)*zoom;altu=larg*H/W
    left=Math.min(0,Math.max(w-larg,w/2-centro.x*larg))
    top=Math.min(0,Math.max(h-altu,h/2-centro.y*altu))
    const x=centro.x*larg+left,y=centro.y*altu+top
    r=Math.min(w*.28,h*.32,184,Math.max(70,h-y-84))
    function aplicar(k,luz){
      const {base,detalhe}=camada(luz)
      c.save()
      c.translate(x,y);c.scale(k,k);c.translate(-x,-y)
      c.drawImage(base,left,top,larg,altu)
      c.translate(left,top);c.scale(larg/W,altu/H)
      c.drawImage(detalhe,990,460,250,260)
      c.restore()
    }
    function pintar(k){
      aplicar(k,dividida?0:p.luz)
      if(dividida){
        c.save();c.beginPath();c.rect(x,0,w,h);c.clip();aplicar(k,1);c.restore()
        c.fillStyle='#fff0bdcc';c.fillRect(x,0,1.5,h)
      }
    }
    pintar(1)
    const feixe=c.createLinearGradient(0,h,w,0)
    let faixa=p.vistos.filter(v=>v===3).length
    feixe.addColorStop(0,'#150b0322');feixe.addColorStop(.2,'#29120521')
    feixe.addColorStop(.21,'#ffbf501e');feixe.addColorStop(.36-faixa*.04,'#ffca5225')
    feixe.addColorStop(.38-faixa*.04,'#25180517');feixe.addColorStop(1,'#150d073f')
    if(!dividida){c.fillStyle=feixe;c.fillRect(0,0,w,h)}
    if(lupa){
      c.save();c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.clip();pintar(2.65)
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
      const mx=left+zonas[i].x*larg,my=top+zonas[i].y*altu
      b.hidden=mx<24||mx>w-24||my<24||my>h-24||lupa&&Math.hypot(mx-x,my-y)<r+24
      b.style.left=mx+'px';b.style.top=my+'px'
    })
  }
  const pintar=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(desenhar)}
  function mover(x,y){
    if(!Number.isFinite(x+y))return
    centro.x=limite(x,0,1);centro.y=limite(y,0,1);pintar()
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
  tela.onlostpointercapture=e=>{dedos.delete(e.pointerId);arraste=null}
  tela.onwheel=e=>{
    if(e.ctrlKey||!e.deltaY)return
    if(e.shiftKey||document.activeElement===tela){
      e.preventDefault();zoom=limite(zoom-Math.sign(e.deltaY)*.25,1,3);comando('zoom')
    }
  }
  function comando(a){
    if(a==='dividir'){dividida=true;lupa=true;centro={...zonas[p.zona]}}
    if(a==='iluminar')dividida=false
    if(a==='zona')centro={...zonas[p.zona]}
    quadro.classList.toggle('duas',dividida)
    if(a==='mais'||a==='menos')zoom=Math.max(1,Math.min(3,zoom+(a==='mais'?.5:-.5)))
    if(a==='lupa')lupa=!lupa
    if(a==='centro'){centro={...zonas[p.zona]};lupa=true;zoom=1}
    if(a.startsWith('Arrow'))mover(centro.x+((a==='ArrowRight')-(a==='ArrowLeft'))*30/larg,centro.y+((a==='ArrowDown')-(a==='ArrowUp'))*30/altu)
    document.querySelector('#escala').textContent=(zoom*(lupa?2.65:1)).toLocaleString('pt-BR',{maximumFractionDigits:1})+'×'
    document.querySelector('[data-a="lupa"]').setAttribute('aria-pressed',lupa)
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

