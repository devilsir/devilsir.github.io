// =============================================================================
// game/scares.js — sustos "grandes" (jumpscares de verdade), com orçamento:
// no máximo um a cada ~75 s, nunca com entidade perto/perseguição, e sempre
// precedidos de SILÊNCIO (o fundo cai) — o contraste é o que assusta.
//   faceInDark   as luzes apagam; quando voltam, um rosto está a 2 m de você
//   runner      uma silhueta atravessa o corredor lá na frente, correndo
//   breath      respiração bem atrás de você; se virar rápido, um vulto some
//   flashDie    a lanterna morre, sussurros em volta, ela volta com uma ferroada
// Chamado por EventDirector (game/events.js) com o evento 'jumpscare'.
// =============================================================================
import * as THREE from 'three';

const _v = new THREE.Vector3();
const _d = new THREE.Vector3();

/** Silhueta escura com olhos que brilham. */
export function figure(eyes = true) {
  const mat = new THREE.MeshBasicMaterial({ color: 0x040303, transparent: true, opacity: 0.95 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(9, 1.6, 0.8), fog: false, transparent: true });
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.19, 1.7, 4, 10), mat);
  body.position.y = 1.2;
  body.scale.set(0.9, 1.08, 0.7);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), mat);
  head.position.set(0, 2.32, 0.03);
  head.scale.set(0.9, 1.25, 0.95);
  g.add(body, head);
  // braços longos demais
  for (const s of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 1.25, 3, 6), mat);
    arm.position.set(s * 0.27, 1.25, 0.02);
    arm.rotation.z = s * 0.08;
    g.add(arm);
  }
  if (eyes)
    for (const s of [-1, 1]) {
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), eyeMat);
      e.position.set(s * 0.06, 2.36, 0.17);
      g.add(e);
    }
  return { g, mats: [mat, eyeMat] };
}

export class Scares {
  constructor(game) {
    this.game = game;
    this.cool = 60;
    this.active = null;
  }

  reset() {
    this._clear();
    this.cool = Math.max(this.cool, 40);
  }

  /** Pode assustar agora? */
  ready(level) {
    const g = this.game;
    if (this.active || this.cool > 0 || level.safe || g.player.hidden || g.world.busy) return false;
    for (const e of level.entities) if (e.active && !e.harmless && (e.state === 'chase' || e.pos.distanceTo(g.player.pos) < 18)) return false;
    return true;
  }

  trigger(level) {
    if (!this.ready(level)) return false;
    const kinds = ['faceInDark', 'runner', 'breath', 'flashDie'];
    const k = kinds[Math.floor(Math.random() * kinds.length)];
    const ok = this[`_${k}`](level);
    if (ok) this.cool = 75 + Math.random() * 60;
    return ok;
  }

  _forward(dist) {
    const g = this.game;
    const p = g.player.pos;
    _d.copy(g.camera.getWorldDirection(_v)).setY(0).normalize();
    return { x: p.x + _d.x * dist, z: p.z + _d.z * dist, yaw: Math.atan2(-_d.x, -_d.z) };
  }

  _place(level, f, x, z, yaw) {
    f.g.position.set(x, 0, z);
    f.g.rotation.y = yaw;
    level.group.add(f.g);
  }

  _clear() {
    const a = this.active;
    if (!a) return;
    if (a.fig) {
      a.level.group.remove(a.fig.g);
      a.fig.g.traverse((o) => o.geometry?.dispose());
      a.fig.mats.forEach((m) => m.dispose());
    }
    this.active = null;
  }

  // --- as luzes apagam, voltam e há um rosto na sua frente
  _faceInDark(level) {
    const g = this.game;
    const f = this._forward(2.1);
    if (level.collision.segmentBlocked(g.player.pos.x, g.player.pos.z, f.x, f.z)) return false;
    g.audio.duckTo?.(0.05, 3.5, 0.4);
    level.blackout = 2.2;
    g.audio.powerDown();
    this.active = { kind: 'face', level, t: 0, f };
    return true;
  }

  // --- vulto atravessando o corredor lá na frente
  _runner(level) {
    const g = this.game;
    const p = g.player.pos;
    let dist = 16;
    let f = this._forward(dist);
    while (dist > 8 && level.collision.segmentBlocked(p.x, p.z, f.x, f.z)) f = this._forward((dist -= 2));
    if (dist <= 8) return false;
    // atravessa perpendicular ao olhar
    const sx = -_d.z;
    const sz = _d.x;
    const fig = figure(false);
    this._place(level, fig, f.x - sx * 3, f.z - sz * 3, Math.atan2(sx, sz));
    g.audio.duckTo?.(0.15, 2.5, 0.3);
    this.active = { kind: 'runner', level, t: 0, fig, sx, sz, start: { x: f.x - sx * 3, z: f.z - sz * 3 } };
    return true;
  }

  // --- respiração atrás de você
  _breath(level) {
    const g = this.game;
    const p = g.player.pos;
    const f = this._forward(-0.9);
    g.audio.duckTo?.(0.05, 4, 0.8);
    setTimeout(() => g.audio.entityClose?.({ x: f.x, y: 1.6, z: f.z }), 900);
    const fig = figure(true);
    this._place(level, fig, p.x + (f.x - p.x) * 1.6, p.z + (f.z - p.z) * 1.6, Math.atan2(p.x - f.x, p.z - f.z));
    fig.g.visible = false;
    this.active = { kind: 'breath', level, t: 0, fig, yaw0: g.player.yaw };
    return true;
  }

  // --- a lanterna morre
  _flashDie(level) {
    const g = this.game;
    const pl = g.player;
    if (!pl.flashOn || pl.battery < 0.1) return false;
    g.audio.duckTo?.(0.08, 3, 0.3);
    pl.flashOn = false;
    pl.flashBlocked = 2.6;
    g.audio.flashlightClick?.(false);
    setTimeout(() => g.audio.whisperSwarm?.(0.5), 500);
    this.active = { kind: 'flash', level, t: 0 };
    return true;
  }

  update(dt, level) {
    this.cool -= dt;
    const a = this.active;
    if (!a) return;
    if (a.level !== level) return this._clear();
    const g = this.game;
    a.t += dt;
    if (a.kind === 'face') {
      if (a.t > 2.0 && !a.fig) {
        // as luzes voltam: ele está ali
        a.fig = figure(true);
        const p = g.player.pos;
        this._place(level, a.fig, a.f.x, a.f.z, Math.atan2(p.x - a.f.x, p.z - a.f.z));
        g.audio.powerUp?.();
        g.audio.horrorHit?.(0.85);
        g.audio.playSample?.('screech', { gain: 0.7, duration: 1.5, fadeOut: 0.6 });
        g.postfx.uniforms.uGlitch.value = 0.8;
        g.shake = 0.6;
        g.player.sanity = Math.max(0, g.player.sanity - 0.08);
      }
      if (a.fig) a.fig.g.position.y = Math.sin(a.t * 60) * 0.01;
      if (a.t > 2.45) {
        g.audio.tinnitus?.(3.5, 0.12);
        this._clear();
      }
    } else if (a.kind === 'runner') {
      const s = Math.min(1, a.t / 0.75);
      a.fig.g.position.set(a.start.x + a.sx * 6 * s, Math.abs(Math.sin(a.t * 22)) * 0.06, a.start.z + a.sz * 6 * s);
      if (a.t > 0.05 && !a.snd) {
        a.snd = true;
        g.audio.playSample?.('footsteps_run', { pos: { x: a.fig.g.position.x, y: 0.2, z: a.fig.g.position.z }, ref: 4, gain: 0.9, duration: 1.1, fadeOut: 0.4 });
        setTimeout(() => g.audio.sting?.(0.45), 250);
        g.player.sanity = Math.max(0, g.player.sanity - 0.04);
      }
      if (a.t > 0.8) this._clear();
    } else if (a.kind === 'breath') {
      let turned = g.player.yaw - a.yaw0;
      turned = Math.abs(Math.atan2(Math.sin(turned), Math.cos(turned)));
      if (a.t > 0.9 && turned > 2.2 && !a.seen) {
        // virou rápido: vê o vulto por um instante
        a.seen = true;
        a.fig.g.visible = true;
        a.seenT = a.t;
        g.audio.horrorHit?.(0.7);
        g.postfx.uniforms.uGlitch.value = 0.6;
        g.player.sanity = Math.max(0, g.player.sanity - 0.06);
      }
      if (a.seen && a.t - a.seenT > 0.18) a.fig.g.visible = false;
      if (a.t > 4) this._clear();
    } else if (a.kind === 'flash') {
      const pl = g.player;
      pl.flashBlocked = Math.max(0, (pl.flashBlocked || 0) - dt);
      if (a.t > 2.6) {
        pl.flashOn = pl.battery > 0.02;
        g.audio.flashlightClick?.(true);
        g.audio.sting?.(0.5);
        this._clear();
      }
    }
  }
}
