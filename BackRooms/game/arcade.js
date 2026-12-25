// =============================================================================
// game/arcade.js — O fliperama do Nível 40:
//   openCabinet(game)       a máquina "FIO": você é um ponto que solta um fio pelo
//                           labirinto; junte amêndoas, não cruze o próprio fio, ache a
//                           porta. Setas/WASD, toque ou deslize. Pontos viram fichas.
//   makePat(game, level…)   Pat, o atendente: quatro braços, um crachá, muita
//                           paciência. Troca fichas por prêmios.
// Fichas e recorde ficam em game.flags (tickets, arcadeBest) e vão no save.
// =============================================================================
import * as THREE from 'three';
import { createNPC } from './npc/index.js';
import { ITEMS } from './items.js';
import { Limb } from './creatures/kit.js';
import { PAT } from './npc/lines.js';

const W = 24;
const H = 15;
const C = 20; // px por casa
const PRIZES = { cereal_bar: 5, glowstick: 6, sunflower_seeds: 9, rope: 9, flare: 11, tape: 7, bear_trap: 18, bat: 22, key_hub_37: 45 };
const DIR = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] };

export class Cabinet {
  constructor(game, onEnd) {
    this.game = game;
    this.onEnd = onEnd;
    this.score = 0;
    this.level = 0;
    this.over = 0;
    this.next();
  }

  next() {
    this.level++;
    this.dir = [1, 0];
    this.want = null;
    this.body = [[3, 7], [2, 7], [1, 7]];
    this.grow = 2;
    this.t = 0;
    this.left = 5 + this.level;
    this.door = null;
    // paredes: blocos soltos, cada vez mais
    this.walls = new Set();
    for (let i = 0; i < 3 + this.level * 2; i++) {
      const x = 6 + Math.floor(Math.random() * (W - 9));
      const y = 1 + Math.floor(Math.random() * (H - 3));
      const v = Math.random() < 0.5;
      for (let k = 0; k < 2 + Math.floor(Math.random() * 3); k++) {
        const p = v ? [x, y + k] : [x + k, y];
        if (p[0] < W && p[1] < H && p[1] !== 7) this.walls.add(p.join());
      }
    }
    // da fase 3 em diante, alguma coisa anda atrás de você
    this.foe = this.level >= 3 ? [W - 2, 1] : null;
    this.drop();
  }

  free(x, y) {
    return x >= 0 && y >= 0 && x < W && y < H && !this.walls.has(`${x},${y}`) && !this.body.some((b) => b[0] === x && b[1] === y);
  }

  drop() {
    let p;
    do p = [Math.floor(Math.random() * W), Math.floor(Math.random() * H)];
    while (!this.free(...p));
    if (this.left > 0) this.food = p;
    else (this.food = null), (this.door = p);
  }

  turn(d) {
    if (d && !(d[0] === -this.dir[0] && d[1] === -this.dir[1])) this.want = d;
  }

  tick(dt) {
    if (this.over) return void (this.over += dt);
    this.t += dt;
    const pace = Math.max(0.07, 0.15 - this.level * 0.012);
    if (this.t < pace) return;
    this.t -= pace;
    if (this.want) (this.dir = this.want), (this.want = null);
    const [hx, hy] = this.body[0];
    const n = [hx + this.dir[0], hy + this.dir[1]];
    const a = this.game.audio;
    if (!this.free(...n) || (this.foe && this.foe[0] === n[0] && this.foe[1] === n[1])) return this.end();
    this.body.unshift(n);
    if (this.grow > 0) this.grow--;
    else this.body.pop();
    if (this.food && n[0] === this.food[0] && n[1] === this.food[1]) {
      this.score += 3 + this.level;
      this.grow += 3;
      this.left--;
      a.arcadeBlip?.(null, 0);
      this.drop();
    } else if (this.door && n[0] === this.door[0] && n[1] === this.door[1]) {
      this.score += 12 * this.level;
      a.arcadeBlip?.(null, 2);
      return this.next();
    }
    if (this.foe && ++this.fk % 3 === 0) {
      const [fx, fy] = this.foe;
      const dx = Math.sign(n[0] - fx);
      const dy = Math.sign(n[1] - fy);
      const s = Math.abs(n[0] - fx) > Math.abs(n[1] - fy) ? [[dx, 0], [0, dy]] : [[0, dy], [dx, 0]];
      const m = s.find(([x, y]) => (x || y) && !this.walls.has(`${fx + x},${fy + y}`));
      if (m) this.foe = [fx + m[0], fy + m[1]];
      if (this.foe[0] === n[0] && this.foe[1] === n[1]) this.end();
    }
  }
  fk = 0;

  end() {
    this.over = 0.001;
    this.game.audio.arcadeBlip?.(null, 1);
    this.onEnd(this.score, this.level);
  }

  draw(k) {
    const T = performance.now() / 1000;
    k.fillStyle = '#120f04';
    k.fillRect(0, 0, W * C, H * C);
    k.fillStyle = '#2b260f';
    for (let y = 0; y < H; y++) for (let x = y % 2; x < W; x += 2) k.fillRect(x * C, y * C, C, C);
    k.fillStyle = '#c9b65a';
    for (const w of this.walls) {
      const [x, y] = w.split(',');
      k.fillRect(x * C, y * C, C, C);
      k.fillStyle = '#a18f3d';
      k.fillRect(x * C, y * C + C - 5, C, 5);
      k.fillStyle = '#c9b65a';
    }
    // o fio
    k.strokeStyle = '#ffe26a';
    k.lineWidth = 6;
    k.lineJoin = k.lineCap = 'round';
    k.beginPath();
    this.body.forEach(([x, y], i) => k[i ? 'lineTo' : 'moveTo'](x * C + C / 2, y * C + C / 2));
    k.stroke();
    const [hx, hy] = this.body[0];
    k.fillStyle = '#fff6cf';
    k.beginPath();
    k.arc(hx * C + C / 2, hy * C + C / 2, 8, 0, 7);
    k.fill();
    if (this.food) {
      k.fillStyle = '#f3eedb';
      k.beginPath();
      k.ellipse(this.food[0] * C + C / 2, this.food[1] * C + C / 2, 5, 8 + Math.sin(T * 6), 0.4, 0, 7);
      k.fill();
    }
    if (this.door) {
      const [x, y] = this.door;
      k.fillStyle = Math.sin(T * 9) > 0 ? '#5affc0' : '#2a8a68';
      k.fillRect(x * C + 3, y * C, C - 6, C);
      k.fillStyle = '#120f04';
      k.fillRect(x * C + C - 8, y * C + C / 2, 3, 3);
    }
    if (this.foe) {
      const [x, y] = this.foe;
      k.fillStyle = '#000';
      k.fillRect(x * C + 4, y * C - 4, C - 8, C + 4);
      k.fillStyle = '#ff4030';
      k.fillRect(x * C + 6, y * C + 2, 3, 3);
      k.fillRect(x * C + 11, y * C + 2, 3, 3);
    }
    k.fillStyle = 'rgba(0,0,0,0.22)';
    for (let y = 0; y < H * C; y += 3) k.fillRect(0, y, W * C, 1);
    if (this.over) {
      k.fillStyle = 'rgba(8,6,0,0.75)';
      k.fillRect(0, 0, W * C, H * C);
      k.textAlign = 'center';
      k.fillStyle = '#ffe26a';
      k.font = '700 34px "Courier New", monospace';
      // depois da fase 4 o jogo pergunta uma coisa
      k.fillText(this.level >= 4 ? 'POR QUÊ?' : 'FIM DO FIO', (W * C) / 2, H * C * 0.45);
      k.font = '18px "Courier New", monospace';
      k.fillText(`${this.score} pontos · fase ${this.level}`, (W * C) / 2, H * C * 0.6);
    }
  }
}

let run = null;

/** Abre a máquina (janela da interface). */
export function openCabinet(game) {
  const ui = game.ui;
  const best = game.flags.arcadeBest || 0;
  ui._open(
    'arcade',
    `<h3>FIO <small class="muted">recorde ${best}</small></h3>
     <canvas id="arc" width="${W * C}" height="${H * C}"></canvas>
     <p class="muted" id="arc-msg">Setas ou WASD. Junte as amêndoas, ache a porta, não cruze o seu fio.</p>
     <div class="row"><button data-act="arcade-again">Jogar de novo</button><button data-act="close">Sair</button></div>`,
    'panel arcade'
  );
  const cv = document.getElementById('arc');
  const k = cv.getContext('2d');
  const start = () => {
    run = {
      c: new Cabinet(game, (score, lvl) => {
        const tix = Math.floor(score / 6);
        game.flags.tickets = (game.flags.tickets || 0) + tix;
        if (score > (game.flags.arcadeBest || 0)) game.flags.arcadeBest = score;
        if (lvl >= 4) game.stats?.add('arcadeWhy');
        const el = document.getElementById('arc-msg');
        if (el) el.textContent = `A máquina cospe ${tix} ficha${tix === 1 ? '' : 's'}. Você tem ${game.flags.tickets}. ${tix ? 'O balcão troca.' : ''}`;
      }),
    };
  };
  start();
  ui.arcadeStart = start;
  // toque: desliza ou toca na direção
  let p0 = null;
  cv.addEventListener('pointerdown', (e) => (p0 = [e.clientX, e.clientY]));
  cv.addEventListener('pointerup', (e) => {
    if (!p0 || !run) return;
    let dx = e.clientX - p0[0];
    let dy = e.clientY - p0[1];
    if (Math.hypot(dx, dy) < 14) {
      const r = cv.getBoundingClientRect();
      const [hx, hy] = run.c.body[0];
      dx = (e.clientX - r.left) / r.width - (hx + 0.5) / W;
      dy = ((e.clientY - r.top) / r.height - (hy + 0.5) / H) * (H / W);
    }
    run.c.turn(Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]);
  });
  let last = performance.now();
  const loop = (now) => {
    if (ui.kind !== 'arcade' || !cv.isConnected) return void (run = null);
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    run.c.tick(dt);
    run.c.draw(k);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

/** Teclas da máquina (ui/input.js). */
export function arcadeKey(code) {
  if (run && DIR[code]) run.c.turn(DIR[code]);
  return !!DIR[code];
}

// ---------------------------------------------------------------------------
// Pat
// ---------------------------------------------------------------------------
export function makePat(game, level, x, z, yaw) {
  const npc = createNPC('host', { name: 'Pat', faction: 'none', avatar: 'rb:Male_Adult_14' }, game);
  npc.faction = 'none';
  npc.immortal = true;
  npc.faceless = false;
  npc.voiceId = 'm2';
  npc.voiceRate = 1.07;
  npc.roleLabel = 'atendente';
  npc.faceMood = { smile: 0.6 };
  npc.place(x, z, yaw);
  npc.controller = () => ({ moving: false });
  const rig = npc.model.rig;
  const arms = [];
  if (rig) {
    // o segundo par: a mesma camisa e luvas brancas
    const shirt = new THREE.MeshStandardMaterial({ color: 0xb4aea4, roughness: 0.9 });
    const glove = new THREE.MeshStandardMaterial({ color: 0xefeadb, roughness: 0.7 });
    npc.model.mats.push(shirt, glove);
    for (const s of [-1, 1]) {
      const l = new Limb({ a: 0.29, b: 0.27, r: [0.062, 0.052, 0.045, 0.042, 0.034], mat: shirt });
      const h = new THREE.Mesh(new THREE.SphereGeometry(0.052, 14, 10).scale(0.8, 1.25, 0.6).translate(0, -0.05, 0), glove);
      l.end.add(h);
      l.mesh.position.set(s * 0.16, 1.2, 0);
      rig.root.add(l.mesh);
      npc.model.mats.push({ dispose: () => (l.dispose(), h.geometry.dispose()) });
      arms.push({ l, s });
    }
  }
  const t = new THREE.Vector3();
  const pole = new THREE.Vector3();
  const upd = npc.update.bind(npc);
  const pose = () => {
    const T = npc.t;
    for (const { l, s } of arms) {
      // enxuga um copo que não existe / apoia no balcão
      if (s > 0) t.set(0.12 + Math.sin(T * 3.1) * 0.05, 1.08 + Math.cos(T * 3.1) * 0.03, 0.34);
      else t.set(-0.3, 0.98, 0.3 + Math.sin(T * 0.7) * 0.03);
      l.solve(t, pole.set(s, -0.6, -0.4));
    }
  };
  npc.update = (dt, g, lvl) => (upd(dt, g, lvl), pose());
  const talk = npc.tickDialogue.bind(npc);
  npc.tickDialogue = (dt) => (talk(dt), pose());

  const bye = { label: 'Até mais, Pat.', tone: 'leave', run: () => null };
  const tix = () => game.flags.tickets || 0;
  const pick = (l) => l[Math.floor(Math.random() * l.length)];
  const shop = (msg) => ({
    text: `${msg || PAT.shop}\n\n(Você tem ${tix()} ficha${tix() === 1 ? '' : 's'}.)`,
    options: [
      ...Object.entries(PRIZES).map(([id, n]) => ({
        label: `${ITEMS[id].name}: ${n} fichas`,
        say: '',
        tone: 'trade',
        run: () => {
          if (tix() < n && !game.creative.freeShopping) return shop(PAT.poor);
          game.flags.tickets = Math.max(0, tix() - n);
          game.inventory.add(id, ITEMS[id].pickup || 1);
          game.audio.coins();
          game.stats?.add('prizes');
          return shop(PAT.sold);
        },
      })),
      { label: 'Voltar', run: () => root(true) },
    ],
  });
  const root = (again) => ({
    text: again ? PAT.again : pick(PAT.hello),
    mood: 'happy',
    options: [
      { label: 'O que dá para trocar aqui?', tone: 'trade', run: () => shop() },
      { label: 'Que lugar é este?', run: () => ({ text: PAT.place, options: [{ label: 'Voltar', run: () => root(true) }, bye] }) },
      { label: 'Quem são os outros clientes?', run: () => ({ text: PAT.others, mood: 'scared', options: [{ label: 'Voltar', run: () => root(true) }, bye] }) },
      { label: 'Você tem… quatro braços.', run: () => ({ text: PAT.arms, options: [{ label: 'Voltar', run: () => root(true) }, bye] }) },
      ...(game.flags.patSlice === undefined || game.time() - game.flags.patSlice > 600
        ? [{ label: 'Sobrou pizza?', tone: 'gift', run: () => {
            game.flags.patSlice = game.time();
            game.player.energy = Math.min(1, game.player.energy + 0.4);
            game.audio.eat();
            return { text: PAT.pizza, mood: 'happy', options: [{ label: 'Voltar', run: () => root(true) }, bye] };
          } }]
        : []),
      bye,
    ],
  });
  npc.dialogue = () => root(false);
  npc.byeLine = () => pick(PAT.bye);
  level.group.add(npc.group);
  level.npcs.push(npc);
  level.interactables.push(npc.interactable);
  return npc;
}
