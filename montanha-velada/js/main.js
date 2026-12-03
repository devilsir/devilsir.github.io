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
import { createFx } from './fx.js';
import { createParallax } from './parallax.js';
import { splitLetters, initReveal } from './reveal.js';
import { initSplash } from './splash.js';
import { initNav } from './nav.js';
import { playIntro } from './intro.js';
import { reduceMotion } from './rng.js';

applyPaper();
applyPaintMask();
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
const fx = createFx(document.getElementById('fx'), gust);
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
function frame(now) {
  if (!document.body.classList.contains('game-on')) {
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
document.querySelector('.play-btn')?.addEventListener('click', () => {
  import('./game/game.js').then((m) => m.startGame({
    onExit: () => document.getElementById('epilogo')?.scrollIntoView({ behavior: 'instant' }),
  }));
});

playIntro().then(() => {
  document.body.classList.add('ready');
  initReveal();
});
