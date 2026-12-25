// =============================================================================
// game/cutscene/prologue.js — Prólogo da introdução (~10 s): a fita que alguém
// gravou no Nível 0, dias depois do jantar. PLAY → corredor amarelo pela filmadora,
// uma voz cansada, as lâmpadas falhando → a câmera vira e há alguém parado ali →
// a fita REBOBINA até a sexta-feira do jantar.
//   startPrologue(cs) · updatePrologue(cs, dt) → true enquanto dura · endPrologue(cs)
// Falas e tempos: PROLOGUE em script.js. Espaço pula a introdução inteira.
// =============================================================================
import * as THREE from 'three';
import { PROLOGUE, PROLOGUE_LEN } from './script.js';
import { figure } from '../scares.js';

const REWIND = 8.6; // s: a imagem começa a voltar
const TURN = 7.0; // s: vira para trás
const ease = (x) => x * x * (3 - 2 * x);
const seg = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const _e = new THREE.Euler(0, 0, 0, 'YXZ');

export function startPrologue(cs) {
  const g = cs.game;
  const level = g.world.current;
  const sp = level.spawn;
  cs._restoreWorld();
  for (const e of level.entities) e.group.visible = false;
  cs.houseGroup.visible = false;
  g.postfx.setVHS(1);
  document.getElementById('vhs-overlay')?.classList.add('show');
  document.body.classList.add('tape');
  // anda para onde o corredor é mais comprido
  const run = (yaw) => {
    let d = 0;
    while (d < 14 && !level.collision.segmentBlocked(sp.x, sp.z, sp.x - Math.sin(yaw) * (d + 1), sp.z - Math.cos(yaw) * (d + 1))) d++;
    return d;
  };
  const yaw = [0, 1, 2, 3].map((k) => sp.yaw + (k * Math.PI) / 2).sort((a, b) => run(b) - run(a))[0];
  // quem está atrás de você: o mais longe possível, até 5 m
  const behind = Math.min(5, Math.max(1.8, run(yaw + Math.PI) - 0.6));
  const fig = figure(true);
  fig.g.position.set(sp.x + Math.sin(yaw) * behind, 0, sp.z + Math.cos(yaw) * behind);
  fig.g.rotation.y = yaw + Math.PI;
  fig.g.visible = false;
  level.group.add(fig.g);
  cs.pro = { t: 0, said: 0, yaw, walk: Math.min(2.2, run(yaw) * 0.3), fig, x: sp.x, z: sp.z };
  g.audio.staticBurst?.();
}

export function updatePrologue(cs, dt) {
  const P = cs.pro;
  if (!P) return false;
  const g = cs.game;
  const cam = g.camera;
  const u = g.postfx.uniforms;
  const level = g.world.current;
  P.t += dt;
  const t = P.t;
  if (t >= PROLOGUE_LEN) {
    endPrologue(cs);
    return false;
  }
  while (P.said < PROLOGUE.length && t >= PROLOGUE[P.said].at) {
    const l = PROLOGUE[P.said++];
    const dur = cs.voices.play(l.who, l.text, { cam: true, over: true });
    g.ui.subtitle('???', l.text, '#cfc6a6', (dur || 3) + 0.4, { voiced: true });
  }
  const card = document.getElementById('intro-card');
  const text = t < 1.3 ? '▶ PLAY' : t > REWIND ? '◀◀ REBOBINANDO' : '';
  if (text && card.textContent !== text) card.textContent = text;
  card.classList.toggle('show', !!text);

  // filmadora na mão de quem anda há horas: baixa, torta, ofegante
  const back = t > REWIND ? 1 - ((t - REWIND) / (PROLOGUE_LEN - REWIND)) * 1.4 : 1; // rebobinando: volta pelo mesmo caminho
  const at = t > REWIND ? Math.max(0, REWIND * back) : t;
  const go = ease(seg(at, 0.6, TURN)) * P.walk;
  const turn = ease(seg(at, TURN, TURN + 0.75));
  const step = Math.sin(at * 5.2) * (1 - turn);
  cam.position.set(P.x - Math.sin(P.yaw) * go, 1.28 + Math.abs(step) * 0.03 + Math.sin(at * 1.9) * 0.012, P.z - Math.cos(P.yaw) * go);
  _e.set(-0.08 + Math.sin(at * 1.1) * 0.03 + turn * 0.12, P.yaw + Math.sin(at * 0.7) * 0.09 + Math.PI * turn, 0.05 + step * 0.012 + Math.sin(at * 0.5) * 0.03);
  cam.quaternion.setFromEuler(_e);
  cam.updateMatrixWorld();

  // as luzes desistem uma a uma quando ele para
  level.updateFixtures(dt, g, []);
  if (t > 5.4 && !P.dim) {
    P.dim = true;
    g.audio.powerDown?.();
  }
  level.blackout = P.dim && t < REWIND && Math.sin(t * 31) > -0.2 ? 0.1 : 0;
  g.audio.setHum(P.dim ? 0.15 : 0.7);
  P.fig.g.visible = at > TURN - 0.1 && t < REWIND;
  if (t > TURN + 0.55 && !P.hit) {
    P.hit = true;
    g.audio.horrorHit?.(0.55);
  }
  if (t > REWIND && !P.rew) {
    P.rew = true;
    g.audio.staticBurst?.();
  }
  u.uGlitch.value = t > REWIND ? 0.55 : t > TURN + 0.55 ? 0.35 : 0;
  u.uFade.value = t < 1.0 ? 1 - ease(seg(t, 0.35, 1.0)) : t > PROLOGUE_LEN - 0.35 ? seg(t, PROLOGUE_LEN - 0.35, PROLOGUE_LEN) : 0;
  return true;
}

export function endPrologue(cs) {
  const P = cs.pro;
  if (!P) return;
  const g = cs.game;
  cs.pro = null;
  const level = g.world.current;
  P.fig.g.parent?.remove(P.fig.g);
  P.fig.g.traverse((o) => o.geometry?.dispose());
  P.fig.mats.forEach((m) => m.dispose());
  level.blackout = 0;
  document.body.classList.remove('tape');
  document.getElementById('intro-card')?.classList.remove('show');
  g.postfx.uniforms.uGlitch.value = 0;
  g.audio.setHum(0);
  g.ui.subtitle('', '');
}
