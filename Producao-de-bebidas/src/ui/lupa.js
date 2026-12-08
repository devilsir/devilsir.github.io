// Lupa microscópica opcional: leveduras, açúcar, etanol e CO2 proporcionais ao estado do vaso em foco (representação esquemática).
let raf = 0;
export function iniciar(app) {
  const cv = document.querySelector('#lupa canvas');
  const leg = document.querySelector('#lupa .lupa-leg');
  const ctx = cv.getContext('2d');
  const loop = () => {
    raf = requestAnimationFrame(loop);
    const t = app.motor.anim.t;
    const cel = app.estacao?.celula;
    const v = cel ? Object.values(cel.vasos).find((x) => x.taxaCO2 != null) || Object.values(cel.vasos).at(-1) : null;
    const p = v?.props || app.lote?.props || {};
    const atividade = Math.min(1, (v?.taxaCO2 || 0) / 4);
    const nAcucar = Math.round(Math.min(60, (p.brix || 0) * 3));
    const nEtanol = Math.round(Math.min(60, (p.abv || 0) * 4));
    const nLev = Math.round(Math.min(18, (p.leveduraViab || 0) * 18));
    ctx.fillStyle = '#e9f3f7'; ctx.fillRect(0, 0, 300, 300);
    const rnd = (i, k) => Math.abs(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1;
    for (let i = 0; i < nAcucar; i++) { const x = 20 + rnd(i, 1) * 260 + Math.sin(t + i) * 3, y = 20 + rnd(i, 2) * 260; ctx.fillStyle = '#e0a020'; ctx.beginPath(); ctx.moveTo(x, y - 5); for (let k = 1; k < 6; k++) ctx.lineTo(x + 5 * Math.sin((k * Math.PI) / 3), y - 5 * Math.cos((k * Math.PI) / 3)); ctx.closePath(); ctx.fill(); }
    for (let i = 0; i < nEtanol; i++) { const x = 20 + rnd(i, 3) * 260, y = 20 + rnd(i, 4) * 260 + Math.cos(t * 0.7 + i) * 3; ctx.fillStyle = '#3a7bd5'; ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.arc(x + 6, y, 3, 0, 7); ctx.fill(); }
    for (let i = 0; i < nLev; i++) { const x = 40 + rnd(i, 5) * 220, y = 40 + rnd(i, 6) * 220; ctx.fillStyle = '#d8cfa8'; ctx.strokeStyle = '#8a7a4a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y, 14, 11, rnd(i, 7) * 3, 0, 7); ctx.fill(); ctx.stroke(); if (atividade > 0.1 && i % 3 === 0) { ctx.beginPath(); ctx.arc(x + 13, y - 6, 5 + 2 * Math.sin(t * 2 + i), 0, 7); ctx.fill(); ctx.stroke(); } }
    const nB = Math.round(atividade * 25);
    for (let i = 0; i < nB; i++) { const x = 20 + rnd(i, 8) * 260, y = 300 - ((t * 60 * (0.5 + rnd(i, 9)) + rnd(i, 10) * 300) % 300); ctx.strokeStyle = '#7aa'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.stroke(); }
    ctx.strokeStyle = '#333'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(150, 150, 146, 0, 7); ctx.stroke();
    leg.textContent = `Esquema (fora de escala): ⬡ açúcar ${nAcucar} · ∞ etanol ${nEtanol} · ⬭ leveduras ${nLev} · ○ CO₂ ${nB}. ${v ? v.nome : 'lote'}.`;
  };
  cancelAnimationFrame(raf); loop();
}
export function parar() { cancelAnimationFrame(raf); }
