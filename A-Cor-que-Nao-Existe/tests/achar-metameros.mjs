// Procura a Amostra B do extra: mesma cor da A sob D65, diferente sob as outras luzes, com 0,03 ≤ R ≤ 0,95.
// Uso: node tests/achar-metameros.mjs   (imprime os pesos; com --gravar, escreve em js/modelo-cor.js)
import { readFileSync, writeFileSync } from 'node:fs';
import '../js/dados-cie.js';
import '../js/modelo-cor.js';
const { Cor } = globalThis;
const { centros, sigma } = Cor.METAMERO;
const D65 = Cor.luzPorId('referencia');
const sinos = centros.map((c) => Float64Array.from({ length: Cor.N }, (_, i) => Cor.gau(Cor.INI + i, c, sigma)));
const M = sinos.map((s) => Cor.xyz(s, D65)); // contribuição de cada sino para XYZ

// Fixa os pesos 0 e 4 e resolve os outros três para ΔXYZ = 0.
function resolve(p0, p4) {
  const b = [0, 1, 2].map((i) => -(p0 * M[0][i] + p4 * M[4][i]));
  const A = [0, 1, 2].map((i) => [M[1][i], M[2][i], M[3][i]]);
  const det = (m) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
  const d = det(A);
  const q = [0, 1, 2].map((c) => det(A.map((l, i) => l.map((v, j) => j === c ? b[i] : v))) / d);
  return [p0, q[0], q[1], q[2], p4];
}
const A = Cor.AMOSTRAS[0].r;
const soma = (p) => A.map((v, i) => v + p.reduce((s, w, k) => s + w * sinos[k][i], 0));
let melhor = null;
for (let g = 0; g < 360; g++) {
  const a = g * Math.PI / 180, dir = resolve(Math.cos(a), Math.sin(a));
  for (let t = 0.6; t > 0.02; t -= 0.01) {
    const p = dir.map((v) => v * t), r = soma(p);
    if (Math.min(...r) < 0.05 || Math.max(...r) > 0.85) continue;
    const e = Cor.deltaE(A, r, Cor.luzPorId('quente'));
    if (!melhor || e > melhor.e) melhor = { e, p };
    break;
  }
}
// cinco casas: o resíduo sob D65 continua invisível
const pesos = melhor.p.map((v) => +v.toFixed(5));
console.log('pesos', pesos);
for (const l of Cor.LUZES) console.log(l.id.padEnd(11), 'ΔE*ab', Cor.deltaE(A, soma(pesos), l).toFixed(2), Cor.cor8(A, l), Cor.cor8(soma(pesos), l));
if (process.argv.includes('--gravar')) {
  const f = new URL('../js/modelo-cor.js', import.meta.url);
  writeFileSync(f, readFileSync(f, 'utf8').replace(/\/\*PESOS\*\/.*?\/\*FIM\*\//, `/*PESOS*/[${pesos.join(', ')}]/*FIM*/`));
}
