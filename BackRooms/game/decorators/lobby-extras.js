// =============================================================================
// game/decorators/lobby-extras.js — Detalhes do Nível 0 tirados das fotos de
// referência: placa de PARE com o texto espelhado ("STOP" ao contrário) no meio
// de uma sala, tomadas baixas nas paredes e grelhas de ventilação no forro.
// =============================================================================
import * as THREE from 'three';
import * as P from '../props/index.js';

/** Placa octogonal vermelha com "STOP" espelhado (fundo transparente). */
function stopTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const k = c.getContext('2d');
  const oct = (r) => {
    k.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = Math.PI / 8 + (i * Math.PI) / 4;
      k.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r);
    }
    k.closePath();
  };
  k.fillStyle = '#f2ece0';
  oct(126);
  k.fill();
  k.fillStyle = '#b8222a';
  oct(116);
  k.fill();
  k.strokeStyle = 'rgba(242,236,224,0.9)';
  k.lineWidth = 4;
  oct(108);
  k.stroke();
  k.save();
  k.translate(128, 132);
  k.scale(-1, 1); // espelhado, como na foto
  k.fillStyle = '#f2ece0';
  k.font = 'bold 66px Arial, Helvetica, sans-serif';
  k.textAlign = 'center';
  k.textBaseline = 'middle';
  k.fillText('STOP', 0, 0);
  k.restore();
  // desgaste
  for (let i = 0; i < 400; i++) {
    k.fillStyle = `rgba(0,0,0,${Math.random() * 0.08})`;
    k.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function decorateLobbyExtras(ctx) {
  const { maze, rng, batch, M } = ctx;
  const cell = maze.cell;
  const H = maze.height;

  // ---- placa de PARE no meio de uma sala ---------------------------------------
  const rooms = ctx.roomCells.filter((c) => !ctx.isReserved(c.x, c.y));
  if (rooms.length && rng() < 0.75) {
    const c = rooms[Math.floor(rng() * rooms.length)];
    ctx.reserve(c.x, c.y);
    const cc = ctx.cellCenter(c.x, c.y);
    const x = cc.x + (rng() - 0.5) * cell * 0.4;
    const z = cc.z + (rng() - 0.5) * cell * 0.4;
    const ry = rng() * Math.PI * 2;
    const tex = stopTexture();
    const face = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55, alphaTest: 0.5 });
    const back = new THREE.MeshStandardMaterial({ color: 0x8a8c88, roughness: 0.4, metalness: 0.7 });
    ctx.disposables.push(tex, face, back);
    const S = batch.at(x, 0, z, ry);
    S.part(P.UNIT.cyl, M.darkMetal, 0, 1.05, 0, 0.025, 2.1, 0.025);
    // a placa fica na frente do poste (+Z local)
    S.part(new THREE.CylinderGeometry(0.33, 0.33, 0.012, 8, 1, false, Math.PI / 8), back, 0, 2.0, 0.035, 1, 1, 1, 0, Math.PI / 2);
    S.part(new THREE.PlaneGeometry(0.7, 0.7), face, 0, 2.0, 0.0425);
    for (const y of [1.88, 2.12]) S.part(P.UNIT.sphere, M.chrome, 0, y, 0.047, 0.012, 0.012, 0.012);
    ctx.addBox({ minX: x - 0.08, maxX: x + 0.08, minZ: z - 0.08, maxZ: z + 0.08 }, { sight: false });
  }

  // ---- tomadas baixas nas paredes ---------------------------------------------------
  const plate = new THREE.MeshStandardMaterial({ color: 0xe8dfc0, roughness: 0.5 });
  ctx.disposables.push(plate);
  for (const c of ctx.openCells) {
    if (ctx.isReserved(c.x, c.y) || rng() > 0.14) continue;
    const ms = ctx.mounts(c.x, c.y);
    if (!ms.length) continue;
    const m = ms[Math.floor(rng() * ms.length)];
    const ry = Math.atan2(m.nx, m.nz);
    const tx = -m.nz;
    const tz = m.nx;
    const a = (rng() - 0.5) * cell * 0.6;
    const px = m.x + tx * a + m.nx * 0.006;
    const pz = m.z + tz * a + m.nz * 0.006;
    batch.add(P.UNIT.box, plate, P.xf(px, 0.32, pz, ry, 0.075, 0.12, 0.01));
    for (const dy of [-0.025, 0.025]) {
      for (const dx of [-0.008, 0.008]) batch.add(P.UNIT.box, M.black, P.xf(px + tx * dx + m.nx * 0.006, 0.32 + dy, pz + tz * dx + m.nz * 0.006, ry, 0.004, 0.012, 0.004));
    }
  }

  // ---- grelhas de ventilação no forro -------------------------------------------------
  for (const c of ctx.openCells) {
    if (rng() > 0.07) continue;
    const cc = ctx.cellCenter(c.x, c.y);
    const x = cc.x + (rng() < 0.5 ? -1 : 1) * cell * 0.28;
    const z = cc.z + (rng() < 0.5 ? -1 : 1) * cell * 0.28;
    batch.add(P.UNIT.box, M.plastic, P.xf(x, H - 0.008, z, 0, 0.5, 0.015, 0.5));
    for (let i = -3; i <= 3; i++) batch.add(P.UNIT.box, M.black, P.xf(x + i * 0.06, H - 0.017, z, 0, 0.025, 0.004, 0.4));
  }
}
