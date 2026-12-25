// =============================================================================
// game/jerry/jerry.js — Jerry no nível (uma instância por nível carregado).
// Estados:
//   perch   pousado no poleiro (Sala do Jerry). Olha para você. A cada ~30–50 s
//           escolhe alguém por perto (NPC ou amigo do grupo) e voa até a pessoa.
//   go      voando até o alvo (linha reta; contorna paredes pela grade).
//   shoulder pousado no ombro do alvo: em ~2 s ele vira Seguidor. Se o alvo for
//           um amigo seu e você estiver a menos de 3 m, você o puxa e Jerry desiste.
//   back    volta ao poleiro (ou fica rondando, se veio de no-clip).
//   follow  domado e te seguindo: voa ao lado do seu ombro, atravessa níveis com você.
//   hover   domado, esperando onde está.
// Encarar Jerry de perto (câmera apontada, < 7 m) por ~4,5 s faz ele vir pousar
// em VOCÊ: fuja, ou fale com ele (E) e ofereça sementes antes que chegue.
// =============================================================================
import * as THREE from 'three';
import { worldToCell, cellCenter, findPath } from '../../engine/maze.js';
import { buildJerryModel, PERCH_HEAD, PERCH_BIRD_Y, SHOULDER_DROP } from './model.js';
import { FEET_Y } from './bird.js';
import { JERRY, LINES, SPEECH } from './data.js';
import { speak, JerryVoices } from './voice.js';
import { jerryDialogue } from './dialogue.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const _v = new THREE.Vector3();
const _d = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);

function turnDelta(a, b) {
  return Math.atan2(Math.sin(a - b), Math.cos(a - b));
}

export class Jerry {
  constructor(game, level, { x, z, yaw = 0, perch = true }) {
    this.game = game;
    this.level = level;
    this.voices = JerryVoices.get(game.audio);
    this.model = buildJerryModel();
    this.group = this.model.group;
    this.name = 'Jerry';
    this.kind = 'jerry';
    this.roleLabel = 'Entidade 7 · a arara-azul';
    this.char = { color: JERRY.color };
    this.pos = new THREE.Vector3(x, PERCH_HEAD, z);
    this.yaw = yaw;
    this.home = perch ? { x, z, yaw } : null;
    this.state = perch ? 'perch' : 'back';
    this.t = Math.random() * 10;
    this.squawkT = 3 + Math.random() * 6;
    this.visitT = this._nextVisit();
    this.stareT = 0;
    this.calmT = 0; // depois de "afastar-se em silêncio": não te persegue por um tempo
    this.target = null;
    this.route = null;
    this.repath = 0;
    this.chaseT = 0;
    this.group.position.set(x, 0, z);
    const self = this;
    this.interactable = {
      get position() {
        return _v.set(self.pos.x, Math.max(0.9, self.pos.y), self.pos.z);
      },
      radius: 2.6,
      facing: 0.35,
      label: () => (self.game.jerry.tamed ? 'Falar com Jerry (seu amigo)' : 'Falar com Jerry (a arara-azul)'),
      enabled: () => self.state !== 'shoulder' || self.target?.kind === 'player',
      action: (g) => g.ui.openDialogue(self),
    };
    this._applyVisual(0);
  }

  get visible() {
    return this.group.visible;
  }

  dialogue() {
    return jerryDialogue(this);
  }

  _nextVisit() {
    const [a, b] = JERRY.visitEvery;
    return a + Math.random() * (b - a);
  }

  /** Fala com legenda (de perto) e voz. */
  say(text, s = 3) {
    const g = this.game;
    const dur = this.speak(text);
    if (g.player.pos.distanceTo(this.pos) < 22) g.ui.subtitle?.('Jerry', text, JERRY.color, Math.max(s, dur + 0.4), { voiced: true });
  }

  /** Só a voz (a conversa já mostra o texto); sem arquivo de voz, grasna. O bico mexe enquanto fala. */
  speak(text) {
    const g = this.game;
    g.audio.resume();
    const dur = speak(g, 'jerry', text, { x: this.pos.x, y: this.pos.y + 0.3, z: this.pos.z });
    if (!dur) g.audio.jerrySquawk?.(this.pos);
    this.talkT = dur || 1.8; // bico mexendo (bird.js)
    return dur;
  }

  updateDialogue(dt) {
    this.t += dt;
    this._applyVisual(dt);
  }

  /** Começa a voar até alguém: { kind: 'npc'|'comp'|'player', ref }. */
  goTo(target) {
    this.target = target;
    this.state = 'go';
    this.chaseT = 0;
    this.route = null;
    this.game.audio.wingFlap?.(this.pos);
  }

  returnHome() {
    this.target = null;
    this.state = this.game.jerry.following ? 'follow' : 'back';
    this.route = null;
  }

  // ---------------------------------------------------------------------------
  update(dt, level) {
    const g = this.game;
    const sys = g.jerry;
    this.t += dt;
    this.calmT = Math.max(0, this.calmT - dt);
    if (sys.control.jerry === this) return this._applyVisual(dt);
    if (g.creative?.freezeAI) return this._applyVisual(dt);
    this.squawkT -= dt;
    if (this.squawkT <= 0) {
      this.squawkT = 8 + Math.random() * 14;
      if (g.player.pos.distanceTo(this.pos) < 25) {
        g.audio.jerrySquawk?.(this.pos);
        if (this.state === 'perch') this.squawkAnimT = 1.6;
      }
    }
    if (sys.tamed && !['follow', 'hover', 'perch', 'back'].includes(this.state)) this.returnHome();
    if (sys.tamed && sys.following && this.state !== 'follow') this.state = 'follow';
    switch (this.state) {
      case 'perch':
        this._perch(dt, level);
        break;
      case 'go':
        this._go(dt, level);
        break;
      case 'shoulder':
        this._shoulder(dt, level);
        break;
      case 'back':
        this._back(dt, level);
        break;
      case 'follow':
        this._follow(dt, level);
        break;
      default:
        this._hover(dt);
    }
    this._applyVisual(dt);
  }

  _perch(dt, level) {
    const g = this.game;
    this.pos.set(this.home.x, PERCH_HEAD, this.home.z);
    // Os dedos ficam alinhados ao galho enquanto a cabeça acompanha o jogador.
    this.yaw = this.home.yaw;
    const p = g.player.pos;
    const d = Math.hypot(p.x - this.pos.x, p.z - this.pos.z);
    if (g.jerry.tamed || g.creative?.active) return;
    // encarar Jerry (evite contato visual!)
    if (this._stared(d, level)) {
      const before = this.stareT;
      this.stareT += dt;
      if (before < 2 && this.stareT >= 2) this.say(pick(LINES.stareWarn), 2.5);
      if (this.stareT >= JERRY.stareLimit && this.calmT <= 0) {
        this.stareT = 0;
        this.say(pick(LINES.stareGo), 3);
        g.postfx.uniforms.uGlitch.value = Math.max(g.postfx.uniforms.uGlitch.value, 0.35);
        return this.goTo({ kind: 'player', ref: g.player });
      }
    } else this.stareT = Math.max(0, this.stareT - dt * 0.6);
    // visita alguém para "converter"
    this.visitT -= dt;
    if (this.visitT <= 0) {
      this.visitT = this._nextVisit();
      const t = this._pickVictim(level);
      if (t) {
        this.goTo(t);
        if (t.kind === 'comp' && g.player.pos.distanceTo(t.ref.pos) < 30) {
          const line = pick(LINES.friendSees);
          const dur = speak(g, t.ref.char.id, line, t.ref.pos);
          g.ui.subtitle?.(t.ref.char.name, line, t.ref.char.color, Math.max(3.5, dur + 0.4), { voiced: true });
        }
      }
    }
  }

  /** O jogador está olhando direto para Jerry, de perto? */
  _stared(d, level) {
    const g = this.game;
    if (d > JERRY.stareRange || g.player.hidden || !g.camera) return false;
    if (level.collision.segmentBlocked(g.player.pos.x, g.player.pos.z, this.pos.x, this.pos.z)) return false;
    g.camera.getWorldDirection(_d);
    _v.set(this.pos.x, this.pos.y, this.pos.z).sub(g.camera.position).normalize();
    return _d.dot(_v) > 0.965;
  }

  _pickVictim(level) {
    const g = this.game;
    const c = [];
    const R = JERRY.visitRange;
    const from = this.home || this.pos;
    for (const n of level.npcs) {
      if (n.dead || n.leaving || n.faction === 'jerry' || n.kind === 'captain' || n.fear?.hidden || !n.group.visible) continue;
      if (Math.hypot(n.pos.x - from.x, n.pos.z - from.z) < R) c.push({ kind: 'npc', ref: n });
    }
    for (const m of g.party.members) {
      if (!m.visible || m.drop > 0 || m.fear?.hidden) continue;
      if (Math.hypot(m.pos.x - from.x, m.pos.z - from.z) < R) c.push({ kind: 'comp', ref: m });
    }
    return c.length ? pick(c) : null;
  }

  _targetPos() {
    const r = this.target?.ref;
    return r?.pos || null;
  }

  _go(dt, level) {
    const g = this.game;
    const tp = this._targetPos();
    const r = this.target?.ref;
    const gone = !tp || r.dead || r.leaving || r.recruited || r.lost || r.fear?.hidden || (this.target.kind === 'comp' && !g.party.members.includes(r)) || (this.target.kind === 'player' && g.player.hidden);
    this.chaseT += dt;
    if (gone || this.chaseT > 14) return this.returnHome();
    // fugiu para longe do poleiro: desiste
    if (this.home && Math.hypot(tp.x - this.home.x, tp.z - this.home.z) > JERRY.visitRange + 10) {
      if (this.target.kind === 'player') this.say(SPEECH.wait, 2.5);
      return this.returnHome();
    }
    const speed = this.target.kind === 'player' ? JERRY.flySpeed * 0.8 : JERRY.flySpeed;
    const yaw = r.yaw ?? 0;
    const x = tp.x - Math.cos(yaw) * .2;
    const z = tp.z + Math.sin(yaw) * .2;
    const d = this._flyTo(x, z, 1.55, speed, dt, level);
    if (d < .65) this.yaw += turnDelta(yaw, this.yaw) * (1 - Math.exp(-7 * dt));
    if (d < .18 && Math.abs(this.pos.y - 1.55) < .17) {
      this.state = 'shoulder';
      this.shoulderT = this.target.kind === 'player' ? 0.6 : JERRY.shoulderTime;
      if (this.target.kind === 'npc') this.say(pick(LINES.visit), 2.2);
    }
  }

  _shoulder(dt, level) {
    const g = this.game;
    const r = this.target?.ref;
    if (!r || r.dead || r.leaving || r.recruited) return this.returnHome();
    // fica no ombro direito do alvo
    const yaw = r.yaw ?? 0;
    this.pos.set(r.pos.x + Math.cos(yaw) * -0.2, 1.55, r.pos.z - Math.sin(yaw) * -0.2);
    this.yaw = yaw;
    // amigo seu: se você estiver perto, você o puxa para longe
    if (this.target.kind === 'comp' && g.player.pos.distanceTo(r.pos) < 3) {
      g.toast(LINES.shooed.replace('{name}', r.char.name), 4);
      g.audio.jerrySquawk?.(this.pos);
      g.factions.addAffinity(r.char.id, 8);
      return this.returnHome();
    }
    this.shoulderT -= dt;
    if (this.shoulderT > 0) return;
    const t = this.target;
    this.returnHome();
    if (t.kind === 'npc') g.jerry.convertNPC(level, t.ref);
    else if (t.kind === 'comp') g.jerry.convertCompanion(t.ref);
    else g.jerry.convertPlayer('Jerry pousou no seu ombro.');
  }

  _back(dt, level) {
    if (!this.home) return this._wander(dt, level);
    const fromHome = Math.hypot(this.home.x - this.pos.x, this.home.z - this.pos.z);
    const approach = THREE.MathUtils.smoothstep(fromHome, 0, 1.8);
    const altitude = PERCH_BIRD_Y + .10 + approach * .66;
    const speed = JERRY.flySpeed * (.34 + .66 * approach);
    const d = this._flyTo(this.home.x, this.home.z, altitude, speed, dt, level);
    if (d < .65) this.yaw += turnDelta(this.home.yaw, this.yaw) * (1 - Math.exp(-9 * dt));
    if (d < .09 && Math.abs(this.pos.y - altitude) < .085) {
      this.state = 'perch';
      this.game.audio.wingFlap?.(this.pos);
    }
  }

  /** Veio de no-clip: ronda devagar por perto e às vezes visita alguém. */
  _wander(dt, level) {
    this.wanderT = (this.wanderT ?? 0) - dt;
    if (!this.goal || this.wanderT <= 0) {
      this.wanderT = 4 + Math.random() * 5;
      const c = worldToCell(level.maze, this.pos.x, this.pos.z);
      const tx = Math.max(0, Math.min(level.maze.W - 1, c.x + Math.round((Math.random() - 0.5) * 6)));
      const ty = Math.max(0, Math.min(level.maze.H - 1, c.y + Math.round((Math.random() - 0.5) * 6)));
      this.goal = cellCenter(level.maze, tx, ty);
    }
    this._flyTo(this.goal.x, this.goal.z, 1.9, 1.6, dt, level);
    if (this.game.jerry.tamed || this.game.creative?.active) return;
    this.visitT -= dt;
    if (this.visitT <= 0) {
      this.visitT = this._nextVisit();
      const t = this._pickVictim(level); // sem poleiro: procura em volta de onde está
      if (t) this.goTo(t);
    }
  }

  _follow(dt, level) {
    const g = this.game;
    const p = g.player;
    // flutua ao lado do seu ombro (um pouco atrás)
    const sx = Math.sin(p.yaw);
    const sz = Math.cos(p.yaw);
    const tx = p.pos.x + sz * 0.7 + sx * 0.6;
    const tz = p.pos.z - sx * 0.7 + sz * 0.6;
    const d = Math.hypot(tx - this.pos.x, tz - this.pos.z);
    if (d > 20) {
      // ficou para trás: atravessa as paredes (no-clip é com ele mesmo)
      this.pos.set(tx, 2.1, tz);
      this.game.postfx.uniforms.uGlitch.value = Math.max(this.game.postfx.uniforms.uGlitch.value, 0.15);
    }
    this._flyTo(tx, tz, 2.05 + Math.sin(this.t * 1.7) * 0.08, Math.max(2.5, d * 2.2), dt, level, true);
    // parado ao seu lado: olha para onde você olha
    if (d < 0.4 && g.camera) {
      g.camera.getWorldDirection(_d);
      const want = Math.atan2(_d.x, _d.z);
      this.yaw += Math.atan2(Math.sin(want - this.yaw), Math.cos(want - this.yaw)) * Math.min(1, dt * 3);
    }
  }

  _hover(dt) {
    this.pos.y += (1.9 - this.pos.y) * Math.min(1, dt * 2);
  }

  /**
   * Voa até (tx, tz) na altura y. Contorna paredes pela grade do labirinto
   * (ghost = atravessa tudo). Retorna a distância horizontal que falta.
   */
  _flyTo(tx, tz, y, speed, dt, level, ghost = false) {
    let gx = tx;
    let gz = tz;
    if (!ghost && level.collision.segmentBlocked(this.pos.x, this.pos.z, tx, tz)) {
      this.repath -= dt;
      if (this.repath <= 0 || !this.route?.length) {
        this.repath = 0.7;
        const a = worldToCell(level.maze, this.pos.x, this.pos.z);
        const b = worldToCell(level.maze, tx, tz);
        this.route = findPath(level.maze, a.x, a.y, b.x, b.y).slice(0, 8);
      }
      const c = this.route?.[0];
      if (c) {
        const cc = cellCenter(level.maze, c.x, c.y);
        gx = cc.x;
        gz = cc.z;
        if (Math.hypot(cc.x - this.pos.x, cc.z - this.pos.z) < 0.4) this.route.shift();
      }
    } else this.route = null;
    const dx = gx - this.pos.x;
    const dz = gz - this.pos.z;
    const d = Math.hypot(dx, dz);
    if (d > 0.02) {
      const step = Math.min(d, speed * dt);
      this.pos.x += (dx / d) * step;
      this.pos.z += (dz / d) * step;
      const want = Math.atan2(dx, dz);
      this.yaw += Math.atan2(Math.sin(want - this.yaw), Math.cos(want - this.yaw)) * Math.min(1, dt * 6);
    }
    this.pos.y += (y - this.pos.y) * Math.min(1, dt * 3);
    return Math.hypot(tx - this.pos.x, tz - this.pos.z);
  }

  _applyVisual(dt) {
    const m = this.model;
    const perched = this.state === 'perch';
    const shoulder = this.state === 'shoulder';
    const onSupport = perched || shoulder;
    const altitude = perched ? PERCH_BIRD_Y : this.pos.y - (shoulder ? FEET_Y + SHOULDER_DROP : .10);
    const visual = this.group.position;
    const blend = dt > 0 ? 1 - Math.exp(-(onSupport ? 13 : 16) * dt) : 1;
    visual.set(this.pos.x, THREE.MathUtils.lerp(visual.y, altitude, blend), this.pos.z);
    m.bird.position.y = 0;
    const previousYaw = this.group.rotation.y;
    const turn = turnDelta(this.yaw, previousYaw);
    this.group.rotation.y = dt > 0 ? previousYaw + turn * (1 - Math.exp(-13 * dt)) : this.yaw;
    m.perch.visible = Boolean(this.home);
    if (this.home) {
      m.perch.position.set(this.home.x - visual.x, -visual.y, this.home.z - visual.z).applyAxisAngle(UP, -this.group.rotation.y);
      m.perch.rotation.y = this.home.yaw - this.group.rotation.y;
    }

    let look = 0;
    const p = this.game.player?.pos;
    if (p && onSupport && Math.hypot(p.x - this.pos.x, p.z - this.pos.z) < 9) {
      look = turnDelta(Math.atan2(p.x - this.pos.x, p.z - this.pos.z), this.group.rotation.y);
    }
    const approach = this.state === 'back' ? this.home : this.state === 'go' ? this._targetPos() : null;
    const land = approach ? 1 - THREE.MathUtils.smoothstep(Math.hypot(this.pos.x - approach.x, this.pos.z - approach.z), .22, 1.15) : 0;
    const bank = onSupport ? 0 : THREE.MathUtils.clamp(turn + (this.state === 'piloted' ? this.manualBank || 0 : 0), -.55, .55);
    this.talkT = Math.max(0, (this.talkT || 0) - dt);
    this.peckT = Math.max(0, (this.peckT || 0) - dt);
    this.eatT = Math.max(0, (this.eatT || 0) - dt);
    this.squawkAnimT = Math.max(0, (this.squawkAnimT || 0) - dt);
    const mindControl = this.state === 'shoulder' || this.stareT > 1.8 || Boolean(this.game.jerry.control.host);
    m.animate(dt, {
      fly: onSupport ? 0 : 1,
      flap: this.state === 'follow' ? .83 : this.state === 'piloted' ? this.manualSpeed : 1,
      land,
      bank,
      strike: Math.sin(Math.PI * this.peckT / .29),
      talk: this.talkT > 0 || this.voices.speaking('jerry'),
      eat: this.eatT > 0,
      squawk: this.squawkAnimT > 0,
      mindControl,
      look,
      t: this.t,
    });
  }

  dispose() {
    this.voices.stop('jerry');
    this.model.dispose();
    this.group.parent?.remove(this.group);
  }
}
