/*
 * A Cor que Não Existe: gráficos
 * Três camadas sincronizadas no mesmo eixo de 400 a 700 nm: chega × reflete = volta.
 * A identidade de cada curva vem do título, do número e do traço. Nenhuma leitura depende de cor.
 */
(function (raiz) {
  'use strict';
  const { Cor } = raiz;
  const NS = 'http://www.w3.org/2000/svg';
  const DE = 400, ATE = 700, L = 300, A = 54, ESQ = 30, TOPO = 8; // área útil do gráfico
  const X = (l) => ESQ + (l - DE) / (ATE - DE) * L;
  const Y = (v) => TOPO + A - Math.max(0, Math.min(1, v)) * A;

  const el = (nome, at = {}, txt) => {
    const e = document.createElementNS(NS, nome);
    for (const k in at) e.setAttribute(k, at[k]);
    if (txt != null) e.textContent = txt;
    return e;
  };
  const amostra = (c, escala = 1) => { const v = []; for (let l = DE; l <= ATE; l += 2) v.push(Cor.em(c, l) / escala); return v; };
  const traco = (v) => v.map((y, i) => `${i ? 'L' : 'M'}${X(DE + i * 2).toFixed(1)} ${Y(y).toFixed(1)}`).join('');
  const linha = (c, escala) => traco(amostra(c, escala));

  function moldura(titulo) {
    const s = el('svg', { viewBox: `0 0 ${ESQ + L + 6} ${TOPO + A + 6}`, role: 'img', 'aria-label': titulo });
    for (const v of [0, 0.5, 1]) {
      s.append(el('line', { x1: ESQ, x2: ESQ + L, y1: Y(v), y2: Y(v), class: v ? 'g-grade' : 'g-base' }));
      if (v !== 0.5) s.append(el('text', { x: ESQ - 6, y: Y(v) + 4, class: 'g-num', 'text-anchor': 'end' }, v * 100));
    }
    for (const l of [500, 600]) s.append(el('line', { x1: X(l), x2: X(l), y1: TOPO, y2: TOPO + A, class: 'g-faixa' }));
    return s;
  }

  /* Três painéis ligados por um único marcador de comprimento de onda. */
  class Trio {
    constructor(caixa) {
      this.partes = [...caixa.querySelectorAll('[data-grafico]')].map((fig) => {
        const s = moldura('');
        const ref = el('path', { class: 'g-ref' }), preenche = el('path', { class: 'g-area' }), curva = el('path', { class: `g-curva g-${fig.dataset.grafico}` });
        const nota = fig.querySelector('figcaption span'), unidade = nota.textContent;
        const fio = el('line', { class: 'g-fio', y1: TOPO, y2: TOPO + A }), ponto = el('circle', { class: 'g-ponto', r: 3.6 });
        s.append(preenche, ref, curva, fio, ponto);
        fig.append(s);
        s.addEventListener('pointerdown', (e) => { s.setPointerCapture(e.pointerId); this.aoAfinar(this.ondaEm(s, e)); });
        s.addEventListener('pointermove', (e) => { if (s.hasPointerCapture(e.pointerId)) this.aoAfinar(this.ondaEm(s, e)); else if (e.pointerType === 'mouse') this.aoLer(this.ondaEm(s, e)); });
        return { id: fig.dataset.grafico, s, ref, preenche, curva, nota, unidade, fio, ponto };
      });
      this.aoAfinar = this.aoLer = () => {};
      this.animar = () => false;
      this.onda = 550;
    }
    ondaEm(s, e) {
      const b = s.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * (ESQ + L + 6);
      return Math.round(Math.max(DE, Math.min(ATE, DE + (x - ESQ) / L * (ATE - DE))) / 2) * 2;
    }
    desenhar({ luz, r, referencia, corVolta, nomes, apagada }) {
      const volta = r.map((v, i) => v * luz.s[i]);
      const zero = new Float64Array(Cor.N);
      const dados = { chega: [apagada ? zero : luz.s, luz.pico], reflete: [r, 1], volta: [apagada ? zero : volta, luz.pico] };
      this.dados = dados;
      for (const p of this.partes) {
        const [c, esc] = dados[p.id];
        p.de = p.v; p.para = amostra(c, esc);
        p.preenche.style.fill = corVolta;
        let ref = '';
        if (referencia && p.id === 'chega') ref = linha(referencia.s, referencia.pico);
        if (referencia && p.id === 'volta') ref = linha(r.map((v, i) => v * referencia.s[i]), referencia.pico);
        p.ref.setAttribute('d', ref);
        p.nota.textContent = ref ? 'linha fina: prova fixa' : p.unidade;
        p.s.setAttribute('aria-label', nomes[p.id]);
      }
      cancelAnimationFrame(this.quadro);
      const t0 = performance.now(), anima = this.animar() && this.partes[0].de;
      const passo = (agora) => {
        const t = anima ? Math.min(1, Math.max(0, (agora - t0) / 900)) : 1, u = 1 - (1 - t) ** 3;
        for (const p of this.partes) {
          p.v = t < 1 ? p.para.map((v, i) => p.de[i] + (v - p.de[i]) * u) : p.para;
          const d = traco(p.v);
          p.curva.setAttribute('d', d);
          if (p.id === 'volta') p.preenche.setAttribute('d', `${d}L${X(ATE)} ${Y(0)}L${X(DE)} ${Y(0)}Z`);
        }
        this.marcar(this.onda);
        if (t < 1) this.quadro = requestAnimationFrame(passo);
      };
      passo(t0);
    }
    marcar(l) {
      this.onda = l;
      const lido = {};
      for (const p of this.partes) {
        const [c, esc] = this.dados[p.id], v = Cor.em(c, l) / esc;
        lido[p.id] = v;
        p.fio.setAttribute('x1', X(l)); p.fio.setAttribute('x2', X(l));
        p.ponto.setAttribute('cx', X(l)); p.ponto.setAttribute('cy', Y(p.v[Math.round((l - DE) / 2)]));
      }
      return lido;
    }
  }

  /* Duas refletâncias no mesmo quadro, para o extra. */
  function par(caixa, a, b) {
    const s = moldura('Refletância das amostras A e B. As curvas são diferentes: cruzam-se várias vezes entre 400 e 700 nanômetros.');
    s.append(el('path', { class: 'g-curva g-reflete', d: linha(a) }), el('path', { class: 'g-curva g-tracejada', d: linha(b) }));
    s.append(el('text', { class: 'g-rotulo', x: X(404), y: Y(Cor.em(a, 404)) - 5 }, 'A'), el('text', { class: 'g-rotulo', x: X(690), y: Y(Cor.em(b, 685)) - 6, 'text-anchor': 'end' }, 'B'));
    caixa.append(s);
  }
  /* Curva em miniatura sobre a amostra de iluminante. */
  function miniatura(luz) {
    const s = el('svg', { viewBox: '0 0 60 30', 'aria-hidden': 'true', preserveAspectRatio: 'none' });
    let d = '';
    for (let l = DE; l <= ATE; l += 5) d += `${d ? 'L' : 'M'}${((l - DE) / 5).toFixed(1)} ${(27 - 22 * Cor.em(luz.s, l) / luz.pico).toFixed(1)}`;
    s.append(el('path', { d }));
    return s;
  }
  raiz.Graficos = { Trio, par, miniatura };
})(globalThis);
