// =============================================================================
// game/cutscene/fall.js — Ato D da introdução, pela filmadora (primeira pessoa):
//   corredor (anda, vira para filmar os amigos, volta) → a luz pisca e o zumbido
//   cresce → tropeço na dobra do tapete → o tapete escurece e o CHÃO SE ABRE →
//   queda olhando para cima (o buraco encolhe, os amigos debruçados na borda) →
//   vira de bruços no vazio (riscos de luz e lampejos de paredes amarelas) →
//   impacto → acorda no carpete do Nível 0 (piscadas, luzes acendendo).
// Tempos em script.js (HALL); tudo suave (ruído por senos, sem tremida aleatória
// por quadro). updateHall(cs, dt, h) é chamada pelo IntroCutscene.
// =============================================================================
import * as THREE from 'three';
import { ORIGIN, RUG, toWorld } from './house.js';
import { HALL } from './script.js';
import { walkPath, reach } from './cast.js';
import { gazeOf, performHead } from './acting.js';
import { turnBone } from '../pose.js';

const ease = (x) => x * x * (3 - 2 * x);
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const seg = (h, a, b) => clamp01((h - a) / (b - a));
/** Ruído suave (soma de senos) — tremidas sem "pulos" de quadro a quadro. */
const wob = (t, s = 1) => Math.sin(t * 7.3 * s) * 0.5 + Math.sin(t * 13.1 * s + 1.7) * 0.3 + Math.sin(t * 23.7 * s + 0.4) * 0.2;

const HOLE = { w: 1.1, l: 1.6 };
/** Velocidade da câmera ao longo do corredor (m/s) por trecho — anda, para e vira, filma, segue. */
const PACE = [
  [0, 0.95],
  [HALL.turnBack, 0.5],
  [HALL.turnBack + 0.8, 0.03], // filmando: parado, e os amigos chegam e param também
  [HALL.turnFront, 0.4],
  [HALL.turnFront + 0.8, 0.72],
  [HALL.stop, 0.08], // "que zumbido é esse?": para e escuta
  [HALL.go, 0.45],
  [HALL.go + 0.5, 0.62],
];
const START_Z = 1.7; // a câmera sai da porta da sala (coordenada local)

/** Posição z (local) da câmera no corredor em h (integra PACE). */
function camZ(h) {
  let z = START_Z;
  for (let i = 0; i < PACE.length; i++) {
    const [a, v] = PACE[i];
    const b = PACE[i + 1]?.[0] ?? Infinity;
    if (h <= a) break;
    z -= v * (Math.min(h, b) - a);
  }
  return z;
}

/** Monta o buraco no chão: vazio visto de cima, borda de tábuas quebradas e o "teto" preto visto de baixo. */
export function buildHole(cs) {
  const g = new THREE.Group();
  const D = cs.disposables;
  const z = RUG.z;
  // vazio visto de cima (só a face de cima): aparece quando o tapete escurece
  const voidMat = new THREE.MeshBasicMaterial({ color: 0x000000, fog: false });
  const voidGeo = new THREE.PlaneGeometry(HOLE.w, HOLE.l).rotateX(-Math.PI / 2);
  const top = new THREE.Mesh(voidGeo, voidMat);
  top.position.set(0, 0.004, z);
  top.visible = false;
  g.add(top);
  // por baixo: plano preto enorme com o recorte do buraco (só se vê a casa pelo buraco)
  const shape = new THREE.Shape();
  shape.moveTo(-30, -30).lineTo(30, -30).lineTo(30, 30).lineTo(-30, 30).lineTo(-30, -30);
  const hole = new THREE.Path();
  hole.moveTo(-HOLE.w / 2, -HOLE.l / 2).lineTo(-HOLE.w / 2, HOLE.l / 2).lineTo(HOLE.w / 2, HOLE.l / 2).lineTo(HOLE.w / 2, -HOLE.l / 2).lineTo(-HOLE.w / 2, -HOLE.l / 2);
  shape.holes.push(hole);
  const underGeo = new THREE.ShapeGeometry(shape).rotateX(Math.PI / 2);
  const underMat = new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.DoubleSide, fog: false });
  const under = new THREE.Mesh(underGeo, underMat);
  under.position.set(0, -0.004, z);
  under.visible = false;
  g.add(under);
  // borda: espessura do piso (tábuas + contrapiso) e farpas quebradas
  const wood = new THREE.MeshStandardMaterial({ color: 0x6a4428, roughness: 0.85 });
  const raw = new THREE.MeshStandardMaterial({ color: 0x8a6a48, roughness: 0.95 });
  const conc = new THREE.MeshStandardMaterial({ color: 0x4a4640, roughness: 1 });
  const box = new THREE.BoxGeometry(1, 1, 1);
  D.push(voidMat, voidGeo, underGeo, underMat, wood, raw, conc, box);
  const rim = new THREE.Group();
  const part = (m, x, y, zz, sx, sy, sz, ry = 0, rx = 0, rz = 0) => {
    const o = new THREE.Mesh(box, m);
    o.position.set(x, y, z + zz);
    o.scale.set(sx, sy, sz);
    o.rotation.set(rx, ry, rz);
    rim.add(o);
  };
  const hw = HOLE.w / 2;
  const hl = HOLE.l / 2;
  for (const s of [-1, 1]) {
    part(wood, s * (hw + 0.02), -0.03, 0, 0.04, 0.06, HOLE.l + 0.08); // tábuas
    part(raw, s * (hw + 0.03), -0.12, 0, 0.05, 0.12, HOLE.l + 0.06); // vigas
    part(conc, s * (hw + 0.05), -0.25, 0, 0.08, 0.14, HOLE.l + 0.1);
    part(wood, 0, -0.03, s * (hl + 0.02), HOLE.w + 0.08, 0.06, 0.04);
    part(raw, 0, -0.12, s * (hl + 0.03), HOLE.w + 0.06, 0.12, 0.05);
    part(conc, 0, -0.25, s * (hl + 0.05), HOLE.w + 0.1, 0.14, 0.08);
  }
  // farpas penduradas
  for (let i = 0; i < 9; i++) {
    const side = i % 4;
    const u = ((i * 0.37) % 1) - 0.5;
    const x = side < 2 ? (side ? 1 : -1) * (hw - 0.02) : u * HOLE.w * 0.9;
    const zz = side < 2 ? u * HOLE.l * 0.9 : (side === 2 ? 1 : -1) * (hl - 0.02);
    part(i % 2 ? wood : raw, x, -0.08 - (i % 3) * 0.03, zz, 0.03, 0.2 + (i % 3) * 0.08, 0.06, i * 1.3, 0.35 * (i % 2 ? 1 : -1), 0.25);
  }
  rim.visible = false;
  g.add(rim);
  cs.houseGroup.add(g);
  return { group: g, top, under, rim };
}

/** Lampejos de paredes amarelas e lâmpadas passando durante a queda. */
export function buildFlashes(cs) {
  const g = new THREE.Group();
  const wall = new THREE.MeshBasicMaterial({ color: 0xb9a548, transparent: true, opacity: 0.0, depthWrite: false, fog: false, side: THREE.DoubleSide });
  const lamp = new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.9, 2.2), transparent: true, opacity: 0.0, depthWrite: false, fog: false, side: THREE.DoubleSide });
  const geo = new THREE.PlaneGeometry(1, 1);
  cs.disposables.push(wall, lamp, geo);
  const items = [];
  for (let i = 0; i < 14; i++) {
    const isLamp = i % 3 === 0;
    const m = new THREE.Mesh(geo, isLamp ? lamp : wall);
    const a = (i / 14) * Math.PI * 2;
    const r = isLamp ? 1.6 + (i % 2) : 2.4 + (i % 3) * 0.8;
    m.scale.set(isLamp ? 1.2 : 2.6, isLamp ? 0.35 : 4.5, 1);
    items.push({ m, a, r, y: i * 3.1 });
    g.add(m);
  }
  g.visible = false;
  g.frustumCulled = false;
  cs.game.scene.add(g);
  return { group: g, items, wall, lamp };
}

/** Lugar de cada amigo atrás de quem filma: [para o lado, para trás] em m. */
const SLOTS = [[0.5, 1.62], [-0.44, 1.85], [0.06, 2.65]];

/**
 * Amigos no corredor: cada um tem um lugar atrás da câmera e anda até ele. Só volta a
 * andar quando ela se afasta de verdade (senão fica trocando de "andar" para "parado"
 * a cada quadro) e ninguém entra no espaço de quem está filmando.
 */
function followCamera(cs, dt, camPos) {
  cs.world.keepOff = [{ x: camPos.x, z: camPos.z, r: 1.2 }];
  cs.hallFriends.forEach((a, i) => {
    const p = a.rig.root.position;
    const tz = camPos.z + SLOTS[i][1];
    const door = THREE.MathUtils.smoothstep(p.z - ORIGIN.z, 1.1, 1.8); // no vão da porta: um por vez, no meio
    const tx = ORIGIN.x + SLOTS[i][0] * (1 - 0.6 * door);
    const dist = Math.hypot(tx - p.x, tz - p.z);
    a.going = a.going ? dist > 0.1 : dist > 0.4;
    if (tz > p.z + 0.02 && dist < 0.7) a.going = false; // passou do lugar: não dá meia-volta por isso
    a.path = a.going ? [new THREE.Vector3(tx, 0, tz)] : [];
    a.speed = THREE.MathUtils.clamp(0.3 + dist * 1.5, 0.6, 1.35);
    a.face = Math.atan2(camPos.x - p.x, camPos.z - p.z);
    a.idleClip = a.waving ? 'wave' : 'idle'; // só parada: andar e acenar são dois clipes do corpo inteiro
    walkPath(a, dt, cs.world);
    a.rig.update(dt);
    performHead(cs, a, gazeOf(cs, a, dt), dt, 0.8);
  });
}

/** Coloca os amigos ajoelhados na borda do buraco, olhando para baixo. */
function friendsAtHole(cs) {
  const spots = [
    [0, RUG.z + HOLE.l / 2 + 0.26, Math.PI],
    [HOLE.w / 2 + 0.24, RUG.z - 0.25, -Math.PI / 2],
    [-HOLE.w / 2 - 0.24, RUG.z + 0.3, Math.PI / 2],
  ];
  cs.hallFriends.forEach((a, i) => {
    const [x, z, yaw] = spots[i];
    toWorld(x, 0, z, a.rig.root.position);
    a.rig.root.rotation.y = yaw;
    a.mode = 'peer';
    a.rig.play('crouch', { fade: 0 });
    a.rig.low = a.rig.lowWant; // o corte já pega todos agachados
  });
}

/** O tapete some e fica o buraco. */
function openFloor(cs) {
  if (cs.flags.opened) return;
  cs.flags.opened = true;
  cs.house.rug.visible = false;
  cs.hole.top.visible = true;
}

export function updateHall(cs, dt, h) {
  const g = cs.game;
  const cam = g.camera;
  const u = g.postfx.uniforms;
  const F = cs.flags;
  if (!F.hall) {
    F.hall = true;
    g.postfx.setVHS(true);
    document.getElementById('vhs-overlay')?.classList.add('show');
    document.body.classList.remove('cam-off');
    document.body.classList.add('recording'); // o teste de luz está sendo gravado
    g.audio.playSample?.('camcorder', { gain: 0.5 });
    // só os 3 amigos que vieram ficam visíveis, já no corredor atrás da câmera
    for (const a of cs.actors) a.rig.root.visible = false;
    cs.hallFriends = ['bia', 'caio', 'duda'].map((id) => cs.actor(id)).filter(Boolean);
    const start = [[0.22, 3.3], [-0.2, 3.62], [0.92, 3.75]];
    cs.hallFriends.forEach((a, i) => {
      a.rig.root.visible = true;
      a.mode = 'walk';
      a.cur = 0;
      a.ignoreChair = null;
      toWorld(start[i][0], 0, start[i][1], a.rig.root.position);
      a.rig.root.rotation.y = Math.PI;
      a.order = i + 1;
      a.rig.root.position.y = 0;
    });
    cs.hole = buildHole(cs);
    cs.flashes = buildFlashes(cs);
    cs.rugMat = cs.house.rug?.material;
    cs.rugColor = cs.rugMat?.color.clone();
    cs.stepDist = 0;
  }
  const yaw0 = 0; // olhando para −z (fundo do corredor)
  if (h < HALL.trip) {
    // ---- corredor ----
    u.uFade.value = Math.max(0, 1 - h * 1.6);
    const z = camZ(h);
    const back = ease(seg(h, HALL.turnBack, HALL.turnBack + 1.1)) * (1 - ease(seg(h, HALL.turnFront, HALL.turnFront + 1.1)));
    const walked = START_Z - z;
    const phase = (walked / 0.62) * Math.PI;
    const bob = Math.abs(Math.sin(phase));
    cam.position.set(ORIGIN.x + Math.sin(phase) * 0.018 + 0.05 * back, 1.56 + (bob - 0.5) * 0.045 + wob(h, 0.25) * 0.006, ORIGIN.z + z);
    // vira 180° (por cima do ombro direito) para filmar os amigos e volta
    const yaw = yaw0 + back * Math.PI * (h < HALL.turnFront ? 1 : 1) + wob(h, 0.18) * 0.02;
    // ergue a câmera para a lâmpada que pisca e volta
    const up = ease(seg(h, HALL.lookUp, HALL.lookUp + 0.7)) * (1 - ease(seg(h, HALL.go - 0.4, HALL.go + 0.5)));
    const pitch = -0.07 + wob(h + 3, 0.2) * 0.015 - back * 0.04 + up * 0.36;
    cam.quaternion.setFromEuler(new THREE.Euler(pitch, yaw, Math.sin(phase) * 0.008 + wob(h, 0.3) * 0.006, 'YXZ'));
    // passos casados com a distância andada
    if (walked - cs.stepDist > 0.62) {
      cs.stepDist = walked;
      g.audio.footstep('wood', false, 0.85);
    }
    followCamera(cs, dt, cam.position);
    // Bia acena para a câmera ("Oi, mãe!")
    const bia = cs.hallFriends[0];
    if (bia) bia.waving = h > HALL.turnBack + 0.9 && h < HALL.turnFront - 0.4;
    // luz piscando e zumbido crescendo: ninguém mais acha graça
    const fl = seg(h, HALL.flicker, HALL.trip);
    for (const a of cs.hallFriends) {
      a.mood = 0.3 * (1 - Math.min(1, fl * 3));
      a.scared = fl * 0.6;
    }
    if (h > HALL.lookUp && !cs.attention2) cs.attention = cs.attention2 = { pos: toWorld(0, 2.5, -4.5, new THREE.Vector3()), until: cs.t + 1.9 };
    if (fl > 0) {
      const tick = Math.floor(h * 14);
      const r = Math.abs(Math.sin(tick * 12.9898) * 43758.5453) % 1;
      const on = r > fl * 0.55 ? 1 : 0.08 + r * 0.3;
      for (const l of cs.house.hallLights) l.intensity = l.userData.base * on * (1 - fl * 0.15);
      cs.house.hallLamp?.color.setRGB(1.7 * on, 1.45 * on, 1.05 * on);
      g.audio.setHum(0.15 + fl * 0.75);
      u.uGlitch.value = fl > 0.6 && r < 0.12 ? 0.25 : 0;
    }
  } else if (h < HALL.open) {
    // ---- tropeço: o pé enrosca, o corpo vai para a frente e para baixo ----
    if (!F.trip) {
      F.trip = true;
      g.audio.footstep('wood', true, 1);
      g.audio.glitchHit();
      cs.tripFrom = cam.position.clone();
      // a luz volta firme (o buraco precisa ser visto iluminado de baixo)
      for (const l of cs.house.hallLights) l.intensity = l.userData.base * 1.15;
      cs.house.hallLamp?.color.setRGB(1.7, 1.45, 1.05);
      for (const a of cs.hallFriends) Object.assign(a, { path: [], idleClip: 'idle' });
      cs.voices?.stop(0.05); // "…do Tia—": a fala é cortada pelo tropeço
    }
    const k = seg(h, HALL.trip, HALL.open);
    const fall = ease(Math.min(1, k * 1.5));
    const lunge = ease(Math.min(1, k * 1.2));
    cam.position.set(cs.tripFrom.x + wob(h, 0.9) * 0.02 * (1 - k), cs.tripFrom.y - fall * 1.15, cs.tripFrom.z - lunge * 0.55);
    // tomba para a frente olhando o tapete, com um giro de lado (a câmera escapa da mão)
    cam.quaternion.setFromEuler(new THREE.Euler(-0.07 - ease(k) * 1.25 + wob(h, 1.1) * 0.05 * (1 - k), wob(h + 5, 0.6) * 0.06 + 0.18 * fall, fall * 0.55 + wob(h, 0.8) * 0.04, 'YXZ'));
    cam.fov = cs.baseFov + fall * 16;
    cam.updateProjectionMatrix();
    u.uGlitch.value = 0.15 + k * 0.6;
    // o tapete escurece até virar um buraco sem fundo
    const dark = seg(h, HALL.trip + 0.5, HALL.open - 0.12);
    if (cs.rugMat) cs.rugMat.color.copy(cs.rugColor).multiplyScalar(1 - dark);
    if (dark > 0.98) openFloor(cs);
    for (const a of cs.hallFriends) {
      walkPath(a, dt, cs.world);
      a.rig.update(dt);
      a.scared = 1;
      performHead(cs, a, cam.position, dt, 0.9);
    }
  } else if (h < HALL.tumble) {
    // ---- o chão se abre: queda olhando para cima, o buraco encolhendo ----
    if (!F.drop) {
      F.drop = true;
      openFloor(cs); // num PC lento o trecho de cima pode terminar antes: sem isto o tapete tapava o buraco
      cs.hole.top.visible = false;
      cs.hole.under.visible = true;
      cs.hole.rim.visible = true;
      friendsAtHole(cs);
      g.audio.noclipWhoosh();
      g.scene.fog.color.set(0x000000);
      g.scene.background.set(0x000000);
      cs.fallY = 0.1;
      cs.fallV = 0.25;
    }
    const k = seg(h, HALL.open, HALL.tumble);
    cs.fallV += dt * (0.9 + k * k * 12); // começa devagar (dá para ver os amigos), depois despenca
    cs.fallY -= cs.fallV * dt;
    const sp = toWorld(0, cs.fallY, RUG.z + 0.12);
    cam.position.set(sp.x + wob(h, 0.4) * 0.05, sp.y, sp.z + wob(h + 2, 0.4) * 0.05);
    // olhando para cima, girando devagar; a borda e os amigos lá em cima
    cam.quaternion.setFromEuler(new THREE.Euler(1.42 - k * 0.12, h * 0.35, Math.sin(h * 1.3) * 0.12, 'YXZ'));
    cam.fov = cs.baseFov + 6 + k * 18;
    cam.updateProjectionMatrix();
    g.scene.fog.density = 0.02 + k * k * k * 0.2; // os amigos somem só no fim
    u.uGlitch.value = 0.12 + k * 0.35;
    const grab = new THREE.Vector3();
    const side = new THREE.Vector3();
    for (const a of cs.hallFriends) {
      a.rig.update(dt);
      // o Caio se debruça com o braço esticado para dentro do buraco (a Bia tenta logo depois)
      const w = a.char.id === 'caio' ? ease(seg(h, HALL.open + 0.1, HALL.open + 0.6)) : a.char.id === 'bia' ? ease(seg(h, HALL.open + 0.6, HALL.open + 1.3)) * 0.8 : 0;
      const yaw = a.rig.root.rotation.y;
      side.set(-Math.cos(yaw), 0, Math.sin(yaw));
      if (w > 0) turnBone(a.rig.keep(a.rig.bone('Spine')), side, -0.6 * w);
      performHead(cs, a, cam.position, dt, 1);
      // mira ao lado da lente: direto nela, o braço some atrás da própria mão
      if (w > 0) reach(a.rig, a.char.id === 'caio' ? 'Right' : 'Left', grab.copy(cam.position).addScaledVector(side, 0.35).setY(cam.position.y + 0.25 + Math.sin(h * 7) * 0.05), w);
    }
    g.audio.setHum(Math.max(0, 0.9 - k));
  } else if (h < HALL.impact) {
    // ---- vazio: vira de bruços, riscos de luz e lampejos de paredes amarelas ----
    if (!F.tumble) {
      F.tumble = true;
      cs.houseGroup.visible = false;
      cs.streaks.visible = true;
      cs.flashes.group.visible = true;
      for (const a of cs.hallFriends) a.rig.root.visible = false;
      cs.tumbleFrom = cam.quaternion.clone();
    }
    const k = seg(h, HALL.tumble, HALL.impact);
    cs.fallV += dt * 14;
    cs.fallY -= cs.fallV * dt;
    cam.position.set(ORIGIN.x + wob(h, 0.5) * 0.08, cs.fallY, ORIGIN.z + RUG.z + wob(h + 1, 0.5) * 0.08);
    const flip = ease(seg(h, HALL.tumble, HALL.tumble + 1.4));
    const want = new THREE.Quaternion().setFromEuler(new THREE.Euler(-1.25 + Math.sin(h * 2.1) * 0.12, h * 0.9, Math.sin(h * 1.7) * 0.25, 'YXZ'));
    cam.quaternion.copy(cs.tumbleFrom).slerp(want, flip);
    cam.fov = cs.baseFov + 24 - k * 10;
    cam.updateProjectionMatrix();
    u.uGlitch.value = Math.max(0.1, 0.55 - k * 0.4) + (Math.sin(h * 9) > 0.93 ? 0.4 : 0);
    cs.updateStreaks();
    // paredes/lâmpadas passando (cada vez mais), clarão amarelo no fim
    const fx = cs.flashes;
    const show = seg(h, HALL.tumble + 1.2, HALL.impact - 0.4);
    fx.wall.opacity = 0.55 * show * (0.6 + 0.4 * Math.sin(h * 17));
    fx.lamp.opacity = 0.9 * show;
    for (const it of fx.items) {
      it.y += cs.fallV * dt * 1.15;
      if (it.y > 10) it.y -= 44;
      const a = it.a + h * 0.3;
      it.m.position.set(cam.position.x + Math.cos(a) * it.r, cam.position.y + it.y - 10, cam.position.z + Math.sin(a) * it.r);
      it.m.lookAt(cam.position.x, it.m.position.y, cam.position.z);
    }
    u.uFade.value = seg(h, HALL.impact - 0.35, HALL.impact) * 0.6;
  } else if (h < HALL.wake) {
    cs.wake(dt, seg(h, HALL.impact, HALL.wake), h);
  } else cs.finish();
}
