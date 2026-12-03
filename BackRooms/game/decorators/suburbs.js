// =============================================================================
// game/decorators/suburbs.js — Nível 9 — Subúrbio noturno
// (extraído de game/decorators.js)
// =============================================================================
import * as THREE from 'three';
import * as P from '../props/index.js';
import { buildingTextures, waterNormalTexture, markTexture } from '../../engine/textures/index.js';

// ---------------------------------------------------------------------------
// Níveis 9/11 — Subúrbio Noturno / Cidade Infinita
// ---------------------------------------------------------------------------
export const SHOP_SIGNS = ['MERCADO', 'FARMÁCIA', 'LOJA 24H', 'LAVANDERIA', 'PADARIA', 'BAZAR'];

export function decorateSuburbs(ctx) {
  const { maze, rng, batch, M } = ctx;
  const cell = maze.cell;
  const bt = buildingTextures(Math.floor(rng() * 1e6), { lit: 0.1 });
  const bMat = new THREE.MeshStandardMaterial({ map: bt.map, emissiveMap: bt.emissiveMap, emissive: new THREE.Color(1.4, 1.3, 1.1), roughness: 0.85 });
  bt.map.wrapS = bt.map.wrapT = bt.emissiveMap.wrapS = bt.emissiveMap.wrapT = THREE.RepeatWrapping;
  ctx.disposables.push(bMat, bt.map, bt.emissiveMap);
  const isStreet = (x, y) => x >= 0 && y >= 0 && x < maze.W && y < maze.H && !maze.solid[y * maze.W + x];
  for (let y = 0; y < maze.H; y++) {
    for (let x = 0; x < maze.W; x++) {
      const cc = ctx.cellCenter(x, y);
      if (maze.solid[y * maze.W + x]) {
        if (rng() < 0.55) {
          const w = cell * (0.55 + rng() * 0.15);
          const d = cell * (0.55 + rng() * 0.15);
          ctx.addBox(P.house(batch, M, cc.x, cc.z, w, d, 2.8 + rng() * 0.6, Math.floor(rng() * 4) * (Math.PI / 2), rng));
        } else {
          const w = cell * 0.82;
          const hgt = 9 + rng() * 22;
          ctx.addBox(P.building(batch, bMat, cc.x, cc.z, w, w, hgt));
          // loja no térreo voltada para uma rua vizinha
          if (rng() < 0.5) {
            const dirs = [[0, -1], [0, 1], [-1, 0], [1, 0]].filter(([dx, dy]) => isStreet(x + dx, y + dy));
            if (dirs.length) {
              const [dx, dy] = dirs[Math.floor(rng() * dirs.length)];
              const fx = cc.x + dx * (w / 2 + 0.02);
              const fz = cc.z + dy * (w / 2 + 0.02);
              const ry = Math.atan2(dx, dy);
              const text = SHOP_SIGNS[Math.floor(rng() * SHOP_SIGNS.length)];
              const signMat = M.sign(text, { fg: '#ffe9a8', bg: '#3a0d0d', border: '#ff6a3a', w: 384, h: 96 });
              ctx.disposables.push(signMat, signMat.map);
              const sign = new THREE.Mesh(P.UNIT.plane, signMat);
              sign.scale.set(3, 0.75, 1);
              sign.position.set(fx, 3.4, fz);
              sign.rotation.y = ry;
              ctx.group.add(sign);
              batch.add(P.UNIT.plane, M.litWindow, P.xf(fx + dx * 0.01, 1.4, fz + dy * 0.01, ry, 3.2, 2.2, 1));
              ctx.addFixture({ x: fx + dx * 0.6, y: 3.0, z: fz + dy * 0.6, style: 'none', type: rng() < 0.3 ? 'flicker' : 'normal', color: 0xffb070 });
              for (let i = 0; i < 2; i++) ctx.lootSpots.push(new THREE.Vector3(fx + dx * 1.2 + (rng() - 0.5) * 2 * Math.abs(dy), 0.01, fz + dy * 1.2 + (rng() - 0.5) * 2 * Math.abs(dx)));
            }
          }
        }
        continue;
      }
      // rua: postes nos cantos e carros abandonados
      if ((x + y) % 2 === 0 && rng() < 0.8) {
        const k = Math.floor(rng() * 4);
        const p = ctx.corner(x, y, k, 0.6);
        const ry = Math.atan2(cc.x - p.x, cc.z - p.z) - Math.PI / 2;
        const lamp = P.streetLamp(batch, M, p.x, p.z, ry, 5.5);
        ctx.addBox(lamp.box, { sight: false });
        ctx.addFixture({ x: lamp.head.x, y: lamp.head.y, z: lamp.head.z, style: 'streetlamp', type: rng() < 0.25 ? 'flicker' : rng() < 0.1 ? 'dead' : 'normal' });
      }
      if (rng() < 0.12 && !ctx.isReserved(x, y)) {
        const along = isStreet(x, y - 1) || isStreet(x, y + 1);
        const off = cell * 0.28 * (rng() < 0.5 ? -1 : 1);
        const cx = cc.x + (along ? off : 0);
        const cz = cc.z + (along ? 0 : off);
        const ry = along ? 0 : Math.PI / 2;
        ctx.breakable({ name: 'carro abandonado', yields: { scrap: 3, iron: 2, fuel: 1 }, x: cx, z: cz, w: along ? 1.9 : 4.3, d: along ? 4.3 : 1.9, h: 1.4, sturdy: true, entityBreak: false }, (it) => {
          it.box = ctx.addBox(P.car(batch, M, cx, cz, ry, rng));
        });
      }
    }
  }
  // chuva: riscos que acompanham a câmera
  const N = 900;
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(N * 6);
  for (let i = 0; i < N; i++) {
    const x = (Math.random() - 0.5) * 30;
    const y = Math.random() * 14;
    const z = (Math.random() - 0.5) * 30;
    pos.set([x, y, z, x + 0.05, y + 0.5, z], i * 6);
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const rainMat = new THREE.LineBasicMaterial({ color: 0x8fa0b0, transparent: true, opacity: 0.35 });
  const rain = new THREE.LineSegments(geo, rainMat);
  rain.frustumCulled = false;
  ctx.group.add(rain);
  ctx.disposables.push(geo, rainMat);
  ctx.onUpdate((dt, game) => {
    rain.position.set(game.camera.position.x, 0, game.camera.position.z);
    for (let i = 0; i < N; i++) {
      let y = pos[i * 6 + 1] - dt * 16;
      if (y < 0) y += 14;
      pos[i * 6 + 1] = y;
      pos[i * 6 + 4] = y + 0.5;
    }
    geo.attributes.position.needsUpdate = true;
  });

  // "Isso não é a lua": a entidade deste nível tem um rosto de lua que brilha
  // através da névoa. Encará-la de longe corrói a sanidade.
  const camDir = new THREE.Vector3();
  const to = new THREE.Vector3();
  let stare = 0;
  let warned = false;
  ctx.onUpdate((dt, game) => {
    if (game.state !== 'playing') return;
    const moon = game.world.current?.entities.find((e) => e.o.model === 'moon' && !e.dormant);
    if (!moon) return;
    game.camera.getWorldDirection(camDir);
    to.set(moon.pos.x, moon.eyeHeight, moon.pos.z).sub(game.camera.position);
    const d = to.length();
    const looking = d < 45 && camDir.dot(to.normalize()) > 0.97 && !ctx.game.world.current.collision.segmentBlocked(moon.pos.x, moon.pos.z, game.camera.position.x, game.camera.position.z);
    stare = looking ? stare + dt : Math.max(0, stare - dt * 2);
    if (stare > 0.8) {
      game.player.sanity = Math.max(0, game.player.sanity - dt * 0.01 * Math.min(2.5, stare));
      if (!warned) {
        warned = true;
        game.toast('Aquela luz no fim da rua… isso não é a lua.', 5);
        game.audio.whisper(0.8);
      }
    }
  });
}
