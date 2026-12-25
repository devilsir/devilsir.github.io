// =============================================================================
// engine/entity/navigation.js — navegação: metas, ruídos, patrulha, realocação, caminhos
// Mixin: métodos copiados para o protótipo de Stalker (ver engine/entity/stalker.js).
// =============================================================================
import { worldToCell, cellCenter, findPath, bfs } from '../maze.js';
import { MEMORY } from './search.js';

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
    if (this.ownNoise || !this.active || this.ignoringPlayer || this.possessed || this.state === 'chase' || this.state === 'hunt' || this.o.hunter) return;
    const d = Math.hypot(x - this.pos.x, z - this.pos.z);
    let r = radius * this.o.hearing;
    if (r !== Infinity && this.collision.segmentBlocked(this.pos.x, this.pos.z, x, z)) r *= 0.6;
    if (d > r) return;
    if (this.asleep) {
      if (d < r * 0.45) this.wakeUp({ x, z }); // barulho perto acorda (traits.js)
      return;
    }
    if (this.harmless) return;
    if (r !== Infinity && this.state === 'patrol' && d > r * this._habituation(x, z)) return; // já foi ver isso
    if (this.o.blind && d < r * 0.5) {
      // o Ouvinte dispara direto para a origem do som
      this.state = 'chase';
      this.lastSeen = { x, z };
      this.lostTimer = 0;
      this._onAggro();
      return;
    }
    // já está indo ver esse mesmo barulho
    if (this.state === 'investigate' && !this.search && this.goal && Math.hypot(this.goal.x - x, this.goal.z - z) < 4.5) return;
    this.alert = Math.max(this.alert, 0.3);
    this._goCheck(...this._blur({ x, z }, d));
  }

  _pickPatrolGoal(player) {
    const { W, H } = this.maze;
    let cx;
    let cy;
    const m = this.memory;
    const roll = Math.random();
    if (m && this.uTime.value - m.t < MEMORY && !this.ignoringPlayer && roll < 0.45) {
      // volta a rondar onde te percebeu
      const mc = worldToCell(this.maze, m.x, m.z);
      cx = mc.x + Math.round((Math.random() - 0.5) * 8);
      cy = mc.y + Math.round((Math.random() - 0.5) * 8);
    } else if (roll < 0.22) {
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
    const step = Math.min(d, this._pace(speed, Math.atan2(dx, dz), dt) * dt);
    // desviando de um móvel: o passo ganha um empurrão lateral (obstacles.js)
    const dir = this._detourDir(dx / d, dz / d, dt) || { x: dx / d, z: dz / d };
    const p = { x: this.pos.x + dir.x * step, z: this.pos.z + dir.z * step };
    // voando ou no teto: passa por cima do que é baixo
    this.collision.resolveCircle(p, 0.3, this.o.flies || this.ceil > 0.5 ? { feet: 1.3 } : undefined);
    // bateu numa estrutura construída: ataca (caçando, o ataque fica em prey.js)
    const hit = this.collision.lastHit;
    if (hit?.piece && this._build && hit.piece !== this.prey?.ref) {
      this.attackT -= dt;
      if (this.attackT <= 0) {
        this.attackT = 0.9;
        this.lungeT = 0.3;
        this.ownNoise = true;
        this._build.damage(hit.piece, this.o.breakDmg, this);
        this.ownNoise = false;
      }
    } else if (hit?.furn && !this.o.flies && !(this.ceil > 0.5)) this._obstacle(hit, dt, dx, dz); // móvel: contorna ou arrebenta
    this.pos.x = p.x;
    this.pos.z = p.z;
    this._turnTo(Math.atan2(dx, dz), dt);
    return false;
  }
  /** Corpo com peso: arranca aos poucos e perde velocidade ao mudar de direção (dá para driblar). */
  _pace(speed, dir, dt) {
    if (this.o.limp || this.o.freezeWhenSeen || this.o.hunter) return speed;
    const now = this.uTime.value;
    if (now - (this.paceAt ?? -1) > 0.25) this.spd = Math.min(this.spd || 0, 0.8); // estava parada
    this.paceAt = now;
    const off = Math.abs(Math.atan2(Math.sin(dir - this.heading), Math.cos(dir - this.heading)));
    const want = speed * (1 - 0.6 * Math.min(1, Math.max(0, off - 0.25) / 1.5));
    this.spd += (want - this.spd) * Math.min(1, dt * (want > this.spd ? 2.8 : 9));
    return this.spd;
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
      // corta caminho: se o ponto seguinte já está livre, não passa pelo centro da célula
      this.cutT = (this.cutT || 0) - dt;
      if (this.cutT <= 0) {
        this.cutT = 0.2;
        const n = this.path[this.pathIdx + 1];
        const to = n ? cellCenter(this.maze, n.x, n.y) : this.goal;
        if (to && this._clearWalk(to.x, to.z)) {
          this.pathIdx++;
          return false;
        }
      }
      if (this._moveToward(w.x, w.z, speed, dt)) this.pathIdx++;
      return false;
    }
    if (!this.goal) return true;
    return this._moveToward(this.goal.x, this.goal.z, speed, dt);
  }

  /** Dá para andar em linha reta até lá (corpo inteiro, sem móvel nem buraco)? */
  _clearWalk(x, z) {
    const dx = x - this.pos.x;
    const dz = z - this.pos.z;
    const d = Math.hypot(dx, dz);
    if (d > this.maze.cell * 2.5) return false;
    for (let s = 0.3; s < d; s += 0.3) if (this.collision.overlaps(this.pos.x + (dx / d) * s, this.pos.z + (dz / d) * s, 0.34)) return false;
    return true;
  }
}
