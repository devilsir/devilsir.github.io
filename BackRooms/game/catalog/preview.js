import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Stalker } from '../../engine/entity/stalker.js';
import { cellCenter } from '../../engine/maze.js';
import { mulberry32 } from '../../engine/textures/util.js';
import { buildJerryModel, PERCH_BIRD_Y } from '../jerry/model.js';
import { createRig } from '../models.js';
import { buildModel } from '../npc/model.js';
import { createPickupModel } from '../items.js';
import { WEAPON_ORDER } from '../gear/items.js';
import { flameMesh } from '../gear/models.js';
import { camcorder } from '../cutscene/cast.js';
import { buildLevel } from '../level/build.js';
import { freshFlags } from '../flags.js';
import { leafModel } from '../level/doors.js';
import { MODELS, makePut } from '../furniture/models.js';
import { PropBatch, createPropMaterials, createVoidMaterial, doorModel, drainModel, hatchModel, elevatorModel } from '../props/index.js';
import { faceTexture } from '../smiler.js';
import { coverFace } from '../facelings.js';
import { windowGlass } from '../windows.js';
import { bodyLayer } from '../npc/body-layer.js';
import { ANIMATION_NAMES } from './data.js';

const idle = ['idle', 'Em repouso'];
const progress = (t) => (1 - Math.cos(t * 2.1)) / 2;
const mount = { x: 0, z: 0, nx: 0, nz: 1 };
const quiet = { ready: false, loopEmitter: () => null, createEmitter: () => null };
// enquadramento dos corpos esculpidos (game/creatures/): [altura do alvo, distância]
const CREATURE_VIEW = { hound: [0.65, 3.3], clump: [0.8, 4], crawler: [0.5, 3], moth: [1.7, 3.8], scarecrow: [1.1, 3.9], toon: [0.75, 2.8], leviathan: [-0.6, 12], skin: [1, 3.6] };

function modelResource(group, { materials = false } = {}) {
  const geometries = new Set();
  const owned = new Set();
  group.traverse((o) => {
    if (o.isInstancedMesh) o.dispose();
    if (o.geometry && !o.geometry.userData.keep) geometries.add(o.geometry);
    if (materials && o.userData.ownMat) owned.add(o.material);
  });
  geometries.forEach((g) => g.dispose());
  owned.forEach((m) => m.dispose());
}

function ownedModel(group) {
  group.traverse((o) => { if (o.isMesh) o.userData.ownMat = true; });
  return () => modelResource(group, { materials: true });
}

function previewEntity(entry, stage) {
  if (entry.id === 'jerry') {
    const j = buildJerryModel();
    const glbAnims = [
      ['idle', 'No poleiro'],
      ['squawk', 'Grasnar e bater asas'],
      ['flight', 'Voo'],
      ['glide', 'Planando'],
      ['land', 'Decolagem e pouso'],
      ['talk', 'Fala'],
      ['mouth', 'Interior da boca e língua'],
      ['eat', 'Comendo sementes (garra)'],
      ['grab', 'Tentando segurar (garra)'],
      ['strike', 'Ataque (bicada)'],
      ['swoop', 'Ataque rasante (voo)'],
      ['mindControl', 'Controle mental (roxo)'],
      ['walk', 'Andando no chão'],
      ['groundIdle', 'Idle no chão'],
    ];
    const fallbackAnims = [['idle', 'No poleiro'], ['flight', 'Voo'], ['land', 'Decolagem e pouso'], ['talk', 'Fala'], ['mouth', 'Interior da boca'], ['strike', 'Bicada']];
    return {
      group: j.group, target: new THREE.Vector3(0, .69, -.06),
      animations: j.isGlb ? glbAnims : fallbackAnims,
      frame(dt, t, mode) {
        const stage = t % 5;
        const cycle = mode === 'land';
        const isGround = mode === 'walk' || mode === 'groundIdle';
        const isAir = mode === 'flight' || mode === 'glide' || mode === 'swoop';
        const fly = isAir || (cycle && stage > .7 && stage < 3.7);
        j.perch.visible = !isAir && !isGround;
        if (isGround) {
          j.bird.position.y = 0;
        } else {
          j.bird.position.y = PERCH_BIRD_Y + (cycle ? .27 * THREE.MathUtils.smoothstep(stage, .73, 1.55) * (1 - THREE.MathUtils.smoothstep(stage, 3.05, 3.86)) : 0);
        }
        j.animate(dt, {
          t,
          mode: j.isGlb ? mode : undefined,
          fly: Number(fly),
          land: Number(cycle && stage > 3 && stage < 3.8),
          talk: mode === 'talk',
          gape: mode === 'mouth' ? .72 : 0,
          strike: mode === 'strike' ? Math.max(0, Math.sin((t % 1.25) / .34 * Math.PI)) * Number(t % 1.25 < .34) : 0,
          look: mode === 'idle' ? Math.sin(t * .83) * .36 : 0,
        });
      },
      frameView(mode) {
        if (mode === 'mouth') return { target: new THREE.Vector3(0, .945, .135), distance: .42, angle: .92, rise: .08 };
        if (mode === 'talk') return { target: new THREE.Vector3(0, .925, .105), distance: .54, angle: .72, rise: .10 };
        if (mode === 'eat' || mode === 'grab') return { target: new THREE.Vector3(0, .82, .06), distance: .76, angle: .68, rise: .14 };
        if (mode === 'mindControl') return { target: new THREE.Vector3(0, .84, .03), distance: 1.26, angle: .50, rise: .14 };
        if (mode === 'swoop') return { target: new THREE.Vector3(0, .90, .06), distance: 1.75, angle: .62, rise: .22 };
        if (mode === 'flight' || mode === 'glide' || mode === 'land') return { target: new THREE.Vector3(0, .83, -.04), distance: 1.48, angle: .58, rise: .28 };
        if (mode === 'walk' || mode === 'groundIdle') return { target: new THREE.Vector3(0, .24, -.04), distance: 1.05, angle: .76, rise: .22 };
        return { target: new THREE.Vector3(0, .78, -.03), distance: 1.06, angle: .72, rise: .14 };
      },
      dispose: j.dispose,
    };
  }
  if (entry.id === 'smiler') {
    const map = faceTexture();
    const mat = new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, fog: false });
    const group = new THREE.Group();
    const face = new THREE.Sprite(mat);
    face.scale.setScalar(0.62);
    face.position.y = 1.72;
    group.add(face);
    return {
      group, animations: [idle],
      frame(dt, t) {
        face.position.y = 1.72 + Math.sin(t * 1.7) * 0.03;
        mat.opacity = 0.85 + Math.random() * 0.15;
      },
      dispose: () => (map.dispose(), mat.dispose()),
    };
  }
  if (entry.id === 'faceling') {
    const rig = createRig('rb:Male_Adult_03');
    if (!rig) return null;
    coverFace(rig);
    const agent = { pos: new THREE.Vector3(), yaw: 0, t: 0 };
    return {
      group: rig.root, animations: [idle, ['walk', 'Andar']],
      frame(dt, t, mode) {
        rig.play(mode === 'walk' ? 'walk' : 'idle', { fade: .3 });
        rig.update(dt);
        bodyLayer(agent, rig, dt, { moving: mode === 'walk' });
      },
      dispose: () => rig.dispose(),
    };
  }
  if (entry.id === 'window') {
    const glass = windowGlass(2.4);
    const frame = new THREE.MeshStandardMaterial({ color: 0xd9dad4, roughness: .8 });
    const group = new THREE.Group();
    const add = (g, m, x, y, z = 0) => {
      const o = new THREE.Mesh(g, m);
      o.position.set(x, y + 1.3, z);
      group.add(o);
    };
    add(new THREE.PlaneGeometry(1.1, 1.6), glass, 0, 0);
    for (const y of [-.8, .8]) add(new THREE.BoxGeometry(1.26, .09, .12), frame, 0, y, .02);
    for (const x of [-.55, 0, .55]) add(new THREE.BoxGeometry(x ? .09 : .04, 1.6, x ? .1 : .04), frame, x, 0, .02);
    return {
      group, animations: [idle, ['turn', 'Percebeu você']],
      frame(dt, t, mode) {
        const u = glass.uniforms;
        const k = mode === 'turn' ? progress(t) : 0;
        u.uTime.value = t;
        u.uTurn.value = k;
        u.uNear.value = k;
      },
      dispose: ownedModel(group),
    };
  }
  const e = new Stalker(stage.scene, stage.game.sprite, quiet, entry.opts);
  e.heading = 0;
  e.walkPhase = 0;
  e.lungeT = 0;
  const animations = [idle, ['walk', 'Patrulha'], ['run', 'Perseguição'], ['attack', 'Bote']];
  if (e.o.freezeWhenSeen) animations.push(['observed', 'Congelar sob observação']);
  // traços de cada um (engine/entity/traits.js)
  if (e.o.eyeContact) animations.push(['cower', 'Encarado: recua']);
  if (e.o.ceiling) animations.push(['ceil', 'No teto']);
  if (e.o.disguise) animations.push(['shed', 'Sem o disfarce']);
  if (e.o.sleeper) animations.push(['asleep', 'Dormindo']);
  if (e.o.nightOnly) animations.push(['night', 'À noite']);
  // as patas pisam de verdade: o corpo anda e o palco recua junto
  const stage3 = new THREE.Group();
  stage3.add(e.group);
  const view = CREATURE_VIEW[e.o.creature];
  return {
    group: stage3, animations,
    frameView: view && ((mode) => ({ target: new THREE.Vector3(0, mode === 'ceil' ? 2.4 : view[0], 0), distance: view[1], angle: .7, rise: mode === 'ceil' ? -.1 : .2 })),
    frame(dt, t, mode) {
      e.curSpeed = mode === 'walk' ? e.o.speed.patrol : mode === 'run' || mode === 'attack' ? e.o.speed.chase : 0;
      e.walkPhase += e.curSpeed * dt * 2.2;
      e.state = ['run', 'attack'].includes(mode) ? 'chase' : 'patrol';
      e.observed = mode === 'observed';
      e.uTime.value = t;
      e.cower = mode === 'cower' ? 1 : 0;
      e.ceil = mode === 'ceil' ? 1 : 0;
      e.shed = mode === 'shed' || mode === 'attack' ? 1 : 0;
      e.asleep = mode === 'asleep';
      e.night = e.o.nightOnly && ['night', 'run', 'attack'].includes(mode) ? 1 : 0;
      if (e.o.aquatic) e.depth = mode === 'attack' ? 0 : .5;
      if (mode === 'attack' && e.rig?.has('kill')) {
        e.rig.play('kill', { fade: .13 });
        e.rig.update(dt);
      } else {
        e.lungeT = mode === 'attack' ? .29 * Math.max(0, Math.sin(t * 4.2)) : 0;
        if (e.creature) e.pos.z += e.curSpeed * dt;
        e._animate(dt, 8);
        stage3.position.z = -e.pos.z;
      }
    },
    dispose: () => e.dispose(),
  };
}

function previewCharacter(entry) {
  const person = entry.faction ? buildModel(entry.faction === 'meg' ? 'guard' : entry.faction === 'bntg' ? 'trader' : 'survivor', mulberry32(540), false, entry.faction) : null;
  const rig = person?.rig || (entry.model ? createRig(entry.model) : null);
  const group = person?.group || rig?.root;
  if (!group) return null;
  const animations = rig ? Object.keys(rig.actions).map((name) => [name, ANIMATION_NAMES[name] || name]) : [idle, ['walk', 'Andar']];
  return {
    group, animations,
    frame(dt, t, mode) {
      if (rig) {
        rig.play(mode, { fade: .18 });
        rig.update(dt);
      } else {
        const swing = mode === 'walk' ? Math.sin(t * 7.5) * .47 : 0;
        person.legL.rotation.x = swing;
        person.legR.rotation.x = -swing;
        person.armL.rotation.x = -swing * .6;
        person.armR.rotation.x = swing * .6;
      }
    },
    dispose() {
      rig?.dispose();
      if (!rig) modelResource(group);
      person?.mats?.forEach((m) => m.dispose());
    },
  };
}

function previewDoor(entry) {
  const props = createPropMaterials();
  const voidMat = createVoidMaterial();
  const resources = [];
  let model;
  if (entry.style) {
    model = leafModel(entry.style, props, resources, .23);
    model.update = (p) => { model.hinge.rotation.y = -p * 1.35; };
  } else if (entry.id === 'elevator') model = elevatorModel(mount, voidMat, props, resources);
  else if (entry.id === 'drain') model = drainModel(0, 0, voidMat, props);
  else if (['manhole', 'trapdoor'].includes(entry.id)) model = hatchModel(0, 0, voidMat, props, entry.id);
  else model = doorModel(entry.id === 'exit' ? 'office' : 'metal', entry.num || 'EXIT', mount, voidMat, props, resources);
  return {
    group: model.group,
    animations: entry.id === 'drain' ? [] : [idle, ['open', 'Abrir e fechar']],
    frame(dt, t, mode) { model.update(mode === 'open' ? progress(t) : 0); },
    frameView: ['manhole', 'trapdoor'].includes(entry.id)
      ? () => ({ target: new THREE.Vector3(0, .36, 0), distance: 2.18, angle: .59, rise: .38 })
      : null,
    dispose() {
      // Geometrias do portal em resources já estão separadas das primitivas compartilhadas.
      resources.forEach((resource) => resource.dispose());
      model.group.traverse((o) => { if (o.isInstancedMesh) o.dispose(); });
      if (['manhole', 'trapdoor', 'drain'].includes(entry.id)) {
        model.group.traverse((o) => {
          if (!o.isMesh || o.geometry.userData.keep || o.geometry.type === 'BoxGeometry' || o.geometry.type === 'PlaneGeometry') return;
          o.geometry.dispose();
          if (o.material.isMeshBasicMaterial && o.material !== voidMat) o.material.dispose();
        });
      }
      props._dispose();
      voidMat.dispose();
    },
  };
}

function previewConstruction(entry, game) {
  const p = game.build._model(entry.id, 3);
  let demonstration = '';
  if (p.leaves || p.slide) demonstration = 'Abrir e fechar';
  else if (p.head) demonstration = 'Rastrear alvo';
  else if (p.arm || p.dial) demonstration = 'Girar manivela / pedalar';
  else if (p.cans) demonstration = 'Alarme';
  else if (p.embers || p.mouth || p.engine || p.lens || p.orb) demonstration = 'Ativar';
  const animations = demonstration ? [idle, ['use', demonstration]] : [];
  return {
    group: p.group, animations,
    frame(dt, t, mode) {
      const k = mode === 'use' ? progress(t) : 0;
      if (p.leaves) p.leaves.forEach(({ pivot, s }) => { pivot.rotation.y = s * k * 1.45; });
      if (p.slide) p.slide.position.y = k * 2.26;
      if (p.head) p.head.rotation.y = mode === 'use' ? Math.sin(t * 1.85) * .68 : 0;
      if (p.arm) p.arm.rotation.x = mode === 'use' ? t * 4.4 : 0;
      if (p.dial) p.dial.rotation.z = mode === 'use' ? t * 4.4 : 0;
      if (p.cans) p.cans.forEach((can, i) => { can.rotation.z = mode === 'use' ? Math.sin(t * 21 + i * .65) * .17 : 0; });
      if (p.embers) p.embers.visible = mode === 'use';
      if (p.mouth?.material?.emissive) p.mouth.material.emissiveIntensity = k * 1.1;
      if (p.engine) p.engine.position.x = mode === 'use' ? Math.sin(t * 36) * .013 : 0;
      if (p.lens?.material?.emissive) p.lens.material.emissiveIntensity = k * 1.4;
      if (p.orb) p.orb.scale.setScalar(1 + k * .28);
    },
    dispose: () => modelResource(p.group, { materials: true }),
  };
}

function previewItem(entry) {
  if (entry.id === 'camcorder') {
    const group = camcorder();
    const rec = group.children.find((o) => o.material?.isMeshBasicMaterial);
    return { group, animations: [idle, ['rec', 'Gravando']],
      frame(dt, t, mode) { if (rec) rec.visible = mode === 'rec' && t % 1 < .63; },
      dispose: ownedModel(group) };
  }
  const group = createPickupModel(entry.id);
  const weapon = WEAPON_ORDER.includes(entry.id);
  const fire = ['flare', 'lighter', 'matches', 'molotov'].includes(entry.id);
  if (!fire && !weapon) return { group, animations: [] };
  let flame;
  if (fire) {
    flame = flameMesh(entry.id === 'flare');
    const box = new THREE.Box3().setFromObject(group);
    const center = box.getCenter(new THREE.Vector3());
    flame.position.set(center.x, box.max.y + .035, center.z);
    flame.scale.set(.065, .11, .065);
    group.add(flame);
  }
  const rest = group.rotation.clone();
  return {
    group,
    animations: [idle, ['demo', fire ? 'Demonstração de chama' : entry.id === 'pistol' ? 'Demonstração de recuo' : 'Demonstração de golpe']],
    frame(dt, t, mode) {
      const k = mode === 'demo' ? Math.max(0, Math.sin(t * 5.5)) : 0;
      if (weapon) {
        group.rotation.x = rest.x - k * (entry.id === 'pistol' ? .35 : .54);
        group.rotation.z = rest.z + (entry.id === 'pistol' ? 0 : k * .65);
      }
      if (flame) {
        flame.visible = mode === 'demo';
        flame.scale.y = .09 + .034 * Math.abs(Math.sin(t * 9));
        flame.rotation.y = t * 2;
      }
    },
  };
}

function previewFurniture(entry) {
  const batch = new PropBatch();
  const group = new THREE.Group();
  MODELS[entry.id](makePut(batch, new THREE.Matrix4()));
  batch.build(group);
  return { group, animations: [], dispose: () => modelResource(group) };
}

const FURNITURE_ROOMS = {
  normal: 'Mobília comum', living: 'Sala de estar', office: 'Escritório', crammed: 'Mobília amontoada',
  giant: 'Mobília gigante', showroom: 'Salão de exposição', intersect: 'Móveis sobrepostos', camp: 'Acampamento',
};

function previewRoom(entry, stage, seed) {
  const g = stage.game;
  const quality = { key: 'low', texSize: 128, anisotropy: 2 };
  const isolated = { scene: stage.scene, audio: quiet, camera: stage.camera, renderer: stage.renderer,
    sprite: g.sprite, panelTexture: g.panelTexture, flags: freshFlags(), hubDoors: g.hubDoors, poolLights: [],
    hemi: stage.studio[0], quality };
  const level = buildLevel(isolated, entry.biome, { seed, variant: entry.variant, quality, preview: true });
  const { maze, spawn } = level;
  const views = [{ label: 'Entrada', eye: [spawn.x, spawn.z], aim: [spawn.x - Math.sin(spawn.yaw) * 3, spawn.z - Math.cos(spawn.yaw) * 3] }];
  for (const room of maze.rooms || []) {
    if (views.length >= 18) break;
    const cx = (room.x0 + room.w / 2) * maze.cell;
    const cz = (room.y0 + room.h / 2) * maze.cell;
    const furnishing = level.furnitureRooms?.find((f) => Math.hypot(f.x - cx, f.z - cz) < .2);
    let best = null;
    for (const x of [room.x0, room.x0 + room.w - 1]) {
      for (const z of [room.y0, room.y0 + room.h - 1]) {
        const point = cellCenter(maze, x, z);
        if (level.collision.overlaps(point.x, point.z, .31)) continue;
        const blocked = level.collision.segmentBlocked(point.x, point.z, cx, cz);
        if (!best || (!blocked && best.blocked)) best = { eye: [point.x, point.z], aim: [cx, cz], blocked };
      }
    }
    if (!best || Math.hypot(best.eye[0] - cx, best.eye[1] - cz) < .4) continue;
    const n = views.length;
    views.push({ ...best, label: room.pillarHall ? `Salão ${n} · pilares` : `Sala ${n}${furnishing ? ' · ' + (FURNITURE_ROOMS[furnishing.mode] || 'mobiliada') : ''}` });
  }
  if (views.length < 3) {
    for (const portal of level.portals) {
      if (views.length >= 5 || !portal.mount) continue;
      const { x, z, nx, nz } = portal.mount;
      const eye = [x + nx * 2.05, z + nz * 2.05];
      if (level.collision.overlaps(...eye, .26)) continue;
      views.push({ label: portal.label || `Passagem ${views.length}`, eye, aim: [x, z] });
    }
  }
  return {
    group: level.group, animations: level.previewAnimation ? [idle, ['ambient', level.previewAnimation.name]] : [],
    backdrop: level.biome.fog.color,
    views,
    floorAt: (x, z) => level.floorAt(x, z),
    frame(dt, t, mode) {
      level.uTime.value = t;
      if (mode === 'ambient') level.previewAnimation.update(dt);
    },
    dispose: () => level.dispose(isolated),
  };
}

export class CatalogPreview {
  constructor(element, game) {
    this.game = game;
    this.element = element;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x151e27);
    this.camera = new THREE.PerspectiveCamera(35, 1, .015, 180);
    const hemi = new THREE.HemisphereLight(0xe7f1ff, 0x777068, 2.1);
    const key = new THREE.DirectionalLight(0xffedd2, 3.6);
    const rim = new THREE.DirectionalLight(0x9fc7ee, 2.2);
    key.position.set(4, 6, 5);
    rim.position.set(-3, 2, -6);
    this.scene.add(hemi, key, rim);
    this.studio = [hemi, key, rim];
    this.roomLight = new THREE.PointLight(0xeaf1ff, 13, 19, 1.6);
    this.roomLight.visible = false;
    this.scene.add(this.roomLight);
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'low-power' });
    this.renderer.setPixelRatio(Math.min(1.5, devicePixelRatio));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;
    this.renderer.domElement.setAttribute('aria-label', 'Prévia 3D interativa');
    element.append(this.renderer.domElement);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.enablePan = false;
    this.controls.addEventListener('change', () => { this.dirty = true; });
    this.resize = new ResizeObserver(() => this.measure());
    this.resize.observe(element);
    this.box = new THREE.Box3();
    this.span = new THREE.Vector3();
    this.center = new THREE.Vector3();
    this.time = 0;
    this.paused = false;
    this.handle = 0;
    this.frame = this.frame.bind(this);
  }

  measure() {
    const { clientWidth: w, clientHeight: h } = this.element;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.dirty = true;
  }

  show(entry, seed) {
    this.clear();
    this.measure();
    const maker = {
      entity: () => previewEntity(entry, this), room: () => previewRoom(entry, this, seed),
      door: () => previewDoor(entry), build: () => previewConstruction(entry, this.game),
      character: () => previewCharacter(entry), item: () => previewItem(entry),
      furniture: () => previewFurniture(entry),
    };
    const model = maker[entry.type]();
    if (!model) return null;
    this.model = model;
    this.scene.add(model.group);
    this.scene.background.set(model.backdrop ?? 0x151e27).multiplyScalar(model.views ? .67 : 1);
    this.roomLight.visible = !!model.views;
    const levels = model.views ? [1.02, .86, .35] : [2.1, 3.6, 2.2];
    this.studio.forEach((light, i) => { light.intensity = levels[i]; });
    this.mode = model.animations[0]?.[0];
    this.time = 0;
    this.resetCamera();
    if (!this.handle) this.handle = requestAnimationFrame(this.frame);
    return model;
  }

  setAnimation(mode) {
    this.mode = mode;
    this.time = 0;
    this.setPaused(false);
    if (this.model?.frameView) this.resetCamera();
  }

  setPaused(paused) {
    this.paused = paused;
    this.dirty = true;
  }

  selectView(index) {
    const m = this.model;
    const view = m?.views?.[index];
    if (!view) return;
    this.view = index;
    const [x, z] = view.eye;
    const [tx, tz] = view.aim;
    const y = m.floorAt(x, z) + 1.58;
    this.camera.position.set(x, y, z);
    const d = Math.hypot(tx - x, tz - z) || 1;
    this.controls.target.set(x + (tx - x) / d * .14, y - .008, z + (tz - z) / d * .14);
    this.controls.minDistance = .08;
    this.controls.maxDistance = .25;
    this.controls.rotateSpeed = .46;
    this.camera.fov = 67;
    this.camera.updateProjectionMatrix();
    this.controls.update();
    this.dirty = true;
  }

  resetCamera() {
    const m = this.model;
    if (!m) return;
    if (m.views) return this.selectView(this.view || 0);
    this.camera.fov = 36;
    this.camera.updateProjectionMatrix();
    this.box.setFromObject(m.group);
    const size = this.box.getSize(this.span);
    const max = Math.max(size.x, size.y, size.z, .1);
    const framing = m.frameView?.(this.mode);
    const target = framing?.target || m.target || this.box.getCenter(this.center);
    const distance = framing?.distance ?? max * 2.07;
    this.controls.target.copy(target);
    this.controls.rotateSpeed = .65;
    this.controls.minDistance = max * .19;
    this.controls.maxDistance = max * 5;
    const angle = framing?.angle ?? .64;
    this.camera.position.set(Math.sin(angle) * distance, distance * (framing?.rise ?? .23), Math.cos(angle) * distance).add(target);
    this.controls.update();
    this.dirty = true;
  }

  frame(now) {
    this.handle = requestAnimationFrame(this.frame);
    const dt = Math.min(.05, (now - (this.last || now)) / 1000);
    if (!this.model) return;
    this.controls.update();
    const moving = !this.paused && this.model.animations.length;
    if (!moving && !this.dirty) return;
    this.last = now;
    if (moving) this.time += dt;
    this.model.frame?.(moving ? dt : 0, this.time, this.mode);
    if (this.roomLight.visible) this.roomLight.position.copy(this.camera.position);
    this.renderer.render(this.scene, this.camera);
    this.dirty = false;
  }

  clear() {
    if (this.model) {
      this.scene.remove(this.model.group);
      this.model.dispose?.();
    }
    this.model = null;
    this.view = 0;
    this.last = 0;
  }

  close() {
    cancelAnimationFrame(this.handle);
    this.handle = 0;
    this.clear();
  }
}
