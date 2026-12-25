// =============================================================================
// engine/entity/brain.js — decisão (patrulha/investigar/perseguir), acordar, dano e dispersão
// Mixin: métodos copiados para o protótipo de Stalker (ver engine/entity/stalker.js).
// =============================================================================


export class StalkerBrain {
  /** Acorda (emboscada): surge fora da visão, perto do jogador, já caçando. */
  wake(player) {
    if (!this.dormant) return;
    this.dormant = false;
    this.group.visible = true;
    this._relocateNear(player, 3, 5);
    this.grace = 1.5;
    this.state = 'investigate';
    this.alert = 0.6;
    this._setGoal(player.x, player.z);
    this.wait = 0;
    this._onAggro();
  }

  /**
   * @param {number} n  dano
   * @param {{x,z}} [from]  de onde veio
   * @param {object} [source]  peça construída que atirou (vira alvo: prey.js)
   */
  damage(n, from, source) {
    if (!this.active || this.frozen) return;
    if (this.disguised) this.provoked = true;
    this.hp -= n;
    this.stun = Math.max(this.stun, 0.22);
    this.painA = 1; // encolhe-se (animation.js)
    if (source) this.provoker = source;
    else if (from && this.state !== 'chase' && this.state !== 'hunt') this.hearNoise(from.x, from.z, Infinity);
    if ((this.painT = (this.painT || 0) - n) <= 0) {
      this.painT = 40; // grito de dor de vez em quando, não a cada tiro
      this.audio.entityPain?.(this.emitter);
    }
    if (this.hp <= 0) this.disperse();
  }

  /** Some numa nuvem de estática e volta depois, longe do jogador. */
  disperse() {
    this.gone = 35 + Math.random() * 20;
    this.group.visible = false;
    this.state = 'patrol';
    this.alert = 0;
    this.goal = null;
    this.path = [];
    this.prey = null;
    this._resetMind();
    this.audio.staticBurst();
    this.audio.entityVoice(this.emitter, true);
  }

  /** Máquina de estados (movimento). */
  _think(dt, ctx, dist, sp, slow) {
    const player = ctx.player;
    // percebeu você: para, encara e grita antes de correr (tempo para reagir)
    if (this.noticeT > 0) {
      this.noticeT -= dt;
      this._turnTo(Math.atan2(player.x - this.pos.x, player.z - this.pos.z), dt * 2);
      return;
    }
    // desconfiou de um vulto: para e encara antes de ir ver (dá para sair da vista)
    if (this.suspectT > 0 && this.state !== 'hunt') {
      this.suspectT -= dt;
      const s = this.lastSeen || player;
      this._turnTo(Math.atan2(s.x - this.pos.x, s.z - this.pos.z), dt * 0.8);
      if (this.suspectT <= 0 && this.state === 'patrol' && this.alert > 0.22) this._goCheck(s.x, s.z);
      return;
    }
    if (this.state === 'hunt') return this._hunt(dt, ctx, sp, slow); // caçando NPC/amigo/torreta (prey.js)
    if (this.state === 'chase') {
      // escondido e ela viu: vai direto ao esconderijo
      if (ctx.hidden && this.sawHide && ctx.hideSpot) {
        const f = ctx.hideSpot.front;
        this.repathTimer -= dt;
        if (this.repathTimer <= 0) {
          this.repathTimer = 0.6;
          this._setGoal(f.x, f.z);
        }
        this._followPath(sp.chase * slow, dt);
        return;
      }
      if (!this.lastSeen) this.lastSeen = { x: player.x, z: player.z };
      const keeps = this.o.hunter || this.tracking || (this.o.freezeWhenSeen && this.losRaw && !ctx.hidden);
      if (keeps) {
        this.lastSeen = { x: player.x, z: player.z };
        this.lastVel = ctx.vel ? { x: ctx.vel.x, z: ctx.vel.z } : null;
        this._remember(player.x, player.z);
        this.lostTimer = 0;
      }
      const eyes = keeps || ctx.hidden ? null : this._packEyes(); // não te vê, mas outra vê e avisa
      if (eyes) {
        this.lastSeen = { x: eyes.lastSeen.x, z: eyes.lastSeen.z };
        this.lostTimer = 0;
      } else if (!keeps) this.lostTimer += dt;
      const giveUp = this.o.blind ? 2.5 : this.o.needsLight ? 3.5 : 6;
      if (this.lostTimer > giveUp) {
        // perdeu você de vista: procura por perto, na direção em que você corria
        this.alert = 0.5;
        const v = this.lastVel || { x: 0, z: 0 };
        this._beginSearch(this.lastSeen.x, this.lastSeen.z, v.x, v.z, 3 + Math.floor(Math.random() * 3));
        this.lookYaw = null;
        this.wait = 0.7 + Math.random() * 0.8;
        return;
      }
      const speed = (this.los && dist < 2.8 ? sp.lunge : sp.chase) * slow;
      if (keeps && this.losRaw && dist < 11 && !ctx.hidden) this._moveToward(player.x, player.z, speed, dt);
      else {
        this.repathTimer -= dt;
        if (this.repathTimer <= 0) {
          this.repathTimer = 0.6;
          const to = ((keeps || eyes) && this._flankPoint(ctx, dist)) || this.lastSeen; // em grupo: corta caminho
          this._setGoal(to.x, to.z);
        }
        if (this._followPath(speed, dt) && !keeps && !eyes) this.lostTimer += dt * 2; // chegou e não achou
      }
    } else if (this.state === 'investigate') {
      this._investigate(dt, ctx, sp.investigate * slow); // search.js
    } else {
      if (this.wait > 0) {
        this.wait -= dt;
        this.ambushT = Math.max(0, this.ambushT - dt);
        this._lookAround(this.ambushT > 0 ? dt * 0.5 : dt); // parada, olha em volta
      } else if (!this.goal) this._pickPatrolGoal(ctx.ignorePlayer ? this.pos : player);
      else if (this._followPath(sp.patrol * slow, dt)) {
        this.goal = null;
        this.lookYaw = null;
        this.wait = 1 + Math.random() * 3;
      }
      if (dist > 40 && !ctx.ignorePlayer) this.farTimer += dt;
      else this.farTimer = 0;
      if (this.farTimer > 25) {
        this.farTimer = 0;
        this._relocateNear(player);
      }
    }
  }

  _onAggro() {
    this.voiceTimer = 2;
    this._resetMind();
    this.closeWarned = false;
    if (!this.o.freezeWhenSeen) {
      this.noticeT = this.o.hunter ? 0.35 : 0.85;
      this._speak(true);
      this.audio.entityNotice?.({ x: this.pos.x, y: 1.7, z: this.pos.z });
      if (this.lastSeen) this._callOthers(this.lastSeen.x, this.lastSeen.z);
    }
  }
}
