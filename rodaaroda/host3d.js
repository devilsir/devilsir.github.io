// O apresentador em 3D. Carregado à parte: se a internet, o WebGL ou o modelo falhar,
// o jogo continua funcionando sem ele.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const REACTIONS = {
  calmo: ['standing_relax', 'idle'],
  feliz: ['clap', 'cheer', 'agree'],
  festa: ['dance_02', 'dance_04', 'heart_pose', 'cheer', 'clap', 'agree'],
  triste: ['complain_01', 'scratch', 'defeat_02', 'depressed', 'afraid'],
  desastre: ['sob', 'cry', 'afraid'],
  fala: ['agree', 'complain_02', 'sing_04'],
  suspense: ['cast_a_spell', 'fold_arms'],
  aceno: ['wave_goodbye_01', 'bow', 'agree'],
};

export function createHost(viewer, { characters, onTap, onState }) {
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const renderer = new THREE.WebGLRenderer({ antialias: !coarse, alpha: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  viewer.append(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.01, 100);
  // Luz de palco: principal quente pela frente, contraluz azul e dourado recortando a silhueta.
  scene.add(new THREE.HemisphereLight(0xfff4e0, 0x1a2670, 1.9));
  const light = (color, power, x, y, z) => { const l = new THREE.DirectionalLight(color, power); l.position.set(x, y, z); scene.add(l); };
  light(0xfff0d8, 3.0, 1.8, 3.0, 4.2);
  light(0x5f86ff, 4.2, -3.2, 2.0, -2.4);
  light(0xffc35c, 3.4, 3.2, 2.2, -2.6);

  const loader = new GLTFLoader();
  const clock = new THREE.Clock();
  let model = null;
  let mixer = null;
  let clips = new Map();
  let idle = null;
  let current = null;
  let backTimer = 0;
  let token = 0;
  let visible = true;
  let failed = false;
  let yaw = 0;
  let spin = 0;
  let drag = null;
  let bounds = null;

  function frame() {
    if (!bounds) return;
    const w = Math.max(1, viewer.clientWidth), h = Math.max(1, viewer.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 1.75));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const { size } = bounds;
    const v = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
    // Folga em cima e dos lados para os braços abertos nas danças.
    const dist = Math.max((size.y * 0.555) / v, (size.x * 0.62) / (v * camera.aspect));
    const mid = bounds.low + size.y * 0.53;
    camera.position.set(0, mid + size.y * 0.03, dist + size.z / 2);
    camera.lookAt(0, mid, 0);
    camera.near = dist / 60; camera.far = dist * 20;
    camera.updateProjectionMatrix();
  }

  // Mede a pose de descanso, não a pose de braços abertos do arquivo; senão ele aparece pequeno.
  function measure() {
    const box = new THREE.Box3();
    const span = idle ? idle.getClip().duration : 0;
    for (let i = 0; i < 4; i += 1) {
      if (idle) mixer.setTime((span * i) / 4);
      model.updateMatrixWorld(true);
      box.union(new THREE.Box3().setFromObject(model, true));
    }
    mixer?.setTime(0);
    bounds = { size: box.getSize(new THREE.Vector3()), low: box.min.y };
  }

  function clear() {
    clearTimeout(backTimer);
    if (model) {
      scene.remove(model);
      model.traverse((o) => {
        if (!o.isMesh) return;
        o.geometry.dispose();
        [].concat(o.material).forEach((m) => { Object.values(m).forEach((t) => t?.isTexture && t.dispose()); m.dispose(); });
        o.skeleton?.dispose?.();
      });
    }
    mixer?.stopAllAction();
    model = null; mixer = null; idle = null; current = null; bounds = null; clips = new Map();
  }

  function load(index) {
    const mine = ++token;
    const character = characters[index] || characters[0];
    onState?.('loading', 0);
    return new Promise((resolve) => {
      loader.load(new URL(character.path, location.href).href, (gltf) => {
        if (mine !== token) { resolve(false); return; }
        clear();
        failed = false;
        model = new THREE.Group();
        const body = gltf.scene;
        body.traverse((o) => { if (o.isMesh) o.frustumCulled = false; });
        const box = new THREE.Box3().setFromObject(body);
        const center = box.getCenter(new THREE.Vector3());
        body.position.set(-center.x, -box.min.y, -center.z);
        model.add(body);
        scene.add(model);
        mixer = new THREE.AnimationMixer(body);
        gltf.animations.forEach((clip) => clips.set(clip.name, clip));
        const rest = REACTIONS.calmo.map((n) => clips.get(n)).find(Boolean) || clips.get('agree') || gltf.animations[0];
        if (rest) {
          idle = mixer.clipAction(rest);
          idle.timeScale = rest.name === 'agree' ? 0.4 : 1;
          idle.play();
          current = idle;
        }
        measure();
        yaw = 0; spin = 0;
        frame();
        onState?.('ready', 1);
        resolve(true);
      }, (p) => { if (mine === token && p.total) onState?.('loading', p.loaded / p.total); }, (error) => {
        if (mine !== token) { resolve(false); return; }
        console.warn('[apresentador] modelo indisponível:', error);
        failed = true;
        onState?.('error', 0);
        resolve(false);
      });
    });
  }

  function fadeTo(action, time = 0.3) {
    if (!action || action === current) return;
    action.reset().setEffectiveWeight(1).play();
    if (current) action.crossFadeFrom(current, time, false);
    current = action;
  }
  function rest() { clearTimeout(backTimer); fadeTo(idle, 0.45); }

  function react(kind, { seconds = 0, loop = false } = {}) {
    if (!mixer) return;
    const options = (REACTIONS[kind] || []).map((n) => clips.get(n)).filter((c) => c && mixer.clipAction(c) !== current);
    const clip = options[Math.floor(Math.random() * options.length)];
    if (!clip) return;
    clearTimeout(backTimer);
    const action = mixer.clipAction(clip);
    action.setLoop(THREE.LoopRepeat, Infinity);
    fadeTo(action, 0.25);
    if (!loop) backTimer = setTimeout(rest, Math.min(seconds || 4.6, Math.max(1.6, clip.duration)) * 1000);
  }

  // Arrastar gira; toque rápido faz ele falar.
  const el = renderer.domElement;
  el.addEventListener('pointerdown', (e) => { if (e.button) return; drag = { id: e.pointerId, x: e.clientX, moved: 0 }; el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', (e) => { if (drag?.id !== e.pointerId) return; const d = e.clientX - drag.x; drag.x = e.clientX; drag.moved += Math.abs(d); spin = d * 0.6; yaw += d * 0.011; });
  const end = (e) => { if (drag?.id !== e.pointerId) return; const tapped = drag.moved < 6 && e.type === 'pointerup'; drag = null; if (tapped) onTap?.(); };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);

  new ResizeObserver(frame).observe(viewer);
  el.addEventListener('webglcontextlost', (e) => { e.preventDefault(); onState?.('error', 0); });
  el.addEventListener('webglcontextrestored', () => onState?.('ready', 1));

  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), 0.05);
    if (!visible || !model || document.hidden || !viewer.clientHeight) return;
    mixer?.update(dt);
    if (!drag) {
      yaw += spin * dt; spin *= Math.exp(-dt * 4);
      if (Math.abs(spin) < 0.15) yaw += (Math.round(yaw / (Math.PI * 2)) * Math.PI * 2 - yaw) * (1 - Math.exp(-dt * 1.4));
    }
    model.rotation.y = yaw;
    renderer.render(scene, camera);
  });

  return { load, react, rest, get failed() { return failed; }, get ready() { return Boolean(model); }, setVisible(on) { visible = on; if (on) frame(); }, info: () => renderer.info.render, finish: () => { const gl = renderer.getContext(); const px = new Uint8Array(4); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); } };
}
