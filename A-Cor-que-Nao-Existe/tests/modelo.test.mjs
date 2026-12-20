// Testes do modelo de cor, sem navegador.   node --test tests/modelo.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import '../js/dados-cie.js';
import '../js/modelo-cor.js';
const { Cor, DadosCIE } = globalThis;
const luz = Object.fromEntries(Cor.LUZES.map((l) => [l.id, l]));
const tinta = Object.fromEntries(Cor.TINTAS.map((t) => [t.id, t.r]));
const xy = ([X, Y, Z]) => [X / (X + Y + Z), Y / (X + Y + Z)];
const perto = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m}: ${a} ≠ ${b} (±${t})`);

test('branco perfeito sob D65 tem a cromaticidade publicada e Y = 100', () => {
  const c = Cor.xyz(null, luz.referencia), [x, y] = xy(c);
  perto(x, 0.3127, 2e-4, 'x'); perto(y, 0.3290, 2e-4, 'y'); perto(c[1], 100, 1e-9, 'Y');
});
test('luz quente coincide com o iluminante A da CIE', () => {
  const [x, y] = xy(Cor.xyz(null, luz.quente));
  perto(x, 0.4476, 3e-4, 'x'); perto(y, 0.4074, 3e-4, 'y');
});
test('refletâncias ficam entre 0 e 1 e não mudam depois de calcular todas as luzes', () => {
  const antes = Cor.TINTAS.map((t) => Array.from(t.r));
  for (const t of [...Cor.TINTAS, ...Cor.AMOSTRAS]) { assert.ok(Math.min(...t.r) >= 0 && Math.max(...t.r) <= 1, t.id); for (const l of Cor.LUZES) Cor.cor8(t.r, l); }
  Cor.TINTAS.forEach((t, i) => assert.deepEqual(Array.from(t.r), antes[i]));
});
test('a resposta é linear: misturar pesos equivale a misturar cores', () => {
  const w = Cor.TINTAS.map((_, i) => (i === 2 ? 0.5 : i === 5 ? 0.3 : i === 10 ? 0.2 : 0));
  for (const l of Cor.LUZES) {
    const direto = Cor.corLinear(Cor.mistura(w), l), soma = [0, 1, 2].map((c) => w.reduce((s, v, k) => s + v * Cor.corLinear(Cor.TINTAS[k].r, l)[c], 0));
    direto.forEach((v, c) => perto(v, soma[c], 1e-9, l.id));
  }
});
test('nenhuma superfície estoura a gama da tela depois do ajuste único por luz', () => {
  for (const l of Cor.LUZES) for (const t of [...Cor.TINTAS, ...Cor.AMOSTRAS]) for (const v of Cor.corLinear(t.r, l)) assert.ok(v >= 0 && v <= 1);
});
test('a cerâmica acompanha a cromaticidade do iluminante', () => {
  for (const l of Cor.LUZES) { const a = xy(Cor.xyz(tinta.ceramica, l)), b = xy(Cor.xyz(null, l)); perto(a[0], b[0], 0.003, l.id); perto(a[1], b[1], 0.003, l.id); }
});
test('a tinta da papoula perde luminância relativa sob azul e verde, e ganha sob vermelho', () => {
  const Y = (l) => Cor.xyz(tinta.vermelho2, luz[l])[1];
  assert.ok(Y('azul') < 0.65 * Y('referencia')); assert.ok(Y('verde') < 0.5 * Y('referencia')); assert.ok(Y('vermelha') > 2 * Y('referencia'));
});
test('o par do extra coincide sob a referência e se separa sob as outras luzes', () => {
  const [a, b] = Cor.AMOSTRAS;
  assert.ok(Cor.deltaE(a.r, b.r, luz.referencia) < 0.05);
  assert.deepEqual(Cor.cor8(a.r, luz.referencia), Cor.cor8(b.r, luz.referencia));
  for (const l of ['quente', 'vermelha', 'verde', 'azul']) assert.ok(Cor.deltaE(a.r, b.r, luz[l]) > 8, l);
  assert.ok(a.r.some((v, i) => Math.abs(v - b.r[i]) > 0.2), 'as curvas precisam ser diferentes');
});
test('a lâmpada afinável cobre 400–700 nm sem estourar a tela, e a papoula só clareia no vermelho', () => {
  const pico = (l) => Cor.devolve(tinta.vermelho2, Cor.feixe(l));
  for (let l = 400; l <= 700; l += 2) {
    const z = Cor.feixe(l);
    assert.ok(z.dessaturacao >= 0 && z.dessaturacao < 1 && Number.isFinite(z.exposicao), String(l));
    perto(Math.max(...Cor.corLinear(null, z)), z.brilho, 1e-6, `brilho em ${l} nm`);
    for (const t of Cor.TINTAS) for (const v of Cor.corLinear(t.r, z)) assert.ok(v >= 0 && v <= 1);
  }
  assert.ok(pico(470) < 0.12 && pico(530) < 0.12 && pico(650) > 0.7);
});
test('tabelas da CIE completas', () => {
  for (const k of ['x', 'y', 'z', 'd65']) assert.equal(DadosCIE[k].length, 471);
  assert.equal(DadosCIE.d65[200], 100); // 560 nm
});
