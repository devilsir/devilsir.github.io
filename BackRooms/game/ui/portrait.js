// =============================================================================
// game/ui/portrait.js — "Chathead": retrato do rosto de um personagem para a
// janela de conversa (estilo RuneScape). Renderiza a própria cena 3D com uma
// câmera de retrato na frente da cabeça (com luz própria, sem névoa) para um
// alvo pequeno, e devolve um dataURL. Sem rosto encontrado → null (a UI usa
// a inicial do nome).
// =============================================================================
import * as THREE from 'three';

const SIZE = 160;
let target = null;
const cam = new THREE.PerspectiveCamera(28, 1, 0.03, 6);
const key = new THREE.PointLight(0xfff0dc, 2.2, 3, 1.2);
const rim = new THREE.PointLight(0x9fb8ff, 0.9, 3, 1.2);
const _head = new THREE.Vector3();
const _fwd = new THREE.Vector3();
const _side = new THREE.Vector3();
const buf = new Uint8Array(SIZE * SIZE * 4);

/** Posição da cabeça e direção para onde o rosto olha. */
function headOf(obj) {
  const rig = obj.rig || obj.model?.rig;
  const root = rig?.root || obj.group || obj.model?.group;
  if (!root) return null;
  root.updateWorldMatrix(true, true);
  const hb = rig?.bone('Head') || obj.model?.head;
  if (hb) hb.getWorldPosition(_head);
  else root.getWorldPosition(_head).setY(1.55);
  _fwd.set(0, 0, 1).applyQuaternion(root.getWorldQuaternion(new THREE.Quaternion())).setY(0).normalize();
  return root;
}

/**
 * @param {object} game
 * @param {object} who  NPC (model.rig / model.group), amigo (rig) ou { rig } do jogador
 */
export function renderPortrait(game, who) {
  const root = headOf(who);
  if (!root) return null;
  const { renderer, scene } = game;
  target ||= new THREE.WebGLRenderTarget(SIZE, SIZE, { samples: 4 });
  const wasVisible = root.visible;
  root.visible = true;
  _side.crossVectors(_fwd, THREE.Object3D.DEFAULT_UP).normalize();
  cam.position.copy(_head).addScaledVector(_fwd, 0.72).addScaledVector(_side, 0.16).add(new THREE.Vector3(0, 0.03, 0));
  cam.lookAt(_head.x, _head.y + 0.01, _head.z);
  cam.updateMatrixWorld();
  key.position.copy(cam.position).addScaledVector(_side, 0.4).add(new THREE.Vector3(0, 0.35, 0));
  rim.position.copy(_head).addScaledVector(_fwd, -0.6).addScaledVector(_side, -0.5).add(new THREE.Vector3(0, 0.3, 0));
  scene.add(key, rim);
  const fog = scene.fog;
  const bg = scene.background;
  scene.fog = null;
  scene.background = new THREE.Color(0x1c1a14);
  const prevRT = renderer.getRenderTarget();
  try {
    renderer.setRenderTarget(target);
    renderer.clear();
    renderer.render(scene, cam);
    renderer.readRenderTargetPixels(target, 0, 0, SIZE, SIZE, buf);
  } finally {
    renderer.setRenderTarget(prevRT);
    scene.fog = fog;
    scene.background = bg;
    scene.remove(key, rim);
    root.visible = wasVisible;
  }
  // linear → sRGB e inverte Y
  const c = document.createElement('canvas');
  c.width = c.height = SIZE;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(SIZE, SIZE);
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const s = ((SIZE - 1 - y) * SIZE + x) * 4;
      const d = (y * SIZE + x) * 4;
      for (let k = 0; k < 3; k++) img.data[d + k] = 255 * Math.pow(Math.min(1, (buf[s + k] / 255) * 1.15), 1 / 2.2);
      img.data[d + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c.toDataURL('image/png');
}

/** Retrato do personagem que você controla (corpo posicionado onde você está). */
export function renderPlayerPortrait(game) {
  const p = game.player;
  const rig = p._ensureBody?.();
  if (!rig) return null;
  const r = rig.root;
  const saved = { x: r.position.x, y: r.position.y, z: r.position.z, ry: r.rotation.y };
  r.position.set(p.pos.x, p.floorY || 0, p.pos.z);
  r.rotation.y = p.yaw + Math.PI;
  rig.play('idle', { fade: 0 });
  rig.update(0);
  const url = renderPortrait(game, { rig });
  r.position.set(saved.x, saved.y, saved.z);
  r.rotation.y = saved.ry;
  return url;
}
