// Peças comuns dos mini games e o terminal que os apresenta.
(function(){
  const C = window.ChemCore = window.ChemCore || {}, U = C.Utils, A = C.Art;
  const K = C.Kit = {};
  C.Games = {}; // tipo -> função(ctx) que devolve {check, reveal, destroy, direct}

  K.wait = ms => new Promise(r => setTimeout(r, ms));
  K.INK = '#ebe7df'; K.DIM = 'rgba(235,231,223,.62)'; K.GOOD = '#a9cf9a'; K.BAD = '#ec927c'; K.GOLD = '#f3d9a4';

  // Palco: canvas com área segura de 640 × 400 centrada em (0,0), nítido em qualquer tela.
  K.stage = (host, draw, {w = 640, h = 400, label = ''} = {}) => {
    const box = U.el(`<div class="stage"><canvas role="img" aria-label="${U.escape(label)}"></canvas></div>`), cv = box.firstElementChild, g = cv.getContext('2d');
    host.appendChild(box);
    const st = {box, cv, g, w, h, scale:1, L:-w / 2, R:w / 2, T:-h / 2, B:h / 2, t:0, alive:true};
    let last = performance.now(), dpr = 1;
    const size = () => {
      const cw = box.clientWidth, ch = box.clientHeight; if (!cw || !ch) return;
      dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
      st.scale = Math.min(cw / w, ch / h); st.L = -cw / 2 / st.scale; st.R = -st.L; st.T = -ch / 2 / st.scale; st.B = -st.T;
    };
    const ro = new ResizeObserver(size); ro.observe(box); size();
    const frame = now => {
      if (!st.alive || !cv.isConnected) { ro.disconnect(); return; }
      const dt = U.clamp((now - last) / 1000, 0, .05); last = now; st.t += dt;
      const k = dpr * st.scale; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(k, 0, 0, k, cv.width / 2, cv.height / 2); g.globalAlpha = 1; g.textAlign = 'center';
      draw(g, st.t, dt, st); requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
    st.at = e => { const r = cv.getBoundingClientRect(); return {x:(e.clientX - r.left - r.width / 2) / st.scale, y:(e.clientY - r.top - r.height / 2) / st.scale}; };
    st.stop = () => { st.alive = false; ro.disconnect(); };
    // Arrastar para girar: usado em todos os modelos 3D.
    st.spin = (speed = .5) => { const s = {ry:.5, rx:.3, held:false}; let p; cv.style.cursor = 'grab'; cv.style.touchAction = 'none'; cv.addEventListener('pointerdown', e => { s.held = true; p = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); }); cv.addEventListener('pointermove', e => { if (!s.held) return; s.ry += (e.clientX - p[0]) * .012; s.rx = U.clamp(s.rx - (e.clientY - p[1]) * .012, -1.4, 1.4); p = [e.clientX, e.clientY]; }); const up = () => { s.held = false; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); s.step = dt => { if (!s.held) s.ry += dt * speed; }; return s; };
    return st;
  };
  // Bancada: assenta os objetos em um plano iluminado.
  K.bench = (g, st, y) => { const d = g.createLinearGradient(st.L, 0, st.R, 0); d.addColorStop(0, 'rgba(235,231,223,0)'); d.addColorStop(.5, 'rgba(235,231,223,.3)'); d.addColorStop(1, 'rgba(235,231,223,0)'); g.fillStyle = d; g.fillRect(st.L, y, st.R - st.L, 1.2); const s = g.createRadialGradient(0, 0, 0, 0, 0, 300); s.addColorStop(0, 'rgba(235,231,223,.09)'); s.addColorStop(1, 'rgba(235,231,223,0)'); g.save(); g.translate(0, y); g.scale(1, .2); g.fillStyle = s; g.beginPath(); g.arc(0, 0, 300, 0, Math.PI); g.fill(); g.restore(); };
  K.text = (g, s, x, y, size = 15, color = K.INK, weight = 400, align = 'center') => U.chemDraw(g, s, x, y, {size, color, weight, align});

  // ---------- controles ----------
  K.row = (host, cls = '') => { const r = U.el(`<div class="controls ${cls}"></div>`); host.appendChild(r); return r; };
  K.slider = (host, {label, min, max, step, value, unit = '', digits = 2, on}) => {
    const id = U.id('f'), e = U.el(`<div class="field"><label for="${id}">${U.escape(label)}</label><output for="${id}"></output><div class="slide"><button type="button" class="nudge" aria-label="Diminuir ${U.escape(label)}">−</button><input id="${id}" type="range" min="${min}" max="${max}" step="${step}"><button type="button" class="nudge" aria-label="Aumentar ${U.escape(label)}">+</button></div></div>`);
    const i = e.querySelector('input'), o = e.querySelector('output'), [less, more] = e.querySelectorAll('.nudge');
    const api = {el:e, get value() { return +i.value; }, set(v, quiet) { i.value = v; o.textContent = `${U.num(+i.value, digits)}${unit ? ' ' + unit : ''}`; i.style.setProperty('--fill', `${(i.value - min) / (max - min) * 100}%`); if (!quiet) on?.(+i.value); }, lock(v) { i.disabled = less.disabled = more.disabled = v; }};
    i.addEventListener('input', () => api.set(i.value)); K.hold(less, () => api.set(+i.value - +step)); K.hold(more, () => api.set(+i.value + +step));
    host.appendChild(e); api.set(value, true); return api;
  };
  // Segurar o botão repete a ação, cada vez mais rápido.
  K.hold = (btn, fn) => { let t; const stop = () => clearTimeout(t); btn.addEventListener('pointerdown', e => { if (e.button) return; fn(); let d = 380; const again = () => { if (btn.disabled || !btn.isConnected) return; fn(); d = Math.max(45, d * .78); t = setTimeout(again, d); }; t = setTimeout(again, d); }); for (const n of ['pointerup', 'pointerleave', 'pointercancel']) btn.addEventListener(n, stop); btn.addEventListener('click', e => { if (e.detail === 0) fn(); }); };
  K.stepper = (host, {label, min = 0, max = 99, value, tone = '', on}) => {
    const e = U.el(`<div class="field stepper ${tone}"><span class="lab">${label}</span><div class="step"><button type="button" class="nudge" aria-label="Menos">−</button><output aria-live="polite"></output><button type="button" class="nudge" aria-label="Mais">+</button></div></div>`), o = e.querySelector('output'), [less, more] = e.querySelectorAll('.nudge');
    let v = value; const api = {el:e, get value() { return v; }, set(n, quiet) { v = U.clamp(n, min, max); o.textContent = v; less.disabled = v <= min; more.disabled = v >= max; if (!quiet) on?.(v); }};
    K.hold(less, () => api.set(v - 1)); K.hold(more, () => api.set(v + 1)); host.appendChild(e); api.set(value, true); return api;
  };
  K.segment = (host, {label, options, value = null, on}) => {
    const e = U.el(`<div class="field"><span class="lab">${U.chem(label)}</span><div class="segment" role="group" aria-label="${U.escape(label)}">${options.map((o, i) => `<button type="button" data-i="${i}" aria-pressed="false">${U.chem(o)}</button>`).join('')}</div></div>`), bs = [...e.querySelectorAll('button')];
    let v = null; const api = {el:e, get value() { return v; }, set(n, quiet) { v = n; bs.forEach((b, i) => b.setAttribute('aria-pressed', String(options[i] === v))); if (!quiet) on?.(v); }, mark(ok) { e.classList.toggle('bad', !ok); }};
    bs.forEach((b, i) => b.addEventListener('click', () => { e.classList.remove('bad'); api.set(options[i]); })); host.appendChild(e); api.set(value, true); return api;
  };
  // Avança um valor de 0 a 1 em ms (para animações de resultado).
  K.tween = (ms, fn) => new Promise(done => { const t0 = performance.now(); const f = now => { const k = U.clamp((now - t0) / ms, 0, 1); fn(k); if (k < 1) requestAnimationFrame(f); else done(); }; requestAnimationFrame(f); });

  // ---------- terminal ----------
  class Terminal {
    constructor(audio) { this.audio = audio; this.el = null; }
    // opts: kicker, accent, guided, project, allowReveal, partial, closeLabel, onClose(result)
    open(ch, opts = {}) {
      this.dispose(); this.ch = ch; this.opts = opts; this.done = false; this.busy = false;
      this.score = opts.partial || {errors:0, hints:0, revealed:false};
      const e = this.el = U.el(`<section class="terminal" role="dialog" aria-modal="true" aria-labelledby="t-title" style="--accent:${opts.accent || '#9ec9e6'}">
        <header class="t-head"><div><p class="kicker">${U.escape(opts.kicker || 'Desafio')}<span data-round></span></p><h2 id="t-title">${U.escape(ch.title)}</h2></div><button type="button" class="round" data-close aria-label="${U.escape(opts.closeLabel || 'Voltar')}" title="${U.escape(opts.closeLabel || 'Voltar')}">×</button></header>
        <p class="t-ask">${U.chem(ch.ask)}</p><div class="t-body game-${ch.type}" data-body></div>
        <footer class="t-foot"><p class="t-msg" role="status" data-msg></p><div class="t-actions"><button type="button" class="quiet" data-hint>Indício</button><button type="button" class="quiet" data-reveal hidden>Ver resolução</button><button type="button" class="main" data-go>Validar</button></div></footer></section>`);
      document.body.appendChild(e); document.body.classList.add('locked');
      const q = s => e.querySelector(s); this.msg = q('[data-msg]'); this.go = q('[data-go]'); this.hintBtn = q('[data-hint]'); this.revealBtn = q('[data-reveal]');
      const host = q('[data-body]'); this.hintBtn.hidden = !ch.hint || opts.guided === false || !!opts.project;
      this.game = C.Games[ch.type]({host, ch, audio:this.audio, guided:opts.guided !== false, accent:opts.accent || '#9ec9e6', free:false, miss:m => this.miss(m), good:m => this.say(m, 'good'), win:() => this.win(), round:(i, n) => { q('[data-round]').textContent = n > 1 ? ` · ${i} de ${n}` : ''; }, ask:t => { q('.t-ask').innerHTML = U.chem(t); }});
      this.go.hidden = !!this.game.direct;
      q('[data-close]').onclick = () => this.close(); this.hintBtn.onclick = () => this.hint(); this.revealBtn.onclick = () => this.reveal(); this.go.onclick = () => this.done ? this.close() : this.check();
      this.keys = ev => { if (ev.key === 'Escape' && !document.querySelector('.sheet')) { ev.preventDefault(); this.close(); } }; window.addEventListener('keydown', this.keys);
      if (this.score.errors >= 3) this.offerReveal();
      e.tabIndex = -1; e.focus({preventScroll:true});
    }
    say(text, kind = '') { this.msg.className = 't-msg ' + kind; this.msg.innerHTML = U.chem(text || ''); }
    hint() { this.score.hints++; this.hintBtn.hidden = true; this.audio.sfx('open'); this.say(this.ch.hint, 'tip'); }
    offerReveal() { if (this.opts.allowReveal !== false && !this.opts.project && this.game?.reveal && !this.done) this.revealBtn.hidden = false; }
    miss(text) {
      this.score.errors++; this.audio.sfx('error');
      this.say(this.opts.project ? 'Ainda não fecha. Discutam as evidências e tentem de novo.' : text, 'bad');
      this.el.classList.remove('shake'); void this.el.offsetWidth; this.el.classList.add('shake');
      if (this.score.errors >= 3) this.offerReveal();
    }
    // check() devolve true (acertou), texto (o que falta) ou {next:texto} (próxima rodada).
    async check() {
      if (this.busy || this.done) return; this.busy = true; this.go.disabled = true; const el = this.el;
      const r = await this.game.check(); if (this.el !== el) return;
      this.busy = false; this.go.disabled = false;
      if (r === true) this.win(); else if (r && r.next) { this.audio.sfx('success'); this.say(r.next, 'good'); } else this.miss(r || 'Ainda não fecha. Revise a relação entre as variáveis.');
    }
    win() {
      if (this.done) return; this.done = true; this.audio.sfx('success'); this.el.classList.add('solved'); this.hintBtn.hidden = this.revealBtn.hidden = true;
      this.say(this.ch.why, 'good'); this.go.hidden = false; this.go.disabled = false; this.go.textContent = 'Continuar'; this.go.focus({preventScroll:true});
    }
    reveal() { this.score.revealed = true; this.audio.sfx('reveal'); this.game.reveal(); this.done = true; this.hintBtn.hidden = this.revealBtn.hidden = true; this.say(this.ch.why, 'tip'); this.go.hidden = false; this.go.disabled = false; this.go.textContent = 'Continuar'; this.go.focus({preventScroll:true}); }
    dispose() { if (!this.el) return; this.game?.destroy?.(); window.removeEventListener('keydown', this.keys); this.el.remove(); this.el = null; this.game = null; if (!document.querySelector('.terminal,.sheet')) document.body.classList.remove('locked'); }
    close() {
      if (!this.el) return; const s = this.score, solved = this.done, cb = this.opts.onClose;
      this.dispose(); cb?.({solved, ...s, accuracy:s.revealed ? 0 : U.clamp(1 - s.errors * .2 - s.hints * .1, .2, 1)}, s);
    }
  }
  C.Terminal = Terminal;
})();
