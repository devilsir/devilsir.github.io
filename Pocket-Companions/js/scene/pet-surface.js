import * as THREE from '../../vendor/three.module.js';

// A pelagem vira uma nuvem de ~600 pontos presos aos ossos. Ela responde "onde o
// dedo encostou?" sem percorrer os triângulos do modelo (a Paçoca Mel tem 425 mil),
// e é nela que espuma e sujeira se prendem para acompanhar a animação.

const REGION_BY_BONE = [
  [/head|ear|jaw|whisker|lid|tongue|eye|muzzle/i, 'head'],
  [/neck/i, 'neck'],
  [/tail/i, 'tail'],
  [/ankle|toe/i, 'paws'],
  [/leg/i, 'flank']
];

function regionFor(boneName, normal) {
  for (const [pattern, region] of REGION_BY_BONE) if (pattern.test(boneName)) return region;
  if (normal.y > 0.35) return 'back';
  if (normal.y < -0.35) return 'chest';
  return 'flank';
}

export function buildPetSurface(stage, model, height) {
  stage.updateMatrixWorld(true);
  const meshes = [];
  let total = 0;
  model.traverse((child) => {
    if (!child.isSkinnedMesh || !child.geometry?.attributes?.skinIndex) return;
    const count = child.geometry.attributes.position.count;
    meshes.push({ mesh: child, count });
    total += count;
  });
  if (!total) return null;

  const cell = Math.max(0.02, height * 0.058);
  const occupied = new Set();
  const samples = [];
  const world = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const matrix = new THREE.Matrix4();
  const inverseBones = new Map();
  const attempts = Math.min(9000, total);

  for (let step = 0; step < attempts; step += 1) {
    // Passo pela razão áurea: visita o modelo inteiro sem formar listras.
    let vertex = Math.floor(((step * 0.6180339887) % 1) * total);
    const entry = meshes.find((item) => {
      if (vertex < item.count) return true;
      vertex -= item.count;
      return false;
    });
    if (!entry) continue;
    const { mesh } = entry;
    mesh.getVertexPosition(vertex, world);
    mesh.localToWorld(world);
    const key = `${Math.round(world.x / cell)}:${Math.round(world.y / cell)}:${Math.round(world.z / cell)}`;
    if (occupied.has(key)) continue;
    occupied.add(key);

    const { skinIndex, skinWeight, normal: normals } = mesh.geometry.attributes;
    let slot = 0;
    for (let i = 1; i < 4; i += 1) if (skinWeight.getComponent(vertex, i) > skinWeight.getComponent(vertex, slot)) slot = i;
    const boneIndex = skinIndex.getComponent(vertex, slot);
    const bone = mesh.skeleton.bones[boneIndex];
    if (!bone) continue;
    matrix.multiplyMatrices(bone.matrixWorld, mesh.skeleton.boneInverses[boneIndex]).multiply(mesh.bindMatrix);
    if (normals) normal.fromBufferAttribute(normals, vertex).transformDirection(matrix);
    else normal.set(0, 1, 0);

    let inverse = inverseBones.get(bone);
    if (!inverse) {
      inverse = bone.matrixWorld.clone().invert();
      inverseBones.set(bone, inverse);
    }
    samples.push({
      bone,
      point: world.clone().applyMatrix4(inverse),
      normal: normal.clone().transformDirection(inverse),
      region: regionFor(bone.name, normal),
      world: new THREE.Vector3(),
      worldNormal: new THREE.Vector3(),
      foam: 0,
      dirt: 0,
      scrubbed: false,
      seed: (step * 0.754877666) % 1
    });
  }
  return new PetSurface(stage, samples, cell);
}

export class PetSurface {
  constructor(stage, samples, cell) {
    this.stage = stage;
    this.samples = samples;
    this.radius = cell * 0.92;
    this.ray = new THREE.Vector3();
  }

  update() {
    for (const sample of this.samples) {
      sample.world.copy(sample.point).applyMatrix4(sample.bone.matrixWorld);
      sample.worldNormal.copy(sample.normal).transformDirection(sample.bone.matrixWorld);
    }
  }

  // Encontra o ponto da pelagem mais próximo da câmera ao longo do raio.
  hit(ray) {
    this.stage.updateMatrixWorld(true);
    this.update();
    const limit = this.radius * this.radius;
    let best = null;
    let bestAlong = Infinity;
    for (const sample of this.samples) {
      this.ray.subVectors(sample.world, ray.origin);
      const along = this.ray.dot(ray.direction);
      if (along <= 0) continue;
      const off = this.ray.lengthSq() - along * along;
      if (off > limit) continue;
      const surface = along - Math.sqrt(limit - off);
      if (surface < bestAlong) {
        bestAlong = surface;
        best = sample;
      }
    }
    if (!best) return null;
    return {
      sample: best,
      region: best.region,
      distance: bestAlong,
      point: ray.origin.clone().addScaledVector(ray.direction, bestAlong + this.radius * 0.6)
    };
  }

  near(point, radius) {
    const limit = radius * radius;
    return this.samples.filter((sample) => sample.world.distanceToSquared(point) < limit);
  }

  reset(field, value = 0) {
    for (const sample of this.samples) sample[field] = value;
  }
}
