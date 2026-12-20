import {botao as btn,icone} from './icones.mjs'
import {novo,carregar,salvar} from './progresso.mjs'
import {zonas,previsoes,evidencias,leituras,limites} from './conteudo.mjs'
import {salao,moldura,inspecao,obra} from './cena.mjs'
import {numero,equilibrio} from './modelo.mjs'

const $=s=>document.querySelector(s),app=$('main'),modal=$('dialog')
let p=carregar(),controle,abertura,primeira=true,travado=false
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const feito=()=>p.vistos.every(v=>v===3)
const registro=()=>zonas.flatMap((z,i)=>[0,1].filter(l=>p.vistos[i]&(1<<l)).map(l=>z.nome+' · '+(l?'Rasante — '+z.rasante:'Frontal — '+z.frontal)))
const fechar=()=>modal.close()
function folha(rotulo,titulo,body){
  controle?.pausa?.()
  modal.innerHTML=`${btn('fechar','','close','fechar','Fechar')}<small>${rotulo}</small><h2>${titulo}</h2>${body}`
  modal.setAttribute('aria-label',titulo)
  if(!modal.open)modal.showModal()
  modal.scrollTop=0; modal.querySelector('button').focus({preventScroll:true})
}
function topo(){
  const nome=['sala','fim'].includes(p.ato)?'Palácio da Falésia':'O Afresco das Marés'
  const noSalao=['sala','fim'].includes(p.ato)
  const marca=`<img src="./arte/sol.svg" alt="">${nome}`
  $('header').innerHTML=`${noSalao?`<div class="marcaSol">${marca}</div>`:btn('inicio',marca,'','marcaSol','Voltar ao salão sem perder o progresso')}
  ${noSalao?'':`<div class="atos" aria-label="Etapa atual">${['Inspeção','Maquete','Legenda'].map((etapa,i)=>`<span class="${['olhar','lab','sintese'][i]===p.ato?'atual':''}">${['I','II','III'][i]} &nbsp;${etapa}</span>`).join('')}</div>`}
  <nav>${noSalao?btn('contemplar','<span>Ver obra</span>','eye','','Ver obra sem a interface'):''}
  ${btn('caderno','<span>Caderno</span>','book','','Caderno de evidências')}
  <i></i>${btn('opcoes','','settings','','Opções de visita')}
  ${document.fullscreenEnabled?btn('tela','','full','','Tela cheia'):''}</nav>`
}
function caderno(){
  folha('ARQUIVO DA VISITA','Caderno de evidências',`
  <div class="abas">${btn('aba0','Observações')}${btn('aba1','Inferências')}</div>
  <section id="observadas"><h3>O que observei</h3>
  ${registro().length?registro().map(t=>`<p class="linha">${t}</p>`).join(''):'<p>Examine as três regiões nas duas iluminações para registrar pistas.</p>'}
  ${p.menor<10?`<p>${resultado()}</p>`:''}
  <textarea maxlength="1200" id="observacao" aria-label="O que observei" placeholder="Adicione uma observação…">${esc(p.notas[0])}</textarea>
  </section><section id="inferidas" hidden><h3>O que estou inferindo</h3>
  ${p.hipotese?`<p>Hipótese · ${esc(p.hipotese)}<br>Confiança ${p.confianca.toLowerCase()}</p>`:''}
  ${p.previsao?`<p>Previsão · ${previsoes[p.previsao]}</p>`:''}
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
  <label class="escolha"><input type="checkbox" id="reduzir" ${p.reduzido?'checked':''}>Reduzir movimento</label>
  <p>Suprime os movimentos de câmera e espaça as mudanças na maquete. A visita é silenciosa.</p>
  <h3>Teclado</h3><p>Use Tab para navegar e Enter ou Espaço para escolher. Com a lupa em foco, mova com as setas e ajuste a ampliação com + ou −. Esc fecha uma ficha ou pula a abertura.</p>
  <p>Visita em três atos · 10 a 15 minutos, no seu ritmo.</p>${btn('fechar','Continuar','','escuro')}`)
}
function pular(){
  if($('.convite'))$('.convite').inert=false
  clearTimeout(abertura);document.body.classList.remove('abertura')
  document.querySelectorAll('.porta,.pular').forEach(e=>e.remove())
}
function entrada(){
  app.innerHTML=salao()+`<section class="convite">
  <div class="ornato"><i></i>✦<i></i></div>
  <h1>O Afresco <em>das Marés</em></h1>
  <p>Um mural que o mar continua pintando</p>
  ${btn(p.retomar||'olhar',p.retomar?'Retomar visita':'Iniciar visita','arrow','ouro grande')}
  </section><div class="tempo">${icone('clock')} 10–15 min</div>`
  moldura()
  if(!p.reduzido && primeira && !p.retomar){
    $('.convite').inert=true
    app.insertAdjacentHTML('beforeend',`<div class="porta esquerda"></div><div class="porta direita"></div>${btn('pular','Pular abertura','arrow','pular')}`)
    document.body.classList.add('abertura')
    abertura=setTimeout(pular,7600)
  }
  primeira=false
}
function observar(retorno){
  const inicial=!p.vistos.some(Boolean)
  let dividida=false
  app.innerHTML=`<div class="inspecao"><div id="quadro">
  <canvas tabindex="0" role="img" aria-label="Lupa. Use setas para mover e mais ou menos para ampliar."></canvas>
  <div class="legendasLuz" aria-hidden="true"><span>Frontal</span><span>Rasante</span></div><div class="ferramentas">${btn('lupa','','lens','','Alternar lupa')}${btn('menos','','minus','','Diminuir zoom')}<span id="escala"></span>${btn('mais','','plus','','Aumentar zoom')}${btn('centro','','reset','','Centralizar na pista')}</div>
  </div><aside class="papel ficha"><small>${retorno?'SALA REABERTA':'ATO I &nbsp; / &nbsp; INSPEÇÃO'}</small>
  <h1>O que o branco esconde</h1>
  <p>O salão reabre ao anoitecer. Documente a pintura. <strong>O branco já fazia parte da obra ou apareceu depois?</strong></p>
  <div class="zonas"></div>
  <div class="segmento">${btn('frontal','Frontal','sun')}${btn('rasante','Rasante','low')}</div>
  ${btn('dividir','Comparar luzes','split','dupla')}
  <div id="pista" aria-live="polite"></div>
  <p class="sutil">Arraste ou use as setas. A luz revela o relevo, sem identificar o material.</p>
  ${retorno?btn('fim','Voltar ao salão','back','escuro'):btn('hipotese','Registrar hipótese','arrow','escuro')}
  <div id="contagem"></div></aside></div>`
  function olhar(i,acao='zona'){
    dividida=acao==='dividir'||(dividida&&acao==='zona')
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
    $('[data-a=dividir]').innerHTML=icone('split')+(dividida?'Sair da comparação':'Comparar luzes')
    $('#pista').innerHTML=`<h2>${z.nome}</h2><p>${desc}</p>`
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
      const total=p.vistos.reduce((a,n)=>a+[0,1,1,2][n],0)
      $('#contagem').innerHTML=`<progress max="6" value="${total}" aria-label="Pistas registradas"></progress>${total} de 6 observações no caderno`
    }
    controle?.comando(acao);salvar(p)
  }
  controle=inspecao(p,olhar)
  controle.olhar=olhar
  controle.comparando=()=>dividida
  olhar(p.zona)
  if(inicial)folha('PALÁCIO DA FALÉSIA &nbsp; / &nbsp; FIM DE TARDE','Antes que as portas se abram',`
    <p>O mar bate na rocha sob o salão. Do alto da falésia, a cidade pintada parece inteira. De perto, algo branco rasga a água azul.</p>
    <p>Você tem até a reabertura para deixar um registro. Compare o branco da vela com o veio e o azul vizinho. Mude a luz em cada trecho.</p>
    <p>O que seria evidência suficiente para distinguir tinta de algo que veio depois?</p>${btn('fechar','Examinar o mural','arrow','escuro')}`)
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
      <p>${p.menor<10?resultado():'Continue a secagem e compare os dois corpos de prova.'}</p>
      ${btn('fechar','Voltar à comparação','back','escuro')}`)
    return
  }
  folha('ATO II &nbsp; / &nbsp; MAQUETE DIGITAL','Quando a água sair…',`
    <p>Deixamos o mural intacto. Imagine dois fragmentos virtuais de reboco com os mesmos poros e 20 mL de água cada. Só B recebe 1 g de um sal fictício dissolvido.</p>
    <p>Ao secar completamente, o que você prevê?</p>
    <form id="pre"><fieldset>${previsoes.map((s,i)=>`<label class="escolha"><input type="radio" name="previsao" required value="${i}" ${p.previsao===String(i)?'checked':''}>${s}</label>`).join('')}</fieldset>
    <button class="escuro">${p.ato==='lab'?'Voltar à comparação':'Entrar na parede'} ${icone('arrow')}</button></form>`)
  $('#pre').onsubmit=e=>{e.preventDefault();fechar();if(p.ato!=='lab')entrarLab()}
}
async function entrarLab(){
  if(travado)return
  travado=true
  try{
    const modulo=import('./lab.mjs')
    if(!p.reduzido){
      controle.olhar(1)
      const {rocha}=await import('./poros.mjs')
      document.body.insertAdjacentHTML('beforeend','<div id="mergulho"><i></i></div>')
      $('#mergulho i').append(rocha())
      app.inert=true;$('header').inert=true
      await new Promise(r=>setTimeout(r,2550))
    }
    await modulo
    await ir('lab')
  }finally{
    app.inert=false;$('header').inert=false;travado=false
    if($('#mergulho')){const v=$('#mergulho');v.classList.add('sair');setTimeout(()=>v.remove(),1300)}
    app.focus()
  }
}

function resultado(){
  const b=equilibrio(p.menor)
  return `No menor volume observado (${numero(p.menor,1)} mL), o controle A ficou sem cristais. Em B, ${numero(b.dissolvido)} g de sal ficaram dissolvidos e ${numero(b.cristalizado)} g cristalizaram.`
}
function frases(){
  let trechos=['o veio se eleva sobre as pinceladas','a vela clara segue o desenho','o azul vizinho não exibe esse relevo','na maquete só o corpo com sal formou cristais','a luz acentua os dourados'].filter((_,i)=>p.evidencias.includes(i))
  let frase=trechos.length>1?trechos.slice(0,-1).join(', ')+' e '+trechos.at(-1):trechos[0]
  return [frase?frase[0].toUpperCase()+frase.slice(1)+'.':'',leituras[p.leitura]?.[0],limites[p.limite]?.[0]].filter(Boolean)
}
function sintese(){
  const escolhas=(nome,grupo,titulo)=>`<fieldset><legend>${titulo}</legend>${grupo.map(([s],i)=>`<label class="escolha"><input name="${nome}" type="${nome==='evidencias'?'checkbox':'radio'}" value="${i}" ${(nome==='evidencias'?p.evidencias.includes(i):p[nome]===String(i))?'checked':''}>${s}</label>`).join('')}</fieldset>`
  app.innerHTML=`<div class="pagina"><div class="titulo"><div><small>ATO III &nbsp; / &nbsp; CURADORIA</small><h1>A sala reabre</h1></div>${btn('lab','Rever a maquete','back')}</div>
  <div class="balanco"><section><h2>O que contar ao público?</h2>
  <p>Você escreveu “${esc(p.hipotese)}” com confiança ${p.confianca.toLowerCase()}.</p>
  <p>Sua previsão foi “${previsoes[p.previsao]}” ${resultado()}</p>
  ${escolhas('evidencias',evidencias,'1. Quais observações sustentam sua leitura?')}
  ${escolhas('leitura',leituras,'2. O que os indícios sugerem?')}
  ${escolhas('limite',limites,'3. O que permanece em aberto?')}</section>
  <aside><div class="miniatura"><img src="./arte/festa.webp" alt="A cidade em festa sobre o mar"><canvas width="1859" height="846" aria-hidden="true"></canvas></div><div class="papel">
  <small>LEGENDA DE MUSEU &nbsp; / &nbsp; TRÊS FRASES</small>
  <blockquote id="previa"></blockquote><div id="retorno" aria-live="polite"></div>
  ${btn('fim','Reabrir o salão','arrow','escuro')}
  </div></aside></div></div>`
  moldura('.miniatura canvas')
  avaliar()
}
function avaliar(){
  const itens=p.evidencias
  $('#previa').textContent=frases().join(' ')||'Escolha as evidências para compor sua legenda.'
  let notas=itens.map(i=>evidencias[i][1])
  if(!itens.includes(0))notas.push('Que pista do próprio veio permite distinguir uma pincelada de material sobreposto?')
  if(!itens.includes(3))notas.push('Inclua a comparação com o controle para explicar o papel do sal.')
  if(p.leitura!=='')notas.push(leituras[p.leitura][1])
  if(p.limite!=='')notas.push(limites[p.limite][1])
  $('#retorno').innerHTML=notas.map(t=>`<p>${t}</p>`).join('')
  $('[data-a=fim]').disabled=frases().length!==3
}
function final(){
  app.innerHTML=salao(true)+`<section class="encerramento">
  <div class="acoes"><div class="segmento">${btn('obra','Obra')}${btn('camadas','Camadas de evidência','layers')}</div>
  ${btn('rever','Comparar de perto','lens')}${btn('sintese','Editar legenda','book')}${btn('postal','Salvar postal','photo')}${btn('exportar','Exportar ficha','download','ouro')}</div>
  <div class="placa"><h1>O Afresco <em>das Marés</em></h1><p>${frases().join(' ')}</p></div></section>`
  moldura();alternar(false)
}
function alternar(sim){
  $('.ambiente').classList.toggle('evidente',sim)
  $('.pintura').querySelectorAll('button').forEach(b=>b.remove())
  if(sim)zonas.forEach((z,i)=>{
    let b=document.createElement('button')
    b.dataset.a='evidencia'+i;b.className='marca';b.style.left=z.x*100+'%';b.style.top=z.y*100+'%';b.textContent='0'+(i+1);b.setAttribute('aria-label',z.nome)
    $('.pintura').append(b)
  })
  $('[data-a=obra]').setAttribute('aria-pressed',!sim)
  $('[data-a=camadas]').setAttribute('aria-pressed',sim)
}
function exportar(){
  const linhas=['O AFRESCO DAS MARÉS','Palácio da Falésia · Ficha de investigação','','O QUE OBSERVEI',...registro(),p.notas[0],'','O QUE ESTOU INFERINDO',p.notas[1],'Hipótese: '+p.hipotese,'Confiança: '+p.confianca]
  if(p.previsao)linhas.push('','MAQUETE DIGITAL','Previsão: '+previsoes[p.previsao],'Controle A sem sal e B com 1 g. Ambos começam com 20 mL de água.','Sal-modelo fictício · 0,10 g/mL · equilíbrio instantâneo.',resultado(),p.voltou?'Houve reumidificação após a cristalização.':'','Distribuição espacial ilustrativa. Não identifica o material da obra.')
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
  if(ato==='lab'){await obra.decode();controle=(await import('./lab.mjs')).laboratorio(p,{app,botao:btn,icone})}
  if(ato==='sintese')sintese()
  if(ato==='fim')final()
  window.scrollTo(0,0)
  if(!modal.open)app.focus({preventScroll:true})
}
document.addEventListener('click',async e=>{
  const a=e.target.closest('[data-a]')?.dataset.a
  if(!a||travado)return
  if(document.body.classList.contains('abertura'))pular()
  if(['olhar','rever','lab','sintese','fim'].includes(a))return ir(a)
  if(a==='tela'){
    try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
    catch{$('#aviso').textContent='Tela cheia indisponível neste navegador.'}
  }
  if(a==='fechar')fechar()
  if(a==='opcoes')opcoes()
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
  if(a==='contemplar')contemplar()
  if(a==='voltar')sairVista()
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
  if(a==='obra'||a==='camadas')alternar(a==='camadas')
  if(a.startsWith('evidencia')){
    let z=zonas[a.at(-1)]
    folha('CAMADAS DE EVIDÊNCIA',z.nome,`<h3>Observação</h3><p>${z.frontal} ${z.rasante}</p><h3>Inferência possível</h3><p>${z.inferir}</p>${a.endsWith('1')?`<p>${resultado()}</p>`:''}${btn('fechar','Voltar','','escuro')}`)
  }
  if(a.startsWith('ml')||a.startsWith('Arrow')||['corte','face','mais','menos','lupa','centro','secar','molhar','rodar','passo','zerar'].includes(a))controle?.comando(a)
})
document.addEventListener('input',({target:t})=>{
  if(t.id==='reduzir'){p.reduzido=t.checked;document.body.classList.toggle('reduzido',t.checked)}
  if(t.id==='observacao'||t.id==='inferencia')p.notas[Number(t.id==='inferencia')]=t.value
  if(['hipotese','confianca','previsao','leitura','limite'].includes(t.name))p[t.name]=t.value
  if(t.name==='evidencias')p.evidencias=Array.from(document.querySelectorAll('[name=evidencias]:checked'),b=>Number(b.value))
  if(['evidencias','leitura','limite'].includes(t.name))avaliar()
  salvar(p)
})
function contemplar(){
  const vista=document.createElement('dialog')
  vista.id='vista';vista.setAttribute('aria-label','Contemplação do mural')
  vista.innerHTML=`<div class="inteiro"><img src="./arte/festa.webp" alt="A cidade em festa, com o veio branco sobre o mar azul"><canvas width="1859" height="846"></canvas></div>${btn('voltar','Voltar','close')}`
  document.body.append(vista)
  moldura('#vista canvas')
  vista.onclose=()=>vista.remove()
  vista.showModal()
}
function sairVista(){$('#vista')?.close()}
document.addEventListener('keydown',e=>{if(e.key==='Escape')pular()})
document.addEventListener('visibilitychange',()=>{
  document.body.classList.toggle('oculto',document.hidden)
  if(document.hidden)controle?.pausa?.()
})
ir(p.ato)


