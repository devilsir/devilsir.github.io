// Matéria: os intérpretes da exposição são feitos de grãos de luz. Cada grão mora num osso
// (um segmento com raio), e a placa de vídeo calcula onde ele está a partir das juntas do
// quadro. Por isso milhares de grãos atuam ao custo de mandar umas vinte juntas por corpo.
//
// Uma transformação leva os MESMOS grãos de um molde para outro: nada some, nada aparece.
// Uma só tela serve o app inteiro e muda de palco com a visita.

import { h } from "./dom.js";
import { movimentoReduzido } from "./acesso.js";

const JUNTAS = 40;
const CORES = 6;

// ---------- pintores (programas da placa) ----------
const ponto = (nome, J, F) => `
vec3 ${nome}(vec4 a,vec4 b,vec4 c,out vec3 n){
 vec3 A=${J}[int(a.x)],B=${J}[int(a.y)];vec3 d=B-A;float l=length(d);d=l<.001?vec3(0.,1.,0.):d/l;
 vec3 r=abs(dot(d,${F}))>.95?vec3(0.,1.,0.):${F};
 vec3 u=normalize(cross(d,r)),w=cross(u,d);
 float g=b.y,k=b.x,s=c.z;
 k*=1.+s*(.13*sin(g*11.)+.1*sin(g*3.+T*1.9+a.z*4.)*a.z);
 vec3 raio=u*cos(g)+w*sin(g)*b.z;
 n=normalize(u*cos(g)*b.z+w*sin(g)+d*(a.w/max(k,.01)+s*.35));
 return A+d*(l*a.z+a.w)+raio*k+I*s*a.z*a.z+vec3(0.,s*a.z*.035*sin(g*5.-T*2.6),0.);}`;

const CORPO = [`precision highp float;
attribute vec4 a0,a1,a2,b0,b1,b2;
uniform vec3 J[${JUNTAS}],K[${JUNTAS}],C[${CORES}],D[${CORES}];
uniform mat4 V;uniform vec3 Fa,Fb,L,L2,C2,O,I;uniform float T,m,S,luz,solto,opaco,brasa,amb,breu;
varying vec4 cor;
${ponto("pj", "J", "Fa")}${ponto("pk", "K", "Fb")}
void main(){
 vec3 n,p=pj(a0,a1,a2,n);float q=a1.w,tam=a2.x,grosso=a1.x;vec3 c=C[int(a2.w)]*a2.y;float s=0.;
 if(m<1.){vec3 o,z=pk(b0,b1,b2,o);
  float e=clamp(m*1.6-.6*q,0.,1.);e=e*e*(3.-2.*e);s=sin(e*3.14159);
  p=mix(z,p,e);n=normalize(mix(o,n,e)+1e-4);c=mix(D[int(b2.w)]*b2.y,c,e);tam=mix(b2.x,tam,e);grosso=mix(b1.x,grosso,e);}
 if(breu>0.)p-=n*grosso*.42; // a sombra fica dentro do corpo: separa sem contornar
 vec3 v=vec3(sin(q*91.+T*1.3+p.y*3.),cos(q*57.+T*1.1+p.x*2.),sin(q*73.-T*.9));
 p+=v*s*.16+(v*.5+n*.5+vec3(0.,.35,0.))*solto*(.25+q);
 float vivo=1.;
 if(q>.955){float f=fract(T*(.1+.14*fract(q*71.))+q*37.);p+=(n*.16+vec3(.05*sin(T+q*50.),.34,0.))*f*brasa;vivo=mix(1.,1.-f,step(.01,brasa));}
 float frente=dot(n,O);
 float b=smoothstep(-.12,.3,frente)*(amb+1.05*max(0.,dot(n,L)));
 float aro=pow(1.-min(1.,abs(frente)),2.);
 vec3 k=c*b+c*aro*.32+C2*(max(0.,dot(n,L2))*(.35+.9*aro));
 k=k*(.78+.34*sin(T*(1.5+4.*fract(q*13.))+q*99.))*(1.-.45*s)+c*s*.28;
 k*=luz*vivo*(1.-solto*solto);
 float vulto=step(.93,fract(q*29.));k*=mix(1.,.05,vulto);tam*=mix(1.,8.5,vulto); // poucos grãos grandes e fracos dão volume
 gl_Position=V*vec4(p,1.);
 gl_PointSize=max(1.3,S*tam/gl_Position.w*(1.+.5*s));
 cor=vec4(k,opaco*mix(1.,.04,vulto)*smoothstep(-.05,.35,frente)*(1.-solto)*(1.-s)*min(1.,luz)*step(q,.955)*min(1.,dot(k,vec3(.8)))); // grão sem luz não tapa ninguém
 if(breu>0.){cor=vec4(0.,0.,0.,breu*(1.-min(1.,solto*5.))*(1.-s)*step(q,.955));gl_PointSize=max(2.,S*2.6/gl_Position.w);} // a silhueta: o mesmo corpo, em sombra
}`, `precision mediump float;varying vec4 cor;
void main(){float a=1.-smoothstep(.1,.5,length(gl_PointCoord-.5));gl_FragColor=vec4(cor.rgb*a,min(1.,cor.a*a));}`];

// Grãos que nascem num instante e viajam até um lugar. A posição é função do relógio (P):
// voltar no tempo faz cada grão refazer o caminho ao contrário.
const FLUXO = [`precision highp float;
attribute vec4 a0,a1,a2;
uniform mat4 V;uniform vec3 C[${CORES}],W;uniform float P,T,S,dur,luz,tremor;
varying vec4 cor;
void main(){
 float q=a1.w,u=(P-a0.w)/dur-q*.4,v=clamp(u,0.,1.);
 float e=v*v*(1.+.5*(1.-v));e=min(1.,e);
 vec3 p=mix(a0.xyz,a1.xyz,e);
 float x=4.*v*(1.-v);
 p+=W*x*a2.z*vec3(cos(q*217.),abs(sin(q*131.)),sin(q*77.));
 p+=tremor*(.3+x)*vec3(sin(T*1.7+q*300.),cos(T*1.3+q*210.),0.);
 float b=u<0.?0.:1.+2.6*exp(-u*7.)-.45*smoothstep(.8,1.4,u);
 b*=.75+.35*sin(T*(2.+4.*fract(q*17.))+q*77.);
 gl_Position=V*vec4(p,1.);gl_PointSize=u<0.?0.:max(1.3,S*a2.x/gl_Position.w*(1.+.8*exp(-max(0.,u)*8.)));
 cor=vec4(C[int(a2.y)]*b*luz,0.);
}`, CORPO[1]];

// Poeira de palco: não representa nada, só mostra por onde passa a luz.
const POEIRA = [`precision highp float;
attribute vec4 a0;
uniform mat4 V;uniform vec3 cx,ct,foco;uniform float T,S,luz;
varying vec4 cor;
void main(){
 vec3 p=vec3(fract(a0.x+T*.006*(a0.w-.5)),fract(a0.y+T*(.004+.01*a0.w)),fract(a0.z+T*.004))*2.-1.;
 p+=.04*vec3(sin(T*.4+a0.w*40.),0.,cos(T*.3+a0.w*70.));
 float d=length((p-foco)*vec3(1.,.55,1.));
 float b=exp(-d*d*2.4)*(.35+.65*sin(T*(.5+a0.w)+a0.w*90.));
 gl_Position=V*vec4(p*cx,1.);
 gl_PointSize=max(1.,S*(.5+1.6*a0.w*a0.w)/gl_Position.w);
 float borda=smoothstep(1.,.7,max(abs(p.x),abs(p.y)));
 cor=vec4(ct*max(0.,b)*luz*borda,0.);
}`, CORPO[1]];

// ---------- a tela ----------
let gl = null;
let tela = null;
let tentou = false;
let usaveis = {};
let geracao = 0; // muda quando a placa perde e devolve o contexto: os moldes são mandados de novo
let palco = null; // quem está usando a tela agora
let id = 0;
let antes = 0;
let t = 0;
let media = 16;
let fator = 1; // resolução e quantidade de grãos em aparelhos que não dão conta
let folga = 0;
let quadros = 0; // os primeiros quadros são de carga, não de lentidão
const COMECO = 40; // o instante em que o tempo começa; também é a pose de quem prefere a cena parada

function iniciar() {
  if (tentou) return !!gl;
  tentou = true;
  tela = h("canvas", { class: "materia", "aria-hidden": "true" });
  const op = { alpha: true, antialias: false, depth: false, stencil: false, premultipliedAlpha: true, powerPreference: "high-performance" };
  gl = tela.getContext("webgl", op);
  if (!gl) return false;
  tela.addEventListener("webglcontextlost", (e) => { e.preventDefault(); cancelAnimationFrame(id); id = 0; });
  tela.addEventListener("webglcontextrestored", () => { usaveis = {}; geracao++; preparar(); acordar(); });
  preparar();
  return true;
}

function preparar() {
  for (const [nome, [v, f]] of Object.entries({ CORPO, FLUXO, POEIRA })) {
    const p = gl.createProgram();
    for (const [tipo, fonte] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
      const sh = gl.createShader(tipo);
      gl.shaderSource(sh, fonte);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error(nome, gl.getShaderInfoLog(sh));
      gl.attachShader(p, sh);
    }
    ["a0", "a1", "a2", "b0", "b1", "b2"].forEach((a, i) => gl.bindAttribLocation(p, i, a));
    gl.linkProgram(p);
    const u = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
      const n = gl.getActiveUniform(p, i).name.replace("[0]", "");
      u[n] = gl.getUniformLocation(p, n);
    }
    usaveis[nome] = { p, u };
  }
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
}

/** Há placa para os grãos? Sem ela, as salas mostram as figuras em SVG. */
export const temMateria = () => iniciar();

/** Um punhado de grãos na memória da placa. dados: `campos` vec4 por grão, em sequência. */
export class Molde {
  constructor(dados, campos = 3) { this.dados = dados; this.campos = campos; this.n = dados.length / (4 * campos); this.g = -1; }
  ligar(a = 0) {
    if (this.g !== geracao) { this.b = gl.createBuffer(); this.g = geracao; this.sujo = true; }
    gl.bindBuffer(gl.ARRAY_BUFFER, this.b);
    if (this.sujo) { gl.bufferData(gl.ARRAY_BUFFER, this.dados, gl.DYNAMIC_DRAW); this.sujo = false; }
    for (let i = 0; i < this.campos; i++) {
      gl.enableVertexAttribArray(a + i);
      gl.vertexAttribPointer(a + i, 4, gl.FLOAT, false, this.campos * 16, i * 16);
    }
  }
  trocar(dados) { this.dados = dados; this.n = dados.length / (4 * this.campos); this.sujo = true; }
  soltar() { if (this.b && this.g === geracao) gl.deleteBuffer(this.b); this.g = -1; }
}

let usando = null;
const usar = (nome) => { const q = usaveis[nome]; if (usando !== q) { gl.useProgram(q.p); usando = q; } return q.u; };
const ate = (n) => { for (let i = 0; i < 6; i++) if (i >= n) gl.disableVertexAttribArray(i); };

const LUZ = { L: [0.35, 0.75, 0.56], L2: [-0.8, 0.25, -0.55], C2: [0, 0, 0], O: [0, 0, 1], I: [0, 0, 0] };

/** O que uma cena recebe para desenhar o quadro. As medidas são em pixels de CSS. */
const pincel = {
  W: 0, H: 0, k: 1, t: 0, dt: 0,

  /** Um corpo. de/juntasDe/m: a transformação de um molde em outro (m de 0 a 1). */
  corpo(molde, juntas, { V, frente = [0, 0, 1], cores, de = molde, juntasDe = juntas, frenteDe = frente, coresDe = cores, m = 1, tam = 1, luz = 1, solto = 0, opaco = 0.75, brasa = 1, amb = 0.14, parte = 1, ...resto }) {
    if (luz <= 0.004 || solto >= 0.999) return;
    const u = usar("CORPO");
    const breu = resto.silhueta ?? 0; // o quanto o corpo esconde o que está atrás dele
    const l = { ...LUZ, ...resto };
    ate(6);
    molde.ligar(0);
    de.ligar(3);
    gl.uniform3fv(u.J, juntas);
    gl.uniform3fv(u.K, juntasDe);
    gl.uniform3fv(u.C, cores);
    gl.uniform3fv(u.D, coresDe);
    gl.uniformMatrix4fv(u.V, false, V);
    gl.uniform3fv(u.Fa, frente);
    gl.uniform3fv(u.Fb, frenteDe);
    for (const n of ["L", "L2", "C2", "O", "I"]) gl.uniform3fv(u[n], l[n]);
    gl.uniform1f(u.T, this.t);
    gl.uniform1f(u.m, m);
    gl.uniform1f(u.S, tam * this.k);
    gl.uniform1f(u.luz, luz);
    gl.uniform1f(u.solto, solto);
    gl.uniform1f(u.opaco, opaco);
    gl.uniform1f(u.brasa, brasa);
    gl.uniform1f(u.amb, amb);
    const n = Math.floor(Math.min(molde.n, de.n) * parte * Math.min(1, 0.45 + 0.55 * fator));
    if (breu > 0) { // primeiro a sombra, com menos grãos e maiores; depois a luz por cima
      gl.uniform1f(u.breu, breu);
      gl.drawArrays(gl.POINTS, 0, Math.floor(n * 0.55));
    }
    gl.uniform1f(u.breu, 0);
    gl.drawArrays(gl.POINTS, 0, n);
  },

  /** Grãos com hora marcada: nascem em a0.w e chegam depois de `dur`. */
  fluxo(molde, { V, relogio, dur = 1, cores, tam = 1, luz = 1, tremor = 0, vento = [0, 0, 0] }) {
    if (!molde.n) return;
    const u = usar("FLUXO");
    ate(3);
    molde.ligar(0);
    gl.uniformMatrix4fv(u.V, false, V);
    gl.uniform3fv(u.C, cores);
    gl.uniform3fv(u.W, vento);
    gl.uniform1f(u.P, relogio);
    gl.uniform1f(u.T, this.t);
    gl.uniform1f(u.S, tam * this.k);
    gl.uniform1f(u.dur, dur);
    gl.uniform1f(u.luz, luz);
    gl.uniform1f(u.tremor, tremor);
    gl.drawArrays(gl.POINTS, 0, molde.n);
  },

  poeira({ V, caixa, cor, foco = [0, 0, 0], tam = 1, luz = 1, n = 420 }) {
    const u = usar("POEIRA");
    ate(1);
    PO.ligar(0);
    gl.uniformMatrix4fv(u.V, false, V);
    gl.uniform3fv(u.cx, caixa);
    gl.uniform3fv(u.ct, cor);
    gl.uniform3fv(u.foco, foco);
    gl.uniform1f(u.T, this.t);
    gl.uniform1f(u.S, tam * this.k);
    gl.uniform1f(u.luz, luz);
    gl.drawArrays(gl.POINTS, 0, Math.min(PO.n, Math.round(n * fator)));
  },
};
const PO = new Molde(Float32Array.from({ length: 900 * 4 }, () => Math.random()), 1);

function pintar(agora) {
  if (!palco || !gl || gl.isContextLost()) return;
  const { w, a } = palco;
  if (!w || !a) return;
  const k = Math.min(1.6, window.devicePixelRatio || 1) * (0.55 + 0.45 * fator);
  const W = Math.max(2, Math.round(w * k));
  const H = Math.max(2, Math.round(a * k));
  if (tela.width !== W || tela.height !== H) { tela.width = W; tela.height = H; }
  gl.viewport(0, 0, W, H);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  usando = null;
  Object.assign(pincel, { W: w, H: a, k, t: movimentoReduzido() ? COMECO : t, dt: movimentoReduzido() ? 0 : Math.min(0.05, (agora - antes) / 1000) });
  palco.quadro(pincel);
}

/**
 * Quem não acompanha perde resolução e grãos, nunca o movimento; quem tem folga recupera.
 * Se perder grãos não acelerou nada, o limite não é a placa (tela de 30 Hz, aba em segundo
 * plano): devolve tudo e não mexe mais.
 */
let cortes = 0;
let mediaAntes = 0;
function adaptar(dt) {
  if (cortes < 0) return;
  if (media > 27 && fator > 0.3) {
    if (!cortes) mediaAntes = media;
    if (++cortes === 4 && media > mediaAntes * 0.88) { fator = 1; cortes = -1; return; }
    fator = Math.max(0.3, fator * 0.82);
    quadros = 0;
    media = 16;
    folga = 0;
  } else if (media < 18 && fator < 1 && (folga += dt) > 12000) { fator = Math.min(1, fator * 1.1); folga = 0; }
}

function volta(agora) {
  id = requestAnimationFrame(volta);
  const dt = agora - antes;
  if (dt < 7) return;
  if (dt < 300) {
    t += Math.min(dt, 60) / 1000;
    media += (dt - media) * (++quadros < 30 ? 0 : 0.05);
    adaptar(dt);
  }
  pintar(agora);
  antes = agora;
}

function acordar() {
  cancelAnimationFrame(id);
  id = 0;
  if (!gl || !palco) return;
  if (movimentoReduzido()) { pintar(performance.now()); return; }
  if (document.hidden || !palco.visivel) return;
  antes = performance.now() - 16;
  quadros = 0;
  media = 16;
  id = requestAnimationFrame(volta);
}
document.addEventListener("visibilitychange", acordar);

/**
 * Leva a tela para dentro de `lugar`. quadro(pincel) desenha; é chamado a cada quadro, ou só
 * quando se pede, com movimento reduzido. Devolve null quando não há placa de vídeo.
 */
export function subirAoPalco(lugar, quadro) {
  if (!iniciar()) return null;
  const meu = { quadro, w: 0, a: 0, visivel: true };
  palco = meu;
  lugar.prepend(tela);
  const medir = new ResizeObserver(() => { meu.w = tela.clientWidth; meu.a = tela.clientHeight; if (palco === meu && !id) pintar(performance.now()); });
  const olhar = new IntersectionObserver(([e]) => { meu.visivel = e.isIntersecting; if (palco === meu) acordar(); }, { rootMargin: "80px" });
  medir.observe(tela);
  olhar.observe(tela);
  acordar();
  let pedido = 0;
  return {
    el: tela,
    /** Algo mudou. Só faz diferença com a cena parada: em movimento, o próximo quadro já mostra. */
    pedir() { if (palco === meu && !id && !pedido) pedido = requestAnimationFrame((a) => { pedido = 0; pintar(a); }); },
    acertar: () => palco === meu && acordar(),
    parar() {
      medir.disconnect();
      olhar.disconnect();
      cancelAnimationFrame(pedido);
      if (palco !== meu) return;
      palco = null;
      cancelAnimationFrame(id);
      id = 0;
      tela.remove();
    },
  };
}

export const desempenho = () => ({ media: Math.round(media * 10) / 10, fator, cortes });

// ---------- câmeras ----------
/** Perspectiva: olho, alvo, abertura vertical em radianos. desvio desloca o quadro (em telas). */
export function camera([ex, ey, ez], [ax, ay, az], abertura, proporcao, [dx, dy] = [0, 0], saida = new Float32Array(16)) {
  let [zx, zy, zz] = [ex - ax, ey - ay, ez - az];
  const lz = Math.hypot(zx, zy, zz);
  zx /= lz; zy /= lz; zz /= lz;
  let [xx, xz] = [zz, -zx];
  const lx = Math.hypot(xx, xz);
  xx /= lx; xz /= lx;
  const [yx, yy, yz] = [zy * xz, zz * xx - zx * xz, -zy * xx];
  const f = 1 / Math.tan(abertura / 2);
  const fx = f / proporcao;
  const tx = -(xx * ex + xz * ez);
  const ty = -(yx * ex + yy * ey + yz * ez);
  const tz = -(zx * ex + zy * ey + zz * ez);
  // projeção com o plano distante no infinito; o desvio soma w
  saida.set([
    fx * xx - zx * dx, f * yx - zx * dy, -zx, -zx,
    0 - zy * dx, f * yy - zy * dy, -zy, -zy,
    fx * xz - zz * dx, f * yz - zz * dy, -zz, -zz,
    fx * tx - tz * dx, f * ty - tz * dy, -tz - 0.1, -tz]);
  return saida;
}

/** Plano: 1 unidade = `escala` pixels, com a origem em (ox, oy) do canto de cima. y sobe. */
export function plano(W, H, ox, oy, escala, inclina = 0, saida = new Float32Array(16)) {
  const c = Math.cos(inclina);
  const s = Math.sin(inclina);
  const x = (2 * escala) / W;
  const y = (2 * escala) / H;
  saida.set([x, 0, 0, 0, 0, y * c, 0, 0, 0, -y * s, 0, 0, (2 * ox) / W - 1, 1 - (2 * oy) / H, 0, 1]);
  return saida;
}

/** Pixels do palco, com a origem no canto de cima e y para baixo. (ox, oy) desloca. */
export const emPixels = (W, H, ox = 0, oy = 0, s = new Float32Array(16)) => { s.set([2 / W, 0, 0, 0, 0, -2 / H, 0, 0, 0, 0, 0, 0, (2 * ox) / W - 1, 1 - (2 * oy) / H, 0, 1]); return s; };

/** Cores de palco em hexadecimal para a placa, já em luz linear aproximada. */
export function paleta(...hex) {
  const c = new Float32Array(CORES * 3);
  hex.forEach((v, i) => { for (let k = 0; k < 3; k++) c[i * 3 + k] = (parseInt(v.slice(1 + k * 2, 3 + k * 2), 16) / 255) ** 1.25; });
  return c;
}
export { JUNTAS };
