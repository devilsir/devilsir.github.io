// =============================================================================
// game/prey.js — lista de "presas" que as entidades podem caçar além do
// jogador (ctx.prey, lido em engine/entity/prey.js):
//   npc    NPCs do nível (menos o Capitão e os do Culto, que as adoram)
//   friend amigos do grupo (game/party/)
//   piece  defesas construídas (metralhadora, lança-chamas)
// Cada presa é um objeto estável por alvo (reaproveitado a cada frame).
// hurt() aplica o dano do jeito de cada um (morte do NPC, amigo levado,
// peça destruída).
// =============================================================================
import { killNPC } from './factions/behavior.js';
import { FACTIONS } from './factions/data.js';
import { flinch } from './npc/body-layer.js';

const cache = new WeakMap();

function npcPrey(game, level, npc) {
  let p = cache.get(npc);
  if (p) return p;
  p = {
    ref: npc,
    kind: 'npc',
    pos: npc.pos,
    r: 0.3,
    alive: () => !npc.dead && !npc.leaving,
    get hidden() {
      return !!npc.fear?.hidden;
    },
    get front() {
      return npc.fear?.hidden?.front;
    },
    get quiet() {
      return !!npc.sneaking; // agachado e devagar: só é visto de perto
    },
    noisy: () => !npc.sneaking && (!!npc.fear?.mode || (npc.walking && npc.moveSpeed > 2)),
    onHunted: (e) => npc.fear && (npc.fear.hunter = e),
    hurt: (dmg, e) => {
      if (npc.dead) return;
      npc.hp = (npc.hp ?? 100) - dmg;
      flinch(npc, e?.pos);
      game.audio.fleshHit?.(npc.pos);
      if (npc.fear) {
        npc.fear.hunter = e;
        npc.fear.boost = 3; // adrenalina: corre mais por alguns segundos
        if (npc.fear.hidden) npc.fear.flushed = true; // arrancado do esconderijo
      }
      if (npc.hp <= 0) killNPC(game, game.world.current, npc, null, 'entidade');
      else game.audio.scream?.(npc.pos, npc.pos.distanceTo(game.player.pos) > 14);
    },
  };
  cache.set(npc, p);
  return p;
}

function friendPrey(game, comp) {
  let p = cache.get(comp);
  if (p) return p;
  p = {
    ref: comp,
    kind: 'friend',
    pos: comp.pos,
    r: 0.3,
    alive: () => !comp.lost && !comp.downed && comp.visibleOrHidden,
    get quiet() {
      return !!(comp.sneaking || comp.crouching);
    },
    get hidden() {
      return !!comp.hideSpot; // com medo ou escondido junto com você (party/hide.js)
    },
    get front() {
      return comp.hideSpot?.front;
    },
    noisy: () => !comp.sneaking && (!!comp.fear?.mode || (comp.walking && comp.speed > 2.5)),
    onHunted: (e) => comp.fear && (comp.fear.hunter = e),
    hurt: (dmg, e) => comp.hurt?.(dmg, e),
  };
  cache.set(comp, p);
  return p;
}

function piecePrey(game, piece) {
  let p = cache.get(piece);
  if (p) return p;
  p = {
    ref: piece,
    kind: 'piece',
    pos: piece.center,
    r: 0.45,
    alive: () => !piece.dead,
    hidden: false,
    noisy: () => true,
    hurt: (dmg, e) => game.build.damage(piece, dmg, e),
  };
  cache.set(piece, p);
  return p;
}

const _list = [];

/** Presas do nível atual (array reaproveitado). */
export function collectPrey(game, level) {
  _list.length = 0;
  for (const n of level.npcs || []) {
    if (n.dead || n.leaving || n.faceless || n.immortal || n.kind === 'captain' || (n.possessed && game.creative?.active)) continue;
    if (FACTIONS[n.faction]?.worshipEntities) continue;
    _list.push(npcPrey(game, level, n));
  }
  for (const m of game.party?.members || []) {
    if (game.creative?.active || m.lost || m.drop > 0 || m.dropDelay > 0) continue;
    _list.push(friendPrey(game, m));
  }
  if (game.build?.level === level) for (const pc of game.build.live) if (!pc.dead && (pc.def.id === 'turret' || pc.def.id === 'flamer')) _list.push(piecePrey(game, pc));
  if (!game.creative?.active && !game.jerry?.control.host?.model) {
    const link = game.jerry?.control.combatTarget();
    if (link) _list.push(link);
  }
  return _list;
}
