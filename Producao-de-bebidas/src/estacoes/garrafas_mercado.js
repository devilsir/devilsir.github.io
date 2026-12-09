import * as THREE from '../../vendor/three.module.js';
import { BEBIDAS } from '../sim/catalogo_jogo.js';
import { CAPACIDADE_PRATELEIRA_MERCADO } from '../sim/layout_mercado.js';
import { FECHAMENTOS_VINHO,GARRAFAS_VINHO,perfilEmbalagem } from '../sim/vinho_perfis.js';
import { alturaBoca,geometriaFechoVinho,geometriaGarrafaVinho,geometriaRotuloVinho,texturaRotuloVinho,dadosRotuloBebida,materialGarrafa } from './vinho_apresentacao.js';
import { liquidoGarrafa } from './embalagens_geometria.js';

export function garrafasMercado(s) {
  const kits = new Map(), rotulos = new Map(), formas = new Map();
  const transformacao = new THREE.Object3D();
  function kit(lote) {
    const bebida = lote.bebida;
    const {garrafa,fecho,rotulo}=perfilEmbalagem(bebida,lote);
    const dados=dadosRotuloBebida(bebida,lote,s.nome);
    const idRotulo = rotulo==='sem_rotulo' ? '' : JSON.stringify([rotulo,dados]);
    const chave = JSON.stringify([bebida,garrafa,fecho,idRotulo]);
    if (kits.has(chave)) return kits.get(chave);
    const chaveForma=JSON.stringify([bebida,garrafa,fecho]);
    if(!formas.has(chaveForma)){
      const perfil=GARRAFAS_VINHO[garrafa], tampa=FECHAMENTOS_VINHO[fecho];
      const cor=new THREE.Color(BEBIDAS[bebida]?.cor ?? 0x824452).lerp(new THREE.Color(perfil.cor),.18);
      formas.set(chaveForma,{
        corpo:{geo:geometriaGarrafaVinho(garrafa,24),mat:materialGarrafa(garrafa)},
        fecho:{geo:geometriaFechoVinho(fecho,16,garrafa).translate(0,alturaBoca(garrafa),0),
           mat:new THREE.MeshStandardMaterial({color:tampa.cor,roughness:tampa.tipo==='rosca'?.35:.70})},
        liquido:{geo:liquidoGarrafa(garrafa,22),mat:new THREE.MeshStandardMaterial({color:cor,roughness:.23})},
        rotulo:geometriaRotuloVinho(garrafa,24),
      });
    }
    const forma=formas.get(chaveForma);
    const partes=[forma.corpo,forma.fecho,forma.liquido];
    if(idRotulo){
      if(!rotulos.has(idRotulo))rotulos.set(idRotulo,new THREE.MeshStandardMaterial({map:texturaRotuloVinho(rotulo,null,null,dados),roughness:.72}));
      partes.push({geo:forma.rotulo,mat:rotulos.get(idRotulo)});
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
        const partes = kit(lote);
        if (!posicoes.has(partes)) posicoes.set(partes,[]);
        const fila = posicoes.get(partes);
        for (let i=0;i<lote.qtd && n<capacidade;i++) fila.push(n++);
        if (n===capacidade) break;
      }
      for (const [partes,instancias] of lotesVisuais) {
        if (posicoes.has(partes)) continue;
        instancias.forEach(m => m.dispose());
        raiz.remove(...instancias);
        lotesVisuais.delete(partes);
      }
      for (const [partes,indices] of posicoes) {
        if (!indices.length) continue;
        if (!lotesVisuais.has(partes)) {
          const novas = partes.map(({geo,mat}) => new THREE.InstancedMesh(geo,mat,capacidade));
          lotesVisuais.set(partes,novas);
          raiz.add(...novas);
        }
        const instancias = lotesVisuais.get(partes);
        indices.forEach((i,j) => {
          if (nichos) transformacao.position.set(...nichos[i]);
          else transformacao.position.set((i%9-4)*(tamanho-.26)/9,.184+Math.floor(i/9)*.46+(deitado ? .059 : 0),deitado ? -.19 : .048);
          // Keep bases flush to the shelf; vary yaw, not roll. Lay-down racks keep the label facing up.
          transformacao.rotation.set(deitado ? Math.PI/2 : 0,deitado ? Math.PI : (i%5-2)*.046,0);
          transformacao.scale.setScalar(.65);
          transformacao.updateMatrix();
          for (const mesh of instancias) mesh.setMatrixAt(j,transformacao.matrix);
        });
        for (const mesh of instancias) { mesh.count = indices.length; mesh.instanceMatrix.needsUpdate = true; mesh.computeBoundingSphere(); }
      }
    };
  }

  return {
    estante,
    frasco(lote) {
      const raiz = new THREE.Group();
      raiz.scale.setScalar(.58);
      const partes = kit(lote).map(({geo,mat}) => new THREE.Mesh(geo,mat));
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
