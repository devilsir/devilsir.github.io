import * as THREE from '../vendor/three.module.js';
import { GLTFLoader } from '../vendor/GLTFLoader.js';
import { PETS, ANIMATION_NAMES, ROBOT_COMPANIONS, ROBOT_COMPANIONS_ENABLED, OUTDOOR_WILDLIFE } from './config.js';
import { AnimationController } from './animations.js';
import { AccessoryTransformGizmo } from './accessory-gizmo.js';
import { environmentMethods } from './scene/environment.js';
import { navigationMethods } from './scene/navigation.js';
import { effectsMethods } from './scene/effects.js';
import { interactionsMethods } from './scene/interactions.js';
import { accessoriesMethods } from './scene/accessories.js';
import { sampleApolloCape } from './scene/apollo-cape.js';
import { mediaMethods } from './scene/media.js';
import { activitiesMethods } from './scene/activities.js';
import { buildingMethods } from './scene/building.js';
import { atmosphereMethods, addFurRim } from './scene/atmosphere.js';
import { bathMethods } from './scene/bath.js';
import { livelinessMethods, findRig } from './scene/liveliness.js';
import { configureLilithBlink } from './scene/lilith-blink.js';
import { configurePetBlink } from './scene/pet-blink.js';
import { buildPetSurface } from './scene/pet-surface.js';
import { physicalProfile, speciesForPet } from './simulation/species-behaviors.js';
import { clamp, lerp, randomBetween } from './utils.js';

function neutralizeHorizontalRootMotion(clip) {
  const cloned = clip.clone();
  cloned.tracks = cloned.tracks.map((sourceTrack) => {
    if (!sourceTrack.name.endsWith('.position') || !/(^|[/.|:])(root|armature|hips|pelvis)([/.|:]|$)/i.test(sourceTrack.name)) return sourceTrack;
    const track = sourceTrack.clone();
    if (track.values.length < 3 || track.values.length % 3 !== 0) return track;
    const baseX = track.values[0];
    const baseZ = track.values[2];
    for (let index = 0; index < track.values.length; index += 3) {
      track.values[index] = baseX;
      track.values[index + 2] = baseZ;
    }
    return track;
  });
  return cloned;
}

function stripExtremeScaleTracks(clip) {
  const cloned = clip.clone();
  cloned.tracks = cloned.tracks.filter((track) => {
    if (!track.name.endsWith('.scale')) return true;
    for (const value of track.values) {
      const magnitude = Math.abs(Number(value) || 0);
      if (magnitude > 10 || magnitude < 0.001) return false;
    }
    return true;
  });
  return cloned;
}

function normalizeActionName(name = '') {
  return String(name).trim().toLowerCase();
}

function resolveActionName(controller, candidates = [], fallback = null) {
  if (!controller) return fallback;
  const available = controller.list();
  const lookup = new Map(available.map(({ name }) => [normalizeActionName(name), name]));
  for (const candidate of candidates) {
    const key = normalizeActionName(candidate);
    if (lookup.has(key)) return lookup.get(key);
  }
  for (const { name } of available) {
    const lower = normalizeActionName(name);
    if (candidates.some((candidate) => lower.includes(normalizeActionName(candidate)))) return name;
  }
  return fallback || available[0]?.name || null;
}


function shortestAngleDelta(from, to) {
  return Math.atan2(Math.sin(to - from), Math.cos(to - from));
}

function dampAngle(from, to, turnRate, delta) {
  const alpha = 1 - Math.exp(-Math.max(0.01, turnRate) * Math.max(0, delta));
  return from + shortestAngleDelta(from, to) * alpha;
}

function configureCompanionMotion(record, motion = {}) {
  const controller = record?.controller;
  if (!controller) {
    record.idleClip = null;
    record.moveClip = null;
    return record;
  }
  record.idleClip = motion.idle === false
    ? null
    : resolveActionName(controller, motion.idle || ['idle', '1idle', 'stand', 'standing'], controller.list()[0]?.name || null);
  const numberedMoveClip = Number.isInteger(motion.moveIndex)
    ? record.clipNames?.[motion.zeroBased === true ? motion.moveIndex : motion.moveIndex - 1] || null
    : null;
  const resolvedMoveClip = numberedMoveClip && controller.has(numberedMoveClip)
    ? numberedMoveClip
    : resolveActionName(controller, motion.move || ['walk', 'walking', 'trot', 'run', 'playing', 'move', 'metarigaction'], null);
  record.moveClip = resolvedMoveClip && resolvedMoveClip !== record.idleClip ? resolvedMoveClip : record.idleClip;
  if (record.idleClip) controller.play(record.idleClip, { fade: 0.01, force: true, loop: true });
  return record;
}

export class CompanionScene extends EventTarget {
  constructor(canvas, settingsProvider, soundPlayer) {
    super();
    this.canvas = canvas;
    this.settingsProvider = settingsProvider;
    this.soundPlayer = soundPlayer;
    this.renderer = null;
    this.scene = null;
    this.camera = null;
    this.clock = new THREE.Clock();
    this.loader = new GLTFLoader();
    this.petStage = new THREE.Group();
    this.environment = new THREE.Group();
    this.pets = new Map();
    this.currentPetId = null;
    this.mode = 'title';
    this.running = false;
    this.frameId = null;
    this.target = null;
    this.pathWaypoints = [];
    this.finalTarget = null;
    this.pathRun = false;
    this.repathAttempts = 0;
    this.petLoadRequest = 0;
    this.movementOutcome = 'idle';
    this.lastFootstepAt = 0;
    this.velocity = new THREE.Vector3();
    this.baseCamera = { x: 0, y: 2.4, z: 6.2 };
    this.cameraTarget = new THREE.Vector3(0, 1.1, 0);
    this.cameraOrbitYaw = 0;
    this.cameraOrbitPitch = 0;
    this.pointer = new THREE.Vector2();
    this.raycaster = new THREE.Raycaster();
    this.occlusionRaycaster = new THREE.Raycaster();
    this.occludableObjects = [];
    this.occludedObjects = new Set();
    this.occlusionEnvironmentChildCount = -1;
    this.floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    this.pointerState = { down: false, x: 0, y: 0, startX: 0, startY: 0, totalDx: 0, totalDy: 0, dragged: false, multiTouch: false, cameraDrag: false, lastPetAt: 0, startedAt: 0, lastMoveAt: 0, lastHitPoint: null, onPet: false };
    this.activePointers = new Map();
    this.pinchDistance = null;
    this.cleanMode = false;
    this.cleanProgress = 0;
    this.cleanPhase = null;
    this.gazePointer = null;
    this.moveSpeed = 0;
    this.occlusionClock = 0;
    this.roomId = 'living';
    this.obstacles = [];
    this.dayPhase = 'day';
    this.sleepAnchor = new THREE.Vector3(-3.1, 0, -1.6);
    this.sleepSurfaceY = 0.52;
    this.wakeAnchor = new THREE.Vector3(-1.5, 0, -0.25);
    this.sleepYaw = -Math.PI / 2;
    this.feedAnchor = new THREE.Vector3(2.8, 0, -1.8);
    this.feedApproach = new THREE.Vector3(2.8, 0, -1.15);
    this.bowls = { food: null, water: null };
    this.foodDisplay = null;
    this.eatingState = null;
    this.petPortraitCache = new Map();
    this.paused = false;
    this.staticPetPreview = false;
    this.lastAutonomous = 0;
    this.autonomousTarget = null;
    this.autonomousEnabled = false;
    this.activeAutonomousAction = null;
    this.autonomyHoldUntil = 0;
    this.autonomyReturnPoint = null;
    this.autonomyProvider = null;
    this.onPetGesture = null;
    this.onCleanProgress = null;
    this.onMovement = null;
    this.resizeObserver = null;
    this.secondaryPetId = null;
    this.secondaryTarget = null;
    this.secondaryWaypoints = [];
    this.secondaryLastDecision = 0;
    this.secondaryAutonomyProvider = null;
    this.secondaryAction = null;
    this.secondaryHoldUntil = 0;
    this.secondaryReturnPoint = null;
    this.worldState = { weather: 'clear', season: 'spring' };
    this.decorationRecords = [];
    this.decorationGroup = null;
    this.accessoryGroup = null;
    this.accessoryVisualGroup = null;
    this.currentAccessoryId = null;
    this.currentAccessoryAnchorType = null;
    this.accessoryFitOverrides = null;
    this.accessoryBinding = null;
    this.accessoryLoadRequest = 0;
    this.accessoryWorldPosition = new THREE.Vector3();
    this.accessoryTargetPosition = new THREE.Vector3();
    this.accessoryAnchorOffset = new THREE.Vector3();
    this.accessoryBoneQuaternion = new THREE.Quaternion();
    this.accessoryHolderQuaternion = new THREE.Quaternion();
    this.accessoryTargetQuaternion = new THREE.Quaternion();
    this.accessoryGizmo = null;
    this.accessoryGizmoEnabled = false;
    this.accessoryGizmoDragging = false;
    this.bodyLanguageState = { id: 'relaxed', intensity: 0.5 };
    this.bodyLanguageClock = 0;
    this.scentGroup = null;
    this.dreamGroup = null;
    this.dreamTheme = null;
    this.eventGroup = null;
    this.emergentEventGroup = null;
    this.emergentVisualState = null;
    this.activityGroup = null;
    this.activityState = null;
    this.contextualFocus = null;
    this.contextualFollow = false;
    this.decorationPreview = null;
    this.travelLocation = null;
    this.roomUpgradeLevels = {};
    this.defaultFurnitureTransforms = {};
    this.defaultFurnitureStored = {};
    this.defaultFurnitureObjects = [];
    this.currentRoomDimensions = null;
    this.buildCameraPan = new THREE.Vector2(0, 0);
    this.buildViewportPointer = { x: 0, y: 0, inside: false, pointerType: 'mouse' };
    this.buildGizmo = null;
    this.buildGizmoEnabled = false;
    this.buildGizmoDragging = false;
    this.buildSelectedDecorationId = null;
    this.petControlsLocked = false;
    this.ambientPopulationGroup = new THREE.Group();
    this.wildlifeGroup = new THREE.Group();
    this.robotCompanionGroup = new THREE.Group();
    this.ambientPopulation = [];
    this.wildlifePopulation = [];
    this.robotCompanions = [];
    this.looseModelCache = new Map();
    this.worldPopulationToken = 0;
    this.lastLivingWorldKey = '';
  }

  async init() {
    const settings = this.settingsProvider();
    const lowPerf = Boolean(settings.lowPerformanceMode);
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: !lowPerf,
      alpha: true,
      powerPreference: lowPerf ? 'default' : 'high-performance'
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.shadowMap.enabled = !lowPerf;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xf4ead8);
    this.scene.fog = null;

    this.camera = new THREE.PerspectiveCamera(38, 1, 0.05, 40);
    this.camera.position.set(this.baseCamera.x, this.baseCamera.y, this.baseCamera.z);
    this.camera.lookAt(this.cameraTarget);

    this.scene.add(this.environment);
    this.scene.add(this.petStage);
    this.scene.add(this.ambientPopulationGroup);
    this.scene.add(this.wildlifeGroup);
    this.scene.add(this.robotCompanionGroup);
    this.createLights();
    this.createSelectionLamp();
    this.createSpriteFields();
    this.buildEnvironment('living');
    this.accessoryGizmo = new AccessoryTransformGizmo({
      scene: this.scene,
      camera: this.camera,
      domElement: this.canvas,
      onDraggingChange: (dragging) => { this.accessoryGizmoDragging = dragging; },
      onChange: (interaction) => {
        const fit = this.getAccessoryEditableFit();
        if (!fit) return;
        this.dispatchEvent(new CustomEvent('accessory-gizmo-change', { detail: { ...fit, ...interaction } }));
      }
    });
    this.buildGizmo = new AccessoryTransformGizmo({
      scene: this.scene,
      camera: this.camera,
      domElement: this.canvas,
      onDraggingChange: (dragging) => { this.buildGizmoDragging = dragging; },
      onChange: (interaction) => {
        const transform = this.getBuildSelectionTransform?.();
        if (!transform) return;
        this.dispatchEvent(new CustomEvent('build-gizmo-change', { detail: { ...transform, ...interaction } }));
      }
    });
    this.buildGizmo.setUniformScale(true);
    this.bindEvents();
    this.resize();
    // O primeiro quadro só sai depois de warmUp(): desenhar antes obrigaria a placa a
    // compilar os shaders em fila, com a página parada.
    this.holdFrames = true;
    this.running = true;
    this.animate();
  }

  // Compila em paralelo o que a cena atual precisa, sem segurar a página.
  async warmUp() {
    const turn = this.warmTurn = (this.warmTurn || 0) + 1;
    this.holdFrames = true;
    try {
      await this.renderer.compileAsync(this.scene, this.camera);
    } catch (error) {
      console.warn('[Pocket Companions] Shader warm-up skipped:', error);
    } finally {
      if (turn === this.warmTurn) {
        this.clock.getDelta();
        this.holdFrames = false;
      }
    }
  }

  loadModel(url, progressCallback = () => {}) {
    return new Promise((resolve, reject) => {
      this.loader.load(url, resolve, (event) => {
        if (event.lengthComputable && event.total > 0) progressCallback(event.loaded / event.total);
      }, (error) => {
        console.error(`[Pocket Companions] Could not load model: ${url}`, error);
        reject(new Error(`Could not load ${url.split('/').pop()}. Check that the file exists and is served by the host.`));
      });
    });
  }

  preparePet(id, gltf) {
    const model = gltf.scene;
    const motionProfile = gltf.asset?.extras?.pocketCompanions;
    const normalizedAnimations = gltf.animations.map((clip) => {
      const normalizedName = clip.name.split('|').pop().trim();
      const normalizedClip = neutralizeHorizontalRootMotion(clip);
      normalizedClip.name = normalizedName;
      return normalizedClip;
    });
    const missing = ANIMATION_NAMES.filter((name) => !normalizedAnimations.some((clip) => clip.name === name));
    if (missing.length) console.warn(`[Pocket Companions] ${id} is missing animations:`, missing);

    model.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        child.frustumCulled = child.isSkinnedMesh ? false : true;
        for (const material of [].concat(child.material || [])) {
          if (!material.name.endsWith('_Expression')) addFurRim(material);
        }
        // Keep black fur readable in the warm light of the room.
        if (id === 'lilith' && /Fur_Mat|veludo preto|Crânio e face|Pelagem/.test(child.material?.name)) {
          child.material.color.multiplyScalar(1.55);
        }
      }
    });

    const faceBlink = id === 'lilith' ? (configureLilithBlink(model) ? null : configurePetBlink(model, 'lilith-onix')) : configurePetBlink(model, id);

    const stage = new THREE.Group();
    const modelHolder = new THREE.Group();
    stage.add(modelHolder);
    modelHolder.add(model);

    const initialBox = new THREE.Box3().setFromObject(model);
    const initialSize = initialBox.getSize(new THREE.Vector3());
    const profile = physicalProfile(id);
    const targetHeight = profile.targetHeight;
    const scale = targetHeight / Math.max(0.001, initialSize.y);
    model.scale.setScalar(scale);
    model.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(model);
    const center = box.getCenter(new THREE.Vector3());
    if (!motionProfile) model.position.x -= center.x;
    model.position.z -= center.z;
    model.position.y -= box.min.y;
    model.updateMatrixWorld(true);
    const baseModelPosition = model.position.clone();
    const baseModelRotation = model.rotation.clone();

    modelHolder.rotation.y = 0;
    stage.position.set(0, 0, 0);

    // Use the same neutral orientation when dressing Apollo during any animation.
    let accessoryRestOrientation;
    const tailoring = {};
    const referenceIdle = id === 'apollo' && normalizedAnimations.find((clip) => clip.name === 'idle');
    if (referenceIdle) {
      const fitMixer = new THREE.AnimationMixer(model);
      fitMixer.clipAction(referenceIdle).play();
      fitMixer.update(.18);
      stage.updateMatrixWorld(true);
      const inverseHolder = modelHolder.getWorldQuaternion(new THREE.Quaternion()).invert();
      accessoryRestOrientation = Object.fromEntries(['head', 'neck', 'back'].flatMap((anchor) => {
        const bone = this.findAttachmentBone({ model }, anchor);
        return bone ? [[anchor, inverseHolder.clone().multiply(bone.getWorldQuaternion(new THREE.Quaternion()))]] : [];
      }));
      fitMixer.stopAllAction();
      stage.updateMatrixWorld(true);
      // O molde da capa e da bandana só é tirado quando alguém as veste.
      const measure = (kind) => {
        const poser = new THREE.AnimationMixer(model);
        poser.clipAction(referenceIdle).play();
        poser.update(0.18);
        stage.updateMatrixWorld(true);
        const surface = sampleApolloCape(model, modelHolder, kind);
        poser.stopAllAction();
        poser.uncacheRoot(model);
        stage.updateMatrixWorld(true);
        return surface;
      };
      for (const [name, kind] of [['capeSurface', 'cape'], ['bandanaSurface', 'bandana']]) {
        let surface;
        Object.defineProperty(tailoring, name, { enumerable: true, get: () => (surface === undefined ? surface = measure(kind) : surface) });
      }
    }
    if (motionProfile?.drapes) {
      let coat;
      model.traverse((mesh) => {
        if (mesh.isSkinnedMesh && mesh.material.map) coat = mesh;
      });
      if (coat) {
        const indices = coat.geometry.index;
        for (const kind of ['cape', 'bandana']) {
          const samples = motionProfile.drapes[kind];
          if (!samples) continue;
          tailoring[`${kind}Surface`] = samples.map(([triangle, b, c], i) => ({
            mesh: coat,
            ia: indices.getX(triangle * 3),
            ib: indices.getX(triangle * 3 + 1),
            ic: indices.getX(triangle * 3 + 2),
            weights: new THREE.Vector3(1 - b - c, b, c),
            flip: 1,
            u: (i % 15) / 7 - 1,
            v: Math.floor(i / 15) / 15
          }));
        }
      }
      accessoryRestOrientation = { head: new THREE.Quaternion(), neck: new THREE.Quaternion(), back: new THREE.Quaternion() };
    }
    const controller = new AnimationController(model, normalizedAnimations, (sound) => this.soundPlayer(sound));
    controller.play('idle', { fade: 0.01, force: true });

    const finalBox = new THREE.Box3().setFromObject(model);
    const finalSize = finalBox.getSize(new THREE.Vector3());
    const pet = {
      id,
      faceBlink,
      motionProfile,
      species: speciesForPet(id),
      stage,
      modelHolder,
      model,
      controller,
      size: finalSize,
      baseModelPosition,
      baseModelRotation,
      accessoryRestOrientation,
      floorOffset: 0,
      navigationRadius: profile.radius,
      physicalSize: profile.size,
      rig: findRig(model),
      surface: buildPetSurface(stage, model, finalSize.y),
      displayYaw: 0,
      loaded: true
    };
    Object.defineProperties(pet, Object.getOwnPropertyDescriptors(tailoring));
    this.createPetShadow(pet);
    return pet;
  }

  // Adianta o download de um pet vizinho no carrossel; o cache do navegador guarda.
  prefetchPet(id) {
    const url = PETS[id]?.model;
    if (!url || this.pets.has(id) || (this.prefetched ??= new Set()).has(id) || navigator.connection?.saveData) return;
    this.prefetched.add(id);
    fetch(url, { priority: 'low' }).then((response) => response.ok && response.arrayBuffer()).catch(() => this.prefetched.delete(id));
  }


  async loadLooseRecord(url, {
    targetHeight = 0.8,
    hueShift = 0,
    saturationBoost = 0,
    brightnessBoost = 0,
    stripScaleJumps = false,
    deferMotion = false
  } = {}) {
    const gltf = await this.loadModel(url);
    const model = gltf.scene;
    const animations = (gltf.animations || []).map((clip) => {
      let normalized = neutralizeHorizontalRootMotion(clip);
      if (stripScaleJumps) normalized = stripExtremeScaleTracks(normalized);
      normalized.name = clip.name.split('|').pop().trim();
      return normalized;
    });
    model.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        if (child.material?.color) {
          child.material = child.material.clone();
          const hsl = { h: 0, s: 0, l: 0 };
          child.material.color.getHSL(hsl);
          child.material.color.setHSL((hsl.h + hueShift + 1) % 1, clamp(hsl.s + saturationBoost, 0, 1), clamp(hsl.l + brightnessBoost, 0, 1));
        }
      }
    });
    const stage = new THREE.Group();
    const modelHolder = new THREE.Group();
    stage.add(modelHolder);
    modelHolder.add(model);
    const initialBox = new THREE.Box3().setFromObject(model);
    const initialSize = initialBox.getSize(new THREE.Vector3());
    const scale = targetHeight / Math.max(0.001, initialSize.y || 1);
    model.scale.setScalar(scale);
    model.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(model);
    const center = box.getCenter(new THREE.Vector3());
    model.position.x -= center.x;
    model.position.z -= center.z;
    model.position.y -= box.min.y;
    model.updateMatrixWorld(true);
    const controller = animations.length ? new AnimationController(model, animations, (sound) => this.soundPlayer(sound)) : null;
    const record = {
      stage,
      modelHolder,
      model,
      controller,
      clipNames: animations.map((clip) => clip.name),
      velocity: new THREE.Vector3(),
      target: null,
      baseY: 0,
      wanderSpeed: 0.5,
      radius: 0.34,
      kind: 'ambient',
      idleClip: null,
      moveClip: null
    };
    return deferMotion ? record : configureCompanionMotion(record);
  }

  async loadLooseRecordSafe(url, options = {}) {
    try {
      return await this.loadLooseRecord(url, options);
    } catch (error) {
      console.warn(`[Pocket Companions] Modelo ambiental não carregado: ${url}`, error);
      return null;
    }
  }

  setRobotCompanionsVisible() {
    if (this.robotCompanionGroup) this.robotCompanionGroup.visible = false;
  }

  clearOutdoorPopulation() {
    for (const collection of [this.ambientPopulation, this.wildlifePopulation, this.robotCompanions]) {
      for (const entry of collection || []) {
        entry.controller?.dispose?.();
        entry.stage?.removeFromParent?.();
        this.disposeObject(entry.stage);
      }
    }
    this.ambientPopulation = [];
    this.wildlifePopulation = [];
    this.robotCompanions = [];
    [this.ambientPopulationGroup, this.wildlifeGroup, this.robotCompanionGroup].forEach((group) => {
      while (group.children.length) group.remove(group.children[0]);
    });
  }

  async setLivingWorldState({ roomId = this.roomId, inventory = {}, petId = this.currentPetId } = {}) {
    const outdoors = ['garden', 'park'].includes(roomId);
    const key = JSON.stringify({ roomId, petId, robotsEnabled: Boolean(ROBOT_COMPANIONS_ENABLED) });
    if (key === this.lastLivingWorldKey) return;
    this.lastLivingWorldKey = key;
    const token = ++this.worldPopulationToken;
    this.clearOutdoorPopulation();
    if (this.robotCompanionGroup) this.robotCompanionGroup.visible = false;
    const bounds = this.getWalkBounds(0.9);
    const settings = this.settingsProvider();
    if (outdoors && !settings.lowPerformanceMode) {
      // Visitas no jardim e no parque: só os modelos leves, e com a cor que eles têm.
      const ambientIds = ['pandora', 'apollo', 'bolt', 'simba'].filter((id) => id !== petId && id !== this.secondaryPetId).slice(0, this.isMobile() ? 1 : 2);
    for (let i = 0; i < ambientIds.length; i += 1) {
      const id = ambientIds[i];
      const profile = physicalProfile(id);
      const record = await this.loadLooseRecordSafe(PETS[id].model, { targetHeight: profile.targetHeight });
      if (!record) continue;
      if (token !== this.worldPopulationToken) { record.controller?.dispose?.(); this.disposeObject(record.stage); return; }
      record.kind = 'ambient-pet';
      record.wanderSpeed = 0.42 + i * 0.04;
      record.radius = profile.radius;
      record.stage.position.copy(this.findSafeEntityPosition(new THREE.Vector3(randomBetween(bounds.minX, bounds.maxX), 0, randomBetween(bounds.minZ, bounds.maxZ)), profile.radius, record));
      this.ambientPopulation.push(record);
      this.ambientPopulationGroup.add(record.stage);
    }
    const rabbit = await this.loadLooseRecordSafe(OUTDOOR_WILDLIFE.rabbit.model, { targetHeight: 0.5 });
    if (rabbit && token !== this.worldPopulationToken) { rabbit.controller?.dispose?.(); this.disposeObject(rabbit.stage); return; }
    if (rabbit) {
      rabbit.kind = 'rabbit';
      rabbit.wanderSpeed = 0.58;
      rabbit.stage.position.set(bounds.minX + 1.4, 0, bounds.maxZ - 1.2);
      rabbit.target = new THREE.Vector3(bounds.maxX - 1.6, 0, bounds.minZ + 1.7);
      this.wildlifePopulation.push(rabbit);
      this.wildlifeGroup.add(rabbit.stage);
    }
    for (const keyId of ['butterfly', 'butterfly2']) {
      const def = OUTDOOR_WILDLIFE[keyId];
      const fly = await this.loadLooseRecordSafe(def.model, { targetHeight: def.targetHeight || 0.18 });
      if (!fly) continue;
      if (token !== this.worldPopulationToken) { fly.controller?.dispose?.(); this.disposeObject(fly.stage); return; }
      fly.kind = 'butterfly';
      fly.baseY = 1.05 + Math.random() * 0.55;
      fly.orbitRadius = 1.2 + Math.random() * 1.4;
      fly.orbitSpeed = 0.4 + Math.random() * 0.35;
      fly.phase = Math.random() * Math.PI * 2;
      fly.yawOffset = Number(def.yawOffset || 0);
      fly.center = new THREE.Vector3(randomBetween(bounds.minX + 1, bounds.maxX - 1), fly.baseY, randomBetween(bounds.minZ + 1, bounds.maxZ - 1));
      this.wildlifePopulation.push(fly);
      this.wildlifeGroup.add(fly.stage);
    }
    }
    const activeRobotId = ROBOT_COMPANIONS_ENABLED
      ? Object.keys(ROBOT_COMPANIONS).find((robotId) => inventory?.[robotId] > 0)
      : null;
    for (const robotId of (activeRobotId ? [activeRobotId] : [])) {
      const def = ROBOT_COMPANIONS[robotId];
      const robot = await this.loadLooseRecordSafe(def.model, {
        targetHeight: def.targetHeight || 0.82,
        stripScaleJumps: robotId === 'robot-cat',
        deferMotion: robotId === 'robot-cat'
      });
      if (!robot) continue;
      if (token !== this.worldPopulationToken) { robot.controller?.dispose?.(); this.disposeObject(robot.stage); return; }
      robot.kind = 'robot';
      robot.followOffset = new THREE.Vector3(robotId === 'robot-cat' ? -1.28 : 1.34, 0, robotId === 'robot-cat' ? 0.98 : 0.92);
      robot.wanderSpeed = robotId === 'robot-dog' ? 1.0 : 0.88;
      robot.lastMoveAt = 0;
      robot.forwardYawOffset = robotId === 'robot-dog' ? -Math.PI / 2 : 0;
      robot.turnRate = robotId === 'robot-dog' ? 7.5 : 8.5;
      robot.navigationRadius = robotId === 'robot-dog' ? 0.38 : 0.31;
      robot.radius = robot.navigationRadius;
      robot.pathWaypoints = [];
      robot.pathTarget = null;
      robot.lastPathAt = 0;
      configureCompanionMotion(robot, robotId === 'robot-dog'
        ? { idle: false, moveIndex: 13 }
        : { idle: false, move: ['metarigAction', 'walk', 'playing'] });
      robot.freezeOnStop = true;
      const petPosition = this.currentPet?.stage?.position?.clone?.() || new THREE.Vector3();
      const initialDesired = petPosition.add(robot.followOffset.clone());
      robot.stage.position.copy(this.findSafeEntityPosition?.(initialDesired, robot.navigationRadius, robot) || this.findSafePosition(initialDesired, robot.navigationRadius));
      this.robotCompanions.push(robot);
      this.robotCompanionGroup.add(robot.stage);
    }
  }

  updateAmbientOutdoorLife(delta, time) {
    if (!this.ambientPopulation.length && !this.wildlifePopulation.length && !this.robotCompanions.length) return;
    const bounds = this.getWalkBounds(0.9);
    const updateWalker = (entry, speedMultiplier = 1) => {
      if (!entry?.stage) return;
      entry.controller?.update?.(delta);
      if (entry.restUntil > time) return;
      if (!entry.target || entry.stage.position.distanceTo(entry.target) < 0.25) {
        const arrived = Boolean(entry.target);
        entry.target = null;
        for (let attempt = 0; attempt < 10 && !entry.target; attempt += 1) {
          const candidate = new THREE.Vector3(randomBetween(bounds.minX, bounds.maxX), 0, randomBetween(bounds.minZ, bounds.maxZ));
          if (this.hasClearPath(entry.stage.position, candidate, entry.radius || 0.3)) entry.target = candidate;
        }
        if (arrived || !entry.target) {
          entry.restUntil = time + randomBetween(1400, 5200);
          if (entry.controller && entry.idleClip) entry.controller.play(entry.idleClip, { force: true, fade: 0.25, loop: true });
        }
        return;
      }
      if (this.livingEntityCollisionAt(entry.stage.position.x, entry.stage.position.z, entry.radius || 0.3, entry, 0.05)) {
        entry.target = null;
        entry.stage.position.copy(this.findSafeEntityPosition(entry.stage.position, entry.radius || 0.3, entry));
        return;
      }
      const dir = entry.target.clone().sub(entry.stage.position);
      const dist = Math.hypot(dir.x, dir.z);
      if (dist > 0.001) {
        dir.normalize();
        const step = Math.min(dist, (entry.wanderSpeed || 0.45) * speedMultiplier * delta);
        entry.stage.position.x += dir.x * step;
        entry.stage.position.z += dir.z * step;
        entry.modelHolder.rotation.y = dampAngle(entry.modelHolder.rotation.y, Math.atan2(dir.x, dir.z), 6, delta);
        if (entry.controller && entry.moveClip && entry.controller.currentName !== entry.moveClip) entry.controller.play(entry.moveClip, { force: true, fade: 0.18, loop: true });
      } else if (entry.controller && entry.idleClip) {
        if (entry.controller.currentName !== entry.idleClip) entry.controller.play(entry.idleClip, { force: true, fade: 0.18, loop: true });
      }
    };
    this.ambientPopulation.forEach((entry) => updateWalker(entry, 1));
    this.wildlifePopulation.forEach((entry) => {
      entry.controller?.update?.(delta);
      if (entry.kind === 'butterfly') {
        entry.phase += delta * (entry.orbitSpeed || 0.5);
        entry.stage.position.set(entry.center.x + Math.cos(entry.phase) * entry.orbitRadius, entry.baseY + Math.sin(entry.phase * 2) * 0.16, entry.center.z + Math.sin(entry.phase) * entry.orbitRadius * 0.55);
        entry.modelHolder.rotation.y = (-entry.phase) + (entry.yawOffset || 0);
      } else updateWalker(entry, 1.15);
    });
    const current = this.currentPet;
    this.robotCompanions.forEach((entry, index) => {
      entry.controller?.update?.(delta);
      if (!current?.stage || entry.stage?.visible === false) return;
      const radius = Math.max(0.22, Number(entry.navigationRadius || entry.radius) || 0.3);
      const offset = entry.followOffset || new THREE.Vector3(index ? 1.34 : -1.28, 0, index ? 0.92 : 0.98);
      const desiredRaw = current.stage.position.clone().add(offset.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), current.modelHolder.rotation.y || 0));
      const desired = this.findSafeEntityPosition?.(desiredRaw, radius, entry) || this.findSafePosition(desiredRaw, radius);

      // Recover cleanly if an old save or room rebuild left the robot inside geometry or another pet.
      const currentlyInvalid = this.isBlocked(entry.stage.position.x, entry.stage.position.z, radius)
        || this.livingEntityCollisionAt?.(entry.stage.position.x, entry.stage.position.z, radius, entry, 0.03);
      if (currentlyInvalid) {
        entry.stage.position.copy(desired);
        entry.pathWaypoints = [];
        entry.pathTarget = desired.clone();
      }

      const targetChanged = !entry.pathTarget || entry.pathTarget.distanceToSquared(desired) > 0.09;
      if (targetChanged || !entry.pathWaypoints?.length) {
        entry.lastPathAt = time;
        entry.pathTarget = desired.clone();
        const route = this.findPath(entry.stage.position.clone(), desired, radius);
        entry.pathWaypoints = route.length ? route.map((point) => point.clone()) : [];
      }

      while (entry.pathWaypoints?.length && entry.stage.position.distanceTo(entry.pathWaypoints[0]) < 0.02) entry.pathWaypoints.shift();
      const moveTarget = entry.pathWaypoints?.[0] || desired;
      const direction = moveTarget.clone().sub(entry.stage.position);
      direction.y = 0;
      const distance = direction.length();
      const finalDistance = entry.stage.position.distanceTo(desired);

      if (distance > 0.01 && finalDistance > 0.1) {
        entry.lastMoveAt = time;
        direction.normalize();
        const step = Math.min(distance, (entry.wanderSpeed || 0.8) * delta);
        const next = entry.stage.position.clone().addScaledVector(direction, step);
        const blocked = this.isBlocked(next.x, next.z, radius)
          || this.livingEntityCollisionAt?.(next.x, next.z, radius, entry, 0.07);
        if (blocked) {
          entry.pathWaypoints = [];
          entry.lastPathAt = 0;
        } else {
          entry.stage.position.copy(next);
          const targetYaw = Math.atan2(direction.x, direction.z) + (entry.forwardYawOffset || 0);
          entry.modelHolder.rotation.y = dampAngle(entry.modelHolder.rotation.y, targetYaw, entry.turnRate || 8, delta);
          if (entry.controller && entry.moveClip) {
            if (entry.controller.currentName !== entry.moveClip) {
              entry.controller.play(entry.moveClip, { force: true, fade: 0.12, loop: true, timeScale: 1 });
            } else if (entry.controller.currentAction?.paused) {
              entry.controller.currentAction.paused = false;
              entry.controller.currentAction.setEffectiveTimeScale(1);
            }
          }
        }
      } else if (entry.freezeOnStop && entry.controller?.currentAction && time - (entry.lastMoveAt || 0) > 320) {
        entry.controller.currentAction.paused = true;
      } else if (entry.controller && entry.idleClip && time - (entry.lastMoveAt || 0) > 320) {
        if (entry.controller.currentName !== entry.idleClip) entry.controller.play(entry.idleClip, { force: true, fade: 0.2, loop: true });
      }
    });
  }

  async setPet(id, { selection = false, appearance = this.petLooks?.[id] || 'classic', keepPose = false, onProgress = () => {} } = {}) {
    if (!PETS[id]) throw new Error(`Unknown pet ${id}.`);
    const requestId = ++this.petLoadRequest;
    let record = this.pets.get(id);

    const look = id === 'pacoca' && appearance === 'mel' ? 'mel' : id === 'lilith' && appearance === 'onix' ? 'onix' : 'classic';
    const previous = record;
    if (!record || (record.appearance || 'classic') !== look) {
      const gltf = await this.loadModel(look !== 'classic' ? PETS[id].alternateModel : PETS[id].model, onProgress);
      record = this.preparePet(id, gltf);
      if (requestId !== this.petLoadRequest) {
        this.disposePetRecord(record);
        return false;
      }
      record.appearance = look;
      const resume = keepPose && previous && previous === this.currentPet;
      if (resume) {
        record.stage.position.copy(previous.stage.position);
        record.stage.quaternion.copy(previous.stage.quaternion);
        record.stage.visible = previous.stage.visible;
        record.modelHolder.quaternion.copy(previous.modelHolder.quaternion);
        record.model.rotation.copy(previous.model.rotation);
        record.model.position.add(previous.model.position).sub(previous.baseModelPosition);
        const { currentAction, currentName } = previous.controller;
        if (currentAction) {
          const action = record.controller.play(currentName, {
            fade: 0, force: true, loop: currentAction.loop !== THREE.LoopOnce, timeScale: currentAction.timeScale
          });
          if (action) {
            action.time = currentAction.time;
            action.paused = currentAction.paused;
            record.controller.mixer.update(0);
          }
        }
      }
      if (previous && previous === this.currentPet) this.clearAccessory();
      if (previous) this.disposePetRecord(previous);
      this.petStage.add(record.stage);
      this.pets.set(id, record);
      (this.petLooks ??= {})[id] = look;
      if (resume) return true;
    }

    if (requestId !== this.petLoadRequest) return false;
    for (const [key, other] of [...this.pets.entries()]) {
      if (key === id || key === this.secondaryPetId) continue;
      this.pets.delete(key);
      this.disposePetRecord(other);
    }

    if (this.accessoryBinding && this.accessoryBinding.holder !== record.modelHolder) {
      this.accessoryGroup?.removeFromParent();
      this.disposeObject(this.accessoryGroup);
      this.accessoryGroup = null;
      this.accessoryBinding = null;
    }
    this.currentPetId = id;
    if (this.secondaryPetId === id) this.secondaryPetId = null;
    record.glide = null;
    record.turnTo = null;
    record.modelHolder.position.set(0, 0, 0);
    record.modelHolder.scale.setScalar(1);
    this.coat.anchored.length = 0;
    this.setStudioAccent(PETS[id].accent);
    record.stage.visible = true;
    record.stage.position.set(0, 0, 0);
    record.modelHolder.rotation.set(0, 0, 0);
    record.model.position.copy(record.baseModelPosition);
    record.model.rotation.copy(record.baseModelRotation);
    record.controller.play('idle', { fade: 0.24, force: true });
    this.setMode(selection ? 'selection' : 'home');
    this.stopMovement('stopped');
    this.autonomousTarget = null;
    this.frameCurrentPet(selection);
    if (selection) this.fitSelectionMagic(record.size);
    this.dispatchEvent(new CustomEvent('pet-changed', { detail: { id, selection } }));
    return true;
  }

  get currentPet() { return this.pets.get(this.currentPetId) || null; }

  frameCurrentPet(selection = false) {
    const pet = this.currentPet;
    if (!pet) return;
    const height = pet.size.y || 2.3;
    // Cães compridos de lado enchiam a tela; o comprimento entra na conta.
    const distance = Math.max(4.7, height * 2 + pet.size.z * 0.95);
    this.baseCamera = selection
      ? { x: 0, y: height * 0.95, z: distance * 1.12 }
      : { x: 0, y: height * 0.8, z: distance };
    this.cameraOrbitYaw = 0;
    this.cameraOrbitPitch = 0;
    this.cameraTarget.set(0, height * 0.48, 0);
  }

  setMode(mode) {
    const before = this.mode;
    this.mode = mode;
    if (this.studio && (before === 'selection') !== (mode === 'selection')) this.showStudio(mode === 'selection');
    if (mode !== 'clean') this.cleanMode = false;
  }

  setStaticPetPreview(enabled = true) {
    this.staticPetPreview = Boolean(enabled);
    const pet = this.currentPet;
    if (!pet?.controller) return;

    if (this.staticPetPreview) {
      this.stopMovement('stopped');
      this.autonomousTarget = null;
      pet.model.position.copy(pet.baseModelPosition);
      pet.model.rotation.copy(pet.baseModelRotation);
      pet.modelHolder.rotation.z = 0;
      pet.controller.mixer.timeScale = 1;
      pet.controller.play('idle', { fade: 0, force: true, loop: true });
      pet.controller.mixer.setTime(0);
      pet.controller.mixer.timeScale = 0;
      this.updateAccessoryBinding?.(0);
      return;
    }

    pet.controller.mixer.timeScale = 1;
    pet.controller.play('idle', { fade: 0.12, force: true, loop: true });
  }

  setReducedMotion() {
    if (!this.renderer) return;
    const settings = this.settingsProvider();
    const lowPerf = Boolean(settings.lowPerformanceMode);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lowPerf ? 1 : (this.isMobile() || this.isCoarsePointer()) ? 1.45 : 1.8));
    const shadowsEnabled = !lowPerf;
    if (this.renderer.shadowMap.enabled !== shadowsEnabled) {
      this.renderer.shadowMap.enabled = shadowsEnabled;
      this.renderer.shadowMap.needsUpdate = true;
    }
    if (this.keyLight) this.keyLight.castShadow = shadowsEnabled;
  }

  animate = () => {
    if (!this.running) return;
    this.frameId = requestAnimationFrame(this.animate);
    if (this.paused || this.holdFrames || document.hidden) return;
    const delta = Math.min(this.clock.getDelta(), 0.05);
    const time = performance.now();
    this.pets.forEach((record) => {
      if (record.stage.visible && !(this.staticPetPreview && record === this.currentPet)) record.controller.update(delta);
    });
    this.updateMovement(delta);
    this.updateAutonomous(time);
    this.updateSecondary(delta, time);
    this.updateWorldEffects(delta);
    this.updateAmbientOutdoorLife(delta, time);
    if (!this.staticPetPreview) {
      this.updateActionPose(delta);
      this.updateLiveliness(delta, time);
    }
    this.pets.forEach(record => {
      if (record.stage.visible && !(this.staticPetPreview && record === this.currentPet)) {
        record.faceBlink?.step(delta, record, record.controller.currentName === 'sleep' || (this.mode === 'sleep' && record === this.currentPet));
      }
    });
    this.updatePetShadows();
    this.updateParticles(delta);
    this.updateAccessoryBinding(delta);
    this.updateSceneNarratives?.(delta);
    if ((this.emergentVisualState || this.eventGroup) && time - (this.lastEventSpawnSafetyAt || 0) > 500) {
      this.lastEventSpawnSafetyAt = time;
      this.ensurePetOutsideObstacles?.(this.currentPet, this.currentPet?.stage?.position?.clone?.());
      const secondary = this.secondaryPetId ? this.pets?.get?.(this.secondaryPetId) : null;
      if (secondary) this.ensurePetOutsideObstacles?.(secondary, secondary.stage?.position?.clone?.());
    }
    this.updateCamera(delta);
    this.applyInset(delta);
    // Dez vezes por segundo bastam para decidir qual móvel fica transparente.
    this.occlusionClock += delta;
    if (this.occlusionClock > 0.1) {
      this.updateFurnitureOcclusion?.(Math.min(0.12, this.occlusionClock));
      this.occlusionClock = 0;
    }
    this.accessoryGizmo?.update();
    this.buildGizmo?.update();
    this.updateSelectionMagic(time);
    this.onFrame?.();
    this.renderer.render(this.scene, this.camera);
  };

  // Desloca o enquadramento (fração da tela) para o pet ficar no espaço livre do painel.
  setInset(x = 0, y = 0, zoom = 1) {
    this.insetGoal = { x, y, zoom };
    this.inset ??= { x, y, zoom };
  }

  applyInset(delta) {
    if (!this.insetGoal) return;
    const ease = this.settingsProvider().reducedMotion ? 1 : 1 - Math.exp(-6 * delta);
    this.inset.x = lerp(this.inset.x, this.insetGoal.x, ease);
    this.inset.y = lerp(this.inset.y, this.insetGoal.y, ease);
    this.camera.zoom = lerp(this.camera.zoom, this.insetGoal.zoom, ease);
    const { width, height } = this.renderer.getSize(this.viewSize ??= new THREE.Vector2());
    const x = Math.abs(this.inset.x) < 0.0005 ? 0 : this.inset.x;
    const y = Math.abs(this.inset.y) < 0.0005 ? 0 : this.inset.y;
    this.camera.setViewOffset(width, height, x * width, y * height, width, height);
  }

  handleViewportPointerLeave = () => {
    if (this.buildViewportPointer) this.buildViewportPointer.inside = false;
  };

  handleViewportPointerEnd = (event) => {
    if (event?.pointerType === 'touch' || event?.type === 'pointercancel') {
      this.handleViewportPointerLeave();
    }
  };

  handlePointerDown = (event) => {
    if (this.petControlsLocked) {
      if (this.buildGizmoDragging) return;
      if (event.pointerType === 'mouse' && this.selectBuildObjectAt?.(event)) return;
      if (event.pointerType !== 'mouse') {
        event.preventDefault();
        if (this.buildViewportPointer) this.buildViewportPointer.inside = false;
      }
      this.canvas.setPointerCapture?.(event.pointerId);
      this.activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (this.activePointers.size > 1) {
        const points = [...this.activePointers.values()];
        this.pinchDistance = Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y);
        this.pointerState.down = true;
        this.pointerState.dragged = true;
        this.pointerState.multiTouch = true;
        this.pointerState.cameraDrag = false;
        this.pointerState.onPet = false;
        return;
      }
      this.pointerState.down = true;
      this.pointerState.dragged = false;
      this.pointerState.multiTouch = false;
      this.pointerState.cameraDrag = false;
      this.pointerState.onPet = false;
      this.pointerState.startX = event.clientX;
      this.pointerState.startY = event.clientY;
      this.pointerState.totalDx = 0;
      this.pointerState.totalDy = 0;
      this.pointerState.startedAt = performance.now();
      this.pointerState.lastMoveAt = this.pointerState.startedAt;
      this.pointerState.gestureSpeed = 0;
      this.pointerState.x = event.clientX;
      this.pointerState.y = event.clientY;
      return;
    }
    if (event.pointerType !== 'mouse') event.preventDefault();
    this.canvas.setPointerCapture?.(event.pointerId);
    this.activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (this.activePointers.size > 1) {
      const points = [...this.activePointers.values()];
      this.pinchDistance = Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y);
      this.pointerState.down = true;
      this.pointerState.dragged = true;
      this.pointerState.multiTouch = true;
      this.pointerState.cameraDrag = false;
      this.pointerState.onPet = false;
      return;
    }
    this.pointerState.down = true;
    this.pointerState.dragged = false;
    this.pointerState.multiTouch = false;
    this.pointerState.cameraDrag = false;
    this.pointerState.startX = event.clientX;
    this.pointerState.startY = event.clientY;
    this.pointerState.totalDx = 0;
    this.pointerState.totalDy = 0;
    this.pointerState.startedAt = performance.now();
    this.pointerState.lastMoveAt = this.pointerState.startedAt;
    this.pointerState.gestureSpeed = 0;
    this.pointerState.x = event.clientX;
    this.pointerState.y = event.clientY;
    this.updatePointer(event);
    const hits = this.raycastPet();
    if (hits.length) {
      this.pointerState.onPet = true;
      if (!this.cleanMode && this.mode !== 'selection') this.interruptAutonomous?.('player-interaction');
      if (this.cleanMode) this.processCleanHit(hits[0]);
      else if (this.mode !== 'selection') this.processPetGesture(hits[0]);
    } else {
      this.pointerState.onPet = false;
    }
  };

  handlePointerMove = (event) => {
    if (this.petControlsLocked) {
      if (this.buildGizmoDragging || !this.pointerState.down) return;
      if (event.pointerType !== 'mouse') event.preventDefault();
      this.activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (this.activePointers.size >= 2) {
        const points = [...this.activePointers.values()];
        const distance = Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y);
        if (this.pinchDistance) {
          const pet = this.currentPet;
          this.baseCamera.z = clamp(this.baseCamera.z - (distance - this.pinchDistance) * 0.012, 3.0, 13.5);
          if (pet) this.baseCamera.y = clamp(this.baseCamera.y + (distance - this.pinchDistance) * -0.0035, Math.max(1.4, pet.size.y * 0.5), 7.4);
        }
        this.pinchDistance = distance;
        this.pointerState.dragged = true;
        this.pointerState.multiTouch = true;
        this.pointerState.cameraDrag = false;
        return;
      }
      if (this.pointerState.multiTouch) {
        this.pointerState.dragged = true;
        return;
      }
      const dx = event.clientX - this.pointerState.x;
      const dy = event.clientY - this.pointerState.y;
      this.pointerState.totalDx = event.clientX - this.pointerState.startX;
      this.pointerState.totalDy = event.clientY - this.pointerState.startY;
      if (Math.hypot(this.pointerState.totalDx, this.pointerState.totalDy) > 6) this.pointerState.dragged = true;
      this.pointerState.x = event.clientX;
      this.pointerState.y = event.clientY;
      if (this.pointerState.dragged) {
        this.panBuildCameraByDelta?.(dx, dy);
        this.pointerState.cameraDrag = true;
      }
      return;
    }
    if (!this.pointerState.down) return;
    if (event.pointerType !== 'mouse') event.preventDefault();
    this.activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (this.activePointers.size >= 2 && this.mode !== 'title') {
      const points = [...this.activePointers.values()];
      const distance = Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y);
      if (this.pinchDistance) {
        const pet = this.currentPet;
        const minZoom = this.mode === 'selection' ? 2.6 : 3.0;
        const maxZoom = this.mode === 'photo' ? 15 : 12.5;
        this.baseCamera.z = clamp(this.baseCamera.z - (distance - this.pinchDistance) * 0.012, minZoom, maxZoom);
        if (pet && this.mode !== 'selection') this.baseCamera.y = clamp(this.baseCamera.y + (distance - this.pinchDistance) * -0.0035, Math.max(1.4, pet.size.y * 0.5), 7.2);
      }
      this.pinchDistance = distance;
      this.pointerState.dragged = true;
      this.pointerState.multiTouch = true;
      this.pointerState.cameraDrag = false;
      return;
    }
    if (this.pointerState.multiTouch) {
      this.pointerState.dragged = true;
      return;
    }
    const dx = event.clientX - this.pointerState.x;
    const dy = event.clientY - this.pointerState.y;
    this.pointerState.totalDx = event.clientX - this.pointerState.startX;
    this.pointerState.totalDy = event.clientY - this.pointerState.startY;
    const movedAt = performance.now();
    const elapsed = Math.max(8, movedAt - (this.pointerState.lastMoveAt || movedAt));
    const instantSpeed = Math.hypot(dx, dy) / elapsed * 1000;
    this.pointerState.gestureSpeed = lerp(this.pointerState.gestureSpeed || 0, instantSpeed, 0.55);
    this.pointerState.lastMoveAt = movedAt;
    if (Math.hypot(this.pointerState.totalDx, this.pointerState.totalDy) > 6) this.pointerState.dragged = true;
    this.pointerState.x = event.clientX;
    this.pointerState.y = event.clientY;
    this.updatePointer(event);

    if (this.mode === 'selection' && this.currentPet) {
      this.currentPet.modelHolder.rotation.y += dx * 0.009;
      return;
    }
    // No banho, arrastar fora do pet gira a banheira para alcançar o outro lado.
    if (this.cleanMode && !this.pointerState.onPet) {
      if (this.currentPet) {
        this.currentPet.turnTo = null;
        this.currentPet.modelHolder.rotation.y += dx * 0.01;
      }
      return;
    }

    if (!this.pointerState.onPet && this.pointerState.dragged && (this.isMobile() || this.isCoarsePointer() || event.pointerType === 'touch') && ['home', 'photo'].includes(this.mode)) {
      this.cameraOrbitYaw = Math.atan2(Math.sin(this.cameraOrbitYaw - dx * 0.0065), Math.cos(this.cameraOrbitYaw - dx * 0.0065));
      this.cameraOrbitPitch = clamp(this.cameraOrbitPitch + dy * 0.005, -1.2, 1.8);
      this.pointerState.cameraDrag = true;
      return;
    }

    if (!this.pointerState.onPet && !this.cleanMode) return;
    const hits = this.raycastPet();
    if (hits.length && this.cleanMode) this.processCleanHit(hits[0]);
    else if (hits.length && this.pointerState.onPet && performance.now() - this.pointerState.lastPetAt > 180) this.processPetGesture(hits[0], true);
  };

  handlePointerUp = (event) => {
    if ((event.pointerType === 'touch' || event.type === 'pointercancel') && this.buildViewportPointer) {
      this.buildViewportPointer.inside = false;
    }
    if (this.petControlsLocked) {
      if (event.pointerType !== 'mouse') event.preventDefault();
      const suppressAction = this.pointerState.multiTouch || this.activePointers.size > 1 || event.type === 'pointercancel' || this.buildGizmoDragging;
      this.activePointers.delete(event.pointerId);
      if (this.canvas.hasPointerCapture?.(event.pointerId)) this.canvas.releasePointerCapture(event.pointerId);
      if (this.activePointers.size < 2) this.pinchDistance = null;
      if (!this.pointerState.down) return;
      this.pointerState.down = this.activePointers.size > 0;
      if (!suppressAction && !this.pointerState.dragged && event.pointerType !== 'mouse') {
        this.selectBuildObjectAt?.(event);
      }
      if (!this.activePointers.size) {
        this.pointerState.multiTouch = false;
        this.pointerState.cameraDrag = false;
        this.pointerState.onPet = false;
        this.pointerState.dragged = false;
      }
      return;
    }
    if (event.pointerType !== 'mouse') event.preventDefault();
    const suppressWorldAction = this.pointerState.multiTouch || this.activePointers.size > 1 || event.type === 'pointercancel';
    this.activePointers.delete(event.pointerId);
    if (this.canvas.hasPointerCapture?.(event.pointerId)) this.canvas.releasePointerCapture(event.pointerId);
    if (this.activePointers.size < 2) this.pinchDistance = null;
    if (!this.pointerState.down) return;
    this.pointerState.down = this.activePointers.size > 0;
    if (suppressWorldAction) {
      this.pointerState.dragged = true;
      this.pointerState.onPet = false;
      if (!this.activePointers.size) {
        this.pointerState.down = false;
        this.pointerState.multiTouch = false;
        this.pointerState.cameraDrag = false;
      }
      return;
    }
    if (!this.pointerState.dragged && !this.pointerState.onPet && this.mode === 'home') {
      this.updatePointer(event);
      const point = new THREE.Vector3();
      const animatedFurniture = !this.cleanMode && this.interactWithFurniture?.();
      if (!animatedFurniture && this.raycaster.ray.intersectPlane(this.floorPlane, point)) this.moveToPlayerCommand(point.x, point.z, false);
    }
    if (!this.activePointers.size) {
      this.pointerState.multiTouch = false;
      this.pointerState.cameraDrag = false;
      this.pointerState.onPet = false;
    }
  };

  handleWheel = (event) => {
    if (this.mode === 'title' || !this.currentPet || event.ctrlKey) return;
    if (this.isUiInteractionTarget?.(event.target)) return;
    const rect = this.canvas.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) return;

    event.preventDefault();
    const pet = this.currentPet;
    const minZoom = this.mode === 'selection' ? 2.45 : 2.8;
    const maxZoom = this.mode === 'photo' ? 15 : 13.5;
    const unit = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 : event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? window.innerHeight : 1;
    const delta = clamp(event.deltaY * unit, -240, 240);
    this.baseCamera.z = clamp(this.baseCamera.z + delta * 0.0065, minZoom, maxZoom);
    if (this.mode !== 'selection') {
      this.baseCamera.y = clamp(this.baseCamera.y + delta * 0.00135, Math.max(1.35, pet.size.y * 0.48), 7.4);
    }
  };

  resize = () => {
    if (!this.renderer || !this.camera) return;
    const parent = this.canvas.parentElement;
    const width = Math.max(1, parent?.clientWidth || window.innerWidth);
    const height = Math.max(1, parent?.clientHeight || window.innerHeight);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.setReducedMotion();
    this.renderer.setSize(width, height, false);
  };

  isMobile() { return window.matchMedia('(max-width: 900px), (max-height: 560px) and (pointer: coarse)').matches; }

  isCoarsePointer() { return Boolean(window.matchMedia?.('(pointer: coarse)')?.matches); }

  pause(value) { this.paused = Boolean(value); }

  disposeMaterial(material) {
    if (!material) return;
    for (const value of Object.values(material)) {
      if (value?.isTexture) value.dispose?.();
    }
    material.dispose?.();
  }

  disposeObject(object) {
    object?.traverse?.((child) => {
      child.geometry?.dispose?.();
      if (child.isInstancedMesh) child.dispose();
      if (Array.isArray(child.material)) child.material.forEach((material) => this.disposeMaterial(material));
      else this.disposeMaterial(child.material);
    });
  }

  disposePetRecord(record) {
    if (!record) return;
    record.controller?.dispose?.();
    record.stage?.removeFromParent?.();
    this.disposeObject(record.stage);
  }

  dispose() {
    this.running = false;
    cancelAnimationFrame(this.frameId);
    this.resizeObserver?.disconnect();
    window.removeEventListener('resize', this.resize);
    window.removeEventListener('orientationchange', this.resize);
    this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    this.canvas.removeEventListener('pointermove', this.handlePointerMove);
    this.canvas.removeEventListener('pointerup', this.handlePointerUp);
    this.canvas.removeEventListener('pointercancel', this.handlePointerUp);
    this.canvas.removeEventListener('pointerleave', this.handleViewportPointerLeave);
    window.removeEventListener('pointermove', this.handleViewportPointerMove);
    window.removeEventListener('pointerup', this.handleViewportPointerEnd);
    window.removeEventListener('pointercancel', this.handleViewportPointerEnd);
    window.removeEventListener('wheel', this.handleWheel, true);
    this.restoreFurnitureOcclusion?.(true);
    this.pets.forEach((record) => this.disposePetRecord(record));
    this.pets.clear();
    this.clearOutdoorPopulation();
    this.accessoryGizmo?.dispose();
    this.accessoryGizmo = null;
    this.buildGizmo?.dispose();
    this.buildGizmo = null;
    this.renderer?.dispose();
  }
}

Object.assign(
  CompanionScene.prototype,
  environmentMethods,
  navigationMethods,
  effectsMethods,
  interactionsMethods,
  accessoriesMethods,
  mediaMethods,
  activitiesMethods,
  buildingMethods,
  atmosphereMethods,
  bathMethods,
  livelinessMethods
);
