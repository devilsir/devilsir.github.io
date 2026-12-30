/* Mesa covalente: átomos de vidro. Perto, ligam; longe, soltam; toque na ligação, reforça.
   Quando a molécula se completa, ela sai do plano e toma a forma real no espaço. */
(function () {
  'use strict';
  const Q = window.Quimica, V = Q.V, MAX = 18;
  const preso = (x, a, b) => Math.max(a, Math.min(b, x)), suave = t => { t = preso(t, 0, 1); return t * t * (3 - 2 * t); };
  const AZUL = [0.09, 0.29, 0.86], AMBAR = [0.86, 0.47, 0.05], TINTA = [0.07, 0.19, 0.23];
  const dif = (a, b) => { let d = a - b; while (d > Math.PI) d -= 6.283185; while (d < -Math.PI) d += 6.283185; return d; };

  window.criarMesaCovalente = function (amb) {
    const at = [], li = []; let area = { x: 0, y: 0, w: 100, h: 100 }, cam = { x: 0, y: 0, e: 1, ax: 0, ay: 0, ae: 1, pronto: false }, mao = null, sel = null, alvo = null, cont = 0, rev = null, tempo = 0, dativa = false;

    const sx = x => area.x + area.w / 2 + (x - cam.x) * cam.e, sy = y => area.y + area.h / 2 + (y - cam.y) * cam.e;
    const mx = x => (x - area.x - area.w / 2) / cam.e + cam.x, my = y => (y - area.y - area.h / 2) / cam.e + cam.y;
    const vivos = () => at.filter(a => !a.saindo);
    function modelo(sem) { const l = vivos().filter(a => a !== sem), n = new Map(l.map((a, i) => [a, i])); return { l, m: { at: l.map(a => a.s), li: li.filter(x => n.has(x.a) && n.has(x.b)).map(x => ({ a: n.get(x.a), b: n.get(x.b), n: x.n, d: x.d })) }, n }; }
    const ligasDe = a => li.filter(l => l.a === a || l.b === a), outro = (l, a) => l.a === a ? l.b : l.a, entre = (a, b) => li.find(l => (l.a === a && l.b === b) || (l.a === b && l.b === a));

    /* Elétrons ao redor de cada átomo: pares livres e elétrons sozinhos. */
    function contarEletrons() {
      const { l, m } = modelo();
      l.forEach((a, i) => {
        const e = Q.eletrons(m, i); a.e = e; const quer = [];
        for (let k = 0; k < e.pares; k++) quer.push(2); for (let k = 0; k < e.sos; k++) quer.push(1);
        const tem = a.g, novo = [];
        for (const t of quer) { const k = tem.findIndex(g => g.t === t); if (k >= 0) novo.push(tem.splice(k, 1)[0]); else { const r = tem.length ? tem.shift() : null; novo.push({ t, a: r ? r.a : Math.random() * 6.283, v: 0, nasc: r ? 1 : 0 }); } }
        a.g = novo;
      });
    }
    function novo(s, x, y) { const a = { k: ++cont, s, x, y, z: 0, vx: 0, vy: 0, r: Q.ATOMOS[s].r, g: [], e: null, cresce: 0.4, vc: 0, alto: 0.8, saindo: 0, alfa: 1, bate: 0 }; at.push(a); return a; }

    /* Junta mais um par entre a e b. Devolve o tipo, ou null se não dá. */
    function ligar(a, b) {
      const { m, n } = modelo(); if (!n.has(a) || !n.has(b)) return null; const r = Q.podeLigar(m, n.get(a), n.get(b), dativa); if (!r) return null;
      let l = entre(a, b); if (!l) { l = { a, b, n: 0, d: 0, f: 0, pares: [] }; li.push(l); }
      const ponta = (x, o) => { const ang = Math.atan2(o.y - x.y, o.x - x.x); let g = null, d = 9; x.g.forEach(q => { if (q.t !== (r.d ? 2 : 1)) return; const k = Math.abs(dif(q.a, ang)); if (k < d) { d = k; g = q; } }); return g ? g.a : ang; };
      const d = r.d ? (l.a === a ? r.d : -r.d) : 0, doador = d > 0 ? l.a : d < 0 ? l.b : null;
      l.pares.push({ t: 0, de: doador ? [[doador, ponta(doador, doador === a ? b : a) - 0.16], [doador, ponta(doador, doador === a ? b : a) + 0.16]] : [[a, ponta(a, b)], [b, ponta(b, a)]], dat: !!d });
      l.n += r.n; if (d) l.d = d; l.bate = 1; a.bate = b.bate = 1; contarEletrons(); amb.som('vidro', Q.ordem(l)); return d ? 'dativa' : 'par';
    }
    function cortar(l) { const i = li.indexOf(l); if (i >= 0) li.splice(i, 1); }
    function soltarDe(a) { const l = ligasDe(a); l.forEach(cortar); contarEletrons(); return l.length; }

    /* Vizinho mais perto com quem dá para ligar. */
    function perto(a) {
      const { m, n } = modelo(); let melhor = null, d0 = Infinity;
      for (const b of vivos()) { if (b === a || entre(a, b)) continue; const d = Math.hypot(a.x - b.x, a.y - b.y) - (a.r + b.r); if (d < 34 && d < d0 && Q.podeLigar(m, n.get(a), n.get(b), dativa)) { d0 = d; melhor = b; } }
      return melhor;
    }

    /* ---------- forças no plano ---------- */
    function fisica(h) {
      const l = vivos();
      for (const a of l) { a.fx = 0; a.fy = 0; }
      const puxa = (a, b, d0, k, so) => { let dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d < 0.01) { dx = Math.cos(a.k); dy = Math.sin(a.k); d = 1; } if (so && d >= d0) return; const f = (d - d0) * k / d; a.fx += dx * f; a.fy += dy * f; b.fx -= dx * f; b.fy -= dy * f; };
      for (const x of li) { if (x.a.saindo || x.b.saindo) continue; puxa(x.a, x.b, Q.comp(x.a.s, x.b.s, Q.ordem(x)), 230); }
      for (const c of l) {
        const v = ligasDe(c).map(x => outro(x, c)); if (v.length < 2) continue;
        if (v.length === 2) { const dobra = c.e && c.e.pares > 0 ? (c.e.sos ? 2.35 : 1.95) : 3.14159, x = Math.hypot(v[0].x - c.x, v[0].y - c.y), y = Math.hypot(v[1].x - c.x, v[1].y - c.y); puxa(v[0], v[1], Math.sqrt(x * x + y * y - 2 * x * y * Math.cos(dobra)), 70); }
        else for (let i = 0; i < v.length; i++) for (let j = i + 1; j < v.length; j++) puxa(v[i], v[j], (v[i].r + c.r + v[j].r + c.r) * 0.99, 26, true);
      }
      for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) if (!entre(l[i], l[j])) { if ((l[i] === mao || l[j] === mao) && !(mao.preso)) continue; puxa(l[i], l[j], (l[i].r + l[j].r) * 1.16 + 6, 120, true); }
      for (const a of l) {
        if (a === mao) continue; a.vx = (a.vx + a.fx * h) * (1 - 7.5 * h); a.vy = (a.vy + a.fy * h) * (1 - 7.5 * h);
        const v = Math.hypot(a.vx, a.vy); if (v > 900) { a.vx *= 900 / v; a.vy *= 900 / v; } a.x += a.vx * h; a.y += a.vy * h;
      }
      if (!mao && li.length) { const { l: q, m } = modelo(); for (const g of Q.pecas(m)) { if (g.length < 2) continue; const G = g.map(k => q[k]), cx = G.reduce((s, a) => s + a.x, 0) / G.length, cy = G.reduce((s, a) => s + a.y, 0) / G.length; let sxx = 0, syy = 0, sxy = 0; for (const a of G) { const x = a.x - cx, y = a.y - cy; sxx += x * x; syy += y * y; sxy += x * y; } const f = Math.hypot(sxx - syy, 2 * sxy) / (sxx + syy + 1); if (f < 0.12) continue; let t = 0.5 * Math.atan2(2 * sxy, sxx - syy); if (area.h > area.w * 1.05) { t -= 1.5708; if (t < -1.5708) t += 3.14159; } const w = preso(-t * 2.4 * f, -1.1, 1.1) * h; for (const a of G) { const x = a.x - cx, y = a.y - cy; a.x -= y * w; a.y += x * w; a.g.forEach(e => { e.a += w; }); } } }
      /* elétrons procuram o lado vazio do átomo */
      for (const a of l) {
        const lig = ligasDe(a).map(x => { const o = outro(x, a); return Math.atan2(o.y - a.y, o.x - a.x); });
        for (const g of a.g) { let f = 0; const foge = (t, k) => { const d = dif(g.a, t), s = Math.abs(d) < 0.02 ? 0.02 * (Math.sin(a.k * 7 + g.t) > 0 ? 1 : -1) : d; f += k * Math.sign(s) / Math.max(0.16, Math.abs(s)); }; lig.forEach(t => foge(t, 1.25)); a.g.forEach(o => { if (o !== g) foge(o.a, 1); }); g.v = (g.v + preso(f, -8, 8) * 26 * h) * (1 - 8 * h); g.a += g.v * h; g.nasc = Math.min(1, g.nasc + h * 4); }
      }
    }
    function enquadrar() {
      const l = vivos().filter(a => a !== mao); if (!l.length || mao) return; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (const a of l) { const m = a.r + 16; x0 = Math.min(x0, a.x - m); x1 = Math.max(x1, a.x + m); y0 = Math.min(y0, a.y - m); y1 = Math.max(y1, a.y + m); }
      cam.ax = (x0 + x1) / 2; cam.ay = (y0 + y1) / 2; cam.ae = preso(Math.min(area.w * 0.94 / (x1 - x0), area.h * 0.94 / (y1 - y0)), 0.34, area.w < 520 ? 1.12 : 1.4);
    }

    /* ---------- forma no espaço ---------- */
    const girar = (R, p) => [0, 1, 2].map(i => R[i][0] * p[0] + R[i][1] * p[1] + R[i][2] * p[2]);
    const vezes = (A, B) => A.map(l => [0, 1, 2].map(j => l[0] * B[0][j] + l[1] * B[1][j] + l[2] * B[2][j]));
    function eixo(w) { const a = V.len(w); if (a < 1e-7) return [[1, 0, 0], [0, 1, 0], [0, 0, 1]]; const [x, y, z] = w.map(k => k / a), c = Math.cos(a), s = Math.sin(a), t = 1 - c; return [[t * x * x + c, t * x * y - s * z, t * x * z + s * y], [t * x * y + s * z, t * y * y + c, t * y * z - s * x], [t * x * z - s * y, t * y * z + s * x, t * z * z + c]]; }
    function encostar(P3, P2) { /* gira a forma 3D até ela lembrar o desenho plano */
      let R = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], I = P3.reduce((s, p) => s + V.dot(p, p), 0) || 1;
      let melhor = R, m0 = -1e18; for (const ini of [[0, 0, 0], [1.6, 0, 0], [0, 1.6, 0], [0, 0, 1.6], [0, 0, 3.1], [2.2, 2.2, 0]]) {
        R = eixo(ini); for (let k = 0; k < 90; k++) { const t = [0, 0, 0]; P3.forEach((p, i) => { const c = V.cross(girar(R, p), P2[i]); for (let e = 0; e < 3; e++) t[e] += c[e]; }); R = vezes(eixo(t.map(x => x * 2.2 / I)), R); }
        const s = P3.reduce((q, p, i) => q + V.dot(girar(R, p), P2[i]), 0); if (s > m0) { m0 = s; melhor = R; }
      } return melhor;
    }
    function prepararForma(l, m, ang) {
      const g = Q.geometria(m), cx = l.reduce((s, a) => s + a.x, 0) / l.length, cy = l.reduce((s, a) => s + a.y, 0) / l.length;
      const R = encostar(g.pos, l.map(a => [a.x - cx, a.y - cy, 0])); let raio = 0; g.pos.forEach((p, i) => { raio = Math.max(raio, V.len(p) + l[i].r + 8); });
      let arco = null; if (ang && /^[\u2248\d,]+°$/.test(ang)) for (let c = 0; c < l.length && !arco; c++) { const v = Q.vizinhos(m, c); if (v.length < 2) continue; let menor = 9, par = null; for (let i = 0; i < v.length; i++) for (let j = i + 1; j < v.length; j++) { const a = Q.angulo(m, c, v[i], v[j]) || 90; if (Math.abs(a - parseFloat(ang.replace('\u2248', '').replace(',', '.'))) < 2.6 && menor === 9) { menor = a; par = [v[i], v[j]]; } } if (par) arco = { c, par, txt: ang }; }
      return { g, R, raio, arco, cx, cy };
    }

    const M = {
      at, li, MAX, get mao() { return mao; }, get sel() { return sel; }, get revelada() { return rev; }, get n() { return vivos().length; }, get alvo() { return alvo; },
      area(a) { area = a; enquadrar(); if (!cam.pronto) { cam.e = cam.ae; cam.x = cam.ax; cam.y = cam.ay; cam.pronto = true; } },
      dativa(v) { dativa = !!v; }, modelo, contarEletrons,
      cheia: () => vivos().length >= MAX,
      /* Átomo entra num canto livre da mesa, sem se ligar a ninguém. */
      por(s, de, junto) {
        const a = novo(s, mx(de.x), my(de.y)); a.cresce = 0.6; a.deX = a.x; contarEletrons(); const l = vivos().filter(o => o !== a); let q = [cam.ax, cam.ay];
        if (junto) { /* direção mais vazia ao redor do átomo escolhido */ let melhor = -1; for (let k = 0; k < 24; k++) { const t = k * 0.2618 + 0.13, p = [junto.x + Math.cos(t) * (junto.r + a.r) * 1.05, junto.y + Math.sin(t) * (junto.r + a.r) * 1.05]; const d = Math.min(400, ...l.filter(o => o !== junto).map(o => Math.hypot(o.x - p[0], o.y - p[1]))); if (d > melhor + 2) { melhor = d; q = p; } } }
        else if (l.length) { const R = Math.max(...l.map(o => Math.hypot(o.x - cam.ax, o.y - cam.ay) + o.r)); let melhor = 1e9; for (let r = 0; r <= R + a.r * 2 + 80; r += 24) for (let k = 0; k < 20; k++) { const t = k * 0.31416 + r * 0.01, p = [cam.ax + Math.cos(t) * r * 1.35, cam.ay + Math.sin(t) * r * 0.8]; if (l.every(o => Math.hypot(o.x - p[0], o.y - p[1]) > (o.r + a.r) * 1.22 + 12)) { if (r < melhor) { melhor = r; q = p; } break; } } }
        a.voa = { t: 0, x0: a.x, y0: a.y, x: q[0], y: q[1], junto }; return a;
      },
      naMao(s, de) { const a = novo(s, mx(de.x), my(de.y)); a.nasceu = true; contarEletrons(); M.pegar(a, de.x, de.y); return a; },
      achar(x, y) { if (rev) return null; const X = mx(x), Y = my(y); let m = null, d0 = 1e9; for (const a of vivos()) { const d = Math.hypot(a.x - X, a.y - Y) - Math.max(a.r, 25 / cam.e); if (d < 0 && d < d0) { d0 = d; m = a; } } return m; },
      acharLigacao(x, y) {
        if (rev) return null; const X = mx(x), Y = my(y); let m = null, d0 = Math.max(19, 22 / cam.e);
        for (const l of li) { const dx = l.b.x - l.a.x, dy = l.b.y - l.a.y, D = Math.hypot(dx, dy) || 1, t = ((X - l.a.x) * dx + (Y - l.a.y) * dy) / D, meio = (l.a.r + (D - l.b.r)) / 2; const d = Math.hypot((t - meio) * 0.9, ((X - l.a.x) * dy - (Y - l.a.y) * dx) / D); if (d < d0) { d0 = d; m = l; } } M.distLigacao = d0; return m;
      },
      /* O que o dedo quis tocar: ligação e átomo se encostam, então vale o centro mais próximo. */
      tocado(x, y) {
        const a = M.achar(x, y), l = M.acharLigacao(x, y); if (!l || !a) return { a, l };
        return M.distLigacao < Math.hypot(a.x - mx(x), a.y - my(y)) * 0.85 ? { a: null, l } : { a, l: null };
      },
      pegar(a, x, y) { mao = a; a.dx = a.x - mx(x); a.dy = a.y - my(y); a.ox = a.x; a.oy = a.y; a.preso = ligasDe(a).length > 0; a.rompeu = 0; a.vx = a.vy = 0; },
      mover(x, y) {
        const a = mao; if (!a) return; const X = mx(x) + a.dx, Y = my(y) + a.dy; a.dx *= 0.93; a.dy *= 0.93; a.fora = y > area.y + area.h + 26 || y < area.y - 60 || x < area.x - 40 || x > area.x + area.w + 40;
        if (a.preso) { const d = Math.hypot(X - a.ox, Y - a.oy); if (d > a.r * 1.25) { a.preso = false; a.rompeu = soltarDe(a); amb.som('solta'); } else { a.x = a.ox + (X - a.ox) * 0.5; a.y = a.oy + (Y - a.oy) * 0.5; return; } }
        a.x = X; a.y = Y; alvo = a.fora ? null : perto(a);
        if (alvo) { const d = Math.hypot(a.x - alvo.x, a.y - alvo.y) || 1, D = Q.comp(a.s, alvo.s, 1), k = 0.4 * (D - d) / d; a.x += (a.x - alvo.x) * k; a.y += (a.y - alvo.y) * k; }
      },
      /* Devolve o que aconteceu: 'ligou', 'soltou', 'fora' ou 'nada'. */
      soltar() {
        const a = mao; if (!a) return 'nada'; const b = alvo; mao = null; alvo = null; const rompeu = a.rompeu; a.nasceu = false; a.preso = false;
        if (a.fora) { a.fora = false; M.tirar(a); return 'fora'; } if (b && ligar(a, b)) return 'ligou'; amb.som('pousa'); return rompeu ? 'soltou' : 'nada';
      },
      cancelar() { if (!mao) return; const a = mao; mao = null; alvo = null; if (a.nasceu) M.tirar(a); },
      escolher(a) { sel = a; }, ligar,
      /* Toque na ligação: mais um par; quando não dá mais, volta à simples. */
      reforcar(l) { const r = ligar(l.a, l.b); if (r) return r; if (Q.ordem(l) > 1) { const n = Q.ordem(l); l.n = 1; l.d = 0; l.pares.length = 1; if (l.pares[0].dat) l.pares[0].dat = false; l.bate = 1; contarEletrons(); amb.som('solta'); return 'simples' + n; } return null; },
      cortar(l) { cortar(l); contarEletrons(); amb.som('solta'); },
      tirar(a) { if (sel === a) sel = null; if (mao === a) mao = null; ligasDe(a).forEach(cortar); a.saindo = 0.0001; contarEletrons(); },
      limpar() { li.length = 0; at.forEach(a => { if (!a.saindo) a.saindo = 0.0001; }); sel = mao = alvo = null; rev = null; },
      foto() { const { l, m } = modelo(); return { at: l.map(a => [a.s, a.x, a.y]), li: m.li }; },
      repor(f) {
        const tem = vivos(); li.length = 0; sel = mao = alvo = rev = null; const l = f.at.map(([s, x, y]) => { const k = tem.findIndex(a => a.s === s); let a; if (k >= 0) a = tem.splice(k, 1)[0]; else { a = novo(s, x, y); } a.x = x; a.y = y; a.voa = null; a.vx = a.vy = 0; return a; });
        tem.forEach(a => { a.saindo = 0.0001; }); f.li.forEach(x => li.push({ a: l[x.a], b: l[x.b], n: x.n, d: x.d, f: 0.4, bate: 0, pares: Array.from({ length: x.n + Math.abs(x.d) }, (_, i) => ({ t: 1, dat: i >= x.n })) })); contarEletrons();
      },
      /* Monta uma molécula pronta (tela inicial e miniaturas). */
      montar(m, ang) {
        at.length = 0; li.length = 0; mao = sel = alvo = rev = null; m.at.forEach((s, i) => { const a = novo(s, Math.cos(i * 2.4) * 40 * Math.sqrt(i), Math.sin(i * 2.4) * 40 * Math.sqrt(i)); a.cresce = 1; a.alto = 0; });
        m.li.forEach(x => li.push({ a: at[x.a], b: at[x.b], n: x.n, d: x.d, f: 1, bate: 0, pares: Array.from({ length: x.n + Math.abs(x.d) }, (_, i) => ({ t: 1, dat: i >= x.n })) })); contarEletrons();
        const F = prepararForma(at, m, ang); rev = Object.assign(F, { l: at.slice(), t: 9, area, solta: 0 }); return rev;
      },
      revelar(areaRev, ang) {
        const { l, m } = modelo(), g = Q.pecas(m).sort((a, b) => b.length - a.length)[0], sub = Q.recorte(m, g), la = g.map(i => l[i]); sel = null; mao = null;
        rev = Object.assign(prepararForma(la, sub, ang), { l: la, t: 0, area: areaRev, solta: 0 }); return rev;
      },
      girarMao(dx, dy) { if (rev) { rev.R = vezes(eixo([-dy * 0.0085, dx * 0.0085, 0]), rev.R); rev.solta = 1.6; } },
      voltar() { if (rev) { const f = rev; rev = null; f.l.forEach(a => { a.vx = a.vy = 0; }); enquadrar(); } },
      pos: a => ({ x: sx(a.x), y: sy(a.y), r: a.r * cam.e }), get escala() { return cam.e; },
      quieta: () => !mao && vivos().every(a => !a.voa),

      passo(dt) {
        tempo += dt; const calmo = amb.calmo();
        for (const a of at) if (a.voa) {
          const v = a.voa; v.t += dt / (calmo ? 0.16 : 0.34); const k = suave(v.t); a.x = v.x0 + (v.x - v.x0) * k; a.y = v.y0 + (v.y - v.y0) * k - Math.sin(k * 3.14) * 26; a.vx = a.vy = 0;
          if (v.t >= 1) { a.voa = null; if (v.junto && !v.junto.saindo && ligar(a, v.junto)) amb.mudou(); else { amb.som('pousa'); if (!v.junto) amb.mudou(); } }
        }
        if (!rev) { const n = Math.max(1, Math.ceil(dt / 0.008)); const voando = new Map(at.filter(a => a.voa).map(a => [a, [a.x, a.y]])); for (let i = 0; i < n; i++) fisica(dt / n); voando.forEach((p, a) => { a.x = p[0]; a.y = p[1]; }); enquadrar(); }
        else { rev.t += dt; rev.solta = Math.max(0, rev.solta - dt); const f = calmo ? 0 : suave((rev.t - 0.6) / 1.6) * (1 - Math.min(1, rev.solta)); rev.bal = (rev.bal || 0) + (f - (rev.bal || 0)) * Math.min(1, dt * 4); rev.fase = (rev.fase || 0) + dt; rev.V = vezes(eixo([Math.sin(rev.fase * 0.47) * 0.16 * rev.bal, Math.sin(rev.fase * 0.62) * 0.72 * rev.bal, 0]), rev.R); }
        const kc = Math.min(1, dt * (calmo ? 12 : 5.5)); cam.x += (cam.ax - cam.x) * kc; cam.y += (cam.ay - cam.y) * kc; cam.e += (cam.ae - cam.e) * kc;
        for (let i = at.length - 1; i >= 0; i--) {
          const a = at[i]; a.vc += ((1 - a.cresce) * 260 - a.vc * (calmo ? 32 : 15)) * Math.min(dt, 0.02); a.cresce += a.vc * Math.min(dt, 0.02); a.bate = Math.max(0, a.bate - dt * 2.6);
          a.alto += ((a === mao || a.voa ? 0.75 : 0) - a.alto) * Math.min(1, dt * 11); if (a.saindo) { a.saindo += dt; a.alfa = 1 - suave(a.saindo / 0.24); if (a.saindo > 0.26) at.splice(i, 1); }
        }
        for (const l of li) { l.f += (1 - l.f) * Math.min(1, dt * 7); l.bate = Math.max(0, (l.bate || 0) - dt * 2.2); for (const p of l.pares) p.t = Math.min(1, p.t + dt / 0.36); }
        return true; // vidro sempre vive: os elétrons sozinhos pulsam
      },
      mexendo() { return !!mao || (rev ? rev.t < 2.6 || rev.solta > 0 : false) || Math.abs(cam.ae - cam.e) > 0.002 || Math.hypot(cam.ax - cam.x, cam.ay - cam.y) > 0.3 || at.some(a => a.voa || a.saindo || a.bate > 0 || Math.abs(1 - a.cresce) > 0.005 || (!rev && Math.hypot(a.vx, a.vy) > 1.5) || (!rev && a.g.some(g => Math.abs(g.v) > 0.03 || g.nasc < 1))) || li.some(l => l.bate > 0 || l.f < 0.995 || l.pares.some(p => p.t < 1)); },

      camadas(P) {
        const calmo = amb.calmo(), pt = new Map(), arco = [], atomos = [], pares = [], contas = [], letras = [], fundo = []; let e = cam.e, k = 0, dir3 = null; M.rotuloAngulo = null;
        if (rev) {
          k = calmo ? suave(rev.t / 0.35) : suave((rev.t - 0.12) / 0.95); const A = rev.area, e3 = Math.min(A.w * 0.47 / rev.raio, A.h * 0.47 / rev.raio, rev.maior || 2.25), cx = A.x + A.w / 2, cy = A.y + A.h / 2; e = cam.e + (e3 - cam.e) * k; dir3 = new Map();
          rev.l.forEach((a, i) => { const p = girar(rev.V || rev.R, rev.g.pos[i]); pt.set(a, { x: sx(a.x) + (cx + p[0] * e3 - sx(a.x)) * k, y: sy(a.y) + (cy + p[1] * e3 - sy(a.y)) * k, z: p[2] * e3 * k }); dir3.set(a, rev.g.pares[i].map(d => girar(rev.V || rev.R, d))); });
        }
        const idx = new Map(), some = a => rev && !pt.has(a) ? 1 - k : 1;
        for (const a of at) {
          const p = pt.get(a) || { x: sx(a.x), y: sy(a.y), z: a.alto * 60 }, puls = 1 + Math.sin(a.bate * 9) * a.bate * 0.055; p.r = a.r * e * a.cresce * puls * (1 + a.alto * 0.06); if (!pt.has(a)) p.y -= a.alto * 12; pt.set(a, p);
          const alfa = a.alfa * some(a); if (alfa < 0.01) continue; idx.set(a, atomos.length); atomos.push({ x: p.x, y: p.y, z: p.z, r: p.r, s: a.s, alfa, altura: rev ? k * 0.8 + p.z / 900 : a.alto });
          letras.push({ x: p.x, y: p.y, z: p.z + p.r * 1.03, w: p.r * (a.s.length > 1 ? 1.08 : 1.16), cor: P.letra[a.s], a: alfa, cel: P.escrever(a.s) });
          if (a === sel) fundo.push({ x: p.x, y: p.y, z: 0, r: p.r * 1.2 + 3, cor: AZUL, a: 0.85, tipo: 2 }); if (a === alvo) { fundo.push({ x: p.x, y: p.y, r: p.r * 2.1, cor: [1, 0.97, 0.85], a: 0.7, tipo: 1 }); fundo.push({ x: p.x, y: p.y, r: p.r * 1.2 + 3, cor: [0.12, 0.45, 0.35], a: 0.9, tipo: 2 }); }
        }
        letras.forEach((t, i) => { const o = atomos[i]; atomos.forEach((q, j) => { if (i === j || q.z <= o.z) return; const D = Math.hypot(q.x - o.x, q.y - o.y), h = D < q.r ? q.z + Math.sqrt(q.r * q.r - D * D) : -1e9; if (h > o.z + o.r * 0.8 || D < q.r * 0.75) t.a *= preso((D / q.r - 0.62) / 0.42, 0, 1); }); });
        const rc = Math.max(3.6, 5.9 * e);
        for (const l of li) {
          const A = pt.get(l.a), B = pt.get(l.b); if (!idx.has(l.a) || !idx.has(l.b)) continue; const o = Q.ordem(l), puxada = l.a === mao || l.b === mao ? preso(1 - (Math.hypot(A.x - B.x, A.y - B.y) - A.r - B.r) / (34 * e), 0.15, 1) : 1;
          pares.push([idx.get(l.a), idx.get(l.b), Math.max(1, Math.min(A.r, B.r) * [0, 0.62, 0.92, 1.2][o] * l.f * puxada * (1 + l.bate * 0.4))]);
          const dx = B.x - A.x, dy = B.y - A.y, dz = B.z - A.z, D3 = Math.hypot(dx, dy, dz) || 1, D = Math.hypot(dx, dy) || 1, t = (A.r + (D3 - B.r)) / 2 / D3, X = A.x + dx * t, Y = A.y + dy * t, Z = A.z + dz * t + Math.min(A.r, B.r) * 0.95, ux = dx / D3, uy = dy / D3, nx = -dy / D, ny = dx / D, ab = 8.2 * e, sep = 15.5 * e, al = Math.min(atomos[idx.get(l.a)].alfa, atomos[idx.get(l.b)].alfa);
          l.pares.forEach((p, i) => {
            const f = (i - (o - 1) / 2) * sep, q = suave(p.t); [-1, 1].forEach((s, j) => {
              let x = X + ux * ab * s + nx * f, y = Y + uy * ab * s + ny * f; if (p.t < 1 && p.de) { const [a, g] = p.de[j], c = pt.get(a); if (c) { const x0 = c.x + Math.cos(g) * c.r, y0 = c.y + Math.sin(g) * c.r; x = x0 + (x - x0) * q; y = y0 + (y - y0) * q; } }
              contas.push({ x, y, z: Z, r: rc, cor: p.dat ? AMBAR : AZUL, a: al }); if (l.bate > 0 && !calmo) contas.push({ x, y, z: Z - 1, r: rc * (1.6 + (1 - l.bate) * 2.6), cor: [1, 0.96, 0.8], a: l.bate * 0.5, tipo: 1 });
            });
          });
        }
        for (const a of at) {
          const p = pt.get(a); if (!idx.has(a)) continue; const al = atomos[idx.get(a)].alfa, d3 = dir3 && dir3.get(a); let np = 0;
          for (const g of a.g) {
            let d = [Math.cos(g.a), Math.sin(g.a), 0]; if (d3 && g.t === 2 && d3[np]) { const w = d3[np++], m = [0, 1, 2].map(i => d[i] + (w[i] - d[i]) * k), n = V.len(m) || 1; d = m.map(x => x / n); }
            const R = p.r * (1 + (1 - g.nasc) * 0.5), px = p.x + d[0] * R, py = p.y + d[1] * R, pz = p.z + d[2] * R + (rev ? 0 : p.r * 0.2);
            if (g.t === 2) { const n = Math.hypot(d[0], d[1]), tx = n > 0.15 ? -d[1] / n : 1, ty = n > 0.15 ? d[0] / n : 0; for (const s of [-1, 1]) contas.push({ x: px + tx * s * rc * 1.12, y: py + ty * s * rc * 1.12, z: pz, r: rc, cor: AZUL, a: al * g.nasc }); }
            else { const w = calmo ? 0.5 : 0.5 + 0.5 * Math.sin(tempo * 3.2 + a.k); contas.push({ x: px, y: py, z: pz, r: rc * 1.08, cor: AZUL, a: al * g.nasc }); contas.push({ x: px, y: py, z: pz + 1, r: rc * (1.75 + w * 0.55), cor: AZUL, a: al * g.nasc * (0.75 - w * 0.4), tipo: 2 }); }
          }
        }
        if (rev && rev.arco && k > 0.9 && idx.has(rev.l[rev.arco.c])) {
          const c = rev.arco.c, A = girar(rev.V || rev.R, V.sub(rev.g.pos[rev.arco.par[0]], rev.g.pos[c])), B = girar(rev.V || rev.R, V.sub(rev.g.pos[rev.arco.par[1]], rev.g.pos[c])), na = V.len(A), nb = V.len(B), u = A.map(x => x / na), v = B.map(x => x / nb), w = Math.acos(preso(V.dot(u, v), -1, 1)), p = pt.get(rev.l[c]), R = p.r * 1.18, al = preso((rev.t - 1.1) * 2, 0, 1), N = 13; let perp = v;
          if (w > 3.1) { perp = [0, 0, 1].map((x, i) => x - u[i] * u[2]); if (V.len(perp) < 0.2) perp = [0, 1, 0].map((x, i) => x - u[i] * u[1]); const n = V.len(perp); perp = perp.map(x => x / n); }
          const em = t => w > 3.1 ? [0, 1, 2].map(i => u[i] * Math.cos(w * t) + perp[i] * Math.sin(w * t)) : [0, 1, 2].map(i => (u[i] * Math.sin(w * (1 - t)) + v[i] * Math.sin(w * t)) / Math.sin(w));
          for (let i = 0; i <= N; i++) { const q = em(i / N); arco.push({ x: p.x + q[0] * R, y: p.y + q[1] * R, z: p.z + q[2] * R, r: 3.1, cor: TINTA, a: al, tipo: 3 }); }
          const q = em(0.5), n = Math.hypot(q[0], q[1]) || 1, ux = q[0] / n, uy = q[1] / n; let D = R; rev.arco.par.forEach(i => { const o = pt.get(rev.l[i]); D = Math.max(D, (o.x - p.x) * ux + (o.y - p.y) * uy + o.r * 0.55); }); rev.lx = rev.lx == null ? ux * D : rev.lx + (ux * D - rev.lx) * 0.12; rev.ly = rev.ly == null ? uy * D : rev.ly + (uy * D - rev.ly) * 0.12; const m = Math.hypot(rev.lx, rev.ly) || 1; M.rotuloAngulo = { x: p.x + rev.lx + rev.lx / m * 34, y: p.y + rev.ly + rev.ly / m * 24, a: al, txt: rev.arco.txt };
        }
        const atras = rev && k > 0 ? contas.filter(c => !c.tipo && c.r === rc).map(c => Object.assign({}, c, { a: c.a * 0.34 * k })) : []; const out = []; if (fundo.length) out.push({ sprites: fundo, limpa: true });
        out.push({ atomos, pares, limpa: true }); if (atras.length) out.push({ sprites: atras }); if (letras.length) out.push({ letras }); if (contas.length) out.push({ sprites: contas, fundo: true }); if (arco.length) out.push({ sprites: arco }); return out;
      }
    };
    return M;
  };
})();
