// =============================================================================
// core/death.js — Morte (pego por entidade ou sanidade zerada), tela de
// "sinal perdido" e ser "lembrado" (renascer no Marco da base / checkpoint
// com itens esquecidos e o corpo um pouco errado). Inclui as animações dos
// estados dying e remembering (chamadas pelo loop).
// =============================================================================
import * as THREE from 'three';
import { game } from './context.js';
import { camera, flashlight } from './renderer.js';
import { rt, $ } from './runtime.js';
import { setState, requestLock } from './flow.js';
import { QUOTE } from '../game/remembrance.js';
import { startRewind, clearFrames } from './rewind.js';
import { finishDaily } from '../game/daily.js';

const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _t = new THREE.Vector3();

export function startDeath(cause, entity) {
  game.jerry.control.stop();
  if (rt.state !== 'playing') return;
  if (game.creative.god) return;
  setState('dying');
  game.stats.onDeath(cause);
  game.smiler.vanish();
  game.echo.vanish();
  if (game.footage.recording) game.footage.toggleRecord();
  if (game.player.hidden) game.player.unhide();
  game.build.setActive(false);
  game.player.setThirdPerson(false);
  rt.deathT = 0;
  rt.deathCause = { cause, entity };
  game.ui.prompt('');
  if (entity) {
    entity.pounce(camera);
    if (!game.audio.deathScare?.()) game.audio.jumpscare();
  } else if (cause === 'fall') {
    game.audio.fallImpact?.(1);
  } else if (cause === 'jerry') {
    game.audio.jerrySquawk?.();
    game.audio.glitchHit();
  } else {
    game.audio.whisper(1.5);
    game.audio.glitchHit();
  }
  game.audio.setHeartRate(0);
}

export function respawn() {
  if (rt.state !== 'dead') return;
  const r = game.remembrance;
  const { lost, gained } = r.forget();
  clearFrames();
  const t = r.target();
  const p = game.player;
  p.reset(false);
  p.sanity = 0.6;
  p.energy = Math.max(p.energy, 0.6);
  p.battery = Math.max(p.battery, 0.5);
  $('gameover').classList.remove('show');
  if (t.kind === 'start') game.world.load('lobby');
  else game.world.load(t.id, { seed: t.seed, variant: t.variant, section: t.section || null, at: { x: t.x, z: t.z, yaw: t.yaw } });
  game.postfx.uniforms.uDamage.value = 0;
  game.postfx.uniforms.uFade.value = 1;
  game.postfx.uniforms.uGlitch.value = 0.8;
  rt.rememberT = 0;
  rt.rememberInfo = { lost, gained, where: t.kind };
  const card = $('remember-card');
  card.querySelector('.rc-title').textContent = r.count === 1 ? 'VOCÊ FOI LEMBRADO' : `VOCÊ FOI LEMBRADO (${r.count}ª VEZ)`;
  card.querySelector('.rc-where').textContent = t.kind === 'anchor' ? 'no Marco da sua base' : t.kind === 'checkpoint' ? 'na entrada do último lugar onde esteve' : 'no carpete do Nível 0';
  card.querySelector('.rc-body').innerHTML =
    (gained.length ? `<p>Mas lembraram você errado: <b>${gained.join('</b>, <b>')}</b>.</p>` : '') +
    (lost.length ? `<p>Esquecido: ${lost.join(', ')}.</p>` : '<p>Nada foi esquecido. Desta vez.</p>');
  card.classList.add('show');
  p._ensureBody();
  game.audio.remember();
  game.ui.showHUD(false);
  setState('remembering');
  requestLock();
}

export function endRemembering() {
  $('remember-card').classList.remove('show');
  game.player.setThirdPerson(false);
  game.ui.showHUD(true);
  setState('playing');
  game.postfx.uniforms.uFade.value = 0.5;
  if (rt.rememberInfo?.gained.length) game.toast(`Algo em você está diferente: ${rt.rememberInfo.gained.join(', ')}.`, 5);
}

/** Estado 'remembering': câmera orbitando o corpo recém-lembrado. */
export function updateRemembering(dt, level, u) {
  rt.rememberT += dt;
  const T = rt.rememberT;
  const info = rt.rememberInfo;
  const p = game.player;
  const rig = p.rig;
  if (rig) {
    rig.root.visible = true;
    rig.root.position.set(p.pos.x, 0, p.pos.z);
    rig.play('idle', { fade: 0.2 });
    rig.update(dt);
    game.remembrance.apply(rig);
  }
  if (info.a0 === undefined) {
    let best = { a: 0, d: -1 };
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      let d = 0.6;
      while (d < 2.6 && !level.collision.segmentBlocked(p.pos.x, p.pos.z, p.pos.x + Math.sin(a) * d, p.pos.z + Math.cos(a) * d)) d += 0.2;
      if (d > best.d) best = { a, d };
    }
    info.a0 = best.a;
    info.yaw = best.a;
  }
  const a = info.a0 + Math.sin(T * 0.45) * 0.6;
  let rad = 0.6;
  while (rad < 2.3 - T * 0.12 && !level.collision.segmentBlocked(p.pos.x, p.pos.z, p.pos.x + Math.sin(a) * (rad + 0.35), p.pos.z + Math.cos(a) * (rad + 0.35))) rad += 0.1;
  if (rig) rig.root.rotation.y = info.yaw;
  camera.position.set(p.pos.x + Math.sin(a) * rad, 1.35 + Math.sin(T * 0.8) * 0.1, p.pos.z + Math.cos(a) * rad);
  camera.lookAt(p.pos.x, 1.05, p.pos.z);
  flashlight.intensity = 0;
  u.uFade.value = T < 0.6 ? 1 - T / 0.6 : T > 3.6 ? Math.min(1, (T - 3.6) * 2.5) : 0;
  u.uGlitch.value = Math.max(0, 0.5 - T * 0.15) + (Math.random() < 0.04 ? 0.4 : 0);
  level.updateFixtures(dt, game, []);
  if (T > 4.0) endRemembering();
}

/** Estado 'dying': encarar a entidade, tremer, apagar e mostrar a tela. */
export function updateDying(dt, level, u) {
  rt.deathT += dt;
  const dc = rt.deathCause;
  if (dc.entity) {
    const e = dc.entity;
    _t.set(e.pos.x, e.eyeHeight - 0.15, e.pos.z);
    _m.lookAt(camera.position, _t, camera.up);
    _q.setFromRotationMatrix(_m);
    camera.quaternion.slerp(_q, Math.min(1, dt * 12));
    e.update(dt, { player: game.player.pos, running: false, moving: false, flashOn: false, flashPos: game.player.flashPos, flashDir: game.player.flashDir, flashAngle: 0 });
    flashlight.intensity = Math.random() < 0.4 ? 0 : 20;
    u.uDamage.value = Math.min(0.85, rt.deathT * 0.9);
  } else {
    u.uGlitch.value = Math.min(1, rt.deathT);
    u.uSanity.value = 1;
  }
  camera.position.x += (Math.random() - 0.5) * 0.03;
  camera.position.y += (Math.random() - 0.5) * 0.03;
  level.updateFixtures(dt, game, dc.entity ? [dc.entity.pos] : []);
  game.interference = Math.min(1, game.interference + dt * 2);
  u.uInterference.value = game.interference;
  if (rt.deathT > 1.3) u.uFade.value = Math.min(1, (rt.deathT - 1.3) * 2.5);
  if (rt.deathT > 1.9) {
    setState('dead');
    game.audio.setDrone(0);
    game.audio.setStatic(0.15, game.vhsOn);
    game.audio.setHum(0);
    u.uGlitch.value = 0;
    u.uSanity.value = 0;
    $('over-title').textContent = dc.cause === 'entity' ? 'SINAL PERDIDO' : dc.cause === 'fall' ? 'QUEDA SEM FIM' : dc.cause === 'jerry' ? 'TODOS SAÚDAM JERRY' : 'MENTE DISSOLVIDA';
    $('over-text').textContent =
      dc.cause === 'jerry'
        ? `${game.jerry.deathWhy || 'Uma pena azul roçou na sua mão.'} Tudo ficou claro. Você não procura mais a saída: procura gente para apresentar a Jerry.`
        : dc.cause === 'entity'
        ? `${dc.entity?.o.name === 'Entidade' ? 'Ele' : dc.entity?.o.name || 'Ele'} te encontrou.`
        : dc.cause === 'fall'
          ? 'Você caiu por tanto tempo que esqueceu de onde tinha vindo. Aí o chão chegou.'
          : 'O zumbido entrou na sua cabeça e não saiu mais.';
    $('over-quote').textContent = `"${QUOTE}"`;
    const tgt = game.remembrance.target();
    $('retry-btn').innerHTML = `Ser lembrado ${tgt.kind === 'anchor' ? 'no Marco da base' : tgt.kind === 'checkpoint' ? 'no último checkpoint' : 'no Nível 0'} <kbd>R</kbd>`;
    $('over-stats').textContent = `Tempo explorando: ${Math.floor(rt.gameTime / 60)}:${String(Math.floor(rt.gameTime % 60)).padStart(2, '0')} · lugares descobertos: ${game.flags.discovered.size} · missões concluídas: ${game.quests.done.length} · gravações: ${game.footage.clips.length}`;
    const daily = finishDaily(game);
    $('over-daily').textContent = daily;
    $('over-daily').hidden = !daily;
    $('gameover').classList.add('show');
    startRewind(); // a fita volta: seus últimos segundos
    game.ui.showHUD(false);
    if (document.pointerLockElement) document.exitPointerLock();
  }
}
