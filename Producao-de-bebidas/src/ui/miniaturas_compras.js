import { h } from './dom.js';
import {eMiniaturaEspecial,fallbackMiniaturaEspecial,idFuncionarioMiniatura} from './fontes_miniaturas_gestao.js';

// Mesmo tamanho do estúdio (estudio_miniaturas.js).
const LARGURA = 352, ALTURA = 220;

export function miniaturaCompra(id,{retrato=false}={}) {
  const fallback=eMiniaturaEspecial(id)?fallbackMiniaturaEspecial(id):null;
  return h('div',{class:'jogo-miniatura-compra'+(retrato?' jogo-miniatura-funcionario':''),'aria-hidden':'true'},
    h('img',{alt:'',width:LARGURA,height:ALTURA,src:fallback,'data-miniatura-compra':id,
      'data-miniatura-estado':fallback?'ilustracao':null,decoding:'async',draggable:false}));
}
export const miniaturaFuncionario=(p,setor)=>miniaturaCompra(idFuncionarioMiniatura(p,setor),{retrato:true});

export function miniaturasCompras() {
  const cache=new Map(), fila=new Set();
  let estudio,montarEstudio,carregando,quadro,liberar,indisponivel=false;
  const agendarQuadro=globalThis.requestAnimationFrame?.bind(globalThis)??(fn=>setTimeout(fn,0));
  const cancelarQuadro=globalThis.cancelAnimationFrame?.bind(globalThis)??clearTimeout;
  const liberarEstudio=()=>{
    clearTimeout(liberar);liberar=null;
    estudio?.descartar();estudio=null;
  };
  const mostrar=(imagem,url)=>{
    imagem.src=url;imagem.dataset.miniaturaEstado='pronta';
  };
  function carregarEstudio(){
    carregando??=import('./estudio_miniaturas.js').then(m=>{montarEstudio=m.montarEstudio;},erro=>{
      console.error('Miniaturas 3D',erro);indisponivel=true;fila.clear();
    }).then(agendar);
  }
  function agendar(){
    if(quadro!=null||!fila.size||indisponivel)return;
    if(!montarEstudio){carregarEstudio();return;}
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

