// =============================================================================
// game/npc/npc.js — classe NPC: movimento, animação, controle externo (facções)
// (extraído de game/npc.js)
// =============================================================================
import * as THREE from 'three';
import { NAMES, GREETINGS, BIOME_TIPS } from '../lore.js';
import { ITEMS, describeItems } from '../items.js';
import { worldToCell, cellCenter } from '../../engine/maze.js';
import { BIOMES } from '../biomes.js';
import { cardinal } from './data.js';
import { buildModel } from './model.js';
import { pickOffers } from './trade.js';
import { applyMixins } from './../../engine/mixin.js';
import { NPCDialogue } from './dialogue.js';
import { FACTIONS } from '../factions/data.js';
import { updateFear, clearFear } from './fear.js';
import { floorSitPose } from '../cutscene/cast.js';
import { navTo, pace } from './walk.js';
import { express, tickDialogue } from './express.js';
import { bodyLayer, turning } from './body-layer.js';
import { warn } from './chat.js';

const _look = new THREE.Vector3();

// ---------------------------------------------------------------------------
// NPC
// ---------------------------------------------------------------------------
export class NPC {
  constructor(kind, opts, game) {
    const rng = opts.rng || Math.random;
    this.kind = kind;
    this.game = game;
    this.faction = opts.faction || (kind === 'trader' ? 'bntg' : kind === 'guard' ? 'meg' : 'independentes');
    const pool = NAMES[kind === 'missing' ? 'survivor' : kind] || NAMES.survivor;
    this.name = opts.name || (kind === 'captain' ? 'Capitão Clark' : pool[Math.floor(rng() * pool.length)]);
    if (kind === 'captain') this.faction = 'none';
    this.quest = opts.quest || null;
    this.wander = !!opts.wander;
    this.sitting = !!opts.sitting;
    this.model = buildModel(kind, rng, this.sitting, this.faction, opts.avatar || null);
    this.hp = 100;
    this.dead = false;
    this.controller = null; // (dt, game, level, distPlayer) → {moving} — IA de facção (game/factions/behavior.js)
    this.group = this.model.group;
    this.pos = new THREE.Vector3();
    this.yaw = 0;
    this.t = rng() * 10;
    this.helped = false;
    this.following = false;
    this.leaving = 0;
    this.path = [];
    this.wait = 2;
    this.greeting = (GREETINGS[kind === 'captain' ? 'survivor' : kind === 'missing' ? 'survivor' : kind] || GREETINGS.survivor)[Math.floor(rng() * 3)];
    this.offers = kind === 'trader' ? pickOffers(rng) : [];
    this.request = kind === 'survivor' ? (rng() < 0.55 ? 'water' : 'escort') : null;
    const self = this;
    this.interactable = {
      get position() {
        return self._ipos.set(self.pos.x, self.sitting ? 0.9 : 1.5, self.pos.z);
      },
      radius: 2.3,
      facing: 0.4,
      label: () => (self.member ? `Falar com ${self.name} (${FACTIONS[self.faction]?.name || ''}${self.shop ? ', negocia' : ''})` : `Falar com ${self.name}${self.kind === 'trader' ? ' (comerciante)' : self.kind === 'guard' ? ' (guarda M.E.G.)' : self.kind === 'captain' ? ' (o pirata perdido)' : ''}`),
      action: (g) => g.ui.openDialogue(self),
      enabled: () => !self.leaving && !self.dead && !self.fear?.hidden,
    };
    this._ipos = new THREE.Vector3();
  }

  place(x, z, yaw) {
    this.pos.set(x, 0, z);
    this.yaw = yaw;
    this.group.position.copy(this.pos);
    this.group.rotation.y = yaw;
  }

  update(dt, game, level) {
    this.t += dt;
    const m = this.model;
    const p = game.player.pos;
    const dx = p.x - this.pos.x;
    const dz = p.z - this.pos.z;
    const dist = Math.hypot(dx, dz);
    let moving = false;

    if (this.leaving > 0) {
      this.leaving -= dt;
      this.group.traverse((o) => {
        if (o.material && o.material.transparent !== true) {
          o.material.transparent = true;
        }
        if (o.material) o.material.opacity = Math.max(0, this.leaving / 1.5);
      });
      if (this.leaving <= 0) this.group.visible = false;
      return;
    }

    // medo das entidades (fugir / esconder-se / lutar) vem antes de tudo
    if (this.dead) clearFear(this, false);
    const F = FACTIONS[this.faction];
    const fr = !this.possessed && !this.dead && !this.faceless && this.kind !== 'captain' && !F?.worshipEntities && !game.creative?.freezeAI ? updateFear(this, game, level, dt, this._fearOpts(F)) : null;
    if (fr?.hidden) return;
    if (fr) this.sitting = false;
    const ctl = this.possessed ? { moving: this.possessedMoving } : fr || (this.controller && !this.following ? this.controller(dt, game, level, dist) : null);
    if (ctl) moving = ctl.moving;
    else if (this.following) {
      if (dist > 2.2) {
        moving = navTo(this, p.x, p.z, Math.min(4.2, 1.5 + (dist - 2.2) * 0.8), dt, level);
      }
      if (dist > 30) {
        // ficou para trás demais: reaparece logo atrás do jogador
        this.pos.set(p.x - Math.sin(game.player.yaw) * -1.5, 0, p.z - Math.cos(game.player.yaw) * -1.5);
      }
    } else if (this.wander && dist > 4) {
      if (this.wait > 0) this.wait -= dt;
      else if (!this.goal) {
        const { maze } = level;
        const c = worldToCell(maze, this.pos.x, this.pos.z);
        const tx = Math.max(0, Math.min(maze.W - 1, c.x + Math.round((Math.random() - 0.5) * 7)));
        const ty = Math.max(0, Math.min(maze.H - 1, c.y + Math.round((Math.random() - 0.5) * 7)));
        if (maze.solid[ty * maze.W + tx]) this.wait = 0.3;
        else this.goal = { ...cellCenter(maze, tx, ty), t: 14 };
      } else {
        moving = navTo(this, this.goal.x, this.goal.z, 1.2, dt, level);
        this.goal.t -= dt;
        if (this.goal.t <= 0 || this.nav.stuck > 3 || Math.hypot(this.goal.x - this.pos.x, this.goal.z - this.pos.z) < 0.4) {
          this.goal = null;
          this.wait = 2 + Math.random() * 5;
        }
      }
    }
    this.walking = moving;

    // olhar para o jogador quando perto
    let look = m.rig ? 0 : m.head.rotation.y;
    // conversando com alguém (chat.js): olha para essa pessoa, a não ser que você chegue bem perto
    const talkTo = this.focus && dist > 1.9 ? this.focus : null;
    const threat = this.fear?.mode ? this.fear.threat : null;
    if (!this.possessed && !threat && (dist < 5 || talkTo) && !moving) {
      const target = talkTo ? Math.atan2(talkTo.x - this.pos.x, talkTo.z - this.pos.z) : Math.atan2(dx, dz);
      let diff = Math.atan2(Math.sin(target - this.yaw), Math.cos(target - this.yaw));
      if (!this.sitting) this.yaw += diff * Math.min(1, dt * 2.5);
      diff = Math.atan2(Math.sin(target - this.yaw), Math.cos(target - this.yaw));
      look += (Math.max(-1, Math.min(1, diff)) - look) * Math.min(1, dt * 4);
    } else look *= 1 - Math.min(1, dt * 2);
    this.possessedStrike = Math.max(0, (this.possessedStrike || 0) - dt);
    const strike = Math.sin(Math.PI * this.possessedStrike / .29);

    // animação (modelo glTF: mixer + ajustes por cima)
    if (m.rig) {
      const r = m.rig;
      const speaking = game.ui.speaking?.name === this.name && game.ui.subT > 0;
      if (this.sneaking) r.play(moving ? 'crouchWalk' : 'crouch', { fade: 0.25, timeScale: moving ? THREE.MathUtils.clamp((this.moveSpeed || 1.2) / r.gait('walk'), 0.5, 1.6) : 1 });
      else if (moving) {
        const sp = this.moveSpeed || 1.2;
        const run = sp > 2.6 && r.has('run');
        r.play(run ? 'run' : 'walk', { timeScale: THREE.MathUtils.clamp(sp / r.gait(run ? 'run' : 'walk'), 0.6, 1.6) });
      } else if (!this.sitting && turning(this)) r.play('walk', { timeScale: 0.7, fade: 0.2 }); // vira dando passinhos
      else r.play(this.sitting && r.has('sad') ? 'sad' : speaking && r.has('talk') ? 'talk' : 'idle');
      if (!moving && !speaking && (this.kind === 'survivor' || this.kind === 'missing') && !this.sitting) r.overlay('sad', 0.45);
      else if (r.has('sad') && r.currentName !== 'sad') r.overlay('sad', 0);
      r.update(dt);
      if (strike) r.keep(r.bone('RightArm'))?.rotateX(-strike * 1.16);
      if (this.sitting) this._poseSitting(r);
      else r.root.position.y = 0;
      this.group.position.copy(this.pos);
      this.group.rotation.y = this.yaw;
      if (!this.sitting && dist < 16) bodyLayer(this, r, dt, { moving, fear: threat ? 0.8 : 0, tired: this.hp < 50 ? 0.8 : 0 });
      if (!this.possessed) {
        const at = threat ? _look.set(threat.pos.x, 1.6, threat.pos.z) : talkTo ? _look.set(talkTo.x, 1.5, talkTo.z) : dist < 5 ? _look.set(p.x, game.camera.position.y, p.z) : null;
        const low = this.kind === 'survivor' || this.kind === 'missing';
        const angry = ['fight', 'chasePlayer'].includes(this.ai?.mode);
        express(this, r, game, dt, { look: at, amount: moving ? 0.6 : 0.9, fear: threat ? 0.9 : low ? 0.25 : 0, sad: low && !threat ? 0.4 : 0, anger: angry ? 0.9 : 0, smile: talkTo && !low ? 0.3 : 0, ...this.faceMood });
      }
      return;
    }
    m.head.rotation.y = look;
    const breath = Math.sin(this.t * 1.8) * 0.012;
    m.torso.scale.y = 1 + breath;
    if (moving) {
      const s = Math.sin(this.t * 8) * 0.5;
      m.legL.rotation.x = s;
      m.legR.rotation.x = -s;
      m.armL.rotation.x = -s * 0.6;
      m.armR.rotation.x = s * 0.6;
    } else if (!this.sitting) {
      m.legL.rotation.x *= 0.9;
      m.legR.rotation.x *= 0.9;
      m.armL.rotation.x = Math.sin(this.t * 0.9) * 0.04;
      m.armR.rotation.x = -Math.sin(this.t * 0.9) * 0.04;
    }
    if (this.kind === 'missing' || this.kind === 'survivor') m.torso.rotation.z = Math.sin(this.t * 7) * 0.008; // tremendo
    m.armR.rotation.x -= strike * .92;
    this.group.position.copy(this.pos);
    this.group.rotation.y = this.yaw;
  }

  /**
   * Sentado no chão, pernas para a frente (sobrescreve o mixer). Os ossos são "apontados"
   * no espaço do mundo, então serve para qualquer esqueleto (Mixamo, Biped do Rocketbox).
   */
  _poseSitting(r) {
    floorSitPose(r);
  }

  /** Conversando com você (o resto do mundo está parado): core/loop.js, estado 'ui'. */
  tickDialogue(dt) {
    if (this.model.rig && !this.dead && !this.recruited) tickDialogue(this, this.model.rig, this.game, dt);
  }

  _afterDialoguePose(r) {
    if (this.sitting) this._poseSitting(r);
  }

  _move(tx, tz, speed, dt, level) {
    const dx = tx - this.pos.x;
    const dz = tz - this.pos.z;
    const d = Math.hypot(dx, dz);
    if (d < 0.05) return false;
    speed = pace(this, speed, dt);
    this.moveSpeed = speed;
    const step = Math.min(d, speed * dt);
    const p = { x: this.pos.x + (dx / d) * step, z: this.pos.z + (dz / d) * step };
    level.collision.resolveCircle(p, 0.28);
    this.pos.x = p.x;
    this.pos.z = p.z;
    const target = Math.atan2(dx, dz);
    this.yaw += Math.atan2(Math.sin(target - this.yaw), Math.cos(target - this.yaw)) * Math.min(1, dt * 6);
    return true;
  }

  /** Coragem/armas para o medo (fear.js). */
  _fearOpts(F) {
    const armed = !!F?.armed || this.kind === 'guard';
    const brave = this.kind === 'guard' ? 0.65 : this.kind === 'trader' ? 0.1 : this.kind === 'missing' ? 0.03 : armed ? 0.5 : this.member ? 0.25 : 0.12;
    return { armed, brave, speed: 3.7, onPanic: (a, mode, e) => warn(this.game, this.game.world.current, this, e, mode) };
  }

  /** Começa a ir embora (desvanece). */
  leave() {
    this.leaving = 1.5;
    this.following = false;
  }

  dispose() {
    this.model.mats.forEach((m) => m.dispose());
    this.model.rig?.dispose();
  }

}

export function createNPC(kind, opts, game) {
  return new NPC(kind, opts, game);
}

export { ITEMS };

applyMixins(NPC, NPCDialogue);
