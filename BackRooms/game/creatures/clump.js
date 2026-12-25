// =============================================================================
// game/creatures/clump.js — O Amontoado (Entidade 5): um nó de braços e pernas de
// gente, de tamanhos diferentes, em volta de uma boca. Anda com seis deles; os
// outros tateiam o ar. Antes de agarrar, o braço comprido recua (dá tempo de fugir).
//   e.windup 0..1  preparando o bote · e.grabAt  ponto (mundo) que o braço busca
//   e.asleep       dormindo: murcho, respirando, um braço largado no chão
// =============================================================================
import * as THREE from 'three';
import { loft, Limb, Stepper, fleshMaterial, teeth, clamp, damp, shiver, disposeTree } from './kit.js';
import { claw, toLocal } from './hound.js';
import { mulberry32 } from '../../engine/textures/util.js';

const _t = new THREE.Vector3();
const _p = new THREE.Vector3();
const _w = new THREE.Vector3();
const _q = new THREE.Quaternion();
const TONES = ['#a5877a', '#7d5a4a', '#5b3f35', '#b79a8c'];

export class Clump {
  constructor({ seed = 5 } = {}) {
    const rng = mulberry32(seed);
    this.root = new THREE.Group();
    this.body = new THREE.Group();
    this.root.add(this.body);
    const skins = TONES.map((c, i) => fleshMaterial({ base: c, dark: '#3a1a1c', vein: 'rgba(110,20,30,0.3)', seed: 20 + i, rough: 0.5 }));
    this.skins = skins;
    const nail = new THREE.MeshStandardMaterial({ color: 0x6b5a48, roughness: 0.4 });
    const gum = new THREE.MeshStandardMaterial({ color: 0x5a1016, roughness: 0.22, side: THREE.DoubleSide });
    // miolo: pedaços de tronco colados
    const lumps = Array.from({ length: 6 }, () => [rng(), rng(), 0.08 + rng() * 0.1]);
    const bump = (u, t) => {
      let s = Math.sin(u * 25 + t * 9) * 0.03;
      for (const [a, b, k] of lumps) {
        const du = Math.min(Math.abs(u - a), 1 - Math.abs(u - a));
        s += k * 3 * Math.exp(-(du * du + (t - b) ** 2) / 0.012);
      }
      return s;
    };
    const core = new THREE.Mesh(loft([{ p: [0, 0, -0.42], rx: 0.09 }, { p: [0, 0.03, -0.25], rx: 0.28, ry: 0.26 }, { p: [0, 0.02, 0], rx: 0.34, ry: 0.32 }, { p: [0, 0, 0.22], rx: 0.28, ry: 0.26 }, { p: [0, -0.01, 0.37], rx: 0.16, ry: 0.155 }], { radial: 28, rings: 34, bump: (u, t) => bump(u, t) * (1 - THREE.MathUtils.smoothstep(t, 0.75, 0.95)), open: true }), skins[0]);
    core.castShadow = true;
    this.body.add(core);
    for (let i = 0; i < 7; i++) {
      const a = rng() * 6.28;
      const b = (rng() - 0.5) * 2;
      const l = new THREE.Mesh(new THREE.SphereGeometry(0.1 + rng() * 0.09, 16, 12), skins[1 + (i % 3)]);
      l.position.set(Math.cos(a) * 0.23, Math.sin(a) * 0.2, b * 0.26);
      l.scale.set(1, 0.8 + rng() * 0.5, 1.2);
      this.body.add(l);
    }
    // boca: funil de carne com duas coroas de dentes
    this.mouth = new THREE.Group();
    this.mouth.position.set(0, -0.01, 0.37);
    this.body.add(this.mouth);
    const funnel = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.02, 0.34, 22, 6, false).rotateX(Math.PI / 2).translate(0, 0, -0.15), gum);
    gum.side = THREE.BackSide;
    const lip = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.042, 12, 30), skins[0]);
    lip.position.z = 0.005;
    const t1 = teeth({ n: 22, r: 0.145, len: 0.075, rng, tilt: 0.9 });
    const t2 = teeth({ n: 14, r: 0.1, len: 0.055, rng, tilt: 0.6 });
    t1.position.z = 0.035;
    t2.position.z = -0.05;
    this.jaws = new THREE.Group(); // as coroas de dentes abrem e fecham
    this.jaws.add(t1, t2);
    this.mouth.add(funnel, lip, this.jaws);
    // olhos espalhados, cada um olhando para um lado
    this.eyes = [];
    for (let i = 0; i < 5; i++) {
      const g = new THREE.Group();
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.03 + rng() * 0.015, 14, 10), new THREE.MeshStandardMaterial({ color: 0xd9cdb8, roughness: 0.15 }));
      const iris = new THREE.Mesh(new THREE.CircleGeometry(0.014, 14), new THREE.MeshStandardMaterial({ color: [0x3a5a4a, 0x4a3420, 0x2f4a6a][i % 3], roughness: 0.2 }));
      iris.position.z = ball.geometry.parameters.radius + 0.0008;
      const pupil = new THREE.Mesh(new THREE.CircleGeometry(0.006, 10), new THREE.MeshBasicMaterial({ color: 0 }));
      pupil.position.z = iris.position.z + 0.0006;
      ball.add(iris, pupil);
      g.add(ball);
      const a = 0.35 + (i / 5) * 3;
      g.position.set(Math.cos(a) * 0.335, Math.sin(a) * 0.315 + 0.02, 0.16 + rng() * 0.1);
      this.body.add(g);
      this.eyes.push({ ball, s: rng() * 9 });
    }
    // braços e pernas de andar
    const homes = [];
    this.legs = [];
    for (let i = 0; i < 6; i++) {
      const s = i % 2 ? -1 : 1;
      const row = Math.floor(i / 2) - 1; // -1 trás, 0, 1 frente
      const L = 0.44 + rng() * 0.14;
      const mat = skins[Math.floor(rng() * 4)];
      const r = 0.045 + rng() * 0.02;
      const l = new Limb({ a: L, b: L * (0.95 + rng() * 0.15), r: [r * 1.35, r, r * 0.75, r * 0.8, r * 0.5], mat });
      l.mesh.position.set(s * 0.2, 0.02, row * 0.2 + 0.02);
      l.end.add(claw(mat, nail, 1.05 + rng() * 0.25, 5));
      this.body.add(l.mesh);
      this.legs.push(l);
      homes.push([s * (0.56 + rng() * 0.12), row * 0.5 + (rng() - 0.5) * 0.12, (i + Math.floor(i / 2)) % 2]);
    }
    this.step = new Stepper(homes, { stride: 0.3, time: 0.17, lift: 0.15 });
    // os que tateiam o ar
    this.arms = [];
    for (let i = 0; i < 4; i++) {
      const mat = skins[Math.floor(rng() * 4)];
      const L = 0.26 + rng() * 0.14;
      const l = new Limb({ a: L, b: L, r: [0.05, 0.038, 0.03, 0.03, 0.02], mat });
      const a = 0.7 + (i / 3) * 1.75;
      l.mesh.position.set(Math.cos(a) * 0.2, Math.sin(a) * 0.2 + 0.03, (rng() - 0.5) * 0.4);
      l.end.add(claw(mat, nail, 0.95, 5));
      this.body.add(l.mesh);
      this.arms.push({ l, a, s: rng() * 9, L });
    }
    // o braço comprido
    this.long = new Limb({ a: 1.15, b: 1.2, r: [0.075, 0.05, 0.038, 0.04, 0.024], mat: skins[3] });
    this.long.mesh.position.set(0.05, 0.22, 0.05);
    this.long.end.add(claw(skins[3], nail, 1.7, 5));
    this.body.add(this.long.mesh);
    this.longAt = new THREE.Vector3(0.3, 0.5, -0.6);
    this.eyeY = 0.75;
    this.low = 0;
    this.gape = 0.4;
  }

  update(dt, e, { chasing, t }) {
    const st = this.step;
    st.update(dt, e.pos, e.heading);
    const sleep = e.asleep ? 1 : 0;
    this.low = damp(this.low, sleep * 0.3, 2.5, dt);
    const v = st.speed;
    const wind = e.windup || 0;
    this.body.position.set(shiver(t * 0.5) * 0.01, 0.6 - this.low + Math.sin(t * (sleep ? 1.1 : 3)) * 0.018 + Math.sin(t * 11) * 0.02 * clamp(v / 2, 0, 1), -wind * 0.18 + (e.lungeT || 0) * 0.5);
    this.body.rotation.set(-wind * 0.35 + (e.lungeT || 0) * 0.8 + Math.sin(t * 2.1) * 0.05, Math.sin(t * 1.3) * 0.12, Math.sin(t * 1.7 + 1) * 0.16 * (1 - sleep * 0.7));
    const pulse = 1 + Math.sin(t * (chasing ? 9 : 2.2)) * 0.025;
    this.body.scale.set(pulse, 2 - pulse, 1);
    this.gape = damp(this.gape, sleep ? 0.45 : chasing || wind > 0 ? 0.98 + Math.sin(t * 13) * 0.12 : 0.7 + Math.sin(t * 2.6) * 0.14, 7, dt);
    this.jaws.scale.set(this.gape, this.gape, 1);
    this.jaws.rotation.z = Math.sin(t * 1.5) * 0.4;
    for (const o of this.eyes) {
      o.ball.rotation.set(Math.sin(t * 0.7 + o.s) * 0.5, Math.sin(t * 0.9 + o.s * 2) * 0.7, 0);
      o.ball.scale.y = Math.sin(t * 0.8 + o.s) > 0.965 || sleep ? 0.12 : 1;
    }
    this.root.updateMatrixWorld();
    st.feet.forEach((f, i) => {
      toLocal(f.p, e, _t);
      _t.y += 0.035;
      this.body.worldToLocal(this.root.localToWorld(_t));
      const m = this.legs[i].mesh.position;
      this.legs[i].solve(_t, _p.set(m.x * 3, 1.6, m.z), _q.setFromEuler(new THREE.Euler(-this.body.rotation.x, Math.atan2(m.x, m.z + 0.2), 0)));
    });
    for (const o of this.arms) {
      const k = 1 - sleep * 0.75;
      const r = o.L * 1.65;
      _t.set(Math.cos(o.a + Math.sin(t * 1.9 + o.s) * 0.6) * r, (Math.sin(o.a) * r + Math.sin(t * 2.7 + o.s * 3) * 0.12) * k - sleep * 0.2, Math.sin(t * 2.2 + o.s * 2) * r * 0.8).add(o.l.mesh.position);
      o.l.solve(_t, _p.set(Math.cos(o.a + 1.4), Math.sin(o.a + 1.4), 0.3));
      o.l.end.rotation.set(Math.sin(t * 4 + o.s) * 0.6, 0, 0);
    }
    // braço comprido: largado (dormindo), erguido para trás (preparando), estendido (agarrando)
    if (e.grabAt && (e.lungeT > 0 || wind > 0.85)) {
      this.body.worldToLocal(this.root.localToWorld(toLocal(e.grabAt, e, _w)));
      _t.copy(_w);
    } else if (sleep) _t.set(0.5, -0.2, 1.4);
    else if (wind > 0) _t.set(0.5, 1.3, -1.0 - wind * 0.5);
    else _t.set(0.45 + Math.sin(t * 1.1) * 0.2, 0.95 + Math.sin(t * 1.7) * 0.15, 0.5 + Math.sin(t * 0.8) * 0.35);
    this.longAt.lerp(_t, Math.min(1, dt * (e.lungeT > 0 ? 22 : 5)));
    this.long.solve(this.longAt, _p.set(0.4, 1, -0.3));
    this.long.end.rotation.set(e.lungeT > 0 ? 0.3 : 1 + Math.sin(t * 3) * 0.3, 0, 0);
    return st.landed;
  }

  dispose() {
    disposeTree(this.root);
  }
}
