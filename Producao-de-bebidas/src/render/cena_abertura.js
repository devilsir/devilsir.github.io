// Tela de abertura: a vinícola ao entardecer (ou à noite), com a taça em primeiro plano.
// Usa o renderizador do motor, mas tem cena, câmera e luzes próprias. Tudo é instanciado ou
// fundido em poucas malhas, sem sombras dinâmicas, para rodar bem em placas de vídeo modestas.
import * as THREE from '../../vendor/three.module.js';
import { festaNoMes, FESTAS_CAMPUS } from '../sim/calendario_festas.js';
import { movimentoReduzido } from './movimento.js';
import { compilaEmParalelo, enviarTexturas, esperarProgramas, pedirCompilacao, separarPorVista } from './aquecimento.js';

const PALETAS = {
  entardecer: {
    topo: 0x1d1a3c, meio: 0x8a3f5c, baixo: 0xf0a066, brilho: 0xffc07a, nuvem: 0xf3a08a, estrelas: .25,
    nevoa: 0xb9685c, densidade: .0135, morros: [0xc9746a, 0x8d4a5e, 0x51304c], sol: 0xffa765, forcaSol: 3.1,
    ceu: 0x9a7ba8, chao: 0x3a2028, ambiente: 1.35, folha: [0x7d8c3a, 0xc09a3c, 0x55702f], terra: [0x8c7560, 0xbb9d78], madeira: 0x9a7a5e, exposicao: 1.02, janela: 0xffb95c, vagalumes: .6, altura: 7, disco: [.99935, .99972],
  },
  noite: {
    topo: 0x05060f, meio: 0x141a38, baixo: 0x34365e, brilho: 0xaebcf0, nuvem: 0x3b4270, estrelas: 1,
    nevoa: 0x262a4a, densidade: .0125, morros: [0x2f3358, 0x1f2342, 0x13152b], sol: 0x9fb2ee, forcaSol: 2.1,
    ceu: 0x5564a0, chao: 0x1c1a2c, ambiente: 1.75, folha: [0x567056, 0x6f8560, 0x3f5a4b], terra: [0x4c4456, 0x685c6a], madeira: 0x5a4c58, exposicao: 1.12, janela: 0xffc97a, vagalumes: 1, altura: 14, disco: [.99976, .99984],
  },
};

// Cada item do menu tem um enquadramento; a câmera desliza até ele.
const POSES = {
  inicio: { pos: [-.2, 1.56, 8.9], alvo: [1.1, 1.74, 0] },
  jogo: { pos: [1.05, 2.35, 4.4], alvo: [9.2, 4.6, -36] },
  guiado: { pos: [-1.05, 1.18, 7.5], alvo: [-.1, 1.42, -8] },
  livre: { pos: [-1.6, 3.7, 9.8], alvo: [2.4, 1.5, -14] },
  desafio: { pos: [.42, 1.42, 7.42], alvo: [.93, 1.17, 6.2] },
};

function misturaHash(x, y) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}
function ruido(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = misturaHash(ix, iy), b = misturaHash(ix + 1, iy), c = misturaHash(ix, iy + 1), d = misturaHash(ix + 1, iy + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, y, oitavas = 4) {
  let soma = 0, amp = .5;
  for (let i = 0; i < oitavas; i++) { soma += ruido(x, y) * amp; x *= 2.03; y *= 2.03; amp *= .5; }
  return soma;
}
let semente = 7;
const acaso = () => { semente = (semente * 16807) % 2147483647; return semente / 2147483647; };

const altura = (x, z) => 6.2 * Math.exp(-((x - 16) ** 2 / 330 + (z + 46) ** 2 / 420))
  + 3.4 * Math.exp(-((x + 26) ** 2 / 420 + (z + 58) ** 2 / 500))
  + .28 * Math.sin(x * .13 + 1.2) * Math.cos(z * .12) * Math.min(1, Math.max(0, (4 - z) / 10));

/** Junta várias peças numa única geometria com cor por vértice. */
function fundir(partes) {
  const pos = [], nor = [], cor = [];
  const v = new THREE.Vector3(), n = new THREE.Vector3(), nm = new THREE.Matrix3(), c = new THREE.Color();
  for (const { geo, matriz, tom } of partes) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    const P = g.attributes.position, N = g.attributes.normal;
    nm.getNormalMatrix(matriz);
    c.set(tom);
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(matriz);
      n.fromBufferAttribute(N, i).applyMatrix3(nm).normalize();
      pos.push(v.x, v.y, v.z); nor.push(n.x, n.y, n.z); cor.push(c.r, c.g, c.b);
    }
    if (g !== geo) g.dispose();
    geo.dispose();
  }
  const saida = new THREE.BufferGeometry();
  saida.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  saida.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  saida.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  return saida;
}
const peca = (geo, tom, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, s = [1, 1, 1]) => ({ geo, tom,
  matriz: new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(...s)) });

function texturaRadial(paradas, lado = 128) {
  const tela = document.createElement('canvas');
  tela.width = tela.height = lado;
  const ctx = tela.getContext('2d'), g = ctx.createRadialGradient(lado / 2, lado / 2, 0, lado / 2, lado / 2, lado / 2);
  for (const [p, cor] of paradas) g.addColorStop(p, cor);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, lado, lado);
  const tex = new THREE.CanvasTexture(tela);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function montarCeu(p, sol) {
  const L = 256, A = 128, dados = new Uint8Array(L * A * 4);
  for (let y = 0; y < A; y++) for (let x = 0; x < L; x++) {
    // Mistura as bordas para a textura repetir sem emenda.
    const f = x / L, a = fbm(x * .035, y * .095, 5), b = fbm((x - L) * .035, y * .095, 5);
    const v = Math.max(0, Math.min(1, ((a * (1 - f) + b * f) - .42) * 3.1));
    dados.set([v * 255, v * 255, v * 255, 255], (y * L + x) * 4);
  }
  const nuvens = new THREE.DataTexture(dados, L, A);
  nuvens.wrapS = nuvens.wrapT = THREE.RepeatWrapping;
  nuvens.magFilter = nuvens.minFilter = THREE.LinearFilter;
  nuvens.needsUpdate = true;
  const cru = hex => { const c = new THREE.Color(hex); c.convertLinearToSRGB(); return c; };
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false,
    uniforms: { topo: { value: cru(p.topo) }, meio: { value: cru(p.meio) }, baixo: { value: cru(p.baixo) }, brilho: { value: cru(p.brilho) },
      nuvem: { value: cru(p.nuvem) }, sol: { value: sol }, estrelas: { value: p.estrelas }, t: { value: 0 }, disco: { value: new THREE.Vector2(...p.disco) }, nuvens: { value: nuvens } },
    vertexShader: 'varying vec3 vDir;void main(){vDir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 vDir;uniform vec3 topo,meio,baixo,brilho,nuvem,sol;uniform float estrelas,t;uniform vec2 disco;uniform sampler2D nuvens;
      float acaso(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
      void main(){
        vec3 d=normalize(vDir);float h=max(d.y,0.);
        vec3 c=mix(baixo,meio,smoothstep(0.,.19,h));c=mix(c,topo,smoothstep(.10,.60,h));
        float s=max(dot(d,sol),0.);
        c+=brilho*(pow(s,26.)*.20+pow(s,5.)*.13);
        vec2 q=d.xz/(d.y+.16);
        float n=texture2D(nuvens,q*vec2(.055,.10)+vec2(t*.0009,0.)).r*smoothstep(.015,.10,d.y)*smoothstep(.62,.16,d.y);
        c=mix(c,nuvem+brilho*pow(s,12.)*.35,n*.58);
        c+=brilho*smoothstep(disco.x,disco.y,s)*(1.-n*.5);
        vec2 g=vec2(atan(d.x,d.z)*190.,d.y*230.);vec2 cel=floor(g);float e=acaso(cel);
        float ponto=smoothstep(.30,.0,length(fract(g)-.5));
        c+=vec3(.92,.90,1.)*ponto*step(.9875,e)*estrelas*smoothstep(.10,.42,h)*(.55+.45*sin(t*1.3+e*900.))*(1.-n);
        gl_FragColor=vec4(c+(acaso(gl_FragCoord.xy)-.5)/170.,1.);
      }`,
  });
  const malha = new THREE.Mesh(new THREE.SphereGeometry(180, 32, 20), mat);
  malha.renderOrder = -10;
  malha.frustumCulled = false;
  return malha;
}

function montarMorros(p) {
  const g = new THREE.Group();
  [[-150, 21, .021, 11], [-112, 12.5, .030, 47], [-84, 7.6, .042, 83]].forEach(([z, alto, freq, desvio], i) => {
    const n = 96, larg = 330, pos = [], cor = [], idx = [];
    const cima = new THREE.Color(p.morros[i]), baixo = cima.clone().lerp(new THREE.Color(p.nevoa), .72);
    for (let k = 0; k <= n; k++) {
      const x = -larg / 2 + larg * k / n, y = alto * (.35 + fbm(x * freq + desvio, desvio, 4) * .92);
      pos.push(x, y, 0, x, -8, 0);
      cor.push(cima.r, cima.g, cima.b, baixo.r, baixo.g, baixo.b);
      if (k < n) idx.push(k * 2, k * 2 + 1, k * 2 + 2, k * 2 + 1, k * 2 + 3, k * 2 + 2);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
    geo.setIndex(idx);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, toneMapped: false, side: THREE.DoubleSide }));
    m.position.z = z;
    g.add(m);
  });
  return g;
}

function montarTerreno(p) {
  const geo = new THREE.PlaneGeometry(190, 120, 76, 56).rotateX(-Math.PI / 2);
  geo.translate(0, 0, -44);
  const P = geo.attributes.position, cor = [], a = new THREE.Color(p.terra[0]), b = new THREE.Color(p.terra[1]), relva = new THREE.Color(p.folha[0]), c = new THREE.Color();
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), z = P.getZ(i);
    P.setY(i, altura(x, z));
    c.copy(a).lerp(b, fbm(x * .22, z * .22, 3)).lerp(relva, Math.min(.75, Math.max(0, (-z - 24) / 34)));
    cor.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true }));
}

/** Ramo de folhas de videira em tons neutros; a cor vem de cada instância. */
function texturaFolhas() {
  const tela = document.createElement('canvas');
  tela.width = tela.height = 256;
  const c = tela.getContext('2d');
  for (let i = 0; i < 46; i++) {
    const r = 24 + acaso() * 17, a = acaso() * Math.PI * 2, d = Math.sqrt(acaso()) * (120 - r), tom = 118 + Math.floor(i / 46 * 92 + acaso() * 44);
    c.save();
    c.translate(128 + Math.cos(a) * d, 128 + Math.sin(a) * d);
    c.rotate(acaso() * Math.PI * 2);
    c.fillStyle = `rgb(${tom},${tom},${Math.round(tom * .86)})`;
    c.beginPath();
    for (let k = 0; k <= 40; k++) {
      const g = k / 40 * Math.PI * 2, raio = r * (.62 + .38 * Math.abs(Math.cos(g * 2.5))) * (k === 0 || k === 40 ? .5 : 1);
      c.lineTo(Math.cos(g) * raio, Math.sin(g) * raio);
    }
    c.fill();
    c.strokeStyle = 'rgba(40,40,30,.28)'; c.lineWidth = 1.4;
    for (const g of [Math.PI, Math.PI * .6, Math.PI * 1.4]) { c.beginPath(); c.moveTo(r * .3, 0); c.lineTo(Math.cos(g) * r * .8, Math.sin(g) * r * .8); c.stroke(); }
    c.restore();
  }
  const tex = new THREE.CanvasTexture(tela);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Dois metros de espaldeira: placas de folhas com normais voltadas para fora e para cima. */
function segmentoFolhas() {
  const pos = [], nor = [], uv = [], cor = [], v = new THREE.Vector3(), n = new THREE.Vector3(), q = new THREE.Quaternion(), eu = new THREE.Euler();
  const placas = 26;
  for (let i = 0; i < placas; i++) {
    const cy = .86 + acaso() * .74, cx = (acaso() - .5) * .46 * (1.25 - Math.abs(cy - 1.2)), cz = -1 + (i + acaso()) / placas * 2, lado = .30 + acaso() * .17;
    q.setFromEuler(eu.set((acaso() - .5) * 1.5, (acaso() - .5) * 2.4 + (i % 3 ? 0 : Math.PI / 2), acaso() * 6));
    const sombra = .50 + Math.min(1, Math.max(0, (cy - .75) / .85)) * .62;
    for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) {
      v.set(x * lado, y * lado, 0).applyQuaternion(q).add(n.set(cx, cy, cz));
      pos.push(v.x, v.y, v.z);
      n.set(v.x * 1.5, (v.y - 1.0) * 1.1 + .55, .12 * y).normalize();
      nor.push(n.x, n.y, n.z);
      uv.push((x + 1) / 2, (y + 1) / 2);
      cor.push(sombra, sombra, sombra);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  return geo;
}

function montarVinhedo(p) {
  const g = new THREE.Group();
  const mat = new THREE.MeshLambertMaterial({ map: texturaFolhas(), vertexColors: true, alphaTest: .42, side: THREE.DoubleSide, emissive: p.folha[1], emissiveIntensity: .05 });
  // As duas faces usam a mesma normal: a folha recebe a luz do poente dos dois lados.
  mat.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize( vNormal );\nvec3 nonPerturbedNormal = normal;'); };
  const folha = new THREE.InstancedMesh(segmentoFolhas(), mat, 700);
  const estaca = new THREE.InstancedMesh(new THREE.BoxGeometry(.065, 1.62, .065), new THREE.MeshLambertMaterial({ color: p.madeira }), 360);
  const tronco = new THREE.InstancedMesh(new THREE.CylinderGeometry(.035, .055, .95, 5), new THREE.MeshLambertMaterial({ color: p.terra[0] }), 700);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), eixo = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), s = new THREE.Vector3(), c = new THREE.Color(), d = new THREE.Color();
  let f = 0, e = 0;
  for (let fila = -13; fila <= 13; fila++) {
    const x = fila * 2.35 + 1.15;
    for (let k = 0; k < 24 && f < 700; k++) {
      const z = 2.6 - k * 1.92;
      if (Math.abs(x) - 3 > (9 - z) * 1.02) continue;
      if ((x - 16) ** 2 / 95 + (z + 44) ** 2 / 90 < 1) continue;
      const y = altura(x, z);
      q.setFromAxisAngle(eixo, acaso() > .5 ? Math.PI : 0);
      s.set(.92 + acaso() * .3, .88 + acaso() * .26, 1);
      folha.setMatrixAt(f, m.compose(v.set(x, y, z), q, s));
      folha.setColorAt(f, c.set(p.folha[0]).lerp(d.set(p.folha[1 + Math.floor(acaso() * 2)]), acaso()));
      tronco.setMatrixAt(f, m.compose(v.set(x, y + .45, z), q, s.set(1, 1, 1)));
      f++;
      if (k % 2 === 0 && e < 360) estaca.setMatrixAt(e++, m.compose(v.set(x, y + .79, z + .96), q.identity(), s.set(1, 1, 1)));
    }
  }
  folha.count = tronco.count = f;
  estaca.count = e;
  for (const malha of [folha, estaca, tronco]) { malha.frustumCulled = false; g.add(malha); }
  return g;
}

function montarCasa(p, brilho, festa) {
  const g = new THREE.Group(), pedra = 0xb79a80, claro = 0xcdb294, telha = 0x7d4033, escuro = 0x3a2620;
  const caixa = (l, a, c) => new THREE.BoxGeometry(l, a, c);
  const telhado = (l, a, c) => {
    const f = new THREE.Shape([new THREE.Vector2(-c / 2, 0), new THREE.Vector2(c / 2, 0), new THREE.Vector2(0, a)]);
    return new THREE.ExtrudeGeometry(f, { depth: l, bevelEnabled: false }).translate(0, 0, -l / 2).rotateY(Math.PI / 2);
  };
  const partes = [
    peca(caixa(9.4, 4.1, 5.4), pedra, 0, 1.75, 0), peca(telhado(10.2, 2.0, 6.5), telha, 0, 3.8, 0),
    peca(caixa(5.4, 2.7, 4.2), claro, 6.9, 1.05, .5), peca(telhado(6.0, 1.45, 5.1), telha, 6.9, 2.4, .5),
    peca(caixa(3.1, 7.6, 3.1), claro, -5.4, 3.5, .35), peca(new THREE.ConeGeometry(2.62, 2.0, 4), telha, -5.4, 8.3, .35, Math.PI / 4),
    peca(caixa(.55, 1.5, .55), pedra, 2.4, 5.6, -.6), peca(caixa(1.5, 2.3, .16), escuro, .7, .95, 2.72),
    peca(caixa(4.4, .16, 2.0), telha, .7, 2.55, 3.5, 0, .16), peca(caixa(.16, 2.5, .16), escuro, -1.3, 1.1, 4.3), peca(caixa(.16, 2.5, .16), escuro, 2.7, 1.1, 4.3),
  ];
  // Ciprestes: a silhueta que conta de longe onde a casa está.
  const cipreste = (x, z, alto) => {
    const geo = new THREE.SphereGeometry(.5, 9, 9), P = geo.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const y = P.getY(i) + .5, r = Math.pow(Math.sin(Math.min(1, y * .92 + .08) * Math.PI), .72) * (1.12 - y * .62) * (.9 + ruido(i * 3.1, y * 9) * .24);
      const a = Math.atan2(P.getZ(i), P.getX(i));
      P.setXYZ(i, Math.cos(a) * r * .5, y, Math.sin(a) * r * .5);
    }
    geo.computeVertexNormals();
    return peca(geo, p.folha[2], x, altura(16 + x, -46 + z) - altura(16, -46), z, 0, 0, 0, [alto * .30, alto, alto * .30]);
  };
  for (const [x, z, a] of [[-9, 1.8, 7.4], [-11.4, 3.2, 6.2], [-13.6, 4.6, 6.8], [10.9, 2.6, 6.9], [12.8, 1.2, 7.8], [14.8, 3.9, 5.8], [-16.4, 8, 5.7], [-19.2, 9.8, 6.4], [17.4, 6.1, 6.6]]) partes.push(cipreste(x, z, a));
  g.add(new THREE.Mesh(fundir(partes), new THREE.MeshLambertMaterial({ vertexColors: true })));

  const luz = new THREE.MeshBasicMaterial({ color: p.janela, toneMapped: false, fog: false });
  const janelas = [[-3.2, 2.7, 2.73], [-1.2, 2.7, 2.73], [2.9, 2.7, 2.73], [-3.2, .95, 2.73], [2.9, .95, 2.73], [6.0, 1.25, 2.63], [8.0, 1.25, 2.63], [-5.4, 5.8, 1.93], [-5.4, 3.0, 1.93]];
  const vidro = new THREE.InstancedMesh(new THREE.PlaneGeometry(.62, .95), luz, janelas.length), m = new THREE.Matrix4();
  janelas.forEach(([x, y, z], i) => vidro.setMatrixAt(i, m.makeTranslation(x, y, z)));
  vidro.frustumCulled = false;
  g.add(vidro);
  const halo = (x, y, z, t, op) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: brilho, color: p.janela, blending: THREE.AdditiveBlending, transparent: true, opacity: op, depthWrite: false, fog: false, toneMapped: false }));
    s.position.set(x, y, z); s.scale.setScalar(t);
    g.add(s);
  };
  halo(.7, 1.5, 4.7, 9, .42); halo(-5.4, 5.8, 2.5, 5, .3); halo(7, 1.3, 3.2, 6, .26); halo(-3.1, 1.9, 3.2, 6, .26);

  if (festa) {
    // Cordão de luzes nos beirais, só no mês da festa.
    const pos = [], cor = [], c = new THREE.Color(), tons = festa.cores;
    const cordao = (x0, y0, z0, x1, y1, z1, n) => { for (let i = 0; i <= n; i++) {
      const f = i / n; pos.push(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f - Math.abs(Math.sin(f * Math.PI * 5)) * .16, z0 + (z1 - z0) * f);
      c.set(tons[i % tons.length]).lerp(new THREE.Color(0xffffff), .28); cor.push(c.r, c.g, c.b);
    } };
    cordao(-5.0, 3.92, 3.3, 5.0, 3.92, 3.3, 26); cordao(4.1, 2.5, 3.1, 9.9, 2.5, 3.1, 15); cordao(-1.5, 2.62, 4.55, 2.9, 2.62, 4.55, 13);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
    const pontos = new THREE.Points(geo, new THREE.PointsMaterial({ map: brilho, size: 1.05, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false }));
    g.add(pontos);
    g.userData.festa = pontos.material;
  }
  g.position.set(16, altura(16, -46), -46);
  g.rotation.y = -.20;
  return g;
}

function rotulo() {
  const tela = document.createElement('canvas');
  tela.width = 512; tela.height = 384;
  const c = tela.getContext('2d');
  c.fillStyle = '#efe4d0'; c.fillRect(0, 0, 512, 384);
  c.strokeStyle = '#8a6a3c'; c.lineWidth = 3; c.strokeRect(20, 20, 472, 344);
  c.textAlign = 'center'; c.fillStyle = '#3b1420';
  c.font = '60px "Sitka Display","Palatino Linotype",Georgia,serif';
  c.fillText('Da Terra', 256, 152); c.fillText('ao Copo', 256, 218);
  c.fillStyle = '#7b2a41'; c.fillRect(216, 250, 80, 2);
  c.font = '25px "Sitka Text","Palatino Linotype",Georgia,serif';
  c.fillText('Reserva da casa', 256, 302);
  const tex = new THREE.CanvasTexture(tela);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function aduelas() {
  const tela = document.createElement('canvas');
  tela.width = 512; tela.height = 128;
  const c = tela.getContext('2d');
  for (let i = 0; i < 24; i++) {
    const x = i * 512 / 24, l = 27 + acaso() * 10;
    c.fillStyle = `hsl(${21 + acaso() * 6} ${38 + acaso() * 10}% ${l}%)`;
    c.fillRect(x, 0, 512 / 24 + 1, 128);
    c.fillStyle = 'rgba(20,8,4,.75)'; c.fillRect(x, 0, 1.6, 128);
    for (let k = 0; k < 5; k++) { c.fillStyle = `rgba(25,10,5,${.08 + acaso() * .12})`; c.fillRect(x + acaso() * 18, 0, 1, 128); }
  }
  const tex = new THREE.CanvasTexture(tela);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function montarNatureza(p, env, sombra) {
  const g = new THREE.Group(), v2 = pts => pts.map(([x, y]) => new THREE.Vector2(x, y));
  const torno = (pts, n = 40) => new THREE.LatheGeometry(v2(pts), n);
  const padrao = extra => new THREE.MeshStandardMaterial({ envMap: env, ...extra });

  const madeira = padrao({ map: aduelas(), roughness: .72, envMapIntensity: .5 });
  g.add(new THREE.Mesh(torno([[.345, 0], [.395, .2], [.42, .5], [.395, .8], [.345, 1], [.325, 1], [.325, .972]], 48), madeira));
  const tampa = new THREE.Mesh(new THREE.CircleGeometry(.328, 40).rotateX(-Math.PI / 2), padrao({ color: 0x6b4430, roughness: .8, envMapIntensity: .4 }));
  tampa.position.y = .974;
  g.add(tampa);
  const ferro = padrao({ color: 0x39322f, metalness: .85, roughness: .42, envMapIntensity: .9 });
  for (const [y, r, h] of [[.955, .358, .05], [.79, .399, .045], [.21, .399, .045], [.045, .358, .05]]) {
    const aro = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 48, 1, true), ferro);
    aro.position.y = y;
    g.add(aro);
  }
  const chaoSombra = (x, z, t, op = .75) => {
    const s = new THREE.Mesh(new THREE.PlaneGeometry(t, t).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: sombra, transparent: true, opacity: op, depthWrite: false, toneMapped: false }));
    s.position.set(x, .978, z);
    g.add(s);
  };

  const garrafa = new THREE.Group(), alto = .335;
  const corpo = torno([[0, 0], [.036, 0], [.0405, .006], [.0405, .196], [.038, .213], [.026, .232], [.0165, .25], [.0145, .27], [.0145, .315], [.0165, .317], [.0165, .327], [.0145, .329], [0, .329]]);
  garrafa.add(new THREE.Mesh(corpo, padrao({ color: 0x0b140f, roughness: .10, metalness: .1, envMapIntensity: 1.5 })));
  const capsula = new THREE.Mesh(torno([[.0152, .262], [.0154, .315], [.0172, .317], [.0172, .3285], [.0150, .3305], [0, .3305]]), padrao({ color: 0x6d1c33, roughness: .34, metalness: .45, envMapIntensity: 1.2 }));
  const papel = new THREE.Mesh(new THREE.CylinderGeometry(.0412, .0412, .088, 32, 1, true, -1.05, 2.1), padrao({ map: rotulo(), roughness: .85, envMapIntensity: .5 }));
  papel.position.y = .108;
  papel.rotation.y = -.32;
  garrafa.add(capsula, papel);
  garrafa.position.set(.085, .976, -.075);
  chaoSombra(.09, -.06, .22);
  g.add(garrafa);

  const taca = new THREE.Group();
  const vinho = new THREE.Mesh(torno([[0, .0965], [.012, .098], [.029, .113], [.0385, .135], [.0405, .150], [0, .150]]), padrao({ color: 0x3f0716, roughness: .12, envMapIntensity: .55 }));
  vinho.material.emissive = new THREE.Color(0x7a1027);
  vinho.material.emissiveIntensity = .34;
  const cristal = new THREE.Mesh(torno([[0, 0], [.036, .0005], [.036, .002], [.006, .006], [.0034, .016], [.0032, .082], [.006, .092], [.022, .103], [.036, .122], [.0428, .15], [.0424, .178], [.0365, .218]], 44),
    new THREE.MeshStandardMaterial({ envMap: env, color: 0xffffff, roughness: .03, metalness: .1, transparent: true, opacity: .17, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 2.3 }));
  cristal.renderOrder = 3;
  taca.add(vinho, cristal);
  taca.position.set(-.085, .976, .055);
  taca.scale.setScalar(1.12);
  chaoSombra(-.08, .06, .16, .5);
  g.add(taca);

  const uva = new THREE.InstancedMesh(new THREE.SphereGeometry(.0135, 12, 9), padrao({ color: 0xffffff, roughness: .34, envMapIntensity: .55 }), 46);
  const m = new THREE.Matrix4(), cor = new THREE.Color();
  for (let i = 0; i < 46; i++) {
    const f = Math.pow(acaso(), .8), a = acaso() * Math.PI * 2, r = (1 - f) * .046 * Math.sqrt(acaso());
    uva.setMatrixAt(i, m.makeTranslation(.135 + f * .115 + Math.cos(a) * r * .5, .990 + (1 - f) * .034 * acaso(), .10 + Math.sin(a) * r + f * .035));
    uva.setColorAt(i, cor.setHSL(.87 + acaso() * .05, .52, .055 + acaso() * .035));
  }
  uva.frustumCulled = false;
  chaoSombra(.19, .115, .24, .7);
  g.add(uva);

  g.position.set(.98, 0, 6.2);
  g.rotation.y = -.16;
  g.userData.alto = alto;
  return g;
}

function montarVagalumes(p, brilho) {
  const n = 80, pos = new Float32Array(n * 3), fase = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const z = 5 - Math.pow(acaso(), .7) * 26;
    pos.set([(acaso() - .42) * (8 + (6 - z) * .9), .35 + acaso() * 2.3, z], i * 3);
    fase[i] = acaso() * 40;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('fase', new THREE.BufferAttribute(fase, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
    uniforms: { t: { value: 0 }, mapa: { value: brilho }, cor: { value: new THREE.Color(p.janela).convertLinearToSRGB() }, forca: { value: p.vagalumes }, escala: { value: 600 } },
    vertexShader: `attribute float fase;uniform float t,escala;varying float vA;void main(){
      vec3 q=position+vec3(sin(t*.21+fase)*.55,sin(t*.33+fase*1.7)*.28,cos(t*.17+fase*.6)*.5);
      vA=pow(.5+.5*sin(t*(.5+fract(fase)*.7)+fase*3.),3.);
      vec4 mv=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*mv;gl_PointSize=min(escala*.055/-mv.z,26.);}`,
    fragmentShader: 'uniform sampler2D mapa;uniform vec3 cor;uniform float forca;varying float vA;void main(){gl_FragColor=vec4(cor,texture2D(mapa,gl_PointCoord).a*vA*forca);}',
  });
  const pontos = new THREE.Points(geo, mat);
  pontos.frustumCulled = false;
  return pontos;
}

export function montarCenaAbertura(renderer, { hora = new Date().getHours(), enfeites = true } = {}) {
  semente = 7;
  const p = PALETAS[hora >= 19 || hora < 6 ? 'noite' : 'entardecer'];
  const cena = new THREE.Scene(), camera = new THREE.PerspectiveCamera(35, 1, .08, 400);
  const ang = THREE.MathUtils.degToRad(5.2), alto = THREE.MathUtils.degToRad(p.altura);
  const sol = new THREE.Vector3(Math.sin(ang) * Math.cos(alto), Math.sin(alto), -Math.cos(ang) * Math.cos(alto));
  cena.fog = new THREE.FogExp2(p.nevoa, p.densidade);

  const ceu = montarCeu(p, sol);
  // O próprio céu vira o reflexo do vidro e da taça.
  const pmrem = new THREE.PMREMGenerator(renderer), estudio = new THREE.Scene();
  estudio.add(ceu);
  const janela = new THREE.Mesh(new THREE.PlaneGeometry(26, 60), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffe2bd).multiplyScalar(2.2), side: THREE.DoubleSide }));
  janela.position.set(-60, 26, 44);
  janela.lookAt(0, 0, 0);
  estudio.add(janela);
  const reflexo = pmrem.fromScene(estudio, .015, .1, 400);
  pmrem.dispose();
  janela.geometry.dispose();
  janela.material.dispose();
  estudio.clear();

  const brilho = texturaRadial([[0, 'rgba(255,255,255,1)'], [.22, 'rgba(255,255,255,.55)'], [.55, 'rgba(255,255,255,.12)'], [1, 'rgba(255,255,255,0)']]);
  const sombra = texturaRadial([[0, 'rgba(10,3,4,.95)'], [.35, 'rgba(10,3,4,.6)'], [1, 'rgba(10,3,4,0)']]);
  const casa = montarCasa(p, brilho, enfeites ? FESTAS_CAMPUS[festaNoMes()] : null);
  const vagalumes = montarVagalumes(p, brilho);
  cena.add(ceu, montarMorros(p), montarTerreno(p), montarVinhedo(p), casa, montarNatureza(p, reflexo.texture, sombra), vagalumes);

  // Faixas de névoa entre as fileiras e a casa.
  const nevoas = [[-8, 2.4, -26, 44, 4.4, .30], [14, 4.4, -34, 52, 5.2, .26], [-24, 5, -62, 90, 9, .42], [30, 6, -70, 90, 9, .36]].map(([x, y, z, l, a, op]) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: brilho, color: p.nevoa, transparent: true, opacity: op, depthWrite: false, fog: false, toneMapped: false }));
    s.position.set(x, y, z); s.scale.set(l, a, 1);
    s.userData.x = x;
    cena.add(s);
    return s;
  });

  const luzSol = new THREE.DirectionalLight(p.sol, p.forcaSol);
  luzSol.position.copy(sol).multiplyScalar(60).add(new THREE.Vector3(0, 9, 0));
  const vela = new THREE.PointLight(0xffc48c, 2.3, 5.5, 1.7);
  vela.position.set(-.35, 1.95, 7.7);
  cena.add(luzSol, new THREE.HemisphereLight(p.ceu, p.chao, p.ambiente), vela);

  const atual = { pos: new THREE.Vector3(...POSES.inicio.pos), alvo: new THREE.Vector3(...POSES.inicio.alvo) };
  const desejo = { pos: atual.pos.clone(), alvo: atual.alvo.clone() }, cursor = { x: 0, y: 0, cx: 0, cy: 0 };
  // Entrada: a câmera começa um pouco atrás e encosta no enquadramento.
  if (!movimentoReduzido()) atual.pos.add(new THREE.Vector3(-.55, .5, 1.5));
  const aoMover = e => { cursor.x = e.clientX / innerWidth - .5; cursor.y = e.clientY / innerHeight - .5; };
  window.addEventListener('pointermove', aoMover, { passive: true });
  let t = 0, foco = 'inicio';
  const olhar = new THREE.Vector3();

  return {
    cena, camera,
    get foco() { return foco; },
    /** Compila os materiais em paralelo antes do primeiro quadro, para o menu responder desde o começo. */
    async preparar() {
      if (!compilaEmParalelo(renderer)) return;
      const { agora, depois } = separarPorVista(cena, camera), todos = [...agora, ...depois];
      await esperarProgramas(pedirCompilacao(renderer, cena, camera, todos));
      await enviarTexturas(renderer, todos);
    },
    focar(id) {
      foco = POSES[id] ? id : 'inicio';
      desejo.pos.set(...POSES[foco].pos);
      desejo.alvo.set(...POSES[foco].alvo);
    },
    quadro(tela, dt, largura, alturaTela) {
      dt = Math.min(.1, dt);
      // Com movimento reduzido a câmera fica parada; só o céu e os vagalumes seguem, bem devagar.
      const parado = movimentoReduzido();
      t += parado ? dt * .4 : dt;
      if (parado) { atual.pos.set(...POSES.inicio.pos); atual.alvo.set(...POSES.inicio.alvo); }
      else { const k = 1 - Math.exp(-dt * 1.35); atual.pos.lerp(desejo.pos, k); atual.alvo.lerp(desejo.alvo, k); }
      cursor.cx += (cursor.x - cursor.cx) * Math.min(1, dt * 2.2);
      cursor.cy += (cursor.y - cursor.cy) * Math.min(1, dt * 2.2);
      const aspecto = largura / Math.max(1, alturaTela), fov = aspecto < .8 ? 50 : aspecto < 1.15 ? 41 : 35;
      if (camera.aspect !== aspecto || camera.fov !== fov) { camera.aspect = aspecto; camera.fov = fov; camera.updateProjectionMatrix(); }
      const amp = parado ? 0 : foco === 'desafio' ? .35 : 1;
      camera.position.set(atual.pos.x + (Math.sin(t * .13) * .10 + cursor.cx * .16) * amp, atual.pos.y + (Math.sin(t * .19 + 1) * .03 - cursor.cy * .06) * amp, atual.pos.z + Math.sin(t * .09) * .08 * amp);
      camera.lookAt(olhar.copy(atual.alvo));
      ceu.position.copy(camera.position);
      ceu.material.uniforms.t.value = vagalumes.material.uniforms.t.value = t;
      vagalumes.material.uniforms.escala.value = tela.domElement.height;
      nevoas.forEach((s, i) => { s.position.x = s.userData.x + Math.sin(t * .035 + i * 2) * 5; });
      vela.intensity = 2.3 + Math.sin(t * 5.1) * .05 + Math.sin(t * 8.7) * .04;
      if (casa.userData.festa) casa.userData.festa.opacity = .82 + Math.sin(t * 1.6) * .18;
      const exposicao = tela.toneMappingExposure;
      tela.toneMappingExposure = p.exposicao;
      try { tela.render(cena, camera); } finally { tela.toneMappingExposure = exposicao; }
    },
    dispose() {
      window.removeEventListener('pointermove', aoMover);
      reflexo.dispose();
      const texturas = new Set([brilho, sombra, ceu.material.uniforms.nuvens.value]);
      cena.traverse(o => {
        o.geometry?.dispose();
        if (o.isInstancedMesh) o.dispose();
        if (o.material) { if (o.material.map) texturas.add(o.material.map); o.material.dispose(); }
      });
      for (const tex of texturas) tex.dispose();
    },
  };
}
