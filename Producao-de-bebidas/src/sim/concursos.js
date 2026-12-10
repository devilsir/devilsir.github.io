import { registrarDespesa, registrarProducao } from './relatorios_vinicola.js';
import {custoOperacionalSetor} from './verba_setores.js';

// Os insumos, as leituras e os controles destas provas são cenográficos.
// A pontuação não é uma validação de segurança do alimento nem uma receita real.
const opcao=(id,texto,pontos,explicacao)=>({id,texto,pontos,explicacao});
const prova=(tipo,titulo,texto,opcoes,gestos=[])=>({tipo,titulo,texto,opcoes,gestos});
const A=(texto,exp)=>opcao('a',texto,100,exp);
const B=(texto,exp)=>opcao('b',texto,43,exp);
const C=(texto,exp)=>opcao('c',texto,0,exp);
const gesto=(id,texto)=>({id,texto});
const medalhas=(primeiro,segundo,terceiro)=>[primeiro,segundo,terceiro,0];
export const CONCURSOS = {
  vinho:{nome:'Taça da Vinícola',subtitulo:'Vinho, observação e apresentação',inicio:3,periodo:7,entrada:95,premios:medalhas(310,170,90),etapas:[
    prova('medir','Leitura da amostra','A banca oferece um mosto fictício e pede interpretação do refratômetro.',[
      A('O °Brix indica sólidos dissolvidos; não é o teor alcoólico do vinho.','O refratômetro não fornece, por si só, o teor alcoólico do vinho pronto.'),
      B('Anoto o valor corretamente, mas deixo sem interpretação.','Registrar o dado é útil, mas a banca pediu para dizer o que a leitura representa.'),
      C('O refratômetro mede diretamente o percentual de álcool.','São grandezas diferentes: uma leitura de °Brix não é a indicação direta de álcool.')]),
    prova('preparar','Comparação de amostras','Duas amostras estão em condições de exposição diferentes. Organize a comparação.',[
      A('Identifico os lotes e comparo amostras em condições equivalentes.','Rastreabilidade e uma comparação equivalente ajudam a interpretar diferenças.'),
      B('Identifico os lotes, mas comparo um frio com outro aquecido.','A identificação é boa, mas a diferença de temperatura pode interferir na comparação.'),
      C('Misturo os dois para que o resultado fique mais uniforme.','Misturar apaga as diferenças que o teste deveria observar.')],
      [gesto('identificar','Identificar'),gesto('nivelar','Igualar a condição'),gesto('comparar','Comparar')]),
    prova('servir','Avaliação cega','Porções para a banca devem ser comparáveis, sem dar pistas sobre quem produziu cada amostra.',[
      A('Sirvo porções iguais, identificadas somente por códigos.','Volumes equivalentes e códigos reduzem vieses na avaliação.'),
      B('Sirvo porções iguais, mas deixo a marca visível.','A porção está adequada para comparar; a marca ainda influencia a avaliação.'),
      C('Dou uma porção maior do meu vinho para favorecer a nota.','Porções diferentes quebram o critério de comparação.')]),
  ]},
  iogurte:{nome:'Copa dos Iogurtes',subtitulo:'Fermentação láctica e avaliação sensorial',inicio:4,periodo:6,entrada:82,premios:medalhas(275,155,73),etapas:[
    prova('medir','Leitura de acidez','No lote fictício, o pH caiu durante a observação da cultura láctica.',[
      A('A queda indica acidificação compatível com a formação de ácido láctico.','A leitura mostra uma mudança na acidez, não comprova segurança sozinha.'),
      B('Registro que o pH mudou, mas sem indicar a direção da mudança.','Faltou relacionar o pH menor com o aumento da acidez.'),
      C('Quanto menor o pH, menos ácido ficou o lote.','Neste caso, a leitura menor indica um meio mais ácido.')]),
    prova('preparar','Trilha de registros','A banca reúne notas de origem e observações de textura do lote fictício.',[
      A('Vinculo a identificação, o registro do lote e a observação de textura.','As observações ganham sentido quando permanecem ligadas ao lote certo.'),
      B('Escrevo o que observei, mas sem ligar a anotação ao lote.','A nota existe, porém não dá para saber a que amostra se refere.'),
      C('Uso só a aparência para autorizar todos os lotes.','A aparência não comprova a segurança nem substitui registros ou controles.')],
      [gesto('identificar','Identificar'),gesto('consultar','Conferir o registro'),gesto('anotar','Anotar a textura')]),
    prova('servir','Banca às cegas','A bancada tem dois recipientes cenográficos com iogurtes diferentes.',[
      A('Mantenho porções equivalentes, com códigos e apresentação neutra.','A banca pode comparar as características sem pistas de marca nem quantidade.'),
      B('Mantenho o código, mas deixo uma porção muito maior.','O código ajuda, mas a diferença de porção prejudica a comparação.'),
      C('Aviso qual amostra deveria ganhar antes de servir.','Isso condiciona o julgamento da banca.')]),
  ]},
  conservas:{nome:'Mostra de Conservas Fermentadas',subtitulo:'Picles, chucrute e evidência',inicio:5,periodo:7,entrada:74,premios:medalhas(250,140,64),etapas:[
    prova('medir','Mudança ao longo do lote','Você recebeu leituras fictícias de um lote de legumes e uma anotação sobre bolhas.',[
      A('Comparo as leituras antes e depois; bolhas são só uma observação adicional.','O conjunto de evidências é mais informativo que um sinal visual isolado.'),
      B('Anoto as bolhas, mas não comparo com as leituras anteriores.','Observar o gás é útil, mas não responde como a acidez mudou.'),
      C('Bolhas comprovam que o lote está seguro.','Bolhas não comprovam segurança nem substituem os controles apropriados.')]),
    prova('preparar','Rastreabilidade dos potes','A bancada exibe frascos demonstrativos de picles e chucrute.',[
      A('Identifico cada pote, associo o registro e reviso inconsistências.','A conferência por lote evita misturar observações de produtos diferentes.'),
      B('Separo pelo visual, mas não recupero o registro de origem.','A classificação visual sozinha não mantém a rastreabilidade.'),
      C('Troco as etiquetas para que os potes pareçam do mesmo lote.','Isso elimina uma parte essencial da rastreabilidade.')],
      [gesto('separar','Separar os potes'),gesto('identificar','Identificar'),gesto('conferir','Conferir os registros')]),
    prova('servir','Relato à banca','A apresentação da mostra deve dizer o que ocorreu no lote simulado.',[
      A('No cenário, culturas lácticas acidificaram os vegetais. Isso não é aprovação de um preparo real.','A explicação distingue transformação observada de controle de segurança.'),
      B('Digo que ficou mais ácido, sem mencionar o processo.','A observação é útil, mas faltou o papel da fermentação láctica.'),
      C('Toda acidez em conserva só pode vir do vinagre.','O lote simulado mostra uma origem diferente: a produção de ácidos durante a fermentação.')]),
  ]},
  colheita:{nome:'Desafio da Safra',subtitulo:'Clima, amostragem e seleção',inicio:6,periodo:8,entrada:65,premios:medalhas(220,128,56),etapas:[
    prova('medir','Uma amostra representa o talhão?','Há plantas com aspecto desigual em várias partes do terreno cenográfico.',[
      A('Faço observações em pontos diferentes antes de resumir o lote.','Uma única planta pode não representar o restante do terreno.'),
      B('Meço apenas junto à entrada, mas registro a limitação.','Reconhecer a limitação é importante, embora ainda falte representatividade.'),
      C('Escolho a planta mais bonita e apresento o resultado como média.','Isso favorece um extremo e introduz viés na amostragem.')]),
    prova('preparar','Seleção do lote','A previsão do jogo inclui chuva forte e parte da colheita tem danos visíveis.',[
      A('Consulto as condições, separo as amostras danificadas e registro a triagem.','Clima e qualidade visual são informações distintas que merecem registro.'),
      B('Consulto a chuva, mas junto todos os materiais no mesmo cesto.','A previsão foi considerada, porém os materiais deixam de estar separados.'),
      C('Descarto os registros e assumo que toda a colheita é igual.','Os registros permitem entender diferenças reais entre amostras.')],
      [gesto('prever','Consultar o clima'),gesto('triar','Fazer a triagem'),gesto('registrar','Registrar')]),
    prova('servir','Mostruário de amostras','A banca compara a qualidade de amostras cenográficas de procedências diferentes.',[
      A('Exponho porções equivalentes com seus códigos e registros de origem.','Mantém a comparabilidade e a origem de cada amostra.'),
      B('Identifico a origem, mas misturo tamanhos de porção.','A origem está preservada, mas as porções dificultam a comparação.'),
      C('Pinto uma amostra para que pareça mais madura.','A apresentação deve preservar as características observadas.')]),
  ]},
};

const rival=(id,nome,nivel)=>({id,nome,nivel});
export const RIVAIS_CONCURSO = {
  vinho:[rival('lia','Lia Serra','Experiente'),rival('joel','Joel do Vale','Metódico'),rival('bento','Bento Reis','Estreante')],
  iogurte:[rival('nara','Nara Campos','Experiente'),rival('ilo','Ilo Duarte','Metódico'),rival('rosa','Rosa Batista','Estreante')],
  conservas:[rival('celia','Célia Rocha','Experiente'),rival('rui','Rui Santana','Metódico'),rival('mara','Mara Torres','Estreante')],
  colheita:[rival('maia','Maia Oliveira','Experiente'),rival('tomas','Tomás Lago','Metódico'),rival('dora','Dora Fernandes','Estreante')],
};
const perfis={
  Experiente:{acerto:.86,parcial:.12,habilidade:85,amplitude:12},
  Metódico:{acerto:.67,parcial:.23,habilidade:72,amplitude:14},
  Estreante:{acerto:.47,parcial:.33,habilidade:59,amplitude:17},
};
const valido=id=>typeof id==='string'&&Object.hasOwn(CONCURSOS,id);
const diaJogo=s=>Math.max(1,Number.isFinite(s.dia)?Math.floor(s.dia):1);
const agenda=(id,dia)=>valido(id)&&Number.isInteger(dia)&&dia>=CONCURSOS[id].inicio&&(dia-CONCURSOS[id].inicio)%CONCURSOS[id].periodo===0;
const dinheiro=n=>Math.round(n*100)/100;
const pontos=n=>Math.round(Math.max(0,Math.min(100,Number.isFinite(n)?n:0)));
const media=v=>v.length?Math.round(v.reduce((a,b)=>a+b,0)/v.length):0;
const nota=(cientifica,habilidade)=>pontos(.65*cientifica+.35*pontos(habilidade));
const variacao=(key)=>{
  let h=2166136261;
  for(const c of key){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}
  h^=h>>>16;h=Math.imul(h,0x7feb352d);h^=h>>>15;h=Math.imul(h,0x846ca68b);h^=h>>>16;
  return (h>>>0)/0x100000000;
};
const ordemAleatoria=(lista,semente)=>[...lista].sort((a,b)=>variacao(semente+a.id)-variacao(semente+b.id));

function notasRival(id,dia,r,n) {
  const perfil=perfis[r.nivel];
  return CONCURSOS[id].etapas.slice(0,n).map((etapa,i)=>{
    const chave=id+':'+dia+':'+r.id+':'+i, acaso=variacao(chave+':escolha');
    const opcoes=[...etapa.opcoes].sort((a,b)=>b.pontos-a.pontos);
    const escolhida=opcoes[acaso<perfil.acerto?0:acaso<perfil.acerto+perfil.parcial?1:2];
    const precisao=pontos(perfil.habilidade+(variacao(chave+':habilidade')-.5)*perfil.amplitude*2);
    return {opcao:escolhida.id,texto:escolhida.texto,pontos:nota(escolhida.pontos,precisao)};
  });
}

function copiarPlacar(id,bruto) {
  if(!Array.isArray(bruto))return [];
  const nomes=new Map(RIVAIS_CONCURSO[id].map(r=>[r.id,r]));
  const conhecidos=new Set();
  return bruto.flatMap(r=>{
    if(!r||conhecidos.has(r.id))return [];
    const registro=r.id==='jogador'?{id:'jogador',nome:'Você',nivel:'Jogador'}:nomes.get(r.id);
    if(!registro)return [];
    conhecidos.add(r.id);
    return [{...registro,jogador:r.id==='jogador',pontos:pontos(r.pontos),posicao:Math.max(1,Math.min(4,Number(r.posicao)||4)),
      escolhas:Array.isArray(r.escolhas)?r.escolhas.filter(x=>typeof x==='string').slice(0,3).map(x=>x.slice(0,200)):[]}];
  }).slice(0,4);
}
function copiarResultado(r,dia) {
  if(!r||!agenda(r.id,r.dia)||r.dia>dia)return null;
  const estado=['concluido','desistiu','expirado'].includes(r.estado)?r.estado:'concluido';
  const posicao=estado==='concluido'?Math.max(1,Math.min(4,Math.floor(Number(r.posicao)||4))):null;
  return {id:r.id,nome:CONCURSOS[r.id].nome,dia:r.dia,estado,posicao,pontos:pontos(r.pontos),
    premio:posicao?CONCURSOS[r.id].premios[posicao-1]:0,reputacao:posicao?Math.max(0,Math.min(5,arredRep(r.reputacao))):0,
    placar:copiarPlacar(r.id,r.placar)};
}
const arredRep=x=>Number.isFinite(x)?dinheiro(x):0;
function copiarAtivo(r,dia){
  if(!r||!agenda(r.id,r.dia)||r.dia>dia)return null;
  const etapas=CONCURSOS[r.id].etapas,respostas=[];
  if(Array.isArray(r.respostas))for(let i=0;i<Math.min(r.respostas.length,etapas.length-1);i++){
    const resposta=r.respostas[i],opcao=etapas[i].opcoes.find(o=>o.id===resposta?.opcao);
    if(!opcao)break;
    respostas.push({opcao:opcao.id,precisao:pontos(resposta.precisao),pontos:nota(opcao.pontos,resposta.precisao)});
  }
  return {id:r.id,dia:r.dia,respostas};
}
export function normalizarConcursos(s) {
  const bruto=s.concursos??{}, dia=diaJogo(s);
  const inscricoes=Object.fromEntries(Object.keys(CONCURSOS).filter(id=>agenda(id,bruto.inscricoes?.[id])&&bruto.inscricoes[id]<=dia).map(id=>[id,bruto.inscricoes[id]]));
  const historico=(Array.isArray(bruto.historico)?bruto.historico:[]).map(r=>copiarResultado(r,dia)).filter(Boolean).slice(0,24);
  const ultimo=copiarResultado(bruto.ultimo,dia)??historico[0]??null;
  if(ultimo&&!historico.some(r=>r.id===ultimo.id&&r.dia===ultimo.dia))historico.unshift(ultimo);
  for(const r of historico)inscricoes[r.id]=Math.max(inscricoes[r.id]??0,r.dia);
  let ativo=copiarAtivo(bruto.ativo,dia);
  if(ativo&&historico.some(r=>r.id===ativo.id&&r.dia===ativo.dia))ativo=null;
  if(ativo)inscricoes[ativo.id]=Math.max(inscricoes[ativo.id]??0,ativo.dia);
  s.concursos={ativo,inscricoes,ultimo,historico:historico.slice(0,24)};
  atualizarConcursos(s);
  return s.concursos;
}
const dados=s=>s.concursos??normalizarConcursos(s);

export function agendaConcursos(s) {
  const f=dados(s),dia=diaJogo(s);
  return Object.entries(CONCURSOS).map(([id,d])=>{
    const hoje=agenda(id,dia), jaParticipou=f.inscricoes[id]===dia;
    const proximoDia=hoje&&!jaParticipou?dia:dia<d.inicio?d.inicio:d.inicio+(Math.floor((dia-d.inicio)/d.periodo)+1)*d.periodo;
    return {id,nome:d.nome,subtitulo:d.subtitulo,entrada:d.entrada,hoje,jaParticipou,proximoDia,
      disponivel:hoje&&!jaParticipou&&!f.ativo,premios:[...d.premios]};
  });
}
function anotar(s,msg) {
  if(!Array.isArray(s.diario))return;
  s.diario.unshift('Dia '+diaJogo(s)+' · '+msg);
  s.diario.length=Math.min(24,s.diario.length);
}
export function iniciarConcurso(s,id) {
  if(!valido(id))return false;
  atualizarConcursos(s);
  const f=dados(s),dia=diaJogo(s),d=CONCURSOS[id],custo=custoOperacionalSetor(s,'pavilhao',d.entrada);
  if(f.ativo||s.salaoFestas?.ativo||!agenda(id,dia)||f.inscricoes[id]===dia||!Number.isFinite(s.caixa)||s.caixa<custo)return false;
  s.caixa=dinheiro(s.caixa-custo);
  s.despesa=dinheiro((Number(s.despesa)||0)+custo);
  if(Array.isArray(s.movimentoDia?.saidas))registrarDespesa(s,'Concursos',d.nome,custo);
  f.inscricoes[id]=dia;
  f.ativo={id,dia,respostas:[]};
  anotar(s,'Inscrição em '+d.nome+' confirmada.');
  return true;
}
export function rodadaConcurso(s) {
  const ativo=dados(s).ativo;
  if(!ativo||ativo.dia!==diaJogo(s))return null;
  const {id,dia,respostas}=ativo, etapas=CONCURSOS[id].etapas, indice=respostas.length, e=etapas[indice];
  if(!e)return null;
  const prefixo=id+':'+dia+':'+indice+':';
  const alvo=e.tipo==='preparar'?null:Math.round((.38+.36*variacao(prefixo+'alvo'))*100)/100;
  return {id,titulo:e.titulo,texto:e.texto,tipo:e.tipo,indice,total:etapas.length,dia,alvo,
    gestos:ordemAleatoria(e.gestos,prefixo+'gesto').map(x=>({...x})),ordem:e.gestos.map(g=>g.id),
    opcoes:ordemAleatoria(e.opcoes,prefixo+'opcao').map(({id,texto})=>({id,texto})),
    pontos:media(respostas.map(r=>r.pontos)),
    rivais:RIVAIS_CONCURSO[id].map(r=>{const notas=notasRival(id,dia,r,indice);return {...r,pontos:media(notas.map(n=>n.pontos)),escolha:notas.at(-1)?.texto??null};})};
}

function registrarResultado(s,resultado) {
  const f=dados(s);
  f.ativo=null;
  f.ultimo=resultado;
  f.historico=[resultado,...f.historico.filter(r=>r.id!==resultado.id||r.dia!==resultado.dia)].slice(0,24);
  return resultado;
}
function encerrarSemPremio(s,tipo) {
  const ativo=dados(s).ativo;
  if(!ativo)return false;
  registrarResultado(s,{id:ativo.id,nome:CONCURSOS[ativo.id].nome,dia:ativo.dia,estado:tipo,posicao:null,
    premio:0,reputacao:0,pontos:media(ativo.respostas.map(r=>r.pontos)),placar:[]});
  anotar(s,tipo==='desistiu'?'Você desistiu da prova. A inscrição deste dia já foi usada.':'A prova terminou com a mudança de dia.');
  return true;
}
export function atualizarConcursos(s) {
  const ativo=s.concursos?.ativo;
  if(!ativo||ativo.dia===diaJogo(s))return false;
  return encerrarSemPremio(s,'expirado');
}
export function desistirConcurso(s) {
  if(atualizarConcursos(s))return false;
  return encerrarSemPremio(s,'desistiu');
}

export function responderConcurso(s,opcaoId,precisao=0) {
  atualizarConcursos(s);
  const f=dados(s),ativo=f.ativo;
  if(!ativo)return null;
  const {id,dia,respostas}=ativo;
  const d=CONCURSOS[id], e=d.etapas[respostas.length], o=e?.opcoes.find(x=>x.id===opcaoId);
  if(!o)return null;
  const habilidade=pontos(precisao), resultadoParcial=nota(o.pontos,habilidade);
  respostas.push({opcao:o.id,precisao:habilidade,pontos:resultadoParcial});
  const retorno={pontos:resultadoParcial,precisao:habilidade,conceito:o.pontos,explicacao:o.explicacao,terminou:false};
  if(respostas.length<d.etapas.length)return retorno;
  const escPlayer=respostas.map((r,i)=>d.etapas[i].opcoes.find(t=>t.id===r.opcao).texto);
  const placar=[{id:'jogador',nome:'Você',nivel:'Jogador',jogador:true,pontos:media(respostas.map(r=>r.pontos)),escolhas:escPlayer},
    ...RIVAIS_CONCURSO[id].map(r=>{const ns=notasRival(id,dia,r,d.etapas.length);return {...r,jogador:false,pontos:media(ns.map(n=>n.pontos)),escolhas:ns.map(n=>n.texto)};})];
  placar.sort((a,b)=>b.pontos-a.pontos||Number(b.jogador)-Number(a.jogador));
  for(const r of placar)r.posicao=1+placar.filter(o=>o.pontos>r.pontos).length;
  const jogador=placar.find(r=>r.jogador), posicao=jogador.posicao, premio=d.premios[posicao-1];
  const repAntes=Math.max(0,Math.min(100,Number(s.reputacao)||0));
  s.reputacao=Math.min(100,repAntes+[5,3,1,0][posicao-1]);
  const reputacao=dinheiro(s.reputacao-repAntes);
  if(premio){
    s.caixa=dinheiro(s.caixa+premio);
    s.receita=dinheiro((Number(s.receita)||0)+premio);
    if(s.movimentoDia)s.movimentoDia.entradas=dinheiro((Number(s.movimentoDia.entradas)||0)+premio);
  }
  if(Array.isArray(s.movimentoDia?.producao))registrarProducao(s,'resultado de concurso',d.nome+' · '+posicao+'º lugar',1);
  const resultado=registrarResultado(s,{id,nome:d.nome,dia,estado:'concluido',posicao,premio,reputacao,pontos:jogador.pontos,placar});
  anotar(s,d.nome+': '+posicao+'º lugar, '+jogador.pontos+' pontos.');
  return {...retorno,terminou:true,resultado};
}
