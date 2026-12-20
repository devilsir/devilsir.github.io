import {equilibrio,avancar,numero,ajustarAgua,reiniciar,proximaParada,solubilidade} from './modelo.mjs'
import {cortes} from './poros.mjs'
import {salvar} from './progresso.mjs'
import {sincronizarEtapas} from './guia.mjs'
const $=s=>document.querySelector(s)
export function laboratorio(p,ui){
  const {botao,icone,app}=ui
  app.innerHTML=`<div class="pagina">
  <div class="titulo"><div><small>ATO II &nbsp; / &nbsp; MAQUETE DIGITAL</small><h1>Dentro da parede</h1></div>
  ${botao('prever','Minha previsão','book')}</div>
  <section class="laboratorio">
  <article>
  <div class="modoLab"><p>As duas amostras começam com 20 mL de água. Só B recebe sal.</p><div class="lentesLab"><div class="segmento">${botao('corte','Corte','layers')}${botao('face','Superfície','eye')}</div>${botao('ampliarLab','Ampliar','lens','','Ampliar as duas amostras')}</div></div>
  <div class="par">${['Sem sal','Com 1 g de sal'].map((nome,i)=>`<div class="amostra"><h3><b>${i?'B':'A'}</b> ${nome}</h3><canvas role="img"></canvas><div id="dados${i}">${['Água','Dissolvido','Cristais','Concentração'].map(n=>`<div><span>${n}</span><strong></strong></div>`).join('')}</div></div>`).join('')}</div>
  <div class="paradas"><p id="perguntaLab" aria-live="polite"></p>${botao('guiado','Secar até 10 mL','step')}</div>
  <div class="chave"><span>${icone('drop')} Água líquida</span><span><i></i> Sal dissolvido</span><span>${icone('crystal')} Sal cristalizado</span></div>
  <p class="sutil" id="explicaVista" hidden></p>
  <div class="comandos">
  <div class="regua"><label for="volume">Água por amostra <strong id="valor"></strong></label>
  <input type="range" id="volume" min="0" max="20" step="0.1" value="${p.volume}">
  <div class="atalhos" aria-label="Ir direto ao volume">${[0,5,10,20].map(v=>botao('ml'+v,v+' mL')).join('')}</div></div>
  <div class="fila"><div class="segmento">${botao('secar','Secar','sun')}${botao('molhar','Reumidificar','drop')}</div>
  <label>Ritmo <select id="ritmo">${['Lento','Médio','Rápido'].map((s,i)=>`<option value="${i}" ${i===p.ritmo?'selected':''}>${s}</option>`).join('')}</select></label>
  ${botao('rodar','Iniciar','play','ouro')}</div>
  <div class="fila">${botao('passo','Passo de 1 mL','step')}${botao('zerar','Reiniciar','reset')}</div></div>
  </article>
  <aside class="papel"><small>AMOSTRA B &nbsp; / &nbsp; SAL FICTÍCIO</small>
  <h2 id="estado"></h2>
  <p id="interpretar" aria-live="polite"></p>
  <div class="balanca">
    <div id="leitura"></div>
    <div class="massa" aria-hidden="true"><i></i></div>
    <div class="rotulos"><span>Dissolvido</span><span>Cristalizado</span></div>
  </div>
  <div class="grafico">
  <strong>Massa cristalizada (g)</strong>
  <svg viewBox="0 0 320 156" role="img" aria-label="Gráfico da massa cristalizada em função do volume de água restante. O controle A permanece em zero.">
  <path stroke="#baab91" fill="none" d="M35 16H300M35 66H300M35 116H300M35 16V116M167 16V116" stroke-dasharray="3 3"/>
  <path d="M35 116H167L299 16" stroke="#a24d27" stroke-width="3" fill="none"/>
  <path d="M35 116H299" stroke="#135b60" stroke-width="3" stroke-dasharray="5 4"/>
  <g font-size="13" fill="currentColor"><text x="2" y="21">1,0</text><text x="2" y="71">0,5</text><text x="11" y="120">0</text><text x="277" y="14">B</text><text x="282" y="106">A</text>
  ${[20,15,10,5,0].map((v,i)=>`<text x="${35+i*66}" y="137" text-anchor="middle">${v}</text>`).join('')}
  <text x="168" y="155" text-anchor="middle">Água restante (mL)</text></g>
  <path id="linhaGrafico" stroke="#825328" stroke-width="1.25" stroke-dasharray="3 3"/>
  <circle id="pontoA" r="7.5" fill="#135b60" cy="116"/><circle id="pontoB" r="5" fill="#a24d27" stroke="#fff0cb" stroke-width="2"/></svg></div>
  <details class="conta"><summary>Por que 10 mL?</summary>
  <p>Nesta maquete, cada 1 mL de água dissolve até 0,10 g de sal. São necessários 10 mL para dissolver o 1 g de B.</p>
  <p id="calculo"></p><p>O modelo considera temperatura fixa e equilíbrio instantâneo. Mudar o ritmo só altera o tempo até cada volume. A curva mostra os valores calculados, da esquerda para a direita durante a secagem.</p></details>
  ${botao('sintese','Confrontar evidências','arrow','escuro')}
  <p class="sutil" id="proximo"></p></aside></section>
  ${botao('olhar','Voltar ao mural','back')}</div>`
  const desenhar=cortes()
  const caixas=[0,1].map(i=>[...document.querySelectorAll('#dados'+i+' strong')])
  const telas=document.querySelectorAll('.amostra canvas')
  let face=false,ampliada=false,zoom=1,animacaoZoom
  const ilustrar=()=>desenhar(equilibrio(p.volume),face,ativo&&!p.reduzido?p.sentido:0,zoom)
  function aproximar(){
    ampliada=!ampliada
    const botao=$('[data-a=ampliarLab]')
    botao.innerHTML=icone(ampliada?'reset':'lens')+(ampliada?'Voltar':'Ampliar')
    botao.setAttribute('aria-pressed',ampliada)
    const de=zoom,para=ampliada?2.45:1,inicio=performance.now()
    cancelAnimationFrame(animacaoZoom)
    function aproximacao(t){
      const u=p.reduzido?1:Math.min(1,Math.max(0,(t-inicio)/460))
      zoom=de+(para-de)*u*u*(3-2*u)
      ilustrar()
      if(u<1)animacaoZoom=requestAnimationFrame(aproximacao)
    }
    aproximacao(inicio)
  }
  function vista(f){
    if(face!==f&&!p.reduzido)telas.forEach(t=>t.animate([
      {opacity:.45,filter:'sepia(.25)'},{opacity:1,filter:'none'}
    ],{duration:360,easing:'ease-out'}))
    face=p.face=f;salvar(p)
    $('[data-a=corte]').setAttribute('aria-pressed',!face)
    $('[data-a=face]').setAttribute('aria-pressed',face)
    $('.chave').hidden=face
    $('#explicaVista').hidden=!face
    $('#explicaVista').textContent='O veio de B ilustra a formação de um depósito. A composição do veio do mural ainda é desconhecida.'
    ilustrar()
    telas.forEach(t=>t.setAttribute('aria-description',face?'Simulação sobre uma cópia do mural.':'Corte ilustrativo pelos poros.'))
  }
  let ativo=false,timer,ultimo='',destino=null,anterior=''
  function orientar(){
    const alvo=destino??proximaParada(p)
    const retorno=alvo>p.volume
    const titulo=destino!==null?'Pausar':(retorno?'Repor até ':'Secar até ')+alvo+' mL'
    const b=$('[data-a=guiado]')
    if(titulo!==anterior){
      b.innerHTML=icone(destino!==null?'pause':'step')+titulo
      anterior=titulo
    }
    const pergunta=p.volume===0?'Sem água, onde ficou o sal? Reponha água e acompanhe os cristais.':
      p.volume===10&&p.cicloMolhou?'Com 10 mL, o último cristal se dissolveu. O sal continua em B.':
      p.volume===10?'10 mL dissolvem exatamente 1 g. O que acontece se restar menos água?':
      p.volume===5?(face?'Metade do sal cristalizou. Amplie e compare A e B.':'Metade do sal cristalizou. Observe o veio em Superfície.'):
      p.volume===20&&p.cicloMolhou?'O sal voltou a se dissolver. Compare com sua previsão.':
      retorno?(p.volume<10?'Observe como os cristais diminuem quando a água volta.':'Todo o sal está dissolvido. Como muda a concentração?'):
      p.volume>10?'A água evapora pelos poros. Quanto sal continua dissolvido em B?':
      'Compare a superfície de A e B. Onde os cristais estão crescendo?'
    if($('#perguntaLab').textContent!==pergunta)$('#perguntaLab').textContent=pergunta
  }
  function atualizar(){
    const b=equilibrio(p.volume),a=equilibrio(p.volume,0)
    ilustrar()
    ;[a,b].forEach((d,i)=>{
      const conc=d.concentracao===null?'Não aplicável':numero(d.concentracao,3)+' g/mL'
      const k=[['Água',numero(d.volume,1)+' mL'],['Dissolvido',numero(d.dissolvido)+' g'],['Cristais',numero(d.cristalizado)+' g'],['Concentração',conc]]
      k.forEach(([,n],j)=>{if(caixas[i][j].textContent!==n)caixas[i][j].textContent=n})
      telas[i].setAttribute('aria-label',k.map(v=>v.join(' ')).join(', '))
    })
    $('#volume').value=String(p.volume)
    $('#valor').textContent=numero(p.volume,1)+' mL'
    $('#volume').setAttribute('aria-valuetext',$('#valor').textContent)
    for(const v of [0,5,10,20])$('[data-a=ml'+v+']').setAttribute('aria-pressed',p.volume===v)
    $('#pontoA').setAttribute('cx',299-13.2*p.volume)
    $('#pontoB').setAttribute('cx',299-13.2*p.volume)
    $('#pontoB').setAttribute('cy',116-b.cristalizado*100)
    const x=299-13.2*p.volume
    $('#linhaGrafico').setAttribute('d',`M${x} 14V116`)
    $('.grafico svg').setAttribute('aria-label',`Com ${numero(p.volume,1)} mL de água, A tem 0 g de cristais e B tem ${numero(b.cristalizado)} g.`)
    $('.massa i').style.transform='scaleX('+b.dissolvido+')'
    $('#leitura').textContent=numero(b.dissolvido)+' g + '+numero(b.cristalizado)+' g = 1,00 g'
    $('#leitura').setAttribute('aria-label',numero(b.dissolvido)+' g dissolvidos mais '+numero(b.cristalizado)+' g em cristais. Total de 1 g.')
    $('#calculo').textContent=`Agora, ${numero(p.volume,1)} mL × 0,10 g/mL = ${numero(p.volume*solubilidade)} g de capacidade. ${b.cristalizado>0?'Sobram '+numero(b.cristalizado)+' g em cristais.':'Todo o sal cabe na água.'}`
    const [estado,nota]=p.volume===0?['Sem água líquida','Toda a massa de sal ficou em B. Sem líquido, a concentração não se aplica.']:
      p.volume===10?['No limite de saturação','Em B, 10 mL ainda dissolvem exatamente 1 g. Só abaixo desse volume sobra sal sólido.']:
      p.volume>10?['Solução insaturada',p.cicloMolhou?'Com água suficiente, o sal de B voltou a se dissolver. A massa total foi preservada.':'Em B, o sal cabe inteiro na água. Ao evaporar, a água sai e o sal fica. Observe a concentração.']:
      ['Solução saturada',p.sentido===1?'A água que retorna permite dissolver parte dos cristais. A concentração se mantém até sumir o último cristal.':'A água que resta já não dissolve todo o sal. Só B forma cristais. Em A, a mesma perda de água não deixa sal.']
    if($('#estado').textContent!==estado){
      $('#estado').textContent=estado
      if(!p.reduzido)$('#estado').animate([{opacity:.4,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:260})
    }
    orientar()
    if(ultimo!==nota)$('#interpretar').textContent=ultimo=nota
    for(let [id,dir] of [['secar',-1],['molhar',1]])$('[data-a="'+id+'"]').setAttribute('aria-pressed',p.sentido===dir)
    const fim=p.volume===(p.sentido<0?0:20)
    $('[data-a=passo]').disabled=fim
    $('[data-a=rodar]').disabled=fim||destino!==null
    const segue=$('[data-a="sintese"]')
    if(segue.disabled!==(p.menor>=10)){
      segue.disabled=p.menor>=10
      sincronizarEtapas(p)
    }
    $('#proximo').textContent=p.menor>=10?'Seque abaixo de 10 mL para confrontar os resultados.':!p.voltou?'Experimente também reumidificar.':'Compare sua previsão com o que mudou em B.'
    salvar(p)
  }
  function pausa(){
    cancelAnimationFrame(timer)
    const limpar=ativo&&!face&&!p.reduzido
    ativo=false;destino=null
    if(limpar)ilustrar()
    $('[data-a=rodar]').disabled=p.volume===(p.sentido<0?0:20)
    $('[data-a="rodar"]').innerHTML=icone('play')+'Iniciar'
    orientar()
  }
  function andar(n){
    let volume=avancar(p.volume,p.sentido,n)
    if(destino!==null&&(volume-destino)*p.sentido>=0)volume=destino
    ajustarAgua(p,volume)
    if(volume===0||volume===20)p.sentido=volume===0?1:-1
    if(volume===0||volume===20||volume===destino)pausa()
    atualizar()
  }
  function iniciar(alvo=null){
    pausa()
    destino=alvo
    if(alvo!==null){
      p.sentido=alvo>p.volume?1:-1
      if(p.reduzido){andar(200);return}
    }
    ativo=true
    if(alvo===null)$('[data-a="rodar"]').innerHTML=icone('pause')+'Pausar'
    atualizar()
    // Use só o relógio dos quadros. O primeiro timestamp pode anteceder
    // o clique e um passo negativo encerraria o ensaio no volume inicial.
    let anterior=null,tempo=0
    const intervalo=[200,100,50][p.ritmo]*(alvo===null?1:.4)
    function quadro(agora){
      if(anterior!==null)tempo+=Math.max(0,Math.min(250,agora-anterior))
      anterior=agora
      const passo=p.reduzido?10:1
      const ticks=Math.floor(tempo/(intervalo*passo))*passo
      if(ticks>0){tempo-=ticks*intervalo;andar(ticks)}
      if(ativo)timer=requestAnimationFrame(quadro)
    }
    timer=requestAnimationFrame(quadro)
  }
  $('#ritmo').onchange=e=>{p.ritmo=Number(e.target.value);if(ativo)iniciar(destino);salvar(p)}
  function irPara(n){
    pausa()
    ajustarAgua(p,n)
    if(n===0||n===20)p.sentido=n===0?1:-1
    atualizar()
  }
  $('#volume').oninput=e=>{e.stopPropagation();irPara(Number(e.target.value))}
  function comando(a){
    if(a==='ampliarLab')aproximar()
    if(a.startsWith('ml'))irPara(Number(a.slice(2)))
    if(a==='corte'||a==='face'){vista(a==='face');orientar()}
    if(a==='rodar')ativo?pausa():iniciar()
    if(a==='guiado')destino!==null?pausa():iniciar(proximaParada(p))
    if(a==='passo'){pausa();andar(10)}
    if(a==='zerar'){pausa();reiniciar(p);atualizar()}
    if(['secar','molhar'].includes(a)){
      if(destino!==null)pausa()
      p.sentido=a==='secar'?-1:1
      if(p.volume===(p.sentido===1?20:0))pausa()
      atualizar()
    }
  }
  if(p.volume===0||p.volume===20)p.sentido=p.volume===0?1:-1
  $('[data-a=ampliarLab]').setAttribute('aria-pressed','false')
  vista(p.face);atualizar()
  return {parar(){cancelAnimationFrame(animacaoZoom);pausa()},comando,pausa}
}
