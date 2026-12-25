// =============================================================================
// game/party/follow.js — Como os amigos te seguem: PELO SEU RASTRO.
//   Trail: quem você controla deixa pontos a cada 0,35 m (com "agachado" e "no
//   ar"). Cada amigo anda pelo rastro até ficar a `gap` m (medidos pelo rastro)
//   atrás de você — então passa exatamente por onde você passou: portas, túneis
//   baixos (agacha), painéis soltos abertos, porta automática, por cima de
//   muretas/cercas/buracos que você pulou.
//   - Atalho: se enxerga um ponto mais à frente do rastro com o corpo livre,
//     corta caminho (nunca pula trechos agachados/no ar).
//   - Perto de você e com vista: fica parado (virar a câmera não faz ninguém
//     correr em volta de você).
//   - Travado: 1) refaz o cursor, 2) caminho pela grade, 3) se você não está
//     vendo, reaparece no rastro atrás de você.
// Mixin: métodos copiados para o protótipo de Companion (ver companion.js).
// =============================================================================
import { worldToCell, findPath } from '../../engine/maze.js';
import { cellPoint } from '../npc/fear.js';

export const TRAIL = { step: 0.35, max: 320, teleport: 3 };
const R = 0.28;
// colisão dos amigos: passam pelos vãos "só do jogador" (túnel agachado, painel
// aberto, porta automática), mas não caem em buraco — a não ser pulando atrás de você
const MODE = { player: true, crouch: true, noHole: true };
const VAULT = { player: true, crouch: true, feet: 1.25 };

/** Rastro de quem lidera (PartySystem.trail). Índices absolutos (base = índice do 1º ponto). */
export class Trail {
  constructor() {
    this.pts = [];
    this.base = 0;
  }
  reset() {
    this.base += this.pts.length;
    this.pts.length = 0;
  }
  at(abs) {
    return this.pts[abs - this.base];
  }
  get end() {
    return this.base + this.pts.length - 1;
  }
  record(p) {
    const last = this.pts[this.pts.length - 1];
    const air = (p.air || 0) > 0.12;
    if (last) {
      const d = Math.hypot(p.pos.x - last.x, p.pos.z - last.z);
      if (d > TRAIL.teleport) this.reset(); // teleporte / troca de corpo
      else if (d < TRAIL.step) {
        if (air) last.air = true;
        if (p.crouching) last.crouch = true;
        return;
      }
    }
    this.pts.push({ x: p.pos.x, z: p.pos.z, crouch: !!p.crouching, air });
    if (this.pts.length > TRAIL.max) {
      this.pts.shift();
      this.base++;
    }
  }
  /** Índice do ponto a `gap` m (pelo rastro) atrás de `pos`; base-1 se o rastro é curto. */
  limitFor(pos, gap) {
    let acc = 0;
    let px = pos.x;
    let pz = pos.z;
    for (let i = this.pts.length - 1; i >= 0; i--) {
      const q = this.pts[i];
      acc += Math.hypot(q.x - px, q.z - pz);
      if (acc >= gap) return this.base + i;
      px = q.x;
      pz = q.z;
    }
    return this.base - 1;
  }
}

export class CompanionFollow {
  get colMode() {
    return this.vault > 0 ? VAULT : MODE;
  }

  /** Dá para o corpo do amigo ir em linha reta de A até B? */
  _clear(level, ax, az, bx, bz) {
    const col = level.collision;
    if (col.segmentBlocked(ax, az, bx, bz)) return false;
    const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.3);
    for (let k = 1; k <= n; k++) {
      const t = k / n;
      if (col.overlaps(ax + (bx - ax) * t, az + (bz - az) * t, R * 0.9, MODE)) return false;
    }
    return true;
  }

  /** Vai até (x,z): reto se livre, senão pela grade do labirinto. */
  _navTo(x, z, speed, dt, level) {
    if (this._clear(level, this.pos.x, this.pos.z, x, z)) {
      this.path = [];
      return this._move(x, z, speed, dt, level);
    }
    this.repath -= dt;
    if (this.repath <= 0 || !this.path.length) {
      this.repath = 0.6;
      const a = worldToCell(level.maze, this.pos.x, this.pos.z);
      const b = worldToCell(level.maze, x, z);
      this.path = findPath(level.maze, a.x, a.y, b.x, b.y);
    }
    let gx = x;
    let gz = z;
    if (this.path.length) {
      let c = cellPoint(level, this.path[0].x, this.path[0].y, this.pos, MODE);
      if (Math.hypot(c.x - this.pos.x, c.z - this.pos.z) < 0.45) {
        this.path.shift();
        if (this.path.length) c = cellPoint(level, this.path[0].x, this.path[0].y, this.pos, MODE);
      }
      // já enxerga a célula seguinte: corta a quina
      const n = this.path[1] && cellPoint(level, this.path[1].x, this.path[1].y, this.pos, MODE);
      const use = n && this._clear(level, this.pos.x, this.pos.z, n.x, n.z) ? n : c;
      gx = use.x;
      gz = use.z;
    }
    return this._move(gx, gz, speed, dt, level);
  }

  /** Conta segundos sem sair do lugar querendo andar. */
  _stuck(dt, wanted) {
    const s = (this.stk ||= { t: 0, x: this.pos.x, z: this.pos.z, n: 0 });
    if (!wanted) {
      s.t = 0;
      s.n = 0;
      s.x = this.pos.x;
      s.z = this.pos.z;
      return 0;
    }
    s.t += dt;
    if (s.t < 1) return s.n;
    const moved = Math.hypot(this.pos.x - s.x, this.pos.z - s.z);
    s.t = 0;
    s.x = this.pos.x;
    s.z = this.pos.z;
    s.n = moved < 0.3 ? s.n + 1 : 0;
    return s.n;
  }

  /** Você está vendo este amigo? (para não teletransportar na sua frente) */
  _seenByLeader(level, lp) {
    const d = Math.hypot(lp.x - this.pos.x, lp.z - this.pos.z);
    return d < 18 && !level.collision.segmentBlocked(lp.x, lp.z, this.pos.x, this.pos.z);
  }

  /** Reaparece no rastro atrás de você (ou logo atrás de você). */
  _catchUp(level, leader, trail, lim) {
    const col = level.collision;
    for (let k = Math.min(lim, trail.end); k >= trail.base && k > lim - 12; k--) {
      const p = trail.at(k);
      if (!col.overlaps(p.x, p.z, 0.3, MODE)) {
        this.place(p.x, p.z, leader.yaw);
        this.tc = k;
        return true;
      }
    }
    const spot = this.game.party._freeSpot(level, leader.pos.x, leader.pos.z, leader.yaw, this.slot);
    this.place(spot.x, spot.z, leader.yaw);
    this.tc = null;
    return true;
  }

  /** Um passo de "seguir". Retorna true se andou. */
  _follow(dt, level, leader, i, trail) {
    const lp = leader.pos;
    const gap = 1.25 + i * 0.85;
    const dl = Math.hypot(lp.x - this.pos.x, lp.z - this.pos.z);
    const lim = trail.limitFor(lp, gap);
    this.vault = Math.max(0, (this.vault || 0) - dt);
    // você agachado: eles também, quietos. Entidade distraída por perto (aware.js): agacham por conta
    const sneak = dl < 8 && (leader.crouching || (this.game.party.hush && !leader.running && dl < 5));

    // longe demais e fora da sua vista: alcança você "fora da tela"
    if (dl > 26 && !this._seenByLeader(level, lp)) this._catchUp(level, leader, trail, lim);

    // perto e com vista: fica (só olha para você)
    this._clearT = (this._clearT || 0) - dt;
    if (this._clearT <= 0) {
      this._clearT = 0.25;
      this._nearClear = dl < gap + 0.5 && this._clear(level, this.pos.x, this.pos.z, lp.x, lp.z);
    }
    if (dl < gap + 0.5 && this._nearClear) {
      this.crouching = sneak;
      this._stuck(dt, false);
      this.tc = null;
      return this._stepAside(dt, level, leader);
    }

    // caminho pela grade (fallback / destravar)
    this.gridT = Math.max(0, (this.gridT || 0) - dt);
    const stuckN = this._stuck(dt, true);
    if (stuckN === 1 && !this._st1) {
      this._st1 = true;
      this.tc = null;
    } else if (stuckN === 2 && !this._st2) {
      this._st2 = true;
      this.gridT = 2.5;
    } else if (stuckN >= 3) {
      this._st1 = this._st2 = false;
      this.stk.n = 0;
      if (!this._seenByLeader(level, lp)) this._catchUp(level, leader, trail, lim);
      else this.gridT = 3;
    }
    if (stuckN === 0) this._st1 = this._st2 = false;

    const run = dl > gap + 4 || leader.running;
    const speedFor = (rem, crouch) => (crouch ? Math.min(2, 1.2 + rem) : run ? (dl > 8 ? 4.9 : 4.4) : Math.min(2.6, Math.max(1.2, 0.9 + rem * 1.6)));

    // cursor no rastro
    if (lim < trail.base || this.gridT > 0) return this._gridFollow(dt, level, lp, speedFor(dl - gap, sneak), sneak);
    if (this.tc == null || this.tc < trail.base || this.tc > trail.end) {
      this.tc = null;
      for (let k = lim; k >= trail.base && k > lim - 160; k--) {
        const p = trail.at(k);
        if (Math.hypot(p.x - this.pos.x, p.z - this.pos.z) > 9) continue;
        if (this._clear(level, this.pos.x, this.pos.z, p.x, p.z)) {
          this.tc = k;
          break;
        }
      }
      if (this.tc == null) return this._gridFollow(dt, level, lp, speedFor(dl - gap, sneak), sneak);
    }
    // atalho: ponto mais adiantado que dá para ver (sem pular trecho agachado/no ar)
    this._cutT = (this._cutT || 0) - dt;
    if (this._cutT <= 0 && this.tc < lim) {
      this._cutT = 0.3;
      let maxK = lim;
      for (let k = this.tc + 1; k <= lim; k++) {
        const q = trail.at(k);
        if (q.crouch || q.air) {
          maxK = k;
          break;
        }
      }
      for (let k = maxK; k > this.tc; k--) {
        const q = trail.at(k);
        if (Math.hypot(q.x - this.pos.x, q.z - this.pos.z) > 9) continue;
        if (this._clear(level, this.pos.x, this.pos.z, q.x, q.z)) {
          this.tc = k;
          break;
        }
      }
    }
    let p = trail.at(this.tc);
    if (this.tc < lim && Math.hypot(p.x - this.pos.x, p.z - this.pos.z) < 0.45) {
      this.tc++;
      p = trail.at(this.tc);
    }
    const prev = trail.at(this.tc - 1);
    if (this.tc >= lim && Math.hypot(p.x - this.pos.x, p.z - this.pos.z) < 0.5) {
      this.crouching = sneak || p.crouch;
      this._stuck(dt, false);
      return false;
    }
    if (p.air || prev?.air) {
      if (!(this.vault > 0)) this.hopT = 0;
      this.vault = 0.35;
    }
    const crouch = sneak || p.crouch || !!prev?.crouch || this._needsCrouch(level);
    this.crouching = crouch;
    // quanto falta até o lugar dele no rastro (para andar no seu ritmo, sem ficar para trás)
    const rem = Math.hypot(p.x - this.pos.x, p.z - this.pos.z) + Math.max(0, lim - this.tc) * TRAIL.step;
    return this._move(p.x, p.z, speedFor(rem, crouch), dt, level);
  }

  _gridFollow(dt, level, lp, speed, crouch) {
    this.crouching = crouch || this._needsCrouch(level);
    return this._navTo(lp.x, lp.z, this.crouching ? 1.35 : speed, dt, level);
  }

  /** Dentro (ou na boca) de um túnel baixo? */
  _needsCrouch(level) {
    const b = level.collision.overlaps(this.pos.x, this.pos.z, R + 0.12, { player: true, crouch: false });
    return !!b?.needsCrouch;
  }
}
