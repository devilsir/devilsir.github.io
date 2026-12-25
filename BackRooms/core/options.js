// =============================================================================
// core/options.js — Painel "Opções" (menu, pausa) e aplicação das preferências:
// volumes, sensibilidade, inverter eixo Y, campo de visão, brilho, balanço da
// câmera, clarões, qualidade, resolução dinâmica e contador de FPS.
// Os valores moram em game/settings.js (localStorage); aqui eles viram efeito.
// Opção nova: um padrão em settings.js, um campo com data-setting em index.html
// e, se precisar agir na hora, uma linha em APPLY.
// =============================================================================
import { game } from './context.js';
import { renderer, controls, camera, setupQuality, QUALITY } from './renderer.js';
import { rt, $ } from './runtime.js';
import { LIGHT_RANGE } from '../game/level/index.js';
import { settings, setSetting, qualityKey, onSetting, resetSettings } from '../game/settings.js';

const volumes = () => game.audio.setVolumes?.({ master: settings.volMaster, ambience: settings.volAmbience, effects: settings.volEffects, voices: settings.volVoices });

const APPLY = {
  volMaster: volumes,
  volAmbience: volumes,
  volEffects: volumes,
  volVoices: volumes,
  sensitivity: (v) => (controls.pointerSpeed = 0.9 * v),
  fov: (v) => {
    if (rt.state === 'intro') return; // a introdução cuida da própria câmera
    camera.fov = v;
    camera.updateProjectionMatrix();
  },
  brightness: () => game.applyExposure(),
  quality: (v) => {
    document.querySelectorAll('[data-quality]').forEach((b) => b.classList.toggle('active', b.dataset.quality === v));
    // no menu, a troca acontece ao começar/carregar (flow.resetSystems)
    if (rt.state === 'menu' || game.quality.key === qualityKey()) return;
    applyQuality();
    game.toast('As texturas do próximo nível já virão na nova qualidade.', 3);
  },
  dynRes: (v) => !v && setScale(1),
  showFps: (v) => {
    game.creative.showFps = v;
    $('fps').classList.toggle('show', v);
  },
  flashes: () => document.body.classList.toggle('no-flash', !settings.flashes),
};

/** Troca o preset no meio da partida. */
function applyQuality() {
  scale = 1;
  setupQuality(game, qualityKey());
  game.applyExposure();
  if (game.world.current) game.atmosphere.onLevelLoad(game.world.current, true);
  for (const l of game.poolLights) {
    const b = game.world.current?.biome.lights;
    if (b) (l.decay = b.decay), (l.distance = b.distance * LIGHT_RANGE);
  }
}

/** Reaplica tudo (início do jogo, partida nova). */
export function applySettings() {
  for (const [k, fn] of Object.entries(APPLY)) if (k !== 'quality') fn(settings[k]);
}

export function openOptions() {
  $('options').classList.add('show');
}
export function closeOptions() {
  $('options').classList.remove('show');
}
export const optionsOpen = () => $('options').classList.contains('show');

export function bindOptions() {
  onSetting((k, v) => APPLY[k]?.(v));
  APPLY.quality(settings.quality);
  document.querySelectorAll('[data-options]').forEach((b) => b.addEventListener('click', openOptions));
  $('options').addEventListener('click', (e) => {
    if (e.target.id === 'options' || e.target.closest('[data-options-close]')) closeOptions();
    if (e.target.closest('[data-options-reset]')) resetSettings();
  });
  // inverter Y: o PointerLockControls lê movementY do evento; troca o sinal antes dele
  document.addEventListener(
    'mousemove',
    (e) => {
      if (settings.invertY && document.pointerLockElement) Object.defineProperty(e, 'movementY', { value: -e.movementY });
    },
    { capture: true }
  );
  applySettings();
}

// ---------------------------------------------------------------------------
// Resolução dinâmica: baixa a nitidez quando os quadros caem e devolve depois
// ---------------------------------------------------------------------------
let scale = 1;
let accT = 0;
let accN = 0;
let good = 0;
let patience = 6; // s estáveis antes de subir (dobra se subir der errado)
let slow = 0; // s seguidos abaixo de 32 quadros (qualidade automática)
let here = null;
let calm = 0; // s de folga depois de trocar de nível
const LOWER = { high: 'medium', medium: 'low' };
const NAMES = { medium: 'média', low: 'baixa' };

function setScale(s) {
  if (s === scale || !game.postfx) return;
  scale = s;
  const pr = QUALITY[game.quality.key].pixelRatio * s;
  renderer.setPixelRatio(pr);

  game.postfx.setSize(window.innerWidth, window.innerHeight);
}

/** Chamado a cada quadro com o tempo real (sem o limite da simulação). */
export function updateDynamicResolution(dt) {
  if (rt.state !== 'playing' || dt > 0.25) {
    accT = accN = 0;
    return;
  }
  if (here !== game.world.current) {
    here = game.world.current;
    calm = 3; // o primeiro instante de um nível sempre engasga
  }
  accT += dt;
  accN++;
  if (accT < 1) return;
  const fps = accN / accT;
  accT = accN = 0;
  if (calm > 0) return void calm--;
  const auto = settings.quality === 'auto' && LOWER[settings.autoQ];
  slow = fps < 32 ? slow + 1 : Math.max(0, slow - 1);
  if (auto && slow >= 4) {
    // a placa não acompanha: menos efeitos rende mais do que uma imagem borrada
    slow = 0;
    calm = 3;
    setSetting('autoQ', LOWER[settings.autoQ]);
    applyQuality();
    game.toast(`Imagem ajustada à sua placa de vídeo: qualidade ${NAMES[settings.autoQ]}. Dá para mudar em Opções.`, 5);
    return;
  }
  if (!settings.dynRes) return;
  if (fps < 42 && scale > (auto ? 0.8 : 0.5)) {
    if (good < 0) patience = Math.min(60, patience * 2); // tinha acabado de subir
    good = 0;
    setScale(Math.max(0.5, scale * 0.85));
  } else if (fps > 56 && scale < 1) {
    if (++good >= patience) {
      good = -3;
      setScale(Math.min(1, scale / 0.85));
    }
  } else good = Math.min(0, good + 1);
}
