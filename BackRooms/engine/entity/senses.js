// =============================================================================
// engine/entity/senses.js — sentidos: ser observado, visão em cone, luz, audição, medidor de alerta
// Mixin: métodos copiados para o protótipo de Stalker (ver engine/entity/stalker.js).
// =============================================================================
import { _v } from './stalker.js';

export class StalkerSenses {
  // ---------------------------------------------------------------------------
  // Percepção
  // ---------------------------------------------------------------------------
  /** O jogador está olhando para esta entidade (e ela está iluminada)? */
  _isObserved(ctx, dist) {
    if (!this.losRaw) return false;
    _v.set(this.pos.x - ctx.camPos.x, 1.3 - ctx.camPos.y, this.pos.z - ctx.camPos.z);
    const d = _v.length() || 1;
    if (_v.dot(ctx.camDir) / d < 0.62) return false;
    if (dist < 3.5) return true;
    // no escuro total ela também se move — precisa de luz para ser "vista"
    let lit = ctx.lightAt ? ctx.lightAt(this.pos.x, this.pos.z) > 0.25 : true;
    if (!lit && ctx.flashOn && dist < 22) {
      const tx = this.pos.x - ctx.flashPos.x;
      const ty = 1.3 - ctx.flashPos.y;
      const tz = this.pos.z - ctx.flashPos.z;
      const tl = Math.hypot(tx, ty, tz) || 1;
      lit = (tx * ctx.flashDir.x + ty * ctx.flashDir.y + tz * ctx.flashDir.z) / tl > Math.cos(ctx.flashAngle * 1.15);
    }
    return lit;
  }

  _sense(ctx, dist, dt) {
    const o = this.o;
    const player = ctx.player;
    const dx = player.x - this.pos.x;
    const dz = player.z - this.pos.z;
    // luz da lanterna batendo nela
    let lit = false;
    if (ctx.flashOn && this.los && dist < 24) {
      const tx = this.pos.x - ctx.flashPos.x;
      const ty = 1.8 - ctx.flashPos.y;
      const tz = this.pos.z - ctx.flashPos.z;
      const tl = Math.hypot(tx, ty, tz) || 1;
      lit = (tx * ctx.flashDir.x + ty * ctx.flashDir.y + tz * ctx.flashDir.z) / tl > Math.cos(ctx.flashAngle * 1.1);
    }
    // visão
    let see = 0;
    if (!o.blind && this.los) {
      const fwd = (dx * Math.sin(this.heading) + dz * Math.cos(this.heading)) / (dist || 1);
      const chasing = this.state === 'chase';
      const inFov = o.fov <= -1 || fwd > o.fov || dist < 2.2 || chasing;
      const range = o.sight * (chasing ? 1.7 : this.state === 'investigate' ? 1.25 : 1);
      if (inFov && dist < range) {
        let vis = ctx.visibility;
        if (o.needsLight) vis = vis > 0.38 ? vis : dist < 1.4 ? 0.4 : 0;
        if (o.freezeWhenSeen) vis = 1;
        see = vis * (1 - (dist / range) * 0.65);
      }
      if (lit && !o.freezeWhenSeen) see = Math.max(see, 1.2);
    }
    this.tracking = o.hunter || (!o.blind && see > 0.08);

    // ouvir o jogador
    this.hears = false;
    if (ctx.noise > 0 && !ctx.hidden) {
      let r = ctx.noise * o.hearing;
      if (!this.losRaw) r *= 0.6;
      if (dist < r) {
        this.hears = true;
        if (o.blind) {
          this.lastSeen = { x: player.x, z: player.z };
          if (dist < r * 0.6 && this.state !== 'chase') {
            this.state = 'chase';
            this.lostTimer = 0;
            this._onAggro();
          } else if (this.state === 'patrol' || this._canRedirect()) this._goCheck(...this._blur(player, dist));
        } else if (this.state !== 'chase') {
          this.alert = Math.min(1, this.alert + dt * (ctx.noise > 12 ? 1.8 : 0.6) * (o.alertRate || 1));
          if (this.state === 'patrol' || this._canRedirect()) this._goCheck(...this._blur(player, dist));
        }
        this._remember(player.x, player.z);
      }
    }
    if (o.blind) this.tracking = this.hears;

    // medidor de alerta
    if (see > 0.05) {
      this.alert = Math.min(1, this.alert + see * dt * (this.state === 'investigate' ? 3.2 : 2.3) * (o.alertRate || 1));
      this.lastSeen = { x: player.x, z: player.z };
      this._remember(player.x, player.z);
    } else if (!this.hears) this.alert = Math.max(0, this.alert - dt * (this.state === 'chase' ? 0.04 : 0.1));

    if ((this.alert >= 1 || o.hunter) && this.state !== 'chase') {
      this.state = 'chase';
      this.lostTimer = 0;
      this._onAggro();
    } else if (this.alert > 0.4 && (this.state === 'patrol' || (this.state === 'investigate' && this.search)) && see > 0.05 && !(this.suspectT > 0)) {
      this._goCheck(player.x, player.z);
    } else if (this.alert > 0.16 && this.state === 'patrol' && see > 0.05 && !(this.suspectT > 0) && this.uTime.value > (this.suspectRest || 0) && !o.freezeWhenSeen) {
      this.suspectT = 0.95; // viu um vulto: para e encara (brain.js)
      this.suspectRest = this.uTime.value + 9;
      this.audio.entityVoice(this.emitter, false);
    }

    // viu o jogador se esconder?
    if (ctx.hidden && !this._prevHidden && (this.wasTracking || (this.state === 'chase' && dist < 6))) this.sawHide = true;
    if (!ctx.hidden) {
      this.sawHide = false;
      this.wasTracking = this.tracking && this.state === 'chase';
    }
    this._prevHidden = ctx.hidden;
  }

  /** Procurando, ouviu algo novo: vale mudar de rumo (no máximo 1× por segundo)? */
  _canRedirect() {
    if (this.state !== 'investigate' || !this.search) return false;
    const now = this.uTime.value;
    if (now < (this.redirectAt || 0)) return false;
    this.redirectAt = now + 1;
    return true;
  }

  /** De ouvido, o ponto é aproximado: quanto mais longe, mais ela erra. */
  _blur(p, dist) {
    const e = Math.min(4, 0.6 + dist * 0.12);
    return [p.x + (Math.random() - 0.5) * 2 * e, p.z + (Math.random() - 0.5) * 2 * e];
  }
}
