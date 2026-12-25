// =============================================================================
// game/entities.js — Cria uma entidade no nível (geração, eventos, console):
//   spawnStalker(game, level, opts, onde)   onde = { x, y } célula ou { x, z } metros
// Aplica dificuldade e fitas especiais e liga o que é do jogo, não do motor: o
// Ladrão de Pele fala (com frases de outra conversa) e dá para falar com ele.
// =============================================================================
import * as THREE from 'three';
import { Stalker } from '../engine/entity/index.js';
import { worldToCell } from '../engine/maze.js';
import { difficulty, tuneEntity } from './difficulty.js';
import { mut } from './mutators.js';
import { NAMES } from './lore.js';
import { BYE, SMALLTALK, ORIGIN, HELLO_AGAIN } from './npc/lines.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function spawnStalker(game, level, opts, at) {
  const e = new Stalker(game.scene, game.sprite, game.audio, opts);
  const { maze } = level;
  const c = at.z === undefined ? at : worldToCell(maze, at.x, at.z);
  e.reset(maze, level.collision, { x: clamp(c.x, 0, maze.W - 1), y: clamp(c.y, 0, maze.H - 1) });
  if (at.z !== undefined) {
    e.pos.set(at.x, 0, at.z);
    e.origin?.copy(e.pos);
  }
  tuneEntity(e, difficulty(game));
  if (mut(game, 'ears')) {
    e.o.hearing *= 1.7;
    e.o.sight *= 0.75;
  }
  level.entities.push(e);
  if (e.o.disguise) giveVoice(game, level, e);
  return e;
}

/**
 * O Ladrão de Pele só repete o que já ouviu: despedidas quando você chega, um caso
 * pela metade, a mesma frase duas vezes. A boca não acompanha (creatures/skin.js).
 */
function giveVoice(game, level, e) {
  const name = NAMES.survivor[Math.floor(Math.random() * NAMES.survivor.length)];
  const agent = { name, faction: 'independentes', model: { avatar: e.creature?.avatar || '' }, pos: e.pos };
  e.alias = name;
  const lines = [BYE.independentes, SMALLTALK.independentes, ORIGIN.independentes, HELLO_AGAIN].flat(3).filter((t) => typeof t === 'string' && !/[(]/.test(t));
  let t = 2 + Math.random() * 3;
  let last = null;
  let nth = 0;
  const say = () => {
    // às vezes repete a mesma, igualzinha
    if (!last || Math.random() > 0.45) last = lines[Math.floor(Math.random() * lines.length)];
    nth++;
    const r = game.voice.say(agent, last, { pos: { x: e.pos.x, y: 1.5, z: e.pos.z }, rate: nth > 2 ? 0.92 : 0.97, fill: false });
    game.ui.subtitle(name, last, '#c9c2a8', Math.max(2.4, r.dur + 0.3), { voiced: true });
    return r.dur;
  };
  level.updates.push((dt) => {
    if (!e.active || !e.disguised || game.state !== 'playing') return;
    const d = e.pos.distanceTo(game.player.pos);
    if (d > 10 || level.collision.segmentBlocked(e.pos.x, e.pos.z, game.player.pos.x, game.player.pos.z)) return;
    t -= dt;
    if (t > 0 || game.ui.subT > 0) return;
    t = say() + 3 + Math.random() * 4;
  });
  const at = new THREE.Vector3();
  level.interactables.push({
    get position() {
      return at.set(e.pos.x, 1.5, e.pos.z);
    },
    radius: 2.3,
    facing: 0.4,
    label: () => `Falar com ${name}`,
    enabled: () => e.active && e.disguised,
    action: (g) => {
      say();
      g.toast('A voz sai. A boca não se mexe. Os olhos não piscam.', 4);
      g.flags.journalTips.add('Ladrão de Pele: gente de verdade pisca e mexe a boca quando fala. Ele, não. Afaste-se sem dar as costas.');
      setTimeout(() => (e.provoked = true), 1100);
    },
  });
}
