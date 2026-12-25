// =============================================================================
// game/creatures/moth.js — A Mariposa da Morte (Entidade 4), do tamanho de uma
// pessoa: corpo peludo, quatro asas com olhos pintados, antenas de pena, pernas
// penduradas. Paira perto do teto e mergulha na direção da luz.
// =============================================================================
import * as THREE from 'three';
import { loft, Limb, fleshMaterial, clamp, damp, disposeTree } from './kit.js';
import { toLocal } from './hound.js';
import { makeCanvas, ctx2d, mulberry32, toTexture } from '../../engine/textures/util.js';

const _t = new THREE.Vector3();
const _p = new THREE.Vector3();

/** Asa: veias, faixas e um "olho" para assustar. */
function wingTexture(hind) {
  const S = 256;
  const c = makeCanvas(S, S);
  const k = ctx2d(c);
  const rng = mulberry32(hind ? 41 : 40);
  k.save();
  k.beginPath();
  if (hind) {
    k.moveTo(4, 30);
    k.bezierCurveTo(120, 0, 250, 40, 236, 130);
    k.bezierCurveTo(226, 220, 120, 262, 60, 214);
    k.bezierCurveTo(20, 170, 8, 90, 4, 30);
  } else {
    k.moveTo(2, 178);
    k.bezierCurveTo(40, 80, 140, 0, 250, 14);
    k.bezierCurveTo(262, 60, 236, 130, 200, 170);
    k.bezierCurveTo(140, 232, 40, 244, 2, 206);
  }
  k.closePath();
  k.clip();
  const g = k.createLinearGradient(0, 0, S, S);
  g.addColorStop(0, '#6d5c48');
  g.addColorStop(0.5, '#4a3b2f');
  g.addColorStop(1, '#241b16');
  k.fillStyle = g;
  k.fillRect(0, 0, S, S);
  for (let i = 0; i < 9; i++) {
    k.strokeStyle = i % 2 ? 'rgba(214,196,160,0.28)' : 'rgba(20,12,8,0.45)';
    k.lineWidth = 5 + rng() * 8;
    k.beginPath();
    k.arc(-20, hind ? 40 : 200, 60 + i * 26, -1.6, 1.6);
    k.stroke();
  }
  k.strokeStyle = 'rgba(16,10,6,0.7)';
  k.lineWidth = 1.6;
  for (let i = 0; i < 9; i++) {
    k.beginPath();
    k.moveTo(2, hind ? 36 : 192);
    k.quadraticCurveTo(110, (hind ? 20 : 150) + i * 14 - 30, 250, i * 30);
    k.stroke();
  }
  const ex = hind ? 140 : 160;
  const ey = hind ? 116 : 96;
  for (const [r, col] of [[36, '#15100c'], [28, '#c9a24a'], [20, '#5a1c12'], [12, '#050303'], [4, '#fff3d0']]) {
    k.fillStyle = col;
    k.beginPath();
    k.arc(ex + (r === 4 ? -5 : 0), ey + (r === 4 ? -5 : 0), r, 0, 7);
    k.fill();
  }
  for (let i = 0; i < 2200; i++) {
    k.fillStyle = `rgba(${rng() < 0.5 ? '230,210,170' : '10,6,4'},${rng() * 0.16})`;
    k.fillRect(rng() * S, rng() * S, 1 + rng() * 2, 1);
  }
  k.restore();
  return toTexture(c, { srgb: true, wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping });
}

export class Moth {
  constructor({ seed = 4 } = {}) {
    const rng = mulberry32(seed);
    this.root = new THREE.Group();
    this.body = new THREE.Group();
    this.root.add(this.body);
    const fur = fleshMaterial({ base: '#7d6a52', dark: '#2a2018', vein: 'rgba(30,20,12,0.4)', seed: 31, rough: 0.95, bump: 6, hair: 0.35, repeat: [3, 3] });
    const pale = fleshMaterial({ base: '#b8a488', dark: '#6a563e', vein: 'rgba(60,40,20,0.3)', seed: 32, rough: 0.95, bump: 6, hair: 0.35, repeat: [3, 3] });
    const dark = new THREE.MeshStandardMaterial({ color: 0x1c1410, roughness: 0.5 });
    // tronco em pé, inclinado: tórax felpudo e abdome em anéis
    const thorax = new THREE.Mesh(loft([{ p: [0, 0.28, -0.03], rx: 0.07 }, { p: [0, 0.16, -0.02], rx: 0.155, ry: 0.165 }, { p: [0, 0, 0], rx: 0.17, ry: 0.18 }, { p: [0, -0.14, 0.0], rx: 0.11 }], { radial: 18, rings: 20 }), pale);
    const abdomen = new THREE.Mesh(loft([{ p: [0, -0.1, 0], rx: 0.09 }, { p: [0, -0.28, -0.04], rx: 0.14, ry: 0.15 }, { p: [0, -0.52, -0.1], rx: 0.125, ry: 0.13 }, { p: [0, -0.76, -0.12], rx: 0.07 }, { p: [0, -0.88, -0.1], rx: 0.015 }], { radial: 18, rings: 44, bump: (u, t) => Math.sin(t * 44) * 0.08 }), fur);
    thorax.castShadow = abdomen.castShadow = true;
    this.abdomen = new THREE.Group();
    this.abdomen.add(abdomen);
    this.body.add(thorax, this.abdomen);
    // tufos do pescoço
    const tuft = new THREE.InstancedMesh(new THREE.ConeGeometry(0.012, 0.13, 4).translate(0, 0.06, 0), pale, 150);
    const o = new THREE.Object3D();
    for (let i = 0; i < 150; i++) {
      const a = rng() * 6.283;
      const y = 0.08 + rng() * 0.18;
      o.position.set(Math.cos(a) * 0.13, y, Math.sin(a) * 0.14);
      o.rotation.set(Math.sin(a) * 1.5, 0, -Math.cos(a) * 1.5);
      o.scale.setScalar(0.7 + rng() * 0.7);
      o.updateMatrix();
      tuft.setMatrixAt(i, o.matrix);
    }
    this.body.add(tuft);
    // cabeça
    this.head = new THREE.Group();
    this.head.position.set(0, 0.32, 0.05);
    this.body.add(this.head);
    this.head.add(new THREE.Mesh(new THREE.SphereGeometry(0.1, 18, 14), pale));
    this.eyeMat = new THREE.MeshStandardMaterial({ color: 0x120a06, roughness: 0.08, emissive: new THREE.Color(1.5, 1.35, 0.7), emissiveIntensity: 0.5 });
    for (const s of [-1, 1]) {
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.056, 18, 14), this.eyeMat);
      e.position.set(s * 0.072, 0.015, 0.05);
      this.head.add(e);
      // antena de pena
      const ant = new THREE.Group();
      ant.position.set(s * 0.035, 0.08, 0.05);
      const pts = Array.from({ length: 9 }, (_, i) => new THREE.Vector3(s * i * 0.022, i * 0.034, i * 0.022 - i * i * 0.0012));
      ant.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 14, 0.0045, 5), dark));
      const barb = new THREE.InstancedMesh(new THREE.BoxGeometry(0.0022, 0.075, 0.0022).translate(0, 0.0375, 0), dark, 36);
      for (let i = 0; i < 36; i++) {
        const q = pts[Math.min(8, 1 + Math.floor(i / 4.6))];
        o.position.copy(q).addScaledVector(new THREE.Vector3(s * 0.022, 0.034, 0.012), (i % 4) / 4);
        o.rotation.set(i % 2 ? 1.1 : -1.1, 0, -s * 0.6);
        o.scale.setScalar(1 - i / 60);
        o.updateMatrix();
        barb.setMatrixAt(i, o.matrix);
      }
      ant.add(barb);
      this.head.add(ant);
    }
    // tromba enrolada
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.006, 6, 20, 5.6).rotateY(Math.PI / 2), dark);
    coil.position.set(0, -0.075, 0.09);
    this.head.add(coil);
    // asas: duas dobradiças de cada lado
    this.wings = [];
    for (const [hind, w, h, y] of [[false, 1.05, 0.95, 0.12], [true, 0.72, 0.8, -0.05]]) {
      const tex = wingTexture(hind);
      const mat = new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9 });
      mat.userData.dispose = () => (tex.dispose(), mat.dispose());
      for (const s of [-1, 1]) {
        const geo = new THREE.PlaneGeometry(w, h, 8, 6);
        const P = geo.attributes.position;
        for (let i = 0; i < P.count; i++) P.setXYZ(i, (P.getX(i) + w / 2) * s, P.getY(i) + (hind ? -h * 0.36 : h * 0.24), -(((P.getX(i) + w / 2) / w) ** 2) * 0.08);
        if (s < 0) for (let i = 0, ix = geo.index; i < ix.count; i += 3) { const a = ix.getX(i); ix.setX(i, ix.getX(i + 1)); ix.setX(i + 1, a); }
        geo.computeVertexNormals();
        const m = new THREE.Mesh(geo, mat);
        m.castShadow = true;
        const g = new THREE.Group();
        g.position.set(s * 0.06, y, -0.1);
        g.add(m);
        this.body.add(g);
        this.wings.push({ g, s, hind });
      }
    }
    // pernas penduradas
    this.legs = [];
    for (let i = 0; i < 6; i++) {
      const s = i % 2 ? -1 : 1;
      const row = Math.floor(i / 2);
      const l = new Limb({ a: 0.26, b: 0.36, r: [0.022, 0.016, 0.012, 0.01, 0.004], mat: dark, radial: 6 });
      l.mesh.position.set(s * 0.09, 0.04 - row * 0.07, 0.08);
      this.body.add(l.mesh);
      this.legs.push({ l, s, row });
    }
    this.eyeY = 1.75;
    this.flap = 0;
    this.y = 1.35;
    this.lean = 0;
  }

  update(dt, e, { dist, chasing, t }) {
    const v = e.curSpeed || 0;
    this.flap += dt * (chasing ? 21 : 13 + v * 2);
    const beat = Math.sin(this.flap);
    const near = chasing ? clamp(1 - (dist - 1.2) / 3, 0, 1) : 0;
    this.y = damp(this.y, 1.38 - near * 0.12 + Math.sin(t * 1.1) * 0.12, 3, dt);
    e.flyY = 0.5;
    this.lean = damp(this.lean, clamp(v * 0.16, 0, 0.75), 4, dt);
    this.body.position.set(Math.sin(t * 1.7) * 0.06, this.y - beat * 0.035, (e.lungeT || 0) * 0.6);
    this.body.rotation.set(this.lean + (e.lungeT || 0) - (e.painA || 0) * 0.6, Math.sin(t * 0.8) * 0.1, Math.sin(t * 2.1) * 0.06);
    this.abdomen.rotation.x = -this.lean * 0.5 + Math.sin(this.flap - 1) * 0.05;
    for (const w of this.wings) {
      const lag = w.hind ? 0.7 : 0;
      const a = Math.sin(this.flap - lag) * (w.hind ? 0.55 : 0.8) + (w.hind ? 0.15 : 0.1);
      w.g.rotation.set(0.15, -w.s * a, w.s * (w.hind ? -0.12 : 0.1 + Math.cos(this.flap - lag) * 0.08));
    }
    if (e.seePos) {
      toLocal(_p.copy(e.seePos).setY(1.5), e, _t);
      this.head.rotation.y = damp(this.head.rotation.y, (e.alert || 0) > 0.1 ? clamp(Math.atan2(_t.x, _t.z), -1, 1) : Math.sin(t * 0.6) * 0.4, 5, dt);
    }
    this.head.rotation.x = -this.lean * 0.8;
    this.eyeMat.emissiveIntensity = damp(this.eyeMat.emissiveIntensity, chasing ? 1.6 : 0.35, 4, dt);
    for (const { l, s, row } of this.legs) {
      const m = l.mesh.position;
      const g = near;
      _t.set(m.x + s * (0.16 + g * 0.05), m.y - 0.36 + row * 0.04 + g * 0.3, m.z + 0.12 - row * 0.12 + g * 0.42 + Math.sin(t * 3 + row + s) * 0.04);
      l.solve(_t, _p.set(s, 0.5, 0.2));
    }
    return 0;
  }

  dispose() {
    disposeTree(this.root);
  }
}
