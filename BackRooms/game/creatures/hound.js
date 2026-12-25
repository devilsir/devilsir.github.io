// =============================================================================
// game/creatures/hound.js — O Cão (Entidade 8): alguém que esqueceu como se anda
// em pé. Corpo magro de quatro, costelas à mostra, cabelo preto comprido tapando
// uma boca grande demais. As patas fincam no chão; correndo, galopa e a coluna dobra.
//   e.cower 0..1  encarado de perto: abaixa, vira a cara e recua (engine/entity/traits.js)
// =============================================================================
import * as THREE from 'three';
import { loft, Limb, Stepper, fleshMaterial, strands, teeth, clamp, damp, shiver, disposeTree } from './kit.js';
import { mulberry32 } from '../../engine/textures/util.js';

const _t = new THREE.Vector3();
const _p = new THREE.Vector3();
const POLE_F = new THREE.Vector3(0, 0, -1); // cotovelo para trás
const POLE_R = new THREE.Vector3(0, 0, 1); // joelho para a frente
const FLAT = new THREE.Quaternion();

/** Mundo → coordenadas do corpo (grupo com posição, rumo e escala da entidade). */
export function toLocal(v, e, out) {
  const s = Math.sin(e.heading);
  const c = Math.cos(e.heading);
  const dx = v.x - e.pos.x;
  const dz = v.z - e.pos.z;
  const k = e.o.scale || 1;
  return out.set((dx * c - dz * s) / k, (v.y - (e.pos.y || 0)) / k, (dx * s + dz * c) / k);
}

/** Mão/pata: palma e dedos com garras, apontando para +Z. */
export function claw(mat, clawMat, s = 1, fingers = 4) {
  const g = new THREE.Group();
  const palm = new THREE.Mesh(loft([{ p: [0, 0.02, -0.03], rx: 0.03 * s, ry: 0.024 * s }, { p: [0, 0.012, 0.03 * s], rx: 0.042 * s, ry: 0.02 * s }, { p: [0, 0.01, 0.075 * s], rx: 0.036 * s, ry: 0.014 * s }], { radial: 8, rings: 5 }), mat);
  g.add(palm);
  for (let i = 0; i < fingers; i++) {
    const a = ((i - (fingers - 1) / 2) / fingers) * 1.1;
    const f = new THREE.Mesh(loft([{ p: [0, 0, 0], rx: 0.012 * s }, { p: [0, 0.018 * s, 0.045 * s], rx: 0.0125 * s }, { p: [0, 0.002, 0.095 * s], rx: 0.008 * s }], { radial: 6, rings: 6 }), mat);
    f.position.set(Math.sin(a) * 0.05 * s, 0.01, 0.055 * s);
    f.rotation.y = a;
    const n = new THREE.Mesh(new THREE.ConeGeometry(0.0065 * s, 0.05 * s, 5).rotateX(Math.PI / 2 + 0.5), clawMat);
    n.position.set(0, 0, 0.112 * s);
    f.add(n);
    g.add(f);
  }
  return g;
}

export class Hound {
  constructor({ seed = 8 } = {}) {
    const rng = mulberry32(seed);
    this.root = new THREE.Group();
    const skin = (this.skin = fleshMaterial({ base: '#8f7d72', dark: '#3a2a28', vein: 'rgba(70,20,45,0.32)', seed: 8, rough: 0.55 }));
    const dark = new THREE.MeshStandardMaterial({ color: 0x1a0c0c, roughness: 0.4 });
    const nail = new THREE.MeshStandardMaterial({ color: 0x2a2018, roughness: 0.35 });
    const gum = new THREE.MeshStandardMaterial({ color: 0x4a0f14, roughness: 0.28 });
    this.body = new THREE.Group();
    this.root.add(this.body);
    // tronco: quadril, cintura fina, costelas, ombros
    const ribs = (u, t) => {
      const side = Math.abs(Math.cos(u * Math.PI * 2)); // relevo nos flancos
      const chest = THREE.MathUtils.smoothstep(t, 0.42, 0.55) * (1 - THREE.MathUtils.smoothstep(t, 0.8, 0.9));
      const spine = Math.exp(-((u - 0.25) ** 2) / 0.0012) * 0.13 * (0.6 + 0.4 * Math.sin(t * 75));
      return Math.sin(t * 95) * 0.05 * chest * side + spine;
    };
    const torso = new THREE.Mesh(
      loft(
        [
          { p: [0, 0.0, -0.56], rx: 0.06, ry: 0.06 },
          { p: [0, 0.02, -0.46], rx: 0.125, ry: 0.11 },
          { p: [0, 0.03, -0.26], rx: 0.085, ry: 0.088 },
          { p: [0, 0.03, -0.02], rx: 0.12, ry: 0.15 },
          { p: [0, 0.03, 0.2], rx: 0.135, ry: 0.165 },
          { p: [0, 0.06, 0.38], rx: 0.1, ry: 0.105 },
          { p: [0, 0.1, 0.52], rx: 0.055, ry: 0.06 },
        ],
        { radial: 22, rings: 60, bump: ribs, uv: [1, 2] }
      ),
      skin
    );
    torso.castShadow = true;
    this.body.add(torso);
    // cabeça
    this.head = new THREE.Group();
    this.head.position.set(0, 0.11, 0.53);
    this.body.add(this.head);
    const skull = new THREE.Mesh(
      loft([{ p: [0, 0.03, -0.06], rx: 0.05, ry: 0.05 }, { p: [0, 0.05, 0.02], rx: 0.085, ry: 0.088 }, { p: [0, 0.035, 0.12], rx: 0.072, ry: 0.06 }, { p: [0, 0.012, 0.22], rx: 0.055, ry: 0.032 }, { p: [0, 0.004, 0.265], rx: 0.03, ry: 0.016 }], { radial: 18, rings: 26, bump: (u, t) => -Math.exp(-((t - 0.52) ** 2) / 0.004) * 0.16 * Math.exp(-((Math.abs(u - 0.25) - 0.12) ** 2) / 0.002) }),
      skin
    );
    this.head.add(skull);
    this.jaw = new THREE.Group();
    this.jaw.position.set(0, -0.015, 0.02);
    const jaw = new THREE.Mesh(loft([{ p: [0, 0, 0], rx: 0.05, ry: 0.025 }, { p: [0, -0.02, 0.1], rx: 0.055, ry: 0.02 }, { p: [0, -0.012, 0.225], rx: 0.03, ry: 0.012 }], { radial: 12, rings: 14 }), skin);
    this.jaw.add(jaw);
    this.head.add(this.jaw);
    const throat = new THREE.Mesh(loft([{ p: [0, 0, 0.03], rx: 0.045, ry: 0.03 }, { p: [0, -0.004, 0.22], rx: 0.03, ry: 0.014 }], { radial: 10, rings: 8 }), gum);
    throat.position.y = -0.005;
    this.head.add(throat);
    for (const [parent, y, up] of [[this.head, -0.006, -1], [this.jaw, 0.004, 1]]) {
      for (const s of [-1, 1]) {
        for (let i = 0; i < 9; i++) {
          const l = (i === 1 ? 0.045 : 0.018 + rng() * 0.016) * 1;
          const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.0055, l, 5).translate(0, l / 2, 0), new THREE.MeshStandardMaterial({ color: 0xcfc39a, roughness: 0.3 }));
          if (up < 0) tooth.rotation.x = Math.PI;
          tooth.position.set(s * (0.046 - i * 0.003), y, 0.235 - i * 0.019);
          tooth.rotation.z = s * (up < 0 ? 0.18 : -0.18) + (rng() - 0.5) * 0.2;
          parent.add(tooth);
        }
      }
    }
    this.eyeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 3, 2.2) });
    for (const s of [-1, 1]) {
      const socket = new THREE.Mesh(new THREE.SphereGeometry(0.021, 10, 8), dark);
      socket.position.set(s * 0.043, 0.062, 0.098);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 8, 6), this.eyeMat);
      eye.position.set(s * 0.047, 0.062, 0.114);
      this.head.add(socket, eye);
    }
    // cabelo: cai dos dois lados da cabeça e na nuca
    this.hair = strands({
      n: 330,
      len: 0.52,
      w: 0.0065,
      color: 0x070505,
      rng,
      at: (p) => {
        const a = (rng() - 0.5) * 2.7;
        const z = -0.1 + rng() * 0.2;
        p.set(Math.sin(a) * 0.082, 0.05 + Math.cos(a) * 0.082, z);
      },
      dir: (d, p) => d.set(p.x * 9 + (rng() - 0.5) * 0.3, 0.12, 0.35 + (rng() - 0.6) * 0.9).normalize(),
    });
    this.head.add(this.hair);
    // membros: braços na frente, pernas atrás
    const arm = { a: 0.4, b: 0.42, r: [0.058, 0.043, 0.033, 0.034, 0.021], mat: skin };
    const leg = { a: 0.43, b: 0.45, r: [0.075, 0.056, 0.036, 0.038, 0.022], mat: skin };
    this.limbs = [
      [new Limb(arm), 0.115, 0.05, 0.28, POLE_F],
      [new Limb(arm), -0.115, 0.05, 0.28, POLE_F],
      [new Limb(leg), 0.085, 0.0, -0.45, POLE_R],
      [new Limb(leg), -0.085, 0.0, -0.45, POLE_R],
    ];
    for (const [l, x, y, z] of this.limbs) {
      l.mesh.position.set(x, y, z);
      l.end.add(claw(skin, nail, 1.15));
      this.body.add(l.mesh);
    }
    this.step = new Stepper([[0.19, 0.36, 0], [-0.19, 0.36, 1], [0.16, -0.42, 1], [-0.16, -0.42, 0]], { stride: 0.34, time: 0.2, lift: 0.13 });
    this.eyeY = 0.8;
    this.h = 0.62;
    this.gait = 0;
    this.pose = { yaw: 0, pitch: 0, jaw: 0.08, low: 0 };
  }

  update(dt, e, { dist, chasing, t }) {
    const st = this.step;
    st.update(dt, e.pos, e.heading);
    const v = st.speed;
    const run = clamp((v - 2.6) / 1.6, 0, 1);
    // correndo: galope (as duas da frente, depois as duas de trás)
    const g = [0, 0, 1, 1];
    const w = [0, 1, 1, 0];
    st.feet.forEach((f, i) => (f.group = run > 0.5 ? g[i] : w[i]));
    st.stride = 0.34 + run * 0.35;
    st.lift = 0.12 + run * 0.12;
    const cower = e.cower || 0;
    this.gait += dt * (run > 0.5 ? 13 : v * 4.2);
    const bound = Math.sin(this.gait) * run;
    this.pose.low = damp(this.pose.low, cower * 0.2 + (chasing ? 0.05 : 0), 5, dt);
    const breath = Math.sin(t * (chasing ? 7 : 2.4)) * 0.008;
    this.body.position.set(0, this.h - this.pose.low + bound * 0.06 + breath + shiver(t) * 0.004, (e.lungeT || 0) * 0.9 - (e.painA || 0) * 0.12);
    this.body.rotation.set(bound * 0.2 + cower * 0.12 - (e.lungeT || 0) * 0.5 + (e.painA || 0) * 0.35, 0, Math.sin(this.gait * 0.5) * 0.04 * (1 - run));
    // cabeça: segue você; encarada, vira o rosto
    const p = this.pose;
    let yaw = 0;
    let pitch = 0;
    if (e.seePos && (chasing || (e.alert || 0) > 0.15 || cower > 0.1)) {
      toLocal(_p.copy(e.seePos).setY(1.4), e, _t);
      yaw = clamp(Math.atan2(_t.x, _t.z), -1.2, 1.2);
      pitch = clamp(Math.atan2(_t.y - 0.75, Math.hypot(_t.x, _t.z)), -0.3, 0.8);
    }
    p.yaw = damp(p.yaw, yaw * (1 - cower * 1.6) + Math.sin(t * 0.8) * 0.15, 6, dt);
    p.pitch = damp(p.pitch, pitch - cower * 0.6, 6, dt);
    p.jaw = damp(p.jaw, chasing ? 0.42 + Math.sin(t * 9) * 0.14 : cower > 0.3 ? 0.3 : 0.07, 9, dt);
    this.head.rotation.set(-p.pitch - this.body.rotation.x, p.yaw, shiver(t * 0.4, 3) * 0.05 + (chasing ? 0.08 * Math.sin(t * 5) : 0), 'YXZ');
    this.jaw.rotation.x = Math.max(p.jaw, (e.lungeT || 0) * 2.4);
    const u = this.hair.userData.uniforms;
    u.uTime.value = t;
    u.uSway.value.set(-p.yaw * 0.08, run * 0.05, -Math.min(0.3, v * 0.05) - (e.lungeT || 0) * 0.4);
    // patas
    this.root.updateMatrixWorld();
    st.feet.forEach((f, i) => {
      const [l, , , , pole] = this.limbs[i];
      toLocal(f.p, e, _t);
      _t.y += 0.035;
      this.body.worldToLocal(this.root.localToWorld(_t));
      l.solve(_t, pole, FLAT.setFromAxisAngle(_p.set(1, 0, 0), -this.body.rotation.x + (f.t < 1 ? Math.sin(f.t * Math.PI) * 0.7 : 0)));
    });
    return st.landed;
  }

  dispose() {
    disposeTree(this.root);
  }
}
