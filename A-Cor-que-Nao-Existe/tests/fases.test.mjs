// Testes das encomendas da Galeria Apagada.   node --test tests/fases.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
for (const m of ['dados-cie', 'modelo-cor', 'otica', 'fases']) await import(`../js/${m}.js`);
const { Fases: F, Otica: O, Cor } = globalThis, fase = (id) => F.FASES.find((f) => f.id === id);
const nota = (f, e, enc = F.encomenda(f)) => Math.min(...F.conferir(f, F.medir(f, e), enc));

test('as sete encomendas têm solução, e nenhuma começa resolvida', () => {
  assert.equal(F.FASES.length, 7);
  for (const f of F.FASES) { assert.ok(nota(f, F.resolver(f)) > 0.99, `${f.id}: solução não chega a 100%`); assert.ok(nota(f, F.inicio(f)) < 0.3, `${f.id}: começa quase pronta`); }
});
test('há folga para acertar com a mão: um décimo de grau não tira a nota de entrega', () => {
  for (const f of F.FASES) { const enc = F.encomenda(f); f.pecas.forEach((p, i) => { if (p.tipo !== 'cuveta') for (const d of [-0.1, 0.1]) { const e = F.resolver(f); e.pecas[i].ang += d; assert.ok(nota(f, e, enc) >= F.APROVA, `${f.id}, peça ${i + 1}, ${d}°`); } }); }
});
test('o espelho devolve a luz com ângulo igual', () => {
  const s = []; O.tracar({ corpos: [{ pts: O.placa(100, 0, 60, 4, Math.PI / 4), espelho: true }], feixe: { x: 0, y: 0, ang: 0, larg: 1 } }, 550, (...q) => s.push(q));
  const u = s.at(-1), a = Math.atan2(u[5] - u[1], u[4] - u[0]); assert.ok(Math.abs(Math.abs(a) - Math.PI / 2) < 1e-9, `saiu a ${a}`);
});
test('magenta: nenhuma faixa única serve; sem um dos feixes, a entrega não passa', () => {
  const f = fase('peixes'), enc = F.encomenda(f); for (const i of [0, 1]) { const e = F.resolver(f); e.pecas[i].ang += 60; assert.ok(nota(f, e, enc) < 0.5); }
  for (let l = 420; l <= 690; l += 5) { const s = Float64Array.from({ length: Cor.N }, (_, i) => Cor.gau(Cor.INI + i, l, 12)), x = { s, energia: enc[0].energia }; assert.ok(F.conferir(f, { entra: [x] }, enc)[0] < 0.7, `${l} nm passou`); }
});
test('a tela vazia é vazia sob luz branca e aparece sob vermelho', () => {
  const d65 = { s: Cor.luzPorId('referencia').s, energia: 1 }; assert.ok(F.contraste(d65) < 0.005);
  const v = { s: Cor.feixe(660).s, energia: 1 }, g = { s: Cor.feixe(537).s, energia: 1 }; assert.ok(F.contraste(v) > 0.4); assert.ok(F.contraste(g) < 0.1);
});
test('a lanterna precisa fugir: parada ou chegando, a lua não acende', () => {
  const f = fase('lua'), enc = F.encomenda(f); let melhor = 0;
  for (const beta of [-0.3, -0.1, 0, 0.05]) for (let a = -135; a < -100; a += 0.5) { const e = F.resolver(f); e.beta = beta; e.pecas[0].ang = a; melhor = Math.max(melhor, nota(f, e, enc)); } assert.ok(melhor < F.APROVA, `${melhor}`);
});
test('tríptico: em cada fenda entra a cor do seu quadro', () => {
  const f = fase('triptico'), m = F.medir(f, F.resolver(f)).entra.map((x) => Cor.FAIXAS.map((z) => Cor.mediaFaixa(x.s, z))); assert.deepEqual(m.map((v) => v.indexOf(Math.max(...v))), [2, 1, 0]);
});
test('a dose dita na resposta está certa: 1,3 passa 5% e 2,6 passa 0,25%', () => {
  assert.ok(Math.abs(O.transmitancia(1.3) - 0.05) < 0.001); assert.ok(Math.abs(O.transmitancia(2.6) - 0.0025) < 0.0001);
});
test('peças soltas não atravessam as outras nem a parede, e nenhuma solução depende disso', () => {
  for (const f of F.FASES) { const e = F.resolver(f); f.pecas.forEach((p, i) => { if (!p.livre) return; const { x, y } = e.pecas[i]; assert.ok(F.acomodar(f, e, i)); assert.deepEqual([e.pecas[i].x, e.pecas[i].y], [x, y], `${f.id}, peça ${i + 1}`); }); }
  const f = fase('vazio'), e = F.inicio(f); Object.assign(e.pecas[0], { x: 600, y: 545 }); assert.ok(F.acomodar(f, e, 0)); assert.ok(Math.hypot(e.pecas[0].x - 600, e.pecas[0].y - 545) > 10);
  Object.assign(e.pecas[0], { x: 975, y: 300 }); F.acomodar(f, e, 0); assert.ok(e.pecas[0].x < F.PAREDE - 25, `${e.pecas[0].x}`);
});
test('a linha da lanterna estica com o Doppler sem ganhar nem perder luz', () => {
  const f = fase('lua'), e = F.resolver(f), x = F.medir(f, e).entra[0], pico = x.s.indexOf(Math.max(...x.s)) + Cor.INI, meio = x.s.filter((v) => v > Math.max(...x.s) / 2).length;
  assert.ok(Math.abs(pico - O.doppler(532, 0.19)) <= 1); assert.ok(Math.abs(meio - 2.355 * O.doppler(5, 0.19)) <= 1.5, `${meio}`);
});