// =============================================================================
// game/cutscene/cast.js — Atores da introdução: poses (sentado à mesa, de pé),
// caminhar por pontos e a filmadora na mão do protagonista.
// As poses funcionam em qualquer esqueleto humanoide (Mixamo, Quaternius, RPM):
// em vez de ângulos fixos, cada osso é "apontado" no espaço do mundo.
// =============================================================================
import * as THREE from 'three';

const _a = new THREE.Vector3();
const _b = new THREE.Vector3();
const _d = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _wq = new THREE.Quaternion();
const _pq = new THREE.Quaternion();

/** Gira `bone` para que o segmento bone→child aponte em `dir` (mundo). */
export function aimBone(bone, child, dir) {
  if (!bone || !child) return;
  bone.updateWorldMatrix(true, true);
  bone.getWorldPosition(_a);
  child.getWorldPosition(_b);
  _d.subVectors(_b, _a);
  if (_d.lengthSq() < 1e-8) return;
  _q.setFromUnitVectors(_d.normalize(), dir.clone().normalize());
  bone.getWorldQuaternion(_wq);
  bone.parent.getWorldQuaternion(_pq);
  bone.quaternion.copy(_pq.invert().multiply(_q.multiply(_wq)));
  bone.updateWorldMatrix(false, true);
}

/**
 * Sentado: coxas para a frente, canelas para baixo, quadril na altura do assento.
 * Chamar DEPOIS de rig.update(dt) (sobrescreve o mixer).
 */
export function sitPose(rig, seatY = 0.5) {
  const root = rig.root;
  root.position.y = 0;
  root.updateWorldMatrix(true, true);
  const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(root.getWorldQuaternion(new THREE.Quaternion()));
  const thigh = fwd.clone().setY(-0.08);
  const shin = new THREE.Vector3(0, -1, 0).addScaledVector(fwd, 0.12);
  for (const s of ['Left', 'Right']) {
    aimBone(rig.bone(`${s}UpLeg`), rig.bone(`${s}Leg`), thigh);
    aimBone(rig.bone(`${s}Leg`), rig.bone(`${s}Foot`), shin);
  }
  const hips = rig.bone('Hips');
  if (hips) {
    hips.getWorldPosition(_a);
    root.position.y = seatY - (_a.y - root.getWorldPosition(_b).y);
  }
  // mãos repousando na mesa: antebraços para a frente
  const fore = fwd.clone().setY(-0.25);
  for (const s of ['Left', 'Right']) {
    aimBone(rig.bone(`${s}Arm`), rig.bone(`${s}ForeArm`), new THREE.Vector3(0, -1, 0).addScaledVector(fwd, 0.55));
    aimBone(rig.bone(`${s}ForeArm`), rig.bone(`${s}Hand`), fore);
  }
}

/** Cabeça olhando para um ponto (mundo), limitada para não torcer o pescoço. */
export function lookAt(rig, target, amount = 1) {
  const head = rig.bone('Head');
  if (!head) return;
  head.updateWorldMatrix(true, false);
  head.getWorldPosition(_a);
  const root = rig.root;
  const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(root.getWorldQuaternion(new THREE.Quaternion()));
  const want = _b.subVectors(target, _a).normalize();
  if (want.dot(fwd) < -0.2) return;
  const dir = fwd.clone().lerp(want, 0.75 * amount).normalize();
  // gira a cabeça em yaw/pitch no espaço do mundo
  const yaw = Math.atan2(dir.x, dir.z) - Math.atan2(fwd.x, fwd.z);
  _q.setFromAxisAngle(_d.set(0, 1, 0), Math.atan2(Math.sin(yaw), Math.cos(yaw)));
  head.getWorldQuaternion(_wq);
  head.parent.getWorldQuaternion(_pq);
  head.quaternion.copy(_pq.invert().multiply(_q.multiply(_wq)));
}

/** Anda por uma lista de pontos (mundo) a `speed` m/s. Retorna true se chegou. */
export function walkPath(actor, dt, speed = 1.35) {
  const r = actor.rig;
  const pts = actor.path;
  if (!pts?.length) {
    r.play('idle', { fade: 0.3 });
    return true;
  }
  const p = r.root.position;
  const t = pts[0];
  const dx = t.x - p.x;
  const dz = t.z - p.z;
  const d = Math.hypot(dx, dz);
  if (d < 0.06) {
    pts.shift();
    return !pts.length;
  }
  const step = Math.min(d, speed * dt);
  p.x += (dx / d) * step;
  p.z += (dz / d) * step;
  p.y = 0;
  const yaw = Math.atan2(dx, dz);
  r.root.rotation.y += Math.atan2(Math.sin(yaw - r.root.rotation.y), Math.cos(yaw - r.root.rotation.y)) * Math.min(1, dt * 8);
  r.play('walk', { timeScale: speed / 1.35, fade: 0.25 });
  return false;
}

/** Filmadora VHS de mão (presa à mão direita do rig). */
export function camcorder() {
  const g = new THREE.Group();
  const dark = new THREE.MeshStandardMaterial({ color: 0x1d1e20, roughness: 0.5, metalness: 0.3 });
  const gray = new THREE.MeshStandardMaterial({ color: 0x4a4c50, roughness: 0.4, metalness: 0.4 });
  const glass = new THREE.MeshStandardMaterial({ color: 0x0a1420, roughness: 0.05, metalness: 0.6 });
  const red = new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 0.2, 0.15) });
  const add = (geo, m, x, y, z, rx = 0) => {
    const o = new THREE.Mesh(geo, m);
    o.position.set(x, y, z);
    o.rotation.x = rx;
    g.add(o);
    return o;
  };
  add(new THREE.BoxGeometry(0.085, 0.1, 0.2), dark, 0, 0, 0);
  add(new THREE.BoxGeometry(0.06, 0.035, 0.09), gray, 0, 0.065, -0.02);
  add(new THREE.CylinderGeometry(0.032, 0.036, 0.07, 14), gray, 0, 0.005, 0.125, Math.PI / 2);
  add(new THREE.CircleGeometry(0.026, 14), glass, 0, 0.005, 0.161);
  add(new THREE.SphereGeometry(0.007, 6, 4), red, 0.03, 0.04, 0.09);
  add(new THREE.BoxGeometry(0.012, 0.05, 0.06), gray, -0.05, 0.01, -0.04); // visor lateral
  g.userData.camcorder = true;
  return g;
}

/** Prende a filmadora na mão direita (uma vez por rig). */
export function giveCamcorder(rig) {
  if (!rig || rig.root.userData.hasCam) return;
  const cam = camcorder();
  if (rig.attach('RightHand', cam, new THREE.Vector3(0, -0.02, 0.06))) rig.root.userData.hasCam = true;
}
