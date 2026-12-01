// =============================================================================
// game/remembrance.js — Sistema de lembrança.
//
// "É como descrever um cachorro pra alguém que nunca viu e pedir que essa
//  pessoa o desenhe..."
//
// Cada morte, o jogador não renasce: ele é LEMBRADO. Volta no Marco da base
// (ou no último checkpoint — a entrada do último nível visitado), mas volta um
// pouco errado: esquece alguns itens e o corpo acumula deformações (uma perna
// maior que a outra, cabeça com duas máscaras, braço comprido demais…). As
// deformações aparecem no modelo em 3ª pessoa e mexem um pouco na câmera
// (altura dos olhos, manqueira, inclinação).
// =============================================================================
import * as THREE from 'three';
import { ITEMS } from './items.js';

export const QUOTE = 'É como descrever um cachorro pra alguém que nunca viu e pedir que essa pessoa o desenhe...';

/**
 * Deformações possíveis. bones: { nome: {s:[x,y,z], r:[x,y,z]} } aplicados
 * depois da animação; fp: efeitos em 1ª pessoa.
 */
export const DEFORMS = [
  { id: 'legLong', text: 'uma perna maior que a outra', bones: { LeftUpLeg: { s: [1, 1.22, 1] }, LeftLeg: { s: [1, 1.12, 1] } }, fp: { eye: 0.06, limp: 1 } },
  { id: 'twoMasks', text: 'uma segunda máscara na cabeça', extra: 'mask', fp: { roll: 0.02 } },
  { id: 'armLong', text: 'um braço comprido demais', bones: { RightArm: { s: [1, 1.35, 1] }, RightForeArm: { s: [1, 1.3, 1] } }, fp: {} },
  { id: 'neck', text: 'o pescoço esticado', bones: { Neck: { s: [1, 1.9, 1] } }, fp: { eye: 0.09 } },
  { id: 'headTilt', text: 'a cabeça caída para o lado', bones: { Head: { r: [0, 0, 0.55] } }, fp: { roll: 0.06 } },
  { id: 'bigHead', text: 'a cabeça grande demais', bones: { Head: { s: [1.4, 1.4, 1.4] } }, fp: { eye: 0.03 } },
  { id: 'twist', text: 'o tronco torcido', bones: { Spine1: { r: [0, 0.55, 0] } }, fp: { roll: 0.025 } },
  { id: 'handBig', text: 'uma mão enorme', bones: { LeftHand: { s: [1.9, 1.9, 1.9] } }, fp: {} },
  { id: 'footBack', text: 'um pé virado para trás', bones: { RightFoot: { r: [0, Math.PI, 0] } }, fp: { limp: 0.6 } },
  { id: 'thin', text: 'o corpo fino demais', bones: { Spine: { s: [0.65, 1.05, 0.75] } }, fp: { eye: 0.02 } },
  { id: 'shoulder', text: 'um ombro mais alto', bones: { LeftShoulder: { s: [1, 1.5, 1], r: [0, 0, -0.3] } }, fp: { roll: -0.03 } },
  { id: 'legShort', text: 'uma perna curta', bones: { RightUpLeg: { s: [1, 0.8, 1] } }, fp: { eye: -0.06, limp: 1.2 } },
  { id: 'extraEyes', text: 'olhos demais na máscara', extra: 'eyes', fp: {} },
];
const BY_ID = Object.fromEntries(DEFORMS.map((d) => [d.id, d]));

export class Remembrance {
  constructor(game) {
    this.game = game;
    this.reset();
  }

  reset() {
    this.count = 0;
    this.deforms = [];
    this.checkpoint = null;
    this._applied = null;
    this._extras = [];
  }

  /** Efeitos somados em 1ª pessoa. */
  get fp() {
    const out = { eye: 0, limp: 0, roll: 0 };
    for (const id of this.deforms) {
      const f = BY_ID[id].fp || {};
      out.eye += f.eye || 0;
      out.limp += f.limp || 0;
      out.roll += f.roll || 0;
    }
    return out;
  }

  /** Registra a entrada num nível (checkpoint). */
  setCheckpoint(level, spawn) {
    if (level.id === 'emergency') return;
    this.checkpoint = { id: level.id, seed: level.seed, variant: level.variant, section: level.section || null, x: spawn.x, z: spawn.z, yaw: spawn.yaw };
  }

  /** Onde acordar: Marco da base > último checkpoint > Nível 0. */
  target() {
    const a = this.game.build.anchor;
    if (a) return { ...a, kind: 'anchor' };
    if (this.checkpoint) return { ...this.checkpoint, kind: 'checkpoint' };
    return { id: 'lobby', kind: 'start' };
  }

  /**
   * Morreu: esquece itens e ganha deformações.
   * @returns {{lost:string[], gained:string[]}}
   */
  forget() {
    this.count++;
    const inv = this.game.inventory;
    const lost = [];
    const stacks = inv.list().filter(([id]) => !ITEMS[id].key && !ITEMS[id].quest);
    for (const [id, n] of stacks) {
      let k = Math.floor(n * (0.2 + Math.random() * 0.4));
      if (Math.random() < 0.18) k = n; // esqueceu completamente
      if (k > 0) {
        inv.remove(id, k);
        lost.push(`${k}× ${ITEMS[id].name}`);
      }
    }
    const gained = [];
    const pool = DEFORMS.filter((d) => !this.deforms.includes(d.id));
    const n = this.count === 1 ? 1 : Math.random() < 0.4 ? 2 : 1;
    for (let i = 0; i < n && pool.length; i++) {
      const d = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
      this.deforms.push(d.id);
      gained.push(d.text);
    }
    this._applied = null; // reconstrói extras no próximo frame
    return { lost, gained };
  }

  /** Aplica as deformações ao rig do jogador (chamar depois de rig.update). */
  apply(rig) {
    if (!rig || !this.deforms.length) return;
    if (this._applied !== rig || this._extraCount !== this.deforms.length) this._buildExtras(rig);
    for (const id of this.deforms) {
      const d = BY_ID[id];
      if (!d.bones) continue;
      for (const [name, t] of Object.entries(d.bones)) {
        const b = rig.bone(name);
        if (!b) continue;
        if (t.s) b.scale.set(t.s[0], t.s[1], t.s[2]);
        if (t.r) {
          // se a animação não reescreveu o osso desde o último quadro, parte da pose base
          const u = b.userData;
          if (u.dq && b.quaternion.equals(u.dq)) b.quaternion.copy(u.bq);
          else u.bq = b.quaternion.clone();
          _q.setFromEuler(_e.set(t.r[0], t.r[1], t.r[2]));
          b.quaternion.multiply(_q);
          u.dq = b.quaternion.clone();
        }
      }
    }
  }

  _buildExtras(rig) {
    for (const o of this._extras) o.parent?.remove(o);
    this._extras = [];
    this._applied = rig;
    this._extraCount = this.deforms.length;
    for (const id of this.deforms) {
      const d = BY_ID[id];
      if (d.extra === 'mask') {
        // uma segunda máscara de gás, torta, presa na lateral da cabeça
        const g = new THREE.Group();
        const mat = new THREE.MeshStandardMaterial({ color: 0x23272a, roughness: 0.6 });
        const face = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.6), mat);
        face.rotation.x = Math.PI / 2;
        g.add(face);
        const lens = new THREE.MeshStandardMaterial({ color: 0x8fa6aa, roughness: 0.1, metalness: 0.3 });
        for (const sx of [-0.04, 0.04]) {
          const l = new THREE.Mesh(new THREE.CircleGeometry(0.028, 12), lens);
          l.position.set(sx, 0.02, 0.105);
          g.add(l);
        }
        const filter = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.07, 10), mat);
        filter.rotation.x = Math.PI / 2;
        filter.position.set(0, -0.05, 0.12);
        g.add(filter);
        if (rig.attach('Head', g, new THREE.Vector3(0.12, 0.12, 0.02))) {
          g.rotation.set(0.2, 1.3, 0.5);
          this._extras.push(g);
        }
      } else if (d.extra === 'eyes') {
        const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2, 2, 1.8) });
        for (let i = 0; i < 4; i++) {
          const e = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), mat);
          if (rig.attach('Head', e, new THREE.Vector3((Math.random() - 0.5) * 0.14, 0.04 + Math.random() * 0.12, 0.11))) this._extras.push(e);
        }
      }
    }
  }

  describe() {
    return this.deforms.map((id) => BY_ID[id].text);
  }
}
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
