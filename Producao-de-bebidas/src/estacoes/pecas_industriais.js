// Peças de catálogo industrial usadas para detalhar máquinas: instrumentos, válvulas sanitárias, motores, ferragens e sinalização.
// Todas são paradas e sem estado; compactarModelo() junta cada conjunto em poucas malhas.
import * as T from '../../vendor/three.module.js';
import { refinarGeometria } from '../render/refino.js';
import { geometriaLeve } from '../render/temas.js';
import { materialMaquina, tampoAbaulado, tuboDobrado } from './acabamento_maquinas.js';

const TAU = Math.PI * 2, H = Math.PI / 2;
let mats = null;
/** Materiais compartilhados pelas peças. Nunca são animados. */
export const M = () => mats ??= {
  inox: materialMaquina(0xd8e0e3), polido: materialMaquina(0xf0f4f5), fosco: materialMaquina(0xaab6ba), escuro: materialMaquina(0x6a777d), latao: materialMaquina(0xc79d58),
  grafite: materialMaquina(0x2a353d, 'pintado'), preto: materialMaquina(0x15191c, 'pintado'), borracha: materialMaquina(0x1b1f22, 'borracha'), branco: materialMaquina(0xf2f4f3, 'opaco'),
  vermelho: materialMaquina(0xb8322a, 'pintado'), amarelo: materialMaquina(0xe2aa2a, 'pintado'), verde: materialMaquina(0x2b8160, 'pintado'), azul: materialMaquina(0x2b6590, 'pintado'),
  silicone: materialMaquina(0xe4ebec, 'fosco'), vidro: materialMaquina(0xd3ebef, 'vidro'),
  luzVerde: materialMaquina(0x4fd08d, 'luz'), luzAmbar: materialMaquina(0xf0b045, 'luz'), luzVermelha: materialMaquina(0xe05140, 'luz'), luzMorna: materialMaquina(0xffe2b0, 'luz', { emissiveIntensity: .9 }),
};

const G = (nome) => { const g = new T.Group(); g.name = nome; return g; };
/** Papel de cada material nos temas do laboratório (ilustrado, blueprint, lousa). */
const PAPEL = {
  inox: 'inox', polido: 'inox', fosco: 'aluminio', escuro: 'inoxEscuro', latao: 'latao', grafite: 'plasticoEscuro', preto: 'plasticoEscuro', borracha: 'borracha', branco: 'plastico', vermelho: 'plasticoVermelho',
  amarelo: 'plasticoAmarelo', verde: 'pinturaVerde', azul: 'pintura', silicone: 'teflon', vidro: 'vidro', luzVerde: 'led', luzAmbar: 'led', luzVermelha: 'led', luzMorna: 'led',
};
const vestir = (o, mat) => { if (typeof mat === 'string') o.userData.papel = PAPEL[mat]; return o; };
const m = (g, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const o = vestir(new T.Mesh(geo, typeof mat === 'string' ? M()[mat] : mat), mat); o.name = g.name; o.position.set(x, y, z); o.rotation.set(rx, ry, rz); g.add(o); return o; };
const cx = (w, h, d) => refinarGeometria(new T.BoxGeometry(w, h, d), 'inox');
const ci = (r, h, n = 20, rb = r) => refinarGeometria(new T.CylinderGeometry(r, rb, h, n), 'inox');
/** Sólido de revolução em torno de y; perfil em múltiplos de `e`. */
export const torno = (perfil, e = 1, n = 28) => new T.LatheGeometry(perfil.map(([r, y]) => new T.Vector2(r * e, y * e)), geometriaLeve() ? Math.max(8, Math.round(n * .6)) : n);

// ---------------- telas gravadas ----------------
const telas = new Map();
function tela(k, w, h, pintar) {
  if (telas.has(k)) return telas.get(k);
  let t = null;
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d');
    if (x) { pintar(x, w, h); t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; }
  }
  const mat = new T.MeshStandardMaterial({ color: t ? 0xffffff : 0xdfe5e4, map: t, transparent: true, roughness: .5, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  telas.set(k, mat);
  return mat;
}
const mostrador = (sub) => tela(`mostrador ${sub}`, 256, 256, (x) => {
  x.fillStyle = '#f5f4ee'; x.beginPath(); x.arc(128, 128, 127, 0, TAU); x.fill();
  const a0 = Math.PI * .75, passo = Math.PI * 1.5 / 40;
  x.lineWidth = 10; x.strokeStyle = '#3d9a70'; x.beginPath(); x.arc(128, 128, 88, a0 + passo * 14, a0 + passo * 27); x.stroke();
  x.strokeStyle = '#c8452f'; x.beginPath(); x.arc(128, 128, 88, a0 + passo * 33, a0 + passo * 40); x.stroke();
  x.strokeStyle = x.fillStyle = '#1b2226'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '600 21px sans-serif';
  for (let i = 0; i <= 40; i++) {
    const a = a0 + i * passo, g = i % 5 === 0, r = g ? 96 : 106; x.lineWidth = g ? 5 : 2;
    x.beginPath(); x.moveTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); x.lineTo(128 + Math.cos(a) * 116, 128 + Math.sin(a) * 116); x.stroke();
    if (i % 10 === 0) x.fillText(String(i / 10 * 2), 128 + Math.cos(a) * 68, 128 + Math.sin(a) * 68);
  }
  x.font = '600 24px sans-serif'; x.fillText(sub, 128, 180);
});

/** Manômetro de caixa inox com vidro e niple. Olha para +z; o centro do mostrador é a origem. */
export function manometro(r = .04, { sub = 'bar', valor = .42, haste = r * .9 } = {}) {
  const g = G('Manômetro'), k = m(g, torno([[0, -.42], [.8, -.42], [.94, -.34], [.98, .1], [1.08, .13], [1.1, .24], [1.02, .32], [.93, .26], [.92, .1]], r, 36), 'polido', 0, 0, 0, H);
  k.name = 'Caixa do manômetro';
  m(g, new T.CircleGeometry(r * .93, 36), mostrador(sub), 0, 0, r * .11);
  const a = Math.PI * 1.25 - valor * Math.PI * 1.5;
  m(g, cx(r * .78, r * .05, r * .02), 'preto', Math.cos(a) * r * .24, Math.sin(a) * r * .24, r * .17, 0, 0, a);
  m(g, ci(r * .1, r * .07, 14), 'latao', 0, 0, r * .19, H);
  m(g, new T.CircleGeometry(r * .94, 32), 'vidro', 0, 0, r * .25).renderOrder = 3;
  m(g, ci(r * .2, haste, 14), 'latao', 0, -r - haste / 2, -r * .12);
  m(g, new T.CylinderGeometry(r * .34, r * .34, r * .3, 6), 'latao', 0, -r * 1.12, -r * .12);
  return g;
}

/** União sanitária tri-clamp no eixo y, com borboleta de aperto virada para +x. */
export function triclamp(r = .022) {
  const g = G('Abraçadeira sanitária');
  m(g, torno([[1, -.8], [1.04, -.34], [1.5, -.2], [1.5, .2], [1.04, .34], [1, .8]], r, 26), 'polido');
  m(g, torno([[1.4, -.3], [1.72, -.27], [1.8, 0], [1.72, .27], [1.4, .3]], r, 26), 'fosco');
  m(g, cx(r * .62, r * .5, r * .5), 'fosco', r * 2.02, 0, 0);
  m(g, ci(r * .12, r * 1.05, 8), 'polido', r * 2.1, 0, r * .3, H);
  m(g, cx(r * .22, r * .95, r * .16), 'latao', r * 2.1, 0, r * .84);
  return g;
}

/** Válvula de diafragma farmacêutica. Fluxo em x, volante para +y. */
export function valvulaDiafragma(r = .022, cor = 'azul') {
  const g = G('Válvula de diafragma');
  m(g, ci(r, r * 5.4, 22), 'polido', 0, 0, 0, 0, 0, H);
  for (const s of [-1, 1]) m(g, torno([[1, -.3], [1.5, -.2], [1.62, 0], [1.5, .2], [1, .3]], r, 24), 'fosco', s * r * 2.6, 0, 0, 0, 0, H);
  m(g, cx(r * 2.5, r * 1.1, r * 2.3), 'polido', 0, r * .9, 0);
  m(g, cx(r * 2.7, r * .24, r * 2.5), 'borracha', 0, r * 1.55, 0);
  m(g, torno([[1.28, 0], [1.3, .5], [1.05, 1.1], [.62, 1.35], [.6, 1.7], [0, 1.7]], r, 26), 'grafite', 0, r * 1.66, 0);
  for (const x of [-1, 1]) for (const z of [-1, 1]) m(g, new T.CylinderGeometry(r * .2, r * .2, r * .3, 6), 'polido', x * r * 1.08, r * 1.82, z * r * .98);
  m(g, torno([[0, 0], [1.5, 0], [1.62, .12], [1.62, .6], [1.48, .78], [.5, .86], [.4, 1], [0, 1]], r, 10), cor, 0, r * 3.3, 0);
  m(g, ci(r * .24, r * .3, 12), 'luzVermelha', 0, r * 4.35, 0);
  return g;
}

/** Válvula borboleta com alavanca. Fluxo em x, alavanca para +y. */
export function valvulaBorboleta(r = .025, cor = 'azul', aberta = true) {
  const g = G('Válvula borboleta');
  m(g, torno([[1, -.75], [1.32, -.6], [1.36, -.34], [1.18, -.28], [1.18, .28], [1.36, .34], [1.32, .6], [1, .75]], r, 28), 'polido', 0, 0, 0, 0, 0, H);
  m(g, ci(r * .3, r * .9, 14), 'polido', 0, r * 1.5, 0);
  m(g, new T.CylinderGeometry(r * .46, r * .46, r * .24, 6), 'latao', 0, r * 1.98, 0);
  const a = aberta ? 0 : H, x = Math.cos(a), z = Math.sin(a);
  m(g, cx(r * 3.1, r * .2, r * .5), 'polido', x * r * 1.3, r * 2.18, z * r * 1.3, 0, -a, 0);
  m(g, cx(r * 1.9, r * .5, r * .74), cor, x * r * 2.5, r * 2.2, z * r * 2.5, 0, -a, 0);
  return g;
}

/** Parafusos sextavados com arruela em círculo, no plano xz (eixo y). */
export function parafusosCirculo(n, raio, r = .009, { inicio = 0, arco = TAU, mat = 'polido' } = {}) {
  const g = G('Parafusos');
  const cab = new T.CylinderGeometry(r, r, r * 1.1, 6), arr = new T.CylinderGeometry(r * 1.55, r * 1.55, r * .3, 12), cheio = Math.abs(arco - TAU) < 1e-6;
  for (let i = 0; i < n; i++) { const a = inicio + arco * (cheio ? i / n : i / Math.max(1, n - 1)), x = Math.sin(a) * raio, z = Math.cos(a) * raio; if (!geometriaLeve()) m(g, arr, 'fosco', x, r * .15, z); m(g, cab, mat, x, r * .8, z, 0, a); }
  return g;
}
/** Parafusos soltos numa face: `lugares` = [x, y, z]; olham para +z. */
export function parafusosFace(lugares, r = .007) {
  const g = G('Parafusos'), cab = torno([[0, .8], [.55, .74], [.95, .4], [1, 0]], r, 12);
  for (const [x, y, z] of lugares) { m(g, cab, 'polido', x, y, z, H); m(g, cx(r * 1.1, r * .22, r * .2), 'preto', x, y, z + r * .78, 0, 0, (x * 37 + y * 53) % 3); }
  return g;
}

/** Flange em anel (eixo y) com parafusos. */
export function flangeAnel(r, largura = .03, h = .02, n = 16, b = .0075) {
  const g = G('Flange'), i = r - largura * .35, e = r + largura;
  m(g, torno([[i, -h / 2], [e - .002, -h / 2], [e, -h / 2 + .002], [e, -.0014], [e - .004, -.0008], [e - .004, .0008], [e, .0014], [e, h / 2 - .002], [e - .002, h / 2], [i, h / 2]], 1, 52), 'polido');
  if (n) g.add(parafusosCirculo(n, r + largura * .58, b)), g.children.at(-1).position.y = h / 2;
  return g;
}

/** Visor aparafusado de tanque com lente e luz de inspeção. Olha para +z. */
export function visorTanque(r = .05, { luz = true, n = 8 } = {}) {
  const g = G('Visor de tanque');
  m(g, torno([[.72, -.7], [1.02, -.7], [1.02, -.1], [1.36, -.06], [1.4, .06], [1.36, .2], [.98, .22], [.9, .12], [.72, .1]], r, 36), 'polido', 0, 0, 0, H);
  m(g, new T.CircleGeometry(r * .92, 32), luz ? 'luzMorna' : 'preto', 0, 0, -r * .3);
  m(g, torno([[0, .2], [.5, .19], [.92, .1]], r, 28), 'vidro', 0, 0, 0, H).renderOrder = 3;
  const p = parafusosCirculo(n, r * 1.2, r * .11); p.rotation.x = H; p.position.z = r * .16; g.add(p);
  return g;
}

/** Motoredutor vertical: a base (flange) fica em y = 0. */
export function motorVertical(r = .08, h = .24, cor = 'azul') {
  const g = G('Motoredutor'), hr = h * .26, hm = h - hr;
  m(g, torno([[0, 0], [1.42, 0], [1.42, .12], [1.12, .16], [1.06, .5], [1.14, .56], [1.14, .72], [.9, .8], [.86, 1]].map(([a, y]) => [a * r, y * hr])), 'fosco');
  g.add(parafusosCirculo(8, r * 1.28, r * .085)); g.children.at(-1).position.y = hr * .12;
  m(g, torno([[.86, 0], [.92, .02], [.92, .74], [1, .76], [1.02, .9], [.94, .97], [.7, 1], [0, 1]].map(([a, y]) => [a * r, y * hm]), 1, 36), cor, 0, hr, 0);
  const al = cx(r * .14, hm * .64, r * .035);
  for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; m(g, al, cor, Math.sin(a) * r * .97, hr + hm * .39, Math.cos(a) * r * .97, 0, a + H); }
  for (const f of [.36, .6]) m(g, new T.TorusGeometry(r * f, r * .025, 6, 28), 'preto', 0, h + r * .005, 0, H);
  m(g, cx(r * .66, hm * .36, r * .5), 'grafite', r * 1.12, hr + hm * .42, 0, 0, H);
  m(g, ci(r * .11, r * .26, 12), 'latao', r * 1.12, hr + hm * .18, 0);
  m(g, new T.TorusGeometry(r * .13, r * .035, 8, 18), 'polido', 0, h + r * .13, 0);
  return g;
}

/** Motor deitado (eixo x) com aletas, defletor e pés. */
export function motorDeitado(r = .07, l = .24, cor = 'azul') {
  const g = G('Motor elétrico');
  m(g, torno([[0, -.5], [.8, -.5], [.98, -.46], [1.02, -.28], [.93, -.26], [.93, .42], [1.02, .43], [1.02, .48], [.5, .5], [0, .5]].map(([a, y]) => [a * r, y * l]), 1, 34), cor, 0, 0, 0, 0, 0, -H);
  const al = cx(l * .6, r * .14, r * .035);
  for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; m(g, al, cor, l * .07, Math.cos(a) * r * .97, Math.sin(a) * r * .97, a); }
  m(g, cx(l * .34, r * .5, r * .8), 'grafite', l * .04, r * 1.14, 0);
  m(g, ci(r * .2, l * .24, 16), 'polido', l * .6, 0, 0, 0, 0, H);
  for (const x of [-.12, .28]) m(g, cx(l * .16, r * .2, r * 2), 'grafite', x * l, -r * 1.02, 0);
  return g;
}

/** Pé nivelador: o apoio fica em y = 0. */
export function peNivelador(h = .06, r = .03) {
  const g = G('Pé nivelador');
  m(g, torno([[0, 0], [1, 0], [1.02, .14], [.96, .2]], r, 24), 'borracha');
  m(g, torno([[.96, .2], [.86, .38], [.42, .62], [.36, .8], [0, .8]], r, 24), 'polido');
  m(g, ci(r * .26, h - r * .7, 12), 'fosco', 0, (h + r * .7) / 2, 0);
  m(g, new T.CylinderGeometry(r * .5, r * .5, r * .3, 6), 'polido', 0, h - r * .16, 0);
  return g;
}

/** Grade de ventilação com aletas inclinadas. Olha para +z. */
export function grade(w = .2, h = .12, n = 6, corMoldura = 'inox') {
  const g = G('Grade de ventilação'), f = Math.min(w, h) * .09;
  m(g, cx(w - f, h - f, .004), 'preto');
  for (const s of [-1, 1]) { m(g, cx(w, f, .012), corMoldura, 0, s * (h - f) / 2, .003); m(g, cx(f, h - f * 2, .012), corMoldura, s * (w - f) / 2, 0, .003); }
  const passo = (h - f * 2) / n, a = cx(w - f * 2, passo * .72, .0022);
  for (let i = 0; i < n; i++) m(g, a, corMoldura, 0, -h / 2 + f + passo * (i + .5), .006, -.62);
  return g;
}

/** Botão de emergência sobre placa amarela. Olha para +z. */
export function emergencia(r = .019) {
  const g = G('Botão de emergência');
  m(g, torno([[0, 0], [1.75, 0], [1.75, .14], [1.6, .24], [0, .24]], r, 32), 'amarelo', 0, 0, 0, H);
  m(g, torno([[.62, .2], [.62, .62], [0, .62]], r, 20), 'preto', 0, 0, 0, H);
  m(g, torno([[.6, .55], [1, .6], [1.06, .76], [.96, .96], [.6, 1.08], [0, 1.12]], r, 30), 'vermelho', 0, 0, 0, H);
  return g;
}

/** Torre de sinalização de três cores; base em y = 0. */
export function torreSinal(h = .2, r = .016) {
  const g = G('Torre de sinalização'), s = r * 1.9;
  m(g, torno([[0, 0], [1.5, 0], [1.5, .3], [.7, .5], [0, .5]], r, 22), 'grafite');
  m(g, ci(r * .4, h - s * 3, 12), 'polido', 0, (h - s * 3) / 2 + r * .3, 0);
  ['luzVerde', 'luzAmbar', 'luzVermelha'].forEach((c, i) => { const y = h - s * (3 - i) + s / 2; m(g, ci(r, s * .86, 22), c, 0, y, 0); m(g, ci(r * 1.06, s * .12, 22), 'preto', 0, y - s * .48, 0); });
  m(g, torno([[1.04, 0], [1, .3], [.6, .52], [0, .56]], r, 22), 'preto', 0, h, 0);
  return g;
}

/** Placa gravada em inox, com quatro rebites. Olha para +z. */
export function placaInox(texto, sub = '', w = .16, h = .06) {
  const g = G('Placa de identificação');
  m(g, cx(w, h, .005), 'fosco');
  const mat = tela(`placa ${texto}|${sub}|${(w / h).toFixed(2)}`, 512, Math.round(512 * h / w), (x, W, A) => {
    x.strokeStyle = x.fillStyle = 'rgba(20,28,32,.88)'; x.lineWidth = 4; x.strokeRect(16, 14, W - 32, A - 28); x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = `600 ${Math.round(A * (sub ? .34 : .42))}px Georgia, serif`; x.fillText(texto, W / 2, A * (sub ? .4 : .53), W - 76);
    if (sub) { x.font = `500 ${Math.round(A * .19)}px sans-serif`; x.fillText(sub, W / 2, A * .72, W - 76); }
  });
  m(g, new T.PlaneGeometry(w * .98, h * .96), mat, 0, 0, .0031);
  g.add(parafusosFace([[-w * .46, h * .36, .0025], [w * .46, h * .36, .0025], [-w * .46, -h * .36, .0025], [w * .46, -h * .36, .0025]], .0028));
  return g;
}

/** Etiqueta triangular de aviso: 'raio', 'quente', 'radiacao' ou 'atencao'. Olha para +z. */
export function aviso(tipo = 'atencao', s = .05) {
  const g = G('Etiqueta de aviso');
  m(g, new T.PlaneGeometry(s, s * .9), tela(`aviso ${tipo}`, 256, 230, (x) => {
    x.lineJoin = 'round'; x.beginPath(); x.moveTo(128, 18); x.lineTo(240, 212); x.lineTo(16, 212); x.closePath(); x.fillStyle = '#e8b11f'; x.strokeStyle = '#17191a'; x.lineWidth = 15; x.fill(); x.stroke(); x.fillStyle = '#17191a';
    if (tipo === 'raio') { x.beginPath(); [[140, 70], [98, 142], [126, 142], [112, 194], [160, 120], [130, 120], [150, 70]].forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.fill(); }
    else if (tipo === 'quente') { x.lineWidth = 9; for (const a of [98, 128, 158]) { x.beginPath(); x.moveTo(a, 176); x.bezierCurveTo(a - 22, 150, a + 22, 126, a, 98); x.stroke(); } x.fillRect(74, 184, 108, 9); }
    else if (tipo === 'radiacao') { for (let i = 0; i < 3; i++) { const a = -H + i * TAU / 3; x.beginPath(); x.arc(128, 142, 50, a - .52, a + .52); x.arc(128, 142, 17, a + .52, a - .52, true); x.closePath(); x.fill(); } x.beginPath(); x.arc(128, 142, 10, 0, TAU); x.fill(); }
    else { x.fillRect(119, 82, 18, 72); x.beginPath(); x.arc(128, 178, 11, 0, TAU); x.fill(); }
  }));
  return g;
}

/** Mangueira corrugada (ou lisa) por uma curva suave, com terminais. */
export function mangueira(pontos, r = .012, mat = 'grafite', corrugada = true) {
  const g = G('Mangueira'), curva = new T.CatmullRomCurve3(pontos.map((p) => new T.Vector3(...p)), false, 'centripetal'), L = curva.getLength();
  const n = corrugada ? Math.min(90, Math.round(L / (r * .75))) : Math.max(10, Math.min(40, Math.round(L / .03))), geo = new T.TubeGeometry(curva, n, r, 10, false);
  if (corrugada) {
    const p = geo.attributes.position, c = new T.Vector3(), v = new T.Vector3();
    for (let i = 0; i <= n; i++) { curva.getPointAt(i / n, c); if (i % 2) for (let j = 0; j <= 10; j++) { const k = i * 11 + j; v.fromBufferAttribute(p, k).sub(c).multiplyScalar(.8).add(c); p.setXYZ(k, v.x, v.y, v.z); } }
    geo.computeVertexNormals();
  }
  m(g, geo, mat);
  const q = new T.Quaternion(), Y = new T.Vector3(0, 1, 0);
  for (const t of [0, 1]) { const o = m(g, ci(r * 1.35, r * 1.8, 16), 'polido'); curva.getPointAt(t, o.position); o.quaternion.copy(q.setFromUnitVectors(Y, curva.getTangentAt(t))); }
  return g;
}

/** Linha sanitária com cotovelos curvos. `unioes` marca frações do percurso com tri-clamp. */
export function linha(pontos, r = .018, mat = 'polido', unioes = []) {
  const g = G('Linha sanitária');
  m(g, tuboDobrado(pontos, r), mat);
  const v = pontos.map((p) => new T.Vector3(...p)), Y = new T.Vector3(0, 1, 0);
  for (const [i, f] of unioes) { const a = v[i], b = v[i + 1], c = triclamp(r); c.position.copy(a).lerp(b, f); c.quaternion.setFromUnitVectors(Y, b.clone().sub(a).normalize()); g.add(c); }
  return g;
}

/** Dobradiça de três gomos, eixo y. As abas saem em ±x. */
export function dobradica(h = .09, r = .009) {
  const g = G('Dobradiça');
  for (const i of [-1, 0, 1]) m(g, ci(r, h * .31, 16), i ? 'polido' : 'fosco', 0, i * h * .335, 0);
  for (const s of [-1, 1]) { m(g, cx(r * 3.6, h * .9, r * .45), 'inox', s * r * 2.4, 0, -r * .5); g.add(parafusosFace([[s * r * 2.8, h * .28, -r * .28], [s * r * 2.8, -h * .28, -r * .28]], r * .42)); }
  return g;
}

/** Fecho de alavanca. Olha para +z. */
export function fecho(s = .06) {
  const g = G('Fecho de alavanca');
  m(g, cx(s * .5, s, s * .12), 'fosco'); m(g, cx(s * .34, s * .5, s * .22), 'polido', 0, -s * .12, s * .12);
  m(g, cx(s * .28, s * .84, s * .1), 'polido', 0, -s * .3, s * .28, -.12); m(g, ci(s * .07, s * .5, 12), 'latao', 0, s * .1, s * .16, 0, 0, H);
  m(g, tuboDobrado([[-s * .12, s * .1, s * .16], [-s * .12, s * .62, s * .12], [s * .12, s * .62, s * .12], [s * .12, s * .1, s * .16]], s * .035), 'polido');
  return g;
}

/** Alça tubular presa em dois pontos, deitada em x. Olha para +z. */
export function alca(w = .16, saliencia = .04, r = .007, mat = 'polido') {
  const g = G('Alça'), a = w / 2;
  m(g, tuboDobrado([[-a, 0, 0], [-a, 0, saliencia], [a, 0, saliencia], [a, 0, 0]], r, saliencia * .55), mat);
  for (const s of [-1, 1]) m(g, torno([[0, 0], [2, 0], [1.9, .5], [1, .8], [0, .8]], r, 18), mat, s * a, 0, 0, H);
  return g;
}

/** Volante de aperto com raios e pega. Eixo z. */
export function volante(r = .07, raios = 5, mat = 'polido') {
  const g = G('Volante');
  m(g, new T.TorusGeometry(r, r * .085, 12, 44), mat);
  m(g, torno([[0, -.2], [.24, -.2], [.27, 0], [.2, .22], [0, .26]], r, 22), mat, 0, 0, 0, H);
  for (let i = 0; i < raios; i++) { const a = i / raios * TAU + H; m(g, ci(r * .05, r * .82, 10), mat, Math.cos(a) * r * .55, Math.sin(a) * r * .55, 0, 0, 0, a - H); }
  m(g, torno([[0, 0], [.09, .02], [.12, .3], [.08, .5], [0, .52]], r, 14), 'preto', r * .98, 0, r * .04, H);
  return g;
}

/** Filtro cartucho de respiro: base em y = 0. */
export function filtroRespiro(r = .03, h = .16) {
  const g = G('Filtro de respiro');
  g.add(triclamp(r * .5)); g.children[0].position.y = r * .4;
  m(g, torno([[.5, 0], [.6, .2], [1, .5], [1, .9]], r, 28), 'polido', 0, r * .7, 0);
  m(g, ci(r, h - r * 2.6, 28), 'inox', 0, r * 1.5 + (h - r * 2.6) / 2, 0);
  m(g, tampoAbaulado(r, r * .7), 'polido', 0, h - r * .78, 0);
  m(g, torno([[.98, 0], [1.14, .06], [1.14, .28], [.98, .34]], r, 28), 'fosco', 0, r * 1.5, 0);
  m(g, ci(r * .2, r * .5, 12), 'latao', 0, h - r * .3, 0);
  return g;
}

/** Sonda de instrumentação: ponta para -y, cabeça e prensa-cabo para +y. */
export function sonda(l = .12, r = .008, cor = 'azul') {
  const g = G('Sonda');
  m(g, ci(r * .7, l, 14), 'polido', 0, -l / 2, 0); m(g, new T.CylinderGeometry(r * 1.6, r * 1.6, r * 1.3, 6), 'polido', 0, r * .3, 0);
  m(g, torno([[1.2, 0], [1.3, .3], [1.3, 3], [.9, 3.6], [.5, 3.8], [.5, 4.6], [0, 4.6]], r, 20), cor, 0, r, 0);
  return g;
}

/** Bocal soldado em tampo, com tri-clamp no topo; base em y = 0. */
export function bocal(r = .02, h = .05) {
  const g = G('Bocal');
  m(g, torno([[1.5, 0], [1.12, .3], [1, .8], [1, h / r]], r, 22), 'polido');
  g.add(triclamp(r)); g.children.at(-1).position.y = h + r * .4;
  return g;
}

/** Rodízio com garfo e freio; o chão fica em y = 0 e a chapa em y = 2,5 r. */
export function rodizio(r = .035) {
  const g = G('Rodízio');
  m(g, torno([[.4, -.3], [.86, -.32], [1, -.22], [1, .22], [.86, .32], [.4, .3]], r, 26), 'borracha', 0, r, 0, 0, 0, H);
  m(g, ci(r * .5, r * .66, 20), 'fosco', 0, r, 0, 0, 0, H);
  for (const s of [-1, 1]) m(g, cx(r * .1, r * 1.5, r * .8), 'polido', s * r * .46, r * 1.6, r * .12, .18);
  m(g, cx(r * 1.3, r * .16, r * 1.5), 'polido', 0, r * 2.42, r * .1); m(g, cx(r * .7, r * .12, r * .6), 'vermelho', 0, r * 1.95, r * 1.05, .4);
  return g;
}

/** Indicador de nível por tubo de vidro, com escala. Vai de y = 0 a y = h; a parede do tanque fica em -z. */
export function nivelVidro(h = .4, r = .009, cor = 0x8fc3c4, cheio = .6) {
  const g = G('Indicador de nível');
  for (const y of [0, h]) { m(g, ci(r * 1.5, r * 4, 14), 'polido', 0, y, -r * 2, H); m(g, cx(r * 3.4, r * 3, r * 3.4), 'latao', 0, y, 0); m(g, ci(r * .6, r * 3, 10), 'preto', r * 2.6, y, 0, 0, 0, H); }
  m(g, new T.CylinderGeometry(r, r, h, 16, 1, true), 'vidro', 0, h / 2, 0).renderOrder = 3;
  m(g, ci(r * .72, h * cheio, 14), materialMaquina(cor, 'fosco'), 0, h * cheio / 2, 0);
  for (const s of [-1, 1]) m(g, ci(r * .24, h, 8), 'polido', s * r * 1.5, h / 2, r * .3);
  return g;
}

/** Clipe de tubo preso a uma superfície em -z. Eixo do tubo em x. */
export function clipe(r = .014) {
  const g = G('Clipe de tubo');
  m(g, torno([[1.02, -.4], [1.3, -.4], [1.3, .4], [1.02, .4]], r, 20), 'fosco', 0, 0, 0, 0, 0, H); m(g, cx(r * .8, r * .8, r * 1.6), 'fosco', 0, 0, -r * 1.7);
  return g;
}

/** Régua de comando: chave geral, seletora e sinaleiros numa placa. Olha para +z. */
export function comandos(w = .16, h = .05) {
  const g = G('Régua de comando'), r = h * .24;
  m(g, cx(w, h, .01), 'fosco');
  ['luzVerde', 'luzAmbar'].forEach((c, i) => { m(g, torno([[0, 0], [1.3, 0], [1.3, .3], [1, .4]], r, 20), 'polido', -w * .36 + i * r * 3.1, 0, .005, H); m(g, torno([[1, 0], [.9, .4], [.5, .62], [0, .7]], r, 20), c, -w * .36 + i * r * 3.1, 0, .007, H); });
  m(g, torno([[0, 0], [1.3, 0], [1.3, .3], [.95, .4], [.9, .9], [0, .95]], r, 22), 'preto', w * .1, 0, .005, H); m(g, cx(r * .4, r * 1.7, r * .5), 'silicone', w * .1, 0, .005 + r * 1.05, 0, 0, .6);
  m(g, torno([[0, 0], [1.5, 0], [1.5, .3], [0, .34]], r, 24), 'amarelo', w * .34, 0, .005, H); m(g, torno([[.5, .2], [1, .5], [1.05, .8], [.7, 1], [0, 1.06]], r, 24), 'vermelho', w * .34, 0, .005, H);
  return g;
}

/** Regulador de ar com copo, manômetro e botão. Olha para +z. */
export function reguladorAr(s = .05) {
  const g = G('Regulador de ar');
  for (const [i, c] of ['vidro', 'fosco'].entries()) {
    const x = (i - .5) * s * 1.05;
    m(g, cx(s, s * .7, s * .7), 'grafite', x, 0, 0); m(g, ci(s * .3, s * .36, 18), 'preto', x, s * .5, 0);
    const o = m(g, torno([[.36, 0], [.36, -.7], [.26, -.92], [.1, -1], [0, -1]], s, 22), c, x, -s * .34, 0); if (c === 'vidro') o.renderOrder = 3;
  }
  const mn = manometro(s * .3, { haste: s * .05 }); mn.position.set(s * .52, 0, s * .46); g.add(mn);
  return g;
}

/** Olhal de içamento em y. */
export function olhal(r = .016) {
  const g = G('Olhal de içamento');
  m(g, torno([[0, 0], [.9, 0], [.9, .24], [.4, .4], [0, .4]], r, 18), 'polido'); m(g, new T.TorusGeometry(r * .72, r * .2, 10, 24), 'polido', 0, r * 1.2, 0);
  return g;
}

/** Bloco de quina arredondada e sólido qualquer, com os materiais da biblioteca. */
export const bloco = (w, h, d, mat = 'inox') => { const o = vestir(new T.Mesh(cx(w, h, d), typeof mat === 'string' ? M()[mat] : mat), mat); o.name = 'Peça de apoio'; return o; };
export const solido = (geo, mat = 'inox') => { const o = vestir(new T.Mesh(geo, typeof mat === 'string' ? M()[mat] : mat), mat); o.name = 'Peça torneada'; return o; };

/** Ventilador axial com grade de arames; sopra para +y. */
export function ventilador(r = .15) {
  const g = G('Ventilador axial');
  m(g, torno([[.96, 0], [1.12, 0], [1.12, .06], [1.02, .1], [.96, .1]], r, 40), 'fosco'); m(g, new T.CircleGeometry(r * .96, 36), 'preto', 0, .002, 0, -H);
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; m(g, cx(r * .62, r * .03, r * .3), 'escuro', Math.cos(a) * r * .52, r * .07, Math.sin(a) * r * .52, .5, -a); }
  for (const f of [.3, .46, .62, .78, .94]) m(g, new T.TorusGeometry(r * f, r * .012, 6, 40), 'polido', 0, r * .15, 0, H);
  for (let i = 0; i < 4; i++) m(g, cx(r * 2, r * .025, r * .025), 'polido', 0, r * .165, 0, 0, i * Math.PI / 4);
  m(g, torno([[0, .2], [.18, .19], [.22, .13], [.22, .1]], r, 22), 'grafite');
  return g;
}
