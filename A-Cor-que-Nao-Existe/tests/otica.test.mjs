// Testes da óptica da Sala dos Prismas.   node --test tests/otica.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import '../js/dados-cie.js';
import '../js/modelo-cor.js';
import '../js/otica.js';
const { Otica: O } = globalThis;
const perto = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m}: ${a} ≠ ${b} (±${t})`);
const graus = (r) => r * 180 / Math.PI;

test('índices reproduzem os valores de catálogo em 587,56 nm', () => {
  perto(O.indice('crown', 587.56), 1.5168, 1e-4, 'N-BK7'); perto(O.indice('flint', 587.56), 1.72828, 1e-4, 'N-SF10');
});
test('violeta encontra índice maior que vermelho, e pulsos andam mais devagar que a fase', () => {
  for (const m of ['crown', 'flint']) { assert.ok(O.indice(m, 420) > O.indice(m, 660)); assert.ok(O.indiceGrupo(m, 550) > O.indice(m, 550)); }
});
test('Snell, reflexão total e Fresnel', () => {
  const a = 40 * Math.PI / 180, q = O.refratar(Math.sin(a), Math.cos(a), 0, -1, 1, 1.5);
  perto(q.passa[0] * 1.5, Math.sin(a), 1e-12, 'n·sen'); perto(Math.hypot(...q.passa), 1, 1e-12, 'direção unitária');
  perto(O.refratar(0, 1, 0, -1, 1, 1.5).R, 0.04, 1e-12, 'incidência normal');
  assert.equal(O.refratar(Math.sin(a * 1.2), Math.cos(a * 1.2), 0, -1, 1.5, 1).R, 1);
});
// desvio de um prisma de 60° iluminado com o ângulo de desvio mínimo
function desvio(m, l, i) {
  const pts = O.triangulo(0, 0, 100, -Math.PI / 2), ang = Math.PI / 6 - i; // a normal da face esquerda está a 30°
  const fim = []; O.tracar({ corpos: [{ pts, material: m }], feixe: { x: -43.3 - 300 * Math.cos(ang), y: -25 - 300 * Math.sin(ang), ang, larg: 0.5 }, minimo: 0.2 }, l, (ax, ay, bx, by, cx, cy) => fim.push(Math.atan2(cy - ay, cx - ax)));
  return graus(fim.at(-1) - ang);
}
test('prisma de 60° de N-SF10 desvia a luz em cerca de 60°, e o violeta mais que o vermelho', () => {
  const i = Math.asin(O.indice('flint', 560) / 2), d = (l) => Math.abs(desvio('flint', l, i));
  perto(d(560), 2 * graus(i) - 60, 0.05, 'desvio mínimo'); assert.ok(d(420) - d(680) > 4, `${d(420)} ${d(680)}`);
});
test('energia: refletida + transmitida nunca passa da incidente', () => {
  const pts = O.triangulo(0, 0, 100, -Math.PI / 2); let fora = 0;
  O.tracar({ corpos: [{ pts, material: 'flint' }], feixe: { x: -500, y: -10, ang: 0.1, larg: 20 }, minimo: 1e-4, profundidade: 40 }, 550, (ax, ay, bx, by, cx, cy, dx, dy, sa, sb, c0, c1, d0) => {
    const L = Math.hypot(cx - ax, cy - ay); if (L > 2500) fora += d0 * Math.abs((cx - ax) / L * (by - ay) - (cy - ay) / L * (bx - ax));
  });
  assert.ok(fora <= 20.001 && fora > 19.5, String(fora));
});
test('a soma de todas as faixas é branca', () => { const s = [0, 0, 0]; for (const f of O.faixas()) f.cor.forEach((v, k) => { s[k] += v; assert.ok(v >= 0); }); s.forEach((v) => perto(v, 1, 1e-9, 'canal')); });
test('absorbância 1 deixa passar 10 %, 2 deixa 1 %', () => { perto(O.transmitancia(1), 0.1, 1e-12, 'A=1'); perto(O.transmitancia(2), 0.01, 1e-12, 'A=2'); perto(O.absorbancia('magenta', 1.5, 540), 1.5, 1e-12, 'pico'); });
test('Doppler: afastar avermelha, aproximar azula, e as fórmulas são inversas', () => {
  assert.ok(O.doppler(550, 0.1) > 550 && O.doppler(550, -0.1) < 550);
  perto(O.doppler(532, O.velocidadePara(532, 630)), 630, 1e-9, 'ida e volta');
  perto(O.doppler(550, 100 / 3.6 / 299792458) / 550 - 1, 9.27e-8, 1e-9, '100 km/h');
});
// rosácea: caminho do centro de uma faixa, com todos os prismas inclinados um pouco (a dança da cena)
function naRosacea(l, quantos = 4, mexe = 0) {
  const c = O.rosacea(880, 478), segs = [];
  O.tracar({ corpos: c.prismas.slice(0, quantos).map((p) => ({ pts: O.triangulo(p.x, p.y, p.r, p.ang + mexe), material: 'flint' })), feixe: { ...c.feixe, larg: 0.01 }, reflexo: 0, minimo: 1e-4 }, l, (ax, ay, bx, by, cx, cy) => segs.push([ax, ay, cx, cy]));
  return { segs, larg: c.feixe.larg };
}
const rumo = (s) => graus(Math.atan2(s[3] - s[1], s[2] - s[0]));
test('rosácea: do violeta ao vermelho, toda cor atravessa os quatro prismas, mesmo com a dança', () => {
  for (const m of [-0.006, 0, 0.006]) for (let l = 418; l <= 685; l += 3) { const { segs } = naRosacea(l, 4, m); assert.equal(segs.length, 9, `${l} nm`); assert.ok(Math.abs(rumo(segs.at(-1)) + 93) < 20, `${l} nm sai a ${rumo(segs.at(-1))}°`); }
});
test('rosácea: as cores chegam separadas a cada prisma, e cada prisma abre mais o leque', () => {
  let antes = 0; for (const k of [1, 2, 3, 4]) { const d = Math.abs(rumo(naRosacea(440, k).segs.at(-1)) - rumo(naRosacea(680, k).segs.at(-1))); assert.ok(d > antes + 2, `leque ${k}: ${d}°`); antes = d; }
  const v = naRosacea(440), r = naRosacea(680); [4, 8, 14].forEach((min, i) => { const a = v.segs[2 * i + 2], b = r.segs[2 * i + 2], d = Math.hypot(a[2] - b[2], a[3] - b[3]) / v.larg; assert.ok(d > min, `chegada ao prisma ${i + 2}: ${d} larguras`); });
});
test('polarização: oito faces perto do ângulo de Brewster deixam passar pouco mais da metade, e não um terço', () => {
  const n = O.indice('flint', 550), i = Math.asin(n / 2), q = O.refratar(Math.sin(i), Math.cos(i), 0, -1, 1, n);
  perto((q.Rs + q.Rp) / 2, q.R, 1e-12, 'média das duas'); assert.ok(q.Rp < 0.001 && q.Rs > 0.2, `${q.Rs} ${q.Rp}`);
  // dois prismas no desvio mínimo, um atrás do outro e virados: quatro faces com a mesma incidência
  const g = Math.PI / 180, no = (px, py, ent, r, s = 1) => { const ang = ent - s * 60 * g, m = ang - s * 60 * g; return { x: px - r / 2 * Math.cos(m), y: py - r / 2 * Math.sin(m), r, ang }; };
  const c = Math.cos(30 * g) * 100, x1 = [Math.cos(30 * g) * c, Math.sin(30 * g) * c], p = [no(0, 0, 0, 100), no(x1[0] + Math.cos(60 * g) * 300, x1[1] + Math.sin(60 * g) * 300, 60 * g, 100, -1)];
  let fim = 0; O.tracar({ corpos: p.map((v) => ({ pts: O.triangulo(v.x, v.y, v.r, v.ang), material: 'flint' })), feixe: { x: -300, y: 0, ang: 0, larg: 0.2 }, reflexo: 0, minimo: 1e-4 }, 550, (...s) => { fim = s[12]; });
  perto(fim, ((1 - q.Rs) ** 4 + (1 - q.Rp) ** 4) / 2, 0.01, 'quatro faces');
});
test('trajeto: no flint, perto da horizontal, a luz fica presa na segunda face; no crown, sai', () => {
  const g = Math.PI / 180, pts = O.triangulo(0, 0, 165, -Math.PI / 2), alvo = [-71.4, -41.2], faces = (material, ang) => O.trajeto({ corpos: [{ pts, material }], feixe: { x: alvo[0] - 500 * Math.cos(ang), y: alvo[1] - 500 * Math.sin(ang), ang } }, 550);
  const f = faces('flint', 0), c = faces('crown', 0), s = faces('flint', -30 * g);
  assert.ok(!f[0].saida && f[1].saida && f[1].total && f[1].t1 > f[1].limite); assert.ok(!c[1].total && c[1].t1 < c[1].limite); assert.ok(!s[1].total);
  perto(graus(f[0].t1), 30, 0.01, 'incidência'); perto(Math.sin(f[0].t1), O.indice('flint', 550) * Math.sin(f[0].t2), 1e-9, 'Snell');
});
test('duas peças não ocupam o mesmo lugar: a que chega encosta e para do lado de fora', () => {
  const fixo = O.triangulo(0, 0, 100, 0.3); assert.deepEqual(O.acomodar(O.triangulo(400, 0, 100, 1), [fixo]), [0, 0]);
  for (let a = 0; a < 6.28; a += 0.37) for (const d of [5, 60, 120]) { const x = Math.cos(a) * d, y = Math.sin(a) * d, v = O.acomodar(O.triangulo(x, y, 80, a), [fixo]); assert.ok(v, 'achou lugar'); assert.ok(Math.hypot(...v) < 200); const w = O.acomodar(O.triangulo(x + v[0], y + v[1], 80, a), [fixo], 0); assert.deepEqual(w, [0, 0]); }
  const { prismas } = O.rosacea(880, 478), pts = prismas.map((p) => O.triangulo(p.x, p.y, p.r, p.ang)); pts.forEach((p, i) => assert.deepEqual(O.acomodar(p, pts.filter((_, k) => k !== i)), [0, 0], `prisma ${i + 1} da rosácea`));
});