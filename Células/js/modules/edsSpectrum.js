// Shared didactic EDS rendering for the 3D LCD and sidebar.
export function drawEdsSpectrum(ctx, { elements = [], beamOn, selected = 'all', x = 0, y = 0, w, h }) {
  ctx.save();
  ctx.translate(x, y);
  const u = w / 480;
  ctx.scale(u, u);
  const W = 480, H = h / u;
  const left = 45, right = 460, top = 64, bottom = H - 43;
  const maxKev = Math.max(8, Math.ceil((Math.max(0, ...elements.map(e => e.kev)) + 0.5) / 2) * 2);
  const graphX = kev => left + kev / maxKev * (right - left);
  const peaks = elements.filter(e => Number.isFinite(e.kev) && e.kev >= 0);
  const signal = kev => 0.105 * (1 - Math.exp(-kev * 5)) * Math.exp(-kev * 0.48)
    + peaks.reduce((sum, e) => sum + Math.max(0, e.wt) / 65 * Math.exp(-0.5 * ((kev - e.kev) / 0.070) ** 2), 0);
  const steps = 620;
  const values = beamOn ? Array.from({length: steps + 1}, (_, i) => signal(i / steps * maxKev)) : [];
  const ceiling = 1.1 * Math.max(0.03, ...values, ...peaks.map(e => beamOn ? signal(e.kev) : 0));
  const graphY = v => bottom - v / ceiling * (bottom - top);
  const line = (ax, ay, bx, by) => { ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); };
  ctx.fillStyle = '#0b1726';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#d6e4f0';
  ctx.font = '600 14px system-ui, sans-serif';
  ctx.fillText('Intensidade relativa (u.a.)', left, 19);
  ctx.textBaseline = 'middle';
  for (let i = 0; i <= 4; i++) {
    const gy = bottom - i / 4 * (bottom - top);
    ctx.strokeStyle = i === 0 ? '#688297' : '#263b50';
    line(left, gy, right, gy);
  }
  for (let kev = 0; kev <= maxKev; kev += 2) {
    const gx = graphX(kev);
    ctx.strokeStyle = kev ? '#263b50' : '#688297';
    line(gx, top, gx, bottom + 4);
    ctx.fillStyle = '#b4c7d9';
    ctx.font = '12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(kev), gx, bottom + 14);
  }
  ctx.fillStyle = '#d6e4f0';
  ctx.fillText('Energia (keV)', (left + right) / 2, bottom + 30);
  if (!beamOn) {
    ctx.fillStyle = '#f4ae84';
    ctx.font = '600 17px system-ui, sans-serif';
    ctx.fillText('Feixe desligado · sem sinal', (left + right) / 2, (top + bottom) / 2);
    ctx.restore();
    return;
  }
  ctx.beginPath();
  values.forEach((v, i) => {
    const px = left + i / steps * (right - left), py = graphY(v);
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  });
  ctx.lineTo(right, bottom);
  ctx.lineTo(left, bottom);
  ctx.closePath();
  const gradient = ctx.createLinearGradient(0, top, 0, bottom);
  gradient.addColorStop(0, 'rgba(60,218,244,0.38)');
  gradient.addColorStop(1, 'rgba(60,218,244,0.03)');
  ctx.fillStyle = gradient;
  ctx.fill();
  ctx.beginPath();
  values.forEach((v, i) => {
    const px = left + i / steps * (right - left), py = graphY(v);
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  });
  ctx.strokeStyle = '#65e6fa';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Keep neighboring labels readable without shifting the energy markers.
  const lanes = [left - 44, left - 44];
  const labels = [];
  for (const e of [...peaks].sort((a, b) => a.kev - b.kev)) {
    const px = graphX(e.kev), py = graphY(signal(e.kev));
    const lane = px - lanes[0] >= 37 || lanes[0] <= lanes[1] ? 0 : 1;
    const lx = Math.min(right - 17, Math.max(px, lanes[lane] + 37, left + 12));
    lanes[lane] = lx;
    labels.push({ e, px, py, lx, ly: 35 + lane * 19 });
  }
  for (const {e, px, py, lx, ly} of labels) {
    const highlighted = selected === e.symbol;
    ctx.globalAlpha = selected === 'all' || selected === 'off' || highlighted ? 1 : 0.55;
    ctx.strokeStyle = e.color;
    ctx.lineWidth = highlighted ? 1.7 : 1;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px, ly + 12);
    ctx.lineTo(lx, ly + 5);
    ctx.stroke();
    ctx.fillStyle = e.color;
    ctx.beginPath();
    ctx.arc(px, py, highlighted ? 4 : 2.7, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const {e, lx, ly} of labels) {
    ctx.globalAlpha = 1;
    ctx.fillStyle = selected === e.symbol ? '#254055' : '#152438';
    ctx.fillRect(lx - 15, ly - 8, 30, 16);
    ctx.fillStyle = '#eef7ff';
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.fillText(e.symbol, lx, ly);
  }
  ctx.restore();
}
