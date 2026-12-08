export { CAMPOS_NEUBAUER } from '../../sim/neubauer.js';

/** Retículo de Neubauer melhorado: 9 quadrados de 1 mm, centro 5×5 e cantos 4×4. */
export function desenharGradeNeubauer(ctx, x, y, pxPorMM, cor = '#305064') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(pxPorMM, pxPorMM);
  ctx.strokeStyle = cor;
  ctx.lineWidth = 1.25 / pxPorMM;

  const linha = (x1, y1, x2, y2) => { ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); };
  ctx.beginPath();
  const offsets = pxPorMM >= 115 ? [-0.01, 0, 0.01] : [0];
  for (const p of [-1.5, -0.5, 0.5, 1.5]) {
    for (const o of offsets) {
      linha(p + o, -1.5, p + o, 1.5);
      linha(-1.5, p + o, 1.5, p + o);
    }
  }
  ctx.stroke();

  ctx.lineWidth = 0.72 / pxPorMM;
  ctx.beginPath();
  for (const x0 of [-1.5, 0.5]) for (const y0 of [-1.5, 0.5]) {
    for (const p of [0.25, 0.5, 0.75]) {
      linha(x0 + p, y0, x0 + p, y0 + 1);
      linha(x0, y0 + p, x0 + 1, y0 + p);
    }
  }
  for (let i = 1; i < 5; i++) {
    const p = -0.5 + i * 0.2;
    for (const o of offsets) {
      linha(p + o, -1.5, p + o, 1.5);
      linha(-1.5, p + o, 1.5, p + o);
    }
  }
  ctx.stroke();

  if (pxPorMM >= 60) {
    ctx.globalAlpha *= 0.47;
    ctx.beginPath();
    for (let i = 1; i < 20; i++) {
      if (i % 4 === 0) continue;
      const p = -0.5 + i * 0.05;
      linha(p, -1.5, p, 1.5);
      linha(-1.5, p, 1.5, p);
    }
    ctx.stroke();
  }
  ctx.restore();
}
