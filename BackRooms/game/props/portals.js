// =============================================================================
// game/props/portals.js — modelos de portais: portas, ralos, alçapões, elevadores
// (extraído de game/props.js)
// =============================================================================
import * as THREE from 'three';
import { crateTexture, noticeBoardTexture, screenTexture, paperTexture, doorTexture, markTexture, paintingTexture, signTexture } from '../../engine/textures/index.js';
import { PropBatch, UNIT, xf } from './core.js';
import { balloons } from './furnishings.js';

// ---------------------------------------------------------------------------
// Modelos de portais (portas fora de contexto, ralos, alçapões, elevadores…)
// Cada um retorna { group, update(dt, openAmount) } e uma lista de descartáveis.
// ---------------------------------------------------------------------------
/**
 * Porta numa parede, com dobradiça animável e plano de "vazio" brilhante atrás.
 * @param {string} style  wood | hotel | party | office | metal | hospital | reinforced
 */
export function doorModel(style, label, mount, voidMat, M, disposables, opts = {}) {
  const group = new THREE.Group();
  group.position.set(mount.x, 0, mount.z);
  group.rotation.y = Math.atan2(mount.nx, mount.nz);
  const tex = doorTexture(style, label);
  const doorMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, metalness: style === 'metal' || style === 'reinforced' ? 0.4 : 0.05 });
  const frameMat = style === 'hotel' ? M.gold : style === 'party' ? M.balloons[1] : style === 'wood' ? M.darkWood : M.metal;
  disposables.push(doorMat, tex);
  const w = opts.width || 1.0;
  const h = 2.1;
  const voidPlane = new THREE.Mesh(UNIT.plane, voidMat);
  voidPlane.scale.set(w, h, 1);
  voidPlane.position.set(0, h / 2, 0.004);
  group.add(voidPlane);
  const jambGeo = UNIT.box;
  for (const sx of [-(w / 2 + 0.05), w / 2 + 0.05]) {
    const j = new THREE.Mesh(jambGeo, frameMat);
    j.scale.set(0.1, h + 0.15, 0.1);
    j.position.set(sx, (h + 0.15) / 2, 0.05);
    group.add(j);
  }
  const head = new THREE.Mesh(jambGeo, frameMat);
  head.scale.set(w + 0.2, 0.12, 0.1);
  head.position.set(0, h + 0.09, 0.05);
  group.add(head);
  const hinge = new THREE.Group();
  hinge.position.set(-w / 2, 0, 0.04);
  const slab = new THREE.Mesh(UNIT.box, [frameMat, frameMat, frameMat, frameMat, doorMat, doorMat]);
  slab.scale.set(w, h, 0.05);
  slab.position.set(w / 2, h / 2, 0);
  slab.castShadow = true;
  hinge.add(slab);
  const knob = new THREE.Mesh(UNIT.sphere, style === 'hotel' || style === 'wood' ? M.gold : M.chrome);
  knob.scale.setScalar(0.035);
  knob.position.set(w - 0.1, 1.0, 0.05);
  hinge.add(knob);
  group.add(hinge);
  if (style === 'party') {
    // balões amarrados à maçaneta
    const b = new PropBatch();
    const rng = Math.random;
    balloons(b, M, w - 0.1, 0.25, rng, 3, 3);
    b.build(hinge, { cast: false });
  }
  return {
    group,
    hinge,
    update(open) {
      hinge.rotation.y = -open * 1.45;
    },
  };
}

/** Ralo fundo no piso (Poolrooms). */
export function drainModel(x, z, voidMat, M) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.55, 24), new THREE.MeshBasicMaterial({ color: 0x000000 }));
  hole.rotation.x = -Math.PI / 2;
  hole.position.y = 0.005;
  group.add(hole);
  const glow = new THREE.Mesh(new THREE.CircleGeometry(0.35, 24), voidMat);
  glow.rotation.x = -Math.PI / 2;
  glow.position.y = 0.002;
  group.add(glow);
  const b = new PropBatch();
  for (let i = -3; i <= 3; i++) b.add(UNIT.box, M.chrome, xf(i * 0.13, 0.01, 0, 0, 0.03, 0.02, Math.sqrt(Math.max(0, 0.3 - (i * 0.13) ** 2)) * 1.8));
  b.add(UNIT.torus, M.chrome, xf(0, 0.01, 0, 0, 0.55, 0.55, 0.55, Math.PI / 2));
  b.build(group, { cast: false });
  return { group, update() {} };
}

/** Alçapão no piso (Level Fun) e bueiro (Subúrbio). */
export function hatchModel(x, z, voidMat, M, kind = 'trapdoor') {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  if (kind === 'manhole') {
    // bueiro: poço redondo escuro com o brilho do vazio só no fundo (nada de quadrado)
    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.5, 32), new THREE.MeshBasicMaterial({ color: 0x000000 }));
    hole.rotation.x = -Math.PI / 2;
    hole.position.y = 0.004;
    group.add(hole);
    const glow = new THREE.Mesh(new THREE.CircleGeometry(0.3, 32), voidMat);
    glow.rotation.x = -Math.PI / 2;
    glow.position.y = 0.006;
    group.add(glow);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.035, 6, 32), M.darkMetal);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.01;
    group.add(rim);
  } else {
    const glow = new THREE.Mesh(UNIT.plane, voidMat);
    glow.rotation.x = -Math.PI / 2;
    glow.position.y = 0.003;
    group.add(glow);
  }
  const hinge = new THREE.Group();
  hinge.position.set(-0.5, 0.02, 0);
  const lid = kind === 'manhole' ? new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.04, 20), M.darkMetal) : new THREE.Mesh(UNIT.box, M.wood);
  if (kind === 'manhole') lid.position.set(0.5, 0, 0);
  else {
    lid.scale.set(1.0, 0.04, 1.0);
    lid.position.set(0.5, 0, 0);
  }
  lid.receiveShadow = true;
  hinge.add(lid);
  group.add(hinge);
  if (kind === 'trapdoor') {
    const ring = new THREE.Mesh(UNIT.torus, M.gold);
    ring.scale.setScalar(0.06);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0.85, 0.03, 0);
    hinge.add(ring);
  }
  return {
    group,
    update(open) {
      hinge.rotation.z = open * 1.9;
    },
  };
}

/** Elevador antigo (Hotel): portas de correr + indicador. */
export function elevatorModel(mount, voidMat, M, disposables) {
  const group = new THREE.Group();
  group.position.set(mount.x, 0, mount.z);
  group.rotation.y = Math.atan2(mount.nx, mount.nz);
  const voidPlane = new THREE.Mesh(UNIT.plane, voidMat);
  voidPlane.scale.set(1.2, 2.2, 1);
  voidPlane.position.set(0, 1.1, 0.004);
  group.add(voidPlane);
  const doors = [];
  for (const sx of [-0.3, 0.3]) {
    const d = new THREE.Mesh(UNIT.box, M.gold);
    d.scale.set(0.6, 2.2, 0.04);
    d.position.set(sx, 1.1, 0.03);
    group.add(d);
    doors.push(d);
  }
  const frame = new THREE.Mesh(UNIT.box, M.darkWood);
  frame.scale.set(1.5, 0.3, 0.12);
  frame.position.set(0, 2.4, 0.05);
  group.add(frame);
  const signMat = M.sign('▼ ? ▲', { fg: '#ffb347', bg: '#1a0d05', border: '#7a4a1a', w: 192, h: 64 });
  disposables.push(signMat, signMat.map);
  const sign = new THREE.Mesh(UNIT.plane, signMat);
  sign.scale.set(0.5, 0.17, 1);
  sign.position.set(0, 2.42, 0.115);
  group.add(sign);
  return {
    group,
    update(open) {
      doors[0].position.x = -0.3 - open * 0.55;
      doors[1].position.x = 0.3 + open * 0.55;
    },
  };
}

export { markTexture };
