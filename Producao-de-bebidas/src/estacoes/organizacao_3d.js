import * as THREE from '../../vendor/three.module.js';
import { areaOrganizada,sobrepoe } from '../sim/organizacao_vinicola.js';

export function criarOrganizacao(estado,limites) {
  const itens = new Map(), reserva = new Map();
  const caixa = new THREE.Box3(), ponto = new THREE.Vector3();

  function registrar(setor,id,nome,obj,opcoes={}) {
    const { base,medidas,disponivel = () => true,aplicar,passagem,semColisao = false,limite,folga } = opcoes;
    let objeto = opcoes.objeto;
    const chave = `${setor}:${id}`;
    let padrao = base, dimensoes = medidas;
    let ajustar = aplicar, repor = () => {}, desmontar = () => {};
    if (obj) {
      const pai = obj.parent;
      obj.updateWorldMatrix(true,true);
      caixa.setFromObject(obj).getCenter(ponto);
      if (caixa.isEmpty()) return;
      padrao ??= {x:ponto.x,z:ponto.z,giro:0};
      dimensoes ??= [caixa.min.x-ponto.x,caixa.max.x-ponto.x,caixa.min.z-ponto.z,caixa.max.z-ponto.z];
      ponto.set(padrao.x,ponto.y,padrao.z);
      pai.worldToLocal(ponto);
      const ancora = ponto.clone();
      const posicaoLocal = obj.position.clone();
      const suporte = new THREE.Group();
      objeto = suporte;
      suporte.name = `Suporte · ${nome}`;
      suporte.position.copy(ancora);
      pai.add(suporte);
      suporte.add(obj);
      obj.position.sub(ancora);
      ajustar = pos => {
        ponto.set(pos.x,0,pos.z); pai.worldToLocal(ponto);
        suporte.position.set(ponto.x,ancora.y,ponto.z);
        suporte.rotation.y = pos.giro*Math.PI/2;
        suporte.visible = !pos.guardado;
      };
      repor = () => {
        suporte.position.copy(ancora);
        suporte.rotation.y = 0;
        suporte.visible = true;
      };
      desmontar = () => {
        pai.add(obj);
        obj.position.copy(posicaoLocal);
        suporte.removeFromParent();
      };
    }
    itens.set(chave,{chave,setor,nome,objeto,disponivel,base:padrao,medidas:dimensoes,ajustar,repor,desmontar,passagem,semColisao,limite,folga});
  }

  const base = item => ({giro:0,guardado:false,...(typeof item.base === 'function' ? item.base() : item.base)});
  const posicao = item => estado.organizacao[item.chave] ?? base(item);
  const listar = setor => [...itens.values()].filter(i => i.setor === setor && i.disponivel())
    .map(i => ({...i,pos:posicao(i),area:areaOrganizada(i.medidas,posicao(i))}));
  const fixos = setor => reserva.get(setor)?.() ?? [];
  const areasDoItem = (item,pos) => (item.folga ? [item.folga] : item.passagem ?? [item.medidas]).map(a=>areaOrganizada(a,pos));
  const aplicar = setor => {
    for (const item of itens.values()) if (!setor || setor === item.setor) item.ajustar?.(posicao(item));
  };
  function planejar(setor,chave,mudanca,jogador) {
    const item = itens.get(chave);
    if (item?.setor !== setor || !item.disponivel()) return {erro:'O móvel não está disponível.'};
    const atual = posicao(item);
    const pos = {...atual,...mudanca};
    const erro = validar(item,pos,jogador);
    return {pos,erro};
  }

  function validar(item,pos,jogador) {
    if (!pos.guardado) {
      if (![pos.x,pos.z].every(Number.isFinite) || !Number.isInteger(pos.giro) || pos.giro < 0 || pos.giro > 3) return 'Posição inválida.';
      const {setor,chave} = item;
      const areas = areasDoItem(item,pos);
      const [x1,x2,z1,z2] = item.limite?.() ?? limites[setor]();
      if (areas.some(area=>area[0] < x1 || area[1] > x2 || area[2] < z1 || area[3] > z2)) return 'Escolha um espaço dentro da área de montagem.';
      const obstaculos = [...fixos(setor),...listar(setor).filter(i => i.chave !== chave && !i.pos.guardado && !i.semColisao)
        .flatMap(i => areasDoItem(i,i.pos))];
      if (!item.semColisao && areas.some(area=>obstaculos.some(b => sobrepoe(area,b)))) return 'Há um móvel ou passagem reservada nesse ponto.';
      if (!item.semColisao && jogador?.y > -.15 && (item.passagem ?? [item.medidas]).some(a=>sobrepoe(areaOrganizada(a,pos),[jogador.x-.22,jogador.x+.22,jogador.z-.22,jogador.z+.22]))) return 'Afaste o personagem desse ponto para posicionar o móvel.';
    }
    return null;
  }

  function editar(setor,chave,mudanca,jogador) {
    const {pos,erro} = planejar(setor,chave,mudanca,jogador);
    if (erro) return erro;
    estado.organizacao[chave] = pos;
    aplicar(setor);
    return null;
  }

  return {registrar,listar,aplicar,editar,planejar,limites,fixos,reservar:(setor,fn) => reserva.set(setor,fn),
    prever:(chave,pos) => itens.get(chave)?.ajustar?.(pos),
    repor:setor => { for (const item of itens.values()) if (item.setor === setor) item.repor(); },
    remover:setor => {
      for (const [id,item] of itens) if (item.setor === setor) { item.desmontar(); itens.delete(id); }
    },
    obstaculos:setor => listar(setor).filter(i => !i.pos.guardado && !i.semColisao)
      .flatMap(i => i.passagem ? i.passagem.map(a => areaOrganizada(a,i.pos)) : [i.area]),
  };
}
