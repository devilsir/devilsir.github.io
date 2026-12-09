import * as THREE from '../../vendor/three.module.js';
import { materiaisCatalogoJogo,modeloCatalogoJogo } from '../estacoes/modelos_catalogo_jogo.js';
import { h } from './dom.js';
import {eMiniaturaEspecial,fallbackMiniaturaEspecial,idFuncionarioMiniatura,modeloMiniaturaEspecial} from './fontes_miniaturas_gestao.js';

const LARGURA = 352, ALTURA = 220, PROPORCAO = LARGURA/ALTURA;

export function miniaturaCompra(id,{retrato=false}={}) {
  const fallback=eMiniaturaEspecial(id)?fallbackMiniaturaEspecial(id):null;
  return h('div',{class:'jogo-miniatura-compra'+(retrato?' jogo-miniatura-funcionario':''),'aria-hidden':'true'},
    h('img',{alt:'',width:LARGURA,height:ALTURA,src:fallback,'data-miniatura-compra':id,
      'data-miniatura-estado':fallback?'ilustracao':null,decoding:'async',draggable:false}));
}
export const miniaturaFuncionario=(p,setor)=>miniaturaCompra(idFuncionarioMiniatura(p,setor),{retrato:true});

function montarEstudio() {
  const canvas=document.createElement('canvas');
  const context=canvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true});
  if(!context)throw new Error('WebGL indisponível');
  const render = new THREE.WebGLRenderer({canvas,context,alpha:true,antialias:true,preserveDrawingBuffer:true});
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
      const especial=eMiniaturaEspecial(id)?modeloMiniaturaEspecial(id):null;
      const objeto=especial?.objeto??modeloCatalogoJogo(id,materiais);
      caixa.setFromObject(objeto).getCenter(centro);
      caixa.getSize(tamanho);
      const retrato=Boolean(especial?.funcionario);
      camera.position.set(...(retrato?[.92,.39,-4.65]:[4.1,3.05,5.2]));camera.lookAt(0,0,0);camera.updateMatrixWorld();
      principal.position.set(1,5,retrato?-3.5:3.5);recorte.position.set(-2,3,retrato?3:-3);
      if(retrato){centro.y=caixa.min.y+tamanho.y*.749;tamanho.y*=.56;tamanho.x*=.845;}
      objeto.position.sub(centro);
      sombra.visible=!retrato;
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
        if(especial)especial.descartar();else objeto.traverse(o => o.geometry?.dispose());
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
  const cache=new Map(), fila=new Set();
  let estudio,quadro,liberar,indisponivel=false;
  const agendarQuadro=globalThis.requestAnimationFrame?.bind(globalThis)??(fn=>setTimeout(fn,0));
  const cancelarQuadro=globalThis.cancelAnimationFrame?.bind(globalThis)??clearTimeout;
  const liberarEstudio=()=>{
    clearTimeout(liberar);liberar=null;
    estudio?.descartar();estudio=null;
  };
  const mostrar=(imagem,url)=>{
    imagem.src=url;imagem.dataset.miniaturaEstado='pronta';
  };
  function agendar(){
    if(quadro!=null||!fila.size||indisponivel)return;
    quadro=agendarQuadro(()=>{
      quadro=null;
      const imagem=fila.values().next().value;fila.delete(imagem);
      if(!imagem?.isConnected||!imagem.getClientRects().length){agendar();return;}
      const id=imagem.dataset.miniaturaCompra;
      if(!estudio){
        try{estudio=montarEstudio();}
        catch{indisponivel=true;fila.clear();return;}
      }
      try{
        if(!cache.has(id)){
          const url=estudio.desenhar(id);
          if(!url?.startsWith('data:image/'))throw new Error('Captura vazia');
          if(cache.size>=128)cache.delete(cache.keys().next().value);
          cache.set(id,url);
        }
        mostrar(imagem,cache.get(id));
      }catch{imagem.dataset.miniaturaEstado='ilustracao';}
      clearTimeout(liberar);
      liberar=setTimeout(liberarEstudio,4200);
      agendar();
    });
  }
  const observador=typeof IntersectionObserver!=='function'?null:new IntersectionObserver(entradas=>{
    for(const {target,isIntersecting} of entradas){
      if(!isIntersecting)continue;
      observador.unobserve(target);
      if(!indisponivel)fila.add(target);
    }
    agendar();
  },{rootMargin:'90px'});
  function limpar(){
    observador?.disconnect();fila.clear();
    if(quadro!=null)cancelarQuadro(quadro);
    quadro=null;
  }
  return {limpar,
    observar(corpo){
      limpar();
      for(const imagem of corpo.querySelectorAll('[data-miniatura-compra]')){
        const url=cache.get(imagem.dataset.miniaturaCompra);
        if(url)mostrar(imagem,url);
        else if(!indisponivel){
          if(observador)observador.observe(imagem);
          else fila.add(imagem);
        }
      }
      agendar();
    },
    descartar(){limpar();liberarEstudio();cache.clear();},
  };
}

