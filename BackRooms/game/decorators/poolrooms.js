// =============================================================================
// game/decorators/poolrooms.js — Nível 37 — Poolrooms (terreno, cáusticas, água)
// (extraído de game/decorators.js)
// =============================================================================
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import * as P from '../props/index.js';
import { buildingTextures, waterNormalTexture, markTexture } from '../../engine/textures/index.js';
import { DIRS, FULL, getEdge, passable } from '../../engine/maze.js';
import { IDENT } from './shared.js';

// ---------------------------------------------------------------------------
// Nível 37 — Poolrooms
// Piscinas fundas de azulejo turquesa dentro das salas (colunas redondas
// dentro d'água), corredores alagados com arcos circulares em sequência,
// canos soltando água nas piscinas, escadinhas cromadas e cáusticas no fundo.
// ---------------------------------------------------------------------------
export const POOL_DEEP = -1.3;

export const POOL_SHALLOW = -0.32;

export const WATER_Y = -0.08;

/** Terreno: alturas do piso por célula (0 seco, -0.32 alagado, -1.3 piscina). */
export function poolTerrain({ maze, rng, openCells, isReserved, spawnCell }) {
  const { W, H } = maze;
  const fy = new Float32Array(W * H);
  const safe = (x, y) => !isReserved(x, y) && Math.abs(x - spawnCell.x) + Math.abs(y - spawnCell.y) > 2;
  // salas: piscina no miolo, deque seco em volta (ou sala inteira alagada)
  for (const r of maze.rooms) {
    const roll = rng();
    if (r.w >= 3 && r.h >= 3 && roll < 0.75) {
      for (let y = r.y0 + 1; y < r.y0 + r.h - 1; y++) for (let x = r.x0 + 1; x < r.x0 + r.w - 1; x++) if (safe(x, y)) fy[y * W + x] = POOL_DEEP;
    } else if (roll < 0.9) {
      for (let y = r.y0; y < r.y0 + r.h; y++) for (let x = r.x0; x < r.x0 + r.w; x++) if (safe(x, y)) fy[y * W + x] = POOL_SHALLOW;
    }
  }
  // corredores alagados: "rios" rasos que seguem o labirinto
  const corridor = openCells.filter((c) => !maze.isRoom[c.y * W + c.x]);
  const rivers = 4 + Math.floor(rng() * 4);
  for (let i = 0; i < rivers && corridor.length; i++) {
    let c = corridor[Math.floor(rng() * corridor.length)];
    let last = -1;
    for (let step = 0; step < 5 + Math.floor(rng() * 7); step++) {
      if (safe(c.x, c.y) && fy[c.y * W + c.x] === 0) fy[c.y * W + c.x] = rng() < 0.15 ? POOL_DEEP : POOL_SHALLOW;
      const dirs = [0, 1, 2, 3].filter((d) => passable(maze, c.x, c.y, d));
      if (!dirs.length) break;
      const d = last >= 0 && dirs.includes(last) && rng() < 0.7 ? last : dirs[Math.floor(rng() * dirs.length)];
      last = d;
      c = { x: c.x + DIRS[d].dx, y: c.y + DIRS[d].dy };
      if (maze.isRoom[c.y * W + c.x]) break;
    }
  }
  return fy;
}

/** Textura de cáusticas (rede de linhas claras) para o fundo das piscinas. */
export function causticTexture(rng) {
  const S = 256;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const k = c.getContext('2d');
  k.fillStyle = '#000';
  k.fillRect(0, 0, S, S);
  const pts = Array.from({ length: 26 }, () => [rng() * S, rng() * S]);
  const img = k.getImageData(0, 0, S, S);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      let d1 = 1e9;
      let d2 = 1e9;
      for (const [px, py] of pts) {
        for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) {
          const d = (x - px - ox) ** 2 + (y - py - oy) ** 2;
          if (d < d1) {
            d2 = d1;
            d1 = d;
          } else if (d < d2) d2 = d;
        }
      }
      const e = Math.sqrt(d2) - Math.sqrt(d1);
      const v = Math.max(0, 1 - e / 7) ** 2 * 255;
      const i = (y * S + x) * 4;
      img.data[i] = v * 0.8;
      img.data[i + 1] = v;
      img.data[i + 2] = v * 0.9;
      img.data[i + 3] = 255;
    }
  }
  k.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Textura de filete d'água (listras que descem). */
export function streamTexture() {
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 128;
  const k = c.getContext('2d');
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 32; x++) {
      const a = 0.35 + 0.65 * Math.abs(Math.sin(y * 0.31 + Math.sin(x * 0.7) * 1.4)) * (0.6 + 0.4 * Math.sin(x * 0.4));
      k.fillStyle = `rgba(235,250,248,${a.toFixed(3)})`;
      k.fillRect(x, y, 1, 1);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

export function decoratePoolrooms(ctx) {
  const { maze, rng, batch, M, renderer } = ctx;
  const { W, H, cell } = maze;
  const fy = ctx.floorY || new Float32Array(W * H);
  const f = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : fy[y * W + x]);
  const size = W * cell;
  const height = maze.height;

  // ---- água (um plano só; os pisos secos ficam acima e o escondem) ----------
  let env = null;
  if (!ctx.preview) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const studio = new RoomEnvironment();
    env = pmrem.fromScene(studio, 0.04).texture;
    studio.dispose();
    pmrem.dispose();
  }
  const nrm = waterNormalTexture(256);
  nrm.repeat.set(size / 3, size / 3);
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x3fb8b0,
    roughness: 0.06,
    metalness: 0.0,
    transparent: true,
    opacity: 0.55,
    normalMap: nrm,
    normalScale: new THREE.Vector2(0.35, 0.35),
    envMap: env,
    envMapIntensity: 0.35,
    emissive: new THREE.Color(0x0b3a36),
    depthWrite: false,
  });
  const water = new THREE.Mesh(new THREE.PlaneGeometry(size, size), waterMat);
  water.rotation.x = -Math.PI / 2;
  water.position.set(size / 2, WATER_Y, size / 2);
  water.renderOrder = 1;
  ctx.group.add(water);
  ctx.disposables.push(env, nrm, waterMat);
  // cáusticas animadas no fundo das piscinas
  const caus = causticTexture(rng);
  ctx.disposables.push(caus);
  const poolMat = ctx.level.poolFloorMat;
  if (poolMat) {
    caus.repeat.set(cell / 2.2, cell / 2.2);
    poolMat.emissiveMap = caus;
    poolMat.emissive = new THREE.Color(0.35, 0.55, 0.5);
    poolMat.needsUpdate = true;
  }
  const animateWater = (dt, speed) => {
    nrm.offset.x += dt * 0.012;
    nrm.offset.y += dt * 0.007;
    caus.offset.x += dt * 0.03;
    caus.offset.y -= dt * 0.017;
    waterMat.normalScale.setScalar(0.3 + Math.min(0.25, speed * 0.05));
  };
  if (ctx.preview) ctx.level.previewAnimation = { name: 'Ondulação da água', update: (dt) => animateWater(dt, 0) };
  else ctx.onUpdate((dt, game) => animateWater(dt, game.player.speed));

  // ---- bordas das piscinas: paredes de azulejo + borda arredondada ----------
  const coping = new THREE.MeshStandardMaterial({ color: 0xf1f0e6, roughness: 0.25 });
  ctx.disposables.push(coping);
  const ladders = [];
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const h0 = fy[y * W + x];
      if (h0 >= 0) continue;
      const cc = ctx.cellCenter(x, y);
      for (let d = 0; d < 4; d++) {
        const nx = x + DIRS[d].dx;
        const ny = y + DIRS[d].dy;
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const h1 = f(nx, ny);
        if (h1 <= h0 + 0.01) continue;
        if (getEdge(maze, x, y, d) === FULL) continue; // a parede já desce até o fundo
        const half = cell / 2;
        const t = 0.06;
        let box;
        if (d === 0) box = [cc.x - half, cc.x + half, h0, h1, cc.z - half, cc.z - half + t];
        else if (d === 1) box = [cc.x - half, cc.x + half, h0, h1, cc.z + half - t, cc.z + half];
        else if (d === 2) box = [cc.x - half, cc.x - half + t, h0, h1, cc.z - half, cc.z + half];
        else box = [cc.x + half - t, cc.x + half, h0, h1, cc.z - half, cc.z + half];
        batch.add(ctx.worldBox(...box), ctx.wallMat, IDENT);
        // borda arredondada no topo
        const ex = d === 2 ? cc.x - half : d === 3 ? cc.x + half : null;
        const ez = d === 0 ? cc.z - half : d === 1 ? cc.z + half : null;
        const a = new THREE.Vector3(ex ?? cc.x - half, h1 - 0.02, ez ?? cc.z - half);
        const b = new THREE.Vector3(ex ?? cc.x + half, h1 - 0.02, ez ?? cc.z + half);
        P.cylinderBetween(batch, coping, a, b, 0.07);
        if (h0 <= -1 && h1 >= 0 && rng() < 0.22 && ladders.length < 10) ladders.push({ x: ex ?? cc.x + (rng() - 0.5) * cell * 0.5, z: ez ?? cc.z + (rng() - 0.5) * cell * 0.5, nx: -DIRS[d].dx, nz: -DIRS[d].dy, h0 });
      }
    }
  }
  // escadinhas cromadas saindo da piscina para o deque
  for (const l of ladders) {
    const tx = -l.nz;
    const tz = l.nx;
    for (const s of [-0.28, 0.28]) {
      const bx = l.x + tx * s;
      const bz = l.z + tz * s;
      P.cylinderBetween(batch, M.chrome, new THREE.Vector3(bx + l.nx * 0.12, l.h0 + 0.3, bz + l.nz * 0.12), new THREE.Vector3(bx + l.nx * 0.12, 0.7, bz + l.nz * 0.12), 0.025);
      P.cylinderBetween(batch, M.chrome, new THREE.Vector3(bx + l.nx * 0.12, 0.7, bz + l.nz * 0.12), new THREE.Vector3(bx - l.nx * 0.25, 0.85, bz - l.nz * 0.25), 0.025);
      P.cylinderBetween(batch, M.chrome, new THREE.Vector3(bx - l.nx * 0.25, 0.85, bz - l.nz * 0.25), new THREE.Vector3(bx - l.nx * 0.45, 0, bz - l.nz * 0.45), 0.025);
    }
    for (let y = l.h0 + 0.35; y < -0.1; y += 0.3) P.cylinderBetween(batch, M.chrome, new THREE.Vector3(l.x - tx * 0.28 + l.nx * 0.14, y, l.z - tz * 0.28 + l.nz * 0.14), new THREE.Vector3(l.x + tx * 0.28 + l.nx * 0.14, y, l.z + tz * 0.28 + l.nz * 0.14), 0.018);
  }

  // ---- arcos circulares em sequência nos corredores (secos ou alagados) ----
  const archMat = ctx.wallMat;
  const archBatch = new P.PropBatch(); // extrusões não indexadas: lote separado
  let arches = 0;
  for (const c of ctx.openCells) {
    if (ctx.isReserved(c.x, c.y) || maze.isRoom[c.y * W + c.x] || arches >= 40) continue;
    const h0 = fy[c.y * W + c.x];
    if (h0 < -0.6) continue;
    const ns = getEdge(maze, c.x, c.y, 0) === FULL && getEdge(maze, c.x, c.y, 1) === FULL;
    const ew = getEdge(maze, c.x, c.y, 2) === FULL && getEdge(maze, c.x, c.y, 3) === FULL;
    if (ns === ew || rng() > 0.5) continue;
    const cc = ctx.cellCenter(c.x, c.y);
    const r = 1.7;
    const cy = h0 + 1.5;
    const half = cell / 2;
    // contorno: base com o arco "mordido" + laterais + topo (o furo encosta no chão)
    const yb = h0 - 0.02;
    const k = cy - yb;
    const cb = Math.sqrt(r * r - k * k);
    const alpha = Math.atan2(k, cb);
    const shape = new THREE.Shape();
    shape.moveTo(-half, yb);
    shape.lineTo(-cb, yb);
    shape.absarc(0, cy, r, Math.PI + alpha, -alpha, true);
    shape.lineTo(half, yb);
    shape.lineTo(half, height);
    shape.lineTo(-half, height);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.28, bevelEnabled: false, curveSegments: 40 });
    geo.translate(0, 0, -0.14);
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / ctx.uMeters, uv.getY(i) / height);
    // corredor ao longo de X (paredes N/S): o arco fica no plano YZ
    if (ns) geo.rotateY(Math.PI / 2);
    geo.translate(cc.x, 0, cc.z);
    archBatch.add(geo, archMat, IDENT);
    geo.dispose();
    const chord = Math.sqrt(r * r - (cy - h0) * (cy - h0));
    const T = 0.14;
    if (ns) {
      ctx.addBox({ minX: cc.x - T, maxX: cc.x + T, minZ: cc.z - half, maxZ: cc.z - chord });
      ctx.addBox({ minX: cc.x - T, maxX: cc.x + T, minZ: cc.z + chord, maxZ: cc.z + half });
    } else {
      ctx.addBox({ minX: cc.x - half, maxX: cc.x - chord, minZ: cc.z - T, maxZ: cc.z + T });
      ctx.addBox({ minX: cc.x + chord, maxX: cc.x + half, minZ: cc.z - T, maxZ: cc.z + T });
    }
    ctx.reserve(c.x, c.y);
    arches++;
  }
  archBatch.build(ctx.group);

  // ---- canos soltando água nas piscinas e nos alagados ----------------------
  const sTex = streamTexture();
  const streamMat = new THREE.MeshBasicMaterial({ map: sTex, color: new THREE.Color(1.1, 1.25, 1.25), transparent: true, opacity: 0.75, depthWrite: false, side: THREE.DoubleSide });
  ctx.disposables.push(sTex, streamMat);
  const pipeMat = new THREE.MeshStandardMaterial({ color: 0xdedcd2, roughness: 0.3, metalness: 0.2 });
  ctx.disposables.push(pipeMat);
  const wetMounts = [];
  for (const c of ctx.openCells) {
    if (fy[c.y * W + c.x] >= 0) continue;
    for (const m of ctx.mounts(c.x, c.y)) wetMounts.push({ m, h0: fy[c.y * W + c.x] });
  }
  for (let i = wetMounts.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [wetMounts[i], wetMounts[j]] = [wetMounts[j], wetMounts[i]];
  }
  const N = 30;
  const streams = [];
  const sGeo = new THREE.BufferGeometry();
  const count = Math.min(9, wetMounts.length);
  const sPos = new Float32Array(count * N * 3).fill(-100);
  const sVel = new Float32Array(count * N * 3);
  const sLife = new Float32Array(count * N);
  sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  const sprayMat = new THREE.PointsMaterial({ color: 0xe8fbf8, size: 0.09, map: ctx.sprite, transparent: true, opacity: 0.7, depthWrite: false });
  const spray = new THREE.Points(sGeo, sprayMat);
  spray.frustumCulled = false;
  ctx.group.add(spray);
  ctx.disposables.push(sGeo, sprayMat);
  for (let i = 0; i < count; i++) {
    const { m } = wetMounts[i];
    const y = 1.6 + rng() * 1.4;
    const t = (rng() - 0.5) * cell * 0.5;
    const ox = m.x - m.nz * t;
    const oz = m.z + m.nx * t;
    const out = 0.35;
    // boca do cano: aro escuro na parede + tubo curto
    P.cylinderBetween(batch, pipeMat, new THREE.Vector3(ox, y, oz), new THREE.Vector3(ox + m.nx * out, y, oz + m.nz * out), 0.11);
    batch.add(P.UNIT.torus, M.darkMetal, P.xf(ox + m.nx * out, y, oz + m.nz * out, Math.atan2(m.nx, m.nz), 0.1, 0.1, 0.1));
    // jato: arco curto e depois queda reta até a água
    const sx = ox + m.nx * (out + 0.18);
    const sz = oz + m.nz * (out + 0.18);
    const len = y - WATER_Y;
    const g = new THREE.CylinderGeometry(0.055, 0.075, len, 10, 1, true);
    const stream = new THREE.Mesh(g, streamMat);
    stream.position.set(sx, WATER_Y + len / 2, sz);
    ctx.group.add(stream);
    ctx.disposables.push(g);
    const lip = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.2, 8, 1, true), streamMat);
    lip.rotation.set(Math.PI / 2, 0, 0);
    lip.rotation.y = Math.atan2(m.nx, m.nz);
    lip.position.set(ox + m.nx * (out + 0.08), y, oz + m.nz * (out + 0.08));
    ctx.group.add(lip);
    ctx.disposables.push(lip.geometry);
    streams.push({ x: sx, z: sz, i, loop: null });
  }
  let loopsReady = false;
  ctx.onUpdate((dt, game) => {
    sTex.offset.y -= dt * 2.4;
    if (!loopsReady && game.audio.ready) {
      loopsReady = true;
      for (const s of streams) {
        s.loop = game.audio.waterLoop({ x: s.x, y: 0.2, z: s.z }, 0.45);
        ctx.level.loops.push(s.loop);
      }
    }
    for (const s of streams) {
      for (let k = 0; k < N; k++) {
        const id = s.i * N + k;
        if (sLife[id] <= 0) {
          if (Math.random() < 0.3) {
            sLife[id] = 0.3 + Math.random() * 0.4;
            sPos[id * 3] = s.x;
            sPos[id * 3 + 1] = WATER_Y + 0.02;
            sPos[id * 3 + 2] = s.z;
            const a = Math.random() * Math.PI * 2;
            const v = 0.4 + Math.random() * 0.9;
            sVel[id * 3] = Math.cos(a) * v;
            sVel[id * 3 + 1] = 1 + Math.random() * 1.4;
            sVel[id * 3 + 2] = Math.sin(a) * v;
          }
          continue;
        }
        sLife[id] -= dt;
        sVel[id * 3 + 1] -= 9 * dt;
        sPos[id * 3] += sVel[id * 3] * dt;
        sPos[id * 3 + 1] = Math.max(WATER_Y, sPos[id * 3 + 1] + sVel[id * 3 + 1] * dt);
        sPos[id * 3 + 2] += sVel[id * 3 + 2] * dt;
        if (sLife[id] <= 0) sPos[id * 3 + 1] = -100;
      }
    }
    sGeo.attributes.position.needsUpdate = true;
  });

  // ---- espreguiçadeiras nos deques secos ------------------------------------
  for (const c of ctx.openCells) {
    if (ctx.isReserved(c.x, c.y) || fy[c.y * W + c.x] < 0) continue;
    const room = maze.isRoom[c.y * W + c.x];
    if (room && rng() < 0.18) {
      const k = Math.floor(rng() * 4);
      const p = ctx.corner(c.x, c.y, k, 0.9);
      const ry = rng() * Math.PI;
      ctx.breakable({ name: 'espreguiçadeira', yields: { scrap: 2, wood: 1 }, x: p.x, z: p.z, w: 0.7, d: 1.3, h: 0.75 }, (it) => {
        it.box = ctx.addBox(P.deckChair(batch, M, p.x, p.z, ry), { sight: false });
      });
    }
  }
}
