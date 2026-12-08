// Testes rápidos de laboratório: iodo (conversão de amido) e CO₂ dissolvido (manômetro + solubilidade).
import { clamp, round, volumesCO2 } from '../chem.js';

/** Teste do iodo – Ref.: SIA p.9 e aula whisky p.39 (verificação da conversão do amido). */
export function testeIodo(sample) {
  const a = sample.props.amido;
  const positivo = a > 0.06;
  return {
    tipo: 'iodo',
    amostraId: sample.id,
    valor: positivo ? 'positivo (azul-escuro)' : 'negativo (castanho-amarelado)',
    positivo,
    intensidade: clamp(a * 3, 0, 1),
    valido: true,
    erros: [],
    texto: positivo ? 'Iodo: azul-escuro → ainda há amido' : 'Iodo: sem cor azul → amido convertido',
  };
}

/**
 * Teste de CO2 (refrigerante/cerveja): pressão manométrica + temperatura → volumes pela tabela de solubilidade.
 * Ref.: aula refrigerantes img. 55. Procedimento não descrito nas referências (representação didática).
 */
export function testeCO2(sample, { T, agitado }) {
  const p = sample.props;
  const vol = (p.co2Add + p.co2Ferm) / 1.977;
  const s = volumesCO2(T, 1);
  const pAbs = vol / Math.max(0.01, s);
  const pMan = Math.max(0, pAbs - 1);
  const erros = [];
  if (!agitado) erros.push('frasco não agitado até pressão estável');
  const lido = agitado ? pMan : pMan * 0.7;
  const volumes = s * (lido + 1);
  return {
    tipo: 'CO2',
    amostraId: sample.id,
    valor: round(volumes, 2),
    unidade: 'volumes',
    pMan: round(lido, 2),
    T,
    erros,
    valido: erros.length === 0,
    verdadeiro: round(vol, 2),
    texto: `${round(lido, 2)} atm (man.) a ${T} °C → ${round(volumes, 2)} vol CO2`,
    calculo: `vol = solubilidade(${T} °C)/100 × (p_man + 1) = ${round(s, 3)} × ${round(lido + 1, 2)}`,
  };
}
