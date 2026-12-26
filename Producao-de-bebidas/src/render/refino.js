// Acabamento comum a todas as peças: quinas arredondadas, círculos lisos e micro-relevo dos materiais.
// Entra em malha() e material() (temas.js), então vale para qualquer modelo sem mudar o código dele.
import * as THREE from '../../vendor/three.module.js';

// ---------------- geometria ----------------
const MADEIRA = /^madeira/;
/** Superfícies que se encostam em outras (paredes, pisos) ou que são líquido e vidro mantêm a quina viva. */
const SEM_QUINA = /^(parede|azulejoSalao|piso|pisoLab|solo|soloLeira|grama|saibro|passeio|reboco|pedraVinicola|cimento|azulejoLab|liquido|mel|vidro|vapor|co2|espuma|led|folha|papel|corte)/;
const semente = (a, b, c) => Math.abs(Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453) % 1;

/** Cantos de cada face da caixa, na ordem do BoxGeometry: [eixo normal, sentido, eixo u, sentido u, sentido v, eixo v]. */
const FACES = [[0, 1, 2, -1, -1, 1], [0, -1, 2, 1, -1, 1], [1, 1, 0, 1, 1, 2], [1, -1, 0, 1, -1, 2], [2, 1, 0, 1, -1, 1], [2, -1, 0, -1, -1, 1]];

const intacta = (geo, x, y, z) => {
  const p = geo.attributes.position, uv = geo.attributes.uv, perto = (a, b) => Math.abs(a - b) < 1e-5 * Math.max(1, Math.abs(b));
  return perto(p.getX(0), x) && perto(p.getY(0), y) && perto(p.getZ(0), z) && uv && uv.getX(0) === 0 && uv.getY(0) === 1;
};

function chanfrarCaixa(geo, chave) {
  const { width: w, height: h, depth: d, widthSegments: a = 1, heightSegments: b = 1, depthSegments: c = 1 } = geo.parameters;
  const dim = [w, h, d], menor = Math.min(w, h, d), maior = Math.max(w, h, d);
  if (a * b * c !== 1 || maior > 3.2 || menor < .0012 || !intacta(geo, w / 2, h / 2, d / 2) || geo.attributes.position.getY(23) !== -h / 2) return geo;
  const r = Math.min(menor * .24, .006 + maior * .022, .03);
  const p = geo.attributes.position.array, uv = geo.attributes.uv.array, cantos = new Map(), indice = Array.from(geo.index.array);
  // As 24 vértices continuam lá: cada face encolhe pela quina, e tiras ligam faces vizinhas.
  // Como as normais são as das faces, a luz corre pela tira e a quina parece torneada.
  for (let i = 0; i < 24; i++) {
    const eixo = FACES[i >> 2][0], sinais = [0, 1, 2].map((k) => (p[i * 3 + k] >= 0 ? 1 : -1));
    cantos.set(`${eixo}|${sinais.join()}`, i);
    for (let k = 0; k < 3; k++) if (k !== eixo) p[i * 3 + k] -= sinais[k] * r;
  }
  const v = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), o = new THREE.Vector3();
  const tri = (i, j, k) => {
    o.fromArray(p, i * 3); e1.fromArray(p, j * 3).sub(o); e2.fromArray(p, k * 3).sub(o);
    // O sentido certo é o que aponta para fora do centro da caixa.
    if (v.crossVectors(e1, e2).dot(o) >= 0) indice.push(i, j, k); else indice.push(i, k, j);
  };
  const at = (eixo, s) => cantos.get(`${eixo}|${s.join()}`);
  for (let livre = 0; livre < 3; livre++) {
    const [x, y] = [0, 1, 2].filter((k) => k !== livre);
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
      const s1 = [0, 0, 0], s2 = [0, 0, 0];
      s1[x] = s2[x] = sx; s1[y] = s2[y] = sy; s1[livre] = -1; s2[livre] = 1;
      tri(at(x, s1), at(x, s2), at(y, s1)); tri(at(x, s2), at(y, s2), at(y, s1));
    }
  }
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) tri(at(0, [sx, sy, sz]), at(1, [sx, sy, sz]), at(2, [sx, sy, sz]));
  if (MADEIRA.test(chave)) veioDaCaixa(uv, dim);
  else if (chave === 'tijolo') for (let i = 0; i < 24; i++) { uv[i * 2] *= dim[FACES[i >> 2][2]] / 2.8; uv[i * 2 + 1] *= dim[FACES[i >> 2][5]] / 1.1; }
  geo.setIndex(indice);
  geo.clearGroups();
  return geo;
}

/** O veio corre no comprimento da tábua, na escala real, e cada peça sai de um ponto diferente do tronco. */
function veioDaCaixa(uv, dim) {
  const s = semente(...dim), t = semente(dim[2], dim[0], dim[1]);
  for (let i = 0; i < 24; i++) {
    const [, , eu, , , ev] = FACES[i >> 2], lu = dim[eu], lv = dim[ev], u = uv[i * 2], v = uv[i * 2 + 1];
    if (lu >= lv) { uv[i * 2] = s + u * lu * .55; uv[i * 2 + 1] = t + v * lv * 1.1; } else { uv[i * 2] = s + v * lv * .55; uv[i * 2 + 1] = t + u * lu * 1.1; }
  }
}

function tornearCilindro(geo, chave) {
  const { radiusTop: rt, radiusBottom: rb, height: h, radialSegments: n, heightSegments: hs = 1, openEnded, thetaStart: t0 = 0, thetaLength: tl = Math.PI * 2 } = geo.parameters;
  const maior = Math.max(rt, rb), tijolo = chave === 'tijolo';
  if (hs !== 1 || openEnded || t0 !== 0 || Math.abs(tl - Math.PI * 2) > 1e-6 || n < 8 || rt <= 0 || rb <= 0 || h < .0015 || maior < .002 || !intacta(geo, 0, h / 2, rt)) return geo;
  const seg = n < 10 && maior < .06 ? n : Math.max(n, maior > .3 ? 40 : maior > .1 ? 28 : maior > .035 ? 20 : 14);
  const b = Math.min(h * .22, Math.min(rt, rb) * .2, .004 + maior * .035, .022), pos = [], nor = [], uv = [], ind = [], inc = (rb - rt) / h;
  const madeira = MADEIRA.test(chave), s = madeira ? semente(rt, h, rb) : 0;
  const anel = (y, r, ny, vv) => {
    const inicio = pos.length / 3;
    for (let i = 0; i <= seg; i++) {
      const a = i / seg * Math.PI * 2, x = Math.sin(a), z = Math.cos(a);
      pos.push(x * r, y, z * r);
      if (ny) nor.push(0, ny, 0); else { const l = Math.hypot(1, inc); nor.push(x / l, inc / l, z / l); }
      if (ny) uv.push(x * .5 + .5, z * .5 * ny + .5); else if (madeira) uv.push(s + vv * h * .55, s + i / seg * maior * 6.9); else if (tijolo) uv.push(i / seg * Math.max(1, Math.round(maior * 6.283 / .93)) / 3, vv * h / 1.1); else uv.push(i / seg, vv);
    }
    return inicio;
  };
  const faixa = (p, q) => { for (let i = 0; i < seg; i++) ind.push(p + i, q + i, p + i + 1, q + i, q + i + 1, p + i + 1); };
  const tampaC = anel(h / 2, rt - b, 1), ladoC = anel(h / 2 - b, rt - (rt - rb) * b / h, 0, 1), ladoB = anel(-h / 2 + b, rb + (rt - rb) * b / h, 0, 0), tampaB = anel(-h / 2, rb - b, -1);
  faixa(tampaC, ladoC); faixa(ladoC, ladoB); faixa(ladoB, tampaB);
  for (const [ini, y, ny] of [[tampaC, h / 2, 1], [tampaB, -h / 2, -1]]) {
    const c = pos.length / 3;
    pos.push(0, y, 0); nor.push(0, ny, 0); uv.push(.5, .5);
    for (let i = 0; i < seg; i++) if (ny > 0) ind.push(c, ini + i, ini + i + 1); else ind.push(c, ini + i + 1, ini + i);
  }
  const nova = new THREE.BufferGeometry();
  nova.name = geo.name;
  nova.userData = geo.userData;
  nova.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  nova.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  nova.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  nova.setIndex(ind);
  geo.dispose();
  return nova;
}

/** Devolve a geometria com acabamento. Formas já transformadas, abertas ou subdivididas passam como vieram. */
export function refinarGeometria(geo, chave) {
  if (!geo?.parameters || typeof chave !== 'string' || SEM_QUINA.test(chave)) return geo;
  if (geo.type === 'BoxGeometry') return chanfrarCaixa(geo, chave);
  if (geo.type === 'CylinderGeometry') return tornearCilindro(geo, chave);
  return geo;
}

/**
 * Une as malhas paradas de um cenário em uma por material. Só para peças que nunca se movem nem são clicadas:
 * a hierarquia delas some, e a placa de vídeo recebe poucas chamadas.
 */
export function fundirPorMaterial(raiz) {
  raiz.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(raiz.matrixWorld).invert(), m4 = new THREE.Matrix4(), n3 = new THREE.Matrix3(), v = new THREE.Vector3(), lotes = new Map();
  raiz.traverse((o) => {
    const g = o.geometry;
    if (!o.isMesh || o.isInstancedMesh || Array.isArray(o.material) || !g.attributes.normal || !g.attributes.uv || o.userData.solto) return;
    const k = [o.material.uuid, o.castShadow, o.receiveShadow, o.renderOrder, !!g.attributes.color, !!o.userData.casca, !!o.userData.ignorarRaio,
      o.userData.neveSuperficie, o.userData.interacao?.id, o.userData.clique?.maquina, o.userData.clique?.controle].join('|');
    if (!lotes.has(k)) lotes.set(k, []);
    lotes.get(k).push(o);
  });
  for (const objs of lotes.values()) {
    if (objs.length < 2) continue;
    const pos = [], nor = [], uv = [], cor = [], ind = [], base = objs[0];
    for (const o of objs) {
      const { position: p, normal: n, uv: t, color: c } = o.geometry.attributes, ini = pos.length / 3, idx = o.geometry.index;
      m4.multiplyMatrices(inv, o.matrixWorld);
      n3.getNormalMatrix(m4);
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i).applyMatrix4(m4); pos.push(v.x, v.y, v.z);
        v.fromBufferAttribute(n, i).applyMatrix3(n3).normalize(); nor.push(v.x, v.y, v.z);
        uv.push(t.getX(i), t.getY(i));
        if (c) cor.push(c.getX(i), c.getY(i), c.getZ(i));
      }
      const total = idx ? idx.count : p.count, inverso = m4.determinant() < 0;
      for (let i = 0; i < total; i += 3) {
        const [a, b, d] = [0, 1, 2].map((k) => ini + (idx ? idx.getX(i + k) : i + k));
        if (inverso) ind.push(a, d, b); else ind.push(a, b, d);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    if (cor.length) geo.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
    geo.setIndex(ind);
    const junta = new THREE.Mesh(geo, base.material);
    Object.assign(junta, { castShadow: base.castShadow, receiveShadow: base.receiveShadow, renderOrder: base.renderOrder });
    junta.userData = { ...base.userData };
    raiz.add(junta);
    for (const o of objs) { o.geometry.dispose(); o.removeFromParent(); }
  }
  return raiz;
}

// ---------------- micro-relevo ----------------
const LADO = 256;
const mod = (a, n) => ((a % n) + n) % n;
const acaso = (x, y, s) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 1274126177); h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
/** Ruído suave que se repete sem emenda (px, py = período em células). */
function ruido(x, y, px, py, s) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = acaso(mod(xi, px), mod(yi, py), s), b = acaso(mod(xi + 1, px), mod(yi, py), s), c = acaso(mod(xi, px), mod(yi + 1, py), s), d = acaso(mod(xi + 1, px), mod(yi + 1, py), s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const fbm = (u, v, fx, fy, s, oitavas = 4) => { let t = 0, a = .5, soma = 0; for (let k = 0; k < oitavas; k++) { t += ruido(u * fx, v * fy, fx, fy, s + k) * a; soma += a; a *= .5; fx *= 2; fy *= 2; } return t / soma; };

/** Cada relevo devolve [altura, aspereza, tom], todos perto de 0,5 quando neutros. */
const RELEVOS = {
  escovado: (u, v) => { const f = fbm(u, v, 3, 96, 11, 2), g = ruido(u * 14, v * 128, 14, 128, 5), m = fbm(u, v, 4, 4, 31, 3); return [f * .6 + g * .4, .36 + f * .2 + m * .28, .47 + m * .06]; },
  fundido: (u, v) => { const f = fbm(u, v, 22, 22, 3, 3), m = fbm(u, v, 5, 5, 17, 3); return [f, .32 + m * .38, .42 + m * .16]; },
  polido: (u, v) => { const m = fbm(u, v, 5, 5, 41, 3), r = ruido(u * 90, v * 9, 90, 9, 7); return [m * .8 + r * .2, .3 + m * .42, .45 + m * .1]; },
  pintura: (u, v) => { const f = fbm(u, v, 26, 26, 23, 2), m = fbm(u, v, 4, 4, 9, 3); return [f, .38 + m * .26, .46 + m * .08]; },
  granulado: (u, v) => { const f = ruido(u * 64, v * 64, 64, 64, 13) * .6 + ruido(u * 128, v * 128, 128, 128, 29) * .4; return [f, .45 + f * .1, .48 + f * .04]; },
  trama: (u, v) => {
    const n = 32, x = u * n, y = v * n, par = (Math.floor(x) + Math.floor(y)) & 1, fx = x % 1, fy = y % 1;
    const fio = par ? Math.sin(fy * Math.PI) * (.75 + .25 * Math.sin(fx * Math.PI)) : Math.sin(fx * Math.PI) * (.75 + .25 * Math.sin(fy * Math.PI)), m = fbm(u, v, 6, 6, 19, 3);
    return [fio * .85 + ruido(u * 128, v * 128, 128, 128, 2) * .15, .5, .36 + fio * .14 + m * .14];
  },
  veio: (u, v) => { const o = fbm(u, v, 3, 14, 37, 3), f = ruido(u * 10, (v + o * .06) * 90, 10, 90, 3), p = Math.pow(ruido(u * 24, v * 128, 24, 128, 8), 3); return [f * .7 - p * .5 + .25, .42 + f * .16, .4 + f * .14 + o * .06]; },
  // Os três abaixo acompanham o desenho das texturas de temas.js e usam as mesmas UVs.
  martelado: (u, v) => {
    const px = u * 512, py = (1 - v) * 512; let perto = 9;
    const linha = Math.floor(py / 32);
    for (let j = linha - 1; j <= linha + 1; j++) {
      const y = mod(j, 16) * 32, off = mod(j, 2) * 16, col = Math.floor((px - off) / 32);
      for (let i = col - 1; i <= col + 1; i++) {
        const x = mod(i, 16) * 32, cx = i * 32 + off + ((x * 7 + y * 13) % 7) - 3, cy = j * 32 + ((x * 11 + y * 5) % 7) - 3;
        perto = Math.min(perto, Math.hypot(px - cx, py - cy) / 21);
      }
    }
    return [Math.min(1, perto * perto), .34 + fbm(u, v, 6, 6, 3, 3) * .3, .46 + fbm(u, v, 5, 5, 71, 3) * .08];
  },
  tijolos: (u, v) => {
    const y = (1 - v) * 8, l = Math.floor(y), x = u * 4 - (l % 2) * .5, fx = mod(x, 1), fy = y - l, b = Math.min(fx, 1 - fx) * 1.0, c = Math.min(fy, 1 - fy) * .5;
    const borda = Math.min(1, Math.max(0, (Math.min(b, c) - .022) / .03)), g = fbm(u, v, 40, 40, 5, 3);
    return [borda * .7 + g * .3, .5, .4 + g * .2];
  },
  azulejos: (u, v) => {
    const y = (1 - v) * 8, l = Math.floor(y), x = u * 4 - (l % 2) * .5, fx = mod(x, 1), fy = y - l, b = Math.min(fx, 1 - fx), c = Math.min(fy, 1 - fy) * .5;
    return [Math.min(1, Math.max(0, (Math.min(b, c) - .008) / .02)), .4 + fbm(u, v, 5, 5, 5, 3) * .2, .5];
  },
  reboco: (u, v) => { const f = fbm(u, v, 18, 18, 53, 4), m = fbm(u, v, 3, 3, 61, 4); return [f * .7 + m * .3, .46 + m * .08, .38 + m * .24]; },
};

const texturas = new Map();
function texturaRelevo(tipo) {
  if (texturas.has(tipo)) return texturas.get(tipo);
  const fn = RELEVOS[tipo], altura = new Float32Array(LADO * LADO), dados = new Uint8Array(LADO * LADO * 4);
  for (let y = 0; y < LADO; y++) for (let x = 0; x < LADO; x++) {
    const i = y * LADO + x, [a, r, t] = fn(x / LADO, y / LADO);
    altura[i] = a;
    dados[i * 4 + 2] = Math.max(0, Math.min(255, r * 255));
    dados[i * 4 + 3] = Math.max(0, Math.min(255, t * 255));
  }
  for (let y = 0; y < LADO; y++) for (let x = 0; x < LADO; x++) {
    const i = y * LADO + x, dx = altura[y * LADO + mod(x + 1, LADO)] - altura[y * LADO + mod(x - 1, LADO)], dy = altura[mod(y + 1, LADO) * LADO + x] - altura[mod(y - 1, LADO) * LADO + x];
    dados[i * 4] = Math.max(0, Math.min(255, 127.5 - dx * 255));
    dados[i * 4 + 1] = Math.max(0, Math.min(255, 127.5 - dy * 255));
  }
  const t = new THREE.DataTexture(dados, LADO, LADO, THREE.RGBAFormat);
  t.name = `relevo ${tipo}`;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  texturas.set(tipo, t);
  return t;
}

/** Papel do material → [relevo, repetições por metro, força da normal, variação de brilho, variação de tom]. */
const ACABAMENTOS = {
  inox: ['escovado', 5, .075, .55, .3], inoxEscovado: ['escovado', 4, .13, .7, .3], inoxEscuro: ['fundido', 5, .1, .7, .5], aluminio: ['escovado', 6, .1, .6, .3],
  cobre: ['polido', 4, .22, .9, .8], cobrePolido: ['polido', 4, .14, .8, .5], cobreMartelado: ['martelado', 1, .5, .6, .5, true], latao: ['polido', 9, .2, .9, .8], ouro: ['polido', 9, .14, .7, .4],
  ferro: ['fundido', 9, .5, .9, 1], pintura: ['pintura', 5, .16, .8, .5], pinturaVerde: ['pintura', 5, .16, .8, .6], pinturaVermelha: ['pintura', 5, .16, .8, .5], pinturaAmarela: ['pintura', 5, .16, .8, .5],
  borracha: ['granulado', 9, .35, .5, .5], borrachaVermelha: ['granulado', 9, .35, .5, .5], tecido: ['trama', 9, .75, .2, 1], plastico: ['granulado', 7, .12, .5, .3], plasticoEscuro: ['granulado', 7, .18, .6, .4],
  plasticoAzul: ['granulado', 7, .12, .5, .3], plasticoVermelho: ['granulado', 7, .12, .5, .3], plasticoAmarelo: ['granulado', 7, .12, .5, .3], cortica: ['fundido', 12, .8, .3, 1.4],
  tijolo: ['tijolos', 1, 1, .3, .7, true], azulejoLab: ['azulejos', 1, .7, .8, .2, true], cimento: ['reboco', 1.2, .7, .5, 1], parede: ['reboco', .8, .3, .3, .22], piso: ['reboco', .55, .22, .9, .7], palha: ['veio', 5, .6, .3, 1], pisoSalao: ['polido', .8, .05, .7, .3], paredeSalao: ['reboco', .5, .42, .3, .6], pedraSalao: ['reboco', 1.6, .8, .4, 1.1], azulejoSalao: ['azulejos', 1, .8, .9, .7, 'sempre'], casca: ['reboco', 5, .9, .2, 1],
  madeira: ['veio', 1.6, .45, .9, .8, true], madeiraClara: ['veio', 1.6, .4, .9, .6, true], levedura: ['granulado', 8, .8, .2, 1], carvao: ['fundido', 9, 1, .4, 1], colmo: ['veio', 6, .3, .5, .5],
};

const FRAG_COMUM = `
uniform sampler2D relevoMapa;
uniform vec4 relevoCfg;
varying vec3 vRelevoP;
varying vec3 vRelevoN;
varying vec2 vRelevoUv;
`;
const FRAG_LER = `
#ifdef RELEVO_UV
  vec2 relevoUv = vRelevoUv * relevoCfg.x;
#else
  vec3 relevoA = abs(vRelevoN);
  vec2 relevoUv = (relevoA.y > relevoA.x && relevoA.y > relevoA.z ? vRelevoP.xz : relevoA.x > relevoA.z ? vRelevoP.zy : vRelevoP.xy) * relevoCfg.x;
#endif
  vec4 relevo = texture2D(relevoMapa, relevoUv);
  roughnessFactor = clamp(roughnessFactor * mix(1.0, relevo.b * 2.0, relevoCfg.z), 0.03, 1.0);
  diffuseColor.rgb *= mix(1.0, relevo.a * 2.0, relevoCfg.w);
`;
const FRAG_NORMAL = `
{
  vec2 rn = (relevo.xy * 2.0 - 1.0) * relevoCfg.y * 2.4;
  vec3 dpx = dFdx(vViewPosition), dpy = dFdy(vViewPosition);
  vec2 dux = dFdx(relevoUv), duy = dFdy(relevoUv);
  vec3 r1 = cross(dpy, normal), r2 = cross(normal, dpx);
  vec3 rT = r1 * dux.x + r2 * duy.x, rB = r1 * dux.y + r2 * duy.y;
  float rE = max(dot(rT, rT), dot(rB, rB));
  if (rE > 0.0) normal = normalize(normal + (rT * rn.x + rB * rn.y) * inversesqrt(rE));
}
`;

/** Liga o micro-relevo num material padrão ou físico. Uma única leitura de textura por ponto, sem depender das UVs do modelo. */
export function aplicarRelevo(m, tipo, escala, normal, brilho, tom, usarUv = false) {
  const u = { relevoMapa: { value: texturaRelevo(tipo) }, relevoCfg: { value: new THREE.Vector4(escala, normal, brilho, tom) } };
  const antes = m.onBeforeCompile, chaveAntes = m.customProgramCacheKey?.() ?? '';
  const comUv = usarUv === 'sempre' || usarUv && !!m.map;
  m.onBeforeCompile = function (s, r) {
    antes?.call(this, s, r);
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRelevoP;\nvarying vec3 vRelevoN;\nvarying vec2 vRelevoUv;').replace('#include <begin_vertex>', `#include <begin_vertex>
      vec3 relevoS = vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz));
      #ifdef USE_INSTANCING
        relevoS *= vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
      #endif
      #ifdef USE_BATCHING
        relevoS *= vec3(length(batchingMatrix[0].xyz), length(batchingMatrix[1].xyz), length(batchingMatrix[2].xyz));
      #endif
      vRelevoP = position * relevoS;
      vRelevoN = normal;
      #ifdef USE_MAP
        vRelevoUv = (mapTransform * vec3(uv, 1.0)).xy;
      #else
        vRelevoUv = uv;
      #endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${comUv ? '#define RELEVO_UV\n' : ''}${FRAG_COMUM}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n${FRAG_LER}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${FRAG_NORMAL}`);
  };
  m.userData.relevo = true; // o agrupamento de malhas pode usar este material: o efeito não depende do objeto
  m.customProgramCacheKey = () => `${chaveAntes}|relevo${comUv ? 'uv' : ''}`;
  return m;
}

/** Relógio dos efeitos de material; o motor atualiza a cada quadro. */
export const RELOGIO = { value: 0 };

/** Superfície de líquido: duas ondas lentas cruzadas, só nas faces viradas para cima. */
function ondular(m) {
  m.onBeforeCompile = (s) => {
    s.uniforms.ondaMapa = { value: texturaRelevo('fundido') };
    s.uniforms.ondaT = RELOGIO;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOndaP;\nvarying float vOndaCima;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vOndaP = (modelMatrix * vec4(transformed, 1.0)).xyz;\n vOndaCima = normalize(mat3(modelMatrix) * normal).y;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D ondaMapa;\nuniform float ondaT;\nvarying vec3 vOndaP;\nvarying float vOndaCima;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        if (vOndaCima > 0.55) {
          vec2 w = texture2D(ondaMapa, vOndaP.xz * 0.62 + vec2(ondaT * 0.021, ondaT * 0.013)).xy + texture2D(ondaMapa, vOndaP.zx * 0.97 - vec2(ondaT * 0.017, ondaT * 0.027)).xy - 1.0;
          normal = normalize(normal + (viewMatrix * vec4(w.x, 0.0, w.y, 0.0)).xyz * 0.55);
        }`);
  };
  m.customProgramCacheKey = () => 'onda';
  return m;
}

// ---------------- folhagem ----------------
/** Força da brisa: 1 no campo; o catálogo regula por planta. */
export const BRISA = { value: 1 };
/** Papel → [balanço por altura, tremor da lâmina, luz que atravessa]. Plantas presas em arame ou tronco balançam pouco; gramíneas, muito. */
const FOLHAGEM = {
  folhaPalmada: [.012, .13, .55], folhaOval: [.012, .1, .5], folhaJovem: [.012, .05, .4], folha: [.014, .06, .35], sarmento: [.012, 0, 0], uvaTinta: [.012, 0, .12], uvaBranca: [.012, 0, .4], flor: [.012, .04, .25],
  folhaLonga: [.05, .07, .5], folhaSeca: [.05, .06, .3], colmo: [.05, 0, 0], ceraCana: [.05, 0, 0], palha: [.05, 0, .16], folhagemPaisagem: [.004, 0, .22],
  cascaAcerola: [.012, 0, 0], cascaAmora: [.012, 0, 0], frutaMaca: [.012, 0, 0], frutaCitrica: [.012, 0, 0], zimbro: [.014, 0, 0],
};
/**
 * Vento e luz atravessada. O balanço depende só do ponto no mundo e da altura, então folha, haste e fruto do mesmo
 * lugar andam juntos sem se soltar. Vale para lotes de instâncias; malhas avulsas continuam com a animação própria.
 */
export function folhear(m, [balanco, tremor, contraluz]) {
  const antes = m.onBeforeCompile, chaveAntes = m.customProgramCacheKey?.() ?? '';
  const medidas = { value: new THREE.Vector2(balanco, tremor) }, luz = { value: contraluz * .32 };
  m.onBeforeCompile = function (s, r) {
    antes?.call(this, s, r);
    s.uniforms.brisaT = RELOGIO; s.uniforms.brisaF = BRISA; s.uniforms.folhaMov = medidas; s.uniforms.folhaLuz = luz;
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      uniform float brisaT; uniform float brisaF; uniform vec2 folhaMov;
      vec2 brisa(vec3 p) {
        float a = brisaT * 1.22 + p.x * .46 + p.z * .33, r = .56 + .44 * sin(brisaT * .31 + p.x * .07 - p.z * .05);
        return vec2(sin(a) + .32 * sin(a * 2.63 + 1.1), .55 * cos(a * .83 + .6) + .2 * sin(a * 2.1)) * r * brisaF;
      }`).replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
        transformed.y += sin(brisaT * 5.3 + instanceMatrix[3].x * 9.0 + instanceMatrix[3].z * 7.0 + instanceMatrix[3].y * 5.0) * folhaMov.y * position.z * brisaF;
      #endif`).replace('#include <project_vertex>', `#include <project_vertex>
      #ifdef USE_INSTANCING
      {
        vec4 noVento = instanceMatrix * vec4(transformed, 1.0);
        float brisaH = max(noVento.y, 0.0);
        noVento.xz += brisa((modelMatrix * noVento).xyz) * folhaMov.x * brisaH * sqrt(brisaH);
        mvPosition = modelViewMatrix * noVento;
        gl_Position = projectionMatrix * mvPosition;
      }
      #endif`);
    if (contraluz) s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float folhaLuz;').replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      #if NUM_DIR_LIGHTS > 0
        reflectedLight.directDiffuse += diffuseColor.rgb * vec3(1.12, 1.2, .5) * directionalLights[0].color * max(0.0, -dot(normal, directionalLights[0].direction)) * folhaLuz;
      #endif`);
  };
  m.userData.relevo = true; // sem instância não há vento: pode entrar nos lotes de malhas
  m.customProgramCacheKey = () => `${chaveAntes}|folha${contraluz ? 'luz' : ''}`; // as medidas são uniformes: todas as plantas dividem o shader
  return m;
}
/** Papéis que levam vento em qualquer qualidade. */
export const ehFolhagem = (chave) => !!FOLHAGEM[chave];

/** Acabamento do papel semântico, se houver um. `leve` deixa só o vento da folhagem. */
export function acabar(m, chave, leve = false) {
  if (chave === 'liquido' || chave === 'mel') return ondular(m);
  const a = leve ? null : ACABAMENTOS[chave], v = FOLHAGEM[chave];
  if (a) aplicarRelevo(m, ...a);
  return v ? folhear(m, v) : m;
}
