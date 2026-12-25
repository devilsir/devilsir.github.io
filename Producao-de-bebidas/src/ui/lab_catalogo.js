// Catálogo de instrumentos exibidos no painel do laboratório, rótulos curtos e mapeamento de ensaios.
export const INSTR = [
  ['refrat', 'Refratômetro (°Brix)', 'Mede os sólidos solúveis do mosto.', 'Refratômetro', '°Brix'],
  ['ph', 'pHmetro', 'Calibração com soluções tampão.', 'pHmetro', 'pH'],
  ['at', 'Acidez titulável', 'Titulação por neutralização.', 'Acidez tit.', 'NaOH / Bureta'],
  ['av', 'Acidez volátil', 'Destilação por arraste de vapor e titulação.', 'Acidez vol.', 'Cazenave-Ferré'],
  ['picno', 'Picnometria (teor alcoólico)', 'Densidade do destilado por pesagem.', 'Picnometria', '% v/v · Balança'],
  ['abv', 'ABValuer (teor alcoólico)', 'Sensor de álcool no ar que passou pela amostra.', 'ABValuer', '% Vol · LT2203'],
  ['dens', 'Densímetro / Babo / alcoômetro', 'Medição por flutuação.', 'Densímetro', 'ρ · Babo · °GL'],
  ['iodo', 'Teste do iodo', 'Indica a presença de amido.', 'Teste iodo', 'Amido'],
  ['co2', 'CO₂ dissolvido', 'Estimativa pela pressão e temperatura.', 'CO₂', 'Manômetro'],
  ['micro', 'Microscópio Óptico (Neubauer · Leveduras)', 'Contagem celular, viabilidade (Azul de Metileno), brotamento, cepas e contaminação', 'Microscópio', 'Cél/mL · Viab.'],
  ['espectro', 'Espectrômetro Rayny EDX-720 & UV-Vis', 'Shimadzu Rayny EDX-720 (XRF elemental Cu/K/P/Mg/Zn) e UV-Vis (OD600 biomassa / Cor EBC)', 'Espectrôm.', 'OD600 · EDX'],
];

export const metaInstrumento = (id) => INSTR.find(([k]) => k === id);

/** Devolve os IDs de instrumentos que atendem a um tipo de ensaio ou descrição de requisito. */
export function instrumentosParaEnsaio(ensaio = '', descricao = '') {
  const txt = `${Array.isArray(ensaio) ? ensaio.join(' ') : ensaio} ${descricao}`.toLowerCase();
  const out = [];
  if (txt.includes('brix')) out.push('refrat');
  if (txt.includes('ph')) out.push('ph');
  if (txt.includes('acidez titul')) out.push('at');
  if (txt.includes('acidez vol')) out.push('av');
  if (txt.includes('picno')) out.push('picno');
  if (txt.includes('abvaluer')) out.push('abv');
  if (txt.includes('teor alco') || txt.includes('°gl') || txt.includes('abv')) {
    if (!out.includes('abv')) out.push('abv');
    if (!out.includes('picno')) out.push('picno');
  }
  if (txt.includes('dens') || txt.includes('babo') || txt.includes('alcoômetro')) out.push('dens');
  if (txt.includes('iodo') || txt.includes('amido')) out.push('iodo');
  if (txt.includes('co2') || txt.includes('co₂')) out.push('co2');
  if (txt.includes('microsc') || txt.includes('viab') || txt.includes('levedura') || txt.includes('contam')) out.push('micro');
  if (txt.includes('espectr') || txt.includes('od600') || txt.includes('edx') || txt.includes('cobre')) out.push('espectro');
  return [...new Set(out)];
}

/** Nome de cada ensaio no meio de uma frase. */
export const NOME_ENSAIO = { brix: 'o °Brix', pH: 'o pH', 'teor alcoólico': 'o teor alcoólico', 'acidez titulável': 'a acidez titulável', 'acidez volátil': 'a acidez volátil', densidade: 'a densidade', iodo: 'o amido com iodo', CO2: 'o CO₂' };
