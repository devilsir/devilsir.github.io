// Peças de acabamento reutilizadas pelas máquinas: engrenagens, parafusos, motor aletado, plaqueta, laterais fundidas e fogo.
import * as THREE from '../../../vendor/three.module.js';
import { malha } from '../temas.js';
import { grupo, aoAtualizar } from './base.js';

const TAU = Math.PI * 2;

/** Rotor com inércia: ganha velocidade ao ligar e desacelera sozinho ao desligar. Devolve o ângulo acumulado. */
export function comInercia(subida = 1.1, descida = 2.4) {
  let vel = 0, ang = 0;
  return (alvo, anim) => {
    const dt = Math.min(.1, anim?.dt ?? .016);
    vel += (alvo - vel) * (1 - Math.exp(-dt / (Math.abs(alvo) > Math.abs(vel) ? subida / 3 : descida / 3)));
    if (Math.abs(vel) < .004 && !alvo) vel = 0;
    ang = anim?.frameFixo != null ? anim.t * alvo : ang + vel * dt;
    return ang;
  };
}

/** Engrenagem de dentes retos com alívios e cubo. Eixo em z. */
export function engrenagem({ raio = .2, espessura = .06, dentes = 22, chave = 'ferro', cor = null, furos = 5 }) {
  const g = new THREE.Group(), forma = new THREE.Shape(), alt = raio * .11, rb = raio - alt;
  for (let i = 0; i < dentes; i++) {
    const a = i / dentes * TAU, p = TAU / dentes;
    for (const [f, r] of [[0, rb], [.22, rb], [.36, raio], [.62, raio], [.78, rb]]) { const x = Math.cos(a + f * p) * r, y = Math.sin(a + f * p) * r; if (!i && !f) forma.moveTo(x, y); else forma.lineTo(x, y); }
  }
  forma.closePath();
  if (furos && raio > .1) for (let i = 0; i < furos; i++) { const a = (i + .5) / furos * TAU, f = new THREE.Path(); f.absarc(Math.cos(a) * raio * .56, Math.sin(a) * raio * .56, raio * .17, 0, TAU, true); forma.holes.push(f); }
  const b = Math.min(espessura * .14, .006), geo = new THREE.ExtrudeGeometry(forma, { depth: espessura - b * 2, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 1, curveSegments: 8 });
  geo.translate(0, 0, -espessura / 2 + b);
  g.add(malha(geo, chave, cor));
  const cubo = malha(new THREE.CylinderGeometry(raio * .26, raio * .26, espessura * 1.5, 20), 'inoxEscuro'); cubo.rotation.x = Math.PI / 2; g.add(cubo);
  return g;
}

/** Parafusos sextavados com arruela, em lote. `lugares` = [x, y, z, eixo]; eixo 'x' | 'y' | 'z'. */
export function parafusos(lugares, r = .014, chave = 'inox') {
  const perfil = [[0, 1.3], [.5, 1.26], [.92, 1.05], [1, .9], [1, .25], [1.45, .22], [1.5, 0], [0, 0]].map(([a, y]) => new THREE.Vector2(a * r, y * r));
  const m = malha(new THREE.LatheGeometry(perfil, 6), chave), inst = new THREE.InstancedMesh(m.geometry, m.material, lugares.length), o = new THREE.Object3D();
  inst.userData = { ...m.userData };
  lugares.forEach(([x, y, z, eixo = 'y', s = 1], i) => { o.position.set(x, y, z); o.rotation.set(eixo === 'z' ? s * Math.PI / 2 : 0, i * .7, eixo === 'x' ? -s * Math.PI / 2 : 0, 'ZXY'); o.updateMatrix(); inst.setMatrixAt(i, o.matrix); });
  inst.castShadow = false;
  inst.computeBoundingSphere();
  return inst;
}

/** Plaqueta de latão gravada, presa por rebites. Olha para +z. */
export function plaqueta(texto, { w = .22, h = .09, sub = '' } = {}) {
  const g = new THREE.Group();
  g.add(malha(new THREE.BoxGeometry(w, h, .008), 'latao'));
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w);
    const x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height);
    x.fillStyle = 'rgba(38,24,10,.86)'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.strokeStyle = 'rgba(38,24,10,.55)'; x.lineWidth = 5; x.strokeRect(18, 16, c.width - 36, c.height - 32);
    x.font = `600 ${Math.round(c.height * (sub ? .32 : .4))}px Georgia, serif`; x.fillText(texto, c.width / 2, c.height * (sub ? .4 : .52), c.width - 70);
    if (sub) { x.font = `400 ${Math.round(c.height * .17)}px Georgia, serif`; x.fillText(sub, c.width / 2, c.height * .7, c.width - 70); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const f = new THREE.Mesh(new THREE.PlaneGeometry(w * .97, h * .95), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: .8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }));
    f.position.z = .0045; f.userData.solto = true; g.add(f);
  }
  g.add(parafusos([[-w * .44, -h * .38, .004, 'z'], [w * .44, -h * .38, .004, 'z'], [-w * .44, h * .38, .004, 'z'], [w * .44, h * .38, .004, 'z']], .0042, 'latao'));
  return g;
}

/** Motor elétrico aletado: carcaça, defletor da ventoinha, caixa de ligação, pés e olhal. Eixo em x, saída para +x. */
export function motorEletrico({ raio = .135, comprimento = .4, cor = 0x255b8a, pes = true } = {}) {
  const g = new THREE.Group(), R = raio, L = comprimento;
  const deitado = (perfil, chave, c, seg = 36) => { const m = malha(new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), seg), chave, c); m.rotation.z = -Math.PI / 2; g.add(m); return m; };
  deitado([[0, -L * .34], [R * .84, -L * .34], [R * .86, -L * .3], [R * .86, L * .36], [R * .92, L * .37], [R * .95, L * .41], [R * .8, L * .47], [R * .42, L * .5], [R * .3, L * .54], [0, L * .54]], 'pintura', cor);
  // Aletas longitudinais: uma malha só
  const n = 26, al = malha(new THREE.BoxGeometry(L * .62, R * .17, R * .042), 'pintura', cor), inst = new THREE.InstancedMesh(al.geometry, al.material, n), o = new THREE.Object3D();
  inst.userData = { ...al.userData };
  for (let i = 0; i < n; i++) { const a = i / n * TAU; o.position.set(L * .03, Math.cos(a) * R * .92, Math.sin(a) * R * .92); o.rotation.set(-a, 0, 0); o.rotation.x = a; o.updateMatrix(); inst.setMatrixAt(i, o.matrix); }
  inst.computeBoundingSphere(); g.add(inst);
  // Defletor traseiro com grelha
  deitado([[R * .2, -L * .52], [R * .94, -L * .52], [R, -L * .5], [R, -L * .3], [R * .93, -L * .28]], 'plasticoEscuro', 0x2b3038);
  for (let i = 1; i < 4; i++) { const t = malha(new THREE.TorusGeometry(R * (.24 + i * .19), R * .022, 5, 28), 'inoxEscuro'); t.rotation.y = Math.PI / 2; t.position.x = -L * .522; g.add(t); }
  const caixaL = malha(new THREE.BoxGeometry(R * .82, R * .5, R * .74), 'pintura', cor); caixaL.position.set(0, R * 1.18, 0); g.add(caixaL);
  const tampa = malha(new THREE.BoxGeometry(R * .88, R * .07, R * .8), 'inoxEscuro'); tampa.position.set(0, R * 1.45, 0); g.add(tampa);
  const prensa = malha(new THREE.CylinderGeometry(R * .11, R * .11, R * .22, 12), 'latao'); prensa.rotation.x = Math.PI / 2; prensa.position.set(0, R * 1.18, R * .44); g.add(prensa);
  if (pes) for (const x of [-L * .16, L * .24]) { const p = malha(new THREE.BoxGeometry(L * .16, R * .16, R * 2.1), 'pintura', cor); p.position.set(x, -R * 1.02, 0); g.add(p); }
  const eixo = malha(new THREE.CylinderGeometry(R * .16, R * .16, L * .24, 16), 'inox'); eixo.rotation.z = Math.PI / 2; eixo.position.x = L * .62; g.add(eixo);
  const pl = plaqueta('MOTOR', { w: R * .9, h: R * .42, sub: '220/380 V' }); pl.position.set(L * .05, R * .3, R * 1.02); g.add(pl);
  return g;
}

/** Lateral de ferro fundido: perfil em A com arco, nervura e janelas de alívio. Plano xy, espessura em z. */
export function lateralFundida({ w = .95, h = 1.25, e = .12, chave = 'pinturaVerde', cor = null }) {
  const g = new THREE.Group(), a = w / 2, f = new THREE.Shape();
  f.moveTo(-a, 0); f.lineTo(a, 0); f.lineTo(a * .96, h * .1);
  f.quadraticCurveTo(a * .66, h * .34, a * .74, h * .6); f.quadraticCurveTo(a * .78, h * .86, a * .4, h * .93); f.quadraticCurveTo(a * .3, h, 0, h);
  f.quadraticCurveTo(-a * .3, h, -a * .4, h * .93); f.quadraticCurveTo(-a * .78, h * .86, -a * .74, h * .6); f.quadraticCurveTo(-a * .66, h * .34, -a * .96, h * .1);
  f.closePath();
  const janela = (x, y, rx, ry) => { const p = new THREE.Path(); p.absellipse(x, y, rx, ry, 0, TAU, true); f.holes.push(p); };
  janela(0, h * .2, a * .4, h * .105);
  const b = Math.min(.016, e * .18), geo = new THREE.ExtrudeGeometry(f, { depth: e - b * 2, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 2, curveSegments: 14 });
  geo.translate(0, 0, -e / 2 + b);
  g.add(malha(geo, chave, cor));
  // Nervura saliente acompanhando o contorno
  const pts = f.getSpacedPoints(54).slice(0, -1).map((p) => new THREE.Vector3(p.x * .9, h * .04 + p.y * .915, 0)), curva = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', .2);
  for (const z of [-e / 2, e / 2]) { const t = malha(new THREE.TubeGeometry(curva, 90, .012, 6, true), chave, cor); t.position.z = z; g.add(t); }
  return g;
}

// ---------------- fogo ----------------
let geoChama = null;
function chamaGeo() {
  if (geoChama) return geoChama;
  const perfil = [[.0, 0], [.55, .02], [.92, .14], [1, .27], [.86, .45], [.58, .66], [.3, .84], [.1, .96], [0, 1]].map(([r, y]) => new THREE.Vector2(r, y));
  geoChama = new THREE.LatheGeometry(perfil, 10);
  const p = geoChama.attributes.position, cor = [];
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); cor.push(1, 1, 1, Math.max(0, 1 - y) ** .8 * Math.min(1, .35 + y * 3)); }
  geoChama.setAttribute('color', new THREE.Float32BufferAttribute(cor, 4));
  return geoChama;
}
const matChama = (cor, op) => new THREE.MeshBasicMaterial({ color: cor, vertexColors: true, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.FrontSide, fog: false });

/** Labaredas em três camadas (base azul, corpo laranja, miolo claro) com brasas e clarão. Uma chamada por camada. */
export function labaredas({ raio = .4, getPotencia = () => 0, lenha = true }) {
  const g = grupo('Labaredas'), lugares = [];
  for (const [r, n, s] of [[raio * .74, 15, 1], [raio * .4, 9, 1.15], [0, 1, 1.3]]) for (let i = 0; i < n; i++) { const a = (i / n + r) * TAU; lugares.push([Math.cos(a) * r, Math.sin(a) * r, s * (.82 + (i * 37 % 10) / 28), i * 1.93 + r * 40]); }
  const camadas = [[0x2560d8, .3, 1.15, .4], [0xff5a14, .3, 1, 1], [0xffb84d, .3, .5, .6]].map(([cor, op, larg, alt]) => {
    const m = new THREE.InstancedMesh(chamaGeo(), matChama(cor, op), lugares.length);
    Object.assign(m, { castShadow: false, frustumCulled: false, renderOrder: 4 }); m.userData.ignorarRaio = true; g.add(m);
    return { m, larg, alt };
  });
  const brasas = [];
  if (lenha) for (let i = 0; i < 16; i++) { const a = i * 2.4, r = raio * .74 * Math.sqrt((i + .5) / 16), b = malha(new THREE.DodecahedronGeometry(raio * .1, 0), 'brasa', 0xff5a1f); b.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); b.rotation.set(i, i * 2, 0); b.scale.setScalar(.7 + (i % 4) * .16); b.castShadow = false; b.material = b.material.clone(); delete b.userData.matKey; g.add(b); brasas.push(b); }
  const o = new THREE.Object3D();
  aoAtualizar(g, (anim) => {
    const p = Math.max(0, Math.min(1, getPotencia())), t = anim?.t ?? 0;
    for (const { m, larg, alt } of camadas) {
      m.visible = p > .01;
      if (!m.visible) continue;
      lugares.forEach(([x, z, s, f], i) => {
        const sopro = .78 + .2 * Math.sin(t * 11 + f) + .13 * Math.sin(t * 23.7 + f * 2.3) + .08 * Math.sin(t * 41 + f), h = raio * (.34 + p * .72) * s * sopro * alt;
        o.position.set(x + Math.sin(t * 6 + f) * raio * .02, 0, z + Math.cos(t * 5.2 + f) * raio * .02);
        o.rotation.set(Math.sin(t * 4.4 + f) * .1 - x * .22, f, Math.cos(t * 3.8 + f) * .1 + z * .22);
        const w = raio * .12 * s * larg * (.75 + p * .4) * (1.15 - sopro * .18);
        o.scale.set(w, h, w); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
      });
      m.instanceMatrix.needsUpdate = true;
    }
    brasas.forEach((b, i) => { const v = p > .01 ? 1.1 + p * 1.5 + Math.sin(t * 3 + i * 1.7) * .5 : .04; b.material.emissiveIntensity = v; b.material.color.setHex(p > .01 ? 0xff5a1f : 0x2a1f1b); });
  });
  return g;
}
