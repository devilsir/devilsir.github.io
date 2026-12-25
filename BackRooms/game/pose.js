// =============================================================================
// game/pose.js — Ajustes de corpo por cima da animação, em qualquer esqueleto
// humanoide (Mixamo, Biped do Rocketbox, RPM). Chamar DEPOIS do mixer; os ossos
// mexidos são guardados com rig.keep() e voltam sozinhos no próximo update().
//   aimBone(osso, filho, dir)    aponta um segmento no mundo
//   turnBone(osso, eixo, rad)    gira em torno de um eixo do mundo
//   bend(a, b, ponta, alvo, p)   dobra braço/perna até a ponta chegar no alvo (p =
//                                lado para onde vai o cotovelo/joelho)
//   plantFeet(rig, piso)         nenhum pé afunda no chão
//   crouchPose(rig, k)           agachado de verdade: quadril desce, joelhos dobram
//                                e os pés continuam onde a caminhada os pôs
// =============================================================================
import * as THREE from 'three';

const _a = new THREE.Vector3();
const _b = new THREE.Vector3();
const _d = new THREE.Vector3();
const _n = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _wq = new THREE.Quaternion();
const _pq = new THREE.Quaternion();
const UP = new THREE.Vector3(0, 1, 0);
const clamp = THREE.MathUtils.clamp;

/** Aplica uma rotação do mundo (`q`) por cima da pose atual do osso. */
function rotateWorld(bone, q) {
  bone.getWorldQuaternion(_wq);
  bone.parent.getWorldQuaternion(_pq);
  bone.quaternion.copy(_pq.invert().multiply(_q.copy(q).multiply(_wq)));
  bone.updateWorldMatrix(false, true);
}

const _aim = new THREE.Quaternion();
/** Gira `bone` para que o segmento bone→child aponte em `dir` (mundo). */
export function aimBone(bone, child, dir) {
  if (!bone || !child) return;
  bone.updateWorldMatrix(true, true);
  bone.getWorldPosition(_a);
  child.getWorldPosition(_b);
  _d.subVectors(_b, _a);
  if (_d.lengthSq() < 1e-8) return;
  rotateWorld(bone, _aim.setFromUnitVectors(_d.normalize(), _n.copy(dir).normalize()));
}

const _turn = new THREE.Quaternion();
/** Gira o osso `rad` em torno de um eixo do mundo. */
export function turnBone(bone, axis, rad) {
  if (!bone || !rad) return;
  bone.updateWorldMatrix(true, false);
  rotateWorld(bone, _turn.setFromAxisAngle(axis, rad));
}

/** Frente do corpo no mundo. */
export const forwardOf = (root, out) => out.set(0, 0, 1).applyQuaternion(root.getWorldQuaternion(_wq));

const _s = new THREE.Vector3();
const _e = new THREE.Vector3();
const _t = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _pole = new THREE.Vector3();
const _mid = new THREE.Vector3();
const _end = new THREE.Vector3();

/** Onde fica a junta do meio (cotovelo/joelho) para a ponta chegar em `target`. */
export function jointAt(shoulder, a, b, target, pole, out) {
  _dir.subVectors(target, shoulder);
  const d = clamp(_dir.length(), Math.abs(a - b) + 0.02, (a + b) * 0.985);
  _dir.normalize();
  _pole.copy(pole).addScaledVector(_dir, -pole.dot(_dir));
  if (_pole.lengthSq() < 1e-6) _pole.set(0, -1, 0).addScaledVector(_dir, _dir.y);
  _pole.normalize();
  const cos = clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1);
  _end.copy(shoulder).addScaledVector(_dir, d); // até onde a ponta alcança
  return out.copy(shoulder).addScaledVector(_dir, a * cos).addScaledVector(_pole, a * Math.sqrt(1 - cos * cos));
}

/** Dobra `upper`→`lower`→`end` para a ponta chegar em `target` (mundo). */
export function bend(upper, lower, end, target, pole) {
  upper.updateWorldMatrix(true, true);
  upper.getWorldPosition(_s);
  const a = _s.distanceTo(lower.getWorldPosition(_e));
  const b = _e.distanceTo(end.getWorldPosition(_t));
  jointAt(_s, a, b, target, pole, _mid);
  const hand = _t.copy(_end).sub(_mid);
  aimBone(upper, lower, _e.copy(_mid).sub(_s));
  aimBone(lower, end, hand);
}

// ---------------------------------------------------------------------------
// Pés
// ---------------------------------------------------------------------------
const _foot = new THREE.Vector3();
const _knee = new THREE.Vector3();
const _toe = new THREE.Vector3();
const _f = new THREE.Vector3();

/**
 * Altura do tornozelo e da ponta do pé com a pessoa de pé (medida uma vez, na pose
 * parada: Rig chama ao nascer).
 */
export function measureFeet(rig) {
  const foot = rig.bone('LeftFoot');
  const toe = rig.bone('LeftToeBase');
  if (!foot) return null;
  rig.root.updateWorldMatrix(true, true);
  const y0 = rig.root.getWorldPosition(_a).y;
  return { ankle: foot.getWorldPosition(_b).y - y0, toe: toe ? toe.getWorldPosition(_b).y - y0 : 0 };
}

/** Pé que passou do piso: a canela sobe girando no joelho e o pé deita no chão. */
export function plantFeet(rig, floor = 0) {
  const rest = rig.feet;
  if (!rest) return;
  forwardOf(rig.root, _f);
  for (const s of ['Left', 'Right']) {
    const leg = rig.bone(`${s}Leg`);
    const foot = rig.bone(`${s}Foot`);
    const toe = rig.bone(`${s}ToeBase`);
    if (!leg || !foot) continue;
    leg.updateWorldMatrix(true, true);
    foot.getWorldPosition(_foot);
    const want = floor + rest.ankle;
    if (_foot.y < want - 0.003) {
      leg.getWorldPosition(_knee);
      const len = _knee.distanceTo(_foot);
      const y = clamp((want - _knee.y) / len, -1, 1);
      const flat = _toe.subVectors(_foot, _knee).setY(0);
      if (flat.lengthSq() < 0.0016) flat.copy(_f);
      flat.normalize().multiplyScalar(Math.sqrt(1 - y * y)).setY(y);
      aimBone(rig.keep(leg), foot, flat);
      foot.getWorldPosition(_foot);
    }
    if (!toe) continue;
    toe.getWorldPosition(_toe);
    const low = floor + rest.toe;
    if (_toe.y < low - 0.003) {
      const len = _toe.distanceTo(_foot);
      const y = clamp((low - _foot.y) / len, -0.95, 0.95);
      const flat = _toe.sub(_foot).setY(0);
      if (flat.lengthSq() < 1e-6) flat.copy(_f);
      flat.normalize().multiplyScalar(Math.sqrt(1 - y * y)).setY(y);
      aimBone(rig.keep(foot), toe, flat);
    }
  }
}

// ---------------------------------------------------------------------------
// Agachado
// ---------------------------------------------------------------------------
const _right = new THREE.Vector3();
const _hip = new THREE.Vector3();
const _bendTo = new THREE.Vector3();
const feet = { Left: { p: new THREE.Vector3(), q: new THREE.Quaternion() }, Right: { p: new THREE.Vector3(), q: new THREE.Quaternion() } };

/**
 * Agachado (k 0..1) por cima de "parado" ou "andando": serve para quem não tem o clipe
 * de captura. Copiar o clipe de outra pessoa não funciona: só as rotações passam, o
 * quadril fica na altura de quem está em pé e o corpo se dobra no ar.
 */
export function crouchPose(rig, k) {
  const hips = rig.bone('Hips');
  if (!hips || k < 0.01) return;
  const root = rig.root;
  root.updateWorldMatrix(true, true);
  let leg = 0;
  for (const s of ['Left', 'Right']) {
    const foot = rig.bone(`${s}Foot`);
    const knee = rig.bone(`${s}Leg`);
    const up = rig.bone(`${s}UpLeg`);
    if (!foot || !knee || !up) return;
    foot.getWorldPosition(feet[s].p);
    foot.getWorldQuaternion(feet[s].q);
    leg = up.getWorldPosition(_a).distanceTo(knee.getWorldPosition(_b)) + _b.distanceTo(feet[s].p);
  }
  forwardOf(root, _f);
  _right.crossVectors(_f, UP);
  // o quadril desce e vai um pouco para trás (o peso continua em cima dos pés)
  rig.keepPos(hips);
  hips.getWorldPosition(_hip).addScaledVector(UP, -leg * 0.4 * k).addScaledVector(_f, -leg * 0.1 * k);
  hips.position.copy(hips.parent.worldToLocal(_hip));
  hips.updateWorldMatrix(false, true);
  // tronco para a frente, cabeça continua olhando para onde vai
  const chest = rig.bone('Spine1') || rig.bone('Spine2');
  turnBone(rig.keep(rig.bone('Spine')), _right, -0.34 * k);
  if (chest) turnBone(rig.keep(chest), _right, -0.2 * k);
  turnBone(rig.keep(rig.bone('Neck') || rig.bone('Head')), _right, 0.4 * k);
  // os braços acompanhariam o tronco e ficariam para trás: vêm para perto dos joelhos
  for (const s of ['Left', 'Right']) {
    turnBone(rig.keep(rig.bone(`${s}Arm`)), _right, 0.85 * k);
    turnBone(rig.keep(rig.bone(`${s}ForeArm`)), _right, 0.35 * k);
  }
  for (const [s, side] of [['Left', -1], ['Right', 1]]) {
    const up = rig.keep(rig.bone(`${s}UpLeg`));
    const knee = rig.keep(rig.bone(`${s}Leg`));
    const foot = rig.keep(rig.bone(`${s}Foot`));
    // joelhos para a frente e um pouco abertos
    _bendTo.copy(_f).addScaledVector(_right, side * 0.22).addScaledVector(UP, 0.15);
    bend(up, knee, foot, feet[s].p, _bendTo);
    foot.parent.getWorldQuaternion(_pq);
    foot.quaternion.copy(_pq.invert().multiply(feet[s].q));
    foot.updateWorldMatrix(false, true);
  }
}
