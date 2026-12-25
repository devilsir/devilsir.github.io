// =============================================================================
// game/gear/throw.js — Arremessáveis e corda.
//   Sinalizador: voa em arco, cai e queima vermelho por 40 s; chia (barulho a
//                cada 1,5 s) → entidades vão investigar: distração.
//   Molotov: precisa de chama (isqueiro/fósforo); ao bater no chão/parede vira
//            uma poça de fogo por 7 s que queima entidades (28/s) e as atordoa.
//   Distração (Z): joga uma pedra, sucata ou madeira da mochila. O baque atrai
//            quem estiver por perto; a peça fica no chão e dá para pegar de volta.
//            Repetir no mesmo canto funciona cada vez menos (engine/entity/search.js).
//   Corda: nos buracos "andar de baixo" aparece "Descer pela corda" (E) — desce
//          sem dano e gasta a corda (ela fica amarrada lá).
// Mixin: métodos copiados para o protótipo de GearSystem (ver gear.js).
// =============================================================================
import * as THREE from 'three';
import { gearModel } from './models.js';
import { createFire } from './fire.js';
import { createPickupModel } from '../items.js';
import { placeBearTrap } from '../traps.js';

const LURES = { stone: 15, scrap: 18, wood: 12 }; // raio do barulho (m)

const GRAV = 9.8;
const _fwd = new THREE.Vector3();

export class GearThrow {
  /** Bastão de luz: fica no chão, um pouco à frente. */
  dropGlow() {
    const g = this.game;
    const level = g.world.current;
    if (!level || g.player.hidden) return false;
    this.camera.getWorldDirection(_fwd).setY(0).normalize();
    const p = { x: g.player.pos.x + _fwd.x * 0.6, z: g.player.pos.z + _fwd.z * 0.6 };
    level.collision.resolveCircle(p, 0.12, { player: true });
    const m = createPickupModel('glowstick');
    m.position.set(p.x, Math.max(-0.05, level.floorAt(p.x, p.z)) + 0.02, p.z);
    m.rotation.y = Math.random() * 6;
    level.group.add(m);
    level.addGlow(p.x, p.z, { y: 0.35, color: 0x8dff9e, mul: 0.75, life: 120 });
    setTimeout(() => m.parent?.remove(m), 120000);
    g.audio.woodSnap?.(p, 0.25);
    g.audio.uiClick?.();
    return true;
  }

  /** Arma a armadilha de urso no chão, à frente. */
  setBearTrap() {
    const g = this.game;
    const level = g.world.current;
    if (!level || g.player.hidden || level.safe) return g.toast('Aqui não.', 2), false;
    this.camera.getWorldDirection(_fwd).setY(0).normalize();
    const x = g.player.pos.x + _fwd.x * 1.1;
    const z = g.player.pos.z + _fwd.z * 1.1;
    if (level.collision.overlaps(x, z, 0.3) || level.floorAt(x, z) < -0.05) return g.toast('Não há espaço para armar.', 2), false;
    placeBearTrap(level, g, x, z);
    g.audio.trapSnap({ x, y: 0, z });
    g.toast('Armada. Não esqueça onde ela está.', 3);
    return true;
  }

  /** Z: joga alguma coisa para fazer barulho longe de você. */
  throwLure() {
    const g = this.game;
    if (g.player.hidden || g.player.holeFall || this.lureCool > g.time()) return;
    const id = Object.keys(LURES).find((k) => g.inventory.has(k));
    if (!id) {
      g.audio.deny();
      return g.toast('Nada para jogar. Pedra, sucata ou madeira servem para distrair.', 2.5);
    }
    this.lureCool = g.time() + 0.7;
    if (this.throwItem(id)) g.inventory.remove(id);
  }

  /** Teclas 5/6 (ou Usar na mochila). Retorna true se o item foi gasto. */
  throwItem(id) {
    const g = this.game;
    const level = g.world.current;
    if (!level || g.player.hidden) return false;
    if (id === 'molotov' && !this.ignite('o pavio')) return false;
    const cam = this.camera;
    cam.getWorldDirection(_fwd);
    const model = LURES[id] ? createPickupModel(id) : gearModel(id);
    model.traverse((o) => o.isMesh && (o.castShadow = true));
    const start = cam.position.clone().addScaledVector(_fwd, 0.4);
    start.y -= 0.15;
    model.position.copy(start);
    level.group.add(model);
    const vel = _fwd.clone().multiplyScalar(id === 'molotov' ? 9 : 10);
    vel.y += 3;
    const pr = {
      id,
      model,
      vel,
      spin: new THREE.Vector3(Math.random() * 8 - 4, Math.random() * 4, 8 + Math.random() * 6),
      level,
      landed: false,
      dispose: () => model.parent?.remove(model),
    };
    if (id === 'flare' || id === 'molotov') {
      pr.fire = createFire(g, id === 'flare' ? { size: 0.35, color: new THREE.Color(4, 0.5, 0.25), lightColor: 0xff2a1a, intensity: 3.2, distance: 10 } : { size: 0.22, intensity: 1.2, distance: 4 });
      pr.fire.group.position.y = id === 'flare' ? 0.2 : 0.24;
      model.add(pr.fire.group);
    }
    this.projectiles.push(pr);
    g.audio.playSample?.('deep_whoosh', { gain: 0.3, rate: 1.5, duration: 0.5 });
    if (id === 'flare') g.audio.playSample?.('flame_ignite', { gain: 0.5, rate: 1.2 });
    return true;
  }

  _updateThrown(dt, level) {
    const g = this.game;
    for (const pr of this.projectiles) {
      if (pr.level !== level) continue;
      const m = pr.model;
      if (!pr.landed) {
        const ox = m.position.x;
        const oz = m.position.z;
        pr.vel.y -= GRAV * dt;
        m.position.addScaledVector(pr.vel, dt);
        m.rotation.x += pr.spin.x * dt;
        m.rotation.z += pr.spin.z * dt;
        const hitWall = level.collision.segmentBlocked(ox, oz, m.position.x, m.position.z);
        if (hitWall) {
          m.position.x = ox;
          m.position.z = oz;
          pr.vel.x *= -0.25;
          pr.vel.z *= -0.25;
        }
        const top = level.maze.height - 0.12;
        if (m.position.y > top) {
          m.position.y = top; // bate no teto
          pr.vel.y = -Math.abs(pr.vel.y) * 0.3;
        }
        const floor = (level.floorAt?.(m.position.x, m.position.z) ?? 0) + 0.03;
        if (m.position.y <= floor || (hitWall && pr.id === 'molotov')) {
          m.position.y = Math.max(floor, m.position.y);
          this._land(pr, level);
        }
      }
      pr.fire?.update(dt, pr.burn > 0 || !pr.landed ? 1 : 0);
      if (pr.landed) {
        pr.burn -= dt;
        if (pr.id === 'flare') {
          pr.noiseT = (pr.noiseT ?? 0) - dt;
          if (pr.noiseT <= 0 && pr.burn > 0) {
            pr.noiseT = 1.5;
            g.makeNoise(m.position.x, m.position.z, 16);
          }
          pr.hiss?.set(pr.burn > 0 ? 0.25 : 0, 0.3);
        }
        if (pr.id === 'molotov' && pr.burn > 0) this._burnEntities(m.position, 2.2, 28 * dt, level);
        if (pr.burn <= 0 && !pr.out) {
          pr.out = true;
          pr.hiss?.stop(0.8);
          pr.loop?.stop(1);
          if (pr.id === 'molotov') pr.dead = true;
        }
      }
      if (pr.dead || (pr.out && pr.burn < -60)) {
        pr.fire?.dispose();
        pr.dispose();
        pr.removed = true;
      }
    }
    if (this.projectiles.some((p) => p.removed)) this.projectiles = this.projectiles.filter((p) => !p.removed);
  }

  _land(pr, level) {
    const g = this.game;
    const m = pr.model;
    if (LURES[pr.id]) {
      g.audio.playSample?.('land', { pos: m.position, gain: 0.7, rate: pr.id === 'wood' ? 1.1 : 1.5 });
      if (pr.id === 'scrap') g.audio.clink?.(m.position);
      if (!pr.bounced) {
        // o primeiro baque é o que se ouve; quica uma vez e para
        pr.bounced = true;
        g.makeNoise(m.position.x, m.position.z, LURES[pr.id]);
        pr.vel.set(pr.vel.x * 0.35, 1.6, pr.vel.z * 0.35);
        m.position.y += 0.02;
        return;
      }
      pr.landed = pr.removed = true;
      pr.dispose();
      const at = m.position.clone();
      at.y = (level.floorAt?.(at.x, at.z) ?? 0) + 0.01;
      level.addPickup?.(pr.id, at, { thrown: true }); // volta a ser um item no chão
      return;
    }
    pr.landed = true;
    pr.vel.set(0, 0, 0);
    if (pr.id === 'flare') {
      pr.burn = 40;
      m.rotation.set(0, m.rotation.y, Math.PI / 2);
      m.position.y = (level.floorAt?.(m.position.x, m.position.z) ?? 0) + 0.02;
      pr.fire.group.position.set(0, 0.2, 0);
      pr.hiss = g.audio.sampleLoop?.('flame_loop', { pos: m.position, gain: 0.35, rate: 1.8 }) || null;
      g.audio.playSample?.('land', { pos: m.position, gain: 0.3, rate: 1.6 });
      return;
    }
    // molotov: estilhaça e vira uma poça de fogo
    pr.burn = 7;
    g.audio.playSample?.('glass_break', { pos: m.position, gain: 0.9 }) || g.audio.breakPiece?.(m.position);
    g.audio.playSample?.('flame_ignite', { pos: m.position, gain: 1 });
    pr.loop = g.audio.sampleLoop?.('flame_loop', { pos: m.position, gain: 0.7 }) || null;
    pr.loop?.set(1, 0.2);
    g.makeNoise(m.position.x, m.position.z, 12);
    m.children.filter((c) => c !== pr.fire.group).forEach((c) => (c.visible = false));
    m.rotation.set(0, 0, 0);
    pr.fire.dispose();
    pr.fire = createFire(g, { size: 1.6, intensity: 4, distance: 9 });
    m.add(pr.fire.group);
  }

  /** Queima entidades num raio (molotov, fogueira). */
  _burnEntities(pos, r, dmg, level, source) {
    for (const e of level.entities) {
      if (!e.active || e.frozen) continue;
      if (Math.hypot(e.pos.x - pos.x, e.pos.z - pos.z) > r) continue;
      e.damage(dmg, source ? null : { x: pos.x, z: pos.z }, source);
      e.stun = Math.max(e.stun, 0.3);
    }
  }

  // ---------------------------------------------------------------------------
  // Corda nos buracos
  // ---------------------------------------------------------------------------
  _ropeHoles(level) {
    const g = this.game;
    if (level.ropeHoles) return; // níveis podem ser recarregados do cache
    level.ropeHoles = true;
    for (const h of level.holes || []) {
      if (h.type !== 'floor') continue;
      const pos = new THREE.Vector3(h.cx, 0.6, h.cz);
      level.interactables.push({
        position: pos,
        radius: Math.max(2.2, Math.hypot(h.maxX - h.minX, h.maxZ - h.minZ) / 2 + 1),
        facing: 0.3,
        label: () => `Descer pela corda (${h.k > 1 ? `${h.k} andares` : '1 andar'} abaixo)`,
        enabled: () => g.inventory.has('rope') && !g.player.holeFall,
        action: (g2) => this._ropeDown(h, level, g2),
      });
    }
  }

  _ropeDown(h, level, g) {
    if (g.world.busy) return;
    g.inventory.remove('rope');
    g.audio.playSample?.('body_fall', { gain: 0.25, rate: 1.4 });
    const sf = level.section?.sf || 0;
    g.world.changeFloor(sf - h.k, {
      type: 'hole',
      effect: 'fall',
      at: { x: h.cx, z: h.cz, land: true },
      onArrive: () => g.toast('Você desce pela corda, mão depois de mão. A corda fica lá em cima.', 3),
    });
  }
}
