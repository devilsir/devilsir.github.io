/* Mesa iônica: cátions numa fileira, ânions na outra. A largura da peça é a carga;
   quando as duas fileiras têm o mesmo tamanho, a carga é zero. */
(function () {
  'use strict';
  const Q = window.Quimica, MAX = 16;
  const preso = (x, a, b) => Math.max(a, Math.min(b, x));
  const volta = t => { const c = 1.45; t = preso(t, 0, 1) - 1; return 1 + (c + 1) * t * t * t + c * t * t; };
  const suave = t => { t = preso(t, 0, 1); return t * t * (3 - 2 * t); };

  /* Dados fixos de uma peça para o pintor. */
  function pinta(P, id, x, y, u, T, extra) {
    const i = Q.IONS[id], maior = i.f.length > 4;
    return Object.assign({ x, y, u, T, n: i.q, sinal: i.sinal, cor: i.cor, motivo: i.motivo, rotulo: P.escrever(i.f, Q.textoCarga(i.carga)), largura: Math.min(i.q * 0.93, maior ? 1.9 : 1.42), forca: 0.13 }, extra);
  }

  window.criarMesaIonica = function (amb) {
    const pecas = [], po = []; let area = { x: 0, y: 0, w: 100, h: 100 }, mao = null, mural = null, cont = 0, pulso = -1, berco = { x: 0, y: 0, w: 0, h: 0, f: 0 }, folga = 0;
    let L = { u: 80, T: 1.22, vert: false, cx: 0, cy: 0, n: 2 };

    const fila = s => pecas.filter(p => p.sinal === s && !p.saindo && !(p === mao && !mao.dentro));
    const soma = f => f.reduce((a, p) => a + p.n, 0);
    const ids = () => pecas.filter(p => !p.saindo && p !== mao).map(p => p.id);

    /* Onde cada peça deve ficar. */
    function arrumar() {
      const c = fila(1), a = fila(-1), sc = soma(c), sa = soma(a), n = Math.max(sc, sa), vazio = n === 0, ref = Math.max(n, 2), A = mural ? mural.area : area;
      const vert = !M.deitada && A.h > A.w * 1.02 && A.w < 620, T = vert ? 2.0 : 1.22; let u;
      if (mural) u = mural.u;
      else if (vert) u = Math.min(78, A.h * 0.97 / ref, A.w * 0.95 / (2 * T)); else u = Math.min(M.maior || 108, A.w * 0.96 / ref, A.h * 0.94 / (2 * T + 0.1));
      L = { u, T, vert, n: vazio ? 3 : n, cx: A.x + A.w / 2, cy: A.y + A.h / 2 };
      const ini = -L.n * u / 2, meio = T * u / 2 + folga * u * 0.5;
      for (const [f, s] of [[c, 1], [a, -1]]) {
        let k = 0; for (const p of f) {
          const m = ini + (k + p.n / 2) * u; k += p.n;
          p.ax = vert ? L.cx - s * meio : L.cx + m; p.ay = vert ? L.cy + m : L.cy - s * meio; p.au = u;
        }
      }
      const g = 9, w = vert ? 2 * T * u : L.n * u, h = vert ? L.n * u : 2 * T * u;
      Object.assign(berco, { ax: L.cx - w / 2 - g, ay: L.cy - h / 2 - g, aw: w + 2 * g, ah: h + 2 * g }); if (!berco.w) { berco.x = berco.ax; berco.y = berco.ay; berco.w = berco.aw; berco.h = berco.ah; }
    }

    function nova(id, x, y, u) {
      const i = Q.IONS[id], p = { k: ++cont, id, n: i.q, sinal: i.sinal, x, y, u, vx: 0, vy: 0, vu: 0, alto: 0.7, tx: 0, ty: 0, ax: x, ay: y, au: u, caindo: true, brilho: 0, alfa: 1 };
      pecas.push(p); return p;
    }
    const cabe = id => soma(fila(Q.IONS[id].sinal)) + Q.IONS[id].q <= MAX;

    function poeira(x, y, n, forca) {
      if (amb.calmo()) return;
      for (let k = 0; k < n; k++) { const a = Math.random() * 6.283, v = (30 + Math.random() * 90) * forca; po.push({ x: x + (Math.random() - 0.5) * 30, y: y + (Math.random() - 0.5) * 6, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6 - 14, r: 2 + Math.random() * 5, vida: 0, dura: 0.45 + Math.random() * 0.5, tipo: 3, cor: [0.93, 0.92, 0.88] }); }
    }

    const M = {
      pecas, ids, get mao() { return mao; }, get mural() { return mural; }, get n() { return pecas.filter(p => !p.saindo).length; }, get layout() { return L; }, cabe,
      area(a) { area = a; arrumar(); },
      /* Peça sai da bandeja e voa sozinha para o fim da fileira. */
      por(id, de) { const p = nova(id, de.x, de.y, de.u); arrumar(); return p; },
      naMao(id, de) { const p = nova(id, de.x, de.y, de.u); mao = p; p.dentro = false; p.dx = 0; p.dy = 0; p.nasceu = true; return p; },
      achar(x, y) {
        if (mural) return null;
        for (let i = pecas.length - 1; i >= 0; i--) { const p = pecas[i]; if (p.saindo) continue; const a = p.n * p.u / 2, b = L.T * p.u / 2, w = L.vert ? b : a, h = L.vert ? a : b; if (Math.abs(x - p.x) <= w && Math.abs(y - p.y) <= h) return p; }
        return null;
      },
      pegar(p, x, y) { mao = p; p.dentro = true; p.dx = p.x - x; p.dy = p.y - y; p.nasceu = false; },
      /* Leva a peça e abre espaço na fileira onde ela vai cair. */
      mover(x, y) {
        if (!mao) return; const p = mao; p.mx = x + p.dx; p.my = y + p.dy; p.dx *= 0.9; p.dy *= 0.9;
        const m = 40, dentro = x > area.x - m && x < area.x + area.w + m && y > area.y - m && y < area.y + area.h + m;
        if (dentro) {
          const f = pecas.filter(o => o.sinal === p.sinal && !o.saindo && o !== p); let i = f.length;
          for (let k = 0; k < f.length; k++) if (L.vert ? p.my < f[k].ay : p.mx < f[k].ax) { i = k; break; }
          pecas.splice(pecas.indexOf(p), 1); const antes = f[i]; if (antes) pecas.splice(pecas.indexOf(antes), 0, p); else pecas.push(p);
        }
        p.dentro = dentro; arrumar();
      },
      /* true = ficou na mesa; false = foi devolvida. */
      soltar() {
        if (!mao) return false; const p = mao, ok = p.dentro; mao = null; p.caindo = true;
        if (ok) { arrumar(); return true; } M.tirar(p); return false;
      },
      cancelar() { if (mao) { const p = mao; if (p.nasceu) { mao = null; M.tirar(p); } else { p.dentro = true; M.soltar(); } } },
      tirar(p, para) { if (p === mao) mao = null; p.saindo = 0.0001; const d = para || { x: p.x, y: area.y + area.h + 220, u: p.u * 0.7 }; p.ax = d.x; p.ay = d.y; p.au = d.u; arrumar(); },
      limpar(para) { if (mural && mural.saindo && !mural.guarda) pecas.length = 0; for (const p of pecas) if (!p.saindo) { p.saindo = 0.0001; const d = para ? para(p) : null; p.ax = d ? d.x : p.x; p.ay = d ? d.y : p.y + 260; p.au = d ? d.u : p.u * 0.7; } mao = null; mural = null; arrumar(); },
      repor(lista) {
        const tem = pecas.filter(p => !p.saindo); mao = null;
        const novas = lista.map(id => { const k = tem.findIndex(p => p.id === id); if (k >= 0) return tem.splice(k, 1)[0]; const p = nova(id, area.x + area.w / 2, area.y + area.h + 160, L.u * 0.7); pecas.pop(); return p; });
        tem.forEach(p => { p.saindo = 0.0001; p.ax = p.x; p.ay = p.y + 260; }); const fora = pecas.filter(p => p.saindo); pecas.length = 0; pecas.push(...fora, ...novas); arrumar();
      },
      /* Põe as peças já montadas, sem voo (tela inicial e miniaturas). */
      montar(lista) { pecas.length = 0; mural = null; mao = null; lista.forEach(id => nova(id, 0, 0, 1)); arrumar(); pecas.forEach(p => { p.x = p.ax; p.y = p.ay; p.u = p.au; p.alto = 0; p.caindo = false; }); berco.x = berco.ax; berco.y = berco.ay; berco.w = berco.aw; berco.h = berco.ah; },
      folga(f) { if (Math.abs(f - folga) > 0.001) { folga = f; arrumar(); } },
      brilhar() { pulso = 0; },

      /* O conjunto vira o módulo de um painel: a fórmula é a menor parte que se repete. */
      revelar(areaMural, W, H) {
        const n = Math.max(soma(fila(1)), 1), vert = areaMural.h > areaMural.w * 1.02 && areaMural.w < 620, T = vert ? 2.0 : 1.22;
        const cabeU = vert ? Math.min(areaMural.h * 0.9 / n, areaMural.w * 0.72 / (2 * T)) : Math.min(areaMural.w * 0.9 / n, areaMural.h * 0.86 / (2 * T));
        mural = { t: 0, area: areaMural, u: Math.min(cabeU, vert ? 46 : 74), W, H, copias: [], saindo: 0 }; arrumar();
        const tw = L.vert ? 2 * L.T * L.u : L.n * L.u, th = L.vert ? L.n * L.u : 2 * L.T * L.u; mural.tw = tw; mural.th = th;
        const i0 = -Math.ceil(L.cx / tw + 0.6), i1 = Math.ceil((W - L.cx) / tw + 0.6), j0 = -Math.ceil(L.cy / th + 0.6), j1 = Math.ceil((H - L.cy) / th + 0.6);
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (i || j) mural.copias.push({ i, j, d: Math.hypot(i * tw, j * th), vira: (i + j) & 1 });
        mural.fim = Math.max(...mural.copias.map(c => c.d)) / 1250 + 1.15; mao = null; pulso = 0; return mural;
      },
      desfazerMural(guarda) { if (mural) { mural.saindo = 0.0001; mural.guarda = !!guarda; } },

      passo(dt) {
        let vivo = !!mao || po.length > 0; const calmo = amb.calmo(), K = calmo ? 260 : 210, C = calmo ? 32 : 19;
        if (mural) {
          const antes = mural.t; mural.t += dt; if (mural.t < mural.fim) vivo = true;
          if (mural.saindo) { mural.saindo += dt; vivo = true; if (mural.saindo > 0.45) { if (!mural.guarda) pecas.length = 0; mural = null; arrumar(); } }
          else if (!calmo && mural.t > 0.6 && mural.t < mural.fim - 0.3 && Math.floor(antes * 17) !== Math.floor(mural.t * 17)) amb.som('azulejo');
        }
        if (pulso >= 0) { pulso += dt; vivo = true; if (pulso > 1.1) pulso = -1; }
        for (let i = pecas.length - 1; i >= 0; i--) {
          const p = pecas[i]; let ax = p.ax, ay = p.ay, au = p.au, alto = 0;
          if (p === mao) { ax = p.mx == null ? p.x : p.mx; ay = p.my == null ? p.y : p.my; au = L.u; alto = 1; }
          if (p.saindo) { p.saindo += dt; p.alfa = 1 - suave((p.saindo - 0.12) / 0.26); vivo = true; if (p.saindo > 0.4) { pecas.splice(i, 1); continue; } }
          const passos = Math.max(1, Math.ceil(dt / 0.009)), h = dt / passos, kk = p === mao ? 620 : K, cc = p === mao ? 46 : C;
          for (let s = 0; s < passos; s++) { p.vx += ((ax - p.x) * kk - p.vx * cc) * h; p.vy += ((ay - p.y) * kk - p.vy * cc) * h; p.vu += ((au - p.u) * 240 - p.vu * 30) * h; p.x += p.vx * h; p.y += p.vy * h; p.u += p.vu * h; }
          const longe = Math.hypot(ax - p.x, ay - p.y), vel = Math.hypot(p.vx, p.vy);
          if (p.caindo && p !== mao) { alto = preso(longe / 90, 0, 0.8); if (longe < 7 && !p.saindo) { p.caindo = false; const y = L.vert ? p.y : p.y + p.sinal * L.T * L.u / 2, x = L.vert ? p.x + p.sinal * L.T * L.u / 2 : p.x; poeira(x, y, 5 + p.n * 3, 1); amb.som('encaixe', p.n, p.sinal); if (!calmo) for (const o of pecas) if (o !== p && !o.saindo && o !== mao) { const D = Math.hypot(o.x - p.x, o.y - p.y) || 1; if (D < 190) { o.vx += (o.x - p.x) / D * 46; o.vy += (o.y - p.y) / D * 46; } } } }
          p.alto += (alto - p.alto) * Math.min(1, dt * 13);
          const k = calmo ? 0 : 0.00052; p.tx += (preso(p.vx * k, -0.3, 0.3) - p.tx) * Math.min(1, dt * 14); p.ty += (preso(p.vy * k, -0.3, 0.3) - p.ty) * Math.min(1, dt * 14);
          if (longe > 0.25 || vel > 2 || Math.abs(au - p.u) > 0.05 || p.alto > 0.01) vivo = true;
        }
        const kb = Math.min(1, dt * 11); for (const e of ['x', 'y', 'w', 'h']) { const d = berco['a' + e] - berco[e]; berco[e] += d * kb; if (Math.abs(d) > 0.4) vivo = true; }
        const fb = mural || M.semBerco ? 0 : 1; berco.f += (fb - berco.f) * Math.min(1, dt * 7); if (Math.abs(fb - berco.f) > 0.01) vivo = true;
        for (let i = po.length - 1; i >= 0; i--) { const q = po[i]; q.vida += dt; if (q.vida > q.dura) { po.splice(i, 1); continue; } q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 1 - 3.4 * dt; q.vy *= 1 - 3.4 * dt; }
        return vivo;
      },

      /* Lista de desenho deste quadro. */
      camadas(P) {
        const base = [], alto = [], out = [], giro = L.vert ? -Math.PI / 2 : 0;
        const brilho = p => { if (pulso < 0) return 0; const k = ((L.vert ? p.y - L.cy : p.x - L.cx) / (L.n * L.u + 1) + 0.5) * 0.45; const t = (pulso - k) / 0.42; return t > 0 && t < 1 ? Math.sin(t * Math.PI) * 0.22 : 0; };
        const ordem = pecas.slice().sort((a, b) => L.vert ? b.sinal - a.sinal || a.y - b.y : b.sinal - a.sinal || a.x - b.x);
        for (const p of ordem) (p === mao || p.alto > 0.25 || p.saindo ? alto : base).push(pinta(P, p.id, p.x, p.y - p.alto * 9, p.u * (1 + p.alto * 0.05), L.T, { giro, alto: Math.max(0, p.alto), tx: p.tx, ty: p.ty, brilho: brilho(p), alfa: p.alfa * (mural && mural.saindo && !mural.guarda ? 1 - suave(mural.saindo / 0.3) : 1) }));
        if (mural && mural.t > 0.5) {
          const lista = [], fimT = mural.saindo ? 1 - suave(mural.saindo / 0.4) : 1, molde = pecas.filter(p => !p.saindo).map(p => ({ id: p.id, dx: p.ax - L.cx, dy: p.ay - L.cy, sinal: p.sinal }));
          molde.sort((a, b) => a.dy - b.dy || a.dx - b.dx);
          for (const c of mural.copias) {
            const t = (mural.t - 0.55 - c.d / 1250) / 0.44; if (t <= 0) continue; const s = amb.calmo() ? 1 : 0.62 + 0.38 * volta(t), a = preso(t * 2.6, 0, 1) * fimT, X = L.cx + c.i * mural.tw, Y = L.cy + c.j * mural.th, v = c.vira ? -1 : 1, inc = amb.calmo() ? 0 : (1 - preso(t, 0, 1)) * 0.55;
            for (const m of (c.vira ? molde.slice().reverse() : molde)) lista.push(pinta(P, m.id, X + v * m.dx * s, Y + v * m.dy * s, L.u * s, L.T, { giro: giro + (c.vira ? Math.PI : 0), letra: 0, forca: 1, alfa: a, tx: inc * Math.sign(c.i), ty: inc * Math.sign(c.j) }));
          }
          if (lista.length) out.push({ pecas: lista, semSombra: mural.t > mural.fim });
        }
        if (base.length) out.push({ pecas: base });
        if (po.length) out.push({ sprites: po.map(q => { const t = q.vida / q.dura; return { x: q.x, y: q.y, r: q.r * (1 + t * 1.6), cor: q.cor, a: (1 - t) * 0.55, tipo: q.tipo }; }) });
        if (alto.length) out.push({ pecas: alto });
        return out;
      },
      berco() { return { r: [berco.x, berco.y, berco.w, berco.h], f: preso(berco.f, 0, 1) }; },
      parado() { return !mao && pecas.every(p => !p.caindo); }
    };
    return M;
  };
  window.criarMesaIonica.pinta = pinta;
})();
