/* Shaders da cena. Tudo é calculado: não há imagem nem modelo carregado. */
(function () {
  'use strict';
  const V = '#version 300 es\nprecision highp float;\n';
  const F = '#version 300 es\nprecision highp float;\nout vec4 cor;\n';

  /* Luz de estúdio: uma janela de luz à esquerda, contraluz à direita. LX, LY e LZ formam a base da janela. */
  const LUZ = `
uniform vec3 uOlho; uniform mat3 uLuz; uniform vec3 uContra;
float janela(vec3 r, vec2 tam, float borda){
  float z = dot(r, uLuz[2]); if (z <= 0.05) return 0.;
  vec2 p = abs(vec2(dot(r, uLuz[0]), dot(r, uLuz[1])) / z);
  vec2 s = 1. - smoothstep(tam - borda, tam + borda, p);
  return s.x * s.y;
}
vec3 filme(vec3 c){ c = max(c, 0.); c = 1. - exp(-c * 1.25); return pow(c, vec3(1. / 2.2)); }
`;

  /* Fio de espessura constante na tela: serve para as órbitas e para os rastros. */
  const FIO = `
uniform mat4 uVP; uniform vec2 uTela; uniform float uPx, uEsc, uEspelho;
out float vLado, vMeia, vFino;
vec4 fio(vec3 p, vec3 t, float lado, float larg){
  p.y *= uEspelho; t.y *= uEspelho;
  vec4 a = uVP * vec4(p, 1.), b = uVP * vec4(p + t * .02 * uEsc, 1.);
  vec2 d = (b.xy / b.w - a.xy / a.w) * uTela; float l = length(d); d = l > 1e-5 ? d / l : vec2(1., 0.);
  float px = larg * uPx / a.w; vFino = min(1., px / 1.15); px = max(px, 1.15);
  vMeia = px * .5 + 1.; vLado = lado;
  a.xy += vec2(-d.y, d.x) * lado * vMeia * 2. / uTela * a.w;
  return a;
}`;
  const BORDA = `
in float vLado, vMeia, vFino;
float traco(){ return clamp(vMeia - .5 - abs(vLado) * vMeia, 0., 1.) * vFino; }`;

  const S = {
    /* ---------- fundo ---------- */
    fundo: {
      vs: V + `out vec2 vP; void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); vP = p * 2. - 1.; gl_Position = vec4(vP, .9999, 1.); }`,
      fs: F + `in vec2 vP; uniform vec2 uCentro; uniform float uAsp, uClarao; uniform vec3 uTom;
float ruido(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
void main(){
  vec2 p = (vP - uCentro) * vec2(uAsp, 1.);
  float d = length(p * vec2(.78, 1.));
  vec3 c = mix(vec3(.205, .300, .335), vec3(.050, .082, .100), smoothstep(-.12, 1.35, d));
  c += uTom * (.17 * exp(-d * d * 1.9) + uClarao * .22 * exp(-d * d * 1.1));
  // feixe suave que desce da esquerda
  vec2 q = (vP - vec2(-.55, 1.35)) * vec2(uAsp, 1.); vec2 e = normalize(vec2(.46 * uAsp, -1.15));
  float ao = dot(q, e), la = abs(dot(q, vec2(-e.y, e.x)));
  c += vec3(.92, .96, 1.) * .070 * pow(smoothstep(.55 + ao * .55, 0., la), 1.8) * smoothstep(3., .1, ao);
  c *= 1. - .34 * smoothstep(.7, 1.9, length(vP * vec2(1., .85)));
  cor = vec4(c + (ruido(gl_FragCoord.xy) - .5) / 160., 1.);
}`
    },

    /* ---------- piso com régua ---------- */
    piso: {
      vs: V + `layout(location=0) in vec3 aP; uniform mat4 uVP; uniform float uLado; out vec3 vW; void main(){ vW = vec3(aP.x * uLado, 0., aP.z * uLado); gl_Position = uVP * vec4(vW, 1.); }`,
      fs: F + `in vec3 vW; uniform vec3 uOlho, uTom; uniform vec2 uPoca; uniform vec4 uAt[12], uAtC[12]; uniform int uN;
uniform vec4 uRegua; uniform vec2 uNeutro, uOnda; uniform float uPrato, uEsc, uFosco; uniform vec2 uFoco;
float ruido(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
float linha(float s, float fw, float m){ return 1. - smoothstep(m, m + fw * 1.5, s); }
void main(){
  vec2 q = vW.xz; float d = length(q); vec2 g = vec2(dFdx(d), dFdy(d)); float fw = max(length(g), 1e-5);
  vec3 v = normalize(uOlho - vW);
  float poca = exp(-dot(q / uPoca, q / uPoca));
  vec3 c = mix(vec3(.055, .090, .108), vec3(.165, .235, .262), poca);
  float luz = 0.;
  // prato de medida: disco polido com borda chanfrada
  if (uPrato > 0.) {
    float b = d - uPrato;
    c *= mix(1., .62, smoothstep(0., uEsc * .02, b) * smoothstep(uEsc * .9, 0., b));
    c += vec3(.075, .085, .085) * smoothstep(fw, 0., b) * (.35 + .65 * poca);
    luz += .55 * linha(abs(b), fw, uEsc * .004) * (.35 + .65 * smoothstep(-.9, 1., dot(normalize(q), normalize(vec2(-.7, .7)))));
  }
  // círculos a cada 50 pm, mais fortes a cada 100
  if (uRegua.x > .003) {
    float dentro = smoothstep(uPrato, uPrato - uEsc * .03, d) * uRegua.x;
    float s = abs(fract(d * 2. - .5) - .5) * .5, k = floor(d * 2. + .5), cem = 1. - mod(k, 2.);
    if (k > 0.) luz += linha(s, fw, .0) * mix(.13, .30, cem) * dentro;
    float ao = dot(q, uRegua.yz), la = abs(dot(q, vec2(-uRegua.z, uRegua.y)));
    if (ao > 0.) {
      vec2 ga = vec2(dFdx(ao), dFdy(ao)); float fa = max(length(ga), 1e-5), t = abs(fract(ao * 10. - .5) - .5) * .1, n = floor(ao * 10. + .5);
      float comp = mod(n, 10.) < .5 ? .085 : mod(n, 5.) < .5 ? .062 : .032;
      luz += .62 * linha(t, fa, .0) * step(la, comp * uEsc) * dentro * step(.5, n);
      luz += .42 * linha(la, fw, .0) * dentro;
    }
  }
  // sombra e projeção de cada átomo
  vec3 soma = vec3(0.); vec2 qx = dFdx(q), qy = dFdy(q);   // derivada dentro do laço sai zerada no Direct3D
  for (int i = 0; i < uN; i++) {
    vec4 a = uAt[i]; if (a.z < .004) continue;
    float e = length(q - a.xy), r = a.z; if (e > r * 2.6) continue; vec2 ne = (q - a.xy) / max(e, 1e-4); float fe = max(length(vec2(dot(ne, qx), dot(ne, qy))), 1e-5);
    float som = exp(-e * e / (r * r) * 1.15); c *= 1. - .62 * som * a.w;
    float dentro = 1. - smoothstep(r - fe, r + fe, e);
    vec2 lf = (q - a.xy) / r - uFoco * .46; float lente = exp(-dot(lf, lf) * 11.) + .5 * exp(-pow((length(lf) - .30) / .07, 2.)) * max(0., dot(normalize(lf + 1e-4), uFoco));
    soma += mix(uAtC[i].rgb, vec3(1.), .35) * lente * .17 * a.w;   // luz concentrada pelo vidro
    soma += uAtC[i].rgb * a.w * (dentro * (.045 + .13 * pow(e / r, 5.)) + .85 * linha(abs(e - r), fe, uEsc * .003) + .16 * exp(-abs(e - r) / (uEsc * .045)));
  }
  if (uNeutro.y > .003) {
    float a = atan(q.y, q.x) / 6.2831853, tr = smoothstep(.42, .36, abs(fract(a * 48.) - .5));
    luz += uNeutro.y * .75 * linha(abs(d - uNeutro.x), fw, uEsc * .0025) * tr;
  }
  if (uOnda.y > .003) soma += uTom * uOnda.y * (.6 * exp(-pow((d - uOnda.x) / (uEsc * .055), 2.)) + .22 * smoothstep(uEsc * .7, 0., uOnda.x - d) * step(d, uOnda.x));
  c += vec3(.93, .90, .82) * luz + soma;
  float fres = pow(1. - max(v.y, 0.), 4.), opaco = mix(uFosco, .62, fres);
  c += vec3(.085, .125, .140) * fres * smoothstep(uPrato * .9, uPrato * 2.2, d);
  float longe = exp(-dot(q / (uPoca * 1.55), q / (uPoca * 1.55)));
  float a = opaco * smoothstep(.0, .62, longe);
  cor = vec4((c + (ruido(gl_FragCoord.xy) - .5) / 160.) * a, a);
}`
    },
    rotulo: {
      vs: V + `layout(location=0) in vec3 aP; uniform mat4 uVP; uniform vec3 uPos, uDir, uSobe; uniform vec2 uTam; uniform vec4 uRec; out vec2 vU;
void main(){ vec2 p = aP.xz * .5; vec3 w = uPos + uDir * p.x * uTam.x + uSobe * p.y * uTam.y; vU = uRec.xy + (vec2(p.x, -p.y) + .5) * uRec.zw; gl_Position = uVP * vec4(w, 1.); }`,
      fs: F + `in vec2 vU; uniform sampler2D uTex; uniform float uAlfa; void main(){ float a = texture(uTex, vU).a * uAlfa; cor = vec4(vec3(.93, .90, .82) * a, a); }`
    },

    /* ---------- prótons, nêutrons e elétrons ---------- */
    esfera: {
      vs: V + LUZ + `layout(location=0) in vec3 aP; layout(location=1) in vec4 iPos; layout(location=2) in vec4 iCor; layout(location=3) in vec4 iDir;
uniform mat4 uVP; uniform float uEspelho; out vec3 vN, vW, vC, vD; out float vTipo, vFora;
void main(){ vec3 w = iPos.xyz + aP * iPos.w; vN = aP; vW = w; vC = iCor.rgb; vTipo = iCor.a; vD = iDir.xyz; vFora = iDir.w; w.y *= uEspelho; gl_Position = uVP * vec4(w, 1.); }`,
      fs: F + LUZ + `in vec3 vN, vW, vC, vD; in float vTipo, vFora; uniform float uEspelho, uBrasa;
void main(){
  vec3 olho = vec3(uOlho.x, uOlho.y * uEspelho, uOlho.z);
  vec3 n = normalize(vN), v = normalize(olho - vW), r = reflect(-v, n);
  float nv = max(dot(n, v), 0.), fr = .045 + .955 * pow(1. - nv, 5.);
  float dif = max(0., (dot(n, uLuz[2]) + .28) / 1.28), contra = pow(max(0., dot(n, uContra)), 2.);
  vec3 c;
  if (vTipo > .5) {                                   // elétron: vidro azul aceso por dentro
    c = vC * (.42 + 1.15 * pow(nv, 1.6)) + vec3(.55, .80, 1.) * pow(nv, 9.) * .9;
    c += vec3(1.) * (janela(r, vec2(.42), .06) * .9 + fr * .5) + vec3(.8, .9, 1.) * contra * .35;
  } else {
    float ab = mix(.16, 1., smoothstep(-.45, .80, dot(n, vD))) * mix(.30, 1., vFora);
    vec3 amb = mix(vec3(.10, .12, .14), vec3(.34, .40, .44), n.y * .5 + .5);
    c = vC * (amb + dif * vec3(1.62, 1.55, 1.42)) * ab;
    c += vC * vec3(1., .62, .42) * pow(1. - ab, 2.) * uBrasa;      // brasa entre os núcleons
    c += (janela(r, vec2(.36, .50), .05) * (.62 + fr) + janela(r, vec2(1.7), .9) * .07) * ab * vec3(1., .98, .95);
    c += vec3(.62, .82, 1.) * contra * pow(1. - nv, 1.5) * 1.3 * ab;
  }
  cor = vec4(filme(c), 1.);
}`
    },

    /* ---------- órbitas ---------- */
    anel: {
      vs: V + FIO + `layout(location=0) in vec2 aT; layout(location=1) in vec4 iC; layout(location=2) in vec4 iU; layout(location=3) in vec4 iW; layout(location=4) in vec4 iCor;
out vec3 vT, vP; out vec4 vC;
void main(){ float a = aT.x * 6.2831853; vec3 e = iU.xyz * cos(a) + iW.xyz * sin(a); vT = -iU.xyz * sin(a) + iW.xyz * cos(a); vP = iC.xyz + e * iC.w; vC = vec4(iCor.rgb, iW.w); gl_Position = fio(vP, vT, aT.y, iU.w); }`,
      fs: F + LUZ + BORDA + `in vec3 vT, vP; in vec4 vC;
void main(){
  vec3 t = normalize(vT), v = normalize(uOlho - vP);
  vec3 h = normalize(v + uLuz[2]), h2 = normalize(v + uContra);
  float a = sqrt(max(0., 1. - pow(dot(t, h), 2.))), b = sqrt(max(0., 1. - pow(dot(t, h2), 2.)));
  float tubo = .65 + .35 * sqrt(max(0., 1. - vLado * vLado));
  vec3 c = vC.rgb * (.20 + .34 * a * a) * tubo + vec3(1., .97, .90) * pow(a, 90.) * .85 + vec3(.7, .88, 1.) * pow(b, 60.) * .35;
  float al = traco() * vC.a; cor = vec4(filme(c) * al, al);
}`
    },
    rastro: {
      vs: V + FIO + `layout(location=0) in vec3 aP; layout(location=1) in vec3 aT; layout(location=2) in vec4 aS; out float vK, vA; void main(){ vK = aS.y; vA = aS.z; gl_Position = fio(aP, aT, aS.x, aS.w * (1. - .75 * aS.y)); }`,
      fs: F + BORDA + `in float vK, vA; void main(){ float f = pow(1. - vK, 1.7) * vA * traco(); vec3 c = mix(vec3(.16, .44, 1.), vec3(.72, .90, 1.), pow(1. - vK, 3.)); cor = vec4(c * f, f * .25); }`
    },

    /* ---------- halo, faísca e poeira ---------- */
    brilho: {
      vs: V + `layout(location=0) in vec3 aP; layout(location=1) in vec4 iPos; layout(location=2) in vec4 iCor; uniform mat4 uVP; uniform vec3 uDir, uSobe; uniform float uEspelho; out vec2 vU; out vec4 vC;
void main(){ vU = aP.xz; vC = iCor; vec3 c = iPos.xyz; c.y *= uEspelho; vec3 w = c + (uDir * aP.x + uSobe * aP.z) * iPos.w; gl_Position = uVP * vec4(w, 1.); }`,
      fs: F + `in vec2 vU; in vec4 vC; void main(){ float d = dot(vU, vU); if (d > 1.) discard; float f = pow(1. - d, 2.) * exp(-d * 3.4) * vC.a; cor = vec4(vC.rgb * f, 0.); }`
    },

    /* ---------- nuvem de probabilidade ---------- */
    nuvem: {
      vs: V + `layout(location=0) in vec4 aP; layout(location=1) in vec4 aR; uniform mat4 uVP; uniform vec4 uR, uCum; uniform vec3 uC; uniform float uT, uTam, uAlfa; out float vA;
void main(){
  int k = aP.w < uCum.x ? 0 : aP.w < uCum.y ? 1 : aP.w < uCum.z ? 2 : 3;
  float r = uR[k], a = uT * (.10 + .16 * aR.z) + aR.w * 6.2831853;
  r *= 1. + (aR.x + aR.y - 1.) * (k == 0 ? .30 : .20); r = min(r, max(max(uR.x, uR.y), max(uR.z, uR.w)) * 1.02);
  vec3 e = normalize(vec3(aR.y - .5, 1.2, aR.x - .5)), p = aP.xyz;
  p = p * cos(a) + cross(e, p) * sin(a) + e * dot(e, p) * (1. - cos(a));
  gl_Position = uVP * vec4(uC + p * r, 1.);
  gl_PointSize = max(1.5, uTam * (.6 + .9 * aR.z) / gl_Position.w);
  vA = uAlfa * (.45 + .55 * sin(uT * (.5 + aR.x) + aR.y * 40.));
}`,
      fs: F + `in float vA; void main(){ vec2 p = gl_PointCoord * 2. - 1.; float f = max(0., 1. - dot(p, p)); cor = vec4(vec3(.52, .74, 1.) * f * f * max(vA, 0.), 0.); }`
    },

    /* ---------- esfera de vidro: marca o raio ---------- */
    vidro: {
      vs: V + `layout(location=0) in vec3 aP; uniform mat4 uVP; uniform vec4 uE; out vec3 vN, vW; void main(){ vN = aP; vW = uE.xyz + aP * uE.w; gl_Position = uVP * vec4(vW, 1.); }`,
      fs: F + LUZ + `in vec3 vN, vW; uniform vec4 uTom; uniform vec2 uModo;
void main(){
  vec3 n = normalize(vN), v = normalize(uOlho - vW), r = reflect(-v, n); float nv = max(dot(n, v), 0.);
  float beira = pow(1. - nv, 3.2), fina = smoothstep(.30, .02, nv);
  if (uModo.x > .5) { float f = fina * .55 + beira * .25; cor = vec4(uTom.rgb * f, f * .3) * uTom.a; return; }   // contorno do átomo neutro
  vec2 jp = vec2(dot(r, uLuz[0]), dot(r, uLuz[1])) / max(dot(r, uLuz[2]), .05);
  float jan = janela(r, vec2(.27, .44), .02) * (1. - .85 * smoothstep(.030, .012, abs(jp.x)) ) * (1. - .85 * smoothstep(.030, .012, abs(jp.y - .06))) * mix(.35, 1.25, smoothstep(-.5, .5, jp.y - jp.x * .5));
  float alto = smoothstep(-.4, 1., n.y);
  vec3 back = reflect(-v, normalize(vec3(-n.x, -n.y, n.z) + v * .4));
  float eco = janela(back, vec2(.30, .42), .16) * smoothstep(.75, .2, nv);
  vec3 c = uTom.rgb * (beira * .62 + fina * .22 + .018) * (1. + uModo.y * 1.6);
  c += vec3(.95, .98, 1.) * (jan * .27 * (1. - nv * .4) + eco * .07 + beira * alto * .20);
  float a = beira * .20 + jan * .05;
  cor = vec4(c, a) * uTom.a;
}`
    }
  };
  window.CenaShaders = S;
})();
