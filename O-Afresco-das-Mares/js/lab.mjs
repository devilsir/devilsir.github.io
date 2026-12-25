import {equilibrio,avancar,numero,ajustarAgua,reiniciar,proximaParada,limiteDe} from './modelo.mjs'
import {sais} from './conteudo.mjs'
import {cortes} from './poros.mjs'
import {particulas} from './ions.mjs'
import {regua,moverRegua} from './agua.mjs'
import {salvar} from './progresso.mjs'
import {sincronizarEtapas} from './guia.mjs'
import {botao as btn,icone} from './icones.mjs'
const $=s=>document.querySelector(s)

// As três escalas de uma mesma amostra. Também usadas no modo rápido.
export const escalas=[['face','A obra','metros','eye'],['corte','Os poros','milímetros','layers'],['ions','Os íons','nanômetros','ions']]
export const seletorEscalas=()=>`<div class="escalas" role="group" aria-label="Escala da observação">${escalas.map(([a,nome,medida,i])=>btn(a,`<span>${nome}<em>${medida}</em></span>`,i)).join('')}</div>`
export const equacao=()=>`<div class="equacao"><div class="solido"><b></b><strong></strong><span>em cristais</span></div>
  <div class="setas" role="img"><svg viewBox="0 0 64 34" aria-hidden="true"><path class="ida" d="M4 12H58L48 4"/><path class="volta" d="M60 22H6L16 30"/></svg></div>
  <div class="solto"><b></b><strong></strong><span>na água</span></div><div class="massa" aria-hidden="true"><i></i></div></div>`
// Ida é dissolver. Volta é cristalizar. No equilíbrio, as duas seguem juntas.
export function atualizarEquacao(raiz,b,sal,sentido){
  const q=raiz.querySelector('.equacao'),[solido,ions]=sal.reacao
  const fase=b.volume===0?'seco':!b.saturado||b.cristalizado<=0?'livre':sentido<0?'cristaliza':sentido>0?'dissolve':'equilibrio'
  q.dataset.fase=fase
  const escrever=(s,v)=>{const el=q.querySelector(s);if(el.textContent!==v)el.textContent=v}
  escrever('.solido b',solido);escrever('.solto b',ions)
  escrever('.solido strong',numero(b.cristalizado)+' g');escrever('.solto strong',numero(b.dissolvido)+' g')
  q.querySelector('.massa i').style.transform='scaleX('+b.cristalizado+')'
  q.querySelector('.setas').setAttribute('aria-label',{seco:'Sem água, só há cristal.',livre:'Todo o sal está dissolvido.',cristaliza:'A cristalização avança.',dissolve:'A dissolução avança.',equilibrio:'Dissolução e cristalização no mesmo ritmo.'}[fase])
}

export function laboratorio(p,{app}){
  app.innerHTML=`<div class="pagina">
  <div class="titulo"><div><small>ATO II &nbsp; / &nbsp; MAQUETE DIGITAL</small><h1>Dentro da parede</h1></div>
  ${btn('prever','Minha previsão','book')}</div>
  <section class="laboratorio">
  <article>
  <div class="modoLab">${seletorEscalas()}${btn('ampliarLab','Ampliar','lens','','Ampliar as duas amostras')}</div>
  <div class="par">${['Sem sal','Com 1 g de sal'].map((nome,i)=>`<div class="amostra"><div class="visor"><canvas role="img"></canvas><h3><b>${i?'B':'A'}</b> <span>${nome}</span></h3></div><div class="leituras" id="dados${i}">${['Dissolvido','Cristais','Concentração'].map(n=>`<div><span>${n}</span><strong></strong></div>`).join('')}</div></div>`).join('')}</div>
  <div class="chave"></div>
  <div class="mesa">
  ${regua(p.volume)}
  <div class="paradas"><p id="perguntaLab" aria-live="polite"></p>${btn('guiado','Secar até 10 mL','step','ouro')}</div>
  <details class="maisLab"><summary>${icone('ajustes')} Mais controles</summary>
  <div class="fila"><div class="segmento">${btn('secar','Secar','sun')}${btn('molhar','Reumidificar','drop')}</div>
  <label>Ritmo <select id="ritmo">${['Lento','Médio','Rápido'].map((s,i)=>`<option value="${i}" ${i===p.ritmo?'selected':''}>${s}</option>`).join('')}</select></label>
  ${btn('rodar','Iniciar','play')}${btn('passo','Passo de 1 mL','step')}${btn('zerar','Reiniciar','reset')}</div></details></div>
  </article>
  <aside class="papel"><small>AMOSTRA B &nbsp; / &nbsp; <span id="nomeSal"></span></small>
  <h2 id="estado"></h2>
  <p id="interpretar" aria-live="polite"></p>
  ${equacao()}
  <p id="leitura"></p>
  <div class="grafico">
  <strong>Massa cristalizada (g)</strong>
  <svg viewBox="0 0 320 156" role="img" aria-label="Gráfico da massa cristalizada em função do volume de água restante. O controle A permanece em zero.">
  <defs><linearGradient id="areaSal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c4793f" stop-opacity=".42"/><stop offset="1" stop-color="#c4793f" stop-opacity=".04"/></linearGradient></defs>
  <path stroke="#baab91" fill="none" d="M35 16H300M35 66H300M35 116H300M35 16V116" stroke-dasharray="3 3"/>
  <path id="areaB" fill="url(#areaSal)"/><path id="curvaB" stroke="#a24d27" stroke-width="3" fill="none" stroke-linejoin="round"/>
  <path d="M35 116H299" stroke="#135b60" stroke-width="3" stroke-dasharray="5 4"/>
  <g font-size="13" fill="currentColor"><text x="2" y="21">1,0</text><text x="2" y="71">0,5</text><text x="11" y="120">0</text><text x="277" y="14">B</text><text x="282" y="106">A</text>
  ${[20,15,10,5,0].map((v,i)=>`<text x="${35+i*66}" y="137" text-anchor="middle">${v}</text>`).join('')}
  <text x="168" y="155" text-anchor="middle">Água restante (mL)</text></g>
  <path id="linhaGrafico" stroke="#825328" stroke-width="1.25" stroke-dasharray="3 3"/>
  <circle id="pontoA" r="7.5" fill="#135b60" cy="116"/><circle id="pontoB" r="5" fill="#a24d27" stroke="#fff0cb" stroke-width="2"/></svg></div>
  <details class="conta"><summary id="porque"></summary>
  <p id="regra"></p><p id="calculo"></p><p>O modelo considera temperatura fixa e equilíbrio instantâneo. O ritmo só muda o tempo até cada volume.</p></details>
  <details class="sais" hidden><summary>E se fosse um sal real?</summary>
  <div class="frascos" role="group" aria-label="Sal da amostra B">${sais.map((s,i)=>btn('sal'+i,`<span>${s.nome}</span><b>${s.formula.replace('·','·<wbr>')}</b>`)).join('')}</div><p id="notaSal" aria-live="polite"></p></details>
  ${btn('sintese','Confrontar evidências','arrow','escuro')}
  <p class="sutil" id="proximo"></p></aside></section>
  ${btn('olhar','Voltar ao mural','back')}</div>`
  const telas=[...document.querySelectorAll('.amostra canvas')]
  const desenhar=cortes(telas,1),micro=particulas(telas,1,innerWidth<=540?480:720)
  const caixas=[0,1].map(i=>[...document.querySelectorAll('#dados'+i+' strong')])
  let ampliada=false,zoom=1,animacaoZoom
  let ativo=false,timer,ultimo='',destino=null,anterior=''
  let sal=sais[p.sal],limite=limiteDe(sal.s)
  const dose=v=>equilibrio(v,1,sal.s)
  function ilustrar(){
    const b=dose(p.volume)
    if(p.vista==='ions')micro.mostrar({...b,sal,zoom},p.reduzido)
    else{
      micro.parar()
      desenhar(b,{face:p.vista==='face',sentido:ativo&&!p.reduzido?p.sentido:0,zoom,forma:sal.forma})
    }
  }
  function aproximar(){
    ampliada=!ampliada
    const botao=$('[data-a=ampliarLab]')
    botao.innerHTML=icone(ampliada?'reset':'lens')+(ampliada?'Voltar':'Ampliar')
    botao.setAttribute('aria-pressed',ampliada)
    const de=zoom,para=ampliada?2.3:1,inicio=performance.now()
    cancelAnimationFrame(animacaoZoom)
    function aproximacao(t){
      const u=p.reduzido?1:Math.min(1,Math.max(0,(t-inicio)/460))
      zoom=de+(para-de)*u*u*(3-2*u)
      ilustrar()
      if(u<1)animacaoZoom=requestAnimationFrame(aproximacao)
    }
    aproximacao(inicio)
  }
  function vista(nova){
    // Descer uma escala aproxima a imagem. Subir afasta.
    const ordem=escalas.map(e=>e[0]),desce=ordem.indexOf(nova)-ordem.indexOf(p.vista)
    if(desce&&!p.reduzido)telas.forEach(t=>t.animate([
      {opacity:0,transform:`scale(${desce>0?.72:1.35})`,filter:'blur(5px)'},{opacity:1,transform:'none',filter:'none'}
    ],{duration:520,easing:'cubic-bezier(.2,.75,.25,1)'}))
    p.vista=nova;salvar(p)
    for(const [a] of escalas)$('.escalas [data-a='+a+']').setAttribute('aria-pressed',a===nova)
    $('.chave').innerHTML={
      face:'<span>O veio de B ilustra um depósito. A composição do veio do mural ainda é desconhecida.</span>',
      corte:`<span>${icone('drop')} Água</span><span><i></i> Sal dissolvido</span><span>${icone('crystal')} Cristal</span><span class="camadas">pigmento › reboco fino › reboco grosso</span>`,
      ions:`<span><i class="cation"></i> ${sal.cation}</span><span><i class="anion"></i> ${sal.anion}</span><span><i class="agua"></i> H₂O</span><span class="camadas">1 par = 0,1 g &nbsp;·&nbsp; 1 molécula = 0,25 mL</span>`
    }[nova]
    ilustrar()
    telas.forEach(t=>t.setAttribute('aria-description',{face:'Simulação sobre uma cópia do mural.',corte:'Corte ilustrativo pelos poros.',ions:'Representação simbólica das partículas.'}[nova]))
  }
  function perguntar(alvo,retorno){
    const v=p.volume
    if(p.sal){
      if(v===0)return `Sem água, só há cristal de ${sal.formula}. Reponha e observe.`
      if(limite>=20)return 'Nem 20 mL dissolvem 1 g. O que isso diz sobre lavar a parede?'
      return v>limite?`Quanto a água precisa baixar para ${sal.formula} cristalizar?`:v===limite?`Só agora ${sal.formula} chega ao limite. O sal-modelo parou em 10 mL.`:`Os cristais de ${sal.formula} estão crescendo.`
    }
    if(p.vista==='ions'&&v>0){
      if(v>10)return 'Cada íon anda cercado de água. Quantas moléculas ainda estão livres em B?'
      if(v===10)return 'Nenhuma molécula livre em B. O que acontece se sair mais água?'
      return retorno?'A água volta, cerca os íons e desmonta o cristal.':'Sem água para todos, íons de cargas opostas se encaixam no cristal.'
    }
    return v===0?'Sem água, onde ficou o sal? Reponha água e acompanhe os cristais.':
      v===10&&p.cicloMolhou?'Com 10 mL, o último cristal se dissolveu. O sal continua em B.':
      v===10?'10 mL dissolvem exatamente 1 g. O que acontece se restar menos água?':
      v===5?(p.vista==='face'?'Metade do sal cristalizou. Amplie e compare A e B.':'Metade do sal cristalizou. Observe o veio em A obra.'):
      v===20&&p.cicloMolhou?'O sal voltou a se dissolver. Compare com sua previsão.':
      retorno?(v<10?'Observe como os cristais diminuem quando a água volta.':'Todo o sal está dissolvido. Como muda a concentração?'):
      v>10?'A água evapora pelos poros. Quanto sal continua dissolvido em B?':
      'Compare a superfície de A e B. Onde os cristais estão crescendo?'
  }
  function orientar(){
    const alvo=destino??proximaParada(p,limite),retorno=alvo>p.volume
    const titulo=destino!==null?'Pausar':(retorno?'Repor até ':'Secar até ')+String(alvo).replace('.',',')+' mL'
    const b=$('[data-a=guiado]')
    if(titulo!==anterior){
      b.innerHTML=icone(destino!==null?'pause':retorno?'drop':'sun')+titulo
      anterior=titulo
    }
    const pergunta=perguntar(alvo,retorno)
    if($('#perguntaLab').textContent!==pergunta)$('#perguntaLab').textContent=pergunta
  }
  function situar(b){
    const v=p.volume
    if(v===0)return ['Sem água líquida','Toda a massa de sal ficou em B. Sem líquido, a concentração não se aplica.']
    if(v===limite)return ['No limite de saturação',p.sal?`Cerca de ${numero(limite,1)} mL bastam para dissolver 1 g de ${sal.formula}. Abaixo disso, sobra sólido.`:'Em B, 10 mL ainda dissolvem exatamente 1 g. Só abaixo desse volume sobra sal sólido.']
    if(v>limite)return ['Solução insaturada',p.sal?`Todo o ${sal.formula} cabe na água. O sal-modelo já teria saturado em 10 mL.`:p.cicloMolhou?'Com água suficiente, o sal de B voltou a se dissolver. A massa total foi preservada.':'O sal cabe inteiro na água. Ao evaporar, a água sai e o sal fica. Observe a concentração.']
    return ['Solução saturada',p.sal?`Esta água dissolve no máximo ${numero(b.dissolvido)} g de ${sal.formula}. O resto está em cristais.`:p.sentido===1?'A água que retorna dissolve parte dos cristais. A concentração se mantém até sumir o último.':'A água que resta já não dissolve todo o sal. Em A, a mesma perda de água não deixa nada.']
  }
  function atualizar(){
    const b=dose(p.volume),a=equilibrio(p.volume,0)
    ilustrar()
    ;[a,b].forEach((d,i)=>{
      const conc=d.concentracao===null?'—':numero(d.concentracao,3)+' g/mL'
      const k=[['Dissolvido',numero(d.dissolvido)+' g'],['Cristais',numero(d.cristalizado)+' g'],['Concentração',conc]]
      k.forEach(([,n],j)=>{if(caixas[i][j].textContent!==n)caixas[i][j].textContent=n})
      telas[i].setAttribute('aria-label','Água '+numero(d.volume,1)+' mL, '+k.map(v=>v.join(' ')).join(', '))
    })
    moverRegua(app,p.volume,limite)
    const x=299-13.2*p.volume
    $('#pontoA').setAttribute('cx',x)
    $('#pontoB').setAttribute('cx',x)
    $('#pontoB').setAttribute('cy',116-b.cristalizado*100)
    $('#linhaGrafico').setAttribute('d',`M${x} 14V116`)
    $('.grafico svg').setAttribute('aria-label',`Com ${numero(p.volume,1)} mL de água, A tem 0 g de cristais e B tem ${numero(b.cristalizado)} g.`)
    atualizarEquacao(app,b,sal,ativo?p.sentido:0)
    $('#leitura').textContent=numero(b.cristalizado)+' g + '+numero(b.dissolvido)+' g = 1,00 g'
    $('#calculo').textContent=`Agora, ${numero(p.volume,1)} mL × ${numero(sal.s,sal.s<.01?4:2)} g/mL = ${numero(p.volume*sal.s)} g de capacidade. ${b.cristalizado>0?'Sobram '+numero(b.cristalizado)+' g em cristais.':'Todo o sal cabe na água.'}`
    const [estado,nota]=situar(b)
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
    $('.sais').hidden=p.menor>=10
    $('#proximo').textContent=p.menor>=10?'Seque abaixo de 10 mL para confrontar os resultados.':!p.voltou?'Experimente também devolver a água.':!p.sais.length?'Compare o sal-modelo com um sal real.':'Compare sua previsão com o que mudou em B.'
    salvar(p)
  }
  function trocarSal(n){
    pausa()
    if(n!==p.sal){p.sal=n;reiniciar(p)}
    if(n&&!p.sais.includes(n))p.sais.push(n)
    preparar();vista(p.vista);atualizar()
  }
  // Tudo que depende do sal: nomes, limite, curva e marcos da régua.
  function preparar(){
    sal=sais[p.sal];limite=limiteDe(sal.s)
    sais.forEach((s,i)=>$('[data-a=sal'+i+']').setAttribute('aria-pressed',i===p.sal))
    $('#notaSal').textContent=sal.nota
    $('#nomeSal').textContent=sal.nome
    $('.amostra:last-child h3 span').textContent='Com 1 g de '+(p.sal?sal.formula:'sal')
    $('#porque').textContent=limite<20?`Por que ${String(limite).replace('.',',')} mL?`:'Por que não dissolve?'
    $('#regra').textContent=p.sal?`Cada 1 mL de água dissolve cerca de ${numero(sal.s,sal.s<.01?4:2)} g de ${sal.formula} entre 20 e 25 °C. Para 1 g, são ${limite<20?numero(limite,1):Math.round(1/sal.s)} mL.`:'Nesta maquete, cada 1 mL de água dissolve até 0,10 g de sal. São necessários 10 mL para dissolver o 1 g de B.'
    const x=v=>299-13.2*v,y=v=>116-100*dose(v).cristalizado,meta=Math.min(20,limite)
    const curva=`M35 ${y(20)}L${x(meta)} ${y(meta)}L299 16`
    $('#curvaB').setAttribute('d',curva)
    $('#areaB').setAttribute('d',curva+'V116H35Z')
    $('.regua').outerHTML=regua(p.volume,limite,limite===10?[20,10,5,0]:limite<20?[20,limite,0]:[20,10,0])
    $('#volume').oninput=e=>{e.stopPropagation();irPara(Number(e.target.value))}
  }
  function pausa(){
    cancelAnimationFrame(timer)
    const limpar=ativo&&p.vista==='corte'&&!p.reduzido
    ativo=false;destino=null
    if(limpar)ilustrar()
    $('[data-a=rodar]').disabled=p.volume===(p.sentido<0?0:20)
    $('[data-a="rodar"]').innerHTML=icone('play')+'Iniciar'
    atualizarEquacao(app,dose(p.volume),sal,0)
    orientar()
  }
  function andar(n){
    let volume=avancar(p.volume,p.sentido,n)
    if(destino!==null&&(volume-destino)*p.sentido>=0)volume=destino
    ajustarAgua(p,volume,limite)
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
    ajustarAgua(p,n,limite)
    if(n===0||n===20)p.sentido=n===0?1:-1
    atualizar()
  }
  function comando(a){
    if(a==='ampliarLab')aproximar()
    if(a.startsWith('ml'))irPara(Number(a.slice(2)))
    if(a.startsWith('sal'))trocarSal(Number(a.slice(3)))
    if(['corte','face','ions'].includes(a)){vista(a);orientar()}
    if(a==='rodar')ativo?pausa():iniciar()
    if(a==='guiado')destino!==null?pausa():iniciar(proximaParada(p,limite))
    if(a==='passo'){pausa();andar(10)}
    if(a==='zerar'){pausa();reiniciar(p);atualizar()}
    if(a==='movimento')ilustrar()
    if(['secar','molhar'].includes(a)){
      if(destino!==null)pausa()
      p.sentido=a==='secar'?-1:1
      if(p.volume===(p.sentido===1?20:0))pausa()
      atualizar()
    }
  }
  if(p.volume===0||p.volume===20)p.sentido=p.volume===0?1:-1
  $('[data-a=ampliarLab]').setAttribute('aria-pressed','false')
  preparar();vista(p.vista);atualizar()
  return {parar(){cancelAnimationFrame(animacaoZoom);pausa();micro.parar()},comando,pausa}
}