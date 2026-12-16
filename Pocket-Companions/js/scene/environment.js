import * as THREE from '../../vendor/three.module.js';
import { clamp, randomBetween } from '../utils.js';
import { barkMaterial, barkCylinder, leafClusterMaterial, lobedCrown, decorateLeafShell } from './plant-detail.js';
import { screenPrograms, drawWindowView, drawDoorView, WINDOW_PREVIEWS } from './screen-programs.js';

const ROOM_PALETTES = {
  living: { floor: 0xe5b98f, wall: 0xf6e5cd, accent: 0xf3a36c, sky: 0xcfe8f5 },
  garden: { floor: 0x82b875, wall: 0xb8d99c, accent: 0xf4c96e, sky: 0x9fd7ed },
  bedroom: { floor: 0xc8b5c8, wall: 0xeee0ef, accent: 0x9c86bd, sky: 0xc6d9ef },
  kitchen: { floor: 0xd8c6a4, wall: 0xf4efe2, accent: 0x79b6a6, sky: 0xc9e6f0 },
  playroom: { floor: 0xe2b4ad, wall: 0xffe7ce, accent: 0x7fb4d7, sky: 0xcce6f3 },
  bathroom: { floor: 0xc4d4d9, wall: 0xf5fbfd, accent: 0x7fb7c8, sky: 0xcfe8f5 },
  park: { floor: 0x78a96c, wall: 0xaecf99, accent: 0xf2b85f, sky: 0x89c8e4 },
  training: { floor: 0xb7aaa2, wall: 0xe8ddd4, accent: 0xe67f6a, sky: 0xbfdbea }
};

const ROOM_WINDOWS = {living:1.25, bedroom:.45, kitchen:.30, playroom:2.15, bathroom:-2.4, clinic:2.9};

const ROOM_DIMENSIONS = {
  living: { width: 18.2, depth: 12.4, wallHeight: 5.8 },
  garden: { width: 21.2, depth: 16.4, wallHeight: 0 },
  bedroom: { width: 17.8, depth: 12.8, wallHeight: 5.8 },
  kitchen: { width: 21.2, depth: 12.6, wallHeight: 5.8 },
  playroom: { width: 19.2, depth: 13.8, wallHeight: 5.8 },
  bathroom: { width: 17.2, depth: 12.3, wallHeight: 5.8 },
  park: { width: 21.6, depth: 16.8, wallHeight: 0 },
  training: { width: 21.0, depth: 15.4, wallHeight: 0 }
};

// Materials are generated locally, with no network textures or extra requests.
const ROOM_FINISHES={
  living:['wood','linen'],bedroom:['wood','paper'],kitchen:['tile','backsplash'],
  playroom:['cork','paper'],bathroom:['bath-floor','bath-wall'],
  garden:['grass',''],park:['meadow',''],training:['track','']
};
const TRAVEL_FINISHES={
  beach:[0xe9cd97,'sand'],forest:[0x6d8b58,'meadow'],'city-street':[0xb0aaa1,'stone'],
  farm:[0xaa9464,'soil'],'snow-trail':[0xe7f0f3,'snow'],'night-park':[0x627b78,'meadow'],
  'pet-fair':[0xdba989,'wood'],'town-square':[0xc8b398,'pavers'],clinic:[0xc8dedc,'tile']
};
const BUILT_IN_DEFAULT_FURNITURE_TRANSFORMS = {
  living: {
    'rug': { x: 1.27, y: 0.03, z: -2.58, rotation: 0, scale: 1.11 },
    'bed': { x: -5.31, y: 0, z: -2.45, rotation: 0, scale: 1.05 },
    'bowls': { x: 4.75, y: 0, z: -2.55, rotation: 0, scale: 1 },
    'shelf': { x: -2.45, y: 0, z: -3.81, rotation: -0.3, scale: 1 },
    'lamp': { x: 3.39, y: 0, z: -3.35, rotation: 0, scale: 1 },
    'toy-box': { x: 5.25, y: 0, z: 2.7, rotation: 0, scale: 1 },
    'sofa': { x: 1.45, y: 0, z: -3.5, rotation: 0, scale: 1.18 },
    'coffee-table': { x: 1.25, y: 0, z: -1.42, rotation: 0, scale: 1 },
    'plant-a': { x: 6.2, y: 0, z: 1.95, rotation: 0, scale: 1.18 },
    'plant-b': { x: -0.6, y: 0, z: -3.1, rotation: 0, scale: 0.92 },
    'media-console': { x: -4.91, y: 0, z: 0.35, rotation: 0, scale: 1 }
  },
  bedroom: {
    'rug': { x: 0, y: 0, z: -0.75, rotation: 0, scale: 1.12 },
    'bed': { x: -4.87, y: 0, z: -2.15, rotation: 0, scale: 1.5 },
    'lamp': { x: 3.76, y: 0, z: -2.29, rotation: 0, scale: 1 },
    'shelf': { x: 6.56, y: 0, z: -3.13, rotation: 0, scale: 1 },
    'dresser': { x: 0.36, y: 0, z: -2.47, rotation: 0, scale: 1 },
    'desk': { x: -0.4, y: 0, z: 1.42, rotation: 0, scale: 1 },
    'plant': { x: -5.75, y: 0, z: 1.85, rotation: 0, scale: 1.1 },
    'armchair': { x: 0.04, y: 0, z: 3.06, rotation: Math.PI, scale: 0.96 }
  },
  kitchen: {
    'counter': { x: -1, y: 0, z: -2.94, rotation: 0, scale: 1 },
    'stove': { x: -8.12, y: 0, z: -3.74, rotation: 0, scale: 1 },
    'dining-table': { x: 1.16, y: 0, z: 1.49, rotation: 0, scale: 0.9 },
    'stools': { x: 1.23, y: 0.01, z: 3.1, rotation: Math.PI, scale: 1 },
    'fridge': { x: 5.72, y: 0.04, z: -3.65, rotation: 0, scale: 1 },
    'pantry': { x: 7.43, y: 0.01, z: -3.27, rotation: 0, scale: 1 },
    'cabinet': { x: -9.41, y: 0, z: -3.55, rotation: 0, scale: 1 },
    'upper-cabinets': { x: -0.45, y: 0, z: -2.98, rotation: 0, scale: 1 },
    'bowls': { x: -5.57, y: 0, z: 1.18, rotation: 0, scale: 1 },
    'plant': { x: 6.15, y: 0, z: 2.6, rotation: 0, scale: 0.9 }
  },
  park: {
    'bench-a': { x: -5.45, y: 0, z: 2.55, rotation: -1.476548547, scale: 1 },
    'bench-b': { x: 5.3, y: 0, z: -2.25, rotation: Math.PI, scale: 1 },
    'picnic-table': { x: 0.45, y: 0, z: 2.9, rotation: 0, scale: 1 },
    'planter-a': { x: -2.85, y: 0, z: -3.25, rotation: 0, scale: 1 },
    'planter-b': { x: 5.55, y: 0, z: 3.25, rotation: 0, scale: 1 },
    'fountain': { x: 0.72, y: 0, z: -1.15, rotation: 0, scale: 1 },
    'pergola': { x: 0.58, y: 0, z: -7.09, rotation: -0.240855437, scale: 1 },
    'park-bed': { x: 0.59, y: 0, z: -7.25, rotation: -0.240855437, scale: 1 }
  },
  bathroom: {
    'bath-mat': { x: -2.6, y: 0, z: 1.1, rotation: -0.080286, scale: 1 },
    'sink': { x: 4.55, y: 0, z: -5.64, rotation: 0, scale: 1 },
    'mirror': { x: 4.55, y: 1.13, z: -5.92, rotation: 0, scale: 1 }
  }
};

export const environmentMethods = {
  createLights() {
    this.hemisphere = new THREE.HemisphereLight(0xfff3de, 0x6d786f, 2.15);
    this.scene.add(this.hemisphere);

    this.keyLight = new THREE.DirectionalLight(0xffe0b8, 3.0);
    this.keyLight.position.set(-4, 7, 5);
    const settings = this.settingsProvider?.() || {};
    const shadowSize = (this.isCoarsePointer?.() || this.isMobile?.()) ? 512 : 1024;
    this.keyLight.castShadow = !settings.lowPerformanceMode;
    this.keyLight.shadow.mapSize.set(shadowSize, shadowSize);
    this.keyLight.shadow.camera.left = -7;
    this.keyLight.shadow.camera.right = 7;
    this.keyLight.shadow.camera.top = 7;
    this.keyLight.shadow.camera.bottom = -5;
    this.scene.add(this.keyLight);

    this.fillLight = new THREE.PointLight(0x8ecbff, 12, 12, 2);
    this.fillLight.position.set(4, 3, 3);
    this.scene.add(this.fillLight);

    this.lampLight = new THREE.PointLight(0xffbd73, 0, 7, 2);
    this.lampLight.position.set(3.1, 2.15, -1.7);
    this.scene.add(this.lampLight);
  },

  createSelectionLamp() {
    // The credits-style beam and its pool share the same base radius.
    const stage = new THREE.Group();
    stage.name = 'selection-pet-spotlight';
    const radius = .99, height = 2.89;
    const glass = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.FrontSide,
      blending: THREE.AdditiveBlending,
      vertexShader: [
        'varying vec2 vUv;',
        'varying vec3 vNormal;',
        'varying vec3 vView;',
        'void main(){',
        ' vUv=uv; vec4 p=modelViewMatrix*vec4(position,1.);',
        ' vNormal=normalize(normalMatrix*normal); vView=-p.xyz;',
        ' gl_Position=projectionMatrix*p;',
        '}'
      ].join('\n'),
      fragmentShader: [
        'varying vec2 vUv; varying vec3 vNormal; varying vec3 vView;',
        'void main(){',
        ' float facing=max(0.,dot(normalize(vNormal),normalize(vView)));',
        ' float edge=pow(facing,1.8);',
        ' float gradient=smoothstep(0.,.18,vUv.y)*mix(.38,1.,vUv.y);',
        ' float rays=.74+.26*pow(abs(cos(vUv.x*37.6991)),3.);',
        ' float alpha=.64*edge*gradient*rays;',
        ' gl_FragColor=vec4(1.,.82,.59,alpha);',
        '}'
      ].join('\n')
    });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(.055, radius, height, 48, 1, true), glass);
    beam.position.set(0, height * .5 + .02, .08);
    beam.renderOrder = 4;
    stage.add(beam);

    const poolMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: [
        'varying vec2 vUv;',
        'void main(){',
        ' float r=length(vUv-.5)*2.;',
        ' float pool=(1.-smoothstep(.13,1.,r))*.51;',
        ' float rim=smoothstep(.64,.84,r)*(1.-smoothstep(.84,1.,r))*.085;',
        ' float nearRing=exp(-pow((r-.60)*46.,2.))*.14;',
        ' gl_FragColor=vec4(1.,.77,.43,pool+rim+nearRing);',
        '}'
      ].join('\n')
    });
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2, radius * 2), poolMat);
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(0, .025, .08);
    pool.renderOrder = 3;
    stage.add(pool);

    const key = new THREE.SpotLight(0xffdfbd, 36, 7, .44, .78, 2);
    key.position.set(.08, height + .03, 1.04);
    key.target.position.set(0, .34, .05);
    const fill = new THREE.DirectionalLight(0xfff4e9, 1.15);
    fill.position.set(-2, 1.6, 3);
    stage.add(key, key.target, fill);
    const seal = new THREE.Group();
    seal.position.set(0, .031, .08);
    for (const [radius, opacity] of [[.83,.48],[.76,.24]]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, .009, 8, 72),
        new THREE.MeshBasicMaterial({color:0xffce73, transparent:true, opacity,
          depthWrite:false, blending:THREE.AdditiveBlending}));
      ring.rotation.x = -Math.PI/2;
      seal.add(ring);
    }
    const runeMaterial = new THREE.MeshBasicMaterial({color:0xffdfa1, transparent:true,
      opacity:.62, depthWrite:false, blending:THREE.AdditiveBlending});
    const mark = new THREE.PlaneGeometry(.13,.055);
    for (let i=0;i<12;i++) {
      const a=i*Math.PI/6, rune=new THREE.Mesh(mark,runeMaterial);
      rune.position.set(.795*Math.cos(a), .013, .795*Math.sin(a));
      rune.rotation.set(-Math.PI/2, 0, -a+Math.PI/4);
      seal.add(rune);
    }
    const seeds = Array.from({length:42}, (_,i)=>({
      angle:i*2.399963, phase:(i*.618034)%1, speed:.15+(i%7)*.018, r:.24+(i%9)*.067
    }));
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(seeds.length*3),3));
    const motes=new THREE.Points(geo,new THREE.ShaderMaterial({
      transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
      vertexShader:'varying float y; void main(){y=position.y;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(33./-p.z,3.,11.);}',
      fragmentShader:'varying float y; void main(){vec2 p=abs(gl_PointCoord-.5)*2.;float d=length(p);float glow=exp(-d*d*8.);float star=exp(-min(p.x,p.y)*12.)*(1.-smoothstep(0.,.85,max(p.x,p.y)));float fade=smoothstep(0.,.27,y)*(1.-smoothstep(1.8,2.65,y));gl_FragColor=vec4(1.,.74,.38,(glow*.62+star*.67)*fade);}'
    }));
    motes.frustumCulled=false;
    stage.add(seal,motes);
    this.selectionMagic = {seal,motes,seeds,beam,pool,key,baseRadius:radius,baseHeight:height};
    this.updateSelectionMagic(0,true);
    stage.visible = false;
    this.scene.add(stage);
    this.selectionLamp = stage;
  },

  fitSelectionMagic(size) {
    const fx=this.selectionMagic;
    if(!fx || !size || ![size.x,size.y,size.z].every(Number.isFinite)) return;
    // Circumscribed footprint covers the model even when the preview rotates.
    const footprint=.5*Math.hypot(size.x,size.z);
    const petHeight=Math.max(.1,size.y), beamHeight=Math.max(2.55,petHeight*3.68);
    const margin=Math.max(.105,footprint*.15);
    // Reserve the margin at ear height, accounting for how the cone tapers.
    const floorRadius=(footprint+margin)/(1-petHeight/beamHeight);
    const horizontal=floorRadius/fx.baseRadius, vertical=beamHeight/fx.baseHeight;
    fx.beam.scale.set(horizontal,vertical,horizontal);
    fx.beam.position.set(0,beamHeight*.5+.02,0);
    fx.pool.scale.set(horizontal,horizontal,1);
    fx.pool.position.z=0;
    fx.seal.scale.set(horizontal,1,horizontal);
    fx.seal.position.z=0;
    fx.motes.scale.set(horizontal,vertical,horizontal);
    fx.motes.position.z=-.08*horizontal;
    fx.key.position.set(0,beamHeight+.02,0);
    fx.key.target.position.set(0,0,0);
    fx.key.angle=Math.atan2(floorRadius*1.05,beamHeight);
    fx.key.distance=beamHeight+2;
    fx.key.intensity=36*vertical*vertical;
  },

  updateSelectionMagic(time, initializing=false) {
    const fx=this.selectionMagic;
    if(!fx || (!initializing && this.mode!=='selection')) return;
    const fixed=this.settingsProvider()?.reducedMotion;
    if(fixed && fx.staticReady && !initializing) return;
    fx.staticReady=Boolean(fixed);
    const t=fixed?0:time*.001;
    fx.seal.rotation.y=t*.13;
    const attr=fx.motes.geometry.attributes.position;
    fx.seeds.forEach((m,i)=>{
      const h=(m.phase+t*m.speed)%1, a=m.angle+t*(.5+m.speed);
      const r=m.r*(1.-h*.81);
      attr.setXYZ(i,Math.cos(a)*r,.11+h*2.55,.08+Math.sin(a)*r);
    });
    attr.needsUpdate=true;
  },

  setRoomUpgrades(levels = {}) {
    this.roomUpgradeLevels = levels && typeof levels === 'object' ? { ...levels } : {};
  },

  setDefaultFurnitureTransforms(transforms = {}) {
    this.defaultFurnitureTransforms = transforms && typeof transforms === 'object' ? transforms : {};
  },

  setDefaultFurnitureStored(stored = {}) {
    this.defaultFurnitureStored = stored && typeof stored === 'object' ? stored : {};
    this.applyDefaultFurnitureStored?.();
  },

  applyDefaultFurnitureStored(room = this.roomId) {
    for (const object of this.defaultFurnitureObjects || []) {
      if (!object?.userData?.defaultFurnitureKey) continue;
      const hidden = Boolean(this.defaultFurnitureStored?.[room || this.roomId]?.[object.userData.defaultFurnitureKey]);
      object.visible = !hidden;
      object.userData.defaultFurnitureStored = hidden;
      object.traverse((child) => {
        if (!child.isMesh) return;
        child.userData.buildSelectable = !hidden;
      });
    }
    this.updateDefaultFurnitureAnchors?.();
    this.rebuildDefaultFurnitureObstacles?.();
    this.syncSemanticAnchors?.();
  },

  registerDefaultFurniture(object, key, item, label, anchors = null) {
    if (!object || !key) return object;
    this.defaultFurnitureObjects ||= [];
    const id = `default:${this.roomId}:${key}`;
    object.userData.defaultFurnitureId = id;
    object.userData.defaultFurnitureKey = key;
    object.userData.furnitureItem = item || object.userData.furnitureItem || null;
    object.userData.defaultFurnitureLabel = label || key;
    object.userData.isDefaultFurniture = true;

    let builtIn = BUILT_IN_DEFAULT_FURNITURE_TRANSFORMS?.[this.roomId]?.[key];
    if(this.roomId==='bathroom'&&builtIn&&['sink','mirror'].includes(key)){
      const rear=-(this.currentRoomDimensions?.depth||12.3)*.5;
      builtIn={...builtIn,z:rear+(key==='mirror'?.229:.569)};
    }
    if (builtIn) {
      object.position.set(
        Number.isFinite(Number(builtIn.x)) ? Number(builtIn.x) : object.position.x,
        Math.max(0, Math.min(5.5, Number(builtIn.y) || 0)),
        Number.isFinite(Number(builtIn.z)) ? Number(builtIn.z) : object.position.z
      );
      object.rotation.set(0, Number(builtIn.rotation) || 0, 0);
      object.scale.setScalar(Math.max(0.55, Math.min(2.2, Number(builtIn.scale) || 1)));
    }

    object.userData.defaultBaseTransform = {
      x: object.position.x,
      y: object.position.y,
      z: object.position.z,
      rotation: object.rotation.y,
      scale: object.scale.x || 1
    };
    object.updateMatrixWorld(true);
    if (anchors) {
      object.userData.defaultAnchors = {};
      if (anchors.sleep) object.userData.defaultSleepYawOffset = this.sleepYaw - object.rotation.y;
      for (const [name, worldPoint] of Object.entries(anchors)) {
        if (!worldPoint?.isVector3) continue;
        object.userData.defaultAnchors[name] = object.worldToLocal(worldPoint.clone());
      }
    }
    const saved = this.defaultFurnitureTransforms?.[this.roomId]?.[key];
    const legacyBadPosition=saved&&(
      (this.roomId==='bedroom'&&key==='armchair'&&Math.abs(saved.x+.04)<.016&&Math.abs(saved.z-.35)<.018)
      ||(this.roomId==='bathroom'&&key==='mirror'&&Math.abs(saved.x-4.44)<.018&&Math.abs(saved.z+2.72)<.025)
      ||(this.roomId==='bathroom'&&key==='sink'&&Math.abs(saved.x-4.55)<.018&&Math.abs(saved.z+2.20)<.025)
    );
    if(saved&&!legacyBadPosition){
      object.position.set(
        Number.isFinite(Number(saved.x)) ? Number(saved.x) : object.position.x,
        Math.max(0, Math.min(5.5, Number(saved.y) || 0)),
        Number.isFinite(Number(saved.z)) ? Number(saved.z) : object.position.z
      );
      object.rotation.set(0, Number(saved.rotation) || 0, 0);
      object.scale.setScalar(Math.max(0.55, Math.min(2.2, Number(saved.scale) || 1)));
    }
    object.traverse((child) => {
      if (!child.isMesh) return;
      child.userData.defaultFurnitureId = id;
      child.userData.buildSelectable = true;
      child.userData.occlusionCandidate = true;
    });
    this.defaultFurnitureObjects.push(object);
    this.applyDefaultFurnitureStored?.(this.roomId);
    this.updateDefaultFurnitureAnchors(key);
    this.syncSemanticAnchors?.();
    return object;
  },

  getDefaultFurnitureRecords() {
    return (this.defaultFurnitureObjects || []).filter((object) => object.visible !== false && !object.userData?.defaultFurnitureStored).map((object) => ({
      id: object.userData.defaultFurnitureId,
      key: object.userData.defaultFurnitureKey,
      item: object.userData.furnitureItem,
      label: object.userData.defaultFurnitureLabel,
      room: this.roomId,
      isDefault: true,
      x: object.position.x,
      y: object.position.y,
      z: object.position.z,
      rotation: object.rotation.y,
      scale: (object.scale.x + object.scale.y + object.scale.z) / 3
    }));
  },

  findDefaultFurnitureObject(idOrKey) {
    return (this.defaultFurnitureObjects || []).find((object) => object.userData.defaultFurnitureId === idOrKey || object.userData.defaultFurnitureKey === idOrKey) || null;
  },

  updateDefaultFurnitureAnchors(key = null) {
    const objects = key ? [this.findDefaultFurnitureObject(key)].filter(Boolean) : (this.defaultFurnitureObjects || []);
    for (const object of objects) {
      if (!object || object.visible === false || object.userData?.defaultFurnitureStored) continue;
      const anchors = object.userData.defaultAnchors;
      if (!anchors) continue;
      object.updateMatrixWorld(true);
      const world = (name) => anchors[name] ? object.localToWorld(anchors[name].clone()) : null;
      const sleep = world('sleep');
      const wake = world('wake');
      const feed = world('feed');
      const approach = world('feedApproach');
      if (sleep) {
        this.sleepAnchor.set(sleep.x, 0, sleep.z);
        this.sleepSurfaceY = sleep.y;
        if (Number.isFinite(object.userData.defaultSleepYawOffset)) this.sleepYaw = object.rotation.y + object.userData.defaultSleepYawOffset;
      }
      if (wake) this.wakeAnchor.set(wake.x, 0, wake.z);
      if (feed) this.feedAnchor.set(feed.x, 0, feed.z);
      if (approach) this.feedApproach.set(approach.x, 0, approach.z);
    }
    this.syncSemanticAnchors?.();
  },

  rebuildDefaultFurnitureObstacles() {
    this.obstacles = (this.obstacles || []).filter((obstacle) => !obstacle.defaultFurniture);
    for (const object of this.defaultFurnitureObjects || []) {
      if (!object || object.visible === false || object.userData?.defaultFurnitureStored) continue;
      const kind = object.userData?.furnitureItem;
      if (kind === 'rug' || object.position.y > 0.65) continue;
      const box = new THREE.Box3().setFromObject(object);
      if (!Number.isFinite(box.min.x) || box.max.y < 0.15) continue;
      this.obstacles.push({
        minX: box.min.x,
        maxX: box.max.x,
        minZ: box.min.z,
        maxZ: box.max.z,
        defaultFurniture: true,
        defaultFurnitureId: object.userData.defaultFurnitureId
      });
    }
  },

  buildEnvironment(roomId, { travelId=null }={}) {
    this.travelLocation = travelId;
    this.sceneryCloudMaterial=null;
    this.roomId = roomId;
    this.windowView = null;
    this.windowViewClock = 0;
    this.doorViews = [];
    this.doorViewClock = 0;
    this.obstacles = [];
    this.defaultFurnitureObjects = [];
    this.sleepAnchor = new THREE.Vector3(-3.1, 0, -1.6);
    this.sleepSurfaceY = 0.52;
    this.wakeAnchor = new THREE.Vector3(-1.5, 0, -0.25);
    this.sleepYaw = -Math.PI / 2;
    this.feedAnchor = new THREE.Vector3(2.8, 0, -1.8);
    this.feedApproach = new THREE.Vector3(2.8, 0, -1.15);
    this.bowls = { food: null, water: null };
    this.foodDisplay = null;
    while (this.environment.children.length) {
      const object = this.environment.children[0];
      this.environment.remove(object);
      this.disposeObject(object);
    }
    const palette = ROOM_PALETTES[roomId] || ROOM_PALETTES.living;
    const baseRoomSize=travelId
      ? {width:travelId==='clinic'?19.2:22.8,depth:travelId==='clinic'?13.2:17.5,wallHeight:0}
      : ROOM_DIMENSIONS[roomId]||ROOM_DIMENSIONS.living;
    const level = Math.max(0, Math.min(3, Number(this.roomUpgradeLevels?.[roomId]) || 0));
    const scaleSteps = ['garden','park','training'].includes(roomId) ? [1, 1.2, 1.42, 1.68] : [1, 1.18, 1.38, 1.62];
    const roomScale=travelId?1:scaleSteps[level]||1;
    const roomSize = { width: baseRoomSize.width * roomScale, depth: baseRoomSize.depth * roomScale, wallHeight: baseRoomSize.wallHeight };
    this.currentRoomDimensions = { ...roomSize, level, scale: roomScale };
    const halfWidth = roomSize.width / 2;
    const halfDepth = roomSize.depth / 2;
    const [roomFloor,roomWall]=ROOM_FINISHES[roomId]||ROOM_FINISHES.living;
    const [floorColor,floorKind]=TRAVEL_FINISHES[travelId]||[palette.floor,roomFloor];
    const floorMaterial=this.sceneryMaterial(floorColor,floorKind,roomSize.width,roomSize.depth);
    const indoor=!travelId&&roomSize.wallHeight>0;
    const accentMaterial = new THREE.MeshStandardMaterial({ color: palette.accent, roughness: 0.82 });
    const creamMaterial = new THREE.MeshStandardMaterial({ color: 0xfff5df, roughness: 0.9 });
    const woodMaterial = new THREE.MeshStandardMaterial({ color: 0x9c7154, roughness: 0.92 });

    const floor = this.box(roomSize.width, 0.22, roomSize.depth, floorMaterial, 0, -0.12, 0);
    floor.receiveShadow = true;
    floor.name = 'walk-floor';
    floor.userData.excludeFromOcclusion = true;
    this.environment.add(floor);

    if(indoor){
      this.addRoomEnvelope(roomId,roomSize,palette,roomWall);
    }else if(!travelId){
      this.addOutdoorBackdrop(roomId,roomSize,palette.floor);
    }

    if (roomId === 'living') {
      const rug = this.roundedRug(6.4, 4.8, 0xf1c98f); this.environment.add(rug); this.registerDefaultFurniture(rug, 'rug', 'rug', 'Tapete padrão');
      const bed = this.addBed(-4.85, -2.45, accentMaterial, creamMaterial, 1.05);
      this.registerDefaultFurniture(bed, 'bed', 'cozy-bed', 'Cama padrão', {
        sleep: new THREE.Vector3(this.sleepAnchor.x, this.sleepSurfaceY, this.sleepAnchor.z),
        wake: this.wakeAnchor.clone()
      });
      const bowls = this.addBowls(4.75, -2.55, accentMaterial, creamMaterial);
      this.registerDefaultFurniture(bowls, 'bowls', 'bowl', 'Tigelas padrão', { feed: this.feedAnchor.clone(), feedApproach: this.feedApproach.clone() });
      this.registerDefaultFurniture(this.addShelf(-5.8, 1.7, woodMaterial, creamMaterial), 'shelf', 'bookshelf', 'Estante padrão');
      this.registerDefaultFurniture(this.addLamp(5.4, -3.35, accentMaterial, creamMaterial), 'lamp', 'lamp', 'Luminária padrão');
      this.registerDefaultFurniture(this.addToyBasket(5.25, 2.7, woodMaterial, accentMaterial), 'toy-box', 'toy-box', 'Caixa de brinquedos padrão');
      this.registerDefaultFurniture(this.addSofa(1.3, 2.45, accentMaterial, creamMaterial, 1.18), 'sofa', 'sofa', 'Sofá padrão');
      this.registerDefaultFurniture(this.addCoffeeTable(1.25, 0.65, woodMaterial), 'coffee-table', 'coffee-table', 'Mesa de centro padrão');
      this.registerDefaultFurniture(this.addPlant(6.2, 1.95, 1.18), 'plant-a', 'plant', 'Planta padrão 1');
      this.registerDefaultFurniture(this.addPlant(-0.6, -3.1, 0.92), 'plant-b', 'plant', 'Planta padrão 2');
      this.registerDefaultFurniture(this.addMediaConsole(5.15, 0.35, woodMaterial, creamMaterial, accentMaterial), 'media-console', 'media-console', 'Rack padrão');
    } else if (roomId === 'garden') {
      this.addGarden(accentMaterial, creamMaterial, woodMaterial);
    } else if (roomId === 'bedroom') {
      const rug = this.roundedRug(6.4, 4.7, 0xd6c1df); this.environment.add(rug); this.registerDefaultFurniture(rug, 'rug', 'rug', 'Tapete padrão');
      const bed = this.addBed(-4.35, -2.15, accentMaterial, creamMaterial, 1.5);
      this.registerDefaultFurniture(bed, 'bed', 'cozy-bed', 'Cama padrão', {
        sleep: new THREE.Vector3(this.sleepAnchor.x, this.sleepSurfaceY, this.sleepAnchor.z),
        wake: this.wakeAnchor.clone()
      });
      this.registerDefaultFurniture(this.addLamp(5.25, -3.15, accentMaterial, creamMaterial), 'lamp', 'lamp', 'Luminária padrão');
      this.registerDefaultFurniture(this.addShelf(5.45, 1.65, woodMaterial, creamMaterial), 'shelf', 'bookshelf', 'Estante padrão');
      this.registerDefaultFurniture(this.addDresser(2.1, 2.7, woodMaterial, creamMaterial), 'dresser', 'dresser', 'Cômoda padrão');
      this.registerDefaultFurniture(this.addDesk(-0.4, 2.35, woodMaterial, creamMaterial, accentMaterial), 'desk', 'desk', 'Escrivaninha padrão');
      this.registerDefaultFurniture(this.addPlant(-5.75, 1.85, 1.1), 'plant', 'plant', 'Planta padrão');
      this.registerDefaultFurniture(this.addArmchair(4.2, 0.55, accentMaterial, creamMaterial, 0.96), 'armchair', 'armchair', 'Poltrona padrão');
      this.addBedsideLamp(-6.84,-2.95);
    } else if (roomId === 'kitchen') {
      const kitchenDefaults = this.addKitchen(accentMaterial, creamMaterial, woodMaterial);
      kitchenDefaults.forEach(({ object, key, item, label, anchors }) => this.registerDefaultFurniture(object, key, item, label, anchors));
      this.registerDefaultFurniture(this.addPlant(6.15, 2.6, 0.9), 'plant', 'plant', 'Planta padrão');
    } else if (roomId === 'playroom') {
      const rug = this.roundedRug(7.0, 5.4, 0xf2c4aa); this.environment.add(rug); this.registerDefaultFurniture(rug, 'rug', 'rug', 'Tapete padrão');
      const napBed = this.addBed(-4.9, 2.15, accentMaterial, creamMaterial, 0.88);
      this.registerDefaultFurniture(napBed, 'nap-bed', 'cozy-bed', 'Caminha de soneca padrão', {
        sleep: new THREE.Vector3(this.sleepAnchor.x, this.sleepSurfaceY, this.sleepAnchor.z),
        wake: this.wakeAnchor.clone()
      });
      this.registerDefaultFurniture(this.addToyBasket(-5.2, -2.15, woodMaterial, accentMaterial), 'toy-box', 'toy-box', 'Caixa de brinquedos padrão');
      const ballPit = this.createDecorationMesh('ball-pit');
      ballPit.position.set(4.45, 0, -2.25);
      this.environment.add(ballPit);
      this.registerDefaultFurniture(ballPit, 'ball-pit', 'ball-pit', 'Piscina de bolinhas padrão');
      this.registerDefaultFurniture(this.addShelf(5.35, 2.15, woodMaterial, creamMaterial), 'shelf', 'bookshelf', 'Estante padrão');
      this.registerDefaultFurniture(this.addPlayTunnel(0.2, -1.55, accentMaterial, creamMaterial), 'play-tunnel', 'play-tunnel', 'Túnel padrão');
      this.registerDefaultFurniture(this.addLowTable(2.55, 2.1, woodMaterial, creamMaterial), 'low-table', 'low-play-table', 'Mesa baixa padrão');
      this.registerDefaultFurniture(this.addCatTree(-0.8, 2.28, woodMaterial, accentMaterial, creamMaterial), 'cat-tree', 'cat-tree', 'Torre padrão');
      const scratchPost = this.createDecorationMesh('scratch-post');
      scratchPost.position.set(2.35, 0, -2.05);
      this.environment.add(scratchPost);
      this.registerDefaultFurniture(scratchPost, 'scratch-post', 'scratch-post', 'Arranhador padrão');
      this.registerDefaultFurniture(this.addPlant(5.95, -3.05, 0.92), 'plant', 'plant', 'Planta padrão');
    } else if (roomId === 'bathroom') {
      const defaults = this.addBathroom(accentMaterial, creamMaterial, woodMaterial);
      defaults.forEach((entry) => this.registerDefaultFurniture(entry.object, entry.key, entry.item, entry.label, entry.anchors || null));
    } else if (roomId === 'bathroom') {
      add(-4.45, 2.15, 2.45, 1.55);
      add(5.05, 2.75, 1.25, 1.1);
      add(4.65, -2.2, 1.7, 1.0);
      add(-0.8, -3.15, 1.6, 1.3);
      add(2.35, -2.75, 1.05, 0.9);
      add(0.95, 2.35, 1.05, 0.85);
      add(-5.65, -1.15, 0.9, 1.75);
    } else if (roomId === 'park' && !travelId) {
      this.addPark(accentMaterial, creamMaterial, woodMaterial);
    } else if (roomId === 'training') {
      this.addTraining(accentMaterial, creamMaterial, woodMaterial);
    }
    if(!travelId)this.addRoomScenery(roomId,roomSize);
    this.rebuildDefaultFurnitureObstacles();
    this.applyLighting();
    this.setWorldState(this.worldState);
    this.setDecorations(this.decorationRecords);
    this.refreshOccludableObjects?.();
  },


  configureObstacles(roomId) {
    const add = (x, z, width, depth) => this.obstacles.push({
      minX: x - width / 2,
      maxX: x + width / 2,
      minZ: z - depth / 2,
      maxZ: z + depth / 2
    });
    if (roomId === 'living') {
      add(-4.85, -2.45, 2.7, 2.0);
      add(4.95, -2.55, 2.35, 1.15);
      add(-5.8, 1.82, 2.25, 1.4);
      add(5.4, -3.35, 1.3, 1.2);
      add(5.25, 2.7, 1.8, 1.4);
      add(1.3, 2.45, 3.7, 1.95);
      add(1.25, 0.65, 1.9, 1.15);
      add(5.15, 0.35, 1.95, 0.92);
      add(6.2, 1.95, 0.85, 0.85);
    } else if (roomId === 'garden') {
      add(-6.15, -3.15, 3.2, 3.3);
      add(5.55, 2.65, 2.45, 1.45);
      add(6.15, -2.45, 2.45, 1.45);
      add(-1.35, 3.55, 2.35, 1.25);
    } else if (roomId === 'bedroom') {
      add(-4.35, -2.15, 3.9, 2.85);
      add(5.25, -3.15, 1.3, 1.2);
      add(5.45, 1.72, 2.25, 1.4);
      add(2.1, 2.7, 2.6, 1.05);
      add(-0.4, 2.35, 2.4, 1.2);
      add(4.2, 0.55, 1.75, 1.6);
      add(-5.75, 1.85, 0.85, 0.85);
    } else if (roomId === 'kitchen') {
      add(0, -3.65, 12.2, 1.45);
      add(1.4, 0.95, 4.65, 2.75);
      add(-4.6, -1.95, 2.2, 1.25);
      add(5.55, -2.55, 1.45, 1.45);
      add(4.85, 2.15, 1.9, 0.95);
      add(-5.95, 1.95, 1.55, 1.55);
    } else if (roomId === 'playroom') {
      add(-4.9, 2.15, 2.2, 1.65);
      add(-5.2, -2.15, 1.8, 1.35);
      add(4.45, -2.25, 2.15, 1.75);
      add(5.35, 2.15, 2.25, 1.4);
      add(0.2, -1.55, 2.25, 1.35);
      add(2.55, 2.1, 1.55, 1.55);
      add(-0.8, 2.28, 1.95, 1.55);
      add(2.35, -2.05, 1.1, 1.1);
      add(5.95, -3.05, 0.85, 0.85);
    } else if (roomId === 'park') {
      add(-5.45, 2.55, 2.25, 1.25);
      add(5.3, -2.25, 2.25, 1.25);
      add(0.45, 2.9, 2.4, 1.65);
      add(-0.95, -3.25, 2.2, 1.1);
      add(5.55, 3.25, 2.2, 1.1);
      add(-4.15, -1.15, 1.8, 1.8);
      add(3.1, 0.55, 3.0, 2.2);
      add(3.2, 0.65, 2.2, 1.6);
    } else if (roomId === 'training') {
      add(-6.1, -2.2, 1.8, 0.8);
      add(-3.85, -0.95, 0.8, 1.8);
      add(-1.55, -2.2, 1.8, 0.8);
      add(0.75, -0.95, 0.8, 1.8);
      add(3.05, -2.2, 1.8, 0.8);
      add(-4.45, 2.75, 1.8, 1.0);
      add(1.15, 2.85, 2.6, 0.9);
      add(5.45, 3.05, 2.3, 1.8);
      add(3.35, -3.15, 2.35, 1.2);
      add(-1.15, 2.75, 2.3, 1.1);
      add(5.65, -2.95, 2.25, 1.1);
      add(-6.45, 3.3, 1.8, 0.95);
      add(0.55, -3.55, 1.3, 1.0);
    }
  },

  sceneryMaterial(color,style,w=1,h=1) {
    const size=128, values=new Uint8Array(size*size*4);
    const field=(x,y)=>{
      let v=Math.imul(x+191,374761393)^Math.imul(y+431,668265263);
      v=Math.imul(v^(v>>>13),1274126177);
      return ((v^(v>>>16))>>>0)/4294967295;
    };
    const tau=Math.PI*2;
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
      const u=x/size,v=y/size,noise=field(x,y);
      let light=221,r=0,g=0,b=0;
      if(style==='wood'){
        const plank=Math.floor(y/16),row=y%16;
        const knot=Math.sin(tau*(u+plank*.133))*.65;
        const grain=Math.sin(tau*(v*55+.42*Math.sin(tau*3*u)+knot));
        light=215+field(plank,11)*22+grain*8+(noise-.5)*11;
        if(row<=1||((x+plank*39)%128)<=1)light-=43;
        r=9;g=2;b=-8;
      }else if(style==='bath-floor'||style==='bath-wall'){
        const wall=style==='bath-wall',tw=wall?32:64,th=wall?24:64,row=Math.floor(y/th);
        const xx=(x+(wall&&row%2?16:0))%128;
        const mortar=xx%tw<2||y%th<2;
        const rim=xx%tw===2||y%th===2;
        const tile=field(Math.floor(xx/tw)+1,row+4);
        light=mortar?178+noise*8:rim?245:217+tile*18+(noise-.5)*4;
        r=wall?2:-4;g=wall?5:0;b=wall?7:9;
      }else if(style==='tile'||style==='stone'||style==='pavers'||style==='backsplash'){
        const tw=style==='backsplash'?32:style==='pavers'?42:32;
        const th=style==='backsplash'?16:style==='pavers'?24:32;
        const row=Math.floor(y/th), xx=(x+(style==='tile'||style==='stone'?0:row%2*Math.floor(tw/2)))%128;
        const border=xx%tw<2||y%th<2;
        light=border?163+noise*12:219+field(Math.floor(xx/tw),row)*25+Math.sin(tau*(u*3+v*5))*(style==='stone'?7:2)+(noise-.5)*9;
        if(style==='backsplash'&&row%4===2&&!border){r=-4;g=8;b=11;}
        if(style==='pavers'){r=7;b=-6;}
      }else if(style==='grass'||style==='meadow'){
        const wave=.60*Math.sin(tau*(u*2.1+v*3.2))+.43*Math.cos(tau*(v*5.1-u*1.7)+Math.sin(u*9));
        const blade=field(x,(y>>1)*2)>.85;
        light=218+wave*13+(noise-.5)*18+(blade?11:-2);
        r=style==='meadow'?6:-2;g=9;b=-10;
      }else if(style==='paper'){
        const motif=Math.pow(Math.max(0,Math.sin(tau*u*8)*Math.cos(tau*v*8)),6);
        light=236+(noise-.5)*8-motif*29-(x%32===0?15:0);
        r=4;b=3;
      }else if(style==='linen'||style==='ceiling'){
        light=235+(noise-.5)*15+(x%3===0?-7:0)+(y%4===0?-5:0);
        if(style==='ceiling'&&(x%64<2||y%64<2))light-=32;
      }else if(style==='sand'||style==='snow'){
        const drift=.67*Math.sin(tau*(v*3+Math.sin(u*tau)*.37))+.33*Math.sin(tau*(v*8-u*2.4));
        const shells=style==='sand'&&field(Math.floor(x/3),Math.floor(y/3))>.975;
        light=232+drift*(style==='snow'?9:6)+(noise-.5)*(style==='snow'?8:15)+(shells?7:0);
        b=style==='snow'?9:-4;r=style==='sand'?6:0;
      }else if(style==='soil'){
        light=211+(noise-.5)*33+Math.sin(tau*u*6)*18;
        r=12;b=-12;
      }else if(style==='hay'){
        const grain=Math.sin(tau*(v*24+.14*Math.sin(u*tau*6)));
        light=219+grain*13+(noise-.5)*33+(x%13===0?14:0);
        r=12;g=3;b=-14;
      }else if(style==='water'){
        const ripple=.64*Math.sin(tau*(v*10+Math.sin(u*tau*2)*.19))+.36*Math.cos(tau*(v*4-u*.72));
        light=226+ripple*6+(noise-.5)*3;r=-7;g=3;b=9;
      }else if(style==='track'||style==='cork'){
        light=221+(noise-.5)*33+(field(x>>1,y>>1)>.85?-24:0);
        r=10;g=2;b=-5;
      }
      const i=(y*size+x)*4;
      values[i]=clamp(light+r,0,255);values[i+1]=clamp(light+g,0,255);values[i+2]=clamp(light+b,0,255);values[i+3]=255;
    }
    const tex=new THREE.DataTexture(values,size,size,THREE.RGBAFormat);
    tex.colorSpace=THREE.SRGBColorSpace;
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
    tex.magFilter=THREE.LinearFilter;tex.minFilter=THREE.LinearMipmapLinearFilter;tex.generateMipmaps=true;
    const tile=style==='grass'||style==='meadow'?5.6:style==='sand'||style==='snow'?7.0:style==='wood'?3.5:style==='bath-floor'?1.52:style==='bath-wall'?1.76:style==='tile'||style==='stone'||style==='backsplash'?2.1:style==='linen'||style==='ceiling'?2.8:4.7;
    tex.repeat.set(Math.max(1,w/tile),Math.max(1,h/tile));tex.anisotropy=2;tex.needsUpdate=true;
    return new THREE.MeshStandardMaterial({color,map:tex,roughness:style==='tile'||style==='backsplash'?.7:.96});
  },

  addRoomEnvelope(room,size,palette,wallFinish,viewRoom=room) {
    const w=size.width,d=size.depth,h=size.wallHeight,z=-d/2+.08,x=-w/2+.08;
    const shell=new THREE.Group();shell.name='room-structure-shell';this.environment.add(shell);
    const add=(a,b,c,m,i,j,k, name)=>{const p=this.box(a,b,c,m,i,j,k);p.name=name||'room-structure-detail';p.userData.excludeFromOcclusion=true;shell.add(p);return p;};
    const trim=new THREE.MeshStandardMaterial({color:['kitchen','bathroom'].includes(room)?0xf2e5d2:0xcfb493,roughness:.88});
    const tint=palette.wall;
    const windowX=ROOM_WINDOWS[viewRoom],doorX=w/2-1.38;
    const tiled=viewRoom==='bathroom'||viewRoom==='clinic';
    const wall=this.sceneryMaterial(tint,tiled?'linen':wallFinish,w,h);
    const tile=tiled?this.sceneryMaterial(0xe5eeea,'bath-wall',w,1.4):null;
    const tileSide=tiled?this.sceneryMaterial(0xe5eeea,'bath-wall',d,1.4):null;
    const low=-h*.02,high=h*.98, tiledTop=1.265;
    const holes=[{l:doorX-.79,r:doorX+.79,b:low,t:2.74}];
    if(windowX!==undefined)holes.push({l:windowX-1.34,r:windowX+1.34,b:1.447,t:3.153});
    holes.sort((a,b)=>a.l-b.l);
    const span=(l,r,b,t)=>{
      if(t-b<.001||r-l<.001)return;
      add(r-l,t-b,.22,wall,(l+r)*.5,(b+t)*.5,z,'room-structure-back-wall');
      const end=Math.min(t,tiledTop);
      if(tiled&&end>b){
        const part=add(r-l,end-b,.027,tile,(l+r)*.5,(b+end)*.5,z+.111,'room-backsplash');
        // Keep the joint spacing registered across the wall cutouts.
        const uv=part.geometry.attributes.uv;
        for(let i=0;i<uv.count;i++)uv.setXY(i,(l+w*.5+uv.getX(i)*(r-l))/w,(b+uv.getY(i)*(end-b))/1.4);
        if(t>=tiledTop) add(r-l,.052,.038,trim,(l+r)*.5,tiledTop,z+.137).castShadow=false;
      }
    };
    let xEdge=-w/2;
    for(const hole of holes){
      span(xEdge,hole.l,low,high);span(hole.l,hole.r,low,hole.b);span(hole.l,hole.r,hole.t,high);xEdge=hole.r;
    }
    span(xEdge,w/2,low,high);
    if(windowX!==undefined)this.addWindow(windowX,z+.123,palette.sky,viewRoom);
    this.addDoor(doorX,z,viewRoom);
    add(.22,h,d,wall,x,h*.48,0,'room-structure-side-wall');
    if(tiled){
      add(.027,tiledTop-low,d,tileSide,x+.111,(tiledTop+low)*.5,0,'room-side-tiling');
      add(.04,.051,d,trim,x+.135,tiledTop,0,'room-tile-cap').castShadow=false;
    }
    const baseLeft=doorX-.79+w*.5,baseRight=w*.5-doorX-.79;
    add(baseLeft,.147,.07,trim,-w*.5+baseLeft*.5,.069,z+.144);
    add(baseRight,.147,.07,trim,w*.5-baseRight*.5,.069,z+.144);
    add(.07,.147,d,trim,x+.144,.069,0);
    const top=h*.98;
    // Recessed ceiling edges; the open middle keeps the dollhouse camera unobstructed.
    const cap=this.sceneryMaterial(0xfaeedc,'ceiling',w,2.6);
    const edge=add(w,.088,1.04,cap,0,top+.019,z+.451,'room-structure-ceiling-cornice');edge.castShadow=false;
    const side=add(.94,.09,d-1.1,this.sceneryMaterial(0xf3eadc,'ceiling',2.2,d),x+.41,top+.021,.49,'room-structure-ceiling-side');side.castShadow=false;
    add(w,.118,.107,trim,0,top-.067,z+.951).castShadow=false;
    if(room==='living'||room==='bedroom'||room==='playroom'){
      const accent=new THREE.MeshStandardMaterial({color:palette.accent,roughness:.9});
      const frame=new THREE.MeshStandardMaterial({color:0x9c7963,roughness:.82});
      const count=room==='playroom'?3:2;
      const start=shell.children.length;
      for(let i=0;i<count;i++){
        const px=-w*.32+i*.71, py=room==='bedroom'?2.1+i*.27:2.52+i*.20;
        add(.56,.64,.065,frame,px,py,z+.158);
        add(.473,.548,.029,trim,px,py,z+.201);
        const art=new THREE.Mesh(new THREE.CircleGeometry(.128,24),accent);art.position.set(px,py+.058,z+.219);art.userData.excludeFromOcclusion=true;shell.add(art);
        add(.261,.025,.008,frame,px,py-.138,z+.219);
      }
      this.catalogScenery?.('wall-art',shell.children.slice(start));
    }else if(!tiled){
      const panel=this.sceneryMaterial(room==='kitchen'?0xe5e4ce:0xe0edf0,'backsplash',w*.75,1.2);
      add(w*.74,.88,.038,panel,0,.71,z+.121);
    }
  },

  addOutdoorBackdrop(theme,size,color) {
    const w=size.width,d=size.depth;
    const sky=new THREE.Group();sky.name='outdoor-scenery';this.environment.add(sky);
    const solid=(color,roughness=.94)=>new THREE.MeshStandardMaterial({color,roughness});
    if(theme==='clinic')return sky;
    const out=this.box(w+58,.14,d+49,this.sceneryMaterial(color,TRAVEL_FINISHES[theme]?.[1]||'meadow',w+58,d+49),0,-.319,-5);
    out.castShadow=false;out.receiveShadow=false;sky.add(out);
    const weatherTint=theme==='snow-trail'?0xb2c8cc:theme==='beach'?0x97bda2:0x528678;
    const shore=theme==='beach';
    const ridge=new THREE.InstancedMesh(new THREE.SphereGeometry(1,18,10),solid(shore?0x719ca0:weatherTint),shore?3:9);
    for(let i=0;i<ridge.count;i++){
      const x=shore?-20+i*22:-29+i*7.1;
      const z=shore?-d*.5-29-(i%2)*3:-d*.5-9-(i%3)*2.3;
      const sx=shore?4.1+i*1.2:4.3+(i%3),sy=shore?.70+i*.16:1.27+(i%4)*.29,sz=shore?2.3:5.3;
      ridge.setMatrixAt(i,new THREE.Matrix4().makeScale(sx,sy,sz).setPosition(x,-.20,z));
    }
    ridge.computeBoundingBox();sky.add(ridge);
    const cloudMat=new THREE.MeshBasicMaterial({color:0xfffbef});
    const clouds=new THREE.InstancedMesh(new THREE.SphereGeometry(1,14,8),cloudMat,30);
    for(let i=0;i<6;i++){
      const pivot=-21+i*7.7;
      const high=4.65+(i%3)*1.26,back=-d*.5-10.5-(i%2)*3.6;
      for(let j=0;j<5;j++){
        const scale=.84+(j%3)*.26;
        const mat=new THREE.Matrix4().makeScale(1.52*scale,.55*scale,1.08*scale)
          .setPosition(pivot+(j-2)*.94,high+Math.sin(j*Math.PI/4)*.41,back+(j%2)*.23);
        clouds.setMatrixAt(i*5+j,mat);
        clouds.setColorAt(i*5+j,new THREE.Color(j%3===0?0xe0ecf1:0xffffff));
      }
    }
    clouds.computeBoundingBox();sky.add(clouds);this.sceneryCloudMaterial=cloudMat;
    if(theme==='garden'||theme==='park'||theme==='training'){
      const tr=barkCylinder(.54,11);tr.scale(.144,1.60,.144);
      const trunks=new THREE.InstancedMesh(tr,barkMaterial(0x85664e),14);
      const crown=new THREE.InstancedMesh(lobedCrown(1),leafClusterMaterial(0xffffff),28);
      for(let i=0;i<14;i++){
        const x=(i-6.5)*(w+12)/13,z=-d*.52-1.4+(i%3)*.35,s=.78+(i%4)*.14;
        trunks.setMatrixAt(i,new THREE.Matrix4().makeScale(s,s,s).setPosition(x,.74*s,z));
        for(let j=0;j<2;j++){
          crown.setMatrixAt(i*2+j,new THREE.Matrix4().makeScale(s*(j?1.03:1.35),s*(theme==='training'?1.18:.95),s*1.1).setPosition(x+(j?.23:-.20),1.60*s+j*.43,z));
          crown.setColorAt(i*2+j,new THREE.Color([0x789864,0x86a775,0x608f72,0xa5b876][(i+j)%4]));
        }
      }
      trunks.computeBoundingBox();crown.computeBoundingBox();sky.add(trunks,crown);
      if(this.catalogScenery) this.catalogScenery('backdrop-tree', [trunks,crown,crown], [1,2,3]);
    }
    if(theme==='training'){
      const marks=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,.054),new THREE.MeshBasicMaterial({color:0xe2cfaa}),24);
      for(let i=0;i<24;i++){
        const mat=new THREE.Matrix4().makeRotationX(-Math.PI/2);
        mat.setPosition(-7.5+(i%12)*1.36,.004,i<12?5.47:6.32);marks.setMatrixAt(i,mat);
      }
      marks.computeBoundingBox();sky.add(marks);
    }
    return sky;
  },

  box(width, height, depth, material, x, y, z) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  },

  softFurnitureBox(width, height, depth, radius, material, x, y, z) {
    const half = [width / 2, height / 2, depth / 2];
    const r = Math.min(radius, ...half.map((size) => size * 0.9));
    const core = half.map((size) => size - r);
    const stops = half.map((h) => [-h, -h + r, 0, h - r, h]);
    const geometry = new THREE.BoxGeometry(2, 2, 2, 4, 4, 4);
    const position = geometry.attributes.position, normal = geometry.attributes.normal;
    const at = (axis, value) => stops[axis][Math.round((value + 1) * 2)];
    for (let i = 0; i < position.count; i += 1) {
      const p = [at(0, position.getX(i)), at(1, position.getY(i)), at(2, position.getZ(i))];
      const inset = p.map((value, axis) => clamp(value, -core[axis], core[axis]));
      const delta = p.map((value, axis) => value - inset[axis]);
      const length = Math.hypot(...delta) || 1;
      const n = delta.map((value) => value / length);
      position.setXYZ(i, ...inset.map((value, axis) => value + n[axis] * r));
      normal.setXYZ(i, ...n);
    }
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    return mesh;
  },

  furnitureFeet(coords, height, radius, material) {
    const feet = new THREE.InstancedMesh(new THREE.CylinderGeometry(radius, radius * 0.67, height, 8), material, coords.length);
    coords.forEach(([x, z], i) => feet.setMatrixAt(i, new THREE.Matrix4().makeTranslation(x, height / 2, z)));
    feet.instanceMatrix.needsUpdate = true;
    feet.computeBoundingBox();
    feet.castShadow = feet.receiveShadow = true;
    return feet;
  },
  addSisalColumn(group, x, z, bottom, top, radius, rope, core, trim) {
    const height=top-bottom;
    const column=new THREE.Mesh(new THREE.CylinderGeometry(radius*.96,radius*.98,height,16),rope);
    column.position.set(x,bottom+height/2,z);group.add(column);
    const coils=new THREE.InstancedMesh(new THREE.TorusGeometry(radius*.935,.009,5,16),trim,Math.floor(height/.028));
    for(let i=0;i<coils.count;i++){
      const m=new THREE.Matrix4().makeRotationX(Math.PI/2);
      m.setPosition(x,bottom+.015+i*.028,z);coils.setMatrixAt(i,m);
    }
    coils.computeBoundingBox();group.add(coils);
    for(const y of [bottom+.018,top-.017]){
      const cap=new THREE.Mesh(new THREE.CylinderGeometry(radius*1.065,radius*1.065,.041,18),core);
      cap.position.set(x,y,z);group.add(cap);
    }
  },

  roundedRug(width, depth, color, bath=false) {
    const group=new THREE.Group();group.position.y=.03;
    const fiber=new THREE.MeshStandardMaterial({color,roughness:1});
    const trim=fiber.clone();trim.color.multiplyScalar(.88);
    const seam=fiber.clone();seam.color.lerp(new THREE.Color(0xfff3e1),.42);
    const ellipse=(mesh)=>{mesh.scale.set(width/2,1,depth/2);mesh.receiveShadow=true;group.add(mesh);};
    ellipse(new THREE.Mesh(new THREE.LatheGeometry([[0,-.024],[.97,-.024],[1,-.015],[1,.006],[.979,.019],[.952,.023],[0,.023]].map(([r,h])=>new THREE.Vector2(r,h)),56),fiber));
    for(const [inner,outer,mat] of [[.952,.982,trim],[.881,.892,seam]]){
      const ring=new THREE.Mesh(new THREE.RingGeometry(inner,outer,56),mat);
      ring.rotation.x=-Math.PI/2;ring.position.y=.024;ellipse(ring);
      // The ring starts in XY, so scale its local axes before rotation.
      ring.scale.set(width/2,depth/2,1);
    }
    const stitchMat=seam.clone();stitchMat.color.multiplyScalar(bath?1:.91);
    const count=bath?10:48;
    const stitches=new THREE.InstancedMesh(new THREE.SphereGeometry(1,6,4),stitchMat,count);
    for(let i=0;i<count;i++){
      const a=i*2*Math.PI/count;
      const m=new THREE.Matrix4();
      if(bath)m.makeScale(.011,.008,.21).setPosition((i-4.5)*width*.071,.024,0);
      else m.makeRotationY(-a).scale(new THREE.Vector3(.035,.004,.012)).setPosition(width*.465*Math.cos(a),.047,depth*.465*Math.sin(a));
      stitches.setMatrixAt(i,m);
    }
    // Ellipse top is group-local Y=.023; keep stitches embedded there.
    if(!bath){
      const m=new THREE.Matrix4();
      for(let i=0;i<count;i++){stitches.getMatrixAt(i,m);m.elements[13]=.024;stitches.setMatrixAt(i,m);}
    }
    stitches.computeBoundingBox();stitches.receiveShadow=true;group.add(stitches);
    return group;
  },

  addBed(x, z, accent, cream, scale = 1) {
    const bed = new THREE.Group();
    bed.position.set(x, 0, z);
    bed.scale.setScalar(scale);
    bed.add(this.softFurnitureBox(2.0, 0.3, 1.35, 0.1, accent, 0, 0.15, 0));
    bed.add(this.softFurnitureBox(1.55, 0.22, 0.9, 0.1, cream, 0.12, 0.39, 0.02));
    const pillow = this.softFurnitureBox(0.55, 0.19, 0.7, 0.1, cream, -0.47, 0.515, 0.02);
    pillow.rotation.z = -0.095;
    bed.add(pillow);
    this.environment.add(bed);
    this.sleepAnchor = new THREE.Vector3(x - 0.08 * scale, 0, z + 0.02 * scale);
    this.sleepSurfaceY = 0.52 * scale;
    this.wakeAnchor = new THREE.Vector3(x + 1.35 * scale + 0.45, 0, z + 0.85 * scale + 0.55);
    this.sleepYaw = -Math.PI / 2;
    return bed;
  },

  addBowls(x, z, accent, cream) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    const bowlSet = [];
    group.add(this.softFurnitureBox(1.97,.022,.94,.009,new THREE.MeshStandardMaterial({color:0xb98c67,roughness:.82}),.525,.008,0));
    for (let i = 0; i < 2; i += 1) {
      const bowlGroup = new THREE.Group();
      bowlGroup.position.set(i * 1.05, 0.02, 0);
      const shell = new THREE.Mesh(this.bowlShellGeometry(.42,.22), i ? cream : accent);
      shell.castShadow = true;
      shell.receiveShadow = true;
      const rim = new THREE.Mesh(
        new THREE.TorusGeometry(0.38, 0.035, 10, 32),
        new THREE.MeshStandardMaterial({ color: i ? 0xf7ebcf : 0xffd9a3, roughness: 0.75 })
      );
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.218;
      bowlGroup.add(shell, rim);

      const contentGroup = new THREE.Group();
      contentGroup.position.set(0, 0.126, 0);
      contentGroup.visible = false;
      bowlGroup.add(contentGroup);
      bowlSet.push({ bowlGroup,contentGroup,radius:.42,height:.22 });
      group.add(bowlGroup);
    }
    this.environment.add(group);
    group.userData.feedingCenters=[0,1.05];
    group.userData.feedingEntries={food:bowlSet[0],water:bowlSet[1]};
    this.addFeedingPreview(group,[0,1.05],.42,.02,.22);
    this.bowls.food = bowlSet[0];
    this.bowls.water = bowlSet[1];
    this.feedAnchor = new THREE.Vector3(x, 0, z);
    this.feedApproach = new THREE.Vector3(x + 0.5, 0, z + 1.12);
    return group;
  },

  addFeedingPreview(group, centers, r, base, h) {
    const scene=new THREE.Group();scene.visible=false;
    scene.userData.furnitureRayThrough=true;group.add(scene);
    const water=new THREE.Mesh(new THREE.CylinderGeometry(r*.66,r*.64,.014,26),new THREE.MeshPhysicalMaterial({color:0x80c7dc,roughness:.18,clearcoat:.6}));
    water.position.set(centers[1],base+h*.56,0);scene.add(water);
    const ripple=new THREE.Mesh(new THREE.RingGeometry(r*.57,r*.64,26),new THREE.MeshBasicMaterial({color:0xdaf8fa,transparent:true,opacity:.82,depthWrite:false}));
    ripple.rotation.x=-Math.PI/2;ripple.position.set(centers[1],base+h*.56+.012,0);scene.add(ripple);
    const pieces=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1,0),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.95}),14);
    pieces.frustumCulled=false;scene.add(pieces);
    for(let i=0;i<14;i++)pieces.setColorAt(i,new THREE.Color([0xa87549,0xd6a571,0xb5875f][i%3]));
    const ix=(group.userData.furnitureEffects??=[]).push({type:'bowls',scene,water,ripple,pieces,centers,r,base,h})-1;
    (group.userData.furnitureClips??=[]).push({name:'Agua e comida nas tigelas',interactive:false,effect:ix,targets:[]});
  },

  getFeedingStation(foodId='meal') {
    const key=foodId==='water'?'water':'food';
    const groups=[...(this.defaultFurnitureObjects||[]),...(this.decorationGroup?.children||[])];
    for(const group of groups){
      if(!group.visible||group.userData.defaultFurnitureStored)continue;
      const contents=group.userData.feedingEntries?.[key];
      if(!contents)continue;
      const target=this.furnitureSemanticEntries(group,this.roomId).find(e=>e.type===key);
      if(target)return {contents,target};
    }
    return null;
  },

  clearBowlContents() {
    new Set([this.bowls.food,this.bowls.water,this.foodDisplay?.entry]).forEach((entry) => {
      if (!entry?.contentGroup) return;
      while (entry.contentGroup.children.length) {
        const child = entry.contentGroup.children[0];
        entry.contentGroup.remove(child);
        this.disposeObject(child);
      }
      entry.contentGroup.visible = false;
      entry.contentGroup.scale.setScalar(1);
      entry.contentGroup.userData.feedingWater=null;
    });
    this.foodDisplay = null;
  },

  showBowlContents(foodId) {
    this.clearBowlContents();
    const key = foodId === 'water' ? 'water' : 'food';
    const entry=this.getFeedingStation(foodId)?.contents||this.bowls[key];
    if(!entry?.contentGroup)return;
    const group=entry.contentGroup,sc=(entry.radius||.42)/.42;
    if (foodId === 'water') {
      const surface = new THREE.Mesh(
        new THREE.CylinderGeometry(.26*sc,.22*sc,.027*sc,28),
        new THREE.MeshPhysicalMaterial({ color: 0x9edff6, transparent: true, opacity: 0.88, roughness: 0.08, transmission: 0.28 })
      );
      surface.position.y = 0.0;
      group.add(surface);
      const rings=[];
      for(let i=0;i<2;i++){
        const wave=new THREE.Mesh(new THREE.RingGeometry(.177*sc,.185*sc,25),new THREE.MeshBasicMaterial({color:0xdcf6f8,opacity:0,transparent:true,depthWrite:false}));
        wave.rotation.x=-Math.PI/2;wave.position.set(.028*sc,(.018+i*.001)*sc,.055*sc);wave.renderOrder=2;group.add(wave);rings.push(wave);
      }
      group.userData.feedingWater={surface,rings,sc};
    } else {
      const color = foodId === 'treat' ? 0xffc36b : foodId === 'snack' ? 0xd39a59 : 0x9f7b57;
      for (let i = 0; i < 10; i += 1) {
        const kibble = new THREE.Mesh(
          new THREE.DodecahedronGeometry(randomBetween(.035,.055)*sc,0),
          new THREE.MeshStandardMaterial({ color, roughness: 0.9 })
        );
        const a=randomBetween(0,Math.PI*2),r=.189*sc*Math.sqrt(randomBetween(0,1));
        kibble.position.set(Math.cos(a)*r,randomBetween(-.008,.024)*sc,Math.sin(a)*r);
        kibble.rotation.set(randomBetween(0, 1), randomBetween(0, 1), randomBetween(0, 1));
        group.add(kibble);
      }
      if (foodId === 'meal') {
        for (let i = 0; i < 3; i += 1) {
          const garnish = new THREE.Mesh(
            new THREE.SphereGeometry(.04*sc,8,7),
            new THREE.MeshStandardMaterial({ color: i % 2 ? 0x8bc46f : 0xe6a366, roughness: 0.8 })
          );
          garnish.position.set(randomBetween(-.13,.13)*sc,.025*sc,randomBetween(-.13,.13)*sc);
          group.add(garnish);
        }
      }
    }
    group.visible = true;
    group.scale.setScalar(1);
    group.userData.foodPieces=foodId==='water'?null:group.children.map(o=>({o,y:o.position.y}));
    this.foodDisplay = { foodId, entry };
  },

  getFeedApproach(foodId = 'meal') {
    const entry=this.getFeedingStation(foodId)?.target||this.getSemanticEnvironmentObjects?.().find(x=>x.type===(foodId==='water'?'water':'food') && x.approach?.length===2);
    const desired=entry ? new THREE.Vector3(entry.approach[0],0,entry.approach[1]) : this.feedApproach.clone();
    return this.findSafePetPosition?.(desired, this.currentPet, { interaction: true }) || this.findSafePosition(desired);
  },

  async playEatingSequence(foodId, duration = 1800) {
    const pet = this.currentPet;
    if (!pet) return;
    this.clearMovementPath();
    pet.stage.position.copy(this.getFeedApproach(foodId));
    const entry=this.getFeedingStation(foodId)?.target||this.getSemanticEnvironmentObjects?.().find(x=>x.type===(foodId==='water'?'water':'food') && x.interaction?.length===2);
    const bowlPoint=entry ? new THREE.Vector3(entry.interaction[0],0,entry.interaction[1]) : this.feedAnchor.clone();
    pet.controller.play('idle', { fade: 0.2, force: true, timeScale: 1.08 });
    pet.modelHolder.rotation.y = Math.atan2(bowlPoint.x - pet.stage.position.x, bowlPoint.z - pet.stage.position.z);
    this.eatingState = { foodId, timeLeft: duration / 1000, total: duration / 1000, elapsed: 0, bowlPoint };
    await new Promise((resolve) => setTimeout(resolve, duration));
    this.eatingState = null;
    pet.model.position.copy(pet.baseModelPosition);
    pet.model.rotation.copy(pet.baseModelRotation);
    this.clearBowlContents();
  },

  addShelf(x, z, wood, cream) {
    const shelf = new THREE.Group();
    shelf.position.set(x, 0, z);
    for (const y of [0.9, 1.8]) shelf.add(this.softFurnitureBox(1.4, 0.18, 0.55, 0.022, wood, 0, y, 0));
    for (const side of [-1, 1]) shelf.add(this.softFurnitureBox(0.15, 2.05, 0.55, 0.031, wood, side * 0.62, 1.025, 0));
    const perchBase = this.softFurnitureBox(1.9, 0.16, 0.98, 0.038, wood, 0, 2.1, 0.12);
    const perchCushion = this.softFurnitureBox(1.72, 0.08, 0.84, 0.028, cream, 0, 2.19, 0.12);
    perchBase.name = 'shelf-perch-base';
    perchCushion.name = 'shelf-perch-surface';
    shelf.add(perchBase, perchCushion);
    const books = [
      [-0.43, 0.16, 0.48, 0xba716a], [-0.22, 0.19, 0.59, 0x679495],
      [0.04, 0.22, 0.43, 0xa181a7], [0.32, 0.24, 0.54, 0xc3965a]
    ];
    const bookUnit = new THREE.BoxGeometry(1, 1, 1);
    const covers = new THREE.InstancedMesh(bookUnit, new THREE.MeshStandardMaterial({ roughness: 0.84 }), books.length * 3);
    const leaves = new THREE.InstancedMesh(bookUnit, cream, books.length);
    const shape = new THREE.Object3D();
    books.forEach(([bx, w, h, color], i) => {
      for (const [j, dx, dz, width, depth] of [
        [0, -w / 2 + 0.012, 0, 0.024, 0.31],
        [1, w / 2 - 0.012, 0, 0.024, 0.31],
        [2, 0, 0.138, w - 0.025, 0.034]
      ]) {
        shape.position.set(bx + dx, 0.99 + h / 2, 0.04 + dz);
        shape.scale.set(width, h, depth);
        shape.updateMatrix();
        covers.setMatrixAt(i * 3 + j, shape.matrix);
        covers.setColorAt(i * 3 + j, new THREE.Color(color));
      }
      shape.position.set(bx, 0.99 + h / 2 - 0.003, 0.023);
      shape.scale.set(w - 0.043, h - 0.036, 0.274);
      shape.updateMatrix();
      leaves.setMatrixAt(i, shape.matrix);
    });
    for (const batch of [covers, leaves]) {
      batch.instanceMatrix.needsUpdate = true;
      batch.computeBoundingBox();
      batch.castShadow = batch.receiveShadow = true;
    }
    covers.instanceColor.needsUpdate = true;
    shelf.add(covers, leaves);
    this.environment.add(shelf);
    return shelf;
  },

  addWindow(x,z,skyColor=0xb4d3dc,place=this.roomId||'living'){
    const frame=new THREE.Group();
    frame.name='room-window';frame.position.set(x,2.3,z);this.environment.add(frame);
    const canvas=document.createElement('canvas');canvas.width=384;canvas.height=192;
    const ctx=canvas.getContext('2d');
    const texture=new THREE.CanvasTexture(canvas);
    texture.colorSpace=THREE.SRGBColorSpace;texture.minFilter=THREE.LinearFilter;texture.generateMipmaps=false;
    const pane=(w,h,z,m)=>{
      const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);
      mesh.position.z=z;mesh.userData.excludeFromOcclusion=true;frame.add(mesh);return mesh;
    };
    const vista=pane(2.70,1.73,-.18,new THREE.MeshBasicMaterial({map:texture,side:THREE.DoubleSide}));
    vista.name='window-outdoor-view';
    const glass=pane(2.64,1.67,.026,new THREE.MeshBasicMaterial({
      color:skyColor,transparent:true,opacity:.11,depthWrite:false,side:THREE.DoubleSide
    }));
    glass.userData.furnitureRayThrough=true;glass.renderOrder=2;glass.name='window-clear-glass';
    const paint=new THREE.MeshStandardMaterial({color:0xf6e6ca,roughness:.76});
    const wood=new THREE.MeshStandardMaterial({color:0x9a7c63,roughness:.87});
    frame.add(this.box(2.94,.13,.37,wood,0,-.911,-.029));
    frame.add(this.box(2.84,.143,.27,paint,0,.903,-.034));
    for(const sx of [-1,1])frame.add(this.box(.131,1.92,.266,paint,sx*1.403,0,-.034));
    frame.add(this.box(.072,1.716,.095,paint,0,0,.029));
    frame.add(this.box(2.70,.065,.095,paint,0,-.017,.029));
    const reflections=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.11,depthWrite:false});
    for(const x0 of [-.99,.36]){
      const mesh=new THREE.Mesh(new THREE.PlaneGeometry(.06,.59),reflections);
      mesh.position.set(x0,.44,.075);mesh.rotation.z=-.53;mesh.renderOrder=3;
      mesh.userData.furnitureRayThrough=true;frame.add(mesh);
    }
    const windowView={type:'window-view',ctx,texture,place,time:0,frame:-1};
    frame.userData.furnitureEffects=[windowView];
    frame.userData.furnitureClips=WINDOW_PREVIEWS.map((p,program)=>({name:p.name,interactive:false,effect:0,program,targets:[]}));
    this.windowView=windowView;
    this.updateWindowView(true);
    this.catalogScenery?.('window',[frame]);
    return frame;
  },

  updateWindowView(force=false){
    const view=this.windowView;
    if(!view?.ctx)return;
    const phase=this.dayPhase||'day',weather=this.worldState?.weather||'clear',season=this.worldState?.season||'spring';
    const k=phase+':'+weather+':'+season;
    if(force||view.key!==k){view.time=0;view.key=k;}
    drawWindowView(view.ctx,view.time,{phase,weather,season,place:view.place});
    view.texture.needsUpdate=true;
  },

  addLamp(x, z, accent, cream) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);

    const baseMaterial = new THREE.MeshStandardMaterial({ color: 0xf1e3cf, roughness: 0.42, metalness: 0.08 });
    const metalMaterial = new THREE.MeshStandardMaterial({ color: 0xb77a52, roughness: 0.34, metalness: 0.24 });
    const shadeMaterial = new THREE.MeshStandardMaterial({ color: 0xfff5e8, roughness: 0.76, emissive: 0xffd9a2, emissiveIntensity: 0.08, side: THREE.DoubleSide });
    const accentRing = new THREE.MeshStandardMaterial({ color: 0xe5b794, roughness: 0.5, metalness: 0.06 });

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.42, 0.12, 22), baseMaterial);
    base.position.y = 0.06;
    base.castShadow = true;
    base.receiveShadow = true;
    group.add(base);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 1.58, 18), metalMaterial);
    stem.position.y = 0.91;
    stem.castShadow = true;
    group.add(stem);

    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.028, 10, 26), accentRing);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 1.55;
    group.add(collar);

    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.62, 0.72, 26, 1, true), shadeMaterial);
    shade.position.y = 1.9;
    shade.castShadow = true;
    shade.receiveShadow = true;
    group.add(shade);

    const diffuser = new THREE.Mesh(
      new THREE.SphereGeometry(0.17, 18, 14),
      new THREE.MeshStandardMaterial({ color: 0xffefc8, emissive: 0xffc978, emissiveIntensity: 0.18, roughness: 0.45 })
    );
    diffuser.position.y = 1.72;
    diffuser.scale.set(1, 0.78, 1);
    group.add(diffuser);

    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.065, 14, 10), accentRing);
    finial.position.y = 2.3;
    finial.castShadow = true;
    group.add(finial);

    this.addLampEffect(group,shade,diffuser,[0,1.71,0],'Acender luminária');
    this.environment.add(group);
    return group;
  },

  addLampEffect(group,shade,bulb,pos,label='Acender abajur',tint=0xffce88){
    shade.material=shade.material.clone();bulb.material=bulb.material.clone();
    shade.material.emissive.setHex(tint);shade.material.emissiveIntensity=.025;
    bulb.material.emissive.setHex(tint);bulb.material.emissiveIntensity=.055;
    const point=new THREE.PointLight(tint,0,4.0,2);
    point.position.fromArray(pos);point.visible=false;group.add(point);
    const switchMesh=new THREE.Mesh(new THREE.SphereGeometry(.025,12,8),new THREE.MeshBasicMaterial({color:0x6e6a5f}));
    switchMesh.position.set(pos[0]+.078,Math.max(.18,pos[1]-.22),pos[2]+.058);
    group.add(switchMesh);
    const ix=(group.userData.furnitureEffects??=[]).push({type:'lamp',shade,bulb,point,switchMesh,phase:0})-1;
    (group.userData.furnitureClips??=[]).push({name:label,targets:[],effect:ix});
  },

  addBedsideLamp(x,z){
    const group=new THREE.Group();group.name='bedside-lamp';group.position.set(x,0,z);this.environment.add(group);
    const timber=this.sceneryMaterial(0xb59170,'wood',.8,.64);
    const teal=new THREE.MeshStandardMaterial({color:0x78918f,roughness:.60});
    const gold=new THREE.MeshStandardMaterial({color:0xc79e69,metalness:.46,roughness:.35});
    const cloth=new THREE.MeshStandardMaterial({color:0xffebd0,side:THREE.DoubleSide,roughness:.79});
    for(const xx of [-.27,.27])for(const zz of [-.24,.24])group.add(this.box(.074,.55,.074,timber,xx,.275,zz));
    group.add(this.softFurnitureBox(.68,.073,.60,.017,timber,0,.581,0),this.softFurnitureBox(.61,.205,.54,.021,teal,0,.457,0));
    group.add(this.box(.158,.031,.04,gold,0,.476,.29));
    const stem=new THREE.Mesh(new THREE.CylinderGeometry(.042,.080,.25,16),gold);stem.position.y=.79;group.add(stem);
    const plate=new THREE.Mesh(new THREE.CylinderGeometry(.13,.15,.048,18),teal);plate.position.y=.64;group.add(plate);
    const shade=new THREE.Mesh(new THREE.CylinderGeometry(.145,.238,.26,22,1,true),cloth);shade.position.y=1.018;group.add(shade);
    const bulb=new THREE.Mesh(new THREE.SphereGeometry(.080,16,10),cloth);bulb.position.y=.945;group.add(bulb);
    for(const [r,y] of [[.147,1.15],[.238,.888]]){
      const hem=new THREE.Mesh(new THREE.TorusGeometry(r,.011,8,24),gold);hem.rotation.x=Math.PI/2;hem.position.y=y;group.add(hem);
    }
    this.addLampEffect(group,shade,bulb,[0,.92,0]);
    this.catalogScenery?.('bedside-lamp',[group]);
    this.obstacles.push({minX:x-.35,maxX:x+.35,minZ:z-.32,maxZ:z+.32,defaultFurniture:false});
    return group;
  },

  addDoor(x,z,place='living'){
    const group=new THREE.Group();group.name='doorway-'+place;group.position.set(x,0,z);this.environment.add(group);
    const leafMat=this.sceneryMaterial(place==='clinic'?0xb0cbbf:0xbe956c,'wood',1.55,2.75);
    const frameMat=new THREE.MeshStandardMaterial({color:0xe0cbad,roughness:.75});
    const edge=new THREE.MeshStandardMaterial({color:0xa7825f,roughness:.88});
    const brass=new THREE.MeshStandardMaterial({color:0xc69a55,metalness:.56,roughness:.27});
    const panel=new THREE.MeshStandardMaterial({color:place==='clinic'?0x7ea39b:0xa77858,roughness:.73});
    const add=(target,w,h,d,xx,yy,zz,m)=>{const obj=this.softFurnitureBox(w,h,d,Math.min(.022,h*.20),m,xx,yy,zz);target.add(obj);return obj;};
    const portalCanvas=document.createElement('canvas');portalCanvas.width=216;portalCanvas.height=384;
    const pctx=portalCanvas.getContext('2d');
    if(pctx)drawDoorView(pctx,0,{phase:place==='bedroom'?'sunset':'day',weather:'clear',place});
    const texture=new THREE.CanvasTexture(portalCanvas);texture.colorSpace=THREE.SRGBColorSpace;texture.minFilter=THREE.LinearFilter;texture.generateMipmaps=false;
    const view=new THREE.Mesh(new THREE.PlaneGeometry(1.56,2.72),new THREE.MeshBasicMaterial({map:texture,side:THREE.DoubleSide}));
    view.name='door-painted-vista';view.position.set(0,1.35,-.171);group.add(view);
    view.userData.furnitureRayThrough=true;
    for(const side of [-1,1]){
      add(group,.142,2.82,.282,side*.792,1.405,0,frameMat);
      add(group,.039,2.74,.083,side*.724,1.372,.093,edge);
    }
    add(group,1.73,.139,.282,0,2.754,0,frameMat);
    add(group,1.65,.044,.374,0,.026,.062,edge);
    const hinge=new THREE.Group();hinge.name='door-pivot';hinge.position.set(-.721,.054,.071);group.add(hinge);
    const hw=1.437;
    add(hinge,hw,2.62,.128,hw*.5,1.311,0,leafMat);
    for(const y of [.61,1.89]){
      add(hinge,1.12,.81,.035,hw*.5,y,.073,frameMat);
      add(hinge,1.027,.712,.023,hw*.5,y,.096,panel);
      add(hinge,.924,.628,.016,hw*.5,y,.110,leafMat);
    }
    for(const y of [.44,1.36,2.23]){
      const pin=new THREE.Mesh(new THREE.CylinderGeometry(.027,.027,.164,12),brass);pin.position.set(-.011,y,.091);hinge.add(pin);
      add(hinge,.101,.119,.025,.033,y,.081,brass);
    }
    add(hinge,.151,.228,.024,1.226,1.28,.082,brass);
    const handle=new THREE.Mesh(new THREE.SphereGeometry(.057,15,11),brass);
    handle.position.set(1.228,1.305,.134);handle.scale.z=.66;hinge.add(handle);
    const portal={ctx:pctx,texture,place,hinge,time:0,key:null};
    group.userData.doorView=portal;(this.doorViews??=[]).push(portal);
    group.userData.furnitureClips=[{name:'Abrir e fechar porta',targets:[['door-pivot','y',-1.27]]}];
    this.catalogScenery?.('door',[group]);return group;
  },

  stepDoorViews(delta,reduced=false){
    if(!this.doorViews?.some(v=>Math.abs(v.hinge.rotation.y)>.15))return;
    this.doorViewClock=(this.doorViewClock||0)+delta;
    if(this.doorViewClock<.13)return;
    const step=this.doorViewClock;this.doorViewClock=0;
    const phase=this.dayPhase||'day',weather=this.worldState?.weather||'clear',season=this.worldState?.season||'spring';
    for(const door of this.doorViews){
      if(!door.ctx||Math.abs(door.hinge.rotation.y)<.15)continue;
      const key=phase+':'+weather+':'+season;
      if(reduced&&key===door.key)continue;
      door.key=key;if(!reduced)door.time=(door.time+step)%360;
      drawDoorView(door.ctx,door.time,{phase,weather,season,place:door.place});door.texture.needsUpdate=true;
    }
  },

  addToyBasket(x, z) {
    const group=this.createDecorationMesh('toy-box');
    group.scale.set(1.34,1.40,1.36);
    group.position.set(x,0,z);
    this.environment.add(group);
    return group;
  },

  addSofa(x,z,accent,cream,scale=1,attach=true) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    group.scale.setScalar(scale);

    const upholstery=new THREE.MeshStandardMaterial({color:0xa79786,roughness:.96});
    const footMat=new THREE.MeshStandardMaterial({color:0x614a3d,roughness:.82});
    const B=(...args)=>this.softFurnitureBox(...args);
    group.add(B(2.84,.257,1.17,.079,upholstery,0,.226,0),
      B(2.82,.842,.265,.109,upholstery,0,.653,-.458));
    for(const x of [-1.264,1.264])group.add(B(.298,.525,1.071,.104,upholstery,x,.435,.009));
    for(const x of [-.872,0,.872]){
      group.add(B(.845,.181,.826,.081,upholstery,x,.423,.046));
      const back=B(.835,.494,.17,.065,upholstery,x,.735,-.296);
      back.rotation.x=.15;group.add(back);
      group.add(B(.81,.018,.027,.008,upholstery,x,.439,.457));
    }
    group.add(this.furnitureFeet([[-1.112,-.429],[-1.112,.429],[1.112,-.429],[1.112,.429]],.113,.051,footMat));
    if(attach)this.environment.add(group);
    return group;
  },

  addCoffeeTable(x, z, wood) {
    const top = new THREE.MeshStandardMaterial({ color: 0xf5e6d1, roughness: 0.72 });
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    group.add(this.softFurnitureBox(1.55, 0.12, 0.95, 0.028, top, 0, 0.64, 0));
    group.add(this.softFurnitureBox(1.15, 0.08, 0.72, 0.028, wood, 0, 0.37, 0));
    group.add(this.furnitureFeet([[-0.55, -0.33], [-0.55, 0.33], [0.55, -0.33], [0.55, 0.33]], 0.61, 0.052, wood));
    this.environment.add(group);
    return group;
  },

  createPottedPlant(potColor=0xd49e73, compact=false) {
    const group=new THREE.Group();
    const terracotta=new THREE.MeshStandardMaterial({color:potColor,roughness:.86});
    const clayRim=terracotta.clone();clayRim.color.lerp(new THREE.Color(0xffebcf),.29);
    const soil=new THREE.MeshStandardMaterial({color:0x58432f,roughness:1});
    const leafMaterial=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.86,side:THREE.DoubleSide});
    const stemMaterial=new THREE.MeshStandardMaterial({color:0x5c8050,roughness:.95});
    const outline=[[0,.025],[.225,.025],[.25,.05],[.312,.39],[.328,.425],[.326,.448],[.287,.448],[.265,.414],[.212,.09],[0,.09]];
    group.add(new THREE.Mesh(new THREE.LatheGeometry(outline.map(([r,y])=>new THREE.Vector2(r,y)),24),terracotta));
    const saucer=new THREE.Mesh(this.bowlShellGeometry(.362,.057),clayRim);group.add(saucer);
    const lip=new THREE.Mesh(new THREE.TorusGeometry(.310,.018,8,28),clayRim);lip.rotation.x=-Math.PI/2;lip.position.y=.433;group.add(lip);
    const dirt=new THREE.Mesh(new THREE.CylinderGeometry(.270,.26,.035,22),soil);dirt.position.y=.379;group.add(dirt);
    const stalk=new THREE.Group();stalk.name='folhagem';stalk.position.y=.394;group.add(stalk);
    const targets=[[.25,.30,.14],[-.24,.42,.15],[-.14,.52,-.22],[.24,.57,-.14],[.07,.69,.17],[-.09,.75,-.08],[.025,.87,-.022]];
    const stem=new THREE.InstancedMesh(new THREE.CylinderGeometry(.011,.016,1,7),stemMaterial,targets.length+1);
    const geom=new THREE.BufferGeometry();
    geom.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,-.31,.31,.06,-.46,.63,.09,-.27,.84,.045,0,1,0,.27,.84,.045,.46,.63,.09,.31,.31,.06,0,.54,.16],3));
    geom.setIndex([0,1,8,1,2,8,2,3,8,3,4,8,4,5,8,5,6,8,6,7,8,7,0,8]);geom.computeVertexNormals();
    const leaves=new THREE.InstancedMesh(geom,leafMaterial,targets.length);
    const dummy=new THREE.Object3D(), up=new THREE.Vector3(0,1,0);
    const rod=(i,a,b)=>{const dir=b.clone().sub(a);dummy.position.copy(a).lerp(b,.5);dummy.quaternion.setFromUnitVectors(up,dir.clone().normalize());dummy.scale.set(1,dir.length(),1);dummy.updateMatrix();stem.setMatrixAt(i,dummy.matrix);};
    rod(0,new THREE.Vector3(),new THREE.Vector3(.015,.76,0));
    targets.forEach(([x,y,z],i)=>{
      const a=new THREE.Vector3(.009,y*.61,0),b=new THREE.Vector3(x,y,z);rod(i+1,a,b);
      dummy.position.copy(b);
      dummy.quaternion.setFromUnitVectors(up,new THREE.Vector3(x*1.7,.36,z*1.7).normalize());
      const length=.28+(i%3)*.026;dummy.scale.set(length,length,.33);dummy.updateMatrix();
      leaves.setMatrixAt(i,dummy.matrix);leaves.setColorAt(i,new THREE.Color([0x538663,0x7cad68,0x458068,0x98bc6d][i%4]));
    });
    for(const m of [stem,leaves]){m.computeBoundingBox();m.castShadow=true;stalk.add(m);}
    group.userData.furnitureClips=[{name:'Folhas ao vento',targets:[['folhagem','z',.095]],interactive:false}];
    if(compact)group.scale.set(.94,.75,.94);
    return group;
  },

  addPlant(x, z, scale=1) {
    const group=this.createPottedPlant();
    group.position.set(x,0,z);group.scale.setScalar(scale);
    this.environment.add(group);return group;
  },

  addMediaConsole(x, z, wood, cream, accent, attach = true) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    const panels = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), wood, 4);
    const panel = new THREE.Object3D();
    [[0.12, 0.70, 0.63, -0.83, 0.40, 0], [0.12, 0.70, 0.63, 0.83, 0.40, 0],
      [1.57, 0.70, 0.07, 0, 0.40, -0.278], [1.58, 0.11, 0.63, 0, 0.106, 0]]
      .forEach(([w, h, depth, px, py, pz], i) => {
        panel.scale.set(w, h, depth);
        panel.position.set(px, py, pz);
        panel.updateMatrix();
        panels.setMatrixAt(i, panel.matrix);
      });
    panels.instanceMatrix.needsUpdate = true;
    panels.computeBoundingBox();
    panels.castShadow = panels.receiveShadow = true;
    const graphite = new THREE.MeshStandardMaterial({ color: 0x4e424d, roughness: 0.72 });
    const display = new THREE.MeshStandardMaterial({ color: 0x3c5668, roughness: 0.25 });
    group.add(panels, this.softFurnitureBox(1.8, 0.15, 0.65, 0.025, wood, 0, 0.825, 0));
    group.add(this.furnitureFeet([[-0.72, -0.23], [-0.72, 0.23], [0.72, -0.23], [0.72, 0.23]], 0.076, 0.042, wood));
    group.add(this.softFurnitureBox(1.58, 0.07, 0.58, 0.018, accent, 0, 0.45, 0.006));
    group.add(this.softFurnitureBox(0.8, 0.45, 0.064, 0.024, graphite, 0, 1.18, 0.326));
    group.add(this.softFurnitureBox(0.734, 0.381, 0.022, 0.013, display, 0, 1.184, 0.359));
    this.addAnimatedFurnitureDisplay(group,'tv',0,1.184,.372,.699,.345);
    group.add(this.box(0.092, 0.074, 0.051, graphite, 0, 0.936, 0.297));
    const speakers = new THREE.InstancedMesh(new THREE.BoxGeometry(0.23, 0.25, 0.224), cream, 2);
    const cones = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 0.78, 1, 12), graphite, 4);
    [-0.62, 0.62].forEach((sx, i) => {
      speakers.setMatrixAt(i, new THREE.Matrix4().makeTranslation(sx, 1.025, 0.012));
      [[0.059, 0.993], [0.029, 1.083]].forEach(([r, py], j) => {
        const cone = new THREE.Matrix4().makeRotationX(Math.PI / 2);
        cone.scale(new THREE.Vector3(r, 0.016, r)).setPosition(sx, py, 0.124);
        cones.setMatrixAt(i * 2 + j, cone);
      });
    });
    for (const batch of [speakers, cones]) {
      batch.instanceMatrix.needsUpdate = true;
      batch.computeBoundingBox();
      batch.castShadow = batch.receiveShadow = true;
    }
    group.add(speakers, cones);
    const remote=this.softFurnitureBox(.071,.023,.154,.012,graphite,.34,.917,.227);remote.rotation.y=.17;group.add(remote);
    const buttons=new THREE.InstancedMesh(new THREE.BoxGeometry(.015,.005,.014),cream,8);
    for(let i=0;i<buttons.count;i++)buttons.setMatrixAt(i,new THREE.Matrix4().makeTranslation(.325+i%2*.027,.931,.180+Math.floor(i/2)*.026));
    buttons.computeBoundingBox();group.add(buttons);
    if (attach) this.environment.add(group);
    return group;
  },

  addFixtureWater(group,id,start,end,depth=0) {
    const [x,y,z]=start,[tx,ty,tz]=end;
    const waterMat=new THREE.MeshBasicMaterial({color:0x92d9eb,transparent:true,opacity:.74,depthWrite:false});
    const stream=new THREE.InstancedMesh(new THREE.SphereGeometry(1,8,5),waterMat,24);
    stream.frustumCulled=false;stream.userData.furnitureRayThrough=true;stream.renderOrder=3;group.add(stream);
    const rings=[];
    for(let i=0;i<2;i++){
      const w=new THREE.Mesh(new THREE.RingGeometry(.091,.102,24),waterMat.clone());
      w.rotation.x=-Math.PI/2;w.position.set(tx,ty+.012+i*.001,tz);w.userData.furnitureRayThrough=true;w.renderOrder=2;group.add(w);rings.push(w);
    }
    const fx={type:'tap',start,end,depth,stream,rings,phase:0};
    stream.visible=false;rings.forEach(r=>r.visible=false);
    const ix=(group.userData.furnitureEffects??=[]).push(fx)-1;
    const control=new THREE.Group();control.name=id;control.userData.furnitureControl=id;
    const anchor={
      'agua-banheira':[.885,.845,-.38],'agua-cozinha':[2.68,1.073,-.379],'agua-pia':[.54,.937,-.19]
    }[id]||[x+.055,y-.02,z];
    control.position.set(...anchor);group.add(control);
    const knobMat=new THREE.MeshStandardMaterial({color:0x7ba6ad,metalness:.36,roughness:.39});
    const button=new THREE.Mesh(new THREE.CylinderGeometry(.031,.038,.052,14),knobMat);button.position.y=.023;control.add(button);
    control.add(this.softFurnitureBox(.077,.018,.024,.006,knobMat,.014,.055,0));
    (group.userData.furnitureClips??=[]).push({name:id==='agua-banheira'?'Encher a banheira':'Abrir a torneira',id,effect:ix,targets:[]});
    return fx;
  },

  addAnimatedFurnitureDisplay(group,type,x,y,z,w,h){
    const screen=new THREE.Group();screen.position.set(x,y,z);screen.scale.set(w,h,1);group.add(screen);
    const backing=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({color:0x202a31}));
    screen.add(backing);
    const canvas=document.createElement('canvas');canvas.width=384;canvas.height=192;
    const ctx=canvas.getContext('2d');
    const texture=new THREE.CanvasTexture(canvas);
    texture.colorSpace=THREE.SRGBColorSpace;texture.minFilter=THREE.LinearFilter;texture.generateMipmaps=false;
    const program=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:texture}));
    program.position.z=.002;program.visible=false;program.name=type+'-program-screen';screen.add(program);
    const signal=new THREE.MeshBasicMaterial({color:0xe5a667});
    const led=new THREE.Mesh(new THREE.SphereGeometry(.006,8,6),signal);
    led.position.set(x+w*.46,y-h*.55,z+.008);group.add(led);

    const control=new THREE.Group();control.name=type+'-next-program';control.userData.furnitureControl='next-program';
    control.position.set(x+w*.31,y-h*.547,z+.014);group.add(control);
    control.add(this.softFurnitureBox(w*.086,h*.049,.012,.006,new THREE.MeshStandardMaterial({color:0x67777f}),0,0,0));
    const icon=new THREE.Shape();icon.moveTo(-.006,-.004);icon.lineTo(.006,0);icon.lineTo(-.006,.004);icon.closePath();
    const triangle=new THREE.Mesh(new THREE.ShapeGeometry(icon),new THREE.MeshBasicMaterial({color:0xe8d9af}));
    triangle.position.z=.008;control.add(triangle);

    const fx={type,program,led,ctx,texture,phase:0,selection:-1,frame:-1};
    group.userData.furnitureEffects=[fx];
    group.userData.furnitureClips=[
      {name:type==='tv'?'Ligar TV • programação automática':'Ligar computador • demonstração automática',effect:0,program:-1,targets:[]},
      {id:'next-program',controlOnly:true,catalog:false,effect:0,targets:[]},
      ...screenPrograms(type).map((clip,index)=>({name:clip.name,program:index,effect:0,interactive:false,targets:[]})),
    ];
  },

  addDresser(x, z, wood, cream, attach=true, drawerCount=3) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    group.add(this.softFurnitureBox(2.07,.07,.68,.019,wood,0,.108,0));
    group.add(this.softFurnitureBox(2.06,.95,.073,.018,wood,0,.57,-.313));
    for(const x of [-.971,.971])group.add(this.softFurnitureBox(.179,1.03,.70,.038,wood,x,.567,0));
    group.add(this.softFurnitureBox(2.2, 0.092, 0.72, 0.023, wood, 0, 1.109, 0));
    group.add(this.furnitureFeet([[-0.86, -0.24], [-0.86, 0.24], [0.86, -0.24], [0.86, 0.24]], 0.075, 0.052, wood));
    const brass = new THREE.MeshStandardMaterial({ color: 0xb18457, roughness: 0.37, metalness: 0.28 });
    const knobs=new THREE.CylinderGeometry(.045,.025,.042,12),targets=[];
    const shadow=new THREE.MeshStandardMaterial({color:0x51453f,roughness:.97});
    group.add(this.softFurnitureBox(1.79,.061,.066,.012,shadow,0,.163,.315));
    for(const x of [-.907,.907])group.add(this.softFurnitureBox(.051,.907,.053,.010,shadow,x,.601,.313));
    for(let i=0;i<drawerCount;i++){
      const frame=new THREE.Group();frame.name='gaveta-'+i;frame.position.set(0,drawerCount===2?.36+i*.42:.3+i*.28,.015);group.add(frame);
      const faceH=drawerCount===2?.384:.262;
      frame.add(this.softFurnitureBox(1.848,faceH,.067,.024,cream,0,0,.3265));
      frame.add(this.softFurnitureBox(1.75,.038,.577,.013,wood,0,-.101,.019));
      frame.add(this.softFurnitureBox(1.75,.127,.045,.013,wood,0,-.052,-.241));
      for(const x of [-.85,.85])frame.add(this.softFurnitureBox(.049,.134,.56,.012,wood,x,-.051,.016));
      for(const x of drawerCount===2?[0]:[-.38,.38]){
        const knob=new THREE.Mesh(knobs,brass);knob.rotation.x=Math.PI/2;knob.position.set(x,0,.376);frame.add(knob);
      }
      if(i===1)frame.add(this.softFurnitureBox(.51,.047,.27,.017,cream,-.38,-.056,-.022));
      targets.push([frame.name,'pz',[.15,.285,.216][i]]);
    }
    group.userData.furnitureClips=[{name:'Abrir e fechar gavetas',targets}];
    if(attach)this.environment.add(group);
    return group;
  },

  addDesk(x, z, wood, cream, accent, attach = true) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    const graphite = new THREE.MeshStandardMaterial({ color: 0x534751, roughness: 0.74 });
    const display = new THREE.MeshStandardMaterial({ color: 0x456779, roughness: 0.27 });
    group.add(this.softFurnitureBox(2.1, 0.14, 1.0, 0.031, wood, 0, 0.86, 0));
    group.add(this.furnitureFeet([[-0.85, -0.35], [-0.85, 0.35], [0.85, -0.35], [0.85, 0.35]], 0.8, 0.066, wood));
    group.add(this.softFurnitureBox(0.85, 0.72, 0.58, 0.034, accent, -0.48, 0.435, 0.05));
    for (const y of [0.34, 0.6]) group.add(this.softFurnitureBox(0.73, 0.217, 0.065, 0.02, cream, -0.48, y, 0.332));
    const fittings = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), graphite, 4);
    [[0.15, 0.025, 0.036, -0.48, 0.34, 0.366], [0.15, 0.025, 0.036, -0.48, 0.6, 0.366],
      [0.102, 0.13, 0.059, 0.42, 0.997, -0.052], [0.30, 0.034, 0.20, 0.42, 0.945, -0.025]]
      .forEach(([w, h, dep, px, py, pz], i) => fittings.setMatrixAt(i, new THREE.Matrix4().makeScale(w, h, dep).setPosition(px, py, pz)));
    fittings.instanceMatrix.needsUpdate = true;
    fittings.computeBoundingBox();
    fittings.castShadow = fittings.receiveShadow = true;
    group.add(fittings);
    group.add(this.softFurnitureBox(0.56, 0.301, 0.06, 0.021, graphite, 0.42, 1.209, -0.05));
    group.add(this.softFurnitureBox(0.507, 0.249, 0.015, 0.009, display, 0.42, 1.218, -0.019));
    this.addAnimatedFurnitureDisplay(group,'pc',.42,1.218,-.010,.475,.222);
    group.add(this.softFurnitureBox(0.39,0.028,0.127,0.012,cream,0.38,0.942,0.261));
    const keys=new THREE.InstancedMesh(new THREE.BoxGeometry(.022,.009,.019),graphite,36);
    for(let i=0;i<keys.count;i++)keys.setMatrixAt(i,new THREE.Matrix4().makeTranslation(.231+i%12*.027,.960,.226+Math.floor(i/12)*.026));
    keys.computeBoundingBox();group.add(keys);
    group.add(this.softFurnitureBox(.077,.028,.109,.012,cream,.655,.946,.254));
    group.add(this.box(.013,.007,.028,graphite,.655,.965,.263));
    group.add(this.softFurnitureBox(.15,.014,.18,.012,accent,.655,.930,.25));
    if (attach) this.environment.add(group);
    return group;
  },

  addArmchair(x, z, _accent, _cream, scale = 1, attach = true, compact = false) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    if (!compact) {
      group.scale.setScalar(scale);
      const linen = new THREE.MeshStandardMaterial({ color: 0x6f8890, roughness: .97 });
      const walnut = new THREE.MeshStandardMaterial({ color: 0x72513c, roughness: .78 });
      const add = (...args) => { const part = this.softFurnitureBox(...args); group.add(part); return part; };
      const rail = (x1,z1,y1,x2,z2,y2,w,depth) => {
        const dir = new THREE.Vector3(x2-x1,y2-y1,z2-z1);
        const part = add(w,dir.length()+.035,depth,.022,walnut,(x1+x2)/2,(y1+y2)/2,(z1+z2)/2);
        part.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());
      };
      add(.978,.115,.834,.045,walnut,0,.464,.006);
      add(.908,.224,.784,.094,linen,0,.582,.027);
      const back = add(.865,.819,.235,.111,linen,0,.835,-.285);
      back.rotation.x = -.16;
      for (const side of [-1,1]) {
        add(.146,.074,.776,.035,walnut,side*.49,.82,.029);
        rail(side*.5,.391,.025,side*.45,.29,.785,.086,.085);
        rail(side*.506,-.401,.025,side*.45,-.29,.806,.086,.085);
        rail(side*.464,-.305,.446,side*.464,.344,.446,.09,.107);
      }
      group.userData.seatSurface = .694;
      if (attach) this.environment.add(group);
      return group;
    }
    group.scale.set(scale * .887, scale, scale * .828);
    const fabric = new THREE.MeshStandardMaterial({ color: 0xa79786, roughness: .96 });
    const timber = new THREE.MeshStandardMaterial({ color: 0x614a3d, roughness: .8 });
    const base = .12, seat = .50, top = 1.01;
    const box = (w, h, d, r, mat, px, py, pz) => {
      const mesh = this.softFurnitureBox(w, h, d, r, mat, px, py, pz);
      group.add(mesh);
      return mesh;
    };
    group.add(this.furnitureFeet([[-.42,-.34],[-.42,.34],[.42,-.34],[.42,.34]], base + .02, .058, timber));
    box(1.15, seat - base - .105, .99, .097, fabric, 0, (base + seat - .105) / 2, 0);
    box(.758, .151, .786, .069, fabric, 0, seat - .0755, .068);
    box(1.055, top - base - .09, .237, .103, fabric, 0, (base + .09 + top) / 2, -.379);
    const back = box(.758, top - seat + .008, .205, .084, fabric, 0, (seat + top) / 2 - .055, -.242);
    back.rotation.x = -.10;
    for (const side of [-1, 1]) {
      box(.222, seat - base + .245, .945, .102, fabric, side * .459, (seat + base + .245) / 2, .014);
    }
    if (attach) this.environment.add(group);
    return group;
  },

  bowlShellGeometry(radius, height) {
    // Follow the outside from the bottom centre to the lip, then back along
    // the inside to a separate centre. Both faces of the floor are solid.
    const profile = [[0,0],[.66,0],[.72,.055],[.94,.75],[.985,.94],[1,.99],
      [.98,1],[.91,.99],[.88,.89],[.77,.52],[.65,.21],[.51,.14],[0,.14]];
    return new THREE.LatheGeometry(profile.map(([r,h])=>new THREE.Vector2(r*radius,h*height)),32);
  },

  tunnelShellGeometry(radius, length) {
    const h=length*.5, inner=radius-.045;
    // Closed shell with real inner walls and annular ends, not a capped passage.
    return new THREE.LatheGeometry([[radius,-h],[radius,h],[inner,h],[inner,-h],[radius,-h]]
      .map(([r,y])=>new THREE.Vector2(r,y)),28);
  },

  addPlayTunnel(x, z, accent, cream) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    const shellMat = new THREE.MeshStandardMaterial({ color: 0x87bfd8, roughness: 0.74 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xf5e6cd, roughness: 0.76 });
    const cushionMat = new THREE.MeshStandardMaterial({ color: 0xf0b987, roughness: 0.82 });
    const shell = new THREE.Mesh(this.tunnelShellGeometry(.58,1.72),shellMat);
    shell.rotation.z=Math.PI/2;shell.position.y=.6;
    shell.castShadow=shell.receiveShadow=true;group.add(shell);
    for (const sx of [-.86,-.40,0,.40,.86]) {
      const end=Math.abs(sx)>.8;
      const ring=new THREE.Mesh(new THREE.TorusGeometry(.58,end?.064:.024,8,28),end?cream:stripeMat);
      ring.rotation.y=Math.PI/2;ring.position.set(sx,.6,0);group.add(ring);
    }
    for(const sx of [-1.04,1.04]) group.add(this.softFurnitureBox(.58,.08,1.0,.025,cushionMat,sx,.04,0));
    this.environment.add(group);
    return group;
  },

  addLowTable(x,z,wood,cream,attach=true) {
    const group=new THREE.Group(),B=(...args)=>this.softFurnitureBox(...args);
    group.position.set(x,0,z);
    const teal=new THREE.MeshStandardMaterial({color:0x91c6b4,roughness:.86});
    const coral=new THREE.MeshStandardMaterial({color:0xdd9c7c,roughness:.9});
    group.add(B(1.42,.122,1.2,.056,cream,0,.539,0),B(1.342,.037,1.128,.018,teal,0,.472,0));
    for(const sx of [-1,1])for(const sz of [-1,1]){
      const x=sx*.488,z=sz*.422;
      const leg=B(.122,.49,.125,.026,wood,x,.245,z);leg.rotation.z=sx*.095;leg.rotation.x=-sz*.071;
      group.add(leg,B(.124,.052,.123,.021,teal,x+sx*.022,.026,z+sz*.017));
    }
    group.add(B(1.026,.076,.818,.031,wood,0,.203,0));
    for(const z of [-.398,.398])group.add(B(1.043,.036,.048,.012,teal,0,.246,z));
    const book=new THREE.Group();book.position.set(-.21,.602,-.124);book.rotation.y=.13;group.add(book);
    for(const [y, material] of [[.011,coral],[.063,coral]])book.add(B(.383,.022,.270,.007,material,0,y,0));
    book.add(B(.344,.039,.245,.008,cream,.01,.039,0),B(.029,.065,.274,.007,coral,-.179,.034,0));
    const stack=new THREE.Group();stack.position.set(.238,.589,.156);stack.rotation.y=-.14;group.add(stack);
    stack.add(B(.385,.029,.285,.008,teal,0,.026,0),B(.336,.009,.235,.003,cream,0,.043,0));
    for(const i of [-1,0,1]){const pen=B(.152,.017,.021,.006,i?coral:teal,i*.055,.05,i*.037);pen.rotation.y=i*.23;stack.add(pen);}
    if(attach)this.environment.add(group);
    return group;
  },

  addCatTree(x, z, wood, accent, cream) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    const ropeMat = new THREE.MeshStandardMaterial({ color: 0xd6c1a1, roughness: 0.92 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0xb78b63, roughness: 0.84 });

    group.add(this.softFurnitureBox(1.34, 0.14, 1.08, 0.033, darkMat, 0, 0.07, 0));
    this.addSisalColumn(group,-.38,.12,.125,1.26,.102,ropeMat,darkMat,cream);
    this.addSisalColumn(group,.42,-.04,.125,1.99,.103,ropeMat,darkMat,cream);
    this.addSisalColumn(group,0,-.28,.125,1.08,.087,ropeMat,darkMat,cream);

    const condo=new THREE.Group();condo.position.set(-.05,.95,.05);
    const B=(...args)=>this.softFurnitureBox(...args);
    condo.add(B(1.06,.095,.86,.026,accent,0,-.315,0),B(1.06,.154,.86,.027,accent,0,.434,0));
    for(const x of [-.481,.481])condo.add(B(.098,.684,.805,.023,accent,x,.014,0));
    condo.add(B(1.0,.684,.084,.024,accent,0,.014,-.389));
    condo.add(B(.82,.032,.61,.014,cream,0,-.252,0));
    const face=new THREE.Shape();
    face.moveTo(-.53,-.303);face.lineTo(-.53,.365);face.lineTo(.53,.365);face.lineTo(.53,-.303);
    face.lineTo(.207,-.303);face.lineTo(.207,.004);
    face.absarc(0,.004,.207,0,Math.PI,false);
    face.lineTo(-.207,-.303);face.closePath();
    const front=new THREE.Mesh(new THREE.ExtrudeGeometry(face,{depth:.055,bevelEnabled:true,bevelSize:.009,bevelThickness:.008,bevelSegments:2,curveSegments:18}),accent);
    front.position.z=.365;condo.add(front);
    const seam=new THREE.Mesh(new THREE.TorusGeometry(.212,.014,9,22,Math.PI),cream);
    seam.position.set(0,.004,.429);condo.add(seam);
    for(const s of [-1,1])condo.add(B(.027,.3,.022,.009,cream,s*.212,-.143,.426));
    group.add(condo);

    group.add(this.softFurnitureBox(1.16, 0.12, 0.86, 0.042, accent, -0.06, 1.46, 0.05));
    group.add(this.softFurnitureBox(0.96, 0.08, 0.66, 0.03, cream, -0.06, 1.58, 0.05));
    group.add(this.softFurnitureBox(0.9, 0.12, 0.72, 0.045, accent, 0.32, 2.02, -0.02));
    group.add(this.softFurnitureBox(0.74, 0.08, 0.54, 0.03, cream, 0.32, 2.14, -0.02));
    group.add(B(.079,.30,.079,.018,darkMat,.66,2.284,0));
    const ball=new THREE.Mesh(new THREE.SphereGeometry(.062,10,7),accent);ball.position.set(.66,2.414,0);group.add(ball);
    group.traverse(node=>{if(node.isMesh){node.castShadow=true;node.receiveShadow=true;}});

    this.environment.add(group);
    return group;
  },

  createGardenFlower(variant,accent,cream){
    const flower=new THREE.Group(),height=[.39,.43,.37][variant]||.39;
    const leafMat=new THREE.MeshStandardMaterial({color:[0x63894e,0x6e9565,0x5d8d69][variant],roughness:.88});
    const petalMat=variant===0?new THREE.MeshStandardMaterial({color:0xf0bc53,roughness:.75}):
      variant===1?new THREE.MeshStandardMaterial({color:0xffebd5,roughness:.76}):new THREE.MeshStandardMaterial({color:0xda8c9b,roughness:.74});
    const pollen=new THREE.MeshStandardMaterial({color:0xca8d4e,roughness:.86});
    const path=new THREE.CatmullRomCurve3([new THREE.Vector3(0,0,0),new THREE.Vector3(.03,height*.35,0),new THREE.Vector3(-.025,height*.68,.021),new THREE.Vector3(.010,height,.027)]);
    flower.add(new THREE.Mesh(new THREE.TubeGeometry(path,10,.015,7,false),leafMat));
    const petalGeo=new THREE.SphereGeometry(1,12,8);
    for(const [side,y] of [[-1,height*.35],[1,height*.57]]){
      const leaf=new THREE.Mesh(petalGeo,leafMat);leaf.position.set(side*.045,y,0);leaf.scale.set(.071,.016,.038);
      leaf.rotation.z=side*.46;flower.add(leaf);
      const vein=this.box(.066,.004,.009,leafMat,side*.057,y+.009,.005);vein.rotation.z=side*.43;flower.add(vein);
    }
    const head=new THREE.Group();head.position.set(.010,height,.027);head.rotation.x=.38;head.rotation.z=variant===2?-.20:.17;flower.add(head);
    const n=variant===1?9:variant===2?6:8;
    for(let i=0;i<n;i++){
      const angle=i*Math.PI*2/n,p=new THREE.Mesh(petalGeo,petalMat),r=.069;
      p.position.set(Math.cos(angle)*r,.006+Math.sin(i*1.3)*.009,Math.sin(angle)*r);
      p.rotation.y=-angle;p.rotation.z=.12;p.scale.set(variant===1?.057:.050,.012,.027);head.add(p);
    }
    const center=new THREE.Mesh(petalGeo,pollen);center.scale.set(.039,.022,.039);center.position.y=.012;head.add(center);
    for(let i=0;i<7;i++){
      const seed=new THREE.Mesh(petalGeo,pollen);seed.scale.set(.005,.006,.005);
      seed.position.set(Math.cos(i*.897)*.026,.033,Math.sin(i*.897)*.026);head.add(seed);
    }
    return flower;
  },

  addGarden(accent, cream, wood) {
    const path=this.box(3.3,.039,13.5,this.sceneryMaterial(0xddc49b,'pavers',3.3,13.5),.21,.0195,0);
    path.receiveShadow = true;
    this.environment.add(path);

    const groundLeafMat = new THREE.MeshStandardMaterial({ color: 0x76a664, roughness: 1 });
    for (let i = 0; i < 18; i += 1) {
      const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.12 + (i % 3) * 0.03, 0.22 + (i % 2) * 0.05, 7), groundLeafMat);
      const tx = randomBetween(-7.5, 7.5);
      const tz = randomBetween(-5.6, 5.6);
      if(Math.abs(tx)<6.15&&tz>-4.6&&tz<4.9)continue;
      tuft.position.set(tx, 0.11, tz);
      tuft.castShadow = true;
      this.environment.add(tuft);
    }

    for (let i = 0; i < 32; i += 1) {
      const px = randomBetween(-7.2, 7.2);
      const pz = randomBetween(-5.2, 5.2);
      if(Math.abs(px)<6.35&&pz>-4.2&&pz<4.4)continue;
      const flower = this.createGardenFlower(i % 3, accent, cream);
      flower.position.set(px, 0, pz);
      this.environment.add(flower);
    }

    const tree=this.addScenicTree(this.environment,-6.15,-3.15,4.52,'garden');
    const perch=new THREE.Group();perch.name='garden-perch';tree.add(perch);
    const woodDeck=this.sceneryMaterial(0xb79368,'wood',1.56,1.35);
    const metal=new THREE.MeshStandardMaterial({color:0x7e6052,roughness:.76,metalness:.12});
    const deck=new THREE.Mesh(new THREE.CylinderGeometry(.74,.80,.16,28),woodDeck);
    deck.position.set(.93,1.22,.77);deck.name='garden-tree-perch-surface';deck.castShadow=true;deck.receiveShadow=true;perch.add(deck);
    for(const x of [-.44,-.22,0,.22,.44]){
      const len=2*Math.sqrt(.718*.718-x*x);
      perch.add(this.box(.018,.012,len,metal,.93+x,1.304,.77));
      for(const z of [-.40,.40]){
        const bolt=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,.013,10),metal);
        bolt.position.set(.93+x,1.312,.77+z);perch.add(bolt);
      }
    }
    const beam=new THREE.MeshStandardMaterial({color:0x8d6b4c,roughness:.89});
    const support=(from,to,r)=>{
      const a=new THREE.Vector3(...from),b=new THREE.Vector3(...to),v=b.clone().sub(a);
      const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r*.84,r,v.length(),12),beam);
      mesh.position.copy(a).addScaledVector(v,.5);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());mesh.castShadow=true;perch.add(mesh);
    };
    support([.04,.64,.01],[.99,1.14,.87],.14);
    support([.01,1.12,.03],[1.33,1.15,.95],.124);
    // Lower branch doubles as the first step, connected to the actual trunk.
    support([.02,.57,.05],[.43,.57,.72],.107);
    perch.add(this.softFurnitureBox(.60,.092,.34,.03,woodDeck,.41,.601,.68));
    this.catalogScenery?.('garden-tree',[tree]);

    this.registerDefaultFurniture(this.addBench(5.55, 2.65, wood), 'bench-a', 'garden-bench', 'Banco padrão 1');
    this.registerDefaultFurniture(this.addBench(6.15, -2.45, wood), 'bench-b', 'garden-bench', 'Banco padrão 2');
    this.registerDefaultFurniture(this.addPlanterBox(-1.35, 3.55, wood, accent, cream), 'planter-a', 'planter', 'Jardineira padrão 1');
    this.registerDefaultFurniture(this.addPlanterBox(2.25, -4.05, wood, accent, cream), 'planter-b', 'planter', 'Jardineira padrão 2');
  },

  createTrainerBench() {
    const group = new THREE.Group();
    const steel = new THREE.MeshStandardMaterial({ color: 0x34424d, roughness: .53, metalness: .20 });
    const vinyl = new THREE.MeshStandardMaterial({ color: 0x387e8f, roughness: .75 });
    const rubber = new THREE.MeshStandardMaterial({ color: 0x242a2e, roughness: .93 });
    const add = (...args) => { const part = this.softFurnitureBox(...args); group.add(part); return part; };
    const strut = (x, y1, z1, y2, z2, width = .094) => {
      const part = add(width, Math.hypot(y2-y1,z2-z1)+.036, width, .024, steel, x, (y1+y2)/2, (z1+z2)/2);
      part.rotation.x = Math.atan2(z2-z1,y2-y1);
    };
    for (const side of [-1,1]) {
      const x = side * .70;
      for (const z of [-.235,.239]) add(.208,.046,.169,.018,rubber,x,.023,z);
      strut(x,.041,-.235,.545,-.197);
      strut(x,.041,.239,.545,.172);
      add(.11,.081,.60,.023,steel,x,.537,0);
      strut(x,.534,-.225,1.035,-.316,.081);
      const pad = add(.764,.331,.106,.051,vinyl,side*.485,.959,-.282);
      pad.rotation.x = -.16;
    }
    add(1.635,.093,.091,.026,steel,0,.51,.162);
    add(1.635,.093,.091,.026,steel,0,.51,-.172);
    add(1.94,.116,.596,.054,vinyl,0,.582,0);
    for (const z of [-.147,0,.147]) add(1.53,.047,.071,.017,steel,0,.231,z);
    for (const x of [-.70,.70]) add(.076,.062,.408,.017,steel,x,.224,0);
    group.userData.seatSurface = .640;
    return group;
  },

  createSimpleBench() {
    const group = new THREE.Group();
    const timber = new THREE.MeshStandardMaterial({ color: 0xc29770, roughness: .91 });
    const frame = new THREE.MeshStandardMaterial({ color: 0x90694e, roughness: .88 });
    const add = (...args) => group.add(this.softFurnitureBox(...args));
    for (const z of [-.205,0,.205]) add(1.98,.10,.195,.023,timber,0,.590,z);
    for (const x of [-.73,.73]) {
      add(.17,.09,.58,.022,frame,x,.515,0);
      for (const z of [-.219,.219]) {
        add(.141,.516,.142,.021,frame,x,.258,z);
      }
    }
    // The centre stretcher joins the two crosspieces, which join the legs.
    for (const x of [-.73,.73]) add(.119,.114,.496,.019,frame,x,.31,0);
    add(1.49,.102,.111,.025,frame,0,.31,0);
    group.userData.seatSurface = .640;
    return group;
  },

  createParkBench(wood) {
    const group = new THREE.Group();
    const timber = wood ?? new THREE.MeshStandardMaterial({color:0xb68158,roughness:.82});
    const iron = new THREE.MeshStandardMaterial({color:0x514844,roughness:.56,metalness:.26});
    const useSteel = (width, depth, x, y1, z1, y2, z2) => {
      const mesh=this.softFurnitureBox(width,Math.hypot(y2-y1,z2-z1),depth,.019,iron,x,(y1+y2)/2,(z1+z2)/2);
      mesh.rotation.x=Math.atan2(z2-z1,y2-y1);group.add(mesh);
    };
    // +Z is the front (where the pet approaches). Each slat rests on both brackets.
    for (const z of [-.218,-.074,.07,.214]) {
      group.add(this.softFurnitureBox(2.16,.078,.137,.023,timber,0,.645,z));
    }
    for (const y of [.858,1.034,1.210,1.386]) {
      const z=-.285-(y-.65)*.295;
      const plank=this.softFurnitureBox(2.10,.158,.089,.026,timber,0,y,z);
      plank.rotation.x=-.286;group.add(plank);
    }
    for (const x of [-.805,.805]) {
      useSteel(.105,.105,x,.025,.292,.61,.187);
      useSteel(.105,.105,x,.025,-.32,.66,-.338);
      useSteel(.102,.085,x,.613,-.341,1.466,-.591);
      group.add(this.softFurnitureBox(.12,.092,.61,.019,iron,x,.572,-.004));
      for(const z of [-.32,.29]) group.add(this.softFurnitureBox(.16,.048,.145,.018,iron,x,.024,z));
      const handX=x*1.105;
      useSteel(.077,.083,handX,.597,.17,.873,.145);
      group.add(this.softFurnitureBox(.11,.07,.44,.024,iron,handX,.889,-.067));
      group.add(this.softFurnitureBox(.11,.054,.13,.015,iron,handX,.871,-.321));
    }
    group.add(this.softFurnitureBox(1.65,.092,.10,.016,iron,0,.45,-.246));
    return group;
  },

  addBench(x, z, wood) {
    const group = this.createParkBench(wood);
    group.position.set(x, 0, z);
    this.environment.add(group);
    return group;
  },

  addShelfFood(group, product, x, y, z, sc=1) {
    const colors=[0xc78269,0xf5dbad,0x75a899,0xd4aa7a,0x9bbad0,0xb995ae];
    const materials=colors.map(color=>new THREE.MeshStandardMaterial({color,roughness:.79}));
    const [red,cream,mint,wheat,blue,plum]=materials;
    const B=(...p)=>this.softFurnitureBox(...p);
    const item=new THREE.Group();item.position.set(x,y,z);item.scale.setScalar(sc);group.add(item);
    if(product==='carton'){
      item.add(B(.141,.208,.117,.01,blue,0,.104,0),B(.141,.048,.116,.013,cream,0,.228,0),B(.107,.068,.009,.005,mint,0,.106,.062));
      const lid=new THREE.Mesh(new THREE.CylinderGeometry(.024,.024,.02,12),cream);lid.position.set(.037,.256,.02);item.add(lid);
    }else if(product==='bottle'||product==='jar'){
      const bottle=product==='bottle',h=bottle?.223:.15,r=bottle?.047:.064;
      const geo=new THREE.LatheGeometry([[0,0],[r*.83,0],[r,.021],[r,h*.74],[r*.64,h*.88],[r*.64,h],[0,h]].map(([a,b])=>new THREE.Vector2(a,b)),14);
      item.add(new THREE.Mesh(geo,bottle?mint:red));
      const label=new THREE.Mesh(new THREE.CylinderGeometry(r+.001,r+.001,h*.36,14,1,true),cream);label.position.y=h*.48;item.add(label);
      const lid=new THREE.Mesh(new THREE.CylinderGeometry(r*.76,r*.76,.022,14),wheat);lid.position.y=h;item.add(lid);
    }else if(product==='fruit'){
      for(let i=0;i<3;i++){
        const fruit=new THREE.Mesh(new THREE.SphereGeometry(.044,10,8),i===1?red:mint);fruit.position.set((i-1)*.075,.041,i===1?-.03:.033);item.add(fruit);
        item.add(B(.008,.021,.008,.003,wheat,fruit.position.x,.087,fruit.position.z));
      }
    }else{
      const mat=product==='bag'?wheat:plum;
      item.add(B(.168,.174,.104,.014,mat,0,.09,0),B(.158,.021,.106,.009,cream,0,.18,0),B(.117,.066,.009,.005,cream,0,.09,.054));
      for(const y of [.077,.096,.115])item.add(B(.062,.006,.006,.002,mat,0,y,.060));
    }
    return item;
  },

  addKitchenCabinetBay(group, id, cx, cy, w, h, depth, shell, face, pull, shelf) {
    const B=(...args)=>this.softFurnitureBox(...args);
    const wall=Math.min(.085,w*.085,h*.105), front=depth/2, inner=w-wall*2;
    for(const x of [cx-w/2+wall/2,cx+w/2-wall/2])group.add(B(wall,h,depth,.016,shell,x,cy,0));
    for(const y of [cy-h/2+wall/2,cy+h/2-wall/2])group.add(B(inner+.014,wall,depth,.014,shell,cx,y,0));
    group.add(B(inner,h-2*wall,.054,.015,shell,cx,cy,-front+.027));
    const shelfCount=h>1.5?3:h>1?2:1;
    for(let i=1;i<=shelfCount;i++){
      const y=cy-h/2+i*h/(shelfCount+1);
      group.add(B(inner,.043,depth-.11,.012,shelf,cx,y,-.023));
      if(id==='despensa'){
        const lineup=[['bag','jar','bag'],['jar','carton','bottle'],['box','bag','jar']][(i-1)%3];
        lineup.forEach((kind,j)=>this.addShelfFood(group,kind,cx+(j-1)*inner*.245,y+.022,.055-(j%2)*.082,Math.min(1.1,inner/1.12)));
      }else if(i===1)for(const j of [-1,0,1]){
        const jar=new THREE.Mesh(new THREE.CylinderGeometry(.041,.045,.091,12),j===0?pull:face);
        jar.position.set(cx+j*inner*.18,y+.066,-.043);group.add(jar);
      }
    }
    const gap=.032, leaf=(w-2*wall-gap)/2;
    for(const sign of [-1,1]){
      const pivot=new THREE.Group(),name=id+(sign<0?'-esq':'-dir');
      pivot.name=name;pivot.userData.furnitureControl=name;
      const joint=cx+sign*(w/2-wall);
      // The hinge axis and the leaf are in front of the cabinet frame, even when closed.
      pivot.position.set(joint,cy,front+.019);group.add(pivot);
      pivot.add(B(leaf,h-.15,.047,.019,face,-sign*leaf/2,0,.014));
      const hx=-sign*(leaf-.080), hy=-Math.min(.082,h*.08);
      for(const y of [hy-.041,hy+.041])pivot.add(B(.032,.024,.042,.007,pull,hx,y,.057));
      pivot.add(B(.032,.11,.021,.008,pull,hx,hy,.078));
      for(const y of [-h*.27,h*.27])group.add(B(.06,.068,.045,.010,pull,joint,y+cy,front+.007));
      (group.userData.furnitureClips??=[]).push({name:'Porta '+id+(sign<0?' esquerda':' direita'),id:name,controlOnly:true,targets:[[name,'y',sign*1.08]]});
    }
  },

  addKitchen(accent, cream, wood) {
    const defaults = [];
    const cabinetMat = new THREE.MeshStandardMaterial({ color: 0xf5efe1, roughness: 0.82 });
    const counterTopMat = new THREE.MeshStandardMaterial({ color: 0xd9c7ae, roughness: 0.58 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x9e7555, roughness: 0.84 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0xcfd4d8, roughness: 0.34, metalness: 0.42 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x474d52, roughness: 0.56, metalness: 0.2 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0xa6d6de, roughness: 0.22, metalness: 0.06, transparent: true, opacity: 0.55 });

    const counterGroup = new THREE.Group();
    counterGroup.position.set(0, 0, -3.65);
    const batchBoxes = (rows, material) => {
      const batch = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), material, rows.length);
      rows.forEach(([w, h, d, x, y, z], i) => batch.setMatrixAt(i, new THREE.Matrix4().makeScale(w, h, d).setPosition(x, y, z)));
      batch.instanceMatrix.needsUpdate = true;
      batch.computeBoundingBox();
      batch.castShadow = batch.receiveShadow = true;
      return batch;
    };
    counterGroup.add(
      // Leave a matching opening in the worktop and the cabinet underneath.
      batchBoxes([[12, 0.76, 1.08, 0, 0.38, 0], [12, 0.22, 0.23, 0, 0.87, 0.425], [12, 0.22, 0.22, 0, 0.87, -0.43], [7.76, 0.22, 0.63, -2.12, 0.87, -0.005], [3.13, 0.22, 0.63, 4.435, 0.87, -0.005]], cabinetMat),
      batchBoxes([[7.85, 0.08, 1.20, -2.165, 1.01, 0], [3.22, 0.08, 1.20, 4.48, 1.01, 0], [1.11, 0.08, 0.32, 2.315, 1.01, 0.44], [1.11, 0.08, 0.28, 2.315, 1.01, -0.46]], counterTopMat),
      this.softFurnitureBox(12.1, 0.22, 0.08, 0.023, trimMat, 0, 1.16, -0.56)
    );
    const doors = [], pulls = [];
    for (let i = 0; i < 7; i += 1) {
      const x = -4.65 + i * 1.55;
      for (const side of [-1, 1]) {
        doors.push([0.60, 0.72, 0.065, x + side * 0.32, 0.48, 0.521]);
        pulls.push([0.045, 0.17, 0.052, x + side * 0.17, 0.50, 0.549]);
      }
    }
    counterGroup.add(batchBoxes(doors, trimMat), batchBoxes(pulls, darkMat));
    const sink = [
      [1.21, 0.024, 0.052, 2.315, 1.050, -0.326], [1.21, 0.024, 0.052, 2.315, 1.050, 0.286],
      [0.055, 0.024, 0.57, 1.743, 1.050, -0.02], [0.055, 0.024, 0.57, 2.887, 1.050, -0.02],
      [1.105, 0.026, 0.6, 2.315, 0.804, -0.02],
      [0.055, 0.248, 0.60, 1.775, 0.924, -0.02], [0.055, 0.248, 0.60, 2.855, 0.924, -0.02],
      [1.105, 0.248, 0.048, 2.315, 0.924, -0.305], [1.105, 0.248, 0.048, 2.315, 0.924, 0.268]
    ];
    const spoutPath = new THREE.CatmullRomCurve3([
      new THREE.Vector3(2.59, 1.05, -0.38), new THREE.Vector3(2.59, 1.37, -0.38),
      new THREE.Vector3(2.59, 1.52, -0.29), new THREE.Vector3(2.59, 1.52, -0.13),
      new THREE.Vector3(2.59, 1.39, -0.04)
    ]);
    const spout = new THREE.Mesh(new THREE.TubeGeometry(spoutPath, 16, 0.024, 8, false), steelMat);
    spout.castShadow = spout.receiveShadow = true;
    const drain = new THREE.Mesh(new THREE.CylinderGeometry(0.069, 0.069, 0.008, 14), darkMat);
    drain.position.set(2.315, 0.82, -0.08);
    counterGroup.add(batchBoxes(sink, steelMat), spout, drain);
    this.addFixtureWater(counterGroup,'agua-cozinha',[2.59,1.365,-.04],[2.58,.826,.013]);
    this.environment.add(counterGroup);
    defaults.push({ object: counterGroup, key: 'counter', item: 'kitchen-island', label: 'Bancada padrão' });

    const stoveGroup = new THREE.Group();
    stoveGroup.position.set(-2.05, 0, -2.58);
    const enamel = new THREE.MeshStandardMaterial({ color: 0xf1f4f5, roughness: 0.42 });
    const ovenB=(...args)=>this.softFurnitureBox(...args);
    const fireClay=new THREE.MeshStandardMaterial({color:0x61524b,roughness:.93});
    for(const x of [-.555,.555])stoveGroup.add(ovenB(.17,.92,.92,.036,enamel,x,.46,0));
    for(const [y,h] of [[.075,.15],[.812,.203]])stoveGroup.add(ovenB(1.0,h,.92,.029,enamel,0,y,0));
    stoveGroup.add(ovenB(1.008,.573,.074,.024,fireClay,0,.43,-.386));
    for(const x of [-.468,.468])stoveGroup.add(ovenB(.043,.566,.801,.015,fireClay,x,.434,.010));
    for(const y of [.153,.712])stoveGroup.add(ovenB(.926,.033,.805,.014,fireClay,0,y,.016));
    const ovenRack=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),steelMat,11);
    for(let i=0;i<9;i++)ovenRack.setMatrixAt(i,new THREE.Matrix4().makeScale(.866,.014,.014).setPosition(0,.36,-.304+i*.079));
    for(const [i,x] of [-.431,.431].entries())ovenRack.setMatrixAt(9+i,new THREE.Matrix4().makeScale(.018,.016,.647).setPosition(x,.358,.012));
    ovenRack.computeBoundingBox();stoveGroup.add(ovenRack);
    stoveGroup.add(ovenB(.37,.044,.263,.013,fireClay,-.04,.387,.043));
    const loaf=new THREE.Mesh(new THREE.SphereGeometry(1,14,9),new THREE.MeshStandardMaterial({color:0xcc9b61,roughness:1}));
    loaf.scale.set(.136,.069,.089);loaf.position.set(-.04,.44,.049);stoveGroup.add(loaf);
    stoveGroup.add(this.softFurnitureBox(1.22, 0.08, 0.86, 0.032, darkMat, 0, 0.94, 0));
    const rings = new THREE.InstancedMesh(new THREE.TorusGeometry(0.11, 0.018, 6, 16), steelMat, 4);
    const caps = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.065, 0.071, 0.019, 12), darkMat, 4);
    let heat = 0;
    for (const x of [-0.33, 0.33]) for (const z of [-0.22, 0.22]) {
      rings.setMatrixAt(heat, new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(x, 0.992, z));
      caps.setMatrixAt(heat++, new THREE.Matrix4().makeTranslation(x, 0.986, z));
    }
    const ovenTint = new THREE.MeshStandardMaterial({ color: 0x55717d, roughness: 0.24, metalness: 0.17 });
    const ovenDoor=new THREE.Group();ovenDoor.name='porta-forno';ovenDoor.userData.furnitureControl=ovenDoor.name;
    ovenDoor.position.set(0,.148,.479);stoveGroup.add(ovenDoor);
    const pane=ovenB(.807,.327,.02,.008,ovenTint.clone(),0,.245,.024);
    pane.material.transparent=true;pane.material.opacity=.57;pane.material.depthWrite=false;ovenDoor.add(pane);
    for(const x of [-.447,.447])ovenDoor.add(ovenB(.096,.565,.078,.023,darkMat,x,.283,0));
    for(const y of [.078,.483])ovenDoor.add(ovenB(.83,.096,.078,.023,darkMat,0,y,0));
    for(const x of [-.319,.319])ovenDoor.add(ovenB(.067,.047,.061,.009,steelMat,x,.471,.064));
    ovenDoor.add(ovenB(.718,.044,.043,.017,steelMat,0,.471,.09));
    const knobs = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.036, 0.029, 0.064, 12), steelMat, 4);
    [-0.32, -0.10, 0.12, 0.34].forEach((x, i) => knobs.setMatrixAt(i, new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(x, 0.8, 0.493)));
    for (const batch of [rings, caps, knobs]) {
      batch.instanceMatrix.needsUpdate = true;
      batch.computeBoundingBox();
      batch.castShadow = batch.receiveShadow = true;
    }
    stoveGroup.add(rings, caps, knobs);
    const clockPanel=this.softFurnitureBox(.31,.076,.025,.012,darkMat,0,.882,.476);
    const digits=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({color:0xffffff}),14);
    const segments=[[0,.024,.025,.005],[.014,.012,.005,.019],[.014,-.012,.005,.019],[0,-.024,.025,.005],[-.014,-.012,.005,.019],[-.014,.012,.005,.019],[0,0,.025,.005]];
    for(let i=0;i<14;i++){
      const [x,y,w,h]=segments[i%7];
      digits.setMatrixAt(i,new THREE.Matrix4().makeScale(w,h,1).setPosition((i<7?-.024:.024)+x,.882+y,.492));
      digits.setColorAt(i,new THREE.Color(0x345448));
    }
    digits.computeBoundingBox();
    stoveGroup.add(clockPanel,digits);
    const glow=new THREE.MeshBasicMaterial({color:0xffc582});
    const pilot=ovenB(.027,.026,.016,.006,new THREE.MeshBasicMaterial({color:0x543f38}),.244,.881,.489);
    const ovenLamp=ovenB(.071,.057,.038,.013,glow,.365,.622,-.348);ovenLamp.visible=false;
    stoveGroup.add(pilot,ovenLamp);
    const flames=new THREE.InstancedMesh(new THREE.SphereGeometry(1,8,6),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.85,depthWrite:false}),36);
    for(let i=0;i<36;i++)flames.setColorAt(i,new THREE.Color(i%5===0?0xffc195:i%2?0x73daf8:0x47a2f4));
    flames.visible=false;flames.frustumCulled=false;flames.userData.furnitureRayThrough=true;stoveGroup.add(flames);
    stoveGroup.userData.furnitureEffects=[{type:'timer',phase:0,digits,last:-1,ovenLamp,pilot,panes:[pane.material,fireClay],flames}];
    stoveGroup.userData.furnitureClips=[
      {name:'Abrir e fechar o forno',id:'porta-forno',controlOnly:true,targets:[['porta-forno','x',1.24]]},
      {name:'Acender fogao e forno',effect:0,targets:[]}
    ];
    this.environment.add(stoveGroup);
    defaults.push({ object: stoveGroup, key: 'stove', item: 'pantry', label: 'Fogão padrão' });

    const tableGroup = new THREE.Group();
    tableGroup.position.set(1.4, 0, 0.95);
    tableGroup.add(this.softFurnitureBox(4.2, 0.18, 2.4, 0.065, trimMat, 0, 0.96, 0));
    tableGroup.add(this.softFurnitureBox(3.55, 0.08, 1.9, 0.035, counterTopMat, 0, 1.09, 0));
    tableGroup.add(this.softFurnitureBox(3.68, 0.13, 2.19, 0.03, wood, 0, 0.836, 0));
    tableGroup.add(this.furnitureFeet([[-1.72, -1.02], [-1.72, 1.02], [1.72, -1.02], [1.72, 1.02]], 0.92, 0.082, trimMat));
    this.environment.add(tableGroup);
    defaults.push({ object: tableGroup, key: 'dining-table', item: 'dining-table', label: 'Mesa de jantar padrão' });

    const stools = new THREE.Group();
    stools.position.set(1.9, 0, 2.15);
    const centers = [-2.1, -0.7, 0.7, 2.1];
    const feet = [];
    const joinery = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), trimMat, centers.length * 4);
    let joint = 0;
    for (const x of centers) {
      stools.add(this.softFurnitureBox(0.50, 0.08, 0.50, 0.033, accent, x, 0.7, 0));
      stools.add(this.softFurnitureBox(0.44, 0.12, 0.12, 0.041, accent, x, 1.02, -0.16));
      for (const side of [-1, 1]) {
        for (const z of [-0.18, 0.18]) feet.push([x + side * 0.18, z]);
      }
      for (const [w, h, d, dx, y, z] of [
        [0.054, 0.34, 0.06, -0.18, 0.88, -0.16],
        [0.054, 0.34, 0.06, 0.18, 0.88, -0.16],
        [0.38, 0.04, 0.045, 0, 0.22, 0.18],
        [0.38, 0.04, 0.045, 0, 0.22, -0.18]
      ]) joinery.setMatrixAt(joint++, new THREE.Matrix4().makeScale(w, h, d).setPosition(x + dx, y, z));
    }
    joinery.instanceMatrix.needsUpdate = true;
    joinery.computeBoundingBox();
    joinery.castShadow = joinery.receiveShadow = true;
    stools.add(this.furnitureFeet(feet, 0.67, 0.039, trimMat), joinery);
    this.environment.add(stools);
    defaults.push({ object: stools, key: 'stools', item: 'stool-pair', label: 'Banquetas padrão' });

    const fridgeGroup = new THREE.Group();
    fridgeGroup.position.set(5.55, 0, -2.55);
    const enamelFridge = new THREE.MeshStandardMaterial({ color: 0xf4f7f8, roughness: 0.37 });
    const doorMat = new THREE.MeshStandardMaterial({ color: 0xf1eee5, roughness: 0.34 });
    const fridgeB=(...args)=>this.softFurnitureBox(...args);
    const innerFridge=new THREE.MeshStandardMaterial({color:0xd5e7ec,roughness:.48});
    const seal=new THREE.MeshStandardMaterial({color:0x80979f,roughness:.91});
    for(const x of [-.543,.543]) fridgeGroup.add(fridgeB(.094,2.18,1.03,.043,enamelFridge,x,1.09,-.025));
    for(const [y,h] of [[.055,.11],[1.553,.072],[2.137,.086]])
      fridgeGroup.add(fridgeB(1.044,h,.986,.024,enamelFridge,0,y,-.037));
    fridgeGroup.add(fridgeB(1.044,2.025,.088,.027,innerFridge,0,1.104,-.479));
    for(const y of [.417,.827,1.217,1.808]){
      fridgeGroup.add(fridgeB(.977,.035,.81,.014,innerFridge,0,y,-.057),fridgeB(.977,.025,.061,.011,steelMat,0,y+.012,.317));
      for(const x of [-.461,.461])fridgeGroup.add(fridgeB(.064,.043,.81,.012,seal,x,y-.019,-.055));
    }
    for(const x of [-.225,.225]){
      fridgeGroup.add(fridgeB(.42,.195,.58,.027,glassMat,x,.225,-.037),fridgeB(.145,.028,.032,.008,steelMat,x,.268,.271));
      this.addShelfFood(fridgeGroup,'fruit',x,.149,-.021,.85);
    }
    const refrigerated=[
      [.436,['carton','jar','bottle']], [.846,['fruit','box','jar']], [1.236,['carton','bottle','box']], [1.59,['bag','box','fruit']], [1.828,['box','bag','box']]
    ];
    for(const [y,types] of refrigerated)types.forEach((k,i)=>this.addShelfFood(fridgeGroup,k,(i-1)*.297,y,(i%2?.046:.107),y>1.5?.73:.94));
    const lightM=new THREE.MeshBasicMaterial({color:0xe0f8ff});
    for(const y of [1.499,2.082])fridgeGroup.add(fridgeB(.238,.023,.049,.008,lightM,-.13,y,-.05));
    for(const [name,label,y,h] of [['geladeira-porta','Geladeira',.822,1.437],['freezer-porta','Freezer',1.869,.594]]){
      const pivot=new THREE.Group();pivot.name=name;pivot.userData.furnitureControl=name;
      pivot.position.set(-.538,y,.515);fridgeGroup.add(pivot);
      pivot.add(fridgeB(1.109,h,.087,.039,doorMat,.554,0,.036),fridgeB(1.026,h-.073,.038,.018,seal,.554,0,-.012));
      for(const hh of [-h*.28,h*.28]){
        pivot.add(fridgeB(.051,.055,.036,.011,steelMat,.993,hh,.093));
        fridgeGroup.add(fridgeB(.055,.064,.078,.012,steelMat,-.543,y+hh,.487));
      }
      pivot.add(fridgeB(.039,h*.592,.029,.012,steelMat,.993,0,.121));
      for(const yy of name==='freezer-porta'?[-.149]:[-.465,.024,.438]){
        pivot.add(fridgeB(.838,.044,.158,.013,innerFridge,.542,yy,-.075),fridgeB(.829,.107,.027,.012,glassMat,.542,yy+.06,-.149));
        for(const dx of [.30,.63,.79])pivot.add(fridgeB(.019,.087,.071,.008,innerFridge,dx,yy+.049,-.105));
      }
      if(name==='freezer-porta'){
        const note=fridgeB(.175,.106,.009,.003,accent,.42,.019,.085);note.rotation.z=-.11;pivot.add(note);
        pivot.add(fridgeB(.049,.022,.018,.006,trimMat,.416,.069,.093));
      }
      (fridgeGroup.userData.furnitureClips??=[]).push({name:'Abrir '+label,id:name,controlOnly:true,targets:[[name,'y',-1.18]]});
    }
    this.environment.add(fridgeGroup);
    defaults.push({ object: fridgeGroup, key: 'fridge', item: 'pantry', label: 'Geladeira padrão' });

    const pantryGroup = new THREE.Group();
    pantryGroup.position.set(4.85, 0, 2.15);
    this.addKitchenCabinetBay(pantryGroup,'despensa',0,.975,1.5,1.95,.82,trimMat,cabinetMat,darkMat,counterTopMat);
    this.environment.add(pantryGroup);
    defaults.push({ object: pantryGroup, key: 'pantry', item: 'pantry', label: 'Despensa padrão' });

    const cabinetGroup = new THREE.Group();
    cabinetGroup.position.set(-5.95, 0, 1.95);
    this.addKitchenCabinetBay(cabinetGroup,'armario',0,.67,1.2,1.34,1.12,trimMat,cabinetMat,darkMat,counterTopMat);
    cabinetGroup.add(this.softFurnitureBox(1.2,.06,1.12,.021,counterTopMat,0,1.37,0));
    this.environment.add(cabinetGroup);
    defaults.push({ object: cabinetGroup, key: 'cabinet', item: 'pantry', label: 'Armário padrão' });

    const upperCabinets = new THREE.Group();
    upperCabinets.position.set(-0.45, 0, -2.98);
    for(let i=0;i<3;i++)
      this.addKitchenCabinetBay(upperCabinets,'aereo-'+(i+1),-2.1+i*2.1,2.34,1.5,.84,.52,cabinetMat,trimMat,darkMat,counterTopMat);
    this.environment.add(upperCabinets);
    defaults.push({ object: upperCabinets, key: 'upper-cabinets', item: 'pantry', label: 'Armários aéreos padrão' });

    const bowls = this.addBowls(-4.6, -1.95, accent, cream);
    defaults.push({ object: bowls, key: 'bowls', item: 'bowl', label: 'Tigelas padrão', anchors: { feed: this.feedAnchor.clone(), feedApproach: this.feedApproach.clone() } });
    return defaults;
  },


  createBathroomFurnitureMesh(item, accent, cream, wood) {
    if (typeof this.createDecorationMesh === 'function') return this.createDecorationMesh(item);

    const group = new THREE.Group();
    const porcelain = new THREE.MeshPhysicalMaterial({ color: 0xf8fbfc, roughness: 0.28, metalness: 0.02, clearcoat: 0.16 });
    const chrome = new THREE.MeshStandardMaterial({ color: 0xc7d2d8, roughness: 0.18, metalness: 0.72 });
    const glass = new THREE.MeshPhysicalMaterial({ color: 0xdff4fb, transparent: true, opacity: 0.46, roughness: 0.08, transmission: 0.34, depthWrite: false });
    const water = new THREE.MeshPhysicalMaterial({ color: 0x9edbec, transparent: true, opacity: 0.76, roughness: 0.06, transmission: 0.2 });
    const fabric = new THREE.MeshStandardMaterial({ color: 0xbfd9e2, roughness: 0.92 });
    const wicker = new THREE.MeshStandardMaterial({ color: 0xb88d6d, roughness: 0.96 });

    if (item === 'bathtub') {
      const shell = new THREE.Mesh(new THREE.CapsuleGeometry(0.52, 1.18, 8, 16), porcelain);
      shell.rotation.z = Math.PI / 2;
      shell.position.y = 0.48;
      shell.scale.set(1.02, 0.84, 1.08);
      group.add(shell);
      const fill = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 0.92, 8, 16), water);
      fill.rotation.z = Math.PI / 2;
      fill.position.set(-0.04, 0.6, 0);
      fill.scale.set(0.96, 0.28, 0.72);
      group.add(fill);
      const basePlate = this.box(0.34, 0.05, 0.18, chrome, 0.78, 0.82, -0.28);
      group.add(basePlate);
      const faucetCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.76, 0.84, -0.28),
        new THREE.Vector3(0.78, 1.06, -0.28),
        new THREE.Vector3(0.68, 1.18, -0.26),
        new THREE.Vector3(0.48, 1.2, -0.2),
        new THREE.Vector3(0.32, 1.08, -0.12)
      ]);
      group.add(new THREE.Mesh(new THREE.TubeGeometry(faucetCurve, 28, 0.028, 10, false), chrome));
      const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.034, 0.09, 12), chrome);
      nozzle.rotation.z = Math.PI / 2;
      nozzle.position.set(0.29, 1.08, -0.12);
      group.add(nozzle);
      for (const [x, color] of [[0.58, 0x8cc7d9], [0.92, 0xe9b19a]]) {
        const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.07, 14), new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.08 }));
        knob.rotation.x = Math.PI / 2;
        knob.position.set(x, 0.83, -0.38);
        group.add(knob);
      }
    } else if (item === 'toilet') {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.31, 0.44, 20), porcelain);
      base.position.set(0, 0.22, 0.08);
      base.scale.z = 1.18;
      group.add(base);
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.26, 0.28, 22), porcelain);
      bowl.position.set(0, 0.48, 0.05);
      bowl.scale.z = 1.16;
      group.add(bowl);
      const seat = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.045, 12, 26), cream);
      seat.rotation.x = Math.PI / 2;
      seat.position.set(0, 0.67, 0.05);
      seat.scale.y = 1.12;
      group.add(seat);
      group.add(this.box(0.58, 0.62, 0.28, porcelain, 0, 1.08, -0.34));
      group.add(this.box(0.6, 0.05, 0.3, cream, 0, 1.42, -0.34));
    } else if (item === 'sink') {
      const face = new THREE.MeshStandardMaterial({ color: 0xb9d1d8, roughness: 0.48 });
      const darkChrome = new THREE.MeshStandardMaterial({ color: 0x65747c, roughness: 0.2, metalness: 0.72 });
      group.add(this.box(1.5, 0.72, 0.62, wood, 0, 0.43, 0));
      group.add(this.box(0.62, 0.54, 0.045, face, -0.35, 0.45, 0.335));
      group.add(this.box(0.62, 0.54, 0.045, face, 0.35, 0.45, 0.335));
      group.add(this.box(1.68, 0.09, 0.76, porcelain, 0, 0.86, 0));
      const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xe7f2f5, roughness: 0.32 }));
      bowl.position.set(-0.16, 0.84, 0.02);
      bowl.rotation.x = Math.PI;
      bowl.scale.set(1.2, 0.38, 0.82);
      group.add(bowl);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.285, 0.035, 12, 32), porcelain);
      rim.rotation.x = Math.PI / 2;
      rim.position.set(-0.16, 0.91, 0.02);
      rim.scale.set(1.24, 0.84, 1);
      group.add(rim);
      const faucetCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.38, 0.91, -0.2),
        new THREE.Vector3(0.38, 1.08, -0.2),
        new THREE.Vector3(0.3, 1.19, -0.18),
        new THREE.Vector3(0.12, 1.22, -0.12),
        new THREE.Vector3(-0.04, 1.13, -0.04)
      ]);
      group.add(new THREE.Mesh(new THREE.TubeGeometry(faucetCurve, 28, 0.026, 10, false), chrome));
      const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.034, 0.09, 12), chrome);
      nozzle.position.set(-0.04, 1.085, -0.04);
      group.add(nozzle);
      const lever = this.box(0.035, 0.16, 0.035, darkChrome, 0.54, 1.0, -0.19);
      lever.rotation.z = -0.18;
      group.add(lever);
    } else if (item === 'mirror') {
      const frame = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.055, 12, 30), chrome);
      frame.position.y = 0.58;
      group.add(frame);
      const face = new THREE.Mesh(new THREE.CircleGeometry(0.37, 30), new THREE.MeshStandardMaterial({ color: 0xdcecf3, roughness: 0.12, metalness: 0.12 }));
      face.position.set(0, 0.58, 0.015);
      group.add(face);
    } else if (item === 'shower') {
      group.add(this.box(1.34, 0.1, 1.04, cream, 0, 0.05, 0));
      group.add(this.box(1.24, 2.0, 0.06, glass, 0, 1.0, -0.49));
      group.add(this.box(0.06, 2.0, 0.98, glass, -0.6, 1.0, 0));
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 1.22, 12), chrome);
      pipe.position.set(0.38, 1.34, -0.38);
      group.add(pipe);
    } else if (item === 'hamper') {
      group.add(this.box(0.72, 0.76, 0.62, wicker, 0, 0.38, 0));
      group.add(this.box(0.62, 0.05, 0.52, cream, 0, 0.76, 0));
      for (const x of [-0.2, 0.2]) {
        const handle = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.02, 8, 18, Math.PI), wood);
        handle.position.set(x, 0.62, 0.34);
        group.add(handle);
      }
    } else if (item === 'bath-stool') {
      group.add(this.box(0.7, 0.12, 0.56, cream, 0, 0.48, 0));
      for (const x of [-0.25, 0.25]) for (const z of [-0.18, 0.18]) group.add(this.box(0.08, 0.46, 0.08, wood, x, 0.23, z));
    } else if (item === 'bath-cabinet') {
      group.add(this.box(1.1, 1.55, 0.48, wood, 0, 0.78, 0));
      group.add(this.box(0.92, 0.64, 0.04, cream, 0, 1.08, 0.26));
      group.add(this.box(0.92, 0.64, 0.04, cream, 0, 0.38, 0.26));
    } else if (item === 'towel-rack') {
      group.add(this.box(1.0, 0.05, 0.05, chrome, 0, 0.9, 0));
      group.add(this.box(0.4, 0.62, 0.04, fabric, -0.25, 0.56, 0.02));
      group.add(this.box(0.4, 0.62, 0.04, fabric, 0.25, 0.56, 0.02));
    } else if (item === 'bath-mat') {
      group.add(this.box(1.8, 0.035, 1.05, fabric, 0, 0.018, 0));
    } else {
      group.add(this.box(1.0, 0.55, 0.8, cream, 0, 0.28, 0));
    }

    group.userData.furnitureItem = item;
    group.traverse((child) => {
      if (!child.isMesh) return;
      child.castShadow = true;
      child.receiveShadow = true;
      child.userData.occlusionCandidate = true;
    });
    return group;
  },


  addBathroom(accent, cream, wood) {
    const defaults = [];
    const mat = this.createBathroomFurnitureMesh('bath-mat', accent, cream, wood);
    mat.position.set(-2.6, 0, 1.1);
    mat.rotation.y = -0.08;
    this.environment.add(mat);
    defaults.push({ object: mat, key: 'bath-mat', item: 'bath-mat', label: 'Tapete de banho padrão' });

    const tub = this.createBathroomFurnitureMesh('bathtub', accent, cream, wood);
    tub.position.set(-4.45, 0, 2.15);
    tub.rotation.y = Math.PI / 10;
    this.environment.add(tub);
    defaults.push({ object: tub, key: 'bathtub', item: 'bathtub', label: 'Banheira padrão' });

    const toilet = this.createBathroomFurnitureMesh('toilet', accent, cream, wood);
    toilet.position.set(4.9, 0, 2.65);
    toilet.rotation.y = Math.PI;
    this.environment.add(toilet);
    defaults.push({ object: toilet, key: 'toilet', item: 'toilet', label: 'Privada padrão' });

    const sink = this.createBathroomFurnitureMesh('sink', accent, cream, wood);
    sink.position.set(4.55, 0, -2.15);
    sink.rotation.y = Math.PI;
    this.environment.add(sink);
    defaults.push({ object: sink, key: 'sink', item: 'sink', label: 'Pia padrão' });

    const mirror = this.createBathroomFurnitureMesh('mirror', accent, cream, wood);
    mirror.position.set(4.55,1.13,-this.currentRoomDimensions.depth*.5+.229);
    mirror.rotation.y=0;
    this.environment.add(mirror);
    defaults.push({ object: mirror, key: 'mirror', item: 'mirror', label: 'Espelho padrão' });

    const shower = this.createBathroomFurnitureMesh('shower', accent, cream, wood);
    shower.position.set(-0.8, 0, -3.15);
    shower.rotation.y = Math.PI / 2;
    this.environment.add(shower);
    defaults.push({ object: shower, key: 'shower', item: 'shower', label: 'Chuveiro padrão' });

    const hamper = this.createBathroomFurnitureMesh('hamper', accent, cream, wood);
    hamper.position.set(2.35, 0, -2.75);
    hamper.rotation.y = -0.08;
    this.environment.add(hamper);
    defaults.push({ object: hamper, key: 'hamper', item: 'hamper', label: 'Cesto de roupa padrão' });

    const stool = this.createBathroomFurnitureMesh('bath-stool', accent, cream, wood);
    stool.position.set(0.95, 0, 2.35);
    stool.rotation.y = 0.2;
    this.environment.add(stool);
    defaults.push({ object: stool, key: 'bath-stool', item: 'bath-stool', label: 'Banqueta de spa padrão' });

    const cabinet = this.createBathroomFurnitureMesh('bath-cabinet', accent, cream, wood);
    cabinet.position.set(-5.65, 0, -1.15);
    cabinet.rotation.y = Math.PI / 2;
    this.environment.add(cabinet);
    defaults.push({ object: cabinet, key: 'bath-cabinet', item: 'bath-cabinet', label: 'Armário de banheiro padrão' });

    const towelRack = this.createBathroomFurnitureMesh('towel-rack', accent, cream, wood);
    towelRack.position.set(1.25, 0.15, -4.5);
    this.environment.add(towelRack);
    defaults.push({ object: towelRack, key: 'towel-rack', item: 'towel-rack', label: 'Toalheiro padrão' });

    const plant = this.addPlant(-5.95, -3.15, 0.9);
    defaults.push({ object: plant, key: 'bath-plant', item: 'plant', label: 'Planta padrão banheiro' });

    this.addCandleStand(-2.53,2.62);
    return defaults;
  },

  addCandleStand(x,z){
    const group=new THREE.Group(),tray=new THREE.Group();
    group.position.set(x,0,z);this.environment.add(group);
    tray.name='candle-tray';tray.position.y=.62;group.add(tray);
    const bronze=new THREE.MeshStandardMaterial({color:0xa5815e,metalness:.42,roughness:.46});
    const glaze=new THREE.MeshStandardMaterial({color:0x85aaa5,roughness:.43});
    const wood=this.sceneryMaterial(0xbf9d78,'wood',.65,.52);
    const wax=new THREE.MeshStandardMaterial({color:0xffe4c6,roughness:.81});
    const dark=new THREE.MeshStandardMaterial({color:0x624b45,roughness:.76});
    for(const xx of [-.205,.205])for(const zz of [-.18,.18])group.add(this.box(.064,.59,.065,wood,xx,.295,zz));
    group.add(this.softFurnitureBox(.51,.074,.46,.019,wood,0,.585,0),this.box(.46,.046,.405,glaze,0,.21,0));
    tray.add(this.softFurnitureBox(.465,.032,.365,.014,glaze,0,.025,0));
    for(const side of [-1,1]){
      tray.add(this.box(.469,.033,.018,bronze,0,.052,side*.168));
      tray.add(this.box(.018,.033,.343,bronze,side*.225,.052,0));
    }
    const flames=[];
    for(const [dx,dz,height] of [[-.128,-.068,.165],[.086,-.057,.217],[.020,.092,.112]]){
      const body=new THREE.Mesh(new THREE.CylinderGeometry(.050,.058,height,20),wax);
      body.position.set(dx,.042+height*.5,dz);tray.add(body);
      const dish=new THREE.Mesh(new THREE.CylinderGeometry(.077,.074,.016,20),bronze);
      dish.position.set(dx,.045,dz);tray.add(dish);
      const wick=this.box(.009,.032,.009,dark,dx,.049+height,dz);tray.add(wick);
      const drip=new THREE.Mesh(new THREE.SphereGeometry(.013,9,6),wax);drip.scale.y=1.8;
      drip.position.set(dx+.043,.029+height*.88,dz+.026);tray.add(drip);
      const m=new THREE.MeshBasicMaterial({color:0xffbf72,transparent:true,opacity:.88,depthWrite:false});
      const flame=new THREE.Mesh(new THREE.SphereGeometry(.018,12,8),m);
      flame.scale.set(.78,1.64,.79);flame.position.set(dx,.083+height,dz);flame.visible=false;tray.add(flame);flames.push(flame);
    }
    const point=new THREE.PointLight(0xffaa64,0,2.1,2);
    point.position.set(0,.34,.09);point.visible=false;tray.add(point);
    const effects=[{type:'candle',flames,point,phase:0}];
    const clips=[{name:'Acender velas',effect:0,targets:[]}];
    tray.userData.furnitureEffects=group.userData.furnitureEffects=effects;
    tray.userData.furnitureClips=group.userData.furnitureClips=clips;
    this.catalogScenery?.('candle-tray',[tray]);
    this.obstacles.push({minX:x-.27,maxX:x+.27,minZ:z-.24,maxZ:z+.24,dynamic:true});
    return group;
  },

  addToyShapes() {
    const materials = [0xff9a78, 0x7bc5de, 0xf5d16e, 0xa78bd1].map((color) => new THREE.MeshStandardMaterial({ color, roughness: 0.8 }));
    for (let i = 0; i < 12; i += 1) {
      const geo = i % 2 ? new THREE.IcosahedronGeometry(0.35 + (i % 3) * 0.06, 1) : new THREE.BoxGeometry(0.55, 0.55, 0.55);
      const shape = new THREE.Mesh(geo, materials[i % materials.length]);
      shape.position.set(randomBetween(-4.6, 4.6), 0.35, randomBetween(-3.5, 3.4));
      shape.rotation.set(randomBetween(0, 1), randomBetween(0, 1), randomBetween(0, 1));
      shape.castShadow = true;
      this.environment.add(shape);
    }
  },

  addPark(accent, cream, wood) {
    const path=this.box(2.1,.036,14.8,this.sceneryMaterial(0xd3b99c,'pavers',2.1,14.8),-7.1,.018,0);
    this.environment.add(path);
    {
      const benchA = this.addBench(-5.45, 2.55, wood);
      benchA.rotation.y = Math.PI;
      this.registerDefaultFurniture(benchA, 'bench-a', 'garden-bench', 'Banco padrão 1');
    }
    {
      const benchB = this.addBench(5.3, -2.25, wood);
      benchB.rotation.y = Math.PI;
      this.registerDefaultFurniture(benchB, 'bench-b', 'garden-bench', 'Banco padrão 2');
    }
    this.registerDefaultFurniture(this.addPicnicTable(0.45, 2.9, wood, cream), 'picnic-table', 'picnic-table', 'Mesa de piquenique padrão');
    this.registerDefaultFurniture(this.addPlanterBox(-0.95, -3.25, wood, accent, cream), 'planter-a', 'planter', 'Jardineira padrão 1');
    this.registerDefaultFurniture(this.addPlanterBox(5.55, 3.25, wood, accent, cream), 'planter-b', 'planter', 'Jardineira padrão 2');

    const fountain = this.createDecorationMesh('fountain');
    fountain.position.set(-4.15, 0, -1.15);
    this.environment.add(fountain);
    this.registerDefaultFurniture(fountain, 'fountain', 'fountain', 'Fonte padrão');

    const canopy = this.createDecorationMesh('pergola');
    canopy.position.set(3.1, 0, 0.55);
    canopy.rotation.y = -0.24;
    this.environment.add(canopy);
    this.registerDefaultFurniture(canopy, 'pergola', 'pergola', 'Pergolado padrão');

    const bed = this.createDecorationMesh('cozy-bed');
    bed.position.set(3.2, 0, 0.65);
    bed.rotation.y = -0.24;
    this.environment.add(bed);
    this.registerDefaultFurniture(bed, 'park-bed', 'cozy-bed', 'Caminha de descanso padrão');

    const width=this.currentRoomDimensions?.width||21.6,depth=this.currentRoomDimensions?.depth||16.8;
    for(let i=0;i<12;i++){
      const side=i<6?-1:1,j=i%6;
      const shrub=this.addScenicShrub(this.environment,side*(width*.453-(j%2)*.27),-depth*.355+j*depth*.127,.74+(i%3)*.14,i%3);
      this.catalogScenery?.('park-shrub',[shrub]);
    }
  },

  addTraining(accent, cream, wood) {
    const hurdlePositions = [
      [-6.1, -2.2], [-3.85, -0.95], [-1.55, -2.2], [0.75, -0.95], [3.05, -2.2]
    ];
    hurdlePositions.forEach(([x, z], index) => {
      const hurdle = this.createDecorationMesh('hurdle');
      hurdle.position.set(x, 0, z);
      if (index % 2) hurdle.rotation.y = Math.PI / 2;
      this.environment.add(hurdle);
      this.registerDefaultFurniture(hurdle, `hurdle-${index + 1}`, 'hurdle', `Barreira padrão ${index + 1}`);
    });

    const jumpRing = this.createDecorationMesh('jump-ring');
    jumpRing.position.set(-4.45, 0, 2.75);
    this.environment.add(jumpRing);
    this.registerDefaultFurniture(jumpRing, 'jump-ring', 'jump-ring', 'Salto com aro padrão');

    const weave = this.createDecorationMesh('weave-poles');
    weave.position.set(1.15, 0, 2.85);
    weave.rotation.y = Math.PI / 2;
    this.environment.add(weave);
    this.registerDefaultFurniture(weave, 'weave-poles', 'weave-poles', 'Postes de slalom padrão');

    const platform = this.createDecorationMesh('training-platform');
    platform.position.set(5.45, 0, 3.05);
    this.environment.add(platform);
    this.registerDefaultFurniture(platform, 'platform', 'training-platform', 'Plataforma padrão');

    const tunnel = this.createDecorationMesh('play-tunnel');
    tunnel.position.set(3.35, 0, -3.15);
    tunnel.rotation.y = Math.PI / 2;
    this.environment.add(tunnel);
    this.registerDefaultFurniture(tunnel, 'tunnel', 'play-tunnel', 'Túnel padrão');

    const ramp = this.createDecorationMesh('ramp');
    ramp.position.set(-1.15, 0, 2.75);
    this.environment.add(ramp);
    this.registerDefaultFurniture(ramp, 'ramp', 'ramp', 'Rampa padrão');

    const trainerBench = this.createDecorationMesh('trainer-bench');
    trainerBench.position.set(5.65, 0, -2.95);
    trainerBench.rotation.y = Math.PI;
    this.environment.add(trainerBench);
    this.registerDefaultFurniture(trainerBench, 'trainer-bench', 'trainer-bench', 'Banco do treinador padrão');

    const trophyShelf = this.createDecorationMesh('trophy-shelf');
    trophyShelf.position.set(-6.45, 0, 3.3);
    this.environment.add(trophyShelf);
    this.registerDefaultFurniture(trophyShelf, 'trophy-shelf', 'trophy-shelf', 'Estante de troféus padrão');

    const coneSet = this.createDecorationMesh('cone-set');
    coneSet.position.set(0.55, 0, -3.55);
    this.environment.add(coneSet);
    this.registerDefaultFurniture(coneSet, 'cone-set', 'cone-set', 'Kit de cones padrão');
  },

  addPlanterBox(x, z, wood, accent, cream) {
    const group=this.buildFlowerTrough(wood,accent,cream);
    group.scale.set(1.24,1.13,1.32);
    group.position.set(x,0,z);
    this.environment.add(group);
    return group;
  },

  buildFlowerTrough(wood, accent, cream) {
    const group=new THREE.Group(), B=(...args)=>this.softFurnitureBox(...args);
    const material=(color)=>new THREE.MeshStandardMaterial({color,roughness:.94});
    const soil=material(0x68503d), stem=material(0xffffff);
    group.add(B(1.59,.09,.55,.024,wood,0,.062,0),B(1.47,.18,.46,.021,soil,0,.2,0));
    for(const x of [-.782,.782])group.add(B(.071,.325,.57,.023,wood,x,.2,0),B(.083,.045,.61,.015,cream,x,.36,0));
    for(const z of [-.269,.269]){
      group.add(B(1.61,.326,.07,.02,wood,0,.2,z),B(1.65,.045,.087,.015,cream,0,.36,z));
      for(const y of [.143,.258])group.add(B(1.57,.013,.019,.005,accent,0,y,z*1.126));
    }
    for(const x of [-.635,.635])group.add(B(.15,.045,.54,.012,wood,x,.0225,0));
    const foliage=new THREE.InstancedMesh(new THREE.SphereGeometry(1,9,6),stem,14);
    const stalks=new THREE.InstancedMesh(new THREE.CylinderGeometry(.012,.017,1,8),stem,7);
    const flowers=new THREE.InstancedMesh(new THREE.SphereGeometry(1,9,7),stem,42);
    const np=new THREE.Matrix4(), rot=new THREE.Quaternion(), axis=new THREE.Vector3(0,0,1);
    const top=[0xe991a9,0xf9cf70,0xac9ad1,0xffefdc,0xde9581,0xf3d2c8,0x95bfae];
    const fixed=(mesh,i,x,y,z,sx,sy,sz,color,angle=0)=>{
      np.compose(new THREE.Vector3(x,y,z),rot.setFromAxisAngle(axis,angle),new THREE.Vector3(sx,sy,sz));
      mesh.setMatrixAt(i,np);mesh.setColorAt(i,new THREE.Color(color));
    };
    for(let i=0;i<7;i++){
      const x=-.609+i*.203,z=i%2?.092:-.077,h=.23+.063*(i%3),y=.283+h;
      fixed(stalks,i,x,.283+h/2,z,1,h+.026,1,0x5e8a58);
      for(const j of [0,1]){const s=j?1:-1;fixed(foliage,i*2+j,x+s*.042,.337+j*.073,z,.063,.026,.037,j?0x66975f:0x85a568,s*.47);}
      for(let k=0;k<5;k++){
        const a=k*Math.PI*2/5;
        fixed(flowers,i*6+k,x+Math.cos(a)*.048,y,z+Math.sin(a)*.048,.041,.03,.036,top[i]);
      }
      fixed(flowers,i*6+5,x,y+.026,z,.031,.019,.031,0xe5a94d);
    }
    for(const batch of [foliage,stalks,flowers]){batch.computeBoundingBox();batch.castShadow=true;batch.receiveShadow=true;group.add(batch);}
    return group;
  },

  addPicnicTable(x, z, wood, cream) {
    const group=this.buildPicnicFurniture(wood,cream,true);
    group.position.set(x,0,z);
    this.environment.add(group);
    return group;
  },

  buildPicnicFurniture(wood, cream, park=false) {
    const group=new THREE.Group(), B=(...args)=>this.softFurnitureBox(...args);
    const hardware=new THREE.MeshStandardMaterial({color:0x7c7163,roughness:.43,metalness:.38});
    const deck=park?.92:.86, seat=park?.55:.52, seatZ=park?.82:.69;
    for(let i=-2;i<=2;i++)group.add(B(park?2.20:2.06,.115,park?.235:.185,.019,wood,0,deck,i*(park?.242:.193)));
    for(const x of [-.735,.735]){
      for(const s of [-1,1]){
        const footZ=s*.43, topZ=s*.25;
        const vec=new THREE.Vector3(0,deck-.042,topZ-footZ);
        const leg=B(.126,vec.length(),.136,.017,wood,x,vec.y/2,(footZ+topZ)/2);
        leg.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),vec.normalize());
        group.add(leg,B(.159,.035,.167,.011,hardware,x,.018,footZ));
        group.add(B(.133,.087,.149,.014,wood,x,seat-.087,s*seatZ));
      }
      group.add(B(.127,.083,seatZ*2+.25,.016,wood,x,seat-.096,0));
      group.add(B(.139,.089,park?1.16:.91,.017,wood,x,deck-.087,0));
    }
    for(const s of [-1,1]){
      for(const off of [-.068,.068])group.add(B(park?2.4:2.16,.088,.124,.022,cream,0,seat,s*seatZ+off));
      group.add(B(park?2.35:2.10,.058,.078,.014,wood,0,seat-.065,s*seatZ));
      for(const x of [-.735,.735]){
        const leg=B(.105,.331,.116,.016,wood,x,.166,s*(seatZ-.048));
        group.add(leg,B(.13,.036,.15,.012,hardware,x,.019,s*(seatZ-.048)));
        const v=new THREE.Vector3(0,.225,s*(seatZ-.43));
        const brace=B(.083,v.length(),.089,.014,wood,x,.295,s*(seatZ+.43)/2);
        brace.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());group.add(brace);
      }
    }
    const fasteners=new THREE.InstancedMesh(new THREE.CylinderGeometry(.013,.013,.012,8),hardware,10);
    for(const [i,[x,z]] of [-.735,.735].flatMap(x=>[-2,-1,0,1,2].map(j=>[x,j*(park?.242:.193)])).entries())
      fasteners.setMatrixAt(i,new THREE.Matrix4().makeTranslation(x,deck+.058,z));
    fasteners.computeBoundingBox();group.add(fasteners);
    group.add(B(1.52,.078,.104,.018,wood,0,seat-.123,0));
    group.traverse(node=>{if(node.isMesh){node.castShadow=true;node.receiveShadow=true;}});
    return group;
  },

  addRampObstacle(x, z, wood, accent) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    const ramp = this.box(2.2, 0.16, 1.0, accent, 0, 0.62, 0);
    ramp.rotation.z = -0.24;
    group.add(ramp);
    group.add(this.box(0.14, 0.8, 1.0, wood, -1.0, 0.4, 0));
    group.add(this.box(0.14, 0.8, 1.0, wood, 1.0, 0.4, 0));
    this.environment.add(group);
    return group;
  },

  applyLighting(forcedPhase = null) {
    const settings = this.settingsProvider();
    let phase = forcedPhase;
    if (!phase) {
      if (!settings.realTimeLighting) phase = settings.fixedVisualTime || 'day';
      else {
        const hour = new Date().getHours();
        phase = hour < 7 ? 'night' : hour < 11 ? 'morning' : hour < 17 ? 'day' : hour < 20 ? 'sunset' : 'night';
      }
    }
    this.dayPhase = phase;
    const states = {
      morning: { bg: 0xf7dfc2, hemi: 1.9, key: 2.4, fill: 7, lamp: 0 },
      day: { bg: 0xdceef1, hemi: 2.2, key: 3.0, fill: 10, lamp: 0 },
      sunset: { bg: 0xe8b9a0, hemi: 1.35, key: 2.15, fill: 5, lamp: 4 },
      night: { bg: 0x222b46, hemi: 0.65, key: 0.75, fill: 2.2, lamp: 12 }
    };
    const state = states[phase] || states.day;
    this.scene.background.setHex(state.bg);
    if(this.sceneryCloudMaterial)
      this.sceneryCloudMaterial.color.setHex(phase==='night'?0x697897:phase==='sunset'?0xf9d7b4:phase==='morning'?0xffecdb:0xfffbef);
    if (this.scene.fog) this.scene.fog.color.setHex(state.bg);
    this.hemisphere.intensity = state.hemi;
    this.keyLight.intensity = state.key;
    this.fillLight.intensity = state.fill;
    this.lampLight.intensity = state.lamp;
    if(this.windowView?.key!==[phase,this.worldState?.weather||'clear',this.worldState?.season||'spring'].join(':'))this.updateWindowView();
    this.dispatchEvent(new CustomEvent('dayphase', { detail: { phase } }));
  },

  placePetOnBed({ sidewaysFallback = false } = {}) {
    const pet = this.currentPet;
    if (!pet) return;
    this.clearMovementPath();
    pet.model.position.copy(pet.baseModelPosition);
    pet.model.rotation.copy(pet.baseModelRotation);
    if (sidewaysFallback) pet.model.rotation.z = -Math.PI / 2;
    pet.modelHolder.rotation.set(0, this.sleepYaw, 0);
    pet.stage.position.set(this.sleepAnchor.x, 0, this.sleepAnchor.z);
    pet.stage.updateMatrixWorld(true);

    let box = new THREE.Box3().setFromObject(pet.model);
    if (box.isEmpty()) return;
    const center = box.getCenter(new THREE.Vector3());
    pet.stage.position.x += this.sleepAnchor.x - center.x;
    pet.stage.position.z += this.sleepAnchor.z - center.z;
    pet.stage.updateMatrixWorld(true);
    box = new THREE.Box3().setFromObject(pet.model);
    pet.stage.position.y += this.sleepSurfaceY - box.min.y + 0.015;
    pet.stage.updateMatrixWorld(true);
  },

  wakePetFromBed() {
    const pet = this.currentPet;
    if (!pet) return;
    this.clearMovementPath();
    pet.model.position.copy(pet.baseModelPosition);
    pet.model.rotation.copy(pet.baseModelRotation);
    pet.modelHolder.rotation.set(0, 0, 0);
    pet.stage.position.copy(this.findSafePetPosition?.(this.wakeAnchor, pet) || this.findSafePosition(this.wakeAnchor, pet.navigationRadius || 0.34));
    pet.stage.position.y = 0;
  },

  enterSleepMode(sleeping) {
    const pet = this.currentPet;
    if (sleeping) {
      this.applyLighting('night');
      this.mode = 'sleep';
      if (pet) {
        const sleepClip = ['sleep', 'lying_down_idle', 'lie_down', 'idle'].find((name) => pet.controller.has(name)) || 'idle';
        pet.controller.play(sleepClip, {
          fade: 0.6,
          loop: sleepClip === 'sleep' || sleepClip.endsWith('_idle') || sleepClip === 'idle',
          timeScale: sleepClip === 'idle' ? 0.52 : 1,
          force: true
        });
        pet.controller.update?.(0.016);
        const align = () => {
          if (this.currentPet !== pet || this.mode !== 'sleep') return;
          this.placePetOnBed({ sidewaysFallback: sleepClip === 'idle' });
        };
        align();
        requestAnimationFrame(align);
        window.setTimeout(align, 180);
        window.setTimeout(align, 720);
      }
      this.frameCurrentPet(false);
      this.baseCamera.y = Math.max(this.baseCamera.y, this.sleepSurfaceY + 1.15);
      this.baseCamera.z *= 0.92;
    } else {
      this.applyLighting();
      this.mode = 'home';
      if (pet) {
        this.wakePetFromBed();
        const wakeClip = ['get_up_from_lying_down', 'get_up_from_sitting'].find((name) => pet.controller.has(name));
        if (wakeClip) {
          const action = pet.controller.play(wakeClip, { fade: 0.3, loop: false, timeScale: 1, force: true });
          const duration = action?.getClip?.().duration || 1.2;
          window.setTimeout(() => {
            if (this.currentPet === pet && this.mode === 'home') pet.controller.play('idle', { fade: 0.28, force: true });
          }, Math.max(450, duration * 1000));
        } else {
          pet.controller.play('idle', { fade: 0.4, timeScale: 1, force: true });
        }
      }
      this.frameCurrentPet(false);
    }
  },

  getRoomSpawn(roomId = this.roomId) {
    const spawns = {
      living: new THREE.Vector3(0.2, 0, 0.95),
      garden: new THREE.Vector3(0.1, 0, 0.25),
      bedroom: new THREE.Vector3(0.8, 0, 1.45),
      kitchen: new THREE.Vector3(3.95, 0, 1.95),
      playroom: new THREE.Vector3(0.15, 0, 1.1),
      park: new THREE.Vector3(0.45, 0, -0.1),
      training: new THREE.Vector3(-4.9, 0, -2.75)
    };
    return this.findSafePosition(spawns[roomId] || new THREE.Vector3(0, 0, 0.8));
  },

  addScenicShrub(parent,x,z,scale=1,variant=0){
    const colors=[0x719770,0x83a17a,0x9aaa76],clusters=[],berryColor=[0xb16a6f,0xdeab71,0xad89a3][variant%3];
    const group=this.buildTravelAsset(parent,x,z,({box,round,mat})=>{
      const wood=mat(0x7c6959),berries=mat(berryColor);
      for(let i=0;i<7;i++){
        const a=i*2.39996,s=scale*(.91+.12*Math.cos(i*3)),dx=Math.cos(a)*s*.30,dz=Math.sin(a)*s*.26;
        box(.049,.38*s,.043,dx*.57,.20*s,dz*.56,wood,Math.cos(a)*.33,0,Math.sin(a)*.29);
        const lift=.39+(i%3)*.078;
        clusters.push([dx,lift*s,dz,.27*s,.23*s,.25*s]);
        clusters.push([dx*.66,(lift+.18)*s,dz*.72,.21*s,.16*s,.193*s]);
        if(i%2===0)for(let j=-1;j<=1;j++)round(.064*s,.069*s,.063*s,dx+j*.052*s,(lift+.11)*s,dz+.18*s,berries);
      }
    });
    const bulk=new THREE.InstancedMesh(lobedCrown(1),leafClusterMaterial(0xffffff),clusters.length),m=new THREE.Matrix4();
    for(const [i,[x,y,z,a,b,c]] of clusters.entries()){
      bulk.setMatrixAt(i,m.makeRotationY(i*.93).scale(new THREE.Vector3(a,b,c)).setPosition(x,y,z));
      bulk.setColorAt(i,new THREE.Color(colors[(variant+i)%colors.length]));
    }
    bulk.name='shrub-layered-crown';bulk.computeBoundingBox();bulk.computeBoundingSphere();bulk.castShadow=true;bulk.receiveShadow=true;group.add(bulk);
    decorateLeafShell(group,clusters,{seed:46+variant,density:7,height:scale,tint:colors[(variant+1)%3],sizeFactor:1.07});
    return group;
  },

  addScenicTree(parent,x,z,height,kind){
    const group=new THREE.Group();group.name='scenic-tree-'+kind;group.position.set(x,0,z);parent.add(group);
    const h=height, pine=kind==='pine'||kind==='snow', snow=kind==='snow', garden=kind==='garden', night=kind==='night';
    const bark=barkMaterial(night?0x77675c:0x958070);
    const shadow=new THREE.MeshStandardMaterial({color:night?0x5d655b:0x6f7746,roughness:.90});
    const branchBatches=new Map();
    const treeTube=(start,end,r1,r2,m=bark,sides=11)=>{
      const a=new THREE.Vector3(...start),b=new THREE.Vector3(...end),v=b.clone().sub(a);
      const ratio=Math.round(r2/r1*5)/5,key=m.id+':'+ratio+':'+sides;
      if(!branchBatches.has(key))branchBatches.set(key,{material:m,ratio,sides,matrices:[]});
      const pos=a.clone().addScaledVector(v,.5);
      const size=new THREE.Vector3(r1,v.length()+.022,r1);
      const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());
      branchBatches.get(key).matrices.push(new THREE.Matrix4().compose(pos,q,size));
    };
    const step=pine?0:h*.031;
    treeTube([0,-.01,0],[step,h*.38,-h*.024],h*.105,h*.068);
    treeTube([step,h*.365,-h*.024],[-step*.49,h*.82,h*.009],h*.074,h*.025);
    // Bark collars at the joins, and asymmetric young shoots on the lower trunk.
    for(const [i,[a,y]] of [[.6,.19],[2.5,.27],[4.3,.367]].entries()){
      const x=Math.sin(a)*h*.084,z=Math.cos(a)*h*.077;
      const end=[x*1.53,h*y+h*.026,z*1.50];
      treeTube([x*.68,h*y,z*.68],end,h*.024,h*.017,bark,10);
    }
    for(let i=0;i<6;i++){
      const angle=i*Math.PI/3+.18;
      treeTube([0,h*.102,0],[Math.cos(angle)*h*.19,.034,Math.sin(angle)*h*.19],h*.044,h*.013,i%3?bark:shadow,8);
    }
    if(pine){
      const foliage=[0x416f5d,0x547d68,0x6a967a].map(leafClusterMaterial);
      const needles=[];
      const frozen=new THREE.MeshStandardMaterial({color:0xd9e8e9,roughness:.92});
      for(let i=0;i<4;i++){
        const r=h*(.322-i*.053),k=h*(.39-i*.026),y=h*(.46+i*.135);
        const geo=new THREE.ConeGeometry(r,k,13,2);
        const pts=geo.attributes.position;
        for(let j=0;j<pts.count;j++){
          const y0=pts.getY(j),a=Math.atan2(pts.getZ(j),pts.getX(j));
          if(y0<-k*.30){
            pts.setY(j,y0+Math.cos(a*6+i)*h*.018);
          }
        }
        geo.computeVertexNormals();
        const leaf=new THREE.Mesh(geo,foliage[i%3]);leaf.rotation.y=i*.54;
        leaf.position.set(.017*Math.sin(i),y,0);leaf.castShadow=true;group.add(leaf);
        needles.push([0,y-k*.22,0,r*.90,k*.33,r*.90],[0,y-k*.33,0,r*.93,k*.16,r*.93]);
        if(snow){
          const cap=new THREE.Mesh(new THREE.ConeGeometry(r*.72,k*.715,13),frozen);
          cap.rotation.y=i*.54;cap.position.copy(leaf.position);cap.position.y+=k*.153;group.add(cap);
        }
      }
      decorateLeafShell(group,needles,{seed:33,density:15,height:h,pine:true,snow,tint:snow?0x7d9c8b:0x5f9876,sizeFactor:.71});
    }else{
      const tones=night?[0x465f61,0x597770,0x6e8580]:garden?[0x527e59,0x6e9b61,0x8caa67]:[0x557d62,0x719672,0x91aa78];
      const canopy=lobedCrown(2);
      const mats=tones.map(leafClusterMaterial);
      const clouds=[[],[],[]];
      for(let i=0;i<6;i++){
        const a=i*2.39996,shoulder=h*(.59+(i%3)*.074),rad=h*(.22+(i%2)*.034);
        const xx=Math.cos(a)*rad,zz=Math.sin(a)*rad;
        treeTube([i%2?step:0,shoulder-h*.22,-h*.018],[xx,shoulder,zz],h*.042,h*.013);
        clouds[i%3].push([xx,shoulder+h*.081,zz,h*(.21+(i%2)*.030),h*(.183+(i%3)*.014),h*.204]);
        clouds[(i+1)%3].push([xx*1.18,shoulder+h*.101,zz*1.16,h*.125,h*.123,h*.106]);
        clouds[(i+2)%3].push([xx*.83,shoulder+h*.161,zz*.97,h*.136,h*.116,h*.123]);
      }
      clouds[2].push([step*.2,h*.93,0,h*.237,h*.159,h*.217]);
      decorateLeafShell(group,clouds.flat(),{seed:garden?49:night?28:16,density:garden?10:9,height:h,
        tint:night?0x799c81:garden?0x8caf73:0x7eae77,sizeFactor:.79});
      clouds.forEach((rows,i)=>{
        const batch=new THREE.InstancedMesh(canopy,mats[i],rows.length);
        rows.forEach(([x,y,z,a,b,c],j)=>{
          const transform=new THREE.Matrix4().makeRotationY(j*.51);
          transform.scale(new THREE.Vector3(a,b,c)).setPosition(x,y,z);batch.setMatrixAt(j,transform);
        });
        batch.computeBoundingBox();batch.computeBoundingSphere();batch.castShadow=true;batch.receiveShadow=true;group.add(batch);
      });
    }
    for(const {material,ratio,sides,matrices} of branchBatches.values()){
      const branch=new THREE.InstancedMesh(barkCylinder(ratio,sides),material,matrices.length);
      matrices.forEach((m,i)=>branch.setMatrixAt(i,m));
      branch.computeBoundingBox();branch.computeBoundingSphere();branch.castShadow=true;branch.receiveShadow=true;group.add(branch);
    }
    return group;
  },

  buildTravelAsset(parent,x,z,design){
    const group=new THREE.Group();
    group.position.set(x,0,z);
    const batches=new Map();
    const materials=new Map();
    const mat=(color,surface='paint')=>{
      const key=color+':'+surface;
      if(!materials.has(key)){
        materials.set(key,surface==='bricks'||surface==='wood'
          ?this.sceneryMaterial(color,surface==='bricks'?'pavers':'wood',2.6,1.8)
          :new THREE.MeshStandardMaterial({color,roughness:surface==='glass'?.24:.82,
              metalness:surface==='metal'?.55:.02,
              ...(surface==='glass'?{emissive:color,emissiveIntensity:.18}:{})}));
      }
      return materials.get(key);
    };
    const put=(shape,w,h,d,x,y,z,material,rx=0,ry=0,rz=0)=>{
      const key=shape+':'+material.id;
      if(!batches.has(key))batches.set(key,{shape,material,matrices:[]});
      const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz));
      batches.get(key).matrices.push(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),q,new THREE.Vector3(w,h,d)));
    };
    const box=(w,h,d,x,y,z,m,rx=0,ry=0,rz=0)=>put('box',w,h,d,x,y,z,m,rx,ry,rz);
    const round=(w,h,d,x,y,z,m)=>put('ball',w,h,d,x,y,z,m);
    const cylinder=(w,h,d,x,y,z,m,rx=0,ry=0,rz=0)=>put('cylinder',w,h,d,x,y,z,m,rx,ry,rz);
    design({box,round,cylinder,mat,group});
    for(const {shape,material,matrices} of batches.values()){
      const geometry=shape==='box'?new THREE.BoxGeometry(1,1,1):
        shape==='ball'?new THREE.SphereGeometry(.5,12,8):new THREE.CylinderGeometry(.5,.5,1,12);
      if(matrices.length===1){
        const mesh=new THREE.Mesh(geometry,material);
        matrices[0].decompose(mesh.position,mesh.quaternion,mesh.scale);
        mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);
      }else{
        const mesh=new THREE.InstancedMesh(geometry,material,matrices.length);
        matrices.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix));
        mesh.computeBoundingBox();mesh.computeBoundingSphere();
        mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);
      }
    }
    parent.add(group);
    return group;
  },

  buildStreetHouse(parent,x,z,h,variant){
    const facade=[0xca8c74,0xd6b780,0x88a7b6,0xc2929b][variant];
    const roofColor=[0x965447,0x607783,0x596d80,0x784b60][variant];
    return this.buildTravelAsset(parent,x,z,({box,round,cylinder,mat})=>{
      const paint=mat(facade),trim=mat(0xf4e4c7),floor=mat(0x9e8878,'bricks'),roof=mat(roofColor),dark=mat(0x634c45);
      const glass=mat(0x507482,'glass'),reflect=mat(0x90bac1,'glass'),door=mat([0x647967,0x805c42,0x42626c,0x704d62][variant],'wood');
      const shutter=mat([0x75886e,0x7c644d,0x576f7c,0x8a6877][variant]),gold=mat(0xe1b76f,'metal');
      box(3.30,h,1.72,0,h*.5,0,paint);
      box(3.40,.18,1.79,0,.09,0,floor);
      for(const side of [-1,1]){
        const sx=side*1.59;
        box(.11,h-.22,.09,sx,h*.5,.875,trim);
        for(let level=.30;level<h-.12;level+=.34)box(.124,.041,.095,sx,level,.883,floor);
      }
      const windowAt=(wx,wy,w=.73,wh=.56,shutters=true)=>{
        box(w+.14,wh+.12,.068,wx,wy,.887,trim);
        box(w,wh,.035,wx,wy,.932,glass);
        box(w*.35,wh*.72,.009,wx-w*.22,wy,.957,reflect);
        box(.035,wh,.019,wx,wy,.958,trim);
        box(w,.035,.020,wx,wy+.035,.959,trim);
        box(w+.21,.094,.176,wx,wy-wh*.5-.037,.941,floor);
        if(shutters)for(const side of [-1,1]){
          const px=wx+side*(w*.50+.125);
          box(.194,wh+.075,.045,px,wy,.933,shutter);
          for(let row=-2;row<=2;row++)box(.161,.020,.026,px,wy+row*wh*.15,.964,trim);
        }
      };
      if(variant===2){
        windowAt(-.86,.97,.68,.56,false);windowAt(.87,.97,.68,.56,false);
        windowAt(-.86,h*.68);windowAt(.87,h*.68);
        box(3.32,.075,.05,0,h*.48,.891,trim);
      }else{
        windowAt(-.94,h*.58,.65,.55,variant!==3);windowAt(.94,h*.58,.65,.55,variant!==3);
        if(variant===1)windowAt(0,h*.79,.58,.39,false);
      }
      box(.85,1.43,.084,0,.727,.908,trim);
      box(.69,1.28,.05,0,.66,.965,door);
      for(const y of [.27,.57])box(.51,.19,.023,0,y,.998,shutter);
      box(.41,.28,.022,0,1.04,.999,glass);
      box(.025,.27,.024,0,1.04,1.014,trim);
      round(.075,.075,.053,.23,.67,1.027,gold);
      box(.98,.09,.36,0,.045,.93,floor);box(.83,.095,.23,0,.132,.87,floor);
      box(.72,.018,.27,0,.122,1.027,mat(0x947759,'wood'));
      for(const x of [-.58,.58]){
        box(.083,.26,.086,x,1.384,.942,dark);
        box(.059,.144,.048,x,1.381,.998,mat(0xe7cd94,'glass'));
        box(.104,.04,.121,x,1.518,.97,trim);
      }
      box(.071,.07,1.54,1.637,h-.045,0,dark);
      box(.061,h-.12,.059,1.638,h*.51,-.784,dark);
      box(.089,.043,.07,1.638,h*.69,-.781,trim);
      box(.089,.043,.071,1.638,h*.38,-.781,trim);
      // Small inset side window lives inside the footprint of the facade.
      box(.052,.47,.52,1.663,h*.66,-.252,trim);
      box(.024,.379,.409,1.695,h*.66,-.252,glass);
      box(.027,.386,.029,1.710,h*.66,-.252,trim);
      box(.069,.058,.59,1.685,h*.66-.247,-.252,floor);
      if(variant===0||variant===3){
        for(const side of [-1,1]){
          const px=side*1.07;
          box(.55,.132,.16,px,h*.58-.409,1.005,door);
          for(let j=-1;j<=1;j++){
            round(.13,.11,.11,px+j*.15,h*.58-.31,1.025,mat(0x6d935d));
            round(.072,.075,.061,px+j*.15,h*.58-.257,1.046,mat(j===0?0xffd076:0xb55f75));
          }
        }
      }
      if(variant===2){
        // Flat gutter and parapet for the four-window townhouse.
        box(3.48,.16,1.92,0,h+.025,0,dark);
        box(3.47,.115,1.88,0,h+.145,0,trim);
        for(const side of [-1,1])box(.12,.23,1.67,side*1.59,h+.235,0,paint);
        for(const front of [-1,1])box(3.28,.23,.13,0,h+.235,front*.80,paint);
      }else{
        const slope=variant===1?.50:.35;
        const rise=Math.tan(slope)*.88;
        const yc=h+.095+rise*.53;
        box(3.51,.13,1.99,0,h+.015,0,trim);
        for(const side of [-1,1]){
          const rx=side*slope;
          box(3.56,.13,1.095,0,yc,side*.48,roof,rx);
          for(let edge=-1;edge<=1;edge++)box(.053,.062,1.04,edge*1.48,yc+.08,side*.48,dark,rx);
          // Gable ends have solid inset tiers, not an open gap under the roof.
          for(let row=0;row<4;row++){
            const depth=1.74*(1-row*.215);
            box(.077,rise/3.1,depth,side*1.62,h+.06+row*rise*.255,0,paint);
          }
        }
        cylinder(.112,3.61,.112,0,yc+Math.sin(slope)*.52,0,dark,0,0,Math.PI/2);
        box(.26,.45,.27,.92,h+rise+.19,-.32,mat(0xa46855,'bricks'));
        box(.33,.078,.33,.92,h+rise+.427,-.32,dark);
      }
    });
  },

  buildFairStall(parent,x,z,variant){
    const clothColor=[0xe3a273,0x75ad94,0xb98db5,0x759cbb][variant];
    return this.buildTravelAsset(parent,x,z,({box,round,cylinder,mat,group})=>{
      const cloth=mat(clothColor),linen=mat(0xf6e6c6),beam=mat(0x795741,'wood'),top=mat(0xc69969,'wood');
      const dark=mat(0x60463e),rim=mat(0xedd9a7),green=mat(0x80a276),gold=mat(0xe0af61,'metal');
      const signAccent=mat([0xa35544,0x41785e,0x805680,0x3f6383][variant]);
      for(const sx of [-1,1])for(const sz of [-1,1]){
        const px=sx*1.52,pz=sz*.84;
        box(.105,2.13,.105,px,1.066,pz,beam);
        box(.156,.13,.156,px,.066,pz,dark);
        box(.136,.092,.136,px,1.90,pz,top);
      }
      for(const sz of [-.84,.84])box(3.17,.123,.109,0,2.035,sz,beam);
      for(const sx of [-1,1]){
        box(.108,.126,1.9,sx*1.52,2.036,0,beam);
        box(.074,.54,.099,sx*1.33,1.83,.828,beam,0,0,-sx*.75);
      }
      for(let j=-3;j<=3;j++){
        const panel=j%2?linen:cloth;
        const px=j*.455;
        box(.456,.069,1.13,px,2.17,-.52,panel,-.19);
        box(.456,.069,1.13,px,2.17,.52,panel,.19);
        box(.454,.158,.053,px,2.006,1.077,panel);
        round(.445,.139,.054,px,1.924,1.078,panel);
      }
      box(2.83,.73,.75,0,.365,.28,beam);
      for(let j=-6;j<=6;j++)box(.206,.63,.047,j*.207,.387,.675,j%2?top:cloth);
      box(2.97,.094,.85,0,.782,.28,top);
      box(2.86,.084,.061,0,.095,.694,dark);
      for(const side of [-1,1]){
        box(.055,.059,.575,side*1.397,.085,.333,dark);
        for(let i=0;i<4;i++)box(.032,.486,.095,side*1.415,.37,.097+i*.132,i%2?top:cloth);
        box(.044,.057,.585,side*1.432,.683,.332,dark);
      }
      const placardX=variant%2?.34:0;
      box(.96,.32,.066,placardX,1.512,.986,beam);
      box(.85,.24,.024,placardX,1.512,1.032,linen);
      for(const v of [-.31,.31])box(.031,.331,.026,placardX+v,1.747,.986,gold);
      round(.105,.075,.021,placardX,1.476,1.052,signAccent);
      for(const [dx,dy] of [[-.063,.017],[-.022,.059],[.022,.059],[.063,.017]])round(.035,.047,.02,placardX+dx,1.50+dy,1.052,signAccent);
      const crate=(px,py)=>{
        box(.53,.025,.36,px,py,.21,beam);
        for(const sz of [-1,1])box(.53,.123,.034,px,py+.064,.21+sz*.173,top);
        for(const sx of [-1,1])box(.034,.123,.33,px+sx*.245,py+.064,.21,top);
      };
      if(variant===0){
        crate(-.74,.848);crate(.69,.848);
        for(const x of [-.90,-.74,-.58,.53,.69,.85])for(const dz of [-.07,.065]){
          const hue=x<0?0xc78060:0xcaa05b;
          round(.139,.123,.139,x,.946,.21+dz,mat(hue));
          box(.019,.042,.019,x,.999,.21+dz,green);
        }
      }else if(variant===1){
        for(const x of [-.94,-.58,-.22,.34,.74]){
          const profile=[[0,0],[.078,0],[.104,.04],[.122,.122],[.109,.122],[.093,.048],[.064,.021],[0,.021]];
          const bowl=new THREE.Mesh(
            new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),20),
            x<0?cloth:linen
          );
          bowl.position.set(x,.83,.32);bowl.castShadow=true;group.add(bowl);
          cylinder(.16,.019,.16,x,.84,.32,rim);
        }
      }else if(variant===2){
        crate(-.76,.848);
        for(let i=0;i<4;i++){
          const x=-.95+i*.13;
          cylinder(.053,.30,.053,x,1.01,.22,dark,0,0,-.22);
          round(.106,.166,.085,x+.047,1.169,.22,mat(i%2?0xe6be71:0xbd779a));
        }
        for(const x of [.31,.61,.92]){
          round(.19,.19,.19,x,.92,.31,mat(x<.5?0x84afb9:0xe2a178));
          round(.078,.078,.078,x+.05,1.012,.34,linen);
        }
      }else{
        for(const [i,px] of [-.94,-.49,.04,.59,1.01].entries()){
          const hue=mat([0xa7c4ca,0xe7bb94,0xd6b4ce][i%3]);
          for(let k=0;k<3-(i%2);k++){
            box(.36,.047,.28,px,.858+k*.049,.24,hue,0,k*.045);
            box(.29,.014,.03,px,.865+k*.049,.385,linen);
          }
        }
      }
    });
  },

  addRoomScenery(room,size){
    const w=size.width*.5,d=size.depth*.5;
    const set=new THREE.Group();set.name='room-scenery-dressing';this.environment.add(set);
    const at=(x,z,fn)=>this.buildTravelAsset(set,x,z,fn);
    if(size.wallHeight){
      const x=w-2.25,z=-d+.34;
      const finishes={
        living:[0x9e7057,0xcf986f,0x7d9b83],bedroom:[0x917c9b,0xc8aecb,0xd8b27f],
        kitchen:[0x7e9c88,0xbccbab,0xe0ac73],playroom:[0x7a9eaf,0xcc9679,0xe6bb71],
        bathroom:[0x81a3a6,0xb9d3d1,0xf0dcaf]
      };
      const [a,b,c]=finishes[room]||finishes.living;
      at(x,z,({box,round,mat})=>{
        const timber=mat(0xa28268,'wood'),ivory=mat(0xf2e4d0),ink=mat(a),soft=mat(b),pop=mat(c);
        const y=room==='bathroom'?3.44:3.63;
        box(2.11,.096,.45,0,y,0,timber);
        for(const t of [-.80,.80])box(.076,.23,.29,t,y-.13,-.02,ink);
        if(room==='kitchen'||room==='bathroom'){
          for(const [i,px] of [-.74,-.38,-.04,.29,.63].entries()){
            box(.213,.24+i%3*.093,.24,px,y+.171+i%3*.046,0,i%2?soft:ivory);
            box(.23,.061,.255,px,y+.31+i%3*.093,0,timber);
            box(.132,.077,.015,px,y+.20,.127,pop);
          }
        }else if(room==='playroom'){
          for(const [i,px] of [-.65,0,.63].entries()){
            box(.32,.145,.23,px,y+.121,0,i%2?ink:pop);
            for(const sx of [-.10,.10])for(const sz of [-.106,.106])round(.093,.093,.053,px+sx,y+.119,sz,timber);
            round(.133,.133,.123,px+.03,y+.262,0,soft);
          }
        }else{
          for(let i=0;i<7;i++){
            const h=.23+(i%3)*.052;
            box(.104,h,.288,-.79+i*.117,y+.053+h*.5,0,[ink,soft,pop,ivory][i%4],0,0,(i===6?-.12:0));
            box(.078,.025,.013,-.79+i*.117,y+h*.69,.149,ivory);
          }
          round(.24,.23,.24,.62,y+.168,.026,ink);
          for(const j of [-1,0,1])round(.10,.24,.092,.62+j*.085,y+.36,.024,mat(0x71996a));
        }
        box(.59,.69,.047,-2.32,y+.085,-.11,timber);
        box(.503,.607,.021,-2.32,y+.085,-.076,ivory);
        round(.264,.264,.019,-2.32,y+.12,-.061,soft);
        box(.24,.031,.018,-2.32,y-.10,-.060,ink);
      });
      // Flush details decorate the room without changing navigation or furniture save data.
      at(-w+.24,1.76,({box,round,mat})=>{
        const frame=mat(0xa78568,'wood'),light=mat(0xf7e8cd),color=mat(a);
        for(const [i,z0] of [-.81,0,.81].entries()){
          box(.07,.52+i%2*.17,.65,0,2.35+i%2*.10,z0,frame);
          box(.024,.44+i%2*.17,.56,.048,2.35+i%2*.10,z0,light);
          round(.02,.25,.28,.061,2.38+i%2*.10,z0,color);
        }
      });
    }else{
      const palettes={garden:[0x7c9e61,0xe9ad83],park:[0x6d9a75,0xb3a1c6],training:[0x80a363,0xe6b86d]};
      const [leaf,flower]=palettes[room]||palettes.garden;
      for(const side of [-1,1]){
        at(side*(w-.87),-.65,({box,round,mat})=>{
          const soil=mat(0x897454),edge=mat(room==='training'?0xaa9074:0x9a8977,'bricks');
          const green=mat(leaf),petal=mat(flower);
          for(let i=0;i<4;i++){
            const z0=-3.25+i*2.13;
            box(.79,.065,1.03,0,.041,z0,soil);
            for(const sx of [-1,1])box(.095,.098,1.09,sx*.404,.05,z0,edge);
            for(const sz of [-1,1])box(.79,.095,.08,0,.049,z0+sz*.52,edge);
            for(let j=0;j<5;j++){
              const dx=(j%2?-.17:.17),dz=z0+(j-2)*.142;
              round(.29,.25,.29,dx,.175,dz,green);
              if(j%2===0)round(.129,.102,.118,dx,.288,dz,petal);
            }
          }
        });
      }
    }
  },

  addTravelScenery(parent,id,size,obstacle){
    const group=new THREE.Group();group.name='destination-scenery-dressing';parent.add(group);
    const at=(x,z,fn)=>this.buildTravelAsset(group,x,z,fn);
    const width=size.width*.5,depth=size.depth*.5;
    const shrub=(x,z,theme)=>{
      const snow=theme==='snow-trail',warm=theme==='farm'||theme==='beach';
      const fresh=this.addScenicShrub(group,x,z,warm?.92:.84,warm?1:snow?2:0);
      if(snow){
        const flakes=new THREE.InstancedMesh(lobedCrown(1),leafClusterMaterial(0xdce9e5),7);
        for(let i=0;i<flakes.count;i++){
          const a=i*2.39996;
          flakes.setMatrixAt(i,new THREE.Matrix4().makeScale(.104,.082,.095).setPosition(Math.cos(a)*.235,.52+(i%3)*.046,Math.sin(a)*.219));
        }
        flakes.computeBoundingBox();flakes.computeBoundingSphere();fresh.add(flakes);
      }
    };
    const groundLights=(x,z,warm=false)=>at(x,z,({box,round,cylinder,mat})=>{
      const base=mat(0x7f7c70,'bricks'),frame=mat(0x586b65,'metal'),gold=mat(warm?0xffd28a:0xf5e4bf,'glass');
      for(const dz of [-.76,.76]){
        cylinder(.28,.077,.28,0,.039,dz,base);
        cylinder(.075,.42,.075,0,.24,dz,frame);
        box(.135,.119,.135,0,.494,dz,gold);box(.188,.044,.188,0,.561,dz,frame);
        for(const sx of [-.066,.066])box(.023,.142,.021,sx,.498,dz+.065,frame);
      }
    });
    const smallBanner=(x,z,color)=>at(x,z,({box,round,mat})=>{
      const wood=mat(0x86664f,'wood'),ink=mat(color),linen=mat(0xf3e2b8);
      box(.11,1.52,.11,0,.761,0,wood);
      round(.15,.14,.15,0,1.55,0,linen);
      box(.78,.545,.022,.40,1.215,0,ink);
      box(.78,.026,.026,.40,1.482,.019,linen);
      box(.58,.024,.026,.40,1.057,.019,linen);
      round(.199,.191,.019,.40,1.24,.020,linen);
    });
    const crates=(x,z,color)=>at(x,z,({box,round,mat})=>{
      const timber=mat(0xa18462,'wood'),dark=mat(0x735840),item=mat(color);
      for(const [i,px] of [-.31,.31].entries()){
        box(.52,.052,.44,px,.029,0,timber);
        for(const f of [-1,1])for(const y of [.101,.211,.32]){
          box(.57,.087,.038,px,y,.207*f,timber);
          box(.038,.087,.42,px+f*.271,y,0,timber);
        }
        for(const sx of [-1,1])for(const sz of [-1,1])box(.049,.385,.049,px+sx*.261,.193,sz*.205,dark);
        for(let n=0;n<4;n++)round(.155,.143,.17,px+(n%2-.5)*.223,.353,(n<2?-.104:.093),item);
      }
    });
    if(id==='beach'){
      for(const side of [-1,1]){
        const x=side*(width-1.55),z=-.8+side*.53;
        at(x,z,({box,round,cylinder,mat})=>{
          const sand=mat(0xe3bf83),rim=mat(side<0?0x81a6b4:0xd49084),rope=mat(0xf4e6bd),shell=mat(0xf1bc98);
          for(const [i,dx] of [-.55,-.20,.17,.48].entries()){
            round(.20+i*.04,.081,.138,dx,.046,-.62+i*.23,shell);
            for(const sx of [-.052,0,.052])round(.037,.077,.11,dx+sx,.066,-.62+i*.23,rope);
          }
          box(.74,.023,1.08,.028,.018,.32,rim,0,.13);
          for(let j=0;j<5;j++)box(.73,.014,.035,.028,.034,-.12+j*.206,rope,0,.13);
          cylinder(.30,.26,.30,.52,.14,-.39,sand);
          cylinder(.332,.060,.332,.52,.3,-.39,rim);
        });
        shrub(side*(width-.98),-3.1,'beach');
      }
      at(0,-6.81,({box,cylinder,round,mat})=>{
        const deck=mat(0xbb986d,'wood'),timber=mat(0x866b53,'wood'),linen=mat(0xead9ad),blue=mat(0x6a9fa9);
        for(let j=-7;j<=7;j++)box(.44,.047,1.91,j*.438,.029,0,deck);
        for(const side of [-1,1]){
          box(.093,1.64,.093,2.07+side*.89,.88,-.41,timber);
          box(.093,1.64,.093,2.07+side*.89,.88,.50,timber);
        }
        for(let i=-4;i<=4;i++)box(.234,.077,1.23,2.07+i*.233,1.705,.058,i%2?blue:linen,-.08);
        for(const zz of [-.493,.596])box(2.14,.046,.074,2.07,1.744,zz,timber);
        box(.92,.233,.057,2.07,1.445,.565,timber);
        box(.84,.166,.028,2.07,1.444,.609,linen);
        for(let i=0;i<3;i++)box(.217,.028,.026,2.07,1.41+i*.031,.628,blue);
        for(const xx of [1.74,2.40])box(.034,.143,.022,xx,1.62,.56,timber);
        cylinder(.27,.110,.27,1.27,.847,.269,blue);
        cylinder(.204,.039,.204,1.27,.919,.269,linen);
        for(let j=-4;j<=4;j++)box(.215,.186,.04,2.07+j*.225,1.615,.654,j%2?blue:linen);
        box(1.62,.659,.49,2.07,.402,.29,timber);
        box(1.83,.061,.63,2.07,.757,.29,deck);
        for(let i=-4;i<=4;i++){
          box(.162,.521,.034,2.07+i*.177,.421,.554,i%2?deck:linen);
          box(.016,.517,.016,2.07+i*.177+.075,.422,.577,timber);
        }
        box(1.72,.048,.048,2.07,.151,.562,blue);
        for(const x of [1.57,1.83,2.29,2.54])cylinder(.13,.203,.13,x,.885,.30,x<2.07?blue:linen);
        for(const side of [-1,1]){
          for(const x of [1.33,2.86])box(.069,.54,.069,x*side,.319,-.81,timber);
          box(1.58,.053,.079,side*2.10,.546,-.81,linen);
          for(const x of [1.58,2.13,2.65])round(.113,.113,.113,x*side,.542,-.73,blue);
        }
      });
      // Open overlook at the shoreline; collision covers the kiosk counter only.
      obstacle(2.07,-6.49,1.83,.65);
    }else if(id==='forest'||id==='snow-trail'){
      for(const side of [-1,1]){
        for(const z of [-4.5,-1.4,2.25])shrub(side*(width-2.22),z,id);
        const x=side*(width-3.65),z=-.72+side*.71;
        at(x,z,({box,round,cylinder,mat})=>{
          const wood=mat(0x8c6b50,'wood'),end=mat(0xbc986d),growth=mat(id==='snow-trail'?0xe8eff2:0xc68b62);
          cylinder(.43,1.65,.43,0,.222,0,wood,0,0,Math.PI/2);
          for(const sx of [-.84,.84])cylinder(.346,.018,.346,sx,.222,0,end,0,0,Math.PI/2);
          for(let i=0;i<4;i++){
            const dx=(i-1.5)*.247;
            cylinder(.056,.125,.056,dx,.076,.41,end);
            round(.172,.104,.156,dx,.16,.41,growth);
          }
        });
        obstacle(x,z,1.78,.75);
        smallBanner(side*2.38,-depth+2.55,id==='forest'?0x719161:0x7698b2);
      }
      at(0,-5.48,({box,round,mat})=>{
        const wood=mat(0x937351,'wood'),beam=mat(0x674f41),linen=mat(0xe4d7ad);
        const snow=id==='snow-trail',leaf=mat(snow?0xe6eef1:0x7d9a69);
        for(const x of [-1.91,1.91]){
          box(.163,2.60,.163,x,1.3,0,wood);
          box(.233,.138,.233,x,.071,0,beam);
          box(.11,.63,.114,x*.90,2.285,0,wood,0,0,x*.29);
          for(let i=0;i<3;i++)round(.48,.243,.384,x+(i-1)*.21,2.63+i%2*.076,0,leaf);
        }
        box(4.24,.17,.226,0,2.61,0,wood);
        box(1.09,.309,.067,0,2.34,.175,beam);
        box(.979,.229,.022,0,2.34,.219,linen);
        for(const x of [-.26,0,.26])round(.139,.133,.018,x,2.34,.237,leaf);
      });
      for(const x of [-1.91,1.91])obstacle(x,-5.48,.25,.25);
    }else if(id==='city-street'){
      for(const x of [-9.75,-4.55,2.07,5.86,10.0]){
        at(x,1.60,({box,round,mat})=>{
          const edge=mat(0x9d7f6c,'bricks'),soil=mat(0x756459),spring=mat(0x85a276);
          box(.85,.21,.63,0,.105,0,edge);box(.72,.04,.53,0,.224,0,soil);
          for(let i=-1;i<=1;i++)round(.26,.3,.26,i*.2,.371,0,spring);
        });
        obstacle(x,1.60,.91,.69);
      }
    }else if(id==='farm'){
      crates(-8.45,-2.30,0xd3aa72);crates(6.78,.79,0x95af77);
      obstacle(-8.45,-2.30,1.22,.55);obstacle(6.78,.79,1.22,.55);
      for(const x of [-9.6,9.78])for(const z of [-4.15,-1.22,2.84])shrub(x,z,id);
      smallBanner(-2.15,-2.28,0xb68e5c);
    }else if(id==='pet-fair'){
      for(const side of [-1,1]){
        smallBanner(side*3.38,-3.55,side<0?0xb9837a:0x748fa9);
        const bx=side*7.98,bz=-1.15;
        crates(bx,bz,side<0?0xc28d77:0xd9b588);obstacle(bx,bz,1.25,.62);
        for(const z of [-.85,2.35])shrub(side*(width-1.15),z,id);
        groundLights(side*3.1,.25);
      }
      for(const side of [-1,1]){
        const x=side*5.78,z=2.06;
        at(x,z,({box,round,mat})=>{
          const deck=mat(0xbd9f7c,'wood'),velvet=mat(side<0?0xbd8e82:0x83a59b),timber=mat(0x866850,'wood'),cream=mat(0xf6e7ca);
          for(let i=-4;i<=4;i++)box(.294,.051,2.12,i*.293,.035,0,deck);
          box(1.93,.031,1.484,0,.097,0,velvet);
          for(const dx of [-.72,.72]){
            for(const z0 of [-.32,.32])box(.086,.45,.098,dx,.329,z0,timber);
            box(.29,.119,1.28,dx,.566,0,deck);
          }
          for(const z0 of [-.426,.426])box(.098,.59,.108,0,.397,z0,timber);
          box(.791,.117,1.18,0,.738,0,cream);
          for(const px of [-.23,.23])round(.212,.054,.228,px,.819,-.20,velvet);
        });
        obstacle(x,z,1.77,1.37);
      }
      at(0,-3.90,({box,round,mat})=>{
        const post=mat(0x826750,'wood'),gold=mat(0xe5c18a),fabric=[0xd18a7e,0x90b6a4,0xbe9bbb,0x789bb5].map(x=>mat(x));
        for(const sign of [-1,1]){
          box(.075,2.32,.075,sign*2.23,1.16,0,post);round(.13,.13,.13,sign*2.23,2.31,0,gold);
        }
        for(let n=0;n<11;n++){
          const x=(n-5)*.414,y=2.07+Math.abs(x)*.096;
          box(.414,.025,.025,x,y,0,gold,0,0,x*.046);
          box(.196,.142,.028,x,y-.07,0,fabric[n%4],0,0,(n%2?.13:-.13));
        }
      });
    }else if(id==='town-square'||id==='night-park'){
      for(const side of [-1,1]){
        for(const z of [-2.90,1.44,5.10]){
          shrub(side*(width-1.2),z,id);
        }
        groundLights(side*3.91,2.63,id==='night-park');
        const x=side*5.98,z=-1.25;
        at(x,z,({box,round,mat})=>{
          const stone=mat(0xb39a81,'bricks'),soil=mat(0x806d5a);
          box(1.48,.182,.72,0,.091,0,stone);box(1.28,.048,.57,0,.209,0,soil);
          for(let j=-2;j<=2;j++){
            round(.31,.28,.28,j*.255,.357,0,mat(0x789e7a));
            round(.153,.124,.162,j*.255,.475,0,mat(id==='night-park'?0xd7bc8c:0xc39dad));
          }
        });
        obstacle(x,z,1.5,.77);
      }
    }else if(id==='clinic'){
      at(-width+.38,-3.65,({box,round,mat})=>{
        const shell=mat(0xe1ebe5),lead=mat(0x719c97),fog=mat(0xa8cfd1,'glass');
        box(.45,1.83,1.40,0,.919,0,shell);
        for(const sz of [-.327,.327]){
          box(.071,1.63,.571,.255,.94,sz,fog);
          box(.05,.056,.116,.301,.91,sz,lead);
        }
        box(.52,.062,1.43,0,1.86,0,lead);
      });
      obstacle(-width+.38,-3.65,.60,1.52);
      at(width-.51,-depth+.71,({box,round,mat})=>{
        const wood=mat(0xb3a996,'wood'),trim=mat(0x76a6a3),paper=mat(0xf4e9d0);
        box(.58,.87,1.44,0,.435,0,trim);
        box(.65,.057,1.50,0,.897,0,wood);
        for(const z of [-.47,-.14,.22,.49]){
          box(.27,.04,.19,.016,.942,z,paper,0,z*.15);
          round(.104,.18,.10,.061,1.047,z,trim);
        }
      });
      obstacle(width-.51,-depth+.71,.68,1.52);
    }
  },

  addTravelSurfaceDetails(parent,id,size){
    // Shadows receive continuity across the paths; these inlays are flush and don't alter routes.
    const palette={
      forest:[0x9c8e72,0xb3a992], 'snow-trail':[0xb5c3c6,0xd9e5e4],
      farm:[0x9b8160,0xbfa87d], 'night-park':[0x738791,0x9d8f73],
      'town-square':[0xb79a7e,0xddc3a0], 'pet-fair':[0xc7a27e,0xeed8b8],
      'city-street':[0xaaa39a,0xded1b6], beach:[0xd8b78e,0xe7caa2],
      clinic:[0x719d9d,0x9fb9b3],
    };
    const [base,accent]=palette[id]||palette.forest;
    const edge=new THREE.MeshStandardMaterial({color:base,roughness:.90});
    const trim=new THREE.MeshStandardMaterial({color:accent,roughness:.84});
    const group=new THREE.Group();group.name='destination-ground-finishes';parent.add(group);
    const put=(geo,mat,rows)=>{
      const m=new THREE.InstancedMesh(geo,mat,rows.length),q=new THREE.Quaternion();
      for(const [i,[x,y,z,w,h,d,angle=0]] of rows.entries()){
        q.setFromAxisAngle(new THREE.Vector3(0,1,0),angle);
        m.setMatrixAt(i,new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),q,new THREE.Vector3(w,h,d)));
      }
      m.computeBoundingBox();m.computeBoundingSphere();m.receiveShadow=true;m.castShadow=false;
      m.userData.furnitureRayThrough=true;group.add(m);
    };
    const box=new THREE.BoxGeometry(1,1,1);
    if(['forest','snow-trail','farm','pet-fair','night-park'].includes(id)){
      const half=id==='pet-fair'?1.94:id==='night-park'?1.55:1.64;
      const rows=[],stones=[];
      for(const side of [-1,1])for(let i=0;i<18;i++){
        const z=-7.16+i*.835;
        const x=side*(half+Math.sin(i*.81)*.065);
        const variation=1+Math.sin(i*2.398)*.21;
        rows.push([x,.020,z,.139*variation,.024,.345*variation,Math.sin(i*.77)*.16]);
        if(i%3===0)stones.push([x+side*.185,.025,z+.27,.116,.037,.125,i*.39]);
      }
      put(box,edge,rows);
      put(new THREE.DodecahedronGeometry(.5,0),trim,stones);
    }else if(id==='city-street'){
      const rows=[],cross=[];
      for(let i=0;i<29;i++){
        const x=-size.width/2+.42+i*.78;
        rows.push([x,.026,4.0,.72,.035,.108,0]);
      }
      for(let i=0;i<7;i++)cross.push([.05,.029,4.55+i*.42,1.71,.014,.226,0]);
      put(box,edge,rows);put(new THREE.BoxGeometry(1,1,1),trim,cross);
    }else if(id==='beach'){
      const rows=[],pebbles=[];
      for(let i=0;i<46;i++){
        const a=i*2.39996,x=Math.sin(a)*10.4,z=-7.32+(i%5)*.49+Math.sin(i*.81)*.33;
        if(Math.abs(x)<3.0&&z<-5.8)continue;
        const s=.045+(i%4)*.019;
        rows.push([x,.016,z,s,.027,s*1.18,a]);
        if(i%4===0)pebbles.push([x+.118,.019,z+.041,s*.8,.023,s,a]);
      }
      put(new THREE.DodecahedronGeometry(.5,0),edge,rows);
      put(new THREE.IcosahedronGeometry(.5,1),trim,pebbles);
    }else if(id==='clinic'||id==='town-square'){
      const inset=[];
      const w=id==='clinic'?size.width*.5-.32:6.33,d=id==='clinic'?size.depth*.5-.33:6.82;
      for(const side of [-1,1]){
        inset.push([side*w,.012,0,.052,.018,d*2,0],[0,.012,side*d,w*2,.018,.052,0]);
      }
      const inlay=[];
      for(const sx of [-1,1])for(const sz of [-1,1]){
        for(let i=0;i<3;i++)inlay.push([sx*(w-.25-i*.243),.023,sz*(d-.243),.137,.012,.137,Math.PI/4]);
      }
      put(box,edge,inset);put(new THREE.BoxGeometry(1,1,1),trim,inlay);
    }
  },

  installClinicDisplay(group,{kind='monitor',x=0,y=0,z=0,w=.48,h=.26,rx=0}={}){
    const canvas=document.createElement('canvas');canvas.width=384;canvas.height=192;
    const ctx=canvas.getContext('2d'),texture=new THREE.CanvasTexture(canvas);
    texture.colorSpace=THREE.SRGBColorSpace;texture.minFilter=THREE.LinearFilter;texture.generateMipmaps=false;
    const bezel=new THREE.MeshStandardMaterial({color:0x394e56,roughness:.48});
    const offColor=new THREE.MeshBasicMaterial({color:0x243539});
    const face=this.softFurnitureBox(w+.128,h+.088,.071,.022,bezel,x,y,z);
    face.rotation.x=rx;group.add(face);
    const mounted=new THREE.Group();mounted.position.set(x,y,z);mounted.rotation.x=rx;group.add(mounted);
    const off=new THREE.Mesh(new THREE.PlaneGeometry(w,h),offColor);off.position.z=.036;mounted.add(off);
    const screen=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:texture}));
    screen.position.z=.039;screen.visible=false;mounted.add(screen);
    const pilot=new THREE.Mesh(new THREE.SphereGeometry(.010,9,7),new THREE.MeshBasicMaterial({color:0xcba56f}));
    pilot.position.set(w*.492,-h*.556,.049);mounted.add(pilot);
    const button=this.softFurnitureBox(.045,.023,.018,.007,new THREE.MeshStandardMaterial({color:0x8fa9a6}),w*.32,-h*.555,.041);mounted.add(button);
    const display={type:'clinic-display',mode:kind,screen,pilot,ctx,texture,phase:0,frame:-1};
    const ix=(group.userData.furnitureEffects??=[]).push(display)-1;
    (group.userData.furnitureClips??=[]).push({name:kind==='scale'?'Testar visor da balança':'Ligar monitor simulado',effect:ix,targets:[]});
    return display;
  },

  addClinicEquipment(parent,size,solid){
    const add=(id,x,z,design)=>{
      const model=this.buildTravelAsset(parent,x,z,design);
      this.catalogScenery?.(id,[model]);return model;
    };
    const wall=-size.depth*.5+.38;
    const receptionRug=this.roundedRug(4.81,2.46,0xb4cec2);
    receptionRug.position.set(-5.11,.014,2.65);receptionRug.name='clinic-waiting-rug';parent.add(receptionRug);
    const waiting=add('clinic-waiting',-5.95,2.86,({box,round,mat})=>{
      const teal=mat(0x80aaa7),steel=mat(0x75818a,'metal'),beige=mat(0xf1e6cf),soft=mat(0x90aaa1);
      for(const xx of [-1.07,0,1.07]){
        box(.98,.073,.58,xx,.388,0,steel);
        box(.949,.121,.601,xx,.478,0,teal);
        box(.941,.44,.123,xx,.735,-.245,teal,-.12);
        box(.910,.031,.577,xx,.548,0,beige);
        for(const sx of [-.36,.36])for(const sz of [-.193,.18])box(.072,.386,.076,xx+sx,.194,sz,steel);
      }
      for(const sx of [-1.64,1.64]){
        box(.101,.263,.073,sx,.538,.004,steel);
        box(.121,.065,.457,sx,.687,-.025,soft);
      }
      box(.71,.531,.54,2.29,.276,.08,steel);box(.82,.048,.626,2.29,.552,.08,teal);
      for(const [i,dx] of [-.26,.01,.21].entries())box(.22,.041+i*.009,.16,2.29+dx,.593,.084,beige,0,i*.29);
    });
    solid(-5.95,2.86,3.45,.78);solid(-3.66,2.94,.86,.66);
    add('clinic-cabinet',-5.32,wall+.12,({box,round,mat})=>{
      const white=mat(0xe8eeea),sage=mat(0x8eb3ad),steel=mat(0x586b74,'metal'),amber=mat(0xc5a678,'glass');
      const haze=mat(0xb9d0c9,'glass');
      box(1.67,.08,.55,0,.04,0,sage);
      for(const x of [-.794,.794])box(.076,1.88,.58,x,.95,0,white);
      box(1.61,1.87,.069,0,.954,-.29,white);box(1.66,.078,.61,0,1.89,0,sage);
      for(const y of [.51,1.01,1.48])box(1.58,.065,.529,0,y,-.005,sage);
      for(const [j,yy] of [.575,1.075,1.545].entries()){
        for(let i=0;i<4;i++){
          const x=-.59+i*.29;
          box(.171,.21,.17,x,yy+.107,-.034,i%2?haze:amber);
          box(.178,.048,.174,x,yy+.239,-.034,white);
          box(.104,.089,.013,x,yy+.112,.058,j%2?sage:white);
        }
      }
      for(const x of [-.389,.389]){
        box(.756,.35,.065,x,.289,.267,white);
        box(.148,.052,.044,x,.359,.319,steel);
      }
    });
    solid(-5.32,wall+.12,1.72,.64);
    add('clinic-handwash',-7.24,-1.77,({box,round,cylinder,mat,group})=>{
      const porcelain=mat(0xe9eee8),edge=mat(0x7ea8a3),metal=mat(0x778e94,'metal'),dark=mat(0x577782);
      for(const sx of [-.32,.32])for(const sz of [-.23,.23])box(.068,.78,.062,sx,.39,sz,metal);
      box(.77,.085,.54,0,.79,0,edge);
      const basin=new THREE.Mesh(new THREE.LatheGeometry([[0,0],[.081,0],[.167,.036],[.245,.114],[.229,.121],[.14,.047],[.080,.021],[0,.021]].map(([r,y])=>new THREE.Vector2(r,y)),24),porcelain);
      basin.scale.set(1.29,1,.91);basin.position.set(0,.827,.016);group.add(basin);
      const curve=new THREE.CatmullRomCurve3([[.207,.843,-.17],[.207,1.103,-.17],[.193,1.162,-.10],[.139,1.157,.051],[.122,1.11,.083]].map(p=>new THREE.Vector3(...p)));
      group.add(new THREE.Mesh(new THREE.TubeGeometry(curve,20,.025,8),metal));
      cylinder(.048,.026,.048,0,.849,.017,dark);
      for(const [x,color] of [[.128,0x7ea4b4],[.281,0xca9790]]){
        cylinder(.047,.034,.047,x,.867,-.208,metal);
        box(.062,.029,.029,x,.906,-.207,mat(color));
      }
      const trap=new THREE.CatmullRomCurve3([[0,.799,.011],[0,.539,.011],[0,.456,-.057],[0,.486,-.148],[0,.58,-.175]].map(p=>new THREE.Vector3(...p)));
      group.add(new THREE.Mesh(new THREE.TubeGeometry(trap,22,.026,10),metal));
      box(.108,.161,.092,-.29,.963,-.14,edge);box(.055,.033,.104,-.29,1.061,-.12,metal);
    });
    solid(-7.24,-1.77,.87,.63);
    add('clinic-cart',5.62,-2.55,({box,round,mat})=>{
      const frame=mat(0x778a8d,'metal'),rim=mat(0x92b8b2),white=mat(0xf0ece1),dark=mat(0x535f67),pink=mat(0xd1a692);
      for(const x of [-.33,.33])for(const z of [-.24,.24]){
        box(.058,.93,.062,x,.52,z,frame);
        round(.138,.144,.073,x,.079,z,dark);
        round(.066,.075,.075,x,.079,z,frame);
      }
      for(const y of [.24,.64,1.03]){
        box(.82,.053,.61,0,y,0,rim);
        for(const z of [-.308,.308])box(.82,.062,.03,0,y+.042,z,white);
        for(const x of [-.404,.404])box(.03,.062,.61,x,y+.042,0,white);
      }
      for(const [j,x] of [-.25,-.03,.23].entries()){
        box(.144,.053,.21,x,.702,.007,j%2?pink:white);
        box(.10,.148,.105,x,1.133,-.047,j%2?rim:white);
        box(.104,.028,.109,x,1.221,-.047,frame);
      }
      box(.26,.030,.13,.001,1.079,.18,white);
      for(const z of [-.197,.197])box(.72,.043,.042,0,.293,z,frame);
      for(const x of [-.318,.318])box(.044,.042,.498,x,.652,0,frame);
      for(const z of [-.20,.20])box(.048,.079,.049,.427,1.088,z,frame);
      box(.094,.048,.459,.462,1.134,0,frame);
      for(const dx of [-.056,.078])box(.078,.018,.027,dx,1.105,.178,pink,0,dx);
    });
    solid(5.62,-2.55,.87,.68);
    const lamp=add('clinic-exam-light',3.95,wall+.83,({box,cylinder,mat})=>{
      const steel=mat(0x8f9da4,'metal'),white=mat(0xe6ebe7),rubber=mat(0x586a75);
      cylinder(.41,.075,.41,0,.042,0,rubber);
      cylinder(.066,2.12,.066,0,1.095,0,steel);
      box(.866,.070,.069,-.414,2.16,.03,white,0,.12);
      cylinder(.113,.061,.113,-.002,2.158,.023,steel);
      box(.249,.073,.066,-.925,2.06,.102,white,0,0,.64);
    });
    const enamel=new THREE.MeshStandardMaterial({color:0xd1e2e0,roughness:.58});
    const shade=new THREE.Mesh(new THREE.CylinderGeometry(.16,.244,.141,26,1,true),enamel);
    shade.position.set(-1.041,1.92,.103);lamp.add(shade);
    const bulb=new THREE.Mesh(new THREE.SphereGeometry(.098,17,10),enamel);
    bulb.scale.set(1,.29,1);bulb.position.set(-1.041,1.873,.103);lamp.add(bulb);
    this.addLampEffect(lamp,shade,bulb,[-1.04,1.85,.10],'Acender luz de exame',0xffe7b9);
    this.environment.add(lamp);
    solid(3.95,wall+.83,.47,.47);
    const carrier=add('clinic-carrier',7.57,2.42,({box,round,mat})=>{
      const shell=mat(0x9dbaaf),frame=mat(0x5e747c,'metal'),liner=mat(0xe0d5be),trim=mat(0x6a9897);
      for(const sx of [-1,1]){
        box(.088,.237,.68,sx*.44,.202,0,shell);
        box(.088,.160,.68,sx*.44,.597,0,shell);
        box(.088,.250,.058,sx*.44,.427,-.315,shell);
        box(.088,.250,.058,sx*.44,.427,.315,shell);
        for(let j=0;j<5;j++)box(.065,.209,.048,sx*.44,.420,-.242+j*.121,trim);
        box(.110,.045,.688,sx*.443,.303,0,trim);
        box(.109,.040,.685,sx*.445,.517,0,trim);
      }
      box(.945,.09,.679,0,.047,0,trim);box(.945,.092,.68,0,.711,0,shell);
      box(.844,.562,.082,0,.353,-.305,shell);
      box(.788,.034,.523,0,.12,.00,liner);
      for(const x of [-.424,.424])box(.064,.613,.069,x,.369,.313,shell);
      box(.879,.044,.058,0,.640,.313,trim);
      box(.880,.048,.056,0,.111,.315,trim);
      box(.31,.045,.062,0,.844,-.025,frame);
      for(const x of [-.133,.133])box(.049,.111,.068,x,.789,-.025,frame);
    });
    const hinge=new THREE.Group();hinge.name='vented-carrier-hinge';hinge.position.set(-.405,0,.343);carrier.add(hinge);
    const gridMat=new THREE.MeshStandardMaterial({color:0x617782,metalness:.53,roughness:.37});
    const latchMat=new THREE.MeshStandardMaterial({color:0xb0bba9,metalness:.44,roughness:.40});
    const bars=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),gridMat,13);
    const members=[[.807,.029,.028,.4,.621,.013],[.807,.029,.028,.4,.139,.013],[.799,.027,.025,.4,.366,.017],
      [.034,.493,.031,.002,.38,.012],[.034,.487,.031,.8,.38,.013]];
    for(let i=0;i<8;i++)members.push([.024,.480,.027,.052+i*.099,.383,.018]);
    members.forEach(([w,h,d,x,y,z],i)=>bars.setMatrixAt(i,new THREE.Matrix4().makeScale(w,h,d).setPosition(x,y,z)));
    bars.computeBoundingBox();bars.computeBoundingSphere();hinge.add(bars);
    const latch=this.softFurnitureBox(.117,.083,.048,.012,latchMat,.792,.383,.045);
    hinge.add(latch,this.softFurnitureBox(.065,.027,.029,.008,gridMat,.808,.390,.076));
    for(const y of [.231,.531]){
      const pin=new THREE.Mesh(new THREE.CylinderGeometry(.019,.019,.119,12),latchMat);
      pin.position.set(-.009,y,.016);hinge.add(pin);
    }
    carrier.userData.furnitureClips=[{name:'Abrir grade da caixa',targets:[['vented-carrier-hinge','y',-1.27]]}];
    this.environment.add(carrier);
    solid(7.57,2.42,1,.76);
    const monitor=add('clinic-monitor',4.94,-4.06,({box,cylinder,round,mat})=>{
      const metal=mat(0x8b9ca4,'metal'),dark=mat(0x637680),shell=mat(0xd5e2da),base=mat(0x6f9596);
      box(.42,.063,.45,0,.112,0,base);
      for(const x of [-.16,.16])for(const z of [-.17,.17]){
        box(.052,.089,.052,x,.066,z,metal);round(.087,.101,.067,x,.049,z,dark);
      }
      cylinder(.068,1.25,.068,0,.72,0,metal);
      box(.29,.051,.279,0,1.201,.044,base);
      box(.751,.466,.201,0,1.51,.028,shell);
      for(const y of [1.407,1.462,1.516,1.57]){
        box(.019,.021,.084,.383,y,-.013,dark);
      }
      box(.357,.037,.287,0,.923,-.013,shell);
    });
    this.installClinicDisplay(monitor,{x:0,y:1.523,z:.131,w:.523,h:.283});
    const wirePts=[[.20,1.323,.143],[.233,1.087,.149],[.197,.854,.125],[.107,.806,.099],[.029,.962,.045]].map(p=>new THREE.Vector3(...p));
    const cable=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(wirePts),28,.012,8),new THREE.MeshStandardMaterial({color:0x626e77,roughness:.79}));
    monitor.add(cable);this.environment.add(monitor);
    solid(4.94,-4.06,.52,.50);
    const partition=add('clinic-divider',6.08,-3.42,({box,round,mat,group})=>{
      const foot=mat(0x73868c,'metal'),pole=mat(0xadb9b8,'metal'),textile=mat(0xb4d2c8),linen=mat(0xd5e3d7);
      for(const dz of [-.86,.86]){
        box(.39,.069,.112,0,.061,dz,foot);
        for(const dx of [-.13,.13])round(.074,.067,.089,dx,.026,dz,foot);
        box(.058,1.76,.060,0,.915,dz,pole);
      }
      box(.049,.054,1.84,0,1.775,0,pole);
      for(let j=-8;j<=8;j++){
        const zz=j*.096,xx=Math.sin(j*1.74)*.039;
        box(.044,1.395,.101,xx,.967,zz,j%3?textile:linen);
        round(.029,.032,.045,.001,1.736,zz,pole);
      }
    });
    solid(6.08,-3.42,.43,1.87);
    add('clinic-paw-art',-1.23,wall+.02,({box,round,mat})=>{
      const wood=mat(0x9d866d,'wood'),paper=mat(0xf5e8d4),ink=mat(0x77a4a1),warm=mat(0xc19882);
      for(const [i,y] of [2.12,2.99].entries()){
        const x=i?.41:.0;
        box(.721,.728,.074,x,y,0,wood);box(.64,.644,.022,x,y,.047,paper);
        round(.225,.193,.034,x,y-.046,.071,i?warm:ink);
        for(let j=0;j<4;j++){
          const a=j*.82+.33;
          round(.073,.094,.035,x+Math.cos(a)*.186,y+.033+Math.sin(a)*.15,.072,i?warm:ink);
        }
      }
    });
  },

  async buildTravelEnvironment(locationId, weather = 'clear', season = 'spring') {
    this.buildEnvironment('park',{travelId:locationId});
    this.roomId=locationId;
    const size=this.currentRoomDimensions,[ground]=TRAVEL_FINISHES[locationId]||TRAVEL_FINISHES.forest;
    const set=this.addOutdoorBackdrop(locationId,size,ground);
    const mat=(color,roughness=.86)=>new THREE.MeshStandardMaterial({color,roughness});
    const wood=mat(0x89684e),stone=mat(0xc9c7b8),accent=mat(0x619a8c),white=mat(0xf8eee1),metal=mat(0x555e63);
    const add=(w,h,d,m,x,y,z,angle=0)=>{
      const mesh=this.softFurnitureBox(w,h,d,Math.min(.045,h*.22),m,x,y,z);
      mesh.rotation.z=angle;set.add(mesh);return mesh;
    };
    const path=(w,d,style,col,x,z)=>{
      const p=this.box(w,.028,d,this.sceneryMaterial(col,style,w,d),x,.003,z);
      p.receiveShadow=true;p.castShadow=false;set.add(p);return p;
    };
    const capture=(id,start)=>this.catalogScenery?.(id,set.children.slice(start));
    const solid=(x,z,w,d)=>this.obstacles.push({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2,dynamic:true});
    const tree=(x,z,h,type='pine')=>{
      const refined=this.addScenicTree(set,x,z,h,type);
      this.catalogScenery?.('travel-tree-'+type,[refined]);
      return refined;
    };
    const lamp=(x,z,warm=false)=>{
      const holder=new THREE.Group();holder.name=warm?'night-lamp':'street-lamp';holder.position.set(x,0,z);this.environment.add(holder);
      this.buildTravelAsset(holder,0,0,({box,cylinder,mat})=>{
        const stone=mat(0xaaa196,'bricks'),iron=mat(warm?0x495e66:0x647273,'metal'),band=mat(0xb4a487,'metal');
        box(.36,.09,.36,0,.045,0,stone);
        cylinder(.19,.30,.19,0,.235,0,iron);cylinder(.132,.06,.132,0,.43,0,band);
        cylinder(.083,1.51,.083,0,1.18,0,iron);
        box(.28,.052,.28,0,1.928,0,iron);
        for(const xx of [-.112,.112])for(const zz of [-.106,.106])box(.030,.31,.030,xx,2.091,zz,iron);
        box(.32,.041,.31,0,2.248,0,iron);
        cylinder(.060,.087,.060,0,2.396,0,band);
      });
      const glaze=new THREE.MeshStandardMaterial({color:0xe7d6a8,transparent:true,opacity:.32,depthWrite:false,roughness:.45});
      const shade=this.box(.227,.291,.207,glaze,0,2.086,0);holder.add(shade);
      const globe=new THREE.Mesh(new THREE.SphereGeometry(.074,16,10),new THREE.MeshStandardMaterial({color:0xffe3ac}));
      globe.position.set(0,2.085,0);holder.add(globe);
      const cap=new THREE.Mesh(new THREE.ConeGeometry(.218,.15,4),new THREE.MeshStandardMaterial({color:warm?0x50636a:0x697376,metalness:.54,roughness:.58}));
      cap.rotation.y=Math.PI/4;cap.position.set(0,2.33,0);holder.add(cap);
      this.addLampEffect(holder,shade,globe,[0,2.10,0],warm?'Acender poste noturno':'Acender poste',0xffd09b);
      const effect=holder.userData.furnitureEffects[0];
      // Park lanterns start lit as scenery. Their emissive surfaces avoid extra active point lights.
      if(warm){
        effect.running=true;effect.phase=2;effect.defaultLit=true;shade.material.emissiveIntensity=.41;globe.material.emissiveIntensity=1.26;
        const haloMat=new THREE.ShaderMaterial({
          transparent:true,depthWrite:false,
          uniforms:{uStrength:{value:.27}},
          vertexShader:'varying vec2 vHalo;void main(){vHalo=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
          fragmentShader:'uniform float uStrength;varying vec2 vHalo;void main(){float r=length(vHalo-0.5)*2.;gl_FragColor=vec4(.93,.65,.31,(1.-smoothstep(.02,1.,r))*uStrength);}'
        });
        const halo=new THREE.Mesh(new THREE.PlaneGeometry(2.68,2.40),haloMat);
        halo.rotation.x=-Math.PI/2;halo.position.y=.018;halo.userData.furnitureRayThrough=true;
        halo.renderOrder=1;holder.add(halo);effect.halo=halo;
      }
      this.catalogScenery?.(warm?'night-lamp':'street-lamp',[holder]);
    };
    if(locationId==='beach'){
      const coast=this.sceneryMaterial(0x78bdc6,'water',size.width+64,38);
      coast.roughness=.44;
      const water=this.box(size.width+64,.075,38,coast,0,-.086,-size.depth*.5-19.19);
      water.castShadow=false;set.add(water);
      for(let i=0;i<5;i++){
        const edge=new THREE.BufferGeometry();
        const coords=[];
        for(let j=0;j<43;j++){
          const x=-22+j*1.05,z=-size.depth*.5-.43-i*.75+Math.sin(j*.46+i)*(.12+i*.045);
          coords.push(x,-.043,z);
        }
        edge.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));set.add(new THREE.Line(edge,new THREE.LineBasicMaterial({color:0xd4eee2,transparent:true,opacity:.55-i*.08})));
      }
      for(const [i,x] of [-7.3,7.25].entries()){
        const umbrella=this.buildTravelAsset(set,x,-3.95,({box,cylinder,round,mat,group})=>{
          const stand=mat(0x96744e),stripe=mat(i?0xb76d70:0x537d9a),cream=mat(0xf5e4be);
          cylinder(.068,2.16,.068,0,1.08,0,stand);
          cylinder(.34,.10,.34,0,.05,0,mat(0xb7a18b,'bricks'));
          const cover=new THREE.ConeGeometry(1.08,.55,16,1,true);
          const color=[];const c=new THREE.Color();
          // Shade panels follow the actual sixteen roof faces.
          const triangles=cover.toNonIndexed();cover.dispose();
          const u=triangles.attributes.uv;
          for(let k=0;k<u.count;k+=3){
            const panel=Math.floor((u.getX(k)+u.getX(k+1)+u.getX(k+2))/3*16)%2;
            c.copy(panel?cream.color:stripe.color);
            for(let j=0;j<3;j++)color.push(c.r,c.g,c.b);
          }
          triangles.setAttribute('color',new THREE.Float32BufferAttribute(color,3));
          const shade=new THREE.Mesh(triangles,new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.87}));
          shade.position.y=2.17;group.add(shade);
          round(.117,.13,.117,0,2.47,0,cream);
          for(let j=0;j<16;j++){
            const a=j*Math.PI/8;
            round(.16,.114,.115,Math.cos(a)*1.025,1.881,Math.sin(a)*1.025,j%2?cream:stripe);
          }
        });
        this.catalogScenery?.('umbrella',[umbrella]);
        const bench=this.buildTravelAsset(set,x,-3.08,({box,mat})=>{
          const frame=mat(0x896e59,'wood'),slats=mat(0xe3c291,'wood'),foot=mat(0x7b8383,'metal');
          for(const fx of [-.51,.51])for(const fz of [-.20,.20]){
            box(.08,.38,.082,fx,.19,fz,frame);
            box(.104,.046,.11,fx,.026,fz,foot);
          }
          for(const z0 of [-.22,-.11,0,.11,.22])box(1.3,.066,.098,0,.39,z0,slats);
          box(1.13,.08,.079,0,.31,0,frame);
        });
        this.catalogScenery?.('beach-bench',[bench]);
        solid(x,-3.08,1.42,.72);
      }
    }else if(locationId==='forest'||locationId==='snow-trail'){
      const snowy=locationId==='snow-trail';
      path(3.28,16.5,snowy?'snow':'soil',snowy?0xe7f0ee:0xad9166,0,0);
      for(let i=0;i<13;i++){
        const x=(i-6)*1.82,z=-6.42+(i%4)*.16;
        if(Math.abs(x)<2.4)continue;
        const h=2.1+(i%4)*.4;
        tree(x,z,h,snowy?'snow':i%3?'pine':'round');solid(x,z,.35*h,.39*h);
      }
      for(const x of [-7.6,7.25]){
        for(let i=0;i<5;i++){
          const m=new THREE.Mesh(new THREE.DodecahedronGeometry(.18+(i%3)*.062,0),snowy?white:stone);
          m.position.set(x+i*.21,.16,2.3+(i%2)*.25);set.add(m);
        }
      }
    }else if(locationId==='city-street'){
      path(size.width,.014+4.12,'track',0x747c83,0,6.0);
      path(size.width,2.2,'stone',0xc8beb1,0,2.85);
      for(let i=0;i<9;i++)add(.93,.014,.067,white,-8.7+i*2.18,.023,5.9).castShadow=false;
      for(let i=0;i<6;i++){
        const x=-8.9+i*3.53,h=2.42+(i%3)*.64;
        const house=this.buildStreetHouse(set,x,-6.87,h,i%4);
        this.catalogScenery?.('house-'+i%4,[house]);solid(x,-6.87,3.41,2.08);
      }
      for(const x of [-8.3,0,8.3])lamp(x,-2.5);
    }else if(locationId==='farm'){
      path(3.15,16.1,'soil',0xc6ad7e,.1,0);
      const barnStart=set.children.length;
      const barn=mat(0xb46b59),roof=mat(0x686d64);
      add(4.6,2.37,2.92,barn,-6.7,1.185,-5.97);
      for(const s of [-1,1]){
        add(2.47,.139,3.21,roof,-6.7+s*1.06,2.88,-5.97,-s*.37);
        add(.097,1.29,.07,white,-6.7+s*.846,.654,-4.47);
      }
      add(1.645,1.3,.081,wood,-6.7,.655,-4.454);add(1.78,.108,.082,white,-6.7,1.325,-4.449);
      this.buildTravelAsset(set,-6.7,-5.97,({box,round,mat})=>{
        const frame=mat(0xf0d7a7),board=mat(0xa66051,'wood'),shade=mat(0x5d5f56),brass=mat(0xd3aa66,'metal');
        for(const side of [-1,1]){
          for(let i=0;i<4;i++)box(.16,1.21,.029,side*(.11+i*.18),.658,1.57,board);
          box(.092,1.24,.037,side*.40,.65,1.596,frame,0,0,side*.51);
          round(.07,.07,.053,side*.09,.71,1.63,brass);
          box(.71,.54,.058,side*1.49,1.39,1.49,frame);
          box(.59,.42,.027,side*1.49,1.39,1.535,shade);
          box(.035,.46,.026,side*1.49,1.39,1.558,frame);
        }
        box(.59,.095,.044,0,2.10,1.49,shade);
        for(let i=-2;i<=2;i++)box(.042,.27,.052,i*.091,2.10,1.48,frame);
      });
      capture('barn',barnStart);
      solid(-6.7,-5.97,4.6,2.92);
      for(let i=0;i<5;i++){
        const x=3.3+i*.95;
        const soil=path(.66,5.25,'soil',0x806b4d,x,-4.5);
        const plants=this.buildTravelAsset(set,x,-4.5,({box,round,mat})=>{
          const stem=mat(0x60895b),leaves=mat(i%2?0x88a663:0x688f56),fruit=mat(i%2?0xb6c975:0xd2985c);
          for(let j=0;j<6;j++){
            const dz=-2.22+j*.77;
            box(.04,.24,.041,0,.132,dz,stem);
            for(const side of [-1,1]){
              round(.186,.106,.142,side*.092,.169,dz,leaves);
              round(.14,.087,.103,side*.062,.245,dz+.043,leaves);
            }
            round(.094,.096,.098,.02,.153,dz+.115,fruit);
          }
          for(const side of [-1,1])box(.075,.08,5.19,side*.324,.053,0,mat(0x9d805b,'wood'));
        });
        this.catalogScenery?.('crops',[soil,plants]);
      }
      for(let i=0;i<3;i++){
        const baleMat=this.sceneryMaterial(0xd8b474,'hay',1.85,1.1);
        const bale=new THREE.Mesh(new THREE.CylinderGeometry(.36,.355,.56,24),baleMat);
        bale.rotation.z=Math.PI/2;bale.position.set(6.2+i*.85,.361,3.89);bale.castShadow=true;set.add(bale);
        const binding=this.buildTravelAsset(set,bale.position.x,3.89,({round,mat})=>{
          const bits=mat(0xdfb975);

          for(const px of [-.279,.279])for(let j=0;j<8;j++){
            const a=j*Math.PI/4;
            round(.022,.105,.046,px,.363+Math.cos(a)*.20,Math.sin(a)*.205,bits);
          }
        });
        const rings=new THREE.Group();rings.position.copy(bale.position);set.add(rings);
        const fibre=new THREE.MeshStandardMaterial({color:0xdac181,roughness:.94});
        const bindingMat=new THREE.MeshStandardMaterial({color:0xa5834d,roughness:.91});
        for(const px of [-.17,.17]){
          const binding=new THREE.Mesh(new THREE.TorusGeometry(.362,.013,8,42),bindingMat);
          binding.rotation.y=Math.PI/2;binding.position.set(px,.002,0);rings.add(binding);
        }
        for(const sx of [-1,1]){
          const pts=[];
          for(let j=0;j<=94;j++){
            const t=j/94,a=t*Math.PI*2*3.2,r=.026+t*.315;
            pts.push(new THREE.Vector3(sx*.284,Math.cos(a)*r,Math.sin(a)*r));
          }
          const coil=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),68,.008,5,false),fibre);
          rings.add(coil);
        }
        this.catalogScenery?.('hay-bale',[bale,binding,rings]);solid(bale.position.x,3.89,.62,.76);
      }
    }else if(locationId==='pet-fair'){
      path(3.83,15.4,'pavers',0xe4c6a7,0,0);
      for(let i=0;i<4;i++){
        const x=(i-1.5)*4.64,z=-5.90;
        const stall=this.buildFairStall(set,x,z,i);
        this.catalogScenery?.('stall-'+i,[stall]);
        solid(x,z+.24,3.06,.92);
        for(const sx of [-1.52,1.52])for(const sz of [-.84,.84])solid(x+sx,z+sz,.22,.22);
      }
    }else if(locationId==='town-square'||locationId==='night-park'){
      const night=locationId==='night-park';
      path(night?3.0:12.9,13.9,'pavers',night?0x7a889d:0xcebaa5,0,0);
      for(const x of [-8.1,8.1])for(const z of [-4.8,.1,4.8]){lamp(x,z,night);solid(x,z,.38,.38);}
      for(const x of [-7.6,7.6]){
        tree(x,-5.95,night?3.48:3.02,night?'night':'round');
        solid(x,-5.95,.70,.70);
        const bench=this.createParkBench(wood,true);bench.position.set(x,0,2.55);bench.rotation.y=x>0?-.53:.53;set.add(bench);solid(x,2.55,2.3,1.1);
      }
      if(night){
        for(const sx of [-1,1])for(const [offset,z,h] of [[.73,-3.69,2.72],[.44,5.84,3.04]]){
          const tx=sx*(size.width*.5-offset);tree(tx,z,h,'night');solid(tx,z,.60,.60);
        }
      }
      if(!night){
        const fountain=this.createDecorationMesh('fountain');fountain.position.set(-6.2,0,-3.67);this.environment.add(fountain);solid(-6.2,-3.67,1.35,1.35);
      }else{
        const moon=new THREE.Mesh(new THREE.SphereGeometry(.78,20,12),new THREE.MeshBasicMaterial({color:0xf9edbf}));
        moon.position.set(5.29,7.85,-19.7);set.add(moon);
      }
    }else if(locationId==='clinic'){
      this.addRoomEnvelope('bathroom',{...size,wallHeight:5.06},{wall:0xe9f3ef,accent:0x6ba9a4},'backsplash','clinic');
      const clean=mat(0xf3f8f6),teal=mat(0x75b7b1);
      const counterStart=set.children.length;
      add(3.2,.85,1.0,clean,-3.45,.43,-3.48);add(3.21,.057,1.06,teal,-3.45,.862,-3.48);
      this.buildTravelAsset(set,-3.45,-3.48,({box,round,mat})=>{
        const ice=mat(0xc8e0dd),edge=mat(0x729a96),silver=mat(0x626f73,'metal'),glass=mat(0x66969e,'glass');
        for(const x of [-1.01,0,1.01]){
          box(.90,.57,.062,x,.425,.519,ice);
          box(.17,.036,.052,x,.598,.564,silver);
        }
        box(2.94,.083,.061,0,.064,.506,edge);
        box(.141,.038,.135,.85,.928,0,silver);
        box(.062,.236,.073,.85,1.048,0,silver);
        box(.175,.036,.108,.85,1.154,.043,silver);
        box(.55,.038,.23,-.83,.932,.095,glass);
        round(.083,.17,.083,-.27,1.02,.103,edge);
      });
      capture('clinic-counter',counterStart);
      const examStart=set.children.length;
      add(1.92,.64,1.0,teal,3.3,.32,-3.5);add(1.54,.118,.92,clean,3.3,.697,-3.5);
      for(const x of [2.7,3.9])add(.112,.097,.112,metal,x,.055,-3.5);
      this.buildTravelAsset(set,3.3,-3.5,({box,cylinder,mat})=>{
        const rail=mat(0x677c81,'metal'),pad=mat(0xdce9df),rubber=mat(0x565d60);
        for(const x of [-.62,.62])for(const z of [-.39,.39])box(.156,.058,.156,x,.034,z,rubber);
        box(1.55,.054,.83,0,.775,0,pad);
        for(const z of [-.457,.457])cylinder(.037,1.67,.037,0,.688,z,rail,0,0,Math.PI/2);
      });
      capture('exam-table',examStart);
      const scale=new THREE.Mesh(new THREE.CylinderGeometry(.63,.69,.096,24),teal);scale.position.set(4.58,.05,-.83);set.add(scale);
      const scaleTrim=this.buildTravelAsset(set,4.58,-.83,({box,round,mat})=>{
        const trim=mat(0xe4efeb),screen=mat(0x557b81,'glass'),dot=mat(0xbeedc5,'glass');
        round(1.13,.053,1.13,0,.107,0,trim);
        box(.44,.096,.206,0,.093,.47,trim);
        box(.34,.024,.138,0,.15,.472,screen);
        for(const x of [-.10,-.037,.037,.10])box(.026,.004,.061,x,.164,.477,dot);
      });
      const scaleBody=new THREE.Group();scaleBody.name='clinic-scale-with-screen';scaleBody.position.set(4.58,0,-.83);
      this.environment.add(scaleBody);scaleBody.updateMatrixWorld(true);scaleBody.attach(scale);scaleBody.attach(scaleTrim);
      const grip=new THREE.MeshStandardMaterial({color:0x91aca8,roughness:.85});
      for(const x of [-.24,0,.24]){
        const strip=this.softFurnitureBox(.126,.018,.51,.007,grip,x,.141,-.014);
        scaleBody.add(strip);
      }
      this.installClinicDisplay(scaleBody,{kind:'scale',y:.171,z:.46,w:.278,h:.085,rx:-.80});
      this.catalogScenery?.('pet-scale',[scaleBody]);
      const signStart=set.children.length;
      add(1.09,.59,.088,white,-3.45,2.13,-5.09);add(.15,.432,.046,teal,-3.45,2.13,-5.03);add(.43,.15,.046,teal,-3.45,2.13,-5.0);
      capture('clinic-sign',signStart);
      this.addClinicEquipment(set,size,solid);
      solid(-3.45,-3.48,3.2,1.03);solid(3.3,-3.5,1.92,1.0);
    }
    this.addTravelScenery(set,locationId,size,solid);
    this.addTravelSurfaceDetails(set,locationId,size);
    if(locationId==='night-park')this.applyLighting('night');
    this.setWorldState({weather,season});
    this.setDecorations([]);
    this.refreshOccludableObjects?.();
    await this.renderStableFrame();
  }
};
