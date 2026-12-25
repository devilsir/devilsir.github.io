import {botao as btn,icone} from './icones.mjs'
import {inspecao,pronta} from './cena.mjs'
import {relevo} from './relevo.mjs'
import {cortes} from './poros.mjs'
import {parede} from './parede.mjs'
import {particulas} from './ions.mjs'
import {regua,moverRegua} from './agua.mjs'
import {equilibrio} from './modelo.mjs'
import {seletorEscalas,equacao,atualizarEquacao} from './lab.mjs'
import {sais} from './conteudo.mjs'

// Seis gestos nos mesmos controles da visita. Cada um termina com o que ele
// revela, então quem chega ao fim já viu a ideia inteira. Nada vai ao caderno.
const passos=[
  {cena:'mural',titulo:'Leve a lupa até o risco branco',texto:'Arraste o vidro pela pintura.',
    feito:'De frente, parece só mais uma pincelada. Falta olhar de lado.'},
  {cena:'mural',titulo:'Gire o sol em volta da lente',texto:'A luz agora vem de lado. Arraste o sol pelo aro e observe as sombras.',
    feito:'As sombras seguem a luz, então o branco tem relevo. Algo se formou por cima da tinta.'},
  {cena:'corte',titulo:'Seque a parede até surgirem cristais',texto:'Suspeita: água com sal dentro do reboco. Arraste a gota para a direita.',
    feito:'Abaixo de 10 mL, a água já não dissolve 1 g de sal. O que sobra vira cristal.'},
  {cena:'corte',titulo:'Desça até os íons',texto:'Troque a escala para ver por que o cristal se forma.',
    feito:'Em solução, cada íon anda cercado de água. Quando falta água, M⁺ e X⁻ se encaixam no cristal.'},
  {cena:'ions',titulo:'Devolva a água',texto:'Arraste a gota de volta para a esquerda.',
    feito:'A água cerca os íons e desmonta o cristal. O sal não sumiu: continua 1 g, agora dissolvido.'},
  {cena:'mural',titulo:'Que legenda as pistas sustentam?',texto:'Escolha uma placa.',
    feito:'Isso. As pistas apoiam a hipótese. A certeza só viria com a análise do material.'}
]
const placas=[
  ['É tinta branca da festa.','Tinta segue o desenho e não faz sombra própria. O veio faz.'],
  ['É compatível com um depósito de sal.',''],
  ['É sal, com certeza.','Quase. A maquete mostra que sal pode fazer isso, mas ninguém analisou o veio.']
]

export function rapido(p,{app,sair}){
  const reduzido=()=>p.reduzido
  app.innerHTML=`<section id="rapido" aria-label="Aprender a jogar">
  <div class="topoRapido"><small>Aprender a jogar</small><div class="trilha" role="img">${passos.map(()=>'<i></i>').join('')}</div>${btn('r-sair','Sair','close','','Voltar ao salão')}</div>
  <div class="palcoRapido">
    <div id="quadro"><canvas tabindex="0" role="img" aria-label="Lupa sobre o mural. Use as setas para mover."></canvas>
    <div class="legendasLuz" aria-hidden="true"><span></span><span></span></div><div class="linhaLuz"><button type="button" tabindex="-1"></button></div>
    <div class="aro" aria-hidden="true"></div><button type="button" class="solLente" role="slider" aria-label="Direção da luz" aria-valuemin="0" aria-valuemax="360" hidden>${icone('sun')}</button>
    <div class="alvoRapido" aria-hidden="true"><i></i></div></div>
    <div class="cenaParede" hidden><canvas class="corteRapido" role="img" aria-label="Corte da parede com sal"></canvas><canvas class="ionsRapido" role="img" aria-label="Íons e moléculas de água dentro do poro" hidden></canvas></div>
  </div>
  <div class="falaRapida"><div class="textoRapido"><span class="numero"></span><div><h2 tabindex="-1"></h2><p id="falaRapida" aria-live="polite"></p></div></div>
  <div class="controlesRapidos"></div>
  <div class="fila">${btn('r-ajuda','Mostrar como','aprender')}${btn('r-seguir','Continuar','arrow','ouro')}</div></div></section>`
  const raiz=app.querySelector('#rapido'),el=s=>raiz.querySelector(s)
  const estado={zona:1,luz:0,get reduzido(){return p.reduzido}}
  const palco=app.querySelector('.palcoRapido'),estreita=palco.clientWidth<palco.clientHeight*1.15
  palco.classList.toggle('estreita',estreita)
  const sal=sais[0],leve=navigator.hardwareConcurrency<=4
  let n=-1,concluido=false,volume=20,sentido=0,cena='mural',desenhar,micro,quadroAnim,tocando=false,parado=false,girado=0,seta=null
  raiz.addEventListener('pointerdown',()=>{tocando=true})
  const soltar=()=>{tocando=false}
  window.addEventListener('pointerup',soltar);window.addEventListener('pointercancel',soltar)

  const mural=inspecao(estado,()=>{},{pinos:false,inicio:{x:estreita?.505:.455,y:.5},
    aoGirar(total){girado=total;if(n===1&&total>2.1)concluir()},
    aoPintar({x,y,r,pontos,sol}){
      const [ax,ay]=pontos[1],alvo=el('.alvoRapido')
      alvo.hidden=n!==0||concluido
      alvo.style.transform=`translate(${ax}px,${ay}px)`
      el('.aro').classList.toggle('dica',n===1&&!concluido&&sol)
      if(n===0&&!concluido&&Math.hypot(ax-x,ay-y)<Math.max(34,r*.32))concluir()
    }})

  function animar(duracao,aCada,fim){
    cancelAnimationFrame(quadroAnim)
    if(reduzido()){aCada(1);fim?.();return}
    const inicio=performance.now()
    const passo=agora=>{
      if(parado)return
      const t=Math.min(1,Math.max(0,(agora-inicio)/duracao))
      aCada(t*t*(3-2*t))
      if(t<1)quadroAnim=requestAnimationFrame(passo)
      else fim?.()
    }
    quadroAnim=requestAnimationFrame(passo)
  }
  function ilustrar(){
    const b=equilibrio(volume)
    if(cena==='ions')micro.mostrar({...b,sal},reduzido())
    else if(cena==='corte')desenhar(b,{sentido:reduzido()?0:sentido})
    if(el('.equacao'))atualizarEquacao(raiz,b,sal,sentido)
    if(el('.regua'))moverRegua(raiz,volume)
  }
  function molhar(v){
    sentido=Math.sign(v-volume);volume=v
    ilustrar()
    clearTimeout(seta);seta=setTimeout(()=>{sentido=0;if(!parado&&cena!=='mural')ilustrar()},420)
    if(n===2&&volume<=6||n===4&&volume>=10)concluir()
  }
  function mudarCena(nova){
    if(nova===cena)return
    const antes=cena;cena=nova
    el('#quadro').inert=nova!=='mural'
    el('.cenaParede').hidden=nova==='mural'
    if(nova==='mural'){micro?.parar();return}
    const corte=el('.corteRapido'),ions=el('.ionsRapido')
    corte.hidden=nova!=='corte';ions.hidden=nova!=='ions'
    if(nova==='corte'){desenhar??=cortes([corte],leve?1.5:2);micro?.parar()}
    else micro??=particulas([ions],leve?1.5:2,estreita?520:720)
    ilustrar()
    // O mergulho atravessa a lente e desce pelas escalas.
    if(!reduzido()){
      const alvo=antes==='mural'?el('.cenaParede'):nova==='ions'?ions:corte
      alvo.animate([{clipPath:'circle(0% at 50% 46%)',transform:'scale(.82)',filter:'brightness(1.6)'},{clipPath:'circle(75% at 50% 46%)',transform:'none',filter:'none'}],{duration:950,easing:'cubic-bezier(.3,.7,.2,1)'})
    }
  }
  function mostrar(i){
    n=i;concluido=false
    cancelAnimationFrame(quadroAnim)
    const passo=passos[n]
    raiz.dataset.passo=n+1
    raiz.classList.remove('concluido')
    raiz.querySelectorAll('.trilha i').forEach((d,k)=>{d.className=k<n?'feito':k===n?'agora':''})
    el('.trilha').setAttribute('aria-label',`Passo ${n+1} de ${passos.length}`)
    el('.numero').textContent=n+1
    el('.falaRapida h2').textContent=passo.titulo
    el('#falaRapida').textContent=passo.texto
    el('[data-a=r-seguir]').hidden=true
    el('[data-a=r-ajuda]').hidden=n===5
    const painel=el('.controlesRapidos')
    painel.innerHTML=n===2||n===4?equacao()+regua(volume,10,[20,10,0],'Água na parede'):
      n===3?seletorEscalas():
      n===5?`<div class="placasRapidas">${placas.map(([t],k)=>btn('r-placa'+k,t)).join('')}</div>`:''
    if(el('.regua'))el('#volume').oninput=e=>{e.stopPropagation();cancelAnimationFrame(quadroAnim);molhar(Number(e.target.value))}
    if(n===3)for(const b of painel.querySelectorAll('.escalas button'))b.setAttribute('aria-pressed',b.dataset.a==='corte')
    mudarCena(passo.cena)
    if(n===1||n===5){estado.zona=1;estado.luz=1;mural.viajar(520);mural.comando('iluminar')}
    if(cena!=='mural')ilustrar()
    if(!reduzido())el('.falaRapida').animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:420,easing:'ease-out'})
    if(!tocando)el('.falaRapida h2').focus({preventScroll:true})
    if(n===1&&!relevo())pronta.then(()=>{if(n===1&&!relevo())concluir('Com a luz de lado, os grãos fazem sombra. O branco tem relevo: algo se formou por cima da tinta.')},()=>{})
  }
  function concluir(texto){
    if(concluido)return
    concluido=true
    raiz.classList.add('concluido')
    raiz.querySelectorAll('.trilha i')[n].className='feito'
    el('.numero').innerHTML=icone('check')
    el('#falaRapida').textContent=texto??passos[n].feito
    el('[data-a=r-ajuda]').hidden=true
    const seguir=el('[data-a=r-seguir]')
    seguir.hidden=false
    seguir.innerHTML=(n===5?'Concluir':'Continuar')+icone('arrow')
    el('.alvoRapido').hidden=true;el('.aro').classList.remove('dica')
    if(!reduzido())el('#falaRapida').animate([{opacity:0},{opacity:1}],{duration:380})
    if(!tocando)seguir.focus({preventScroll:true})
  }
  function ajudar(){
    if(n===0){estado.zona=1;mural.viajar(1500)}
    if(n===1){const de=mural.angulo();animar(2400,t=>mural.girar(de+t*Math.PI*1.25),()=>concluir())}
    if(n===2||n===4){const de=volume,para=n===2?4:14;animar(2600,t=>molhar(Math.round((de+(para-de)*t)*10)/10))}
    if(n===3)comando('ions')
  }
  function encerrar(){
    p.aprendeu=true
    n=6
    raiz.dataset.passo='fim'
    raiz.querySelectorAll('.trilha i').forEach(d=>{d.className='feito'})
    el('.falaRapida').outerHTML=`<div class="falaRapida fimRapido"><h2 tabindex="-1">Pronto, você já sabe jogar</h2>
    <div class="resumoRapido">${[['lens','Lupa','Arraste sobre a pintura'],['sun','Luz','Gire o sol pelo aro'],['drop','Água','Deslize a régua'],['ions','Escala','Obra, poros e íons']].map(([i,t,d])=>`<div>${icone(i)}<b>${t}</b><span>${d}</span></div>`).join('')}</div>
    <p>Na visita completa, a investigação é sua: três trechos do mural, uma previsão, uma amostra de controle e a legenda da obra.</p>
    <div class="fila">${btn('r-sair','Voltar ao salão','back')}${btn('r-comecar','Começar a visita','arrow','ouro')}</div></div>`
    el('.falaRapida h2').focus({preventScroll:true})
  }
  function comando(a){
    if(a==='r-sair')return sair('sala')
    if(a==='r-comecar')return sair('olhar')
    if(a==='r-ajuda')return ajudar()
    if(a==='r-seguir')return n<passos.length-1?mostrar(n+1):encerrar()
    if(a.startsWith('ml')){
      const de=volume,para=Number(a.slice(2))
      animar(900,t=>molhar(Math.round((de+(para-de)*t)*10)/10))
    }
    if(['face','corte','ions'].includes(a)&&n===3){
      for(const b of raiz.querySelectorAll('.escalas button'))b.setAttribute('aria-pressed',b.dataset.a===a)
      mudarCena(a==='face'?'mural':a)
      if(a==='ions')concluir()
    }
    if(a.startsWith('r-placa')&&!concluido){
      const k=Number(a.at(-1)),b=el(`[data-a=${a}]`)
      raiz.querySelectorAll('.placasRapidas button').forEach(o=>o.classList.toggle('errada',o===b&&k!==1))
      if(k===1){b.classList.add('certa');raiz.querySelectorAll('.placasRapidas button').forEach(o=>{o.disabled=o!==b});concluir()}
      else el('#falaRapida').textContent=placas[k][1]
    }
    if(a==='movimento'&&cena!=='mural')ilustrar()
  }
  // A parede é preparada numa pausa, para o mergulho não travar.
  const aquecer=()=>{
    if(parado)return
    if(tocando)return setTimeout(aquecer,500)
    pronta.then(()=>{if(!parado)parede()},()=>{})
  }
  ;(window.requestIdleCallback??(f=>setTimeout(f,900)))(aquecer,{timeout:2500})
  mostrar(0)
  return {comando,parar(){
    parado=true;clearTimeout(seta);cancelAnimationFrame(quadroAnim);mural.parar();micro?.parar()
    window.removeEventListener('pointerup',soltar);window.removeEventListener('pointercancel',soltar)
  }}
}