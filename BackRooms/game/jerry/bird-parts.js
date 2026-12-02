// =============================================================================
// game/jerry/bird-parts.js — Peças e materiais da arara-azul procedural do Jerry:
//   texturas em alta resolução (penas de voo/cauda/coberteiras com vexilos
//   assimétricos, barbas, raque em relevo e normal map; plumagem corporal
//   sedosa com normal e rugosidade), geometrias esculpidas (sweep, bico com
//   quilha e entalhe tomial, pena arqueada em V) e shaders de plumagem
//   (iridescência estrutural azul-cobalto, translucidez nas bordas, face
//   inferior escura e pele amarela nua ao redor da mandíbula).
// Tudo é criado uma vez e compartilhado entre os Jerrys (userData.keep).
// =============================================================================
import * as THREE from 'three';
import { makeCanvas, ctx2d, heightToNormalCanvas, toTexture, mulberry32, wrapXY } from '../../engine/textures/util.js';

const _p = new THREE.Vector3();
const _t = new THREE.Vector3();
const _n = new THREE.Vector3();
const _b = new THREE.Vector3();

// ---------------------------------------------------------------------------
// Texturas procedurais
// ---------------------------------------------------------------------------
/** Canvas de altura (tons de cinza) → normal map. */
function normalFrom(canvas, w, h, strength, wrapY = true, wrapS = THREE.RepeatWrapping) {
  const d = ctx2d(canvas).getImageData(0, 0, w, h).data;
  const height = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) height[i] = d[i * 4] / 255;
  return toTexture(heightToNormalCanvas(height, w, h, strength, wrapY), {
    wrapS,
    wrapT: wrapY ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping,
  });
}

function normalFromWrap(canvas, w, h, strength) {
  const d = ctx2d(canvas).getImageData(0, 0, w, h).data;
  const height = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) height[i] = d[i * 4] / 255;
  return toTexture(heightToNormalCanvas(height, w, h, strength, true));
}

/**
 * Pena de voo / coberteira / cauda em alta definição (cor+alfa e mapa de altura).
 *   taper      — quão pontuda é a extremidade (1.6 = lança da cauda, 3.6 = rêmige, 6.2 = coberteira)
 *   asymmetry  — largura relativa [vexilo externo, vexilo interno]
 *   emarginate — estreitamento aerodinâmico no terço distal (rêmiges primárias)
 */
function featherCanvases(seed, top, mid, tip, { taper = 4.2, asymmetry = [0.76, 0.96], emarginate = 0, downyRoot = 0.14 } = {}) {
  const W = 192;
  const H = 384;
  const col = makeCanvas(W, H);
  const hgt = makeCanvas(W, H);
  const x = ctx2d(col);
  const hx = ctx2d(hgt);
  const rng = mulberry32(seed);

  // Raque suavemente arqueada para o lado externo (aerodinâmica de pena real)
  const shaftX = (v) => W * 0.475 + Math.sin(v * Math.PI) * 5.2 - v * v * 2.5;
  const halfWidth = (v, side) => {
    const root = 0.08 + 0.92 * THREE.MathUtils.smoothstep(v, 0.01, 0.22);
    let end = Math.pow(Math.max(0, 1 - Math.pow(v, taper)), 0.56);
    if (emarginate > 0 && side > 0) {
      const notch = THREE.MathUtils.smoothstep(v, 0.56, 0.67);
      end *= 1 - notch * emarginate;
    }
    const asym = side < 0 ? asymmetry[0] : asymmetry[1];
    return (W * 0.47 - 5) * asym * root * end;
  };

  // Altura base neutra
  hx.fillStyle = '#555';
  hx.fillRect(0, 0, W, H);

  // Silhueta principal da pena (com micro-ondulação orgânica nas barbas)
  const drawOutline = (ctx, pad = 0) => {
    ctx.beginPath();
    const steps = 64;
    for (let i = 0; i <= steps; i++) {
      const v = i / steps;
      const sx = shaftX(v);
      const w = Math.max(0, halfWidth(v, 1) + pad);
      const jit = (rng() - 0.5) * 1.4 * (1 - v * 0.6);
      const px = sx + w + jit;
      const py = 2 + v * (H - 5);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    for (let i = steps; i >= 0; i--) {
      const v = i / steps;
      const sx = shaftX(v);
      const w = Math.max(0, halfWidth(v, -1) + pad);
      const jit = (rng() - 0.5) * 1.4 * (1 - v * 0.6);
      ctx.lineTo(sx - w + jit, 2 + v * (H - 5));
    }
    ctx.closePath();
  };

  const grad = x.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0.0, top);
  grad.addColorStop(0.52, mid);
  grad.addColorStop(1.0, tip);
  drawOutline(x, 0);
  x.fillStyle = grad;
  x.fill();

  // Gradiente de altura transversal (perfil convexo da pena + sulco da raque)
  drawOutline(hx, 2);
  const hGrad = hx.createLinearGradient(0, 0, W, 0);
  hGrad.addColorStop(0.0, '#444');
  hGrad.addColorStop(0.42, '#bbb');
  hGrad.addColorStop(0.48, '#eee');
  hGrad.addColorStop(0.54, '#bbb');
  hGrad.addColorStop(1.0, '#444');
  hx.fillStyle = hGrad;
  hx.fill();

  // Interior da pena: sombreamento de vexilo + centenas de barbas curvas + brilho sedoso
  x.save();
  drawOutline(x, 0);
  x.clip();

  // Contraste lateral entre vexilo externo (mais iluminado/cerúleo) e interno (mais sombreado)
  const vane = x.createLinearGradient(0, 0, W, 0);
  vane.addColorStop(0.0, 'rgba(6, 18, 48, 0.52)');
  vane.addColorStop(0.26, 'rgba(54, 148, 232, 0.16)');
  vane.addColorStop(0.47, 'rgba(8, 22, 54, 0.24)');
  vane.addColorStop(0.52, 'rgba(92, 180, 248, 0.14)');
  vane.addColorStop(0.78, 'rgba(18, 56, 130, 0.12)');
  vane.addColorStop(1.0, 'rgba(3, 10, 30, 0.58)');
  x.fillStyle = vane;
  x.fillRect(0, 0, W, H);

  // Sombra suave na base (sobreposição sob a camada superior) e ponta levemente escurecida
  const rootAO = x.createLinearGradient(0, 0, 0, H);
  rootAO.addColorStop(0.0, 'rgba(4, 12, 34, 0.58)');
  rootAO.addColorStop(0.18, 'rgba(4, 12, 34, 0.08)');
  rootAO.addColorStop(0.72, 'rgba(10, 34, 88, 0.0)');
  rootAO.addColorStop(1.0, 'rgba(3, 8, 26, 0.42)');
  x.fillStyle = rootAO;
  x.fillRect(0, 0, W, H);

  // Barbas finas saindo da raque em ângulo orgânico (cor + mapa de altura)
  for (let y = -18; y < H + 12; y += 2.35) {
    const v = THREE.MathUtils.clamp(y / H, 0, 1);
    const sx = shaftX(v);
    const sweep = 26 + v * 14;
    const isLight = rng() < 0.48;
    const alpha = 0.045 + rng() * 0.095;
    x.strokeStyle = isLight ? `rgba(148, 214, 255, ${alpha})` : `rgba(3, 10, 32, ${alpha + 0.07})`;
    x.lineWidth = 0.8 + rng() * 0.9;
    hx.strokeStyle = isLight ? `rgba(255, 255, 255, ${0.14 + rng() * 0.12})` : `rgba(25, 25, 25, ${0.14 + rng() * 0.12})`;
    hx.lineWidth = 1.0 + rng() * 0.7;

    for (const side of [-1, 1]) {
      const span = halfWidth(v, side) + 18;
      const ex = sx + side * span;
      const ey = y + sweep * (0.85 + rng() * 0.25);
      const cx = sx + side * span * 0.52;
      const cy = y + sweep * 0.34;
      x.beginPath();
      x.moveTo(sx, y);
      x.quadraticCurveTo(cx, cy, ex, ey);
      x.stroke();

      hx.beginPath();
      hx.moveTo(sx, y);
      hx.quadraticCurveTo(cx, cy, ex, ey);
      hx.stroke();
    }
  }

  // Reflexo sedoso transversal (faixas sutis de iridescência nas bárbulas)
  for (let b = 0; b < 4; b++) {
    const by = H * (0.24 + b * 0.18 + (rng() - 0.5) * 0.05);
    const band = x.createLinearGradient(0, by - 22, 0, by + 22);
    band.addColorStop(0, 'rgba(90, 185, 255, 0)');
    band.addColorStop(0.5, 'rgba(110, 195, 255, 0.09)');
    band.addColorStop(1, 'rgba(90, 185, 255, 0)');
    x.fillStyle = band;
    x.fillRect(0, by - 22, W, 44);
  }

  // Pequenas fendas naturais entre barbas (recorte orgânico sem parecer rasgado demais)
  x.globalCompositeOperation = 'destination-out';
  for (let k = 0; k < 4; k++) {
    const v = 0.35 + rng() * 0.52;
    const y = v * H;
    const side = rng() < 0.5 ? -1 : 1;
    const sx = shaftX(v);
    const hw = halfWidth(v, side);
    x.strokeStyle = 'rgba(0,0,0,0.92)';
    x.lineWidth = 0.9 + rng() * 0.9;
    x.beginPath();
    x.moveTo(sx + side * hw * (0.62 + rng() * 0.16), y);
    x.lineTo(sx + side * (hw + 12), y + 18 + rng() * 8);
    x.stroke();
  }
  // Micro-serrilhado delicado na base plumosa (downy root)
  if (downyRoot > 0) {
    for (let k = 0; k < 12; k++) {
      const v = rng() * downyRoot;
      const y = v * H;
      const side = rng() < 0.5 ? -1 : 1;
      const sx = shaftX(v);
      const hw = halfWidth(v, side);
      x.strokeStyle = 'rgba(0,0,0,0.65)';
      x.lineWidth = 1.4;
      x.beginPath();
      x.moveTo(sx + side * hw * 0.45, y);
      x.lineTo(sx + side * (hw + 10), y + 10);
      x.stroke();
    }
  }
  x.globalCompositeOperation = 'source-over';
  x.restore();

  // Raque central (haste escurecida com filete de luz e relevo no normal map)
  const drawShaft = (ctx, stroke, width, dx = 0) => {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i <= 32; i++) {
      const v = i / 32;
      const px = shaftX(v) + dx;
      const py = 2 + v * (H - 8);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  };
  const rqShadow = x.createLinearGradient(0, 0, 0, H);
  rqShadow.addColorStop(0.0, 'rgba(10, 18, 36, 0.85)');
  rqShadow.addColorStop(0.55, 'rgba(14, 28, 56, 0.65)');
  rqShadow.addColorStop(1.0, 'rgba(12, 24, 52, 0.18)');
  drawShaft(x, rqShadow, 2.8, 0);

  const rqLight = x.createLinearGradient(0, 0, 0, H);
  rqLight.addColorStop(0.0, 'rgba(125, 178, 224, 0.55)');
  rqLight.addColorStop(0.65, 'rgba(150, 206, 248, 0.36)');
  rqLight.addColorStop(1.0, 'rgba(110, 170, 220, 0.0)');
  drawShaft(x, rqLight, 1.15, -0.7);
  drawShaft(hx, '#ffffff', 3.2, 0);

  return { col, hgt, W, H };
}

/**
 * Penas de contorno sedosas do corpo/cabeça (512×512 tileável):
 *   múltiplas camadas sobrepostas com barbas radiais delicadas, raque sutil,
 *   sombra macia sob cada ponta e variação orgânica (sem aspecto de escamas).
 */
function bodyCanvases(seed) {
  const S = 512;
  const col = makeCanvas(S, S);
  const hgt = makeCanvas(S, S);
  const rgh = makeCanvas(S, S);
  const cx = ctx2d(col);
  const hx = ctx2d(hgt);
  const rx = ctx2d(rgh);
  const rng = mulberry32(seed);

  cx.fillStyle = '#aebfd4';
  cx.fillRect(0, 0, S, S);
  hx.fillStyle = '#202020';
  hx.fillRect(0, 0, S, S);
  rx.fillStyle = '#c2c2c2';
  rx.fillRect(0, 0, S, S);

  const rows = 22;
  const cols = 16;
  const rh = S / rows;
  const cw = S / cols;

  // Jitter determinístico por célula (garante repetição perfeita sem emendas)
  const cells = [];
  for (let i = 0; i < rows * cols; i++) {
    cells.push([
      (rng() - 0.5) * cw * 0.24,
      (rng() - 0.5) * rh * 0.22,
      rng(),
      rng(),
      (rng() - 0.5) * 0.22,
    ]);
  }

  // De baixo para cima: a fileira superior cobre a inferior naturalmente
  for (let r = rows + 3; r >= -3; r--) {
    const rr = ((r % rows) + rows) % rows;
    for (let k = -2; k <= cols + 2; k++) {
      const kk = ((k % cols) + cols) % cols;
      const [jx, jy, jl, jh, tilt] = cells[rr * cols + kk];
      const px = k * cw + (rr % 2 ? cw * 0.5 : 0) + jx;
      const py = r * rh + jy;
      const fw = cw * (0.60 + jh * 0.14);
      const fh = rh * (1.28 + jl * 0.28);

      // Sombra de oclusão suave sob a ponta da pena
      cx.save();
      cx.translate(px, py);
      cx.rotate(tilt);
      cx.fillStyle = 'rgba(10, 22, 48, 0.22)';
      cx.beginPath();
      cx.ellipse(0, rh * 0.18, fw * 1.03, fh * 1.02, 0, 0, Math.PI);
      cx.fill();

      // Corpo da pena (tom neutro-azulado que multiplica o vertex color da arara)
      const lum = 74 + (jl - 0.5) * 14;
      const hue = 208 + (jh - 0.5) * 14;
      const sat = 18 + jh * 10;
      const g = cx.createRadialGradient(0, -fh * 0.35, 1, 0, fh * 0.12, Math.max(fw, fh) * 1.15);
      g.addColorStop(0.0, `hsl(${hue - 3}, ${sat - 2}%, ${lum + 7}%)`);
      g.addColorStop(0.55, `hsl(${hue}, ${sat}%, ${lum + 1}%)`);
      g.addColorStop(0.88, `hsl(${hue + 3}, ${sat + 5}%, ${lum - 7}%)`);
      g.addColorStop(1.0, `hsl(${hue + 5}, ${sat + 8}%, ${lum - 14}%)`);
      cx.fillStyle = g;
      cx.beginPath();
      cx.moveTo(-fw, -fh * 1.05);
      cx.lineTo(-fw, 0);
      cx.bezierCurveTo(-fw, fh * 0.78, -fw * 0.35, fh * 1.06, 0, fh * 1.08);
      cx.bezierCurveTo(fw * 0.35, fh * 1.06, fw, fh * 0.78, fw, 0);
      cx.lineTo(fw, -fh * 1.05);
      cx.closePath();
      cx.fill();

      // Barbas sedosas longitudinais (dão textura fibrosa de pena real em close-up)
      cx.lineWidth = 0.75;
      for (let b = -6; b <= 6; b++) {
        const frac = b / 6;
        cx.strokeStyle = b % 2 === 0 ? 'rgba(235, 246, 255, 0.16)' : 'rgba(18, 36, 72, 0.14)';
        cx.beginPath();
        cx.moveTo(frac * fw * 0.18, -fh * 0.85);
        cx.quadraticCurveTo(frac * fw * 0.62, fh * 0.1, frac * fw * 0.94, fh * (0.98 - Math.abs(frac) * 0.28));
        cx.stroke();
      }
      // Raque central delicada
      cx.strokeStyle = 'rgba(240, 248, 255, 0.15)';
      cx.lineWidth = 0.9;
      cx.beginPath();
      cx.moveTo(0, -fh * 0.9);
      cx.lineTo(0, fh * 0.86);
      cx.stroke();
      cx.restore();

      // Mapa de altura suave (relevo das barbas e borda da pena)
      hx.save();
      hx.translate(px, py);
      hx.rotate(tilt);
      const hg = hx.createRadialGradient(0, -fh * 0.2, 1, 0, fh * 0.2, Math.max(fw, fh) * 1.05);
      hg.addColorStop(0.0, '#eaeaea');
      hg.addColorStop(0.68, '#a6a6a6');
      hg.addColorStop(1.0, '#303030');
      hx.fillStyle = hg;
      hx.beginPath();
      hx.moveTo(-fw, -fh * 1.05);
      hx.lineTo(-fw, 0);
      hx.bezierCurveTo(-fw, fh * 0.78, -fw * 0.35, fh * 1.06, 0, fh * 1.08);
      hx.bezierCurveTo(fw * 0.35, fh * 1.06, fw, fh * 0.78, fw, 0);
      hx.lineTo(fw, -fh * 1.05);
      hx.closePath();
      hx.fill();
      hx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
      hx.lineWidth = 0.8;
      for (let b = -4; b <= 4; b++) {
        const frac = b / 4;
        hx.beginPath();
        hx.moveTo(0, -fh * 0.7);
        hx.lineTo(frac * fw * 0.88, fh * 0.88);
        hx.stroke();
      }
      hx.restore();

      // Mapa de rugosidade (centro sedoso ~0.62, franja mais fosca ~0.86)
      rx.save();
      rx.translate(px, py);
      rx.rotate(tilt);
      const rg = rx.createRadialGradient(0, 0, 1, 0, fh * 0.15, Math.max(fw, fh));
      rg.addColorStop(0.0, '#9e9e9e');
      rg.addColorStop(0.75, '#bcbcbc');
      rg.addColorStop(1.0, '#e2e2e2');
      rx.fillStyle = rg;
      rx.beginPath();
      rx.ellipse(0, fh * 0.1, fw * 0.95, fh * 0.95, 0, 0, Math.PI * 2);
      rx.fill();
      rx.restore();
    }
  }

  // Micro-granulação fibrosa final para eliminar qualquer aparência plástica
  for (let i = 0; i < 4800; i++) {
    const fx = rng() * S;
    const fy = rng() * S;
    const len = 4 + rng() * 9;
    cx.strokeStyle = rng() < 0.5 ? 'rgba(225, 240, 255, 0.08)' : 'rgba(12, 26, 56, 0.09)';
    cx.lineWidth = 0.65;
    wrapXY(S, S, (ox, oy) => {
      if (fx + ox < -10 || fx + ox > S + 10 || fy + oy < -10 || fy + oy > S + 10) return;
      cx.beginPath();
      cx.moveTo(fx + ox, fy + oy);
      cx.lineTo(fx + ox + (rng() - 0.5) * 1.8, fy + oy + len);
      cx.stroke();
    });
  }

  return { col, hgt, rgh, S };
}

/** Bico: queratina negro-carvão fosca com fibra longitudinal fina e desgaste pulverulento natural (como nas fotos). */
function beakCanvases(seed) {
  const W = 256;
  const H = 256;
  const col = makeCanvas(W, H);
  const hgt = makeCanvas(W, H);
  const x = ctx2d(col);
  const hx = ctx2d(hgt);
  const rng = mulberry32(seed);

  // Base negro-carvão profunda e fosca (sem manchas redondas artificiais)
  const g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0.0, '#272523');
  g.addColorStop(0.30, '#1e1d1f');
  g.addColorStop(0.75, '#19191b');
  g.addColorStop(1.0, '#252321');
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);
  hx.fillStyle = '#808080';
  hx.fillRect(0, 0, W, H);

  // Estrias longitudinais fibrosas bem finas acompanhando o crescimento da queratina
  for (let i = 0; i < 460; i++) {
    const u = rng() * W;
    const v = rng() * H;
    const len = 24 + rng() * 130;
    const light = rng() < 0.48;
    x.strokeStyle = light ? `rgba(150,144,136,${0.035 + rng() * 0.065})` : `rgba(4,4,5,${0.12 + rng() * 0.16})`;
    x.lineWidth = 0.5 + rng() * 1.1;
    x.beginPath();
    x.moveTo(u, v);
    x.quadraticCurveTo(u + (rng() - 0.5) * 3, v + len * 0.5, u + (rng() - 0.5) * 2.5, v + len);
    x.stroke();

    hx.strokeStyle = light ? 'rgba(205,205,205,0.14)' : 'rgba(55,55,55,0.16)';
    hx.lineWidth = 0.8;
    hx.beginPath();
    hx.moveTo(u, v);
    hx.lineTo(u, v + len * 0.85);
    hx.stroke();
  }

  // Micro-riscos e lascas secas irregulares (muito finas, concentradas perto das bordas cortantes e ponta)
  for (let i = 0; i < 160; i++) {
    const u = rng() * W;
    const v = rng() * H;
    const edgeBias = Math.abs(u / W - 0.5) * 2; // mais desgaste nas laterais/bordas cortantes
    const a = (0.03 + rng() * 0.06) * (0.45 + edgeBias * 0.85);
    x.strokeStyle = `rgba(176, 168, 152, ${a})`;
    x.lineWidth = 0.45 + rng() * 0.9;
    x.beginPath();
    x.moveTo(u, v);
    const dx = (rng() - 0.5) * 14;
    const dy = (rng() - 0.5) * 18;
    x.lineTo(u + dx * 0.5, v + dy * 0.4);
    x.lineTo(u + dx, v + dy);
    x.stroke();
    hx.strokeStyle = 'rgba(210,210,210,0.12)';
    hx.lineWidth = 0.7;
    hx.beginPath();
    hx.moveTo(u, v);
    hx.lineTo(u + dx, v + dy);
    hx.stroke();
  }

  // Linhas sutis transversais de crescimento perto da base
  for (let i = 0; i < 18; i++) {
    const y = 6 + i * 6.5 + rng() * 2.5;
    x.strokeStyle = 'rgba(130,122,108,0.08)';
    x.lineWidth = 1.0;
    x.beginPath();
    x.moveTo(0, y);
    x.lineTo(W, y);
    x.stroke();
    hx.strokeStyle = 'rgba(198,198,198,0.12)';
    hx.beginPath();
    hx.moveTo(0, y);
    hx.lineTo(W, y);
    hx.stroke();
  }

  // Patina fosca muito sutil ao longo das bordas e do cume
  const wear = x.createLinearGradient(0, 0, W, 0);
  wear.addColorStop(0.0, 'rgba(155,148,136,0.14)');
  wear.addColorStop(0.18, 'rgba(136,134,132,0.0)');
  wear.addColorStop(0.50, 'rgba(145,140,132,0.09)');
  wear.addColorStop(0.82, 'rgba(136,134,132,0.0)');
  wear.addColorStop(1.0, 'rgba(155,148,136,0.14)');
  x.fillStyle = wear;
  x.fillRect(0, 0, W, H);

  for (let i = 0; i < 1200; i++) {
    const u = rng() * W;
    const y = rng() * H;
    x.fillStyle = rng() < 0.46 ? 'rgba(178,168,150,0.08)' : 'rgba(6,6,8,0.18)';
    x.fillRect(u, y, 0.8 + rng() * 1.6, 0.7 + rng() * 1.6);
  }
  return { col, hgt, W, H };
}

/** Interior queratinizado da abóbada do bico superior: sulcos transversais ("lixa" para quebrar sementes). */
function beakInnerCanvases(seed) {
  const W = 128;
  const H = 256;
  const col = makeCanvas(W, H);
  const hgt = makeCanvas(W, H);
  const x = ctx2d(col);
  const hx = ctx2d(hgt);
  const rng = mulberry32(seed);

  // CanvasTexture flipY=true: y=0 corresponde à ponta frontal (t=1), y=H à raiz posterior (t=0)
  const g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0.0, '#161619');  // ponta interna queratinizada escura
  g.addColorStop(0.45, '#1e1d21');
  g.addColorStop(0.78, '#2b2226');
  g.addColorStop(1.0, '#462a33');  // transição carnosa para o palato posterior
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);
  hx.fillStyle = '#707070';
  hx.fillRect(0, 0, W, H);

  // Cristas transversais características do interior do bico de arara (file ridges)
  for (let y = 34; y < H - 56; y += 9) {
    x.strokeStyle = 'rgba(135, 130, 124, 0.16)';
    x.lineWidth = 2.2;
    x.beginPath();
    x.moveTo(10, y);
    x.quadraticCurveTo(W * 0.5, y - 6, W - 10, y);
    x.stroke();
    x.strokeStyle = 'rgba(4, 4, 6, 0.36)';
    x.lineWidth = 1.6;
    x.beginPath();
    x.moveTo(10, y + 2.5);
    x.quadraticCurveTo(W * 0.5, y - 3.5, W - 10, y + 2.5);
    x.stroke();

    hx.strokeStyle = 'rgba(235, 235, 235, 0.45)';
    hx.lineWidth = 3.0;
    hx.beginPath();
    hx.moveTo(10, y);
    hx.quadraticCurveTo(W * 0.5, y - 6, W - 10, y);
    hx.stroke();
  }
  // Ranhura central do palato posterior
  x.strokeStyle = 'rgba(10, 5, 8, 0.46)';
  x.lineWidth = 3.5;
  x.beginPath();
  x.moveTo(W * 0.5, H * 0.42);
  x.lineTo(W * 0.5, H);
  x.stroke();

  for (let i = 0; i < 360; i++) {
    x.fillStyle = rng() < 0.5 ? 'rgba(160,150,145,0.06)' : 'rgba(0,0,0,0.14)';
    x.fillRect(rng() * W, rng() * H, 1.2, 1.2);
  }
  return { col, hgt, W, H };
}

/** Palato mole / teto posterior da boca com fenda coanal e papilas finas. */
function palateCanvases(seed) {
  const W = 128;
  const H = 128;
  const col = makeCanvas(W, H);
  const hgt = makeCanvas(W, H);
  const x = ctx2d(col);
  const hx = ctx2d(hgt);
  const rng = mulberry32(seed);

  const g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0.0, '#2c141c');
  g.addColorStop(0.45, '#59303b');
  g.addColorStop(0.85, '#6a3c46');
  g.addColorStop(1.0, '#4a2a33');
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);
  hx.fillStyle = '#888888';
  hx.fillRect(0, 0, W, H);

  // Fenda coanal central (choana) com bordas levemente elevadas
  x.fillStyle = '#18090e';
  x.beginPath();
  x.ellipse(W * 0.5, H * 0.42, 6, 30, 0, 0, Math.PI * 2);
  x.fill();
  hx.fillStyle = '#202020';
  hx.beginPath();
  hx.ellipse(W * 0.5, H * 0.42, 6, 30, 0, 0, Math.PI * 2);
  hx.fill();

  // Pregas e papilas palatinas delicadas
  for (let i = 0; i < 220; i++) {
    const px = rng() * W;
    const py = rng() * H;
    x.fillStyle = rng() < 0.5 ? 'rgba(215, 145, 155, 0.14)' : 'rgba(24, 8, 14, 0.16)';
    x.fillRect(px, py, 1.6, 1.6);
    hx.fillStyle = rng() < 0.5 ? 'rgba(210,210,210,0.20)' : 'rgba(55,55,55,0.20)';
    hx.fillRect(px, py, 2, 2);
  }
  return { col, hgt, W, H };
}

/** Escamas córneas e pele granulada dos pés e dedos. */
function footCanvases(seed, toe = false) {
  const W = 192;
  const H = 256;
  const col = makeCanvas(W, H);
  const relief = makeCanvas(W, H);
  const x = ctx2d(col);
  const h = ctx2d(relief);
  const rng = mulberry32(seed);
  const base = x.createLinearGradient(0, 0, W, 0);
  base.addColorStop(0, '#3d3635');
  base.addColorStop(0.5, '#625952');
  base.addColorStop(1, '#3d3635');
  x.fillStyle = base;
  x.fillRect(0, 0, W, H);
  h.fillStyle = '#494949';
  h.fillRect(0, 0, W, H);
  for (let row = -1; row <= 26; row++) {
    for (let c = -1; c < 20; c++) {
      const px = c * 10 + (row % 2) * 5 + rng() * 3;
      const py = row * 10.2 + rng() * 3;
      const w = 3.4 + rng() * 2.8;
      const tall = 2.7 + rng() * 2.4;
      const tilt = rng() - 0.5;
      const grey = 30 + rng() * 14;
      for (const ctx of [x, h]) {
        const bump = ctx.createRadialGradient(px - w * 0.18, py - tall * 0.36, 0.4, px, py, w);
        bump.addColorStop(0, ctx === x ? `hsl(27, 9%, ${grey + 9}%)` : '#b4b4b4');
        bump.addColorStop(0.64, ctx === x ? `hsl(26, 10%, ${grey}%)` : '#919191');
        bump.addColorStop(1, ctx === x ? `hsl(22, 12%, ${grey - 8}%)` : '#545454');
        ctx.fillStyle = bump;
        ctx.beginPath();
        ctx.ellipse(px, py, w, tall, tilt, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  const rows = toe ? 11 : 6;
  for (let i = 0; i < rows; i++) {
    const py = 8 + (i * (H - 4)) / rows + (rng() - 0.5) * 5;
    const px = W / 2 + (rng() - 0.5) * 8;
    const w = (toe ? 51 : 37) + rng() * 10;
    const tall = (toe ? 13 : 22) + rng() * 7;
    const shade = 35 + rng() * 9;
    for (const ctx of [x, h]) {
      const g = ctx.createLinearGradient(0, py - tall * 0.5, 0, py + tall * 0.69);
      g.addColorStop(0, ctx === x ? `hsl(24, 9%, ${shade - 4}%)` : '#6c6c6c');
      g.addColorStop(0.52, ctx === x ? `hsl(28, 9%, ${shade + 9}%)` : '#c5c5c5');
      g.addColorStop(0.84, ctx === x ? `hsl(26, 10%, ${shade + 2}%)` : '#9e9e9e');
      g.addColorStop(1, ctx === x ? '#392f2c' : '#575757');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(px - w, py + tall * 0.22);
      ctx.quadraticCurveTo(px - w * 0.57, py - tall * 0.59, px + w * 0.36, py - tall * 0.46);
      ctx.quadraticCurveTo(px + w * 0.76, py - tall * 0.52, px + w, py + tall * 0.20);
      ctx.quadraticCurveTo(px + w * 0.43, py + tall * 0.84, px - w * 0.43, py + tall * 0.67);
      ctx.quadraticCurveTo(px - w * 0.86, py + tall * 0.58, px - w, py + tall * 0.22);
      ctx.fill();
    }
  }
  for (let i = 0; i < 3200; i++) {
    x.fillStyle = rng() > 0.53 ? 'rgba(177,164,142,0.18)' : 'rgba(25,20,23,0.22)';
    x.fillRect(rng() * W, rng() * H, 0.6 + rng() * 1.3, 0.6 + rng() * 1.2);
  }
  return { col, relief, W, H };
}

/** Queratina das garras, com riscos ao longo do gancho e desgaste na ponta. */
function clawCanvas() {
  const W = 128;
  const H = 256;
  const c = makeCanvas(W, H);
  const x = ctx2d(c);
  const rng = mulberry32(514);
  const tone = x.createLinearGradient(0, 0, 0, H);
  tone.addColorStop(0, '#978c77');
  tone.addColorStop(0.14, '#716b5e');
  tone.addColorStop(0.50, '#474743');
  tone.addColorStop(0.84, '#373638');
  tone.addColorStop(1, '#554c43');
  x.fillStyle = tone;
  x.fillRect(0, 0, W, H);
  for (let i = 0; i < 108; i++) {
    const px = rng() * W;
    const py = rng() * H;
    x.strokeStyle = rng() > 0.5 ? 'rgba(191,176,148,0.23)' : 'rgba(23,22,23,0.25)';
    x.lineWidth = 0.4 + rng() * 1.15;
    x.beginPath();
    x.moveTo(px, py);
    x.quadraticCurveTo(px + (rng() - 0.5) * 5, py + 29, px + (rng() - 0.5) * 3, py + 28 + rng() * 124);
    x.stroke();
  }
  return c;
}

/** Olho expressivo de arara-azul: pupila profunda, íris castanho-avelã com fibras radiais e limbo escuro. */
function eyeCanvas() {
  const W = 128;
  const H = 256;
  const c = makeCanvas(W, H);
  const x = ctx2d(c);
  const g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0.0, '#010101');
  g.addColorStop(0.115, '#030202');
  g.addColorStop(0.14, '#1c1009');
  g.addColorStop(0.20, '#3e2514');
  g.addColorStop(0.265, '#2b180d');
  g.addColorStop(0.31, '#0d0806');
  g.addColorStop(1.0, '#080605');
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);
  const rng = mulberry32(3);
  for (let i = 0; i < 140; i++) {
    const u = rng() * W;
    x.strokeStyle = rng() < 0.55 ? 'rgba(155, 92, 38, 0.38)' : 'rgba(12, 6, 2, 0.45)';
    x.lineWidth = 0.7 + rng() * 1.1;
    x.beginPath();
    x.moveTo(u, H * 0.125);
    x.lineTo(u + (rng() - 0.5) * 3, H * (0.245 + rng() * 0.055));
    x.stroke();
  }
  return c;
}

/** Pele nua amarelo-ouro com pregas orgânicas horizontais e granulação (lóbulo mandibular e anel ocular). */
function bareSkinCanvases(seed, pleated = false) {
  const S = 256;
  const col = makeCanvas(S, S);
  const hgt = makeCanvas(S, S);
  const x = ctx2d(col);
  const hx = ctx2d(hgt);
  const rng = mulberry32(seed);

  const base = x.createLinearGradient(0, 0, S, 0);
  base.addColorStop(0.0, '#d89308');
  base.addColorStop(0.28, '#f6be10');
  base.addColorStop(0.72, '#ffd024');
  base.addColorStop(1.0, '#da980a');
  x.fillStyle = base;
  x.fillRect(0, 0, S, S);
  hx.fillStyle = '#808080';
  hx.fillRect(0, 0, S, S);

  // Pregas/vincos característicos da pele amarela elástica na base da mandíbula (como nas fotos!)
  if (pleated) {
    for (let i = 0; i < 16; i++) {
      const py = (i + 0.5) * (S / 16) + (rng() - 0.5) * 4;
      x.strokeStyle = 'rgba(155, 84, 4, 0.42)';
      x.lineWidth = 2.4 + rng() * 1.6;
      x.beginPath();
      x.moveTo(0, py);
      x.bezierCurveTo(S * 0.33, py + (rng() - 0.5) * 9, S * 0.66, py + (rng() - 0.5) * 9, S, py);
      x.stroke();

      x.strokeStyle = 'rgba(255, 236, 128, 0.36)';
      x.lineWidth = 1.6;
      x.beginPath();
      x.moveTo(0, py + 3.2);
      x.bezierCurveTo(S * 0.33, py + 3.2, S * 0.66, py + 3.2, S, py + 3.2);
      x.stroke();

      hx.strokeStyle = 'rgba(30, 30, 30, 0.62)';
      hx.lineWidth = 3.2;
      hx.beginPath();
      hx.moveTo(0, py);
      hx.bezierCurveTo(S * 0.33, py + 2, S * 0.66, py - 2, S, py);
      hx.stroke();
      hx.strokeStyle = 'rgba(240, 240, 240, 0.46)';
      hx.lineWidth = 2.8;
      hx.beginPath();
      hx.moveTo(0, py + 4);
      hx.lineTo(S, py + 4);
      hx.stroke();
    }
  }

  // Granulação fina de pele nua
  for (let i = 0; i < 950; i++) {
    const px = rng() * S;
    const py = rng() * S;
    const r = 1.1 + rng() * 2.4;
    const bright = rng() > 0.46;
    x.fillStyle = bright ? 'rgba(255, 232, 118, 0.22)' : 'rgba(168, 96, 4, 0.20)';
    hx.fillStyle = bright ? 'rgba(220, 220, 220, 0.26)' : 'rgba(42, 42, 42, 0.24)';
    wrapXY(S, S, (ox, oy) => {
      if (px + ox < -6 || px + ox > S + 6 || py + oy < -6 || py + oy > S + 6) return;
      x.beginPath();
      x.arc(px + ox, py + oy, r, 0, Math.PI * 2);
      x.fill();
      hx.beginPath();
      hx.arc(px + ox, py + oy, r, 0, Math.PI * 2);
      hx.fill();
    });
  }
  return { col, hgt, S };
}

/** Língua carnosa real da arara-azul (Foto 3): ponta queratinizada negro-carvão, dorso amarelo-ocre e raiz rosada. */
function tongueCanvases() {
  const W = 128;
  const H = 256;
  const col = makeCanvas(W, H);
  const hgt = makeCanvas(W, H);
  const x = ctx2d(col);
  const hx = ctx2d(hgt);
  const rng = mulberry32(8);

  // CanvasTexture flipY=true: y=0 é a ponta frontal (t=1), y=H é a raiz na garganta (t=0)
  const g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0.0, '#1a181c');  // ponta escura queratinizada (Foto 3!)
  g.addColorStop(0.24, '#2a262a');
  g.addColorStop(0.42, '#b98f22'); // almofada muscular amarelo-ocre texturizada
  g.addColorStop(0.68, '#d4a626');
  g.addColorStop(0.84, '#8c4e48');
  g.addColorStop(1.0, '#5d2632');  // raiz carnosa rosada no fundo da boca
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);
  hx.fillStyle = '#808080';
  hx.fillRect(0, 0, W, H);

  // Sulco medial e papilas musculares finas
  x.strokeStyle = 'rgba(22, 12, 16, 0.34)';
  x.lineWidth = 3.2;
  x.beginPath();
  x.moveTo(W * 0.5, 24);
  x.lineTo(W * 0.5, H * 0.88);
  x.stroke();
  hx.strokeStyle = 'rgba(30, 30, 30, 0.50)';
  hx.lineWidth = 4;
  hx.beginPath();
  hx.moveTo(W * 0.5, 16);
  hx.lineTo(W * 0.5, H * 0.85);
  hx.stroke();

  for (let i = 0; i < 950; i++) {
    const px = rng() * W;
    const py = rng() * H;
    const light = rng() < 0.5;
    x.fillStyle = light ? 'rgba(255, 240, 195, 0.10)' : 'rgba(18, 12, 14, 0.16)';
    x.fillRect(px, py, 1.4, 2.2);
    hx.fillStyle = light ? 'rgba(215,215,215,0.22)' : 'rgba(50,50,50,0.22)';
    hx.fillRect(px, py, 1.8, 2.2);
  }
  return { col, hgt, W, H };
}

/** Casca de madeira do poleiro (altura → normal). */
function barkCanvases(seed) {
  const W = 128;
  const H = 256;
  const col = makeCanvas(W, H);
  const hgt = makeCanvas(W, H);
  const cx = ctx2d(col);
  const hx = ctx2d(hgt);
  const rng = mulberry32(seed);
  cx.fillStyle = '#5a3b22';
  cx.fillRect(0, 0, W, H);
  hx.fillStyle = '#808080';
  hx.fillRect(0, 0, W, H);
  for (let i = 0; i < 160; i++) {
    const x = rng() * W;
    const w = 1 + rng() * 3;
    const y = rng() * H;
    const h = 20 + rng() * 80;
    cx.fillStyle = `rgba(${30 + rng() * 40},${18 + rng() * 22},${8 + rng() * 10},0.55)`;
    cx.fillRect(x, y, w, h);
    cx.fillRect(x, y - H, w, h);
    hx.fillStyle = rng() < 0.5 ? 'rgba(0,0,0,0.5)' : 'rgba(255,255,255,0.35)';
    hx.fillRect(x, y, w, h);
    hx.fillRect(x, y - H, w, h);
  }
  return { col, hgt, W, H };
}

// ---------------------------------------------------------------------------
// Geometrias
// ---------------------------------------------------------------------------
/**
 * Tubo liso ao longo de uma curva com seção elíptica (ou perfil customizado
 * via `shape(angle, t, rx, ry)` para esculpir quilha do bico e bordas cortantes).
 */
export function sweep(points, size, { seg = 28, radial = 20, up = new THREE.Vector3(0, 1, 0), endMaterial = false, phase = 0, shape = null } = {}) {
  const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal');
  const pos = [];
  const uv = [];
  const idx = [];
  for (let i = 0; i <= seg; i++) {
    const t = i / seg;
    curve.getPointAt(t, _p);
    curve.getTangentAt(t, _t).normalize();
    _b.crossVectors(_t, up);
    if (_b.lengthSq() < 1e-6) _b.set(1, 0, 0);
    _b.normalize();
    _n.crossVectors(_b, _t).normalize();
    const [rx, ry] = size(t);
    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * Math.PI * 2 + phase;
      const [cx, cy] = shape ? shape(a, t, rx, ry) : [Math.cos(a) * rx, Math.sin(a) * ry];
      pos.push(_p.x + _b.x * cx + _n.x * cy, _p.y + _b.y * cx + _n.y * cy, _p.z + _b.z * cx + _n.z * cy);
      uv.push(j / radial, t);
    }
  }
  const ring = radial + 1;
  for (let i = 0; i < seg; i++) {
    for (let j = 0; j < radial; j++) {
      const a = i * ring + j;
      const b = a + ring;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const sideCount = idx.length;
  for (const [t, flip] of [[0, false], [1, true]]) {
    curve.getPointAt(t, _p);
    const c = pos.length / 3;
    pos.push(_p.x, _p.y, _p.z);
    uv.push(0.5, t);
    const base = pos.length / 3;
    const side = t === 0 ? 0 : seg * ring;
    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * Math.PI * 2;
      const k = (side + j) * 3;
      pos.push(pos[k], pos[k + 1], pos[k + 2]);
      uv.push(0.5 + Math.cos(a) * 0.49, 0.5 + Math.sin(a) * 0.49);
    }
    for (let j = 0; j < radial; j++) {
      if (flip) idx.push(c, base + j + 1, base + j);
      else idx.push(c, base + j, base + j + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  if (endMaterial) {
    g.addGroup(0, sideCount, 0);
    g.addGroup(sideCount, idx.length - sideCount, 1);
  }
  g.computeVertexNormals();
  return g;
}

/**
 * Pena esculpida: sai da raiz (0,0,0) até (0,-1,0), com dobra em V na raque,
 * curvatura longitudinal orgânica (camber) e leve arqueamento lateral (scimitar)
 * para penas primárias de arara.
 */
export function featherGeometry(curve = 0.12, fold = 0.025, rows = 16, { scimitar = 0, cols = 6 } = {}) {
  const pos = [];
  const uv = [];
  const idx = [];
  for (let i = 0; i <= rows; i++) {
    const v = i / rows;
    const xBend = scimitar * v * v;
    for (let j = 0; j <= cols; j++) {
      const u = j / cols;
      const dist = Math.abs(u - 0.5) * 2;
      const x = (u - 0.5) * 0.22 + xBend;
      // Arqueamento longitudinal + seção transversal suavemente abobadada com raque marcada
      const arch = curve * (v * v * 0.72 + Math.sin(v * Math.PI) * 0.28);
      const camber = fold * (1 - dist * dist * 0.85 - dist * 0.15) * (1 - v * 0.45);
      pos.push(x, -v, arch + camber);
      uv.push(u, 1 - v);
    }
  }
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      const a = i * (cols + 1) + j;
      const b = a + cols + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Torno liso (perfil [raio, y]) com muitas divisões. */
export function lathe(profile, radial = 48, smoothN = 64) {
  const pts = profile.map(([r, y]) => new THREE.Vector2(r, y));
  const curve = new THREE.SplineCurve(pts);
  return new THREE.LatheGeometry(curve.getSpacedPoints(smoothN), radial);
}

// ---------------------------------------------------------------------------
// Shaders ópticos de plumagem e penas
// ---------------------------------------------------------------------------
/**
 * Efeito óptico de penas de voo/coberteiras/cauda:
 *   - face inferior escura (cinza-índigo aveludado real das rêmiges da arara-azul)
 *   - iridescência estrutural azul-safira/cerúleo em ângulos rasantes (Fresnel)
 *   - translucidez sutil azulada nas bordas finas das barbas contra a luz
 */
function enhanceFeatherMaterial(mat, underside, iridescence = 0.28) {
  mat.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader
      .replace('#include <map_fragment>', /* glsl */ `
        #include <map_fragment>
        if (!gl_FrontFacing) {
          float lum = dot(diffuseColor.rgb, vec3(0.20, 0.46, 0.34));
          vec3 slate = vec3(0.32, 0.38, 0.49) * lum;
          diffuseColor.rgb = mix(slate, diffuseColor.rgb * vec3(0.68, 0.76, 0.88), ${underside.toFixed(3)}) * (0.46 + ${underside.toFixed(3)} * 0.38);
        }
      `)
      .replace('#include <lights_fragment_end>', /* glsl */ `
        #include <lights_fragment_end>
        {
          vec3 fvN = normalize(normal);
          vec3 fvV = normalize(vViewPosition);
          float ndotv = abs(dot(fvN, fvV));
          float fres = pow(1.0 - ndotv, 3.1);
          // Iridescência estrutural sutil azul-cobalto → safira nas bordas (sem estourar para branco)
          vec3 irid = gl_FrontFacing ? vec3(0.06, 0.32, 0.88) : vec3(0.03, 0.11, 0.26);
          reflectedLight.indirectSpecular += irid * fres * ${(iridescence * 0.32).toFixed(3)};
          // Brilho aveludado sutil de retroiluminação nas margens finas da pena
          vec3 backGlow = diffuseColor.rgb * vec3(0.28, 0.60, 1.15) * pow(1.0 - ndotv, 3.6) * ${(iridescence * 0.16).toFixed(3)};
          reflectedLight.indirectDiffuse += backGlow;
        }
      `);
  };
  mat.customProgramCacheKey = () => `jerry-feather-v3-${underside.toFixed(2)}-${iridescence.toFixed(2)}`;
  return mat;
}

/**
 * Iridescência estrutural para a plumagem de contorno + junção natural das penas
 * da testa/bochecha com a base do bico (sutil oclusão nas penas limítrofes e
 * filete dourado discreto na cera superior do cume, enquanto o lóbulo mandibular
 * principal é agora uma malha 3D articulada e pregueada que acompanha a mandíbula).
 */
export function withBareCheek(mat, fluff = false) {
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <uv_pars_vertex>', '#include <uv_pars_vertex>\n varying vec2 vJerrySurfaceUv;')
      .replace('#include <uv_vertex>', '#include <uv_vertex>\n vJerrySurfaceUv = uv;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <uv_pars_fragment>', /* glsl */ `
      #include <uv_pars_fragment>
      varying vec2 vJerrySurfaceUv;
      // Área da cavidade do bico + lóbulo mandibular (recorta penugem limpa na junção)
      float jerryBeakClearMask(vec2 tex) {
        float h = (tex.y - 0.790) / 0.100;
        float angle = min(tex.x, 1.0 - tex.x) * 6.2831853;
        float w = 0.64 * (1.0 - 0.25 * clamp(h, -1.0, 1.0));
        float edge = length(vec2(angle / w, h));
        return 1.0 - smoothstep(0.76, 1.02, edge);
      }
    `);
    if (fluff) {
      shader.fragmentShader = shader.fragmentShader.replace('#include <alphatest_fragment>', /* glsl */ `
        diffuseColor.a *= 1.0 - smoothstep(0.08, 0.72, jerryBeakClearMask(vJerrySurfaceUv));
        #include <alphatest_fragment>
      `);
    } else {
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <color_fragment>', /* glsl */ `
          #include <color_fragment>
          float collarAO = jerryBeakClearMask(vJerrySurfaceUv);
          // Sutil oclusão nas peninhas limítrofes que abraçam a base do bico
          diffuseColor.rgb *= mix(1.0, 0.74, collarAO * 0.48);
        `)
        .replace('#include <lights_fragment_end>', /* glsl */ `
          #include <lights_fragment_end>
          {
            float fres = pow(1.0 - max(dot(normalize(normal), normalize(vViewPosition)), 0.0), 3.0);
            reflectedLight.indirectSpecular += vec3(0.05, 0.28, 0.80) * fres * 0.14;
          }
        `);
    }
  };
  mat.customProgramCacheKey = () => (fluff ? 'jerry-bare-cheek-fluff-v5' : 'jerry-bare-cheek-v5');
  return mat;
}

/** Iridescência azul estrutural simples para superfícies empenadas sem bochecha nua. */
function withPlumageSheen(mat, strength = 0.12) {
  mat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <lights_fragment_end>', /* glsl */ `
      #include <lights_fragment_end>
      {
        float fres = pow(1.0 - max(dot(normalize(normal), normalize(vViewPosition)), 0.0), 3.1);
        reflectedLight.indirectSpecular += vec3(0.05, 0.28, 0.82) * fres * ${strength.toFixed(3)};
      }
    `);
  };
  mat.customProgramCacheKey = () => `jerry-plumage-sheen-v3-${strength.toFixed(2)}`;
  return mat;
}

// ---------------------------------------------------------------------------
// Materiais (compartilhados)
// ---------------------------------------------------------------------------
let M = null;

export function birdMaterials() {
  if (M) return M;
  const keep = (m) => ((m.userData.keep = true), m);

  const body = bodyCanvases(77);
  const bodyMap = toTexture(body.col, { srgb: true });
  const bodyNormal = normalFromWrap(body.hgt, body.S, body.S, 1.15);
  const bodyRough = toTexture(body.rgh);

  const edge = { srgb: true, wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping };
  const mkFeather = (seed, top, mid, tip, opts, underside, irid) => {
    const f = featherCanvases(seed, top, mid, tip, opts);
    const map = toTexture(f.col, edge);
    const nrm = normalFrom(f.hgt, f.W, f.H, 1.35, false, THREE.ClampToEdgeWrapping);
    const mat = new THREE.MeshPhysicalMaterial({
      map,
      normalMap: nrm,
      normalScale: new THREE.Vector2(0.36, 0.36),
      alphaTest: 0.42,
      alphaToCoverage: true,
      side: THREE.DoubleSide,
      roughness: 0.68,
      sheen: 0.24,
      sheenRoughness: 0.62,
      sheenColor: new THREE.Color(0x3a82e6),
    });
    return keep(enhanceFeatherMaterial(mat, underside, irid));
  };

  // Paleta rica e saturada de arara-azul-grande (Anodorhynchus hyacinthinus):
  // azul-cobalto profundo → azul-real → pontas índigo/ultramar (sem estourar no reflexo)
  const flightMat = mkFeather(5, '#1f5ec2', '#1544a4', '#091f58', { taper: 3.4, asymmetry: [0.70, 0.96], emarginate: 0.20, downyRoot: 0.12 }, 0.10, 0.24);
  const secondaryMat = mkFeather(11, '#2060c4', '#1646a6', '#0c296c', { taper: 4.8, asymmetry: [0.80, 0.96], emarginate: 0.0, downyRoot: 0.14 }, 0.15, 0.22);
  const covertMat = mkFeather(9, '#2468cb', '#194fb0', '#123b8f', { taper: 6.0, asymmetry: [0.88, 0.94], emarginate: 0.0, downyRoot: 0.16 }, 0.54, 0.24);
  const scapularMat = mkFeather(7, '#2262c2', '#174aa6', '#113785', { taper: 5.8, asymmetry: [0.90, 0.92], emarginate: 0.0, downyRoot: 0.18 }, 0.65, 0.22);
  const underwingMat = mkFeather(8, '#1a498c', '#13366e', '#0d244d', { taper: 5.2, asymmetry: [0.84, 0.92], emarginate: 0.0, downyRoot: 0.16 }, 0.45, 0.16);
  const tailMat = mkFeather(13, '#2161c2', '#15439c', '#081d52', { taper: 1.65, asymmetry: [0.84, 0.92], emarginate: 0.0, downyRoot: 0.10 }, 0.13, 0.26);

  const beak = beakCanvases(31);
  const beakMap = toTexture(beak.col, { srgb: true });
  const beakNorm = normalFromWrap(beak.hgt, beak.W, beak.H, 1.05);

  const beakInner = beakInnerCanvases(47);
  const beakInnerMap = toTexture(beakInner.col, { srgb: true, wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping });
  const beakInnerNorm = normalFrom(beakInner.hgt, beakInner.W, beakInner.H, 1.45, false, THREE.ClampToEdgeWrapping);

  const pal = palateCanvases(53);
  const palateMap = toTexture(pal.col, { srgb: true, wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping });
  const palateNorm = normalFrom(pal.hgt, pal.W, pal.H, 1.15, false, THREE.ClampToEdgeWrapping);

  const tng = tongueCanvases();
  const tongueMap = toTexture(tng.col, { srgb: true, wrapT: THREE.ClampToEdgeWrapping });
  const tongueNorm = normalFrom(tng.hgt, tng.W, tng.H, 0.95, false);

  const bareSkin = bareSkinCanvases(91, false);
  const skinMap = toTexture(bareSkin.col, { srgb: true });
  const skinNorm = normalFromWrap(bareSkin.hgt, bareSkin.S, bareSkin.S, 1.1);

  const lappetSkin = bareSkinCanvases(97, true);
  const lappetMap = toTexture(lappetSkin.col, { srgb: true, wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping });
  const lappetNorm = normalFrom(lappetSkin.hgt, lappetSkin.S, lappetSkin.S, 1.85, false, THREE.ClampToEdgeWrapping);

  const foot = footCanvases(64);
  const toe = footCanvases(129, true);
  const clawMap = toTexture(clawCanvas(), { srgb: true, wrapT: THREE.ClampToEdgeWrapping });
  const bark = barkCanvases(21);

  const end = makeCanvas(128, 128);
  const wood = ctx2d(end);
  wood.fillStyle = '#aa7a50';
  wood.fillRect(0, 0, 128, 128);
  const grain = mulberry32(215);
  for (let r = 3; r < 80; r += 2 + grain() * 4) {
    wood.beginPath();
    wood.ellipse(59, 64, r, r * (0.91 + grain() * 0.16), 0.25, 0, Math.PI * 2);
    wood.strokeStyle = grain() < 0.66 ? '#806044' : '#bd9063';
    wood.lineWidth = 0.55 + grain() * 1.3;
    wood.stroke();
  }
  wood.strokeStyle = '#644933';
  wood.lineWidth = 1.35;
  for (const [x, y] of [[8, 33], [102, 9], [107, 114], [3, 94]]) {
    wood.beginPath();
    wood.moveTo(x, y);
    wood.lineTo((x * 2 + 60) / 3, (y * 2 + 64) / 3);
    wood.lineTo((x + 60) / 2, (y + 64) / 2);
    wood.stroke();
  }

  const sheen = { sheen: 0.26, sheenRoughness: 0.58, sheenColor: new THREE.Color(0x3a82e6) };
  const plumage = (rep, ns, color, vertexColors = false) => {
    const m = new THREE.MeshPhysicalMaterial({
      color,
      vertexColors,
      map: bodyMap.clone(),
      normalMap: bodyNormal.clone(),
      roughnessMap: bodyRough.clone(),
      normalScale: new THREE.Vector2(ns, ns),
      roughness: 0.84,
      ...sheen,
    });
    m.map.repeat.set(...rep);
    m.normalMap.repeat.set(...rep);
    m.roughnessMap.repeat.set(...rep);
    m.map.needsUpdate = m.normalMap.needsUpdate = m.roughnessMap.needsUpdate = true;
    return keep(m);
  };

  const scaledSkin = ({ col, relief, W, H }) => keep(new THREE.MeshStandardMaterial({
    color: 0xb9b1ad,
    map: toTexture(col, { srgb: true, wrapT: THREE.ClampToEdgeWrapping }),
    normalMap: normalFrom(relief, W, H, 2.30),
    roughness: 0.89,
  }));

  M = {
    body: withBareCheek(plumage([8, 7], 0.28, 0xffffff, true)),
    wingBase: withPlumageSheen(plumage([5, 4], 0.26, 0x1649a4), 0.10),
    legPlumage: withPlumageSheen(plumage([3, 3], 0.24, 0x153b75), 0.10),
    flight: flightMat,
    secondary: secondaryMat,
    covert: covertMat,
    scapular: scapularMat,
    underwing: underwingMat,
    tail: tailMat,
    beak: keep(new THREE.MeshPhysicalMaterial({
      map: beakMap,
      normalMap: beakNorm,
      normalScale: new THREE.Vector2(0.42, 0.42),
      roughness: 0.58,
      clearcoat: 0.10,
      clearcoatRoughness: 0.56,
    })),
    beakEdge: keep(new THREE.MeshPhysicalMaterial({
      map: beakMap,
      normalMap: beakNorm,
      normalScale: new THREE.Vector2(0.40, 0.40),
      color: 0xd0cac2,
      roughness: 0.60,
      clearcoat: 0.08,
      clearcoatRoughness: 0.58,
    })),
    beakInner: keep(new THREE.MeshPhysicalMaterial({
      map: beakInnerMap,
      normalMap: beakInnerNorm,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughness: 0.46,
      clearcoat: 0.24,
      clearcoatRoughness: 0.36,
      side: THREE.DoubleSide,
    })),
    nostril: keep(new THREE.MeshStandardMaterial({ color: 0x100f12, roughness: 0.94 })),
    skin: keep(new THREE.MeshStandardMaterial({
      color: 0xffba14,
      map: skinMap,
      normalMap: skinNorm,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughness: 0.66,
      side: THREE.DoubleSide,
    })),
    lappet: keep(new THREE.MeshStandardMaterial({
      color: 0xffb812,
      map: lappetMap,
      normalMap: lappetNorm,
      normalScale: new THREE.Vector2(0.95, 0.95),
      roughness: 0.64,
      side: THREE.DoubleSide,
    })),
    eye: keep(new THREE.MeshPhysicalMaterial({
      map: toTexture(eyeCanvas(), { srgb: true, wrapS: THREE.RepeatWrapping, wrapT: THREE.ClampToEdgeWrapping }),
      roughness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      reflectivity: 0.95,
    })),
    tongue: keep(new THREE.MeshPhysicalMaterial({
      map: tongueMap,
      normalMap: tongueNorm,
      normalScale: new THREE.Vector2(0.38, 0.38),
      roughness: 0.38,
      clearcoat: 0.55,
      clearcoatRoughness: 0.28,
    })),
    mouth: keep(new THREE.MeshPhysicalMaterial({
      color: 0x45202a,
      roughness: 0.40,
      clearcoat: 0.40,
      clearcoatRoughness: 0.28,
      side: THREE.DoubleSide,
    })),
    palate: keep(new THREE.MeshPhysicalMaterial({
      map: palateMap,
      normalMap: palateNorm,
      normalScale: new THREE.Vector2(0.42, 0.42),
      roughness: 0.42,
      clearcoat: 0.36,
      clearcoatRoughness: 0.30,
      side: THREE.DoubleSide,
    })),
    throat: keep(new THREE.MeshStandardMaterial({ color: 0x14080d, roughness: 0.72, side: THREE.DoubleSide })),
    gape: keep(new THREE.MeshPhysicalMaterial({ color: 0x5c2c38, roughness: 0.48, clearcoat: 0.25, side: THREE.DoubleSide })),
    lid: keep(new THREE.MeshStandardMaterial({ color: 0x45403a, roughness: 0.74 })),
    feet: scaledSkin(foot),
    toe: scaledSkin(toe),
    claw: keep(new THREE.MeshPhysicalMaterial({ map: clawMap, bumpMap: clawMap, bumpScale: 0.00032, roughness: 0.46, clearcoat: 0.22, clearcoatRoughness: 0.50 })),
    bark: keep(new THREE.MeshStandardMaterial({ map: toTexture(bark.col, { srgb: true }), normalMap: normalFromWrap(bark.hgt, bark.W, bark.H, 3), roughness: 0.9 })),
    endWood: keep(new THREE.MeshStandardMaterial({ map: toTexture(end, { srgb: true }), normalMap: normalFromWrap(end, 128, 128, 0.9), roughness: 0.87 })),
    wood: keep(new THREE.MeshPhysicalMaterial({ color: 0x6b4426, roughness: 0.45, clearcoat: 0.35, clearcoatRoughness: 0.4 })),
    brass: keep(new THREE.MeshStandardMaterial({ color: 0xc09a4a, roughness: 0.3, metalness: 0.9 })),
    ceramic: keep(new THREE.MeshPhysicalMaterial({ color: 0x2f5fbf, roughness: 0.2, clearcoat: 0.8 })),
    seed: keep(new THREE.MeshStandardMaterial({ roughness: 0.75 })),
    feed: keep(new THREE.MeshStandardMaterial({ color: 0x6f5235, roughness: 0.87 })),
  };
  M.bark.map.repeat.set(1, 3);
  M.bark.normalMap.repeat.set(1, 3);
  return M;
}
