// =============================================================================
// game/props/lifts.js — modelos de ELEVADOR (portas de correr, painel, visor do
// andar, estados quebrados) e de POÇO DE ESCADA (um lance sobe pelo teto, outro
// desce por um buraco no piso; lances quebrados viram entulho).
// Interações e regras: game/level/lifts.js. Andares: game/level/floors.js.
// =============================================================================
import * as THREE from 'three';
import { UNIT, xf, PropBatch, cylinderBetween } from './core.js';
import { balloons } from './furnishings.js';

// ---------------------------------------------------------------------------
// Texturas
// ---------------------------------------------------------------------------
/** Interior da cabine (parede de inox, corrimão, luz no teto) — ou breu. */
function cabinTexture(lit) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const k = c.getContext('2d');
  if (!lit) {
    k.fillStyle = '#030303';
    k.fillRect(0, 0, 128, 256);
    k.strokeStyle = 'rgba(70,70,70,0.25)';
    k.strokeRect(14, 30, 100, 200);
    return new THREE.CanvasTexture(c);
  }
  const g = k.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#b8b9b4');
  g.addColorStop(0.5, '#7d807f');
  g.addColorStop(1, '#3a3b3a');
  k.fillStyle = g;
  k.fillRect(0, 0, 128, 256);
  // painéis verticais escovados
  for (let x = 0; x < 128; x += 32) {
    k.fillStyle = 'rgba(255,255,255,0.08)';
    k.fillRect(x + 2, 20, 28, 210);
    k.fillStyle = 'rgba(0,0,0,0.35)';
    k.fillRect(x, 20, 2, 210);
  }
  for (let i = 0; i < 300; i++) {
    k.fillStyle = `rgba(255,255,255,${Math.random() * 0.05})`;
    k.fillRect(Math.random() * 128, 20 + Math.random() * 210, 1, 6 + Math.random() * 20);
  }
  // luz do teto
  k.fillStyle = '#fff6dc';
  k.fillRect(10, 2, 108, 12);
  const glow = k.createLinearGradient(0, 14, 0, 70);
  glow.addColorStop(0, 'rgba(255,240,200,0.5)');
  glow.addColorStop(1, 'rgba(255,240,200,0)');
  k.fillStyle = glow;
  k.fillRect(0, 14, 128, 56);
  // corrimão e piso
  k.fillStyle = '#2b2c2c';
  k.fillRect(0, 150, 128, 6);
  k.fillStyle = 'rgba(255,255,255,0.4)';
  k.fillRect(0, 150, 128, 1);
  k.fillStyle = '#26231f';
  k.fillRect(0, 232, 128, 24);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// portas: aço escovado / latão pouco metálicos (sem mapa de reflexo, metal puro fica preto)
const steelDoor = () => new THREE.MeshStandardMaterial({ color: 0xb4b9be, roughness: 0.38, metalness: 0.3 });
const brassDoor = () => new THREE.MeshStandardMaterial({ color: 0xc9a24a, roughness: 0.35, metalness: 0.35 });
const LIFT_STYLES = {
  steel: (M) => ({ frame: M.metal, header: M.metal, door: steelDoor(), plate: M.darkMetal }),
  hotel: (M) => ({ frame: M.darkWood, header: M.darkWood, door: brassDoor(), plate: M.gold }),
  fun: (M) => ({ frame: M.balloons[0], header: M.balloons[1], door: steelDoor(), plate: M.balloons[3] }),
};

// ---------------------------------------------------------------------------
// Elevador
// ---------------------------------------------------------------------------
/**
 * Elevador numa face de parede. Local +Z = para dentro da sala.
 * @param {{x,z,nx,nz}} mount
 * @param {{style?:string, kind:string, door:string, label:string}} opts
 *   kind: floors | local | faulty ; door: ok | dead | jammed
 */
export function liftModel(mount, opts, M, disposables) {
  const S = (LIFT_STYLES[opts.style] || LIFT_STYLES.steel)(M);
  disposables.push(S.door);
  const group = new THREE.Group();
  group.position.set(mount.x, 0, mount.z);
  group.rotation.y = Math.atan2(mount.nx, mount.nz);
  const broken = opts.door !== 'ok';
  const tex = cabinTexture(!broken);
  const cabinMat = new THREE.MeshBasicMaterial({ map: tex, color: opts.kind === 'faulty' ? new THREE.Color(0.85, 0.75, 0.6) : new THREE.Color(1.1, 1.1, 1.1) });
  disposables.push(tex, cabinMat);
  const W = 1.12;
  const H = 2.15;
  const cabin = new THREE.Mesh(UNIT.plane, cabinMat);
  cabin.scale.set(W, H, 1);
  cabin.position.set(0, H / 2, 0.006);
  group.add(cabin);

  // batente, verga, soleira e placa do painel (estáticos)
  const b = new PropBatch();
  for (const sx of [-1, 1]) b.add(UNIT.box, S.frame, xf(sx * (W / 2 + 0.07), (H + 0.2) / 2, 0.07, 0, 0.14, H + 0.2, 0.14));
  b.add(UNIT.box, S.header, xf(0, H + 0.24, 0.07, 0, W + 0.42, 0.3, 0.15));
  b.add(UNIT.box, M.metal, xf(0, 0.012, 0.05, 0, W + 0.1, 0.024, 0.1));
  b.add(UNIT.box, S.plate, xf(W / 2 + 0.3, 1.15, 0.015, 0, 0.13, opts.kind === 'local' ? 0.16 : 0.28, 0.03));
  if (opts.door === 'dead') {
    // fita zebrada em X e placa
    for (const r of [-0.95, 0.95]) b.add(UNIT.box, M.yellow, xf(0, 1.1, 0.09, 0, 1.55, 0.09, 0.012, 0, r));
  }
  if (opts.style === 'fun') balloons(b, M, W / 2 + 0.3, 0.35, Math.random, 3, 3);
  b.build(group, { cast: false });

  // portas (encolhem para dentro do batente ao abrir)
  const doors = [];
  for (const side of [-1, 1]) {
    const d = new THREE.Mesh(UNIT.box, S.door);
    d.position.set(side * (W / 4), H / 2, 0.03);
    d.scale.set(W / 2, H, 0.04);
    d.userData.side = side;
    group.add(d);
    doors.push(d);
  }
  // botões
  const buttons = [];
  const nb = opts.kind === 'local' ? 1 : 2;
  for (let i = 0; i < nb; i++) {
    const btn = new THREE.Mesh(UNIT.sphere, M.black);
    btn.scale.setScalar(0.024);
    btn.position.set(W / 2 + 0.3, 1.15 + (nb === 2 ? (i ? -0.06 : 0.06) : 0), 0.035);
    group.add(btn);
    buttons.push(btn);
  }
  // visor do andar
  const signMat = opts.door === 'dead' ? null : M.sign(opts.label, { fg: opts.kind === 'faulty' ? '#ff5a3a' : '#ffb347', bg: '#120804', border: '#3a2410', w: 192, h: 64 });
  let indicator = null;
  if (signMat) {
    disposables.push(signMat, signMat.map);
    indicator = new THREE.Mesh(UNIT.plane, signMat);
    indicator.scale.set(0.44, 0.15, 1);
    indicator.position.set(0, H + 0.24, 0.15);
    group.add(indicator);
  }
  if (opts.door === 'dead') {
    const warn = M.sign('FORA DE SERVIÇO', { fg: '#ffffff', bg: '#a01818', border: '#ffd23f', w: 320, h: 80 });
    warn.color.setScalar(1);
    disposables.push(warn, warn.map);
    const w = new THREE.Mesh(UNIT.plane, warn);
    w.scale.set(0.7, 0.18, 1);
    w.position.set(0, 1.55, 0.1);
    group.add(w);
  }

  const model = {
    group,
    indicator,
    /** 0 = fechado, 1 = aberto. */
    setOpen(v) {
      const w = (W / 2) * (1 - v * 0.9);
      for (const d of doors) {
        d.scale.x = w;
        d.position.x = d.userData.side * (W / 2 - w / 2);
      }
    },
    setLit(on) {
      for (const btn of buttons) btn.material = on ? M.bulbWarm : M.black;
    },
  };
  model.setOpen(opts.door === 'jammed' ? 0.28 : 0);
  return model;
}

// ---------------------------------------------------------------------------
// Poço de escada
// ---------------------------------------------------------------------------
/**
 * Escada num beco: metade esquerda SOBE (some num vão escuro do teto), metade
 * direita DESCE (buraco no piso). Lances: 'ok' | 'broken' | 'end'.
 * Coordenadas locais: origem no centro da célula, +Z para o vão de entrada.
 * @param {PropBatch} batch
 * @param {{cx,cz,nx,nz, cell, height, tl, tr, tb, up, down, floorMat, label?:THREE.Material, rng}} o
 * @returns {{ toWorld:(x:number,z:number)=>{x:number,z:number}, collider:object, upAt:object, downAt:object, spawnAt:object, disposables:any[] }}
 */
export function stairwellModel(batch, M, o) {
  const ry = Math.atan2(o.nx, o.nz);
  const p = batch.at(o.cx, 0, o.cz, ry);
  const C = o.cell;
  const H = o.height;
  const rng = o.rng || Math.random;
  const xL = -(C / 2 - o.tl / 2);
  const xR = C / 2 - o.tr / 2;
  const zB = -(C / 2 - o.tb / 2);
  const run = Math.min(2.1, C - 0.95);
  const zF = zB + run;
  const N = 10;
  const tread = run / N;
  const rise = Math.min(2.1, H - 0.95) / N;
  const D = N * rise + 0.5; // fundo do poço que desce
  const div = 0.07;
  const black = new THREE.MeshBasicMaterial({ color: 0x000000 });
  const stepMat = M.concrete;
  const disposables = [black];
  const cos = Math.cos(ry);
  const sin = Math.sin(ry);
  const toWorld = (lx, lz) => ({ x: o.cx + lx * cos + lz * sin, z: o.cz - lx * sin + lz * cos });

  // piso do patamar (a célula não tem o piso inteiro: o lance que desce abre um buraco)
  p.part(UNIT.plane, o.floorMat, (xL + xR) / 2, 0.001, (zF + C / 2) / 2, xR - xL + 0.02, C / 2 - zF, 1, 0, -Math.PI / 2);
  // mureta divisória com corrimão (desce até o fundo do poço do lado direito)
  p.part(UNIT.box, stepMat, 0, (0.95 - D) / 2, (zB + zF) / 2, div * 2, 0.95 + D, run);
  cylinderBetween(batch, M.yellow, wp(p, 0, 1.0, zF), wp(p, 0, 1.0, zB + 0.05), 0.025);

  // ---- Lance que SOBE (metade esquerda) ----------------------------------------
  const upW = -div - xL;
  const upX = (xL - div) / 2;
  const holeEnd = zB + run * 0.6;
  for (let i = 0; i < N; i++) {
    const z1 = zF - i * tread;
    const z0 = z1 - tread;
    const top = (i + 1) * rise;
    if (o.up === 'broken' && i >= 4 && i <= 7) continue; // degraus que caíram
    if (o.up === 'broken' && i > 7) {
      // pedaço pendurado, torto
      p.part(UNIT.box, stepMat, upX + 0.1, top - 0.12, (z0 + z1) / 2, upW * 0.8, 0.22, tread, 0, 0.15, 0.12);
      continue;
    }
    p.part(UNIT.box, stepMat, upX, top / 2, (z0 + z1) / 2, upW, top, tread);
    p.part(UNIT.box, M.yellow, upX, top + 0.006, z1 - 0.025, upW, 0.014, 0.05);
  }
  if (o.up === 'end') {
    // laje de concreto: não há andar acima
    p.part(UNIT.box, stepMat, upX, H - 0.35, zB + run * 0.3, upW, 0.7, run * 0.6);
  } else {
    // vão escuro no teto por onde a escada some
    p.part(UNIT.plane, black, upX, H - 0.012, (zB + holeEnd) / 2, upW, holeEnd - zB, 1, 0, Math.PI / 2);
    p.part(UNIT.box, stepMat, upX, H - 0.16, holeEnd, upW, 0.32, 0.14);
  }
  // corrimão na parede esquerda acompanhando o lance
  if (o.up !== 'broken') cylinderBetween(batch, M.darkMetal, wp(p, xL + 0.06, 0.95, zF), wp(p, xL + 0.06, 0.95 + N * rise, zB + 0.05), 0.02);
  else {
    cylinderBetween(batch, M.darkMetal, wp(p, xL + 0.06, 0.95, zF), wp(p, xL + 0.2, 1.4, zF - run * 0.4), 0.02); // dobrado
    // entulho no pé do lance
    for (let k = 0; k < 7; k++) {
      const s = 0.12 + rng() * 0.25;
      p.part(UNIT.box, k % 3 ? stepMat : M.darkMetal, xL + 0.2 + rng() * (upW - 0.3), s * 0.35, zF - 0.15 - rng() * run * 0.6, s, s * 0.7, s * 1.2, rng() * 3, rng() * 0.6, rng() * 0.6);
    }
  }

  // ---- Lance que DESCE (metade direita) ----------------------------------------
  const dnW = xR - div;
  const dnX = (xR + div) / 2;
  const lastStep = o.down === 'end' ? 5 : N;
  for (let i = 0; i < lastStep; i++) {
    const z1 = zF - i * tread;
    const z0 = z1 - tread;
    const top = -(i + 1) * rise;
    p.part(UNIT.box, stepMat, dnX, (top - D) / 2, (z0 + z1) / 2, dnW, top + D, tread);
    p.part(UNIT.box, M.yellow, dnX, top + 0.006, z1 - 0.025, dnW, 0.014, 0.05);
  }
  if (o.down === 'end') {
    // parede de tijolos: este é o andar mais baixo
    const zw = zF - lastStep * tread;
    p.part(UNIT.box, M.red, dnX, -D / 2, zw - 0.1, dnW, D, 0.2);
  }
  // espelho do primeiro degrau, paredes e fundo do poço (abaixo do piso)
  p.part(UNIT.box, stepMat, dnX, -rise / 2, zF + 0.02, dnW, rise, 0.04);
  p.part(UNIT.box, stepMat, xR + 0.05, -D / 2, (zB + zF) / 2, 0.1, D, run);
  p.part(UNIT.box, stepMat, dnX, -D / 2, zB - 0.05, dnW + 0.1, D, 0.1);
  p.part(UNIT.plane, black, dnX, -D / 2, zB + 0.002, dnW, D, 1);
  p.part(UNIT.plane, black, dnX, -D + 0.02, (zB + zF) / 2, dnW, run, 1, 0, -Math.PI / 2);
  if (o.down === 'broken') {
    // o buraco está entupido de entulho e vigas
    for (let k = 0; k < 9; k++) {
      const s = 0.3 + rng() * 0.45;
      p.part(UNIT.box, k % 4 ? stepMat : M.rust, dnX + (rng() - 0.5) * dnW * 0.6, -0.35 - rng() * 0.35, zB + 0.2 + rng() * (run - 0.3), s, s * 0.6, s * 1.4, rng() * 3, rng() * 0.8, rng() * 0.8);
    }
    p.part(UNIT.box, M.rust, dnX, 0.05, zB + run * 0.5, 0.12, 0.12, run * 1.1, 0.4, 0.25, 0);
  } else cylinderBetween(batch, M.darkMetal, wp(p, xR - 0.06, 0.95, zF), wp(p, xR - 0.06, 0.95 - N * rise, zB + 0.05), 0.02);

  // placa do andar na parede direita, perto da entrada
  if (o.label) p.part(UNIT.plane, o.label, xR - 0.012, 1.75, (zF + C / 2) / 2, 0.62, 0.23, 1, -Math.PI / 2);

  // caixa de colisão (os lances): retângulo local → AABB no mundo
  const a = toWorld(xL, zB);
  const b2 = toWorld(xR, zF - 0.02);
  const collider = { minX: Math.min(a.x, b2.x), maxX: Math.max(a.x, b2.x), minZ: Math.min(a.z, b2.z), maxZ: Math.max(a.z, b2.z) };
  const up = toWorld(upX, zF - 0.25);
  const dn = toWorld(dnX, zF - 0.25);
  const sp = toWorld(0, (zF + C / 2) / 2);
  return {
    toWorld,
    collider,
    upAt: new THREE.Vector3(up.x, 1.1, up.z),
    downAt: new THREE.Vector3(dn.x, 0.15, dn.z),
    spawnAt: { x: sp.x, z: sp.z, yaw: Math.atan2(-o.nx, -o.nz) },
    disposables,
  };
}

/** Ponto local do placer → mundo (para cilindros entre dois pontos). */
function wp(p, x, y, z) {
  return new THREE.Vector3(x, y, z).applyMatrix4(p.matrix);
}
