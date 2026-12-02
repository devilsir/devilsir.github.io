// =============================================================================
// game/stealth.js — Furtividade e "vãos" do mapa:
//   - esconderijos ocos nas paredes (painéis ocos, armários, guarda-roupas)
//   - túneis baixos nas paredes (só o jogador agachado cabe)
//   - passagens secretas atrás de painéis soltos (estreitas demais para entidades)
//   - pontos de noclip no chão (você cai pelo piso para outro lugar)
// As entidades navegam pelas arestas do labirinto: túneis e passagens ficam em
// paredes FULL, então elas nunca planejam caminho por ali, e as caixas de
// colisão dos vãos têm `entityBlock` (só o jogador atravessa).
// =============================================================================
import * as THREE from 'three';
import { DIRS, FULL, getEdge } from '../engine/maze.js';
import * as P from './props/index.js';

/** Caixa em coordenadas de mundo com UVs projetados no mundo (azulejo/papel de parede contínuos). */
export function worldBox(minX, maxX, minY, maxY, minZ, maxZ, uMeters, height) {
  const g = new THREE.BoxGeometry(maxX - minX, maxY - minY, maxZ - minZ);
  g.translate((minX + maxX) / 2, (minY + maxY) / 2, (minZ + maxZ) / 2);
  const pos = g.attributes.position;
  const nrm = g.attributes.normal;
  const uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    if (Math.abs(nrm.getY(i)) > 0.5) uv.setXY(i, x / uMeters, z / uMeters);
    else if (Math.abs(nrm.getX(i)) > 0.5) uv.setXY(i, z / uMeters, y / height);
    else uv.setXY(i, x / uMeters, y / height);
  }
  uv.needsUpdate = true;
  return g;
}

const IDENT = new THREE.Matrix4();

/**
 * Grade de duto (moldura + barras) encostada numa parede, inclinada.
 * @param {number} along   posição ao longo da parede (centro da grade)
 * @param {number} face    coordenada da face da parede (lado +)
 */
function leaningGrate(batch, M, alongX, along, face, w, h) {
  const ry = alongX ? 0.08 : Math.PI / 2 + 0.08;
  const tilt = -0.32; // topo encosta na parede
  const foot = 0.06 + Math.sin(-tilt) * h; // pé afastado o bastante para o topo tocar
  // girar primeiro (inclinação no eixo local X), depois orientar ao longo da parede
  const base = (alongX ? P.xf(along, 0, face + foot, ry) : P.xf(face + foot, 0, along, ry)).multiply(P.xf(0, 0, 0, 0, 1, 1, 1, tilt));
  const part = (lx, ly, sx, sy, sz, mat = M.metal) => batch.add(P.UNIT.box, mat, base.clone().multiply(P.xf(lx, ly, 0, 0, sx, sy, sz)));
  part(0, 0.02, w, 0.04, 0.025);
  part(0, h - 0.02, w, 0.04, 0.025);
  part(-w / 2 + 0.02, h / 2, 0.04, h, 0.025);
  part(w / 2 - 0.02, h / 2, 0.04, h, 0.025);
  for (let i = 1; i < 8; i++) part(-w / 2 + (i * w) / 8, h / 2, 0.014, h - 0.06, 0.012, M.darkMetal);
  part(0, h / 2, w - 0.06, 0.02, 0.012, M.darkMetal);
}

/**
 * Escolhe arestas FULL internas (entre duas células abertas) para túneis e passagens.
 * @returns {Map<string, 'tunnel'|'secret'>}
 */
export function planPassages(maze, rng, { tunnels = 0, secrets = 0 }, isReserved, skipKeys) {
  const out = new Map();
  if (!tunnels && !secrets) return out;
  const cands = [];
  for (let y = 0; y < maze.H; y++) {
    for (let x = 0; x < maze.W; x++) {
      if (maze.solid[y * maze.W + x]) continue;
      for (const d of [1, 3]) {
        const nx = x + DIRS[d].dx;
        const ny = y + DIRS[d].dy;
        if (nx >= maze.W || ny >= maze.H || maze.solid[ny * maze.W + nx]) continue;
        if (getEdge(maze, x, y, d) !== FULL) continue;
        if (isReserved(x, y) || isReserved(nx, ny)) continue;
        const key = d === 1 ? `h:${(y + 1) * maze.W + x}` : `v:${y * (maze.W + 1) + x + 1}`;
        if (skipKeys.has(key)) continue;
        cands.push(key);
      }
    }
  }
  for (let i = cands.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [cands[i], cands[j]] = [cands[j], cands[i]];
  }
  for (let i = 0; i < tunnels && cands.length; i++) out.set(cands.pop(), 'tunnel');
  for (let i = 0; i < secrets && cands.length; i++) out.set(cands.pop(), 'secret');
  return out;
}

/**
 * Constrói um segmento de parede com vão (túnel baixo ou passagem secreta).
 * @param {object} ctx   contexto do levelgen
 * @param {object} seg   segmento {x, z, rot, box}
 * @param {'tunnel'|'secret'} kind
 */
export function buildPassage(ctx, seg, kind, wallMat, { height, uMeters, minY = 0 }) {
  const { batch, M, collision } = ctx;
  const alongX = Math.abs(seg.rot) < 0.1;
  const b = seg.box;
  const a0 = alongX ? b.minX : b.minZ;
  const a1 = alongX ? b.maxX : b.maxZ;
  const t0 = alongX ? b.minZ : b.minX;
  const t1 = alongX ? b.maxZ : b.maxX;
  const c = alongX ? seg.x : seg.z;
  const gw = kind === 'tunnel' ? 1.0 : 0.78;
  const gh = kind === 'tunnel' ? 1.02 : 2.1;
  const box3 = (s0, s1, y0, y1, d0 = t0, d1 = t1) =>
    alongX ? worldBox(s0, s1, y0, y1, d0, d1, uMeters, height) : worldBox(d0, d1, y0, y1, s0, s1, uMeters, height);
  const col = (s0, s1, extra = {}) =>
    collision.addBox(alongX ? { minX: s0, maxX: s1, minZ: t0, maxZ: t1, ...extra } : { minX: t0, maxX: t1, minZ: s0, maxZ: s1, ...extra });

  batch.add(box3(a0, c - gw / 2, minY, height), wallMat, IDENT);
  batch.add(box3(c + gw / 2, a1, minY, height), wallMat, IDENT);
  batch.add(box3(c - gw / 2, c + gw / 2, gh, height), wallMat, IDENT);
  if (minY < 0) batch.add(box3(c - gw / 2, c + gw / 2, minY, 0), wallMat, IDENT);
  col(a0, c - gw / 2);
  col(c + gw / 2, a1);

  const center = alongX ? { x: c, z: seg.z } : { x: seg.x, z: c };
  if (kind === 'tunnel') {
    // duto metálico atravessando a parede (grossa: ver tunnelThickness em build.js).
    // As chapas ficam POR DENTRO do vão e a moldura sobressai das faces — nada
    // coincide com as faces da parede (antes a luva brigava com a parede: z-fighting).
    const ins = 0.03; // chapa do duto
    const fw = 0.075; // largura da moldura
    const lip = 0.035; // quanto a moldura sobressai da parede
    const e0 = t0 - 0.002;
    const e1 = t1 + 0.002;
    const s0 = c - gw / 2;
    const s1 = c + gw / 2;
    batch.add(box3(s0, s0 + ins, 0, gh, e0, e1), M.darkMetal, IDENT);
    batch.add(box3(s1 - ins, s1, 0, gh, e0, e1), M.darkMetal, IDENT);
    batch.add(box3(s0, s1, gh - ins, gh, e0, e1), M.darkMetal, IDENT);
    batch.add(box3(s0 + ins, s1 - ins, 0, 0.018, e0, e1), M.darkMetal, IDENT);
    // nervuras do duto
    for (let d = t0 + 0.12; d < t1 - 0.08; d += 0.22) {
      batch.add(box3(s0 + ins, s0 + ins + 0.012, 0.018, gh - ins, d, d + 0.025), M.metal, IDENT);
      batch.add(box3(s1 - ins - 0.012, s1 - ins, 0.018, gh - ins, d, d + 0.025), M.metal, IDENT);
      batch.add(box3(s0 + ins, s1 - ins, gh - ins - 0.012, gh - ins, d, d + 0.025), M.metal, IDENT);
    }
    // moldura nas duas faces, com rebites
    for (const [d0, d1, dr] of [[t1, t1 + lip, t1 + lip], [t0 - lip, t0, t0 - lip]]) {
      batch.add(box3(s0 - fw, s0 + ins, 0, gh + fw, d0, d1), M.metal, IDENT);
      batch.add(box3(s1 - ins, s1 + fw, 0, gh + fw, d0, d1), M.metal, IDENT);
      batch.add(box3(s0 - fw, s1 + fw, gh - ins, gh + fw, d0, d1), M.metal, IDENT);
      for (const [rs, ry] of [[s0 - fw / 2, 0.15], [s0 - fw / 2, gh - 0.1], [s1 + fw / 2, 0.15], [s1 + fw / 2, gh - 0.1], [c - 0.3, gh + fw / 2], [c + 0.3, gh + fw / 2]]) {
        const rp = alongX ? [rs, ry, dr] : [dr, ry, rs];
        batch.add(P.UNIT.sphere, M.darkMetal, P.xf(rp[0], rp[1], rp[2], 0, 0.011, 0.011, 0.011));
      }
    }
    // grade do duto arrancada, encostada na parede ao lado
    leaningGrate(batch, M, alongX, c + gw / 2 + fw + 0.45, t1, gw - 0.05, gh - 0.05);
    const g = alongX ? { x: c + gw / 2 + fw + 0.45, z: t1 + 0.15 } : { x: t1 + 0.15, z: c + gw / 2 + fw + 0.45 };
    collision.addBox({ minX: g.x - (alongX ? 0.48 : 0.15), maxX: g.x + (alongX ? 0.48 : 0.15), minZ: g.z - (alongX ? 0.15 : 0.48), maxZ: g.z + (alongX ? 0.15 : 0.48), blocksSight: false });
    col(c - gw / 2, c + gw / 2, { entityBlock: true, needsCrouch: true });
    return { kind, center };
  }
  // passagem secreta: painel solto com a mesma textura da parede
  const panelState = { open: false, t: 0 };
  const pmat = wallMat.clone();
  pmat.color = new THREE.Color(0.93, 0.93, 0.93);
  ctx.disposables.push(pmat);
  const geo = box3(c - gw / 2 + 0.01, c + gw / 2 - 0.01, 0, gh, t0 + 0.01, t1 - 0.01);
  // pivô na borda esquerda do vão
  const hinge = alongX ? new THREE.Vector3(c - gw / 2, 0, (t0 + t1) / 2) : new THREE.Vector3((t0 + t1) / 2, 0, c - gw / 2);
  geo.translate(-hinge.x, 0, -hinge.z);
  const panel = new THREE.Mesh(geo, pmat);
  panel.position.copy(hinge);
  panel.castShadow = panel.receiveShadow = true;
  ctx.group.add(panel);
  col(c - gw / 2, c + gw / 2, { entityBlock: true, panel: panelState });
  for (const s of [-1, 1]) {
    const pos = alongX ? new THREE.Vector3(c, 1.1, seg.z + s * 0.4) : new THREE.Vector3(seg.x + s * 0.4, 1.1, c);
    ctx.addInteractable({
      position: pos,
      radius: 1.35,
      facing: 0.75,
      label: () => (panelState.open ? 'Fechar o painel solto' : 'Empurrar o painel solto da parede'),
      action: (g) => {
        panelState.open = !panelState.open;
        g.audio.doorOpen(pos, 'wood');
        if (panelState.open && !g.flags.secretHint) {
          g.flags.secretHint = true;
          g.toast('Uma passagem estreita. Só você cabe aqui — eles não.', 4);
        }
      },
    });
  }
  ctx.onUpdate((dt) => {
    const target = panelState.open ? 1 : 0;
    panelState.t += (target - panelState.t) * Math.min(1, dt * 6);
    panel.rotation.y = panelState.t * (Math.PI / 2) * 0.92;
  });
  return { kind, center };
}

// ---------------------------------------------------------------------------
// Esconderijos ocos
// ---------------------------------------------------------------------------
const HIDE_STYLES = {
  panel: { label: 'painel oco da parede', w: 1.0, d: 0.5, h: 2.2 },
  locker: { label: 'armário de metal', w: 0.8, d: 0.55, h: 2.0 },
  wardrobe: { label: 'guarda-roupa', w: 1.1, d: 0.6, h: 2.1 },
  tile: { label: 'cabine de azulejos', w: 1.0, d: 0.6, h: 2.2 },
};

/** Caixa aberta na frente (+Z local): só fundo, laterais, teto e chão — o forro de dentro do esconderijo. */
function openFrontBox(w, h, d) {
  const g = new THREE.BoxGeometry(w, h, d);
  // grupos do BoxGeometry: +x, -x, +y, -y, +z, -z (6 índices cada) → tira o +z
  const idx = Array.from(g.index.array);
  idx.splice(24, 6);
  g.setIndex(idx);
  g.clearGroups();
  return g;
}

/**
 * Espalha esconderijos embutidos nas paredes. A parede da célula é engrossada
 * (flancos + verga com o mesmo material) e o armário fica num nicho: por fora
 * parece uma parede grossa com uma porta; por dentro há um forro escuro e a
 * porta some enquanto você está lá (a vista passa pelas frestas do #hide-overlay).
 * @returns {Array} lista de spots {pos, front, yaw, label, door, cam}
 */
export function addHideSpots(ctx, count, style, wallMat, { height, uMeters }) {
  const spots = [];
  if (!count) return spots;
  const S = HIDE_STYLES[style] || HIDE_STYLES.panel;
  const { batch, M, rng, maze } = ctx;
  const cells = ctx.openCells.filter((c) => !ctx.isReserved(c.x, c.y) && (!ctx.floorY || ctx.floorY[c.y * maze.W + c.x] >= 0));
  for (let i = cells.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [cells[i], cells[j]] = [cells[j], cells[i]];
  }
  const bodyMat = style === 'locker' ? M.metal : style === 'wardrobe' ? M.darkWood : wallMat;
  let doorMat = style === 'locker' ? M.darkMetal : style === 'wardrobe' ? M.wood : null;
  if (!doorMat) {
    // painel oco: o mesmo papel de parede, um pouco mais escuro e gasto
    doorMat = wallMat.clone();
    doorMat.color = new THREE.Color(0.78, 0.76, 0.7);
    ctx.disposables.push(doorMat);
  }
  // forro interno (só visto de dentro): escuro, áspero
  const liningMat = new THREE.MeshStandardMaterial({ color: style === 'locker' ? 0x2a2c2d : style === 'wardrobe' ? 0x24170c : 0x3a342a, roughness: 0.95, metalness: style === 'locker' ? 0.3 : 0, side: THREE.BackSide });
  const frameMat = style === 'locker' ? M.darkMetal : style === 'wardrobe' ? M.darkWood : M.black;
  ctx.disposables.push(liningMat);
  const half = maze.cell / 2;
  const D = S.d;
  for (const c of cells) {
    if (spots.length >= count) break;
    const mounts = ctx.mounts(c.x, c.y);
    if (!mounts.length) continue;
    const m = mounts[Math.floor(rng() * mounts.length)];
    ctx.reserve(c.x, c.y);
    const tx = -m.nz;
    const tz = m.nx;
    const ry = Math.atan2(m.nx, m.nz);
    /** caixa em coordenadas da parede: a = ao longo dela, n = para fora, y = altura */
    const wallBox = (a0, a1, n0, n1, y0, y1) => {
      const xs = [m.x + tx * a0 + m.nx * n0, m.x + tx * a1 + m.nx * n1];
      const zs = [m.z + tz * a0 + m.nz * n0, m.z + tz * a1 + m.nz * n1];
      return { minX: Math.min(...xs), maxX: Math.max(...xs), minZ: Math.min(...zs), maxZ: Math.max(...zs), y0, y1 };
    };
    const addWall = (b, mat) => batch.add(worldBox(b.minX, b.maxX, b.y0, b.y1, b.minZ, b.maxZ, uMeters, height), mat, IDENT);
    const hw = S.w / 2;
    // parede engrossada: flancos dos dois lados e verga até o teto
    addWall(wallBox(-half, -hw - 0.04, 0, D, 0, height), wallMat);
    addWall(wallBox(hw + 0.04, half, 0, D, 0, height), wallMat);
    addWall(wallBox(-hw - 0.04, hw + 0.04, 0, D, S.h + 0.04, height), wallMat);
    // batente em volta do nicho
    addWall(wallBox(-hw - 0.04, -hw, 0, D + 0.02, 0, S.h + 0.04), frameMat);
    addWall(wallBox(hw, hw + 0.04, 0, D + 0.02, 0, S.h + 0.04), frameMat);
    addWall(wallBox(-hw, hw, 0, D + 0.02, S.h, S.h + 0.04), frameMat);
    // corpo do armário (por fora só aparece a moldura em volta da porta)
    addWall(wallBox(-hw, hw, 0, D - 0.004, 0, S.h), bodyMat);
    // forro interno: aberto na frente, visto só de dentro
    batch.add(openFrontBox(S.w - 0.02, S.h - 0.02, D - 0.03), liningMat, P.xf(m.x + m.nx * (D / 2 - 0.01), S.h / 2, m.z + m.nz * (D / 2 - 0.01), ry));
    // gancho/cabide dentro (detalhe para quem olha de dentro)
    batch.add(P.UNIT.cyl, M.chrome, P.xf(m.x + m.nx * 0.12, S.h - 0.25, m.z + m.nz * 0.12, ry, 0.008, S.w * 0.8, 0.008, 0, Math.PI / 2));

    // porta (malha própria: some enquanto você está escondido)
    const door = new THREE.Group();
    const db = new P.PropBatch();
    const fx = m.x + m.nx * (D + 0.012);
    const fz = m.z + m.nz * (D + 0.012);
    db.add(P.UNIT.box, doorMat, P.xf(fx, S.h / 2, fz, ry, S.w - 0.02, S.h - 0.02, 0.024));
    for (let k = 0; k < 8; k++) {
      const y = 1.22 + k * 0.065;
      db.add(P.UNIT.box, M.black, P.xf(fx + m.nx * 0.013, y, fz + m.nz * 0.013, ry, S.w * 0.62, 0.022, 0.01));
    }
    for (let k = 0; k < 4; k++) {
      const y = 0.18 + k * 0.065;
      db.add(P.UNIT.box, M.black, P.xf(fx + m.nx * 0.013, y, fz + m.nz * 0.013, ry, S.w * 0.62, 0.022, 0.01));
    }
    db.add(P.UNIT.box, M.chrome, P.xf(fx + m.nx * 0.03 + tx * S.w * 0.36, 1.05, fz + m.nz * 0.03 + tz * S.w * 0.36, ry, 0.03, 0.18, 0.03));
    db.build(door);
    ctx.group.add(door);
    door.traverse((o) => o.geometry && ctx.disposables.push(o.geometry));

    const col = wallBox(-half, half, 0, D + 0.04, 0, height);
    ctx.addBox({ minX: col.minX, maxX: col.maxX, minZ: col.minZ, maxZ: col.maxZ });
    const spot = {
      pos: new THREE.Vector3(m.x + m.nx * (D * 0.42), 0, m.z + m.nz * (D * 0.42)),
      front: { x: m.x + m.nx * (D + 0.75), z: m.z + m.nz * (D + 0.75) },
      yaw: Math.atan2(-m.nx, -m.nz), // a câmera olha para fora (na direção da normal)
      label: S.label,
      door,
    };
    spots.push(spot);
    ctx.addInteractable({
      position: new THREE.Vector3(fx, 1.2, fz),
      radius: 1.8,
      facing: 0.4,
      label: () => `Esconder-se no ${S.label}`,
      action: (g) => g.player.hide(spot),
      enabled: () => !ctx.game.player.hidden && !spot.occupant, // ocupado por um NPC/amigo com medo (game/npc/fear.js)
    });
  }
  return spots;
}

// ---------------------------------------------------------------------------
// Noclip pelo chão
// ---------------------------------------------------------------------------
/** Manchas onde o piso "não está bem ali": pisar nelas faz você cair para outro lugar. */
export function addFloorNoclips(ctx, count, floorMat, makeWobble) {
  const out = [];
  if (!count) return out;
  const { maze, rng } = ctx;
  const cells = ctx.openCells.filter((c) => !ctx.isReserved(c.x, c.y) && (!ctx.floorY || ctx.floorY[c.y * maze.W + c.x] >= 0));
  for (let i = 0; i < count && cells.length; i++) {
    const c = cells.splice(Math.floor(rng() * cells.length), 1)[0];
    ctx.reserve(c.x, c.y);
    const cc = ctx.cellCenter(c.x, c.y);
    const x = cc.x + (rng() - 0.5) * maze.cell * 0.4;
    const z = cc.z + (rng() - 0.5) * maze.cell * 0.4;
    const size = 1.3;
    const geo = new THREE.PlaneGeometry(size, size).rotateX(-Math.PI / 2);
    const uv = geo.attributes.uv;
    for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * (size / maze.cell) + 0.3, uv.getY(k) * (size / maze.cell) + 0.1);
    const mat = makeWobble(floorMat);
    ctx.disposables.push(mat, geo);
    const patch = new THREE.Mesh(geo, mat);
    patch.position.set(x, 0.004, z);
    patch.receiveShadow = true;
    ctx.group.add(patch);
    out.push({ x, z, r: 0.5 });
  }
  return out;
}
