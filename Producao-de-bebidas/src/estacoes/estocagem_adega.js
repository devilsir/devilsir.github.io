import * as THREE from '../../vendor/three.module.js';
import { cilindro,grupo,torno } from '../render/kit.js';
import { material } from '../render/temas.js';
import { chaveGarrafas,MODULOS_ADEGA,POSICOES_ADEGA } from '../sim/adega.js';
import { BARRIS_VINHO } from '../sim/vinho_perfis.js';

export function montarEstocagemAdega(porao,{add,bloco,placa,estante,garrafas}) {
  const carvalho = 0xb79872, aro = 0x4d524e, madeira = 0x8c633c;
  const montados = new Map();

  function colmeia(raiz) {
    const forma = new THREE.Shape(), vazio = new THREE.Path();
    for (let i=0;i<6;i++) {
      const a = Math.PI/6+i*Math.PI/3;
      forma[i ? 'lineTo' : 'moveTo'](.162*Math.cos(a),.162*Math.sin(a));
      vazio[i ? 'lineTo' : 'moveTo'](.132*Math.cos(-a),.132*Math.sin(-a));
    }
    forma.closePath(); vazio.closePath(); forma.holes.push(vazio);
    const geo = new THREE.ExtrudeGeometry(forma,{depth:.51,bevelEnabled:false});
    const im = new THREE.InstancedMesh(geo,material('madeiraClara',undefined,carvalho),28);
    const matrix = new THREE.Matrix4(), nichos = [];
    for (let i=0;i<28;i++) {
      const fila = Math.floor(i/7), x = (i%7-3)*.280+(fila%2 ? .14 : 0)-.07, y = .38+fila*.244;
      im.setMatrixAt(i,matrix.makeTranslation(x,y,-.265));
      nichos.push([x,y,-.13]);
    }
    im.instanceMatrix.needsUpdate = true;
    im.castShadow = im.receiveShadow = true;
    raiz.add(im);
    bloco(raiz,2.15,1.25,.055,0,.72,-.29,'madeira',0x624737);
    bloco(raiz,2.16,.11,.59,0,.13,0,'madeira',madeira);
    bloco(raiz,2.16,.10,.59,0,1.34,0,'madeiraClara',carvalho);
    for (const x of [-1.05,1.05]) bloco(raiz,.063,1.2,.58,x,.72,0,'madeira',madeira);
    return garrafas.estante(raiz,true,nichos);
  }

  function barris(raiz) {
    const lista = [];
    for (const y of [.14,.89]) bloco(raiz,2.11,.065,.71,0,y,0,'madeira',madeira);
    for (const x of [-1.02,1.02]) for (const z of [-.32,.32]) bloco(raiz,.071,1.52,.071,x,.76,z,'madeira',madeira);
    for (const [x,y] of [[-.53,.54],[.53,.54],[0,1.25]]) {
      const tonel = add(raiz,grupo('Barril de maturação'),x,y,0);
      const corpo = add(tonel,torno([[0,-.38],[.285,-.38],[.347,-.22],[.372,0],[.347,.22],[.285,.38],[0,.38]],'madeira',carvalho,18),0,0,0);
      corpo.rotation.x = Math.PI/2;
      for (const [z,r] of [[-.26,.347],[-.112,.367],[.112,.367],[.26,.347]]) {
        add(tonel,cilindro(r,r,.033,'inoxEscuro',aro,18),0,0,z).rotation.x = Math.PI/2;
      }
      add(tonel,cilindro(.278,.278,.018,'madeiraClara',0xcaa272,18),0,0,.389).rotation.x = Math.PI/2;
      add(tonel,cilindro(.029,.031,.021,'cortica',carvalho,10),0,.371,0);
      const selo = bloco(tonel,.14,.076,.019,0,.077,.407,'papel',0xffdea1);
      lista.push({corpo,selo});
    }
    return lotes => lista.forEach(({corpo,selo},i) => {
      const lote = lotes[i] ?? lotes[0];
      const cor = lote ? BARRIS_VINHO[lote.barril].cor : carvalho;
      corpo.userData.cor = cor;
      corpo.material = material('madeira',undefined,cor);
      selo.visible = !!lotes[i] || !!lote && lotes.reduce((n,l) => n+l.litros,0) > 30*i;
    });
  }

  return s => {
    for (const [id,pos] of Object.entries(POSICOES_ADEGA)) {
      const tipo = s.modulosAdega[id]?.tipo;
      for (const [chave,mod] of montados) if (chave.startsWith(id+':')) mod.raiz.visible = chave === `${id}:${tipo}`;
      if (!tipo) continue;
      const chave = `${id}:${tipo}`;
      if (!montados.has(chave)) {
        const raiz = add(porao,grupo(MODULOS_ADEGA[tipo].nome),pos.x,0,pos.z);
        raiz.rotation.y = pos.angulo;
        placa(raiz,1.55,.26,0,1.92,.29,MODULOS_ADEGA[tipo].nome,pos.nome);
        const preencher = tipo === 'barris' ? barris(raiz) : tipo === 'colmeia' ? colmeia(raiz)
          : garrafas.estante(estante(raiz,0,0,0,2.1,madeira),true);
        montados.set(chave,{raiz,preencher});
      }
      const mod = montados.get(chave);
      const lotes = tipo === 'barris' ? s.liberando.filter(l => l.modulo === id) : s.modulosAdega[id].estoque;
      const conteudo = lotes.map(l => tipo === 'barris' ? `${l.barril}:${l.litros}` : `${chaveGarrafas(l)}:${l.qtd}`).join('\n');
      if (mod.conteudo !== conteudo) {
        mod.conteudo = conteudo;
        mod.preencher(lotes);
      }
    }
  };
}
