// Texturas procedurais (nenhum arquivo externo). Cada superfície é uma camada de duas "array textures":
//   albedo  rgb = cor (multiplica a cor do vértice), a = multiplicador de rugosidade
//   relevo  rg  = normal tangente, b = máscara emissiva (LEDs, janelas acesas)
// Como todas as superfícies vivem na mesma textura, a cena estática inteira cabe em um único draw call.
import * as THREE from 'three';
import {URBAN_SURFACES} from './urban-materials.js';
import {NPC_SURFACES} from './npc-materials.js';
import {FURNITURE_SURFACES} from './furniture-materials.js';
import {ENVIRONMENT_SURFACES} from './environment-materials.js';
import {VEHICLE_SURFACES} from './vehicle-materials.js';
import {REMODEL_SURFACES} from './furniture-remodel-materials.js';

const TAB = (() => { let s = 1234567; const t = new Float32Array(4096); for (let i = 0; i < 4096; i++) { s = (s * 1103515245 + 12345) & 0x7fffffff; t[i] = s / 0x7fffffff; } return t; })();
export const rnd2 = (x, y, s = 0) => TAB[((x * 73 + y * 179 + s * 911) & 0x7fffffff) & 4095];
const suave = t => t * t * (3 - 2 * t), limita = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, degrau = (a, b, v) => suave(limita((v - a) / (b - a)));
/** Ruído de valor periódico: px e py são os períodos, para a textura repetir sem emendas */
function ruido(u, v, px, py = px, s = 0) {
  const x = u * px, y = v * py, xi = Math.floor(x), yi = Math.floor(y), fx = suave(x - xi), fy = suave(y - yi), a = ((xi % px) + px) % px, b = (a + 1) % px, c = ((yi % py) + py) % py, d = (c + 1) % py;
  const p = rnd2(a, c, s), q = rnd2(b, c, s), r = rnd2(a, d, s), w = rnd2(b, d, s); return p + (q - p) * fx + (r - p) * fy + (p - q - r + w) * fx * fy;
}
const fbm = (u, v, p, s = 0) => ruido(u, v, p, p, s) * .55 + ruido(u, v, p * 2, p * 2, s + 1) * .28 + ruido(u, v, p * 4, p * 4, s + 2) * .17;
/** Distância à borda de um retângulo repetido em n×m células (0 na junta) */
const junta = (u, v, n, m) => { const a = (u * n) % 1, b = (v * m) % 1; return Math.min(Math.min(a, 1 - a) / n, Math.min(b, 1 - b) / m); };
const dentro = (x, y, a, b, w, h) => x >= a && x <= a + w && y >= b && y <= b + h;

// Cada camada: esc = metros cobertos por uma repetição · f = força do relevo · g(u, v, o) preenche o = [r, g, b, rugosidade, altura, brilho]
const veio = (u, v, s) => { const w = v + ruido(u, v, 2, 4, s) * .06, a = ruido(u, w, 2, 34, s + 3), b = ruido(u, w, 4, 90, s + 5); return a * .62 + b * .38; };
const DEF = {
  liso: { esc: .5, f: .2, g(u, v, o) { const n = ruido(u, v, 48), m = fbm(u, v, 4, 9); o[0] = o[1] = o[2] = .95 + m * .05; o[3] = .88 + m * .24; o[4] = n; } },
  metal: { esc: .5, f: .7, g(u, v, o) { const n = ruido(u, v, 3, 120, 4) * .6 + ruido(u, v, 8, 64, 6) * .4, m = fbm(u, v, 3, 2); o[0] = o[1] = o[2] = .84 + n * .16; o[3] = .75 + n * .3 + m * .2; o[4] = n; } },
  roupa: { esc: .11, f: .9, g(u, v, o) { const x = u * 22, y = v * 22, a = Math.sin(((x + y) % 1) * Math.PI), n = fbm(u, v, 4, 3), h = a * .8; o[0] = o[1] = o[2] = .82 + h * .1 + n * .1; o[3] = 1.05; o[4] = h + n * .5; } },
  cabelo: { esc: .3, f: 2.2, g(u, v, o) { const n = ruido(u, v, 90, 3, 4) * .6 + ruido(u, v, 40, 2, 5) * .4, m = ruido(u, v, 9, 2, 6); o[0] = o[1] = o[2] = .62 + n * .3 + m * .16; o[3] = .7 + n * .35; o[4] = n + m; } },
  tecido: { esc: .16, f: 1.6, g(u, v, o) { const k = 20, x = u * k, y = v * k, par = (Math.floor(x) + Math.floor(y)) & 1, a = Math.sin((x % 1) * Math.PI), b = Math.sin((y % 1) * Math.PI), h = par ? a * .8 + b * .2 : b * .8 + a * .2, n = fbm(u, v, 5, 3); o[0] = o[1] = o[2] = .68 + h * .24 + n * .14; o[3] = 1.05; o[4] = h; } },
  madeira: { esc: 1, f: 1.1, g(u, v, o) { const n = veio(u, v, 11), m = ruido(u, v, 2, 3, 7), k = .66 + n * .34 + m * .08; o[0] = k; o[1] = k * (.93 + n * .06); o[2] = k * (.85 + n * .1); o[3] = .8 + (1 - n) * .4; o[4] = n; } },
  parquet: { esc: 2, f: 3, g(u, v, o) { // tábuas de 25 cm com emendas desencontradas
    const l = Math.floor(v * 8), u2 = u + [0, .5, .22, .74, .38, .9, .12, .63][l], c = Math.floor(u2 * 2) % 2, fx = (u2 * 2) % 1, fy = (v * 8) % 1, b = Math.min(Math.min(fx, 1 - fx) * 1, Math.min(fy, 1 - fy) * .25), id = l * 2 + c, t = rnd2(id, 5, 2), n = veio((u + rnd2(id, 1) * 1) % 1, (v + rnd2(id, 2)) % 1, 20), g = degrau(.001, .009, b), k = (.62 + t * .3 + n * .2) * (.42 + .58 * g);
    o[0] = k; o[1] = k * (.9 + t * .06); o[2] = k * (.78 + t * .1); o[3] = .72 + n * .3 + (1 - g) * .6; o[4] = g * 1.4 + n * .22; } },
  pisotec: { esc: 2, f: 2.4, g(u, v, o) { // piso elevado: placas de 1 m, uma delas perfurada para o ar frio
    const d = junta(u, v, 2, 2) * 2, g = degrau(.008, .02, d), moldura = degrau(.03, .036, d), n = ruido(u, v, 110, 110, 8), m = fbm(u, v, 4, 12); let k = .8 + n * .12 + m * .1, h = g, r = .75 + m * .5;
    if (u >= .5 && v < .5) { const a = (u * 40) % 1 - .5, b = (v * 40) % 1 - .5, q = 1 - degrau(.26, .36, Math.hypot(a, b)); if (moldura > .5 && d > .09) { k *= 1 - q * .82; h -= q * .7; } }
    const x = (u * 2) % 1, y = (v * 2) % 1, pf = Math.min(Math.hypot(x - .06, y - .06), Math.hypot(x - .94, y - .06), Math.hypot(x - .06, y - .94), Math.hypot(x - .94, y - .94)); if (pf < .022) { k *= .55; h -= .35; r = .5; }
    k *= .4 + .6 * g; if (moldura < .5) { k *= .82; r *= .7; } o[0] = k * .97; o[1] = k; o[2] = k * 1.02; o[3] = r; o[4] = h; } },
  reboco: { esc: 1.6, f: .38, g(u, v, o) { const n = fbm(u, v, 10, 14), m = fbm(u, v, 3, 15), p = ruido(u, v, 90, 90, 3); o[0] = o[1] = o[2] = .88 + m * .1 + n * .03; o[3] = .95 + n * .15; o[4] = n * 1.6 + p * .35; } },
  canelado: { esc: 1, f: 5, g(u, v, o) { const x = (u * 5) % 1, h = degrau(.08, .2, x) * (1 - degrau(.58, .7, x)), m = fbm(u, v, 3, 18), e = ruido(u, v, 30, 3, 6); o[0] = o[1] = o[2] = .74 + h * .14 + m * .1 + e * .04; o[3] = .8 + m * .4; o[4] = h * 2.2; } },
  asfalto: { esc: 2, f: 2, g(u, v, o) { const n = ruido(u, v, 120, 120, 2), m = fbm(u, v, 5, 21), t = Math.abs(fbm(u, v, 4, 33) - .5) < .0028 ? .6 : 1, k = (.62 + n * .28 + m * .16) * t; o[0] = o[1] = k; o[2] = k * 1.03; o[3] = 1; o[4] = n * .8 + (t < 1 ? -.6 : 0); } },
  grama: { esc: 2.4, f: 3, g(u, v, o) { const n = ruido(u, v, 100, 60, 2), n2 = ruido(u, v, 48, 110, 3), m = fbm(u, v, 4, 24), k = .42 + n * .28 + n2 * .2 + m * .3; o[0] = k * (.92 + m * .22); o[1] = k; o[2] = k * .9; o[3] = 1.1; o[4] = n + n2; } },
  calcada: { esc: 1.5, f: 2.6, g(u, v, o) { const l = Math.floor(v * 3), d = junta(u + (l & 1) * .25, v, 2, 3) * 2, g = degrau(.006, .02, d), t = rnd2(Math.floor((u + (l & 1) * .25) * 2) % 2, l, 4), n = ruido(u, v, 90, 90, 5), m = fbm(u, v, 5, 28), k = (.68 + t * .16 + n * .08 + m * .12) * (.5 + .5 * g); o[0] = k; o[1] = k * .985; o[2] = k * .96; o[3] = .95 + m * .15; o[4] = g * 1.2 + n * .25; } },
  malha: { esc: .3, f: 3.4, g(u, v, o) { const l = Math.floor(v * 16), x = ((u * 14 + (l & 1) * .5) % 1) - .5, y = ((v * 16) % 1) - .5, q = 1 - degrau(.27, .37, Math.hypot(x, y)); o[0] = o[1] = o[2] = .95 - q * .8; o[3] = .9 + q * .5; o[4] = 1 - q; } },
  folha: { esc: .5, f: 4.5, g(u, v, o) { // folhinhas sobrepostas (celular)
    let d1 = 9, id = 0; const n = 12, x = u * n, y = v * n, xi = Math.floor(x), yi = Math.floor(y); for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const a = (xi + i + n) % n, b = (yi + j + n) % n, dx = xi + i + rnd2(a, b, 1) - x, dy = yi + j + rnd2(a, b, 2) - y, d = Math.hypot(dx * .8 + dy * .3, dy); if (d < d1) { d1 = d; id = rnd2(a, b, 3); } }
    const k = (.5 + id * .5) * (1.05 - d1 * .75); o[0] = k * (.85 + id * .3); o[1] = k; o[2] = k * .8; o[3] = .85 + d1 * .4; o[4] = 1 - d1; } },
  tapete: { esc: .8, f: 2.4, g(u, v, o) { const n = ruido(u, v, 120, 120, 7), m = fbm(u, v, 6, 31), k = .7 + n * .22 + m * .14; o[0] = o[1] = o[2] = k; o[3] = 1.15; o[4] = n; } },
  solar: { esc: .5, f: .8, g(u, v, o) { const d = junta(u, v, 3, 3) * 3, c = degrau(.02, .05, d), f = Math.abs((u * 3 % 1 * 8) % 1 - .5) < .05 ? 1 : 0, m = fbm(u, v, 3, 5), k = c ? .55 + m * .3 + f * .5 * c : 1.7; o[0] = k * (c > .5 ? .8 : 1); o[1] = k; o[2] = k; o[3] = c > .5 ? .8 : 1.6; o[4] = c * .4; } },
  // ---- daqui em diante o canal emissivo é usado como máscara
  srv: { esc: 1, f: 3, g(u, v, o) { // frente de servidor: alças, baias de disco, grade de ventilação e LEDs
    let k = .5 + ruido(u, v, 60, 60, 1) * .08, h = .6, r = .8, e = 0; const alca = u < .055 || u > .945, borda = Math.min(v, 1 - v);
    if (borda < .035) { k = .12; h = 0; } else if (alca) { k = .78; h = 1; if (dentro(u % .945, v, .012, .25, .03, .5)) { k = .16; h = .3; } }
    else if (dentro(u, v, .09, .12, .34, .74)) { const a = (u - .09) / .34 * 4, b = (v - .12) / .74 * 3, fa = a % 1, fb = b % 1; if (fa < .06 || fb < .1) { k = .1; h = .1; } else { k = .34 + rnd2(Math.floor(a), Math.floor(b), 6) * .08; h = .8; if (fa > .8 && fb > .35 && fb < .7) { k = .15; e = 1; } if (fa > .14 && fa < .6 && fb > .4 && fb < .62) { k = .6; h = 1; } } }
    else if (dentro(u, v, .46, .12, .36, .74)) { const x = ((u * 60 + (Math.floor(v * 16) & 1) * .5) % 1) - .5, y = ((v * 16) % 1) - .5; const q = Math.hypot(x, y) < .34; k = q ? .05 : .42; h = q ? 0 : .8; }
    else if (dentro(u, v, .845, .14, .08, .7)) { k = .14; h = .4; const b = (v - .14) / .7 * 4; if (b % 1 > .3 && b % 1 < .72 && u > .86 && u < .91) e = 1; }
    k *= .52; o[0] = k * .92; o[1] = k; o[2] = k * 1.16; o[3] = r; o[4] = h; o[5] = e; } },
  portas: { esc: 1, f: 3, g(u, v, o) { // switch: fileiras de portas com LED de enlace
    let k = .4, h = .7, e = 0; const b = v * 4, fb = b % 1, a = u * 12, fa = a % 1; if (fb < .07) { k = .08; h = 0; } else if (u < .04 || u > .96) { k = .7; h = 1; } else if (fb < .72 && fb > .24) { if (fa > .14 && fa < .86) { k = .07; h = .1; if (fb < .36 && fa > .3 && fa < .7) k = .5; } } else if (fb > .8 && fb < .92 && ((fa > .18 && fa < .4) || (fa > .6 && fa < .82))) { e = 1; k = .1; }
    k *= .55; o[0] = k * .94; o[1] = k; o[2] = k * 1.16; o[3] = .8; o[4] = h; o[5] = e; } },
  discos: { esc: 1, f: 3, g(u, v, o) { // gavetas de armazenamento
    let k = .3, h = .5, e = 0; const a = u * 8, b = v * 2, fa = a % 1, fb = b % 1; if (fa < .07 || fb < .05) { k = .06; h = 0; } else { k = .4 + rnd2(Math.floor(a), Math.floor(b), 9) * .1; h = .8; if (fb > .82) { if (fa > .35 && fa < .65 && fb > .86 && fb < .94) e = 1; k = .16; } else if (fa > .28 && fa < .78 && fb > .16 && fb < .72) { const q = (fb * 14) % 1 < .45; k = q ? .1 : .46; h = q ? .4 : .9; } }
    k *= .6; o[0] = k * .95; o[1] = k; o[2] = k * 1.14; o[3] = .75; o[4] = h; o[5] = e; } },
  torre: { esc: 1, f: 2, g(u, v, o) { // gabinete de computador: vidro escuro, três ventoinhas acesas
    let k = .07, h = .5, e = 0; for (const c of [.2, .5, .8]) { const d = Math.hypot((u - .5) * .58, v - c); if (d < .135) { const s = Math.abs(Math.sin(Math.atan2((u - .5) * .58, v - c) * 3.5 + d * 14)); k = .06 + s * .12; h = s * .6; } if (d > .115 && d < .137) e = 1; } if (Math.min(u, 1 - u) < .05 || Math.min(v, 1 - v) < .025) { k = .22; h = 1; e = 0; }
    o[0] = o[1] = o[2] = k; o[3] = .5; o[4] = h; o[5] = e; } },
  visor: { esc: 1, f: 1.4, g(u, v, o) { // pequeno painel com barras e indicadores
    let k = .05, h = .3, e = 0; if (Math.min(u, 1 - u) < .06 || Math.min(v, 1 - v) < .09) { k = .3; h = 1; } else { const b = Math.floor(u * 9); if (v > .2 && v < .22 + rnd2(b, 3, 5) * .42 && (u * 9) % 1 > .25 && u < .72 && u > .1) e = 1; if (v > .74 && v < .82 && u > .1 && u < .6) e = .8; if (u > .78 && u < .88 && (v * 4) % 1 > .35 && (v * 4) % 1 < .75) e = 1; }
    o[0] = o[1] = k; o[2] = k * 1.2; o[3] = .35; o[4] = h; o[5] = e; } },
  fachada: { esc: 9, f: 2, g(u, v, o) { // prédio vizinho: 6 janelas por 4 andares, algumas acesas
    const a = u * 6, b = v * 4, fa = a % 1, fb = b % 1, jan = fa > .2 && fa < .8 && fb > .24 && fb < .8, n = fbm(u, v, 6, 41), ac = rnd2(Math.floor(a), Math.floor(b), 13), c2 = rnd2(Math.floor(a), Math.floor(b), 17); let k = .7 + n * .2, h = 1, r = 1, e = 0;
    if (jan) { const bx = Math.min(fa - .2, .8 - fa), by = Math.min(fb - .24, .8 - fb); k = .1; h = 0; r = .25; if (bx < .03 || by < .03 || Math.abs(fa - .5) < .014) { k = .82; h = .7; r = .8; } else if (ac > .46) { const cortina = c2 > .5 && (fa < .34 || fa > .66); e = (.35 + ac * .55) * (cortina ? .45 + .2 * Math.sin(fa * 90) : 1) * (.62 + .5 * (fb - .24) / .56); } } else if (fb > .185 && fb < .24 && fa > .16 && fa < .84) { k = .95; h = 1.6; } else if (fb < .05) { k *= .72; h = 1.3; }
    o[0] = k; o[1] = k * .98; o[2] = k * .95; o[3] = r; o[4] = h; o[5] = e; } },
  tijolo: { esc: 9, f: 1.8, g(u, v, o) { // tijolo aparente, janelas altas de caixilho branco
    const a = u * 6, b = v * 4, fa = a % 1, fb = b % 1, L = Math.floor(v * 64), x = u * 36 + (L & 1) * .5, t = rnd2(Math.floor(x), L, 7), jt = (v * 64) % 1 < .2 || x % 1 < .1, ac = rnd2(Math.floor(a), Math.floor(b), 23); let k = jt ? .9 : .6 + t * .3, h = jt ? .4 : .9, r = 1, e = 0;
    if (fa > .27 && fa < .73 && fb > .2 && fb < .84) { const bx = Math.min(fa - .27, .73 - fa), by = Math.min(fb - .2, .84 - fb); k = .12; h = 0; r = .25; if (bx < .035 || by < .035 || Math.abs(fa - .5) < .012 || Math.abs(fb - .52) < .012) { k = 1.5; h = .8; r = .7; } else if (ac > .5) e = .4 + ac * .5; } else if (fa > .22 && fa < .78 && (fb > .14 && fb < .2 || fb > .84 && fb < .92)) { k = 1.3; h = 1.5; }
    o[0] = k; o[1] = k * .97; o[2] = k * .94; o[3] = r; o[4] = h; o[5] = e; } },
  tabua: { esc: 9, f: 1.8, g(u, v, o) { // tábuas pintadas, janelas quadradas com moldura clara
    const a = u * 6, b = v * 4, fa = a % 1, fb = b % 1, y = (v * 44) % 1, n = ruido(u, v, 6, 60, 3), ac = rnd2(Math.floor(a), Math.floor(b), 31); let k = .74 + n * .16 - (y < .16 ? .26 : 0), h = y < .16 ? .3 : .6 + y * .4, r = 1, e = 0; const w = Math.floor(a) % 2 === 0;
    if (w && fa > .16 && fa < .84 && fb > .28 && fb < .78) { const bx = Math.min(fa - .16, .84 - fa), by = Math.min(fb - .28, .78 - fb); k = .12; h = 0; r = .25; if (bx < .075 || by < .05 || Math.abs(fa - .5) < .018 || Math.abs(fb - .53) < .012) { k = 1.9; h = 1.3; r = .8; } else if (ac > .36) e = .5 + ac * .5; }
    o[0] = k; o[1] = k; o[2] = k * .98; o[3] = r; o[4] = h; o[5] = e; } },
  vidraca: { esc: 9, f: 1.2, g(u, v, o) { // torre de vidro
    const a = u * 12, b = v * 8, fa = a % 1, fb = b % 1, t = rnd2(Math.floor(a), Math.floor(b), 51), g = ruido(u, v, 3, 2, 8); let k = .3 + t * .12 + g * .3, h = .2, r = .22, e = t > .66 && fb > .3 ? .25 + (t - .66) * 1.5 : 0; if (fa < .06 || fb < .08) { k = .9; h = 1; r = .6; e = 0; } else if (fb < .28) { k *= .6; e = 0; }
    o[0] = k * .92; o[1] = k; o[2] = k * 1.08; o[3] = r; o[4] = h; o[5] = e; } },
  arcos: { esc: 9, f: 2, g(u, v, o) { // reboco com janelas em arco
    const a = u * 5, b = v * 4, fa = a % 1, fb = b % 1, n = fbm(u, v, 6, 61), dx = Math.abs(fa - .5) * 1.8, dy = (fb - .58) * 2.25, d = fb > .58 ? Math.hypot(dx, dy) : dx, ac = rnd2(Math.floor(a), Math.floor(b), 71); let k = .74 + n * .2, h = 1, r = 1, e = 0;
    if (fb > .18 && d < .36) { k = .11; h = 0; r = .3; if (dx < .02 || Math.abs(fb - .58) < .012 || d > .32) { k = .5; h = .5; } else if (ac > .42) e = .4 + ac * .55; } else if (fb > .12 && d < .46) { k = 1.12; h = 1.5; } else if (fb < .05) { k *= .78; h = 1.4; }
    o[0] = k; o[1] = k * .98; o[2] = k * .94; o[3] = r; o[4] = h; o[5] = e; } },
  telha: { esc: 1.6, f: 4, g(u, v, o) { const a = (u * 8) % 1, b = (v * 5) % 1, t = rnd2(Math.floor(u * 8), Math.floor(v * 5), 81), s = Math.sin(a * Math.PI); const k = .52 + s * .3 + t * .2 - (b < .12 ? .25 : 0); o[0] = k; o[1] = k * .97; o[2] = k * .95; o[3] = 1; o[4] = s * .8 + (1 - b) * .6; } },
};
Object.assign(DEF,URBAN_SURFACES,NPC_SURFACES,FURNITURE_SURFACES,ENVIRONMENT_SURFACES,VEHICLE_SURFACES,REMODEL_SURFACES);
export const NOMES = Object.keys(DEF), CAMADA = Object.fromEntries(NOMES.map((n, i) => [n, i])), ESCALA = NOMES.map(n => DEF[n].esc), EMISSIVA = CAMADA.srv;

export function criarTexturas(tam = 256, aniso = 4) {
  const L = NOMES.length, N = tam * tam, alb = new Uint8Array(N * 4 * L), nor = new Uint8Array(N * 4 * L), alt = new Float32Array(N), o = [0, 0, 0, 1, 0, 0];
  NOMES.forEach((nome, c) => {
    const D = DEF[nome], base = c * N * 4;
    for (let y = 0, i = 0; y < tam; y++) for (let x = 0; x < tam; x++, i++) { o[5] = 0; D.g((x + .5) / tam, (y + .5) / tam, o); const k = base + i * 4; alb[k] = limita(o[0]) * 255; alb[k + 1] = limita(o[1]) * 255; alb[k + 2] = limita(o[2]) * 255; alb[k + 3] = limita(o[3] / 1.6) * 255; nor[k + 2] = limita(o[5]) * 255; nor[k + 3] = 255; alt[i] = o[4]; }
    const f = D.f * tam / 256; for (let y = 0, i = 0; y < tam; y++) for (let x = 0; x < tam; x++, i++) { const dx = (alt[y * tam + (x + tam - 1) % tam] - alt[y * tam + (x + 1) % tam]) * f * .5, dy = (alt[((y + tam - 1) % tam) * tam + x] - alt[((y + 1) % tam) * tam + x]) * f * .5, q = 127 / Math.sqrt(dx * dx + dy * dy + 1), k = base + i * 4; nor[k] = 127.5 + dx * q; nor[k + 1] = 127.5 + dy * q; }
  });
  const mk = (d, srgb) => { const t = new THREE.DataArrayTexture(d, tam, tam, L); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = aniso; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
  return { alb: mk(alb, true), nor: mk(nor, false) };
}

// ---------- conteúdo das telas (monitores, painel do NOC, tablets)
export const TELAS = { codigo: 0, terminal: 1, graficos: 2, rede: 3, design: 4, mapa: 5, perda: 6, texto: 7 };
export function criarTelas() {
  const w = 256, h = 160, n = 8, dados = new Uint8Array(w * h * 4 * n), c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true });
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, pal = ['#7ec8e3', '#f2b35d', '#a99bf5', '#59d39a', '#ff9ec7', '#e8edf6'];
  const janela = (cor, tit) => { x.fillStyle = cor; x.fillRect(0, 0, w, h); if (tit) { x.fillStyle = 'rgba(255,255,255,.09)'; x.fillRect(0, 0, w, 12); ['#ff6b6b', '#f2c45d', '#59d39a'].forEach((k, i) => { x.fillStyle = k; x.beginPath(); x.arc(8 + i * 9, 6, 2.6, 0, 7); x.fill(); }); } };
  const linha = (pts, cor, fundo) => { x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.strokeStyle = cor; x.lineWidth = 2; x.stroke(); if (fundo) { x.lineTo(pts.at(-1)[0], fundo); x.lineTo(pts[0][0], fundo); x.globalAlpha = .18; x.fillStyle = cor; x.fill(); x.globalAlpha = 1; } };
  const D = [
    () => { janela('#0e1628'); for (let y = 0; y < 20; y++) { let a = 24 + [0, 10, 20, 20, 10][Math.floor(r() * 5)]; x.fillStyle = '#3a4a68'; x.fillRect(8, y * 8 + 2, 8, 3); if (r() < .12) continue; for (let k = 0; k < 2 + r() * 5; k++) { const l = 8 + r() * 34; if (a + l > w - 10) break; x.fillStyle = pal[Math.floor(r() * 6)]; x.fillRect(a, y * 8 + 2, l, 3.4); a += l + 5; } } },
    () => { janela('#05100c'); for (let y = 0; y < 20; y++) { x.fillStyle = r() < .15 ? '#f2b35d' : '#4fe0a0'; x.globalAlpha = .55 + r() * .45; x.fillRect(8, y * 8 + 2, 20 + r() * 190, 3); } x.globalAlpha = 1; },
    () => { janela('#0f1a30', 1); for (let i = 0; i < 3; i++) { x.fillStyle = '#18284a'; x.fillRect(8 + i * 82, 18, 76, 30); x.fillStyle = pal[i]; x.fillRect(14 + i * 82, 26, 34, 8); x.fillStyle = '#5a6c90'; x.fillRect(14 + i * 82, 38, 50, 3); } x.fillStyle = '#14223e'; x.fillRect(8, 54, 150, 98); x.fillRect(164, 54, 84, 98); for (let i = 0; i < 11; i++) { const q = 14 + r() * 66; x.fillStyle = pal[i % 2]; x.fillRect(16 + i * 12.6, 146 - q, 8, q); } x.lineWidth = 11; let a = -1.6; [.45, .3, .25].forEach((p, i) => { x.strokeStyle = pal[i + 1]; x.beginPath(); x.arc(206, 103, 25, a, a += p * 6.28); x.stroke(); }); },
    () => { janela('#0a1222'); const p = Array.from({ length: 16 }, (_, i) => [30 + (i % 4) * 64 + r() * 16, 22 + Math.floor(i / 4) * 38 + r() * 10]); x.strokeStyle = '#2f5f92'; x.lineWidth = 1.2; for (const a of p) for (const b of p) if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 80) { x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.stroke(); } p.forEach((a, i) => { x.fillStyle = i === 6 ? '#ff6b6b' : i % 5 ? '#59d39a' : '#f2b35d'; x.beginPath(); x.arc(a[0], a[1], 5, 0, 7); x.fill(); }); },
    () => { janela('#e6e9f0', 1); x.fillStyle = '#c9cfdb'; x.fillRect(0, 12, 34, 148); x.fillStyle = '#fff'; x.fillRect(48, 24, 194, 124); const g = x.createLinearGradient(56, 32, 220, 110); g.addColorStop(0, '#a99bf5'); g.addColorStop(1, '#ff9ec7'); x.fillStyle = g; x.fillRect(56, 32, 178, 62); x.fillStyle = '#f2b35d'; x.beginPath(); x.arc(196, 62, 19, 0, 7); x.fill(); for (let i = 0; i < 3; i++) { x.fillStyle = pal[i]; x.fillRect(56 + i * 62, 102, 54, 38); } for (let i = 0; i < 6; i++) { x.fillStyle = '#8892a6'; x.fillRect(11, 22 + i * 18, 12, 10); } },
    () => { janela('#081426'); for (let i = 0; i < 1100; i++) { const a = r() * w, b = r() * h, q = Math.sin(a * .042 + 1) + Math.cos(b * .07 + a * .02); if (q > .2) { x.fillStyle = '#2d6aa0'; x.fillRect(a, b, 2.4, 2.4); } } for (let i = 0; i < 7; i++) { const a = 25 + r() * 206, b = 25 + r() * 110; x.strokeStyle = x.fillStyle = i % 3 ? '#59d39a' : '#f2b35d'; x.beginPath(); x.arc(a, b, 3.4, 0, 7); x.fill(); x.lineWidth = 1.2; x.beginPath(); x.arc(a, b, 9, 0, 7); x.stroke(); } },
    () => { janela('#0d1526', 1); x.strokeStyle = '#1e2d4c'; x.lineWidth = 1; for (let i = 1; i < 7; i++) { x.beginPath(); x.moveTo(20, 12 + i * 21); x.lineTo(248, 12 + i * 21); x.stroke(); } const P = f => Array.from({ length: 58 }, (_, i) => [20 + i * 4, 28 + 112 * (1 - Math.exp(-i / f)) + (r() - .5) * 7]); linha(P(11), '#f2b35d', 150); linha(P(17).map(([a, b]) => [a, b - 10]), '#7ec8e3'); },
    () => { janela('#f1f3f7', 1); x.fillStyle = '#2b3650'; x.fillRect(22, 24, 110, 7); for (let i = 0; i < 13; i++) { x.fillStyle = i % 5 === 4 ? '#7ea3d8' : '#a9b2c4'; x.fillRect(22, 40 + i * 9, 120 + r() * 90, 3); } },
  ];
  D.forEach((f, i) => { x.globalAlpha = 1; f(); const im = x.getImageData(0, 0, w, h).data; for (let y = 0; y < h; y++) dados.set(im.subarray(y * w * 4, (y + 1) * w * 4), (i * h + (h - 1 - y)) * w * 4); });
  const t = new THREE.DataArrayTexture(dados, w, h, n); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
/** Mancha redonda suave, para vapor, halos e sombras de contato */
export function mancha(exp = 1) { const n = 64, d = new Uint8Array(n * n * 4); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const q = Math.hypot(x - 31.5, y - 31.5) / 32, a = Math.pow(suave(limita(1 - q)), exp), k = (y * n + x) * 4; d[k] = d[k + 1] = d[k + 2] = 255; d[k + 3] = a * 255; } const t = new THREE.DataTexture(d, n, n); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; }
