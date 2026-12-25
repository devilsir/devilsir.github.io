// =============================================================================
// game/factions/community.js — Povoa um andar com comunidades (na geração).
// - Dono do andar: acampamento numa sala grande longe do spawn (luz, sacos de
//   dormir, caixas, placa, gerador/velas) com 4–8 membros em papéis variados
//   (guarda, comerciante, trabalhador, sentado, patrulha, ritual).
// - Desafiante do andar: patrulha de 2–3 membros rondando o labirinto.
// - Independentes: 1–2 andarilhos sem grupo (neutros para todos).
// - Território livre: às vezes um grupinho de Errantes de passagem.
// Chamado por game/level/build.js logo após a decoração do bioma.
// =============================================================================
import * as THREE from 'three';
import * as P from '../props/index.js';
import { createNPC } from '../npc/index.js';
import { FACTIONS } from './data.js';
import { makeController } from './behavior.js';
import { jerryShrineKind, buildJerryShrine } from '../jerry/shrine.js';

const ROSTER = {
  meg: ['guard', 'guard', 'trader', 'sitter', 'patrol', 'worker', 'sitter'],
  bntg: ['trader', 'trader', 'guard', 'sitter', 'worker', 'worker'],
  errantes: ['trader', 'sitter', 'worker', 'sitter', 'worker', 'patrol'],
  culto: ['ritual', 'ritual', 'ritual', 'trader', 'ritual', 'worker'],
  saqueadores: ['guard', 'guard', 'trader', 'patrol', 'sitter', 'guard'],
  jerry: ['ritual', 'ritual', 'worker', 'patrol', 'ritual', 'sitter'],
  independentes: ['worker', 'sitter'],
};

/** Escolhe a área do acampamento: maior sala longe do spawn (ou célula aberta). */
export function pickCampArea(ctx, dist, maxDist) {
  const { maze, rng } = ctx;
  const W = maze.W;
  const rooms = (maze.rooms || [])
    .filter((r) => r.w * r.h >= 6)
    .map((r) => {
      const cx = Math.floor(r.x0 + r.w / 2);
      const cy = Math.floor(r.y0 + r.h / 2);
      let reserved = 0;
      for (let y = r.y0; y < r.y0 + r.h; y++) for (let x = r.x0; x < r.x0 + r.w; x++) if (ctx.isReserved(x, y)) reserved++;
      return { r, cx, cy, d: dist[cy * W + cx], reserved };
    })
    .filter((o) => o.d >= maxDist * 0.25 && o.reserved <= 1);
  if (rooms.length) {
    rooms.sort((a, b) => b.r.w * b.r.h - a.r.w * a.r.h + (rng() - 0.5) * 6);
    const o = rooms[0];
    const cells = [];
    for (let y = o.r.y0; y < o.r.y0 + o.r.h; y++) for (let x = o.r.x0; x < o.r.x0 + o.r.w; x++) cells.push({ x, y });
    const c0 = ctx.cellCenter(o.r.x0, o.r.y0);
    const c1 = ctx.cellCenter(o.r.x0 + o.r.w - 1, o.r.y0 + o.r.h - 1);
    return { center: { x: (c0.x + c1.x) / 2, z: (c0.z + c1.z) / 2 }, r: Math.min(c1.x - c0.x, c1.z - c0.z) / 2 + maze.cell * 0.35, cells, room: o.r };
  }
  // sem salas (Hub, abrigos, subúrbio): célula aberta com vizinhos abertos
  const cands = ctx.openCells.filter((c) => dist[c.y * W + c.x] >= maxDist * 0.3 && !ctx.isReserved(c.x, c.y));
  if (!cands.length) return null;
  const c = cands[Math.floor(rng() * cands.length)];
  const cc = ctx.cellCenter(c.x, c.y);
  return { center: { x: cc.x, z: cc.z }, r: maze.cell * 0.45, cells: [c], room: null };
}

export function spawnMember(ctx, faction, role, x, z, yaw, home, idx) {
  const { game, rng, level } = ctx;
  // destino de quem já foi recrutado/convertido nesta seção (não duplica ao voltar)
  const fate = game.factions.fates?.[`${level.id}:${level.seed}:${idx}`];
  if (fate === 'party' || fate === 'gone') return null;
  if (fate === 'jerry') faction = 'jerry';
  const F = FACTIONS[faction];
  const sitting = role === 'sitter';
  const npc = createNPC(F.kind === 'member' ? 'member' : F.kind, { rng, faction, name: F.names[Math.floor(rng() * F.names.length)], sitting }, game);
  npc.member = true;
  npc.role = role;
  npc.home = home;
  npc.hp = F.armed ? 120 : 90;
  npc.key = `${level.id}:${level.seed}:${idx}`;
  npc.controller = makeController(npc);
  npc.place(x, z, yaw);
  if (role === 'trader') npc.shop = true;
  ctx.group.add(npc.group);
  level.npcs.push(npc);
  level.interactables.push(npc.interactable);
  return npc;
}

/** Props do acampamento (iluminado, com cara de gente morando). */
function buildCamp(ctx, faction, area) {
  const { batch, M, rng } = ctx;
  const { x, z } = area.center;
  const F = FACTIONS[faction];
  P.lampStand(batch, M, x, z, 1.6);
  ctx.addBox({ minX: x - 0.18, maxX: x + 0.18, minZ: z - 0.18, maxZ: z + 0.18 }, { sight: false });
  ctx.addFixture({ x, y: 1.6, z, ly: 1.75, style: 'none', type: faction === 'culto' ? 'flicker' : 'normal', color: faction === 'culto' ? 0xff8a50 : 0xffd9a0, intensityMul: 0.9, sensitive: false });
  const n = 3 + Math.floor(rng() * 3);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + rng() * 0.4;
    const d = Math.min(area.r - 0.4, 1.6 + rng() * 0.8);
    const sx = x + Math.sin(a) * d;
    const sz = z + Math.cos(a) * d;
    if (ctx.collision.overlaps(sx, sz, 0.4)) continue;
    if (faction === 'culto') {
      // velas acesas em círculo
      batch.add(P.UNIT.cyl, M.cloth, P.xf(sx, 0.1, sz, 0, 0.04, 0.2, 0.04));
      batch.add(P.UNIT.sphere, M.bulbWarm, P.xf(sx, 0.23, sz, 0, 0.025, 0.04, 0.025));
    } else P.sleepingBag(batch, M, sx, sz, a + Math.PI / 2);
  }
  // caixas e gerador junto a uma parede do acampamento
  const mounts = area.cells.flatMap((c) => ctx.mounts(c.x, c.y));
  if (mounts.length) {
    const m = mounts[Math.floor(rng() * mounts.length)];
    const cx = m.x + m.nx * 0.6;
    const cz = m.z + m.nz * 0.6;
    if (!ctx.collision.overlaps(cx, cz, 0.5)) {
      const box = F.armed ? P.generator(batch, M, cx, cz, Math.atan2(m.nx, m.nz)) : P.crateStack(batch, M, cx, cz, rng, 2).box;
      if (box) ctx.addBox(box, { sight: false });
    }
    // placa do grupo na parede
    const sm = M.sign(F.name.toUpperCase(), { fg: F.hex, bg: '#141210', border: F.hex, w: 256, h: 96 });
    ctx.disposables.push(sm, sm.map);
    const sign = new THREE.Mesh(P.UNIT.plane, sm);
    const m2 = mounts[Math.floor(rng() * mounts.length)];
    sign.position.set(m2.x + m2.nx * 0.03, 2.0, m2.z + m2.nz * 0.03);
    sign.rotation.y = Math.atan2(m2.nx, m2.nz);
    sign.scale.set(1.1, 0.42, 1);
    ctx.group.add(sign);
  }
}

/**
 * @param {object} ctx  contexto do levelgen
 * @param {{dist:Int32Array|number[], maxDist:number}} nav
 */
export function populateCommunities(ctx, nav) {
  const { game, level, rng, maze } = ctx;
  const fl = game.factions.floor(level.id);
  if (!fl || ctx.biome.desolate) return;
  let idx = 0;
  const far = (frac) => {
    const pool = ctx.openCells.filter((c) => nav.dist[c.y * maze.W + c.x] >= nav.maxDist * frac && !ctx.isReserved(c.x, c.y));
    return pool.length ? pool[Math.floor(rng() * pool.length)] : null;
  };

  // Sala do Jerry (níveis-casa ou andar dominado pelos Seguidores) — game/jerry/shrine.js
  const shrine = jerryShrineKind(ctx);
  if (shrine && buildJerryShrine(ctx, nav, shrine)) {
    const js = level.jerryShrine;
    if (fl.owner === 'jerry') level.community = { faction: 'jerry', center: js.center, r: js.r };
  }
  // acampamento do dono
  const owner = fl.owner === 'jerry' ? null : fl.owner || (rng() < 0.4 ? 'errantes' : null);
  if (owner) {
    const area = pickCampArea(ctx, nav.dist, nav.maxDist);
    if (area) {
      for (const c of area.cells) ctx.reserve(c.x, c.y);
      buildCamp(ctx, owner, area);
      const roster = ROSTER[owner].slice(0, fl.owner ? 4 + Math.floor(rng() * 3) + (fl.strength > 70 ? 1 : 0) : 3);
      const home = { x: area.center.x, z: area.center.z, r: Math.max(1.5, area.r) };
      roster.forEach((role, i) => {
        const a = (i / roster.length) * Math.PI * 2 + rng() * 0.3;
        const d = role === 'ritual' ? 1.3 : 0.9 + rng() * Math.max(0.3, area.r - 1.2);
        let x = area.center.x + Math.sin(a) * d;
        let z = area.center.z + Math.cos(a) * d;
        if (ctx.collision.overlaps(x, z, 0.35)) {
          x = area.center.x + Math.sin(a) * 0.8;
          z = area.center.z + Math.cos(a) * 0.8;
        }
        const yaw = Math.atan2(area.center.x - x, area.center.z - z); // olham para a luz
        spawnMember(ctx, owner, role, x, z, yaw, home, idx++);
      });
      level.community = { faction: owner, center: new THREE.Vector3(area.center.x, 0, area.center.z), r: area.r };
      const loop = game.audio.crowdLoop?.(area.center);
      if (loop) level.loops.push(loop);
    }
  }
  // patrulha do grupo desafiante
  if (fl.challenger) {
    const c = far(0.35);
    if (c) {
      const cc = ctx.cellCenter(c.x, c.y);
      const n = 2 + Math.floor(rng() * 2);
      for (let i = 0; i < n; i++) spawnMember(ctx, fl.challenger, 'patrol', cc.x + (rng() - 0.5) * 1.2, cc.z + (rng() - 0.5) * 1.2, rng() * 6, { x: cc.x, z: cc.z, r: 12 }, idx++);
    }
  }
  // andarilhos sem grupo
  const nInd = rng() < 0.6 ? 1 + Math.floor(rng() * 2) : 0;
  for (let i = 0; i < nInd; i++) {
    const c = far(0.2);
    if (!c) break;
    const cc = ctx.cellCenter(c.x, c.y);
    spawnMember(ctx, 'independentes', rng() < 0.5 ? 'worker' : 'sitter', cc.x, cc.z, rng() * 6, { x: cc.x, z: cc.z, r: 6 }, idx++);
  }
}
