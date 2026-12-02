// =============================================================================
// game/jerry/model.js — Modelo do Jerry: a arara-azul procedural (bird.js) e o
// "poleiro sagrado" torneado (base, coluna com anéis de latão, galho com casca
// e um potinho de cerâmica com sementes de girassol).
//   perch: o poleiro de origem, que fica no lugar enquanto a ave voa
//   bird:  a ave (pousada no poleiro, no ombro de alguém ou voando)
//   head:  marcador na cabeça (retrato da conversa, câmera)
// =============================================================================
import * as THREE from 'three';
import { buildBird, FEET_Y, BAR_R } from './bird.js';
import { birdMaterials, sweep, lathe } from './bird-parts.js';
import { hasModel, createRig } from '../models.js';

/** Altura do galho do poleiro (centro). */
const BAR_Y = 0.64;
/** Altura da origem da ave pousada no poleiro (pés em cima do galho). */
export const PERCH_BIRD_Y = BAR_Y + BAR_R - FEET_Y;
/** Altura da cabeça da arara no poleiro (m). */
export const PERCH_HEAD = PERCH_BIRD_Y + .19;
/** No ombro: os pés ficam este tanto abaixo de pos.y. */
export const SHOULDER_DROP = 0.08;

let STAND = null;
function standGeos() {
  if (STAND) return STAND;
  const keep = (g) => ((g.userData.keep = true), g);
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  STAND = {
    base: keep(lathe([[0.001, 0], [0.2, 0], [0.214, 0.012], [0.21, 0.028], [0.17, 0.038], [0.1, 0.045], [0.055, 0.058], [0.04, 0.08]], 64, 48)),
    post: keep(lathe([[.037, .069], [.031, .11], [.039, .13], [.029, .16], [.027, .30], [.039, .32], [.029, .35], [.027, .49], [.038, .53], [.04, .583], [.032, .639], [.001, .641]], 48, 64)),
    ring: keep(new THREE.TorusGeometry(.039, .005, 12, 40)),
    branch: keep(sweep([V(-.30, -.026, .012), V(-.18, -.009, -.006), V(-.07, .001, 0), V(.07, 0, 0), V(.19, -.004, .012), V(.30, -.019, .004)], (t) => {
      const ends = Math.abs(2 * t - 1) ** 2;
      const knot = Math.exp(-Math.pow((t - .24) * 14, 2)) * .009;
      return [BAR_R + ends * .011 + knot, BAR_R + ends * .007 + knot];
    }, { seg: 60, radial: 28, up: V(0, 0, 1), endMaterial: true })),
    twig: keep(sweep([V(0, 0, 0), V(.026, .045, .011), V(.044, .086, .029)], (t) => [.012 * (1 - t * .69), .010 * (1 - t * .64)], { seg: 16, radial: 12, up: V(0, 0, 1), endMaterial: true })),
    bowl: keep(lathe([[0.001, 0], [0.03, 0.002], [0.045, 0.02], [0.05, 0.045], [0.046, 0.046], [0.041, 0.022], [0.026, 0.006], [0.001, 0.006]], 40, 40)),
    seed: keep(sweep([V(0, 0, -.006), V(0, 0, -.002), V(0, 0, .002), V(0, 0, .007)],
      (t) => [.0021 * Math.sin(Math.PI * t) + .00035, .0031 * Math.sin(Math.PI * t) + .0004], { seg: 10, radial: 8, up: V(1, 0, 0) })),
    pellet: keep(new THREE.DodecahedronGeometry(.0042)),
    feed: keep(new THREE.SphereGeometry(1, 24, 10)),
    // suporte de latão: aro na borda do pote + abraçadeira no galho
    rim: keep(new THREE.TorusGeometry(0.051, 0.0032, 10, 48)),
    clamp: keep(new THREE.TorusGeometry(BAR_R + 0.0035, 0.0038, 10, 32)),
    screw: keep(new THREE.CylinderGeometry(0.004, 0.004, 0.014, 12)),
  };
  return STAND;
}

function perchStand() {
  const M = birdMaterials();
  const g = standGeos();
  const group = new THREE.Group();
  const add = (geo, mat, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    group.add(m);
    return m;
  };
  add(g.base, M.wood);
  add(g.post, M.wood);
  for (const y of [0.13, 0.32, 0.53]) add(g.ring, M.brass, 0, y, 0).rotation.x = Math.PI / 2;
  add(g.branch, [M.bark, M.endWood], 0, BAR_Y, 0);
  add(g.twig, [M.bark, M.endWood], -.165, BAR_Y + .009, -.002).rotation.y = .6;
  // potinho de sementes preso ao lado do galho por um aro de latão com abraçadeira
  const BX = .20;
  const BZ = BAR_R + .011 + .051;
  const bowl = add(g.bowl, M.ceramic, BX, BAR_Y - 0.03, BZ);
  add(g.rim, M.brass, BX, BAR_Y + 0.014, BZ).rotation.x = Math.PI / 2;
  add(g.clamp, M.brass, BX, BAR_Y - .006, .011).rotation.y = Math.PI / 2;
  add(g.screw, M.brass, BX, BAR_Y + .004, BAR_R + .017).rotation.x = Math.PI / 2;
  const fill = new THREE.Mesh(g.feed, M.feed);
  fill.position.y = .032;
  fill.scale.set(.039, .010, .039);
  bowl.add(fill);
  const colors = [0x2f2924, 0x55453a, 0xb28b5b, 0xcbab70, 0x806042, 0xd3bc87];
  const grain = new THREE.Object3D();
  for (const [kind, geo] of [g.seed, g.pellet].entries()) {
    const seeds = new THREE.InstancedMesh(geo, M.seed, 32);
    for (let i = 0; i < seeds.count; i++) {
      const a = i * 2.39996 + kind * 1.3;
      const r = .038 * Math.sqrt((i + .5) / seeds.count);
      const size = .68 + (i % 7) * .091;
      grain.position.set(Math.cos(a) * r, .036 + .0052 * Math.sqrt(1 - (r / .041) ** 2) + Math.cos(i * 5.4) * .002, Math.sin(a) * r);
      grain.rotation.set(Math.sin(i * 2.6) * .73, i * 1.19, Math.sin(i * 3.62) * .67);
      grain.scale.set(size, size * (kind ? .65 : 1), size);
      grain.updateMatrix();
      seeds.setMatrixAt(i, grain.matrix);
      seeds.setColorAt(i, new THREE.Color(colors[(kind * 2 + i * 11 + (i >> 2)) % colors.length]));
    }
    seeds.instanceMatrix.needsUpdate = seeds.instanceColor.needsUpdate = true;
    bowl.add(seeds);
  }
  return group;
}

const { lerp, clamp } = THREE.MathUtils;
const damp = (value, target, rate, dt) => (dt > 0 ? lerp(value, target, 1 - Math.exp(-rate * dt)) : target);

/** Monta o Jerry procedural original (mantido como reserva e para exportação .glb). */
export function buildProceduralJerryModel() {
  const group = new THREE.Group();
  const perch = perchStand();
  group.add(perch);
  const bird = buildBird();
  bird.root.position.y = PERCH_BIRD_Y;
  group.add(bird.root);
  return {
    group,
    perch,
    bird: bird.root,
    head: bird.head,
    animate: bird.animate,
    dispose() {
      bird.dispose();
      perch.traverse((o) => { if (o.isInstancedMesh) o.dispose(); });
    },
  };
}

// Alinhamento preciso de models/arara_azul.glb (medido do rig Blender → Three.js Y-up):
//   • Nas animações no poleiro, os pés ficam em y ≈ 0.496, z ≈ -0.044 → encaixam direto em FEET_Y (-0.128), z = 0.
//   • Nas animações de voo/rasante, o tronco (Root) fica em y ≈ 1.05 → centraliza em y = 0.
//   • Nas animações no chão, os pés ficam em y ≈ 0.008, z ≈ -0.043 → apoiam em y = 0.
const GLB_PERCH_OFFSET = new THREE.Vector3(0, FEET_Y - 0.498, 0.043);
const GLB_FLIGHT_OFFSET = new THREE.Vector3(0, -1.05, 0);
const GLB_GROUND_OFFSET = new THREE.Vector3(0, -0.008, 0.043);
const GROUND_CLIPS = new Set(['walk', 'groundIdle']);
const FLIGHT_CLIPS = new Set(['flight', 'glide', 'swoop']);

function buildGlbJerryModel() {
  const group = new THREE.Group();
  const perch = perchStand();
  group.add(perch);

  const bird = new THREE.Group();
  bird.position.y = PERCH_BIRD_Y;
  group.add(bird);

  const rig = createRig('jerry');
  rig.root.position.copy(GLB_PERCH_OFFSET);
  bird.add(rig.root);

  const vfxMeshes = [];
  const seedMeshes = [];
  rig.root.traverse((o) => {
    if (!o.isMesh) return;
    const isVfx = /^VFX_/i.test(o.name);
    const isSeed = /Sunflower_Seed/i.test(o.name);
    const isCornea = /Cornea/i.test(o.name);
    if (isVfx) {
      o.castShadow = false;
      o.receiveShadow = false;
      o.renderOrder = 4;
      vfxMeshes.push(o);
    } else if (isCornea) {
      o.castShadow = false;
      o.receiveShadow = false;
      o.renderOrder = 2;
    } else {
      o.castShadow = true;
      o.receiveShadow = true;
    }
    if (isSeed) seedMeshes.push(o);
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of mats) {
      if (!m) continue;
      if (/Mat_VFX_Psychic_/i.test(m.name)) {
        m.transparent = true;
        m.depthWrite = false;
        m.side = THREE.DoubleSide;
        m.blending = THREE.AdditiveBlending;
        m.color.setHex(0x26005e);
        m.emissive.setHex(/Eye/i.test(m.name) ? 0xa81cff : 0x7b08ff);
        m.emissiveIntensity = /Eye/i.test(m.name) ? 2.2 : /Core/i.test(m.name) ? 1.15 : 0.85;
        m.opacity = /Eye/i.test(m.name) ? 0.90 : /Core/i.test(m.name) ? 0.52 : 0.34;
        m.needsUpdate = true;
      } else if (/Mat_Eye_Cornea/i.test(m.name)) {
        m.transparent = true;
        m.depthWrite = false;
        m.opacity = 0.16;
        m.roughness = 0.02;
        m.needsUpdate = true;
      } else if (/Mat_Plumage_Cobalt|Mat_Feather_Cobalt_Top/i.test(m.name)) {
        m.roughness = /Feather/i.test(m.name) ? 0.38 : 0.50;
        m.needsUpdate = true;
      }
    }
  });

  // Marcador na cabeça (retrato da conversa / câmera) e luz roxa psíquica dinâmica
  const headBone = rig.bone('Head');
  const neckBone = rig.bone('Neck_Upper');
  const jawBone = rig.bone('Jaw_Lower');
  const tongueBase = rig.bone('Tongue_Base');
  const tongueTip = rig.bone('Tongue_Tip');
  const haloBone = rig.bone('VFX_Aura_Halo');
  const seedBone = rig.bone('Seed_Hold');

  const headMarker = new THREE.Object3D();
  if (headBone) {
    headMarker.position.set(0, 0.048, 0.014);
    headBone.add(headMarker);
  } else {
    headMarker.position.set(0, 0.19, 0.03);
    bird.add(headMarker);
  }

  const psychicLight = new THREE.PointLight(0x9a1cff, 0, 4.2, 1.5);
  psychicLight.castShadow = false;
  if (headBone) {
    psychicLight.position.set(0, 0.22, 0.01);
    headBone.add(psychicLight);
  } else {
    psychicLight.position.set(0, 0.24, 0.22);
    bird.add(psychicLight);
  }

  const state = {
    look: 0,
    bank: 0,
    gape: 0,
    clip: 'idle',
  };
  const targetOffset = new THREE.Vector3().copy(GLB_PERCH_OFFSET);

  function pickClip(o) {
    if (o.mode) {
      if (o.mode === 'mouth') return 'idle';
      if (o.mode === 'strike') return 'attack';
      if (o.mode === 'land') return o.fly > 0.5 ? 'flight' : 'idle';
      if (rig.has(o.mode)) return o.mode;
    }
    if (o.mindControl) return 'mindControl';
    if (o.eat) return 'eat';
    if (o.grab) return 'grab';
    if (o.walk) return 'walk';
    if (o.groundIdle) return 'groundIdle';
    if ((o.fly ?? 0) > 0.5) {
      if ((o.strike || 0) > 0.08 || o.swoop) return 'swoop';
      if (o.glide) return 'glide';
      return 'flight';
    }
    if ((o.strike || 0) > 0.08) return 'attack';
    if (o.talk) return 'talk';
    if (o.squawk) return 'squawk';
    return 'idle';
  }

  function animate(dt, o = {}) {
    const t = o.t ?? 0;
    const clip = pickClip(o);
    let timeScale = 1;
    if (clip === 'flight') timeScale = 0.85 + (o.flap ?? 1) * 0.42 + (o.land || 0) * 0.25;
    else if (clip === 'swoop') timeScale = 1.05;
    else if (clip === 'attack') timeScale = 1.35;

    const fade = dt > 0 ? (clip === 'attack' || clip === 'swoop' ? 0.12 : 0.22) : 0;
    if (rig.currentName !== clip) {
      rig.play(clip, { fade, timeScale });
      state.clip = clip;
    } else if (rig.current) {
      rig.current.timeScale = timeScale;
    }

    rig.update(dt);

    // Offset suave do rig conforme o tipo de animação (poleiro / voo / chão)
    if (GROUND_CLIPS.has(clip)) targetOffset.copy(GLB_GROUND_OFFSET);
    else if (FLIGHT_CLIPS.has(clip)) targetOffset.copy(GLB_FLIGHT_OFFSET);
    else targetOffset.copy(GLB_PERCH_OFFSET);

    const rate = dt > 0 ? 1 - Math.exp(-10 * dt) : 1;
    rig.root.position.lerp(targetOffset, rate);

    // Inclinação lateral suave (bank) durante o voo
    const targetBank = FLIGHT_CLIPS.has(clip) ? clamp(o.bank || 0, -0.6, 0.6) * 0.55 : 0;
    state.bank = damp(state.bank, targetBank, 8, dt);
    rig.root.rotation.z = state.bank;

    // Acompanhamento sutil de olhar na cabeça (quando pousado)
    const allowLook = !FLIGHT_CLIPS.has(clip) && !GROUND_CLIPS.has(clip) && clip !== 'eat' && clip !== 'attack' && clip !== 'mindControl';
    const targetLook = allowLook ? clamp(o.look || 0, -0.95, 0.95) : 0;
    state.look = damp(state.look, targetLook, 8, dt);
    if (Math.abs(state.look) > 0.002) {
      if (neckBone) neckBone.rotateZ(state.look * 0.30);
      if (headBone) headBone.rotateZ(state.look * 0.70);
    }

    // Modo de inspeção da boca aberta e língua (gape > 0)
    const targetGape = o.mode === 'mouth' ? 0.72 : clamp(o.gape || 0, 0, 1);
    state.gape = damp(state.gape, targetGape, 16, dt);
    if (state.gape > 0.01 && jawBone) {
      jawBone.rotateX(-state.gape * 0.78);
      if (tongueBase) tongueBase.rotateX(state.gape * (0.20 + 0.08 * Math.sin(t * 4.5)));
      if (tongueTip) tongueTip.rotateX(-state.gape * (0.14 + 0.12 * Math.sin(t * 6.0)));
    }

    // Visibilidade limpa dos efeitos roxos + luz psíquica e da semente de girassol
    const haloScale = haloBone ? Math.max(0, haloBone.scale.x) : 0;
    const showVfx = clip === 'mindControl' || haloScale > 0.015;
    for (const vm of vfxMeshes) vm.visible = showVfx;
    psychicLight.intensity = showVfx ? Math.max(0.4, haloScale) * (2.6 + 0.7 * Math.sin(t * 9.0)) : 0;

    const seedScale = seedBone ? Math.max(0, seedBone.scale.x) : 0;
    const showSeed = clip === 'eat' || seedScale > 0.02;
    for (const sm of seedMeshes) sm.visible = showSeed;
  }

  animate(0, { t: 0 });

  return {
    group,
    perch,
    bird,
    head: headMarker,
    isGlb: true,
    rig,
    animate,
    dispose() {
      rig.dispose();
      perch.traverse((o) => { if (o.isInstancedMesh) o.dispose(); });
    },
  };
}

/** Monta o Jerry com o poleiro sagrado e a arara-azul 3D (.glb, com reserva procedural). */
export function buildJerryModel() {
  if (hasModel('jerry')) return buildGlbJerryModel();
  return buildProceduralJerryModel();
}
