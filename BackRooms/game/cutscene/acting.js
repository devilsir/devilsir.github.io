// =============================================================================
// game/cutscene/acting.js — Atuação do elenco da introdução (o que faz a mesa
// parecer viva):
//   gazeOf(cs, a, dt)      para onde cada um olha: demora um pouco para virar para
//                          quem fala, às vezes não vira, olha a reação dos outros,
//                          volta para o prato; quem fala reveza o olhar
//   performHead(cs, a, …)  cabeça e pescoço, aceno de "entendi" e o rosto
//                          (boca acompanhando a voz, sorriso, piscadas)
//   eat(cs, a, dt)         leva uma garfada do prato à boca nos momentos quietos
//   holdFork(a)            põe o garfo na mão (depois de table-hands.js acertar o braço)
//   restClip(a, t)         postura de quem só escuta (muda de vez em quando)
//   tableSounds(cs, dt)    talheres e estalos de cadeira durante o jantar
// Cada ator guarda o seu estado em a.act; os números são sorteados por pessoa.
// =============================================================================
import * as THREE from 'three';
import { toWorld, SEATS, TABLE } from './house.js';
import { lookAt, reach, faceDir, aimBone, gripRight } from './cast.js';
import { faceOf, visemes } from '../face.js';
import { SHUT } from '../../engine/audio/mouth.js';

const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (l) => l[Math.floor(Math.random() * l.length)];
const _p = new THREE.Vector3();
const _m = new THREE.Vector3();
const _h = new THREE.Vector3();
const _f = new THREE.Vector3();

const act = (a) => (a.act ||= { tgt: 'plate', next: 0, line: null, wait: 0, rate: rnd(3.4, 5.6), nod: 0, nodT: rnd(1, 4), rest: 'sit', restT: rnd(3, 9), eatT: rnd(2, 8), bite: -1 });

/** Prato de alguém sentado (coordenadas do mundo). */
export function plateOf(id, out) {
  const s = SEATS[id];
  return id === 'nando' ? toWorld(0, 0.78, TABLE.z + TABLE.l / 2 - 0.25, out) : toWorld(Math.sign(s.x) * 0.3, 0.78, s.z, out);
}

/** Escolhe o alvo do olhar. Retorna o ponto no mundo (ou null = para a frente). */
export function gazeOf(cs, a, dt, out = _p) {
  const st = act(a);
  const id = a.char.id;
  const line = cs.speaker;
  st.next -= dt;
  if (line !== st.line) {
    // mudou quem fala: cada um percebe no seu tempo
    st.line = line;
    if (line) {
      st.wait = line.who === id ? 0 : rnd(0.12, 0.7);
      st.next = Math.min(st.next, st.wait);
    }
  }
  // algo chamou a atenção de todos (a lâmpada falhou)
  if (cs.attention && cs.t < cs.attention.until) {
    st.attn ??= rnd(0.1, 0.6);
    if ((st.attn -= dt) <= 0) return out.copy(cs.attention.pos);
  } else st.attn = undefined;
  if (st.next <= 0) {
    const r = Math.random();
    const pov = cs.t >= cs.T.povStart && cs.t < cs.T.fadeOut;
    const others = cs.actors.filter((o) => o !== a && (o.rig.root.visible || (pov && o.mode === 'hidden'))).map((o) => o.char.id);
    const down = a.mode === 'sit' || a.mode === 'hidden' ? 'plate' : id === 'nando' ? pick(others) : 'nando'; // em pé não há prato
    if (line?.who === id) {
      // falando: começa em quem escuta, passeia pelos outros
      st.tgt = st.spoke !== line || r < 0.55 ? line.to || pick(others) : r < 0.85 ? pick(others) : down;
      st.spoke = line;
      st.next = rnd(1.0, 2.3);
    } else if (line) {
      st.tgt = r < 0.76 ? line.who : r < 0.9 && line.to && line.to !== id ? line.to : down;
      st.next = rnd(1.5, 3.4);
      st.last = line.who;
    } else {
      st.tgt = r < 0.42 ? down : r < 0.78 || !st.last || st.last === id ? pick(others) : st.last;
      st.next = rnd(1.1, 3.0);
    }
  }
  if (st.tgt === 'plate' || st.bite >= 0) return plateOf(id, out); // comendo: olha a comida
  if (st.tgt === 'lamp') return toWorld(0, 2.5, -4.5, out);
  return cs._headOf(st.tgt, out);
}

/** Cabeça, aceno e rosto de um ator (depois de rig.update). */
export function performHead(cs, a, target, dt, amount = 0.85) {
  const st = act(a);
  const id = a.char.id;
  const line = cs.script.gestureLine(id, cs.t);
  const mouth = line ? mouthNow(cs, id) : SHUT;
  const level = mouth.amp;
  // aceno de quem escuta: "aham"
  st.nodT -= dt;
  if (st.nodT <= 0) {
    st.nodT = rnd(2.2, 6);
    if (cs.speaker && cs.speaker.who !== id && st.tgt === cs.speaker.who) st.nod = 0.55;
  }
  st.nod = Math.max(0, st.nod - dt);
  const nod = st.nod > 0 ? -Math.sin((1 - st.nod / 0.55) * Math.PI * 2) * 0.07 : 0;
  lookAt(a.rig, target, amount, dt, { rate: st.rate, extra: nod - level * 0.05 });
  const laugh = /Laugh|Cheer|Clap/.test(a.clip || '');
  const look = a.rig.root.userData.look;
  const ha = laugh ? 0.35 + 0.3 * Math.max(0, Math.sin(cs.t * 17 + st.rate * 9)) : 0; // rindo: "ha-ha"
  faceOf(a.rig)?.update(dt, {
    mouth: line || !laugh ? mouth : { amp: ha, open: ha, wide: 0.5, round: 0 },
    smile: laugh ? 1 : a.mood ?? (cs.t < cs.T.hall ? 0.3 : 0),
    fear: a.scared || 0,
    yaw: (look?.wantYaw ?? 0) - (look?.yaw ?? 0),
    pitch: (look?.wantPitch ?? 0) - (look?.pitch ?? 0),
  });
}

/** Postura de quem só escuta. */
export function restClip(a, dt) {
  const st = act(a);
  st.restT -= dt;
  if (st.restT <= 0) {
    st.restT = rnd(6, 14);
    st.rest = pick(['sit', 'sit', 'sitRelax', 'sitLook'].filter((c) => c === 'sit' || a.rig.has(c)));
  }
  return st.rest;
}

const BITE = 3.3; // s de uma garfada
let forkGeo = null;
let forkMat = null;

function fork() {
  forkGeo ||= new THREE.BoxGeometry(0.006, 0.004, 0.17).translate(0, 0, 0.06);
  forkMat ||= new THREE.MeshStandardMaterial({ color: 0xc8ccd0, metalness: 0.9, roughness: 0.3 });
  return new THREE.Mesh(forkGeo, forkMat);
}

/** Uma garfada de vez em quando, só de quem não está falando nem reagindo. */
export function eat(cs, a, dt, free) {
  const st = act(a);
  if (st.bite < 0) {
    st.eatT -= dt;
    if (st.eatT > 0 || !free || cs.t > cs.T.fadeOut) return false;
    st.bite = 0;
    st.eatT = rnd(5, 14);
  }
  st.bite += dt * (free ? 1 : 2.5); // interrompido: larga o garfo
  const k = st.bite / BITE;
  if (k >= 1) {
    st.bite = -1;
    if (st.fork) st.fork.visible = false;
    return false;
  }
  if (!st.fork) {
    st.fork = fork();
    cs.houseGroup.parent?.add(st.fork);
    (cs.props ||= []).push(st.fork);
  }
  const s = (x, p, q) => THREE.MathUtils.smoothstep(x, p, q);
  const w = s(k, 0, 0.16) * (1 - s(k, 0.84, 1)); // quanto o braço obedece
  const up = s(k, 0.3, 0.5) * (1 - s(k, 0.62, 0.8)); // 0 = prato, 1 = boca
  const hb = a.rig.bone('Head');
  const yaw = a.rig.root.rotation.y;
  faceDir(a.rig, hb, _f);
  const mouth = hb.getWorldPosition(_h).addScaledVector(_f, 0.11);
  mouth.y += 0.02;
  _m.copy(mouth).addScaledVector(_f, 0.17); // punho à frente e abaixo da boca
  _m.x -= Math.cos(yaw) * 0.07;
  _m.z += Math.sin(yaw) * 0.07;
  _m.y -= 0.1;
  plateOf(a.char.id, _p).y += 0.09;
  _p.x -= Math.cos(yaw) * 0.09; // um pouco para a direita da pessoa
  _p.z += Math.sin(yaw) * 0.09;
  _p.lerp(_m, up);
  reach(a.rig, 'Right', _p, w);
  // mão e garfo apontam para a boca (ou para o prato)
  const goal = plateOf(a.char.id, _p).lerp(mouth, up);
  const wrist = a.rig.bone('RightHand');
  const hand = wrist.getWorldPosition(_m);
  if (w > 0.5) aimBone(a.rig.keep(wrist), a.rig.bone('RightHandMiddle1') || a.rig.bone('Bip01_R_Finger2'), _f.subVectors(goal, hand));
  gripRight(a.rig, w);
  st.fork.visible = w > 0.6;
  (st.forkTo ||= new THREE.Vector3()).copy(goal);
  return true;
}

/** Garfo na mão, apontando para a comida ou para a boca. */
export function holdFork(a) {
  const st = act(a);
  if (st.bite < 0 || !st.fork?.visible) return;
  const hand = a.rig.bone('RightHand').getWorldPosition(_m);
  st.fork.position.copy(hand).lerp(st.forkTo, 0.35);
  st.fork.lookAt(st.forkTo);
}

/** Boca: o formato da voz gravada ou, sem voz, sílabas inventadas. */
export function mouthNow(cs, id) {
  return cs.voices.mouth(id) ?? visemes(cs.t, id.length * 3.1);
}

/** Talheres no prato e cadeira rangendo, enquanto se janta. */
export function tableSounds(cs, dt) {
  if (cs.t > cs.T.fadeOut) return;
  cs.clinkT = (cs.clinkT ?? 0.8) - dt;
  if (cs.clinkT > 0) return;
  cs.clinkT = Math.random() < 0.3 ? rnd(0.15, 0.35) : rnd(0.9, 3.2);
  const a = cs.game.audio;
  if (!a?.ready) return;
  const pos = plateOf(pick(['tiago', 'rafa', 'lia', 'duda', 'caio', 'bia']), new THREE.Vector3());
  if (Math.random() < 0.12) return a.playSample?.('wood_crack', { pos, gain: 0.05, rate: 0.7 });
  a.clink?.(pos);
}
