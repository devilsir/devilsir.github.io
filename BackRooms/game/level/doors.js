// =============================================================================
// game/level/doors.js — portas DE VERDADE (sem teleporte) espalhadas pelo nível.
//   - "vãos com porta": numa passagem aberta (saída de sala ou meio de corredor)
//     ergue-se uma parede com batente e uma folha que abre com E (abre para o
//     lado oposto ao de quem empurra). Entidades e amigos abrem sozinhos ao chegar.
//   - "trancadas": portas presas na face de uma parede; só chacoalham (às vezes
//     alguém bate de volta do outro lado). Salas lacradas ganham uma delas.
// planDoors() roda antes de buildSegments (reserva arestas/células) e
// buildDoors() monta geometria, colisão e interação.
// Ajuste por bioma: biome.realDoors = { ways, locked, styles } (0 desliga).
// =============================================================================
import { SECTION_SCALE } from './helpers.js';
import * as THREE from 'three';
import { DIRS, FULL, OPEN, getEdge, inBounds, wallMount, edgeKey } from '../../engine/maze.js';
import { doorTexture } from '../../engine/textures/index.js';
import { projectWallUVs } from './helpers.js';

/** Estilo de porta "da casa" para cada bioma. */
const STYLE_FOR = { lobby: ['office', 'wood'], warehouse: ['metal'], pipes: ['metal'], substation: ['reinforced', 'metal'], office: ['office'], hotel: ['hotel'], poolrooms: ['hospital'], fun: ['party', 'wood'], archives: ['wood'], lightsout: ['metal'], mall: ['office', 'metal'], arcade: ['party'] };

const DW = 0.95; // largura do vão
const DH = 2.1; // altura do vão

/** Quantas portas e de que estilo (null = este bioma não tem). */
export function doorConfig(biome) {
  const L = biome.layout;
  if (L.type !== 'maze' || L.renderWalls === false) return null;
  const rd = biome.realDoors || {};
  const area = L.W * L.H * (biome.finite ? 1 : SECTION_SCALE * SECTION_SCALE); // seções sem fim são maiores
  return {
    ways: rd.ways ?? Math.round(area / 40),
    locked: rd.locked ?? Math.round(area / 70),
    styles: rd.styles || STYLE_FOR[biome.id] || ['wood'],
  };
}

const other = (x, y, d) => ({ x: x + DIRS[d].dx, y: y + DIRS[d].dy });
const perp = (d) => (d < 2 ? [2, 3] : [0, 1]);

/**
 * Escolhe onde vão as portas.
 * @param {(x:number,y:number)=>boolean} isBad  célula reservada/proibida
 * @param {Set<string>} skipKeys  arestas já usadas (túneis, paredes falsas…)
 */
export function planDoors(maze, rng, cfg, isBad, skipKeys) {
  const { W } = maze;
  const used = new Set();
  const near = (x, y) => {
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (used.has(`${x + dx},${y + dy}`)) return true;
    return false;
  };
  const ok = (c) => inBounds(maze, c.x, c.y) && !maze.solid[c.y * W + c.x] && !maze.sealed?.[c.y * W + c.x] && !isBad(c.x, c.y);
  const take = (list, n, out) => {
    while (n > 0 && list.length) {
      const e = list.splice(Math.floor(rng() * list.length), 1)[0];
      const b = other(e.x, e.y, e.d);
      if (near(e.x, e.y) || near(b.x, b.y)) continue;
      used.add(`${e.x},${e.y}`);
      used.add(`${b.x},${b.y}`);
      out.push({ ...e, key: edgeKey(maze, e.x, e.y, e.d) });
      n--;
    }
  };
  // 1) saídas de salas com poucas saídas → a porta leva a um quarto
  const roomEdges = [];
  for (const r of maze.rooms) {
    if (r.exits !== 'one' && r.exits !== 'few') continue;
    for (let y = r.y0; y < r.y0 + r.h; y++) {
      for (let x = r.x0; x < r.x0 + r.w; x++) {
        for (let d = 0; d < 4; d++) {
          const b = other(x, y, d);
          if (b.x >= r.x0 && b.x < r.x0 + r.w && b.y >= r.y0 && b.y < r.y0 + r.h) continue;
          if (getEdge(maze, x, y, d) !== OPEN || !ok({ x, y }) || !ok(b)) continue;
          roomEdges.push({ x: b.x, y: b.y, d: d ^ 1, room: true }); // do corredor para a sala
        }
      }
    }
  }
  // 2) meio de corredores retos (paredes dos dois lados nas duas células)
  const corridor = [];
  for (let y = 0; y < maze.H; y++) {
    for (let x = 0; x < W; x++) {
      for (const d of [1, 3]) {
        const b = other(x, y, d);
        if (!ok({ x, y }) || !ok(b) || getEdge(maze, x, y, d) !== OPEN) continue;
        if (maze.isRoom[y * W + x] || maze.isRoom[b.y * W + b.x]) continue;
        const [p0, p1] = perp(d);
        if ([getEdge(maze, x, y, p0), getEdge(maze, x, y, p1), getEdge(maze, b.x, b.y, p0), getEdge(maze, b.x, b.y, p1)].every((v) => v === FULL)) corridor.push({ x, y, d });
      }
    }
  }
  const ways = [];
  take(roomEdges, Math.ceil(cfg.ways * 0.6), ways);
  take(corridor, cfg.ways - ways.length, ways);
  // 3) trancadas: na face de uma parede; salas lacradas primeiro
  const sealedFaces = [];
  const faces = [];
  for (let y = 0; y < maze.H; y++) {
    for (let x = 0; x < W; x++) {
      if (!ok({ x, y })) continue;
      for (let d = 0; d < 4; d++) {
        const b = other(x, y, d);
        if (!inBounds(maze, b.x, b.y) || getEdge(maze, x, y, d) !== FULL) continue;
        const k = edgeKey(maze, x, y, d);
        if (skipKeys.has(k) || maze.thick?.has(k)) continue;
        (maze.sealed?.[b.y * W + b.x] ? sealedFaces : faces).push({ x, y, d });
      }
    }
  }
  const locked = [];
  take(sealedFaces, Math.min(sealedFaces.length, Math.ceil(cfg.locked / 2)), locked);
  take(faces, cfg.locked - locked.length, locked);
  for (const l of locked) skipKeys.add(l.key);
  return { ways, locked, cells: used };
}

/** Folha + batente (origem no centro do vão, no chão; folha na dobradiça em -x). */
export function leafModel(style, M, disposables, frameDepth) {
  const g = new THREE.Group();
  const tex = doorTexture(style, '');
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, metalness: style === 'metal' || style === 'reinforced' ? 0.4 : 0.05 });
  disposables.push(tex, mat);
  const frameMat = style === 'hotel' ? M.gold : style === 'party' ? M.balloons[1] : style === 'wood' ? M.darkWood : M.metal;
  const box = new THREE.BoxGeometry(1, 1, 1);
  disposables.push(box);
  for (const sx of [-(DW / 2 + 0.04), DW / 2 + 0.04]) {
    const j = new THREE.Mesh(box, frameMat);
    j.scale.set(0.08, DH + 0.08, frameDepth);
    j.position.set(sx, (DH + 0.08) / 2, 0);
    g.add(j);
  }
  const head = new THREE.Mesh(box, frameMat);
  head.scale.set(DW + 0.16, 0.08, frameDepth);
  head.position.set(0, DH + 0.04, 0);
  g.add(head);
  const hinge = new THREE.Group();
  hinge.position.set(-DW / 2, 0, 0);
  const slab = new THREE.Mesh(box, [frameMat, frameMat, frameMat, frameMat, mat, mat]);
  slab.scale.set(DW - 0.02, DH - 0.01, 0.045);
  slab.position.set(DW / 2, DH / 2, 0);
  slab.castShadow = true;
  slab.receiveShadow = true;
  hinge.add(slab);
  for (const z of [0.04, -0.04]) {
    const knob = new THREE.Mesh(box, style === 'hotel' || style === 'wood' ? M.gold : M.chrome);
    knob.scale.set(0.12, 0.03, 0.03);
    knob.position.set(DW - 0.13, 1.0, z);
    hinge.add(knob);
  }
  g.add(hinge);
  return { group: g, hinge };
}

/** Centro da aresta (x,y,d) e rotação para alinhar o eixo X local com a aresta. */
function edgeFrame(maze, x, y, d) {
  const c = maze.cell;
  if (d === 0) return { x: (x + 0.5) * c, z: y * c, rot: 0 };
  if (d === 1) return { x: (x + 0.5) * c, z: (y + 1) * c, rot: 0 };
  if (d === 2) return { x: x * c, z: (y + 0.5) * c, rot: Math.PI / 2 };
  return { x: (x + 1) * c, z: (y + 0.5) * c, rot: Math.PI / 2 };
}

/**
 * Monta as portas planejadas.
 * @param {object} o  { level, maze, collision, wallMat, M, uMeters, height, rng, styles }
 */
export function buildDoors(plan, o) {
  const { level, maze, collision, wallMat, M, uMeters, height, rng } = o;
  const T = maze.wallT;
  const cell = maze.cell;
  const dis = level.disposables;
  const pickStyle = () => o.styles[Math.floor(rng() * o.styles.length)];
  const doors = [];

  // ---- vãos com porta (passáveis) ---------------------------------------------
  const sideLen = cell / 2 + T / 2 - DW / 2 - 0.08;
  const sideX = DW / 2 + 0.08 + sideLen / 2;
  const wallGeo = (len, h, xoff, yc) => projectWallUVs(new THREE.BoxGeometry(len, h, T).translate(xoff, yc, 0), uMeters, height, 0);
  const geoL = wallGeo(sideLen, height, -sideX, height / 2);
  const geoR = wallGeo(sideLen, height, sideX, height / 2);
  const geoTop = wallGeo(DW + 0.16, height - DH - 0.08, 0, DH + 0.08 + (height - DH - 0.08) / 2);
  dis.push(geoL, geoR, geoTop);
  for (const w of plan.ways) {
    const f = edgeFrame(maze, w.x, w.y, w.d);
    const g = new THREE.Group();
    g.position.set(f.x, 0, f.z);
    g.rotation.y = f.rot;
    for (const geo of [geoL, geoR, geoTop]) {
      const m = new THREE.Mesh(geo, wallMat);
      m.castShadow = m.receiveShadow = true;
      g.add(m);
    }
    const leaf = leafModel(pickStyle(), M, dis, T + 0.05);
    g.add(leaf.group);
    level.group.add(g);
    // colisão: as duas paredes laterais + a folha fechada
    const along = f.rot === 0;
    const box = (a0, a1, t) => (along ? { minX: f.x + a0, maxX: f.x + a1, minZ: f.z - t, maxZ: f.z + t } : { minX: f.x - t, maxX: f.x + t, minZ: f.z + a0, maxZ: f.z + a1 });
    collision.addBox(box(-cell / 2 - T / 2, -DW / 2, T / 2));
    collision.addBox(box(DW / 2, cell / 2 + T / 2, T / 2));
    const leafBox = collision.addBox({ ...box(-DW / 2, DW / 2, 0.06), door: true });
    const door = { kind: 'way', x: f.x, z: f.z, rot: f.rot, hinge: leaf.hinge, open: 0, target: 0, leafBox, room: !!w.room };
    doors.push(door);
    level.interactables.push({
      position: new THREE.Vector3(f.x, 1.2, f.z),
      radius: 1.8,
      facing: 0.3,
      label: () => (door.target ? 'Fechar a porta' : 'Abrir a porta'),
      action: (g2) => toggle(door, g2, g2.player.pos),
    });
  }

  // ---- trancadas (na face da parede) -------------------------------------------
  for (const l of plan.locked) {
    const m = wallMount(maze, l.x, l.y, l.d);
    const leaf = leafModel(pickStyle(), M, dis, 0.07);
    leaf.group.position.set(m.x + m.nx * 0.03, 0, m.z + m.nz * 0.03);
    leaf.group.rotation.y = Math.atan2(m.nx, m.nz);
    level.group.add(leaf.group);
    const pos = new THREE.Vector3(m.x + m.nx * 0.3, 1.2, m.z + m.nz * 0.3);
    let tries = 0;
    let lastG = null; // label() não recebe o jogo; guardado na 1ª tentativa
    level.interactables.push({
      position: pos,
      radius: 1.7,
      facing: 0.4,
      label: () => (opened ? 'Porta arrombada (só parede atrás)' : tries && lastG?.inventory.has('crowbar') ? 'Arrombar com o pé de cabra' : tries ? 'Trancada' : 'Abrir a porta'),
      action: (g2) => {
        lastG = g2;
        if (opened) return;
        if (tries && g2.inventory.has('crowbar')) return pry(g2);
        tries++;
        g2.audio.doorRattle?.(pos);
        leaf.hinge.rotation.y = 0.03;
        setTimeout(() => (leaf.hinge.rotation.y = 0), 120);
        g2.toast(tries > 2 ? 'Não abre. Nunca vai abrir.' : 'Está trancada.', 2);
        // às vezes, alguém do outro lado responde
        if (rng() < 0.15) setTimeout(() => g2.world.current === level && g2.audio.knock(pos), 1400 + rng() * 1500);
      },
    });
    // pé de cabra: a porta cede — atrás dela há um vão de armário com alguma coisa
    let opened = false;
    const pry = (g2) => {
      opened = true;
      g2.audio.playSample?.('metal_bang', { pos, gain: 0.5, rate: 0.9, duration: 0.6 });
      g2.audio.doorOpen?.(pos, 'wood');
      g2.makeNoise(pos.x, pos.z, 14);
      leaf.hinge.rotation.y = 0.5;
      const loot = ['scrap', 'battery', 'ration', 'almond_water', 'matches', 'lighter', 'cereal_bar', 'rope', 'flare', 'ammo', 'iron', 'copper', 'tape', 'pipe', 'bat'];
      const id = loot[Math.floor(Math.random() * loot.length)];
      if (level.addPickup) level.addPickup(id, pos.clone().setY(0.01));
      g2.toast('A fechadura estoura. Atrás da porta, só um vão raso — e alguma coisa largada no chão.', 3.5);
    };
  }

  // ---- animação + quem chega perto abre (entidades, NPCs, amigos) ---------------
  const _v = new THREE.Vector3();
  level.updates.push((dt, game) => {
    const movers = [];
    for (const e of level.entities || []) movers.push(e.pos);
    for (const n of level.npcs || []) if (n.pos) movers.push(n.pos);
    for (const m of game.party?.members || []) if (m.pos) movers.push(m.pos);
    for (const d of doors) {
      if (!d.target) {
        for (const p of movers) {
          if (Math.hypot(p.x - d.x, p.z - d.z) < 1.15) {
            toggle(d, game, p);
            break;
          }
        }
      }
      const goal = d.target;
      if (d.open !== goal) {
        d.open += Math.sign(goal - d.open) * Math.min(Math.abs(goal - d.open), dt * 2.6);
        d.hinge.rotation.y = d.open;
      }
    }
  });

  function toggle(d, game, from) {
    _v.set(Math.sin(d.rot), 0, Math.cos(d.rot)); // eixo Z local (normal da parede) no mundo
    const side = (from.x - d.x) * _v.x + (from.z - d.z) * _v.z;
    if (d.target) {
      if (Math.hypot(game.player.pos.x - d.x, game.player.pos.z - d.z) < 0.55) return; // não fecha em cima de você
      d.target = 0;
      collision.boxes[d.leafBox].disabled = false;
      game.audio.doorLatch?.({ x: d.x, y: 1.2, z: d.z });
    } else {
      d.target = side >= 0 ? 1.5 : -1.5; // abre para longe de quem empurra
      collision.boxes[d.leafBox].disabled = true;
      game.audio.doorOpen?.({ x: d.x, y: 1.2, z: d.z }, 'wood');
    }
  }
  level.realDoors = doors;
  return doors;
}
