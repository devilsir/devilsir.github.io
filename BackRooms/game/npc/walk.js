// =============================================================================
// game/npc/walk.js — Andar com naturalidade (NPCs e amigos).
//   pace(agent, speed, dt)          velocidade com arranque e parada (ninguém
//                                   sai do lugar já a toda velocidade)
//   navTo(agent, x, z, speed, …)    vai até um ponto: reto se o corpo passa, senão
//                                   pela grade; corta quinas e se destrava sozinho
//   clearWalk(level, a, x, z, mode) o corpo passa em linha reta de a até (x,z)?
// O agente precisa de: pos, t (relógio próprio) e _move(tx, tz, speed, dt, level).
// =============================================================================
import { worldToCell, findPath } from '../../engine/maze.js';
import { cellPoint } from './fear.js';

const R = 0.27;

/** Velocidade suavizada deste quadro (m/s). */
export function pace(agent, speed, dt) {
  // ficou parado por um instante: arranca de novo do zero
  if (agent.t - (agent._paceAt ?? -1) > 0.15) agent._pace = 0.35;
  agent._paceAt = agent.t;
  const v = agent._pace ?? 0.35;
  agent._pace = v + (speed - v) * Math.min(1, dt * (speed > 3 ? 7 : speed > v ? 4 : 8));
  return agent._pace;
}

export function clearWalk(level, a, x, z, mode) {
  const col = level.collision;
  if (col.segmentBlocked(a.x, a.z, x, z)) return false;
  const n = Math.ceil(Math.hypot(x - a.x, z - a.z) / 0.3);
  for (let k = 1; k < n; k++) if (col.overlaps(a.x + ((x - a.x) * k) / n, a.z + ((z - a.z) * k) / n, R, mode)) return false;
  return true;
}

/** Um passo na direção de (x,z). Retorna true se andou. nav.stuck conta as vezes que travou. */
export function navTo(agent, x, z, speed, dt, level) {
  const n = (agent.nav ||= { path: null, t: 0, free: false, x, z, check: 0, px: agent.pos.x, pz: agent.pos.z, stuck: 0 });
  if (Math.hypot(n.x - x, n.z - z) > 1.2) n.t = 0; // mudou o destino
  // sem sair do lugar por 0,8 s: ignora o caminho reto e refaz pela grade
  n.check += dt;
  if (n.check > 0.8) {
    n.stuck = Math.hypot(agent.pos.x - n.px, agent.pos.z - n.pz) < 0.18 ? n.stuck + 1 : 0;
    n.check = 0;
    n.px = agent.pos.x;
    n.pz = agent.pos.z;
    if (n.stuck) n.t = 0;
  }
  n.t -= dt;
  if (n.t <= 0) {
    n.t = 0.35 + Math.random() * 0.15;
    n.x = x;
    n.z = z;
    n.free = !n.stuck && Math.hypot(x - agent.pos.x, z - agent.pos.z) < 12 && clearWalk(level, agent.pos, x, z, agent.colMode);
    if (n.free) n.path = null;
    else {
      const a = worldToCell(level.maze, agent.pos.x, agent.pos.z);
      const b = worldToCell(level.maze, x, z);
      n.path = findPath(level.maze, a.x, a.y, b.x, b.y);
      // corta a quina: pula para o ponto seguinte se já passa reto
      while (!n.stuck && n.path.length > 1) {
        const c = cellPoint(level, n.path[1].x, n.path[1].y, agent.pos, agent.colMode);
        if (!clearWalk(level, agent.pos, c.x, c.z, agent.colMode)) break;
        n.path.shift();
      }
    }
  }
  let gx = x;
  let gz = z;
  const c = n.path?.[0];
  if (c) {
    const p = cellPoint(level, c.x, c.y, agent.pos, agent.colMode);
    if (Math.hypot(p.x - agent.pos.x, p.z - agent.pos.z) < 0.4) n.path.shift();
    gx = p.x;
    gz = p.z;
  }
  return agent._move(gx, gz, speed, dt, level);
}
