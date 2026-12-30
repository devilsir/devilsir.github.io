import { MINIGAMES, PETS } from './config.js';
import { clamp, randomBetween, wait } from './utils.js';

const GOALS = {
  chase: ['Pegue o novelo aceso antes que o anel se feche. O dourado vale dois.', 'Grab the glowing yarn before its ring closes. Gold counts double.'],
  stars: ['Apare as estrelas com a cesta e desvie das nuvens de chuva.', 'Catch stars in the basket and dodge the storm clouds.'],
  light: ['Veja a ordem em que as lanternas acendem e repita.', 'Watch the order the lanterns light up, then repeat it.'],
  hidden: ['Abra as caixas. Quanto mais quente, mais perto está o petisco.', 'Open the boxes. The warmer it gets, the closer the treat.'],
  rhythm: ['Toque cada nota quando ela cruzar a linha.', 'Hit each note as it crosses the line.'],
  obstacle: ['Pule as caixas, abaixe nas fitas e pegue os petiscos.', 'Jump over crates, duck under ribbons and grab treats.'],
  memory: ['Decore as cartas na espiada e encontre os pares.', 'Memorize the cards during the peek, then find the pairs.'],
  maze: ['Leve seu pet até o portão e recolha o orvalho no caminho.', 'Guide your pet to the gate and collect dew on the way.']
};

const shuffle = (items) => {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swap]] = [copy[swap], copy[index]];
  }
  return copy;
};

const MEMORY_CARDS = [
  {
    id: 'ball',
    accent: '#ff8a5b',
    bg: 'linear-gradient(145deg, #fff4e6, #ffd9b8)',
    svg: '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="17" fill="#ff8a5b"/><path d="M10 17c7 4 21 4 28 0M10 31c7-4 21-4 28 0" fill="none" stroke="#fff7ec" stroke-width="3.5" stroke-linecap="round"/><circle cx="19" cy="18" r="3" fill="#fff7ec" opacity=".65"/></svg>'
  },
  {
    id: 'bone',
    accent: '#e39b4f',
    bg: 'linear-gradient(145deg, #fff9ec, #f7e1b5)',
    svg: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M14 19a5 5 0 1 1 3-9 5 5 0 0 1 5 5h4a5 5 0 1 1 8 4 5 5 0 1 1-3 9 5 5 0 0 1-5-5h-4a5 5 0 1 1-8-4Z" fill="#d98c42" stroke="#fff9ec" stroke-width="2"/></svg>'
  },
  {
    id: 'fish',
    accent: '#59a9dc',
    bg: 'linear-gradient(145deg, #eef9ff, #c5e8fa)',
    svg: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M9 24c5-9 17-12 25-6l6-5v22l-6-5c-8 6-20 3-25-6Z" fill="#4f9fd6"/><circle cx="18" cy="22" r="2.6" fill="#fff"/><path d="M25 19c-2 3-2 7 0 10" fill="none" stroke="#c5e8fa" stroke-width="2.5" stroke-linecap="round"/></svg>'
  },
  {
    id: 'bell',
    accent: '#e6b43c',
    bg: 'linear-gradient(145deg, #fffbe8, #fce8a6)',
    svg: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 10c-7 0-12 5-12 12v8l-4 4h32l-4-4v-8c0-7-5-12-12-12Z" fill="#e5ad2f"/><circle cx="24" cy="37" r="4" fill="#c9851a"/><circle cx="24" cy="9" r="2.6" fill="#c9851a"/></svg>'
  },
  {
    id: 'butterfly',
    accent: '#c074d6',
    bg: 'linear-gradient(145deg, #fcf0ff, #e7c6f7)',
    svg: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 24c-4-11-15-13-16-5-1 6 5 9 11 8-6 2-9 7-5 11 4 4 9 0 10-7 1 7 6 11 10 7 4-4 1-9-5-11 6 1 12-2 11-8-1-8-12-6-16 5Z" fill="#b76ad1"/><rect x="22.5" y="15" width="3" height="19" rx="1.5" fill="#6b3d7d"/></svg>'
  },
  {
    id: 'moon',
    accent: '#6f7ed6',
    bg: 'linear-gradient(145deg, #f0f2ff, #d1d8fb)',
    svg: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M30 11a14 14 0 1 0 7 25 12 12 0 1 1-7-25Z" fill="#6575d1"/><path d="M33 15l1.5 3.5L38 20l-3.5 1.5L33 25l-1.5-3.5L28 20l3.5-1.5Z" fill="#f7c84d"/></svg>'
  },
  {
    id: 'feather',
    accent: '#4cb896',
    bg: 'linear-gradient(145deg, #ecfff8, #bfeede)',
    svg: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M37 11C23 11 14 21 12 36c15-2 25-11 25-25Z" fill="#46b290"/><path d="M11 37L32 16" stroke="#fff" stroke-width="2.8" stroke-linecap="round"/></svg>'
  },
  {
    id: 'cookie',
    accent: '#d96e8c',
    bg: 'linear-gradient(145deg, #fff0f5, #fbc9da)',
    svg: '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="15" fill="#df6e8d"/><circle cx="19" cy="19" r="2.6" fill="#fff4f7"/><circle cx="29" cy="21" r="2.2" fill="#fff4f7"/><circle cx="22" cy="29" r="2.5" fill="#fff4f7"/><circle cx="30" cy="29" r="2" fill="#fff4f7"/></svg>'
  }
];

export class MinigameManager {
  constructor({ root, scene, store, audio, onComplete, onCaption }) {
    this.root = root;
    this.scene = scene;
    this.store = store;
    this.audio = audio;
    this.onComplete = onComplete;
    this.onCaption = onCaption;
    this.active = null;
    this.cleanups = [];
  }

  get language() { return this.store.settings.language; }

  getGame(id) { return MINIGAMES.find((game) => game.id === id); }

  async start(id) {
    this.stop();
    const game = this.getGame(id);
    if (!game) return;
    this.active = { id, game, score: 0, completed: false, metrics: {} };
    this.root.innerHTML = '';
    this.root.dataset.game = id;
    this.root.classList.remove('is-complete');
    const avatarUrl = this.scene.getPetAvatarDataUrl?.() || '';
    const intro = document.createElement('div');
    intro.className = 'game-intro';
    intro.innerHTML = `
      ${avatarUrl ? `<img class="game-intro-avatar" src="${avatarUrl}" alt="" draggable="false">` : ''}
      <p>${GOALS[id]?.[this.language === 'en' ? 1 : 0] || game.description}</p>
      <small>${game.controls || ''}</small>
    `;
    const begin = document.createElement('button');
    begin.type = 'button';
    begin.className = 'button button-large';
    begin.textContent = this.language === 'en' ? 'Start' : 'Começar';
    intro.append(begin);
    this.root.append(intro);
    begin.focus({ preventScroll: true });
    const token = this.active;
    const started = await new Promise((resolve) => {
      begin.addEventListener('click', () => resolve(true), { once: true });
      this.register(() => resolve(false));
    });
    if (!started || this.active !== token) return;
    this.cleanups.length = 0;
    intro.remove();
    if (!this.active || this.active.id !== id) return;
    const handler = this[`run_${id}`]?.bind(this);
    if (handler) await handler();
  }

  flushCleanups() {
    this.cleanups.splice(0).forEach((cleanup) => {
      try { cleanup(); } catch {}
    });
  }

  stop() {
    this.flushCleanups();
    this.active = null;
    this.root.innerHTML = '';
    this.root.removeAttribute('data-game');
    this.root.classList.remove('is-complete');
    this.scene.playAnimation('idle', { fade: 0.25, force: true });
  }

  register(cleanup) { this.cleanups.push(cleanup); }

  schedule(callback, milliseconds) {
    const timeout = setTimeout(callback, milliseconds);
    this.register(() => clearTimeout(timeout));
    return timeout;
  }

  spawnPopup(container, xPct, yPct, text, variant = 'good') {
    if (!container || !this.active) return;
    const popup = document.createElement('div');
    popup.className = `game-popup is-${variant}`;
    popup.style.left = `${clamp(xPct, 10, 90)}%`;
    popup.style.top = `${clamp(yPct, 12, 86)}%`;
    popup.textContent = text;
    container.append(popup);
    this.schedule(() => popup.remove(), 680);
  }

  spawnBurst(container, xPct, yPct, color = '#ffe066', count = 7) {
    if (!container || !this.active || this.store.settings.reducedMotion) return;
    const burst = document.createElement('div');
    burst.className = 'game-burst';
    burst.style.left = `${clamp(xPct, 4, 96)}%`;
    burst.style.top = `${clamp(yPct, 4, 96)}%`;
    for (let i = 0; i < count; i += 1) {
      const dot = document.createElement('i');
      const angle = (Math.PI * 2 * i) / count + randomBetween(-0.25, 0.25);
      const distance = randomBetween(24, 54);
      dot.style.setProperty('--dx', `${Math.cos(angle) * distance}px`);
      dot.style.setProperty('--dy', `${Math.sin(angle) * distance}px`);
      dot.style.setProperty('--burst-color', color);
      burst.append(dot);
    }
    container.append(burst);
    this.schedule(() => burst.remove(), 520);
  }

  spawnConfetti() {
    if (this.store.settings.reducedMotion || !this.root) return;
    const colors = ['#ffd85f', '#ff8b8b', '#78dfbd', '#a988ff', '#77c8ff'];
    const wrap = document.createElement('div');
    wrap.className = 'game-confetti';
    for (let i = 0; i < 18; i += 1) {
      const piece = document.createElement('i');
      piece.style.left = `${randomBetween(8, 92)}%`;
      piece.style.setProperty('--confetti-color', colors[i % colors.length]);
      piece.style.setProperty('--confetti-delay', `${randomBetween(0, 220)}ms`);
      piece.style.setProperty('--confetti-drift', `${randomBetween(-45, 45)}px`);
      wrap.append(piece);
    }
    this.root.append(wrap);
    setTimeout(() => wrap.remove(), 1100);
  }

  complete(success = true, options = {}) {
    if (!this.active || this.active.completed) return;
    this.active.completed = true;
    this.flushCleanups();
    this.root.classList.add('is-complete');
    const { game, id } = this.active;
    const personality = PETS[this.store.active.companionId]?.modifiers || {};
    const personalityMultiplier = id === 'obstacle' ? personality.obstacle || 1 : 1;
    const bonus = Number(options.bonus) || 0;
    const rating = clamp(Number(options.rating) || (success ? 2 : 1), 1, 3);
    const currency = success
      ? Math.round((game.reward + bonus + rating * 2) * personalityMultiplier)
      : Math.round(game.reward * 0.35);
    const xp = success
      ? Math.round((game.xp + rating * 2) * personalityMultiplier)
      : Math.round(game.xp * 0.4);
    const score = Number.isFinite(options.score) ? Math.round(options.score) : currency * 10;

    this.store.modifyStats({
      happiness: success ? 12 + rating : 5,
      energy: success ? -5 : -3,
      bond: success ? 3 + rating * 0.35 : 1.2,
      hygiene: -1.1
    }, `game-${id}`);
    this.store.gainProgress(xp, currency);
    this.store.track('play');
    if (!this.store.active.achievements.includes('first-game')) this.store.active.achievements.push('first-game');
    if (id === 'hidden' && success) this.store.track('play-hidden');
    this.scene.spawnParticles(success ? 'star' : 'heart', success ? 10 + rating * 2 : 5);
    this.audio.play(success ? 'positive' : 'toy', { rate: success ? 0.96 + rating * 0.06 : 0.8 });
    if (success) {
      this.spawnConfetti();
      this.scene.triggerJump();
    } else {
      this.scene.playAnimation('idle', { fade: 0.25, force: true });
    }
    this.onComplete?.({ success, currency, xp, game, rating, score, detail: options.detail || '' });
  }

  createHud(instruction, durationSeconds = 30) {
    const hud = document.createElement('div');
    hud.className = 'game-hud';
    hud.innerHTML = `
      <span class="game-instruction">${instruction}</span>
      <span class="game-status" aria-live="polite"></span>
      <span class="game-score">0</span>
      <span class="game-timer">${durationSeconds}</span>
      <div class="game-progress"><i style="width:0%"></i></div>
    `;
    this.root.append(hud);
    const scoreEl = hud.querySelector('.game-score');
    const progressBar = hud.querySelector('.game-progress i');
    return {
      hud,
      instruction: hud.querySelector('.game-instruction'),
      status: hud.querySelector('.game-status'),
      score: scoreEl,
      timer: hud.querySelector('.game-timer'),
      setProgress: (ratio) => {
        progressBar.style.width = `${clamp(ratio * 100, 0, 100)}%`;
      },
      bumpScore: () => {
        scoreEl.classList.remove('is-pop');
        void scoreEl.offsetWidth;
        scoreEl.classList.add('is-pop');
      }
    };
  }

  runTimer(seconds, onEnd, timerElement) {
    const startedAt = performance.now();
    let lastShown = seconds;
    timerElement.textContent = String(seconds);
    const interval = setInterval(() => {
      if (!this.active || this.active.completed) return;
      const remaining = Math.max(0, seconds - (performance.now() - startedAt) / 1000);
      const shown = Math.ceil(remaining);
      if (shown !== lastShown) {
        lastShown = shown;
        timerElement.textContent = String(shown);
        timerElement.classList.toggle('is-urgent', shown <= 5);
      }
      if (remaining <= 0) onEnd();
    }, 100);
    this.register(() => clearInterval(interval));
  }

  /* =====================================================================
     1. TOY DASH (chase)
     ===================================================================== */
  async run_chase() {
    const simplified = this.store.settings.simplifiedGames;
    const targetHits = simplified ? 10 : 15;
    const targetCount = simplified ? 3 : 4;
    const maxMisses = 4;
    const { score, timer, status, instruction, setProgress, bumpScore } = this.createHud(`Catch the glowing toy ${targetHits} times`, 32);
    const arena = document.createElement('div');
    arena.className = 'toy-dash-arena';
    this.root.append(arena);

    const slots = [
      [16, 24], [48, 20], [82, 26],
      [20, 68], [52, 72], [82, 64],
      [34, 44], [66, 46]
    ];

    const targets = Array.from({ length: targetCount }, (_, index) => {
      const target = document.createElement('button');
      target.type = 'button';
      target.className = 'toy-dash-target';
      target.setAttribute('aria-label', `Toy ${index + 1}`);
      target.innerHTML = `
        <svg class="toy-ring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44"/></svg>
        <span class="toy-ball"></span>
        <kbd class="toy-key">${index + 1}</kbd>
      `;
      arena.append(target);
      return {
        el: target,
        baseX: 50,
        baseY: 50,
        x: 50,
        y: 50,
        phase: randomBetween(0, Math.PI * 2),
        orbitX: randomBetween(2.2, 4.5),
        orbitY: randomBetween(2, 4)
      };
    });

    let realIndex = 0;
    let isGolden = false;
    let hits = 0;
    let misses = 0;
    let combo = 0;
    let bestCombo = 0;
    let goldenCaught = 0;
    let roundResolved = true;
    let roundStartedAt = performance.now();
    let roundDuration = simplified ? 1950 : 1550;
    let roundTimeout = null;

    const updateHud = () => {
      const hearts = `${'♥'.repeat(Math.max(0, maxMisses - misses))}${'♡'.repeat(Math.min(maxMisses, misses))}`;
      score.textContent = `${hits}/${targetHits}`;
      status.textContent = combo > 1 ? `${hearts} · Combo ×${combo}` : hearts;
      setProgress(hits / targetHits);
      arena.classList.toggle('is-fever', combo >= 4);
    };

    const refresh = () => {
      if (!this.active || this.active.completed) return;
      if (!roundResolved) {
        misses += 1;
        combo = 0;
        arena.classList.add('is-shake');
        this.schedule(() => arena.classList.remove('is-shake'), 220);
        this.spawnPopup(arena, targets[realIndex].x, targets[realIndex].y, 'Missed!', 'miss');
        this.audio.play('land', { rate: 0.72, volume: 0.42 });
        updateHud();
        if (misses >= maxMisses) {
          this.complete(false, { detail: `${hits} toys caught`, score: hits * 45 + bestCombo * 20 });
          return;
        }
      }
      roundResolved = false;
      realIndex = Math.floor(Math.random() * targets.length);
      isGolden = (hits > 0 && hits % 4 === 0) || Math.random() < 0.18;
      const paceReduction = Math.min(340, hits * 22);
      roundDuration = Math.max(simplified ? 1250 : 960, (simplified ? 1950 : 1520) - paceReduction - (isGolden ? 120 : 0));
      roundStartedAt = performance.now();

      const positions = shuffle(slots);
      targets.forEach((entry, index) => {
        const isReal = index === realIndex;
        entry.baseX = positions[index][0];
        entry.baseY = positions[index][1];
        entry.x = entry.baseX;
        entry.y = entry.baseY;
        entry.phase = randomBetween(0, Math.PI * 2);
        entry.el.classList.toggle('is-real', isReal);
        entry.el.classList.toggle('is-golden', isReal && isGolden);
        entry.el.classList.toggle('is-decoy', !isReal);
        entry.el.style.setProperty('--round-ms', `${roundDuration}ms`);
        entry.el.style.left = `${entry.x}%`;
        entry.el.style.top = `${entry.y}%`;
        const ring = entry.el.querySelector('.toy-ring circle');
        if (ring) {
          ring.style.strokeDashoffset = '0';
        }
      });
      instruction.textContent = isGolden ? 'Golden toy! Worth double!' : `Catch the glowing toy ${targetHits} times`;
      updateHud();
      clearTimeout(roundTimeout);
      roundTimeout = setTimeout(refresh, roundDuration);
    };
    this.register(() => clearTimeout(roundTimeout));

    const triggerHit = (index) => {
      if (!this.active || this.active.completed || roundResolved) return;
      const entry = targets[index];
      if (!entry) return;
      roundResolved = true;
      clearTimeout(roundTimeout);
      if (index === realIndex) {
        const gain = isGolden ? 2 : 1;
        hits = Math.min(targetHits, hits + gain);
        combo += 1;
        bestCombo = Math.max(bestCombo, combo);
        if (isGolden) goldenCaught += 1;
        entry.el.classList.add('is-hit');
        this.spawnBurst(arena, entry.x, entry.y, isGolden ? '#fff08a' : '#ffab66', isGolden ? 11 : 7);
        this.spawnPopup(arena, entry.x, entry.y - 6, isGolden ? '+2 ★' : combo >= 3 ? `+1 · ×${combo}` : '+1', isGolden ? 'gold' : 'good');
        this.audio.play(isGolden ? 'positive' : 'toy', { rate: 0.96 + Math.min(combo, 10) * 0.035, volume: 0.65 });
        this.scene.moveTo(randomBetween(-3.2, 3.2), randomBetween(-1.6, 1.6), true);
        if (combo % 4 === 0 || isGolden) this.scene.triggerJump();
        bumpScore();
      } else {
        misses += 1;
        combo = 0;
        entry.el.classList.add('is-wrong');
        arena.classList.add('is-shake');
        this.schedule(() => arena.classList.remove('is-shake'), 220);
        this.spawnPopup(arena, entry.x, entry.y - 4, 'Decoy!', 'miss');
        this.audio.play('land', { rate: 0.75, volume: 0.5 });
      }
      updateHud();
      this.schedule(() => entry.el.classList.remove('is-hit', 'is-wrong'), 180);
      if (hits >= targetHits) {
        const totalScore = hits * 60 + bestCombo * 30 + goldenCaught * 45 + (maxMisses - misses) * 40;
        this.complete(true, {
          bonus: bestCombo + goldenCaught * 2,
          rating: misses === 0 ? 3 : misses <= 2 ? 2 : 1,
          score: totalScore,
          detail: `Best combo ×${bestCombo}`
        });
      } else if (misses >= maxMisses) {
        this.complete(false, { detail: `${hits} toys caught`, score: hits * 45 + bestCombo * 20 });
      } else {
        this.schedule(refresh, 200);
      }
    };

    targets.forEach((entry, index) => {
      const onDown = (event) => { event.preventDefault(); triggerHit(index); };
      entry.el.addEventListener('pointerdown', onDown);
      this.register(() => entry.el.removeEventListener('pointerdown', onDown));
    });

    const keyHandler = (event) => {
      const idx = Number(event.key) - 1;
      if (idx >= 0 && idx < targets.length) {
        event.preventDefault();
        triggerHit(idx);
      }
    };
    window.addEventListener('keydown', keyHandler);
    this.register(() => window.removeEventListener('keydown', keyHandler));

    const reduced = this.store.settings.reducedMotion;
    let frameId = 0;
    const frame = (now) => {
      if (!this.active || this.active.completed) return;
      const elapsed = clamp((now - roundStartedAt) / Math.max(1, roundDuration), 0, 1);
      const speedMult = 1 + Math.min(0.65, combo * 0.08);
      targets.forEach((entry, index) => {
        if (!reduced) {
          entry.x = clamp(entry.baseX + Math.cos(now * 0.0026 * speedMult + entry.phase) * entry.orbitX, 10, 90);
          entry.y = clamp(entry.baseY + Math.sin(now * 0.0031 * speedMult + entry.phase) * entry.orbitY, 14, 84);
          entry.el.style.left = `${entry.x}%`;
          entry.el.style.top = `${entry.y}%`;
        }
        if (index === realIndex && !roundResolved) {
          const ring = entry.el.querySelector('.toy-ring circle');
          if (ring) ring.style.strokeDashoffset = `${elapsed * 276.46}`;
        }
      });
      frameId = requestAnimationFrame(frame);
    };
    frameId = requestAnimationFrame(frame);
    this.register(() => cancelAnimationFrame(frameId));

    this.runTimer(32, () => this.complete(hits >= targetHits, {
      bonus: bestCombo + goldenCaught * 2,
      rating: hits >= targetHits ? (misses <= 1 ? 3 : 2) : 1,
      score: hits * 55 + bestCombo * 25 + goldenCaught * 35,
      detail: `Best combo ×${bestCombo}`
    }), timer);
    this.scene.playAnimation('run', { fade: 0.24, force: true });
    updateHud();
    refresh();
  }

  /* =====================================================================
     2. STARLIGHT SCOOP (stars)
     ===================================================================== */
  async run_stars() {
    const simplified = this.store.settings.simplifiedGames;
    const targetScore = simplified ? 16 : 26;
    const avatarUrl = this.scene.getPetAvatarDataUrl?.() || '';
    const { score, timer, status, instruction, setProgress, bumpScore } = this.createHud(`Scoop ${targetScore} points of starlight`, 36);
    const field = document.createElement('div');
    field.className = 'star-scoop-field';
    field.tabIndex = 0;
    field.innerHTML = `
      <div class="star-scoop-sky"></div>
      <div class="star-scoop-horizon"></div>
      <div class="star-catcher">
        ${avatarUrl ? `<img class="star-catcher-pet" src="${avatarUrl}" alt="" draggable="false">` : ''}
        <span class="star-catcher-gem"></span>
        <i class="star-shield-bubble" aria-hidden="true"></i>
      </div>
    `;
    this.root.append(field);
    const catcher = field.querySelector('.star-catcher');
    let catcherX = 50;
    let targetX = 50;
    let velocityX = 0;
    let points = 0;
    let lives = 3;
    let combo = 0;
    let bestCombo = 0;
    let hasShield = false;
    let invulnUntil = 0;
    let lastFrame = performance.now();
    let lastSpawn = 0;
    const objects = [];
    const heldKeys = new Set();

    const updateHud = () => {
      const fever = combo >= 5;
      score.textContent = `${points}/${targetScore}`;
      const hearts = `${'♥'.repeat(lives)}${'♡'.repeat(3 - lives)}`;
      status.textContent = `${hearts}${hasShield ? ' · 🛡' : ''}${combo > 1 ? ` · ×${combo}` : ''}`;
      setProgress(points / targetScore);
      catcher.classList.toggle('is-fever', fever);
      catcher.classList.toggle('has-shield', hasShield);
      field.classList.toggle('is-fever', fever);
    };

    const spawn = () => {
      const dangerChance = simplified ? 0.13 : 0.21;
      const charmChance = (lives < 3 || !hasShield) ? 0.08 : 0.03;
      const roll = Math.random();
      let type = 'star';
      if (roll < dangerChance) type = 'cloud';
      else if (roll < dangerChance + charmChance) type = 'charm';
      else if (roll > 0.87) type = 'gold';

      const element = document.createElement('div');
      element.className = `scoop-object is-${type}`;
      element.setAttribute('aria-hidden', 'true');
      element.innerHTML = '<span></span>';
      field.append(element);
      objects.push({
        element,
        type,
        x: randomBetween(9, 91),
        y: -8,
        speed: randomBetween(simplified ? 34 : 43, simplified ? 50 : 66) * (type === 'gold' ? 1.18 : 1),
        sway: type === 'gold' ? randomBetween(-11, 11) : randomBetween(-7, 7),
        phase: randomBetween(0, Math.PI * 2)
      });
    };

    let activePointerId = null;
    const movePointer = (event) => {
      if (event.pointerType !== 'mouse') {
        if (activePointerId !== null && event.pointerId !== activePointerId) return;
        event.preventDefault();
      }
      const rect = field.getBoundingClientRect();
      targetX = clamp(((event.clientX - rect.left) / rect.width) * 100, 8, 92);
    };
    const downPointer = (event) => {
      if (event.pointerType !== 'mouse') event.preventDefault();
      activePointerId = event.pointerId;
      field.setPointerCapture?.(event.pointerId);
      movePointer(event);
    };
    const upPointer = (event) => {
      if (activePointerId === event.pointerId) activePointerId = null;
      if (field.hasPointerCapture?.(event.pointerId)) field.releasePointerCapture(event.pointerId);
    };
    const keyDown = (event) => {
      const key = event.key.toLowerCase();
      if (['arrowleft', 'arrowright', 'a', 'd'].includes(key)) {
        event.preventDefault();
        heldKeys.add(key);
      }
    };
    const keyUp = (event) => heldKeys.delete(event.key.toLowerCase());

    field.addEventListener('pointerdown', downPointer);
    field.addEventListener('pointermove', movePointer);
    field.addEventListener('pointerup', upPointer);
    field.addEventListener('pointercancel', upPointer);
    window.addEventListener('keydown', keyDown);
    window.addEventListener('keyup', keyUp);
    this.register(() => field.removeEventListener('pointerdown', downPointer));
    this.register(() => field.removeEventListener('pointermove', movePointer));
    this.register(() => field.removeEventListener('pointerup', upPointer));
    this.register(() => field.removeEventListener('pointercancel', upPointer));
    this.register(() => window.removeEventListener('keydown', keyDown));
    this.register(() => window.removeEventListener('keyup', keyUp));

    const frame = (now) => {
      if (!this.active || this.active.completed) return;
      const delta = Math.min(0.036, (now - lastFrame) / 1000);
      lastFrame = now;

      const moveDir = (heldKeys.has('arrowright') || heldKeys.has('d') ? 1 : 0)
        - (heldKeys.has('arrowleft') || heldKeys.has('a') ? 1 : 0);
      if (moveDir !== 0) targetX = clamp(targetX + moveDir * 78 * delta, 8, 92);

      const prevX = catcherX;
      catcherX += (targetX - catcherX) * Math.min(1, delta * 14);
      velocityX = (catcherX - prevX) / Math.max(0.001, delta);
      catcher.style.left = `${catcherX}%`;
      catcher.style.transform = `translateX(-50%) rotate(${clamp(velocityX * 0.14, -12, 12)}deg)`;
      catcher.classList.toggle('is-invuln', now < invulnUntil);

      const spawnGap = Math.max(simplified ? 520 : 380, (simplified ? 690 : 510) - points * 5);
      if (now - lastSpawn > spawnGap) {
        lastSpawn = now;
        spawn();
      }

      const fever = combo >= 5;
      const catchWidth = fever ? 11.5 : 9.2;
      for (let index = objects.length - 1; index >= 0; index -= 1) {
        const object = objects[index];
        object.y += object.speed * delta;
        let x = clamp(object.x + Math.sin(now * 0.0024 + object.phase) * object.sway, 5, 95);
        // Subtle magnet pull for stars during fever mode
        if (fever && object.type !== 'cloud' && object.y > 58 && Math.abs(x - catcherX) < 18) {
          object.x += (catcherX - x) * Math.min(1, delta * 3.8);
          x = clamp(object.x + Math.sin(now * 0.0024 + object.phase) * object.sway, 5, 95);
        }
        object.element.style.left = `${x}%`;
        object.element.style.top = `${object.y}%`;
        if (object.type !== 'cloud') object.element.style.transform = `rotate(${object.y * 2.4}deg)`;

        if (object.y >= 76 && object.y <= 94 && Math.abs(x - catcherX) < catchWidth) {
          if (object.type === 'cloud') {
            if (now < invulnUntil) {
              // Ignore cloud during brief invulnerability
            } else if (hasShield) {
              hasShield = false;
              invulnUntil = now + 700;
              this.spawnBurst(field, x, object.y, '#9be8ff', 9);
              this.spawnPopup(field, x, 74, 'Shield saved!', 'gold');
              this.audio.play('clean', { rate: 1.1, volume: 0.45 });
            } else {
              lives -= 1;
              combo = 0;
              invulnUntil = now + 750;
              field.classList.add('is-storm-hit');
              this.schedule(() => field.classList.remove('is-storm-hit'), 240);
              this.spawnPopup(field, x, 74, 'Storm cloud!', 'miss');
              this.audio.play('land', { rate: 0.68, volume: 0.55 });
            }
          } else if (object.type === 'charm') {
            if (lives < 3) {
              lives += 1;
              this.spawnPopup(field, x, 74, '+1 ♥', 'gold');
            } else {
              hasShield = true;
              this.spawnPopup(field, x, 74, 'Star shield!', 'gold');
            }
            points += 1;
            combo += 1;
            bestCombo = Math.max(bestCombo, combo);
            this.spawnBurst(field, x, object.y, '#ff9ad5', 10);
            this.audio.play('treat', { rate: 1.15, volume: 0.5 });
            bumpScore();
          } else {
            const baseValue = object.type === 'gold' ? 3 : 1;
            const value = object.type === 'star' && fever ? 2 : baseValue;
            points += value;
            combo += 1;
            bestCombo = Math.max(bestCombo, combo);
            this.spawnBurst(field, x, object.y, object.type === 'gold' ? '#fff49b' : '#ffe273', object.type === 'gold' ? 11 : 6);
            this.spawnPopup(field, x, 74, object.type === 'gold' ? '+3 ★' : fever ? `+${value} Fever!` : `+${value}`, object.type === 'gold' || fever ? 'gold' : 'good');
            this.audio.play('positive', { rate: object.type === 'gold' ? 1.32 : 1.04 + Math.min(combo, 12) * 0.018, volume: 0.44 });
            if (combo === 5) instruction.textContent = 'Fever mode! Stars worth double + magnet!';
            if (combo % 6 === 0) this.scene.triggerJump();
            bumpScore();
          }
          object.element.remove();
          objects.splice(index, 1);
          updateHud();
          if (points >= targetScore) {
            this.complete(true, {
              bonus: bestCombo + lives * 2,
              rating: lives === 3 ? 3 : lives === 2 ? 2 : 1,
              score: points * 35 + bestCombo * 25 + lives * 60,
              detail: `Best combo ×${bestCombo}`
            });
            return;
          }
          if (lives <= 0) {
            this.complete(false, { detail: `${points} starlight points`, score: points * 25 + bestCombo * 15 });
            return;
          }
        } else if (object.y > 110) {
          if (object.type === 'star' || object.type === 'gold') {
            if (combo >= 5) instruction.textContent = `Scoop ${targetScore} points of starlight`;
            combo = 0;
          }
          object.element.remove();
          objects.splice(index, 1);
          updateHud();
        }
      }
      frameId = requestAnimationFrame(frame);
    };
    let frameId = requestAnimationFrame(frame);
    this.register(() => cancelAnimationFrame(frameId));
    this.runTimer(36, () => this.complete(points >= targetScore, {
      bonus: bestCombo,
      rating: points >= targetScore ? (lives === 3 ? 3 : 2) : 1,
      score: points * 30 + bestCombo * 20,
      detail: `${points} starlight points`
    }), timer);
    this.scene.playAnimation('run', { fade: 0.25, force: true });
    updateHud();
  }

  /* =====================================================================
     3. LANTERN TRAIL (light)
     ===================================================================== */
  async run_light() {
    const simplified = this.store.settings.simplifiedGames;
    const roundsNeeded = simplified ? 4 : 6;
    const { score, timer, status, instruction, setProgress, bumpScore } = this.createHud('Watch the lanterns, then repeat the trail', 48);

    const wrap = document.createElement('div');
    wrap.className = 'lantern-stage';
    const fireflies = document.createElement('div');
    fireflies.className = 'lantern-fireflies';
    for (let i = 0; i < 8; i += 1) {
      const fly = document.createElement('i');
      fly.style.left = `${randomBetween(8, 92)}%`;
      fly.style.top = `${randomBetween(10, 88)}%`;
      fly.style.animationDelay = `${randomBetween(0, 4)}s`;
      fireflies.append(fly);
    }

    const trailBar = document.createElement('div');
    trailBar.className = 'lantern-trail-pips';
    trailBar.setAttribute('aria-hidden', 'true');

    const board = document.createElement('div');
    board.className = 'lantern-board';
    const padsConfig = [
      { color: 'sun', icon: '☀', key: '1' },
      { color: 'mint', icon: '❀', key: '2' },
      { color: 'rose', icon: '♥', key: '3' },
      { color: 'violet', icon: '☾', key: '4' }
    ];
    const pitchRates = [0.84, 0.96, 1.12, 1.26];
    const buttons = padsConfig.map((pad, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `lantern-pad is-${pad.color}`;
      button.dataset.index = String(index);
      button.setAttribute('aria-label', `${pad.color} lantern`);
      button.innerHTML = `<span class="lantern-body"><em class="lantern-icon">${pad.icon}</em></span><kbd class="lantern-key">${pad.key}</kbd>`;
      board.append(button);
      return button;
    });
    wrap.append(fireflies, trailBar, board);
    this.root.append(wrap);

    const sequence = [];
    let inputIndex = 0;
    let rounds = 0;
    let lives = 3;
    let acceptingInput = false;
    let perfectRounds = 0;
    let hadMistakeInRound = false;

    const renderPips = (activeIndex = -1) => {
      trailBar.innerHTML = '';
      sequence.forEach((_, idx) => {
        const pip = document.createElement('span');
        pip.className = 'lantern-pip';
        if (idx < inputIndex && acceptingInput) pip.classList.add('is-done');
        if (idx === activeIndex) pip.classList.add('is-active');
        trailBar.append(pip);
      });
    };

    const updateHud = () => {
      score.textContent = `${rounds}/${roundsNeeded}`;
      status.textContent = `${'♥'.repeat(lives)}${'♡'.repeat(3 - lives)}`;
      setProgress(rounds / roundsNeeded);
    };

    const flash = async (index, user = false, speedFactor = 1) => {
      const button = buttons[index];
      if (!button) return;
      const cls = user ? 'is-user-lit' : 'is-lit';
      button.classList.remove('is-user-lit', 'is-lit');
      void button.offsetWidth;
      button.classList.add(cls);
      this.audio.play(user ? 'positive' : 'click', { rate: pitchRates[index], volume: user ? 0.42 : 0.46 });
      const litMs = this.store.settings.reducedMotion ? 160 : Math.round((user ? 200 : 300) * speedFactor);
      if (user) {
        this.schedule(() => button.classList.remove(cls), litMs);
        return;
      }
      await wait(litMs);
      button.classList.remove(cls);
      await wait(this.store.settings.reducedMotion ? 55 : Math.round(115 * speedFactor));
    };

    const presentSequence = async () => {
      acceptingInput = false;
      inputIndex = 0;
      renderPips(-1);
      instruction.textContent = 'Watch carefully…';
      board.classList.add('is-presenting');
      await wait(280);
      const speedFactor = Math.max(0.72, 1 - rounds * 0.055);
      for (let i = 0; i < sequence.length; i += 1) {
        if (!this.active || this.active.completed) return;
        renderPips(i);
        await flash(sequence[i], false, speedFactor);
      }
      if (!this.active || this.active.completed) return;
      board.classList.remove('is-presenting');
      acceptingInput = true;
      renderPips(0);
      instruction.textContent = 'Your turn — repeat the trail';
    };

    const nextRound = async () => {
      hadMistakeInRound = false;
      sequence.push(Math.floor(Math.random() * buttons.length));
      await presentSequence();
    };

    const pressPad = async (index) => {
      if (!acceptingInput || !this.active || this.active.completed) return;
      const expected = sequence[inputIndex];
      flash(index, true);
      const rectPos = [[28, 34], [72, 34], [28, 74], [72, 74]][index] || [50, 50];
      if (index !== expected) {
        acceptingInput = false;
        hadMistakeInRound = true;
        lives -= 1;
        board.classList.add('is-error');
        this.spawnPopup(wrap, rectPos[0], rectPos[1], 'Wrong lantern', 'miss');
        this.audio.play('land', { rate: 0.7, volume: 0.55 });
        this.schedule(() => board.classList.remove('is-error'), 260);
        updateHud();
        if (lives <= 0) {
          this.complete(false, { detail: `${rounds} trails completed`, score: rounds * 90 });
          return;
        }
        instruction.textContent = 'Almost — watch that trail again';
        await wait(520);
        if (!this.active || this.active.completed) return;
        await presentSequence();
        return;
      }

      this.spawnBurst(wrap, rectPos[0], rectPos[1], ['#ffd96c', '#78dfbd', '#ff91bd', '#a988ff'][index], 6);
      inputIndex += 1;
      renderPips(inputIndex);
      if (inputIndex >= sequence.length) {
        acceptingInput = false;
        rounds += 1;
        if (!hadMistakeInRound) perfectRounds += 1;
        bumpScore();
        updateHud();
        this.spawnPopup(wrap, 50, 48, `Trail ${rounds} clear!`, 'gold');
        this.scene.moveTo(randomBetween(-2, 2), randomBetween(-1.4, 1.4), false);
        if (rounds >= roundsNeeded) {
          this.complete(true, {
            bonus: lives * 2 + perfectRounds,
            rating: lives === 3 ? 3 : lives === 2 ? 2 : 1,
            score: rounds * 120 + lives * 75 + perfectRounds * 35,
            detail: `${rounds} perfect trails`
          });
          return;
        }
        instruction.textContent = 'Trail complete! Adding one more lantern…';
        await wait(620);
        if (!this.active || this.active.completed) return;
        await nextRound();
      }
    };

    buttons.forEach((button) => {
      const handler = (event) => {
        event.preventDefault();
        pressPad(Number(button.dataset.index));
      };
      button.addEventListener('pointerdown', handler);
      this.register(() => button.removeEventListener('pointerdown', handler));
    });

    const keyHandler = (event) => {
      if (event.repeat) return;
      const map = { '1': 0, '2': 1, '3': 2, '4': 3, q: 0, w: 1, a: 2, s: 3, ArrowUp: 0, ArrowRight: 1, ArrowLeft: 2, ArrowDown: 3 };
      const idx = map[event.key] ?? map[event.key.toLowerCase?.()];
      if (idx === undefined) return;
      event.preventDefault();
      pressPad(idx);
    };
    window.addEventListener('keydown', keyHandler);
    this.register(() => window.removeEventListener('keydown', keyHandler));

    this.runTimer(48, () => this.complete(rounds >= roundsNeeded, {
      bonus: lives,
      rating: rounds >= roundsNeeded ? (lives === 3 ? 3 : 2) : 1,
      score: rounds * 100 + lives * 40,
      detail: `${rounds} trails completed`
    }), timer);
    updateHud();
    await nextRound();
  }

  /* =====================================================================
     4. TREAT DETECTIVE (hidden)
     ===================================================================== */
  async run_hidden() {
    const simplified = this.store.settings.simplifiedGames;
    const gridSize = simplified ? 3 : 4;
    const totalRounds = simplified ? 2 : 3;
    const baseGuesses = simplified ? 5 : 6;
    const avatarUrl = this.scene.getPetAvatarDataUrl?.() || '';
    const { score, timer, status, instruction, setProgress, bumpScore } = this.createHud('Use hot-and-cold clues to find the treat', simplified ? 48 : 60);

    const panel = document.createElement('div');
    panel.className = 'detective-panel';
    const clue = document.createElement('div');
    clue.className = 'detective-clue';
    clue.innerHTML = `
      <div class="clue-radar">
        <span class="clue-orb"></span>
        ${avatarUrl ? `<img class="clue-pet-avatar" src="${avatarUrl}" alt="" draggable="false">` : ''}
      </div>
      <strong>Choose a hiding spot</strong>
      <small>Closer guesses glow warmer.</small>
      <button type="button" class="game-hint-button" id="detective-sniff-hint">Sniff hint (1)</button>
    `;
    const grid = document.createElement('div');
    grid.className = 'detective-grid';
    grid.style.setProperty('--grid-size', gridSize);
    panel.append(clue, grid);
    this.root.append(panel);

    const hintBtn = clue.querySelector('#detective-sniff-hint');
    let round = 0;
    let totalGuessesUsed = 0;
    let crumbsFound = 0;
    let hintsLeft = 1;
    let roundLocked = false;
    let answer = 0;
    let crumbSpot = -1;
    let guessesLeft = baseGuesses;
    let previousDistance = null;

    const distanceTo = (index, target) => {
      const r1 = Math.floor(index / gridSize);
      const c1 = index % gridSize;
      const r2 = Math.floor(target / gridSize);
      const c2 = target % gridSize;
      return Math.abs(r1 - r2) + Math.abs(c1 - c2);
    };

    const updateHud = () => {
      score.textContent = `${Math.max(0, guessesLeft)} guesses`;
      status.textContent = `Treat ${round + 1}/${totalRounds}`;
      setProgress(round / totalRounds);
      hintBtn.textContent = hintsLeft > 0 ? `Sniff hint (${hintsLeft})` : 'Sniff used';
      hintBtn.disabled = hintsLeft <= 0 || roundLocked;
    };

    const setupRound = () => {
      roundLocked = false;
      guessesLeft = baseGuesses;
      previousDistance = null;
      const totalCells = gridSize * gridSize;
      answer = Math.floor(Math.random() * totalCells);
      do {
        crumbSpot = Math.floor(Math.random() * totalCells);
      } while (crumbSpot === answer);

      clue.className = 'detective-clue';
      clue.querySelector('strong').textContent = 'Choose a hiding spot';
      clue.querySelector('small').textContent = 'Closer guesses glow warmer.';
      grid.innerHTML = '';

      for (let index = 0; index < totalCells; index += 1) {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'detective-cell';
        card.dataset.index = String(index);
        card.setAttribute('aria-label', `Hiding spot ${index + 1}`);
        card.innerHTML = '<span class="cell-mark"></span><em class="cell-dist"></em>';
        card.addEventListener('click', () => {
          if (!this.active || this.active.completed || card.disabled || roundLocked) return;
          guessesLeft -= 1;
          totalGuessesUsed += 1;
          card.disabled = true;
          const distance = distanceTo(index, answer);
          const trend = previousDistance === null ? '' : distance < previousDistance ? 'Getting warmer!' : distance > previousDistance ? 'Getting colder.' : 'Same distance.';
          previousDistance = distance;

          if (distance === 0) {
            roundLocked = true;
            card.classList.add('is-found');
            card.querySelector('.cell-dist').textContent = '★';
            clue.className = 'detective-clue is-hot';
            clue.querySelector('strong').textContent = 'Treat found!';
            clue.querySelector('small').textContent = trend || 'Excellent detective work.';
            this.audio.play('treat', { rate: 1 + round * 0.08 });
            this.scene.moveTo(randomBetween(-1.2, 1.2), randomBetween(-1.2, 1.2), true);
            this.spawnBurst(panel, 65, 50, '#ffe779', 10);
            this.spawnPopup(panel, 65, 42, 'Treat found!', 'gold');
            round += 1;
            bumpScore();
            setProgress(round / totalRounds);
            if (round >= totalRounds) {
              const avgGuesses = totalGuessesUsed / totalRounds;
              this.complete(true, {
                bonus: Math.max(0, totalRounds * 4 - totalGuessesUsed) + crumbsFound * 2 + hintsLeft * 2,
                rating: avgGuesses <= 3.2 ? 3 : avgGuesses <= 4.6 ? 2 : 1,
                score: totalRounds * 140 + Math.max(0, (totalRounds * baseGuesses - totalGuessesUsed) * 28) + crumbsFound * 45,
                detail: `Found in ${totalGuessesUsed} ${totalGuessesUsed === 1 ? 'guess' : 'guesses'}`
              });
              return;
            }
            instruction.textContent = 'New treat hidden! Follow the scent…';
            updateHud();
            this.schedule(() => {
              if (!this.active || this.active.completed) return;
              instruction.textContent = 'Use hot-and-cold clues to find the treat';
              setupRound();
            }, this.store.settings.reducedMotion ? 320 : 850);
            return;
          }

          if (index === crumbSpot) {
            crumbsFound += 1;
            guessesLeft += 1;
            card.classList.add('is-crumb');
            this.spawnPopup(panel, 65, 52, '+1 guess!', 'gold');
            this.audio.play('positive', { rate: 1.2, volume: 0.42 });
          } else {
            this.audio.play('click', { rate: distance === 1 ? 1.24 : distance === 2 ? 1.0 : 0.78, volume: 0.36 });
          }

          const heat = distance === 1 ? 'is-hot' : distance === 2 ? 'is-warm' : 'is-cold';
          card.classList.add(heat);
          card.querySelector('.cell-dist').textContent = String(distance);
          clue.className = `detective-clue ${heat}`;
          clue.querySelector('strong').textContent = distance === 1 ? 'Very hot!' : distance === 2 ? 'Warm…' : 'Cold trail';
          clue.querySelector('small').textContent = `${distance} steps away.`;
          instruction.textContent = trend || 'Try another nearby spot';
          updateHud();

          if (guessesLeft <= 0) {
            roundLocked = true;
            grid.children[answer]?.classList.add('is-found');
            this.complete(round > 0, {
              rating: 1,
              score: round * 100 + crumbsFound * 25,
              detail: 'The treat was revealed'
            });
          }
        });
        grid.append(card);
      }
      updateHud();
    };

    const onHint = () => {
      if (!this.active || this.active.completed || hintsLeft <= 0 || roundLocked) return;
      const candidates = [...grid.children]
        .filter((cell) => !cell.disabled && Number(cell.dataset.index) !== answer)
        .sort((a, b) => distanceTo(Number(b.dataset.index), answer) - distanceTo(Number(a.dataset.index), answer))
        .slice(0, 2);
      if (!candidates.length) return;
      hintsLeft -= 1;
      candidates.forEach((cell) => {
        const d = distanceTo(Number(cell.dataset.index), answer);
        cell.disabled = true;
        cell.classList.add('is-cold', 'is-hinted');
        cell.querySelector('.cell-dist').textContent = String(d);
      });
      this.audio.play('clean', { rate: 1.15, volume: 0.38 });
      instruction.textContent = 'Sniff hint ruled out cold spots!';
      updateHud();
    };
    hintBtn.addEventListener('click', onHint);
    this.register(() => hintBtn.removeEventListener('click', onHint));

    this.runTimer(simplified ? 48 : 60, () => this.complete(round >= totalRounds, {
      score: round * 110 + crumbsFound * 30,
      detail: `${totalGuessesUsed} clues used`
    }), timer);
    setupRound();
  }

  /* =====================================================================
     5. PAWBEAT STUDIO (rhythm)
     ===================================================================== */
  async run_rhythm() {
    const simplified = this.store.settings.simplifiedGames;
    const beatCount = simplified ? 20 : 32;
    const beatGap = simplified ? 700 : 540;
    const travelTime = simplified ? 1800 : 1520;
    const timing = simplified
      ? { perfect: 115, early: 265, late: 285 }
      : { perfect: 80, early: 175, late: 205 };
    const leadIn = 1150;
    const duration = Math.ceil((leadIn + beatCount * beatGap + travelTime + timing.late + 700) / 1000);
    const { score, timer, status, instruction, setProgress, bumpScore } = this.createHud('Tap the matching lane when notes reach the line', duration);

    const stage = document.createElement('div');
    stage.className = 'rhythm-stage';
    const eq = document.createElement('div');
    eq.className = 'rhythm-equalizer';
    eq.innerHTML = '<i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i>';
    const lanes = document.createElement('div');
    lanes.className = 'rhythm-lanes';
    const hitLine = document.createElement('div');
    hitLine.className = 'rhythm-hit-line';
    hitLine.innerHTML = '<span class="rhythm-receptor lane-0"></span><span class="rhythm-receptor lane-1"></span><span class="rhythm-receptor lane-2"></span><span class="rhythm-receptor lane-3"></span>';
    const judgmentBanner = document.createElement('div');
    judgmentBanner.className = 'rhythm-judgment';
    judgmentBanner.setAttribute('aria-hidden', 'true');
    const controls = document.createElement('div');
    controls.className = 'rhythm-controls';
    const laneLabels = ['A', 'S', 'K', 'L'];
    const laneButtons = laneLabels.map((label, index) => {
      const lane = document.createElement('div');
      lane.className = `rhythm-lane lane-${index}`;
      lanes.append(lane);
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `rhythm-key lane-${index}`;
      button.dataset.lane = String(index);
      button.innerHTML = `<span></span><small>${label}</small>`;
      controls.append(button);
      return button;
    });
    const receptors = [...hitLine.querySelectorAll('.rhythm-receptor')];
    stage.append(eq, lanes, hitLine, judgmentBanner, controls);
    this.root.append(stage);

    // Crafted musical motifs instead of pure random lanes
    const motifs = [
      [0, 1, 2, 3],
      [3, 2, 1, 0],
      [0, 2, 1, 3],
      [1, 2, 1, 0],
      [2, 3, 2, 1],
      [0, 1, 3, 2]
    ];
    const startAt = performance.now() + leadIn;
    const notes = [];
    let currentMotif = motifs[0];
    for (let beat = 0; beat < beatCount; beat += 1) {
      if (beat % 4 === 0) currentMotif = motifs[Math.floor(Math.random() * motifs.length)];
      const primaryLane = currentMotif[beat % 4];
      const isGolden = beat > 0 && beat % 6 === 0;
      const isDouble = !simplified && beat >= 8 && beat % 8 === 7;
      const beatLanes = isDouble ? [primaryLane, (primaryLane + 2) % 4] : [primaryLane];
      beatLanes.forEach((lane) => {
        const note = document.createElement('div');
        note.className = `rhythm-note lane-${lane}${isGolden ? ' is-gold' : ''}`;
        note.innerHTML = '<span></span>';
        lanes.append(note);
        notes.push({
          lane,
          golden: isGolden,
          note,
          hitAt: startAt + beat * beatGap + travelTime,
          spawnAt: startAt + beat * beatGap,
          resolved: false
        });
      });
    }
    const totalNotes = notes.length;

    let points = 0;
    let hits = 0;
    let perfects = 0;
    let misses = 0;
    let combo = 0;
    let bestCombo = 0;
    let lastBeatPulse = -1;

    const showJudgment = (text, variant) => {
      judgmentBanner.textContent = text;
      judgmentBanner.className = `rhythm-judgment is-visible is-${variant}`;
      this.schedule(() => {
        if (judgmentBanner.textContent === text) judgmentBanner.classList.remove('is-visible');
      }, 420);
    };

    const updateHud = () => {
      const resolvedCount = hits + misses;
      const accuracy = resolvedCount ? Math.round((hits / resolvedCount) * 100) : 100;
      score.textContent = `${points} pts`;
      status.textContent = `×${combo} · ${accuracy}%`;
      setProgress(resolvedCount / Math.max(1, totalNotes));
      stage.classList.toggle('is-fever', combo >= 8);
    };

    const pulseLane = (lane, className) => {
      const button = laneButtons[lane];
      const receptor = receptors[lane];
      button.classList.add(className);
      receptor?.classList.add(className);
      this.schedule(() => {
        button.classList.remove(className);
        receptor?.classList.remove(className);
      }, 150);
    };

    const hitLane = (lane) => {
      if (!this.active || this.active.completed) return;
      const now = performance.now();
      const candidates = notes
        .filter((entry) => {
          if (entry.resolved || entry.lane !== lane) return false;
          const delta = now - entry.hitAt;
          return delta >= -timing.early && delta <= timing.late;
        })
        .sort((a, b) => Math.abs(a.hitAt - now) - Math.abs(b.hitAt - now));
      const closest = candidates[0];
      if (!closest) {
        misses += 1;
        combo = 0;
        pulseLane(lane, 'is-miss');
        showJudgment('Miss', 'miss');
        instruction.textContent = 'Wait for the note to reach the line';
        this.audio.play('land', { rate: 0.8, volume: 0.25 });
        updateHud();
        return;
      }
      closest.resolved = true;
      closest.note.classList.add('is-hit');
      const difference = Math.abs(closest.hitAt - now);
      const perfect = difference <= timing.perfect;
      const feverMult = combo >= 8 ? 1.25 : 1;
      const goldMult = closest.golden ? 1.8 : 1;
      const gained = Math.round(((perfect ? 120 + combo * 5 : 75 + combo * 2) * feverMult) * goldMult);
      points += gained;
      hits += 1;
      if (perfect) perfects += 1;
      combo += 1;
      bestCombo = Math.max(bestCombo, combo);
      pulseLane(lane, perfect ? 'is-perfect' : 'is-good');
      showJudgment(closest.golden ? 'Golden!' : perfect ? 'Perfect!' : 'Good', closest.golden ? 'gold' : perfect ? 'perfect' : 'good');
      this.spawnBurst(stage, 12.5 + lane * 25, 76, ['#ff8b8b', '#ffd66b', '#78dfbd', '#a988ff'][lane], perfect ? 8 : 5);
      instruction.textContent = perfect ? 'Perfect!' : 'Good';
      this.audio.play('positive', { rate: 0.92 + lane * 0.1 + Math.min(combo, 12) * 0.012, volume: 0.4 });
      if (combo > 0 && combo % 8 === 0) this.scene.triggerJump();
      bumpScore();
      updateHud();
    };

    laneButtons.forEach((button) => {
      const handler = (event) => {
        event.preventDefault();
        hitLane(Number(button.dataset.lane));
      };
      button.addEventListener('pointerdown', handler);
      this.register(() => button.removeEventListener('pointerdown', handler));
    });
    const keyHandler = (event) => {
      if (event.repeat) return;
      const map = { a: 0, s: 1, k: 2, l: 3, ArrowLeft: 0, ArrowDown: 1, ArrowUp: 2, ArrowRight: 3 };
      const lane = map[event.key] ?? map[event.key.toLowerCase?.()];
      if (lane === undefined) return;
      event.preventDefault();
      hitLane(lane);
    };
    window.addEventListener('keydown', keyHandler);
    this.register(() => window.removeEventListener('keydown', keyHandler));

    // Visual lead-in count
    showJudgment('Ready…', 'good');
    this.schedule(() => showJudgment('Go!', 'perfect'), Math.max(250, leadIn - 260));

    let frameId = 0;
    const frame = (now) => {
      if (!this.active || this.active.completed) return;
      const lanesRect = lanes.getBoundingClientRect();
      const lineRect = hitLine.getBoundingClientRect();
      const startY = -24;
      const targetY = lineRect.top + lineRect.height * 0.5 - lanesRect.top;
      const endY = lanesRect.height + 26;

      // Subtle beat pulse on equalizer
      const beatIndex = Math.floor((now - startAt) / beatGap);
      if (beatIndex >= 0 && beatIndex !== lastBeatPulse) {
        lastBeatPulse = beatIndex;
        stage.classList.add('is-beat');
        this.schedule(() => stage.classList.remove('is-beat'), 130);
      }

      for (const entry of notes) {
        if (entry.resolved) continue;
        if (now < entry.spawnAt) {
          entry.note.style.opacity = '0';
          continue;
        }
        entry.note.style.opacity = '1';
        if (now <= entry.hitAt) {
          const progress = clamp((now - entry.spawnAt) / travelTime, 0, 1);
          entry.note.style.top = `${startY + (targetY - startY) * progress}px`;
        } else {
          const after = clamp((now - entry.hitAt) / Math.max(1, timing.late + 210), 0, 1);
          entry.note.style.top = `${targetY + (endY - targetY) * after}px`;
        }
        if (now > entry.hitAt + timing.late) {
          entry.resolved = true;
          entry.note.classList.add('is-missed');
          misses += 1;
          combo = 0;
          showJudgment('Miss', 'miss');
          updateHud();
        }
      }

      if (notes.every((entry) => entry.resolved)) {
        const accuracy = hits / Math.max(1, totalNotes);
        this.complete(accuracy >= (simplified ? 0.52 : 0.6), {
          bonus: Math.floor(points / 420) + bestCombo,
          rating: accuracy >= 0.88 ? 3 : accuracy >= 0.7 ? 2 : 1,
          score: points,
          detail: `${Math.round(accuracy * 100)}% accuracy · combo ×${bestCombo}`
        });
        return;
      }
      frameId = requestAnimationFrame(frame);
    };
    frameId = requestAnimationFrame(frame);
    this.register(() => cancelAnimationFrame(frameId));
    this.runTimer(duration, () => {
      const accuracy = hits / Math.max(1, totalNotes);
      this.complete(accuracy >= (simplified ? 0.52 : 0.6), {
        rating: accuracy >= 0.86 ? 3 : accuracy >= 0.68 ? 2 : 1,
        score: points,
        detail: `${Math.round(accuracy * 100)}% accuracy`
      });
    }, timer);
    this.scene.playAnimation('run', { fade: 0.25, force: true, timeScale: 0.9 });
    updateHud();
  }

  /* =====================================================================
     6. POCKET AGILITY (obstacle)
     ===================================================================== */
  async run_obstacle() {
    const simplified = this.store.settings.simplifiedGames;
    const avatarUrl = this.scene.getPetAvatarDataUrl();
    const totalObstacles = simplified ? 9 : 14;
    const { score, timer, status, instruction, setProgress, bumpScore } = this.createHud('Jump over crates and duck under ribbons', 38);
    const stage = document.createElement('div');
    stage.className = 'agility-stage';
    stage.innerHTML = `
      <div class="agility-sky"><span></span><span></span><span></span></div>
      <div class="agility-hills"><span></span><span></span></div>
      <div class="agility-track">
        <div class="agility-avatar">
          <img alt="" draggable="false">
          <i class="agility-dust" aria-hidden="true"></i>
        </div>
      </div>
      <div class="agility-controls">
        <button type="button" data-action="jump"><strong>Jump</strong><small>Space / ↑ / W</small></button>
        <button type="button" data-action="duck"><strong>Duck</strong><small>↓ / S</small></button>
      </div>
    `;
    this.root.append(stage);
    const track = stage.querySelector('.agility-track');
    const avatar = stage.querySelector('.agility-avatar');
    const avatarImage = avatar.querySelector('img');
    avatarImage.src = avatarUrl;
    avatarImage.alt = this.store.active.petName || 'Selected companion';
    const controls = [...stage.querySelectorAll('[data-action]')];

    const obstacles = [];
    const treats = [];
    let spawned = 0;
    let cleared = 0;
    let streak = 0;
    let bestStreak = 0;
    let treatsCollected = 0;
    let lives = 3;
    let action = 'run';
    let actionStartedAt = 0;
    let actionUntil = 0;
    let invulnUntil = 0;
    const jumpDuration = simplified ? 820 : 740;
    const duckDuration = simplified ? 760 : 680;
    let lastFrame = performance.now();
    let lastSpawn = 0;

    const updateHud = () => {
      score.textContent = `${cleared}/${totalObstacles}`;
      const hearts = `${'♥'.repeat(lives)}${'♡'.repeat(3 - lives)}`;
      status.textContent = `${hearts}${streak > 1 ? ` · ×${streak}` : ''}${treatsCollected ? ` · ★${treatsCollected}` : ''}`;
      setProgress(cleared / totalObstacles);
      stage.classList.toggle('is-streak', streak >= 4);
    };

    const setAction = (nextAction) => {
      if (!this.active || this.active.completed) return;
      const now = performance.now();
      if (action === nextAction && now - actionStartedAt < 180) return;
      action = nextAction;
      actionStartedAt = now;
      actionUntil = now + (nextAction === 'jump' ? jumpDuration : duckDuration);
      avatar.classList.remove('is-jumping', 'is-ducking');
      if (nextAction === 'jump') {
        avatar.classList.add('is-jumping');
        this.scene.triggerJump();
        this.audio.play('jump', { volume: 0.45 });
      } else {
        avatar.classList.add('is-ducking');
        this.scene.playAnimation('idle', { fade: 0.12, force: true, timeScale: 1.2 });
        this.audio.play('click', { rate: 0.68, volume: 0.3 });
      }
    };

    controls.forEach((button) => {
      const handler = (event) => {
        event.preventDefault();
        setAction(button.dataset.action);
      };
      button.addEventListener('pointerdown', handler);
      this.register(() => button.removeEventListener('pointerdown', handler));
    });

    // Swipe up/down on track for mobile friendliness
    let swipeY = null;
    const trackDown = (event) => { swipeY = event.clientY; };
    const trackUp = (event) => {
      if (swipeY === null) return;
      const dy = event.clientY - swipeY;
      swipeY = null;
      if (Math.abs(dy) < 24) return;
      setAction(dy < 0 ? 'jump' : 'duck');
    };
    track.addEventListener('pointerdown', trackDown);
    track.addEventListener('pointerup', trackUp);
    this.register(() => track.removeEventListener('pointerdown', trackDown));
    this.register(() => track.removeEventListener('pointerup', trackUp));

    const keyHandler = (event) => {
      if (event.repeat) return;
      const key = event.key.toLowerCase();
      if (event.key === ' ' || event.key === 'ArrowUp' || key === 'w') {
        event.preventDefault();
        setAction('jump');
      } else if (event.key === 'ArrowDown' || key === 's') {
        event.preventDefault();
        setAction('duck');
      }
    };
    window.addEventListener('keydown', keyHandler);
    this.register(() => window.removeEventListener('keydown', keyHandler));

    const spawn = () => {
      if (spawned >= totalObstacles) return;
      const type = Math.random() > 0.48 ? 'jump' : 'duck';
      const element = document.createElement('div');
      element.className = `agility-obstacle is-${type}`;
      element.innerHTML = '<span></span>';
      track.append(element);
      const speedBoost = Math.min(0.06, spawned * 0.004);
      const speed = randomBetween(simplified ? 0.25 : 0.29, simplified ? 0.29 : 0.34) + speedBoost;
      obstacles.push({ element, type, progress: 0, resolved: false, speed });

      // Spawn a collectible floating treat in the clear path (65% chance)
      if (Math.random() < 0.65) {
        const treatEl = document.createElement('div');
        treatEl.className = `agility-treat is-${type}`;
        treatEl.innerHTML = '<span>★</span>';
        track.append(treatEl);
        treats.push({ element: treatEl, type, progress: -0.02, collected: false, speed });
      }

      spawned += 1;
      instruction.textContent = type === 'jump' ? 'Crate ahead — jump!' : 'Ribbon ahead — duck!';
    };

    let frameId = 0;
    const frame = (now) => {
      if (!this.active || this.active.completed) return;
      const delta = Math.min(0.04, (now - lastFrame) / 1000);
      lastFrame = now;

      // Compute smooth physics-based avatar pose
      let jumpHeight = 0;
      let isDucking = false;
      if (action === 'jump') {
        const t = clamp((now - actionStartedAt) / jumpDuration, 0, 1);
        if (t >= 1) {
          action = 'run';
          avatar.classList.remove('is-jumping');
          avatar.classList.add('is-landing');
          this.schedule(() => avatar.classList.remove('is-landing'), 220);
          this.scene.playAnimation('run', { fade: 0.16, force: true });
        } else {
          jumpHeight = Math.sin(t * Math.PI) * 108;
        }
      } else if (action === 'duck') {
        if (now >= actionUntil) {
          action = 'run';
          avatar.classList.remove('is-ducking');
          this.scene.playAnimation('run', { fade: 0.16, force: true });
        } else {
          isDucking = true;
        }
      }

      if (action === 'jump') {
        avatar.style.transform = `translateY(${-jumpHeight.toFixed(1)}px) rotate(${(-jumpHeight * 0.06).toFixed(1)}deg)`;
      } else if (isDucking) {
        avatar.style.transform = 'scaleY(0.56) translateY(24px)';
      } else {
        const bob = Math.sin(now * 0.018) * 3;
        avatar.style.transform = `translateY(${bob.toFixed(1)}px)`;
      }
      avatar.classList.toggle('is-invuln', now < invulnUntil);

      const spawnInterval = Math.max(simplified ? 1650 : 1320, (simplified ? 2050 : 1720) - spawned * 22);
      if (spawned < totalObstacles && now - lastSpawn > spawnInterval) {
        lastSpawn = now;
        spawn();
      }

      const avatarX = 14;
      const avatarHitMin = avatarX - 3;
      const avatarHitMax = avatarX + 8;

      // Update collectible treats
      for (let i = treats.length - 1; i >= 0; i -= 1) {
        const treat = treats[i];
        treat.progress += treat.speed * delta;
        const x = 105 - treat.progress * 105;
        treat.element.style.left = `${x}%`;
        if (!treat.collected && x >= avatarHitMin - 2 && x <= avatarHitMax + 2) {
          const matchesHeight = (treat.type === 'jump' && jumpHeight > 32) || (treat.type === 'duck' && isDucking);
          if (matchesHeight) {
            treat.collected = true;
            treatsCollected += 1;
            treat.element.classList.add('is-collected');
            this.spawnBurst(stage, avatarX + 4, treat.type === 'jump' ? 35 : 68, '#ffe779', 6);
            this.spawnPopup(stage, avatarX + 8, treat.type === 'jump' ? 28 : 58, '+1 ★', 'gold');
            this.audio.play('treat', { rate: 1.18, volume: 0.38 });
            updateHud();
          }
        }
        if (x < -12) {
          treat.element.remove();
          treats.splice(i, 1);
        }
      }

      // Update obstacles with fair state-based collision clearance
      for (let index = obstacles.length - 1; index >= 0; index -= 1) {
        const obstacle = obstacles[index];
        obstacle.progress += obstacle.speed * delta;
        const x = 105 - obstacle.progress * 105;
        obstacle.element.style.left = `${x}%`;

        if (!obstacle.resolved && x <= avatarHitMax && x >= avatarHitMin) {
          const safeJump = obstacle.type === 'jump' && jumpHeight >= 28;
          const safeDuck = obstacle.type === 'duck' && isDucking;
          if (safeJump || safeDuck) {
            obstacle.resolved = true;
            cleared += 1;
            streak += 1;
            bestStreak = Math.max(bestStreak, streak);
            obstacle.element.classList.add('is-cleared');
            const elapsedAction = now - actionStartedAt;
            const perfect = elapsedAction >= 60 && elapsedAction <= 300;
            instruction.textContent = perfect ? 'Perfect timing!' : 'Cleared!';
            this.spawnBurst(stage, avatarX + 5, 62, perfect ? '#ffe779' : '#78dfbd', perfect ? 8 : 5);
            this.spawnPopup(stage, avatarX + 6, 46, perfect ? 'Perfect!' : 'Cleared!', perfect ? 'gold' : 'good');
            this.audio.play('positive', { rate: 1.0 + Math.min(streak, 10) * 0.025, volume: 0.42 });
            bumpScore();
            updateHud();
          } else if (x <= avatarX + 2.5) {
            obstacle.resolved = true;
            if (now >= invulnUntil) {
              lives -= 1;
              streak = 0;
              invulnUntil = now + 750;
              instruction.textContent = obstacle.type === 'jump' ? 'Jump over crates!' : 'Duck under ribbons!';
              avatar.classList.add('is-hit');
              this.schedule(() => avatar.classList.remove('is-hit'), 260);
              this.spawnPopup(stage, avatarX + 5, 50, 'Ouch!', 'miss');
              this.audio.play('land', { rate: 0.7, volume: 0.6 });
              updateHud();
              if (lives <= 0) {
                this.complete(false, {
                  detail: `${cleared} obstacles cleared`,
                  score: cleared * 55 + treatsCollected * 35
                });
                return;
              }
            }
          }
        }
        if (x < -12) {
          obstacle.element.remove();
          obstacles.splice(index, 1);
        }
      }

      if (spawned >= totalObstacles && obstacles.length === 0) {
        const success = cleared >= Math.ceil(totalObstacles * (simplified ? 0.6 : 0.68));
        this.complete(success, {
          bonus: cleared + lives * 2 + treatsCollected,
          rating: cleared === totalObstacles && lives === 3 ? 3 : lives >= 2 ? 2 : 1,
          score: cleared * 75 + treatsCollected * 45 + bestStreak * 20 + lives * 60,
          detail: `${cleared}/${totalObstacles} obstacles cleared`
        });
        return;
      }
      frameId = requestAnimationFrame(frame);
    };
    frameId = requestAnimationFrame(frame);
    this.register(() => cancelAnimationFrame(frameId));
    this.runTimer(38, () => this.complete(cleared >= Math.ceil(totalObstacles * (simplified ? 0.6 : 0.68)), {
      bonus: cleared + treatsCollected,
      rating: lives === 3 ? 3 : lives === 2 ? 2 : 1,
      score: cleared * 65 + treatsCollected * 35,
      detail: `${cleared}/${totalObstacles} obstacles cleared`
    }), timer);
    this.scene.playAnimation('run', { fade: 0.2, force: true });
    updateHud();
    spawn();
    lastSpawn = performance.now();
  }

  /* =====================================================================
     7. TOYBOX MEMORY (memory)
     ===================================================================== */
  async run_memory() {
    const simplified = this.store.settings.simplifiedGames;
    const pairCount = simplified ? 4 : 6;
    const { score, timer, status, instruction, setProgress, bumpScore } = this.createHud('Memorize the toys…', simplified ? 46 : 58);

    const shell = document.createElement('div');
    shell.className = 'memory-shell';
    const toolbar = document.createElement('div');
    toolbar.className = 'memory-toolbar';
    toolbar.innerHTML = '<button type="button" class="game-hint-button" id="memory-peek-hint">Peek hint (1)</button>';
    const board = document.createElement('div');
    board.className = 'memory-board';
    board.style.setProperty('--memory-columns', 4);
    shell.append(board, toolbar);
    this.root.append(shell);

    const hintBtn = toolbar.querySelector('#memory-peek-hint');
    const deck = shuffle([...MEMORY_CARDS.slice(0, pairCount), ...MEMORY_CARDS.slice(0, pairCount)]);

    let first = null;
    let second = null;
    let locked = true;
    let matches = 0;
    let moves = 0;
    let streak = 0;
    let bestStreak = 0;
    let hintsLeft = 1;

    const updateHud = () => {
      score.textContent = `${matches}/${pairCount}`;
      status.textContent = `${moves} moves${streak > 1 ? ` · ×${streak}` : ''}`;
      setProgress(matches / pairCount);
      hintBtn.textContent = hintsLeft > 0 ? `Peek hint (${hintsLeft})` : 'Peek used';
      hintBtn.disabled = hintsLeft <= 0 || locked;
    };

    const cards = deck.map((item, index) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'memory-card is-flipped';
      card.dataset.value = item.id;
      card.setAttribute('aria-label', `Memory card ${index + 1}`);
      card.style.setProperty('--card-bg', item.bg);
      card.style.setProperty('--card-accent', item.accent);
      card.innerHTML = `<span class="memory-card-back"></span><span class="memory-card-face">${item.svg}</span>`;
      const flip = async () => {
        if (locked || card.classList.contains('is-flipped') || card.classList.contains('is-matched') || !this.active || this.active.completed) return;
        card.classList.add('is-flipped');
        this.audio.play('click', { rate: 0.88 + (index % 6) * 0.03, volume: 0.3 });
        if (!first) {
          first = card;
          return;
        }
        second = card;
        moves += 1;
        locked = true;
        updateHud();
        if (first.dataset.value === second.dataset.value) {
          first.classList.add('is-matched');
          second.classList.add('is-matched');
          matches += 1;
          streak += 1;
          bestStreak = Math.max(bestStreak, streak);
          this.audio.play('positive', { rate: 1 + streak * 0.05, volume: 0.45 });
          this.scene.moveTo(randomBetween(-2, 2), randomBetween(-1.2, 1.2), false);
          if (streak >= 2) this.scene.triggerJump();
          this.spawnBurst(shell, 50, 48, item.accent, 8);
          this.spawnPopup(shell, 50, 42, streak > 1 ? `Memory streak ×${streak}!` : 'Match found!', streak > 1 ? 'gold' : 'good');
          first = null;
          second = null;
          locked = false;
          bumpScore();
          instruction.textContent = streak > 1 ? `Memory streak ×${streak}!` : 'Match found!';
          updateHud();
          if (matches >= pairCount) {
            const idealMoves = pairCount + 2;
            const totalScore = pairCount * 110 + Math.max(0, (idealMoves * 2 - moves) * 25) + bestStreak * 45 + hintsLeft * 35;
            this.complete(true, {
              bonus: Math.max(0, idealMoves * 2 - moves) + bestStreak + hintsLeft,
              rating: moves <= idealMoves ? 3 : moves <= idealMoves + 4 ? 2 : 1,
              score: totalScore,
              detail: `${moves} moves · streak ×${bestStreak}`
            });
          }
        } else {
          streak = 0;
          first.classList.add('is-mismatch');
          second.classList.add('is-mismatch');
          this.audio.play('land', { rate: 0.85, volume: 0.25 });
          await wait(this.store.settings.reducedMotion ? 260 : 580);
          if (!this.active || this.active.completed) return;
          first?.classList.remove('is-flipped', 'is-mismatch');
          second?.classList.remove('is-flipped', 'is-mismatch');
          first = null;
          second = null;
          locked = false;
          instruction.textContent = 'Not a pair — remember those symbols';
          updateHud();
        }
      };
      card.addEventListener('click', flip);
      this.register(() => card.removeEventListener('click', flip));
      board.append(card);
      return card;
    });

    const onHint = async () => {
      if (locked || hintsLeft <= 0 || !this.active || this.active.completed) return;
      const unmatched = cards.filter((c) => !c.classList.contains('is-matched') && c !== first);
      const targetVal = first ? first.dataset.value : unmatched[0]?.dataset.value;
      const pair = cards.filter((c) => c.dataset.value === targetVal && !c.classList.contains('is-matched'));
      if (pair.length < 2) return;
      hintsLeft -= 1;
      locked = true;
      updateHud();
      pair.forEach((c) => c.classList.add('is-flipped', 'is-hint-glow'));
      this.audio.play('clean', { rate: 1.12, volume: 0.35 });
      await wait(this.store.settings.reducedMotion ? 450 : 850);
      if (!this.active || this.active.completed) return;
      pair.forEach((c) => {
        c.classList.remove('is-hint-glow');
        if (c !== first) c.classList.remove('is-flipped');
      });
      locked = false;
      updateHud();
    };
    hintBtn.addEventListener('click', onHint);
    this.register(() => hintBtn.removeEventListener('click', onHint));

    updateHud();
    // Brief initial quick-peek so players can memorize positions!
    await wait(this.store.settings.reducedMotion ? 600 : (simplified ? 1850 : 1450));
    if (!this.active || this.active.completed) return;
    cards.forEach((card) => card.classList.remove('is-flipped'));
    locked = false;
    instruction.textContent = 'Match every toy pair';
    updateHud();

    this.runTimer(simplified ? 46 : 58, () => this.complete(matches >= pairCount, {
      bonus: matches,
      rating: matches === pairCount && moves <= pairCount + 3 ? 3 : matches === pairCount ? 2 : 1,
      score: matches * 95 + bestStreak * 30,
      detail: `${matches}/${pairCount} pairs matched`
    }), timer);
  }

  /* =====================================================================
     8. GARDEN MAZE (maze)
     ===================================================================== */
  async run_maze() {
    const simplified = this.store.settings.simplifiedGames;
    const avatarUrl = this.scene.getPetAvatarDataUrl();
    const size = simplified ? 5 : 7;
    const { score, timer, status, instruction, setProgress, bumpScore } = this.createHud('Guide your pet to the golden garden gate', simplified ? 52 : 68);
    const maze = this.generateMaze(size, size);
    const shortestStartPath = this.findMazePath(maze, 0, 0, size - 1, size - 1);
    const optimalMoves = Math.max(size * 2 - 2, shortestStartPath.length - 1);

    const shell = document.createElement('div');
    shell.className = 'maze-shell';
    const board = document.createElement('div');
    board.className = 'maze-board';
    board.style.setProperty('--maze-size', size);
    const side = document.createElement('div');
    side.className = 'maze-side';
    const controls = document.createElement('div');
    controls.className = 'maze-controls';
    controls.innerHTML = `
      <button type="button" data-direction="up" aria-label="Move up">↑</button>
      <button type="button" data-direction="left" aria-label="Move left">←</button>
      <button type="button" data-direction="down" aria-label="Move down">↓</button>
      <button type="button" data-direction="right" aria-label="Move right">→</button>
    `;
    const fireflyBtn = document.createElement('button');
    fireflyBtn.type = 'button';
    fireflyBtn.className = 'game-hint-button maze-hint-btn';
    fireflyBtn.textContent = 'Firefly guide (2)';
    side.append(controls, fireflyBtn);
    shell.append(board, side);
    this.root.append(shell);

    let row = 0;
    let column = 0;
    let moves = 0;
    let bumps = 0;
    let dewdropsCollected = 0;
    let hintsLeft = 2;
    const cells = [];

    // Place collectible dewdrops on random non-start/goal cells
    const dewCount = simplified ? 3 : 5;
    const candidateCoords = [];
    for (let r = 0; r < size; r += 1) {
      for (let c = 0; c < size; c += 1) {
        if ((r === 0 && c === 0) || (r === size - 1 && c === size - 1)) continue;
        candidateCoords.push(`${r},${c}`);
      }
    }
    const dewSet = new Set(shuffle(candidateCoords).slice(0, dewCount));

    const petAvatar = document.createElement('img');
    petAvatar.className = 'maze-pet-avatar';
    petAvatar.src = avatarUrl;
    petAvatar.alt = this.store.active.petName || 'Selected companion';
    petAvatar.draggable = false;

    for (let cellRow = 0; cellRow < size; cellRow += 1) {
      for (let cellColumn = 0; cellColumn < size; cellColumn += 1) {
        const cell = maze[cellRow][cellColumn];
        const element = document.createElement('div');
        element.className = 'maze-cell';
        element.dataset.row = String(cellRow);
        element.dataset.col = String(cellColumn);
        element.style.borderTopWidth = cell.walls.top ? '3.5px' : '0';
        element.style.borderRightWidth = cell.walls.right ? '3.5px' : '0';
        element.style.borderBottomWidth = cell.walls.bottom ? '3.5px' : '0';
        element.style.borderLeftWidth = cell.walls.left ? '3.5px' : '0';
        if (cellRow === 0 && cellColumn === 0) element.classList.add('is-start');
        if (cellRow === size - 1 && cellColumn === size - 1) element.classList.add('is-goal');
        if (dewSet.has(`${cellRow},${cellColumn}`)) element.classList.add('has-dew');
        board.append(element);
        cells.push(element);
      }
    }

    const getCellElement = (r, c) => cells[r * size + c];
    getCellElement(0, 0).append(petAvatar);

    const updateHud = () => {
      score.textContent = `${moves} moves`;
      const dewInfo = `✦ ${dewdropsCollected}/${dewCount}`;
      status.textContent = bumps ? `${dewInfo} · ${bumps} bumps` : dewInfo;
      const distRemaining = Math.max(0, this.findMazePath(maze, row, column, size - 1, size - 1).length - 1);
      setProgress(1 - distRemaining / Math.max(1, optimalMoves));
      fireflyBtn.textContent = hintsLeft > 0 ? `Firefly guide (${hintsLeft})` : 'Guide used';
      fireflyBtn.disabled = hintsLeft <= 0;
    };

    const move = (direction) => {
      if (!this.active || this.active.completed) return false;
      const current = maze[row][column];
      const vectors = {
        up: [-1, 0, 'top'], right: [0, 1, 'right'], down: [1, 0, 'bottom'], left: [0, -1, 'left']
      };
      const [dr, dc, wall] = vectors[direction];
      if (current.walls[wall]) {
        bumps += 1;
        board.classList.add('is-bump');
        this.schedule(() => board.classList.remove('is-bump'), 160);
        this.audio.play('land', { rate: 0.8, volume: 0.28 });
        updateHud();
        return false;
      }
      const prevEl = getCellElement(row, column);
      prevEl.classList.add('is-visited');
      prevEl.classList.remove('is-hint');
      row += dr;
      column += dc;
      moves += 1;
      const destinationCell = getCellElement(row, column);
      destinationCell.classList.remove('is-hint');
      destinationCell.append(petAvatar);
      petAvatar.classList.remove('is-moving');
      void petAvatar.offsetWidth;
      petAvatar.classList.add('is-moving');

      const key = `${row},${column}`;
      if (dewSet.has(key)) {
        dewSet.delete(key);
        dewdropsCollected += 1;
        destinationCell.classList.remove('has-dew');
        const xPct = ((column + 0.5) / size) * 100;
        const yPct = ((row + 0.5) / size) * 100;
        this.spawnBurst(board, xPct, yPct, '#7ce8ff', 7);
        this.spawnPopup(board, xPct, yPct, '+1 ✦', 'gold');
        this.audio.play('positive', { rate: 1.15 + dewdropsCollected * 0.05, volume: 0.4 });
        bumpScore();
      } else {
        this.audio.play('click', { rate: 0.86 + ((row + column) % 5) * 0.05, volume: 0.24 });
      }

      this.scene.moveTo(-3 + (column / Math.max(1, size - 1)) * 6, -1.8 + (row / Math.max(1, size - 1)) * 3.6, false);
      updateHud();

      if (row === size - 1 && column === size - 1) {
        const efficient = optimalMoves + Math.ceil(dewCount * 1.4) + 3;
        const totalScore = 240 + dewdropsCollected * 60 + Math.max(0, (efficient - moves) * 18) + Math.max(0, 5 - bumps) * 20;
        this.complete(true, {
          bonus: Math.max(0, efficient - moves) + dewdropsCollected * 2 + Math.max(0, 4 - bumps),
          rating: moves <= efficient && bumps <= 2 ? 3 : moves <= efficient + 10 ? 2 : 1,
          score: totalScore,
          detail: `${moves} moves · ${bumps} bumps`
        });
      }
      return true;
    };

    // Click/tap any cell along a clear straight corridor to glide right there
    const onBoardClick = (event) => {
      const cellEl = event.target.closest?.('.maze-cell');
      if (!cellEl || !this.active || this.active.completed) return;
      const targetRow = Number(cellEl.dataset.row);
      const targetCol = Number(cellEl.dataset.col);
      if (targetRow === row && targetCol === column) return;
      if (targetRow !== row && targetCol !== column) return;
      const dir = targetRow < row ? 'up' : targetRow > row ? 'down' : targetCol < column ? 'left' : 'right';
      const steps = Math.abs(targetRow - row) + Math.abs(targetCol - column);
      for (let i = 0; i < steps; i += 1) {
        if (!move(dir)) break;
      }
    };
    board.addEventListener('click', onBoardClick);
    this.register(() => board.removeEventListener('click', onBoardClick));

    const onFireflyHint = () => {
      if (hintsLeft <= 0 || !this.active || this.active.completed) return;
      const path = this.findMazePath(maze, row, column, size - 1, size - 1);
      if (path.length <= 1) return;
      hintsLeft -= 1;
      const preview = path.slice(1, 5);
      preview.forEach(([r, c], idx) => {
        const el = getCellElement(r, c);
        this.schedule(() => {
          el.classList.add('is-hint');
          this.schedule(() => el.classList.remove('is-hint'), 2200);
        }, idx * 75);
      });
      this.audio.play('clean', { rate: 1.2, volume: 0.36 });
      instruction.textContent = 'Follow the firefly glow!';
      updateHud();
    };
    fireflyBtn.addEventListener('click', onFireflyHint);
    this.register(() => fireflyBtn.removeEventListener('click', onFireflyHint));

    controls.querySelectorAll('[data-direction]').forEach((button) => {
      const handler = (event) => {
        event.preventDefault();
        move(button.dataset.direction);
      };
      button.addEventListener('pointerdown', handler);
      this.register(() => button.removeEventListener('pointerdown', handler));
    });
    const keyHandler = (event) => {
      const direction = { ArrowUp: 'up', w: 'up', ArrowRight: 'right', d: 'right', ArrowDown: 'down', s: 'down', ArrowLeft: 'left', a: 'left' }[event.key]
        || { w: 'up', d: 'right', s: 'down', a: 'left' }[event.key.toLowerCase?.()];
      if (!direction) return;
      event.preventDefault();
      move(direction);
    };
    window.addEventListener('keydown', keyHandler);
    this.register(() => window.removeEventListener('keydown', keyHandler));

    let startX = 0;
    let startY = 0;
    const touchStart = (event) => {
      startX = event.clientX;
      startY = event.clientY;
    };
    const touchEnd = (event) => {
      const dx = event.clientX - startX;
      const dy = event.clientY - startY;
      if (Math.hypot(dx, dy) < 26) return;
      move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
    };
    board.addEventListener('pointerdown', touchStart);
    board.addEventListener('pointerup', touchEnd);
    this.register(() => board.removeEventListener('pointerdown', touchStart));
    this.register(() => board.removeEventListener('pointerup', touchEnd));

    this.runTimer(simplified ? 52 : 68, () => this.complete(false, {
      score: dewdropsCollected * 45 + moves * 5,
      detail: `${moves} moves through the maze`
    }), timer);
    instruction.textContent = 'Tap cells, swipe, use arrows, or D-pad';
    updateHud();
  }

  findMazePath(maze, startRow, startCol, goalRow, goalCol) {
    const rows = maze.length;
    const cols = maze[0].length;
    const queue = [[startRow, startCol]];
    const parent = new Map();
    const startKey = `${startRow},${startCol}`;
    parent.set(startKey, null);
    const dirs = [
      [-1, 0, 'top'], [0, 1, 'right'], [1, 0, 'bottom'], [0, -1, 'left']
    ];
    while (queue.length) {
      const [r, c] = queue.shift();
      if (r === goalRow && c === goalCol) {
        const path = [];
        let cursor = `${r},${c}`;
        while (cursor) {
          const [pr, pc] = cursor.split(',').map(Number);
          path.push([pr, pc]);
          cursor = parent.get(cursor);
        }
        return path.reverse();
      }
      const cell = maze[r][c];
      for (const [dr, dc, wall] of dirs) {
        if (cell.walls[wall]) continue;
        const nr = r + dr;
        const nc = c + dc;
        if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
        const key = `${nr},${nc}`;
        if (!parent.has(key)) {
          parent.set(key, `${r},${c}`);
          queue.push([nr, nc]);
        }
      }
    }
    return [[startRow, startCol]];
  }

  generateMaze(rows, columns) {
    const grid = Array.from({ length: rows }, (_, row) => Array.from({ length: columns }, (_, column) => ({
      row,
      column,
      visited: false,
      walls: { top: true, right: true, bottom: true, left: true }
    })));
    const stack = [];
    let current = grid[0][0];
    current.visited = true;
    let visited = 1;
    const directions = [
      [-1, 0, 'top', 'bottom'], [0, 1, 'right', 'left'], [1, 0, 'bottom', 'top'], [0, -1, 'left', 'right']
    ];
    while (visited < rows * columns) {
      const neighbors = shuffle(directions).map(([dr, dc, wall, opposite]) => ({
        row: current.row + dr,
        column: current.column + dc,
        wall,
        opposite
      })).filter(({ row, column }) => row >= 0 && row < rows && column >= 0 && column < columns && !grid[row][column].visited);
      if (neighbors.length) {
        const nextInfo = neighbors[0];
        const next = grid[nextInfo.row][nextInfo.column];
        current.walls[nextInfo.wall] = false;
        next.walls[nextInfo.opposite] = false;
        stack.push(current);
        current = next;
        current.visited = true;
        visited += 1;
      } else {
        current = stack.pop();
      }
    }
    grid.flat().forEach((cell) => { delete cell.visited; });
    return grid;
  }
}
