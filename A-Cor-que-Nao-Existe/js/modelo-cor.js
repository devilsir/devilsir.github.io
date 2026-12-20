/*
 * A Cor que Não Existe: modelo de cor
 *
 * aparência = espectro da luz S(λ) × refletância da superfície R(λ), somado com o observador CIE 1931 de 2°.
 *
 * - S(λ) é a única coisa que muda quando a pessoa troca a lâmpada.
 * - R(λ) de cada tinta é calculada uma vez, aqui, e congelada.
 * - A pintura guarda, em cada pixel, a fração w_k de cada tinta. A refletância do pixel é Σ w_k·R_k(λ),
 *   logo a cor sob qualquer luz é Σ w_k·C_k(luz): o resultado é exatamente o de S×R pixel a pixel.
 *
 * As curvas das tintas e das lâmpadas coloridas são DIDÁTICAS (funções suaves), não medições.
 * Dados oficiais usados: observador CIE 1931 2° e iluminante D65 (js/dados-cie.js).
 */
(function (raiz) {
  'use strict';
  const CIE = raiz.DadosCIE;
  const INI = CIE.inicio, N = CIE.x.length; // 360–830 nm, passo de 1 nm

  const sig = (l, centro, largura) => 1 / (1 + Math.exp(-(l - centro) / largura));
  const gau = (l, centro, sigma) => Math.exp(-0.5 * ((l - centro) / sigma) ** 2);
  const curva = (f) => Float64Array.from({ length: N }, (_, i) => f(INI + i));

  /* ---------- Luzes ---------- */
  // Iluminante A pela fórmula da CIE (CIE 015 / ISO/CIE 11664-2): radiador a ~2856 K.
  const iluminanteA = (l) => 100 * (560 / l) ** 5 *
    (Math.exp(1.435e7 / (2848 * 560)) - 1) / (Math.exp(1.435e7 / (2848 * l)) - 1);
  // Lâmpadas coloridas didáticas: uma banda larga + um pouco de luz espalhada por todo o visível.
  // Na azul a sobra é menor: o olho pesa tanto o verde que 3 % ali já dominariam a luminância.
  const banda = (centro, sigma, sobra) => (l) => (1 - sobra) * gau(l, centro, sigma) + sobra * gau(l, 555, 110);

  const LUZES = [
    { id: 'referencia', nome: 'Branca de referência', curto: 'Branca', nota: 'D65, dado oficial da CIE', brilho: 0.97, s: Float64Array.from(CIE.d65) },
    { id: 'quente', nome: 'Quente', curto: 'Quente', nota: 'iluminante A, fórmula da CIE', brilho: 0.84, s: curva(iluminanteA) },
    { id: 'vermelha', nome: 'Vermelha', curto: 'Vermelha', nota: 'banda didática em 630 nm', brilho: 0.62, s: curva(banda(630, 17, 0.02)) },
    { id: 'verde', nome: 'Verde', curto: 'Verde', nota: 'banda didática em 532 nm', brilho: 0.50, s: curva(banda(532, 17, 0.02)) },
    { id: 'azul', nome: 'Azul', curto: 'Azul', nota: 'banda didática em 470 nm', brilho: 0.66, s: curva(banda(470, 20, 0.005)) }
  ];

  /* ---------- Tintas ---------- */
  const fPapel = (l) => 0.79 + 0.09 * sig(l, 450, 22);
  // Transparência da película de tinta; a concentração c entra como expoente (Beer-Lambert simplificado).
  const tVermelha = (l) => 0.05 + 0.035 * gau(l, 440, 26) + 0.88 * sig(l, 595, 10);
  const tVerde = (l) => 0.085 + 0.40 * gau(l, 545, 40) + 0.06 * sig(l, 690, 12);
  const tAzul = (l) => 0.085 + 0.50 * gau(l, 452, 38) + 0.12 * sig(l, 690, 14);
  const tOcre = (l) => 0.16 + 0.66 * sig(l, 548, 24);
  const pelicula = (t, c, veu = 1) => (l) => fPapel(l) * t(l) ** c * veu;

  const TINTAS = [
    ['papel', 'Papel', fPapel],
    ['vermelho1', 'Vermelho ralo', pelicula(tVermelha, 0.5)],
    ['vermelho2', 'Vermelho denso', pelicula(tVermelha, 1)],
    ['vermelho3', 'Vermelho profundo', pelicula(tVermelha, 1.5, 0.42)],
    ['verde1', 'Verde ralo', pelicula(tVerde, 0.5)],
    ['verde2', 'Verde denso', pelicula(tVerde, 1)],
    ['verde3', 'Verde profundo', pelicula(tVerde, 1.5, 0.6)],
    ['azul1', 'Azul ralo', pelicula(tAzul, 0.42)],
    ['azul2', 'Azul denso', pelicula(tAzul, 1)],
    ['azul3', 'Azul profundo', pelicula(tAzul, 1.4, 0.5)],
    ['ceramica', 'Esmalte branco', (l) => 0.83 + 0.07 * sig(l, 415, 10)],
    ['cinza', 'Cinza neutro', () => 0.36],
    ['preto', 'Preto', () => 0.04],
    ['ocre', 'Ocre', pelicula(tOcre, 0.8)]
  ].map(([id, nome, f]) => ({ id, nome, r: curva(f) }));

  // Materiais da sala, iluminados pela mesma lâmpada. Não entram na pintura.
  const SALA = {
    parede: curva((l) => 0.205 + 0.02 * sig(l, 560, 60)),
    madeira: curva((l) => 0.10 + 0.30 * sig(l, 585, 38)),
    madeiraEscura: curva((l) => 0.05 + 0.12 * sig(l, 590, 38))
  };

  /*
   * Par metamérico (extra). A segunda tinta é a primeira mais uma diferença D(λ) feita de cinco sinos.
   * Os pesos saem de tests/achar-metameros.mjs: ΣD·D65·(x̄,ȳ,z̄) = 0, então as duas coincidem sob D65.
   */
  const METAMERO = { centros: [430, 480, 535, 590, 650], sigma: 20, pesos: /*PESOS*/[-0.25821, 0.28575, -0.01143, -0.15434, 0.48562]/*FIM*/ };
  const fAmostraA = (l) => 0.30 + 0.07 * sig(l, 570, 40);
  const fAmostraB = (l) => fAmostraA(l) + METAMERO.centros.reduce((s, c, i) => s + METAMERO.pesos[i] * gau(l, c, METAMERO.sigma), 0);
  const AMOSTRAS = [
    { id: 'amostraA', nome: 'Amostra A', r: curva(fAmostraA) },
    { id: 'amostraB', nome: 'Amostra B', r: curva(fAmostraB) }
  ];

  /* ---------- Da luz refletida ao XYZ e à tela ---------- */
  // k normaliza para Y = 100 no difusor perfeito sob a própria luz (convenção da CIE para cores de objeto).
  function normalizar(z) {
    let soma = 0, pico = 0;
    for (let i = 0; i < N; i++) {
      soma += z.s[i] * CIE.y[i];
      if (i >= 40 && i <= 340) pico = Math.max(pico, z.s[i]);
    }
    z.k = 100 / soma;
    z.pico = pico;
  }
  function xyz(r, luz) {
    let X = 0, Y = 0, Z = 0;
    for (let i = 0; i < N; i++) {
      const v = luz.s[i] * (r ? r[i] : 1);
      X += v * CIE.x[i]; Y += v * CIE.y[i]; Z += v * CIE.z[i];
    }
    return [X * luz.k, Y * luz.k, Z * luz.k];
  }
  // IEC 61966-2-1 (sRGB, branco D65), com Y em 0–1.
  const linear = ([X, Y, Z]) => {
    X /= 100; Y /= 100; Z /= 100;
    return [
      3.2406 * X - 1.5372 * Y - 0.4986 * Z,
      -0.9689 * X + 1.8758 * Y + 0.0415 * Z,
      0.0557 * X - 0.2040 * Y + 1.0570 * Z
    ];
  };
  const gama = (v) => v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;

  /*
   * As lâmpadas coloridas saem da gama da tela. Para cada luz calculamos um único fator de dessaturação
   * (rgb' = (1−s)·rgb + s·Y) e uma única exposição (o brilho da lâmpada na sala). Ambos são lineares e iguais para todas as superfícies;
   * não distinguem materiais nem alteram R(λ).
   */
  const todas = [...TINTAS, ...AMOSTRAS].map((t) => t.r).concat(Object.values(SALA));
  function preparar(luz) {
    normalizar(luz);
    let s = 0;
    for (const r of [null, ...todas]) {
      const c = xyz(r, luz), Y = c[1] / 100;
      for (const v of linear(c)) if (v < 0) s = Math.max(s, -v / (Y - v));
    }
    luz.dessaturacao = s;
    const b = linear(xyz(null, luz)).map((v) => (1 - s) * v + s);
    luz.exposicao = luz.brilho / Math.max(...b);
    return luz;
  }
  LUZES.forEach(preparar);

  // Lâmpada afinável: um feixe estreito didático (desvio de 8 nm) em torno de l. O brilho acompanha o das lâmpadas da bancada.
  const BRILHO = [[400, 0.62], [475, 0.66], [530, 0.50], [590, 0.56], [630, 0.62], [700, 0.62]];
  function feixe(l) {
    const i = Math.max(1, BRILHO.findIndex(([x]) => x >= l)), [x0, b0] = BRILHO[i - 1], [x1, b1] = BRILHO[i];
    return preparar({ id: 'afinada', onda: l, nome: `Só ${l} nm`, curto: `de ${l} nm`, nota: 'feixe didático estreito', brilho: b0 + (b1 - b0) * (l - x0) / (x1 - x0), s: curva((x) => gau(x, l, 8)) });
  }
  // cor linear para a tela, 0–1, sem gama
  function corLinear(r, luz) {
    const c = xyz(r, luz), Y = c[1] / 100, s = luz.dessaturacao;
    return linear(c).map((v) => Math.max(0, Math.min(1, ((1 - s) * v + s * Y) * luz.exposicao)));
  }
  const cor8 = (r, luz) => corLinear(r, luz).map((v) => Math.round(255 * gama(v)));
  const css = (r, luz, f = 1) => `rgb(${corLinear(r, luz).map((v) => Math.round(255 * gama(Math.min(1, v * f)))).join(' ')})`;

  /* ---------- Medidas de apoio ---------- */
  const FAIXAS = [
    { id: 'azul', nome: 'azul', de: 400, ate: 500 },
    { id: 'verde', nome: 'verde', de: 500, ate: 600 },
    { id: 'vermelho', nome: 'vermelho', de: 600, ate: 700 }
  ];
  const em = (c, l) => c[Math.round(l) - INI];
  function mediaFaixa(c, f) {
    let s = 0;
    for (let l = f.de; l < f.ate; l++) s += c[l - INI];
    return s / (f.ate - f.de);
  }
  function mistura(pesos) { // Σ w_k·R_k
    const r = new Float64Array(N);
    pesos.forEach((w, k) => { if (w) for (let i = 0; i < N; i++) r[i] += w * TINTAS[k].r[i]; });
    return r;
  }
  // CIELAB relativo ao difusor perfeito sob a mesma luz; usado só para comparar as duas amostras do extra.
  function lab(r, luz) {
    const a = xyz(r, luz), b = xyz(null, luz);
    const f = (t) => t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116;
    const [x, y, z] = a.map((v, i) => f(v / b[i]));
    return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
  }
  const deltaE = (r1, r2, luz) => { const a = lab(r1, luz), b = lab(r2, luz); return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); };
  // Fração da energia incidente (400–700 nm) que a superfície devolve sob esta luz.
  function devolve(r, luz) {
    let a = 0, b = 0;
    for (let i = 400 - INI; i <= 700 - INI; i++) { a += luz.s[i] * r[i]; b += luz.s[i]; }
    return a / b;
  }
  const luzPorId = (id) => LUZES.find((l) => l.id === id);

  raiz.Cor = { INI, N, LUZES, TINTAS, SALA, AMOSTRAS, METAMERO, FAIXAS, gau, xyz, corLinear, cor8, css, gama, em, mediaFaixa, mistura, lab, deltaE, devolve, luzPorId, feixe, preparar };
})(globalThis);
