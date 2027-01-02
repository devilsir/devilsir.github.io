// Materiais da cena. Um único MeshStandardMaterial estendido lê, por vértice, "aSurf" = (metal, rugosidade,
// camada de textura, emissão). Por isso móveis, paredes, pessoas e rua compartilham o mesmo programa.
// O mapa de luz (tLuz) cobre o terreno visto de cima: rgb = luz ambiente local, a = oclusão de contato.
import * as THREE from 'three';
import { atlasFolhas } from './flora.js';
import {createExperimentRenderer,EXPERIMENT_LAYERS} from './experiment-screen.js';
import {createDesktopRenderer,DESKTOP_W,DESKTOP_H,DESKTOP_GROUPS,DESKTOP_STAGES} from './desktop-screen.js';
import { criarTexturas, criarTelas, mancha, EMISSIVA, CAMADA } from './texturas.js';

const vazia = (r, g, b, a) => { const t = new THREE.DataTexture(new Uint8Array([r, g, b, a]), 1, 1); t.needsUpdate = true; return t; };
/** Uniforms compartilhados por todos os materiais */
export const U = {
  tAlb: { value: null }, tNor: { value: null }, tLuz: { value: vazia(128, 128, 128, 255) }, uLuz: { value: new THREE.Vector4(0, 0, 1, 1) },
  tMapa: { value: vazia(0, 0, 0, 0) }, uPiso: { value: new THREE.Vector4(0, 0, 1, 1) }, uGrade: { value: 0 },
  tRef: { value: vazia(0, 0, 0, 255) }, uRefM: { value: new THREE.Matrix4() }, uRef: { value: 0 }, uTempo: { value: 0 }, tTelas: { value: null }, tDesktop: {value:null}, tFolha: { value: null },
  // um texel por posto de trabalho: r = brilho da tela, g = tempo de uso acumulado (a rolagem para quando a pessoa sai)
  tPosto: { value: (() => { const t = new THREE.DataTexture(new Float32Array(1024 * 4), 1024, 1, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; return t; })() },
  // estado do lugar: seca (0..1), chão molhado, apagão interno e apagão da rua
  uSeca: { value: 0 }, uMolhado: { value: 0 }, uApagao: { value: 0 }, uRuaOff: { value: 0 }, uNight: { value: 0 }, uRoof: { value: 0 },
  // tempo: rajadas nas copas, neve acumulada e pó de areia nas superfícies de fora
  uVento: { value: 0 }, uNeve: { value: 0 }, uPo: { value: 0 },
};
const VERT_PARS = `
attribute vec4 aSurf; varying vec4 vS; varying vec2 vU; varying vec3 vW;
#ifdef LEDS
attribute float aFrente; attribute vec2 aLed; varying vec3 vL;
#endif
#ifdef PISO
uniform mat4 uRefM; varying vec4 vR;
#endif
#ifdef COPA
uniform float uTempo, uVento;
#endif
`, VERT = `
vU = uv; vS = aSurf; vec4 pw = vec4(transformed, 1.);
#ifdef LEDS
vL = vec3(aFrente, aLed);
#endif
#ifdef USE_INSTANCING
pw = instanceMatrix * pw;
#endif
vW = (modelMatrix * pw).xyz;
#ifdef PISO
vR = uRefM * vec4(vW, 1.);
#endif
`, FRAG_PARS = `
precision highp sampler2DArray;
uniform sampler2DArray tAlb, tNor; uniform sampler2D tLuz; uniform vec4 uLuz, uPiso; uniform float uTempo, uSeca, uMolhado, uApagao, uRuaOff, uNeve, uPo, uNight, uRoof;
varying vec4 vS; varying vec2 vU; varying vec3 vW;
#ifdef LEDS
varying vec3 vL;
#endif
#ifdef PISO
uniform sampler2D tMapa, tRef; uniform float uGrade, uRef; varying vec4 vR;
#endif
#ifdef COPA
uniform sampler2D tFolha;
#endif
float sorte(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
`;
function estender(mat, defs = {}) {
  mat.defines = { ...mat.defines, ...defs };
  mat.customProgramCacheKey = () => 'uber' + Object.keys(mat.defines).join();
  mat.onBeforeCompile = s => {
    for (const k of ['tFolha', 'tAlb', 'tNor', 'tLuz', 'uLuz', 'uTempo', 'tMapa', 'tRef', 'uPiso', 'uGrade', 'uRef', 'uRefM', 'uSeca', 'uMolhado', 'uApagao', 'uRuaOff', 'uNight', 'uRoof', 'uVento', 'uNeve', 'uPo']) s.uniforms[k] = U[k];
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>' + VERT_PARS).replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef COPA
float fz = uTempo * 1.15 + position.x * .32 + position.z * .41; transformed.xz += aSurf.x * .055 * vec2(sin(fz) + .45 * sin(fz * 2.9 + position.y * 4.), .7 * cos(fz * .83) + .4 * sin(fz * 3.3 + position.x * 5.)); transformed.y += aSurf.x * .018 * sin(fz * 2.3 + position.z * 6.);
float raj = .6 + .4 * sin(uTempo * 1.7 - position.x * .22 + position.z * .1); transformed.x -= aSurf.x * uVento * (.2 * raj + .05 * sin(uTempo * 9. + position.x * 3. + position.y * 5.)); transformed.y -= aSurf.x * uVento * .05 * raj; transformed.z += aSurf.x * uVento * .045 * sin(uTempo * 7.3 + position.z * 4.);
#endif`).replace('#include <project_vertex>', '#include <project_vertex>' + VERT);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>' + FRAG_PARS)
      .replace('#include <map_fragment>', `
        #ifdef COPA
        float cam = 0.; vec4 tA = texture2D(tFolha, vU), tN = vec4(.5, .5, 0., 1.); if (tA.a < .45) discard;
        #else
        float cam = floor(vS.z + .5);
        #ifdef LEDS
        cam = vL.x > .5 ? floor(vL.y + .5) : 0.;
        #endif
        vec4 tA = texture(tAlb, vec3(vU, cam)); vec4 tN = texture(tNor, vec3(vU, cam));
        #ifdef LEDS
        if (vL.x < .5) { tA.rgb *= .07; tN.b = 0.; }
        #endif
        #endif
        diffuseColor.rgb *= tA.rgb;`)
      .replace('#include <color_fragment>', `
        #ifndef LEDS
        diffuseColor.rgb *= vColor.rgb;
        #endif
        #if defined(EXT) && !defined(COPA)
        if (vS.x > .9 && (cam == ${CAMADA.grama}. || cam == ${CAMADA.envSoil}.)) { float mg = texture(tAlb, vec3(vU * .043, cam)).g * .6 + texture(tAlb, vec3(vU * .17 + .3, cam)).g * .4; diffuseColor.rgb *= mix(vec3(.84, .88, .86), vec3(1.26, 1.18, 1.04), smoothstep(.35, .85, mg)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.8, .63, .36) * (.1 + dot(diffuseColor.rgb, vec3(.62))), uSeca * .72); }
        diffuseColor.rgb *= 1. - .3 * uMolhado;
        #endif
        #if defined(EXT) && !defined(COPA)
        // poças: refletem o céu encoberto, com anéis de pingos
        if (uMolhado > .02 && vW.y < .03 && uNeve < .2) { float pc = texture(tAlb, vec3(vW.xz * .045, 0.)).g * .5 + .5 * sin(vW.x * .9 + 1.7 * sin(vW.z * .55)) * sin(vW.z * .8 + 1.3 * sin(vW.x * .47)); pc = smoothstep(.34, .44, pc * uMolhado + .04) ; vec2 cl = floor(vW.xz * 3.1), fr = fract(vW.xz * 3.1) - .5; float hs = fract(sin(dot(cl, vec2(41.3, 289.1))) * 45758.5), tt = fract(uTempo * (.9 + hs * .6) + hs), an = length(fr - (hs - .5) * .5), ar = (1. - smoothstep(.0, .06, abs(an - tt * .3))) * (1. - tt) * step(.35, hs); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.17, .21, .28) + ar * .17, pc * .6); }
        #endif
        #if defined(EXT) || defined(COPA)
        vec2 den = (vW.xz - uPiso.xy) * uPiso.zw; bool dentro = den.x > 0. && den.y > 0. && den.x < 1. && den.y < 1.;
        if (!dentro && uNeve + uPo > .004) { float cima = smoothstep(.35, .8, inverseTransformDirection(normalize(vNormal), viewMatrix).y), gr = .55 + .9 * texture(tAlb, vec3(vW.xz * .11, 0.)).g * fract(sin(dot(floor(vW.xz * 1.6), vec2(12.9, 78.2))) * 43758.5); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.66, .5, .31), uPo * (.22 + .4 * cima)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.86, .9, .96), clamp(uNeve * (1.35 * cima + .1) * gr, 0., .94)); }
        #endif
        #ifdef COPA
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.05, .8, .36) * dot(diffuseColor.rgb, vec3(.4)), uSeca * .5);
        #endif
        #ifdef PISO
        vec2 pp = (vW.xz - uPiso.xy) * uPiso.zw; vec4 mapa = texture2D(tMapa, pp);
        diffuseColor.rgb = mix(diffuseColor.rgb, mapa.rgb * .5, mapa.a);
        vec2 gr = abs(fract(vW.xz - uPiso.xy - .5) - .5) / fwidth(vW.xz); float gl = (1. - min(min(gr.x, gr.y), 1.)) * uGrade;
        #endif`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor = clamp(vS.y * tA.a * 1.6, .06, 1.);
#ifdef EXT
float rainFacing=smoothstep(.25,.8,inverseTransformDirection(normalize(vNormal),viewMatrix).y);
roughnessFactor=mix(roughnessFactor,max(.10,roughnessFactor*.42),uMolhado*(.25+.65*rainFacing));
#endif`)
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vS.x;')
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n#ifdef COPA\nnormal = normalize(vNormal); nonPerturbedNormal = normal;\n#endif')
      .replace('#include <normal_fragment_maps>', `
        #if (!defined(LEVE) || !defined(EXT)) && !defined(COPA)
        vec2 nt = tN.rg * 2. - 1.;
        vec3 e0 = dFdx(-vViewPosition), e1 = dFdy(-vViewPosition); vec2 s0 = dFdx(vU), s1 = dFdy(vU);
        vec3 c1 = cross(e1, normal), c0 = cross(normal, e0), tg = c1 * s0.x + c0 * s1.x, bt = c1 * s0.y + c0 * s1.y; float dt = max(dot(tg, tg), dot(bt, bt));
        if (dt > 0.) { float q = inversesqrt(dt) * faceDirection; normal = normalize(normal * sqrt(max(0., 1. - dot(nt, nt))) + (tg * nt.x + bt * nt.y) * q); }
        #endif
        float paraCima = max(0., inverseTransformDirection(nonPerturbedNormal, viewMatrix).y);`)
      .replace('#include <emissivemap_fragment>', `
        #ifdef EXT
        float acesa = (1. - .97 * uRuaOff) * mix(.035, 1., uNight);
        #else
        float acesa = 1. - .95 * uApagao;
        #endif
        #ifdef LEDS
        vec2 cel = floor(vU * vec2(24., 12.)); float h = sorte(cel + floor(vL.z + .5)), pisca = .3 + .7 * step(.38, fract(h * 9. + uTempo * (.8 + h * 5.)));
        totalEmissiveRadiance += vColor.rgb * tN.b * pisca * 3.4;
        #elif !defined(COPA)
        totalEmissiveRadiance += (cam >= ${EMISSIVA}. && cam <= ${CAMADA.telha}. ? vec3(1., .66, .34) * tN.b : vColor.rgb) * vS.w * acesa;
        #endif
        vec2 localUV = (vW.xz - uPiso.xy) * uPiso.zw;
        float inside = step(0.,localUV.x)*step(localUV.x,1.)*step(0.,localUV.y)*step(localUV.y,1.)*(1.-uRoof)*step(vW.y,3.05);
        vec3 localLight = texture2D(tLuz, (vW.xz-uLuz.xy)*uLuz.zw).rgb*2.;
        vec3 lamp = max(vec3(0.),localLight-vec3(.5,.52,.66));
        totalEmissiveRadiance += diffuseColor.rgb*uNight*(inside*(vec3(.30,.28,.25)+lamp*.26)*(1.-.96*uApagao)+(1.-inside)*lamp*.24*(1.-.97*uRuaOff));
        #ifdef PISO
        totalEmissiveRadiance += mapa.rgb * mapa.a * .22 + vec3(.35, .65, 1.) * gl * .5;
        #endif`)
      .replace('#include <aomap_fragment>', `
        vec4 luz = texture2D(tLuz, (vW.xz - uLuz.xy) * uLuz.zw);
        float perto = 1. - smoothstep(0., .55, vW.y), ao = mix(1., luz.a, perto) * (1. - .42 * perto * (1. - paraCima));
        vec3 lm = luz.rgb * 2.;
        #ifdef EXT
        lm *= 1. - .3 * uRuaOff;
        #else
        lm *= 1. - .6 * uApagao;
        #endif
        reflectedLight.indirectDiffuse *= lm * ao; reflectedLight.indirectSpecular *= mix(vec3(1.), lm, .55) * mix(1., ao, .8); reflectedLight.directDiffuse *= mix(vec3(1.), lm, .8) * mix(1., ao, .65);
        #ifdef PISO
        if (uRef > 0.) {
          vec2 ru = vR.xy / vR.w + normal.xz * .012; vec3 rf = textureLod(tRef, ru, roughnessFactor * 4.5).rgb; float nv = saturate(dot(normal, normalize(vViewPosition)));
          float fr = mix(.055, .9, pow(1. - nv, 4.)) * (1.15 - roughnessFactor) * uRef; reflectedLight.indirectSpecular = mix(reflectedLight.indirectSpecular, vec3(0.), .75) + rf * fr * 1.6 * ao;
        }
        #endif`);
    if (defs.VIDRO !== undefined) s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'diffuseColor.a = clamp(diffuseColor.a + dot(totalSpecular, vec3(.5)), 0., 1.);\n#include <opaque_fragment>');
  };
  return mat;
}

let R = null;
/** Cria (uma vez) os materiais e texturas da cena */
export function recursos(tam, aniso) {
  if (R) return R; const t = criarTexturas(tam, aniso); U.tAlb.value = t.alb; U.tNor.value = t.nor; U.tTelas.value = criarTelas(); U.tFolha.value = atlasFolhas();
  const count=DESKTOP_GROUPS*DESKTOP_STAGES+EXPERIMENT_LAYERS;
  const desktopData=new Uint8Array(DESKTOP_W*DESKTOP_H*4*count);
  const desktopTexture=new THREE.DataArrayTexture(desktopData,DESKTOP_W,DESKTOP_H,count);
  desktopTexture.format=THREE.RGBAFormat;desktopTexture.type=THREE.UnsignedByteType;desktopTexture.colorSpace=THREE.SRGBColorSpace;desktopTexture.minFilter=THREE.LinearFilter;desktopTexture.magFilter=THREE.LinearFilter;desktopTexture.generateMipmaps=false;
  U.tDesktop.value=desktopTexture;
  const upload=(layer,pixels)=>{
    const row=DESKTOP_W*4,offset=layer*DESKTOP_H*row;
    for(let y=0;y<DESKTOP_H;y++)desktopData.set(pixels.subarray(y*row,(y+1)*row),offset+(DESKTOP_H-1-y)*row);
    desktopTexture.addLayerUpdate(layer);desktopTexture.needsUpdate=true;
  };
  const desktop=createDesktopRenderer({canvas:document.createElement('canvas'),upload}),experiment=createExperimentRenderer({canvas:document.createElement('canvas'),upload});
  desktop.render(0,{paused:true});
  const base = o => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, dithering: true, ...o });
  return R = {
    desktop,experiment,
    op:estender(base()),piso:estender(base(),{PISO:''}),arch:estender(base(),{EXT:''}),
    folha: estender(base({ side: THREE.DoubleSide }), {}), // folhas de palmeira e tecidos finos
    ext: estender(new THREE.MeshLambertMaterial({ vertexColors: true, dithering: true }), { EXT: '' }), extFolha: estender(new THREE.MeshLambertMaterial({ vertexColors: true, dithering: true, side: THREE.DoubleSide }), { EXT: '' }),
    copa: estender(new THREE.MeshLambertMaterial({ vertexColors: true, dithering: true, side: THREE.DoubleSide }), { COPA: '' }),
    vd: estender(base({ transparent: true, opacity: .13, depthWrite: false }), { VIDRO: '' }),
    leds: estender(base(), { LEDS: '' }),
    tl: new THREE.ShaderMaterial({ // telas: conteúdo em camadas, rolagem no código e no terminal
      uniforms: { tTelas: U.tTelas,tDesktop:U.tDesktop, tPosto: U.tPosto, uApagao: U.uApagao }, defines: {},
      vertexShader: 'precision highp sampler2D; uniform sampler2D tPosto; attribute vec4 aSurf; varying vec2 vU; varying float vT; varying float vF; varying float vG; varying float vSeat; varying vec4 vP; varying vec3 vN2, vV2; void main(){ vU = uv; vP = texelFetch(tPosto, ivec2(int(aSurf.x + .5), 0), 0); vT = aSurf.z; vF = aSurf.w;vG=aSurf.y;vSeat=aSurf.x; vec4 mv = modelViewMatrix * vec4(position, 1.); vN2 = normalMatrix * normal; vV2 = -mv.xyz; gl_Position = projectionMatrix * mv; }',
      fragmentShader: `precision highp sampler2DArray; uniform sampler2DArray tTelas;uniform sampler2DArray tDesktop; uniform float uApagao; varying vec2 vU; varying vec4 vP; varying float vT, vF,vG,vSeat; varying vec3 vN2, vV2;
        void main(){ float c = floor(vT + .5); vec2 u = vU; float rola = c < 1.5 ? 1. : 0.; u.y -= rola * floor(vP.y * (2. + vF * 3.) + vF * 20.) / 20.;
          float layer=clamp(floor(vP.z+.5),0.,13.)*3.+clamp(floor(vG+.5),0.,2.);
          vec3 k = vSeat>.5 ? texture(tDesktop,vec3(clamp(vU,vec2(.002),vec2(.998)),layer)).rgb : texture(tTelas, vec3(u, c)).rgb;
          if(vSeat>.5&&vP.z>.5&&vP.z<11.5&&vU.y<.016){k=mix(vec3(.06,.10,.14),vec3(.25,.85,.65),step(vU.x,clamp(vP.w,0.,1.)));} float nv = max(0., dot(normalize(vN2), normalize(vV2))), borda = smoothstep(0., .02, min(min(vU.x, 1. - vU.x), min(vU.y, 1. - vU.y)));
          vec2 pt = (vU - vec2(.955, .07)) * vec2(1.7, 1.); float led = (1. - smoothstep(.008, .018, length(pt))) * (1. - vP.x) * (1. - uApagao);
          gl_FragColor = vec4(vec3(.9, .42, .08) * led + k * 1.35 * vP.x * (1. - .97 * uApagao) * (.55 + .45 * nv) * borda + vec3(.05, .07, .1) * pow(clamp(1. - nv, 0., 1.), 3.), 1.);
          #include <colorspace_fragment>
        }` }),
    mancha: mancha(1), manchaDura: mancha(.6),
  };
}

/** Modo leve (qualidade baixa): o exterior dispensa o relevo */
export function modoLeve(on) { if (!R) return; for (const m of [R.ext,R.extFolha,R.arch]) { if (on === ('LEVE' in m.defines)) continue; if (on) m.defines.LEVE = ''; else delete m.defines.LEVE; m.needsUpdate = true; } }

/** Ambiente para reflexos: caixa com luminárias, janelas ao entardecer e piso, convertida em PMREM */
export function ambiente(renderer, dc) {
  const s = new THREE.Scene(), add = (cor, k, w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(cor).multiplyScalar(k) })); m.position.set(x, y, z); s.add(m); };
  const cx = new THREE.Mesh(new THREE.BoxGeometry(20, 10, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { a: { value: new THREE.Color(dc ? 0x2c3a52 : 0x4a4858) }, b: { value: new THREE.Color(dc ? 0x0c1119 : 0x1c1613) }, c: { value: new THREE.Color(dc ? 0x46607f : 0x9a7766) } }, vertexShader: 'varying float y; void main(){ y = position.y / 5.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform vec3 a, b, c; varying float y; void main(){ vec3 k = y > 0. ? mix(c, a, smoothstep(0., .8, y)) : mix(c, b, smoothstep(0., .5, -y)); gl_FragColor = vec4(k, 1.); }' })); s.add(cx);
  if (dc) { for (let i = -2; i < 3; i++) add(0xcfe4ff, 13, .5, .1, 15, i * 3.6, 4.7, 0); add(0x4aa8ff, 5, .1, .35, 16, -9.6, .6, 0); add(0x4aa8ff, 5, 16, .35, .1, 0, .6, -9.6); add(0xffb36a, 4, .1, 2.4, 3, 9.6, 1, 4); }
  else { for (const z of [-5, 0, 5]) add(0xffe2ba, 12, 13, .1, .6, 0, 4.7, z); for (let i = -2; i < 3; i++) add(0x8fb7ff, 5, 2.4, 3, .1, i * 3.6, 1.4, -9.7); add(0xff9a56, 7, .1, 2.2, 8, 9.7, .8, 0); add(0xffc48a, 3, .1, 3, 3, -9.7, 1, 4); }
  const pm = new THREE.PMREMGenerator(renderer), t = pm.fromScene(s, .025).texture; s.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); pm.dispose(); return t;
}
export { CAMADA };
