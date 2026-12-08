import * as THREE from '../../vendor/three.module.js';
import { h } from './dom.js';

export function previa3D(rotulo, { alvo = 1, distancia = 4.6, theta = Math.PI, elevacao = .2 } = {}) {
  const canvas = h('canvas', { class:'previa-3d', tabindex:'0', role:'img', 'aria-label':rotulo, width:520, height:430 });
  try {
    const renderer = new THREE.WebGLRenderer({ canvas, antialias:true, alpha:true });
    renderer.setSize(520, 430, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    const cena = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(37, 520 / 430, .025, 50);
    const luz = new THREE.DirectionalLight(0xfff2d8, 2.5);
    luz.position.set(-2,5,-4);
    const recorte = new THREE.DirectionalLight(0xbedcff, 1.32);
    recorte.position.set(3,2,3);
    const suporte = new THREE.Group();
    cena.add(luz, recorte, new THREE.HemisphereLight(0xe4f0ff,0xb1a58e,2.05),suporte);
    let angulo = theta, arrastando = false, ultimoX, quadro = 0, animar, ultimoTempo;
    function desenhar() {
      cam.position.set(Math.sin(angulo)*distancia, alvo + distancia*elevacao, Math.cos(angulo)*distancia);
      cam.lookAt(0,alvo,0);
      renderer.render(cena,cam);
    }
    function agendar() {
      if (quadro) return;
      quadro = requestAnimationFrame(t => {
        quadro = 0;
        if (!canvas.isConnected || !canvas.getClientRects().length) { animar = null; return; }
        const dt = ultimoTempo == null ? 0 : Math.min(.05, (t - ultimoTempo) / 1000);
        ultimoTempo = t;
        animar?.(dt);
        desenhar();
        if (animar) agendar();
      });
    }
    canvas.addEventListener('pointerdown', e => { arrastando = true; ultimoX = e.clientX; canvas.setPointerCapture?.(e.pointerId); });
    canvas.addEventListener('pointermove', e => { if (arrastando) { angulo -= (e.clientX - ultimoX) * .011; ultimoX = e.clientX; agendar(); } });
    for (const evento of ['pointerup','pointercancel','lostpointercapture']) canvas.addEventListener(evento, () => { arrastando = false; });
    canvas.addEventListener('keydown', e => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      angulo += e.key === 'ArrowLeft' ? -.16 : .16;
      agendar();
    });
    return { el:canvas, desenhar, animar(fn) { animar = fn; ultimoTempo = null; if (fn) agendar(); },
      enquadrar({ alvo:y, distancia:raio, elevacao:subida, theta:giro = angulo }) {
        alvo = y; distancia = raio; elevacao = subida; angulo = giro; desenhar();
      },
      mostrar(obj) { animar = null; suporte.clear(); suporte.add(obj); desenhar(); } };
  } catch {
    return { el: h('p', { class:'fonte' }, 'A prévia 3D está indisponível neste dispositivo.'), mostrar() {}, desenhar() {}, animar() {}, enquadrar() {} };
  }
}
