// Acabamento das máquinas da farmácia e da oficina: materiais industriais, quinas e tampos torneados,
// e a união das peças paradas (menos chamadas de desenho, mesma aparência).
import * as T from '../../vendor/three.module.js';
import { refinarGeometria, aplicarRelevo, acabar } from '../render/refino.js';
import { geometriaLeve } from '../render/temas.js';

// ---------------- geometria ----------------
const caixas = new Map(), cilindros = new Map(), tampos = new Map();
const mm = (n) => Math.round(Math.abs(n) * 2000);
const guardar = (mapa, k, criar) => { let g = mapa.get(k); if (!g) mapa.set(k, g = criar()); return g; };

/** Caixa de lado 1 com a quina já corrigida para a escala (w, h, d). A malha continua usando `scale`, então animações por escala seguem valendo. */
export const caixaMaquina = (w, h, d) => guardar(caixas, `${mm(w)},${mm(h)},${mm(d)}`, () => refinarGeometria(new T.BoxGeometry(w, h, d), 'inox').scale(1 / w, 1 / h, 1 / d));

/** Cilindro de raio 1 e altura 1 com borda torneada, para a escala (r, h, r). */
export const cilindroMaquina = (r, h) => guardar(cilindros, `${mm(r)},${mm(h)}`, () => refinarGeometria(new T.CylinderGeometry(r, r, h, 24), 'inox').scale(1 / r, 1 / h, 1 / r));

/** Tampo torisférico (calota rasa com raio de rebordeio), centrado na altura. `baixo` vira a calota para o chão. */
export const tampoAbaulado = (r, h, baixo = false) => guardar(tampos, `${mm(r)},${mm(h)},${baixo}`, () => {
  const reto = h * .16, pts = [new T.Vector2(r, 0)], n = geometriaLeve() ? 9 : 16;
  for (let i = 0; i <= n; i++) { const a = i / n * Math.PI / 2, x = Math.cos(a) ** .72, y = Math.sin(a) ** .92; pts.push(new T.Vector2(i === n ? 0 : r * x, reto + (h - reto) * y)); }
  const g = new T.LatheGeometry(pts, geometriaLeve() ? 32 : 48);
  if (baixo) g.rotateX(Math.PI);
  return g.translate(0, baixo ? h / 2 : -h / 2, 0);
});

/** Percurso reto com cotovelos em curva, como tubo sanitário dobrado. */
export function tuboDobrado(pontos, r, dobra = r * 3.2) {
  const v = pontos.map((p) => new T.Vector3(...p)), curva = new T.CurvePath();
  let a = v[0], comprimento = 0;
  for (let i = 1; i < v.length; i++) {
    const p = v[i], prox = v[i + 1];
    if (!prox) { curva.add(new T.LineCurve3(a, p)); comprimento += a.distanceTo(p); break; }
    const ida = p.clone().sub(v[i - 1]), volta = prox.clone().sub(p), d = Math.min(dobra, ida.length() * .48, volta.length() * .48);
    const e = p.clone().addScaledVector(ida.normalize(), -d), s = p.clone().addScaledVector(volta.normalize(), d);
    if (a.distanceTo(e) > 1e-4) curva.add(new T.LineCurve3(a, e));
    curva.add(new T.QuadraticBezierCurve3(e, p, s));
    comprimento += a.distanceTo(e) + d * 1.6; a = s;
  }
  return new T.TubeGeometry(curva, Math.min(72, Math.max(6, Math.round(comprimento / (dobra * .42)))), r, r > .02 ? 14 : 10, false);
}

// ---------------- materiais ----------------
const RELEVO = {
  inox: ['escovado', 9, .045, .5, .2], inoxEscuro: ['fundido', 5, .1, .7, .5], latao: ['polido', 9, .2, .9, .8],
  pintura: ['pintura', 5, .14, .8, .5], borracha: ['granulado', 9, .35, .5, .5], plastico: ['granulado', 7, .12, .5, .3],
};

/** Vidro técnico: quase invisível de frente, com a borda acesa pelo ângulo. */
function vidroComBorda(m) {
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `
      float bordaV = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition))), 2.4);
      diffuseColor.a = clamp(diffuseColor.a * (.72 + bordaV * 2.6), 0.0, .92);
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'vidro-borda';
  m.userData.relevo = true; // o efeito não depende do objeto: pode entrar em lote
  return m;
}

/** Descobre de que material real a cor antiga fala: inox claro, inox fosco, latão, pintura ou grafite. */
function familia(hsl, tipo) {
  const { h, s, l } = hsl;
  if (tipo === 'borracha') return 'borracha';
  if (tipo === 'alimento') return 'alimento';
  if (tipo === 'pintado') return 'pintura';
  if (tipo === 'fosco') return l < .34 ? 'borracha' : h > .04 && h < .16 && s > .25 ? 'alimento' : 'plastico';
  if (h > .035 && h < .15 && s > .24 && l > .3 && l < .7 && tipo !== 'opaco') return 'latao';
  if (s < .3 && l > .54) return tipo === 'opaco' && l > .88 ? 'plastico' : 'inox';
  if (s < .26 && l > .3) return 'inoxEscuro';
  return 'pintura';
}

/**
 * Material de máquina a partir da cor e do tipo usados nos modelos ('metal', 'opaco', 'fosco', 'vidro', 'luz', 'corte', 'parede', 'liquido', 'borracha', 'alimento').
 * Devolve sempre um material novo: cada modelo guarda os seus e pode animá-los.
 */
export function materialMaquina(cor, tipo = 'metal', extra = {}) {
  if (tipo === 'luz') return new T.MeshStandardMaterial({ color: cor, emissive: cor, emissiveIntensity: .21, roughness: .32, ...extra });
  if (tipo === 'vidro') return vidroComBorda(new T.MeshStandardMaterial({ color: cor, transparent: true, opacity: .24, roughness: .05, metalness: .08, envMapIntensity: 1.7, depthWrite: false, side: T.DoubleSide, forceSinglePass: geometriaLeve(), ...extra }));
  if (tipo === 'liquido') return acabar(new T.MeshStandardMaterial({ color: cor, transparent: true, opacity: .72, roughness: .1, metalness: .02, envMapIntensity: 1.2, depthWrite: false, ...extra }), 'liquido');
  const c = new T.Color(cor), hsl = {};
  c.getHSL(hsl, T.SRGBColorSpace);
  const f = familia(hsl, tipo), aberto = tipo === 'corte' || tipo === 'parede' ? { side: T.DoubleSide } : {};
  const op = tipo === 'opaco' ? .07 : 0, k = T.MathUtils.clamp;
  let p;
  if (f === 'inox') { c.setHSL(.555, .05, k(.7 + (hsl.l - .55) * .66, .68, .93), T.SRGBColorSpace); p = { metalness: .8, roughness: hsl.l > .86 ? .17 : .25 + op, envMapIntensity: 1.3 }; }
  else if (f === 'inoxEscuro') { c.setHSL(.56, .07, k(hsl.l * 1.12, .34, .62), T.SRGBColorSpace); p = { metalness: .74, roughness: .34 + op, envMapIntensity: 1.08 }; }
  else if (f === 'latao') { c.setHSL(hsl.h, k(hsl.s * 1.25, .4, .72), k(hsl.l * 1.05, .4, .64), T.SRGBColorSpace); p = { metalness: .9, roughness: .22, envMapIntensity: 1.25 }; }
  else if (f === 'pintura') { c.setHSL(hsl.h, k(hsl.s * 1.18, 0, .8), hsl.l < .3 ? hsl.l * .8 : hsl.l * .96, T.SRGBColorSpace); p = { metalness: .14, roughness: .31 + op, envMapIntensity: 1.05 }; }
  else if (f === 'borracha') p = { metalness: .02, roughness: .74 };
  else if (f === 'alimento') p = { metalness: 0, roughness: .52 };
  else p = { metalness: .03, roughness: .36, envMapIntensity: 1 };
  const m = new T.MeshStandardMaterial({ color: c, ...p, ...aberto, ...extra });
  const r = RELEVO[f];
  // clone() do three descarta o efeito; aqui ele acompanha a cópia.
  const ligar = (mat) => {
    if (r) aplicarRelevo(mat, ...r);
    mat.clone = function () { const n = new T.MeshStandardMaterial().copy(this); n.userData = {}; return ligar(n); };
    return mat;
  };
  return ligar(m);
}

// ---------------- união das peças paradas ----------------
const longe = (a, b) => Math.abs(a - b) > 1e-5;
/** O nó saiu do estado guardado em `a`? Compara pose, visibilidade, material e geometria. */
const mudou = (o, a) => o.visible !== a.v || o.material !== a.m || o.geometry !== a.g || (o.geometry?.attributes.position?.version ?? 0) !== a.n
  || longe(o.position.x, a.p.x) || longe(o.position.y, a.p.y) || longe(o.position.z, a.p.z)
  || longe(o.quaternion.x, a.q.x) || longe(o.quaternion.y, a.q.y) || longe(o.quaternion.z, a.q.z) || longe(o.quaternion.w, a.q.w)
  || longe(o.scale.x, a.s.x) || longe(o.scale.y, a.s.y) || longe(o.scale.z, a.s.z);

/**
 * Descobre, exercitando a animação, quais peças se mexem, e une as outras por material dentro do grupo que as carrega.
 * `exercitar(i)` põe o modelo em cada pose; devolve false quando acabam. Portas e rotores continuam móveis, com menos malhas.
 */
export function compactarModelo(raiz, exercitar) {
  const nos = [], antes = new Map(), moveis = new Set([raiz]), materiais = new Map();
  raiz.traverse((o) => {
    nos.push(o);
    antes.set(o, { p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone(), v: o.visible, m: o.material, g: o.geometry, n: o.geometry?.attributes.position?.version ?? 0 });
    const m = o.material;
    if (m?.isMaterial && !materiais.has(m)) materiais.set(m, { c: m.color?.clone(), e: m.emissive?.clone(), i: m.emissiveIntensity, a: m.opacity });
  });
  for (let i = 0; exercitar(i) !== false; i++) for (const o of nos) if (!moveis.has(o) && mudou(o, antes.get(o))) moveis.add(o);
  // O ensaio deixa rotores e cores na última pose: tudo volta a como o modelo nasceu.
  for (const o of moveis) { const a = antes.get(o); o.position.copy(a.p); o.quaternion.copy(a.q); o.scale.copy(a.s); o.visible = a.v; if (a.m) o.material = a.m; }
  for (const [m, a] of materiais) { if (a.c) m.color.copy(a.c); if (a.e) { m.emissive.copy(a.e); m.emissiveIntensity = a.i; } m.opacity = a.a; }
  const lotes = new Map();
  raiz.updateMatrixWorld(true);
  for (const o of nos) {
    const g = o.geometry;
    if (!o.isMesh || o.isInstancedMesh || moveis.has(o) || o.children.length || o.userData.solto || Array.isArray(o.material) || !g.attributes.normal) continue;
    let dono = o.parent;
    let oculto = false;
    while (!moveis.has(dono)) { oculto ||= !dono.visible; dono = dono.parent; }
    if (oculto) continue;
    const k = [dono.uuid, o.material.uuid, o.renderOrder, o.castShadow, o.receiveShadow, o.visible, !!o.userData.ignorarRaio].join('|');
    if (!lotes.has(k)) lotes.set(k, { dono, objs: [] });
    lotes.get(k).objs.push(o);
  }
  for (const { dono, objs } of lotes.values()) if (objs.length > 1) unir(dono, objs);
  // Grupos que ficaram vazios só custam travessia.
  for (const o of nos.reverse()) if (o !== raiz && !o.isMesh && !o.isLight && !o.children.length && !moveis.has(o)) o.removeFromParent();
  return raiz;
}

function unir(dono, objs) {
  let nv = 0, ni = 0;
  for (const o of objs) { const g = o.geometry; nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), ind = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  const inv = new T.Matrix4().copy(dono.matrixWorld).invert(), m4 = new T.Matrix4(), n3 = new T.Matrix3(), v = new T.Vector3();
  let a = 0, b = 0;
  for (const o of objs) {
    const { position: p, normal: n, uv: t } = o.geometry.attributes, idx = o.geometry.index, ini = a;
    m4.multiplyMatrices(inv, o.matrixWorld); n3.getNormalMatrix(m4);
    const vira = m4.determinant() < 0;
    for (let i = 0; i < p.count; i++, a++) {
      v.fromBufferAttribute(p, i).applyMatrix4(m4).toArray(pos, a * 3);
      v.fromBufferAttribute(n, i).applyMatrix3(n3).normalize().toArray(nor, a * 3);
      if (t) { uv[a * 2] = t.getX(i); uv[a * 2 + 1] = t.getY(i); }
    }
    const total = idx ? idx.count : p.count, em = (i) => ini + (idx ? idx.getX(i) : i);
    for (let i = 0; i < total; i += 3) { ind[b++] = em(i); ind[b++] = em(i + (vira ? 2 : 1)); ind[b++] = em(i + (vira ? 1 : 2)); }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(pos, 3));
  geo.setAttribute('normal', new T.BufferAttribute(nor, 3));
  geo.setAttribute('uv', new T.BufferAttribute(uv, 2));
  geo.setIndex(new T.BufferAttribute(ind, 1));
  const base = objs[0], junta = new T.Mesh(geo, base.material);
  Object.assign(junta, { name: objs.length > 6 ? 'Conjunto fixo' : base.name, castShadow: base.castShadow, receiveShadow: base.receiveShadow, renderOrder: base.renderOrder, visible: base.visible });
  if (Object.hasOwn(base, 'raycast')) junta.raycast = base.raycast;
  if (base.userData.ignorarRaio) junta.userData.ignorarRaio = true;
  dono.add(junta);
  for (const o of objs) o.removeFromParent();
}

/** Poses de ensaio comuns: fechada, abrindo e aberta, parada e em marcha, em instantes sem múltiplos em comum. */
export function posesDeEnsaio(atualizar) {
  const poses = [];
  for (const ativo of [true, false]) for (const v of [0, .35, 1]) for (let i = 0; i < (ativo && !v ? 26 : 4); i++) poses.push([v, .083 + i * .7310, ativo]);
  return (i) => {
    if (i < poses.length) { atualizar(...poses[i]); return true; }
    atualizar(0, 0, false);
    return false;
  };
}
