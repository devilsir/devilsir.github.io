// Níveis de uma instalação. Cada módulo guarda em f onde está: -1 subsolo, 0 térreo (padrão), 1.. andares, 'p' pátio.
// O pátio é uma faixa a céu aberto à direita do prédio, no nível do térreo, separada por uma coluna de passagem.
import { MODULES } from '../data/hardware.js';
import { porteDe } from '../data/geo.js';

const MAX = { escritorio: { up: 3, sub: 1, patio: 20 }, borda: { up: 1, sub: 1, patio: 15 }, regional: { up: 3, sub: 1, patio: 25 }, campus: { up: 3, sub: 1, patio: 35 }, hiper: { up: 2, sub: 1, patio: 40 } };
export const limites = st => MAX[st.type === 'escritorio' ? 'escritorio' : st.porte] || (porteDe(st), MAX.regional);
export const nivelDe = m => m.f || 0;
/** Níveis internos, de cima para baixo */
export const andares = st => { const r = []; for (let i = st.up || 0; i >= 0; i--) r.push(i); if (st.sub) r.push(-1); return r; };
export const niveisVisiveis = st => ['r', ...andares(st), ...(st.patio ? ['p'] : [])];
export const nomeNivel = f => f === 'r' ? 'Laje' : f === 'p' ? 'Pátio' : f === -1 ? 'Subsolo' : f ? `${f}º andar` : 'Térreo';
/** Tamanho útil de um nível, ou null se ele não existe */
export const tamanho = (st, f = 0) => f === 'r' ? [st.w,st.h] : f === 'p' ? (st.patio ? [st.patio, st.h] : null) : f === -1 ? (st.sub ? [st.w, st.h] : null) : f >= 0 && f <= (st.up || 0) ? [st.w, st.h] : null;
/** Deslocamento do pátio na malha do térreo */
export const desloca = (st, f) => f === 'p' ? st.w + 1 : 0;

const FORA = new Set(['solar', 'torre', 'freecool', 'gerador', 'trafo', 'subest', 'reservatorio', 'etar', 'bateria', 'calor', 'fibra', 'planta', 'arte', 'sofa', 'seguranca', 'barreira', 'barreira_l', 'barreira_u', 'cameras']);
const AR_LIVRE = new Set(['solar', 'torre', 'freecool', 'subest']), PESADO = new Set(['trafo', 'gerador', 'reservatorio', 'etar']);
const LAJE = new Set(['solar','torre','freecool','planta','arte','barreira','barreira_l','barreira_u','cameras']);
export const serveLaje = t => LAJE.has(t);
export const precisaArLivre = t => AR_LIVRE.has(t);
export function impedido(t, f = 0) {
  if (f === 'p') return FORA.has(t) ? '' : 'Este módulo precisa ficar coberto, dentro do prédio.';
  if (f === 'r') return LAJE.has(t) ? '' : 'Este módulo não é adequado à laje.';
  if (AR_LIVRE.has(t)) return LAJE.has(t) ? 'Precisa de ar livre: use a laje ou o pátio.' : 'Precisa de ar livre ao nível do solo: use o pátio.';
  if (f > 0 && PESADO.has(t)) return 'Equipamento pesado: use o térreo ou o pátio.';
  return '';
}
export const serveFora = t => FORA.has(t);
export const ganho = m => { const M = MODULES[m.t]; return m.f !== 'p' && m.f !== 'r' ? 1 : M.solar ? 1.25 : M.cool ? 1.15 : 1; };
export const subida = (a, b, st) => { const n = m => m.f==='r' ? (st?.up||0)+1 : m.f === 'p' ? 0 : m.f || 0; return Math.abs(n(a) - n(b)) * 3; };
export function realocarLegado(st){
  const dims=m=>m.r%2?[MODULES[m.t].h,MODULES[m.t].w]:[MODULES[m.t].w,MODULES[m.t].h];
  for(const m of st.mods){
    if(!MODULES[m.t]||!precisaArLivre(m.t)||!impedido(m.t,nivelDe(m))||m.legacyExterior)continue;
    const [w,h]=dims(m),areas=[...(serveLaje(m.t)?['r']:[]),...(st.patio?['p']:[])];
    let dst=null;
    for(const f of areas){
      const size=tamanho(st,f),ok=(x,y)=>x>=0&&y>=0&&x+w<=size[0]&&y+h<=size[1]&&!st.mods.some(other=>{if(other===m||nivelDe(other)!==f||!MODULES[other.t])return false;const [a,b]=dims(other);return x<other.x+a&&x+w>other.x&&y<other.y+b&&y+h>other.y;});
      if(ok(m.x,m.y))dst={f,x:m.x,y:m.y};else for(let y=0;y<=size[1]-h&&!dst;y++)for(let x=0;x<=size[0]-w&&!dst;x++)if(ok(x,y))dst={f,x,y};
      if(dst)break;
    }
    if(dst)Object.assign(m,dst);else m.legacyExterior=true;
  }
}
/** Área cobrada no aluguel, em células equivalentes de térreo */
export const areaPaga = st => st.w * st.h * (1 + (st.up || 0) * .55 + (st.sub || 0) * .35) + (st.patio || 0) * st.h * .15;

