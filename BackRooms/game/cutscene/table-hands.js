// =============================================================================
// game/cutscene/table-hands.js — Ninguém enfia o braço na mesa.
// Os gestos foram gravados sem mesa na frente: as mãos descem até o colo e passam
// pelo tampo. Aqui, depois da animação, cada braço de quem está sentado (ou se
// levantando) é corrigido:
//   1. a mão que cairia no tampo sobe e pousa em cima da toalha, ao lado do prato,
//      sem passar do meio da mesa;
//   2. o cotovelo abre para o lado só o necessário para o antebraço não cortar a borda;
//   3. os dedos deitam em vez de furar a toalha.
// Perto da borda o limite é uma rampa, então a mão nunca "pula" de altura.
// =============================================================================
import * as THREE from 'three';
import { ORIGIN, TABLE } from './house.js';
import { reach, fingerTip } from './cast.js';
import { aimBone, forwardOf, jointAt } from '../pose.js';

const TOP = TABLE.h + 0.032; // tampo + toalha
const HX = TABLE.w / 2 + 0.12; // meia largura com a barra da toalha
const HZ = TABLE.l / 2 + 0.12;
const SLOPE = 2.6;
const { clamp, smoothstep } = THREE.MathUtils;

/** Quanto o ponto (mundo) está fora da mesa, em m (0 = em cima/embaixo dela). */
const outside = (p) => Math.hypot(Math.max(0, Math.abs(p.x - ORIGIN.x - TABLE.x) - HX), Math.max(0, Math.abs(p.z - ORIGIN.z - TABLE.z) - HZ));
/** Altura mínima de algo com raio `r` neste ponto. */
const minY = (p, r) => TOP + r - SLOPE * outside(p);

const _f = new THREE.Vector3();
const _left = new THREE.Vector3();
const _s = new THREE.Vector3();
const _e = new THREE.Vector3();
const _h = new THREE.Vector3();
const _t = new THREE.Vector3();
const _goal = new THREE.Vector3();
const _want = new THREE.Vector3();
const _p0 = new THREE.Vector3();
const _raise = new THREE.Vector3();
const _pole = new THREE.Vector3();
const _joint = new THREE.Vector3();
const _x = new THREE.Vector3();

/** O antebraço cotovelo→mão passa por cima da borda? */
function clears(elbow, hand) {
  for (let u = 0; u <= 1; u += 0.2) {
    _x.lerpVectors(elbow, hand, u);
    if (_x.y < minY(_x, 0.045 - 0.012 * u)) return false;
  }
  return true;
}

/** @param {boolean} eating a mão direita está levando comida (pode ir ao prato) */
export function handsOnTable(a, dt, eating = false) {
  const rig = a.rig;
  const root = rig.root;
  const state = (a.hands ||= { Left: { off: new THREE.Vector3(), turn: 0 }, Right: { off: new THREE.Vector3(), turn: 0 } });
  root.updateWorldMatrix(true, true);
  forwardOf(root, _f);
  _left.set(_f.z, 0, -_f.x);
  const k = Math.min(1, dt * 14);
  for (const side of ['Left', 'Right']) {
    const up = rig.bone(`${side}Arm`);
    const fore = rig.bone(`${side}ForeArm`);
    const hand = rig.bone(`${side}Hand`);
    if (!up || !fore || !hand) continue;
    const tip = fingerTip(rig, side);
    const st = state[side];
    const sg = side === 'Left' ? 1 : -1;
    up.getWorldPosition(_s);
    fore.getWorldPosition(_e);
    hand.getWorldPosition(_h);
    if (tip) tip.getWorldPosition(_t);
    else _t.copy(_h);
    const la = _s.distanceTo(_e);
    const lb = _e.distanceTo(_h);

    // ---- onde a mão pode ficar
    _want.set(0, 0, 0);
    const front = (p) => (p.x - root.position.x) * _f.x + (p.z - root.position.z) * _f.z;
    const lat = (p) => ((p.x - root.position.x) * _left.x + (p.z - root.position.z) * _left.z) * sg;
    if (!(eating && side === 'Right')) {
      const low = (1 - smoothstep(Math.min(_h.y, _t.y), TOP + 0.08, TOP + 0.26)) * (1 - smoothstep(Math.min(outside(_h), outside(_t)), 0, 0.12));
      const far = Math.max(0, front(_t) - 0.6, front(_h) - 0.5);
      const plate = Math.max(0, 0.18 - Math.min(lat(_h), lat(_t))) * smoothstep(front(_t), 0.2, 0.34);
      _want.addScaledVector(_f, -far * low).addScaledVector(_left, plate * low * sg);
    }
    _goal.copy(_h).add(_want);
    _x.copy(_t).add(_want);
    _want.y = Math.max(0, minY(_goal, 0.04) - _goal.y, minY(_x, 0.02) - _x.y - 0.03);
    st.off.lerp(_want, k);
    if (st.off.lengthSq() < 1e-6) st.off.set(0, 0, 0);
    _goal.copy(_h).add(st.off);

    // ---- cotovelo: o do gesto, aberto só o necessário
    _x.subVectors(_goal, _s).normalize();
    _p0.subVectors(_e, _s);
    _p0.addScaledVector(_x, -_p0.dot(_x));
    if (_p0.lengthSq() < 4e-4) _p0.set(0, -1, 0).addScaledVector(_left, sg * 0.6);
    _p0.normalize();
    _raise.copy(_left).multiplyScalar(sg).addScaledVector(_f, -0.35).setY(0.45).normalize();
    const poleAt = (t) => _pole.copy(_p0).multiplyScalar(1 - t).addScaledVector(_raise, t);
    let turn = 0;
    let lift = 0;
    for (;;) {
      let ok = -1;
      for (let t = 0; t <= 1.001; t += 0.125) {
        if (clears(jointAt(_s, la, lb, _goal, poleAt(t), _joint), _goal)) {
          ok = t;
          break;
        }
      }
      if (ok === 0) break;
      if (ok > 0) {
        let lo = ok - 0.125;
        for (let i = 0; i < 4; i++) {
          const m = (lo + ok) / 2;
          if (clears(jointAt(_s, la, lb, _goal, poleAt(m), _joint), _goal)) ok = m;
          else lo = m;
        }
        turn = ok;
        break;
      }
      turn = 1;
      if ((lift += 0.03) > 0.13) break; // braço curto: a mão sobe mais um pouco
      _goal.y += 0.03;
    }
    st.turn += (turn - st.turn) * k;
    if (st.turn < 0.004 && st.off.lengthSq() < 1e-6 && !lift) continue; // o gesto já está livre
    reach(rig, side, _goal, 1, poleAt(Math.max(st.turn, turn * 0.7)));

    // ---- dedos por cima da toalha
    if (!tip) continue;
    hand.getWorldPosition(_h);
    tip.getWorldPosition(_t);
    const need = minY(_t, 0.016) - _t.y;
    // braço levantado pela correção: a mão vem junto e ficaria espalmada para cima; deita
    const relax = clamp(st.off.y / 0.1, 0, 1);
    const len = _t.distanceTo(_h);
    const now = (_t.y - _h.y) / len;
    const flat = clamp((_t.y + need - _h.y) / len, -0.9, 0.5);
    const y = need > 0 ? flat : now + (Math.min(now, Math.max(flat, -0.1)) - now) * relax;
    if (Math.abs(y - now) < 0.01) continue;
    fore.getWorldPosition(_e);
    _x.subVectors(_t, _h).setY(0).addScaledVector(_joint.subVectors(_h, _e).setY(0).normalize(), len * 0.8 * relax);
    if (_x.lengthSq() < 1e-6) _x.copy(_f);
    _x.normalize().multiplyScalar(Math.sqrt(1 - y * y)).setY(y);
    aimBone(rig.keep(hand), tip, _x);
  }
}
