// =============================================================================
// game/building/defenses.js — defesas automáticas: mira, metralhadora, lança-chamas
// Mixin: métodos copiados para o protótipo de BuildSystem (ver game/building/system.js).
// =============================================================================
import * as THREE from 'three';
import { KEYS, NO_BUILD, PIECE, PIECES, RESOURCE_IDS, _fwd, _v, costText } from './data.js';

export class BuildDefenses {
  _nearestTarget(p, range, level) {
    let best = null;
    let bd = range;
    for (const e of level.entities) {
      if (!e.active || e.frozen) continue;
      const d = Math.hypot(e.pos.x - p.center.x, e.pos.z - p.center.z);
      if (d > bd) continue;
      if (level.collision.segmentBlocked(p.center.x, p.center.z, e.pos.x, e.pos.z)) continue;
      best = e;
      bd = d;
    }
    return best;
  }

  _aim(head, p, e, dt) {
    const target = Math.atan2(e.pos.x - p.center.x, e.pos.z - p.center.z) - p.group.rotation.y;
    let diff = target - head.rotation.y;
    diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    head.rotation.y += diff * Math.min(1, dt * 8);
    return Math.abs(diff) < 0.25;
  }

  _turret(p, dt, level) {
    const pr = p.parts;
    const g = this.game;
    p.cool -= dt;
    pr.flash.visible = false;
    pr.tracer.visible = false;
    const e = this._nearestTarget(p, 14, level);
    if (!e) {
      pr.head.rotation.y += Math.sin(p.t * 0.6) * dt * 0.5; // varredura
      pr.lamp.material = this.M.lampGreen;
      return;
    }
    pr.lamp.material = this.M.lampRed;
    if (this._aim(pr.head, p, e, dt) && p.cool <= 0) {
      p.cool = 0.15;
      e.damage(8, p.center);
      g.audio.gunshot(p.center);
      pr.flash.visible = true;
      pr.flash.material.rotation = Math.random() * 6;
      const a = pr.tracer.geometry.attributes.position;
      a.setXYZ(0, 0, 0.98, 0);
      _v.set(e.pos.x - p.center.x, 1.3 - p.group.position.y, e.pos.z - p.center.z);
      _v.applyAxisAngle(new THREE.Vector3(0, 1, 0), -p.group.rotation.y);
      a.setXYZ(1, _v.x + (Math.random() - 0.5) * 0.3, _v.y + (Math.random() - 0.5) * 0.3, _v.z);
      a.needsUpdate = true;
      pr.tracer.visible = true;
      p.noiseT = (p.noiseT || 0) - 0.15;
      if (p.noiseT <= 0) {
        p.noiseT = 1;
        g.makeNoise(p.center.x, p.center.z, 24);
      }
    }
  }

  _flamer(p, dt, level) {
    const pr = p.parts;
    const g = this.game;
    const e = this._nearestTarget(p, 4.8, level);
    let firing = false;
    if (p.cool > 0) p.cool -= dt;
    else if (e && this._aim(pr.head, p, e, dt)) {
      firing = true;
      p.heat += dt;
      e.damage(48 * dt, p.center);
      if ((p.sfx = (p.sfx || 0) - dt) <= 0) {
        p.sfx = 0.4;
        g.audio.flame(p.center);
        g.makeNoise(p.center.x, p.center.z, 12);
      }
      if (p.heat > 3) {
        p.heat = 0;
        p.cool = 2;
      }
    }
    pr.light.intensity = firing ? 3 + Math.random() * 2 : 0;
    // partículas de fogo no espaço local do grupo
    const { pos, vel, life } = pr;
    const yaw = pr.head.rotation.y;
    const dx = Math.sin(yaw);
    const dz = Math.cos(yaw);
    for (let i = 0; i < life.length; i++) {
      if (life[i] <= 0) {
        if (firing && Math.random() < 0.6) {
          life[i] = 0.35 + Math.random() * 0.3;
          pos[i * 3] = dx * 0.6;
          pos[i * 3 + 1] = 0.95;
          pos[i * 3 + 2] = dz * 0.6;
          const sp = 6 + Math.random() * 3;
          vel[i * 3] = dx * sp + (Math.random() - 0.5) * 1.5;
          vel[i * 3 + 1] = (Math.random() - 0.3) * 1.2;
          vel[i * 3 + 2] = dz * sp + (Math.random() - 0.5) * 1.5;
        } else pos[i * 3 + 1] = -100;
        continue;
      }
      life[i] -= dt;
      pos[i * 3] += vel[i * 3] * dt;
      pos[i * 3 + 1] += vel[i * 3 + 1] * dt + dt * 0.8;
      pos[i * 3 + 2] += vel[i * 3 + 2] * dt;
      if (life[i] <= 0) pos[i * 3 + 1] = -100;
    }
    pr.pts.geometry.attributes.position.needsUpdate = true;
  }
}
