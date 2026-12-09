import * as THREE from '../../vendor/three.module.js';

const guardados = new WeakMap();
/** Three pula desenho, mas atualiza matrizes de filhos de grupos visibility=false. */
export function pausarMatrizesOcultas(obj,podeAtualizar) {
  if(!obj)return obj;
  const guardado=guardados.get(obj);
  if(guardado){if(podeAtualizar)guardado.add(podeAtualizar);return obj;}
  const predicados=new Set(podeAtualizar?[podeAtualizar]:[]);
  const original=obj.updateMatrixWorld;
  obj.updateMatrixWorld=function(forcar) {
    if(!this.visible)return;
    for(const pode of predicados)if(!pode())return;
    return original.call(this,forcar);
    // Só a travessia de render é podada. updateWorldMatrix explícita
    // permanece para o jogo reposicionar um objeto oculto.
  };
  guardados.set(obj,predicados);
  return obj;
}
export function criarVisibilidadeInteriores() {
  const frustum=new THREE.Frustum(), vp=new THREE.Matrix4(), box=new THREE.Box3();
  let posicao=null,pronto=false;
  function preparar(camera) {
    posicao=camera?.position??null;
    pronto=!!camera?.isCamera;
    if(pronto)frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  }
  function ver(area,{proximo=3,remoto=29,margem=1,alto=5,yMin=0,sempre=false}={}) {
    if(sempre||!posicao)return true;
    const [x1,x2,z1,z2]=area,{x,y,z}=posicao;
    const dx=Math.max(0,x1-x,x-x2), dz=Math.max(0,z1-z,z-z2);
    const d2=dx*dx+dz*dz;
    if(d2<=proximo**2&&y>yMin-1&&y<alto+4)return true;
    if(d2>remoto**2)return false;
    if(!pronto)return true;
    // Caixa conservadora: preserve interiores avistados por janelas/portas e
    // não recorte nos cantos do quadro durante giros suaves de câmera.
    box.min.set(x1-margem,yMin-.25,z1-margem);
    box.max.set(x2+margem,alto+.25,z2+margem);
    return frustum.intersectsBox(box);
  }
  return {preparar,ver};
}
