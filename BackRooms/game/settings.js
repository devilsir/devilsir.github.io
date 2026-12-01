// =============================================================================
// game/settings.js — Preferências do jogador (salvas no localStorage, fora dos saves).
//   reduceEntityFx  (padrão: LIGADO) suaviza os efeitos visuais das entidades:
//                   interferência/estática na imagem, cintilar da lanterna e tremor.
// Checkboxes com data-setting="<chave>" no menu e na pausa ficam sincronizadas.
// =============================================================================
const KEY = 'backrooms.settings';
const DEFAULTS = { reduceEntityFx: true };

export const settings = { ...DEFAULTS };
try {
  Object.assign(settings, JSON.parse(localStorage.getItem(KEY) || '{}'));
} catch (e) {
  /* localStorage indisponível */
}

export function setSetting(k, v) {
  settings[k] = v;
  try {
    localStorage.setItem(KEY, JSON.stringify(settings));
  } catch (e) {
    /* sem armazenamento */
  }
  document.querySelectorAll(`[data-setting="${k}"]`).forEach((el) => (el.checked = !!v));
}

/** Liga os checkboxes [data-setting] da página. */
export function bindSettings() {
  document.querySelectorAll('[data-setting]').forEach((el) => {
    el.checked = !!settings[el.dataset.setting];
    el.addEventListener('change', () => setSetting(el.dataset.setting, el.checked));
  });
}

/** Multiplicador dos efeitos de entidade na imagem. */
export const entityFx = () => (settings.reduceEntityFx ? 0.3 : 1);
