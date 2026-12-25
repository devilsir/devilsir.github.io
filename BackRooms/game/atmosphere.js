// =============================================================================
// game/atmosphere.js — O ar e a luz de cada lugar (game.atmosphere):
//   reflexos   um mapa de ambiente feito das cores do bioma (teto com luminárias,
//              paredes, piso): metal, azulejo molhado e olhos ganham brilho
//   poeira     partículas no ar que só aparecem onde a lanterna ou a luz batem
//   sombras    mancha macia sob os pés de NPCs, amigos e entidades
// biome.air = { dust: 0..2, color } muda a poeira (0 = nenhuma; ex.: chuva).
// Na qualidade baixa ficam só as sombras.
// =============================================================================
import * as THREE from 'three';

const BOX = 11; // m: a poeira ocupa uma caixa em volta da câmera, que se repete
const DUST = 520;
const BLOBS = 40;

/** Sala minúscula com as cores do bioma, "fotografada" num mapa de reflexos. */
function bakeEnvironment(renderer, b) {
  const s = new THREE.Scene();
  const disposables = [];
  const mat = (c, k = 1) => {
    const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide });
    disposables.push(m);
    return m;
  };
  const sky = new THREE.Color(b.hemi.sky);
  const box = new THREE.BoxGeometry(10, 4, 10);
  const wall = mat(sky, 0.42);
  s.add(new THREE.Mesh(box, [wall, wall, mat(sky, 0.6), mat(b.hemi.ground, 0.8), wall, wall]));
  const lamp = new THREE.PlaneGeometry(1.2, 2.2).rotateX(Math.PI / 2);
  const lm = mat(b.lights.color, b.lights.style === 'none' ? 2 : 7);
  for (const [x, z] of [[-3, -3], [0, 0], [3, 3], [3, -3], [-3, 3]]) {
    const m = new THREE.Mesh(lamp, lm);
    m.position.set(x, 1.95, z);
    s.add(m);
  }
  const pm = new THREE.PMREMGenerator(renderer);
  const rt = pm.fromScene(s, 0.03, 0.1, 30);
  pm.dispose();
  box.dispose();
  lamp.dispose();
  disposables.forEach((d) => d.dispose());
  return rt.texture;
}

function dustPoints(sprite) {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(DUST * 3);
  const seed = new Float32Array(DUST);
  for (let i = 0; i < DUST; i++) {
    pos.set([Math.random() * BOX, Math.random() * BOX, Math.random() * BOX], i * 3);
    seed[i] = Math.random();
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uCam: { value: new THREE.Vector3() },
      uMap: { value: sprite },
      uFPos: { value: new THREE.Vector3() },
      uFDir: { value: new THREE.Vector3(0, 0, -1) },
      uFCos: { value: 0.88 },
      uFlash: { value: 0 },
      uRoom: { value: 0 },
      uColor: { value: new THREE.Color(1, 0.95, 0.82) },
      uPx: { value: 1 },
    },
    vertexShader: /* glsl */ `
      uniform float uTime; uniform vec3 uCam; uniform vec3 uFPos; uniform vec3 uFDir;
      uniform float uFCos; uniform float uFlash; uniform float uRoom; uniform float uPx;
      attribute float aSeed; varying float vA;
      void main() {
        vec3 p = position;
        float t = uTime * (0.4 + aSeed * 0.6);
        p += vec3(sin(t * 0.31 + aSeed * 40.0) * 0.5, sin(t * 0.17 + aSeed * 71.0) * 0.35 - uTime * 0.02, cos(t * 0.23 + aSeed * 23.0) * 0.5);
        p = uCam + mod(p - uCam, ${BOX.toFixed(1)}) - ${(BOX / 2).toFixed(1)};
        vec3 d = p - uFPos;
        float l = length(d);
        float cone = smoothstep(uFCos - 0.06, uFCos + 0.05, dot(d / max(l, 0.01), uFDir));
        float lit = cone * uFlash / (1.0 + l * l * 0.35) + uRoom;
        float dc = length(p - uCam);
        vA = lit * smoothstep(0.35, 1.2, dc) * smoothstep(${(BOX / 2).toFixed(1)}, 2.5, dc) * (0.35 + aSeed * 0.65);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uPx * (0.006 + aSeed * 0.008) / max(0.2, -mv.z);
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap; uniform vec3 uColor; varying float vA;
      void main() {
        if (vA < 0.004) discard;
        gl_FragColor = vec4(uColor * vA, texture2D(uMap, gl_PointCoord).a);
      }`,
  });
  const p = new THREE.Points(geo, mat);
  p.frustumCulled = false;
  p.renderOrder = 4;
  return p;
}

function blobMesh() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const k = c.getContext('2d');
  const g = k.createRadialGradient(32, 32, 2, 32, 32, 31);
  g.addColorStop(0, 'rgba(0,0,0,0.85)');
  g.addColorStop(0.45, 'rgba(0,0,0,0.42)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  k.fillStyle = g;
  k.fillRect(0, 0, 64, 64);
  const mat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, color: 0x000000 });
  const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), mat, BLOBS);
  m.frustumCulled = false;
  m.renderOrder = 1;
  m.count = 0;
  return m;
}

const _m = new THREE.Matrix4();
const _c = new THREE.Color();

export class Atmosphere {
  constructor(game) {
    this.game = game;
    this.env = new Map(); // bioma → mapa de reflexos
    this.dust = null;
    this.blobs = null;
    this.dustAmount = 1;
    this.t = 0;
    this.fill = new THREE.AmbientLight(0xffffff, 0); // preenchimento: biome.fill (some no apagão)
    this.moods = new Map(); // nome → { k, fog, sky, ground, hemi, density }
    this.base = null;
  }

  /**
   * Mistura outra luz por cima da do bioma (noite, lua de sangue, neblina).
   * k 0..1 = força (0 tira); hemi e density multiplicam o valor do bioma.
   */
  mood(id, k, o) {
    if (k > 0.001) this.moods.set(id, { ...o, k });
    else this.moods.delete(id);
    this.dirty = true;
  }

  _moods() {
    if (!this.dirty || !this.base || this.game.state === 'intro') return;
    this.dirty = false;
    const { scene, hemi } = this.game;
    const b = this.base;
    scene.fog.color.copy(b.fog);
    hemi.color.copy(b.sky);
    hemi.groundColor.copy(b.ground);
    this.fill.color.copy(b.fill);
    let h = b.hemi;
    let d = b.density;
    for (const m of this.moods.values()) {
      if (m.fog !== undefined) scene.fog.color.lerp(_c.set(m.fog), m.k);
      if (m.sky !== undefined) (hemi.color.lerp(_c.set(m.sky), m.k), this.fill.color.lerp(_c, m.k * 0.85));
      if (m.ground !== undefined) hemi.groundColor.lerp(_c.set(m.ground), m.k);
      if (m.hemi !== undefined) h *= 1 + (m.hemi - 1) * m.k;
      if (m.density !== undefined) d *= 1 + (m.density - 1) * m.k;
    }
    hemi.intensity = h;
    scene.fog.density = d;
    scene.background.copy(scene.fog.color);
    this.dim = this.moods.size ? h / (b.hemi || 1) : 1;
  }

  /** again = mesmo nível, outra qualidade: volta à luz original antes de repartir. */
  onLevelLoad(level, again = false) {
    const g = this.game;
    const b = level.biome;
    if (again && this.base) {
      g.scene.fog.color.copy(this.base.fog);
      g.scene.fog.density = this.base.density;
      g.hemi.color.copy(this.base.sky);
      g.hemi.groundColor.copy(this.base.ground);
      g.hemi.intensity = this.fullHemi;
    } else this.fullHemi = g.hemi.intensity;
    if (!this.blobs) g.scene.add((this.blobs = blobMesh()));
    if (!this.dust) g.scene.add((this.dust = dustPoints(g.sprite)));
    if (!this.fill.parent) g.scene.add(this.fill);
    this.fill.color.set(0xffffff).lerp(_c.set(b.hemi.sky), 0.3);
    const high = g.quality.key === 'high';
    if (high && !this.env.has(b.id)) this.env.set(b.id, bakeEnvironment(g.renderer, b));
    g.scene.environment = high ? this.env.get(b.id) : null;
    // o mapa também ilumina: tira o mesmo tanto da luz ambiente lisa
    this.envPower = high ? 0.3 * Math.min(1, 0.4 + b.hemi.intensity) : 0;
    if (high) g.hemi.intensity *= 0.5;
    this.dustAmount = g.quality.key === 'low' ? 0 : (b.air?.dust ?? 1);
    this.dust.material.uniforms.uColor.value.set(b.air?.color ?? b.lights.color);
    this.moods.clear();
    this.dirty = false;
    this.dim = 1;
    this.out = 0;
    this.base = { fill: this.fill.color.clone(), fog: g.scene.fog.color.clone(), sky: g.hemi.color.clone(), ground: g.hemi.groundColor.clone(), hemi: g.hemi.intensity, density: g.scene.fog.density };
    g.postfx.uniforms.uFilm.value = b.film || 0; // Nível 94: película velha
    // o que a névoa já engoliu não precisa ser desenhado
    this.far = THREE.MathUtils.clamp(2.55 / (this.base.density || 0.01), 45, 120);
  }

  update(dt, level) {
    const g = this.game;
    if (!this.dust || !level) return;
    this.t += dt;
    const outside = g.state === 'intro'; // a casa tem a própria luz
    // sem energia: a luz geral cai junto com as lâmpadas
    const out = level.blackout > 0 && !outside ? 1 : 0;
    if (this.out !== out) {
      this.out += Math.sign(out - this.out) * Math.min(Math.abs(out - this.out), dt * 5);
      this.mood('queda', this.out, { hemi: 0.3 });
    }
    this._moods();
    const far = outside ? 120 : this.far || 120;
    if (g.camera.far !== far) (g.camera.far = far), g.camera.updateProjectionMatrix();
    this.fill.intensity = outside ? 0.65 : (level.biome.fill ?? 0.5) * Math.min(1.2, this.dim ?? 1);
    g.scene.environmentIntensity = (this.envPower || 0) * (outside ? 0.35 : 1) * Math.min(1.2, this.dim ?? 1);
    this._dust(level, outside);
    this._blobs(level, outside);
  }

  _dust(level, off) {
    const g = this.game;
    this.dust.visible = !off && this.dustAmount > 0;
    if (!this.dust.visible) return;
    const p = g.player;
    const u = this.dust.material.uniforms;
    const f = g.flashlight;
    u.uTime.value = this.t;
    u.uCam.value.copy(g.camera.position);
    u.uFPos.value.copy(f.position);
    u.uFDir.value.copy(p.flashDir);
    u.uFCos.value = Math.cos(f.angle);
    u.uFlash.value = (f.intensity / 48) * 0.85 * this.dustAmount;
    u.uRoom.value = 0.07 * (p.fixtureLight || 0) * this.dustAmount * (level.blackout > 0 ? 0 : 1);
    u.uPx.value = g.renderer.domElement.height;
  }

  _blobs(level, off) {
    const m = this.blobs;
    let n = 0;
    if (!off) {
      const p = this.game.player.pos;
      const add = (x, z, r, y = 0) => {
        if (n >= BLOBS || (x - p.x) ** 2 + (z - p.z) ** 2 > 500) return;
        const fy = level.floorAt(x, z);
        if (fy < -0.05) return; // dentro d'água não há sombra
        const k = 1 / (1 + Math.max(0, y) * 1.6);
        _m.makeScale(r * 2, 1, r * 2).setPosition(x, fy + 0.014 + n * 0.0002, z);
        if (k > 0.25) m.setMatrixAt(n++, _m);
      };
      for (const o of level.npcs) if (o.group.visible && !o.leaving) add(o.pos.x, o.pos.z, o.sitting ? 0.55 : 0.42);
      for (const o of this.game.party.members) if (o.visible) add(o.pos.x, o.pos.z, 0.42, o.y);
      for (const e of level.entities) if (e.active && e.group.visible) add(e.pos.x, e.pos.z, (e.o.shadow ?? 0.5) * e.o.scale, e.flyY || 0);
      if (this.game.player.thirdPerson) add(p.x, p.z, 0.42, this.game.player.air || 0);
    }
    m.count = n;
    if (n) m.instanceMatrix.needsUpdate = true;
  }
}
