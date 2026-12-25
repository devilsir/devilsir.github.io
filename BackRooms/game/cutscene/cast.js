// =============================================================================
// game/cutscene/cast.js — Atores: poses (sentado à mesa, sentado no chão),
// cabeça olhando para um ponto (suave), caminhar por pontos SEM atravessar
// móveis nem outras pessoas, e a filmadora na mão do protagonista.
// As poses funcionam em qualquer esqueleto humanoide (Mixamo, Biped do
// Rocketbox, RPM): em vez de ângulos fixos, cada osso é "apontado" no mundo.
// =============================================================================
import * as THREE from 'three';
import { ORIGIN } from './house.js';
import { pushOut } from './blocking.js';
import { aimBone, bend, plantFeet } from '../pose.js';

export { aimBone };

const _a = new THREE.Vector3();
const _b = new THREE.Vector3();
const _d = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _wq = new THREE.Quaternion();
const _pq = new THREE.Quaternion();
const _fwd = new THREE.Vector3();

const forwardOf = (root) => _fwd.set(0, 0, 1).applyQuaternion(root.getWorldQuaternion(_wq));

/** Guarda a pose do clipe nos ossos que vão ser dobrados (volta no próximo update). */
function keepLimbs(rig) {
  rig.keep(rig.bone('Spine'));
  for (const s of ['Left', 'Right']) for (const n of ['UpLeg', 'Leg', 'Arm', 'ForeArm']) rig.keep(rig.bone(s + n));
}

/** Altura do quadril acima da raiz do rig (pose atual). */
function hipsAbove(rig) {
  const hips = rig.bone('Hips');
  if (!hips) return null;
  rig.root.updateWorldMatrix(true, true);
  return hips.getWorldPosition(_a).y - rig.root.getWorldPosition(_b).y;
}

/**
 * Sentado (pose procedural, para quem não tem o clipe 'sit'): coxas para a
 * frente, canelas para baixo, quadril na altura do assento.
 * Chamar DEPOIS de rig.update(dt) (sobrescreve o mixer).
 */
export function sitPose(rig, seatY = 0.5) {
  const root = rig.root;
  keepLimbs(rig);
  root.position.y = 0;
  root.updateWorldMatrix(true, true);
  const fwd = forwardOf(root).clone();
  const thigh = fwd.clone().setY(-0.08);
  const shin = new THREE.Vector3(0, -1, 0).addScaledVector(fwd, 0.12);
  for (const s of ['Left', 'Right']) {
    aimBone(rig.bone(`${s}UpLeg`), rig.bone(`${s}Leg`), thigh);
    aimBone(rig.bone(`${s}Leg`), rig.bone(`${s}Foot`), shin);
  }
  const h = hipsAbove(rig);
  if (h !== null) root.position.y = seatY - h;
  const fore = fwd.clone().setY(-0.25);
  for (const s of ['Left', 'Right']) {
    aimBone(rig.bone(`${s}Arm`), rig.bone(`${s}ForeArm`), new THREE.Vector3(0, -1, 0).addScaledVector(fwd, 0.55));
    aimBone(rig.bone(`${s}ForeArm`), rig.bone(`${s}Hand`), fore);
  }
}

/**
 * Sentado à mesa com clipe de captura de movimento ('sit', 'sitTalk', 'sitLaugh'…):
 * só acerta a altura para o quadril ficar no assento. `blend` 0 = em pé, 1 = sentado
 * (para levantar/sentar sem salto). Chamar DEPOIS de rig.update(dt).
 */
export function seatActor(rig, seatY = 0.56, blend = 1) {
  if (!rig.has('sit')) {
    if (blend > 0.5) sitPose(rig, seatY - 0.06);
    else rig.root.position.y = 0;
    return;
  }
  rig.root.position.y = 0;
  const h = hipsAbove(rig);
  if (h === null) return;
  // levantando: quem manda na altura passa a ser o pé no chão, não o assento
  rig.root.position.y = THREE.MathUtils.lerp(standY(rig), seatY - h, blend);
  plantFeet(rig);
}

/** Altura da raiz que deixa o pé mais baixo apoiado no piso (raiz agora em y = 0). */
function standY(rig) {
  if (!rig.feet) return 0;
  let low = Infinity;
  for (const s of ['Left', 'Right']) {
    const f = rig.bone(`${s}Foot`);
    if (f) low = Math.min(low, f.getWorldPosition(_a).y);
  }
  return Number.isFinite(low) ? rig.feet.ankle - low : 0;
}

/** Sentado no chão, pernas esticadas para a frente (NPCs cansados). */
export function floorSitPose(rig) {
  const root = rig.root;
  keepLimbs(rig);
  root.position.y = 0;
  root.updateWorldMatrix(true, true);
  const fwd = forwardOf(root).clone();
  const side = new THREE.Vector3(fwd.z, 0, -fwd.x);
  // tronco um pouco para trás ANTES das pernas (no Biped as coxas são filhas da coluna)
  aimBone(rig.bone('Spine'), rig.bone('Spine1') || rig.bone('Spine2'), new THREE.Vector3(0, 1, 0).addScaledVector(fwd, -0.18));
  for (const [s, k] of [['Left', 1], ['Right', -1]]) {
    aimBone(rig.bone(`${s}UpLeg`), rig.bone(`${s}Leg`), fwd.clone().addScaledVector(side, 0.12 * k).setY(-0.12));
    aimBone(rig.bone(`${s}Leg`), rig.bone(`${s}Foot`), fwd.clone().addScaledVector(side, 0.08 * k).setY(-0.22));
  }
  // braços apoiados ao lado
  for (const [s, k] of [['Left', 1], ['Right', -1]]) {
    aimBone(rig.bone(`${s}Arm`), rig.bone(`${s}ForeArm`), new THREE.Vector3(0, -1, 0).addScaledVector(side, 0.35 * k).addScaledVector(fwd, -0.15));
  }
  const h = hipsAbove(rig);
  if (h !== null) root.position.y = 0.13 - h;
}

const _pole = new THREE.Vector3();
const _q0 = new THREE.Quaternion();
const _q1 = new THREE.Quaternion();

/**
 * Leva a mão (`side` = 'Left' | 'Right') até `target` (mundo) dobrando o cotovelo
 * para baixo e para fora (ou para `pole`). weight 0..1 mistura com a animação.
 * Depois de rig.update().
 */
export function reach(rig, side, target, weight = 1, pole = null) {
  const up = rig.bone(`${side}Arm`);
  const fore = rig.bone(`${side}ForeArm`);
  const hand = rig.bone(`${side}Hand`);
  if (!up || !fore || !hand || weight <= 0) return;
  _q0.copy(rig.keep(up).quaternion);
  _q1.copy(rig.keep(fore).quaternion);
  if (!pole) {
    const f = forwardOf(rig.root);
    const out = side === 'Left' ? 1 : -1;
    pole = _pole.set(f.z * out * 0.6, -1, -f.x * out * 0.6);
  }
  bend(up, fore, hand, target, pole);
  if (weight < 1) {
    up.quaternion.copy(_q0.slerp(up.quaternion, weight));
    fore.quaternion.copy(_q1.slerp(fore.quaternion, weight));
    up.updateWorldMatrix(false, true);
  }
}
/** Fecha os dedos da mão direita (segurando algo). Depois de rig.update(). */
export function gripRight(rig, k = 1) {
  const f = rig.rocketbox ? [1, 2, 3, 4].map((i) => rig.bone(`Bip01_R_Finger${i}`)) : ['Index', 'Middle', 'Ring', 'Pinky'].map((n) => rig.bone(`RightHand${n}1`));
  if (f.some((b) => !b)) return;
  f[0].updateWorldMatrix(true, true);
  const axis = f[3].getWorldPosition(_a).sub(f[0].getWorldPosition(_b)).normalize().clone(); // indicador → mindinho
  for (const base of f) {
    for (const bone of [base, base.children.find((c) => c.isBone)]) {
      if (!rig.keep(bone)) continue;
      bone.updateWorldMatrix(true, false);
      bone.getWorldQuaternion(_wq);
      bone.parent.getWorldQuaternion(_pq);
      bone.quaternion.copy(_pq.invert().multiply(_q.setFromAxisAngle(axis, -0.95 * k).multiply(_wq)));
    }
    base.updateWorldMatrix(false, true);
  }
}

/** Para onde o rosto aponta agora (mundo), qualquer que seja o esqueleto. */
export function faceDir(rig, head, out) {
  const eye = rig.rocketbox && rig.bone('Bip01_LEye');
  if (!eye) return out.set(0, 0, 1).applyQuaternion(head.getWorldQuaternion(_wq)); // Mixamo/RPM
  const rest = (rig.root.userData.eyeRest ||= eye.quaternion.clone());
  return out.set(1, 0, 0).applyQuaternion(rest).applyQuaternion(head.getWorldQuaternion(_wq)); // Biped: +X do olho
}
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

/**
 * Cabeça olhando para um ponto (mundo), suave e limitada (não torce o pescoço).
 * Desconta para onde a animação já virou a cabeça: o olhar cai mesmo no ponto.
 * Mola amortecida: sai devagar, chega devagar. O tronco acompanha um pouco.
 * `target` null = volta a olhar para a frente. Chamar depois de rig.update().
 * opts: rate (rapidez, ~3 preguiçoso … 6 atento), extra (aceno, rad para baixo).
 */
export function lookAt(rig, target, amount = 1, dt = 1 / 60, { rate = 5, extra = 0 } = {}) {
  const head = rig.bone('Head');
  if (!head) return;
  const st = (rig.root.userData.look ||= { yaw: 0, pitch: 0, vy: 0, vp: 0 });
  let yaw = 0;
  let pitch = 0;
  if (target) {
    head.updateWorldMatrix(true, false);
    head.getWorldPosition(_a);
    const fwd = forwardOf(rig.root);
    const want = _b.subVectors(target, _a).normalize();
    if (want.dot(fwd) > -0.3) {
      const body = Math.atan2(fwd.x, fwd.z);
      yaw = THREE.MathUtils.clamp(wrap(Math.atan2(want.x, want.z) - body), -1.25, 1.25);
      pitch = THREE.MathUtils.clamp(Math.asin(THREE.MathUtils.clamp(want.y, -1, 1)), -0.65, 0.5);
      const now = faceDir(rig, head, _d);
      yaw = (yaw - THREE.MathUtils.clamp(wrap(Math.atan2(now.x, now.z) - body), -1, 1)) * amount;
      pitch = (pitch - THREE.MathUtils.clamp(Math.asin(THREE.MathUtils.clamp(now.y, -1, 1)), -0.7, 0.7)) * amount;
    }
  }
  st.wantYaw = yaw;
  st.wantPitch = pitch;
  const w = rate * 1.6;
  const h = Math.min(dt, 0.05);
  st.vy = (st.vy || 0) + ((yaw - st.yaw) * w * w - 2 * w * (st.vy || 0)) * h;
  st.vp = (st.vp || 0) + ((pitch - st.pitch) * w * w - 2 * w * (st.vp || 0)) * h;
  st.yaw += st.vy * h;
  st.pitch += st.vp * h;
  // tronco e pescoço levam um pouco, a cabeça o resto
  const neck = rig.bone('Neck');
  const chest = rig.bone('Spine2');
  const nk = neck ? 0.32 : 0;
  const ch = chest ? 0.16 : 0;
  // eixo do "sim" (cima/baixo) perpendicular ao olhar final, não ao corpo
  const now = faceDir(rig, head, _d);
  const aim = Math.atan2(now.x, now.z) + st.yaw;
  const right = new THREE.Vector3(Math.cos(aim), 0, -Math.sin(aim));
  for (const [bone, share, pitchShare] of [[chest, ch, 0], [neck, nk, 0.35], [head, 1 - nk - ch, neck ? 0.65 : 1]]) {
    if (!rig.keep(bone)) continue;
    _q.setFromAxisAngle(_b.set(0, 1, 0), st.yaw * share);
    _q.multiply(new THREE.Quaternion().setFromAxisAngle(right, -(st.pitch + extra) * pitchShare));
    bone.getWorldQuaternion(_wq);
    bone.parent.getWorldQuaternion(_pq);
    bone.quaternion.copy(_pq.invert().multiply(_q.multiply(_wq)));
    bone.updateWorldMatrix(false, true);
  }
}

/**
 * Anda por `actor.path` (pontos no mundo) a `actor.speed` m/s, sem atravessar:
 *   - paredes, mesa, aparadores e cadeiras (blocking.js, coordenadas da casa);
 *   - outras pessoas: quem tem prioridade menor (order maior) espera/diminui o passo
 *     atrás de quem vai na frente, e ninguém fica a menos de 0,5 m de ninguém.
 * `world` = { actors, blockers, chairs, keepOff }. keepOff = [{ x, z, r }]: círculos que
 * ninguém invade (quem está com a câmera na mão, no corredor). Retorna true quando chegou ao fim.
 */
export function walkPath(actor, dt, world) {
  const r = actor.rig;
  const p = r.root.position;
  const pts = actor.path;
  actor.cur ??= 0;
  let want = 0;
  let dirX = 0;
  let dirZ = 0;
  if (pts?.length) {
    const t = pts[0];
    const dx = t.x - p.x;
    const dz = t.z - p.z;
    const d = Math.hypot(dx, dz);
    if (d < (pts.length > 1 ? 0.22 : 0.06)) pts.shift();
    if (d > 1e-4) {
      dirX = dx / d;
      dirZ = dz / d;
      want = actor.speed || 1.2;
      if (pts.length <= 1) want = Math.min(want, 0.35 + d * 1.6); // desacelera ao chegar
    }
  }
  // fila: diminui atrás de quem está na frente (e tem prioridade)
  for (const o of world.actors) {
    if (o === actor || !o.rig.root.visible || o.mode === 'sit' || o.mode === 'hidden') continue;
    const ox = o.rig.root.position.x - p.x;
    const oz = o.rig.root.position.z - p.z;
    const od = Math.hypot(ox, oz);
    if (od > 1.25 || od < 1e-4) continue;
    const ahead = (ox * dirX + oz * dirZ) / od;
    if (ahead > 0.3 && (o.order ?? 0) < (actor.order ?? 9)) want *= THREE.MathUtils.clamp((od - 0.62) / 0.6, 0, 1);
  }
  // aceleração suave (sem trancos ao parar/andar)
  actor.cur += (want - actor.cur) * Math.min(1, dt * (want > actor.cur ? 3.5 : 6));
  if (actor.cur > 0.01 && (dirX || dirZ)) {
    p.x += dirX * actor.cur * dt;
    p.z += dirZ * actor.cur * dt;
    const yaw = Math.atan2(dirX, dirZ);
    r.root.rotation.y += Math.atan2(Math.sin(yaw - r.root.rotation.y), Math.cos(yaw - r.root.rotation.y)) * Math.min(1, dt * 5);
  }
  // ninguém dentro de ninguém
  for (const o of world.actors) {
    if (o === actor || !o.rig.root.visible || o.mode === 'hidden') continue;
    const ox = p.x - o.rig.root.position.x;
    const oz = p.z - o.rig.root.position.z;
    const od = Math.hypot(ox, oz);
    const min = o.mode === 'sit' ? 0.42 : 0.52;
    if (od < min && od > 1e-4) {
      p.x += (ox / od) * (min - od);
      p.z += (oz / od) * (min - od);
    }
  }
  for (const o of world.keepOff || []) {
    const ox = p.x - o.x;
    const oz = p.z - o.z;
    const od = Math.hypot(ox, oz);
    if (od < o.r && od > 1e-4) {
      p.x += (ox / od) * (o.r - od);
      p.z += (oz / od) * (o.r - od);
    }
  }
  // nem dentro de móveis/paredes
  const loc = { x: p.x - ORIGIN.x, z: p.z - ORIGIN.z };
  pushOut(loc, 0.22, world.blockers, world.chairs, actor.ignoreChair);
  p.x = loc.x + ORIGIN.x;
  p.z = loc.z + ORIGIN.z;
  // animação com o passo casado com o deslocamento
  if (actor.cur > 0.12) r.play('walk', { timeScale: THREE.MathUtils.clamp(actor.cur / r.gait('walk'), 0.5, 1.5), fade: 0.35 });
  else r.play(actor.idleClip || 'idle', { fade: 0.45 });
  if (!pts?.length && actor.cur < 0.05) {
    if (actor.face !== undefined) r.root.rotation.y += Math.atan2(Math.sin(actor.face - r.root.rotation.y), Math.cos(actor.face - r.root.rotation.y)) * Math.min(1, dt * 4);
    return true;
  }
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
  if (!rig.attach('RightHand', cam, new THREE.Vector3(0, -0.02, 0.06))) return;
  rig.root.userData.hasCam = true;
  rig.root.userData.camcorder = cam;
}

const _left = new THREE.Vector3();
const _chest = new THREE.Vector3();
const _hand = new THREE.Vector3();
const _goal = new THREE.Vector3();
const _tip = new THREE.Vector3();
const _want = new THREE.Quaternion();
const _mat = new THREE.Matrix4();
const _zero = new THREE.Vector3();

/** Ponta do dedo médio (o osso mais fundo da cadeia), ou null. */
export function fingerTip(rig, side) {
  const store = (rig.tips ||= {});
  if (store[side] !== undefined) return store[side];
  let b = rig.bone(`${side}HandMiddle1`) || rig.bone(`Bip01_${side[0]}_Finger2`);
  for (let n; b && (n = b.children.find((c) => c.isBone)); ) b = n;
  return (store[side] = b || null);
}

/**
 * Segurando a filmadora como gente: mão direita à frente do peito (`show` 1 = mostrando,
 * 0 = abaixada ao andar), lente para a frente, e a mão esquerda sem entrar nela nem no
 * próprio corpo. Depois de rig.update().
 */
export function holdCamcorder(rig, show = 1) {
  const cam = rig.root.userData.camcorder;
  const chest = rig.bone('Spine2') || rig.bone('Spine1');
  const right = rig.bone('RightHand');
  const left = rig.bone('LeftHand');
  if (!cam || !chest || !right) return;
  rig.root.updateWorldMatrix(true, true);
  const f = forwardOf(rig.root).clone();
  _left.set(f.z, 0, -f.x);
  chest.getWorldPosition(_chest);
  const mix = THREE.MathUtils.lerp;
  _goal.copy(_chest).addScaledVector(f, mix(0.24, 0.36, show)).addScaledVector(_left, mix(-0.24, -0.17, show));
  _goal.y += mix(-0.34, -0.12, show);
  reach(rig, 'Right', _goal, 1);
  const tip = fingerTip(rig, 'Right');
  _d.copy(f).setY(mix(-0.25, 0.3, show)).addScaledVector(_left, 0.12);
  aimBone(rig.keep(right), tip, _d);
  gripRight(rig, 0.55);
  // a filmadora encosta na palma, do lado de dentro, e aponta para a frente
  right.updateWorldMatrix(true, true);
  right.getWorldPosition(_hand).addScaledVector(f, 0.075).addScaledVector(_left, 0.07);
  _hand.y += 0.045;
  _mat.lookAt(_d.copy(f).setY(mix(-0.3, 0.06, show)), _zero, _pole.set(0, 1, 0)); // +Z = lente
  _want.setFromRotationMatrix(_mat);
  cam.quaternion.copy(right.getWorldQuaternion(_wq).invert().multiply(_want));
  cam.position.copy(right.worldToLocal(_goal.copy(_hand)));
  // mão esquerda: fica do lado dela e à frente da barriga
  if (!left) return;
  left.getWorldPosition(_goal);
  const end = fingerTip(rig, 'Left')?.getWorldPosition(_tip) || _goal;
  const side = (v) => (v.x - _chest.x) * _left.x + (v.z - _chest.z) * _left.z;
  const front = (v) => (v.x - _chest.x) * f.x + (v.z - _chest.z) * f.z;
  const over = Math.max(0, 0.05 - Math.min(side(_goal), side(end)));
  const raised = THREE.MathUtils.smoothstep(_goal.y, _chest.y - 0.45, _chest.y - 0.25); // braço solto ao lado do corpo: livre
  const into = Math.max(0, 0.3 - Math.min(front(_goal), front(end))) * raised;
  if (over > 0.004 || into > 0.004) reach(rig, 'Left', _goal.addScaledVector(_left, over).addScaledVector(f, into), 1);
}