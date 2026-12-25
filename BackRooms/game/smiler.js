// =============================================================================
// game/smiler.js — O Sorridente: só olhos e dentes brilhando no escuro total.
// Aparece quando a luz do lugar some (apagões, corredores sem lâmpada, luminárias
// mortas). Não mata: se encostar, arranca um pedaço da sanidade e some.
//   - Luz e pressa atraem: lanterna acesa na direção dele ou correr = ele avança.
//   - Encarar com a lanterna apagada e recuar devagar o cansa; depois de alguns
//     segundos ele desiste.
//   - Lugar iluminado = some na hora.
// Dá para fotografar (diário: "Sorridente"). Comando: evento sorridente.
// =============================================================================
import * as THREE from 'three';
import { difficulty } from './difficulty.js';

const TOUCH = 1.15; // m
const CALM = 7; // s encarando até desistir
const _d = new THREE.Vector3();

export function faceTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const k = c.getContext('2d');
  k.shadowColor = '#fff';
  k.shadowBlur = 14;
  k.fillStyle = '#fff';
  for (const s of [-1, 1]) {
    k.beginPath();
    k.ellipse(128 + s * 50, 84, 20, 15, s * 0.25, 0, Math.PI * 2);
    k.fill();
  }
  // sorriso: meia-lua cheia de dentes
  k.beginPath();
  k.moveTo(34, 132);
  k.quadraticCurveTo(128, 178, 222, 132);
  k.quadraticCurveTo(128, 262, 34, 132);
  k.fill();
  k.shadowBlur = 0;
  k.globalCompositeOperation = 'source-atop'; // os riscos só pintam por cima dos dentes
  k.strokeStyle = '#000';
  k.lineWidth = 4;
  k.beginPath();
  for (let i = -4; i <= 4; i++) k.moveTo(128 + i * 20, 130), k.lineTo(128 + i * 17, 226);
  k.moveTo(44, 142);
  k.quadraticCurveTo(128, 214, 212, 142);
  k.stroke();
  return new THREE.CanvasTexture(c);
}

export class SmilerSystem {
  constructor(game) {
    this.game = game;
    this.cool = 60;
    this.dark = 0;
    this.s = null;
  }

  reset() {
    this.vanish();
    this.cool = 35 + Math.random() * 50;
    this.dark = 0;
  }

  /** Cria a uns metros de distância, com visão livre. force = console/evento. */
  spawn(level, force = false) {
    if (this.s || level.safe) return false;
    const g = this.game;
    const p = g.player.pos;
    const cam = g.camera.getWorldDirection(_d);
    const base = Math.atan2(cam.x, cam.z);
    for (let i = 0; i < 18; i++) {
      const a = base + (Math.random() - 0.5) * (force ? 0.5 : 2.2);
      const dist = 11 - i * 0.35;
      const x = p.x + Math.sin(a) * dist;
      const z = p.z + Math.cos(a) * dist;
      if (level.collision.segmentBlocked(p.x, p.z, x, z) || level.collision.overlaps(x, z, 0.3)) continue;
      if (!force && level.lightAt(x, z) > 0.2) continue;
      if (!this.tex) {
        this.tex = faceTexture();
        this.mat = new THREE.SpriteMaterial({ map: this.tex, color: new THREE.Color(1.5, 1.5, 1.35), transparent: true, opacity: 0, depthWrite: false, fog: false });
      }
      const sp = new THREE.Sprite(this.mat);
      sp.scale.setScalar(0.62);
      sp.position.set(x, 1.72, z);
      level.group.add(sp);
      this.s = { sp, level, calm: 0, life: 45, lost: 0, forced: force, t: 0 };
      g.audio.whisper(0.7);
      if (!g.flags.smilerHint) {
        g.flags.smilerHint = true;
        g.toast('Um sorriso no escuro. Luz e pressa o atraem: apague a lanterna (F), encare e recue devagar.', 7);
        g.flags.journalTips.add('Sorridente: aparece no escuro. Lanterna e correria o atraem. Apague a luz, encare e recue devagar — ou vá para um lugar iluminado.');
      }
      return true;
    }
    return false;
  }

  vanish() {
    this.s?.sp.parent?.remove(this.s.sp);
    this.s = null;
  }

  update(dt, level) {
    const g = this.game;
    const p = g.player;
    const off = g.creative.freezeAI || g.creative.invisible;
    if (!this.s) {
      if (off || level.safe || level.id === 'emergency' || p.hidden) return;
      const dark = level.blackout > 0 || (p.fixtureLight || 0) < 0.1;
      this.dark = dark ? this.dark + dt : 0;
      this.cool -= dt * difficulty(g).smiler;
      if (this.cool <= 0 && this.dark > 2.5) this.cool = this.spawn(level) ? 110 + Math.random() * 90 : 4;
      return;
    }
    const s = this.s;
    if (s.level !== level) return this.vanish();
    s.t += dt;
    s.life -= dt;
    const pos = s.sp.position;
    _d.set(p.pos.x - pos.x, 0, p.pos.z - pos.z);
    const dist = _d.length();
    _d.divideScalar(dist || 1);
    const seen = !level.collision.segmentBlocked(pos.x, pos.z, p.pos.x, p.pos.z);
    const cam = g.camera.getWorldDirection(new THREE.Vector3());
    const facing = -(cam.x * _d.x + cam.z * _d.z);
    const looking = seen && facing > 0.8;
    const lit = p.flashOn && g.flashlight.intensity > 1 && seen && facing > 0.85;
    const bright = !s.forced && level.blackout <= 0 && level.lightAt(pos.x, pos.z) > 0.4;

    let speed = 0;
    if (!off && !p.hidden) speed = lit ? 2.3 : p.running ? 3.4 : looking ? 0.12 : 1.5;
    if (seen) {
      pos.x += _d.x * speed * dt;
      pos.z += _d.z * speed * dt;
    }
    pos.y = 1.72 + Math.sin(s.t * 1.7) * 0.03;
    s.calm = looking && !lit && !p.running ? s.calm + dt : Math.max(0, s.calm - dt * 2);
    s.lost = seen ? 0 : s.lost + dt;
    const near = 1 - Math.min(1, dist / 11);
    this.mat.opacity = Math.min(1, s.t * 0.8) * (1 - (s.calm / CALM) * 0.75) * (0.75 + Math.random() * 0.25 * near);
    s.sp.scale.setScalar(0.62 + near * 0.12);

    if (dist < TOUCH && seen && !off) {
      p.sanity = Math.max(0.02, p.sanity - 0.3 * difficulty(g).drain);
      g.postfx.uniforms.uGlitch.value = 0.9;
      g.shake = 0.6;
      g.audio.glitchHit();
      g.audio.sting?.(0.7);
      g.stats?.add('smilerHits');
      g.toast('Os dentes passam por dentro de você. A cabeça zune.', 3);
      return this.vanish();
    }
    if (s.calm >= CALM) {
      g.stats?.add('smilerCalm');
      p.sanity = Math.min(1, p.sanity + 0.08);
      g.toast('O sorriso se apaga, desinteressado.', 3);
      return this.vanish();
    }
    if (bright || s.life <= 0 || s.lost > 6 || dist > 20) this.vanish();
  }
}
