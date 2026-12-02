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

const _a = new THREE.Vector3();
const _b = new THREE.Vector3();
const _d = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _wq = new THREE.Quaternion();
const _pq = new THREE.Quaternion();
const _fwd = new THREE.Vector3();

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

const forwardOf = (root) => _fwd.set(0, 0, 1).applyQuaternion(root.getWorldQuaternion(_wq));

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
  rig.root.position.y = h === null ? 0 : (seatY - h) * blend;
}

/** Sentado no chão, pernas esticadas para a frente (NPCs cansados). */
export function floorSitPose(rig) {
  const root = rig.root;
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

/**
 * Cabeça olhando para um ponto (mundo), suave e limitada (não torce o pescoço).
 * `target` null = volta a olhar para a frente. Chamar depois de rig.update().
 */
export function lookAt(rig, target, amount = 1, dt = 1 / 60) {
  const head = rig.bone('Head');
  if (!head) return;
  const st = (rig.root.userData.look ||= { yaw: 0, pitch: 0 });
  let yaw = 0;
  let pitch = 0;
  if (target) {
    head.updateWorldMatrix(true, false);
    head.getWorldPosition(_a);
    const fwd = forwardOf(rig.root);
    const want = _b.subVectors(target, _a).normalize();
    if (want.dot(fwd) > -0.3) {
      yaw = Math.atan2(want.x, want.z) - Math.atan2(fwd.x, fwd.z);
      yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw));
      yaw = THREE.MathUtils.clamp(yaw, -1.2, 1.2) * amount;
      pitch = THREE.MathUtils.clamp(Math.asin(THREE.MathUtils.clamp(want.y, -1, 1)), -0.6, 0.5) * amount;
    }
  }
  const k = Math.min(1, dt * 5);
  st.yaw += (yaw - st.yaw) * k;
  st.pitch += (pitch - st.pitch) * k;
  // pescoço leva um pouco, a cabeça o resto
  const neck = rig.bone('Neck');
  for (const [bone, share] of [[neck, 0.35], [head, neck ? 0.65 : 1]]) {
    if (!bone) continue;
    const fwd = forwardOf(rig.root);
    const right = _d.set(fwd.z, 0, -fwd.x).normalize();
    _q.setFromAxisAngle(_b.set(0, 1, 0), st.yaw * share);
    _q.multiply(new THREE.Quaternion().setFromAxisAngle(right, -st.pitch * share));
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
 * `world` = { actors, blockers, chairs }. Retorna true quando chegou ao fim.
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
  if (rig.attach('RightHand', cam, new THREE.Vector3(0, -0.02, 0.06))) rig.root.userData.hasCam = true;
}
