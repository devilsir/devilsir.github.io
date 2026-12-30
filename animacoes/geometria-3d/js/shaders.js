/* Shaders da cena: papel de estúdio, bolas laqueadas, hastes de latão, balões de vidro, traços e revelação. */
(function () {
  'use strict';
  const V = '#version 300 es\nprecision highp float;\n';

  /* luz do estúdio: uma caixa de luz grande à esquerda, uma faixa atrás à direita e o papel devolvendo cor */
  const LUZ = `
const vec3 SOL = normalize(vec3(-0.52, 0.80, 0.60)), CONTRA = normalize(vec3(0.80, 0.30, -0.52));
const vec3 SX = normalize(cross(vec3(0.0, 1.0, 0.0), SOL)), SY = cross(SOL, SX), CX = normalize(cross(vec3(0.0, 1.0, 0.0), CONTRA)), CY = cross(CONTRA, CX);
uniform vec3 uOlho, uPapel; uniform vec4 uB[16]; uniform vec4 uBc[16]; uniform int uNb;
float caixa(vec2 p, vec2 l, float m) { vec2 q = 1.0 - smoothstep(l - m * 0.6, l + m, abs(p)); return q.x * q.y; }
vec3 estudio(vec3 r, float m) {
  vec3 c = mix(uPapel * 0.95, uPapel * 0.34 + 0.015, smoothstep(-0.55, 0.35, r.y)); c = mix(c, vec3(0.34, 0.35, 0.37) + uPapel * 0.2, smoothstep(0.35, 1.0, r.y) * 0.7);
  float a = dot(r, SOL), b = dot(r, CONTRA);
  if (a > 0.05) { vec2 p = vec2(dot(r, SX), dot(r, SY)) / a; c += caixa(p, vec2(0.50, 0.40), 0.05 + m) * (0.86 + 0.5 * p.y) * vec3(1.0, 0.965, 0.90) * 8.5; }
  if (b > 0.05) { vec2 p = vec2(dot(r, CX), dot(r, CY)) / b; c += caixa(p, vec2(0.13, 0.85), 0.05 + m) * vec3(0.92, 0.96, 1.0) * 4.6; }
  return c;
}
float sombra(vec3 p, int eu) {
  float s = 1.0;
  for (int i = 0; i < uNb; i++) { if (i == eu) continue; vec3 o = uB[i].xyz - p; float r = uB[i].w, t = dot(o, SOL); if (t < -r) continue; float d = length(o - SOL * t), w = 0.13 * max(t, 0.0) + 0.02; s *= 1.0 - uBc[i].a * (1.0 - smoothstep(max(r - w, 0.0), r + w, d)) * min(1.0, r * r / (w * w)) * smoothstep(-r, r * 0.6, t); }
  return s;
}
float oclui(vec3 p, vec3 n, int eu) {
  float s = 1.0;
  for (int i = 0; i < uNb; i++) { if (i == eu) continue; vec3 o = uB[i].xyz - p; float l2 = dot(o, o), r = uB[i].w; s *= 1.0 - uBc[i].a * clamp((dot(n, o) / sqrt(l2) * 0.8 + 0.2), 0.0, 1.0) * min(1.0, r * r / l2) * 0.85; }
  return s;
}
vec3 reflexo(vec3 p, vec3 r, int eu, float m) {
  float perto = 1e5; int q = -1;
  for (int i = 0; i < uNb; i++) { if (i == eu || uBc[i].a < 0.6) continue; vec3 o = p - uB[i].xyz; float b = dot(o, r), c = dot(o, o) - uB[i].w * uB[i].w, h = b * b - c; if (h < 0.0 || c < 0.0) continue; float t = -b - sqrt(h); if (t > 0.0 && t < perto) { perto = t; q = i; } }
  if (q < 0) return estudio(r, m);
  vec3 n = normalize(p + r * perto - uB[q].xyz); return uBc[q].rgb * (max(dot(n, SOL) * 0.85 + 0.15, 0.0) * 1.5 + mix(uPapel * 0.6, vec3(0.32), n.y * 0.5 + 0.5)) + 0.05;
}
vec3 filme(vec3 c) { c *= 0.80; c = clamp(c * (2.51 * c + 0.03) / (c * (2.43 * c + 0.59) + 0.14), 0.0, 1.0); return pow(c, vec3(1.0 / 2.2)); }
`;
  const S = {};

  S.fundo = {
    vs: V + `out vec2 vT; void main() { vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)); vT = p * 2.0 - 1.0; gl_Position = vec4(vT, 1.0, 1.0); }`,
    fs: V + LUZ + `
in vec2 vT; out vec4 cor; uniform vec4 uLente; uniform vec3 uDir, uSobe, uTras; uniform vec4 uH[6]; uniform int uNh; uniform vec3 uCentro;
void main() {
  vec3 rd = normalize(uDir * (vT.x - uLente.z) * uLente.x + uSobe * (vT.y - uLente.w) * uLente.y - uTras), ro = uOlho; const float Z = 3.2, R = 6.5;
  vec3 p, n; float t = rd.y < 0.0 ? -ro.y / rd.y : 1e5; p = ro + rd * t; n = vec3(0.0, 1.0, 0.0);
  if (p.z < -Z || t > 9e4) {                                             // a curva do papel, entre o chão e a parede
    vec2 o = vec2(ro.y - R, ro.z + Z), d = rd.yz; float a = dot(d, d), b = dot(o, d), c = dot(o, o) - R * R; t = (-b + sqrt(max(b * b - a * c, 0.0))) / a; p = ro + rd * t; n = vec3(0.0, normalize(vec2(R - p.y, -Z - p.z)));
    if (p.y > R) { t = (-Z - R - ro.z) / rd.z; p = ro + rd * t; n = vec3(0.0, 0.0, 1.0); }
  }
  float s = 1.0, ch = smoothstep(-Z - 5.0, -Z, p.z);
  if (ch > 0.0) {
    s = sombra(p, -1);
    for (int i = 0; i < uNh; i++) {                                      // sombra das hastes
      vec3 a = uCentro - p, b = uH[i].xyz - p; a -= SOL * dot(a, SOL); vec3 bb = b - SOL * dot(b, SOL), e = bb - a; float k = clamp(-dot(a, e) / max(dot(e, e), 1e-5), 0.0, 1.0), d = length(a + e * k), w = 0.13 * max(dot(uCentro - p, SOL), 0.0) + 0.02, r = uH[i].w;
      s *= 1.0 - (1.0 - smoothstep(0.0, r + w, d)) * min(1.0, r / w) * 0.8;
    }
    s = mix(1.0, s, ch);
  }
  float ao = 1.0 - 0.55 * (1.0 - oclui(p, n, -1));
  vec3 q = p - vec3(0.4, 1.6, -2.6); float poca = exp(-dot(q, q) * 0.020), longe = exp(-dot(q, q) * 0.0035);
  vec3 c = uPapel * (0.16 + 0.30 * longe) * ao + uPapel * vec3(1.0, 0.97, 0.92) * max(dot(n, SOL) * 0.8 + 0.2, 0.0) * (0.22 * longe + 1.12 * poca) * s;
  cor = vec4(filme(c), 1.0);
}` };

  /* o papel é todo suave: calcula-se pequeno e amplia-se com um grão que esconde os degraus de cor */
  S.papel = {
    vs: S.fundo.vs,
    fs: V + `in vec2 vT; out vec4 cor; uniform sampler2D uCena;
void main() { vec3 q = fract(vec3(gl_FragCoord.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); cor = vec4(texture(uCena, vT * 0.5 + 0.5).rgb + (fract((q.x + q.y) * q.z) - 0.5) / 160.0, 1.0); }` };

  /* reduz a imagem para 1/4: serve ao vidro fosco e ao brilho (generateMipmap custava 12 ms por quadro na GT 730) */
  S.reduz = {
    vs: S.fundo.vs,
    fs: V + `in vec2 vT; out vec4 cor; uniform sampler2D uCena; uniform vec2 uPasso;
void main() { vec2 u = vT * 0.5 + 0.5; cor = 0.25 * (texture(uCena, u + uPasso) + texture(uCena, u - uPasso) + texture(uCena, u + uPasso * vec2(1.0, -1.0)) + texture(uCena, u + uPasso * vec2(-1.0, 1.0))); }` };

  S.bola = {
    vs: V + `layout(location = 0) in vec3 aP; uniform mat4 uVP; uniform vec4 uE, uEst; out vec3 vP, vN;
void main() { float k = dot(aP, uEst.xyz), s = uEst.w, l = 1.0 - 0.5 * s, c = 1.0 + s; vec3 q = aP * l + uEst.xyz * k * (c - l); vP = uE.xyz + q * uE.w; vN = aP / l + uEst.xyz * k * (1.0 / c - 1.0 / l); gl_Position = uVP * vec4(vP, 1.0); }`,
    fs: V + LUZ + `
in vec3 vP, vN; out vec4 cor; uniform vec4 uE, uMix; uniform vec3 uCor0, uCor1, uSobe; uniform int uEu; uniform float uSelo, uEmite; uniform sampler2D uLetras;
float letra(float i, vec2 l) { vec2 c = vec2(mod(i, 8.0), floor(i / 8.0)); return texture(uLetras, (c + clamp(l, -0.97, 0.97) * vec2(0.5, -0.5) + 0.5) / vec2(8.0, 2.0)).r; }
void main() {
  vec3 n = normalize(vN), v = normalize(uOlho - vP); float nv = max(dot(n, v), 0.001); vec3 alb = mix(uCor0, uCor1, uMix.x);
  if (uEmite > 0.0) { cor = vec4(filme(alb * (0.7 + 1.6 * nv) * uEmite), 1.0); return; }
  vec3 ax = normalize(uOlho - uE.xyz), dx = normalize(cross(uSobe, ax)), dy = cross(ax, dx); vec2 l = vec2(dot(n, dx), dot(n, dy)) / 0.66;
  float a = mix(letra(uMix.y, l), letra(uMix.z, l), uMix.x) * uSelo * smoothstep(0.0, 0.2, dot(n, ax)), claro = dot(alb, vec3(0.25, 0.65, 0.10)); alb = mix(alb, claro > 0.26 ? vec3(0.030, 0.028, 0.032) : vec3(0.86, 0.84, 0.80), a * 0.94);
  float ao = oclui(vP, n, uEu), so = sombra(vP + n * 0.01, uEu), dif = max(dot(n, SOL) * 0.88 + 0.12, 0.0); dif *= mix(1.0, so, smoothstep(-0.1, 0.25, dot(n, SOL)));
  vec3 amb = mix(uPapel * 0.95 + 0.02, vec3(0.40, 0.41, 0.43) + uPapel * 0.15, smoothstep(-0.9, 0.7, n.y)) * ao, aro = mix(vec3(1.0), uPapel, 0.3) * max(dot(n, CONTRA) * 0.9 + 0.1, 0.0) * 0.42 * ao;
  vec3 c = alb * (dif * vec3(1.62, 1.55, 1.44) + amb + aro); float f = 0.042 + 0.70 * pow(1.0 - nv, 5.0);
  c += f * reflexo(vP + n * 0.004, reflect(-v, n), uEu, 0.02) * mix(0.35, 1.0, ao); c += uMix.w * (0.10 + 0.55 * pow(1.0 - nv, 2.5)) * vec3(1.0, 0.95, 0.86);
  cor = vec4(filme(c), 1.0);
}` };

  /* serve para haste curva, haste reta e seta */
  S.haste = {
    vs: V + `layout(location = 0) in vec4 aP; uniform mat4 uVP; uniform vec3 uA, uD, uCurva; uniform vec2 uRaio; out vec3 vP, vN, vL;
void main() {
  float t = aP.x, a = aP.y; vec3 T = normalize(uD + uCurva * 3.14159 * cos(3.14159 * t)), eixo = normalize(uD), g = abs(eixo.y) < 0.95 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0), X = normalize(cross(T, g)), Y = cross(T, X), r = X * cos(a) + Y * sin(a);
  vL = T; vP = uA + uD * t + uCurva * sin(3.14159 * t) + r * mix(uRaio.x, uRaio.y, t) * aP.z; vN = aP.w == 0.0 ? r + T * (uRaio.x - uRaio.y) / max(length(uD), 0.001) : T * aP.w; gl_Position = uVP * vec4(vP, 1.0);
}`,
    fs: V + LUZ + `
in vec3 vP, vN, vL; out vec4 cor; uniform vec3 uCor; uniform float uMetal;
void main() {
  vec3 n = normalize(vN), v = normalize(uOlho - vP); float nv = max(dot(n, v), 0.001), ao = oclui(vP, n, -1), so = sombra(vP, -1); vec3 c;
  if (uMetal > 0.5) { vec3 r = reflect(-v, n), e = min(reflexo(vP, r, -1, 0.10), vec3(3.4)); e = mix(e, vec3(dot(e, vec3(0.3, 0.6, 0.1))) * vec3(1.15, 1.0, 0.86) + 0.05, 0.72); vec3 T = normalize(vL), h = normalize(SOL + v), g = normalize(CONTRA + v); h = normalize(h - T * dot(h, T)); g = normalize(g - T * dot(g, T));
    c = uCor * (e * smoothstep(0.0, 0.45, nv) * 0.75 + 0.10 + 0.42 * max(dot(n, SOL), 0.0) * so + vec3(1.0, 0.95, 0.85) * (2.6 * pow(max(dot(n, h), 0.0), 26.0) * so + 0.7 * pow(max(dot(n, g), 0.0), 18.0) * smoothstep(0.1, 0.5, nv))) * mix(0.22, 1.0, ao); }
  else c = uCor * (0.62 + 0.75 * max(dot(n, SOL), 0.0) + 0.15 * n.y);
  cor = vec4(filme(c), 1.0);
}` };

  /* balão de vidro: ponta fina no átomo, barriga redonda na outra ponta */
  S.par = {
    vs: V + `layout(location = 0) in vec3 aP; uniform mat4 uVP; uniform vec3 uA, uD; uniform vec4 uForma; out vec3 vP, vN; out float vS;
void main() {
  float s = clamp(aP.y * 0.5 + 0.5, 0.0, 1.0), m = max(1.0 - s, 1e-4), L = length(uD), W = uForma.x; vec3 e = uD / L, g = abs(e.y) < 0.95 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0), X = normalize(cross(e, g)), Y = cross(e, X); vec2 q = length(aP.xz) > 1e-5 ? normalize(aP.xz) : vec2(1.0, 0.0); vec3 r = X * q.x + Y * q.y;
  float w = 2.0 * pow(s, 1.05) * sqrt(m), dw = 2.0 * (1.05 * pow(max(s, 1e-4), 0.05) * sqrt(m) - 0.5 * pow(s, 1.05) / sqrt(m)), o = 1.0 + uForma.y * sin(9.0 * s - uForma.z);
  vP = uA + uD * s + r * w * W * o; vN = r * L - e * W * dw; vS = s; gl_Position = uVP * vec4(vP, 1.0);
}`,
    fs: V + LUZ + `
in vec3 vP, vN; in float vS; out vec4 cor; uniform sampler2D uCena, uMedia; uniform vec2 uTela; uniform vec3 uDir, uSobe; uniform vec4 uForma; uniform float uAlfa, uPx;
void main() {
  vec3 n = normalize(vN), v = normalize(uOlho - vP); if (dot(n, v) < 0.0) n = -n; float nv = max(dot(n, v), 0.001), b = 1.0 - nv; vec2 uv = gl_FragCoord.xy / uTela, d = -vec2(dot(n, uDir), dot(n, uSobe)) * (0.10 + 0.62 * b * b * b) * uPx / uTela;
  vec3 f = pow(mix(texture(uCena, uv + d).rgb, texture(uMedia, uv + d).rgb, clamp(0.10 + 1.3 * b * b, 0.0, 1.0)), vec3(2.2)), claro = pow(texture(uCena, uv).rgb, vec3(2.2)), iris = 0.5 + 0.5 * cos(6.2832 * (vec3(0.02, 0.30, 0.62) + 1.05 * b + 0.22 * n.y + 0.03 * uForma.z));
  float leite = 0.10 + 0.34 * b * b + 0.10 * vS, F = 0.05 + 0.85 * pow(b, 4.0);
  vec3 c = f * mix(vec3(0.97, 0.98, 1.0), vec3(0.86, 0.90, 0.97), b) * (1.0 - leite * 0.6) + leite * mix(vec3(0.86, 0.90, 0.96), iris, 0.40) * (0.50 + 0.62 * max(dot(n, SOL), 0.0)), r = reflect(-v, n);
  c += F * min(estudio(r, 0.03), vec3(2.4)) * mix(vec3(1.0), iris * 1.35, 0.35); c += 0.10 * min(estudio(reflect(-v, -n + 1.6 * v * nv), 0.12), vec3(3.0)); c += uForma.w * vec3(1.0, 0.92, 0.80) * (0.12 + 0.5 * b * b);
  c = c / (1.0 + 0.10 * max(c - 0.6, 0.0)); cor = vec4(pow(clamp(mix(claro, c, uAlfa), 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
}` };

  S.fita = {
    vs: V + `layout(location = 0) in vec3 aP; layout(location = 1) in vec4 aC; uniform mat4 uVP; out vec4 vC; void main() { vC = aC; gl_Position = uVP * vec4(aP, 1.0); }`,
    fs: V + `in vec4 vC; out vec4 cor; void main() { cor = vec4(vC.rgb * vC.a, vC.a); }` };

  S.revela = {
    vs: S.fundo.vs,
    fs: V + `in vec2 vT; out vec4 cor; uniform sampler2D uCena, uMedia, uBorrao; uniform vec4 uSem;
float acaso(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
void main() {
  vec2 uv = vT * 0.5 + 0.5; vec3 c = texture(uCena, uv).rgb, k = vec3(0.75 / vec2(textureSize(uBorrao, 0)), 0.0), g = 0.25 * (texture(uBorrao, uv + k.xz).rgb + texture(uBorrao, uv - k.xz).rgb + texture(uBorrao, uv + k.zy).rgb + texture(uBorrao, uv - k.zy).rgb), b = max(texture(uMedia, uv).rgb - 0.82, 0.0) * 0.45 + max(g - 0.72, 0.0) * 0.6; c += b;
  c *= 1.0 - 0.30 * smoothstep(0.55, 1.35, length(vT * vec2(0.85, 0.95))); c += (acaso(gl_FragCoord.xy + uSem.xy) - 0.5) * 0.020; cor = vec4(c, 1.0);
}` };

  window.CenaShaders = S;
})();
