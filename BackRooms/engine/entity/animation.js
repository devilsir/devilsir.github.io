// =============================================================================
// engine/entity/animation.js — animação (rig glTF, procedural, partículas) e o bote final
// Mixin: métodos copiados para o protótipo de Stalker (ver engine/entity/stalker.js).
// =============================================================================
import * as THREE from 'three';
import { DEFAULTS, KINDS, PARTICLES } from './kinds.js';

export class StalkerAnimation {
  _animate(dt, dist) {
    const t = this.uTime.value;
    this.group.position.copy(this.pos);
    this.group.rotation.y = this.heading;
    // bote (atacando NPC/torreta/móvel): o corpo inteiro avança
    this.lungeT = Math.max(0, (this.lungeT || 0) - dt);
    this.group.rotation.x = this.lungeT * 0.9;
    const chasing = this.state === 'chase' || this.state === 'hunt';
    if (this.rig) this._animateRig(dt, dist, chasing, t);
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
    if (this.kind === 'clark') {
      // o capitão inclina a cabeça, curioso, e manca na perna de pau
      if (this.head) this.head.rotateZ(Math.sin(t * 0.6) * 0.18 + (chasing ? 0.25 : 0));
      this._limpPose(THREE.MathUtils.clamp(sp / 0.5, 0, 1));
      return;
    }
    // tiques: cabeça torta e espasmos
    if (this.head) {
      this.head.rotateZ(Math.sin(t * 0.9) * 0.3 + (Math.random() < 0.02 ? (Math.random() - 0.5) * 1.4 : 0));
      this.head.rotateX(chasing ? -0.25 : 0.1);
    }
    this.body.rotation.x = chasing ? 0.12 : 0.02;
    const jitter = chasing || dist < 6 ? 0.05 : 0.012;
    this.body.scale.set(this.stretch.x * (1 + (Math.random() - 0.5) * jitter), this.stretch.y * (1 + (Math.random() - 0.5) * jitter * 0.5), this.stretch.z);
    this.body.visible = !(chasing && Math.random() < 0.03);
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
    this.pos.set(camera.position.x + dir.x * 0.75, 0, camera.position.z + dir.z * 0.75);
    this.heading = Math.atan2(-dir.x, -dir.z);
    this.state = 'chase';
    this.body.visible = true;
  }
}
