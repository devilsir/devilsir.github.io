// =============================================================================
// core/renderer.js — Renderer WebGL, cena, câmera, pivô do mouse, luzes globais
// (hemisférica + lanterna) e presets de qualidade gráfica.
// =============================================================================
import '../engine/shader-tweaks.js'; // antes de qualquer material compilar
import * as THREE from 'three';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';
import { flashlightCookie } from '../engine/textures/index.js';
import { createPostFX } from '../engine/postprocessing.js';

export const isTouch = () =>
  typeof window !== 'undefined' && Boolean(window.matchMedia?.('(pointer: coarse), (hover: none)').matches);

export const QUALITY = {
  low: {
    key: 'low',
    pixelRatio: Math.min(window.devicePixelRatio || 1, 1.0),
    texSize: 384,
    shadowSize: 512,
    shadowType: THREE.BasicShadowMap,
    bloom: false,
    ao: false,
    msaa: 0,
    fxaa: false,
    poolLights: isTouch() ? 4 : 6,
    anisotropy: 4,
  },
  medium: {
    key: 'medium',
    pixelRatio: Math.min(window.devicePixelRatio || 1, 1.25),
    texSize: 512,
    shadowSize: 512,
    shadowType: THREE.PCFShadowMap,
    bloom: !isTouch(),
    ao: false,
    msaa: 0,
    fxaa: true,
    poolLights: isTouch() ? 5 : 7,
    anisotropy: 4,
  },
  high: {
    key: 'high',
    pixelRatio: Math.min(window.devicePixelRatio || 1, isTouch() ? 1.15 : 1.75),
    texSize: 768,
    shadowSize: isTouch() ? 512 : 1024,
    shadowType: THREE.PCFShadowMap,
    bloom: !isTouch(),
    ao: !isTouch(),
    msaa: isTouch() ? 0 : 4,
    fxaa: isTouch(),
    poolLights: isTouch() ? 6 : 10,
    anisotropy: isTouch() ? 4 : 16,
  },
};

export const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
document.getElementById('app').appendChild(renderer.domElement);

export const scene = new THREE.Scene();
scene.background = new THREE.Color(0x2e2c14);
scene.fog = new THREE.FogExp2(0x2e2c14, 0.058);
export const camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.05, 120);
scene.add(camera);

/** O PointerLockControls gira só um "pivô" (yaw/pitch); a câmera recebe pivô + bob + roll. */
export const lookPivot = new THREE.Object3D();
export const controls = new PointerLockControls(lookPivot, renderer.domElement);
controls.pointerSpeed = 0.9;

export const hemi = new THREE.HemisphereLight(0xfff0b8, 0x4d4220, 0.85);
scene.add(hemi);

export const flashlight = new THREE.SpotLight(0xfff1d6, 0, 36, 0.5, 0.5, 1.45);
flashlight.castShadow = true; // obrigatório para o cookie (SpotLight.map)
flashlight.shadow.bias = -0.0004;
flashlight.shadow.normalBias = 0.02;
flashlight.shadow.camera.near = 0.15;
flashlight.shadow.camera.far = 36;
flashlight.map = flashlightCookie();
scene.add(flashlight, flashlight.target);

/** Aplica um preset de qualidade (recria pool de luzes e pós-processamento). */
export function setupQuality(game, key) {
  const q = QUALITY[key];
  game.quality = q;
  renderer.setPixelRatio(q.pixelRatio);
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.type = q.shadowType;
  flashlight.shadow.mapSize.set(q.shadowSize, q.shadowSize);
  flashlight.shadow.radius = key === 'high' ? 3 : 1;
  if (flashlight.shadow.map) {
    flashlight.shadow.map.dispose();
    flashlight.shadow.map = null;
  }
  game.poolLights.forEach((l) => scene.remove(l));
  game.poolLights = [];
  for (let i = 0; i < q.poolLights; i++) {
    const l = new THREE.PointLight(0xfff0c4, 0, 11, 1.6);
    l.userData.fixture = null;
    scene.add(l);
    game.poolLights.push(l);
  }
  const grade = game.postfx?.uniforms.uGrade.value.clone();
  game.postfx?.dispose();
  game.postfx = createPostFX(renderer, scene, camera, q);
  if (grade) game.postfx.uniforms.uGrade.value.copy(grade);
  game.postfx.setVHS(game.vhsOn);
}

const _touchEuler = new THREE.Euler(0, 0, 0, 'YXZ');

/** Rotação de câmera por toque (drag-to-look) sem PointerLock. */
export function rotateLook(dx, dy) {
  const sens = 0.0042 * (controls.pointerSpeed || 0.9);
  _touchEuler.setFromQuaternion(lookPivot.quaternion, 'YXZ');
  _touchEuler.y -= dx * sens;
  _touchEuler.x = Math.max(-1.52, Math.min(1.52, _touchEuler.x - dy * sens));
  lookPivot.quaternion.setFromEuler(_touchEuler);
}

function handleResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

window.addEventListener('resize', handleResize);
window.addEventListener('orientationchange', () => setTimeout(handleResize, 160));
