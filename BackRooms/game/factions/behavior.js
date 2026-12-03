// =============================================================================
// game/factions/behavior.js — IA dos membros das comunidades.
// Cada NPC de facção recebe `npc.controller` (chamado por NPC.update). Ordem de
// prioridade a cada "pensamento" (~3×/s):
//   1. entidade perto → game/npc/fear.js (foge/esconde ou atira; o Culto não foge)
//   2. NPC de grupo inimigo à vista → briga (soco de perto / tiro de longe)
//   3. jogador hostil (reputação baixa ou provocado) → persegue e ataca
//   4. rotina: guarda patrulha o acampamento, trabalhador vagueia, sentado fica
// Mortes e brigas viram "acontecimentos" (level.happenings) que a câmera pode
// filmar, enfraquecem o grupo no andar e podem largar itens no chão.
// =============================================================================
import { worldToCell, cellCenter, findPath } from '../../engine/maze.js';
import { FACTIONS } from './data.js';
import { FOLLOWER } from '../jerry/data.js';
import { speak, followerVoice } from '../jerry/voice.js';

const LOOT_DROP = {
  meg: ['battery', 'almond_water', 'tape', 'ammo', 'flare', 'cereal_bar'],
  bntg: ['part', 'record', 'tape', 'lighter', 'rope', 'cereal_bar'],
  errantes: ['ration', 'wood', 'matches', 'rope', 'cereal_bar', 'bat'],
  culto: ['almond_water', 'part', 'matches', 'lighter'],
  saqueadores: ['scrap', 'fuel', 'battery', 'pipe', 'crowbar', 'ammo', 'molotov'],
  jerry: ['jerry_pamphlet', 'sunflower_seeds', 'almond_water'],
  independentes: ['ration', 'cereal_bar', 'matches', 'rope'],
};

function los(level, a, b) {
  return !level.collision.segmentBlocked(a.x, a.z, b.x, b.z);
}

/** Anda até (tx,tz), contornando paredes pelo grid do labirinto. */
function goTo(npc, tx, tz, speed, dt, level) {
  let x = tx;
  let z = tz;
  if (level.collision.segmentBlocked(npc.pos.x, npc.pos.z, tx, tz)) {
    const ai = npc.ai;
    ai.repath -= dt;
    if (ai.repath <= 0 || !ai.route?.length) {
      ai.repath = 0.8;
      const a = worldToCell(level.maze, npc.pos.x, npc.pos.z);
      const b = worldToCell(level.maze, tx, tz);
      ai.route = findPath(level.maze, a.x, a.y, b.x, b.y).slice(0, 6);
    }
    const c = ai.route[0];
    if (c) {
      const cc = cellCenter(level.maze, c.x, c.y);
      x = cc.x;
      z = cc.z;
      if (Math.hypot(cc.x - npc.pos.x, cc.z - npc.pos.z) < 0.4) ai.route.shift();
    }
  } else npc.ai.route = null;
  return npc._move(x, z, speed, dt, level);
}

function face(npc, x, z, dt) {
  const target = Math.atan2(x - npc.pos.x, z - npc.pos.z);
  npc.yaw += Math.atan2(Math.sin(target - npc.yaw), Math.cos(target - npc.yaw)) * Math.min(1, dt * 8);
}

/** Registra algo filmável (briga, morte, ritual) por alguns segundos. */
export function happening(level, type, pos, extra = {}) {
  level.happenings ||= [];
  level.happenings.push({ type, x: pos.x, z: pos.z, t: 6, ...extra });
}

/** Mata um NPC (foge do mundo com um grito). */
export function killNPC(game, level, npc, killerFaction = null, cause = 'briga') {
  if (npc.dead) return;
  npc.dead = true;
  npc.controller = null;
  npc.sitting = false;
  game.audio.scream?.(npc.pos, npc.pos.distanceTo(game.player.pos) > 14);
  happening(level, 'death', npc.pos, { faction: npc.faction, cause });
  game.factions.casualty(level.id, npc.faction, killerFaction);
  const drops = LOOT_DROP[npc.faction];
  if (drops && level.addPickup && Math.random() < 0.7) {
    const id = drops[Math.floor(Math.random() * drops.length)];
    level.addPickup(id, npc.pos.clone().setY(0.01));
  }
  npc.leave();
}

/** Ataque de um NPC no jogador. */
function hitPlayer(game, npc, dmg, ranged) {
  const p = game.player;
  if (game.creative?.god) return;
  p.sanity = Math.max(0, p.sanity - dmg);
  p.stamina = Math.max(0, p.stamina - 0.25);
  game.postfx.uniforms.uDamage.value = Math.max(game.postfx.uniforms.uDamage.value, 0.55);
  game.shake = Math.max(game.shake || 0, 0.35);
  if (!ranged) game.audio.punch?.(p.pos);
  game.audio.grunt?.(p.pos);
  game.toast(`${npc.name} (${FACTIONS[npc.faction].name}) te ${ranged ? 'acertou um tiro de raspão' : 'acertou'}!`, 1.6);
}

/** Cria o controlador de um membro de comunidade. */
export function makeController(npc) {
  const F = FACTIONS[npc.faction] || FACTIONS.independentes;
  npc.hp ??= 100;
  npc.ai = { think: Math.random() * 0.3, mode: 'idle', target: null, atkT: 0, fleeT: 0, route: null, repath: 0, wanderT: 1 + Math.random() * 3, aggroPlayer: 0 };
  return (dt, game, level, distPlayer) => {
    const ai = npc.ai;
    if (npc.dead) return { moving: false };
    if (game.creative?.freezeAI) return { moving: false };
    ai.think -= dt;
    ai.atkT -= dt;
    ai.aggroPlayer = Math.max(0, ai.aggroPlayer - dt);
    if (ai.think <= 0) {
      ai.think = 0.3 + Math.random() * 0.15;
      decide(npc, F, game, level, distPlayer);
    }
    return act(npc, F, game, level, dt, distPlayer);
  };
}

function decide(npc, F, game, level, distPlayer) {
  const ai = npc.ai;
  // 1) entidades: o medo (fugir/esconder/lutar) fica em game/npc/fear.js, chamado pelo NPC antes desta IA
  // 2) inimigos de outros grupos
  if (!F.neutral) {
    let foe = null;
    let fd = 14;
    for (const o of level.npcs) {
      if (o === npc || o.dead || o.leaving || !o.faction || o.faction === npc.faction) continue;
      if (!game.factions.hostile(npc.faction, o.faction)) continue;
      const d = Math.hypot(o.pos.x - npc.pos.x, o.pos.z - npc.pos.z);
      if (d < fd && los(level, npc.pos, o.pos)) {
        fd = d;
        foe = o;
      }
    }
    if (foe) {
      if (ai.mode !== 'fight' || ai.target !== foe) {
        happening(level, 'fight', npc.pos, { a: npc.faction, b: foe.faction });
        if (game.player.pos.distanceTo(npc.pos) < 25) game.toast(`${F.name} e ${FACTIONS[foe.faction].name} estão brigando!`, 2.5);
      }
      ai.mode = 'fight';
      ai.target = foe;
      return;
    }
  }
  // 2b) aliados do jogador defendem você de quem está te atacando
  if (game.factions.alliedToPlayer(npc.faction)) {
    let bully = null;
    let bd = 16;
    for (const o of level.npcs) {
      if (o === npc || o.dead || o.leaving || o.faction === npc.faction || o.ai?.mode !== 'chasePlayer') continue;
      const d = Math.hypot(o.pos.x - npc.pos.x, o.pos.z - npc.pos.z);
      if (d < bd && los(level, npc.pos, o.pos)) {
        bd = d;
        bully = o;
      }
    }
    if (bully) {
      if (ai.target !== bully && game.player.pos.distanceTo(npc.pos) < 25) game.toast(`${npc.name} (${F.name}) te defende de ${bully.name}!`, 2.5);
      ai.mode = 'fight';
      ai.target = bully;
      return;
    }
  }
  // 3) jogador (Seguidores de Jerry: desconfiado já basta para tentarem te levar até ele)
  const p = game.player;
  const rep = game.factions.rep[npc.faction] ?? 0;
  const lure = F.converts && rep < -20 && !game.jerry?.tamed;
  const wantsPlayer = (game.factions.hostileToPlayer(npc.faction) || lure || ai.aggroPlayer > 0) && !game.world.current.safe;
  if (wantsPlayer && !p.hidden && distPlayer < (ai.mode === 'chasePlayer' ? 18 : 11) && los(level, npc.pos, p.pos)) {
    if (ai.mode !== 'chasePlayer') {
      game.audio.mumble?.(npc.pos);
      if (F.converts) {
        const line = FOLLOWER.chase[Math.floor(Math.random() * FOLLOWER.chase.length)];
        const dur = speak(game, followerVoice(npc.name), line, npc.pos);
        game.ui.subtitle?.(npc.name, line, F.hex, Math.max(2.5, dur + 0.3));
      }
      else if (game.factions.hostileToPlayer(npc.faction)) game.toast(`${npc.name} (${F.name}) vem atrás de você!`, 2);
    }
    ai.mode = 'chasePlayer';
    return;
  }
  ai.mode = 'idle';
  ai.target = null;
}

function act(npc, F, game, level, dt, distPlayer) {
  const ai = npc.ai;
  const p = game.player;
  switch (ai.mode) {
    case 'fight': {
      const o = ai.target;
      if (!o || o.dead || o.leaving) return (ai.mode = 'idle'), { moving: false };
      npc.sitting = false;
      const d = Math.hypot(o.pos.x - npc.pos.x, o.pos.z - npc.pos.z);
      let moving = false;
      if (F.armed && d < 9) {
        face(npc, o.pos.x, o.pos.z, dt);
        if (d < 3.5) moving = goTo(npc, npc.pos.x - (o.pos.x - npc.pos.x), npc.pos.z - (o.pos.z - npc.pos.z), 1.8, dt, level);
        if (ai.atkT <= 0) {
          ai.atkT = 1.2 + Math.random() * 0.5;
          game.audio.gunshot(npc.pos);
          game.makeNoise(npc.pos.x, npc.pos.z, 14);
          if (Math.random() < 0.45) damageNPC(game, level, o, 25 + Math.random() * 12, npc);
        }
      } else if (d > 1.15) moving = goTo(npc, o.pos.x, o.pos.z, 3.3, dt, level);
      else {
        face(npc, o.pos.x, o.pos.z, dt);
        if (ai.atkT <= 0) {
          ai.atkT = 0.85 + Math.random() * 0.3;
          game.audio.punch?.(o.pos);
          game.makeNoise(npc.pos.x, npc.pos.z, 7);
          if (Math.random() < 0.65) damageNPC(game, level, o, 15 + Math.random() * 12, npc);
        }
      }
      happening(level, 'fight', npc.pos, { a: npc.faction, b: o.faction, t: 0.5 });
      return { moving };
    }
    case 'chasePlayer': {
      npc.sitting = false;
      let moving = false;
      // Seguidores de Jerry não batem: agarram e arrastam até Jerry (game/jerry/capture.js)
      if (F.converts && distPlayer < 1.35 && !p.hidden) {
        game.jerry?.capture(npc);
        ai.mode = 'idle';
        return { moving: false };
      }
      if (F.armed && distPlayer < 8 && distPlayer > 2.5) {
        face(npc, p.pos.x, p.pos.z, dt);
        if (ai.atkT <= 0) {
          ai.atkT = 1.5 + Math.random() * 0.6;
          game.audio.gunshot(npc.pos);
          game.makeNoise(npc.pos.x, npc.pos.z, 14);
          if (Math.random() < 0.4) hitPlayer(game, npc, 0.07, true);
        }
      } else if (distPlayer > 1.2) moving = goTo(npc, p.pos.x, p.pos.z, 3.15, dt, level);
      else {
        face(npc, p.pos.x, p.pos.z, dt);
        if (ai.atkT <= 0) {
          ai.atkT = 1.1;
          hitPlayer(game, npc, 0.1, false);
        }
      }
      return { moving };
    }
    default:
      return idle(npc, game, level, dt, distPlayer);
  }
}

/** Dano de outro NPC (ou do console). */
export function damageNPC(game, level, npc, n, from = null) {
  if (npc.dead) return;
  npc.hp = (npc.hp ?? 100) - n;
  game.audio.grunt?.(npc.pos);
  if (from && npc.ai && npc.ai.mode !== 'fight' && npc.faction !== from.faction) {
    npc.ai.mode = 'fight';
    npc.ai.target = from;
  }
  if (npc.hp <= 0) killNPC(game, level, npc, from?.faction ?? null);
}

/** Rotina sem ameaça. */
function idle(npc, game, level, dt, distPlayer) {
  const ai = npc.ai;
  if (npc.sitting || npc.role === 'trader') return { moving: false };
  if (distPlayer < 3.2) return { moving: false }; // para para conversar
  const home = npc.home;
  ai.wanderT -= dt;
  if (!ai.goal && ai.wanderT <= 0) {
    const r = npc.role === 'patrol' ? 14 : home?.r || 4;
    const cx = npc.role === 'patrol' || !home ? npc.pos.x : home.x;
    const cz = npc.role === 'patrol' || !home ? npc.pos.z : home.z;
    for (let i = 0; i < 6; i++) {
      const a = Math.random() * Math.PI * 2;
      const d = Math.random() * r;
      const x = cx + Math.sin(a) * d;
      const z = cz + Math.cos(a) * d;
      const c = worldToCell(level.maze, x, z);
      if (c.x < 0 || c.y < 0 || c.x >= level.maze.W || c.y >= level.maze.H || level.maze.solid?.[c.y * level.maze.W + c.x]) continue;
      if (level.collision.overlaps(x, z, 0.3)) continue;
      ai.goal = { x, z };
      break;
    }
    ai.wanderT = 2;
  }
  if (ai.goal) {
    const moving = goTo(npc, ai.goal.x, ai.goal.z, npc.role === 'patrol' ? 1.4 : 1.1, dt, level);
    if (!moving || Math.hypot(ai.goal.x - npc.pos.x, ai.goal.z - npc.pos.z) < 0.35) {
      ai.goal = null;
      ai.wanderT = 2 + Math.random() * 6;
    }
    return { moving };
  }
  return { moving: false };
}

/**
 * Por frame, por nível: vozes das comunidades, rituais do Culto, câmera
 * irritando quem é filmado, e a simulação de domínio dos andares.
 */
export function updateSociety(dt, game, level) {
  game.factions.tick(dt, level.id);
  if (level.happenings) {
    for (const h of level.happenings) h.t -= dt;
    level.happenings = level.happenings.filter((h) => h.t > 0);
  }
  level.voiceT = (level.voiceT ?? 4) - dt;
  if (level.voiceT <= 0) {
    level.voiceT = 5 + Math.random() * 9;
    const talkers = level.npcs.filter((n) => n.member && !n.dead && !n.leaving && n.ai?.mode === 'idle' && n.pos.distanceTo(game.player.pos) < 20);
    if (talkers.length) {
      const n = talkers[Math.floor(Math.random() * talkers.length)];
      game.audio.mumble?.(n.pos);
    }
  }
  // rituais: cultistas parados perto do acampamento
  const camp = level.community;
  if (camp && level.npcs.some((n) => n.faction === 'culto' && !n.dead && n.ai?.mode === 'idle')) {
    if (camp.faction === 'culto') happening(level, 'ritual', camp.center, { t: 0.5, faction: 'culto' });
  }
  // Seguidores de Jerry espalham panfletos falsos pelo andar
  level.pamphletT = (level.pamphletT ?? 40) - dt;
  if (level.pamphletT <= 0) {
    level.pamphletT = 50 + Math.random() * 50;
    const fs = level.npcs.filter((n) => n.faction === 'jerry' && !n.dead && !n.leaving && n.ai?.mode === 'idle' && !n.sitting);
    if (fs.length && level.addPickup) {
      const n = fs[Math.floor(Math.random() * fs.length)];
      level.addPickup('jerry_pamphlet', n.pos.clone().setY(0.01));
      if (n.pos.distanceTo(game.player.pos) < 14) game.audio.paper?.(n.pos);
    }
  }
  // ser filmado irrita alguns grupos
  const fs = game.footage;
  if (fs?.recording) {
    for (const n of level.npcs) {
      if (!n.member || n.dead || (n.faction !== 'culto' && n.faction !== 'jerry')) continue;
      if (n.pos.distanceTo(game.player.pos) < 8 && los(level, n.pos, game.player.pos)) {
        n.annoyT = (n.annoyT || 0) + dt;
        if (n.annoyT > 4) {
          n.annoyT = 0;
          game.factions.addRep(n.faction, -3, n.faction === 'jerry' ? 'filmou os Seguidores' : 'filmou o ritual');
          if (game.factions.rep[n.faction] < -35) n.ai.aggroPlayer = 15;
          game.toast(n.faction === 'jerry' ? `${n.name}: "Jerry não gosta de câmeras. Jerry gosta de toque."` : `${n.name}: "Desligue isso. Os anjos não são espetáculo."`, 3);
        }
      }
    }
  }
}
