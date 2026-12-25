// =============================================================================
// game/npc/body-layer.js — O que a captura de movimento não traz: o corpo reage.
//   bodyLayer(agent, rig, dt, { moving, fear })   depois de rig.update()
//       respira (mais rápido com medo ou cansado), inclina nas curvas e nas
//       arrancadas, encolhe os ombros de medo, dá um tranco ao levar um golpe
//   turning(agent)                 virando parado: dá passinhos em vez de deslizar
//   flinch(agent, from)            chame ao ferir alguém
//   twist(rig, osso, eixo, ângulo) gira um osso num eixo do mundo, por cima do clipe
// O agente precisa de: pos, yaw, t.
// =============================================================================
import * as THREE from 'three';

const _q = new THREE.Quaternion();
const _p = new THREE.Quaternion();
const _i = new THREE.Quaternion();
const _f = new THREE.Vector3();
const _r = new THREE.Vector3();
const _u = new THREE.Vector3(0, 1, 0);
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = THREE.MathUtils.clamp;

export function twist(rig, name, axis, angle) {
  const b = typeof name === 'string' ? rig.bone(name) : name;
  if (!b || Math.abs(angle) < 1e-4) return;
  rig.keep(b);
  b.parent.updateWorldMatrix(true, false);
  b.parent.getWorldQuaternion(_p);
  _q.setFromAxisAngle(axis, angle);
  // local' = pai⁻¹ · giro · pai · local
  b.quaternion.premultiply(_p).premultiply(_q).premultiply(_i.copy(_p).invert());
  b.updateWorldMatrix(false, true);
}

export function flinch(agent, from) {
  agent._flinch = 0.42;
  agent._flinchSide = from ? Math.sign(wrap(Math.atan2(from.x - agent.pos.x, from.z - agent.pos.z) - agent.yaw)) || 1 : Math.random() < 0.5 ? 1 : -1;
}

export const turning = (agent) => Math.abs(agent._yawRate || 0) > 0.9;

export function bodyLayer(agent, rig, dt, { moving = false, fear = 0, tired = 0 } = {}) {
  const s = (agent._body ||= { yaw: agent.yaw, x: agent.pos.x, z: agent.pos.z, v: 0, lean: 0, pitch: 0, ph: Math.random() * 6, fear: 0 });
  const h = Math.max(dt, 1e-4);
  const rate = clamp(wrap(agent.yaw - s.yaw) / h, -6, 6);
  s.yaw = agent.yaw;
  agent._yawRate = (agent._yawRate || 0) + (rate - (agent._yawRate || 0)) * Math.min(1, dt * 9);
  const v = Math.min(7, Math.hypot(agent.pos.x - s.x, agent.pos.z - s.z) / h);
  s.x = agent.pos.x;
  s.z = agent.pos.z;
  const acc = clamp((v - s.v) / 0.25, -8, 8);
  s.v += (v - s.v) * Math.min(1, dt * 4);
  s.lean += (clamp(-agent._yawRate * (0.018 + s.v * 0.012), -0.2, 0.2) - s.lean) * Math.min(1, dt * 6);
  s.pitch += (clamp(acc * 0.014 + Math.max(0, s.v - 2.6) * 0.03, -0.1, 0.16) - s.pitch) * Math.min(1, dt * 5);
  s.fear += (fear - s.fear) * Math.min(1, dt * 4);
  s.ph += dt * (1.5 + s.fear * 3.2 + tired * 2.4 + Math.min(2, s.v * 0.5));

  _f.set(Math.sin(agent.yaw), 0, Math.cos(agent.yaw));
  _r.set(_f.z, 0, -_f.x); // lado: girar em volta dele dobra para a frente
  const breath = Math.sin(s.ph) * (0.013 + s.fear * 0.02 + tired * 0.03);
  twist(rig, 'Spine', _f, s.lean * 0.5);
  twist(rig, 'Spine', _r, s.pitch * 0.6);
  twist(rig, 'Spine1', _f, s.lean * 0.5);
  twist(rig, 'Spine2', _r, -breath + s.fear * 0.1);
  const up = breath * 0.9 + s.fear * 0.13; // ombros sobem com o ar e com o medo
  twist(rig, 'LeftShoulder', _f, up);
  twist(rig, 'RightShoulder', _f, -up);
  if (agent._flinch > 0) {
    agent._flinch -= dt;
    const k = Math.sin(clamp(agent._flinch / 0.42, 0, 1) * Math.PI) * 0.4;
    twist(rig, 'Spine', _r, k * 0.7);
    twist(rig, 'Spine1', _u, -k * agent._flinchSide);
    twist(rig, 'Neck', _r, k * 0.5);
  }
}
