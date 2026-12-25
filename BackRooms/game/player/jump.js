// =============================================================================
// game/player/jump.js — PULO (Espaço) e queda em BURACO.
//   - this.air = altura dos pés acima do piso-base; this.vy = velocidade vertical.
//   - Caixas de colisão com `top` (muretas 1,05 m, móveis, poços, cerca) deixam
//     de barrar quando os pés passam do topo (engine/maze.js: CollisionWorld.passes),
//     e dá para ficar em pé em cima delas (supportAt) — desníveis de verdade.
//   - Pisou num buraco (game/level/holes.js) sem estar no ar: cai.
//       abyss → cai por ~7 s, tudo escurece… e morre
//       floor → alguns andares abaixo no mesmo nível (se machuca)
//       level → atravessa para outro nível
// Mixin: métodos copiados para o protótipo de Player (ver game/player/player.js).
// =============================================================================
import { holeAt } from '../level/holes.js';

export const JUMP = { v: 5.7, g: 15, coyote: 0.1 };

export class PlayerJump {
  /** Pés (altura absoluta) para a colisão deste quadro. */
  get feet() {
    return (this.floorY || 0) + (this.air || 0);
  }

  /** Espaço: pula (no chão, em pé, fora d'água). */
  _jumpInput(dt, keys, crouch) {
    const space = !!keys.Space;
    const pressed = space && !this._spaceWas;
    this._spaceWas = space;
    this.coyote = this.air <= 0.001 ? JUMP.coyote : Math.max(0, (this.coyote || 0) - dt);
    if (!pressed || crouch || this.snared || this.swimming || this.holeFall || this.coyote <= 0 || this.vy > 0.5) return;
    if (this.game.creative?.noclip) return;
    this.vy = JUMP.v * (this.exhausted ? 0.8 : 1);
    this.coyote = 0;
    this.stamina = Math.max(0, this.stamina - 0.06);
    this.game.audio.jump?.();
    this.game.makeNoise(this.pos.x, this.pos.z, 4);
  }

  /**
   * Gravidade, apoio em cima de caixas e aterrissagem.
   * @param {number} fy  piso-base no ponto (piscinas etc.)
   */
  _vertical(dt, level, fy) {
    const col = level.collision;
    const absFeet = fy + (this.air || 0);
    const sup = col.supportAt(this.pos.x, this.pos.z, this.radius * 0.55, absFeet);
    const ground = Math.max(0, sup - fy); // altura do apoio acima do piso-base
    this.vy = (this.vy || 0) - JUMP.g * dt;
    let air = (this.air || 0) + this.vy * dt;
    if (air <= ground) {
      if (this.vy < -3.5) {
        const force = Math.min(1, (-this.vy - 3) / 6);
        this.game.audio.land?.(force);
        this.game.makeNoise(this.pos.x, this.pos.z, 5 + force * 8);
        this.game.shake = Math.max(this.game.shake || 0, force * 0.25);
        this.landDip = 0.08 + force * 0.12; // a câmera afunda um pouco
      } else if (ground - (this.air || 0) > 0.05 && this.vy < 0.1) this.landDip = 0.04; // degrau
      air = ground;
      this.vy = 0;
    }
    this.air = Math.max(0, air);
    this.landDip = Math.max(0, (this.landDip || 0) - dt * 0.6);
    // pisou num buraco
    if (!this.holeFall && this.air < 0.05 && !this.game.creative?.noclip) {
      const h = holeAt(level, this.pos.x, this.pos.z);
      if (h) this.startHoleFall(h);
    }
  }

  /** Começa a cair no buraco h. */
  startHoleFall(h) {
    const g = this.game;
    if (this.holeFall || g.world.busy) return;
    this.holeFall = { h, t: 0, y: 0, v: 0, cx: h.cx, cz: h.cz, done: false };
    this.vel.multiplyScalar(0.3);
    this.crouching = false;
    this.holeFall.wind = g.audio.fallStart?.(h.type === 'abyss') || null;
    if (g.footage?.recording) g.footage.toggleRecord();
    g.shake = 0.3;
  }

  /** Quadro de queda: câmera despenca pelo poço; troca de lugar ou morre no fim. */
  _holeFallUpdate(dt, level) {
    const g = this.game;
    const f = this.holeFall;
    f.t += dt;
    f.v = Math.min(f.h.type === 'abyss' ? 32 : 24, f.v + 13 * dt);
    f.y -= f.v * dt;
    // escorrega para o meio do poço
    this.pos.x += (f.cx - this.pos.x) * Math.min(1, dt * 3);
    this.pos.z += (f.cz - this.pos.z) * Math.min(1, dt * 3);
    const u = g.postfx.uniforms;
    const type = f.h.type;
    const end = type === 'abyss' ? 7 : type === 'level' ? 1.6 : 0.9 + f.h.k * 0.45;
    // escurece no fim (no abismo, bem devagar: a luz de cima vira um ponto)
    const k = Math.min(1, f.t / end);
    u.uFade.value = Math.max(u.uFade.value, type === 'abyss' ? Math.pow(k, 1.6) : Math.max(0, (k - 0.55) / 0.45));
    if (type === 'level') u.uGlitch.value = Math.max(u.uGlitch.value, k * 0.8);
    g.shake = Math.max(g.shake || 0, 0.08 + k * 0.15);
    f.wind?.set(0.6 + k * 0.6, 0.3);
    if (f.t < end || f.done) return f.y;
    f.done = true;
    f.wind?.stop(type === 'abyss' ? 0.1 : 0.6);
    if (type === 'abyss') {
      this.fellToDeath = true; // core/loop.js chama startDeath('fall')
      return f.y;
    }
    if (type === 'level') {
      g.world.transition('random', { effect: 'noclip', fall: true });
      return f.y;
    }
    // alguns andares abaixo no mesmo nível
    const sf = level.section?.sf || 0;
    const fx = this.pos.x;
    const fz = this.pos.z;
    const n = f.h.k;
    g.world.changeFloor(sf - n, {
      type: 'hole',
      effect: 'fall',
      at: { x: fx, z: fz, land: true },
      onArrive: () => {
        g.audio.fallImpact?.(Math.min(1, 0.5 + n * 0.3));
        this.stamina = 0;
        this.exhausted = true;
        this.sanity = Math.max(0.02, this.sanity - 0.08 * n);
        u.uDamage.value = 0.7;
        g.shake = 0.8;
        g.toast(n > 1 ? `Você despencou ${n} andares. Tudo dói.` : 'Você caiu no andar de baixo. Nada quebrado… acho.', 3.5);
      },
    });
    return f.y;
  }

  /** Limpa o estado de pulo/queda (spawn). */
  _resetJump() {
    if (this.holeFall?.wind) this.holeFall.wind.stop(0.2);
    this.holeFall = null;
    this.fellToDeath = false;
    this.air = 0;
    this.vy = 0;
    this.landDip = 0;
  }
}

