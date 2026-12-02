// =============================================================================
// engine/entity/navigation.js — navegação: metas, ruídos, patrulha, realocação, caminhos
// Mixin: métodos copiados para o protótipo de Stalker (ver engine/entity/stalker.js).
// =============================================================================
import { worldToCell, cellCenter, findPath, bfs } from '../maze.js';

export class StalkerNavigation {
  // ---------------------------------------------------------------------------
  // Navegação
  // ---------------------------------------------------------------------------
  _setGoal(x, z) {
    const from = worldToCell(this.maze, this.pos.x, this.pos.z);
    const to = worldToCell(this.maze, x, z);
    this.path = findPath(this.maze, from.x, from.y, to.x, to.y);
    this.pathIdx = 0;
    this.goal = { x, z };
  }

  /** Barulho externo (passos, coleta, construção, tiros). radius em metros. */
  hearNoise(x, z, radius = 10) {
    if (!this.active || this.ignoringPlayer || this.possessed || this.state === 'chase' || this.state === 'hunt' || this.o.hunter) return;
    const d = Math.hypot(x - this.pos.x, z - this.pos.z);
    let r = radius * this.o.hearing;
    if (r !== Infinity && this.collision.segmentBlocked(this.pos.x, this.pos.z, x, z)) r *= 0.6;
    if (d > r) return;
    if (this.o.blind && d < r * 0.5) {
      // o Ouvinte dispara direto para a origem do som
      this.state = 'chase';
      this.lastSeen = { x, z };
      this.lostTimer = 0;
      this._onAggro();
      return;
    }
    this.state = 'investigate';
    this.alert = Math.max(this.alert, 0.3);
    this._setGoal(x + (Math.random() - 0.5) * 1.5, z + (Math.random() - 0.5) * 1.5);
    this.wait = 0;
  }

  _pickPatrolGoal(player) {
    const { W, H } = this.maze;
    let cx;
    let cy;
    if (Math.random() < 0.35) {
      const pc = worldToCell(this.maze, player.x, player.z);
      cx = pc.x + Math.round((Math.random() - 0.5) * 12);
      cy = pc.y + Math.round((Math.random() - 0.5) * 12);
    } else {
      const ec = worldToCell(this.maze, this.pos.x, this.pos.z);
      cx = ec.x + Math.round((Math.random() - 0.5) * 20);
      cy = ec.y + Math.round((Math.random() - 0.5) * 20);
    }
    cx = Math.max(0, Math.min(W - 1, cx));
    cy = Math.max(0, Math.min(H - 1, cy));
    if (this.maze.solid[cy * W + cx]) return;
    const c = cellCenter(this.maze, cx, cy);
    this._setGoal(c.x, c.z);
  }

  _relocateNear(player, minD = 6, maxD = 9) {
    const pc = worldToCell(this.maze, player.x, player.z);
    const dist = bfs(this.maze, pc.x, pc.y);
    const options = [];
    for (let i = 0; i < dist.length; i++) {
      if (dist[i] >= minD && dist[i] <= maxD) {
        const c = cellCenter(this.maze, i % this.maze.W, Math.floor(i / this.maze.W));
        if (this.collision.segmentBlocked(c.x, c.z, player.x, player.z)) options.push(c);
      }
    }
    if (!options.length) return;
    const c = options[Math.floor(Math.random() * options.length)];
    this.pos.set(c.x, 0, c.z);
    this.path = [];
    this.goal = null;
  }

  _moveToward(tx, tz, speed, dt) {
    const dx = tx - this.pos.x;
    const dz = tz - this.pos.z;
    const d = Math.hypot(dx, dz);
    if (d < 0.2) return true;
    const step = Math.min(d, speed * dt);
    // desviando de um móvel: o passo ganha um empurrão lateral (obstacles.js)
    const dir = this._detourDir(dx / d, dz / d, dt) || { x: dx / d, z: dz / d };
    const p = { x: this.pos.x + dir.x * step, z: this.pos.z + dir.z * step };
    this.collision.resolveCircle(p, 0.3);
    // bateu numa estrutura construída: ataca (caçando, o ataque fica em prey.js)
    const hit = this.collision.lastHit;
    if (hit?.piece && this._build && hit.piece !== this.prey?.ref) {
      this.attackT -= dt;
      if (this.attackT <= 0) {
        this.attackT = 0.9;
        this.lungeT = 0.3;
        this._build.damage(hit.piece, this.o.breakDmg, this);
      }
    } else if (hit?.furn) this._obstacle(hit, dt, dx, dz); // móvel: contorna ou arrebenta
    this.pos.x = p.x;
    this.pos.z = p.z;
    this._turnTo(Math.atan2(dx, dz), dt);
    return false;
  }
  _turnTo(target, dt) {
    let diff = target - this.heading;
    diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    this.heading += diff * Math.min(1, dt * 6);
  }
  _followPath(speed, dt) {
    if (this.pathIdx < this.path.length) {
      const c = this.path[this.pathIdx];
      const w = cellCenter(this.maze, c.x, c.y);
      if (this._moveToward(w.x, w.z, speed, dt)) this.pathIdx++;
      return false;
    }
    if (!this.goal) return true;
    return this._moveToward(this.goal.x, this.goal.z, speed, dt);
  }
}
