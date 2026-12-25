// =============================================================================
// engine/entity/search.js — a entidade PROCURA você (estado 'investigate'):
//   - vai até onde ouviu/viu algo, para, escuta e olha em volta;
//   - confere mais alguns pontos por perto, na direção em que você fugia;
//   - às vezes confere um esconderijo: fareja na frente da porta. Quem estiver
//     dentro e respirando é achado (prender a respiração: game/player/stealth.js);
//   - sem achar nada, volta a patrulhar… ou fica em silêncio, esperando.
// Também guarda por um tempo onde te percebeu (memory) e o que já cansou de ouvir.
// Mixin: métodos copiados para o protótipo de Stalker (ver engine/entity/stalker.js).
// =============================================================================
import { worldToCell, cellCenter, bfs } from '../maze.js';

const R = (a, b) => a + Math.random() * (b - a);
export const MEMORY = 60; // s lembrando onde te percebeu pela última vez

const SNIFF_FIND = 1.7; // s respirando com ela na porta até ser achado

export class StalkerSearch {
  /** Vai conferir um ponto (barulho, vulto). Larga a busca que estava fazendo. */
  _goCheck(x, z) {
    this.state = 'investigate';
    this.search = null;
    this.sniffing = null;
    this.ambushT = 0;
    this.wait = 0;
    this.legT = 0;
    this._setGoal(x, z);
  }

  /** Procura em volta de um ponto; (vx, vz) = para onde você corria. */
  _beginSearch(x, z, vx = 0, vz = 0, n = 3) {
    const { maze } = this;
    const v = Math.hypot(vx, vz);
    const o = worldToCell(maze, x, z);
    const dist = bfs(maze, o.x, o.y);
    const list = [];
    // esconderijos bem perto: às vezes ela desconfia
    for (const s of this._hides || []) {
      const d = Math.hypot(s.front.x - x, s.front.z - z);
      if (d < 7 && list.length < 2 && Math.random() < 0.45) list.push({ x: s.front.x, z: s.front.z, spot: s });
    }
    // células a 1–4 passos: prefere a direção da fuga e espalha os pontos
    const cells = [];
    for (let i = 0; i < dist.length; i++) {
      if (dist[i] < 1 || dist[i] > 4 || maze.solid[i]) continue;
      const c = cellCenter(maze, i % maze.W, Math.floor(i / maze.W));
      const dx = c.x - x;
      const dz = c.z - z;
      const along = v > 0.5 ? (dx * vx + dz * vz) / (v * (Math.hypot(dx, dz) || 1)) : 0;
      cells.push({ x: c.x, z: c.z, w: along * 1.6 + Math.random() - Math.abs(dist[i] - 2.5) * 0.15 });
    }
    while (list.length < n && cells.length) {
      let best = null;
      let bw = -Infinity;
      for (const c of cells) {
        let near = Infinity;
        for (const p of list) near = Math.min(near, Math.hypot(p.x - c.x, p.z - c.z));
        const w = c.w - (near < maze.cell * 1.5 ? 2 : 0);
        if (w > bw) {
          bw = w;
          best = c;
        }
      }
      list.push(best);
      cells.splice(cells.indexOf(best), 1);
    }
    // o mais perto primeiro (não fica indo e voltando)
    list.sort((a, b) => Math.hypot(a.x - this.pos.x, a.z - this.pos.z) - Math.hypot(b.x - this.pos.x, b.z - this.pos.z));
    this.search = { list, cur: null };
    this.state = 'investigate';
  }

  /** Movimento no estado 'investigate'. */
  _investigate(dt, ctx, speed) {
    if (this.wait > 0) {
      this.wait -= dt;
      if (this.sniffing) this._sniff(dt, ctx);
      else this._lookAround(dt);
      if (this.wait <= 0 && this.state === 'investigate') this._nextCheck();
      return;
    }
    // tempo de sobra para o caminho inteiro; se estourar, ficou presa num canto e segue em frente
    if (!this.legT) this.legMax = 6;
    this.legT = (this.legT || 0) + dt;
    const arrived = this._followPath(speed, dt);
    this.legMax = Math.max(this.legMax, this.legT + (this.legT < 1 ? 6 + ((this.path?.length || 0) * this.maze.cell) / (this.o.speed.investigate * 0.55) : 0));
    if (!arrived && this.legT < this.legMax) return;
    // chegou: para e presta atenção
    this.legT = 0;
    this.lookYaw = null;
    if (!this.search) this._beginSearch(this.goal?.x ?? this.pos.x, this.goal?.z ?? this.pos.z, 0, 0, 2);
    const spot = this.search.cur?.spot;
    if (spot && Math.hypot(spot.front.x - this.pos.x, spot.front.z - this.pos.z) < 1.2) {
      this.sniffing = spot;
      this.sniffT = 0;
      this.wait = R(2.6, 3.8);
      this.audio.entityClose?.({ x: this.pos.x, y: 1.6, z: this.pos.z });
    } else this.wait = this.o.blind ? R(2, 3.6) : R(0.9, 2.1); // o Ouvinte escuta por mais tempo
  }

  _nextCheck() {
    this.sniffing = null;
    const p = this.search?.list.shift();
    if (!p) return this._endSearch();
    this.search.cur = p;
    this.legT = 0;
    this._setGoal(p.x, p.z);
  }

  /** Nada: desiste… ou finge que desistiu (parada e calada, de tocaia). */
  _endSearch() {
    this.state = 'patrol';
    this.search = this.sniffing = this.goal = null;
    this.alert = Math.min(this.alert, 0.2);
    this.lookYaw = null;
    if (!this.o.limp && Math.random() < 0.25) {
      this.wait = this.ambushT = R(6, 11);
      this.voiceTimer = this.wait + 2;
    } else this.wait = R(0.4, 1.5);
  }

  /** Na frente do esconderijo, farejando. */
  _sniff(dt, ctx) {
    const s = this.sniffing;
    this._turnTo(Math.atan2(s.pos.x - this.pos.x, s.pos.z - this.pos.z), dt);
    if (!ctx.hidden || ctx.hideSpot !== s || ctx.holdingBreath || this.ignoringPlayer) return;
    this.sniffT += dt;
    if (this.sniffT < SNIFF_FIND) return;
    this.sniffing = this.search = null;
    this.sawHide = true;
    this.wait = 0;
    this.alert = 1;
    this.state = 'chase';
    this.lostTimer = 0;
    this.lastSeen = { x: s.front.x, z: s.front.z };
    this._onAggro();
  }

  /** Parada: vira a cabeça para um lado, depois para o outro (nunca para a parede). */
  _lookAround(dt) {
    this.lookT = (this.lookT || 0) - dt;
    if (this.lookYaw == null || this.lookT <= 0) {
      this.lookT = R(0.8, 1.8);
      const side = (this.lookSide = -(this.lookSide || 1));
      let yaw = this.heading;
      for (let i = 0; i < 5; i++) {
        const a = this.heading + side * R(0.5, 1.9);
        yaw = a;
        if (!this.collision.segmentBlocked(this.pos.x, this.pos.z, this.pos.x + Math.sin(a) * 2.5, this.pos.z + Math.cos(a) * 2.5)) break;
      }
      this.lookYaw = yaw;
    }
    this._turnTo(this.lookYaw, dt * 0.45);
  }

  /** Lembra onde te percebeu (a patrulha volta a passar por ali). */
  _remember(x, z) {
    this.memory = { x, z, t: this.uTime.value };
  }

  /**
   * Barulho repetido no mesmo lugar, sem nada lá, deixa de interessar.
   * @returns {number} multiplicador do raio em que ela dá atenção (0..1)
   */
  _habituation(x, z) {
    const now = this.uTime.value;
    this.heard = (this.heard || []).filter((h) => now - h.t < 40);
    const h = this.heard.find((q) => Math.hypot(q.x - x, q.z - z) < 3.5);
    if (!h) {
      this.heard.push({ x, z, n: 1, t: now });
      return 1;
    }
    h.t = now;
    return 0.55 ** h.n++;
  }

  /** Avisa as outras entidades por perto: o grito diz onde você está. */
  _callOthers(x, z) {
    for (const e of this._pack || []) {
      if (e === this || !e.active || e.frozen || e.possessed || e.ignoringPlayer || e.state !== 'patrol' || e.grace > 0) continue;
      if (Math.hypot(e.pos.x - this.pos.x, e.pos.z - this.pos.z) > 24 * Math.min(1.2, e.o.hearing)) continue;
      e._goCheck(x + R(-2, 2), z + R(-2, 2));
      e.alert = Math.max(e.alert, 0.3);
    }
  }

  /** Outra entidade da caçada que está te vendo agora (ela conta às outras onde você está). */
  _packEyes() {
    if (this.o.freezeWhenSeen || !this._pack) return null;
    for (const e of this._pack) {
      if (e === this || !e.active || e.frozen || e.state !== 'chase' || !e.tracking || !e.lastSeen) continue;
      if (Math.hypot(e.pos.x - this.pos.x, e.pos.z - this.pos.z) < 26) return e;
    }
    return null;
  }

  /**
   * Caçando em grupo: quem está mais longe não vai atrás, corta caminho — mira
   * onde você vai estar. null = persegue normalmente.
   */
  _flankPoint(ctx, dist) {
    if (dist < 6 || !ctx.vel || !this._pack) return null;
    const v = Math.hypot(ctx.vel.x, ctx.vel.z);
    if (v < 1) return null;
    const p = ctx.player;
    let leader = false;
    for (const e of this._pack) if (e !== this && e.active && e.state === 'chase' && Math.hypot(e.pos.x - p.x, e.pos.z - p.z) < dist) leader = true;
    if (!leader) return null;
    const cell = this.maze.cell;
    for (let k = 3; k >= 1; k--) {
      const x = p.x + (ctx.vel.x / v) * cell * k;
      const z = p.z + (ctx.vel.z / v) * cell * k;
      if (x > 0 && z > 0 && x < this.maze.W * cell && z < this.maze.H * cell && !this.collision.segmentBlocked(p.x, p.z, x, z)) return { x, z };
    }
    return null;
  }
}
