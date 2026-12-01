// =============================================================================
// game/models.js — Modelos 3D externos (glTF/GLB).
//
//   Locais (pasta models/):
//     etb_animated…glb              personagem do jogador (traje hazmat, Mixamo)
//     gmod_captain_clark…glb        Capitão Clark (NPC do Nível 0)
//     that_isnt_the_moon…glb        "Isso não é a lua" (entidade do céu do Nível 9)
//     backrooms_movie_caveman…glb   recorte de papelão do homem das cavernas (Nível 0)
//     almond_water…glb              garrafa de Água de Amêndoas (coletável)
//
//   Abertos, low poly (exemplos oficiais do three.js, via CDN):
//     Xbot.glb      manequim — sobreviventes, comerciantes e entidades
//     Soldier.glb   guardas da M.E.G.
//
//   Amigos do protagonista (intro + grupo que cai junto):
//     quaternius/animated_human.fbx  "Animated Human" de Quaternius (CC0) + 6 paletas
//                                    de pele/roupa (quaternius/Clothed*.png)
//     michelle.glb                   personagem Mixamo dos exemplos do three.js
//     readyplayer_me.glb             avatar Ready Player Me dos exemplos do three.js
//   Michelle e o avatar RPM não têm andar/correr: usam os clipes do Xbot
//   (mesmo esqueleto Mixamo) via `clipsFrom` — ver retarget().
//
// Tudo é opcional: se algum arquivo falhar, o jogo usa os modelos procedurais.
// API:
//   loadModels(onProgress) → Promise   (chamar uma vez; idempotente)
//   hasModel(key)
//   createRig(key, { tint, cloneMaterials }) → Rig (instância animada) | null
//   createStatic(key) → THREE.Group | null (instância estática)
// =============================================================================
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

const OPEN = 'https://cdn.jsdelivr.net/gh/mrdoob/three.js@r170/examples/models/gltf/';
const ETB = (n) => `Armature|Armature${n}|mixamo.com|Layer0`;

/** Fontes e preparo de cada modelo. `height` = altura final em metros. */
const SOURCES = {
  player: {
    url: 'models/etb_animated_use_animation_dropdown_to_see_all.glb',
    height: 1.76,
    // o arquivo traz 8 cópias do personagem (uma por animação): fica só a primeira
    keepUnder: { node: 'RootNode', keep: ['Armature'] },
    clips: { idle: ETB(''), walk: ETB('.006'), walk2: ETB('.007'), run: ETB('.002'), crouch: ETB('.003'), crouchWalk: ETB('.001'), sneak: ETB('.005') },
    material: { roughness: 0.55, metalness: 0.05 },
  },
  clark: {
    url: 'models/gmod_captain_clark_pill_pack_model.glb',
    height: 1.95,
    clips: { idle: 'Idle', walk: 'Walk', run: 'Run', kill: 'Kill', crawl: 'CWalk', crawlIdle: 'CIdle' },
    material: { metalness: 0 },
  },
  xbot: {
    url: OPEN + 'Xbot.glb',
    height: 1.74,
    clips: { idle: 'idle', walk: 'walk', run: 'run', sad: 'sad_pose', sneak: 'sneak_pose', agree: 'agree', no: 'headShake' },
  },
  soldier: {
    url: OPEN + 'Soldier.glb',
    height: 1.8,
    turn: Math.PI, // o arquivo olha para -Z; o jogo usa +Z como frente
    clips: { idle: 'Idle', walk: 'Walk', run: 'Run' },
  },
  moon: {
    url: 'models/that_isnt_the_moon_by_micheal_ramstead.glb',
    height: 2.5,
    hideMaterials: ['FONDO', 'standardSurface1'], // esfera de fundo e chão da cena original
    clips: { idle: 'Take 001' },
  },
  caveman: {
    url: 'models/backrooms_movie_caveman_cutout.glb',
    height: 1.9,
    static: true,
  },
  almond: {
    url: 'models/almond_water_from_backrooms.glb',
    height: 0.24,
    static: true,
  },
  // ---- amigos ---------------------------------------------------------------
  human: {
    url: 'models/quaternius/animated_human.fbx',
    fbx: true,
    height: 1.72,
    standard: true, // troca Phong do FBX por MeshStandard (mesma luz do resto)
    clips: { idle: 'Human Armature|Idle', walk: 'Human Armature|Walk', run: 'Human Armature|Run', work: 'Human Armature|Working', punch: 'Human Armature|Punch', jump: 'Human Armature|Jump', death: 'Human Armature|Death' },
  },
  michelle: {
    url: 'models/michelle.glb',
    height: 1.68,
    clipsFrom: 'xbot',
    refClip: 'TPose',
    clips: { dance: 'SambaDance' },
    material: { roughness: 0.7, metalness: 0 },
  },
  rpm: {
    url: 'models/readyplayer_me.glb',
    height: 1.8,
    clipsFrom: 'xbot',
    rename: (n) => n.replace(/^mixamorig:?/, ''),
    material: { metalness: 0 },
  },
};

/** Paletas (texturas 32×32) do "Animated Human" da Quaternius. */
export const HUMAN_SKINS = ['ClothedLightSkin', 'ClothedLightSkin1', 'ClothedLightSkin2', 'ClothedDarkSkin', 'ClothedDarkSkin1', 'ClothedDarkSkin2'];
const skinCache = new Map();
/** Textura de paleta pelo nome (pixelada, sRGB). */
export function humanSkin(name) {
  if (!skinCache.has(name)) {
    const t = new THREE.TextureLoader().load(`models/quaternius/${name}.png`);
    t.colorSpace = THREE.SRGBColorSpace;
    t.magFilter = THREE.NearestFilter;
    t.minFilter = THREE.NearestFilter;
    t.generateMipmaps = false;
    t.userData.keep = true;
    skinCache.set(name, t);
  }
  return skinCache.get(name);
}

/**
 * Retarget no espaço do mundo (pré-calculado, 30 fps): para cada osso com o mesmo nome,
 * rotação_alvo = (rotação_fonte · fonte_repouso⁻¹) · alvo_repouso. Funciona entre esqueletos
 * Mixamo exportados com eixos/poses de repouso diferentes. `refClip` = pose de referência do
 * alvo (ex.: o clipe "TPose" da Michelle), para casar com o T-pose do Xbot.
 */
const RETARGET_CLIPS = ['idle', 'walk', 'run', 'sad'];
function retarget(key) {
  const t = templates.get(key);
  const from = t && templates.get(t.src.clipsFrom);
  if (!t || !from || t.retargeted) return;
  t.retargeted = true;
  const rename = t.src.rename || ((n) => n);
  const src = SkeletonUtils.clone(from.root);
  const dst = SkeletonUtils.clone(t.root);
  const bonesOf = (root) => {
    const m = new Map();
    root.traverse((o) => o.isBone && m.set(o.name, o));
    return m;
  };
  const sb = bonesOf(src);
  const db = bonesOf(dst);
  // pares (ordem da hierarquia do alvo: pais primeiro)
  const pairs = [];
  dst.traverse((o) => {
    if (!o.isBone) return;
    const s = [...sb.values()].find((b) => rename(b.name) === o.name);
    if (s) pairs.push({ d: o, s });
  });
  if (!pairs.length) return;
  const refMixer = new THREE.AnimationMixer(dst);
  const ref = t.src.refClip && t.gltfClips?.find((c) => c.name === t.src.refClip);
  if (ref) {
    refMixer.clipAction(ref).play();
    refMixer.update(0);
  }
  src.updateMatrixWorld(true);
  dst.updateMatrixWorld(true);
  const q = new THREE.Quaternion();
  const pq = new THREE.Quaternion();
  for (const p of pairs) {
    p.sRef = p.s.getWorldQuaternion(new THREE.Quaternion()).invert();
    p.dRef = p.d.getWorldQuaternion(new THREE.Quaternion());
  }
  refMixer.stopAllAction();
  for (const name of RETARGET_CLIPS) {
    const clip = from.clips[name];
    if (!clip || t.clips[name]) continue;
    const mixer = new THREE.AnimationMixer(src);
    const action = mixer.clipAction(clip);
    action.play();
    const n = Math.max(2, Math.round(clip.duration * 30) + 1);
    const times = new Float32Array(n);
    const values = pairs.map(() => new Float32Array(n * 4));
    for (let f = 0; f < n; f++) {
      const time = (f / (n - 1)) * clip.duration;
      times[f] = time;
      action.time = time;
      mixer.update(0);
      src.updateMatrixWorld(true);
      pairs.forEach((p, i) => {
        p.s.getWorldQuaternion(q).multiply(p.sRef).multiply(p.dRef); // rotação desejada no mundo
        p.d.parent.getWorldQuaternion(pq);
        p.d.quaternion.copy(pq.invert().multiply(q));
        p.d.updateMatrixWorld(true);
        values[i].set([p.d.quaternion.x, p.d.quaternion.y, p.d.quaternion.z, p.d.quaternion.w], f * 4);
      });
    }
    mixer.stopAllAction();
    const tracks = pairs.map((p, i) => new THREE.QuaternionKeyframeTrack(`${p.d.name}.quaternion`, times, values[i]));
    t.clips[name] = new THREE.AnimationClip(`${key}:${name}`, clip.duration, tracks);
  }
}

const templates = new Map();
let loadPromise = null;

/** GLTFLoader + suporte mínimo a KHR_materials_pbrSpecularGlossiness (removido do three.js). */
function makeLoader() {
  const loader = new GLTFLoader();
  loader.register((parser) => ({
    name: 'KHR_materials_pbrSpecularGlossiness',
    extendMaterialParams(index, params) {
      const ext = parser.json.materials[index].extensions?.KHR_materials_pbrSpecularGlossiness;
      if (!ext) return Promise.resolve();
      const f = ext.diffuseFactor || [1, 1, 1, 1];
      params.color = new THREE.Color().setRGB(f[0], f[1], f[2]);
      params.opacity = f[3];
      params.metalness = 0;
      params.roughness = 1 - (ext.glossinessFactor ?? 0.5) * 0.6;
      return ext.diffuseTexture ? parser.assignTexture(params, 'map', ext.diffuseTexture, THREE.SRGBColorSpace) : Promise.resolve();
    },
  }));
  return loader;
}

/** Caixa do objeto considerando a pose atual dos esqueletos. */
function measure(root) {
  root.updateMatrixWorld(true);
  const box = new THREE.Box3();
  const tmp = new THREE.Box3();
  root.traverse((o) => {
    if (!o.isMesh || !o.visible) return;
    for (let p = o.parent; p; p = p.parent) if (!p.visible) return;
    if (o.isSkinnedMesh) {
      o.skeleton.update();
      o.computeBoundingBox();
      tmp.copy(o.boundingBox).applyMatrix4(o.matrixWorld);
    } else {
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      tmp.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
    }
    box.union(tmp);
  });
  return box;
}

function prepare(key, gltf) {
  const src = SOURCES[key];
  const scene = gltf.scene;

  if (src.keepUnder) {
    const parent = scene.getObjectByName(src.keepUnder.node);
    if (parent) for (const c of [...parent.children]) if (!src.keepUnder.keep.includes(c.name)) parent.remove(c);
  }
  const hidden = new Set(src.hideMaterials || []);
  const drop = [];
  scene.traverse((o) => {
    if (!o.isMesh) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    if (mats.some((m) => hidden.has(m.name))) return drop.push(o);
    o.castShadow = true;
    o.receiveShadow = false;
    o.geometry.userData.keep = true; // compartilhada entre instâncias: o nível não descarta
    if (o.isSkinnedMesh) o.frustumCulled = false;
    if (src.standard) {
      o.material = mats.map((m) => new THREE.MeshStandardMaterial({ name: m.name, color: 0xffffff, map: m.map || null, roughness: 0.85, metalness: 0 }));
      if (o.material.length === 1) o.material = o.material[0];
      return;
    }
    for (const m of mats) {
      // sem mapa de ambiente: metal puro fica preto → materiais mais "foscos"
      if (m.metalness > 0.3) m.metalness = 0.15;
      if (m.metalnessMap) m.metalnessMap = null;
      Object.assign(m, src.material || {});
      m.needsUpdate = true;
    }
  });
  drop.forEach((o) => o.parent?.remove(o));

  // clipes nomeados
  const clips = {};
  for (const [name, clipName] of Object.entries(src.clips || {})) {
    const c = gltf.animations.find((a) => a.name === clipName);
    if (c) clips[name] = c;
  }

  // normaliza escala e apoia no chão (pose de repouso = primeiro quadro do idle)
  const holder = new THREE.Group();
  holder.add(scene);
  if (src.turn) scene.rotation.y += src.turn;
  let mixer = null;
  if (clips.idle) {
    mixer = new THREE.AnimationMixer(scene);
    mixer.clipAction(clips.idle).play();
    mixer.update(0);
  }
  const box = measure(holder);
  const size = box.getSize(new THREE.Vector3());
  const s = src.fitSize ? src.fitSize / Math.max(size.x, size.y, size.z) : src.height / size.y;
  scene.scale.multiplyScalar(s);
  const center = box.getCenter(new THREE.Vector3()).multiplyScalar(s);
  scene.position.multiplyScalar(s);
  scene.position.x -= center.x;
  scene.position.z -= center.z;
  scene.position.y -= src.fitSize ? center.y : box.min.y * s;
  mixer?.stopAllAction();
  mixer?.uncacheRoot(scene);
  templates.set(key, { root: holder, clips, src, gltfClips: gltf.animations });
}

/** Carrega todos os modelos (paralelo). onProgress(0..1). */
export function loadModels(onProgress = () => {}) {
  if (loadPromise) return loadPromise;
  const loader = makeLoader();
  const keys = Object.keys(SOURCES);
  const progress = Object.fromEntries(keys.map((k) => [k, 0]));
  const report = () => onProgress(keys.reduce((s, k) => s + progress[k], 0) / keys.length);
  const fbx = new FBXLoader();
  loadPromise = Promise.all(
    keys.map(
      (key) =>
        new Promise((resolve) => {
          const l = SOURCES[key].fbx ? fbx : loader;
          l.load(
            SOURCES[key].url,
            (res) => {
              const gltf = SOURCES[key].fbx ? { scene: res, animations: res.animations } : res;
              try {
                prepare(key, gltf);
              } catch (e) {
                console.warn(`[models] falha ao preparar ${key}:`, e);
              }
              progress[key] = 1;
              report();
              resolve();
            },
            (ev) => {
              if (ev.total) progress[key] = Math.min(0.99, ev.loaded / ev.total);
              report();
            },
            (err) => {
              console.warn(`[models] não foi possível carregar ${key} (${SOURCES[key].url}) — usando modelo procedural.`, err);
              progress[key] = 1;
              report();
              resolve();
            }
          );
        })
    )
  ).then(() => {
    for (const k of keys) if (SOURCES[k].clipsFrom && templates.has(k)) retarget(k);
  });
  return loadPromise;
}

export const hasModel = (key) => templates.has(key);

function cloneMaterials(root, tint) {
  const cache = new Map();
  root.traverse((o) => {
    if (!o.isMesh) return;
    const swap = (m) => {
      if (!cache.has(m)) {
        const c = m.clone();
        if (tint) tint(c, o);
        cache.set(m, c);
      }
      return cache.get(m);
    };
    o.material = Array.isArray(o.material) ? o.material.map(swap) : swap(o.material);
  });
  return [...cache.values()];
}

/** Instância estática (props). Materiais compartilhados com o molde. */
export function createStatic(key) {
  const t = templates.get(key);
  if (!t) return null;
  return t.root.clone(true);
}

/** Personagem animado com troca suave de animações. */
export class Rig {
  constructor(key, { tint = null } = {}) {
    const t = templates.get(key);
    this.key = key;
    this.root = SkeletonUtils.clone(t.root);
    this.materials = cloneMaterials(this.root, tint);
    this.mixer = new THREE.AnimationMixer(this.root);
    this.actions = {};
    for (const [name, clip] of Object.entries(t.clips)) this.actions[name] = this.mixer.clipAction(clip);
    this.current = null;
    this.bones = new Map();
    this.root.traverse((o) => {
      if (o.isBone) this.bones.set(o.name.replace(/^mixamorig:?/, '').replace(/_\d+$/, ''), o);
    });
    if (this.actions.idle) {
      this.play('idle', { fade: 0 });
      this.mixer.update(Math.random() * 2);
    }
  }

  /** Osso pelo nome "curto" (ex.: 'Head', 'Spine2', 'LeftUpLeg'). */
  bone(name) {
    return this.bones.get(name) || null;
  }

  has(name) {
    return !!this.actions[name];
  }

  /** Troca para a animação `name` com crossfade. */
  play(name, { fade = 0.25, timeScale = 1, once = false } = {}) {
    if (!this.actions[name]) name = 'idle';
    const a = this.actions[name];
    if (!a) return;
    a.timeScale = timeScale;
    if (this.current === a) return;
    a.reset();
    a.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, Infinity);
    a.clampWhenFinished = once;
    a.enabled = true;
    a.setEffectiveWeight(1);
    if (this.current) a.crossFadeFrom(this.current, fade, false);
    a.play();
    this.current = a;
    this.currentName = name;
  }

  /** Mistura uma segunda animação por cima (ex.: postura triste). */
  overlay(name, weight) {
    const a = this.actions[name];
    if (!a) return;
    if (!a.isRunning()) a.play();
    a.setEffectiveWeight(weight);
  }

  update(dt) {
    this.mixer.update(dt);
  }

  /** Prende um objeto a um osso mantendo a posição/escala no mundo (pose atual). */
  attach(boneName, obj, offset = new THREE.Vector3()) {
    const b = this.bone(boneName);
    if (!b) return false;
    this.root.updateWorldMatrix(true, true);
    obj.position.copy(this.root.worldToLocal(b.getWorldPosition(new THREE.Vector3()))).add(offset);
    this.root.add(obj);
    obj.updateMatrixWorld(true);
    b.attach(obj);
    return true;
  }

  dispose() {
    this.mixer.stopAllAction();
    this.mixer.uncacheRoot(this.root);
    this.materials.forEach((m) => m.dispose());
  }
}

export function createRig(key, opts) {
  return templates.has(key) ? new Rig(key, opts) : null;
}
