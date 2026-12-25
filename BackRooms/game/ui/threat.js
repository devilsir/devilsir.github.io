// =============================================================================
// game/ui/threat.js — aviso visual de entidade por perto: uma sombra escura/
// vermelha pulsa na BORDA DA TELA do lado de onde ela vem (atrás = embaixo).
// Aparece quando uma entidade ativa está perto e alerta/caçando, mesmo sem
// linha de visão — o monstro nunca chega "do nada".
// =============================================================================
import * as THREE from 'three';

const _fwd = new THREE.Vector3();
let el = null;
let level = 0;

function ensureEl() {
  if (el) return el;
  el = document.createElement('div');
  el.id = 'threat-edge';
  el.setAttribute('aria-hidden', 'true');
  document.body.appendChild(el);
  return el;
}

/**
 * @param {object} game
 * @param {object} lvl   nível atual
 * @param {THREE.Camera} camera
 * @param {number} dt
 */
export function updateThreatHud(game, lvl, camera, dt) {
  const e = ensureEl();
  const p = game.player.pos;
  let best = null;
  let bestW = 0;
  for (const ent of lvl.entities) {
    if (!ent.active || ent.frozen || ent.harmless) continue;
    const dx = ent.pos.x - p.x;
    const dz = ent.pos.z - p.z;
    const d = Math.hypot(dx, dz);
    const chasing = ent.state === 'chase';
    const range = chasing ? 20 : 11;
    if (d > range) continue;
    if (!chasing && ent.alert < 0.25 && ent.state !== 'investigate' && d > 6) continue;
    const w = (1 - d / range) * (chasing ? 1 : 0.55);
    if (w > bestW) {
      bestW = w;
      best = { dx, dz, chasing, d };
    }
  }
  level += ((best ? Math.min(1, 0.25 + bestW) : 0) - level) * Math.min(1, dt * (best ? 6 : 2.5));
  if (level < 0.02) {
    if (e.style.opacity !== '0') e.style.opacity = '0';
    return;
  }
  if (best) {
    camera.getWorldDirection(_fwd);
    // ângulo da entidade relativo para onde você olha (0 = frente, ±π = atrás)
    const rel = Math.atan2(best.dx, best.dz) - Math.atan2(_fwd.x, _fwd.z);
    const a = Math.atan2(Math.sin(rel), Math.cos(rel));
    // na tela: direita = +x; atrás → borda de baixo
    const sx = 50 - Math.sin(a) * 58;
    const sy = 50 - Math.cos(a) * 58;
    e.style.setProperty('--tx', `${sx.toFixed(1)}%`);
    e.style.setProperty('--ty', `${sy.toFixed(1)}%`);
    e.classList.toggle('chase', best.chasing);
    e.classList.toggle('close', best.d < 6);
  }
  e.style.opacity = level.toFixed(3);
}

/** Esconde o aviso (fora do jogo, intro, menus). */
export function hideThreatHud() {
  level = 0;
  if (el) el.style.opacity = '0';
}
