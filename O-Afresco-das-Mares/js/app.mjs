import {botao as btn,icone} from './icones.mjs'
import {novo,carregar,salvar} from './progresso.mjs'
import {zonas,previsoes,evidencias,leituras,limites} from './conteudo.mjs'
import {salao,moldura,inspecao,obra,detalhe} from './cena.mjs'
import {caminho,guia,chegada,contagem,sincronizarEtapas} from './guia.mjs'
import {galeria} from './galeria.mjs'
import {numero,equilibrio} from './modelo.mjs'

const $=s=>document.querySelector(s),app=$('main'),modal=$('dialog')
let p=carregar(),controle,abertura,liberar,primeira=true,travado=false,sairMergulho
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const feito=()=>p.vistos.every(v=>v===3)
const registro=()=>zonas.flatMap((z,i)=>[0,1].filter(l=>p.vistos[i]&(1<<l)).map(l=>z.nome+' · '+(l?'Rasante — '+z.rasante:'Frontal — '+z.frontal)))
const fechar=()=>modal.close()
function folha(rotulo,titulo,body){
  controle?.pausa?.()
  modal.innerHTML=`<div class="topoFolha"><small>${rotulo}</small>${btn('fechar','','close','fechar','Fechar')}</div><div class="conteudoFolha"><h2>${titulo}</h2>${body}</div>`
  modal.setAttribute('aria-label',titulo)
  if(!modal.open)modal.showModal()
  modal.scrollTop=0
  const tituloFolha=modal.querySelector('h2')
  tituloFolha.tabIndex=-1
  tituloFolha.focus({preventScroll:true})
}
function topo(){
  const nome=['sala','fim'].includes(p.ato)?'Palácio da Falésia':'O Afresco das Marés'
  const noSalao=['sala','fim'].includes(p.ato)
  const marca=`<img src="./arte/sol.svg" alt="">${nome}`
  $('header').innerHTML=`${noSalao?`<div class="marcaSol">${marca}</div>`:btn('inicio',marca,'','marcaSol','Voltar ao salão sem perder o progresso')}
  ${noSalao?'':caminho(p)}
  <nav>${noSalao?btn('contemplar','<span>Ver obra</span>','eye','','Ver obra sem a interface'):btn('guia','<span>Guia</span>','guia','','Guia da visita')}
  ${btn('caderno','<span>Caderno</span>','book','','Caderno de evidências')}
  <i></i>${btn('opcoes','','settings','','Opções de visita')}
  ${document.fullscreenEnabled?btn('tela','','full','','Tela cheia'):''}</nav>`
}
function caderno(){
  folha('ARQUIVO DA VISITA','Caderno de evidências',`
  <div class="abas">${btn('aba0','Observações')}${btn('aba1','Inferências')}</div>
  <section id="observadas"><h3>O que observei</h3>
  ${registro().length?registro().map(t=>`<p class="linha">${t}</p>`).join(''):'<p>Examine as três regiões nas duas iluminações para registrar pistas.</p>'}
  ${p.menor<20?`<h3>Ensaio na maquete</h3><p>${resultado()}</p>`:''}
  <textarea maxlength="1200" id="observacao" aria-label="O que observei" placeholder="Adicione uma observação…">${esc(p.notas[0])}</textarea>
  </section><section id="inferidas" hidden><h3>O que estou inferindo</h3>
  ${p.hipotese?`<p>Hipótese · ${esc(p.hipotese)}<br>Confiança ${p.confianca.toLowerCase()}</p>`:''}
  ${p.previsao?`<p>Previsão · ${previsoes[p.previsao]}</p>${p.menor<10?`<p class="lembrete">${confronto()}</p>`:''}`:''}
  <textarea maxlength="1200" id="inferencia" aria-label="O que estou inferindo" placeholder="Que explicação parece possível?">${esc(p.notas[1])}</textarea>
  </section><p class="sutil">As anotações ficam salvas neste navegador.</p>
  <div class="fila">${btn('exportar','Exportar ficha','download','escuro')}${btn('apagar','Apagar caderno')}</div>`)
  aba(0)
}
function aba(indice){
  for(const [i,id] of ['#observadas','#inferidas'].entries()){
    $(id).hidden=i!==indice
    $('[data-a=aba'+i+']').setAttribute('aria-pressed',i===indice)
  }
}
function opcoes(){
  folha('PREFERÊNCIAS','Opções de visita',`
  ${btn('guia','Guia da visita e glossário','passeio','atalhoGuia')}
  <label class="escolha"><input type="checkbox" id="reduzir" ${p.reduzido?'checked':''}>Reduzir movimento</label>
  <p>Com essa opção, as portas já começam abertas e a secagem guiada vai direto a cada parada.</p>
  ${p.ato==='sala'?btn('repetir','Rever a abertura','retorno','atalhoGuia'):''}
  <h3>Teclado</h3><p>Use Tab para navegar e Enter ou Espaço para escolher. Com a lupa em foco, mova com as setas e ajuste a ampliação com + ou −. Esc fecha uma ficha ou pula a abertura.</p>
  <p>Visita em três atos · 10 a 15 minutos, no seu ritmo.</p>${btn('fechar','Continuar','','escuro')}`)
}
function pular(){
  clearTimeout(liberar)
  if($('.convite')){
    $('.convite').inert=false
    $('header').inert=false
  }
  clearTimeout(abertura);document.body.classList.remove('abertura','preparando')
  document.body.classList.toggle('reduzido',p.reduzido)
  document.querySelectorAll('.porta,.pular').forEach(e=>e.remove())
}
async function entrada(repetir=false){
  app.innerHTML=salao()+`<section class="convite">
  <div class="ornato"><i></i>✦<i></i></div>
  <h1>O Afresco <em>das Marés</em></h1>
  <p>Um mural que o mar continua pintando</p>
  ${btn(p.retomar||'olhar',p.retomar?'Retomar visita':'Iniciar visita','arrow','ouro grande')}
  </section><div class="tempo">${icone('clock')} 10–15 min</div>`
  moldura()
  if(repetir||(!p.reduzido && primeira && !p.retomar)){
    primeira=false
    if(repetir)document.body.classList.remove('reduzido')
    $('.convite').inert=true
    $('header').inert=true
    app.insertAdjacentHTML('beforeend',`<div class="porta esquerda"></div><div class="porta direita"></div>${btn('pular','Pular abertura','arrow','pular')}`)
    const porta=$('.porta.esquerda'),bronze=new Image()
    document.body.classList.add('abertura','preparando')
    bronze.alt='';bronze.src='./arte/portao.webp'
    porta.append(bronze);$('.porta.direita').append(bronze.cloneNode())
    try{
      await Promise.all([bronze.decode(),obra.decode(),document.fonts.ready])
    }catch{
      if(porta.isConnected)pular()
      return
    }
    if(!porta.isConnected)return
    document.body.classList.remove('preparando')
    liberar=setTimeout(()=>{
      if(!$('.convite'))return
      $('.convite').inert=false
      $('header').inert=false
    },2300)
    abertura=setTimeout(pular,3950)
  }
  primeira=false
}
function observar(retorno){
  const inicial=!p.vistos.some(Boolean)
  let dividida=p.dividida
  app.innerHTML=`<div class="inspecao"><section class="estacao" aria-label="Mural e lupa"><div id="quadro">
  <canvas tabindex="0" role="img" aria-label="Lupa. Use setas para mover e mais ou menos para ampliar."></canvas>
  <div class="legendasLuz" aria-hidden="true"><span>Frontal</span><span>Rasante</span></div>
  <div class="linhaLuz"><button type="button" role="slider" aria-label="Divisão entre luz frontal e rasante" aria-valuemin="0" aria-valuemax="100" title="Arraste ou use as setas para comparar">${icone('arrastar')}</button></div>
  </div><div class="barraLupa"><div class="ferramentas">${btn('lupa','','lens','','Alternar lupa')}${btn('menos','','minus','','Diminuir zoom')}<span id="escala"></span>${btn('mais','','plus','','Aumentar zoom')}${btn('centro','','reset','','Centralizar na pista')}${btn('direcoes','','move','','Mostrar ou ocultar setas de movimento')}</div>
  </div></section><aside class="papel ficha"><small>${retorno?'SALA REABERTA':'ATO I &nbsp; / &nbsp; INSPEÇÃO'}</small>
  <h1>O que o branco esconde</h1>
  <p class="pergunta">Tinta ou depósito? Examine cada trecho nas duas luzes.</p>
  <div class="zonas"></div>
  <div class="segmento luzes">${btn('frontal','Frontal','sun')}${btn('rasante','Rasante','low')}${btn('dividir','Comparar','split','dupla','Comparar luzes')}</div>
  <div id="pista" aria-live="polite"></div>
  <p class="sutil" id="comoOlhar"></p>
  ${retorno?btn('fim','Voltar ao salão','back','escuro'):btn('hipotese','Registrar hipótese','arrow','escuro')}
  <div id="contagem"></div></aside></div>`
  function olhar(i,acao='zona'){
    p.dividida=dividida=acao==='dividir'||(dividida&&acao==='zona')
    p.zona=i;p.vistos[i]|=dividida?3:1<<p.luz
    const z=zonas[i],desc=dividida?z.frontal+' '+z.rasante:p.luz?z.rasante:z.frontal
    if(!$('.zonas').children.length) $('.zonas').innerHTML=zonas.map((z,n)=>btn('zona'+n,`<strong>0${n+1}</strong> ${z.nome}<span></span>`)).join('')
    zonas.forEach((z,n)=>{
      let b=$('[data-a=zona'+n+']')
      b.setAttribute('aria-pressed',i===n)
      b.querySelector('span').innerHTML=p.vistos[n]===3?icone('check'):''
      b.setAttribute('aria-label',z.nome+', '+['pendente','falta luz rasante','falta luz frontal','examinada'][p.vistos[n]])
    })
    ;['frontal','rasante'].forEach((v,n)=>$('[data-a='+v+']').setAttribute('aria-pressed',!dividida&&n===p.luz))
    $('[data-a=dividir]').setAttribute('aria-pressed',dividida)
    if(dividida)$('#comoOlhar').textContent='Arraste ↔ sobre a mesma pincelada.'
    $('#pista').innerHTML=`<h2>${z.nome}</h2>${dividida?`<p><b>Frontal</b> ${z.frontal}</p><p><b>Rasante</b> ${z.rasante}</p>`:`<p>${desc}</p>`}`
    if(!p.reduzido)$('#pista').animate([{opacity:.35,transform:'translateY(3px)'},{opacity:1,transform:'none'}],{duration:240})
    $('#quadro canvas').setAttribute('aria-label',z.nome+'. '+desc+' Setas movem a lupa.')
    if(!retorno){
      const proximos=[i,(i+1)%3,(i+2)%3],proxima=proximos.find(j=>p.vistos[j]!==3)
      const botao=$('[data-a=hipotese]')
      if(feito()){
        botao.innerHTML='Registrar hipótese '+icone('arrow')
      }else{
        const nome=proxima===i?(p.luz?'Ver luz frontal':'Ver luz rasante'):'Examinar '+zonas[proxima].nome.toLowerCase()
        botao.innerHTML=nome+icone('arrow')
      }
      botao.dataset.alvo=proxima??''
      const total=contagem(p)
      $('#contagem').innerHTML=`<progress max="6" value="${total}" aria-label="Pistas registradas"></progress>${total} de 6 observações no caderno`
    }
    sincronizarEtapas(p)
    controle?.comando(acao);salvar(p)
  }
  controle=inspecao(p,olhar)
  controle.olhar=olhar
  controle.comparando=()=>dividida
  olhar(p.zona,dividida?'dividir':'zona')
  if(inicial){
    folha('PALÁCIO DA FALÉSIA &nbsp; / &nbsp; FIM DE TARDE','Antes da reabertura',chegada())
    moldura('.amostrasGuia canvas')
  }
}
function hipotese(){
  folha('ATO I &nbsp; / &nbsp; CADERNO','Sua hipótese',`
    <p>O que pode explicar o veio branco? Cite uma pista que levou você a pensar assim.</p>
    <form id="hip"><textarea name="hipotese" required maxlength="300" aria-label="Hipótese" placeholder="Acho que… porque…">${esc(p.hipotese)}</textarea>
    <fieldset><legend>Qual é sua confiança?</legend><div class="fila">${['Baixa','Média','Alta'].map(s=>`<label><input type="radio" name="confianca" required value="${s}" ${s===p.confianca?'checked':''}> ${s}</label>`).join('')}</div></fieldset>
    <button class="escuro">Registrar e prever ${icone('arrow')}</button></form>`)
  $('#hip textarea').oninput=e=>e.target.setCustomValidity('')
  $('#hip').onsubmit=e=>{
    e.preventDefault()
    if(p.hipotese.trim())prever()
    else {const t=$('#hip textarea');t.setCustomValidity('Escreva sua hipótese antes de avançar.');t.reportValidity()}
  }
}
function prever(){
  if(p.ato==='lab'){
    folha('ATO II &nbsp; / &nbsp; CADERNO','Minha previsão',`
      <blockquote>${previsoes[p.previsao]}</blockquote>
      <p>${p.menor<10?resultado():'Continue a secagem e compare as amostras A e B.'}</p>
      ${p.menor<10?`<p class="lembrete">${confronto()}</p>`:''}
      ${btn('fechar','Voltar à comparação','back','escuro')}`)
    return
  }
  folha('ATO II &nbsp; / &nbsp; MAQUETE DIGITAL','Quando a água sair…',`
    <p>Deixamos o mural intacto. Imagine dois fragmentos virtuais de reboco com os mesmos poros e 20 mL de água cada. Só B recebe 1 g de um sal fictício dissolvido.</p>
    <p>Ao secar completamente, o que você prevê?</p>
    <form id="pre"><fieldset>${previsoes.map((s,i)=>`<label class="escolha"><input type="radio" name="previsao" required value="${i}" ${p.previsao===String(i)?'checked':''}>${s}</label>`).join('')}</fieldset>
    <div class="fila">${btn('hipotese','Rever hipótese','back')}<button class="escuro">Abrir a maquete ${icone('arrow')}</button></div></form>`)
  $('#pre').onsubmit=e=>{e.preventDefault();fechar();if(p.ato!=='lab')entrarLab()}
}
async function entrarLab(){
  if(travado)return
  travado=true
  try{
    const modulo=import('./lab.mjs')
    if(!p.reduzido){
      const [{rocha}]=await Promise.all([import('./poros.mjs'),obra.decode()])
      const base=rocha()
      document.body.insertAdjacentHTML('beforeend','<div id="mergulho"><canvas class="trecho" width="1440" height="900"></canvas><i></i><button type="button" class="pular" data-a="saltar">Pular transição</button></div>')
      detalhe($('#mergulho .trecho'),1,740)
      $('#mergulho i').append(base)
      app.inert=true;$('header').inert=true
      $('#mergulho button').focus({preventScroll:true})
      await new Promise(r=>{
        const id=setTimeout(r,1850)
        sairMergulho=()=>{clearTimeout(id);$('#mergulho')?.remove();r()}
      })
    }
    await modulo
    await ir('lab')
  }finally{
    app.inert=false;$('header').inert=false;travado=false;sairMergulho=null
    if($('#mergulho')){const v=$('#mergulho');v.classList.add('sair');v.inert=true;setTimeout(()=>v.remove(),600)}
    app.focus()
  }
}

function resultado(){
  const b=equilibrio(p.menor)
  if(!p.menor)return 'Ao fim da secagem, A ficou sem cristais e todo o sal de B (1,00 g) cristalizou.'
  if(p.menor>=10)return `No menor volume observado (${numero(p.menor,1)} mL), não havia cristais. Todo o sal de B ainda estava dissolvido.`
  return `No menor volume observado (${numero(p.menor,1)} mL), A ficou sem cristais. Em B, havia ${numero(b.dissolvido)} g de sal dissolvido e ${numero(b.cristalizado)} g em cristais.`
}
function confronto(){
  if(!p.previsao||p.menor>=10)return ''
  if(p.menor>0)return 'Até aqui, só B formou cristais. Sua previsão se refere à secagem completa. Para conferi-la, leve a água a 0 mL.'
  if(p.previsao==='0')return 'Sua previsão coincidiu com o ensaio. A água saiu das duas amostras, mas só B tinha sal para cristalizar.'
  if(p.previsao==='1')return 'A também perdeu toda a água, mas não tinha sal para formar cristais. O que isso muda na sua explicação?'
  return 'O sal estava dissolvido e ficou em B quando a água saiu. Como o aparecimento dos cristais muda sua explicação?'
}
function frases(){
  let trechos=['o veio se eleva sobre as pinceladas','a vela clara segue o desenho','o azul vizinho não exibe esse relevo','na maquete só a amostra com sal formou cristais','a luz acentua os dourados'].filter((_,i)=>p.evidencias.includes(i))
  let frase=trechos.length>1?trechos.slice(0,-1).join(', ')+' e '+trechos.at(-1):trechos[0]
  return [frase?frase[0].toUpperCase()+frase.slice(1)+'.':'',leituras[p.leitura]?.[0],limites[p.limite]?.[0]].filter(Boolean)
}
function sintese(){
  const escolhas=(nome,grupo,titulo)=>`<fieldset><legend>${titulo}</legend>${grupo.map(([s],i)=>`<label class="escolha"><input name="${nome}" type="${nome==='evidencias'?'checkbox':'radio'}" value="${i}" ${(nome==='evidencias'?p.evidencias.includes(i):p[nome]===String(i))?'checked':''}>${s}</label>`).join('')}</fieldset>`
  app.innerHTML=`<div class="pagina"><div class="titulo"><div><small>ATO III &nbsp; / &nbsp; CURADORIA</small><h1>A sala reabre</h1></div>${btn('lab','Rever a maquete','back')}</div>
  <div class="balanco"><section><h2>O que contar ao público?</h2>
  <div class="resumo">
  <p><b>Hipótese</b> “${esc(p.hipotese)}” <span>Confiança ${p.confianca.toLowerCase()}</span></p>
  <p><b>Previsão</b> ${previsoes[p.previsao]??'Sem registro.'}</p>
  <p><b>Resultado</b> ${resultado()}</p>
  <p class="lembrete">${confronto()}</p></div>
  <p>Escolha uma ou mais observações. Depois, complete a legenda com uma interpretação e uma dúvida.</p>
  ${escolhas('evidencias',evidencias,'1. Quais observações sustentam sua leitura?')}
  ${escolhas('leitura',leituras,'2. O que os indícios sugerem?')}
  ${escolhas('limite',limites,'3. O que permanece em aberto?')}</section>
  <aside><div class="miniatura"><img src="./arte/festa.webp" alt="A cidade em festa sobre o mar"><canvas width="1859" height="846" aria-hidden="true"></canvas></div><div class="papel">
  <small>LEGENDA DE MUSEU <span id="partes"></span></small>
  <blockquote id="previa"></blockquote>
  <p id="falta" role="status"></p>
  <details id="comentarios"><summary>Revisar as escolhas</summary><div id="retorno"></div></details>
  ${btn('fim','Reabrir o salão','arrow','escuro')}
  </div></aside></div></div>`
  moldura('.miniatura canvas')
  avaliar()
}
function avaliar(){
  const itens=p.evidencias
  const legenda=frases()
  $('#previa').textContent=legenda.join(' ')||'Sua legenda aparecerá aqui.'
  $('#partes').textContent=legenda.length+' de 3'
  const proximo=!itens.length?'Selecione ao menos uma observação.':
    !p.leitura?'Escolha uma interpretação dos indícios.':!p.limite?'Indique o que ainda precisa ser investigado.':''
  const fraca=itens.every(i=>i===4)
  $('#falta').textContent=proximo||(fraca?'Os tons dourados explicam o relevo? Reveja suas pistas antes de abrir o salão.':
    p.leitura==='1'?'Como a hipótese de tinta explica os grãos que fazem sombra?':
    !itens.includes(0)||!itens.includes(3)?'Considere ligar o relevo do veio ao que aconteceu na maquete.':
    'A legenda reúne o que foi visto, uma interpretação e uma dúvida.')
  $('#comentarios').hidden=!legenda.length
  if(!p.reduzido)$('#previa').animate([{opacity:.55},{opacity:1}],{duration:240})
  let notas=itens.map(i=>evidencias[i][1])
  if(!itens.includes(0))notas.push('Que pista do próprio veio permite distinguir uma pincelada de material sobreposto?')
  if(!itens.includes(3))notas.push('Inclua a comparação com o controle para explicar o papel do sal.')
  if(p.leitura!=='')notas.push(leituras[p.leitura][1])
  if(p.limite!=='')notas.push(limites[p.limite][1])
  $('#retorno').innerHTML=notas.map(t=>`<p>${t}</p>`).join('')
  $('[data-a=fim]').disabled=legenda.length!==3
}
function final(){
  app.innerHTML=salao(true)+`<section class="encerramento">
  <div class="acoes"><div class="segmento">${btn('obra','Obra')}${btn('camadas','Camadas de evidência','layers')}</div>
  ${btn('rever','Comparar de perto','lens')}${btn('sintese','Editar legenda','book')}${btn('postal','Salvar postal','photo')}${btn('exportar','Exportar ficha','download','ouro')}</div>
  <p id="instrucaoCamadas" hidden>Escolha um número na pintura para rever a pista e sua possível explicação.</p><div class="placa"><h1>O Afresco <em>das Marés</em></h1><p>${frases().join(' ')}</p></div></section>`
  moldura();alternar(false)
}
function alternar(sim){
  $('.ambiente').classList.toggle('evidente',sim)
  $('#instrucaoCamadas').hidden=!sim
  $('.pintura').querySelectorAll('button').forEach(b=>b.remove())
  if(sim)zonas.forEach((z,i)=>{
    const b=document.createElement('button')
    b.dataset.a='evidencia'+i;b.className='marca';b.style.left=z.x*100+'%';b.style.setProperty('--pista',z.y)
    b.textContent='0'+(i+1);b.setAttribute('aria-label',z.nome)
    $('.pintura').append(b)
  })
  $('[data-a=obra]').setAttribute('aria-pressed',!sim)
  $('[data-a=camadas]').setAttribute('aria-pressed',sim)
}
function exportar(){
  const linhas=['O AFRESCO DAS MARÉS','Palácio da Falésia · Ficha de investigação','','O QUE OBSERVEI',...registro(),p.notas[0],'','O QUE ESTOU INFERINDO',p.notas[1],'Hipótese: '+p.hipotese,'Confiança: '+p.confianca]
  if(p.previsao)linhas.push('','MAQUETE DIGITAL','Previsão: '+previsoes[p.previsao],'Controle A sem sal e B com 1 g. Ambos começam com 20 mL de água.','Sal-modelo fictício · 0,10 g/mL · equilíbrio instantâneo.',p.menor<20?resultado():'Secagem ainda não registrada.',confronto(),p.voltou?'Houve reumidificação após a cristalização.':'','Distribuição espacial ilustrativa. Não identifica o material da obra.')
  if(p.evidencias.length)linhas.push('','EVIDÊNCIAS SELECIONADAS',...p.evidencias.map(i=>evidencias[i][0]))
  if(frases().length===3)linhas.push('','LEGENDA',frases().join(' '))
  let a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob(['\uFEFF'+linhas.join('\r\n')],{type:'text/plain;charset=utf-8'}))
  a.download='Ficha-do-Afresco.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
async function ir(ato){
  if(ato!=='sala')p.retomar=''
  fechar();pular();controle?.parar();controle=null;p.ato=ato;salvar(p)
  document.body.className=ato+(p.reduzido?' reduzido':'')
  topo()
  if(ato==='sala')entrada()
  if(ato==='olhar'||ato==='rever')observar(ato==='rever')
  if(ato==='lab'){
    const [modulo]=await Promise.all([import('./lab.mjs'),obra.decode()])
    if(p.ato!==ato)return
    controle=modulo.laboratorio(p,{app,botao:btn,icone})
  }
  if(ato==='sintese')sintese()
  if(ato==='fim')final()
  window.scrollTo(0,0)
  if(!modal.open)app.focus({preventScroll:true})
}
document.addEventListener('click',async e=>{
  const a=e.target.closest('[data-a]')?.dataset.a
  if(a==='saltar'||a==='pular'){sairMergulho?.();pular();return}
  if(!a||travado||e.target.closest('#vista'))return
  if(document.body.classList.contains('abertura'))pular()
  if(a.startsWith('ir-'))return ir(a.slice(3))
  if(['olhar','rever','lab','sintese','fim'].includes(a))return ir(a)
  if(a==='tela'){
    try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
    catch{$('#aviso').textContent='Tela cheia indisponível neste navegador.'}
  }
  if(a==='fechar')fechar()
  if(a==='opcoes')opcoes()
  if(a==='repetir'&&p.ato==='sala'){fechar();entrada(true);return}
  if(a==='guia')folha('PALÁCIO DA FALÉSIA','Guia da visita',guia(p))
  if(a==='caderno')caderno()
  if(a==='hipotese'){
    if(feito())hipotese()
    else{
      const alvo=Number(e.target.closest('button').dataset.alvo)
      if(alvo===p.zona){p.luz=1-p.luz;controle.olhar(alvo,'iluminar')}
      else controle.olhar(alvo)
    }
  }
  if(a==='dividir')controle.olhar(p.zona,controle.comparando()?'iluminar':'dividir')
  if(a==='aba0'||a==='aba1')aba(Number(a.at(-1)))
  if(a==='inicio'){primeira=false;p.retomar=p.ato;return ir('sala')}
  if(a==='contemplar')galeria(p.reduzido)
  if(a==='prever')prever()
  if(a==='exportar')exportar()
  if(a==='postal'){
    const botao=e.target.closest('button')
    botao.disabled=true
    try{await (await import('./postal.mjs')).postal(frases().join(' '))}
    catch{$('#aviso').textContent='Não foi possível salvar o postal. A ficha continua disponível.'}
    finally{botao.disabled=false}
  }
  if(a==='apagar')folha('CADERNO','Apagar tudo?',`<p>As notas, a hipótese, a legenda e o progresso neste navegador serão apagados.</p><div class="fila">${btn('caderno','Cancelar')}${btn('confirmar','Apagar e recomeçar','','escuro')}</div>`)
  if(a==='confirmar'){p={...novo(),reduzido:p.reduzido};primeira=true;return ir('sala')}
  if(a.startsWith('zona'))return controle.olhar(Number(a.at(-1)))
  if(a==='frontal'||a==='rasante'){p.luz=Number(a==='rasante');return controle.olhar(p.zona,'iluminar')}
  if(a==='obra'||a==='camadas'){
    alternar(a==='camadas')
    if(a==='camadas'&&$('.pintura').getBoundingClientRect().top<0)window.scrollTo({top:0,behavior:p.reduzido?'instant':'smooth'})
  }
  if(a.startsWith('evidencia')){
    const i=Number(a.at(-1)),z=zonas[i]
    folha('PISTA 0'+(i+1)+' &nbsp; / &nbsp; LUZ RASANTE',z.nome,`<canvas class="recorte" width="920" height="330" aria-hidden="true"></canvas><h3>Observação</h3><p>${z.frontal} ${z.rasante}</p><h3>Inferência possível</h3><p>${z.inferir}</p>${i===1?`<p>${resultado()}</p>`:''}<div class="fila">${btn('ampliarPista'+i,'Ver na lupa','lens')}${btn('evidencia'+((i+1)%3),'Próxima pista','arrow','escuro')}</div>`)
    await obra.decode()
    if($('.recorte'))detalhe($('.recorte'),i,[350,192,405][i])
  }
  if(a.startsWith('ampliarPista')){
    p.zona=Number(a.at(-1));p.luz=1;p.dividida=false
    return ir('rever')
  }
  if(a.startsWith('ml')||a.startsWith('Arrow')||['corte','face','ampliarLab','direcoes','guiado','mais','menos','lupa','centro','secar','molhar','rodar','passo','zerar'].includes(a))controle?.comando(a)
})
document.addEventListener('input',({target:t})=>{
  if(t.id==='reduzir'){p.reduzido=t.checked;document.body.classList.toggle('reduzido',t.checked)}
  if(t.id==='observacao'||t.id==='inferencia')p.notas[Number(t.id==='inferencia')]=t.value
  if(['hipotese','confianca','previsao','leitura','limite'].includes(t.name))p[t.name]=t.value
  if(t.name==='evidencias')p.evidencias=Array.from(document.querySelectorAll('[name=evidencias]:checked'),b=>Number(b.value))
  if(['evidencias','leitura','limite'].includes(t.name))avaliar()
  if(t.name)sincronizarEtapas(p)
  salvar(p)
})
document.addEventListener('keydown',e=>{if(e.key==='Escape'){pular();sairMergulho?.()}})
document.addEventListener('visibilitychange',()=>{
  document.body.classList.toggle('oculto',document.hidden)
  if(document.hidden)controle?.pausa?.()
})
ir(p.ato)
