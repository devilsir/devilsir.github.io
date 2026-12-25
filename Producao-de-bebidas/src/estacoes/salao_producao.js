// Cenários das estações: salão de produção, adega em arcos e o estúdio do catálogo.
// Tudo que é parado vira uma malha por material (fundirPorMaterial): muito detalhe, poucas chamadas de desenho.
import * as THREE from '../../vendor/three.module.js';
import { grupo, caixa, cilindro, esfera, torno, tubo, V } from '../render/kit.js';
import { malha } from '../render/temas.js';
import { fundirPorMaterial } from '../render/refino.js';

export const FUNDO_SALAO = 0x151015;
const TAU = Math.PI * 2;
const texturas = new Map();

function tela(id, w, h, desenhar, { repete = false } = {}) {
  if (typeof document === 'undefined') return null;
  if (texturas.has(id)) return texturas.get(id);
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  desenhar(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repete) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  texturas.set(id, t);
  return t;
}

/** Mancha de luz ou de sombra: gradiente radial macio, sem borda visível. */
const texMancha = () => tela('mancha', 128, 128, (c, w) => {
  const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  for (const [p, a] of [[0, 1], [.25, .82], [.5, .42], [.75, .12], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${a})`);
  c.fillStyle = g; c.fillRect(0, 0, w, w);
});

export function mancha(cor, opacidade, w, d, { luz = false } = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ color: cor, map: texMancha(), transparent: true, opacity: opacidade, depthWrite: false, fog: false, blending: luz ? THREE.AdditiveBlending : THREE.NormalBlending }));
  m.rotation.x = -Math.PI / 2;
  m.userData.ignorarRaio = true;
  m.userData.solto = m.userData.soPintado = true;
  m.renderOrder = luz ? 2 : 0;
  return m;
}

/** Sombra de contato sob cada peça apoiada no chão: sem ela, os equipamentos parecem flutuar. */
export function sombrasDeContato(maquinas) {
  const g = new THREE.Group(), b = new THREE.Box3(), tam = new THREE.Vector3(), centro = new THREE.Vector3(), achadas = [];
  g.name = 'Sombras de contato';
  for (const obj of new Set(maquinas.map((m) => m.obj))) {
    if (!obj || obj.name.startsWith('estação')) continue;
    obj.updateWorldMatrix(true, true);
    obj.traverseVisible((o) => {
      if (!o.isMesh || o.isInstancedMesh || o.material.transparent || o.userData.ignorarRaio) return;
      b.setFromObject(o);
      if (b.isEmpty() || b.min.y > .7 || b.min.y < -.15 || b.max.y < .03) return;
      b.getSize(tam); b.getCenter(centro);
      if (Math.max(tam.x, tam.z) < .14 || Math.max(tam.x, tam.z) > 6) return;
      achadas.push({ x: centro.x, z: centro.z, w: tam.x, d: tam.z, forca: .95 * (1 - Math.max(0, b.min.y) / .85) });
    });
  }
  // Uma sombra por volume: peças pequenas dentro da sombra de uma maior não somam outra.
  achadas.sort((p, q) => q.w * q.d - p.w * p.d);
  const usadas = [];
  for (const s of achadas) {
    if (usadas.length >= 16) break;
    if (usadas.some((u) => Math.abs(u.x - s.x) + s.w / 2 < u.w * .62 && Math.abs(u.z - s.z) + s.d / 2 < u.d * .62)) continue;
    usadas.push(s);
    const m = mancha(0x050304, s.forca, s.w * 1.75 + .22, s.d * 1.75 + .22);
    m.position.set(s.x, .006 + usadas.length * .0004, s.z);
    g.add(m);
  }
  return g;
}

/** Piso em placas polidas que escurece até sumir no fundo: a sala não tem borda. */
function pisoPlacas(raio, { tom = '#5b5049', junta = '#1c1716', id = 'placas' } = {}) {
  const geo = new THREE.CircleGeometry(raio, 72, 0, TAU), anel = new THREE.RingGeometry(0, raio, 72, 14), cores = [], uv = [], p = anel.attributes.position;
  geo.dispose();
  for (let i = 0; i < p.count; i++) {
    const r = Math.hypot(p.getX(i), p.getY(i)) / raio, k = 1 - THREE.MathUtils.smoothstep(r, .36, .98);
    cores.push(1, 1, 1, k);
    uv.push(p.getX(i) / 2.8, p.getY(i) / 2.8);
  }
  anel.setAttribute('color', new THREE.Float32BufferAttribute(cores, 4));
  anel.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const m = malha(anel, 'pisoSalao');
  const mapa = tela(id, 1024, 1024, (c, w) => {
    c.fillStyle = tom; c.fillRect(0, 0, w, w);
    const s = w / 2;
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      c.fillStyle = `rgba(${(i + j) % 2 ? '30,20,16' : '255,240,220'},.055)`; c.fillRect(i * s, j * s, s, s);
      c.save(); c.beginPath(); c.rect(i * s + 4, j * s + 4, s - 8, s - 8); c.clip();
      // Nuvens e veios suaves, diferentes em cada placa
      for (let k = 0; k < 34; k++) {
        const x = i * s + (Math.sin(k * 12.9 + i * 7 + j * 3) * .5 + .5) * s, y = j * s + (Math.sin(k * 78.2 + j * 11 + i) * .5 + .5) * s, r = 90 + (k * 37 % 150), g = c.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, k % 3 ? 'rgba(255,240,220,.032)' : 'rgba(20,14,12,.07)'); g.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
      }
      c.strokeStyle = 'rgba(48,36,30,.13)'; c.lineWidth = 1.4;
      for (let k = 0; k < 3; k++) { let x = i * s + ((k * 191 + i * 83 + j * 57) % s), y = j * s; c.beginPath(); c.moveTo(x, y); for (let q = 0; q < 14; q++) { x += Math.sin(q * 1.9 + k * 3 + i) * 22; y += s / 14; c.lineTo(x, y); } c.stroke(); }
      c.restore();
    }
    c.strokeStyle = junta; c.lineWidth = 5;
    for (const q of [0, s, w]) { c.beginPath(); c.moveTo(q, 0); c.lineTo(q, w); c.moveTo(0, q); c.lineTo(w, q); c.stroke(); }
  }, { repete: true });
  m.material = m.material.clone();
  m.material.map = mapa;
  m.material.vertexColors = true;
  m.material.transparent = true;
  m.renderOrder = -2;
  delete m.userData.matKey; // material próprio: a troca de tema não deve substituí-lo
  m.rotation.x = -Math.PI / 2;
  m.castShadow = false;
  m.receiveShadow = true;
  m.userData.solto = m.userData.soPintado = true;
  m.userData.piso = true;
  return m;
}

/** Vista do vinhedo no fim da tarde, vista pelas janelas. */
const vistaVinhedo = () => tela('vinhedo', 1024, 768, (c, w, h) => {
  const ceu = c.createLinearGradient(0, 0, 0, h * .62);
  for (const [p, cor] of [[0, '#6f93b8'], [.45, '#b9c7c9'], [.78, '#f4d9a6'], [1, '#ffe9c0']]) ceu.addColorStop(p, cor);
  c.fillStyle = ceu; c.fillRect(0, 0, w, h);
  const sol = c.createRadialGradient(w * .68, h * .5, 8, w * .68, h * .5, 330);
  sol.addColorStop(0, 'rgba(255,250,226,1)'); sol.addColorStop(.12, 'rgba(255,240,200,.8)'); sol.addColorStop(1, 'rgba(255,226,160,0)');
  c.fillStyle = sol; c.fillRect(0, 0, w, h);
  for (const [base, amp, cor, f] of [[.56, 26, '#a9b39a', 1.3], [.62, 34, '#7f9371', 2.1], [.69, 26, '#5c7750', 1.7]]) {
    c.fillStyle = cor; c.beginPath(); c.moveTo(0, h);
    for (let x = 0; x <= w; x += 8) c.lineTo(x, h * base - Math.sin(x / w * TAU * f + base * 20) * amp - Math.sin(x / w * TAU * f * 2.7) * amp * .3);
    c.lineTo(w, h); c.fill();
  }
  // Fileiras em perspectiva
  for (let i = -16; i <= 16; i++) { c.strokeStyle = i % 2 ? '#3f5c36' : '#56743f'; c.lineWidth = 13; c.beginPath(); c.moveTo(w / 2 + i * 15, h * .71); c.lineTo(w / 2 + i * 118, h); c.stroke(); }
  for (const [x, a] of [[.11, 150], [.16, 118], [.91, 170]]) { c.fillStyle = '#33472f'; c.beginPath(); c.ellipse(w * x, h * .7 - a * .5, 15, a * .62, 0, 0, TAU); c.fill(); }
});

/** Janela em arco com caixilho de aço e vidro mostrando o vinhedo. */
function janelaArco(w, h, trecho) {
  const g = new THREE.Group(), r = w / 2, reto = h - r;
  const forma = new THREE.Shape();
  forma.moveTo(-r, 0); forma.lineTo(r, 0); forma.lineTo(r, reto); forma.absarc(0, reto, r, 0, Math.PI, false); forma.closePath();
  const geo = new THREE.ShapeGeometry(forma, 22), uv = geo.attributes.uv, p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) uv.setXY(i, trecho + (p.getX(i) + r) / w * .3, p.getY(i) / h * .92 + .04);
  const vista = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: vistaVinhedo(), color: 0xfff4e2, fog: false }));
  vista.userData.solto = vista.userData.soPintado = true;
  g.add(vista);
  const aco = (a, b, c, x, y, z = .05) => { const m = caixa(a, b, c, 'ferro', 0x1d1a1c); m.position.set(x, y, z); g.add(m); };
  for (const k of [-1, 0, 1]) aco(k ? .075 : .045, k ? reto : h, k ? .16 : .08, k * r, (k ? reto : h) / 2);
  for (const k of [-.5, .5]) aco(.03, reto + r * .84, .06, k * r, (reto + r * .84) / 2);
  aco(w + .16, .09, .24, 0, 0); aco(w, .06, .1, 0, reto);
  for (let y = .62; y < reto - .2; y += .62) aco(w, .03, .06, 0, y);
  const arco = malha(new THREE.TorusGeometry(r, .045, 8, 32, Math.PI), 'ferro', 0x1d1a1c);
  arco.position.set(0, reto, .05); g.add(arco);
  const arco2 = malha(new THREE.TorusGeometry(r * .5, .018, 6, 24, Math.PI), 'ferro', 0x1d1a1c);
  arco2.position.set(0, reto, .05); g.add(arco2);
  // Moldura de pedra em aduelas
  for (let i = 0; i <= 12; i++) {
    const a = i / 12 * Math.PI, pe = caixa(.24, .3, .2, 'pedraSalao');
    pe.position.set(Math.cos(a) * (r + .15), reto + Math.sin(a) * (r + .15), .04);
    pe.rotation.z = a - Math.PI / 2; pe.rotation.z += Math.PI / 2;
    g.add(pe);
  }
  for (const k of [-1, 1]) for (let y = .17; y < reto; y += .34) { const pe = caixa(.24, .325, .2, 'pedraSalao'); pe.position.set(k * (r + .15), y, .04); g.add(pe); }
  const peitoril = caixa(w + .7, .1, .34, 'pedraSalao'); peitoril.position.set(0, -.06, .1); g.add(peitoril);
  return g;
}

/** Luminária de latão pendente com globo aceso e cone de luz. */
function pendente(x, y, z, teto) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  const fio = cilindro(.009, .009, teto - y - .2, 'borracha', null, 10); fio.position.y = (teto - y + .2) / 2; g.add(fio);
  g.add(torno([[.028, .3], [.045, .27], [.05, .2], [.09, .17], [.2, .1], [.29, 0], [.3, -.03], [.286, -.03], [.27, .005], [.19, .085], [.06, .15]], 'latao', null, 36));
  const globo = esfera(.075, 'brasa', 0xffe2ae); globo.position.y = .02; globo.castShadow = false; g.add(globo);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(.95, 2.1, 28, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd79a, transparent: true, opacity: .05, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  cone.position.y = -1.03; cone.userData.solto = cone.userData.ignorarRaio = cone.userData.soPintado = true; g.add(cone);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: texMancha(), color: 0xffcf8c, transparent: true, opacity: .5, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  halo.scale.setScalar(.9); halo.userData.ignorarRaio = halo.userData.soPintado = true; g.add(halo);
  return g;
}

const GARRAFA = [[0, 0], [.036, 0], [.039, .006], [.039, .17], [.036, .195], [.016, .235], [.0145, .29], [.017, .292], [.017, .303], [0, .303]];
/** Prateleira de madeira com mãos-francesas de latão e garrafas alinhadas. */
function prateleira(w, y, z, linhas = 1) {
  const g = new THREE.Group();
  const perfil = new THREE.LatheGeometry(GARRAFA.map(([a, b]) => new THREE.Vector2(a, b)), 14), m4 = new THREE.Matrix4(), cor = new THREE.Color();
  for (let l = 0; l < linhas; l++) {
    const yy = y + l * .52;
    const tab = caixa(w, .05, .27, 'madeira'); tab.position.set(0, yy, z); g.add(tab);
    for (const k of [-.42, 0, .42]) { const mao = caixa(.024, .16, .2, 'latao'); mao.position.set(k * w, yy - .1, z - .02); g.add(mao); }
    const n = Math.floor(w / .125), inst = new THREE.InstancedMesh(perfil, new THREE.MeshStandardMaterial({ roughness: .12, metalness: .1, envMapIntensity: 1.5 }), n);
    const tons = [0x1f3a26, 0x3a1220, 0x5c3512, 0x27331f, 0x6b1a2a];
    for (let i = 0; i < n; i++) {
      const falta = (i * 7 + l * 5) % 11 === 0;
      m4.makeRotationY(i * 1.7).setPosition(-w / 2 + .08 + i * (w - .16) / (n - 1), yy + .025, z + Math.sin(i * 3.1) * .02);
      if (falta) m4.scale(new THREE.Vector3(.001, .001, .001));
      inst.setMatrixAt(i, m4);
      inst.setColorAt(i, cor.setHex(tons[(Math.floor(i / 5) + l * 2) % tons.length]));
    }
    inst.castShadow = false; inst.userData.ignorarRaio = true;
    g.add(inst);
  }
  return g;
}

/** Oliveira em vaso de barro: tronco torcido e copa de folhas soltas. */
function oliveira(x, z, s = 1) {
  const g = new THREE.Group();
  g.position.set(x, 0, z); g.scale.setScalar(s);
  g.add(torno([[0, 0], [.2, 0], [.215, .02], [.27, .42], [.3, .46], [.3, .5], [.27, .5], [.25, .43], [0, .43]], 'pintura', 0xa85f3e, 30));
  const terra = cilindro(.25, .25, .02, 'solo', null, 20); terra.position.y = .44; g.add(terra);
  for (const [dx, dz, t] of [[.05, .02, 0], [-.05, -.03, 2]]) g.add(tubo([V(dx, .42, dz), V(dx * 2 + Math.sin(t) * .05, .8, dz), V(-dx, 1.15, dz * 2), V(dx * 4, 1.6, dz * 3)], { raio: .028, chave: 'casca', flanges: false, lados: 8 }));
  const folha = new THREE.PlaneGeometry(.03, .12, 1, 2), n = 420, inst = new THREE.InstancedMesh(folha, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .7, side: THREE.DoubleSide }), n), o = new THREE.Object3D(), cor = new THREE.Color();
  folha.attributes.position.setZ(2, .012); folha.attributes.position.setZ(3, .012);
  for (let i = 0; i < n; i++) {
    const a = i * 2.399, k = 1 - 2 * ((i + .5) / n), r = Math.sqrt(1 - k * k), raio = .3 + (i * 37 % 100) / 100 * .24;
    o.position.set(Math.cos(a) * r * raio * 1.1, 1.75 + k * raio * 1.05, Math.sin(a) * r * raio * 1.1);
    o.rotation.set(i * 1.3, i * .7, i * 2.1); o.updateMatrix();
    inst.setMatrixAt(i, o.matrix); inst.setColorAt(i, cor.setHSL(.24 + (i % 7) * .008, .3, .13 + (i % 5) * .035));
  }
  inst.castShadow = true; inst.userData.ignorarRaio = true;
  g.add(inst);
  return g;
}

export function salaoProducao({ largura = 16, prof = 12 } = {}) {
  const g = grupo('Salão de produção'), fixo = new THREE.Group(), zf = -prof / 2, xe = -largura / 2, h = 5.4;
  g.add(pisoPlacas(21));
  const poe = (m, x, y, z) => { m.position.set(x, y, z); m.castShadow = false; fixo.add(m); return m; };
  // Paredes caiadas com barrado de azulejo verde-garrafa e filete de latão
  poe(caixa(largura + 6, h, .24, 'paredeSalao'), 3, h / 2, zf);
  poe(caixa(.24, h, prof + 5, 'paredeSalao'), xe, h / 2, 2.5);
  const azulejo = (w, alt) => { const p = new THREE.PlaneGeometry(w, alt), uv = p.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / .8, uv.getY(i) * alt / .8); return malha(p, 'azulejoSalao'); };
  poe(azulejo(largura + 6, 1.5), 3, .75, zf + .135);
  const la = azulejo(prof + 5, 1.5); la.rotation.y = Math.PI / 2; poe(la, xe + .135, .75, 2.5);
  poe(caixa(largura + 6, .045, .05, 'latao'), 3, 1.52, zf + .15); poe(caixa(.05, .045, prof + 5, 'latao'), xe + .15, 1.52, 2.5);
  poe(caixa(largura + 6, .16, .07, 'ferro', 0x231f21), 3, .08, zf + .16); poe(caixa(.07, .16, prof + 5, 'ferro', 0x231f21), xe + .16, .08, 2.5);
  // Janelas em arco para o vinhedo
  for (const [x, u] of [[-5.1, .02], [0, .34], [5.1, .66]]) { const j = janelaArco(2.5, 3.1, u); j.position.set(x, 1.72, zf + .14); fixo.add(j); }
  // Prateleiras entre as janelas
  for (const x of [-2.55, 2.55]) { const p = prateleira(1.55, 2.25, zf + .3, 3); p.position.x = x; g.add(p); }
  // Vigas de madeira e treliça leve junto ao fundo
  for (const x of [-6.6, -3.3, 0, 3.3, 6.6]) { const v = caixa(.2, .28, 2.9, 'madeira', 0xb89878); v.position.set(x, h - .3, zf + 1.4); fixo.add(v); }
  poe(caixa(largura + 6, .3, .22, 'madeira', 0xb89878), 3, h - .3, zf + 2.75);
  for (const x of [-4.95, -1.65, 1.65, 4.95]) g.add(pendente(x, 3.35, zf + 2.3, h - .3));
  // Tubulação aparente em cobre e inox na parede lateral
  for (const [y, chave, r] of [[2.35, 'cobre', .045], [2.55, 'inox', .038], [2.72, 'cobre', .026]]) {
    fixo.add(tubo([V(xe + .3, y, zf + .6), V(xe + .3, y, 1), V(xe + .3, y, 6.5)], { raio: r, chave, flanges: false, lados: 14, segmentos: 6 }));
    fixo.add(tubo([V(xe + .3, y, zf + .62), V(xe + .3, y - .02, zf + .32), V(xe + .62, y - .02, zf + .28), V(-6.9, y, zf + .28)], { raio: r, chave, flanges: false, lados: 14 }));
  }
  for (const z of [-4, -2, 0, 2, 4, 6]) { poe(caixa(.1, .56, .06, 'ferro', 0x231f21), xe + .2, 2.54, z); }
  // Barris empilhados e oliveira no canto
  for (const [x, y, z] of [[xe + .75, .43, -2.6], [xe + .75, .43, -1.55], [xe + .75, 1.2, -2.08]]) g.add(barrilDeitado(x, y, z));
  g.add(oliveira(xe + .85, zf + 1.05, 1.05));
  // Canaleta de inox e filetes de latão embutidos no piso
  poe(caixa(largura * .8, .012, .22, 'inoxEscuro'), 0, .004, zf + 1.1);
  for (const x of [-4.6, 4.6]) poe(caixa(.022, .006, 9, 'latao'), x, .003, .6);
  for (const z of [-3.6, 4.4]) poe(caixa(9.2, .006, .022, 'latao'), 0, .003, z);
  fundirPorMaterial(fixo);
  g.add(fixo);
  // Luz das janelas caindo no piso, com o desenho do caixilho
  const luz = tela('luzJanela', 256, 512, (c, w, alt) => {
    c.clearRect(0, 0, w, alt);
    const gr = c.createLinearGradient(0, 0, 0, alt); gr.addColorStop(0, 'rgba(255,226,170,.95)'); gr.addColorStop(1, 'rgba(255,214,150,0)');
    c.fillStyle = gr;
    for (let i = 0; i < 4; i++) for (let k = 0; k < 6; k++) c.fillRect(i * w / 4 + 7, k * alt / 6 + 8, w / 4 - 14, alt / 6 - 16);
  });
  for (const x of [-5.1, 0, 5.1]) {
    const q = new THREE.PlaneGeometry(2.5, 5.4, 1, 1), pp = q.attributes.position;
    for (let k = 0; k < 4; k++) pp.setX(k, pp.getX(k) - (pp.getY(k) < 0 ? 2.1 : 0));
    const m = new THREE.Mesh(q, new THREE.MeshBasicMaterial({ map: luz, color: 0xffdca4, transparent: true, opacity: .2, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    m.rotation.x = -Math.PI / 2; m.position.set(x, .009, zf + 3.3); m.userData.ignorarRaio = m.userData.soPintado = true; g.add(m);
  }
  g.traverse((o) => { if (o.isMesh && !o.userData.piso) o.userData.ignorarRaio = true; });
  return g;
}

/** Barril deitado sobre berço, com tampos rebaixados e batoque. */
export function barrilDeitado(x, y, z, s = 1) {
  const g = new THREE.Group();
  g.position.set(x, y, z); g.scale.setScalar(s);
  const corpo = torno([[0, -.46], [.31, -.46], [.31, -.49], [.33, -.49], [.375, -.24], [.392, 0], [.375, .24], [.33, .49], [.31, .49], [.31, .46], [0, .46]], 'madeira', 0xd7b28a, 32);
  const uv = corpo.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i) * .5, uv.getX(i) * 3);
  corpo.rotation.x = Math.PI / 2; g.add(corpo);
  for (const [zz, r] of [[-.41, .352], [-.26, .378], [.26, .378], [.41, .352]]) { const aro = cilindro(r, r, .045, 'ferro', 0x4a4648, 32); aro.rotation.x = Math.PI / 2; aro.position.z = zz; g.add(aro); }
  const bat = cilindro(.028, .028, .03, 'cortica', null, 12); bat.position.y = .4; g.add(bat);
  for (const zz of [-.27, .27]) { const b = caixa(.62, .1, .09, 'madeira', 0x9b7a58); b.position.set(0, -.38, zz); g.add(b); }
  return g;
}

export function adegaArcos({ largura = 16, prof = 12 } = {}) {
  const g = grupo('Adega em arcos'), fixo = new THREE.Group(), zf = -prof / 2, xe = -largura / 2, h = 4.6;
  g.add(pisoPlacas(20, { tom: '#544840', junta: '#15100f', id: 'lajes' }));
  const tijolo = (w, alt, d) => caixa(w, alt, d, 'tijolo');
  // Parede de fundo com três nichos em arco
  const forma = new THREE.Shape();
  forma.moveTo(-9, 0); forma.lineTo(12, 0); forma.lineTo(12, h); forma.lineTo(-9, h); forma.closePath();
  const nichos = [-5.2, 0, 5.2], r = 1.7, reto = 1.5;
  for (const x of nichos) { const v = new THREE.Path(); v.moveTo(x - r, 0.001); v.lineTo(x - r, reto); v.absarc(x, reto, r, Math.PI, 0, true); v.lineTo(x + r, 0.001); v.closePath(); forma.holes.push(v); }
  const geo = new THREE.ShapeGeometry(forma, 26), uv = geo.attributes.uv, p = geo.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 2.8, p.getY(i) / 1.1);
  const par = malha(geo, 'tijolo'); par.position.z = zf; par.castShadow = false; fixo.add(par);
  const fundo = malha(new THREE.PlaneGeometry(22, h), 'tijolo', 0x5b4a44); fundo.position.set(1.5, h / 2, zf - 1.5); fundo.castShadow = false; fixo.add(fundo);
  const lat = tijolo(.24, h, 3); lat.position.set(xe, h / 2, zf + 1.5); fixo.add(lat);
  for (let k = 1; k < 5; k++) { const l = tijolo(.24, h, 3); l.position.set(xe, h / 2, zf + 1.5 + k * 3); fixo.add(l); }
  for (const x of nichos) {
    for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI, pe = caixa(.34, .345, .26, 'pedraSalao'); pe.position.set(x + Math.cos(a) * (r + .1), reto + Math.sin(a) * (r + .1), zf + .04); pe.rotation.z = a; fixo.add(pe); }
    for (const k of [-1, 1]) { for (let y = .19; y < reto; y += .37) { const pe = caixa(.34, .35, .26, 'pedraSalao'); pe.position.set(x + k * (r + .1), y, zf + .04); fixo.add(pe); } }
    const intra = malha(new THREE.CylinderGeometry(r, r, 1.5, 28, 1, true, -Math.PI / 2, Math.PI), 'tijolo', 0x8a7068); intra.rotation.x = -Math.PI / 2; intra.rotation.y = 0; intra.position.set(x, reto, zf - .75); intra.castShadow = false; fixo.add(intra);
    for (const [dx, y] of [[-.86, .43], [0, .43], [.86, .43], [-.43, 1.18], [.43, 1.18]]) fixo.add(barrilDeitado(x + dx, y, zf - .72));
    const brilho = mancha(0xffa552, .32, 4.4, 4.4, { luz: true }); brilho.rotation.x = 0; brilho.position.set(x, 1.9, zf - .15); g.add(brilho);
  }
  // Pilastras, lanternas e vigas
  for (const x of [-2.6, 2.6]) {
    const pil = caixa(.5, h, .34, 'pedraSalao'); pil.position.set(x, h / 2, zf + .16); fixo.add(pil);
    const braco = caixa(.05, .05, .3, 'ferro', 0x1d1a1c); braco.position.set(x, 2.62, zf + .45); fixo.add(braco);
    const lant = torno([[.02, .2], [.05, .17], [.1, .12], [.1, .1], [.085, .1], [.085, -.12], [.1, -.12], [.1, -.15], [0, -.16]], 'latao', null, 6); lant.position.set(x, 2.4, zf + .6); fixo.add(lant);
    const chama = esfera(.05, 'brasa', 0xffc266); chama.position.set(x, 2.38, zf + .6); chama.scale.y = 1.6; g.add(chama);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: texMancha(), color: 0xffb45e, transparent: true, opacity: .75, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); halo.scale.setScalar(1.9); halo.position.set(x, 2.4, zf + .66); halo.userData.ignorarRaio = halo.userData.soPintado = true; g.add(halo);
    const banho = mancha(0xffa04a, .3, 3.4, 4.6, { luz: true }); banho.rotation.x = 0; banho.position.set(x, 2.2, zf + .36); g.add(banho);
  }
  const viga = caixa(largura + 4, .32, .3, 'madeira', 0x9b7a58); viga.position.set(2, h - .16, zf + .2); fixo.add(viga);
  for (const [z, y] of [[-3.1, .43], [-2.05, .43], [-1, .43], [-2.58, 1.2], [-1.52, 1.2]]) { const b = barrilDeitado(xe + .85, y, z); fixo.add(b); }
  fundirPorMaterial(fixo);
  g.add(fixo);
  g.traverse((o) => { if (o.isMesh && !o.userData.piso) o.userData.ignorarRaio = true; });
  return g;
}

/** Estúdio do catálogo: piso escuro sem borda e pedestal de nogueira com filete de latão. */
export function estudioCatalogo(raio, { macro = false } = {}) {
  const g = grupo('Estúdio');
  const alt = macro ? .02 : Math.min(.16, .05 + raio * .02);
  const chao = pisoPlacas(Math.max(macro ? 1.4 : 9, raio * 6), { tom: '#2f282c', junta: '#1b1619', id: 'estudio' });
  chao.position.y = -alt - .001;
  g.add(chao);
  const sombra = mancha(0x000000, .8, raio * 2.9, raio * 2.9); sombra.position.y = -alt + .0012; g.add(sombra);
  const ped = torno([[0, 0], [raio * .985, 0], [raio, -alt * .08], [raio, -alt * .92], [raio * 1.012, -alt]], 'plasticoEscuro', 0x2a2024, 72);
  ped.castShadow = false; g.add(ped);
  const aro = malha(new THREE.TorusGeometry(raio * .93, macro ? raio * .004 : Math.min(.012, raio * .006), 8, 90), 'latao');
  aro.rotation.x = Math.PI / 2; aro.castShadow = false; g.add(aro);
  const base = malha(new THREE.TorusGeometry(raio * 1.006, macro ? raio * .008 : Math.min(.022, raio * .012), 8, 90), 'latao');
  base.rotation.x = Math.PI / 2; base.position.y = -alt * .55; base.castShadow = false; g.add(base);
  const luz = mancha(0xffe0b0, .13, raio * 5.4, raio * 5.4, { luz: true }); luz.position.y = -alt + .002; g.add(luz);
  g.traverse((o) => { if (o.isMesh) o.userData.ignorarRaio = true; });
  return g;
}
