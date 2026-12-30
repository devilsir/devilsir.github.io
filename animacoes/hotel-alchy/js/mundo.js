/* Hotel Alchy — o mundo: monta pisos, paredes, móveis e lâmpadas de cada lugar,
   corta as paredes da frente como numa casa de bonecas e cuida da hora e do clima. */
(function () {
  'use strict';
  const HA = window.HA, M = HA.M, PI = Math.PI, Forma = HA.Forma, C = HA.CAMADA, I = () => HA.ITENS;
  const mix = (a, b, t) => a + (b - a) * t, mix3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)], suave = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  HA.suave = suave; HA.mix = mix;
  const DENTRO = new Set(['floor_tile', 'floor_wood', 'floor_hazard', 'floor_concrete', 'floor_warning']);
  const PORTA = new Set(['wall_door', 'wall_door_wood']), JANELA = new Set(['wall_window', 'wall_double_window']);
  const VARIA = new Set(['flower', 'bottle', 'powder', 'painting']); /* formas que mudam com o item */
  const ALT = 2.6, ESP = .12;

  /* ---------- modelos compilados ---------- */
  const modelos = new Map();
  HA.compila = function (it, variante) {
    const forma = it.forma, k = VARIA.has(forma) ? forma + '|' + it.id + '|' + (variante || 0) : forma; let m = modelos.get(k); if (m) return m;
    const fn = HA.MODELOS[forma]; if (!fn) return null;
    const F = new Forma(), V = new Forma(), g = HA.motor, meta = fn(F, V, Object.assign({}, it, { variante })) || {};
    const lim = F.P.length ? F.limites() : V.limites(); if (V.P.length) { const v = V.limites(); for (let i = 0; i < 3; i++) { lim[0][i] = Math.min(lim[0][i], v[0][i]); lim[1][i] = Math.max(lim[1][i], v[1][i]); } }
    for (const p of meta.partes || []) { const a = p.anima(0, { it, liga: 1, usando: 0, abre: 0 }), q = p.F.P.length ? p.F.limites() : p.V.limites(); if (a) for (let i = 0; i < 8; i++) { const c = M.ponto(a, q[i & 1][0], q[i >> 1 & 1][1], q[i >> 2][2]); for (let j = 0; j < 3; j++) { lim[0][j] = Math.min(lim[0][j], c[j]); lim[1][j] = Math.max(lim[1][j], c[j]); } } }
    m = Object.assign({ k, forma, w: lim[1][0] - lim[0][0], d: lim[1][2] - lim[0][2], luz: [] }, meta, { lim }); m.h = meta.alto || lim[1][1];
    if (F.I.length) m.sol = g.lote(g.malha(F.empacotar(!it.parede)), {}); if (V.I.length) m.vid = g.lote(g.malha(V.empacotar()), { vidro: true });
    m.ps = (meta.partes || []).map(p => ({ p, sol: p.F.I.length ? g.lote(g.malha(p.F.empacotar()), { movel: true, sombra: !!p.sombra }) : null, vid: p.V.I.length ? g.lote(g.malha(p.V.empacotar()), { vidro: true, movel: true }) : null }));
    m.itens = []; modelos.set(k, m); return m;
  };

  /* ---------- estado do lugar ---------- */
  const W = HA.mundo = { vivos: new Map(), pisos: new Map(), muros: new Map(), salas: new Map(), corteAlvo: [1, 0, 1, 0], corte: [1, 0, 1, 0], centro: [0, 0, 0], meio: 14, mostraParedes: false, lampadas: [], hora: 10.5, estacao: 'spring', clima: 'clear', chuva: 0, neve: 0 };
  const ch = (x, z) => x + ',' + z;
  W.dentro = (x, z) => DENTRO.has(W.pisos.get(ch(Math.round(x), Math.round(z))));
  W.temPiso = (x, z) => W.pisos.has(ch(Math.round(x), Math.round(z)));

  let mPiso = null, mMuro = null, mVidro = null, lPiso, lMuro, lVidro;
  const troca = (nome, forma, op) => { const g = HA.motor; if (W['_' + nome]) { g.soltaMalha(W['_' + nome].malha); g.soltaLote(W['_' + nome]); W['_' + nome] = null; } if (!forma.I.length) return; const l = W['_' + nome] = g.lote(g.malha(forma.empacotar()), op); g.poe(l, M.um()); };

  /* piso: um retângulo por casa, beirada de maquete e tufos de grama */
  const PISO = { floor_wood: [C.taco, [.82, .82, .82]], floor_tile: [C.marmore, [.86, .86, .86]], floor_hazard: [C.risco, [.8, .8, .8]], floor_warning: [C.risco, [.8, .8, .8]], floor_concrete: [C.concreto, [.8, .8, .8]], grass_floor: [C.grama, null], dirt_floor: [C.terra, [.85, .85, .85]], sand_floor: [C.areia, [.86, .86, .86]], stone_path: [C.pedra, [.82, .82, .82]], _pastilha: [C.pastilha, [.84, .84, .84]] };
  const GRAMA = { spring: '#c2cfa4', summer: '#b4c98c', autumn: '#cbb074', winter: '#c2cdc6' };
  function fazPiso() {
    const F = new Forma(), est = W.estacao; const beira = HA.rgb('#4b382c');
    for (const [k, id] of W.pisos) {
      const [x, z] = k.split(',').map(Number); let def = PISO[id] || PISO.floor_concrete; const sala = W.salas.get(k); if (id === 'floor_tile' && sala && sala.tipo === 'banho') def = PISO._pastilha;
      F.mat(def[1] || GRAMA[est], .55, 0, { tex: def[0] }); if (def[0] === C.grama || def[0] === C.terra || def[0] === C.areia) F.asp = .95;
      const chao = (x0, z0, x1, z1) => { const a = F.vert(x0, 0, z1, 0, 1, 0), b = F.vert(x1, 0, z1, 0, 1, 0), c = F.vert(x1, 0, z0, 0, 1, 0), d = F.vert(x0, 0, z0, 0, 1, 0); F.quad(a, b, c, d); };
      if (!W.muros.has(k)) chao(x - .5, z - .5, x + .5, z + .5);
      else for (const sx of [-1, 1]) for (const sz of [-1, 1]) { let v = null; for (const [a, b] of [[sx, 0], [0, sz], [sx, sz]]) { const q = ch(x + a, z + b); if (!v && W.pisos.has(q) && !W.muros.has(q)) v = q; } const iv = v ? W.pisos.get(v) : 'floor_concrete'; let dv = PISO[iv] || PISO.floor_concrete; const sv = v && W.salas.get(v); if (iv === 'floor_tile' && sv && sv.tipo === 'banho') dv = PISO._pastilha; F.mat(dv[1] || GRAMA[est], dv[1] ? .55 : .95, 0, { tex: dv[0] }); chao(Math.min(x, x + sx * .5), Math.min(z, z + sz * .5), Math.max(x, x + sx * .5), Math.max(z, z + sz * .5)); }
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { if (W.pisos.has(ch(x + dx, z + dz))) continue;
        const lado = (y0, y1, fora, cor, asp, met) => { F.mat(cor, asp, met); const px = x + dx * (.5 + fora), pz = z + dz * (.5 + fora), tx = -dz * (.5 + fora), tz = dx * (.5 + fora); const A = F.vert(px + tx, y0, pz + tz, dx, 0, dz), B = F.vert(px - tx, y0, pz - tz, dx, 0, dz), E = F.vert(px - tx, y1, pz - tz, dx, 0, dz), G = F.vert(px + tx, y1, pz + tz, dx, 0, dz); F.quad(A, B, E, G); if (fora) { const H = F.vert(x + dx * .5 + tx, y1, z + dz * .5 + tz, 0, 1, 0), J = F.vert(x + dx * .5 - tx, y1, z + dz * .5 - tz, 0, 1, 0), K = F.vert(px - tx, y1, pz - tz, 0, 1, 0), L = F.vert(px + tx, y1, pz + tz, 0, 1, 0); F.quad(L, K, J, H); } };
        lado(-.62, 0, .0, beira, .8, 0); lado(-.14, -.075, .022, 'latao', .3, 1); lado(-.62, -.5, .05, '#33261e', .7, 0);
      }
      if (def[0] === C.grama && est !== 'winter' && !W.muros.has(k)) { const r = HA.sorte(x * 733 + z * 131); const n = 4 + r() * 4 | 0; for (let i = 0; i < n; i++) { const px = x - .5 + r(), pz = z - .5 + r(), h = .06 + r() * .1; F.mat(HA.misturar(est === 'autumn' ? '#a88f45' : '#5d8a43', est === 'autumn' ? '#cdb468' : '#9cc06a', r()), .9, 0, { vento: .35 }); for (let q = 0; q < 3; q++) { const t = r() * 6.3, u = Math.cos(t) * .012, w = Math.sin(t) * .012, ix = (r() - .5) * .08, iz = (r() - .5) * .08; const v0 = F.vento; F.vento = 0; const A = F.vert(px + ix - u, 0, pz + iz - w, 0, 1, .3), B = F.vert(px + ix + u, 0, pz + iz + w, 0, 1, .3); F.vento = v0; const E = F.vert(px + ix * 1.8, h, pz + iz * 1.8, 0, 1, .3); F.tri(A, B, E); F.tri(A, E, B); } } if (r() > .9 && est !== 'autumn') { F.mat(['#f3efe2', '#e8b9c4', '#f0cf6a'][r() * 3 | 0], .8, 0, { vento: .3 }); F.esfera(.028, x + r() * .8 - .4, .1, z + r() * .8 - .4, 1, .5, 1, 6); } }
    }
    troca('piso', F, { sombra: false, duplo: true, fundo: true });
  }

  /* salas: enche a partir de cada casa de dentro, sem passar pelas paredes */
  const TIPO = [['banho', ['toilet', 'shower_cabin']], ['quarto', ['bed']], ['lab', ['lab_bench', 'fume_hood', 'centrifuge', 'nuclear_reactor', 'supercomputer']], ['pet', ['npc_petshop', 'pet_tree']], ['sala', ['sofa', 'recepcao', 'lareira', 'tv']], ['cozinha', ['stove']]];
  const ESTILO = {
    banho: { azulejo: 1.35, papel: '#dfe3d6', liso: 1 }, quarto: { lambri: '#e6d8c2', papel: '#9a5560' }, lab: { lambri: '#dfdccd', papel: '#7f9f8d' }, cozinha: { lambri: '#e6d8c2', papel: '#c9a257' }, pet: { lambri: '#e6d8c2', papel: '#d8ae5c' }, sala: { lambri: '#6d4731', papel: '#2f6156' }, outra: { lambri: '#e6d8c2', papel: '#a8987a' }, fora: { fora: 1 }
  };
  function fazSalas(itens) {
    W.salas.clear(); W.listaSalas = [];
    for (const k0 of W.pisos.keys()) { if (W.salas.has(k0) || W.muros.has(k0) || !DENTRO.has(W.pisos.get(k0))) continue; const s = { casas: [], tipo: 'outra', ids: new Set() }, fila = [k0]; W.salas.set(k0, s); while (fila.length) { const k = fila.pop(); s.casas.push(k); const [x, z] = k.split(',').map(Number); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = ch(x + a, z + b); if (!W.salas.has(q) && !W.muros.has(q) && DENTRO.has(W.pisos.get(q))) { W.salas.set(q, s); fila.push(q); } } } W.listaSalas.push(s); }
    for (const p of itens) { const s = W.salas.get(ch(Math.round(p.x), Math.round(p.z))); if (s) s.ids.add(p.blueprintId); }
    for (const s of W.listaSalas) for (const [t, ids] of TIPO) if (ids.some(i => s.ids.has(i))) { s.tipo = t; break; }
  }

  const COR_MURO = { wall_blue: '#3f7391', wall_yellow: '#cf9c3f', wall_green: '#5f8a5c' };
  function fazMuros(itens) {
    const F = new Forma(), V = new Forma(); W.arandelas = []; const enfeite = new Set(itens.filter(p => (I()[p.blueprintId] || {}).parede).map(p => ch(Math.round(p.x), Math.round(p.z))));
    const estilo = (x, z, p) => { const k = ch(x, z); if (!DENTRO.has(W.pisos.get(k))) return ESTILO.fora; const s = W.salas.get(k); let e = ESTILO[s ? s.tipo : 'outra']; const cor = COR_MURO[p.blueprintId] || (p.color && p.color !== '#fef08a' ? p.color : null); if (cor) e = Object.assign({}, e, { papel: cor }); return e; };
    for (const [k, p] of W.muros) {
      const [x, z] = k.split(',').map(Number), tem = (a, b) => W.muros.has(ch(x + a, z + b)), E = tem(1, 0), O = tem(-1, 0), S = tem(0, 1), N = tem(0, -1); const rot = Math.abs(Math.sin(p.rotation || 0)) > .5; const eixos = [];
      const px = E || O, pz = S || N; if (px || (!pz && !rot)) eixos.push('x'); if (pz || (!px && rot)) eixos.push('z');
      const porta = PORTA.has(p.blueprintId), jan = JANELA.has(p.blueprintId);
      for (const ax of eixos) {
        const a = ax === 'x' ? (O || !E ? -.5 : -ESP) : (N || !S ? -.5 : -ESP), b = ax === 'x' ? (E || !O ? .5 : ESP) : (S || !N ? .5 : ESP);
        const principal = eixos.length === 1 || (ax === 'x') === !rot;
        /* bits do corte: o que esta parede esconderia para cada lado da câmera */
        const atras = ax === 'x' ? W.dentro(x, z - 1) : W.dentro(x - 1, z), frente = ax === 'x' ? W.dentro(x, z + 1) : W.dentro(x + 1, z); let bits = 0; const dg = (s, l) => { const X = ax === 'x' ? x + l : x - s, Z = ax === 'x' ? z + s : z + l; return estilo(X, Z, p); }; if (ax === 'x') bits = (atras ? 1 : 0) | (frente ? 2 : 0); else bits = (atras ? 4 : 0) | (frente ? 8 : 0);
        F.vento = 0; const bt = -bits / 127; let so = 0;
        /* parede no sistema local: u ao longo, n para fora (+1/-1) */
        const G = (H, fn) => H.em(x, 0, z, 0, ax === 'x' ? 0 : -PI / 2, 0, () => fn(H)); /* ax z: u vira +z, frente (+n) vira -x */
        const eF = ax === 'x' ? estilo(x, z + 1, p) : estilo(x - 1, z, p), eA = ax === 'x' ? estilo(x, z - 1, p) : estilo(x + 1, z, p);
        const mt = (cor, asp, met, op) => { F.mat(cor, asp, met, op); F.vento = bits && so ? -(bits | 16) / 127 : bt; };
        const parado = (s) => { const X = ax === 'x' ? x : x - s, Z = ax === 'x' ? z + s : z; return W.muros.has(ch(X, Z)); };
        const face = (s, u0, u1, y0, y1, fora) => { const n = s * (ESP + (fora || 0)); const A = F.vert(u0, y0, n, 0, 0, s), B = F.vert(u1, y0, n, 0, 0, s), D = F.vert(u1, y1, n, 0, 0, s), H = F.vert(u0, y1, n, 0, 0, s); s > 0 ? F.quad(A, B, D, H) : F.quad(B, A, H, D); };
        const filete = (s, u0, u1, y0, y1, pr) => { const n = s * (ESP + pr); face(s, u0, u1, y0, y1, pr); for (const [y, ny] of [[y1, 1], [y0, -1]]) { const A = F.vert(u0, y, s * ESP, 0, ny, 0), B = F.vert(u1, y, s * ESP, 0, ny, 0), D = F.vert(u1, y, n, 0, ny, 0), H = F.vert(u0, y, n, 0, ny, 0); s * ny > 0 ? F.quad(H, D, B, A) : F.quad(A, B, D, H); } };
        const lado = (s, e, u0, u1, y0, y1) => {
          const fx = (h0, h1, fn) => { const a = Math.max(h0, y0), b = Math.min(h1, y1); if (b > a + .001) fn(a, b); };
          if (e.fora) { fx(0, .3, (a, b) => { mt('#8d8272', .8, 0, { tex: C.concreto }); filete(s, u0, u1, a, b, .03); }); fx(.3, 2.38, (a, b) => { mt('#efe6d3', .85, 0, { tex: C.fachada }); face(s, u0, u1, a, b); }); fx(2.38, ALT, (a, b) => { mt('#e9dfca', .6); filete(s, u0, u1, a, b, .07); }); return; }
          if (e.azulejo) { fx(0, e.azulejo, (a, b) => { mt('#cfdcd6', .25, 0, { tex: C.pastilha }); face(s, u0, u1, a, b); }); fx(e.azulejo, e.azulejo + .05, (a, b) => { mt('garrafa', .3); filete(s, u0, u1, a, b, .015); }); fx(e.azulejo + .05, 2.44, (a, b) => { mt(e.papel, .85); face(s, u0, u1, a, b); }); }
          else {
            fx(0, .13, (a, b) => { mt(HA.misturar(e.lambri, '#1a1008', .22), .5); filete(s, u0, u1, a, b, .022); }); fx(.13, .92, (a, b) => { mt(e.lambri, .5); face(s, u0, u1, a, b); if (u1 - u0 > .5 && b - a > .7) { mt(HA.misturar(e.lambri, '#ffffff', .16), .45); filete(s, u0 + .13, u1 - .13, .24, .82, .014); mt(HA.misturar(e.lambri, '#000000', .10), .5); face(s, u0 + .18, u1 - .18, .29, .77, .0145); } });
            fx(.92, .975, (a, b) => { mt('latao', .34, 1); filete(s, u0, u1, a, b, .026); }); fx(.975, 2.44, (a, b) => { mt(e.papel, .8, 0, e.liso ? null : { tex: C.damasco }); face(s, u0, u1, a, b); });
          }
          fx(2.44, ALT, (a, b) => { mt('#efe5d1', .5); filete(s, u0, u1, a, b, .045); });
        };
        const topo = (u0, u1, y) => { y += .01; mt('#3a2a20', .5); const l = ESP + .078, A = F.vert(u0, y, l, 0, 1, 0), B = F.vert(u1, y, l, 0, 1, 0), D = F.vert(u1, y, -l, 0, 1, 0), H = F.vert(u0, y, -l, 0, 1, 0); F.quad(A, B, D, H); };
        const quina = (u, s, y0, y1) => { mt('#e6d8c2', .5); const A = F.vert(u, y0, ESP, s, 0, 0), B = F.vert(u, y0, -ESP, s, 0, 0), D = F.vert(u, y1, -ESP, s, 0, 0), H = F.vert(u, y1, ESP, s, 0, 0); s > 0 ? F.quad(A, B, D, H) : F.quad(B, A, H, D); };
        G(F, () => {
          /* no encontro de paredes, cada metade segue a sala do seu lado */
          const cheio = (u0, u1, y0, y1) => { for (const [s, e] of [[1, eF], [-1, eA]]) { if (parado(s)) { if (u0 < 0) lado(s, dg(s, -1), u0, Math.min(0, u1), y0, y1); if (u1 > 0) lado(s, dg(s, 1), Math.max(0, u0), u1, y0, y1); } else lado(s, e, u0, u1, y0, y1); } };
          if (principal && (porta || jan)) {
            const v = porta ? .40 : .36, y0 = porta ? 0 : .82, y1 = porta ? 2.08 : 2.14; cheio(a, -v, 0, ALT); cheio(v, b, 0, ALT); if (y0) cheio(-v, v, 0, y0); so = porta; cheio(-v, v, y1, ALT); so = jan;
            const mad = porta ? 'nogueira' : 'marfim'; for (const s of [-1, 1]) { mt(mad, .45); F.caixa(.06, y1 - y0, ESP * 2 + .07, s * (v - .02), y0, 0, .01); } so = 1; mt(mad, .45); F.caixa(v * 2 + .12, .08, ESP * 2 + .09, 0, y1 - .02, 0, .015);
            if (jan) { F.caixa(v * 2 + .16, .05, ESP * 2 + .16, 0, y0 - .03, 0, .012); F.caixa(.03, y1 - y0, .04, 0, y0, 0, .006); F.caixa(v * 2, .03, .04, 0, y0 + (y1 - y0) * .66, 0, .006);
              for (const [s, e] of [[1, eF], [-1, eA]]) if (!e.fora) { mt('latao', .3, 1); F.em(-.5, 2.27, s * (ESP + .1), 0, 0, -PI / 2, () => F.cil(.013, .013, 1.0, 0, 0, 0, 8)); mt(e.azulejo ? '#e8ece4' : HA.misturar(e.papel, '#f3e2c4', .55), .95); for (const q of [-1, 1]) for (let i = 0; i < 4; i++) F.caixa(.052, 1.62, .06, q * (.46 - i * .046), .64, s * (ESP + .085 + (i % 2) * .022), .02); }
              V.em(x, 0, z, 0, ax === 'x' ? 0 : -PI / 2, 0, () => { V.mat('#cfe6ee', .12); V.vento = bits ? -(bits | 16) / 127 : 0; V.caixa(v * 2 - .06, y1 - y0, .01, 0, y0, 0, 0); }); } so = 0;
          } else cheio(a, b, 0, ALT);
          if (principal && porta) { topo(a, -.40, ALT); topo(.40, b, ALT); so = 1; topo(-.40, .40, ALT); so = 0; } else topo(a, b, ALT); if (!(ax === 'x' ? O : N) && a <= -.5) quina(a, -1, 0, ALT); if (!(ax === 'x' ? E : S) && b >= .5) quina(b, 1, 0, ALT);
          /* arandelas: uma a cada três casas livres */
          if (eixos.length === 1 && !porta && !jan && !enfeite.has(k) && ((x * 7 + z * 5) % 3 + 3) % 3 === 0) for (const [s, e] of [[1, eF], [-1, eA]]) if (!e.fora && !e.azulejo) {
            so = 1; mt('latao', .28, 1); F.caixa(.07, .2, .02, 0, 1.52, s * (ESP + .012), .008); F.tubo([[0, 1.56, s * (ESP + .02)], [0, 1.53, s * (ESP + .09)], [0, 1.6, s * (ESP + .13)]], .010, 6, 3); for (let v = 0; v < 1; v++) { F.torno([[0, 0], [.03, 0], [.045, .02], [0, .02]], 10, 0, 1.6, s * (ESP + .13)); } mt('#ffdf9e', .9, 0, { luz: .62 }); F.torno([[.035, 0], [.075, .02], [.06, .15], [.05, .15]], 12, 0, 1.62, s * (ESP + .13));
            const d = ax === 'x' ? [0, s] : [-s, 0]; W.arandelas.push({ x: x + d[0] * .4, z: z + d[1] * .4, y: 1.7, cor: [1, .74, .42], r: 3.6, f: .62 }); so = 0;
          }
        });
        if (porta && principal) W.portas.push({ x, z, ax, bits, cor: p.blueprintId === 'wall_door_wood' ? 'mel' : 'garrafa', ab: 0 });
      }
    }
    F.vento = 0; troca('muro', F, { duplo: true }); troca('vidro', V, { vidro: true, sombra: false });
  }

  /* folha da porta: abre quando alguém chega perto */
  function fazPorta() { if (W.lPorta) return; const g = HA.motor, F = new Forma(); F.mat('garrafa', .45); F.caixa(.72, 2.02, .05, .36, .01, 0, .012); F.mat(HA.misturar('garrafa', '#ffffff', .12), .45); for (const s of [-1, 1]) { F.caixa(.52, .74, .014, .36, 1.12, s * .026, .008); F.caixa(.52, .74, .014, .36, .2, s * .026, .008); } F.mat('latao'); for (const s of [-1, 1]) F.esfera(.032, .64, 1.0, s * .06, 1, 1, 1, 10); F.caixa(.2, .05, .06, .36, 1.5, 0, .01); W.lPorta = g.lote(g.malha(F.empacotar()), { movel: true, sombra: false }); }

  /* ---------- itens colocados ---------- */
  const poe = p => {
    const it = I()[p.blueprintId]; if (!it || it.tipo === 'wall' || it.tipo === 'floor' || it.tipo === 'pet' || it.tipo === 'character') return null;
    const mo = HA.compila(it, p.variante || (Math.abs(p.x * 3 + p.z * 5) | 0)); if (!mo) return null; let v = W.vivos.get(p.id);
    if (!v) { v = { id: p.id, t0: W.montando ? HA.motor.t : -9, abre: 0, liga: mo.liga === undefined ? 0 : mo.liga, usando: 0, realce: 0, corte: 0 }; W.vivos.set(p.id, v); }
    v.p = p; v.it = it; v.mo = mo; v.vivo = true; mo.itens.push(v); return v;
  };
  const quarto = r => { const c = Math.round(Math.cos(r)), s = Math.round(Math.sin(r)); return [s, c]; };
  W.frente = p => [Math.sin(p.rotation || 0), Math.cos(p.rotation || 0)];
  /* retângulo no chão, já girado */
  W.caixaDe = (it, mo, x, z, rot) => { const s = Math.abs(Math.sin(rot || 0)), c = Math.abs(Math.cos(rot || 0)), w = mo.w * c + mo.d * s, d = mo.w * s + mo.d * c; return [x - w / 2, z - d / 2, x + w / 2, z + d / 2]; };
  function matrizes() {
    /* mesas primeiro: quem está em cima precisa da altura */
    const mesas = []; for (const v of W.vivos.values()) if (v.mo.topo) mesas.push(v);
    for (const v of W.vivos.values()) {
      const { p, mo, it } = v; let x = p.x, z = p.z, y = 0; const [fx, fz] = W.frente(p);
      if (mo.costas && !it.parede) { const [qx, qz] = quarto(p.rotation || 0); if (W.muros.has(ch(Math.round(x) - qx, Math.round(z) - qz))) { const fol = 1 - ESP - mo.d / 2 - .015; if (fol > 0 && fol < .7) { x -= qx * fol; z -= qz * fol; } } }
      v.x = x; v.z = z; v.f = [fx, fz]; v.y = y;
    }
    for (const v of W.vivos.values()) { if (v.mo.topo || v.it.parede || v.mo.rente || !(v.mo.mesa || v.mo.w < .7)) continue; for (const m of mesas) { const c = W.caixaDe(m.it, m.mo, m.p.x, m.p.z, m.p.rotation); if (v.p.x >= c[0] - .02 && v.p.x <= c[2] + .02 && v.p.z >= c[1] - .02 && v.p.z <= c[3] + .02) { v.y = m.mo.topo; v.x = v.p.x + (m.x - m.p.x); v.z = v.p.z + (m.z - m.p.z); v.sobre = m; break; } } }
    for (const v of W.vivos.values()) v.m = M.trs(v.x, v.y, v.z, 0, v.p.rotation || 0, 0);
  }
  W.sujo = new Set();
  const reescreve = mo => { const g = HA.motor; for (const l of [mo.sol, mo.vid]) { if (!l) continue; g.zera(l); for (const v of mo.itens) { let m = v.m; const e = v.esc === undefined ? 1 : v.esc; if (e < .001) continue; if (e !== 1) { m = m.slice(); for (let i = 0; i < 12; i++) m[i] *= e; } g.poe(l, m, v.tinta, v.liga, v.corte, v.realce, (v.x * 1.7 + v.z * .9) % 6.28, 1); } if (!l.n) l.sujo = true; } };

  const COPA = { spring: ['#86b060', '#5f8f5a'], summer: ['#6b9c50', '#487d50'], autumn: ['#cf7f38', '#58805a'], winter: ['#cfdde2', '#9fbab4'] };
  function tingir() { const [a, b] = COPA[W.estacao] || COPA.spring; for (const v of W.vivos.values()) if (v.mo.estacao) { const c = HA.rgb(v.mo.estacao === 2 ? b : a), k = .92 + ((v.x * 13 + v.z * 7) % 1) * .16; v.tinta = [c[0] * k, c[1] * k, c[2] * k]; W.sujo.add(v.mo); } }

  /* ---------- carregar / atualizar ---------- */
  W.monta = function (itens, op) {
    op = op || {}; const g = HA.motor; W.montando = !op.novo; if (op.novo) W.vivos.clear();
    W.pisos.clear(); W.muros.clear(); W.portas = []; const outros = [];
    for (const p of itens) { const it = I()[p.blueprintId]; if (!it) continue; if (it.tipo === 'floor') W.pisos.set(ch(p.x, p.z), p.blueprintId); else if (it.tipo === 'wall') W.muros.set(ch(p.x, p.z), p); else outros.push(p); }
    for (const m of modelos.values()) m.itens.length = 0; for (const v of W.vivos.values()) v.vivo = false; for (const p of outros) poe(p); for (const [id, v] of W.vivos) if (!v.vivo) W.vivos.delete(id);
    matrizes(); const assin = [...W.pisos].join('|') + '#' + [...W.muros].map(([k, p]) => k + p.blueprintId + (p.color || '') + (p.rotation || 0).toFixed(1)).join('|') + W.estacao;
    fazSalas(outros); const assin2 = assin + W.listaSalas.map(s => s.tipo).join() + outros.filter(p => I()[p.blueprintId].parede).map(p => ch(p.x, p.z)).join('|');
    if (assin2 !== W.assin) { W.assin = assin2; fazPorta(); fazPiso(); fazMuros(outros); } else W.portas = W.portasAnt; W.portasAnt = W.portas;
    let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (const k of W.pisos.keys()) { const [x, z] = k.split(',').map(Number); x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } if (x0 > x1) { x0 = z0 = -5; x1 = z1 = 5; }
    W.lim = [x0 - .5, z0 - .5, x1 + .5, z1 + .5]; W.centro = [(x0 + x1) / 2, .4, (z0 + z1) / 2]; W.meio = Math.hypot(x1 - x0 + 1, z1 - z0 + 1) / 2 + 1.2;
    W.sujo.clear(); for (const m of modelos.values()) W.sujo.add(m); tingir(); W.luzVelha = true; W.navVelha = true; g.somVelha = true; W.montando = false; if (op.novo) W.cortesAgora = true;
  };

  /* ---------- mapa de luz e sombra de contato ---------- */
  W.fazLuz = function () {
    const g = HA.motor, q = 6, [x0, z0, x1, z1] = [W.lim[0] - 1, W.lim[1] - 1, W.lim[2] + 1, W.lim[3] + 1], w = Math.round((x1 - x0) * q), h = Math.round((z1 - z0) * q), n = w * h;
    const mur = new Uint8Array(n), oc = new Float32Array(n), L = new Float32Array(n * 3);
    const ret = (a, b, c, d, v, alvo) => { for (let j = Math.max(0, Math.round((b - z0) * q)); j < Math.min(h, Math.round((d - z0) * q)); j++) for (let i = Math.max(0, Math.round((a - x0) * q)); i < Math.min(w, Math.round((c - x0) * q)); i++) alvo[j * w + i] = Math.max(alvo[j * w + i], v); };
    for (const [k, p] of W.muros) { const [x, z] = k.split(',').map(Number); if (PORTA.has(p.blueprintId)) continue; const E = W.muros.has(ch(x + 1, z)), O = W.muros.has(ch(x - 1, z)), S = W.muros.has(ch(x, z + 1)), N = W.muros.has(ch(x, z - 1)), t = .13; ret(x - t, z - t, x + t, z + t, 1, mur); if (E) ret(x, z - t, x + .5, z + t, 1, mur); if (O) ret(x - .5, z - t, x, z + t, 1, mur); if (S) ret(x - t, z, x + t, z + .5, 1, mur); if (N) ret(x - t, z - .5, x + t, z, 1, mur); }
    for (let i = 0; i < n; i++) oc[i] = mur[i] * .9;
    for (const v of W.vivos.values()) { if (v.y > .1 || v.it.parede || v.mo.rente || v.esc === 0) continue; const c = W.caixaDe(v.it, v.mo, v.x, v.z, v.p.rotation); ret(c[0], c[1], c[2], c[3], v.mo.estacao ? .45 : .85, oc); }
    const tmp = new Float32Array(n); for (let ps = 0; ps < 2; ps++) for (const [a, b] of [[oc, tmp], [tmp, oc]]) { const hor = a === oc; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let s = 0; for (let k = -2; k <= 2; k++) { const ii = hor ? Math.min(w - 1, Math.max(0, i + k)) : i, jj = hor ? j : Math.min(h - 1, Math.max(0, j + k)); s += a[jj * w + ii]; } b[j * w + i] = s / 5; } }
    const lam = [...W.arandelas]; for (const s of W.listaSalas) { const cx = [], n0 = s.casas.length; if (n0 < 4) continue; const passo = 4; const vis = new Set(); for (const k of s.casas) { const [x, z] = k.split(',').map(Number), b = Math.floor(x / passo) + ',' + Math.floor(z / passo); if (!vis.has(b)) { vis.add(b); cx.push([x, z]); } } for (const [x, z] of cx) lam.push({ x: x + .5, z: z + .5, y: 2.2, cor: s.tipo === 'lab' || s.tipo === 'banho' ? [.92, .95, 1] : [1, .80, .55], r: 5, f: .34 }); }
    W.brilhos = []; for (const v of W.vivos.values()) { if (!v.mo.luz.length) continue; const lig = v.mo.noite ? W.noite > .25 : v.liga; if (!lig) continue; for (const l of v.mo.luz) { const p = M.ponto(v.m, l.p[0], l.p[1], l.p[2]); lam.push({ x: p[0], z: p[2], y: p[1], cor: l.cor, r: l.r, f: l.f }); W.brilhos.push({ v, p, l }); } }
    for (const l of lam) { const cx = (l.x - x0) * q, cz = (l.z - z0) * q, R = l.r * q; for (let j = Math.max(0, Math.floor(cz - R)); j < Math.min(h, cz + R); j++) for (let i = Math.max(0, Math.floor(cx - R)); i < Math.min(w, cx + R); i++) { const dx = i + .5 - cx, dz = j + .5 - cz, d = Math.hypot(dx, dz); if (d > R) continue; let vis = 1; const pas = Math.ceil(d / .9); for (let k = 2; k < pas; k++) { const t = k / pas; if (mur[(cz + dz * t | 0) * w + (cx + dx * t | 0)] && d * (1 - t) > 1.2) { vis = 0; break; } } if (!vis) continue; const u = d / R, at = (1 - u * u) * (1 - u * u) / (1 + d * d / (q * q) * .35) * l.f * 1.7, o = (j * w + i) * 3; L[o] += l.cor[0] * at; L[o + 1] += l.cor[1] * at; L[o + 2] += l.cor[2] * at; } }
    const px = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) px[i * 4 + k] = Math.min(255, Math.sqrt(Math.min(1, L[i * 3 + k] * .5)) * 255 * 1); px[i * 4 + 3] = 255 * (1 - Math.min(.66, oc[i] * .9)); }
    g.porLuz(px, w, h, x0, z0, x1 - x0, z1 - z0); W.luzVelha = false;
  };

  /* ---------- por onde dá para andar: grade de meia casa ---------- */
  W.fazNav = function () {
    const q = 2, [a, b, c, d] = W.lim, w = Math.round((c - a) * q) + 1, h = Math.round((d - b) * q) + 1, N = new Uint8Array(w * h); W.nav = { w, h, a, b, q, N }; const r = .2;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = a + i / q, z = b + j / q; if (x < a + .2 || z < b + .2 || x > c - .2 || z > d - .2 || !(W.temPiso(x - .01, z - .01) || W.temPiso(x + .01, z + .01))) N[j * w + i] = 1; }
    const bloq = (x0, z0, x1, z1) => { for (let j = Math.max(0, Math.ceil((z0 - r - b) * q - .001)); j <= Math.min(h - 1, Math.floor((z1 + r - b) * q + .001)); j++) for (let i = Math.max(0, Math.ceil((x0 - r - a) * q - .001)); i <= Math.min(w - 1, Math.floor((x1 + r - a) * q + .001)); i++) N[j * w + i] = 1; };
    for (const [k, p] of W.muros) { if (PORTA.has(p.blueprintId)) continue; const [x, z] = k.split(',').map(Number); const E = W.muros.has(ch(x + 1, z)), O = W.muros.has(ch(x - 1, z)), S = W.muros.has(ch(x, z + 1)), Nn = W.muros.has(ch(x, z - 1)), t = .1; bloq(x - (O ? .5 : t), z - t, x + (E ? .5 : t), z + t); bloq(x - t, z - (Nn ? .5 : t), x + t, z + (S ? .5 : t)); }
    for (const v of W.vivos.values()) { if (v.it.parede || v.it.pisa || v.mo.rente || v.y > .1) continue; const cx = W.caixaDe(v.it, v.mo, v.x, v.z, v.p.rotation), m = .08; bloq(cx[0] + m, cx[1] + m, cx[2] - m, cx[3] - m); }
    /* vão da porta sempre livre */
    for (const [k, p] of W.muros) if (PORTA.has(p.blueprintId)) { const [x, z] = k.split(',').map(Number); const ax = W.muros.has(ch(x + 1, z)) || W.muros.has(ch(x - 1, z)); for (const t of [-.5, 0, .5]) { const i = Math.round((x + (ax ? 0 : t) - a) * q), j = Math.round((z + (ax ? t : 0) - b) * q); if (i >= 0 && j >= 0 && i < w && j < h && W.temPiso(x + (ax ? 0 : t * 1.9), z + (ax ? t * 1.9 : 0))) N[j * w + i] = 0; } }
    /* regiões ligadas entre si: uma frestinha atrás de um móvel não conta como lugar */
    const K = new Int32Array(w * h), T = [0]; let nk = 0; for (let s = 0; s < w * h; s++) { if (N[s] || K[s]) continue; nk++; let t = 0; const f = [s]; K[s] = nk; while (f.length) { const c = f.pop(); t++; const i = c % w, j = c / w | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const I = i + a, J = j + b, q = J * w + I; if (I >= 0 && J >= 0 && I < w && J < h && !N[q] && !K[q]) { K[q] = nk; f.push(q); } } } T.push(t); }
    W.nav.K = K; W.nav.T = T; W.navVelha = false;
  };
  W.livre = (x, z) => { const n = W.nav; if (!n) return true; const i = Math.round((x - n.a) * n.q), j = Math.round((z - n.b) * n.q); return i >= 0 && j >= 0 && i < n.w && j < n.h && !n.N[j * n.w + i]; };
  /* A*: devolve pontos do caminho, já sem as quinas desnecessárias */
  W.caminho = function (x0, z0, x1, z1) {
    if (W.navVelha) W.fazNav(); const n = W.nav, { w, h, a, b, q, N } = n, cl = (v, m) => Math.max(0, Math.min(m - 1, v)); const { K, T } = n; let reg = 0; const serve = c => !N[c] && (reg ? K[c] === reg : T[K[c]] > 14); const perto = (x, z, alvo) => { const i = cl(Math.round((x - a) * q), w), j = cl(Math.round((z - b) * q), h); if (serve(j * w + i)) return j * w + i; let m = -1, md = 1e9; for (let r = 1; r < 14 && m < 0; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) { if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue; const I = i + di, J = j + dj; if (I < 0 || J < 0 || I >= w || J >= h || !serve(J * w + I)) continue; const X = a + I / q, Z = b + J / q, d = Math.hypot(X - x, Z - z) + (alvo ? Math.hypot(X - x0, Z - z0) * .05 : 0); if (d < md) { md = d; m = J * w + I; } } return m; };
    const s = perto(x0, z0); if (s < 0) return null; reg = K[s]; const e = perto(x1, z1, true); if (e < 0) return null; if (s === e) return [[a + (e % w) / q, b + (e / w | 0) / q]];
    const g = new Float32Array(w * h).fill(1e9), de = new Int32Array(w * h).fill(-1), fila = [[0, s]], ex = e % w, ez = e / w | 0; g[s] = 0; let ok = false;
    const sobe = i => { while (i) { const p = (i - 1) >> 1; if (fila[p][0] <= fila[i][0]) break;[fila[p], fila[i]] = [fila[i], fila[p]]; i = p; } }, tira = () => { const t = fila[0], u = fila.pop(); if (fila.length) { fila[0] = u; let i = 0; for (; ;) { let c = i * 2 + 1; if (c >= fila.length) break; if (c + 1 < fila.length && fila[c + 1][0] < fila[c][0]) c++; if (fila[i][0] <= fila[c][0]) break;[fila[i], fila[c]] = [fila[c], fila[i]]; i = c; } } return t; };
    while (fila.length) { const [, c] = tira(); if (c === e) { ok = true; break; } const cx = c % w, cz = c / w | 0; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { if (!di && !dj) continue; const I = cx + di, J = cz + dj; if (I < 0 || J < 0 || I >= w || J >= h) continue; const k = J * w + I; if (N[k] || (di && dj && (N[cz * w + I] || N[J * w + cx]))) continue; const ng = g[c] + (di && dj ? 1.414 : 1); if (ng < g[k] - 1e-6) { g[k] = ng; de[k] = c; fila.push([ng + Math.hypot(I - ex, J - ez), k]); sobe(fila.length - 1); } } }
    if (!ok) return null; const P = []; for (let c = e; c >= 0; c = de[c]) P.push([c % w, c / w | 0]); P.reverse();
    const vis = (p, r) => { const d = Math.hypot(r[0] - p[0], r[1] - p[1]), k = Math.ceil(d * 3); for (let i = 1; i < k; i++) { const X = p[0] + (r[0] - p[0]) * i / k, Z = p[1] + (r[1] - p[1]) * i / k; for (const ox of [-.18, .18]) for (const oz of [-.18, .18]) if (N[Math.round(Z + oz) * w + Math.round(X + ox)]) return false; } return true; };
    const R = [P[0]]; let i = 0; while (i < P.length - 1) { let j = Math.min(P.length - 1, i + 14); while (j > i + 1 && !vis(P[i], P[j])) j--; R.push(P[j]); i = j; } return R.map(p => [a + p[0] / q, b + p[1] / q]);
  };

  /* ---------- pode colocar aqui? ---------- */
  W.cabe = function (id, x, z, rot, ignora) {
    const it = I()[id]; if (!it) return false; const X = Math.round(x), Z = Math.round(z), k = ch(X, Z);
    if (it.tipo === 'floor') return true;
    if (it.tipo === 'wall') { if (!W.pisos.has(k)) return false; for (const v of W.vivos.values()) { if (v.id === ignora || v.it.parede || v.mo.rente || v.y > .1) continue; const c = W.caixaDe(v.it, v.mo, v.p.x, v.p.z, v.p.rotation); if (c[0] < X + .12 && c[2] > X - .12 && c[1] < Z + .12 && c[3] > Z - .12) return false; } return true; }
    if (it.tipo === 'pet') return W.temPiso(x, z) && W.livre(x, z);
    const mo = HA.compila(it); if (!mo) return false;
    if (it.parede) { const m = W.muros.get(k); if (!m || PORTA.has(m.blueprintId) || JANELA.has(m.blueprintId)) return false; const [fx, fz] = quarto(rot); if (!W.dentro(X + fx, Z + fz) || W.muros.has(ch(X + fx, Z + fz))) return false; for (const v of W.vivos.values()) if (v.id !== ignora && v.it.parede && Math.round(v.p.x) === X && Math.round(v.p.z) === Z && Math.abs(Math.sin((v.p.rotation - rot) / 2)) < .1) return false; return true; }
    const c = W.caixaDe(it, mo, x, z, rot), e = .06; const cruza = (a, b) => a[0] + e < b[2] && a[2] - e > b[0] && a[1] + e < b[3] && a[3] - e > b[1];
    for (const [px, pz] of [[c[0] + e, c[1] + e], [c[2] - e, c[1] + e], [c[0] + e, c[3] - e], [c[2] - e, c[3] - e]]) if (!W.temPiso(px, pz)) return false;
    if (mo.mesa || mo.w < .7) { for (const v of W.vivos.values()) { if (v.id === ignora || !v.mo.topo) continue; const s = W.caixaDe(v.it, v.mo, v.p.x, v.p.z, v.p.rotation); if (c[0] >= s[0] - .05 && c[2] <= s[2] + .05 && c[1] >= s[1] - .05 && c[3] <= s[3] + .05) { for (const o of W.vivos.values()) if (o.id !== ignora && o !== v && o.sobre === v && cruza(c, W.caixaDe(o.it, o.mo, o.p.x, o.p.z, o.p.rotation))) return false; return v.mo.topo; } } if (mo.mesa) return false; }
    if (!mo.rente) for (let j = Math.floor(c[1] - .5); j <= Math.ceil(c[3] + .5); j++) for (let i = Math.floor(c[0] - .5); i <= Math.ceil(c[2] + .5); i++) { if (!W.muros.has(ch(i, j))) continue; const t = .12, E = W.muros.has(ch(i + 1, j)), O = W.muros.has(ch(i - 1, j)), S = W.muros.has(ch(i, j + 1)), N = W.muros.has(ch(i, j - 1)); if (cruza(c, [i - (O ? .5 : t), j - t, i + (E ? .5 : t), j + t]) || cruza(c, [i - t, j - (N ? .5 : t), i + t, j + (S ? .5 : t)])) return false; }
    for (const v of W.vivos.values()) { if (v.id === ignora || v.it.parede || v.y > .1 || !!v.mo.rente !== !!mo.rente) continue; if (cruza(c, W.caixaDe(v.it, v.mo, v.p.x, v.p.z, v.p.rotation))) return false; }
    return true;
  };

  /* ---------- apontar: raio contra a caixa de cada peça ---------- */
  W.chao = (r, y) => { const t = ((y || 0) - r.o[1]) / r.d[1]; return t > 0 ? [r.o[0] + r.d[0] * t, r.o[2] + r.d[2] * t] : null; };
  W.aponta = function (r) {
    let m = null, mt = 1e9; for (const v of W.vivos.values()) { if (v.corte > .5 || v.esc === 0) continue; const [a, b] = v.mo.lim, i = M.inv(v.m), o = M.ponto(i, ...r.o), q = M.ponto(i, r.o[0] + r.d[0], r.o[1] + r.d[1], r.o[2] + r.d[2]), d = [q[0] - o[0], q[1] - o[1], q[2] - o[2]]; let t0 = 0, t1 = 1e9; const f = v.mo.mesa ? .05 : .01; for (let k = 0; k < 3 && t0 <= t1; k++) { const s = 1 / (d[k] || 1e-9), x = (a[k] - f - o[k]) * s, y = (b[k] + f - o[k]) * s; t0 = Math.max(t0, Math.min(x, y)); t1 = Math.min(t1, Math.max(x, y)); } if (t0 <= t1) { const p = t0 + (v.mo.rente ? 1.2 : 0) - (v.mo.mesa || v.sobre ? .4 : 0); if (p < mt) { mt = p; m = v; } } }
    return m;
  };

  /* ---------- hora, estação e clima ---------- */
  /* [hora, sol, força, céu, chão, fundo baixo, meio, alto, lâmpadas, noite] */
  const H = [
    [0, '#8fa6e0', .62, '#2c3a66', '#1d2036', '#28304f', '#1b2342', '#0d1228', 1.25, 1], [5, '#8fa6e0', .5, '#3a4470', '#26263c', '#4a4668', '#2c3358', '#141a36', 1.2, .85], [6.4, '#ffb58a', 1.4, '#8f8fae', '#5a4a4c', '#f0bfa0', '#cf9fa8', '#7f8bb4', .8, .15],
    [8.5, '#ffe2bd', 2.5, '#a3b0c4', '#6b5c50', '#f3e3c9', '#dfd6c4', '#a9c3cc', .34, 0], [13, '#fff1dc', 2.9, '#adbccc', '#746555', '#f1e7d4', '#dcdccd', '#a8c8d2', .28, 0], [16.6, '#ffd8a3', 2.6, '#a9adbb', '#735c49', '#f4dfba', '#e6cfae', '#a9b9bd', .4, 0], [18.3, '#ff9f63', 1.9, '#9086a4', '#62464a', '#f2b083', '#cf8b8f', '#6f6c9a', .85, .08],
    [19.6, '#a48ac8', .7, '#4c4b78', '#33304a', '#77597a', '#4a4470', '#242a52', 1.15, .6], [21, '#8fa6e0', .6, '#2f3c6a', '#20233a', '#2f3557', '#1f2748', '#10152e', 1.25, 1], [24, '#8fa6e0', .62, '#2c3a66', '#1d2036', '#28304f', '#1b2342', '#0d1228', 1.25, 1]];
  const lin = h => HA.rgb(h).map(v => v * v), HL = H.map(l => [l[0], lin(l[1]), l[2], lin(l[3]), lin(l[4]), ...[5, 6, 7].map(i => { const s = l[i]; return [1, 3, 5].map(k => parseInt(s.substr(k, 2), 16) / 255); }), l[8], l[9]]);
  HA.hora = () => W.hora;
  W.ambiente = function () {
    const h = ((W.hora % 24) + 24) % 24; let i = 0; while (i < HL.length - 2 && HL[i + 1][0] <= h) i++; const a = HL[i], b = HL[i + 1], t = suave(0, 1, (h - a[0]) / (b[0] - a[0])), g = HA.motor, A = g.amb; const f = mix(a[2], b[2], t) * .82, nub = W.nublado || 0;
    A.solCor = mix3(a[1], b[1], t).map(v => v * f * (1 - nub * .72)); A.ceu = mix3(a[3], b[3], t).map(v => v * (1 + nub * .22)); A.chao = mix3(a[4], b[4], t); if (W.neveChao) { A.chao = mix3(A.chao, A.ceu, .35 * W.neveChao); }
    const cz = c => { const m = (c[0] + c[1] + c[2]) / 3 * .86; return mix3(c, [m * .96, m, m * 1.06], nub * .75); }; A.a = cz(mix3(a[5], b[5], t)); A.b = cz(mix3(a[6], b[6], t)); A.c = cz(mix3(a[7], b[7], t)); A.lamp = mix(a[8], b[8], t) * 1.6 + nub * .3; A.noite = mix(a[9], b[9], t); W.noite = A.noite; if (W.clarao > 0) { A.ceu = A.ceu.map(v => v + W.clarao * 1.6); A.a = A.a.map(v => v + W.clarao * .3); A.b = A.b.map(v => v + W.clarao * .35); }
    const dia = h > 5.4 && h < 19.2, q = Math.round((dia ? (h - 5.4) / 13.8 : ((h + 24 - 19.2) % 24) / 10.2) * 400) / 400, az = dia ? mix(1.35, -1.05, q) : mix(.9, -.3, q), el = dia ? .52 + Math.sin(q * PI) * .52 : .8; A.solDir = [Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)]; A.astro = [dia ? mix(.95, .05, q) : mix(.86, .4, q), dia ? .35 + Math.sin(q * PI) * .5 : .78, 1 - nub, 0];
  };

  /* ---------- a cada quadro ---------- */
  W.passo = function (t, dt, cam) {
    const g = HA.motor; g.vento = .25 + (W.vento || 0) * 1.4; g.neve = W.neveChao || 0;
    if (W.navVelha) W.fazNav(); const nt = W.noite > .25; if (nt !== W._nt) { W._nt = nt; W.luzVelha = true; } if (W.luzVelha) W.fazLuz();
    /* paredes: abaixa as que ficam entre a câmera e as salas */
    const cx = Math.sin(cam.giro), cz = Math.cos(cam.giro), al = W.mostraParedes ? [0, 0, 0, 0] : [cz > .17, cz < -.17, cx > .17, cx < -.17].map(Number); const k = W.cortesAgora ? 1 : 1 - Math.exp(-dt * 7); W.cortesAgora = false; let mudou = false; for (let i = 0; i < 4; i++) { const n = W.corte[i] + (al[i] - W.corte[i]) * k; const v = Math.abs(n - al[i]) < .004 ? al[i] : n; if (v !== W.corte[i]) { W.corte[i] = v; mudou = true; } } g.corte = W.corte;
    const corteDe = (x, z, ax) => ax === 'x' ? Math.max(W.dentro(x, z - 1) ? W.corte[0] : 0, W.dentro(x, z + 1) ? W.corte[1] : 0) : Math.max(W.dentro(x - 1, z) ? W.corte[2] : 0, W.dentro(x + 1, z) ? W.corte[3] : 0);
    for (const v of W.vivos.values()) {
      if (v.it.parede) { const c = corteDe(Math.round(v.p.x), Math.round(v.p.z), Math.abs(v.f[1]) > .5 ? 'x' : 'z'), e = c > .5 ? 0 : 1 - c * 2; if (e !== v.escP) { v.escP = e; v.esc = e; v.corte = c; W.sujo.add(v.mo); g.somVelha = true; } }
      else if (v.t0 > 0) { const q = Math.min(1, (t - v.t0) / .38); v.esc = q >= 1 ? 1 : 1 + Math.sin(q * PI) * .16 - (1 - q) * (1 - q) * .75; W.sujo.add(v.mo); if (q >= 1) { v.t0 = -9; v.esc = 1; } g.somVelha = true; }
      const al2 = v.alvo ? 1 : 0; if (Math.abs(v.realce - al2) > .01) { v.realce += (al2 - v.realce) * Math.min(1, dt * 12); W.sujo.add(v.mo); } else if (v.realce !== al2) { v.realce = al2; W.sujo.add(v.mo); }
      if (v.mo.abre) { const a = v.usando ? 1 : 0; v.abre += (a - v.abre) * Math.min(1, dt * 5); }
    }
    for (const m of W.sujo) reescreve(m); W.sujo.clear();
    /* peças móveis */
    for (const mo of modelos.values()) for (const ps of mo.ps) {
      for (const l of [ps.sol, ps.vid]) if (l) { g.zera(l); l.sujo = true; }
      for (const v of mo.itens) { if (v.esc !== undefined && v.esc < .02) continue; const m = ps.p.anima(t + v.x, v); if (!m) continue; const w = M.mul(v.m, m), cor = ps.p.cor ? ps.p.cor(v) : v.tinta, al = ps.p.alfa ? ps.p.alfa(v) : 1; for (const l of [ps.sol, ps.vid]) if (l) g.poe(l, w, cor, v.liga, v.corte, v.realce, 0, al); }
    }
    if (W.lPorta) { g.zera(W.lPorta); W.lPorta.sujo = true; for (const p of W.portas) { let perto = 9; for (const q of HA.gente ? HA.gente.todos : []) perto = Math.min(perto, Math.hypot(q.x - p.x, q.z - p.z)); const alvo = perto < 1.15 ? 1 : 0; if (alvo && !p.alvo && HA.som) HA.som.toca('porta', .5); p.alvo = alvo; p.ab += (alvo - p.ab) * Math.min(1, dt * 6); const c = corteDe(p.x, p.z, p.ax), r = p.ax === 'x' ? 0 : -PI / 2; const m = M.mul(M.trs(p.x, 0, p.z, 0, r, 0), M.trs(-.36, 0, 0, 0, -p.ab * 1.5, 0)); g.poe(W.lPorta, m, null, 1, c); } }
    return mudou;
  };
  /* retrato de um item para a loja e a mochila */
  const fotos = new Map();
  W.retrato = function (id, w) {
    const k = id + '|' + w; if (fotos.has(k)) return fotos.get(k); const it = I()[id], g = HA.motor; let cv;
    if (it.tipo === 'floor') { const F = new Forma(), d = PISO[id] || PISO.floor_concrete; F.mat(d[1] || GRAMA.spring, .6, 0, { tex: d[0] }); F.caixa(1, .1, 1, 0, 0, 0, .02); cv = solto(F); }
    else if (it.tipo === 'wall') { const F = new Forma(), e = { papel: COR_MURO[id] || '#a8987a' }; F.mat('#e6d8c2', .5); F.caixa(1, .9, .2, 0, 0, 0, .01); F.mat('latao'); F.caixa(1.02, .05, .24, 0, .9, 0, .01); F.mat(e.papel, .8, 0, { tex: C.damasco }); F.caixa(1, 1.1, .2, 0, .95, 0, .01); F.mat('#efe5d1', .5); F.caixa(1.04, .14, .28, 0, 2.05, 0, .02); if (PORTA.has(id)) { F.mat('garrafa', .45); F.caixa(.6, 1.7, .26, 0, 0, 0, .02); F.mat('latao'); F.esfera(.04, .2, .85, .15); } if (JANELA.has(id)) { F.mat('marfim'); F.caixa(.64, 1.0, .26, 0, .85, 0, .02); F.mat('#a9d3e0', .1); F.caixa(.52, .88, .28, 0, .91, 0, .01); } cv = solto(F); }
    else if (it.tipo === 'pet') cv = HA.bichos.retrato(it, w); else {
      const mo = HA.compila(it), v = { it, liga: 1, usando: 0, abre: 0, x: 0, z: 0 }, ls = []; const copia = (l, m, cor, al) => { const c = g.lote(l.malha, { solto: true, vidro: l.vidro }); g.poe(c, m, cor, 1, 0, 0, 0, al); ls.push(c); }; const ti = mo.estacao ? HA.rgb(COPA.spring[mo.estacao - 1]) : null; if (mo.sol) copia(mo.sol, M.um(), ti, 1); if (mo.vid) copia(mo.vid, M.um(), ti, 1); for (const ps of mo.ps) { const m = ps.p.anima(1, v); if (!m) continue; for (const l of [ps.sol, ps.vid]) if (l) copia(l, m, ps.p.cor ? ps.p.cor(v) : ti, ps.p.alfa ? ps.p.alfa(v) : 1); }
      cv = g.retrato(ls, mo.lim, w, it.parede ? .35 : undefined); for (const l of ls) g.soltaLote(l);
    }
    function solto(F) { const m = g.malha(F.empacotar()), l = g.lote(m, { solto: true }); g.poe(l, M.um()); const c = g.retrato([l], F.limites(), w); g.soltaLote(l); g.soltaMalha(m); return c; }
    const url = cv.toDataURL('image/png'); fotos.set(k, url); return url;
  };
})();
