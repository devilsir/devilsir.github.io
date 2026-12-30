import * as THREE from '../vendor/three.module.js';
globalThis.THREE = THREE;

import { GameStore } from './store.js';
import { AudioSystem } from './audio.js';
import { CompanionScene } from './scene.js';
import { MinigameManager } from './games.js';
import { PETS, FOODS, ROOMS } from './config.js';
import { clamp, choose, downloadBlob, formatTimeAway, wait } from './utils.js';
import { getLanguage, initI18n, setLanguage, translate } from './i18n.js';
import { LivingSystems } from './living-systems.js';
import { LivingUI } from './living-ui.js';
import { WardrobeController } from './wardrobe.js';
import { BuildModeController } from './build-mode.js';
import { DevTools } from './dev-tools.js';
import { formatOfflineEvent } from './simulation/offline-simulation.js';
import { eventLabel, responseLabel } from './simulation/events.js';
import { PhotoAlbum } from './photos.js';
import { icon, fillIcons } from './ui/icons.js';
import { createPages, esc, itemName, make, tr } from './ui/pages.js';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname);

const store = new GameStore();
const audio = new AudioSystem(() => store.settings);
audio.bindGestureUnlock(document);
const scene = new CompanionScene($('#companion-canvas'), () => store.settings, (name, options) => playSound(name, options));
const living = new LivingSystems({ store, scene, playSound, showDialogue, toast, onWorldChange: updateAmbient });
const album = new PhotoAlbum(store.repository);
const livingUI = new LivingUI({
  systems: living, store, scene, toast, showDialogue, playSound,
  refreshMain: () => updateHud(true), navigate: openLivingPage, openTool: (id) => go(id), leaveSheet: () => closeSheet({ focus: false }), transition: withVeil
});
// Passeios trocam de cenário por trás da íris, como os cômodos.
const buildTravel = scene.buildTravelEnvironment.bind(scene);
scene.buildTravelEnvironment = (...args) => withVeil(async () => { await buildTravel(...args); scene.placePetSafely(); updateAmbient(); });
const wardrobe = new WardrobeController({ scene, store, living, toast, closeDrawer: closeSheet, languageProvider: getLanguage, onChange: () => { updateHud(true); applyInset(); } });
const builder = new BuildModeController({ scene, store, living, toast, closeDrawer: closeSheet, refreshMain: () => { updateHud(true); applyInset(); }, languageProvider: getLanguage });
new DevTools({ store, scene, living, toast, refreshMain: () => updateHud(true) });

const screens = { loading: $('#loading-screen'), title: $('#title-screen'), selection: $('#selection-screen'), game: $('#game-interface') };
const stage = $('#stage');
const dialogue = $('#dialogue-bubble');
const wishButton = $('#wish');
const follow = $('#follow');
const sheet = $('#sheet');
const sheetBody = $('#sheet-body');
const sheetTabs = $('#sheet-tabs');
const sponge = $('#clean-sponge');
const veil = $('#veil');

const petOrder = Object.keys(PETS);
let pendingSlot = 0;
let selectionIndex = 0;
let selectionLook = 'classic';
let selectionRequest = 0;
let paused = false;
let sheetState = null;
let sheetTrigger = null;
let tickTimer = null;
let saveTimer = null;
let dialogueTimer = null;
let captionTimer = null;
let hintTimer = null;
let lastHud = 0;
let currentGameId = null;
let confirmCallback = null;
let sleepChanging = false;
let busyWithCare = false;
let movementTracked = false;
let lastVoiceAt = 0;
let lastScrubAt = 0;
let lastSponge = null;
let wish = null;
let nextWishAt = 0;
let printed = null;

const onScreen = (name) => document.body.dataset.screen === name;

// ---------------------------------------------------------------- textos fixos
function applyStaticText() {
  $$('[data-t]').forEach((element) => {
    const [pt, en] = element.dataset.t.split('|');
    element.textContent = tr(pt, en ?? pt);
  });
  $$('[data-t-label]').forEach((element) => {
    const [pt, en] = element.dataset.tLabel.split('|');
    const text = tr(pt, en ?? pt);
    element.setAttribute('aria-label', text);
    if (element.tagName === 'BUTTON') element.title = text;
  });
}

// ---------------------------------------------------------------- barra de cuidados
const CARE = [
  { action: 'feed', need: 'hunger', icon: 'bowl', label: () => tr('Comida', 'Food') },
  { action: 'play', need: 'happiness', icon: 'ball', label: () => tr('Brincar', 'Play') },
  { action: 'pet', need: 'social', icon: 'hand', label: () => tr('Carinho', 'Pet') },
  { action: 'clean', need: 'hygiene', icon: 'tub', label: () => tr('Banho', 'Bath') },
  { action: 'sleep', need: 'energy', icon: 'moon', label: () => tr('Dormir', 'Sleep') },
  { action: 'health', need: 'health', icon: 'care', label: () => tr('Saúde', 'Health') }
];

function buildDock() {
  const dock = $('#dock');
  dock.setAttribute('aria-label', tr('Cuidados', 'Care'));
  dock.innerHTML = '';
  CARE.forEach((care) => {
    const button = make('button', 'care', `<span class="care-disc"><svg viewBox="0 0 64 64" aria-hidden="true"><circle class="care-track" cx="32" cy="32" r="29"/><circle class="care-ring" cx="32" cy="32" r="29" pathLength="100"/></svg>${icon(care.icon)}</span><span class="care-name">${care.label()}</span>`);
    button.dataset.action = care.action;
    button.dataset.need = care.need;
    button.addEventListener('click', () => { unlockAudio(); handleCare(care.action, button); });
    dock.append(button);
  });
}

// O navegador pode deixar a liberação do áudio pendente; ela nunca segura um toque.
function unlockAudio() { audio.unlock({ fromGesture: true }).catch(() => {}); }

function handleCare(action, trigger = null) {
  if (!store.active || paused || builder.isOpen || wardrobe.isOpen || busyWithCare || scene.cleanMode) return;
  playSound('click', { caption: false });
  if (action === 'feed') openSheet('feed', null, trigger);
  if (action === 'play') openSheet('play', null, trigger);
  if (action === 'health') openSheet('health', null, trigger);
  if (action === 'pet') strokePet();
  if (action === 'clean') startCleaning();
  if (action === 'sleep') toggleSleep();
}

// ---------------------------------------------------------------- painel único
const LIVING_PAGES = {
  overview: ['life', 'profile'], training: ['life', 'training'], skills: ['life', 'skills'], social: ['life', 'friends'],
  kitchen: ['feed', 'cook'], activities: ['play', 'room'], grooming: ['health', 'groom'], health: ['health', 'clinic'],
  walks: ['places', 'walks'], memories: ['album', 'moments'], quest: ['stories', 'quest'], events: ['stories', 'events'], dreams: ['stories', 'dreams']
};
const page = (id) => (root) => livingUI.render(root, id);

const SHEETS = {
  menu: { title: () => 'Menu', tabs: [['list', null, (root) => pages.menu(root)]] },
  feed: { title: () => tr('Comida', 'Food'), tabs: [['serve', () => tr('Servir', 'Serve'), (root) => pages.serve(root)], ['cook', () => tr('Cozinhar', 'Cook'), page('kitchen')]] },
  play: { title: () => tr('Brincar', 'Play'), tabs: [['games', () => tr('Jogos', 'Games'), (root) => pages.games(root)], ['room', () => tr('Aqui mesmo', 'Right here'), page('activities')]] },
  health: { title: () => tr('Saúde', 'Health'), tabs: [['now', () => tr('Como está', 'Right now'), (root) => pages.health(root)], ['groom', () => tr('Cuidados', 'Grooming'), page('grooming')], ['clinic', () => tr('Clínica', 'Clinic'), page('health')]] },
  places: { title: () => tr('Casa e passeios', 'Home and walks'), tabs: [['rooms', () => tr('Cômodos', 'Rooms'), (root) => pages.rooms(root)], ['walks', () => tr('Passeios', 'Walks'), page('walks')]] },
  life: { title: () => store.active?.petName || '', tabs: [['profile', () => tr('Perfil', 'Profile'), page('overview')], ['training', () => tr('Treino', 'Training'), page('training')], ['skills', () => tr('Talentos', 'Skills'), page('skills')], ['friends', () => tr('Amigos', 'Friends'), page('social')]] },
  album: { title: () => tr('Álbum', 'Album'), tabs: [['photos', () => tr('Fotos', 'Photos'), (root) => pages.photos(root)], ['moments', () => tr('Momentos', 'Moments'), page('memories')], ['collection', () => tr('Coleção', 'Collection'), (root) => pages.collection(root)]] },
  stories: { title: () => tr('Histórias', 'Stories'), tabs: [['quest', () => tr('Missão', 'Quest'), page('quest')], ['events', () => tr('Eventos', 'Events'), page('events')], ['dreams', () => tr('Sonhos', 'Dreams'), page('dreams')]] },
  goals: { title: () => tr('Metas do dia', 'Daily goals'), tabs: [['list', null, (root) => pages.goals(root, livingUI)]] },
  shop: { title: () => tr('Loja', 'Shop'), tabs: [['pantry', null, (root) => pages.shop(root)]] },
  pets: { title: () => tr('Meus pets', 'My pets'), tabs: [['list', null, (root) => pages.slots(root)]] },
  settings: { title: () => tr('Ajustes', 'Settings'), tabs: [['look', () => tr('Visual', 'Look'), (root) => pages.settings.look(root)], ['sound', () => tr('Som', 'Sound'), (root) => pages.settings.sound(root)], ['game', () => tr('Jogo', 'Game'), (root) => pages.settings.game(root)], ['data', () => tr('Dados', 'Data'), (root) => pages.settings.data(root)]] }
};

function openSheet(id, tab = null, trigger = null) {
  const definition = SHEETS[id];
  if (!definition || !store.active) return;
  if (!sheet.hidden && sheetState?.id === id && !tab) { closeSheet(); return; }
  if (sheet.hidden) sheetTrigger = trigger || document.activeElement;
  const same = !sheet.hidden && sheetState?.id === id;
  const viaMenu = same ? sheetState.viaMenu : !trigger && !sheet.hidden && (sheetState?.id === 'menu' || Boolean(sheetState?.viaMenu)) && id !== 'menu';
  sheetState = { id, viaMenu, tab: definition.tabs.some(([key]) => key === tab) ? tab : definition.tabs[0][0] };
  sheet.hidden = false;
  document.body.classList.add('sheet-open');
  renderSheet({ top: true });
  applyInset();
  if (!same) sheet.focus({ preventScroll: true });
}

function renderSheet({ top = false } = {}) {
  if (!sheetState || sheet.hidden) return;
  const definition = SHEETS[sheetState.id];
  const scroll = top ? 0 : sheetBody.scrollTop;
  $('#sheet-title').textContent = definition.title();
  $('#sheet-back').hidden = !sheetState.viaMenu;
  sheetTabs.hidden = definition.tabs.length < 2;
  sheetTabs.innerHTML = '';
  if (definition.tabs.length > 1) {
    definition.tabs.forEach(([key, label]) => {
      const selected = key === sheetState.tab;
      const button = make('button', selected ? 'is-active' : '', esc(label()));
      button.setAttribute('role', 'tab');
      button.setAttribute('aria-selected', String(selected));
      button.addEventListener('click', () => { if (!selected) openSheet(sheetState.id, key); });
      sheetTabs.append(button);
    });
  }
  sheetBody.innerHTML = '';
  delete sheetBody.dataset.lifeFeature;
  definition.tabs.find(([key]) => key === sheetState.tab)[2](sheetBody);
  sheetBody.scrollTop = scroll;
}

function closeSheet({ focus = true } = {}) {
  if (sheet.hidden) return;
  sheet.hidden = true;
  sheetState = null;
  document.body.classList.remove('sheet-open');
  applyInset();
  if (focus && sheetTrigger?.isConnected) sheetTrigger.focus({ preventScroll: true });
}

function openLivingPage(id) { openSheet(...(LIVING_PAGES[id] || LIVING_PAGES.overview)); }

async function go(id) {
  if (id !== 'wardrobe' && id !== 'decorate') { openSheet(id); return; }
  if (store.active?.isSleeping) { toast(tr('Acorde seu pet primeiro.', 'Wake your pet first.')); return; }
  if (scene.travelLocation) { toast(tr('Volte para casa primeiro.', 'Go back home first.')); return; }
  closeSheet({ focus: false });
  setWish(null);
  if (id === 'wardrobe') await withVeil(() => wardrobe.open());
  else await builder.open();
  applyInset();
}

// O pet fica no meio do espaço livre, não atrás do painel.
function applyInset() {
  const wide = window.innerWidth > 820;
  const panel = onScreen('game') && [sheet, $('#wardrobe-panel'), $('#build-panel')].find((element) => !element.hidden);
  const tall = window.innerHeight > window.innerWidth * 1.35;
  if (onScreen('title')) scene.setInset(wide ? -0.22 : 0, wide ? 0.02 : 0.15, tall ? 0.86 : 1);
  else if (onScreen('selection')) scene.setInset(0, wide ? 0.2 : 0.19);
  else if (document.body.classList.contains('is-photo')) {
    const finder = viewfinder();
    scene.setInset(0, 0.5 - (finder.y + finder.height / 2), finder.height / 0.76);
  } else if (panel) scene.setInset(wide ? panel.offsetWidth / window.innerWidth / 2 : 0, wide ? 0 : 0.27, wide ? 1 : 0.56);
  else scene.setInset(0, 0.03, tall ? 0.86 : 1);
}

// ---------------------------------------------------------------- páginas
const pages = createPages({
  store, living, album,
  actions: {
    go,
    pause: togglePause,
    title: () => withVeil(leaveGame),
    feed: (id) => feedPet(id),
    game: openGame,
    sleep: () => { closeSheet({ focus: false }); toggleSleep(true); },
    clean: () => { closeSheet({ focus: false }); startCleaning(); },
    pet: () => { closeSheet({ focus: false }); strokePet(); },
    medicine: useMedicine,
    room: selectRoom,
    travelling: () => Boolean(scene.travelLocation),
    buy: buySupply,
    photo: openPhotoMode,
    photosChanged: () => { syncWallPhotos(); renderSheet(); },
    confirm: confirmAction,
    adopt: (index) => { closeDialog($('#slots-modal')); withVeil(() => beginSelection(index)); },
    load: (index) => { closeDialog($('#slots-modal')); loadSlot(index); },
    remove: removeSlot,
    setting: updateSetting,
    dayTime: (value) => {
      store.updateSettings(value === 'auto' ? { realTimeLighting: true } : { realTimeLighting: false, fixedVisualTime: value });
      scene.setWorldState({});
      updateAmbient();
    },
    coat: changeCoat,
    resetRoutine: () => confirmAction(tr('Esquecer a rotina?', 'Forget the routine?'), tr('Hábitos e memórias ficam. Só os horários recomeçam.', 'Habits and memories stay. Only the timings start over.'), tr('Esquecer', 'Forget'), () => {
      living.resetLearnedRoutines();
      toast(tr('Rotina zerada.', 'Routine cleared.'));
    }),
    exportSave: () => {
      downloadBlob(new Blob([store.exportData()], { type: 'application/json' }), `pocket-companions-${new Date().toISOString().slice(0, 10)}.json`);
      toast(tr('Cópia baixada.', 'Copy downloaded.'));
    },
    importSave
  }
});

const games = new MinigameManager({
  root: $('#game-area'), scene, store, audio,
  onCaption: caption,
  onComplete: ({ success, currency, xp, game, rating, detail, score }) => {
    const bonus = success ? Math.round(currency * living.skillEffect('minigame')) : 0;
    if (bonus > 0) store.gainProgress(0, bonus);
    const { isNewRecord } = store.recordMinigame(game.id, { success, rating, score });
    const result = $('#game-result');
    result.hidden = false;
    result.innerHTML = `
      <div class="result-stars" aria-label="${success ? rating : 0}/3">${[1, 2, 3].map((n) => `<i class="${success && n <= rating ? 'is-on' : ''}" style="--n:${n}">${icon('star')}</i>`).join('')}</div>
      <h3>${success ? tr('Conseguiram!', 'You did it!') : tr('Quase lá', 'So close')}</h3>
      <p>${detail ? esc(translate(detail)) : ''}${isNewRecord ? ` · <b>${tr('recorde novo', 'new record')}</b>` : ''}</p>
      <p class="result-prize">${icon('coin')} +${currency + bonus} <span>+${xp} XP</span></p>`;
    const row = make('div', 'button-row');
    const again = make('button', 'button button-primary', tr('Jogar de novo', 'Play again'));
    again.addEventListener('click', () => { result.hidden = true; games.start(currentGameId); });
    const leave = make('button', 'button', tr('Voltar', 'Back'));
    leave.addEventListener('click', () => closeDialog($('#game-modal')));
    row.append(again, leave);
    result.append(row);
    again.focus({ preventScroll: true });
    living.record('play', { gameId: game.id, success, rating }, { timeline: true });
    grantWish('play');
    updateHud(true);
    playPetVoice(success ? 'happy' : 'calm', { probability: success ? 0.78 : 0.42, volume: 0.62 });
  }
});

// ---------------------------------------------------------------- abertura
async function init() {
  initI18n({ language: store.settings.language || 'pt-BR' });
  buildDock();
  fillIcons();
  applyStaticText();
  bindControls();
  applySettings();
  veil.classList.remove('is-closed');
  try {
    setLoading(6, tr('Abrindo as janelas', 'Opening the windows'));
    await store.ready;
    if (getLanguage() !== store.settings.language) changeLanguage(store.settings.language);
    await scene.init();
    scene.onFrame = followPet;
    setLoading(30, tr('Chamando o pet', 'Calling your pet'));
    const last = lastPlayedSlot();
    // Só o pet que vai aparecer. Antes o jogo baixava os onze (107 MB) nesta tela.
    await Promise.all([
      scene.setPet(last?.companionId || 'apollo', { selection: false, appearance: last?.appearance || 'classic', onProgress: (value) => setLoading(30 + value * 62) }),
      document.fonts?.ready
    ]);
    if (last) { await album.open(last.id); syncWallPhotos(); }
    setLoading(94, tr('Acendendo as luzes', 'Turning on the lights'));
    await scene.warmUp();
    setLoading(100, '');
    await withVeil(showTitle);
  } catch (error) {
    console.error('[Pocket Companions] Startup failed:', error);
    $('#loading-error-message').textContent = error?.message || '';
    $('#loading-error').hidden = false;
    $('#loading-message').textContent = '';
  }
  registerServiceWorker();
}

function setLoading(value, message) {
  $('#loading-ring').style.strokeDashoffset = String(100 - clamp(value));
  if (message !== undefined) $('#loading-message').textContent = message;
}

function lastPlayedSlot() {
  return store.data.slots.filter(Boolean).sort((a, b) => b.lastActive - a.lastActive)[0] || null;
}

function showOnly(name) {
  document.body.dataset.screen = name;
  Object.entries(screens).forEach(([key, element]) => { element.hidden = key !== name; });
  if (name !== 'game') closeSheet({ focus: false });
  applyInset();
}

// Transição em íris: fecha, troca a cena por trás e abre.
async function withVeil(work) {
  if (veil.classList.contains('is-closed')) { await work(); return; }
  veil.classList.add('is-closed');
  await wait(store.settings.reducedMotion ? 60 : 440);
  try { await work(); } finally {
    await scene.renderStableFrame();
    veil.classList.remove('is-closed');
  }
}

function showTitle() {
  const last = lastPlayedSlot();
  showOnly('title');
  scene.setMode('title');
  scene.setAutonomous(false);
  if (scene.roomId !== 'living' || scene.travelLocation) scene.buildEnvironment('living');
  scene.placePetSafely(new THREE.Vector3(0.2, 0, 1.1));
  const resume = $('#continue-button');
  const start = $('#start-button');
  resume.hidden = !last;
  if (last) resume.textContent = tr(`Voltar para ${last.petName}`, `Back to ${last.petName}`);
  start.textContent = last ? tr('Adotar outro pet', 'Adopt another pet') : tr('Adotar um pet', 'Adopt a pet');
  start.classList.toggle('button-primary', !last);
  $('#title-pets').hidden = !last;
  $('#language-toggle').textContent = getLanguage() === 'en' ? 'Em português' : 'In English';
  setTheme(PETS[last?.companionId || 'apollo']);
  audio.stopAmbient();
  audio.stopMusic();
}

// Encerra a visita atual sem decidir qual tela vem depois.
function endSession() {
  if (paused) togglePause();
  clearInterval(tickTimer);
  clearInterval(saveTimer);
  if (store.active) {
    if (scene.travelLocation) living.returnHome();
    if (store.active.isSleeping) scene.enterSleepMode(false);
    store.persist();
  }
  if (scene.cleanMode) endCleaning();
  setSleepUi(false);
  scene.setAutonomous(false);
  scene.clearWorldActivity();
  scene.setEmergentEvent(null);
  scene.setEventTheme(null);
  hideMoment();
  setWish(null);
  dialogue.hidden = true;
  $('#interaction-hint').hidden = true;
  closeSheet({ focus: false });
  store.leaveSlot();
}

async function leaveGame() {
  endSession();
  const last = lastPlayedSlot();
  const wanted = last?.companionId || 'apollo';
  if (scene.currentPetId !== wanted) await scene.setPet(wanted, { selection: false, appearance: last?.appearance || 'classic' });
  showTitle();
}

function startNew() {
  if (!onScreen('title')) return;
  const free = store.data.slots.findIndex((entry) => !entry);
  if (free >= 0) { withVeil(() => beginSelection(free)); return; }
  openSlots();
  toast(tr('Os três lugares estão ocupados. Apague um para adotar outro.', 'All three spots are taken. Delete one to adopt another.'));
}

function openSlots() {
  const list = $('#slots-list');
  list.innerHTML = '';
  pages.slots(list);
  openDialog($('#slots-modal'));
}

function removeSlot(index) {
  const entry = store.data.slots[index];
  if (!entry) return;
  const current = store.active === entry && onScreen('game');
  if (current) endSession();
  album.forget(entry.id);
  store.deleteSlot(index);
  toast(tr(`${entry.petName} foi apagado.`, `${entry.petName} was deleted.`));
  if (current) { withVeil(leaveGame); return; }
  if ($('#slots-modal').open) openSlots();
  if (onScreen('title')) leaveGame();
  else renderSheet();
}

// ---------------------------------------------------------------- escolha do pet
async function beginSelection(index) {
  if (onScreen('game')) endSession();
  pendingSlot = index;
  const taken = new Set(store.data.slots.filter(Boolean).map((entry) => entry.companionId));
  selectionIndex = Math.max(0, petOrder.findIndex((id) => !taken.has(id)));
  selectionLook = 'classic';
  showOnly('selection');
  scene.setMode('selection');
  scene.setAutonomous(false);
  scene.clearAccessory?.();
  await updateSelection();
}

async function updateSelection() {
  const id = petOrder[selectionIndex];
  const pet = PETS[id];
  setTheme(pet);
  scene.setStudioAccent(pet.accent);
  $('#selection-name').textContent = pet.name;
  $('#selection-trait').textContent = `${pet.species === 'cat' ? tr('Gato', 'Cat') : tr('Cão', 'Dog')} · ${translate(pet.trait)}`;
  $('#selection-copy').textContent = translate(pet.personality);
  $('#choose-pet').textContent = tr(`Adotar ${pet.name}`, `Adopt ${pet.name}`);
  $$('.selection-names button').forEach((button) => {
    const active = button.dataset.pet === id;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-selected', String(active));
    if (active) button.scrollIntoView({ inline: 'center', block: 'nearest', behavior: store.settings.reducedMotion ? 'auto' : 'smooth' });
  });
  const looks = $('#lilith-looks');
  if (looks.dataset.pet !== id) selectionLook = 'classic';
  looks.dataset.pet = id;
  looks.hidden = !pet.alternateModel;
  const extra = looks.querySelector('[data-look]:last-child');
  extra.dataset.look = id === 'pacoca' ? 'mel' : 'onix';
  extra.textContent = id === 'pacoca' ? 'Mel' : tr('Ônix', 'Onyx');
  $$('[data-look]', looks).forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.look === selectionLook)));

  const request = ++selectionRequest;
  $('#choose-pet').disabled = true;
  screens.selection.classList.add('is-loading');
  try {
    const ready = await scene.setPet(id, { selection: true, appearance: selectionLook });
    if (request !== selectionRequest || !ready) return;
    $('#choose-pet').disabled = false;
    scene.cheer(1800);
    [1, -1].forEach((step) => scene.prefetchPet(petOrder[(selectionIndex + step + petOrder.length) % petOrder.length]));
  } catch (error) {
    if (request === selectionRequest) modelError(error);
  } finally {
    if (request === selectionRequest) screens.selection.classList.remove('is-loading');
  }
}

function selectPet(index) {
  selectionIndex = (index + petOrder.length) % petOrder.length;
  playSound('click', { caption: false });
  updateSelection();
}

function buildSelectionNames() {
  const list = $('.selection-names');
  petOrder.forEach((id, index) => {
    const button = make('button', '', PETS[id].name);
    button.dataset.pet = id;
    button.setAttribute('role', 'tab');
    button.addEventListener('click', () => selectPet(index));
    list.append(button);
  });
}

// ---------------------------------------------------------------- entrar em casa
async function loadSlot(index) {
  const entry = store.data.slots[index];
  if (!entry || veil.classList.contains('is-closed')) return;
  const away = Math.max(0, Date.now() - entry.lastActive);
  await withVeil(async () => {
    if (onScreen('game')) endSession();
    store.selectSlot(index);
    await enterGame(away);
  });
}

async function enterGame(away = 0) {
  const slot = store.active;
  if (!slot) return;
  showOnly('game');
  setTheme(PETS[slot.companionId]);
  await scene.setPet(slot.companionId, { selection: false, appearance: slot.appearance || 'classic' });
  const state = living.ensure();
  await album.open(slot.id);
  scene.wallPhotos = album.photos.slice(0, 3).map((photo) => photo.url);
  scene.setRoomUpgrades(state?.roomUpgrades || {});
  scene.buildEnvironment(slot.activeRoom);
  scene.setLivingWorldState({ roomId: slot.activeRoom, inventory: slot.inventory, petId: slot.companionId });
  const activation = await living.activate();
  if (slot.isSleeping) scene.enterSleepMode(true);
  else scene.placePetSafely();
  scene.setAutonomous(!slot.isSleeping);
  setSleepUi(slot.isSleeping);
  $('#pet-avatar').src = scene.getPetAvatarDataUrl();
  updateAmbient();
  updateHud(true);
  startLoops();
  nextWishAt = Date.now() + 25000;
  if (!slot.tutorialComplete) firstSteps();
  else if (activation?.offlineSummary) showOfflineSummary(activation.offlineSummary);
  else if (away > 60000) showDialogue(tr(`Você voltou! Fazia ${formatTimeAway(away)}.`, `You’re back! It has been ${formatTimeAway(away)}.`), 2);
  else showDialogue(tr(`Oi! Eu sou ${slot.petName}.`, `Hi! I’m ${slot.petName}.`), 1);
  if (!slot.isSleeping) playPetVoice('call', { probability: 0.58, cooldown: 0 });
}

// O tutorial são três dicas na própria cena; cada uma some quando a pessoa faz.
const FIRST_STEPS = [
  { done: 'pet', text: () => tr('Passe a mão no pet para dizer oi', 'Stroke your pet to say hello') },
  { done: 'walk', text: () => tr('Toque no chão para ele andar até lá', 'Tap the floor to make them walk there') },
  { done: 'feed', text: () => tr('O anel de cada botão mostra a necessidade. Comece pela comida', 'Each button’s ring shows a need. Start with food') }
];

function firstSteps() {
  const slot = store.active;
  const step = FIRST_STEPS[slot?.tutorialStep || 0];
  if (!slot || slot.tutorialComplete || !step || !onScreen('game')) return;
  const element = $('#interaction-hint');
  element.textContent = step.text();
  element.hidden = false;
  $('.care[data-action="feed"]').classList.toggle('is-hinted', step.done === 'feed');
}

function stepDone(kind) {
  const slot = store.active;
  if (!slot || slot.tutorialComplete || FIRST_STEPS[slot.tutorialStep || 0]?.done !== kind) return;
  slot.tutorialStep = (slot.tutorialStep || 0) + 1;
  $('#interaction-hint').hidden = true;
  $('.care[data-action="feed"]').classList.remove('is-hinted');
  if (slot.tutorialStep >= FIRST_STEPS.length) {
    slot.tutorialComplete = true;
    toast(tr('Pronto, vocês já se conhecem.', 'There, you know each other now.'));
  } else setTimeout(firstSteps, 1400);
  store.persist();
}

function startLoops() {
  clearInterval(tickTimer);
  clearInterval(saveTimer);
  store.resume();
  tickTimer = setInterval(() => {
    if (paused || !store.active) return;
    const wasSleeping = store.active.isSleeping;
    store.tick();
    living.tick();
    if (wasSleeping && !store.active.isSleeping) {
      scene.enterSleepMode(false);
      scene.setAutonomous(true);
      setSleepUi(false);
      updateAmbient();
      showDialogue(tr('Dormi tão bem!', 'I slept so well!'), 3);
      playPetVoice('happy', { probability: 0.82, volume: 0.68 });
    }
    updateHud();
    updateWish();
  }, 1000);
  saveTimer = setInterval(() => store.persist(), 10000);
}

// ---------------------------------------------------------------- HUD
function updateHud(force = false) {
  const slot = store.active;
  if (!slot || !onScreen('game')) return;
  const now = performance.now();
  if (!force && now - lastHud < 450) return;
  lastHud = now;
  $('#pet-name').textContent = slot.petName;
  $('#level-label').textContent = slot.level;
  $('#xp-ring').style.strokeDashoffset = String(100 - clamp((slot.stats.experience / store.levelThreshold(slot.level)) * 100));
  $('#nameplate').setAttribute('aria-label', tr(`${slot.petName}, nível ${slot.level}. Abrir perfil`, `${slot.petName}, level ${slot.level}. Open profile`));
  $('#currency-value').textContent = slot.currency;
  $('#currency-label').setAttribute('aria-label', tr(`${slot.currency} moedas. Abrir loja`, `${slot.currency} coins. Open shop`));

  const mood = living.state ? living.emotionLabel() : '';
  const body = store.settings.bodyLanguageDescriptions && living.state ? bodyLanguage(living.state.bodyLanguage.last) : '';
  $('#pet-emotion').textContent = [mood, body].filter(Boolean).join(', ').toLowerCase();

  $$('.care').forEach((button) => {
    const value = clamp(slot.stats[button.dataset.need]);
    $('.care-ring', button).style.strokeDashoffset = String(100 - value);
    button.classList.toggle('is-low', value < 35);
    button.classList.toggle('is-mid', value >= 35 && value < 60);
    button.setAttribute('aria-label', `${$('.care-name', button).textContent}, ${Math.round(value)}%`);
    button.title = `${Math.round(value)}%`;
  });

  const pending = slot.daily.objectives.find((goal) => !goal.complete);
  $('#goal-text').textContent = pending ? translate(pending.label) : tr('Metas cumpridas', 'Goals done');
  $('#goal-chip').classList.toggle('is-done', !pending);
  $('#goal-chip').setAttribute('aria-label', `${tr('Metas do dia', 'Daily goals')}: ${$('#goal-text').textContent}`);

  scene.hygieneHint = slot.stats.hygiene;
  const debug = $('#simulation-debug');
  debug.hidden = !store.settings.simulationDebug;
  if (!debug.hidden) $('#simulation-debug-content').textContent = JSON.stringify(living.simulationDebugSnapshot(), null, 2);
  if (!scene.travelLocation) scene.setLivingWorldState({ roomId: slot.activeRoom, inventory: slot.inventory, petId: slot.companionId });
  if (slot.isSleeping) $('#sleep-status').textContent = tr(`Descansando · energia ${Math.round(slot.stats.energy)}%`, `Resting · energy ${Math.round(slot.stats.energy)}%`);
  livingUI.updateLiveData();
  store.applyLevelUnlocks();
}

const BODY = {
  approaching: ['vindo até você', 'coming to you'], watchful: ['de olho em algo', 'watching something'], 'slow-looking': ['olhando em volta', 'looking around'],
  'play-bow': ['querendo brincar', 'wants to play'], bouncy: ['saltitante', 'bouncy'], 'head-tilt': ['prestando atenção', 'listening'], pacing: ['de lá para cá', 'pacing'],
  upright: ['de peito erguido', 'standing tall'], 'low-and-close': ['meio encolhido', 'staying low'], heavy: ['com sono', 'drowsy']
};
function bodyLanguage(id) { return BODY[id] ? tr(...BODY[id]) : ''; }

// Balão e desejo acompanham a cabeça do pet na tela.
const anchor = new THREE.Vector3();
function followPet() {
  if (!onScreen('game') || (dialogue.hidden && wishButton.hidden) || !scene.currentPet) return;
  scene.petHeadPosition(anchor);
  anchor.y += scene.currentPet.size.y * 0.27;
  anchor.project(scene.camera);
  const x = clamp((anchor.x * 0.5 + 0.5) * stage.clientWidth, 90, stage.clientWidth - 90);
  const y = clamp((0.5 - anchor.y * 0.5) * stage.clientHeight, 140, stage.clientHeight - 150);
  follow.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
}

function showDialogue(text, priority = 1, duration = 4200) {
  const slot = store.active;
  if (!slot || !onScreen('game')) return;
  const now = Date.now();
  if (priority < 3 && now - slot.interactions.lastDialogueAt < 14000) return;
  slot.interactions.lastDialogueAt = now;
  clearTimeout(dialogueTimer);
  dialogue.textContent = text;
  dialogue.hidden = false;
  scene.tiltHead(900);
  followPet();
  dialogueTimer = setTimeout(() => { dialogue.hidden = true; }, duration);
}

function hint(text, duration = 3600) {
  clearTimeout(hintTimer);
  const element = $('#interaction-hint');
  element.textContent = text;
  element.hidden = false;
  hintTimer = setTimeout(() => { element.hidden = true; firstSteps(); }, duration);
}

function caption(text) {
  if (!store.settings.captions || !text) return;
  clearTimeout(captionTimer);
  const element = $('#scene-caption');
  element.textContent = text;
  element.classList.add('is-visible');
  captionTimer = setTimeout(() => element.classList.remove('is-visible'), 1800);
}

function toast(message) {
  const region = $('#toast-region');
  while (region.children.length > 2) region.firstChild.remove();
  const item = make('div', 'toast');
  item.textContent = message;
  region.append(item);
  setTimeout(() => item.classList.add('is-leaving'), 3200);
  setTimeout(() => item.remove(), 3600);
}

// ---------------------------------------------------------------- desejos
const WISHES = {
  feed: { icon: 'bowl', need: 'hunger' }, play: { icon: 'ball', need: 'happiness' }, pet: { icon: 'hand', need: 'social' },
  clean: { icon: 'tub', need: 'hygiene' }, sleep: { icon: 'moon', need: 'energy' }
};

function setWish(type) {
  wish = type ? { type, until: Date.now() + 50000 } : null;
  wishButton.hidden = !type;
  if (!type) return;
  wishButton.innerHTML = icon(WISHES[type].icon);
  wishButton.setAttribute('aria-label', tr('Seu pet quer isto', 'Your pet wants this'));
  followPet();
}

function updateWish() {
  const slot = store.active;
  const now = Date.now();
  if (wish && now > wish.until) { setWish(null); nextWishAt = now + 60000; }
  if (wish || now < nextWishAt || slot.isSleeping || !slot.tutorialComplete || scene.mode !== 'home' || scene.activityState || scene.travelLocation) return;
  const lowest = Object.entries(WISHES).sort((a, b) => slot.stats[a[1].need] - slot.stats[b[1].need])[0];
  setWish(slot.stats[lowest[1].need] < 48 ? lowest[0] : choose(['pet', 'play']));
  playPetVoice('call', { probability: 0.5, volume: 0.5 });
}

function grantWish(type) {
  if (wish?.type !== type) return;
  setWish(null);
  nextWishAt = Date.now() + 80000;
  store.modifyStats({ bond: 2, happiness: 3 }, 'wish');
  store.gainProgress(6, 6);
  scene.cheer(3000);
  scene.spawnParticles('note', 5);
  toast(tr(`Era isso que ${store.active.petName} queria: +6 moedas`, `Just what ${store.active.petName} wanted: +6 coins`));
}

// ---------------------------------------------------------------- comida
async function feedPet(foodId) {
  const slot = store.active;
  const food = FOODS[foodId];
  if (!slot || !food || busyWithCare || (slot.inventory[foodId] ?? 0) <= 0) return;
  const limit = foodId === 'water' ? 98 : foodId === 'treat' ? 92 : 82;
  if (slot.stats.fullness > limit) { showDialogue(tr('Estou de barriga cheia. Mais tarde?', 'I’m full right now. Maybe later?'), 4); return; }
  closeSheet({ focus: false });
  if (!living.foodReaction(foodId).allow) {
    showDialogue(tr('Dessa eu não gosto… tem outra?', 'Not that one… is there another?'), 4);
    scene.shakePet(0.6);
    living.evaluateEmotion(true);
    updateHud(true);
    return;
  }
  busyWithCare = true;
  try {
    if (slot.isSleeping) await toggleSleep(false);
    if (scene.travelLocation) living.returnHome();
    if (!scene.getFeedingStation(foodId)) {
      await withVeil(() => {
        store.setRoom('living');
        scene.buildEnvironment('living');
        scene.placePetSafely();
        updateAmbient();
      });
    }
    slot.inventory[foodId] -= 1;
    slot.discoveredFoods = Array.isArray(slot.discoveredFoods) ? slot.discoveredFoods : [];
    if (!slot.discoveredFoods.includes(foodId)) slot.discoveredFoods.push(foodId);
    scene.setAutonomous(false);
    const approach = scene.getFeedApproach(foodId);
    showDialogue(choose([tr('Que cheiro bom!', 'That smells wonderful!'), tr('Oba, hora de comer!', 'Snack time!'), tr('Era disso que eu precisava.', 'Just what I needed.')]), 3);
    scene.showBowlContents(foodId);
    await scene.moveToAndWait(approach.x, approach.z, { timeout: 6000 });
    if (store.active !== slot) return;
    playSound(food.sound, { volume: foodId === 'water' ? 0.75 : 0.9 });
    const bowl = scene.feedAnchor.clone();
    bowl.y = 0.24;
    const crumbs = setInterval(() => scene.spawnParticles(foodId === 'water' ? 'drop' : 'crumb', foodId === 'water' ? 3 : 4, bowl), 320);
    await scene.playEatingSequence(foodId, 2300);
    clearInterval(crumbs);
    if (store.active !== slot) return;
    const joy = PETS[slot.companionId].modifiers.foodJoy || 1;
    store.modifyStats({ hunger: food.hunger, happiness: food.happiness * joy, health: food.health, energy: food.energy, bond: 1.2, fullness: food.fullness }, `feed-${foodId}`);
    if (foodId === 'water') living.hydrate(24, 'bowl-water');
    else if (food.health > 0) living.hydrate(Math.min(4, food.health), foodId);
    store.gainProgress(7, 3);
    store.track('feed');
    living.record('feed', { foodId }, { timeline: true });
    scene.spawnParticles(foodId === 'treat' ? 'star' : 'heart', foodId === 'treat' ? 9 : 5);
    scene.cheer();
    showDialogue(foodId === 'water' ? tr('Refrescante!', 'Refreshing!') : tr('Hum, que delícia!', 'Yum, that hit the spot!'), 3);
    playPetVoice('happy', { probability: foodId === 'treat' ? 0.82 : 0.58, volume: 0.68 });
    grantWish('feed');
    stepDone('feed');
  } finally {
    busyWithCare = false;
    if (store.active === slot) {
      scene.setAutonomous(!slot.isSleeping);
      updateHud(true);
      store.persist();
    }
  }
}

function useMedicine() {
  const slot = store.active;
  if ((slot.inventory.medicine ?? 0) <= 0) { toast(tr('Acabou o remédio. Tem na loja.', 'Out of medicine. The shop has some.')); return; }
  const sick = Boolean(living.state?.conditions?.length);
  if (slot.stats.health > 92 && !sick) { toast(tr('Não precisa de remédio agora.', 'No medicine needed right now.')); return; }
  const effective = living.treatCondition('medicine');
  if (!effective && sick) { toast(tr('Esse remédio não é para isso. Veja a Clínica.', 'This medicine is not for that. Check the Clinic.')); return; }
  slot.inventory.medicine -= 1;
  store.modifyStats({ health: effective ? 12 : 5, energy: -2, happiness: 2 }, 'medicine');
  store.gainProgress(6, 0);
  playSound('medicine');
  scene.spawnParticles('star', 6);
  store.persist();
  updateHud(true);
  renderSheet();
}

function buySupply(offer) {
  if (!store.purchaseItem(offer.id, offer.cost, offer.amount)) { toast(tr('Faltam moedas.', 'Not enough coins.')); return; }
  playSound('positive', { volume: 0.42 });
  toast(`${itemName(offer.id)} +${offer.amount}`);
  updateHud(true);
  renderSheet();
}

// ---------------------------------------------------------------- carinho
async function strokePet() {
  const pet = scene.currentPet;
  if (!pet) return;
  if (store.active.isSleeping) { toast(tr('Está dormindo tão bem…', 'Sleeping so soundly…')); return; }
  if (store.active.tutorialComplete && store.active.interactions.totalPetting < 6) hint(tr('Também dá para passar a mão direto no pet', 'You can also stroke your pet directly'), 3000);
  for (let i = 0; i < 3; i += 1) {
    pet.affection = 1;
    pet.affectionSide = i % 2 ? -0.7 : 0.7;
    scene.spawnParticles('heart', 3, scene.petHeadPosition().add(new THREE.Vector3(0, 0.18, 0.12)));
    if (i === 0) petAttention({ kind: 'accessible-gentle', region: 'head', speed: 240, duration: 950, dragging: false, accessible: true });
    await wait(420);
    if (scene.currentPet !== pet) return;
  }
}

function petAttention(gesture = {}) {
  const slot = store.active;
  if (!slot || !onScreen('game')) return;
  const now = Date.now();
  const recent = slot.interactions.petTimestamps.filter((time) => now - time < 60000);
  slot.interactions.petTimestamps = recent;
  if (recent.length >= 14) {
    if (!gesture.dragging) showDialogue(tr('Calma, um carinho de cada vez.', 'Easy, one stroke at a time.'), 2);
    return;
  }
  recent.push(now);
  slot.interactions.totalPetting = (slot.interactions.totalPetting || 0) + 1;
  if (slot.interactions.totalPetting >= 20 && !slot.achievements.includes('gentle-friend')) {
    slot.achievements.push('gentle-friend');
    toast(tr('Conquista: Mão leve', 'Achievement: Gentle hand'));
  }
  const reaction = living.directInteraction(gesture);
  const sensitivity = store.settings.interactionSensitivity || 1;
  store.modifyStats(Object.fromEntries(Object.entries(reaction.changes || {}).map(([key, value]) => [key, value * sensitivity])), 'pet');
  if (reaction.overstimulated) {
    const { position } = scene.currentPet.stage;
    scene.moveTo(position.x - 0.8, position.z + 0.35, false);
    showDialogue(tr('Um pouquinho de espaço, por favor.', 'A little space, please.'), 4);
  } else {
    if (!gesture.dragging && !playPetVoice('happy', { probability: 0.46, volume: 0.62 })) playSound('positive', { volume: 0.2, rate: 1.2, caption: false });
    grantWish('pet');
    stepDone('pet');
  }
  if (recent.length % 5 === 0) store.gainProgress(2, 1);
}

// ---------------------------------------------------------------- banho
async function startCleaning() {
  if (scene.cleanMode || scene.activityState || busyWithCare) return;
  if (store.active.isSleeping) await toggleSleep(false);
  if (scene.travelLocation) living.returnHome();
  closeSheet({ focus: false });
  setWish(null);
  scene.setAutonomous(false);
  document.body.classList.add('is-bathing');
  $('#clean-overlay').hidden = false;
  $('#clean-title').textContent = tr('Esfregue até cobrir de espuma', 'Scrub until covered in foam');
  $('#clean-progress').style.width = '0%';
  $('#finish-clean').disabled = true;
  $('#cancel-clean').disabled = false;
  scene.startCleanMode();
  stage.classList.add('is-cleaning');
  sponge.hidden = false;
  sponge.style.transform = 'translate3d(-200px, -200px, 0)';
  lastSponge = null;
  playSound('water', { volume: 0.3 });
}

function endCleaning() {
  $('#clean-overlay').hidden = true;
  document.body.classList.remove('is-bathing');
  stage.classList.remove('is-cleaning');
  sponge.hidden = true;
  scene.stopCleanMode();
  scene.setAutonomous(true);
}

async function finishCleaning() {
  const progress = scene.cleanProgress;
  if (progress < 60 || scene.cleanPhase !== 'soap') return;
  $('#finish-clean').disabled = true;
  $('#cancel-clean').disabled = true;
  $('#clean-title').textContent = tr('Enxaguando', 'Rinsing');
  sponge.hidden = true;
  stage.classList.remove('is-cleaning');
  const slot = store.active;
  const done = await scene.rinsePet({ playSound });
  if (store.active !== slot) return;
  endCleaning();
  if (!done) return;
  store.modifyStats({ hygiene: Math.max(24, progress * 0.45), happiness: 6, health: 2, bond: 2 }, 'clean');
  store.gainProgress(10, 5);
  store.track('clean');
  living.record('groom', { actionId: 'bath' }, { timeline: true });
  living.treatCondition('bath');
  playSound('positive');
  showDialogue(tr('Cheiroso e fofinho!', 'Fresh and fluffy!'), 3);
  playPetVoice('happy', { probability: 0.62, volume: 0.64 });
  grantWish('clean');
  updateHud(true);
}

function moveSponge(event) {
  if (!stage.classList.contains('is-cleaning') || typeof event?.clientX !== 'number') return;
  const rect = stage.getBoundingClientRect();
  const x = clamp(event.clientX - rect.left, 0, rect.width);
  const y = clamp(event.clientY - rect.top, 0, rect.height);
  const pressed = scene.pointerState.down;
  const speed = lastSponge ? Math.hypot(x - lastSponge.x, y - lastSponge.y) : 0;
  const tilt = lastSponge ? clamp((x - lastSponge.x) * 0.9, -22, 22) : 0;
  sponge.style.transform = `translate3d(${x - 34}px, ${y - 30}px, 0) rotate(${tilt - 8}deg) scale(${pressed ? 0.88 : 1})`;
  lastSponge = { x, y };
  const now = performance.now();
  if (pressed && speed > 5 && now - lastScrubAt > 120) {
    lastScrubAt = now;
    audio.play('clean', { volume: 0.16 + Math.min(speed / 130, 0.12), rate: 0.94 + Math.min(speed / 180, 0.22) });
  }
}

// ---------------------------------------------------------------- sono
function setSleepUi(sleeping) {
  document.body.classList.toggle('is-sleeping', sleeping);
  $('#sleep-overlay').hidden = !sleeping;
}

async function toggleSleep(force) {
  const slot = store.active;
  if (!slot || sleepChanging) return;
  const sleeping = typeof force === 'boolean' ? force : !slot.isSleeping;
  if (sleeping === slot.isSleeping) return;
  sleepChanging = true;
  try {
    if (sleeping) {
      closeSheet({ focus: false });
      if (scene.travelLocation) living.returnHome();
      if (!['living', 'bedroom'].includes(slot.activeRoom)) {
        const room = slot.unlockedRooms.includes('bedroom') ? 'bedroom' : 'living';
        await withVeil(() => { store.setRoom(room); scene.buildEnvironment(room); scene.placePetSafely(); });
      }
      setWish(null);
      scene.setAutonomous(false);
      showDialogue(tr('Que sono…', 'So sleepy…'), 3, 2200);
      await scene.moveToAndWait(scene.wakeAnchor.x, scene.wakeAnchor.z, { timeout: 7000 });
      if (store.active !== slot) return;
    }
    store.setSleeping(sleeping);
    const wakes = sleeping ? 0 : living.state.recentActions.filter((action) => action.type === 'wake' && Date.now() - action.at < 600000).length;
    living.record(sleeping ? 'sleep' : 'wake', sleeping ? {} : { repeated: wakes >= 2 }, { timeline: sleeping });
    scene.enterSleepMode(sleeping);
    scene.setAutonomous(!sleeping);
    setSleepUi(sleeping);
    if (sleeping) {
      playSound('sleep');
      setTimeout(() => playPetVoice('calm', { probability: 0.86, volume: 0.48, cooldown: 0 }), 900);
    } else {
      scene.endDream();
      if (!playPetVoice('happy', { probability: 0.84, volume: 0.66, cooldown: 0 })) playSound('positive', { volume: 0.45 });
    }
    updateAmbient();
    updateHud(true);
  } finally {
    sleepChanging = false;
  }
}

// ---------------------------------------------------------------- lugares
function selectRoom(roomId) {
  const slot = store.active;
  const room = ROOMS[roomId];
  if (!slot || !room) return;
  if (slot.isSleeping) { toast(tr('Acorde seu pet antes de trocar de cômodo.', 'Wake your pet before changing rooms.')); return; }
  if (!slot.unlockedRooms.includes(roomId)) {
    if (!store.unlockRoom(roomId)) return;
    playSound('positive');
    toast(tr(`${translate(room.name)}: agora é de vocês`, `${room.name} is yours now`));
  }
  closeSheet({ focus: false });
  withVeil(() => {
    const first = !slot.visitedRooms?.includes(roomId);
    if (scene.travelLocation) living.returnHome();
    store.setRoom(roomId);
    if (roomId === 'park' && scene.dayPhase === 'night' && !slot.unlockedItems.includes('stargazer-memory')) {
      slot.unlockedItems.push('stargazer-memory');
      slot.memories.push('stargazer-memory');
    }
    scene.decorationRecords = living.state.decorations;
    scene.worldState = { weather: living.currentWeather(), season: living.currentSeason() };
    scene.buildEnvironment(roomId);
    scene.placePetSafely();
    living.record('walk', { room: roomId }, { timeline: first });
    updateAmbient();
    updateHud(true);
    showDialogue(roomGreeting(roomId), 3);
  });
}

function roomGreeting(id) {
  const lines = {
    living: ['Lar, doce lar.', 'Home, sweet home.'], garden: ['Quanta coisa para cheirar!', 'So many things to sniff!'], bedroom: ['Aqui é bem quietinho.', 'It’s so quiet here.'],
    kitchen: ['Senti cheiro de comida.', 'I smell food.'], playroom: ['Olha quanto brinquedo!', 'Look at all these toys!'], park: ['Vamos correr até o fim!', 'Let’s run all the way!'],
    bathroom: ['Não é para o banho, né?', 'Not bath time, right?'], training: ['Preparar, apontar, pular!', 'Ready, set, jump!']
  };
  return tr(...(lines[id] || ['Um lugar novo!', 'A new place!']));
}

// ---------------------------------------------------------------- jogos
function openGame(id) {
  if (store.active.isSleeping) { toast(tr('Seu pet está dormindo.', 'Your pet is asleep.')); return; }
  currentGameId = id;
  scene.setAutonomous(false);
  $('#game-title').textContent = translate(games.getGame(id)?.name || '');
  $('#game-result').hidden = true;
  openDialog($('#game-modal'));
  games.start(id);
}

function onGameClosed() {
  if (!currentGameId) return;
  currentGameId = null;
  games.stop();
  if (store.active && !store.active.isSleeping) scene.setAutonomous(true);
  renderSheet();
}

// ---------------------------------------------------------------- câmera
const POSES = [
  ['idle', () => tr('Em pé', 'Standing')], ['sit', () => tr('Sentado', 'Sitting')], ['give_paw', () => tr('Dando a pata', 'Paw')],
  ['lie_down', () => tr('Deitado', 'Lying down')], ['tongue_out', () => tr('Língua', 'Tongue')]
];

function openPhotoMode() {
  if (!store.active || scene.cleanMode || scene.activityState || busyWithCare) return;
  if (store.active.isSleeping) { toast(tr('Deixe dormir. A foto fica para depois.', 'Let them sleep. The photo can wait.')); return; }
  closeSheet({ focus: false });
  setWish(null);
  dialogue.hidden = true;
  scene.setAutonomous(false);
  scene.setPhotoMode(true);
  document.body.classList.add('is-photo');
  $('#photo-overlay').hidden = false;
  $('#photo-print').hidden = true;
  applyInset();
  const poses = $('#photo-poses');
  poses.innerHTML = '';
  POSES.filter(([clip]) => scene.currentPet.controller.has(clip)).forEach(([clip, label]) => {
    const button = make('button', clip === 'idle' ? 'is-active' : '', esc(label()));
    button.addEventListener('click', () => {
      $$('button', poses).forEach((other) => other.classList.toggle('is-active', other === button));
      const action = scene.playAnimation(clip, { fade: 0.3, force: true, loop: clip === 'idle' });
      const pose = scene.currentPet.motionProfile?.photoPoses?.[clip];
      if (action && Number.isFinite(pose)) {
        action.time = action.getClip().duration * pose;
        action.paused = true;
      }
    });
    poses.append(button);
  });
}

function closePhotoMode() {
  if ($('#photo-overlay').hidden) return;
  $('#photo-overlay').hidden = true;
  document.body.classList.remove('is-photo');
  applyInset();
  scene.setPhotoMode(false);
  scene.playAnimation('idle', { fade: 0.25, force: true });
  scene.setAutonomous(true);
  printed = null;
}

function viewfinder() {
  const frame = $('.photo-mask i').getBoundingClientRect();
  const { width, height } = stage.getBoundingClientRect();
  return { x: frame.left / width, y: frame.top / height, width: frame.width / width, height: frame.height / height };
}

async function takePhoto() {
  const slot = store.active;
  const overlay = $('#photo-overlay');
  if (!slot || overlay.classList.contains('is-flash') || !$('#photo-print').hidden) return;
  playSound('click', { caption: false });
  const canvas = scene.captureCanvas();
  overlay.classList.add('is-flash');
  setTimeout(() => overlay.classList.remove('is-flash'), 420);
  const { photo, stored } = await album.add(canvas, { name: slot.petName, room: slot.activeRoom, crop: viewfinder() });
  printed = photo;
  if (!stored) toast(tr('O navegador não deixou guardar. Baixe a foto antes de sair.', 'The browser refused to store it. Download it before leaving.'));
  slot.photoCount = (slot.photoCount || 0) + 1;
  living.recordPhoto(photo.id);
  store.gainProgress(3, 1);
  store.persist();
  syncWallPhotos();
  const print = $('#photo-print');
  $('img', print).src = photo.url;
  $('figcaption', print).textContent = slot.petName;
  print.hidden = false;
}

function syncWallPhotos() { scene.setWallPhotos(album.photos.slice(0, 3).map((photo) => photo.url)); }

// ---------------------------------------------------------------- acontecimentos
function showMoment({ phase, event }) {
  if (phase === 'resolved' || !event) { hideMoment(); return; }
  $('#moment-title').textContent = eventLabel(event.id, getLanguage());
  const row = $('#moment-actions');
  row.innerHTML = '';
  event.responses.forEach((response) => {
    const button = make('button', 'button button-small', esc(responseLabel(response, getLanguage())));
    button.addEventListener('click', () => {
      if (!living.respondToEmergentEvent(response)) return;
      hideMoment();
      scene.cheer();
      updateHud(true);
    });
    row.append(button);
  });
  $('#moment-card').hidden = false;
}

function hideMoment() { $('#moment-card').hidden = true; }

function showOfflineSummary(summary) {
  $('#offline-summary-title').textContent = tr('Enquanto você estava fora', 'While you were away');
  $('#offline-summary-copy').textContent = summary.text;
  const list = $('#offline-event-list');
  list.innerHTML = '';
  summary.events.forEach((event) => {
    const item = document.createElement('li');
    item.textContent = formatOfflineEvent(event, store.active.petName, getLanguage());
    list.append(item);
  });
  openDialog($('#offline-summary-modal'));
}

// ---------------------------------------------------------------- som
const SOUND_TEXT = {
  positive: ['Toque alegre', 'Bright chime'], feed: ['Comendo', 'Eating'], crunch: ['Croc croc', 'Crunch'], treat: ['Toque de festa', 'Happy chime'],
  water: ['Água correndo', 'Water trickles'], clean: ['Esponja e espuma', 'Sponge and foam'], toy: ['Brinquedo apitando', 'Toy squeak'],
  sleep: ['Canção de ninar', 'Sleepy tune'], medicine: ['Toque de cuidado', 'Gentle chime']
};

function playSound(name, options = {}) {
  audio.play(name, options);
  if (SOUND_TEXT[name] && options.caption !== false) caption(tr(...SOUND_TEXT[name]));
}

function playPetVoice(context = 'call', options = {}) {
  const pet = PETS[options.petId || store.active?.companionId || petOrder[selectionIndex]];
  const now = performance.now();
  if (!pet?.voices || Math.random() > (options.probability ?? 1)) return false;
  if (now - lastVoiceAt < (options.cooldown ?? 1350)) return false;
  const sound = pet.voices[context] || pet.voices.call;
  if (!sound) return false;
  lastVoiceAt = now;
  const base = pet.voiceOptions || {};
  audio.play(sound, { ...base, volume: options.volume ?? base.volume ?? 0.82, rate: (base.rate ?? 1) * (1 + (Math.random() - 0.5) * 0.022) });
  const name = (!options.petId && store.active?.petName) || pet.name;
  const lines = pet.species === 'cat'
    ? { call: [`${name} mia`, `${name} meows`], happy: [`${name} solta um trinado`, `${name} chirps`], calm: [`${name} ronrona`, `${name} purrs`] }
    : { call: [`${name} late`, `${name} barks`], happy: [`${name} late feliz`, `${name} yips`], calm: [`${name} suspira`, `${name} sighs`] };
  caption(tr(...(lines[context] || lines.call)));
  return true;
}

function updateAmbient() {
  if (!store.active || !onScreen('game')) return;
  if (store.settings.muted) { audio.applyVolumes(); return; }
  audio.setMusic('music-home');
  const outdoors = ['garden', 'park', 'training'].includes(store.active.activeRoom) || scene.travelLocation;
  if (store.active.isSleeping || scene.dayPhase === 'night') audio.setAmbient('ambient-night');
  else audio.setAmbient(outdoors ? 'ambient-garden' : 'ambient-room');
}

// ---------------------------------------------------------------- ajustes
function setTheme(pet) {
  if (pet) document.documentElement.style.setProperty('--accent', pet.accent);
}

function changeLanguage(language) {
  if (store.settings.language !== language) store.updateSettings({ language });
  setLanguage(language);
  applyStaticText();
  buildDock();
  if (onScreen('title')) showTitle();
  if (onScreen('selection')) updateSelection();
  updateHud(true);
  renderSheet();
  if ($('#settings-modal').open) renderTitleSettings();
}

function applySettings() {
  const { settings } = store;
  document.body.classList.toggle('high-contrast', settings.highContrast);
  document.body.classList.toggle('reduced-motion', settings.reducedMotion);
  document.documentElement.style.setProperty('--text-scale', settings.textScale);
  audio.applyVolumes();
}

function updateSetting(key, value) {
  if (key === 'language') { changeLanguage(value); return; }
  store.updateSettings({ [key]: value });
  applySettings();
  if (key === 'lowPerformanceMode') scene.setReducedMotion();
  if (['reducedMotion', 'lowPerformanceMode'].includes(key)) scene.setWorldState({});
  if (key === 'advancedDirtEffects' && living.state?.simulation?.dirt) scene.setPetDirtState(living.state.simulation.dirt);
  if (key === 'multiPetRendering') scene.setSecondaryPet(value ? living.state?.secondaryPetId : null);
  updateAmbient();
  updateHud(true);
}

async function changeCoat(appearance) {
  const slot = store.active;
  if (!slot || !PETS[slot.companionId]?.alternateModel) return;
  try {
    const ready = await scene.setPet(slot.companionId, { appearance, keepPose: true });
    if (!ready || store.active !== slot) return;
    slot.appearance = appearance;
    store.persist();
    scene.setAccessory(living.state?.accessories?.equipped || null);
    $('#pet-avatar').src = scene.getPetAvatarDataUrl();
  } catch (error) { modelError(error); }
}

function modelError(error) {
  console.error(error);
  toast(tr('O modelo não carregou. Tente de novo.', 'The model did not load. Try again.'));
}

// Na tela inicial os ajustes abrem em janela, com as páginas em sequência.
function renderTitleSettings() {
  const root = $('#settings-body');
  root.innerHTML = '';
  SHEETS.settings.tabs.forEach(([, label, render]) => {
    root.append(make('h3', 'section-title', esc(label())));
    render(root);
  });
}

async function importSave(file) {
  try {
    const text = await file.text();
    if (onScreen('game')) { store.validateBackup(text); endSession(); }
    store.importData(text);
    applySettings();
    closeDialog($('#settings-modal'));
    await withVeil(async () => { await leaveGame(); changeLanguage(store.settings.language); });
    toast(tr('Cópia aberta.', 'Copy loaded.'));
  } catch (error) {
    console.error('[Pocket Companions] Import failed:', error);
    toast(tr('Esse arquivo não é uma cópia do jogo.', 'That file is not a game copy.'));
  }
}

function togglePause() {
  paused = !paused;
  scene.pause(paused);
  if (!paused) store.resume();
  document.body.classList.toggle('is-paused', paused);
  closeSheet({ focus: false });
  clearTimeout(hintTimer);
  const element = $('#interaction-hint');
  element.hidden = !paused;
  if (paused) element.textContent = tr('Jogo pausado. Toque para continuar', 'Paused. Tap to continue');
}

// ---------------------------------------------------------------- janelas
function openDialog(dialog) { if (dialog && !dialog.open) dialog.showModal(); }
function closeDialog(dialog) { if (dialog?.open) dialog.close(); }

function confirmAction(title, copy, label, callback) {
  $('#confirm-title').textContent = title;
  $('#confirm-copy').textContent = copy;
  $('#confirm-action').textContent = label;
  confirmCallback = callback;
  $('#confirm-modal').returnValue = '';
  openDialog($('#confirm-modal'));
}

// ---------------------------------------------------------------- ligações
function bindControls() {
  buildSelectionNames();
  $('#retry-loading').addEventListener('click', () => location.reload());
  $('#start-button').addEventListener('click', startNew);
  $('#continue-button').addEventListener('click', () => { const last = lastPlayedSlot(); if (last) loadSlot(last.slotIndex); });
  $('#title-pets').addEventListener('click', openSlots);
  $('#title-settings').addEventListener('click', () => { renderTitleSettings(); openDialog($('#settings-modal')); });
  $('#language-toggle').addEventListener('click', () => changeLanguage(getLanguage() === 'en' ? 'pt-BR' : 'en'));

  $('#selection-back').addEventListener('click', () => withVeil(leaveGame));
  $('#previous-pet').addEventListener('click', () => selectPet(selectionIndex - 1));
  $('#next-pet').addEventListener('click', () => selectPet(selectionIndex + 1));
  $('#selection-sound').addEventListener('click', () => { unlockAudio(); playPetVoice('call', { petId: petOrder[selectionIndex], cooldown: 0 }); scene.tiltHead(1400); });
  $$('#lilith-looks [data-look]').forEach((button) => button.addEventListener('click', () => { selectionLook = button.dataset.look; updateSelection(); }));
  $('#choose-pet').addEventListener('click', () => {
    $('#name-title').textContent = tr('Como vai se chamar?', 'What will you call them?');
    $('#pet-name-input').value = PETS[petOrder[selectionIndex]].name;
    openDialog($('#name-modal'));
    $('#pet-name-input').select();
  });
  $('#name-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const name = $('#pet-name-input').value.trim();
    if (!name) return;
    closeDialog($('#name-modal'));
    withVeil(async () => { store.createSlot(pendingSlot, petOrder[selectionIndex], name, selectionLook); await enterGame(); });
  });

  $$('[data-close-modal]').forEach((button) => button.addEventListener('click', () => closeDialog($(`#${button.dataset.closeModal}`))));
  $$('[data-panel]').forEach((button) => button.addEventListener('click', () => {
    if (paused) { togglePause(); return; }
    if (scene.cleanMode || busyWithCare) return;
    playSound('click', { caption: false });
    openSheet(button.dataset.panel, null, button);
  }));
  $('#sheet-close').addEventListener('click', () => closeSheet());
  $('#sheet-back').addEventListener('click', () => { sheetState = null; sheet.hidden = true; openSheet('menu'); });
  $('#photo-button').addEventListener('click', openPhotoMode);
  $('#photo-close').addEventListener('click', closePhotoMode);
  $('#photo-done').addEventListener('click', closePhotoMode);
  $('#photo-again').addEventListener('click', () => { $('#photo-print').hidden = true; });
  $('#photo-download').addEventListener('click', async () => {
    if (printed) downloadBlob(await album.print(printed, getLanguage()), `${printed.name.toLowerCase().replace(/[^a-z0-9]+/gi, '-') || 'pet'}.jpg`);
  });
  $('#capture-photo').addEventListener('click', takePhoto);
  $('#finish-clean').addEventListener('click', finishCleaning);
  $('#cancel-clean').addEventListener('click', endCleaning);
  $('#wake-button').addEventListener('click', () => toggleSleep(false));
  wishButton.addEventListener('click', () => { if (wish) handleCare(wish.type, wishButton); });

  stage.addEventListener('pointermove', moveSponge);
  stage.addEventListener('pointerdown', (event) => {
    if (paused) { togglePause(); return; }
    moveSponge(event);
    if (!sheet.hidden && window.innerWidth <= 820) closeSheet({ focus: false });
  });

  $('#close-game').addEventListener('click', () => closeDialog($('#game-modal')));
  $('#game-modal').addEventListener('close', onGameClosed);
  $('#confirm-modal').addEventListener('close', () => {
    const callback = confirmCallback;
    confirmCallback = null;
    if ($('#confirm-modal').returnValue === 'confirm') callback?.();
  });

  scene.onPetGesture = petAttention;
  scene.onCleanProgress = (progress) => {
    $('#clean-progress').style.width = `${progress}%`;
    if (progress >= 60 && $('#finish-clean').disabled && scene.cleanPhase === 'soap') {
      $('#finish-clean').disabled = false;
      $('#clean-title').textContent = tr('Já dá para enxaguar', 'Ready to rinse');
    }
  };
  scene.onMovement = (state) => {
    if ((state !== 'walk' && state !== 'run') || !store.active) return;
    if (!scene.activeAutonomousAction) stepDone('walk');
    if (movementTracked) return;
    movementTracked = true;
    store.track('walk');
    setTimeout(() => { movementTracked = false; }, 10000);
  };
  scene.addEventListener('dayphase', updateAmbient);
  living.addEventListener('emergent-event', (event) => showMoment(event.detail));

  store.addEventListener('recovered', () => { if (onScreen('title')) leaveGame(); });
  store.addEventListener('stats', () => updateHud(true));
  store.addEventListener('inventory', () => updateHud(true));
  store.addEventListener('progress', (event) => {
    if (event.detail.leveled) {
      const { level } = store.active;
      playSound('positive');
      scene.spawnParticles('star', 18);
      scene.cheer(4000);
      const opened = Object.values(ROOMS).filter((room) => room.unlockLevel === level).map((room) => translate(room.name).toLowerCase());
      toast(opened.length
        ? tr(`Nível ${level}! Já dá para abrir: ${opened.join(' e ')}`, `Level ${level}! You can open: ${opened.join(' and ')}`)
        : tr(`Nível ${level}!`, `Level ${level}!`));
    }
    updateHud(true);
  });
  store.addEventListener('daily', () => { updateHud(true); if (sheetState?.id === 'goals') renderSheet(); });
  store.addEventListener('daily-complete', () => {
    playSound('positive');
    scene.spawnParticles('star', 16);
    toast(tr('Metas do dia cumpridas: +55 moedas', 'Daily goals done: +55 coins'));
  });

  window.addEventListener('resize', applyInset);
  window.addEventListener('keydown', handleKeys);
  window.addEventListener('beforeunload', () => { store.persist(); store.flushPersistentStorage(true); });
}

function handleKeys(event) {
  const typing = event.target.matches?.('input, select, textarea, [contenteditable="true"]');
  if ($('dialog[open]')) return;
  if (onScreen('selection') && !typing) {
    if (event.key === 'ArrowLeft') selectPet(selectionIndex - 1);
    if (event.key === 'ArrowRight') selectPet(selectionIndex + 1);
    return;
  }
  if (!onScreen('game')) return;
  if (event.key === 'Escape') {
    if (builder.isOpen) builder.close();
    else if (wardrobe.isOpen) return;
    else if (!$('#photo-overlay').hidden) closePhotoMode();
    else if (scene.cleanMode && scene.cleanPhase === 'soap') endCleaning();
    else if (!sheet.hidden) closeSheet();
    applyInset();
    return;
  }
  if (typing || builder.isOpen || wardrobe.isOpen || scene.mode === 'photo' || event.ctrlKey || event.metaKey || event.altKey) return;
  const action = { 1: 'feed', 2: 'play', 3: 'pet', 4: 'clean', 5: 'sleep', 6: 'health' }[event.key];
  if (action) { event.preventDefault(); handleCare(action); }
  if (event.code === 'Space' && !event.target.matches?.('button, summary, a')) { event.preventDefault(); scene.triggerJump(); }
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator) || !location.protocol.startsWith('http') || LOCAL) return;
  navigator.serviceWorker.register('sw.js').catch((error) => console.warn('[Pocket Companions] Service worker registration failed:', error));
}

if (LOCAL) window.__pocket = { store, scene, living, livingUI, wardrobe, builder, audio, games, album, openSheet, closeSheet, setWish, showMoment, toast, updateHud };
init();
