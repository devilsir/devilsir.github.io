// =============================================================================
// game/creatures/toon.js — As Animações (Nível 94): bichos de desenho dos anos 30,
// braços de mangueira, luvas brancas, olhos de pizza. Andam a 10 quadros por
// segundo, como tudo naquela cidade. De dia acenam; de noite o sorriso não cabe.
//   opts.shape  'gato' | 'cao' | 'flor' | 'lampada'  (sorteado pela semente)
//   e.night 0..1  quanto o bicho virou outra coisa
// =============================================================================
import * as THREE from 'three';
import { loft, Limb, clamp, damp, disposeTree } from './kit.js';
import { toLocal } from './hound.js';
import { mulberry32 } from '../../engine/textures/util.js';

const _t = new THREE.Vector3();
const _p = new THREE.Vector3();
const FPS = 10;

export class Toon {
  constructor({ seed = 94, shape = null } = {}) {
    const rng = mulberry32(seed);
    shape ||= ['gato', 'cao', 'flor', 'lampada'][Math.floor(rng() * 4)];
    this.root = new THREE.Group();
    this.body = new THREE.Group();
    this.root.add(this.body);
    const flat = (c, r = 0.75) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
    const ink = flat(0x141312, 0.6);
    const white = flat(0xe9e4d6);
    const shorts = flat([0x8c8578, 0x6f6a60, 0xa39c8c][Math.floor(rng() * 3)]);
    const fur = shape === 'gato' ? flat(0x6a655c, 0.8) : shape === 'cao' ? flat(0xb9b1a0, 0.8) : ink;
    const add = (geo, mat, x, y, z, parent = this.body) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.castShadow = true;
      parent.add(m);
      return m;
    };
    add(loft([{ p: [0, 0.52, 0], rx: 0.1 }, { p: [0, 0.6, 0], rx: 0.2, ry: 0.19 }, { p: [0, 0.76, 0], rx: 0.2, ry: 0.18 }, { p: [0, 0.94, 0], rx: 0.12 }, { p: [0, 1.0, 0], rx: 0.05 }], { radial: 20, rings: 24 }), fur, 0, 0, 0);
    // colete listrado e gravata-borboleta
    for (let i = 0; i < 5; i++) {
      const y = 0.6 + i * 0.065;
      const r = [0.214, 0.216, 0.214, 0.207, 0.182][i];
      add(new THREE.CylinderGeometry(r * (i > 2 ? 0.93 : 1), r, 0.066, 24, 1, true), i % 2 ? white : ink, 0, y, 0).scale.z = 0.95;
    }
    for (const s of [-1, 1]) {
      const bow = add(new THREE.ConeGeometry(0.055, 0.1, 14), shorts, s * 0.052, 0.95, 0.135);
      bow.rotation.z = s * Math.PI * 0.5;
      bow.scale.z = 0.5;
    }
    // cabeça
    this.head = new THREE.Group();
    this.head.position.y = 1.18;
    this.body.add(this.head);
    const skull = add(new THREE.SphereGeometry(0.25, 28, 20), shape === 'lampada' ? white : fur, 0, 0, 0, this.head);
    if (shape === 'gato' || shape === 'cao') {
      add(new THREE.SphereGeometry(0.2, 24, 16), white, 0, -0.035, 0.085, this.head).scale.set(1.02, 0.95, 0.92);
      add(new THREE.SphereGeometry(0.042, 14, 10), ink, 0, 0.0, 0.29, this.head).scale.set(1.25, 0.8, 1);
      for (const s of [-1, 1]) {
        if (shape === 'gato') {
          add(new THREE.ConeGeometry(0.085, 0.2, 14), fur, s * 0.16, 0.24, 0, this.head).rotation.z = -s * 0.35;
          for (let i = 0; i < 3; i++) add(new THREE.BoxGeometry(0.17, 0.006, 0.006), ink, s * 0.26, -0.03 + i * 0.03, 0.16, this.head).rotation.set(0, s * 0.35, s * (i - 1) * 0.16);
        }
        else {
          const ear = add(loft([{ p: [0, 0, 0], rx: 0.05, ry: 0.03 }, { p: [s * 0.1, -0.06, 0], rx: 0.065, ry: 0.03 }, { p: [s * 0.16, -0.3, 0], rx: 0.075, ry: 0.03 }], { radial: 10, rings: 12 }), ink, s * 0.18, 0.14, 0, this.head);
          ear.castShadow = false;
        }
      }
    } else if (shape === 'flor') {
      skull.scale.setScalar(0.82);
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const p = add(new THREE.SphereGeometry(0.1, 14, 10), white, Math.cos(a) * 0.27, Math.sin(a) * 0.27, -0.03, this.head);
        p.scale.set(1, 1, 0.35);
      }
      add(new THREE.SphereGeometry(0.17, 20, 14), white, 0, -0.03, 0.09, this.head);
    } else {
      add(new THREE.CylinderGeometry(0.11, 0.09, 0.14, 16), shorts, 0, -0.27, 0, this.head);
    }
    // olhos de pizza
    this.eyes = [];
    for (const s of [-1, 1]) {
      const g = new THREE.Group();
      g.position.set(s * 0.082, 0.075, shape === 'lampada' ? 0.215 : 0.232);
      g.rotation.y = s * 0.24;
      const w = new THREE.Mesh(new THREE.CircleGeometry(0.066, 24), new THREE.MeshBasicMaterial({ color: 0xf4efe2 }));
      w.scale.y = 1.4;
      const pupil = new THREE.Mesh(new THREE.CircleGeometry(0.042, 24, 0.6 + Math.PI / 2, Math.PI * 2 - 0.7), new THREE.MeshBasicMaterial({ color: 0x0c0b0a }));
      pupil.scale.y = 1.35;
      pupil.position.z = 0.003;
      const glow = new THREE.Mesh(new THREE.CircleGeometry(0.012, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(6, 6, 5), fog: false, transparent: true, opacity: 0 }));
      glow.position.z = 0.006;
      g.add(w, pupil, glow);
      this.head.add(g);
      this.eyes.push({ g, pupil, glow });
    }
    // sorriso: arco que cresce até passar do rosto
    this.smile = new THREE.Group();
    this.smile.position.set(0, -0.07, 0.262);
    this.head.add(this.smile);
    const arc = new THREE.Shape();
    arc.moveTo(-0.14, 0.03);
    arc.quadraticCurveTo(0, -0.05, 0.14, 0.03);
    arc.quadraticCurveTo(0, -0.17, -0.14, 0.03);
    this.smile.add(new THREE.Mesh(new THREE.ShapeGeometry(arc, 18), new THREE.MeshBasicMaterial({ color: 0x0a0606 })));
    this.fangs = new THREE.Group();
    for (let i = -5; i <= 5; i++) {
      const f = new THREE.Mesh(new THREE.ConeGeometry(0.011, 0.05, 4), new THREE.MeshBasicMaterial({ color: 0xefe6cc }));
      f.position.set(i * 0.022, -0.028 + (i * i) / 25 * 0.04, 0.004);
      f.rotation.x = Math.PI;
      this.fangs.add(f);
    }
    this.fangs.visible = false;
    this.smile.add(this.fangs);
    // braços e pernas de mangueira
    const hose = { r: [0.03, 0.028, 0.028, 0.028, 0.028], mat: ink, radial: 8 };
    this.arms = [];
    this.legs = [];
    for (const s of [-1, 1]) {
      const a = new Limb({ a: 0.32, b: 0.34, ...hose });
      a.mesh.position.set(s * 0.14, 0.9, 0);
      const glove = new THREE.Group();
      add(new THREE.SphereGeometry(0.075, 16, 12), white, 0, -0.05, 0, glove).scale.set(1, 1.05, 0.72);
      add(new THREE.TorusGeometry(0.042, 0.018, 8, 16).rotateX(Math.PI / 2), white, 0, 0.012, 0, glove);
      for (let i = 0; i < 4; i++) {
        const f = add(new THREE.CapsuleGeometry(0.022, 0.055, 4, 8), white, i === 3 ? s * -0.075 : (i - 1) * 0.042, i === 3 ? -0.05 : -0.125, 0, glove);
        f.rotation.z = i === 3 ? s * -1 : (i - 1) * -0.18;
      }
      a.end.add(glove);
      this.body.add(a.mesh);
      this.arms.push({ l: a, s });
      const l = new Limb({ a: 0.28, b: 0.3, ...hose });
      l.mesh.position.set(s * 0.09, 0.56, 0);
      const shoe = new THREE.Group();
      add(new THREE.SphereGeometry(0.1, 18, 12), shorts, 0, 0.02, 0.06, shoe).scale.set(0.82, 0.6, 1.4);
      l.end.add(shoe);
      this.body.add(l.mesh);
      this.legs.push({ l, s });
    }
    if (shape === 'gato') {
      this.tail = new Limb({ a: 0.3, b: 0.35, r: [0.022, 0.02, 0.02, 0.02, 0.014], mat: ink, radial: 7 });
      this.tail.mesh.position.set(0, 0.6, -0.17);
      this.body.add(this.tail.mesh);
    }
    this.eyeY = 1.3;
    this.acc = 1;
    this.phase = rng() * 6;
    this.wave = 0;
    this.night = 0;
  }

  update(dt, e, { dist, chasing, t }) {
    const v = e.curSpeed || 0;
    this.phase += dt * (3 + v * 3.4);
    this.acc += dt;
    if (this.acc < 1 / FPS) return 0; // anda "de dois em dois quadros"
    const step = this.acc;
    this.acc = 0;
    const ph = this.phase;
    const night = (this.night = damp(this.night, e.night ?? (chasing ? 1 : 0), 2, step));
    const bob = Math.abs(Math.sin(ph));
    const walk = clamp(v / 0.8, 0, 1);
    // achata e estica a cada pulo
    const sq = 1 + (bob - 0.5) * 0.14 * (0.5 + walk * 0.5);
    this.body.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
    this.body.position.y = bob * 0.07 * walk;
    this.body.rotation.set((chasing ? 0.3 : 0.06) * walk + (e.lungeT || 0) - (e.painA || 0) * 0.5, 0, Math.sin(ph) * 0.1);
    this.wave = damp(this.wave, !night && !walk && dist < 7 ? 1 : 0, 4, step);
    for (const { l, s } of this.legs) {
      const p = ph + (s > 0 ? 0 : Math.PI);
      _t.set(s * 0.1, 0.05 + Math.max(0, Math.cos(p)) * 0.17 * walk, Math.sin(p) * 0.28 * walk);
      l.solve(_t, _p.set(s * 0.5, 0, 1));
      l.end.rotation.set(-0.2 * Math.sin(p) * walk, 0, 0);
    }
    for (const { l, s } of this.arms) {
      const p = ph + (s > 0 ? Math.PI : 0);
      const m = l.mesh.position;
      if (chasing) _t.set(m.x + s * 0.06, m.y + 0.05 + Math.sin(ph * 2 + s) * 0.1, 0.62);
      else if (this.wave > 0.5 && s > 0) _t.set(m.x + 0.28 + Math.sin(t * 9) * 0.13, m.y + 0.42, 0.12);
      else _t.set(m.x + s * 0.2, m.y - 0.42 + Math.abs(Math.sin(p)) * 0.12, Math.sin(p) * 0.3 * walk + 0.08);
      l.solve(_t, _p.set(s, -0.3, -0.6));
      l.end.rotation.set(0, 0, 0);
    }
    if (this.tail) this.tail.solve(_t.set(Math.sin(ph) * 0.2, 0.95, -0.55), _p.set(Math.sin(ph) * 0.6, -0.4, -1));
    if (e.seePos) {
      toLocal(_p.copy(e.seePos).setY(1.5), e, _t);
      const y = clamp(Math.atan2(_t.x, _t.z), -1.1, 1.1);
      this.head.rotation.set(0, dist < 12 ? y : Math.sin(ph * 0.3) * 0.4, Math.sin(ph) * 0.12);
      for (const o of this.eyes) o.pupil.position.set(clamp(Math.sin(y) * 0.02, -0.02, 0.02) * (1 - night), Math.sin(ph * 0.4) * 0.008, 0.003);
    }
    const blink = Math.sin(t * 1.3 + this.phase * 0.05) > 0.97 && !night;
    for (const o of this.eyes) {
      o.g.scale.set(1, blink ? 0.08 : 1 + night * 0.25, 1);
      o.pupil.scale.set(1 - night * 0.75, 1.35 * (1 - night * 0.75), 1);
      o.glow.material.opacity = night;
    }
    this.smile.scale.set(1 + night * 0.75, 1 + night * (1.1 + Math.sin(ph * 3) * 0.25), 1);
    this.smile.position.z = 0.262 - night * 0.02;
    this.fangs.visible = night > 0.4;
    return walk && bob < 0.25 ? 1 : 0;
  }

  dispose() {
    disposeTree(this.root);
  }
}
