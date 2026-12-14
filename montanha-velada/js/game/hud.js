// Interface do jogo em HTML (para usar as fontes e o estilo da página): vida em lanternas,
// barra do Fio Dourado, provérbios, cartões de capítulo, nome dos inimigos, barra do chefe,
// legendas das cinemáticas (com quem fala), título central, contador de golpes encadeados,
// cortina de tinta, pausa, tela final e botões de toque.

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
    <div class="g-say"><p class="who"></p><p class="txt"></p></div>
    <div class="g-title"><h2></h2><p></p></div>
    <div class="g-combo"><b></b><span>連</span><i></i></div>
    <div class="g-wipe"></div>
    <div class="g-loading">Preparando a tinta…</div>
    <div class="g-menu g-pause">
      <h3>Pausa</h3>
      <button type="button" data-act="resume">Continuar</button>
      <button type="button" data-act="exit">Sair da jornada</button>
      <dl class="g-keys-desktop">
        <dt>← → / A D</dt><dd>caminhar</dd>
        <dt>↑ / W / Espaço</dt><dd>saltar · no ar, de novo: salto mortal</dd>
        <dt>J / Z / clique</dt><dd>cajado (4 golpes) · ↓+J: lança ao ar · no ar: giro, ↓+J queda</dd>
        <dt>K / X</dt><dd>chute (3 golpes) · ↓+K: rasteira · no ar: mergulho · rolando: voadora</dd>
        <dt>L / Shift</dt><dd>rolar · para trás: mortal · no ar: arranque · na hora exata: o tempo para</dd>
        <dt>C / Q / botão direito</dt><dd>Fio Dourado (barra cheia)</dd>
        <dt>Enter</dt><dd>pular cinemática</dd>
      </dl>
      <dl class="g-keys-touch">
        <dt>◀ ▶</dt><dd>caminhar</dd>
        <dt>▼ Baixo</dt><dd>abaixar · combine com Cajado (lança/queda) ou Chute (rasteira)</dd>
        <dt>跳 Saltar</dt><dd>saltar · toque de novo no ar para salto mortal</dd>
        <dt>避 Esquiva</dt><dd>rolar · no ar: arranque · na hora exata: o tempo para</dd>
        <dt>棍 Cajado</dt><dd>combo de cajado (4 golpes) · no ar: giro</dd>
        <dt>踢 Chute</dt><dd>combo de chute (3 golpes) · rolando: voadora</dd>
        <dt>線 Fio</dt><dd>Fio Dourado (quando a barra dourada encher)</dd>
      </dl>
    </div>
    <div class="g-menu g-end">
      <p class="q"></p><p class="by"></p>
      <h3>Fim da jornada</h3>
      <button type="button" data-act="again">Jogar de novo</button>
      <button type="button" data-act="exit">Voltar à página</button>
    </div>
    <button type="button" class="g-skip">Pular ›</button>
    <div class="g-touch" aria-label="Controles de toque">
      <div class="g-touch-move">
        <div class="g-touch-row">
          <button type="button" data-k="left" aria-label="Andar para a esquerda" title="Esquerda"><b>◀</b></button>
          <button type="button" data-k="right" aria-label="Andar para a direita" title="Direita"><b>▶</b></button>
        </div>
        <div class="g-touch-row g-touch-row-center">
          <button type="button" data-k="down" aria-label="Abaixar ou golpe para baixo" title="Baixo"><b>▼</b><small>Baixo</small></button>
        </div>
      </div>
      <div class="g-touch-actions">
        <div class="g-touch-row">
          <button type="button" data-k="dash" aria-label="Esquivar ou rolar" title="Esquiva"><b>避</b><small>Esquiva</small></button>
          <button type="button" data-k="jump" aria-label="Saltar" title="Saltar"><b>跳</b><small>Saltar</small></button>
          <button type="button" data-k="thread" aria-label="Fio Dourado" title="Fio Dourado"><b>線</b><small>Fio</small></button>
        </div>
        <div class="g-touch-row g-touch-row-end">
          <button type="button" data-k="kick" aria-label="Chute" title="Chute"><b>踢</b><small>Chute</small></button>
          <button type="button" data-k="attack" class="big" aria-label="Golpe de cajado" title="Cajado"><b>棍</b><small>Cajado</small></button>
        </div>
      </div>
    </div>`;

  const $ = (s) => root.querySelector(s);
  const life = $('.g-life'), thread = $('.g-thread'), prov = $('.g-proverb'), foe = $('.g-foe');
  const card = $('.g-card'), hint = $('.g-hint'), boss = $('.g-boss'), wipeEl = $('.g-wipe');
  const sayEl = $('.g-say'), titleEl = $('.g-title'), comboEl = $('.g-combo');
  let provTimer, foeTimer, cardTimer, lastHp = -1, lastMax = -1, queue = [], showing = false, lastCombo = 0;

  // toque: usa setPointerCapture para não soltar o comando ao deslizar levemente o polegar
  const activePointers = new Map();
  const threadBtn = root.querySelector('.g-touch button[data-k="thread"]');
  const releasePointer = (e, fallbackBtn, fallbackKey) => {
    const pid = e?.pointerId;
    const rec = pid != null ? activePointers.get(pid) : null;
    const b = rec?.btn ?? fallbackBtn;
    const k = rec?.k ?? fallbackKey;
    if (pid != null) activePointers.delete(pid);
    if (!k) return;
    let stillHeld = false;
    for (const entry of activePointers.values()) {
      if (entry.k === k) { stillHeld = true; break; }
    }
    if (!stillHeld) {
      input.release(k);
      b?.classList.remove('on');
    }
  };
  const clearTouchVisuals = () => {
    activePointers.clear();
    root.querySelectorAll('.g-touch button.on').forEach((b) => b.classList.remove('on'));
  };
  root.querySelectorAll('.g-touch button').forEach((b) => {
    const k = b.dataset.k;
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.pointerType === 'touch') root.classList.add('touch');
      try { b.setPointerCapture(e.pointerId); } catch {}
      activePointers.set(e.pointerId, { btn: b, k });
      input.press(k);
      b.classList.add('on');
    });
    b.addEventListener('pointerup', (e) => { e.preventDefault(); releasePointer(e, b, k); });
    b.addEventListener('pointercancel', (e) => { e.preventDefault(); releasePointer(e, b, k); });
    b.addEventListener('lostpointercapture', (e) => releasePointer(e, b, k));
    b.addEventListener('contextmenu', (e) => e.preventDefault());
  });
  if (matchMedia('(pointer: coarse)').matches || matchMedia('(hover: none)').matches) root.classList.add('touch');
  const onFirstTouch = (e) => {
    if (e.pointerType === 'touch') {
      root.classList.add('touch');
      root.removeEventListener('pointerdown', onFirstTouch);
    }
  };
  root.addEventListener('pointerdown', onFirstTouch, { passive: true });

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
      const full = v >= 1;
      thread.classList.toggle('full', full);
      threadBtn?.classList.toggle('ready', full);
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
      clearTimeout(cardTimer);
      return new Promise((r) => { cardTimer = setTimeout(() => { card.classList.remove('on'); r(); }, 5600); });
    },
    // legenda: some (esmaece) antes de trocar o texto; quem fala aparece em dourado
    say(text, who) {
      if (!text) { sayEl.classList.remove('on'); return; }
      sayEl.querySelector('.who').textContent = who ?? '';
      sayEl.querySelector('.txt').textContent = text;
      sayEl.classList.toggle('has-who', !!who);
      sayEl.classList.remove('on'); void sayEl.offsetWidth; sayEl.classList.add('on');
    },
    title(big, small) {
      if (!big) { titleEl.classList.remove('on'); return; }
      titleEl.querySelector('h2').textContent = big;
      titleEl.querySelector('p').textContent = small ?? '';
      titleEl.classList.remove('on'); void titleEl.offsetWidth; titleEl.classList.add('on');
    },
    combo(n) {
      if (n === lastCombo) return;
      comboEl.classList.toggle('on', n >= 3);
      if (n >= 3) {
        comboEl.querySelector('b').textContent = n;
        comboEl.querySelector('i').textContent = n >= 30 ? 'Mestre do Cajado' : n >= 20 ? 'Tempestade' : n >= 12 ? 'Vendaval' : n >= 6 ? 'Brisa forte' : '';
        comboEl.classList.remove('pop'); void comboEl.offsetWidth; comboEl.classList.add('pop');
      }
      lastCombo = n;
    },
    hint(text) { hint.textContent = text ?? ''; hint.classList.toggle('on', !!text); },
    boss(name, frac) {
      boss.classList.toggle('on', !!name);
      if (name) { boss.querySelector('span').textContent = name; boss.style.setProperty('--f', Math.max(0, frac).toFixed(3)); }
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
      if (on) clearTouchVisuals();
    },
    clearTouch: clearTouchVisuals,
    isTouch: () => root.classList.contains('touch'),
    destroy() { root.removeEventListener('pointerdown', onFirstTouch); },
    skip(on) { $('.g-skip').classList.toggle('on', on); },
    on(sel, fn) { root.querySelectorAll(sel).forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); fn(b.dataset.act, e); })); },
  };
}
