// =============================================================================
// game/building/defenses.js — defesas automáticas: mira, metralhadora, lança-chamas
// Mixin: métodos copiados para o protótipo de BuildSystem (ver game/building/system.js).
//
// Equilíbrio (TURRET / FLAMER): dano e cadência baixos de propósito — uma
// torreta sozinha só atrasa uma entidade (que tem ~260 de vida e vem destruir a
// torreta que a acertou). Paredes, várias defesas e lança-chamas juntos seguram.
// =============================================================================
import * as THREE from 'three';
import { _v } from './data.js';

/** Metralhadora: rajadas curtas, pausa longa, erra às vezes. */
export const TURRET = { range: 13, burst: 3, gap: 0.12, rest: 1.7, dmg: 7, miss: 0.22, spinUp: 0.35 };
/** Lança-chamas: alcance curto, aquece e precisa esfriar. */
export const FLAMER = { range: 4.6, dps: 20, heatMax: 2.4, cool: 2.8 };

const _yAxis = new THREE.Vector3(0, 1, 0);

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

  _aim(head, p, e, dt, rate = 5) {
    const target = Math.atan2(e.pos.x - p.center.x, e.pos.z - p.center.z) - p.group.rotation.y;
    let diff = target - head.rotation.y;
    diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    head.rotation.y += Math.sign(diff) * Math.min(Math.abs(diff), dt * rate); // servo com velocidade limitada
    return Math.abs(diff) < 0.2;
  }

  /** Linha (traçante/laser) do ponto local `from` do grupo até a entidade. */
  _lineTo(line, p, from, e, jitter = 0) {
    const a = line.geometry.attributes.position;
    a.setXYZ(0, from.x, from.y, from.z);
    _v.set(e.pos.x - p.center.x, (e.eyeHeight ? e.eyeHeight * 0.6 : 1.3) - p.group.position.y, e.pos.z - p.center.z);
    _v.applyAxisAngle(_yAxis, -p.group.rotation.y);
    a.setXYZ(1, _v.x + (Math.random() - 0.5) * jitter, _v.y + (Math.random() - 0.5) * jitter, _v.z + (Math.random() - 0.5) * jitter);
    a.needsUpdate = true;
    line.visible = true;
  }

  _turret(p, dt, level) {
    const pr = p.parts;
    const g = this.game;
    const T = TURRET;
    p.cool -= dt;
    pr.flash.visible = false;
    pr.tracer.visible = false;
    pr.flashLight.intensity = Math.max(0, pr.flashLight.intensity - dt * 60);
    pr.gun.position.z += (0 - pr.gun.position.z) * Math.min(1, dt * 18); // volta do recuo
    p.spin = (p.spin || 0) * Math.max(0, 1 - dt * 1.6);
    pr.barrels.rotation.z += p.spin * dt;
    pr.tip.visible = Math.sin(p.t * 4) > 0.3; // pisca da antena
    const e = this._nearestTarget(p, T.range, level);
    if (!e) {
      // varredura lenta com chiado de servo de vez em quando
      pr.head.rotation.y += Math.sin(p.t * 0.5) * dt * 0.6;
      pr.gun.rotation.x += (Math.sin(p.t * 0.31) * 0.08 - pr.gun.rotation.x) * Math.min(1, dt * 2);
      pr.lamp.material = this.M.lampGreen;
      pr.laser.visible = false;
      p.burst = 0;
      p.lock = 0;
      if ((p.servoT = (p.servoT ?? 3) - dt) <= 0) {
        p.servoT = 4 + Math.random() * 5;
        g.audio.servo?.(p.center, 0.35);
      }
      return;
    }
    pr.lamp.material = this.M.lampRed;
    if (!p.lock) {
      p.lock = 1;
      g.audio.servo?.(p.center, 0.8);
      g.audio.turretLock?.(p.center);
    }
    // inclina a arma para a altura do alvo
    const d = Math.hypot(e.pos.x - p.center.x, e.pos.z - p.center.z);
    const pitch = -Math.atan2((e.eyeHeight || 2) * 0.55 - 1.06, Math.max(0.5, d));
    pr.gun.rotation.x += (pitch - pr.gun.rotation.x) * Math.min(1, dt * 5);
    this._lineTo(pr.laser, p, { x: 0.06, y: 1.22, z: 0.18 }, e, 0.02);
    const onTarget = this._aim(pr.head, p, e, dt);
    if (!onTarget) return;
    p.spin = Math.min(28, p.spin + dt * 80); // canos girando antes de atirar
    if (p.cool > 0) return;
    if (!p.burst) {
      // começa uma rajada (o motor dos canos precisa embalar)
      p.burst = T.burst;
      p.cool = T.spinUp;
      g.audio.barrelSpin?.(p.center);
      return;
    }
    p.burst--;
    p.cool = p.burst > 0 ? T.gap : T.rest + Math.random() * 0.4;
    const hit = Math.random() > T.miss;
    if (hit) e.damage(T.dmg, p.center, p);
    g.audio.turretShot ? g.audio.turretShot(p.center, p.burst === T.burst - 1) : g.audio.gunshot(p.center);
    pr.flash.visible = true;
    pr.flash.material.rotation = Math.random() * 6;
    pr.flashLight.intensity = 6;
    pr.gun.position.z = -0.035; // recuo
    this._lineTo(pr.tracer, p, { x: 0, y: 1.06, z: 0.95 }, e, hit ? 0.25 : 1.6);
    if ((p.noiseT = (p.noiseT || 0) - 1) <= 0) {
      p.noiseT = 3;
      g.makeNoise(p.center.x, p.center.z, 24);
    }
  }

  _flamer(p, dt, level) {
    const pr = p.parts;
    const g = this.game;
    const F = FLAMER;
    const e = this._nearestTarget(p, F.range, level);
    let firing = false;
    if (p.cool > 0) {
      p.cool -= dt;
      p.heat = Math.max(0, p.heat - dt * (F.heatMax / F.cool));
    } else if (e && this._aim(pr.head, p, e, dt, 3.5)) {
      firing = true;
      p.heat += dt;
      e.damage(F.dps * dt, p.center, p);
      if (!p.fireSnd) {
        p.fireSnd = g.audio.flameStart?.(p.center) || null;
        if (!p.fireSnd) g.audio.flame(p.center);
        g.makeNoise(p.center.x, p.center.z, 12);
      }
      if (!p.fireSnd && (p.sfx = (p.sfx || 0) - dt) <= 0) {
        p.sfx = 0.4;
        g.audio.flame(p.center);
      }
      if (p.heat > F.heatMax) {
        p.cool = F.cool;
        g.audio.flameStop?.(p.center); // chiado de esfriar
      }
    } else p.heat = Math.max(0, p.heat - dt * 0.5);
    if (!firing && p.fireSnd) {
      p.fireSnd.stop(0.35);
      p.fireSnd = null;
    }
    // bico em brasa conforme aquece; chama-piloto tremendo; ponteiro do manômetro
    pr.tipMat.emissiveIntensity = Math.min(2.2, p.heat * 0.9);
    pr.pilot.scale.setScalar((p.cool > 0 ? 0.05 : 0.1) * (0.8 + Math.random() * 0.4));
    pr.needle.rotation.z = 1.9 - Math.min(1, p.heat / F.heatMax) * 3.2 + Math.sin(p.t * 9) * 0.03;
    pr.light.intensity = firing ? 3 + Math.random() * 2 : p.heat * 0.4;
    // partículas de fogo no espaço local do grupo
    const { pos, vel, life } = pr;
    const yaw = pr.head.rotation.y;
    const dx = Math.sin(yaw);
    const dz = Math.cos(yaw);
    const ox = pr.head.position.x + dx * 0.62;
    const oz = pr.head.position.z + dz * 0.62;
    for (let i = 0; i < life.length; i++) {
      if (life[i] <= 0) {
        if (firing && Math.random() < 0.6) {
          life[i] = 0.35 + Math.random() * 0.3;
          pos[i * 3] = ox;
          pos[i * 3 + 1] = 0.95;
          pos[i * 3 + 2] = oz;
          const sp = 6 + Math.random() * 3;
          vel[i * 3] = dx * sp + (Math.random() - 0.5) * 1.5;
          vel[i * 3 + 1] = (Math.random() - 0.3) * 1.2;
          vel[i * 3 + 2] = dz * sp + (Math.random() - 0.5) * 1.5;
        } else pos[i * 3 + 1] = -100;
        continue;
      }
      life[i] -= dt;
      vel[i * 3] *= 1 - dt * 1.5;
      vel[i * 3 + 2] *= 1 - dt * 1.5;
      pos[i * 3] += vel[i * 3] * dt;
      pos[i * 3 + 1] += vel[i * 3 + 1] * dt + dt * 1.1;
      pos[i * 3 + 2] += vel[i * 3 + 2] * dt;
      if (life[i] <= 0) pos[i * 3 + 1] = -100;
    }
    pr.pts.geometry.attributes.position.needsUpdate = true;
  }
}
