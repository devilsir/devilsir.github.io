// =============================================================================
// game/jerry/shrine.js — A Sala do Jerry (na geração do nível).
//   shrine  sala grande: Jerry no poleiro sagrado ao centro, círculo de velas
//           azuis, tigelas de sementes (oferendas), panfletos pelo chão, placa
//           "SALA DO JERRY", luz azulada, cântico e 4–6 Seguidores em volta.
//           Sempre na seção de entrada dos níveis-casa (JERRY.homes) e quando
//           os Seguidores dominam o andar.
//   chapel  capela menor (2–3 Seguidores; às vezes o próprio Jerry de visita).
// Chamado por game/factions/community.js (populateCommunities).
// =============================================================================
import * as THREE from 'three';
import { pickCampArea, spawnMember } from '../factions/community.js';
import { FACTIONS } from '../factions/data.js';
import { JERRY } from './data.js';

/** Qual santuário este nível/seção recebe (ou null). */
export function jerryShrineKind(ctx) {
  const { level, rng, game } = ctx;
  if (level.safe || level.id === 'emergency' || level.id === 'hub') return null;
  const home = JERRY.homes.includes(level.id);
  const s = level.section;
  const origin = !s || (s.sx === 0 && s.sy === 0 && !s.sf);
  if (game.factions.floor(level.id)?.owner === 'jerry') return 'shrine';
  if (home && origin) return 'shrine';
  if (home && rng() < JERRY.chapelHome) return 'chapel';
  return null;
}

function mat(ctx, color, extra = {}) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...extra });
  ctx.disposables.push(m);
  return m;
}
function mesh(ctx, geo, m, x, y, z) {
  const o = new THREE.Mesh(geo, m);
  o.position.set(x, y, z);
  o.castShadow = true;
  ctx.disposables.push(geo);
  ctx.group.add(o);
  return o;
}

/** Poleiro vazio (Jerry saiu com você, ou está de no-clip por aí). */
function emptyPerch(ctx, x, z) {
  const wood = mat(ctx, 0x4a2c18);
  mesh(ctx, new THREE.CylinderGeometry(0.03, 0.035, 0.8, 8), wood, x, 0.4, z);
  const bar = mesh(ctx, new THREE.CylinderGeometry(0.02, 0.02, 0.36, 8), wood, x, 0.8, z);
  bar.rotation.z = Math.PI / 2;
  mesh(ctx, new THREE.BoxGeometry(0.42, 0.04, 0.06), wood, x, 0.02, z);
  mesh(ctx, new THREE.BoxGeometry(0.06, 0.04, 0.42), wood, x, 0.02, z);
}

/** Props do santuário em volta de (x, z). */
function decorate(ctx, area, big) {
  const { rng, M, level } = ctx;
  const { x, z } = area.center;
  ctx.addBox({ minX: x - 0.25, maxX: x + 0.25, minZ: z - 0.25, maxZ: z + 0.25 }, { sight: false });
  // luz azulada sobre o poleiro
  ctx.addFixture({ x, y: 2.2, z, ly: 2.35, style: 'none', type: 'normal', color: 0x7aa8ff, intensityMul: big ? 1.0 : 0.7, sensitive: false });
  // círculo de velas azuis
  const wax = mat(ctx, 0x2f6fe0, { roughness: 0.5 });
  const flame = new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.4, 1.2) });
  ctx.disposables.push(flame);
  const n = big ? 10 : 6;
  const R = Math.min(area.r - 0.3, big ? 1.4 : 1.0);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const cx = x + Math.sin(a) * R;
    const cz = z + Math.cos(a) * R;
    if (ctx.collision.overlaps(cx, cz, 0.15)) continue;
    const h = 0.12 + rng() * 0.12;
    mesh(ctx, new THREE.CylinderGeometry(0.035, 0.04, h, 8), wax, cx, h / 2, cz);
    mesh(ctx, new THREE.SphereGeometry(0.018, 6, 4), flame, cx, h + 0.025, cz).castShadow = false;
  }
  // tigelas de sementes (oferendas) aos pés do poleiro
  const bowl = mat(ctx, 0xb08850);
  const seed = mat(ctx, 0x2a2620);
  for (let i = 0; i < (big ? 3 : 1); i++) {
    const a = rng() * Math.PI * 2;
    const bx = x + Math.sin(a) * 0.55;
    const bz = z + Math.cos(a) * 0.55;
    mesh(ctx, new THREE.CylinderGeometry(0.11, 0.07, 0.06, 12), bowl, bx, 0.03, bz);
    mesh(ctx, new THREE.SphereGeometry(0.09, 10, 4, 0, Math.PI * 2, 0, Math.PI / 2), seed, bx, 0.035, bz).scale.y = 0.35;
  }
  // panfletos (e às vezes um saquinho de sementes) pelo chão — criados com o loot (build.js)
  level.pendingPickups ||= [];
  for (let i = 0; i < (big ? 3 : 1); i++) {
    const a = rng() * Math.PI * 2;
    const d = R + 0.5 + rng() * Math.max(0.2, area.r - R - 0.6);
    const px = x + Math.sin(a) * d;
    const pz = z + Math.cos(a) * d;
    if (!ctx.collision.overlaps(px, pz, 0.2)) level.pendingPickups.push({ id: 'jerry_pamphlet', pos: new THREE.Vector3(px, 0.01, pz) });
  }
  if (big && rng() < 0.5) level.pendingPickups.push({ id: 'sunflower_seeds', pos: new THREE.Vector3(x + 0.4, 0.01, z - 0.45) });
  // placa na parede
  const mounts = area.cells.flatMap((c) => ctx.mounts(c.x, c.y));
  if (mounts.length) {
    const m = mounts[Math.floor(rng() * mounts.length)];
    const sm = M.sign(big ? 'SALA DO JERRY' : 'JERRY É TUDO', { fg: '#9cc4ff', bg: '#0d1426', border: '#3f8cff', w: 256, h: 96 });
    ctx.disposables.push(sm, sm.map);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), sm);
    ctx.disposables.push(sign.geometry);
    sign.position.set(m.x + m.nx * 0.03, 2.0, m.z + m.nz * 0.03);
    sign.rotation.y = Math.atan2(m.nx, m.nz);
    sign.scale.set(1.2, 0.45, 1);
    ctx.group.add(sign);
  }
}

/**
 * Monta o santuário. `area` opcional (o acampamento do dono, se já escolhido).
 * @returns {boolean} se montou
 */
export function buildJerryShrine(ctx, nav, kind, area = null) {
  const { game, level, rng } = ctx;
  area ||= pickCampArea(ctx, nav.dist, nav.maxDist);
  if (!area) return false;
  for (const c of area.cells) ctx.reserve(c.x, c.y);
  // o centro da sala pode cair num pilar (Depósito): procura o ponto livre mais perto
  if (ctx.collision.overlaps(area.center.x, area.center.z, 0.7)) {
    let best = null;
    for (let r = 0.6; r <= area.r + 0.6 && !best; r += 0.3) {
      for (let k = 0; k < 16; k++) {
        const a = (k / 16) * Math.PI * 2;
        const px = area.center.x + Math.sin(a) * r;
        const pz = area.center.z + Math.cos(a) * r;
        if (!ctx.collision.overlaps(px, pz, 0.7)) {
          best = { x: px, z: pz };
          break;
        }
      }
    }
    if (best) area = { ...area, center: best, r: Math.max(1.2, area.r - Math.hypot(best.x - area.center.x, best.z - area.center.z) * 0.5) };
  }
  const big = kind === 'shrine';
  decorate(ctx, area, big);
  const { x, z } = area.center;
  // Jerry no poleiro (se não estiver voando com você)
  const sys = game.jerry;
  const jerryHere = !(sys.following && sys.tamed) && (big || rng() < 0.35);
  if (jerryHere) sys.spawn(level, x, z, { yaw: rng() * Math.PI * 2, perch: true, group: ctx.group });
  else emptyPerch(ctx, x, z);
  // Seguidores em volta, de frente para o poleiro
  const F = FACTIONS.jerry;
  const roles = big ? ['ritual', 'ritual', 'ritual', 'worker', 'patrol', 'sitter'].slice(0, 4 + Math.floor(rng() * 3)) : ['ritual', 'ritual', 'worker'].slice(0, 2 + Math.floor(rng() * 2));
  const home = { x, z, r: Math.max(1.6, area.r) };
  const idx0 = 900 + (big ? 0 : 50);
  roles.forEach((role, i) => {
    const a = (i / roles.length) * Math.PI * 2 + rng() * 0.3;
    const d = role === 'ritual' ? 1.7 : 1.2 + rng() * Math.max(0.3, area.r - 1.4);
    let px = x + Math.sin(a) * d;
    let pz = z + Math.cos(a) * d;
    if (ctx.collision.overlaps(px, pz, 0.35)) {
      px = x + Math.sin(a) * 1.1;
      pz = z + Math.cos(a) * 1.1;
    }
    const npc = spawnMember(ctx, 'jerry', role, px, pz, Math.atan2(x - px, z - pz), home, idx0 + i);
    if (npc) npc.name = F.names[(i + Math.floor(rng() * 6)) % F.names.length];
  });
  level.jerryShrine = { center: new THREE.Vector3(x, 0, z), r: area.r, kind };
  const loop = game.audio.jerryChant?.(area.center);
  if (loop) level.loops.push(loop);
  return true;
}
