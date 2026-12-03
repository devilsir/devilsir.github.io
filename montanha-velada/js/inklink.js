// A pincelada que LIGA as cenas: um traço enorme de tinta preta com núcleo branco que
// serpenteia em zigue-zague entre um capítulo e o próximo e se pinta conforme a rolagem.
// Técnica: o traço (já com textura de pincel seco) é desenhado UMA vez como <image>;
// uma máscara com stroke-dashoffset ao longo da linha central revela o traço aos poucos,
// com inércia (segue a rolagem suavemente) e ponta afinando como um pincel.
import { rng, noise1D, clamp, svgURL } from './rng.js';

const NS = 'http://www.w3.org/2000/svg';
const f1 = (v) => v.toFixed(1);

function catmull(pts) {
  let d = `M${f1(pts[0][0])},${f1(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${f1(c1[0])},${f1(c1[1])} ${f1(c2[0])},${f1(c2[1])} ${f1(p2[0])},${f1(p2[1])}`;
  }
  return d;
}

function brushFilter(seed, streak) {
  return `<filter id="d" x="-5%" y="-5%" width="110%" height="110%">
    <feTurbulence type="fractalNoise" baseFrequency="0.008 0.13" numOctaves="3" seed="${seed}" result="s"/>
    <feColorMatrix in="s" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 ${streak}" result="m"/>
    <feTurbulence type="fractalNoise" baseFrequency="0.025" numOctaves="2" seed="${seed + 3}" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="12" xChannelSelector="R" yChannelSelector="G" result="g"/>
    <feComposite in="g" in2="m" operator="in"/>
  </filter>`;
}

// O traço (com filtros de turbulência e desfoque) é fixo; só a máscara anda. Como <image> SVG, o
// navegador refaz os filtros a cada quadro em que a máscara muda. Por isso, depois de montado, ele é
// rasterizado UMA vez num bitmap do tamanho exato que ocupa na tela (x devicePixelRatio): mesmo desenho,
// sem refazer filtros. Um de cada vez, em tempo ocioso, para não travar a abertura nem a rolagem.
let bakeQueue = Promise.resolve();
const idle = () => new Promise((r) => (window.requestIdleCallback ? requestIdleCallback(r, { timeout: 2000 }) : setTimeout(r, 60)));
function bake(url, w, h) {
  const job = bakeQueue.then(idle).then(async () => {
    const dpr = devicePixelRatio || 1;
    const img = new Image();
    img.src = url;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = Math.ceil(w * dpr);
    c.height = Math.ceil(h * dpr);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const blob = await new Promise((r) => c.toBlob(r));
    return blob ? URL.createObjectURL(blob) : null;
  });
  bakeQueue = job.catch(() => {});
  return job.catch(() => null);
}

function makeLink(el, index) {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('aria-hidden', 'true');
  el.append(svg);
  const seed = +el.dataset.seed || index + 1;
  let masks = [], last = -1, gen = 0, baked = [];

  function build() {
    const w = el.clientWidth, h = el.clientHeight;
    if (!w || !h) return;
    const my = ++gen;
    const rand = rng(seed);
    const nEdge = noise1D(rand), nCore = noise1D(rand), nPress = noise1D(rand);
    const dir = rand() < 0.5 ? 1 : -1;
    const near = dir > 0 ? 0.86 : 0.14, far = 1 - near;

    // Linha central: entra por um lado, vai e volta (zigue-zague arredondado) e sai pelo outro
    const pts = [[dir > 0 ? -0.14 * w : 1.14 * w, h * 0.05]];
    const lanes = 3;
    for (let k = 0; k < lanes; k++) {
      const side = k % 2 === 0 ? near : far;
      pts.push([(side + (rand() - 0.5) * 0.08) * w, h * (0.2 + k * 0.27 + (rand() - 0.5) * 0.05)]);
    }
    pts.push([(lanes % 2 === 0 ? near : far) > 0.5 ? 1.14 * w : -0.14 * w, h * 0.96]);
    const center = catmull(pts);

    const tmp = document.createElementNS(NS, 'path');
    tmp.setAttribute('d', center);
    svg.append(tmp);
    const L = tmp.getTotalLength();
    const N = 240, C = [];
    for (let i = 0; i <= N; i++) { const p = tmp.getPointAtLength((L * i) / N); C.push([p.x, p.y]); }
    tmp.remove();

    const maxW = Math.min(120, h * 0.13, w * 0.08); // mais fino em telas estreitas
    const blackTop = [], blackBot = [], whiteTop = [], whiteBot = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const a = C[Math.max(0, i - 1)], b = C[Math.min(N, i + 1)];
      const dx = b[0] - a[0], dy = b[1] - a[1], dl = Math.hypot(dx, dy) || 1;
      const nx = -dy / dl, ny = dx / dl;
      // pressão do pincel: entra forte, pulsa, e solta no fim
      const env = Math.min(1, u * 14) * (0.72 + 0.28 * nPress(u * 6)) * (1 - 0.6 * u * u);
      const t = maxW * env * (0.92 + nEdge(u * 30) * 0.16);
      const [cx, cy] = C[i];
      blackTop.push([cx + nx * t / 2, cy + ny * t / 2]);
      blackBot.push([cx - nx * t / 2, cy - ny * t / 2]);
      // núcleo branco: deslocado para um lado, aparece em trechos (como o reflexo do vídeo)
      const core = t * 0.42 * clamp((nCore(u * 5) - 0.28) * 2.6) * Math.min(1, u * 10);
      const off = -t * 0.14;
      whiteTop.push([cx + nx * (off + core / 2), cy + ny * (off + core / 2)]);
      whiteBot.push([cx + nx * (off - core / 2), cy + ny * (off - core / 2)]);
    }
    const poly = (top, bot) => 'M' + top.map((p) => `${f1(p[0])},${f1(p[1])}`).join(' L') +
      ' L' + bot.slice().reverse().map((p) => `${f1(p[0])},${f1(p[1])}`).join(' L') + ' Z';

    let drops = '';
    for (let i = 0; i < 30; i++) {
      const k = Math.floor(rand() * N), [cx, cy] = C[k];
      const side = rand() < 0.5 ? -1 : 1, dist = maxW * 0.55 + rand() * 70;
      const ang = rand() * Math.PI * 2;
      const r = (1.5 + rand() * 4.5) * (rand() < 0.15 ? 2.2 : 1);
      drops += `<circle cx="${f1(cx + Math.cos(ang) * dist * side)}" cy="${f1(cy + Math.sin(ang) * dist * 0.6)}" r="${f1(r)}"/>`;
    }

    const head = `<svg xmlns="${NS}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">`;
    // aguada: a tinta "sangra" no papel em volta do traço (halo cinza, desfocado)
    const bleed = `<filter id="b" x="-10%" y="-20%" width="120%" height="140%"><feGaussianBlur stdDeviation="${f1(maxW * 0.16)}"/></filter>`;
    const black = svgURL(`${head}<defs>${brushFilter(seed * 7, '2.2 -0.2')}${bleed}</defs>` +
      `<path d="${poly(blackTop, blackBot)}" fill="#3a3128" fill-opacity=".22" stroke="#3a3128" stroke-opacity=".22" stroke-width="${f1(maxW * 0.35)}" filter="url(#b)"/>` +
      `<g filter="url(#d)" fill="#100d0a"><path d="${poly(blackTop, blackBot)}"/>${drops}</g></svg>`);
    const white = svgURL(`${head}<defs>${brushFilter(seed * 7 + 1, '2.8 -0.7')}</defs><g filter="url(#d)" fill="#f7f2e6"><path d="${poly(whiteTop, whiteBot)}"/></g></svg>`);

    const mw = maxW * 1.5 + 50; // cobre traço + aguada, estreito p/ não vazar na volta seguinte
    const id = `lk${index}`;
    // Ponta de pincel: além da faixa principal, duas faixas mais finas e mais fracas vão um pouco
    // à frente, então o traço surge afinando e em degradê (sem desfoque, que custa caro por quadro).
    const band = (wd, op) => `<path d="${center}" fill="none" stroke="#fff" stroke-opacity="${op}" stroke-width="${f1(wd)}" stroke-linecap="round" pathLength="1" stroke-dasharray="1 2" stroke-dashoffset="1"/>`;
    const mask = (m) => `<mask id="${m}" maskUnits="userSpaceOnUse" x="${-w * 0.2}" y="-60" width="${w * 1.4}" height="${h + 120}">` +
      band(mw, 1) + band(maxW * 0.9, 0.65) + band(maxW * 0.62, 0.38) + band(maxW * 0.36, 0.15) + `</mask>`;
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.innerHTML = `<defs>${mask(id + 'b')}${mask(id + 'w')}</defs>` +
      `<image href="${black}" x="0" y="0" width="${w}" height="${h}" mask="url(#${id}b)"/>` +
      `<image href="${white}" x="0" y="0" width="${w}" height="${h}" mask="url(#${id}w)"/>`;
    masks = [...svg.querySelectorAll('mask path')];
    last = -1;

    // troca o SVG pelo bitmap quando ficar pronto (se não der, fica o SVG)
    const images = svg.querySelectorAll('image');
    baked.forEach((u) => URL.revokeObjectURL(u));
    baked = [];
    [black, white].forEach((url, i) => bake(url, w, h).then((u) => {
      if (!u) return;
      if (my !== gen) { URL.revokeObjectURL(u); return; }
      images[i].setAttribute('href', u);
      baked.push(u);
    }));
  }

  // bancos de névoa que passam na frente da câmera durante a transição
  const fly = [...el.querySelectorAll('.fog')];

  // a pincelada não segue a rolagem "no seco": tem inércia, como um pincel com tinta
  let cur = 0, prev = performance.now();
  const smooth = (x) => x * x * (3 - 2 * x);
  const tip = (v, ahead) => (v <= 0 ? 0 : Math.min(1, v + ahead * Math.min(1, v * 12)));
  // faixas da ponta: cada uma mais fina, mais fraca e um pouco mais à frente que a anterior
  const AHEAD = [0, 0.005, 0.011, 0.018];
  const setBands = (o, v) => AHEAD.forEach((ah, i) => { masks[o + i].style.strokeDashoffset = String(1 - tip(v, ah)); });

  build();
  return {
    build,
    el,
    // devolve a "força" da transição (0..1) para as tarjas de cinema
    update(vh, r = el.getBoundingClientRect()) {
      const now = performance.now();
      const dt = Math.min(0.1, (now - prev) / 1000);
      prev = now;
      if (r.bottom < -vh || r.top > vh * 2) { cur = r.top > 0 ? 0 : 1; }
      const target = clamp((vh - (r.top + r.height * 0.5)) / (vh * 0.75));
      cur += (target - cur) * (1 - Math.exp(-dt * 3.2));
      if (Math.abs(target - cur) < 0.0005) cur = target;
      const p = cur;
      const k = Math.sin(Math.PI * p);
      if (Math.abs(p - last) < 0.0008 || masks.length < 8) return p > 0 && p < 1 ? k : 0;
      fly.forEach((fg, j) => {
        const dir = j % 2 ? 1 : -1;
        fg.style.transform = `translate3d(${(dir * (p - 0.5) * 30).toFixed(2)}vw, ${((0.5 - p) * (60 + j * 30)).toFixed(2)}vh, 0)`;
        fg.style.opacity = (Math.pow(k, 1.3) * (+fg.dataset.max || 0.9)).toFixed(3);
      });
      last = p;
      setBands(0, smooth(p));
      setBands(4, smooth(clamp(p * 1.1 - 0.1))); // o branco vem logo atrás
      return p > 0 && p < 1 ? k : 0;
    },
  };
}

export function buildInkLinks() {
  const links = [...document.querySelectorAll('.ink-link')].map(makeLink);
  let t;
  addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => links.forEach((l) => l.build()), 250); });
  // --lb vai só no .letterbox (único que o usa): na raiz, cada mudança recalcularia o estilo da página inteira
  const root = (document.querySelector('.letterbox') || document.documentElement).style;
  let lastBars = -1, rects = null;
  return {
    // mede antes de qualquer escrita do quadro (main.js), para não forçar recálculo de estilo no meio
    measure() { rects = links.map((l) => l.el.getBoundingClientRect()); },
    update() {
      const vh = innerHeight;
      const rs = rects || links.map((l) => l.el.getBoundingClientRect());
      rects = null;
      let bars = 0;
      links.forEach((l, i) => { bars = Math.max(bars, l.update(vh, rs[i]) || 0); });
      // tarjas de cinema fecham um pouco durante as transições
      if (Math.abs(bars - lastBars) > 0.004) { root.setProperty('--lb', bars.toFixed(3)); lastBars = bars; }
    },
  };
}
