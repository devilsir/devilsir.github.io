// Renderizadores 2D (canvas) das vistas ampliadas dos instrumentos do laboratório.
// Visual refinado de instrumentação científica; retorna a legenda textual acessível.
import { desenharEspectroEDS } from '../estacoes/micro_espectro.js';
import { desenharGradeNeubauer } from '../render/kit/neubauer.js';
import { celulasNaGrade, LADO_GRUPO_NEUBAUER_MM } from '../sim/neubauer.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function vistaRefratometro(ctx, W, H, I) {
  const r = I.refrat;
  if (r.modoLeitura === 'digital') {
    const msg = r.poco?.amostraId ?? (r.poco ? 'Água destilada' : 'Poço vazio');
    ctx.textAlign = 'center';
    ctx.fillStyle = '#92c9e0';
    ctx.font = '700 19px system-ui, sans-serif';
    ctx.fillText('REFRATÔMETRO DIGITAL · 20 °C', W / 2, H * 0.25);
    ctx.fillStyle = '#daf4e7';
    ctx.font = '800 66px system-ui, sans-serif';
    ctx.fillText(r.poco?.medido ? `${r.poco.brix.toFixed(2)} °Brix` : '—', W / 2, H * 0.56);
    ctx.font = '600 20px system-ui, sans-serif';
    ctx.fillText(msg, W / 2, H * 0.78);
    return msg;
  }
  const img = r.imagem();
  const cx = W / 2;
  const cy = H / 2;
  const R = Math.min(W, H) * 0.455;

  // Moldura externa da ocular emborrachada preta com anel metálico chanfrado
  const gradBezel = ctx.createRadialGradient(cx, cy, R - 4, cx, cy, R + 18);
  gradBezel.addColorStop(0, '#070b10');
  gradBezel.addColorStop(0.65, '#1e293b');
  gradBezel.addColorStop(1, '#020617');
  ctx.fillStyle = gradBezel;
  ctx.beginPath();
  ctx.arc(cx, cy, R + 16, 0, Math.PI * 2);
  ctx.fill();

  // Máscara circular preta da ocular (igual aos refratômetros ópticos VEE GEE / ATC reais!)
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.fillStyle = '#090d12';
  ctx.fill();
  ctx.clip();

  // Janela óptica retangular-arqueada central (estilo VEE GEE BX-1 / ATC 0-32% Brix!)
  const winW = R * 1.12;
  const winX = cx - winW / 2;
  const winTop = cy - R * 0.94;
  const winBot = cy + R * 0.94;
  const [e0, e1] = r.escala;
  const y0Scale = cy + R * 0.76;
  const y1Scale = cy - R * 0.76;
  const Y = (v) => y0Scale - ((v - e0) / Math.max(1e-6, e1 - e0)) * (y0Scale - y1Scale);

  ctx.save();
  ctx.beginPath();
  ctx.rect(winX, winTop, winW, winBot - winTop);
  ctx.clip();

  const blur = Math.round((1 - img.nitidez) * 9);
  ctx.filter = `blur(${blur}px)`;

  // Fundo inferior branco iluminado (área clara abaixo da linha de leitura!)
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(winX, winTop, winW, winBot - winTop);

  // Região SUPERIOR azul-celeste/cobalto luminosa acima da linha de leitura (exatamente como nas fotos reais!)
  if (img.linha != null) {
    const yL = Y(Math.min(e1 + 2, Math.max(e0 - 1, img.linha)));
    const gradAzul = ctx.createLinearGradient(0, winTop, 0, yL);
    gradAzul.addColorStop(0, '#0ea5e9');
    gradAzul.addColorStop(0.45, '#38bdf8');
    gradAzul.addColorStop(1, '#7dd3fc');
    ctx.fillStyle = gradAzul;
    ctx.fillRect(winX, winTop, winW, Math.max(0, yL - winTop));
    // Franja difusa se houver resíduo no prisma
    if (img.sintomas.some((s) => s.includes('franja'))) {
      const fr = ctx.createLinearGradient(0, yL - 12, 0, yL + 12);
      fr.addColorStop(0, 'rgba(56,189,248,0.65)');
      fr.addColorStop(0.5, 'rgba(147,197,253,0.45)');
      fr.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = fr;
      ctx.fillRect(winX, yL - 12, winW, 24);
    }
  } else {
    // Sem amostra: campo todo azul-claro uniforme
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(winX, winTop, winW, winBot - winTop);
  }
  ctx.filter = 'none';

  // Escala dupla gravada de alta precisão: Brix % (esquerda) + SG wort (direita na faixa 0–32) ou Brix duplo (28–62)
  const ehBaixa = e1 === 32;
  ctx.strokeStyle = '#0f172a';
  ctx.fillStyle = '#0f172a';
  ctx.textBaseline = 'middle';

  // Coluna esquerda: °Brix (traços a cada 0.2 ou 0.5, números a cada 5!)
  const passoBrix = ehBaixa ? 0.5 : 1;
  const xEixoE = ehBaixa ? cx - R * 0.08 : cx;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(xEixoE, y0Scale);
  ctx.lineTo(xEixoE, y1Scale);
  ctx.stroke();

  for (let v = e0; v <= e1 + 1e-6; v += passoBrix) {
    const vv = Math.round(v * 10) / 10;
    const y = Y(vv);
    const mult5 = Math.abs(vv % 5) < 0.01;
    const inteiro = Math.abs(vv - Math.round(vv)) < 0.01;
    ctx.lineWidth = mult5 ? 1.9 : inteiro ? 1.3 : 0.9;
    const len = mult5 ? 20 : inteiro ? 13 : 7;
    ctx.beginPath();
    ctx.moveTo(xEixoE - len, y);
    ctx.lineTo(xEixoE + (ehBaixa ? 2 : len), y);
    ctx.stroke();
    if (mult5) {
      ctx.font = '700 16px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(String(Math.round(vv)), xEixoE - len - 6, y);
      if (!ehBaixa) {
        ctx.textAlign = 'left';
        ctx.fillText(String(Math.round(vv)), xEixoE + len + 6, y);
      }
    }
  }

  // Coluna direita (faixa 0–32): Densidade específica SG wort (1.000 .. 1.130, igual à imagem de referência!)
  if (ehBaixa) {
    const xEixoD = cx + R * 0.08;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(xEixoD, Y(0));
    ctx.lineTo(xEixoD, Y(30.5));
    ctx.stroke();
    for (let sg = 1.0; sg <= 1.1301; sg += 0.002) {
      // Relação padrão Brix ↔ SG (mosto): brix ≈ ((sg - 1) * 1000) / 4.25
      const brixEq = ((sg - 1) * 1000) / 4.28;
      if (brixEq > e1) break;
      const y = Y(brixEq);
      const mult01 = Math.abs((sg * 100) - Math.round(sg * 100)) < 0.05;
      const mult005 = Math.abs((sg * 200) - Math.round(sg * 200)) < 0.05;
      ctx.lineWidth = mult01 ? 1.7 : mult005 ? 1.2 : 0.85;
      const len = mult01 ? 16 : mult005 ? 11 : 6;
      ctx.beginPath();
      ctx.moveTo(xEixoD, y);
      ctx.lineTo(xEixoD + len, y);
      ctx.stroke();
      if (mult01) {
        ctx.font = '600 11px ui-monospace, Consolas, monospace';
        ctx.textAlign = 'left';
        ctx.fillText(sg.toFixed(3), xEixoD + len + 4, y);
      }
    }
  }

  // Cabeçalho e rodapé internos da escala óptica
  ctx.fillStyle = '#0f172a';
  ctx.textAlign = 'center';
  ctx.font = '800 15px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('20°C ATC', cx, winTop + 18);
  ctx.font = '700 12px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(ehBaixa ? 'Brix %   |   SG wort' : `Brix % (${e0}–${e1})`, cx, winBot - 15);
  ctx.restore();

  // Etiquetas laterais iluminadas na máscara preta ("Brix%" à esquerda e "20°C" à direita!)
  for (const [tx, txt] of [[cx - R * 0.77, 'Brix%'], [cx + R * 0.77, '20°C']]) {
    rr(ctx, tx - 26, cy - 12, 52, 24, 5);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.24)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.65)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = '#e0f2fe';
    ctx.font = '700 12px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(txt, tx, cy);
  }

  // Vinheta suave de profundidade óptica da ocular
  const vig = ctx.createRadialGradient(cx, cy, R * 0.68, cx, cy, R);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = vig;
  ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
  ctx.restore();

  const brixTxt = img.linha == null ? '—' : `${img.linha.toFixed(1)} °Brix`;
  return img.linha == null
    ? 'Sem amostra sob a tampa (campo azul uniforme).'
    : `Fronteira azul/branco em ${brixTxt} · nitidez ${Math.round(img.nitidez * 100)} %. ${img.sintomas.join(' ')}`;
}

function vistaPHmetro(ctx, W, H, I) {
  const d = I.ph.display();
  // Moldura do aparelho
  rr(ctx, 74, 42, W - 148, H - 84, 20);
  ctx.fillStyle = '#1b2b38';
  ctx.fill();
  ctx.strokeStyle = '#334a5d';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Visor LCD retroiluminado
  rr(ctx, 108, 74, W - 216, 186, 12);
  const gradLcd = ctx.createLinearGradient(0, 74, 0, 260);
  gradLcd.addColorStop(0, '#cfe3c7');
  gradLcd.addColorStop(1, '#b7cfa9');
  ctx.fillStyle = gradLcd;
  ctx.fill();
  ctx.strokeStyle = '#506449';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#142617';
  ctx.font = 'bold 98px ui-monospace, Consolas, monospace';
  ctx.fillText(d, 140, 200);

  ctx.font = 'bold 20px ui-monospace, Consolas, monospace';
  ctx.fillStyle = '#243d27';
  ctx.fillText(I.ph.imerso ? (I.ph.t < 20 ? '⏳ estabilizando…' : '✓ leitura estável') : 'eletrodo no suporte', 142, 242);

  // Barra de status de calibração
  const pills = [
    ['Tampão pH 7', I.ph.cal.p7],
    ['Tampão pH 4', I.ph.cal.p4],
    ['Eletrodo lavado', I.ph.lavado],
  ];
  let px = 108;
  for (const [label, ok] of pills) {
    rr(ctx, px, 286, 134, 34, 9);
    ctx.fillStyle = ok ? 'rgba(22, 163, 74, 0.24)' : 'rgba(255, 255, 255, 0.06)';
    ctx.fill();
    ctx.strokeStyle = ok ? '#4ade80' : '#475569';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = ok ? '#bbf7d0' : '#cbd5e1';
    ctx.font = 'bold 14px "Segoe UI", system-ui';
    ctx.fillText(`${ok ? '✓' : '○'} ${label}`, px + 10, 308);
    px += 144;
  }

  return `Eletrodo: ${I.ph.imerso || 'no suporte'} · tempo imerso = ${Math.round(I.ph.t)} s.`;
}

function vistaBureta(ctx, W, H, I) {
  const b = I.bureta;
  const leit = b.leituraMenisco;
  const centro = Math.min(b.cap - 0.6, Math.max(0.6, leit));
  const Y = (v) => H / 2 + (v - centro) * 260;

  // Tubo de vidro da bureta
  rr(ctx, 215, 16, 128, H - 32, 10);
  ctx.fillStyle = '#eef5fc';
  ctx.fill();

  ctx.save();
  rr(ctx, 215, 16, 128, H - 32, 10);
  ctx.clip();
  ctx.fillStyle = '#b9d8fa';
  ctx.fillRect(215, Y(leit), 128, H);

  ctx.strokeStyle = '#1e293b';
  ctx.fillStyle = '#1e293b';
  ctx.lineWidth = 1.6;
  ctx.font = 'bold 17px ui-monospace, Consolas, monospace';
  for (let v = Math.max(0, centro - 0.8); v <= Math.min(b.cap, centro + 0.8) + 1e-9; v += 0.05) {
    const vv = Math.round(v * 100) / 100;
    const y = Y(vv);
    const maior = Math.abs(vv * 10 - Math.round(vv * 10)) < 1e-6;
    ctx.beginPath();
    ctx.moveTo(217, y);
    ctx.lineTo(217 + (maior ? 46 : 24), y);
    ctx.stroke();
    if (maior) ctx.fillText(vv.toFixed(1), 272, y + 6);
  }
  // Curva do menisco
  ctx.strokeStyle = '#0369a1';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(218, Y(leit) - 7);
  ctx.quadraticCurveTo(279, Y(leit) + 9, 340, Y(leit) - 7);
  ctx.stroke();
  ctx.restore();

  rr(ctx, 215, 16, 128, H - 32, 10);
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Painel lateral esquerdo: leituras digitais
  rr(ctx, 18, 22, 178, 124, 12);
  ctx.fillStyle = '#15222d';
  ctx.fill();
  ctx.strokeStyle = '#2d4354';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 13px "Segoe UI", system-ui';
  ctx.fillText('MENISCO ATUAL', 32, 46);
  ctx.fillStyle = '#7dd3fc';
  ctx.font = 'bold 28px ui-monospace, Consolas, monospace';
  ctx.fillText(`${leit.toFixed(2)} mL`, 32, 78);
  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 13px "Segoe UI", system-ui';
  ctx.fillText('INICIAL ANOTADO', 32, 106);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 20px ui-monospace, Consolas, monospace';
  ctx.fillText(b.leituraInicial == null ? '—' : `${b.leituraInicial.toFixed(2)} mL`, 32, 132);

  // Erlenmeyer + cor da fenolftaleína
  const c = b.cor();
  const corSol = b.erlen
    ? `rgb(${255},${Math.round(248 - 190 * c.rosa)},${Math.round(248 - 85 * c.rosa)})`
    : 'rgba(255,255,255,0.08)';
  ctx.beginPath();
  ctx.moveTo(420, 326);
  ctx.lineTo(562, 326);
  ctx.lineTo(516, 220);
  ctx.lineTo(516, 182);
  ctx.lineTo(466, 182);
  ctx.lineTo(466, 220);
  ctx.closePath();
  ctx.fillStyle = 'rgba(226, 238, 248, 0.14)';
  ctx.fill();
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  if (b.erlen) {
    ctx.beginPath();
    ctx.moveTo(426, 322);
    ctx.lineTo(556, 322);
    ctx.lineTo(532, 264);
    ctx.lineTo(450, 264);
    ctx.closePath();
    ctx.fillStyle = corSol;
    ctx.fill();
  }

  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 16px "Segoe UI", system-ui';
  ctx.fillText('Erlenmeyer', 446, 354);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '15px "Segoe UI", system-ui';
  ctx.fillText(b.erlen ? c.texto : 'vazio', 446, 376);

  return 'Leia na base do menisco. Interrompa no primeiro rosa claro persistente.';
}

function vistaAcidezVolatil(ctx, W, H, I) {
  const s = I.av.s;
  const passaAmostra = s.aquecendo && s.torneiraVapor === 'fechada';
  const desvioAtivo = s.aquecendo && s.torneiraVapor === 'aberta';

  // Cabeçalho de status
  rr(ctx, 18, 16, W - 36, 62, 10);
  ctx.fillStyle = '#15222d';
  ctx.fill();
  ctx.strokeStyle = passaAmostra ? '#fbbf24' : desvioAtivo ? '#f97316' : '#2d4354';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 17px "Segoe UI", system-ui';
  ctx.fillText(`Torneira de vapor: ${s.torneiraVapor.toUpperCase()}`, 32, 42);
  ctx.fillStyle = passaAmostra ? '#fde047' : desvioAtivo ? '#fdba74' : '#94a3b8';
  ctx.font = '15px "Segoe UI", system-ui';
  ctx.fillText(
    passaAmostra
      ? 'Fluxo ativo: vapor → AMOSTRA → condensador → erlenmeyer'
      : desvioAtivo
        ? 'Fluxo desviado: vapor escapa sem passar pela amostra'
        : 'Aparelho frio (aqueça o gerador para iniciar)',
    32,
    66,
  );

  // Tubulações
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // Vapor → Borbulhador → Condensador
  ctx.lineWidth = 6;
  ctx.strokeStyle = passaAmostra ? '#fbbf24' : '#334155';
  ctx.beginPath();
  ctx.moveTo(180, 275);
  ctx.lineTo(240, 275);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(395, 250);
  ctx.lineTo(448, 154);
  ctx.stroke();

  // Desvio superior (torneira aberta)
  ctx.strokeStyle = desvioAtivo ? '#fb923c' : '#334155';
  ctx.beginPath();
  ctx.moveTo(104, 224);
  ctx.lineTo(104, 114);
  ctx.lineTo(448, 114);
  ctx.stroke();

  // Saída do condensador → Erlenmeyer
  ctx.strokeStyle = s.destiladoML > 0 ? '#38bdf8' : '#334155';
  ctx.beginPath();
  ctx.moveTo(532, 184);
  ctx.lineTo(532, 240);
  ctx.stroke();

  const caixaR = (x, y, w, hh, titulo, val, ativo, corAtivo = '#fbbf24') => {
    rr(ctx, x, y, w, hh, 12);
    ctx.fillStyle = ativo ? 'rgba(251, 191, 36, 0.12)' : '#172531';
    ctx.fill();
    ctx.strokeStyle = ativo ? corAtivo : '#475569';
    ctx.lineWidth = ativo ? 3 : 1.8;
    ctx.stroke();
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 14px "Segoe UI", system-ui';
    ctx.fillText(titulo, x + 12, y + 26);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 22px ui-monospace, Consolas, monospace';
    ctx.fillText(val, x + 12, y + 58);
  };

  caixaR(24, 224, 156, 124, 'GERADOR', `${s.gerador} mL`, s.aquecendo);
  caixaR(240, 214, 155, 134, 'BORBULHADOR', `${s.borbulhador} mL`, passaAmostra);
  caixaR(448, 102, 168, 82, 'CONDENSADOR', s.aquecendo ? 'Ativo' : 'Frio', s.aquecendo, '#38bdf8');
  caixaR(448, 240, 168, 108, 'ERLENMEYER', `${s.destiladoML} mL`, s.destiladoML > 0, '#38bdf8');

  return 'Amarelo = vapor passando pela amostra para arrastar os ácidos voláteis.';
}

function vistaPicnometro(ctx, W, H, I, lab3d = null) {
  const P = I.picno;
  const s = P.s;
  const s3 = lab3d?.st;
  const leit = lab3d ? lab3d.leituraBalanca(performance.now() / 1000) : null;

  // Barra superior de massas anotadas
  rr(ctx, 18, 14, W - 36, 66, 10);
  ctx.fillStyle = '#15222d';
  ctx.fill();
  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'bold 15px ui-monospace, Consolas, monospace';
  ctx.fillText(`mp: ${s.mp?.toFixed(4) ?? '—'} g   ·   mH2O: ${s.mH2O?.toFixed(4) ?? '—'} g   ·   ma: ${s.ma?.toFixed(4) ?? '—'} g`, 30, 40);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '14px "Segoe UI", system-ui';
  const pratoTxt = s3?.balNoPrato === 'barquinha'
    ? `Prato: Barquinha (${s3.barquinhaSolido ? s3.barquinhaSolido.nome : 'vazia'})`
    : s3?.balNoPrato === 'picnometro'
      ? 'Prato: Picnômetro'
      : 'Prato: vazio';
  ctx.fillText(`${pratoTxt} · Banho: ${s.T.toFixed(1)} °C · Tampa: ${s.tampa ? '✓' : '○'}`, 30, 66);

  if (s3?.balNoPrato === 'barquinha') {
    // Barquinha com reagente sólido sobre o prato
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(240, 210);
    ctx.lineTo(265, 246);
    ctx.lineTo(375, 246);
    ctx.lineTo(400, 210);
    ctx.closePath();
    ctx.fillStyle = '#f8fafc';
    ctx.fill();
    ctx.stroke();
    if (s3.barquinhaSolido?.massaG > 0) {
      ctx.fillStyle = s3.barquinhaSolido.cor || '#e0f2fe';
      ctx.beginPath();
      ctx.ellipse(320, 224, 52, Math.min(30, 10 + s3.barquinhaSolido.massaG * 5), 0, Math.PI, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Picnômetro
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(320, 196, 56, 50, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeRect(310, 106, 20, 42);
    if (s.conteudo) {
      ctx.fillStyle = s.conteudo.tipo === 'agua' ? '#7dd3fc' : '#f3d47d';
      ctx.beginPath();
      ctx.ellipse(320, 196, 52, 46, 0, 0, Math.PI * 2);
      ctx.fill();
      if (s.bolha) {
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(352, 170, 9, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Balança analítica
  rr(ctx, 130, 260, 380, 112, 14);
  ctx.fillStyle = '#e2e8f0';
  ctx.fill();
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 2;
  ctx.stroke();

  rr(ctx, 186, 282, 268, 66, 10);
  ctx.fillStyle = '#08170e';
  ctx.fill();
  ctx.strokeStyle = leit?.portaAberta ? '#ca8a04' : '#1f442d';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = leit?.portaAberta ? '#fde047' : '#4ade80';
  ctx.font = 'bold 36px ui-monospace, Consolas, monospace';
  const txtMassa = leit ? leit.texto : (P.ultimaMassa != null ? `${P.ultimaMassa.toFixed(4)} g` : '0.0000 g');
  ctx.fillText(txtMassa, 204, 326);

  if (leit?.portaAberta) return '⚠ Porta da capela aberta: feche os vidros laterais na balança 3D para estabilizar.';
  if (s3?.balNoPrato === 'barquinha') return 'Pesagem de sólido na barquinha: use TARA e clique com a espátula de reagente sólido.';
  return s.bolha ? 'Atenção: há uma bolha de ar presa no bulbo do picnômetro.' : 'Balança analítica (0,0001 g) operável no 3D: TARA, PESAR, CALC e portas de vidro.';
}

function vistaABValuer(ctx, W, H, I) {
  const v = I.abv.visor();
  const a = I.abv;

  // Painel frontal do ABValuer
  rr(ctx, 64, 30, W - 128, 250, 18);
  ctx.fillStyle = '#18242f';
  ctx.fill();
  ctx.strokeStyle = '#334a5d';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Tela OLED
  rr(ctx, 106, 58, W - 212, 194, 12);
  ctx.fillStyle = '#05080b';
  ctx.fill();
  ctx.strokeStyle = '#2d4152';
  ctx.lineWidth = 2;
  ctx.stroke();

  if (v.valor !== '') {
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 20px "Segoe UI", system-ui';
    ctx.fillText('ABValuer LT2203', 238, 94);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '24px "Segoe UI", system-ui';
    ctx.fillText('Alc.', 130, 174);
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 74px ui-monospace, Consolas, monospace';
    ctx.fillText(v.valor, 196, 186);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '22px "Segoe UI", system-ui';
    ctx.fillText('% Vol', 432, 174);
    ctx.fillStyle = '#7dd3fc';
    ctx.font = '18px ui-monospace, Consolas, monospace';
    ctx.fillText(v.linha2, 130, 234);
  } else {
    ctx.fillStyle = '#475569';
    ctx.font = 'bold 22px ui-monospace, Consolas, monospace';
    ctx.fillText('DESLIGADO · Pressione POWER', 142, 164);
  }

  // Status inferior
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 15px "Segoe UI", system-ui';
  ctx.fillText(`POWER ${a.ligado ? '◉' : '○'}  ·  Aquec. ${Math.floor(a.aquecimentoMin)} min  ·  AIR ${a.ar ? '◉' : '○'} ${Math.floor(a.tAr)} s  ·  Frasco: ${a.acoplado ? 'acoplado' : 'fora'}${a.vertical ? '' : ' (INCLINADO!)'}`, 22, 326);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '15px ui-monospace, Consolas, monospace';
  ctx.fillText(`Calibração: ${[0, 0.2, 0.5, 1.0, 2.0].map((p) => `${p.toFixed(1)}${a.calOK[p] ? '✓' : '○'}`).join('   ')}`, 22, 362);

  return 'Painel LT2203: POWER, bomba AIR (1 min), calibração 0,0–2,0 % e visor OLED.';
}

function vistaDensimetro(ctx, W, H, I) {
  const s = I.dens.s;
  // Cabeçalho
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 18px "Segoe UI", system-ui';
  ctx.fillText(`${I.dens.tipo.toUpperCase()}  ·  T = ${s.T.toFixed(1)} °C`, 22, 36);

  // Proveta
  rr(ctx, 236, 48, 168, 324, 12);
  ctx.fillStyle = 'rgba(226, 240, 252, 0.14)';
  ctx.fill();
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  if (s.proveta) {
    rr(ctx, 240, 152, 160, 216, 8);
    ctx.fillStyle = 'rgba(240, 212, 128, 0.85)';
    ctx.fill();
  }
  if (s.imerso) {
    const x = s.encostado ? 372 : 312;
    rr(ctx, x, 64, 18, 210, 6);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 12; i++) {
      ctx.beginPath();
      ctx.moveTo(x + 2, 76 + i * 15);
      ctx.lineTo(x + 12, 76 + i * 15);
      ctx.stroke();
    }
    ctx.strokeStyle = '#0369a1';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(240, 152);
    ctx.quadraticCurveTo(320, 142, 400, 152);
    ctx.stroke();
  }
  if (s.encostado) {
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 16px "Segoe UI", system-ui';
    ctx.fillText('⚠ Encostado na parede!', 420, 200);
  }
  return s.encostado ? 'Instrumento encostado na parede da proveta (leitura distorcida).' : 'Leia a escala no nível do líquido e confira a temperatura.';
}

function vistaIodo(ctx, W, H, I) {
  const r = I.ultimoIodo;
  // Placa de porcelana com sombra
  ctx.fillStyle = '#f1f5f9';
  ctx.beginPath();
  ctx.arc(W / 2, H / 2, 146, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 6;
  ctx.stroke();

  // Cavidade central
  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.arc(W / 2, H / 2, 62, 0, Math.PI * 2);
  ctx.fill();

  if (r) {
    ctx.fillStyle = r.positivo ? '#171754' : '#b4691e';
    ctx.beginPath();
    ctx.arc(W / 2, H / 2, 44, 0, Math.PI * 2);
    ctx.fill();
  }
  return r ? r.texto : 'Placa de porcelana limpa — pingue a amostra + iodo.';
}

function vistaCO2(ctx, W, H, I) {
  const r = I.ultimoCO2;
  const cx = 190;
  const cy = 205;
  const R = 128;

  // Mostrador analógico de manômetro
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 10;
  ctx.stroke();

  ctx.strokeStyle = '#1e293b';
  ctx.fillStyle = '#1e293b';
  ctx.font = 'bold 16px "Segoe UI", system-ui';
  for (let i = 0; i <= 6; i++) {
    const ang = Math.PI * 0.75 + (i / 6) * Math.PI * 1.5;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * (R - 22), cy + Math.sin(ang) * (R - 22));
    ctx.lineTo(cx + Math.cos(ang) * (R - 8), cy + Math.sin(ang) * (R - 8));
    ctx.stroke();
    ctx.fillText(String(i), cx + Math.cos(ang) * (R - 42) - 5, cy + Math.sin(ang) * (R - 42) + 6);
  }
  ctx.fillStyle = '#475569';
  ctx.font = 'bold 15px "Segoe UI", system-ui';
  ctx.fillText('atm', cx - 14, cy + 56);

  // Ponteiro
  const pVal = Math.min(6, Math.max(0, r ? Number(r.pMan) || 0 : 0));
  const angP = Math.PI * 0.75 + (pVal / 6) * Math.PI * 1.5;
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(angP) * (R - 28), cy + Math.sin(angP) * (R - 28));
  ctx.stroke();
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(cx, cy, 9, 0, Math.PI * 2);
  ctx.fill();

  // Painel digital lateral
  rr(ctx, 354, 112, 260, 178, 14);
  ctx.fillStyle = '#15222d';
  ctx.fill();
  ctx.strokeStyle = '#2d4354';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 14px "Segoe UI", system-ui';
  ctx.fillText('LEITURA DE CO₂', 376, 146);
  if (r) {
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 38px ui-monospace, Consolas, monospace';
    ctx.fillText(`${r.valor} vol`, 376, 198);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '18px "Segoe UI", system-ui';
    ctx.fillText(`Pressão: ${r.pMan} atm`, 376, 236);
    ctx.fillText(`Temperatura: ${r.T} °C`, 376, 264);
  } else {
    ctx.fillStyle = '#64748b';
    ctx.font = '20px "Segoe UI", system-ui';
    ctx.fillText('Aguardando leitura', 376, 206);
  }
  return 'Representação didática baseada na tabela de solubilidade de CO₂ × temperatura.';
}

/** Desenha a Visão Óptica da Lupa do Aparelho de Ponto de Fusão (sólido cristalino derretendo em gota líquida!). */
export function desenharLupaPontoFusao(ctx, W, H, pf) {
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#0b121c';
  ctx.fillRect(0, 0, W, H);

  const T = pf.getTemp();
  const alvo = pf.getAlvo();
  const taxa = pf.getTaxa();
  const ativo = pf.getAtivo();
  const cool = pf.getResfriando();
  const sub = pf.getSubstancia();
  const f = Math.max(0, Math.min(1, pf.getMelt()));
  const flash = pf.getAlarmeFlash?.();
  const tNow = (performance?.now?.() || 0) * 0.001;

  const cx = W * 0.34;
  const cy = H * 0.5;
  const R = Math.min(H * 0.44, W * 0.3);

  // Anel externo da lupa óptica metálica
  const rimG = ctx.createRadialGradient(cx, cy, R - 2, cx, cy, R + 12);
  rimG.addColorStop(0, '#475569');
  rimG.addColorStop(0.6, '#1e293b');
  rimG.addColorStop(1, '#020617');
  ctx.fillStyle = rimG;
  ctx.beginPath();
  ctx.arc(cx, cy, R + 11, 0, Math.PI * 2);
  ctx.fill();

  // Campo circular iluminado pelas lâmpadas internas da platina (luz quente de tungstênio)
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.clip();

  const warm = ativo ? 1 : cool ? 0.2 : 0.6;
  const bgG = ctx.createRadialGradient(cx, cy - R * 0.12, R * 0.06, cx, cy, R);
  bgG.addColorStop(0, warm > 0.8 ? '#fff7d6' : cool ? '#dbeafe' : '#f1f5f9');
  bgG.addColorStop(0.7, warm > 0.8 ? '#d6c3a0' : cool ? '#93c5fd' : '#cbd5e1');
  bgG.addColorStop(1, '#475569');
  ctx.fillStyle = bgG;
  ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

  // Lamínula de vidro circular + retículo micrométrico
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.22)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(cx, cy, R * 0.78, 0, Math.PI * 2);
  ctx.moveTo(cx - R * 0.85, cy); ctx.lineTo(cx + R * 0.85, cy);
  ctx.moveTo(cx, cy - R * 0.85); ctx.lineTo(cx, cy + R * 0.85);
  ctx.stroke();

  // 1) Poça/gota líquida crescendo conforme a fusão avança (f: 0 → 1)
  if (f > 0.05) {
    const rGota = R * (0.16 + 0.36 * Math.sqrt(f));
    const wob = Math.sin(tNow * 3.5) * 1.4 * f;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy + R * 0.04, rGota + wob, rGota * (0.86 + 0.12 * f) - wob * 0.5, 0, 0, Math.PI * 2);
    const gLiq = ctx.createRadialGradient(cx - rGota * 0.25, cy - rGota * 0.2, rGota * 0.08, cx, cy + R * 0.04, rGota);
    gLiq.addColorStop(0, `rgba(255, 255, 255, ${0.42 + 0.45 * f})`);
    gLiq.addColorStop(0.55, `rgba(186, 230, 253, ${0.38 + 0.44 * f})`);
    gLiq.addColorStop(0.88, `rgba(56, 189, 248, ${0.42 + 0.35 * f})`);
    gLiq.addColorStop(1, `rgba(14, 116, 144, ${0.55 + 0.32 * f})`);
    ctx.fillStyle = gLiq;
    ctx.fill();
    ctx.strokeStyle = `rgba(2, 132, 199, ${0.35 + 0.55 * f})`;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    // Brilho especular curvo de menisco da gota líquida
    ctx.beginPath();
    ctx.ellipse(cx - rGota * 0.28, cy - rGota * 0.24, rGota * 0.28, rGota * 0.14, -0.5, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 255, 255, ${0.45 + 0.45 * f})`;
    ctx.fill();
    // Gotículas coalescentes na borda durante a transição (0.12..0.85)
    if (f > 0.12 && f < 0.9) {
      for (let k = 0; k < 5; k++) {
        const ang = k * 1.28 + 0.4;
        const dist = rGota * (1.05 - f * 0.45);
        const gx = cx + Math.cos(ang) * dist;
        const gy = cy + R * 0.04 + Math.sin(ang) * dist * 0.85;
        ctx.beginPath();
        ctx.arc(gx, gy, 3 + 4 * Math.sin(f * Math.PI), 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(224, 242, 254, 0.82)';
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // 2) 26 cristais sólidos brancos facetados que sinterizam, encolhem e desaparecem ao virar gota!
  if (f < 0.98) {
    for (let i = 0; i < 26; i++) {
      const lim = (i / 26) * 0.72;
      const fLoc = Math.max(0, Math.min(1, (f - lim * 0.5) / 0.5));
      if (fLoc >= 0.98) continue;
      const ang = i * 2.39996;
      const rad = Math.sqrt((i + 0.35) / 26) * R * 0.42 * (1 - fLoc * 0.48);
      const px = cx + Math.cos(ang) * rad;
      const py = cy + R * 0.04 + Math.sin(ang) * rad * 0.82;
      const tam = (6 + (i % 4) * 2.6) * (1 - fLoc * 0.85);
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(i * 0.75);
      ctx.beginPath();
      if (fLoc < 0.35) {
        // Polígono cristalino anguloso
        ctx.moveTo(-tam, -tam * 0.4);
        ctx.lineTo(0, -tam * 0.95);
        ctx.lineTo(tam * 0.9, -tam * 0.2);
        ctx.lineTo(tam * 0.55, tam * 0.85);
        ctx.lineTo(-tam * 0.75, tam * 0.7);
        ctx.closePath();
      } else {
        // Cristal arredondando ao fundir
        ctx.ellipse(0, 0, tam * 0.9, tam * 0.72, 0, 0, Math.PI * 2);
      }
      const alpha = Math.max(0.08, 1 - fLoc * 0.88);
      ctx.fillStyle = fLoc > 0.3 ? `rgba(241, 249, 255, ${alpha})` : `rgba(255, 255, 255, ${alpha})`;
      ctx.fill();
      ctx.strokeStyle = `rgba(148, 163, 184, ${alpha * 0.75})`;
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.restore();
    }
  }

  // Reflexo da lente convexa e vinheta
  const vig = ctx.createRadialGradient(cx, cy, R * 0.65, cx, cy, R);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(2, 6, 23, 0.55)');
  ctx.fillStyle = vig;
  ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
  ctx.restore();

  // Painel lateral direito: Telemetria em tempo real (Temperatura, Taxa, Fase, Alarme)
  const pX = W * 0.66;
  const pW = W - pX - 10;
  rr(ctx, pX, 10, pW, H - 20, 10);
  ctx.fillStyle = '#111b27';
  ctx.fill();
  ctx.strokeStyle = flash ? '#facc15' : cool ? '#0284c7' : ativo ? '#dc2626' : '#334155';
  ctx.lineWidth = flash ? 2.4 : 1.4;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#94a3b8';
  ctx.font = '700 11px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('VISÃO DA LUPA 10×', pX + 10, 28);

  ctx.fillStyle = flash ? '#facc15' : cool ? '#38bdf8' : ativo ? '#f87171' : '#e2e8f0';
  ctx.font = '800 28px ui-monospace, Consolas, monospace';
  ctx.fillText(`${T.toFixed(1)} °C`, pX + 10, 62);

  ctx.fillStyle = cool ? '#7dd3fc' : ativo ? '#fca5a5' : '#94a3b8';
  ctx.font = '700 12px ui-monospace, Consolas, monospace';
  ctx.fillText(cool ? '▼ RESFRIANDO ❄' : ativo ? `▲ ${taxa.toFixed(1)} °C/min` : `⏸ ${taxa.toFixed(1)} °C/min`, pX + 10, 82);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 11px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(sub.nome, pX + 10, 104, pW - 18);
  ctx.fillStyle = '#94a3b8';
  ctx.fillText(`PF: ${sub.tIni}–${sub.tFim} °C`, pX + 10, 120, pW - 18);

  // Barra de fusão (Sólido → Gota Líquida)
  const bY = 132, bW = pW - 20;
  rr(ctx, pX + 10, bY, bW, 10, 5);
  ctx.fillStyle = '#1e293b';
  ctx.fill();
  if (f > 0.01) {
    rr(ctx, pX + 10, bY, Math.max(8, bW * f), 10, 5);
    ctx.fillStyle = f >= 0.96 ? '#38bdf8' : '#f59e0b';
    ctx.fill();
  }
  ctx.fillStyle = f >= 0.96 ? '#7dd3fc' : f > 0.04 ? '#fde68a' : '#e2e8f0';
  ctx.font = '700 11px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(f >= 0.96 ? '● Gota líquida límpida' : f > 0.04 ? `◐ Fundindo (${Math.round(f * 100)}%)` : '○ Sólido cristalino', pX + 10, 158, pW - 18);

  // Badge do alarme sonoro
  ctx.fillStyle = flash ? '#facc15' : pf.getAlarme() ? '#86efac' : '#64748b';
  ctx.font = '700 11px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(flash ? `🔔 ALARME ${Math.round(alvo)}°C!` : `${pf.getAlarme() ? '🔔' : '🔕'} Alarme: ${Math.round(alvo)} °C`, pX + 10, H - 18, pW - 18);
}

/** Hash determinístico simples para posição/morfologia celular estável por cepa e índice. */
function hashMicro(n, salt = 0) {
  const x = Math.sin((n + 1) * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function vistaMicroscopio(ctx, W, H, I) {
  const m = I.micro;
  const d = m.dadosLamina();
  const obj = m.objetiva();
  const nit = m.nitidez();
  const semLeveduras = d.celMl === 0;
  const morf = d.cepa.morfologia;
  const tNow = (typeof performance !== 'undefined' ? performance.now() : 0) * 0.001;
  const [nomeCampo, campoX, campoY] = m.centroNeubauer();

  const compact = W < 440;
  const cx = compact ? W * 0.5 : W * 0.35;
  const cy = compact ? H * 0.46 : H * 0.5;
  const R = compact ? Math.min(W * 0.45, H * 0.42) : Math.min(H * 0.445, W * 0.315);

  // Moldura emborrachada da ocular binocular
  const gradBezel = ctx.createRadialGradient(cx, cy, R - 3, cx, cy, R + 15);
  gradBezel.addColorStop(0, '#090d14');
  gradBezel.addColorStop(0.65, '#1e293b');
  gradBezel.addColorStop(1, '#020617');
  ctx.fillStyle = gradBezel;
  ctx.beginPath();
  ctx.arc(cx, cy, R + 14, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.clip();

  // Iluminação Köhler de campo claro (ajustável pelo reostato e diafragma de íris)
  const lum = Math.max(0.2, Math.min(1, m.luz ?? 0.82));
  const bg = ctx.createRadialGradient(cx, cy, R * 0.08, cx, cy, R);
  bg.addColorStop(0, `rgb(${Math.round(248 * lum)}, ${Math.round(247 * lum)}, ${Math.round(234 * lum)})`);
  bg.addColorStop(0.75, `rgb(${Math.round(229 * lum)}, ${Math.round(233 * lum)}, ${Math.round(222 * lum)})`);
  bg.addColorStop(1, `rgb(${Math.round(140 * lum)}, ${Math.round(148 * lum)}, ${Math.round(144 * lum)})`);
  ctx.fillStyle = bg;
  ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

  // Escala de ampliação óptica (4×, 10×, 40×, 100× óleo)
  const raioMM = 9 / obj.poder;
  const pxPorMM = R / raioMM;
  const zoomF = pxPorMM / 760;
  const blurPx = Math.round((1 - nit) * 8);
  if (blurPx > 0 && 'filter' in ctx) ctx.filter = `blur(${blurPx}px)`;

  // Grade gravada da Câmara de Neubauer (quadrantes 5×5 + linhas triplas de limite)
  if (m.gradeNeubauer && m.laminaMontada) {
    desenharGradeNeubauer(ctx, cx - campoX * pxPorMM, cy - campoY * pxPorMM, pxPorMM, 'rgba(31, 55, 75, .62)');
    if (m.grupoNeubauer != null) {
      const lado = LADO_GRUPO_NEUBAUER_MM * pxPorMM;
      ctx.strokeStyle = '#047c70';
      ctx.lineWidth = 2;
      ctx.strokeRect(cx - lado / 2, cy - lado / 2, lado, lado);
    }
  }

  if (m.laminaMontada && obj.poder >= 10) {
    const cepaSalt = [...d.cepa.id].reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    const ehCaipira = morf.forma === 'mista_selvagem';
    const ehPao = morf.forma === 'esferica_grande';
    const ehMod = morf.forma === 'modificada_sincrona';

    // Grânulos de amido do fubá (exclusivo da levedura caipira!)
    if (ehCaipira) {
      for (let g = 0; g < 7; g++) {
        const ang = hashMicro(g, 901) * Math.PI * 2;
        const rad = Math.sqrt(hashMicro(g, 902)) * R * 0.84;
        const gx = cx + Math.cos(ang) * rad;
        const gy = cy + Math.sin(ang) * rad;
        const gr = (5 + hashMicro(g, 903) * 5) * zoomF;
        ctx.save();
        ctx.translate(gx, gy);
        ctx.rotate(hashMicro(g, 904) * Math.PI);
        ctx.fillStyle = 'rgba(217, 179, 102, 0.32)';
        ctx.strokeStyle = 'rgba(146, 104, 34, 0.45)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-gr, -gr * 0.4); ctx.lineTo(0, -gr * 0.95); ctx.lineTo(gr * 0.9, -gr * 0.25);
        ctx.lineTo(gr * 0.65, gr * 0.8); ctx.lineTo(-gr * 0.7, gr * 0.65); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.restore();
      }
    }

    const celulas = celulasNaGrade(d, m.diluicaoNeubauer, campoX - raioMM, campoY - raioMM, campoX + raioMM, campoY + raioMM);

    // Desenho de cada célula de levedura com variação intra-cepa + inter-cepa + cicatrizes de brotamento (G2..G6) + Azul de Metileno!
    for (const { i, x, y, morta, brotando } of celulas) {
      const px = cx + (x - campoX) * pxPorMM, py = cy + (y - campoY) * pxPorMM;
      const h3 = hashMicro(i, cepaSalt + 3);
      const h4 = hashMicro(i, cepaSalt + 4);
      const h5 = hashMicro(i, cepaSalt + 5);

      // Variação de tamanho intra-cepa (µm -> px em 40×)
      const tamUm = morf.tamMinUm + (morf.tamMaxUm - morf.tamMinUm) * (0.5 + (h3 - 0.5) * (0.85 + morf.variacaoIntra));
      const fatorIdade = 1 + Math.max(0, d.geracao - 1) * 0.045;
      const rx = Math.max(0.7, tamUm * pxPorMM / 2000 * fatorIdade);
      const along = ehCaipira && i % 4 === 0 ? 2.15 : morf.alongamento * (0.9 + h4 * 0.22 * morf.variacaoIntra);
      const ry = rx / Math.max(1, along);
      const rot = h4 * Math.PI * 2;

      if (obj.poder === 10) {
        ctx.fillStyle = morta && m.azulMetileno ? '#3154a7' : 'rgba(96, 89, 68, .50)';
        ctx.fillRect(px - rx / 2, py - rx / 2, rx, rx);
        continue;
      }

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(rot);

      // Cor da célula (Azul de Metileno cora células mortas de azul intenso!)
      const fillCel = morta
        ? (m.azulMetileno ? 'rgba(29, 78, 216, 0.84)' : 'rgba(148, 152, 138, 0.56)')
        : ehMod
          ? 'rgba(224, 249, 255, 0.88)'
          : 'rgba(255, 251, 235, 0.90)';
      const strokeCel = morta
        ? (m.azulMetileno ? '#1e3a8a' : '#64748b')
        : ehMod
          ? '#0891b2'
          : '#57534e';

      // Célula mãe (forma especial apiculada/limão para parte da população caipira!)
      ctx.beginPath();
      if (ehCaipira && i % 5 === 1) {
        // Forma apiculada (Hanseniaspora) com pontas afiladas
        ctx.moveTo(-rx * 1.18, 0);
        ctx.quadraticCurveTo(0, -ry * 1.32, rx * 1.18, 0);
        ctx.quadraticCurveTo(0, ry * 1.32, -rx * 1.18, 0);
      } else {
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      }
      ctx.fillStyle = fillCel;
      ctx.fill();
      ctx.lineWidth = Math.max(0.8, 1.35 * morf.paredeEspessa * Math.min(1.4, zoomF));
      ctx.strokeStyle = strokeCel;
      ctx.stroke();

      // Vacúolo interno (bem volumoso na levedura de pão ou sob estresse alcoólico)
      if (zoomF >= 0.55) {
        const vScale = Math.min(0.68, morf.vacuoloBase + (ehPao ? 0.14 : 0) + (d.abv > d.cepa.abvMax * 0.72 ? 0.16 : 0));
        ctx.beginPath();
        ctx.ellipse(-rx * 0.18, 0, rx * vScale, ry * vScale, 0, 0, Math.PI * 2);
        ctx.fillStyle = morta
          ? (m.azulMetileno ? 'rgba(15, 23, 82, 0.52)' : 'rgba(100, 116, 139, 0.38)')
          : 'rgba(214, 211, 200, 0.52)';
        ctx.fill();
      }

      // Cicatrizes de brotamento (visíveis em lama reciclada G2..G6!)
      if (d.geracao >= 2 && zoomF >= 0.85) {
        const nCic = Math.min(5, d.geracao - 1);
        ctx.strokeStyle = morta ? 'rgba(147,197,253,0.55)' : 'rgba(120, 113, 108, 0.55)';
        ctx.lineWidth = 0.85;
        for (let sc = 0; sc < nCic; sc++) {
          const sa = sc * 1.3 + 0.5;
          ctx.beginPath();
          ctx.arc(Math.cos(sa) * rx * 0.62, Math.sin(sa) * ry * 0.55, Math.max(1.1, 1.4 * zoomF), 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // Célula-filha em brotamento (duplo brotamento síncrono na cepa modificada ou pseudo-hifa na caipira!)
      if (brotando) {
        const bFrac = 0.34 + h5 * 0.28;
        const bx = rx * (0.92 + bFrac * 0.55);
        ctx.beginPath();
        ctx.ellipse(bx, 0, rx * bFrac, ry * bFrac, 0, 0, Math.PI * 2);
        ctx.fillStyle = fillCel;
        ctx.fill();
        ctx.strokeStyle = strokeCel;
        ctx.stroke();
        if (ehCaipira && i % 4 === 0) {
          // Pseudo-hifa encadeada
          ctx.beginPath();
          ctx.ellipse(bx + rx * bFrac * 1.45, 0, rx * bFrac * 0.85, ry * bFrac * 0.72, 0.14, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else if (ehMod && i % 3 === 0) {
          ctx.beginPath();
          ctx.ellipse(-bx * 0.92, ry * 0.2, rx * bFrac * 0.8, ry * bFrac * 0.8, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // Microrganismos contaminantes (Lactobacillus, Acetobacter, Brettanomyces, Pediococcus, Mofo/Flor)
    if (d.contam > 0.06 && d.agente.id !== 'nenhum') {
      const nCont = Math.max(4, Math.min(48, Math.round(d.contam * 52)));
      for (let c = 0; c < nCont; c++) {
        const ca = hashMicro(c, 501) * Math.PI * 2;
        const cr = Math.sqrt(hashMicro(c, 502)) * R * 0.86;
        const cxp = cx + Math.cos(ca) * cr + Math.sin(tNow * 2.8 + c) * 1.1 * zoomF;
        const cyp = cy + Math.sin(ca) * cr + Math.cos(tNow * 2.5 + c) * 1.1 * zoomF;
        const crot = hashMicro(c, 503) * Math.PI * 2;
        ctx.save();
        ctx.translate(cxp, cyp);
        ctx.rotate(crot);
        if (d.agente.id === 'lactobacillus') {
          // Cadeias de bastonetes finos longos
          ctx.strokeStyle = '#7c2d12';
          ctx.lineWidth = Math.max(1.2, 2.0 * zoomF);
          ctx.lineCap = 'round';
          for (let seg = 0; seg < 3; seg++) {
            const sx = (seg - 1) * 7.2 * zoomF;
            ctx.beginPath();
            ctx.moveTo(sx - 2.6 * zoomF, (seg % 2) * 0.8);
            ctx.lineTo(sx + 2.6 * zoomF, -(seg % 2) * 0.8);
            ctx.stroke();
          }
        } else if (d.agente.id === 'acetobacter') {
          // Pares de bastonetes curtos móveis (diplobacilos)
          ctx.fillStyle = '#9a3412';
          for (const dx of [-2.4 * zoomF, 2.4 * zoomF]) {
            ctx.beginPath();
            ctx.ellipse(dx, 0, 2.1 * zoomF, 1.05 * zoomF, 0, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (d.agente.id === 'brettanomyces') {
          // Células ogivais pontiagudas em forma de barco
          const br = 5.4 * zoomF;
          ctx.beginPath();
          ctx.moveTo(-br * 1.35, 0);
          ctx.quadraticCurveTo(0, -br * 0.68, br * 1.35, 0);
          ctx.quadraticCurveTo(0, br * 0.68, -br * 1.35, 0);
          ctx.fillStyle = 'rgba(254, 215, 170, 0.88)';
          ctx.fill();
          ctx.strokeStyle = '#9a3412';
          ctx.lineWidth = 1.25;
          ctx.stroke();
        } else if (d.agente.id === 'pediococcus') {
          // Tétrades características de 4 cocos
          ctx.fillStyle = '#854d0e';
          const rrC = Math.max(1.2, 1.75 * zoomF);
          for (const [dx, dy] of [[-rrC, -rrC], [rrC, -rrC], [-rrC, rrC], [rrC, rrC]]) {
            ctx.beginPath();
            ctx.arc(dx, dy, rrC * 0.9, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (d.agente.id === 'mofo_flor') {
          // Hifas filamentosas septadas ramificadas
          ctx.strokeStyle = 'rgba(101, 163, 13, 0.78)';
          ctx.lineWidth = Math.max(1.4, 2.2 * zoomF);
          ctx.beginPath();
          ctx.moveTo(-16 * zoomF, 0);
          ctx.lineTo(16 * zoomF, 0);
          ctx.moveTo(2 * zoomF, 0);
          ctx.lineTo(12 * zoomF, -10 * zoomF);
          ctx.stroke();
        }
        ctx.restore();
      }
    }
  }

  if ('filter' in ctx) ctx.filter = 'none';

  // Barra de escala micrométrica dentro da ocular
  const barraUm = obj.poder === 4 ? 500 : obj.poder === 10 ? 200 : obj.poder === 40 ? 50 : 20;
  const barraPx = pxPorMM * barraUm / 1000;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
  const wEscala = Math.max(97, barraPx + 16);
  rr(ctx, cx - wEscala / 2, cy + R - 34, wEscala, 23, 6);
  ctx.fill();
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - barraPx / 2, cy + R - 13);
  ctx.lineTo(cx + barraPx / 2, cy + R - 13);
  ctx.stroke();
  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 10px Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`${barraUm} µm · ${obj.total}×`, cx, cy + R - 17);

  // Vinheta óptica
  const vig = ctx.createRadialGradient(cx, cy, R * 0.68, cx, cy, R);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(2, 6, 23, 0.56)');
  ctx.fillStyle = vig;
  ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
  ctx.restore();

  // Painel lateral (ou inferior em modo compacto no catálogo) com telemetria biológica completa
  if (!compact) {
    const pX = W * 0.675;
    const pW = W - pX - 12;
    const segCor = d.seguranca.nivel === 'critico' ? '#ef4444' : d.seguranca.nivel === 'alerta' ? '#f59e0b' : '#22c55e';
    rr(ctx, pX, 12, pW, H - 24, 12);
    ctx.fillStyle = '#111c28';
    ctx.fill();
    ctx.strokeStyle = segCor;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 11px "Segoe UI", system-ui';
    ctx.fillText('MICROSCOPIA · NEUBAUER', pX + 12, 32);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 13px "Segoe UI", system-ui';
    ctx.fillText(semLeveduras ? 'Sem leveduras na amostra' : d.cepa.nome, pX + 12, 54, pW - 24);
    ctx.fillStyle = '#7dd3fc';
    ctx.font = '600 11px Consolas, monospace';
    ctx.fillText(`Obj: ${obj.nome}`, pX + 12, 74, pW - 24);

    const linhas = [
      ['Foco / Nitidez', `${Math.round(nit * 100)}%${obj.oleo && !m.oleoImersao ? ' (falta óleo!)' : ''}`, nit > 0.65 ? '#4ade80' : '#fbbf24'],
      ['Contagem', 'Cinco grupos centrais', '#e2e8f0'],
      ['Viabilidade', m.azulMetileno ? 'Azul de metileno' : 'A fresco', '#38bdf8'],
      ['Brotamento', semLeveduras ? '—' : 'Observe as células com brotos', '#38bdf8'],
      ['Geração Lama', semLeveduras ? '—' : `G${d.geracao} (${d.geracao > 1 ? `${d.geracao - 1} cicatrizes` : 'Inóculo novo'})`, '#cbd5e1'],
      ['Tamanho µm', semLeveduras ? '—' : `${morf.tamMinUm}–${morf.tamMaxUm} µm`, '#cbd5e1'],
      ['Contaminação', d.contam > 0.08 ? `${d.agente.nome.split(' ')[0]} ${Math.round(d.contam * 100)}%` : 'Ausente ✓', d.contam > 0.08 ? '#f87171' : '#4ade80'],
    ];
    let ly = 102;
    for (const [k, v, cor] of linhas) {
      ctx.fillStyle = '#94a3b8';
      ctx.font = '600 11px "Segoe UI", system-ui';
      ctx.fillText(k, pX + 12, ly);
      ctx.fillStyle = cor;
      ctx.font = '700 12px Consolas, monospace';
      ctx.fillText(v, pX + 12, ly + 15, pW - 24);
      ly += 35;
    }

    // Selo final de segurança biológica
    rr(ctx, pX + 10, H - 46, pW - 20, 26, 7);
    ctx.fillStyle = d.seguranca.nivel === 'critico' ? 'rgba(239,68,68,0.22)' : d.seguranca.nivel === 'alerta' ? 'rgba(245,158,11,0.22)' : 'rgba(34,197,94,0.2)';
    ctx.fill();
    ctx.fillStyle = segCor;
    ctx.font = '700 12px "Segoe UI", system-ui';
    ctx.textAlign = 'center';
    ctx.fillText(
      d.seguranca.nivel === 'critico' ? '✖ BLOQUEIO SANITÁRIO' : d.seguranca.nivel === 'alerta' ? '⚠ ALERTA BIOLÓGICO' : semLeveduras ? 'AMOSTRA SEM LEVEDURAS' : '✓ CULTURA SEGURA',
      pX + pW / 2,
      H - 29,
    );
  } else {
    // Rodapé compacto (catálogo 3D)
    ctx.textAlign = 'center';
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '700 12px Consolas, monospace';
    ctx.fillText(`${nomeCampo} · ${obj.total}×`, W / 2, H - 12);
  }

  return `${nomeCampo} · ${semLeveduras ? 'Amostra sem leveduras' : d.origem} · ${obj.total}× · Nitidez ${Math.round(nit * 100)}%`;
}

function vistaEspectrometro(ctx, W, H, I) {
  const es = I.espectro;
  const d = es.dadosEspectro();
  const hSpec = Math.max(160, H - 62);
  desenharEspectroEDS(ctx, {
    elementos: d.elementos,
    ativo: es.camaraFechada,
    modo: es.modo,
    od600: d.od600,
    abs420: d.abs420,
    abs520: d.abs520,
    w: W,
    h: hSpec,
  });

  // Faixa inferior de telemetria e segurança do Shimadzu Rayny EDX-720 / UV-Vis
  rr(ctx, 10, hSpec + 6, W - 20, H - hSpec - 12, 8);
  ctx.fillStyle = '#121f2d';
  ctx.fill();
  const cuAlerta = es.modo === 'edx' && d.cuMgL > 5;
  ctx.strokeStyle = cuAlerta ? '#ef4444' : es.camaraFechada ? '#38bdf8' : '#f59e0b';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = es.camaraFechada ? '#4ade80' : '#fbbf24';
  ctx.font = '700 12px Consolas, monospace';
  ctx.fillText(es.camaraFechada ? '● CÂMARA FECHADA (READY)' : '○ CÂMARA ABERTA · Carrossel 12 pos. (feche p/ disparar feixe)', 20, hSpec + 26, W - 40);

  ctx.fillStyle = cuAlerta ? '#fca5a5' : '#e2e8f0';
  ctx.font = '600 12px "Segoe UI", system-ui';
  if (es.modo === 'uvvis') {
    const biom = Math.round(d.od600 * 72);
    ctx.fillText(`OD600 = ${d.od600.toFixed(3)} (~${biom}×10⁶ cél/mL) · Abs420 = ${d.abs420.toFixed(2)} · Cor ${d.ebc} EBC · Abs520 = ${d.abs520.toFixed(2)}`, 20, hSpec + 46, W - 40);
  } else {
    const top = d.elementos.slice(0, 5).map((e) => `${e.symbol}:${e.wt}`).join(' · ');
    ctx.fillText(`Cu = ${d.cuMgL} mg/L ${cuAlerta ? '(⚠ ACIMA 5 mg/L MAPA!)' : '(OK ✓)'}  |  ${top}`, 20, hSpec + 46, W - 40);
  }

  return es.modo === 'uvvis'
    ? `UV-Vis: OD600 = ${d.od600.toFixed(3)} · Cor ${d.ebc} EBC (${es.camaraFechada ? 'câmara fechada' : 'câmara aberta'}).`
    : `Rayny EDX-720 (0–10 keV): Cu = ${d.cuMgL} mg/L (${d.cuMgL > 5 ? 'ACIMA DO LIMITE MAPA' : 'seguro'}) · minerais nutricionais de fermentação.`;
}

const VISTAS = {
  refrat: vistaRefratometro,
  ph: vistaPHmetro,
  at: vistaBureta,
  av: vistaAcidezVolatil,
  picno: vistaPicnometro,
  abv: vistaABValuer,
  dens: vistaDensimetro,
  iodo: vistaIodo,
  co2: vistaCO2,
  micro: vistaMicroscopio,
  espectro: vistaEspectrometro,
};

/** Desenha a vista ampliada do instrumento no canvas e devolve a descrição textual. */
export function desenharVistaInstrumento(cv, instrKey, I, lab3d = null) {
  const ctx = cv.getContext('2d');
  const W = cv.width;
  const H = cv.height;
  ctx.save();
  ctx.fillStyle = '#0d151d';
  ctx.fillRect(0, 0, W, H);
  ctx.font = '18px "Segoe UI", system-ui';
  ctx.fillStyle = '#e2e8f0';
  const chave = instrKey === 'av' && I.bureta.erlen?.origem === 'av' ? 'at' : instrKey;
  const fn = VISTAS[chave];
  const txt = fn ? fn(ctx, W, H, I, lab3d) : '';
  ctx.restore();
  return txt;
}
