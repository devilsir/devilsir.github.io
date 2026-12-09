import { CAPACIDADE_PRATELEIRA_MERCADO, posicaoBalcao } from './layout_mercado.js';
import { planejarEquipamentosLoja } from './layout_expansao_mercado.js';

export const PRATELEIRAS_LOJA = [
  {nome:'Estantes e depósito iniciais',custo:0,capacidade:300,exposicao:54},
  {nome:'Estante auxiliar e armário de estoque',custo:390,capacidade:480,exposicao:81},
  {nome:'Segunda estante e depósito ampliado',custo:790,capacidade:670,exposicao:108},
  {nome:'Terceira estante e depósito profissional',custo:1450,capacidade:900,exposicao:135},
];

export const POSTOS_CAIXA_LOJA = [
  {nome:'Caixa principal',custo:0},
  {nome:'Segundo posto de caixa',custo:550},
  {nome:'Terceiro posto de caixa',custo:950},
];

export const CAMPANHAS_LOJA = {
  jornal:{nome:'Jornal local',custo:220,dias:2,bonus:.18},
  radio:{nome:'Rádio regional',custo:490,dias:3,bonus:.32},
  tv:{nome:'TV regional',custo:950,dias:4,bonus:.50},
};

const inteiro = (n,max) => Number.isFinite(n) ? Math.min(max,Math.max(0,Math.floor(n))) : 0;
export const SEGUNDOS_DIA_CAMPANHA = 300;
const tempoAtual = s => Number.isFinite(s.tempo) && s.tempo>=0 ? s.tempo
  : (Math.max(1,Number.isSafeInteger(s.dia)?s.dia:1)-1)*SEGUNDOS_DIA_CAMPANHA;
const diaExpiracao = tempo => Math.floor(tempo/SEGUNDOS_DIA_CAMPANHA)+1;
const reconhece = id => typeof id==='string' && Object.hasOwn(CAMPANHAS_LOJA,id);
const contar = lotes => (lotes ?? []).reduce((total,lote)=>total+(Number.isFinite(lote.qtd)?Math.max(0,lote.qtd):0),0);

export function normalizarProgressaoLoja(s) {
  const antiga = s.progressaoLoja;
  const c = antiga?.campanha;
  const agora = tempoAtual(s);
  const ateTempo = Number.isFinite(c?.ateTempo) ? c.ateTempo
    : Number.isSafeInteger(c?.ateDia) ? (c.ateDia-1)*SEGUNDOS_DIA_CAMPANHA : 0;
  s.progressaoLoja = {
    prateleiras:inteiro(antiga?.prateleiras,PRATELEIRAS_LOJA.length-1),
    caixas:inteiro(antiga?.caixas,POSTOS_CAIXA_LOJA.length-1),
    campanha:reconhece(c?.id) && ateTempo>agora && ateTempo<=agora+CAMPANHAS_LOJA[c.id].dias*SEGUNDOS_DIA_CAMPANHA+.001
      ? {id:c.id,ateTempo,ateDia:diaExpiracao(ateTempo)}:null,
  };
  return s.progressaoLoja;
}

const planosRender = new WeakMap();
function layoutLoja(s) {
  const chave=JSON.stringify([s.ampliacaoMercado,s.progressaoLoja?.caixas,s.progressaoLoja?.prateleiras,
    s.equipamentos?.vitrine,s.decoracoes,s.posicoesDecoracao,
    Object.entries(s.organizacao??{}).filter(([id])=>id.startsWith('mercado:'))]);
  const anterior=planosRender.get(s);
  if(anterior?.chave===chave)return anterior.plano;
  const plano=planejarEquipamentosLoja(s);
  planosRender.set(s,{chave,plano});
  return plano;
}

export function postosCaixaLoja(s) {
  if (!s.equipamentos?.caixa) return 0;
  return Number(!posicaoBalcao(s).guardado)+layoutLoja(s).caixas.length;
}

export function campanhaLoja(s) {
  const c = s.progressaoLoja?.campanha;
  if (!reconhece(c?.id) || !Number.isFinite(c.ateTempo)) return null;
  const saldo = c.ateTempo-tempoAtual(s);
  if (saldo<=0) return null;
  return {...c,...CAMPANHAS_LOJA[c.id],restantes:Math.ceil(saldo/SEGUNDOS_DIA_CAMPANHA)};
}

export function estoqueLoja(s) {
  const tier = PRATELEIRAS_LOJA[inteiro(s.progressaoLoja?.prateleiras,PRATELEIRAS_LOJA.length-1)];
  const naLoja = contar(s.garrafas);
  const naAdega = Object.values(s.modulosAdega ?? {}).reduce((n,modulo)=>n+contar(modulo.estoque),0);
  const pendentes = (s.entregas ?? []).reduce((n,e)=>n+(e.tipo==='garrafas'&&!e.entregue ? contar(e.itens):0),0);
  const ampliacao = inteiro(s.ampliacaoMercado,2);
  const plano=layoutLoja(s);
  let exposicao = 2*CAPACIDADE_PRATELEIRA_MERCADO+plano.prateleiras.length*CAPACIDADE_PRATELEIRA_MERCADO;
  for (let sala=0;sala<=ampliacao;sala++) for (let i=0;i<2;i++) {
    if (s.organizacao?.['mercado:estante-'+sala+'-'+i]?.guardado) exposicao -= sala===0 ? CAPACIDADE_PRATELEIRA_MERCADO : 0;
    else if(sala>0) exposicao += CAPACIDADE_PRATELEIRA_MERCADO;
  }
  const estoque = naLoja+naAdega;
  return {estoque,naLoja,naAdega,pendentes,capacidade:tier.capacidade,
    livres:Math.max(0,tier.capacidade-estoque-pendentes),
    sobras:Math.max(0,estoque+pendentes-tier.capacidade),
    exposicao,equipamentosNoDeposito:plano.deposito?.length??0,emExposicao:Math.min(naLoja,exposicao),postos:postosCaixaLoja(s)};
}

