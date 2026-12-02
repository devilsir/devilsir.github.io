// Interface do jogo em HTML (para usar as fontes e o estilo da página): vida em lanternas,
// barra do Fio Dourado, provérbios, cartões de capítulo, nome dos inimigos, barra do chefe,
// texto da cinemática, cortina de tinta, pausa, tela final e botões de toque.

const LANTERN = '<svg viewBox="0 0 24 30" aria-hidden="true"><path d="M3 9 Q12 3 21 9 L19 23 Q12 27 5 23 Z"/><path d="M8 3 H16 M12 0 V3 M9 27 H15" stroke-width="2" fill="none"/></svg>';

export function createHud(root, input) {
  root.innerHTML = `
    <canvas class="g-canvas"></canvas>
    <div class="g-bars"></div>
    <div class="g-hud">
      <div class="g-life"></div>
      <div class="g-thread"><i></i><span>Fio Dourado</span></div>
    </div>
    <div class="g-buttons">
      <button type="button" class="g-pause-btn" aria-label="Pausar">❚❚</button>
    </div>
    <div class="g-proverb" aria-live="polite"><p class="q"></p><p class="by"></p></div>
    <div class="g-foe"><p class="n"></p><p class="l"></p></div>
    <div class="g-card"><span class="num"></span><p class="chap"></p><h2></h2><i class="u"></i><p class="line"></p></div>
    <div class="g-hint"></div>
    <div class="g-boss"><span></span><i><b></b></i></div>
    <div class="g-cine"></div>
    <div class="g-wipe"></div>
    <div class="g-loading">Preparando a tinta…</div>
    <div class="g-menu g-pause">
      <h3>Pausa</h3>
      <button type="button" data-act="resume">Continuar</button>
      <button type="button" data-act="exit">Sair da jornada</button>
      <dl>
        <dt>← → / A D</dt><dd>caminhar</dd>
        <dt>↑ / W / Espaço</dt><dd>saltar</dd>
        <dt>J / Z / clique</dt><dd>golpear (combo de 3)</dd>
        <dt>K / X / Shift</dt><dd>esquivar</dd>
        <dt>L / C / botão direito</dt><dd>Fio Dourado (barra cheia)</dd>
      </dl>
    </div>
    <div class="g-menu g-end">
      <p class="q"></p><p class="by"></p>
      <h3>Fim da jornada</h3>
      <button type="button" data-act="again">Jogar de novo</button>
      <button type="button" data-act="exit">Voltar à página</button>
    </div>
    <button type="button" class="g-skip">Pular ›</button>
    <div class="g-touch">
      <button type="button" data-k="left">◀</button><button type="button" data-k="right">▶</button>
      <span></span>
      <button type="button" data-k="jump">跳</button><button type="button" data-k="dash">避</button>
      <button type="button" data-k="attack" class="big">擊</button><button type="button" data-k="thread">線</button>
    </div>`;

  const $ = (s) => root.querySelector(s);
  const life = $('.g-life'), thread = $('.g-thread'), prov = $('.g-proverb'), foe = $('.g-foe');
  const card = $('.g-card'), hint = $('.g-hint'), boss = $('.g-boss'), cine = $('.g-cine'), wipeEl = $('.g-wipe');
  let provTimer, foeTimer, lastHp = -1, lastMax = -1, queue = [], showing = false;

  // toque: segura = held; solta = libera
  root.querySelectorAll('.g-touch button').forEach((b) => {
    const k = b.dataset.k;
    const down = (e) => { e.preventDefault(); input.press(k); b.classList.add('on'); };
    const up = (e) => { e.preventDefault(); input.release(k); b.classList.remove('on'); };
    b.addEventListener('pointerdown', down);
    b.addEventListener('pointerup', up);
    b.addEventListener('pointerleave', up);
    b.addEventListener('pointercancel', up);
  });
  if (matchMedia('(pointer: coarse)').matches) root.classList.add('touch');

  function nextProverb() {
    if (!queue.length) { showing = false; return; }
    showing = true;
    const [q, by] = queue.shift();
    prov.querySelector('.q').textContent = q;
    prov.querySelector('.by').textContent = by ? `— ${by}` : '';
    prov.classList.remove('on');
    void prov.offsetWidth;
    prov.classList.add('on');
    clearTimeout(provTimer);
    provTimer = setTimeout(() => { prov.classList.remove('on'); setTimeout(nextProverb, 900); }, 4200 + q.length * 45);
  }

  return {
    canvas: $('.g-canvas'),
    loading(on) { $('.g-loading').classList.toggle('on', on); },
    setLife(hp, max) {
      if (hp === lastHp && max === lastMax) return;
      if (max !== lastMax) life.innerHTML = Array.from({ length: max }, () => `<span>${LANTERN}</span>`).join('');
      [...life.children].forEach((s, i) => s.classList.toggle('off', i >= hp));
      if (hp < lastHp) { life.classList.remove('hurt'); void life.offsetWidth; life.classList.add('hurt'); }
      lastHp = hp; lastMax = max;
    },
    setMeter(v) {
      thread.style.setProperty('--m', v.toFixed(3));
      thread.classList.toggle('full', v >= 1);
    },
    proverb(q, by) { queue.push([q, by]); if (!showing) nextProverb(); },
    hush() { queue = []; clearTimeout(provTimer); prov.classList.remove('on'); showing = false; },
    foe(name, line) {
      // não briga com o cartão do capítulo: espera ele sair
      if (card.classList.contains('on')) { setTimeout(() => this.foe(name, line), 800); return; }
      foe.querySelector('.n').textContent = name;
      foe.querySelector('.l').textContent = line ?? '';
      foe.classList.remove('on'); void foe.offsetWidth; foe.classList.add('on');
      clearTimeout(foeTimer);
      foeTimer = setTimeout(() => foe.classList.remove('on'), 3800);
    },
    card(stage) {
      card.querySelector('.num').textContent = stage.num;
      card.querySelector('.chap').textContent = stage.title;
      card.querySelector('h2').textContent = stage.name;
      card.querySelector('.line').textContent = stage.line;
      card.classList.remove('on'); void card.offsetWidth; card.classList.add('on');
      return new Promise((r) => setTimeout(() => { card.classList.remove('on'); r(); }, 5200));
    },
    hint(text) { hint.textContent = text ?? ''; hint.classList.toggle('on', !!text); },
    boss(name, frac) {
      boss.classList.toggle('on', !!name);
      if (name) { boss.querySelector('span').textContent = name; boss.style.setProperty('--f', Math.max(0, frac).toFixed(3)); }
    },
    cine(text, big) {
      cine.classList.remove('on');
      if (!text) return;
      cine.innerHTML = text;
      cine.classList.toggle('big', !!big);
      void cine.offsetWidth;
      cine.classList.add('on');
    },
    bars(v) { root.style.setProperty('--bars', v); },
    // cortina de tinta: true = cobre, false = abre
    wipe(cover) {
      wipeEl.classList.toggle('on', cover);
      return new Promise((r) => setTimeout(r, 900));
    },
    menu(which, on, q) {
      const m = $(`.g-${which}`);
      if (q) { m.querySelector('.q').textContent = q[0]; m.querySelector('.by').textContent = `— ${q[1]}`; }
      m.classList.toggle('on', on);
    },
    skip(on) { $('.g-skip').classList.toggle('on', on); },
    on(sel, fn) { root.querySelectorAll(sel).forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); fn(b.dataset.act, e); })); },
  };
}
