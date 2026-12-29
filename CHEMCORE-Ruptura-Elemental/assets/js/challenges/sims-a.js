// Simulações I: partículas, átomo, íons, balança, reator, soluções e gases.
// Princípio: o aluno prevê, valida, e o instrumento mostra o valor medido.
(function(){
  const C = window.ChemCore, U = C.Utils, A = C.Art, K = C.Kit, Games = C.Games;
  const rnd = (n, seed) => { const r = U.seeded(seed); return Array.from({length:n}, () => [r(), r(), r()]); };

  // ---------- estados físicos ----------
  const IDEAL = {'sólido':{o:[65, 100], m:[0, 40], s:[0, 40]}, 'líquido':{o:[5, 60], m:[35, 85], s:[0, 45]}, 'gás':{o:[0, 25], m:[60, 100], s:[60, 100]}};
  const TIPS = {
    'sólido':{o:'No sólido as partículas ficam em ordem: aumente a organização.', m:'No sólido elas quase não saem do lugar: reduza a mobilidade.', s:'No sólido elas estão próximas: reduza a distância.'},
    'líquido':{o:'No líquido a ordem é só local: nem fileiras perfeitas, nem caos total.', m:'No líquido elas trocam de lugar o tempo todo, mas sem voar: ajuste a mobilidade.', s:'No líquido elas continuam próximas: reduza a distância.'},
    'gás':{o:'No gás não há ordem: reduza a organização.', m:'No gás elas são rápidas: aumente a mobilidade.', s:'No gás elas estão muito afastadas: aumente a distância.'}
  };
  Games.states = ctx => {
    const {ch, host} = ctx, rounds = ch.rounds || [], n = 60, box = {l:-215, r:215, t:-168, b:142}, v = {o:92, m:8, s:8}; let i = 0;
    const P = Array.from({length:n}, (_, k) => ({x:(k % 12 - 5.5) * 25, y:box.b - 14 - Math.floor(k / 12) * 25, vx:0, vy:0}));
    const st = K.stage(host, (g, t, dt) => {
      const o = v.o / 100, m = v.m / 100, s = v.s / 100, gap = 24 + s * 12, near = 21 + s * 26, h = dt / 2;
      for (let q = 0; q < 2; q++) {
        for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) { const dx = P[b].x - P[a].x, dy = P[b].y - P[a].y, d2 = dx * dx + dy * dy; if (d2 < near * near && d2 > .01) { const d = Math.sqrt(d2), f = (near - d) / d * (.32 - s * .2); P[a].x -= dx * f; P[a].y -= dy * f; P[b].x += dx * f; P[b].y += dy * f; } }
        P.forEach((p, k) => {
          const lx = (k % 12 - 5.5) * gap + (Math.floor(k / 12) % 2 ? gap / 2 : 0) - gap / 4, ly = box.b - 13 - Math.floor(k / 12) * gap * .88, kx = o * o * 190;
          p.vx += ((lx - p.x) * kx + (Math.random() - .5) * m * 9000) * h; p.vy += ((ly - p.y) * kx + (Math.random() - .5) * m * 9000 + 900 * (1 - s) * (1 - o * .5)) * h;
          const sp = Math.hypot(p.vx, p.vy) || 1, goal = 12 + m * m * 270 * (.45 + s * .55), damp = 1 - (o * o * 5 + (sp > goal ? 6 : 0)) * h; p.vx *= Math.max(.5, damp); p.vy *= Math.max(.5, damp);
          p.x += p.vx * h; p.y += p.vy * h; if (p.x < box.l + 12) { p.x = box.l + 12; p.vx = Math.abs(p.vx); } if (p.x > box.r - 12) { p.x = box.r - 12; p.vx = -Math.abs(p.vx); } if (p.y < box.t + 12) { p.y = box.t + 12; p.vy = Math.abs(p.vy); } if (p.y > box.b - 12) { p.y = box.b - 12; p.vy = -Math.abs(p.vy) * .4; }
        });
      }
      K.bench(g, st, 158); const c = A.mix('#7fb2d8', '#f4a460', U.clamp(m * 1.05 - .1, 0, 1)); A.light(g, 0, 60, 280, c, .3); P.forEach(p => A.sphere(g, p.x, p.y, 10.5, c));
      g.strokeStyle = 'rgba(226,234,240,.6)'; g.lineWidth = 2.4; A.round(g, box.l, box.t, box.r - box.l, box.b - box.t + 4, 18); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 3; g.beginPath(); g.moveTo(box.l + 9, box.t + 26); g.lineTo(box.l + 9, box.b - 40); g.stroke();
      if (ctx.free) K.text(g, name(), 0, -178, 18, K.INK, 500);
    }, {label:'Câmara com partículas em movimento'});
    const ok = (s, k) => v[k] >= IDEAL[s][k][0] && v[k] <= IDEAL[s][k][1], is = s => ['o', 'm', 's'].every(k => ok(s, k)), name = () => { const s = Object.keys(IDEAL).find(is); return s ? s[0].toUpperCase() + s.slice(1) : 'Entre estados'; };
    const row = K.row(host), S = [['o', 'Organização'], ['m', 'Mobilidade'], ['s', 'Distância']].map(([k, label]) => K.slider(row, {label, min:0, max:100, step:1, value:v[k], on:x => v[k] = x}));
    const ask = () => { ctx.round(i + 1, rounds.length); ctx.ask(`Ajuste as partículas até a câmara representar um **${rounds[i]}**.`.replaceAll('**', '')); }; if (!ctx.free) ask();
    const put = s => { const z = IDEAL[s]; ['o', 'm', 's'].forEach((k, j) => S[j].set((z[k][0] + z[k][1]) / 2)); };
    return {check() { const s = rounds[i], bad = ['s', 'm', 'o'].find(k => !ok(s, k)); if (bad) return TIPS[s][bad]; if (i === rounds.length - 1) return true; i++; ask(); return {next:`Isso é um ${s}. Agora, o próximo estado.`}; }, reveal() { put(rounds[i]); }, destroy:() => st.stop(), solve() { put(rounds[i]); }};
  };

  // ---------- construtor de átomos ----------
  const SHELLS = e => { const s = []; for (const c of [2, 8, 8, 18]) { if (e <= 0) break; s.push(Math.min(c, e)); e -= c; } return s; };
  Games.atom = ctx => {
    const {ch, host} = ctx, rounds = ch.rounds || [], v = {p:1, n:0, e:1}, fx = {}; let i = 0;
    const st = K.stage(host, (g, t, dt) => {
      const total = v.p + v.n, sh = SHELLS(v.e), x0 = ctx.guided || ctx.free ? -110 : 0; A.light(g, x0, 0, 130, '#f08d78', .5);
      sh.forEach((c, k) => { const r = 66 + k * 38; g.strokeStyle = 'rgba(140,196,242,.34)'; g.lineWidth = 1.4; g.beginPath(); g.arc(x0, 0, r, 0, 7); g.stroke(); for (let j = 0; j < c; j++) { const a = t * (.9 - k * .2) * (k % 2 ? -1 : 1) + j * Math.PI * 2 / c, ex = x0 + Math.cos(a) * r, ey = Math.sin(a) * r; A.light(g, ex, ey, 15, '#8cc4f2', .7); A.sphere(g, ex, ey, 5.4, '#8cc4f2'); } });
      for (let k = total - 1; k >= 0; k--) { fx[k] = Math.min(1, (fx[k] || 0) + dt * 5); const r = 6.1 * Math.sqrt(k) * (1 + (1 - fx[k]) * 5), a = k * 2.39996, proton = Math.floor((k + 1) * v.p / total) > Math.floor(k * v.p / total); g.globalAlpha = fx[k]; A.sphere(g, x0 + Math.cos(a) * r + Math.sin(t * 5 + k) * .5, Math.sin(a) * r + Math.cos(t * 4 + k) * .5, 9.4, proton ? '#e88570' : '#9aa5b5'); } g.globalAlpha = 1; for (const k in fx) if (k >= total) delete fx[k];
      if (ctx.guided || ctx.free) { const el = C.Data.elements[v.p - 1], q = v.p - v.e, x = 190; g.fillStyle = 'rgba(235,231,223,.06)'; g.strokeStyle = 'rgba(235,231,223,.3)'; g.lineWidth = 1.2; A.round(g, x - 82, -104, 164, 208, 12); g.fill(); g.stroke(); K.text(g, el.symbol, x, 22, 70, K.INK, 300); K.text(g, String(total), x - 46, -36, 21, K.INK, 500, 'right'); K.text(g, String(v.p), x - 46, 34, 21, K.INK, 500, 'right'); if (q) K.text(g, `${Math.abs(q) > 1 ? Math.abs(q) : ''}${q > 0 ? '+' : '−'}`, x + 44, -36, 24, q > 0 ? U.modeColor.proton : U.modeColor.electron, 600, 'left'); K.text(g, el.name, x, 66, 16, K.DIM); K.text(g, q ? (q > 0 ? 'cátion' : 'ânion') : 'átomo neutro', x, 88, 13, K.DIM); }
    }, {label:'Núcleo e camadas eletrônicas'});
    const row = K.row(host), S = [['p', 'Prótons', 'proton', 1, 20], ['n', 'Nêutrons', '', 0, 24], ['e', 'Elétrons', 'electron', 0, 20]].map(([k, label, tone, min, max]) => K.stepper(row, {label, tone, min, max, value:v[k], on:x => { v[k] = x; ctx.audio.sfx('tick'); }}));
    const ask = () => { ctx.round(i + 1, rounds.length); ctx.ask(`Monte o ${rounds[i].name}: ${rounds[i].label}`); }; if (!ctx.free) ask();
    const put = () => { const r = rounds[i]; S[0].set(r.p); S[1].set(r.n); S[2].set(r.e); };
    return {check() { const r = rounds[i]; if (v.p !== r.p) return `Com ${v.p} próton${v.p > 1 ? 's' : ''}, isso é ${C.Data.elements[v.p - 1].name.toLowerCase()}. O número de prótons define o elemento.`; if (v.n !== r.n) return `Aqui A = ${v.p + v.n}, mas o pedido é A = ${r.p + r.n}. Ajuste os nêutrons.`; if (v.e !== r.e) return `A carga está ${U.signed(v.p - v.e)}. Ajuste os elétrons.`; if (i === rounds.length - 1) return true; i++; ask(); S[0].set(1, true); S[1].set(0, true); S[2].set(1, true); v.p = 1; v.n = 0; v.e = 1; return {next:`${r.label} montado. Falta outra espécie.`}; }, reveal() { i = rounds.length - 1; put(); }, destroy:() => st.stop(), solve:put};
  };

  // ---------- encaixe de cargas ----------
  Games.ionic = ctx => {
    const {ch, host} = ctx, rounds = ch.rounds, v = {c:1, a:1}; let i = 0, glow = 0;
    const st = K.stage(host, (g, t, dt) => {
      const r = rounds[i], pos = v.c * r.cat[1], neg = v.a * r.an[1], u = Math.min(46, 560 / Math.max(pos, neg, 6)), fit = pos === neg, x0 = -Math.max(pos, neg) * u / 2; glow = U.lerp(glow, fit ? 1 : 0, .1); K.bench(g, st, 118); A.light(g, 0, -6, 260, K.GOLD, glow * .4);
      const row = (n, q, y, sym, color, up) => { for (let k = 0; k < n; k++) { const x = x0 + k * q * u, w = q * u - 4, d = g.createLinearGradient(0, y, 0, y + 66); d.addColorStop(0, A.mix(color, '#ffffff', .22)); d.addColorStop(1, A.mix(color, '#10141b', .45)); g.fillStyle = d; g.beginPath(); g.moveTo(x, y); if (!up) for (let j = 0; j < q; j++) { const m = x + (j + .5) * u - 2; g.lineTo(m - 9, y); g.arc(m, y, 9, Math.PI, 0, true); } g.lineTo(x + w, y); g.lineTo(x + w, y + 66); if (up) for (let j = q - 1; j >= 0; j--) { const m = x + (j + .5) * u - 2; g.lineTo(m + 9, y + 66); g.arc(m, y + 66, 9, 0, Math.PI); } g.lineTo(x, y + 66); g.closePath(); g.fill(); K.text(g, `${sym}${'⁰¹²³'[q] === '¹' ? '' : '⁰¹²³'[q]}${up ? '⁺' : '⁻'}`, x + w / 2, y + 41, Math.min(24, w * .42), '#14181f', 600); } };
      row(v.c, r.cat[1], -76, r.cat[0], U.modeColor.proton, true); row(v.a, r.an[1], -6 + (1 - glow) * 8, r.an[0], U.modeColor.electron, false);
      const ex = pos - neg; if (ex) { const a = x0 + Math.min(pos, neg) * u, b = x0 + Math.max(pos, neg) * u, y = ex > 0 ? 34 : -43; g.strokeStyle = 'rgba(235,231,223,.5)'; g.setLineDash([5, 5]); g.lineWidth = 1.5; g.strokeRect(a + 2, y - 30, b - a - 6, 60); g.setLineDash([]); }
      K.text(g, `carga total: ${U.signed(ex)}`, 0, 156, 17, ex ? K.DIM : K.GOLD, 500);
    }, {label:'Blocos de cargas positivas e negativas'});
    const row = K.row(host); let S; const setup = () => { const r = rounds[i]; row.innerHTML = ''; v.c = v.a = 1; ctx.round(i + 1, rounds.length); ctx.ask(`Monte o ${r.name} com a menor quantidade de íons que deixa tudo neutro.`); S = [K.stepper(row, {label:`${r.cat[0]}<sup>${r.cat[1] > 1 ? r.cat[1] : ''}+</sup>`, tone:'proton', min:1, max:6, value:1, on:x => { v.c = x; ctx.audio.sfx('place'); }}), K.stepper(row, {label:`${r.an[0]}<sup>${r.an[1] > 1 ? r.an[1] : ''}−</sup>`, tone:'electron', min:1, max:6, value:1, on:x => { v.a = x; ctx.audio.sfx('place'); }})]; }; setup();
    const best = r => { const d = U.gcd(r.cat[1], r.an[1]); return [r.an[1] / d, r.cat[1] / d]; }, sub = n => n > 1 ? '₀₁₂₃₄₅₆'[n] : '', put = () => { const [c, a] = best(rounds[i]); S[0].set(c); S[1].set(a); };
    return {check() { const r = rounds[i], [c, a] = best(r); if (v.c * r.cat[1] !== v.a * r.an[1]) return v.c * r.cat[1] > v.a * r.an[1] ? 'Sobra carga positiva: faltam ânions.' : 'Sobra carga negativa: faltam cátions.'; if (v.c !== c) return 'Está neutro, mas não é a menor proporção. Divida tudo.'; if (i === rounds.length - 1) return true; const f = `${r.cat[0]}${sub(c)}${r.an[0]}${sub(a)}`; i++; setup(); return {next:`${f}: neutro. Próximo composto.`}; }, reveal:put, destroy:() => st.stop(), solve:put};
  };

  // ---------- balança de equações ----------
  Games.balance = ctx => {
    const {ch, host} = ctx, v = ch.species.map(() => 1), els = [...new Set(ch.species.flatMap(s => Object.keys(s[1])))]; let tilt = 0;
    const side = (i0, i1) => { const c = {}; let m = 0; for (let i = i0; i < i1; i++) for (const [e, n] of Object.entries(ch.species[i][1])) { c[e] = (c[e] || 0) + n * v[i]; m += n * v[i] * A.mass[e]; } return [c, m]; };
    const st = K.stage(host, (g, t, dt) => {
      const [cl, ml] = side(0, ch.left), [cr, mr] = side(ch.left, v.length); tilt = U.lerp(tilt, U.clamp((mr - ml) / (mr + ml) * 3.2, -1, 1), 1 - Math.pow(.02, dt)); K.bench(g, st, 128); const p = A.scale(g, 0, -92, 340, tilt);
      const pile = (pan, i0, i1) => { const list = []; for (let i = i0; i < i1; i++) for (let k = 0; k < v[i]; k++) list.push(i); const cols = Math.min(5, Math.ceil(Math.sqrt(list.length * 1.6))), cell = Math.min(46, 176 / cols); list.forEach((s, k) => { const m = A.mol(ch.species[s][0]), row = Math.floor(k / cols), inRow = Math.min(cols, list.length - row * cols), x = pan.x + (k % cols - (inRow - 1) / 2) * cell, y = pan.y - cell * .48 - row * cell * .86; A.drawMol(g, m, x, y, cell * .46 / m.size, t * .4 + k * .7, .4); }); };
      pile(p.left, 0, ch.left); pile(p.right, ch.left, v.length);
      els.forEach((e, k) => { const y = -128 + k * 34, a = cl[e] || 0, b = cr[e] || 0, ok = a === b; [[-272, a], [272, b]].forEach(([x, n]) => { A.sphere(g, x - 14, y - 5, 9, A.atomColor[e]); K.text(g, `${e}  ${n}`, x + 3, y, 17, ok ? K.GOOD : K.INK, ok ? 600 : 400, 'left'); }); });
    }, {label:'Balança com as moléculas de cada lado'});
    const row = K.row(host, 'equation'), S = ch.species.map(([f], i) => { if (i) row.appendChild(U.el(`<b class="op">${i === ch.left ? '→' : '+'}</b>`)); return K.stepper(row, {label:U.chem(f), min:1, max:ch.max, value:1, on:x => { v[i] = x; ctx.audio.sfx('place'); }}); }), put = () => ch.answer.forEach((n, i) => S[i].set(n));
    return {check() { const [a] = side(0, ch.left), [b] = side(ch.left, v.length), off = els.filter(e => a[e] !== b[e]); if (off.length) return `Ainda não bate: ${off.map(e => `${e} ${a[e] || 0} contra ${b[e] || 0}`).join('; ')}.`; if (v.some((n, i) => n !== ch.answer[i])) return 'Está balanceada, mas dá para dividir tudo por um mesmo número.'; return true; }, reveal:put, destroy:() => st.stop(), solve:put};
  };

  // ---------- conservação da massa ----------
  Games.weigh = ctx => {
    const {ch, host} = ctx, put = []; let tilt = 0, goal = 0, free = false; const sum = () => put.reduce((a, b) => a + b, 0);
    const st = K.stage(host, (g, t, dt) => {
      tilt = U.lerp(tilt, free ? goal : 0, 1 - Math.pow(.06, dt)); K.bench(g, st, 150); const p = A.scale(g, 0, -70, 360, tilt); const L = p.left, R = p.right; A.light(g, L.x, L.y - 54, 96, '#ff9a48', .7 + Math.sin(t * 9) * .1); A.flask(g, L.x, L.y - 2, 118, 122, {level:.24, color:'#2b2f36', alpha:.9, t}); g.fillStyle = '#c9a56b'; A.round(g, L.x - 25, L.y - 134, 50, 14, 5); g.fill();
      for (let i = 0; i < 7; i++) { const a = t * .8 + i * .9; A.drawMol(g, A.mol(i < 4 ? 'CO₂' : 'O₂'), L.x + Math.cos(a * 1.3 + i) * 22, L.y - 56 + Math.sin(a + i * 2) * 20, 4.6, a, i); }
      let x = 0, y = 0, rowW = 0; const items = [...put].sort((a, b) => b - a), pos = []; const wOf = m => 15 + Math.cbrt(m) * 8, hOf = m => 14 + Math.cbrt(m) * 8.6; let line = []; const flush = () => { const w = line.reduce((s, m) => s + wOf(m) + 3, -3); let q = -w / 2; line.forEach(m => { pos.push([q + wOf(m) / 2, y, m]); q += wOf(m) + 3; }); y += Math.max(...line.map(hOf)) + 6; line = []; rowW = 0; }; items.forEach(m => { if (rowW + wOf(m) > 164) flush(); line.push(m); rowW += wOf(m) + 3; }); if (line.length) flush();
      st.hits = pos.map(([dx, dy, m]) => { const w = wOf(m), h = hOf(m), X = R.x + dx, Y = R.y - 2 - dy, d = g.createLinearGradient(X - w / 2, 0, X + w / 2, 0); d.addColorStop(0, '#7b5f33'); d.addColorStop(.3, '#f0d9a8'); d.addColorStop(.6, '#c9a05c'); d.addColorStop(1, '#6b5029'); g.fillStyle = d; A.round(g, X - w / 2, Y - h, w, h, 4); g.fill(); g.fillRect(X - w * .14, Y - h - 5, w * .28, 6); K.text(g, String(m), X, Y - h / 2 + 5, 13, '#2a1f0e', 700); return [X - w / 2, Y - h - 5, w, h + 5, m]; });
      K.text(g, `${sum()} g`, R.x, R.y + 46, 22, K.INK, 500); K.text(g, 'reator lacrado', L.x, L.y + 44, 15, K.DIM); if (!free) K.text(g, 'braço travado até validar', 0, -104, 13, K.DIM);
    }, {label:'Balança com o reator de um lado e pesos do outro'});
    const add = m => { if (sum() + m > 120) return; put.push(m); free = false; ctx.audio.sfx('place'); }, take = m => { const i = put.indexOf(m); if (i >= 0) { put.splice(i, 1); free = false; ctx.audio.sfx('tick'); } };
    st.cv.addEventListener('pointerdown', e => { const q = st.at(e), h = st.hits?.find(r => q.x > r[0] && q.x < r[0] + r[2] && q.y > r[1] && q.y < r[1] + r[3]); if (h) take(h[4]); });
    const row = K.row(host, 'weights'); row.appendChild(U.el('<span class="lab">Adicionar peso</span>')); [1, 2, 5, 10, 20, 50].forEach(m => { const b = U.el(`<button type="button" class="weight">${m} g</button>`); b.onclick = () => add(m); row.appendChild(b); }); const clr = U.el('<button type="button" class="quiet">Esvaziar</button>'); clr.onclick = () => { put.length = 0; free = false; }; row.appendChild(clr);
    const fill = () => { put.length = 0; put.push(20, 20, 2, 2); };
    return {async check() { free = true; const d = sum() - ch.target; goal = U.clamp(d / 30, -1, 1) || 0; ctx.audio.sfx('clink'); await K.wait(1000); if (!d) return true; return d > 0 ? `O prato desceu: ${sum()} g é mais do que há no reator.` : `O reator pesa mais que ${sum()} g. Nada escapou dele.`; }, reveal() { fill(); free = true; goal = 0; }, destroy:() => st.stop(), solve:fill};
  };

  // ---------- reator de amônia, usado em dois desafios ----------
  const reactor = (g, st, {n2, h2, k, t}) => {
    const groups = Math.min(n2, Math.floor(h2 / 3)), go = U.ease(U.clamp(k * 2, 0, 1)), born = U.clamp(k * 2 - 1, 0, 1); g.fillStyle = 'rgba(10,14,20,.4)'; g.strokeStyle = 'rgba(201,165,107,.7)'; g.lineWidth = 3; A.round(g, -282, -150, 564, 282, 34); g.fill(); g.stroke(); for (let i = 0; i < 12; i++) { g.fillStyle = 'rgba(201,165,107,.6)'; g.beginPath(); g.arc(-258 + i * 47, -150, 3, 0, 7); g.arc(-258 + i * 47, 132, 3, 0, 7); g.fill(); }
    if (k > 0 && k < 1) A.light(g, 0, 0, 240, '#ff9a48', Math.sin(k * Math.PI) * .7);
    const spot = i => [(i % 3 - 1) * 128, -74 + Math.floor(i / 3) * 74]; const float = i => Math.sin(t * 1.2 + i * 1.9) * 4;
    const n2At = i => [-218 + (i % 2) * 62, -88 + Math.floor(i / 2) * 78], h2At = j => [-40 + (j % 5) * 62, -104 + Math.floor(j / 5) * 58];
    for (let i = 0; i < n2; i++) { const a = n2At(i), b = i < groups ? spot(i) : a, f = i < groups ? go : 0; g.globalAlpha = i < groups ? 1 - born : 1; A.drawMol(g, A.mol('N₂'), U.lerp(a[0], b[0], f), U.lerp(a[1], b[1], f) + float(i), 17, t * .5 + i, .3); }
    for (let j = 0; j < h2; j++) { const a = h2At(j), q = Math.floor(j / 3), used = q < groups, b = used ? spot(q) : a, f = used ? go : 0, o = used ? [Math.cos(j * 2.1) * 32, Math.sin(j * 2.1) * 26] : [0, 0]; g.globalAlpha = used ? 1 - born : 1; A.drawMol(g, A.mol('H₂'), U.lerp(a[0], b[0] + o[0], f), U.lerp(a[1], b[1] + o[1], f) + float(j + 5), 19, t * .7 + j, .5); }
    g.globalAlpha = born; if (born > 0) for (let i = 0; i < groups; i++) { const b = spot(i); for (const s of [-1, 1]) A.drawMol(g, A.mol('NH₃'), b[0] + s * 27, b[1] + float(i + s), 17, t * .6 + i + s, .4); } g.globalAlpha = 1;
    return groups;
  };

  // ---------- instrumentos de medida ----------
  const Dial = {
    molar(g, st, {v, t, k}) { K.bench(g, st, 122); const d = g.createLinearGradient(0, 60, 0, 122); d.addColorStop(0, '#3b424d'); d.addColorStop(1, '#12161d'); g.fillStyle = d; A.round(g, -130, 74, 260, 50, 10); g.fill(); g.fillStyle = '#c9ced4'; A.round(g, -112, 62, 224, 12, 5); g.fill(); g.fillStyle = '#0a0f0d'; A.round(g, -64, 84, 128, 30, 5); g.fill(); K.text(g, `${U.num(v, 1)} g`, 0, 106, 20, '#b8e0c0', 500); const b = A.beaker(g, -72, -104, 144, 166, {level:v / 90 * .92, color:'#8cc4e8', alpha:.42, t}); if (v) rnd(Math.round(v / 3), 3).forEach(([a, c], i) => A.drawMol(g, A.mol('H₂O'), b.x + 8 + a * (b.w - 16), b.y + 6 + c * Math.max(0, b.h - 12) + Math.sin(t + i) * 2, 7, t * .6 + i, i)); if (k) K.text(g, `${U.num(v, 0)} ÷ 18 = ${U.num(v / 18)} mol`, 0, -138, 22, K.GOLD, 500); },
    entities(g, st, {v, t, k}) { K.bench(g, st, 128); A.beaker(g, -120, -130, 240, 258, {level:.02, lip:false, marks:false, t}); const n = Math.round(v * 20); rnd(200, 31).slice(0, n).forEach(([a, b], i) => A.sphere(g, -106 + a * 212 + Math.sin(t + i) * 2, 116 - (Math.floor(i / 20) + b * .8) * 22, 6.4, '#8cc4f2')); K.text(g, `cada esfera vale 5 × 10²¹ moléculas`, 0, 160, 13, K.DIM); if (k) K.text(g, `${U.num(v / 6.02, 3)} mol`, 0, -146, 22, K.GOLD, 500); },
    feed(g, st, {v, t, k}) { reactor(g, st, {n2:4, h2:v, k, t}); K.text(g, `4 N₂`, -188, 164, 18, K.INK, 500); K.text(g, `${v} H₂`, 84, 164, 18, K.INK, 500); },
    yield(g, st, {v, t, k}) { K.bench(g, st, 128); const col = (x, m, c, label) => { const h = m * .86; const d = g.createLinearGradient(x - 46, 0, x + 46, 0); d.addColorStop(0, A.mix(c, '#000000', .5)); d.addColorStop(.3, A.mix(c, '#ffffff', .25)); d.addColorStop(1, A.mix(c, '#000000', .55)); g.fillStyle = d; g.fillRect(x - 46, 126 - h, 92, h); g.fillStyle = A.mix(c, '#ffffff', .4); g.beginPath(); g.ellipse(x, 126 - h, 46, 9, 0, 0, 7); g.fill(); K.text(g, `${U.num(m, 1)} g`, x, 126 - h - 18, 18, K.INK, 500); K.text(g, label, x, 154, 14, K.DIM); }; col(-210, 250, '#8d9aa8', 'teórico'); col(-80, 212.5, '#e3a06c', 'real'); A.gauge(g, 150, 10, 112, v / 120, {ticks:12, label:`${U.num(v, 0)} %`, ghost:k ? .85 / 1.2 : null}); if (k) K.text(g, `${U.num(v, 0)}% de 250 g = ${U.num(v * 2.5, 1)} g`, 150, 154, 16, K.GOLD, 500); }
  };
  Games.dial = ctx => {
    const {ch, host} = ctx, s = {v:ch.min, k:0}; let run = 0; const st = K.stage(host, (g, t) => { Dial[ch.scene](g, st, {...s, t}); if (ch.given && ctx.guided) K.text(g, ch.given, 0, -182, 16, K.DIM); }, {label:ch.label}), row = K.row(host), S = K.slider(row, {label:ch.label, min:ch.min, max:ch.max, step:ch.step, value:ch.min, unit:ch.unit, on:x => { s.v = x; s.k = 0; run++; }});
    const play = async ms => { const me = ++run; await K.tween(ms, k => { if (me === run) s.k = k; }); };
    return {async check() { await play(ch.scene === 'feed' ? 1500 : 500); const d = s.v - ch.target; if (Math.abs(d) <= ch.tol + 1e-9) return true; if (ch.scene === 'feed') return d > 0 ? `Sobrou H₂: ${d} mol ficaram sem par.` : 'Sobrou N₂: faltou H₂ para completar os grupos.'; return `${d > 0 ? 'Passou do alvo' : 'Ainda falta'}. Veja o valor medido e corrija.`; }, reveal() { S.set(ch.target); play(1200); }, destroy() { run++; st.stop(); }, solve() { S.set(ch.target); }};
  };

  Games.limiting = ctx => {
    const {ch, host} = ctx, s = {k:0}, groups = Math.min(ch.n2, Math.floor(ch.h2 / 3)); let run = 0; const st = K.stage(host, (g, t) => { reactor(g, st, {n2:ch.n2, h2:ch.h2, k:s.k, t}); K.text(g, s.k >= 1 ? `${groups * 2} mol de NH₃ e ${ch.n2 - groups} mol de N₂ sobrando` : `${ch.n2} mol de N₂   +   ${ch.h2} mol de H₂`, 0, 166, 18, K.INK, 500); }, {label:'Reator com nitrogênio e hidrogênio'});
    const row = K.row(host), L = K.segment(row, {label:'Qual acaba primeiro?', options:['N₂', 'H₂'], on:() => { s.k = 0; run++; ctx.audio.sfx('tick'); }}), N = K.stepper(row, {label:'NH<sub>3</sub> formado, em mol', min:0, max:12, value:0, on:() => { s.k = 0; run++; }}); const play = async () => { const me = ++run; await K.tween(1700, k => { if (me === run) s.k = k; }); };
    return {async check() { if (!L.value) return 'Escolha o reagente que acaba primeiro.'; await play(); const a = L.value === 'H₂', b = N.value === groups * 2; L.mark(a); if (a && b) return true; return a ? `O limitante está certo, mas se formaram ${groups * 2} mol de NH₃, e não ${N.value}. Cada grupo rende 2.` : 'Olhe o que sobrou no reator: quem sobra não é o limitante.'; }, reveal() { L.set('H₂'); N.set(groups * 2); play(); }, destroy() { run++; st.stop(); }, solve() { L.set('H₂'); N.set(groups * 2); }};
  };

  // ---------- preparo de solução ----------
  Games.solution = ctx => {
    const {ch, host} = ctx, s = {n:ctx.free ? .5 : ch.solute[0], v:ctx.free ? 1 : ch.volume[0], shown:!!ctx.free}, conc = () => s.n / s.v, top = ch.volume[1];
    const st = K.stage(host, (g, t) => { K.bench(g, st, 146); const c = conc(), dark = U.clamp(c / (ch.target * 2.2), 0, 1), b = A.beaker(g, -110, -130, 220, 276, {level:s.v / top * .94, color:A.mix('#cfe6f2', '#2f6fd0', dark), alpha:.24 + dark * .56, t}); const dots = Math.min(130, Math.round(s.n / ch.solute[1] * 130)); rnd(130, 44).slice(0, dots).forEach(([a, q], i) => A.sphere(g, b.x + 8 + ((a + Math.sin(t * .22 + i) * .05 + 1) % 1) * (b.w - 16), b.y + 8 + q * Math.max(0, b.h - 14) + Math.sin(t + i) * 2, 4.4, '#f3c977')); for (let i = 1; i <= 4; i++) K.text(g, `${U.num(top * i / 4 * 1000, 0)} mL`, 128, 142 - 260 * .94 * i / 4 + 5, 13, K.DIM, 400, 'left'); if (s.shown) K.text(g, `C = ${U.num(c, 3)} mol/L`, 0, -162, 22, K.GOLD, 500); }, {label:'Béquer com solução'});
    const row = K.row(host), hide = () => { if (!ctx.free) s.shown = false; }, N = K.slider(row, {label:'Soluto', min:ch.solute[0], max:ch.solute[1], step:ch.solute[2], value:s.n, unit:'mol', on:x => { s.n = x; hide(); }}), V = K.slider(row, {label:'Volume final', min:ch.volume[0], max:ch.volume[1], step:ch.volume[2], value:s.v, unit:'L', on:x => { s.v = x; hide(); }}), put = () => { const v = ch.needVolume || 2; V.set(v); N.set(v * ch.target); };
    return {check() { s.shown = true; const d = conc() - ch.target; if (ch.needVolume && Math.abs(s.v - ch.needVolume) > .001) return `O volume final deve ser ${U.num(ch.needVolume * 1000, 0)} mL. Aqui há ${U.num(s.v * 1000, 0)} mL.`; if (Math.abs(d) <= ch.tol + 1e-9) return true; return d > 0 ? 'Ficou concentrada demais. Compare o valor medido com o pedido.' : 'Ficou diluída demais. Compare o valor medido com o pedido.'; }, reveal() { put(); s.shown = true; }, destroy:() => st.stop(), solve:put};
  };

  Games.dilution = ctx => {
    const {ch, host} = ctx, s = {v:ch.min, shown:false}, dots = rnd(40, 51);
    const vessel = (g, x, w, frac, c, t) => { const dark = U.clamp(c / 2, 0, 1), b = A.beaker(g, x - w / 2, -128, w, 270, {level:frac * .95, color:A.mix('#dcebf2', '#7a3fb0', dark), alpha:.22 + dark * .6, t}); dots.forEach(([a, q], i) => A.sphere(g, b.x + 7 + ((a + Math.sin(t * .2 + i) * .05 + 1) % 1) * (b.w - 14), b.y + 7 + q * Math.max(2, b.h - 14), 4.2, '#f3c977')); };
    const st = K.stage(host, (g, t) => { K.bench(g, st, 142); vessel(g, -180, 130, ch.v1 / ch.max, ch.c1, t); vessel(g, 110, 210, s.v / ch.max, ch.c1 * ch.v1 / s.v, t); g.strokeStyle = 'rgba(235,231,223,.5)'; g.lineWidth = 2; A.line(g, [[-82, 20], [-28, 20]]); g.stroke(); A.line(g, [[-38, 12], [-26, 20], [-38, 28]]); g.stroke(); K.text(g, '100 mL, 2,0 mol/L', -180, 174, 15, K.DIM); K.text(g, `${U.num(s.v, 0)} mL`, 110, 174, 17, K.INK, 500); if (s.shown) K.text(g, `medido: ${U.num(ch.c1 * ch.v1 / s.v, 2)} mol/L`, 110, -150, 20, K.GOLD, 500); }, {label:'Solução antes e depois da diluição'});
    const S = K.slider(K.row(host), {label:'Volume final', min:ch.min, max:ch.max, step:ch.step, value:ch.min, unit:'mL', digits:0, on:x => { s.v = x; s.shown = false; }}), put = () => S.set(ch.target);
    return {check() { s.shown = true; return s.v === ch.target ? true : s.v < ch.target ? 'Ainda está concentrada demais: falta solvente.' : 'Passou: ficou diluída demais.'; }, reveal() { put(); s.shown = true; }, destroy:() => st.stop(), solve:put};
  };

  // ---------- câmara de gás ----------
  Games.gas = ctx => {
    const {ch, host} = ctx, s = {p:ctx.free ? 1 : ch.p1, T:ctx.free ? 300 : ch.t1, V:1, real:null}, P = rnd(34, 61).map(([a, b, c]) => ({x:a, y:b, a:c * 6.28})); let run = 0; const pr = () => ctx.free ? s.T / 300 / s.V : s.p;
    const st = K.stage(host, (g, t, dt) => {
      K.bench(g, st, 128); const heat = U.clamp((s.T - 200) / 400, 0, 1), w = 260, H = 236, top = 124 - H * s.V, x0 = -290; if (heat > .3) A.light(g, x0 + w / 2, 140, 130, '#ff8a3c', heat * .7); g.fillStyle = 'rgba(18,24,33,.6)'; g.fillRect(x0, top, w, 124 - top); const v = 60 + Math.sqrt(s.T) * 11, h = 124 - top - 22; P.forEach(p => { p.x += Math.cos(p.a) * v * dt / w; p.y += Math.sin(p.a) * v * dt / h; if (p.x < 0 || p.x > 1) { p.a = Math.PI - p.a; p.x = U.clamp(p.x, 0, 1); } if (p.y < 0 || p.y > 1) { p.a = -p.a; p.y = U.clamp(p.y, 0, 1); } A.sphere(g, x0 + 11 + p.x * (w - 22), top + 11 + p.y * h, 7, A.mix('#8cc4f2', '#f4895a', heat)); });
      g.strokeStyle = '#c9a56b'; g.lineWidth = 4; A.round(g, x0, 124 - H, w, H, 10); g.stroke(); if (ctx.free) { const d = g.createLinearGradient(x0, 0, x0 + w, 0); d.addColorStop(0, '#5a6572'); d.addColorStop(.4, '#c3cad1'); d.addColorStop(1, '#4a535f'); g.fillStyle = d; g.fillRect(x0 + 3, top - 14, w - 6, 14); g.fillRect(x0 + w / 2 - 7, -160, 14, top + 146); }
      const f = (s.T - 150) / 500, tx = 8; g.fillStyle = 'rgba(235,231,223,.12)'; A.round(g, tx - 9, -112, 18, 216, 9); g.fill(); g.fillStyle = '#e2604c'; A.round(g, tx - 5, 96 - f * 196, 10, f * 196 + 8, 5); g.fill(); g.beginPath(); g.arc(tx, 112, 15, 0, 7); g.fill(); K.text(g, `${U.num(s.T, 0)} K`, tx, -126, 17, K.INK, 500);
      const max = ctx.free ? 5 : ch.max, val = s.real ?? pr(); A.gauge(g, 196, 4, 104, val / max, {ghost:s.real !== null ? s.p / max : ctx.free ? null : ch.p1 / max, ticks:max * (max > 5 ? 2 : 2), label:`${U.num(val, 2)} atm`}); if (!ctx.free) K.text(g, s.real === null ? 'sua previsão' : 'valor medido', 196, 136, 15, s.real === null ? K.DIM : K.GOLD);
    }, {label:'Gás em recipiente fechado, com termômetro e manômetro'});
    const row = K.row(host); if (ctx.free) { K.slider(row, {label:'Temperatura', min:200, max:600, step:10, value:300, unit:'K', on:x => s.T = x}); K.slider(row, {label:'Volume', min:.4, max:1, step:.05, value:1, unit:'L', on:x => s.V = x}); return {destroy:() => st.stop()}; }
    const S = K.slider(row, {label:'Pressão prevista a 450 K', min:ch.min, max:ch.max, step:ch.step, value:ch.p1, unit:'atm', digits:1, on:x => { s.p = x; s.real = null; s.T = ch.t1; run++; }}), heat = async () => { const me = ++run; s.real = ch.p1; await K.tween(1500, k => { if (me === run) { s.T = U.lerp(ch.t1, ch.t2, U.ease(k)); s.real = U.lerp(ch.p1, ch.target, U.ease(k)); } }); };
    return {async check() { await heat(); return Math.abs(s.p - ch.target) < .05 ? true : `A pressão real ${s.p > ch.target ? 'parou abaixo' : 'passou'} da sua previsão. Compare as temperaturas: de 300 K para 450 K, quantas vezes?`; }, reveal() { S.set(ch.target); heat(); }, destroy() { run++; st.stop(); }, solve() { S.set(ch.target); }};
  };
})();
