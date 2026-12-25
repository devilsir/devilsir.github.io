// =============================================================================
// game/gear/gear.js — GearSystem (game.gear): o que você leva na mão.
//   Armas (X troca, clique ataca com a câmera abaixada) → combat.js
//   Fogo: isqueiro (fluido) / fósforo (12 s) — tecla L; luz quente que conta
//         como "luz" para a sanidade; acende fogueira, forja, molotov.
//   Arremessáveis: sinalizador (5), molotov (6) → throw.js
//   Corda: descer buracos para o andar de baixo (E na borda).
// Modelo na mão: filho da câmera (1ª pessoa); some em 3ª pessoa.
// Mixins: combat.js (GearCombat), throw.js (GearThrow).
// =============================================================================
import * as THREE from 'three';
import { applyMixins } from '../../engine/mixin.js';
import { ITEMS } from '../items.js';
import { mut } from '../mutators.js';
import { WEAPON_ORDER } from './items.js';
import { gearModel, flameMesh } from './models.js';
import { GearCombat } from './combat.js';
import { GearThrow } from './throw.js';

const MATCH_TIME = 12;
const LIGHTER_DRAIN = 1 / 420; // ~7 min de chama contínua

export class GearSystem {
  constructor(game, camera) {
    this.game = game;
    this.camera = camera;
    this.hand = new THREE.Group(); // mão direita (arma)
    this.left = new THREE.Group(); // mão esquerda (isqueiro/fósforo)
    camera.add(this.hand, this.left);
    this.light = new THREE.PointLight(0xffa04a, 0, 6.5, 1.7);
    this.left.add(this.light);
    this.projectiles = [];
    this.fires = [];
    this.reset();
  }

  reset() {
    this.equipped = null;
    this.flame = null; // 'lighter' | 'match'
    this.matchT = 0;
    this.lighterFuel = 1;
    this.swingT = 0;
    this.cool = 0;
    this.lureCool = 0;
    this.recoil = 0;
    this.clearWorld();
    this._rebuildHand();
    this._rebuildLeft();
  }

  // ---------------------------------------------------------------------------
  // Armas
  // ---------------------------------------------------------------------------
  /** Empunha `id` (ou guarda se já estiver na mão). */
  equip(id) {
    const g = this.game;
    if (!g.inventory.has(id)) return g.toast(`Você não tem ${ITEMS[id]?.name || id}.`, 2);
    if (this.equipped === id) return this.holster();
    if (mut(g, 'lens')) return g.toast('Suas mãos estão na filmadora. (Fita "Só pela lente")', 2.5), g.audio.deny();
    this.equipped = id;
    if (g.camOn) g.toggleCamera?.(true); // abaixa a câmera para segurar a arma
    this._rebuildHand();
    g.audio.playSample?.('switch', { gain: 0.25, rate: 0.7 });
    const w = ITEMS[id].weapon;
    if (!g.flags.weaponHint) {
      g.flags.weaponHint = true;
      g.toast('Arma na mão: CLIQUE ataca · X troca/guarda · V levanta a câmera (guarda a arma).', 6);
    } else g.toast(`${ITEMS[id].name}${w.kind === 'gun' ? ` · ${g.inventory.count(w.ammo)} balas` : ''}`, 1.6);
  }

  holster(silent = false) {
    if (!this.equipped) return;
    this.equipped = null;
    this._rebuildHand();
    if (!silent) this.game.audio.playSample?.('switch', { gain: 0.2, rate: 0.6 });
  }

  /** X: próxima arma que você tem (depois da última, guarda). */
  cycle() {
    const have = WEAPON_ORDER.filter((id) => this.game.inventory.has(id));
    if (!have.length) return this.game.toast('Você não tem armas. Procure um bastão, cano, pé de cabra… ou faça na Bancada.', 3), this.game.audio.deny();
    const i = this.equipped ? have.indexOf(this.equipped) : -1;
    if (i + 1 >= have.length) this.holster();
    else this.equip(have[i + 1]);
  }

  _rebuildHand() {
    this.hand.clear();
    const id = this.equipped;
    if (!id) return;
    const m = gearModel(id);
    m.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = false;
        o.renderOrder = 2;
      }
    });
    this.handModel = m;
    this.hand.add(m);
  }

  // ---------------------------------------------------------------------------
  // Fogo
  // ---------------------------------------------------------------------------
  hasFlameSource() {
    const inv = this.game.inventory;
    return this.flame || (inv.has('lighter') && this.lighterFuel > 0.01) || inv.has('matches');
  }

  /**
   * Gasta um pouco de fogo para acender algo (fogueira, forja, pavio).
   * Chama já acesa não gasta nada. Retorna false se não tiver como.
   */
  ignite(what = 'isso') {
    const g = this.game;
    const inv = g.inventory;
    if (this.flame) return true;
    if (inv.has('lighter') && this.lighterFuel > 0.01) {
      this.lighterFuel = Math.max(0, this.lighterFuel - 0.01);
      g.audio.playSample?.('flame_ignite', { gain: 0.35, rate: 1.6 });
      return true;
    }
    if (inv.has('matches')) {
      inv.remove('matches');
      g.audio.playSample?.('flame_ignite', { gain: 0.3, rate: 1.9 });
      return true;
    }
    g.toast(`Você precisa de um isqueiro ou fósforos para acender ${what}.`, 3);
    g.audio.deny();
    return false;
  }

  /** L: acende/apaga (isqueiro primeiro; `kind` = 'match' força um fósforo). */
  toggleFlame(kind) {
    const g = this.game;
    const inv = g.inventory;
    if (this.flame && kind !== 'match') return this._putOut(true);
    if (this.flame === 'match') return;
    if (kind !== 'match' && inv.has('lighter')) {
      if (this.lighterFuel <= 0.01) {
        g.audio.flashlightClick(true);
        return g.toast('O isqueiro só solta faísca. Sem fluido (recarregue na Bancada com 1 Combustível).', 3);
      }
      this.flame = 'lighter';
    } else if (inv.has('matches')) {
      inv.remove('matches');
      this.flame = 'match';
      this.matchT = MATCH_TIME;
    } else {
      g.audio.deny();
      return g.toast('Sem isqueiro nem fósforos.', 2);
    }
    g.audio.playSample?.('flame_ignite', { gain: 0.3, rate: this.flame === 'match' ? 1.9 : 1.5 });
    this._rebuildLeft();
  }

  _putOut(sound) {
    if (!this.flame) return;
    if (sound) this.game.audio.playSample?.('switch', { gain: 0.15, rate: 1.8 });
    this.flame = null;
    this._rebuildLeft();
  }

  _rebuildLeft() {
    this.left.clear();
    this.left.add(this.light);
    this.flameObj = null;
    if (!this.flame) return;
    const m = gearModel(this.flame === 'match' ? 'matches' : 'lighter');
    if (this.flame === 'match') {
      m.clear();
      const stick = gearModel('matches').children.find((c) => c.geometry?.type === 'CylinderGeometry');
      if (stick) {
        stick.position.set(0, 0.02, 0);
        stick.rotation.set(0, 0, 0.2);
        m.add(stick);
      }
    }
    m.traverse((o) => o.isMesh && (o.castShadow = false));
    const f = flameMesh();
    f.position.set(this.flame === 'match' ? -0.009 : 0.004, this.flame === 'match' ? 0.068 : 0.098, 0);
    m.add(f);
    this.flameObj = f;
    this.left.add(m);
  }

  /** Luz da chama na mão (0..1) — game/player/survival.js soma na luz percebida. */
  get flameLight() {
    return this.flame ? 0.3 : 0;
  }

  // ---------------------------------------------------------------------------
  // Quadro a quadro
  // ---------------------------------------------------------------------------
  update(dt, level) {
    const g = this.game;
    const p = g.player;
    // a arma foi vendida/perdida
    if (this.equipped && !g.inventory.has(this.equipped)) this.holster(true);
    if (this.flame === 'lighter' && !g.inventory.has('lighter')) this._putOut(false);
    // chama
    if (this.flame === 'match') {
      this.matchT -= dt;
      if (this.matchT <= 0 || p.swimming) {
        this._putOut(false);
        g.toast('O fósforo apagou.', 1.5);
      }
    } else if (this.flame === 'lighter') {
      this.lighterFuel = Math.max(0, this.lighterFuel - LIGHTER_DRAIN * dt);
      if (this.lighterFuel <= 0) {
        this._putOut(false);
        g.toast('O fluido do isqueiro acabou.', 2.5);
      }
    }
    const t = performance.now() / 1000;
    const flick = 0.8 + Math.sin(t * 23) * 0.08 + Math.sin(t * 9.1) * 0.1 + Math.random() * 0.06;
    const matchFade = this.flame === 'match' ? Math.min(1, this.matchT / 3) : 1;
    this.light.intensity = this.flame ? (this.flame === 'match' ? 1.5 : 1.9) * flick * matchFade : 0;
    this.light.position.set(0, 0.12, 0);
    if (this.flameObj) this.flameObj.scale.set(1 + Math.sin(t * 31) * 0.12, (1 + Math.sin(t * 19) * 0.2) * matchFade, 1);
    // pose da mão (balanço ao andar, golpe, recuo); some em 3ª pessoa / escondido
    const show = !p.thirdPerson && !p.hidden && !p.holeFall;
    this.hand.visible = show;
    this.left.visible = show;
    const bob = Math.sin((p.bobPhase ?? t * 6) * 1) * 0.012 * Math.min(1, p.vel?.length?.() ?? 0);
    this.left.position.set(-0.24, -0.26 + bob, -0.42);
    this.left.rotation.set(0.15, 0.3, 0.05);
    this._poseHand(dt, bob);
    this.cool = Math.max(0, this.cool - dt);
    this._updateThrown(dt, level);
  }

  /** Limpa projéteis e fogos do nível (troca de nível / novo jogo). */
  clearWorld() {
    for (const f of this.fires || []) f.dispose();
    for (const pr of this.projectiles || []) pr.dispose();
    this.fires = [];
    this.projectiles = [];
  }

  onLevelLoad(level) {
    this.clearWorld();
    this._ropeHoles(level);
    this._putOut(false);
  }

  serialize() {
    return { equipped: this.equipped, lighterFuel: +this.lighterFuel.toFixed(3) };
  }

  restore(d) {
    this.reset();
    if (!d) return;
    this.lighterFuel = d.lighterFuel ?? 1;
    if (d.equipped && this.game.inventory.has(d.equipped)) {
      this.equipped = d.equipped;
      this._rebuildHand();
    }
  }
}

applyMixins(GearSystem, GearCombat, GearThrow);
