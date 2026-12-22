import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';

import { CHAPTERS, TOTAL_DURATION, getChapterIndexAtTime } from '../data/chapters.js';
import {
  mulberry32,
  createGlowSpriteTexture,
  createDiffractionStarTexture,
  createOrganicBumpTexture,
  createEarthTextures,
  createMoonTexture
} from './noise.js';
import { CinematicShader, createPulseSphereMaterial } from './shaders.js';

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
    this._bgColorA = new THREE.Color();
    this._bgColorB = new THREE.Color();
    this._accentA = new THREE.Color();
    this._accentB = new THREE.Color();
    this._camPosCur = new THREE.Vector3(0, 0.35, 7.2);
    this._camTargetCur = new THREE.Vector3(0, 0, 0);
    this._tmpAnchor = new THREE.Vector3();

    this.activeChapterIndex = 0;
    this._animate();
  }

  _initRenderer() {
    const w = window.innerWidth;
    const h = window.innerHeight;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#05060b');
    this.scene.fog = new THREE.FogExp2('#05060b', 0.008);

    this.camera = new THREE.PerspectiveCamera(44, w / h, 0.12, 360);
    this.camera.position.set(0, 0.35, 7.2);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      logarithmicDepthBuffer: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    // Generate rich procedural Studio + Cosmic IBL reflection environment via PMREMGenerator!
    // Makes every MeshPhysicalMaterial (clearcoat, glass, gold solar wings, red blood cells, membranes, brass)
    // reflect crisp studio softboxes & subtle cool/warm rim highlights!
    this._initEnvironmentIBL();

    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));

    this.bloomPass = new UnrealBloomPass(new THREE.Vector2(w, h), 0.62, 0.42, 0.56);
    this.composer.addPass(this.bloomPass);

    this.cinematicPass = new ShaderPass(CinematicShader);
    this.composer.addPass(this.cinematicPass);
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
      earthTex: createEarthTextures(1024, 512),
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
      size: 0.72,
      map: this.shared.glowTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.1,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.bgStars = new THREE.Points(bgGeo, this.bgStarMat);
    this.scene.add(this.bgStars);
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
      this.scene.add(entry.group);
      return entry;
    });
  }

  _initPulseWave() {
    this.pulseMat = createPulseSphereMaterial();
    this.pulseSphere = new THREE.Mesh(new THREE.SphereGeometry(1, 36, 36), this.pulseMat);
    this.pulseSphere.visible = false;
    this.scene.add(this.pulseSphere);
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
    if (val && this.time >= TOTAL_DURATION - 0.05) {
      this.time = 0;
      this.targetTime = 0;
    }
    this.playing = val;
    if (val) this.clearInspection();
  }

  setTime(seconds, instant = false) {
    const clamped = Math.max(0, Math.min(TOTAL_DURATION, seconds));
    this.targetTime = clamped;
    if (instant) this.time = clamped;
    this.clearInspection();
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
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.composer.setSize(w, h);
  }

  _updateWarpDust(dt, transitionActivity, accentColor) {
    const speedMag = Math.abs(this.timeVelocity);
    const targetOp = this.flying ? 0 : Math.min(0.36, speedMag * 0.12 + transitionActivity * 0.09);
    this.warpMat.opacity += (targetOp - this.warpMat.opacity) * Math.min(1, dt * 6);
    this.warpMat.color.copy(accentColor);

    if (this.warpMat.opacity > 0.005) {
      const posAttr = this.warpGeo.attributes.position;
      const flow = (this.timeVelocity * 3.4 + (this.playing ? 1.2 : 0)) * dt;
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
    this.playRate += (rate - this.playRate) * Math.min(1, dt * 5);
    return this.playRate;
  }

  _updateTimelineScenes(dt) {
    if (this.playing && !this.flying) {
      this.targetTime += dt * this._narratedRate(dt);
      if (this.targetTime >= TOTAL_DURATION) {
        this.targetTime = TOTAL_DURATION;
        this.playing = false;
        if (this.callbacks.onPlayStateChange) this.callbacks.onPlayStateChange(false);
      }
    }

    this.prevTime = this.time;
    this.time += (this.targetTime - this.time) * Math.min(1, dt * 7.2);
    const rawVel = dt > 0.0001 ? (this.time - this.prevTime) / dt : 0;
    this.timeVelocity += (rawVel - this.timeVelocity) * Math.min(1, dt * 8);

    const idx = getChapterIndexAtTime(this.time);
    const hasNext = idx < CHAPTERS.length - 1;
    const curCh = CHAPTERS[idx];
    const nextCh = hasNext ? CHAPTERS[idx + 1] : curCh;

    const span = hasNext ? nextCh.time - curCh.time : Math.max(0.1, TOTAL_DURATION - curCh.time);
    const localU = Math.max(0, Math.min(1, (this.time - curCh.time) / span));

    // Smooth C² transition window: 0.28 .. 1.0 gives generous time for exact pixel-locked zoom-out!
    const trStart = 0.28;
    const tr = hasNext ? smootherstep(trStart, 1.0, localU) : 0;
    const transitionPeak = Math.sin(tr * Math.PI);

    // Subtle optical zoom blur tied gently to transition & scroll velocity
    const velBoost = Math.min(0.55, Math.abs(this.timeVelocity) * 0.14);
    const targetBlur = this.flying ? 0 : Math.min(0.9, transitionPeak * 0.48 + velBoost * 0.45);
    const curBlur = this.cinematicPass.uniforms.uTransition.value;
    this.cinematicPass.uniforms.uTransition.value = curBlur + (targetBlur - curBlur) * Math.min(1, dt * 8);

    const visualIdx = tr > 0.52 && hasNext ? idx + 1 : idx;
    if (visualIdx !== this.activeChapterIndex) {
      this.activeChapterIndex = visualIdx;
      this.clearInspection();
      if (this.callbacks.onChapterChange) this.callbacks.onChapterChange(visualIdx);
    }

    const curEntry = this.scaleScenes[idx];
    const nextEntry = hasNext ? this.scaleScenes[idx + 1] : null;

    // Gentle continuous pre-drift before transition begins (1.05 -> 1.00)
    const preScale = 1.05 - 0.05 * smootherstep(0, trStart, localU);

    // EXACT PIXEL-LOCKED ANCHOR MATH:
    // Both scenes share the EXACT exponential zoom rate derived from the physical size ratio R!
    // At EVERY SINGLE FRAME tr in [0, 1]:
    //   outgoingScale = enterScale * R
    //   outgoingPos - incomingPos = rotate(anchorToNext, nextGroup.quaternion) * enterScale
    // So the outgoing micro object stays 100% physically superimposed on its slot inside the incoming macro scene!
    const R = curEntry.scaleRatioToNext || 0.2;
    const enterScale = hasNext ? preScale * Math.pow(1 / R, 1.0 - tr) : 1.0;
    const outgoingScale = hasNext ? enterScale * R : preScale;

    // 1. Update incoming macro scene first so its animated children & quaternion are exact for this frame
    if (hasNext && tr > 0.0005 && nextEntry) {
      nextEntry.group.visible = true;
      nextEntry.group.scale.setScalar(enterScale);
      // Slightly delayed gentle emergence prevents huge incoming meshes at 1/R scale from clipping the lens
      const nextOp = smootherstep(0.1, 0.52, tr);
      nextEntry.update(this.elapsed, 0, nextOp, this.pulseLevel);
    }

    // 2. Compute exact live world-space anchor vector (supporting moving/orbiting child anchors!)
    for (let i = 0; i < this.scaleScenes.length; i++) {
      if (hasNext && i === idx + 1 && tr > 0.0005) continue;

      const entry = this.scaleScenes[i];
      if (i === idx) {
        entry.group.visible = true;
        entry.group.scale.setScalar(outgoingScale);

        if (hasNext && tr > 0.0005 && nextEntry) {
          // If incoming scene exposes a live dynamic anchor (e.g. orbiting Earth, moving Quark #0, raised Human hand),
          // read its exact current local coordinate; otherwise fall back to static entry.anchorToNext!
          if (typeof nextEntry.getIncomingAnchor === 'function') {
            nextEntry.getIncomingAnchor(this._tmpAnchor);
          } else {
            this._tmpAnchor.copy(entry.anchorToNext || ZERO_VEC);
          }

          this._tmpAnchor
            .applyQuaternion(nextEntry.group.quaternion)
            .multiplyScalar(enterScale);

          // Pan smoothly from centered-on-anchor (pan=0) to centered-on-macro (pan=1)
          const pan = smootherstep(0.05, 0.95, tr);
          nextEntry.group.position.copy(this._tmpAnchor).multiplyScalar(-(1 - pan));
          entry.group.position.copy(this._tmpAnchor).multiplyScalar(pan);
        } else {
          entry.group.position.set(0, 0, 0);
        }

        // Smooth non-ghosting dissolve once the incoming scene has surrounded the shrunk outgoing object
        const outOp = 1.0 - smootherstep(0.44, 0.86, tr);
        entry.update(this.elapsed, localU, outOp, this.pulseLevel);
      } else {
        entry.group.visible = false;
      }
    }

    // Smoothly blend atmosphere: background, fog, starfield, bloom, rim light
    this._bgColorA.set(curCh.bg);
    this._bgColorB.set(nextCh.bg);
    this.scene.background.copy(this._bgColorA).lerp(this._bgColorB, tr);
    this.scene.fog.color.copy(this.scene.background);
    this.scene.fog.density = 0.006 + transitionPeak * 0.011;

    this._accentA.set(curCh.accentColor);
    this._accentB.set(nextCh.accentColor);
    this._accentA.lerp(this._accentB, tr);
    this.rimLight.color.lerp(this._accentA, Math.min(1, dt * 3));

    this.bgStarMat.opacity = curCh.starOpacity + (nextCh.starOpacity - curCh.starOpacity) * tr;
    this.bloomPass.strength = curCh.bloom + (nextCh.bloom - curCh.bloom) * tr;

    this._updateWarpDust(dt, transitionPeak, this._accentA);

    // Camera choreography along global C² Catmull-Rom spline
    if (!this.flying) {
      this.orbitYaw += (this.targetOrbitYaw - this.orbitYaw) * Math.min(1, dt * 7);
      this.orbitPitch += (this.targetOrbitPitch - this.orbitPitch) * Math.min(1, dt * 7);
      this.zoomScale += (this.targetZoomScale - this.zoomScale) * Math.min(1, dt * 6);

      const globalSplineU = Math.max(0, Math.min(1, (idx + tr) / (CHAPTERS.length - 1)));
      const desiredPos = this.camPosSpline.getPoint(globalSplineU);
      const desiredTarget = this.camTgtSpline.getPoint(globalSplineU);

      const driftAngle = Math.sin(this.elapsed * 0.18) * 0.06;
      const baseRadius = desiredPos.length() * this.zoomScale;
      const baseTheta = Math.atan2(desiredPos.x, desiredPos.z) + driftAngle + this.orbitYaw;
      const basePhi = Math.asin(Math.max(-0.92, Math.min(0.92, desiredPos.y / desiredPos.length())));
      const clampedPhi = Math.max(-1.25, Math.min(1.25, basePhi + this.orbitPitch));

      const finalPos = new THREE.Vector3(
        baseRadius * Math.cos(clampedPhi) * Math.sin(baseTheta),
        baseRadius * Math.sin(clampedPhi),
        baseRadius * Math.cos(clampedPhi) * Math.cos(baseTheta)
      );

      if (this.inspectedNucleon) {
        this.inspectedNucleon.getWorldPosition(this.inspectedTarget);
        desiredTarget.copy(this.inspectedTarget);
        finalPos.add(this.inspectedTarget);
      }

      this._camPosCur.lerp(finalPos, Math.min(1, dt * 6.5));
      this._camTargetCur.lerp(desiredTarget, Math.min(1, dt * 6.5));

      this.camera.position.copy(this._camPosCur);
      this.camera.lookAt(this._camTargetCur);

      const fovBreath = transitionPeak * 2.8 + Math.min(2.4, Math.abs(this.timeVelocity) * 0.45);
      const targetFov = curCh.fov + (nextCh.fov - curCh.fov) * tr + fovBreath;
      if (Math.abs(this.camera.fov - targetFov) > 0.02) {
        this.camera.fov += (targetFov - this.camera.fov) * Math.min(1, dt * 5);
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
    const dt = Math.min(this.clock.getDelta(), 0.05);
    this.elapsed += dt;

    this.bgStars.rotation.y = this.elapsed * 0.006;
    this.cinematicPass.uniforms.uTime.value = this.elapsed;

    this._updatePulse(dt);
    this._updateTimelineScenes(dt);

    this.composer.render();
  }
}
