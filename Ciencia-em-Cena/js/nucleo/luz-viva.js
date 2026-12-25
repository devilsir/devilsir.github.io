// Luz viva: um único contexto WebGL pinta todos os quadros da página (portas, fundo das
// salas, cortina) e copia cada um para a sua tela. Sem movimento, pinta um instante só.
// Sem WebGL, as telas ficam transparentes e o fundo em CSS aparece no lugar.

import { h } from "./dom.js";
import { movimentoReduzido } from "./acesso.js";

const VERTICE = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
const INTERVALO = 1000 / 32; // ms entre quadros

let gl = null;
let tela = null;
let lento = false; // placa por software, ou aparelho que não deu conta: fica o quadro parado
let tentou = false;
const programas = new Map();
const alvos = new Set();
let id = 0;
let antes = 0;
let t = 0;
let media = 0;
let fator = 1;
let energia = 0;
const ponteiro = { x: 0, y: 0, forca: 0, visto: -1e9 };
window.addEventListener("pointermove", (e) => { ponteiro.x = e.clientX; ponteiro.y = e.clientY; ponteiro.visto = performance.now(); }, { passive: true });

function iniciar() {
  if (tentou) return !!gl;
  tentou = true;
  tela = document.createElement("canvas");
  const op = { alpha: true, antialias: false, depth: false, stencil: false, premultipliedAlpha: true, preserveDrawingBuffer: false };
  gl = tela.getContext("webgl", { ...op, failIfMajorPerformanceCaveat: true });
  if (!gl) {
    tela = document.createElement("canvas"); // uma tela que recusou o contexto não serve de novo
    gl = tela.getContext("webgl", op);
    lento = !!gl;
  }
  if (!gl) return false;
  tela.addEventListener("webglcontextlost", (e) => { e.preventDefault(); cancelAnimationFrame(id); id = 0; programas.clear(); });
  tela.addEventListener("webglcontextrestored", () => { preparar(); acordar(); });
  preparar();
  return true;
}

function preparar() {
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
}

function programa(quadro) {
  if (programas.has(quadro)) return programas.get(quadro);
  const p = gl.createProgram();
  for (const [tipo, fonte] of [[gl.VERTEX_SHADER, VERTICE], [gl.FRAGMENT_SHADER, quadro.fonte]]) {
    const sh = gl.createShader(tipo);
    gl.shaderSource(sh, fonte);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error(gl.getShaderInfoLog(sh));
    gl.attachShader(p, sh);
  }
  gl.bindAttribLocation(p, 0, "a");
  gl.linkProgram(p);
  const q = { p, u: Object.fromEntries(["R", "T", "P", "E", "M"].map((n) => [n, gl.getUniformLocation(p, n)])) };
  programas.set(quadro, q);
  return q;
}

const parado = () => lento || movimentoReduzido();

/** Onde está o ponteiro neste quadro, nas coordenadas dele, com um pouco de inércia. */
function mao(a, W, H) {
  if (parado() || ponteiro.forca < 0.004) { a.m = null; return [0, 0, 0]; }
  const b = a.el.getBoundingClientRect();
  const menor = Math.min(W, H);
  const x = ((2 * ((ponteiro.x - b.left) / b.width) - 1) * W) / menor;
  const y = ((1 - 2 * ((ponteiro.y - b.top) / b.height)) * H) / menor;
  a.m ??= [x, y];
  a.m[0] += (x - a.m[0]) * 0.16;
  a.m[1] += (y - a.m[1]) * 0.16;
  return [a.m[0], a.m[1], ponteiro.forca];
}

function pintar(a, agora) {
  if (!a.w || !a.h || gl.isContextLost()) return;
  const k = a.escala * (lento ? 0.75 : fator);
  const W = Math.max(2, Math.round(a.w * k));
  const H = Math.max(2, Math.round(a.h * k));
  if (tela.width < W) tela.width = W;
  if (tela.height < H) tela.height = H;
  if (a.el.width !== W || a.el.height !== H) { a.el.width = W; a.el.height = H; }
  const q = programa(a.quadro);
  gl.viewport(0, 0, W, H);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(q.p);
  gl.uniform2f(q.u.R, W, H);
  gl.uniform1f(q.u.T, parado() ? a.quadro.instante : a.quadro.instante + t);
  gl.uniform1f(q.u.P, a.p);
  gl.uniform1f(q.u.E, parado() ? 0 : energia + a.e);
  gl.uniform3f(q.u.M, ...mao(a, W, H));
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  for (const el of [a.el, a.espelho]) {
    if (!el) continue;
    if (el.width !== W || el.height !== H) { el.width = W; el.height = H; }
    const c = el.getContext("2d");
    c.clearRect(0, 0, W, H);
    c.drawImage(tela, 0, tela.height - H, W, H, 0, 0, W, H);
  }
  a.depois?.(agora);
}

function quadroNovo(agora) {
  id = requestAnimationFrame(quadroNovo);
  const dt = agora - antes;
  if (dt < INTERVALO - 4) return;
  antes = agora;
  if (dt < 400) { // voltas longas são abas que dormiram, não lentidão
    t += Math.min(dt, 80) / 1000;
    media = media * 0.94 + dt * 0.06;
    if (media > 56) {
      media = 0;
      fator *= 0.72;
      if (fator < 0.36) { lento = true; acordar(); return; }
    }
  }
  energia *= Math.exp(-dt / 420);
  ponteiro.forca += ((agora - ponteiro.visto < 900 ? 1 : 0) - ponteiro.forca) * Math.min(1, dt / 420);
  for (const a of alvos) {
    a.antes?.(agora);
    if (a.visivel && !a.dorme) pintar(a, agora);
  }
}

/** Decide entre correr e ficar no quadro parado. */
function acordar() {
  cancelAnimationFrame(id);
  id = 0;
  if (!gl) return;
  if (parado()) { for (const a of alvos) pintar(a, performance.now()); return; }
  if (document.hidden || ![...alvos].some((a) => a.visivel)) return;
  antes = performance.now();
  id = requestAnimationFrame(quadroNovo);
}
document.addEventListener("visibilitychange", acordar);

/** A cena acendeu: os quadros respondem por um instante (uma nota, uma passagem). */
export const pulsar = (v = 0.5) => { energia = Math.min(1.5, energia + v); };

/** O movimento pode correr de verdade? Falso com movimento reduzido ou sem placa de vídeo. */
export const luzCorre = () => iniciar() && !parado();

/**
 * Cria uma tela pintada por um dos quadros.
 * escala: pontos por pixel de CSS. espelho: cópia da mesma imagem, para reflexos.
 */
export function luzViva(quadro, { classe, escala = 0.6, espelho = null, p = 1 } = {}) {
  const el = h("canvas", { class: classe, "aria-hidden": "true" });
  const a = { el, quadro, escala, espelho, p, e: 0, w: 0, h: 0, visivel: true, dorme: false, antes: null };
  if (!iniciar()) return Object.assign(a, { acertar() {}, parar() {} });
  const medir = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: hh } = el;
    if (w === a.w && hh === a.h) return;
    a.w = w;
    a.h = hh;
    pintar(a, performance.now());
  });
  const olhar = new IntersectionObserver(([e]) => {
    a.visivel = e.isIntersecting;
    if (a.visivel && !id) acordar();
  });
  medir.observe(el);
  olhar.observe(el);
  alvos.add(a);
  acordar();
  a.acertar = acordar;
  a.parar = () => { alvos.delete(a); medir.disconnect(); olhar.disconnect(); if (!alvos.size) { cancelAnimationFrame(id); id = 0; } };
  return a;
}
