// =============================================================================
// engine/entity/stalker.js — classe Stalker (entidade hostil): estado, update e ciclo de vida
// (extraído de entity.js)
// =============================================================================
import * as THREE from 'three';
import { worldToCell, cellCenter, findPath, bfs } from '../maze.js';
import { createRig } from '../../game/models.js';
import { buildCreature } from '../../game/creatures/index.js';
import { DEFAULTS, KINDS, PARTICLES } from './kinds.js';
import { applyMixins } from './../mixin.js';
import { StalkerBody } from './body.js';
import { StalkerNavigation } from './navigation.js';
import { StalkerSenses } from './senses.js';
import { StalkerBrain } from './brain.js';
import { StalkerAnimation } from './animation.js';
import { StalkerWarnings } from './warnings.js';
import { StalkerLimp } from './limp.js';
import { StalkerPrey } from './prey.js';
import { StalkerObstacles } from './obstacles.js';
import { StalkerSearch } from './search.js';
import { StalkerTraits } from './traits.js';

export const _v = new THREE.Vector3();

export class Stalker {
  /**
   * @param {THREE.Scene} scene
   * @param {THREE.Texture} sprite  sprite circular (partículas/brilho)
   * @param {import('./audio.js').AudioEngine} audio
   * @param {object} opts  ver DEFAULTS / KINDS
   */
  constructor(scene, sprite, audio, opts = {}) {
    const kind = KINDS[opts.kind || 'stalker'] || {};
    this.o = { ...DEFAULTS, ...kind, ...opts, speed: { ...DEFAULTS.speed, ...(kind.speed || {}), ...(opts.speed || {}) } };
    this.kind = this.o.kind;
    this.scene = scene;
    this.audio = audio;
    this.uTime = { value: Math.random() * 10 };
    this.group = new THREE.Group();
    this.group.name = 'entity';
    this.body = new THREE.Group();
    this.group.add(this.body);
    this.group.scale.setScalar(this.o.scale);
    scene.add(this.group);
    this.disposables = [];

    const statue = !!this.o.freezeWhenSeen;
    const mat = new THREE.MeshBasicMaterial({ color: this.o.bodyColor });
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = this.uTime;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uTime;')
        .replace(
          '#include <begin_vertex>',
          /* glsl */ `
          vec3 transformed = vec3(position);
          float w = sin(position.y * 9.0 + uTime * 6.0) * 0.5 + sin(position.y * 23.0 - uTime * 11.0 + position.x * 13.0) * 0.5;
          transformed.xz += normal.xz * w * 0.03;
          float slice = floor(position.y * 14.0 + uTime * 3.0);
          float g = step(0.93, fract(sin(slice * 91.7 + floor(uTime * 12.0)) * 43758.5453));
          transformed.x += g * 0.07 * sin(uTime * 50.0 + slice);
          `
        );
    };
    this.disposables.push(mat);

    const [er, eg, eb] = this.o.eyeColor;
    this.eyeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(er, eg, eb), fog: false });
    const eyeGeo = new THREE.SphereGeometry(this.o.bigEyes ? 0.045 : 0.022, 8, 6);
    const glowMat = new THREE.SpriteMaterial({
      map: sprite,
      color: new THREE.Color(er * 0.3, eg * 0.3, eb * 0.3),
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
      transparent: true,
    });
    this.disposables.push(this.eyeMat, eyeGeo, glowMat);
    const makeEye = () => {
      const e = new THREE.Mesh(eyeGeo, this.eyeMat);
      const glow = new THREE.Sprite(glowMat);
      glow.scale.setScalar(this.o.bigEyes ? 0.42 : 0.22);
      e.add(glow);
      return e;
    };
    const bodyColor = new THREE.Color(this.o.bodyColor);
    const model = this.o.model || 'xbot';
    let tint;
    if (model === 'moon') {
      tint = (m) => {
        // "Isso não é a lua": o rosto brilha através da névoa, o corpo some no escuro
        if (m.name === 'face' || m.name === 'emision_brillo') {
          m.fog = false;
          if (m.map) {
            m.emissive = new THREE.Color(1, 0.95, 0.8);
            m.emissiveMap = m.map;
            m.emissiveIntensity = 0.45;
          } else m.emissiveIntensity = Math.min(m.emissiveIntensity, 1.6);
        } else m.onBeforeCompile = mat.onBeforeCompile;
      };
    } else if (model === 'clark') {
      // o pirata mantém as cores, mas pálido e encharcado
      tint = (m) => {
        if (m.color) m.color.multiplyScalar(0.72).offsetHSL(0, -0.25, -0.02);
        m.roughness = 0.5;
      };
    } else if (statue) {
      // manequim de cerâmica: liso, claro, sem tremer
      tint = (m) => {
        m.color.copy(bodyColor).multiplyScalar(/joint/i.test(m.name) ? 0.8 : 1);
        m.roughness = 0.25;
        m.metalness = 0;
      };
    } else {
      tint = (m) => {
        m.color.copy(bodyColor).multiplyScalar(/joint/i.test(m.name) ? 0.5 : 1.6);
        m.roughness = 0.35;
        m.metalness = 0;
        m.onBeforeCompile = mat.onBeforeCompile;
      };
    }
    // corpo esculpido (game/creatures/) ou o rig glTF
    this.creature = this.o.creature ? buildCreature(this.o.creature, this, this.o.look) : null;
    if (this.creature) this.body.add(this.creature.root);
    this.rig = this.creature ? null : createRig(model, { tint });
    if (this.rig) {
      this.body.add(this.rig.root);
      this.stretch = model === 'xbot' && !statue ? new THREE.Vector3(0.9, 1.42, 0.9) : model === 'xbot' ? new THREE.Vector3(1, 1.18, 1) : new THREE.Vector3(1, 1, 1);
      this.body.scale.copy(this.stretch);
      this.rig.root.traverse((o) => {
        if (o.isMesh) o.castShadow = true;
      });
      if (this.o.eyes && model === 'xbot') for (const sx of this.o.bigEyes ? [-0.045, 0.045] : [-0.034, 0.034]) this.rig.attach('Head', makeEye(), new THREE.Vector3(sx, 0.06, 0.1));
      this.head = this.rig.bone('Head');
    }

    if (!this.rig && !this.creature) this._buildProcedural(mat, makeEye);

    // Partículas escuras subindo
    if (this.o.particles) {
      const pGeo = new THREE.BufferGeometry();
      this.pPos = new Float32Array(PARTICLES * 3);
      this.pData = new Float32Array(PARTICLES * 4);
      for (let i = 0; i < PARTICLES; i++) this._respawnParticle(i, Math.random() * 3);
      pGeo.setAttribute('position', new THREE.BufferAttribute(this.pPos, 3));
      const pMat = new THREE.PointsMaterial({
        color: this.o.particleColor,
        size: 0.12,
        map: sprite,
        transparent: true,
        opacity: this.rig ? 0.55 : 0.8,
        depthWrite: false,
      });
      this.particles = new THREE.Points(pGeo, pMat);
      this.particles.frustumCulled = false;
      this.group.add(this.particles);
      this.disposables.push(pGeo, pMat);
    }

    this.emitter = null;
    this.pos = new THREE.Vector3();
    this.state = 'patrol';
    this.curSpeed = 0;
    this.alert = 0;
    this.hp = this.o.hp;
    this.gone = 0;
    this.stun = 0;
    this.attackT = 0;
  }

  _respawnParticle(i, y = 0.1 + Math.random() * 0.4) {
    const d = this.pData;
    d[i * 4] = Math.random() * Math.PI * 2;
    d[i * 4 + 1] = 0.08 + Math.random() * 0.45;
    d[i * 4 + 2] = 0.25 + Math.random() * 0.7;
    d[i * 4 + 3] = (Math.random() - 0.5) * 2.5;
    this.pPos[i * 3 + 1] = y;
  }

  /** Posiciona a entidade num nível. */
  reset(maze, collision, cell) {
    this.maze = maze;
    this.collision = collision;
    const c = cellCenter(maze, cell.x, cell.y);
    this.pos.set(c.x, 0, c.z);
    this.origin = this.pos.clone();
    this.heading = Math.random() * Math.PI * 2;
    this.state = this.o.hunter ? 'chase' : 'patrol';
    this.path = [];
    this.pathIdx = 0;
    this.goal = null;
    this.wait = 1 + Math.random() * 2;
    this.grace = this.o.grace;
    this.lostTimer = 0;
    this.lastSeen = null;
    this.senseTimer = 0;
    this.repathTimer = 0;
    this.voiceTimer = 5 + Math.random() * 5;
    this.farTimer = 0;
    this.stuckTimer = 0;
    this.scrapeTimer = 0;
    this.stepTimer = 0;
    this.noticeT = 0;
    this._resetMind();
    this.memory = null;
    this.heard = [];
    this.closeWarned = false;
    this.prey = null;
    this.provoker = null;
    this.detour = null;
    this.obst = null;
    this.lungeT = 0;
    this.lastPos = this.pos.clone();
    this.walkPhase = 0;
    this.frozen = false;
    this.observed = false;
    this.los = false;
    this.tracking = false;
    this.sawHide = false;
    this._prevHidden = false;
    this.alert = 0;
    this.hp = this.o.hp;
    this.gone = 0;
    this._resetTraits();
    this.dormant = this.o.ambush;
    this.group.visible = !this.dormant;
    this.group.position.copy(this.pos);
    if (this.audio.ready && !this.emitter) this.emitter = this.audio.createEmitter(c.x, 2.2, c.z, 2, 1.1);
  }

  /** Esquece a busca em andamento (engine/entity/search.js). */
  _resetMind() {
    this.search = this.sniffing = this.lookYaw = this.lastVel = null;
    this.suspectT = this.suspectRest = this.ambushT = this.legT = this.spd = 0;
  }

  // ---------------------------------------------------------------------------
  // Dano (defesas construídas)
  // ---------------------------------------------------------------------------
  get active() {
    return !this.dormant && this.gone <= 0;
  }

  // ---------------------------------------------------------------------------
  // Atualização
  // ---------------------------------------------------------------------------
  /**
   * @param {number} dt
   * @param {object} ctx  {player, noise, visibility, hidden, hideSpot, flashOn, flashPos,
   *                       flashDir, flashAngle, camPos, camDir, lightAt, safe, build,
   *                       vel, holdingBreath, hideSpots, entities}
   */
  update(dt, ctx) {
    const none = { caught: false, dist: Infinity, los: false, chasing: false, alert: 0 };
    if (this.dormant || this.possessed) return none;
    this.uTime.value += dt;
    if (ctx.ignorePlayer && !this.ignoringPlayer) this.clearPursuit();
    this.ignoringPlayer = !!ctx.ignorePlayer;
    if (this.gone > 0) {
      this.gone -= dt;
      if (this.gone <= 0) {
        this.hp = this.o.hp;
        if (this.ignoringPlayer) this.pos.copy(this.origin);
        else this._relocateNear(ctx.player, 10, 18);
        this.group.visible = true;
        this.grace = 3;
      }
      return none;
    }
    this._build = ctx.build;
    this._hides = ctx.hideSpots;
    this._pack = ctx.entities;
    const player = ctx.player;
    this.seePos = player; // para onde a cabeça e as mãos vão (animation.js)
    const dx = player.x - this.pos.x;
    const dz = player.z - this.pos.z;
    const dist = Math.hypot(dx, dz);
    this.grace = Math.max(0, this.grace - dt);
    this.stun = Math.max(0, this.stun - dt);
    const sp = this.o.speed;
    const slow = (this.stun > 0 ? 0.35 : 1) * this._limpFactor(dt);

    if (!this.frozen) {
      this.senseTimer -= dt;
      if (this.senseTimer <= 0) {
        const step = 0.12;
        this.senseTimer = step;
        this.losRaw = dist < 34 && !this.collision.segmentBlocked(this.pos.x, this.pos.z, player.x, player.z);
        this.los = this.losRaw && !ctx.hidden;
        if (this.o.freezeWhenSeen) this.observed = this._isObserved(ctx, dist);
        if (this.grace <= 0 && !this.ignoringPlayer && !this.harmless && !(this.o.aquatic && !ctx.swimming)) this._sense(ctx, dist, step);
        if (!this.harmless && !this.o.aquatic) this._scanPrey(ctx, step); // NPCs, amigos e torretas (prey.js)
      }

      // O Observado: congela completamente enquanto é visto
      const statueFrozen = this.o.freezeWhenSeen && this.observed;
      if (!statueFrozen) {
        if (!this._trait(dt, ctx, dist, sp)) this._think(dt, ctx, dist, sp, slow); // manias da criatura (traits.js)
        if (!this.harmless && !this.o.aquatic) this._swipeNear(dt, ctx); // amigo/NPC colado nela leva um bote (prey.js)
      }
      else if (this.state !== 'chase' && this.alert > 0.2) this.state = 'chase';

      // o jogador dentro de área segura não é perseguido
      if (ctx.safe && this.state === 'chase' && !this.o.hunter) {
        this.state = 'patrol';
        this.goal = null;
        this.alert = 0;
        this._resetMind();
      }

      this.stuckTimer += dt;
      if (this.stuckTimer > 1.2) {
        if (!statueFrozen && this.pos.distanceTo(this.lastPos) < 0.15 && this.wait <= 0 && this.goal && !this.collision.lastHit?.piece && !this.collision.lastHit?.furn) {
          if (this.state === 'patrol') this.goal = null;
          else this._setGoal(this.goal.x, this.goal.z);
        }
        this.lastPos.copy(this.pos);
        this.stuckTimer = 0;
      }

      this.voiceTimer -= dt;
      if (this.voiceTimer <= 0) {
        this.voiceTimer = this.state === 'chase' ? 2.5 + Math.random() * 2 : 5 + Math.random() * 6;
        if (dist < 30 && !this.o.freezeWhenSeen && !this.asleep) this._speak(this.state === 'chase');
      }
      const moveSpeed = this.pos.distanceTo(this.group.position) / Math.max(dt, 1e-4);
      // mancando, a velocidade pulsa a cada passo: a animação segue a média, não o pulso
      this.curSpeed += (moveSpeed - this.curSpeed) * Math.min(1, dt * (this.o.limp ? 1.5 : 8));
      this.walkPhase += moveSpeed * dt * 2.2;
      this._warn(dt, dist, moveSpeed);
      // a estátua arrasta-se (só se ouve, nunca se vê)
      if (this.o.freezeWhenSeen && moveSpeed > 0.5 && dist < 18) {
        this.scrapeTimer -= dt;
        if (this.scrapeTimer <= 0) {
          this.scrapeTimer = 0.35 + Math.random() * 0.25;
          this.audio.scrape(this.emitter);
        }
      }
    }

    this._animate(dt, dist);
    this.audio.setEmitterPosition(this.emitter, this.pos.x, 2.2, this.pos.z);
    const reach = 0.8 * this.o.scale + 0.05;
    let caught = false;
    const canTouch = !this.harmless && !this.cowering && this.ceil < 0.15 && !(this.shedT > 0) && !(this.o.aquatic && !ctx.swimming);
    if (this.strike && !this.ignoringPlayer && !ctx.safe) {
      this.strike = false;
      caught = true; // o braço comprido alcançou (traits.js)
    } else if (canTouch && !this.frozen && !ctx.safe && !this.ignoringPlayer && this.grace <= 0 && !(this.noticeT > 0)) {
      // só pega com o caminho livre: nunca através de uma parede
      if (!ctx.hidden) caught = dist < reach * (this.o.aquatic ? 1.7 : 1) && !this.collision.segmentBlocked(this.pos.x, this.pos.z, player.x, player.z);
      else if (this.sawHide && ctx.hideSpot) caught = Math.hypot(ctx.hideSpot.front.x - this.pos.x, ctx.hideSpot.front.z - this.pos.z) < 0.9;
    }
    if (this.harmless) return { caught: false, dist: Infinity, los: false, chasing: false, alert: 0 };
    return { caught, dist, los: this.los, chasing: this.state === 'chase', alert: this.state === 'chase' ? 1 : this.alert };
  }

  /** Grunhido na voz dela (engine/audio/sfx-bestiary.js) ou no grunhido comum. */
  _speak(angry) {
    if (this.kind === 'clark' && !angry) return this.audio.whistle(this.emitter);
    if (this.disguised) return; // quem fala por ele é game/mimic.js
    if (!this.o.voice || !this.audio.creatureVoice?.(this.emitter, this.o.voice, angry)) this.audio.entityVoice(this.emitter, angry);
  }

  get eyeHeight() {
    const m = this.o.model;
    if (this.creature) return this.creature.eyeY * this.o.scale;
    return (this.rig ? (m === 'moon' ? 2.0 : m === 'clark' ? 1.75 : this.o.freezeWhenSeen ? 1.95 : 2.3) : 2.7) * this.o.scale;
  }

  clearPursuit() {
    this.state = 'patrol';
    this.alert = this.noticeT = this.lostTimer = 0;
    this.lastSeen = this.goal = this.memory = null;
    this._resetMind();
    this.prey = this.provoker = null;
    this.tracking = this.sawHide = this.wasTracking = false;
    this.path = [];
    this.pathIdx = 0;
    this.wait = .8;
  }

  dispose() {
    this.scene.remove(this.group);
    this.disposables.forEach((d) => d.dispose());
    this.rig?.dispose();
    this.creature?.dispose();
    if (this.emitter) this.emitter.disconnect();
    this.emitter = null;
  }
}

applyMixins(Stalker, StalkerBody, StalkerNavigation, StalkerSenses, StalkerBrain, StalkerAnimation, StalkerWarnings, StalkerLimp, StalkerPrey, StalkerObstacles, StalkerSearch, StalkerTraits);
