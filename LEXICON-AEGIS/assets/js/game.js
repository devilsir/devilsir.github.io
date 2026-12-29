(function () {
  'use strict';
  const S = window.LexiconScenery, F = window.LexiconFigures, L = window.LexiconLevels, audio = window.LexiconAudio, edu = window.LexiconEducation;
  const { W, H } = S, FLOOR = L.FLOOR, TAU = Math.PI * 2;
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const hit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  const rand = (min, max) => min + Math.random() * (max - min);
  const toward = (v, target, step) => v < target ? Math.min(target, v + step) : Math.max(target, v - step);
  const settings = () => window.LexiconStorage.state.settings;

  const ALIASES = Object.freeze({
    left: ['ArrowLeft', 'KeyA'], right: ['ArrowRight', 'KeyD'], jump: ['Space', 'ArrowUp', 'KeyW'], dash: ['ShiftLeft', 'ShiftRight', 'KeyK'],
    fire: ['KeyJ', 'KeyX'], interact: ['KeyE', 'ArrowDown', 'KeyS'], pause: ['Escape', 'KeyP']
  });
  const ACTIONS = Object.keys(ALIASES);
  const UPGRADES = [
    { key: 'speed', max: 3, title: 'Passo leve', detail: 'você corre mais rápido' },
    { key: 'multishot', max: 2, title: 'Pena dupla', detail: 'um traço a mais por disparo' },
    { key: 'jump', max: 3, title: 'Salto alto', detail: 'seus pulos sobem mais' },
    { key: 'dash', max: 3, title: 'Impulso', detail: 'o dash recarrega antes' },
    { key: 'charge', max: 3, title: 'Tinta densa', detail: 'seus disparos ficam mais fortes' },
    { key: 'air', max: 2, title: 'Asas', detail: 'mais um pulo no ar' }
  ];
  const BOSS_KIND = { 6: 'house', 7: 'echo', 8: 'chrono', 9: 'paradox' };
  const BODY = [{ w: 44, h: 44, hp: 3 }, { w: 38, h: 78, hp: 4 }, { w: 46, h: 40, hp: 2 }];
  const RUNNING = ['playing', 'arena', 'boss'];

  class LexiconGame {
    constructor(canvas, hooks = {}) {
      this.canvas = canvas; this.ctx = canvas.getContext('2d', { alpha: false }); this.hooks = hooks;
      this.running = false; this.raf = 0; this.last = 0; this.player = null; this.mode = 'idle'; this.run = 0; this.cameraX = 0; this.scale = 0;
      this.keys = new Set(); this.pressed = new Set(); this.touch = {}; this.touchUsed = window.LexiconAccessibility.coarsePointer();
      this.pointer = { down: false, over: false, id: null, cx: 0, cy: 0, x: 0, y: 0 };
      const on = (target, type, fn) => target.addEventListener(type, fn);
      on(window, 'keydown', e => this.onKeyDown(e)); on(window, 'keyup', e => this.onKeyUp(e));
      on(window, 'blur', () => this.interrupt()); on(document, 'visibilitychange', () => { if (document.hidden) this.interrupt(); });
      on(window, 'resize', () => { if (this.running) this.fit(); });
      on(canvas, 'pointerdown', e => this.onPointerDown(e)); on(window, 'pointermove', e => this.onPointerMove(e)); on(window, 'pointerup', e => this.onPointerUp(e)); on(canvas, 'pointercancel', e => this.onPointerUp(e, true)); on(canvas, 'contextmenu', e => e.preventDefault());
      this.loop = this.loop.bind(this);
    }

    /* ---------- entrada ---------- */
    // Uma tecla remapeada para outra ação deixa de valer como atalho alternativo desta.
    codes(action) {
      const map = settings().keymap || {}, own = map[action] || ALIASES[action][0];
      return [own, ...ALIASES[action].filter(code => code !== own && !ACTIONS.some(a => a !== action && map[a] === code))];
    }
    matches(action, code) { return this.codes(action).includes(code); }
    listening() { return this.running && !edu.challengeOpen && !this.hooks.isBlocked?.(); }
    held(action) { return this.codes(action).some(code => this.keys.has(code)) || !!this.touch[action]; }
    just(action) { let found = false; for (const code of this.codes(action)) if (this.pressed.delete(code)) found = true; if (this.touch[action + 'Now']) { this.touch[action + 'Now'] = false; found = true; } return found; }
    clearInput() { this.keys.clear(); this.pressed.clear(); this.touch = {}; this.pointer.down = false; this.pointer.id = null; if (this.player) { this.player.charging = false; this.player.charge = 0; } this.hooks.onClearInput?.(); }
    interrupt() { this.clearInput(); if (RUNNING.includes(this.mode)) this.pause(); }
    onKeyDown(e) {
      if (!this.listening()) return;
      const action = ACTIONS.find(a => this.matches(a, e.code)); if (action) e.preventDefault();
      if (e.repeat) return;
      if (this.mode === 'intro') { this.skipIntro(); return; }
      this.keys.add(e.code); this.pressed.add(e.code);
      if (action === 'pause') { if (this.mode === 'paused') this.resume(); else this.pause(); }
      const n = Number(e.key); if (this.mode === 'arena' && n >= 1 && n <= 4) this.chooseSeal(n - 1);
    }
    onKeyUp(e) { const was = this.keys.delete(e.code); if (was && this.matches('fire', e.code)) this.release('key'); }
    locate(e) { const r = this.canvas.getBoundingClientRect(); if (!r.width) return; this.pointer.cx = (e.clientX - r.left) * W / r.width; this.pointer.cy = (e.clientY - r.top) * H / r.height; }
    onPointerDown(e) {
      if (!this.listening() || (e.pointerType === 'mouse' && e.button !== 0) || this.pointer.down) return;
      e.preventDefault(); audio.ensure(); this.touchUsed = e.pointerType === 'touch'; this.canvas.focus({ preventScroll: true });
      if (this.mode === 'intro') { this.skipIntro(); return; }
      this.canvas.setPointerCapture?.(e.pointerId); this.locate(e); this.pointer.down = true; this.pointer.over = true; this.pointer.id = e.pointerId; this.press();
    }
    onPointerMove(e) { if (!this.running) return; if (this.pointer.down ? e.pointerId === this.pointer.id : e.pointerType === 'mouse') { this.locate(e); if (!this.pointer.down) this.pointer.over = e.target === this.canvas; } }
    onPointerUp(e, cancelled) {
      if (!this.pointer.down || e.pointerId !== this.pointer.id) return;
      this.pointer.down = false; this.pointer.id = null; if (e.pointerType === 'touch') this.pointer.over = false;
      if (cancelled) { this.player.charging = false; this.player.charge = 0; } else { this.locate(e); this.release('pointer'); }
    }
    setTouch(action, active) {
      if (!this.listening()) return; this.touchUsed = true; this.touch[action] = active;
      if (active && this.mode === 'intro') { this.skipIntro(); return; }
      if (active) this.touch[action + 'Now'] = true;
      if (action === 'fire') { this.touch.fireNow = false; if (active) this.press(); else this.release('touch'); }
    }

    /* ---------- início e estados ---------- */
    fit() {
      const r = this.canvas.getBoundingClientRect(), want = clamp(r.width * (window.devicePixelRatio || 1) / W, .75, this.touchUsed ? 1.25 : 1.5);
      const scale = Math.min(this.cap || 2, Math.round(want * 4) / 4) || 1; if (scale === this.scale) return;
      this.scale = scale; this.canvas.width = Math.round(W * scale); this.canvas.height = Math.round(H * scale);
    }
    start(config) {
      this.run += 1; this.clearInput(); this.stopLoop();
      this.config = Object.assign({ year: 6, missionIndex: 0, combat: true, bosses: true, supportLevel: 2 }, config);
      this.year = window.LexiconCurriculum.getYear(this.config.year); this.mission = this.year.missions[this.config.missionIndex] || this.year.missions[0];
      this.words = window.LexiconCurriculum.getTopic(this.year.id, this.mission.topic).words; this.T = S.THEMES[this.year.id];
      this.score = 0; this.combo = 0; this.bestCombo = 0; this.correctCount = 0; this.wrongCount = 0; this.hints = 0; this.lives = 3; this.health = 100; this.shield = 0; this.cores = 0; this.time = 0; this.clock = 0; this.shake = 0; this.unsaved = 0;
      this.used = new Set(); this.upgrades = { speed: 0, multishot: 0, jump: 0, dash: 0, charge: 0, air: 0 }; this.upgradeCursor = 0; if (this.config.bossOnly) { this.upgrades.multishot = 1; this.upgrades.charge = 1; } this.ended = false; this.finishing = 0;
      this.bolts = []; this.shots = []; this.particles = []; this.letters = []; this.arena = null; this.bridge = null;
      const level = this.level = L.build({ seed: this.mission.id, first: this.config.missionIndex === 0, combat: this.config.combat !== false, bossOnly: !!this.config.bossOnly, hard: this.config.missionIndex + (this.year.id - 6) * .5 });
      this.cap = this.cap || 2; this.fit(); const art = this.scale > 1 ? 1.25 : 1;
      this.set = S.backdrop(this.year.id, art); this.painted = S.paintLevel(level, this.year.id, this.words, art);
      this.aegis = S.paintAegis(window.LexiconStorage.activeProfile()?.completedMissions, 460);
      if (!this.vignette) { let c; [this.vignette, c] = S.sheet(W, H, .5); const g = c.createRadialGradient(W / 2, H * .48, 330, W / 2, H * .5, 830); g.addColorStop(0, 'rgba(6,4,18,0)'); g.addColorStop(1, 'rgba(6,4,18,.62)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
      this.gates = level.gates.map(g => ({ x: g.x, w: g.w, open: 0, opening: false })); this.books = level.terminals.map((t, i) => Object.assign({ done: false, gate: this.gates[i] }, t));
      this.checkpoints = level.checkpoints.map(c => Object.assign({ on: false }, c)); this.coreItems = level.cores.map((c, i) => Object.assign({ taken: false, i }, c));
      this.enemies = level.enemies.map((e, i) => { const b = BODY[e.type]; return { type: e.type, w: b.w, h: b.h, hp: b.hp, maxHp: b.hp, x: e.x - b.w / 2, y: e.type === 2 ? 420 : e.base - b.h, home: e.x, min: e.min, max: e.max, vx: i % 2 ? 55 : -55, attack: rand(1, 2.4), seed: i * 1.7, alive: true }; });
      const final = this.config.missionIndex === this.year.missions.length - 1, hp = (final ? 160 : 115) * (this.config.bossOnly ? 1.6 : 1);
      this.boss = { x: level.arena.boss - 65, y: FLOOR - 186, w: 130, h: 160, hp, maxHp: hp, name: final ? this.year.boss : 'Grammar Glitch', kind: final ? BOSS_KIND[this.year.id] : 'glitch', state: 'sleep', timer: 0, attack: 1.4, vulnerable: 0, guard: 0, windup: 0, flash: 0, phase: 1, runes: this.words.join('').replace(/[^a-z]/gi, '').toUpperCase() || 'NULLVERB' };
      const start = level.start; this.player = { x: start.x, y: start.y - 50, w: 28, h: 50, vx: 0, vy: 0, facing: 1, ground: true, wall: 0, coyote: 0, buffer: 0, lock: 0, air: 1, dashTime: 0, dashCooldown: 0, invuln: 0, charge: 0, charging: false, run: 0, aim: { x: 1, y: 0 }, cape: F.makeCape(start.x + 10, start.y - 43) };
      this.safe = { x: start.x, y: start.y - 50 }; this.checkpoint = Object.assign({}, this.safe); this.cameraX = 0; this.view = {};
      this.mode = 'intro'; this.introTime = 3.4; this.running = true; this.last = performance.now(); this.slow = 0; this.frames = 0; this.warmed = 0; this.raf = requestAnimationFrame(this.loop);
      audio.ensure(); audio.startMusic(this.year.id); this.hooks.onState?.('intro'); this.hooks.onIntro?.(this.mission, this.year, final && !this.config.bossOnly ? null : this.boss.name); this.hud();
    }
    skipIntro() { if (this.mode !== 'intro' || this.introTime > 3) return; this.introTime = 0; }
    restart() { if (this.config) this.start(this.config); }
    stopLoop() { this.running = false; cancelAnimationFrame(this.raf); }
    abort() { this.run += 1; this.saveTime(); this.mode = 'idle'; this.stopLoop(); this.clearInput(); audio.stopMusic(); this.hooks.onArena?.(null); this.hooks.onPrompt?.(null); this.hooks.onBoss?.(null); this.hooks.onAbort?.(); }
    pause() { if (!this.running || !RUNNING.includes(this.mode)) return; this.resumeTo = this.mode; this.clearInput(); this.mode = 'paused'; this.hooks.onState?.('paused'); }
    resume() { if (this.mode !== 'paused') return; this.mode = this.resumeTo; this.last = performance.now(); this.hooks.onState?.('playing'); }
    saveTime() { const p = window.LexiconStorage.activeProfile(); if (p && this.unsaved > 1) window.LexiconStorage.updateProfile(p.id, { playTime: p.playTime + Math.round(this.unsaved) }); this.unsaved = 0; }

    loop(now) {
      if (!this.running) return; this.raf = requestAnimationFrame(this.loop);
      const raw = Math.min(.034, Math.max(0, (now - this.last) / 1000)); this.watchSpeed(now - this.last); this.last = now;
      this.update(raw * Number(settings().gameSpeed || 1)); this.render(); this.pressed.clear();
    }
    // Se a máquina não acompanha, baixa a resolução interna em vez de deixar o jogo travando.
    watchSpeed(ms) { if (ms > 400 || document.hidden || this.clock < 2) return; this.frames++; this.slow += ms; if (this.frames < 100) return; const average = this.slow / this.frames; this.frames = this.slow = 0; if (average > (this.scale > 1 ? 18.6 : 25) && this.scale > .75) { this.cap = this.scale - .25; this.fit(); } }

    update(dt) {
      this.clock += dt;
      if (this.mode === 'intro') { this.introTime -= dt; this.settle(dt); if (this.introTime <= 0) { this.mode = 'playing'; this.hooks.onState?.('playing'); } return; }
      if (this.mode === 'ending') { this.settle(dt); this.effects(dt); this.boss.flash = 1; this.finishing -= dt; if (Math.random() < dt * 26) this.burst(this.boss.x + rand(0, this.boss.w), this.boss.y + rand(0, this.boss.h), 'letters', 2); if (this.finishing <= 0) this.complete(); return; }
      if (!RUNNING.includes(this.mode)) { if (this.mode !== 'paused') this.settle(dt); return; }
      this.time += dt; this.unsaved += dt; if (this.unsaved > 20) this.saveTime();
      const steps = Math.ceil(dt / .0125); for (let i = 0; i < steps; i++) this.movePlayer(dt / steps);
      this.capeTick(dt); this.moveBolts(dt); this.moveEnemies(dt); this.pickups(); this.updateBooks(dt); if (this.arena) this.updateArena(dt); this.updateBoss(dt); this.effects(dt); this.follow(dt); this.hud();
    }
    settle(dt) { this.capeTick(dt); this.follow(dt); }
    capeTick(dt) { const p = this.player, lean = clamp(p.vx / 300, -1, 1); F.moveCape(p.cape, p.x + p.w / 2 - p.facing * 4, p.y + 7, dt, -lean * .28 - .1 * p.facing + Math.sin(this.clock * 1.7) * .09); }

    /* ---------- movimento ---------- */
    solids() {
      const list = this.level.grounds.slice(); for (const g of this.gates) if (!g.opening) list.push({ x: g.x, y: -900, w: g.w, h: 900 + FLOOR, veil: true });
      const a = this.level.arena; if (this.boss.state !== 'sleep') list.push({ x: a.door - 40, y: -900, w: 40, h: 900 + FLOOR, veil: true }); return list;
    }
    movePlayer(dt) {
      const p = this.player, up = this.upgrades, max = 292 * (1 + up.speed * .12), axis = p.lock > 0 ? 0 : (this.held('right') ? 1 : 0) - (this.held('left') ? 1 : 0);
      for (const k of ['invuln', 'dashCooldown', 'lock', 'buffer', 'coyote']) p[k] = Math.max(0, p[k] - dt);
      if (p.ground) p.coyote = .1; if (this.just('jump')) p.buffer = .13;
      if (axis && p.dashTime <= 0) p.facing = axis;
      if (p.dashTime <= 0) p.vx = toward(p.vx, axis * max, (axis ? (p.ground ? 2500 : 1750) : (p.ground ? 2900 : 800)) * dt * (p.lock > 0 ? .15 : 1));
      if (p.buffer > 0) {
        const power = 1 + up.jump * .06, wall = !p.ground && p.coyote <= 0 && p.wall;
        if (p.coyote > 0) this.leap(-705 * power, 'jump'); else if (wall) { this.leap(-680 * power, 'jump'); p.vx = -wall * 360; p.facing = -wall; p.lock = .16; p.air = 1 + up.air; }
        else if (p.air > 0) { p.air -= 1; this.leap(-650 * power, 'air'); }
      }
      if (p.rising && p.vy < -240 && !this.held('jump')) { p.vy *= .55; p.rising = false; }
      if (this.just('dash') && p.dashCooldown <= 0) { p.dashTime = .17; p.dashCooldown = .72 * Math.pow(.84, up.dash); p.vx = p.facing * (760 + up.dash * 50); p.vy = 0; audio.dash(); this.burst(p.x + p.w / 2, p.y + 28, 'light', 8); }
      if (p.dashTime > 0) { p.dashTime -= dt; p.vy = 0; if (p.dashTime <= 0) p.vx = clamp(p.vx, -max, max); } else p.vy = Math.min(p.wall && axis === p.wall && p.vy > 0 ? 150 : 1050, p.vy + 1880 * dt);
      if (p.charging) p.charge = Math.min(1.5, p.charge + dt);
      if (this.just('interact')) this.interact(); if (this.just('fire')) this.press();

      const solids = this.solids(); p.wall = 0; p.x += p.vx * dt;
      for (const s of solids) if (hit(p, s)) { if (p.vx > 0) p.x = s.x - p.w; else if (p.vx < 0) p.x = s.x + s.w; if (!s.veil) p.wall = Math.sign(p.vx) || 0; p.vx = 0; }
      // Encostado na parede sem velocidade ainda conta, para o pulo na parede funcionar no canto.
      if (!p.wall && axis && !p.ground) { const probe = { x: p.x + axis * 2, y: p.y, w: p.w, h: p.h }; if (solids.some(s => !s.veil && hit(probe, s))) p.wall = axis; }
      const limit = this.arena ? this.arena.zone : { x: 0, w: this.level.width }; p.x = clamp(p.x, limit.x, limit.x + limit.w - p.w);
      const feet = p.y + p.h, fall = p.vy, was = p.ground; p.y += p.vy * dt; p.ground = false; let floor = null;
      for (const s of solids) if (hit(p, s)) { if (p.vy >= 0 && feet <= s.y + 10) { p.y = s.y - p.h; p.vy = 0; p.ground = true; floor = s; } else if (p.vy < 0) { p.y = s.y + s.h; p.vy = 0; } }
      if (p.vy >= 0 && !p.ground) for (const s of this.ledges()) if (p.x + p.w > s.x && p.x < s.x + s.w && feet <= s.y + 2 && p.y + p.h >= s.y) { p.y = s.y - p.h; p.vy = 0; p.ground = true; break; }
      if (p.ground) { p.air = 1 + up.air; p.rising = false; if (!was && fall > 420) { audio.land(); this.burst(p.x + p.w / 2, p.y + p.h, 'dust', 6); } if (floor && p.x > floor.x + 34 && p.x + p.w < floor.x + floor.w - 34 && !this.level.thorns.some(t => Math.abs(t.x + t.w / 2 - p.x) < t.w / 2 + 70)) this.safe = { x: p.x, y: p.y }; }
      if (p.ground && Math.abs(p.vx) > 20) p.run += Math.abs(p.vx) * dt * .055;
      const box = { x: p.x + 5, y: p.y + 6, w: p.w - 10, h: p.h - 6 }; if (this.level.thorns.some(t => hit(box, { x: t.x + 5, y: t.y - 4, w: t.w - 10, h: t.h + 4 }))) { if (this.hurt(14)) { p.vy = -430; p.ground = false; } }
      if (p.y + p.h > 694) this.sink();
    }
    ledges() { const b = this.bridge; return b && b.progress > 0 ? this.level.ledges.concat({ x: b.x, y: b.y, w: b.w * Math.floor(b.progress * b.words.length + .001) / b.words.length, h: 24 }) : this.level.ledges; }
    leap(vy, kind) { const p = this.player; p.vy = vy; p.ground = false; p.coyote = p.buffer = 0; p.rising = true; if (kind === 'air') audio.airJump(); else audio.jump(); this.burst(p.x + p.w / 2, p.y + p.h, kind === 'air' ? 'light' : 'dust', kind === 'air' ? 10 : 6); }
    // Cair na tinta tira um pouco de energia e devolve ao último chão firme.
    sink() { const p = this.player; audio.ink(); this.burst(p.x + p.w / 2, 684, 'ink', 22); p.invuln = 0; const lives = this.lives; this.hurt(18, true); if (this.lives === lives && this.mode !== 'gameover') this.warp(this.safe); }
    warp(spot) { const p = this.player; p.x = spot.x; p.y = spot.y; p.vx = p.vy = 0; p.dashTime = 0; p.invuln = 1.2; p.charge = 0; p.charging = false; }

    /* ---------- disparos ---------- */
    muzzle() { const p = this.player; return { x: p.x + p.w / 2 + p.facing * 3, y: p.y + 12 }; }
    pointerAim() { const o = this.muzzle(), x = this.pointer.cx + this.cameraX - o.x, y = this.pointer.cy - o.y, d = Math.hypot(x, y) || 1; return { x: x / d, y: y / d }; }
    press() { const p = this.player; if (!RUNNING.includes(this.mode)) return; p.charging = true; p.charge = 0; }
    release(source) {
      const p = this.player; if (!p || !p.charging) return; p.charging = false; const charge = p.charge; p.charge = 0; if (!RUNNING.includes(this.mode)) return;
      let aim = { x: p.facing, y: 0 }, target = null;
      if (source === 'pointer') { aim = this.pointerAim(); const x = this.pointer.cx + this.cameraX, y = this.pointer.cy; target = this.arena?.seals.find(d => d.alive && x > d.x - 14 && x < d.x + d.w + 14 && y > d.y - 14 && y < d.y + d.h + 14) || null; } else if (!this.arena) aim = this.assist() || aim;
      this.fire(aim, charge, target);
    }
    // Ajuda de mira para teclado e botão de toque: procura o alvo mais próximo à frente.
    assist() {
      const o = this.muzzle(), f = this.player.facing, list = this.enemies.filter(e => e.alive); if (this.boss.vulnerable > 0) list.push(this.boss); let best = null, score = Infinity;
      for (const e of list) { const x = e.x + e.w / 2 - o.x, y = e.y + e.h / 2 - o.y, d = Math.hypot(x, y); if (x * f < 0 || d > 620) continue; const angle = Math.abs(Math.atan2(y, Math.abs(x))); if (angle > .95) continue; if (d + angle * 220 < score) { score = d + angle * 220; best = { x: x / d, y: y / d }; } } return best;
    }
    fire(aim, charge = 0, target = null) {
      const p = this.player, up = this.upgrades, charged = charge > .5; if (Math.abs(aim.x) > .05) p.facing = aim.x > 0 ? 1 : -1; p.aim = aim; p.aimHold = .35;
      const o = this.muzzle(), n = this.arena ? 1 : 1 + up.multishot, base = Math.atan2(aim.y, aim.x), speed = charged ? 860 : 980, size = charged ? 22 : 12, power = (charged ? 2.2 + Math.min(1, charge - .5) * 2 : 1) + up.charge * .5;
      for (let i = 0; i < n; i++) { const a = base + (i - (n - 1) / 2) * .11; this.bolts.push({ x: o.x + Math.cos(a) * 26 - size / 2, y: o.y + Math.sin(a) * 26 - size / 2, w: size, h: size, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, life: 1.3, power, charged, target, hits: new Set(), glyph: this.boss.runes[Math.floor(Math.random() * this.boss.runes.length)] }); }
      audio.shot(charged); this.burst(o.x + aim.x * 26, o.y + aim.y * 26, 'light', charged ? 10 : 3);
    }
    moveBolts(dt) {
      for (const b of this.bolts) {
        if (b.target?.alive) { const x = b.target.x + b.target.w / 2 - b.x, y = b.target.y + b.target.h / 2 - b.y, d = Math.hypot(x, y) || 1, s = Math.hypot(b.vx, b.vy); b.vx = x / d * s; b.vy = y / d * s; }
        b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
        if (this.arena && b.life > 0) for (const d of this.arena.seals) if (d.alive && (!b.target || b.target === d) && hit(b, d)) { b.life = 0; this.strikeSeal(d); break; }
        if (b.life > 0) for (const e of this.enemies) if (e.alive && !b.hits.has(e) && hit(b, e)) { b.hits.add(e); if (!b.charged) b.life = 0; e.hp -= b.power; e.attack = Math.max(e.attack, .5); this.burst(b.x, b.y, 'ink', 5); if (e.hp <= 0) this.defeat(e); else audio.splash(); break; }
        const boss = this.boss; if (b.life > 0 && ['open', 'guard', 'ask'].includes(boss.state) && hit(b, boss)) { b.life = 0; if (boss.vulnerable > 0) { boss.hp -= b.power; boss.flash = .12; this.score += 10; this.burst(b.x, b.y, 'ink', 6); audio.splash(); if (boss.hp <= 0) this.defeatBoss(); } else { this.burst(b.x, b.y, 'light', 4); } }
        if (b.life > 0 && this.level.grounds.some(g => hit(b, g))) { b.life = 0; this.burst(b.x, b.y, 'light', 3); }
      }
      this.bolts = this.bolts.filter(b => b.life > 0);
      const p = this.player, body = { x: p.x + 4, y: p.y + 3, w: p.w - 8, h: p.h - 5 };
      for (const s of this.shots) { if (s.delay > 0) { s.delay -= dt; continue; } s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt; if (hit(s, body)) { s.life = 0; this.hurt(s.damage); } else if (s.y > FLOOR + 12 || this.level.grounds.some(g => hit(s, g))) { s.life = 0; this.burst(s.x, s.y, 'ink', 4); } }
      this.shots = this.shots.filter(s => s.life > 0);
    }
    defeat(e) { e.alive = false; this.score += 120; this.addCombo(); audio.splash(); this.burst(e.x + e.w / 2, e.y + e.h / 2, 'ink', 16); this.burst(e.x + e.w / 2, e.y + e.h / 2, 'letters', 2); }

    /* ---------- criaturas ---------- */
    moveEnemies(dt) {
      const p = this.player, px = p.x + p.w / 2, py = p.y + p.h / 2, body = { x: p.x + 4, y: p.y + 5, w: p.w - 8, h: p.h - 7 };
      for (const e of this.enemies) {
        if (!e.alive) continue; const cx = e.x + e.w / 2, cy = e.y + e.h / 2, dx = px - cx, near = Math.abs(dx) < 620;
        if (e.type === 0) { const chase = Math.abs(dx) < 250 && Math.abs(py - cy) < 80 && px > e.min - 20 && px < e.max + 20; if (chase) e.vx = Math.sign(dx || 1) * 98; else if (Math.abs(e.vx) > 60) e.vx = Math.sign(e.vx) * 55; e.x += e.vx * dt; if (cx < e.min) e.vx = Math.abs(e.vx); else if (cx > e.max) e.vx = -Math.abs(e.vx); }
        if (e.type === 2) { e.x = e.home - e.w / 2 + Math.sin(this.clock * .8 + e.seed) * 80; e.y = 400 + Math.sin(this.clock * 1.9 + e.seed) * 36; }
        if (e.type > 0 && near && !this.arena) { e.attack -= dt; if (e.attack <= 0) { e.attack = e.type === 1 ? 2.1 : 2.7; const d = Math.hypot(dx, py - cy) || 1, s = e.type === 1 ? 330 : 240; this.shots.push({ x: cx - 6, y: cy - (e.type === 1 ? 24 : 6), w: 12, h: 12, vx: dx / d * s, vy: (py - cy) / d * s, life: 3, damage: e.type === 1 ? 12 : 9 }); } } else if (!near) e.attack = Math.max(e.attack, .9);
        if (hit(body, { x: e.x + 5, y: e.y + 6, w: e.w - 10, h: e.h - 8 }) && this.hurt(12)) { p.vx = (px < cx ? -1 : 1) * 330; p.vy = -260; p.lock = .16; p.dashTime = 0; }
      }
    }
    hurt(amount, force = false) {
      const p = this.player; if ((p.invuln > 0 || p.dashTime > 0) && !force || !RUNNING.includes(this.mode)) return false;
      const soak = Math.min(this.shield, amount); this.shield -= soak; this.health -= amount - soak; p.invuln = 1.15; this.shake = 9; this.combo = 0; audio.hit(); this.burst(p.x + p.w / 2, p.y + p.h / 2, 'hurt', 12);
      if (this.health <= 0) {
        this.lives -= 1; if (this.lives <= 0) { this.health = 0; this.mode = 'gameover'; this.saveTime(); this.clearInput(); audio.stopMusic(); this.hud(); this.hooks.onArena?.(null); this.hooks.onPrompt?.(null); this.hooks.onState?.('gameover'); return true; }
        this.health = 100; this.shield = 0; this.shots = []; this.warp(this.checkpoint); this.safe = Object.assign({}, this.checkpoint); this.toast(this.lives === 1 ? 'Última chance. Você voltou à última chama.' : 'Você voltou à última chama acesa.');
      } return true;
    }

    /* ---------- itens, livros e portões ---------- */
    pickups() {
      const p = this.player;
      for (const c of this.coreItems) if (!c.taken && Math.abs(p.x + p.w / 2 - c.x) < 32 && Math.abs(p.y + p.h / 2 - c.y) < 44) { c.taken = true; this.cores += 1; this.score += 500; this.addCombo(); audio.core(); this.burst(c.x, c.y, 'letters', 7); this.burst(c.x, c.y, 'light', 20); this.toast(`${['Vocabulary', 'Grammar', 'Communication'][c.i % 3]} Core recuperado`); }
      for (const c of this.checkpoints) if (!c.on && Math.abs(p.x + p.w / 2 - c.x) < 34 && p.y + p.h > c.y - 100) { this.checkpoints.forEach(o => { o.on = false; }); c.on = true; this.checkpoint = { x: c.x - p.w / 2, y: c.y - p.h }; this.health = Math.min(100, this.health + 25); audio.checkpoint(); this.burst(c.x, c.y - 66, 'light', 16); this.toast('Chama acesa: ponto de retorno'); }
      if (this.config.bosses === false && p.x > this.level.arena.exit && !this.ended) this.complete();
    }
    nearBook() { const p = this.player, x = p.x + p.w / 2; return this.mode === 'playing' && p.ground ? this.books.find(b => !b.done && !b.busy && Math.abs(b.x - x) < 78 && Math.abs(p.y + p.h - b.y) < 60) : null; }
    updateBooks(dt) {
      for (const g of this.gates) if (g.opening && g.open < 1) g.open = Math.min(1, g.open + dt / .9);
      const b = this.bridge; if (b && b.progress < 1) { const before = Math.floor(b.progress * b.words.length); b.progress = Math.min(1, b.progress + dt / (b.words.length * .16)); const now = Math.floor(b.progress * b.words.length); if (now > before) audio.plank(before); }
      const near = this.nearBook(); this.hooks.onPrompt?.(near ? { kind: near.kind, touch: this.touchUsed } : null);
    }
    interact() { const book = this.nearBook(); if (book) this.openBook(book); }
    question(accept) { const q = edu.pick({ year: this.year.id, topic: this.mission.topic, supportLevel: this.config.supportLevel }, this.used, accept); if (q) this.used.add(q.id); return q; }
    async ask(q, format) {
      const run = this.run, back = this.mode; this.clearInput(); this.mode = 'challenge'; this.hooks.onPrompt?.(null);
      const result = await edu.show(q, { supportLevel: this.config.supportLevel, ptSupport: this.config.ptSupport, teacher: this.config.teacher, timeLimit: this.config.timeLimit });
      if (run !== this.run) return null;
      this.mode = back; this.last = performance.now(); this.clearInput(); this.canvas.focus({ preventScroll: true }); this.player.invuln = Math.max(this.player.invuln, 1);
      this.tally(q, result, format); return result;
    }
    // Só a primeira tentativa conta como acerto; insistir até dar certo abre o caminho, mas não infla o resultado.
    tally(q, result, format) { edu.record(q, result.firstTry, result.usedHint, format); if (result.usedHint) this.hints += 1; if (result.firstTry) { this.correctCount += 1; this.score += 650; this.addCombo(); this.shield = Math.min(50, this.shield + 12); } else { this.wrongCount += 1; this.combo = 0; if (result.correct) this.score += 300; } }
    async openBook(book) {
      if (book.busy || book.done) return; if (book.kind === 'target') { this.startArena(book); return; }
      const q = book.kind === 'bridge' ? this.question(x => edu.isSequence(x)) : this.question(x => !edu.isSequence(x)); if (!q) { this.unlock(book); return; }
      book.busy = true; const result = await this.ask(q); if (!result) return; book.busy = false;
      if (!result.correct) { this.toast('O livro virou a página. Tente outra questão.'); return; }
      if (book.kind === 'bridge') this.bridge = { x: book.gap.x, y: book.gap.y, w: book.gap.w, progress: 0, words: this.bridgeWords(q, result) };
      this.unlock(book); this.grantUpgrade();
    }
    bridgeWords(q, result) {
      const clean = s => String(s).replace(/[.?!]$/, '').split(/\s+/).filter(Boolean); let words = clean(edu.isSequence(q) ? result.answer : q.prompt.includes('___') ? q.prompt.replace('___', q.correctAnswer).replace(/^Complete: /, '').replace(/[“”]/g, '').split(' — ')[0] : q.correctAnswer);
      if (words.length > 12) words = clean(q.correctAnswer).slice(0, 12); if (words.length < 3) words = [...words.join('')].slice(0, 12).map(ch => ch.toUpperCase()); return words.length ? words : [...'LEXICON'];
    }
    unlock(book) { book.done = true; book.gate.opening = true; audio.gate(); this.burst(book.x, book.y - 62, 'letters', 9); this.burst(book.x, book.y - 62, 'light', 18); const g = book.gate; for (let y = 120; y < FLOOR; y += 90) this.burst(g.x + g.w / 2, y, 'letters', 2); }
    grantUpgrade() {
      let found = null; for (let i = 0; i < UPGRADES.length && !found; i++) { const n = (this.upgradeCursor + i) % UPGRADES.length; if (this.upgrades[UPGRADES[n].key] < UPGRADES[n].max) { found = UPGRADES[n]; this.upgradeCursor = n + 1; } }
      if (!found) { this.shield = Math.min(50, this.shield + 20); this.toast('Escudo reforçado'); return; }
      this.upgrades[found.key] += 1; this.score += 250; const p = this.player; this.burst(p.x + p.w / 2, p.y + 20, 'light', 26); this.toast(`${found.title}: ${found.detail}`, 'gift');
    }

    /* ---------- arena dos selos: acertar a resposta certa ---------- */
    startArena(book) {
      const short = q => !edu.isSequence(q) && !['listening', 'choose-image'].includes(q.type) && !q.visual && q.options.length >= 2 && q.options.every(o => o.length <= 34) && q.prompt.length <= 130;
      const q = this.question(x => short(x) && x.type === 'target' && x.topic === this.mission.topic) || this.question(short); if (!q) { this.unlock(book); return; }
      const wrong = window.LexiconEducationUtils.shuffle(q.options.filter(o => o !== q.correctAnswer)).slice(0, 2), labels = window.LexiconEducationUtils.shuffle([q.correctAnswer, ...wrong]), zone = book.arena, spots = labels.length === 2 ? [470, 790] : [380, 630, 880];
      this.arena = { book, q, zone: { x: zone.x, w: zone.w }, wrong: 0, closing: 0, seals: labels.map((label, i) => Object.assign(F.measureSeal(this.ctx, label, this.canvas.clientWidth < 900 ? 28 : 21), { label, alive: true, shake: 0, cx: zone.x + spots[i], cy: (i % 2 ? 300 : 385) + (this.canvas.clientWidth < 900 ? 62 : 0), x: 0, y: 0, drop: 520 + i * 90 })) };
      book.busy = true; this.mode = 'arena'; this.shots = []; this.placeSeals(0); this.hooks.onArena?.(q, this.touchUsed); this.hooks.onPrompt?.(null);
    }
    placeSeals(dt) { this.arena.seals.forEach((d, i) => { d.drop = Math.max(0, d.drop - dt * 900); if (d.shake > 0) { d.shake -= dt; if (d.shake <= 0 && d.wrong) { d.alive = false; this.burst(d.cx, d.cy, 'ink', 14); } } d.x = d.cx - d.w / 2; d.y = d.cy - d.h / 2 - d.drop + Math.sin(this.clock * 1.5 + i * 2) * 7; }); }
    updateArena(dt) { const a = this.arena; this.placeSeals(dt); if (a.closing > 0) { a.closing -= dt; if (a.closing <= 0) { this.arena = null; if (this.mode === 'arena') this.mode = 'playing'; this.hooks.onArena?.(null); this.unlock(a.book); this.grantUpgrade(); } } }
    chooseSeal(i) { const d = this.arena?.seals[i]; if (!d?.alive || this.arena.closing > 0) return; const o = this.muzzle(), x = d.cx - o.x, y = d.y + d.h / 2 - o.y, k = Math.hypot(x, y) || 1; this.fire({ x: x / k, y: y / k }, 0, d); }
    strikeSeal(d) {
      const a = this.arena; if (!a || a.closing > 0 || d.shake > 0) return; const right = d.label === a.q.correctAnswer;
      if (right) { d.alive = false; a.closing = 1.1; audio.correct(); this.burst(d.cx, d.cy, 'letters', 12); this.burst(d.cx, d.cy, 'light', 26); this.tally(a.q, { correct: true, firstTry: a.wrong === 0, usedHint: false }, 'target-combat'); this.hooks.onArena?.(a.q, this.touchUsed, 'success'); }
      else { a.wrong += 1; d.wrong = true; d.shake = .55; this.combo = 0; audio.incorrect(); this.hooks.onArena?.(a.q, this.touchUsed, 'error'); }
    }

    /* ---------- chefe ---------- */
    updateBoss(dt) {
      const b = this.boss, a = this.level.arena, p = this.player; if (this.config.bosses === false || this.ended) return;
      if (b.state === 'sleep') { if (p.x > a.trigger) { b.state = 'intro'; b.timer = 1.9; b.guard = 0; this.mode = 'boss'; this.checkpoint = { x: a.door + 60, y: FLOOR - p.h }; this.safe = Object.assign({}, this.checkpoint); audio.warning(); audio.setTension(true); this.shake = 7; this.hooks.onBoss?.(b); } return; }
      b.flash = Math.max(0, b.flash - dt); b.timer -= dt; b.vulnerable = Math.max(0, b.vulnerable - dt); b.guard = toward(b.guard, b.vulnerable > 0 ? 0 : 1, dt * 2.5); b.phase = b.hp < b.maxHp * .34 ? 3 : b.hp < b.maxHp * .67 ? 2 : 1;
      b.x = a.boss - 65 + Math.sin(this.clock * .55) * 95; b.y = FLOOR - 190 + Math.sin(this.clock * 1.5) * 20;
      if (b.state === 'intro' && b.timer <= 0) this.askBoss();
      else if (b.state === 'open' && b.vulnerable <= 0) { b.state = 'guard'; b.timer = 4.2; b.attack = .9; this.toast('O escudo voltou. Desvie!'); }
      else if (b.state === 'guard' && b.timer <= 0 && p.ground) this.askBoss();
      if (b.state === 'open' || b.state === 'guard') { b.attack -= dt; b.windup = b.attack < .5 ? 1 - b.attack / .5 : Math.max(0, b.windup - dt * 4); if (b.attack <= 0) this.bossAttack(); }
      if (hit({ x: p.x + 4, y: p.y + 4, w: p.w - 8, h: p.h - 6 }, { x: b.x + 22, y: b.y + 22, w: b.w - 44, h: b.h - 40 }) && this.hurt(14)) { p.vx = -420; p.vy = -300; p.lock = .2; }
    }
    bossAttack() {
      const b = this.boss, p = this.player, cx = b.x + b.w / 2, cy = b.y + b.h / 2, dx = p.x + p.w / 2 - cx, dy = p.y + p.h / 2 - cy, d = Math.hypot(dx, dy) || 1, calm = b.state === 'open', letters = b.runes, glyph = () => letters[Math.floor(Math.random() * letters.length)];
      const shot = (x, y, vx, vy, o = {}) => this.shots.push(Object.assign({ x: x - 9, y: y - 9, w: 18, h: 18, vx, vy, life: 4.5, damage: 10, glyph: glyph() }, o)); const kind = calm ? 'spread' : ['spread', 'rain', 'ring'][Math.floor(Math.random() * b.phase)]; b.attack = calm ? 2 : 1.75 - b.phase * .2;
      if (kind === 'spread') for (const s of calm ? [0] : [-1, 0, 1]) { const a = Math.atan2(dy, dx) + s * .24; shot(cx, cy, Math.cos(a) * 300, Math.sin(a) * 300); }
      else if (kind === 'rain') for (let i = -2; i <= 2; i++) shot(clamp(p.x + i * 120 + rand(-18, 18), this.level.arena.door + 20, this.level.width - 30), -30, 0, 430, { delay: .75, warn: true });
      else for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + this.clock; shot(cx, cy, Math.cos(a) * 215, Math.sin(a) * 215); }
    }
    async askBoss() {
      const b = this.boss; b.state = 'ask'; b.windup = 0; this.shots = []; const q = this.question(x => !edu.isSequence(x)); let time = 7;
      if (q) { const result = await this.ask(q, 'boss'); if (!result) return; time = result.firstTry ? 7.5 : result.correct ? 5 : 3; this.toast(result.correct ? 'A defesa caiu. Ataque!' : 'Uma brecha curta. Aproveite!'); }
      b.state = 'open'; b.vulnerable = time; b.attack = 1.6; this.burst(b.x + b.w / 2, b.y + b.h / 2, 'letters', 14); audio.gate();
    }
    defeatBoss() { const b = this.boss; if (this.ended) return; this.ended = true; b.hp = 0; b.vulnerable = 1; b.state = 'dead'; this.shots = []; this.bolts = []; this.clearInput(); this.mode = 'ending'; this.finishing = 1.7; this.score += 1500; this.shake = 14; audio.setTension(false); audio.gate(); edu.addBossWin(this.mission.topic); this.hooks.onBoss?.(null); }

    /* ---------- resultado ---------- */
    accuracy() { const n = this.correctCount + this.wrongCount; return n ? this.correctCount / n : 1; }
    rank() { const speed = Math.max(0, 1 - this.time / 480), v = this.config.bossOnly ? this.accuracy() * .75 + speed * .25 + .06 : this.accuracy() * .5 + this.cores / 3 * .3 + speed * .2; return v > .88 ? 'S' : v > .73 ? 'A' : v > .55 ? 'B' : 'C'; }
    complete() {
      if (this.mode === 'victory') return; this.ended = true; this.mode = 'victory'; this.clearInput(); audio.stopMusic(); audio.victory(); this.saveTime(); this.hooks.onBoss?.(null); this.hooks.onPrompt?.(null);
      const profile = window.LexiconStorage.activeProfile(), rank = this.rank(), id = this.mission.id, order = { S: 4, A: 3, B: 2, C: 1 }, fresh = [];
      if (profile && !this.config.bossOnly) {
        const award = (name, ok) => { if (ok && !profile.achievements.includes(name)) { profile.achievements.push(name); fresh.push(name); } };
        if (!profile.completedMissions.includes(id)) profile.completedMissions.push(id);
        profile.languageCores[id] = Math.max(profile.languageCores[id] || 0, this.cores); if ((order[rank] || 0) > (order[profile.bestRanks[id]] || 0)) profile.bestRanks[id] = rank;
        award('First Light', true); award('Core Trinity', this.cores === 3); award('No-Hint Streak', !this.wrongCount && !this.hints && this.correctCount > 2); award('Grammar Chain', this.bestCombo >= 5); award('Sector Restored', this.year.missions.every(m => profile.completedMissions.includes(m.id)));
        window.LexiconStorage.updateProfile(profile.id, {});
      }
      const result = { year: this.year.id, mission: id, missionName: this.mission.name, topic: this.mission.topic, score: this.score, rank, time: Math.round(this.time), cores: this.cores, correct: this.correctCount, incorrect: this.wrongCount, accuracy: Math.round(this.accuracy() * 100) };
      window.LexiconStorage.addSession(Object.assign({ profileId: profile?.id, type: this.config.bossOnly ? 'boss' : 'campaign' }, result)); this.hooks.onVictory?.(Object.assign({ bossOnly: !!this.config.bossOnly, achievements: fresh }, result));
    }

    /* ---------- efeitos ---------- */
    addCombo() { this.combo += 1; this.bestCombo = Math.max(this.bestCombo, this.combo); if (this.combo > 1) audio.combo(this.combo); if (this.combo % 5 === 0) this.health = Math.min(100, this.health + 15); }
    toast(text, kind) { this.hooks.onToast?.(text, kind); }
    burst(x, y, kind, n) {
      const calm = window.LexiconAccessibility.calm(), T = this.T; if (calm) n = Math.ceil(n / 4);
      if (kind === 'letters') { for (let i = 0; i < n; i++) this.letters.push({ ch: this.boss.runes[Math.floor(Math.random() * this.boss.runes.length)], x: x + rand(-14, 14), y: y + rand(-10, 10), vx: rand(-50, 50), vy: rand(-95, -30), life: rand(1.1, 2.1), size: rand(15, 27) }); if (this.letters.length > 60) this.letters.splice(0, this.letters.length - 60); return; }
      const set = { light: [[T.light, '#fffdf2', T.secondary], 170, -20], ink: [[T.ink[0], T.ink[1], '#ff7d90'], 230, 900], hurt: [['#ff7d90', '#ffd0a8', '#ffffff'], 240, 500], dust: [[T.grass[0], T.trim, T.grass[1]], 80, 160] }[kind];
      for (let i = 0; i < n; i++) { const a = rand(0, TAU), s = rand(.2, 1) * set[1]; this.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, g: set[2], life: rand(.3, .85), r: rand(1.4, kind === 'ink' ? 5 : 3.4), color: set[0][i % 3] }); } if (this.particles.length > 200) this.particles.splice(0, this.particles.length - 200);
    }
    effects(dt) { for (const p of this.particles) { p.vx *= 1 - dt * 1.6; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; } this.particles = this.particles.filter(p => p.life > 0); for (const l of this.letters) { l.x += l.vx * dt + Math.sin(this.clock * 3 + l.size) * .4; l.y += l.vy * dt; l.life -= dt; } this.letters = this.letters.filter(l => l.life > 0); this.shake = Math.max(0, this.shake - dt * 26); if (this.player.aimHold > 0) this.player.aimHold -= dt; }
    follow(dt) {
      const p = this.player, a = this.level.arena; let target = p.x + p.w / 2 - W * .4 + p.facing * 60 + clamp(p.vx, -300, 300) * .12; if (this.arena) target = this.arena.zone.x + this.arena.zone.w / 2 - W / 2; else if (this.boss.state !== 'sleep') target = clamp(target, a.door - 60, a.x + a.w - W);
      target = clamp(target, 0, this.level.width - W); this.cameraX += (target - this.cameraX) * (1 - Math.exp(-dt * (this.arena ? 3.4 : 5)));
    }
    hud() { const b = this.boss; this.hooks.onHUD?.({ health: Math.max(0, Math.round(this.health)), shield: Math.round(this.shield), lives: this.lives, cores: this.cores, combo: this.combo, boss: b.state !== 'sleep' && b.state !== 'dead' && this.config.bosses !== false ? Math.max(0, Math.round(b.hp / b.maxHp * 200) / 2) : null, open: b.vulnerable > 0 }); }

    /* ---------- desenho ---------- */
    // Na primeira visita a placa de vídeo compila um programa para cada tipo de pintura, e isso congela o quadro.
    // Aqui tudo é pintado uma vez atrás da tela de abertura; depois o navegador guarda o resultado.
    async warmUp(progress) {
      const c = this.ctx, T = S.THEMES[6], words = ['word'], far = { x: 0, y: 0 }, cape = F.makeCape(200, 300);
      const foe = type => F.drawEnemy(c, { x: 300 + type * 90, y: 300, w: 44, h: 60, vx: 1, type, seed: 1, attack: .1, hp: 1, maxHp: 3 }, T, 1, far);
      const boss = (kind, vulnerable) => F.drawBoss(c, { x: 500, y: 250, w: 130, h: 160, kind, vulnerable, guard: 1, windup: .5, flash: 0 }, T, 1, far);
      const hero = a => { c.globalAlpha = a; F.drawHero(c, { x: 200, y: 400, facing: 1, run: 1, speed: 1, vy: 0, ground: true, charge: 1, aim: { x: 1, y: 0 }, cape, avatar: 'nova', t: 1, shield: 20 }, T); c.globalAlpha = 1; };
      const steps = [
        () => S.drawBackdrop(c, S.backdrop(6, this.scale > 1 ? 1.25 : 1), 200, 1, S.paintAegis([], 460), { a: .9 }),
        () => hero(1), () => hero(.45),
        () => foe(0), () => foe(1), () => foe(2),
        () => F.drawGate(c, { x: 700, w: 96, open: .2 }, T, 1, words, FLOOR),
        () => { F.drawBook(c, 300, 500, T, 1, false, true); F.drawBook(c, 400, 500, T, 1, true, false); },
        () => { F.drawCheckpoint(c, 300, 500, T, 1, true); F.drawCheckpoint(c, 360, 500, T, 1, false); F.drawCore(c, 420, 300, T, 1, 0); },
        () => { F.drawPit(c, { x: 200, w: 200 }, T, 1); F.drawBridge(c, { x: 200, y: 600, w: 300, progress: .9, words: ['a', 'b', 'c'] }, T, 1); },
        () => { const seal = Object.assign(F.measureSeal(c, 'word'), { x: 300, y: 300, shake: 0 }); F.drawSeal(c, seal, T, 1, 0); F.drawSeal(c, Object.assign({}, seal, { shake: .3 }), T, 1, 1); },
        () => { for (const charged of [false, true]) F.drawBolt(c, { x: 200, y: 200, w: 12, h: 12, vx: 900, vy: 0, charged, glyph: 'A' }, T); F.drawInkShot(c, { x: 200, y: 200, w: 18, h: 18, glyph: 'A' }, T, 1); c.fillStyle = S.vertical(c, 0, FLOOR, [S.alpha('#ff6d80', 0), S.alpha('#ff6d80', .3)]); c.fillRect(100, 0, 22, FLOOR); },
        () => { c.globalAlpha = .6; for (let i = 0; i < 8; i++) { c.fillStyle = T.light; c.beginPath(); c.arc(100 + i * 20.3, 300.4, 1.4 + i * .4, 0, TAU); c.fill(); c.font = `700 ${15.3 + i * 1.7}px Cinzel, Georgia, serif`; c.fillText('AEGILNOX'[i], 100.5 + i * 30, 200.3); } c.globalAlpha = 1; c.setLineDash([3, 11]); c.lineCap = 'round'; c.strokeStyle = S.alpha(T.light, .75); c.lineWidth = 2; c.beginPath(); c.moveTo(10, 10); c.lineTo(300, 200); c.stroke(); c.setLineDash([]); },
        () => F.drawDoor(c, 400, FLOOR, T, 1),
        () => boss('glitch', 0), () => boss('house', 1), () => boss('echo', 0), () => boss('chrono', 1), () => boss('paradox', 0),
        () => { c.globalAlpha = .5; boss('glitch', 1); c.globalAlpha = 1; }
      ];
      const frame = () => new Promise(r => requestAnimationFrame(r)), limit = performance.now() + 12000; this.fit();
      for (let i = 0; i < steps.length && !document.hidden && performance.now() < limit; i++) { c.setTransform(this.scale, 0, 0, this.scale, 0, 0); steps[i](); await Promise.race([frame(), new Promise(r => setTimeout(r, 3000))]); progress?.((i + 1) / steps.length); }
      await Promise.race([frame().then(frame), new Promise(r => setTimeout(r, 1500))]);
    }
    render() {
      const c = this.ctx, T = this.T, t = this.clock, calm = window.LexiconAccessibility.calm(), sway = calm ? 0 : t, p = this.player, lv = this.level;
      let cam = this.cameraX, sy = 0; if (this.shake > 0 && settings().screenShake && !calm) { cam += rand(-this.shake, this.shake) * .7; sy = rand(-this.shake, this.shake) * .5; }
      c.setTransform(this.scale, 0, 0, this.scale, 0, 0);
      // Durante a abertura, passa cada fatia da fase uma vez pela placa de vídeo: evita engasgo na corrida.
      if (this.warmed < this.painted.slices.length) c.drawImage(this.painted.slices[this.warmed++], 0, 0, 2, 2);
      S.drawBackdrop(c, this.set, cam, sway, this.aegis);
      c.save(); c.translate(-cam, sy); const seen = (x, w) => x < cam + W + 80 && x + w > cam - 80;
      for (const q of lv.pits) if (seen(q.x, q.w)) F.drawPit(c, q, T, sway);
      const { slices, SLICE } = this.painted; for (let i = Math.max(0, Math.floor((cam - 10) / SLICE)); i < slices.length && i * SLICE < cam + W + 10; i++) S.blit(c, slices[i], i * SLICE);
      if (this.config.bosses !== false) { if (seen(lv.arena.door - 120, 240)) F.drawDoor(c, lv.arena.door - 70, FLOOR, T, this.boss.state === 'sleep' ? 0 : 1); } else if (seen(lv.arena.exit - 160, 320)) { S.shine(c, T.light, lv.arena.exit, FLOOR - 120, 210, .8); F.drawDoor(c, lv.arena.exit, FLOOR, T, 0); }
      if (this.bridge) F.drawBridge(c, this.bridge, T, sway);
      this.gates.forEach(g => { if (seen(g.x - 40, g.w + 80)) F.drawGate(c, g, T, sway, this.words, FLOOR); }); this.checkpoints.forEach(k => { if (seen(k.x - 60, 120)) F.drawCheckpoint(c, k.x, k.y, T, sway, k.on); }); const near = this.nearBook(); this.books.forEach(b => { if (seen(b.x - 90, 180)) F.drawBook(c, b.x, b.y, T, sway, b.done, b === near); }); this.coreItems.forEach(k => { if (!k.taken && seen(k.x - 60, 120)) F.drawCore(c, k.x, k.y, T, sway, k.i); });
      const target = { x: p.x + p.w / 2, y: p.y + p.h / 2 }; for (const e of this.enemies) if (e.alive && seen(e.x - 30, e.w + 60)) F.drawEnemy(c, e, T, t, target);
      if (this.arena) this.arena.seals.forEach((d, i) => { if (d.alive) F.drawSeal(c, d, T, sway, i); });
      if (this.config.bosses !== false && seen(this.boss.x - 160, this.boss.w + 320) && this.mode !== 'victory') { if (this.mode === 'ending') c.globalAlpha = clamp(this.finishing / 1.3, 0, 1); F.drawBoss(c, this.boss, T, t, target); c.globalAlpha = 1; }
      if (this.pointer.down && p.charging) this.drawAim(c); for (const b of this.bolts) F.drawBolt(c, b, T); this.drawPlayer(c, T, t);
      for (const s of this.shots) { if (s.delay > 0) { c.fillStyle = S.vertical(c, 0, FLOOR, [S.alpha('#ff6d80', 0), S.alpha('#ff6d80', .3)]); c.fillRect(s.x + s.w / 2 - 11, 0, 22, FLOOR); S.shine(c, '#ff6d80', s.x + s.w / 2, FLOOR, 34, .8); } else F.drawInkShot(c, s, T, t); }
      for (const q of this.particles) { c.globalAlpha = clamp(q.life * 2.4, 0, 1); c.fillStyle = q.color; c.beginPath(); c.arc(q.x, q.y, q.r, 0, TAU); c.fill(); } c.textAlign = 'center'; c.textBaseline = 'middle'; for (const l of this.letters) { c.globalAlpha = clamp(l.life, 0, 1); c.font = `700 ${l.size}px Cinzel, Georgia, serif`; c.fillStyle = '#fff6da'; c.fillText(l.ch, l.x, l.y); } c.globalAlpha = 1; c.restore();
      c.drawImage(this.vignette, 0, 0, W, H);
    }
    drawPlayer(c, T, t) {
      const p = this.player; if (p.invuln > 0 && RUNNING.includes(this.mode) && Math.floor(t * 13) % 2) c.globalAlpha = .45;
      let aim = { x: p.facing, y: .12 }; if (p.charging && this.pointer.down) { aim = this.pointerAim(); if (Math.abs(aim.x) > .05) p.facing = aim.x > 0 ? 1 : -1; } else if (p.aimHold > 0) aim = p.aim; else if (p.charging && !this.arena) aim = this.assist() || aim;
      F.drawHero(c, { x: p.x + p.w / 2, y: p.y + p.h, facing: p.facing, run: p.run, speed: p.ground ? Math.abs(p.vx) / 290 : .4, vy: p.vy, ground: p.ground, dash: p.dashTime > 0, charge: p.charging ? p.charge : 0, aim, cape: p.cape, avatar: window.LexiconStorage.activeProfile()?.avatar, t, shield: this.shield }, T); c.globalAlpha = 1;
    }
    drawAim(c) { const o = this.muzzle(), a = this.pointerAim(), x = this.pointer.cx + this.cameraX, y = this.pointer.cy; c.save(); c.strokeStyle = S.alpha(this.T.light, .75); c.lineWidth = 2; c.setLineDash([3, 11]); c.lineCap = 'round'; c.beginPath(); c.moveTo(o.x + a.x * 40, o.y + a.y * 40); c.lineTo(x, y); c.stroke(); c.setLineDash([]); c.beginPath(); c.arc(x, y, 12, 0, TAU); c.stroke(); c.restore(); }
  }
  LexiconGame.UPGRADES = UPGRADES;
  window.LexiconGame = LexiconGame;
})();
