// =============================================================================
// game/player/stealth.js — esconderijos e queda pelo noclip do chão
// Mixin: métodos copiados para o protótipo de Player (ver game/player/player.js).
// =============================================================================
import { _euler } from './player.js';

export class PlayerStealth {
  // ---------------------------------------------------------------------------
  // Esconderijos
  // ---------------------------------------------------------------------------
  hide(spot) {
    const g = this.game;
    if (this.hidden || g.state !== 'playing') return;
    this.hidden = spot;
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
      g.toast('Escondido. Fique quieto. E para sair. Se te viram entrar, eles vêm conferir.', 6);
    }
  }

  unhide() {
    const g = this.game;
    const spot = this.hidden;
    if (!spot) return;
    this.hidden = null;
    if (spot.occupant === this) spot.occupant = null;
    if (spot.door) spot.door.visible = true;
    this.pos.set(spot.front.x, 0, spot.front.z);
    this.flashOn = !!this._wasFlash && this.battery > 0.02;
    g.audio.doorOpen(spot.pos, 'wood');
    g.ui.setHidden(false);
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
