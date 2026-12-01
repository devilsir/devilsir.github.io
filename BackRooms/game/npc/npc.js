// =============================================================================
// game/npc/npc.js — classe NPC: movimento, animação, controle externo (facções)
// (extraído de game/npc.js)
// =============================================================================
import * as THREE from 'three';
import { NAMES, GREETINGS, BIOME_TIPS } from '../lore.js';
import { ITEMS, describeItems } from '../items.js';
import { worldToCell, cellCenter, findPath } from '../../engine/maze.js';
import { BIOMES } from '../biomes.js';
import { cardinal } from './data.js';
import { buildModel } from './model.js';
import { pickOffers } from './trade.js';
import { applyMixins } from './../../engine/mixin.js';
import { NPCDialogue } from './dialogue.js';
import { FACTIONS } from '../factions/data.js';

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
    this.model = buildModel(kind, rng, this.sitting, this.faction);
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
    this.greeting = (GREETINGS[kind === 'missing' ? 'survivor' : kind] || GREETINGS.survivor)[Math.floor(rng() * 3)];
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
      enabled: () => !self.leaving && !self.dead,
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

    const ctl = this.controller && !this.following ? this.controller(dt, game, level, dist) : null;
    if (ctl) moving = ctl.moving;
    else if (this.following) {
      if (dist > 2.2) {
        let tx = p.x;
        let tz = p.z;
        if (level.collision.segmentBlocked(this.pos.x, this.pos.z, p.x, p.z)) {
          const a = worldToCell(level.maze, this.pos.x, this.pos.z);
          const b = worldToCell(level.maze, p.x, p.z);
          const path = findPath(level.maze, a.x, a.y, b.x, b.y);
          if (path.length) {
            const c = cellCenter(level.maze, path[0].x, path[0].y);
            tx = c.x;
            tz = c.z;
          }
        }
        moving = this._move(tx, tz, Math.min(4.2, 1.5 + dist * 0.6), dt, level);
      }
      if (dist > 30) {
        // ficou para trás demais: reaparece logo atrás do jogador
        this.pos.set(p.x - Math.sin(game.player.yaw) * -1.5, 0, p.z - Math.cos(game.player.yaw) * -1.5);
      }
    } else if (this.wander && dist > 4) {
      if (this.wait > 0) this.wait -= dt;
      else if (!this.path.length) {
        const c = worldToCell(level.maze, this.pos.x, this.pos.z);
        const tx = Math.max(0, Math.min(level.maze.W - 1, c.x + Math.round((Math.random() - 0.5) * 8)));
        const ty = Math.max(0, Math.min(level.maze.H - 1, c.y + Math.round((Math.random() - 0.5) * 8)));
        this.path = findPath(level.maze, c.x, c.y, tx, ty).slice(0, 8);
        if (!this.path.length) this.wait = 2;
      } else {
        const c = cellCenter(level.maze, this.path[0].x, this.path[0].y);
        moving = this._move(c.x, c.z, 1.2, dt, level);
        if (Math.hypot(c.x - this.pos.x, c.z - this.pos.z) < 0.3) {
          this.path.shift();
          if (!this.path.length) this.wait = 2 + Math.random() * 4;
        }
      }
    }

    // olhar para o jogador quando perto
    let look = m.rig ? m.lookYaw : m.head.rotation.y;
    if (dist < 5 && !moving) {
      const target = Math.atan2(dx, dz);
      let diff = Math.atan2(Math.sin(target - this.yaw), Math.cos(target - this.yaw));
      if (!this.sitting) this.yaw += diff * Math.min(1, dt * 2.5);
      diff = Math.atan2(Math.sin(target - this.yaw), Math.cos(target - this.yaw));
      look += (Math.max(-1, Math.min(1, diff)) - look) * Math.min(1, dt * 4);
    } else look *= 1 - Math.min(1, dt * 2);

    // animação (modelo glTF: mixer + ajustes por cima)
    if (m.rig) {
      m.lookYaw = look;
      const r = m.rig;
      if (moving) {
        const sp = this.moveSpeed || 1.2;
        const run = sp > 2.6 && r.has('run');
        r.play(run ? 'run' : 'walk', { timeScale: THREE.MathUtils.clamp(sp / (run ? 3.6 : 1.35), 0.6, 1.6) });
      } else r.play(this.sitting && r.has('sad') ? 'sad' : 'idle');
      if (!moving && (this.kind === 'survivor' || this.kind === 'missing') && !this.sitting) r.overlay('sad', 0.45);
      else if (r.has('sad') && r.currentName !== 'sad') r.overlay('sad', 0);
      r.update(dt);
      m.head.rotateY(look * 0.8);
      if (this.sitting) this._poseSitting(r);
      this.group.position.copy(this.pos);
      this.group.rotation.y = this.yaw;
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
    this.group.position.copy(this.pos);
    this.group.rotation.y = this.yaw;
  }

  /** Sentado no chão, pernas para a frente (sobrescreve o mixer). */
  _poseSitting(r) {
    const hips = r.bone('Hips');
    if (hips) {
      hips.userData.y0 ??= hips.position.y;
      hips.position.y = hips.userData.y0 * 0.32;
    }
    for (const side of ['Left', 'Right']) {
      r.bone(`${side}UpLeg`)?.rotation.set(-Math.PI / 2 + 0.1, 0, side === 'Left' ? 0.12 : -0.12);
      r.bone(`${side}Leg`)?.rotation.set(0.15, 0, 0);
    }
    r.bone('Spine')?.rotateX(0.25);
  }

  _move(tx, tz, speed, dt, level) {
    const dx = tx - this.pos.x;
    const dz = tz - this.pos.z;
    const d = Math.hypot(dx, dz);
    if (d < 0.05) return false;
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
