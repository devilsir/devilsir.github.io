// =============================================================================
// game/facelings.js — Os Sem-Rosto (Entidade 9): gente que anda, espera, faz fila,
// com pele lisa onde devia haver cara. Não atacam. Se você chega perto, param e
// viram a cabeça para você. Um golpe em um deles e todos em volta reagem.
//   addFacelings(ctx, n, { avatars, role })   espalha n pelo nível
//   makeFaceling(game, level, x, z, yaw, o)   um só (eventos: procissão)
//   coverFace(rig)                            tapa o rosto de um avatar Rocketbox
// =============================================================================
import * as THREE from 'three';
import { createNPC } from './npc/index.js';
import { cellCenter, worldToCell, passable, DIRS } from '../engine/maze.js';
import { navTo } from './npc/walk.js';
import { hurt } from './traps.js';

const WALKERS = ['rb:Male_Adult_03', 'rb:Male_Adult_04', 'rb:Male_Adult_18', 'rb:Female_Adult_09', 'rb:Female_Adult_15', 'rb:Female_Adult_02', 'rb:Male_Adult_05', 'rb:Female_Adult_04', 'rb:Male_Adult_07', 'rb:Female_Adult_07'];
const skins = new Map(); // avatar → cor da pele
const SKIN_BONES = ['Bip01_RCheek', 'Bip01_LCheek', 'Bip01_MNose'];

/** A textura já chegou? (o modelo fica pronto antes das imagens dele) */
const arrived = (m) => !!m.map?.image?.width && m.map.image.complete !== false;

/** Cor da pele: a média das bochechas na textura, sem o mais claro nem o mais escuro. */
function skinColor({ mesh, mat }) {
  const g = mesh.geometry;
  const S = g.attributes.skinIndex;
  const W = g.attributes.skinWeight;
  const uv = g.attributes.uv;
  const names = mesh.skeleton.bones.map((b) => b.name);
  const ids = SKIN_BONES.map((n) => names.indexOf(n));
  const img = mat.map.image;
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const k = c.getContext('2d', { willReadFrequently: true });
  k.drawImage(img, 0, 0, 256, 256);
  const d = k.getImageData(0, 0, 256, 256).data;
  const list = [];
  for (let i = 0; i < S.count; i++) {
    let w = 0;
    for (let j = 0; j < 4; j++) if (ids.includes(S.getComponent(i, j))) w += W.getComponent(i, j);
    if (w < 0.45) continue;
    const v = mat.map.flipY ? 1 - uv.getY(i) : uv.getY(i);
    const o = (Math.min(255, Math.max(0, Math.floor(v * 256))) * 256 + Math.min(255, Math.max(0, Math.floor(uv.getX(i) * 256)))) * 4;
    list.push([d[o], d[o + 1], d[o + 2]]);
  }
  list.sort((a, b) => a[0] + a[1] + a[2] - b[0] - b[1] - b[2]);
  const mid = list.slice(Math.floor(list.length * 0.4), Math.ceil(list.length * 0.8));
  const n = mid.length || 1;
  const m = mid.reduce((s, q) => [s[0] + q[0] / n, s[1] + q[1] / n, s[2] + q[2] / n], [0, 0, 0]);
  return new THREE.Color().setRGB(m[0] / 255, m[1] / 255, m[2] / 255, THREE.SRGBColorSpace);
}

/** Casca lisa sobre o rosto, com a cor de pele do próprio avatar. */
export function coverFace(rig) {
  const head = rig.bone('Head');
  const eye = rig.bone('Bip01_LEye');
  if (!head || !eye) return;
  let src = null;
  rig.root.traverse((o) => {
    if (!o.isSkinnedMesh) return;
    const mats = [o.material].flat();
    const i = mats.findIndex((m) => /head/i.test(m.name) && !/opacity/i.test(m.name));
    if (i >= 0) src = { mesh: o, mat: mats[i] };
  });
  if (!src) return;
  if (!skins.has(rig.key) && arrived(src.mat)) skins.set(rig.key, skinColor(src));
  const geo = new THREE.SphereGeometry(1, 28, 20);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    // oval de rosto: queixo mais fino, frente um pouco achatada
    const y = p.getY(i);
    p.setX(i, p.getX(i) * (1 - Math.max(0, -y) * 0.22));
    if (p.getZ(i) > 0) p.setZ(i, p.getZ(i) * (0.94 - Math.max(0, -y) * 0.06));
  }
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ color: skins.get(rig.key) || 0xb08a70, roughness: 0.58 });
  rig.materials.push(mat);
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  // imagem ainda a caminho: tom de pele médio, e a cor certa assim que ela chegar
  if (!skins.has(rig.key)) m.onBeforeRender = () => {
    if (!skins.has(rig.key) && !arrived(src.mat)) return;
    if (!skins.has(rig.key)) skins.set(rig.key, skinColor(src));
    mat.color.copy(skins.get(rig.key));
    m.onBeforeRender = () => {};
  };
  rig.root.updateWorldMatrix(true, true);
  const a = eye.getWorldPosition(new THREE.Vector3());
  const b = rig.bone('Bip01_REye').getWorldPosition(new THREE.Vector3());
  const lip = rig.bone('Bip01_MBottomLip').getWorldPosition(new THREE.Vector3());
  const mid = a.add(b).multiplyScalar(0.5).lerp(lip, 0.42);
  rig.root.worldToLocal(mid);
  m.position.set(mid.x, mid.y - 0.004, mid.z - 0.034);
  m.scale.set(0.075, 0.115, 0.084); // a frente passa da ponta do nariz
  rig.root.add(m);
  m.updateMatrixWorld(true);
  head.attach(m);
  rig.root.userData.face = null; // nada de boca nem piscada por baixo
  return m;
}

export function makeFaceling(game, level, x, z, yaw, { avatars = WALKERS, walk = 1.05, route = null, name = 'Sem-Rosto' } = {}) {
  const npc = createNPC('faceling', { name, faction: 'none', avatar: avatars[Math.floor(Math.random() * avatars.length)] }, game);
  npc.faction = 'none';
  npc.faceless = true;
  if (npc.model.rig) coverFace(npc.model.rig);
  npc.place(x, z, yaw);
  npc.route = route;
  let rest = Math.random() * 4;
  let stare = 0;
  let goal = null;
  npc.controller = (dt, g, lvl, dist) => {
    const p = g.player;
    if (npc.angry > 0) {
      // ofendido: vem atrás e arranha
      npc.angry -= dt;
      npc.hitT = (npc.hitT || 0) - dt;
      if (dist < 1.1 && npc.hitT <= 0 && !p.hidden) {
        npc.hitT = 1.1;
        npc.possessedStrike = 0.29;
        g.audio.punch?.(npc.pos);
        hurt(g, { energy: 0.07, sanity: 0.04, shake: 0.4, red: 0.4 });
      }
      return { moving: dist > 0.9 && !p.hidden && navTo(npc, p.pos.x, p.pos.z, 3.1, dt, lvl) };
    }
    if (npc.route) {
      // em fila: não para para ninguém
      const t = npc.route[0];
      if (!t) return { moving: false };
      if (Math.hypot(t.x - npc.pos.x, t.z - npc.pos.z) < 0.6) npc.route.shift();
      return { moving: navTo(npc, t.x, t.z, walk, dt, lvl) };
    }
    if (dist < 3.6 && !p.hidden) {
      stare += dt;
      goal = null;
      if (stare > 1.5 && !g.flags.facelingHint) {
        g.flags.facelingHint = true;
        g.toast('Não há rosto ali. Mesmo assim, ele está olhando para você.', 4);
        g.flags.journalTips.add('Sem-Rosto: andam por lugares que parecem habitados. Não atacam quem os deixa em paz. Não bata em nenhum.');
      }
      return { moving: false };
    }
    stare = 0;
    if (rest > 0) {
      rest -= dt;
      return { moving: false };
    }
    if (!goal) {
      const { maze } = lvl;
      let c = worldToCell(maze, npc.pos.x, npc.pos.z);
      for (let i = 0; i < 4; i++) {
        const ds = [0, 1, 2, 3].filter((d) => passable(maze, c.x, c.y, d));
        if (!ds.length) break;
        const d = ds[Math.floor(Math.random() * ds.length)];
        c = { x: c.x + DIRS[d].dx, y: c.y + DIRS[d].dy };
      }
      goal = { ...cellCenter(maze, c.x, c.y), t: 22 };
      goal.x += (Math.random() - 0.5) * maze.cell * 0.4;
      goal.z += (Math.random() - 0.5) * maze.cell * 0.4;
    }
    goal.t -= dt;
    const moving = navTo(npc, goal.x, goal.z, walk, dt, lvl);
    if (goal.t <= 0 || npc.nav.stuck > 2 || Math.hypot(goal.x - npc.pos.x, goal.z - npc.pos.z) < 0.6) {
      goal = null;
      rest = 1 + Math.random() * 7;
    }
    return { moving };
  };
  npc.dialogue = () => {
    const bye = { label: '(Ir embora.)', tone: 'leave', run: () => null };
    const again = (text) => ({ text, options: [bye] });
    return {
      text: '(A pele vai da testa ao queixo sem parar. A cabeça se inclina, como quem ouve.)',
      options: [
        {
          label: '(Acenar.)',
          run: () => {
            npc.model.rig?.play('wave', { fade: 0.25 });
            game.player.sanity = Math.min(1, game.player.sanity + (npc.waved ? 0 : 0.05));
            npc.waved = true;
            return again('(Depois de um instante, a mão dele repete o seu gesto. Exatamente o seu.)');
          },
        },
        ...(game.inventory.has('almond_water') && !npc.fed
          ? [
              {
                label: '(Oferecer Água de Amêndoas.)',
                tone: 'gift',
                run: () => {
                  npc.fed = true;
                  game.inventory.remove('almond_water');
                  const gift = ['record', 'part', 'battery', 'flare', 'rope', 'key_hub_05'][Math.floor(Math.random() * 6)];
                  game.inventory.add(gift);
                  game.audio.pickup();
                  game.stats?.add('facelings');
                  return again(`(Ele segura a garrafa contra o peito. Depois põe uma coisa na sua mão e fecha os seus dedos em volta.)`);
                },
              },
            ]
          : []),
        bye,
      ],
    };
  };
  npc.byeLine = () => null;
  npc.onHurt = () => {
    for (const o of level.npcs) if (o.faceless && o.pos.distanceTo(npc.pos) < 14) (o.angry = 12), (o.route = null);
    game.toast('Todas as cabeças viram para você ao mesmo tempo.', 3);
  };
  level.group.add(npc.group);
  level.npcs.push(npc);
  const it = npc.interactable;
  level.interactables.push({ get position() { return it.position; }, radius: 2, facing: 0.5, label: () => 'Encarar o Sem-Rosto', enabled: () => !npc.dead && !(npc.angry > 0) && !npc.route, action: it.action });
  return npc;
}

export function addFacelings(ctx, n, opts = {}) {
  if (ctx.preview) return;
  const cells = ctx.openCells.filter((c) => !ctx.isReserved(c.x, c.y));
  for (let i = 0; i < n && cells.length; i++) {
    const c = cells.splice(Math.floor(ctx.rng() * cells.length), 1)[0];
    const cc = ctx.cellCenter(c.x, c.y);
    if (ctx.collision.overlaps(cc.x, cc.z, 0.35)) continue;
    makeFaceling(ctx.game, ctx.level, cc.x, cc.z, ctx.rng() * 6, opts);
  }
}
