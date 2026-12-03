// =============================================================================
// game/decorators/shelter.js — Abrigos M.E.G./B.N.T.G.
// (extraído de game/decorators.js)
// =============================================================================
import * as THREE from 'three';
import * as P from '../props/index.js';
import { buildingTextures, waterNormalTexture, markTexture } from '../../engine/textures/index.js';

// ---------------------------------------------------------------------------
// Abrigos (M.E.G. no Depósito, B.N.T.G. no Escritório)
// ---------------------------------------------------------------------------
export function decorateShelter(ctx) {
  const { maze, rng, batch, M, game } = ctx;
  const parent = ctx.variant === 'bntg' ? 'office' : 'warehouse';
  ctx.addPortal({ kind: 'door', style: 'reinforced', label: 'SAÍDA', mount: ctx.mountAt(1, 2, 1), target: parent, sign: true, prompt: 'Sair do abrigo' });
  ctx.addPortal({ kind: 'door', style: 'metal', label: 'HUB', mount: ctx.mountAt(1, 0, 0), target: 'hub', sign: true, prompt: 'Ir para o Hub' });
  // barricadas
  for (const [x, y, d] of [[0, 0, 2], [2, 0, 3], [0, 2, 2], [2, 2, 3], [0, 1, 2]]) P.barricade(batch, M, ctx.mountAt(x, y, d), rng);
  // gerador e luminárias portáteis com luz quente
  ctx.addBox(P.generator(batch, M, ctx.corner(2, 2, 3, 0.7).x, ctx.corner(2, 2, 3, 0.7).z, 0));
  for (const [x, y, k] of [[0, 0, 0], [2, 1, 1]]) {
    const p = ctx.corner(x, y, k, 0.5);
    const lamp = P.lampStand(batch, M, p.x, p.z);
    ctx.addBox(lamp.box, { sight: false });
    const l = new THREE.PointLight(0xffb36b, 6, 9, 1.5);
    l.position.copy(lamp.light);
    ctx.addLight(l);
  }
  // sacos de dormir (descanso)
  for (const [x, y, k] of [[0, 2, 2], [2, 0, 1]]) {
    const p = ctx.corner(x, y, k, 0.6);
    const ry = k === 1 || k === 2 ? 0 : Math.PI;
    P.sleepingBag(batch, M, p.x, p.z, ry);
    ctx.addInteractable({ position: new THREE.Vector3(p.x, 0.4, p.z), radius: 1.8, label: () => 'Descansar no saco de dormir', action: (g) => g.rest() });
  }
  // quadro de avisos
  const bm = ctx.mountAt(0, 1, 2);
  const bp = P.noticeBoard(batch, M, bm);
  ctx.addInteractable({ position: bp, radius: 2.2, label: () => 'Ler o quadro de avisos', action: (g) => g.ui.openBoard() });
  // caixotes de suprimentos (estoque limitado por visita)
  const stock = { n: 2 + Math.floor(rng() * 2) };
  for (const [x, y, k] of [[2, 0, 0], [2, 2, 0]]) {
    const p = ctx.corner(x, y, k, 0.6);
    const s = P.crateStack(batch, M, p.x, p.z, rng, 1);
    ctx.addBox(s.box);
    ctx.addInteractable({
      position: new THREE.Vector3(p.x, 0.6, p.z),
      radius: 1.8,
      label: () => (stock.n > 0 ? 'Vasculhar caixote de suprimentos' : 'Caixote vazio'),
      action: (g) => {
        if (stock.n <= 0) return g.toast('Já não sobrou nada aqui.');
        stock.n--;
        const pool = ['ration', 'ration', 'almond_water', 'battery', 'cereal_bar', 'cereal_bar', 'matches', 'rope', 'flare', 'ammo'];
        const id = pool[Math.floor(Math.random() * pool.length)];
        g.giveItem(id, 1);
      },
    });
  }
  // mesa com rádio
  const tp = ctx.cellCenter(1, 1);
  batch.add(P.UNIT.box, M.wood, P.xf(tp.x + 0.9, 0.74, tp.z - 0.9, 0, 1.2, 0.05, 0.7));
  for (const dx of [-0.5, 0.5]) for (const dz of [-0.28, 0.28]) batch.add(P.UNIT.box, M.wood, P.xf(tp.x + 0.9 + dx, 0.36, tp.z - 0.9 + dz, 0, 0.05, 0.72, 0.05));
  ctx.addBox({ minX: tp.x + 0.3, maxX: tp.x + 1.5, minZ: tp.z - 1.25, maxZ: tp.z - 0.55 }, { sight: false });
  P.radioModel(batch, M, tp.x + 1.1, 0.77, tp.z - 0.9, 0.3);
  // marca do grupo na parede
  const markTex = markTexture('shelter', ctx.variant === 'bntg' ? '#f2c230' : '#3ad17a');
  ctx.disposables.push(markTex);
  P.wallDecal(ctx.group, markTex, ctx.mountAt(2, 1, 3), 1.8, 1.2, 1.2, false, ctx.disposables);
  game.flags.lastShelter = ctx.variant;
}
