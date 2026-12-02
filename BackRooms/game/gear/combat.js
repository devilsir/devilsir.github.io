// =============================================================================
// game/gear/combat.js — Ataque com a arma na mão (clique com a câmera abaixada).
//   Corpo a corpo: golpe em arco na frente (alcance da arma); a entidade
//   atingida leva dano, fica atordoada (anda a 35% por `stun` s) e vem atrás de
//   você pelo barulho. Gasta fôlego. Acertar com o pé de cabra num móvel não
//   faz nada — para desmontar use E.
//   Revólver: tiro na mira (cone estreito, até 32 m, paredes bloqueiam), clarão,
//   coice, barulho enorme. Gasta Munição .38.
// Mixin: métodos copiados para o protótipo de GearSystem (ver gear.js).
// =============================================================================
import * as THREE from 'three';
import { ITEMS } from '../items.js';

const _fwd = new THREE.Vector3();
const _to = new THREE.Vector3();
const ease = (x) => x * x * (3 - 2 * x);

export class GearCombat {
  /** Clique com arma na mão. Retorna true se tratou o clique. */
  attack() {
    const g = this.game;
    const id = this.equipped;
    if (!id) return false;
    const w = ITEMS[id].weapon;
    if (this.cool > 0 || g.player.hidden) return true;
    if (w.kind === 'gun') return this._shoot(w), true;
    const p = g.player;
    if (p.stamina < w.stamina * 0.5) {
      g.toast('Sem fôlego para golpear.', 1.2);
      return true;
    }
    p.stamina = Math.max(0, p.stamina - w.stamina);
    this.cool = w.cool;
    this.swingT = 0.001;
    this.hitDone = false;
    this.swingW = w;
    g.audio.playSample?.('deep_whoosh', { gain: 0.35, rate: 1.8 + Math.random() * 0.3, duration: 0.4 });
    return true;
  }

  /** Acerta no meio do golpe (chamado por _poseHand). */
  _meleeHit(w) {
    const g = this.game;
    const level = g.world.current;
    const p = g.player.pos;
    this.camera.getWorldDirection(_fwd);
    _fwd.y = 0;
    _fwd.normalize();
    let best = null;
    let bd = Infinity;
    for (const e of level?.entities || []) {
      if (!e.active || e.frozen) continue;
      _to.set(e.pos.x - p.x, 0, e.pos.z - p.z);
      const d = _to.length();
      if (d > w.range + (e.o?.radius ?? 0.35)) continue;
      if (_to.normalize().dot(_fwd) < 0.45) continue;
      if (level.collision.segmentBlocked(p.x, p.z, e.pos.x, e.pos.z)) continue;
      if (d < bd) {
        bd = d;
        best = e;
      }
    }
    g.makeNoise(p.x, p.z, w.noise);
    if (!best) return;
    best.damage(w.dmg, { x: p.x, z: p.z });
    best.stun = Math.max(best.stun, w.stun);
    // empurrão para trás
    best.pos.x += _fwd.x * 0.35;
    best.pos.z += _fwd.z * 0.35;
    g.audio.playSample?.('flesh_hit', { pos: best.pos, gain: 0.9 });
    if (this.equipped === 'pipe' || this.equipped === 'crowbar') g.audio.playSample?.('metal_bang', { pos: best.pos, gain: 0.35, rate: 1.4, duration: 0.5 });
    g.shake = Math.max(g.shake || 0, 0.25);
    g.postfx.uniforms.uGlitch.value = Math.max(g.postfx.uniforms.uGlitch.value, 0.12);
    if (!g.flags.hitHint) {
      g.flags.hitHint = true;
      g.toast('Acertou! A entidade ficou atordoada por um instante — aproveite para fugir.', 4);
    }
  }

  _shoot(w) {
    const g = this.game;
    const inv = g.inventory;
    if (!inv.has(w.ammo)) {
      this.cool = 0.4;
      g.audio.flashlightClick(true);
      return g.toast('Clique seco. Sem munição.', 1.5);
    }
    inv.remove(w.ammo);
    this.cool = w.cool;
    this.recoil = 1;
    const level = g.world.current;
    const cam = this.camera;
    const p = g.player.pos;
    cam.getWorldDirection(_fwd);
    g.audio.playSample?.('gunshot', { gain: 1, rate: 0.95 + Math.random() * 0.1 });
    g.makeNoise(p.x, p.z, w.noise);
    g.shake = Math.max(g.shake || 0, 0.45);
    this.muzzle = 0.06;
    let best = null;
    let bd = w.range;
    for (const e of level?.entities || []) {
      if (!e.active || e.frozen) continue;
      _to.set(e.pos.x - cam.position.x, (e.eyeHeight ?? 1.6) * 0.6 - cam.position.y, e.pos.z - cam.position.z);
      const d = _to.length();
      if (d > bd) continue;
      const cone = Math.max(0.985, 1 - 0.5 / (d * d + 0.01)); // mais folga de perto
      if (_to.normalize().dot(_fwd) < cone) continue;
      if (level.collision.segmentBlocked(cam.position.x, cam.position.z, e.pos.x, e.pos.z)) continue;
      best = e;
      bd = d;
    }
    if (best) {
      best.damage(w.dmg, { x: p.x, z: p.z });
      best.stun = Math.max(best.stun, w.stun);
      g.audio.playSample?.('flesh_hit', { pos: best.pos, gain: 1 });
    }
    if (!inv.has(w.ammo)) g.toast('Última bala.', 1.5);
  }

  /** Pose da arma na mão: parada, golpe (arco da direita para a esquerda), recuo. */
  _poseHand(dt, bob) {
    const h = this.hand;
    const id = this.equipped;
    if (!id) return;
    const gun = id === 'pistol';
    h.position.set(gun ? 0.2 : 0.3, (gun ? -0.2 : -0.34) + bob, gun ? -0.42 : -0.5);
    h.rotation.set(gun ? 0 : -0.55, gun ? 0.04 : -0.35, gun ? 0 : -0.25);
    if (this.swingT > 0) {
      this.swingT += dt;
      const T = 0.38;
      const k = this.swingT / T;
      // prepara (0–30%), golpeia (30–60%), volta (60–100%)
      const wind = ease(Math.min(1, k / 0.3));
      const strike = ease(Math.max(0, Math.min(1, (k - 0.3) / 0.3)));
      const back = ease(Math.max(0, (k - 0.6) / 0.4));
      const a = wind * (1 - strike) * 1 + strike * (1 - back);
      h.rotation.x += -0.5 * wind * (1 - strike) - 0.9 * strike * (1 - back);
      h.rotation.z += 0.9 * wind * (1 - strike) - 1.4 * strike * (1 - back);
      h.rotation.y += 0.6 * strike * (1 - back);
      h.position.x += 0.1 * wind * (1 - strike) - 0.32 * strike * (1 - back);
      h.position.y += 0.06 * a;
      if (!this.hitDone && k > 0.42) {
        this.hitDone = true;
        this._meleeHit(this.swingW);
      }
      if (k >= 1) this.swingT = 0;
    }
    if (this.recoil > 0) {
      this.recoil = Math.max(0, this.recoil - dt * 6);
      h.rotation.x += this.recoil * 0.45;
      h.position.z += this.recoil * 0.06;
    }
    // clarão do tiro
    if (gun) {
      if (!this.flash) {
        this.flash = new THREE.PointLight(0xffd08a, 0, 8, 2);
        this.flash.position.set(0.2, -0.15, -0.7);
        this.camera.add(this.flash);
      }
      this.muzzle = Math.max(0, (this.muzzle || 0) - dt);
      this.flash.intensity = this.muzzle > 0 ? 30 : 0;
    } else if (this.flash) this.flash.intensity = 0;
  }
}
