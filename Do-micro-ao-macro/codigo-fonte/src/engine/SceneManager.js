import * as THREE from 'three';
import { CHAPTERS, TOTAL_DURATION, getChapterIndexAtTime } from '../data/chapters.js';
import {
  mulberry32,
  createGlowSpriteTexture,
  createDiffractionStarTexture,
  createOrganicBumpTexture,
  createMoonTexture
} from './noise.js';
import { createPulseSphereMaterial, ESCALA_PX } from './shaders.js';
import { Compositor } from './Compositor.js';
import { Fundo } from './Fundo.js';
import { criarTerra, giroPara } from './terra.js';
import { prepararGrupo } from './lote.js';

import {
  buildQuarkScene,
  buildProtonScene,
  buildNucleusScene,
  buildAtomScene,
  buildNucleotideScene,
  buildDnaScene,
  buildChromatinScene,
  buildCellScene,
  buildBloodstreamScene
} from '../scenes/microScenes.js';
import {
  buildVascularHandScene,
  buildHumanScene
} from '../scenes/humanScenes.js';
import {
  buildMountainValleyScene,
  buildLowOrbitScene,
  buildEarthScene,
  buildEarthMoonScene
} from '../scenes/earthScenes.js';
import {
  buildSolarSystemScene,
  buildInterstellarScene,
  buildNebulaScene,
  buildMilkyWayScene,
  buildLocalGroupScene,
  buildLaniakeaScene,
  buildCosmicWebScene
} from '../scenes/cosmicScenes.js';

function smootherstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * t * (t * (t * 6 - 15) + 10);
}

const ZERO_VEC = new THREE.Vector3(0, 0, 0);
const ULTIMA = CHAPTERS.length - 1;
const REPOUSO = 0.28;     // fração da escala em que nada novo entra em quadro
const DERIVA = 0.17;      // recuo contínuo da câmera (log do tamanho por escala)
const ENTRADA = 1.07;     // tamanho com que cada escala começa
const SALTO = 7.5;        // acima disto (segundos) a viagem vira mergulho
const ESCURECER = 0.38;
const aprox = (dt, k) => 1 - Math.exp(-k * dt);

export class SceneManager {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.callbacks = callbacks;

    this.time = 0;
    this.targetTime = 0;
    this.prevTime = 0;
    this.timeVelocity = 0;
    this.playing = false;
    this.playRate = 1;
    this.elapsed = 0;

    // Camera interaction state
    this.orbitYaw = 0;
    this.orbitPitch = 0;
    this.targetOrbitYaw = 0;
    this.targetOrbitPitch = 0;
    this.magnified = false;
    this.zoomScale = 1.0;
    this.targetZoomScale = 1.0;

    // Nucleon raycast inspection
    this.inspectedNucleon = null;
    this.inspectedTarget = new THREE.Vector3();

    // Free-flight mode
    this.flying = false;
    this.flyPos = new THREE.Vector3();
    this.flyYaw = 0;
    this.flyPitch = 0;
    this.keys = {};
    this.stickInput = { x: 0, y: 0 };

    // Pulse animation state
    this.pulseLevel = 0;
    this.pulseWaveAge = 99;

    // Pointer / drag state
    this.isDragging = false;
    this.pointerDownPos = { x: 0, y: 0 };
    this.lastPointer = { x: 0, y: 0 };
    this.lastClickTime = 0;

    this._initRenderer();
    this._initLightingAndBackdrop();
    this._initCameraSplines();
    this._initWarpDust();
    this._initScenes();
    this._initPulseWave();
    this._initEvents();

    this.clock = new THREE.Clock();
    this.salto = null;
    this.exposicao = 0;
    this.abertura = 0; // 0 → 1: a câmera chega de longe na primeira cena
    this._finalPos = new THREE.Vector3();
    this._camAlvo = new THREE.Vector3();
    this._accentA = new THREE.Color();
    this._accentB = new THREE.Color();
    this._camPosCur = new THREE.Vector3(0, 0.35, 7.2);
    this._camTargetCur = new THREE.Vector3(0, 0, 0);
    this._tmpAnchor = new THREE.Vector3();

    this.activeChapterIndex = 0;
    this._aplicarResolucao();
  }

  // Desenha as primeiras escalas escondidas: compila shaders e envia texturas agora,
  // para o voo não engasgar. As demais são compiladas em paralelo durante a viagem.
  async aquecer(progresso) {
    const PRIMEIRAS = 4;
    const gl = this.renderer.getContext();
    const px = new Uint8Array(4);
    this.camera.updateMatrixWorld();
    for (let i = 0; i < PRIMEIRAS; i++) {
      const cena = this.scaleScenes[i];
      cena.update(0, 0);
      const soltos = [];
      cena.group.traverse(o => { if (o.frustumCulled) { o.frustumCulled = false; soltos.push(o); } });
      this.compositor.render(cena.group, null, 0, this.ambiente);
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
      soltos.forEach(o => { o.frustumCulled = true; });
      progresso?.((i + 1) / PRIMEIRAS);
      await new Promise(r => requestAnimationFrame(r));
    }
    this.clock.getDelta();
    this._animate();
    this._compilarRestante(PRIMEIRAS);
  }

  async _compilarRestante(i) {
    await this.shared.terra.pintar();
    for (; i < this.scaleScenes.length; i++) {
      const { group } = this.scaleScenes[i];
      // Fora da cena por um instante: assim as luzes do grupo são contadas uma vez só
      this.scene.remove(group);
      group.visible = true;
      this.renderer.setRenderTarget(this.compositor.base);
      const pronto = this.renderer.compileAsync(group, this.camera, this.scene);
      this.renderer.setRenderTarget(null);
      group.visible = false;
      this.scene.add(group);
      await pronto;
      await new Promise(r => setTimeout(r, 60));
    }
    this.compilado = true;
  }

  _initRenderer() {
    const w = window.innerWidth;
    const h = window.innerHeight;

    this.scene = new THREE.Scene();
        this.scene.fog = new THREE.FogExp2('#05060b', 0.008);

    this.camera = new THREE.PerspectiveCamera(44, w / h, 0.12, 360);
    this.camera.position.set(0, 0.35, 7.2);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: false, // a cena é desenhada fora da tela; a suavização é feita no acabamento
      depth: false,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(w, h);
    this.renderer.debug.checkShaderErrors = !!import.meta.env.DEV;
    this.pixelMax = Math.min(window.devicePixelRatio || 1, 1.75);
    this.qualidade = 1;
    this.ritmo = { soma: 0, n: 0, folga: 0, antes: 0, teto: 1 };

    // Generate rich procedural Studio + Cosmic IBL reflection environment via PMREMGenerator!
    // Makes every MeshPhysicalMaterial (clearcoat, glass, gold solar wings, red blood cells, membranes, brass)
    // reflect crisp studio softboxes & subtle cool/warm rim highlights!
    this._initEnvironmentIBL();

    this.compositor = new Compositor(this.renderer, this.scene, this.camera);
    this.bloomPass = this.compositor.bloom;
    this.acabamento = this.compositor.final.uniforms;
  }

  _initEnvironmentIBL() {
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    pmrem.compileEquirectangularShader();
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color('#070b14');

    // Warm golden key softbox panel
    const keyPanel = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 12),
      new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffe8cc').multiplyScalar(2.4), side: THREE.DoubleSide })
    );
    keyPanel.position.set(14, 10, 12);
    keyPanel.lookAt(0, 0, 0);
    envScene.add(keyPanel);

    // Cool cyan-blue rim softbox panel
    const rimPanel = new THREE.Mesh(
      new THREE.PlaneGeometry(20, 10),
      new THREE.MeshBasicMaterial({ color: new THREE.Color('#66bfff').multiplyScalar(1.8), side: THREE.DoubleSide })
    );
    rimPanel.position.set(-15, 4, -12);
    rimPanel.lookAt(0, 0, 0);
    envScene.add(rimPanel);

    // Soft violet overhead fill strip
    const topStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 6),
      new THREE.MeshBasicMaterial({ color: new THREE.Color('#a696ff').multiplyScalar(1.2), side: THREE.DoubleSide })
    );
    topStrip.position.set(0, 18, -4);
    topStrip.lookAt(0, 0, 0);
    envScene.add(topStrip);

    // Subtle warm ground bounce
    const bounce = new THREE.Mesh(
      new THREE.PlaneGeometry(22, 22),
      new THREE.MeshBasicMaterial({ color: new THREE.Color('#382624').multiplyScalar(0.9), side: THREE.DoubleSide })
    );
    bounce.position.set(0, -16, 0);
    bounce.lookAt(0, 0, 0);
    envScene.add(bounce);

    this.envRenderTarget = pmrem.fromScene(envScene, 0.04);
    this.scene.environment = this.envRenderTarget.texture;
    pmrem.dispose();
  }

  _initLightingAndBackdrop() {
    this.hemiLight = new THREE.HemisphereLight('#b5d6ff', '#1c1824', 0.85);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight('#fff4e3', 2.2);
    this.keyLight.position.set(12, 8, 10);
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight('#6cb8ff', 1.2);
    this.rimLight.position.set(-10, -4, -12);
    this.scene.add(this.rimLight);

    const warmFill = new THREE.PointLight('#ffaa66', 0.85, 45);
    warmFill.position.set(-6, 5, 8);
    this.scene.add(warmFill);

    this.shared = {
      glowTex: createGlowSpriteTexture(128, 2.5, 0.9),
      diffractionTex: createDiffractionStarTexture(128),
      organicBumpTex: createOrganicBumpTexture(256),
      terra: criarTerra(this.renderer),
      giroTerra: 0,
      moonTex: createMoonTexture(384, 192)
    };

    const rand = mulberry32(4242);
    const starCount = 3400;
    const sPos = new Float32Array(starCount * 3);
    const sCol = new Float32Array(starCount * 3);
    const tintList = [
      new THREE.Color('#ffffff'),
      new THREE.Color('#cfe4ff'),
      new THREE.Color('#ffe5c4'),
      new THREE.Color('#b8ccff')
    ];
    for (let i = 0; i < starCount; i++) {
      const r = 72 + rand() * 90;
      const th = rand() * Math.PI * 2;
      const ph = Math.acos(2 * rand() - 1);
      sPos[i * 3] = r * Math.sin(ph) * Math.cos(th);
      sPos[i * 3 + 1] = r * Math.cos(ph);
      sPos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
      const c = tintList[Math.floor(rand() * tintList.length)];
      sCol[i * 3] = c.r;
      sCol[i * 3 + 1] = c.g;
      sCol[i * 3 + 2] = c.b;
    }
    const bgGeo = new THREE.BufferGeometry();
    bgGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
    bgGeo.setAttribute('color', new THREE.BufferAttribute(sCol, 3));
    this.bgStarMat = new THREE.PointsMaterial({
      size: 0.62,
      map: this.shared.glowTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.1,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.bgStars = new THREE.Points(bgGeo, this.bgStarMat);
    this.scene.add(this.bgStars);

    this.fundo = new Fundo(CHAPTERS.map(c => c.id));
    this.scene.add(this.fundo.mesh);
  }

  _initCameraSplines() {
    const posPts = CHAPTERS.map(c => new THREE.Vector3(...c.camPos));
    const tgtPts = CHAPTERS.map(c => new THREE.Vector3(...c.camTarget));
    this.camPosSpline = new THREE.CatmullRomCurve3(posPts, false, 'centripetal', 0.5);
    this.camTgtSpline = new THREE.CatmullRomCurve3(tgtPts, false, 'centripetal', 0.5);
  }

  _initWarpDust() {
    const rand = mulberry32(7777);
    const count = 380;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 2.6 + rand() * 14.0;
      const ang = rand() * Math.PI * 2;
      pos[i * 3] = Math.cos(ang) * r;
      pos[i * 3 + 1] = Math.sin(ang) * r * 0.75;
      pos[i * 3 + 2] = (rand() - 0.5) * 30.0;
    }
    this.warpGeo = new THREE.BufferGeometry();
    this.warpGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.warpMat = new THREE.PointsMaterial({
      size: 0.13,
      map: this.shared.glowTex,
      color: '#ffdcb0',
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.warpDust = new THREE.Points(this.warpGeo, this.warpMat);
    this.scene.add(this.warpDust);
  }

  _initScenes() {
    const builders = [
      buildQuarkScene,          // 0: 10^-18 m
      buildProtonScene,         // 1: 10^-15 m
      buildNucleusScene,        // 2: 10^-14 m
      buildAtomScene,           // 3: 10^-10 m
      buildNucleotideScene,     // 4: 5e-10 m ★ Base Pair A-T & H-Bonds!
      buildDnaScene,            // 5: 2e-9 m
      buildChromatinScene,      // 6: 3e-8 m ★ DNA coiled on Histones!
      buildCellScene,           // 7: 10^-5 m
      buildBloodstreamScene,    // 8: 10^-4 m (with matching central cell!)
      buildVascularHandScene,   // 9: 5e-2 m ★ Vascular Network & Human Hand!
      buildHumanScene,          // 10: 10^0 m
      buildMountainValleyScene, // 11: 10^3 m
      buildLowOrbitScene,       // 12: 4e5 m (ISS + Earth limb)
      buildEarthScene,          // 13: 10^7 m (Exact 1:1 curvature lock!)
      buildEarthMoonScene,      // 14: 4e8 m
      buildSolarSystemScene,    // 15: 10^12 m
      buildInterstellarScene,   // 16: 10^16 m (with outer local nebula gas!)
      buildNebulaScene,         // 17: 10^18 m
      buildMilkyWayScene,       // 18: 10^21 m
      buildLocalGroupScene,     // 19: 10^22 m
      buildLaniakeaScene,       // 20: 5e23 m
      buildCosmicWebScene       // 21: 10^26 m
    ];

    this.scaleScenes = builders.map(build => {
      const entry = build(this.shared);
      entry.group.visible = false;
      prepararGrupo(entry.group);
      this.scene.add(entry.group);
      return entry;
    });
  }

  _initPulseWave() {
    this.pulseMat = createPulseSphereMaterial();
    this.pulseSphere = new THREE.Mesh(new THREE.SphereGeometry(1, 36, 36), this.pulseMat);
    this.pulseSphere.visible = false;
    this.scene.add(this.pulseSphere);
    this.ambiente = [this.fundo.mesh, this.bgStars, this.warpDust, this.pulseSphere];
  }

  _initEvents() {
    this.raycaster = new THREE.Raycaster();
    this.pointerNdc = new THREE.Vector2();

    window.addEventListener('resize', () => this.onResize());

    this.canvas.addEventListener('pointerdown', e => {
      this.isDragging = true;
      this.pointerDownPos.x = e.clientX;
      this.pointerDownPos.y = e.clientY;
      this.lastPointer.x = e.clientX;
      this.lastPointer.y = e.clientY;
      this.canvas.setPointerCapture(e.pointerId);
    });

    this.canvas.addEventListener('pointermove', e => {
      if (!this.isDragging) return;
      const dx = e.clientX - this.lastPointer.x;
      const dy = e.clientY - this.lastPointer.y;
      this.lastPointer.x = e.clientX;
      this.lastPointer.y = e.clientY;

      if (this.flying) {
        this.flyYaw -= dx * 0.0042;
        this.flyPitch = Math.max(-1.35, Math.min(1.35, this.flyPitch - dy * 0.0042));
      } else {
        this.targetOrbitYaw -= dx * 0.0055;
        this.targetOrbitPitch = Math.max(-1.15, Math.min(1.15, this.targetOrbitPitch + dy * 0.0055));
        if (Math.abs(this.targetOrbitYaw) > 0.08 || Math.abs(this.targetOrbitPitch) > 0.08) {
          this._notifyViewModified();
        }
      }
    });

    const endDrag = e => {
      if (!this.isDragging) return;
      this.isDragging = false;
      try { this.canvas.releasePointerCapture(e.pointerId); } catch {}

      const moveDist = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
      if (moveDist < 7 && !this.flying) {
        const now = performance.now();
        const isDoubleTap = now - this.lastClickTime < 320;
        this.lastClickTime = now;

        if (isDoubleTap) {
          this.toggleMagnify();
        } else {
          this._tryRaycastNucleon(e.clientX, e.clientY);
        }
      }
    };
    this.canvas.addEventListener('pointerup', endDrag);
    this.canvas.addEventListener('pointercancel', endDrag);

    window.addEventListener('wheel', e => {
      if (this.flying) return;
      if (e.target.closest('.modal-card, #chapters')) return;
      e.preventDefault();
      this.playing = false;
      this.clearInspection();
      const delta = e.deltaY * 0.0072;
      this.targetTime = Math.max(0, Math.min(TOTAL_DURATION, this.targetTime + delta));
      if (this.callbacks.onPlayStateChange) this.callbacks.onPlayStateChange(false);
    }, { passive: false });

    let lastPinchDist = null;
    this.canvas.addEventListener('touchmove', e => {
      if (e.touches.length === 2 && !this.flying) {
        e.preventDefault();
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        const dist = Math.hypot(dx, dy);
        if (lastPinchDist !== null) {
          const delta = (lastPinchDist - dist) * 0.025;
          this.playing = false;
          this.targetTime = Math.max(0, Math.min(TOTAL_DURATION, this.targetTime + delta));
          if (this.callbacks.onPlayStateChange) this.callbacks.onPlayStateChange(false);
        }
        lastPinchDist = dist;
      }
    }, { passive: false });
    this.canvas.addEventListener('touchend', () => { lastPinchDist = null; });

    window.addEventListener('keydown', e => { this.keys[e.code] = true; });
    window.addEventListener('keyup', e => { this.keys[e.code] = false; });
  }

  _tryRaycastNucleon(clientX, clientY) {
    const ch = CHAPTERS[this.activeChapterIndex];
    if (!ch || !ch.inspectNucleons) return;
    const nucScene = this.scaleScenes[this.activeChapterIndex];
    if (!nucScene || !nucScene.interactiveObjects) return;

    const rect = this.canvas.getBoundingClientRect();
    this.pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);

    const hits = this.raycaster.intersectObjects(nucScene.interactiveObjects, false);
    if (hits.length > 0) {
      const hitMesh = hits[0].object;
      this.inspectedNucleon = hitMesh;
      this.magnified = true;
      this.targetZoomScale = 0.44;
      this.playing = false;
      if (this.callbacks.onPlayStateChange) this.callbacks.onPlayStateChange(false);
      if (this.callbacks.onNucleonInspect) this.callbacks.onNucleonInspect(hitMesh.userData.nucleon);
      this._notifyViewModified();
    }
  }

  _notifyViewModified() {
    if (this.callbacks.onViewModified) {
      const modified =
        this.magnified ||
        this.inspectedNucleon !== null ||
        Math.abs(this.targetOrbitYaw) > 0.08 ||
        Math.abs(this.targetOrbitPitch) > 0.08;
      this.callbacks.onViewModified(modified);
    }
  }

  toggleMagnify() {
    this.magnified = !this.magnified;
    this.targetZoomScale = this.magnified ? 0.56 : 1.0;
    if (!this.magnified) this.clearInspection();
    this._notifyViewModified();
  }

  clearInspection() {
    if (this.inspectedNucleon) {
      this.inspectedNucleon = null;
      // A aproximação era para o núcleon: sem ele, a câmera volta à distância normal
      this.magnified = false;
      this.targetZoomScale = 1;
      this._notifyViewModified();
      if (this.callbacks.onNucleonInspect) this.callbacks.onNucleonInspect(null);
    }
  }

  resetView() {
    this.targetOrbitYaw = 0;
    this.targetOrbitPitch = 0;
    this.magnified = false;
    this.targetZoomScale = 1.0;
    this.clearInspection();
    this._notifyViewModified();
  }

  setPlaying(val) {
    if (val && this.targetTime >= TOTAL_DURATION - 0.4) this.setTime(0);
    this.playing = val;
    if (val) this.clearInspection();
  }

  // Trechos longos não atropelam as cenas do caminho: a imagem mergulha no escuro
  // e volta já chegando ao destino. `arrasto` acompanha o dedo na linha do tempo.
  setTime(seconds, instant = false, arrasto = false) {
    const clamped = Math.max(0, Math.min(TOTAL_DURATION, seconds));
    this.targetTime = clamped;
    this.clearInspection();
    if (instant) {
      this.time = clamped;
      this.salto = null;
    } else if (!arrasto && Math.abs(clamped - this.time) > SALTO) {
      this.salto = { t: 0, sentido: Math.sign(clamped - this.time) };
    }
  }

  triggerPulse() {
    this.pulseLevel = 1.0;
    this.pulseWaveAge = 0;
    const ch = CHAPTERS[this.activeChapterIndex];
    this.pulseMat.uniforms.uColor.value.set(ch ? ch.accentColor : '#ffd29c');
    this.pulseSphere.visible = true;
    this.pulseSphere.scale.setScalar(0.35);
  }

  enterFlightMode() {
    this.playing = false;
    this.flying = true;
    this.flyPos.copy(this.camera.position);
    const dir = new THREE.Vector3();
    this.camera.getWorldDirection(dir);
    this.flyYaw = Math.atan2(-dir.x, -dir.z);
    this.flyPitch = Math.asin(Math.max(-0.98, Math.min(0.98, dir.y)));
    if (this.callbacks.onPlayStateChange) this.callbacks.onPlayStateChange(false);
  }

  exitFlightMode() {
    this.flying = false;
    this.stickInput.x = 0;
    this.stickInput.y = 0;
    this.resetView();
  }

  setStickInput(x, y) {
    this.stickInput.x = x;
    this.stickInput.y = y;
  }

  onResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this._aplicarResolucao();
  }

  _aplicarResolucao() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    // Tela em pé: a câmera recua para a cena caber na largura
    this.recuo = Math.max(1, Math.pow((1.1 * h) / w, 0.62));
    const pr = this.pixelMax * this.qualidade;
    this.renderer.setPixelRatio(pr);
    this.renderer.setSize(w, h);
    this.compositor.setSize(Math.max(2, Math.floor(w * pr)), Math.max(2, Math.floor(h * pr)));
    ESCALA_PX.value = (pr * h) / 860;
  }

  // Mede o ritmo real e troca nitidez por fluidez (ou o contrário) aos poucos.
  _ajustarQualidade(ms) {
    if (document.hidden || ms > 250) return;
    const r = this.ritmo;
    r.soma += ms;
    if (++r.n < 45) return;
    const media = r.soma / r.n;
    r.soma = 0;
    r.n = 0;
    let q = this.qualidade;
    if (r.antes && media > r.antes * 0.93) {
      // Diminuir não ajudou: o limite é outro, então a nitidez volta.
      q = r.volta;
      r.piso = q;
      r.antes = 0;
    } else {
      r.antes = 0;
      if (media > 27 && q > (r.piso || 0.6)) {
        r.antes = media;
        r.volta = q;
        q = Math.max(0.6, q * (media > 40 ? 0.8 : 0.88));
        r.teto = Math.min(r.teto, r.volta);
        r.folga = 0;
      } else if (media < 18.5 && q < r.teto) {
        if (++r.folga >= 4) {
          q = Math.min(r.teto, q * 1.1);
          r.folga = 0;
        }
      } else r.folga = 0;
    }
    if (q !== this.qualidade) {
      this.qualidade = q;
      this._aplicarResolucao();
    }
  }

  _updateWarpDust(dt, transitionActivity, accentColor) {
    const speedMag = Math.abs(this.timeVelocity);
    const targetOp = this.flying ? 0 : Math.min(0.5, speedMag * 0.1 + transitionActivity * 0.2);
    this.warpMat.opacity += (targetOp - this.warpMat.opacity) * aprox(dt, 6);
    this.warpMat.color.copy(accentColor);

    if (this.warpMat.opacity > 0.005) {
      const posAttr = this.warpGeo.attributes.position;
      const flow = (Math.max(-9, Math.min(9, this.timeVelocity)) * (1.2 + transitionActivity * 6.5)) * dt;
      for (let i = 0; i < posAttr.count; i++) {
        let z = posAttr.getZ(i) - flow;
        if (z < -15) z += 30;
        else if (z > 15) z -= 30;
        posAttr.setZ(i, z);
      }
      posAttr.needsUpdate = true;
    }
  }

  // O voo espera a voz: chega à escala no ritmo normal, demora-se nela enquanto
  // a legenda é dita e só então parte para a próxima.
  _narratedRate(dt) {
    const remaining = this.callbacks.getNarrationRemaining?.() || 0;
    const start = CHAPTERS[this.activeChapterIndex].time;
    let rate = 1;
    if (remaining > 0 && this.targetTime >= start) {
      rate = Math.max(0, Math.min(1, (start + 1.6 - this.targetTime) / remaining));
    }
    this.playRate += (rate - this.playRate) * aprox(dt, 5);
    return this.playRate;
  }

  // Primeiro tempo do mergulho: a imagem acelera para o escuro. No segundo ela
  // reaparece pouco antes do destino e desliza até ele.
  _atualizarSalto(dt) {
    const s = this.salto;
    if (!s) return false;
    s.t += dt;
    if (s.t < ESCURECER) return true;
    this.time = Math.max(0, Math.min(TOTAL_DURATION, this.targetTime - s.sentido * 1.5));
    this.prevTime = this.time;
    this.salto = null;
    return false;
  }

  _updateTimelineScenes(dt) {
    const mergulhando = this._atualizarSalto(dt);
    if (this.playing && !this.flying && !mergulhando) {
      this.targetTime += dt * this._narratedRate(dt);
      if (this.targetTime >= TOTAL_DURATION) {
        this.targetTime = TOTAL_DURATION;
        this.playing = false;
        if (this.callbacks.onPlayStateChange) this.callbacks.onPlayStateChange(false);
      }
    }

    this.prevTime = this.time;
    if (!mergulhando) this.time += (this.targetTime - this.time) * aprox(dt, 5.5);
    const rawVel = dt > 0.0001 ? (this.time - this.prevTime) / dt : 0;
    this.timeVelocity += (rawVel - this.timeVelocity) * aprox(dt, 7);

    const idx = getChapterIndexAtTime(this.time);
    const hasNext = idx < ULTIMA;
    const curCh = CHAPTERS[idx];
    const nextCh = hasNext ? CHAPTERS[idx + 1] : curCh;

    const span = hasNext ? nextCh.time - curCh.time : Math.max(0.1, TOTAL_DURATION - curCh.time);
    const localU = Math.max(0, Math.min(1, (this.time - curCh.time) / span));

    const tr = hasNext ? smootherstep(REPOUSO, 1.0, localU) : 0;
    const transitionPeak = Math.sin(tr * Math.PI);

    // Borrão de viagem: segue a passagem e a velocidade; no mergulho vai ao máximo
    const velBoost = Math.min(0.7, Math.abs(this.timeVelocity) * 0.12);
    const targetBlur = mergulhando ? 2.6 : this.flying ? 0 : Math.min(1.1, transitionPeak * 0.6 + velBoost * 0.5);
    const blur = this.acabamento.uTransition;
    blur.value += (targetBlur - blur.value) * aprox(dt, mergulhando ? 9 : 6);

    const visualIdx = tr > 0.52 && hasNext ? idx + 1 : idx;
    if (visualIdx !== this.activeChapterIndex) {
      this.activeChapterIndex = visualIdx;
      this.clearInspection();
      if (this.callbacks.onChapterChange) this.callbacks.onChapterChange(visualIdx);
    }

    // O globo chega sempre com a América do Sul de frente e segue girando devagar
    this.shared.giroTerra = giroPara(-50) + (this.time - 66) * 0.07 + Math.sin(this.elapsed * 0.05) * 0.3;

    const curEntry = this.scaleScenes[idx];
    const nextEntry = hasNext ? this.scaleScenes[idx + 1] : null;

    // Recuo único e contínuo. O tamanho cai com a mesma velocidade no fim de uma
    // escala e no começo da outra, então a troca não dá solavanco.
    const R = curEntry.scaleRatioToNext || 0.2;
    let tamCur;
    if (hasNext) {
      const parte = DERIVA / -Math.log(R);
      tamCur = ENTRADA * Math.exp(-(DERIVA * localU + (1 - parte) * -Math.log(R) * tr));
    } else {
      // Fim da viagem: o universo observável inteiro cabe em quadro
      tamCur = ENTRADA * Math.exp(-(DERIVA * localU + 0.98 * smootherstep(0.05, 1, localU)));
    }
    const tamNext = tamCur / R;

    const emPassagem = hasNext && tr > 0.0005;
    if (emPassagem) {
      nextEntry.group.scale.setScalar(tamNext);
      nextEntry.update(this.elapsed, this.pulseLevel);
    }
    curEntry.group.scale.setScalar(tamCur);

    if (emPassagem) {
      // A cena menor fica presa ao seu lugar dentro da maior, mesmo que ele se mova
      if (typeof nextEntry.getIncomingAnchor === 'function') {
        nextEntry.getIncomingAnchor(this._tmpAnchor);
      } else {
        this._tmpAnchor.copy(curEntry.anchorToNext || ZERO_VEC);
      }
      this._tmpAnchor.applyQuaternion(nextEntry.group.quaternion).multiplyScalar(tamNext);
      const pan = smootherstep(0.05, 0.95, tr);
      nextEntry.group.position.copy(this._tmpAnchor).multiplyScalar(-(1 - pan));
      curEntry.group.position.copy(this._tmpAnchor).multiplyScalar(pan);
    } else {
      curEntry.group.position.set(0, 0, 0);
    }
    curEntry.update(this.elapsed, this.pulseLevel);

    // Camadas: primeiro a escala maior surge por cima; depois a menor se dissolve nela
    if (!emPassagem) this._quadro = { base: curEntry.group, camada: null, quanto: 0 };
    else if (tr < 0.5) this._quadro = { base: curEntry.group, camada: nextEntry.group, quanto: smootherstep(0.03, 0.47, tr) };
    else this._quadro = { base: nextEntry.group, camada: curEntry.group, quanto: 1 - smootherstep(0.53, 0.9, tr) };
    this._quadro.foco = curEntry.group.position;

    // Atmosfera: ar, neblina, estrelas, brilho e contraluz
    this.fundo.update(this.elapsed, idx, hasNext ? idx + 1 : idx, tr);
    this.scene.fog.color.copy(this.fundo.neblina);
    this.scene.fog.density = 0.006 + transitionPeak * 0.008;

    this._accentA.set(curCh.accentColor);
    this._accentB.set(nextCh.accentColor);
    this._accentA.lerp(this._accentB, tr);
    this.rimLight.color.lerp(this._accentA, aprox(dt, 3));

    this.bgStarMat.opacity = curCh.starOpacity + (nextCh.starOpacity - curCh.starOpacity) * tr;
    this.bloomPass.strength = (curCh.bloom + (nextCh.bloom - curCh.bloom) * tr) * 0.62;

    const luz = mergulhando ? 0 : 1;
    this.exposicao += (luz - this.exposicao) * aprox(dt, mergulhando ? 11 : 3.2);
    this.acabamento.uExposicao.value = this.exposicao * (curCh.luz ?? 1) * Math.pow((nextCh.luz ?? 1) / (curCh.luz ?? 1), tr);
    this.abertura = Math.min(1, this.abertura + dt / 4.2);

    this._updateWarpDust(dt, transitionPeak, this._accentA);

    // Camera choreography along global C² Catmull-Rom spline
    if (!this.flying) {
      this.orbitYaw += (this.targetOrbitYaw - this.orbitYaw) * aprox(dt, 7);
      this.orbitPitch += (this.targetOrbitPitch - this.orbitPitch) * aprox(dt, 7);
      this.zoomScale += (this.targetZoomScale - this.zoomScale) * aprox(dt, 6);

      const globalSplineU = Math.max(0, Math.min(1, (idx + tr) / ULTIMA));
      const desiredPos = this.camPosSpline.getPoint(globalSplineU, this._finalPos);
      const desiredTarget = this.camTgtSpline.getPoint(globalSplineU, this._camAlvo);

      // Câmera na mão: dois balanços lentos que nunca coincidem
      const driftAngle = Math.sin(this.elapsed * 0.17) * 0.085 + Math.sin(this.elapsed * 0.43 + 1.3) * 0.018;
      const driftAlto = Math.sin(this.elapsed * 0.13 + 0.8) * 0.035;
      const chegada = Math.pow(1 - smootherstep(0, 1, this.abertura), 1.6);
      const baseRadius = desiredPos.length() * this.zoomScale * (this.inspectedNucleon ? 1 : this.recuo) * (1 + chegada * 2.4);
      const baseTheta = Math.atan2(desiredPos.x, desiredPos.z) + driftAngle + this.orbitYaw + chegada * 0.9;
      const basePhi = Math.asin(Math.max(-0.92, Math.min(0.92, desiredPos.y / desiredPos.length())));
      const clampedPhi = Math.max(-1.25, Math.min(1.25, basePhi + this.orbitPitch + driftAlto));

      const finalPos = this._finalPos.set(
        baseRadius * Math.cos(clampedPhi) * Math.sin(baseTheta),
        baseRadius * Math.sin(clampedPhi),
        baseRadius * Math.cos(clampedPhi) * Math.cos(baseTheta)
      );

      if (this.inspectedNucleon) {
        this.inspectedNucleon.getWorldPosition(this.inspectedTarget);
        desiredTarget.copy(this.inspectedTarget);
        finalPos.add(this.inspectedTarget);
      }

      this._camPosCur.lerp(finalPos, aprox(dt, 6.5));
      this._camTargetCur.lerp(desiredTarget, aprox(dt, 6.5));

      this.camera.position.copy(this._camPosCur);
      this.camera.lookAt(this._camTargetCur);

      const fovBreath = transitionPeak * 3.2 + Math.min(2.4, Math.abs(this.timeVelocity) * 0.45) + (mergulhando ? 16 : 0);
      const targetFov = curCh.fov + (nextCh.fov - curCh.fov) * tr + fovBreath;
      if (Math.abs(this.camera.fov - targetFov) > 0.02) {
        this.camera.fov += (targetFov - this.camera.fov) * aprox(dt, 5);
        this.camera.updateProjectionMatrix();
      }
    } else {
      const speed = 5.4 * dt;
      const forward = new THREE.Vector3(
        -Math.sin(this.flyYaw) * Math.cos(this.flyPitch),
        Math.sin(this.flyPitch),
        -Math.cos(this.flyYaw) * Math.cos(this.flyPitch)
      ).normalize();
      const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();

      let moveFwd = -this.stickInput.y;
      let moveRight = this.stickInput.x;
      if (this.keys['KeyW'] || this.keys['ArrowUp']) moveFwd += 1;
      if (this.keys['KeyS'] || this.keys['ArrowDown']) moveFwd -= 1;
      if (this.keys['KeyD'] || this.keys['ArrowRight']) moveRight += 1;
      if (this.keys['KeyA'] || this.keys['ArrowLeft']) moveRight -= 1;

      this.flyPos.addScaledVector(forward, moveFwd * speed);
      this.flyPos.addScaledVector(right, moveRight * speed);
      if (this.keys['KeyE'] || this.keys['Space']) this.flyPos.y += speed * 0.7;
      if (this.keys['KeyQ'] || this.keys['ShiftLeft']) this.flyPos.y -= speed * 0.7;

      if (this.flyPos.length() > 26) this.flyPos.setLength(26);

      this.camera.position.lerp(this.flyPos, Math.min(1, dt * 9));
      this.camera.lookAt(this.camera.position.clone().add(forward));
    }

    if (this.callbacks.onTimeUpdate) {
      this.callbacks.onTimeUpdate(this.time);
    }
  }

  _updatePulse(dt) {
    if (this.pulseLevel > 0.001) {
      this.pulseLevel = Math.max(0, this.pulseLevel - dt * 1.15);
    }
    if (this.pulseWaveAge < 1.6) {
      this.pulseWaveAge += dt;
      const p = this.pulseWaveAge / 1.6;
      const radius = 0.4 + Math.pow(p, 0.75) * 9.5;
      this.pulseSphere.scale.setScalar(radius);
      this.pulseMat.uniforms.uOpacity.value = Math.sin(p * Math.PI) * (1 - p) * 0.85;
    } else if (this.pulseSphere.visible) {
      this.pulseSphere.visible = false;
    }
  }

  _animate() {
    requestAnimationFrame(() => this._animate());
    const real = this.clock.getDelta();
    const dt = Math.min(real, 0.066);
    this.elapsed += dt;
    this._ajustarQualidade(real * 1000);

    this.bgStars.rotation.y = this.elapsed * 0.006;
    this.acabamento.uTime.value = this.elapsed % 97;

    this._updatePulse(dt);
    this._updateTimelineScenes(dt);

    this.camera.updateMatrixWorld();
    const q = this._quadro;
    if (q.camada) {
      this._tmpAnchor.copy(q.foco).project(this.camera);
      this.compositor.fusao.uniforms.uFoco.value.set(this._tmpAnchor.x * 0.5 + 0.5, this._tmpAnchor.y * 0.5 + 0.5);
    }
    this.compositor.render(q.base, q.camada, q.quanto, this.ambiente);
  }
}
