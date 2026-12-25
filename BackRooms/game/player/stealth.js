// =============================================================================
// game/player/stealth.js — esconderijos, prender a respiração e queda pelo
// noclip do chão.
//   Escondido, segure Shift ou Espaço: enquanto o fôlego dura, quem fareja a
//   porta (engine/entity/search.js) não te acha. Fôlego no fim = você arfa alto.
// Mixin: métodos copiados para o protótipo de Player (ver game/player/player.js).
// =============================================================================
import { _euler } from './player.js';
import { touchUI } from '../settings.js';

export class PlayerStealth {
  // ---------------------------------------------------------------------------
  // Esconderijos
  // ---------------------------------------------------------------------------
  hide(spot) {
    const g = this.game;
    if (this.hidden || g.state !== 'playing') return;
    this.hidden = spot;
    this.holdingBreath = false;
    this._breathReady = false; // Shift da corrida até aqui não conta: solte e aperte de novo
    spot.occupant = this; // NPCs com medo não tentam entrar (game/npc/fear.js)
    this._wasFlash = this.flashOn;
    this.flashOn = false;
    this.vel.set(0, 0, 0);
    this.look.quaternion.setFromEuler(_euler.set(0, spot.yaw, 0, 'YXZ'));
    if (spot.door) spot.door.visible = false; // por dentro, a vista passa pelas frestas (#hide-overlay)
    g.audio.doorOpen(spot.pos, 'wood');
    g.ui.setHidden(true);
    if (!g.flags.hideHint) {
      g.flags.hideHint = true;
      g.toast(`Escondido. Se algo parar na porta, ${touchUI ? 'toque em Fôlego' : 'segure Shift'} para prender a respiração. ${touchUI ? 'Interagir' : 'E'} para sair.`, 7);
    }
  }

  unhide() {
    const g = this.game;
    const spot = this.hidden;
    if (!spot) return;
    this.hidden = null;
    this.holdingBreath = false;
    if (spot.occupant === this) spot.occupant = null;
    if (spot.door) spot.door.visible = true;
    this.pos.set(spot.front.x, 0, spot.front.z);
    this.flashOn = !!this._wasFlash && this.battery > 0.02;
    g.audio.doorOpen(spot.pos, 'wood');
    g.ui.setHidden(false);
  }

  /** Fôlego dentro do esconderijo (chamado a cada quadro em que está escondido). */
  _breathHold(dt, keys, level) {
    const g = this.game;
    const key = !!(keys.ShiftLeft || keys.ShiftRight || keys.Space);
    if (!key) this._breathReady = true;
    const was = this.holdingBreath;
    this.holdingBreath = key && this._breathReady && this.stamina > 0;
    if (this.holdingBreath) {
      this.stamina = Math.max(0, this.stamina - 0.11 * dt); // ~9 s com o fôlego cheio
      if (this.stamina > 0) return;
      // acabou: a arfada sai alta
      this.holdingBreath = false;
      this._breathReady = false;
      this.exhausted = true;
      this.breathTimer = 1.1;
      g.audio.breath();
      g.makeNoise(this.pos.x, this.pos.z, 7);
      return;
    }
    if (was) g.audio.breath(); // soltou o ar
    this.stamina = Math.min(1, this.stamina + 0.14 * dt);
    if (this.exhausted && this.stamina > 0.35) this.exhausted = false;
    // respiração audível quando há algo por perto (é o que ela ouve)
    this.breathTimer -= dt;
    if (this.breathTimer <= 0) {
      this.breathTimer = this.exhausted ? 1.25 : 2.6;
      if (this.exhausted || level.entities.some((e) => e.active && e.pos.distanceTo(this.pos) < 9)) g.audio.breath();
    }
  }

  /** Alguma entidade está farejando a porta deste esconderijo? */
  sniffedBy(level) {
    return this.hidden ? level.entities.find((e) => e.active && e.sniffing === this.hidden) || null : null;
  }

  /** Susto do começo da perseguição: devolve fôlego e cansa menos por 3 s. */
  adrenalineRush() {
    const now = this.game.time();
    if (now < (this._rushAt ?? 0)) return;
    this._rushAt = now + 25;
    this.rushT = 3;
    this.stamina = Math.min(1, this.stamina + 0.25);
    this.exhausted = false;
  }

  // ---------------------------------------------------------------------------
  // Noclip pelo chão / chegada caindo
  // ---------------------------------------------------------------------------
  startFall() {
    if (this.falling > 0) return;
    this.falling = 0.001;
    this.game.audio.noclipWhoosh();
    this.game.toast('O chão some debaixo dos seus pés…', 3);
  }
}
