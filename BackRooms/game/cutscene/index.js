// =============================================================================
// game/cutscene/index.js — Introdução feita na própria engine (pode pular com
// Espaço/Esc). Roteiro e tempos em script.js; casa em house.js; poses em cast.js.
//   A  jantar (visão do Nando à mesa, legendas)   B  levanta / "minutos depois"
//   C  volta de traje + filmadora (3ª pessoa)      D  corredor pela filmadora,
//   tropeço, queda no vazio e despertar no Nível 0 — os 3 amigos caem em seguida.
// =============================================================================
import * as THREE from 'three';
import { buildHouse, toWorld, SEATS, ORIGIN } from './house.js';
import { sitPose, lookAt, walkPath, giveCamcorder } from './cast.js';
import { T, HALL, LINES, speakerAt } from './script.js';
import { CHARACTERS, FRIENDS, PROTAGONIST, byId, ensureRig } from '../party/friends.js';

const ease = (x) => x * x * (3 - 2 * x);
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const _look = new THREE.Vector3();

export class IntroCutscene {
  constructor(game) {
    this.game = game;
    this.t = 0;
    this.done = false;
    const h = buildHouse();
    this.house = h.group;
    this.disposables = h.disposables;
    this.streaks = this._buildStreaks();
    this.stepTimer = 0;
    this.flags = {};
    this.lineIdx = 0;
    this.baseFov = game.camera.fov;
    this.look = new THREE.Vector3();
    this.actors = [];
  }

  // ---------------------------------------------------------------------------
  // Elenco
  // ---------------------------------------------------------------------------
  _cast() {
    const g = this.game;
    g.player.setChar?.(PROTAGONIST);
    for (const c of CHARACTERS) {
      const rig = c === PROTAGONIST ? g.player._ensureBody() : ensureRig(c, g.scene);
      if (!rig) continue;
      const s = SEATS[c.id];
      rig.root.rotation.set(0, s.yaw, 0);
      toWorld(s.x, 0, s.z, rig.root.position);
      rig.root.visible = c !== PROTAGONIST;
      rig.play('idle', { fade: 0 });
      this.actors.push({ char: c, rig, mode: c === PROTAGONIST ? 'hidden' : 'sit', path: null });
    }
    const me = this.actor('nando');
    if (me) giveCamcorder(me.rig);
  }
  actor(id) {
    return this.actors.find((a) => a.char.id === id);
  }

  _buildStreaks() {
    const N = 260;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(N * 6);
    this.streakData = [];
    for (let i = 0; i < N; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 0.6 + Math.random() * 4;
      this.streakData.push({ x: Math.cos(a) * r, z: Math.sin(a) * r, y: (Math.random() - 0.5) * 40, len: 1 + Math.random() * 3 });
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.LineBasicMaterial({ color: 0xfff2c8, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
    this.disposables.push(geo, mat);
    const lines = new THREE.LineSegments(geo, mat);
    lines.frustumCulled = false;
    lines.visible = false;
    return lines;
  }

  start() {
    const g = this.game;
    this.t = 0;
    this.done = false;
    g.scene.add(this.house);
    g.scene.add(this.streaks);
    g.world.current.group.visible = false;
    for (const e of g.world.current.entities) e.group.visible = false;
    g.party?.hideAll();
    this._cast();
    this.savedFog = { color: g.scene.fog.color.clone(), density: g.scene.fog.density, bg: g.scene.background.clone(), hemi: g.hemi.intensity };
    g.scene.fog.color.set(0x1a140e);
    g.scene.fog.density = 0.012;
    g.scene.background.set(0x1a140e);
    g.hemi.intensity = 0;
    g.flashlight.intensity = 0;
    g.postfx.setVHS(false); // a casa é vista "limpa"; a fita só começa no corredor
    document.getElementById('vhs-overlay')?.classList.remove('show');
    g.postfx.uniforms.uFade.value = 1;
    g.audio.setHum(0);
    toWorld(0, 1.0, 3.2, this.look);
  }

  _setCam(x, y, z, tx, ty, tz, dt, k = 3) {
    const cam = this.game.camera;
    toWorld(x, y, z, cam.position);
    toWorld(tx, ty, tz, _look);
    this.look.lerp(_look, dt > 0 ? Math.min(1, dt * k) : 1);
    cam.lookAt(this.look);
  }

  _subtitles() {
    const g = this.game;
    while (this.lineIdx < LINES.length && LINES[this.lineIdx].t <= this.t) {
      const l = LINES[this.lineIdx++];
      const c = byId(l.who);
      const next = LINES[this.lineIdx];
      g.ui.subtitle(c?.name || l.who, l.text, c?.color, next ? Math.min(3.2, next.t - l.t + 0.1) : 3);
    }
  }

  /** Atualiza os atores (sentados, andando, olhando quem fala). */
  _actors(dt) {
    const sp = speakerAt(this.t);
    const me = this.actor('nando');
    for (const a of this.actors) {
      const r = a.rig;
      if (!r.root.visible) continue;
      if (a.mode === 'sit') {
        r.play('idle', { fade: 0.2 });
        r.update(dt);
        sitPose(r, 0.5);
        // olham para quem fala (ou para o Nando quando ele aparece de traje)
        let target = null;
        if (this.t > T.showOff && me?.rig.root.visible) target = me.rig.root.position.clone().setY(1.6);
        else if (sp && sp.who !== a.char.id) {
          const s = sp.who === 'nando' ? SEATS.nando : SEATS[sp.who];
          if (s) target = toWorld(s.x, 1.2, s.z, new THREE.Vector3());
        }
        if (target) lookAt(r, target, 0.9);
      } else if (a.mode === 'walk') {
        if (a.delay > 0) {
          a.delay -= dt;
          r.update(dt);
          sitPose(r, 0.5);
          continue;
        }
        r.root.position.y = 0;
        if (walkPath(a, dt, a.speed || 1.35) && a.face !== undefined) {
          r.root.rotation.y += Math.atan2(Math.sin(a.face - r.root.rotation.y), Math.cos(a.face - r.root.rotation.y)) * Math.min(1, dt * 4);
        }
        r.update(dt);
      } else r.update(dt);
    }
  }

  update(dt) {
    if (this.done) return true;
    const g = this.game;
    const cam = g.camera;
    const u = g.postfx.uniforms;
    this.t += dt;
    const t = this.t;
    this._subtitles();
    const card = document.getElementById('intro-card');

    if (t < T.fadeOut) {
      // ---- A: jantar, visão do Nando
      u.uFade.value = t < 1.5 ? 1 - t / 1.5 : t > T.standUp + 0.6 ? clamp01((t - T.standUp - 0.6) / (T.fadeOut - T.standUp - 0.6)) : 0;
      const rise = ease(clamp01((t - T.standUp) / 1.2));
      const s = SEATS.nando;
      const sp = speakerAt(t);
      let tx = 0;
      let ty = 0.95;
      let tz = 4.2;
      if (sp && sp.who !== 'nando' && SEATS[sp.who]) {
        tx = SEATS[sp.who].x * 0.95;
        ty = 1.12;
        tz = SEATS[sp.who].z;
      }
      if (rise > 0) {
        tx = 0;
        ty = 1.3;
        tz = 2.0; // olha para a porta ao levantar
      }
      const breathe = Math.sin(t * 1.3) * 0.006;
      this._setCam(s.x + Math.sin(t * 0.4) * 0.02, 1.2 + rise * 0.45 + breathe, s.z - rise * 0.35, tx, ty, tz, dt, 2.2);
      this._actors(dt);
    } else if (t < T.showOff) {
      // ---- B: tela preta "alguns minutos depois"
      u.uFade.value = 1;
      if (!this.flags.card) {
        this.flags.card = true;
        card.textContent = 'Alguns minutos depois…';
      }
      card.classList.toggle('show', t > T.card && t < T.showOff - 0.4);
      if (!this.flags.walkIn && t > T.card) {
        this.flags.walkIn = true;
        const me = this.actor('nando');
        if (me) {
          me.rig.root.visible = true;
          toWorld(0, 0, -0.6, me.rig.root.position);
          me.rig.root.rotation.y = 0;
          me.mode = 'walk';
          me.speed = 1.15;
          me.face = 0;
          me.path = [toWorld(0, 0, 2.9, new THREE.Vector3())];
        }
      }
      this._actors(dt);
    } else if (t < T.hall) {
      // ---- C: de traje e filmadora; depois vai para o corredor com 3 amigos
      card.classList.remove('show');
      u.uFade.value = clamp01(1 - (t - T.showOff) / 0.9);
      if (!this.flags.leave && t > T.leave) {
        this.flags.leave = true;
        const me = this.actor('nando');
        if (me) {
          me.speed = 1.2;
          me.face = undefined;
          me.path = [toWorld(0, 0, 1.4, new THREE.Vector3()), toWorld(0, 0, -2.6, new THREE.Vector3())];
        }
        FRIENDS.filter((f) => f.falls).forEach((f, i) => {
          const a = this.actor(f.id);
          if (!a) return;
          const s = SEATS[f.id];
          a.mode = 'walk';
          a.delay = 0.3 + i * 0.45;
          a.speed = 1.3;
          a.path = [toWorld(s.x + 0.65, 0, s.z, new THREE.Vector3()), toWorld(0.55, 0, 2.9, new THREE.Vector3()), toWorld(0, 0, 1.6, new THREE.Vector3()), toWorld(0, 0, -0.6 - i * 0.7, new THREE.Vector3())];
        });
      }
      const k = ease(clamp01((t - T.showOff) / (T.hall - T.showOff)));
      const follow = this.flags.leave ? clamp01((t - T.leave) / 3) : 0;
      this._setCam(2.15 - k * 0.3, 1.5, 7.4 - k * 0.6, -0.1, 1.05 + follow * 0.1, 2.7 - follow * 1.2, dt, 2.5);
      u.uFade.value = Math.max(u.uFade.value, clamp01((t - (T.hall - 0.5)) / 0.5));
      this._actors(dt);
    } else this._hall(dt, t - T.hall);
    if (!this.done) cam.updateMatrixWorld();
    return this.done;
  }

  // ---------------------------------------------------------------------------
  // D: corredor pela filmadora → tropeço → queda → Nível 0
  // ---------------------------------------------------------------------------
  _hall(dt, h) {
    const g = this.game;
    const cam = g.camera;
    const u = g.postfx.uniforms;
    if (!this.flags.hall) {
      this.flags.hall = true;
      for (const a of this.actors) a.rig.root.visible = false;
      g.postfx.setVHS(true);
      document.getElementById('vhs-overlay')?.classList.add('show');
      document.body.classList.remove('cam-off');
      document.body.classList.add('recording'); // o teste de luz está sendo gravado
      g.audio.playSample?.('camcorder', { gain: 0.5 });
    }
    if (h < HALL.walk) {
      u.uFade.value = Math.max(0, 1 - h * 2);
      const z = ORIGIN.z + 1.2 - h * 1.25;
      const phase = ((h * 1.25) / 0.72) * Math.PI;
      cam.position.set(ORIGIN.x + Math.sin(phase) * 0.02, 1.58 + (Math.abs(Math.sin(phase)) - 0.5) * 0.08, z);
      cam.quaternion.setFromEuler(new THREE.Euler(-0.08 + Math.sin(h * 0.7) * 0.02, Math.sin(h * 0.5) * 0.05, Math.sin(phase) * 0.006, 'YXZ'));
      this.stepTimer -= dt;
      if (this.stepTimer <= 0) {
        this.stepTimer = 0.58;
        g.audio.footstep('wood', false, 0.9);
      }
    } else if (h < HALL.trip) {
      if (!this.flags.trip) {
        this.flags.trip = true;
        g.audio.glitchHit();
        g.audio.footstep('wood', true, 1);
        g.ui.subtitle('Bia', 'NANDO!', byId('bia').color, 1.6);
      }
      const k = (h - HALL.walk) / (HALL.trip - HALL.walk);
      const fall = ease(Math.min(1, k * 2));
      cam.position.y = 1.58 - fall * 0.9 + (Math.random() - 0.5) * 0.05 * (1 - k * 0.5);
      cam.position.x = ORIGIN.x + (Math.random() - 0.5) * 0.06;
      cam.quaternion.setFromEuler(new THREE.Euler(-0.06 - fall * 0.95, 0.1 * fall, fall * 0.5 + (Math.random() - 0.5) * 0.08, 'YXZ'));
      cam.fov = this.baseFov + Math.sin(h * 25) * 14 * k + k * 18;
      cam.updateProjectionMatrix();
      u.uGlitch.value = Math.min(1, k * 1.4);
      this.house.visible = Math.random() > k * 0.5;
    } else if (h < HALL.fall) {
      if (!this.flags.fall) {
        this.flags.fall = true;
        this.house.visible = false;
        this.streaks.visible = true;
        g.scene.fog.color.set(0x000000);
        g.scene.background.set(0x000000);
        g.audio.noclipWhoosh();
        this.fallY = cam.position.y;
        this.fallV = 2;
      }
      const k = (h - HALL.trip) / (HALL.fall - HALL.trip);
      this.fallV += dt * 18;
      this.fallY -= this.fallV * dt;
      cam.position.set(ORIGIN.x, this.fallY, cam.position.z);
      cam.quaternion.setFromEuler(new THREE.Euler(-1.2 + k * 0.4, h * 0.6, Math.sin(h * 3) * 0.3, 'YXZ'));
      cam.fov = this.baseFov + 25 * (1 - k * 0.5);
      cam.updateProjectionMatrix();
      u.uGlitch.value = Math.max(0.15, 1 - k);
      this._updateStreaks();
    } else if (h < HALL.wake) {
      const level = g.world.current;
      if (!this.flags.impact) {
        this.flags.impact = true;
        g.audio.impact();
        this.streaks.visible = false;
        u.uGlitch.value = 0;
        u.uFade.value = 1;
        cam.fov = this.baseFov;
        cam.updateProjectionMatrix();
        this._restoreWorld();
        this.near = level.fixtures
          .map((f) => ({ f, d: Math.hypot(f.x - level.spawn.x, f.z - level.spawn.z) }))
          .sort((a, b) => a.d - b.d)
          .slice(0, 8);
        for (const n of this.near) {
          n.f.forceUntil = 99;
          n.f.forceLevel = 0.02;
        }
        this._dropFriends();
      }
      const k = (h - HALL.fall) / (HALL.wake - HALL.fall);
      if (k > 0.25 && !this.flags.ignite) {
        this.flags.ignite = true;
        g.audio.fluorescentIgnite();
      }
      if (this.near && k > 0.28) {
        this.near.forEach((n, i) => {
          const on = k > 0.3 + i * 0.05;
          n.f.forceLevel = on ? (k < 0.6 && Math.random() < 0.3 ? 0.05 : 1) : 0.02;
          if (k > 0.75) n.f.forceUntil = 0;
        });
      }
      if (k < 0.3) u.uFade.value = 1;
      else u.uFade.value = Math.max(0, 1 - (k - 0.3) * 2.2) * (Math.random() < 0.15 ? 1 : 0.6);
      const rise = ease(Math.min(1, Math.max(0, (k - 0.35) / 0.6)));
      const sp = level.spawn;
      cam.position.set(sp.x, 0.25 + rise * 1.37, sp.z);
      cam.quaternion.setFromEuler(new THREE.Euler(-0.4 * (1 - rise) + Math.sin(h * 2) * 0.02 * (1 - rise), sp.yaw + (1 - rise) * 0.6, 1.25 * (1 - rise), 'YXZ'));
      level.updateFixtures(dt, g, []);
      g.party?.update(dt, level);
      g.audio.setHum(rise * level.nearestLevel);
    } else this.finish();
  }

  /** Os 3 amigos caem do teto na sua frente, um depois do outro. */
  _dropFriends() {
    if (this.flags.dropped) return;
    this.flags.dropped = true;
    const g = this.game;
    const level = g.world.current;
    g.player.pos.set(level.spawn.x, 0, level.spawn.z);
    g.player.yaw = level.spawn.yaw;
    g.party?.onLevelLoad(level, { drop: true, front: true });
  }

  _restoreWorld() {
    const g = this.game;
    const level = g.world.current;
    level.group.visible = true;
    for (const e of level.entities) e.group.visible = !e.dormant;
    g.scene.fog.color.copy(this.savedFog.color);
    g.scene.fog.density = this.savedFog.density;
    g.scene.background.copy(this.savedFog.bg);
    g.hemi.intensity = this.savedFog.hemi;
  }

  _updateStreaks() {
    const cam = this.game.camera;
    const pos = this.streaks.geometry.attributes.position.array;
    this.streakData.forEach((s, i) => {
      if (s.y > cam.position.y + 20) s.y -= 40;
      if (s.y < cam.position.y - 20) s.y += 40;
      pos.set([cam.position.x + s.x, s.y, cam.position.z + s.z, cam.position.x + s.x, s.y + s.len, cam.position.z + s.z], i * 6);
    });
    this.streaks.geometry.attributes.position.needsUpdate = true;
  }

  /** Voltou da pausa: reapresenta a legenda que estava na tela. */
  resume() {
    const l = LINES[this.lineIdx - 1];
    if (!l || this.t - l.t > 3) return;
    const c = byId(l.who);
    this.game.ui.subtitle(c?.name || l.who, l.text, c?.color, Math.max(1.2, 3 - (this.t - l.t)));
  }

  /** Pula/encerra a introdução restaurando o estado do nível. */
  finish({ quiet = false } = {}) {
    if (this.done) return;
    this.done = true;
    const g = this.game;
    const u = g.postfx.uniforms;
    if (!this.flags.impact) {
      this._restoreWorld();
      u.uFade.value = 1;
    }
    if (this.near) for (const n of this.near) n.f.forceUntil = 0;
    // quem ficou na casa some; o corpo do Nando volta ao normal
    for (const a of this.actors) {
      a.rig.root.rotation.set(0, a.rig.root.rotation.y, 0);
      a.rig.root.position.y = 0;
      if (!a.char.falls) a.rig.root.visible = false;
    }
    this._dropFriends();
    u.uGlitch.value = 0;
    g.camera.fov = this.baseFov;
    g.camera.updateProjectionMatrix();
    g.postfx.setVHS(g.camOn);
    document.getElementById('vhs-overlay')?.classList.toggle('show', g.camOn);
    document.getElementById('intro-card')?.classList.remove('show');
    document.body.classList.toggle('recording', !!g.footage?.recording);
    document.body.classList.toggle('cam-off', !g.camOn);
    g.ui.subtitle('', '');
    g.scene.remove(this.house);
    g.scene.remove(this.streaks);
    this.house.traverse((o) => o.isLight && o.dispose?.());
    this.disposables.forEach((d) => d.dispose());
    if (quiet) return; // descartada (menu / carregar save): sem as falas de chegada
    // primeiras falas no Nível 0
    const say = (id, text, ms) => setTimeout(() => g.state === 'playing' && g.ui.subtitle(byId(id).name, text, byId(id).color, 3.2), ms);
    say('bia', 'Nando?! NANDO! Cadê a casa?!', 2600);
    say('caio', 'Escuta esse zumbido… a gente não tá mais no corredor.', 6200);
    say('duda', 'Continua gravando. Se a gente sair daqui, alguém precisa acreditar.', 9800);
  }
}

