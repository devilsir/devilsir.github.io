// Gráfico legível dos ensaios (valores MEDIDOS) ao longo do tempo simulado. Inválidos: marcador vazado + ⚠.
export function desenharGrafico(cv, ensaios, titulo) {
  const ctx = cv.getContext('2d');
  const W = cv.width;
  const H = cv.height;
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, W, H);

  const pts = ensaios
    .filter((e) => typeof e.resultado.valor === 'number')
    .map((e) => ({ x: e.t, y: e.resultado.valor, ok: e.resultado.valido !== false, id: e.amostraId, ponto: e.ponto }));

  ctx.fillStyle = '#18232c';
  ctx.font = 'bold 21px "Segoe UI", system-ui';
  ctx.fillText(`${titulo} ${ensaios[0]?.resultado.unidade ? `(${ensaios[0].resultado.unidade})` : ''}`, 18, 30);

  if (!pts.length) {
    ctx.fillStyle = '#5e6e7b';
    ctx.font = '17px "Segoe UI", system-ui';
    ctx.fillText('Sem valores numéricos registrados.', 18, 76);
    return;
  }

  const m = { l: 78, r: 24, t: 78, b: 56 };
  let x0 = Math.min(...pts.map((p) => p.x));
  let x1 = Math.max(...pts.map((p) => p.x));
  let y0 = Math.min(...pts.map((p) => p.y));
  let y1 = Math.max(...pts.map((p) => p.y));
  if (x1 - x0 < 1e-6) { x0 -= 1; x1 += 1; }
  const py = (y1 - y0) * 0.16 || Math.abs(y1) * 0.1 || 1;
  y0 -= py;
  y1 += py;

  const X = (x) => m.l + ((x - x0) / (x1 - x0)) * (W - m.l - m.r);
  const Y = (y) => H - m.b - ((y - y0) / (y1 - y0)) * (H - m.t - m.b);

  // Fundo suave da área de plotagem
  ctx.fillStyle = '#faf9f6';
  ctx.fillRect(m.l, m.t, W - m.l - m.r, H - m.t - m.b);

  // Grade horizontal e rótulos Y
  ctx.strokeStyle = '#e5e0d7';
  ctx.lineWidth = 1.2;
  ctx.font = '16px ui-monospace, Consolas, monospace';
  ctx.fillStyle = '#5e6e7b';
  for (let i = 0; i <= 4; i++) {
    const y = y0 + ((y1 - y0) * i) / 4;
    const pyLine = Y(y);
    ctx.beginPath();
    ctx.moveTo(m.l, pyLine);
    ctx.lineTo(W - m.r, pyLine);
    ctx.stroke();
    ctx.fillText(Number(y.toPrecision(4)).toString(), 8, pyLine + 5);
  }

  // Rótulos X
  for (let i = 0; i <= 4; i++) {
    const x = x0 + ((x1 - x0) * i) / 4;
    const txt = x >= 48 ? `${(x / 24).toFixed(1)} d` : `${x.toFixed(1)} h`;
    ctx.fillText(txt, X(x) - 20, H - 26);
  }
  ctx.font = '14px "Segoe UI", system-ui';
  ctx.fillStyle = '#738391';
  ctx.fillText('Tempo simulado da coleta', W / 2 - 84, H - 7);

  const porPonto = {};
  for (const p of pts) (porPonto[p.ponto] ||= []).push(p);
  const marcas = ['circle', 'square', 'triangle', 'diamond'];
  const cores = ['#0f766e', '#c86428', '#6d28d9', '#15803d'];

  Object.entries(porPonto).forEach(([ponto, arr], k) => {
    arr.sort((a, b) => a.x - b.x);
    const cor = cores[k % 4];
    ctx.strokeStyle = cor;
    ctx.lineWidth = 3;
    ctx.setLineDash(k % 2 ? [8, 5] : []);
    ctx.beginPath();
    arr.filter((p) => p.ok).forEach((p, i) => (i ? ctx.lineTo(X(p.x), Y(p.y)) : ctx.moveTo(X(p.x), Y(p.y))));
    ctx.stroke();
    ctx.setLineDash([]);

    for (const p of arr) {
      marca(ctx, marcas[k % 4], X(p.x), Y(p.y), 7.5, cor, p.ok);
      if (!p.ok) {
        ctx.fillStyle = '#a16207';
        ctx.font = 'bold 16px "Segoe UI", system-ui';
        ctx.fillText('⚠', X(p.x) + 9, Y(p.y) - 8);
      }
    }

    // Legenda separada acima da área de plotagem
    const lx = 24 + (k % 3) * 195;
    const ly = 54;
    marca(ctx, marcas[k % 4], lx, ly, 5.5, cor, true);
    ctx.fillStyle = '#364552';
    ctx.font = '600 15px "Segoe UI", system-ui';
    ctx.fillText(ponto.slice(0, 18), lx + 12, ly + 5);
  });
}

function marca(ctx, tipo, x, y, r, cor, cheio) {
  ctx.beginPath();
  if (tipo === 'circle') ctx.arc(x, y, r, 0, Math.PI * 2);
  else if (tipo === 'square') ctx.rect(x - r, y - r, 2 * r, 2 * r);
  else if (tipo === 'triangle') { ctx.moveTo(x, y - r); ctx.lineTo(x + r, y + r); ctx.lineTo(x - r, y + r); ctx.closePath(); }
  else { ctx.moveTo(x, y - r); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r, y); ctx.closePath(); }
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = cor;
  ctx.fillStyle = cheio ? cor : '#ffffff';
  ctx.fill();
  ctx.stroke();
}
