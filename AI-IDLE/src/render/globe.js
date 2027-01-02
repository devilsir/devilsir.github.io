// Visão global de regiões, instalações e rotas com base cartográfica Natural Earth.
import * as THREE from 'three';
import {ll2v,globeMapDetail,mapLoader,visibleGlobePoint,SurfaceCurve,placeGlobeLabels} from './globe-map.js';
export {ll2v} from './globe-map.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { REGIONS, HUB, ROTAS } from '../data/regions.js';
import { rotas } from '../sim/geo.js';
import { estagio, nivel } from '../sim/agua.js';
import { oni, fase } from '../sim/clima.js';
import { subsolarPoint } from '../sim/daylight.js';
import { TEMPO } from '../data/clima.js';
import { day, envelope } from '../sim/core.js';
import { idx } from '../sim/core.js';

// Contornos aproximados [lon, lat]. Simplificação didática, não cartografia precisa.
const LAND = [
  [[-165, 62], [-150, 71], [-125, 70], [-95, 72], [-80, 70], [-65, 60], [-55, 52], [-66, 45], [-75, 38], [-81, 31], [-80, 25], [-82, 29], [-90, 30], [-97, 27], [-97, 21], [-90, 21], [-87, 16], [-83, 10], [-79, 8], [-86, 13], [-95, 16], [-105, 20], [-110, 24], [-115, 31], [-118, 34], [-124, 40], [-124, 48], [-130, 55], [-140, 59], [-152, 58], [-165, 55]],
  [[-50, 60], [-42, 60], [-22, 70], [-20, 80], [-40, 83], [-60, 82], [-70, 77], [-55, 70]],
  [[-80, 8], [-72, 12], [-62, 10], [-52, 5], [-35, -5], [-38, -13], [-40, -22], [-48, -26], [-53, -34], [-58, -38], [-65, -42], [-68, -50], [-70, -55], [-74, -50], [-73, -40], [-72, -30], [-71, -18], [-76, -14], [-81, -5], [-80, 0]],
  [[-10, 36], [-9, 44], [-1, 46], [-5, 48], [3, 51], [9, 55], [6, 58], [5, 62], [15, 69], [26, 71], [42, 67], [60, 70], [80, 73], [105, 78], [140, 72], [170, 70], [180, 66], [175, 62], [160, 60], [155, 52], [140, 48], [135, 43], [128, 39], [126, 35], [121, 31], [122, 25], [110, 21], [106, 18], [109, 12], [105, 9], [100, 13], [100, 6], [103, 1], [98, 8], [97, 16], [92, 21], [88, 22], [80, 15], [77, 8], [73, 17], [72, 22], [66, 25], [58, 25], [56.3, 26.5], [52, 28], [48, 29], [50, 26], [51.5, 24], [56, 25], [59, 22], [55, 17], [44, 12], [42, 16], [35, 28], [33, 31], [35, 36], [30, 36], [27, 37], [26, 40], [23, 38], [22, 40], [19, 40], [16, 38], [15, 41], [12, 44], [9, 44], [3, 43], [0, 39], [-5, 36]],
  [[-17, 21], [-16, 28], [-9, 32], [-6, 36], [10, 37], [11, 33], [20, 31], [32, 31], [34, 28], [39, 16], [43, 12], [51, 12], [48, 5], [40, -3], [39, -10], [35, -20], [33, -27], [27, -34], [18, -34], [15, -27], [12, -17], [13, -8], [9, -1], [9, 4], [5, 6], [-4, 5], [-8, 4], [-13, 8], [-17, 14]],
  [[44, -12], [50, -15], [47, -25], [43, -22]], [[114, -22], [122, -18], [130, -12], [137, -12], [142, -11], [146, -18], [153, -26], [150, -37], [141, -38], [135, -35], [129, -32], [115, -35], [113, -26]],
  [[-6, 50], [1, 51], [2, 53], [-3, 58], [-5, 58], [-4, 54]], [[-10, 52], [-6, 52], [-6, 55], [-9, 55]], [[130, 31], [136, 34], [141, 38], [142, 44], [140, 41], [133, 35]],
  [[95, 5], [106, -6], [104, -5], [98, 1]], [[109, 2], [117, 7], [119, 1], [115, -4], [110, -3]], [[131, -1], [141, -3], [150, -10], [141, -9], [133, -4]], [[-24, 64], [-14, 64], [-14, 66], [-22, 66]],
  [[172, -34], [178, -38], [174, -41], [167, -46], [170, -46]], [[-180, -70], [180, -70], [180, -90], [-180, -90]], [[120, 22], [122, 25], [121, 23]], [[80, 10], [82, 7], [80, 6]],
];
/** Texturas da Terra, geradas ao abrir o globo pela primeira vez. Os contornos simplificados recebem ruído
 *  fractal para a costa não parecer recortada. terra: rgb = cor, a = água · relevo: rg = inclinação, b = luzes urbanas, a = nuvens */
export function texturasTerra(w=1024) {
  const h = w/2, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#fff';
  for (const poly of LAND) { x.beginPath(); poly.forEach(([lo, la], i) => { const px = (lo + 180) * w / 360, py = (90 - la) * h / 180; i ? x.lineTo(px, py) : x.moveTo(px, py); }); x.closePath(); x.fill(); }
  const src = x.getImageData(0, 0, w, h).data; const b2 = document.createElement('canvas'); b2.width = w; b2.height = h; const x2 = b2.getContext('2d', { willReadFrequently: true }); x2.filter = 'blur(9px)'; x2.drawImage(cv, 0, 0); const bl = x2.getImageData(0, 0, w, h).data;
  const P = new Float32Array(4096); let s = 99; for (let i = 0; i < 4096; i++) { s = (s * 16807) % 2147483647; P[i] = s / 2147483647; }
  const n2 = (u, v, p, q, z) => { const a = u * p, b = v * q, i = Math.floor(a), j = Math.floor(b), fx = a - i, fy = b - j, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy), H = (c, d) => P[(((c % p) + p) % p * 57 + d * 131 + z * 733) & 4095]; const A = H(i, j), B = H(i + 1, j), C = H(i, j + 1), D = H(i + 1, j + 1); return A + (B - A) * sx + (C - A) * sy + (A - B - C + D) * sx * sy; };
  const alb = new Uint8Array(w * h * 4), rel = new Uint8Array(w * h * 4), alt = new Float32Array(w * h), mix = (a, b, k) => a + (b - a) * k, lim = v => Math.max(0, Math.min(1, v));
  for (let y = 0, i = 0; y < h; y++) for (let X = 0; X < w; X++, i++) {
    const u = X / w, v = y / h, la = v * 180 - 90, a = n2(u, v, 48, 24, 1), b = n2(u, v, 110, 55, 2), c = n2(u, v, 260, 130, 3), dx = ((a - .5) * 13 + (b - .5) * 7 + (c - .5) * 3), dy = ((n2(u, v, 48, 24, 5) - .5) * 13 + (n2(u, v, 110, 55, 6) - .5) * 7), py = Math.max(0, Math.min(h - 1, Math.round(h - 1 - y + dy * .55))), px = ((Math.round(X + dx * .55) % w) + w) % w, k = (py * w + px) * 4;
    const terra = src[k + 3] > 128, dentro = bl[k + 3] / 255, f = n2(u, v, 20, 10, 8), al = Math.abs(la); let q;
    if (terra) { const seco = lim(1 - Math.abs(al - 24) / 13) * lim(f * 1.7 - .1), frio = lim((al - 50) / 16), gelo = lim((al - 64 + (a - .5) * 12) / 7); q = [mix(mix(.17, .62, seco), .3, frio), mix(mix(.34, .5, seco), .36, frio), mix(mix(.16, .33, seco), .25, frio)].map(e => mix(e * (.72 + b * .36 + c * .2), .86, gelo)); alt[i] = .25 + lim(dentro * 1.3 - .4) * (a * .5 + b * .35 + c * .3); }
    else { const raso = lim(dentro * 2.1); q = [mix(.008, .04, raso), mix(.035, .2, raso), mix(.1, .29, raso)]; if (al > 72) { const g = lim((al - 72 + (a - .5) * 14) / 5); q = q.map(e => mix(e, .82, g)); } alt[i] = 0; }
    for (let e = 0; e < 3; e++) alb[i * 4 + e] = Math.sqrt(lim(q[e])) * 255; alb[i * 4 + 3] = terra ? 0 : 255;
    const hc = P[(X * 73 + y * 179 + ((X * y) >> 3)) & 4095], cid = terra && al < 62 ? Math.pow(lim(n2(u, v, 34, 17, 11) * 1.5 - .5), 1.5) * (hc > .8 ? .35 + (hc - .8) * 4 : .07) * (1 - lim(dentro - .8) * 2.2) : 0; rel[i * 4 + 2] = lim(cid * 2) * 255; const nu = n2(u + n2(u, v, 9, 6, 15) * .05, v, 14, 11, 12) * .5 + n2(u, v, 34, 28, 13) * .3 + n2(u, v, 90, 70, 14) * .2; rel[i * 4 + 3] = Math.pow(lim((nu - .5) * 3.4), 1.2) * 255;
  }
  for (let y = 0, i = 0; y < h; y++) for (let X = 0; X < w; X++, i++) { rel[i * 4] = lim(.5 + (alt[y * w + (X + w - 1) % w] - alt[y * w + (X + 1) % w]) * 1.1) * 255; rel[i * 4 + 1] = lim(.5 + (alt[Math.max(0, y - 1) * w + X] - alt[Math.min(h - 1, y + 1) * w + X]) * 1.1) * 255; }
  return [alb, rel].map(d => { const t = new THREE.DataTexture(d, w, h); t.wrapS = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; });
}
/** Corredores marítimos simplificados [lat, lon]. pas = passagens que os estrangulam; desvio = usado quando Suez aperta */
const MARES = [
  { pas: ['malaca', 'suez'], n: 13, p: [[23, 119], [12, 112], [3, 105], [2.8, 100], [6, 90], [6, 79], [10, 62], [12.5, 50], [13, 43], [20, 38.500], [27.500, 34], [32, 31], [34.500, 22], [37, 10], [36, -5.500], [43, -11], [49, -6], [52, 2]] },
  { desvio: 'suez', pas: ['malaca'], n: 12, p: [[3, 99], [-4, 84], [-18, 62], [-31, 42], [-37, 20], [-26, 6], [-6, -8], [12, -20], [30, -16], [43, -12], [49, -6]] },
  { pas: ['panama'], n: 11, p: [[24, 123], [32, 148], [36, 175], [33, -155], [22, -122], [10, -95], [8, -80], [10, -79.500], [17, -74], [28, -73], [37, -73]] },
  { pas: ['hormuz'], n: 9, p: [[6, 79], [12, 72], [20, 64], [25, 58.500], [26.500, 56.300], [26, 53], [28.500, 50]] }, { pas: [], n: 6, p: [[-37, 20], [-34, -5], [-27, -30], [-25, -44]] }, { pas: [], n: 4, p: [[6, 79], [0, 62], [-4, 45], [-4.500, 40.500]] },
];
const VSG = 'varying vec2 u; varying vec3 n, v, w; void main(){ u = uv; w = normalize(position); vec4 p = modelViewMatrix * vec4(position, 1.); n = normalize(normalMatrix * normal); v = -p.xyz; gl_Position = projectionMatrix * p; }';

export function createGlobe(renderer, getS) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x04060c); const camera = new THREE.PerspectiveCamera(36, 1, .1, 100); camera.position.set(0, 1.2, 3.6);
  const ctl = new OrbitControls(camera, renderer.domElement); ctl.enableDamping = true; ctl.minDistance = 1.6; ctl.maxDistance = 6; ctl.enablePan = false; ctl.autoRotate = true; ctl.autoRotateSpeed = .25; ctl.enabled = false;
  const g = new THREE.Group(), tempo = { value: 0 }, sol = { value: new THREE.Vector3(.95, .35, .1).normalize() }; scene.add(g); let pronto = false,visible=false,detail=2048,selectedRegion=null;
  // superfície: relevo, brilho do sol na água, terminador com luzes de cidades e borda atmosférica
  const terra = new THREE.ShaderMaterial({ uniforms: { tA: { value: null }, tR: { value: null }, tM:{value:null}, hd:{value:0}, t: tempo, sol, oni: { value: 0 } }, vertexShader: VSG, fragmentShader: `uniform sampler2D tA, tR, tM; uniform float t, oni, hd; uniform vec3 sol; varying vec2 u; varying vec3 n, v, w;
    void main(){ vec4 a = texture2D(tA, u), r = texture2D(tR, u), mp=texture2D(tM,u); a.a=mix(a.a,mp.r,hd); vec3 c = a.rgb * a.rgb, W = normalize(w), L = normalize(cross(vec3(0., 1., 0.), W) + 1e-5), N = cross(W, L), nw = normalize(W + (L * (r.r - .5) + N * (r.g - .5)) * 1.5 * (1. - a.a)*(1.-hd));
      float s = dot(W, sol), d = max(0., dot(nw, sol)), dia = smoothstep(-.12, .22, s), nv = max(0., dot(normalize(n), normalize(v))); vec3 V = normalize(cameraPosition - W), H = normalize(V + sol);
      float nuv = texture2D(tR, u + vec2(t * .0011 + .004, .004)).a; vec3 k = c * (d * mix(1.3,1.03,hd) * (1. - nuv * mix(.5,.18,hd)) + mix(.05,.17,hd) + .07 * vec3(.45, .7, 1.4)); k += a.a * vec3(1., .86, .62) * pow(max(0., dot(W, H)), 160.) * mix(.55,.32,hd) * dia; k += vec3(1., .66, .3) * mix(r.b,mp.g,hd) * (1. - dia) * 1.4;
      // língua de água quente (El Niño) ou fria (La Niña) no Pacífico equatorial
      float lo = mod(u.x * 360. + 180., 360.), la = (u.y - .5) * 180. + 1.4 * sin(lo * .11 + t * .12) + .8 * sin(lo * .29 - t * .2), cen = smoothstep(165., 235., lo), lg = mix(3.5, 7.5, cen), m = exp(-la * la / (lg * lg)) * smoothstep(158., 215., lo) * (1. - smoothstep(279., 288., lo)) * a.a; m += .55 * a.a * exp(-pow((lo - 279.) / 5., 2.)) * (1. - smoothstep(6., 22., abs(la + 6.)));
      float rug = texture2D(tR, u * vec2(3., 5.) + vec2(t * .002, 0.)).a; float f = clamp(m * min(1.2, abs(oni) / 2.2) * (1.06 - .42 * rug), 0., 1.); vec3 cor = oni > 0. ? mix(vec3(.95, .42, .06), vec3(1., .1, .03), smoothstep(.45, 1., f)) : mix(vec3(.1, .5, .95), vec3(.25, .2, 1.), smoothstep(.45, 1., f)); k = mix(k, cor * (.3 + .55 * dia), smoothstep(.04, .95, f) * .76);
      k += vec3(.26, .56, 1.) * pow(clamp(1. - nv, 0., 1.), 3.6) * (.1 + .6 * dia); gl_FragColor = vec4(k, 1.);
      #include <colorspace_fragment>
    }` });
  g.add(new THREE.Mesh(new THREE.SphereGeometry(1, 160, 96), terra));
  const nuvens = new THREE.Mesh(new THREE.SphereGeometry(1.011, 80, 48), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { tR: terra.uniforms.tR, t: tempo, sol }, vertexShader: VSG, fragmentShader: 'uniform sampler2D tR; uniform float t; uniform vec3 sol; varying vec2 u; varying vec3 n, v, w; void main(){ float a = texture2D(tR, u + vec2(t * .0011, 0.)).a, d = smoothstep(-.2, .5, dot(normalize(w), sol)); gl_FragColor = vec4(mix(vec3(.05, .08, .15), vec3(.95, .97, 1.), d), a * (.045 + .27 * d));\n#include <colorspace_fragment>\n}' })); g.add(nuvens);
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(1.13, 64, 40), new THREE.ShaderMaterial({ transparent: true, side: THREE.BackSide, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { sol }, vertexShader: VSG, fragmentShader: 'uniform vec3 sol; varying vec2 u; varying vec3 n, v, w; void main(){ float b = max(0., -dot(normalize(n), normalize(v))), i = pow(smoothstep(0., .47, b), 2.6), d = .3 + .7 * smoothstep(-.4, .5, dot(normalize(w), sol)); gl_FragColor = vec4(vec3(.22, .5, 1.) * i * d * .5, 1.); }' })));
  // estrelas em dois tamanhos
  for (const [qt, tam, op] of [[1500, 1.1, .5], [260, 2, .85]]) { const p = [], c = []; for (let i = 0; i < qt; i++) { const y = Math.random() * 2 - 1, a = Math.random() * 6.283, r = Math.sqrt(1 - y * y), q = .4 + Math.random() * .6, f = Math.random(); p.push(Math.cos(a) * r * 40, y * 40, Math.sin(a) * r * 40); c.push(q * (.8 + f * .2), q * .9, q * (1.1 - f * .25)); } const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); e.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); scene.add(new THREE.Points(e, new THREE.PointsMaterial({ size: tam, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: op, depthWrite: false }))); }
  const markers = new THREE.Group(), routes = new THREE.Group(); g.add(markers, routes);
  const mares = MARES.map(m => ({ ...m, c: new SurfaceCurve(m.p.map(([la, lo]) => ll2v(la, lo, 1.006)),1.006), fl: 1 })), frota = []; mares.forEach((m, i) => { for (let j = 0; j < m.n; j++) frota.push({ i, j, t: j / m.n + Math.random() * .03, d: j % 2 ? 1 : -1 }); });
  const navios = new THREE.InstancedMesh(new THREE.BoxGeometry(.0055, .0045, .019), new THREE.MeshBasicMaterial({ toneMapped: false }), frota.length); navios.frustumCulled = false; navios.raycast = () => {}; g.add(navios); let aperto = {}, diaV = -1, tR = 0;
  let pickables = [], labels = [], ondas = [];
  const lab = document.createElement('div'); lab.className='globe-labels'; lab.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2;display:none;'; document.body.appendChild(lab);
  const credit=document.createElement('div');credit.className='globe-credit';credit.textContent='Carregando mapa…';
  const loader=new THREE.TextureLoader(),maps=mapLoader({load:url=>loader.loadAsync(url),anisotropy:renderer.capabilities.getMaxAnisotropy(),apply:(color,mask,size)=>{terra.uniforms.tA.value=color;terra.uniforms.tM.value=mask;terra.uniforms.hd.value=1;credit.textContent='Natural Earth · 1:50m · limites de facto · '+(size>=4096?'4K':'HD');},fail:has=>{if(!has)credit.textContent='Mapa simplificado · base detalhada indisponível';}});
  function prepareMap(){if(!pronto){const [color,effects]=texturasTerra(512);terra.uniforms.tA.value=color;terra.uniforms.tM.value=color;terra.uniforms.tR.value=effects;pronto=true;}void maps.select(detail);}

  function refresh() {
    const S = getS(); visible=true;prepareMap(); for (const q of [markers, routes]) { q.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); q.clear(); } pickables = []; lab.innerHTML = '';lab.appendChild(credit); labels = [];
    const hub = ll2v(HUB.lat, HUB.lon, 1.002), an = oni(S), fa = fase(an); terra.uniforms.oni.value = Math.abs(an) < .5 ? 0 : an; if (fa.k) { const e = document.createElement('div'); e.className = 'lbl' + (Math.abs(an) >= 1.5 ? ' alert' : ''); e.textContent = `${fa.n} ${fa.f}: ${an > 0 ? '+' : '−'}${Math.abs(an).toFixed(1).replace('.', ',')} °C`; lab.appendChild(e); labels.push({ el:e,p:ll2v(0,-138,1.004),priority:4 }); }
    for (const [k, R] of Object.entries(REGIONS)) {
      const p = ll2v(R.lat, R.lon, 1.003), sites = S.sites.filter(s => s.region === k), mw = sites.reduce((a, s) => a + s.live.it, 0) / 1000, soc = S.society[k], mood = Object.values(soc.groups).reduce((a, q) => a + q.v, 0) / 6;
      const col = new THREE.Color().setHSL(mood / 100 * .33, .8, .55), dot = new THREE.Mesh(new THREE.SphereGeometry(.014, 20, 14), new THREE.MeshBasicMaterial({ color: col, toneMapped: false })); dot.position.copy(p); dot.userData.pick = { kind: 'region', id: k }; markers.add(dot); pickables.push(dot);const pin=new THREE.Mesh(new THREE.RingGeometry(.0165,.019,32),new THREE.MeshBasicMaterial({color:0xeef7ff,side:THREE.DoubleSide,toneMapped:false}));pin.position.copy(ll2v(R.lat,R.lon,1.005));pin.lookAt(pin.position.clone().multiplyScalar(2));markers.add(pin);
      const ring = new THREE.Mesh(new THREE.RingGeometry(.03, .036, 32), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .6, side: THREE.DoubleSide, toneMapped: false })); ring.position.copy(p); ring.lookAt(p.clone().multiplyScalar(2)); ring.userData.pulse = soc.protests.length ? 1 : 0; markers.add(ring);
      for (const [i, s] of sites.entries()) { const h = .04 + Math.min(.4, (s.type === 'datacenter' ? .06 : .02) + s.live.it / 2500); const b = new THREE.Mesh(new THREE.CylinderGeometry(.007, .011, h, 8), new THREE.MeshBasicMaterial({ color: s.type === 'datacenter' ? 0xf2b35d : 0x7ec8e3, toneMapped: false })); const pp = ll2v(R.lat + i * 1.5, R.lon + i * 1.5, 1 + h / 2); b.position.copy(pp); b.lookAt(0, 0, 0); b.rotateX(Math.PI / 2); b.userData.pick = { kind: 'site', id: s.id }; markers.add(b); pickables.push(b); }
      // rota do polo de semicondutores até a região
      const mid = hub.clone().add(p).multiplyScalar(.5), d = hub.distanceTo(p); mid.normalize().multiplyScalar(1 + d * .35); const curve = new THREE.QuadraticBezierCurve3(hub, mid, p);
      const fr = idx(S, 'frete', k), cm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(fr > 1.25 ? 0xff7050 : fr > 1.08 ? 0xffc15e : 0x5aa0ff) }, o: { value: sites.length ? 1 : .4 }, t: tempo, k: { value: 5 + d * 7 } }, vertexShader: 'varying float x; void main(){ x = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform vec3 c; uniform float o, t, k; varying float x; void main(){ float p = fract(x * k - t * .55); gl_FragColor = vec4(c * (.45 + 1.5 * smoothstep(.55, .95, p) * smoothstep(1., .97, p)), o * smoothstep(0., .04, x) * smoothstep(1., .96, x));\n#include <colorspace_fragment>\n}' }), line = new THREE.Mesh(new THREE.TubeGeometry(curve, 56, sites.length ? .0036 : .0022, 5), cm); routes.add(line);
      const el = document.createElement('div'); el.className = 'lbl'; el.innerHTML = `${R.n}${sites.length ? ` · <b>${sites.length}</b>` : ''}${mw > .01 ? ` · ${(mw * 1000).toFixed(0)} kW` : ''}${estagio(S, k) ? ` · água ${nivel(S, k).toFixed(0)}%` : ''}${soc.protests.length ? ' · protesto' : ''}`; if (estagio(S, k) > 1) el.classList.add('alert'); lab.appendChild(el);
      // anel do manancial e pulso de acontecimento regional
      const ag = nivel(S, k) / 100, an = new THREE.Mesh(new THREE.RingGeometry(.041, .046, 40, 1, Math.PI / 2, -Math.max(.02, ag) * Math.PI * 2), new THREE.MeshBasicMaterial({ color: [0x4ab4ff, 0xf3c26b, 0xff8a50, 0xff4040][estagio(S, k)], side: THREE.DoubleSide, toneMapped: false })); an.position.copy(p); an.lookAt(p.clone().multiplyScalar(2)); markers.add(an);
      const te = S.events.find(e => e.clima && e.region === k && envelope(S, e) > .1); if (te) { el.append(` · ${TEMPO[te.clima]}`); const gi = te.clima === 'tempestade' || te.clima === 'enchente' || te.clima === 'chuva', nu = new THREE.Mesh(new THREE.CircleGeometry(gi ? .12 : .15, 40), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: tempo, gi: { value: gi ? 1 : 0 }, c: { value: new THREE.Color({ calor: 0xff5a2a, seca: 0xd98a3a, neve: 0xe8f2ff, areia: 0xd9a860, fumaca: 0x8a7a6e }[te.clima] || 0xf2f6ff) } }, vertexShader: 'varying vec2 p; void main(){ p = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform float t, gi; uniform vec3 c; varying vec2 p; void main(){ float r = length(p), a = atan(p.y, p.x), b = .5 + .5 * sin(a * 2. + log(r + .06) * 5.5 + t * 1.6), e = b * smoothstep(.07, .16, r) * (1. - smoothstep(.45, 1., r)) + .5 * (1. - smoothstep(.1, .5, r)) * smoothstep(.06, .12, r), n = (1. - smoothstep(.1, 1., r)) * (.55 + .12 * sin(t * 1.4 + r * 9.)); gl_FragColor = vec4(c, mix(n, e, gi) * .9);\n#include <colorspace_fragment>\n }' })); nu.position.copy(ll2v(R.lat, R.lon, 1.0135)); nu.lookAt(nu.position.clone().multiplyScalar(2)); nu.renderOrder = 3; markers.add(nu); }
      if (S.events.some(e => e.region === k && day(S) - e.d0 < 25)) { const pu = new THREE.Mesh(new THREE.RingGeometry(.055, .06, 40), new THREE.MeshBasicMaterial({ color: 0xffc15e, transparent: true, side: THREE.DoubleSide, toneMapped: false })); pu.position.copy(p); pu.lookAt(p.clone().multiplyScalar(2)); pu.userData.onda = 1; markers.add(pu); } labels.push({ el, p, key:k, priority:sites.length?6:3 });
    }
    // passagens estratégicas: cor e pulso conforme o aperto; corredores marítimos e frota acompanham
    aperto = rotas(S); diaV = day(S); ondas = []; for (const k in ROTAS) { const O = ROTAS[k], x = aperto[k], p = ll2v(O.lat, O.lon, 1.0045), c = x > .5 ? 0xff4040 : x > .12 ? 0xffb050 : 0x8fb0c8, m = new THREE.Mesh(new THREE.RingGeometry(.016, .025, 4), new THREE.MeshBasicMaterial({ color: c, transparent: true, side: THREE.DoubleSide, toneMapped: false })); m.position.copy(p); m.lookAt(p.clone().multiplyScalar(2)); if (x > .12) { m.userData.onda = 1; } markers.add(m); if (x <= .12) continue; const e = document.createElement('div'); e.className = 'lbl' + (x > .5 ? ' alert' : ''); e.textContent = `${O.n}: ${Math.round(x * 100)}% de aperto`; lab.appendChild(e); labels.push({ el: e, p,priority:4 }); }
    for (const m of mares) { m.fl = m.desvio ? .22 + .78 * aperto[m.desvio] : m.pas.reduce((a, k) => a * (1 - aperto[k] * .93), 1); const x = m.desvio ? 0 : Math.max(0, ...m.pas.map(k => aperto[k])), tb = new THREE.Mesh(new THREE.TubeGeometry(m.c, 90, .0013, 4), new THREE.MeshBasicMaterial({ color: x > .5 ? 0xff5a4a : x > .12 ? 0xffb96a : 0x6fa8c8, transparent: true, opacity: m.desvio ? .1 + .5 * aperto[m.desvio] : .42, depthWrite: false })); routes.add(tb); }
    const hb = document.createElement('div'); hb.className = 'lbl'; hb.textContent = HUB.n; lab.appendChild(hb); labels.push({ el: hb, p: hub, priority:1 });
  }
  const v = new THREE.Vector3(), ray = new THREE.Raycaster(), nv = new THREE.Vector3(), ntg = new THREE.Vector3(), nb = new THREE.Object3D();
  return {
    camera, refresh,
    resize(w,h,quality='medio',dpr=1){camera.aspect=w/h;camera.updateProjectionMatrix();detail=globeMapDetail(w,h,dpr,quality,renderer.capabilities.maxTextureSize,globalThis.navigator?.deviceMemory??4);for(const l of labels)l.w=0;if(visible)prepareMap();},
    frame(dt, t) { ctl.enabled = true; ctl.autoRotate = dt > 0; ctl.update(); tempo.value = t; const solar=subsolarPoint(getS()); sol.value.copy(ll2v(solar.lat,solar.lon)); markers.children.forEach(o => { if (o.userData.pulse) o.scale.setScalar(1 + Math.sin(t * 4) * .4); }); for (const o of markers.children) if (o.userData.onda) { const q = (t * .8) % 1; o.scale.setScalar(1 + q * 1.3); o.material.opacity = 1 - q * .85; }
      frota.forEach((n, i) => { const m = mares[n.i]; n.t = (n.t + dt * .011 * n.d * (.5 + m.fl * .5) + 1) % 1; const vivo = n.j < Math.round(m.n * m.fl); m.c.getPointAt(n.t, nv); m.c.getTangentAt(n.t, ntg).multiplyScalar(n.d); nb.position.copy(nv); nb.up.copy(nv).normalize(); nb.lookAt(ntg.add(nv)); nb.scale.setScalar(vivo ? 1 : .0001); nb.updateMatrix(); navios.setMatrixAt(i, nb.matrix); }); navios.instanceMatrix.needsUpdate = true;
      if (t - tR > 3) { tR = t; if (day(getS()) !== diaV) refresh(); } renderer.render(scene, camera);
      lab.style.display='';const rect=renderer.domElement.getBoundingClientRect(),entries=[];
      for(const [i,l] of labels.entries()){
       v.copy(l.p).applyMatrix4(g.matrixWorld);
       if(!visibleGlobePoint(v,camera.position)){l.el.style.visibility='hidden';continue;}
       v.project(camera);if(v.z>1||Math.abs(v.x)>1||Math.abs(v.y)>1){l.el.style.visibility='hidden';continue;}
       if(!l.w){l.w=l.el.offsetWidth||80;l.h=l.el.offsetHeight||22;}
       entries.push({id:i,x:(v.x+1)*rect.width/2,y:(1-v.y)*rect.height/2,w:l.w,h:l.h,priority:l.key===selectedRegion?20:l.priority,last:l.last});
      }
      const positions=new Map(placeGlobeLabels(entries,rect.width,rect.height).map(x=>[x.id,x]));
      for(const [i,l] of labels.entries()){const p=positions.get(i);l.el.style.visibility=p?'visible':'hidden';if(p){l.last=p.choice;l.el.style.left=(rect.left+p.x)+'px';l.el.style.top=(rect.top+p.y)+'px';}}
    },
    hide(){visible=false;ctl.enabled=false;lab.style.display='none';},
    pick(p){ray.setFromCamera(p,camera);const surface=ray.ray.intersectSphere(new THREE.Sphere(new THREE.Vector3(),1),new THREE.Vector3());const h=ray.intersectObjects(pickables).find(hit=>!surface||hit.distance<=surface.distanceTo(ray.ray.origin)+.008);if(!h)return null;const result=h.object.userData.pick;if(result.kind==='region')selectedRegion=result.id;return result;},
  };
}
