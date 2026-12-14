// Arte do jogo: as MESMAS montanhas, névoas, templo e árvores da página (mesmos geradores),
// desenhadas uma vez como imagens para o canvas do jogo. loadArt() devolve { chave: Image }.
import { mountainSVG } from '../mountains.js';
import { MOUNTAINS, TREES } from '../presets.js';
import { buildTree } from '../tree.js';
import { buildPagoda } from '../pagoda.js';
import { fogURL } from '../fog.js';
import { roofPath } from '../roof.js';
import { rng, svgURL } from '../rng.js';
import { stroke, dab } from './brush.js';

const NS = 'http://www.w3.org/2000/svg';
const artCache = new Map();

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
    inner = inner.replace('fill="#26301f"', 'fill="#eea0b6" opacity=".62"')
      .replace(/ry="([\d.]+)"/g, (_, v) => `ry="${(+v * 1.7).toFixed(1)}"`);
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

export async function loadArt({ mobile = false } = {}) {
  if (artCache.has(mobile)) return artCache.get(mobile);
  const jobs = {};
  for (const key of Object.keys(MOUNTAINS)) jobs[key] = mountainSVG(MOUNTAINS[key]).url;
  for (const kind of ['soft', 'dense', 'dark', 'green']) jobs[`fog-${kind}`] = fogURL(kind);
  jobs.pine = treeURL(TREES['hero-pine']);
  jobs.deadTree = treeURL({ ...TREES['c4-dead'], wanderer: null, highlight: true });
  jobs.sakura = treeURL(SAKURA, true);
  jobs.sakura2 = treeURL({ ...SAKURA, seed: 21, len: 100, width: 18 }, true);
  jobs.pagoda = pagodaURL();
  jobs.skyline = skylineURL();
  jobs.pineDark = treeURL({ ...TREES['hero-pine'], seed: 8, len: 120, angle: -84, wind: 2 });
  const keys = Object.keys(jobs);
  const imgs = await Promise.all(keys.map((k) => load(jobs[k])));
  const art = Object.fromEntries(keys.map((k, i) => [k, imgs[i]]));
  // pintados em canvas e passados pelo filtro de tinta
  const painted = {
    'bamboo-far': [bambooLayer(3, { color: '#6f7a66', alpha: 0.55, n: 34, wMin: 6, wMax: 12, leaves: 0.6 }), { tile: 'mirror', displace: 5 }],
    'bamboo-mid': [bambooLayer(7, { color: '#34402b', alpha: 0.9, n: 22, wMin: 9, wMax: 17 }), { tile: 'mirror', displace: 6 }],
    'bamboo-near': [bambooLayer(12, { color: '#141a10', n: 4, wMin: 20, wMax: 30, h: 1000 }), { tile: 'mirror', displace: 8 }],
    'snow-far': [snowRange(5, { count: 11, hMin: 0.4, hMax: 0.9, alpha: 0.55, rock: '#8a8d92', shade: '#cdd2d7', line: 'rgba(60,62,66,.35)' }), { tile: 'mirror', displace: 10 }],
    'snow-mid': [snowRange(9, { count: 8, hMin: 0.35, hMax: 0.8, alpha: 0.9, rock: '#55575a', shade: '#b4bac0' }), { tile: 'mirror', displace: 10 }],
    'snow-near': [snowRange(13, { count: 6, hMin: 0.25, hMax: 0.6, h: 500, rock: '#2b2a29', shade: '#9fa6ad', line: 'rgba(16,13,10,.85)' }), { tile: 'mirror', displace: 12 }],
    'cloud-sun': [cloudBank(4, { top: '#fff6e6', bottom: '#eab48a', line: 'rgba(150, 90, 50, .4)' }), { tile: 'repeat', displace: 14, grain: 1, base: 0.6 }],
    'cloud-far': [cloudBank(8, { top: '#fbe6cc', bottom: '#e5a77e', line: 'rgba(150, 90, 50, .3)', n: 50, alpha: 0.85 }), { tile: 'repeat', displace: 14, grain: 1, base: 0.6 }],
    'cloud-day': [cloudBank(17, { top: '#fffdf6', bottom: '#e7dcc6', line: 'rgba(120, 100, 70, .35)' }), { tile: 'repeat', displace: 14, grain: 1, base: 0.6 }],
    'cloud-night': [cloudBank(23, { top: '#aeb6c4', bottom: '#4a5263', line: 'rgba(230, 235, 245, .25)', alpha: 0.7 }), { tile: 'repeat', displace: 14, grain: 1, base: 0.6 }],
    buddha: [buddha(), { displace: 7, grainFreq: '0.03 0.03', base: 0.6, grain: 1 }],
    gate: [gate(), { displace: 4, base: 0.72, grain: 0.9, grainFreq: '0.035 0.035' }],
    gateSnow: [gate({ snow: true }), { displace: 4, base: 0.72, grain: 0.9, grainFreq: '0.035 0.035' }],
    hall: [hall(), { displace: 4, base: 0.72, grain: 0.9, grainFreq: '0.035 0.035' }],
    bell: [bellTower(), { displace: 4, base: 0.72, grain: 0.9, grainFreq: '0.035 0.035' }],
    'hills-day': [foothills(31), { tile: 'mirror', displace: 7 }],
    'hills-warm': [foothills(37, { rock: '#4a3b2c', ink: '#1c150f', leaf: '#221a12' }), { tile: 'mirror', displace: 7 }],
    'hills-night': [foothills(41, { rock: '#1f2630', ink: '#0b0e12', leaf: '#0f140f', light: 'rgba(200,215,235,.3)' }), { tile: 'mirror', displace: 7 }],
    'hills-snow': [foothills(43, { snow: true, ink: '#2a2826', leaf: '#2a2b26' }), { tile: 'mirror', displace: 7 }],
    'hills-blight': [foothills(47, { rock: '#141810', ink: '#060705', leaf: '#0d120a', light: 'rgba(142,224,58,.25)' }), { tile: 'mirror', displace: 7 }],
    'ground-earth': [groundStrip(1), { tile: 'mirror', displace: 5, base: 0.75 }],
    'ground-dark': [groundStrip(2, { ink: '#070605', wash: ['#0c0a07', '#040302'], streak: 'rgba(142,224,58,.22)' }), { tile: 'mirror', displace: 5, base: 0.75 }],
    'ground-moss': [groundStrip(3, { ink: '#0a0d08', wash: ['#10140d', '#1a2015'], streak: 'rgba(200,215,230,.25)' }), { tile: 'mirror', displace: 5, base: 0.75 }],
    'ground-stone': [groundStrip(4, { ink: '#1b1814', wash: ['#2c2823', '#3b352d'], streak: 'rgba(244,234,208,.25)' }), { tile: 'mirror', displace: 5, base: 0.75 }],
    'ground-snow': [groundStrip(5, { snow: true }), { tile: 'mirror', displace: 5, base: 0.75 }],
  };
  const keys2 = Object.keys(painted);
  // Keep the painted originals on phones, avoiding 24 data-URLs and SVG turbulence filters.
  const inked = mobile ? keys2.map((k) => painted[k][0]) :
    await Promise.all(keys2.map((k, i) => inkify(painted[k][0], { seed: 3 + i * 7, ...painted[k][1] })));
  keys2.forEach((k, i) => { art[k] = inked[i]; });
  artCache.set(mobile, art);
  return art;
}

// ---------------------------------------------------------------------------
// Arte nova, pintada direto em canvas (uma vez só): bambuzal, cordilheira nevada, mar de
// nuvens, o Buda de pedra no penhasco, portal paifang, salão do mosteiro e o sino.
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };

// bambus: colmos com nós claros e tufos de folhas em pincelada
export function bambooLayer(seed, { w = 2400, h = 900, n = 26, color = '#1c2316', alpha = 1, wMin = 8, wMax = 22, leaves = 1 } = {}) {
  const rand = rng(seed);
  const [c, g] = canvas(w, h);
  g.globalAlpha = alpha;
  for (let i = 0; i < n; i++) {
    const x0 = (i + rand() * 0.8) / n * w, sw = wMin + rand() * (wMax - wMin), lean = (rand() - 0.5) * 0.12;
    const top = -40 - rand() * 120, bend = (rand() - 0.5) * 60;
    const at = (y) => x0 + lean * (h - y) + bend * Math.sin(((h - y) / h) * Math.PI * 0.5) ** 2;
    g.strokeStyle = color; g.lineCap = 'butt';
    let y = h + 10;
    while (y > top) {
      const seg = 70 + rand() * 50, y2 = Math.max(top, y - seg);
      g.lineWidth = sw * (0.85 + 0.15 * (y / h));
      g.beginPath(); g.moveTo(at(y), y); g.lineTo(at(y2 + 3), y2 + 3); g.stroke();
      // nó
      g.lineWidth = 2; g.strokeStyle = 'rgba(230, 225, 200, 0.35)';
      g.beginPath(); g.moveTo(at(y2) - sw * 0.55, y2 + 1); g.lineTo(at(y2) + sw * 0.55, y2 + 1); g.stroke();
      g.strokeStyle = color;
      // folhas saindo dos nós altos
      if (leaves && y2 < h * 0.75 && rand() < 0.55 * leaves) {
        const dir = rand() < 0.5 ? -1 : 1, k = 3 + Math.floor(rand() * 4);
        g.fillStyle = color;
        for (let j = 0; j < k; j++) {
          const lx = at(y2) + dir * (sw * 0.4 + j * 6), ly = y2 + j * 4, len = 40 + rand() * 40, a = dir * (0.4 + rand() * 0.9);
          g.save(); g.translate(lx, ly); g.rotate(a + (dir > 0 ? 0 : Math.PI));
          g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(len * 0.5, -len * 0.12, len, len * 0.1); g.quadraticCurveTo(len * 0.5, len * 0.1, 0, 0); g.fill();
          g.restore();
        }
      }
      y = y2;
    }
  }
  return c;
}

// cordilheira nevada: picos com ombros e cristas irregulares, neve em aguada clara, rocha
// exposta em pinceladas secas no lado da sombra e contorno de tinta que engrossa e afina
export function snowRange(seed, { w = 2400, h = 600, count = 9, hMin = 0.35, hMax = 0.85, rock = '#4a4846', snow = '#f4f2ec', shade = '#b9bcc0', alpha = 1, line = 'rgba(22,19,15,.7)' } = {}) {
  const rand = rng(seed);
  const [c, g] = canvas(w, h);
  g.globalAlpha = alpha;
  const peaks = [];
  for (let i = 0; i < count; i++) peaks.push({ x: (i + 0.2 + rand() * 0.6) / count * w, h: (hMin + rand() * (hMax - hMin)) * h, w: (0.7 + rand() * 0.8) * w / count });
  peaks.sort((a, b) => a.h - b.h);
  for (const p of peaks) {
    // perfil: cume levemente fora do centro, um ombro de cada lado, deslocamento do ponto médio
    const lx = p.x - p.w * (0.9 + rand() * 0.3), rx = p.x + p.w * (0.9 + rand() * 0.3);
    let pts = [[lx, h], [p.x - p.w * 0.45, h - p.h * (0.45 + rand() * 0.15)], [p.x - p.w * 0.12, h - p.h * (0.82 + rand() * 0.08)], [p.x, h - p.h],
      [p.x + p.w * 0.18, h - p.h * (0.78 + rand() * 0.1)], [p.x + p.w * 0.5, h - p.h * (0.4 + rand() * 0.2)], [rx, h]];
    for (let it = 0; it < 4; it++) {
      const out = [pts[0]];
      for (let i = 1; i < pts.length; i++) {
        const [ax, ay] = pts[i - 1], [bx, by] = pts[i];
        const d = Math.hypot(bx - ax, by - ay);
        out.push([(ax + bx) / 2 + (rand() - 0.5) * d * 0.2, (ay + by) / 2 + (rand() - 0.4) * d * (it < 2 ? 0.32 : 0.2)], [bx, by]);
      }
      pts = out;
    }
    const path = new Path2D();
    pts.forEach(([x, y], i) => (i ? path.lineTo(x, y) : path.moveTo(x, y)));
    path.closePath();
    const grd = g.createLinearGradient(0, h - p.h, 0, h);
    grd.addColorStop(0, snow); grd.addColorStop(0.55, snow); grd.addColorStop(1, 'rgba(244,242,236,0)');
    g.fillStyle = grd; g.fill(path);
    g.save(); g.clip(path);
    // lado da sombra em aguada
    const sh = g.createLinearGradient(p.x, 0, p.x + p.w, 0);
    sh.addColorStop(0, shade); sh.addColorStop(1, 'rgba(185,188,192,.15)');
    g.fillStyle = sh;
    g.beginPath(); g.moveTo(p.x, h - p.h); g.lineTo(rx + 20, h); g.lineTo(p.x + p.w * 0.05, h); g.closePath();
    g.globalAlpha = alpha * 0.75; g.fill(); g.globalAlpha = alpha;
    // rocha exposta: pinceladas que descem pelas ravinas, mais densas na sombra
    for (let i = 0; i < 22; i++) {
      const sideK = rand() < 0.7 ? 1 : -1;
      let x = p.x + sideK * rand() * p.w * 0.7, y = h - p.h + p.h * (0.06 + rand() * 0.45);
      const seg = [[x, y]];
      for (let j = 0; j < 4; j++) { x += sideK * (2 + rand() * 9); y += 16 + rand() * 26; seg.push([x, y]); }
      g.globalAlpha = alpha * (0.25 + rand() * 0.5);
      stroke(g, seg, 2 + rand() * 6, { taper: [0.2, 0.95], color: rock });
    }
    g.globalAlpha = alpha;
    g.restore();
    // contorno da crista num traço que engrossa no cume e some nos pés
    const crest = pts.slice(1, -1);
    stroke(g, crest, 4.5, { taper: [0.95, 0.95], color: line, width: (u) => 0.35 + Math.sin(Math.PI * u) ** 2 * 0.95 + 0.25 * Math.sin(u * 41) ** 2, steps: 2 });
  }
  // pé da cordilheira some na névoa
  const fog = g.createLinearGradient(0, h * 0.55, 0, h);
  fog.addColorStop(0, 'rgba(233,236,238,0)'); fog.addColorStop(1, 'rgba(233,236,238,.95)');
  g.globalCompositeOperation = 'destination-out';
  g.fillStyle = fog; g.fillRect(0, 0, w, h);
  return c;
}

// banco de nuvens em aguada: rolos fofos com topo claro e base morna; só algumas pinceladas
// afinando nas bordas de cima (nada de círculos fechados)
export function cloudBank(seed, { w = 2400, h = 420, top = '#fffaf0', bottom = '#e8c39a', line = 'rgba(120, 90, 60, .35)', n = 40, alpha = 1 } = {}) {
  const rand = rng(seed);
  const [c, g] = canvas(w, h);
  g.globalAlpha = alpha;
  const grd = g.createLinearGradient(0, h * 0.2, 0, h);
  grd.addColorStop(0, top); grd.addColorStop(1, bottom);
  const blobs = [];
  for (let i = 0; i < n; i++) {
    const x = (i / n) * w + rand() * 60, r = 50 + rand() * 90;
    blobs.push([x, h * 0.45 + rand() * h * 0.2 - r * 0.3, r]);
  }
  // emenda: copia as do começo para depois do fim e as do fim para antes do começo
  const head = blobs.slice(0, 4), tail = blobs.slice(-4);
  for (const b of head) blobs.push([b[0] + w, b[1], b[2]]);
  for (const b of tail) blobs.push([b[0] - w, b[1], b[2]]);
  const body = new Path2D();
  for (const [x, y, r] of blobs) { body.moveTo(x + r, y); body.ellipse(x, y, r, r * 0.82, 0, 0, Math.PI * 2); }
  body.rect(0, h * 0.62, w, h);
  g.fillStyle = grd; g.fill(body);
  // sombra morna na base de cada rolo
  g.save(); g.clip(body);
  for (const [x, y, r] of blobs) {
    const sh = g.createRadialGradient(x, y + r * 0.5, r * 0.2, x, y + r * 0.5, r * 1.1);
    sh.addColorStop(0, 'rgba(160, 110, 70, .16)'); sh.addColorStop(1, 'rgba(160, 110, 70, 0)');
    g.fillStyle = sh; g.fillRect(x - r * 1.2, y - r * 0.6, r * 2.4, r * 2.2);
  }
  g.restore();
  for (const [x, y, r] of blobs) {
    if (rand() < 0.45) continue;
    const a0 = Math.PI * (1.1 + rand() * 0.15), a1 = Math.PI * (1.7 + rand() * 0.2);
    const pts = [];
    for (let k = 0; k <= 6; k++) { const a = a0 + (a1 - a0) * (k / 6); pts.push([x + Math.cos(a) * r * 0.98, y + Math.sin(a) * r * 0.8]); }
    stroke(g, pts, 3 + rand() * 2.5, { taper: [0.9, 0.95], color: line });
  }
  return c;
}

// o Buda de pedra entalhado no penhasco, com auréola e nicho
export function buddha() {
  const [c, g] = canvas(1000, 1200);
  const rand = rng(91);
  // penhasco
  const cliff = new Path2D();
  cliff.moveTo(0, 1200); cliff.lineTo(40, 700); cliff.lineTo(120, 380); cliff.lineTo(260, 120); cliff.lineTo(420, 30); cliff.lineTo(620, 50);
  cliff.lineTo(780, 160); cliff.lineTo(900, 420); cliff.lineTo(960, 760); cliff.lineTo(1000, 1200); cliff.closePath();
  const cg = g.createLinearGradient(0, 0, 1000, 0);
  cg.addColorStop(0, '#3e372d'); cg.addColorStop(0.5, '#5c5244'); cg.addColorStop(1, '#2f2a23');
  g.fillStyle = cg; g.fill(cliff);
  g.save(); g.clip(cliff);
  g.strokeStyle = 'rgba(20,16,12,.5)'; g.lineCap = 'round';
  for (let i = 0; i < 60; i++) {
    let x = rand() * 1000, y = rand() * 1200; g.lineWidth = 1 + rand() * 4;
    g.beginPath(); g.moveTo(x, y);
    for (let j = 0; j < 5; j++) { x += (rand() - 0.5) * 30; y += 20 + rand() * 40; g.lineTo(x, y); }
    g.stroke();
  }
  // nicho
  g.fillStyle = '#1e1a15';
  g.beginPath(); g.moveTo(190, 1200); g.lineTo(190, 380); g.quadraticCurveTo(200, 150, 500, 130); g.quadraticCurveTo(800, 150, 810, 380); g.lineTo(810, 1200); g.fill();
  g.restore();
  // auréola
  const halo = g.createRadialGradient(500, 360, 40, 500, 360, 260);
  halo.addColorStop(0, 'rgba(242,195,24,.35)'); halo.addColorStop(0.7, 'rgba(242,195,24,.12)'); halo.addColorStop(1, 'rgba(242,195,24,0)');
  g.fillStyle = halo; g.beginPath(); g.arc(500, 360, 260, 0, Math.PI * 2); g.fill();
  g.strokeStyle = 'rgba(214,170,80,.5)'; g.lineWidth = 4;
  g.beginPath(); g.arc(500, 330, 150, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.arc(500, 560, 280, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
  // figura sentada
  const stone = g.createLinearGradient(260, 0, 740, 0);
  stone.addColorStop(0, '#8b7f6a'); stone.addColorStop(0.45, '#b3a68c'); stone.addColorStop(1, '#6d6352');
  g.fillStyle = stone;
  // pernas cruzadas e pedestal de lótus
  g.beginPath(); g.ellipse(500, 1010, 300, 80, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#6d6352';
  for (let i = 0; i < 9; i++) { const x = 230 + i * 68; g.beginPath(); g.moveTo(x - 36, 1110); g.quadraticCurveTo(x, 1010, x + 36, 1110); g.fill(); }
  g.fillStyle = stone;
  g.beginPath(); g.moveTo(240, 1000); g.quadraticCurveTo(500, 860, 760, 1000); g.quadraticCurveTo(500, 1070, 240, 1000); g.fill();
  // tronco e manto
  g.beginPath();
  g.moveTo(330, 960); g.quadraticCurveTo(300, 640, 380, 560); g.quadraticCurveTo(500, 520, 620, 560); g.quadraticCurveTo(700, 640, 670, 960); g.closePath(); g.fill();
  // mãos no colo
  g.fillStyle = '#c2b597'; g.beginPath(); g.ellipse(500, 900, 80, 30, 0, 0, Math.PI * 2); g.fill();
  // pescoço e cabeça com orelhas longas e ushnisha
  g.fillStyle = stone;
  g.fillRect(470, 480, 60, 80);
  g.beginPath(); g.ellipse(500, 400, 78, 96, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(424, 420, 14, 48, 0.08, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(576, 420, 14, 48, -0.08, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(500, 300, 46, 36, 0, 0, Math.PI * 2); g.fill();
  g.globalAlpha = 0.5;
  for (let i = 0; i < 9; i++) stroke(g, [[452 + i * 10, 284 + (i % 2) * 6], [458 + i * 10, 296], [452 + i * 10, 312]], 4, { taper: [0.6, 0.8], color: '#5a5040' });
  g.globalAlpha = 1;
  // rosto sereno: olhos fechados e sorriso
  const ink = 'rgba(40,32,24,.75)';
  stroke(g, [[452, 398], [470, 404], [486, 399]], 3.4, { taper: [0.8, 0.8], color: ink });
  stroke(g, [[514, 399], [530, 404], [548, 398]], 3.4, { taper: [0.8, 0.8], color: ink });
  stroke(g, [[488, 452], [500, 456], [512, 452]], 3, { taper: [0.8, 0.8], color: ink });
  stroke(g, [[500, 404], [497, 420], [494, 432]], 2.6, { taper: [0.6, 0.6], color: 'rgba(40,32,24,.4)' });
  stroke(g, [[440, 372], [470, 366], [492, 372]], 2.4, { taper: [0.8, 0.8], color: 'rgba(40,32,24,.4)' });
  stroke(g, [[508, 372], [530, 366], [560, 372]], 2.4, { taper: [0.8, 0.8], color: 'rgba(40,32,24,.4)' });
  dab(g, 500, 366, 4, 3.4, 0, 'rgba(184,50,42,.8)');
  // dobras do manto
  // dobras do manto: poucas, irregulares, caindo do ombro em diagonal
  const folds = [[[372, 590], [430, 660], [470, 760]], [[628, 580], [585, 650], [560, 735]], [[400, 720], [470, 790], [520, 860]], [[610, 700], [570, 780], [548, 850]], [[350, 840], [420, 880], [470, 900]]];
  for (const f of folds) stroke(g, f, 7, { taper: [0.85, 0.9], color: 'rgba(50,42,32,.45)' });
  // musgo e trepadeiras
  g.fillStyle = 'rgba(38,48,31,.85)';
  for (let i = 0; i < 40; i++) { const x = rand() < 0.5 ? 170 + rand() * 60 : 780 + rand() * 60, y = 300 + rand() * 800; g.beginPath(); g.ellipse(x, y, 6 + rand() * 18, 4 + rand() * 8, rand(), 0, Math.PI * 2); g.fill(); }
  return c;
}

// pinta um telhado de beiral curvo em aguada, com a borda do beiral num traço de pincel
function roofWash(g, cx, y, w, h, ink = '#1a1612', snow = false) {
  const p = new Path2D(roofPath(cx, y, w, h));
  const gr = g.createLinearGradient(0, y - h, 0, y + 8);
  gr.addColorStop(0, ink); gr.addColorStop(1, '#3a3128');
  g.fillStyle = gr; g.fill(p);
  // telhas: riscos verticais secos
  g.save(); g.clip(p);
  g.globalAlpha = 0.35;
  for (let x = cx - w / 2 - 20; x < cx + w / 2 + 20; x += 9) stroke(g, [[x, y - h * 0.5], [x, y + 6]], 2, { taper: [0.9, 0.4], color: '#0b0907', steps: 2 });
  g.globalAlpha = 1;
  if (snow) { g.fillStyle = 'rgba(246,244,238,.95)'; g.fillRect(cx - w, y - h - 10, w * 2, h * 0.55); }
  g.restore();
  const l = cx - w / 2 - 28, r = cx + w / 2 + 28;
  stroke(g, [[l, y - 18], [cx - w * 0.4, y + 6], [cx, y + 5], [cx + w * 0.4, y + 6], [r, y - 18]], 7, { taper: [0.9, 0.9], color: ink });
}
// coluna laqueada em aguada (mais clara no meio, como madeira pintada)
function pillar(g, x, y0, y1, w, color) {
  const gr = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
  gr.addColorStop(0, '#3a1810'); gr.addColorStop(0.45, color); gr.addColorStop(1, '#2a120c');
  g.fillStyle = gr;
  g.beginPath(); g.moveTo(x - w / 2, y0); g.lineTo(x + w / 2, y0); g.lineTo(x + w / 2 + 1.5, y1); g.lineTo(x - w / 2 - 1.5, y1); g.fill();
  stroke(g, [[x - w / 2, y0], [x - w / 2 - 1, y1]], 2.5, { taper: [0.5, 0.5], color: '#16130f', steps: 2 });
}
function beam(g, x0, x1, y, h, ink = '#1a1612') {
  stroke(g, [[x0, y + h / 2], [(x0 + x1) / 2, y + h / 2 + 1], [x1, y + h / 2]], h, { taper: [0.25, 0.25], color: ink });
}

// portal paifang de três vãos, colunas laqueadas e telhados de beiral curvo
export function gate({ snow = false } = {}) {
  const [c, g] = canvas(900, 760);
  const lac = '#8f3424';
  const cols = [120, 300, 600, 780];
  for (const x of cols) pillar(g, x, 300, 740, 30, lac);
  for (const x of cols) { stroke(g, [[x - 30, 744], [x, 742], [x + 30, 744]], 22, { taper: [0.3, 0.3], color: '#2a251d' }); }
  beam(g, 90, 810, 332, 22); beam(g, 280, 620, 252, 24); beam(g, 100, 330, 420, 16); beam(g, 570, 800, 420, 16);
  // placa central
  g.fillStyle = '#2a221a'; g.fillRect(382, 270, 136, 58);
  stroke(g, [[388, 276], [512, 276], [512, 322], [388, 322], [388, 276]], 2.6, { taper: [0, 0], color: '#b8912e', steps: 2 });
  g.fillStyle = '#d0a63a'; g.font = '700 34px "Noto Serif SC", serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('天門', 450, 299);
  roofWash(g, 450, 252, 360, 110, '#1a1612', snow);
  roofWash(g, 210, 332, 220, 70, '#1a1612', snow);
  roofWash(g, 690, 332, 220, 70, '#1a1612', snow);
  return c;
}

// salão do mosteiro: dois andares, beirais curvos, portas de treliça com luz quente
export function hall() {
  const [c, g] = canvas(1000, 720);
  // plataforma de pedra em degraus
  for (let i = 0; i < 4; i++) {
    const y = 660 - i * 14, x0 = 60 + i * 14, x1 = 940 - i * 14;
    g.fillStyle = i % 2 ? '#2e2820' : '#26211a';
    g.fillRect(x0, y, x1 - x0, 14 + (i === 0 ? 46 : 0));
    stroke(g, [[x0, y], [x1, y]], 2, { taper: [0.6, 0.6], color: 'rgba(240,230,205,.22)', steps: 2 });
  }
  // parede e portas de treliça com luz quente filtrada pelo papel
  const wall = g.createLinearGradient(0, 420, 0, 618);
  wall.addColorStop(0, '#2b241c'); wall.addColorStop(1, '#3d3429');
  g.fillStyle = wall; g.fillRect(150, 420, 700, 198);
  for (let i = 0; i < 5; i++) {
    const x = 186 + i * 136;
    const lg = g.createLinearGradient(0, 445, 0, 605);
    lg.addColorStop(0, 'rgba(236, 200, 128, .85)'); lg.addColorStop(1, 'rgba(190, 132, 62, .8)');
    g.fillStyle = lg; g.fillRect(x, 445, 100, 160);
    g.globalAlpha = 0.7;
    for (let k = 1; k < 5; k++) stroke(g, [[x + k * 20, 445], [x + k * 20, 605]], 2.2, { taper: [0.2, 0.2], color: '#2a1f14', steps: 2 });
    for (let k = 1; k < 8; k++) stroke(g, [[x, 445 + k * 20], [x + 100, 445 + k * 20]], 1.8, { taper: [0.2, 0.2], color: '#2a1f14', steps: 2 });
    g.globalAlpha = 1;
  }
  for (let i = 0; i < 6; i++) pillar(g, 169 + i * 136, 420, 618, 18, '#7a2a1c');
  roofWash(g, 500, 420, 760, 150);
  g.fillStyle = '#2f281f'; g.fillRect(310, 236, 380, 104);
  for (let i = 0; i < 4; i++) pillar(g, 327 + i * 116, 236, 340, 13, '#7a2a1c');
  roofWash(g, 500, 240, 440, 150);
  stroke(g, [[500, 96], [500, 48]], 6, { taper: [0.2, 0.6], color: '#9c7a32', steps: 2 });
  dab(g, 500, 40, 8, 10, Math.PI / 2, '#9c7a32');
  return c;
}

// pavilhão do sino de bronze
export function bellTower() {
  const [c, g] = canvas(420, 520);
  pillar(g, 79, 150, 506, 18, '#3a2a1c'); pillar(g, 341, 150, 506, 18, '#3a2a1c');
  beam(g, 60, 360, 162, 16);
  roofWash(g, 210, 150, 300, 110);
  stroke(g, [[210, 172], [210, 214]], 4, { taper: [0.2, 0.2], color: '#3a3128', steps: 2 });
  const b = g.createLinearGradient(140, 0, 280, 0);
  b.addColorStop(0, '#3f2c16'); b.addColorStop(0.45, '#8f6c34'); b.addColorStop(1, '#33240f');
  g.fillStyle = b;
  g.beginPath(); g.moveTo(170, 214); g.quadraticCurveTo(150, 230, 148, 360); g.quadraticCurveTo(210, 368, 272, 360); g.quadraticCurveTo(270, 230, 250, 214); g.closePath(); g.fill();
  g.globalAlpha = 0.5;
  for (let k = 0; k < 3; k++) stroke(g, [[152, 252 + k * 34], [210, 256 + k * 34], [268, 252 + k * 34]], 2.2, { taper: [0.5, 0.5], color: '#1e150a' });
  stroke(g, [[166, 230], [160, 300], [158, 350]], 3, { taper: [0.8, 0.8], color: 'rgba(240,210,150,.7)' });
  g.globalAlpha = 1;
  stroke(g, [[148, 360], [210, 364], [272, 360]], 6, { taper: [0.3, 0.3], color: '#2a1e0e' });
  // tronco que bate no sino
  stroke(g, [[290, 177], [298, 280]], 2, { taper: [0, 0], color: '#2b2118', steps: 2 });
  stroke(g, [[378, 177], [384, 280]], 2, { taper: [0, 0], color: '#2b2118', steps: 2 });
  stroke(g, [[286, 288], [396, 288]], 15, { taper: [0.15, 0.15], color: '#4a3a28', steps: 2 });
  stroke(g, [[40, 510], [210, 508], [380, 510]], 20, { taper: [0.2, 0.2], color: '#2b251d' });
  return c;
}

// faixa de rochas, arbustos e capim ao pé do caminho: aguada + texturas de pincel (cun)
// e folhagem em pontos "mi" — é o que assenta o chão nas montanhas lá atrás
export function foothills(seed, { w = 2400, h = 240, rock = '#3a3228', ink = '#14110d', light = 'rgba(244,234,208,.35)', leaf = '#1a1a12', snow = false } = {}) {
  const rand = rng(seed);
  const [c, g] = canvas(w, h);
  const base = h - 10;
  for (let i = 0; i < 26; i++) {
    const x = (i / 26) * w + rand() * 60, rw = 50 + rand() * 120, rh = 30 + rand() * 90;
    if (rand() < 0.3) continue;
    // rocha: silhueta irregular, mais escura em um lado
    const pts = [[x - rw / 2, base]];
    const k = 7;
    for (let j = 1; j < k; j++) {
      const u = j / k;
      pts.push([x - rw / 2 + u * rw + (rand() - 0.5) * 10, base - Math.sin(Math.PI * u) ** 0.7 * rh * (0.8 + rand() * 0.3)]);
    }
    pts.push([x + rw / 2, base]);
    const p = new Path2D();
    pts.forEach(([px, py], j) => (j ? p.lineTo(px, py) : p.moveTo(px, py)));
    p.closePath();
    const gr = g.createLinearGradient(x - rw / 2, 0, x + rw / 2, 0);
    gr.addColorStop(0, snow ? '#f4f2ec' : rock); gr.addColorStop(0.6, snow ? '#e6e8ea' : rock); gr.addColorStop(1, snow ? '#aab2ba' : ink);
    g.fillStyle = gr; g.fill(p);
    g.save(); g.clip(p);
    g.globalAlpha = 0.5;
    for (let j = 0; j < 8; j++) {
      const sx = x - rw * 0.3 + rand() * rw * 0.7, sy = base - rh * (0.2 + rand() * 0.7);
      stroke(g, [[sx, sy], [sx + 4 + rand() * 6, sy + 10 + rand() * 18]], 2 + rand() * 3, { taper: [0.3, 0.9], color: ink });
    }
    g.globalAlpha = 1;
    g.restore();
    stroke(g, pts.slice(0, -1), 3.4, { taper: [0.9, 0.6], color: ink });
    if (!snow) stroke(g, pts.slice(1, 4), 1.6, { taper: [0.8, 0.8], color: light });
    else stroke(g, pts.slice(1, -1).map(([a, b]) => [a, b + 3]), 7, { taper: [0.9, 0.9], color: '#fbfaf6' });
  }
  // arbustos em pontos de folhagem
  for (let i = 0; i < 30; i++) {
    const x = rand() * w, y = base - rand() * 20, r = 14 + rand() * 26;
    for (let j = 0; j < 22; j++) {
      const a = rand() * Math.PI, d = rand() * r;
      dab(g, x + Math.cos(a) * d * 1.4, y - Math.sin(a) * d, 4 + rand() * 4, 1.8 + rand() * 1.5, (rand() - 0.5) * 0.4, leaf);
    }
  }
  // capim em pinceladas finas
  for (let i = 0; i < 90; i++) {
    const x = rand() * w, hh = 12 + rand() * 30, lean = (rand() - 0.5) * 16;
    stroke(g, [[x, base + 2], [x + lean * 0.4, base - hh * 0.6], [x + lean, base - hh]], 2.6, { taper: [0.1, 1], color: leaf });
  }
  g.fillStyle = snow ? '#eef0f0' : ink;
  g.fillRect(0, base - 2, w, h - base + 2);
  return c;
}

// faixa do chão: pincelada grossa no topo, aguada por baixo, riscos secos de cerdas
export function groundStrip(seed, { w = 1600, h = 150, ink = '#16120d', wash = ['#221d16', '#2c261d'], streak = 'rgba(244,234,208,.3)', snow = false } = {}) {
  const rand = rng(seed);
  const [c, g] = canvas(w, h);
  const top = 14;
  const gr = g.createLinearGradient(0, top, 0, h);
  gr.addColorStop(0, wash[0]); gr.addColorStop(1, wash[1]);
  g.fillStyle = gr; g.fillRect(0, top + 4, w, h);
  // topo: uma pincelada só, cheia, com a borda viva
  const pts = [];
  for (let x = -40; x <= w + 40; x += 80) pts.push([x, top + 6 + Math.sin(x * 0.011) * 2 + (rand() - 0.5) * 3]);
  pts[pts.length - 1][1] = pts[0][1];
  stroke(g, pts, 16, { taper: [0, 0], color: snow ? 'rgba(30,26,20,.85)' : ink, width: (u) => 0.75 + 0.35 * Math.sin(u * 37) ** 2 });
  if (snow) { g.fillStyle = '#f2f3f1'; g.fillRect(0, top + 10, w, h); }
  // riscos de pincel seco no corpo do chão
  for (let i = 0; i < 60; i++) {
    const x = rand() * w, y = top + 18 + rand() * (h - 30), len = 40 + rand() * 160;
    g.globalAlpha = 0.25 + rand() * 0.4;
    stroke(g, [[x, y], [x + len * 0.5, y + (rand() - 0.5) * 4], [x + len, y + (rand() - 0.5) * 6]], 1.5 + rand() * 3, { taper: [0.7, 0.9], color: snow ? 'rgba(120,135,150,.6)' : streak });
  }
  g.globalAlpha = 1;
  return c;
}

// passa a arte pintada em canvas pelo mesmo filtro de tinta das montanhas da página:
// bordas comidas pelo papel e textura de pincel seco
export function inkify(cv, { displace = 6, freq = '0.02 0.035', grain = 1.4, base = 0.35, seed = 3, grainFreq = '0.05 0.012', tile = null } = {}) {
  const w = cv.width, h = cv.height, url = cv.toDataURL();
  // faixas que se repetem: os vizinhos entram no filtro para a borda não ficar vazada
  // (mirror = vizinho espelhado, como em drawRepeat; repeat = cópia igual, como nas nuvens que andam)
  const side = tile === 'mirror'
    ? `<image href="${url}" width="${w}" height="${h}" transform="translate(0 0) scale(-1 1)"/><image href="${url}" width="${w}" height="${h}" transform="translate(${w * 2} 0) scale(-1 1)"/>`
    : tile === 'repeat' ? `<image href="${url}" x="${-w}" width="${w}" height="${h}"/><image href="${url}" x="${w}" width="${w}" height="${h}"/>` : '';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>
<filter id="f" filterUnits="userSpaceOnUse" x="-60" y="-60" width="${w + 120}" height="${h + 120}" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="3" seed="${seed}" result="n"/>
<feDisplacementMap in="SourceGraphic" in2="n" scale="${displace}" xChannelSelector="R" yChannelSelector="G" result="d"/>
<feTurbulence type="fractalNoise" baseFrequency="${grainFreq}" numOctaves="3" seed="${seed + 1}" result="t"/>
<feColorMatrix in="t" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 ${grain} ${base}" result="ta"/>
<feComposite in="d" in2="ta" operator="in"/></filter></defs>
<g filter="url(#f)"><image href="${url}" width="${w}" height="${h}"/>${side}</g></svg>`;
  return load(svgURL(svg)).then((img) => img ?? cv);
}
