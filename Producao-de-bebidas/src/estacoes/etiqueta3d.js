import * as THREE from '../../vendor/three.module.js';

export function etiqueta3D({ largura, altura, titulo, subtitulo, faixa = '#225e59', fundo = '#f8f4e8', texto = '#192c2e', escalaTitulo = .34 }) {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = Math.round(canvas.width * altura / largura);
  const ctx = canvas.getContext('2d');
  const { width: w, height: h } = canvas;
  ctx.fillStyle = fundo;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = faixa;
  ctx.fillRect(0, 0, w, h * .17);
  ctx.strokeStyle = faixa;
  ctx.lineWidth = Math.max(3, h * .02);
  ctx.strokeRect(4, 4, w - 8, h - 8);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = texto;
  ctx.font = `800 ${Math.min(w * .20, h * escalaTitulo)}px sans-serif`;
  ctx.fillText(titulo, w / 2, h * (subtitulo ? .48 : .56), w * .88);
  if (subtitulo) {
    ctx.font = `650 ${Math.min(w * .092, h * .2)}px sans-serif`;
    ctx.fillText(subtitulo, w / 2, h * .76, w * .88);
  }
  const textura = new THREE.CanvasTexture(canvas);
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.anisotropy = 4;
  const placa = new THREE.Mesh(new THREE.PlaneGeometry(largura, altura), new THREE.MeshBasicMaterial({ map: textura, toneMapped: false }));
  placa.userData.ignorarRaio = true;
  return placa;
}
