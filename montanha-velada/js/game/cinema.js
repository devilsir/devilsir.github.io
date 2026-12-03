// Diretor das cinemáticas. Um roteiro é uma função async que recebe este "diretor" (c) e o
// contexto do jogo. Tudo roda no tempo do jogo (pausa e câmera lenta valem), e "Pular"
// faz cada espera, fala e movimento de câmera terminar na hora — o roteiro corre até o fim
// sem mostrar nada e deixa o mundo exatamente no estado final.
//
//   c.cam({ x, zoom, fx, fy }, dur, ease)  câmera: x = borda esquerda; zoom em volta de (fx, fy)
//   c.focus(x, y, zoom, dur)               centraliza um ponto do mundo
//   c.say(texto, quem?)                    legenda que entra, fica o tempo de leitura e sai
//   c.title(grande, pequeno)               título no meio da tela (null apaga)
//   c.walk(x, vel)                         o monge caminha até x
//   c.npcWalk(npc, x, vel)                 o mestre (ou outro) caminha até x
//   c.pose(nome | null)                    pose do monge (meditate, bow, kneel, look, brace…)
//   c.perform(golpe)                       o monge executa um golpe (kata)
//   c.wait(s) · c.sfx(nome) · c.bars(0|1) · c.ribbon(alpha, dur) · c.shake(v)
const EASE = {
  linear: (k) => k,
  inOut: (k) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2),
  out: (k) => 1 - (1 - k) ** 3,
  in: (k) => k * k * k,
};

export function createCinema({ cam, player, hud, fx, sfx, world, getVW, getLength }) {
  let time = 0, skipping = false, running = false;
  let waits = [], tweens = [], walks = [];

  function finishAll() {
    for (const tw of tweens) { tw.apply(1); tw.r(); }
    tweens = [];
    for (const w of waits) w.r();
    waits = [];
    for (const w of walks) { w.who.x = w.x; if (w.who === player) player.auto = 0; else w.who.vx = 0; w.r(); }
    walks = [];
  }

  const c = {
    get skipping() { return skipping; },
    get time() { return time; },
    wait(s) {
      if (skipping || s <= 0) return Promise.resolve();
      return new Promise((r) => waits.push({ at: time + s, r }));
    },
    tween(apply, dur, ease = 'inOut') {
      if (skipping || dur <= 0) { apply(1); return Promise.resolve(); }
      return new Promise((r) => tweens.push({ apply, t0: time, dur, ease: EASE[ease] ?? EASE.inOut, r }));
    },
    cam(to, dur = 0, ease = 'inOut') {
      const from = { x: cam.x, zoom: cam.zoom, fx: cam.fx, fy: cam.fy };
      const keys = Object.keys(to);
      return c.tween((k) => { for (const key of keys) cam[key] = from[key] + (to[key] - from[key]) * k; }, dur, ease);
    },
    focus(x, y, zoom = 1, dur = 0, ease) {
      const VW = getVW();
      const cx = Math.max(0, Math.min(getLength() - VW, x - VW / 2));
      return c.cam({ x: cx, fx: x, fy: y, zoom }, dur, ease);
    },
    // câmera de volta ao monge (o modo "seguir" assume dali)
    home(dur = 1.2) {
      const VW = getVW();
      const x = Math.max(0, Math.min(getLength() - VW, player.x - VW * 0.42));
      return c.cam({ x, zoom: 1, fx: player.x, fy: 380 }, dur);
    },
    async say(text, who, hold) {
      if (skipping) return;
      hud.say(text, who);
      await c.wait(hold ?? Math.max(2.6, 1.4 + text.length * 0.052));
      hud.say(null);
      await c.wait(0.6);
    },
    title(big, small) { if (!skipping || !big) hud.title(big, small); },
    card(stage) { if (!skipping) hud.card(stage); },
    foe(name, line) { if (!skipping) hud.foe(name, line); },
    walk(x, speed = 0.42) {
      if (skipping) { player.x = x; player.auto = 0; return Promise.resolve(); }
      return new Promise((r) => walks.push({ who: player, x, speed, r }));
    },
    npcWalk(npc, x, speed = 70) {
      if (skipping) { npc.x = x; npc.vx = 0; return Promise.resolve(); }
      return new Promise((r) => walks.push({ who: npc, x, speed, r }));
    },
    pose(name) { player.cinePose = name; },
    perform(id) { if (!skipping) player.perform(id, world); },
    sfx(name) { if (!skipping) sfx(name); },
    bars(v) { hud.bars(v); },
    shake(v) { if (!skipping) fx.addShake(v); },
    ribbon(a, dur = 1) {
      const from = player.ribbonA;
      return c.tween((k) => { player.ribbonA = from + (a - from) * k; }, dur, 'out');
    },
  };

  return {
    api: c,
    get running() { return running; },
    async run(script, ctx) {
      running = true; skipping = false; time = 0;
      try { await script(c, ctx); }
      finally { running = false; skipping = false; finishAll(); }
    },
    skip() {
      if (!running || skipping) return;
      skipping = true;
      hud.say(null); hud.title(null);
      finishAll();
    },
    update(dt) {
      if (!running) return;
      time += dt;
      for (let i = tweens.length - 1; i >= 0; i--) {
        const tw = tweens[i], k = Math.min(1, (time - tw.t0) / tw.dur);
        tw.apply(tw.ease(k));
        if (k >= 1) { tweens.splice(i, 1); tw.r(); }
      }
      for (let i = waits.length - 1; i >= 0; i--) if (time >= waits[i].at) { waits[i].r(); waits.splice(i, 1); }
      for (let i = walks.length - 1; i >= 0; i--) {
        const w = walks[i], dx = w.x - w.who.x;
        if (w.who === player) {
          if (Math.abs(dx) < 8) { player.auto = 0; walks.splice(i, 1); w.r(); }
          else player.auto = Math.sign(dx) * w.speed * Math.min(1, 0.35 + Math.abs(dx) / 120);
        } else {
          const step = w.speed * dt;
          if (Math.abs(dx) <= step) { w.who.x = w.x; w.who.vx = 0; walks.splice(i, 1); w.r(); }
          else { w.who.vx = Math.sign(dx) * w.speed; w.who.face = Math.sign(dx); }
        }
      }
    },
  };
}
