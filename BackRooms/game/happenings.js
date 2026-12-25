// =============================================================================
// game/happenings.js — Eventos com começo, meio e fim (somados aos sustos rápidos de
// game/events.js). Cada um devolve { t, update(dt), end() } ou nada, se não couber
// agora; o EventDirector guarda os que estão vivos e encerra todos ao trocar de nível.
//   mimicry      no escuro, a voz de um amigo chama de onde ninguém está
//   deepCall     um chamado de baixo d'água
//   tremor       tudo treme, cai poeira, pedra solta se solta
//   ratRun       ratos passam correndo; atrás deles vem aquilo de que fugiam
//   fogBank      a neblina fecha, com gente andando dentro
//   bloodMoon    lua de sangue: as entidades enxergam e ouvem mais
//   payphone     um telefone toca. Atender é escolha sua
//   procession   uma fila de Sem-Rosto atravessa o lugar sem olhar para você
//   broadcast    transmissão da M.E.G.: avisa do que vai acontecer
//   supply       uma caixa atravessa o teto
//   blackoutWave o Apagão: as luzes morrem em onda e demoram a voltar
//   double       alguém com a sua roupa, no fim do corredor, imitando você
//   inversion    o mundo vira de cabeça para baixo por alguns segundos
// Evento novo: uma função aqui + o nome em BIOMES[id].events.
// =============================================================================
import { voiceBusy } from './voice/turn.js';
import * as THREE from 'three';
import * as P from './props/index.js';
import { figure } from './scares.js';
import { RatSwarm } from './rats.js';
import { makeFaceling } from './facelings.js';
import { createRig } from './models.js';
import { ITEMS } from './items.js';
import { settings } from './settings.js';
import { WATCH, CHAT } from './party/lines.js';
import { RADIO, PHONE, BEARINGS } from './npc/lines.js';
import { bearing } from './npc/express.js';
import { findPath, worldToCell, cellCenter, bfs } from '../engine/maze.js';
import { bodyLayer } from './npc/body-layer.js';

const pick = (l) => l[Math.floor(Math.random() * l.length)];
const R = (a, b) => a + Math.random() * (b - a);
const ss = THREE.MathUtils.smoothstep;
const _f = new THREE.Vector3();

/** Ponto livre a `d` m do jogador; ahead = na frente, com linha de visão. */
function spot(g, level, min, max, { ahead = false, see = null, r = 0.4 } = {}) {
  const p = g.player.pos;
  const base = Math.atan2(g.camera.getWorldDirection(_f).x, _f.z);
  for (let i = 0; i < 40; i++) {
    const a = ahead ? base + R(-0.5, 0.5) : Math.random() * 6.283;
    const d = R(min, max);
    const x = p.x + Math.sin(a) * d;
    const z = p.z + Math.cos(a) * d;
    const s = level.maze.cell;
    if (x < s * 0.3 || z < s * 0.3 || x > (level.maze.W - 0.3) * s || z > (level.maze.H - 0.3) * s) continue;
    const c = worldToCell(level.maze, x, z);
    const k = c.y * level.maze.W + c.x;
    if (level.maze.solid[k] || level.maze.sealed?.[k] || level.floorAt(x, z) < -0.05 || level.collision.overlaps(x, z, r)) continue;
    const blocked = level.collision.segmentBlocked(p.x, p.z, x, z);
    if (see !== null && see === blocked) continue;
    return { x, z, a };
  }
  return null;
}

function drop(level, o) {
  level.group.remove(o);
  o.traverse((m) => {
    if (m.geometry && !m.geometry.userData.keep && !Object.values(P.UNIT).includes(m.geometry)) m.geometry.dispose();
  });
}

const unhook = (level, it) => {
  const i = level.interactables.indexOf(it);
  if (i >= 0) level.interactables.splice(i, 1);
};

export const HAPPEN = {
  mimicry(g, level) {
    const friends = g.party.members.map((m) => m.char).filter((c) => WATCH && !c.recruit);
    const char = friends.length ? pick(friends) : null;
    const s = spot(g, level, 6, 11);
    if (!s || !char || voiceBusy()) return null;
    const text = pick([WATCH.lost, CHAT[char.id] || CHAT._].flat(2).filter((t) => typeof t === 'string' && !/[({]/.test(t)));
    if (!text) return null;
    g.voice.say({ name: `~${char.name}`, char }, text, { pos: { x: s.x, y: 1.5, z: s.z }, wet: 0.5, rate: 0.95, fill: false });
    g.player.sanity = Math.max(0, g.player.sanity - 0.03);
    if (!g.flags.mimicHint) {
      g.flags.mimicHint = true;
      g.flags.journalTips.add('No Nível 6 há quem imite vozes. O seu grupo anda perto de você: voz que vem de longe não é ninguém.');
    }
    return null;
  },

  deepCall(g, level) {
    const s = spot(g, level, 14, 22) || { x: g.player.pos.x, z: g.player.pos.z + 16 };
    const em = g.audio.createEmitter(s.x, -2, s.z, 8, 0.8);
    g.audio.creatureVoice?.(em, 'leviathan', false);
    return { t: 5, end: () => em?.disconnect?.() };
  },

  tremor(g, level) {
    g.audio.rumble?.(1);
    const mat = new THREE.SpriteMaterial({ map: g.sprite, color: 0x8a7f6c, transparent: true, opacity: 0.3, depthWrite: false });
    const list = [];
    const H = level.maze.height;
    for (let i = 0; i < 26; i++) {
      const s = new THREE.Sprite(mat);
      const p = g.player.pos;
      s.position.set(p.x + R(-6, 6), H - 0.1, p.z + R(-6, 6));
      s.scale.setScalar(R(0.2, 0.7));
      s.visible = false;
      level.group.add(s);
      list.push({ s, d: R(0, 2.6), v: R(0.8, 2) });
    }
    for (const t of level.traps || []) if (t.state === 0 && Math.random() < 0.45) t.quake = R(0.5, 2.8);
    let T = 0;
    g.player.sanity = Math.max(0, g.player.sanity - 0.03);
    return {
      t: 5.5,
      update(dt) {
        T += dt;
        const k = ss(T, 0, 0.6) * (1 - ss(T, 2.6, 4));
        g.shake = Math.max(g.shake || 0, k * 0.55);
        for (const o of list) {
          if (T < o.d) continue;
          o.s.visible = o.s.position.y > 0.1;
          o.s.position.y -= o.v * dt;
          o.s.scale.addScalar(dt * 0.3);
        }
        mat.opacity = 0.3 * (1 - ss(T, 3, 5.4));
        for (const t of level.traps || []) if (t.quake && T > t.quake) (t.quake = 0), t.state === 0 && ((t.state = 1), (t.T = 0.5));
        if (Math.random() < dt * 5 * k) for (const f of level.fixtures) if (Math.random() < 0.2 && !f.own) (f.forceUntil = 0.12), (f.forceLevel = 0.1);
      },
      end() {
        list.forEach((o) => level.group.remove(o.s));
        mat.dispose();
      },
    };
  },

  ratRun(g, level) {
    const s = spot(g, level, 9, 13);
    if (!s) return null;
    const sw = new RatSwarm(g, level, s.x, s.z, 14);
    const p = g.player.pos;
    const d = Math.hypot(p.x - s.x, p.z - s.z);
    sw.stampede(p.x + ((p.x - s.x) / d) * 12, p.z + ((p.z - s.z) / d) * 12);
    g.audio.squeak({ x: s.x, y: 0.2, z: s.z });
    let done = false;
    let T = 0;
    return {
      t: 14,
      update(dt) {
        T += dt;
        if (T < 4 || done) return;
        done = true;
        // de que eles fugiam
        const e = level.entities.find((o) => o.active && !o.harmless && o.state === 'patrol' && !o.o.freezeWhenSeen && !o.o.aquatic);
        if (!e) return;
        e.pos.set(s.x, 0, s.z);
        e._goCheck(p.x, p.z);
        g.flags.journalTips.add('Quando os ratos passam correndo, olhe para o lado de onde eles vieram.');
      },
    };
  },

  fogBank(g, level) {
    const color = level.biome.fog.color;
    const figs = [];
    let T = 0;
    let next = 6;
    g.toast('A neblina está fechando.', 3);
    return {
      t: 44,
      update(dt) {
        T += dt;
        const k = ss(T, 0, 7) * (1 - ss(T, 35, 44));
        g.atmosphere.mood('neblina', k, { fog: color, density: 2.7 });
        next -= dt;
        if (next <= 0 && figs.length < 3 && k > 0.7) {
          next = R(5, 9);
          const s = spot(g, level, 9, 13, { ahead: true, see: true });
          if (s) {
            const f = figure(false);
            f.mats[0].fog = true;
            f.g.position.set(s.x, 0, s.z);
            level.group.add(f.g);
            const a = s.a + (Math.random() < 0.5 ? 1.57 : -1.57);
            f.g.rotation.y = a;
            figs.push({ f, a, age: 0 });
          }
        }
        for (const o of figs) {
          o.age += dt;
          const q = o.f.g.position;
          q.x += Math.sin(o.a) * dt * 0.8;
          q.z += Math.cos(o.a) * dt * 0.8;
          q.y = Math.abs(Math.sin(o.age * 4.5)) * 0.05;
          o.f.mats[0].opacity = Math.min(0.9, o.age) * (1 - ss(o.age, 7, 9)) * ss(q.distanceTo(g.player.pos), 4.5, 7);
        }
      },
      end() {
        g.atmosphere.mood('neblina', 0);
        for (const o of figs) (drop(level, o.f.g), o.f.mats.forEach((m) => m.dispose()));
      },
    };
  },

  bloodMoon(g, level) {
    if (!level.biome.outdoor && level.id !== 'suburbs') return null;
    g.toast('O céu fica vermelho. Fique parado, ou longe de tudo o que respira.', 5);
    g.audio.drama?.();
    g.audio.playSample?.('drama', { gain: 0.5 });
    const boosted = level.entities.map((e) => [e, e.o.sight, e.o.hearing]);
    for (const [e] of boosted) (e.o.sight *= 1.35), (e.o.hearing *= 1.35);
    let T = 0;
    g.stats?.add('moons');
    return {
      t: 58,
      update(dt) {
        T += dt;
        const k = ss(T, 0, 5) * (1 - ss(T, 50, 58));
        g.atmosphere.mood('lua', k, { fog: 0x4a0d08, sky: 0xff4a2a, ground: 0x2a0503, hemi: 0.8, density: 1.25 });
        if (level.sky) level.sky.uniforms.uTint.value.setRGB(1 - k * 0.35, 1 - k * 0.86, 1 - k * 0.9);
        g.player.sanity = Math.max(0.03, g.player.sanity - dt * 0.0035 * k);
      },
      end() {
        g.atmosphere.mood('lua', 0);
        level.sky?.uniforms.uTint.value.setRGB(1, 1, 1);
        for (const [e, s, h] of boosted) (e.o.sight = s), (e.o.hearing = h);
      },
    };
  },

  payphone(g, level) {
    const s = spot(g, level, 9, 17, { r: 0.6 });
    if (!s) return null;
    const grp = new THREE.Group();
    const M = level.M;
    const add = (geo, mat, x, y, z, sx, sy, sz, rx = 0) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.scale.set(sx, sy, sz);
      m.rotation.x = rx;
      m.castShadow = true;
      grp.add(m);
      return m;
    };
    add(P.UNIT.cyl, M.darkMetal, 0, 0.6, 0, 0.05, 1.2, 0.05);
    add(P.UNIT.box, M.red, 0, 1.45, 0, 0.46, 0.66, 0.24);
    add(P.UNIT.box, M.chrome, 0.06, 1.42, 0.125, 0.26, 0.42, 0.02);
    const hs = add(P.UNIT.box, M.black, -0.16, 1.47, 0.15, 0.055, 0.26, 0.06);
    add(P.UNIT.box, M.red, 0, 1.85, 0.06, 0.6, 0.05, 0.42);
    const lamp = add(P.UNIT.sphere, M.bulbRed, 0, 1.92, 0.1, 0.03, 0.03, 0.03);
    grp.position.set(s.x, 0, s.z);
    grp.rotation.y = Math.atan2(g.player.pos.x - s.x, g.player.pos.z - s.z);
    level.group.add(grp);
    const glow = level.addGlow(s.x, s.z, { y: 1.8, color: 0xff5a40, mul: 0.4 });
    const at = new THREE.Vector3(s.x, 1.45, s.z);
    let ring = 0.3;
    let rings = 0;
    let answered = false;
    const it = {
      position: at,
      radius: 2.2,
      facing: 0.45,
      label: () => 'Atender o telefone',
      enabled: () => !answered,
      action: (gm) => {
        answered = true;
        hs.visible = false;
        gm.stats?.add('phones');
        const kinds = ['tip', 'me', 'gift', 'child', 'silence'];
        const k = pick(kinds);
        const line = pick(PHONE[k]);
        if (line) {
          const r = gm.voice.say({ name: 'Telefone', voiceId: 'f2', voiceRate: k === 'child' ? 1.16 : 0.98 }, line, { pos: at, fill: false });
          gm.ui.subtitle('Telefone', line, '#ff9a8a', Math.max(4, r.dur + 0.5), { voiced: true });
        } else gm.audio.breath();
        if (k === 'gift') {
          const q = spot(gm, level, 1.4, 2.6) || s;
          level.addPickup?.(pick(['almond_water', 'flare', 'record', 'glowstick', 'battery']), new THREE.Vector3(q.x, 0.01, q.z));
        } else if (k === 'tip') {
          const d = gm.hubDoors.find((h) => h.lock?.type === 'code' && !gm.flags.knownCodes.has(h.num) && !gm.flags.unlockedHub.has(h.num) && gm.flags.codes[h.num]);
          if (d) {
            gm.flags.knownCodes.add(d.num);
            gm.flags.journalTips.add(`Código da porta ${d.num} do Hub: ${gm.flags.codes[d.num]} (ditado por telefone)`);
            setTimeout(() => gm.toast(`A voz dita quatro números: ${gm.flags.codes[d.num].split('').join(' ')}. Porta ${d.num} do Hub.`, 7), 1500);
          }
        } else {
          gm.player.sanity = Math.max(0.03, gm.player.sanity - (k === 'silence' ? 0.03 : 0.07));
          if (k === 'silence') setTimeout(() => gm.audio.knock({ x: s.x, y: 1.5, z: s.z }), 2500);
        }
      },
    };
    level.interactables.push(it);
    return {
      t: 40,
      update(dt) {
        if (answered) return;
        ring -= dt;
        lamp.visible = ring > 2;
        if (ring > 0) return;
        ring = 3;
        rings++;
        g.audio.phoneRing(at);
        if (rings % 3 === 0) g.makeNoise(s.x, s.z, 14); // quem mais está ouvindo?
        if (rings === 2 && !g.flags.phoneHint) (g.flags.phoneHint = true), g.toast('Um telefone. Aqui.', 3);
      },
      end() {
        unhook(level, it);
        level.group.remove(grp);
        const i = level.fixtures.indexOf(glow);
        if (i >= 0) level.fixtures.splice(i, 1);
      },
    };
  },

  procession(g, level) {
    const { maze } = level;
    const pc = worldToCell(maze, g.player.pos.x, g.player.pos.z);
    const dist = bfs(maze, pc.x, pc.y);
    const want = Math.max(3, Math.round(24 / maze.cell));
    const far = [];
    for (let i = 0; i < dist.length; i++) if (dist[i] === want || dist[i] === want + 1) far.push({ x: i % maze.W, y: Math.floor(i / maze.W) });
    if (far.length < 2) return null;
    const a = pick(far);
    // sai do outro lado de você
    const b = far.sort((p, q) => Math.hypot(q.x - a.x, q.y - a.y) - Math.hypot(p.x - a.x, p.y - a.y))[0];
    const path = findPath(maze, a.x, a.y, b.x, b.y).map((c) => cellCenter(maze, c.x, c.y));
    if (path.length < 3) return null;
    const o = cellCenter(maze, a.x, a.y);
    const back = Math.atan2(o.x - path[0].x, o.z - path[0].z);
    const n = 5 + Math.floor(Math.random() * 4);
    const list = [];
    for (let i = 0; i < n; i++) {
      const q = { x: o.x + Math.sin(back) * i * 0.35, z: o.z + Math.cos(back) * i * 0.35 };
      level.collision.resolveCircle(q, 0.3);
      const f = makeFaceling(g, level, q.x, q.z, back + Math.PI, { walk: 1.15, route: path.map((c) => ({ ...c })) });
      f.group.visible = false;
      f.waitT = i * 1.05;
      const base = f.controller;
      f.controller = (dt, gm, lv, d) => {
        if (f.waitT > 0) {
          f.waitT -= dt;
          if (f.waitT <= 0) f.group.visible = true;
          return { moving: false };
        }
        return base(dt, gm, lv, d);
      };
      list.push(f);
    }
    g.audio.duckTo?.(0.2, 8, 1.5);
    if (!g.flags.procHint) (g.flags.procHint = true), g.flags.journalTips.add('Procissão: uma fila de Sem-Rosto. Não atravesse a fila e não chame nenhum pelo nome.');
    return {
      t: 60,
      update() {
        for (const f of list) if (f.route && !f.route.length && !f.leaving && f.pos.distanceTo(g.player.pos) > 6) f.leave();
      },
      end() {
        for (const f of list) {
          const i = level.npcs.indexOf(f);
          if (i >= 0) level.npcs.splice(i, 1);
          level.group.remove(f.group);
          f.dispose();
          f.dead = true;
        }
      },
    };
  },

  broadcast(g, level) {
    const say = (line) => {
      g.audio.radio?.({ x: g.player.pos.x, y: 1.5, z: g.player.pos.z }, 1.2);
      const r = g.voice.say({ name: 'Rádio', voiceId: 'm1', voiceRate: 1.02 }, line, { gain: 0.75, wet: 0.9, fill: false });
      g.ui.subtitle('Rádio M.E.G.', line, '#8fd0ff', Math.max(4, r.dur + 0.4), { voiced: true });
    };
    const e = level.entities.find((o) => o.active && !o.harmless);
    const kinds = ['calm'];
    if (level.biome.lights.style !== 'none') kinds.push('blackout', 'blackout');
    kinds.push('supply', 'supply');
    if (e) kinds.push('near');
    const k = pick(kinds);
    say(pick(RADIO[k]));
    let T = 0;
    let done = false;
    return {
      t: 26,
      update(dt) {
        T += dt;
        if (done) return;
        if (k === 'near' && T > 5) {
          done = true;
          g.toast(`${e.o.name === 'Entidade' ? 'Alguma coisa' : e.o.name}: ${bearing(g, e.pos)}, a uns ${Math.round(e.pos.distanceTo(g.player.pos) / 5) * 5} m.`, 5);
        } else if (k === 'blackout' && T > 20) {
          done = true;
          g.events.start('blackoutWave', level);
        } else if (k === 'supply' && T > 8) {
          done = true;
          g.events.start('supply', level);
        }
      },
    };
  },

  supply(g, level) {
    const s = spot(g, level, 5, 10, { see: true, ahead: true, r: 0.7 }) || spot(g, level, 4, 9, { r: 0.7 });
    if (!s) return null;
    const c = new THREE.Group();
    const M = level.M;
    const b = new THREE.Mesh(P.UNIT.box, M.crate);
    b.scale.set(0.8, 0.6, 0.6);
    b.position.y = 0.3;
    b.castShadow = true;
    const led = new THREE.Mesh(P.UNIT.sphere, M.bulbGreen);
    led.scale.setScalar(0.03);
    led.position.set(0.3, 0.62, 0.2);
    c.add(b, led);
    const H = level.maze.height;
    c.position.set(s.x, H, s.z);
    c.rotation.y = Math.random() * 3;
    level.group.add(c);
    let v = 0;
    let down = false;
    let open = false;
    const glow = level.addGlow(s.x, s.z, { y: 0.8, color: 0x7dffb0, mul: 0.3 });
    const loot = ['ration', 'almond_water', 'battery', 'flare', 'glowstick', 'cereal_bar', 'tape', 'rope', 'ammo'];
    const it = {
      position: new THREE.Vector3(s.x, 0.4, s.z),
      radius: 2.2,
      facing: 0.4,
      label: () => 'Abrir a caixa de suprimentos',
      enabled: () => down && !open,
      action: (gm) => {
        open = true;
        const got = {};
        for (let i = 0; i < 3; i++) {
          const id = pick(loot);
          got[id] = (got[id] || 0) + (ITEMS[id].pickup || 1);
        }
        for (const [id, n] of Object.entries(got)) gm.inventory.add(id, n);
        gm.audio.woodSnap({ x: s.x, y: 0.4, z: s.z });
        gm.toast(`Dentro: ${Object.entries(got).map(([id, n]) => `${n}× ${ITEMS[id].name}`).join(', ')}.`, 4);
        gm.stats?.add('crates');
        b.scale.y = 0.35;
        b.position.y = 0.175;
      },
    };
    level.interactables.push(it);
    g.audio.noclipWhoosh();
    return {
      t: 150,
      update(dt) {
        led.visible = level.uTime.value % 1 < 0.5;
        if (down) return;
        v += 16 * dt;
        c.position.y -= v * dt;
        c.rotation.x += dt * 1.2;
        if (c.position.y > 0) return;
        c.position.y = 0;
        c.rotation.x = 0;
        down = true;
        g.audio.impact();
        g.audio.woodSnap({ x: s.x, y: 0, z: s.z });
        g.makeNoise(s.x, s.z, 24);
        g.shake = Math.max(g.shake || 0, 0.4);
        level.collision.addBox({ ...P.aabb(s.x, s.z, 0.42, 0.42), top: 0.6, blocksSight: false });
        if (!g.flags.supplyHint) (g.flags.supplyHint = true), g.toast('Uma caixa atravessa o teto. O barulho foi enorme: seja rápido.', 4);
      },
      end() {
        unhook(level, it);
        const i = level.fixtures.indexOf(glow);
        if (i >= 0) level.fixtures.splice(i, 1);
      },
    };
  },

  blackoutWave(g, level) {
    if (level.biome.lights.style === 'none' || level.blackout > 0) return null;
    const p = g.player.pos;
    const a = Math.random() * 6.283;
    const list = level.fixtures.filter((f) => f.type !== 'dead' && !f.own).map((f) => ({ f, d: (f.x - p.x) * Math.sin(a) + (f.z - p.z) * Math.cos(a) }));
    list.sort((x, y) => x.d - y.d);
    const D0 = list[0]?.d ?? 0;
    const hold = R(20, 28);
    let T = 0;
    let i = 0;
    let snd = 0;
    let dark = false;
    g.toast('As luzes estão apagando. Uma depois da outra, na sua direção.', 4);
    return {
      t: 60,
      update(dt) {
        T += dt;
        const front = D0 + T * 16;
        // a luz geral cai com a onda; no escuro, fica o mínimo para enxergar vultos
        g.atmosphere.mood('apagao', dark ? 1 : i / Math.max(1, list.length), { hemi: 0.16 });
        while (i < list.length && list[i].d < front) {
          const o = list[i++];
          o.f.forceUntil = 60;
          o.f.forceLevel = 0;
          snd -= 1;
          if (snd <= 0 && Math.hypot(o.f.x - p.x, o.f.z - p.z) < 24) (snd = 3), g.audio.crackle({ x: o.f.x, y: o.f.y, z: o.f.z }, 0.7);
        }
        if (!dark && i >= list.length) {
          dark = true;
          T = 0;
          g.audio.powerDown();
          g.audio.duckTo?.(0.1, hold, 0.6);
          g.smiler.cool = Math.min(g.smiler.cool, 5); // ele gosta disto
        }
        if (dark && T > hold && this.t > 1) this.t = 0.01;
      },
      end() {
        g.atmosphere.mood('apagao', 0);
        for (const o of list) (o.f.forceUntil = 0.01 + Math.random() * 0.8), (o.f.forceLevel = 0);
        if (g.world.current === level) (g.audio.powerUp(), g.audio.fluorescentIgnite());
        g.stats?.add('blackouts');
      },
    };
  },

  double(g, level) {
    const s = spot(g, level, 11, 17, { ahead: true, see: true });
    if (!s) return null;
    const rig = createRig(g.party.controlled.model);
    if (!rig) return null;
    const agent = { pos: new THREE.Vector3(s.x, 0, s.z), yaw: Math.atan2(g.player.pos.x - s.x, g.player.pos.z - s.z), t: 0 };
    rig.root.position.copy(agent.pos);
    rig.root.rotation.y = agent.yaw;
    level.group.add(rig.root);
    g.audio.duckTo?.(0.15, 6, 0.8);
    let seen = 0;
    let gone = 0;
    let T = 0;
    return {
      t: 22,
      update(dt) {
        T += dt;
        const p = g.player;
        const d = agent.pos.distanceTo(p.pos);
        const look = g.camera.getWorldDirection(_f);
        const on = ((agent.pos.x - p.pos.x) * look.x + (agent.pos.z - p.pos.z) * look.z) / (d || 1) > 0.93 && !level.collision.segmentBlocked(p.pos.x, p.pos.z, agent.pos.x, agent.pos.z);
        if (on) seen += dt;
        // espelha o que você faz: anda quando você anda, vira quando você vira
        const v = p.speed;
        const a = Math.atan2(p.pos.x - agent.pos.x, p.pos.z - agent.pos.z);
        agent.yaw += Math.atan2(Math.sin(a - agent.yaw), Math.cos(a - agent.yaw)) * Math.min(1, dt * 5);
        if (v > 0.3) {
          const rel = Math.atan2(p.vel.x, p.vel.z) - (p.yaw + Math.PI);
          const m = agent.yaw - rel; // o seu "para a direita" é o dele, no espelho
          const q = { x: agent.pos.x + Math.sin(m) * v * dt * 0.9, z: agent.pos.z + Math.cos(m) * v * dt * 0.9 };
          level.collision.resolveCircle(q, 0.3);
          agent.pos.x = q.x;
          agent.pos.z = q.z;
          rig.play(v > 3.2 ? 'run' : 'walk', { fade: 0.2, timeScale: 1 });
        } else if (seen > 2.4 && rig.has('wave')) rig.play('wave', { fade: 0.3 });
        else rig.play(p.crouching ? 'crouch' : 'idle', { fade: 0.3 });
        rig.root.position.copy(agent.pos);
        rig.root.rotation.y = agent.yaw;
        rig.update(dt);
        bodyLayer(agent, rig, dt, {});
        if (!gone && (d < 5.5 || seen > 4.5 || p.flashOn && on && seen > 3)) {
          gone = 0.18;
          g.audio.glitchHit();
          g.postfx.uniforms.uGlitch.value = 0.8;
          g.player.sanity = Math.max(0.03, g.player.sanity - 0.07);
          g.stats?.add('doubles');
          g.toast(d < 5.5 ? 'Era você. Por trás do visor não havia nada.' : 'Ele acenou primeiro.', 3.5);
        }
        if (gone) {
          gone -= dt;
          rig.root.visible = Math.random() < 0.5;
          if (gone <= 0.02) this.t = 0;
        }
      },
      end() {
        level.group.remove(rig.root);
        rig.dispose();
      },
    };
  },

  inversion(g) {
    const p = g.player;
    if (p.thirdPerson || p.hidden || p.swimming) return null;
    const full = settings.bob > 0.3 && settings.flashes ? Math.PI : 0.35; // Opções: menos balanço = só uma inclinada
    const dir = Math.random() < 0.5 ? 1 : -1;
    g.audio.noclipWhoosh();
    let T = 0;
    return {
      t: 9,
      update(dt) {
        T += dt;
        p.tilt = full * dir * ss(T, 0, 1.8) * (1 - ss(T, 6.6, 8.6));
        if (T > 1.5 && T - dt <= 1.5) (g.audio.rumble?.(0.6), g.toast('O chão continua embaixo dos seus pés. É o resto que virou.', 3.5));
        p.sanity = Math.max(0.03, p.sanity - dt * 0.006);
      },
      end() {
        p.tilt = 0;
      },
    };
  },
};

export const HAPPEN_IDS = Object.keys(HAPPEN);
void BEARINGS;
