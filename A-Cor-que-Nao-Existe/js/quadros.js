/*
 * A Galeria Apagada: os quadros. Usam o motor de pintura do ateliê, com as mesmas 14 tintas.
 * Coordenadas em 880 × 1100; na tela entra a versão reduzida à metade, que guarda só as frações de tinta.
 */
(function (raiz) {
  'use strict';
  const { Cor, Pintura, NaturezaMorta } = raiz, { suave, sorteio, T, K } = Pintura, L = 880, A = 1100;
  const VERM = ['vermelho1', 'vermelho2', 'vermelho3'], VERD = ['verde1', 'verde2', 'verde3'], AZUL = ['azul1', 'azul2', 'azul3'], LOUCA = ['ceramica', 'cinza', 'preto'];
  const lanca = (u) => Math.sin(Math.PI * Math.min(0.985, 0.1 + u * 0.89)) ** 1.1, igual = () => 1;

  function tela(semente) { // caderno de passos com atalhos
    const passos = [], r = sorteio(semente), e = (a, b) => a + (b - a) * r();
    const m = (pts, rampa, o = {}) => passos.push(['mancha', { pts, rampa, rug: 12, cob: 0.95, seco: 0.3, borda: 0.14, nuvem: 0.45, grao: 0.22, ...o }]);
    const g = (pts, larg, rampa, o = {}) => passos.push(['gesto', { pts, larg, rampa, cerdas: Math.max(4, larg / 3), seco: 0.4, cob: 0.9, perfil: lanca, ...o }]);
    const chao = (rampa, o = {}) => m([[-60, -60], [L / 2, -70], [L + 60, -60], [L + 70, A / 2], [L + 60, A + 60], [L / 2, A + 70], [-60, A + 60], [-70, A / 2]], rampa, { cob: 1, opaca: true, rug: 4, borda: 0, ...o });
    return { passos, e, m, g, chao };
  }
  const elipse = (x, y, a, b, giro = 0, n = 14) => Array.from({ length: n }, (_, i) => { const t = i / n * 6.2832, u = Math.cos(t) * a, v = Math.sin(t) * b; return [x + u * Math.cos(giro) - v * Math.sin(giro), y + u * Math.sin(giro) + v * Math.cos(giro)]; });

  const ROTEIROS = {
    mar() {
      const { passos, e, m, g, chao } = tela(11);
      chao(['papel', 'azul1'], { tom: (x, y) => 0.75 - 0.75 * suave(60, 470, y) + 0.1 * suave(500, 880, x), nuvem: 0.9 });
      for (let i = 0; i < 7; i++) { const x = e(40, 640), y = e(90, 330); g([[x, y], [x + 120, y - e(6, 22)], [x + e(220, 330), y + 8]], e(26, 60), ['papel'], { seco: 0.6, cob: 0.75, tom: 0 }); }
      m([[-40, 520], [240, 514], [560, 519], [930, 512], [930, 960], [600, 936], [260, 978], [-40, 944]], AZUL, { rug: 5, cob: 1, tom: (x, y) => 0.66 - 0.36 * suave(530, 900, y), nuvem: 0.5 });
      m([[-40, 952], [200, 988], [480, 944], [700, 958], [930, 930], [930, 1150], [-40, 1150]], ['papel', 'ocre'], { rug: 14, cob: 1, tom: (x, y) => 0.75 + 0.25 * suave(950, 1090, y) });
      for (let i = 0; i < 46; i++) { const y = 530 + 400 * (i / 46) ** 1.2, x = e(-60, 780), c = e(70, 260) * (0.5 + i / 46), claro = e(0, 1) < 0.4; g([[x, y], [x + c / 2, y + e(-5, 5)], [x + c, y + e(-3, 3)]], e(5, 9) + i * 0.32, claro ? ['azul1', 'papel'] : AZUL, { tom: claro ? 0.35 : e(0.6, 1), seco: 0.6, cob: 0.8 }); }
      // espuma na beira
      for (let i = 0; i < 9; i++) { const x = i * 108 - 40; g([[x, 958 + Math.sin(i * 1.7) * 14], [x + 60, 946 + Math.sin(i * 2.1) * 12], [x + 130, 960 + Math.sin(i * 1.7 + 1.7) * 14]], e(14, 24), ['ceramica'], { seco: 0.5, tom: 0 }); }
      // barco: reflexo, casco, mastro e velas
      for (let i = 0; i < 15; i++) { const y = 706 + i * 12, w = 180 - i * 8; g([[470 - w / 2 + e(-16, 16), y], [470 + w / 2 + e(-20, 20), y + e(-3, 3)]], e(7, 13), VERM, { tom: e(0.2, 0.7), seco: 0.5, cob: 0.85 }); }
      m([[322, 640], [470, 650], [640, 628], [606, 694], [540, 712], [400, 712], [350, 690]], ['cinza', 'preto'], { rug: 3, cob: 1, tom: (x, y) => 0.4 + 0.6 * suave(650, 700, y), opaca: true });
      g([[468, 652], [470, 400], [474, 150]], 9, ['preto'], { perfil: igual, seco: 0, tom: 1 });
      m([[482, 170], [520, 260], [580, 400], [656, 590], [560, 612], [484, 616], [480, 400]], VERM, { rug: 3, cob: 1, seco: 0.1, tom: (x, y) => 0.5 + 0.3 * suave(560, 480, x) - 0.2 * suave(300, 560, y) });
      m([[456, 220], [452, 420], [456, 600], [380, 606], [312, 596], [380, 440]], VERM, { rug: 3, cob: 1, seco: 0.1, tom: (x) => 0.18 + 0.3 * suave(340, 456, x) });
      for (const k of [300, 400, 500]) g([[486, k], [530, k + 22], [480 + (k - 150) * 0.36, k + 10]], 6, ['vermelho3'], { tom: 1, seco: 0.4, cob: 0.6 });
      g([[330, 650], [470, 662], [630, 638]], 8, ['ceramica'], { perfil: igual, tom: 0, seco: 0.15 });
      return passos;
    },
    colinas() {
      const { passos, e, m, g, chao } = tela(23);
      chao(['papel', 'azul1', 'azul2'], { tom: (x, y) => 0.62 - 0.5 * suave(0, 520, y), nuvem: 0.6 });
      for (const [x, y, a, b] of [[210, 190, 170, 54], [330, 220, 150, 46], [660, 320, 180, 44], [760, 296, 110, 40]]) m(elipse(x, y, a, b), ['papel', 'cinza'], { rug: 20, cob: 0.92, seco: 0.5, tom: (X, Y) => 0.02 + 0.25 * suave(y, y + b, Y), nuvem: 0.2 });
      m([[-40, 560], [150, 470], [330, 520], [520, 440], [720, 500], [930, 430], [930, 800], [-40, 800]], ['azul1', 'verde2'], { rug: 7, cob: 1, tom: (x, y) => 0.25 + 0.4 * suave(480, 760, y) });
      m([[-40, 640], [210, 570], [460, 640], [720, 590], [930, 650], [930, 960], [-40, 960]], VERD, { rug: 7, cob: 1, tom: (x, y) => 0.16 + 0.45 * suave(600, 860, y) });
      m([[-40, 800], [260, 720], [560, 742], [930, 830], [930, 1160], [-40, 1160]], ['papel', 'ocre'], { rug: 9, cob: 1, tom: (x, y) => 0.72 + 0.28 * suave(760, 1000, y) });
      m([[-40, 1010], [200, 950], [420, 990], [600, 1060], [640, 1160], [-40, 1160]], VERD, { rug: 12, cob: 1, tom: 0.62 });
      // sulcos do campo
      for (let i = 0; i < 17; i++) { const x = -60 + i * 62; g([[430 + (x - 430) * 0.42, 752], [430 + (x - 430) * 0.8, 880], [430 + (x - 430) * 1.5, 1100]], 9 + Math.abs(i - 8) * 0.8, ['ocre', 'cinza'], { tom: e(0.35, 0.75), seco: 0.55, cob: 0.7 }); }
      for (let i = 0; i < 60; i++) { const x = e(-20, 620), y = 1100 - e(0, 130) * (1 - x / 900); g([[x, y], [x + e(-12, 12), y - e(26, 62)]], e(5, 9), VERD, { tom: e(0.3, 1), seco: 0.2 }); if (i % 4 === 0) m(elipse(x, y - 64, 9, 8, 0, 8), VERM, { rug: 2, tom: e(0.2, 0.7), cob: 1 }); }
      for (let i = 0; i < 22; i++) { const x = e(-40, 860), y = e(640, 720); g([[x, y], [x + 40, y - 10], [x + e(70, 130), y + 4]], e(10, 22), VERD, { tom: e(0.2, 0.9), seco: 0.6, cob: 0.7 }); }
      // casa
      m([[560, 640], [700, 628], [704, 764], [562, 770]], LOUCA, { rug: 1.5, cob: 1, opaca: true, borda: 0, tom: 0.03, nuvem: 0.06 });
      m([[700, 628], [770, 648], [770, 754], [704, 764]], LOUCA, { rug: 1.5, cob: 1, opaca: true, borda: 0, tom: 0.34, nuvem: 0.1 });
      m([[538, 646], [584, 560], [744, 552], [712, 636]], VERM, { rug: 2, cob: 1, seco: 0.05, tom: 0.5 });
      m([[712, 636], [744, 552], [792, 656]], VERM, { rug: 2, cob: 1, seco: 0.05, tom: 0.85 });
      for (const x of [596, 652]) m([[x, 674], [x + 24, 673], [x + 24, 712], [x, 713]], ['azul3', 'preto'], { rug: 1, cob: 1, opaca: true, tom: 0.7 });
      m([[722, 692], [748, 696], [748, 758], [722, 762]], ['preto'], { rug: 1, cob: 1, opaca: true, tom: 1 });
      // ciprestes
      for (const [x, y, h] of [[498, 772, 300], [452, 784, 236], [822, 780, 330]]) { m([[x, y - h], [x + 24, y - h * 0.6], [x + 34, y - h * 0.22], [x + 14, y], [x - 16, y], [x - 34, y - h * 0.25], [x - 22, y - h * 0.62]], VERD, { rug: 7, cob: 1, tom: (X) => 0.6 + 0.35 * suave(x - 20, x + 26, X) }); for (let i = 0; i < 9; i++) { const k = y - h * (0.12 + i * 0.08); g([[x + e(-14, 14), k], [x + e(-8, 8), k - h * 0.14]], 10, VERD, { tom: e(0.35, 1), seco: 0.5 }); } }
      return passos;
    },
    peixes() {
      const { passos, e, m, g, chao } = tela(37);
      chao(['verde3', 'preto'], { tom: (x, y) => 0.35 + 0.35 * suave(300, 1000, y), nuvem: 0.7 });
      for (let i = 0; i < 20; i++) { const x = e(-30, 900), y = e(40, 1060); g([[x, y], [x + e(60, 130), y + e(-10, 10)]], e(10, 26), ['verde2', 'verde3'], { tom: e(0.2, 0.9), seco: 0.75, cob: 0.55 }); }
      const alga = (x, y, h, v, larg) => { const p = [[x, y], [x + v, y - h * 0.35], [x - v * 0.6, y - h * 0.7], [x + v * 0.5, y - h]], c = Pintura.catmull(p, false, 5); g(p, larg * 0.6, VERD, { tom: 0.7, seco: 0.1 }); for (let k = 8; k < c.length - 4; k += 9) for (const s of [-1, 1]) { const f = 1 - k / c.length * 0.6; g([c[k], [c[k][0] + s * 30 * f, c[k][1] - 18], [c[k][0] + s * 62 * f, c[k][1] - 46 * f]], larg * f, VERD, { tom: e(0.3, 0.85), seco: 0.22, cob: 0.95 }); } };
      alga(110, 1120, 640, 40, 24); alga(770, 1130, 700, -46, 26); alga(230, 1130, 380, 30, 20); alga(640, 1130, 360, 34, 20); alga(800, 400, 330, 26, 16); alga(60, 420, 340, -24, 16);
      const peixe = (x, y, s, giro, R, manchas) => {
        const q = (u, v) => [x + (u * Math.cos(giro) - v * Math.sin(giro)) * s, y + (u * Math.sin(giro) + v * Math.cos(giro)) * s], P = (l) => l.map((p) => q(...p));
        // cauda e barbatanas translúcidas primeiro
        for (const [a, b] of [[-64, 0.1], [-34, 0.3], [0, 0.2], [34, 0.35], [64, 0.1]]) g(P([[-128, 0], [-190, a * 0.6], [-268, a * 1.5]]), 44 * s, R, { tom: b, seco: 0.25, cob: 0.95, perfil: (u) => 0.3 + 0.7 * u });
        g(P([[40, -40], [-10, -92], [-84, -96]]), 46 * s, R, { tom: 0.3, seco: 0.3 }); g(P([[46, 40], [10, 92], [-40, 112]]), 38 * s, R, { tom: 0.3, seco: 0.3 }); g(P([[-60, 34], [-90, 66], [-130, 76]]), 26 * s, R, { tom: 0.3, seco: 0.3 });
        m(P([[158, 4], [128, -30], [70, -56], [0, -62], [-70, -40], [-136, -14], [-140, 12], [-70, 38], [0, 58], [74, 50], [130, 30]]), R, { rug: 3, cob: 1, seco: 0.08, tom: (X, Y) => { const v = -(X - x) * Math.sin(giro) + (Y - y) * Math.cos(giro); return 0.36 + 0.4 * suave(10, -60, v / s); } });
        if (manchas) m(P([[60, -52], [16, -58], [-20, -30], [6, 4], [54, -6]]), LOUCA, { rug: 5, cob: 0.95, tom: 0.03, nuvem: 0.1, borda: 0 });
        for (let i = 0; i < 12; i++) { const u = -90 + i * 15, w = e(-26, 26); g(P([[u, w], [u + 12, w + 8], [u + 2, w + 18]]), 5 * s, [R[2]], { tom: 1, seco: 0.35, cob: 0.5 }); }
        g(P([[96, -38], [82, -4], [98, 36]]), 6 * s, [R[2]], { tom: 1, seco: 0.1, cob: 0.85 });
        m(elipse(...q(122, -10), 11 * s, 11 * s, 0, 9), LOUCA, { rug: 0.6, cob: 1, opaca: true, tom: 0 }); m(elipse(...q(124, -10), 6 * s, 6 * s, 0, 8), ['preto'], { rug: 0.4, cob: 1, opaca: true, tom: 1 });
      };
      peixe(500, 330, 1.35, 0.32, VERM, true); peixe(400, 740, 1.4, Math.PI - 0.28, AZUL, false);
      for (const [x, y, t] of [[700, 190, 13], [728, 150, 9], [712, 110, 6], [190, 590, 12], [166, 548, 8]]) m(elipse(x, y, t, t, 0, 9), ['ceramica'], { rug: 0.8, cob: 0.7, tom: 0 });
      return passos;
    },
    vazio() { // 'cinza' e 'ocre' dão lugar às amostras A e B, iguais sob luz branca
      const { passos, e, m, g, chao } = tela(53), A_ = ['cinza'], B = ['ocre'];
      chao(A_, { tom: 0, nuvem: 0 });
      const b = (pts, o = {}) => m(pts, B, { cob: 1, opaca: true, rug: 3, tom: 0, nuvem: 0, borda: 0, ...o });
      // gaivota em voo: asa de trás, corpo, asa da frente, cauda, cabeça e bico
      b([[470, 560], [520, 470], [600, 360], [700, 262], [826, 206], [770, 300], [690, 400], [620, 500], [560, 590]]);
      b([[248, 560], [300, 528], [380, 530], [480, 556], [590, 604], [690, 660], [640, 676], [540, 676], [420, 660], [316, 614]]);
      b([[470, 590], [420, 470], [330, 350], [220, 262], [84, 226], [150, 310], [220, 400], [290, 490], [370, 580], [430, 620]]);
      b([[640, 636], [770, 666], [790, 700], [736, 704], [760, 734], [690, 720], [610, 676]]);
      b(elipse(264, 566, 48, 38)); b([[222, 558], [160, 584], [168, 596], [226, 588]], { rug: 1 });
      for (const [x, y, dx, dy] of [[826, 206, 46, -22], [790, 260, 56, -10], [84, 226, -46, -10], [122, 280, -54, 4], [160, 336, -50, 14]]) g([[x - dx, y - dy], [x, y], [x + dx, y + dy]], 24, B, { tom: 0, seco: 0.2 });
      g([[288, 548], [280, 552]], 13, A_, { perfil: igual, seco: 0, tom: 0, cob: 1 });
      for (let i = 0; i < 5; i++) g([[500 + i * 46, 470 - i * 46], [540 + i * 46, 480 - i * 50], [590 + i * 44, 430 - i * 46]], 7, A_, { tom: 0, seco: 0.3 });
      for (let i = 0; i < 5; i++) g([[420 - i * 52, 500 - i * 44], [370 - i * 50, 500 - i * 46], [326 - i * 46, 440 - i * 42]], 7, A_, { tom: 0, seco: 0.3 });
      // o mar embaixo
      for (let i = 0; i < 16; i++) { const y = 850 + i * 15, x = e(-40, 620); g([[x, y], [x + e(50, 90), y - 12], [x + e(130, 260), y]], e(8, 18), B, { tom: 0, seco: 0.45 }); }
      return passos;
    },
    lua() {
      const { passos, e, m, g, chao } = tela(61);
      chao(['azul2', 'azul3', 'preto'], { tom: (x, y) => 0.5 + 0.35 * suave(500, 0, y), nuvem: 0.4 });
      m(elipse(560, 330, 206, 200, 0, 20), VERM, { rug: 3, cob: 1, seco: 0.06, tom: (x, y) => 0.22 + 0.42 * suave(480, 740, x) + 0.16 * suave(330, 520, y), nuvem: 0.75 });
      for (const [x, y, a, b] of [[500, 270, 44, 30], [600, 380, 56, 36], [520, 420, 30, 20], [650, 260, 28, 22]]) m(elipse(x, y, a, b, 0.3, 10), VERM, { rug: 7, cob: 0.55, tom: 0.75 });
      for (let i = 0; i < 46; i++) { const x = e(20, 860), y = e(20, 520); if (Math.hypot(x - 560, y - 330) > 230) g([[x, y], [x + 1.5, y + 1]], e(3, 7), ['papel'], { perfil: igual, seco: 0, tom: 0, cob: 0.9 }); }
      m([[-40, 640], [110, 540], [220, 590], [350, 470], [480, 580], [610, 530], [760, 600], [930, 520], [930, 800], [-40, 800]], ['azul3', 'preto'], { rug: 6, cob: 1, tom: 0.75 });
      m([[-40, 760], [300, 748], [600, 756], [930, 744], [930, 1150], [-40, 1150]], ['azul3', 'preto'], { rug: 4, cob: 1, tom: (x, y) => 0.45 + 0.4 * suave(760, 1080, y) });
      for (let i = 0; i < 26; i++) { const y = 772 + i * 11.5, w = 60 + i * 7; g([[560 - w + e(-30, 20), y], [560, y + e(-3, 3)], [560 + w + e(-20, 30), y]], e(6, 12), VERM, { tom: e(0.1, 0.7), seco: 0.5, cob: 0.9 }); }
      const pinheiro = (x, y, h) => { g([[x, y], [x, y - h]], h * 0.05, ['preto'], { perfil: igual, tom: 1, seco: 0 }); for (let i = 0; i < 11; i++) { const k = i / 11, w = h * 0.24 * (1 - k * 0.86); for (const s of [-1, 1]) g([[x, y - h * (0.14 + k * 0.84)], [x + s * w * 0.6, y - h * (0.12 + k * 0.84)], [x + s * w, y - h * (0.06 + k * 0.84)]], h * 0.075, ['verde2', 'verde3', 'preto'], { tom: e(0.45, 0.95), seco: 0.25, cob: 1 }); } };
      m([[-40, 900], [90, 870], [230, 930], [330, 1010], [400, 1160], [-40, 1160]], ['verde3', 'preto'], { rug: 12, cob: 1, tom: 0.7 });
      pinheiro(70, 960, 560); pinheiro(190, 990, 430); pinheiro(290, 1060, 270); pinheiro(838, 850, 250);
      return passos;
    },
    triptico() { // três objetos sobre preto: cada um só aparece com a própria cor
      const { passos, e, m, g, chao } = tela(79);
      chao(['preto'], { tom: 0, nuvem: 0 });
      const y1 = 180, y2 = 548, y3 = 918; // centros das três faixas
      const sombra = (x, y, a) => m(elipse(x, y, a, 16, 0, 12), ['cinza', 'preto'], { rug: 5, cob: 0.5, tom: 0.6 });
      // cerejas
      const cereja = (x, y, r) => { m(elipse(x, y, r, r * 0.95, 0, 16), VERM, { rug: 2, cob: 1, seco: 0.04, tom: (X, Y) => 0.1 + 0.7 * suave(r * 0.1, r * 1.15, Math.hypot(X - x + r * 0.35, Y - y + r * 0.35)) }); g([[x - r * 0.5, y - r * 0.3], [x - r * 0.3, y - r * 0.56]], r * 0.22, ['ceramica'], { tom: 0, seco: 0.1 }); };
      sombra(330, y1 + 128, 150); sombra(600, y1 + 128, 150); cereja(330, y1 + 34, 92); cereja(590, y1 + 44, 84); cereja(462, y1 - 8, 70);
      for (const [x, y] of [[330, y1 - 54], [590, y1 - 34], [462, y1 - 74]]) g([[x, y], [x + (500 - x) * 0.3, y - 40], [510, y1 - 158]], 8, ['vermelho1', 'vermelho2'], { tom: 0.4, seco: 0.1, perfil: igual });
      // ramo de folhas
      const eixo = [[120, y2 + 96], [320, y2 + 34], [560, y2 + 10], [780, y2 - 60]], c = Pintura.catmull(eixo, false, 4); g(eixo, 10, VERD, { tom: 0.3, seco: 0.05 });
      for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const p = c[Math.floor(c.length * (0.1 + i * 0.125))], f = Math.sin(0.5 + i * 0.36), w = 150 * f, dx = w * 0.72, dy = s * w * 0.72; g([p, [p[0] + dx * 0.55, p[1] + dy * 0.62], [p[0] + dx, p[1] + dy]], 54 * f, VERD, { tom: s < 0 ? e(0.0, 0.2) : e(0.2, 0.5), seco: 0.08, cob: 1 }); g([p, [p[0] + dx * 0.5, p[1] + dy * 0.58], [p[0] + dx * 0.86, p[1] + dy * 0.86]], 3.5, ['verde3'], { tom: 1, seco: 0.2 }); }
      // tigela e onda de louça azul
      m([[250, y3 - 70], [440, y3 - 56], [632, y3 - 70], [600, y3 + 30], [530, y3 + 96], [440, y3 + 108], [350, y3 + 96], [282, y3 + 30]], AZUL, { rug: 2, cob: 1, seco: 0.04, tom: (x) => 0.08 + 0.62 * suave(380, 640, x) });
      m(elipse(441, y3 - 70, 192, 30, 0, 18), AZUL, { rug: 1.5, cob: 1, opaca: true, tom: 0.92 });
      for (let i = 0; i < 5; i++) { const x = 306 + i * 62; g([[x, y3 + 20], [x + 24, y3 - 18], [x + 50, y3 + 4], [x + 34, y3 + 24]], 10, ['azul3'], { tom: 1, seco: 0.1 }); }
      g([[300, y3 - 34], [440, y3 - 22], [582, y3 - 34]], 6, ['azul3'], { tom: 1, perfil: igual, seco: 0.1 }); g([[358, y3 + 78], [440, y3 + 88], [520, y3 + 78]], 7, ['azul3'], { tom: 1, perfil: igual, seco: 0.1 });
      m([[392, y3 + 104], [490, y3 + 104], [502, y3 + 128], [380, y3 + 128]], AZUL, { rug: 1.5, cob: 1, tom: 0.5 }); sombra(441, y3 + 140, 190);
      return passos;
    }
  };
  const FAIXAS = { triptico: [[0, 178], [188, 360], [370, 550]] }; // linhas de cada parte, na versão reduzida

  /* Guarda, por pixel, só as tintas presentes. Continua sendo Σ w_k · C_k(luz): nada aqui escreve nas frações. */
  function compactar(q, faixas, amostras) {
    let n = 0; for (const v of q.w) if (v) n++;
    const fim = new Uint32Array(q.L * q.A + 1), ks = new Uint8Array(n), vs = new Uint16Array(n);
    for (let p = 0, o = 0, j = 0; p < q.L * q.A; p++) { for (let k = 0; k < K; k++, o++) if (q.w[o]) { ks[j] = k * 3; vs[j++] = q.w[o]; } fim[p + 1] = j; }
    const img = new ImageData(q.L, q.A), d = img.data, e = q.relevo, tintas = Cor.TINTAS.map((t) => t.r), G = new Uint8ClampedArray(4400); for (let i = 0; i < 4400; i++) G[i] = Math.round(255 * Cor.gama(Math.min(1, i / 4096)));
    if (amostras) { tintas[T.cinza] = Cor.AMOSTRAS[0].r; tintas[T.ocre] = Cor.AMOSTRAS[1].r; }
    for (const [a, b] of faixas) d.fill(255, a * q.L * 4, b * q.L * 4);
    /* uma luz por faixa; null deixa só a penumbra da sala */
    function acender(luzes, g) {
      faixas.forEach(([y0, y1], z) => {
        const luz = luzes[z], C = new Float32Array(K * 3); if (luz) tintas.forEach((r, k) => C.set(Cor.corLinear(r, luz), k * 3));
        for (let k = 0; k < K; k++) { const r = tintas[k], s = 0.0035 + 0.006 * Cor.mediaFaixa(r, Cor.FAIXAS[1]); C[k * 3] += s; C[k * 3 + 1] += s; C[k * 3 + 2] += s; }
        for (let p = y0 * q.L, i = p * 4; p < y1 * q.L; p++, i += 4) {
          let R = 0, V = 0, B = 0; for (let j = fim[p]; j < fim[p + 1]; j++) { const v = vs[j], c = ks[j]; R += v * C[c]; V += v * C[c + 1]; B += v * C[c + 2]; }
          const x = e[p] / 16; d[i] = G[Math.min(4399, R * x | 0)]; d[i + 1] = G[Math.min(4399, V * x | 0)]; d[i + 2] = G[Math.min(4399, B * x | 0)];
        }
      });
      g.putImageData(img, 0, 0);
    }
    return { L: q.L, A: q.A, faixas, acender };
  }

  const prontos = new Map();
  /* Pinta aos poucos, sem travar a página. */
  function pintar(id) {
    if (!prontos.has(id)) prontos.set(id, new Promise((ok) => {
      setTimeout(() => {
        const papoula = id === 'papoula', q = new Pintura.Quadro(papoula ? NaturezaMorta.L : L, papoula ? NaturezaMorta.A : A, papoula ? undefined : id.length * 7 + id.charCodeAt(0)), ps = papoula ? NaturezaMorta.roteiro().map((p) => [p.tipo, p.o]) : ROTEIROS[id](); let i = 0;
        const passo = () => { const t = performance.now(); while (i < ps.length && performance.now() - t < 14) { const [tipo, o] = ps[i++]; q.depositar(q[tipo](o), 0, 1); } if (i < ps.length) return setTimeout(passo, 0); const r = q.reduzir(); ok(compactar(r, FAIXAS[id] || [[0, r.A]], id === 'vazio')); };
        passo();
      }, 30);
    }));
    return prontos.get(id);
  }
  raiz.Quadros = { pintar, ROTEIROS };
})(globalThis);
