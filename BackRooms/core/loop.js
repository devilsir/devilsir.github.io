// =============================================================================
// core/loop.js — Loop principal: um passo de simulação por frame (step) e o
// update do estado 'playing' (jogador, visibilidade/ruído, entidades,
// interferência da câmera, luzes, comunidades, gravação, interação, HUD).
// =============================================================================
import * as THREE from 'three';
import { game } from './context.js';
import { renderer, scene, camera, flashlight } from './renderer.js';
import { rt, $ } from './runtime.js';
import { setState, beginPlay } from './flow.js';
import { startDeath, updateDying, updateRemembering } from './death.js';
import { beginStruggle, updateStruggle } from './struggle.js';
import { updateGamepad } from './gamepad.js';
import { updateDynamicResolution } from './options.js';
import { findInteractable } from './interact.js';
import { syncTouchControls } from './input.js';
import { updateSociety } from '../game/factions/behavior.js';
import { entityFx, settings, touchUI } from '../game/settings.js';
import { recordFrame } from './rewind.js';
import { updateThreatHud, hideThreatHud } from '../game/ui/threat.js';
import { collectPrey } from '../game/prey.js';
import { separateCrowd } from '../game/crowd.js';

const _fwd = new THREE.Vector3();
const timer = new THREE.Timer();
timer.connect(document);

function updatePlaying(dt, level) {
  const p = game.player;
  const cr = game.creative;
  const control = game.jerry.control;
  rt.gameTime += dt;
  if (control.active) control.update(dt, rt.keys, level);
  else p.update(dt, rt.keys, level);

  // visibilidade do jogador (luz, lanterna, câmera gravando, agachado) e ruído
  const flashOn = p.flashOn && flashlight.intensity > 1;
  let vis = 0.12 + (p.fixtureLight || 0) * 0.88;
  if (flashOn) vis = Math.max(vis, 0.8);
  if (game.camOn) vis += game.footage.recording ? 0.12 : 0.08; // a luzinha vermelha do REC
  if (p.crouching) vis *= 0.55;
  if (p.swimming) vis *= 0.8;
  if (p.crouching && level.coverAt) vis *= level.coverAt(p.pos.x, p.pos.z); // agachado no trigo
  vis = THREE.MathUtils.clamp(vis, 0, 1);
  let noise = p.noise + (game.camOn && !p.hidden ? 1 : 0);
  // cinema do Nível 94: à noite, quem está lá dentro não é visto
  const sheltered = !!level.shelterAt?.(p.pos.x, p.pos.z);
  const ignorePlayer = cr.active || cr.invisible || sheltered;
  if (ignorePlayer) {
    vis = 0;
    noise = 0;
  }
  camera.getWorldDirection(_fwd);
  const ectx = {
    player: p.pos,
    noise,
    visibility: vis,
    hidden: !!p.hidden || ignorePlayer,
    ignorePlayer,
    hideSpot: p.hidden,
    holdingBreath: p.holdingBreath,
    vel: p.vel,
    hideSpots: level.hideSpots,
    entities: level.entities,
    crouching: p.crouching,
    swimming: p.swimming,
    ceilAt: level.ceilAt,
    night: level.night ?? 0, // cidade desenhada: 0 dia … 1 noite
    flashOn: flashOn && !ignorePlayer,
    flashPos: p.flashPos,
    flashDir: p.flashDir,
    flashAngle: flashlight.angle,
    camPos: camera.position,
    camDir: _fwd,
    lightAt: (x, z) => level.lightAt(x, z),
    safe: level.safe,
    build: game.build,
    prey: cr.freezeAI ? null : collectPrey(game, level), // NPCs, amigos e defesas (engine/entity/prey.js)
  };

  // entidades
  let minDist = Infinity;
  let anyLos = false;
  let chasing = false;
  let alert = 0;
  const threats = [];
  for (const e of level.entities) {
    if (cr.freezeAI) {
      if (e.active && !e.harmless) threats.push(e.pos);
      minDist = Math.min(minDist, e.pos.distanceTo(p.pos));
      continue;
    }
    const info = e.update(dt, ectx);
    if (e.active && !e.harmless) threats.push(e.pos);
    if (info.dist < minDist) {
      minDist = info.dist;
      anyLos = info.los;
    }
    chasing ||= info.chasing;
    alert = Math.max(alert, info.alert || 0);
    if (info.caught && !cr.god) return beginStruggle(e) || startDeath('entity', e);
  }
  if (chasing && !rt.wasChasing) {
    game.audio.chaseStart?.();
    p.adrenalineRush();
  }
  rt.wasChasing = chasing;
  // aviso visual: sombra pulsando na borda da tela, do lado de onde a entidade vem
  updateThreatHud(game, level, camera, dt);
  game.ui.updateStealth(p, alert, chasing, vis);
  const prox = 1 - THREE.MathUtils.smoothstep(minDist, 3, 15);
  game.interference += (prox * (anyLos ? 1 : 0.6) - game.interference) * Math.min(1, dt * 4);
  const u = game.postfx.uniforms;
  // câmera desligada: sem a interferência na imagem/som para avisar da entidade
  u.uInterference.value = game.camOn ? game.interference * entityFx() : 0;
  // visão: limpa sem câmera; moldura + VHS leve com a câmera; VHS completo só gravando
  game.postfx.setVHS(game.camOn ? (game.footage.recording ? 1 : 0.28) : 0);
  u.uGrain.value += ((game.camOn ? 0.04 : 0.01) - u.uGrain.value) * Math.min(1, dt * 4);
  u.uVignette.value += ((game.camOn ? 0.7 : 0.3) - u.uVignette.value) * Math.min(1, dt * 4);
  game.audio.setStatic(game.camOn ? game.interference : 0, game.vhsOn);
  game.audio.setDrone(Math.max(1 - THREE.MathUtils.smoothstep(minDist, 4, 28), chasing ? 0.6 : 0));
  game.audio.setHeartRate(chasing || minDist < 10 ? 80 + (1 - Math.min(1, minDist / 12)) * 70 : p.hidden && minDist < 18 ? 70 : 0);
  // sonoplastia: trilha, silêncios, cortes e abafamento (engine/audio/director.js)
  game.audio.directorTick?.({ dt, minDist, chasing, alert, hidden: !!p.hidden, sanity: p.sanity, safe: level.safe, falling: !!p.holeFall, biome: level.id });

  level.updateFixtures(dt, game, threats);
  const hum = 0.18 + 0.82 * (1 - Math.min(1, Math.max(0, (level.nearestLit - 0.8) / 7)));
  game.audio.setHum(hum * level.nearestLevel);
  level.update(dt, game);
  updateSociety(dt, game, level);
  game.build.update(dt, level);
  game.party.update(dt, level);
  game.jerry.update(dt, level);
  game.gear.update(dt, level);
  separateCrowd(game, level); // jogador, amigos e NPCs não se atravessam
  game.quests.update(level, p);
  game.events.update(dt, level);
  game.smiler.update(dt, level);
  game.echo.update(dt, level);
  game.footage.update(dt, level);
  game.map.update(dt, level);
  game.stats.update(dt, level);
  game.saves.tick(dt, chasing || alert > 0.5 || p.falling > 0 || !!p.holeFall);

  if (p.sanity <= 0 && !cr.god) return startDeath('sanity');
  if (p.jerryConverted) {
    p.jerryConverted = false;
    if (!cr.god) return startDeath('jerry'); // tocou em Jerry (game/jerry/system.js)
  }
  if (p.fellToDeath) {
    p.fellToDeath = false;
    if (!cr.god) return startDeath('fall');
    p._resetJump();
    game.postfx.uniforms.uFade.value = 0;
    p.spawn(level.spawn.x, level.spawn.z, level.spawn.yaw); // modo deus: volta ao início do nível
  }

  if (rt.state === 'playing') {
    if (control.active) {
      rt.interactTarget = null;
      game.ui.prompt(control.prompt());
    } else if (p.hidden) {
      rt.interactTarget = null;
      const door = p.sniffedBy(level);
      game.ui.prompt(p.holdingBreath ? 'prendendo a respiração…' : door ? `<kbd>${touchUI ? 'Fôlego' : 'Shift'}</kbd> prenda a respiração!` : `<kbd>E</kbd> sair do ${p.hidden.label}`);
    } else if (!game.build.active) {
      rt.interactTarget = findInteractable(level);
      game.ui.prompt(rt.interactTarget ? `<kbd>E</kbd> ${rt.interactTarget.label()}` : '');
    } else rt.interactTarget = findInteractable(level);
  }
  u.uFade.value = Math.max(0, u.uFade.value - dt * 1.2);
  u.uDamage.value = Math.max(0, u.uDamage.value - dt * 1.5);
  u.uGlitch.value = Math.max(0, u.uGlitch.value - dt * 1.5);
  game.ui.updateHUD(p);
  syncTouchControls();
}

/** Miniatura do quadro atual (para os slots de save). */
function captureThumb() {
  try {
    const c = document.createElement('canvas');
    c.width = 192;
    c.height = 108;
    const src = renderer.domElement;
    const ar = 192 / 108;
    const sw = src.width / src.height > ar ? src.height * ar : src.width;
    const sh = sw / ar;
    c.getContext('2d').drawImage(src, (src.width - sw) / 2, (src.height - sh) / 2, sw, sh, 0, 0, 192, 108);
    game.lastThumb = c.toDataURL('image/jpeg', 0.55);
  } catch (e) {
    /* canvas indisponível */
  }
}

/** Um passo de simulação + render (separado do rAF para facilitar testes). */
export function step(dt, render = true) {
  dt *= game.creative.timeScale || 1;
  rt.realTime += dt;
  const level = game.world.current;
  if (rt.state === 'catalog') return;
  if (!game.postfx || !level) {
    renderer.render(scene, camera);
    return;
  }
  const u = game.postfx.uniforms;
  u.uFlash.value = settings.flashes ? 1 : 0;

  switch (rt.state) {
    case 'intro':
      if (rt.cutscene.update(dt)) {
        rt.cutscene = null;
        beginPlay();
      }
      break;
    case 'playing':
      updatePlaying(dt, level);
      break;
    case 'ui':
      if (game.ui.kind === 'dialogue' && game.ui.npc === level.jerry) {
        level.jerry?.updateDialogue(dt);
      } else if (game.ui.kind === 'dialogue') game.ui.npc?.tickDialogue?.(dt); // quem fala vira, gesticula e mexe a boca
      if (game.ui.kind === 'dialogue') game.ui.tickTalk(dt); // texto no ritmo da voz e câmera (ui/dialogue.js)
      break;
    case 'resting': {
      rt.restT += dt;
      u.uFade.value = rt.restT < 1 ? rt.restT : rt.restT < 2.4 ? 1 : Math.max(0, 1 - (rt.restT - 2.4));
      if (rt.restT > 1.2 && rt.restT - dt <= 1.2) {
        const p = game.player;
        p.sanity = Math.min(1, p.sanity + 0.6);
        p.energy = Math.min(1, p.energy + 0.6);
        p.stamina = 1;
        game.toast('Você descansou. A mente está mais leve.', 3);
      }
      if (rt.restT > 3.4) setState('playing');
      break;
    }
    case 'remembering':
      updateRemembering(dt, level, u);
      break;
    case 'dying':
      updateDying(dt, level, u);
      break;
    case 'struggle':
      updateStruggle(dt, level, u);
      break;
    case 'menu': {
      const t = rt.realTime * 0.05;
      const sp = level.spawn;
      camera.position.set(sp.x + Math.sin(t) * 0.6, 1.62, sp.z + Math.cos(t * 0.7) * 0.6);
      camera.quaternion.setFromEuler(new THREE.Euler(-0.05, rt.realTime * 0.04, Math.sin(rt.realTime * 0.3) * 0.01, 'YXZ'));
      flashlight.intensity = 0;
    flashlight.shadow.autoUpdate = false;
      game.player.pos.set(sp.x, 0, sp.z);
      level.updateFixtures(dt, game, []);
      u.uFade.value = Math.max(0, u.uFade.value - dt);
      break;
    }
    default:
      break;
  }
  if (rt.state !== 'playing') {
    hideThreatHud();
    syncTouchControls();
  }
  game.world.update(dt);
  game.atmosphere.update(dt, game.world.current);
  game.ui.update(dt);
  game.creative.update(dt);
  const body = game.player.rig?.root;
  if (body && !rt.cutscene) body.visible = rt.state === 'remembering' || ((game.player.thirdPerson || game.jerry.control.active) && !game.player.hidden && ['playing', 'ui', 'paused', 'resting', 'transition', 'console'].includes(rt.state));

  if (game.vhsOn) {
    const s = Math.floor(rt.gameTime);
    $('vhs-time').textContent = `SP ${Math.floor(s / 3600)}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }
  game.audio.updateListener(camera);
  game.audio.update(dt);
  if (render) {
    game.postfx.render(dt, rt.realTime);
    // capturas logo após o render (o buffer ainda está válido)
    game.footage.afterRender(renderer.domElement);
    recordFrame(renderer.domElement, dt); // fita da tela de morte (rewind.js)
    rt.thumbT = (rt.thumbT ?? 1) - dt;
    if (rt.state === 'playing' && rt.thumbT <= 0) {
      rt.thumbT = 4;
      captureThumb();
    }
  }
}

let rafId = 0;

function frame(timestamp) {
  rafId = 0;
  if (document.hidden) return;
  rafId = requestAnimationFrame(frame);
  timer.update(timestamp);
  const dt = timer.getDelta();
  updateGamepad(Math.min(dt, 0.05));
  updateDynamicResolution(dt);
  step(Math.min(dt, 0.05));
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  } else if (!rafId) {
    timer.reset?.();
    rafId = requestAnimationFrame(frame);
  }
});

export function startLoop() {
  if (!document.hidden && !rafId) rafId = requestAnimationFrame(frame);
}
