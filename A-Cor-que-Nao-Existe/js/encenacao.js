/*
 * A Cor que Não Existe: encenação
 * Câmera da abertura, poeira no facho, raios de luz e paralaxe. Nada aqui altera a pintura nem o cálculo da cor.
 *
 * Os raios são uma amostra do modelo: cada um sorteia um comprimento de onda conforme S(λ) e volta com probabilidade R(λ).
 */
(function (raiz) {
  'use strict';
  const { Cor } = raiz;
  const suave = (t) => t * t * (3 - 2 * t), prender = (v, a, b) => Math.max(a, Math.min(b, v));

  // cor aproximada de um comprimento de onda na tela, só para identificar o raio
  function corOnda(l, base = 0.16) {
    const j = Math.round(l) - Cor.INI, { x, y, z } = raiz.DadosCIE;
    const c = [3.2406 * x[j] - 1.5372 * y[j] - 0.4986 * z[j], -0.9689 * x[j] + 1.8758 * y[j] + 0.0415 * z[j], 0.0557 * x[j] - 0.204 * y[j] + 1.057 * z[j]].map((v) => Math.max(0, v));
    const m = Math.max(...c, 0.28);
    return c.map((v) => Math.round(255 * Cor.gama(Math.min(1, base + (1 - base) * v / m))));
  }

  class Encenacao {
    /* ativo(): há movimento? provas(): folhas visíveis com a luz de cada uma */
    constructor({ parede, ativo, provas }) {
      Object.assign(this, { parede, ativo, provas });
      this.po = parede.querySelector('#poeira'); this.ra = parede.querySelector('#raios');
      this.graos = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), z: 0.35 + Math.random() ** 2, f: Math.random() * 6.28, v: 0.4 + Math.random() }));
      this.feixes = [];
      this.alvoP = [0, 0]; this.p = [0, 0];
      this.cam = null;
      parede.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        const b = parede.getBoundingClientRect();
        this.alvoP = [(e.clientX - b.left) / b.width * 2 - 1, (e.clientY - b.top) / b.height * 2 - 1];
      });
      const medir = () => { for (const c of [this.po, this.ra]) { c.width = parede.clientWidth; c.height = parede.clientHeight; } };
      new ResizeObserver(medir).observe(parede); medir();
      this.laco = this.laco.bind(this);
      this.ultimo = 0; this.rodando = false;
      document.addEventListener('visibilitychange', () => this.acordar());
    }
    acordar() {
      if (this.rodando || document.hidden) return;
      if (!this.ativo()) { this.limpar(); return; }
      this.rodando = true; this.ultimo = performance.now(); requestAnimationFrame(this.laco);
    }
    limpar() {
      for (const c of [this.po, this.ra]) c.getContext('2d').clearRect(0, 0, c.width, c.height);
      this.feixes = []; this.parede.style.setProperty('--px', 0); this.parede.style.setProperty('--py', 0);
    }
    laco(agora) {
      if (document.hidden || !this.ativo()) { this.rodando = false; if (!document.hidden) this.limpar(); return; }
      const dt = Math.min(80, agora - this.ultimo); this.ultimo = agora;
      const k = 1 - Math.exp(-dt / 420);
      this.p = this.p.map((v, i) => v + (this.alvoP[i] - v) * k);
      this.parede.style.setProperty('--px', this.p[0].toFixed(4)); this.parede.style.setProperty('--py', this.p[1].toFixed(4));
      const b = this.parede.getBoundingClientRect();
      const ps = this.provas().map((p) => { const r = p.folha.getBoundingClientRect(); return { ...p, x: r.left - b.left, y: r.top - b.top, l: r.width, a: r.height }; });
      this.poeira(ps, agora, dt);
      this.raios(agora, b);
      requestAnimationFrame(this.laco);
    }

    /* Poeira: só aparece onde o facho passa, com a cor da lâmpada daquela prova. */
    poeira(ps, agora, dt) {
      const c = this.po, g = c.getContext('2d'), L = c.width, A = c.height;
      g.clearRect(0, 0, L, A);
      for (const m of this.graos) {
        m.y += dt * 0.0000105 * m.v; m.x += Math.sin(agora * 0.00022 * m.v + m.f) * dt * 0.000009;
        if (m.y > 1.04) { m.y = -0.04; m.x = Math.random(); }
        if (m.x < -0.02) m.x = 1.02; else if (m.x > 1.02) m.x = -0.02;
        const x = m.x * L, y = m.y * A, cor = [0, 0, 0]; let luz = 0;
        for (const p of ps) {
          const meia = p.l * (0.16 + 0.62 * y / A), d = Math.abs(x - p.x - p.l / 2) / meia;
          if (d < 1) { const i = (1 - d) ** 0.7 * p.fator; luz += i; p.feixe.forEach((v, k) => { cor[k] += v * i; }); }
        }
        if (luz < 0.02) continue;
        const brilho = prender(luz, 0, 1) * (0.42 + 0.3 * Math.sin(agora * 0.0011 * m.v + m.f));
        g.fillStyle = `rgb(${cor.map((v) => Math.round(v / luz)).join(' ')} / ${brilho.toFixed(3)})`;
        g.beginPath(); g.arc(x, y, m.z * 1.7, 0, 6.283); g.fill();
      }
    }

    /* Raios: da lâmpada ao ponto; os refletidos seguem para quem olha, os absorvidos somem na tinta. */
    lancar({ folha, ponto, luz, r, n = 70, dur = 2300, atraso = 0 }) {
      if (!this.ativo() || !luz) return;
      const ac = []; let s = 0;
      for (let l = 400; l <= 700; l++) { s += Cor.em(luz.s, l); ac.push(s); }
      const t0 = performance.now() + atraso;
      for (let i = 0; i < n && this.feixes.length < 320; i++) {
        const q = Math.random() * s, l = 400 + ac.findIndex((v) => v >= q);
        this.feixes.push({
          folha, ponto, t0: t0 + i / n * dur, cor: corOnda(luz.onda || l, 0.06), volta: Math.random() < Cor.em(r, l),
          jx: (Math.random() - 0.5) * 0.07, jy: (Math.random() - 0.5) * 0.06, ox: (Math.random() - 0.5) * 0.34, ang: 0.35 + Math.random() * 2.44, alc: 0.55 + Math.random() * 0.4
        });
      }
      this.acordar();
    }
    raios(agora, b) {
      const c = this.ra, g = c.getContext('2d');
      if (!this.feixes.length) { if (this.sujo) { g.clearRect(0, 0, c.width, c.height); this.sujo = false; } return; }
      g.clearRect(0, 0, c.width, c.height); this.sujo = true; g.lineCap = 'round';
      let porte = 1;
      const risco = (x0, y0, x1, y1, cor, e, al) => {
        e *= porte;
        for (const [larg, estilo] of [[e * 3.4, `rgb(${cor} / ${al * 0.85})`], [e * 0.8, `rgb(255 255 255 / ${al * 0.85})`]]) { g.strokeStyle = estilo; g.lineWidth = larg; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
      };
      const caixas = new Map();
      this.feixes = this.feixes.filter((f) => {
        const t = agora - f.t0; if (t < 0) return true;
        const IDA = 560, VOLTA = 900; if (t > IDA + (f.volta ? VOLTA : 320) || !f.folha.isConnected) return false;
        if (!caixas.has(f.folha)) caixas.set(f.folha, f.folha.getBoundingClientRect());
        const q = caixas.get(f.folha); porte = prender(q.width / 460, 0.5, 1);
        const px = q.left - b.left + (f.ponto[0] / 960 + f.jx) * q.width, py = q.top - b.top + (f.ponto[1] / 1200 + f.jy) * q.height;
        const ox = q.left - b.left + q.width * (0.42 + f.ox), oy = -10, cor = f.cor.join(' ');
        if (t < IDA) {
          const u = t / IDA, v = Math.max(0, u - 0.13), m = (w) => [ox + (px - ox) * w, oy + (py - oy) * w], [x1, y1] = m(u), [x0, y0] = m(v);
          risco(x0, y0, x1, y1, cor, 1.4, Math.min(1, u * 5));
        } else if (f.volta) {
          const u = (t - IDA) / VOLTA, d = q.height * f.alc, w = (s) => d * s ** 1.5, v = Math.max(0, u - 0.1);
          risco(px + Math.cos(f.ang) * w(v), py + Math.sin(f.ang) * w(v), px + Math.cos(f.ang) * w(u), py + Math.sin(f.ang) * w(u), cor, 1.4 + u * 2.8, 1 - suave(u));
        } else {
          const u = (t - IDA) / 320;
          g.fillStyle = `rgb(0 0 0 / ${0.5 * (1 - u)})`; g.beginPath(); g.arc(px, py, 3.4 * (1 - u * 0.6), 0, 6.283); g.fill();
        }
        return true;
      });
    }

    /* Câmera: aproxima do ponto onde o pincel trabalha e recua no fim. */
    camera(elm, folha, alvo, dt) {
      let x = folha.offsetLeft, y = folha.offsetTop;
      for (let p = folha.offsetParent; p && p !== elm; p = p.offsetParent) { x += p.offsetLeft; y += p.offsetTop; }
      const f = folha.offsetWidth / 960, L = this.parede.clientWidth, A = this.parede.clientHeight, ex = elm.offsetLeft, ey = elm.offsetTop;
      const centro = [L / 2 - ex, A * 0.44 - ey];
      const q = alvo ? { x: x + alvo.x * f, y: y + alvo.y * f, s: prender(Math.min(L * 0.5 / (alvo.l * f), A * 0.55 / (alvo.a * f)), 1.18, alvo.max || 2.3) } : { x: centro[0], y: centro[1], s: 1 };
      if (!this.cam) this.cam = { x: centro[0], y: centro[1], s: 1.06 };
      const k = 1 - Math.exp(-dt / (alvo ? 560 : 430));
      for (const i of ['x', 'y', 's']) this.cam[i] += (q[i] - this.cam[i]) * k;
      const { s } = this.cam;
      elm.style.transformOrigin = '0 0';
      elm.style.transform = `translate(${(centro[0] - this.cam.x * s).toFixed(2)}px, ${(centro[1] - this.cam.y * s).toFixed(2)}px) scale(${s.toFixed(4)})`;
    }
    soltar(elm) { this.cam = null; elm.style.transform = ''; elm.style.transformOrigin = ''; }

    /* Aproximação breve ao escolher uma região: entra, observa, recua. */
    aproximar(cenas, [x, y], s) {
      if (!this.ativo()) return;
      const perto = `scale(${s})`;
      for (const c of cenas) {
        c.style.transformOrigin = `${x / 9.6}% ${y / 12}%`;
        c.getAnimations().forEach((a) => a.id === 'perto' && a.cancel());
        c.animate([{ transform: 'none', easing: 'cubic-bezier(.3,0,.1,1)' }, { transform: perto, offset: 0.34 }, { transform: perto, offset: 0.62, easing: 'cubic-bezier(.5,0,.2,1)' }, { transform: 'none' }], { duration: 3800, id: 'perto' });
      }
    }
  }
  raiz.Encenacao = Encenacao;
  raiz.Encenacao.corOnda = corOnda;
})(globalThis);
