// =============================================================================
// game/npc/model.js — modelos dos NPCs (glTF tingido + acessórios, ou procedural)
// (extraído de game/npc.js)
// =============================================================================
import * as THREE from 'three';
import { createRig, hasModel } from '../models.js';
import { RIG_FOR, XBOT_TINT, AVATARS, AVATARS_FOR_ACC } from './data.js';
import { FACTIONS } from '../factions/data.js';

/** Acessório que identifica a facção (capuz, máscara, mochila, capacete, faixa). */
function factionAccessory(acc, rig, mesh, mat, rng) {
  if (acc === 'hood') {
    const hood = mesh(new THREE.ConeGeometry(0.2, 0.42, 10, 1, true), mat(0x3a0a06, { side: THREE.DoubleSide }));
    rig.attach('Head', hood, new THREE.Vector3(0, 0.12, -0.02));
    const robe = mesh(new THREE.CylinderGeometry(0.2, 0.34, 0.9, 10, 1, true), mat(0x4a120c, { side: THREE.DoubleSide }));
    rig.attach('Hips', robe, new THREE.Vector3(0, -0.35, 0));
  } else if (acc === 'mask') {
    const mask = mesh(new THREE.BoxGeometry(0.2, 0.16, 0.06), mat(0x8a8c88, { metalness: 0.6, roughness: 0.4 }));
    rig.attach('Head', mask, new THREE.Vector3(0, 0.05, 0.12));
    const pipe = mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.7, 6), mat(0x55595a, { metalness: 0.7 }));
    pipe.rotation.z = 0.6;
    rig.attach('Spine2', pipe, new THREE.Vector3(0.05, 0.1, -0.2));
  } else if (acc === 'pack') {
    const pack = mesh(new THREE.BoxGeometry(0.42, 0.62, 0.28), mat(0x5a4a2a));
    rig.attach('Spine2', pack, new THREE.Vector3(0, 0, -0.22));
    const roll = mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.5, 8), mat([0x7a2a20, 0x2a4a6a, 0x4a6a2a][Math.floor(rng() * 3)]));
    roll.rotation.z = Math.PI / 2;
    pack.add(roll);
    roll.position.set(0, 0.36, 0);
  } else if (acc === 'feather') {
    // Seguidores de Jerry: pena azul atrás da orelha e faixa azul no braço
    const feather = mesh(new THREE.ConeGeometry(0.025, 0.26, 5), mat(0x2f7dff, { roughness: 0.6 }));
    feather.rotation.z = -0.5;
    rig.attach('Head', feather, new THREE.Vector3(0.09, 0.12, -0.04));
    const band = mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.09, 8), mat(0x2f6fe0));
    rig.attach('LeftArm', band, new THREE.Vector3(0, -0.08, 0));
  } else if (acc === 'helmet') {
    const lamp = mesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 5, 4) }));
    rig.attach('Head', lamp, new THREE.Vector3(0, 0.15, 0.12));
  } else {
    const band = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.07, 8), mat(0xb0b0b0));
    rig.attach('LeftArm', band, new THREE.Vector3(0, -0.08, 0));
  }
}

/** Avatar humano (Rocketbox) do NPC: sorteado da lista do tipo/facção. */
function pickAvatar(kind, look, rng) {
  const pool = (look && AVATARS_FOR_ACC[look.acc]) || AVATARS[kind] || AVATARS.survivor;
  return pool[Math.floor(rng() * pool.length)];
}

/** Personagem animado (glTF/FBX). Retorna null se o modelo não carregou. */
export function buildRiggedModel(kind, rng, sitting, faction, avatar = null) {
  const look = kind === 'member' ? FACTIONS[faction]?.look : null;
  let rig = null;
  if (RIG_FOR[kind]) rig = createRig(RIG_FOR[kind]);
  else {
    const key = avatar && hasModel(avatar) ? avatar : pickAvatar(kind, look, rng);
    if (hasModel(key)) rig = createRig(key);
  }
  if (!rig) {
    // reserva: o manequim antigo, tingido
    const tint = look || XBOT_TINT[kind];
    rig = createRig('xbot', {
      tint: tint
        ? (m) => {
            m.color.setHex(/joint/i.test(m.name) ? tint.joints : tint.body);
            m.color.offsetHSL((rng() - 0.5) * 0.04, 0, (rng() - 0.5) * 0.08);
            m.roughness = 0.8;
          }
        : null,
    });
  }
  if (!rig) return null;
  const g = new THREE.Group();
  g.add(rig.root);
  const mats = [];
  const mat = (color, extra = {}) => {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0.05, ...extra });
    mats.push(m);
    return m;
  };
  const mesh = (geo, m) => {
    const o = new THREE.Mesh(geo, m);
    o.castShadow = true;
    mats.push({ dispose: () => geo.dispose() });
    return o;
  };
  if (kind === 'trader') {
    const pack = mesh(new THREE.BoxGeometry(0.38, 0.5, 0.24), mat(0xb07a3a));
    rig.attach('Spine2', pack, new THREE.Vector3(0, -0.05, -0.2));
    for (let i = 0; i < 4; i++) {
      const it = mesh(new THREE.BoxGeometry(0.07 + rng() * 0.06, 0.08 + rng() * 0.08, 0.06), mat([0xc9d64a, 0xf3eedb, 0x8d8f8a, 0x4ac06a][i]));
      it.position.set((rng() - 0.5) * 0.28, (rng() - 0.5) * 0.36, -0.14);
      pack.add(it);
    }
    const hatMat = mat(0x2a2016);
    const brim = mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.02, 14), hatMat);
    rig.attach('Head', brim, new THREE.Vector3(0, 0.13, 0));
    const crown = mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.13, 12), hatMat);
    crown.position.y = 0.07;
    brim.add(crown);
  } else if (kind === 'guard' && !rig.rocketbox) {
    const lamp = mesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 5, 4) }));
    mats.push(lamp.material);
    rig.attach('Head', lamp, new THREE.Vector3(0, 0.15, 0.12));
  } else if (look) {
    factionAccessory(look.acc, rig, mesh, mat, rng);
  } else if (kind !== 'captain' && kind !== 'faceling' && kind !== 'host') {
    const band = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.07, 8), mat(kind === 'missing' ? 0xc0281e : 0x8a2a20));
    rig.attach('LeftArm', band, new THREE.Vector3(0, -0.08, 0));
  }
  const head = rig.bone('Head') || new THREE.Object3D();
  // avatar = chave do modelo (game/models.js): o recrutamento cria o mesmo corpo no grupo
  return { group: g, rig, head, mats, lookYaw: 0, avatar: rig.key };
}

export function buildModel(kind, rng, sitting, faction, avatar = null) {
  const rigged = buildRiggedModel(kind, rng, sitting, faction, avatar);
  if (rigged) return rigged;
  const g = new THREE.Group();
  const mats = [];
  const mat = (color, extra = {}) => {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0.05, ...extra });
    mats.push(m);
    return m;
  };
  const skinTones = [0xc68e6a, 0x8d5a3c, 0xe0b090, 0x6b4430, 0xd9a47e];
  const skin = mat(skinTones[Math.floor(rng() * skinTones.length)]);
  const outfits = {
    guard: { shirt: 0x2f3a4a, pants: 0x232a33, extra: 0xd9b51c },
    trader: { shirt: 0x6a4a2a, pants: 0x3b3326, extra: 0xb07a3a },
    survivor: { shirt: 0x7a7468, pants: 0x4a4a52, extra: 0x8a2a20 },
    missing: { shirt: 0x5a6a5a, pants: 0x3a3a3a, extra: 0xc0281e },
  };
  const o = outfits[kind] || outfits.survivor;
  const shirt = mat(o.shirt);
  const pants = mat(o.pants);
  const extra = mat(o.extra);
  const dark = mat(0x111111);
  const box = (w, h, d, m, x, y, z, parent = g) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const hip = new THREE.Group();
  hip.position.y = sitting ? 0.25 : 0.9;
  g.add(hip);
  const legL = new THREE.Group();
  const legR = new THREE.Group();
  legL.position.set(-0.1, 0, 0);
  legR.position.set(0.1, 0, 0);
  hip.add(legL, legR);
  box(0.15, 0.88, 0.17, pants, 0, -0.44, 0, legL);
  box(0.15, 0.88, 0.17, pants, 0, -0.44, 0, legR);
  box(0.16, 0.08, 0.26, dark, 0, -0.86, 0.05, legL);
  box(0.16, 0.08, 0.26, dark, 0, -0.86, 0.05, legR);
  if (sitting) {
    legL.rotation.x = -Math.PI / 2;
    legR.rotation.x = -Math.PI / 2;
  }
  const torso = new THREE.Group();
  hip.add(torso);
  box(0.44, 0.62, 0.25, shirt, 0, 0.31, 0, torso);
  const armL = new THREE.Group();
  const armR = new THREE.Group();
  armL.position.set(-0.29, 0.58, 0);
  armR.position.set(0.29, 0.58, 0);
  torso.add(armL, armR);
  box(0.12, 0.6, 0.13, shirt, 0, -0.28, 0, armL);
  box(0.12, 0.6, 0.13, shirt, 0, -0.28, 0, armR);
  box(0.1, 0.1, 0.1, skin, 0, -0.62, 0, armL);
  box(0.1, 0.1, 0.1, skin, 0, -0.62, 0, armR);
  const head = new THREE.Group();
  head.position.set(0, 0.76, 0);
  torso.add(head);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.125, 14, 10), skin);
  skull.scale.set(0.95, 1.1, 1);
  skull.castShadow = true;
  head.add(skull);
  for (const sx of [-0.045, 0.045]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.016, 6, 4), dark);
    e.position.set(sx, 0.02, 0.115);
    head.add(e);
  }
  if (kind === 'guard') {
    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(0x3b4a3a));
    helmet.position.y = 0.03;
    head.add(helmet);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 5, 4) }));
    mats.push(lamp.material);
    lamp.position.set(0, 0.09, 0.13);
    head.add(lamp);
    box(0.46, 0.4, 0.27, mat(0x4a5a3a), 0, 0.38, 0, torso); // colete
    box(0.13, 0.06, 0.14, extra, 0, -0.15, 0, armL); // braçadeira
    box(0.32, 0.42, 0.16, mat(0x2a2f28), 0, 0.35, -0.2, torso); // mochila
  } else if (kind === 'trader') {
    const pack = box(0.5, 0.7, 0.32, extra, 0, 0.4, -0.27, torso);
    for (let i = 0; i < 5; i++) {
      const it = box(0.08 + rng() * 0.08, 0.1 + rng() * 0.1, 0.06, mat([0xc9d64a, 0xf3eedb, 0x8d8f8a, 0x4ac06a][i % 4]), (rng() - 0.5) * 0.4, (rng() - 0.5) * 0.5, -0.18);
      pack.add(it);
      it.position.set((rng() - 0.5) * 0.4, (rng() - 0.5) * 0.5, -0.18);
    }
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.02, 16), mat(0x2a2016));
    brim.position.y = 0.08;
    head.add(brim);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.13, 0.14, 14), brim.material);
    crown.position.y = 0.15;
    head.add(crown);
  } else {
    box(0.13, 0.06, 0.14, extra, 0, -0.1, 0, armR); // fita no braço
  }
  if (sitting) {
    torso.rotation.x = -0.15;
    armL.rotation.x = -0.6;
    armR.rotation.x = -0.6;
  }
  return { group: g, hip, torso, head, armL, armR, legL, legR, mats };
}
