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

/** Monta o Jerry com o poleiro e a ave articulada. */
export function buildJerryModel() {
  const group = new THREE.Group();
  const perch = perchStand();
  group.add(perch);
  const bird = buildBird();
  bird.root.position.y = PERCH_BIRD_Y;
  group.add(bird.root);
  return { group, perch, bird: bird.root, head: bird.head, animate: bird.animate, dispose() {
    bird.dispose();
    perch.traverse((o) => { if (o.isInstancedMesh) o.dispose(); });
  } };
}
