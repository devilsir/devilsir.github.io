import {alt as descricaoObra,moldura} from './cena.mjs'
import {botao,icone} from './icones.mjs'
import {cores} from './conteudo.mjs'

const detalhes=[
  [.15,.59,3.1,'Da varanda','Siga o vermelho do tecido até a multidão que desce para o cais.'],
  [.34,.26,3.1,'A cidade em camadas','Os arcos se repetem pela encosta. Lá em cima, a cúpula azul já anuncia o mar.'],
  [.36,.52,4.1,'Vento nas velas','Repare nas dobras cor de mel. De que lado vem a luz?'],
  [.746,.42,3.3,'Um caminho de ouro','As pinceladas se afastam umas das outras à medida que o reflexo se aproxima do cais.'],
  [.595,.69,4.2,'Um traço fora do ritmo','O branco atravessa o movimento das ondas. Será que sempre esteve ali?']
]

export function galeria(reduzido){
  const vista=document.createElement('dialog')
  vista.id='vista'
  vista.setAttribute('aria-label','Contemplação do mural')
  vista.innerHTML=`<div class="janelaArte" tabindex="0" aria-label="Explore com as setas e as teclas mais e menos.">
    <div class="inteiro"><img src="./arte/festa.webp" alt="${descricaoObra}" draggable="false"><canvas width="1859" height="846" aria-hidden="true"></canvas></div></div>
    ${botao('voltar','Voltar','close')}
    <aside class="detalhe" hidden aria-live="polite"></aside>
    <div class="botoesArte">
    ${botao('afastar','','minus','','Diminuir ampliação')}${botao('enquadrar','','full','','Ver a obra inteira')}${botao('aproximar','','plus','','Aumentar ampliação')}
    <div class="roteiros">${botao('percurso','Percorrer a obra','passeio')}${botao('quimica','Química das cores','paleta')}</div>
    <div class="passagem" hidden>${botao('anterior','','back','','Detalhe anterior')}<span></span>${botao('seguinte','','arrow','','Próximo detalhe')}</div></div>`
  document.body.append(vista)
  moldura('#vista canvas')
  const el=s=>vista.querySelector(s),janela=el('.janelaArte'),arte=el('.inteiro')
  const limite=(x,a,b)=>Math.min(b,Math.max(a,x))
  let rota=detalhes
  let escala=1,x=.5,y=.5,i=-1,base,larg,alt,anterior,largJanela,altJanela
  function posicionar(animar=false){
    const w=janela.clientWidth,h=janela.clientHeight
    if(!w||!h)return
    largJanela=w;altJanela=h
    base=Math.min(w,h*1859/846)
    larg=base*escala;alt=larg*846/1859
    // Redimensionar a janela não deve apagar o ponto da visita guiada.
    const cx=larg<=w?.5:limite(x,w/2/larg,1-w/2/larg)
    const cy=alt<=h?.5:limite(y,h/2/alt,1-h/2/alt)
    if(i<0){x=cx;y=cy}
    arte.style.transition=animar&&!reduzido?'transform .72s cubic-bezier(.2,.72,.25,1)':'none'
    arte.style.width=base+'px'
    arte.style.transform=`translate3d(${w/2-cx*larg}px,${h/2-cy*alt}px,0) scale(${escala})`
    el('[data-a=afastar]').disabled=escala<=1
    el('[data-a=aproximar]').disabled=escala>=7
    janela.classList.toggle('ampliada',escala>1)
  }
  function mostrar(n){
    i=n
    el('.detalhe').hidden=el('.passagem').hidden=i<0
    el('.roteiros').hidden=i>=0
    vista.classList.toggle('passeando',i>=0)
    if(i>=0){
      const quimica=rota===cores,[cx,cy,k,titulo]=rota[i],descricao=rota[i].at(-1)
      el('.detalhe').innerHTML=quimica?`<div class="pigmento" style="--cor:${rota[i][5]}"><i></i><div><h2>${titulo}</h2><b>${rota[i][4]}</b></div></div><p>${descricao}</p><p class="ressalva">Pigmentos possíveis para uma obra fictícia. No museu, espectroscopia Raman e fluorescência de raios X confirmariam.</p>`:`<h2>${titulo}</h2><p>${descricao}</p>`
      el('.passagem span').textContent=(i+1)+' / '+rota.length
      const fim=i===rota.length-1,b=el('[data-a=seguinte]')
      b.innerHTML=icone(fim?'check':'arrow')
      b.title=fim?'Concluir percurso':'Próximo detalhe'
      b.setAttribute('aria-label',b.title)
      x=cx;y=cy;escala=k
    }else{x=y=.5;escala=1}
    posicionar(true)
  }
  function ampliar(n,px=janela.clientWidth/2,py=janela.clientHeight/2,animar=true){
    const nova=limite(n,1,7)
    x+=(px-janela.clientWidth/2)/larg*(1-escala/nova)
    y+=(py-janela.clientHeight/2)/alt*(1-escala/nova)
    escala=nova;posicionar(animar)
  }
  vista.onclick=e=>{
    const a=e.target.closest('button')?.dataset.a
    if(a==='voltar')vista.close()
    if(a==='enquadrar')mostrar(-1)
    if(a==='afastar'||a==='aproximar')ampliar(escala*(a==='afastar'?1/1.5:1.5))
    const comeca=a==='percurso'||a==='quimica'
    if(comeca)rota=a==='quimica'?cores:detalhes
    if(comeca||['anterior','seguinte'].includes(a)){
      mostrar(comeca?0:a==='anterior'?i-1:i===rota.length-1?-1:i+1)
      if(i<0)el(rota===cores?'[data-a=quimica]':'[data-a=percurso]').focus({preventScroll:true})
      else if(comeca)el('[data-a=seguinte]').focus({preventScroll:true})
    }
  }
  vista.onkeydown=e=>{
    if(['+','=','-'].includes(e.key))ampliar(escala*(e.key==='-'?1/1.5:1.5))
    else if(e.key.startsWith('Arrow')){
      x+=((e.key==='ArrowRight')-(e.key==='ArrowLeft'))*54/larg
      y+=((e.key==='ArrowDown')-(e.key==='ArrowUp'))*54/alt
      posicionar()
    }else return
    e.preventDefault()
  }
  janela.onwheel=e=>{
    if(e.ctrlKey)return
    e.preventDefault()
    ampliar(escala*Math.exp(-e.deltaY*.002),e.offsetX,e.offsetY,false)
  }
  const dedos=new Map()
  function gesto(){
    const [a,b=a]=dedos.values()
    return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}
  }
  janela.onpointerdown=e=>{
    if(dedos.size>=2)return
    janela.setPointerCapture(e.pointerId)
    dedos.set(e.pointerId,{x:e.offsetX,y:e.offsetY})
    anterior=gesto()
  }
  janela.onpointermove=e=>{
    if(!dedos.has(e.pointerId))return
    dedos.set(e.pointerId,{x:e.offsetX,y:e.offsetY})
    const g=gesto()
    x-=(g.x-anterior.x)/larg;y-=(g.y-anterior.y)/alt
    ampliar(escala*g.d/anterior.d,g.x,g.y,false)
    anterior=g
  }
  janela.onlostpointercapture=e=>{
    dedos.delete(e.pointerId)
    if(dedos.size)anterior=gesto()
  }
  janela.ondblclick=e=>ampliar(escala>1?1:3,e.offsetX,e.offsetY)
  const ro=new ResizeObserver(()=>{
    // A legenda abre espaço para a imagem. Não interrompa o movimento inicial.
    if(largJanela!==janela.clientWidth||altJanela!==janela.clientHeight)posicionar()
  })
  vista.onclose=()=>{ro.disconnect();vista.remove()}
  vista.showModal()
  posicionar()
  ro.observe(janela)
}
