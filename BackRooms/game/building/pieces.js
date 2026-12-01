// =============================================================================
// game/building/pieces.js — dano/destruição, instanciação e modelos 3D de cada peça
// Mixin: métodos copiados para o protótipo de BuildSystem (ver game/building/system.js).
// =============================================================================
import * as THREE from 'three';
import { KEYS, NO_BUILD, PIECE, PIECES, RESOURCE_IDS, _fwd, _v, costText } from './data.js';
import { extraModel } from './models-extra.js';

export class BuildPieces {
  /** Dano de entidades. */
  damage(piece, dmg, src) {
    if (!piece || piece.dead) return;
    piece.rec.hp -= dmg;
    this.game.audio.bash(piece.center);
    piece.shake = 0.25;
    if (piece.rec.hp <= 0) {
      this._destroy(piece, true);
      this.game.audio.breakPiece(piece.center);
      this.game.toast(`${piece.def.name} destruíd${piece.def.name.endsWith('a') || piece.def.id === 'wall' ? 'a' : 'o'}!`, 2);
    }
  }

  _destroy(piece, broken) {
    piece.dead = true;
    for (const i of piece.boxes) this.level.collision.removeBox(i);
    this.group.remove(piece.group);
    piece.group.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
    });
    if (piece.interactable) {
      const i = this.level.interactables.indexOf(piece.interactable);
      if (i >= 0) this.level.interactables.splice(i, 1);
    }
    this.live = this.live.filter((p) => p !== piece);
    if (piece.def.power) this._powerRebuild();
    const list = this._saved();
    const i = list.indexOf(piece.rec);
    if (i >= 0) list.splice(i, 1);
    if (this.anchor?.rec === piece.rec) {
      this.anchor = null;
      if (broken) this.game.toast('O Marco da base foi destruído. Você não tem mais onde ser lembrado.', 4);
    }
  }

  // ---------------------------------------------------------------------------
  // Instâncias
  // ---------------------------------------------------------------------------
  _spawn(rec) {
    const def = PIECE[rec.id];
    const slot = { axis: rec.axis, gx: rec.gx, gz: rec.gz, rot: rec.rot };
    const geo = this._slotGeom(def, slot);
    const model = this._model(def.id, geo.len);
    const y = this._baseY(def, geo.cx, geo.cz);
    model.group.position.set(geo.cx, y, geo.cz);
    model.group.rotation.y = geo.ry;
    model.group.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = !o.material.transparent;
        o.receiveShadow = true;
      }
    });
    this.group.add(model.group);
    const piece = { def, rec, key: this._slotKey(def, slot), group: model.group, parts: model, center: new THREE.Vector3(geo.cx, 1, geo.cz), boxes: [], t: Math.random(), cool: 0, heat: 0, shake: 0 };
    const col = this.level.collision;
    const addBox = (b, extra = {}) => piece.boxes.push(col.addBox({ ...b, blocksSight: !!def.sight, piece, ...extra }));
    if (def.slot === 'edge') {
      if (def.id === 'autodoor') {
        piece.door = { open: false, t: 0 };
        addBox(geo.box, { entityBlock: true, autoDoor: piece.door });
      } else if (def.id === 'gate') {
        piece.gate = { open: false, t: 0 };
        addBox(geo.box);
        piece.interactable = {
          position: new THREE.Vector3(geo.cx, 1.2, geo.cz),
          radius: 2.2,
          facing: 0.35,
          label: () => (piece.gate.open ? 'Fechar o portão' : 'Abrir o portão'),
          action: (g) => {
            piece.gate.open = !piece.gate.open;
            col.boxes[piece.boxes[0]].disabled = piece.gate.open;
            g.audio.doorOpen(piece.center, 'metal');
            g.makeNoise(geo.cx, geo.cz, 6);
          },
        };
        this.level.interactables.push(piece.interactable);
      } else addBox(geo.box);
    } else if (def.layer === 'device') addBox(geo.box, { blocksSight: false });
    this.live.push(piece);
    this._extraSpawn(piece);
    if (def.power) this._powerRebuild();
    if (def.id === 'anchor' && this.anchor && this.anchor.rec === rec) this.anchor.piece = piece;
    return piece;
  }

  /** Modelo 3D de cada peça (origem no chão, comprimento ao longo de X). */
  _model(id, G) {
    const M = this._mats();
    const H = Math.min(this.level?.maze.height ?? 3, 3.3);
    const group = new THREE.Group();
    const box = (w, h, d, mat, x, y, z, parent = group) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      parent.add(m);
      return m;
    };
    const cyl = (r, h, mat, x, y, z, parent = group, seg = 10) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), mat);
      m.position.set(x, y, z);
      parent.add(m);
      return m;
    };
    const out = { group };
    switch (id) {
      case 'wall':
        box(G, H, 0.12, M.wood, 0, H / 2, 0);
        for (const y of [0.5, H - 0.4]) box(G, 0.08, 0.16, M.wood, 0, y, 0);
        break;
      case 'window': {
        const y0 = 1.0;
        const y1 = 1.95;
        box(G, y0, 0.12, M.wood, 0, y0 / 2, 0);
        box(G, H - y1, 0.12, M.wood, 0, (H + y1) / 2, 0);
        box(0.28, y1 - y0, 0.12, M.wood, -G / 2 + 0.14, (y0 + y1) / 2, 0);
        box(0.28, y1 - y0, 0.12, M.wood, G / 2 - 0.14, (y0 + y1) / 2, 0);
        box(G - 0.56, y1 - y0, 0.02, M.glass, 0, (y0 + y1) / 2, 0);
        box(0.04, y1 - y0, 0.05, M.wood, 0, (y0 + y1) / 2, 0);
        break;
      }
      case 'floor':
        box(G - 0.02, 0.06, G - 0.02, M.woodFloor, 0, 0.03, 0);
        break;
      case 'ceiling':
        box(G - 0.02, 0.06, G - 0.02, M.woodFloor, 0, Math.min(2.85, H - 0.12), 0);
        break;
      case 'fence':
        for (const x of [-G / 2 + 0.05, 0, G / 2 - 0.05]) box(0.08, 1.15, 0.08, M.wood, x, 0.575, 0);
        for (const y of [0.35, 0.9]) box(G, 0.07, 0.04, M.wood, 0, y, 0.04);
        for (let x = -G / 2 + 0.17; x < G / 2 - 0.1; x += 0.2) box(0.08, 0.95, 0.025, M.wood, x, 0.55, 0.075);
        break;
      case 'masonry':
        box(G, Math.min(2.5, H), 0.34, M.brick, 0, Math.min(2.5, H) / 2, 0);
        box(G + 0.02, 0.08, 0.4, M.dark, 0, Math.min(2.5, H) + 0.04, 0);
        break;
      case 'bars':
        box(G, 0.08, 0.1, M.metal, 0, 0.04, 0);
        box(G, 0.08, 0.1, M.metal, 0, H - 0.04, 0);
        box(G, 0.05, 0.06, M.metal, 0, H * 0.5, 0);
        for (let x = -G / 2 + 0.06; x <= G / 2 - 0.05; x += 0.13) cyl(0.018, H, M.metal, x, H / 2, 0, group, 6);
        break;
      case 'gate': {
        const h = Math.min(2.3, H);
        const leaves = [];
        for (const s of [-1, 1]) {
          const pivot = new THREE.Group();
          pivot.position.set((s * G) / 2, 0, 0);
          group.add(pivot);
          const w = G / 2 - 0.03;
          box(0.06, h, 0.08, M.dark, -s * 0.03, h / 2, 0, pivot);
          box(0.06, h, 0.08, M.dark, -s * (w - 0.03), h / 2, 0, pivot);
          for (const y of [0.1, h / 2, h - 0.08]) box(w, 0.06, 0.08, M.dark, (-s * w) / 2, y, 0, pivot);
          for (let k = 1; k < 5; k++) box(0.08, h - 0.2, 0.03, M.wood, -s * (k * w) / 5, h / 2, 0, pivot);
          leaves.push({ pivot, s });
        }
        out.leaves = leaves;
        break;
      }
      case 'autodoor': {
        const h = Math.min(2.4, H);
        box(0.12, H, 0.2, M.dark, -G / 2 + 0.06, H / 2, 0);
        box(0.12, H, 0.2, M.dark, G / 2 - 0.06, H / 2, 0);
        box(G, H - h, 0.2, M.metal, 0, (H + h) / 2, 0);
        const slide = new THREE.Group();
        group.add(slide);
        box(G - 0.24, h, 0.06, M.metal, 0, h / 2, 0, slide);
        box(G * 0.5, h * 0.35, 0.065, M.glass, 0, h * 0.62, 0, slide);
        const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), M.lampGreen);
        lamp.position.set(0, h + 0.08, 0.11);
        group.add(lamp);
        out.slide = slide;
        out.lamp = lamp;
        break;
      }
      case 'turret': {
        for (let i = 0; i < 3; i++) {
          const a = (i / 3) * Math.PI * 2;
          const leg = cyl(0.025, 0.95, M.dark, Math.cos(a) * 0.22, 0.45, Math.sin(a) * 0.22);
          leg.rotation.set(Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45);
        }
        const head = new THREE.Group();
        head.position.y = 0.95;
        group.add(head);
        box(0.3, 0.22, 0.42, M.metal, 0, 0, 0, head);
        box(0.18, 0.16, 0.2, M.dark, 0, 0.02, -0.25, head);
        const barrel = cyl(0.035, 0.6, M.dark, 0, 0.02, 0.45, head);
        barrel.rotation.x = Math.PI / 2;
        const box2 = box(0.12, 0.14, 0.18, M.red, 0.2, -0.05, -0.05, head); // caixa de munição
        box2.rotation.y = 0.1;
        const flash = new THREE.Sprite(M.flash);
        flash.scale.setScalar(0.5);
        flash.position.set(0, 0.02, 0.8);
        flash.visible = false;
        head.add(flash);
        const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), M.lampGreen);
        lamp.position.set(0, 0.14, 0.1);
        head.add(lamp);
        const tracerGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0, 0, 1)]);
        const tracer = new THREE.Line(tracerGeo, M.tracer);
        tracer.visible = false;
        tracer.frustumCulled = false;
        group.add(tracer);
        Object.assign(out, { head, flash, lamp, tracer });
        break;
      }
      case 'flamer': {
        cyl(0.26, 0.12, M.dark, 0, 0.06, 0, group, 14);
        const tank = cyl(0.13, 0.7, M.red, 0, 0.47, -0.08, group, 12);
        tank.castShadow = true;
        const head = new THREE.Group();
        head.position.y = 0.95;
        group.add(head);
        box(0.2, 0.18, 0.3, M.metal, 0, 0, 0, head);
        const nozzle = cyl(0.05, 0.45, M.dark, 0, 0, 0.35, head);
        nozzle.rotation.x = Math.PI / 2;
        const pilot = new THREE.Sprite(M.flash);
        pilot.scale.setScalar(0.12);
        pilot.position.set(0, 0, 0.6);
        head.add(pilot);
        const N = 90;
        const geo = new THREE.BufferGeometry();
        const pos = new Float32Array(N * 3).fill(-100);
        geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        const pts = new THREE.Points(geo, M.fire);
        pts.frustumCulled = false;
        group.add(pts);
        const light = new THREE.PointLight(0xff8a3a, 0, 6, 1.6);
        light.position.set(0, 1.0, 0.6);
        group.add(light);
        Object.assign(out, { head, pts, pos, vel: new Float32Array(N * 3), life: new Float32Array(N), light });
        break;
      }
      case 'anchor': {
        cyl(0.3, 0.1, M.dark, 0, 0.05, 0, group, 16);
        cyl(0.07, 1.3, M.metal, 0, 0.7, 0, group, 10);
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 12), M.lamp);
        orb.position.y = 1.45;
        group.add(orb);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.015, 6, 28), M.metal);
        ring.position.y = 1.45;
        ring.rotation.x = Math.PI / 2;
        group.add(ring);
        const light = new THREE.PointLight(0xffe2a0, 1.4, 4.5, 1.8);
        light.position.y = 1.5;
        group.add(light);
        Object.assign(out, { orb, ring, light });
        break;
      }
      default:
        Object.assign(out, extraModel(id, { group, box, cyl, M, G, H }));
        break;
    }
    return out;
  }
}
