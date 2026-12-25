// =============================================================================
// core/interact.js — Interação com o mundo: o que está na mira (tecla E),
// coletar itens/notas, dar itens, recompensas de sobreviventes e quem
// atravessa portais junto com você.
// =============================================================================
import * as THREE from 'three';
import { game } from './context.js';
import { camera } from './renderer.js';
import { wallBetween } from '../engine/maze.js';
import { ITEMS } from '../game/items.js';
import { HUB_DOORS } from '../game/biomes.js';
import { touchUI } from '../game/settings.js';

const _fwd = new THREE.Vector3();
const _to = new THREE.Vector3();

/**
 * Há uma parede entre a pessoa e o objeto? Só conta parede do labirinto que
 * ainda bloqueia a visão: móveis, painéis e paredes já derrubadas não impedem.
 * O segmento para 0,3 m antes do alvo (portas e elevadores ficam NA parede).
 */
function throughWall(level, a, b, d) {
  if (d < 0.6) return false;
  const k = (d - 0.3) / d;
  const bx = a.x + (b.x - a.x) * k;
  const bz = a.z + (b.z - a.z) * k;
  return wallBetween(level.maze, a.x, a.z, bx, bz) && level.collision.segmentBlocked(a.x, a.z, bx, bz);
}

/** Interagível mais bem alinhado com a mira dentro do alcance. */
export function findInteractable(level) {
  camera.getWorldDirection(_fwd);
  const origin = game.player.thirdPerson ? game.player.eye : camera.position;
  let best = null;
  let bestScore = -Infinity;
  for (const it of level.interactables) {
    if (it.enabled && !it.enabled()) continue;
    _to.subVectors(it.position, origin);
    const d = _to.length();
    if (d > (it.radius || 2)) continue;
    const dot = _to.normalize().dot(_fwd);
    if (dot < (it.facing ?? 0.5)) continue;
    const score = dot * 2 - d * 0.3 - (it.furniture ? 0.8 : 0) + (it.pickup ? 0.15 : 0); // móveis perdem para portas/pessoas; itens ganham
    if (score > bestScore && !throughWall(level, origin, it.position, d)) {
      bestScore = score;
      best = it;
    }
  }
  return best;
}

export function collectPickup(pk, level) {
  if (!pk.alive) return;
  const { audio, ui, inventory } = game;
  pk.alive = false;
  pk.model.parent?.remove(pk.model);
  audio.pickup();
  if (pk.lootId) game.flags.looted.add(pk.lootId);
  if (!pk.thrown) game.stats.add('items');
  if (pk.item === 'lost_tape') game.tapes.collect(pk.tapeId);
  else if (pk.item === 'note') {
    const n = pk.note;
    game.flags.notesRead.add(n.id);
    if (n.friend) {
      const h = (game.flags.house ||= {}); // bilhete de um amigo perdido (game/party/house.js)
      if (!(h.hint ||= []).includes(n.friend)) h.hint.push(n.friend);
    }
    if (n.code) {
      game.flags.codeNotes[n.id] = n;
      game.flags.knownCodes.add(n.code.door);
      game.flags.journalTips.add(`Código da porta ${n.code.door} do Hub: ${n.code.code}`);
    }
    ui.openReader(n.title, n.text);
  } else {
    const n = ITEMS[pk.item].pickup || 1; // fósforos vêm 8, munição 6…
    inventory.add(pk.item, n);
    if (!game.flags.throwHint && ['stone', 'scrap', 'wood'].includes(pk.item)) {
      game.flags.throwHint = true;
      ui.toast(`${touchUI ? 'Grupo › Jogar arremessa' : 'Z joga'} pedra, sucata ou madeira: o barulho atrai entidades para longe de você.`, 7);
    }
    ui.toast(`${n > 1 ? `${n}× ` : ''}${ITEMS[pk.item].name} guardado na mochila.`);
  }
  // Level Fun: pegar coisas pode acordar os "convidados"
  const p = level.biome.ambushOnLoot;
  if (p && !game.creative.active && Math.random() < p) {
    const sleeper = level.entities.find((e) => e.dormant);
    if (sleeper) {
      sleeper.wake(game.player.pos);
      setTimeout(() => ui.toast('=)'), 600);
    }
  }
  game.makeNoise(game.player.pos.x, game.player.pos.z, 6);
}

export function giveItem(id, n = 1) {
  game.inventory.add(id, n);
  game.audio.pickup();
  game.ui.toast(`Você pegou ${n}× ${ITEMS[id].name}.`);
}

export function grantSurvivorReward() {
  const g = game;
  const codes = HUB_DOORS.filter((d) => d.lock?.type === 'code' && !g.flags.knownCodes.has(d.num) && !g.flags.unlockedHub.has(d.num));
  const r = Math.random();
  g.factions.addRep('meg', 4, 'ajudou um sobrevivente');
  if (codes.length && r < 0.35) {
    const d = codes[Math.floor(Math.random() * codes.length)];
    g.flags.knownCodes.add(d.num);
    g.flags.journalTips.add(`Código da porta ${d.num} do Hub: ${g.flags.codes[d.num]} (contado por um sobrevivente)`);
    return `Ouvi um guarda dizer: a porta ${d.num} do Hub abre com ${g.flags.codes[d.num]}.`;
  }
  if (r < 0.55 && !g.flags.knowsEmergency) {
    g.flags.knowsEmergency = true;
    g.flags.journalTips.add('Passagem rara: corredor vermelho de hospital (Nível !). Corra até a porta EXIT; ela leva ao Hub.');
    return 'Se um dia as luzes ficarem vermelhas e a sirene tocar… corra até a porta do fim. Não pare.';
  }
  const pool = [{ battery: 2 }, { ration: 2 }, { part: 2 }, { record: 1, battery: 1 }, { tape: 2 }, { cereal_bar: 2, matches: 1 }, { rope: 1, flare: 1 }];
  const items = pool[Math.floor(Math.random() * pool.length)];
  for (const [id, n] of Object.entries(items)) g.inventory.add(id, n);
  return `Tome, é o que eu tenho: ${Object.entries(items).map(([id, n]) => `${n}× ${ITEMS[id].name}`).join(', ')}.`;
}

/** Antes de atravessar um portal: sobreviventes escoltados vêm junto. */
export function onBeforeTransition() {
  const level = game.world.current;
  for (const n of level.npcs) {
    if (!n.following) continue;
    if (n.pos.distanceTo(game.player.pos) < 7) {
      n.following = false;
      n.helped = true;
      const text = grantSurvivorReward();
      setTimeout(() => game.ui.toast(`${n.name} atravessa com você e se despede. "${text}"`, 7), 1600);
    }
  }
}
