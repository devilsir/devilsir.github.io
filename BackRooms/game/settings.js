// =============================================================================
// game/settings.js — Preferências do jogador (salvas no localStorage, fora dos saves).
// Qualquer campo com data-setting="<chave>" (checkbox, slider ou select) fica
// ligado à preferência e sincronizado com os outros iguais. Quem precisa reagir
// na hora usa onSetting(fn) (core/options.js).
//   reduceEntityFx  (padrão: LIGADO) suaviza interferência/estática na imagem,
//                   cintilar da lanterna e tremor causados pelas entidades.
//   flashes         clarões, inversão de cor e distorção forte na tela.
//   bob             balanço da câmera ao andar e tremores (0..1).
// =============================================================================
const KEY = 'backrooms.settings';
const touch = typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse), (hover: none)').matches;
/** Joga por toque? (os avisos falam dos botões da tela em vez das teclas) */
export const touchUI = touch;
export const DEFAULTS = {
  reduceEntityFx: true,
  volMaster: 1,
  volAmbience: 1,
  volEffects: 1,
  volVoices: 1, // vozes gravadas (NPCs, amigos, Jerry, introdução)
  sensitivity: 1,
  invertY: false,
  fov: 72,
  brightness: 1,
  bob: 1,
  flashes: true,
  quality: touch ? 'low' : 'auto', // auto: começa na alta e desce sozinha se a placa não acompanhar
  autoQ: 'high', // onde a automática parou
  dynRes: true,
  showFps: false,
  autosave: true,
  crouchToggle: false, // C liga/desliga em vez de segurar
  difficulty: 'normal',
  intro: true,
};

export const settings = { ...DEFAULTS };
try {
  const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
  // só aceita chaves conhecidas, do tipo certo
  for (const k in DEFAULTS) if (typeof saved[k] === typeof DEFAULTS[k]) settings[k] = saved[k];
  // antes da automática existir, "alta" era só o padrão gravado, não uma escolha
  if (saved.quality === 'high' && saved.autoQ === undefined && !touch) settings.quality = 'auto';
} catch (e) {
  /* localStorage indisponível */
}

/** Preset em uso: low, medium ou high. */
export const qualityKey = () => (settings.quality === 'auto' ? settings.autoQ : settings.quality);

const listeners = new Set();
export const onSetting = (fn) => listeners.add(fn);

const show = (el, v) => {
  if (el.type === 'checkbox') el.checked = !!v;
  else el.value = v;
  const out = el.parentElement?.querySelector('output');
  if (out) out.textContent = el.dataset.unit === '%' ? `${Math.round(v * 100)}%` : `${v}${el.dataset.unit || ''}`;
};

export function setSetting(k, v) {
  settings[k] = v;
  try {
    localStorage.setItem(KEY, JSON.stringify(settings));
  } catch (e) {
    /* sem armazenamento */
  }
  document.querySelectorAll(`[data-setting="${k}"]`).forEach((el) => show(el, v));
  for (const fn of listeners) fn(k, v);
}

/** Botão "Restaurar padrões" (não mexe na dificuldade nem na introdução). */
export function resetSettings() {
  for (const [k, v] of Object.entries(DEFAULTS)) if (k !== 'difficulty' && k !== 'intro' && settings[k] !== v) setSetting(k, v);
}

/** Liga os campos [data-setting] da página. */
export function bindSettings() {
  document.querySelectorAll('[data-setting]').forEach((el) => {
    const k = el.dataset.setting;
    show(el, settings[k]);
    el.addEventListener(el.type === 'range' ? 'input' : 'change', () => setSetting(k, el.type === 'checkbox' ? el.checked : typeof DEFAULTS[k] === 'number' ? +el.value : el.value));
  });
}

/** Multiplicador dos efeitos de entidade na imagem. */
export const entityFx = () => (settings.reduceEntityFx ? 0.3 : 1);
