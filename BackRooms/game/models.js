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
//   Aberto, low poly (exemplo oficial do three.js, via CDN):
//     Xbot.glb      manequim — entidades (esticado) e fonte de andar/correr para
//                   Michelle e o avatar RPM; reserva dos NPCs se o Rocketbox falhar
//
//   Amigos do protagonista (intro + grupo que cai junto):
//     michelle.glb                   personagem Mixamo dos exemplos do three.js
//     readyplayer_me.glb             avatar Ready Player Me dos exemplos do three.js
//     rocketbox/<Nome>/              humanos realistas do Microsoft Rocketbox (MIT)
//   Michelle e o avatar RPM não têm andar/correr: usam os clipes do Xbot
//   (mesmo esqueleto Mixamo) via `clipsFrom` — ver retarget() — e os gestos do
//   Rocketbox (conversa, risada, sentar…) via `gesturesFrom`.
//
//   Rocketbox (NPCs e 2 amigos + 2 amigas): FBX com esqueleto Biped (Bip01_*) e
//   texturas WebP (head/body/opacity/normal). As animações de captura de movimento
//   ficam em rocketbox/anims_m.json e anims_f.json (ver loadRocketboxClips()).
//   Lista em ROCKETBOX; chave do modelo = 'rb:<Nome>'.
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
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { addFaceMorphs } from './face-morphs.js';
import { crouchPose, measureFeet } from './pose.js';

const OPEN = 'https://cdn.jsdelivr.net/gh/mrdoob/three.js@r170/examples/models/gltf/';
const ETB = (n) => `Armature|Armature${n}|mixamo.com|Layer0`;

/** Fontes e preparo de cada modelo. `height` = altura final em metros. */
const SOURCES = {
  player: {
    url: 'models/etb_animated_use_animation_dropdown_to_see_all.glb',
    height: 1.76,
    // o arquivo traz 8 cópias do personagem (uma por animação): fica só a primeira
    keepUnder: { node: 'RootNode', keep: ['Armature'] },
    clips: { idle: ETB(''), walk: ETB('.006'), walk2: ETB('.007'), run: ETB('.002'), jump: ETB('.003'), crouchWalk: ETB('.001'), sneak: ETB('.005') },
    gesturesFrom: 'rb:Male_Adult_09', // conversa com gestos na introdução
    gestures: ['talk', 'talk2', 'wave'],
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
  michelle: {
    url: 'models/michelle.glb',
    height: 1.68,
    clipsFrom: 'xbot',
    gesturesFrom: 'rb:Female_Adult_13',
    gestures: ['sit', 'sitTalk', 'sitTalk2', 'sitShrug', 'sitLaugh', 'sitClap', 'sitWave', 'wave', 'talk'], // agachar: ver Rig.play
    refClip: 'TPose',
    clips: { dance: 'SambaDance' },
    material: { roughness: 0.7, metalness: 0 },
  },
  rpm: {
    url: 'models/readyplayer_me.glb',
    height: 1.8,
    clipsFrom: 'xbot',
    gesturesFrom: 'rb:Male_Adult_09',
    gestures: ['sit', 'sitTalk', 'sitTalk2', 'sitShrug', 'sitLaugh', 'sitThink', 'talk'],
    rename: (n) => n.replace(/^mixamorig:?/, ''),
    material: { metalness: 0 },
  },
  // Jerry (Entidade 7): arara-azul-grande esculpida e animada (Blender → GLB com 12 clipes).
  jerry: {
    url: new URL('../models/arara_azul_refinado.glb', import.meta.url).href,
    unitScale: 1.0,
    rawOrigin: true,
    clips: {
      idle: '01_Perched_Idle',
      squawk: '02_Perched_Squawk_Flap',
      flight: '03_Flight_Cycle',
      glide: '04_Flight_Glide',
      eat: '05_Eat_Seeds_Claw',
      grab: '06_Grab_Reach_Claw',
      talk: '07_Talking',
      attack: '08_Attack_Lunge',
      mindControl: '09_Mind_Control_Purple',
      swoop: '10_Attack_Swoop_Dive',
      walk: '11_Ground_Walk',
      groundIdle: '12_Ground_Idle',
    },
  },
};

/**
 * Humanos realistas do Microsoft Rocketbox (MIT, github.com/microsoft/Microsoft-Rocketbox).
 * [pasta, gênero] — o gênero escolhe o pacote de animações (m/f).
 */
export const ROCKETBOX = [
  ['Male_Adult_09', 'm'], ['Male_Adult_12', 'm'], ['Female_Adult_11', 'f'], ['Female_Adult_13', 'f'], // amigos
  ['Male_Adult_03', 'm'], ['Male_Adult_04', 'm'], ['Male_Adult_14', 'm'], ['Male_Adult_18', 'm'], // sobreviventes
  ['Female_Adult_09', 'f'], ['Female_Adult_15', 'f'], ['Female_Adult_02', 'f'],
  ['Male_Adult_05', 'm'], ['Gardener_Male_01', 'm'], ['Female_Adult_04', 'f'], // comerciantes
  ['Male_Adult_07', 'm'], ['Female_Adult_07', 'f'], // desaparecidos
  ['Military_Male_01', 'm'], ['Military_Male_04', 'm'], ['Military_Female_01', 'f'], ['Security_Male_01', 'm'], // M.E.G.
  ['Construction_Male_01', 'm'], ['Construction_Male_04', 'm'], // operários (facções de máscara/capacete)
];
for (const [name, gender] of ROCKETBOX) {
  SOURCES[`rb:${name}`] = { url: `models/rocketbox/${name}/${name}.fbx`, fbx: true, rocketbox: gender, unitScale: 0.01 };
}

/** Ossos do Biped (3ds Max) → nomes curtos estilo Mixamo usados pelo jogo (rig.bone('Head')…). */
const BIPED = { Bip01_Pelvis: 'Hips', Bip01_Spine: 'Spine', Bip01_Spine1: 'Spine1', Bip01_Spine2: 'Spine2', Bip01_Neck: 'Neck', Bip01_Head: 'Head' };
for (const [s, side] of [['L', 'Left'], ['R', 'Right']]) {
  Object.assign(BIPED, {
    [`Bip01_${s}_Clavicle`]: `${side}Shoulder`,
    [`Bip01_${s}_UpperArm`]: `${side}Arm`,
    [`Bip01_${s}_Forearm`]: `${side}ForeArm`,
    [`Bip01_${s}_Hand`]: `${side}Hand`,
    [`Bip01_${s}_Thigh`]: `${side}UpLeg`,
    [`Bip01_${s}_Calf`]: `${side}Leg`,
    [`Bip01_${s}_Foot`]: `${side}Foot`,
    [`Bip01_${s}_Toe0`]: `${side}ToeBase`,
  });
}
export const shortBone = (name) => BIPED[name] || name.replace(/^mixamorig:?/, '').replace(/_\d+$/, '');

/** Velocidade (m/s) em que cada clipe de andar/correr foi gravado (para casar passos e chão). */
const DEFAULT_GAIT = { walk: 1.35, run: 3.6 };
/** Onde cada gesto começa (s): pula a "preparação" parada do início da captura. */
const CLIP_START = { cheer: 3.3, sitCheer: 3.3, talk2: 1.5, sitTalk2: 1.5, talk: 0.3, sitTalk: 0.3, clap: 0.3, sitClap: 0.3 };
/** Se o clipe pedido não existe, tenta este antes de cair no idle. */
const FALLBACK = { crouchWalk: 'walk', sneak: 'walk', crouch: 'idle', sitTalk: 'sit', sitTalk2: 'sitTalk', sitThink: 'sit', sitShrug: 'sitTalk', sitLaugh: 'sit', sitCheer: 'sitLaugh', sitClap: 'sitLaugh', sitWave: 'sitTalk', sitLook: 'sit', sitRelax: 'sit', talk2: 'talk', laugh: 'talk', cheer: 'laugh', clap: 'cheer', wave: 'talk', look: 'idle', sad: 'idle' };

/** Pacotes de animação do Rocketbox (gerados a partir dos FBX; ver models/CREDITS.md). */
const rbClips = { m: null, f: null };
const rbSpeed = { m: {}, f: {} };
function decodeB64(b64) {
  const bin = atob(b64);
  const u8 = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  return new Int16Array(u8.buffer);
}
/** anims_<g>.json: { clips: { nome: { d: duração, t: [[faixa, 'q'|'p', quadros, base64 Int16]], s?: m/s } } } */
async function loadRocketboxClips(gender) {
  const res = await fetch(`models/rocketbox/anims_${gender}.json`);
  const pack = await res.json();
  const clips = {};
  for (const [key, c] of Object.entries(pack.clips)) {
    const tracks = c.t.map(([name, kind, frames, b64]) => {
      const q = decodeB64(b64);
      const scale = kind === 'q' ? 1 / 32767 : 1 / 20;
      const values = new Float32Array(q.length);
      for (let i = 0; i < q.length; i++) values[i] = q[i] * scale;
      const times = new Float32Array(frames);
      for (let f = 0; f < frames; f++) times[f] = frames === 1 ? 0 : (f / (frames - 1)) * c.d;
      if (kind !== 'q') return new THREE.VectorKeyframeTrack(name, times, values);
      for (let i = 0; i < values.length; i += 4) {
        const l = Math.hypot(values[i], values[i + 1], values[i + 2], values[i + 3]) || 1;
        for (let k = 0; k < 4; k++) values[i + k] /= l;
      }
      return new THREE.QuaternionKeyframeTrack(name, times, values);
    });
    clips[key] = new THREE.AnimationClip(`rb_${gender}:${key}`, c.d, tracks);
    if (c.s) rbSpeed[gender][key] = c.s;
  }
  // o pacote traz "sitTalk" = dar de ombros e "sitLaugh" = sentado relaxado
  clips.sitShrug = clips.sitTalk;
  clips.sitRelax = clips.sitLaugh;
  // sentado à mesa + gesto em pé só no tronco/braços/cabeça
  for (const [key, upper] of Object.entries({ sitTalk: 'talk', sitTalk2: 'talk2', sitLaugh: 'laugh', sitCheer: 'cheer', sitClap: 'clap', sitWave: 'wave', sitLook: 'look' })) {
    if (clips.sit && clips[upper]) clips[key] = composeClip(clips.sit, clips[upper], `rb_${gender}:${key}`);
  }
  rbClips[gender] = clips;
}

/** Ossos do tronco para cima (Biped): o gesto vem daqui; quadril e pernas ficam do `lower`. */
const UPPER_BODY = /^Bip01_(Spine1|Spine2|Neck|Head|[LR]_(Clavicle|UpperArm|Forearm|Hand|Finger\d+))\./;
/** Clipe novo: pernas/quadril congelados no 1º quadro de `lower` + tronco/braços de `upper`. */
function composeClip(lower, upper, name) {
  const tracks = [];
  for (const t of lower.tracks) {
    if (UPPER_BODY.test(t.name)) continue;
    const n = t.getValueSize();
    tracks.push(new t.constructor(t.name, [0], t.values.slice(0, n)));
  }
  for (const t of upper.tracks) if (UPPER_BODY.test(t.name)) tracks.push(t.clone());
  return new THREE.AnimationClip(name, upper.duration, tracks);
}

/**
 * Retarget no espaço do mundo (pré-calculado, 30 fps): para cada osso com o mesmo nome,
 * rotação_alvo = (rotação_fonte · fonte_repouso⁻¹) · alvo_repouso. Funciona entre esqueletos
 * Mixamo exportados com eixos/poses de repouso diferentes. `refClip` = pose de referência do
 * alvo (ex.: o clipe "TPose" da Michelle), para casar com o T-pose do Xbot.
 */
const RETARGET_CLIPS = ['idle', 'walk', 'run', 'sad'];
const GESTURE_CLIPS = ['sit', 'sitTalk', 'sitTalk2', 'sitThink', 'sitShrug', 'sitLaugh', 'sitCheer', 'sitClap', 'sitWave', 'sitLook', 'talk', 'talk2', 'laugh', 'cheer', 'wave', 'clap', 'look'];
/**
 * Para clipes longos (idle/conversa de 20–45 s), escolhe um ponto de corte entre
 * minT e maxT cuja pose mais se parece com o 1º quadro (o laço fica quase sem "pulo").
 */
function loopLength(clip, minT = 7, maxT = 13) {
  if (clip.duration <= maxT + 1) return clip.duration;
  const tracks = clip.tracks.filter((t) => t.times.length > 1 && t.getValueSize() === 4);
  const ips = tracks.map((t) => t.createInterpolant());
  const first = ips.map((ip) => Array.from(ip.evaluate(0)));
  let best = maxT;
  let bestErr = Infinity;
  for (let time = minT; time <= maxT; time += 1 / 15) {
    let err = 0;
    ips.forEach((ip, i) => {
      const v = ip.evaluate(time);
      const a = first[i];
      err += 1 - Math.abs(v[0] * a[0] + v[1] * a[1] + v[2] * a[2] + v[3] * a[3]);
    });
    if (err < bestErr) {
      bestErr = err;
      best = time;
    }
  }
  return best;
}

function retarget(key, fromKey = templates.get(key)?.src.clipsFrom, names = RETARGET_CLIPS) {
  const t = templates.get(key);
  const from = templates.get(fromKey);
  if (!t || !from) return;
  t.retargeted ??= new Set();
  if (t.retargeted.has(fromKey)) return;
  t.retargeted.add(fromKey);
  // casa os ossos pelo nome: fonte Biped (Rocketbox) → nomes curtos; senão o `rename` do alvo
  const rename = from.src.rocketbox ? shortBone : t.src.rename || ((n) => n);
  const tname = from.src.rocketbox ? shortBone : (n) => n;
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
    const s = [...sb.values()].find((b) => rename(b.name) === tname(o.name));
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
  for (const name of names) {
    const clip = from.clips[name];
    if (!clip || t.clips[name]) continue;
    const mixer = new THREE.AnimationMixer(src);
    const action = mixer.clipAction(clip);
    action.play();
    const fps = clip.duration > 4 ? 15 : 30; // clipes longos (idle, conversa): 15 qps bastam
    const dur = from.src.rocketbox ? loopLength(clip) : clip.duration; // corta no melhor ponto de laço
    const n = Math.max(2, Math.round(dur * fps) + 1);
    const times = new Float32Array(n);
    const values = pairs.map(() => new Float32Array(n * 4));
    for (let f = 0; f < n; f++) {
      const time = (f / (n - 1)) * dur;
      times[f] = time;
      action.time = time;
      mixer.update(0);
      src.updateMatrixWorld(true);
      pairs.forEach((p, i) => {
        p.s.getWorldQuaternion(q).multiply(p.sRef).multiply(p.dRef); // rotação desejada no mundo
        p.d.parent.getWorldQuaternion(pq);
        p.d.quaternion.copy(pq.invert().multiply(q));
        p.d.updateWorldMatrix(false, false); // os filhos recalculam a cadeia quando precisarem
        values[i].set([p.d.quaternion.x, p.d.quaternion.y, p.d.quaternion.z, p.d.quaternion.w], f * 4);
      });
    }
    mixer.stopAllAction();
    const tracks = pairs.map((p, i) => new THREE.QuaternionKeyframeTrack(`${p.d.name}.quaternion`, times, values[i]));
    t.clips[name] = new THREE.AnimationClip(`${key}:${name}`, dur, tracks);
    if (from.src.rocketbox) (t.gestureClips ??= new Set()).add(name);
  }
}

const templates = new Map();
const readyResolvers = new Map();
const readyPromises = new Map();
let loadPromise = null;

function markReady(key) {
  const resolve = readyResolvers.get(key);
  if (resolve) {
    resolve(templates.has(key));
    readyResolvers.delete(key);
  }
}

/** Promessa resolvida assim que o modelo `key` termina de carregar (antes dos outros). */
export function whenModelReady(key) {
  if (templates.has(key)) return Promise.resolve(true);
  if (!SOURCES[key]) return Promise.resolve(false);
  if (!readyPromises.has(key)) {
    readyPromises.set(key, new Promise((resolve) => readyResolvers.set(key, resolve)));
  }
  if (!loadPromise) loadSingleModel(key);
  return readyPromises.get(key);
}

/** Carrega apenas um modelo GLB avulso (útil para visualizadores sem baixar todos os NPCs). */
export function loadSingleModel(key) {
  if (templates.has(key)) return Promise.resolve(true);
  const src = SOURCES[key];
  if (!src || src.fbx) return loadModels().then(() => templates.has(key));
  if (!readyPromises.has(key)) {
    readyPromises.set(key, new Promise((resolve) => readyResolvers.set(key, resolve)));
  }
  const loader = makeLoader();
  loader.load(
    src.url,
    (gltf) => {
      try { prepare(key, gltf); } catch (e) { console.warn(`[models] falha ao preparar ${key}:`, e); }
      markReady(key);
    },
    undefined,
    (err) => {
      console.warn(`[models] não foi possível carregar ${key} (${src.url}):`, err);
      markReady(key);
    }
  );
  return readyPromises.get(key);
}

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

/**
 * O FBX vem com cada vértice repetido e as peças de um mesmo material espalhadas em 8
 * grupos: um desenho para cada, por pessoa. Junta os vértices iguais e os grupos por
 * material: 3 desenhos e um quarto do trabalho de animar a pele.
 */
function tidy(mesh) {
  const g = mergeVertices(mesh.geometry);
  if (g.groups.length > 1) {
    const idx = g.index.array;
    const by = new Map();
    for (const { start, count, materialIndex } of g.groups) {
      if (!by.has(materialIndex)) by.set(materialIndex, []);
      by.get(materialIndex).push(idx.subarray(start, start + count));
    }
    const out = new idx.constructor(idx.length);
    let n = 0;
    g.clearGroups();
    for (const [m, parts] of [...by.entries()].sort((a, b) => a[0] - b[0])) {
      const start = n;
      for (const p of parts) (out.set(p, n), (n += p.length));
      g.addGroup(start, n - start, m);
    }
    g.setIndex(new THREE.BufferAttribute(out.subarray(0, n), 1));
  }
  mesh.geometry.dispose();
  g.userData.keep = true;
  mesh.geometry = g;
}

/** Corpo animado também pode ser recortado: uma esfera folgada em volta da cintura. */
function cullBody(root, h) {
  root.updateMatrixWorld(true);
  root.traverse((o) => {
    if (!o.isSkinnedMesh) return;
    const s = new THREE.Sphere(new THREE.Vector3(0, h * 0.52, 0), h * 0.95);
    o.boundingSphere = s.applyMatrix4(new THREE.Matrix4().copy(o.matrixWorld).invert());
    o.frustumCulled = true;
  });
}

function prepare(key, gltf) {
  const src = SOURCES[key];
  const scene = gltf.scene;

  if (src.keepUnder) {
    const parent = scene.getObjectByName(src.keepUnder.node);
    if (parent) for (const c of [...parent.children]) if (!src.keepUnder.keep.includes(c.name)) parent.remove(c);
  }
  addFaceMorphs(key, scene); // boca da Michelle, pálpebras do Rafa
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
    if (src.rocketbox) {
      tidy(o);
      // Phong do FBX → Standard; o material "opacity" (cabelo, cílios) usa o alfa do WebP
      o.material = mats.map((m) => {
        const hair = /opacity/i.test(m.name);
        const sm = new THREE.MeshStandardMaterial({ name: m.name, color: 0xffffff, map: m.map || null, normalMap: hair ? null : m.normalMap || null, roughness: hair ? 0.6 : 0.78, metalness: 0, alphaTest: hair ? 0.35 : 0, side: hair ? THREE.DoubleSide : THREE.FrontSide });
        if (sm.normalMap) sm.normalScale.set(0.7, 0.7);
        return sm;
      });
      if (o.material.length === 1) o.material = o.material[0];
      return;
    }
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

  // clipes nomeados (Rocketbox: o pacote de animações do gênero)
  const clips = src.rocketbox ? { ...(rbClips[src.rocketbox] || {}) } : {};
  for (const [name, clipName] of Object.entries(src.clips || {})) {
    const c = gltf.animations.find((a) => a.name === clipName);
    if (c) clips[name] = c;
  }

  // normaliza escala e apoia no chão (pose de repouso = primeiro quadro do idle)
  const holder = new THREE.Group();
  holder.add(scene);
  if (src.turn) scene.rotation.y += src.turn;
  if (src.rawOrigin) {
    if (src.unitScale && src.unitScale !== 1) scene.scale.multiplyScalar(src.unitScale);
  } else {
    // pose de repouso como veio no arquivo (T-pose): o retarget precisa dela depois da medição
    const rest = [];
    scene.traverse((o) => o.isBone && rest.push([o, o.position.clone(), o.quaternion.clone(), o.scale.clone()]));
    let mixer = null;
    if (clips.idle) {
      mixer = new THREE.AnimationMixer(scene);
      mixer.clipAction(clips.idle).play();
      mixer.update(0);
    }
    const box = measure(holder);
    const size = box.getSize(new THREE.Vector3());
    const s = src.unitScale || (src.fitSize ? src.fitSize / Math.max(size.x, size.y, size.z) : src.height / size.y);
    scene.scale.multiplyScalar(s);
    const center = box.getCenter(new THREE.Vector3()).multiplyScalar(s);
    scene.position.multiplyScalar(s);
    scene.position.x -= center.x;
    scene.position.z -= center.z;
    scene.position.y -= src.fitSize ? center.y : box.min.y * s;
    mixer?.stopAllAction();
    mixer?.uncacheRoot(scene);
    for (const [o, p, q, sc] of rest) {
      o.position.copy(p);
      o.quaternion.copy(q);
      o.scale.copy(sc);
    }
  }
  if (!src.rawOrigin && !src.fitSize) cullBody(holder, src.height || 1.8);
  const gait = { ...DEFAULT_GAIT, ...(src.rocketbox ? rbSpeed[src.rocketbox] : {}), ...(src.gait || {}) };
  templates.set(key, { root: holder, clips, src, gait, gltfClips: gltf.animations });
}

/** Carrega todos os modelos (paralelo). onProgress(0..1). */
export function loadModels(onProgress = () => {}) {
  if (loadPromise) return loadPromise;
  const loader = makeLoader();
  const keys = Object.keys(SOURCES);
  const progress = Object.fromEntries(keys.map((k) => [k, 0]));
  const report = () => onProgress(keys.reduce((s, k) => s + progress[k], 0) / keys.length);
  // texturas .tga referenciadas pelos FBX do Rocketbox → WebP convertidos na mesma pasta
  const manager = new THREE.LoadingManager();
  // (o especular não é usado pelo MeshStandard: vira 1 pixel em vez de baixar)
  const PIXEL = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
  manager.setURLModifier((url) => {
    const m = /^(models\/rocketbox\/[^/]+\/).*?([^\\/]+)\.tga$/i.exec(url);
    if (!m) return url;
    return /_specular$/i.test(m[2]) ? PIXEL : `${m[1]}${m[2]}.webp`;
  });
  manager.addHandler(/\.tga$/i, new THREE.TextureLoader(manager));
  const fbx = new FBXLoader(manager);
  const clipsReady = Promise.all(['m', 'f'].map((g) => loadRocketboxClips(g).catch((e) => console.warn(`[models] animações Rocketbox (${g}) indisponíveis`, e))));
  loadPromise = Promise.all(
    keys.map(
      (key) =>
        new Promise((resolve) => {
          const l = SOURCES[key].fbx ? fbx : loader;
          l.load(
            SOURCES[key].url,
            async (res) => {
              const gltf = SOURCES[key].fbx ? { scene: res, animations: res.animations } : res;
              // o FBX traz uma AmbientLight dentro de cada pessoa: um nível cheio de gente ficava mais claro
              const lamps = [];
              gltf.scene.traverse((o) => o.isLight && lamps.push(o));
              lamps.forEach((o) => o.removeFromParent());
              if (SOURCES[key].rocketbox) await clipsReady;
              try {
                prepare(key, gltf);
              } catch (e) {
                console.warn(`[models] falha ao preparar ${key}:`, e);
              }
              progress[key] = 1;
              markReady(key);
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
              markReady(key);
              report();
              resolve();
            }
          );
        })
    )
  ).then(() => {
    for (const k of keys) {
      if (!templates.has(k)) continue;
      if (SOURCES[k].clipsFrom) retarget(k);
      if (SOURCES[k].gesturesFrom) retarget(k, SOURCES[k].gesturesFrom, SOURCES[k].gestures || GESTURE_CLIPS);
    }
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
    this.kept = new Map(); // ossos ajustados neste quadro (keep)
    this.keptPos = new Map(); // idem, posição (keepPos)
    this.low = 0; // quanto está abaixado por crouchPose (0..1)
    this.lowWant = 0;
    this.bones = new Map();
    this.root.traverse((o) => {
      if (o.isBone) this.bones.set(shortBone(o.name), o);
    });
    this.gaitSpeed = t.gait;
    this.gestureClips = t.gestureClips || null;
    this.rocketbox = t.src.rocketbox || null;
    if (this.actions.idle) {
      this.play('idle', { fade: 0 });
      this.mixer.update(Math.random() * 2);
      this.feet = measureFeet(this); // altura dos pés em pé (pose.js: plantFeet)
    }
  }

  /** Osso pelo nome "curto" (ex.: 'Head', 'Spine2', 'LeftUpLeg'). */
  bone(name) {
    return this.bones.get(name) || null;
  }

  has(name) {
    return !!this.actions[name];
  }

  /** Velocidade (m/s) natural do clipe de andar/correr — para casar o passo com o deslocamento. */
  gait(name) {
    return this.gaitSpeed?.[name] || DEFAULT_GAIT[name] || 1.35;
  }

  /** Nome do clipe que será tocado para `name` (com as trocas de FALLBACK). */
  resolve(name) {
    for (let i = 0; i < 4 && name; i++) {
      if (this.actions[name]) return name;
      name = FALLBACK[name];
    }
    return 'idle';
  }

  /**
   * Troca para a animação `name` com crossfade. Quem não tem 'crouch'/'crouchWalk'
   * gravado fica parado/anda com o corpo abaixado por crouchPose (game/pose.js).
   */
  play(name, { fade = 0.25, timeScale = 1, once = false } = {}) {
    this.lowWant = (name === 'crouch' || name === 'crouchWalk') && !this.actions[name] ? 1 : 0;
    name = this.resolve(name);
    const a = this.actions[name];
    if (!a) return;
    a.timeScale = timeScale;
    if (this.current === a) return;
    a.reset();
    if (this.rocketbox || this.gestureClips?.has(name)) a.time = Math.min(CLIP_START[name] || 0, a.getClip().duration * 0.5);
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
    // desfaz os ajustes feitos por cima da animação (o mixer só regrava o que mudou)
    for (const [b, q] of this.kept) b.quaternion.copy(q);
    this.kept.clear();
    for (const [b, p] of this.keptPos) b.position.copy(p);
    this.keptPos.clear();
    this.mixer.update(dt);
    this.low = THREE.MathUtils.damp(this.low, this.lowWant, 9, dt);
    if (this.low > 0.01) crouchPose(this, this.low);
  }

  /** Chame antes de girar um osso por cima da animação: a pose volta no próximo update(). */
  keep(bone) {
    if (bone && !this.kept.has(bone)) this.kept.set(bone, bone.quaternion.clone());
    return bone;
  }

  /** O mesmo para um osso que vai mudar de lugar (o quadril ao agachar). */
  keepPos(bone) {
    if (bone && !this.keptPos.has(bone)) this.keptPos.set(bone, bone.position.clone());
    return bone;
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
    // cada corpo tem uma textura com a posição dos ossos: sem isto ela fica na placa de vídeo
    this.root.traverse((o) => o.isSkinnedMesh && o.skeleton.dispose());
  }
}

export function createRig(key, opts) {
  return templates.has(key) ? new Rig(key, opts) : null;
}
