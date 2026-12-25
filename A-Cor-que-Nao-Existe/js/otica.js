/*
 * A Sala dos Prismas: óptica em duas dimensões, sem desenho.
 *
 * - Índice de refração: equação de Sellmeier com os coeficientes publicados pela SCHOTT (N-BK7 e N-SF10).
 * - Mudança de direção: lei de Snell. Parte refletida: equações de Fresnel. A luz entra sem polarização, mas cada face
 *   reflete mais uma polarização (s) do que a outra (p). Todas as faces têm o mesmo plano de incidência, o da mesa,
 *   então as duas são levadas separadas até o fim: tirar a média a cada face apagaria luz demais.
 * - Líquido colorido: Beer-Lambert, T = 10^(−A). As curvas dos corantes são didáticas.
 * - Doppler: fórmula relativística.
 *
 * Todas as faces são planas, então cada faixa de um feixe paralelo continua paralela. Por isso a luz é traçada em
 * fitas: duas bordas que caminham juntas e se dividem quando encontram faces diferentes.
 */
(function (raiz) {
  'use strict';
  const { Cor, DadosCIE } = raiz;

  const VIDROS = {
    crown: { nome: 'Crown (N-BK7)', b: [1.03961212, 0.231792344, 1.01046945], c: [0.00600069867, 0.0200179144, 103.560653] },
    flint: { nome: 'Flint denso (N-SF10)', b: [1.62153902, 0.256287842, 1.64447552], c: [0.0122241457, 0.0595736775, 147.468793] }
  };
  function indice(material, l) { // l em nm
    if (material === 'liquido') return 1.33;
    if (material === 'vazio') return 1;
    const { b, c } = VIDROS[material], q = (l / 1000) ** 2;
    return Math.sqrt(1 + b.reduce((s, v, i) => s + v * q / (q - c[i]), 0));
  }
  // índice de grupo: é ele que diz a velocidade de um pulso dentro do vidro
  const indiceGrupo = (m, l) => m === 'liquido' ? 1.34 : m === 'vazio' ? 1 : indice(m, l) - l * (indice(m, l + 1) - indice(m, l - 1)) / 2;

  /* d aponta no sentido da luz; n é a normal que encara a luz (d·n < 0). */
  function refratar(dx, dy, nx, ny, n1, n2) {
    const cos1 = -(dx * nx + dy * ny), r = n1 / n2, s2 = r * r * (1 - cos1 * cos1);
    const reflexo = [dx + 2 * cos1 * nx, dy + 2 * cos1 * ny];
    if (s2 >= 1) return { R: 1, Rs: 1, Rp: 1, reflexo, passa: null, cos1 };
    const cos2 = Math.sqrt(1 - s2);
    const rs = (n1 * cos1 - n2 * cos2) / (n1 * cos1 + n2 * cos2), rp = (n1 * cos2 - n2 * cos1) / (n1 * cos2 + n2 * cos1);
    return { R: (rs * rs + rp * rp) / 2, Rs: rs * rs, Rp: rp * rp, reflexo, passa: [r * dx + (r * cos1 - cos2) * nx, r * dy + (r * cos1 - cos2) * ny], cos1, cos2 };
  }

  const CORANTES = {
    magenta: { nome: 'Magenta', pico: 540, largura: 36 },
    amarelo: { nome: 'Amarelo', pico: 440, largura: 36 },
    ciano: { nome: 'Ciano', pico: 640, largura: 46 }
  };
  const absorbancia = (corante, c, l) => c * Math.exp(-0.5 * ((l - CORANTES[corante].pico) / CORANTES[corante].largura) ** 2);
  const transmitancia = (A) => 10 ** -A;
  const doppler = (l, beta) => l * Math.sqrt((1 + beta) / (1 - beta)); // beta > 0: a fonte se afasta
  const velocidadePara = (de, para) => { const q = (para / de) ** 2; return (q - 1) / (q + 1); };

  /* Cor de cada faixa na tela. O que falta à gama entra igual nos três canais, então a soma de todas continua branca. */
  /* `aberto`: mais faixas onde o vidro separa mais (violeta), para um leque largo não virar um pente de riscos. */
  function faixas(n = 84, luz = DadosCIE.d65, aberto = false) {
    const r = [], total = [0, 0, 0], u0 = 416 ** -3, u1 = 700 ** -3, onda = (i) => aberto ? (u0 + (u1 - u0) * i / n) ** (-1 / 3) : 400 + i * 300 / n;
    for (let i = 0; i < n; i++) {
      const l = onda(i + 0.5), j = Math.round(l) - DadosCIE.inicio, s = luz[j] * (onda(i + 1) - onda(i));
      const [x, y, z] = [DadosCIE.x[j] * s, DadosCIE.y[j] * s, DadosCIE.z[j] * s];
      const c = [3.2406 * x - 1.5372 * y - 0.4986 * z, -0.9689 * x + 1.8758 * y + 0.0415 * z, 0.0557 * x - 0.204 * y + 1.057 * z];
      const falta = Math.max(0, -Math.min(...c));
      c.forEach((v, k) => { c[k] = v + falta; total[k] += c[k]; });
      r.push({ l, cor: c });
    }
    for (const f of r) f.cor = f.cor.map((v, k) => v / total[k]);
    return r;
  }
  const corDe = (l) => { // cor saturada de um comprimento de onda, com pico 1 (ou escura fora do visível)
    if (l < 380 || l > 750) return [0.05, 0.05, 0.05];
    const j = Math.round(l) - DadosCIE.inicio, x = DadosCIE.x[j], y = DadosCIE.y[j], z = DadosCIE.z[j];
    const c = [3.2406 * x - 1.5372 * y - 0.4986 * z, -0.9689 * x + 1.8758 * y + 0.0415 * z, 0.0557 * x - 0.204 * y + 1.057 * z].map((v) => Math.max(0, v));
    const m = Math.max(...c, 0.22); return c.map((v) => v / m);
  };

  /* ---------- corpos ---------- */
  const triangulo = (x, y, r, ang) => [0, 1, 2].map((i) => { const a = ang + i * 2 * Math.PI / 3; return [x + r * Math.cos(a), y + r * Math.sin(a)]; }); // ang: para onde aponta o vértice 0
  const placa = (x, y, l, a, ang) => [[-l, -a], [l, -a], [l, a], [-l, a]].map(([u, v]) => [x + (u * Math.cos(ang) - v * Math.sin(ang)) / 2, y + (u * Math.sin(ang) + v * Math.cos(ang)) / 2]);

  function encontrar(corpos, px, py, dx, dy, dentro) {
    let melhor = null, dist = 1e9;
    for (let i = dentro < 0 ? 0 : dentro; i < (dentro < 0 ? corpos.length : dentro + 1); i++) {
      const p = corpos[i].pts;
      for (let f = 0; f < p.length; f++) {
        const a = p[f], b = p[(f + 1) % p.length], ex = b[0] - a[0], ey = b[1] - a[1];
        const nx = ey, ny = -ex, dn = dx * nx + dy * ny; // normal para fora (vértices em sentido horário na tela)
        if (dentro < 0 ? dn >= 0 : dn <= 0) continue;
        const t = ((a[0] - px) * nx + (a[1] - py) * ny) / dn;
        if (t <= 1e-6 || t >= dist) continue;
        const u = ((px + dx * t - a[0]) * ex + (py + dy * t - a[1]) * ey) / (ex * ex + ey * ey);
        if (u < 0 || u > 1) continue;
        const h = Math.hypot(nx, ny);
        dist = t; melhor = { corpo: i, face: f, t, nx: nx / h, ny: ny / h };
      }
    }
    return melhor;
  }

  const LONGE = 2600;
  /* Traça uma faixa e chama emitir(ax, ay, bx, by, cx, cy, dx, dy, sa, sb, caminho0, caminho1, dens0, dens1) para cada fita. */
  function tracar({ corpos, feixe, minimo = 0.012, profundidade = 18, reflexo = 1 }, l, emitir) {
    const c = Math.cos(feixe.ang), s = Math.sin(feixe.ang), w = feixe.larg / 2;
    // ds, dp: densidade de luz em cada polarização
    const ida = (ax, ay, bx, by, sa, sb, dx, dy, ds, dp, cam, dentro, prof, cortes) => {
      const dens = ds + dp; if (dens < minimo || prof > profundidade) return;
      const ha = encontrar(corpos, ax, ay, dx, dy, dentro), hb = encontrar(corpos, bx, by, dx, dy, dentro);
      let h = ha;
      if ((ha && ha.corpo) !== (hb && hb.corpo) || (ha && ha.face) !== (hb && hb.face)) {
        const mx = (ax + bx) / 2, my = (ay + by) / 2, sm = (sa + sb) / 2;
        if (cortes < 6) {
          ida(ax, ay, mx, my, sa, sm, dx, dy, ds, dp, cam, dentro, prof, cortes + 1);
          ida(mx, my, bx, by, sm, sb, dx, dy, ds, dp, cam, dentro, prof, cortes + 1);
          return;
        }
        h = encontrar(corpos, mx, my, dx, dy, dentro);
      }
      const corpo = dentro >= 0 ? corpos[dentro] : null, ng = corpo ? indiceGrupo(corpo.material, l) : 1;
      if (!h) { if (dentro < 0) emitir(ax, ay, bx, by, ax + dx * LONGE, ay + dy * LONGE, bx + dx * LONGE, by + dy * LONGE, sa, sb, cam, cam + LONGE, dens, dens); return; }
      // onde cada borda cruza a reta da face
      const p = corpos[h.corpo].pts[h.face], dn = dx * h.nx + dy * h.ny, ate = (x, y) => Math.max(0, ((p[0] - x) * h.nx + (p[1] - y) * h.ny) / dn);
      const ta = ate(ax, ay), tb = ate(bx, by), x1 = ax + dx * ta, y1 = ay + dy * ta, x2 = bx + dx * tb, y2 = by + dy * tb, meio = (ta + tb) / 2;
      let sobra = 1;
      if (corpo && corpo.corante) {
        const A = absorbancia(corpo.corante, corpo.conc, l) * meio / corpo.espessura, N = 5;
        for (let i = 0; i < N; i++) { const u = i / N, v = (i + 1) / N, q = (x, y, t, k) => [x + dx * t * k, y + dy * t * k]; emitir(...q(ax, ay, ta, u), ...q(bx, by, tb, u), ...q(ax, ay, ta, v), ...q(bx, by, tb, v), sa, sb, cam + meio * ng * u, cam + meio * ng * v, dens * transmitancia(A * u), dens * transmitancia(A * v)); }
        sobra = transmitancia(A);
      } else emitir(ax, ay, bx, by, x1, y1, x2, y2, sa, sb, cam, cam + meio * ng, dens, dens);
      const cam2 = cam + meio * ng, barra = !corpo && corpos[h.corpo].bloqueia;
      if (barra && l >= barra[0] && l < barra[1]) return;
      if (!corpo && corpos[h.corpo].espelho) { const k = -2 * dn; ida(x1, y1, x2, y2, sa, sb, dx + k * h.nx, dy + k * h.ny, ds * 0.97, dp * 0.97, cam2, -1, prof + 1, cortes); return; }
      const n1 = corpo ? indice(corpo.material, l) : 1, n2 = corpo ? 1 : indice(corpos[h.corpo].material, l);
      const sinal = corpo ? -1 : 1, q = refratar(dx, dy, h.nx * sinal, h.ny * sinal, n1, n2);
      const larg = Math.abs(dx * (by - ay) - dy * (bx - ax));
      const clareia = q.passa ? reflexo * sobra : sobra, vs = ds * q.Rs * clareia, vp = dp * q.Rp * clareia; // `reflexo` só clareia ou apaga os reflexos parciais; a reflexão total é sempre inteira
      if (vs + vp >= minimo) ida(x1, y1, x2, y2, sa, sb, q.reflexo[0], q.reflexo[1], vs, vp, cam2, dentro, prof + 1, cortes);
      if (q.passa) {
        const [ex, ey] = q.passa, nova = Math.abs(ex * (y2 - y1) - ey * (x2 - x1)) || 1e-6, k = sobra * Math.min(4, larg / nova);
        ida(x1, y1, x2, y2, sa, sb, ex, ey, ds * (1 - q.Rs) * k, dp * (1 - q.Rp) * k, cam2, corpo ? -1 : h.corpo, prof + 1, cortes);
      }
    };
    ida(feixe.x + s * w, feixe.y - c * w, feixe.x - s * w, feixe.y + c * w, -1, 1, c, s, 0.5, 0.5, 0, -1, 0, 0);
  }

  /* Primeira face encontrada pelo centro do feixe, para mostrar ângulos. */
  function primeiraFace({ corpos, feixe }, l) {
    const dx = Math.cos(feixe.ang), dy = Math.sin(feixe.ang), h = encontrar(corpos, feixe.x, feixe.y, dx, dy, -1);
    if (!h) return null;
    const n2 = indice(corpos[h.corpo].material, l), q = refratar(dx, dy, h.nx, h.ny, 1, n2);
    return { x: feixe.x + dx * h.t, y: feixe.y + dy * h.t, nx: h.nx, ny: h.ny, n2, t1: Math.acos(q.cos1), t2: Math.acos(q.cos2), dentro: q.passa };
  }

  /* Todas as faces no caminho do centro do feixe, com os ângulos dos dois lados. `total`: a luz não consegue sair por ali. */
  function trajeto({ corpos, feixe }, l, maximo = 8) {
    let x = feixe.x, y = feixe.y, dx = Math.cos(feixe.ang), dy = Math.sin(feixe.ang), dentro = -1; const r = [];
    for (let i = 0; i < maximo; i++) {
      const h = encontrar(corpos, x, y, dx, dy, dentro); if (!h || corpos[h.corpo].bloqueia) break;
      const corpo = dentro >= 0 ? corpos[dentro] : null, n = indice(corpos[h.corpo].material, l), n1 = corpo ? n : 1, n2 = corpo ? 1 : n, s = corpo ? -1 : 1, q = refratar(dx, dy, h.nx * s, h.ny * s, n1, n2);
      x += dx * h.t; y += dy * h.t;
      r.push({ x, y, nx: h.nx, ny: h.ny, saida: !!corpo, total: !q.passa, t1: Math.acos(Math.min(1, q.cos1)), t2: q.passa ? Math.acos(Math.min(1, q.cos2)) : null, limite: n1 > n2 ? Math.asin(n2 / n1) : null });
      if (q.passa) { [dx, dy] = q.passa; dentro = corpo ? -1 : h.corpo; } else [dx, dy] = q.reflexo;
    }
    return r;
  }

  /* ---------- duas peças não ocupam o mesmo lugar ---------- */
  // menor empurrão que tira o polígono convexo `a` de cima de `b`; null se não se tocam (eixos separadores)
  function empurrao(a, b, folga) {
    let melhor = null, menor = 1e9;
    for (const p of [a, b]) for (let i = 0; i < p.length; i++) {
      const q = p[(i + 1) % p.length], h = Math.hypot(q[0] - p[i][0], q[1] - p[i][1]) || 1, nx = (q[1] - p[i][1]) / h, ny = (p[i][0] - q[0]) / h;
      const lado = (c) => { let u = 1e9, v = -1e9; for (const [x, y] of c) { const t = x * nx + y * ny; u = Math.min(u, t); v = Math.max(v, t); } return [u, v]; }, [a0, a1] = lado(a), [b0, b1] = lado(b);
      const frente = b1 - a0 + folga, tras = a1 - b0 + folga; if (frente <= 0 || tras <= 0) return null;
      if (Math.min(frente, tras) < menor) { menor = Math.min(frente, tras); const k = frente < tras ? frente : -tras; melhor = [nx * k, ny * k]; }
    }
    return melhor;
  }
  // deslocamento que acomoda a peça entre as outras; null se não couber
  function acomodar(pts, outros, folga = 2) {
    let x = 0, y = 0;
    for (let i = 0; i < 16; i++) {
      let v = null; for (const o of outros) if ((v = empurrao(pts.map((p) => [p[0] + x, p[1] + y]), o, folga))) break;
      if (!v) return [x, y]; x += v[0] * 1.001; y += v[1] * 1.001;
    }
    return null;
  }

  /*
   * Quatro prismas em espiral. O ângulo entre as cores é pequeno, então é a distância que as separa: o feixe é fino,
   * o primeiro vão é o maior e cada prisma é do tamanho do leque que recebe. As inclinações ficam um pouco acima do
   * desvio mínimo para que nenhuma cor, do violeta ao vermelho, fique presa por reflexão total.
   * Cada linha: raio, vão antes do prisma, incidência em graus, ponto da face onde o verde entra (0 = meio).
   */
  const ESPIRAL = [[58, 0, 62.4, -0.01], [66, 318, 66.1, -0.01], [93, 132, 62.3, -0.01], [167, 187, 63.8, 0.04]];
  function rosacea(cx, cy, escala = 1.18, larg = 5) {
    const g = Math.PI / 180, prismas = [], a0 = 16 * g; let x = 0, y = 0, a = a0;
    for (const [r0, vao, i, u] of ESPIRAL) {
      const r = r0 * escala, m = a - Math.PI + i * g, l = r * Math.sqrt(3) * u; x += Math.cos(a) * vao * escala; y += Math.sin(a) * vao * escala;
      const p = { x: x - r / 2 * Math.cos(m) - Math.sin(m) * l, y: y - r / 2 * Math.sin(m) + Math.cos(m) * l, r, ang: m + 60 * g }, segs = []; prismas.push(p);
      tracar({ corpos: [{ pts: triangulo(p.x, p.y, r, p.ang), material: 'flint' }], feixe: { x: x - Math.cos(a), y: y - Math.sin(a), ang: a, larg: 0.01 }, reflexo: 0 }, 530, (...s) => segs.push(s));
      const s = segs.at(-1); x = s[0]; y = s[1]; a = Math.atan2(s[5] - s[1], s[4] - s[0]);
    }
    const v = prismas.flatMap((p) => triangulo(p.x, p.y, p.r, p.ang)), meio = (k) => (Math.min(...v.map((q) => q[k])) + Math.max(...v.map((q) => q[k]))) / 2, dx = cx - meio(0), dy = cy - meio(1);
    for (const p of prismas) { p.x += dx; p.y += dy; }
    return { prismas, feixe: { x: dx - 1500 * Math.cos(a0), y: dy - 1500 * Math.sin(a0), ang: a0, larg } };
  }
  // quanto um raio anda dentro do polígono antes de sair
  function alcance(pts, x, y, [dx, dy]) { const h = encontrar([{ pts }], x, y, dx, dy, 0); return h ? h.t : 0; }

  /* Onde a luz cruza uma face, o vidro espalha um pouco dela: um ponto claro. Faixas vizinhas caem quase no mesmo lugar e
   * são somadas antes de desenhar. */
  function brilhoNasFaces(grade = 7) {
    const pontos = new Map();
    return {
      juntar(x, y, o, d, cor) { if (o <= -1499) return; d = Math.min(1, d); const k = Math.round(x / grade) * 4096 + Math.round(y / grade); let q = pontos.get(k); if (!q) pontos.set(k, q = { x: 0, y: 0, o: 0, p: 0, c: [0, 0, 0] }); q.x += x * d; q.y += y * d; q.o += o * d; q.p += d; for (let i = 0; i < 3; i++) q.c[i] += cor[i] * d; },
      acender(palco, larg, forca = 0.6) { for (const q of pontos.values()) palco.clarao(q.x / q.p, q.y / q.p, 13 + larg * 1.6, q.o / q.p, ...q.c.map((v) => v * forca), 14, true); }
    };
  }
  // quanto a roda do mouse andou, em passos de −1 a 1. Com Shift, o navegador põe o valor em deltaX; no painel de toque ele vem aos poucos
  const passoRoda = (e) => Math.max(-1, Math.min(1, (e.deltaY || e.deltaX) / (e.deltaMode ? 3 : 100)));

  raiz.Otica = { brilhoNasFaces, passoRoda, rosacea, alcance, VIDROS, CORANTES, indice, indiceGrupo, refratar, absorbancia, transmitancia, doppler, velocidadePara, faixas, corDe, triangulo, placa, tracar, primeiraFace, trajeto, acomodar };
})(globalThis);
