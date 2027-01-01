// Folhagem: cartões com textura recortada, dispostos em volta de um volume. As normais apontam para fora do
// volume, e não do cartão, então a copa recebe luz como uma massa macia. O vento é aplicado no shader.
import * as THREE from 'three';

// células do atlas (4 × 2)
export const CEL = { folhas: 0, pinho: 1, fronde: 2, capim: 3, miudas: 4, flores: 5, cerca: 6, tropical: 7 };
const T = 256;
/** Desenha o atlas em tons quase neutros: a cor de cada planta vem dos vértices */
export function atlasFolhas() {
  const c = document.createElement('canvas'); c.width = T * 4; c.height = T * 2; const x = c.getContext('2d', { willReadFrequently: true }); let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const tom = (k, q = .93) => `rgb(${k * 250 | 0},${k * 255 | 0},${k * 255 * q * .9 | 0})`;
  const folha = (px, py, a, comp, larg, k) => { x.save(); x.translate(px, py); x.rotate(a); x.fillStyle = tom(k); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(comp * .4, -larg, comp, 0); x.quadraticCurveTo(comp * .4, larg, 0, 0); x.fill(); x.fillStyle = `rgba(255,255,230,.16)`; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(comp * .4, -larg, comp, 0); x.lineTo(0, 0); x.fill(); x.strokeStyle = 'rgba(20,30,10,.22)'; x.lineWidth = 1; x.beginPath(); x.moveTo(0, 0); x.lineTo(comp * .92, 0); x.stroke(); x.restore(); };
  const cel = (i, f) => { x.save(); x.beginPath(); x.rect((i % 4) * T, (i >> 2) * T, T, T); x.clip(); x.translate((i % 4) * T, (i >> 2) * T); f(); x.restore(); };
  const tufo = (n, comp, larg, raio) => { for (let i = 0; i < n; i++) { const q = 1 - i / n, a = r() * 6.283, d = Math.sqrt(r()) * raio * (.35 + q * .65); folha(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, a + (r() - .5) * 1.5, comp * (.75 + r() * .5), larg * (.8 + r() * .4), .5 + (1 - q) * .38 + r() * .12); } };
  cel(0, () => tufo(64, 44, 13, 84)); cel(4, () => tufo(190, 17, 5.5, 104)); cel(6, () => tufo(210, 25, 8.5, 106));
  cel(1, () => { x.strokeStyle = 'rgb(120,95,70)'; x.lineWidth = 5; x.beginPath(); x.moveTo(128, 256); x.lineTo(128, 26); x.stroke(); for (let i = 0; i < 46; i++) { const y = 250 - i * 5, l = (1 - i / 50) * 92 + 16; for (const q of [-1, 1]) for (let j = 0; j < 4; j++) { x.strokeStyle = tom(.5 + r() * .45, .95); x.lineWidth = 2.6; const a = q * (.95 + r() * .35), e = l * (.55 + r() * .5); x.beginPath(); x.moveTo(128, y); x.quadraticCurveTo(128 + Math.sin(a) * e * .6, y - Math.cos(a) * e * .35, 128 + Math.sin(a) * e, y - Math.cos(a) * e * .9); x.stroke(); } } });
  cel(2, () => { x.strokeStyle = 'rgb(205,205,130)'; x.lineWidth = 5; x.beginPath(); x.moveTo(128, 256); x.lineTo(128, 6); x.stroke(); for (let i = 0; i < 40; i++) { const y = 250 - i * 6.1, u = i / 40, l = 118 * Math.sin(Math.PI * (.16 + u * .8)); for (const q of [-1, 1]) folha(128, y, q > 0 ? -.62 - r() * .12 : Math.PI + .62 + r() * .12, l, 6.5, .55 + r() * .4); } });
  const laminas = (n, k0) => { for (let i = 0; i < n; i++) { const b = 128 + (r() - .5) * 120, h = 90 + r() * 150, v = (b - 128) * .7 + (r() - .5) * 70, k = k0 + r() * .45, w = 3.4 + r() * 3; x.fillStyle = tom(k); x.beginPath(); x.moveTo(b - w, 256); x.quadraticCurveTo(b - w + v * .2, 256 - h * .6, b + v, 256 - h); x.quadraticCurveTo(b + w + v * .25, 256 - h * .55, b + w, 256); x.fill(); } };
  cel(3, () => laminas(44, .45)); cel(5, () => { laminas(26, .4); const pal = ['#fff4d6', '#ffd257', '#ff9db4', '#c9a6ff', '#ffffff', '#ff8a5c']; for (let i = 0; i < 15; i++) { const px = 34 + r() * 188, py = 26 + r() * 120, q = 9 + r() * 7; x.fillStyle = pal[i % 6]; for (let j = 0; j < 6; j++) { x.beginPath(); x.ellipse(px + Math.cos(j * 1.047) * q * .75, py + Math.sin(j * 1.047) * q * .75, q * .62, q * .5, j * 1.047, 0, 7); x.fill(); } x.fillStyle = '#e0a020'; x.beginPath(); x.arc(px, py, q * .38, 0, 7); x.fill(); } });
  cel(7, () => { for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * .36, l = 170 - Math.abs(i - 4) * 14; folha(128, 250, a, l, 27, .5 + (i % 3) * .17); } });
  const im = x.getImageData(0, 0, T * 4, T * 2), D = new Uint8Array(im.data); for (let i = 0; i < D.length; i += 4) if (D[i + 3] < 12) { D[i] = 165; D[i + 1] = 170; D[i + 2] = 140; } // cor de fundo evita halos nos mipmaps
  const F = new Uint8Array(D.length), l = T * 16; for (let y = 0; y < T * 2; y++) F.set(D.subarray(y * l, (y + 1) * l), (T * 2 - 1 - y) * l);
  const t = new THREE.DataTexture(F, T * 4, T * 2); t.colorSpace = THREE.SRGBColorSpace; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 2; t.needsUpdate = true; return t;
}

const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), N = new THREE.Vector3();
/** Quadrilátero de folha. p centro, d direita, c cima (já com meia-largura/altura); centro da copa em o; vento 0..1 */
function cartao(k, cel, p, d, c, o, cor, br, vento, raizFixa) {
  const F = k.buf.fl, u0 = (cel % 4) / 4 + .004, v0 = cel < 4 ? .504 : .004, w = .242, h = .492, id = []; k.L.copy(k.M); k.NM.getNormalMatrix(k.L);
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { A.copy(p).addScaledVector(d, a).addScaledVector(c, b); if (o) N.copy(A).sub(o).normalize(); else N.set(d.x * a * .4, 1, d.z * a * .4).normalize(); id.push(k._v(F, { c: cor, k: br, m: raizFixa && b < 0 ? 0 : vento, r: 1, t: 0 }, A.x, A.y, A.z, N.x, N.y, N.z, u0 + (a + 1) / 2 * w, v0 + (b + 1) / 2 * h)); }
  F.i.push(id[0], id[1], id[2], id[0], id[2], id[3]);
}
/** Copa: elipsoide coberto de cartões, com um miolo escuro que fecha os vãos */
export function copa(k, d, x, y, z, rx, ry, rz, n, tam, cor, o = {}) {
  const O = new THREE.Vector3(x, y - ry * .35, z), cel = o.cel ?? CEL.folhas, v = o.vento ?? 1, q0 = d.r() * 6; if (o.miolo !== 0) k.esf(1, { c: cor, k: .5, r: 1, l: 'folha' }, x, y, z, { sx: rx * .7, sy: ry * .7, sz: rz * .7, seg: 8, pil: 6 });
  for (let i = 0; i < n; i++) {
    const t = (i + .5) / n, Y = 1 - 2 * t * (o.corte ?? .9), R = Math.sqrt(Math.max(0, 1 - Y * Y)), a = i * 2.39996 + q0, e = .78 + d.r() * .22; C.set(Math.cos(a) * R, Y, Math.sin(a) * R); const p = new THREE.Vector3(x + C.x * rx * e, y + C.y * ry * e, z + C.z * rz * e);
    A.set(d.r() - .5, d.r() - .5, d.r() - .5).multiplyScalar(1.1).add(C).normalize(); B.set(d.r() - .5, d.r() - .5, d.r() - .5).cross(A).normalize(); const D = B.clone(), U = new THREE.Vector3().crossVectors(A, D), s = tam * (.8 + d.r() * .45) / 2; D.multiplyScalar(s); U.multiplyScalar(s);
    cartao(k, cel, p, D, U, O, cor, (.62 + (Y * .5 + .5) * .5 + d.r() * .2) * (o.k || 1), v * (.35 + .65 * (Y * .5 + .5)));
  }
}
const galhos = (k, m, h, n, r, ab) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + .4; k.cil(.018, .04, r, m, Math.cos(a) * r * .32, h - .1, Math.sin(a) * r * .32, 5, { rx: Math.sin(a) * ab, rz: -Math.cos(a) * ab, b: 0 }); } };
/** Tira curva de cartões: folhas de palmeira e samambaias */
function fronde(k, d, x, y, z, ang, comp, larg, inc, queda, cor, n = 4, cel = CEL.fronde) {
  const F = k.buf.fl, dx = Math.cos(ang), dz = Math.sin(ang), u0 = (cel % 4) / 4 + .004, v0 = cel < 4 ? .504 : .004; let px = 0, py = 0, a = inc, ant = null; k.L.copy(k.M); k.NM.getNormalMatrix(k.L); const br = .75 + d.r() * .4;
  for (let i = 0; i <= n; i++) { const t = i / n, w = larg / 2, id = [-1, 1].map(s => k._v(F, { c: cor, k: br * (.72 + t * .4), m: t * t * 1.5, r: 1, t: 0 }, x + dx * px - dz * s * w, y + py - Math.abs(s) * w * .18, z + dz * px + dx * s * w, dx * .35 - dz * s * .5, .85, dz * .35 + dx * s * .5, u0 + (s + 1) / 2 * .242, v0 + t * .492)); if (ant) F.i.push(ant[0], ant[1], id[1], ant[0], id[1], id[0]); ant = id; px += Math.cos(a) * comp / n; py += Math.sin(a) * comp / n; a -= queda / n; }
}
export function arvore(k, d, tipo, x, z, B0, tam = 1) {
  const cor = B0.folha, tr = { c: 0x6f5340, r: 1, l: 'madeira', gira: 1 }, neve = 0xf2f6fb;
  k.em(x, -.1, z, d.r() * 6, 0, 0, k => {
    if (tipo === 'copa' || tipo === 'flor') { // copa larga em massas sobrepostas; "flor" usa a cor da florada da região
      const h = 1.25 + d.r() * .5, c = tipo === 'flor' ? B0.flor : cor, n = 4 + (d.r() * 2 | 0); k.loft([[0, .17, .17], [.12, .12, .12], [h * .6, .085, .085, .03], [h + .3, .06, .06, -.02]], tr, 0, 0, 0, 8); galhos(k, tr, h, 4, .75, .75);
      copa(k, d, 0, h + .95, 0, .72, .58, .72, 26, .66, c); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + d.r() * .5, q = .5 + d.r() * .2; copa(k, d, Math.cos(a) * q, h + .38 + d.r() * .32, Math.sin(a) * q, .5 + d.r() * .12, .4, .5 + d.r() * .12, 15, .58, c, { k: .86 + d.r() * .2, miolo: i % 2 ? 0 : 1 }); }
    } else if (tipo === 'pinho') {
      const h = 2.9 + d.r() * 1.5, cam = 8; k.cil(.03, .12, h, tr, 0, 0, 0, 7); k.cil(.02, .46, h * .84, { c: cor, k: .3, r: 1, l: 'folha' }, 0, .55, 0, 8, { b: 0 });
      for (let i = 0; i < cam; i++) { const t = i / cam, R = (1 - t) * .98 + .1, y = .55 + t * h * .86, n = Math.max(5, Math.round(10 * (1 - t) + 3)); for (let j = 0; j < n; j++) { const a = j / n * 6.283 + i * 1.3 + d.r() * .25, ca = Math.cos(a), sa = Math.sin(a), q = .3 + d.r() * .16, l = R * (.88 + d.r() * .24) / 2, O = new THREE.Vector3(0, y - .35, 0), p = new THREE.Vector3(ca * l, y - q * l, sa * l), D = new THREE.Vector3(-sa, .06, ca).multiplyScalar(R * .36 + .05), U = new THREE.Vector3(ca, -q, sa).multiplyScalar(l * 1.12); cartao(k, CEL.pinho, p, D, U, O, cor, .62 + t * .3 + d.r() * .25, .5, true); if (B0.neve && d.r() > .3) cartao(k, CEL.pinho, p.clone().setY(p.y + .035), D.clone().multiplyScalar(.82), U.clone().multiplyScalar(.9), O, neve, .95, .5, true); } }
    } else if (tipo === 'palma') {
      const h = 2.6 + d.r() * 1.3, cv = .3 + d.r() * .4, P = t => [cv * t * t, h * t]; for (let i = 0; i < 9; i++) { const [a, b] = P(i / 9), [c, e] = P((i + 1) / 9); k.cil(.058 - i * .002, .082 - i * .003, e - b + .02, tr, (a + c) / 2, b, 0, 8, { rz: -Math.atan2(c - a, e - b), b: 0 }); }
      const n = 15; for (let i = 0; i < n; i++) fronde(k, d, cv, h - .02, 0, i * 2.4 + d.r() * .3, 1.35 + d.r() * .35, .52, i < 5 ? 1.15 : .62 - (i % 3) * .2, 1.7 + d.r() * .5, cor, 5); for (let i = 0; i < 4; i++) k.esf(.07, { c: 0x8a5a2b, r: .6 }, cv + Math.cos(i * 1.57) * .1, h - .1, Math.sin(i * 1.57) * .1, { seg: 7 });
    } else if (tipo === 'acacia') {
      const h = 2 + d.r() * .5; k.loft([[0, .15, .15], [h * .45, .09, .09, .12], [h * .8, .07, .07, .02]], tr, 0, 0, 0, 7); galhos(k, tr, h * .82, 5, 1.15, 1); for (let i = 0; i < 6; i++) { const a = i * 1.257, q = i ? .82 : 0; copa(k, d, Math.cos(a) * q, h + .16 + (i % 2) * .15, Math.sin(a) * q, .66, .2, .66, 17, .62, cor, { cel: CEL.miudas, corte: .72 }); }
    } else for (let i = 0; i < 4; i++) k.esf(.24 + d.r() * .3, { c: B0.chao, k: .62 + d.r() * .2, r: 1, l: 'reboco' }, i * .42 - .6, .06, d.r() * .5, { sy: .62, seg: 9, ruido: .2 });
  }, tam);
  return tipo === 'pedra' ? [.5, .4] : tipo === 'pinho' ? [.75 * tam, 2.4 * tam] : tipo === 'palma' ? [.9 * tam, 3 * tam] : tipo === 'acacia' ? [1.3 * tam, 2.2 * tam] : [1.05 * tam, 2.1 * tam];
}
export function moita(k, d, x, y, z, r, cor, o = {}) { copa(k, d, x, y + r * .62, z, r * (o.lx || 1), r * .78, r, o.n || 15, r * 1.25, cor, { cel: CEL.cerca, vento: .35, corte: .78, ...o }); if (o.neve) k.esf(r * .8, { c: 0xf4f8fc, r: .8 }, x, y + r * .95, z, { sy: .35, sx: o.lx || 1, seg: 9, ruido: .1 }); }
/** Tufo: dois cartões cruzados presos ao chão */
export function tufo(k, d, cel, x, y, z, h, w, cor, br = 1) { const a = d.r() * 3.14, k0 = br * (.72 + d.r() * .4); for (const q of [0, 1.45]) cartao(k, cel, new THREE.Vector3(x, y + h / 2, z), new THREE.Vector3(Math.cos(a + q), 0, Math.sin(a + q)).multiplyScalar(w / 2), new THREE.Vector3(0, h / 2, 0), null, cor, k0, .8, true); }
