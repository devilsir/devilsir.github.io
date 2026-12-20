/*
 * A Cor que Não Existe: a natureza-morta
 * Roteiro da pintura em três fases: 1 mancha, 2 gesto, 3 detalhe. Coordenadas em 960 × 1200.
 */
(function (raiz) {
  'use strict';
  const { suave, sorteio } = raiz.Pintura;
  const L = 960, A = 1200;
  const REGIOES = { papoula: 1, folha: 2, tecido: 3, ceramica: 4 };
  const VERM = ['vermelho1', 'vermelho2', 'vermelho3'], VERD = ['verde1', 'verde2', 'verde3'], AZUL = ['azul1', 'azul2', 'azul3'];
  const SOMBRA = ['papel', 'cinza', 'preto'], LOUCA = ['ceramica', 'cinza', 'preto'];

  function roteiro() {
    const r = sorteio(41), passos = [];
    const entre = (a, b) => a + (b - a) * r();
    const por = (fase, tipo, dur, o) => passos.push({ fase, tipo, dur, o });
    const { papoula, folha, tecido, ceramica } = REGIOES;

    /* ===== 1. MANCHA ===== */
    // fundo: cinza diluído, mais denso atrás do jarro, para o branco aparecer sem contorno
    por(1, 'mancha', 9, {
      pts: [[120, 330], [250, 236], [420, 150], [600, 190], [760, 168], [846, 300], [826, 500], [872, 690], [862, 940], [560, 970], [300, 960], [96, 930], [132, 760], [92, 560]],
      rampa: SOMBRA, cob: 0.9, rug: 30, seco: 0.7, borda: 0.10, nuvem: 0.34, grao: 0.4, de: [480, 760],
      tom: (x, y) => 0.10 + 0.30 * suave(430, 70, Math.hypot((x - 452) * 0.9, (y - 800) * 0.72)) + 0.12 * suave(260, 60, Math.hypot(x - 800, y - 800)) - 0.09 * suave(430, 200, y)
    });
    por(1, 'mancha', 4, {
      pts: [[110, 700], [250, 640], [430, 690], [520, 800], [470, 930], [280, 950], [100, 925]],
      rampa: ['papel', 'ocre'], cob: 0.24, rug: 44, seco: 0.6, borda: 0.12, tom: 0.75, de: [480, 860], camadas: 7, larguraBorda: 16
    });
    // pano: entra pela direita, passa sob o jarro e escorre para fora da folha
    por(1, 'mancha', 8, {
      pts: [[40, 1034], [96, 962], [222, 936], [392, 900], [560, 896], [742, 870], [908, 872], [950, 896], [944, 930], [884, 1010], [806, 1066], [748, 1120], [726, 1180], [716, 1240], [400, 1250], [70, 1240], [44, 1150]],
      rampa: AZUL, cob: 0.97, rug: 15, seco: 0.5, borda: 0.14, nuvem: 0.6, grao: 0.24, regiao: tecido, de: [900, 930], camadas: 5,
      tom: (x, y) => 0.40 + 0.22 * suave(1010, 1190, y) + 0.16 * suave(300, 560, x) * suave(930, 1000, y) - 0.14 * suave(950, 900, y)
    });
    // segunda camada, transparente: onde as manchas se cruzam, o azul fecha
    por(1, 'mancha', 3, { pts: [[300, 1010], [470, 984], [610, 1030], [700, 1090], [660, 1230], [420, 1236], [330, 1130]], modo: 'velar', cob: 0.42, rug: 22, seco: 0.35, grao: 0.3, de: [560, 1010] });
    por(1, 'mancha', 2, { pts: [[60, 1060], [180, 1020], [270, 1060], [250, 1170], [140, 1230], [60, 1200]], modo: 'velar', cob: 0.34, rug: 20, seco: 0.35, grao: 0.3, de: [60, 1060] });
    // jarro
    por(1, 'mancha', 5, {
      pts: [[552, 664], [604, 652], [664, 660], [660, 708], [684, 752], [738, 812], [760, 890], [742, 966], [690, 1012], [606, 1024], [530, 1006], [480, 950], [464, 872], [488, 796], [536, 744], [556, 706]],
      rampa: LOUCA, cob: 1, opaca: true, rug: 2.2, borda: 0, nuvem: 0.05, grao: 0.06, regiao: ceramica, de: [520, 840], camadas: 2,
      tom: (x, y) => 0.015 + 0.24 * suave(610, 770, x + (y - 850) * 0.12) + 0.12 * suave(950, 1025, y)
    });
    // pétalas: das de trás para a da frente
    const C = [388, 372], ACH = 0.84;
    const petala = (ang, comp, aber, tom, dur) => {
      const pts = [[C[0] - Math.cos(ang) * 16, C[1] - Math.sin(ang) * 14]], n = 17, f1 = r() * 6, f2 = r() * 6;
      for (let i = 0; i < n; i++) {
        const t = i / (n - 1) * 2 - 1, b = ang + t * aber;
        const d = comp * (1 - 0.40 * Math.abs(t) ** 3.2) * (1 + 0.035 * Math.sin(t * 5 + f1) + 0.028 * Math.sin(t * 11 + f2));
        pts.push([C[0] + Math.cos(b) * d, C[1] + Math.sin(b) * d * ACH]);
      }
      por(1, 'mancha', dur, {
        pts, rampa: VERM, cob: 0.97, rug: 5, seco: 0.22, borda: 0.12, nuvem: 0.44, grao: 0.2, regiao: papoula, de: C,
        tom: (x, y) => { const d = Math.hypot(x - C[0], (y - C[1]) / ACH) / comp; return tom + 0.26 * suave(0.5, 0.08, d) - 0.2 * suave(0.6, 0.98, d); }
      });
      return { ang, comp, aber, tom };
    };
    const sombraPetala = (pts, larg) => por(1, 'gesto', 0.5, { pts, larg, modo: 'velar', seco: 0.15, cob: 0.6, cerdas: 6, perfil: (u) => Math.sin(Math.PI * Math.min(0.98, Math.max(0.02, u))) });
    const petalas = [petala(-2.02, 214, 0.92, 0.72, 3.4), petala(-0.66, 206, 0.90, 0.80, 3.4)];
    sombraPetala([[222, 330], [290, 300], [350, 318], [384, 356]], 46);
    petalas.push(petala(2.86, 204, 0.80, 0.66, 3.2));
    sombraPetala([[400, 366], [470, 336], [540, 340], [580, 372]], 46);
    petalas.push(petala(0.30, 198, 0.74, 0.62, 3));
    sombraPetala([[272, 440], [320, 396], [390, 378], [462, 398], [506, 440]], 58);
    petalas.push(petala(1.50, 186, 1.02, 0.56, 3.4));

    /* ===== 2. GESTO ===== */
    // pinceladas largas e secas na borda do fundo
    const fundo = (pts, larg, tom) => por(2, 'gesto', 0.9, { pts, larg, tom, rampa: SOMBRA, seco: 0.9, cob: 0.34, borda: 0, cerdas: larg / 4, perfil: () => 1 });
    fundo([[84, 640], [230, 612], [420, 632]], 84, 0.3);
    fundo([[110, 812], [280, 790], [452, 812]], 96, 0.4);

    // dobras do pano: sombra transparente primeiro, depois o gesto carregado
    const abre = (u) => suave(0, 0.45, u) * (0.3 + 0.7 * suave(1.05, 0.55, u));
    const sombraDobra = (pts, larg, cob = 0.6) => por(2, 'gesto', 0.8, { pts, larg, modo: 'velar', cob, seco: 0.25, cerdas: larg / 5, perfil: abre });
    const dobra = (pts, larg, tom, seco = 0.45, dur = 0.9, cob = 0.85) => por(2, 'gesto', dur, { pts, larg, tom, seco, rampa: AZUL, cob, cerdas: Math.max(5, larg / 2.8), borda: 0.05, regiao: tecido, perfil: abre });
    sombraDobra([[500, 986], [380, 976], [230, 1000], [70, 1080]], 70);
    sombraDobra([[520, 1030], [430, 1050], [360, 1120], [330, 1216]], 76);
    sombraDobra([[590, 1046], [560, 1100], [540, 1150], [520, 1216]], 60);
    sombraDobra([[720, 1030], [800, 1030], [880, 990], [940, 910]], 56);
    dobra([[500, 996], [390, 988], [250, 1010], [92, 1086]], 34, 0.86, 0.5, 1.2);
    dobra([[510, 1034], [430, 1060], [372, 1130], [346, 1216]], 36, 0.92, 0.42, 1);
    dobra([[584, 1050], [562, 1100], [546, 1150], [530, 1216]], 26, 0.96, 0.42, 0.9);
    dobra([[660, 1050], [672, 1100], [676, 1150], [672, 1216]], 22, 0.82, 0.5, 0.8);
    dobra([[236, 1100], [204, 1140], [186, 1180], [178, 1216]], 24, 0.84, 0.5, 0.8);
    dobra([[730, 1034], [800, 1036], [870, 1000], [926, 930]], 28, 0.9, 0.5, 1);
    // cristas claras: azul ralo, quase seco
    const crista = (pts, larg) => por(2, 'gesto', 0.8, { pts, larg, rampa: ['azul1', 'papel'], tom: 0.26, seco: 0.72, cob: 0.8, cerdas: larg / 2.4, borda: 0, perfil: abre, regiao: tecido });
    crista([[476, 946], [350, 938], [220, 960], [72, 1036]], 34);
    crista([[470, 1022], [390, 1032], [300, 1100], [274, 1216]], 34);
    crista([[548, 1060], [490, 1100], [450, 1150], [436, 1216]], 28);
    crista([[622, 1056], [614, 1100], [608, 1150], [604, 1216]], 22);
    crista([[772, 930], [850, 924], [936, 890]], 26);

    // sombra projetada do jarro
    por(2, 'mancha', 1.8, { pts: [[540, 1010], [660, 1000], [756, 962], [858, 962], [908, 984], [850, 1014], [730, 1042], [600, 1046]], modo: 'velar', cob: 0.95, rug: 7, seco: 0.15, grao: 0.2, de: [600, 1020] });

    // volume do jarro: uma mancha de sombra e dois gestos
    por(2, 'mancha', 1.6, {
      pts: [[664, 742], [722, 800], [752, 886], [736, 962], [684, 1006], [600, 1018], [560, 1004], [640, 978], [684, 920], [692, 850], [676, 790]],
      rampa: LOUCA, cob: 0.62, rug: 7, seco: 0.12, grao: 0.3, borda: 0.16, nuvem: 0.3, tom: 0.42, regiao: ceramica, de: [664, 742]
    });
    const louca = (pts, larg, tom, seco, cob, dur = 0.9) => por(2, 'gesto', dur, { pts, larg, tom, seco, rampa: LOUCA, cob, borda: 0, cerdas: Math.max(4, larg / 4), regiao: ceramica });
    louca([[640, 740], [664, 810], [664, 890], [628, 966]], 50, 0.2, 0.78, 0.4);
    louca([[492, 944], [540, 990], [606, 1006], [680, 990]], 26, 0.3, 0.6, 0.42);
    louca([[556, 716], [606, 730], [660, 714]], 20, 0.3, 0.5, 0.45, 0.7);
    // alça
    por(2, 'gesto', 1.5, { pts: [[656, 700], [722, 676], [786, 708], [796, 778], [740, 838]], larg: 27, perfil: () => 1, rampa: LOUCA, tom: (x, y, u, S) => 0.05 + 0.34 * suave(-0.3, 0.9, S), seco: 0, cob: 1, cerdas: 5, regiao: ceramica });
    // boca
    por(2, 'mancha', 0.9, { pts: [[554, 664], [600, 653], [662, 662], [642, 678], [590, 682]], rampa: LOUCA, cob: 0.95, opaca: true, rug: 2, tom: 0.64, borda: 0.2, de: [560, 664] });

    // hastes
    const fina = (u) => 0.75 + 0.25 * Math.cos(u * 5);
    por(2, 'gesto', 2, { pts: [[606, 690], [592, 600], [556, 534], [522, 498], [496, 476]], larg: 13, perfil: fina, rampa: VERD, tom: (x, y, u, S) => 0.56 + 0.4 * S, seco: 0.08, cerdas: 4, regiao: folha });
    por(2, 'gesto', 2, { pts: [[630, 686], [676, 560], [722, 440], [742, 350], [722, 300], [688, 304]], larg: 8, perfil: fina, rampa: VERD, tom: 0.66, seco: 0.12, cerdas: 3, regiao: folha });
    // botão pendente
    por(2, 'mancha', 1.4, { pts: [[690, 298], [714, 330], [710, 378], [684, 404], [656, 382], [654, 334]], rampa: VERD, cob: 0.97, rug: 3, seco: 0.15, borda: 0.3, tom: (x) => 0.26 + 0.6 * suave(664, 716, x), regiao: folha, de: [690, 300] });
    por(2, 'gesto', 0.8, { pts: [[672, 398], [681, 372], [684, 334]], larg: 11, rampa: VERM, tom: 0.5, seco: 0.1, cerdas: 3, regiao: papoula });

    // folhas: cada recorte é uma pincelada que abre e termina em ponta
    const lanca = (u) => Math.sin(Math.PI * Math.min(0.985, 0.16 + u * 0.83)) ** 1.25;
    const folhagem = (eixo, n, comp, larg, tom) => {
      const c = raiz.Pintura.catmull(eixo, false, 4);
      por(2, 'gesto', 1, { pts: eixo, larg: larg * 1.15, perfil: lanca, rampa: VERD, tom, seco: 0.22, cerdas: 6, regiao: folha });
      for (let i = 1; i <= n; i++) {
        const f = i / n, k = Math.floor(c.length * (0.06 + 0.84 * f)) - 1, p = c[k], q = c[Math.min(c.length - 1, k + 5)], an = Math.atan2(q[1] - p[1], q[0] - p[0]);
        const env = 0.45 + 0.75 * Math.sin(Math.PI * (0.12 + 0.72 * f));
        for (const s of [-1, 1]) {
          const b = an + s * (0.95 - 0.45 * f) + entre(-0.1, 0.1), d = comp * env * entre(0.85, 1.15), t = tom + (s < 0 ? -0.16 : 0.16) + entre(-0.1, 0.1);
          const pt = (g, e) => [p[0] + Math.cos(b + s * e) * d * g, p[1] + Math.sin(b + s * e) * d * g];
          por(2, 'gesto', 0.34, { pts: [p, pt(0.5, 0.08), pt(1, -0.22)], larg: larg * (0.7 + 0.5 * env), perfil: lanca, rampa: VERD, tom: t, seco: 0.3, cob: 0.95, cerdas: 5, regiao: folha });
          if (i % 2) por(2, 'gesto', 0.2, { pts: [pt(0.35, 0.05), pt(0.55, 0.3 ), pt(0.72, 0.42)], larg: larg * 0.6, perfil: lanca, rampa: VERD, tom: t + 0.12, seco: 0.3, cob: 0.95, cerdas: 4, regiao: folha });
        }
      }
    };
    folhagem([[592, 672], [520, 634], [430, 634], [330, 706]], 6, 74, 22, 0.52);
    folhagem([[634, 670], [712, 634], [790, 628], [872, 676]], 6, 64, 20, 0.64);
    folhagem([[600, 664], [566, 600], [516, 556]], 4, 44, 16, 0.78);

    // gestos das pétalas: do centro para fora
    petalas.forEach((p, j) => {
      const q = [5, 5, 5, 4, 7][j], em = (b, f, g, d) => [C[0] + Math.cos(b + g) * d * f, C[1] + Math.sin(b + g) * d * f * ACH];
      for (let i = 0; i < q; i++) {
        const b = p.ang + ((i + 0.5) / q * 2 - 1) * p.aber * 0.8 + entre(-0.06, 0.06), d = p.comp * entre(0.74, 0.9), g = entre(-0.12, 0.12);
        por(2, 'gesto', 0.5, { pts: [em(b, 0.16, 0, d), em(b, 0.5, g, d), em(b, 0.8, g * 0.6, d), em(b, 1, 0, d)], larg: entre(26, 46), rampa: VERM, tom: p.tom + entre(-0.02, 0.3), seco: entre(0.42, 0.7), cob: 0.66, cerdas: entre(8, 14), regiao: papoula });
      }
      // borda enrugada, quase seca
      const arco = (t, f) => [C[0] + Math.cos(p.ang + t * p.aber) * p.comp * f, C[1] + Math.sin(p.ang + t * p.aber) * p.comp * f * ACH];
      por(2, 'gesto', 0.6, { pts: [arco(-0.62, 0.80), arco(-0.2, 0.93), arco(0.2, 0.92), arco(0.6, 0.82)], larg: 22, rampa: ['vermelho1', 'vermelho2'], tom: 0.22, seco: 0.66, cob: 0.7, cerdas: 8, regiao: papoula });
    });

    /* ===== 3. DETALHE ===== */
    const traco = (pts, larg, rampa, tom, regiao, dur = 0.22, seco = 0.3, cob = 0.9, perfil) => por(3, 'gesto', dur, { pts, larg, rampa, tom, regiao, seco, cob, cerdas: 3, perfil });
    // pétala caída, com a própria sombra
    por(3, 'mancha', 0.6, { pts: [[190, 1056], [250, 1062], [318, 1058], [350, 1030], [336, 1076], [262, 1088]], modo: 'velar', cob: 0.95, rug: 4, seco: 0.1, de: [196, 1058] });
    por(3, 'mancha', 1, {
      pts: [[176, 1046], [196, 1030], [232, 996], [282, 978], [330, 990], [346, 1020], [326, 1052], [282, 1066], [232, 1058], [196, 1056]],
      rampa: VERM, cob: 0.98, rug: 4, seco: 0.15, borda: 0.2, nuvem: 0.5, tom: (x) => 0.36 + 0.3 * suave(300, 190, x), regiao: papoula, de: [184, 1040]
    });
    for (const g of [-14, 2, 16]) traco([[194, 1040], [240, 1030 + g * 0.5], [300, 1028 + g]], 4, VERM, 0.85, papoula, 0.2, 0.45, 0.6);
    // nervuras
    traco([[588, 670], [520, 634], [430, 634], [346, 694]], 3.6, ['papel', 'verde1'], 0.55, folha, 0.5, 0.4);
    traco([[640, 668], [712, 634], [790, 628], [858, 668]], 3.6, ['papel', 'verde1'], 0.6, folha, 0.5, 0.4);
    // veios das pétalas
    petalas.forEach((p) => {
      for (let i = 0; i < 5; i++) {
        const b = p.ang + (i / 4 * 2 - 1) * p.aber * 0.66 + entre(-0.08, 0.08), d = p.comp * entre(0.5, 0.8), g = entre(-0.09, 0.09);
        traco([[C[0] + Math.cos(b) * 34, C[1] + Math.sin(b) * 28], [C[0] + Math.cos(b + g) * d * 0.6, C[1] + Math.sin(b + g) * d * 0.6 * ACH], [C[0] + Math.cos(b) * d, C[1] + Math.sin(b) * d * ACH]], entre(2, 3.4), ['vermelho3'], 1, papoula, 0.14, 0.5, 0.5);
      }
    });
    // manchas escuras na base das pétalas
    [-2.0, -0.7, 2.86, 0.32, 1.5].forEach((b) => {
      const e = (f, g) => [C[0] + Math.cos(b + g) * f, C[1] + Math.sin(b + g) * f * ACH];
      por(3, 'mancha', 0.4, { pts: [e(14, -0.75), e(56, -0.64), e(84, -0.3), e(74, 0.05), e(88, 0.32), e(52, 0.62), e(14, 0.75)], rampa: ['vermelho3', 'preto'], tom: 0.72, cob: 0.92, rug: 9, seco: 0.5, borda: 0.2, de: C });
    });
    // estames e cápsula
    for (let i = 0; i < 64; i++) {
      const b = i / 64 * 6.283 + entre(-0.09, 0.09), d = entre(40, 88), f = [C[0] + Math.cos(b) * d, C[1] + Math.sin(b) * d * ACH];
      if (i % 2) traco([[C[0] + Math.cos(b) * 16, C[1] + Math.sin(b) * 13], f], 1.6, ['cinza', 'preto'], 0.85, 0, 0.04, 0.1, 0.7, () => 1);
      const e = entre(0, 6.28), m = entre(3, 5);
      traco([f, [f[0] + Math.cos(e) * m, f[1] + Math.sin(e) * m]], entre(5, 8), i % 9 ? ['preto'] : ['ocre'], 1, 0, 0.03, 0, 0.95, (u) => Math.sin(Math.PI * Math.min(0.9, Math.max(0.1, u))) ** 0.5);
    }
    por(3, 'mancha', 0.7, { pts: [[368, 362], [388, 352], [410, 362], [412, 382], [390, 394], [368, 384]], rampa: VERD, tom: (x) => 0.12 + 0.6 * suave(372, 410, x), cob: 0.97, rug: 2, seco: 0.05, borda: 0.3, de: C });
    for (let i = 0; i < 7; i++) { const b = i / 7 * 6.283; traco([[390, 371], [390 + Math.cos(b) * 16, 371 + Math.sin(b) * 12]], 2.2, ['verde3', 'preto'], 0.6, 0, 0.05, 0.1, 0.8, () => 1); }
    // pelos do botão e da haste
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, x = 683 + Math.cos(a) * 28, y = 350 + Math.sin(a) * 50; traco([[x, y], [x + Math.cos(a) * entre(5, 10), y + Math.sin(a) * entre(4, 8) + 3]], 1.4, ['verde3'], 1, 0, 0.04, 0.05, 0.75, () => 1); }
    // brilho do esmalte e contornos perdidos
    por(3, 'gesto', 0.5, { pts: [[520, 806], [498, 862], [508, 926]], larg: 15, rampa: ['ceramica'], tom: 0, seco: 0.3, cob: 0.95, cerdas: 4, regiao: ceramica });
    traco([[724, 696], [772, 722], [778, 776], [744, 818]], 4, SOMBRA, 0.66, 0, 0.5, 0.45, 0.75);
    traco([[700, 766], [746, 826], [762, 896], [740, 968], [688, 1014]], 4, SOMBRA, 0.74, 0, 0.5, 0.45, 0.75);
    traco([[486, 956], [530, 1008], [606, 1026], [690, 1014]], 8, ['azul3', 'preto'], 0.5, 0, 0.5, 0.3, 0.9);
    traco([[552, 668], [596, 684], [642, 682], [664, 666]], 6, LOUCA, 0.03, ceramica, 0.4, 0.1, 0.97, () => 1);
    // respingos
    for (let i = 0; i < 24; i++) {
      const v = r() < 0.6, x = v ? entre(130, 640) : entre(90, 900), y = v ? entre(110, 560) : entre(1090, 1180), t = entre(2, 6);
      traco([[x, y], [x + 1.4, y + 1]], t, v ? ['vermelho1', 'vermelho2'] : ['azul1', 'azul2'], entre(0.3, 0.9), 0, 0.03, 0, 0.8, () => 1);
    }
    return passos;
  }

  raiz.NaturezaMorta = { L, A, REGIOES, roteiro };
})(globalThis);
