// =============================================================================
// game/creatures/crawler.js — O Rastejante das cavernas: branco, cego, seis patas,
// quase chato. Espera no teto e solta quando ouve alguém embaixo.
//   e.ceil 0..1   1 = pendurado no teto (altura e.ceilH) · 0 = no chão
// =============================================================================
import * as THREE from 'three';
import { loft, Limb, Stepper, fleshMaterial, clamp, damp, shiver, disposeTree } from './kit.js';
import { claw, toLocal } from './hound.js';
import { mulberry32 } from '../../engine/textures/util.js';

const _t = new THREE.Vector3();
const _p = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();

export class Crawler {
  constructor({ seed = 17 } = {}) {
    const rng = mulberry32(seed);
    this.root = new THREE.Group();
    this.flip = new THREE.Group(); // vira de cabeça para baixo no teto
    this.body = new THREE.Group();
    this.root.add(this.flip);
    this.flip.add(this.body);
    const skin = fleshMaterial({ base: '#c9c0b0', dark: '#7a6a62', vein: 'rgba(80,40,90,0.3)', seed: 17, rough: 0.32 });
    const nail = new THREE.MeshStandardMaterial({ color: 0x3a3228, roughness: 0.3 });
    const gum = new THREE.MeshStandardMaterial({ color: 0x6a1a22, roughness: 0.2 });
    const plates = (u, t) => Math.sin(t * 60) * 0.045 * Math.max(0, Math.sin(u * Math.PI * 2)) + Math.exp(-((u - 0.25) ** 2) / 0.0008) * 0.18 * (0.5 + 0.5 * Math.sin(t * 60));
    const torso = new THREE.Mesh(
      loft(
        [
          { p: [0, 0, -0.95], rx: 0.02, ry: 0.015 },
          { p: [0, 0.01, -0.62], rx: 0.06, ry: 0.045 },
          { p: [0, 0.02, -0.34], rx: 0.15, ry: 0.085 },
          { p: [0, 0.03, -0.05], rx: 0.18, ry: 0.1 },
          { p: [0, 0.03, 0.24], rx: 0.16, ry: 0.095 },
          { p: [0, 0.02, 0.4], rx: 0.08, ry: 0.06 },
        ],
        { radial: 22, rings: 60, bump: plates }
      ),
      skin
    );
    torso.castShadow = true;
    this.body.add(torso);
    this.head = new THREE.Group();
    this.head.position.set(0, 0.02, 0.4);
    this.body.add(this.head);
    // cabeça lisa, sem olhos: só a testa comprida e a boca que abre em quatro
    this.head.add(new THREE.Mesh(loft([{ p: [0, 0.01, -0.04], rx: 0.07, ry: 0.05 }, { p: [0, 0.03, 0.08], rx: 0.1, ry: 0.075 }, { p: [0, 0.02, 0.2], rx: 0.075, ry: 0.055 }, { p: [0, 0.005, 0.27], rx: 0.045, ry: 0.035 }], { radial: 20, rings: 26 }), skin));
    this.petals = [];
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const g = new THREE.Group();
      g.position.set(Math.cos(a) * 0.028, Math.sin(a) * 0.022 + 0.005, 0.255);
      g.rotation.z = a - Math.PI / 2;
      const inner = new THREE.Group();
      const f = new THREE.Mesh(loft([{ p: [0, 0, 0], rx: 0.032, ry: 0.012 }, { p: [0, 0.004, 0.06], rx: 0.026, ry: 0.01 }, { p: [0, -0.004, 0.12], rx: 0.004, ry: 0.003 }], { radial: 8, rings: 10 }), skin);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.044, 0.1).rotateX(Math.PI / 2).translate(0, -0.009, 0.055), gum);
      inner.add(f, m);
      for (let k = 0; k < 6; k++) {
        const c = new THREE.Mesh(new THREE.ConeGeometry(0.0035, 0.024, 5).translate(0, -0.012, 0), new THREE.MeshStandardMaterial({ color: 0xe6dcc0, roughness: 0.3 }));
        c.rotation.x = Math.PI;
        c.scale.y = -1;
        c.position.set((k % 2 ? 1 : -1) * 0.013, -0.01, 0.025 + k * 0.013);
        inner.add(c);
      }
      g.add(inner);
      this.head.add(g);
      this.petals.push(inner);
    }
    const homes = [];
    this.legs = [];
    for (let i = 0; i < 6; i++) {
      const s = i % 2 ? -1 : 1;
      const row = Math.floor(i / 2) - 1;
      const l = new Limb({ a: 0.42, b: 0.52, r: [0.045, 0.034, 0.024, 0.023, 0.013], mat: skin });
      l.mesh.position.set(s * 0.14, 0.03, row * 0.24 + 0.06);
      l.end.add(claw(skin, nail, 0.85, 3));
      this.body.add(l.mesh);
      this.legs.push(l);
      homes.push([s * 0.62, row * 0.48 + 0.08, (row + 1 + (s > 0 ? 0 : 1)) % 2]);
    }
    this.step = new Stepper(homes, { stride: 0.3, time: 0.11, lift: 0.1 });
    this.eyeY = 0.45;
    this.open = 0;
    this.roll = 0;
  }

  update(dt, e, { chasing, t }) {
    const st = this.step;
    st.update(dt, e.pos, e.heading);
    const up = e.ceil || 0;
    const ch = e.ceilH || 3;
    this.roll = damp(this.roll, up > 0.5 ? 1 : 0, 7, dt);
    this.flip.position.y = up * ch;
    this.flip.rotation.z = this.roll * Math.PI;
    e.flyY = this.flip.position.y; // sombra no chão (game/atmosphere.js)
    this.eyeY = 0.45 + up * (ch - 0.9);
    const v = st.speed;
    this.body.position.set(0, 0.24 + Math.sin(t * 2) * 0.01, (e.lungeT || 0) * 0.7);
    this.body.rotation.set((e.painA || 0) * 0.4 - (e.lungeT || 0) * 0.6, Math.sin(t * 9) * 0.07 * clamp(v / 2, 0, 1), Math.sin(t * 6) * 0.04);
    this.open = damp(this.open, chasing ? 0.75 + Math.sin(t * 15) * 0.15 : 0.04 + Math.max(0, Math.sin(t * 0.9) - 0.8), 9, dt);
    for (const p of this.petals) p.rotation.x = -this.open;
    this.head.rotation.set(Math.sin(t * 1.3) * 0.12, Math.sin(t * 0.9) * 0.35 + shiver(t * 0.6) * 0.06, Math.sin(t * 2.2) * 0.15);
    const airborne = up > 0.02 && up < 0.98;
    this.root.updateMatrixWorld();
    st.feet.forEach((f, i) => {
      const m = this.legs[i].mesh.position;
      if (airborne) _t.set(m.x * 3.2, -0.05 + Math.sin(t * 30 + i) * 0.1, m.z * 2); // caindo: patas abertas
      else {
        toLocal(f.p, e, _t);
        _t.y += 0.028;
        if (up > 0.5) _t.x *= -1;
        this.flip.localToWorld(_t);
        this.body.worldToLocal(_t);
      }
      this.legs[i].solve(_t, _p.set(m.x * 1.2, 1.5, m.z * 0.3), _q.setFromEuler(_e.set(0, Math.atan2(m.x, 0.12 + m.z * 0.4), 0)));
    });
    return st.landed;
  }

  dispose() {
    disposeTree(this.root);
  }
}
