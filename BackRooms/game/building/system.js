// =============================================================================
// game/building/system.js — BuildSystem: modo construção, base salva por nível, HUD
// (extraído de game/building.js)
// =============================================================================
import * as THREE from 'three';
import { createSurface } from '../../engine/textures/index.js';
import { ITEMS } from '../items.js';
import { KEYS, NO_BUILD, PIECE, PIECES, CATEGORIES, RESOURCE_IDS, _fwd, _v, costText } from './data.js';
import { applyMixins } from './../../engine/mixin.js';
import { BuildPlacement } from './placement.js';
import { BuildPieces } from './pieces.js';
import { BuildDefenses } from './defenses.js';
import { BuildPower } from './power.js';
import { BuildCraft } from './crafting.js';

export class BuildSystem {
  constructor(game) {
    this.game = game;
    this.active = false;
    this.sel = 0;
    this.flip = false;
    this.store = new Map(); // "bioma:semente" → [{id, axis, gx, gz, hp}]
    this.anchor = null; // {id, seed, variant, x, z, yaw}
    this.live = [];
    this.group = null;
    this.level = null;
    this.ghost = null;
    this.ghostId = null;
    this.target = null;
    this.M = null;
    this.hud = document.getElementById('build-bar');
    game.inventory.onChange(() => this.active && this.renderHUD());
  }

  reset() {
    this.store.clear();
    this.anchor = null;
    this.setActive(false);
  }

  // ---------------------------------------------------------------------------
  // Materiais (compartilhados entre níveis; nunca descartados)
  // ---------------------------------------------------------------------------
  _mats() {
    if (this.M) return this.M;
    const tex = (kind, opts, seed, rep = [1, 1]) => {
      const t = createSurface(kind, opts, 256, seed, 4);
      for (const k of Object.values(t)) k.repeat.set(...rep);
      return t;
    };
    const std = (t, extra = {}) => new THREE.MeshStandardMaterial({ map: t.map, roughnessMap: t.roughnessMap, normalMap: t.normalMap, roughness: 1, metalness: 0, ...extra });
    const wood = tex('wood', { base: [128, 92, 54], planks: 4 }, 31, [1, 2]);
    const brick = tex('brick', { base: [150, 140, 128], damp: 0.2 }, 32, [1, 1.5]);
    this.M = {
      wood: std(wood),
      woodFloor: std(tex('wood', { base: [110, 80, 48], planks: 5 }, 33)),
      brick: std(brick),
      metal: new THREE.MeshStandardMaterial({ color: 0x7d8286, roughness: 0.45, metalness: 0.6 }),
      dark: new THREE.MeshStandardMaterial({ color: 0x2b2d2f, roughness: 0.55, metalness: 0.5 }),
      glass: new THREE.MeshStandardMaterial({ color: 0x9fb6c0, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.3, depthWrite: false }),
      red: new THREE.MeshStandardMaterial({ color: 0x8a1a12, roughness: 0.6 }),
      lamp: new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 3.4, 1.8) }),
      lampGreen: new THREE.MeshBasicMaterial({ color: new THREE.Color(0.4, 4, 0.8) }),
      lampRed: new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 0.3, 0.2) }),
      ghostOk: new THREE.MeshBasicMaterial({ color: 0x5cff8a, transparent: true, opacity: 0.32, depthWrite: false }),
      ghostBad: new THREE.MeshBasicMaterial({ color: 0xff4a3a, transparent: true, opacity: 0.32, depthWrite: false }),
      flash: new THREE.SpriteMaterial({ map: this.game.sprite, color: new THREE.Color(3, 2.2, 1), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }),
      fire: new THREE.PointsMaterial({ map: this.game.sprite, color: new THREE.Color(3.2, 1.4, 0.3), size: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }),
      tracer: new THREE.LineBasicMaterial({ color: new THREE.Color(3, 2.5, 1.2), transparent: true, opacity: 0.8 }),
    };
    for (const m of [this.M.wood, this.M.woodFloor, this.M.brick, this.M.metal, this.M.dark, this.M.glass, this.M.red]) m.userData.keep = true;
    return this.M;
  }

  // ---------------------------------------------------------------------------
  // Nível
  // ---------------------------------------------------------------------------
  grid(level = this.level) {
    const c = level.maze.cell;
    return c / Math.max(1, Math.round(c / 1.5));
  }
  _key(level) {
    return `${level.id}:${level.seed}`;
  }

  /** Reconstrói a base salva deste nível. */
  onLevelLoad(level) {
    for (const p of this.live || []) p.fireSnd?.stop(0.1); // sons em loop das peças do nível anterior
    this.level = level;
    this.live = [];
    this.ghost = null;
    this.ghostId = null;
    this.group = new THREE.Group();
    this.group.name = 'built';
    level.group.add(this.group);
    const saved = this.store.get(this._key(level)) || [];
    this.nets = null;
    for (const rec of saved) this._spawn(rec);
    this._powerRebuild();
    if (this.active && !this._allowed()) this.setActive(false);
  }

  _allowed() {
    if (!this.level || this.level.id === 'hub') return false;
    if (this.free) return true; // criativo: constrói até nos abrigos
    return !NO_BUILD.has(this.level.id) && !this.level.safe;
  }

  /** Modo criativo: sem custo de recursos. */
  get free() {
    return !!this.game.creative?.active;
  }

  // ---------------------------------------------------------------------------
  // Modo construção
  // ---------------------------------------------------------------------------
  toggle() {
    if (!this.active && !this._allowed()) {
      this.game.toast('Não dá para construir aqui.');
      this.game.audio.deny();
      return;
    }
    this.setActive(!this.active);
  }

  setActive(on) {
    this.active = !!on;
    if (this.hud) this.hud.classList.toggle('show', this.active);
    document.body.classList.toggle('building', this.active);
    if (this.ghost) this.ghost.visible = false;
    if (this.active) {
      this.renderHUD();
      if (!this.game.flags.buildHint) {
        this.game.flags.buildHint = true;
        this.game.toast('Construção: clique ergue · roda ou 1–9 escolhe · Z/X troca a categoria · R gira · G desmonta · B sai.', 7);
      }
    }
  }

  /** Peças da categoria atual. */
  _catPieces() {
    const cat = PIECES[this.sel].cat;
    return PIECES.filter((p) => p.cat === cat);
  }

  /** Roda do mouse: anda dentro da categoria (e pula para a próxima no fim). */
  select(i) {
    this.sel = (i + PIECES.length) % PIECES.length;
    this.renderHUD();
    this.game.audio.uiClick();
  }

  selectInCat(k) {
    const list = this._catPieces();
    if (!list[k]) return;
    this.select(PIECES.indexOf(list[k]));
  }

  cycleCat(dir) {
    const ci = CATEGORIES.findIndex((c) => c.id === PIECES[this.sel].cat);
    const next = CATEGORIES[(ci + dir + CATEGORIES.length) % CATEGORIES.length];
    this.select(PIECES.findIndex((p) => p.cat === next.id));
  }

  handleKey(code) {
    const i = KEYS.indexOf(code);
    if (i >= 0) {
      this.selectInCat(i);
      return true;
    }
    if (code === 'KeyZ' || code === 'KeyX') {
      this.cycleCat(code === 'KeyX' ? 1 : -1);
      return true;
    }
    if (code === 'KeyR') {
      this.flip = !this.flip;
      return true;
    }
    if (code === 'KeyG') {
      this.demolish();
      return true;
    }
    return false;
  }

  /** Painel lateral (direita): categorias, lista da categoria, recursos e detalhes. */
  renderHUD() {
    if (!this.hud) return;
    const inv = this.game.inventory;
    const free = this.free;
    const cur = PIECES[this.sel];
    const tabs = CATEGORIES.map((c) => `<span data-bb-cat="${c.id}" class="${c.id === cur.cat ? 'on' : ''}">${c.name}</span>`).join('');
    const list = this._catPieces()
      .map((p, k) => {
        const ok = free || inv.hasAll(p.cost);
        return `<div data-bb-idx="${k}" class="piece ${p === cur ? 'sel' : ''} ${ok ? '' : 'poor'}"><kbd>${k + 1}</kbd><b>${p.name}</b><small>${free ? 'grátis' : costText(p.cost)}</small></div>`;
      })
      .join('');
    const res = free
      ? '<span class="res free">Modo criativo: recursos infinitos</span>'
      : RESOURCE_IDS.filter((id) => cur.cost[id] || inv.count(id) > 0).map((id) => `<span class="res ${cur.cost[id] && inv.count(id) < cur.cost[id] ? 'lack' : ''}"><i style="background:${ITEMS[id].color}"></i>${ITEMS[id].short || ITEMS[id].name} ${inv.count(id)}</span>`).join('');
    this.hud.innerHTML = `<div class="bb-head"><b>CONSTRUÇÃO</b><span class="bb-keys"><kbd>Z</kbd><kbd>X</kbd> categoria</span></div>
      <div class="bb-tabs">${tabs}</div>
      <div class="pieces">${list}</div>
      <div class="bb-desc">${cur.desc || ''}</div>
      <div class="res-row">${res}</div>
      <div class="bb-help"><kbd>Clique</kbd> construir · <kbd>R</kbd> girar · <kbd>G</kbd> desmontar · <kbd>B</kbd> sair</div>`;
    if (!this._hudTapBound) {
      this._hudTapBound = true;
      this.hud.addEventListener('pointerdown', (e) => {
        const tab = e.target.closest('[data-bb-cat]');
        if (tab) {
          e.preventDefault();
          e.stopPropagation();
          const idx = PIECES.findIndex((p) => p.cat === tab.dataset.bbCat);
          if (idx >= 0) this.select(idx);
          return;
        }
        const piece = e.target.closest('[data-bb-idx]');
        if (piece) {
          e.preventDefault();
          e.stopPropagation();
          this.selectInCat(Number(piece.dataset.bbIdx));
        }
      });
    }
  }

  // ---------------------------------------------------------------------------
  // Lógica das peças (portas automáticas, portões, defesas)
  // ---------------------------------------------------------------------------
  update(dt, level) {
    if (!this.level || this.level !== level) return;
    const g = this.game;
    const pp = g.player.pos;
    for (const p of this.live) {
      p.t += dt;
      const pr = p.parts;
      if (p.shake > 0) {
        p.shake -= dt;
        p.group.position.x += (Math.random() - 0.5) * 0.02;
      } else {
        const geo = this._slotGeom(p.def, p.rec);
        p.group.position.x = geo.cx;
      }
      if (p.door) {
        const near = (Math.hypot(pp.x - p.center.x, pp.z - p.center.z) < 1.9 && !g.player.hidden) || (g.party?.members || []).some((m) => m.visible && Math.hypot(m.pos.x - p.center.x, m.pos.z - p.center.z) < 1.9); // amigos também abrem
        if (near !== p.door.open) {
          p.door.open = near;
          g.audio.slide(p.center);
        }
        p.door.t += ((p.door.open ? 1 : 0) - p.door.t) * Math.min(1, dt * 7);
        pr.slide.position.x = p.door.t * (p.parts.slide.children[0].geometry.parameters.width * 0.9);
        pr.lamp.material = p.door.open ? this.M.lampGreen : this.M.lampRed;
      } else if (p.gate) {
        p.gate.t += ((p.gate.open ? 1 : 0) - p.gate.t) * Math.min(1, dt * 4);
        for (const l of pr.leaves) l.pivot.rotation.y = l.s * p.gate.t * 1.45;
      } else if (p.def.id === 'turret') this._turret(p, dt, level);
      else if (p.def.id === 'flamer') this._flamer(p, dt, level);
      else if (p.def.id === 'anchor') {
        pr.ring.rotation.z += dt * 0.8;
        pr.orb.scale.setScalar(1 + Math.sin(p.t * 2) * 0.08);
        pr.light.intensity = 1.2 + Math.sin(p.t * 2) * 0.3;
      }
    }
    this._powerUpdate(dt);
    this._craftUpdate(dt, level);
    if (this.active) this.updateGhost();
  }

  /** Piso construído cobre o ponto (ponte sobre piscinas)? */
  floorAt(x, z) {
    if (!this.level) return null;
    const G = this.grid();
    const gx = Math.floor(x / G);
    const gz = Math.floor(z / G);
    return this.live.some((p) => (p.def.id === 'floor' || p.def.id === 'stonefloor') && p.rec.gx === gx && p.rec.gz === gz) ? 0 : null;
  }
}

applyMixins(BuildSystem, BuildPlacement, BuildPieces, BuildDefenses, BuildPower, BuildCraft);
