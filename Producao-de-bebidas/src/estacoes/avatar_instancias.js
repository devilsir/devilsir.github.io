import * as T from '../../vendor/three.module.js';
const fosco=new T.MeshLambertMaterial();

// Personagens fixos usam as mesmas malhas e tintas, mas a GPU recebe placas,
// roupas e rosto em poucas chamadas. A hierarquia original ainda move mãos,
// dedos e expressões (inclusive quando muda o modelo por distância).
export function instanciarAvatar(raiz) {
  const lotes=new Map(), mapa=new Map(), ativos=[];
  const identidade=new T.Matrix4();
  raiz.traverse(o=>{
    const m=o.material;
    if(!o.isMesh||o.isInstancedMesh||o.children.length||!m?.isMeshLambertMaterial||m.transparent||m.map||m.vertexColors||
      m.side!==T.FrontSide||m.flatShading||m.wireframe||o.castShadow||o.layers.mask!==1)return;
    const k=o.geometry.uuid+'|'+o.receiveShadow+'|'+o.renderOrder;
    if(!lotes.has(k))lotes.set(k,[]);
    lotes.get(k).push(o);
  });
  for(const originais of lotes.values()) {
    if(originais.length<3)continue;
    const modelo=originais[0],inst=new T.InstancedMesh(modelo.geometry,fosco,originais.length);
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
    }
    for(const filho of o.children)visitar(filho,m);
  }
  function atualizar() {
    for(const o of ativos)o.count=0;
    for(const o of raiz.children)visitar(o,identidade);
    for(const o of ativos){o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true;}
  }
  atualizar();
  return {atualizar,descartar(){for(const o of ativos){o.removeFromParent();o.dispose();}}};
}
