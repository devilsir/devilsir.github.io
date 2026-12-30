/* Shaders da cena. Cada esfera é um quadrado: o raio de luz e o corte são resolvidos por conta em cada ponto, sem malha e sem serrilhado. */
(function () {
  'use strict';
  const V = '#version 300 es\nprecision highp float;\n';
  const F = '#version 300 es\nprecision highp float;\nout vec4 cor;\n';

  const RUIDO = `
uniform sampler2D uRuido;
float ruido3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec2 uv = i.xy + vec2(37., 17.) * i.z + f.xy; vec2 r = textureLod(uRuido, (uv + .5) / 256., 0.).yx; return mix(r.x, r.y, f.z); }
float grao(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
`;

  /* Estúdio: um painel de luz grande à esquerda e uma tira de contraluz à direita. */
  const LUZ = `
uniform vec3 uOlho; uniform mat3 uLuz; uniform vec3 uContra;
float janela(vec3 r, vec2 tam, float borda){
  float z = dot(r, uLuz[2]); if (z <= .05) return 0.;
  vec2 p = abs(vec2(dot(r, uLuz[0]), dot(r, uLuz[1])) / z), s = 1. - smoothstep(tam - borda, tam + borda, p);
  return s.x * s.y;
}
float tira(vec3 r, float larg, float borda){
  float z = dot(r, uContra); if (z <= .05) return 0.; vec3 x = normalize(cross(vec3(0., 1., 0.), uContra)), y = cross(uContra, x);
  vec2 p = abs(vec2(dot(r, x), dot(r, y)) / z); return (1. - smoothstep(larg - borda, larg + borda, p.x)) * (1. - smoothstep(.7, 1.3, p.y));
}
vec3 ambiente(vec3 n){ return mix(vec3(.225, .245, .205), vec3(.66, .70, .67), smoothstep(-1., 1., n.y)); }
vec3 filme(vec3 c){ c = max(c, 0.); c = 1. - exp(-c * 1.22); return pow(c, vec3(1. / 2.2)); }
vec3 gira(vec4 q, vec3 v){ return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
`;

  /* As três joias. n: normal; o: ponto da esfera na posição da própria pedra; nv: quanto a superfície encara o olho. */
  const PEDRAS = `
vec3 perola(vec3 n, vec3 v, vec3 o, float nv){
  vec3 r = reflect(-v, n); float nuvem = ruido3(o * 2.1 + 4.), fina = ruido3(o * 6.5);
  float dif = max(0., (dot(n, uLuz[2]) + .42) / 1.42), fr = .05 + .95 * pow(1. - nv, 5.);
  vec3 oriente = .5 + .5 * cos(6.2831853 * ((nv * .95 + nuvem * .42 + fina * .08) * vec3(1., 1.10, 1.24) + vec3(.06, .40, .66)));
  vec3 a = vec3(.800, .728, .632) * (.92 + .13 * nuvem);
  a = mix(a, a * (.62 + .78 * oriente), .30 + .34 * pow(1. - nv, 1.5));
  vec3 c = a * (ambiente(n) * .60 + dif * dif * vec3(1.46, 1.38, 1.24));
  c += a * vec3(1., .86, .80) * pow(1. - nv, 2.6) * .42;                               // a luz que atravessa o nácar
  c += vec3(1., .985, .96) * (janela(r, vec2(.50, .70), .34) * .34 + janela(r, vec2(.26, .40), .07) * .46);
  c += vec3(.94, .97, 1.) * tira(r, .13, .10) * (.10 + .55 * fr) + ambiente(r) * fr * .40;
  return c;
}
vec3 coral(vec3 n, vec3 v, vec3 o, float nv){
  vec3 r = reflect(-v, n); float torce = ruido3(o * 2.6 + 9.), veio = sin((o.y * 1.1 + o.x * .35) * 24. + torce * 7.) * .5 + .5, pinta = smoothstep(.80, .95, ruido3(o * 17.));
  float dif = max(0., (dot(n, uLuz[2]) + .30) / 1.30), fr = .045 + .955 * pow(1. - nv, 5.);
  vec3 a = mix(vec3(.500, .026, .014), vec3(.805, .122, .055), .20 + .34 * veio * torce + .46 * torce); a = mix(a, vec3(.95, .46, .33), pinta * .20);
  vec3 c = a * (ambiente(n) * .62 + dif * dif * vec3(1.62, 1.50, 1.34));
  c += vec3(.95, .20, .07) * (pow(1. - nv, 2.2) * .26 + pow(max(0., dot(n, uContra)), 2.) * .34);
  c += vec3(1., .98, .95) * (janela(r, vec2(.26, .40), .035) * .80 + janela(r, vec2(.50, .70), .34) * .10) + vec3(1., .95, .90) * tira(r, .10, .05) * (.12 + .8 * fr) + ambiente(r) * fr * .46;
  return c;
}
vec3 lapis(vec3 n, vec3 v, vec3 o, float nv){
  vec3 r = reflect(-v, n); float g = ruido3(o * 1.9 + 2.), m = ruido3(o * 4.3 + g * 3.), f = ruido3(o * 11. + m * 2.);
  float dif = max(0., (dot(n, uLuz[2]) + .22) / 1.22), fr = .05 + .95 * pow(1. - nv, 5.);
  vec3 a = mix(vec3(.007, .020, .165), vec3(.034, .105, .455), clamp(m * .80 + f * .35 - .10, 0., 1.));
  float veia = smoothstep(.055, .0, abs(m - .50 + (f - .5) * .12)) * smoothstep(.46, .70, g); a = mix(a, vec3(.50, .60, .74), veia * .62);
  vec3 q = o * 15. + 40., i = floor(q); vec4 h = textureLod(uRuido, (i.xy + vec2(37., 17.) * i.z + .5) / 256., 0.); float d = length(fract(q) - .25 - .5 * h.zxw);
  float ouro = step(.86, h.w) * smoothstep(.27, .15, d) * smoothstep(.35, .6, g + f * .25);
  vec3 c = a * (ambiente(n) * .85 + dif * vec3(1.75, 1.72, 1.62)); c = mix(c, vec3(1., .70, .26) * (.32 + dif * .9 + pow(max(0., dot(r, normalize(uLuz[2] + h.xyz - .5))), 8.) * 1.6), ouro);
  c += vec3(.96, .98, 1.) * (janela(r, vec2(.26, .40), .035) * .82 + janela(r, vec2(.50, .70), .34) * .09) + vec3(.80, .90, 1.) * tira(r, .10, .05) * (.14 + .8 * fr) + ambiente(r) * fr * .50;
  return c;
}
vec3 pedra(float t, vec3 n, vec3 v, vec3 o, float nv){ return t < .5 ? perola(n, v, o, nv) : t < 1.5 ? coral(n, v, o, nv) : lapis(n, v, o, nv); }
/* t: pedra de antes, pedra de agora, quanto já virou. A cor sobe como tinta, com a borda acesa. */
vec3 pele(vec3 t, vec3 n, vec3 v, vec3 o, float nv){
  if (t.z >= 1. || t.x == t.y) return pedra(t.y, n, v, o, nv);
  if (t.z <= 0.) return pedra(t.x, n, v, o, nv);
  float f = n.y * .5 + .5 + (ruido3(o * 4.) - .5) * .34, k = t.z * 1.5 - .25 - f, w = smoothstep(-.05, .05, k);
  return mix(pedra(t.x, n, v, o, nv), pedra(t.y, n, v, o, nv), w) + vec3(1., .93, .80) * exp(-k * k * 260.) * .30;
}`;

  /* O quadrado que cobre a esfera na tela. */
  const COBRE = `
uniform mat4 uVP; uniform float uPx;
vec4 cobre(vec3 c, float r, vec2 a, out vec3 p){
  vec3 d = c - uOlho; float D = length(d); d /= D; vec3 x = normalize(cross(d, abs(d.y) > .995 ? vec3(0., 0., -1.) : vec3(0., 1., 0.))), y = cross(x, d);
  float k = r * D / sqrt(max(D * D - r * r, 1e-3)) + uPx * D * 1.5; p = c + (x * a.x + y * a.y) * k; return uVP * vec4(p, 1.);
}`;
  const FUNDURA = `
uniform vec4 uPz, uPw;
void fundura(vec3 p){ gl_FragDepth = clamp(dot(uPz, vec4(p, 1.)) / dot(uPw, vec4(p, 1.)) * .5 + .5, 0., 1.); }`;

  const S = {
    /* ---------- bandeja de camurça e fundo infinito ---------- */
    fundo: {
      vs: V + `out vec2 vP; void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); vP = p * 2. - 1.; gl_Position = vec4(vP, .9999, 1.); }`,
      fs: F + RUIDO + `in vec2 vP; uniform vec3 uOlho, uDir, uSobe, uTras; uniform vec4 uLente; uniform vec3 uPalco; uniform float uEsc, uClaro;
void main(){
  vec3 rd = normalize(uDir * (vP.x - uLente.z) * uLente.x + uSobe * (vP.y - uLente.w) * uLente.y - uTras);
  vec2 p = vP * vec2(uLente.x / uLente.y, 1.);
  float topo = smoothstep(-1., 1., vP.y);
  float brilho = exp(-dot(p - vec2(-.42, .30), p - vec2(-.42, .30)) * .55); vec3 parede = mix(vec3(.440, .515, .468), vec3(.612, .680, .618), .12 + .88 * brilho) * (.95 + .08 * topo);
  vec3 c = parede;
  if (rd.y < -.0005) {
    float t = -uOlho.y / rd.y; vec2 q = uOlho.xz + rd.xz * t, k = (q - uPalco.xz) / uEsc; float d = length(k * vec2(.72, 1.)), fino = smoothstep(9., 2., d);
    float pelo = texture(uRuido, q * .37).b, fio = texture(uRuido, q * vec2(1.3, 1.9)).r, nuv = texture(uRuido, q * .012 + .3).g;
    vec3 a = parede * (1. + ((pelo - .5) * .055 + (fio - .5) * .065) * fino + (nuv - .5) * .035);
    vec2 j = mat2(.80, .60, -.60, .80) * (k - vec2(.10, .10)); float luz = exp(-dot(k * vec2(.40, .50), k * vec2(.40, .50)));
    float feixe = smoothstep(1.75, .85, abs(j.x)) * smoothstep(2.6, .9, abs(j.y)); a *= .84 + .15 * luz + .15 * feixe * luz * uClaro; a = mix(a, a * vec3(1.03, 1.005, .965), feixe * uClaro * .7);
    c = mix(a, parede, smoothstep(1.2, 5.5, d));
  }
  cor = vec4(pow(c, vec3(1. / 1.35)) + (grao(gl_FragCoord.xy) - .5) / 170., 1.);
}`
    },

    /* ---------- cavidade da bandeja e sombra; multiplica o que está embaixo ---------- */
    pouso: {
      vs: V + `layout(location=0) in vec2 aP; layout(location=1) in vec4 iA; layout(location=2) in vec4 iT; layout(location=3) in vec4 iB; uniform mat4 uVP; out vec2 vQ; flat out vec4 fA, fT, fB;
void main(){ float l = max(iA.w * 3.4, iB.x * 1.3); vQ = aP * l; fA = iA; fT = iT; fB = iB; gl_Position = uVP * vec4(iA.x + vQ.x, 0., iA.y + vQ.y, 1.); }`,
      fs: F + `in vec2 vQ; flat in vec4 fA, fT, fB; uniform mat3 uLuz;
vec3 tom(float t){ return t < .5 ? vec3(1., .93, .82) : t < 1.5 ? vec3(1., .42, .26) : vec3(.36, .52, 1.); }
void main(){
  vec3 m = vec3(1.), L = uLuz[2]; float e = length(vQ), h = fA.z, R = fA.w, b = fB.x;
  if (b > 0.) {                                        // cavidade rasa, igual para todos
    float k = e / b, fundo = 1. - smoothstep(.90, 1.02, k); vec2 n = vQ / max(e, 1e-4);
    float inclina = smoothstep(.45, .95, k) * fundo, brilho = dot(n, normalize(L.xz)); m *= 1. + fB.y * (inclina * brilho * -.20 - fundo * .055 + exp(-pow((k - .985) / .03, 2.)) * brilho * .16);
  }
  if (R > .004) {
    vec3 c = vec3(-vQ.x, h, -vQ.y); float ao = dot(c, L), lado = length(c - L * ao), pen = R * .16 + max(ao, 0.) * .15;
    float som = (1. - smoothstep(R - pen, R + pen * .9, lado)) * smoothstep(0., R * .4, ao), perto = min(1., R * R * h / pow(e * e + h * h, 1.5));
    vec3 t = mix(tom(fT.x), tom(fT.y), fT.z), s = mix(vec3(.50, .53, .47), t * .62, .22);
    s += t * exp(-lado * lado / (R * R) * 3.2) * .20;    // luz que passa pela pedra
    m *= mix(vec3(1.), s, som * (b > 0. ? .40 : .86) * fT.w) * mix(vec3(1.), mix(vec3(.26, .29, .25), t * .42, .16), pow(perto, 1.25) * (b > 0. ? .74 : .92) * fT.w);
  }
  cor = vec4(mix(vec3(1.), m, 1. - smoothstep(.70, .98, max(abs(vQ.x), abs(vQ.y)) / max(R * 3.4, b * 1.3))), 1.);
}`
    },

    /* ---------- joia inteira ou cortada ---------- */
    joia: {
      vs: V + `uniform vec3 uOlho; uniform vec4 uE; layout(location=0) in vec2 aP; out vec3 vP;` + COBRE + `void main(){ gl_Position = cobre(uE.xyz, uE.w, aP, vP); }`,
      fs: F + RUIDO + LUZ + PEDRAS + FUNDURA + `in vec3 vP; uniform vec4 uE, uT, uG, uN; uniform vec3 uU, uV; uniform float uPx, uB[7], uP[7], uDentro, uNf; uniform int uNb; uniform vec4 uRegua, uEncaixe; uniform sampler2D uNumeros;
// uB: raio de cada camada, de dentro para fora (a última é a própria joia). uP: altura do corte de cada uma. As de dentro saltam, em degraus.
vec3 claro(float t){ return t < .5 ? vec3(.960, .905, .815) : t < 1.5 ? vec3(.970, .800, .690) : vec3(.790, .860, .940); }
vec3 forte(float t){ return t < .5 ? vec3(.850, .655, .430) : t < 1.5 ? vec3(.760, .180, .085) : vec3(.090, .210, .620); }
vec3 massa(int i){ float faixa = clamp((float(i) + .6 * max(0., 1. - uNf)) / max(1., uNf), 0., 1.); return mix(mix(claro(uT.x), claro(uT.y), uT.z), mix(forte(uT.x), forte(uT.y), uT.z), .02 + faixa * .72); }
void main(){
  vec3 rd = normalize(vP - uOlho), oc = uOlho - uE.xyz, N = uN.xyz, v = -rd, L = uLuz[2], tot = vec3(0.); float R = uE.w, b = dot(oc, rd), px = uPx * -b, A = 0., longe = 0.; vec3 q = oc - b * rd; float s = length(q); bool tem = false;
  if (s > R + px) discard; float dn = dot(rd, N);
  for (int i = 0; i < uNb; i++) {
    float r = uB[i], P = uP[i]; bool fora = i == uNb - 1; float cob = clamp((r - s) / px + .5, 0., 1.); if (cob <= 0.) continue;
    float t = -b - sqrt(max(r * r - s * s, 0.)); vec3 p = oc + rd * t, c; float alt = dot(p, N);
    if (P < r && alt > P) {
      if (dn > -.002) continue; t = (P - dot(oc, N)) / dn; p = oc + rd * t; vec3 w = p - N * P; float e = length(w), Rc = sqrt(max(r * r - P * P, 1e-6)), pf = px / max(-dn, .3), bor = clamp((Rc - e) / pf + .5, 0., 1.); if (bor <= 0.) continue;
      vec3 rad = w / max(e, 1e-4); cob = mix(bor, 1., smoothstep(-.03, .06, dot(rad * Rc + N * P, v) / r)); vec2 f = vec2(dot(w, uU), dot(w, uV));
      float an = ruido3(vec3(f * 3.4 / R, float(i)) + 7.), linhas = sin(e / R * 74. + an * 9.) * .5 + .5, bis = max(R * .013, pf * 1.3), z = clamp((e - Rc + bis) / bis, 0., 1.);
      vec3 a = massa(i) * (.965 + .040 * linhas + (an - .5) * .10), nn = normalize(N + rad * z * z * .9 + (uU * (an - .5) + uV * (linhas - .5) * .3) * .06), rr = reflect(rd, nn); float nv = max(0., dot(nn, v)), dif = max(0., (dot(nn, L) + .30) / 1.30), som = 1.; float nac = mix(uT.x < .5 ? 1. : 0., uT.y < .5 ? 1. : 0., uT.z); a = mix(a, a * (.70 + .62 * (.5 + .5 * cos(6.2831853 * ((nv * 1.3 + an * .5 + e / R * .8) * vec3(1., 1.10, 1.24) + vec3(.06, .40, .66))))), nac * .13);
      if (i > 0) { float rb2 = uB[i - 1] * uB[i - 1] - P * P; if (rb2 > 0.) { float rb = sqrt(rb2), h = max(0., min(uP[i - 1], uB[i - 1]) - P), forca = clamp(h / (R * .05), 0., 1.); vec2 so = f + vec2(dot(L, uU), dot(L, uV)) / max(dot(L, N), .30) * h * .85; som = (1. - .50 * forca * exp(-max(e - rb, 0.) / (h * .8 + .002))) * (1. - .42 * forca * smoothstep(rb * 1.10 + R * .02, rb * .90, length(so))); } }
      if (uDentro > 0.) { vec2 so = f + vec2(dot(L, uU), dot(L, uV)) / max(dot(L, N), .30) * uDentro * .55; som *= (1. - .60 * exp(-max(e - uDentro, 0.) / (R * .05))) * (1. - .40 * smoothstep(uDentro * 1.12, uDentro * .80, length(so))); }
      c = a * (ambiente(nn) * .66 * (.5 + .5 * som) + dif * som * vec3(1.20, 1.14, 1.03)) + vec3(1., .985, .955) * janela(rr, vec2(.55, .75), .45) * .13 * som + ambiente(rr) * (.02 + .32 * pow(1. - nv, 5.));
      if (fora) {                                      // casca: a pedra de fora, chanfrada
        float casca = clamp(R * .042, pf * 2.2, R * .12), k = (e - (Rc - casca)) / casca, kc = smoothstep(-pf / casca, pf / casca, k);
        if (kc > 0.) { vec3 nc = normalize(N * (1. - .72 * clamp(k, 0., 1.)) + rad * (.28 + .60 * clamp(k, 0., 1.))); c = mix(c, pele(uT.xyz, nc, v, gira(uG, normalize(p)), max(0., dot(nc, v))), kc); }
      }
      if (uRegua.z > .004) {                           // régua gravada: um risco a cada 10 pm
        vec2 d = uRegua.xy, l = vec2(d.y, -d.x); float ao = dot(f, d), la = dot(f, l), k = floor(ao * 10. + .5), tinta = 0., esc = uRegua.w, comp = mod(k, 10.) < .5 ? .105 : mod(k, 5.) < .5 ? .072 : .040;
        if (ao > 0. && ao < Rc) {
          tinta = clamp(1.1 - abs(la) / pf, 0., 1.); if (k > .5 && la > 0. && la < comp * esc) tinta = max(tinta, clamp(1.1 - abs(ao - k * .1) / pf, 0., 1.) * (mod(k, 5.) < .5 ? 1. : smoothstep(2.2, 4., .1 / pf)));
          for (int n = 1; n < 3; n++) { vec2 u = vec2(la - .135 * esc, ao - float(n) - .100 * esc) / (.150 * esc); if (d.y > .5 && Rc > float(n) + .20 * esc && u.x > 0. && u.x < 2.2 && abs(u.y) < .5) tinta = max(tinta, texture(uNumeros, vec2(u.x / 2.2, (.5 - u.y) * .5 + .5 * float(n - 1))).a); }
        }
        c = mix(c, vec3(.022, .040, .034), tinta * .90 * uRegua.z);
      }
    } else {
      vec3 n = p / max(length(p), 1e-5); float nv = max(0., dot(n, v));
      if (fora) { if (uEncaixe.w > .5) { cob *= clamp(dot(p, uEncaixe.xyz) / px + .5, 0., 1.); if (cob <= 0.) continue; t -= px * 4.; } c = pele(uT.xyz, n, v, gira(uG, n), nv) * (1. - .34 * pow(max(0., -n.y), 2.)); }
      else {
        float base = uP[i + 1]; cob *= clamp((alt - base) / px + .5, 0., 1.); if (cob <= 0.) continue;
        float dif = max(0., (dot(n, L) + .28) / 1.28), k = clamp((alt - base) / (R * .07), 0., 1.); vec3 rr = reflect(rd, n);
        c = massa(i) * .97 * (ambiente(n) * .52 + dif * vec3(1.24, 1.18, 1.06)) * mix(.52, 1., k) + vec3(1., .985, .955) * (janela(rr, vec2(.30, .45), .10) * .26 + tira(rr, .10, .06) * .08);
      }
    }
    float k = cob * (1. - A); tot += filme(c) * k; A += k; if (!tem && cob > .5) { longe = t; tem = true; } if (A > .995) break;
  }
  if (A <= .003) discard; cor = vec4(tot, A) * uT.w; fundura(uOlho + rd * (tem ? longe : -b));
}`
    },

    /* ---------- as 118 da tabela, de uma vez ---------- */
    fileira: {
      vs: V + `uniform vec3 uOlho; layout(location=0) in vec2 aP; layout(location=1) in vec4 iE; layout(location=2) in vec4 iT; layout(location=3) in vec4 iG; out vec3 vP; flat out vec4 fE, fT, fG;` + COBRE + `void main(){ fE = iE; fT = iT; fG = iG; gl_Position = cobre(iE.xyz, iE.w, aP, vP); }`,
      fs: F + RUIDO + LUZ + PEDRAS + `in vec3 vP; flat in vec4 fE, fT, fG; uniform float uPx;
void main(){
  vec3 rd = normalize(vP - uOlho), oc = uOlho - fE.xyz; float R = fE.w, b = dot(oc, rd); vec3 q = oc - b * rd; float s = length(q), cob = clamp((R - s) / (uPx * -b) + .5, 0., 1.); if (cob <= 0.) discard;
  vec3 n = (oc + rd * (-b - sqrt(max(R * R - s * s, 0.)))) / R; n = normalize(n); float nv = max(0., dot(n, -rd));
  vec3 c = pele(fT.xyz, n, -rd, gira(fG, n), nv); c *= 1. - .30 * pow(max(0., -n.y), 2.); c += vec3(1., .96, .88) * max(0., fT.w - 1.) * (.10 + .5 * pow(1. - nv, 2.));
  cor = vec4(filme(c), 1.) * cob * min(1., fT.w);
}`
    },

    /* ---------- elétrons e núcleo ---------- */
    conta: {
      vs: V + `uniform vec3 uOlho; layout(location=0) in vec2 aP; layout(location=1) in vec4 iE; layout(location=2) in vec4 iC; out vec3 vP; flat out vec4 fE, fC;` + COBRE + `void main(){ fE = iE; fC = iC; gl_Position = cobre(iE.xyz, iE.w * 3.2, aP, vP); }`,
      fs: F + LUZ + FUNDURA + `in vec3 vP; flat in vec4 fE, fC; uniform float uPx, uSombra;
void main(){
  vec3 rd = normalize(vP - uOlho), oc = uOlho - fE.xyz; float R = fE.w, b = dot(oc, rd), px = uPx * -b; vec3 q = oc - b * rd; float s = length(q), cob = clamp((R - s) / px + .5, 0., 1.);
  vec3 so = q - (uLuz[0] * .55 - uLuz[1] * .65) * R * .75; float som = fC.a * .42 * exp(-dot(so, so) / (R * R) * .95);
  if (uSombra > .5) { if (som < .008) discard; cor = vec4(0., 0., 0., som); fundura(fE.xyz - rd * R * .15); return; }
  if (cob <= 0.) discard;
  vec3 n = normalize(oc + rd * (-b - sqrt(max(R * R - s * s, 0.)))), v = -rd, r = reflect(rd, n); float nv = max(0., dot(n, v));
  vec3 c = fC.rgb * (ambiente(n) * .75 + max(0., (dot(n, uLuz[2]) + .3) / 1.3) * 1.35) + fC.rgb * vec3(1.2, 1.5, 1.6) * pow(max(0., dot(n, -uLuz[2]) * .5 + .5), 3.) * .7;
  c += vec3(1.) * (janela(r, vec2(.42, .55), .12) * .85 + tira(r, .2, .1) * .16) + ambiente(r) * (.03 + .5 * pow(1. - nv, 4.));
  cor = vec4(filme(c) * cob, cob); fundura(fE.xyz - rd * R);
}`
    },

    /* ---------- vizinho do cristal: bolha de vidro ---------- */
    bolha: {
      vs: V + `uniform vec3 uOlho; layout(location=0) in vec2 aP; layout(location=1) in vec4 iE; layout(location=2) in vec4 iC; out vec3 vP; flat out vec4 fE, fC;` + COBRE + `void main(){ fE = iE; fC = iC; gl_Position = cobre(iE.xyz, iE.w, aP, vP); }`,
      fs: F + LUZ + FUNDURA + `in vec3 vP; flat in vec4 fE, fC; uniform float uPx;
void main(){
  vec3 rd = normalize(vP - uOlho), oc = uOlho - fE.xyz; float R = fE.w, b = dot(oc, rd); vec3 q = oc - b * rd; float s = length(q), cob = clamp((R - s) / (uPx * -b) + .5, 0., 1.); if (cob <= 0.) discard;
  vec3 p = oc + rd * (-b - sqrt(max(R * R - s * s, 0.))), n = normalize(p), r = reflect(rd, n); float nv = max(0., dot(n, -rd)), bor = pow(1. - nv, 2.4), br = janela(r, vec2(.24, .38), .03) * .52 + tira(r, .09, .04) * .30;
  float a = (.045 + .50 * bor) * fC.a; vec3 c = fC.rgb * (.75 + .5 * max(0., n.y)); cor = vec4(mix(c, vec3(1.), br / (br + a + .001)) * min(1., a + br * fC.a), min(1., a + br * fC.a)) * cob; fundura(p + fE.xyz);
}`
    },

    /* ---------- fio com espessura em pontos da tela ---------- */
    fio: {
      vs: V + `layout(location=0) in vec2 aP; layout(location=1) in vec4 iA; layout(location=2) in vec4 iB; layout(location=3) in vec4 iC; uniform mat4 uVP; uniform vec2 uTela; out float vL; flat out float fM; out vec4 vC;
void main(){ vec4 a = uVP * vec4(iA.xyz, 1.), b = uVP * vec4(iB.xyz, 1.); vec2 d = normalize((b.xy / b.w - a.xy / a.w) * uTela + 1e-5); vec4 p = aP.x < 0. ? a : b; fM = iA.w * .5 + 1.; vL = aP.y; vC = iC; vC.a *= aP.x < 0. ? 1. : iB.w; p.xy += vec2(-d.y, d.x) * aP.y * fM * 2. / uTela * p.w; gl_Position = p; }`,
      fs: F + `in float vL; flat in float fM; in vec4 vC; void main(){ float a = clamp(fM - .5 - abs(vL) * fM, 0., 1.) * vC.a; cor = vec4(vC.rgb * a, a); }`
    },
    /* ---------- clarão e poeira ---------- */
    brilho: {
      vs: V + `layout(location=0) in vec2 aP; layout(location=1) in vec4 iE; layout(location=2) in vec4 iC; uniform mat4 uVP; uniform vec3 uDir, uSobe; out vec2 vU; flat out vec4 fC; void main(){ vU = aP; fC = iC; gl_Position = uVP * vec4(iE.xyz + (uDir * aP.x + uSobe * aP.y) * iE.w, 1.); }`,
      fs: F + `in vec2 vU; flat in vec4 fC; void main(){ float d = dot(vU, vU); if (d > 1.) discard; float f = pow(1. - d, 2.) * exp(-d * 2.6); cor = vec4(fC.rgb * f, f * max(0., fC.a)); }`
    }
  };
  window.CenaShaders = S;
})();
