// =============================================================================
// game/player/body.js — corpo do jogador (rig) e câmera em 3ª pessoa
// Mixin: métodos copiados para o protótipo de Player (ver game/player/player.js).
// =============================================================================
import * as THREE from 'three';
import { ensureRig, PROTAGONIST } from '../party/friends.js';
import { _fwd, _right, _tmp } from './player.js';

export class PlayerBody {
  /** Modelo do personagem (traje hazmat ETB), criado quando os modelos carregam. */
  _ensureBody() {
    if (this.rig) return this.rig;
    this.char ||= PROTAGONIST;
    this.rig = ensureRig(this.char, this.game.scene); // sem sombra própria: a lanterna sai do peito
    return this.rig;
  }

  /** Troca o personagem controlado (grupo: você ⇄ amigo). */
  setChar(char) {
    if (this.rig && this.char !== char && this.rig === this.char?.rig) {
      // o corpo antigo agora é do amigo: não mexe na visibilidade dele aqui
    }
    this.char = char;
    this.rig = null;
    this._ensureBody();
    if (this.rig) this.rig.root.visible = this.thirdPerson;
  }

  /** Alterna entre 1ª e 3ª pessoa. */
  toggleView() {
    if (!this._ensureBody()) {
      this.game.toast('Modelo do personagem ainda carregando…');
      return;
    }
    this.setThirdPerson(!this.thirdPerson);
    this.game.toast(this.thirdPerson ? 'Câmera em 3ª pessoa (C para voltar).' : 'Câmera em 1ª pessoa.', 2);
  }

  setThirdPerson(on) {
    this.thirdPerson = !!on && !!this.rig;
    this.camDist = 0;
    if (this.rig) this.rig.root.visible = this.thirdPerson;
  }

  /** Corpo do personagem: posição, direção e animação conforme a velocidade. */
  _updateBody(dt, yaw, hs, running) {
    const r = this.rig;
    if (!r || !r.root.visible) return;
    r.root.position.set(this.pos.x, this.floorY + (this.air || 0) + (this.swimming ? 0.55 : 0), this.pos.z);
    // vira o corpo para onde anda (ou para onde olha, parado)
    let target = yaw + Math.PI;
    if (hs > 0.3) target = Math.atan2(this.vel.x, this.vel.z);
    const diff = Math.atan2(Math.sin(target - r.root.rotation.y), Math.cos(target - r.root.rotation.y));
    r.root.rotation.y += diff * Math.min(1, dt * 10);
    if (this.crouching && hs > 0.3) r.play('crouchWalk', { timeScale: THREE.MathUtils.clamp(hs / 1.1, 0.5, 1.6), fade: 0.25 });
    else if (this.crouching) r.play('crouch', { fade: 0.3 });
    else if (hs > 3.2 && running) r.play('run', { timeScale: THREE.MathUtils.clamp(hs / (r.rocketbox ? r.gait('run') : 4.6), 0.8, 1.4), fade: 0.2 });
    else if (hs > 0.3) r.play('walk', { timeScale: THREE.MathUtils.clamp(hs / (r.rocketbox ? r.gait('walk') : 1.5), 0.5, 1.8), fade: 0.25 });
    else r.play('idle', { fade: 0.35 });
    r.update(dt);
    this.game.remembrance?.apply(r);
  }

  /** Câmera de ombro com colisão contra paredes, teto e chão. */
  _thirdPersonCamera(dt, level, camera) {
    const head = _tmp.set(this.pos.x, this.eyeH + this.floorY + (this.air || 0) - 0.05, this.pos.z);
    const back = _fwd.set(0, 0, 1).applyQuaternion(this.look.quaternion);
    const side = _right.set(1, 0, 0).applyQuaternion(this.look.quaternion);
    const want = 2.6;
    let d = want;
    for (let s = 0.25; s <= want; s += 0.15) {
      const x = head.x + back.x * s + side.x * 0.45;
      const z = head.z + back.z * s + side.z * 0.45;
      if (level.collision.segmentBlocked(head.x, head.z, x, z)) {
        d = Math.max(0.3, s - 0.3);
        break;
      }
    }
    this.camDist += (d - this.camDist) * Math.min(1, dt * (d < this.camDist ? 20 : 5));
    const k = this.camDist / want;
    const ceil = (level.maze?.height ?? 3) - 0.15;
    camera.position.set(
      head.x + back.x * this.camDist + side.x * 0.45 * k,
      THREE.MathUtils.clamp(head.y + back.y * this.camDist + 0.25, this.floorY + 0.4, ceil),
      head.z + back.z * this.camDist + side.z * 0.45 * k
    );
    camera.quaternion.copy(this.look.quaternion);
    camera.updateMatrixWorld();
  }
}
