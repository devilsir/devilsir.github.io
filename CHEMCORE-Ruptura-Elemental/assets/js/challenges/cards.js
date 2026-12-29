// Mini games de cartas: triagem, conexões, processo, evidências, reconhecimento e decisão.
(function(){
  const C = window.ChemCore, U = C.Utils, A = C.Art, K = C.Kit, Games = C.Games;

  // ---------- cenas das cartas (centradas em 0,0; cerca de 200 × 150) ----------
  const cup = (g, t, level, color, alpha) => A.beaker(g, -52, -58, 104, 118, {level, color, alpha, t});
  const rnd = (n, seed) => { const r = U.seeded(seed); return Array.from({length:n}, () => [r(), r(), r()]); };
  const crystal = (g, x, y, s, a, c = '#f2f4f6') => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = A.rgba(c, .9); g.fillRect(-s, -s, s * 2, s * 2); g.fillStyle = 'rgba(120,140,160,.4)'; g.fillRect(0, -s, s, s * 2); g.restore(); };
  const ions = (g, t, n, seed, box, c1 = '#b59be2', c2 = '#8ec77c') => rnd(n, seed).forEach(([a, b], i) => A.sphere(g, box.x + 6 + ((a + Math.sin(t * .3 + i) * .04 + 1) % 1) * (box.w - 12), box.y + 6 + b * (box.h - 12) + Math.sin(t + i) * 2, 4.2, i % 2 ? c1 : c2));
  const Scene = {
    ice(g, t) { const m = (Math.sin(t * .5) + 1) / 2; g.fillStyle = 'rgba(127,178,216,.45)'; g.beginPath(); g.ellipse(0, 54, 62 + m * 22, 10 + m * 3, 0, 0, 7); g.fill(); const s = 46 - m * 9, y = 50 - s; const d = g.createLinearGradient(-s, y - s, s, y + s); d.addColorStop(0, 'rgba(240,250,255,.92)'); d.addColorStop(.5, 'rgba(160,205,232,.55)'); d.addColorStop(1, 'rgba(215,238,250,.8)'); g.fillStyle = d; A.round(g, -s, y - s * .9, s * 2, s * 1.9, 12 + m * 8); g.fill(); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2; g.stroke(); g.fillStyle = 'rgba(255,255,255,.34)'; A.line(g, [[-s * .78, y - s * .62], [-s * .2, y - s * .7], [-s * .52, y + s * .5], [-s * .8, y + s * .42]], true); g.fill(); g.fillStyle = 'rgba(255,255,255,.16)'; A.line(g, [[s * .1, y - s * .7], [s * .42, y - s * .7], [s * .02, y + s * .72], [-s * .26, y + s * .72]], true); g.fill(); rnd(9, 3).forEach(([a, b, c]) => { g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1; g.beginPath(); g.arc(s * (a - .1) * .8, y + (b - .4) * s, 1.4 + c * 2.4, 0, 7); g.stroke(); }); const q = t * .7 % 1; g.fillStyle = 'rgba(190,225,245,.9)'; g.beginPath(); g.ellipse(s + 2, y + q * 52, 3, 4.6, 0, 0, 7); g.fill(); },
    rust(g) { g.save(); g.rotate(-.42); const d = g.createLinearGradient(0, -14, 0, 14); d.addColorStop(0, '#aab2ba'); d.addColorStop(.5, '#666e77'); d.addColorStop(1, '#33383f'); g.fillStyle = d; A.round(g, -78, -9, 134, 18, 4); g.fill(); A.round(g, 48, -24, 26, 48, 6); g.fill(); g.strokeStyle = 'rgba(20,20,24,.5)'; g.lineWidth = 2; for (let x = -70; x < -8; x += 8) { g.beginPath(); g.moveTo(x, -9); g.lineTo(x + 5, 9); g.stroke(); } rnd(64, 4).forEach(([a, b, c]) => { g.fillStyle = A.rgba(['#b5562a', '#8a3a1c', '#d07a3c'][c * 3 | 0], .78); g.beginPath(); g.ellipse(-76 + a * 150, (b - .5) * (a > .82 ? 44 : 16), 3 + c * 8, 2 + c * 4, a * 3, 0, 7); g.fill(); }); g.restore(); },
    sugar(g, t) { const b = cup(g, t, .72, '#a8c8de', .32); rnd(30, 8).forEach(([a, c, z], i) => { const q = (t * .16 + z) % 1; crystal(g, b.x + 8 + a * (b.w - 16), b.y + q * b.h, 3.4 * (1 - q), i + t, '#ffffff'); }); g.save(); g.translate(20, -60); g.rotate(.5); g.fillStyle = '#c9ced4'; A.round(g, -3, -34, 6, 96, 3); g.fill(); g.restore(); },
    flame(g, t) { g.fillStyle = '#c9a56b'; A.round(g, -34, 34, 68, 24, 8); g.fill(); g.fillStyle = '#2b313b'; g.fillRect(-26, 28, 52, 8); A.light(g, 0, -8, 116, '#6ba6ff', .5); for (const [w, h, c, o] of [[30, 84, '#3f7be0', 0], [20, 62, '#8fc0ff', 1], [10, 38, '#fff3d0', 2]]) { const s = Math.sin(t * 6 + o) * 5; g.fillStyle = A.rgba(c, .72); g.beginPath(); g.moveTo(-w, 28); g.bezierCurveTo(-w - 4, -8, -8 + s, -14, s, 28 - h); g.bezierCurveTo(9 + s, -14, w + 4, -8, w, 28); g.fill(); } },
    boil(g, t) { const b = cup(g, t * 3, .62, '#8fbbd8', .42); rnd(20, 5).forEach(([a, , z], i) => { const q = (t * (.5 + z * .5) + z) % 1; g.strokeStyle = 'rgba(240,250,255,.8)'; g.lineWidth = 1.4; g.beginPath(); g.arc(b.x + 8 + a * (b.w - 16), b.y + b.h - q * b.h, 2 + q * 5, 0, 7); g.stroke(); }); for (let i = 0; i < 6; i++) { const q = (t * .32 + i / 6) % 1; g.globalAlpha = (1 - q) * .34; g.fillStyle = '#e8eef2'; g.beginPath(); g.ellipse(Math.sin(i * 2 + t) * 20, -18 - q * 56, 12 + q * 18, 9 + q * 12, 0, 0, 7); g.fill(); } g.globalAlpha = 1; A.light(g, 0, 68, 64, '#ff9a48', .5); },
    fizz(g, t) { const b = cup(g, t * 2, .74, '#d9e6ec', .34); g.fillStyle = '#f4efe4'; g.beginPath(); g.ellipse(0, b.y + b.h - 6, 24, 9, 0, 0, 7); g.fill(); g.fillStyle = '#d8cfbd'; g.beginPath(); g.ellipse(0, b.y + b.h - 2, 24, 7, 0, 0, Math.PI); g.fill(); rnd(46, 6).forEach(([a, , z]) => { const q = (t * (.7 + z * .6) + z) % 1; g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.arc((a - .5) * (40 + q * 40), b.y + b.h - 10 - q * (b.h + 14), 1.4 + z * 2.6, 0, 7); g.fill(); }); },
    air(g, t) { g.strokeStyle = 'rgba(226,234,240,.55)'; g.lineWidth = 2; A.round(g, -76, -56, 152, 112, 16); g.stroke(); rnd(20, 12).forEach(([a, b, c], i) => { const x = -64 + ((a + t * .05 * (c + .4)) % 1) * 128, y = -44 + ((b + Math.sin(t * .4 + i) * .05 + 1) % 1) * 88; A.drawMol(g, A.mol(i % 5 ? 'N₂' : 'O₂'), x, y, 7, t + i, i); }); },
    granite(g) { g.save(); A.line(g, [[-74, 30], [-58, -30], [-10, -56], [48, -44], [78, 4], [58, 48], [-34, 56]], true); g.clip(); g.fillStyle = '#b9aaa4'; g.fillRect(-90, -70, 180, 140); rnd(210, 3).forEach(([a, b, c]) => { g.fillStyle = ['#efe9e2', '#d8a597', '#2c2d33', '#8d8a8c', '#f7f3ee'][c * 5 | 0]; g.beginPath(); const x = -80 + a * 160, y = -60 + b * 120, s = 3 + c * 7; g.moveTo(x - s, y); g.lineTo(x, y - s * .8); g.lineTo(x + s, y + s * .2); g.lineTo(x + s * .2, y + s); g.fill(); }); const d = g.createLinearGradient(-60, -60, 70, 60); d.addColorStop(0, 'rgba(255,255,255,.26)'); d.addColorStop(1, 'rgba(0,0,0,.5)'); g.fillStyle = d; g.fillRect(-90, -70, 180, 140); g.restore(); },
    brine(g, t) { ions(g, t, 34, 9, cup(g, t, .76, '#a8c8de', .34)); },
    oil(g, t) { const b = cup(g, t, .44, '#7fb2d8', .5); const y = b.y - 4; g.fillStyle = 'rgba(226,176,72,.72)'; g.beginPath(); g.moveTo(-49, y); for (let i = 0; i <= 10; i++) g.lineTo(-49 + i * 9.8, y + Math.sin(t * 1.4 + i) * 1.6); g.lineTo(49, y - 36); g.lineTo(-49, y - 36); g.fill(); g.fillStyle = 'rgba(255,226,150,.8)'; g.beginPath(); g.ellipse(0, y - 36, 49, 5, 0, 0, 7); g.fill(); rnd(5, 2).forEach(([a, c]) => { g.fillStyle = 'rgba(236,190,90,.75)'; g.beginPath(); g.arc(-36 + a * 72, y + 8 + c * 14, 3 + c * 3, 0, 7); g.fill(); }); },
    milk(g, t) { cup(g, t, .74, '#f5f1e8', .95); g.save(); g.beginPath(); g.arc(44, 24, 34, 0, 7); g.fillStyle = '#e6eef2'; g.fill(); g.clip(); rnd(24, 7).forEach(([a, b, c], i) => { g.fillStyle = 'rgba(242,200,110,.9)'; g.beginPath(); g.arc(12 + a * 64 + Math.sin(t + i) * 2, -8 + b * 64 + Math.cos(t * .8 + i) * 2, 2.5 + c * 5, 0, 7); g.fill(); }); g.restore(); g.strokeStyle = '#c9a56b'; g.lineWidth = 4; g.beginPath(); g.arc(44, 24, 34, 0, 7); g.stroke(); g.lineWidth = 8; g.beginPath(); g.moveTo(68, 48); g.lineTo(86, 66); g.stroke(); },
    brass(g, t) { for (let r = 0; r < 6; r++) for (let c = 0; c < 9; c++) A.sphere(g, -72 + c * 17 + (r % 2) * 8.5, -42 + r * 15, 9, (r * 5 + c * 3) % 7 < 2 ? '#a9b6c4' : '#d99a4c'); const x = (t * 60) % 320 - 160, d = g.createLinearGradient(x - 30, 0, x + 30, 0); d.addColorStop(0, 'rgba(255,255,255,0)'); d.addColorStop(.5, 'rgba(255,255,255,.2)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(-82, -54, 164, 100); },
    kno(g, t, n, solid, glow) { const b = cup(g, t, .76, '#9fc3dc', .36); if (glow) A.light(g, 0, 8, 90, '#f3d9a4', .35 + .15 * Math.sin(t * 3)); ions(g, t, n, 15, {...b, h:b.h - (solid ? 16 : 4)}, '#a582d6', '#6d93dd'); if (solid) rnd(26, 17).forEach(([a, c, z], i) => crystal(g, b.x + 6 + a * (b.w - 12), b.y + b.h - 3 - c * 12 * (1 - Math.abs(a - .5)), 3 + z * 2.6, i)); },
    dilute(g, t) { Scene.kno(g, t, 6); }, unsat(g, t) { Scene.kno(g, t, 20); }, satclear(g, t) { Scene.kno(g, t, 34); }, sat(g, t) { Scene.kno(g, t, 34, true); }, super(g, t) { Scene.kno(g, t, 58, false, true); }
  };

  // ---------- triagem: uma carta por vez, arrastada para o lado certo ----------
  Games.sort = ctx => {
    const {ch, host} = ctx, n = ch.cards.length, wide = ch.bins.length === 2; let queue = U.shuffle(ch.cards), solved = 0, card = null, stage;
    const box = U.el(`<div class="sort ${wide ? 'two' : 'three'}">${ch.bins.map((b, i) => `<button type="button" class="bin" data-bin="${i}"><kbd>${i + 1}</kbd><strong>${U.escape(b)}</strong><span class="caught"></span></button>`).join('')}<div class="deck"></div></div>`), deck = box.querySelector('.deck'), bins = [...box.querySelectorAll('.bin')]; host.appendChild(box);
    const deal = () => {
      stage?.stop(); deck.innerHTML = ''; const c = card = queue[0]; ctx.round(solved + 1, n);
      const e = U.el(`<div class="scard"><div class="pic"></div><p>${U.chem(c.t)}</p></div>`); deck.appendChild(e); stage = K.stage(e.querySelector('.pic'), (g, t) => { A.light(g, 0, 0, 120, ctx.accent, .22); Scene[c.art](g, t); }, {w:200, h:150, label:c.t});
      let d = null; const over = () => bins.find(b => { const r = b.getBoundingClientRect(), k = e.getBoundingClientRect(), x = k.left + k.width / 2, y = k.top + k.height / 2; return x > r.left - 12 && x < r.right + 12 && y > r.top - 12 && y < r.bottom + 12; });
      e.addEventListener('pointerdown', ev => { d = [ev.clientX, ev.clientY]; e.setPointerCapture(ev.pointerId); e.classList.add('held'); });
      e.addEventListener('pointermove', ev => { if (!d) return; const x = ev.clientX - d[0], y = ev.clientY - d[1]; e.style.transform = `translate(${x}px,${y}px) rotate(${x * .03}deg)`; const o = over(); bins.forEach(b => b.classList.toggle('near', b === o)); });
      const up = () => { if (!d) return; d = null; e.classList.remove('held'); const o = over(); bins.forEach(b => b.classList.remove('near')); if (o) drop(+o.dataset.bin); else e.style.transform = ''; }; e.addEventListener('pointerup', up); e.addEventListener('pointercancel', up);
    };
    const drop = i => {
      if (!card) return; const c = card;
      if (i === c.bin) { queue.shift(); solved++; bins[i].querySelector('.caught').appendChild(U.el(`<i>${U.chem(c.t)}</i>`)); ctx.audio.sfx('place'); if (!queue.length) { card = null; stage.stop(); deck.innerHTML = ''; ctx.win(); } else { ctx.good(c.why); deal(); } }
      else { ctx.miss(c.why); queue.push(queue.shift()); deal(); }
    };
    bins.forEach((b, i) => b.addEventListener('click', () => drop(i)));
    const key = e => { const i = '123'.indexOf(e.key); if (i >= 0 && i < bins.length) drop(i); else if (wide && e.key === 'ArrowLeft') drop(0); else if (wide && e.key === 'ArrowRight') drop(1); }; window.addEventListener('keydown', key);
    deal();
    return {direct:true, reveal() { queue.forEach(c => bins[c.bin].querySelector('.caught').appendChild(U.el(`<i>${U.chem(c.t)}</i>`))); queue = []; card = null; stage?.stop(); deck.innerHTML = ''; }, destroy() { stage?.stop(); window.removeEventListener('keydown', key); }, solve() { while (card) drop(card.bin); }};
  };

  // ---------- conexões: puxe um fio de um lado ao outro ----------
  Games.link = ctx => {
    const {ch, host} = ctx, left = U.shuffle(ch.pairs.map(p => p[0])), right = U.scramble([...ch.pairs.map(p => p[1]), ...(ch.extra || [])]), key = Object.fromEntries(ch.pairs), wire = {}, locked = new Set(); let pick = null, drag = null;
    const box = U.el(`<div class="link"><svg aria-hidden="true"></svg><div class="col l">${left.map((t, i) => `<button type="button" class="node" data-l="${i}"><span>${U.chem(t)}</span><i></i></button>`).join('')}</div><div class="col r">${right.map((t, i) => `<button type="button" class="node" data-r="${i}"><i></i><span>${U.chem(t)}</span></button>`).join('')}</div></div>`); host.appendChild(box);
    const svg = box.querySelector('svg'), L = [...box.querySelectorAll('[data-l]')], R = [...box.querySelectorAll('[data-r]')];
    const port = e => { const b = box.getBoundingClientRect(), r = e.querySelector('i').getBoundingClientRect(); return [r.left + r.width / 2 - b.left, r.top + r.height / 2 - b.top]; };
    const curve = (a, b) => { const m = Math.max(30, Math.abs(b[0] - a[0]) * .5) * Math.sign(b[0] - a[0] || 1); return `M${a[0]} ${a[1]} C${a[0] + m} ${a[1]} ${b[0] - m} ${b[1]} ${b[0]} ${b[1]}`; };
    const draw = () => { svg.innerHTML = Object.entries(wire).map(([l, r]) => `<path class="${locked.has(+l) ? 'ok' : ''}" d="${curve(port(L[l]), port(R[r]))}"/>`).join('') + (drag?.p ? `<path class="live" d="${curve(port(drag.el), drag.p)}"/>` : ''); L.forEach((e, i) => { e.classList.toggle('on', i in wire); e.classList.toggle('ok', locked.has(i)); e.classList.toggle('pick', pick === e); }); R.forEach((e, i) => { const l = Object.keys(wire).find(k => wire[k] === i); e.classList.toggle('on', l !== undefined); e.classList.toggle('ok', l !== undefined && locked.has(+l)); e.classList.toggle('pick', pick === e); }); };
    const join = (a, b) => { const l = a.dataset.l !== undefined ? a : b, r = l === a ? b : a; if (l.dataset.l === undefined || r.dataset.r === undefined) return false; const li = +l.dataset.l, ri = +r.dataset.r; if (locked.has(li)) return true; const old = Object.keys(wire).find(k => wire[k] === ri); if (old !== undefined) { if (locked.has(+old)) return true; delete wire[old]; } wire[li] = ri; ctx.audio.sfx('place'); return true; };
    [...L, ...R].forEach(e => {
      e.addEventListener('pointerdown', ev => { if (ev.button) return; drag = {el:e, x:ev.clientX, y:ev.clientY}; e.setPointerCapture(ev.pointerId); });
      e.addEventListener('pointermove', ev => { if (!drag || drag.el !== e) return; if (!drag.p && Math.hypot(ev.clientX - drag.x, ev.clientY - drag.y) < 8) return; const b = box.getBoundingClientRect(); drag.p = [ev.clientX - b.left, ev.clientY - b.top]; draw(); });
      e.addEventListener('pointerup', ev => { const moved = drag?.p; drag = null; if (moved) { const t = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('.node'); if (t && box.contains(t)) join(e, t); pick = null; e.dataset.skip = 1; setTimeout(() => delete e.dataset.skip, 50); } draw(); });
      e.addEventListener('pointercancel', () => { drag = null; draw(); });
      e.addEventListener('click', () => { if (e.dataset.skip) return; if (pick && pick !== e && join(pick, e)) pick = null; else pick = pick === e ? null : e; ctx.audio.sfx('tick'); draw(); });
    });
    const ro = new ResizeObserver(draw); ro.observe(box);
    const fill = () => { left.forEach((t, i) => { wire[i] = right.indexOf(key[t]); locked.add(i); }); draw(); };
    return {
      check() { const total = left.length, bad = []; for (let i = 0; i < total; i++) if (i in wire) { if (right[wire[i]] === key[left[i]]) locked.add(i); else bad.push(i); } const free = total - Object.keys(wire).length; if (locked.size === total) { draw(); return true; } bad.forEach(i => delete wire[i]); draw(); return bad.length ? `${locked.size ? `${locked.size} de ${total} certas. ` : ''}${bad.length > 1 ? 'Os outros fios não conduzem.' : 'Um fio não conduz.'} ${ch.hint}` : `Falta ligar ${free}.`; },
      reveal:fill, destroy:() => ro.disconnect(), solve:fill
    };
  };

  // ---------- processo: arraste para ordenar e veja até onde a linha funciona ----------
  const Thumb = {
    models:{
      dalton:(g, t) => A.sphere(g, 0, 0, 22, '#8d97a5'),
      thomson:(g, t) => { A.light(g, 0, 0, 36, '#f08d78', .5); A.sphere(g, 0, 0, 22, '#d98a78'); rnd(8, 3).forEach(([a, b], i) => A.sphere(g, Math.cos(i * .8 + 1) * 13 * Math.sqrt(a + .2), Math.sin(i * .8 + 1) * 13 * Math.sqrt(b + .2), 3.4, '#8cc4f2')); },
      rutherford:(g, t) => { for (let i = 0; i < 3; i++) { g.save(); g.rotate(i * 1.047); g.strokeStyle = 'rgba(235,231,223,.35)'; g.lineWidth = 1; g.beginPath(); g.ellipse(0, 0, 25, 9, 0, 0, 7); g.stroke(); const a = t * 2 + i * 2; A.sphere(g, Math.cos(a) * 25, Math.sin(a) * 9, 2.8, '#8cc4f2'); g.restore(); } A.sphere(g, 0, 0, 4.4, '#f08d78'); },
      bohr:(g, t) => { [9, 17, 25].forEach((r, i) => { g.strokeStyle = A.rgba('#f3d9a4', .75 - i * .18); g.lineWidth = 1.4; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); const a = t * (1.6 - i * .4) + i; A.sphere(g, Math.cos(a) * r, Math.sin(a) * r, 2.8, '#8cc4f2'); }); A.sphere(g, 0, 0, 4.4, '#f08d78'); }
    }
  };
  const RADII = {Cl:100, S:104, P:107, Na:186};

  // Cena da separação: ferro, areia e sal em um mesmo béquer.
  const separation = st => (g, t) => {
    K.bench(g, st, 150); const p = st.p, iron = 1 - (p.ima || 0), water = p.agua || 0, filt = p.filtro || 0, evap = p.evapora || 0, sand = 1 - filt, vol = water * (1 - evap);
    const b = A.beaker(g, -92, -40, 184, 190, {level:vol * .72, color:'#9fc3dc', alpha:.4, t});
    if (p.evapora > 0 && p.evapora < 1) { A.light(g, 0, 160, 110, '#ff9a48', .7); for (let i = 0; i < 8; i++) { const q = (t * .5 + i / 8) % 1; g.globalAlpha = (1 - q) * .3; g.fillStyle = '#e8eef2'; g.beginPath(); g.ellipse(Math.sin(i * 2.3 + t) * 46, 20 - q * 110, 18 + q * 26, 13 + q * 14, 0, 0, 7); g.fill(); } g.globalAlpha = 1; }
    const pile = (n, seed, c, s, k, lift = 0) => rnd(n, seed).forEach(([a, c2, z]) => { const x = (a - .5) * 162, y = 143 - c2 * 34 * (1 - Math.abs(a - .5) * 1.4); g.globalAlpha = k; g.fillStyle = c[z * c.length | 0]; g.beginPath(); g.arc(U.lerp(x, x * .3, lift), U.lerp(y, -94 + z * 12, lift), s + z * 1.6, 0, 7); g.fill(); });
    pile(150, 2, ['#d9b57c', '#c79c5e', '#e8cb98'], 2.6, sand); const solid = Math.max(1 - water, evap); if (solid > 0) rnd(70, 5).forEach(([a, c, z], i) => { g.globalAlpha = solid; crystal(g, (a - .5) * 160, 143 - c * 30 * (1 - Math.abs(a - .5) * 1.4), 2.4 + z * 2, i); }); g.globalAlpha = 1;
    if (water > 0 && evap < 1) { g.globalAlpha = water * (1 - evap); ions(g, t, 26, 21, {x:-84, y:b.y, w:168, h:Math.max(20, b.h)}); g.globalAlpha = 1; }
    pile(80, 9, ['#4a525c', '#2c323a', '#6b747e'], 2.4, iron > 0 || p.ima ? 1 : 1, p.ima || 0);
    if (p.ima > 0) { g.fillStyle = '#c0493a'; A.round(g, -46, -152, 92, 30, 6); g.fill(); g.fillStyle = '#dfe3e7'; g.fillRect(-46, -130, 26, 26); g.fillRect(20, -130, 26, 26); g.fillStyle = '#c0493a'; g.fillRect(-46, -142, 26, 14); g.fillRect(20, -142, 26, 14); K.text(g, 'ferro', 84, -100, 14, K.DIM); }
    if (filt > 0) { g.globalAlpha = filt; g.fillStyle = 'rgba(240,236,226,.92)'; A.line(g, [[132, 40], [232, 40], [182, 122]], true); g.fill(); rnd(70, 2).forEach(([a, c]) => { g.fillStyle = '#d2a867'; g.beginPath(); g.arc(182 + (a - .5) * 62 * (1 - c * .7), 58 + c * 46, 2.8, 0, 7); g.fill(); }); K.text(g, 'areia', 182, 26, 14, K.DIM); g.globalAlpha = 1; }
    if (evap >= 1) K.text(g, 'sal', 0, 108, 14, K.DIM);
  };
  // Cena do tratamento de água: turva, com flocos, decantada, filtrada, clorada, na torneira.
  const water = st => (g, t) => {
    const p = st.p, clear = (p.coag || 0) * .15 + (p.dec || 0) * .4 + (p.filt || 0) * .45, col = A.mix('#8a6f45', '#8cc0dd', clear), W = 300, x = -150, y = -120, H = 250;
    K.bench(g, st, 150); g.save(); A.round(g, x, y, W, H, 14); g.clip(); const d = g.createLinearGradient(0, y, 0, y + H); d.addColorStop(0, A.rgba(col, .55)); d.addColorStop(1, A.rgba(A.mix(col, '#0a0e14', .5), .9)); g.fillStyle = d; g.fillRect(x, y + 26 + Math.sin(t) * 2, W, H);
    const flo = p.coag || 0, dec = p.dec || 0, filt = p.filt || 0; rnd(130, 13).forEach(([a, b, z], i) => { const cx = Math.round(a * 11) / 11, cy = Math.round(b * 6) / 6, px = U.lerp(a, cx + (z - .5) * .05, flo), py = U.lerp(U.lerp(b, cy + (a - .5) * .05, flo), .93 + b * .06, dec); g.globalAlpha = 1 - filt; g.fillStyle = flo > .5 ? '#7a5f3a' : '#6d5636'; g.beginPath(); g.arc(x + 12 + px * (W - 24) + Math.sin(t * .8 + i) * 3 * (1 - dec), y + 44 + py * (H - 56) + Math.cos(t * .7 + i) * 3 * (1 - dec), 1.8 + z * 2 + flo * 2.6, 0, 7); g.fill(); }); g.globalAlpha = 1;
    if (filt > 0) { g.globalAlpha = filt; [['#d2b07a', 34], ['#2b2f36', 24], ['#9a948a', 18]].reduce((yy, [c, h]) => { g.fillStyle = c; g.fillRect(x, yy, W, h); return yy + h; }, y + H - 76); g.globalAlpha = 1; }
    if (p.desinf) rnd(16, 23).forEach(([a, b], i) => { g.globalAlpha = p.desinf; A.sphere(g, x + 20 + a * (W - 40), y + 50 + b * (H - 150) + Math.sin(t + i) * 4, 5, '#8ec77c'); }); g.globalAlpha = 1; g.restore();
    g.strokeStyle = 'rgba(226,234,240,.55)'; g.lineWidth = 2; A.round(g, x, y, W, H, 14); g.stroke();
    if (p.controle) { g.globalAlpha = p.controle; g.fillStyle = '#c9a56b'; A.round(g, 150, 40, 62, 14, 4); g.fill(); g.fillRect(198, 50, 14, 18); g.fillStyle = 'rgba(150,205,232,.85)'; g.fillRect(202, 68, 6, 50); A.beaker(g, 180, 92, 50, 56, {level:.7, color:'#a5d3ea', alpha:.55, t, marks:false}); g.globalAlpha = 1; }
  };
  const SCENES = {separation, water};

  Games.process = ctx => {
    const {ch, host} = ctx, goal = ch.steps.map(s => s.id); let order = U.scramble(ch.steps), run = 0, over = false; const H = matchMedia('(max-height:480px)').matches ? 45 : 62, thumbs = ch.thumbs;
    const box = U.el(`<div class="process ${ch.scene ? 'with-scene' : ''}"><ol style="height:${order.length * H}px"></ol></div>`), ol = box.firstElementChild; host.appendChild(box);
    const stops = [], st = ch.scene ? K.stage(box, (...a) => paint(...a), {w:480, h:340, label:'O que acontece em cada etapa'}) : null; if (st) st.p = {}; const paint = st ? SCENES[ch.scene](st) : null;
    const grow = {k:0};
    const items = new Map(order.map(s => {
      const li = U.el(`<li tabindex="0" data-id="${s.id}">${thumbs ? '<div class="thumb"></div>' : '<b></b>'}<span>${U.chem(s.t)}${s.note ? `<small>${ch.hideNotes ? '' : U.escape(s.note)}</small>` : ''}</span><button type="button" class="nudge" aria-label="Subir ${U.escape(s.t)}">↑</button><button type="button" class="nudge" aria-label="Descer ${U.escape(s.t)}">↓</button></li>`); ol.appendChild(li);
      if (thumbs) stops.push(K.stage(li.querySelector('.thumb'), (g, t) => { if (thumbs === 'models') Thumb.models[s.id](g, t); else { const r = U.lerp(17, RADII[s.id] * .155, grow.k); A.light(g, 0, 0, r * 1.7, A.atomColor[s.id], .3); A.sphere(g, 0, 0, r, A.atomColor[s.id]); K.text(g, s.id, 0, 5, 14, '#12161d', 600); } }, {w:64, h:60, label:s.t}));
      const [up, down] = li.querySelectorAll('button'), by = d => { const i = order.indexOf(s), j = i + d; if (over || j < 0 || j >= order.length) return; order.splice(i, 1); order.splice(j, 0, s); ctx.audio.sfx('tick'); layout(); }; up.onclick = () => by(-1); down.onclick = () => by(1); li.addEventListener('keydown', e => { if (e.key === 'ArrowUp') { e.preventDefault(); by(-1); } if (e.key === 'ArrowDown') { e.preventDefault(); by(1); } });
      let d = null; li.addEventListener('pointerdown', e => { if (over || e.target.closest('button')) return; d = {y:e.clientY, top:order.indexOf(s) * H}; li.setPointerCapture(e.pointerId); li.classList.add('held'); });
      li.addEventListener('pointermove', e => { if (!d) return; const y = U.clamp(d.top + e.clientY - d.y, -10, (order.length - 1) * H + 10); li.style.transform = `translateY(${y}px)`; const to = U.clamp(Math.round(y / H), 0, order.length - 1), i = order.indexOf(s); if (to !== i) { order.splice(i, 1); order.splice(to, 0, s); ctx.audio.sfx('tick'); layout(s); } });
      const end = () => { if (!d) return; d = null; li.classList.remove('held'); layout(); }; li.addEventListener('pointerup', end); li.addEventListener('pointercancel', end); return [s, li];
    }));
    const layout = skip => order.forEach((s, i) => { const li = items.get(s); if (s !== skip) li.style.transform = `translateY(${i * H}px)`; const b = li.querySelector('b'); if (b) b.textContent = i + 1; li.classList.remove('ok', 'bad'); });
    layout();
    const finish = () => { if (thumbs === 'radii') K.tween(700, k => grow.k = U.ease(k)); if (ch.hideNotes) items.forEach((li, s) => { li.querySelector('small').textContent = s.note; }); };
    const play = async n => { const me = ++run; if (st) st.p = {}; for (let i = 0; i < n; i++) { items.get(order[i]).classList.add('ok'); ctx.audio.sfx('place'); if (st) await K.tween(720, k => { if (me === run) st.p[order[i].id] = U.ease(k); }); else await K.wait(200); if (me !== run) return; } };
    return {
      async check() { over = true; items.forEach(li => li.classList.remove('ok', 'bad')); let n = 0; while (n < order.length && order[n].id === goal[n]) n++; await play(n); if (n === order.length) { finish(); return true; } over = false; items.get(order[n]).classList.add('bad'); return n ? `${n === 1 ? 'A primeira etapa funciona' : `As ${n} primeiras funcionam`}, mas a linha para em “${order[n].t}”.` : `Não dá para começar por “${order[0].t}”.`; },
      reveal() { order = goal.map(id => ch.steps.find(s => s.id === id)); layout(); over = true; play(order.length); finish(); }, destroy() { run++; st?.stop(); stops.forEach(s => s.stop()); }, solve() { order = goal.map(id => ch.steps.find(s => s.id === id)); layout(); }
    };
  };

  // ---------- evidências ----------
  Games.evidence = ctx => {
    const {ch, host} = ctx, items = U.shuffle(ch.items), on = new Set(), sure = new Set(), box = U.el(`<div class="evidence">${items.map((x, i) => `<button type="button" class="evid" data-i="${i}" aria-pressed="false"><span>${U.chem(x.t)}</span><small></small></button>`).join('')}</div>`), bs = [...box.children]; host.appendChild(box);
    const why = (i, cls) => { bs[i].classList.add(cls); bs[i].querySelector('small').innerHTML = U.chem(items[i].why); };
    bs.forEach((b, i) => b.addEventListener('click', () => { if (sure.has(i)) return; b.classList.remove('bad'); b.querySelector('small').textContent = ''; on.has(i) ? on.delete(i) : on.add(i); b.setAttribute('aria-pressed', String(on.has(i))); ctx.audio.sfx('tick'); }));
    const all = () => items.forEach((x, i) => { on.delete(i); if (x.ok) { on.add(i); sure.add(i); } bs[i].setAttribute('aria-pressed', String(x.ok)); why(i, x.ok ? 'ok' : 'off'); });
    return {check() { if (!on.size) return 'Escolha pelo menos uma.'; const wrong = [...on].filter(i => !items[i].ok), miss = items.filter((x, i) => x.ok && !on.has(i)).length; if (!wrong.length && !miss) { all(); return true; } [...on].forEach(i => { if (items[i].ok) { sure.add(i); why(i, 'ok'); } else { on.delete(i); bs[i].setAttribute('aria-pressed', 'false'); why(i, 'bad'); } }); return wrong.length ? `${wrong.length > 1 ? `${wrong.length} escolhas não sustentam` : 'Uma escolha não sustenta'} a conclusão.${miss ? ` Falta${miss > 1 ? 'm' : ''} ${miss}.` : ''}` : `Todas certas até aqui. Falta${miss > 1 ? 'm' : ''} ${miss}.`; }, reveal:all, solve() { items.forEach((x, i) => { if (x.ok !== on.has(i)) bs[i].click(); }); }};
  };

  // ---------- reconhecimento em 3D ----------
  Games.identify = ctx => {
    const {ch, host} = ctx, rounds = U.shuffle(ch.rounds); let i = 0, lock = false; const st = K.stage(host, (g, t, dt) => {
      const r = rounds[Math.min(i, rounds.length - 1)]; spin.step(dt); K.bench(g, st, 158); const ms = r.mols || [r.mol]; ms.forEach((k, n) => { const m = A.mol(k), x = ms.length > 1 ? (n ? 160 : -160) : 0, s = Math.min(82, (ms.length > 1 ? 128 : 136) / m.size); A.light(g, x, -14, 180, ctx.accent, .22); A.drawMol(g, m, x, -14, s, spin.ry, spin.rx); });
      K.text(g, r.formula || r.label, 0, 192, 22, K.INK, 500);
    }, {label:'Modelo tridimensional: arraste para girar'}), spin = st.spin(.45);
    const row = U.el(`<div class="options">${ch.options.map(o => `<button type="button" class="opt">${U.escape(o)}</button>`).join('')}</div>`), bs = [...row.children]; host.appendChild(row); ctx.round(1, rounds.length);
    const next = async () => { const r = rounds[i]; lock = true; bs[ch.options.indexOf(r.answer)].classList.add('ok'); if (i === rounds.length - 1) return ctx.win(); ctx.audio.sfx('success'); ctx.good(`${r.formula ? r.label + ': ' : ''}${r.why}`); await K.wait(1500); if (!st.alive) return; i++; lock = false; ctx.round(i + 1, rounds.length); bs.forEach(b => b.classList.remove('ok', 'bad')); };
    bs.forEach((b, n) => b.addEventListener('click', () => { if (lock || b.classList.contains('bad')) return; if (ch.options[n] === rounds[i].answer) next(); else { b.classList.add('bad'); ctx.miss(rounds[i].mols ? 'Não é essa a diferença. Compare as duas estruturas outra vez.' : `Não é ${ch.options[n].toLowerCase()}. Gire a molécula e observe de novo.`); } }));
    return {direct:true, reveal() { lock = true; bs.forEach(b => b.classList.remove('bad')); bs[ch.options.indexOf(rounds[i].answer)].classList.add('ok'); }, destroy:() => st.stop(), async solve() { while (i < rounds.length - 1) { const k = i; bs[ch.options.indexOf(rounds[i].answer)].click(); while (i === k) await K.wait(60); } bs[ch.options.indexOf(rounds[i].answer)].click(); }};
  };

  // ---------- decisão ----------
  Games.choice = ctx => {
    const {ch, host} = ctx, opts = U.shuffle(ch.options), box = U.el(`<div class="choice">${opts.map((o, i) => `<button type="button" class="evid" data-i="${i}"><span>${U.chem(o.t)}</span><small></small></button>`).join('')}</div>`), bs = [...box.children]; host.appendChild(box);
    const pick = i => { if (bs[i].classList.contains('bad')) return; if (opts[i].ok) { bs[i].classList.add('ok'); ctx.win(); } else { bs[i].classList.add('bad'); bs[i].querySelector('small').innerHTML = U.chem(opts[i].why); ctx.miss('Esse critério deixa algo importante de fora.'); } }; bs.forEach((b, i) => b.addEventListener('click', () => pick(i)));
    return {direct:true, reveal() { bs[opts.findIndex(o => o.ok)].classList.add('ok'); }, solve() { pick(opts.findIndex(o => o.ok)); }};
  };
})();
