/* Hotel Alchy — gente e bichos: esculpe, veste e anima.
   Cada pessoa tem tronco, cabeça, braços com cotovelo e pernas com joelho; uma pose
   é um punhado de ângulos, e o corpo vai de uma pose à outra sem saltos. */
(function () {
  'use strict';
  const HA = window.HA, M = HA.M, T = M.trs, PI = Math.PI, Forma = HA.Forma, mis = HA.misturar;

  /* opções do guarda-roupa; os códigos vêm da primeira versão */
  HA.VISUAL = {
    corpo: { masculine: 'Masculino', feminine: 'Feminino' },
    hairStyle: { short: 'Curto', waves: 'Ondulado', curly: 'Cacheado', afro: 'Black power', bob: 'Chanel', long: 'Longo', ponytail: 'Rabo de cavalo', bun: 'Coque', braids: 'Tranças', dreads: 'Dreads', pigtails: 'Maria-chiquinha', spiky: 'Espetado', mohawk: 'Moicano', buzzcut: 'Raspado', none: 'Careca' },
    facialHair: { none: 'Sem barba', mustache: 'Bigode', goatee: 'Cavanhaque', beard: 'Barba curta', full_beard: 'Barba cheia' },
    eyeShape: { almond: 'Amendoado', round: 'Redondo', narrow: 'Estreito', upturned: 'Puxado', downturned: 'Suave', hooded: 'Profundo' },
    eyeStyle: { neutral: 'Sereno', happy: 'Feliz', cute: 'Doce', sleepy: 'Cansado', surprised: 'Surpreso', angry: 'Bravo' },
    noseStyle: { classic: 'Clássico', button: 'Arrebitado', aquiline: 'Aquilino', wide: 'Largo', pointed: 'Fino', rounded: 'Redondo' },
    mouthStyle: { smile: 'Sorriso', neutral: 'Neutra', laugh: 'Risada', small: 'Pequena', large: 'Larga', thick_lips: 'Lábios cheios', sad: 'Triste', surprised: 'Surpresa' },
    chinStyle: { classic: 'Clássico', round: 'Redondo', pointed: 'Fino', square: 'Quadrado', prominent: 'Marcado' },
    topStyle: { labcoat: 'Jaleco', suit: 'Terno', vest: 'Colete', sweater: 'Suéter', jacket: 'Jaqueta', tshirt: 'Camiseta', hoodie: 'Moletom', overalls: 'Macacão', dress: 'Vestido', apron: 'Avental', tanktop: 'Regata' },
    accessory: { none: 'Nenhum', glasses: 'Óculos', goggles: 'Óculos de proteção', cap: 'Boné', beanie: 'Touca', headband: 'Faixa', headphones: 'Fones', mask: 'Máscara', eyepatch: 'Tapa-olho' },
    pele: ['#f6d3b8', '#ecbf9c', '#dba57e', '#c48a60', '#a56c47', '#84502f', '#643a22', '#472917'],
    cabelo: ['#1c1715', '#3a2419', '#5e3a22', '#8a5a34', '#b98a4e', '#e0c084', '#a8432b', '#8f9298', '#e3e1da', '#7d4f86', '#2f6f86', '#4a7d5a'],
    olhos: ['#3a2618', '#6b4526', '#4d7a4c', '#3f7f9c', '#4a5f9a', '#7d8086', '#7a4a86'],
    roupa: ['#f3eee2', '#1d4a42', '#22526a', '#7a2935', '#bf6346', '#d9a441', '#8dab97', '#d8a39c', '#2c2f36', '#5b6470', '#6a5487', '#8a5a34'],
    sapato: ['#2a2220', '#5c3a28', '#8a4b2e', '#f0ebdf', '#22526a', '#7a2935', '#d9a441']
  };
  /* tons amarelos da primeira versão viram tons de pele de verdade */
  const PELE_ANTIGA = { '#fde2c4': '#f6d3b8', '#fca5a5': '#ecbf9c', '#fcd34d': '#ecbf9c', '#d4a373': '#dba57e', '#a0522d': '#a56c47', '#6b3e26': '#84502f', '#3d2314': '#472917' };
  HA.pele = c => PELE_ANTIGA[c] || c || '#ecbf9c';

  /* ---------- cabeça ---------- */
  function cabeca(c) {
    const F = new Forma(), pele = HA.pele(c.skinColor), fem = c.bodyType === 'feminine'; const q = c.chinStyle || 'classic';
    const buf = { pos: [], col: [], idx: [] }, n = 30, m = 40, K = { classic: [.17, .03], round: [.08, .0], pointed: [.30, .03], square: [.06, .03], prominent: [.13, .06], cleft: [.13, .05] }[q] || [.17, .03];
    for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const e = -PI / 2 + i / n * PI, a = PI + j / m * 2 * PI, ce = Math.cos(e), se = Math.sin(e); let x = Math.sin(a) * ce * .170, y = se * .190, z = Math.cos(a) * ce; z *= z < 0 ? .191 : .177; const b = Math.max(0, -y / .19); x *= 1 - K[0] * b * b * 1.6 - (fem ? .03 : 0) * b; if (z > 0) { z += K[1] * Math.pow(b, 1.6) * Math.max(0, Math.cos(a)) * .9; x *= 1 + .05 * Math.exp(-Math.pow((y + .045) / .05, 2)); } if (q === 'square' && b > .5) y *= .96; buf.pos.push(x, y, z); buf.col.push(1, 1, 1); }
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j; buf.idx.push(a, a + 1, a + m + 2, a, a + m + 2, a + m + 1); }
    F.mat(pele, .62); const bz0 = F.P.length / 3; F.crua(buf);
    /* rubor pintado na própria pele: bochechas e ponta do nariz */
    const ru = HA.rgb('#d8604c'), fr = fem ? .42 : .30; for (let i = bz0; i < F.P.length / 3; i++) { const x = Math.abs(F.P[i * 3]), y = F.P[i * 3 + 1], z = F.P[i * 3 + 2]; if (z < .02) continue; const k = fr * Math.exp(-((x - .098) ** 2 + (y + .048) ** 2) / .0011); for (let q = 0; q < 3; q++) F.C[i * 4 + q] += (ru[q] - F.C[i * 4 + q]) * k; }
    const lado = f => { f(-1); f(1); };
    lado(s => { F.em(s * .166, -.005, -.005, 0, s * .3, s * -.12, () => { F.mat(pele, .62); F.esfera(.036, 0, 0, 0, .5, 1.05, .8, 12); F.mat(mis(pele, '#b0503c', .25), .7); F.esfera(.02, s * .012, 0, .008, .5, 1, .7, 8); }); });
    /* nariz */
    const N = { classic: [.021, 1, 1.25, 1], button: [.021, 1, .85, 1.05], aquiline: [.021, .9, 1.7, 1.25], wide: [.026, 1.3, 1, .95], pointed: [.018, .85, 1.35, 1.3], rounded: [.026, 1.05, 1, 1.1] }[c.noseStyle || 'classic'] || [.021, 1, 1.25, 1]; F.mat(mis(pele, '#c8644c', .10), .6); F.esfera(N[0] * .92, 0, -.028, .176, N[1], N[2], N[3], 12);
    /* boca */
    const labio = mis(pele, fem ? '#b33a4c' : '#9a4438', fem ? .62 : .42), bz = x => .1775 * Math.sqrt(Math.max(0, 1 - (x / .16) ** 2)) - .006, by = -.082, tb = (w, cv, r) => { const P = []; for (let i = -4; i <= 4; i++) { const x = i / 4 * w; P.push([x, by + cv * (x / w) ** 2, bz(x) + K[1] * .25]); } F.tubo(P, t => r * (.45 + .55 * Math.sin(t * PI)), 7, 2); }; F.mat(labio, .45);
    const bo = c.mouthStyle || 'smile'; if (bo === 'smile') tb(.042, .016, .0075); else if (bo === 'sad') tb(.036, -.012, .0072); else if (bo === 'small') tb(.02, .004, .0078); else if (bo === 'large') tb(.058, .012, .0085); else if (bo === 'thick_lips') tb(.036, .007, .0125); else if (bo === 'surprised') { F.mat('#5a1f22', .6); F.esfera(.019, 0, by, .169, .85, 1.15, .4, 12); } else if (bo === 'laugh') { F.mat('#5a1f22', .6); F.em(0, by + .012, .163, PI / 2, 0, 0, () => F.torno([[0, 0], [.036, 0], [.034, .014], [0, .016]], 16, 0, 0, 0, { arco: PI, ini: -PI / 2 })); F.mat('#fbf7ee', .3); F.caixa(.05, .009, .008, 0, by + .002, .176, .003); } else tb(.034, .002, .0072);
    /* barba */
    if (c.facialHair && c.facialHair !== 'none') { F.mat(mis(c.hairColor || '#3a2419', '#000000', .08), .9); const fh = c.facialHair; if (fh !== 'goatee') lado(s => F.tubo([[s * .004, -.055, .182], [s * .024, -.056, .178], [s * .046, -.07, .164]], t => .0115 * (1 - t * .75), 7, 3)); if (fh === 'goatee') F.tufo(.030, 0, -.142, .148, .95, 1.1, .7, 1, .1, 12); if (fh === 'beard' || fh === 'full_beard') { const g = fh === 'full_beard' ? 1 : .55; for (let i = -8; i <= 8; i++) { const a = i / 8 * 1.5, y = -.115 + Math.abs(a) * .062 - (g - .55) * .03; F.tufo(.028 + g * .009, Math.sin(a) * (.128 + g * .012), y, Math.cos(a) * (.142 + g * .012), 1, 1.25, .85, i, .12, 9); } } }
    /* cabelo */
    const chapeu = c.accessory === 'cap' || c.accessory === 'beanie'; if (c.hairStyle && c.hairStyle !== 'none') { F.mat(c.hairColor || '#3a2419', .52); F.crua(HA.penteado(c.hairStyle, chapeu), true); }
    if (c.hairStyle === 'ponytail') { F.mat('vinho', .5); F.toro(.034, .012, 0, .085, -.192, PI / 2); } if (c.hairStyle === 'braids') { F.mat('latao'); lado(s => F.toro(.022, .007, s * .18, -.29, -.03)); }
    /* acessórios */
    const ac = c.accessory; if (ac === 'glasses') { F.mat('latao', .25); lado(s => { F.em(s * .062, .018, .181, PI / 2, 0, 0, () => F.toro(.037, .0042, 0, 0, 0, 0, 0, 0, 22)); F.tubo([[s * .098, .026, .172], [s * .158, .028, .10], [s * .172, .02, 0]], .0042, 6, 3); }); F.tubo([[-.026, .024, .186], [0, .031, .19], [.026, .024, .186]], .0042, 6, 3); }
    else if (ac === 'goggles') { F.mat('grafite', .7); F.toro(.185, .012, 0, .03, 0); lado(s => { F.em(s * .06, .022, .168, PI / 2, s * .28, 0, () => { F.mat('latao'); F.cil(.047, .044, .03, 0, 0, 0, 20); F.mat('#8fd0dc', .08); F.cil(.037, .037, .008, 0, .026, 0, 18, .003); }); }); }
    else if (ac === 'cap') { F.mat('vinho', .8); F.cupula(.2, 0, .07, -.004, .86, 24); F.em(0, .085, .13, .12, 0, 0, () => F.em(0, 0, 0, 0, 0, 0, [1.05, 1, 1.1], () => F.cil(.145, .15, .014, 0, 0, .03, 22, .006))); F.mat('latao'); F.esfera(.016, 0, .243, 0, 1, .6, 1, 8); }
    else if (ac === 'beanie') { F.mat('petroleo', .95); F.cupula(.2, 0, .098, -.014, .86, 24); F.mat(mis('petroleo', '#ffffff', .15), .95); F.toro(.190, .028, 0, .106, -.012); F.mat('marfim', .95); F.tufo(.046, 0, .285, -.014, 1, 1, 1, 2, .14, 10); }
    else if (ac === 'headband') { F.mat('terracota', .8); F.torno([[.190, -.02], [.195, 0], [.190, .02], [.18, .02], [.18, -.02]], 26, 0, .092, -.004); }
    else if (ac === 'headphones') { F.mat('grafite', .4); F.em(0, 0, -.004, PI / 2, 0, 0, () => F.toro(.215, .013, 0, 0, 0, 0, 0, PI, 22, PI)); lado(s => F.em(s * .186, -.005, -.004, 0, 0, s * -PI / 2, () => { F.mat('grafite', .5); F.cil(.05, .052, .03, 0, 0, 0, 18); F.mat('latao'); F.cil(.036, .032, .012, 0, .03, 0, 18); })); }
    else if (ac === 'mask') { F.mat('#d5e4e8', .9); F.em(0, -.068, .108, 0, 0, 0, [1.28, 1, .98], () => F.esfera(.084, 0, 0, 0, 1, .74, 1, 18)); F.mat('marfim'); lado(s => F.tubo([[s * .1, -.05, .13], [s * .16, -.02, .05], [s * .17, 0, .0]], .003, 5, 3)); }
    else if (ac === 'eyepatch') { F.mat('preto', .7); F.esfera(.042, .062, .018, .152, 1, 1, .62, 14); F.em(0, .045, 0, 0, 0, -.28, () => F.toro(.184, .0055, 0, 0, 0)); }
    return F;
  }
  /* olhos abertos e fechados, em malhas à parte para piscar */
  function olhos(c, fechado) {
    const F = new Forma(), pele = HA.pele(c.skinColor), fem = c.bodyType === 'feminine', st = c.eyeStyle || 'neutral', sh = { almond: [1.02, .98, 0], round: [1.08, 1.14, 0], narrow: [1.1, .72, .05], upturned: [1.04, .92, .16], downturned: [1.02, .96, -.14], hooded: [1.04, .84, 0] }[c.eyeShape || 'almond'] || [1, 1, 0], sob = c.hairStyle === 'none' && c.hairColor === undefined ? '#3a2419' : mis(c.hairColor || '#3a2419', '#000000', .15);
    for (const s of [-1, 1]) {
      const inc = st === 'angry' ? .32 : st === 'surprised' ? -.1 : st === 'happy' ? -.06 : 0; F.mat(sob, .85); const y0 = .070 + (st === 'surprised' ? .014 : st === 'angry' ? -.008 : 0); F.tubo([[s * .030, y0 + .001 - inc * .03, .166], [s * .060, y0 + .008, .158], [s * .094, y0 - .002 + inc * .03, .136]], t => (fem ? .0056 : .0078) * (1 - .55 * t), 7, 3);
      if (c.accessory === 'eyepatch' && s > 0) continue;
      F.em(s * .062, .016, .1505, 0, s * .22, s * sh[2], () => {
        const cil = () => { F.mat('#241a18', .7); F.tubo([[-.033 * sh[0], fechado ? 0 : .012, .012], [0, fechado ? -.008 : .034 * sh[1], .017], [.033 * sh[0], fechado ? 0 : .012, .012]], fem ? .0044 : .0032, 6, 4); if (fem && !fechado) F.membro([s * .031, .013, .012], [s * .044, .022, .006], .0032, .0012, 5); };
        if (fechado || st === 'happy') { F.mat('#241a18', .7); const k = st === 'happy' ? .016 : -.008; F.tubo([[-.028, 0, .012], [0, k, .019], [.028, 0, .012]], .0046, 6, 4); return; }
        F.mat('#fbf8f2', .18); F.em(0, 0, 0, 0, 0, 0, [sh[0], sh[1] * (st === 'surprised' ? 1.14 : 1), 1], () => F.esfera(.034, 0, 0, 0, 1, 1.06, .5, 16)); const ir = st === 'cute' ? .0245 : st === 'surprised' ? .0165 : .0205;
        F.mat(c.eyeColor || '#3a2618', .25); F.esfera(ir, 0, -.001, .0105, 1, 1.06, .42, 14); F.mat('#120c0b', .12); F.esfera(ir * .55, 0, -.001, .0172, 1, 1.05, .3, 12); F.mat('#ffffff', .1, 0, { luz: .25 }); F.esfera(ir * .24, -.006, .008, .0205, 1, 1, .5, 7);
        if (st === 'sleepy' || c.eyeShape === 'hooded') { F.mat(mis(pele, '#000000', .06), .6); F.em(0, .013, .003, .25, 0, 0, () => F.esfera(.037, 0, .006, 0, 1.02, .6, .52, 14)); } cil();
      });
    }
    return F;
  }

  /* ---------- roupas ---------- */
  const CURTA = new Set(['tshirt', 'overalls', 'dress', 'apron']);
  function corManga(c) { const t = c.topStyle || 'labcoat'; return t === 'labcoat' ? '#f4f1e8' : t === 'suit' ? '#2c2f36' : t === 'vest' || t === 'apron' ? '#f4f1e8' : t === 'overalls' ? '#efe2c6' : c.topColor || '#22526a'; }
  function tronco(c) {
    const F = new Forma(), fem = c.bodyType === 'feminine', st = c.topStyle || 'labcoat', cor = c.topColor || '#22526a', pele = HA.pele(c.skinColor), cal = c.pantsColor || '#22526a', fz = .74;
    const cin = fem ? .108 : .135, om = fem ? .152 : .178, qd = fem ? .148 : .138; const P = (g, y0, y1) => [[qd + g, -.02], [qd * .99 + g, .04], [cin + g, .16], [(cin + om) / 2 + g + (fem ? .012 : 0), .27], [om + g * .7, .355], [om * .82 + g * .5, .405], [.075 + g * .3, .432], [.055, .445]].filter(p => p[1] >= y0 && p[1] <= y1);
    const camisa = { labcoat: cor === '#ffffff' ? '#8fb0c0' : cor, suit: '#f4f1e8', vest: '#f4f1e8', jacket: '#efe6d3', overalls: '#efe2c6', apron: '#f4f1e8' }[st] || cor;
    F.em(0, 0, 0, 0, 0, 0, [1, 1, fz], () => {
      F.mat(st === 'dress' ? cor : cal, .8); F.torno([[0, -.075], [qd * .7, -.07], [qd * 1.03, -.02], [qd * 1.01, .05], [cin * 1.04, .13]], 24);
      F.mat(st === 'tanktop' ? cor : camisa, st === 'sweater' ? .95 : .8); F.torno(P(.004, .08, .5), 24); if (st === 'tanktop') { F.mat(pele, .62); F.torno([[om * .86, .39], [.076, .433], [.055, .445]], 24); }
      if (st !== 'dress' && st !== 'sweater' && st !== 'hoodie') { F.mat('couro', .5); F.torno([[qd * .93, .085], [qd * .95, .09], [qd * .92, .118], [qd * .9, .12]], 24); }
    });
    const fr = (x, y, g) => { const r = (y < .16 ? HA.mix(qd, cin, Math.max(0, (y - .04) / .12)) : y < .355 ? HA.mix(cin, om, (y - .16) / .195) : om * .9) + g; return fz * Math.sqrt(Math.max(.0001, r * r - x * x)); };
    const abre = (g, y0, ang, cr, extra) => F.em(0, 0, 0, 0, 0, 0, [1, 1, fz], () => { F.mat(cr, .72); const p = P(g, .0, .43); const b = extra ? [[qd + g + extra * .055, y0], [qd + g + extra * .03, y0 * .5]] : [[qd + g, y0]]; const pf = [...b, ...p]; F.torno(pf, 24, 0, 0, 0, { arco: 2 * PI - ang * 2, ini: ang }); F.torno(pf.map(q => [q[0] - .008, q[1]]).reverse(), 24, 0, 0, 0, { arco: 2 * PI - ang * 2, ini: ang }); });
    const lapela = (cr, g, y1) => { F.mat(cr, .7); for (const s of [-1, 1]) F.em(0, 0, 0, 0, 0, 0, () => { const a = [s * .05, .41, fr(.05, .38, g) + .004], b = [s * .034, y1, fr(.034, y1, g) + .012]; const d = [s * .092, .335, fr(.092, .335, g) + .010]; const n = [0, .1, 1]; const v = [a, b, d].map(p => F.vert(p[0], p[1], p[2], ...n)); s > 0 ? F.tri(v[0], v[1], v[2]) : F.tri(v[0], v[2], v[1]); s > 0 ? F.tri(v[0], v[2], v[1]) : F.tri(v[0], v[1], v[2]); }); };
    if (st === 'labcoat') { abre(.016, -.30, .26, '#f4f1e8', 1); lapela('#e4dfd0', .018, .2); F.mat('#e4dfd0', .75); F.caixa(.066, .07, .01, .088, .24, fr(.088, .27, .016) + .002, .004); for (const s of [-1, 1]) F.caixa(.07, .08, .01, s * .1, -.12, fr(.1, 0, .035) + .012, .004); F.mat('petroleo'); F.cil(.0045, .0045, .05, .075, .285, fr(.075, .3, .018) + .004, 6); F.mat('terracota'); F.cil(.0045, .0045, .045, .092, .283, fr(.092, .3, .018) + .003, 6); F.mat('latao'); for (let i = 0; i < 3; i++) F.esfera(.008, .062, .18 - i * .085, fr(.062, Math.max(.05, .18 - i * .085), .02) + .006, 1, 1, .5, 7); }
    else if (st === 'suit' || st === 'jacket' || st === 'vest') { const cr = st === 'suit' ? '#2c2f36' : cor; abre(.013, st === 'suit' ? -.10 : -.02, st === 'vest' ? .30 : .27, cr); lapela(st === 'jacket' ? mis(cr, '#ffffff', .14) : mis(cr, '#ffffff', .08), .014, .2); if (st === 'suit') { F.mat('vinho', .5); F.em(0, .30, fr(0, .3, .006) + .004, -.08, 0, 0, () => { F.caixa(.03, .024, .014, 0, .09, 0, .005); F.recorte([[-.012, .09], [-.021, -.06], [0, -.09], [.021, -.06], [.012, .09]], .008); }); } if (st === 'vest') { F.mat('latao'); for (let i = 0; i < 3; i++) F.esfera(.008, .035, .2 - i * .055, fr(.035, .2 - i * .055, .015) + .004, 1, 1, .5, 7); F.mat('vinho', .6); F.em(0, .405, fr(0, .38, 0) + .01, 0, 0, 0, () => { for (const s of [-1, 1]) F.recorte([[0, .01], [s * .045, .028], [s * .045, -.028], [0, -.01]].sort(() => 0), .012); F.esfera(.012, 0, 0, .004, 1, 1, .8, 8); }); } if (st === 'jacket') { F.mat('aco'); for (const s of [-1, 1]) F.caixa(.006, .32, .008, s * .046, .0, fr(.046, .16, .014) + .01, .002); } }
    else if (st === 'sweater') { F.mat(mis(cor, '#ffffff', .12), .95); F.em(0, 0, 0, 0, 0, 0, [1, 1, fz], () => { F.toro(.078, .02, 0, .438, 0); F.torno([[qd + .006, -.005], [qd + .018, .01], [qd + .016, .045], [qd + .004, .06]], 24); }); for (const x of [-.05, 0, .05]) { const pt = []; for (let i = 0; i <= 6; i++) { const y = .07 + i * .05; pt.push([x + (i % 2 ? .01 : -.01), y, fr(x, y, .004) + .003]); } F.tubo(pt, .007, 5, 2); } }
    else if (st === 'hoodie') { F.mat(mis(cor, '#000000', .1), .92); F.em(0, .41, -.03, .5, 0, 0, () => F.toro(.1, .038, 0, 0, -.01, 0, 0, 0, 20)); F.caixa(.15, .09, .02, 0, .1, fr(0, .14, .0) + .004, .009); F.mat('marfim'); for (const s of [-1, 1]) F.tubo([[s * .03, .4, fr(.03, .38, .02)], [s * .034, .3, fr(.034, .3, .008) + .006]], .0045, 5, 2); }
    else if (st === 'overalls') { F.mat(cal, .85); F.caixa(.17, .16, .014, 0, .13, fr(0, .2, .002), .006); F.caixa(.09, .06, .012, 0, .16, fr(0, .2, .01) + .004, .004); for (const s of [-1, 1]) { F.tubo([[s * .068, .28, fr(.068, .28, .006)], [s * .075, .42, .03], [s * .07, .42, -.05], [s * .05, .2, -fr(.05, .2, .008)]], .012, 6, 4); F.mat('latao'); F.esfera(.012, s * .068, .28, fr(.068, .28, .012) + .004, 1, 1, .6, 8); F.mat(cal, .85); } }
    else if (st === 'dress') { F.mat(cor, .82); F.em(0, 0, 0, 0, 0, 0, [1, 1, .86], () => { const pf = [[.27, -.34], [.235, -.2], [.18, -.02], [cin + .012, .12]]; F.torno(pf, 30, 0, 0, 0, { onda: .04, nOnda: 9 }); F.torno(pf.map(q => [q[0] - .006, q[1]]).reverse(), 30, 0, 0, 0, { onda: .04, nOnda: 9 }); }); F.mat('latao', .5); F.em(0, 0, 0, 0, 0, 0, [1, 1, fz], () => F.torno([[cin + .012, .125], [cin + .016, .135], [cin + .012, .165], [cin + .004, .17]], 24)); }
    else if (st === 'apron') { F.mat(cor === '#ffffff' ? '#1d4a42' : cor, .85); F.caixa(.17, .2, .012, 0, .14, fr(0, .22, .004), .005); F.em(0, 0, 0, 0, 0, 0, [1, 1, fz], () => { const pf = [[qd + .05, -.26], [qd + .018, .02], [cin + .014, .15]]; F.torno(pf, 18, 0, 0, 0, { arco: 2.2, ini: -1.1 }); F.torno(pf.map(q => [q[0] - .006, q[1]]).reverse(), 18, 0, 0, 0, { arco: 2.2, ini: -1.1 }); }); F.mat('marfim'); for (const s of [-1, 1]) F.tubo([[s * .075, .33, fr(.075, .33, .006)], [s * .06, .43, .02], [0, .44, -.06]], .006, 5, 3); }
    else if (st === 'tshirt') { F.mat(mis(cor, '#ffffff', .18), .85); F.em(0, 0, 0, 0, 0, 0, [1, 1, fz], () => F.toro(.066, .008, 0, .438, 0)); }
    F.mat(pele, .62); F.cil(.052, .05, .1, 0, .42, 0, 14, 0); return F;
  }
  function braco(c) { const F = new Forma(), st = c.topStyle || 'labcoat', nua = st === 'tanktop', r = c.bodyType === 'feminine' ? .043 : .052; F.mat(nua ? HA.pele(c.skinColor) : corManga(c), .78); F.esfera(r * 1.04, 0, 0, 0, 1, .95, 1, 12); F.membro([0, 0, 0], [0, -.185, 0], r, r * .86, 12); if (CURTA.has(st)) { F.cil(r * 1.18, r * 1.1, .02, 0, -.12, 0, 14, .005); F.mat(HA.pele(c.skinColor), .62); F.membro([0, -.11, 0], [0, -.187, 0], r * .84, r * .82, 12); } return F; }
  function antebraco(c) {
    const F = new Forma(), st = c.topStyle || 'labcoat', pele = HA.pele(c.skinColor), curta = CURTA.has(st) || st === 'tanktop', r = c.bodyType === 'feminine' ? .037 : .044; F.mat(curta ? pele : corManga(c), .78); F.membro([0, 0, 0], [0, -.15, 0], r, r * (curta ? .74 : .95), 12); if (!curta) { F.mat(mis(corManga(c), '#000000', .10), .8); F.cil(r * 1.05, r * 1.02, .02, 0, -.175, 0, 14, .005); }
    F.mat(pele, .62); F.membro([0, -.165, 0], [0, -.185, 0], r * .66, r * .66, 10); F.em(0, -.215, .002, 0, 0, 0, () => { F.esfera(.034, 0, 0, 0, .72, 1.12, 1, 12); for (let i = 0; i < 4; i++) F.membro([0, -.022, -.021 + i * .014], [-.004, -.055 + Math.abs(i - 1.5) * .005, -.022 + i * .0145], .0088, .0075, 7); F.membro([-.006, .004, .027], [-.012, -.026, .040], .0098, .0082, 7); }); return F;
  }
  function coxa(c) { const F = new Forma(), st = c.topStyle, fem = c.bodyType === 'feminine', nu = st === 'dress'; F.mat(nu ? mis(HA.pele(c.skinColor), '#3a2a2a', .5) : c.pantsColor || '#22526a', .82); const r = fem ? .068 : .070; F.membro([0, -.01, 0], [0, -.275, 0], r, r * .78, 14); return F; }
  function canela(c) {
    const F = new Forma(), fem = c.bodyType === 'feminine', nu = c.topStyle === 'dress'; F.mat(nu ? mis(HA.pele(c.skinColor), '#3a2a2a', .5) : c.pantsColor || '#22526a', .82); const r = fem ? .053 : .055; F.membro([0, 0, 0], [0, -.215, 0], r, nu ? r * .66 : r * .9, 14); if (!nu) F.cil(r * .98, r * .94, .025, 0, -.262, 0, 14, .006);
    const sp = c.shoesColor || '#2a2220'; F.mat(mis(sp, '#000000', .4), .8); F.em(0, -.318, .03, 0, 0, 0, [.86, 1, 1.62], () => F.cil(.058, .057, .02, 0, 0, 0, 18, .005)); F.mat(sp, .4); F.em(0, -.30, .03, 0, 0, 0, [.82, .84, 1.55], () => F.cupula(.056, 0, 0, 0, .8, 18)); F.cil(.045, .042, .05, 0, -.295, -.016, 14, .01); F.mat('marfim', .8); for (let i = 0; i < 3; i++) F.caixa(.034, .005, .006, 0, -.258 - i * .008, .045 + i * .015, .002); return F;
  }

  /* objetos de mão */
  const MAO = {
    livro: F => { F.mat('vinho', .6); for (const s of [-1, 1]) F.em(0, 0, 0, 0, s * .28, 0, () => F.caixa(.12, .17, .012, s * .062, -.085, 0, .004)); F.mat('papel'); for (const s of [-1, 1]) F.em(0, 0, .008, 0, s * .28, 0, () => F.caixa(.108, .155, .008, s * .057, -.078, .004, .002)); },
    copo: F => { F.mat('porcelana'); F.torno([[0, 0], [.028, 0], [.036, .08], [.032, .08], [.025, .01], [0, .01]], 16); F.mat('couro', .3); F.cil(.032, .032, .004, 0, .068, 0, 14, 0); F.mat('latao'); F.toro(.0345, .003, 0, .078, 0); },
    lanche: F => { F.mat('#d9a565', .85); F.caixa(.09, .022, .08, 0, 0, 0, .009); F.mat('#6e9b52', .8); F.caixa(.096, .008, .086, 0, .021, 0, .003); F.mat('#c4563f', .6); F.caixa(.088, .01, .078, 0, .028, 0, .003); F.mat('#d9a565', .85); F.caixa(.09, .024, .08, 0, .037, 0, .01); },
    prancheta: F => { F.mat('nogueira'); F.caixa(.15, .2, .01, 0, 0, 0, .004); F.mat('papel'); F.caixa(.13, .165, .004, 0, .01, .007, .001); F.mat('latao'); F.caixa(.055, .022, .012, 0, .18, .008, .004); F.mat('petroleo'); for (let i = 0; i < 5; i++) F.caixa(.09 - i % 2 * .03, .005, .002, 0, .14 - i * .026, .0095, 0); },
    pistilo: F => { F.mat('porcelana'); F.membro([0, -.1, 0], [0, .06, 0], .024, .013, 10); },
    colher: F => { F.mat('mel'); F.membro([0, -.02, 0], [0, .2, 0], .007, .008, 7); F.esfera(.026, 0, -.03, 0, .8, 1.2, .4, 10); },
    mala: F => { F.mat('couro', .5); F.caixa(.38, .27, .13, 0, -.30, 0, .03); F.mat('latao'); for (const s of [-1, 1]) for (const y of [-.3, -.06]) F.esfera(.018, s * .18, y, .055, 1, 1, .7, 8); F.caixa(.03, .03, .012, -.09, -.12, .066, .004); F.caixa(.03, .03, .012, .09, -.12, .066, .004); F.mat('creme'); for (const s of [-1, 1]) F.caixa(.024, .275, .135, s * .11, -.3025, 0, .01); F.mat('couro', .4); F.tubo([[-.06, -.03, 0], [-.05, .01, 0], [.05, .01, 0], [.06, -.03, 0]], .011, 7, 3); }
  };
  const lotesMao = {}; const pegaMao = n => { if (lotesMao[n]) return lotesMao[n]; const F = new Forma(); MAO[n](F); return lotesMao[n] = HA.motor.lote(HA.motor.malha(F.empacotar()), { movel: true }); };

  /* ---------- poses ----------
     braço: [frente(-), para fora, cotovelo(-)]; perna: [frente(-), para fora, joelho(+)] */
  const S = Math.sin, Cc = Math.cos, A = Math.abs;
  const POSES = {
    parado: (t, p) => ({ y: 0, tx: .015 * S(t * 1.6), ty: .03 * S(t * .5 + p.fase), cx: .02 * S(t * 1.1), cy: .22 * S(t * .37 + p.fase) * A(S(t * .19 + p.fase)), bE: [.04 + .03 * S(t * 1.6), .10, -.22], bD: [.02 - .03 * S(t * 1.6), .10, -.22], cE: [0, .03, .02], cD: [0, .03, .02] }),
    andar: (t, p) => { const c = p.passada, s = S(c), k = Cc(c); return { y: A(k) * .026 - .012, tx: .07, ty: s * .10, tz: s * .025, cx: -.03, cy: -s * .07, bE: [s * .62, .09, -.35 - Math.max(0, -s) * .35], bD: [-s * .62, .09, -.35 - Math.max(0, s) * .35], cE: [-s * .60, .01, .12 + Math.max(0, k) * .75], cD: [s * .60, .01, .12 + Math.max(0, -k) * .75], ja: 1 }; },
    sentar: (t) => ({ y: -.10, tx: -.06 + .012 * S(t * 1.5), cx: .02, cy: .2 * S(t * .4), bE: [-.55, .16, -.75], bD: [-.5, .18, -.8], cE: [-1.5, .10, 1.5], cD: [-1.5, .10, 1.42 + .08 * S(t * 1.2)] }),
    deitar: (t) => ({ y: .02, deita: 1, tx: .01 * S(t * 1.1), cx: 0, bE: [-.3, .2, -1.2], bD: [-.05, .22, -.3], cE: [0, .05, .05], cD: [0, .07, .12], olho: 0 }),
    vaso: (t) => ({ y: -.12, tx: .28, cx: .1, bE: [-.9, .05, -.6], bD: [-.9, .05, -.6], cE: [-1.45, .14, 1.45], cD: [-1.45, .14, 1.45] }),
    banho: (t) => ({ tx: -.06, ty: .3 * S(t * 1.3), cx: -.22, cy: .2 * S(t * .9), bE: [-2.35 + .3 * S(t * 6), .25, -1.35], bD: [-2.35 - .3 * S(t * 6), .25, -1.35], cE: [0, .05, .03], cD: [0, .05, .03], olho: 0 }),
    lavar: (t) => ({ tx: .30, cx: .22, bE: [-1.05 + .12 * S(t * 9), -.12, -.65], bD: [-1.05 - .12 * S(t * 9), -.12, -.65], cE: [0, .04, .05], cD: [0, .04, .05] }),
    beber: (t) => { const g = Math.max(0, S(t * 1.8)); return { tx: -.05 * g, cx: -.24 * g, bE: [.03, .1, -.25], bD: [-1.0 - .25 * g, .05, -1.45 - .55 * g], cE: [0, .03, .02], cD: [0, .03, .02], mao: 'copo', rm: [.9 + .8 * g, 0, 0] }; },
    comer: (t) => { const g = Math.max(0, S(t * 2.6)); return { tx: .03, cx: .08 * g, bE: [-.85, -.05, -1.35], bD: [-1.0 - .15 * g, -.02, -1.45 - .5 * g], cE: [0, .03, .02], cD: [0, .03, .02], mao: 'lanche', rm: [1.2, 0, 0] }; },
    estudar: (t) => ({ tx: .05, cx: .28 + .04 * S(t * .8), cy: .16 * S(t * .7), bE: [-.95, -.10, -1.05], bD: [-.95 + .05 * S(t * .5), -.10, -1.05], cE: [0, .04, .03], cD: [.06, .04, .10], mao: 'livro', rm: [1.35, 0, 0], meio: 1 }),
    cozinhar: (t) => ({ tx: .12, cx: .24, ty: .1 * S(t * 3), bE: [-.45, .10, -.8], bD: [-1.05 + .1 * S(t * 5), .02 + .14 * Cc(t * 5), -.62], cE: [0, .04, .04], cD: [0, .04, .04], mao: 'colher', rm: [.7, 0, 0] }),
    misturar: (t) => ({ tx: .14, cx: .26, ty: .07 * S(t * 2), bE: [-1.0, .0, -.62], bD: [-1.08 + .08 * S(t * 6), .03 + .10 * Cc(t * 6), -.62], cE: [0, .04, .04], cD: [0, .04, .04] }),
    aquecer: (t) => ({ tx: -.03, cx: .14, cy: .12 * S(t * 1.7), bE: [-.7, .16, -.7], bD: [-1.18, .06 + .05 * S(t * 3), -.42], cE: [0, .04, .03], cD: [.08, .04, .1] }),
    analisar: (t) => ({ tx: .26 + .03 * S(t * .9), cx: .22, cy: .08 * S(t * 1.1), bE: [-.95, -.05, -1.05], bD: [-1.0 + .05 * S(t * 2.4), .08, -.5], cE: [0, .04, .04], cD: [0, .04, .04], maoE: 'prancheta', rmE: [1.15, 0, 0] }),
    triturar: (t) => ({ tx: .18, cx: .3, bE: [-1.0, .02, -.6], bD: [-1.05 + .10 * S(t * 7), .04 + .10 * Cc(t * 7), -.7], cE: [0, .05, .04], cD: [0, .05, .04], mao: 'pistilo', rm: [1.2, 0, 0] }),
    digitar: (t) => ({ tx: .10, cx: .12, cy: .10 * S(t * .9), bE: [-.95 + .05 * S(t * 17), -.02, -.55], bD: [-.95 - .05 * S(t * 17), -.02, -.55], cE: [0, .04, .04], cD: [0, .04, .04] }),
    piano: (t) => ({ y: -.10, tx: .08 + .05 * S(t * 1.5), cx: .1 + .06 * S(t * 1.5), cz: .05 * S(t * .75), bE: [-.95 + .10 * S(t * 7), .12 + .12 * S(t * 1.1), -.55], bD: [-.95 - .10 * S(t * 8.3), .12 - .12 * S(t * 1.3), -.55], cE: [-1.5, .10, 1.45], cD: [-1.5, .10, 1.35 + .1 * Math.max(0, S(t * 3))] }),
    comemorar: (t) => { const s = S(t * 9); return { y: A(S(t * 6)) * .11, tx: -.06, cx: -.16, bE: [-2.75 + .15 * s, .30, -.25], bD: [-2.75 - .15 * s, .30, -.25], cE: [.05 * s, .08, .1], cD: [-.05 * s, .08, .1], olho: 2 }; },
    meditar: (t) => ({ y: -.20 + .035 * S(t * 1.5), tx: 0, cx: .04, bE: [-.45, .42, -.95], bD: [-.45, .42, -.95], cE: [-1.42, .72, 2.1], cD: [-1.42, .72, 2.1], olho: 0 }),
    exercitar: (t) => { const k = A(S(t * 4.2)); return { y: k * .10 - .03, tx: 0, bE: [-.05, .15 + k * 2.55, -.12], bD: [-.05, .15 + k * 2.55, -.12], cE: [0, .03 + k * .36, .08], cD: [0, .03 + k * .36, .08] }; },
    dancar: (t) => { const b = t * 5.6, s = S(b), c = Cc(b); return { y: A(s) * .045 - .02, tx: .04, ty: s * .42, tz: c * .07, cy: -s * .3, cz: c * .12, bE: [-.9 + s * .7, .5 + c * .25, -1.0], bD: [-.9 - s * .7, .5 - c * .25, -1.0], cE: [-.25 * Math.max(0, s), .06, .1 + .55 * Math.max(0, s)], cD: [-.25 * Math.max(0, -s), .06, .1 + .55 * Math.max(0, -s)], olho: 2 }; },
    acenar: (t) => ({ tx: 0, cz: .07, cy: .08, bE: [.03, .1, -.22], bD: [-.15, 2.35 + .22 * S(t * 8), -.35], cE: [0, .03, .02], cD: [0, .03, .06], olho: 2 }),
    balancar: (t) => { const s = S(t * 2.4); return { y: -.14, balanco: s * .55, tx: -.1 - s * .15, cx: .05, bE: [-1.25, .28, -1.05], bD: [-1.25, .28, -1.05], cE: [-1.4 + s * .1, .05, .9 - s * .6], cD: [-1.4 + s * .1, .05, .9 - s * .6], olho: 2 }; },
    pular: (t, p) => { const k = Math.min(1, p.tAcao / .6), y = S(k * PI) * .55; return { y, tx: .05, bE: [-1.9 * S(k * PI), .4, -.3], bD: [-1.9 * S(k * PI), .4, -.3], cE: [-.5 * S(k * PI), .05, .9 * S(k * PI)], cD: [-.5 * S(k * PI), .05, .9 * S(k * PI)] }; }
  };
  /* nomes antigos das ações → poses */
  const DE = { idle: 'parado', walk: 'andar', sit: 'sentar', lie: 'deitar', sit_toilet: 'vaso', shower: 'banho', wash: 'lavar', drink: 'beber', eat: 'comer', study: 'estudar', cook: 'cozinhar', craft_mix: 'misturar', craft_heat: 'aquecer', craft_analyze: 'analisar', craft_grind: 'triturar', type: 'digitar', cheer: 'comemorar', meditate: 'meditar', exercise: 'exercitar', dance: 'dancar', wave: 'acenar', swing: 'balancar', jump: 'pular', piano: 'piano' };
  HA.nomePose = a => DE[a] || (POSES[a] ? a : 'parado');

  /* ---------- pessoa ---------- */
  const malhas = new Map(); const pega = (k, fn) => { let l = malhas.get(k); if (!l) { l = HA.motor.lote(HA.motor.malha(fn().empacotar()), { movel: true }); l.usos = 0; malhas.set(k, l); } return l; };
  class Pessoa {
    constructor(visual, x, z, op) { this.x = x; this.z = z; this.y = 0; this.giro = 0; this.alvoGiro = null; this.acao = 'parado'; this.caminho = []; this.vel = 1.9; this.passada = 0; this.tAcao = 0; this.fase = Math.random() * 6; this.p = {}; this.esc = 1; this.realce = 0; this.altura = 0; Object.assign(this, op); this.veste(visual); }
    veste(v) {
      v = Object.assign({}, v); this.visual = v; const J = (...k) => k.map(n => v[n] || '').join('|'); const b = J('bodyType', 'skinColor');
      const ant = this.L; this.L = {
        cabeca: pega('cab' + b + J('chinStyle', 'noseStyle', 'mouthStyle', 'facialHair', 'hairStyle', 'hairColor', 'accessory'), () => cabeca(v)), abertos: pega('ola' + b + J('eyeShape', 'eyeStyle', 'eyeColor', 'hairColor') + (v.accessory === 'eyepatch'), () => olhos(v, false)), fechados: pega('olf' + b + J('eyeShape', 'hairColor') + (v.accessory === 'eyepatch'), () => olhos(v, true)),
        tronco: pega('tr' + b + J('topStyle', 'topColor', 'pantsColor'), () => tronco(v)), braco: pega('br' + b + J('topStyle', 'topColor'), () => braco(v)), ante: pega('an' + b + J('topStyle', 'topColor'), () => antebraco(v)), coxa: pega('cx' + b + J('pantsColor') + (v.topStyle === 'dress'), () => coxa(v)), canela: pega('cn' + b + J('pantsColor', 'shoesColor') + (v.topStyle === 'dress'), () => canela(v))
      };
      for (const k in this.L) this.L[k].usos++; if (ant) for (const k in ant) solta(ant[k]);
    }
    some() { for (const k in this.L) solta(this.L[k]); this.L = null; }
    vaiPara(x, z, fim, exato) { const c = HA.mundo.caminho(this.x, this.z, x, z); if (!c) return false; c.shift(); if (exato) c.push(exato); this.caminho = c; this.fim = fim; if (!this.hosp) { let d = 0, a = [this.x, this.z]; for (const p of c) { d += Math.hypot(p[0] - a[0], p[1] - a[1]); a = p; } this.vel = d > 7 ? 3.3 : d > 3 ? 2.5 : 2; } /* longe, aperta o passo */ if (!c.length) { this.chegou(); } else this.faz('andar'); return true; }
    chegou() { const f = this.fim; this.fim = null; if (this.acao === 'andar') this.faz('parado'); if (f) f(); }
    para() { this.caminho = []; this.fim = null; }
    faz(a) { a = HA.nomePose(a); if (a !== this.acao) { this.acao = a; this.tAcao = 0; } }
    passo(t, dt) {
      this.tAcao += dt; const lerp = (a, b, r) => a + (b - a) * (1 - Math.exp(-dt * r));
      if (this.caminho.length) { const [ax, az] = this.caminho[0], dx = ax - this.x, dz = az - this.z, d = Math.hypot(dx, dz), an = this.vel * dt; this.alvoGiro = Math.atan2(dx, dz); if (d <= an) { this.x = ax; this.z = az; this.caminho.shift(); if (!this.caminho.length) this.chegou(); } else { this.x += dx / d * an; this.z += dz / d * an; } this.passada += an * 5.4; }
      if (this.alvoGiro !== null) { let g = this.alvoGiro - this.giro; g = Math.atan2(S(g), Cc(g)); this.giro += g * (1 - Math.exp(-dt * 11)); if (A(g) < .004 && !this.caminho.length) { this.giro = this.alvoGiro; this.alvoGiro = null; } }
      if (this.acao === 'pular' && this.tAcao > .62) this.faz('parado');
      const q = POSES[this.acao](t, this), P = this.p, r = this.acao === 'andar' ? 18 : 9, z3 = [0, 0, 0]; const n = (k, v) => { P[k] = P[k] === undefined ? v : lerp(P[k], v, r); };
      n('y', q.y || 0); n('tx', q.tx || 0); n('ty', q.ty || 0); n('tz', q.tz || 0); n('cx', (q.cx || 0) - (q.tx || 0) * .5); n('cy', q.cy || 0); n('cz', q.cz || 0); n('deita', q.deita || 0); n('bal', q.balanco || 0); for (const k of ['bE', 'bD', 'cE', 'cD']) { const v = q[k] || z3; for (let i = 0; i < 3; i++) n(k + i, v[i]); } this.q = q;
      this.altura = lerp(this.altura, this.y, 9);
      /* pisca */
      const pc = (t + this.fase * 3) % (3.6 + this.fase * .4); this.fecha = q.olho === 0 || pc < .13;
    }
    desenha() {
      const g = HA.motor, P = this.p, L = this.L, e = this.esc; if (!L || e < .01) return; let B = T(this.x, this.altura + P.y * e, this.z, 0, this.giro, 0, e); if (P.deita > .01) B = M.mul(B, T(0, .10 * P.deita, .52 * P.deita, -PI / 2 * P.deita, 0, 0)); if (A(P.bal) > .001) { B = M.mul(M.mul(B, T(0, 1.46, 0, -P.bal, 0, 0)), T(0, -1.46, 0)); }
      const po = (l, m) => g.poe(l, m, null, 1, 0, this.realce, 0, 1), H = M.mul(B, T(0, .625, 0)); const tr = M.mul(H, T(0, 0, 0, P.tx, P.ty, P.tz)); po(L.tronco, tr); const fem = this.visual.bodyType === 'feminine', om = fem ? .150 : .178, qd = fem ? .078 : .074;
      const cb = M.mul(tr, T(0, .50, 0, P.cx, P.cy, P.cz)), cc = M.mul(cb, T(0, .185, .008, 0, 0, 0, fem ? 1.13 : 1.16)); po(L.cabeca, cc); po(this.fecha ? L.fechados : L.abertos, cc); this.topo = [cc[12], cc[13] + .3, cc[14]];
      for (const [s, k] of [[-1, 'bE'], [1, 'bD']]) { const a = M.mul(tr, T(s * om, .365, 0, P[k + 0], 0, s * P[k + 1])), b = M.mul(a, T(0, -.195, 0, P[k + 2], 0, 0)); po(L.braco, a); po(L.ante, b); const n = s > 0 ? this.q.mao || this.leva : this.q.maoE; if (n) { const rm = (s > 0 ? this.q.rm : this.q.rmE) || [0, 0, 0]; let m; if (n === 'mala') { const w = M.ponto(b, 0, -.24, 0); m = T(w[0], w[1], w[2], 0, this.giro + PI / 2, 0, e); } else m = M.mul(b, T(this.q.meio && s > 0 ? -.13 : 0, -.235, .035, rm[0], rm[1], rm[2])); po2(pegaMao(n), m); } if (s > 0) this.maoD = [b[12] - b[4] * .23, b[13] - b[5] * .23, b[14] - b[6] * .23]; }
      for (const [s, k] of [[-1, 'cE'], [1, 'cD']]) { const a = M.mul(H, T(s * qd, -.02, 0, P[k + 0], 0, s * P[k + 1])); po(L.coxa, a); po(L.canela, M.mul(a, T(0, -.285, 0, P[k + 2], 0, 0))); }
      function po2(l, m) { g.poe(l, m); }
    }
  }
  function solta(l) { if (--l.usos <= 0) for (const [k, v] of malhas) if (v === l) { malhas.delete(k); HA.motor.soltaMalha(l.malha); HA.motor.soltaLote(l); } }
  HA.Pessoa = Pessoa;
  HA.gente = { todos: [], comeca() { for (const l of malhas.values()) { l.n = 0; l.sujo = true; } for (const k in lotesMao) { lotesMao[k].n = 0; lotesMao[k].sujo = true; } } };
  const sorteia = (r, o) => { const k = Array.isArray(o) ? o : Object.keys(o); return k[r() * k.length | 0]; };
  /* visual de hóspede a partir de um número: o mesmo número dá sempre a mesma pessoa */
  HA.sorteiaVisual = function (sem, solto) {
    const r = HA.sorte(sem), V = HA.VISUAL, fem = r() > .5; const v = { bodyType: fem ? 'feminine' : 'masculine', skinColor: sorteia(r, V.pele), hairColor: V.cabelo[r() * (solto ? 12 : 9) | 0], eyeColor: sorteia(r, V.olhos), topColor: V.roupa[1 + (r() * 11 | 0)], pantsColor: ['#2c2f36', '#22526a', '#5c3a28', '#5b6470', '#1d4a42', '#7a2935'][r() * 6 | 0], shoesColor: V.sapato[r() * 4 | 0] };
    v.hairStyle = fem ? sorteia(r, ['long', 'bob', 'bun', 'ponytail', 'curly', 'waves', 'braids', 'afro', 'pigtails']) : sorteia(r, ['short', 'short', 'waves', 'curly', 'afro', 'buzzcut', 'dreads', 'spiky', 'none']); v.facialHair = fem || r() > .5 ? 'none' : sorteia(r, V.facialHair); v.topStyle = solto ? sorteia(r, V.topStyle) : fem ? sorteia(r, ['dress', 'sweater', 'jacket', 'suit', 'vest', 'dress']) : sorteia(r, ['suit', 'vest', 'sweater', 'jacket', 'suit', 'hoodie']); v.accessory = r() > .66 ? sorteia(r, solto ? V.accessory : ['glasses', 'glasses', 'headband', 'beanie']) : 'none'; for (const k of ['eyeShape', 'noseStyle', 'chinStyle']) v[k] = sorteia(r, V[k]); v.eyeStyle = sorteia(r, ['neutral', 'neutral', 'cute', 'happy']); v.mouthStyle = sorteia(r, ['smile', 'smile', 'neutral', 'small', 'laugh', 'thick_lips']); return v;
  };
  HA.NPC = { npc_scientist: { bodyType: 'feminine', skinColor: '#a56c47', hairColor: '#e3e1da', hairStyle: 'bun', topStyle: 'labcoat', topColor: '#7a2935', pantsColor: '#2c2f36', shoesColor: '#2a2220', accessory: 'glasses', eyeColor: '#3a2618', eyeStyle: 'neutral', mouthStyle: 'smile', noseStyle: 'classic', chinStyle: 'round' }, npc_petshop: { bodyType: 'masculine', skinColor: '#dba57e', hairColor: '#8a5a34', hairStyle: 'waves', topStyle: 'apron', topColor: '#bf6346', pantsColor: '#5c3a28', shoesColor: '#5c3a28', accessory: 'none', facialHair: 'beard', eyeColor: '#4d7a4c', eyeStyle: 'happy', mouthStyle: 'smile', chinStyle: 'round' } };

  /* =====================================================================
     bichos
     ===================================================================== */
  const pelo = (F, c) => F.mat(c, .92);
  const FAZ = {
    pet_cat(cor) {
      const esc = mis(cor, '#000000', .35), cl = mis(cor, '#ffffff', .55), c = new Forma(), h = new Forma(), p = new Forma(), r = new Forma();
      pelo(c, cor); c.membro([0, .22, -.13], [0, .235, .13], .085, .08, 14); c.esfera(.088, 0, .215, -.12, 1, 1, 1, 14); pelo(c, cl); c.esfera(.06, 0, .185, .14, .9, 1, .8, 12); pelo(c, esc); for (let i = 0; i < 4; i++) c.em(0, .23, -.13 + i * .07, 0, 0, 0, () => c.toro(.083, .006, 0, 0, 0, PI / 2, 0, PI, 12, 0)); c.mat('vinho'); c.em(0, .265, .165, .9, 0, 0, () => c.toro(.056, .009, 0, 0, 0)); c.mat('latao2'); c.esfera(.015, 0, .215, .215, 1, 1, 1, 8);
      pelo(h, cor); h.esfera(.088, 0, 0, 0, 1.08, .92, .95, 16); for (const s of [-1, 1]) { h.em(s * .055, .06, -.005, 0, 0, s * -.32, () => { pelo(h, cor); h.torno([[0, 0], [.036, 0], [.022, .045], [0, .08]], 4); h.mat('#e0a093', .9); h.em(0, .004, .012, 0, 0, 0, .66, () => h.torno([[0, 0], [.036, 0], [.022, .045], [0, .08]], 4)); }); h.mat('#a9c04e', .1); h.esfera(.021, s * .037, .012, .072, 1, 1.05, .5, 12); h.mat('#120c0b', .1); h.esfera(.012, s * .038, .012, .081, .45, 1.2, .4, 8); } pelo(h, cl); h.esfera(.034, 0, -.028, .07, 1.15, .75, .75, 12); h.mat('#d07a6c', .4); h.esfera(.009, 0, -.013, .098, 1.2, .8, .7, 8); h.mat('marfim'); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) h.membro([s * .03, -.026, .085], [s * .105, -.03 + (i - 1) * .02, .07], .0014, .0008, 4);
      pelo(p, cor); p.membro([0, 0, 0], [0, -.15, .004], .029, .021, 10); pelo(p, cl); p.esfera(.027, 0, -.16, .012, .9, .7, 1.2, 10); pelo(r, cor); r.tubo([[0, 0, 0], [0, .05, -.09], [0, .16, -.13], [0, .27, -.10], [0, .32, -.05]], t => .021 - t * .006, 9, 5); pelo(r, esc); r.esfera(.02, 0, .325, -.045, 1, 1.2, 1, 9);
      return { corpo: c, cabeca: h, perna: p, rabo: r, cab: [0, .315, .2], pernas: [[-.05, .2, .12], [.05, .2, .12], [-.05, .2, -.13], [.05, .2, -.13]], cauda: [0, .25, -.2], vel: .8, h: .45, freq: 13 };
    },
    pet_dog(cor) {
      const cl = mis(cor, '#ffffff', .5), esc = mis(cor, '#000000', .3), c = new Forma(), h = new Forma(), p = new Forma(), r = new Forma();
      pelo(c, cor); c.membro([0, .31, -.17], [0, .33, .16], .108, .118, 16); pelo(c, cl); c.esfera(.09, 0, .29, .2, .95, 1.1, .8, 14); pelo(c, cor); c.membro([0, .36, .18], [0, .47, .26], .07, .06, 12); c.mat('petroleo'); c.em(0, .43, .235, .7, 0, 0, () => c.toro(.066, .012, 0, 0, 0)); c.mat('latao2'); c.cil(.02, .02, .005, 0, .355, .30, 10);
      pelo(h, cor); h.esfera(.1, 0, .02, 0, 1, .95, 1, 16); pelo(h, cl); h.membro([0, -.02, .06], [0, -.03, .145], .05, .038, 12); h.mat('#1c1715', .25); h.esfera(.02, 0, -.008, .185, 1.2, .85, .8, 10); h.mat('#d07a6c', .5); h.em(0, -.062, .14, .5, 0, 0, () => h.caixa(.03, .008, .06, 0, 0, 0, .004)); for (const s of [-1, 1]) { h.mat('#2a1a12', .1); h.esfera(.017, s * .042, .04, .085, 1, 1.1, .6, 10); h.mat('#ffffff', .1, 0, { luz: .2 }); h.esfera(.005, s * .042 - .005, .047, .096, 1, 1, .6, 6); pelo(h, esc); h.em(s * .088, .06, -.01, .1, 0, s * .28, () => h.esfera(.05, 0, -.055, 0, .42, 1.35, .85, 12)); }
      pelo(p, cor); p.membro([0, 0, 0], [0, -.22, 0], .042, .029, 10); pelo(p, cl); p.esfera(.036, 0, -.235, .014, .95, .7, 1.25, 10); pelo(r, cor); r.tubo([[0, 0, 0], [0, .07, -.07], [0, .17, -.09], [0, .24, -.05]], t => .027 - t * .014, 9, 5); pelo(r, cl); r.esfera(.017, 0, .245, -.046, 1, 1.3, 1, 8);
      return { corpo: c, cabeca: h, perna: p, rabo: r, cab: [0, .53, .29], pernas: [[-.065, .27, .15], [.065, .27, .15], [-.065, .27, -.16], [.065, .27, -.16]], cauda: [0, .37, -.25], vel: 1.1, h: .68, freq: 11 };
    },
    pet_owl(cor) {
      const cl = mis(cor, '#fff4dd', .6), esc = mis(cor, '#000000', .25), c = new Forma(), h = new Forma(), a = new Forma(); pelo(c, cor); c.esfera(.13, 0, .19, 0, .95, 1.25, .92, 16); pelo(c, cl); c.esfera(.105, 0, .175, .045, .9, 1.22, .85, 14); pelo(c, esc); for (let j = 0; j < 4; j++) for (let i = 0; i < 3 + j % 2; i++) c.esfera(.013, (i - (2 + j % 2) / 2) * .045, .1 + j * .05, .125 - Math.abs(j - 1.5) * .008, 1, 1.5, .35, 6); c.mat('mostarda', .6); for (const s of [-1, 1]) for (let i = -1; i <= 1; i++) c.membro([s * .045, .03, .04], [s * .045 + i * .022, .008, .095], .010, .006, 6); pelo(c, esc); c.em(0, .1, -.1, -.5, 0, 0, () => c.caixa(.1, .02, .14, 0, 0, -.05, .009));
      pelo(h, cor); h.esfera(.11, 0, .03, 0, 1.08, .95, .95, 16); for (const s of [-1, 1]) { pelo(h, cl); h.em(s * .047, .03, .08, 0, s * .3, 0, () => h.esfera(.052, 0, 0, 0, 1, 1, .35, 16)); h.mat('#f0b53a', .1); h.esfera(.029, s * .047, .032, .098, 1, 1, .5, 14); h.mat('#120c0b', .08); h.esfera(.018, s * .047, .032, .108, 1, 1, .5, 12); h.mat('#ffffff', .1, 0, { luz: .3 }); h.esfera(.005, s * .047 - .007, .041, .117, 1, 1, .5, 6); pelo(h, esc); h.em(s * .075, .11, 0, 0, 0, s * -.5, () => h.torno([[0, 0], [.024, 0], [0, .075]], 6)); } h.mat('mostarda', .4); h.em(0, .008, .106, 1.9, 0, 0, () => h.torno([[0, -.006], [.014, 0], [0, .042]], 6)); pelo(a, esc); a.esfera(.09, 0, -.09, -.01, .28, 1.3, .8, 12); pelo(a, cor); a.esfera(.07, .008, -.055, 0, .28, 1.1, .8, 10);
      return { corpo: c, cabeca: h, asa: a, cab: [0, .33, .01], asas: [[-.118, .27, -.01], [.118, .27, -.01]], vel: .5, h: .48, freq: 9, pula: 1 };
    },
    pet_mouse(cor) {
      const c = new Forma(), h = new Forma(), p = new Forma(), r = new Forma(), ro = '#e0a093'; pelo(c, cor); c.esfera(.07, 0, .065, -.02, .85, .82, 1.25, 14); pelo(h, cor); h.esfera(.045, 0, 0, 0, .95, .9, 1.15, 12); h.mat(ro, .6); h.esfera(.009, 0, -.005, .055, 1, 1, 1, 7); for (const s of [-1, 1]) { pelo(h, cor); h.em(s * .034, .038, -.012, 0, s * .4, 0, () => h.esfera(.026, 0, 0, 0, 1, 1, .3, 12)); h.mat(ro, .8); h.em(s * .035, .038, -.007, 0, s * .4, 0, () => h.esfera(.018, 0, 0, 0, 1, 1, .3, 10)); h.mat('#120c0b', .1); h.esfera(.0085, s * .024, .012, .035, 1, 1, 1, 8); } h.mat('marfim'); for (const s of [-1, 1]) for (let i = 0; i < 2; i++) h.membro([s * .01, -.008, .05], [s * .05, -.012 + i * .014, .045], .001, .0006, 4); p.mat(ro, .7); p.membro([0, 0, 0], [0, -.026, .006], .01, .009, 7); r.mat(ro, .7); r.tubo([[0, 0, 0], [.02, -.01, -.06], [-.01, 0, -.13], [.02, .02, -.18]], t => .008 - t * .006, 6, 4);
      return { corpo: c, cabeca: h, perna: p, rabo: r, cab: [0, .085, .075], pernas: [[-.035, .035, .045], [.035, .035, .045], [-.038, .035, -.06], [.038, .035, -.06]], cauda: [0, .05, -.1], vel: 1.2, h: .16, freq: 26 };
    },
    pet_sloth(cor) {
      const cl = mis(cor, '#f3dfc0', .6), esc = mis(cor, '#000000', .3), c = new Forma(), h = new Forma(), a = new Forma(); pelo(c, cor); c.tufo(.15, 0, .2, 0, 1, 1.25, .95, 3, .06, 16); pelo(c, cl); c.esfera(.11, 0, .18, .055, .85, 1.15, .75, 14); pelo(c, cor); for (const s of [-1, 1]) { c.membro([s * .08, .1, .02], [s * .12, .035, .15], .045, .036, 10); c.mat('marfim', .4); for (let i = -1; i <= 1; i++) c.membro([s * .12 + i * .014, .035, .175], [s * .12 + i * .016, .012, .215], .006, .003, 6); pelo(c, cor); }
      pelo(h, cor); h.esfera(.105, 0, .03, 0, 1.05, .95, .95, 16); pelo(h, cl); h.esfera(.082, 0, .02, .035, 1.02, .9, .88, 16); for (const s of [-1, 1]) { pelo(h, esc); h.em(s * .044, .028, .098, 0, s * .32, s * -.55, () => h.esfera(.028, 0, 0, 0, 1.5, .72, .3, 12)); h.mat('#120c0b', .1); h.esfera(.013, s * .036, .032, .107, 1, 1, .6, 9); h.mat('#ffffff', .1, 0, { luz: .3 }); h.esfera(.004, s * .036 - .004, .038, .114, 1, 1, .5, 6); } h.mat('#2a1a16', .3); h.esfera(.018, 0, .008, .115, 1.2, .8, .7, 10); h.mat('#6b3a2c', .6); h.tubo([[-.032, -.018, .1], [0, -.03, .107], [.032, -.018, .1]], .004, 6, 4);
      pelo(a, cor); a.membro([0, 0, 0], [0, -.13, 0], .042, .036, 10); a.membro([0, -.13, 0], [0, -.23, .05], .036, .032, 10); a.mat('marfim', .4); for (let i = -1; i <= 1; i++) a.membro([i * .014, -.235, .06], [i * .016, -.275, .10], .006, .003, 6);
      return { corpo: c, cabeca: h, asa: a, cab: [0, .4, .03], asas: [[-.13, .3, .02], [.13, .3, .02]], vel: .16, h: .55, freq: 3, lento: 1 };
    }
  };
  const especies = new Map(); const especie = it => { let e = especies.get(it.id); if (!e) { const cor = it.cor || { pet_cat: '#c98a4e', pet_dog: '#b07b42', pet_owl: '#8a5a34', pet_mouse: '#cfcac2', pet_sloth: '#9b7a58' }[it.forma]; const d = FAZ[it.forma](cor); e = Object.assign({}, d, { L: {} }); for (const k of ['corpo', 'cabeca', 'perna', 'rabo', 'asa']) if (d[k]) e.L[k] = HA.motor.lote(HA.motor.malha(d[k].empacotar()), { movel: true }); especies.set(it.id, e); } return e; };
  class Bicho {
    constructor(p, it) { this.id = p.id; this.p = p; this.it = it; this.e = especie(it); this.x = p.x; this.z = p.z; this.casa = [p.x, p.z]; this.giro = p.rotation || 0; this.t = Math.random() * 4; this.modo = 'parado'; this.caminho = []; this.f = Math.random() * 6; this.q = 0; this.senta = 0; this.realce = 0; this.anda = 0; this.feliz = 0; }
    passo(t, dt) {
      const e = this.e; this.t -= dt; this.feliz = Math.max(0, this.feliz - dt);
      if (this.caminho.length) { const [ax, az] = this.caminho[0], dx = ax - this.x, dz = az - this.z, d = Math.hypot(dx, dz), v = e.vel * dt; let g = Math.atan2(dx, dz) - this.giro; g = Math.atan2(S(g), Cc(g)); this.giro += g * Math.min(1, dt * (e.lento ? 2 : 8)); if (d <= v) { this.x = ax; this.z = az; this.caminho.shift(); } else { this.x += dx / d * v; this.z += dz / d * v; } this.q += dt * e.freq; }
      else if (this.t <= 0) { const r = Math.random(); if (r < .45) { const a = Math.random() * 7, d = 1 + Math.random() * 2.4, x = this.casa[0] + S(a) * d, z = this.casa[1] + Cc(a) * d; if (HA.mundo.livre(x, z)) { const c = HA.mundo.caminho(this.x, this.z, x, z); if (c && c.length < 12) { c.shift(); this.caminho = c; } } this.modo = 'parado'; this.t = 2 + Math.random() * 3; } else if (r < .8) { this.modo = 'senta'; this.t = 4 + Math.random() * 5; } else { this.modo = e.pula || e.lento ? 'parado' : 'dorme'; this.t = 8 + Math.random() * 8; } }
      const an = this.caminho.length ? 1 : 0; this.anda += (an - this.anda) * Math.min(1, dt * 8); const s = !an && !this.feliz && (this.modo === 'senta' || this.modo === 'dorme') && e.pernas ? 1 : 0; this.senta += (s - this.senta) * Math.min(1, dt * 4); this.dorme = (this.dorme || 0) + ((this.modo === 'dorme' && s ? 1 : 0) - (this.dorme || 0)) * Math.min(1, dt * 2);
    }
    desenha(t) {
      const g = HA.motor, e = this.e, q = this.q, an = this.anda, s = this.senta, d = this.dorme || 0, po = (l, m) => l && g.poe(l, m, null, 1, 0, this.realce, 0, 1), sobe = (e.pula ? A(S(q)) * .05 * an : A(S(q)) * .012 * an) + (this.feliz ? A(S(t * 9)) * .07 : 0), res = 1 + .015 * S(t * 2 + this.f);
      const B = T(this.x, sobe, this.z, 0, this.giro, e.lento ? S(t * .8) * .04 : 0), al = e.h * .27, C = e.pernas ? M.mul(B, T(0, -al * (s * .12 + d * .72), 0, -s * .32 * (1 - d), 0, S(q) * .03 * an, res, res, 1)) : M.mul(B, T(0, 0, 0, an * .08, 0, S(q) * .06 * an, 1, res, 1)); po(e.L.corpo, C);
      const olha = S(t * .45 + this.f) * .5 * (1 - an) * (1 - d); po(e.L.cabeca, M.mul(C, T(e.cab[0], e.cab[1], e.cab[2], s * .28 * (1 - d) + d * .5 + S(t * 1.2 + this.f) * .04, e.pula ? S(t * .4 + this.f) * 1.5 * A(S(t * .23)) : olha, S(t * .6) * .08))); this.topo = [this.x, e.h + .22, this.z];
      if (e.pernas) e.pernas.forEach(([x, y, z], i) => { const tr = i > 1, k = S(q + (i === 0 || i === 3 ? 0 : PI)) * .62 * an; po(e.L.perna, M.mul(C, T(x, y, z, k + (tr ? -s * 1.15 : s * .32) * (1 - d) - d * (tr ? 1.3 : 1.35), 0, 0))); }); if (e.asas) e.asas.forEach(([x, y, z], i) => { const l = i ? 1 : -1, b = e.pula ? (an * (.6 + .5 * S(q * 2)) + (this.feliz ? .9 + .6 * S(t * 26) : .03 * S(t * 2))) : .16 + .06 * S(t * .7 + i); po(e.L.asa, M.mul(C, T(x, y, z, e.lento ? -.35 + S(q + i * PI) * .5 * an + (this.feliz ? -1.6 : 0) : 0, 0, l * b))); });
      if (e.L.rabo) po(e.L.rabo, M.mul(C, T(e.cauda[0], e.cauda[1], e.cauda[2], -d * 1.2, S(t * (this.it.forma === 'pet_dog' ? (this.feliz ? 18 : 7) : 1.8) + this.f) * (this.it.forma === 'pet_dog' ? .5 : .3), S(t * 1.3 + this.f) * .15)));
    }
  }
  HA.bichos = { todos: [], comeca() { for (const e of especies.values()) for (const k in e.L) { e.L[k].n = 0; e.L[k].sujo = true; } }, Bicho,
    retrato(it, w) { const e = especie(it), b = new Bicho({ id: '_', x: 0, z: 0, rotation: 0 }, it), g = HA.motor, guarda = Object.values(e.L).map(l => [l, l.n, l.dados && l.dados.slice()]); for (const [l] of guarda) { l.n = 0; } b.desenha(1); const ls = Object.values(e.L), h = e.h, cv = g.retrato(ls, [[-h * .4, 0, -h * .45], [h * .4, h, h * .5]], w, .7); for (const [l, n, d] of guarda) { l.n = n; if (d) l.dados.set(d.subarray(0, l.dados.length)); l.sujo = true; } return cv; } };
})();
