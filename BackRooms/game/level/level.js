// =============================================================================
// game/level/level.js — classe Level: piso, luz, portais, flicker/apagões, update e descarte
// (extraído de game/levelgen.js)
// =============================================================================
import * as THREE from 'three';
import { createSurface, lightPanelTexture, mulberry32, markTexture, signTexture, PANEL_OFFSET, disposeTextures } from '../../engine/textures/index.js';
import { createPickupModel, ITEMS } from '../items.js';
import { LIGHT_POWER, LIGHT_RANGE, SHARED_GEOS, smooth, tmpColor } from './helpers.js';

// ---------------------------------------------------------------------------
// Level
// ---------------------------------------------------------------------------
export class Level {
  constructor(biome, seed, variant) {
    this.biome = biome;
    this.id = biome.id;
    this.seed = seed;
    this.variant = variant;
    this.group = new THREE.Group();
    this.group.name = `level:${biome.id}`;
    this.fixtures = [];
    this.fixtureMeshes = new Map();
    this.portals = [];
    this.falseWalls = [];
    this.pickups = [];
    this.interactables = [];
    this.npcs = [];
    this.entities = [];
    this.updates = [];
    this.disposables = [];
    this.lights = [];
    this.loops = [];
    this.safe = !!biome.safe;
    this.blackout = 0;
    this.lightTimer = 0;
    this.nearestLit = Infinity;
    this.nearestLevel = 0;
    this.uTime = { value: 0 };
    this.floorY = null;
    this.hideSpots = [];
    this.floorNoclips = [];
    this.vertical = []; // escadas e elevadores (game/level/lifts.js)
    this.surfaces = null; // Map célula → tipo de piso especial
    this.failTimer = 12 + Math.random() * 20;
  }

  /** Altura do piso no ponto (piscinas e salas alagadas ficam abaixo de 0). */
  floorAt(x, z) {
    if (!this.floorY) return 0;
    const m = this.maze;
    const cx = Math.floor(x / m.cell);
    const cz = Math.floor(z / m.cell);
    if (cx < 0 || cz < 0 || cx >= m.W || cz >= m.H) return 0;
    return this.floorY[cz * m.W + cx];
  }

  /** Tipo de piso especial num ponto ('balls' = piscina de bolinhas), ou null. */
  surfaceAt(x, z) {
    const s = this.surfaces;
    if (!s) return null;
    const m = this.maze;
    const cx = Math.floor(x / m.cell);
    const cz = Math.floor(z / m.cell);
    if (cx < 0 || cz < 0 || cx >= m.W || cz >= m.H) return null;
    return s.get(cz * m.W + cx) || null;
  }

  /** Luz das luminárias num ponto (0..1), para entidades e para o jogador. */
  lightAt(x, z) {
    const range = this.biome.lights.distance * LIGHT_RANGE;
    let best = 0;
    for (const f of this.fixtures) {
      if (f.cur < 0.3) continue;
      const dx = f.x - x;
      const dz = f.z - z;
      const d2 = dx * dx + dz * dz;
      if (d2 > range * range) continue;
      const v = (1 - Math.sqrt(d2) / range) * f.cur;
      if (v > best) best = v;
    }
    return Math.min(1, best * 1.6);
  }

  // ---- Portais --------------------------------------------------------------
  usePortal(portal, game) {
    if (portal.opening || game.world.busy) return;
    if (portal.lock) {
      const lock = portal.lock;
      if (lock.type === 'key') {
        if (game.inventory.has(lock.item)) {
          game.flags.unlockedHub.add(portal.hubNum);
          portal.lock = null;
          game.audio.doorUnlock(portal.position);
          game.toast(`Você destranca a porta ${portal.hubNum} com a chave.`);
        } else {
          game.audio.deny();
          game.toast(`Trancada. Precisa da ${ITEMS[lock.item].name}.`);
        }
        return;
      }
      if (lock.type === 'code') {
        game.ui.openKeypad(portal.hubNum, (entered) => {
          if (entered === game.flags.codes[portal.hubNum]) {
            game.flags.unlockedHub.add(portal.hubNum);
            game.flags.knownCodes.add(portal.hubNum);
            portal.lock = null;
            game.audio.keypad(true);
            game.audio.doorUnlock(portal.position);
            game.toast(`Código aceito. A porta ${portal.hubNum} destrancou.`);
            return true;
          }
          game.audio.keypad(false);
          return false;
        });
        return;
      }
    }
    portal.opening = true;
    portal.openT = 0;
    if (portal.kind === 'elevator') game.audio.elevatorDing(portal.position);
    game.audio.doorOpen(portal.position, portal.kind === 'door' && (portal.style === 'metal' || portal.style === 'reinforced' || portal.style === 'hospital') ? 'metal' : portal.kind);
    game.quests.onPortalUsed(portal);
  }

  // ---- Luz ------------------------------------------------------------------
  /** Atualiza flicker, apagões e o pool de luzes pontuais. */
  updateFixtures(dt, game, threats) {
    const L = this.biome.lights;
    const player = game.player.pos;
    let changed = false;
    let nearest = Infinity;
    let nearestLevel = 0;
    this.blackout = Math.max(0, this.blackout - dt);

    // luzes que param de funcionar sem motivo (e às vezes voltam)
    this.failTimer -= dt;
    if (this.failTimer <= 0 && L.style !== 'none' && !this.safe) {
      this.failTimer = 14 + Math.random() * 26;
      const near = this.fixtures.filter((f) => f.type !== 'dead' && f.style !== 'none' && (f.x - player.x) ** 2 + (f.z - player.z) ** 2 < 400);
      if (near.length) {
        const f = near[Math.floor(Math.random() * near.length)];
        f.dying = 1.2 + Math.random() * 1.5;
      }
      const dead = this.fixtures.filter((f) => f.type === 'dead' && f.revivable);
      if (dead.length && Math.random() < 0.35) {
        const f = dead[Math.floor(Math.random() * dead.length)];
        f.type = 'flicker';
        f.revivable = false;
        game.audio.fluorescentIgnite();
      }
    }

    for (const f of this.fixtures) {
      f.crackleCooldown -= dt;
      let nearThreat = false;
      let veryNear = false;
      for (const t of threats) {
        const dx = f.x - t.x;
        const dz = f.z - t.z;
        const d2 = dx * dx + dz * dz;
        if (d2 < 49) nearThreat = true;
        if (d2 < 12) veryNear = true;
      }
      if (f.dying > 0) {
        f.dying -= dt;
        f.type = 'flicker';
        if (f.dying <= 0) {
          f.type = 'dead';
          f.revivable = Math.random() < 0.5;
          f.level = 0;
          game.audio.bulbPop({ x: f.x, y: f.y, z: f.z });
        }
      }
      if (f.type === 'flicker' || (nearThreat && f.type === 'normal')) {
        f.timer -= dt;
        if (f.timer <= 0) {
          if (f.burst > 0) {
            f.burst--;
            const wasOff = f.level < 0.5;
            f.level = f.level > 0.5 ? 0.02 + Math.random() * 0.15 : 0.7 + Math.random() * 0.3;
            f.timer = 0.025 + Math.random() * 0.11;
            const dx = f.x - player.x;
            const dz = f.z - player.z;
            if (wasOff && f.level > 0.5 && dx * dx + dz * dz < 324 && f.crackleCooldown <= 0 && f.style !== 'none') {
              game.audio.crackle({ x: f.x, y: f.y, z: f.z }, 0.5 + Math.random() * 0.4);
              f.crackleCooldown = 0.12;
            }
          } else {
            f.level = 1;
            f.burst = 3 + Math.floor(Math.random() * 9);
            f.timer = nearThreat ? 0.1 + Math.random() * 0.6 : 1.2 + Math.random() * 6;
          }
        }
        if (!nearThreat && f.type === 'normal') f.level = 1;
      } else if (f.type === 'normal') f.level = 1;
      let lvl = f.type === 'dead' ? 0 : f.level;
      // entidade muito perto: luzes sensíveis apagam, as outras quase
      if (veryNear && f.type !== 'dead') lvl = f.sensitive ? 0 : Math.min(lvl, 0.25 + Math.random() * 0.2);
      const red = f.sensitive && nearThreat && f.type !== 'dead';
      if (red !== !!f.red) {
        f.red = red;
        f.shown = -1;
      }
      if (f.forceUntil > 0) {
        f.forceUntil -= dt;
        lvl = f.forceLevel;
      }
      if (this.blackout > 0 && !f.own) lvl = Math.min(lvl, 0.015); // bastões e fogo não dependem da rede
      f.cur = lvl;
      if (f.mesh && Math.abs(lvl - f.shown) > 0.01) {
        tmpColor.copy(f.emissive);
        if (f.red) tmpColor.setRGB(f.emissive.r * 1.3, f.emissive.g * 0.18, f.emissive.b * 0.12);
        f.mesh.setColorAt(f.index, tmpColor.multiplyScalar(Math.max(0.025, lvl)));
        f.shown = lvl;
        changed = true;
      }
      if (lvl > 0.3) {
        const dx = f.x - player.x;
        const dz = f.z - player.z;
        const d = Math.sqrt(dx * dx + dz * dz);
        if (d < nearest) {
          nearest = d;
          nearestLevel = lvl;
        }
      }
    }
    if (changed) for (const m of this.fixtureMeshes.values()) if (m.instanceColor) m.instanceColor.needsUpdate = true;
    this.nearestLit = nearest;
    this.nearestLevel = nearestLevel;

    // pool de luzes: reatribui às luminárias mais próximas a cada 0.2 s
    const pool = game.poolLights;
    this.lightTimer -= dt;
    if (this.lightTimer <= 0) {
      this.lightTimer = 0.2;
      const n = pool.length;
      const best = [];
      for (const f of this.fixtures) {
        if (f.type === 'dead') continue;
        const d = (f.x - player.x) ** 2 + (f.z - player.z) ** 2;
        if (best.length < n) {
          best.push({ f, d });
          if (best.length === n) best.sort((a, b) => a.d - b.d);
        } else if (d < best[n - 1].d) {
          best[n - 1] = { f, d };
          best.sort((a, b) => a.d - b.d);
        }
      }
      const chosen = new Set(best.map((b) => b.f));
      const free = [];
      for (const l of pool) {
        if (l.userData.fixture && chosen.has(l.userData.fixture)) chosen.delete(l.userData.fixture);
        else free.push(l);
      }
      for (const f of chosen) {
        const l = free.pop();
        if (!l) break;
        l.userData.fixture = f;
        l.position.set(f.x, f.ly, f.z);
        l.color.copy(f.color);
      }
      for (const l of free) l.userData.fixture = null;
    }
    for (const l of pool) {
      const f = l.userData.fixture;
      l.intensity = f ? L.intensity * LIGHT_POWER * (f.intensityMul || 1) * f.cur : 0;
      if (f) {
        if (f.red) l.color.setRGB(f.color.r, f.color.g * 0.15, f.color.b * 0.1);
        else l.color.copy(f.color);
      }
    }
  }

  /** Luz solta (bastão de luz, cogumelo, marcador): usa o conjunto de luzes do nível. life = s. */
  addGlow(x, z, { y = 0.3, color = 0x9dffb0, mul = 0.6, life = Infinity } = {}) {
    const f = { x, z, y, ly: y, style: 'none', type: 'normal', level: 1, cur: 1, shown: 1, timer: 0, burst: 0, crackleCooldown: 0, forceUntil: 0, forceLevel: 0, color: new THREE.Color(color), emissive: new THREE.Color(0, 0, 0), intensityMul: mul, sensitive: false, dying: 0, own: true };
    this.fixtures.push(f);
    if (life < Infinity) {
      let left = life;
      this.updates.push((dt) => {
        if (left <= 0) return;
        left -= dt;
        f.intensityMul = mul * Math.min(1, left / 6);
        if (left <= 0) this.fixtures.splice(this.fixtures.indexOf(f), 1);
      });
    }
    return f;
  }

  /** Força uma sequência de luminárias a apagar em cadeia (evento). */
  chainFlicker(origin, dir) {
    const list = this.fixtures
      .filter((f) => f.type !== 'dead')
      .map((f) => ({ f, d: Math.hypot(f.x - origin.x, f.z - origin.z) }))
      .filter((o) => o.d < 22)
      .sort((a, b) => (dir > 0 ? a.d - b.d : b.d - a.d))
      .slice(0, 10);
    list.forEach((o, i) => {
      setTimeout(() => {
        o.f.forceUntil = 0.5 + Math.random() * 0.4;
        o.f.forceLevel = 0.02;
      }, i * 140);
    });
  }

  /** Distância à anomalia mais próxima (paredes instáveis e portas de noclip). */
  nearestAnomaly(pos) {
    let best = Infinity;
    for (const w of this.falseWalls) best = Math.min(best, Math.hypot(w.center.x - pos.x, w.center.z - pos.z));
    for (const p of this.portals) if (p.noclip) best = Math.min(best, Math.hypot(p.position.x - pos.x, p.position.z - pos.z));
    return best;
  }

  /** Atualização por frame (só quando jogando). */
  update(dt, game) {
    this.uTime.value += dt;
    if (this.voidMat) this.voidMat.uniforms.uTime.value = this.uTime.value;
    if (this.windowMat) this.windowMat.uniforms.uTime.value = this.uTime.value;
    for (const fn of this.updates) fn(dt, game, this);

    // portais abrindo → transição
    for (const p of this.portals) {
      if (!p.opening) continue;
      p.openT += dt;
      p.model?.update(Math.min(1, p.openT / 0.7));
      if (p.openT > 0.75 && !p.fired) {
        p.fired = true;
        game.world.transition(p.target, { via: p, effect: p.noclip ? 'noclip' : 'door' });
      }
    }
    // paredes instáveis: zumbido por proximidade e "encostar" por 1.5 s
    const pp = game.player.pos;
    for (const w of this.falseWalls) {
      const d = this.collision.distToBox(pp.x, pp.z, w.boxIndex);
      w.loop?.set(smooth(7, 0.5, d));
      if (d < game.player.radius + 0.06 && game.state === 'playing') {
        w.touch += dt;
        game.postfx.uniforms.uGlitch.value = Math.max(game.postfx.uniforms.uGlitch.value, w.touch * 0.35);
        if (w.touch > 1.5 && !game.world.busy) {
          w.touch = 0;
          game.world.transition('random', { via: w, effect: 'noclip' });
        }
      } else w.touch = Math.max(0, w.touch - dt * 2);
    }
    // pontos de noclip no chão: o piso cede e você cai para outro lugar
    if (game.state === 'playing' && !game.world.busy && !game.player.hidden) {
      for (const n of this.floorNoclips) {
        if (Math.hypot(n.x - pp.x, n.z - pp.z) < n.r) {
          game.player.startFall();
          break;
        }
      }
    }
    // brilho dos coletáveis
    for (const p of this.pickups) {
      if (!p.alive) continue;
      p.glow.material.opacity = 0.35 + Math.sin(this.uTime.value * 3 + p.phase) * 0.25;
    }
    for (const n of this.npcs) n.update(dt, game, this);
  }

  /** Descarrega tudo da GPU / áudio. */
  dispose(game) {
    game.jerry?.despawn(this);
    for (const e of this.entities) e.dispose();
    for (const n of this.npcs) n.dispose?.();
    for (const l of this.loops) l?.stop();
    for (const p of this.portals) p.emitter?.disconnect();
    game.scene.remove(this.group);
    this.group.traverse((o) => {
      if (o.geometry && !SHARED_GEOS.has(o.geometry) && !o.geometry.userData.keep) o.geometry.dispose();
    });
    for (const d of this.disposables) {
      if (!d) continue;
      if (d.isTexture || d.isMaterial || d.isBufferGeometry) d.dispose();
      else if (typeof d === 'object') disposeTextures(d);
    }
    this.M?._dispose();
    for (const l of game.poolLights) l.userData.fixture = null;
  }
}
