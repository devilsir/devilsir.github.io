// =============================================================================
// game/level/build.js — buildLevel(): grade → texturas → paredes/piso/teto → luzes → decoração → portais → loot → NPCs/comunidades → móveis → entidades
// (extraído de game/levelgen.js)
// =============================================================================
import * as THREE from 'three';
import { BIOMES, DOOR_STYLE_TARGET } from '../biomes.js';
import { generateMaze, openGrid, buildSegments, CollisionWorld, cellCenter, wallMount, passable, getEdge, FULL, DIRS, DIR_YAW, bfs, findPath, fullSides, worldToCell, deadEnds } from '../../engine/maze.js';
import { createSurface, lightPanelTexture, mulberry32, markTexture, signTexture, PANEL_OFFSET, disposeTextures } from '../../engine/textures/index.js';
import * as P from '../props/index.js';
import { createPickupModel, ITEMS } from '../items.js';
import { createNPC } from '../npc/index.js';
import { spawnStalker } from '../entities.js';
import { addTraps } from '../traps.js';
import { addLivingWindows } from '../windows.js';
import { addFacelings } from '../facelings.js';
import { addRats } from '../rats.js';
import { NOTES, codeNote, RADIO_MESSAGES } from '../lore.js';
import { planPassages, buildPassage, addHideSpots, addFloorNoclips, worldBox } from '../stealth.js';
import { planThickWalls } from './thick-walls.js';
import { thickenTunnels, planHalfWalls, buildHalfWalls, planPits, buildPits } from './features.js';
import { spawnResourceNodes } from '../building/index.js';
import { Level } from './level.js';
import { doorConfig, planDoors, buildDoors } from './doors.js';
import { isEndless, applySectionBorders, buildSeamStubs, addSectionTrigger } from './sections.js';
import { planVertical } from './floors.js';
import { holeConfig, planHoles, buildHoles } from './holes.js';
import { buildVertical, verticalEdgeKeys } from './lifts.js';
import { populateCommunities } from '../factions/community.js';
import { makeController } from '../factions/behavior.js';
import { furnishLevel } from '../furniture/index.js';
import { registerBreakables } from '../furniture/breakable.js';
import { difficulty } from '../difficulty.js';
import { mut } from '../mutators.js';
import { tameEmissive, LIGHT_POWER, LIGHT_RANGE, addMacroVariation, alignTiles, edgeKeyFor, falseWallMaterial, farCell, fixtureGeometry, makeLayout, projectWallUVs, straightRun, tmpColor } from './helpers.js';

// ---------------------------------------------------------------------------
// Construção
// ---------------------------------------------------------------------------
/**
 * @param {object} game
 * @param {string} id  id do bioma
 * @param {{seed:number, variant?:string, quality:object, section?:{base:number,sx:number,sy:number}}} opts
 */
export function buildLevel(game, id, { seed, variant, quality, section, preview = false }) {
  const biome = BIOMES[id];
  const level = new Level(biome, seed, variant);
  const rng = mulberry32(seed ^ 0x51f15e);
  const maze = makeLayout(biome, seed, rng);
  // nível sem fim: costuras nas bordas levam às seções vizinhas (game/level/sections.js)
  if (isEndless(biome)) {
    level.section = section || { base: seed, sx: 0, sy: 0 };
    applySectionBorders(maze, level.section, biome.layout);
  }
  const collision = new CollisionWorld(maze);
  level.maze = maze;
  level.collision = collision;
  const { cell, height } = maze;
  const group = level.group;
  const L = biome.layout;
  const S = quality.texSize;
  const aniso = quality.anisotropy;

  // ---- Texturas e materiais base ----------------------------------------------
  const uMeters = cell / 2;
  const [wk, wo] = biome.surfaces.wall;
  const wallTex = createSurface(wk, { ...wo, aspect: Math.min(3, height / uMeters) }, S, seed + 1, aniso);
  const [fk, fo, fm] = biome.surfaces.floor;
  const floorTex = createSurface(fk, fo, fo?.soft ? Math.round(S * 4 / 3) : S, seed + 2, aniso);
  const floorRep = cell / fm;
  for (const t of Object.values(floorTex)) t.repeat.set(floorRep, floorRep);
  let ceilTex = null;
  if (biome.surfaces.ceiling && L.ceiling !== false) {
    const [ck, co, cm] = biome.surfaces.ceiling;
    ceilTex = createSurface(ck, co, S, seed + 3, aniso);
    const rep = cm === 'cell' ? 1 : cell / cm;
    for (const t of Object.values(ceilTex)) t.repeat.set(rep, rep);
  }
  level.disposables.push(wallTex, floorTex, ceilTex);
  const std = (tex, ns = 0.7, extra = {}) =>
    new THREE.MeshStandardMaterial({ map: tex.map, roughnessMap: tex.roughnessMap, normalMap: tex.normalMap, normalScale: new THREE.Vector2(ns, ns), roughness: 1, metalness: 0, ...extra });
  const wallMat = std(wallTex, wk === 'books' ? 1.2 : 0.7, { metalness: wk === 'metal' ? 0.35 : 0 });
  const floorMat = std(floorTex, fk === 'carpet' ? (fo?.soft ? 0.8 : 1.1) : 0.8, { metalness: fo?.grate ? 0.4 : 0 });
  if (fo?.macro) addMacroVariation(floorMat, fo.macro);
  alignTiles(floorMat, floorRep, cell, -1);
  const ceilMat = ceilTex ? std(ceilTex, 0.6) : null;
  if (ceilMat) alignTiles(ceilMat, ceilTex.map.repeat.x, cell, 1);
  level.disposables.push(wallMat, floorMat, ceilMat);
  const M = P.createPropMaterials();
  level.M = M;
  level.voidMat = P.createVoidMaterial();
  level.windowMat = P.createWindowMaterial();
  level.disposables.push(level.voidMat, level.windowMat);
  const batch = new P.PropBatch();
  const dummy = new THREE.Object3D();

  const instancedOne = (geo, mat, items, place, shadow = true) => {
    const mesh = new THREE.InstancedMesh(geo, mat, Math.max(1, items.length));
    mesh.count = items.length;
    items.forEach((it, i) => {
      place(dummy, it);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
    mesh.castShadow = shadow;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };
  /** Paredes, piso e teto em blocos de ~16 m: fora da vista não desenha, e o que está perto tampa o resto. */
  const instanced = (geo, mat, items, place, shadow = true) => {
    if (items.length < 40) return void instancedOne(geo, mat, items, place, shadow);
    const blocks = new Map();
    for (const it of items) {
      place(dummy, it);
      const k = Math.floor(dummy.position.x / 16) + Math.floor(dummy.position.z / 16) * 1000;
      if (!blocks.has(k)) blocks.set(k, []);
      blocks.get(k).push(it);
    }
    for (const list of blocks.values()) instancedOne(geo, mat, list, place, shadow);
  };

  // ---- Células, reservas e spawn ------------------------------------------------
  const openCells = [];
  // salas lacradas (sem saída) ficam de fora: nada nasce onde não se chega
  for (let y = 0; y < maze.H; y++) for (let x = 0; x < maze.W; x++) if (!maze.solid[y * maze.W + x] && !maze.sealed?.[y * maze.W + x]) openCells.push({ x, y });
  const reserved = new Set();
  const key = (x, y) => `${x},${y}`;
  let spawnCell;
  if (biome.spawn) spawnCell = { x: biome.spawn.cell[0], y: biome.spawn.cell[1] };
  else {
    // entre as ~30 células mais centrais, a que tem a vista reta mais longa
    const central = openCells
      .map((c) => ({ ...c, d: Math.hypot(c.x - maze.W / 2, c.y - maze.H / 2) + rng() * 2 }))
      .sort((a, b) => a.d - b.d)
      .slice(0, 30);
    let best = null;
    for (const c of central) {
      const run = Math.max(...[0, 1, 2, 3].map((d) => straightRun(maze, c.x, c.y, d)));
      if (!best || run > best.run) best = { ...c, run };
    }
    spawnCell = best;
  }
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) reserved.add(key(spawnCell.x + dx, spawnCell.y + dy));
  for (const s of maze.seams || []) reserved.add(key(s.x, s.y)); // costuras ficam vazias
  const distFromSpawn = bfs(maze, spawnCell.x, spawnCell.y);
  let maxDist = 0;
  for (const d of distFromSpawn) maxDist = Math.max(maxDist, d);

  // ---- Andares: escadas (becos) e elevadores (paredes) — game/level/floors.js ---
  const vplan = level.section && biome.vertical ? planVertical(maze, level.section, biome.vertical, { isReserved: (x, y) => reserved.has(key(x, y)), reserve: (x, y) => reserved.add(key(x, y)), dist: distFromSpawn }) : null;
  const vKeys = verticalEdgeKeys(maze, vplan);

  // ---- Terreno: piscinas fundas e salas alagadas (Poolrooms) -------------------
  let floorY = null;
  let minFloor = 0;
  if (biome.terrain) {
    floorY = biome.terrain({ maze, rng, openCells, isReserved: (x, y) => reserved.has(key(x, y)), reserve: (x, y) => reserved.add(key(x, y)), spawnCell });
    for (const v of floorY) minFloor = Math.min(minFloor, v);
    level.floorY = floorY;
  }
  const wallH = height - minFloor;
  const wallCY = (height + minFloor) / 2;

  // ---- Segmentos de parede e paredes instáveis ---------------------------------
  // alguns trechos de parede ficam grossos (RNG próprio: não muda o resto do nível)
  planThickWalls(maze, mulberry32(seed ^ 0x7417c), L);
  // estruturas extras do bioma: muretas dentro das salas e salas com poços no chão
  const F = biome.features || {};
  const halfKeys = L.renderWalls === false ? new Set() : planHalfWalls(maze, mulberry32(seed ^ 0x4a1f), F.halfWalls || 0, spawnCell);
  const pitCells = planPits(maze, mulberry32(seed ^ 0x9177), F.pits || 0, (x, y) => reserved.has(key(x, y)));
  for (const i of pitCells) reserved.add(key(i % maze.W, Math.floor(i / maze.W)));
  // buracos abertos no chão (queda sem fim / andares abaixo / outro nível) — game/level/holes.js
  const holePlan = planHoles(maze, mulberry32(seed ^ 0x401e5), holeConfig(biome, !!level.section), {
    isReserved: (x, y) => reserved.has(key(x, y)),
    reserve: (x, y) => reserved.add(key(x, y)),
    dist: distFromSpawn,
    floorY,
    sf: level.section?.sf || 0,
    minFloor: biome.vertical?.floors?.[0] ?? 0,
  });
  const holeCells = new Set(holePlan.map((h) => h.y * maze.W + h.x));
  const falseKeys = new Set();
  const wantFalse = biome.portals.falseWalls || 0;
  if (wantFalse && L.renderWalls !== false) {
    const cands = [];
    for (const c of openCells) {
      if (reserved.has(key(c.x, c.y)) || distFromSpawn[c.y * maze.W + c.x] < 4) continue;
      for (const d of fullSides(maze, c.x, c.y)) {
        const nx = c.x + DIRS[d].dx;
        const ny = c.y + DIRS[d].dy;
        if (nx < 0 || ny < 0 || nx >= maze.W || ny >= maze.H) continue; // borda externa não
        const k = edgeKeyFor(maze, c.x, c.y, d);
        if (!halfKeys.has(k) && !vKeys.has(k)) cands.push({ c, d, k });
      }
    }
    for (let i = 0; i < wantFalse && cands.length; i++) {
      const pick = cands.splice(Math.floor(rng() * cands.length), 1)[0];
      falseKeys.add(pick.k);
    }
  }
  // túneis baixos e passagens secretas (só o jogador passa)
  const skipKeys = new Set([...falseKeys, ...halfKeys, ...vKeys]);
  const passageKeys = L.renderWalls === false ? new Map() : planPassages(maze, rng, biome.stealth || {}, (x, y) => reserved.has(key(x, y)) || distFromSpawn[y * maze.W + x] < 2, skipKeys);
  // o túnel atravessa uma parede grossa (o duto não sai da parede como uma caixa)
  thickenTunnels(maze, passageKeys, skipKeys);
  // portas de verdade (abrem/fecham ou trancadas) — game/level/doors.js
  const doorCfg = doorConfig(biome);
  const doorPlan = doorCfg ? planDoors(maze, mulberry32(seed ^ 0xd00f), doorCfg, (x, y) => reserved.has(key(x, y)) || distFromSpawn[y * maze.W + x] < 2, skipKeys) : null;
  if (doorPlan) for (const c of doorPlan.cells) reserved.add(c);
  const segs = buildSegments(maze);
  const passageSegs = [];
  const halfSegs = [];
  const fullSegs = [];
  const partSegs = [];
  const falseSegs = [];
  for (const s of segs) {
    if (passageKeys.has(s.key)) {
      passageSegs.push(s);
      continue;
    }
    if (halfKeys.has(s.key)) {
      halfSegs.push(s);
      collision.addBox({ ...s.box, blocksSight: false, top: 1.05 }); // dá para ver (e pular) por cima
      continue;
    }
    const isFalse = falseKeys.has(s.key);
    const bi = collision.addBox({ ...s.box });
    if (isFalse) falseSegs.push({ ...s, boxIndex: bi });
    else if (s.kind === 'full') fullSegs.push(s);
    else partSegs.push(s);
  }
  for (const p of maze.pillars) {
    const h = maze.pillarSize / 2;
    collision.addBox({ minX: p.x - h, maxX: p.x + h, minZ: p.z - h, maxZ: p.z + h });
  }
  if (L.renderWalls !== false) {
    const T = maze.wallT;
    const fullGeo = projectWallUVs(new THREE.BoxGeometry(cell + T, wallH, T), uMeters, height, wallCY);
    // uma geometria por espessura (paredes grossas: game/level/thick-walls.js)
    const geoByThick = new Map([[T, fullGeo]]);
    const fullGeoFor = (t) => {
      if (!geoByThick.has(t)) geoByThick.set(t, projectWallUVs(new THREE.BoxGeometry(cell + T, wallH, t), uMeters, height, wallCY));
      return geoByThick.get(t);
    };
    const partGeo = projectWallUVs(new THREE.BoxGeometry(maze.partialLen + T, wallH, T), uMeters, height, wallCY);
    let pillarGeo;
    if (L.roundPillars) {
      // colunas cilíndricas de azulejo (Poolrooms)
      const r = maze.pillarSize * 0.62;
      pillarGeo = new THREE.CylinderGeometry(r, r, wallH, 28, 1, true);
      const pos = pillarGeo.attributes.position;
      const uv = pillarGeo.attributes.uv;
      for (let i = 0; i < pos.count; i++) uv.setXY(i, (Math.atan2(pos.getZ(i), pos.getX(i)) * r) / uMeters, (pos.getY(i) + wallCY) / height);
      uv.needsUpdate = true;
    } else pillarGeo = projectWallUVs(new THREE.BoxGeometry(maze.pillarSize, wallH, maze.pillarSize), uMeters, height, wallCY);
    const place = (d, s) => {
      d.position.set(s.x, wallCY, s.z);
      d.rotation.set(0, s.rot, 0);
    };
    const byThick = new Map();
    for (const s of fullSegs) {
      if (!byThick.has(s.thick)) byThick.set(s.thick, []);
      byThick.get(s.thick).push(s);
    }
    for (const [t, list] of byThick) instanced(fullGeoFor(t), wallMat, list, place);
    instanced(partGeo, wallMat, partSegs, place);
    instanced(pillarGeo, wallMat, maze.pillars, (d, p) => {
      d.position.set(p.x, wallCY, p.z);
      d.rotation.set(0, 0, 0);
    });
    if (halfSegs.length) {
      const railMat = new THREE.MeshStandardMaterial({ color: 0xb5803e, roughness: 0.45 });
      level.disposables.push(railMat);
      buildHalfWalls(batch, halfSegs, wallMat, railMat, { uMeters, height, wallT: T });
    }
    if (falseSegs.length) {
      const fwMat = falseWallMaterial(wallMat, level.uTime);
      level.disposables.push(fwMat);
      for (const s of falseSegs) instanced(fullGeoFor(s.thick).clone(), fwMat, [s], place);
      for (const s of falseSegs) {
        const w = { center: new THREE.Vector3(s.x, 1.5, s.z), boxIndex: s.boxIndex, touch: 0, loop: game.audio.loopEmitter({ x: s.x, y: 1.5, z: s.z }, { freq: 97 + Math.random() * 20, gain: 0.25 }) };
        level.falseWalls.push(w);
        level.loops.push(w.loop);
      }
    }
  }

  if (doorPlan) buildDoors(doorPlan, { level, maze, collision, wallMat, M, uMeters, height, rng: mulberry32(seed ^ 0xd00e), styles: doorCfg.styles });

  // ---- Piso e teto ---------------------------------------------------------------
  const floorGeo = new THREE.PlaneGeometry(cell, cell).rotateX(-Math.PI / 2);
  const allCells = [];
  for (let y = 0; y < maze.H; y++) for (let x = 0; x < maze.W; x++) allCells.push({ x, y });
  const fy = (c) => (floorY ? floorY[c.y * maze.W + c.x] : 0);
  const deepCells = floorY ? allCells.filter((c) => fy(c) < -0.6) : [];
  const dryCells = floorY ? allCells.filter((c) => fy(c) >= -0.6) : allCells;
  // células com poços: o piso delas é montado em pedaços (buildPits)
  // (e as escadas: o lance que desce abre um buraco — o patamar é montado em game/props/lifts.js)
  const noFloor = vplan?.noFloor;
  const solidFloor = pitCells.size || noFloor?.size || holeCells.size ? dryCells.filter((c) => !pitCells.has(c.y * maze.W + c.x) && !noFloor?.has(c.y * maze.W + c.x) && !holeCells.has(c.y * maze.W + c.x)) : dryCells;
  instanced(floorGeo, floorMat, solidFloor, (d, c) => {
    d.position.set((c.x + 0.5) * cell, fy(c), (c.y + 0.5) * cell);
    d.rotation.set(0, 0, 0);
  }, false);
  buildPits(batch, collision, maze, pitCells, floorMat, level.disposables);
  level.holes = buildHoles(holePlan, { level, batch, maze, collision, floorMat, M, height, uMeters, game, rng: mulberry32(seed ^ 0x401e6) });
  if (deepCells.length) {
    // fundo das piscinas: azulejo turquesa
    const [pk, po, pm] = biome.surfaces.poolFloor || biome.surfaces.floor;
    const poolTex = createSurface(pk, po, S, seed + 4, aniso);
    for (const t of Object.values(poolTex)) t.repeat.set(cell / pm, cell / pm);
    const poolMat = std(poolTex, 0.6);
    level.disposables.push(poolTex, poolMat);
    level.poolFloorMat = poolMat;
    instanced(floorGeo, poolMat, deepCells, (d, c) => {
      d.position.set((c.x + 0.5) * cell, fy(c), (c.y + 0.5) * cell);
      d.rotation.set(0, 0, 0);
    }, false);
  }
  if (ceilMat) {
    const ceilGeo = new THREE.PlaneGeometry(cell, cell).rotateX(Math.PI / 2);
    instanced(ceilGeo, ceilMat, allCells, (d, c) => {
      d.position.set((c.x + 0.5) * cell, height, (c.y + 0.5) * cell);
      d.rotation.set(0, 0, 0);
    }, false);
  }

  buildSeamStubs(level, maze, { wall: wallMat, floor: floorMat, ceil: ceilMat });
  addSectionTrigger(level);

  // ---- Luminárias por célula ------------------------------------------------------
  const LC = biome.lights;
  const baseColor = new THREE.Color(LC.color);
  const emissive = tameEmissive(new THREE.Color(...LC.emissive));
  const addFixture = (f) => {
    const style = f.style ?? LC.style;
    const roll = Math.random();
    const type = f.type ?? (roll < LC.dead ? 'dead' : roll < LC.dead + LC.flicker ? 'flicker' : 'normal');
    const y = f.y ?? (style === 'panel' || style === 'skylight' ? height - 0.012 : style === 'emergency' ? height - 0.02 : height - (LC.drop || 0.5));
    level.fixtures.push({
      x: f.x,
      y,
      z: f.z,
      ly: f.ly ?? (style === 'panel' || style === 'skylight' ? height - 0.35 : y - 0.12),
      style,
      type,
      level: type === 'dead' ? 0 : 1,
      cur: type === 'dead' ? 0 : 1,
      shown: -1,
      timer: Math.random() * 5,
      burst: 0,
      crackleCooldown: 0,
      forceUntil: 0,
      forceLevel: 0,
      color: f.color ? new THREE.Color(f.color) : baseColor.clone(),
      emissive: f.emissive ? tameEmissive(new THREE.Color(...f.emissive)) : emissive.clone(),
      intensityMul: f.intensityMul || 1,
      size: f.size, // largura do reflexo no chão (game/reflections.js)
      sensitive: f.sensitive ?? Math.random() < 0.22, // reagem (ficam vermelhas / apagam) com entidades perto
      dying: 0,
    });
  };
  if (LC.style !== 'none') {
    for (const c of openCells) {
      if (maze.seam?.[c.y * maze.W + c.x]) continue; // costura: corredor escuro
      const room = maze.isRoom[c.y * maze.W + c.x];
      let on;
      if (LC.every) on = c.y % LC.every === 0;
      else on = rng() < (room ? LC.roomChance ?? LC.chance : LC.chance);
      if (!on) continue;
      const cc = cellCenter(maze, c.x, c.y);
      if (LC.style === 'panel') addFixture({ x: c.x * cell + PANEL_OFFSET.x * cell, z: c.y * cell + PANEL_OFFSET.z * cell });
      else addFixture({ x: cc.x, z: cc.z });
    }
  }

  // ---- Contexto do decorador ----------------------------------------------------
  const decorBreakables = [];
  const ctx = {
    maze,
    rng,
    biome,
    spawnCell,
    dist: distFromSpawn,
    segs: { full: fullSegs, part: partSegs }, // paredes, para quem desenha as próprias (cavernas, sebes)
    variant,
    group,
    batch,
    M,
    game,
    renderer: game.renderer,
    audio: game.audio,
    sprite: game.sprite,
    voidMat: level.voidMat,
    windowMat: level.windowMat,
    openCells,
    roomCells: openCells.filter((c) => maze.isRoom[c.y * maze.W + c.x]),
    lootSpots: [],
    disposables: level.disposables,
    cellCenter: (x, y) => cellCenter(maze, x, y),
    mounts: (x, y) => fullSides(maze, x, y).filter((d) => !skipKeys.has(edgeKeyFor(maze, x, y, d)) && !passageKeys.has(edgeKeyFor(maze, x, y, d))).map((d) => ({ ...wallMount(maze, x, y, d), dir: d, cx: x, cy: y })),
    mountAt: (x, y, d) => ({ ...wallMount(maze, x, y, d), dir: d, cx: x, cy: y }),
    corner: (x, y, k, inset) => {
      const cc = cellCenter(maze, x, y);
      const h = cell / 2 - inset;
      return { x: cc.x + (k & 1 ? h : -h), z: cc.z + (k & 2 ? h : -h) };
    },
    isReserved: (x, y) => reserved.has(key(x, y)),
    isSealed: (x, y) => !!maze.sealed?.[y * maze.W + x], // sala lacrada: ninguém entra, não vale decorar
    reserve: (x, y) => reserved.add(key(x, y)),
    addBox: (b, { sight = true } = {}) => collision.addBox({ ...b, blocksSight: sight }),
    fits: (...boxes) => collision.fits(boxes), // perguntar antes de pôr móvel no caminho
    addFixture,
    addLight: (l) => {
      l.distance *= LIGHT_RANGE;
      l.intensity *= LIGHT_POWER;
      group.add(l);
      level.lights.push(l);
    },
    collision,
    floorY,
    wallMat,
    floorMat,
    uMeters,
    level,
    preview,
    worldBox: (minX, maxX, minY, maxY, minZ, maxZ) => worldBox(minX, maxX, minY, maxY, minZ, maxZ, uMeters, height),
    addPortal: (spec) => addPortal(spec),
    addInteractable: (i) => level.interactables.push(i),
    onUpdate: (fn) => level.updates.push(fn),
    breakable: (meta, fn) => {
      const item = {
        t: { x: meta.x, y: meta.y || 0, z: meta.z, s: meta.s || 1 },
        d: { w: meta.w || 1, d: meta.d || 1, h: meta.h || 0.8 },
        name: meta.name,
        yields: meta.yields,
        box: meta.box ?? null,
        boxes: meta.boxes || null,
        groupBox: meta.groupBox || null,
        sturdy: meta.sturdy,
        entityBreak: meta.entityBreak,
        radius: meta.radius,
        facing: meta.facing,
        onBreak: meta.onBreak,
      };
      const prev = batch.tag;
      batch.tag = item;
      let res;
      try {
        res = fn(item);
      } finally {
        batch.tag = prev;
      }
      decorBreakables.push(item);
      return { item, res };
    },
  };

  // ---- Portais -------------------------------------------------------------------
  function addPortal(spec) {
    const portal = { ...spec, opening: false, openT: 0, fired: false, id: level.portals.length };
    let model = null;
    if (spec.kind === 'door') {
      model = P.doorModel(spec.style, spec.label || '', spec.mount, level.voidMat, M, level.disposables);
      portal.position = new THREE.Vector3(spec.mount.x + spec.mount.nx * 0.45, 1.2, spec.mount.z + spec.mount.nz * 0.45);
      if (spec.sign) {
        const isExit = spec.exitSign;
        const sm = M.sign(isExit ? 'EXIT' : spec.label, isExit ? { arrow: true } : { fg: '#ffe9a8', bg: '#1a1408', border: '#8a6a2a', w: 256, h: 96 });
        level.disposables.push(sm, sm.map);
        const sign = new THREE.Mesh(P.UNIT.plane, sm);
        sign.scale.set(0.62, 0.23, 1);
        sign.position.set(0, 2.5, 0.06);
        model.group.add(sign);
      }
      if (spec.hubNum && spec.lock) {
        // lâmpada de status vermelha
        const lamp = new THREE.Mesh(P.UNIT.sphere, M.bulbRed);
        lamp.scale.setScalar(0.035);
        lamp.position.set(0.72, 1.3, 0.08);
        model.group.add(lamp);
        portal.statusLamp = lamp;
      }
    } else if (spec.kind === 'elevator') {
      model = P.elevatorModel(spec.mount, level.voidMat, M, level.disposables);
      portal.position = new THREE.Vector3(spec.mount.x + spec.mount.nx * 0.5, 1.2, spec.mount.z + spec.mount.nz * 0.5);
    } else if (spec.kind === 'drain') {
      model = P.drainModel(spec.x, spec.z, level.voidMat, M);
      portal.position = new THREE.Vector3(spec.x, 0.3, spec.z);
    } else if (spec.kind === 'trapdoor' || spec.kind === 'manhole') {
      model = P.hatchModel(spec.x, spec.z, level.voidMat, M, spec.kind);
      portal.position = new THREE.Vector3(spec.x, 0.3, spec.z);
    }
    portal.model = model;
    if (model) group.add(model.group);
    const verbs = { drain: 'Descer pelo ralo', trapdoor: 'Abrir o alçapão', manhole: 'Descer pelo bueiro', elevator: 'Chamar o elevador' };
    level.interactables.push({
      position: portal.position,
      radius: spec.kind === 'door' || spec.kind === 'elevator' ? 2.0 : 1.7,
      facing: spec.kind === 'door' || spec.kind === 'elevator' ? 0.45 : 0.2,
      label: () => {
        if (portal.lock?.type === 'key') return `Porta ${portal.hubNum} — trancada (chave)`;
        if (portal.lock?.type === 'code') return `Porta ${portal.hubNum} — teclado numérico`;
        if (spec.prompt) return spec.prompt;
        if (spec.kind !== 'door') return verbs[spec.kind];
        if (spec.hubNum) return `Abrir a porta ${spec.hubNum}`;
        return spec.noclip ? 'Abrir a porta (deslocada…)' : 'Abrir a porta';
      },
      action: (g) => level.usePortal(portal, g),
      portal,
    });
    level.portals.push(portal);
    return portal;
  }

  /** Escolhe uma face de parede livre numa célula longe do spawn. */
  const pickMount = (minDist = 4, preferDead = false) => {
    const pool = (preferDead ? deadEnds(maze) : openCells).filter((c) => !reserved.has(key(c.x, c.y)) && distFromSpawn[c.y * maze.W + c.x] >= minDist);
    for (let tries = 0; tries < 40 && pool.length; tries++) {
      const c = pool[Math.floor(rng() * pool.length)];
      const mounts = ctx.mounts(c.x, c.y);
      if (!mounts.length) continue;
      reserved.add(key(c.x, c.y));
      return mounts[Math.floor(rng() * mounts.length)];
    }
    return null;
  };

  // abrigo (com setas de exploradores no caminho)
  if (biome.portals.shelter) {
    const target = Math.max(4, Math.floor(maxDist * 0.45));
    const cands = openCells.filter((c) => {
      const d = distFromSpawn[c.y * maze.W + c.x];
      return d >= target * 0.7 && d <= target * 1.4 && ctx.mounts(c.x, c.y).length;
    });
    const c = cands.length ? cands[Math.floor(rng() * cands.length)] : openCells[openCells.length - 1];
    reserved.add(key(c.x, c.y));
    const mounts = ctx.mounts(c.x, c.y);
    const m = mounts[Math.floor(rng() * mounts.length)];
    if (m) {
      const label = biome.portals.shelter === 'meg' ? 'M.E.G.' : 'B.N.T.G.';
      addPortal({ kind: 'door', style: 'reinforced', label, mount: m, target: { biome: 'shelter', variant: biome.portals.shelter, parent: biome.id }, sign: true, prompt: `Entrar no abrigo ${label}`, shelterDoor: true });
      const markTex = markTexture('shelter', biome.portals.shelter === 'bntg' ? '#f2c230' : '#3ad17a');
      level.disposables.push(markTex);
      const tx = -m.nz;
      const tz = m.nx;
      P.wallDecal(group, markTex, { x: m.x + tx * 0.95, z: m.z + tz * 0.95, nx: m.nx, nz: m.nz }, 1.5, 0.7, 0.7, false, level.disposables);
      addFixture({ x: m.x + m.nx * 0.3, y: 2.6, z: m.z + m.nz * 0.3, style: 'none', type: 'flicker', color: biome.portals.shelter === 'bntg' ? 0xffb030 : 0x40ff70, intensityMul: 0.5 });
      // setas laranjas ao longo do caminho a partir do spawn
      const path = findPath(maze, spawnCell.x, spawnCell.y, c.x, c.y);
      const arrowTex = markTexture('arrow', '#ff7a1a');
      level.disposables.push(arrowTex);
      let prev = spawnCell;
      path.forEach((p, i) => {
        if (i % 3 !== 1) {
          prev = p;
          return;
        }
        const dx = p.x - prev.x;
        const dz = p.y - prev.y;
        const side = fullSides(maze, prev.x, prev.y).find((d) => DIRS[d].dx * dx + DIRS[d].dy * dz === 0);
        if (side !== undefined) {
          const mm = wallMount(maze, prev.x, prev.y, side);
          const right = { x: mm.nz, z: -mm.nx }; // up × n = direita da textura vista de frente
          const flip = right.x * dx + right.z * dz < 0;
          P.wallDecal(group, arrowTex, mm, 1.3, 0.6, 0.6, flip, level.disposables);
        }
        prev = p;
      });
    }
  }

  // portas fora de contexto (noclip)
  for (let i = 0; i < (biome.portals.doors || 0); i++) {
    const m = pickMount(5);
    if (!m) break;
    const styles = biome.portals.styles || ['wood'];
    const style = styles[Math.floor(rng() * styles.length)];
    const target = rng() < 0.3 ? 'random' : DOOR_STYLE_TARGET[style] || 'random';
    const label = style === 'hotel' ? `${1 + Math.floor(rng() * 4)}${String(Math.floor(rng() * 40)).padStart(2, '0')}` : '';
    addPortal({ kind: 'door', style, label, mount: m, target, noclip: true });
  }

  // rotas fixas: portas que sempre levam ao mesmo nível (biome.portals.routes)
  for (const r of biome.portals.routes || []) {
    for (let i = 0; i < (r.count || 1); i++) {
      const m = r.at ? ctx.mountAt(...r.at) : pickMount(r.dist ?? 6);
      if (!m) break;
      const p = addPortal({ kind: 'door', style: r.style || 'metal', label: r.label || '', mount: m, target: r.target, prompt: r.prompt, sign: !!r.sign, route: true });
      r.on?.(ctx, m, p);
    }
  }

  // passagens ambientais (ralos, alçapões, bueiros, elevadores)
  const ps = biome.portals.passages;
  if (ps) {
    for (let i = 0; i < ps.count; i++) {
      if (ps.kind === 'elevator') {
        const m = pickMount(5);
        if (m) addPortal({ kind: 'elevator', mount: m, target: ps.target || 'random', noclip: true });
        continue;
      }
      const pool = openCells.filter((c) => !reserved.has(key(c.x, c.y)) && distFromSpawn[c.y * maze.W + c.x] >= 4 && (ps.kind !== 'drain' || maze.isRoom[c.y * maze.W + c.x]));
      if (!pool.length) break;
      const c = pool[Math.floor(rng() * pool.length)];
      reserved.add(key(c.x, c.y));
      const cc = cellCenter(maze, c.x, c.y);
      const off = ps.kind === 'manhole' ? cell * 0.18 : 0;
      addPortal({ kind: ps.kind, x: cc.x + off, z: cc.z + off, target: ps.target || 'random', noclip: true });
    }
  }

  // porta SAÍDA: só no Nível 0 e só com as oito fitas perdidas (game/tapes.js)
  if (id === 'lobby' && !preview && game.tapes?.complete) {
    const er = mulberry32(seed ^ 0xe817);
    const cands = openCells.filter((c) => !reserved.has(key(c.x, c.y)) && distFromSpawn[c.y * maze.W + c.x] >= 5 && ctx.mounts(c.x, c.y).length);
    const c = cands[Math.floor(er() * cands.length)];
    if (c) {
      reserved.add(key(c.x, c.y));
      const mounts = ctx.mounts(c.x, c.y);
      const mount = mounts[Math.floor(er() * mounts.length)];
      addPortal({ kind: 'door', style: 'wood', label: 'SAÍDA', mount, target: 'exit', prompt: 'Abrir a SAÍDA' });
      addFixture({ x: mount.x + mount.nx * 0.4, y: 2.6, z: mount.z + mount.nz * 0.4, style: 'none', type: 'normal', color: 0xfff2d8, intensityMul: 0.9 });
    }
  }

  // escadas e elevadores entre andares (game/level/lifts.js)
  buildVertical(ctx, vplan);

  // ---- Vãos só do jogador -----------------------------------------------------
  const wallDims = { height, uMeters, minY: minFloor };
  for (const s of passageSegs) buildPassage(ctx, s, passageKeys.get(s.key), wallMat, wallDims);

  // ---- Esconderijos ocos (antes da decoração: as células ficam reservadas e
  //      nenhum prop do bioma é colado na mesma parede) ----------------------------
  const st = biome.stealth || {};
  level.hideSpots = addHideSpots(ctx, Math.round((st.hides || 0) * (level.section && L.type === 'maze' ? 1.5 : 1)), st.hideStyle || 'panel', wallMat, wallDims);

  // ---- Decoração do bioma ------------------------------------------------------
  if (biome.decorate) biome.decorate(ctx);

  // ---- armadilhas, janelas vivas e bichos soltos -------------------------------
  addTraps(ctx, distFromSpawn);
  addLivingWindows(ctx, distFromSpawn);
  if (biome.facelings && !preview) addFacelings(ctx, biome.facelings[0] + Math.floor(rng() * (biome.facelings[1] - biome.facelings[0] + 1)));
  if (biome.rats && !preview && rng() < biome.rats) addRats(ctx, 1);

  // ---- Comunidades das facções (acampamento do dono do andar, patrulhas) -------
  if (!preview) populateCommunities(ctx, { dist: distFromSpawn, maxDist });

  // ---- Noclips no chão ------------------------------------------------------------
  level.floorNoclips = addFloorNoclips(ctx, st.floorNoclips || 0, floorMat, (base) => falseWallMaterial(base, level.uTime));

  // ---- Móveis (normais, amontoados, gigantes, atravessando paredes…) -----------
  furnishLevel(ctx);

  // ---- Estruturas das luminárias + instâncias emissivas -------------------------
  const byStyle = new Map();
  for (const f of level.fixtures) {
    if (f.style === 'none') continue;
    if (!byStyle.has(f.style)) byStyle.set(f.style, []);
    byStyle.get(f.style).push(f);
    if (f.style === 'cage' || f.style === 'bulb') {
      batch.add(P.UNIT.cyl, M.black, P.xf(f.x, (height + f.y) / 2 + 0.05, f.z, 0, 0.008, height - f.y - 0.1, 0.008));
      if (f.style === 'cage') {
        batch.add(P.UNIT.torus, M.darkMetal, P.xf(f.x, f.y, f.z, 0, 0.13, 0.13, 0.13, Math.PI / 2));
        batch.add(P.UNIT.torus, M.darkMetal, P.xf(f.x, f.y, f.z, 0, 0.13, 0.13, 0.13));
        batch.add(P.UNIT.cone, M.darkMetal, P.xf(f.x, f.y + 0.13, f.z, 0, 0.2, 0.1, 0.2));
      } else batch.add(P.UNIT.cone, M.lampshade, P.xf(f.x, f.y + 0.1, f.z, 0, 0.18, 0.16, 0.18));
    } else if (f.style === 'emergency') batch.add(P.UNIT.cyl, M.darkMetal, P.xf(f.x, height - 0.01, f.z, 0, 0.17, 0.03, 0.17));
  }
  for (const [style, list] of byStyle) {
    const geo = fixtureGeometry(style, cell);
    if (!geo) continue;
    const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, map: style === 'panel' ? game.panelTexture : null });
    level.disposables.push(mat);
    const mesh = instancedOne(geo, mat, list, (d, f) => {
      d.position.set(f.x, f.y, f.z);
      d.rotation.set(0, 0, 0);
    }, false);
    list.forEach((f, i) => {
      f.mesh = mesh;
      f.index = i;
      mesh.setColorAt(i, tmpColor.copy(f.emissive).multiplyScalar(f.type === 'dead' ? 0.025 : 1));
      f.shown = f.type === 'dead' ? 0 : 1;
    });
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    level.fixtureMeshes.set(style, mesh);
  }

  if (preview) return finish();

  // ---- Loot, notas, rádios --------------------------------------------------------
  const lootRng = Math.random;
  const dryOpen = floorY ? openCells.filter((c) => floorY[c.y * maze.W + c.x] >= -0.05) : openCells;
  const placePool = dryOpen.length ? dryOpen : openCells;
  const placeFloor = () => {
    for (let tries = 0; tries < 40; tries++) {
      const c = placePool[Math.floor(lootRng() * placePool.length)];
      if (reserved.has(key(c.x, c.y)) && lootRng() < 0.8) continue;
      const sides = ctx.mounts(c.x, c.y);
      const cc = cellCenter(maze, c.x, c.y);
      const y = (floorY ? floorY[c.y * maze.W + c.x] : 0) + 0.01;
      let v;
      if (!sides.length) {
        if (L.type === 'city') {
          const off = cell * 0.28;
          v = new THREE.Vector3(cc.x + (lootRng() < 0.5 ? -off : off) + (lootRng() - 0.5) * 0.9, y, cc.z + (lootRng() < 0.5 ? -off : off) + (lootRng() - 0.5) * 0.9);
        } else v = new THREE.Vector3(cc.x + (lootRng() - 0.5), y, cc.z + (lootRng() - 0.5));
      } else {
        const m = sides[Math.floor(lootRng() * sides.length)];
        const t = (lootRng() - 0.5) * cell * 0.5;
        v = new THREE.Vector3(m.x + m.nx * 0.35 - m.nz * t, y, m.z + m.nz * 0.35 + m.nx * t);
      }
      if (collision.overlaps(v.x, v.z, 0.22)) continue; // não nascer dentro de móveis
      return v;
    }
    return null;
  };
  const spots = [...ctx.lootSpots]
    .filter((s) => s && (s.y >= 0.05 || !collision.overlaps(s.x, s.z, 0.2)))
    .sort(() => lootRng() - 0.5);
  const nextSpot = () => (spots.length && lootRng() < 0.6 ? spots.pop() : placeFloor());
  const addPickup = (itemId, pos, extra = {}) => {
    if (!pos) return null;
    const model = createPickupModel(itemId === 'note' ? 'note' : itemId);
    model.position.copy(pos);
    model.rotation.y = lootRng() * Math.PI * 2;
    group.add(model);
    const glowMat = new THREE.SpriteMaterial({ map: game.sprite, color: itemId === 'note' ? 0xfff2c0 : itemId === 'lost_tape' ? 0x8fc8ff : 0xffe9a0, transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending });
    level.disposables.push(glowMat);
    const glow = new THREE.Sprite(glowMat);
    glow.scale.setScalar(0.5);
    glow.position.set(0, 0.15, 0);
    model.add(glow);
    const pk = { item: itemId, model, glow, alive: true, phase: lootRng() * 6, position: pos.clone().setY(pos.y + 0.15), ...extra };
    level.pickups.push(pk);
    level.interactables.push({
      position: pk.position,
      radius: 2.2, // medido do olho (1,6 m): ~1,6 m no chão
      facing: 0.55,
      pickup: pk,
      label: () => (itemId === 'note' ? `Ler: ${pk.note.title}` : `Pegar ${ITEMS[itemId].name}`),
      action: (g) => g.collectPickup(pk, level),
      enabled: () => pk.alive,
    });
    return pk;
  };
  level.addPickup = (itemId, pos, extra) => addPickup(itemId, pos, extra);
  // itens pedidos antes do loot existir (ex.: panfletos e sementes da Sala do Jerry)
  for (const pp of level.pendingPickups || []) addPickup(pp.id, pp.pos);
  level.pendingPickups = null;
  const lootCfg = biome.loot;
  // seções sem fim são maiores (helpers.SECTION_SCALE): um pouco mais de loot
  const lootMul = level.section && L.type === 'maze' ? 1.5 : 1;
  const lootCount = Math.round((lootCfg.count[0] + Math.floor(lootRng() * (lootCfg.count[1] - lootCfg.count[0] + 1))) * lootMul * difficulty(game).loot * (mut(game, 'poor') ? 0.5 : 1));
  const table = Object.entries(lootCfg.table);
  const totalW = table.reduce((s, [, w]) => s + w, 0);
  for (let i = 0; i < lootCount && totalW > 0; i++) {
    const lootId = `${id}:${seed}:${i}`;
    if (game.flags.looted.has(lootId)) continue;
    let r = lootRng() * totalW;
    let itemId = table[0][0];
    for (const [k, w] of table) {
      r -= w;
      if (r <= 0) {
        itemId = k;
        break;
      }
    }
    addPickup(itemId, nextSpot(), { lootId });
  }
  // notas de lore (preferindo as não lidas) e notas com códigos do Hub
  if (lootRng() < (lootCfg.notes || 0)) {
    const found = game.flags.house?.found || [];
    let unread = NOTES.filter((n) => !game.flags.notesRead.has(n.id) && !(n.friend && found.includes(n.friend)));
    const letters = unread.filter((n) => n.friend); // bilhetes dos amigos perdidos: mais chance
    if (letters.length && lootRng() < 0.45) unread = letters;
    const note = (unread.length ? unread : NOTES)[Math.floor(lootRng() * (unread.length || NOTES.length))];
    addPickup('note', placeFloor(), { note });
  }
  const unknownCodes = Object.keys(game.flags.codes).filter((d) => !game.flags.knownCodes.has(d) && !game.flags.unlockedHub.has(d));
  if (!level.safe && unknownCodes.length && lootRng() < 0.4) {
    const door = unknownCodes[Math.floor(lootRng() * unknownCodes.length)];
    const hd = game.hubDoors.find((h) => h.num === door);
    addPickup('note', placeFloor(), { note: codeNote(door, game.flags.codes[door], BIOMES[hd.target].title) });
  }
  // fita perdida deste nível (história opcional: game/tapes.js)
  if (!level.safe) {
    const tape = game.tapes?.spawnFor(level, lootRng);
    if (tape) addPickup('lost_tape', placeFloor(), { tapeId: tape.id });
  }
  // rádio largado
  if (!level.safe && biome.id !== 'emergency' && lootRng() < 0.25) {
    const pos = placeFloor();
    if (pos) {
      P.radioModel(batch, M, pos.x, Math.max(0, pos.y - 0.01), pos.z, lootRng() * 6);
      const msg = RADIO_MESSAGES[Math.floor(lootRng() * RADIO_MESSAGES.length)];
      level.interactables.push({ position: pos.clone().setY(pos.y + 0.29), radius: 1.6, facing: 0.3, label: () => 'Sintonizar o rádio', action: (g) => g.ui.openRadio(msg, pos) });
    }
  }

  // ---- Recursos de construção ----------------------------------------------------
  spawnResourceNodes(game, level, biome, placeFloor, lootRng);

  // ---- Objetivos de missões neste bioma -----------------------------------------
  for (const sp of game.quests.spawnsFor(id)) {
    if (sp.kind === 'diary') addPickup('diary', placeFloor(), { questId: sp.quest.id });
    else if (sp.kind === 'signal') {
      const pos = placeFloor();
      if (!pos) continue;
      P.radioModel(batch, M, pos.x, Math.max(0, pos.y - 0.01), pos.z, 0);
      const emitter = game.audio.createEmitter(pos.x, 0.5, pos.z, 2, 1.2);
      let t = 0;
      level.updates.push((dt, g) => {
        t -= dt;
        if (t <= 0 && sp.quest.status === 'active') {
          t = 2.5;
          g.audio.beep(emitter, 880, 0.4);
          g.audio.radio({ x: pos.x, y: 0.5, z: pos.z }, 0.6);
        }
      });
      level.portals.push({ emitter, position: pos, kind: 'signal' });
      level.interactables.push({
        position: pos.clone().setY(0.3),
        radius: 1.8,
        facing: 0.2,
        label: () => (sp.quest.status === 'active' ? 'Investigar o sinal' : 'Rádio silencioso'),
        action: (g) => g.quests.completeSignal(sp.quest, pos),
      });
    } else if (sp.kind === 'missing') {
      const c = farCell(openCells, distFromSpawn, maze, reserved, rng, 0.5);
      const cc = cellCenter(maze, c.x, c.y);
      const npc = createNPC('missing', { name: sp.quest.params.name, quest: sp.quest, rng }, game);
      npc.place(cc.x, cc.z, rng() * 6);
      group.add(npc.group);
      level.npcs.push(npc);
      level.interactables.push(npc.interactable);
    }
  }

  // ---- NPCs ---------------------------------------------------------------------
  const spawnNPC = (kind, x, z, yaw, opts = {}) => {
    const npc = createNPC(kind, { rng, ...opts }, game);
    npc.place(x, z, yaw);
    // IA de facção também para guardas/comerciantes/sobreviventes "clássicos"
    if (kind === 'guard' || kind === 'trader' || kind === 'survivor') {
      npc.role = kind === 'guard' ? (opts.wander ? 'patrol' : 'guard') : kind === 'trader' ? 'trader' : opts.sitting ? 'sitter' : 'worker';
      npc.home = { x, z, r: 4 };
      npc.key = `${id}:${seed}:old${level.npcs.length}`;
      npc.controller = makeController(npc);
    }
    group.add(npc.group);
    level.npcs.push(npc);
    level.interactables.push(npc.interactable);
    return npc;
  };
  if (id === 'shelter') {
    const c = (x, y) => cellCenter(maze, x, y);
    const g0 = c(1, 0);
    const t0 = c(2, 1);
    if (variant === 'bntg') {
      spawnNPC('trader', t0.x + 0.6, t0.z, -Math.PI / 2, { faction: 'bntg' });
      spawnNPC('guard', g0.x + 1.0, g0.z + 0.4, Math.PI, { faction: 'meg' });
    } else {
      spawnNPC('guard', g0.x + 1.0, g0.z + 0.4, Math.PI, { faction: 'meg' });
      if (rng() < 0.6) spawnNPC('trader', t0.x + 0.6, t0.z, -Math.PI / 2, { faction: 'bntg' });
    }
    if (rng() < 0.35) {
      const s = c(0, 1);
      spawnNPC('survivor', s.x - 0.4, s.z + 0.6, Math.PI / 2, { sitting: true });
    }
  } else {
    for (const [kind, chance] of Object.entries(biome.npcs || {})) {
      if (rng() >= chance) continue;
      const c = farCell(openCells, distFromSpawn, maze, reserved, rng, 0.25);
      const cc = cellCenter(maze, c.x, c.y);
      spawnNPC(kind, cc.x, cc.z, rng() * 6, { wander: kind === 'guard', faction: kind === 'trader' ? 'bntg' : kind === 'guard' ? 'meg' : 'independentes' });
    }
  }

  // ---- Entidades -------------------------------------------------------------------
  const hazards = biome.hazard ? (Array.isArray(biome.hazard) ? biome.hazard : [biome.hazard]) : [];
  // andares/seções podem ter VÁRIAS anomalias: extras pela biome.hazardRate (0..1; sem ela,
  // danger/5), mais longe do térreo = mais delas. O Nível 0 é o mais calmo (máx. 1 extra).
  // A dificuldade (game/difficulty.js) multiplica a taxa.
  const diff = difficulty(game);
  const extraRng = mulberry32(seed ^ 0xa11e);
  const sfAbs = Math.abs(level.section?.sf || 0);
  const rate = (biome.hazardRate ?? (biome.danger ?? 2.5) / 5) * diff.hazards;
  let extra = hazards.length && level.section ? Math.floor(extraRng() * (0.7 + rate * 1.2) + sfAbs * rate * 0.4) : 0;
  extra = Math.min(extra, biome.maxExtraHazards ?? 2 + Math.floor(sfAbs / 3));
  if (hazards.length && id !== 'emergency' && mut(game, 'pack')) extra++;
  const pool = biome.extraHazard || hazards;
  const all = [...hazards];
  for (let i = 0; i < extra; i++) all.push({ ...pool[Math.floor(extraRng() * pool.length)], count: 1 });
  for (const hz of all) {
    for (let i = 0; i < hz.count; i++) {
      const c = hz.spawnCell ? { x: hz.spawnCell[0], y: hz.spawnCell[1] } : farCell(openCells, distFromSpawn, maze, reserved, rng, 0.55);
      spawnStalker(game, level, hz.opts, c);
    }
  }

  return finish();

  function finish() {
    const sc = cellCenter(maze, spawnCell.x, spawnCell.y);
    let dir = biome.spawn?.dir;
    if (dir === undefined) {
      let bestRun = -1;
      for (let d = 0; d < 4; d++) {
        const run = straightRun(maze, spawnCell.x, spawnCell.y, d);
        if (run > bestRun) {
          bestRun = run;
          dir = d;
        }
      }
    }
    level.spawn = { x: sc.x, z: sc.z, yaw: DIR_YAW[dir] };

    batch.build(group);
    if (!preview && decorBreakables.length) {
      registerBreakables(game, level, batch, decorBreakables, `${level.id}:${level.seed}:dec`);
      level.furnitureCount = (level.furnitureCount || 0) + decorBreakables.length;
    }
    game.scene.add(group);
    return level;
  }
}
