/* Junta as duas mesas, a bandeja e a tela inicial num quadro só, e cuida do ritmo. */
(function () {
  'use strict';
  const Q = window.Quimica, pinta = window.criarMesaIonica.pinta, AZUL = [0.09, 0.29, 0.86];
  const TOM = { ionico: [0.975, 0.985, 0.985], covalente: [0.93, 0.955, 0.95], inicio: [0.965, 0.975, 0.97] };
  const LADOS = [-1.5708, 0, 1.5708, 3.14159];

  window.criarCena = function (tela, op) {
    let P = window.criarPintor(tela); if (!P) return null;
    const amb = { calmo: op.calmo, som: (n, ...a) => { if (window.Som[n]) window.Som[n](...a); }, mudou: () => op.mudou() };
    const mudo = { calmo: op.calmo, som() { }, mudou() { } };
    const ion = window.criarMesaIonica(amb), cov = window.criarMesaCovalente(amb), demoI = window.criarMesaIonica(mudo), demoC = window.criarMesaCovalente(mudo);
    demoI.semBerco = demoI.deitada = true; demoI.maior = 176; demoI.montar(['Mg2+', 'NO3-', 'NO3-']); demoC.montar(Q.ler('CO')); demoC.revelada.maior = 2.6;
    let modo = 'inicio', W = 0, H = 0, q = 1, t = 0, bandeja = [], clipe = null, sulco = { x: 0, y: 0, w: 0, h: 0, ax: 0, ay: 0, aw: 0, ah: 0, f: 0, af: 0, novo: true }, tom = TOM.inicio.slice(), foco = { i: 0, c: 0 }, folga = 0.35, caiu = false;
    const mesa = () => modo === 'ionico' ? ion : cov;

    function tamanho() { W = innerWidth; H = innerHeight; P.tamanho(W, H, Math.min(devicePixelRatio || 1, 2) * q); }
    /* A cena desenha cada peça da bandeja debaixo do botão dela. */
    function medirBandeja() { for (const b of bandeja) { const r = b.el.firstChild.getBoundingClientRect(), e = b.el.getBoundingClientRect(); b.x = e.left + e.width / 2; b.y = r.top + r.height / 2; b.vis = e.right > -20 && e.left < W + 20 && e.width > 0; } }

    function desenharBandeja() {
      const f = sulco.f; if (f < 0.02 || !bandeja.length) return [];
      const pecas = [], atomos = [], letras = [], contas = [];
      for (const b of bandeja) {
        if (!b.vis) continue; let k = Math.max(0, Math.min(1, b.ent)); if (clipe && b.tipo === 'atomo') k *= Math.max(0, Math.min(1, Math.min(b.x - clipe[0], clipe[1] - b.x) / (b.r + 6))); if (k <= 0) continue; const y = b.y + (1 - f) * 90 + (1 - k) * 24;
        if (b.tipo === 'ion') pecas.push(pinta(P, b.id, b.x, y - b.h * 5 - (b.sinal > 0 ? 0.11 : -0.07) * b.u, b.u * (1 + b.h * 0.05), b.T, { alto: b.h * 0.5, ty: -b.h * 0.10, alfa: k * f, forca: 0.13 }));
        else {
          const r = b.r * (1 + b.h * 0.07) * (0.7 + 0.3 * k), yy = y - b.h * 5; atomos.push({ x: b.x, y: yy, z: 0, r, s: b.id, alfa: k * f, altura: b.h * 0.3 }); letras.push({ x: b.x, y: yy, z: r * 1.03, w: r * (b.id.length > 1 ? 1.08 : 1.16), cor: P.letra[b.id], a: k * f, cel: P.escrever(b.id) });
          const rc = Math.max(2.9, r * 0.128); b.e.forEach(([g, a]) => { const x0 = b.x + Math.cos(a) * r, y0 = yy + Math.sin(a) * r; if (g === 2) for (const s of [-1, 1]) contas.push({ x: x0 - Math.sin(a) * s * rc * 1.12, y: y0 + Math.cos(a) * s * rc * 1.12, z: r, r: rc, cor: AZUL, a: k * f }); else contas.push({ x: x0, y: y0, z: r, r: rc, cor: AZUL, a: k * f }); });
        }
      }
      const out = []; if (pecas.length) out.push({ pecas, clipe }); if (atomos.length) { out.push({ atomos, pares: [], limpa: true }, { letras }, { sprites: contas, fundo: true }); } return out;
    }

    function passo(dt) {
      let vivo = false; t += dt;
      if (modo === 'inicio') {
        const alvo = op.calmo() ? 0 : foco.i ? 0 : 0.30 + 0.12 * Math.sin(t * 0.9); folga += (alvo - folga) * Math.min(1, dt * 7); demoI.folga(folga); demoI.passo(dt); demoC.passo(dt); vivo = !op.calmo() || Math.abs(alvo - folga) > 0.002;
      } else vivo = mesa().passo(dt);
      if (modo === 'covalente' && op.calmo()) vivo = cov.mexendo();
      const ks = Math.min(1, dt * 12); for (const e of ['x', 'y', 'w', 'h', 'f']) { const d = sulco['a' + e] - sulco[e]; sulco[e] += d * ks; if (Math.abs(d) > (e === 'f' ? 0.004 : 0.3)) vivo = true; }
      for (const b of bandeja) { if (b.ent < 1) { b.ent = Math.min(1, b.ent + dt * (op.calmo() ? 8 : 3.6)); vivo = true; } const d = (b.sobre ? 1 : 0) - b.h; b.h += d * Math.min(1, dt * 15); if (Math.abs(d) > 0.01) vivo = true; }
      const T = TOM[modo]; for (let i = 0; i < 3; i++) { const d = T[i] - tom[i]; tom[i] += d * Math.min(1, dt * 4); if (Math.abs(d) > 0.002) vivo = true; }
      return vivo;
    }
    function desenhar() {
      const calmo = op.calmo(), camadas = []; let berco = null, f = 0;
      if (modo === 'inicio') camadas.push(...demoI.camadas(P), ...demoC.camadas(P));
      else { const m = mesa(), c = m.camadas(P), naMao = m.mao || (m === ion && ion.pecas.some(p => p.caindo || p.saindo)); if (m === ion) { const b = ion.berco(); berco = b.r; f = b.f; } if (naMao) camadas.push(...desenharBandeja(), ...c); else camadas.push(...c, ...desenharBandeja()); }
      P.quadro({ t: calmo ? 0 : t, camadas, tom, sol: 1, deriva: calmo ? [0, 0] : [t * 1.5, t * 0.6], sulco: [sulco.x, sulco.y, sulco.w, sulco.h], forcaSulco: sulco.f, raioSulco: Math.min(22, sulco.h / 2), berco, forcaBerco: f });
    }

    /* ---------- ritmo ---------- */
    let pedido = 0, ant = 0, manual = false, alterna = 0, soma = 0, cont = 0, sujo = true, espera = 0;
    function laco(agora) {
      pedido = 0; if (manual || caiu) return; const bruto = (agora - ant) / 1000; ant = agora; const dt = Math.min(0.05, Math.max(0.001, bruto));
      const vivo = passo(dt); if (op.quadro) op.quadro(dt);
      if (vivo || sujo || (!op.calmo() && (alterna ^= 1))) { desenhar(); sujo = false; } /* parado, só a luz anda: meio ritmo basta */
      /* Placa lenta: diminui a resolução do desenho, nunca o texto da página. */
      if (vivo && bruto < 0.2) { soma += bruto; if (++cont === 45) { const m = soma / cont; soma = cont = 0; if (m > 0.030 && q > 0.62 && ++espera > 1) { q = Math.max(0.62, q * 0.85); espera = 0; tamanho(); sujo = true; } else if (m < 0.030) espera = 0; } }
      if (vivo || !op.calmo()) pedir();
    }
    function pedir() { if (!pedido && !manual && !caiu) pedido = requestAnimationFrame(laco); }
    function acordar() { sujo = true; if (!pedido) { ant = performance.now(); pedir(); } }

    tela.addEventListener('webglcontextlost', e => { e.preventDefault(); caiu = true; });
    tela.addEventListener('webglcontextrestored', () => { P = window.criarPintor(tela); caiu = false; tamanho(); acordar(); });

    const C = {
      ion, cov, get P() { return P; }, get modo() { return modo; }, get mesa() { return mesa(); }, acordar, medirBandeja: () => { medirBandeja(); acordar(); },
      modoPara(m) { modo = m; acordar(); },
      /* Diz onde fica cada coisa na tela. */
      areas(a) { tamanho(); if (a.mesa) { ion.area(a.mesa); cov.area(a.mesa); } if (a.demoI) demoI.area(a.demoI); if (a.demoC) { demoC.revelada.area = a.demoC; demoC.area(a.demoC); } if (a.sulco) { Object.assign(sulco, { ax: a.sulco.x, ay: a.sulco.y, aw: a.sulco.w, ah: a.sulco.h }); if (sulco.novo) { Object.assign(sulco, { x: a.sulco.x, y: a.sulco.y, w: a.sulco.w, h: a.sulco.h }); sulco.novo = false; } } medirBandeja(); acordar(); },
      bandeja(lista, faixa) {
        bandeja = lista.map((b, i) => { const o = Object.assign({ x: 0, y: 0, h: 0, sobre: false, ent: -i * (lista.length > 12 ? 0.03 : 0.14), vis: true }, b);
          if (b.tipo === 'atomo') { const A = Q.ATOMOS[b.id], pares = Math.max(0, (A.v - A.lig[0]) / 2), sos = A.lig[0]; o.e = []; for (let k = 0; k < sos + pares; k++) o.e.push([k < sos ? 1 : 2, LADOS[k % 4]]); }
          b.el.addEventListener('pointerenter', () => { o.sobre = true; acordar(); }); b.el.addEventListener('pointerleave', () => { o.sobre = false; acordar(); }); b.el.addEventListener('focus', () => { o.sobre = b.el.matches(':focus-visible'); acordar(); }); b.el.addEventListener('blur', () => { o.sobre = false; acordar(); }); return o; });
        clipe = faixa || null; medirBandeja(); acordar();
      },
      clipe(c) { clipe = c; },
      sulcoSim(v) { sulco.af = v ? 1 : 0; acordar(); },
      daBandeja: id => { const b = bandeja.find(x => x.id === id && x.vis); return b ? { x: b.x, y: b.y, u: b.u || 40 } : null; },
      foco(lado) { foco.i = lado === 'ionico' ? 1 : 0; foco.c = lado === 'covalente' ? 1 : 0; acordar(); },
      refazLetras() { P.apagarLetras(); acordar(); },
      miniIonica(ids, w, h, dens) {
        const n = Q.composto(ids).pos, T = 1.22, U = n > 3 ? h / (4 * T) : n > 1 ? h / (3 * T) : h / (4 * T), pecas = [], base = [], fila = { 1: 0, '-1': 0 }; ids.forEach(id => { const i = Q.IONS[id]; base.push({ id, dx: (fila[i.sinal] + i.q / 2 - n / 2) * U, dy: -i.sinal * T * U / 2 }); fila[i.sinal] += i.q; }); base.sort((a, b) => a.dy - b.dy);
        const tw = n * U, th = 2 * T * U; for (let j = -3; j <= 3; j++) for (let i = -4; i <= 4; i++) { const v = (i + j) & 1 ? -1 : 1; for (const b of (v < 0 ? base.slice().reverse() : base)) { const x = w / 2 + i * tw + v * b.dx, y = h / 2 + j * th + v * b.dy; if (x > -tw && x < w + tw && y > -th && y < h + th) pecas.push(pinta(P, b.id, x, y, U, T, { giro: v < 0 ? Math.PI : 0, letra: 0, forca: 1 })); } }
        return P.miniatura({ t: 0, sol: 0, esc: 1, forcaSulco: 0, camadas: [{ pecas }] }, w, h, dens);
      },
      miniCovalente(m, w, h, dens) { const c = window.criarMesaCovalente(mudo); c.area({ x: 0, y: 0, w, h }); c.montar(m); c.revelada.area = { x: w * 0.02, y: h * 0.02, w: w * 0.96, h: h * 0.96 }; return P.miniatura({ t: 0, sol: 0, esc: 1, forcaSulco: 0, tom: [1.02, 1.04, 1.03], camadas: c.camadas(P) }, w, h, dens); },
      /* só para testes */
      teste: { manual(v) { manual = v; if (!v) acordar(); }, passo(dt, n) { for (let i = 0; i < (n || 1); i++) { passo(dt); if (op.quadro) op.quadro(dt); } desenhar(); }, get q() { return q; }, fixarQ(v) { q = v; tamanho(); acordar(); }, demoC, demoI, tempo: () => t, desenhar }
    };
    P.preparar(); tamanho(); return C;
  };
})();
