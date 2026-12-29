// Cenário do auditório: cortina de veludo, raios dourados atrás da roda e chão polido.
// É pintado uma vez por tamanho de janela, então não custa nada durante o jogo.

export function paintStage(canvas, { focusX = 0.78, focusY = 0.6, floorY = 0.9 } = {}) {
  const w = Math.max(1, innerWidth), h = Math.max(1, innerHeight);
  canvas.width = w; canvas.height = h;
  const g = canvas.getContext('2d');
  const fx = focusX * w, fy = focusY * h, floor = Math.round(h * floorY);
  const reach = Math.max(w, h);

  const base = g.createRadialGradient(fx, fy, 0, fx, fy, reach * 0.95);
  base.addColorStop(0, '#2a3fc4'); base.addColorStop(0.32, '#17258a'); base.addColorStop(0.68, '#0b1250'); base.addColorStop(1, '#060a2c');
  g.fillStyle = base; g.fillRect(0, 0, w, floor);

  // Dobras do veludo: três ondas somadas para nenhuma prega sair igual à outra.
  const fold = Math.max(46, Math.min(84, w / 17));
  for (let x = 0; x < w; x += 2) {
    const p = x / fold;
    const v = Math.sin(p * 2.1) * 0.5 + Math.sin(p * 4.7 + 1.3) * 0.28 + Math.sin(p * 0.83 + 0.6) * 0.32;
    g.fillStyle = v > 0 ? `rgba(120,146,255,${v * 0.1})` : `rgba(2,4,26,${-v * 0.42})`;
    g.fillRect(x, 0, 2, floor);
  }

  // Raios art déco abrindo por trás da roda.
  g.save();
  g.beginPath(); g.rect(0, 0, w, floor); g.clip();
  g.translate(fx, fy); g.globalCompositeOperation = 'lighter';
  const rays = 28;
  const ray = g.createRadialGradient(0, 0, 0, 0, 0, reach * 0.62);
  const force = w < 900 ? 0.55 : 1; // no celular os raios passam por trás do texto
  ray.addColorStop(0, `rgba(255,205,105,${0.26 * force})`); ray.addColorStop(0.45, `rgba(255,190,85,${0.07 * force})`); ray.addColorStop(1, 'rgba(255,190,85,0)');
  g.fillStyle = ray;
  for (let i = 0; i < rays; i += 1) {
    const a = (i / rays) * Math.PI * 2;
    g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, reach, a, a + Math.PI / rays); g.closePath(); g.fill();
  }
  const halo = g.createRadialGradient(0, 0, 0, 0, 0, Math.min(w, h) * 0.55);
  halo.addColorStop(0, `rgba(110,140,255,${0.42 * force})`); halo.addColorStop(1, 'rgba(110,140,255,0)');
  g.fillStyle = halo; g.fillRect(-reach, -reach, reach * 2, reach * 2);
  g.restore();

  // Bambolina no alto, com franja dourada.
  const drop = Math.min(13, Math.max(8, h * 0.014)), swag = Math.max(64, w / 15);
  g.save();
  g.beginPath(); g.moveTo(0, 0);
  for (let x = 0; x < w; x += swag) g.quadraticCurveTo(x + swag / 2, drop * 2.1, x + swag, drop * 0.7);
  g.lineTo(w + swag, 0); g.closePath();
  g.shadowColor = 'rgba(0,0,10,.65)'; g.shadowBlur = 18; g.shadowOffsetY = 6;
  const cloth = g.createLinearGradient(0, 0, 0, drop * 1.5);
  cloth.addColorStop(0, '#070c36'); cloth.addColorStop(1, '#1d2f9c');
  g.fillStyle = cloth; g.fill();
  g.shadowColor = 'transparent';
  g.strokeStyle = '#c8953a'; g.lineWidth = 2; g.stroke();
  g.restore();

  // Chão: reflexo do palco com perspectiva.
  const ground = g.createLinearGradient(0, floor, 0, h);
  ground.addColorStop(0, '#1a2c9d'); ground.addColorStop(0.1, '#0c1560'); ground.addColorStop(1, '#04071f');
  g.fillStyle = ground; g.fillRect(0, floor, w, h - floor);
  g.save();
  g.beginPath(); g.rect(0, floor, w, h - floor); g.clip(); g.globalCompositeOperation = 'lighter';
  const pool = g.createRadialGradient(fx, floor, 0, fx, floor, w * 0.42);
  pool.addColorStop(0, 'rgba(255,200,110,.4)'); pool.addColorStop(0.5, 'rgba(90,110,255,.16)'); pool.addColorStop(1, 'rgba(90,110,255,0)');
  g.fillStyle = pool; g.fillRect(0, floor, w, h - floor);
  g.restore();
  const edge = g.createLinearGradient(0, 0, w, 0);
  edge.addColorStop(0, 'rgba(244,193,61,0)'); edge.addColorStop(focusX, 'rgba(255,226,150,.85)'); edge.addColorStop(1, 'rgba(244,193,61,.1)');
  g.fillStyle = edge; g.fillRect(0, floor, w, 1.5);

  // Escurece as pontas e quebra as faixas do degradê com um grão fino.
  const vignette = g.createRadialGradient(w * 0.55, h * 0.5, h * 0.4, w * 0.5, h * 0.5, reach * 0.78);
  vignette.addColorStop(0, 'rgba(2,3,20,0)'); vignette.addColorStop(1, 'rgba(2,3,20,.62)');
  g.fillStyle = vignette; g.fillRect(0, 0, w, h);
  const grain = document.createElement('canvas'); grain.width = 128; grain.height = 128;
  const n = grain.getContext('2d'); const img = n.createImageData(128, 128);
  for (let i = 0; i < img.data.length; i += 4) { const v = Math.random() * 255; img.data[i] = v; img.data[i + 1] = v; img.data[i + 2] = v; img.data[i + 3] = 9; }
  n.putImageData(img, 0, 0);
  g.fillStyle = g.createPattern(grain, 'repeat'); g.fillRect(0, 0, w, h);
}
