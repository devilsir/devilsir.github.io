import * as THREE from '../../vendor/three.module.js';
import { clamp, lerp } from '../utils.js';

// Luz, sombras de contato, facho da janela e o estúdio de retrato da seleção.

const PHASES = {
  morning: {
    background: 0xf3e2cb, sky: 0xfff0dc, ground: 0xa88469, hemi: 1.55,
    key: 0xffdfb0, keyPower: 2.7, keyAt: [-5.5, 5.4, 4.6], rim: 0xcfe0ff, rimPower: 0.7,
    lamp: 0, beam: [1, 0.86, 0.6], beamPower: 0.6, fur: [0.34, 0.27, 0.2]
  },
  day: {
    background: 0xdcebee, sky: 0xfffaf0, ground: 0xb08f76, hemi: 1.8,
    key: 0xfff1da, keyPower: 2.75, keyAt: [-4, 7, 5], rim: 0xd8e8ff, rimPower: 0.6,
    lamp: 0, beam: [1, 0.95, 0.82], beamPower: 0.46, fur: [0.28, 0.27, 0.25]
  },
  sunset: {
    background: 0xe5a98a, sky: 0xffd0b0, ground: 0x7d4f4a, hemi: 1.12,
    key: 0xffb27c, keyPower: 2.6, keyAt: [-7, 3.8, 4.2], rim: 0xffb98a, rimPower: 1.0,
    lamp: 9, beam: [1, 0.55, 0.26], beamPower: 0.72, fur: [0.5, 0.26, 0.13]
  },
  night: {
    background: 0x1d2440, sky: 0x9aa9d6, ground: 0x5b3f35, hemi: 0.78,
    key: 0xffc894, keyPower: 1.05, keyAt: [4.2, 5.2, 4.8], rim: 0x7f9dff, rimPower: 1.15,
    lamp: 30, beam: [0.46, 0.6, 1], beamPower: 0.3, fur: [0.22, 0.27, 0.46]
  }
};

const ROOM_BACK = { living: 0xa9b7a4, bedroom: 0xb4adc6, kitchen: 0xf0e4cb, playroom: 0xf0d59c, bathroom: 0xc4d9d9, clinic: 0xc8dedc };
const OUTDOOR_NIGHT = { hemi: 0.72, key: 0x9db6ff, keyPower: 1.0 };

const furUniform = { value: new THREE.Color(0.28, 0.27, 0.25) };

// Contorno de luz no pelo: separa o pet do fundo, principalmente os escuros.
export function addFurRim(material) {
  if (!material || material.userData.furRim || !material.isMeshStandardMaterial) return;
  material.userData.furRim = true;
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uFurRim = furUniform;
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uFurRim;')
      .replace('#include <opaque_fragment>', `
        float furEdge = pow(1. - saturate(dot(normal, normalize(vViewPosition))), 2.6);
        float furSky = .45 + .55 * saturate(dot(normal, normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz)));
        outgoingLight += uFurRim * furEdge * furSky * (.35 + 1.6 * diffuseColor.rgb);
        #include <opaque_fragment>`);
  };
  material.customProgramCacheKey = () => 'fur-rim-1';
  material.needsUpdate = true;
}

const PLANE_VERTEX = `
varying vec2 vUv;
void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;

const still = (object) => { object.raycast = () => {}; object.castShadow = object.receiveShadow = false; return object; };

export const atmosphereMethods = {
  createLights() {
    this.hemisphere = new THREE.HemisphereLight(0xfffaf0, 0xb08f76, 1.8);
    this.keyLight = new THREE.DirectionalLight(0xfff1da, 2.75);
    this.keyLight.position.set(-4, 7, 5);
    const settings = this.settingsProvider?.() || {};
    const shadowSize = (this.isCoarsePointer?.() || this.isMobile?.()) ? 512 : 1024;
    this.keyLight.castShadow = !settings.lowPerformanceMode;
    this.keyLight.shadow.mapSize.set(shadowSize, shadowSize);
    this.keyLight.shadow.normalBias = 0.02;
    this.keyLight.shadow.radius = 5;
    const frustum = this.keyLight.shadow.camera;
    frustum.left = -7; frustum.right = 7; frustum.top = 7; frustum.bottom = -5; frustum.far = 22;
    // Contraluz direcional: mais barata que uma luz pontual e desenha a silhueta.
    this.rimLight = new THREE.DirectionalLight(0xd8e8ff, 0.6);
    this.rimLight.position.set(3.4, 4.2, -5.5);
    this.lampLight = new THREE.PointLight(0xffb469, 0, 10, 1.7);
    this.lampLight.position.set(3.4, 2.05, -3);
    this.scene.add(this.hemisphere, this.keyLight, this.rimLight, this.lampLight);
  },

  currentPhase(forced = null) {
    if (forced) return forced;
    const settings = this.settingsProvider();
    if (!settings.realTimeLighting) return settings.fixedVisualTime || 'day';
    const hour = new Date().getHours();
    if (hour < 6) return 'night';
    if (hour < 11) return 'morning';
    if (hour < 17) return 'day';
    return hour < 20 ? 'sunset' : 'night';
  },

  applyLighting(forcedPhase = null) {
    const phase = this.currentPhase(forcedPhase);
    const changed = this.dayPhase !== phase;
    this.dayPhase = phase;
    this.phaseState = PHASES[phase] || PHASES.day;
    if (this.sceneryCloudMaterial) {
      this.sceneryCloudMaterial.color.setHex(phase === 'night' ? 0x55638a : phase === 'sunset' ? 0xf7c9a4 : phase === 'morning' ? 0xffecdb : 0xffffff);
    }
    this.composeLight();
    if (this.windowView?.key !== [phase, this.worldState?.weather || 'clear', this.worldState?.season || 'spring'].join(':')) this.updateWindowView?.();
    if (changed) this.dispatchEvent(new CustomEvent('dayphase', { detail: { phase } }));
  },

  // Único lugar que decide a luz: hora do dia, clima e modo. Antes o clima gravava
  // por cima da hora e a noite no jardim ficava clara como o dia.
  composeLight() {
    if (!this.scene || !this.hemisphere) return;
    const state = this.phaseState || PHASES.day;
    const studio = this.mode === 'selection';
    const outdoors = !studio && this.isOutdoorEnvironment();
    const weather = this.worldState?.weather || 'clear';
    const dim = !outdoors ? 1 : { thunderstorm: 0.55, rain: 0.74, fog: 0.8, snow: 0.95, sunshine: 1.14 }[weather] || 1;
    const night = this.dayPhase === 'night';

    if (studio) {
      this.hemisphere.color.setHex(0xfff4e6);
      this.hemisphere.groundColor.setHex(0x6b5348);
      this.hemisphere.intensity = 1.0;
      this.keyLight.color.setHex(0xffe9cd);
      this.keyLight.intensity = 3.1;
      this.keyLight.position.set(-3.2, 5.4, 4.8);
      this.rimLight.color.copy(this.studioAccent || new THREE.Color(0xffd2a0));
      this.rimLight.intensity = 3.2;
      this.lampLight.intensity = 0;
      furUniform.value.set(0.4, 0.34, 0.28);
      return;
    }
    this.hemisphere.color.setHex(state.sky);
    this.hemisphere.groundColor.setHex(state.ground);
    this.hemisphere.intensity = (outdoors && night ? OUTDOOR_NIGHT.hemi : state.hemi) * dim;
    this.keyLight.color.setHex(outdoors && night ? OUTDOOR_NIGHT.key : state.key);
    this.keyLight.intensity = (outdoors && night ? OUTDOOR_NIGHT.keyPower : state.keyPower) * dim;
    this.keyLight.position.set(...state.keyAt);
    this.rimLight.color.setHex(state.rim);
    this.rimLight.intensity = state.rimPower;
    this.lampLight.intensity = outdoors ? 0 : state.lamp;
    this.glowLampShades();
    furUniform.value.setRGB(...state.fur);

    const background = new THREE.Color(state.background);
    if (outdoors) {
      const tint = { rain: 0x9fb1bd, thunderstorm: 0x5f6b7c, snow: 0xd9e6ee, fog: 0xc6cfce, sunshine: 0xbfe2f2, rainbow: 0xcfe3f2 }[weather]
        ?? { spring: 0xbfe0ee, summer: 0xaedcf0, autumn: 0xe6d3b8, winter: 0xd7e4ec }[this.worldState?.season || 'spring'];
      const sky = new THREE.Color(tint);
      if (night) sky.multiply(new THREE.Color(0x26345f));
      else if (this.dayPhase === 'sunset') sky.lerp(new THREE.Color(0xf0a070), 0.62);
      else if (this.dayPhase === 'morning') sky.lerp(new THREE.Color(0xffe2c2), 0.35);
      background.copy(sky);
    }
    else {
      // Sem parede à direita, o vazio imita a continuação da parede em penumbra.
      const wall = new THREE.Color(ROOM_BACK[this.roomId] || 0x8f9a8a);
      background.lerp(wall, 0.72).multiplyScalar(night ? 0.42 : 0.6);
    }
    this.scene.background?.copy?.(background);
    if (this.windowBeam) {
      const covered = ['rain', 'thunderstorm', 'fog', 'snow'].includes(weather) ? 0.35 : 1;
      this.windowBeam.color.value.setRGB(...state.beam);
      this.windowBeam.power.value = state.beamPower * covered;
      this.windowBeam.group.visible = this.windowBeam.power.value > 0.02;
    }
  },

  setWorldState({ weather = this.worldState.weather, season = this.worldState.season } = {}) {
    this.worldState = { weather, season };
    if (!this.scene || !this.hemisphere) return;
    this.applyLighting(this.mode === 'sleep' ? 'night' : null);
    const settings = this.settingsProvider();
    const reduced = settings.reducedMotion || settings.reducedWeatherEffects || settings.lowPerformanceMode;
    const outdoors = this.isOutdoorEnvironment();
    const size = this.currentRoomDimensions || { width: 16, depth: 12 };
    const night = this.dayPhase === 'night';
    let kind = null;
    if (outdoors) {
      if (['rain', 'thunderstorm', 'snow', 'wind'].includes(weather)) kind = weather;
      else if (night && season !== 'winter') kind = 'fireflies';
      else if (season === 'autumn') kind = 'leaves';
      else if (season === 'spring') kind = 'petals';
    } else if (this.windowBeam && !night) kind = 'motes';
    const beam = this.windowBeam;
    this.weatherField?.set(kind, {
      density: reduced ? 0.35 : this.isMobile() ? 0.65 : 1,
      width: kind === 'motes' ? 2.8 : Math.min(17, size.width),
      depth: kind === 'motes' ? 3.6 : Math.min(12, size.depth),
      x: kind === 'motes' ? beam.x : 0,
      z: kind === 'motes' ? beam.z + 2.9 : 0
    });
    if (this.rainbow) {
      this.rainbow.removeFromParent();
      this.disposeObject(this.rainbow);
      this.rainbow = null;
    }
    if (outdoors && weather === 'rainbow') this.addRainbow(size);
  },

  addRainbow(size) {
    const material = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: PLANE_VERTEX,
      fragmentShader: `varying vec2 vUv;
        vec3 hue(float h){ return clamp(abs(mod(h*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.); }
        void main(){ float t=vUv.y; float a=smoothstep(0.,.18,t)*smoothstep(1.,.82,t)*smoothstep(0.,.16,vUv.x)*smoothstep(1.,.84,vUv.x);
          gl_FragColor=vec4(mix(vec3(1.),hue((1.-t)*.78),.72),a*.5); }`
    });
    const inner = 5.4;
    const outer = 6.4;
    const segments = 64;
    const geometry = new THREE.PlaneGeometry(1, 1, segments, 1);
    const position = geometry.attributes.position;
    const uv = geometry.attributes.uv;
    for (let i = 0; i < position.count; i += 1) {
      const angle = Math.PI * (1 - uv.getX(i));
      const radius = lerp(inner, outer, uv.getY(i));
      position.setXYZ(i, Math.cos(angle) * radius, Math.sin(angle) * radius, 0);
    }
    this.rainbow = still(new THREE.Mesh(geometry, material));
    this.rainbow.position.set(1.2, -0.6, -size.depth * 0.5 - 6.5);
    this.scene.add(this.rainbow);
  },

  // A luz quente nasce da luminária que está na sala, onde quer que ela tenha sido posta.
  placeLampLight() {
    if (!this.lampLight?.isLight) return;
    const lamps = [...(this.defaultFurnitureObjects || []), ...(this.decorationGroup?.children || [])]
      .filter((object) => object.visible && /lamp/.test(String(object.userData.furnitureItem || object.userData.defaultFurnitureKey || '')));
    const lamp = lamps[0];
    if (lamp) this.lampLight.position.set(lamp.position.x, lamp.position.y + 1.72 * lamp.scale.x, lamp.position.z + 0.12);
    else this.lampLight.position.set(1.6, 2.9, -2.2);
    this.glowLamps = lamps.flatMap((object) => (object.userData.furnitureEffects || []).filter((effect) => effect.type === 'lamp' && effect.shade));
    this.glowLampShades();
  },

  glowLampShades() {
    const lit = this.dayPhase === 'night' || this.dayPhase === 'sunset';
    for (const effect of this.glowLamps || []) {
      effect.shade.material.emissiveIntensity = lit ? (this.dayPhase === 'night' ? 0.62 : 0.4) : 0.04;
      if (effect.bulb) effect.bulb.material.emissiveIntensity = lit ? 1.4 : 0.08;
    }
  },

  // ---------- Sombras de contato ----------
  createPetShadow(pet) {
    const material = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { uPower: { value: 0.5 } }, vertexShader: PLANE_VERTEX,
      fragmentShader: `varying vec2 vUv; uniform float uPower;
        void main(){ float d=length(vUv-.5)*2.; float a=pow(smoothstep(1.,.0,d),1.7)*uPower; gl_FragColor=vec4(.1,.055,.03,a); }`
    });
    const mesh = still(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material));
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = 0.034;
    mesh.renderOrder = 1;
    mesh.name = 'contact-shadow';
    const holder = new THREE.Group();
    holder.add(mesh);
    pet.stage.add(holder);
    pet.shadow = { holder, mesh, power: material.uniforms.uPower };
  },

  updatePetShadows() {
    for (const pet of this.pets.values()) {
      if (!pet.shadow) continue;
      const { holder, mesh, power } = pet.shadow;
      const offset = pet.modelHolder.position;
      const height = Math.max(0, offset.y);
      holder.position.set(offset.x, 0, offset.z);
      holder.rotation.y = pet.modelHolder.rotation.y;
      const spread = 1 + height * 0.5;
      mesh.scale.set(pet.size.x * 1.55 * spread, pet.size.z * 1.02 * spread, 1);
      power.value = clamp(0.52 - height * 0.42, 0.08, 0.52);
      mesh.visible = !(pet === this.currentPet && this.tub);
    }
  },

  refreshContactShadows() {
    if (!this.scene || !this.hemisphere?.isLight) return;
    const previous = this.contactShadows;
    const boxes = [];
    const collect = (object) => {
      if (!object?.visible) return;
      const kind = object.userData?.furnitureItem || object.userData?.defaultFurnitureKey || '';
      if (/rug|mat|mirror|upper/.test(String(kind)) || object.position.y > 0.4) return;
      const yaw = object.rotation.y;
      object.rotation.y = 0;
      object.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(object);
      object.rotation.y = yaw;
      object.updateMatrixWorld(true);
      if (box.isEmpty() || !Number.isFinite(box.min.x) || box.max.y < 0.12 || box.min.y > 0.35) return;
      const width = box.max.x - box.min.x;
      const depth = box.max.z - box.min.z;
      if (width > 9 || depth > 9) return;
      const center = new THREE.Vector3((box.min.x + box.max.x) / 2 - object.position.x, 0, (box.min.z + box.max.z) / 2 - object.position.z);
      center.applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
      boxes.push({ x: object.position.x + center.x, z: object.position.z + center.z, width, depth, yaw, open: /table|desk|bench|stool/.test(String(kind)) });
    };
    (this.defaultFurnitureObjects || []).forEach(collect);
    (this.decorationGroup?.children || []).forEach(collect);
    previous?.removeFromParent();
    previous?.geometry.dispose();
    previous?.material.dispose();
    this.contactShadows = null;
    if (!boxes.length) return;
    const margin = 0.42;
    const geometry = new THREE.PlaneGeometry(1, 1);
    const shape = new Float32Array(boxes.length * 3);
    boxes.forEach((box, index) => shape.set([box.width, box.depth, box.open ? 0.24 : 0.46], index * 3));
    geometry.setAttribute('aShape', new THREE.InstancedBufferAttribute(shape, 3));
    const mesh = still(new THREE.InstancedMesh(geometry, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      vertexShader: `attribute vec3 aShape; varying vec2 vPoint; varying vec3 vShape;
        void main(){ vShape=aShape; vPoint=(uv-.5)*(aShape.xy+${(margin * 2).toFixed(2)}); gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }`,
      fragmentShader: `varying vec2 vPoint; varying vec3 vShape;
        void main(){ vec2 q=abs(vPoint)-vShape.xy*.5+.16; float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.16;
          float a=pow(1.-smoothstep(-.22,${margin.toFixed(2)},d),1.8)*vShape.z; gl_FragColor=vec4(.1,.055,.03,a); }`
    }), boxes.length));
    const matrix = new THREE.Matrix4();
    const quaternion = new THREE.Quaternion();
    const euler = new THREE.Euler();
    boxes.forEach((box, index) => {
      quaternion.setFromEuler(euler.set(-Math.PI / 2, box.yaw, 0, 'YXZ'));
      matrix.compose(new THREE.Vector3(box.x, 0.03 + index * 0.0002, box.z), quaternion, new THREE.Vector3(box.width + margin * 2, box.depth + margin * 2, 1));
      mesh.setMatrixAt(index, matrix);
    });
    mesh.frustumCulled = false;
    mesh.renderOrder = 1;
    mesh.name = 'contact-shadows';
    this.contactShadows = mesh;
    this.scene.add(mesh);
  },

  // ---------- Facho da janela ----------
  addWindowBeam(x, z) {
    const color = { value: new THREE.Color(1, 0.9, 0.7) };
    const power = { value: 0 };
    const group = new THREE.Group();
    group.name = 'room-structure-window-beam';
    const patchMaterial = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uColor: color, uPower: power }, vertexShader: PLANE_VERTEX,
      fragmentShader: `varying vec2 vUv; uniform vec3 uColor; uniform float uPower;
        float band(float v,float a,float b,float s){ return smoothstep(a-s,a+s,v)*(1.-smoothstep(b-s,b+s,v)); }
        void main(){ float s=mix(.045,.018,vUv.y);
          float columns=band(vUv.x,.08,.475,s)+band(vUv.x,.525,.92,s);
          float rows=band(vUv.y,.06,.475,s)+band(vUv.y,.525,.94,s);
          float a=columns*rows*mix(.5,1.,vUv.y);
          gl_FragColor=vec4(uColor*a*uPower*.62,1.); }`
    });
    const patch = still(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), patchMaterial));
    const width = 3.1;
    const near = 1.5;
    const far = 5.3;
    const skew = 1.05;
    const corners = [[-width / 2, near], [width / 2, near], [-width / 2 + skew, far], [width / 2 + skew, far]];
    corners.forEach(([px, pz], index) => patch.geometry.attributes.position.setXYZ(index, x + px, 0.036, z + pz));
    patch.renderOrder = 2;
    group.add(patch);

    const sheets = 3;
    const vertices = [];
    const uvs = [];
    const indices = [];
    for (let i = 0; i < sheets; i += 1) {
      const t = (i + 0.5) / sheets;
      const y = lerp(1.6, 3.0, t);
      const land = lerp(near, far, t);
      const base = vertices.length / 3;
      vertices.push(x - 1.3, y, z + 0.1, x + 1.3, y, z + 0.1, x - width / 2 + skew * t, 0.05, z + land, x + width / 2 + skew * t, 0.05, z + land);
      uvs.push(0, 1, 1, 1, 0, 0, 1, 0);
      indices.push(base, base + 2, base + 1, base + 2, base + 3, base + 1);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geometry.setIndex(indices);
    const shaft = still(new THREE.Mesh(geometry, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uColor: color, uPower: power }, vertexShader: PLANE_VERTEX,
      fragmentShader: `varying vec2 vUv; uniform vec3 uColor; uniform float uPower;
        void main(){ float across=smoothstep(0.,.16,vUv.x)*smoothstep(1.,.84,vUv.x)*(1.-.55*smoothstep(.045,.0,abs(vUv.x-.5)));
          float along=smoothstep(0.,.3,vUv.y)*(.35+.65*vUv.y);
          gl_FragColor=vec4(uColor*across*along*uPower*.115,1.); }`
    })));
    shaft.renderOrder = 4;
    group.add(shaft);
    group.traverse((child) => { child.userData.excludeFromOcclusion = true; });
    this.environment.add(group);
    this.windowBeam = { group, color, power, x, z };
  },

  // ---------- Estúdio de retrato (tela de escolha) ----------
  createSelectionLamp() {
    const studio = new THREE.Group();
    studio.name = 'portrait-studio';
    const accent = { value: new THREE.Color(0xff9b58) };
    const wall = still(new THREE.Mesh(new THREE.SphereGeometry(15, 32, 20), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, uniforms: { uAccent: accent },
      vertexShader: 'varying vec3 vPos; void main(){ vPos=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec3 vPos; uniform vec3 uAccent;
        void main(){ vec3 d=normalize(vPos);
          float glow=exp(-pow(length(vec2(d.x*1.2,(d.y+.06)*1.45))*(d.z<0.?1.:3.),2.)*3.4);
          vec3 deep=mix(vec3(.085,.062,.056),uAccent*.16,.55);
          vec3 lit=mix(uAccent,vec3(1.,.9,.78),.34)*.74;
          vec3 c=mix(deep,lit,glow); c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.012;
          gl_FragColor=vec4(c,1.); }`
    })));
    wall.renderOrder = -2;
    const floor = still(new THREE.Mesh(new THREE.CircleGeometry(9, 56), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { uAccent: accent }, vertexShader: PLANE_VERTEX,
      fragmentShader: `varying vec2 vUv; uniform vec3 uAccent;
        void main(){ float d=length(vUv-.5)*2.; float pool=exp(-d*d*15.);
          gl_FragColor=vec4(mix(uAccent,vec3(1.,.9,.78),.42)*.62,pool*.78); }`
    })));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.2;
    floor.renderOrder = -1;
    const shade = new THREE.Mesh(new THREE.CircleGeometry(5, 40), new THREE.ShadowMaterial({ opacity: 0.32 }));
    shade.rotation.x = -Math.PI / 2;
    shade.position.y = -0.195;
    shade.receiveShadow = true;
    shade.raycast = () => {};

    const plinth = new THREE.Group();
    const stone = new THREE.MeshStandardMaterial({ color: 0xf3ebdf, roughness: 0.46 });
    const brass = new THREE.MeshStandardMaterial({ color: 0xc99a56, roughness: 0.3, metalness: 0.6 });
    const profile = [[0, 0], [0.955, 0], [0.985, -0.012], [1, -0.035], [1, -0.115], [1.035, -0.13], [1.045, -0.155], [1.045, -0.2], [0, -0.2]];
    const body = new THREE.Mesh(new THREE.LatheGeometry(profile.reverse().map(([r, y]) => new THREE.Vector2(r, y)), 64), stone);
    body.receiveShadow = body.castShadow = true;
    const band = new THREE.Mesh(new THREE.TorusGeometry(1.004, 0.011, 8, 72), brass);
    band.rotation.x = Math.PI / 2;
    band.position.y = -0.075;
    plinth.add(body, band);
    plinth.traverse((child) => { child.raycast = () => {}; });
    studio.add(wall, floor, shade, plinth);
    studio.visible = false;
    this.scene.add(studio);
    this.selectionLamp = studio;
    this.studio = { group: studio, plinth, accent, target: accent.value.clone(), clock: 0 };
  },

  setStudioAccent(hex) {
    this.studio?.target.set(hex);
    this.studioAccent = new THREE.Color(hex).lerp(new THREE.Color(0xffffff), 0.35);
    if (this.mode === 'selection') this.rimLight.color.copy(this.studioAccent);
  },

  showStudio(visible) {
    if (!this.studio) return;
    this.studio.group.visible = visible;
    for (const object of [this.environment, this.contactShadows, this.weatherField?.points, this.ambientPopulationGroup, this.wildlifeGroup, this.coat?.points, this.eventGroup, this.emergentEventGroup, this.rainbow]) {
      if (object) object.visible = !visible;
    }
    this.composeLight();
  },

  fitSelectionMagic(size) {
    if (!this.studio || !size) return;
    const radius = 0.5 * Math.hypot(size.x, size.z) * 1.12 + 0.1;
    this.studio.plinth.scale.set(radius, 1, radius);
  },

  updateSelectionMagic(time) {
    if (!this.studio || this.mode !== 'selection') return;
    this.studio.accent.value.lerp(this.studio.target, 0.07);
    const now = time * 0.001;
    if (now - this.studio.clock > 0.34 && this.fx) {
      this.studio.clock = now;
      const angle = Math.random() * 6.283;
      const radius = 0.9 + Math.random() * 1.5;
      const { r, g, b } = this.studioAccent || { r: 1, g: 0.86, b: 0.6 };
      this.fx.spawn({
        x: Math.cos(angle) * radius, y: Math.random() * 0.8, z: Math.sin(angle) * radius * 0.6 - 0.4, vy: 0.12 + Math.random() * 0.16, sway: 0.12, swayRate: 0.8,
        size: 0.03 + Math.random() * 0.05, pop: 0.9, life: 5, fadeAt: 0.5, alpha: 0.75, sprite: 0, add: 1, r, g, b
      });
    }
  }
};
