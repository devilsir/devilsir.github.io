import * as THREE from '../../vendor/three.module.js';
import { materiaisCatalogoJogo,modeloCatalogoJogo } from '../estacoes/modelos_catalogo_jogo.js';
import { h } from './dom.js';

const LARGURA = 352, ALTURA = 220, PROPORCAO = LARGURA/ALTURA;

export function miniaturaCompra(id) {
  return h('div',{class:'jogo-miniatura-compra','aria-hidden':'true'},
    h('img',{alt:'',width:LARGURA,height:ALTURA,'data-miniatura-compra':id,decoding:'async'}));
}

function montarEstudio() {
  const render = new THREE.WebGLRenderer({alpha:true,antialias:true});
  render.setSize(LARGURA,ALTURA,false);
  render.setClearColor(0x000000,0);
  render.outputColorSpace = THREE.SRGBColorSpace;
  render.toneMapping = THREE.ACESFilmicToneMapping;
  render.toneMappingExposure = 1.13;
  const cena = new THREE.Scene();
  const materiais = materiaisCatalogoJogo();
  const camera = new THREE.OrthographicCamera(-1,1,1,-1,.1,30);
  camera.position.set(4.1,3.05,5.2);
  camera.lookAt(0,0,0);
  camera.updateMatrixWorld();
  const principal = new THREE.DirectionalLight(0xffebd2,2.65);
  principal.position.set(1,5,3.5);
  const recorte = new THREE.DirectionalLight(0xccedff,2.15);
  recorte.position.set(-2,3,-3);
  cena.add(principal,recorte,new THREE.HemisphereLight(0xe1f3f5,0x8d715d,1.7));

  const tela = document.createElement('canvas');
  tela.width = tela.height = 64;
  const ctx = tela.getContext('2d');
  const grad = ctx.createRadialGradient(32,32,3,32,32,32);
  grad.addColorStop(0,'#0b181c64'); grad.addColorStop(.56,'#0b181c3d'); grad.addColorStop(1,'#0b181c00');
  ctx.fillStyle = grad;
  ctx.fillRect(0,0,64,64);
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.MeshBasicMaterial({
    map:new THREE.CanvasTexture(tela),transparent:true,depthWrite:false,toneMapped:false,
  }));
  sombra.rotation.x = -Math.PI/2;
  sombra.renderOrder = -1;
  cena.add(sombra);

  const caixa = new THREE.Box3(), centro = new THREE.Vector3(), tamanho = new THREE.Vector3(), ponto = new THREE.Vector3();
  return {
    desenhar(id) {
      const objeto = modeloCatalogoJogo(id,materiais);
      caixa.setFromObject(objeto).getCenter(centro);
      caixa.getSize(tamanho);
      objeto.position.copy(centro).negate();
      cena.add(objeto);
      sombra.position.y = -tamanho.y/2-.022;
      sombra.scale.set(Math.max(.4,tamanho.x*.65),Math.max(.32,tamanho.z*.67),1);
      let xMax = 0, yMax = 0;
      for (const x of [-1,1]) for (const y of [-1,1]) for (const z of [-1,1]) {
        ponto.set(x*tamanho.x/2,y*tamanho.y/2,z*tamanho.z/2).applyMatrix4(camera.matrixWorldInverse);
        xMax = Math.max(xMax,Math.abs(ponto.x));
        yMax = Math.max(yMax,Math.abs(ponto.y));
      }
      const meiaAltura = Math.max(yMax,xMax/PROPORCAO)*1.10;
      Object.assign(camera,{left:-meiaAltura*PROPORCAO,right:meiaAltura*PROPORCAO,top:meiaAltura,bottom:-meiaAltura});
      camera.updateProjectionMatrix();
      try {
        render.render(cena,camera);
        return render.domElement.toDataURL('image/webp',.88);
      } finally {
        cena.remove(objeto);
        objeto.traverse(o => o.geometry?.dispose());
      }
    },
    descartar() {
      sombra.geometry.dispose(); sombra.material.map.dispose(); sombra.material.dispose();
      for (const mat of Object.values(materiais)) mat.dispose();
      render.dispose();
      render.forceContextLoss();
    },
  };
}

export function miniaturasCompras() {
  const cache = new Map(), fila = new Set();
  let estudio, quadro, indisponivel = false;

  function agendar() {
    if (quadro != null || !fila.size) return;
    quadro = requestAnimationFrame(() => {
      quadro = null;
      for (let i=0;i<2 && fila.size;i++) {
        const imagem = fila.values().next().value;
        fila.delete(imagem);
        if (!imagem.isConnected || !imagem.getClientRects().length) continue;
        const id = imagem.dataset.miniaturaCompra;
        try {
          if (!cache.has(id)) {
            estudio ??= montarEstudio();
            cache.set(id,estudio.desenhar(id));
          }
          imagem.src = cache.get(id);
        } catch (erro) {
          indisponivel = true;
          fila.clear();
          console.warn('Miniaturas 3D do catálogo indisponíveis.',erro);
          break;
        }
      }
      agendar();
    });
  }

  const observador = new IntersectionObserver(entradas => {
    for (const {target,isIntersecting} of entradas) {
      if (!isIntersecting) continue;
      observador.unobserve(target);
      if (!indisponivel) fila.add(target);
    }
    agendar();
  },{rootMargin:'130px'});

  function limpar() {
    observador.disconnect();
    fila.clear();
    if (quadro != null) cancelAnimationFrame(quadro);
    quadro = null;
  }

  return {limpar,
    observar(corpo) {
      limpar();
      for (const imagem of corpo.querySelectorAll('[data-miniatura-compra]')) {
        const url = cache.get(imagem.dataset.miniaturaCompra);
        if (url) imagem.src = url;
        else if (!indisponivel) observador.observe(imagem);
      }
    },
    descartar() {
      limpar();
      estudio?.descartar();
      estudio = null;
    },
  };
}
