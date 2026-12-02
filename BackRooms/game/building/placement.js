// =============================================================================
// game/building/placement.js — mira, encaixe na grade, validação, fantasma, construir/desmontar, Marco da base
// Mixin: métodos copiados para o protótipo de BuildSystem (ver game/building/system.js).
// =============================================================================
import * as THREE from 'three';
import { KEYS, NO_BUILD, PIECE, PIECES, RESOURCE_IDS, _fwd, _v, costText } from './data.js';

export class BuildPlacement {
  /** Slot sob a mira. */
  _computeTarget() {
    const g = this.game;
    const level = this.level;
    const G = this.grid();
    const cam = g.camera;
    cam.getWorldDirection(_fwd);
    const o = g.player.thirdPerson ? g.player.eye : cam.position;
    let t = _fwd.y < -0.06 ? (0 - o.y) / _fwd.y : 4;
    const hz = Math.hypot(_fwd.x, _fwd.z) || 1;
    const hd = THREE.MathUtils.clamp(t * hz, 1.3, 4.6);
    const px = o.x + (_fwd.x / hz) * hd;
    const pz = o.z + (_fwd.z / hz) * hd;
    const def = PIECES[this.sel];
    let slot;
    if (def.slot === 'edge') {
      let axis = Math.abs(_fwd.x) > Math.abs(_fwd.z) ? 'z' : 'x';
      if (this.flip) axis = axis === 'x' ? 'z' : 'x';
      if (axis === 'z') slot = { axis, gx: Math.round(px / G), gz: Math.floor(pz / G) };
      else slot = { axis, gx: Math.floor(px / G), gz: Math.round(pz / G) };
    } else slot = { axis: def.layer, gx: Math.floor(px / G), gz: Math.floor(pz / G) };
    return { def, slot, ...this._slotGeom(def, slot) };
  }

  /** Centro, rotação e caixa de colisão (mundo) de uma peça num slot. */
  _slotGeom(def, slot) {
    const G = this.grid();
    if (def.slot === 'edge') {
      const alongX = slot.axis === 'x';
      const cx = alongX ? (slot.gx + 0.5) * G : slot.gx * G;
      const cz = alongX ? slot.gz * G : (slot.gz + 0.5) * G;
      const th = def.id === 'masonry' ? 0.17 : 0.08;
      const box = alongX ? { minX: cx - G / 2, maxX: cx + G / 2, minZ: cz - th, maxZ: cz + th } : { minX: cx - th, maxX: cx + th, minZ: cz - G / 2, maxZ: cz + G / 2 };
      return { cx, cz, ry: alongX ? 0 : Math.PI / 2, box, len: G };
    }
    const cx = (slot.gx + 0.5) * G;
    const cz = (slot.gz + 0.5) * G;
    // cama: caixa maior, girada com R
    const [hx, hz] = def.id === 'bed' ? (this.flip || slot.rot ? [0.9, 0.45] : [0.45, 0.9]) : [0.28, 0.28];
    const ry = def.id === 'bed' && (this.flip || slot.rot) ? Math.PI / 2 : 0;
    return { cx, cz, ry, box: { minX: cx - hx, maxX: cx + hx, minZ: cz - hz, maxZ: cz + hz }, len: G };
  }

  _slotKey(def, slot) {
    return def.slot === 'edge' ? `e:${slot.axis}:${slot.gx}:${slot.gz}` : `c:${def.layer}:${slot.gx}:${slot.gz}`;
  }

  _validity(tg) {
    const level = this.level;
    const m = level.maze;
    const g = this.game;
    if (tg.cx < 0.2 || tg.cz < 0.2 || tg.cx > m.W * m.cell - 0.2 || tg.cz > m.H * m.cell - 0.2) return 'fora do alcance';
    const cell = m.solid[Math.floor(tg.cz / m.cell) * m.W + Math.floor(tg.cx / m.cell)];
    if (cell) return 'lugar ocupado';
    const occupied = this.live.find((p) => p.key === this._slotKey(tg.def, tg.slot));
    if (occupied) return { occupied };
    if (tg.def.slot === 'edge' || tg.def.layer === 'device') {
      const hit = level.collision.overlaps(tg.cx, tg.cz, 0.05);
      if (hit && !hit.piece) return 'bloqueado pela parede';
      const b = tg.box;
      const p = g.player.pos;
      const nx = Math.max(b.minX, Math.min(p.x, b.maxX));
      const nz = Math.max(b.minZ, Math.min(p.z, b.maxZ));
      if (Math.hypot(p.x - nx, p.z - nz) < g.player.radius + 0.05) return 'você está no caminho';
    }
    if (!this.free && !g.inventory.hasAll(tg.def.cost)) return `faltam recursos (${costText(tg.def.cost)})`;
    return null;
  }

  /** Atualização do modo construção (fantasma + prompt). */
  updateGhost() {
    if (!this.active || !this.level) return;
    const tg = this._computeTarget();
    const v = this._validity(tg);
    this.target = { ...tg, invalid: v };
    const M = this._mats();
    if (this.ghostId !== tg.def.id) {
      if (this.ghost) {
        this.group.remove(this.ghost);
        this.ghost.traverse((o) => o.geometry?.dispose());
      }
      this.ghost = this._model(tg.def.id, tg.len).group;
      this.ghost.traverse((o) => {
        if (o.isMesh) {
          o.material = M.ghostOk;
          o.castShadow = false;
        }
        if (o.isLight || o.isSprite || o.isPoints || o.isLine) o.visible = false;
      });
      this.ghostId = tg.def.id;
      this.group.add(this.ghost);
    }
    this.ghost.visible = true;
    this.ghost.position.set(tg.cx, this._baseY(tg.def, tg.cx, tg.cz), tg.cz);
    this.ghost.rotation.y = tg.ry;
    const bad = !!v;
    this.ghost.traverse((o) => {
      if (o.isMesh) o.material = bad ? M.ghostBad : M.ghostOk;
    });
    const name = tg.def.name;
    if (v?.occupied) this.game.ui.prompt(`<kbd>G</kbd> desmontar ${v.occupied.def.name} (devolve metade)`);
    else if (v) this.game.ui.prompt(`${name}: ${v}`);
    else this.game.ui.prompt(`<kbd>Clique</kbd> construir ${name} · ${this.free ? 'grátis (criativo)' : costText(tg.def.cost)}`);
  }

  _baseY(def, x, z) {
    if (def.slot === 'edge' || def.layer === 'device' || def.layer === 'cable' || def.layer === 'trap') return Math.max(0, this.level.floorAt(x, z));
    return 0;
  }

  /** Clique: constrói a peça escolhida. */
  place() {
    const tg = this.target;
    const g = this.game;
    if (!this.active || !tg) return;
    if (tg.invalid) {
      g.audio.deny();
      if (typeof tg.invalid === 'string') g.toast(tg.invalid[0].toUpperCase() + tg.invalid.slice(1) + '.', 1.6);
      return;
    }
    if (!this.free) g.inventory.removeAll(tg.def.cost);
    const rec = { id: tg.def.id, axis: tg.slot.axis, gx: tg.slot.gx, gz: tg.slot.gz, hp: tg.def.hp };
    if (tg.def.id === 'bed' && this.flip) rec.rot = 1;
    this._saved().push(rec);
    const piece = this._spawn(rec);
    g.audio.build({ x: tg.cx, y: 1, z: tg.cz }, ['bars', 'autodoor', 'turret', 'flamer', 'gate'].includes(rec.id));
    g.makeNoise(tg.cx, tg.cz, 9);
    if (rec.id === 'anchor') this._setAnchor(piece);
    this.renderHUD();
  }

  _saved() {
    const k = this._key(this.level);
    if (!this.store.has(k)) this.store.set(k, []);
    return this.store.get(k);
  }

  /** G: desmonta a peça mirada (devolve metade do custo). */
  demolish() {
    const v = this.target?.invalid;
    if (!this.active || !v?.occupied) {
      this.game.audio.deny();
      return;
    }
    const p = v.occupied;
    if (!this.free) for (const [id, n] of Object.entries(p.def.cost)) if (Math.floor(n / 2) > 0) this.game.inventory.add(id, Math.floor(n / 2));
    this._destroy(p, false);
    this.game.audio.build(p.center, false);
    this.renderHUD();
  }

  _setAnchor(piece) {
    const g = this.game;
    const lv = this.level;
    // só um marco: o antigo (em qualquer nível) deixa de valer
    if (this.anchor && this.anchor.piece && this.anchor.piece !== piece && this.live.includes(this.anchor.piece)) this._destroy(this.anchor.piece, false);
    else if (this.anchor) {
      const list = this.store.get(`${this.anchor.id}:${this.anchor.seed}`);
      const i = list?.findIndex((r) => r === this.anchor.rec);
      if (i >= 0) list.splice(i, 1);
    }
    // ponto de despertar livre ao lado do marco
    const col = lv.collision;
    const c = piece.center;
    let spot = { x: g.player.pos.x, z: g.player.pos.z };
    for (const [dx, dz] of [[0.9, 0], [-0.9, 0], [0, 0.9], [0, -0.9], [0.7, 0.7], [-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7]]) {
      const x = c.x + dx;
      const z = c.z + dz;
      if (!col.overlaps(x, z, 0.36, { player: true }) && !col.segmentBlocked(c.x, c.z, x, z)) {
        spot = { x, z };
        break;
      }
    }
    this.anchor = { id: lv.id, seed: lv.seed, variant: lv.variant, section: lv.section || null, x: spot.x, z: spot.z, yaw: Math.atan2(spot.x - c.x, spot.z - c.z), rec: piece.rec, piece };
    g.toast('Marco da base erguido. Quando você for "lembrado", vai acordar aqui.', 5);
  }
}
