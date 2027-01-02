// Paisagem que responde à simulação: manancial, captação de água, entorno por porte, clima e caminhão de entrega.
import * as THREE from 'three';
import { Lote } from './lote.js';
import { P, tinta, luz } from './models3d.js';
import { U } from './materiais.js';
import {truckModel} from './vehicle-models.js';
import {CAMADA,ESCALA} from './texturas.js';
import { tufo, CEL } from './flora.js';

const suave = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export const NIVEL = res => -1.66 + Math.max(0, Math.min(100, res)) / 100 * 1.46; // altura da água para o nível do manancial

/** Retângulo ocupado pelo lago, à direita do terreno */
export const areaLago = (a, b) => { const z0 = Math.max(-b - 1.3, -8); return { x0: a + 5, x1: a + 19, z0, z1: z0 + 13 }; };
/** Bacia do manancial: terreno escavado, com margem, lama rachada e fundo, mais régua, píer e juncos */
export function bacia(k, d, L, B) {
  const nx = 34, nz = 32, F = k.buf.op, cx = (L.x0 + L.x1) / 2, cz = (L.z0 + L.z1) / 2, rx = (L.x1 - L.x0) / 2, rz = (L.z1 - L.z0) / 2, f = d.r() * 6, cor = { topo: new THREE.Color(B.chao), areia: new THREE.Color(B.neve ? 0xaab2b8 : 0xb39c70), lama: new THREE.Color(0x6e5f49), fundo: new THREE.Color(0x3f3a30) }, c = new THREE.Color();
  const alt = (x, z) => { const u = (x - cx) / rx, v = (z - cz) / rz, a = Math.atan2(v, u), r = Math.hypot(u, v) * (1.06 + .09 * Math.sin(a * 3 + f) + .06 * Math.sin(a * 5 + f * 2)); return 1.68 * suave(0, .62, 1 - r) * suave(0, .13, 1 - Math.max(Math.abs(u), Math.abs(v))); };
  k.L.copy(k.M); k.NM.getNormalMatrix(k.L);const id=[],surface=B.neve?'envSnow':B.areia?'envSand':'envSoil',uvScale=ESCALA[CAMADA[surface]];
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = L.x0 + (L.x1 - L.x0) * i / nx, z = L.z0 + (L.z1 - L.z0) * j / nz, h = alt(x, z), e = .15, gx = (alt(x + e, z) - alt(x - e, z)) / (2 * e), gz = (alt(x, z + e) - alt(x, z - e)) / (2 * e); c.copy(cor.topo).lerp(cor.areia, suave(.01, .16, h)).lerp(cor.lama, suave(.3, .75, h)).lerp(cor.fundo, suave(.95, 1.6, h)); if (!B.neve && !B.areia) c.multiplyScalar(1 + .5 * suave(.02, .3, h)); id.push(k._v(F, { c: c.getHex(), r: 1, m: h < .05 ? 1 : 0, l:surface },x,-.1-h,z,gx,1,gz,x/uvScale,z/uvScale)); }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const q = j * (nx + 1) + i; F.i.push(id[q], id[q + nx + 1], id[q + nx + 2], id[q], id[q + nx + 2], id[q + 1]); }
  // régua de nível, píer e vegetação de margem
  const gx = cx + rx * .18, gz = cz - rz * .1; for (let i = 0; i < 9; i++) k.caixa(.12, .2, .05, i % 2 ? P.branco : P.vermelho, gx, -1.72 + i * .2, gz, { b: 0 }); k.caixa(.3, .22, .04, P.branco, gx, .12, gz, { b: .01 });
  const px = L.x0 + 1.5, pz = cz + rz * .25; k.caixa(3.4, .06, .8, { c: 0x9a7a55, r: .9, l: 'madeira' }, px + .7, -.06, pz); for (const a of [-.8, .6, 2.1]) for (const s of [-.34, .34]) k.cil(.05, .05, 1.8, P.nogueira, px + .7 + a * .75, -1.72, pz + s, 6, { b: 0 });
  if (!B.areia) for (let i = 0; i < (B.neve ? 26 : 90); i++) { const a = d.r() * 6.283, q = .9 + d.r() * .13, x = cx + Math.cos(a) * rx * q, z = cz + Math.sin(a) * rz * q, h = alt(x, z); if (h > .22 || (Math.abs(z - pz) < .7 && x < px + 2.4)) continue; tufo(k, d, CEL.capim, x, -.14 - h, z, .34 + d.r() * .36, .3 + d.r() * .2, B.neve ? 0xa8a890 : 0x8fa650, 1); }
  return { cx, cz, rx, rz, depthAt:alt, barco: [px + 3.6, pz + .9] };
}
/** Superfície da água: ondas, reflexo do céu pelo ângulo e brilho do sol */
export const materialAgua = () => new THREE.ShaderMaterial({ transparent: true, fog: true, uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { raso: { value: new THREE.Color(0x3f8f93) }, fundo: { value: new THREE.Color(0x0d3346) }, ceu: { value: new THREE.Color(0xa9bbd6) }, sol: { value: new THREE.Vector3(.7, .62, .12).normalize() }, t: { value: 0 }, turva: { value: 0 } }]),
  vertexShader: '#include <fog_pars_vertex>\nvarying vec3 w; void main(){ vec4 p = modelMatrix * vec4(position, 1.); w = p.xyz; vec4 mvPosition = viewMatrix * p; gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
  fragmentShader: `#include <fog_pars_fragment>
    uniform vec3 raso, fundo, ceu, sol; uniform float t, turva; varying vec3 w;
    float on(vec2 p){ p += vec2(sin(p.y * .9 + t * .31), cos(p.x * 1.1 - t * .27)) * .7; float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * sin(p.x * 1.7 + t * .8 + sin(p.y * 1.3 - t * .5)); p = mat2(1.32, -1.08, 1.08, 1.32) * p + 3.1; a *= .52; } return s; }
    void main(){ vec2 p = w.xz; float e = .05, h = on(p); vec3 n = normalize(vec3((h - on(p + vec2(e, 0.))) * .55, 1., (h - on(p + vec2(0., e))) * .55)), v = normalize(cameraPosition - w); float nv = max(0., dot(n, v)), f = .04 + .96 * pow(clamp(1. - nv, 0., 1.), 4.);
      vec3 c = mix(fundo, raso, .32 + .2 * h); c = mix(c, vec3(.3, .23, .12) * (1. + h * .25), turva * .85); c = mix(c, ceu, clamp(f * 1.5, 0., .85) * (1. - turva * .55)); c += vec3(1., .82, .55) * pow(max(0., dot(reflect(-v, n), sol)), 90.) * 1.1; gl_FragColor = vec4(c, .93);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      #include <fog_fragment>
    }` });

/** Estrutura de captação conforme a fonte de água do datacenter */
export function captacao(k, d, fonte, a, b, L) {
  const roxo = tinta(0x7a4fa8, .45, .2), cano = (pts, m) => k.tubo(pts, .085, m, { tensao: .05, seg: 9 }), zc = -b - 4.6, x = a + 5;
  const casa = (px, pz, w, e, cor) => { k.caixa(w, 1.25, e, { c: cor, r:.85,l:'envPlaster' }, px, -.1, pz); k.caixa(w + .2, .1, e + .2, P.grafite, px, 1.15, pz); k.caixa(.42, .8, .03, P.grafite, px - w * .22, -.08, pz + e / 2 + .01); k.caixa(.4, .26, .03, luz(0xffd9a0, 1.2), px + w * .22, .5, pz + e / 2 + .01, { b: 0 }); };
  if (fonte === 'rede') { const z = L.z0 + 3.2, px = a + 4; casa(px, z, 1.5, 1.2, 0xb98a6a); k.cil(.2, .22, .5, P.azul, px + 1.1, -.1, z + .1, 14); cano([[px + .9, .12, z + .1], [L.x0 + 1, .1, z + .1], [L.x0 + 2.4, -.5, z + .4], [L.x0 + 3.6, -1.6, z + .8]], P.azul); cano([[px - .7, .12, z - .3], [a + 1.9, .12, z - .3], [a + .2, .12, z - .3]], P.azul); }
  if (fonte === 'poco') { const z = -b * .1 - 1.6, px = a + 3.6; k.caixa(1.3, .14, 1.3, P.concreto, px, -.1, z); k.cil(.22, .26, .7, P.azul, px, .04, z, 14); k.toro(.16, .03, P.amarelo, px, .95, z, { rx: Math.PI / 2 }); for (const s of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.cil(.03, .03, 2.5, P.aco, px + s[0] * .38, .04, z + s[1] * .38, 6, { rx: -s[1] * .13, rz: s[0] * .13 }); k.caixa(.3, .16, .3, P.grafite, px, 2.45, z); k.cil(.62, .62, 1.5, P.aco, px + 1.15, -.1, z - 1.6, 20); cano([[px - .2, .2, z], [a + 1.8, .2, z], [a + .2, .2, z]], P.azul); }
  if (fonte === 'reuso') { for (const i of [0, 1]) { const px = x + i * 3.1, z = zc; k.loft([[-.1, 1.35, 1.35], [.5, 1.35, 1.35], [.5, 1.22, 1.22], [.2, 1.2, 1.2]], P.concreto, px, 0, z, 30, { tampa: false }); k.cil(1.21, 1.21, .02, { c: i ? 0x4f8f86 : 0x5d7a55, r:.12,l:'furnitureWater'},px,.3, z, 30, { b: 0 }); k.caixa(2.7, .06, .22, P.aco, px, .58, z); k.cil(.1, .1, .5, P.grafite, px, .3, z, 10); for (const s of [-.08, .08]) k.caixa(2.7, .02, .015, P.amarelo, px, .86, z + s, { b: 0 }); } casa(x + 1.4, zc - 2.4, 2, 1.3, 0xd9d4c8); cano([[x - 1.2, .15, zc + .5], [a + 1.9, .15, zc + 2.2], [a + 1.9, .15, -b + 1.2], [a + .2, .15, -b + 1.2]], roxo); }
  if (fonte === 'dessal') { for (const i of [0, 1, 2]) { k.caixa(3.4, 1.15, 1.05, i === 1 ? { c: 0x2f7fa8, r: .5, l: 'canelado' } : { c: 0xe6eaee, r: .5, l: 'canelado' }, x + 1.5, -.1, zc - 1.6 + i * 1.3); k.caixa(.9, .22, .03, P.branco, x + 1.5, .5, zc - 1.05 + i * 1.3); } for (let i = 0; i < 5; i++) k.cil(.1, .1, 2.6, P.branco, x + 4.3, -.1 + .1 + (i % 3) * .24 - 1.2 + 1.2 - 1.2, zc - 1.4 + Math.floor(i / 3) * .3, 12, { rx: Math.PI / 2 }); k.cil(.75, .75, 1.9, P.branco, x + 4.6, -.1, zc + .9, 22); k.cil(.77, .77, .12, P.azul, x + 4.6, 1.3, zc + .9, 22, { b: 0 }); cano([[x - .3, .2, zc], [a + 1.9, .2, zc + 1.6], [a + 1.9, .2, -b + 1.2], [a + .2, .2, -b + 1.2]], P.azul); }
}

/** Salão vizinho de um campus: galpão claro, docas, faixa da marca e resfriadores no teto */
export function galpao(k, d, x, z, w, h, e, cor) {
  k.caixa(w, h, e, { c: 0xd5d9de, r: .65, l:'envCladding' }, x, -.1, z, { b: 0 }); k.caixa(w + .1, .5, e + .1, { c: 0x3b424d, r: .8 }, x, -.1, z, { b: .02 }); k.caixa(w + .06, .22, e + .06, { c: cor, r: .5, e: .35 }, x, h - .7, z, { b: 0 }); k.caixa(w + .2, .14, e + .2, {...P.grafite,l:'envRoof'}, x, h - .1, z, { b: .02 }); const zf = z + e / 2;
  const n = Math.floor(w / 2); for (let i = 0; i < n; i++) { const px = x - w / 2 + (i + .5) * w / n; if (i % 3 === 0) { k.caixa(1.15, 1.3, .05, P.chapa, px, -.08, zf + .02); k.caixa(1.3, .08, .1, P.amarelo, px, 1.24, zf + .04);for(const side of [-1,1])k.caixa(.055,1.33,.075,{...P.aco,l:'brushedTrim'},px+side*.57,-.08,zf+.045,{b:0});k.caixa(.29,.045,.03,P.grafite,px,.38,zf+.075,{b:0}); } else k.caixa(.9, .16, .03, luz(0xcfe4ff, 1.3), px, 1.5, zf + .02, { b: 0 }); }
  for (let i = 0; i < Math.floor(w / 1.7); i++) for (const s of [-1, 1]) { const px = x - w / 2 + (i + .8) * 1.7; k.caixa(1.25, .5, .95, P.claro, px, h + .05, z + s * e * .24, { b: .02 }); k.cil(.34, .34, .06, P.preto, px, h + .55, z + s * e * .24, 14, { b: 0 }); k.toro(.34, .025, P.aco, px, h + .62, z + s * e * .24, { rx: Math.PI / 2, s1: 4, s2: 14 }); }
}
/** Linha de transmissão: torres treliçadas e cabos em catenária */
export function linhaAlta(k, xs, z, h = 7.4) {
  const m = P.aco; for (const x of xs) { for (const [s, q] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.tubo([[x + s * .62, -.1, z + q * .62], [x + s * .2, h * .62, z + q * .2], [x + s * .07, h, z + q * .07]], .032, m, { tensao: 0, n: 6, seg: 4 }); for (let i = 0; i < 6; i++) { const t = i / 6, y = t * h * .86, l = .62 - t * .46; for (const q of [-1, 1]) { k.caixa(l * 2, .03, .03, m, x, y, z + q * l, { b: 0 }); k.caixa(Math.hypot(l * 2, h * .14), .025, .025, m, x, y + h * .07, z + q * l, { rz: (i % 2 ? 1 : -1) * Math.atan2(h * .14, l * 2), b: 0 }); } } for (const [y, l] of [[h * .66, 1.5], [h * .8, 1.2], [h * .93, .8]]) { k.caixa(.07, .07, l * 2, m, x, y, z, { b: 0 }); for (const q of [-1, 1]) k.cil(.03, .045, .28, { c: 0x8a4a34, r: .25 }, x, y - .28, z + q * l, 7); } }
  for (let i = 1; i < xs.length; i++) for (const [y, l] of [[h * .66, 1.5], [h * .8, 1.2], [h * .93, .8]]) for (const q of [-1, 1]) { const A = xs[i - 1], B = xs[i], Y = y - .28; k.tubo(Array.from({ length: 7 }, (_, j) => { const t = j / 6; return [A + (B - A) * t, Y - Math.sin(t * Math.PI) * .55, z + q * l]; }), .014, P.borracha, { n: 14, seg: 3, tensao: .5 }); }
}
export function guarita(k, x, z, cor) { k.caixa(1.3, 1.5, 1.1, P.branco, x, -.05, z, { b: .03 }); k.caixa(1.32, .6, 1.12, { c: 0x16222e, r: .08 }, x, .62, z, { b: .02 }); k.caixa(1.6, .1, 1.4, { c: cor, r: .5 }, x, 1.45, z); k.cil(.07, .08, .8, P.grafite, x + 1, -.05, z + .2, 10); for (let i = 0; i < 8; i++) k.caixa(.34, .07, .05, i % 2 ? P.branco : P.vermelho, x + 1.2 + i * .34, .68, z + .2, { b: 0 }); }

/** Caminhão de entrega com contêiner na cor da marca */
export function caminhao(k,cor,opts={}){truckModel(k,cor,opts);}


// ---------- tempo: chuva em traços, neve em pontos, ambos animados no shader
export function criarClima() {
  const g = new THREE.Group(), n = 900, p = [], q = []; for (let i = 0; i < n; i++) { const x = Math.random(), y = Math.random(), z = Math.random(), s = Math.random(); p.push(x, y, z, x, y, z); q.push(s, 0, s, 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setAttribute('q', new THREE.Float32BufferAttribute(q, 2));
  const com = { t: U.uTempo, c: { value: new THREE.Vector3() }, tam: { value: 40 }, casa: { value: new THREE.Vector2(1, 1) }, v: { value: 0 } }, u = { ...com, o: { value: 0 } }, un = { ...com, o: { value: 0 } }, up = { ...com, o: { value: 0 }, cor: { value: new THREE.Color(0xd2a066) } };
  const fora = 'varying vec2 xz; uniform vec2 casa; '; // o prédio aparece sem telhado, mas está coberto
  const chuva = new THREE.LineSegments(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, vertexShader: 'attribute vec2 q; uniform float t, tam, v; uniform vec3 c; varying float a; varying vec2 xz; void main(){ vec3 p = position; float y = fract(p.y - t * (1.1 + q.x * .5)), inc = .12 + v * .42; vec3 w = vec3((p.x - .5) * tam + c.x + (y - .5) * 13. * inc, y * 13. + q.y * .62, (p.z - .5) * tam + c.z); w.x += q.y * .62 * inc; xz = w.xz; a = (1. - q.y * .8); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }', fragmentShader: fora + 'uniform float o; varying float a; void main(){ if (abs(xz.x) < casa.x && abs(xz.y) < casa.y) discard; gl_FragColor = vec4(.78, .85, .95, o * a * .8); }' }));
  const gn = new THREE.BufferGeometry(); gn.setAttribute('position', new THREE.Float32BufferAttribute(p.filter((_, i) => i % 6 < 3), 3));
  const neve = new THREE.Points(gn, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: un, vertexShader: 'uniform float t, tam, v; uniform vec3 c; varying vec2 xz; void main(){ vec3 p = position; float y = fract(p.y - t * (.07 + p.x * .05 + v * .09)); vec3 w = vec3((p.x - .5) * tam + c.x + sin(t * .7 + p.z * 40.) * .5 + (y - .5) * 9. * v, y * 11., (p.z - .5) * tam + c.z + cos(t * .5 + p.x * 40.) * .5); xz = w.xz; vec4 m = viewMatrix * vec4(w, 1.); gl_PointSize = clamp(95. / -m.z, 1.5, 7.); gl_Position = projectionMatrix * m; }', fragmentShader: fora + 'uniform float o; void main(){ if (abs(xz.x) < casa.x && abs(xz.y) < casa.y) discard; float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(1., 1., 1., o * (1. - smoothstep(.3, 1., d))); }' }));
  const poeira = new THREE.Points(gn, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: up, vertexShader: 'uniform float t, tam, v; uniform vec3 c; varying vec2 xz; varying float a; void main(){ vec3 p = position; float x = fract(p.x - t * (.02 + v * (.2 + p.y * .16))); vec3 w = vec3((x - .5) * tam + c.x, .15 + p.y * p.y * 5.5 + sin(t * .8 + p.z * 30.) * .3, (p.z - .5) * tam + c.z + sin(t * .6 + p.y * 20.) * .7); xz = w.xz; a = (1. - p.y * .6) * smoothstep(0., .08, x) * (1. - smoothstep(.92, 1., x)); vec4 m = viewMatrix * vec4(w, 1.); gl_PointSize = clamp((500. + 900. * fract(p.z * 7.)) / -m.z, 4., 74.); gl_Position = projectionMatrix * m; }', fragmentShader: fora + 'uniform float o; uniform vec3 cor; varying float a; void main(){ if (abs(xz.x) < casa.x && abs(xz.y) < casa.y) discard; float d = length(gl_PointCoord - .5) * 2.; d = max(0., 1. - d); gl_FragColor = vec4(cor, o * a * d * d * .62);\n#include <colorspace_fragment>\n}' }));
  for (const o of [chuva, neve, poeira]) { o.frustumCulled = false; o.raycast = () => {}; o.renderOrder = 6; g.add(o); }
  return { g, ajustar(e, neveLeve, centro, tam, W, H) { const nv = Math.max(neveLeve, e.neve), po = Math.max(e.areia, e.fumaca * .5); chuva.visible = e.chuva > .01; neve.visible = nv > .01; poeira.visible = po > .01; u.o.value = e.chuva; un.o.value = nv; up.o.value = po; up.cor.value.set(e.areia > e.fumaca * .5 ? 0xd2a066 : 0x8d8277); com.v.value = e.vento; com.c.value.set(centro.x, 0, centro.z); com.tam.value = tam; com.casa.value.set(W / 2, H / 2); } };
}
