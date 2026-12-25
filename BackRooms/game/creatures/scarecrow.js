// =============================================================================
// game/creatures/scarecrow.js — O Espantalho (Nível 10): saco de estopa na cabeça,
// roupa velha recheada de palha, uma estaca no lugar das pernas. Só anda quando
// ninguém olha; cada vez que você olha de novo, a pose mudou um pouco — e os braços
// estão mais perto. Parado, é igual aos espantalhos de enfeite da plantação
// (buildScarecrow é usado nos dois).
// =============================================================================
import * as THREE from 'three';
import { loft, Limb, strands, clamp, disposeTree } from './kit.js';
import { makeCanvas, ctx2d, mulberry32, toTexture } from '../../engine/textures/util.js';

const _t = new THREE.Vector3();
const _p = new THREE.Vector3();

function weave(base, line, seed, patches = 0) {
  const S = 256;
  const c = makeCanvas(S, S);
  const k = ctx2d(c);
  const rng = mulberry32(seed);
  k.fillStyle = base;
  k.fillRect(0, 0, S, S);
  for (let i = 0; i < S; i += 4) {
    k.fillStyle = line;
    k.globalAlpha = 0.25 + rng() * 0.3;
    k.fillRect(i, 0, 1.6, S);
    k.fillRect(0, i, S, 1.6);
  }
  k.globalAlpha = 1;
  for (let i = 0; i < 60; i++) {
    k.fillStyle = `rgba(30,20,8,${rng() * 0.16})`;
    k.beginPath();
    k.ellipse(rng() * S, rng() * S, 6 + rng() * 26, 5 + rng() * 20, rng() * 3, 0, 7);
    k.fill();
  }
  for (let i = 0; i < patches; i++) {
    const x = rng() * 200;
    const y = rng() * 200;
    k.fillStyle = ['#7a3b2a', '#3d4a5c', '#6b6238'][i % 3];
    k.fillRect(x, y, 34, 30);
    k.strokeStyle = '#1b140c';
    k.setLineDash([4, 4]);
    k.lineWidth = 2;
    k.strokeRect(x, y, 34, 30);
    k.setLineDash([]);
  }
  return toTexture(c, { srgb: true });
}

function faceTex() {
  const S = 256;
  const c = makeCanvas(S * 2, S);
  const k = ctx2d(c);
  k.drawImage(weave('#b69a63', '#5a4522', 7).image, 0, 0);
  k.drawImage(weave('#b69a63', '#5a4522', 8).image, S, 0);
  // rosto em u = 0,75: a frente (+Z) de um tubo que sobe
  const x = 384;
  k.fillStyle = '#0a0705';
  for (const s of [-1, 1]) {
    k.beginPath();
    k.ellipse(x + s * 30, 104, 15, 18, s * 0.2, 0, 7);
    k.fill();
  }
  k.strokeStyle = '#120b06';
  k.lineWidth = 5;
  k.beginPath();
  k.moveTo(x - 52, 158);
  k.quadraticCurveTo(x, 196, x + 52, 158);
  k.stroke();
  k.lineWidth = 3;
  for (let i = -4; i <= 4; i++) {
    const y = 158 + (1 - (i / 4.4) ** 2) * 19;
    k.beginPath();
    k.moveTo(x + i * 11 - 2, y - 11);
    k.lineTo(x + i * 11 + 3, y + 12);
    k.stroke();
  }
  return toTexture(c, { srgb: true });
}

export class Scarecrow {
  constructor({ seed = 10, still = false } = {}) {
    const rng = mulberry32(seed);
    this.root = new THREE.Group();
    this.body = new THREE.Group();
    this.root.add(this.body);
    const texs = [weave(['#4a5a6a', '#6a4038', '#5c5a3c'][seed % 3], '#1a1a1a', seed, 3), faceTex()];
    const cloth = new THREE.MeshStandardMaterial({ map: texs[0], roughness: 0.95, side: THREE.DoubleSide });
    const sack = new THREE.MeshStandardMaterial({ map: texs[1], roughness: 0.95 });
    cloth.userData.dispose = () => (texs[0].dispose(), cloth.dispose());
    sack.userData.dispose = () => (texs[1].dispose(), sack.dispose());
    const wood = new THREE.MeshStandardMaterial({ color: 0x5a4028, roughness: 0.9 });
    const rope = new THREE.MeshStandardMaterial({ color: 0x9a7c48, roughness: 0.9 });
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.03, 1.5, 8), wood);
    pole.position.y = 0.75;
    this.root.add(pole);
    const wrinkle = (u, t) => Math.sin(u * 19 + t * 8) * 0.05 + Math.sin(u * 37 - t * 21) * 0.03;
    const coat = new THREE.Mesh(loft([{ p: [0, 0.62, 0], rx: 0.26, ry: 0.2 }, { p: [0, 0.95, 0], rx: 0.17, ry: 0.13 }, { p: [0, 1.25, 0], rx: 0.21, ry: 0.15 }, { p: [0, 1.47, 0], rx: 0.17, ry: 0.11 }, { p: [0, 1.55, 0], rx: 0.07 }], { radial: 26, rings: 30, bump: wrinkle, uv: [2, 2] }), cloth);
    coat.castShadow = true;
    this.body.add(coat);
    const belt = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.014, 6, 22).rotateX(Math.PI / 2), rope);
    belt.scale.z = 0.8;
    belt.position.y = 0.95;
    this.body.add(belt);
    this.head = new THREE.Group();
    this.head.position.y = 1.56;
    this.body.add(this.head);
    const sackMesh = new THREE.Mesh(loft([{ p: [0, -0.02, 0], rx: 0.07 }, { p: [0, 0.06, 0.005], rx: 0.115, ry: 0.12 }, { p: [0, 0.17, 0.01], rx: 0.135, ry: 0.14 }, { p: [0, 0.27, 0], rx: 0.1 }, { p: [0, 0.32, -0.01], rx: 0.03 }], { radial: 26, rings: 24, bump: (u, t) => Math.sin(u * 12.56 * 2) * 0.03 * (1 - t), uv: [1, 1] }), sack);
    sackMesh.castShadow = true;
    this.head.add(sackMesh);
    const noose = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.012, 6, 18).rotateX(Math.PI / 2), rope);
    this.head.add(noose);
    // chapéu
    const hatM = new THREE.MeshStandardMaterial({ color: 0x2e2418, roughness: 0.95, side: THREE.DoubleSide });
    const brim = new THREE.Mesh(new THREE.RingGeometry(0.1, 0.27, 28, 2).rotateX(-Math.PI / 2), hatM);
    const P = brim.geometry.attributes.position;
    for (let i = 0; i < P.count; i++) P.setY(i, Math.sin(Math.atan2(P.getZ(i), P.getX(i)) * 2 + 1) * 0.03 * (Math.hypot(P.getX(i), P.getZ(i)) / 0.27) - 0.02);
    brim.geometry.computeVertexNormals();
    const crown = new THREE.Mesh(loft([{ p: [0, -0.02, 0], rx: 0.125 }, { p: [0, 0.08, 0], rx: 0.115 }, { p: [0.02, 0.19, -0.02], rx: 0.07 }, { p: [0.05, 0.25, -0.04], rx: 0.015 }], { radial: 16, rings: 14 }), hatM);
    const hat = new THREE.Group();
    hat.add(brim, crown);
    hat.position.set(0, 0.27, 0);
    hat.rotation.set(-0.1, 0, 0.12);
    this.head.add(hat);
    // braços recheados, com palha nas pontas
    const straw = (n, len, y) => strands({ n, len, w: 0.004, color: 0xc9a545, rng, at: (p) => p.set((rng() - 0.5) * 0.07, y, (rng() - 0.5) * 0.07), dir: (d) => d.set((rng() - 0.5) * 1.2, -1, (rng() - 0.5) * 1.2).normalize() });
    this.arms = [];
    for (const s of [-1, 1]) {
      const l = new Limb({ a: 0.36, b: 0.36, r: [0.075, 0.062, 0.05, 0.055, 0.05], mat: cloth, bump: (u, t) => Math.sin(t * 46 + u * 6) * 0.06 });
      l.mesh.position.set(s * 0.17, 1.42, 0);
      l.end.add(straw(46, 0.24, 0));
      const twig = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.004, 0.2, 5).translate(0, -0.1, 0), wood);
      l.end.add(twig);
      this.body.add(l.mesh);
      this.arms.push({ l, s });
    }
    const skirt = straw(110, 0.34, 0);
    skirt.scale.set(4.6, 1, 3.6);
    skirt.position.y = 0.66;
    this.body.add(skirt);
    this.neck = straw(60, 0.13, 0.02);
    this.head.add(this.neck);
    this.eyeMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
    this.eyes = [];
    for (const s of [-1, 1]) {
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 6), this.eyeMat);
      e.position.set(s * 0.047, 0.212, 0.134);
      this.head.add(e);
      this.eyes.push(e);
    }
    this.eyeY = 1.72;
    this.near = 0;
    this.k = rng() * 6;
    this._arms(0);
    this.still = still;
  }

  /** near 0 = braços abertos na cruz; 1 = esticados para a frente. */
  _arms(near) {
    for (const { l, s } of this.arms) {
      const m = l.mesh.position;
      const w = Math.sin(this.k * 3 + s) * 0.06;
      _t.set(m.x + s * (0.7 * (1 - near) + 0.02), m.y + w - 0.02 - near * 0.05, 0.68 * near);
      l.solve(_t, _p.set(0, -1, -0.2));
      l.end.rotation.set(0, 0, 0);
    }
  }

  update(dt, e, { dist, t }) {
    // congelado: nada se mexe (nem a palha); a pose só muda enquanto ninguém vê
    if (e.observed) return 0;
    this.k += dt * 2.5;
    this.near = clamp(1.15 - dist / 7, 0, 1) * ((e.alert || 0) > 0.2 || e.state === 'chase' ? 1 : 0.15);
    this._arms(this.near);
    const v = e.curSpeed || 0;
    const hop = Math.abs(Math.sin(t * 9)) * clamp(v / 2, 0, 1);
    this.root.position.y = hop * 0.16;
    this.body.rotation.set(0.05 + this.near * 0.14, Math.sin(this.k) * 0.12, Math.sin(this.k * 1.7) * 0.07);
    this.head.rotation.set(0.1 - this.near * 0.1, Math.sin(this.k * 0.7) * 0.5 * (1 - this.near), Math.sin(this.k * 1.3) * 0.35);
    this.eyeMat.color.setRGB(this.near * 3, this.near * 0.4, 0);
    return hop < 0.05 && v > 0.3 ? 1 : 0;
  }

  dispose() {
    disposeTree(this.root);
  }
}
