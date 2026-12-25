// =============================================================================
// engine/entity/traits.js — Manias de cada criatura (opções em kinds.js):
//   eyeContact  (Cão) encarado de perto, hesita: abaixa e recua por uns segundos.
//               Correr quebra o encanto na hora.
//   grabber     (Amontoado) recua o braço comprido antes de agarrar; quem sai da
//               frente nesse meio segundo escapa
//   sleeper     dorme até ouvir barulho, sentir luz na cara ou alguém encostar
//   ceiling     (Rastejante) anda no teto e só pega no chão: cai em cima do barulho
//   disguise    (Ladrão de Pele) parece gente até você dar as costas ou falar com ele
//   nightOnly   (Animações) só caça à noite (ctx.night 0..1)
//   aquatic     (A Coisa) não sai da água; só alcança quem está nadando
// _trait() roda antes de pensar; true = a mania decidiu o movimento deste quadro.
// `harmless`: por enquanto não é ameaça (NPCs, luzes e avisos ignoram).
// Mixin: métodos copiados para o protótipo de Stalker (ver engine/entity/stalker.js).
// =============================================================================
import { _v } from './stalker.js';

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const REACH = 2.75; // m do braço comprido

export class StalkerTraits {
  _resetTraits() {
    const o = this.o;
    this.cower = 0;
    this.cowerRest = 0;
    this.windup = 0;
    this.grabRest = 0;
    this.grabAt = null;
    this.asleep = !!o.sleeper && Math.random() < o.sleeper;
    this.ceil = o.ceiling ? 1 : 0;
    this.ceilH = this.maze?.height ?? 3;
    this.calmT = 0;
    this.disguised = !!o.disguise;
    this.shed = 0;
    this.shedT = 0;
    this.snare = 0;
    this.night = 0;
    this.depth = o.aquatic ? 2.8 : 0;
    this.strike = false;
  }

  /** Não ameaça ninguém agora (dormindo, disfarçado, de dia). */
  get harmless() {
    return !!(this.asleep || this.disguised || (this.o.nightOnly && this.night < 0.5));
  }

  /** O jogador está olhando direto para ela? */
  _stared(ctx, dist, cos = 0.93) {
    if (!this.losRaw || !ctx.camPos || dist < 0.5) return false;
    _v.set(this.pos.x - ctx.camPos.x, this.eyeHeight * 0.8 - ctx.camPos.y, this.pos.z - ctx.camPos.z).normalize();
    return _v.dot(ctx.camDir) > cos;
  }

  _trait(dt, ctx, dist, sp) {
    const o = this.o;
    this.night = ctx.night ?? 0;
    if (this.snare > 0) {
      this.snare -= dt; // presa numa armadilha de urso (game/traps.js)
      return true;
    }
    if (o.sleeper && this.asleep) return this._sleep(dt, ctx, dist);
    if (o.disguise) {
      const r = this._disguise(dt, ctx, dist, sp);
      if (r !== undefined) return r;
    }
    if (o.nightOnly && this.night < 0.5) {
      // de dia: passeia e olha
      if (this.state !== 'patrol') this.clearPursuit();
      this.alert = 0;
      return false;
    }
    if (o.ceiling) this._ceiling(dt, ctx, dist);
    if (o.aquatic) this._aquatic(dt, ctx, dist);
    if (o.eyeContact && this._cowering(dt, ctx, dist, sp)) return true;
    if (o.grabber && this._grabbing(dt, ctx, dist)) return true;
    return false;
  }

  // ---- Cão ------------------------------------------------------------------
  _cowering(dt, ctx, dist, sp) {
    this.cowerRest = Math.max(0, this.cowerRest - dt);
    const running = ctx.noise > 12;
    // correr na frente dele é pedir
    if (running && this.los && dist < 12 && this.state === 'patrol') this.alert = Math.min(1, this.alert + dt * 1.6);
    const can = this.state === 'chase' && !this.cowerRest && !running && !ctx.hidden && dist < 6.5 && dist > 0.9 && this._stared(ctx, dist);
    if (can) {
      if (!this.cowering) {
        this.cowering = true;
        this.cowerT = 0;
        this.audio.creatureVoice?.(this.emitter, 'hound', true);
      }
      this.cowerT += dt;
      if (this.cowerT > 3.4) {
        // perdeu a paciência
        this.cowering = false;
        this.cowerRest = 6.5;
      }
    } else if (this.cowering) {
      this.cowering = false;
      this.cowerRest = running ? 9 : 1.2;
    }
    this.cower += ((this.cowering ? 1 : 0) - this.cower) * Math.min(1, dt * 6);
    if (!this.cowering) return false;
    // recua de frente para você
    const p = ctx.player;
    const a = Math.atan2(p.x - this.pos.x, p.z - this.pos.z);
    this._turnTo(a, dt);
    if (dist < 5.5) {
      const q = { x: this.pos.x - Math.sin(a) * sp.patrol * 0.7 * dt, z: this.pos.z - Math.cos(a) * sp.patrol * 0.7 * dt };
      this.collision.resolveCircle(q, 0.3);
      this.pos.x = q.x;
      this.pos.z = q.z;
    }
    return true;
  }

  // ---- Amontoado -------------------------------------------------------------
  _grabbing(dt, ctx, dist) {
    this.grabRest = Math.max(0, this.grabRest - dt);
    if (this.grabRest > 1) return true; // errou: puxa o braço de volta, parado
    const p = ctx.player;
    const ready = this.state === 'chase' && this.los && dist < REACH && !this.grabRest && !(this.noticeT > 0);
    if (this.windup <= 0 && !ready) return false;
    if (this.windup === 0) this.audio.creatureVoice?.(this.emitter, 'clump', true);
    this.windup = clamp01(this.windup + dt / 0.72);
    this._turnTo(Math.atan2(p.x - this.pos.x, p.z - this.pos.z), dt * 1.2);
    if (this.windup < 1) return true;
    this.windup = 0;
    this.lungeT = 0.5;
    this.grabAt = _v.clone().set(p.x, 1.1, p.z);
    this.grabRest = 2.3;
    // só pega quem continua ao alcance e na frente
    const fwd = ((p.x - this.pos.x) * Math.sin(this.heading) + (p.z - this.pos.z) * Math.cos(this.heading)) / (dist || 1);
    this.strike = dist < REACH + 0.1 && fwd > 0.8 && this.losRaw && !ctx.hidden;
    if (!this.strike) this.audio.entityAttack?.({ x: this.pos.x, y: 1, z: this.pos.z }, 'miss');
    return true;
  }

  // ---- dorminhocos -------------------------------------------------------------
  _sleep(dt, ctx, dist) {
    let wake = this.painA > 0 || (dist < 1.5 && !ctx.hidden && !ctx.crouching);
    if (ctx.noise > 0 && !ctx.hidden && dist < ctx.noise * 0.55 && this.losRaw) wake = true;
    if (ctx.flashOn && dist < 6 && this.los && this._stared(ctx, dist, 0.95)) {
      this.litT = (this.litT || 0) + dt;
      if (this.litT > 2.2) wake = true;
    } else this.litT = 0;
    if (!wake || ctx.ignorePlayer) return true;
    this.wakeUp(ctx.player);
    return true;
  }

  wakeUp(player) {
    if (!this.asleep) return;
    this.asleep = false;
    this.state = 'chase';
    this.lostTimer = 0;
    this.lastSeen = { x: player.x, z: player.z };
    this.grace = 0;
    this._onAggro();
    this.noticeT = 1.2;
  }

  // ---- Rastejante -------------------------------------------------------------
  _ceiling(dt, ctx, dist) {
    if (ctx.ceilAt) this.ceilH += (ctx.ceilAt(this.pos.x, this.pos.z) - this.ceilH) * Math.min(1, dt * 7); // teto ondulado das cavernas
    const hunting = this.state === 'chase';
    if (this.ceil > 0.99 && (hunting ? dist < 4 : dist < 2 && ctx.noise > 2 && !ctx.hidden && !ctx.ignorePlayer)) {
      this.dropping = true;
      this.audio.creatureVoice?.(this.emitter, 'crawler', true);
      if (!hunting) {
        this.state = 'chase';
        this.lostTimer = 0;
        this.lastSeen = { x: ctx.player.x, z: ctx.player.z };
      }
    }
    if (this.dropping) {
      this.ceil = Math.max(0, this.ceil - dt * (1.2 + (1 - this.ceil) * 5));
      if (this.ceil <= 0) {
        this.dropping = false;
        this.calmT = 0;
        this.stun = 0.7;
        this.audio.fleshHit?.({ x: this.pos.x, y: 0.2, z: this.pos.z });
      }
      return;
    }
    // sem ninguém para caçar, volta para o teto
    this.calmT = hunting || this.state === 'hunt' ? 0 : this.calmT + dt;
    if (this.calmT > 5 && this.ceil < 1) this.ceil = Math.min(1, this.ceil + dt * 0.9);
  }

  // ---- Ladrão de Pele ------------------------------------------------------------
  _disguise(dt, ctx, dist, sp) {
    if (this.disguised) {
      this.shed = Math.max(0, this.shed - dt * 0.5);
      this.state = 'patrol';
      this.alert = 0;
      const p = ctx.player;
      const near = !ctx.ignorePlayer && !ctx.hidden && this.los;
      const seen = this._stared(ctx, dist, 0.6);
      // de costas e perto, ou depois de falar com ele: larga o disfarce
      this.hungerT = near && dist < 4 && !seen ? (this.hungerT || 0) + dt : Math.max(0, (this.hungerT || 0) - dt * 0.5);
      if (this.provoked || this.painA > 0 || this.hungerT > 1.6) {
        this.disguised = false;
        this.provoked = false;
        this.hungerT = 0;
        this.shedT = 1.25;
        this.audio.creatureVoice?.(this.emitter, 'skin', true);
        return true;
      }
      if (near && dist < 9) {
        // vem na sua direção devagar e para a uns passos, encarando
        if (dist > 3.1) this._moveToward(p.x, p.z, sp.patrol, dt);
        else this._turnTo(Math.atan2(p.x - this.pos.x, p.z - this.pos.z), dt * 0.7);
        return true;
      }
      return undefined; // longe: patrulha como qualquer um
    }
    if (this.shedT > 0) {
      // muda de forma na sua frente: é a hora de correr
      this.shedT -= dt;
      this.shed = clamp01(1 - this.shedT / 1.25);
      this._turnTo(Math.atan2(ctx.player.x - this.pos.x, ctx.player.z - this.pos.z), dt * 2);
      if (this.shedT <= 0) {
        this.state = 'chase';
        this.lostTimer = 0;
        this.lastSeen = { x: ctx.player.x, z: ctx.player.z };
        this._onAggro();
        this.noticeT = 0.1;
      }
      return true;
    }
    this.shed = 1;
    // perdeu você de vista faz tempo: veste-se de novo
    this.calmT = this.state === 'patrol' && !this.los ? this.calmT + dt : 0;
    if (this.calmT > 9) this.disguised = true;
    return undefined;
  }

  // ---- A Coisa -------------------------------------------------------------------
  _aquatic(dt, ctx, dist) {
    const swim = !!ctx.swimming && !ctx.ignorePlayer;
    if (!swim) {
      if (this.state === 'chase' || this.state === 'investigate') {
        // subiu no píer: ela ronda embaixo por um tempo e desiste
        this.dryT = (this.dryT || 0) + dt;
        if (this.dryT > 5) {
          this.dryT = 0;
          this.clearPursuit();
        }
      }
    } else {
      this.dryT = 0;
      if (dist < 26) this.alert = Math.min(1, this.alert + dt * (0.1 + clamp01(ctx.noise / 10) * 0.4) * (this.o.alertRate || 1));
      if (this.alert >= 1 && this.state !== 'chase') {
        this.state = 'chase';
        this.lostTimer = 0;
        this.lastSeen = { x: ctx.player.x, z: ctx.player.z };
        this._onAggro();
        this.noticeT = 1.6; // as luzes acendem lá embaixo antes de ela subir
      }
      if (this.state === 'chase') this.lastSeen = { x: ctx.player.x, z: ctx.player.z }, (this.lostTimer = 0);
    }
    const want = this.state === 'chase' && swim ? (dist < 7 ? 0.35 : 1.3) : dist < 6 ? 2.1 : 3;
    this.depth += (want - this.depth) * Math.min(1, dt * 1.1);
  }
}
