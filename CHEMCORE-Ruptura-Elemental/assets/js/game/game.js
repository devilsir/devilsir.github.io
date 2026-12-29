// Motor do jogo de plataforma.
(function(){
  const C = window.ChemCore = window.ChemCore || {}, U = C.Utils, A = C.Art;
  const {w:VW, h:VH} = C.VIEW, G = C.GROUND;
  const SOLVED_BY = {cation:'electron', anion:'proton', crystal:'thermal'};
  const EQUATION = {cation:'X⁺ + e⁻ → X', anion:'X⁻ + H⁺ → HX', crystal:'sólido → líquido'};
  const PHASE_HP = 145;
  // A cor do chefe é a da própria natureza dele, como nos íons: cátion vermelho, ânion azul.
  const AURA = {electron:U.modeColor.proton, proton:U.modeColor.electron, thermal:'#c5dbe6', catalyst:U.modeColor.catalyst};
  C.bossAura = AURA;

  class Game {
    // services: input, audio, save, onHUD, onSay, onTerminal, onPause, onComplete, onElement
    constructor(canvas, mission, services, {rush = false, scale = 1} = {}) {
      Object.assign(this, {canvas, mission, rush, sv:services, input:services.input, audio:services.audio});
      this.settings = services.save.data.settings;
      this.g = canvas.getContext('2d', {alpha:false});
      this.world = C.buildLevel(mission, rush);
      this.known = new Set(services.save.data.progress.elements);
      this.setScale(scale);
      this.time = 0; this.running = false; this.paused = false; this.cam = {x:0, y:70}; this.shake = 0; this.mode = 0; this.prompt = null; this.slow = 0;
      this.bullets = []; this.sparks = []; this.floats = []; this.rings = []; this.cores = []; this.found = [];
      this.metrics = {hints:0, errors:0, deaths:0, solved:[]};
      this.up = {shots:1, rate:1, speed:1, damage:1, regen:20, synergy:false};
      this.p = {x:330, y:G - 54, w:34, h:54, vx:0, vy:0, onGround:true, onWall:0, facing:1, health:100, energy:100, maxEnergy:100, shield:0, maxShield:0, shieldWait:0, dash:0, dashWait:0, fireWait:0, jumps:2, coyote:0, buffer:0, invuln:0, aiming:0, kick:0, spawn:330, safe:{x:330, y:G - 54}, safeWait:0, dead:0};
      this.agent = new C.Actors.Agent();
      if (this.world.boss) { const b = this.world.boss; b.maxHealth = b.health = b.phases.length * PHASE_HP; }
      if (rush) [0, 1, 2].forEach(i => this.upgrade(i, true));
      this.frames = 0; this.frameSum = 0; this.lite = !!this.settings.simplifiedEffects;
      this.loop = this.loop.bind(this);
    }

    // ---------- pintura estática ----------
    setScale(s) {
      this.scale = s; this.canvas.width = Math.round(VW * s); this.canvas.height = Math.round(VH * s);
      this.scenery = new C.Scenery(this.mission.year, s);
      const w = this.world, n = Math.ceil(w.width / VW);
      this.chunks = Array.from({length:n}, (_, i) => {
        const c = A.canvas(VW * s, 560 * s), g = c.getContext('2d'); g.scale(s, s); g.translate(-i * VW, -220);
        const see = r => r.x < (i + 1) * VW + 40 && r.x + r.w > i * VW - 40;
        w.blocks.filter(see).forEach(r => this.scenery.block(g, r)); w.slabs.filter(see).forEach(r => this.scenery.slab(g, r));
        return c;
      });
      this.slabArt = new Map();
    }
    drawSlab(g, r, dx = 0) {
      let c = this.slabArt.get(r.w);
      if (!c) { c = A.canvas((r.w + 8) * this.scale, 56 * this.scale); const q = c.getContext('2d'); q.scale(this.scale, this.scale); this.scenery.slab(q, {x:4, y:4, w:r.w, h:17}); this.slabArt.set(r.w, c); }
      g.drawImage(c, r.x - 4 + dx, r.y - 4, r.w + 8, 56);
    }

    // ---------- ciclo ----------
    start() { if (this.running) return; this.running = true; this.last = performance.now(); this.audio.startMusic(this.mission.year, !!this.rush); this.say(this.rush ? this.mission.boss.name : this.mission.brief, 5.5); this.hud(); this.draw(); requestAnimationFrame(this.loop); }
    stop() { this.running = false; this.audio.stopMusic(); }
    setPaused(v) { this.paused = v; this.input.clearAll(); this.last = performance.now(); }
    loop(now) {
      if (!this.running) return;
      const raw = Math.max(0, (now - this.last) / 1000 || 0), dt = Math.min(.033, raw); this.last = now;
      if (!this.paused) { this.adapt(raw); this.update(dt); if (this.running) this.draw(); }
      this.input.endFrame();
      requestAnimationFrame(this.loop);
    }
    // Se a placa não acompanha, reduz a resolução antes de a jogada travar.
    adapt(raw) {
      if (raw > .2) return; this.frames++; this.frameSum += raw;
      if (this.frames < 90) return;
      const avg = this.frameSum / this.frames; this.frames = 0; this.frameSum = 0;
      if (avg > .024) { if (this.scale > 1) this.setScale(1); else this.lite = true; }
    }
    update(dt) {
      this.input.update(); this.time += dt;
      if (this.input.just('pause')) { this.sv.onPause(); return; }
      this.pickMode(); this.updateMovers(dt); this.updatePlayer(dt); this.updateFoes(dt); this.updateBoss(dt); this.updateBullets(dt); this.updateEffects(dt); this.interact(dt);
      const p = this.p, b = this.world.boss, lock = b && b.active ? this.world.arena : null;
      const tx = lock ? U.clamp(p.x - VW / 2, lock.x - 140, lock.x + lock.w - VW + 140) : p.x - VW * .42 + p.facing * 60;
      const k = 1 - Math.pow(.004, dt); this.cam.x = U.clamp(U.lerp(this.cam.x, tx, k), 0, this.world.width - VW); this.cam.y = U.lerp(this.cam.y, U.clamp(p.y - 400, -190, 70), k * .8);
      this.shake = Math.max(0, this.shake - dt * 22);
      this.agent.update(p, dt, this.time);
      this.hud();
    }
    pickMode() {
      let m = this.mode; if (this.input.just('modeCycle')) m = (m + 1) % 3; for (let i = 0; i < 3; i++) if (this.input.just('mode' + (i + 1))) m = i;
      if (m !== this.mode) { this.mode = m; this.audio.sfx('mode'); }
    }
    setMode(i) { if (i !== this.mode) { this.mode = i; this.audio.sfx('mode'); } }
    get modeName() { return U.modes[this.mode]; }
    updateMovers(dt) {
      for (const m of this.world.movers) { const s = (1 - Math.cos(this.time * m.speed + m.phase)) / 2, x = m.bx + s * m.rx, y = m.by + s * m.ry; m.dx = x - m.x; m.dy = y - m.y; m.x = x; m.y = y; }
      for (const c of this.world.crumbles) { if (c.t > 0 && !c.down) { c.t += dt; if (c.t > .62) { c.down = .001; this.audio.sfx('crumble'); this.burst(c.x + c.w / 2, c.y + 8, this.scenery.p.accent, 10); } } else if (c.down) { c.down += dt; if (c.down > 2.6) { c.down = 0; c.t = 0; } } }
      for (const j of this.world.jets) { const q = (this.time + j.shift) % j.period, was = j.on; j.on = q > j.period * .58; j.warn = !j.on && q > j.period * .58 - .5; if (j.on && !was && Math.abs(j.x - this.p.x) < 420) this.audio.sfx('jet'); }
      for (const t of this.world.gates) if (t.open && t.anim < 1) t.anim = Math.min(1, t.anim + dt * .8);
    }

    // ---------- agente ----------
    updatePlayer(dt) {
      const p = this.p, i = this.input;
      if (p.dead > 0) { p.dead -= dt; if (p.dead <= 0) this.respawn(); return; }
      const left = i.action('left'), right = i.action('right'), dir = (right ? 1 : 0) - (left ? 1 : 0);
      const acc = p.onGround ? 2700 : 1750; if (dir) { p.vx += dir * acc * dt; p.facing = dir; } else p.vx *= Math.pow(p.onGround ? 1e-6 : .03, dt);
      if (p.dash <= 0) p.vx = U.clamp(p.vx, -330, 330);
      for (const k of ['dashWait', 'fireWait', 'invuln', 'shieldWait', 'aiming', 'coyote', 'buffer']) p[k] = Math.max(0, p[k] - dt);
      p.kick = Math.max(0, p.kick - dt * 9); p.energy = Math.min(p.maxEnergy, p.energy + this.up.regen * dt);
      if (p.maxShield && p.shieldWait <= 0) p.shield = Math.min(p.maxShield, p.shield + 9 * dt);
      if (p.onGround) { p.coyote = .1; p.jumps = 2; }
      if (i.just('dash') && p.dashWait <= 0 && p.energy >= 16) { p.dash = .18; p.dashWait = .55; p.energy -= 16; p.vx = p.facing * 780; p.vy = 0; p.invuln = Math.max(p.invuln, .24); this.audio.sfx('dash'); this.burst(p.x + 17, p.y + 30, U.modeColor.catalyst, 12); }
      if (p.dash > 0) { p.dash -= dt; p.vx = p.facing * 760; p.vy = 0; this.sparks.push({x:p.x + 17, y:p.y + 12 + Math.random() * 36, vx:-p.facing * 60, vy:0, life:.25, max:.25, color:U.modeColor.catalyst, size:9}); if (p.dash <= 0) p.vx = p.facing * 330; }
      else p.vy = Math.min(900, p.vy + (p.onWall && p.vy > 0 && dir === p.onWall ? 620 : 1850) * dt);
      if (p.onWall && p.vy > 160 && dir === p.onWall) p.vy = 160;
      if (i.just('jump')) p.buffer = .11;
      if (p.buffer > 0) {
        if (p.onGround || p.coyote > 0) this.jump(-640, 1);
        else if (p.onWall) { p.vx = -p.onWall * 420; p.facing = -p.onWall; this.jump(-610, 1); }
        else if (p.jumps > 0) { this.jump(-590, 0); this.rings.push({x:p.x + 17, y:p.y + 56, r:6, life:.35, max:.35, color:U.modeColor[this.modeName], flat:true}); }
      }
      if (!i.action('jump') && p.vy < -240) p.vy += 2100 * dt; // soltar cedo = pulo curto
      if (i.action('fire')) this.fire();
      this.move(p, p.vx * dt, p.vy * dt);
      p.safeWait -= dt;
      if (p.onGround && p.ground && p.safeWait <= 0 && p.x > p.ground.x + 26 && p.x + p.w < p.ground.x + p.ground.w - 26) { p.safe = {x:p.x, y:p.y}; p.safeWait = .25; }
      for (const l of this.world.pools) if (p.y + p.h > l.y + 14 && p.x + p.w > l.x && p.x < l.x + l.w) { this.burst(p.x + 17, l.y, this.scenery.p.liquid, 26); this.audio.sfx('splash'); p.invuln = 0; p.shieldWait = 5; this.damage(18, true); if (p.dead <= 0) { Object.assign(p, p.safe, {vx:0, vy:0, invuln:1.1}); this.agent.coat.cold = this.agent.scarf.cold = true; } return; }
      if (p.y > 900) Object.assign(p, p.safe, {vx:0, vy:0});
      for (const j of this.world.jets) if (j.on && U.rects(p, j)) this.damage(14);
      for (const x of this.world.checkpoints) if (p.x > x && p.spawn < x) { p.spawn = x; p.health = Math.min(100, p.health + 35); }
    }
    jump(v, left) { const p = this.p; p.vy = v; p.onGround = false; p.coyote = 0; p.buffer = 0; p.jumps = left; this.audio.sfx(left ? 'jump' : 'jump2'); }
    move(e, dx, dy) {
      const w = this.world, solids = [...w.blocks, ...w.gates.filter(g => g.anim < .55)];
      e.x += dx; e.onWall = 0;
      for (const r of solids) if (U.rects(e, r)) { if (dx > 0) { e.x = r.x - e.w; if (r.index === undefined) e.onWall = 1; } else if (dx < 0) { e.x = r.x + r.w; if (r.index === undefined) e.onWall = -1; } if (e.dash > 0) e.dash = .001; e.vx = 0; }
      e.x = U.clamp(e.x, 0, w.width - e.w); if (w.boss?.active) e.x = U.clamp(e.x, w.arena.x, w.arena.x + w.arena.w - e.w);
      const foot = e.y + e.h; e.y += dy; const wasGround = e.onGround; e.onGround = false; e.ground = null;
      for (const r of solids) if (U.rects(e, r)) { if (dy >= 0) { e.y = r.y - e.h; e.onGround = true; e.ground = r; } else e.y = r.y + r.h; e.vy = 0; }
      if (dy >= 0) for (const list of [w.slabs, w.movers, w.crumbles]) for (const r of list) {
        if (r.down || e.x + e.w <= r.x + 2 || e.x >= r.x + r.w - 2) continue;
        const top = r.y - (r.dy || 0); if (foot <= top + 7 + Math.max(0, r.dy || 0) && e.y + e.h >= r.y - (wasGround && list === w.movers ? 7 : 0)) { e.y = r.y - e.h; e.vy = 0; e.onGround = true; if (r.dx) e.x += r.dx; if ('t' in r && !r.t) r.t = .001; }
      }
    }
    fire() {
      const p = this.p; p.aiming = .5; if (p.fireWait > 0 || p.energy < 4) return;
      p.fireWait = .25 / this.up.rate; p.energy -= 4; p.kick = 1;
      const [mx, my] = this.agent.muzzle || [p.x + 17 + p.facing * 30, p.y + 14], n = this.up.shots, mode = this.modeName;
      for (let i = 0; i < n; i++) { const lane = i - (n - 1) / 2; this.bullets.push({x:p.x + 17 + p.facing * 22 - 8, y:Math.min(my, p.y + 26) - 5 + lane * 8, w:16, h:10, vx:p.facing * 720 * this.up.speed, vy:lane * 50, life:.95, mode, power:this.up.damage * (n > 1 ? .75 : 1)}); }
      this.audio.sfx('fire_' + mode); this.sparks.push({x:mx, y:my, vx:0, vy:0, life:.1, max:.1, color:U.modeColor[mode], size:26});
    }
    damage(n, fall) {
      const p = this.p; if (p.invuln > 0 || p.dead > 0) return;
      if (p.shield > 0 && !fall) { const a = Math.min(p.shield, n); p.shield -= a; n -= a; p.shieldWait = 5; this.rings.push({x:p.x + 17, y:p.y + 27, r:30, life:.3, max:.3, color:'#bfe6f5'}); if (n <= 0) { p.invuln = .5; this.audio.sfx('shield'); return; } }
      p.health -= n; p.invuln = 1; p.shieldWait = 5; if (this.settings.shake) this.shake = 8; this.audio.sfx('hurt'); this.burst(p.x + 17, p.y + 27, '#f0a08e', 10);
      if (p.health <= 0) { p.health = 0; p.dead = 1.1; this.metrics.deaths++; this.audio.sfx('down'); this.burst(p.x + 17, p.y + 27, '#ece4d3', 34); }
    }
    respawn() { const p = this.p, b = this.world.boss; Object.assign(p, {x:p.spawn, y:380, vx:0, vy:0, health:100, energy:p.maxEnergy, shield:p.maxShield, dash:0, invuln:1.6, jumps:2, safe:{x:p.spawn, y:G - p.h}}); this.agent.coat.cold = this.agent.scarf.cold = true; this.bullets = this.bullets.filter(q => !q.enemy); if (b && b.active) { b.warns = []; b.health = Math.min(b.maxHealth, (b.phases.length - b.phase) * PHASE_HP); } this.say('De volta ao último ponto seguro.', 2); }

    // ---------- íons ----------
    updateFoes(dt) {
      const p = this.p;
      for (const e of this.world.foes) {
        if (e.dead || Math.abs(e.x - p.x) > 1100) continue;
        const dx = p.x + 17 - (e.x + e.w / 2), dy = p.y + 27 - (e.y + e.h / 2), dist = Math.hypot(dx, dy) || 1;
        if (e.kind === 'cation') { e.x += e.dir * (70 + dist < 260 ? 105 : 62) * dt; if (Math.abs(e.x - e.home) > e.range) { e.dir = e.x > e.home ? -1 : 1; e.x = U.clamp(e.x, e.home - e.range, e.home + e.range); } }
        else if (e.kind === 'anion') {
          e.x = e.home + Math.sin(this.time * .7 + e.seed) * e.range; e.y = e.base + Math.sin(this.time * 1.7 + e.seed) * 22;
          if (dist < 520) { e.shoot -= dt; if (e.shoot <= 0) { e.shoot = 2.5 - this.mission.index * .1 + Math.random() * .6; this.bullets.push({x:e.x + e.w / 2 - 6, y:e.y + e.h / 2 - 6, w:12, h:12, vx:dx / dist * 265, vy:dy / dist * 265, life:3, enemy:true, color:'#a9d4f7'}); this.audio.sfx('foe'); } } else e.shoot = Math.max(e.shoot, .8);
        } else {
          if (e.rest > 0) e.rest -= dt;
          else if (e.charge > 0) { e.charge -= dt; if (e.charge < .7) e.x += e.dir * 330 * dt; if (e.charge <= 0 || Math.abs(e.x - e.home) > e.range + 60) { e.charge = 0; e.rest = 1.1; e.x = U.clamp(e.x, e.home - e.range - 60, e.home + e.range + 60); } }
          else if (Math.abs(dx) < 260 && Math.abs(dy) < 70) { e.charge = 1.25; e.dir = Math.sign(dx) || 1; }
          else { e.x += e.dir * 34 * dt; if (Math.abs(e.x - e.home) > e.range) e.dir = e.x > e.home ? -1 : 1; }
        }
        if (U.rects(p, e)) this.damage(14);
      }
    }
    hitFoe(e, b) {
      const right = SOLVED_BY[e.kind] === b.mode; e.health -= b.power * (right ? 3 : 1); const x = e.x + e.w / 2, y = e.y + e.h / 2;
      this.burst(b.x + 8, b.y + 5, U.modeColor[b.mode], 6);
      if (e.health > 0) { this.audio.sfx('hit'); return; }
      e.dead = true; const c = U.modeColor[SOLVED_BY[e.kind]];
      this.rings.push({x, y, r:14, life:.7, max:.7, color:'#ece4d3'}); this.burst(x, y, e.kind === 'crystal' ? '#cfe0ea' : c, 18); this.floats.push({x, y:y - 34, text:right ? EQUATION[e.kind] : 'disperso', life:1.4, max:1.4}); this.audio.sfx(right ? 'neutral' : 'break');
    }

    // ---------- chefe ----------
    updateBoss(dt) {
      const b = this.world.boss, p = this.p; if (!b || b.dead) return;
      if (!b.active) { if (p.x > this.world.arena.x + 250 && this.world.terminals.every(t => t.solved)) { b.active = true; b.clock = -1.2; this.audio.sfx('boss'); this.audio.startMusic(this.mission.year, true); this.say(b.phases[0].evidence, 5); } else return; }
      b.t += dt; b.clock += dt; b.hitFlash = Math.max(0, b.hitFlash - dt);
      const a = this.world.arena, ph = b.phases[b.phase], cx = a.x + a.w / 2, rage = 1 + b.phase * .16;
      const tx = cx - 65 + Math.sin(b.t * .55 * rage) * 430, ty = b.dive > 0 ? G - b.h - 4 : 262 + Math.sin(b.t * 1.2) * 74;
      b.x = U.lerp(b.x, b.dive > 0 ? b.x : tx, 1 - Math.pow(.12, dt)); b.y = U.lerp(b.y, ty, 1 - Math.pow(b.dive > 0 ? .0004 : .1, dt));
      if (b.dive > 0) { b.dive -= dt; if (!b.slam && b.y > G - b.h - 16) { b.slam = true; if (this.settings.shake) this.shake = 10; this.audio.sfx('slam'); for (const s of [-1, 1]) this.bullets.push({x:b.x + 65 - 14, y:G - 36, w:28, h:36, vx:s * 380, vy:0, life:3, enemy:true, wave:true, color:AURA[ph.mode]}); } }
      const x = b.x + 65, y = b.y + 65, dx = p.x + 17 - x, dy = p.y + 27 - y, d = Math.hypot(dx, dy) || 1, col = '#ffd9b0', shot = (vx, vy, s = 14) => this.bullets.push({x:x - s / 2, y:y - s / 2, w:s, h:s, vx, vy, life:4, enemy:true, color:col});
      const every = {aimed:1.25, radial:1.95, rain:2.1, dive:2.8}[ph.attack] / rage;
      if (b.clock > every) {
        b.clock = 0; this.audio.sfx('foe');
        if (ph.attack === 'aimed') for (let i = -1; i <= 1; i++) { const q = Math.atan2(dy, dx) + i * .24; shot(Math.cos(q) * 330, Math.sin(q) * 330); }
        if (ph.attack === 'radial') { const o = Math.random(); for (let i = 0; i < 11; i++) { const q = (i + o) * Math.PI * 2 / 11; shot(Math.cos(q) * 235, Math.sin(q) * 235); } }
        if (ph.attack === 'rain') for (let i = 0; i < 5; i++) b.warns.push({x:U.clamp(p.x + 17 + (i - 2) * 150 + (Math.random() - .5) * 50, a.x + 30, a.x + a.w - 30), t:.8 + i * .06});
        if (ph.attack === 'dive') { b.dive = 1.5; b.slam = false; }
      }
      for (const q of b.warns) { q.t -= dt; if (q.t <= 0) this.bullets.push({x:q.x - 9, y:-40, w:18, h:30, vx:0, vy:640, life:2, enemy:true, fall:true, color:col}); }
      b.warns = b.warns.filter(q => q.t > 0);
      if (U.rects(p, {x:b.x + 22, y:b.y + 22, w:b.w - 44, h:b.h - 44})) { if (ph.mode === 'catalyst' && p.dash > 0) { if (!b.dashed) { b.dashed = true; this.hitBoss('catalyst', 30, p.x + 17, p.y + 20); } } else this.damage(16); } else b.dashed = false;
    }
    hitBoss(mode, power, x, y) {
      const b = this.world.boss, ph = b.phases[b.phase]; if (b.dead) return;
      if (mode !== ph.mode) { this.audio.sfx('deny'); this.sparks.push({x, y, vx:0, vy:0, life:.16, max:.16, color:'#9aa3ad', size:18}); if (this.time - (b.told || -9) > 3.5) { b.told = this.time; this.say(ph.evidence, 3.2); } return; }
      b.health -= power * 1.6; b.hitFlash = .07; this.audio.sfx('hit'); this.burst(x, y, U.modeColor[mode], 5);
      if (b.health <= (b.phases.length - 1 - b.phase) * PHASE_HP && b.phase < b.phases.length - 1) { b.phase++; b.health = (b.phases.length - b.phase) * PHASE_HP; b.clock = -1; b.dive = 0; b.warns = []; this.bullets = this.bullets.filter(q => !q.enemy); this.rings.push({x:b.x + 65, y:b.y + 65, r:40, life:.9, max:.9, color:AURA[b.phases[b.phase].mode]}); if (this.settings.shake) this.shake = 12; this.audio.sfx('phase'); this.say(b.phases[b.phase].evidence, 5); }
      else if (b.health <= 0) { b.health = 0; b.dead = true; b.active = false; this.bullets = this.bullets.filter(q => !q.enemy); for (let i = 0; i < 5; i++) this.rings.push({x:b.x + 65, y:b.y + 65, r:20 + i * 22, life:1.2 + i * .2, max:1.2 + i * .2, color:'#ffe9bd'}); this.burst(b.x + 65, b.y + 65, '#ffe9bd', 70); if (this.settings.shake) this.shake = 16; this.slow = .9; this.audio.sfx('victory'); this.audio.startMusic(this.mission.year); this.say('Estabilizado. A saída está aberta.', 4); }
    }

    // ---------- projéteis e efeitos ----------
    updateBullets(dt) {
      const w = this.world, p = this.p;
      for (const b of this.bullets) {
        b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
        if (b.enemy) { if (p.dead <= 0 && U.rects(b, p)) { if (p.invuln <= 0) { this.damage(b.wave ? 14 : 10); b.life = 0; } } }
        else { for (const e of w.foes) if (!e.dead && U.rects(b, e)) { this.hitFoe(e, b); b.life = 0; break; } if (b.life > 0 && w.boss?.active && U.rects(b, w.boss)) { this.hitBoss(b.mode, b.power, b.x + 8, b.y); b.life = 0; } }
        if (b.life > 0 && !b.wave) for (const r of [...w.blocks, ...w.gates.filter(q => q.anim < .5)]) if (U.rects(b, r)) { b.life = 0; this.burst(b.x + b.w / 2, b.y + b.h / 2, b.enemy ? b.color : U.modeColor[b.mode], 3); break; }
      }
      this.bullets = this.bullets.filter(b => b.life > 0);
    }
    updateEffects(dt) {
      for (const s of this.sparks) { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += (s.g || 0) * dt; s.life -= dt; } this.sparks = this.sparks.filter(s => s.life > 0);
      for (const r of this.rings) { r.life -= dt; r.r += dt * 95; } this.rings = this.rings.filter(r => r.life > 0);
      for (const f of this.floats) { f.y -= dt * 26; f.life -= dt; } this.floats = this.floats.filter(f => f.life > 0);
      for (const c of this.cores) { c.t += dt; const p = this.p, k = U.clamp((c.t - .7) * 1.6, 0, 1); c.x = U.lerp(c.x0, p.x + 17, U.ease(k)); c.y = U.lerp(c.y0 - Math.min(1, c.t * 2) * 46, p.y + 24, U.ease(k)); if (k >= 1) { c.done = true; this.upgrade(c.index); } } this.cores = this.cores.filter(c => !c.done);
    }
    burst(x, y, color, n) { if (this.lite) n = Math.min(n, 8); for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = 40 + Math.random() * 190, l = .3 + Math.random() * .45; this.sparks.push({x, y, vx:Math.cos(a) * s, vy:Math.sin(a) * s - 30, g:260, life:l, max:l, color, size:5 + Math.random() * 8}); } }

    // ---------- terminais, elementos, saída ----------
    interact() {
      const p = this.p, w = this.world; this.prompt = null;
      for (const t of w.terminals) if (!t.solved && Math.abs(p.x + 17 - (t.x + 23)) < 92 && Math.abs(p.y + p.h - (t.y + t.h)) < 90) { this.prompt = t; if (this.input.just('interact')) return this.openTerminal(t); }
      for (const k of w.tokens) if (!k.taken && Math.abs(p.x + 17 - k.x) < 32 && Math.abs(p.y + 27 - k.y) < 44) { k.taken = true; this.found.push(k.z); const e = C.Data.elements[k.z - 1]; this.burst(k.x, k.y, this.scenery.p.second, 14); this.floats.push({x:k.x, y:k.y - 26, text:e.name, life:1.6, max:1.6}); this.audio.sfx('element'); this.known.add(k.z); this.sv.onElement?.(k.z); }
      const e = w.exit; if (this.ready && U.rects(p, {x:e.x + 14, y:e.y, w:e.w - 28, h:e.h})) this.complete();
    }
    get ready() { const w = this.world; return w.terminals.every(t => t.solved) && (!w.boss || w.boss.dead); }
    openTerminal(t) {
      this.setPaused(true); this.audio.sfx('open');
      this.sv.onTerminal(t, result => {
        if (result.solved) {
          t.solved = true; this.world.gates[t.index].open = true; this.metrics.solved[t.index] = result; this.metrics.hints += result.hints; this.metrics.errors += result.errors;
          this.cores.push({index:t.index, x0:t.x + 23, y0:t.y - 20, x:t.x + 23, y:t.y - 20, t:0}); this.audio.sfx('gate');
        }
        this.setPaused(false); this.canvas.focus({preventScroll:true});
      });
    }
    upgrade(i, quiet) {
      const u = this.up, p = this.p; let text;
      if (i === 0) { u.shots = 2; text = 'Feixe duplo: dois pulsos por disparo.'; } else if (i === 1) { u.rate = 1.65; text = 'Cadência: o modulador dispara mais rápido.'; } else { p.maxShield = p.shield = 45; u.shots = 3; u.damage = 1.2; u.speed = 1.15; u.regen = 27; u.synergy = true; text = 'Escudo molecular e feixe triplo.'; }
      if (quiet) return; this.burst(p.x + 17, p.y + 24, this.scenery.p.second, 26); this.rings.push({x:p.x + 17, y:p.y + 26, r:20, life:.7, max:.7, color:this.scenery.p.second}); this.audio.sfx('core'); this.say(text, 3.4);
    }
    complete() {
      if (this.completed) return; this.completed = true; this.stop(); this.audio.sfx('victory');
      const s = this.metrics.solved, acc = s.length ? s.reduce((a, r) => a + r.accuracy, 0) / s.length : 1, cores = s.filter(r => r.errors === 0 && !r.revealed).length;
      this.sv.onComplete({rush:this.rush, time:this.time, cores, accuracy:acc, hints:this.metrics.hints, conceptErrors:this.metrics.errors, attemptsUsed:this.metrics.errors + s.length, deaths:this.metrics.deaths, elements:this.found, details:s});
    }
    say(text, secs = 3) { this.sv.onSay?.(text, secs); }
    hud() {
      const p = this.p, b = this.world.boss, ph = b?.phases[b.phase];
      this.sv.onHUD({health:p.health, energy:p.energy / p.maxEnergy, shield:p.shield / 45, hasShield:p.maxShield > 0, mode:this.mode, solved:this.world.terminals.map(t => t.solved), found:this.found.length, total:this.world.tokens.length, prompt:this.prompt ? this.prompt.challenge.title : '', boss:b && b.active ? {name:b.name, health:b.health / b.maxHealth, phase:b.phase, count:b.phases.length, title:ph.name, mode:ph.mode} : null});
    }

    // ---------- quadro ----------
    draw() {
      const g = this.g, t = this.time, S = this.scenery, pal = S.p, w = this.world, cam = {x:this.cam.x, y:this.cam.y}, P = C.Actors.Props, p = this.p;
      if (this.shake > 0) { cam.x += (Math.random() - .5) * this.shake; cam.y += (Math.random() - .5) * this.shake; }
      g.setTransform(this.scale, 0, 0, this.scale, 0, 0);
      S.back(g, cam, t);
      const see = (x, m = 160) => x > cam.x - m && x < cam.x + VW + m;
      g.save(); g.translate(-cam.x, -cam.y);
      for (const l of w.pools) if (l.x < cam.x + VW && l.x + l.w > cam.x) P.pool(g, l, t, pal);
      if (see(w.exit.x, 260)) P.exit(g, w.exit, t, pal, this.ready);
      for (let i = Math.max(0, Math.floor(cam.x / VW)); i < this.chunks.length && i * VW < cam.x + VW; i++) g.drawImage(this.chunks[i], i * VW, 220, VW, 560);
      for (const m of w.movers) if (see(m.x)) this.drawSlab(g, m);
      for (const c of w.crumbles) if (see(c.x)) { if (c.down > 0 && c.down < .5) { g.globalAlpha = 1 - c.down * 2; this.drawSlab(g, {...c, y:c.y + c.down * c.down * 700}); g.globalAlpha = 1; } else if (!c.down) this.drawSlab(g, c, c.t > 0 ? Math.sin(t * 70) * 1.8 : 0); else if (c.down > 2.2) { g.globalAlpha = (c.down - 2.2) * 1.6; this.drawSlab(g, c); g.globalAlpha = 1; } }
      for (const j of w.jets) if (see(j.x)) P.jet(g, j, t, pal, this.mission.year);
      for (const k of w.gates) if (see(k.x)) P.gate(g, k, t, pal);
      for (const k of w.terminals) if (see(k.x)) P.terminal(g, k, t, pal, this.prompt === k);
      for (const k of w.tokens) if (!k.taken && see(k.x)) P.token(g, k, t, pal, this.known.has(k.z));
      for (const e of w.foes) if (!e.dead && see(e.x)) C.Actors.Foes[e.kind](g, e, t, {look:Math.sign(p.x - e.x)});
      const b = w.boss; if (b && !b.dead) { for (const q of b.warns) { g.fillStyle = A.rgba('#ffd9b0', .1 + .12 * Math.sin(t * 24)); g.fillRect(q.x - 11, cam.y, 22, VH); } C.Actors.Bosses[b.id](g, b, t, AURA[b.phases[b.phase].mode]); }
      this.drawBullets(g, t);
      if (p.dead <= 0 && !(p.invuln > 0 && p.dash <= 0 && Math.floor(t * 16) % 2)) this.agent.draw(g, p, t, {accent:pal.accent, glow:U.modeColor[this.modeName], rim:pal.light});
      for (const c of this.cores) P.core(g, c.x, c.y, t, pal.second);
      for (const r of this.rings) { g.globalAlpha = r.life / r.max; g.strokeStyle = r.color; g.lineWidth = 2.4 * r.life / r.max + .4; g.beginPath(); g.ellipse(r.x, r.y, r.r, r.flat ? r.r * .28 : r.r, 0, 0, 7); g.stroke(); } g.globalAlpha = 1;
      for (const s of this.sparks) A.light(g, s.x, s.y, s.size, s.color, s.life / s.max);
      for (const f of this.floats) { g.globalAlpha = Math.min(1, f.life * 1.6); U.chemDraw(g, f.text, f.x, f.y, {size:16, weight:500, color:'#fdf6e6'}); } g.globalAlpha = 1;
      if (this.prompt) this.drawPrompt(g, this.prompt, t);
      g.restore();
      if (!this.lite) S.front(g, cam, t);
    }
    drawBullets(g, t) {
      for (const b of this.bullets) {
        const x = b.x + b.w / 2, y = b.y + b.h / 2;
        if (b.enemy) { if (b.wave) { A.light(g, x, G - 10, 54, b.color, .9); g.fillStyle = A.rgba(b.color, .85); g.beginPath(); g.moveTo(x - 16, G); g.quadraticCurveTo(x - 4, G - 44, x + Math.sign(b.vx) * 15, G - 36); g.quadraticCurveTo(x + 7, G - 16, x + 16, G); g.fill(); } else { A.light(g, x, y, b.w * 1.7, b.color, .95); g.fillStyle = '#fff8ef'; g.beginPath(); g.ellipse(x, y, b.fall ? 4 : b.w * .34, b.fall ? 15 : b.w * .34, 0, 0, 7); g.fill(); } continue; }
        const c = U.modeColor[b.mode], s = Math.sign(b.vx);
        A.light(g, x, y, 22, c, .9); const d = g.createLinearGradient(x - s * 34, 0, x + s * 8, 0); d.addColorStop(0, A.rgba(c, 0)); d.addColorStop(1, A.mix(c, '#ffffff', .6)); g.strokeStyle = d; g.lineWidth = b.mode === 'thermal' ? 6 : 3.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - s * 34, y - b.vy * .04); g.lineTo(x + s * 6, y); g.stroke();
      }
    }
    drawPrompt(g, k, t) {
      if (this.touch) return; const x = k.x + k.w / 2, y = k.y - 52 + Math.sin(t * 3) * 2, key = U.keyName(this.settings.controls.interact);
      g.fillStyle = '#f4ecdb'; A.round(g, x - 14, y - 14, 28, 28, 7); g.fill(); g.fillStyle = '#12161d'; g.font = `600 15px ${U.font}`; g.textAlign = 'center'; g.fillText(key, x, y + 5.4);
    }
  }
  C.Game = Game;
})();
