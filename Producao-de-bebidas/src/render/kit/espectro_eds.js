const TAU = Math.PI * 2;

/** Desenha espectro EDS (portado de Células/edsSpectrum.js) ou espectro UV-Vis OD600/Cor num contexto 2D! */
export function desenharEspectroEDS(ctx, { elementos = [], ativo = true, modo = 'edx', od600 = 1.15, abs420 = 0.42, abs520 = 0.24, w = 480, h = 280 } = {}) {
  ctx.save();
  ctx.fillStyle = '#0b1726';
  ctx.fillRect(0, 0, w, h);
  const left = 44, right = w - 16, top = 46, bottom = h - 38;
  ctx.fillStyle = '#7ce4f5';
  ctx.font = '700 13px Consolas, monospace';
  ctx.textAlign = 'left';
  ctx.fillText(modo === 'edx' ? 'SHIMADZU RAYNY EDX-720 · FLUORESCÊNCIA DE RAIOS X (keV)' : 'ESPECTROFOTÔMETRO UV-VIS · OD600 BIOMASSA & COR (420–600 nm)', 12, 20);

  // Grade
  for (let i = 0; i <= 4; i++) {
    const gy = bottom - (i / 4) * (bottom - top);
    ctx.strokeStyle = i === 0 ? '#688297' : '#22364a';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(left, gy); ctx.lineTo(right, gy); ctx.stroke();
  }

  if (modo === 'uvvis') {
    // Espectro de absorbância UV-Vis (350..700 nm) destacando 420 nm (Cor EBC), 520 nm (Antocianinas) e 600 nm (OD600 Leveduras!)
    const lMin = 350, lMax = 700;
    const gx = (nm) => left + ((nm - lMin) / (lMax - lMin)) * (right - left);
    const sig = (nm) => {
      const base = Math.max(0.04, od600 * 0.65 * Math.pow(600 / nm, 0.7));
      const p420 = abs420 * Math.exp(-0.5 * ((nm - 420) / 36) ** 2);
      const p520 = abs520 * Math.exp(-0.5 * ((nm - 520) / 34) ** 2);
      return base + p420 + p520;
    };
    const maxA = Math.max(1.5, sig(420), sig(520), od600) * 1.15;
    const gy = (a) => bottom - (a / maxA) * (bottom - top);

    ctx.beginPath();
    for (let nm = lMin; nm <= lMax; nm += 4) {
      const x = gx(nm), y = gy(sig(nm));
      if (nm === lMin) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.lineTo(right, bottom); ctx.lineTo(left, bottom); ctx.closePath();
    const gr = ctx.createLinearGradient(0, top, 0, bottom);
    gr.addColorStop(0, 'rgba(56,189,248,0.42)');
    gr.addColorStop(1, 'rgba(56,189,248,0.04)');
    ctx.fillStyle = gr; ctx.fill();

    ctx.beginPath();
    for (let nm = lMin; nm <= lMax; nm += 4) {
      const x = gx(nm), y = gy(sig(nm));
      if (nm === lMin) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.2; ctx.stroke();

    // Marcadores 420 nm, 520 nm e 600 nm (OD600)
    for (const [nm, lbl, cor, val] of [
      [420, `420nm (${abs420.toFixed(2)})`, '#fbbf24', abs420],
      [520, `520nm (${abs520.toFixed(2)})`, '#f472b6', abs520],
      [600, `OD600 = ${od600.toFixed(2)}`, '#4ade80', od600],
    ]) {
      const x = gx(nm), y = gy(sig(nm));
      ctx.strokeStyle = cor; ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.moveTo(x, top + 12); ctx.lineTo(x, bottom); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = cor; ctx.beginPath(); ctx.arc(x, y, 4.5, 0, TAU); ctx.fill();
      ctx.font = '700 11px Consolas, monospace'; ctx.textAlign = 'center';
      ctx.fillText(lbl, Math.min(right - 46, Math.max(left + 46, x)), top + 10);
    }
    ctx.fillStyle = '#b4c7d9'; ctx.font = '11px system-ui, sans-serif'; ctx.textAlign = 'center';
    for (let nm = 350; nm <= 700; nm += 50) ctx.fillText(`${nm}`, gx(nm), bottom + 14);
    ctx.fillText('Comprimento de onda (nm) · Biomassa & Cor', (left + right) / 2, bottom + 29);
    ctx.restore();
    return;
  }

  // Modo EDS / XRF (portado de Células/js/modules/edsSpectrum.js!)
  const maxKev = 10;
  const graphX = (kev) => left + (kev / maxKev) * (right - left);
  const peaks = elementos.filter((e) => Number.isFinite(e.kev) && e.kev >= 0);
  const signal = (kev) => 0.105 * (1 - Math.exp(-kev * 5)) * Math.exp(-kev * 0.48)
    + peaks.reduce((sum, e) => sum + (Math.max(0, e.wt) / 55) * Math.exp(-0.5 * ((kev - e.kev) / 0.11) ** 2), 0);
  const steps = 260;
  const vals = ativo ? Array.from({ length: steps + 1 }, (_, i) => signal((i / steps) * maxKev)) : [];
  const ceil = 1.15 * Math.max(0.08, ...vals, ...peaks.map((e) => (ativo ? signal(e.kev) : 0)));
  const graphY = (v) => bottom - (v / ceil) * (bottom - top);

  ctx.fillStyle = '#b4c7d9'; ctx.font = '11px system-ui, sans-serif'; ctx.textAlign = 'center';
  for (let kev = 0; kev <= maxKev; kev += 2) {
    const gx = graphX(kev);
    ctx.strokeStyle = kev ? '#22364a' : '#688297';
    ctx.beginPath(); ctx.moveTo(gx, top); ctx.lineTo(gx, bottom + 3); ctx.stroke();
    ctx.fillText(String(kev), gx, bottom + 14);
  }
  ctx.fillText('Energia de Raios X (keV)', (left + right) / 2, bottom + 29);

  if (!ativo) {
    ctx.fillStyle = '#fbbf24'; ctx.font = '700 15px system-ui, sans-serif';
    ctx.fillText('Câmara aberta · feche (CLOSE) e pressione START', (left + right) / 2, (top + bottom) / 2);
    ctx.restore();
    return;
  }
  ctx.beginPath();
  vals.forEach((v, i) => {
    const px = left + (i / steps) * (right - left), py = graphY(v);
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  });
  ctx.lineTo(right, bottom); ctx.lineTo(left, bottom); ctx.closePath();
  const gr = ctx.createLinearGradient(0, top, 0, bottom);
  gr.addColorStop(0, 'rgba(60,218,244,0.38)');
  gr.addColorStop(1, 'rgba(60,218,244,0.03)');
  ctx.fillStyle = gr; ctx.fill();

  ctx.beginPath();
  vals.forEach((v, i) => {
    const px = left + (i / steps) * (right - left), py = graphY(v);
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  });
  ctx.strokeStyle = '#65e6fa'; ctx.lineWidth = 1.8; ctx.stroke();

  const lanes = [left - 40, left - 40];
  for (const e of [...peaks].sort((a, b) => a.kev - b.kev)) {
    const px = graphX(e.kev), py = graphY(signal(e.kev));
    const lane = px - lanes[0] >= 36 || lanes[0] <= lanes[1] ? 0 : 1;
    const lx = Math.min(right - 16, Math.max(px, lanes[lane] + 36, left + 14));
    lanes[lane] = lx;
    const ly = 35 + lane * 18;
    ctx.strokeStyle = e.color; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, ly + 8); ctx.lineTo(lx, ly + 4); ctx.stroke();
    ctx.fillStyle = e.color; ctx.beginPath(); ctx.arc(px, py, 3, 0, TAU); ctx.fill();
    ctx.fillStyle = '#152438'; ctx.fillRect(lx - 14, ly - 8, 28, 15);
    ctx.fillStyle = '#eef7ff'; ctx.font = '700 11px system-ui, sans-serif';
    ctx.fillText(e.symbol, lx, ly + 3);
  }
  ctx.restore();
}
