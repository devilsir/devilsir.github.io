// =============================================================================
// engine/entity/animation.js — animação (rig glTF, procedural, partículas) e o bote final
// Mixin: métodos copiados para o protótipo de Stalker (ver engine/entity/stalker.js).
// =============================================================================
import * as THREE from 'three';
import { DEFAULTS, KINDS, PARTICLES } from './kinds.js';
import { reach, faceDir } from '../../game/cutscene/cast.js';
import { twist } from '../../game/npc/body-layer.js';

const _to = new THREE.Vector3();
const _hand = new THREE.Vector3();
const _axis = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);
const clamp = THREE.MathUtils.clamp;
/** Tremor contínuo (não depende dos quadros por segundo). */
const shiver = (t, s = 0) => Math.sin(t * 31 + s) * 0.5 + Math.sin(t * 47.3 + s * 2.1) * 0.3 + Math.sin(t * 71.7 + s * 3.7) * 0.2;

export class StalkerAnimation {
  _animate(dt, dist) {
    const t = this.uTime.value;
    this.group.position.copy(this.pos);
    this.group.rotation.y = this.heading;
    // bote (atacando NPC/torreta/móvel): o corpo inteiro avança
    this.lungeT = Math.max(0, (this.lungeT || 0) - dt);
    this.group.rotation.x = this.creature ? 0 : this.lungeT * 0.9;
    const chasing = this.state === 'chase' || this.state === 'hunt';
    this.painA = Math.max(0, (this.painA || 0) - dt * 2.5);
    if (this.creature) {
      // as patas dizem quando tocaram o chão
      if (this.creature.update(dt, this, { dist, chasing, t }) && dist < 26 && !this.frozen) this.audio.creatureStep?.(this.emitter, this.o.voice, this.curSpeed > 2.6);
    }
    else if (this.rig) this._animateRig(dt, dist, chasing, t);
    else this._animateProcedural(dt, dist, chasing, t);
    const [er, eg, eb] = this.o.eyeColor;
    const pulse = 0.75 + 0.25 * Math.sin(t * (chasing ? 14 : 3));
    this.eyeMat.color.setRGB(er * pulse, eg * pulse, eb * pulse);
    if (this.particles) this._animateParticles(dt, chasing, t);
  }

  _animateRig(dt, dist, chasing, t) {
    const r = this.rig;
    const statue = this.o.freezeWhenSeen;
    if (statue && this.observed && !this.frozen) {
      // congelado no meio do passo: sem atualizar o mixer
      return;
    }
    if (this.frozen && this.kind === 'clark' && r.has('kill')) {
      r.play('kill', { fade: 0.1, once: true });
      r.update(dt);
      return;
    }
    const sp = this.frozen ? 0 : this.curSpeed / this.stretch.y;
    if (!r.has('walk')) {
      r.play('idle', { timeScale: THREE.MathUtils.clamp(0.35 + sp / 2.2, 0.35, 2.2) });
    } else if (sp > 2.4) r.play('run', { timeScale: THREE.MathUtils.clamp(sp / 3.4, 0.8, 1.5), fade: 0.2 });
    else if (sp > 0.25) r.play('walk', { timeScale: THREE.MathUtils.clamp(sp / 1.2, 0.5, 1.6), fade: 0.3 });
    else r.play('idle', { timeScale: 0.6, fade: 0.4 });
    r.update(dt);
    if (this.head && this.o.headScale) this.head.scale.set(...this.o.headScale);
    if (statue) {
      this.body.rotation.x = 0;
      return;
    }
    if (this.head) r.keep(this.head);
    if (this.kind === 'clark') {
      // o capitão inclina a cabeça, curioso, e manca na perna de pau
      if (this.head) this.head.rotateZ(Math.sin(t * 0.6) * 0.18 + (chasing ? 0.25 : 0));
      this._limpPose(THREE.MathUtils.clamp(sp / 0.5, 0, 1));
      return;
    }
    this._pose(dt, dist, chasing, t);
    const jitter = chasing || dist < 6 ? 0.022 : 0.005;
    this.body.scale.set(this.stretch.x * (1 + shiver(t) * jitter), this.stretch.y * (1 + shiver(t, 5) * jitter * 0.5), this.stretch.z);
    this.body.visible = !(chasing && shiver(t * 0.37, 9) > 0.86);
  }

  /**
   * Por cima do clipe: inclina para onde corre e nas curvas, segue você com a
   * cabeça (com tiques), estica os braços quando está perto e se encolhe ao levar dano.
   */
  _pose(dt, dist, chasing, t) {
    const r = this.rig;
    const turn = Math.atan2(Math.sin(this.heading - (this._h0 ?? this.heading)), Math.cos(this.heading - (this._h0 ?? this.heading))) / Math.max(dt, 1e-3);
    this._h0 = this.heading;
    this._bank = (this._bank || 0) + (clamp(-turn * 0.06, -0.22, 0.22) - (this._bank || 0)) * Math.min(1, dt * 5);
    this._lean = (this._lean || 0) + ((chasing ? 0.16 : 0.03) - this.painA * 0.3 - (this._lean || 0)) * Math.min(1, dt * 4);
    this.body.rotation.set(this._lean, 0, this._bank);
    this.group.updateMatrixWorld(true);
    const g = this.seePos;
    const mind = chasing ? 1 : clamp((this.alert || 0) * 1.6, 0, 0.8);
    if (this.head) {
      // cabeça: vira para você (limitada) e estala de lado de vez em quando
      let yaw = 0;
      let pitch = 0;
      if (g && mind > 0.05) {
        const now = faceDir(r, this.head, _to);
        yaw = clamp(Math.atan2(Math.sin(Math.atan2(g.x - this.pos.x, g.z - this.pos.z) - Math.atan2(now.x, now.z)), Math.cos(Math.atan2(g.x - this.pos.x, g.z - this.pos.z) - Math.atan2(now.x, now.z))), -1.1, 1.1) * mind;
        pitch = clamp(Math.atan2(this.eyeHeight - 1.6, Math.max(0.8, dist)), 0, 0.7) * mind;
      }
      this._hy = (this._hy || 0) + (yaw - (this._hy || 0)) * Math.min(1, dt * 6);
      this._hp = (this._hp || 0) + (pitch - (this._hp || 0)) * Math.min(1, dt * 5);
      this.snapT = (this.snapT ?? 2) - dt;
      if (this.snapT < 0) {
        this.snapT = 1.2 + Math.random() * (chasing ? 1.5 : 5);
        this.snap = (Math.random() - 0.5) * 1.5;
      }
      this.snap = (this.snap || 0) * Math.exp(-dt * 7);
      twist(r, this.head, UP, this._hy);
      _axis.set(Math.cos(this.heading + this._hy), 0, -Math.sin(this.heading + this._hy));
      twist(r, this.head, _axis, this._hp + 0.06);
      _axis.set(Math.sin(this.heading), 0, Math.cos(this.heading));
      twist(r, this.head, _axis, Math.sin(t * 0.9) * 0.22 + this.snap);
    }
    // braços: caçando de perto, estica as mãos para você; no bote, os dois
    const want = g && chasing && !this.frozen ? clamp(1.25 - dist / 5, 0, 0.92) : 0;
    this._grab = (this._grab || 0) + (Math.max(want, this.lungeT > 0 ? 1 : 0) - (this._grab || 0)) * Math.min(1, dt * 5);
    if (this._grab > 0.02 && g) {
      for (const [side, s] of [['Left', 1], ['Right', -1]]) {
        const sway = Math.sin(t * 5 + s) * 0.12;
        _hand.set(g.x + Math.cos(this.heading) * (0.2 * s + sway), 1.35 + Math.sin(t * 6.3 + s * 2) * 0.14, g.z - Math.sin(this.heading) * (0.2 * s + sway));
        reach(r, side, _hand, this._grab * (s > 0 ? 1 : 0.75 + 0.25 * Math.sin(t * 2.3)));
      }
    }
  }

  _animateProcedural(dt, dist, chasing, t) {
    if (this.o.freezeWhenSeen && this.observed) return;
    const sway = Math.sin(this.walkPhase) * 0.35;
    this.legL.rotation.x = sway;
    this.legR.rotation.x = -sway;
    this.armL.rotation.x = -sway * 0.6 + (chasing ? -0.5 : 0) + Math.sin(t * 1.7) * 0.05;
    this.armR.rotation.x = sway * 0.6 + (chasing ? -0.5 : 0) + Math.sin(t * 2.1) * 0.05;
    this.body.rotation.x = chasing ? 0.18 : 0.05;
    this.body.position.y = Math.abs(Math.sin(this.walkPhase)) * 0.06;
    this.head.rotation.z = Math.sin(t * 0.9) * 0.25 + (Math.random() < 0.02 ? (Math.random() - 0.5) * 1.2 : 0);
    const jitter = chasing || dist < 6 ? 0.06 : 0.015;
    this.body.scale.set(1 + (Math.random() - 0.5) * jitter, 1 + (Math.random() - 0.5) * jitter * 0.5, 1);
    this.body.visible = !(chasing && Math.random() < 0.03);
  }

  _animateParticles(dt, chasing, t) {
    const pd = this.pData;
    const pp = this.pPos;
    const rise = chasing ? 1.8 : 1;
    for (let i = 0; i < PARTICLES; i++) {
      const k = i * 4;
      let y = pp[i * 3 + 1] + pd[k + 2] * dt * rise;
      if (y > 3.1) {
        this._respawnParticle(i);
        y = pp[i * 3 + 1];
      }
      pd[k] += pd[k + 3] * dt;
      const taper = 1 - Math.min(1, Math.max(0, (y - 2.2) / 1.2)) * 0.6;
      const r = pd[k + 1] * taper * (1 + Math.sin(t * 2 + i) * 0.15);
      pp[i * 3] = Math.cos(pd[k]) * r;
      pp[i * 3 + 1] = y;
      pp[i * 3 + 2] = Math.sin(pd[k]) * r - (chasing ? (y / 3) * 0.4 : 0);
    }
    this.particles.geometry.attributes.position.needsUpdate = true;
  }

  /** Gruda no rosto do jogador (game over). */
  pounce(camera) {
    this.frozen = true;
    this.dormant = false;
    this.observed = false;
    this.group.visible = true;
    const dir = new THREE.Vector3();
    camera.getWorldDirection(dir);
    dir.y = 0;
    dir.normalize();
    const d = this.o.pounceDist || (this.creature ? 1.05 : 0.75);
    this.pos.set(camera.position.x + dir.x * d, 0, camera.position.z + dir.z * d);
    this.ceil = this.windup = 0;
    this.shed = this.o.disguise ? 1 : 0;
    this.disguised = this.asleep = false;
    if (this.o.aquatic) this.depth = -0.1;
    if (this.creature) this.lungeT = 0.35;
    this.heading = Math.atan2(-dir.x, -dir.z);
    this.state = 'chase';
    this.body.visible = true;
  }
}
