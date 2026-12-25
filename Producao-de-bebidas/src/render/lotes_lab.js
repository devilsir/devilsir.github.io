import * as T from '../../vendor/three.module.js';

const visivel=(o,ate)=>{for(let p=o;p;p=p.parent){if(!p.visible)return false;if(p===ate)return true}return false;};
const atributos=g=>Object.keys(g.attributes).sort().map(k=>{
  const a=g.attributes[k];return [k,a.itemSize,a.normalized,a.array?.constructor?.name].join(':');
}).join('|');

// Material opaco, ou vidro de passada única que não grava profundidade (a ordem entre eles não muda a imagem).
// Sem callbacks próprios. Os objetos originais
// continuam em seus pais para controles, colisão, condições e seleção.
export function criarLotesLab(raiz) {
  const bins=new Map(), lotes=[], inv=new T.Matrix4(), matriz=new T.Matrix4();
  const agrupados=new T.Group();agrupados.visible=false;agrupados.name='Desenho agrupado do laboratório';
  raiz.traverse(o=>{
    const g=o.geometry,m=o.material;
    if(!o.isMesh||o.isInstancedMesh||o.isBatchedMesh||o.isSkinnedMesh||!g?.attributes.position
      ||!m||Array.isArray(m)||m.transparent&&!(m.forceSinglePass&&!m.depthWrite)||m.transmission||m.wireframe||m.alphaTest||m.colorWrite===false
      ||m.onBeforeCompile!==T.Material.prototype.onBeforeCompile&&!m.userData.relevo||o.onBeforeRender!==T.Object3D.prototype.onBeforeRender
      ||(o.layers.mask&1)===0||o.userData.visor||o.userData.rotulo
      ||Object.keys(g.morphAttributes).length||g.attributes.position.count>3000
      ||Object.values(g.attributes).some(a=>a.isInterleavedBufferAttribute))return;
    const k=[m.id,!!g.index,atributos(g),o.castShadow,o.receiveShadow,o.renderOrder].join('/');
    if(!bins.has(k))bins.set(k,[]);
    bins.get(k).push(o);
  });
  for(const objs of bins.values()){
    if(objs.length<6)continue;
    const recursos=[...new Set(objs.map(o=>o.geometry))];
    const nv=recursos.reduce((n,g)=>n+g.attributes.position.count,0),ni=recursos.reduce((n,g)=>n+(g.index?.count??0),0);
    if(nv>125000||ni>330000)continue;
    const exemplo=objs[0],lote=new T.BatchedMesh(objs.length,nv,ni||nv,exemplo.material), geometria=new Map();
    try {
      for(const g of recursos)geometria.set(g,lote.addGeometry(g));
      const itens=objs.map(o=>({o,g:o.geometry,id:lote.addInstance(geometria.get(o.geometry)),ultima:new T.Matrix4(),ativa:null,mask:0}));
      lote.castShadow=exemplo.castShadow;lote.receiveShadow=exemplo.receiveShadow;lote.renderOrder=exemplo.renderOrder;
      lote.frustumCulled=false;lote.sortObjects=false;lote.raycast=()=>{};lote.userData.ignorarRaio=true;
      lote.name='Lote óptico · '+objs.length;
      lotes.push({lote,itens});agrupados.add(lote);
    } catch { lote.dispose(); } // Geometrias fora do formato continuam no render original.
  }
  raiz.add(agrupados);
  const restaurar=[];
  function atualizarRamo(o) {
    if(!o.visible||o===agrupados)return;
    o.updateWorldMatrix(false,false);
    for(const c of o.children)atualizarRamo(c);
  }
  function desenhar(camera,render){
    if(!lotes.length||!raiz.visible){render();return;}
    for(let p=raiz;p;p=p.parent)if(!p.visible){render();return;}
    raiz.updateWorldMatrix(true,false);
    for(const c of raiz.children)atualizarRamo(c);
    inv.copy(raiz.matrixWorld).invert();
    agrupados.updateWorldMatrix(false,true);
    const atualizarMatrizes=raiz.updateMatrixWorld;
    // Matrizes acima já são deste quadro. O render e a sombra podem
    // reutilizá-las; fora do render, os métodos normais ficam intactos.
    raiz.updateMatrixWorld=()=>{};
    try {
      for(const {lote,itens} of lotes){
        let algum=false;
        for(const i of itens){
          const {o}=i;
          const usar=o.geometry===i.g&&o.material===lote.material&&o.castShadow===lote.castShadow
            &&o.receiveShadow===lote.receiveShadow&&o.renderOrder===lote.renderOrder&&camera.layers.test(o.layers)
            &&visivel(o,raiz)&&o.matrixWorld.determinant()>0;
          if(i.ativa!==usar){i.ativa=usar;lote.setVisibleAt(i.id,usar);}
          if(!usar)continue;
          algum=true;
          matriz.multiplyMatrices(inv,o.matrixWorld);
          if(!matriz.equals(i.ultima)){lote.setMatrixAt(i.id,matriz);i.ultima.copy(matriz);}
          i.mask=o.layers.mask;restaurar.push(i);o.layers.mask=0;
        }
        lote.visible=algum;
      }
      agrupados.visible=true;render();
    }finally{
      agrupados.visible=false;
      raiz.updateMatrixWorld=atualizarMatrizes;
      for(const i of restaurar)i.o.layers.mask=i.mask;
      restaurar.length=0;
    }
  }
  return {raiz,desenhar,dispose(){agrupados.removeFromParent();for(const {lote} of lotes)lote.dispose();}};
}
