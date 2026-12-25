// =============================================================================
// game/face.js — Rosto dos personagens: boca com o formato do som, piscadas,
// sobrancelhas, expressão e olhos que se mexem antes da cabeça.
//   Rocketbox: ossos do rosto (Bip01_MJaw, lábios, pálpebras, bochechas…), que os
//   clipes de corpo não tocam. RPM e Michelle: morphs (game/face-morphs.js cria os
//   que faltam: boca da Michelle, pálpebras do RPM).
//   faceOf(rig)              → Face (uma por rig) ou null
//   face.update(dt, { mouth | talk, smile, fear, anger, sad, yaw, pitch, still })
//        mouth = { open, wide, round } 0..1 (engine/audio/mouth.js) ou talk = só abrir
//        still = true: não pisca nem mexe os olhos (Ladrão de Pele)
//   mouthOf(game, agente)    → boca de quem fala agora: a voz gravada; sem voz, sílabas
//   visemes(t, seed)         → boca inventada (fala sem gravação)
// =============================================================================
import * as THREE from 'three';
import { SHUT } from '../engine/audio/mouth.js';

const _q = new THREE.Quaternion();
const _v = new THREE.Vector3();
const X = new THREE.Vector3(1, 0, 0);
const Y = new THREE.Vector3(0, 1, 0);
const Z = new THREE.Vector3(0, 0, 1);
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const clamp = THREE.MathUtils.clamp;
const BONES = ['MJaw', 'MTongue', 'MUpperLip', 'LUpperlip', 'RUpperlip', 'MBottomLip', 'LMouthBottom', 'RMouthBottom', 'LMouthCorner', 'RMouthCorner', 'LCaninus', 'RCaninus', 'LMasseter', 'RMasseter', 'LCheek', 'RCheek', 'LEye', 'REye', 'LEyeBlinkTop', 'REyeBlinkTop', 'LEyeBlinkBottom', 'REyeBlinkBottom', 'LInnerEyebrow', 'RInnerEyebrow', 'LOuterEyebrow', 'ROuterEyebrow', 'MMiddleEyebrow'];
const MORPHS = ['mouthOpen', 'mouthSmile', 'mouthRound', 'browUp', 'browDown'];
const CLOSE = 0.07; // s fechando o olho
const OPEN = 0.15; // s abrindo

export class Face {
  constructor(rig) {
    this.rest = new Map();
    for (const n of BONES) {
      const b = rig.bone(`Bip01_${n}`);
      if (b) this.rest.set(n, { b, p: b.position.clone(), q: b.quaternion.clone() });
    }
    this.morphs = [];
    this.lids = [];
    rig.root.traverse((o) => {
      if (o.morphTargetDictionary && 'mouthOpen' in o.morphTargetDictionary) this.morphs.push(o);
      if (o.userData.eyelid) this.lids.push(o); // pálpebras modeladas (face-morphs.js)
    });
    // olhos soltos (RPM): giram com o olhar
    this.eyes = this.rest.has('LEye') ? [] : ['LeftEye', 'RightEye'].map((n) => rig.bone(n)).filter(Boolean).map((b) => ({ b, q: b.quaternion.clone() }));
    this.ok = this.rest.has('MJaw') || this.morphs.length > 0;
    this.seed = Math.random() * 100;
    this.blinkT = 1 + Math.random() * 4;
    this.blink = -1; // s desde que começou a piscar (-1 = olho aberto)
    this.dart = { x: 0, y: 0, t: 0 };
    this.v = { open: 0, wide: 0, round: 0, smile: 0, fear: 0, anger: 0, sad: 0, yaw: 0, pitch: 0, brow: 0, amp: 0, spoke: 0 };
  }

  /** Desloca um osso a partir do repouso (cm do modelo): para baixo, para a esquerda dele, para a frente. */
  _shift(n, down, left = 0, front = 0) {
    const r = this.rest.get(n);
    if (r) r.b.position.copy(r.p).add(_v.set(front, down, left).applyQuaternion(r.q));
  }

  _turn(n, axis, a, axis2, a2) {
    const r = this.rest.get(n);
    if (!r) return;
    r.b.quaternion.copy(r.q).multiply(_q.setFromAxisAngle(axis, a));
    if (axis2) r.b.quaternion.multiply(_q.setFromAxisAngle(axis2, a2));
  }

  update(dt, { mouth = null, talk = 0, smile = 0, fear = 0, anger = 0, sad = 0, yaw = 0, pitch = 0, still = false, blink } = {}) {
    const v = this.v;
    const m = mouth || { amp: talk, open: talk, wide: talk * 0.3, round: 0 };
    // boca: abre rápido, fecha um pouco mais devagar
    for (const k of ['open', 'wide', 'round']) v[k] = damp(v[k], m[k], m[k] > v[k] ? 30 : 19, dt);
    v.smile = damp(v.smile, smile * (1 - v.open * 0.35), 5, dt);
    v.fear = damp(v.fear, fear, 6, dt);
    v.anger = damp(v.anger, anger, 5, dt);
    v.sad = damp(v.sad, sad, 4, dt);
    // sobrancelha sobe nas sílabas fortes
    const amp = m.amp ?? m.open;
    v.brow = damp(v.brow, Math.max(0, amp - v.amp) * 1.6 + (amp > 0.75 ? 0.35 : 0), 9, dt);
    v.amp = damp(v.amp, amp, 5, dt);
    const was = v.spoke;
    v.spoke = amp > 0.05 ? 0.5 : Math.max(0, v.spoke - dt);

    // olho salta em pequenos passos e chega antes da cabeça
    const d = this.dart;
    d.t -= dt;
    if (d.t <= 0) {
      d.t = 0.3 + Math.random() * (v.fear > 0.4 ? 0.5 : 1.7);
      const w = 1 + v.fear * 1.6;
      d.x = (Math.random() - 0.5) * 0.16 * w;
      d.y = (Math.random() - 0.5) * 0.08 * w;
    }
    const wantYaw = clamp(yaw, -0.45, 0.45) + (still ? 0 : d.x);
    if (Math.abs(wantYaw - v.yaw) > 0.28 && this.blink < 0 && Math.random() < 0.25) this.blinkT = 0; // muda o olhar piscando
    v.yaw = damp(v.yaw, wantYaw, 24, dt);
    v.pitch = damp(v.pitch, clamp(pitch, -0.25, 0.25) + (still ? 0 : d.y), 24, dt);

    // piscadas: 1,8–5,5 s (falando, mais; com medo, menos); no fim da frase; às vezes duas seguidas
    if (was > 0 && v.spoke === 0 && Math.random() < 0.6) this.blinkT = 0;
    this.blinkT -= dt * (v.spoke > 0 ? 1.35 : 1);
    if (this.blinkT <= 0 && !still) {
      this.blink = 0;
      this.blinkT = Math.random() < 0.15 ? 0.3 : (1.8 + Math.random() * 3.7) * (1 + v.fear * 1.2);
    }
    let lid = 0;
    if (this.blink >= 0) {
      this.blink += dt;
      const t = this.blink;
      lid = t < CLOSE ? t / CLOSE : t < CLOSE + OPEN ? 1 - ((t - CLOSE) / OPEN) ** 0.7 : 0;
      if (t >= CLOSE + OPEN) this.blink = -1;
    }
    if (blink !== undefined) lid = blink;

    this._morphs(lid);
    if (this.rest.has('MJaw')) this._bones(lid);
    for (const e of this.eyes) e.b.quaternion.copy(e.q).multiply(_q.setFromAxisAngle(Y, v.yaw)).multiply(_q.setFromAxisAngle(X, -v.pitch));
  }

  _morphs(lid) {
    const v = this.v;
    const want = [Math.min(1, v.open * 0.85 + v.fear * 0.15), Math.min(1, v.smile * 0.8 + v.wide * 0.35), v.round, Math.min(1, v.brow + v.fear * 0.8 + v.sad * 0.3), v.anger];
    for (const m of this.morphs) {
      const dic = m.morphTargetDictionary;
      MORPHS.forEach((k, i) => k in dic && (m.morphTargetInfluences[dic[k]] = want[i]));
    }
    // pálpebra: gira por cima do olho (aberta, fica recolhida dentro da órbita)
    const half = clamp(v.smile * 0.14 + v.sad * 0.2 + v.anger * 0.15 - v.fear * 0.1, 0, 0.5);
    for (const o of this.lids) o.rotation.x = o.userData.eyelid * (1 - Math.max(lid, half));
  }

  _bones(lid) {
    const { open, wide, round, smile, fear, anger, sad, brow, yaw, pitch, spoke } = this.v;
    // no meio da fala, "m/p/b" apertam os lábios
    const press = spoke > 0 ? Math.max(0, 0.5 - open * 3) : 0;
    this._turn('MJaw', Z, open * (0.16 - round * 0.04) + smile * 0.02 + fear * 0.05);
    this._shift('MTongue', -wide * 0.22, 0, (1 - open) * 0.1);
    this._shift('MUpperLip', -open * 0.12 - wide * 0.07 + press * 0.12 - anger * 0.1, 0, round * 0.6);
    this._shift('MBottomLip', wide * 0.06 - press * 0.22 - round * 0.1, 0, round * 0.66 - press * 0.08);
    for (const s of ['L', 'R']) {
      const o = s === 'L' ? 1 : -1;
      this._shift(`${s}Upperlip`, -open * 0.1 - wide * 0.1 + press * 0.1 - anger * 0.16 - smile * 0.1, o * (wide * 0.12 - round * 0.28 + smile * 0.12), round * 0.36);
      this._shift(`${s}MouthBottom`, wide * 0.07 - press * 0.18, o * (wide * 0.12 - round * 0.28 + smile * 0.1), round * 0.36);
      this._shift(`${s}MouthCorner`, open * 0.22 - smile * 0.45 + fear * 0.16 + sad * 0.24 - wide * 0.06, o * (smile * 0.34 + wide * 0.4 - round * 0.85 - open * 0.1), round * 0.5 - wide * 0.14 - smile * 0.1);
      this._shift(`${s}Caninus`, -smile * 0.22 - anger * 0.18, o * smile * 0.12, smile * 0.08);
      this._shift(`${s}Cheek`, -smile * 0.28, 0, smile * 0.12);
      this._shift(`${s}Masseter`, open * 0.25, o * (anger * 0.18 - open * 0.08));
      this._turn(`${s}Eye`, Y, -yaw, Z, -pitch);
      // pálpebras: seguem o olhar, apertam ao sorrir e com raiva, arregalam de medo
      this._shift(`${s}EyeBlinkTop`, lid * 1.14 + (1 - lid) * (smile * 0.12 + anger * 0.16 + sad * 0.16 - fear * 0.2 - pitch * 0.5), 0, lid * 0.06);
      this._shift(`${s}EyeBlinkBottom`, -lid * 0.22 - smile * 0.16 - anger * 0.08 + fear * 0.05);
      this._shift(`${s}InnerEyebrow`, -fear * 0.42 - sad * 0.38 + anger * 0.42 - brow * 0.24, -o * anger * 0.18);
      this._shift(`${s}OuterEyebrow`, -smile * 0.08 + sad * 0.12 + anger * 0.05 - brow * 0.3 - fear * 0.12);
    }
    this._shift('MMiddleEyebrow', -fear * 0.3 + anger * 0.32 - sad * 0.2 - brow * 0.15);
  }
}

/** Rosto do rig (criado uma vez), ou null se o modelo não tem o que mexer. */
export function faceOf(rig) {
  if (!rig) return null;
  const u = rig.root.userData;
  if (u.face === undefined) {
    const f = new Face(rig);
    u.face = f.ok ? f : null;
  }
  return u.face;
}

/** Abertura de boca inventada: sílabas (~4,5/s) agrupadas em palavras, com pausas. */
export function syllables(t, seed = 0) {
  const word = Math.sin(t * 2.9 + seed) + Math.sin(t * 1.7 + seed * 2.3);
  if (word < -0.75) return 0;
  return Math.max(0, Math.sin(t * 28 + Math.sin(t * 5 + seed) * 2)) * (0.45 + 0.4 * Math.abs(Math.sin(t * 6.1 + seed)));
}

const _m = { ...SHUT };
/** Boca inventada com vogais diferentes a cada sílaba (fala sem voz gravada). */
export function visemes(t, seed = 0) {
  const o = syllables(t, seed);
  const h = Math.sin(Math.floor((t * 28) / (Math.PI * 2)) * 12.9 + seed) * 43758.5;
  const r = h - Math.floor(h);
  _m.amp = o;
  _m.open = o * (r < 0.45 ? 1 : 0.55);
  _m.wide = r > 0.7 ? o : 0.1 * o;
  _m.round = r >= 0.45 && r <= 0.7 ? o : 0;
  return _m;
}

/** Boca de `agent` neste instante: o formato da voz gravada, sílabas se não há gravação, ou fechada. */
export function mouthOf(game, agent) {
  const heard = game.voice?.mouth(agent);
  if (heard) return heard;
  const ui = game.ui;
  const inTalk = ui?.kind === 'dialogue' && ui.npc === agent && ui.talking;
  if (!inTalk && !(ui?.speaking?.name === agent.name && ui.subT > 0.35)) return SHUT;
  return visemes(performance.now() / 1000, agent.name.length * 7);
}
