import * as THREE from '../../vendor/three.module.js';

// Pequenas texturas tonais, compartilhadas pelas embalagens e geradas uma vez.
const tramas = new Map();
export function tramaEmbalagem(tipo) {
  if (tramas.has(tipo)) return tramas.get(tipo);
  const tamanho = 128;
  const dados = new Uint8Array(tamanho * tamanho * 4);
  for (let y = 0; y < tamanho; y++) for (let x = 0; x < tamanho; x++) {
    const ruido = (((x * 11939) ^ (y * 23311) ^ ((x*y)*2137)) & 255) / 255;
    const fibra = Math.sin(x * Math.PI / 4 + Math.sin(y * Math.PI / 8) * .17);
    const cruz = Math.sin(y * Math.PI / 4 + Math.sin(x * Math.PI / 8) * .18);
    const passada = ((x >> 2) + (y >> 2)) & 1;
    const v = tipo === 'juta'
      ? 220 + 24 * (passada ? fibra : cruz) - 16 * Math.max(fibra * cruz, 0) + 13 * ruido
      : 240 + 8 * ruido + 5 * Math.sin(x * Math.PI / 32 + y * Math.PI / 8) - Number(ruido < .028) * 29;
    const p = (y*tamanho+x)*4;
    for (let c=0;c<3;c++) dados[p+c]=THREE.MathUtils.clamp(v,0,255);
    dados[p+3]=255;
  }
  const t = new THREE.DataTexture(dados,tamanho,tamanho,THREE.RGBAFormat);
  t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 2;
  t.needsUpdate = true;
  tramas.set(tipo,t);
  return t;
}
