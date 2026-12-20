/*
 * A Cor que Não Existe: motor de pintura
 *
 * O quadro não guarda cores. Cada pixel guarda a fração de cada tinta (w_k, soma 1), em Uint16.
 * Manchas, gestos e velaturas só movem essas frações. Trocar a luz lê as frações, nunca as escreve.
 */
(function (raiz) {
  'use strict';
  const { Cor } = raiz;
  const T = Object.fromEntries(Cor.TINTAS.map((t, i) => [t.id, i]));
  const K = Cor.TINTAS.length;
  const CHEIO = 65535;

  const prender = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const suave = (a, b, v) => { const t = prender((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  function sorteio(semente) { // mulberry32: a mesma pintura em toda visita
    let a = semente >>> 0;
    return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  // ruído de valor acumulado em um mapa do tamanho do quadro
  function ruido(L, A, oitavas, semente) {
    const m = new Float32Array(L * A), rnd = sorteio(semente);
    let total = 0;
    for (const [ex, ey, peso] of oitavas) {
      total += peso;
      const gl = Math.ceil(L / ex) + 2, ga = Math.ceil(A / ey) + 2;
      const g = Float32Array.from({ length: gl * ga }, rnd);
      for (let y = 0; y < A; y++) {
        const fy = y / ey, iy = fy | 0, ty = fy - iy, sy = ty * ty * (3 - 2 * ty);
        for (let x = 0; x < L; x++) {
          const fx = x / ex, ix = fx | 0, tx = fx - ix, sx = tx * tx * (3 - 2 * tx);
          const p = iy * gl + ix;
          const c = g[p] + (g[p + 1] - g[p]) * sx, d = g[p + gl] + (g[p + gl + 1] - g[p + gl]) * sx;
          m[y * L + x] += peso * (c + (d - c) * sy);
        }
      }
    }
    for (let i = 0; i < m.length; i++) m[i] /= total;
    return m;
  }
  function desfoque(m, L, A, r) { // caixa separável, duas passadas
    let a = m, b = new Float32Array(m.length);
    const n = 2 * r + 1;
    for (let v = 0; v < 2; v++) {
      for (let y = 0; y < A; y++) {
        let s = 0; const o = y * L;
        for (let x = -r; x <= r; x++) s += a[o + prender(x, 0, L - 1)];
        for (let x = 0; x < L; x++) { b[o + x] = s / n; s += a[o + Math.min(L - 1, x + r + 1)] - a[o + Math.max(0, x - r)]; }
      }
      const c = v ? a : new Float32Array(m.length);
      for (let x = 0; x < L; x++) {
        let s = 0;
        for (let y = -r; y <= r; y++) s += b[prender(y, 0, A - 1) * L + x];
        for (let y = 0; y < A; y++) { c[y * L + x] = s / n; s += b[Math.min(A - 1, y + r + 1) * L + x] - b[Math.max(0, y - r) * L + x]; }
      }
      a = c;
    }
    return a;
  }
  function catmull(p, fechado, passo = 1) {
    const n = p.length, r = [];
    const g = (i) => fechado ? p[(i + n) % n] : p[prender(i, 0, n - 1)];
    for (let i = 0; i < (fechado ? n : n - 1); i++) {
      const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2);
      const q = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / passo));
      for (let j = 0; j < q; j++) {
        const t = j / q, t2 = t * t, t3 = t2 * t;
        r.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    if (!fechado) r.push(p[n - 1]);
    return r;
  }

  // Para onde vai cada tinta quando recebe mais uma camada transparente.
  const PROXIMA = new Uint8Array(K);
  Object.entries({
    papel: 'cinza', ceramica: 'cinza', cinza: 'preto', preto: 'preto', ocre: 'preto',
    vermelho1: 'vermelho2', vermelho2: 'vermelho3', vermelho3: 'preto',
    verde1: 'verde2', verde2: 'verde3', verde3: 'preto', azul1: 'azul2', azul2: 'azul3', azul3: 'preto'
  }).forEach(([a, b]) => { PROXIMA[T[a]] = T[b]; });

  class Quadro {
    constructor(L, A, semente = 7) {
      this.L = L; this.A = A;
      this.w = new Uint16Array(L * A * K);
      for (let i = T.papel; i < this.w.length; i += K) this.w[i] = CHEIO;
      this.regiao = new Uint8Array(L * A);
      this.grao = ruido(L, A, [[1.8, 1.8, 1], [3.6, 3.2, 1.1], [9, 5, 0.4]], semente);
      this.nuvem = ruido(L, A, [[210, 190, 1], [80, 90, 0.6]], semente + 1);
      this.poca = ruido(L, A, [[44, 40, 1], [17, 18, 0.7]], semente + 2);
      // relevo do papel: a luz rasante clareia um lado do grão e escurece o outro, igual sob qualquer lâmpada
      this.relevo = new Float32Array(L * A).fill(0.965);
      const fibra = ruido(L, A, [[26, 2.4, 1], [2.6, 22, 1]], semente + 4);
      for (let y = 1; y < A - 1; y++) for (let x = 1; x < L - 1; x++) {
        const p = y * L + x, h = this.grao, i = h[p + 1] - h[p - 1] + h[p + L] - h[p - L], f = fibra[p + 1] - fibra[p - 1] + fibra[p + L] - fibra[p - L];
        this.relevo[p] = prender(0.965 - i * 0.075 - f * 0.05, 0.86, 1.03);
      }
      // a lâmpada fica no alto, à esquerda: a iluminação cai um pouco até o canto oposto
      for (let y = 0, p = 0; y < A; y++) for (let x = 0; x < L; x++, p++) this.relevo[p] *= 1.02 - 0.24 * suave(0.25, 1.15, Math.hypot(x / L - 0.40, (y / A - 0.34) * 1.1));
      this.rnd = sorteio(semente + 3);
      const c = this.rascunho = document.createElement('canvas');
      c.width = L; c.height = A;
      this.rc = c.getContext('2d', { willReadFrequently: true });
    }

    caixa(pts, folga) {
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      x0 = prender(Math.floor(x0 - folga), 0, this.L - 1); y0 = prender(Math.floor(y0 - folga), 0, this.A - 1);
      x1 = prender(Math.ceil(x1 + folga), x0 + 1, this.L); y1 = prender(Math.ceil(y1 + folga), y0 + 1, this.A);
      return { x0, y0, l: x1 - x0, a: y1 - y0 };
    }

    /* Mancha: contorno deformado em camadas, pigmento acumulado na borda, granulação do papel. */
    mancha(o) {
      const { rug = 10, camadas = 4, borda = 0.35, grao = 0.35, cob = 0.9, seco = 0.3, nuvem = 0.45 } = o;
      const contorno = catmull(o.pts, true, 5), n = contorno.length;
      const cx = this.caixa(contorno, rug * 2 + 8), { x0, y0, l, a } = cx;
      const g = this.rc;
      g.clearRect(x0, y0, l, a);
      g.globalCompositeOperation = 'lighter';
      g.fillStyle = `rgba(0,0,0,${1 / camadas})`;
      for (let c = 0; c < camadas; c++) {
        const osc = Array.from({ length: 12 }, (_, i) => [i < 5 ? i + 2 : i * 4 - 6, this.rnd() * 6.28, (this.rnd() + 0.3) / (1 + i * 0.35)]);
        g.beginPath();
        for (let i = 0; i < n; i++) {
          const p = contorno[i], q = contorno[(i + 1) % n], f = i / n * 6.2832;
          let d = 0;
          for (const [w, fase, am] of osc) d += Math.sin(f * w + fase) * am;
          d *= rug * 0.36; d += (this.rnd() - 0.5) * rug * 0.12;
          const h = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
          g.lineTo(p[0] + (q[1] - p[1]) / h * d, p[1] - (q[0] - p[0]) / h * d);
        }
        g.closePath(); g.fill();
      }
      g.globalCompositeOperation = 'source-over';
      const px = g.getImageData(x0, y0, l, a).data;
      const m = new Float32Array(l * a);
      for (let i = 0; i < m.length; i++) m[i] = px[i * 4 + 3] / 255;
      const b = desfoque(m, l, a, o.larguraBorda || 6);
      const alfa = new Float32Array(l * a), tom = new Float32Array(l * a), cheg = new Float32Array(l * a);
      const de = o.de || o.pts[0], alc = Math.hypot(l, a) * 0.9;
      for (let y = 0, i = 0; y < a; y++) for (let x = 0; x < l; x++, i++) {
        if (!m[i]) continue;
        const X = x + x0, Y = y + y0, p = Y * this.L + X;
        const gr = this.grao[p], nu = this.nuvem[p], po = this.poca[p];
        const ext = prender((m[i] - b[i]) * 2.2);
        const ras = suave(0, 0.22, m[i] * (1 + seco) - seco * (0.35 + gr)); // borda seca: o papel interrompe a tinta
        alfa[i] = o.opaca ? prender(cob * suave(0.1, 0.8, m[i])) : prender(cob * ras * (1 - grao * 0.5 * suave(0.45, 0.8, gr)) * (0.88 + ext * 0.4));
        const base = typeof o.tom === 'function' ? o.tom(X, Y) : o.tom ?? 0.4;
        tom[i] = base + (nu - 0.5) * nuvem + (po - 0.5) * nuvem * 0.5 + ext * borda + (0.5 - gr) * grao * 0.35;
        cheg[i] = prender(Math.hypot(X - de[0], Y - de[1]) / alc * 0.85 + (po - 0.3) * 0.22, 0.001, 1);
      }
      return { ...cx, alfa, tom, cheg, ...this.comum(o) };
    }

    /* Gesto: fita ao longo de uma curva, com cerdas e falhas que seguem o relevo do papel. */
    gesto(o) {
      const { larg = 20, seco = 0.4, cob = 0.9, cerdas = 14, fimLeve = 1, borda = 0.15 } = o;
      const perfil = o.perfil || ((u) => suave(0, 0.12, u) * (0.35 + 0.65 * suave(1, 0.55, u)));
      const eixo = catmull(o.pts, false, 0.55), n = eixo.length;
      const cx = this.caixa(eixo, larg / 2 + 3), { x0, y0, l, a } = cx;
      const alfa = new Float32Array(l * a), tom = new Float32Array(l * a), cheg = new Float32Array(l * a);
      const prox = new Float32Array(l * a).fill(9);
      const gl = Math.ceil(cerdas) + 2, gc = Math.ceil(n / 110) + 2;
      const g = Float32Array.from({ length: gl * gc }, this.rnd);
      const lado = this.rnd() * 0.5 - 0.25;
      for (let k = 0; k < n; k++) {
        const p = eixo[Math.max(0, k - 2)], q = eixo[Math.min(n - 1, k + 2)], h = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
        const nx = -(q[1] - p[1]) / h, ny = (q[0] - p[0]) / h, u = k / (n - 1), w = Math.max(0.7, larg / 2 * perfil(u));
        for (let s = -w; s <= w; s += 0.55) {
          const x = Math.round(eixo[k][0] + nx * s) - x0, y = Math.round(eixo[k][1] + ny * s) - y0;
          if (x < 0 || y < 0 || x >= l || y >= a) continue;
          const i = y * l + x, S = s / w;
          if (Math.abs(S) >= prox[i]) continue;
          prox[i] = Math.abs(S);
          const fx = (S * 0.5 + 0.5) * cerdas, ix = fx | 0, tx = suave(0, 1, fx - ix), fy = k / 110, iy = fy | 0, ty = fy - iy, o0 = iy * gl + ix;
          const c = (g[o0] * (1 - tx) + g[o0 + 1] * tx) * (1 - ty) + (g[o0 + gl] * (1 - tx) + g[o0 + gl + 1] * tx) * ty;
          const P = (y + y0) * this.L + x + x0, gr = this.grao[P];
          const falta = seco * (0.25 + 0.95 * u ** 1.6 * fimLeve);
          const carga = c * 0.62 + (1 - gr) * 0.62;
          alfa[i] = cob * suave(falta - 0.07, falta + 0.17, carga) * (1 - suave(0.72, 1, Math.abs(S) + (c - 0.5) * 0.35));
          if (w < 2) alfa[i] = cob * prender(w) * suave(falta - 0.1, falta + 0.12, carga);
          const base = typeof o.tom === 'function' ? o.tom(x + x0, y + y0, u, S) : o.tom ?? 0.6;
          tom[i] = base + (c - 0.5) * 0.5 + S * lado + suave(0.6, 0.95, Math.abs(S)) * borda;
          cheg[i] = prender(u, 0.001, 1);
        }
      }
      return { ...cx, alfa, tom, cheg, ...this.comum(o) };
    }

    comum(o) { return { rampa: (o.rampa || ['papel']).map((id) => T[id]), modo: o.modo || 'cobrir', regiao: o.regiao || 0, apaga: o.apaga }; }

    /* Deposita os pixels cuja chegada está em (t0, t1]. Só aqui as frações de tinta mudam. */
    depositar(op, t0, t1) {
      const { x0, y0, l, a, alfa, tom, cheg, rampa, modo, regiao } = op, w = this.w, ult = rampa.length - 1, t = new Float32Array(K);
      for (let y = 0, i = 0; y < a; y++) for (let x = 0; x < l; x++, i++) {
        const A = alfa[i];
        if (A < 0.004 || cheg[i] <= t0 || cheg[i] > t1) continue;
        const p = (y + y0) * this.L + x + x0, o = p * K;
        if (modo === 'velar') { // camada transparente: parte da tinta sobe um degrau de concentração
          for (let k = 0; k < K; k++) t[k] = 0;
          for (let k = 0; k < K; k++) { const v = w[o + k]; if (v) { t[k] += v * (1 - A); t[PROXIMA[k]] += v * A; } }
        } else {
          for (let k = 0; k < K; k++) t[k] = w[o + k] * (1 - A);
          const r = prender(tom[i]) * ult, j = Math.min(ult - 1, r | 0), f = ult ? r - j : 0;
          if (ult) { t[rampa[j]] += A * (1 - f) * CHEIO; t[rampa[j + 1]] += A * f * CHEIO; } else t[rampa[0]] += A * CHEIO;
        }
        let s = 0, m = 0;
        for (let k = 0; k < K; k++) { const v = Math.round(t[k]); w[o + k] = v; s += v; if (v > w[o + m]) m = k; }
        w[o + m] += CHEIO - s; // mantém a soma exata
        if (regiao && A > 0.3) this.regiao[p] = regiao;
      }
    }

    /* Cor da tela sob uma luz: Σ w_k · C_k(luz). Só lê as frações. */
    acender(luz, destino, x0 = 0, y0 = 0, l = this.L, a = this.A, tintas = Cor.TINTAS) {
      const C = new Float32Array(K * 3);
      tintas.forEach((tt, k) => C.set(Cor.corLinear(tt.r, luz), k * 3));
      const img = destino.createImageData(l, a), d = img.data, w = this.w;
      for (let y = 0, j = 0; y < a; y++) {
        let o = ((y + y0) * this.L + x0) * K;
        for (let x = 0; x < l; x++, j += 4, o += K) {
          let R = 0, G = 0, B = 0; const e = this.relevo[(y + y0) * this.L + x0 + x];
          for (let k = 0, c = 0; k < K; k++, c += 3) { const v = w[o + k]; if (v) { R += v * C[c]; G += v * C[c + 1]; B += v * C[c + 2]; } }
          d[j] = GAMA[R * e >> 4]; d[j + 1] = GAMA[G * e >> 4]; d[j + 2] = GAMA[B * e >> 4]; d[j + 3] = 255;
        }
      }
      destino.putImageData(img, x0, y0);
    }

    /* Mesma pintura na metade da resolução (média de 2 × 2 das frações), para responder durante o arraste. */
    reduzir() {
      const q = Object.create(Quadro.prototype), L = this.L >> 1, A = this.A >> 1;
      q.L = L; q.A = A; q.w = new Uint16Array(L * A * K); q.relevo = new Float32Array(L * A);
      for (let y = 0, p = 0; y < A; y++) for (let x = 0; x < L; x++, p++) {
        const a = (y * 2 * this.L + x * 2), c = a + this.L;
        q.relevo[p] = (this.relevo[a] + this.relevo[a + 1] + this.relevo[c] + this.relevo[c + 1]) / 4;
        for (let k = 0; k < K; k++) q.w[p * K + k] = (this.w[a * K + k] + this.w[a * K + K + k] + this.w[c * K + k] + this.w[c * K + K + k]) >> 2;
      }
      // lista só as tintas presentes em cada pixel: mesma soma, bem menos contas
      let n = 0; for (const v of q.w) if (v) n++;
      const fim = new Uint32Array(L * A), ks = new Uint8Array(n), vs = new Uint16Array(n);
      for (let p = 0, o = 0, j = 0; p < L * A; p++) { for (let k = 0; k < K; k++, o++) if (q.w[o]) { ks[j] = k * 3; vs[j++] = q.w[o]; } fim[p] = j; }
      const img = new ImageData(L, A), d = img.data.fill(255);
      q.acender = (luz, destino) => {
        const C = new Float32Array(K * 3), e = q.relevo;
        Cor.TINTAS.forEach((t, k) => C.set(Cor.corLinear(t.r, luz), k * 3));
        for (let p = 0, j = 0, i = 0; p < fim.length; p++, i += 4) {
          let R = 0, G = 0, B = 0;
          for (const f = fim[p]; j < f; j++) { const v = vs[j], c = ks[j]; R += v * C[c]; G += v * C[c + 1]; B += v * C[c + 2]; }
          const x = e[p]; d[i] = GAMA[R * x >> 4]; d[i + 1] = GAMA[G * x >> 4]; d[i + 2] = GAMA[B * x >> 4];
        }
        destino.putImageData(img, 0, 0);
      };
      return q;
    }

    pesosMedios(filtro) {
      const s = new Float64Array(K); let n = 0;
      for (let p = 0; p < this.regiao.length; p++) if (filtro(p)) { n++; for (let k = 0; k < K; k++) s[k] += this.w[p * K + k]; }
      return Array.from(s, (v) => v / (n * CHEIO));
    }
    regiaoEm(x, y, alcance = 34) { // o toque aceita um pouco de erro em volta das formas finas
      let melhor = 0, dist = 1e9; alcance = Math.round(alcance);
      const X = Math.round(x), Y = Math.round(y);
      for (let dy = -alcance; dy <= alcance; dy += 2) for (let dx = -alcance; dx <= alcance; dx += 2) {
        const px = X + dx, py = Y + dy, h = dx * dx + dy * dy;
        if (px < 0 || py < 0 || px >= this.L || py >= this.A || h > alcance * alcance || h >= dist) continue;
        const r = this.regiao[py * this.L + px];
        if (r) { melhor = r; dist = h; }
      }
      return melhor;
    }
    assinatura() { // resumo das frações; os testes exigem que não mude com a luz
      let h = 2166136261;
      for (let i = 0; i < this.w.length; i++) h = Math.imul(h ^ this.w[i], 16777619);
      return h >>> 0;
    }
  }
  const GAMA = new Uint8ClampedArray(4400);
  for (let i = 0; i < 4400; i++) GAMA[i] = Math.round(255 * Cor.gama(Math.min(1, i / 4096)));

  raiz.Pintura = { Quadro, T, K, suave, prender, sorteio, catmull };
})(globalThis);
