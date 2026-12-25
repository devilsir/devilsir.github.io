// =============================================================================
// game/cutscene/index.js — Introdução feita na própria engine (~2 min; pula com
// Espaço, pausa com Esc). Roteiro em script.js (tempos saem da duração das
// vozes); planos de câmera em shots.js; olhares, rosto e garfadas em acting.js;
// corredor + queda + despertar em fall.js; casa em house.js; poses e caminhada
// sem colisão em cast.js + blocking.js.
//   Prólogo   a fita de alguém no Nível 0, que rebobina até o jantar (prologue.js)
//   Abertura  plano geral do jantar        A  visão do Nando à mesa (legendas)
//   B         levanta / "minutos depois"   C  volta de traje + filmadora (vários planos);
//             Duda, Caio e Bia puxam as cadeiras, levantam e vão com ele
//   D         corredor pela filmadora, tropeço, o chão se abre, queda, Nível 0.
// =============================================================================
import * as THREE from 'three';
import { buildHouse, toWorld, SEATS } from './house.js';
import { seatActor, walkPath, giveCamcorder, holdCamcorder } from './cast.js';
import { handsOnTable } from './table-hands.js';
import { blockers } from './blocking.js';
import { ARRIVAL, Script } from './script.js';
import { IntroVoices, voiceDuration } from './voices.js';
import { buildShots, shotAt } from './shots.js';
import { gazeOf, performHead, restClip, eat, holdFork, mouthNow, tableSounds } from './acting.js';
import { updateHall } from './fall.js';
import { voiceBusy } from '../voice/turn.js';
import { startPrologue, updatePrologue, endPrologue } from './prologue.js';
import { createRig } from '../models.js';
import { CHARACTERS, PROTAGONIST, byId, ensureRig } from '../party/friends.js';

const ease = (x) => x * x * (3 - 2 * x);
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const seg = (t, a, b) => clamp01((t - a) / (b - a));
const _look = new THREE.Vector3();
const _v = new THREE.Vector3();
const SEAT_Y = 0.56; // quadril acima do assento (almofada a 0,51 m)
const _free = new THREE.Euler(0, 0, 0, 'YXZ');
const _qf = new THREE.Quaternion();
const UP = new THREE.Vector3(0, 1, 0);

/** Rotas de saída da mesa (locais): pela faixa entre a mesa e as cadeiras já puxadas, até a porta. */
const EXIT = {
  duda: [[0.92, 3.5], [0.42, 2.6], [0.08, 1.5], [0.0, -0.6]],
  caio: [[0.93, 4.4], [0.92, 3.5], [0.42, 2.6], [0.1, 1.5], [0.15, 0.2]],
  bia: [[0.93, 5.2], [0.93, 4.4], [0.92, 3.5], [0.42, 2.6], [0.05, 1.5], [-0.2, 0.9]],
};
const PULL = 0.56; // m que a cadeira recua: sobra corredor para passar sem roçar na mesa
const LEAVE_DELAY = { duda: -0.5, caio: 0.9, bia: 1.9 }; // a Duda já queria ir
/** Ruído suave da câmera na mão. */
const sway = (t, s) => Math.sin(t * 0.83 + s) * 0.5 + Math.sin(t * 1.71 + s * 2.1) * 0.32 + Math.sin(t * 3.37 + s * 0.7) * 0.18;

export class IntroCutscene {
  constructor(game) {
    this.game = game;
    this.t = 0;
    this.done = false;
    this.house = buildHouse();
    this.houseGroup = this.house.group;
    this.disposables = this.house.disposables;
    this.streaks = this._buildStreaks();
    this.flags = {};
    this.lineIdx = 0;
    this.baseFov = game.camera.fov;
    this.look = new THREE.Vector3();
    this.actors = [];
    this.world = { actors: this.actors, blockers: blockers(), chairs: this.house.chairs };
    // vozes (sounds/voices/intro/): a duração de cada fala marca o ritmo da cena inteira
    this.voices = IntroVoices.get(game.audio);
    this.script = new Script(voiceDuration);
    this.T = this.script.T;
    this.shots = buildShots(this.script);
    this.speaker = null;
    this.lookVel = new THREE.Vector3();
  }

  voiceLevel(id) {
    return mouthNow(this, id).amp;
  }

  // ---------------------------------------------------------------------------
  // Elenco
  // ---------------------------------------------------------------------------
  _cast() {
    const g = this.game;
    g.player.setChar?.(PROTAGONIST);
    CHARACTERS.forEach((c, i) => {
      const rig = c === PROTAGONIST ? g.player._ensureBody() : ensureRig(c, g.scene);
      if (!rig) return;
      const s = SEATS[c.id];
      rig.root.rotation.set(0, s.yaw, 0);
      toWorld(s.x, 0, s.z, rig.root.position);
      rig.root.visible = c !== PROTAGONIST;
      rig.play('sit', { fade: 0 });
      rig.mixer.update(Math.random() * 6); // cada um num ponto diferente do "respirar"
      this.actors.push({ char: c, rig, mode: c === PROTAGONIST ? 'hidden' : 'sit', path: null, order: i, sitBlend: 1, chair: this.house.chairs.find((ch) => ch.id === c.id), tempo: 0.92 + Math.random() * 0.16 });
    });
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
    g.scene.add(this.houseGroup);
    g.scene.add(this.streaks);
    g.party?.hideAll();
    this._cast();
    this.savedFog = { color: g.scene.fog.color.clone(), density: g.scene.fog.density, bg: g.scene.background.clone(), hemi: g.hemi.intensity };
    toWorld(0, 1.0, 5.0, this.look);
    g.flashlight.intensity = 0;
    g.postfx.uniforms.uFade.value = 1;
    startPrologue(this);
  }

  /** Do Nível 0 (prólogo) para a casa do Tiago. */
  _enterHouse() {
    const g = this.game;
    this.houseGroup.visible = true;
    g.world.current.group.visible = false;
    for (const e of g.world.current.entities) e.group.visible = false;
    for (const l of g.poolLights) l.intensity = 0;
    g.scene.fog.color.set(0x1a140e);
    g.scene.fog.density = 0.012;
    g.scene.background.set(0x1a140e);
    g.hemi.intensity = 0;
    g.flashlight.intensity = 0;
    g.postfx.setVHS(false); // a casa é vista "limpa"; a fita só começa no corredor
    document.getElementById('vhs-overlay')?.classList.remove('show');
    g.postfx.uniforms.uFade.value = 1;
    g.audio.setHum(0);
  }

  /**
   * Três batidas na janela; por um instante há alguém do outro lado do vidro — de
   * traje amarelo, o mesmo que o Nando só veste minutos depois (Fita 7: "Eu bati
   * no vidro. Ela olhou. E tropeçou.").
   */
  _knock(t) {
    const h = t - this.T.knock;
    if (h < -0.4 || this.flags.knocked) return;
    if (!this.visitor) {
      const rig = createRig(PROTAGONIST.model);
      if (!rig) return void (this.flags.knocked = true);
      this.visitor = rig;
      toWorld(3.72, 0, 6.02, rig.root.position);
      rig.root.rotation.y = -Math.PI / 2;
      rig.play('idle', { fade: 0 });
      rig.update(0.5);
      this.game.scene.add(rig.root);
    }
    if (h > 0 && !this.flags.knock) {
      this.flags.knock = true;
      const pos = toWorld(3, 1.45, 6.2, new THREE.Vector3());
      this.game.audio.knock(pos);
      this.attention = { pos, until: t + 3.1 };
    }
    // some quando os olhares chegam
    if (h > 1.25) {
      this.flags.knocked = true;
      this._dropVisitor();
    }
  }
  _dropVisitor() {
    if (!this.visitor) return;
    this.visitor.root.parent?.remove(this.visitor.root);
    this.visitor.dispose();
    this.visitor = null;
  }

  /** Sentado à mesa você pode mexer a cabeça (mouse/toque); solta e ela volta. */
  _freeLook(dt) {
    const q = this.game.player.look?.quaternion;
    if (!q) return;
    if (!this.freeBase) this.freeBase = q.clone();
    _free.setFromQuaternion(_qf.copy(this.freeBase).invert().premultiply(q), 'YXZ');
    const yaw = Math.max(-0.85, Math.min(0.85, _free.y));
    const pitch = Math.max(-0.4, Math.min(0.4, _free.x));
    this.free ||= { x: 0, y: 0 };
    const k = Math.min(1, dt * 9);
    this.free.x += (pitch - this.free.x) * k;
    this.free.y += (yaw - this.free.y) * k;
    q.slerp(this.freeBase, Math.min(1, dt * 0.55)); // o pescoço cansa
    const cam = this.game.camera;
    cam.quaternion.premultiply(_qf.setFromAxisAngle(UP, this.free.y));
    cam.rotateX(this.free.x);
  }

  // ---------------------------------------------------------------------------
  // Câmera
  // ---------------------------------------------------------------------------
  /** Cabeça de um ator (mundo) — ou a câmera, se for o Nando escondido (visão dele). */
  _headOf(id, out = new THREE.Vector3()) {
    const a = this.actor(id);
    if (!a || a.mode === 'hidden' || !a.rig.root.visible) {
      if (id === 'nando') return out.copy(this.game.camera.position);
      const s = SEATS[id];
      return toWorld(s?.x || 0, 1.15, s?.z || 5, out);
    }
    const h = a.rig.bone('Head');
    return h ? h.getWorldPosition(out) : out.copy(a.rig.root.position).setY(1.5);
  }

  _target(spec, out) {
    if (Array.isArray(spec)) return toWorld(spec[0], spec[1], spec[2], out);
    if (spec === 'group') {
      const vis = this.actors.filter((a) => a.rig.root.visible && (a.mode === 'walk' || a.mode === 'stand'));
      if (!vis.length) return toWorld(0, 1.1, 3, out);
      out.set(0, 0, 0);
      for (const a of vis) out.add(a.rig.root.position);
      return out.multiplyScalar(1 / vis.length).setY(1.2);
    }
    return this._headOf(spec, out);
  }

  /** Olhar da câmera com mola (sai e chega devagar); `cut` = pula direto. */
  _aim(target, dt, time, cut) {
    if (cut) {
      this.look.copy(target);
      this.lookVel.set(0, 0, 0);
      return;
    }
    const w = 2 / time;
    const h = Math.min(dt, 0.05);
    this.lookVel.addScaledVector(_v.subVectors(target, this.look), w * w * h).addScaledVector(this.lookVel, -Math.min(1, 2 * w * h));
    this.look.addScaledVector(this.lookVel, h);
  }

  _fov(v) {
    const cam = this.game.camera;
    if (cam.fov === v) return;
    cam.fov = v;
    cam.updateProjectionMatrix();
  }

  /** Plano de shots.js em t: posição interpolada e olhar suave (corte seco ao trocar). */
  _shot(t, dt) {
    const s = shotAt(this.shots, t);
    if (!s) return false;
    const cam = this.game.camera;
    const k = ease(seg(t, s.t0, s.t1));
    const f = s.from;
    const to = s.to;
    toWorld(f[0] + (to[0] - f[0]) * k, f[1] + (to[1] - f[1]) * k, f[2] + (to[2] - f[2]) * k, cam.position);
    // câmera na mão: respira e deriva um pouco, nunca parada
    const hand = s.shake ?? 0.5;
    cam.position.y += sway(t, 1) * 0.012 * hand;
    cam.position.x += sway(t, 4) * 0.012 * hand;
    this._target(s.look, _look);
    if (s.lookTo) _look.lerp(this._target(s.lookTo, _v), k);
    const cut = this.curShot !== s;
    this.curShot = s;
    this._aim(_look, dt, 0.5, cut);
    this._fov(s.fov ?? 55);
    cam.lookAt(this.look);
    cam.rotateX(sway(t, 9) * 0.006 * hand);
    cam.rotateZ(sway(t, 6) * 0.005 * hand);
    return true;
  }

  _subtitles() {
    const g = this.game;
    const { LINES } = this.script;
    while (this.lineIdx < LINES.length && LINES[this.lineIdx].t <= this.t) {
      const l = LINES[this.lineIdx++];
      const c = byId(l.who);
      const dur = this.voices.play(l.who, l.text, { cam: l.t >= this.T.hall, gain: l.gain, wet: l.wet });
      g.ui.subtitle(c?.name || l.who, l.text, c?.color, (dur || l.dur) + 0.45);
    }
    this.speaker = this.script.speakerAt(this.t);
  }

  /**
   * Passo do relógio da cena. Num computador lento a cena anda mais devagar que o
   * som, ou o som atrasa: a próxima fala só entra quando a voz atual terminou.
   */
  _step(dt) {
    const next = this.script.LINES[this.lineIdx];
    if (next && next.at === undefined && this.t + dt >= next.t && this.voices.remaining() > 0.03 && (this.holdT || 0) < 4) {
      this.holdT = (this.holdT || 0) + dt;
      return Math.max(0, next.t - 1e-4 - this.t);
    }
    this.holdT = 0;
    return dt;
  }

  /** Clipe de quem fala (gesto da fala). */
  _gesture(id) {
    const l = this.script.gestureLine(id, this.t);
    return l ? l.gesture || 'sitTalk' : null;
  }

  // ---------------------------------------------------------------------------
  // Atores
  // ---------------------------------------------------------------------------
  /** Sentado à mesa: gesto da fala, reação ou respirar; olha para quem fala. */
  _seated(a, dt) {
    const r = a.rig;
    const id = a.char.id;
    const busy = this._gesture(id) || this.script.reactionAt(id, this.t);
    a.clip = busy || restClip(a, dt);
    r.play(a.clip.startsWith('sit') ? a.clip : 'sit', { fade: busy ? 0.45 : 0.9, timeScale: a.tempo });
    r.update(dt);
    seatActor(r, SEATS[a.char.id].y ?? SEAT_Y, a.sitBlend);
    const target = gazeOf(this, a, dt, _look);
    performHead(this, a, target, dt);
    const eating = eat(this, a, dt, !busy);
    handsOnTable(a, dt, eating);
    if (eating) holdFork(a);
  }

  /** Puxa a cadeira (0–0,6 s), levanta (0,6–1,4 s) e sai andando. */
  _standUp(a, dt) {
    a.standT += dt;
    const r = a.rig;
    const s = SEATS[a.char.id];
    const fx = Math.sin(s.yaw);
    const fz = Math.cos(s.yaw);
    const pull = ease(seg(a.standT, 0, 0.7));
    if (a.chair) {
      a.chair.x = a.chair.home.x - fx * PULL * pull;
      a.chair.z = a.chair.home.z - fz * PULL * pull;
      a.chair.group.position.set(a.chair.x, 0, a.chair.z);
      if (pull > 0 && pull < 1 && !a.scraped) {
        a.scraped = true;
        this.game.audio.footstep('wood', true, 0.5);
      }
    }
    const rise = ease(seg(a.standT, 0.55, 1.45));
    if (rise > 0 && !a.rising) {
      a.rising = true;
      r.play('idle', { fade: 0.8 });
    }
    a.sitBlend = 1 - rise;
    toWorld(s.x - fx * 0.1 * rise, 0, s.z - fz * 0.1 * rise, r.root.position);
    r.update(dt);
    seatActor(r, SEATS[a.char.id].y ?? SEAT_Y, a.sitBlend);
    handsOnTable(a, dt);
    if (a.standT > 1.45) {
      a.mode = 'walk';
      a.ignoreChair = a.char.id;
      a.cur = 0;
    }
  }

  _actors(dt) {
    for (const a of this.actors) {
      const r = a.rig;
      const id = a.char.id;
      if (!r.root.visible) continue;
      if (a.mode === 'sit') {
        if (a.leaveAt !== undefined && this.t >= a.leaveAt) {
          a.mode = 'stand';
          a.standT = 0;
          this._standUp(a, dt);
        } else this._seated(a, dt);
      } else if (a.mode === 'stand') this._standUp(a, dt);
      else if (a.mode === 'walk') {
        // fala com gesto quando está parado (o Nando mostrando o traje)
        const gst = this._gesture(a.char.id);
        a.idleClip = gst && !gst.startsWith('sit') ? gst : 'idle';
        a.clip = a.idleClip;
        walkPath(a, dt, this.world);
        r.update(dt);
        r.root.position.y = 0;
        // andando para a porta olha o caminho; parado, participa da conversa
        const going = a.path?.length > 1 && !this.speaker;
        performHead(this, a, going ? null : gazeOf(this, a, dt, _look), dt, 0.7);
        if (id === 'nando') {
          // mostra a filmadora parado; andando, leva ela baixa
          a.show = THREE.MathUtils.damp(a.show ?? 0.2, a.cur < 0.25 && !a.path?.length ? 1 : 0, 5, dt);
          holdCamcorder(r, ease(a.show));
        }
      } else r.update(dt);
    }
  }

  // ---------------------------------------------------------------------------
  // Quadro a quadro
  // ---------------------------------------------------------------------------
  update(dt) {
    if (this.done) return true;
    const g = this.game;
    const cam = g.camera;
    const u = g.postfx.uniforms;
    const T = this.T;
    if (this.pro) {
      if (updatePrologue(this, dt)) return false;
      this._enterHouse();
    }
    this.t += this._step(dt);
    const t = this.t;
    this._subtitles();
    tableSounds(this, dt);
    this._lampDip(t);
    this._knock(t);
    const card = document.getElementById('intro-card');

    if (t < T.povStart) {
      // ---- abertura: plano geral + "Sexta-feira, 21h47"
      if (!this.flags.title) {
        this.flags.title = true;
        card.textContent = 'Sexta-feira, 21h47 — casa do Tiago';
      }
      card.classList.toggle('show', t > 0.6 && t < 4.6);
      u.uFade.value = 1 - ease(seg(t, 0.2, 2.2));
      this._actors(dt);
      this._shot(t, dt);
    } else if (t < T.fadeOut) {
      // ---- A: jantar, visão do Nando
      card.classList.remove('show');
      u.uFade.value = t < T.povStart + 0.25 ? 1 - (t - T.povStart) / 0.25 : t > T.standUp + 0.8 ? seg(t, T.standUp + 0.8, T.fadeOut) : 0;
      const rise = ease(seg(t, T.standUp, T.standUp + 1.4));
      const s = SEATS.nando;
      // ele olha como os outros: demora a virar, espia a reação de alguém, volta ao prato
      const me = this.actor('nando');
      if (me) gazeOf(this, me, dt, _look);
      else toWorld(0, 0.95, 4.4, _look);
      if (_look.y < 0.9) _look.y = 0.88; // o prato: só baixa os olhos
      if (rise > 0) toWorld(0, 1.35, 2.0, _look); // olha para a porta ao levantar
      // risadas sacodem a câmera de leve (ele ri junto)
      this.laugh = (this.laugh || 0) + ((this.script.reactionAt('caio', t) ? 1 : 0) - (this.laugh || 0)) * Math.min(1, dt * 4);
      const laugh = Math.sin(t * 15) * Math.sin(t * 2.3) * 0.006 * this.laugh;
      toWorld(s.x + sway(t, 2) * 0.022 + rise * 0.15, 1.2 + rise * 0.45 + sway(t, 5) * 0.012 + laugh, s.z - rise * 0.3 + sway(t, 8) * 0.012, cam.position);
      const cut = !this.flags.pov;
      this.flags.pov = true;
      this._fov(64);
      this._aim(_look, dt, 0.42, cut);
      cam.lookAt(this.look);
      cam.rotateZ(sway(t, 3) * 0.008);
      if (rise <= 0) this._freeLook(dt);
      this._actors(dt);
    } else if (t < T.showOff) {
      // ---- B: tela preta "alguns minutos depois"; ele volta andando pelo corredor
      u.uFade.value = t < T.fadeIn ? 1 : 1 - ease(seg(t, T.fadeIn, T.fadeIn + 0.8));
      if (!this.flags.card) {
        this.flags.card = true;
        card.textContent = 'Alguns minutos depois…';
        // a cadeira dele ficou para trás
        const ch = this.house.chairs.find((c) => c.id === 'nando');
        if (ch) {
          ch.z = ch.home.z + 0.38;
          ch.x = ch.home.x + 0.12;
          ch.group.position.set(ch.x, 0, ch.z);
          ch.group.rotation.y = 0.25;
          ch.yaw += 0.25;
        }
      }
      card.classList.toggle('show', t > T.card && t < T.fadeIn - 0.1);
      if (!this.flags.walkIn && t > T.walkIn) {
        this.flags.walkIn = true;
        const me = this.actor('nando');
        if (me) {
          me.rig.root.visible = true;
          toWorld(0, 0, -0.6, me.rig.root.position);
          me.rig.root.rotation.y = 0;
          me.mode = 'walk';
          me.speed = 1.05;
          me.face = 0;
          me.cur = 0.8;
          me.path = [toWorld(0, 0, 2.75, new THREE.Vector3())];
        }
      }
      this._actors(dt);
      if (!this._shot(t, dt)) cam.updateMatrixWorld();
    } else if (t < T.hall) {
      // ---- C: de traje e filmadora; depois vai para o corredor com 3 amigos
      card.classList.remove('show');
      u.uFade.value = Math.max(0, u.uFade.value - dt * 2);
      if (!this.flags.leave && t > T.leave - 0.5) {
        this.flags.leave = true;
        const me = this.actor('nando');
        if (me) {
          me.speed = 1.1;
          me.face = undefined;
          me.order = 0;
          me.path = [toWorld(0, 0, 1.5, new THREE.Vector3()), toWorld(0.05, 0, -0.8, new THREE.Vector3()), toWorld(0.1, 0, -2.6, new THREE.Vector3())];
        }
        for (const [id, route] of Object.entries(EXIT)) {
          const a = this.actor(id);
          if (!a) continue;
          a.leaveAt = T.leave + LEAVE_DELAY[id];
          a.speed = 0.98 + a.tempo * 0.1;
          a.order = { duda: 1, caio: 2, bia: 3 }[id];
          a.path = route.map(([x, z]) => toWorld(x, 0, z, new THREE.Vector3()));
        }
      }
      this._actors(dt);
      this._shot(t, dt);
      u.uFade.value = Math.max(u.uFade.value, seg(t, T.hall - 0.6, T.hall));
    } else {
      if (!this.flags.hall) this._fov(this.baseFov);
      updateHall(this, dt, t - T.hall);
    }
    if (!this.done) cam.updateMatrixWorld();
    return this.done;
  }

  /** "…mas a fita sumiu": a lâmpada da mesa falha e todos olham para cima. */
  _lampDip(t) {
    const h = t - this.T.lampDip;
    const lamp = this.house.pendant;
    lamp.userData.base ??= lamp.intensity;
    if (h < 0 || h > 1.2) {
      lamp.intensity = lamp.userData.base;
      return;
    }
    if (!this.flags.lamp) {
      this.flags.lamp = true;
      this.attention = { pos: toWorld(0, 1.75, 5.2, new THREE.Vector3()), until: t + 1.7 };
      this.game.audio.crackle(this.attention.pos, 0.35);
    }
    const on = h < 0.09 || (h > 0.2 && h < 0.27) || h > 0.55 ? 1 : 0.18;
    lamp.intensity = lamp.userData.base * (h > 0.55 ? 0.7 + 0.3 * seg(h, 0.55, 1.2) : on);
  }

  // ---------------------------------------------------------------------------
  // Despertar no Nível 0 (k 0..1)
  // ---------------------------------------------------------------------------
  wake(dt, k, h) {
    const g = this.game;
    const cam = g.camera;
    const u = g.postfx.uniforms;
    const level = g.world.current;
    if (!this.flags.impact) {
      this.flags.impact = true;
      g.audio.impact();
      this.streaks.visible = false;
      if (this.flashes) this.flashes.group.visible = false;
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
    if (k > 0.22 && !this.flags.ignite) {
      this.flags.ignite = true;
      g.audio.fluorescentIgnite();
    }
    if (this.near && k > 0.24) {
      this.near.forEach((n, i) => {
        const on = k > 0.26 + i * 0.045;
        const flick = Math.sin(h * 37 + i * 5) > 0.55;
        n.f.forceLevel = on ? (k < 0.55 && flick ? 0.05 : 1) : 0.02;
        if (k > 0.75) n.f.forceUntil = 0;
      });
    }
    // olhos: abre, pisca pesado, abre de vez
    const lid = k < 0.2 ? 1 : k < 0.3 ? 1 - ease(seg(k, 0.2, 0.3)) * 0.5 : k < 0.36 ? 0.5 + ease(seg(k, 0.3, 0.36)) * 0.5 : k < 0.4 ? 1 : 1 - ease(seg(k, 0.4, 0.62));
    u.uFade.value = lid;
    // deitado de costas olhando as lâmpadas → vira de lado → senta → levanta
    const sp = level.spawn;
    const sit = ease(seg(k, 0.5, 0.75));
    const stand = ease(seg(k, 0.78, 0.98));
    cam.position.set(sp.x, 0.2 + sit * 0.62 + stand * 0.8, sp.z);
    const pitch = 1.25 * (1 - sit) - 0.25 * sit * (1 - stand) - 0.03 * stand + Math.sin(h * 1.7) * 0.015 * (1 - stand);
    const roll = 0.35 * Math.sin(seg(k, 0.35, 0.65) * Math.PI) * (1 - sit);
    const yaw = sp.yaw + (1 - stand) * 0.5 * Math.sin(k * 3) * (sit > 0 ? 1 : 0.3);
    cam.quaternion.setFromEuler(new THREE.Euler(pitch, yaw, roll, 'YXZ'));
    level.updateFixtures(dt, g, []);
    g.party?.update(dt, level);
    g.audio.setHum(Math.min(1, k * 1.4) * level.nearestLevel);
  }

  /** Os 3 amigos caem do teto na sua frente, um depois do outro. */
  _dropFriends() {
    if (this.flags.dropped) return;
    this.flags.dropped = true;
    const g = this.game;
    const level = g.world.current;
    for (const a of this.actors) {
      a.rig.root.position.y = 0;
      a.rig.root.rotation.set(0, a.rig.root.rotation.y, 0);
    }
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

  updateStreaks() {
    const cam = this.game.camera;
    const pos = this.streaks.geometry.attributes.position.array;
    this.streakData.forEach((s, i) => {
      if (s.y > cam.position.y + 20) s.y -= 40;
      if (s.y < cam.position.y - 20) s.y += 40;
      pos.set([cam.position.x + s.x, s.y, cam.position.z + s.z, cam.position.x + s.x, s.y + s.len, cam.position.z + s.z], i * 6);
    });
    this.streaks.geometry.attributes.position.needsUpdate = true;
  }

  /** Pausou (Esc): a voz para e guarda o ponto. */
  pause() {
    this.voices.pause();
  }

  /** Voltou da pausa: retoma a voz e reapresenta a legenda que estava na tela. */
  resume() {
    this.voices.resume();
    const l = this.script.LINES[this.lineIdx - 1];
    const left = this.voices.remaining();
    if (!l || (this.t - l.t > 3 && left <= 0)) return;
    const c = byId(l.who);
    this.game.ui.subtitle(c?.name || l.who, l.text, c?.color, Math.max(1.2, left + 0.4, 3 - (this.t - l.t)));
  }

  /** Pula/encerra a introdução restaurando o estado do nível. */
  finish({ quiet = false } = {}) {
    if (this.done) return;
    this.done = true;
    const g = this.game;
    const u = g.postfx.uniforms;
    endPrologue(this);
    this._dropVisitor();
    this.voices.stop(0.25);
    this.voices.paused = null;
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
    g.scene.remove(this.houseGroup);
    g.scene.remove(this.streaks);
    for (const o of this.props || []) o.parent?.remove(o);
    if (this.flashes) g.scene.remove(this.flashes.group);
    this.houseGroup.traverse((o) => o.isLight && o.dispose?.());
    this.disposables.forEach((d) => d.dispose());
    if (quiet) return; // descartada (menu / carregar save): sem as falas de chegada
    // primeiras falas no Nível 0: em sequência (cada uma espera a anterior terminar)
    const voices = this.voices;
    const t0 = performance.now();
    let i = 0;
    const next = () => {
      const l = ARRIVAL[i];
      if (!l || !g.party.members.some((m) => m.char.id === l.who)) return; // fita "Cada um por si": ninguém caiu junto
      const wait = Math.max(0, l.ms - (performance.now() - t0));
      if (['menu', 'dead', 'dying', 'intro'].includes(g.state)) return; // saiu do jogo: cancela
      if (g.state === 'playing') g.party.quietUntil = Math.max(g.party.quietUntil ?? 0, g.time() + 1.5); // o grupo não puxa outro assunto no meio
      if (wait > 0 || voiceBusy(0.35) || g.ui.subT > 0.2 || g.state !== 'playing') return setTimeout(next, Math.min(1000, Math.max(120, wait)));
      i++;
      const c = byId(l.who);
      const dur = voices.play(l.who, l.text, { gain: 1 });
      g.ui.subtitle(c.name, l.text, c.color, dur ? dur + 0.5 : 3.2, { voiced: true });
      setTimeout(next, 150);
    };
    setTimeout(next, 200);
  }
}
