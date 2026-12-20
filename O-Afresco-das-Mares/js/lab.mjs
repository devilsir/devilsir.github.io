import {equilibrio,avancar,numero,ajustarAgua,reiniciar} from './modelo.mjs'
import {cortes} from './poros.mjs'
import {salvar} from './progresso.mjs'
const $=s=>document.querySelector(s)
export function laboratorio(p,ui){
  const {botao,icone,app}=ui
  app.innerHTML=`<div class="pagina">
  <div class="titulo"><div><small>ATO II &nbsp; / &nbsp; MAQUETE DIGITAL</small><h1>Dentro da parede</h1></div>
  ${botao('prever','Minha previsão','book')}</div>
  <section class="laboratorio">
  <article>
  <div class="modoLab"><p>Mesmos poros, 20 mL iniciais e secagem igual. Só B recebe sal.</p><div class="segmento">${botao('corte','Corte','layers')}${botao('face','Superfície','eye')}</div></div>
  <div class="par">${['Sem sal','Com 1 g de sal'].map((nome,i)=>`<div class="amostra"><h3><b>${i?'B':'A'}</b> ${nome}</h3><canvas role="img"></canvas><div id="dados${i}">${['Água','Dissolvido','Cristais','Concentração'].map(n=>`<div><span>${n}</span><strong></strong></div>`).join('')}</div></div>`).join('')}</div>
  <div class="chave"><span>${icone('drop')} Água líquida</span><span><i></i> Sal dissolvido</span><span>${icone('crystal')} Sal cristalizado</span></div>
  <p class="sutil" id="explicaVista"></p>
  <div class="comandos">
  <div class="regua"><label for="volume">Água por amostra <strong id="valor"></strong></label>
  <input type="range" id="volume" min="0" max="20" step="0.1" value="${p.volume}">
  <div class="atalhos" aria-label="Ir direto ao volume">${[0,5,10,20].map(v=>botao('ml'+v,v+' mL')).join('')}</div></div>
  <div class="fila"><div class="segmento">${botao('secar','Secar','sun')}${botao('molhar','Reumidificar','drop')}</div>
  <label>Ritmo <select id="ritmo">${['Lento','Médio','Rápido'].map((s,i)=>`<option value="${i}" ${i===p.ritmo?'selected':''}>${s}</option>`).join('')}</select></label>
  ${botao('rodar','Iniciar','play','ouro')}</div>
  <div class="fila">${botao('passo','Passo a passo · 1 mL','step')}${botao('zerar','Reiniciar comparação','reset')}</div></div>
  </article>
  <aside class="papel"><small>SAL-MODELO FICTÍCIO</small>
  <h2 id="estado"></h2><p>Solubilidade fixa de <strong>0,10 g/mL</strong> à temperatura do modelo. Equilíbrio instantâneo.</p>
  <div class="grafico">
  <strong>Massa cristalizada (g)</strong>
  <svg viewBox="0 0 320 156" role="img" aria-label="Gráfico da massa cristalizada em função do volume de água restante. O controle A permanece em zero.">
  <path stroke="#baab91" fill="none" d="M35 16H300M35 66H300M35 116H300M35 16V116M167 16V116" stroke-dasharray="3 3"/>
  <path d="M35 116H167L299 16" stroke="#a24d27" stroke-width="3" fill="none"/>
  <path d="M35 116H299" stroke="#135b60" stroke-width="3" stroke-dasharray="5 4"/>
  <g font-size="13" fill="currentColor"><text x="2" y="21">1,0</text><text x="2" y="71">0,5</text><text x="11" y="120">0</text><text x="277" y="14">B</text><text x="282" y="106">A</text>
  ${[20,15,10,5,0].map((v,i)=>`<text x="${35+i*66}" y="137" text-anchor="middle">${v}</text>`).join('')}
  <text x="168" y="155" text-anchor="middle">Água restante (mL)</text></g>
  <circle id="pontoA" r="6" fill="#135b60" cy="116"/><circle id="pontoB" r="5" fill="#a24d27" stroke="#fff0cb" stroke-width="2"/></svg></div>
  <div id="leitura"></div><p id="interpretar" aria-live="polite"></p>
  <details><summary>Como comparar os ritmos?</summary><p>Pare em 10 mL e avance até 5 mL. Repita com outro ritmo. Para um mesmo volume, a capacidade de dissolver é igual. Muda o tempo até o limite. Reumidifique para testar a volta.</p></details>
  ${botao('sintese','Confrontar evidências','arrow','escuro')}
  <p class="sutil" id="proximo"></p></aside></section>
  ${botao('olhar','Voltar ao mural','back')}</div>`
  const grafico=$('.grafico'),telaPequena=matchMedia('(max-width: 1020px)')
  function situar(){
    if(telaPequena.matches){
      $('.par').after($('.regua'))
      $('.chave').after(grafico)
    }else{
      $('.comandos').prepend($('.regua'))
      $('#leitura').before(grafico)
    }
  }
  situar()
  telaPequena.addEventListener('change',situar)
  const desenhar=cortes()
  const caixas=[0,1].map(i=>[...document.querySelectorAll('#dados'+i+' strong')])
  const telas=document.querySelectorAll('.amostra canvas')
  let face=false
  function vista(f){
    face=p.face=f;salvar(p)
    $('[data-a=corte]').setAttribute('aria-pressed',!face)
    $('[data-a=face]').setAttribute('aria-pressed',face)
    $('.chave').hidden=face
    $('#explicaVista').textContent=face?'Cópias virtuais da pintura. A distribuição do depósito é ilustrativa e não identifica o material do mural.':'A água pode levar sal pelos poros. O desenho é ilustrativo. Alterne para Superfície para ver o depósito sobre a pintura.'
    desenhar(equilibrio(p.volume),face)
    telas.forEach(t=>t.setAttribute('aria-description',face?'Simulação sobre uma cópia do mural.':'Corte ilustrativo pelos poros.'))
  }
  let ativo=false,timer,ultimo=''
  function atualizar(){
    const b=equilibrio(p.volume),a=equilibrio(p.volume,0)
    desenhar(b,face)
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
    $('#leitura').textContent='B  ·  '+numero(b.dissolvido)+' g + '+numero(b.cristalizado)+' g = 1,00 g'
    const [estado,nota]=p.volume===0?['Sem água líquida','Toda a massa de sal ficou em B. Sem líquido, a concentração não se aplica.']:
      p.volume===10?['No limite de saturação','Em B, 10 mL ainda dissolvem exatamente 1 g. Só abaixo desse volume sobra sal sólido.']:
      p.volume>10?['Solução insaturada',p.cicloMolhou?'Com água suficiente, o sal de B voltou a se dissolver. A massa total foi preservada.':'Em B, o sal cabe inteiro na água. Ao evaporar, a água sai e o sal fica. Observe a concentração.']:
      ['Solução saturada',p.sentido===1?'A água que retorna permite dissolver parte dos cristais. A concentração se mantém até sumir o último cristal.':'A água que resta já não dissolve todo o sal. Só B forma cristais. Em A, a mesma perda de água não deixa sal.']
    if($('#estado').textContent!==estado)$('#estado').textContent=estado
    if(ultimo!==nota)$('#interpretar').textContent=ultimo=nota
    for(let [id,dir] of [['secar',-1],['molhar',1]])$('[data-a="'+id+'"]').setAttribute('aria-pressed',p.sentido===dir)
    const fim=p.volume===(p.sentido<0?0:20)
    for(let id of ['passo','rodar'])$('[data-a="'+id+'"]').disabled=fim
    $('[data-a="sintese"]').disabled=p.menor>=10
    $('#proximo').textContent=p.menor>=10?'Seque abaixo de 10 mL para confrontar os resultados.':!p.voltou?'Experimente também reumidificar.':'Compare sua previsão com o que mudou em B.'
    salvar(p)
  }
  function pausa(){
    clearInterval(timer);ativo=false
    $('[data-a="rodar"]').innerHTML=icone('play')+'Iniciar'
  }
  function andar(n){
    ajustarAgua(p,avancar(p.volume,p.sentido,n))
    if(p.volume===0||p.volume===20)pausa()
    atualizar()
  }
  function iniciar(){
    pausa();ativo=true
    $('[data-a="rodar"]').innerHTML=icone('pause')+'Pausar'
    timer=setInterval(()=>andar(p.reduzido?10:1),[200,100,50][p.ritmo]*(p.reduzido?10:1))
  }
  $('#ritmo').onchange=e=>{p.ritmo=Number(e.target.value);if(ativo)iniciar();salvar(p)}
  function irPara(n){
    pausa()
    ajustarAgua(p,n)
    if(n===0||n===20)p.sentido=n===0?1:-1
    atualizar()
  }
  $('#volume').oninput=e=>{e.stopPropagation();irPara(Number(e.target.value))}
  function comando(a){
    if(a.startsWith('ml'))irPara(Number(a.slice(2)))
    if(a==='corte'||a==='face')vista(a==='face')
    if(a==='rodar')ativo?pausa():iniciar()
    if(a==='passo'){pausa();andar(10)}
    if(a==='zerar'){pausa();reiniciar(p);atualizar()}
    if(['secar','molhar'].includes(a)){
      p.sentido=a==='secar'?-1:1
      if(p.volume===(p.sentido===1?20:0))pausa()
      atualizar()
    }
  }
  vista(p.face);atualizar()
  return {parar(){pausa();telaPequena.removeEventListener('change',situar)},comando,pausa}
}
