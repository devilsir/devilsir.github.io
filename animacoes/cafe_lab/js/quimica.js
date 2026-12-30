/* Modelo do Café Lab: coagem, dissolução, diluição e titulação. Não conhece a tela e roda no Node. */
(function (raiz) {
  'use strict';
  const limitar = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- Água de 0 a 100 °C, de 10 em 10 (NISTIR 5078 e ASHRAE/IAPWS): g/mL, J/g, mPa·s ---------- */
  const AGUA = [[0.99984, 0.06, 1.792], [0.99965, 42.02, 1.306], [0.99816, 83.91, 1.002], [0.99561, 125.73, 0.7972], [0.99218, 167.53, 0.6527],
    [0.98800, 209.34, 0.5465], [0.98316, 251.18, 0.4660], [0.97773, 293.07, 0.4035], [0.97177, 335.01, 0.3540], [0.96530, 377.04, 0.3142], [0.95835, 419.17, 0.2816]];
  /* Sacarose que cabe em 100 g de água, de 0 a 100 °C (NBS Circular 440, tabela 134). */
  const SACAROSE = [179.2, 190.5, 203.9, 219.5, 238.1, 260.4, 287.3, 320.5, 362.1, 415.7, 487.2];
  /* Segundos para dissolver 4,5 g de açúcar mexendo, de 0 a 50 °C (medidas do NPL; 0 °C extrapolado). */
  const TEMPO_NPL = [92, 62, 40, 29, 20, 15];

  function entre(tab, T, col) {
    const x = limitar(T / 10, 0, tab.length - 1), i = Math.min(Math.floor(x), tab.length - 2), f = x - i;
    const a = col === undefined ? tab[i] : tab[i][col], b = col === undefined ? tab[i + 1] : tab[i + 1][col];
    return a + (b - a) * f;
  }
  const entalpia = T => entre(AGUA, T, 1), densidade = T => entre(AGUA, T, 0);
  const viscosidade = T => { const x = limitar(T / 10, 0, 10), i = Math.min(Math.floor(x), 9); return AGUA[i][2] * Math.pow(AGUA[i + 1][2] / AGUA[i][2], x - i); };
  const solubilidade = T => entre(SACAROSE, T);
  function temperatura(massa, h) {
    if (!(massa > 1e-9)) return AMBIENTE;
    const e = h / massa; if (e <= AGUA[0][1]) return 0;
    for (let i = 1; i < AGUA.length; i++) if (e <= AGUA[i][1]) return 10 * (i - 1 + (e - AGUA[i - 1][1]) / (AGUA[i][1] - AGUA[i - 1][1]));
    return 100;
  }

  const AMBIENTE = 20, D20 = AGUA[2][0];
  const MOLAR = { cafeina: 194.1906, sacarose: 342.2965 };           // g/mol, NIST Chemistry WebBook
  const CAFEINA_NO_PO = 8;                                             // mg por grama de arábica torrado
  const CAFEINA_NO_SOLUVEL = 0.0314;                                   // g por grama de café solúvel (USDA)
  const K90 = 1.432 / 60, EA = 44500, R = 8.314462618;                 // extração da cafeína a 90 °C (1/s) e energia de ativação
  const PERCOLA = 1.8;                                                 // água nova passando extrai mais depressa que infusão parada (ajuste didático)
  const TOLERANCIA = 0.01, SEM_MEXER = 0.25;                           // g de resíduo aceito; ritmo sem colher
  const VOLUME_ACUCAR = 0.632, AMONTOADO = 0.845, CRISTAL = 1.587;     // mL/g dissolvido; g/mL solto; g/mL do cristal
  const LIVRE_MAX = 105, CHALEIRA = 5.2;                               // mL que cabem sobre o pó; mL/s da chaleira
  const ESFRIA = { filtro: 180, jarra: 900 };                          // constantes de tempo, s
  const CAPACIDADE = 500;                                              // mL úteis da jarra e dos copos

  /* Quatro moagens: vazão (mL/s), teto e ritmo de extração, água que o pó segura (g/g) e g/mL a granel. */
  const MOAGENS = [
    { id: 'graos', nome: 'Em grãos', vazao: 3.8, teto: 0.14, ritmo: 0.12, segura: 0.2, granel: 0.38, fala: 'O grão inteiro tem pouca superfície. A água passa depressa e leva quase nada.' },
    { id: 'grossa', nome: 'Grossa', vazao: 2.8, teto: 0.72, ritmo: 0.45, segura: 1.6, granel: 0.35, fala: 'Pedaços grandes: a água corre entre eles e extrai só uma parte.' },
    { id: 'media', nome: 'Média', vazao: 2.25, teto: 0.88, ritmo: 0.75, segura: 2.0, granel: 0.34, fala: 'O meio-termo do café coado: boa extração sem entupir o filtro.' },
    { id: 'fina', nome: 'Fina', vazao: 1.7, teto: 0.95, ritmo: 1, segura: 2.2, granel: 0.33, fala: 'Mais superfície em contato com a água: extrai muito, mas a passagem fica lenta.' }
  ];
  const COADORES = {
    pano: { nome: 'Pano', ganho: 1.5, fala: 'A trama do pano é aberta. A água passa mais depressa.' },
    papel: { nome: 'Papel', ganho: 1, fala: 'O papel segura o pó fino e deixa passar o que está dissolvido.' },
    duplo: { nome: 'Papel duplo', ganho: 0.62, fala: 'Duas folhas dobram a barreira. A água fica mais tempo com o pó.' }
  };

  /* ---------- Coagem ---------- */
  function novoPreparo() {
    return {
      camadas: [], fila: [], comecou: false, coador: 'papel', mexer: false,
      filtro: { agua: 0, h: 0, caf: 0, sol: 0 }, jarra: { agua: 0, h: 0, caf: 0, sol: 0 },
      acucar: 0, dissolvido: 0, tempo: 0, tempoCoagem: 0, tempoAcucar: 0, tFiltro: AMBIENTE, chaleira: 0, gotejo: 0, cheia: false
    };
  }
  const massaPo = p => p.camadas.reduce((s, c) => s + c.massa, 0);
  const seguraAgua = p => p.camadas.reduce((s, c) => s + c.massa * MOAGENS[c.moagem].segura, 0);

  function porCafe(p, moagem, g) {
    if (!(g > 0)) return;
    const m = MOAGENS[moagem];
    p.camadas.push({ moagem, massa: g, volume: g / m.granel, caf: g * CAFEINA_NO_PO * m.teto, sol: g * 0.26 * m.teto });
  }
  function porAcucar(p, g) { if (g > 0) { p.acucar += g; p.tempoAcucar = 0; } }
  /* Volume que ainda cabe na jarra, já contando o que está a caminho. */
  function cabe(p) {
    const aCaminho = p.fila.reduce((s, d) => s + d.vol, 0) + Math.max(0, p.filtro.agua - seguraAgua(p)) / D20;
    const falta = Math.max(0, seguraAgua(p) - p.filtro.agua) / D20;
    return Math.max(0, CAPACIDADE + falta - volumeNaJarra(p) - aCaminho);
  }
  const volumeNaJarra = p => p.jarra.agua / D20 + p.dissolvido * VOLUME_ACUCAR + (p.acucar - p.dissolvido) / CRISTAL;
  function despejar(p, vol, T) {
    const v = Math.min(vol, cabe(p)); p.cheia = v < vol - 0.5;
    if (v > 0.5) { p.fila.push({ vol: v, T, h: entalpia(T) }); p.comecou = true; }
    return Math.max(0, v);
  }

  function esfriar(b, s, tau) { const eq = b.agua * entalpia(AMBIENTE); b.h = eq + (b.h - eq) * Math.exp(-s / tau); }
  const ritmoCafeina = T => K90 * Math.exp(EA / R * (1 / 363.15 - 1 / (T + 273.15)));

  function ritmoAcucar(T, cabeMax, alvo, mexer) {
    const x = limitar(T / 10, 0, 5), i = Math.min(Math.floor(x), 4), t = TEMPO_NPL[i] + (TEMPO_NPL[i + 1] - TEMPO_NPL[i]) * (x - i);
    const difusao = T > 50 ? (T + 273.15) * viscosidade(50) / (323.15 * viscosidade(T)) : 1;
    return Math.log(4.5 / TOLERANCIA) * difusao * (1 - 0.75 * alvo / cabeMax) * (mexer ? 1 : SEM_MEXER) / t;
  }

  function avancar(p, s) {
    if (!(s > 0)) return;
    p.tempo += s; p.chaleira = 0; p.gotejo = 0;
    esfriar(p.filtro, s, ESFRIA.filtro); esfriar(p.jarra, s, ESFRIA.jarra);
    const temPo = p.camadas.length > 0, F = p.filtro, J = p.jarra, dose = p.fila[0];
    if (dose) {
      const espaco = temPo ? Math.max(0, seguraAgua(p) / D20 + LIVRE_MAX - F.agua / D20) : Infinity;
      const v = Math.min(dose.vol, CHALEIRA * s, espaco), m = v * D20, alvo = temPo ? F : J;
      alvo.agua += m; alvo.h += m * dose.h; dose.vol -= v; p.chaleira = v / (CHALEIRA * s);
      if (dose.vol <= 1e-6) p.fila.shift();
    }
    if (temPo && F.agua > 1e-9) {
      const T = temperatura(F.agua, F.h); p.tFiltro = T;
      const livre = Math.max(0, F.agua - seguraAgua(p)), corrente = livre > 1e-6 || dose;
      /* A extração vem primeiro: a água sai carregando o que acabou de dissolver. */
      const k = ritmoCafeina(T) * PERCOLA, molhado = limitar(F.agua / Math.max(1, massaPo(p) * 0.9), 0, 1);
      if (corrente) for (const c of p.camadas) {
        const r = k * MOAGENS[c.moagem].ritmo * molhado, dc = c.caf * -Math.expm1(-r * s), ds = c.sol * -Math.expm1(-r * 0.7 * s);
        c.caf -= dc; F.caf += dc; c.sol -= ds; F.sol += ds;
      }
      if (livre > 1e-6) {
        const vol = p.camadas.reduce((a, c) => a + c.volume, 0), res = p.camadas.reduce((a, c) => a + c.volume / MOAGENS[c.moagem].vazao, 0);
        const fluidez = (densidade(T) / viscosidade(T)) / (AGUA[10][0] / AGUA[10][2]);
        const q = COADORES[p.coador].ganho * fluidez * vol / (res * (1 + Math.max(0, vol - 45) / 480)) * Math.sqrt(0.5 + livre / LIVRE_MAX);
        const m = Math.min(livre, q * s * D20), f = m / F.agua;
        const dh = F.h * f, dc = F.caf * f, ds = F.sol * f;
        F.agua -= m; F.h -= dh; F.caf -= dc; F.sol -= ds; J.agua += m; J.h += dh; J.caf += dc; J.sol += ds;
        p.gotejo = m / D20 / s; p.tempoCoagem += Math.min(s, m / (q * D20));
      }
    }
    if (J.agua > 0 && p.acucar > 0) {
      const T = temperatura(J.agua, J.h), max = solubilidade(T) * J.agua / 100, alvo = Math.min(p.acucar, max), falta = alvo - p.dissolvido;
      if (Math.abs(falta) > 1e-12) {
        const resto = falta * Math.exp(-ritmoAcucar(T, max, alvo, p.mexer || falta < 0) * s);
        if (falta > TOLERANCIA) p.tempoAcucar += s;
        p.dissolvido = Math.abs(resto) <= TOLERANCIA ? alvo : alvo - resto;
      }
    }
  }

  function tempoParaDissolver(p) {
    const J = p.jarra; if (!(J.agua > 0) || p.acucar - p.dissolvido <= TOLERANCIA) return 0;
    const T = temperatura(J.agua, J.h), max = solubilidade(T) * J.agua / 100;
    if (p.acucar > max + TOLERANCIA) return Infinity;
    return Math.log((p.acucar - p.dissolvido) / TOLERANCIA) / ritmoAcucar(T, max, p.acucar, p.mexer);
  }

  const soluto = (g, M, L) => ({ g, n: g / M, C: L > 0 ? g / L : 0, M: L > 0 ? g / M / L : 0 });
  function leitura(p) {
    const J = p.jarra, L = (J.agua / D20 + p.dissolvido * VOLUME_ACUCAR) / 1000, solido = p.acucar - p.dissolvido, po = massaPo(p);
    const solto = solido / AMONTOADO, cristais = solido / CRISTAL, vaos = solto - cristais, bebida = L * 1000;
    return {
      L, bebida, T: temperatura(J.agua, J.h), tFiltro: p.filtro.agua > 0 ? temperatura(p.filtro.agua, p.filtro.h) : AMBIENTE,
      cafeina: soluto(J.caf / 1000, MOLAR.cafeina, L), sacarose: soluto(p.dissolvido, MOLAR.sacarose, L),
      solidos: L > 0 ? J.sol / L : 0, acucar: p.acucar, solido, po, volPo: p.camadas.reduce((s, c) => s + c.volume, 0),
      livre: Math.max(0, p.filtro.agua - seguraAgua(p)) / D20, presa: Math.min(p.filtro.agua, seguraAgua(p)) / D20,
      fracao: po ? J.caf / (po * CAFEINA_NO_PO) : 0, molhado: po ? limitar(p.filtro.agua / Math.max(1, seguraAgua(p)), 0, 1) : 0,
      volSolto: solto, nivel: bebida >= vaos ? bebida + cristais : (vaos > 0 ? bebida * solto / vaos : 0),
      saturada: p.dissolvido > 0 && J.agua > 0 && solido > TOLERANCIA && p.dissolvido >= solubilidade(temperatura(J.agua, J.h)) * J.agua / 100 - 0.05
    };
  }
  /* Há algo mudando que mereça outro passo? */
  const ativo = p => p.fila.length > 0 || Math.max(0, p.filtro.agua - seguraAgua(p)) > 1e-3 && p.camadas.length > 0 ||
    (p.jarra.agua > 0 && Math.abs(Math.min(p.acucar, solubilidade(temperatura(p.jarra.agua, p.jarra.h)) * p.jarra.agua / 100) - p.dissolvido) > 0.05);

  /* ---------- Diluição: C₁·V₁ = C₂·V₂ ---------- */
  function diluir(d) {
    const V2 = limitar(d.V2, d.V1, CAPACIDADE), n = d.C1 * d.V1 / 1000;
    return { C1: d.C1, V1: d.V1, V2, C2: n / (V2 / 1000), g: n, agua: V2 - d.V1, mol: n * CAFEINA_NO_SOLUVEL / MOLAR.cafeina };
  }
  const molar = gL => gL * CAFEINA_NO_SOLUVEL / MOLAR.cafeina;

  /* ---------- Titulação do ácido clorogênico (5-CQA, primeira dissociação) com NaOH ---------- */
  const PKA = 3.59, KW = 1e-14, BURETA = 25, GOTA = 0.05;
  function pH(Va, Vb, Mb, Ca) {
    const V = Va + Vb, CT = Ca * Va / V, Na = Mb * Vb / V, Ka = Math.pow(10, -PKA);
    let a = 0, b = 14;
    for (let i = 0; i < 40; i++) { const m = (a + b) / 2, h = Math.pow(10, -m); if (h + Na - KW / h - CT * Ka / (Ka + h) > 0) a = m; else b = m; }
    return (a + b) / 2;
  }
  const equivalencia = (Va, Mb, Ca) => Ca * Va / Mb;
  const novaAmostra = () => Math.round(400 + Math.random() * 600) / 1e6;
  /* Faixas de viragem; as cores são da forma ácida e da básica (RGB linear que o líquido deixa passar por dm). */
  const INDICADORES = {
    fenol: { nome: 'Fenolftaleína', de: 8.2, ate: 10, acido: [0.05, 0.03, 0.02], base: [0.12, 3.6, 0.75], fala: 'Incolor em meio ácido, rosa a partir de pH 8,2.' },
    bromo: { nome: 'Azul de bromotimol', de: 6, ate: 7.6, acido: [0.05, 0.35, 3.4], base: [3.6, 1.1, 0.12], fala: 'Amarelo até pH 6, azul acima de 7,6. No meio, verde.' },
    metila: { nome: 'Alaranjado de metila', de: 3.1, ate: 4.4, acido: [0.05, 3.1, 2.8], base: [0.05, 0.75, 3.6], fala: 'Vermelho abaixo de pH 3,1, amarelo acima de 4,4.' }
  };
  const viragem = (id, ph) => limitar((ph - INDICADORES[id].de) / (INDICADORES[id].ate - INDICADORES[id].de), 0, 1);
  function corIndicador(id, ph) { const i = INDICADORES[id], t = viragem(id, ph); return i.acido.map((a, k) => a + (i.base[k] - a) * t); }

  /* Lei de Beer-Lambert: quanto cada cor é absorvida por dm em café com `gL` gramas de solúveis por litro. */
  const absorcaoCafe = gL => [0.17 * gL, 0.38 * gL, 0.86 * gL];

  const Q = {
    AMBIENTE, MOLAR, MOAGENS, COADORES, INDICADORES, CAPACIDADE, CAFEINA_NO_PO, CAFEINA_NO_SOLUVEL, BURETA, GOTA, PKA, CHALEIRA, LIVRE_MAX,
    entalpia, densidade, viscosidade, solubilidade, temperatura, novoPreparo, porCafe, porAcucar, despejar, avancar, leitura, ativo, cabe, tempoParaDissolver, ritmoCafeina, seguraAgua,
    diluir, molar, pH, equivalencia, novaAmostra, viragem, corIndicador, absorcaoCafe, limitar
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = Q; else raiz.Quimica = Q;
})(typeof window !== 'undefined' ? window : globalThis);
