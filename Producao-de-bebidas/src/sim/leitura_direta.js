// Leitura automática de uma amostra: o valor que um instrumento bem operado mostraria.
// Usada na exploração livre (medir sem operar a bancada) e no "Assistir". Na aula, quem mede é o aluno.
import { round, brixAparente, densidadeBebida } from './chem.js';
import { testeIodo, testeCO2 } from './instrumentos/rapidos.js';

const n = (v, casas) => round(v, casas).toLocaleString('pt-BR');

export function lerDireto(amostra, ensaio) {
  const p = amostra.props, tipo = Array.isArray(ensaio) ? ensaio[0] : ensaio;
  const r = (nome, valor, unidade, texto, extra = {}) => ({ tipo: nome, amostraId: amostra.id, valor, unidade, erros: [], valido: true, automatica: true, texto, ...extra });
  switch (tipo) {
    case 'brix': { const v = round(brixAparente(p.brix, p.abv), 1); return r('brix', v, '°Brix', `${n(v, 1)} °Brix`); }
    case 'pH': { const v = round(p.pH, 2); return r('pH', v, '', `pH ${n(v, 2)}`); }
    case 'acidez titulável': { const v = round(p.taMeqL, 1); return r('acidez titulável', v, 'meq/L', `${n(v, 1)} meq/L`); }
    case 'acidez volátil': { const v = round(p.avG100, 4); return r('acidez volátil', v, 'g ác. acético/100 mL', `${n(v * 1000, 1)} mg ác. acético/100 mL`, { mg100: round(v * 1000, 1) }); }
    case 'teor alcoólico': { const v = round(p.abv, 1); return r('teor alcoólico (leitura automática)', v, '% v/v', `${n(v, 1)} % v/v`); }
    case 'densidade': { const v = Math.round(densidadeBebida(p.brix, p.abv) * 1000); return r('densidade', v, 'densidade (×1000)', `${v} (densidade × 1000)`); }
    case 'iodo': return { ...testeIodo(amostra), automatica: true };
    case 'CO2': return { ...testeCO2(amostra, { T: 20, agitado: true }), automatica: true };
    default: return null;
  }
}
