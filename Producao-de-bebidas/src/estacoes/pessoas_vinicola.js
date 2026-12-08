import * as THREE from '../../vendor/three.module.js';
import { caixa, cilindro, esfera, grupo } from '../render/kit.js';
import { velocidadeFuncionario } from '../sim/vinicola.js';
import { CORPO_BALCAO_MERCADO } from '../sim/layout_mercado.js';
import { criarExplorador, OPCOES_PERSONAGEM } from './explorador_quimicraft.js';
import { passoPessoa } from './caminhos_mercado.js';

const postos = {
  campo: [[-1.7,1.7],[.3,1.65],[1.7,1.65],[-2.9,1.7]],
  cantina: [[-1.25,1.3],[-2.8,1.66],[.12,2.5],[-.43,1.47]],
  lab: [[-1.55,.31],[-.08,.28],[1.48,.35],[3.74,.32]],
  mercado: [[CORPO_BALCAO_MERCADO.x+.51,CORPO_BALCAO_MERCADO.z-1.02],[CORPO_BALCAO_MERCADO.x-.61,CORPO_BALCAO_MERCADO.z-1.02],[-.65,-.01],[-3.22,-.92]],
  adega: [[1.55,-3.68],[2.82,-3.56],[-3.42,-3.88],[-4.42,-2.94]],
};
const corredores = { campo:5.0, cantina:3.55, lab:2.65, mercado:-4.65, adega:-2.42 };

const caixaAlvo = new THREE.Box3(), centroAlvo = new THREE.Vector3();
const margemOperador = .48;

// Mede o objeto montado, inclusive quando o jogador move ou gira o equipamento.
export function frenteEquipamento(objeto, origem, i, rotas, preferencia = 'frente') {
  if (!objeto) return null;
  for (let pai=objeto; pai && pai !== origem; pai=pai.parent) if (!pai.visible) return null;
  objeto.updateWorldMatrix(true,false);
  caixaAlvo.setFromObject(objeto).getCenter(centroAlvo);
  if (caixaAlvo.isEmpty()) return null;
  const a = origem.worldToLocal(new THREE.Vector3(caixaAlvo.min.x,0,caixaAlvo.min.z));
  const b = origem.worldToLocal(new THREE.Vector3(caixaAlvo.max.x,0,caixaAlvo.max.z));
  const minX = Math.min(a.x,b.x), maxX = Math.max(a.x,b.x);
  const minZ = Math.min(a.z,b.z), maxZ = Math.max(a.z,b.z);
  origem.worldToLocal(centroAlvo);
  const {x,z} = centroAlvo;
  const faixaX = Math.min(.84,(maxX-minX)*.36), faixaZ = Math.min(.75,(maxZ-minZ)*.36);
  const desvio = [0,-1,1,-.52][i%4];
  const lados = [[x+faixaX*desvio,maxZ+margemOperador],[x+faixaX*desvio,minZ-margemOperador],
    [minX-margemOperador,z+faixaZ*desvio],[maxX+margemOperador,z+faixaZ*desvio]];
  const ordem = preferencia === 'costas' ? [1,0,2,3] : preferencia === 'lateral' ? [3,2,0,1] : [0,2,3,1];
  for (const k of ordem) {
    const ponto = lados[k];
    if (rotas?.contido && !rotas.contido(ponto)) continue;
    const livre = rotas?.origemLivre(ponto) ?? ponto;
    if (Math.hypot(livre[0]-ponto[0],livre[1]-ponto[1]) > .54) continue;
    return [...livre,Math.atan2(livre[0]-x,livre[1]-z)];
  }
  return null;
}

const variar = (semente, ritmo) => ((Math.imul(semente ^ (ritmo+1429),1664525)+1013904223) >>> 0)/0x100000000;
const gestos = {
  plantar:['plantar','plantar','conferir','plantar'],
  colher:['colher','colher','guardarCaixa','colher'],
  analisar:['analisar','pipetar','examinar','analisar'],
  operar:['ajustarPainel','operar','conferir','operar'],
  envasar:['envasar','alinharFrasco','examinar','envasar'],
  adega:['adega','regularValvula','conferir','adega'],
  lavar:['lavar','lavar','enxaguar','lavar'],
  atender:['atender','atender','conferir','atender'],
  pegar:['pegar','alinharFrasco','pegar','conferir'],
};
const ferramentaEm = {
  plantar:'plantar',colher:'colher',guardarCaixa:'colher',analisar:'analisar',pipetar:'analisar',examinar:'analisar',
  envasar:'envasar',alinharFrasco:'envasar',adega:'adega',lavar:'lavar',enxaguar:'lavar',
};

function ferramenta(tarefa) {
  const objeto = grupo(tarefa);
  if (tarefa === 'plantar') {
    const cabo = cilindro(.014,.014,.29,'madeira',0xb59267,8);
    cabo.position.y = -.115;
    const pa = caixa(.095,.11,.022,'inoxEscuro',0x82918c);
    pa.position.set(0,-.29,-.018); pa.rotation.x = -.2;
    objeto.add(cabo,pa);
  } else if (tarefa === 'colher' || tarefa === 'adega') {
    const caixaMadeira = caixa(.24,.115,.19,'madeiraClara',0xb28c64);
    caixaMadeira.position.y = -.115;
    objeto.add(caixaMadeira);
    for (const x of [-.075,0,.075]) {
      const cacho = esfera(.041,'pintura',tarefa === 'colher' ? 0x653645 : 0x9fbc8a);
      cacho.position.set(x,-.045,-.021);
      objeto.add(cacho);
    }
  } else if (tarefa === 'analisar') {
    const vidro = cilindro(.039,.033,.145,'vidro',0xb9e6f1,12);
    const amostra = cilindro(.030,.030,.061,'liquido',0xab4e66,10);
    vidro.position.y = -.052; amostra.position.y = -.084;
    objeto.add(vidro,amostra);
  } else if (tarefa === 'envasar') {
    const frasco = cilindro(.040,.044,.16,'pintura',0x55704a,12);
    const gargalo = cilindro(.019,.022,.071,'pintura',0x40563c,10);
    frasco.position.y = -.048; gargalo.position.y = .060;
    objeto.add(frasco,gargalo);
  } else if (tarefa === 'lavar') {
    const escova = cilindro(.022,.027,.11,'madeira',0xa38467,9);
    const esponja = caixa(.083,.047,.079,'tecido',0xb2c87a);
    escova.position.y = -.05;
    esponja.position.y = -.125;
    objeto.add(escova,esponja);
  }
  objeto.traverse(o => { o.userData.ignorarRaio = true; o.castShadow = false; });
  return objeto;
}

export function pessoa3D(pessoa, setor) {
  let numero = pessoa.semente;
  const config = Object.fromEntries(Object.entries(OPCOES_PERSONAGEM).map(([chave, opcoes]) => {
    numero = (Math.imul(numero,16807) + 11) >>> 0;
    return [chave, Math.floor(numero / 0x100000000 * opcoes.length)];
  }));
  if (setor !== 'cliente' || pessoa.semente%3 !== 0) config.mochila = 0;
  if (setor === 'lab') config.epis = { jaleco:true, oculos:true, luvas:true };
  const raiz = grupo(pessoa.nome);
  raiz.scale.setScalar(.85);
  const simples = grupo('Pessoa à distância');
  const cor = id => Number.parseInt(OPCOES_PERSONAGEM[id][config[id]].slice(1),16);
  const peca = (d,x,y,z,color) => {
    const m = caixa(...d,'tecido',color);
    m.position.set(x,y,z);
    simples.add(m);
    return m;
  };
  peca([.51,.61,.29],0,1.13,0,setor === 'lab' ? 0xe7ece8 : cor('uniforme'));
  peca([.34,.37,.30],0,1.66,-.012,cor('pele'));
  peca([.355,.13,.33],0,1.807,0,cor('cabelo'));
  const membros = [-1,1].map(lado => {
    const braco = peca([.16,.53,.18],lado*.337,1.10,0,cor('uniforme'));
    const quadril = grupo('Quadril'), joelho = grupo('Joelho');
    quadril.position.set(lado*.126,.838,0);
    joelho.position.y = -.374;
    simples.add(quadril);
    quadril.add(joelho);
    quadril.add(peca([.192,.36,.19],0,-.19,0,cor('calca')));
    joelho.add(peca([.18,.395,.18],0,-.205,0,cor('calca')));
    return { braco,quadril,joelho };
  });
  simples.traverse(o => { o.userData.ignorarRaio = true; o.castShadow = false; });
  raiz.add(simples);
  let rig;
  const pos = new THREE.Vector3();
  let qualidade = false, assentoDistante = 0, alturaBanco = .55;
  return {
    raiz,
    get maoEsquerda() { return qualidade ? rig.maoEsquerda : null; },
    animar({ dt, t, camera, raioDetalheNPC = 8 }, velocidade, acao, pose = {}) {
      const d2 = raiz.getWorldPosition(pos).distanceToSquared(camera.position);
      const perto = raioDetalheNPC > 0 && d2 <= raioDetalheNPC ** 2;
      if (perto !== qualidade) {
        qualidade = perto;
        if (perto) {
          rig ??= criarExplorador(config,{fixo:true});
          rig.root.traverseVisible(o => { o.userData.ignorarRaio = true; o.castShadow = false; });
          raiz.remove(simples).add(rig.root);
        } else raiz.remove(rig.root).add(simples);
      }
      const altura = pose.assento == null ? undefined : pose.assento/raiz.scale.y;
      if (perto) rig.animar(dt,t,velocidade,acao,{ ...pose, assento:altura });
      else {
        const passo = velocidade ? Math.sin(t * (velocidade > 2.25 ? 15 : 9)) * (velocidade > 2.25 ? .69 : .46) : 0;
        if (altura != null) alturaBanco = altura;
        assentoDistante = THREE.MathUtils.damp(assentoDistante,Number(altura != null),12,dt);
        simples.position.y = (alturaBanco-.838)*assentoDistante;
        membros.forEach(({ braco,quadril,joelho }, i) => {
          const doisBracos = ['lavar','enxaguar','adega','guardarCaixa','operar','envasar','alinharFrasco','atender'].includes(acao);
          const trabalho = acao && (i || doisBracos) ? -.60 + Math.sin(t*(acao === 'atender' ? 12 : 5)+i)*.17 : i ? passo : -passo;
          braco.rotation.x = THREE.MathUtils.lerp(trabalho,.33,assentoDistante);
          quadril.rotation.x = THREE.MathUtils.lerp(i ? -passo : passo,1.28,assentoDistante);
          joelho.rotation.x = -1.31*assentoDistante;
        });
      }
      return perto ? rig.maoDireita : null;
    },
    dispose() { raiz.removeFromParent(); rig?.dispose(); simples.traverse(o => o.geometry?.dispose()); },
  };
}

export function equipe3D(setor, nomes, opcoes={}) {
  const raiz = grupo(`Equipe da ${setor}`);
  const equipe = nomes.map((pessoa, i) => {
    const [x,z] = (opcoes.postos ?? postos[setor])[i];
    const modelo = pessoa3D(pessoa,setor);
    raiz.add(modelo.raiz);
    modelo.raiz.position.set(x,setor === 'adega' ? -2.82 : 0,opcoes.corredor ?? corredores[setor]);
    return { pessoa,modelo,x,z,i,ritmo:velocidadeFuncionario(pessoa),ferramentas:new Map(),trajeto:[], desvio:variar(pessoa.semente,9) };
  });
  const mao = new THREE.Vector3();
  return {
    raiz,
    posicoes:() => equipe.filter(p => p.modelo.raiz.visible).map(p => p.modelo.raiz.position),
    trabalhando:acao => equipe.some(p => p.acaoAtiva === acao),
    animar(anim, obterAtividade, externos=[]) {
      const ocupantes = [...externos,...equipe.filter(p => p.modelo.raiz.visible).map(p => p.modelo.raiz.position)];
      for (const posto of equipe) {
        const { pessoa,modelo,x,z,i,ritmo,ferramentas } = posto;
        const {fase,progresso,acao,bebida} = obterAtividade(pessoa);
        posto.acaoAtiva = null;
        modelo.raiz.visible = fase !== 'entrega';
        if (!modelo.raiz.visible) continue;
        const pos = modelo.raiz.position;
        const corredor = opcoes.corredor ?? corredores[setor];
        const rotas = opcoes.rotas?.();
        const ciclo = anim.t+posto.desvio*15;
        const intervalo = 11+posto.desvio*5;
        const ronda = Math.floor(ciclo/intervalo);
        const circulando = fase === 'espera' && ciclo%intervalo > intervalo*.63;
        const emServico = fase === 'ida' || fase === 'trabalho' || fase === 'posto';
        const chaveAlvo = emServico && acao ? acao+':'+bebida : '';
        if (chaveAlvo && (posto.chaveAlvo !== chaveAlvo || rotas !== posto.rotas || !posto.alvo && anim.t > (posto.reverAlvo ?? 0))) {
          posto.alvo = opcoes.atividade?.(acao,bebida,i,rotas);
          posto.chaveAlvo = chaveAlvo;
          posto.reverAlvo = anim.t+1.25+posto.desvio;
        }
        if (!chaveAlvo) { posto.alvo = null; posto.chaveAlvo = ''; }
        const alvo = posto.alvo;
        const pausa = [x,corredor+(i%2)*.42];
        const passeio = [x+(variar(pessoa.semente,ronda)-.5)*1.55,corredor+(i%2)*.42-.84];
        const destino = emServico ? alvo?.slice(0,2) ?? [x,z] : circulando ? passeio : pausa;
        const chave = destino.join(',');
        if (chave !== posto.destino || rotas !== posto.rotas || !posto.temRota && anim.t > (posto.rever ?? 0)) {
          const origem = [pos.x,pos.z];
          const livre = rotas?.origemLivre(destino) ?? destino;
          const pontoLivre = rotas?.origemLivre(origem) ?? origem;
          if (pontoLivre !== origem) pos.set(pontoLivre[0],pos.y,pontoLivre[1]);
          posto.trajeto = rotas ? rotas.buscar(pontoLivre,livre) : [livre];
          posto.temRota = !!posto.trajeto;
          posto.trajeto ??= [];
          posto.destino = chave;
          posto.rotas = rotas;
          posto.rever = anim.t+1.5;
        }
        const proximo = posto.trajeto[0];
        const xAntes = pos.x, zAntes = pos.z;
        if (proximo && Math.hypot(proximo[0]-pos.x,proximo[1]-pos.z) < .06) posto.trajeto.shift();
        else if (proximo) {
          const passo = emServico ? 1.85+posto.desvio*.32 : .96+posto.desvio*.29;
          passoPessoa(pos,proximo,passo*ritmo*anim.dt,ocupantes,rotas);
        }
        const dx = pos.x-xAntes, dz = pos.z-zAntes;
        const velocidade = anim.dt ? Math.hypot(dx,dz)/anim.dt : 0;
        const virada = alvo?.[2] ?? (setor === 'mercado' && i < 2 ? Math.PI : -.05);
        const rot = modelo.raiz.rotation.y;
        const desejo = velocidade > .05 ? Math.atan2(-dx,-dz) : emServico ? virada : Math.sin(ciclo*.62)*.42;
        const giro = Math.atan2(Math.sin(desejo-rot),Math.cos(desejo-rot));
        modelo.raiz.rotation.y += giro*(1-Math.exp(-13*anim.dt));
        const tarefa = fase === 'trabalho' && posto.temRota && !posto.trajeto.length && velocidade < .08 && acao;
        const tempoPose = anim.t*ritmo+posto.desvio*9;
        posto.acaoAtiva = tarefa;
        const variantes = tarefa ? gestos[tarefa] : null;
        const gesto = variantes ? variantes[Math.floor(tempoPose/(1.05+posto.desvio*.31))%variantes.length] :
          !emServico && velocidade < .05 && ciclo%17 < .95 ? 'conferir' : tarefa;
        const pulso = modelo.animar({ ...anim,t:tempoPose },velocidade,gesto,
          {acaoProgresso:progresso, postura:posto.desvio});
        const idFerramenta = tarefa && (gesto === 'examinar' ? ferramentaEm[tarefa] : ferramentaEm[gesto]);
        if (pulso && idFerramenta && !ferramentas.has(idFerramenta)) {
          const acessorio = ferramenta(idFerramenta);
          ferramentas.set(idFerramenta,acessorio);
          modelo.raiz.add(acessorio);
        }
        for (const [id,acessorio] of ferramentas) {
          acessorio.visible = !!(pulso && id === idFerramenta);
          if (acessorio.visible) acessorio.position.copy(modelo.raiz.worldToLocal(pulso.getWorldPosition(mao)));
        }
      }
    },
    dispose() {
      raiz.removeFromParent();
      for (const {modelo,ferramentas} of equipe) {
        ferramentas.forEach(obj => obj.traverse(peca => peca.geometry?.dispose()));
        modelo.dispose();
      }
    },
  };
}
