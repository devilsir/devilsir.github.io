// =============================================================================
// game/party/hide.js — Esconder junto com você.
//   Você entrou num esconderijo: quem está te seguindo procura um esconderijo
//   livre perto (armário, painel oco…) e entra também. Sem esconderijo, agacha
//   quieto perto de onde você entrou (parado e agachado não faz barulho).
//   Você saiu: cada um sai um pouco depois (0,3–1,4 s) e volta a seguir.
//   Uma entidade que os ataca lá dentro os arranca do esconderijo (hurt()).
// Mixin: métodos copiados para o protótipo de Companion (ver companion.js).
// =============================================================================
import { bfs, worldToCell } from '../../engine/maze.js';

export class CompanionHide {
  /** Esconderijo onde o amigo está agora (com medo ou junto com você). */
  get hideSpot() {
    return this.fear?.hidden || (this.stealth?.hidden ? this.stealth.spot : null);
  }

  /** Esconderijo livre a até ~5 células de caminho (não atravessa o mapa). */
  _pickHideSpot(level, leaderSpot) {
    const m = level.maze;
    const a = worldToCell(m, this.pos.x, this.pos.z);
    const dist = bfs(m, a.x, a.y);
    let best = null;
    let bd = 6;
    for (const s of level.hideSpots || []) {
      if (s === leaderSpot || s.occupant || !s.front) continue;
      const c = worldToCell(m, s.front.x, s.front.z);
      const steps = dist[c.y * m.W + c.x];
      if (steps < 0) continue;
      const d = steps + Math.hypot(s.front.x - this.pos.x, s.front.z - this.pos.z) / (m.cell * 4);
      if (d < bd) {
        bd = d;
        best = s;
      }
    }
    return best;
  }

  /** Sai do esconderijo / larga a reserva. */
  _leaveSpot() {
    const st = this.stealth;
    if (!st) return;
    this.stealth = null;
    if (st.spot?.occupant === this) st.spot.occupant = null;
    if (st.hidden) {
      const f = st.spot.front;
      this.pos.set(f.x, 0, f.z);
      if (this.rig) this.rig.root.visible = true;
      this.game.audio.doorOpen?.(st.spot.pos, 'wood');
    }
  }

  /**
   * Um quadro de "esconder junto". null = nada a fazer (segue a IA normal).
   * @returns {{moving:boolean, hidden?:boolean}|null}
   */
  _hideWithLeader(dt, level, leader) {
    const ph = this.game.player.hidden;
    let st = this.stealth;
    if (!ph) {
      if (!st) return null;
      if (st.hidden) {
        st.out ??= 0.3 + Math.random() * 1.1;
        st.out -= dt;
        if (st.out > 0) return { moving: false, hidden: true };
      }
      this._leaveSpot();
      return null;
    }
    if (this.mode !== 'follow' && !st) return null;
    if (!st) {
      const spot = this._pickHideSpot(level, ph);
      st = this.stealth = { spot, hidden: false, t: 0, react: 0.2 + Math.random() * 0.6 };
      if (spot) spot.occupant = this; // reservado
    }
    if (st.hidden) {
      this.pos.set(st.spot.pos.x, 0, st.spot.pos.z);
      return { moving: false, hidden: true };
    }
    if (st.react > 0) {
      st.react -= dt;
      return { moving: false };
    }
    st.t += dt;
    if (st.spot) {
      const f = st.spot.front;
      if (Math.hypot(f.x - this.pos.x, f.z - this.pos.z) < 0.6) {
        st.hidden = true;
        this.pos.set(st.spot.pos.x, 0, st.spot.pos.z);
        if (this.rig) this.rig.root.visible = false;
        this.game.audio.doorOpen?.(st.spot.pos, 'wood');
        return { moving: false, hidden: true };
      }
      const stuck = this._stuck(dt, true) >= 3;
      if (st.t < 12 && !stuck) {
        this.crouching = false;
        return { moving: this._navTo(f.x, f.z, 3.4, dt, level) };
      }
      // não conseguiu chegar: larga a reserva e agacha
      if (st.spot.occupant === this) st.spot.occupant = null;
      st.spot = null;
    }
    // sem esconderijo: agacha quieto perto de onde você entrou
    const fr = ph.front;
    const a = this.slot * 2.1 + 0.6;
    const tx = fr.x + Math.sin(a) * 1.1;
    const tz = fr.z + Math.cos(a) * 1.1;
    this.crouching = true;
    if (Math.hypot(tx - this.pos.x, tz - this.pos.z) > 0.5 && !level.collision.overlaps(tx, tz, 0.3, this.colMode)) return { moving: this._navTo(tx, tz, 1.35, dt, level) };
    return { moving: false };
  }
}
