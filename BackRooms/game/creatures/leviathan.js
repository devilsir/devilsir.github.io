// =============================================================================
// game/creatures/leviathan.js — A Coisa do Nível 7: uns catorze metros de corpo que
// segue o próprio rastro, embaixo d'água. Quase sempre só dá para ver as duas luzes.
//   e.depth  m abaixo da superfície (sobe para atacar; engine/entity/traits.js)
// =============================================================================
import * as THREE from 'three';
import { loft, fleshMaterial, teeth, clamp, damp, disposeTree } from './kit.js';
import { mulberry32 } from '../../engine/textures/util.js';

const LEN = 14;
const N = 26;
const _m = new THREE.Matrix4();
const _x = new THREE.Vector3();
const _y = new THREE.Vector3();
const _z = new THREE.Vector3();
const _p = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);

export class Leviathan {
  constructor({ seed = 7 } = {}) {
    const rng = mulberry32(seed);
    this.root = new THREE.Group(); // em coordenadas do mundo (ver update)
    const skin = fleshMaterial({ base: '#2b3a3c', dark: '#0a1012', vein: 'rgba(120,170,160,0.16)', seed: 7, rough: 0.28, repeat: [3, 10] });
    const belly = new THREE.MeshStandardMaterial({ color: 0x6a1a22, roughness: 0.2, side: THREE.DoubleSide });
    const secs = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      const r = 0.72 * Math.sin(Math.min(1, t * 3.2 + 0.28) * Math.PI * 0.5) * (1 - t ** 1.7) + 0.02;
      secs.push({ p: [0, 0, -t * LEN], rx: r, ry: r * 1.08 });
    }
    const g = loft(secs, { radial: 22, rings: 90, uv: [1, 1], bump: (u, t) => Math.sin(t * 190) * 0.025 + Math.exp(-((u - 0.75) ** 2) / 0.0006) * 0.22 * (0.6 + 0.4 * Math.sin(t * 90)) });
    const P = g.attributes.position;
    const si = new Uint16Array(P.count * 4);
    const sw = new Float32Array(P.count * 4);
    for (let i = 0; i < P.count; i++) {
      const f = clamp((-P.getZ(i) / LEN) * (N - 1), 0, N - 1.001);
      const a = Math.floor(f);
      si.set([a, Math.min(N - 1, a + 1), 0, 0], i * 4);
      sw.set([1 - (f - a), f - a, 0, 0], i * 4);
    }
    g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4));
    g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
    this.bones = Array.from({ length: N }, (_, i) => {
      const b = new THREE.Bone();
      b.position.z = (-i / (N - 1)) * LEN;
      b.updateMatrixWorld(true);
      return b;
    });
    this.mesh = new THREE.SkinnedMesh(g, skin);
    this.bones.forEach((b) => this.mesh.add(b));
    this.mesh.bind(new THREE.Skeleton(this.bones), new THREE.Matrix4());
    this.mesh.frustumCulled = false;
    this.root.add(this.mesh);
    // cabeça: focinho rombudo, mandíbula, lanternas
    this.head = new THREE.Group();
    this.root.add(this.head);
    this.head.add(new THREE.Mesh(loft([{ p: [0, 0.02, -0.5], rx: 0.5, ry: 0.5 }, { p: [0, 0.12, 0.1], rx: 0.6, ry: 0.5 }, { p: [0, 0.16, 0.7], rx: 0.5, ry: 0.3 }, { p: [0, 0.12, 1.15], rx: 0.22, ry: 0.12 }], { radial: 24, rings: 30, bump: (u, t) => Math.sin(u * 50) * 0.012 }), skin));
    this.jaw = new THREE.Group();
    this.jaw.position.set(0, -0.12, -0.1);
    this.jaw.add(new THREE.Mesh(loft([{ p: [0, 0, 0], rx: 0.42, ry: 0.2 }, { p: [0, -0.08, 0.6], rx: 0.44, ry: 0.16 }, { p: [0, 0, 1.2], rx: 0.18, ry: 0.07 }], { radial: 20, rings: 20 }), skin));
    this.head.add(this.jaw);
    const maw = new THREE.Mesh(loft([{ p: [0, 0, -0.3], rx: 0.3, ry: 0.2 }, { p: [0, 0, 0.5], rx: 0.4, ry: 0.12 }, { p: [0, 0.03, 1.05], rx: 0.16, ry: 0.03 }], { radial: 16, rings: 14 }), belly);
    this.head.add(maw);
    const bone = new THREE.MeshStandardMaterial({ color: 0xcfd6c4, roughness: 0.25 });
    for (const [parent, y, dir, z0] of [[this.head, -0.02, -1, 1.1], [this.jaw, 0.1, 1, 1.12]]) {
      for (let i = 0; i < 22; i++) {
        const s = i % 2 ? 1 : -1;
        const k = Math.floor(i / 2) / 10;
        const l = 0.13 + rng() * 0.2;
        const c = new THREE.Mesh(new THREE.ConeGeometry(0.022, l, 6).translate(0, l / 2, 0), bone);
        if (dir < 0) c.rotation.x = Math.PI;
        c.rotation.z = s * 0.14 * dir * -1;
        c.position.set(s * (0.14 + Math.sin(k * 1.9) * 0.28), y, z0 - k * 0.95);
        parent.add(c);
      }
    }
    this.lamps = [];
    this.lampMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 1, 1), fog: false });
    for (const s of [-1, 1]) {
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 10), this.lampMat);
      e.position.set(s * 0.42, 0.42, 0.38);
      this.head.add(e);
      this.lamps.push(e);
    }
    this.fins = [];
    const fin = new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(1.1, -0.5), new THREE.Vector2(0.9, -0.75), new THREE.Vector2(0, -0.6)])).rotateX(-Math.PI / 2);
    const finM = new THREE.MeshStandardMaterial({ color: 0x1d2a2c, roughness: 0.35, side: THREE.DoubleSide });
    for (const s of [-1, 1]) {
      const f = new THREE.Mesh(fin, finM);
      f.scale.x = s;
      this.root.add(f);
      this.fins.push({ f, s });
    }
    this.trail = [];
    this.eyeY = 0.2;
    this.open = 0.1;
  }

  update(dt, e, { chasing, t }) {
    // a raiz desfaz a posição/rumo do grupo: o corpo vive em coordenadas do mundo
    const g = e.group;
    g.updateMatrix();
    this.root.matrixAutoUpdate = false;
    this.root.matrix.copy(g.matrix).invert();
    this.root.matrixWorldNeedsUpdate = true;
    const y = -(e.depth ?? 2.2) + Math.sin(t * 0.7) * 0.12;
    _p.set(e.pos.x, y, e.pos.z);
    const tr = this.trail;
    if (!tr.length || tr[0].distanceToSquared(_p) > 9) {
      tr.length = 0;
      for (let i = 0; i < 90; i++) tr.push(new THREE.Vector3(e.pos.x - Math.sin(e.heading) * i * 0.18, y - i * 0.01, e.pos.z - Math.cos(e.heading) * i * 0.18));
    }
    if (tr[0].distanceTo(_p) > 0.16) {
      tr.unshift(_p.clone());
      if (tr.length > 130) tr.pop();
    }
    // distribui os ossos ao longo do rastro, com ondulação
    const gap = LEN / (N - 1);
    let k = 0;
    let acc = 0;
    let prev = _p.clone();
    const pts = [_p.clone()];
    for (let i = 1; i < N; i++) {
      const want = i * gap;
      while (k < tr.length && acc + prev.distanceTo(tr[k]) < want) {
        acc += prev.distanceTo(tr[k]);
        prev = tr[k++];
      }
      const next = tr[Math.min(k, tr.length - 1)];
      const d = prev.distanceTo(next) || 1;
      const q = prev.clone().lerp(next, clamp((want - acc) / d, 0, 1));
      if (k >= tr.length) q.copy(tr[tr.length - 1]).addScaledVector(_x.subVectors(tr[tr.length - 1], tr[tr.length - 4] || _p).normalize(), want - acc);
      pts.push(q);
    }
    const wave = chasing ? 3.4 : 1.6;
    for (let i = 1; i < N; i++) {
      const a = pts[i - 1];
      const b = pts[Math.min(N - 1, i + 1)];
      _z.subVectors(a, b).normalize();
      _x.crossVectors(UP, _z).normalize();
      pts[i].addScaledVector(_x, Math.sin(t * wave - i * 0.55) * 0.28 * Math.min(1, i / 6));
      pts[i].y += Math.sin(t * wave * 0.6 - i * 0.4) * 0.14 * Math.min(1, i / 6);
    }
    for (let i = 0; i < N; i++) {
      const a = pts[Math.max(0, i - 1)];
      const b = pts[Math.min(N - 1, i + 1)];
      _z.subVectors(a, b).normalize();
      _x.crossVectors(UP, _z).normalize();
      _y.crossVectors(_z, _x);
      _m.makeBasis(_x, _y, _z);
      this.bones[i].quaternion.setFromRotationMatrix(_m);
      this.bones[i].position.copy(pts[i]);
    }
    this.head.position.copy(pts[0]);
    this.head.quaternion.copy(this.bones[0].quaternion);
    this.head.rotateY(Math.sin(t * wave + 0.6) * 0.12);
    this.open = damp(this.open, (e.lungeT || 0) > 0 ? 1.1 : chasing ? 0.45 + Math.sin(t * 3) * 0.12 : 0.08, 6, dt);
    this.jaw.rotation.x = this.open;
    const b = chasing ? 7 : 2.4 + Math.sin(t * 0.8) * 0.8;
    this.lampMat.color.setRGB(b * 0.75, b, b * 0.8);
    for (const { f, s } of this.fins) {
      const o = this.bones[4];
      f.position.copy(o.position);
      f.quaternion.copy(o.quaternion);
      f.rotateZ(s * Math.sin(t * 1.4) * 0.35);
      f.translateX(s * 0.55);
    }
    e.flyY = -9; // nada de mancha de sombra no fundo
    return 0;
  }

  dispose() {
    disposeTree(this.root);
  }
}
