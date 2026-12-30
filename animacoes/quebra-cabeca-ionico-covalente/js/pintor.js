/* Desenhista em WebGL2 puro: cimento queimado com luz de cobogó, azulejo esmaltado e vidro soprado. */
(function () {
  'use strict';

  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  /* Quente = cátion, fria = ânion. "t" é a tinta da letra. */
  const ESMALTE = {
    coral: '#d8462d', laranja: '#dc6420', ocre: '#e2a125', rosa: '#c9476a', vinho: '#8c2b47', tijolo: '#a63a24', argila: '#b0683f',
    cobalto: '#1d4b9c', celeste: '#2f78b8', agua: '#2a8b95', verde: '#287e60', petroleo: '#1a5a6b', indigo: '#3e4094'
  };
  const VIDRO = { H: '#e3eef0', C: '#5d676d', N: '#4177dc', O: '#e2402f', F: '#9fd05f', Cl: '#3aa862', Br: '#a4452a', I: '#7446ab', S: '#e8bb25', P: '#ea8630', B: '#e79a98', Si: '#c4a878' };
  const LETRA = { H: '#17323c', F: '#1c3a12', S: '#3d2c00', B: '#4a1716', Si: '#33260f', P: '#3b1c00' };

  const COMUM = `#version 300 es
precision highp float; precision highp int;
uniform vec2 uRes; uniform float uT, uEsc, uSol; uniform vec2 uDeriva; uniform vec3 uTom; uniform sampler2D uCim;
float ret(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
float une(float a, float b, float k){ float h = clamp(.5 + .5 * (b - a) / k, 0., 1.); return mix(b, a, h) - k * h * (1. - h); }
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float ruido(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
/* Sol atravessando um cobogó: blocos com furo cortado na diagonal, e folhas mexendo na frente. */
float luz(vec2 p){
  vec2 q = (p - uRes * .5) / uEsc; vec2 r = mat2(.93, -.36, .36, .93) * q; r.x += r.y * .22; r += uDeriva;
  vec2 c = r / vec2(112., 128.), id = floor(c), f = fract(c) - .5;
  float s = mod(id.x + id.y, 2.) * 2. - 1.;
  float d = max(ret(f, vec2(.42), .16), .055 - abs(f.x + s * f.y) * .7071);
  float l = 1. - smoothstep(-.075, .06, d);
  float faixa = smoothstep(-560., -250., q.x + q.y * .55) * (1. - smoothstep(300., 640., q.x + q.y * .4));
  float folha = smoothstep(.24, .62, ruido(q / 150. + vec2(uT * .06, uT * .035)) * .65 + ruido(q / 61. - vec2(uT * .05, 0.)) * .35);
  return l * faixa * folha * uSol;
}
vec3 cimento(vec2 p, float l){
  vec3 c = texture(uCim, p / 860.).rgb * uTom;
  return c * mix(vec3(.968, .976, .974), vec3(1.125, 1.105, 1.06), l);
}
/* Janela refletida no esmalte e no vidro. */
float janela(vec2 r, float m){
  vec2 q = r - vec2(-.40, -.50); float d = ret(q, vec2(.20, .27), .03); float cruz = min(abs(q.x), abs(q.y)) - .014;
  return (1. - smoothstep(-m, m, d)) * smoothstep(-m, m, cruz);
}
`;
  const TELA = `#version 300 es
in vec2 q; out vec2 uv; void main(){ uv = q * .5 + .5; gl_Position = vec4(q, 0., 1.); }`;

  const ASSAR = `#version 300 es
precision highp float; in vec2 uv; out vec4 o;
float hash(vec2 p, float n){ p = mod(p, n); p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float r(vec2 p, float n){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i, n), hash(i + vec2(1, 0), n), f.x), mix(hash(i + vec2(0, 1), n), hash(i + vec2(1, 1), n), f.x), f.y); }
void main(){
  vec2 p = uv; vec2 w = vec2(r(p * 4., 4.), r(p * 4. + 11., 4.)) - .5;
  float nuvem = r(p * 3. + w * 1.4, 3.) * .5 + r(p * 7. + w * 2., 7.) * .28 + r(p * 17. + w, 17.) * .14 + r(p * 41., 41.) * .08;
  float desemp = r(vec2(p.x * 9. + p.y * 4. + w.x * 3., p.y * 90. + w.y * 26.), 360.) * .5 + r(vec2(p.x * 60. + w.x * 22., p.y * 6. - p.x * 3.), 360.) * .5;
  float grao = hash(floor(p * 1024.), 1024.);
  float v = .80 + (nuvem - .5) * .125 + (desemp - .5) * .020 + (grao - .5) * .026;
  float poro = smoothstep(.965, 1., r(p * 210., 210.)); v -= poro * .10;
  o = vec4(vec3(v) + vec3(.012, .003, -.012) * (nuvem - .5) * 3., 1.);
}`;

  const FUNDO = COMUM + `
in vec2 uv; out vec4 o; uniform vec4 uSulco, uBerco; uniform vec3 uFeito; // feito: raio do sulco, força do sulco, força do berço
void rebaixo(inout vec3 c, vec2 p, vec4 r, float raio, float f){
  if(f < .003 || r.z < 4.) return; vec2 q = p - (r.xy + r.zw * .5); float d = ret(q, r.zw * .5, raio);
  float dentro = 1. - smoothstep(-.8, .8, d);
  float ds = ret(q - vec2(5., 8.), r.zw * .5, raio); float sombra = smoothstep(-13., 6., ds) * .19 + smoothstep(-44., 0., ds) * .09;
  c = mix(c, c * (.945 - sombra), dentro * f);
  float dl = ret(q + vec2(1.6, 2.2), r.zw * .5, raio); float borda = (1. - smoothstep(0., 2.2, abs(d))) ; c += borda * smoothstep(-2., 2., dl - d) * .11 * f;
}
void main(){
  vec2 p = vec2(uv.x, 1. - uv.y) * uRes; float l = luz(p); vec3 c = cimento(p, l);
  rebaixo(c, p, uSulco, uFeito.x, uFeito.y); rebaixo(c, p, uBerco, 9., uFeito.z);
  vec2 v = (p / uRes - .5); c *= 1. - dot(v, v) * .34;
  c += (hash(p + fract(uT)) - .5) * .008; o = vec4(c, 1.);
}`;

  /* ---------- azulejo ---------- */
  const PECA_V = COMUM + `
in vec2 q; in vec4 a0, a1, a2, a3, a4, a5; // a0: x y u n | a1: T giro sinal altura | a2: cor alfa | a3: motivo(rgb) id | a4: rotulo letra tx ty | a5: brilho forçaMotivo larguraRotulo tinta
out vec2 lp, wp; flat out vec4 f0, f1, f2, f3, f4, f5; uniform float uSombra;
void main(){
  f0 = a0; f1 = a1; f2 = a2; f3 = a3; f4 = a4; f5 = a5;
  float n = a0.w, T = a1.x; vec2 meio = vec2(n * .5, T * .5) + .34 + uSombra * (.12 + a1.w * .35);
  lp = q * meio; float c = cos(a1.y), s = sin(a1.y); wp = vec2(c * lp.x - s * lp.y, s * lp.x + c * lp.y) * a0.z;
  vec2 pos = a0.xy + wp; gl_Position = vec4(pos / uRes * vec2(2., -2.) + vec2(-1., 1.), 0., 1.);
}`;
  const FORMA = `
in vec2 lp, wp; flat in vec4 f0, f1, f2, f3, f4, f5; out vec4 o; uniform vec4 uClipe;
float forma(vec2 p){
  float n = f0.w, T = f1.x; float cx = clamp(floor(p.x + n * .5), 0., n - 1.) - n * .5 + .5, qx = p.x - cx; const float g = .014;
  float b = ret(p, vec2(n * .5, T * .5) - g, .06);
  if(f1.z > 0.) return une(b, length(vec2(qx, p.y - (T * .5 + .115))) - .150, .075);
  float y = p.y + T * .5; float cat = une(y + g, length(vec2(qx, y - .115)) - .150, .075);
  return max(b, g * 1.6 - cat);
}
vec2 gira(vec2 v){ float c = cos(f1.y), s = sin(f1.y); return vec2(c * v.x + s * v.y, -s * v.x + c * v.y); }
vec2 desgira(vec2 v){ float c = cos(f1.y), s = sin(f1.y); return vec2(c * v.x - s * v.y, s * v.x + c * v.y); }
float clipe(){ float x = f0.x + wp.x; return smoothstep(uClipe.x, uClipe.x + uClipe.z, x) * (1. - smoothstep(uClipe.y - uClipe.z, uClipe.y, x)); }
`;
  const PECA_SOMBRA = COMUM + FORMA + `
void main(){
  float alt = f1.w; vec2 off = gira(vec2(.045 + alt * .20, .075 + alt * .34)); float d = forma(lp - off), m = .05 + alt * .22;
  float a = (1. - smoothstep(-m, m, d)) * (.36 - alt * .10); float dc = forma(lp - off * .35); a = max(a, (1. - smoothstep(-.03, .05, dc)) * .34 * (1. - alt));
  o = vec4(vec3(.05, .11, .15), a * f2.a * clipe());
}`;
  const PECA_F = COMUM + FORMA + `
uniform sampler2D uLetras;
/* Motivos geométricos: distância até a borda do desenho dentro de cada módulo. */
float motivo(vec2 v, float T, int k){
  vec2 m = vec2(.5, T * .5); float fora = f1.z > 0. ? -m.y : m.y;
  if(k == 0) return min(length(v - vec2(-m.x, fora)) - .47, length(v - vec2(m.x, -fora)) - .47);
  if(k == 1) return length(v - vec2(0., fora)) - .43;
  if(k == 2) return (v.x * (f1.z > 0. ? 1. : -1.) + v.y * (1. / T)) * .74;
  if(k == 3) return max(length(v - vec2(-m.x, fora)) - .92, length(v - vec2(m.x, -fora * .55)) - .92);
  if(k == 4) return abs(length(v - vec2(-m.x, fora)) - .50) - .13;
  if(k == 5) return min(length(v - vec2(-m.x, fora)) - .36, length(v - vec2(m.x, fora)) - .36);
  if(k == 6) return v.y * sign(fora) * -1. + .16 * sin(v.x * 6.2832) + .08;
  return max(length(v - vec2(0., fora * .35)) - .40, -(length(v - vec2(0., fora * .35)) - .19));
}
void main(){
  float u = f0.z, px = 1. / u; float d = forma(lp);
  vec2 sobe = gira(vec2(0., -1.)) * (.070 + f1.w * .02);
  float ds = d; if(d > -px) ds = min(forma(lp + sobe), min(forma(lp + sobe * .66), forma(lp + sobe * .33)));
  float a = 1. - smoothstep(-px * .6, px * .6, min(d, ds)); if(a < .004) discard;
  vec2 pos = f0.xy + wp; float l = luz(pos + f1.w * vec2(26., 40.));
  /* lateral de barro cru */
  vec3 barro = vec3(.70, .45, .32) * (.62 + .30 * l) * (.9 + .16 * hash(floor(pos * .7)));
  barro = mix(barro, f2.rgb * .45, .34); barro *= 1. - .35 * smoothstep(0., .07, d);
  /* esmalte */
  const float e = .008; vec2 gr = vec2(0.); if(d > -.066) gr = vec2(forma(lp + vec2(e, 0.)) - d, forma(lp + vec2(0., e)) - d) / e;
  float bis = clamp(-d / .062, 0., 1.), cai = (1. - bis) * (1. - bis);
  vec2 onda = vec2(ruido(lp * 3.1 + f0.xy * .013), ruido(lp * 3.1 + 7.7 + f0.yx * .013)) - .5;
  vec2 inc = desgira(gr) * cai * 1.15 + onda * .045 + f4.zw; vec3 N = normalize(vec3(inc, 1.));
  float T = f1.x, cx = clamp(floor(lp.x + f0.w * .5), 0., f0.w - 1.) - f0.w * .5 + .5; vec2 v = vec2(lp.x - cx, lp.y);
  float dm = motivo(v, T, int(f3.w + .5)); if(f3.w > 6.5 && f3.w < 6.6) dm = 1.;
  float m = 1. - smoothstep(-px * .7, px * .7, dm), risco = 1. - smoothstep(.006, .006 + px * 1.3, abs(dm));
  vec3 base = f2.rgb; base *= .955 + .10 * ruido(lp * 5. + f0.xy * .021);
  float forca = f5.y; vec3 pint = mix(base * 1.10 + .035, f3.rgb, forca);
  vec3 cor = mix(base, pint, m); cor *= 1. - risco * (.13 + .12 * forca);
  cor = mix(cor, cor * 1.16 + .05, smoothstep(.55, .0, bis) * .55); /* esmalte mais fino na quina */
  float dif = max(dot(N, normalize(vec3(-.42, -.62, .78))), 0.);
  vec3 c = cor * (vec3(.60, .635, .68) + dif * vec3(.47, .45, .41) * (.84 + .36 * l));
  float quina = dot(normalize(N.xy + 1e-4), vec2(-.561, -.828)); c += cai * (max(quina, 0.) * .30 - max(-quina, 0.) * .16) * (.8 + .4 * l);
  c *= 1. - .16 * (1. - smoothstep(.0, .030, -d));
  /* letra pintada por baixo do brilho */
  if(f4.x > .003){
    vec2 r = wp / (f5.z * u) * vec2(1., 2.) + .5;
    if(all(greaterThan(r, vec2(.002))) && all(lessThan(r, vec2(.998)))){
      float id = f4.y; vec2 cel = vec2(mod(id, 8.), floor(id / 8.)); float t = texture(uLetras, (cel + r) / vec2(8., 16.), -.6).r;
      vec3 tinta = f5.w > .5 ? vec3(.17, .09, .04) : vec3(1., .985, .955); c = mix(c, tinta * (.86 + .16 * l), t * f4.x);
    }
  }
  vec2 R = 2. * N.z * N.xy; float jan = janela(R + (pos - uRes * .5) / (uEsc * 5200.), .045) * (1. - smoothstep(.16, .06, f0.w * .5 - abs(lp.x)) * smoothstep(.16, .06, T * .5 - abs(lp.y)));
  float liso = smoothstep(.15, .9, .5 + .5 * sin(dot(pos, vec2(.0061, -.0043)) + dot(f4.zw, vec2(9., 7.)) + ruido(lp * 2.) * 1.2));
  c += jan * (.62 + .3 * l) * mix(.26, 1., min(1., cai * 3.)) + liso * .045 + pow(max(dot(N, normalize(vec3(-.42, -.62, 1.55))), 0.), 60.) * .10 * (1. + l);
  c += f5.x * vec3(1., .93, .8);
  float topo = 1. - smoothstep(-px * .6, px * .6, d); c = mix(barro, c, topo);
  o = vec4(c, a * f2.a * clipe());
}`;

  /* ---------- vidro: dois átomos fundidos por instância ---------- */
  const VIDRO_V = COMUM + `
in vec2 q; in vec4 a0, a1, a2, a3; // a: xyz raio | b: xyz raio | corA k | corB alfa
out vec2 pos; flat out vec4 f0, f1, f2, f3;
void main(){
  f0 = a0; f1 = a1; f2 = a2; f3 = a3; vec2 d = a1.xy - a0.xy; float D = length(d); vec2 e = D > .01 ? d / D : vec2(1., 0.);
  float r = max(a0.w, a1.w) + 2.; vec2 c = (a0.xy + a1.xy) * .5; pos = c + e * q.x * (D * .5 + r) + vec2(-e.y, e.x) * q.y * r;
  gl_Position = vec4(pos / uRes * vec2(2., -2.) + vec2(-1., 1.), 0., 1.);
}`;
  const VIDRO_F = COMUM + `
in vec2 pos; flat in vec4 f0, f1, f2, f3; out vec4 o;
void main(){
  float k = f2.w, z = max(f0.z + f0.w, f1.z + f1.w) + k * .25 + 1., d = 0., menor = 1e9, h = 0.; vec3 pa, pb;
  float fundo = min(f0.z - f0.w, f1.z - f1.w);
  for(int i = 0; i < 16; i++){
    pa = vec3(pos, z) - f0.xyz; pb = vec3(pos, z) - f1.xyz; float da = length(pa) - f0.w, db = length(pb) - f1.w;
    h = clamp(.5 + .5 * (db - da) / k, 0., 1.); d = mix(db, da, h) - k * h * (1. - h); menor = min(menor, d);
    if(d < .01 || z < fundo) break; float na = pa.z / max(length(pa), .001), nb = pb.z / max(length(pb), .001); z -= d / clamp(mix(nb, na, h), .34, 1.);
  }
  float a = 1. - smoothstep(-.2, 1.1, menor); if(a < .01) discard;
  vec3 N = normalize(mix(normalize(pb), normalize(pa), h)); float nz = clamp(N.z, 0., 1.); if(menor > .3) nz *= .35;
  vec3 tinta = mix(f3.rgb, f2.rgb, h); float R = mix(f1.w, f0.w, h);
  /* mesa vista através do vidro, de cabeça para baixo como numa lente */
  vec2 ref = pos - N.xy * R * 1.35 * (1. - nz * .35) + vec2(6., 9.); float l = luz(ref); vec3 mesa = cimento(ref, l);
  float esp = .30 + nz * .80; vec3 passa = pow(tinta, vec3(esp)); vec3 c = mesa * passa * 1.10;
  float foco = max(dot(normalize(vec3(.50, .66, .42)), N), 0.); c += tinta * (pow(foco, 5.) * .62 + pow(foco, 26.) * .55) * (.75 + .45 * l);
  float aro = pow(1. - nz, 2.6); c = mix(c, tinta * tinta * .42 + .02, aro * .62);
  vec3 ceu = vec3(.90, .96, 1.); c += ceu * pow(1. - nz, 5.) * .55;
  vec2 rf = 2. * N.z * N.xy, jn = (N.xy + vec2(.40, .45)) * mat2(.94, -.34, .34, .94); jn.y += jn.x * jn.x * .9; float jan = (1. - smoothstep(-.03, .03, ret(jn, vec2(.115, .165), .035))) * smoothstep(-.004, .016, abs(jn.y + .02) - .010); c += jan * (.60 + .22 * smoothstep(.16, -.16, jn.y));
  c += janela(-rf * 1.25 + vec2(-.05, -.04), .09) * .16 * tinta;
  c += pow(max(dot(N, normalize(vec3(-.36, -.52, .78))), 0.), 90.) * .5;
  o = vec4(c, a * f3.a); gl_FragDepth = clamp(.5 - z / 2400., 0., 1.);
}`;

  /* ---------- sombra colorida e luz que o vidro concentra ---------- */
  const SOMBRA_V = COMUM + `
in vec2 q; in vec4 a0, a1; out vec2 p; flat out vec4 f0, f1; // x y raio altura | cor alfa
void main(){ f0 = a0; f1 = a1; float m = a0.z * (1.55 + a0.w * .5); p = q * m / a0.z; vec2 c = a0.xy + vec2(.34, .50) * a0.z * (1. + a0.w * 2.1);
  gl_Position = vec4((c + q * m) / uRes * vec2(2., -2.) + vec2(-1., 1.), 0., 1.); }`;
  const SOMBRA_F = COMUM + `
in vec2 p; flat in vec4 f0, f1; out vec4 o; uniform float uSoma;
void main(){
  float r = length(p * vec2(1., 1.06)), m = .22 + f0.w * .34; float s = (1. - smoothstep(1. - m, 1. + m, r)) * f1.a;
  if(uSoma < .5){ vec3 c = mix(vec3(1.), mix(vec3(.60, .64, .68), sqrt(f1.rgb), .55) * .93, s * (1. - f0.w * .35)); o = vec4(c, 1.); return; }
  vec2 g = p - vec2(.20, .26); float f = exp(-dot(g, g) * (5.2 - f0.w * 2.4)); float crista = exp(-pow(length(p - vec2(-.05, -.08)) - .62, 2.) * 60.) * smoothstep(-.1, .8, dot(p, vec2(.6, .8)));
  o = vec4((f1.rgb * .72 + .10) * (f * .62 + crista * .32) * s, 0.);
}`;

  /* ---------- contas, anéis, poeira ---------- */
  const SPRITE_V = COMUM + `
in vec2 q; in vec4 a0, a1; in float a2; out vec2 p; flat out vec4 f0, f1; flat out float tipo; // x y z raio | cor alfa | tipo
void main(){ f0 = a0; f1 = a1; tipo = a2; p = q * 1.25; vec2 c = a0.xy + p * a0.w; gl_Position = vec4(c / uRes * vec2(2., -2.) + vec2(-1., 1.), 0., 1.); }`;
  const SPRITE_F = COMUM + `
in vec2 p; flat in vec4 f0, f1; flat in float tipo; out vec4 o;
void main(){
  float r = length(p), e = 1. / f0.w, z = f0.z; vec3 c = f1.rgb; float a = 0.;
  if(tipo < .5){ /* elétron */ a = 1. - smoothstep(1. - e, 1. + e * .4, r); float nz = sqrt(max(0., 1. - r * r)); vec3 N = vec3(p, nz);
    c = c * (.55 + .6 * max(dot(N, normalize(vec3(-.45, -.6, .7))), 0.)); c += pow(max(dot(N, normalize(vec3(-.4, -.55, .9))), 0.), 24.) * .9; c = mix(c, vec3(1., .99, .96), smoothstep(.74, .84, r)); z += nz * f0.w; }
  else if(tipo < 1.5) a = exp(-r * r * 3.6);
  else if(tipo < 2.5){ float w = min(.055 + e * .7, e * 1.5); a = 1. - smoothstep(w, w + e * 1.4, abs(r - .93)); }
  else if(tipo < 3.5) a = (1. - smoothstep(.2, 1., r)) * .8;
  else { vec2 s = abs(p); float g = max(0., 1. - (sqrt(s.x) + sqrt(s.y)) * .98); a = min(1., g * 3.) + exp(-r * r * 9.) * .5; }
  a *= f1.a; if(a < .004) discard; o = vec4(c, a); gl_FragDepth = clamp(.5 - z / 2400., 0., 1.);
}`;
  const LETRA_V = COMUM + `
in vec2 q; in vec4 a0, a1; in float a2; out vec2 p; flat out vec4 f0, f1; flat out float cel;
void main(){ f0 = a0; f1 = a1; cel = a2; p = q * .5 + .5; vec2 c = a0.xy + q * a0.w * vec2(1., .5); gl_Position = vec4(c / uRes * vec2(2., -2.) + vec2(-1., 1.), 0., 1.); }`;
  const LETRA_F = COMUM + `
in vec2 p; flat in vec4 f0, f1; flat in float cel; out vec4 o; uniform sampler2D uLetras;
void main(){ float t = texture(uLetras, (vec2(mod(cel, 8.), floor(cel / 8.)) + clamp(p, .002, .998)) / vec2(8., 16.), -.6).r * f1.a; if(t < .01) discard; o = vec4(f1.rgb, t); gl_FragDepth = clamp(.5 - f0.z / 2400., 0., 1.); }`;

  window.criarPintor = function (tela) {
    const gl = tela.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    if (!gl) return null;
    const NOMES = ['uRes', 'uT', 'uEsc', 'uSol', 'uDeriva', 'uTom', 'uCim', 'uSulco', 'uBerco', 'uFeito', 'uSombra', 'uClipe', 'uLetras', 'uSoma'];
    function programa(v, f, atrib) {
      const p = gl.createProgram();
      for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); }
      gl.bindAttribLocation(p, 0, 'q'); (atrib || []).forEach((n, i) => gl.bindAttribLocation(p, i + 1, n));
      gl.linkProgram(p); return { p, u: null };
    }
    function pronto(g) {
      if (g.u) return g;
      if (!gl.getProgramParameter(g.p, gl.LINK_STATUS)) throw new Error('shader: ' + gl.getProgramInfoLog(g.p) + gl.getAttachedShaders(g.p).map(s => gl.getShaderInfoLog(s)).join('\n'));
      g.u = {}; NOMES.forEach(n => { g.u[n] = gl.getUniformLocation(g.p, n); }); return g;
    }
    const seis = ['a0', 'a1', 'a2', 'a3', 'a4', 'a5'];
    const G = {
      assar: programa(TELA, ASSAR), fundo: programa(TELA, FUNDO), sombraPeca: programa(PECA_V, PECA_SOMBRA, seis), peca: programa(PECA_V, PECA_F, seis),
      vidro: programa(VIDRO_V, VIDRO_F, seis.slice(0, 4)), sombra: programa(SOMBRA_V, SOMBRA_F, seis.slice(0, 2)), sprite: programa(SPRITE_V, SPRITE_F, seis.slice(0, 3)), letra: programa(LETRA_V, LETRA_F, seis.slice(0, 3))
    };
    const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    /* Um buffer de instâncias por formato. */
    function formato(tam) {
      const vao = gl.createVertexArray(), buf = gl.createBuffer(), passo = tam.reduce((a, b) => a + b, 0); let dados = new Float32Array(passo * 64);
      gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf); let off = 0;
      tam.forEach((n, i) => { gl.enableVertexAttribArray(i + 1); gl.vertexAttribPointer(i + 1, n, gl.FLOAT, false, passo * 4, off * 4); gl.vertexAttribDivisor(i + 1, 1); off += n; });
      gl.bindVertexArray(null);
      return {
        encher(lista, escreve) { if (lista.length * passo > dados.length) dados = new Float32Array(lista.length * passo * 2); let k = 0; for (const x of lista) { escreve(x, dados, k); k += passo; } gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, dados.subarray(0, k), gl.DYNAMIC_DRAW); },
        desenhar(n) { gl.bindVertexArray(vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); }
      };
    }
    const F = { peca: formato([4, 4, 4, 4, 4, 4]), vidro: formato([4, 4, 4, 4]), sombra: formato([4, 4]), sprite: formato([4, 4, 1]), letra: formato([4, 4, 1]) };
    const vazio = gl.createVertexArray(); gl.bindVertexArray(vazio); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);

    /* cimento assado uma vez só */
    const cim = gl.createTexture(), fb = gl.createFramebuffer();
    function assar() {
      gl.bindTexture(gl.TEXTURE_2D, cim); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1024, 1024, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, cim, 0);
      gl.viewport(0, 0, 1024, 1024); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.useProgram(pronto(G.assar).p); gl.bindVertexArray(vazio); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, cim); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    }

    /* ---------- letras ---------- */
    const letras = gl.createTexture(), folha = document.createElement('canvas'), fx = folha.getContext('2d', { willReadFrequently: false }), celas = new Map(); let sujo = false;
    folha.width = 2048; folha.height = 2048; fx.fillStyle = '#000'; fx.fillRect(0, 0, 2048, 2048);
    const FONTE = '"Plus Jakarta Sans", system-ui, sans-serif';
    function escrever(f, carga) {
      const k = f + '|' + (carga || ''); if (celas.has(k)) return celas.get(k);
      const id = celas.size; celas.set(k, id); const x0 = id % 8 * 256, y0 = Math.floor(id / 8) * 128;
      const partes = (f.match(/\d+|[^\d]+/g) || []).map(t => [t, /\d/.test(t) ? 'sub' : 'n']); if (carga) partes.push([carga, 'sup']);
      const medir = t => partes.reduce((s, [x, tipo]) => { fx.font = (tipo === 'n' ? 700 : 700) + ' ' + (tipo === 'n' ? t : t * 0.58) + 'px ' + FONTE; return s + fx.measureText(x).width + (tipo === 'n' ? 0 : t * 0.03); }, 0);
      let t = 96; const L = medir(t); if (L > 236) t *= 236 / L;
      let x = x0 + 128 - medir(t) / 2; const y = y0 + 64 + t * 0.355; fx.fillStyle = '#fff'; fx.textBaseline = 'alphabetic';
      fx.save(); fx.beginPath(); fx.rect(x0, y0, 256, 128); fx.clip();
      for (const [s, tipo] of partes) { const c = tipo === 'n' ? t : t * 0.58; fx.font = '700 ' + c + 'px ' + FONTE; if (tipo !== 'n') x += t * 0.03; fx.fillText(s, x, y + (tipo === 'sub' ? t * 0.17 : tipo === 'sup' ? -t * 0.40 : 0)); x += fx.measureText(s).width; }
      fx.restore(); sujo = true; return id;
    }
    function enviarLetras() {
      gl.bindTexture(gl.TEXTURE_2D, letras); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, folha); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); sujo = false;
    }
    const apagarLetras = () => { celas.clear(); fx.fillStyle = '#000'; fx.fillRect(0, 0, 2048, 2048); sujo = true; };

    /* ---------- quadro ---------- */
    const cor = {}; for (const k in ESMALTE) cor[k] = hex(ESMALTE[k]); const vid = {}; for (const k in VIDRO) vid[k] = hex(VIDRO[k]); const letra = {}; for (const k in VIDRO) letra[k] = hex(LETRA[k] || '#fffdf8');
    let W = 1, H = 1, pw = 1, ph = 1, tom = [0.97, 0.985, 0.99];
    function usar(nome, e) {
      const g = pronto(G[nome]), u = g.u; gl.useProgram(g.p);
      gl.uniform2f(u.uRes, e.W, e.H); gl.uniform1f(u.uT, e.t); gl.uniform1f(u.uEsc, e.esc); gl.uniform1f(u.uSol, e.sol); gl.uniform2f(u.uDeriva, e.deriva[0], e.deriva[1]); gl.uniform3fv(u.uTom, e.tom);
      gl.uniform1i(u.uCim, 0); if (u.uLetras) gl.uniform1i(u.uLetras, 1); return u;
    }
    const alfaNormal = () => { gl.blendEquation(gl.FUNC_ADD); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); };
    /* Peça: {x,y,u,n,T,giro,sinal,alto,cor,motivo,alfa,rotulo,letra,tx,ty,brilho,forca,largura,escura} */
    function pecaParaBuffer(p, d, k) {
      d[k] = p.x; d[k + 1] = p.y; d[k + 2] = p.u; d[k + 3] = p.n; d[k + 4] = p.T; d[k + 5] = p.giro || 0; d[k + 6] = p.sinal; d[k + 7] = p.alto || 0;
      const c = cor[p.cor]; d[k + 8] = c[0]; d[k + 9] = c[1]; d[k + 10] = c[2]; d[k + 11] = p.alfa == null ? 1 : p.alfa;
      const s = p.sinal > 0; d[k + 12] = s ? 0.985 : 0.955; d[k + 13] = s ? 0.945 : 0.965; d[k + 14] = s ? 0.875 : 0.955; d[k + 15] = p.motivo;
      d[k + 16] = p.letra == null ? 1 : p.letra; d[k + 17] = p.rotulo || 0; d[k + 18] = p.tx || 0; d[k + 19] = p.ty || 0;
      d[k + 20] = p.brilho || 0; d[k + 21] = p.forca || 0; d[k + 22] = p.largura || 1; d[k + 23] = p.cor === 'ocre' ? 1 : 0;
    }
    function ceramica(e, lista, clipe, semSombra) {
      if (!lista.length) return; F.peca.encher(lista, pecaParaBuffer); alfaNormal(); gl.disable(gl.DEPTH_TEST);
      const c = clipe || [-1e5, 1e5, 1];
      for (const [nome, s] of [['sombraPeca', 1], ['peca', 0]]) { if (s && semSombra) continue; const u = usar(nome, e); gl.uniform1f(u.uSombra, s); gl.uniform4f(u.uClipe, c[0], c[1], c[2], 0); F.peca.desenhar(lista.length); }
    }
    /* Átomos: {x,y,z,r,s,alfa,altura}; pares: [i, j, k]. Átomo sem par entra sozinho. */
    function vidro(e, atomos, pares) {
      if (!atomos.length) return;
      F.sombra.encher(atomos, (a, d, k) => { const c = vid[a.s]; d[k] = a.x; d[k + 1] = a.y; d[k + 2] = a.r; d[k + 3] = a.altura || 0; d[k + 4] = c[0]; d[k + 5] = c[1]; d[k + 6] = c[2]; d[k + 7] = a.alfa == null ? 1 : a.alfa; });
      let u = usar('sombra', e); gl.disable(gl.DEPTH_TEST); gl.blendEquation(gl.FUNC_ADD); gl.blendFunc(gl.DST_COLOR, gl.ZERO); gl.uniform1f(u.uSoma, 0); F.sombra.desenhar(atomos.length);
      gl.blendFunc(gl.ONE, gl.ONE); gl.uniform1f(u.uSoma, 1); F.sombra.desenhar(atomos.length);
      const usado = new Set(), l = []; for (const [i, j, k] of pares) { l.push([atomos[i], atomos[j], k]); usado.add(i); usado.add(j); } atomos.forEach((a, i) => { if (!usado.has(i)) l.push([a, a, 1]); });
      l.sort((p, q) => (p[0].z + p[1].z) - (q[0].z + q[1].z));
      F.vidro.encher(l, ([a, b, kk], d, k) => { const ca = vid[a.s], cb = vid[b.s]; d[k] = a.x; d[k + 1] = a.y; d[k + 2] = a.z; d[k + 3] = a.r; d[k + 4] = b.x; d[k + 5] = b.y; d[k + 6] = b.z; d[k + 7] = b.r; d[k + 8] = ca[0]; d[k + 9] = ca[1]; d[k + 10] = ca[2]; d[k + 11] = kk; d[k + 12] = cb[0]; d[k + 13] = cb[1]; d[k + 14] = cb[2]; d[k + 15] = a.alfa == null ? 1 : a.alfa; });
      usar('vidro', e); alfaNormal(); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); F.vidro.desenhar(l.length);
    }
    function sprites(e, lista, fundo) {
      if (!lista.length) return; F.sprite.encher(lista, (s, d, k) => { d[k] = s.x; d[k + 1] = s.y; d[k + 2] = s.z || 0; d[k + 3] = s.r; d[k + 4] = s.cor[0]; d[k + 5] = s.cor[1]; d[k + 6] = s.cor[2]; d[k + 7] = s.a == null ? 1 : s.a; d[k + 8] = s.tipo || 0; });
      usar('sprite', e); alfaNormal(); if (fundo) gl.enable(gl.DEPTH_TEST); else gl.disable(gl.DEPTH_TEST); F.sprite.desenhar(lista.length);
    }
    function textos(e, lista) {
      if (!lista.length) return; F.letra.encher(lista, (s, d, k) => { d[k] = s.x; d[k + 1] = s.y; d[k + 2] = s.z || 0; d[k + 3] = s.w; d[k + 4] = s.cor[0]; d[k + 5] = s.cor[1]; d[k + 6] = s.cor[2]; d[k + 7] = s.a == null ? 1 : s.a; d[k + 8] = s.cel; });
      usar('letra', e); alfaNormal(); gl.disable(gl.DEPTH_TEST); F.letra.desenhar(lista.length);
    }
    function pintar(q, w, h, larg, alt) {
      const e = { W: w, H: h, t: q.t || 0, esc: q.esc || Math.max(0.62, Math.max(w, h) / 1280), sol: q.sol == null ? 1 : q.sol, deriva: q.deriva || [0, 0], tom: q.tom || tom };
      if (sujo) enviarLetras(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, letras); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, cim);
      gl.viewport(0, 0, larg, alt); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
      const u = usar('fundo', e), s = q.sulco || [0, 0, 0, 0], b = q.berco || [0, 0, 0, 0]; gl.uniform4fv(u.uSulco, s); gl.uniform4fv(u.uBerco, b); gl.uniform3f(u.uFeito, q.raioSulco || 16, q.forcaSulco == null ? 1 : q.forcaSulco, q.forcaBerco || 0);
      gl.bindVertexArray(vazio); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.enable(gl.BLEND); gl.depthMask(true); gl.clearDepth(1); gl.clear(gl.DEPTH_BUFFER_BIT);
      for (const c of q.camadas || []) {
        if (c.limpa) gl.clear(gl.DEPTH_BUFFER_BIT);
        if (c.pecas) ceramica(e, c.pecas, c.clipe, c.semSombra); if (c.atomos) vidro(e, c.atomos, c.pares || []); if (c.sprites) sprites(e, c.sprites, c.fundo); if (c.letras) textos(e, c.letras);
      }
      gl.bindVertexArray(null);
    }

    /* ---------- miniaturas ---------- */
    let mini = null;
    function miniatura(q, w, h, dens) {
      const L = Math.round(w * dens), A = Math.round(h * dens);
      if (!mini || mini.L !== L || mini.A !== A) {
        if (mini) { gl.deleteTexture(mini.t); gl.deleteRenderbuffer(mini.d); gl.deleteFramebuffer(mini.f); }
        const t = gl.createTexture(), d = gl.createRenderbuffer(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, L, A, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.bindRenderbuffer(gl.RENDERBUFFER, d); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, L, A); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d);
        mini = { t, d, f, L, A };
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, mini.f); pintar(q, w, h, L, A);
      const px = new Uint8ClampedArray(L * A * 4); gl.readPixels(0, 0, L, A, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      const c = document.createElement('canvas'); c.width = L; c.height = A; const im = new ImageData(L, A); for (let y = 0; y < A; y++) im.data.set(px.subarray((A - 1 - y) * L * 4, (A - y) * L * 4), y * L * 4); for (let i = 3; i < im.data.length; i += 4) im.data[i] = 255;
      c.getContext('2d').putImageData(im, 0, 0); return c;
    }

    assar();
    return {
      gl, cor, vid, letra, escrever, apagarLetras, miniatura,
      tamanho(w, h, dens) { W = w; H = h; pw = Math.max(2, Math.round(w * dens)); ph = Math.max(2, Math.round(h * dens)); if (tela.width !== pw || tela.height !== ph) { tela.width = pw; tela.height = ph; } },
      quadro(q) { gl.bindFramebuffer(gl.FRAMEBUFFER, null); pintar(q, W, H, pw, ph); },
      preparar() { for (const k in G) pronto(G[k]); },
      refazer() { assar(); enviarLetras(); }
    };
  };
})();
