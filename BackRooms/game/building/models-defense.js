// =============================================================================
// game/building/models-defense.js — modelos 3D detalhados das defesas:
//   turret  metralhadora automática: tripé com sapatas, coluna, anel giratório,
//           garfo, corpo com aletas, 3 canos que giram (estilo minigun), escudo,
//           caixa de munição com fita, câmera/sensor com lente e laser de mira.
//   flamer  lança-chamas: base com faixas de perigo, 2 tanques com alças,
//           válvulas e etiqueta, manômetro, mangueira, cabeça com bico cônico,
//           anéis de dissipação, ignitor com chama-piloto e bico que esquenta.
// Chamado por BuildPieces._model() (pieces.js). ctx = { group, box, cyl, M, H }
// Retorna as partes animadas usadas em defenses.js.
// =============================================================================
import * as THREE from 'three';

let D = null;

function stripeTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 32;
  const g = c.getContext('2d');
  g.fillStyle = '#e8b21c';
  g.fillRect(0, 0, 128, 32);
  g.fillStyle = '#151515';
  for (let x = -32; x < 160; x += 32) {
    g.beginPath();
    g.moveTo(x, 32);
    g.lineTo(x + 16, 32);
    g.lineTo(x + 32, 0);
    g.lineTo(x + 16, 0);
    g.fill();
  }
  // desgaste
  for (let i = 0; i < 160; i++) {
    g.fillStyle = `rgba(60,50,30,${Math.random() * 0.35})`;
    g.fillRect(Math.random() * 128, Math.random() * 32, 1 + Math.random() * 3, 1 + Math.random() * 2);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

function labelTexture(text, sub) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = '#efe6cf';
  g.fillRect(0, 0, 128, 64);
  g.fillStyle = '#c2271b';
  g.beginPath();
  g.moveTo(18, 8);
  g.lineTo(34, 40);
  g.lineTo(2, 40);
  g.fill();
  g.fillStyle = '#fff';
  g.font = 'bold 22px sans-serif';
  g.fillText('!', 14, 37);
  g.fillStyle = '#1a1a1a';
  g.font = 'bold 16px sans-serif';
  g.fillText(text, 40, 26);
  g.font = '10px sans-serif';
  g.fillText(sub, 40, 42);
  g.fillRect(4, 50, 120, 3);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function gaugeTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = '#f2efe4';
  g.beginPath();
  g.arc(32, 32, 31, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#222';
  g.lineWidth = 2;
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * 0.75 + (i / 10) * Math.PI * 1.5;
    g.beginPath();
    g.moveTo(32 + Math.cos(a) * 22, 32 + Math.sin(a) * 22);
    g.lineTo(32 + Math.cos(a) * 28, 32 + Math.sin(a) * 28);
    g.stroke();
  }
  g.strokeStyle = '#c2271b';
  g.lineWidth = 4;
  g.beginPath();
  g.arc(32, 32, 25, Math.PI * 1.9, Math.PI * 2.25);
  g.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Materiais próprios (compartilhados, nunca descartados). */
export function defenseMats() {
  if (D) return D;
  const std = (o) => {
    const m = new THREE.MeshStandardMaterial({ roughness: 0.6, metalness: 0, ...o });
    m.userData.keep = true;
    return m;
  };
  const stripes = stripeTexture();
  D = {
    gunmetal: std({ color: 0x3a3e42, roughness: 0.38, metalness: 0.8 }),
    steel: std({ color: 0x8c9196, roughness: 0.32, metalness: 0.85 }),
    olive: std({ color: 0x4a5232, roughness: 0.75, metalness: 0.15 }),
    black: std({ color: 0x141516, roughness: 0.5, metalness: 0.4 }),
    rubber: std({ color: 0x0d0d0d, roughness: 0.95 }),
    brass: std({ color: 0xb08a3c, roughness: 0.3, metalness: 0.9 }),
    copper: std({ color: 0xa86238, roughness: 0.35, metalness: 0.9 }),
    tank: std({ color: 0x9a1d14, roughness: 0.42, metalness: 0.35 }),
    hazard: std({ map: stripes, roughness: 0.7 }),
    label: std({ map: labelTexture('INFLAMÁVEL', 'NÃO APONTAR P/ PESSOAS'), roughness: 0.85 }),
    gauge: std({ map: gaugeTexture(), roughness: 0.3 }),
    lensGlass: std({ color: 0x0a0a0a, roughness: 0.05, metalness: 0.9 }),
    needle: new THREE.MeshBasicMaterial({ color: 0x111111 }),
    laser: new THREE.LineBasicMaterial({ color: new THREE.Color(4, 0.2, 0.15), transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }),
  };
  return D;
}

const _a = new THREE.Vector3();
const _b = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);

/** Cilindro de a até b (raio r). */
function rod(parent, mat, a, b, r, seg = 8) {
  _a.copy(b).sub(a);
  const len = _a.length();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), mat);
  m.position.copy(a).addScaledVector(_a, 0.5);
  m.quaternion.setFromUnitVectors(_up, _a.normalize());
  parent.add(m);
  return m;
}

/** Tubo flexível (mangueira / cabo) por pontos. */
function hose(parent, mat, pts, r) {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 20, r, 6, false), mat);
  parent.add(m);
  return m;
}

function torus(parent, mat, r, t, x, y, z, rx = Math.PI / 2) {
  const m = new THREE.Mesh(new THREE.TorusGeometry(r, t, 6, 20), mat);
  m.position.set(x, y, z);
  m.rotation.x = rx;
  parent.add(m);
  return m;
}

// -----------------------------------------------------------------------------
// Metralhadora
// -----------------------------------------------------------------------------
export function turretModel({ group, box, cyl, M }) {
  const X = defenseMats();
  // base: chapa octogonal com parafusos
  cyl(0.3, 0.04, X.gunmetal, 0, 0.02, 0, group, 8);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    cyl(0.018, 0.02, X.steel, Math.cos(a) * 0.25, 0.05, Math.sin(a) * 0.25, group, 6);
  }
  // tripé com sapatas de borracha
  const hub = new THREE.Vector3(0, 0.6, 0);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.3;
    const foot = new THREE.Vector3(Math.cos(a) * 0.5, 0.04, Math.sin(a) * 0.5);
    rod(group, X.gunmetal, hub, foot, 0.022);
    // braço de travamento até a coluna
    rod(group, X.steel, new THREE.Vector3(Math.cos(a) * 0.27, 0.32, Math.sin(a) * 0.27), new THREE.Vector3(0, 0.22, 0), 0.01, 6);
    cyl(0.045, 0.04, X.rubber, foot.x, 0.02, foot.z, group, 10);
  }
  // coluna, amortecedor e anel giratório
  cyl(0.055, 0.72, X.steel, 0, 0.42, 0, group, 12);
  cyl(0.075, 0.16, X.black, 0, 0.32, 0, group, 12);
  cyl(0.15, 0.05, X.gunmetal, 0, 0.8, 0, group, 20);
  torus(group, X.steel, 0.15, 0.012, 0, 0.825, 0);
  // cabo da coluna até a caixa de controle
  box(0.14, 0.1, 0.08, X.olive, 0, 0.5, -0.09);
  cyl(0.012, 0.03, M.lampGreen, 0.04, 0.53, -0.135, group, 6).rotation.x = Math.PI / 2;
  hose(group, X.rubber, [[0, 0.46, -0.13], [0.05, 0.3, -0.25], [0.18, 0.06, -0.3], [0.32, 0.02, -0.22]], 0.012);

  // ---- cabeça (gira em Y)
  const head = new THREE.Group();
  head.position.y = 0.86;
  group.add(head);
  cyl(0.13, 0.05, X.gunmetal, 0, 0.0, 0, head, 16);
  // garfo
  for (const s of [-1, 1]) {
    box(0.035, 0.26, 0.2, X.gunmetal, s * 0.165, 0.14, 0, head);
    cyl(0.04, 0.05, X.steel, s * 0.19, 0.2, 0, head, 10).rotation.z = Math.PI / 2;
  }
  // ---- arma (inclina em X)
  const gun = new THREE.Group();
  gun.position.y = 0.2;
  head.add(gun);
  box(0.24, 0.17, 0.46, X.gunmetal, 0, 0, -0.02, gun); // receptor
  box(0.2, 0.04, 0.4, X.black, 0, 0.1, -0.03, gun); // tampa
  box(0.05, 0.035, 0.26, X.black, 0, 0.135, -0.04, gun); // trilho
  for (let k = 0; k < 5; k++) box(0.26, 0.11, 0.012, X.steel, 0, -0.005, -0.2 - k * 0.025, gun); // aletas
  box(0.18, 0.1, 0.06, X.olive, 0, -0.02, -0.27, gun); // tampa traseira
  // punhos traseiros
  for (const s of [-1, 1]) rod(gun, X.rubber, new THREE.Vector3(s * 0.06, -0.02, -0.3), new THREE.Vector3(s * 0.07, -0.05, -0.38), 0.016);
  // caixa de munição + fita
  box(0.14, 0.17, 0.24, X.olive, -0.25, -0.06, -0.02, gun);
  box(0.145, 0.025, 0.245, X.black, -0.25, 0.03, -0.02, gun);
  box(0.03, 0.04, 0.05, X.steel, -0.32, -0.02, -0.02, gun);
  for (let k = 0; k < 6; k++) {
    const t = k / 5;
    const bx = -0.2 + t * 0.09;
    const by = 0.04 + Math.sin(t * Math.PI) * 0.05;
    const b = box(0.022, 0.012, 0.06, X.brass, bx, by, 0.02, gun);
    b.rotation.z = -0.6 + t * 1.2;
  }
  // canos giratórios (3) com braçadeiras
  const barrels = new THREE.Group();
  barrels.position.set(0, 0.0, 0.21);
  gun.add(barrels);
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * Math.PI * 2;
    const m = cyl(0.016, 0.62, X.black, Math.cos(a) * 0.034, Math.sin(a) * 0.034, 0.31, barrels, 8);
    m.rotation.x = Math.PI / 2;
  }
  for (const z of [0.05, 0.3, 0.56]) {
    const c = cyl(0.058, 0.025, X.steel, 0, 0, z, barrels, 12);
    c.rotation.x = Math.PI / 2;
  }
  const hub2 = cyl(0.02, 0.64, X.steel, 0, 0, 0.32, barrels, 6);
  hub2.rotation.x = Math.PI / 2;
  // capa perfurada (não gira)
  const shroud = cyl(0.068, 0.16, X.gunmetal, 0, 0, 0.28, gun, 12);
  shroud.rotation.x = Math.PI / 2;
  // escudo de proteção (duas placas + topo, vão para os canos)
  for (const s of [-1, 1]) {
    const p = box(0.15, 0.32, 0.018, X.gunmetal, s * 0.135, 0.02, 0.17, gun);
    p.rotation.y = -s * 0.25;
  }
  box(0.42, 0.09, 0.018, X.gunmetal, 0, 0.16, 0.19, gun).rotation.x = -0.35;
  box(0.4, 0.03, 0.02, X.hazard, 0, 0.19, 0.205, gun).rotation.x = -0.35;
  // sensor / câmera com lente (a lente acende verde/vermelho)
  box(0.09, 0.065, 0.11, X.black, 0.06, 0.16, 0.05, gun);
  const lensRing = cyl(0.027, 0.02, X.steel, 0.06, 0.16, 0.112, gun, 12);
  lensRing.rotation.x = Math.PI / 2;
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), M.lampGreen);
  lamp.position.set(0.06, 0.16, 0.12);
  gun.add(lamp);
  // antena
  rod(gun, X.black, new THREE.Vector3(-0.08, 0.12, -0.2), new THREE.Vector3(-0.1, 0.42, -0.24), 0.005, 4);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 4), M.lampRed);
  tip.position.set(-0.1, 0.43, -0.24);
  gun.add(tip);

  // clarão e traçante (no espaço do grupo)
  const flash = new THREE.Sprite(M.flash);
  flash.scale.setScalar(0.55);
  flash.position.set(0, 0, 0.9);
  flash.visible = false;
  gun.add(flash);
  const flashLight = new THREE.PointLight(0xffc070, 0, 5, 2);
  flashLight.position.set(0, 0, 0.9);
  gun.add(flashLight);
  const tracerGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0, 0, 1)]);
  const tracer = new THREE.Line(tracerGeo, M.tracer);
  tracer.visible = false;
  tracer.frustumCulled = false;
  group.add(tracer);
  // laser de mira (da lente até o alvo)
  const laserGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0, 0, 1)]);
  const laser = new THREE.Line(laserGeo, X.laser);
  laser.visible = false;
  laser.frustumCulled = false;
  group.add(laser);
  return { head, gun, barrels, flash, flashLight, lamp, tip, tracer, laser };
}

// -----------------------------------------------------------------------------
// Lança-chamas
// -----------------------------------------------------------------------------
export function flamerModel({ group, box, cyl, M }) {
  const X = defenseMats();
  // base com faixas de perigo e parafusos
  box(0.66, 0.05, 0.66, X.gunmetal, 0, 0.025, 0);
  for (const [w, d, x, z] of [
    [0.66, 0.04, 0, 0.31],
    [0.66, 0.04, 0, -0.31],
    [0.04, 0.58, 0.31, 0],
    [0.04, 0.58, -0.31, 0],
  ])
    box(w, 0.012, d, X.hazard, x, 0.056, z);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) cyl(0.022, 0.03, X.steel, sx * 0.27, 0.065, sz * 0.27, group, 6);
  // dois tanques com cúpulas, cintas, válvulas e etiqueta
  for (const s of [-1, 1]) {
    const x = s * 0.15;
    const z = -0.16;
    cyl(0.11, 0.56, X.tank, x, 0.34, z, group, 18);
    for (const y of [0.06, 0.62]) {
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.11, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), X.tank);
      cap.position.set(x, y, z);
      if (y < 0.3) cap.rotation.x = Math.PI;
      group.add(cap);
    }
    for (const y of [0.2, 0.48]) cyl(0.114, 0.03, X.black, x, y, z, group, 18);
    cyl(0.025, 0.08, X.brass, x, 0.75, z, group, 8);
    torus(group, X.steel, 0.035, 0.006, x, 0.79, z);
    const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.08), X.label);
    lab.position.set(x, 0.34, z - 0.112);
    lab.rotation.y = Math.PI;
    group.add(lab);
  }
  // cano entre os tanques com manômetro
  rod(group, X.copper, new THREE.Vector3(-0.15, 0.72, -0.16), new THREE.Vector3(0.15, 0.72, -0.16), 0.014);
  const gaugeBody = cyl(0.05, 0.03, X.steel, 0, 0.8, -0.16, group, 16);
  gaugeBody.rotation.x = Math.PI / 2;
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.044, 16), X.gauge);
  face.position.set(0, 0.8, -0.143);
  group.add(face);
  const needle = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.036, 0.003), X.needle);
  needle.geometry.translate(0, 0.016, 0);
  needle.position.set(0, 0.8, -0.141);
  group.add(needle);
  rod(group, X.copper, new THREE.Vector3(0, 0.72, -0.16), new THREE.Vector3(0, 0.77, -0.16), 0.01);
  // mangueira até a coluna
  hose(group, X.rubber, [[0.15, 0.78, -0.16], [0.2, 0.9, -0.02], [0.1, 0.72, 0.06], [0.02, 0.62, 0.05]], 0.02);
  // coluna e anel
  cyl(0.065, 0.78, X.steel, 0, 0.44, 0.06, group, 12);
  cyl(0.12, 0.05, X.gunmetal, 0, 0.84, 0.06, group, 18);
  torus(group, X.steel, 0.12, 0.01, 0, 0.865, 0.06);

  // ---- cabeça (gira em Y)
  const head = new THREE.Group();
  head.position.set(0, 0.95, 0.06);
  group.add(head);
  box(0.24, 0.17, 0.34, X.gunmetal, 0, 0, -0.02, head);
  box(0.2, 0.03, 0.3, X.black, 0, 0.1, -0.02, head);
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) box(0.01, 0.1, 0.03, X.black, s * 0.125, 0, -0.12 + k * 0.05, head); // respiros
  box(0.22, 0.03, 0.02, X.hazard, 0, 0.06, 0.155, head);
  // bico cônico com anéis de dissipação
  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.055, 0.42, 14), X.black);
  nozzle.rotation.x = Math.PI / 2;
  nozzle.position.set(0, 0, 0.36);
  head.add(nozzle);
  for (const z of [0.22, 0.3, 0.38]) torus(head, X.steel, 0.052 - (z - 0.22) * 0.1, 0.008, 0, 0, z, 0);
  const tipMat = new THREE.MeshStandardMaterial({ color: 0x2a2624, roughness: 0.4, metalness: 0.7, emissive: new THREE.Color(1.0, 0.32, 0.05), emissiveIntensity: 0 });
  const tipM = cyl(0.034, 0.06, tipMat, 0, 0, 0.59, head, 14);
  tipM.rotation.x = Math.PI / 2;
  tipM.userData.ownMat = true;
  // ignitor com chama-piloto
  rod(head, X.copper, new THREE.Vector3(0, -0.07, 0.12), new THREE.Vector3(0, -0.06, 0.6), 0.008, 6);
  const pilot = new THREE.Sprite(M.flash);
  pilot.scale.setScalar(0.1);
  pilot.position.set(0, -0.05, 0.63);
  head.add(pilot);

  // partículas de fogo e fumaça (espaço do grupo)
  const N = 120;
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(N * 3).fill(-100);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, M.fire);
  pts.frustumCulled = false;
  group.add(pts);
  const light = new THREE.PointLight(0xff8a3a, 0, 7, 1.6);
  light.position.set(0, 1.0, 0.7);
  group.add(light);
  return { head, pts, pos, vel: new Float32Array(N * 3), life: new Float32Array(N), light, pilot, tipMat, needle };
}
