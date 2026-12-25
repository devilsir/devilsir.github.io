// =============================================================================
// engine/entity/prey.js — a entidade caça outros alvos além do jogador:
// NPCs, amigos do grupo e defesas construídas (torretas / lança-chamas).
//   - patrulhando, ela pode avistar um NPC/amigo e partir para cima (estado 'hunt');
//   - torreta que a acerta vira alvo (ela vem destruí-la);
//   - o jogador sempre tem prioridade: alerta cheio → 'chase' (larga a presa).
// Alvos vêm em ctx.prey (game/prey.js): { ref, kind, pos, r, alive(), hidden,
// front?, quiet? (agachado: visto só de perto), hurt(dmg, entity) }.
// Mixin: métodos copiados para o protótipo de Stalker (ver engine/entity/stalker.js).
// =============================================================================

export class StalkerPrey {
  /** Chamado em cada "sentido" (0,12 s): procura presas quando não caça o jogador. */
  _scanPrey(ctx, step) {
    const list = ctx.prey;
    if (!list?.length || this.grace > 0) return;
    // torreta que atirou nela: vai destruir (mesmo se já caça outra coisa)
    if (this.provoker && this.state !== 'chase') {
      const t = list.find((p) => p.ref === this.provoker);
      this.provoker = null;
      if (t && t.alive() && (this.state !== 'hunt' || this.prey?.kind !== 'piece' || Math.random() < 0.5)) return this._startHunt(t, true);
    }
    if (this.state === 'chase' || this.state === 'hunt') return;
    this.preyScanT = (this.preyScanT || 0) - step;
    if (this.preyScanT > 0) return;
    this.preyScanT = 0.35;
    const o = this.o;
    const range = o.sight * (this.state === 'investigate' ? 1.3 : 1.1);
    let best = null;
    let bd = Infinity;
    for (const t of list) {
      if (t.kind === 'link' || !t.alive() || t.hidden) continue;
      const dx = t.pos.x - this.pos.x;
      const dz = t.pos.z - this.pos.z;
      const d = Math.hypot(dx, dz);
      if (d > (o.blind ? 7 : t.quiet ? range * 0.55 : range) || d >= bd) continue;
      if (t.kind === 'piece' && (d > 10 || Math.random() > 0.15)) continue; // defesas: às vezes vai atacar
      if (!o.blind && o.fov > -1 && d > 2.5 && (dx * Math.sin(this.heading) + dz * Math.cos(this.heading)) / (d || 1) < o.fov) continue;
      if (o.blind && !t.noisy?.()) continue; // o Ouvinte só acha quem faz barulho
      if (this.collision.segmentBlocked(this.pos.x, this.pos.z, t.pos.x, t.pos.z)) continue;
      best = t;
      bd = d;
    }
    if (best) this._startHunt(best, false);
  }

  /**
   * Quem chega perto demais leva um bote — mesmo que ela esteja atrás de você ou
   * de outra presa (amigos/NPCs que encostam nela, que lutam com ela…).
   */
  _swipeNear(dt, ctx) {
    this.swipeT = (this.swipeT || 0) - dt;
    if (this.swipeT > 0 || this.grace > 0 || !ctx.prey?.length) return;
    const reach = 0.85 * this.o.scale + 0.45;
    for (const t of ctx.prey) {
      if (t.kind === 'piece' || t.kind === 'link' || t.hidden || !t.alive() || (this.state === 'hunt' && t === this.prey)) continue; // a presa caçada leva o bote do _hunt
      const dx = t.pos.x - this.pos.x;
      const dz = t.pos.z - this.pos.z;
      if (Math.hypot(dx, dz) > reach || this.collision.segmentBlocked(this.pos.x, this.pos.z, t.pos.x, t.pos.z)) continue;
      this.swipeT = 1.3 + Math.random() * 0.5;
      this._turnTo(Math.atan2(dx, dz), 1);
      this.lungeT = 0.35;
      t.hurt((this.o.biteDmg ?? 34) * (t.kind === 'friend' ? 0.5 : 0.8), this);
      this.audio.entityAttack?.({ x: t.pos.x, y: 1.2, z: t.pos.z }, t.kind);
      if (this.state !== 'chase' && this.state !== 'hunt' && t.alive()) this._startHunt(t, true); // agora é com você
      return;
    }
  }

  _startHunt(t, angry) {
    const was = this.state;
    this.state = 'hunt';
    this.prey = t;
    this.preyLost = 0;
    this.preySeen = { x: t.pos.x, z: t.pos.z };
    this.preySawHide = false;
    this.huntT = 0;
    this.biteRest = 0;
    this.wait = 0;
    this.repathTimer = 0;
    if (was !== 'hunt') {
      this.audio.entityVoice(this.emitter, true);
      if (t.kind !== 'piece') t.onHunted?.(this);
    }
    if (angry) this.alert = Math.max(this.alert, 0.35);
  }

  _endHunt() {
    this.state = 'patrol';
    this.prey = null;
    this.goal = null;
    this.path = [];
    this.wait = 1 + Math.random() * 2;
  }

  /** Movimento no estado 'hunt'. */
  _hunt(dt, ctx, sp, slow) {
    const t = this.prey;
    if (!t || !t.alive()) return this._endHunt();
    // cansa de caçar a mesma presa (NPCs/amigos têm chance de escapar)
    this.huntT = (this.huntT || 0) + dt;
    if (t.kind !== 'piece' && this.huntT > 14 && Math.random() < dt * 0.25) return this._endHunt();
    // depois de uma mordida ela fica parada um instante (a vítima corre)
    if (this.biteRest > 0) {
      this.biteRest -= dt;
      return;
    }
    const dx = t.pos.x - this.pos.x;
    const dz = t.pos.z - this.pos.z;
    const d = Math.hypot(dx, dz);
    const los = !this.collision.segmentBlocked(this.pos.x, this.pos.z, t.pos.x, t.pos.z);
    // escondeu-se: só acha se viu entrar
    if (t.hidden) {
      if (!this.preySawHide && !t.wasHidden) this.preySawHide = los && d < 4;
      t.wasHidden = true;
      if (!this.preySawHide) {
        this.preyLost += dt * 2;
        if (this.preyLost > 4) return this._endHunt();
      }
    } else {
      t.wasHidden = false;
      if (los || d < 2) {
        this.preySeen = { x: t.pos.x, z: t.pos.z };
        this.preyLost = 0;
      } else this.preyLost += dt;
    }
    if (this.preyLost > 7 || d > 40) return this._endHunt();
    const tx = t.hidden && t.front ? t.front.x : this.preySeen.x;
    const tz = t.hidden && t.front ? t.front.z : this.preySeen.z;
    const speed = (d < 2.6 && los ? sp.lunge : sp.chase) * slow * (t.kind === 'piece' ? 0.8 : 1);
    if (los && d < 10 && !t.hidden) this._moveToward(tx, tz, speed, dt);
    else {
      this.repathTimer -= dt;
      if (this.repathTimer <= 0) {
        this.repathTimer = 0.6;
        this._setGoal(tx, tz);
      }
      this._followPath(speed, dt);
    }
    // ataque
    const reach = 0.85 * this.o.scale + (t.r || 0.3);
    const dd = t.hidden && t.front ? Math.hypot(t.front.x - this.pos.x, t.front.z - this.pos.z) : d;
    this.attackT -= dt;
    if (dd < reach && this.attackT <= 0 && (t.canReach?.(this) ?? true)) {
      this.attackT = t.kind === 'piece' ? 1.2 : 1.05;
      this._turnTo(Math.atan2(dx, dz), 1);
      this.lungeT = 0.35; // animação do bote (animation.js)
      const dmg = t.kind === 'piece' ? this.o.breakDmg : (this.o.biteDmg ?? 34) * (t.kind === 'friend' ? 0.65 : 1);
      t.hurt(dmg, this);
      if (t.kind !== 'piece') this.biteRest = 1.3 + Math.random() * 0.6;
      this.audio.entityAttack?.({ x: t.pos.x, y: 1.2, z: t.pos.z }, t.kind);
      if (!t.alive()) this._endHunt();
    }
  }
}
