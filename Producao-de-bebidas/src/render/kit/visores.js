// Visores LCD/OLED hi-DPI em canvas, rótulos flutuantes nítidos e manômetros com vidro reflexivo e ponteiro amortecido.
import * as THREE from '../../../vendor/three.module.js';
import { malha } from '../temas.js';
import { grupo, aoAtualizar } from './base.js';

const TAU = Math.PI * 2;

export function visorTexto({ w = 0.6, h = 0.3, px = 384, fundo = '#091b16', cor = '#7CFFA5', linhas = () => [], tituloCor = '#c8ffd9', dinamico = true }) {
  const res = Math.max(128, px);
  const c = document.createElement('canvas');
  c.width = res;
  c.height = Math.max(96, Math.round((res * h) / w));
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshPhysicalMaterial({
      map: tex,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: tex,
      emissiveIntensity: 0.62,
      roughness: 0.14,
      metalness: 0.02,
      clearcoat: 0.9,
      clearcoatRoughness: 0.08,
      toneMapped: false,
    }),
  );
  m.userData.visor = true;
  m.userData.intervaloLab = .2;
  let ultimo = '';
  const desenhar = () => {
    const L = linhas();
    const chave = JSON.stringify(L);
    if (chave === ultimo) return;
    ultimo = chave;

    // Fundo LCD com iluminação suave e moldura interna
    ctx.fillStyle = fundo;
    ctx.fillRect(0, 0, c.width, c.height);
    const brilho = ctx.createLinearGradient(0, 0, 0, c.height);
    brilho.addColorStop(0, 'rgba(255,255,255,0.08)');
    brilho.addColorStop(0.45, 'rgba(255,255,255,0.0)');
    brilho.addColorStop(1, 'rgba(0,0,0,0.22)');
    ctx.fillStyle = brilho;
    ctx.fillRect(0, 0, c.width, c.height);

    // Linhas sutis estilo LCD científico
    ctx.fillStyle = 'rgba(0,0,0,0.06)';
    for (let y = 0; y < c.height; y += 6) ctx.fillRect(0, y, c.width, 1);

    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = Math.max(3, Math.round(res * 0.01));
    ctx.strokeRect(2, 2, c.width - 4, c.height - 4);

    const n = Math.max(1, L.length);
    const padX = Math.round(c.width * 0.055);
    const padY = Math.round(c.height * 0.09);
    const utilH = c.height - padY * 2;
    const pesos = L.map((ln) => (typeof ln === 'object' && ln.big ? 1.55 : 1));
    const somaP = pesos.reduce((a, b) => a + b, 0);
    let yCur = padY;

    L.forEach((ln, i) => {
      const obj = typeof ln === 'string' ? { t: ln } : ln;
      const faixaH = (pesos[i] / somaP) * utilH;
      const tam = obj.big ? Math.min(faixaH * 0.88, c.height * 0.56) : Math.min(faixaH * 0.72, 42);
      ctx.font = obj.big ? `800 ${Math.round(tam)}px ui-monospace, Consolas, monospace` : `${obj.bold ? '700 ' : '600 '}${Math.round(tam)}px ui-monospace, Consolas, monospace`;
      ctx.fillStyle = obj.cor || (i === 0 && n > 1 ? tituloCor : cor);
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.fillText(obj.t, padX, yCur + faixaH * 0.52, c.width - padX * 2);
      yCur += faixaH;
    });
    tex.needsUpdate = true;
  };
  desenhar();
  if (dinamico) m.userData.atualizar = [desenhar];
  return m;
}

export function rotulo(texto, { escala = 0.5, cor = '#edf7f7', fundo = 'rgba(13,27,36,0.94)', destaque = '#73c0b4', subtitulo = '', distancia = null } = {}) {
  const c = document.createElement('canvas');
  const ctx = c.getContext('2d');
  const fonte = '720 42px "Segoe UI", system-ui, sans-serif';
  ctx.font = fonte;
  const w = Math.max(96, Math.min(780, Math.ceil(ctx.measureText(texto).width) + 67));
  const altura = subtitulo ? 100 : 74;
  const alturaCaixa = altura - (distancia ? 10 : 3);
  c.width = w;
  c.height = altura;
  ctx.font = fonte;
  ctx.fillStyle = fundo;
  ctx.beginPath();
  ctx.roundRect(2, 2, w - 4, alturaCaixa - 4, 13);
  ctx.fill();
  ctx.strokeStyle = 'rgba(154,203,209,0.52)';
  ctx.lineWidth = 3;
  ctx.stroke();
  if (distancia) {
    ctx.fillStyle = fundo;
    ctx.beginPath();
    ctx.moveTo(w / 2 - 11, alturaCaixa - 4);
    ctx.lineTo(w / 2 + 11, alturaCaixa - 4);
    ctx.lineTo(w / 2, altura - 1);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = destaque;
  ctx.beginPath();
  ctx.roundRect(14, 13, 7, alturaCaixa - 26, 4);
  ctx.fill();
  ctx.fillStyle = cor;
  ctx.textBaseline = 'middle';
  ctx.fillText(texto, 32, subtitulo ? 30 : alturaCaixa / 2, w - 51);
  if (subtitulo) {
    ctx.fillStyle = destaque;
    ctx.font = '650 28px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(subtitulo, 32, 66, w - 51);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: !!distancia, depthWrite: false, toneMapped: false, transparent: true }));
  s.scale.set((escala * w) / altura, escala, 1);
  s.renderOrder = 10;
  s.userData.rotulo = true;
  s.userData.escalaRotulo = escala;
  s.userData.distanciaRotulo = distancia;
  return s;
}

let manometroSeq = 0;

export function manometro({
  get = () => 0,
  min = 0,
  max = 4,
  unidade = 'atm',
  rotulo: rot = '',
  nome = 'Manômetro',
  raio = 0.12,
  haste = false,
  zonas = null,
  inicio = null,
  getAtivo = null,
  oscilacao = null,
  freq = 5.6,
  rigidez = 32,
  amort = 5.4,
}) {
  const g = grupo(nome);
  const fase0 = (manometroSeq++ * 1.618) % TAU;
  // Caixa metálica com aro chanfrado de latão/inox e haste roscada inferior opcional
  const cx = malha(new THREE.CylinderGeometry(raio, raio * 0.96, 0.048, 32), 'inox');
  cx.rotation.x = Math.PI / 2;
  g.add(cx);
  const aro = malha(new THREE.TorusGeometry(raio * 0.98, raio * 0.068, 10, 32), 'latao');
  aro.position.z = 0.024;
  g.add(aro);
  const aroTras = malha(new THREE.TorusGeometry(raio * 0.96, raio * 0.04, 8, 28), 'inoxEscuro');
  aroTras.position.z = -0.022;
  g.add(aroTras);
  if (haste) {
    const porca = malha(new THREE.CylinderGeometry(raio * 0.26, raio * 0.26, raio * 0.28, 6), 'latao');
    porca.position.y = -raio * 1.1;
    g.add(porca);
    const rosca = malha(new THREE.CylinderGeometry(raio * 0.14, raio * 0.14, raio * 0.45, 12), 'latao');
    rosca.position.y = -raio * 1.38;
    g.add(rosca);
  }

  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const ctx = c.getContext('2d');
  const radG = ctx.createRadialGradient(256, 236, 40, 256, 256, 250);
  radG.addColorStop(0, '#ffffff');
  radG.addColorStop(0.82, '#eef2f6');
  radG.addColorStop(1, '#cfd8e3');
  ctx.fillStyle = radG;
  ctx.beginPath();
  ctx.arc(256, 256, 248, 0, TAU);
  ctx.fill();

  // Arcos coloridos de faixa operacional (verde / âmbar / vermelho ou personalizado)
  const a0 = Math.PI * 0.75;
  const span = Math.PI * 1.5;
  const faixas = zonas || [[0, 0.65, '#16a34a'], [0.65, 0.85, '#f59e0b'], [0.85, 1.0, '#dc2626']];
  for (const [f0, f1, corArc] of faixas) {
    ctx.strokeStyle = corArc;
    ctx.lineWidth = 15;
    ctx.beginPath();
    ctx.arc(256, 256, 224, a0 + f0 * span, a0 + f1 * span);
    ctx.stroke();
  }

  ctx.strokeStyle = '#0f172a';
  ctx.fillStyle = '#0f172a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const faixaVal = Math.max(1e-6, max - min);
  for (let i = 0; i <= 20; i++) {
    const a = a0 + (i / 20) * span;
    const maior = i % 2 === 0;
    ctx.lineWidth = maior ? 5.5 : 2.5;
    ctx.beginPath();
    ctx.moveTo(256 + Math.cos(a) * (maior ? 180 : 196), 256 + Math.sin(a) * (maior ? 180 : 196));
    ctx.lineTo(256 + Math.cos(a) * 214, 256 + Math.sin(a) * 214);
    ctx.stroke();
    if (i % 4 === 0) {
      ctx.font = 'bold 34px "Segoe UI", system-ui, sans-serif';
      const val = Math.round((min + (faixaVal * i) / 20) * 10) / 10;
      ctx.fillText(String(val), 256 + Math.cos(a) * 142, 256 + Math.sin(a) * 142);
    }
  }
  ctx.font = 'bold 34px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = '#334155';
  ctx.fillText(unidade, 256, 372);
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 38px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(rot, 256, 174);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const face = new THREE.Mesh(new THREE.CircleGeometry(raio * 0.94, 32), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.32 }));
  face.position.z = 0.025;
  g.add(face);

  // Ponteiro Bourdon afinado com ponta vermelha de alto contraste, contrapeso traseiro escuro e pivô metálico central
  const ag = new THREE.Group();
  ag.position.z = 0.029;
  g.add(ag);
  const matAg = new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0x7f1d1d, emissiveIntensity: 0.18, roughness: 0.25 });
  const hasteAg = new THREE.Mesh(new THREE.BoxGeometry(raio * 0.62, raio * 0.056, 0.004), matAg);
  hasteAg.position.x = raio * 0.31;
  ag.add(hasteAg);
  const pontaAg = new THREE.Mesh(new THREE.ConeGeometry(raio * 0.044, raio * 0.22, 6), matAg);
  pontaAg.rotation.z = -Math.PI / 2;
  pontaAg.position.x = raio * 0.72;
  ag.add(pontaAg);
  const caudaAg = new THREE.Mesh(new THREE.BoxGeometry(raio * 0.24, raio * 0.09, 0.004), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35 }));
  caudaAg.position.x = -raio * 0.13;
  ag.add(caudaAg);
  const pinoC = malha(new THREE.CylinderGeometry(raio * 0.12, raio * 0.12, 0.01, 16), 'latao');
  pinoC.rotation.x = Math.PI / 2;
  ag.add(pinoC);

  // Lente de vidro convexa protetora (captura reflexos do laboratório!)
  const lente = malha(new THREE.CircleGeometry(raio * 0.95, 28), 'vidro');
  lente.position.z = 0.034;
  lente.userData.ignorarRaio = true;
  g.add(lente);

  // Dinâmica Bourdon de 2ª ordem (mola-amortecedor com leve overshoot) + pulsação viva realista de pressão/bombeamento!
  const vRepouso = inicio ?? (min < 0 && max >= 0 ? 0 : min);
  let vSuave = vRepouso;
  let vel = 0;
  aoAtualizar(g, (anim) => {
    const dt = Math.min(0.05, Math.max(0.001, anim?.dt ?? 0.016));
    const t = anim?.t ?? 0;
    const base = Math.max(min, Math.min(max, get()));
    const deslocado = Math.abs(base - vRepouso) > faixaVal * 0.025;
    const atvRaw = getAtivo ? getAtivo() : deslocado;
    const fatorAtivo = typeof atvRaw === 'number' ? Math.max(0, Math.min(1, atvRaw)) : (atvRaw ? 1 : 0);

    let amp = 0;
    if (fatorAtivo > 0.01 || deslocado) {
      if (typeof oscilacao === 'function') {
        amp = oscilacao();
      } else if (oscilacao != null) {
        amp = oscilacao * (fatorAtivo > 0.01 ? Math.max(0.35, fatorAtivo) : 0.3);
      } else {
        amp = faixaVal * (fatorAtivo > 0.01 ? 0.024 * fatorAtivo : 0.009);
      }
    }
    const onda = Math.sin(t * freq + fase0) * 0.58
      + Math.sin(t * freq * 2.17 + fase0 * 1.9) * 0.29
      + Math.sin(t * freq * 5.3 + fase0 * 0.7) * 0.13;
    const alvoAnim = Math.max(min, Math.min(max, base + onda * amp));

    if (anim?.frameFixo != null) {
      vSuave = alvoAnim;
      vel = 0;
    } else {
      const acc = (alvoAnim - vSuave) * rigidez - vel * amort;
      vel += acc * dt;
      vSuave += vel * dt;
      // Mantém o ponteiro dentro dos batentes mecânicos do mostrador
      if (vSuave < min) { vSuave = min; if (vel < 0) vel *= -0.2; }
      if (vSuave > max) { vSuave = max; if (vel > 0) vel *= -0.2; }
    }
    const frac = (vSuave - min) / faixaVal;
    ag.rotation.z = -(Math.PI * 0.75 + frac * Math.PI * 1.5);
  });
  return g;
}
