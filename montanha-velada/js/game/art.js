// Arte do jogo: as MESMAS montanhas, névoas, templo e árvores da página (mesmos geradores),
// desenhadas uma vez como imagens para o canvas do jogo. loadArt() devolve { chave: Image }.
import { mountainSVG } from '../mountains.js';
import { MOUNTAINS, TREES } from '../presets.js';
import { buildTree } from '../tree.js';
import { buildPagoda } from '../pagoda.js';
import { fogURL } from '../fog.js';
import { roofPath } from '../roof.js';
import { rng, svgURL } from '../rng.js';

const NS = 'http://www.w3.org/2000/svg';
let art = null;

const load = (url) => new Promise((res) => {
  const i = new Image();
  i.onload = () => res(i);
  i.onerror = () => res(null);
  i.src = url;
});

// o SVG solto precisa levar junto o filtro de traço áspero que mora no index.html
function standalone(inner, viewBox) {
  const [, , w, h] = viewBox.split(/[\s,]+/).map(Number);
  const rough = document.getElementById('f-rough')?.outerHTML ?? '';
  return svgURL(`<svg xmlns="${NS}" viewBox="${viewBox}" width="${w}" height="${h}"><defs>${rough}</defs>${inner}</svg>`);
}

function treeURL(o, blossom) {
  const svg = document.createElementNS(NS, 'svg');
  buildTree(svg, o);
  let inner = svg.innerHTML;
  // cerejeira: a folhagem vira nuvens de flor rosa
  if (blossom) {
    inner = inner.replace('fill="#26301f"', 'fill="#f1a9bf" opacity=".9"')
      .replace(/ry="([\d.]+)"/g, (_, v) => `ry="${(+v * 2.6).toFixed(1)}"`);
  }
  return standalone(inner, svg.getAttribute('viewBox'));
}

function pagodaURL() {
  const svg = document.createElementNS(NS, 'svg');
  buildPagoda(svg);
  return standalone(svg.innerHTML, '0 0 1000 1100');
}

// silhueta da cidade do sonho (capítulo III), com janelas acesas
function skylineURL() {
  const rand = rng(77);
  const W = 2400, H = 500;
  let out = '', wins = '';
  for (let x = -20; x < W + 20;) {
    const w = 40 + rand() * 90, h = 90 + rand() * 230, top = H - h, cx = x + w / 2;
    out += `<path d="M${x},${H} L${x},${top} L${x + w},${top} L${x + w},${H} Z"/>`;
    if (rand() < 0.6) out += `<path d="${roofPath(cx, top + 4, w * 1.15, 28 + rand() * 20)}"/>`;
    else out += `<path d="M${x + w * 0.3},${top} L${cx},${top - 60 - rand() * 80} L${x + w * 0.7},${top} Z"/>`;
    for (let k = 0; k < Math.floor(rand() * 4); k++) {
      wins += `<rect x="${(x + 8 + rand() * (w - 24)).toFixed(0)}" y="${(top + 20 + rand() * Math.min(120, h - 50)).toFixed(0)}" width="10" height="14" rx="2"/>`;
    }
    x += w - 4 + rand() * 18;
  }
  return standalone(`<g fill="#0b0907" filter="url(#f-rough)">${out}</g><g fill="#f2c318" opacity=".85">${wins}</g>`, `0 0 ${W} ${H}`);
}

const SAKURA = {
  seed: 14, viewBox: '0 0 800 700', x: 400, y: 690, len: 120, angle: -90, width: 24, depth: 6,
  spread: 36, shrink: 0.76, taper: 0.66, wind: 3, foliage: true, step: 0.2,
};

export async function loadArt() {
  if (art) return art;
  const jobs = {};
  for (const key of Object.keys(MOUNTAINS)) jobs[key] = mountainSVG(MOUNTAINS[key]).url;
  for (const kind of ['soft', 'dense', 'dark', 'green']) jobs[`fog-${kind}`] = fogURL(kind);
  jobs.pine = treeURL(TREES['hero-pine']);
  jobs.deadTree = treeURL({ ...TREES['c4-dead'], wanderer: null, highlight: true });
  jobs.sakura = treeURL(SAKURA, true);
  jobs.sakura2 = treeURL({ ...SAKURA, seed: 21, len: 100, width: 18 }, true);
  jobs.pagoda = pagodaURL();
  jobs.skyline = skylineURL();
  const keys = Object.keys(jobs);
  const imgs = await Promise.all(keys.map((k) => load(jobs[k])));
  art = Object.fromEntries(keys.map((k, i) => [k, imgs[i]]));
  return art;
}
