// =============================================================================
// game/building/models-extra.js — modelos 3D das peças de casa e energia:
// cama, rádio, carregador a manivela, bicicleta geradora, bateria, lâmpada e
// cabo. Chamado por BuildPieces._model() (pieces.js) para ids que não conhece.
// ctx = { group, box(w,h,d,mat,x,y,z,parent?), cyl(r,h,mat,x,y,z,parent?,seg?), M, G, H }
// Retorna as partes animadas (manivela, roda, LEDs, luz…).
// =============================================================================
import * as THREE from 'three';

let X = null;
/** Materiais próprios (compartilhados, nunca descartados). */
function mats() {
  if (X) return X;
  const std = (color, roughness = 0.7, metalness = 0, extra = {}) => {
    const m = new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
    m.userData.keep = true;
    return m;
  };
  X = {
    sheet: std(0xe9e4d6, 0.95),
    blanket: std(0x3c5a7a, 0.95),
    pillow: std(0xf4f0e6, 0.9),
    plastic: std(0x26292c, 0.45, 0.1),
    silver: std(0xb8bcc0, 0.3, 0.8),
    rubber: std(0x111111, 0.9),
    cable: std(0x161616, 0.6),
    copper: std(0xb06a3a, 0.35, 0.9),
    green: std(0x1f6a34, 0.5, 0, { emissive: new THREE.Color(0.02, 0.1, 0.03) }),
    bulbOff: std(0xd8d2c0, 0.2, 0, { transparent: true, opacity: 0.85 }),
    bulbOn: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.0, 1.4) }),
    ledOn: new THREE.MeshBasicMaterial({ color: new THREE.Color(0.4, 2.4, 0.6) }),
    ledLow: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 0.5, 0.2) }),
    ledOff: std(0x202020, 0.6),
    dial: new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.1, 0.4) }),
  };
  return X;
}
export const extraMats = mats;

export function extraModel(id, ctx) {
  const { group, box, cyl, M, H } = ctx;
  const E = mats();
  const out = {};
  switch (id) {
    case 'bed': {
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.06, 0.3, 0.06, M.wood, sx * 0.42, 0.15, sz * 0.9);
      box(0.9, 0.08, 1.86, M.wood, 0, 0.26, 0);
      box(0.84, 0.16, 1.8, E.sheet, 0, 0.38, 0);
      box(0.86, 0.06, 1.15, E.blanket, 0, 0.47, 0.3);
      box(0.6, 0.1, 0.32, E.pillow, 0, 0.51, -0.68);
      box(0.9, 0.55, 0.06, M.wood, 0, 0.45, -0.93); // cabeceira
      break;
    }
    case 'radio': {
      box(0.5, 0.42, 0.36, M.wood, 0, 0.21, 0); // caixote
      box(0.44, 0.24, 0.16, E.plastic, 0, 0.54, 0);
      const grill = box(0.2, 0.16, 0.01, M.dark, -0.1, 0.54, 0.081);
      grill.rotation.y = 0;
      const dial = box(0.13, 0.05, 0.01, E.dial, 0.11, 0.58, 0.082);
      for (const x of [0.07, 0.15]) {
        const k = cyl(0.018, 0.02, E.silver, x, 0.5, 0.09);
        k.rotation.x = Math.PI / 2;
      }
      const ant = cyl(0.006, 0.55, E.silver, 0.18, 0.92, -0.04, group, 5);
      ant.rotation.z = -0.35;
      out.dial = dial;
      break;
    }
    case 'crank': {
      box(0.5, 0.06, 0.4, M.dark, 0, 0.03, 0);
      box(0.08, 0.7, 0.08, M.metal, 0, 0.38, 0);
      const dyn = cyl(0.12, 0.22, M.red, 0, 0.78, 0, group, 16);
      dyn.rotation.z = Math.PI / 2;
      const arm = new THREE.Group();
      arm.position.set(0.14, 0.78, 0);
      group.add(arm);
      box(0.03, 0.26, 0.03, E.silver, 0, 0.12, 0, arm);
      const handle = cyl(0.02, 0.1, M.dark, 0.05, 0.24, 0, arm, 8);
      handle.rotation.z = Math.PI / 2;
      box(0.16, 0.1, 0.06, M.dark, -0.12, 0.62, 0.1); // caixinha com mostrador
      out.arm = arm;
      break;
    }
    case 'pedal': {
      box(0.9, 0.05, 0.36, M.dark, 0, 0.025, 0); // base
      const tube = (ax, ay, bx, by) => {
        const len = Math.hypot(bx - ax, by - ay);
        const c = cyl(0.02, len, M.red, (ax + bx) / 2, (ay + by) / 2, 0, group, 8);
        c.rotation.z = Math.atan2(-(bx - ax), by - ay);
      };
      tube(-0.3, 0.05, -0.3, 0.55); // suporte traseiro
      tube(-0.3, 0.55, 0.18, 0.75); // quadro
      tube(0.18, 0.75, 0.25, 0.05);
      tube(-0.3, 0.55, 0.0, 0.32);
      tube(0.0, 0.32, 0.25, 0.05);
      box(0.24, 0.05, 0.12, E.rubber, -0.32, 0.6, 0); // banco
      box(0.06, 0.04, 0.4, E.silver, 0.2, 0.82, 0); // guidão
      const wheel = new THREE.Group();
      wheel.position.set(0.32, 0.3, 0);
      group.add(wheel);
      const tire = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.035, 8, 24), E.rubber);
      wheel.add(tire);
      for (let i = 0; i < 4; i++) box(0.46, 0.012, 0.012, E.silver, 0, 0, 0, wheel).rotation.z = (i / 4) * Math.PI;
      const pedals = new THREE.Group();
      pedals.position.set(0.0, 0.32, 0);
      group.add(pedals);
      box(0.32, 0.03, 0.03, E.silver, 0, 0, 0, pedals);
      box(0.08, 0.02, 0.1, E.rubber, 0.16, 0, 0.08, pedals);
      box(0.08, 0.02, 0.1, E.rubber, -0.16, 0, -0.08, pedals);
      box(0.12, 0.12, 0.12, M.dark, 0.32, 0.3, -0.12); // dínamo
      Object.assign(out, { wheel, pedals });
      break;
    }
    case 'battery': {
      box(0.5, 0.36, 0.32, E.plastic, 0, 0.18, 0);
      box(0.5, 0.04, 0.32, M.red, 0, 0.38, 0);
      cyl(0.03, 0.05, M.red, 0.15, 0.42, 0);
      cyl(0.03, 0.05, M.dark, -0.15, 0.42, 0);
      const leds = [];
      for (let i = 0; i < 4; i++) leds.push(box(0.07, 0.04, 0.01, E.ledOff, -0.15 + i * 0.1, 0.24, 0.162));
      out.leds = leds;
      break;
    }
    case 'lamp': {
      const top = Math.min(H, 3.2) - 0.02;
      cyl(0.006, 0.55, E.cable, 0, top - 0.275, 0, group, 5);
      cyl(0.05, 0.04, M.dark, 0, top - 0.57, 0, group, 10);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), E.bulbOff);
      bulb.position.set(0, top - 0.64, 0);
      group.add(bulb);
      const light = new THREE.PointLight(0xffe2b0, 0, 9, 1.6);
      light.position.set(0, top - 0.7, 0);
      group.add(light);
      Object.assign(out, { bulb, light });
      break;
    }
    case 'cable': {
      const G = ctx.G;
      box(G, 0.025, 0.035, E.cable, 0, 0.015, 0);
      box(0.035, 0.025, G, E.cable, 0, 0.015, 0);
      box(0.1, 0.05, 0.1, M.dark, 0, 0.025, 0); // emenda
      break;
    }
    default:
      break;
  }
  return out;
}
