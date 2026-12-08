import * as THREE from '../../vendor/three.module.js';
import { BEBIDAS } from '../sim/catalogo_jogo.js';
import { CAPACIDADE_PRATELEIRA_MERCADO } from '../sim/layout_mercado.js';
import { FECHAMENTOS_VINHO,GARRAFAS_VINHO,perfilVinho } from '../sim/vinho_perfis.js';
import { geometriaFechoVinho,geometriaGarrafaVinho,geometriaRotuloVinho,texturaRotuloVinho } from './vinho_apresentacao.js';

const formatos = {
  cerveja:['renana','rosca','botanic'], cachaca:['licor','bartop','casa'], refrigerante:['espumante','rosca','moderno'],
  hidromel:['borgonha','tecnica','botanic'], uisque:['flet','bartop','reserva'], vodca:['imperial','rosca','moderno'], gim:['transparente','vidro','botanic'],
  kombucha:['renana','rosca','botanic'], cafe:['licor','rosca','casa'], mista:['transparente','rosca','moderno'],
};

export function garrafasMercado(s) {
  const kits = new Map(), rotulos = new Map();
  const transformacao = new THREE.Object3D();
  function kit(lote) {
    const bebida = lote.bebida;
    const vinho = perfilVinho(lote);
    const [garrafa,fecho,rotulo] = formatos[bebida] ?? [vinho.garrafa,vinho.fecho,vinho.rotulo];
    const variante = lote.variante ?? '';
    const chave = `${bebida}:${garrafa}:${fecho}:${rotulo}:${variante}`;
    if (kits.has(chave)) return kits.get(chave);
    const perfil = GARRAFAS_VINHO[garrafa], tampa = FECHAMENTOS_VINHO[fecho];
    const cor = new THREE.Color(perfil.cor).lerp(new THREE.Color(BEBIDAS[bebida].cor),garrafa === 'transparente' ? .5 : .22);
    const idRotulo = `${bebida}:${rotulo}:${variante}`;
    if (!rotulos.has(idRotulo)) rotulos.set(idRotulo,new THREE.MeshBasicMaterial({map:texturaRotuloVinho(rotulo,BEBIDAS[bebida].nome,variante || s.nome)}));
    const partes = [
      { geo:geometriaGarrafaVinho(garrafa,12), mat:new THREE.MeshStandardMaterial({color:cor,roughness:.29,metalness:.13}) },
      { geo:geometriaFechoVinho(fecho,10).scale(1,1,perfil.lateral ?? 1).translate(0,.554*(perfil.altura ?? 1),0),
        mat:new THREE.MeshStandardMaterial({color:tampa.cor,roughness:tampa.tipo === 'rosca' ? .35 : .70}) },
      { geo:geometriaRotuloVinho(garrafa), mat:rotulos.get(idRotulo) },
    ];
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
          transformacao.rotation.set(deitado ? Math.PI/2 : 0,0,deitado ? 0 : (i%5-2)*.045);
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
      for (const partes of kits.values()) for (const {geo,mat} of partes) { geo.dispose(); if (!mat.map) mat.dispose(); }
      for (const material of rotulos.values()) { material.map.dispose(); material.dispose(); }
    },
  };
}
