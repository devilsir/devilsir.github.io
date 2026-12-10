import * as THREE from '../../vendor/three.module.js';
import { BEBIDAS } from '../sim/catalogo_jogo.js';
import { ESTILOS_VINICOLA } from '../sim/vinicola.js';
import { CAPACIDADE_PRATELEIRA_MERCADO } from '../sim/layout_mercado.js';
import { FECHAMENTOS_VINHO,perfilEmbalagem } from '../sim/vinho_perfis.js';
import { alturaBoca,geometriaFechoVinho,geometriaGarrafaVinho,geometriaRotuloVinho,texturaRotuloVinho,dadosRotuloBebida,materialGarrafa,materialLiquidoApresentacao,COR_VINHO_ROSE,estiloVisualVinho } from './vinho_apresentacao.js';
import { liquidoGarrafa } from './embalagens_geometria.js';

export function garrafasMercado(s) {
  const kits = new Map(), rotulos = new Map(), formas = new Map();
  const transformacao = new THREE.Object3D();
  function kit(lote, prateleira=false) {
    const bebida = lote.bebida;
    const {garrafa,fecho,rotulo}=perfilEmbalagem(bebida,lote);
    const dados=dadosRotuloBebida(bebida,lote,s.nome);
    const idRotulo = rotulo==='sem_rotulo' ? '' : JSON.stringify([rotulo,dados]);
    const estilo=bebida==='vinho'?estiloVisualVinho(lote):null;
    const rose=estilo==='rose';
    const chave = JSON.stringify([bebida,garrafa,fecho,idRotulo,prateleira,estilo]);
    if (kits.has(chave)) return kits.get(chave);
    const chaveForma=JSON.stringify([bebida,garrafa,fecho,prateleira,estilo]);
    if(!formas.has(chaveForma)){
      const tampa=FECHAMENTOS_VINHO[fecho];
      // A embalagem colore só o vidro. Cada estilo conserva a própria cor.
      const cor=rose?COR_VINHO_ROSE:(ESTILOS_VINICOLA[estilo]?.cor??BEBIDAS[bebida]?.cor??0x824452);
      // Garrafas expostas têm o mesmo perfil e rótulo em menos segmentos.
      // Na mão do cliente ou na degustação, fica a malha detalhada.
      const lados = prateleira ? 14 : 24;
      formas.set(chaveForma,{
        corpo:{geo:geometriaGarrafaVinho(garrafa,lados),mat:materialGarrafa(garrafa,{rose}),ordem:rose?1:0},
        fecho:{geo:geometriaFechoVinho(fecho,prateleira?10:16,garrafa).translate(0,alturaBoca(garrafa),0),
           mat:new THREE.MeshStandardMaterial({color:tampa.cor,roughness:tampa.tipo==='rosca'?.35:.70})},
        liquido:{geo:liquidoGarrafa(garrafa,prateleira?14:22),mat:materialLiquidoApresentacao(cor,{rose,frasco:true,roughness:.23,metalness:0})},
        rotulo:geometriaRotuloVinho(garrafa,lados),
      });
    }
    const forma=formas.get(chaveForma);
    const partes=[forma.corpo,forma.fecho,forma.liquido];
    if(idRotulo){
      if(!rotulos.has(idRotulo))rotulos.set(idRotulo,new THREE.MeshStandardMaterial({map:texturaRotuloVinho(rotulo,null,null,dados),roughness:.72}));
      forma.etiquetas??=new Map();
      if(!forma.etiquetas.has(idRotulo))forma.etiquetas.set(idRotulo,{geo:forma.rotulo,mat:rotulos.get(idRotulo)});
      partes.push(forma.etiquetas.get(idRotulo));
    }
    kits.set(chave,partes);
    return partes;
  }

  function estante(raiz,deitado=false,nichos=null) {
    const lotesVisuais = new Map();
    const tamanho = raiz.userData.largura;
    const capacidade = nichos?.length ?? CAPACIDADE_PRATELEIRA_MERCADO;
    return lotes => {
      const posicoes = new Map();
      let n = 0;
      for (const lote of lotes) {
        const partes = kit(lote,true);
        // Rótulos diferentes não obrigam a desenhar o mesmo vidro, líquido
        // ou tampa em lotes separados. Só a etiqueta muda por safra.
        const fim=Math.min(capacidade,n+lote.qtd);
        for(const parte of partes){
          if(!posicoes.has(parte))posicoes.set(parte,[]);
          const fila=posicoes.get(parte);
          for(let i=n;i<fim;i++)fila.push(i);
        }
        n=fim;
        if (n===capacidade) break;
      }
      for(const [parte,mesh] of lotesVisuais) {
        if(posicoes.has(parte))continue;
        mesh.removeFromParent();mesh.dispose();lotesVisuais.delete(parte);
      }
      for (const [parte,indices] of posicoes) {
        if(!indices.length)continue;
        let mesh=lotesVisuais.get(parte);
        if(!mesh){
          mesh=new THREE.InstancedMesh(parte.geo,parte.mat,capacidade);
          mesh.renderOrder=parte.ordem??0;
          lotesVisuais.set(parte,mesh);raiz.add(mesh);
        }
        indices.forEach((i,j) => {
          if (nichos) transformacao.position.set(...nichos[i]);
          else transformacao.position.set((i%9-4)*(tamanho-.26)/9,.184+Math.floor(i/9)*.46+(deitado ? .059 : 0),deitado ? -.19 : .048);
          // Keep bases flush to the shelf; vary yaw, not roll. Lay-down racks keep the label facing up.
          transformacao.rotation.set(deitado ? Math.PI/2 : 0,deitado ? Math.PI : (i%5-2)*.046,0);
          transformacao.scale.setScalar(.65);
          transformacao.updateMatrix();
          mesh.setMatrixAt(j,transformacao.matrix);
        });
        mesh.count=indices.length;mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();
      }
    };
  }

  return {
    estante,
    frasco(lote) {
      const raiz = new THREE.Group();
      raiz.scale.setScalar(.58);
      const partes = kit(lote).map(({geo,mat,ordem}) => {
        const m=new THREE.Mesh(geo,mat);m.renderOrder=ordem??0;return m;
      });
      raiz.add(...partes);
      raiz.userData.tampa = partes[1];
      return raiz;
    },
    dispose() {
      for(const forma of formas.values()){
        for(const {geo,mat} of [forma.corpo,forma.fecho,forma.liquido]){geo.dispose();mat.dispose();}
        forma.rotulo.dispose();
      }
      for (const material of rotulos.values()) { material.map.dispose(); material.dispose(); }
    },
  };
}
