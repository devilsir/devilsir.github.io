// =============================================================================
// core/struggle.js — Agarrão: quando uma entidade te pega, às vezes dá para se
// soltar. Estado 'struggle': aperte E (ou clique/toque/botão do controle) várias
// vezes antes do tempo acabar. Deu certo: ela cambaleia e você corre, com menos
// fôlego e sanidade. Deu errado, ou se faz pouco tempo desde o último: morte.
// O perseguidor do Nível ! nunca solta. Números em game/difficulty.js.
// =============================================================================
import * as THREE from 'three';
import { game } from './context.js';
import { camera, flashlight } from './renderer.js';
import { rt, $ } from './runtime.js';
import { setState } from './flow.js';
import { startDeath } from './death.js';
import { difficulty } from '../game/difficulty.js';

const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _t = new THREE.Vector3();
let S = null;

/** Tenta começar um agarrão. false = morte normal. */
export function beginStruggle(entity) {
  const d = difficulty(game);
  const last = game.flags.lastGrab ?? -Infinity;
  if (entity.o.hunter || game.world.current.id === 'emergency' || game.world.busy) return false;
  if (rt.gameTime - last < d.grabs) return false;
  game.flags.lastGrab = rt.gameTime;
  if (game.footage.recording) game.footage.toggleRecord();
  if (game.player.hidden) game.player.unhide();
  game.build.setActive(false);
  game.player.setThirdPerson(false);
  const from = { x: entity.pos.x, z: entity.pos.z };
  entity.pounce(camera);
  S = { e: entity, from, t: d.grabTime, max: d.grabTime, hits: 0, need: d.grabHits };
  setState('struggle');
  game.ui.prompt('');
  game.audio.sting?.(0.8);
  game.audio.entityClose?.(entity.pos);
  $('struggle').classList.add('show');
  draw();
  return true;
}

function draw() {
  $('struggle').style.setProperty('--p', Math.min(1, S.hits / S.need).toFixed(3));
  $('struggle').style.setProperty('--t', Math.max(0, S.t / S.max).toFixed(3));
}

/** Um puxão (E, clique, toque, controle). */
export function struggleHit() {
  if (rt.state !== 'struggle' || !S) return;
  S.hits++;
  game.shake = 0.5;
  game.audio.breath?.();
  if (S.hits >= S.need) return win();
  draw();
}

/** Tira a tela do agarrão (vitória, morte, menu). */
export function clearStruggle() {
  S = null;
  $('struggle').classList.remove('show');
}

function win() {
  const { e, from } = S;
  const p = game.player;
  clearStruggle();
  e.frozen = false;
  // empurrada para trás, até onde houver espaço
  const a = Math.atan2(from.x - p.pos.x, from.z - p.pos.z);
  let d = 2.4;
  const col = game.world.current.collision;
  while (d > 0.6 && col.segmentBlocked(p.pos.x, p.pos.z, p.pos.x + Math.sin(a) * (d + 0.4), p.pos.z + Math.cos(a) * (d + 0.4))) d -= 0.3;
  e.pos.set(p.pos.x + Math.sin(a) * d, 0, p.pos.z + Math.cos(a) * d);
  e.clearPursuit();
  e.stun = 6;
  e.grace = 4.5; // não percebe nem pega por alguns segundos
  p.stamina = Math.max(p.stamina * 0.5, 0.45);
  p.exhausted = false;
  p.sanity = Math.max(0.05, p.sanity - 0.15);
  game.audio.horrorHit?.(0.5);
  game.stats.add('escapes');
  setState('playing');
  game.toast('Você se solta! CORRA. Da próxima vez ela não larga tão fácil.', 4);
}

export function updateStruggle(dt, level, u) {
  if (!S) return setState('playing');
  S.t -= dt;
  const e = S.e;
  _t.set(e.pos.x, e.eyeHeight - 0.15, e.pos.z);
  _m.lookAt(camera.position, _t, camera.up);
  camera.quaternion.slerp(_q.setFromRotationMatrix(_m), Math.min(1, dt * 12));
  camera.position.x += (Math.random() - 0.5) * 0.02;
  camera.position.y += (Math.random() - 0.5) * 0.02;
  e.update(dt, { player: game.player.pos, noise: 0, visibility: 0, flashOn: false, flashPos: game.player.flashPos, flashDir: game.player.flashDir, flashAngle: 0 });
  flashlight.intensity = 12;
  u.uDamage.value = 0.15 + 0.35 * (1 - S.t / S.max);
  level.updateFixtures(dt, game, [e.pos]);
  draw();
  if (S.t > 0) return;
  clearStruggle();
  e.frozen = false;
  setState('playing'); // startDeath só aceita sair de 'playing'
  startDeath('entity', e);
}
