/* Junta as perguntas novas aos bancos originais e aplica a revisão das antigas.
   Carregar depois de payload.js, english-banks.js, perguntas-fundamental.js e
   perguntas-medio.js, e antes de index.js. */
(function(){
'use strict';
const PACOTE='bncc_crmg_2026_12';
const DIF={F:'Fácil',M:'Médio',D:'Difícil'};
const AREA_BNCC={'Química':'Ciências','Biologia':'Ciências','Inglês':'Língua Inglesa'};
const FUNDAMENTAL=new Set(['6º ano','7º ano','8º ano','9º ano']);
const payload=window.ROULETTE_PAYLOAD||{},ingles=window.ROULETTE_ENGLISH_BANKS||{};
const banco=modo=>ingles[modo]||(payload.dbs||{})[modo];

/* ---------- 1. Revisão das perguntas antigas ----------
   [modo, posição, começo do enunciado (conferência), alterações] */
const REVISAO=[
  // Gabarito ambíguo ou alternativa ruim
  ['1º ano',1,'Qual substância é um alcaloide',{alternativas:['Cafeína','Sacarose','Glicose','Ácido clorogênico'],correta:0}],
  ['1º ano',19,'Qual processo pode reduzir',{pergunta:'Qual processo é usado para reduzir o teor de cafeína e obter o café descafeinado?'}],
  ['3º ano',29,'O principal tipo de ligação',{alternativas:['Ligação de hidrogênio','Covalente apolar','Iônica','Metálica'],correta:2}],
  ['3º ano',38,'Em geral, aumentar a moagem',{pergunta:'Em geral, usar uma moagem mais grossa tende a:'}],
  ['3º ano',51,'A eutrofização acelerada',{alternativas:['Nitrogênio e fósforo disponíveis','Oxigênio puro sem nutrientes','Cálcio e magnésio da dureza','Sílica e areia insolúveis'],correta:0}],
  ['Coffee Lovers',4,'A trigonelina, ao degradar',{alternativas:['Niacina (vitamina B3) e voláteis','Urânio','Sal de cozinha','Ácido cafeico sem transformação'],correta:0}],
  ['Coffee Lovers',15,'A caramelização está mais',{alternativas:['Reação de aminoácidos com açúcares','Degradação térmica de açúcares','Evaporação da água do grão','Oxidação leve de ácidos orgânicos'],correta:1}],
  ['6º ano',5,"Complete: 'We love ___ grandparents.'",{pergunta:"Complete with the possessive that refers to the subject “we”: 'We love ___ grandparents.'"}],
  ['7º ano',8,"Complete: 'She ___ sleeping at 10 p.m.'",{pergunta:"Complete: 'She ___ sleeping at 10 p.m. last night.'"}],
  ['7º ano',12,"Choose the correct preposition: '___ Monday'",{pergunta:"Choose the correct preposition: 'My birthday party is ___ Monday.'"}],
  ['7º ano',13,"Choose the correct preposition: '___ 7:30 a.m.'",{pergunta:"Choose the correct preposition: 'The first class starts ___ 7:30 a.m.'",alternativas:['on','at','in','of'],correta:1}],
  ['7º ano',34,"Read: 'Maya visited London in 2024",{pergunta:"Read: 'Maya visited London in 2024 and loved the museums.' According to the text, which sentence is true?"}],
  // Perguntas repetidas dentro da mesma série
  ['3º ano',56,'Quais são os dois nutrientes',{pergunta:'Em um lago eutrofizado, por que muitos peixes morrem depois da proliferação de algas?',alternativas:['A água fica sem sais minerais','A decomposição das algas mortas consome o oxigênio dissolvido','As algas transformam a água em ácido forte','O excesso de luz chega ao fundo do lago'],correta:1,dica_texto:'Pense no que os decompositores consomem ao degradar tanta matéria orgânica.'}],
  ['3º ano',58,'Qual gás tóxico pode aumentar',{pergunta:'Por que o monóxido de carbono (CO), formado na combustão incompleta, é perigoso para as pessoas?',alternativas:['Porque transforma o oxigênio do ar em ozônio','Porque se liga à hemoglobina e dificulta o transporte de oxigênio','Porque é um gás colorido que mancha a pele','Porque congela as vias respiratórias'],correta:1,dica_texto:'Lembre-se da proteína que transporta oxigênio no sangue.'}],
  // Dicas que falavam de outro assunto
  ['1º ano',38,'A solubilidade de CO₂',{dica_texto:'Pense no refrigerante: o que acontece com o gás quando a garrafa é aberta?'}],
  ['1º ano',60,'Em compostos orgânicos do aroma',{dica_texto:'Lembre quais funções orgânicas têm oxigênio na estrutura.'}],
  ['1º ano',62,'Qual alternativa descreve melhor',{dica_texto:'Para sentir o cheiro, a molécula precisa chegar ao nariz pelo ar.'}],
  ['2º ano',18,'Em termos de macronutrientes',{dica_texto:'Pense nos componentes que formam a maior parte da massa de uma semente: reservas de energia e paredes celulares.'}],
  ['2º ano',37,'A relação entre pressão',{dica_texto:'Essa lei explica por que o gás escapa quando se abre uma garrafa de refrigerante.'}],
  ['2º ano',39,'A expressão \'subextração\'',{dica_texto:'O prefixo “sub” indica menos do que o ideal. O que acontece se poucos compostos passam para a água?'}],
  ['2º ano',49,'Qual técnica mede compostos',{dica_texto:'Compostos voláteis passam facilmente para a fase gasosa; qual técnica trabalha com gases?'}],
  ['3º ano',9,'Um exemplo de composto nitrogenado',{dica_texto:'Procure uma família de compostos com anel que contém átomos de nitrogênio.'}],
  ['3º ano',28,'O que acontece com CaCO₃',{dica_texto:'Sem CO₂ dissolvido, o bicarbonato se converte em carbonato, que é pouco solúvel.'}],
  ['Coffee Lovers',24,'Compostos voláteis são importantes',{dica_texto:'Para ser sentida como cheiro, a molécula precisa chegar ao nariz pelo ar.'}],
  ['Coffee Lovers',25,'Em torra, compostos sulfurados',{dica_texto:'Muitos compostos de enxofre são percebidos pelo olfato mesmo em quantidade mínima.'}],
  ['Coffee Lovers',72,'Compostos sulfurados em baixa',{dica_texto:'Muitos compostos de enxofre são percebidos pelo olfato mesmo em quantidade mínima.'}]
];
const revisoes=[];
REVISAO.forEach(([modo,i,inicio,muda])=>{
  const q=banco(modo)?.perguntas?.[i];
  if(!q||!String(q.pergunta).startsWith(inicio)){console.warn('Revisão não aplicada:',modo,i,inicio);return}
  const antes={pergunta:q.pergunta,alternativas:(q.alternativas||[]).slice(),dica_texto:q.dica_texto||''};
  Object.assign(q,muda);
  revisoes.push({modo,area:q.area,antes,depois:JSON.parse(JSON.stringify(q)),mudaDica:'dica_texto'in muda});
});
const assinatura=v=>JSON.stringify((v||[]).map(String).sort());
/* Corrige cópias já salvas no navegador, sem tocar no que o professor editou. */
function revisarLista(perguntas,modo){
  if(!Array.isArray(perguntas))return;
  perguntas.forEach(q=>{
    if(!q)return;
    const m=q._mode||modo;
    const r=revisoes.find(r=>r.modo===m&&r.area===q.area&&r.antes.pergunta===q.pergunta&&assinatura(r.antes.alternativas)===assinatura(q.alternativas));
    if(!r)return;
    q.pergunta=r.depois.pergunta;
    q.alternativas=r.depois.alternativas.slice();
    q.correta=r.depois.correta;
    if(r.mudaDica&&String(q.dica_texto||'')===r.antes.dica_texto)q.dica_texto=r.depois.dica_texto;
  });
}

/* ---------- 2. Perguntas novas ---------- */
function habilidades(texto){
  const lista=String(texto||'').split(/\s+/).filter(Boolean);
  // Códigos terminados em MG (ou em X, adaptados) são do CRMG; o X não existe na BNCC.
  return{bncc:lista.filter(c=>!c.endsWith('MG')).map(c=>c.replace(/X[A-Z]?$/,'')),crmg:lista};
}
let posicao=0;
function montar(bloco,[dif,pergunta,resposta,dica,explicacao,codigos]){
  const h=habilidades(codigos);
  const componente=FUNDAMENTAL.has(bloco.modo)?AREA_BNCC[bloco.materia]:bloco.materia==='Inglês'?'Língua Inglesa':`Ciências da Natureza (${bloco.materia})`;
  const q={materia:bloco.materia,area:bloco.area,tipo:'objetiva',pergunta,dificuldade:DIF[dif],dica_texto:dica,dica_imagem:'',explicacao,builtin_patch:PACOTE,
    bncc:{componente,habilidades:h.bncc},crmg:{alinhamento:'Currículo Referência de Minas Gerais',habilidades:h.crmg}};
  if(typeof resposta==='boolean'){q.tipo='verdadeiro_falso';q.correta_vf=resposta}
  else if(Array.isArray(resposta)){
    const [certa,...erradas]=resposta;
    q.correta=posicao++%resposta.length;
    q.alternativas=erradas.slice();
    q.alternativas.splice(q.correta,0,certa);
  }else{q.tipo='discursiva';q.resposta_esperada=resposta.r;q.respostas_aceitas=resposta.a||[]}
  return q;
}
(window.ROLETA_BLOCOS||[]).forEach(bloco=>{
  const db=banco(bloco.modo);
  if(!db)return;
  db.areas=db.areas||{};
  if(!db.areas[bloco.area])db.areas[bloco.area]=bloco.cor;
  const usados=new Set(db.perguntas.map(q=>q.area+'||'+q.pergunta));
  bloco.perguntas.forEach(p=>{
    const q=montar(bloco,p),chave=q.area+'||'+q.pergunta;
    if(!usados.has(chave)){db.perguntas.push(q);usados.add(chave)}
  });
});
window.ROLETA_REVISAO={revisarLista};
})();
