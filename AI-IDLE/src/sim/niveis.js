// Níveis de uma instalação. Cada módulo guarda em f onde está: -1 subsolo, 0 térreo (padrão), 1.. andares, 'p' pátio.
// O pátio é uma faixa a céu aberto à direita do prédio, no nível do térreo, separada por uma coluna de passagem.
import { MODULES } from '../data/hardware.js';
import { porteDe } from '../data/geo.js';

const MAX = { escritorio: { up: 3, sub: 1, patio: 10 }, borda: { up: 1, sub: 1, patio: 5 }, regional: { up: 3, sub: 1, patio: 10 }, campus: { up: 3, sub: 1, patio: 15 }, hiper: { up: 2, sub: 1, patio: 15 } };
export const limites = st => MAX[st.type === 'escritorio' ? 'escritorio' : st.porte] || (porteDe(st), MAX.regional);
export const nivelDe = m => m.f || 0;
/** Níveis internos, de cima para baixo */
export const andares = st => { const r = []; for (let i = st.up || 0; i >= 0; i--) r.push(i); if (st.sub) r.push(-1); return r; };
export const nomeNivel = f => f === 'p' ? 'Pátio' : f === -1 ? 'Subsolo' : f ? `${f}º andar` : 'Térreo';
/** Tamanho útil de um nível, ou null se ele não existe */
export const tamanho = (st, f = 0) => f === 'p' ? (st.patio ? [st.patio, st.h] : null) : f === -1 ? (st.sub ? [st.w, st.h] : null) : f >= 0 && f <= (st.up || 0) ? [st.w, st.h] : null;
/** Deslocamento do pátio na malha do térreo */
export const desloca = (st, f) => f === 'p' ? st.w + 1 : 0;

const FORA = new Set(['solar', 'torre', 'freecool', 'gerador', 'trafo', 'subest', 'reservatorio', 'etar', 'bateria', 'calor', 'fibra', 'planta', 'arte', 'sofa', 'seguranca']);
const AR_LIVRE = new Set(['solar', 'torre', 'freecool', 'subest']), PESADO = new Set(['trafo', 'gerador', 'reservatorio', 'etar']);
/** Motivo para um módulo não poder ficar em um nível; vazio se pode */
export function impedido(t, f = 0) {
  if (f === 'p') return FORA.has(t) ? '' : 'Este módulo precisa ficar coberto, dentro do prédio.';
  if (f === -1) return AR_LIVRE.has(t) ? 'Precisa de ar livre: use o pátio.' : '';
  if (f > 0) return AR_LIVRE.has(t) || PESADO.has(t) ? 'Pesado ou precisa de ar livre: use o térreo ou o pátio.' : '';
  return '';
}
export const serveFora = t => FORA.has(t);
/** Ganho de quem trabalha a céu aberto */
export const ganho = m => { const M = MODULES[m.t]; return m.f !== 'p' ? 1 : M.solar ? 1.25 : M.cool ? 1.15 : 1; };
/** Distância de cabo ou tubo entre dois centros; trocar de nível custa 3 células por andar */
export const subida = (a, b) => { const n = m => m.f === 'p' ? 0 : m.f || 0; return Math.abs(n(a) - n(b)) * 3; };
/** Área cobrada no aluguel, em células equivalentes de térreo */
export const areaPaga = st => st.w * st.h * (1 + (st.up || 0) * .55 + (st.sub || 0) * .35) + (st.patio || 0) * st.h * .15;
