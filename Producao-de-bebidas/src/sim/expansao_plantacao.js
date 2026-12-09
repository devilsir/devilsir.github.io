import { registrarDespesa } from './relatorios_vinicola.js';

export const EXPANSOES_PLANTACAO = {
  campo:[
    {nome:'Plantação inicial',custo:0,parcelasExtras:0,rendimento:1},
    {nome:'Talhão do oeste',custo:460,parcelasExtras:1,rendimento:1.28},
    {nome:'Plantação ampliada',custo:850,parcelasExtras:2,rendimento:1.65},
    {nome:'Mosaico de culturas',custo:1580,parcelasExtras:6,rendimento:1.82},
  ],
  horta:[
    {nome:'Horta e pomar iniciais',custo:0,parcelasExtras:0,rendimento:1},
    {nome:'Horta estendida',custo:300,parcelasExtras:3,rendimento:1.25},
    {nome:'Horta e pomar ampliados',custo:640,parcelasExtras:6,rendimento:1.60},
  ],
};

export function nivelExpansaoPlantacao(s,id) {
  const niveis = Object.hasOwn(EXPANSOES_PLANTACAO,id) ? EXPANSOES_PLANTACAO[id] : null;
  const nivel = s.expansaoPlantacao?.[id];
  return niveis && Number.isInteger(nivel) ? Math.max(0,Math.min(niveis.length-1,nivel)) : 0;
}

export function normalizarExpansaoPlantacao(s) {
  s.expansaoPlantacao = {campo:nivelExpansaoPlantacao(s,'campo'),horta:nivelExpansaoPlantacao(s,'horta')};
  return s.expansaoPlantacao;
}

export function comprarExpansaoPlantacao(s,id) {
  if (!Object.hasOwn(EXPANSOES_PLANTACAO,id)) return false;
  const nivel = nivelExpansaoPlantacao(s,id);
  const proxima = EXPANSOES_PLANTACAO[id][nivel+1];
  if (!proxima || !Number.isFinite(s.caixa) || s.caixa<proxima.custo) return false;
  s.caixa = Math.round((s.caixa-proxima.custo)*100)/100;
  s.despesa = Math.round(((Number(s.despesa)||0)+proxima.custo)*100)/100;
  if (Array.isArray(s.movimentoDia?.saidas)) registrarDespesa(s,'Ampliações agrícolas',proxima.nome,proxima.custo);
  normalizarExpansaoPlantacao(s)[id] = nivel+1;
  if (Array.isArray(s.diario)) {
    s.diario.unshift(`Dia ${s.dia ?? 1} — Ampliação concluída: ${proxima.nome}.`);
    s.diario.length = Math.min(24,s.diario.length);
  }
  return true;
}

export function bonusColheitaPlantacao(s,base,id='campo') {
  if (!Object.hasOwn(EXPANSOES_PLANTACAO,id) || !Number.isFinite(base)) return base;
  const {rendimento} = EXPANSOES_PLANTACAO[id][nivelExpansaoPlantacao(s,id)];
  return Math.floor(base * rendimento + 1e-8);
}
