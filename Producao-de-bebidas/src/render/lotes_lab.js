import * as T from '../../vendor/three.module.js';

const atributos=g=>Object.keys(g.attributes).sort().map(k=>{
  const a=g.attributes[k];return [k,a.itemSize,a.normalized,a.array?.constructor?.name].join(':');
}).join('|');
const mesmaMatriz=(a,b)=>{for(let i=0;i<16;i++)if(a[i]!==b[i])return false;return true;};
const MAX_VERTICES=125000, MAX_INDICES=330000, MINIMO=6;

// Material opaco, ou vidro de passada única que não grava profundidade (a ordem entre eles não muda a imagem).
// Sem callbacks próprios. Os objetos originais
// continuam em seus pais para controles, colisão, condições e seleção.
// `detalhe` (DetalheCena) informa a versão simples de cada peça: trocar de detalhe com a distância não tira a peça do lote.
export function criarLotesLab(raiz,detalhe=null) {
  const bins=new Map(), lotes=[], inv=new T.Matrix4(), matriz=new T.Matrix4(), raizAntes=new T.Matrix4().makeScale(0,0,0);
  const agrupados=new T.Group();agrupados.visible=false;agrupados.name='Desenho agrupado do laboratório';
  raiz.traverse(o=>{
    const g=o.geometry,m=o.material;
    if(!o.isMesh||o.isInstancedMesh||o.isBatchedMesh||o.isSkinnedMesh||!g?.attributes.position
      ||!m||Array.isArray(m)||m.transparent&&!(m.forceSinglePass&&!m.depthWrite)||m.transmission||m.wireframe||m.alphaTest||m.colorWrite===false
      ||m.onBeforeCompile!==T.Material.prototype.onBeforeCompile&&!m.userData.relevo||o.onBeforeRender!==T.Object3D.prototype.onBeforeRender
      ||(o.layers.mask&1)===0||o.userData.visor||o.userData.rotulo
      ||Object.keys(g.morphAttributes).length||g.attributes.position.count>3000
      ||Object.values(g.attributes).some(a=>a.isInterleavedBufferAttribute))return;
    const formato=!!g.index+'/'+atributos(g);
    const geos=(detalhe?.versoes(o)??[g]).filter(v=>v===g||!!v.index+'/'+atributos(v)===formato);
    const k=[m.id,formato,o.castShadow,o.receiveShadow,o.renderOrder].join('/');
    if(!bins.has(k))bins.set(k,[]);
    bins.get(k).push({o,geos});
  });
  function montar(objs,recursos,nv,ni) {
    if(objs.length<MINIMO)return;
    const exemplo=objs[0].o,lote=new T.BatchedMesh(objs.length,nv,ni||nv,exemplo.material), geometria=new Map();
    try {
      for(const g of recursos)geometria.set(g,lote.addGeometry(g));
      const itens=objs.map(({o,geos})=>({o,geos:new Map(geos.map(g=>[g,geometria.get(g)])),g:o.geometry,
        id:lote.addInstance(geometria.get(o.geometry)),mundo:new Float64Array(16),direta:true,ativa:null,mask:0}));
      lote.castShadow=exemplo.castShadow;lote.receiveShadow=exemplo.receiveShadow;lote.renderOrder=exemplo.renderOrder;
      lote.frustumCulled=false;lote.sortObjects=false;lote.raycast=()=>{};lote.userData.ignorarRaio=true;
      lote.name='Lote óptico · '+objs.length;
      lotes.push({lote,itens});agrupados.add(lote);
    } catch { lote.dispose(); } // Geometrias fora do formato continuam no render original.
  }
  for(const objs of bins.values()){
    // Um material muito usado vira mais de um lote, em vez de ficar de fora.
    let parte=[],recursos=new Set(),nv=0,ni=0;
    for(const item of objs){
      const novas=item.geos.filter(g=>!recursos.has(g));
      const v=novas.reduce((n,g)=>n+g.attributes.position.count,0),i=novas.reduce((n,g)=>n+(g.index?.count??0),0);
      if(nv+v>MAX_VERTICES||ni+i>MAX_INDICES){montar(parte,recursos,nv,ni);parte=[];recursos=new Set();nv=ni=0;}
      for(const g of item.geos)if(!recursos.has(g)){recursos.add(g);nv+=g.attributes.position.count;ni+=g.index?.count??0;}
      parte.push(item);
    }
    montar(parte,recursos,nv,ni);
  }
  raiz.add(agrupados);
  const restaurar=[];
  let quadro=0;
  function atualizarRamo(o) {
    if(!o.visible||o===agrupados)return;
    o.updateWorldMatrix(false,false);
    o._quadroLote=quadro; // só quem está visível, com todos os pais, recebe a marca deste quadro
    for(const c of o.children)atualizarRamo(c);
  }
  function desenhar(camera,render){
    if(!lotes.length||!raiz.visible){render();return;}
    for(let p=raiz;p;p=p.parent)if(!p.visible){render();return;}
    quadro++;
    raiz.updateWorldMatrix(true,false);
    for(const c of raiz.children)atualizarRamo(c);
    const raizMudou=!raizAntes.equals(raiz.matrixWorld);
    if(raizMudou){raizAntes.copy(raiz.matrixWorld);inv.copy(raiz.matrixWorld).invert();}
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
          let usar=o._quadroLote===quadro&&o.material===lote.material&&o.castShadow===lote.castShadow
            &&o.receiveShadow===lote.receiveShadow&&o.renderOrder===lote.renderOrder&&camera.layers.test(o.layers);
          if(usar&&o.geometry!==i.g){
            const id=i.geos.get(o.geometry);
            if(id===undefined)usar=false;else{lote.setGeometryIdAt(i.id,id);i.g=o.geometry;}
          }
          if(usar&&(raizMudou||!mesmaMatriz(o.matrixWorld.elements,i.mundo))){
            i.mundo.set(o.matrixWorld.elements);
            i.direta=o.matrixWorld.determinant()>0;
            lote.setMatrixAt(i.id,matriz.multiplyMatrices(inv,o.matrixWorld));
          }
          usar&&=i.direta; // peça espelhada precisa da face invertida, que o lote não oferece
          if(i.ativa!==usar){i.ativa=usar;lote.setVisibleAt(i.id,usar);}
          if(!usar)continue;
          algum=true;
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
  return {raiz,desenhar,lotes:lotes.map(l=>l.lote),dispose(){agrupados.removeFromParent();for(const {lote} of lotes)lote.dispose();}};
}
