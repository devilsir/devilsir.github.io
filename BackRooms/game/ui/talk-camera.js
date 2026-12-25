// =============================================================================
// game/ui/talk-camera.js — A câmera durante uma conversa: sai dos seus olhos, chega
// perto do rosto de quem fala (na altura dele: senta-se com quem está sentado),
// respira um pouco e, no fim, volta sem tranco para onde você estava, já virado
// para a pessoa.
//   start(npc) · update(dt) (estado 'ui') · stop() · settle(dt) (depois, jogando)
// Coisas sem corpo (painel do elevador) não movem a câmera.
// =============================================================================
import * as THREE from 'three';
import { settings } from '../settings.js';

const CLOSE = 1.3; // m do rosto
const FOV = 37;
const IN = 0.6; // s chegando
const OUT = 0.35; // s voltando
const _head = new THREE.Vector3();
const _pos = new THREE.Vector3();
const _to = new THREE.Vector3();
const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler(0, 0, 0, 'YXZ');
const ease = (x) => x * x * (3 - 2 * x);

/** Cabeça de quem fala, no mundo. false = não tem. */
export function headPoint(npc, out) {
  const rig = npc.rig || npc.model?.rig;
  const hb = rig?.bone?.('Head') || npc.model?.head;
  if (hb) {
    hb.updateWorldMatrix(true, false);
    hb.getWorldPosition(out);
    out.y += rig ? 0.06 : 0;
    return true;
  }
  if (!npc.pos) return false;
  out.copy(npc.pos);
  if (npc.kind !== 'jerry') out.y = 1.55;
  return true;
}

export class TalkCamera {
  constructor(game) {
    this.game = game;
    this.npc = null;
    this.back = 0;
    this.pos0 = new THREE.Vector3();
    this.q0 = new THREE.Quaternion();
    this.pos1 = new THREE.Vector3();
    this.q1 = new THREE.Quaternion();
  }

  start(npc) {
    const cam = this.game.camera;
    this.npc = npc;
    this.t = 0;
    this.clock = 0;
    this.back = 0;
    this.pos0.copy(cam.position);
    this.q0.copy(cam.quaternion);
    this.fov0 = cam.fov;
    this.moves = headPoint(npc, _head) && this.pos0.distanceTo(_head) < 6;
    if (!this.moves) return;
    // luz de rosto: empresta a luminária mais fraca do conjunto (criar luz nova recompila tudo)
    const l = [...this.game.poolLights].sort((a, b) => a.intensity - b.intensity)[0];
    this.key = l && { l, pos: l.position.clone(), color: l.color.clone(), i: l.intensity, d: l.distance };
  }

  update(dt) {
    if (!this.npc || !this.moves || !headPoint(this.npc, _head)) return;
    const cam = this.game.camera;
    this.t = Math.min(1, this.t + dt / IN);
    this.clock += dt;
    const k = ease(this.t);
    const small = this.npc.kind === 'jerry';
    // na linha entre você e a pessoa, mais perto, na altura do rosto
    _to.subVectors(this.pos0, _head);
    _to.y *= 0.25;
    const d = _to.length() || 1;
    const want = Math.min(d, small ? 0.8 : CLOSE);
    _pos.copy(_head).addScaledVector(_to.divideScalar(d), Math.max(small ? 0.6 : 0.95, want));
    _pos.y += 0.02;
    const b = 0.004 * settings.bob;
    _pos.x += Math.sin(this.clock * 0.9) * b;
    _pos.y += Math.sin(this.clock * 1.3 + 1) * b;
    cam.position.lerpVectors(this.pos0, _pos, k);
    // o rosto fica no terço de cima: embaixo é a fala
    const portrait = window.innerHeight > window.innerWidth;
    _to.copy(_head);
    _to.y -= (small ? 0.06 : 0.15) * (portrait ? 1.35 : 1);
    _q.setFromRotationMatrix(_m.lookAt(_pos, _to, cam.up));
    cam.quaternion.slerpQuaternions(this.q0, _q, k);
    if (this.key) {
      const { l } = this.key;
      l.position.set(0.45, 0.4, 0.1).applyQuaternion(_q).add(_pos);
      l.color.setRGB(1, 0.9, 0.76);
      l.distance = 3.2;
      l.intensity = 1.5 * k;
    }
    this._fov(this.fov0 + ((portrait ? FOV + 12 : FOV) - this.fov0) * k);
    this.game.postfx.uniforms.uVignette.value += (0.85 - this.game.postfx.uniforms.uVignette.value) * Math.min(1, dt * 3);
  }

  _fov(v) {
    const cam = this.game.camera;
    if (Math.abs(cam.fov - v) < 0.01) return;
    cam.fov = v;
    cam.updateProjectionMatrix();
  }

  stop() {
    if (!this.npc) return;
    const g = this.game;
    this.npc = null;
    if (!this.moves) return;
    if (this.key) {
      const { l, pos, color, i, d } = this.key;
      l.position.copy(pos);
      l.color.copy(color);
      l.intensity = i;
      l.distance = d;
      this.key = null;
    }
    this.pos1.copy(g.camera.position);
    this.q1.copy(g.camera.quaternion);
    this.fov1 = g.camera.fov;
    this.back = 1;
    // continua olhando para a pessoa
    _e.setFromQuaternion(this.q1, 'YXZ');
    g.player.look?.quaternion.setFromEuler(_e.set(Math.max(-0.5, Math.min(0.4, _e.x)), _e.y, 0, 'YXZ'));
    this._fov(this.fov0);
  }

  /** Já de volta ao jogo: mistura a câmera da conversa com a sua por um instante. */
  settle(dt) {
    if (this.back <= 0 || this.npc) return;
    this.back = this.game.state === 'playing' ? Math.max(0, this.back - dt / OUT) : 0;
    const cam = this.game.camera;
    const k = ease(this.back);
    this._fov(this.fov0 + (this.fov1 - this.fov0) * k);
    if (!k) return;
    cam.position.lerp(this.pos1, k);
    cam.quaternion.slerp(this.q1, k);
    cam.updateMatrixWorld();
  }
}
