import * as T from '../../vendor/three.module.js';
import { materialCorpo } from './formas_corpo.js';
const corpo=materialCorpo(0xffffff,1,true);

// Personagens fixos usam as mesmas malhas e tintas, mas a GPU recebe placas,
// roupas e rosto em poucas chamadas. A hierarquia original ainda move mãos,
// dedos e expressões (inclusive quando muda o modelo por distância).
export function instanciarAvatar(raiz) {
  const lotes=new Map(), mapa=new Map(), ativos=[];
  const identidade=new T.Matrix4();
  raiz.traverse(o=>{
    const m=o.material;
    if(!o.isMesh||o.isInstancedMesh||o.children.length||m?.userData.corpo===undefined||m.metalness>0||m.transparent||m.map||m.vertexColors||
      m.side!==T.FrontSide||m.flatShading||m.wireframe||o.castShadow||o.layers.mask!==1)return;
    const k=o.geometry.uuid+'|'+o.receiveShadow+'|'+o.renderOrder;
    if(!lotes.has(k))lotes.set(k,[]);
    lotes.get(k).push(o);
  });
  for(const originais of lotes.values()) {
    if(originais.length<2)continue;
    // O tipo da superfície acompanha cada instância; por isso a geometria do lote é uma cópia leve da original.
    const modelo=originais[0],geo=new T.BufferGeometry();
    geo.index=modelo.geometry.index;
    for(const k in modelo.geometry.attributes)geo.setAttribute(k,modelo.geometry.attributes[k]);
    const tipos=new T.InstancedBufferAttribute(new Float32Array(originais.length),1);tipos.setUsage(T.DynamicDrawUsage);
    geo.setAttribute('aTipo',tipos);
    const inst=new T.InstancedMesh(geo,corpo,originais.length);
    inst.name='Peças articuladas em lote';inst.receiveShadow=modelo.receiveShadow;inst.renderOrder=modelo.renderOrder;
    inst.instanceMatrix.setUsage(T.DynamicDrawUsage);inst.userData.ignorarRaio=true;inst.raycast=()=>{};
    inst.boundingSphere=new T.Sphere(new T.Vector3(0,1,0),2.25);
    inst.count=0;
    for(const o of originais){
      o.layers.disable(0);
      mapa.set(o,inst);
    }
    raiz.add(inst);ativos.push(inst);
  }
  // Um percurso local por pose, sem recalcular a matriz do mundo de cada folha.
  const locais=new WeakMap();
  function visitar(o,pai) {
    if(!o.visible||o.isInstancedMesh)return;
    o.updateMatrix();
    let m=locais.get(o);
    if(!m)locais.set(o,m=new T.Matrix4());
    m.multiplyMatrices(pai,o.matrix);
    const dest=mapa.get(o);
    if(dest){
      const i=dest.count++;
      dest.setMatrixAt(i,m);
      dest.setColorAt(i,o.material.color);
      dest.geometry.attributes.aTipo.array[i]=o.material.userData.corpo;
    }
    for(const filho of o.children)visitar(filho,m);
  }
  function atualizar() {
    for(const o of ativos)o.count=0;
    for(const o of raiz.children)visitar(o,identidade);
    for(const o of ativos){o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true;o.geometry.attributes.aTipo.needsUpdate=true;}
  }
  atualizar();
  return {atualizar,descartar(){for(const o of ativos){o.removeFromParent();o.dispose();}}};
}
