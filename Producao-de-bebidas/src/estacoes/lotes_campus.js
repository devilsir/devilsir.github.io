import * as THREE from '../../vendor/three.module.js';

// Agrupa apenas malhas opacas estáticas e irmãs. As transformações já incluem
// o giro final definido pelo cenário; as malhas interativas ficam intactas.
export function agruparMalhasEstaticas(objetos,{descartarGeometria,bloquearRaio=false}={}){
  const lotes=new Map(), escala=new THREE.Vector3(), matriz=new THREE.Matrix4(), geometrias=new Set();
  for(const o of objetos){
    if(!o.parent||!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||!o.visible||o.children.length
      ||Array.isArray(o.material)||o.material.transparent||o.material.wireframe||o.name
      ||o.userData.interacao||o.userData.clique||o.userData.controle3D)continue;
    const g=o.geometry,p=g.parameters;
    let perfil=g.uuid,sx=1,sy=1,sz=1;
    if(g.type==='BoxGeometry'&&p){
      // Caixas de tamanhos parecidos dividem o modelo; com medidas muito diferentes a quina arredondada esticaria.
      perfil='caixa:'+[p.width,p.height,p.depth].map(v=>Math.round(Math.log2(Math.max(v,1e-4))*1.4)).join(':')+':'+p.widthSegments+':'+p.heightSegments+':'+p.depthSegments;[sx,sy,sz]=[p.width,p.height,p.depth];}
    else if(g.type==='SphereGeometry'&&p){perfil='esfera:'+p.widthSegments+':'+p.heightSegments+':'+p.phiStart+':'+p.phiLength+':'+p.thetaStart+':'+p.thetaLength;sx=sy=sz=p.radius;}
    const chave=[o.parent.uuid,perfil,o.material.uuid,o.castShadow,o.receiveShadow,o.renderOrder,o.layers.mask,o.userData.neveSuperficie||'',o.userData.ignorarRaio||false].join('|');
    if(!lotes.has(chave))lotes.set(chave,[]);
    lotes.get(chave).push({o,g,sx,sy,sz});
  }
  let original=0, agrupado=0;
  for(const lote of lotes.values()){
    if(lote.length<2)continue;
    const {o:modelo,g,sx,sy,sz}=lote[0];
    if(!sx||!sy||!sz)continue;
    const inst=new THREE.InstancedMesh(g,modelo.material,lote.length);
    inst.name='Lote estático'+(modelo.userData.neveSuperficie?' · '+modelo.userData.neveSuperficie:'');
    inst.receiveShadow=modelo.receiveShadow;inst.castShadow=modelo.castShadow;
    inst.renderOrder=modelo.renderOrder;inst.layers.mask=modelo.layers.mask;
    if(bloquearRaio||modelo.userData.ignorarRaio)inst.userData.ignorarRaio=true;
    if(modelo.userData.neveSuperficie)inst.userData.neveSuperficie=modelo.userData.neveSuperficie;
    modelo.parent.add(inst);
    for(const [i,peca] of lote.entries()){
      peca.o.updateMatrix();
      matriz.copy(peca.o.matrix).scale(escala.set(peca.sx/sx,peca.sy/sy,peca.sz/sz));
      inst.setMatrixAt(i,matriz);peca.o.removeFromParent();
      if(peca.g!==g)geometrias.add(peca.g);
    }
    inst.computeBoundingSphere();
    original+=lote.length;agrupado++;
  }
  if(descartarGeometria){
    const usadas=new Set([...lotes.values()].flatMap(lote=>lote.length>1?[lote[0].g]:lote.map(p=>p.g)));
    for(const g of geometrias)if(!usadas.has(g))descartarGeometria(g);
  }
  return {original,agrupado};
}

// Cada convidado conserva a hierarquia nativa para posar. A GPU recebe as
// mesmas peças/material em instâncias, e o raio fica ao redor do convidado.
export function lotearVisitante(raiz){
  const porModelo=new WeakMap(), inv=new THREE.Matrix4(), m=new THREE.Matrix4();
  const grupos=new Set();
  let anterior;
  function preparar(modelo){
    const blocos=new Map();
    modelo.traverseVisible(o=>{
      if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||o.layers.mask!==1||o.castShadow||o.geometry.morphAttributes.position?.length||
        Array.isArray(o.material)||o.material.transparent||o.material.wireframe||!o.material.visible) return;
      const k=[o.geometry.uuid,o.material.uuid,o.receiveShadow,o.renderOrder].join('|');
      if(!blocos.has(k))blocos.set(k,[]);
      blocos.get(k).push(o);
    });
    const region=new THREE.Group();region.name='Malhas reunidas do convidado';raiz.add(region);grupos.add(region);
    const lotes=[];
    for(const originais of blocos.values()){
      if(originais.length<2)continue;
      const base=originais[0], inst=new THREE.InstancedMesh(base.geometry,base.material,originais.length);
      inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      inst.receiveShadow=base.receiveShadow;inst.renderOrder=base.renderOrder;
      inst.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.78,0),1.90);
      inst.frustumCulled=true;inst.userData.ignorarRaio=true;inst.raycast=()=>{};
      for(const o of originais)o.layers.disable(0);
      region.add(inst);lotes.push({inst,originais});
    }
    const visual={region,lotes};porModelo.set(modelo,visual);return visual;
  }
  function aplicar(){
    const modelo=raiz.children.find(o=>!grupos.has(o));
    if(!modelo)return;
    const visual=porModelo.get(modelo)??preparar(modelo);
    if(anterior!==visual){
      if(anterior)anterior.region.visible=false;
      visual.region.visible=true;anterior=visual;
    }
    if(!visual.lotes.length)return;
    raiz.updateWorldMatrix(true,false);
    modelo.updateWorldMatrix(false,true);
    inv.copy(raiz.matrixWorld).invert();
    for(const {inst,originais} of visual.lotes){
      let i=0;
      for(const o of originais){
        let visivel=true;
        for(let p=o;p&&p!==raiz;p=p.parent)if(!p.visible){visivel=false;break;}
        if(visivel)inst.setMatrixAt(i++,m.multiplyMatrices(inv,o.matrixWorld));
      }
      inst.count=i;inst.instanceMatrix.needsUpdate=true;
    }
  }
  function descartar(){
    for(const g of grupos){g.traverse(o=>{if(o.isInstancedMesh)o.dispose()});g.removeFromParent();}
    grupos.clear();anterior=null;
  }
  return {aplicar,descartar};
}
