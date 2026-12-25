// =============================================================================
// game/traps.js — Armadilhas dos níveis. Toda armadilha dá para ver antes (fio
// brilhando, dentes de ferro, tábua rachada, poça estalando…), dá para evitar e a
// maioria dá para desarmar com E, rendendo alguma coisa.
//   biome.traps = { tripwire: [min, max], … }   quantas de cada, por seção
//     tripwire    fio com latas: barulho que chama tudo. Pule ou desarme
//     bear        armadilha de urso: prende a perna (E várias vezes). Desarmada, vira
//                 item: ponha no chão para prender uma entidade
//     rot         piso podre: estala; quem fica em cima cai para o andar de baixo
//     spark       poça eletrificada: liga e desliga. Espere ou pule
//     gas         bolsão de gás: sobe. Agache para passar
//     stalactite  pedra solta no teto: cai com barulho ou passos embaixo
//     alarm       carro com alarme
// Armadilha nova: uma função em BUILD que devolve { update(dt, game) } e a chave
// no bioma. hurt() é o "dano" comum (energia, sanidade, tremor).
// =============================================================================
import * as THREE from 'three';
import * as P from './props/index.js';
import { FULL, getEdge } from '../engine/maze.js';
import { mulberry32 } from '../engine/textures/index.js';

const rnd = (r, a, b) => a + r() * (b - a);

/** Machuca o jogador sem matar: energia, sanidade, clarão vermelho, tremor. */
export function hurt(game, { energy = 0, sanity = 0, shake = 0.5, red = 0.5, msg = '', noise = 0 } = {}) {
  const p = game.player;
  if (!game.creative.god) {
    p.energy = Math.max(0.02, p.energy - energy);
    p.sanity = Math.max(0.02, p.sanity - sanity);
  }
  game.shake = Math.max(game.shake || 0, shake);
  const u = game.postfx.uniforms;
  u.uDamage.value = Math.max(u.uDamage.value, red);
  if (msg) game.toast(msg, 3);
  if (noise) game.makeNoise(p.pos.x, p.pos.z, noise);
}

const feet = (g) => g.player.air || 0;
const near = (g, x, z, r) => (g.player.pos.x - x) ** 2 + (g.player.pos.z - z) ** 2 < r * r;
const tip = (g, k, t) => !g.flags[k] && ((g.flags[k] = true), g.flags.journalTips.add(t));

/** Interação de desarmar, com recompensa. */
function disarm(ctx, pos, label, enabled, action, r = 1.9) {
  ctx.level.interactables.push({ position: pos, radius: r, facing: 0.55, label: () => label, enabled, action });
}

const BUILD = {
  // ---------------------------------------------------------------- fio com latas
  tripwire(ctx, c, rng) {
    const { maze, M } = ctx;
    const ns = getEdge(maze, c.x, c.y, 0) === FULL && getEdge(maze, c.x, c.y, 1) === FULL;
    const ew = getEdge(maze, c.x, c.y, 2) === FULL && getEdge(maze, c.x, c.y, 3) === FULL;
    if (ns === ew) return null;
    const cc = ctx.cellCenter(c.x, c.y);
    const h = maze.cell / 2 - maze.wallT / 2;
    const y = 0.24;
    const g = new THREE.Group();
    const wire = new THREE.MeshStandardMaterial({ color: 0xcfd6da, roughness: 0.2, metalness: 0.9, emissive: new THREE.Color(0.05, 0.05, 0.05) });
    const can = new THREE.MeshStandardMaterial({ color: 0x9a9d98, roughness: 0.35, metalness: 0.7 });
    ctx.disposables.push(wire, can);
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0035, h * 2, 5).rotateZ(Math.PI / 2), wire);
    w.position.y = y;
    g.add(w);
    const cans = [];
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
      const k = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.09, 10), can);
      k.position.set(s * (h - 0.12 - i * 0.1), y + 0.02 + i * 0.07, (rng() - 0.5) * 0.08);
      k.rotation.set(rng(), 0, rng());
      g.add(k);
      cans.push(k);
    }
    g.position.set(cc.x, 0, cc.z);
    if (ew) g.rotation.y = Math.PI / 2;
    ctx.group.add(g);
    const t = { armed: true, T: 0 };
    const off = () => {
      t.armed = false;
      w.visible = false;
    };
    disarm(ctx, new THREE.Vector3(cc.x, 0.35, cc.z), 'Desarmar o fio', () => t.armed, (game) => {
      off();
      game.audio.clink?.(cc);
      game.giveItem('scrap', 1);
      game.stats?.add('disarmed');
    });
    let side = 0;
    t.update = (dt, game) => {
      if (t.T > 0) {
        t.T -= dt;
        for (const [i, k] of cans.entries()) k.rotation.z = Math.sin(t.T * 40 + i * 2) * t.T;
      }
      if (!t.armed) return;
      const p = game.player.pos;
      const d = ns ? p.x - cc.x : p.z - cc.z;
      const inside = Math.abs(ns ? p.z - cc.z : p.x - cc.x) < h;
      const now = Math.sign(d);
      const crossed = inside && side && now !== side && Math.abs(d) < 0.6;
      side = now;
      if (!crossed || feet(game) > 0.25 || game.player.hidden) return;
      off();
      t.T = 1.2;
      game.audio.cansRattle(cc);
      game.makeNoise(cc.x, cc.z, 26);
      hurt(game, { shake: 0.25, red: 0, sanity: 0.02, msg: 'Um fio com latas! Isso ecoou longe.' });
      tip(game, 'tipWire', 'Fio com latas: um brilho fino na altura da canela, de parede a parede. Pule por cima ou desarme com E.');
    };
    return t;
  },

  // ---------------------------------------------------------------- armadilha de urso
  bear(ctx, c, rng) {
    const cc = ctx.cellCenter(c.x, c.y);
    const x = cc.x + rnd(rng, -0.4, 0.4);
    const z = cc.z + rnd(rng, -0.4, 0.4);
    return placeBearTrap(ctx.level, ctx.game, x, z, ctx.disposables);
  },

  // ---------------------------------------------------------------- piso podre
  rot(ctx, c, rng) {
    if (!ctx.biome.vertical || (ctx.level.section?.sf || 0) - 1 < ctx.biome.vertical.floors[0]) return null;
    const cc = ctx.cellCenter(c.x, c.y);
    const S = 1.5;
    const g = new THREE.Group();
    const wood = new THREE.MeshStandardMaterial({ color: 0x4d3d28, roughness: 1 });
    const gap = new THREE.MeshBasicMaterial({ color: 0x050403 });
    ctx.disposables.push(wood, gap);
    const hole = new THREE.Mesh(new THREE.PlaneGeometry(S, S).rotateX(-Math.PI / 2), gap);
    hole.position.y = 0.006;
    g.add(hole);
    const planks = [];
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(S * rnd(rng, 0.9, 1.06), 0.02, S / 6 - 0.025), wood);
      m.position.set(rnd(rng, -0.05, 0.05), 0.018, (i - 2.5) * (S / 6));
      m.rotation.set(rnd(rng, -0.05, 0.05), rnd(rng, -0.05, 0.05), rnd(rng, -0.03, 0.03));
      g.add(m);
      planks.push(m);
    }
    g.position.set(cc.x, 0, cc.z);
    g.rotation.y = rng() < 0.5 ? 0 : Math.PI / 2;
    ctx.group.add(g);
    const t = { load: 0, crack: 0, gone: false };
    t.update = (dt, game) => {
      if (t.gone) {
        t.fall = (t.fall || 0) + dt;
        planks.forEach((m, i) => (m.position.y -= dt * (3 + i) * t.fall, (m.rotation.x += dt * (i % 2 ? 4 : -3))));
        return;
      }
      const p = game.player;
      const on = Math.abs(p.pos.x - cc.x) < S / 2 && Math.abs(p.pos.z - cc.z) < S / 2 && feet(game) < 0.05 && !p.hidden;
      t.load = on ? t.load + dt * (p.crouching ? 0.6 : 1) : Math.max(0, t.load - dt * 0.6);
      planks.forEach((m, i) => (m.position.y = 0.018 - t.load * 0.03 * Math.abs(Math.sin(i * 2.3))));
      if (on && t.load > t.crack + 0.28) {
        t.crack = t.load;
        game.audio.woodSnap({ x: cc.x, y: 0, z: cc.z }, 0.5 + t.load * 0.5);
        game.shake = Math.max(game.shake || 0, 0.15);
        tip(game, 'tipRot', 'Tábuas podres no chão: se estalar, não pare. Atravesse correndo ou dê a volta.');
      }
      if (t.load < 1.05) return;
      t.gone = true;
      game.audio.furnitureBreak?.({ x: cc.x, y: 0, z: cc.z });
      p.startHoleFall({ type: 'floor', k: 1, cx: cc.x, cz: cc.z });
    };
    return t;
  },

  // ---------------------------------------------------------------- poça eletrificada
  spark(ctx, c, rng) {
    const m = ctx.mounts(c.x, c.y)[0];
    if (!m) return null;
    const cc = ctx.cellCenter(c.x, c.y);
    const R = 0.95;
    const geo = new THREE.CircleGeometry(R, 28);
    const pos = geo.attributes.position;
    for (let i = 1; i < pos.count; i++) {
      const a = Math.atan2(pos.getY(i), pos.getX(i));
      const k = 1 + Math.sin(a * 3 + rng() * 0.3) * 0.13 + Math.sin(a * 5 + 1) * 0.08;
      pos.setXY(i, pos.getX(i) * k, pos.getY(i) * k);
    }
    geo.rotateX(-Math.PI / 2);
    const water = new THREE.MeshStandardMaterial({ color: 0x11161a, roughness: 0.04, metalness: 0.2, transparent: true, opacity: 0.82, polygonOffset: true, polygonOffsetFactor: -2, emissive: new THREE.Color(0, 0, 0) });
    ctx.disposables.push(geo, water);
    const pool = new THREE.Mesh(geo, water);
    pool.position.set(cc.x, 0.012, cc.z);
    ctx.group.add(pool);
    // fio desencapado saindo da parede
    const a = new THREE.Vector3(m.x + m.nx * 0.05, 1.5, m.z + m.nz * 0.05);
    const b = new THREE.Vector3(cc.x + m.nx * -0.3, 0.05, cc.z + m.nz * -0.3);
    const curve = new THREE.CatmullRomCurve3([a, new THREE.Vector3(a.x + m.nx * 0.12, 0.7, a.z + m.nz * 0.12), new THREE.Vector3((a.x + b.x) / 2, 0.12, (a.z + b.z) / 2), b]);
    const wire = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.014, 6), ctx.M.black);
    ctx.group.add(wire);
    // arcos
    const N = 5;
    const aGeo = new THREE.BufferGeometry();
    const ap = new Float32Array(N * 8 * 3);
    aGeo.setAttribute('position', new THREE.BufferAttribute(ap, 3));
    const idx = [];
    for (let i = 0; i < N; i++) for (let j = 0; j < 7; j++) idx.push(i * 8 + j, i * 8 + j + 1);
    aGeo.setIndex(idx);
    const aMat = new THREE.LineBasicMaterial({ color: new THREE.Color(5, 7, 12), fog: false });
    const arcs = new THREE.LineSegments(aGeo, aMat);
    arcs.frustumCulled = false;
    arcs.position.copy(pool.position);
    ctx.group.add(arcs);
    ctx.disposables.push(aGeo, aMat);
    const t = { T: rng() * 3, on: false, cut: false, hit: 0 };
    disarm(ctx, new THREE.Vector3(m.x + m.nx * 0.2, 1.3, m.z + m.nz * 0.2), 'Arrancar o fio da parede', () => !t.cut && !t.on, (game) => {
      t.cut = true;
      wire.visible = false;
      game.audio.zap(m, 0.4);
      game.giveItem('copper', 1);
      game.stats?.add('disarmed');
    }, 2);
    t.update = (dt, game) => {
      t.T -= dt;
      t.hit -= dt;
      const pn = { x: cc.x, y: 0.2, z: cc.z };
      const close = near(game, cc.x, cc.z, 14);
      if (t.T <= 0) {
        t.on = !t.cut && !t.on;
        t.T = t.on ? 1.1 : 1.7;
        if (t.on && close) game.audio.zap(pn, 0.5);
      }
      arcs.visible = t.on && close;
      water.emissive.setRGB(0, t.on ? 0.05 + Math.random() * 0.12 : 0, t.on ? 0.12 + Math.random() * 0.25 : 0);
      if (!arcs.visible) return;
      for (let i = 0; i < N; i++) {
        const q = Math.random() * 6.28;
        const r0 = Math.random() * R * 0.4;
        for (let j = 0; j < 8; j++) {
          const r = r0 + (j / 7) * R * 0.7;
          ap[(i * 8 + j) * 3] = Math.cos(q + Math.sin(j + i) * 0.4) * r + (Math.random() - 0.5) * 0.09;
          ap[(i * 8 + j) * 3 + 1] = Math.sin((j / 7) * Math.PI) * 0.2 * Math.random() + 0.02;
          ap[(i * 8 + j) * 3 + 2] = Math.sin(q + Math.sin(j + i) * 0.4) * r + (Math.random() - 0.5) * 0.09;
        }
      }
      aGeo.attributes.position.needsUpdate = true;
      if (t.hit > 0 || feet(game) > 0.12 || !near(game, cc.x, cc.z, R * 0.95)) return;
      t.hit = 1.4;
      game.audio.zap(pn, 1);
      game.postfx.uniforms.uGlitch.value = Math.max(game.postfx.uniforms.uGlitch.value, 0.7);
      game.player.stamina = 0;
      hurt(game, { energy: 0.14, sanity: 0.04, shake: 0.8, red: 0.35, noise: 12, msg: 'Choque! O corpo inteiro trava.' });
      tip(game, 'tipSpark', 'Poça com fio desencapado: a corrente vai e vem. Pule, ou espere apagar e arranque o fio da parede.');
    };
    return t;
  },

  // ---------------------------------------------------------------- bolsão de gás
  gas(ctx, c, rng) {
    const cc = ctx.cellCenter(c.x, c.y);
    const R = Math.min(2.6, ctx.maze.cell * 0.62);
    const mat = new THREE.SpriteMaterial({ map: ctx.sprite, color: 0x9aa83a, transparent: true, opacity: 0.1, depthWrite: false });
    ctx.disposables.push(mat);
    const puffs = [];
    for (let i = 0; i < 26; i++) {
      const s = new THREE.Sprite(mat);
      const a = rng() * 6.28;
      const r = Math.sqrt(rng()) * R;
      s.position.set(cc.x + Math.cos(a) * r, rnd(rng, 1.05, 2.3), cc.z + Math.sin(a) * r);
      s.scale.setScalar(rnd(rng, 1.3, 2.4));
      ctx.group.add(s);
      puffs.push({ s, y: s.position.y, k: rng() * 9 });
    }
    // de onde sai: uma rachadura no chão
    const crack = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.14).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x0a0c02 }));
    crack.position.set(cc.x, 0.012, cc.z);
    crack.rotation.y = rng() * 3;
    ctx.group.add(crack);
    ctx.disposables.push(crack.material);
    const t = { in: 0, hiss: null, cough: 0 };
    ctx.level.loops.push({ stop: () => t.hiss?.stop() });
    t.update = (dt, game) => {
      const vis = near(game, cc.x, cc.z, 16);
      if (vis) for (const p of puffs) p.s.position.y = p.y + Math.sin(ctx.level.uTime.value * 0.5 + p.k) * 0.18;
      if (vis && !t.hiss && game.audio.ready) t.hiss = game.audio.gasHiss({ x: cc.x, y: 0.2, z: cc.z });
      const p = game.player;
      const inside = near(game, cc.x, cc.z, R) && !p.crouching && !p.hidden;
      t.in = inside ? t.in + dt : Math.max(0, t.in - dt * 0.7);
      if (!inside) return;
      const u = game.postfx.uniforms;
      u.uSanity.value = Math.max(u.uSanity.value, Math.min(0.9, t.in * 0.35));
      if (!game.creative.god) {
        p.energy = Math.max(0.02, p.energy - dt * 0.05);
        p.sanity = Math.max(0.02, p.sanity - dt * 0.035);
      }
      p.stamina = Math.max(0, p.stamina - dt * 0.35);
      t.cough -= dt;
      if (t.in > 0.5 && t.cough <= 0) {
        t.cough = 1.9;
        game.audio.grunt?.(p.pos);
        game.makeNoise(p.pos.x, p.pos.z, 9);
        game.shake = Math.max(game.shake || 0, 0.25);
        if (!game.flags.tipGas) game.toast('Gás! Ele sobe: agache (C) e passe por baixo.', 3.5);
        tip(game, 'tipGas', 'Bolsão de gás esverdeado: fica na altura do rosto. Agachado, o ar é limpo.');
      }
    };
    return t;
  },

  // ---------------------------------------------------------------- pedra solta
  stalactite(ctx, c, rng) {
    const cc = ctx.cellCenter(c.x, c.y);
    const x = cc.x + rnd(rng, -0.6, 0.6);
    const z = cc.z + rnd(rng, -0.6, 0.6);
    const H = ctx.maze.height;
    const L = rnd(rng, 0.9, 1.3);
    const geo = new THREE.ConeGeometry(0.2, L, 9, 5).rotateX(Math.PI);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setXYZ(i, pos.getX(i) * (1 + Math.sin(pos.getY(i) * 11) * 0.12), pos.getY(i), pos.getZ(i) * (1 + Math.cos(pos.getY(i) * 9) * 0.12));
    geo.computeVertexNormals();
    const mat = new THREE.MeshStandardMaterial({ color: 0x8b8274, roughness: 0.8 });
    ctx.disposables.push(geo, mat);
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    m.position.set(x, H - L / 2 + 0.05, z);
    ctx.group.add(m);
    // pedrinhas no chão embaixo: o aviso
    for (let i = 0; i < 6; i++) ctx.batch.add(P.UNIT.box, mat, P.xf(x + rnd(rng, -0.4, 0.4), 0.02, z + rnd(rng, -0.4, 0.4), rng() * 3, 0.05, 0.035, 0.045));
    const t = { state: 0, T: 0, v: 0 };
    t.update = (dt, game) => {
      if (t.state === 0) {
        const loud = game.player.noise > 10 && near(game, x, z, 5);
        if ((!loud && !near(game, x, z, 0.75)) || game.player.hidden) return;
        t.state = 1;
        t.T = 0.62;
        game.audio.woodSnap({ x, y: H, z }, 0.7);
        game.audio.playSample?.('wood_crack', { pos: { x, y: H, z }, gain: 0.6, rate: 0.6 });
      } else if (t.state === 1) {
        t.T -= dt;
        m.position.x = x + Math.sin(t.T * 90) * 0.012;
        if (t.T <= 0) t.state = 2;
      } else if (t.state === 2) {
        t.v += 15 * dt;
        m.position.y -= t.v * dt;
        if (m.position.y > L * 0.3) return;
        t.state = 3;
        m.position.y = L * 0.28;
        m.rotation.set(rnd(rng, -0.4, 0.4), 0, rnd(rng, -0.4, 0.4));
        game.audio.rockFall({ x, y: 0, z });
        game.makeNoise(x, z, 18);
        for (const e of ctx.level.entities) if (e.active && !e.frozen && Math.hypot(e.pos.x - x, e.pos.z - z) < 0.9) (e.damage(90, { x, z }), (e.stun = Math.max(e.stun, 3)));
        if (near(game, x, z, 0.7)) hurt(game, { energy: 0.24, sanity: 0.05, shake: 1, red: 0.8, msg: 'A pedra acerta o seu ombro.' });
        else if (near(game, x, z, 4)) game.shake = Math.max(game.shake || 0, 0.4);
        tip(game, 'tipRock', 'Cavernas: pedrinhas no chão indicam uma estalactite solta em cima. Barulho também derruba. Dá para usar contra o que te persegue.');
      }
    };
    return t;
  },
};

/** Armadilha de urso num ponto (geração ou colocada pelo jogador). */
export function placeBearTrap(level, game, x, z, disposables = level.disposables) {
  const iron = new THREE.MeshStandardMaterial({ color: 0x5a5046, roughness: 0.55, metalness: 0.7 });
  disposables.push(iron);
  const g = new THREE.Group();
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.015, 14), iron);
  plate.position.y = 0.03;
  g.add(plate);
  const jaws = [-1, 1].map((s) => {
    const j = new THREE.Group();
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.013, 6, 20, Math.PI), iron);
    j.add(arc);
    for (let i = 0; i < 8; i++) {
      const a = ((i + 0.5) / 8) * Math.PI;
      const th = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.055, 5).translate(0, 0.0275, 0), iron);
      th.position.set(Math.cos(a) * 0.205, Math.sin(a) * 0.205, 0);
      th.rotation.x = s * 1.5;
      j.add(th);
    }
    g.add(j);
    return { j, s };
  });
  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.014, 0.05), iron);
  bar.position.y = 0.01;
  g.add(bar);
  const chain = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.009, 5, 12).rotateX(Math.PI / 2), iron);
  chain.position.set(0.36, 0.012, 0);
  g.add(chain);
  g.position.set(x, 0.004, z);
  g.rotation.y = Math.random() * 3;
  level.group.add(g);
  const t = { armed: true, open: 1, pull: 0, held: false, dead: false };
  const pose = () => jaws.forEach(({ j, s }) => (j.rotation.x = s * (t.open * 1.45 + 0.06)));
  pose();
  const at = new THREE.Vector3(x, 0.15, z);
  level.interactables.push({
    position: at,
    radius: 2,
    facing: 0.5,
    label: () => 'Desarmar a armadilha de urso',
    enabled: () => t.armed && !t.held,
    action: (gm) => {
      t.armed = false;
      t.dead = true;
      g.visible = false;
      gm.audio.trapSnap(at);
      gm.makeNoise(x, z, 6);
      gm.giveItem('bear_trap', 1);
      gm.stats?.add('disarmed');
    },
  });
  // preso: soltar vem antes de qualquer outra coisa
  level.interactables.push({
    get position() {
      return game.camera.position;
    },
    radius: 9,
    facing: -2,
    label: () => `Abrir a armadilha (${5 - t.pull})`,
    enabled: () => t.held,
    action: (gm) => {
      t.pull++;
      gm.shake = 0.35;
      gm.audio.playSample?.('metal_bang', { gain: 0.25, rate: 1.8, duration: 0.3 });
      if (t.pull < 5) return;
      t.held = false;
      gm.player.snared = false;
      gm.toast('A perna sai. Dói, mas anda.', 2.5);
    },
  });
  t.update = (dt, gm) => {
    if (t.dead) return;
    if (!t.armed) {
      t.open = Math.max(0, t.open - dt * 14);
      pose();
      if (t.held) {
        gm.player.pos.x += (x - gm.player.pos.x) * Math.min(1, dt * 8);
        gm.player.pos.z += (z - gm.player.pos.z) * Math.min(1, dt * 8);
      }
      return;
    }
    const snap = () => {
      t.armed = false;
      gm.audio.trapSnap(at);
    };
    for (const e of level.entities) {
      if (!e.active || e.frozen || e.o.flies || e.o.aquatic || e.ceil > 0.2 || (e.pos.x - x) ** 2 + (e.pos.z - z) ** 2 > 0.16) continue;
      snap();
      e.damage(60, { x, z });
      e.stun = Math.max(e.stun, 1);
      e.snare = 6; // presa pela pata (engine/entity/stalker.js)
      gm.stats?.add('trapped');
      if (near(gm, x, z, 25)) gm.toast(`${e.o.name === 'Entidade' ? 'Alguma coisa' : e.o.name} caiu na armadilha!`, 3);
      return;
    }
    const p = gm.player;
    if (!near(gm, x, z, 0.3) || feet(gm) > 0.14 || p.hidden || p.snared || gm.creative.noclip) return;
    snap();
    t.held = true;
    p.snared = true;
    hurt(gm, { energy: 0.12, sanity: 0.05, shake: 1, red: 0.9, noise: 18, msg: 'Uma armadilha de urso! Aperte E várias vezes para abrir.' });
    tip(gm, 'tipBear', 'Armadilha de urso: dentes de ferro no chão. Desarme com E e leve com você: no caminho de uma entidade, prende por uns segundos.');
  };
  (level.traps ||= []).push(t);
  return null;
}

/** Espalha as armadilhas do bioma (game/level/build.js, depois da decoração). */
export function addTraps(ctx, dist) {
  const cfg = ctx.biome.traps;
  const { level, maze } = ctx;
  level.traps ||= [];
  if (cfg && !ctx.preview) {
    const rng = mulberry32(level.seed ^ 0x7ab5);
    const free = ctx.openCells.filter((c) => {
      const i = c.y * maze.W + c.x;
      return !ctx.isReserved(c.x, c.y) && dist[i] >= 4 && !maze.seam?.[i] && !(ctx.floorY && ctx.floorY[i] < -0.05);
    });
    for (const [kind, [a, b]] of Object.entries(cfg)) {
      let n = a + Math.floor(rng() * (b - a + 1));
      for (let tries = 0; n > 0 && tries < 60 && free.length; tries++) {
        const c = free.splice(Math.floor(rng() * free.length), 1)[0];
        const cc = ctx.cellCenter(c.x, c.y);
        if (ctx.collision.overlaps(cc.x, cc.z, 0.45)) continue;
        const before = level.traps.length;
        const t = BUILD[kind]?.(ctx, c, rng);
        if (t) level.traps.push(Object.assign(t, { kind, x: cc.x, z: cc.z }));
        if (level.traps.length === before) continue;
        ctx.reserve(c.x, c.y);
        n--;
      }
    }
  }
  level.updates.push((dt, game) => {
    if (game.state === 'playing') for (const t of level.traps) t.update?.(dt, game);
  });
}

/** Alarme de carro: chame com a posição do carro (decoradores). */
export function carAlarm(level, x, z, r = 1.7) {
  let cool = 0;
  let left = 0;
  let snd = null;
  level.traps ||= [];
  level.loops.push({ stop: () => snd?.stop() });
  level.traps.push({
    update: (dt, game) => {
      cool -= dt;
      if (left > 0) {
        left -= dt;
        if (Math.floor(left * 0.7) !== Math.floor((left + dt) * 0.7)) game.makeNoise(x, z, 30);
        return;
      }
      if (cool > 0 || !near(game, x, z, r) || (game.player.crouching && game.player.speed < 1.4)) return;
      cool = 60;
      left = 9;
      snd = game.audio.carAlarm({ x, z }, 9);
      game.makeNoise(x, z, 30);
      game.toast('O alarme do carro dispara!', 2.5);
      tip(game, 'tipCar', 'Alguns carros ainda têm alarme. Passe longe, ou agachado.');
    },
  });
}
