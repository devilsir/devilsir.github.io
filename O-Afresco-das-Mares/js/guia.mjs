import {botao} from './icones.mjs'
import {zonas} from './conteudo.mjs'

const partes=[
  ['olhar','Inspeção','Olhe para o branco','Compare a vela, o veio e o azul em duas luzes. Registre o que você acha que aconteceu e o que espera ver na maquete.'],
  ['lab','Maquete','Siga a água','Seque dois pedaços virtuais de parede. Compare as amostras no mesmo volume de água e observe o que muda quando a água volta.'],
  ['sintese','Legenda','Conte o que descobriu','Escolha pistas, uma explicação possível e uma dúvida. Essas três partes formam a legenda que vai acompanhar a obra.']
]
export const contagem=p=>p.vistos.reduce((a,n)=>a+[0,1,1,2][n],0)
export function etapas(p){
  const lab=Boolean(p.hipotese.trim()&&p.confianca&&p.previsao&&contagem(p)===6)||p.menor<10
  return partes.map(([a,nome,titulo,descricao],i)=>({
    a,nome,titulo,descricao,feita:[contagem(p)===6&&Boolean(p.previsao),p.menor<10,Boolean(p.evidencias.length&&p.leitura&&p.limite)][i],atual:p.ato===a||(p.ato==='rever'&&i===0),
    aberta:[true,lab,p.menor<10][i],
    status:[contagem(p)+' de 6 observações',p.menor<10?'Cristais observados':lab?'Seque abaixo de 10 mL':'Registre sua previsão primeiro',
      p.menor<10?([p.evidencias.length,p.leitura,p.limite].filter(Boolean).length+' de 3 partes'):'Observe os cristais na maquete'][i]
  }))
}
export function caminho(p){
  return `<div class="atos" aria-label="Etapas da visita">${etapas(p).map(({a,nome,aberta,atual,feita,status},i)=>
    `<button type="button" data-a="ir-${a}" class="${atual?'atual':''} ${feita?'feita':''}" ${atual?'aria-current="step"':''} ${atual||!aberta?'disabled':''} title="${status}"><i>${['I','II','III'][i]}</i>${nome}</button>`).join('')}</div>`
}
export function sincronizarEtapas(p){
  for(const {a,aberta,atual,feita,status} of etapas(p)){
    const botao=document.querySelector(`.atos [data-a="ir-${a}"]`)
    if(!botao)continue
    botao.disabled=atual||!aberta
    botao.title=status
    botao.classList.toggle('feita',feita)
  }
}
export function guia(p){
  return `${botao('aprender','Aprender a jogar em 2 minutos','aprender','atalhoGuia')}<p>O salão reabre hoje. Sua tarefa é escrever a legenda da obra. Você pode voltar às etapas já abertas e revisar o caderno a qualquer momento.</p>
  <div class="roteiro">${etapas(p).map(({a,titulo,descricao,aberta,atual,status},i)=>
    `<section><h3>0${i+1} &nbsp; ${titulo}</h3><p>${descricao}</p>${aberta&&!atual?botao(a,status,'arrow'):`<strong>${atual?'Você está aqui · ':''}${status}</strong>`}</section>`).join('')}</div>
  <details><summary>Palavras da visita</summary>
    <p><b>Afresco</b> é uma pintura feita sobre o reboco ainda úmido. O <b>veio</b> é a faixa branca que corta o mar.</p>
    <p><b>Luz frontal</b> ilumina de frente e ajuda a ver cores e contornos. A <b>rasante</b> vem de lado e destaca o relevo pelas sombras.</p>
    <p><b>Poros</b> são pequenos espaços no reboco. A água pode circular por eles e transportar sal dissolvido.</p>
    <p><b>Saturação</b> é o limite de sal que a água consegue manter dissolvido nas condições da maquete. O excesso forma cristais.</p>
    <p><b>Íon</b> é uma partícula com carga elétrica. O sal se separa em <b>cátions</b> (+) e <b>ânions</b> (−) quando a água os cerca.</p>
    <p><b>Intonaco</b> é o reboco fino de cal e areia que recebe a pintura. Ao secar, a cal vira carbonato de cálcio e prende o pigmento.</p>
    <p><b>Eflorescência</b> é um depósito de sais na superfície. Para saber do que o veio é feito, seria preciso examinar o material.</p>
  </details>${botao('fechar','Continuar visita','','escuro')}`
}
export function chegada(){
  return `<p>O salão reabre ao anoitecer. Um traço branco corta o mar azul. É tinta ou algo que se formou sobre a pintura?</p>
  <div class="amostrasGuia">${zonas.map((z,i)=>`<div><i style="--x:${z.x*100}%;--y:${z.y*100}%"><img src="./arte/festa.webp" alt="">${i===1?'<canvas width="1859" height="846" aria-hidden="true"></canvas>':''}</i>${z.nome}</div>`).join('')}</div>
  <p>Olhe cada trecho de frente para ver a cor. Depois, use a luz <strong>rasante</strong>, que vem de lado, para procurar sombras.</p>
  <p class="sutil">As seis observações entram no caderno automaticamente. No fim, você escreverá a legenda do mural.</p>
  ${botao('fechar','Examinar o mural','arrow','escuro')}`
}
