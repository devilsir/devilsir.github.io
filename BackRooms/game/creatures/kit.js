// =============================================================================
// game/creatures/kit.js — Ferramentas para esculpir e animar criaturas por código:
//   loft(seções, o)      carne contínua: seções { p, rx, ry } ao longo de um eixo,
//                        com relevo (o.bump(u, v)) — corpos, cabeças, caudas
//   Limb                 membro com pele contínua e 2 ossos: solve(alvo, polo)
//                        dobra joelho/cotovelo sozinho (cinemática inversa)
//   Stepper              patas que fincam no chão e dão o passo quando ficam para trás
//   fleshMaterial(o)     pele/couro com manchas, veias e relevo
//   strands(o)           fios (cabelo, palha) que balançam
//   mouthRing(o)         boca redonda cheia de dentes
// Coordenadas locais: +Z é a frente, +Y para cima, metros.
// =============================================================================
import * as THREE from 'three';
import { mulberry32, makeCanvas, ctx2d, FBM, toTexture, heightToNormalCanvas } from '../../engine/textures/util.js';

const _a = new THREE.Vector3();
const _b = new THREE.Vector3();
const _c = new THREE.Vector3();
const _n = new THREE.Vector3();
const _x = new THREE.Vector3();
const _y = new THREE.Vector3();
const _z = new THREE.Vector3();
const _k = new THREE.Vector3();
const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _q2 = new THREE.Quaternion();
export const clamp = THREE.MathUtils.clamp;
export const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
/** Tremor contínuo -1..1. */
export const shiver = (t, s = 0) => Math.sin(t * 31 + s) * 0.5 + Math.sin(t * 47.3 + s * 2.1) * 0.3 + Math.sin(t * 71.7 + s * 3.7) * 0.2;

/**
 * Tubo de seção variável, liso nas emendas.
 * @param {{p:number[], rx:number, ry?:number}[]} list
 * @param {{radial?:number, rings?:number, bump?:(u:number,v:number)=>number, uv?:[number,number], open?:boolean}} o
 *   open = sem tampa na última seção (bocas)
 */
export function loft(list, { radial = 14, rings = list.length * 5, bump = null, uv = [1, 2], open = false } = {}) {
  const curve = new THREE.CatmullRomCurve3(list.map((s) => new THREE.Vector3(...s.p)), false, 'centripetal');
  const n = list.length - 1;
  // cada seção fica no parâmetro uniforme i/n da curva
  const at = (t, k) => {
    const f = t * n;
    const i = Math.min(n - 1, Math.floor(f));
    const w = f - i;
    const s = w * w * (3 - 2 * w);
    const A = list[i][k] ?? list[i].rx;
    const B = list[i + 1][k] ?? list[i + 1].rx;
    return A + (B - A) * s;
  };
  const pos = [];
  const uvs = [];
  const idx = [];
  const tan = new THREE.Vector3();
  const side = new THREE.Vector3(1, 0, 0);
  const up = new THREE.Vector3();
  for (let r = 0; r <= rings; r++) {
    const t = r / rings;
    const c = curve.getPoint(t);
    curve.getTangent(t, tan);
    // eixo lateral transportado sem girar
    side.addScaledVector(tan, -side.dot(tan));
    if (side.lengthSq() < 1e-6) side.set(1, 0, 0);
    side.normalize();
    up.crossVectors(tan, side).normalize();
    const rx = at(t, 'rx');
    const ry = at(t, 'ry');
    for (let k = 0; k <= radial; k++) {
      const u = k / radial;
      const ang = u * Math.PI * 2;
      const d = 1 + (bump ? bump(u, t) : 0);
      _a.copy(c).addScaledVector(side, Math.cos(ang) * rx * d).addScaledVector(up, Math.sin(ang) * ry * d);
      pos.push(_a.x, _a.y, _a.z);
      uvs.push(u * uv[0], t * uv[1]);
    }
  }
  const w = radial + 1;
  for (let r = 0; r < rings; r++) for (let k = 0; k < radial; k++) {
    const i = r * w + k;
    idx.push(i, i + 1, i + w, i + 1, i + w + 1, i + w);
  }
  // pontas fechadas
  for (const [r, flip] of open ? [[0, true]] : [[0, true], [rings, false]]) {
    const c = curve.getPoint(r / rings);
    const ci = pos.length / 3;
    pos.push(c.x, c.y, c.z);
    uvs.push(0.5, r / rings);
    for (let k = 0; k < radial; k++) {
      const i = r * w + k;
      idx.push(...(flip ? [ci, i + 1, i] : [ci, i, i + 1]));
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  // emenda do tubo: iguala as normais das duas bordas
  const N = g.attributes.normal;
  for (let r = 0; r <= rings; r++) {
    const i = r * w;
    const j = i + radial;
    _n.fromBufferAttribute(N, i).add(_a.fromBufferAttribute(N, j)).normalize();
    N.setXYZ(i, _n.x, _n.y, _n.z);
    N.setXYZ(j, _n.x, _n.y, _n.z);
  }
  return g;
}

/** Membro: da origem do osso, desce em -Y até `a` (joelho) e mais `b` (pé/mão). */
export class Limb {
  /**
   * @param {{a:number, b:number, r:number[], mat:THREE.Material, bump?:Function, radial?:number}} o
   *   r = raios [começo, meio da coxa, joelho, meio da canela, fim]
   */
  constructor({ a, b, r, mat, bump = null, radial = 10, foot = null }) {
    this.a = a;
    this.b = b;
    const L = a + b;
    const g = loft(
      [
        { p: [0, r[0] * 0.5, 0], rx: r[0] * 0.55 },
        { p: [0, 0, 0], rx: r[0] },
        { p: [0, -a * 0.5, 0], rx: r[1] },
        { p: [0, -a, 0], rx: r[2] },
        { p: [0, -a - b * 0.45, 0], rx: r[3] },
        { p: [0, -L, 0], rx: r[4] },
      ],
      { radial, rings: 22, bump, uv: [1, L * 2] }
    );
    const P = g.attributes.position;
    const si = new Uint16Array(P.count * 4);
    const sw = new Float32Array(P.count * 4);
    const soft = Math.min(a, b) * 0.3;
    for (let i = 0; i < P.count; i++) {
      const w = THREE.MathUtils.smoothstep(-P.getY(i), a - soft, a + soft);
      si.set([0, 1, 0, 0], i * 4);
      sw.set([1 - w, w, 0, 0], i * 4);
    }
    g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4));
    g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
    this.upper = new THREE.Bone();
    this.lower = new THREE.Bone();
    this.lower.position.y = -a;
    this.end = new THREE.Bone();
    this.end.position.y = -b;
    this.upper.add(this.lower);
    this.lower.add(this.end);
    this.mesh = new THREE.SkinnedMesh(g, mat);
    this.mesh.add(this.upper);
    this.mesh.updateMatrixWorld(true);
    this.mesh.bind(new THREE.Skeleton([this.upper, this.lower]));
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = true;
    if (foot) this.end.add(foot);
    this.root = this.mesh;
  }

  /**
   * Leva a ponta até `target` (coordenadas do pai do membro), dobrando para o lado de `pole`.
   * `endQ` = orientação da ponta no espaço do pai (pé chato); null = segue a canela.
   */
  solve(target, pole, endQ = null) {
    const { a, b } = this;
    _a.subVectors(target, this.mesh.position);
    const d = clamp(_a.length(), Math.abs(a - b) + 0.01, (a + b) * 0.995);
    _a.normalize();
    _b.copy(pole).addScaledVector(_a, -pole.dot(_a));
    if (_b.lengthSq() < 1e-6) _b.set(0, 0, 1).addScaledVector(_a, -_a.z);
    _b.normalize();
    const cos = clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1);
    _k.copy(_a).multiplyScalar(a * cos).addScaledVector(_b, a * Math.sqrt(1 - cos * cos)); // joelho
    _x.crossVectors(_a, _b).normalize(); // eixo da dobra: o mesmo nos dois ossos (a pele não torce)
    this._basis(_y.copy(_k).normalize().negate(), _q);
    this.upper.quaternion.copy(_q);
    _c.copy(_a).multiplyScalar(d).sub(_k);
    this._basis(_y.copy(_c).normalize().negate(), _q2);
    this.lower.quaternion.copy(_q.invert().multiply(_q2));
    if (endQ) this.end.quaternion.copy(_q2.invert().multiply(endQ));
  }

  _basis(y, out) {
    _z.crossVectors(_x, y).normalize();
    out.setFromRotationMatrix(_m.makeBasis(_x, y, _z));
  }

  dispose() {
    this.mesh.geometry.dispose();
    this.mesh.skeleton.dispose();
  }
}

/**
 * Patas fincadas no chão. Cada pata tem uma "casa" (posição de repouso, local) e um
 * grupo: só um grupo por vez levanta. update() devolve os pontos do mundo em foot.p.
 */
export class Stepper {
  constructor(homes, { stride = 0.45, time = 0.22, lift = 0.16, groups = 2 } = {}) {
    this.feet = homes.map((h, i) => ({ home: new THREE.Vector3(h[0], 0, h[1]), group: h[2] ?? i % groups, p: new THREE.Vector3(), from: new THREE.Vector3(), to: new THREE.Vector3(), t: 1 }));
    Object.assign(this, { stride, time, lift, groups, turn: 0, fresh: true });
    this.vel = new THREE.Vector3();
    this.last = new THREE.Vector3();
    this.landed = 0; // patas que tocaram o chão neste quadro
  }

  update(dt, pos, yaw, y = 0) {
    this.landed = 0;
    const s = Math.sin(yaw);
    const c = Math.cos(yaw);
    if (this.fresh || this.last.distanceToSquared(pos) > 4) {
      for (const f of this.feet) {
        f.p.set(pos.x + f.home.x * c + f.home.z * s, y, pos.z - f.home.x * s + f.home.z * c);
        f.t = 1;
      }
      this.fresh = false;
      this.last.copy(pos);
    }
    _a.subVectors(pos, this.last).divideScalar(Math.max(dt, 1e-3));
    this.vel.lerp(_a, Math.min(1, dt * 8));
    this.last.copy(pos);
    const v = Math.hypot(this.vel.x, this.vel.z);
    const time = this.time / (1 + v * 0.22);
    const busy = this.feet.some((f) => f.t < 1);
    let worst = 0;
    for (const f of this.feet) {
      f.to.set(pos.x + f.home.x * c + f.home.z * s + this.vel.x * time * 1.15, y, pos.z - f.home.x * s + f.home.z * c + this.vel.z * time * 1.15);
      f.err = Math.hypot(f.to.x - f.p.x, f.to.z - f.p.z);
      if (f.t >= 1) worst = Math.max(worst, f.err);
    }
    if (!busy && worst > this.stride * (v > 0.3 ? 1 : 0.35)) {
      // o grupo mais atrasado dá o passo
      let best = 0;
      let g = 0;
      for (const f of this.feet) if (f.err > best) (best = f.err), (g = f.group);
      if (g === this.lastGroup && v > 0.3) g = (g + 1) % this.groups;
      this.lastGroup = g;
      for (const f of this.feet) if (f.group === g) (f.t = 0), f.from.copy(f.p);
    }
    for (const f of this.feet) {
      if (f.t >= 1) {
        f.p.y = y;
        continue;
      }
      f.t = Math.min(1, f.t + dt / time);
      const k = f.t * f.t * (3 - 2 * f.t);
      f.p.lerpVectors(f.from, f.to, k);
      f.p.y = y + Math.sin(f.t * Math.PI) * this.lift * (1 + v * 0.05);
      if (f.t >= 1) this.landed++;
    }
    this.speed = v;
  }
}

/** Pele: cor base, manchas escuras, veias e relevo. seed fixo = mesma textura sempre. */
export function fleshMaterial({ base = '#6a5148', dark = '#2a1a18', vein = 'rgba(90,20,30,0.25)', seed = 3, rough = 0.62, bump = 2.4, repeat = [2, 2], hair = 0, extra = {} } = {}) {
  const S = 256;
  const rng = mulberry32(seed);
  const c = makeCanvas(S, S);
  const k = ctx2d(c);
  k.fillStyle = base;
  k.fillRect(0, 0, S, S);
  const big = new FBM(rng, 4, 4);
  const fine = new FBM(rng, 32, 3);
  const D = new THREE.Color(dark);
  D.convertLinearToSRGB();
  const img = k.getImageData(0, 0, S, S);
  const h = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = (y * S + x) * 4;
    const g = clamp((big.sample(x / S, y / S) - 0.42) * 2.6, 0, 1);
    const f = fine.sample(x / S, y / S);
    for (let q = 0; q < 3; q++) img.data[i + q] = (img.data[i + q] * (1 - g * 0.8) + [D.r, D.g, D.b][q] * 255 * g * 0.8) * (0.8 + f * 0.4);
    h[y * S + x] = f * 0.7 + g * 0.3 + (hair ? Math.sin(x * 2.1 + big.sample(x / S, y / S) * 30) * hair : 0);
  }
  k.putImageData(img, 0, 0);
  k.strokeStyle = vein;
  for (let i = 0; i < 26; i++) {
    let x = rng() * S;
    let y = rng() * S;
    let a = rng() * 6.28;
    k.lineWidth = 0.6 + rng() * 1.6;
    k.beginPath();
    k.moveTo(x, y);
    for (let j = 0; j < 14; j++) {
      a += (rng() - 0.5) * 1.1;
      x += Math.cos(a) * 7;
      y += Math.sin(a) * 7;
      k.lineTo(x, y);
    }
    k.stroke();
  }
  const map = toTexture(c, { srgb: true });
  const normalMap = toTexture(heightToNormalCanvas(h, S, S, bump, true));
  for (const t of [map, normalMap]) t.repeat.set(...repeat);
  const m = new THREE.MeshStandardMaterial({ map, normalMap, roughness: rough, metalness: 0, ...extra });
  m.userData.dispose = () => (map.dispose(), normalMap.dispose(), m.dispose());
  return m;
}

/** Fios que balançam com o movimento (uniforms.uSway = vetor de arrasto). */
export function strands({ n = 120, len = 0.5, w = 0.012, color = 0x0a0808, at, dir, rng = Math.random, taper = true }) {
  const seg = 4;
  const pos = [];
  const k = [];
  const idx = [];
  const p = new THREE.Vector3();
  const d = new THREE.Vector3();
  const side = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    at(p, i, rng);
    dir(d, p, rng);
    side.set(d.z + (rng() - 0.5) * 0.4, 0, -d.x + (rng() - 0.5) * 0.4).normalize();
    const l = len * (0.55 + rng() * 0.6);
    const b0 = pos.length / 3;
    for (let s = 0; s <= seg; s++) {
      const t = s / seg;
      const ww = w * (taper ? 1 - t * 0.85 : 1);
      // o fio sai na direção d e cai com o peso
      const x = p.x + d.x * l * t * (1 - t * 0.45);
      const y = p.y + d.y * l * t * (1 - t * 0.5) - l * t * t * 0.62;
      const z = p.z + d.z * l * t * (1 - t * 0.45);
      pos.push(x - side.x * ww, y, z - side.z * ww, x + side.x * ww, y, z + side.z * ww);
      k.push(t, t);
      if (s < seg) idx.push(b0 + s * 2, b0 + s * 2 + 1, b0 + s * 2 + 2, b0 + s * 2 + 1, b0 + s * 2 + 3, b0 + s * 2 + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aT', new THREE.Float32BufferAttribute(k, 1));
  g.setIndex(idx);
  g.computeVertexNormals();
  const uniforms = { uTime: { value: 0 }, uSway: { value: new THREE.Vector3() } };
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.55, side: THREE.DoubleSide });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aT; uniform float uTime; uniform vec3 uSway;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        transformed += uSway * aT * aT;
        transformed.x += sin(uTime * 2.3 + position.y * 9.0 + position.z * 14.0) * 0.018 * aT;
        transformed.z += cos(uTime * 1.9 + position.x * 11.0) * 0.014 * aT;`);
  };
  m.customProgramCacheKey = () => 'strands';
  const mesh = new THREE.Mesh(g, m);
  mesh.castShadow = false;
  mesh.userData.uniforms = uniforms;
  return mesh;
}

/** Fileira de dentes finos em volta de um arco (radianos), apontando para dentro. */
export function teeth({ n = 18, r = 0.06, len = 0.03, from = 0, to = Math.PI * 2, color = 0xd8cfae, rng = Math.random, tilt = 0.5 }) {
  const g = new THREE.ConeGeometry(0.0055, 1, 5, 1).translate(0, 0.5, 0);
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.3 });
  const mesh = new THREE.InstancedMesh(g, m, n);
  const o = new THREE.Object3D();
  for (let i = 0; i < n; i++) {
    const a = from + ((i + 0.5) / n) * (to - from);
    o.position.set(Math.cos(a) * r, Math.sin(a) * r, 0);
    o.rotation.set(tilt * -Math.cos(a - Math.PI / 2), 0, a + Math.PI / 2 + (rng() - 0.5) * 0.3, 'ZYX');
    o.scale.set(1, len * (0.6 + rng() * 0.8), 1);
    o.updateMatrix();
    mesh.setMatrixAt(i, o.matrix);
  }
  return mesh;
}

/** Olho que brilha no escuro. */
export function glowEye(r = 0.02, color = [6, 6, 5]) {
  return new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(...color), fog: false }));
}

/** Descarta tudo o que um grupo de criatura criou. */
export function disposeTree(root) {
  root.traverse((o) => {
    if (o.geometry && !o.geometry.userData.keep) o.geometry.dispose();
    if (o.isInstancedMesh) o.dispose();
    if (o.isSkinnedMesh) o.skeleton.dispose();
    for (const m of [o.material].flat()) m && (m.userData.dispose ? m.userData.dispose() : m.dispose());
  });
}
