// Capim e flores do campo, com vento calculado na placa de vídeo: milhares de folhas em duas chamadas de desenho.
import * as THREE from '../../vendor/three.module.js';
import { grupo } from '../render/kit.js';
import { RELOGIO } from '../render/refino.js';
import { movimentoReduzido } from '../render/movimento.js';

const PARADO = { value: 0 };
const sorteio = (s) => () => (s = (s * 48271) % 2147483647) / 2147483647;

/** Tufo de folhas curvas; a cor vai do pé escuro à ponta clara. */
function geometriaTufo(folhas, alt) {
  const pos = [], cor = [], ind = [], r = sorteio(977);
  for (let f = 0; f < folhas; f++) {
    const a = f / folhas * Math.PI * 2 + r() * .9, h = alt * (.6 + r() * .55), cai = h * (.28 + r() * .42), w = .011 + r() * .008, bx = Math.cos(a) * .035 * r(), bz = Math.sin(a) * .035 * r(), px = -Math.sin(a) * w, pz = Math.cos(a) * w, ini = pos.length / 3;
    for (const [u, l] of [[0, 1], [.45, .8], [.8, .42]]) for (const s of [-1, 1]) { pos.push(bx + Math.cos(a) * cai * u * u + px * l * s, h * u, bz + Math.sin(a) * cai * u * u + pz * l * s); const c = .34 + u * .62; cor.push(c, c, c); }
    pos.push(bx + Math.cos(a) * cai, h * .96, bz + Math.sin(a) * cai); cor.push(1.08, 1.05, .92);
    ind.push(ini, ini + 1, ini + 2, ini + 1, ini + 3, ini + 2, ini + 2, ini + 3, ini + 4, ini + 3, ini + 5, ini + 4, ini + 4, ini + 5, ini + 6);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  // Normais para cima: a relva recebe luz como o chão, sem faixas escuras entre as folhas.
  g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  g.setIndex(ind);
  return g;
}

function geometriaFlor() {
  const pos = [], cor = [], ind = [], h = .3;
  const quad = (pts, c) => { const i = pos.length / 3; for (const p of pts) { pos.push(...p); cor.push(...c); } ind.push(i, i + 1, i + 2, i, i + 2, i + 3); };
  quad([[-.004, 0, 0], [.004, 0, 0], [.004, h, 0], [-.004, h, 0]], [.2, .34, .12]);
  // Pétalas em leque; brancas aqui, a cor de cada flor vem da instância
  for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), w = .016, l = .042; quad([[c * .008 - s * w * .4, h, s * .008 + c * w * .4], [c * l * .7 - s * w, h + .012, s * l * .7 + c * w], [c * l, h + .008, s * l], [c * l * .7 + s * w, h + .012, s * l * .7 - c * w]], [1, 1, 1]); }
  quad([[-.012, h + .012, -.012], [.012, h + .012, -.012], [.012, h + .012, .012], [-.012, h + .012, .012]], [1.1, .72, .16]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  g.setIndex(ind);
  return g;
}

function materialVento(forca) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    s.uniforms.ventoT = movimentoReduzido() ? PARADO : RELOGIO;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float ventoT;').replace('#include <begin_vertex>', `#include <begin_vertex>
      { vec3 b = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz; float f = ventoT * 1.5 + b.x * 0.42 + b.z * 0.31;
        float rajada = 0.55 + 0.45 * sin(ventoT * 0.37 + b.x * 0.08), k = position.y * position.y * ${forca.toFixed(2)};
        transformed.x += (sin(f) + 0.35 * sin(f * 2.7 + 1.3)) * k * rajada; transformed.z += cos(f * 0.8 + 0.7) * k * 0.6 * rajada; }`);
    // Verso da folha com a mesma luz da frente: sem isto o Three.js inverte a normal e o capim fica preto.
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);');
  };
  m.customProgramCacheKey = () => `vento${forca}`;
  return m;
}

/** Espalha capim ao redor do cultivo (`livre` = retângulo [xMin, xMax, zMin, zMax] sem relva). */
export function relva({ raio = 24, tufos = 1500, flores = 150, livre = [-10.5, 10.5, -5.2, 5.4], semente = 31 } = {}) {
  const g = grupo('Relva ao vento'), r = sorteio(semente), o = new THREE.Object3D(), cor = new THREE.Color();
  const espalhar = (geo, mat, n, tamanho, pintar) => {
    const m = new THREE.InstancedMesh(geo, mat, n);
    for (let i = 0; i < n; i++) {
      let x, z, d;
      do { const a = r() * Math.PI * 2; d = Math.sqrt(r()) * raio; x = Math.cos(a) * d; z = Math.sin(a) * d + 3; } while (x > livre[0] && x < livre[1] && z > livre[2] && z < livre[3]);
      o.position.set(x, 0, z); o.rotation.set(0, r() * 6.28, 0);
      const s = tamanho * (.7 + r() * .75); o.scale.set(s, s * (.8 + r() * .5), s); o.updateMatrix();
      m.setMatrixAt(i, o.matrix); m.setColorAt(i, pintar(cor, r, i));
    }
    m.castShadow = false; m.receiveShadow = false; m.userData.ignorarRaio = true; m.raycast = () => {};
    m.computeBoundingSphere();
    g.add(m);
  };
  espalhar(geometriaTufo(9, .3), materialVento(1.05), tufos, 1.25, (c, q) => c.setHSL(.2 + q() * .075, .4 + q() * .18, .27 + q() * .13));
  const tons = [0xf6efe0, 0xe9c24c, 0xb58ad0, 0xe08a6a, 0xf3f0ea];
  espalhar(geometriaFlor(), materialVento(.7), flores, 1.05, (c, q, i) => c.setHex(tons[i % tons.length]));
  return g;
}
