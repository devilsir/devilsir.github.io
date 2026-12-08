// Motor biológico completo de leveduras, preparo/ativação, insumos de crescimento (YAN),
// variações morfológicas microscópicas intra/inter-cepas, contaminação/segurança e reaproveitamento de lama (G1..G6).
import { clamp, round } from './chem.js';

/** Catálogo científico-didático das 10 cepas de levedura (incluindo embalagens comerciais reais, pão, caipira e modificada). */
export const CEPAS_LEVEDURA = {
  ca11: {
    id: 'ca11',
    nome: 'CA-11 (Destilaria / Cachaça)',
    especie: 'Saccharomyces cerevisiae CA-11',
    tipo: 'selecionada',
    embalagem: 'tijolo',
    peso: '500 g',
    marca: 'LNF · CA-11',
    corEmbalagem: '#d8dee6',
    corFaixa: '#111827',
    bebidasIdeais: ['cachaca', 'uisque', 'vodca'],
    velRel: 1.18,
    abvMax: 13.8,
    brixMax: 18.5,
    tMin: 26,
    tMax: 33,
    pHmin: 3.8,
    pHmax: 5.0,
    rendimentoEtanol: 1.03,
    esteres: 0.72,
    glicerol: 0.55,
    avFator: 0.65,
    cabecaFator: 0.72,
    caudaFator: 0.75,
    diacetilFator: 0.45,
    malicoConsumo: 0.05,
    espuma: 0.55,
    floculacao: 0.68,
    killer: true,
    morfologia: {
      forma: 'ovoide',
      tamMinUm: 5.4,
      tamMaxUm: 7.4,
      alongamento: 1.24,
      variacaoIntra: 0.16,
      brotamentoBase: 0.34,
      agrupamento: 0.25,
      vacuoloBase: 0.24,
      paredeEspessa: 1.15,
      descricao: 'Células ovóides uniformes (5,4–7,4 µm), parede refringente espessa e brotamento multipolar vigoroso.',
    },
    notas: 'Selecionada para caldo de cana: fermentação rápida (~20–24 h), baixa acidez volátil, ótimo rendimento alcoólico e excelente reciclo de pé-de-cuba.',
  },
  caipira: {
    id: 'caipira',
    nome: 'Levedura Caipira (Pé-de-Cuba Selvagem)',
    especie: 'Consórcio selvagem (S. cerevisiae + Hanseniaspora + Candida)',
    tipo: 'caipira',
    embalagem: 'pote_caipira',
    peso: 'Pé-de-cuba + fubá',
    marca: 'Fermento Caipira',
    corEmbalagem: '#d97706',
    corFaixa: '#78350f',
    bebidasIdeais: ['cachaca', 'vinho'],
    velRel: 0.80,
    abvMax: 10.5,
    brixMax: 15.5,
    tMin: 24,
    tMax: 31,
    pHmin: 4.0,
    pHmax: 5.2,
    rendimentoEtanol: 0.90,
    esteres: 1.38,
    glicerol: 0.85,
    avFator: 1.55,
    cabecaFator: 1.35,
    caudaFator: 1.30,
    diacetilFator: 1.15,
    malicoConsumo: 0.08,
    espuma: 0.82,
    floculacao: 0.42,
    killer: false,
    riscoContamBase: 0.14,
    morfologia: {
      forma: 'mista_selvagem',
      tamMinUm: 3.6,
      tamMaxUm: 9.2,
      alongamento: 1.68,
      variacaoIntra: 0.56,
      brotamentoBase: 0.28,
      agrupamento: 0.48,
      vacuoloBase: 0.34,
      paredeEspessa: 0.92,
      descricao: 'Alta heterogeneidade intra-cepa: mistura de ovóides, células apiculadas (forma de limão), pseudo-hifas alongadas e grânulos de amido do fubá.',
    },
    notas: 'Preparada com fubá de milho, farelo de arroz e caldo de cana: gera perfil aromático rústico e complexo, mas exige rígido controle de pH/temperatura para evitar contaminação.',
  },
  pao: {
    id: 'pao',
    nome: 'Levedura de Panificação (Fermento de Pão)',
    especie: 'Saccharomyces cerevisiae (cepa panificadora)',
    tipo: 'panificacao',
    embalagem: 'bloco_pao',
    peso: '500 g',
    marca: 'Panificação',
    corEmbalagem: '#fef3c7',
    corFaixa: '#1d4ed8',
    bebidasIdeais: [],
    velRel: 1.05,
    abvMax: 8.6,
    brixMax: 14.5,
    tMin: 25,
    tMax: 32,
    pHmin: 4.2,
    pHmax: 5.6,
    rendimentoEtanol: 0.84,
    esteres: 0.60,
    glicerol: 1.25,
    avFator: 1.42,
    cabecaFator: 1.55,
    caudaFator: 1.60,
    diacetilFator: 1.35,
    malicoConsumo: 0.02,
    espuma: 1.35,
    floculacao: 0.26,
    killer: false,
    riscoContamBase: 0.08,
    morfologia: {
      forma: 'esferica_grande',
      tamMinUm: 6.4,
      tamMaxUm: 9.4,
      alongamento: 1.08,
      variacaoIntra: 0.32,
      brotamentoBase: 0.30,
      agrupamento: 0.16,
      vacuoloBase: 0.52,
      paredeEspessa: 0.88,
      descricao: 'Células grandes quase esféricas (6,4–9,4 µm) com vacúolos volumosos sob estresse alcoólico (> 6% ABV) e baixa sedimentação.',
    },
    notas: 'Partida rápida com muita espuma (CO₂), porém baixa tolerância ao álcool e açúcar alto: causa parada precoce, alta turbidez e excesso de álcoois superiores/gosto de pão.',
  },
  fermoale_ay3: {
    id: 'fermoale_ay3',
    nome: 'AEB Fermoale AY3 (Ale Britânica/Americana)',
    especie: 'Saccharomyces cerevisiae AY3 (Top Fermentation)',
    tipo: 'cervejeira',
    embalagem: 'sache',
    peso: '11,5 g',
    marca: 'AEB BREWING',
    corEmbalagem: '#f8fafc',
    corFaixa: '#e11d48',
    corRodape: '#0d9488',
    bebidasIdeais: ['cerveja', 'uisque'],
    velRel: 1.02,
    abvMax: 10.8,
    brixMax: 19.0,
    tMin: 18,
    tMax: 23,
    pHmin: 4.0,
    pHmax: 5.6,
    rendimentoEtanol: 0.98,
    esteres: 1.18,
    glicerol: 0.80,
    avFator: 0.62,
    cabecaFator: 0.78,
    caudaFator: 0.82,
    diacetilFator: 0.55,
    malicoConsumo: 0.04,
    espuma: 0.95,
    floculacao: 0.88,
    killer: false,
    morfologia: {
      forma: 'floculante_ale',
      tamMinUm: 5.8,
      tamMaxUm: 7.8,
      alongamento: 1.18,
      variacaoIntra: 0.19,
      brotamentoBase: 0.32,
      agrupamento: 0.82,
      vacuoloBase: 0.28,
      paredeEspessa: 1.10,
      descricao: 'Células globosas formando grumos característicos de alta floculação (flocs de 5–14 células) que clarificam rápido a cerveja.',
    },
    notas: 'Levedura de alta fermentação (Krausen firme), atenuação limpa para Ales britânicas/americanas e ótima formação de lama compacta para reaproveitamento.',
  },
  ec1118: {
    id: 'ec1118',
    nome: 'Lalvin EC-1118 (Champagne / Alta Tolerância)',
    especie: 'Saccharomyces cerevisiae ex-bayanus EC-1118',
    tipo: 'enologica',
    embalagem: 'tijolo',
    peso: '500 g',
    marca: 'LALVIN · EC-1118',
    corEmbalagem: '#64748b',
    corFaixa: '#dc2626',
    bebidasIdeais: ['vinho', 'hidromel', 'vodca'],
    velRel: 1.15,
    abvMax: 18.0,
    brixMax: 28.0,
    tMin: 14,
    tMax: 28,
    pHmin: 3.0,
    pHmax: 4.4,
    rendimentoEtanol: 1.04,
    esteres: 0.78,
    glicerol: 0.70,
    avFator: 0.52,
    cabecaFator: 0.65,
    caudaFator: 0.70,
    diacetilFator: 0.35,
    malicoConsumo: 0.06,
    espuma: 0.35,
    floculacao: 0.84,
    killer: true,
    morfologia: {
      forma: 'elipsoide_compacta',
      tamMinUm: 4.4,
      tamMaxUm: 6.1,
      alongamento: 1.32,
      variacaoIntra: 0.12,
      brotamentoBase: 0.38,
      agrupamento: 0.32,
      vacuoloBase: 0.20,
      paredeEspessa: 1.25,
      descricao: 'Células elipsoidais compactas e muito uniformes (4,4–6,1 µm), parede resistente ao etanol (até 18% ABV) e fator killer ativo.',
    },
    notas: 'Padrão-ouro para espumantes, vinhos de alto Brix, hidromel e resgate de fermentações paradas; baixa espuma e excelente compactação de borra.',
  },
  lalvin_71b: {
    id: 'lalvin_71b',
    nome: 'Lalvin 71B (Narbonne · Frutada / Málico)',
    especie: 'Saccharomyces cerevisiae 71B (I.N.R.A.)',
    tipo: 'enologica',
    embalagem: 'sache',
    peso: '5 g',
    marca: 'LALVIN 71B',
    corEmbalagem: '#9ca3af',
    corFaixa: '#7f1d1d',
    bebidasIdeais: ['vinho', 'hidromel'],
    velRel: 0.96,
    abvMax: 14.2,
    brixMax: 24.0,
    tMin: 16,
    tMax: 27,
    pHmin: 3.1,
    pHmax: 4.2,
    rendimentoEtanol: 1.00,
    esteres: 1.48,
    glicerol: 0.95,
    avFator: 0.60,
    cabecaFator: 0.72,
    caudaFator: 0.76,
    diacetilFator: 0.42,
    malicoConsumo: 0.28,
    espuma: 0.45,
    floculacao: 0.58,
    killer: false,
    morfologia: {
      forma: 'ovoide',
      tamMinUm: 5.0,
      tamMaxUm: 6.8,
      alongamento: 1.28,
      variacaoIntra: 0.18,
      brotamentoBase: 0.31,
      agrupamento: 0.26,
      vacuoloBase: 0.25,
      paredeEspessa: 1.05,
      descricao: 'Ovóides lisas de tamanho médio (5,0–6,8 µm) com citoplasma denso rico em vesículas secretoras de ésteres.',
    },
    notas: 'Metaboliza 25–30% do ácido málico suavizando vinhos jovens/rosés e hidroméis; intensa síntese de ésteres frutados tropicais.',
  },
  redstar: {
    id: 'redstar',
    nome: 'Red Star (Premier Cuvée / Rouge)',
    especie: 'Saccharomyces cerevisiae (Red Star Enológica)',
    tipo: 'enologica',
    embalagem: 'sache',
    peso: '5 g',
    marca: 'RED STAR',
    corEmbalagem: '#1d4ed8',
    corFaixa: '#b91c1c',
    bebidasIdeais: ['vinho', 'hidromel'],
    velRel: 1.04,
    abvMax: 15.5,
    brixMax: 25.5,
    tMin: 15,
    tMax: 28,
    pHmin: 3.1,
    pHmax: 4.3,
    rendimentoEtanol: 1.01,
    esteres: 1.10,
    glicerol: 0.88,
    avFator: 0.58,
    cabecaFator: 0.70,
    caudaFator: 0.74,
    diacetilFator: 0.40,
    malicoConsumo: 0.08,
    espuma: 0.40,
    floculacao: 0.72,
    killer: true,
    morfologia: {
      forma: 'elipsoide_compacta',
      tamMinUm: 4.8,
      tamMaxUm: 6.6,
      alongamento: 1.26,
      variacaoIntra: 0.15,
      brotamentoBase: 0.35,
      agrupamento: 0.36,
      vacuoloBase: 0.22,
      paredeEspessa: 1.12,
      descricao: 'Elipsoidais simétricas (4,8–6,6 µm), baixa produção de H₂S e rápida floculação pós-fermentação.',
    },
    notas: 'Versátil para tintos estruturados e brancos frescos; preservação varietal e fermentação limpa com baixa espuma.',
  },
  levulia: {
    id: 'levulia',
    nome: 'Levulia Alcomeno (Non-Saccharomyces · Menos Álcool)',
    especie: 'Kluyveromyces thermotolerans (Non-Saccharomyces)',
    tipo: 'non_saccharomyces',
    embalagem: 'tijolo',
    peso: '500 g',
    marca: 'OENOLIA · AEB',
    corEmbalagem: '#e5e7eb',
    corFaixa: '#6b21a8',
    bebidasIdeais: ['vinho', 'cerveja'],
    velRel: 0.86,
    abvMax: 10.5,
    brixMax: 23.0,
    tMin: 17,
    tMax: 26,
    pHmin: 3.2,
    pHmax: 4.5,
    rendimentoEtanol: 0.86,
    esteres: 1.32,
    glicerol: 1.12,
    avFator: 0.48,
    cabecaFator: 0.62,
    caudaFator: 0.68,
    diacetilFator: 0.38,
    malicoConsumo: -0.15, // acidificação biológica (ácido lático natural!)
    espuma: 0.42,
    floculacao: 0.54,
    killer: false,
    morfologia: {
      forma: 'non_sacc_pequena',
      tamMinUm: 3.4,
      tamMaxUm: 5.2,
      alongamento: 1.44,
      variacaoIntra: 0.22,
      brotamentoBase: 0.29,
      agrupamento: 0.28,
      vacuoloBase: 0.18,
      paredeEspessa: 0.96,
      descricao: 'Células menores e mais afiladas (3,4–5,2 µm) típicas de Non-Saccharomyces; distinguem-se facilmente sob 400×–1000×.',
    },
    notas: 'Levedura biológica Non-Saccharomyces: reduz o teor alcoólico final em ~1–1,5% v/v convertendo parte da glicose em ácido lático natural refrescante.',
  },
  viniferm: {
    id: 'viniferm',
    nome: 'Viniferm Elite / Fermol PMD 53 (Enológica Premium)',
    especie: 'Saccharomyces cerevisiae (Seleção Enológica)',
    tipo: 'enologica',
    embalagem: 'tijolo',
    peso: '500 g',
    marca: 'AGROVIN · AEB',
    corEmbalagem: '#e2e8f0',
    corFaixa: '#0f172a',
    bebidasIdeais: ['vinho', 'hidromel'],
    velRel: 1.06,
    abvMax: 16.0,
    brixMax: 26.0,
    tMin: 16,
    tMax: 27,
    pHmin: 3.0,
    pHmax: 4.2,
    rendimentoEtanol: 1.02,
    esteres: 1.26,
    glicerol: 1.04,
    avFator: 0.50,
    cabecaFator: 0.66,
    caudaFator: 0.70,
    diacetilFator: 0.36,
    malicoConsumo: 0.06,
    espuma: 0.38,
    floculacao: 0.78,
    killer: true,
    morfologia: {
      forma: 'ovoide',
      tamMinUm: 5.2,
      tamMaxUm: 7.0,
      alongamento: 1.22,
      variacaoIntra: 0.14,
      brotamentoBase: 0.36,
      agrupamento: 0.40,
      vacuoloBase: 0.22,
      paredeEspessa: 1.16,
      descricao: 'Ovóides muito regulares (5,2–7,0 µm) com alta resistência a polifenóis e SO₂ livre.',
    },
    notas: 'Destaca compostos aromáticos varietais em brancos aromáticos (PMD 53) e tintos de guarda (Viniferm Elite), com alta pureza fermentativa.',
  },
  modificada: {
    id: 'modificada',
    nome: 'Cepa Modificada (Bioengenheirada · Turbo-Thiol)',
    especie: 'S. cerevisiae Modificada (IRC7+ / Alta Osmo-Tolerância)',
    tipo: 'modificada',
    embalagem: 'tijolo_mod',
    peso: '250 g (Lab)',
    marca: 'BIOLAB · GMO-PRO',
    corEmbalagem: '#0f172a',
    corFaixa: '#06b6d4',
    bebidasIdeais: ['cerveja', 'vinho', 'hidromel', 'cachaca', 'uisque', 'vodca'],
    velRel: 1.32,
    abvMax: 19.5,
    brixMax: 30.0,
    tMin: 18,
    tMax: 35,
    pHmin: 3.0,
    pHmax: 5.6,
    rendimentoEtanol: 1.07,
    esteres: 1.55,
    glicerol: 0.90,
    avFator: 0.38,
    cabecaFator: 0.48,
    caudaFator: 0.52,
    diacetilFator: 0.20,
    malicoConsumo: 0.14,
    espuma: 0.30,
    floculacao: 0.86,
    killer: true,
    morfologia: {
      forma: 'modificada_sincrona',
      tamMinUm: 5.6,
      tamMaxUm: 6.5,
      alongamento: 1.20,
      variacaoIntra: 0.08,
      brotamentoBase: 0.44,
      agrupamento: 0.34,
      vacuoloBase: 0.15,
      paredeEspessa: 1.30,
      descricao: 'Morfologia hiper-uniforme (5,6–6,5 µm), brotamento polar sincronizado, grânulos metabólicos brilhantes e parede reforçada contra etanol/pressão osmótica.',
    },
    notas: 'Cepa modificada com expressão otimizada de tióis tropicais e bombas de efluxo de etanol: resiste até 30 °Brix e 19,5% ABV com mínimas impurezas de cabeça/acidez volátil.',
  },
};

export const LISTA_CEPAS = Object.values(CEPAS_LEVEDURA);

/** Contaminantes microbianos de bebidas fermentadas e seus impactos sensoriais/sanitários. */
export const CONTAMINANTES = {
  nenhum: { id: 'nenhum', nome: 'Cultura limpa (sem contaminação)', forma: 'none', risco: 'baixo', impactoAV: 0, impactoTA: 0, impactoDiacetil: 0, efeito: 'Sem contaminantes detectados.' },
  lactobacillus: {
    id: 'lactobacillus', nome: 'Lactobacillus spp. (Bactéria lática)', forma: 'bastonete_longo', risco: 'medio',
    impactoAV: 0.008, impactoTA: 0.85, impactoDiacetil: 0.65,
    efeito: 'Bastonetes longos em cadeia: elevam acidez fixa/lática, turbidez leitosa e diacetil; competem por açúcar reduzindo álcool.',
  },
  acetobacter: {
    id: 'acetobacter', nome: 'Acetobacter aceti (Bactéria acética)', forma: 'bastonete_curto', risco: 'alto',
    impactoAV: 0.042, impactoTA: 0.55, impactoDiacetil: 0.15,
    efeito: 'Bastonetes curtos aeróbicos: oxidam etanol em ácido acético (avinagramento) — pode reprovar o lote por acidez volátil ilegal!',
  },
  brettanomyces: {
    id: 'brettanomyces', nome: 'Brettanomyces / Dekkera (Levedura selvagem)', forma: 'ogival', risco: 'medio',
    impactoAV: 0.018, impactoTA: 0.20, impactoDiacetil: 0.10,
    efeito: 'Células ogivais ("barco"): geram 4-etilfenol (aroma de estábulo/couro/medicinal) e superatenuação lenta.',
  },
  pediococcus: {
    id: 'pediococcus', nome: 'Pediococcus damnosus (Cocos em tétrade)', forma: 'tetrade', risco: 'medio',
    impactoAV: 0.006, impactoTA: 0.72, impactoDiacetil: 1.15,
    efeito: 'Tétrades de cocos Gram+: produzem intenso diacetil (manteiga rançosa) e viscosidade filante ("ropey").',
  },
  mofo_flor: {
    id: 'mofo_flor', nome: 'Véu de Flor / Fungos Filamentosos (Mofo)', forma: 'hifa', risco: 'critico',
    impactoAV: 0.032, impactoTA: 0.40, impactoDiacetil: 0.25,
    efeito: 'ALERTA SANITÁRIO: hifas septadas e película esbranquiçada na superfície (oxidação severa e risco de micotoxinas — descarte obrigatório!).',
  },
};

export function cepaPadraoParaBebida(bebida) {
  if (bebida === 'cachaca') return 'ca11';
  if (bebida === 'cerveja') return 'fermoale_ay3';
  if (bebida === 'vinho') return 'lalvin_71b';
  if (bebida === 'hidromel') return 'ec1118';
  if (bebida === 'uisque') return 'ca11';
  return 'ca11';
}

export function obterCepa(id) {
  return CEPAS_LEVEDURA[id] || CEPAS_LEVEDURA.ca11;
}

/**
 * Simula o preparo completo do inóculo (ativação + nutrição + adaptação ao Brix + sanitização + reciclo de lama).
 * Retorna o novo estado biológico pronto para gravar em `lot.props` e feedback educativo detalhado.
 */
export function prepararInoculo({
  cepaId = 'ca11',
  tempHidratC = 35,
  reidratada = true,
  aclimatada = true,
  nutrienteDAP = true,
  nutrienteComplexo = true,
  fubaFarelo = false,
  aeracaoInicial = true,
  sanitizado = true,
  usandoLama = false,
  geracaoLama = 1,
  lavagemAcidaLama = false,
  contaminanteSimulado = 'nenhum',
  brixMosto = 16,
  pHMosto = 4.4,
} = {}) {
  const cepa = obterCepa(cepaId);
  const alertas = [];
  let viab = 0.96;

  // 1) Reidratação e choque térmico
  if (!usandoLama) {
    if (!reidratada) {
      viab *= 0.62;
      alertas.push('Inoculação direta a seco sem reidratação: perda de ~38% das células por choque de membrana.');
    } else if (tempHidratC > 43) {
      const perda = clamp((tempHidratC - 42) * 0.12, 0.15, 0.88);
      viab *= (1 - perda);
      alertas.push(`⚠ CHOQUE TÉRMICO (${tempHidratC} °C): água quente demais matou ${Math.round(perda * 100)}% das leveduras!`);
    } else if (tempHidratC < 20) {
      viab *= 0.78;
      alertas.push(`Hidratação fria (${tempHidratC} °C): vazamento citoplasmático reduziu viabilidade.`);
    }
  } else {
    // 2) Reaproveitamento da "Lama" (G2..G6): envelhecimento celular + acúmulo de cicatrizes de brotamento
    const gen = clamp(Math.round(geracaoLama), 2, 8);
    viab = clamp(0.95 - (gen - 1) * 0.055, 0.35, 0.95);
    if (gen >= 6) alertas.push(`Lama em geração avançada (G${gen}): células velhas com múltiplas cicatrizes de brotamento e risco de deriva genética.`);
    if (lavagemAcidaLama) {
      viab *= 0.94;
      alertas.push('Lavagem ácida da lama (pH 2,3 · 90 min): bactérias contaminantes reduzidas em ~85% ✓.');
    } else {
      alertas.push('⚠ Lama reutilizada SEM lavagem ácida: risco aumentado de carregar bactérias láticas/acéticas!');
    }
  }

  // 3) Choque osmótico conforme °Brix do mosto vs tolerância da cepa
  if (brixMosto > cepa.brixMax) {
    const excesso = brixMosto - cepa.brixMax;
    const penOsmo = clamp(excesso * (aclimatada ? 0.045 : 0.095), 0.06, 0.55);
    viab *= (1 - penOsmo);
    alertas.push(`⚠ Estresse osmótico: mosto a ${round(brixMosto, 1)} °Brix excede o ideal da ${cepa.nome} (≤ ${cepa.brixMax} °Brix).`);
  } else if (!aclimatada && brixMosto > 18) {
    viab *= 0.84;
    alertas.push('Sem aclimatização (temperamento) ao mosto concentrado: fase Lag mais longa.');
  }

  // 4) Insumos para crescimento celular (YAN, zinco/magnésio, esteróis via O2)
  let nutricao = 0.48;
  if (nutrienteDAP) nutricao += 0.22;
  if (nutrienteComplexo) nutricao += 0.24;
  if (fubaFarelo && (cepa.id === 'caipira' || cepa.id === 'ca11')) nutricao += 0.16;
  if (aeracaoInicial) nutricao += 0.10;
  nutricao = clamp(nutricao, 0.35, 1.15);
  if (!nutrienteDAP && !nutrienteComplexo) {
    alertas.push('Baixo YAN (sem nutrientes nitrogenados/zinco): crescimento celular lento e maior risco de H₂S.');
  }

  // 5) Contaminação e Segurança Sanitária
  let contam = cepa.riscoContamBase ?? 0.01;
  let agente = contaminanteSimulado;
  if (!sanitizado) {
    contam += 0.34;
    if (agente === 'nenhum') agente = pHMosto > 4.2 ? 'lactobacillus' : 'acetobacter';
    alertas.push('🚨 FALHA DE SANITIZAÇÃO: dorna/utensílios não sanitizados introduziram carga microbiana contaminante!');
  }
  if (usandoLama) {
    const fatorLama = lavagemAcidaLama ? 0.04 : 0.14 * (Math.max(1, geracaoLama - 1));
    contam += fatorLama;
    if (!lavagemAcidaLama && geracaoLama >= 3 && agente === 'nenhum') agente = 'lactobacillus';
  }
  if (contaminanteSimulado && contaminanteSimulado !== 'nenhum') {
    contam = Math.max(contam, 0.42);
  }
  if (cepa.killer && agente === 'brettanomyces') {
    contam *= 0.55;
    alertas.push(`Fator Killer da ${cepa.nome} suprimiu parcialmente a levedura selvagem.`);
  }
  contam = clamp(contam, 0, 1);
  if (contam > 0.15 && agente === 'nenhum') agente = 'lactobacillus';

  const celulasIniciaisMl = round((12 + viab * 28) * (usandoLama ? 1.35 : 1.0), 1); // ×10^6 cél/mL
  const brotamento = round(clamp((0.12 + viab * 0.24) * (nutricao > 0.7 ? 1.15 : 0.8), 0.04, 0.55) * 100, 1);

  return {
    leveduraCepa: cepa.id,
    leveduraViab: round(clamp(viab, 0.05, 1), 3),
    leveduraGeracao: usandoLama ? clamp(Math.round(geracaoLama), 2, 8) : 1,
    leveduraNutricao: round(nutricao, 2),
    leveduraAtivada: reidratada || usandoLama,
    leveduraCelulasMl: celulasIniciaisMl,
    leveduraBrotamento: brotamento,
    leveduraFase: usandoLama ? 'Exponencial (Lama adaptada)' : (aclimatada ? 'Lag curta' : 'Lag estendida'),
    contaminacao: round(contam, 3),
    contaminanteTipo: agente,
    sanitizado,
    o2mgL: aeracaoInicial ? 7.5 : 1.8,
    lamaSedimentadaL: 0,
    esteresRel: cepa.esteres,
    glicerolGL: round(3.5 * cepa.glicerol, 2),
    od600: round(0.18 + celulasIniciaisMl * 0.014 + contam * 0.65, 3),
    alertas,
  };
}

/** Avalia a segurança biológica e conformidade sanitária de um lote/amostra. */
export function avaliarSegurancaBiologica(props = {}) {
  const contam = props.contaminacao ?? 0;
  const agente = CONTAMINANTES[props.contaminanteTipo || 'nenhum'] || CONTAMINANTES.nenhum;
  const av = props.avG100 ?? 0;
  const viab = props.leveduraViab ?? 0;
  const gen = props.leveduraGeracao ?? 1;
  const problemas = [];
  let nivel = 'seguro';

  if (agente.id === 'mofo_flor' && contam > 0.15) {
    nivel = 'critico';
    problemas.push('Presença de fungos filamentosos / véu superficial (risco de micotoxinas — descarte obrigatório).');
  }
  if (av > 0.15) {
    nivel = 'critico';
    problemas.push(`Acidez volátil (${round(av, 3)} g/100 mL) acima do limite legal de segurança.`);
  } else if (av > 0.09) {
    if (nivel === 'seguro') nivel = 'alerta';
    problemas.push(`Acidez volátil em elevação (${round(av, 3)} g/100 mL) — evitar entrada de O₂.`);
  }
  if (contam >= 0.35) {
    nivel = 'critico';
    problemas.push(`Alta carga contaminante (${Math.round(contam * 100)}% · ${agente.nome}).`);
  } else if (contam >= 0.12) {
    if (nivel === 'seguro') nivel = 'alerta';
    problemas.push(`Contaminação incipiente (${Math.round(contam * 100)}% · ${agente.nome}): realizar lavagem ácida da lama ou pasteurizar.`);
  }
  if (viab > 0 && viab < 0.55) {
    if (nivel === 'seguro') nivel = 'alerta';
    problemas.push(`Baixa viabilidade celular (${Math.round(viab * 100)}%): risco de parada de fermentação e autólise.`);
  }
  if (gen >= 6) {
    if (nivel === 'seguro') nivel = 'alerta';
    problemas.push(`Lama na geração G${gen}: recomenda-se renovar o pé-de-cuba com cultura pura.`);
  }

  return {
    nivel, // 'seguro' | 'alerta' | 'critico'
    aprovado: nivel !== 'critico',
    agente,
    problemas,
    resumo: problemas.length ? problemas[0] : 'Microbiota saudável, limpa e dentro dos parâmetros sanitários ✓.',
  };
}

/** Calcula os elementos detectados pelo espectrômetro Rayny EDX-720 (keV) para a amostra de bebida/mosto/levedura! */
export function elementosEDXParaAmostra(props = {}, bebida = 'cachaca') {
  const nut = props.leveduraNutricao ?? 0.8;
  const contam = props.contaminacao ?? 0;
  const brix = props.brix ?? 12;
  const abv = props.abv ?? 0;
  // Cobre elevado se destilado em alambique de cobre sem cuidado ou cauda excessiva
  const cuWt = bebida === 'cachaca' && abv > 25 ? round(2.2 + (props.avG100 ?? 0) * 45 + (props.caudaRel ?? 0) * 6, 1) : round(0.4 + contam * 1.2, 1);
  return [
    { symbol: 'P', nome: 'Fósforo (DAP / ATP)', kev: 2.01, wt: round(8 + nut * 16, 1), color: '#a855f7' },
    { symbol: 'S', nome: 'Enxofre (SO₂ / Aminoác.)', kev: 2.31, wt: round(5 + (props.so2mgL ?? 0) * 0.18 + contam * 8, 1), color: '#facc15' },
    { symbol: 'K', nome: 'Potássio (Mosto/Caldo)', kev: 3.31, wt: round(28 + brix * 1.4, 1), color: '#38bdf8' },
    { symbol: 'Ca', nome: 'Cálcio (Floculação)', kev: 3.69, wt: round(10 + nut * 7, 1), color: '#4ade80' },
    { symbol: 'Mg', nome: 'Magnésio (Enzimas)', kev: 1.25, wt: round(7 + nut * 9, 1), color: '#84cc16' },
    { symbol: 'Fe', nome: 'Ferro (Traço)', kev: 6.40, wt: round(2.5 + contam * 4, 1), color: '#f97316' },
    { symbol: 'Cu', nome: 'Cobre (Alambique · Lim. 5 mg/L)', kev: 8.04, wt: cuWt, color: cuWt > 5 ? '#ef4444' : '#f59e0b' },
    { symbol: 'Zn', nome: 'Zinco (Cofator Álcool Desidr.)', kev: 8.64, wt: round(3.5 + nut * 6, 1), color: '#22d3ee' },
  ];
}
