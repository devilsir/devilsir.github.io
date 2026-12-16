// Utilitários botânicos 3D compartilhados: interpolação de cor, folhas curvas 3D com nervura central,
// folhas lobadas côncavas (ancoradas no pecíolo), pétalas articuladas na base, ramos aciculares de coníferas,
// folhas suculentas de agave, torrões com raízes fibrosas e canteiros de solo orgânico com sulcos.
import * as THREE from '../../../vendor/three.module.js';
import { malha } from '../../render/temas.js';
import { uvChao } from '../paisagem_campo.js';
import { caixa, cilindro, tubo, V } from '../../render/kit.js';

import { folhaComUV } from './detalhes_botanicos.js';

const TAU = Math.PI * 2;

export function lerpCor(a, b, t) {
  const ca = new THREE.Color(a), cb = new THREE.Color(b);
  return ca.lerp(cb, Math.max(0, Math.min(1, t))).getHex();
}

/** Onda orgânica de vento multi-frequência para balanço suave de caules, folhas e flores. */
export function vento(t, fase = 0, amp = 0.045) {
  return (Math.sin(t * 1.85 + fase) * 0.65 + Math.sin(t * 3.4 + fase * 1.7) * 0.35) * amp;
}

/** Cria BufferGeometry de folha gramínea longa, arqueada e com dobra em V (ancorada exatamente na origem z=0). */
export function geoFolhaGraminea(larg = 0.06, comp = 0.9, queda = 0.32, segs = 9) {
  const pos = [];
  const idx = [];
  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    // Base estreita que se alarga no terço inicial e afina suavemente até a ponta pontiaguda
    const env = u === 0 ? 0.32 : Math.sin(Math.pow(u, 0.72) * Math.PI * 0.92 + 0.08) * (1 - u * 0.68);
    const w = larg * Math.max(0.015, env);
    const z = u * comp;
    const y = Math.sin(u * Math.PI * 0.76) * comp * 0.25 - u * u * queda;
    const dobra = w * 0.24;
    // 3 vértices por seção transversal: borda esquerda, nervura central rebaixada, borda direita
    pos.push(-w, y + dobra, z, 0, y, z, w, y + dobra, z);
    if (i < segs) {
      const a = i * 3, b = (i + 1) * 3;
      idx.push(a, b, a + 1, a + 1, b, b + 1, a + 1, b + 1, a + 2, a + 2, b + 1, b + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return folhaComUV(g);
}

/** Cria BufferGeometry 3D de folha oval/lanceolada arqueada com nervura central, ancorada na base (0, 0, 0) → cresce em +Z. */
export function geoFolhaOval3D(larg = 0.05, comp = 0.14, curv = 0.028, segs = 6) {
  const pos = [];
  const idx = [];
  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    const w = larg * Math.sin(Math.pow(u, 0.78) * Math.PI);
    const z = u * comp;
    const y = Math.sin(u * Math.PI * 0.85) * curv - u * u * curv * 0.55;
    const dobra = w * 0.18;
    pos.push(-w, y + dobra, z, 0, y, z, w, y + dobra, z);
    if (i < segs) {
      const a = i * 3, b = (i + 1) * 3;
      idx.push(a, b, a + 1, a + 1, b, b + 1, a + 1, b + 1, a + 2, a + 2, b + 1, b + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return folhaComUV(g);
}

/** Cria BufferGeometry 3D de pétala côncava em forma de colher, ancorada na base (0, 0, 0) → cresce em +Z.
 *  Permite abrir/fechar botões florais girando em torno da base real sem nunca descolar ou flutuar! */
export function geoPetalaCurva(larg = 0.026, comp = 0.085, concha = 0.012, segs = 6) {
  const pos = [];
  const idx = [];
  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    // Forma obovada natural (base fina → terço final largo → ponta suave arredondada)
    const w = larg * Math.sin(Math.pow(u, 0.65) * Math.PI) * (0.45 + 0.75 * Math.sin(u * Math.PI * 0.75));
    const z = u * comp;
    const y = Math.sin(u * Math.PI * 0.9) * concha * 1.15 - Math.pow(u, 2.4) * concha * 0.45;
    const borda = Math.sin(u * Math.PI) * concha * 0.55;
    pos.push(-w, y + borda, z, 0, y, z, w, y + borda, z);
    if (i < segs) {
      const a = i * 3, b = (i + 1) * 3;
      idx.push(a, b, a + 1, a + 1, b, b + 1, a + 1, b + 1, a + 2, a + 2, b + 1, b + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return folhaComUV(g);
}

/** Cria BufferGeometry 3D de folha palmada/lobada (videira / lúpulo) com curvatura côncava natural,
 *  ancorada exatamente no ponto de inserção do pecíolo em (0, 0, 0) → cresce em +Z. */
export function geoFolhaVideira(raio = 0.115, lobos = 5) {
  const pos = [];
  const idx = [];
  // Centro da base (pecíolo) no índice 0
  pos.push(0, 0, 0);
  const N = lobos === 3 ? 24 : 36;
  // Dois anéis concêntricos (miolo em 0.48 e margem lobada/serrilhada em 1.0) para criar relevo 3D real
  for (let anel = 1; anel <= 2; anel++) {
    const fR = anel === 1 ? 0.48 : 1.0;
    for (let i = 0; i <= N; i++) {
      const u = i / N; // 0..1 de -125° até +125° em torno de +Z
      const ang = (u - 0.5) * Math.PI * 1.38;
      // Modulação dos lobos palmados + micro-denteado na margem externa
      const ondaLobo = lobos === 3
        ? 0.72 + 0.34 * Math.pow(Math.abs(Math.cos(ang * 1.35)), 1.5)
        : 0.66 + 0.38 * Math.pow(Math.abs(Math.cos(ang * 2.15)), 1.35) + 0.12 * Math.cos(ang);
      const serrilha = anel === 2 ? 1 + (i % 2 ? -.044 : .037) : 1;
      const r = raio * fR * ondaLobo * serrilha;
      const x = Math.sin(ang) * r;
      const z = Math.cos(ang) * r + raio * 0.22 * fR;
      // Curvatura orgânica: miolo levemente arqueado, bordas ligeiramente caídas + leve ondulação de nervuras
      const y = (anel === 1 ? raio * 0.11 : -raio * 0.06) * (0.6 + 0.4 * Math.cos(ang)) + (anel === 2 ? Math.sin(ang * lobos) * raio * 0.025 : 0);
      pos.push(x, y, z);
    }
  }
  const stride = N + 1;
  // Triângulos do centro ao anel 1
  for (let i = 0; i < N; i++) {
    idx.push(0, 1 + i, 1 + i + 1);
  }
  // Triângulos do anel 1 ao anel 2
  for (let i = 0; i < N; i++) {
    const a = 1 + i, b = 1 + i + 1;
    const c = 1 + stride + i, d = 1 + stride + i + 1;
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return folhaComUV(g,true);
}

/** Cria BufferGeometry de ramo acicular (leque de agulhas de conífera / zimbro) em 3 planos cruzados ancorados em (0, 0, 0) → +Z. */
export function geoRamoAcicular(comp = 0.22, larg = 0.075, pares = 6) {
  const pos = [];
  const idx = [];
  let vOff = 0;
  // 3 planos radiais em 0°, +55° e -55° formam tufos tridimensionais de acículas (verticilos de 3 do Juniperus!)
  const planos = [0, 0.96, -0.96];
  for (const rotZ of planos) {
    const cz = Math.cos(rotZ), sz = Math.sin(rotZ);
    const pushV = (lx, ly, lz) => {
      pos.push(lx * cz - ly * sz, lx * sz + ly * cz, lz);
    };
    for (let i = 0; i < pares; i++) {
      const u = i / Math.max(1, pares - 1);
      const z0 = u * comp * 0.85;
      const w = larg * (0.55 + 0.55 * Math.sin(u * Math.PI * 0.85 + 0.15)) * (1 - u * 0.35);
      const dz = comp * 0.24;
      for (const lado of [-1, 1]) {
        const base = vOff;
        pushV(0, 0, z0);
        pushV(lado * w * 0.42, 0.005, z0 + dz * 0.45);
        pushV(lado * w, -0.004, z0 + dz);
        pushV(0, 0.002, z0 + dz * 0.52);
        idx.push(base, base + 1, base + 3, base + 1, base + 2, base + 3);
        vOff += 4;
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Cria BufferGeometry de folha suculenta espessa, côncava e afilada em ponta (Agave tequilana / americana), ancorada em (0,0,0) → +Z. */
export function geoFolhaSuculenta(larg = 0.085, esp = 0.032, comp = 0.78, curv = 0.14, segs = 10) {
  const pos = [];
  const idx = [];
  // Seção fechada de 4 pontos por corte (borda esq, dorso inferior, borda dir, canaleta superior côncava)
  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    const envW = u === 1 ? 0.01 : Math.sin(Math.pow(u, 0.55) * Math.PI * 0.82 + 0.18) * (1 - Math.pow(u, 1.8) * 0.94);
    const w = larg * envW;
    const e = esp * (1 - u * 0.88);
    const z = u * comp;
    const y = Math.sin(u * Math.PI * 0.72) * curv - Math.pow(u, 2.2) * curv * 0.55;
    pos.push(
      -w, y + e * 0.42, z, // 0: borda esquerda
      0, y - e * 0.65, z,  // 1: quilha inferior carnuda
      w, y + e * 0.42, z,  // 2: borda direita
      0, y + e * 0.12, z,  // 3: calha superior côncava
    );
    if (i < segs) {
      const a = i * 4, b = (i + 1) * 4;
      for (let s = 0; s < 4; s++) {
        const sn = (s + 1) % 4;
        idx.push(a + s, b + s, a + sn, a + sn, b + s, b + sn);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return folhaComUV(g);
}

/** Torrão orgânico de solo escuro com relevo suave, torrõezinhos e raízes fibrosas emergindo na base da planta/muda. */
export function torraoSolo({ raio = 0.34, alt = 0.085, corSolo = 0x5c3e26, comRaizes = true } = {}) {
  const g = new THREE.Group();
  const base = malha(new THREE.CylinderGeometry(raio * 0.94, raio * 1.08, alt, 18), 'solo', corSolo);
  base.position.y = alt / 2;
  base.receiveShadow = true;
  g.add(base);
  // Domo suave central de solo orgânico mais úmido
  const domo = malha(new THREE.SphereGeometry(raio * 0.92, 16, 8, 0, TAU, 0, Math.PI / 2), 'solo', lerpCor(corSolo, 0x3b2615, 0.25));
  domo.scale.y = (alt * 0.45) / (raio * 0.92);
  domo.position.y = alt * 0.92;
  domo.receiveShadow = true;
  g.add(domo);
  // Pequenos torrões / seixos orgânicos pousados sobre a superfície do solo
  for (let i = 0; i < 9; i++) {
    const a = i * 2.39996;
    const rr = raio * (0.28 + ((i * 19) % 10) * 0.055);
    const clod = malha(new THREE.DodecahedronGeometry(raio * (0.045 + (i % 3) * 0.015), 0), 'solo', i % 2 ? lerpCor(corSolo, 0x2c1b0e, 0.35) : lerpCor(corSolo, 0x8b6b4a, 0.28));
    clod.scale.set(1.2, 0.55, 0.95);
    clod.position.set(Math.cos(a) * rr, alt + 0.008, Math.sin(a) * rr);
    clod.rotation.set(i, i * 0.7, 0);
    g.add(clod);
  }
  // Raízes superficiais fibrosas irradiando da coroa até mergulhar no torrão
  if (comRaizes) {
    for (let r = 0; r < 6; r++) {
      const a = (r / 6) * TAU + 0.22;
      const len = raio * (0.36 + (r % 3) * 0.12);
      const crv = tubo(
        [
          V(Math.cos(a) * raio * 0.06, alt + 0.025, Math.sin(a) * raio * 0.06),
          V(Math.cos(a + 0.12) * len * 0.58, alt + 0.016, Math.sin(a + 0.12) * len * 0.58),
          V(Math.cos(a - 0.08) * len, alt - 0.005, Math.sin(a - 0.08) * len),
        ],
        { raio: Math.max(0.0045, raio * 0.016), chave: 'casca', cor: 0x6f4e32, flanges: false },
      );
      g.add(crv);
    }
  }
  return g;
}

/** Canteiro de solo agrícola com leiras/sulcos de plantio, borda de solo e estacas de madeira nos cantos. */
export function canteiroSolo(w, d, { sulcos = 5, corSolo = 0x5f4027, estacas = true } = {}) {
  const g = new THREE.Group();
  g.name = 'Canteiro · terra revolvida e leiras';
  const base = caixa(w, 0.048, d, 'solo', corSolo);
  base.position.y = 0.024;
  base.castShadow = false;
  g.add(base);
  const geo = new THREE.PlaneGeometry(w,d,Math.min(58,Math.max(18,Math.ceil(w*3.5))),Math.min(82,Math.max(16,sulcos*8)));
  geo.rotateX(-Math.PI/2);
  const vp = geo.getAttribute('position');
  const cor = new Float32Array(vp.count*3);
  const borda=d*.42, passo=sulcos>1?(borda*2)/(sulcos-1):d;
  for (let i=0;i<vp.count;i++) {
    const x=vp.getX(i),z=vp.getZ(i);
    const bordaX=THREE.MathUtils.smoothstep(w*.5-Math.abs(x),0,.23);
    const bordaZ=THREE.MathUtils.smoothstep(d*.5-Math.abs(z),0,.15);
    const centro = sulcos>1 ? -borda + THREE.MathUtils.clamp(Math.round((z+borda)/passo),0,sulcos-1)*passo : 0;
    const varZ=z-centro+Math.sin(x*1.7+centro*4)*.025+Math.sin(x*3.9-centro)*.012;
    const leira=sulcos>0? Math.exp(-((varZ/Math.min(.20,passo*.31))**2)) : 0;
    const torroes=.005*Math.sin(x*10.3+z*6.3)*Math.cos(z*15.4-x*2) + .003*Math.cos(x*19.7-z*7.6);
    const margem=bordaX*bordaZ;
    vp.setY(i,.0482+margem*(.011+.123*leira+torroes));
    // Base sombreada nos sulcos e um pouco de terra seca no ombro de cada leira.
    const seco=leira*.25 + Math.sin(x*1.10+centro*1.9)*.072 + Math.sin(x*4.8-z*5)*.033;
    const mancha=1-margem*(.34-seco);
    cor[i*3]=mancha;
    cor[i*3+1]=mancha*(.94+Math.max(0,seco)*.12);
    cor[i*3+2]=mancha*(.85+Math.max(0,seco)*.20);
  }
  geo.setAttribute('color',new THREE.BufferAttribute(cor,3));
  geo.computeVertexNormals();
  const topo = uvChao(malha(geo,'soloLeira',corSolo),{metros:1.15});
  topo.castShadow=false;
  g.add(topo);
  if (estacas) {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const p = cilindro(0.035, 0.042, 0.48, 'madeira', null, 7);
      p.position.set(sx * (w / 2 - 0.12), 0.23, sz * (d / 2 - 0.12));
      g.add(p);
    }
  }
  return g;
}
