import { BEBIDAS } from './catalogo_jogo.js';
import { BARRIS_VINHO } from './vinho_perfis.js';

export const UVAS = { padrao:'Seleção da casa',merlot:'Merlot',cabernet:'Cabernet Sauvignon',chardonnay:'Chardonnay',moscatel:'Moscatel',pinot:'Pinot Noir' };
export const RENDIMENTO_UVA = { padrao:1,merlot:1.04,cabernet:.94,chardonnay:1.07,moscatel:1.11,pinot:.91 };
export const LEVEDURAS = { padrao:'Padrão da casa',aromatica:'Aromática',robusta:'Robusta',neutra:'Neutra' };
export const CULTURAS = { padrao:'Tradicional',frutada:'Seleção frutada',intensa:'Seleção intensa' };
export const GANHO_CULTURA = { padrao:0,aromatica:3,robusta:4,neutra:1,frutada:2,intensa:3 };
export const METODOS_CAFE = { coado:'Coado',expresso:'Expresso',frio:'Extração a frio' };
export const BASES_MISTA = Object.fromEntries(Object.entries(BEBIDAS).filter(([id]) => id !== 'mista'));
export const usaCultura = id => id === 'kombucha' || BEBIDAS[id]?.dias > 0;
export const aceitaMadeira = id => ['vinho','uisque','cachaca','hidromel','mista'].includes(id);
const opcao = (lista,id,padrao) => Object.hasOwn(lista,id) ? id : padrao;
const faixa = (valor,min,max,padrao) => Number.isFinite(valor) ? Math.max(min,Math.min(max,Math.round(valor))) : padrao;

export function receitaJogo(bebida,entrada={},barrilPadrao='inox') {
  const r = entrada ?? {};
  const baseA = opcao(BASES_MISTA,r.baseA,'vinho');
  const baseB = opcao(BASES_MISTA,r.baseB,baseA === 'cafe' ? 'kombucha' : 'cafe');
  const barril = aceitaMadeira(bebida) ? opcao(BARRIS_VINHO,r.barril,barrilPadrao) : 'inox';
  return {
    uva:opcao(UVAS,r.uva,'padrao'), levedura:opcao(bebida === 'kombucha' ? CULTURAS : LEVEDURAS,r.levedura,'padrao'),
    dias:faixa(r.dias,bebida === 'kombucha' ? 1 : 0,5,BEBIDAS[bebida].dias),
    barril, idade:faixa(r.idade,1,5,BARRIS_VINHO[barril]?.dias ?? 2), metodo:opcao(METODOS_CAFE,r.metodo,'coado'),
    baseA,baseB:baseB === baseA ? (baseA === 'cafe' ? 'kombucha' : 'cafe') : baseB, proporcao:faixa(r.proporcao,10,90,50),
  };
}

export function tituloReceita(bebida,r) {
  if (bebida === 'mista') return `${BASES_MISTA[r.baseA].nome} ${r.proporcao}% + ${BASES_MISTA[r.baseB].nome}`;
  if (bebida === 'cafe') return METODOS_CAFE[r.metodo];
  if (bebida === 'kombucha') return `${CULTURAS[r.levedura]} · ${r.dias}d`;
  if (bebida === 'vinho') return `${UVAS[r.uva]} · ${LEVEDURAS[r.levedura]} · ${r.dias}d`;
  return usaCultura(bebida) ? `${LEVEDURAS[r.levedura]} · ${r.dias}d` : '';
}
