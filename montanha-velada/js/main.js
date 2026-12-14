// Ponto de entrada: gera a arte, toca a abertura e roda o laço único de animação.
import { applyPaper } from './paper.js';
import { applyPaintMask } from './paintmask.js';
import { mountLayers } from './mountains.js';
import { buildPagoda, buildPagodaSilhouettes, liftLanterns } from './pagoda.js';
import { buildFog } from './fog.js';
import { buildClouds } from './clouds.js';
import { buildSkyLanterns, buildMotes } from './lights.js';
import { buildWind, gust } from './wind.js';
import { buildWater } from './water.js';
import { buildSmoke } from './smoke.js';
import { initAudio } from './audio.js';
import { buildTrees } from './tree.js';
import { buildWanderers } from './wanderer.js';
import { buildBirds } from './birds.js';
import { buildBlight } from './blight.js';
import { buildInkLinks } from './inklink.js';
import { buildTitleCards } from './titlecard.js';
import { createFx } from './fx.js?v=20261214-mobile';
import { createParallax } from './parallax.js';
import { splitLetters, initReveal } from './reveal.js';
import { initSplash } from './splash.js';
import { initNav } from './nav.js';
import { playIntro } from './intro.js';
import { reduceMotion } from './rng.js';

const mobileLite = matchMedia('(pointer: coarse) and (max-width: 1024px), (max-width: 640px)').matches;
document.documentElement.classList.toggle('mv-mobile-lite', mobileLite);
if (!mobileLite) { applyPaper(); applyPaintMask(); }
if (mobileLite) document.querySelectorAll('.motes, .sky-lanterns, .green-smoke, .xiangyun').forEach((el) => {
  if (el.dataset.count) el.dataset.count = Math.max(2, Math.ceil(Number(el.dataset.count) * 0.52));
});
mountLayers();
buildTrees();
buildWanderers();
buildBirds(document.querySelector('.birds'), 6);
const pagoda = document.querySelector('svg[data-pagoda]');
if (pagoda) { buildPagoda(pagoda); liftLanterns(pagoda); }
buildPagodaSilhouettes();
buildFog();
buildClouds();
buildSkyLanterns();
buildMotes();
buildWind();
buildWater();
const setSmoke = buildSmoke();
initAudio(document.querySelector('.sound-btn'));
splitLetters();
buildTitleCards();

const parallax = createParallax();
const blightSvg = document.querySelector('svg[data-blight]');
if (blightSvg) {
  const blight = buildBlight(blightSvg, document.querySelector('.blight-glow'), setSmoke);
  parallax.watch(blightSvg.closest('.scene'), (p) => blight.update(p));
}
const links = buildInkLinks();

const nav = initNav(document.querySelector('.chapter-nav'));
const fx = createFx(document.getElementById('fx'), gust, mobileLite ? 1 : 2);
initSplash(document.getElementById('splashes'));

// Cenas longe da tela pausam as animações CSS (.off em css/layers.css): o navegador deixa de
// recalcular e repintar névoas, lanternas, ondas etc. que ninguém está vendo. A margem de meia
// tela faz tudo voltar a andar antes de aparecer.
const offscreen = new IntersectionObserver((entries) => {
  for (const e of entries) e.target.classList.toggle('off', !e.isIntersecting);
}, { rootMargin: '50% 0px' });
document.querySelectorAll('.scene, .ink-link').forEach((el) => offscreen.observe(el));

const still = reduceMotion();
const tick = () => { nav.setActive(parallax.update()); links.update(); };
let lastPaint = -Infinity;
function frame(now) {
  if (!document.hidden && !document.body.classList.contains('game-on') && (!mobileLite || now - lastPaint >= 31)) {
    lastPaint = now;
    // todas as leituras de layout primeiro, depois as escritas
    links.measure();
    fx.measure();
    tick();
    fx.step(now);
  }
  if (!still) requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
if (still) addEventListener('scroll', tick, { passive: true });

// "Experimente essa experiência": carrega o jogo só quando pedido
const launch = document.querySelector('.play-btn');
const launchLabel = launch?.textContent;
launch?.addEventListener('click', async () => {
  launch.disabled = true;
  try {
    const { startGame } = await import('./game/game.js?v=20261214-mobile');
    await startGame({ onExit: () => document.getElementById('epilogo')?.scrollIntoView({ behavior: 'instant' }) });
    launch.textContent = launchLabel;
  } catch (error) {
    console.error('Não foi possível abrir a jornada', error);
    launch.textContent = 'Não abriu. Tentar novamente';
    launch.focus({ preventScroll: true });
  } finally { launch.disabled = false; }
});

playIntro().then(() => {
  document.body.classList.add('ready');
  initReveal();
});
