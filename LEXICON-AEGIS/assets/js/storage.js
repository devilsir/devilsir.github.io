(function () {
  'use strict';
  // Tudo fica só neste navegador (localStorage). A chave é a mesma das versões anteriores.
  const KEY = 'lexicon-aegis-v1';
  const defaults = {
    profiles: [],
    activeProfileId: null,
    settings: {
      music: 0.4,
      sfx: 0.7,
      voice: 0.85,
      ui: 0.6,
      highContrast: false,
      reducedMotion: false,
      screenShake: true,
      largeText: false,
      dyslexia: false,
      gameSpeed: 1,
      challengeTime: 0,
      ptSupport: true,
      listenText: false,
      leftHanded: false,
      controlOpacity: 0.78,
      touchControls: true,
      sessionLength: 10,
      keymap: { left: 'ArrowLeft', right: 'ArrowRight', jump: 'Space', dash: 'ShiftLeft', fire: 'KeyJ', interact: 'KeyE', pause: 'Escape' }
    },
    teacher: {
      year: 6,
      topic: 'all',
      supportLevel: 2,
      sessionLength: 10,
      timers: false,
      combat: true,
      bosses: true,
      ptSupport: true,
      mode: 'practice',
      projector: false
    },
    sessions: [],
    customQuestions: []
  };

  function clone(value) { return JSON.parse(JSON.stringify(value)); }
  function merge(base, incoming) {
    if (!incoming || typeof incoming !== 'object') return clone(base);
    const result = clone(base);
    Object.keys(incoming).forEach(key => {
      const plain = v => v && typeof v === 'object' && !Array.isArray(v);
      result[key] = plain(incoming[key]) && plain(base[key]) ? merge(base[key], incoming[key]) : incoming[key];
    });
    return result;
  }

  const emptyMastery = () => ({ correct: 0, attempts: 0, hints: 0, streak: 0, formats: [], bossWins: 0, recent: [], state: 'Starting', percent: 0 });
  function normalizeProfile(p) {
    const list = v => Array.isArray(v) ? v : [];
    const map = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
    p.year = [6, 7, 8, 9].includes(Number(p.year)) ? Number(p.year) : 6;
    p.supportLevel = [1, 2, 3].includes(Number(p.supportLevel)) ? Number(p.supportLevel) : 2;
    p.name = String(p.name || 'Explorer');
    p.completedMissions = list(p.completedMissions);
    p.achievements = list(p.achievements);
    p.languageCores = map(p.languageCores);
    p.bestRanks = map(p.bestRanks);
    p.mastery = map(p.mastery);
    Object.keys(p.mastery).forEach(id => { p.mastery[id] = Object.assign(emptyMastery(), map(p.mastery[id])); });
    p.playTime = Number(p.playTime) || 0;
    return p;
  }

  function load() {
    try {
      const data = merge(defaults, JSON.parse(localStorage.getItem(KEY) || 'null') || {});
      data.profiles = (Array.isArray(data.profiles) ? data.profiles : []).filter(p => p && p.id).map(normalizeProfile);
      if (!Array.isArray(data.sessions)) data.sessions = [];
      if (!Array.isArray(data.customQuestions)) data.customQuestions = [];
      return data;
    } catch (error) {
      console.warn('O progresso salvo não pôde ser lido; começando do zero.', error);
      return clone(defaults);
    }
  }

  let state = load();
  let writeTimer = null;
  function write() {
    clearTimeout(writeTimer); writeTimer = null;
    try { localStorage.setItem(KEY, JSON.stringify(state)); }
    catch (error) { console.warn('Não foi possível salvar o progresso.', error); }
  }
  function save(immediate) {
    if (immediate) { write(); return; }
    clearTimeout(writeTimer); writeTimer = setTimeout(write, 120);
  }
  // Fechar a aba logo depois de uma resposta não pode perder a resposta.
  window.addEventListener('pagehide', () => { if (writeTimer) write(); });

  function makeId(prefix) { return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`; }

  function createProfile(input) {
    const now = new Date().toISOString();
    const profile = normalizeProfile({
      id: makeId('student'),
      name: String(input.name || '').trim().slice(0, 24) || 'Explorer',
      year: Number(input.year),
      supportLevel: Number(input.supportLevel),
      avatar: input.avatar || 'nova',
      createdAt: now,
      lastPlayedAt: now
    });
    state.profiles.push(profile);
    state.activeProfileId = profile.id;
    save(true);
    return profile;
  }
  function activeProfile() { return state.profiles.find(p => p.id === state.activeProfileId) || null; }
  function updateProfile(id, patch) {
    const profile = state.profiles.find(p => p.id === id);
    if (!profile) return null;
    Object.assign(profile, patch, { lastPlayedAt: new Date().toISOString() });
    save();
    return profile;
  }
  function deleteProfile(id) {
    state.profiles = state.profiles.filter(p => p.id !== id);
    state.sessions = state.sessions.filter(s => s.profileId !== id);
    if (state.activeProfileId === id) state.activeProfileId = state.profiles[0]?.id || null;
    save(true);
  }
  function setActiveProfile(id) {
    if (state.profiles.some(p => p.id === id)) { state.activeProfileId = id; save(true); }
  }
  // O domínio é guardado por tópico e vale para todos os anos: trocar de ano não apaga nada.
  function mastery(profile, topicId) { return profile?.mastery?.[topicId] || emptyMastery(); }

  function setSettings(patch) { state.settings = merge(state.settings, patch); save(); return state.settings; }
  function setTeacher(patch) { state.teacher = merge(state.teacher, patch); save(); return state.teacher; }
  function addSession(session) {
    state.sessions.unshift(Object.assign({ id: makeId('session'), date: new Date().toISOString() }, session));
    state.sessions = state.sessions.slice(0, 250);
    save();
  }
  function resetProfileProgress(id) {
    const p = state.profiles.find(item => item.id === id); if (!p) return;
    Object.assign(p, { completedMissions: [], languageCores: {}, mastery: {}, bestRanks: {}, playTime: 0, achievements: [] });
    save(true);
  }
  function clearClassroomData() { state = clone(defaults); save(true); }

  window.LexiconStorage = {
    get state() { return state; },
    save, createProfile, activeProfile, updateProfile, deleteProfile, setActiveProfile, mastery, emptyMastery,
    setSettings, setTeacher, addSession, resetProfileProgress, clearClassroomData, makeId
  };
})();
