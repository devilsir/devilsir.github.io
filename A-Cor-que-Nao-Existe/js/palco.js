/*
 * A Sala dos Prismas: palco.
 * A luz é somada em ponto flutuante numa textura (soma linear, como na natureza), recebe brilho difuso e só então
 * vira cor de tela. Sem WebGL 2, cai para um desenho aditivo mais simples em Canvas 2D.
 */
(function (raiz) {
  'use strict';
  const VERT = `#version 300 es
in vec2 pos; in vec2 so; in vec3 cor; uniform vec4 cam; uniform vec2 tam; out vec2 vSo; out vec3 vCor; out vec2 vPos;
void main(){ vSo=so; vCor=cor; vPos=pos; vec2 p=((pos-cam.xy)*cam.z)/tam*2.0; gl_Position=vec4(p.x+cam.w,-p.y,0.,1.); }`;
  const LUZ = `#version 300 es
precision highp float; in vec2 vSo; in vec3 vCor; in vec2 vPos; out vec4 cor;
uniform float perfil, frente, pulso, tempo, nevoa, ganho;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float r(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
void main(){
  float s=abs(vSo.x), o=vSo.y, b=1.-pow(min(s,1.),perfil); b*=b; if(s>1.5) b=pow(max(0.,3.-s),3.); // de 2 a 3: brilho macio
  float falta=frente-o, aceso=smoothstep(0.,70.,falta), cabeca=1.6*exp(-pow((falta-60.)/55.,2.));
  float fase=fract((o-tempo*260.)/430.)-.5, p=1.+pulso*(1.5*exp(-pow(fase*430./30.,2.))-.12);
  vec2 q=vPos*.0052; float n=r(q+vec2(tempo*.05,-tempo*.03))*.62+r(q*2.7-vec2(tempo*.07,tempo*.02))*.38;
  cor=vec4(vCor*b*(aceso+cabeca*step(0.,falta))*p*mix(1.,.42+1.16*n,nevoa)*ganho,1.);
}`;
  const CHEIO = `#version 300 es
in vec2 pos; out vec2 uv; void main(){ uv=pos*.5+.5; gl_Position=vec4(pos,0.,1.); }`;
  const BORRA = `#version 300 es
precision highp float; in vec2 uv; out vec4 cor; uniform sampler2D t; uniform vec2 d;
void main(){ vec3 c=texture(t,uv).rgb*.227; c+=(texture(t,uv+d*1.385).rgb+texture(t,uv-d*1.385).rgb)*.316; c+=(texture(t,uv+d*3.231).rgb+texture(t,uv-d*3.231).rgb)*.0703; cor=vec4(min(c,vec3(40.)),1.); }`;
  const FIM = `#version 300 es
precision highp float; in vec2 uv; out vec4 cor; uniform sampler2D t,b1,b2; uniform float tempo, expo; uniform vec2 tam;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
void main(){
  vec3 c=texture(t,uv).rgb+texture(b1,uv).rgb*.30+texture(b2,uv).rgb*.34;
  vec2 v=uv-.5; c+=vec3(.0032,.0031,.0029)*(1.2-dot(v,v)*2.);
  c=1.-exp(-c*expo);
  c=mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));
  c+=(h(uv*tam+fract(tempo)*97.)-.5)*.018; cor=vec4(c,1.);
}`;

  class Palco {
    constructor(luz, vidro) {
      this.luz = luz; this.vidro = vidro; this.g2 = vidro.getContext('2d');
      this.qualidade = 1; this.lentos = this.leves = 0; this.espera = 120;
      this.dados = new Float32Array(7 * 6 * 4096); this.n = 0;
      this.cam = { x: 800, y: 450, e: 1, w: 0 };
      this.uni = { perfil: 4, frente: 1e6, pulso: 0, tempo: 0, nevoa: 1, ganho: 1, expo: 2.1 };
      const gl = this.gl = luz.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
      if (gl && gl.getExtension('EXT_color_buffer_float')) this.montar(); else { this.gl = null; this.c2 = luz.getContext('2d'); }
      if (!this.gl && !this.c2) { const c = luz.cloneNode(); luz.replaceWith(c); this.luz = c; this.c2 = c.getContext('2d'); }
      this.luz.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.perdido = true; });
      this.luz.addEventListener('webglcontextrestored', () => { this.perdido = false; this.montar(); this.medir(); this.aoVoltar?.(); });
    }
    programa(v, f) {
      const gl = this.gl, p = gl.createProgram();
      for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); }
      gl.linkProgram(p); p.lugar = {}; return p; // `lugar`: endereço de cada uniforme, perguntado à placa uma vez só
    }
    montar() {
      const gl = this.gl;
      this.pLuz = this.programa(VERT, LUZ); this.pBorra = this.programa(CHEIO, BORRA); this.pFim = this.programa(CHEIO, FIM);
      this.vb = gl.createBuffer(); this.va = gl.createVertexArray(); gl.bindVertexArray(this.va); gl.bindBuffer(gl.ARRAY_BUFFER, this.vb);
      for (const [nome, n, o] of [['pos', 2, 0], ['so', 2, 8], ['cor', 3, 16]]) { const i = gl.getAttribLocation(this.pLuz, nome); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 28, o); }
      this.vq = gl.createVertexArray(); gl.bindVertexArray(this.vq); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      for (const p of [this.pBorra, this.pFim]) { const i = gl.getAttribLocation(p, 'pos'); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 2, gl.FLOAT, false, 0, 0); }
      this.alvos = null; this.sujo = true;
    }
    alvo(l, a) {
      const gl = this.gl, t = gl.createTexture(), f = gl.createFramebuffer();
      gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, l, a, 0, gl.RGBA, gl.HALF_FLOAT, null);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      return { t, f, l, a };
    }
    medir() {
      const L = this.luz.clientWidth, A = this.luz.clientHeight, d = Math.min(devicePixelRatio || 1, L * A > 900000 ? 1.25 : 1.75), dv = Math.min(devicePixelRatio || 1, 2);
      this.L = L; this.A = A; this.dv = dv;
      this.luz.width = Math.max(2, Math.round(L * d * this.qualidade)); this.luz.height = Math.max(2, Math.round(A * d * this.qualidade));
      this.vidro.width = Math.max(2, Math.round(L * dv)); this.vidro.height = Math.max(2, Math.round(A * dv));
      if (this.gl && !this.perdido) {
        const gl = this.gl, [l, a] = [this.luz.width, this.luz.height], q = (n) => [Math.max(2, Math.round(l / n)), Math.max(2, Math.round(a / n))];
        if (this.alvos) for (const x of this.alvos) { gl.deleteTexture(x.t); gl.deleteFramebuffer(x.f); }
        this.alvos = [this.alvo(l, a), this.alvo(...q(4)), this.alvo(...q(4)), this.alvo(...q(14)), this.alvo(...q(14))];
      }
    }
    /* Máquina lenta: baixa a resolução da luz em vez de engasgar. Um engasgo passageiro (aba atrás de outra, pintura em
       andamento) não condena a visita: com folga, a resolução volta, e cada recaída dobra a espera até a próxima tentativa. */
    ritmo(ms) {
      this.lentos = ms > 48 ? this.lentos + 1 : Math.max(0, this.lentos - 0.5);
      this.leves = ms < 24 ? this.leves + 1 : Math.max(0, this.leves - 6);
      if (this.lentos > 14 && this.qualidade > 0.3) { this.qualidade *= 0.66; this.lentos = this.leves = 0; if (this.subiu) { this.espera *= 2; this.subiu = false; } this.medir(); }
      else if (this.qualidade < 1 && this.leves > this.espera) { this.qualidade = Math.min(1, this.qualidade / 0.66 + 1e-6); this.leves = 0; this.subiu = true; this.medir(); }
    }
    /* ---- geometria ---- */
    limpar() { this.n = 0; this.sujo = true; }
    vertice(x, y, s, o, r, g, b) {
      if (this.n * 7 + 7 > this.dados.length) { const d = new Float32Array(this.dados.length * 2); d.set(this.dados); this.dados = d; }
      const d = this.dados; let i = this.n++ * 7; d[i++] = x; d[i++] = y; d[i++] = s; d[i++] = o; d[i++] = r; d[i++] = g; d[i] = b;
    }
    // ponto de luz redondo; `o` diz quando ele acende, como nas fitas. Com `macio`, some aos poucos do centro à borda
    clarao(x, y, raio, o, r, g, b, N = 18, macio = false) {
      const m = macio ? 2 : 0;
      let c = 1, s = 0; for (let i = 1; i <= N; i++) { const a = i / N * 2 * Math.PI, c2 = Math.cos(a), s2 = Math.sin(a); this.vertice(x, y, m, o, r, g, b); this.vertice(x + c * raio, y + s * raio, m + 1, o, r, g, b); this.vertice(x + c2 * raio, y + s2 * raio, m + 1, o, r, g, b); c = c2; s = s2; }
    }
    fita(ax, ay, bx, by, cx, cy, dx, dy, sa, sb, o0, o1, d0, d1, [r, g, b]) { // a,b: início; c,d: fim
      const v = (x, y, s, o, d) => this.vertice(x, y, s, o, r * d, g * d, b * d);
      v(ax, ay, sa, o0, d0); v(bx, by, sb, o0, d0); v(cx, cy, sa, o1, d1); v(bx, by, sb, o0, d0); v(dx, dy, sb, o1, d1); v(cx, cy, sa, o1, d1);
    }
    /* ---- desenho ---- */
    tela(x, y) { const { cam, L, A } = this; return [(x - cam.x) * cam.e + L / 2 * (1 + cam.w), (y - cam.y) * cam.e + A / 2]; }
    mundo(x, y) { const { cam, L, A } = this; return [(x - L / 2 * (1 + cam.w)) / cam.e + cam.x, (y - A / 2) / cam.e + cam.y]; }
    desenhar() {
      if (this.perdido || !this.L) return;
      if (!this.gl) return this.desenhar2d();
      const gl = this.gl, { cam, uni, alvos: [hdr, a1, b1, a2, b2] } = this, u = (p, n) => p.lugar[n] ??= gl.getUniformLocation(p, n);
      gl.bindFramebuffer(gl.FRAMEBUFFER, hdr.f); gl.viewport(0, 0, hdr.l, hdr.a); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
      if (this.n) {
        gl.useProgram(this.pLuz); gl.bindVertexArray(this.va); gl.bindBuffer(gl.ARRAY_BUFFER, this.vb);
        if (this.sujo) { gl.bufferData(gl.ARRAY_BUFFER, this.dados.subarray(0, this.n * 7), gl.DYNAMIC_DRAW); this.sujo = false; }
        gl.uniform4f(u(this.pLuz, 'cam'), cam.x, cam.y, cam.e, cam.w); gl.uniform2f(u(this.pLuz, 'tam'), this.L, this.A);
        for (const k of ['perfil', 'frente', 'pulso', 'tempo', 'nevoa', 'ganho']) gl.uniform1f(u(this.pLuz, k), uni[k]);
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.drawArrays(gl.TRIANGLES, 0, this.n); gl.disable(gl.BLEND);
      }
      gl.bindVertexArray(this.vq); gl.useProgram(this.pBorra); gl.activeTexture(gl.TEXTURE0);
      const passo = (de, para, dx, dy) => { gl.bindFramebuffer(gl.FRAMEBUFFER, para ? para.f : null); gl.viewport(0, 0, para.l, para.a); gl.bindTexture(gl.TEXTURE_2D, de.t); gl.uniform2f(u(this.pBorra, 'd'), dx / para.l, dy / para.a); gl.drawArrays(gl.TRIANGLES, 0, 3); };
      passo(hdr, a1, 1, 0); passo(a1, b1, 0, 1); passo(b1, a1, 2, 0); passo(a1, b1, 0, 2);
      passo(b1, a2, 1, 0); passo(a2, b2, 0, 1); passo(b2, a2, 2, 0); passo(a2, b2, 0, 2);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.luz.width, this.luz.height); gl.useProgram(this.pFim);
      [[hdr, 't'], [b1, 'b1'], [b2, 'b2']].forEach(([x, n], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x.t); gl.uniform1i(u(this.pFim, n), i); });
      gl.uniform1f(u(this.pFim, 'tempo'), uni.tempo); gl.uniform1f(u(this.pFim, 'expo'), uni.expo); gl.uniform2f(u(this.pFim, 'tam'), this.luz.width, this.luz.height);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    desenhar2d() {
      const c = this.c2, k = this.luz.width / this.L, d = this.dados;
      c.globalCompositeOperation = 'source-over'; c.fillStyle = '#0a0a09'; c.fillRect(0, 0, this.luz.width, this.luz.height); c.globalCompositeOperation = 'lighter';
      for (let i = 0; i + 6 <= this.n; i += 6) {
        const p = (j) => { const o = (i + j) * 7, [x, y] = this.tela(d[o], d[o + 1]); return [x * k, y * k]; }, o = i * 7;
        if (d[o + 3] > this.uni.frente) continue;
        if (d[o + 2] === 2) continue;
        if (d[o + 2] === 0 && d[o + 7 + 2] === 1) { // clarão: centro 0, borda 1. São três vértices por triângulo, dois triângulos por vez
          c.fillStyle = `rgb(${[4, 5, 6].map((j) => Math.min(255, Math.round(d[o + j] * this.uni.ganho * 220))).join(' ')} / ${this.uni.perfil > 8 ? 1 : 0.4})`; for (const j of [0, 3]) { c.beginPath(); c.moveTo(...p(j)); c.lineTo(...p(j + 1)); c.lineTo(...p(j + 2)); c.fill(); } continue;
        }
        c.fillStyle = `rgb(${[4, 5, 6].map((j) => Math.min(255, Math.round(d[o + j] * this.uni.ganho * 520))).join(' ')})`;
        c.beginPath(); c.moveTo(...p(0)); c.lineTo(...p(1)); c.lineTo(...p(4)); c.lineTo(...p(2)); c.fill();
      }
    }
  }
  raiz.Palco = Palco;
})(globalThis);
