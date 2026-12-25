// =============================================================================
// game/npc/fear.js — reação de NPCs e amigos às entidades (o "medo").
// updateFear(agente, …) roda antes da IA normal; enquanto há perigo ele manda:
//   flee  corre para longe: esconderijo livre (armário/painel do nível) se houver
//         um perto e fora do caminho da entidade; senão uma célula longe dela.
//         O caminho pela grade CONTORNA a entidade (células perto dela ficam
//         fechadas) — ninguém foge passando do lado dela.
//         Dentro do esconderijo some e espera a calma voltar.
//         Se a entidade ainda não o percebeu (quiet): congela um instante,
//         agachado, e sai de fininho; só corre se ela notar ou chegar perto.
//   fight armados atiram de longe; desarmados só dão socos se encurralados
//         (entidade a <2,2 m) ou se receberam a ordem de atacar (o.attack —
//         amigos do grupo, tecla G). Ferido demais → foge; sem a ordem, não corre
//         atrás da entidade.
// O agente precisa de: pos, hp, _move(tx,tz,speed,dt,level) e (opcional) group/rig.
// Opções: { brave 0..1, armed, attack, speed, name, anchor {x,z} (foge para o
// lado de alguém), regroup(entidade) → {moving} para correr atrás de quem lidera
// em vez de fugir por conta (null = foge), onPanic(agent, 'flee'|'fight'|'quiet', entidade) }.
// agent.sneaking fica true enquanto ele se move agachado; agent.alarmT > 0 (um
// vizinho gritou: game/npc/chat.js) faz notar a entidade de mais longe.
// =============================================================================
import { worldToCell, cellCenter, findPath, passable, DIRS } from '../../engine/maze.js';

const SCAN = 0.25;
const OFFS = [[0, 0], [0.9, 0], [-0.9, 0], [0, 0.9], [0, -0.9], [0.8, 0.8], [-0.8, 0.8], [0.8, -0.8], [-0.8, -0.8]];

/**
 * Ponto livre dentro da célula (x,y) para andar por ela: o centro, ou o lugar
 * livre mais perto do agente (buraco, móvel ou pilar no meio da célula — antes
 * o agente empurrava o centro bloqueado para sempre).
 */
export function cellPoint(level, x, y, from, mode) {
  const c = cellCenter(level.maze, x, y);
  let best = null;
  let bd = Infinity;
  for (const [ox, oz] of OFFS) {
    const px = c.x + ox;
    const pz = c.z + oz;
    if (level.collision.overlaps(px, pz, 0.32, mode)) continue;
    if (ox === 0 && oz === 0) return c;
    const d = Math.hypot(px - from.x, pz - from.z);
    if (d < bd) {
      bd = d;
      best = { x: px, z: pz };
    }
  }
  return best || c;
}

/** Entidade ativa mais perigosa perto de pos (com linha de visão, ou colada). */
export function scanThreat(level, pos, range, me) {
  let best = null;
  let bd = range;
  for (const e of level.entities) {
    if (!e.active || e.harmless || e.o.aquatic) continue;
    const d = Math.hypot(e.pos.x - pos.x, e.pos.z - pos.z);
    const huntingMe = e.state === 'hunt' && e.prey?.ref === me;
    const r = huntingMe ? range * 1.6 : range;
    if (d > r || d > bd * (huntingMe ? 1.6 : 1)) continue;
    if (d > 2.5 && level.collision.segmentBlocked(pos.x, pos.z, e.pos.x, e.pos.z)) continue;
    best = e;
    bd = d;
  }
  return best ? { e: best, d: Math.hypot(best.pos.x - pos.x, best.pos.z - pos.z) } : null;
}

function setVisible(agent, v) {
  if (agent.group) agent.group.visible = v;
  if (agent.rig) agent.rig.root.visible = v;
}

/** A entidade já sabe de alguém (deste agente, de você…) ou está procurando? */
const isAware = (e) => e.state === 'chase' || e.state === 'hunt' || e.alert > 0.45;

/** Libera o esconderijo reservado (ainda não ocupado). */
function release(agent) {
  const s = agent.fear?.target?.spot;
  if (s && s.occupant === agent && agent.fear.hidden !== s) s.occupant = null;
}

/** Sai do esconderijo (ou zera o medo ao trocar de nível). */
export function clearFear(agent, show = true) {
  const f = agent.fear;
  if (!f) return;
  release(agent);
  if (f.hidden) {
    f.hidden.occupant = null;
    const fr = f.hidden.front;
    agent.pos.set(fr.x, 0, fr.z);
    f.hidden = null;
    if (show) setVisible(agent, true);
  }
  agent.fear = null;
}

/** Esconderijo livre perto, que não fique na direção da ameaça. */
function pickHideSpot(level, agent, threat) {
  let best = null;
  let bd = 14;
  const tx = threat.pos.x - agent.pos.x;
  const tz = threat.pos.z - agent.pos.z;
  const tl = Math.hypot(tx, tz) || 1;
  for (const s of level.hideSpots || []) {
    if (s.occupant || !s.front) continue;
    const sx = s.front.x - agent.pos.x;
    const sz = s.front.z - agent.pos.z;
    const d = Math.hypot(sx, sz);
    if (d > bd) continue;
    if (d > 1.5 && (sx * tx + sz * tz) / (d * tl) > 0.35) continue; // passaria pela entidade
    if (Math.hypot(s.front.x - threat.pos.x, s.front.z - threat.pos.z) < 3) continue;
    best = s;
    bd = d;
  }
  return best;
}

/** BFS pela grade sem passar pelas células em volta da ameaça. */
function bfsAvoid(maze, sx, sy, threat) {
  const { W, H } = maze;
  const dist = new Int32Array(W * H).fill(-1);
  const prev = new Int32Array(W * H).fill(-1);
  const q = new Int32Array(W * H);
  let head = 0;
  let tail = 0;
  const s = sy * W + sx;
  dist[s] = 0;
  prev[s] = s;
  q[tail++] = s;
  const R2 = (maze.cell * 1.1) ** 2;
  while (head < tail) {
    const id = q[head++];
    const x = id % W;
    const y = (id / W) | 0;
    for (let d = 0; d < 4; d++) {
      if (!passable(maze, x, y, d)) continue;
      const nx = x + DIRS[d].dx;
      const ny = y + DIRS[d].dy;
      const n = ny * W + nx;
      if (dist[n] !== -1) continue;
      if (threat) {
        const cx = (nx + 0.5) * maze.cell - threat.pos.x;
        const cz = (ny + 0.5) * maze.cell - threat.pos.z;
        if (cx * cx + cz * cz < R2) continue;
      }
      dist[n] = dist[id] + 1;
      prev[n] = id;
      q[tail++] = n;
    }
  }
  return { dist, prev };
}

/** Caminho (células, sem a inicial) que contorna a ameaça; [] se não houver. */
function pathAvoid(maze, a, b, threat) {
  const { prev } = bfsAvoid(maze, a.x, a.y, threat);
  const W = maze.W;
  const s = a.y * W + a.x;
  const t = b.y * W + b.x;
  if (s === t || prev[t] === -1) return [];
  const path = [];
  for (let c = t; c !== s; c = prev[c]) path.push({ x: c % W, y: (c / W) | 0 });
  return path.reverse();
}

/** Célula alcançável a 4–10 passos (sem passar pela ameaça), a mais longe possível dela. */
export function pickFarCell(level, agent, threat, anchor = null) {
  const m = level.maze;
  const a = worldToCell(m, agent.pos.x, agent.pos.z);
  const { dist } = bfsAvoid(m, a.x, a.y, threat);
  let best = null;
  let bs = -Infinity;
  for (let i = 0; i < dist.length; i++) {
    const d = dist[i];
    if (d < 4 || d > 10) continue;
    const c = cellCenter(m, i % m.W, Math.floor(i / m.W));
    const s = Math.hypot(c.x - threat.pos.x, c.z - threat.pos.z) - d * 0.4 + Math.random() * 0.3 - (anchor ? Math.min(14, Math.hypot(c.x - anchor.x, c.z - anchor.z)) * 0.45 : 0);
    if (s > bs) {
      bs = s;
      best = c;
    }
  }
  return best;
}

function walkTo(agent, level, x, z, speed, dt, avoid = null) {
  const f = agent.fear;
  let gx = x;
  let gz = z;
  // travado (móvel no caminho, quina): usa o caminho pela grade e, se não adiantar, troca de destino
  f.stuckT = (f.stuckT || 0) + dt;
  if (f.stuckT > 0.7) {
    const moved = f.lastP ? Math.hypot(agent.pos.x - f.lastP.x, agent.pos.z - f.lastP.z) : 1;
    f.lastP = { x: agent.pos.x, z: agent.pos.z };
    f.stuckT = 0;
    if (moved < 0.25) {
      f.forcePath = 1.6;
      f.path = null;
      f.stuckN = (f.stuckN || 0) + 1;
      if (f.stuckN > 2) {
        f.stuckN = 0;
        f.targetT = 0; // escolhe outro lugar
      }
    } else f.stuckN = 0;
  }
  f.forcePath = Math.max(0, (f.forcePath || 0) - dt);
  if (f.forcePath > 0 || level.collision.segmentBlocked(agent.pos.x, agent.pos.z, x, z)) {
    f.repath -= dt;
    if (f.repath <= 0 || !f.path?.length) {
      f.repath = 0.7;
      const a = worldToCell(level.maze, agent.pos.x, agent.pos.z);
      const b = worldToCell(level.maze, x, z);
      f.path = avoid ? pathAvoid(level.maze, a, b, avoid) : [];
      if (!f.path.length) f.path = findPath(level.maze, a.x, a.y, b.x, b.y);
    }
    const c = f.path?.[0];
    if (c) {
      const cc = cellPoint(level, c.x, c.y, agent.pos, agent.colMode);
      if (Math.hypot(cc.x - agent.pos.x, cc.z - agent.pos.z) < 0.45) f.path.shift();
      gx = cc.x;
      gz = cc.z;
    }
  } else f.path = null;
  return agent._move(gx, gz, speed, dt, level);
}

function face(agent, x, z, dt) {
  const t = Math.atan2(x - agent.pos.x, z - agent.pos.z);
  agent.yaw += Math.atan2(Math.sin(t - agent.yaw), Math.cos(t - agent.yaw)) * Math.min(1, dt * 8);
}

/**
 * @returns {{moving:boolean}|null}  null = sem perigo (segue a IA normal)
 */
export function updateFear(agent, game, level, dt, o = {}) {
  const f = (agent.fear ||= { mode: null, scan: Math.random() * SCAN, calm: 0, hidden: null, target: null, path: null, repath: 0, atk: 0, hunter: null });
  f.scan -= dt;
  f.atk -= dt;
  agent.sneaking = false;
  agent.alarmT = Math.max(0, (agent.alarmT || 0) - dt);
  if (f.scan <= 0) {
    f.scan = SCAN;
    const th = scanThreat(level, agent.pos, f.mode ? 13 : agent.alarmT > 0 ? 16 : 10, agent);
    if (th) {
      f.threat = th.e;
      f.calm = f.hidden ? 9 : 5;
      if (!f.mode) {
        const brave = (o.brave ?? 0) * ((agent.hp ?? 100) > 50 ? 1 : 0.2);
        const cornered = th.d < 2.2 && Math.random() < brave; // encurralado: reage no soco
        f.mode = o.attack || cornered || (o.armed && th.d > 3 && Math.random() < 0.85) ? 'fight' : 'flee';
        f.target = null;
        f.quiet = f.mode === 'flee' && !isAware(th.e) && th.d > 4.5;
        f.holdT = 0.8 + Math.random() * 1.8;
        o.onPanic?.(agent, f.quiet ? 'quiet' : f.mode, th.e);
        if (f.mode === 'flee' && !f.quiet && Math.random() < 0.6) game.audio.scream?.(agent.pos, agent.pos.distanceTo(game.player.pos) > 12);
      } else if (f.quiet && (isAware(th.e) || th.d < 4)) {
        // notou (ou chegou perto demais): acabou a discrição
        f.quiet = false;
        f.targetT = 0;
        if (f.mode === 'flee') o.onPanic?.(agent, 'flee', th.e);
      }
    } else if (f.mode) f.calm -= SCAN;
  }
  if (!f.mode) return null;
  const e = f.threat;

  // escondido: espera a calma (ou ser arrancado de lá pela entidade)
  if (f.hidden) {
    if (f.flushed || f.calm <= 0 || !e?.active) {
      const flushed = f.flushed;
      clearFear(agent);
      if (flushed) {
        agent.fear = { mode: 'flee', scan: SCAN, calm: 5, hidden: null, target: null, path: null, repath: 0, atk: 0, threat: e, noHide: 6 };
      }
      return { moving: false };
    }
    agent.pos.set(f.hidden.pos.x, 0, f.hidden.pos.z);
    return { moving: false, hidden: true };
  }
  if (f.calm <= 0 || !e?.active) {
    release(agent);
    agent.fear = null;
    return null;
  }

  const d = Math.hypot(e.pos.x - agent.pos.x, e.pos.z - agent.pos.z);
  // ordem de atacar chegou (ou acabou) no meio do susto
  if (o.attack && f.mode === 'flee' && (agent.hp ?? 100) > 45) {
    release(agent);
    f.mode = 'fight';
    f.target = null;
  } else if (!o.attack && !o.armed && f.mode === 'fight' && d > 2.6) {
    f.mode = 'flee'; // sem a ordem, não corre atrás dela
    f.target = null;
  }

  if (f.mode === 'fight') {
    if ((agent.hp ?? 100) < 40) {
      f.mode = 'flee';
      f.target = null;
      return { moving: false };
    }
    if (o.armed) {
      let moving = false;
      if (d < 3.2) moving = walkTo(agent, level, agent.pos.x - (e.pos.x - agent.pos.x), agent.pos.z - (e.pos.z - agent.pos.z), o.speed ?? 3.4, dt); // recua atirando
      else if (d > 9 && o.attack) moving = walkTo(agent, level, e.pos.x, e.pos.z, 2.4, dt);
      face(agent, e.pos.x, e.pos.z, dt);
      if (f.atk <= 0 && d < 10) {
        f.atk = 1.1 + Math.random() * 0.5;
        game.audio.gunshot(agent.pos);
        game.makeNoise(agent.pos.x, agent.pos.z, 14);
        if (Math.random() < 0.55) e.damage(16, agent.pos);
      }
      return { moving };
    }
    if (d > 1.15) return { moving: walkTo(agent, level, e.pos.x, e.pos.z, o.speed ?? 3.4, dt) };
    face(agent, e.pos.x, e.pos.z, dt);
    if (f.atk <= 0) {
      f.atk = 0.8 + Math.random() * 0.3;
      game.audio.punch?.(e.pos);
      game.makeNoise(agent.pos.x, agent.pos.z, 7);
      e.damage(o.attack ? 12 : 9, agent.pos);
      // o soco atordoa um pouco — no máximo a cada 2,5 s (vários socando não a travam para sempre)
      const now = performance.now();
      if (!(e._punchStunUntil > now)) {
        e.stun = Math.max(e.stun, 0.5);
        e._punchStunUntil = now + 2500;
      }
    }
    return { moving: false };
  }

  // flee
  if (f.noHide > 0) f.noHide -= dt;
  if (f.quiet && e.state === 'chase' && d < 16) {
    // começou a perseguição: mesmo sem ver, dá para ouvir. Acabou a discrição
    f.quiet = false;
    f.targetT = 0;
    o.onPanic?.(agent, 'flee', e);
  }
  if (f.quiet) {
    agent.sneaking = true;
    if (f.holdT > 0) {
      f.holdT -= dt; // prende a respiração e não tira o olho dela
      face(agent, e.pos.x, e.pos.z, dt * 0.6);
      return { moving: false };
    }
  }
  if (!f.quiet && o.regroup) {
    const m = o.regroup(e);
    if (m) {
      release(agent);
      f.target = null;
      return m;
    }
  }
  if (!f.target || f.targetT <= 0) {
    release(agent);
    const spot = f.noHide > 0 ? null : pickHideSpot(level, agent, e);
    if (spot) {
      spot.occupant = agent;
      f.target = { x: spot.front.x, z: spot.front.z, spot };
    } else {
      const c = pickFarCell(level, agent, e, o.anchor);
      f.target = c ? { x: c.x, z: c.z } : { x: agent.pos.x - (e.pos.x - agent.pos.x), z: agent.pos.z - (e.pos.z - agent.pos.z) };
    }
    f.targetT = f.target.spot ? 12 : 5;
    f.path = null;
  }
  f.targetT -= dt;
  const t = f.target;
  const dd = Math.hypot(t.x - agent.pos.x, t.z - agent.pos.z);
  if (t.spot && dd < 0.55) {
    // entra no esconderijo
    f.hidden = t.spot;
    agent.pos.set(t.spot.pos.x, 0, t.spot.pos.z);
    setVisible(agent, false);
    game.audio.doorOpen?.(t.spot.pos, 'wood');
    return { moving: false, hidden: true };
  }
  if (!t.spot && dd < 0.6) f.targetT = 0; // chegou: escolhe outro ponto se ainda há perigo
  if (f.boost > 0) f.boost -= dt;
  return { moving: walkTo(agent, level, t.x, t.z, f.quiet ? 1.4 : (o.speed ?? 3.8) * (f.boost > 0 ? 1.3 : 1), dt, e) };
}
