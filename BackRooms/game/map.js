// =============================================================================
// game/map.js — Mapa desenhado à mão + marcas de giz.
// Não há minimapa: o mapa é uma folha no diário (tecla M) e só mostra o que você
// realmente VIU nesta seção do nível (células com visão livre a partir de onde
// passou). Portas, abrigos, escadas, elevadores, acampamento, Marco e marcas de
// giz aparecem depois de vistos.
// Giz (tecla N): perto de uma parede risca uma seta na direção em que você olha
// ao longo dela, ou um X se estiver de frente; longe de paredes, uma seta no
// chão. N em cima de uma marca apaga.
// Tudo fica em flags.maps[<nível>:<semente>] = { W, H, c (células em hex), m, t }
// e vai junto no save.
// =============================================================================
import * as THREE from 'three';
import { FULL, OPEN, DIRS, getEdge, wallMount, worldToCell, cellCenter, wallBetween } from '../engine/maze.js';
import { markTexture } from '../engine/textures/index.js';
import { wallDecal, UNIT } from './props/index.js';
import { FACTIONS } from './factions/data.js';
import { difficulty } from './difficulty.js';

const MAX_MAPS = 30;
const MAX_MARKS = 40; // por mapa
const CHALK = '#3f86e8'; // giz azul: aparece no papel amarelo, no concreto e no azulejo
const REACH = 2.3; // m até a parede

const encode = (seen) => {
  let s = '';
  for (let i = 0; i < seen.length; i += 4) s += (seen[i] | ((seen[i + 1] || 0) << 1) | ((seen[i + 2] || 0) << 2) | ((seen[i + 3] || 0) << 3)).toString(16);
  return s;
};
const decode = (s, seen) => {
  for (let i = 0; i < seen.length; i++) seen[i] = (parseInt(s[i >> 2] || '0', 16) >> (i & 3)) & 1;
};
/** Ruído fixo por posição: o mesmo rabisco toda vez que abre. */
const jit = (a, b) => {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v) - 0.5;
};

export class MapSystem {
  constructor(game) {
    this.game = game;
    this.rec = null;
    this.seen = null;
    this.t = 0;
    this.meshes = [];
  }

  onLevelLoad(level) {
    const store = (this.game.flags.maps ||= {});
    const m = level.maze;
    const k = `${level.id}:${level.seed}`;
    this.level = level;
    this.seen = new Uint8Array(m.W * m.H);
    let rec = store[k];
    if (!rec || rec.W !== m.W || rec.H !== m.H) rec = store[k] = { W: m.W, H: m.H, c: '', m: [], t: 0 };
    else decode(rec.c, this.seen);
    rec.t = Date.now();
    this.rec = rec;
    // guarda só os mapas mais recentes (o save tem tamanho limitado)
    const keys = Object.keys(store);
    if (keys.length > MAX_MAPS) for (const old of keys.sort((a, b) => store[a].t - store[b].t).slice(0, keys.length - MAX_MAPS)) delete store[old];
    this.tex = null;
    this.meshes = [];
    for (const mark of rec.m) this._mesh(mark);
    this.t = 0;
  }

  get count() {
    let n = 0;
    for (const v of this.seen || []) n += v;
    return n;
  }

  update(dt, level) {
    this.t -= dt;
    if (this.t > 0 || !this.seen || level !== this.level) return;
    this.t = 0.25;
    const m = level.maze;
    const p = this.game.player;
    const c = worldToCell(m, p.pos.x, p.pos.z);
    // no escuro sem luz você só enxerga o que está do lado
    const r = (p.light ?? 1) < 0.18 ? 1 : 4;
    let changed = false;
    for (let y = Math.max(0, c.y - r); y <= Math.min(m.H - 1, c.y + r); y++) {
      for (let x = Math.max(0, c.x - r); x <= Math.min(m.W - 1, c.x + r); x++) {
        const i = y * m.W + x;
        if (this.seen[i] || m.solid[i]) continue;
        const cc = cellCenter(m, x, y);
        if ((x !== c.x || y !== c.y) && wallBetween(m, p.pos.x, p.pos.z, cc.x, cc.z)) continue;
        this.seen[i] = 1;
        changed = true;
      }
    }
    if (changed) this.rec.c = encode(this.seen);
  }

  /** Comando do console: mostra tudo. */
  reveal() {
    const m = this.level.maze;
    for (let i = 0; i < this.seen.length; i++) this.seen[i] = m.solid[i] ? 0 : 1;
    this.rec.c = encode(this.seen);
  }

  // ---------------------------------------------------------------------------
  // Giz
  // ---------------------------------------------------------------------------
  _texture(kind) {
    this.tex ||= {};
    if (!this.tex[kind]) {
      this.tex[kind] = markTexture(kind, CHALK);
      this.level.disposables.push(this.tex[kind]);
    }
    return this.tex[kind];
  }

  _mesh(mark) {
    const level = this.level;
    let mesh;
    if (mark.k === 'f') {
      const mat = new THREE.MeshStandardMaterial({ map: this._texture('arrow'), transparent: true, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false });
      level.disposables.push(mat);
      const plane = new THREE.Mesh(UNIT.plane, mat);
      plane.scale.set(0.6, 0.6, 1);
      plane.rotation.x = -Math.PI / 2;
      mesh = new THREE.Group();
      mesh.add(plane);
      mesh.position.set(mark.x, mark.y + 0.012, mark.z);
      mesh.rotation.y = mark.a; // +x da textura = ponta da seta
      level.group.add(mesh);
    } else mesh = wallDecal(level.group, this._texture(mark.k === 'x' ? 'x' : 'arrow'), mark, mark.y, 0.5, 0.5, !!mark.f, level.disposables);
    this.meshes.push({ mark, mesh });
  }

  /** N: risca (ou apaga) uma marca. */
  chalk() {
    const g = this.game;
    const level = this.level;
    const p = g.player;
    if (!this.rec || p.hidden || p.swimming) return g.audio.deny();
    const m = level.maze;
    const dx = -Math.sin(p.yaw);
    const dz = -Math.cos(p.yaw);
    const mark = this._aimWall(m, p.pos, dx, dz) || { k: 'f', x: p.pos.x + dx * 0.9, y: level.floorAt(p.pos.x + dx * 0.9, p.pos.z + dz * 0.9), z: p.pos.z + dz * 0.9, a: p.yaw + Math.PI / 2 };
    for (const k of ['x', 'y', 'z', 'a']) if (mark[k] !== undefined) mark[k] = +mark[k].toFixed(3);
    const near = this.meshes.find((o) => Math.hypot(o.mark.x - mark.x, o.mark.z - mark.z) < 0.45);
    if (near) {
      near.mesh.parent?.remove(near.mesh);
      this.meshes.splice(this.meshes.indexOf(near), 1);
      this.rec.m.splice(this.rec.m.indexOf(near.mark), 1);
      g.audio.chalk?.(true);
      return g.toast('Marca apagada.', 1.5);
    }
    if (mark.k !== 'f' && level.portals.some((o) => o.mount && Math.hypot(o.mount.x - mark.x, o.mount.z - mark.z) < 0.95)) return g.audio.deny(), g.toast('Numa porta o giz não pega.', 1.8);
    if (this.rec.m.length >= MAX_MARKS) return g.audio.deny(), g.toast('Marcas demais por aqui. Apague alguma (N em cima dela).', 2.5);
    this.rec.m.push(mark);
    this._mesh(mark);
    g.audio.chalk?.();
    g.makeNoise(p.pos.x, p.pos.z, 3);
    g.stats?.add('marks');
    if (!g.flags.chalkHint) {
      g.flags.chalkHint = true;
      g.toast('Giz: a seta aponta para onde você olha ao longo da parede; de frente, vira um X. As marcas ficam no mapa (M). N em cima de uma marca apaga.', 7);
    }
  }

  /** Parede de verdade à frente (até REACH): devolve a marca ou null. */
  _aimWall(m, pos, dx, dz) {
    const col = this.level.collision;
    let c = worldToCell(m, pos.x, pos.z);
    for (let d = 0.05; d < REACH; d += 0.05) {
      const n = worldToCell(m, pos.x + dx * d, pos.z + dz * d);
      if (n.x === c.x && n.y === c.y) continue;
      const dir = DIRS.findIndex((o) => (n.x !== c.x ? o.dx === n.x - c.x && o.dy === 0 : o.dy === n.y - c.y && o.dx === 0));
      const reach = d + 0.35;
      if (dir >= 0 && getEdge(m, c.x, c.y, dir) === FULL && col.segmentBlocked(pos.x, pos.z, pos.x + dx * reach, pos.z + dz * reach)) {
        const w = wallMount(m, c.x, c.y, dir);
        const cc = cellCenter(m, c.x, c.y);
        const lim = m.cell / 2 - 0.4;
        const at = (v, mid) => Math.max(mid - lim, Math.min(mid + lim, v));
        const x = w.nx ? w.x : at(pos.x + dx * d, cc.x);
        const z = w.nx ? at(pos.z + dz * d, cc.z) : w.z;
        // direita da textura vista de frente: up × n
        const along = dx * w.nz - dz * w.nx;
        return { k: Math.abs(along) < 0.3 ? 'x' : 'a', x, y: this.game.player.floorY + 1.35, z, nx: w.nx, nz: w.nz, f: along < 0 ? 1 : 0 };
      }
      c = n;
    }
    return null;
  }

  // ---------------------------------------------------------------------------
  // Folha do mapa
  // ---------------------------------------------------------------------------
  _wasSeen(x, z) {
    const m = this.level.maze;
    const c = worldToCell(m, x, z);
    return c.x >= 0 && c.y >= 0 && c.x < m.W && c.y < m.H && !!this.seen[c.y * m.W + c.x];
  }

  /** Pontos conhecidos: [{x, z, s (símbolo), c (cor), n (nome)}] */
  landmarks() {
    const g = this.game;
    const level = this.level;
    const out = [];
    const add = (x, z, s, c, n) => this._wasSeen(x, z) && out.push({ x, z, s, c, n });
    for (const p of level.portals) {
      if (!p.position || !p.target) continue;
      const { x, z } = p.position;
      if (p.target === 'exit') add(x, z, 'S', '#1c7a3a', 'SAÍDA');
      else if (p.shelterDoor) add(x, z, 'A', '#1c7a3a', 'abrigo');
      else if (p.kind === 'elevator') add(x, z, 'E', '#2a4a8a', 'elevador');
      else if (p.kind !== 'door') add(x, z, '○', '#2a2a2a', 'passagem no chão');
      else if (p.noclip) add(x, z, '?', '#8a2a7a', 'porta deslocada');
      else add(x, z, 'P', '#5a3a1a', 'porta');
    }
    for (const v of level.vertical) {
      const at = v.spawn;
      if (at) add(at.x, at.z, v.type === 'stairs' ? '≡' : 'E', '#2a4a8a', v.type === 'stairs' ? 'escada' : 'elevador');
    }
    const cm = level.community;
    if (cm) add(cm.center.x, cm.center.z, '⌂', '#8a5a1a', `acampamento (${FACTIONS[cm.faction]?.name || '?'})`);
    const a = g.build.anchor;
    if (a && a.id === level.id && a.seed === level.seed) out.push({ x: a.x, z: a.z, s: '★', c: '#b02a1a', n: 'Marco da base' });
    return out;
  }

  /** Desenha a folha. Devolve a legenda usada [{s, c, n}]. */
  draw(canvas) {
    const k = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    const m = this.level.maze;
    k.fillStyle = '#d8cda6';
    k.fillRect(0, 0, W, H);
    k.strokeStyle = 'rgba(70,90,140,0.16)';
    k.lineWidth = 1;
    k.beginPath();
    for (let y = 18; y < H; y += 18) k.moveTo(0, y), k.lineTo(W, y);
    k.stroke();
    let x0 = m.W, y0 = m.H, x1 = -1, y1 = -1;
    for (let y = 0; y < m.H; y++) for (let x = 0; x < m.W; x++) if (this.seen[y * m.W + x]) (x0 = Math.min(x0, x)), (x1 = Math.max(x1, x)), (y0 = Math.min(y0, y)), (y1 = Math.max(y1, y));
    if (x1 < 0) return [];
    const s = Math.min(38, (W - 50) / (x1 - x0 + 1), (H - 50) / (y1 - y0 + 1));
    const ox = (W - s * (x1 - x0 + 1)) / 2 - x0 * s;
    const oy = (H - s * (y1 - y0 + 1)) / 2 - y0 * s;
    const X = (wx) => ox + (wx / m.cell) * s;
    const Y = (wz) => oy + (wz / m.cell) * s;
    // área conhecida, levemente pintada a lápis
    k.fillStyle = 'rgba(255,250,225,0.55)';
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (this.seen[y * m.W + x]) k.fillRect(ox + x * s, oy + y * s, s + 0.6, s + 0.6);
    // paredes: dois traços de caneta tremidos
    k.lineCap = 'round';
    const line = (ax, ay, bx, by, a) => {
      for (let pass = 0; pass < 2; pass++) {
        const j = (i) => jit(ax * 0.37 + i + pass * 9, by * 0.53 + i * 3.1) * Math.min(2.4, s * 0.12);
        k.strokeStyle = `rgba(34,30,48,${pass ? a * 0.45 : a})`;
        k.lineWidth = pass ? 1 : Math.max(1.2, s * 0.07);
        k.beginPath();
        k.moveTo(ax + j(1), ay + j(2));
        k.quadraticCurveTo((ax + bx) / 2 + j(3) * 1.4, (ay + by) / 2 + j(4) * 1.4, bx + j(5), by + j(6));
        k.stroke();
      }
    };
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (!this.seen[y * m.W + x]) continue;
        for (let d = 0; d < 4; d++) {
          const e = getEdge(m, x, y, d);
          if (e === OPEN) continue;
          const l = ox + x * s;
          const t = oy + y * s;
          const seg = [[l, t, l + s, t], [l, t + s, l + s, t + s], [l, t, l, t + s], [l + s, t, l + s, t + s]][d];
          line(...seg, e === FULL ? 0.9 : 0.35);
        }
      }
    }
    // marcas de giz
    k.strokeStyle = k.fillStyle = '#1f5fc4';
    k.lineWidth = Math.max(1.5, s * 0.07);
    for (const mk of this.rec.m) {
      const x = X(mk.x);
      const y = Y(mk.z);
      const r = Math.max(4, s * 0.2);
      k.beginPath();
      if (mk.k === 'x') {
        k.moveTo(x - r, y - r), k.lineTo(x + r, y + r), k.moveTo(x + r, y - r), k.lineTo(x - r, y + r);
      } else {
        const sg = mk.f ? -1 : 1;
        const vx = mk.k === 'f' ? Math.cos(mk.a) : mk.nz * sg;
        const vy = mk.k === 'f' ? -Math.sin(mk.a) : -mk.nx * sg;
        k.moveTo(x - vx * r, y - vy * r), k.lineTo(x + vx * r, y + vy * r);
        k.moveTo(x + vx * r - (vx + vy) * r * 0.7, y + vy * r - (vy - vx) * r * 0.7), k.lineTo(x + vx * r, y + vy * r), k.lineTo(x + vx * r - (vx - vy) * r * 0.7, y + vy * r - (vy + vx) * r * 0.7);
      }
      k.stroke();
    }
    // pontos conhecidos
    const legend = new Map();
    k.textAlign = 'center';
    k.textBaseline = 'middle';
    k.font = `bold ${Math.max(12, Math.min(20, s * 0.62))}px "Segoe Print", "Comic Sans MS", cursive`;
    for (const o of this.landmarks()) {
      k.fillStyle = o.c;
      k.fillText(o.s, X(o.x), Y(o.z));
      legend.set(o.s + o.n, o);
    }
    if (difficulty(this.game).mapYou) {
      const p = this.game.player;
      const x = X(p.pos.x);
      const y = Y(p.pos.z);
      const r = Math.max(6, s * 0.26);
      k.save();
      k.translate(x, y);
      k.rotate(-p.yaw);
      k.fillStyle = '#c01818';
      k.beginPath();
      k.moveTo(0, -r), k.lineTo(r * 0.7, r * 0.8), k.lineTo(0, r * 0.35), k.lineTo(-r * 0.7, r * 0.8);
      k.fill();
      k.restore();
    }
    return [...legend.values()];
  }
}
