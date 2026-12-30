import { dataStore, uid, nowIso } from './data-store.js?v=20261229-falas';
import { createLibrary } from './platform-ui.js?v=20261229-falas';
import { createWheel } from './wheel.js?v=20261229-falas';
import { createOnline, decodeName, normalizeCode } from './online.js?v=20261229-falas';
import { paintStage } from './palco.js?v=20261229-falas';
import { $, $$, esc, num, plural, icon, toast, wireDialog, confirmAsk } from './ui.js?v=20261229-falas';
import * as fx from './fx.js?v=20261229-falas';

const { sfx, prefs } = fx;
const config = window.SILVIO_CONFIG || {};
const segments = config.wheelSegments;
const ALPHABET = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const copy = (value) => (value == null ? null : JSON.parse(JSON.stringify(value)));
const plain = (value) => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().trim().replace(/\s+/g, ' ');
// "guarda chuva", "guarda-chuva" e "guardachuva" valem como a mesma resposta.
const loose = (value) => plain(value).replace(/[^A-Z0-9]/g, '');
const lettersOf = (phrase) => new Set(plain(phrase).replace(/[^A-Z]/g, ''));

const el = Object.fromEntries(['scoreboard', 'roundLabel', 'muteButton', 'menuButton', 'brandButton', 'resumeButton', 'playButton', 'onlineButton', 'motionNote', 'motionButton',
  'setupForm', 'onlineForm', 'onlineName', 'onlineServer', 'createLobbyButton', 'joinLobbyButton', 'lobbyCodeInput', 'onlineStatus', 'lobbyCode', 'copyInviteButton', 'lobbyPlayers',
  'lobbyForm', 'readyButton', 'lobbyStatus', 'boardFrame', 'puzzleBoard', 'categoryDisplay', 'questionDisplay', 'hintDisplay', 'finalTitle', 'finalLead', 'podium', 'finalFacts',
  'againButton', 'changeButton', 'finalHomeButton', 'dock', 'prompt', 'timerBar', 'spinButton', 'valuePlate', 'nextButton', 'hintButton', 'solveButton', 'keyboard', 'solvePanel',
  'solveInput', 'cancelSolveButton', 'viewer', 'hostButton', 'hostStatus', 'wheel', 'floatLayer', 'flash', 'countdown', 'countdownNumber', 'optionsDialog', 'volumeControl',
  'voiceControl', 'effectsControl', 'hostControl', 'fullscreenButton', 'matchOptions', 'skipButton', 'leaveButton', 'backdrop'].map((id) => [id, document.getElementById(id)]));

// ------------------------------------------------------------------ estado
const blankSetup = { themeIds: [], difficulty: 'all', rounds: 3, noRepeat: true, randomMix: true, turnSeconds: 0 };
const game = {
  round: 1, players: [], currentPlayerIndex: 0, puzzle: null, guessed: new Set(), phase: 'idle', // idle | wardrobe | spin | letter | solved | finale
  currentWheelSegment: null, spinning: false, finale: false, setup: { ...blankSetup }, session: null, roundState: null, comboByPlayer: {}, historyFinalized: false, roundStarting: false,
};
let rules = { ...config.defaultRules };
let host = null;
let screen = 'home';
let matchToken = 0; // muda ao sair da partida: cancela o que ficou agendado

const current = () => game.players[game.currentPlayerIndex] || game.players[0];
const solo = () => game.players.length <= 1;
const totalRounds = () => Math.max(1, Number(game.setup?.rounds) || 3);
const later = (ms, fn) => { const mine = matchToken; return setTimeout(() => { if (mine === matchToken) fn(); }, ms); };

function mergeRules(input) {
  const base = config.defaultRules || {};
  const own = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
  return {
    ...base, ...own,
    hintPenalties: (Array.isArray(own.hintPenalties) ? own.hintPenalties : base.hintPenalties || []).slice(0, 12).map((v) => Math.max(0, Number(v) || 0)),
    difficultyMultipliers: { ...base.difficultyMultipliers, ...own.difficultyMultipliers },
  };
}

const library = createLibrary({ store: dataStore, config, toast });
const online = createOnline({
  toast, sync: () => sync(), serialize, applySnapshot, afterApply, onLobby, onCountdown, onStart: startOnlineMatch, onEvent, onConnection,
  currentPlayerId: () => (game.finale || game.phase === 'wardrobe' ? '' : current()?.id),
  localPlayer: () => game.players.find((p) => p.id === online.net.playerId),
});
const { net } = online;
const canPlay = () => screen === 'play' && !game.finale && !game.roundStarting && Boolean(game.puzzle) && online.canAct();

// ------------------------------------------------------------------ telas
function show(name) {
  screen = name;
  document.body.dataset.screen = name;
  $$('.screen').forEach((node) => { node.hidden = node.id !== `${name}Screen`; });
  el.dock.hidden = name !== 'play';
  el.scoreboard.hidden = name !== 'play';
  el.roundLabel.hidden = name !== 'play';
  el.matchOptions.hidden = name !== 'play' && name !== 'lobby';
  $(`#${name}Screen`).scrollTop = 0;
  requestAnimationFrame(paint);
}
function setView(view) { document.body.dataset.view = view; }

function paint() {
  const box = el.wheel.getBoundingClientRect();
  if (!box.width) return;
  paintStage(el.backdrop, { focusX: (box.left + box.width / 2) / innerWidth, focusY: (box.top + box.height * 0.38) / innerHeight, floorY: clamp((box.bottom - box.height * 0.1) / innerHeight, 0.7, 0.93) });
}
let resizeTimer = 0;
let paintedWidth = innerWidth;
addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    // No celular, abrir o teclado só muda a altura; repintar o cenário aí daria um salto na tela.
    if (paintedWidth !== innerWidth || !document.activeElement?.matches('input')) { paintedWidth = innerWidth; paint(); }
    if (game.puzzle && screen === 'play') renderBoard();
  }, 140);
});

async function goHome() {
  matchToken += 1;
  fx.stopVoice(); fx.stopFinal(); fx.clearConfetti();
  if (net.active) { net.active = false; location.href = location.pathname; return; }
  wheel.stop(); wheel.clearWin();
  Object.assign(game, { phase: 'idle', puzzle: null, session: null, roundState: null, spinning: false, finale: false, roundStarting: false, players: [] });
  host?.rest();
  show('home');
  sync();
  await offerResume();
}

async function offerResume() {
  const saved = await dataStore.getKv('activeSession', null);
  const ok = Boolean(saved?.session && saved.puzzle && Array.isArray(saved.players) && saved.players.length);
  el.resumeButton.hidden = !ok;
  el.playButton.textContent = ok ? 'Nova partida' : 'Jogar';
  el.playButton.className = `button ${ok ? 'button-glass' : 'button-gold'}`;
  if (!ok) return;
  el.resumeButton.innerHTML = `Continuar <small>rodada ${Number(saved.round) || 1} de ${Number(saved.setup?.rounds) || 3}</small>`;
  el.resumeButton.onclick = () => resume(saved);
}

function resume(saved) {
  matchToken += 1;
  Object.assign(game, {
    setup: { ...blankSetup, ...saved.setup }, session: copy(saved.session), round: Number(saved.round) || 1,
    players: saved.players.map((p, i) => ({ id: p.id || `p${i + 1}`, name: p.name || `Jogador ${i + 1}`, score: Number(p.score) || 0, roundScore: Number(p.roundScore) || 0, character: Number(p.character) || 0 })),
    currentPlayerIndex: clamp(Number(saved.currentPlayerIndex) || 0, 0, saved.players.length - 1), puzzle: { ...saved.puzzle },
    guessed: new Set(Array.isArray(saved.guessed) ? saved.guessed : []), currentWheelSegment: saved.currentWheelSegment || null,
    roundState: copy(saved.roundState), comboByPlayer: { ...saved.comboByPlayer }, historyFinalized: false, finale: false, spinning: false, roundStarting: false,
  });
  game.phase = saved.phase === 'letter' && game.currentWheelSegment ? 'letter' : saved.phase === 'solved' ? 'solved' : 'spin';
  rules = mergeRules(game.session.rules);
  wheel.setAngle(saved.wheelAngle);
  show('play');
  setView(game.phase === 'letter' ? 'keys' : 'wheel');
  renderRound();
  restartTimer();
  if (game.phase === 'letter') wheel.showWin();
  if (game.phase === 'solved' && game.round >= totalRounds()) later(500, finish);
}

// ------------------------------------------------------------------ montar a partida
function mountSetup(form, { withPlayers, setup, names = [], action }) {
  const themes = dataStore.cache.themes.filter((t) => t.enabled).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  const questions = dataStore.cache.questions.filter((q) => q.enabled);
  const wanted = new Set(setup.themeIds?.length ? setup.themeIds : themes.map((t) => t.id));
  if (!themes.some((t) => wanted.has(t.id))) themes.forEach((t) => wanted.add(t.id));
  const radios = (name, legend, options, value) => `<fieldset class="choice"><legend>${legend}</legend><div class="segmented">${options.map(([v, label]) => `<label><input type="radio" name="${name}" value="${v}" ${String(value) === String(v) ? 'checked' : ''}><span>${label}</span></label>`).join('')}</div></fieldset>`;
  form.innerHTML = `
    ${withPlayers ? '<fieldset class="players"><legend>Quem vai jogar</legend><div class="player-rows"></div></fieldset>' : ''}
    <div class="form-row">
      <div class="choice"><span class="legend" id="${form.id}-rounds">Rodadas</span><div class="stepper" role="group" aria-labelledby="${form.id}-rounds"><button type="button" data-step="-1" aria-label="Menos rodadas">${icon('menos')}</button><output>${clamp(Number(setup.rounds) || 3, 1, 50)}</output><button type="button" data-step="1" aria-label="Mais rodadas">${icon('mais')}</button></div></div>
      ${withPlayers ? radios('turnSeconds', 'Tempo por jogada', [[0, 'Livre'], [30, '30 s'], [60, '60 s']], [30, 60].includes(Number(setup.turnSeconds)) ? setup.turnSeconds : 0) : ''}
    </div>
    ${radios('difficulty', 'Dificuldade', [['all', 'Todas'], ['easy', 'Fácil'], ['medium', 'Média'], ['hard', 'Difícil']], setup.difficulty || 'all')}
    <div class="choice"><span class="legend">Temas</span>
      <button type="button" class="theme-toggle" aria-expanded="false"><span></span>${icon('avancar')}</button>
      <div class="theme-picker" hidden><p class="theme-tools"><button type="button" data-themes="all">Marcar todos</button><button type="button" data-themes="none">Limpar</button></p>
        <div class="chips">${themes.map((t) => `<label class="chip"><input type="checkbox" value="${esc(t.id)}" ${wanted.has(t.id) ? 'checked' : ''}><span>${esc(t.name.charAt(0) + t.name.slice(1).toLowerCase())}</span></label>`).join('')}</div></div>
    </div>
    <p class="form-status" role="status"></p>
    ${action ? `<button class="button button-gold" type="submit">${action}</button>` : ''}`;

  const out = $('output', form);
  const picker = $('.theme-picker', form);
  const toggle = $('.theme-toggle', form);
  const status = $('.form-status', form);
  const read = () => ({
    ...blankSetup, themeIds: $$('.chip input:checked', form).map((i) => i.value), rounds: Number(out.value),
    difficulty: form.elements.difficulty.value, turnSeconds: Number(form.elements.turnSeconds?.value) || 0,
  });
  const count = (s) => questions.filter((q) => s.themeIds.includes(q.themeId) && (s.difficulty === 'all' || q.difficulty === s.difficulty)).length;
  const refresh = () => {
    const s = read();
    const n = count(s);
    toggle.firstElementChild.innerHTML = `${s.themeIds.length === themes.length ? 'Todos os temas' : plural(s.themeIds.length, 'tema', 'temas')} <small>${plural(n, 'pergunta', 'perguntas')}</small>`;
    status.textContent = '';
    return { s, n };
  };
  form.onchange = refresh;
  $$('[data-step]', form).forEach((b) => { b.onclick = () => { out.value = clamp(Number(out.value) + Number(b.dataset.step), 1, 50); refresh(); }; });
  toggle.onclick = () => { picker.hidden = !picker.hidden; toggle.setAttribute('aria-expanded', String(!picker.hidden)); };
  $$('[data-themes]', form).forEach((b) => { b.onclick = () => { $$('.chip input', form).forEach((i) => { i.checked = b.dataset.themes === 'all'; }); refresh(); }; });

  if (withPlayers) {
    const rows = $('.player-rows', form);
    let list = names.length ? names.slice(0, 4) : [''];
    const draw = (focus = -1) => {
      rows.innerHTML = list.map((name, i) => `<div class="player-row"><input type="text" maxlength="18" value="${esc(name)}" placeholder="Jogador ${i + 1}" aria-label="Nome do jogador ${i + 1}" autocomplete="off">${list.length > 1 ? `<button type="button" class="icon-button" aria-label="Tirar o jogador ${i + 1}">${icon('fechar')}</button>` : ''}</div>`).join('') + (list.length < 4 ? `<button type="button" class="add-player">${icon('mais')} Adicionar jogador</button>` : '');
      $$('input', rows).forEach((input, i) => { input.oninput = () => { list[i] = input.value; }; });
      $$('.icon-button', rows).forEach((b, i) => { b.onclick = () => { list.splice(i, 1); draw(); }; });
      const add = $('.add-player', rows);
      if (add) add.onclick = () => { list.push(''); draw(list.length - 1); };
      if (focus >= 0) $$('input', rows)[focus]?.focus();
    };
    draw();
    form.readNames = () => {
      const used = new Set();
      return list.map((raw, i) => { const base = raw.trim() || `Jogador ${i + 1}`; let name = base; for (let k = 2; used.has(name.toLowerCase()); k += 1) name = `${base} ${k}`; used.add(name.toLowerCase()); return name; });
    };
    form.rawNames = () => list.map((n) => n.trim());
  }
  refresh();
  form.readSetup = () => {
    const { s, n } = refresh();
    if (!s.themeIds.length) { status.textContent = 'Escolha pelo menos um tema.'; if (picker.hidden) toggle.click(); return null; }
    if (!n) { status.textContent = 'Nenhuma pergunta combina com essa dificuldade e esses temas.'; return null; }
    return s;
  };
}

async function openSetup() {
  // Na primeira visita o banco de perguntas é montado; em computador lento isso leva alguns segundos.
  const waiting = setTimeout(() => toast('Preparando as perguntas…', 30000), 250);
  await dataStore.ready;
  clearTimeout(waiting);
  toast('');
  const setup = { ...blankSetup, ...(await dataStore.getKv('lastSetup', {})) };
  mountSetup(el.setupForm, { withPlayers: true, setup, names: await dataStore.getKv('lastPlayers', []), action: 'Começar' });
  show('setup');
}

el.setupForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const setup = el.setupForm.readSetup();
  if (!setup) return;
  dataStore.setKv('lastSetup', setup).catch(() => {});
  dataStore.setKv('lastPlayers', el.setupForm.rawNames()).catch(() => {});
  await startMatch(setup, el.setupForm.readNames().map((name, i) => ({ id: `p${i + 1}`, name, score: 0, roundScore: 0, character: hostIndex() })));
});

async function startMatch(setup, players = game.players) {
  matchToken += 1;
  fx.stopFinal(); fx.clearConfetti();
  await dataStore.ready;
  rules = mergeRules(await dataStore.getKv('rules', config.defaultRules || {}));
  Object.assign(game, { setup: { ...blankSetup, ...setup }, players: players.map((p) => ({ ...p, score: 0, roundScore: 0 })), round: 1, currentPlayerIndex: 0, finale: false, historyFinalized: false, comboByPlayer: {}, puzzle: null, roundStarting: false, spinning: false });
  const themeNames = dataStore.cache.themes.filter((t) => (game.setup.themeIds.length ? game.setup.themeIds.includes(t.id) : t.enabled)).map((t) => t.name);
  game.session = { id: uid('match'), startedAt: nowIso(), startedAtMs: Date.now(), mode: net.active ? 'multiplayer' : 'single', selectedThemes: themeNames, setup: copy(game.setup), rules: copy(rules), usedQuestionIds: [], rounds: [] };
  wheel.stop();
  show('play');
  await startRound();
  host?.react('aceno');
}

// ------------------------------------------------------------------ rodada
async function pickPuzzle() {
  const { themes, questions } = dataStore.cache;
  const open = new Set(themes.filter((t) => t.enabled).map((t) => t.id));
  const chosen = game.setup.themeIds?.length ? new Set(game.setup.themeIds) : open;
  const level = game.setup.difficulty || 'all';
  let pool = questions.filter((q) => q.enabled && open.has(q.themeId) && chosen.has(q.themeId) && (level === 'all' || q.difficulty === level) && lettersOf(q.answer).size);
  if (!pool.length) throw new Error('Nenhuma pergunta ativa combina com esta partida. Mude os temas ou a dificuldade.');
  const recent = await dataStore.getKv('recentQuestionIds', []);
  const used = new Set(game.session.usedQuestionIds);
  const unused = pool.filter((q) => !used.has(q.id));
  const fresh = unused.filter((q) => !recent.includes(q.id));
  if (!unused.length) game.session.usedQuestionIds = [];
  pool = fresh.length ? fresh : unused.length ? unused : pool;
  const picked = pool[Math.floor(Math.random() * pool.length)];
  const theme = themes.find((t) => t.id === picked.themeId)?.name || 'Geral';
  dataStore.setKv('recentQuestionIds', [picked.id, ...recent.filter((id) => id !== picked.id)].slice(0, 60)).catch(() => {});
  game.session.usedQuestionIds.push(picked.id);
  const answer = picked.answer.normalize('NFC');
  return { id: picked.id, themeId: picked.themeId, category: theme, theme, question: picked.question || '', phrase: answer, answer, hints: [...(picked.hints || [])], difficulty: picked.difficulty || 'medium', baseScore: picked.baseScore, tags: [...(picked.tags || [])] };
}

async function startRound({ increment = false } = {}) {
  if (game.finale || game.roundStarting || !game.session) return;
  if (increment && game.round >= totalRounds()) { finish(); return; }
  const mine = matchToken;
  game.roundStarting = true;
  sync();
  let puzzle = null;
  try { puzzle = await pickPuzzle(); } catch (error) {
    if (mine !== matchToken) return;
    game.roundStarting = false;
    toast(error.message, 6000);
    if (!net.active) openSetup();
    return;
  }
  if (mine !== matchToken) return;
  if (increment) game.round += 1;
  Object.assign(game, { puzzle, roundStarting: false, guessed: new Set(), phase: 'spin', currentWheelSegment: null, spinning: false });
  game.roundState = { questionId: puzzle.id, theme: puzzle.theme, question: puzzle.question, answer: puzzle.answer, difficulty: puzzle.difficulty, startedAt: nowIso(), startedAtMs: Date.now(), hintsUsed: [], lettersAttempted: [], incorrectLetters: [], incorrectSolves: [], wheelResults: [], pointsAwarded: 0, solvedBy: null };
  game.players.forEach((p) => { p.roundScore = 0; });
  setView('wheel');
  wheel.clearWin();
  renderRound();
  restartTimer();
  save();
  online.push(increment ? 'next-round' : 'round-start');
}

function renderRound() {
  closeSolve();
  el.solveInput.value = '';
  el.categoryDisplay.textContent = game.puzzle.category.charAt(0) + game.puzzle.category.slice(1).toLowerCase();
  el.questionDisplay.textContent = game.puzzle.question || 'Descubra a palavra ou expressão deste tema.';
  boardKey = '';
  renderBoard();
  el.boardFrame.classList.remove('is-new'); void el.boardFrame.offsetWidth; el.boardFrame.classList.add('is-new');
  sync();
}

function save() {
  if (net.active || !game.session || game.finale) return;
  dataStore.setKv('activeSession', { savedAt: nowIso(), setup: game.setup, session: game.session, round: game.round, players: game.players, currentPlayerIndex: game.currentPlayerIndex, puzzle: game.puzzle, guessed: [...game.guessed], phase: game.phase, currentWheelSegment: game.currentWheelSegment, wheelAngle: wheel.angle, comboByPlayer: game.comboByPlayer, roundState: game.roundState }).catch(() => {});
}

// ------------------------------------------------------------------ painel de letras
let boardKey = '';
let cells = [];
let boardDone = 0; // quando termina a última letra que está virando

function splitLines(phrase, cols) {
  const lines = [];
  let line = '';
  for (let word of phrase.trim().split(/\s+/)) {
    if (line && line.length + 1 + word.length <= cols) { line += ` ${word}`; continue; }
    if (line) lines.push(line);
    while (word.length > cols) { lines.push(word.slice(0, cols)); word = word.slice(cols); }
    line = word;
  }
  if (line) lines.push(line);
  return lines;
}

function renderBoard({ animate = false } = {}) {
  const phrase = game.puzzle.phrase;
  const longest = Math.max(...phrase.split(/\s+/).map((w) => w.length));
  let cols = Math.min(20, Math.max(innerWidth < 700 ? 11 : 14, longest));
  let lines = splitLines(phrase, cols);
  if (lines.length > 4 && cols < 14) { cols = 14; lines = splitLines(phrase, cols); }
  const rows = Math.max(innerHeight < 520 ? 1 : 3, lines.length); // celular deitado: só as linhas usadas
  const key = `${game.session?.id}|${game.round}|${phrase}|${cols}|${rows}`;
  const all = game.phase === 'solved' || game.phase === 'finale';
  const opened = (c) => !c.letter || all || game.guessed.has(c.letter);
  if (key !== boardKey) {
    boardKey = key;
    cells = [];
    el.puzzleBoard.style.setProperty('--cols', cols);
    el.puzzleBoard.style.setProperty('--rows', rows);
    const top = Math.floor((rows - lines.length) / 2);
    const frag = document.createDocumentFragment();
    for (let r = 0; r < rows; r += 1) {
      const line = lines[r - top] || '';
      const left = Math.floor((cols - line.length) / 2);
      for (let c = 0; c < cols; c += 1) {
        const node = document.createElement('span');
        const ch = line[c - left];
        node.className = 'cell';
        if (ch && ch !== ' ') {
          const letter = plain(ch);
          const cell = { node, char: ch.toLocaleUpperCase('pt-BR'), letter: /^[A-Z]$/.test(letter) ? letter : '', open: false };
          node.classList.add('is-tile');
          node.style.setProperty('--i', cells.length);
          if (opened(cell)) openCell(cell);
          cells.push(cell);
        }
        frag.append(node);
      }
    }
    el.puzzleBoard.replaceChildren(frag);
  }
  const fresh = cells.filter((c) => !c.open && opened(c));
  const gap = fresh.length > 8 ? 60 : 210;
  fresh.forEach((cell, i) => {
    cell.open = true;
    if (!animate) { openCell(cell); return; }
    setTimeout(() => { cell.node.classList.add('is-lit'); if (gap > 100) sfx.bell(i); else if (i % 3 === 0) sfx.bell(i / 3); }, i * gap);
    setTimeout(() => cell.node.classList.add('is-turning'), i * gap + 260);
    setTimeout(() => openCell(cell), i * gap + 430);
    setTimeout(() => cell.node.classList.remove('is-turning', 'is-lit'), i * gap + 640);
  });
  el.puzzleBoard.setAttribute('aria-label', `Painel: ${phrase.split(/\s+/).map((w) => [...w].map((ch) => { const l = plain(ch); return !/^[A-Z]$/.test(l) || all || game.guessed.has(l) ? ch : 'vazio'; }).join(' ')).join(', nova palavra, ')}`);
  if (animate && fresh.length) boardDone = performance.now() + fresh.length * gap + 450;
  return Math.max(0, boardDone - performance.now());
}
function openCell(cell) { cell.open = true; cell.node.textContent = cell.char; cell.node.classList.add('is-open'); }

// ------------------------------------------------------------------ placar, avisos e botões
const shown = new Map();
function renderScores() {
  if (el.scoreboard.children.length !== game.players.length) {
    shown.clear();
    el.scoreboard.innerHTML = game.players.map(() => '<div class="player" role="listitem"><span></span><strong>0</strong></div>').join('');
  }
  game.players.forEach((p, i) => {
    const node = el.scoreboard.children[i];
    const active = !game.finale && i === game.currentPlayerIndex;
    node.classList.toggle('is-current', active);
    active ? node.setAttribute('aria-current', 'true') : node.removeAttribute('aria-current');
    node.firstElementChild.textContent = p.name + (net.active && p.id === net.playerId ? ' (você)' : '');
    const label = node.lastElementChild;
    const from = shown.get(i) ?? p.score;
    shown.set(i, p.score);
    if (from === p.score) { label.textContent = num(p.score); return; }
    const t0 = performance.now();
    const target = p.score;
    const count = (now) => { if (shown.get(i) !== target) return; const t = Math.min(1, (now - t0) / 650); label.textContent = num(Math.round(from + (target - from) * (1 - (1 - t) ** 3))); if (t < 1) requestAnimationFrame(count); };
    requestAnimationFrame(count);
    setTimeout(() => { if (shown.get(i) === target) label.textContent = num(target); }, 800);
  });
  if (innerWidth < 700) el.scoreboard.children[game.currentPlayerIndex]?.scrollIntoView?.({ block: 'nearest', inline: 'center' });
}

function floatText(text, bad = false) {
  const box = (el.scoreboard.children[game.currentPlayerIndex] || el.boardFrame).getBoundingClientRect();
  const node = document.createElement('span');
  node.className = `float ${bad ? 'is-bad' : ''}`;
  node.textContent = text;
  node.style.left = `${box.left + box.width / 2}px`;
  node.style.top = `${box.bottom + 4}px`;
  el.floatLayer.append(node);
  setTimeout(() => node.remove(), 1700);
}
function flash(kind) { el.flash.className = 'flash'; void el.flash.offsetWidth; el.flash.className = `flash is-${kind}`; }

let note = '';
let noteTimer = 0;
function say(text, ms = 2600) { note = text; clearTimeout(noteTimer); noteTimer = setTimeout(() => { note = ''; renderPrompt(); }, ms); renderPrompt(); }
function instruction() {
  const p = current();
  if (!p) return '';
  const mine = !net.active || online.isMine();
  const who = solo() ? '' : `${p.name}, `;
  if (game.spinning) return mine ? 'Segura! A roda está girando.' : `${p.name} girou a roda.`;
  if (game.phase === 'solved') return `${game.roundState?.solvedBy || p.name} acertou!`;
  if (!mine) return `Vez de ${p.name}.`;
  const line = game.phase === 'letter' ? `${who}escolha uma letra.` : `${who}gire a roda.`;
  return line.charAt(0).toUpperCase() + line.slice(1);
}
function renderPrompt() { const text = note || instruction(); if (el.prompt.textContent !== text) el.prompt.textContent = text; }

function hintQuote() {
  const used = game.roundState?.hintsUsed?.length || 0;
  const total = game.puzzle?.hints?.length || 0;
  const list = rules.hintPenalties || [];
  const nominal = Math.max(0, Number(list[Math.min(used, Math.max(0, list.length - 1))]) || 0);
  return { used, total, nominal, charged: Math.min(Math.max(0, current()?.score || 0), nominal) };
}

const keys = new Map(ALPHABET.map((letter) => {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'key'; b.textContent = letter;
  b.addEventListener('click', () => guess(letter));
  el.keyboard.append(b);
  return [letter, b];
}));

// Atualiza os botões no lugar. Antes o teclado era refeito a cada consulta da sala (3 vezes por segundo) e engolia cliques.
function sync() {
  const turn = canPlay();
  const { phase, spinning } = game;
  const last = game.round >= totalRounds();
  document.body.dataset.phase = phase;
  el.spinButton.hidden = phase !== 'spin';
  el.spinButton.disabled = !turn || spinning;
  el.spinButton.textContent = spinning ? 'Girando…' : 'Girar a roda';
  el.valuePlate.hidden = phase !== 'letter';
  if (phase === 'letter') el.valuePlate.innerHTML = `<b>${num(game.currentWheelSegment?.value)}</b> por letra`;
  el.nextButton.hidden = phase !== 'solved' || net.active;
  el.nextButton.textContent = last ? 'Ver o resultado' : 'Próxima rodada';
  el.solveButton.hidden = el.hintButton.hidden = phase === 'solved';
  el.solveButton.disabled = !turn || spinning || !['spin', 'letter'].includes(phase);
  const { used, total, charged } = hintQuote();
  el.hintButton.disabled = !turn || spinning || used >= total || !['spin', 'letter'].includes(phase);
  el.hintButton.innerHTML = used >= total ? (total ? 'Sem mais dicas' : 'Sem dicas') : `${icon('lampada')} Dica <small>${charged ? `−${num(charged)}` : 'grátis'}</small>`;
  const answer = game.puzzle ? lettersOf(game.puzzle.phrase) : new Set();
  keys.forEach((b, letter) => {
    const tried = game.guessed.has(letter);
    b.disabled = !turn || spinning || phase !== 'letter' || tried;
    b.classList.toggle('is-hit', tried && answer.has(letter));
    b.classList.toggle('is-miss', tried && !answer.has(letter));
    b.setAttribute('aria-label', tried ? `${letter}, já usada, ${answer.has(letter) ? 'tem' : 'não tem'}` : letter);
  });
  if (phase === 'solved') closeSolve();
  el.skipButton.hidden = net.active || screen !== 'play' || phase === 'solved';
  wheel.setEnabled(turn && !spinning && phase === 'spin');
  el.roundLabel.textContent = `Rodada ${game.round} de ${totalRounds()}`;
  renderScores();
  renderHints();
  renderPrompt();
}

function renderHints() {
  const list = game.roundState?.hintsUsed || [];
  el.hintDisplay.hidden = !list.length;
  if (el.hintDisplay.children.length === list.length && el.hintDisplay.dataset.round === String(game.round)) return;
  el.hintDisplay.dataset.round = String(game.round);
  el.hintDisplay.replaceChildren(...list.map((h) => { const li = document.createElement('li'); li.textContent = typeof h === 'string' ? h : h.text || ''; return li; }));
}

// ------------------------------------------------------------------ apresentador
const HOST_KEY = 'rodaARoda.apresentador.v1';
const hostPref = () => { try { return localStorage.getItem(HOST_KEY) || '0'; } catch { return '0'; } };
const hostIndex = () => clamp(Number(hostPref()) || 0, 0, config.characters.length - 1);
el.hostControl.innerHTML = config.characters.map((c, i) => `<option value="${i}">${esc(c.label)}</option>`).join('') + '<option value="off">Sem apresentador</option>';
el.hostControl.value = hostPref();

async function bootHost() {
  const off = hostPref() === 'off';
  document.body.classList.toggle('no-host', off);
  host?.setVisible(!off);
  if (off) { el.hostStatus.hidden = true; return; }
  try {
    if (!host) {
      const { createHost } = await import('./host3d.js?v=20261229-falas');
      host = createHost(el.viewer, { characters: config.characters, onTap: () => speak('toque'), onState: hostState });
    }
    await host.load(hostIndex());
  } catch (error) { console.warn('[apresentador]', error); hostState('error'); }
}
function hostState(state, progress = 0) {
  el.hostStatus.hidden = state === 'ready';
  el.hostStatus.textContent = state === 'error' ? 'O apresentador não pôde entrar. O jogo continua sem ele.' : `Chamando o apresentador ${progress ? `${Math.round(progress * 100)}%` : ''}`;
  el.viewer.classList.toggle('is-ready', state === 'ready');
  el.hostButton.hidden = state !== 'ready';
  document.body.classList.toggle('no-host', state === 'error');
  if (state === 'error') setTimeout(() => { el.hostStatus.hidden = true; }, 6000);
}
function speak(kind) {
  const src = fx.pickVoice(config.voices, kind);
  if (!src) return;
  // Online, a fala passa pelo servidor para todos ouvirem juntos.
  if (net.active && net.started) online.send('audio', { src });
  else voiceNow(src, kind === 'toque');
}
function voiceNow(src, gesture = true) { fx.playVoice(src, { onStart: () => { if (gesture) host?.react('fala', { loop: true }); }, onEnd: () => { if (gesture) host?.rest(); } }); }

// ------------------------------------------------------------------ jogadas
const wheel = createWheel(el.wheel, { segments, onSpin: (direction) => spin(direction) });

function chooseSegment() {
  const black = segments.findIndex((s) => s.type === 'bankrupt');
  if (black >= 0 && Math.random() < 0.05) return black; // PERDE TUDO sai em 5% dos giros
  const others = segments.map((_, i) => i).filter((i) => segments[i].type !== 'bankrupt');
  return others[Math.floor(Math.random() * others.length)];
}

async function spin(direction = 1) {
  if (!canPlay() || game.spinning || game.phase !== 'spin') return;
  const mine = matchToken;
  const selectedIndex = chooseSegment();
  const plan = wheel.plan(selectedIndex, direction);
  closeSolve();
  setView('wheel');
  note = '';
  game.spinning = true;
  game.currentWheelSegment = null;
  sync();
  if (net.active) {
    if (await online.send('wheel-spin', { ...plan, selectedIndex })) return;
    game.spinning = false;
    wheel.stop();
    sync();
    toast('A roda não girou porque o servidor não respondeu. Tente de novo.');
    return;
  }
  host?.react('suspense', { seconds: 4 });
  await wheel.spin(plan);
  if (mine === matchToken) landed(segments[selectedIndex]);
}

function pass() { if (!solo()) game.currentPlayerIndex = (game.currentPlayerIndex + 1) % game.players.length; }

function landed(segment) {
  const player = current();
  game.spinning = false;
  game.currentWheelSegment = segment;
  game.roundState?.wheelResults.push({ player: player.name, label: segment.label, value: Number(segment.value) || 0, type: segment.type || 'score', at: nowIso() });
  let reason = 'wheel-value';
  let lost = 0;
  if (segment.type === 'bankrupt') {
    lost = rules.bankruptBehavior === 'round' ? Math.min(player.score, player.roundScore || 0) : player.score;
    player.score -= lost;
    player.roundScore = 0;
    if (game.roundState) game.roundState.pointsAwarded -= lost;
    game.comboByPlayer[player.id || player.name] = 0;
    reason = 'bankrupt';
  } else if (segment.type === 'loseTurn') reason = 'pass-turn';
  else game.phase = 'letter';
  effect(reason, { player, segment, lost });
  if (reason !== 'wheel-value') { game.phase = 'spin'; game.currentWheelSegment = null; pass(); }
  finishMove(reason);
}

function finishMove(reason) {
  restartTimer();
  sync();
  save();
  online.push(reason);
}

function guess(letter) {
  if (!canPlay() || game.phase !== 'letter' || game.spinning || game.guessed.has(letter)) return;
  const player = current();
  const id = player.id || player.name;
  const value = Number(game.currentWheelSegment?.value) || 0;
  const matches = [...plain(game.puzzle.phrase)].filter((ch) => ch === letter).length;
  let earned = 0;
  let combo = 1;
  game.guessed.add(letter);
  if (matches) {
    const streak = (game.comboByPlayer[id] || 0) + 1;
    game.comboByPlayer[id] = streak;
    if (rules.comboEnabled) combo = Math.min(Number(rules.maxComboMultiplier) || 1.5, 1 + (streak - 1) * (Number(rules.comboStep) || 0.1));
    earned = Math.round(value * matches * combo);
    player.score += earned;
    player.roundScore = (player.roundScore || 0) + earned;
    game.roundState.pointsAwarded += earned;
  } else {
    game.comboByPlayer[id] = 0;
    game.roundState.incorrectLetters.push({ letter, player: player.name, at: nowIso() });
  }
  game.roundState.lettersAttempted.push({ letter, player: player.name, correct: matches > 0, matches, wheelValue: value, earned, at: nowIso() });
  game.phase = 'spin';
  game.currentWheelSegment = null;
  wheel.clearWin();
  effect(matches ? 'letter-hit' : 'letter-miss', { player, letter, matches, earned, combo });
  if ([...lettersOf(game.puzzle.phrase)].every((l) => game.guessed.has(l))) { win(); return; }
  if (!matches) pass();
  later(matches ? 500 + matches * 210 : 900, () => { if (game.phase === 'spin') setView('wheel'); });
  finishMove(matches ? 'letter-hit' : 'letter-miss');
}

async function hint() {
  const { used, total, nominal, charged } = hintQuote();
  if (!canPlay() || game.spinning || used >= total || !['spin', 'letter'].includes(game.phase)) return;
  const player = current();
  player.score -= charged;
  player.roundScore = Math.max(0, (player.roundScore || 0) - charged);
  game.roundState.hintsUsed.push({ index: used, text: game.puzzle.hints[used], player: player.name, playerId: player.id || null, penalty: charged, nominalPenalty: nominal, at: nowIso() });
  game.roundState.pointsAwarded -= charged;
  effect('hint', { player, charged });
  if (!net.active) { sync(); save(); return; }
  net.hintPending = true;
  sync();
  const accepted = await online.push('hint');
  net.hintPending = false;
  sync();
  if (!accepted) online.poll();
}

function openSolve() {
  if (!canPlay() || game.spinning || !['spin', 'letter'].includes(game.phase)) return;
  el.solvePanel.hidden = false;
  el.dock.classList.add('is-solving');
  el.solveInput.focus();
}
function closeSolve() { el.solvePanel.hidden = true; el.dock.classList.remove('is-solving'); }

function answer(event) {
  event.preventDefault();
  if (!canPlay() || game.spinning || !['spin', 'letter'].includes(game.phase)) return;
  const typed = el.solveInput.value.trim();
  if (!loose(typed)) { el.solveInput.focus(); return; }
  el.solveInput.value = '';
  closeSolve();
  if (loose(typed) === loose(game.puzzle.phrase)) { win(); return; }
  const player = current();
  const charged = Math.min(player.score, Math.max(0, Number(rules.wrongSolvePenalty) || 0));
  player.score -= charged;
  player.roundScore = Math.max(0, (player.roundScore || 0) - charged);
  game.comboByPlayer[player.id || player.name] = 0;
  game.roundState.pointsAwarded -= charged;
  game.roundState.incorrectSolves.push({ player: player.name, answer: typed, penalty: charged, at: nowIso() });
  game.phase = 'spin';
  game.currentWheelSegment = null;
  wheel.clearWin();
  setView('wheel');
  effect('solve-miss', { player, charged });
  if (rules.wrongSolveLosesTurn !== false) pass();
  finishMove('solve-miss');
}

function win() {
  const player = current();
  const base = game.puzzle.baseScore != null ? Number(game.puzzle.baseScore) || 0 : Number(rules.solveBonus) || 0;
  const bonus = Math.round(base * (rules.difficultyBonusEnabled ? Number(rules.difficultyMultipliers?.[game.puzzle.difficulty]) || 1 : 1));
  game.phase = 'solved';
  player.score += bonus;
  player.roundScore = (player.roundScore || 0) + bonus;
  Object.assign(game.roundState, { pointsAwarded: game.roundState.pointsAwarded + bonus, solveBonus: bonus, solvedBy: player.name });
  closeRound(true, player);
  effect('round-win', { player, bonus });
  sync();
  save();
  if (net.active) online.push('round-win').then((ok) => { if (ok) continueOnline(); });
  else if (game.round >= totalRounds()) later(4200, finish);
  else later(700, () => el.nextButton.focus({ preventScroll: true }));
}

function closeRound(solved, by = null) {
  const state = game.roundState;
  if (!state || state.finalized) return;
  Object.assign(state, { finalized: true, solved, completedAt: nowIso(), durationMs: Math.max(0, Date.now() - (state.startedAtMs || Date.now())), solvedBy: by?.name || state.solvedBy || null, finalScores: game.players.map((p) => ({ name: p.name, score: p.score, roundScore: p.roundScore || 0 })) });
  game.session?.rounds.push(copy(state));
  dataStore.recordQuestionPerformance(state.questionId, { solved, hintsUsed: state.hintsUsed.length, durationMs: state.durationMs }).catch((error) => console.warn('[estatísticas]', error));
}

function next() {
  if (net.active || game.roundStarting || game.spinning || game.phase !== 'solved') return;
  if (game.round >= totalRounds()) finish(); else startRound({ increment: true });
}

async function skipRound() {
  el.optionsDialog.close();
  if (net.active || !game.puzzle || game.spinning || game.finale) return;
  if (!await confirmAsk('Pular esta rodada?', 'A resposta aparece e ninguém ganha o bônus.', 'Pular', false)) return;
  if (game.phase === 'solved' || game.spinning) return;
  closeRound(false);
  toast(`A resposta era ${game.puzzle.phrase}.`, 5000);
  startRound({ increment: true });
}

// Um lugar só para som, luz, voz e gesto de cada acontecimento; vale para a jogada daqui e a que chega da sala.
function effect(kind, { player, segment, letter, matches = 0, earned = 0, combo = 1, charged = 0, lost = 0, bonus = 0, remote = false } = {}) {
  const talk = (name) => { if (!remote) speak(name); };
  const nextName = solo() ? '' : game.players[(game.players.indexOf(player) + 1) % game.players.length]?.name;
  const turnGoes = nextName ? ` Agora é ${nextName}.` : ' Gire de novo.';
  if (kind === 'wheel-value') {
    sfx.value();
    wheel.showWin();
    later(innerWidth < 900 ? 850 : 0, () => { if (game.phase === 'letter') setView('keys'); });
  } else if (kind === 'letter-hit') {
    renderBoard({ animate: true });
    host?.react('feliz');
    if (earned) floatText(`+${num(earned)}`);
    if (letter) say(`Tem ${matches > 1 ? `${matches} letras ${letter}` : `uma letra ${letter}`}!${combo > 1 ? ` Combo ×${combo.toFixed(1).replace('.', ',')}.` : ''}`);
    later(500, () => { if (game.phase !== 'solved') talk('acerto'); });
  } else if (kind === 'letter-miss') {
    sfx.miss();
    host?.react('triste');
    keys.get(letter)?.classList.add('is-shaking');
    setTimeout(() => keys.get(letter)?.classList.remove('is-shaking'), 500);
    if (letter) say(`Não tem ${letter}.${turnGoes}`, 3200);
    talk('erro');
  } else if (kind === 'pass-turn') {
    sfx.pass();
    wheel.showWin();
    later(1500, () => wheel.clearWin());
    say(solo() ? 'Passou a vez. Gire de novo.' : `${player.name} passou a vez.${turnGoes}`, 3200);
    host?.react('suspense', { seconds: 2.5 });
    talk('passa');
  } else if (kind === 'bankrupt') {
    sfx.bankrupt();
    flash('bad');
    wheel.showWin();
    later(1900, () => wheel.clearWin());
    if (lost) floatText(`−${num(lost)}`, true);
    say(`${solo() ? 'Perdeu tudo!' : `${player.name} perdeu tudo!`}${turnGoes}`, 3600);
    host?.react('desastre', { seconds: 5 });
    talk('perdeTudo');
  } else if (kind === 'solve-miss') {
    sfx.miss();
    if (charged) floatText(`−${num(charged)}`, true);
    say(`Não é essa a resposta.${rules.wrongSolveLosesTurn === false ? '' : turnGoes}`, 3200);
    host?.react('triste');
    talk('erro');
  } else if (kind === 'hint') {
    sfx.hint();
    if (charged) floatText(`−${num(charged)}`, true);
  } else if (kind === 'round-win') {
    note = '';
    const wait = renderBoard({ animate: true });
    later(Math.min(2200, wait), () => {
      sfx.fanfare();
      flash('good');
      wheel.setLights('win');
      el.boardFrame.classList.add('is-won');
      const box = el.boardFrame.getBoundingClientRect();
      fx.confetti({ x: (box.left + box.width / 2) / innerWidth, y: box.bottom / innerHeight, count: 140 });
      if (bonus) floatText(`+${num(bonus)}`);
      host?.react('festa', { seconds: 9 });
      later(3600, () => { wheel.setLights('idle'); el.boardFrame.classList.remove('is-won'); });
    });
  }
}

// ------------------------------------------------------------------ tempo por jogada (só no jogo local)
let timeLeft = 0;
let lastBeat = performance.now();
function restartTimer() { timeLeft = net.active ? 0 : Number(game.setup?.turnSeconds) || 0; }
setInterval(() => {
  // Tempo de relógio, não número de batidas: em computador ocupado as batidas atrasam.
  const beat = Math.min(1, (performance.now() - lastBeat) / 1000);
  lastBeat = performance.now();
  const limit = net.active ? 0 : Number(game.setup?.turnSeconds) || 0;
  const running = limit > 0 && screen === 'play' && ['spin', 'letter'].includes(game.phase);
  el.timerBar.hidden = !running;
  if (!running || game.spinning || game.roundStarting || document.hidden || $('dialog[open]')) return;
  const before = Math.ceil(timeLeft);
  timeLeft -= beat;
  el.timerBar.firstElementChild.style.transform = `scaleX(${clamp(timeLeft / limit, 0, 1)})`;
  el.timerBar.classList.toggle('is-low', timeLeft <= 8);
  if (timeLeft <= 5 && timeLeft > 0 && Math.ceil(timeLeft) !== before) sfx.warn();
  if (timeLeft > 0) return;
  closeSolve();
  game.phase = 'spin';
  game.currentWheelSegment = null;
  wheel.clearWin();
  setView('wheel');
  pass();
  say(solo() ? 'O tempo acabou. Gire de novo.' : `O tempo acabou. Agora é ${current().name}.`, 3200);
  sfx.pass();
  speak('tempo');
  finishMove('pass-turn');
}, 250);

// ------------------------------------------------------------------ final
async function finish({ remote = false } = {}) {
  if (game.finale || !game.session) return;
  const mine = matchToken;
  game.finale = true;
  game.phase = 'finale';
  if (net.active && !remote) online.push('finale');
  closeRound(false);
  const ranking = [...game.players].sort((a, b) => b.score - a.score);
  const champions = ranking.filter((p) => p.score === ranking[0].score);
  const tie = champions.length > 1;
  const rounds = game.session.rounds || [];
  const solved = rounds.filter((r) => r.solvedBy).length;
  const hints = rounds.reduce((n, r) => n + (r.hintsUsed?.length || 0), 0);
  const durationMs = Math.max(0, Date.now() - (game.session.startedAtMs || Date.now()));

  el.finalTitle.textContent = solo() ? `${num(ranking[0].score)} pontos` : tie ? 'Deu empate!' : `${ranking[0].name} venceu!`;
  el.finalLead.textContent = solo()
    ? (solved === rounds.length ? 'Você resolveu todas as rodadas.' : `Você resolveu ${solved} de ${plural(rounds.length, 'rodada', 'rodadas')}.`)
    : tie ? `${champions.map((p) => p.name).join(' e ')} terminaram com ${num(ranking[0].score)} pontos.` : `Com ${num(ranking[0].score)} pontos.`;
  el.podium.hidden = solo();
  el.podium.innerHTML = ranking.map((p, i) => `<li class="${p.score === ranking[0].score ? 'is-first' : ''}" style="--i:${ranking.length - i}"><b>${ranking.findIndex((x) => x.score === p.score) + 1}º</b><span>${esc(p.name)}</span><strong>${num(p.score)}</strong></li>`).join('');
  el.finalFacts.textContent = `${solved} de ${plural(rounds.length, 'resposta descoberta', 'respostas descobertas')}, ${plural(hints, 'dica usada', 'dicas usadas')}, ${plural(Math.max(1, Math.round(durationMs / 60000)), 'minuto', 'minutos')} de jogo.`;
  const guest = net.active && net.hostId !== net.playerId;
  el.againButton.hidden = guest;
  el.changeButton.hidden = net.active;
  if (guest) el.finalFacts.textContent += ' O anfitrião pode começar outra partida.';

  fx.stopVoice();
  show('final');
  setView('wheel');
  sync();
  sfx.fanfare();
  wheel.setLights('win');
  [0, 700, 1500].forEach((ms, i) => later(ms, () => fx.confetti({ x: [0.3, 0.75, 0.5][i], y: 0.45, count: 110 })));
  host?.react('festa', { loop: true });
  fx.playFinal(config.finalAudio, { onEnd: () => host?.rest() });
  if (prefs.volume <= 0) later(12000, () => host?.rest());
  later(9000, () => wheel.setLights('idle'));

  if (game.historyFinalized) return;
  game.historyFinalized = true;
  const record = {
    id: game.session.id, startedAt: game.session.startedAt, completedAt: nowIso(), durationMs, mode: game.session.mode,
    players: game.players.map((p) => ({ name: p.name, score: p.score })), tie,
    winner: tie ? { name: 'Empate', score: ranking[0].score } : { name: ranking[0].name, score: ranking[0].score },
    selectedThemes: [...(game.session.selectedThemes || [])], setup: copy(game.setup), rules: copy(game.session.rules || rules), rounds: copy(rounds),
  };
  try {
    await dataStore.addHistory(record);
    if (!net.active) await dataStore.setKv('activeSession', null);
  } catch (error) {
    console.warn('[histórico]', error);
    if (mine === matchToken) toast('A partida terminou, mas não coube no histórico deste navegador.');
  }
}

// ------------------------------------------------------------------ sala online
function serialize(reason) {
  return {
    version: 2, reason, timestamp: Date.now(), round: game.round, setup: copy(game.setup), session: copy(game.session), roundState: copy(game.roundState), comboByPlayer: { ...game.comboByPlayer },
    players: game.players.map((p) => ({ id: p.id || '', name: p.name, score: p.score, roundScore: p.roundScore || 0, character: p.character || 0 })),
    currentPlayerIndex: game.currentPlayerIndex, puzzle: copy(game.puzzle), guessed: [...game.guessed], phase: game.phase, currentWheelSegment: copy(game.currentWheelSegment),
    finale: game.finale, wheelAngle: wheel.angle, wheelResultText: game.currentWheelSegment?.label || '', phaseText: instruction(),
  };
}

function applySnapshot(s) {
  if (!s || !Array.isArray(s.players) || !s.players.length || (s.puzzle && typeof s.puzzle !== 'object')) return false;
  const before = { key: `${game.session?.id}|${game.round}|${game.puzzle?.id}`, guessed: game.guessed, index: game.currentPlayerIndex, scores: new Map(game.players.map((p) => [p.id, p.score])), phase: game.phase, finale: game.finale };
  const isNew = game.session?.id !== s.session?.id;
  if (isNew) { matchToken += 1; game.historyFinalized = false; }
  el.countdown.hidden = true;
  Object.assign(game, {
    round: Number(s.round) || 1, setup: { ...blankSetup, ...s.setup }, session: copy(s.session) || game.session, roundState: copy(s.roundState), comboByPlayer: { ...s.comboByPlayer },
    players: s.players.map((p, i) => ({ id: p.id || '', name: decodeName(p.name, `Jogador ${i + 1}`), score: Number(p.score) || 0, roundScore: Number(p.roundScore) || 0, character: Number(p.character) || 0 })),
    currentPlayerIndex: clamp(Number(s.currentPlayerIndex) || 0, 0, s.players.length - 1), puzzle: copy(s.puzzle) || game.puzzle, guessed: new Set(Array.isArray(s.guessed) ? s.guessed : []),
    phase: s.phase || 'spin', currentWheelSegment: copy(s.currentWheelSegment), spinning: false, roundStarting: false,
  });
  rules = mergeRules(game.session?.rules);
  wheel.stop(Number(s.wheelAngle) || 0);
  if (s.finale) { if (!before.finale) game.phase = 'solved'; return true; }
  game.finale = false;
  fx.stopFinal();
  if (screen !== 'play') show('play');
  if (`${game.session?.id}|${game.round}|${game.puzzle?.id}` !== before.key) { setView('wheel'); wheel.clearWin(); renderRound(); return true; }

  const actor = game.players[before.index];
  const change = (before.scores.get(actor?.id) ?? actor?.score) - (actor?.score || 0);
  const letter = [...game.guessed].find((l) => !before.guessed.has(l));
  const data = { player: actor, letter, matches: letter ? [...plain(game.puzzle.phrase)].filter((c) => c === letter).length : 0, earned: Math.max(0, -change), lost: Math.max(0, change), charged: Math.max(0, change), bonus: game.roundState?.solveBonus || 0, remote: true };
  if (['wheel-value', 'letter-hit', 'letter-miss', 'pass-turn', 'bankrupt', 'solve-miss', 'hint', 'round-win'].includes(s.reason)) effect(s.reason, data);
  else renderBoard();
  if (s.reason === 'hint' && actor && actor.id !== net.playerId) toast(`${actor.name} revelou uma dica para todos.`);
  if (game.phase === 'spin') { wheel.clearWin(); later(700, () => { if (game.phase === 'spin') setView('wheel'); }); }
  return true;
}
function afterApply(s) {
  if (s.finale && !game.finale) finish({ remote: true });
  else if (game.phase === 'solved') continueOnline();
}

let continueTimer = 0;
function continueOnline() {
  clearTimeout(continueTimer);
  const key = `${game.session?.id}|${game.round}`;
  continueTimer = setTimeout(() => {
    if (!canPlay() || game.phase !== 'solved' || key !== `${game.session?.id}|${game.round}`) return;
    if (game.round >= totalRounds()) finish(); else startRound({ increment: true });
  }, 4200);
}

function onLobby(lobby) {
  if (screen !== 'lobby') {
    game.phase = 'wardrobe';
    show('lobby');
    el.lobbyForm.hidden = net.hostId !== net.playerId;
    if (!el.lobbyForm.hidden) dataStore.ready.then(async () => mountSetup(el.lobbyForm, { withPlayers: false, setup: { ...blankSetup, ...(await dataStore.getKv('lastSetup', {})) } }));
  }
  game.players = lobby.players.map((p, i) => ({ id: p.id, name: decodeName(p.name, `Jogador ${i + 1}`), score: 0, roundScore: 0, character: p.id === net.playerId ? hostIndex() : 0, ready: Boolean(p.ready) }));
  net.ready = Boolean(game.players.find((p) => p.id === net.playerId)?.ready);
  el.lobbyCode.textContent = lobby.code;
  el.lobbyPlayers.innerHTML = game.players.map((p) => `<li class="${p.ready ? 'is-ready' : ''}"><span>${esc(p.name)}${p.id === net.playerId ? ' (você)' : ''}</span><b>${p.ready ? 'Pronto' : 'Preparando'}</b></li>`).join('');
  el.readyButton.textContent = net.ready ? 'Ainda não estou pronto' : 'Estou pronto';
  el.readyButton.className = `button ${net.ready ? 'button-glass' : 'button-gold'}`;
  if (!net.offline) el.lobbyStatus.textContent = net.ready ? 'Esperando os outros ficarem prontos.' : net.hostId === net.playerId ? '' : 'O anfitrião escolhe as rodadas e os temas.';
}
function onCountdown(seconds) {
  el.countdown.hidden = !seconds;
  const text = String(seconds);
  if (seconds && el.countdownNumber.textContent !== text) { el.countdownNumber.textContent = text; sfx.tick(1); }
}
function onConnection(ok) {
  if (ok) toast('Conexão com a sala recuperada.');
  else toast('A sala parou de responder. Tentando de novo…', 60000);
}
async function startOnlineMatch(lobby) {
  const setup = el.lobbyForm.readSetup?.() || { ...blankSetup, ...(await dataStore.getKv('lastSetup', {})) };
  el.countdown.hidden = true;
  net.started = true;
  await startMatch(setup, lobby.players.map((p, i) => ({ id: p.id, name: decodeName(p.name, `Jogador ${i + 1}`), character: 0 })));
}
// Da sala só tocam as falas da lista: quem estiver com a versão antiga aberta não consegue mandar outras.
const allowedVoices = new Set(Object.values(config.voices || {}).flatMap((v) => v.files.map((file) => `./assets/audio/${file}`)));
async function onEvent(event, late) {
  if (event.type === 'audio') { const src = String(event.payload?.src || ''); if (allowedVoices.has(src)) voiceNow(src); return; }
  if (event.type !== 'wheel-spin') return;
  const mine = event.playerId === net.playerId;
  const index = clamp(Number(event.payload?.selectedIndex) || 0, 0, segments.length - 1);
  const key = `${game.session?.id}|${game.round}`;
  game.spinning = true;
  setView('wheel');
  wheel.clearWin();
  host?.react('suspense', { seconds: 4 });
  sync();
  await wheel.spin({ startAngle: Number(event.payload.startAngle), targetAngle: Number(event.payload.targetAngle), duration: Number(event.payload.duration), elapsedMs: late });
  if (mine && key === `${game.session?.id}|${game.round}`) landed(segments[index]);
}

async function connect(kind) {
  el.createLobbyButton.disabled = el.joinLobbyButton.disabled = true;
  el.onlineStatus.textContent = kind === 'create' ? 'Criando a sala…' : 'Entrando na sala…';
  const name = el.onlineName.value.trim() || 'Jogador';
  try {
    await online.connect(kind, { name, code: el.lobbyCodeInput.value, server: el.onlineServer.value });
    el.onlineStatus.textContent = '';
    dataStore.setKv('onlineName', name).catch(() => {});
  } catch (error) { el.onlineStatus.textContent = error.message; } finally { el.createLobbyButton.disabled = el.joinLobbyButton.disabled = false; }
}
async function openOnline() {
  el.onlineServer.value = net.server;
  if (online.invited) el.lobbyCodeInput.value = online.invited;
  if (!el.onlineName.value) el.onlineName.value = await dataStore.getKv('onlineName', '');
  el.onlineStatus.textContent = online.invited ? 'Convite recebido. Escreva seu nome e entre.' : '';
  show('online');
  el.onlineName.focus();
}

// ------------------------------------------------------------------ ligações
el.playButton.addEventListener('click', openSetup);
el.onlineButton.addEventListener('click', openOnline);
el.onlineForm.addEventListener('submit', (e) => { e.preventDefault(); connect('join'); });
el.createLobbyButton.addEventListener('click', () => connect('create'));
el.lobbyCodeInput.addEventListener('input', () => { el.lobbyCodeInput.value = normalizeCode(el.lobbyCodeInput.value); });
el.readyButton.addEventListener('click', async () => {
  if (!net.ready && net.hostId === net.playerId) { const setup = el.lobbyForm.readSetup?.(); if (!setup) return; dataStore.setKv('lastSetup', setup).catch(() => {}); }
  el.readyButton.disabled = true;
  try { await online.updatePlayer(!net.ready); } catch (error) { el.lobbyStatus.textContent = error.message; } finally { el.readyButton.disabled = false; }
});
el.copyInviteButton.addEventListener('click', async () => {
  const link = online.invite();
  try { await navigator.clipboard.writeText(link); el.copyInviteButton.textContent = 'Convite copiado'; } catch { el.lobbyStatus.textContent = link; el.copyInviteButton.textContent = 'Copie o endereço abaixo'; }
  setTimeout(() => { el.copyInviteButton.textContent = 'Copiar convite'; }, 2200);
});
$$('[data-go]').forEach((b) => b.addEventListener('click', () => goHome()));
el.brandButton.addEventListener('click', () => { if (screen === 'play' || screen === 'lobby') leave(); else goHome(); });
async function leave() {
  if (el.optionsDialog.open) el.optionsDialog.close();
  const text = net.active ? 'Você sai da sala e os outros continuam sem você.' : 'Ela fica guardada neste navegador, para continuar depois.';
  if (await confirmAsk('Sair da partida?', text, 'Sair', net.active)) goHome();
}
el.leaveButton.addEventListener('click', leave);
el.skipButton.addEventListener('click', skipRound);

el.spinButton.addEventListener('click', () => spin(1));
el.nextButton.addEventListener('click', next);
el.hintButton.addEventListener('click', hint);
el.solveButton.addEventListener('click', openSolve);
el.cancelSolveButton.addEventListener('click', () => { closeSolve(); el.solveButton.focus(); });
el.solvePanel.addEventListener('submit', answer);
el.hostButton.addEventListener('click', () => speak('toque'));
el.againButton.addEventListener('click', () => startMatch(game.setup));
el.changeButton.addEventListener('click', () => { matchToken += 1; fx.stopFinal(); fx.clearConfetti(); host?.rest(); game.phase = 'idle'; openSetup(); });
el.finalHomeButton.addEventListener('click', goHome);

wireDialog(el.optionsDialog);
el.menuButton.addEventListener('click', () => el.optionsDialog.showModal());
$$('[data-library]').forEach((b) => b.addEventListener('click', () => { if (el.optionsDialog.open) el.optionsDialog.close(); library.open(b.dataset.library); }));
el.volumeControl.addEventListener('input', () => fx.setVolume(el.volumeControl.value));
el.volumeControl.addEventListener('change', () => sfx.bell(1));
el.voiceControl.addEventListener('change', () => fx.setVoice(el.voiceControl.checked));
el.effectsControl.addEventListener('change', () => fx.setEffects(el.effectsControl.checked ? 'full' : 'soft'));
el.motionButton.addEventListener('click', () => fx.setEffects('full'));
el.muteButton.addEventListener('click', fx.toggleMute);
el.hostControl.addEventListener('change', () => { try { localStorage.setItem(HOST_KEY, el.hostControl.value); } catch {} bootHost(); });
el.fullscreenButton.hidden = !document.fullscreenEnabled;
el.fullscreenButton.addEventListener('click', async () => { el.optionsDialog.close(); try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); } catch {} });
document.addEventListener('fullscreenchange', () => { el.fullscreenButton.firstElementChild.textContent = document.fullscreenElement ? 'Sair da tela cheia' : 'Tela cheia'; });

let lastEffects = '';
fx.onPrefs((p) => {
  el.volumeControl.value = p.volume;
  el.voiceControl.checked = p.voice;
  el.effectsControl.checked = p.effects === 'full';
  el.motionNote.hidden = p.effectsChosen || !fx.systemAsksLessMotion;
  el.muteButton.setAttribute('aria-pressed', String(p.volume <= 0));
  el.muteButton.setAttribute('aria-label', p.volume <= 0 ? 'Ligar o som' : 'Desligar o som');
  $('use', el.muteButton).setAttribute('href', p.volume <= 0 ? '#i-mudo' : '#i-som');
  if (lastEffects && lastEffects !== p.effects) wheel.refresh();
  lastEffects = p.effects;
});

let typed = '';
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || $('dialog[open]') || screen !== 'play') return;
  const writing = e.target.matches?.('input, textarea, select');
  const isLetter = /^[a-z]$/i.test(e.key);
  if (isLetter) {
    typed = (typed + e.key.toLowerCase()).slice(-12);
    if (typed.endsWith('souosilvio') && ['spin', 'letter'].includes(game.phase) && !game.spinning) {
      typed = '';
      const mine = net.active ? game.players.findIndex((p) => p.id === net.playerId) : -1;
      if (mine >= 0) game.currentPlayerIndex = mine;
      win();
      return;
    }
  }
  if (e.key === 'Escape' && !el.solvePanel.hidden) { closeSolve(); el.solveButton.focus(); return; }
  if (writing) return;
  if (isLetter && game.phase === 'letter') guess(e.key.toUpperCase());
  else if (e.key === ' ' && game.phase === 'spin' && !e.target.closest?.('button, a')) { e.preventDefault(); spin(1); }
});

// ------------------------------------------------------------------ início
document.body.dataset.view = 'wheel';
show('home');
sync();
dataStore.ready.then(async () => {
  if (dataStore.fallback) toast('Este navegador não deixou abrir o banco de perguntas; usando uma cópia temporária.');
  if (online.invited || new URLSearchParams(location.search).get('server')) await openOnline();
  await offerResume();
}).catch((error) => { console.error('[dados]', error); toast('Não foi possível carregar as perguntas salvas.'); });
(window.requestIdleCallback || ((fn) => setTimeout(fn, 200)))(() => bootHost(), { timeout: 1200 });
if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) window.__roda = { game, wheel, net, prefs, get host() { return host; }, chooseSegment };
