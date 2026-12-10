import * as THREE from '../../vendor/three.module.js';
import { caixa, cilindro, esfera, grupo } from '../render/kit.js';
import { velocidadeFuncionario } from '../sim/vinicola.js';
import { CORPO_BALCAO_MERCADO } from '../sim/layout_mercado.js';
import { criarExplorador, dimensoesPersonagem, OPCOES_PERSONAGEM } from './explorador_quimicraft.js';
import { UNIFORMES_NPC } from './uniformes_npc.js';
import { passoPessoa } from './caminhos_mercado.js';
import { perfilAnimacaoNPC, amostrarPassoNPC, gestoComerNPC, gestoSocialNPC } from './animacoes_npc.js';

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
  for (let pai=objeto; pai && pai !== origem; pai=pai.parent) if (!pai.visible && !pai.userData.visualDormindo) return null;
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
  plantar:[['plantar',2.10],['examinar',1.05],['plantar',1.75],['limparTesta',.90]],
  colher:[['colher',1.85],['erguerCaixa',1.30],['guardarCaixa',1.22]],
  analisar:[['pipetar',1.63],['examinar',1.40],['conferir',1.30]],
  operar:[['ajustarPainel',1.26],['operar',1.82],['checarPainel',1.33],['assentir',.65]],
  desengacar:[['checarPainel',1.37],['regularValvula',1.98],['ajustarPainel',1.22],['conferir',1.08]],
  envasar:[['alinharFrasco',1.56],['envasar',1.83],['lerRotulo',1.30]],
  adega:[['regularValvula',1.45],['carregarUvas',1.28],['examinar',1.18]],
  lavar:[['lavar',2.23],['enxaguar',1.86],['examinar',1.02]],
  atender:[['atender',1.42],['mostrar',1.13],['conferir',1.15],['agradecer',1.00]],
  pegar:[['pegar',1.12],['alinharFrasco',1.42],['lerRotulo',1.43]],
};
const repousos = {
  campo:['limparTesta','olharAoRedor','alongar'], cantina:['conferir','alongar','consultarHora'],
  lab:['conferir','consultarHora','olharAoRedor'], mercado:['olharAoRedor','conferir','alongar'],
  adega:['alongar','consultarHora','olharAoRedor'],
};
// Toma um trecho inteiro antes de mudar o gesto; a cadência e a sequência variam por pessoa.
function escolherGesto(atividade,tempo,indice) {
  const duracao = atividade.reduce((soma,[,d]) => soma+d,0);
  let cursor = Math.max(0,tempo)%duracao;
  for (let i=0;i<atividade.length;i++) {
    const [gesto,d] = atividade[(indice+i)%atividade.length];
    if (cursor < d) return [gesto,cursor/d];
    cursor -= d;
  }
  return [atividade[0][0],0];
}
const ferramentaEm = {
  plantar:'plantar',colher:'colher',guardarCaixa:'colher',erguerCaixa:'colher',analisar:'analisar',pipetar:'analisar',
  envasar:'envasar',alinharFrasco:'envasar',lerRotulo:'envasar',adega:'adega',carregarUvas:'adega',lavar:'lavar',enxaguar:'lavar',
};
const nosDoisBracos = new Set(['lavar','enxaguar','varrer','adega','guardarCaixa','operar','envasar','alinharFrasco','atender','carregar','carregarUvas','erguerCaixa','alongar','abrir','servir']);
const alturaGesto = {limpar:-.86,varrer:-.72,acenar:-1.58,mostrar:-.91,pegar:-1.22,pagar:-1.03,pensar:-.48,lerRotulo:-.89,consultarHora:-.74,limparTesta:-1.38,agradecer:-.71,checarPainel:-.95,alongar:-.13,erguerCaixa:-.71,carregarUvas:-.75};
const gestosDeOlhar = new Set(['olharAoRedor','comparar','assentir']);
const gestosDeLeitura = new Set(['lerRotulo','conferir','examinar','consultarHora']);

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

export function pessoa3D(pessoa, setor, {uniforme=setor} = {}) {
  let numero = pessoa.semente;
  const config = Object.fromEntries(Object.entries(OPCOES_PERSONAGEM).map(([chave, opcoes]) => {
    numero = (Math.imul(numero,16807) + 11) >>> 0;
    return [chave, Math.floor(numero / 0x100000000 * opcoes.length)];
  }));
  // Physical variety stays tied to this resident independent of job, animation and LOD.
  let variador=(pessoa.semente??0)^0x6cbaa1a9;
  variador=Math.imul(variador^(variador>>>16),0x7feb352d);
  variador=Math.imul(variador^(variador>>>15),0x846ca68b);
  variador=(variador^(variador>>>16))>>>0;
  const idades=[0,1,0,3,1,0,2,0,1,3,0,1,0,2,3,0];
  const alturas=[0,1,3,2,0,4,1,0,2,3,0,4,1,2,0,4];
  const silhuetas=[0,3,1,6,4,7,8,5,2,7,1,8,4,6,5,0];
  config.idade=idades[(variador>>>4)&15];
  config.altura=alturas[(variador>>>12)&15];
  config.silhueta=silhuetas[(variador>>>22)&15];
  for(const chave of ['idade','altura','silhueta']){
    const i=pessoa.aparencia?.[chave];
    if(i!=null&&OPCOES_PERSONAGEM[chave][Number(i)]!==undefined)config[chave]=Number(i);
  }
  if (setor !== 'cliente' || pessoa.semente%3 !== 0) config.mochila = 0;
  if (setor === 'cliente' && pessoa.aparencia?.semBarba === true) config.barba = 0;
  const uniformeNPC=UNIFORMES_NPC[uniforme];
  if(uniformeNPC){
    Object.assign(config,uniformeNPC);
    config.chapeu=uniformeNPC.chapeu??0;
    config.acessorio=0;
    config.brincos=0;
  }
  const dim=dimensoesPersonagem(config);
  const raiz=grupo(pessoa.nome);
  raiz.scale.setScalar(.85);
  raiz.userData.perfilVisual={idade:config.idade,altura:config.altura,silhueta:config.silhueta};
  if(uniformeNPC)raiz.userData.uniformeNPC={id:uniforme,nome:uniformeNPC.nome,epis:Object.keys(uniformeNPC.epis??{})};
  const simples=grupo('Pessoa à distância');
  simples.scale.y=dim.altura;
  const cor=id=>Number.parseInt(OPCOES_PERSONAGEM[id][config[id]].slice(1),16);
  const cabeloLonge=new THREE.Color(cor('cabelo'));
  if(config.idade===2)cabeloLonge.lerp(new THREE.Color(0xbcb8ad),.49);
  else if(config.idade===3)cabeloLonge.lerp(new THREE.Color(0xbcb8ad),.16);
  const peca = (d,x,y,z,color) => {
    const m = caixa(...d,'tecido',color);
    m.position.set(x,y,z);
    simples.add(m);
    return m;
  };
  const corTronco=config.epis?.jaleco?0xe7ece8:cor('uniforme');
  peca([.51*dim.torsoX,.61,.29*dim.torsoZ],0,1.13,0,corTronco);
  if(uniformeNPC){
    peca([.11,.071,.018],-.11,1.29,-.149*dim.torsoZ,cor('detalheRoupa'));
    if(config.roupa===2)peca([.36,.51,.020],0,1.01,-.153*dim.torsoZ,cor('detalheRoupa'));
  }
  const cabeca=grupo('Cabeça ao longe');cabeca.position.y=1.65;
  const adultoJovem=config.idade===1?1.025:1, adultoIdoso=config.idade===2?.985:1;
  cabeca.add(peca([.34*dim.cabecaX*adultoJovem,.37*dim.cabecaY*adultoIdoso,.30],0,.01,-.012,cor('pele')));
  if(config.cabeloEstilo!==12)cabeca.add(peca([.355*dim.cabecaX,.13,.33],0,.157,0,cabeloLonge.getHex()));
  if(config.epis?.touca)cabeca.add(peca([.384*dim.cabecaX,.148,.35],0,.166,0,0xadc6c2));
  else if(config.chapeu>0&&uniformeNPC)cabeca.add(peca([.48*dim.cabecaX,.040,.38],0,.159,-.079,cor('detalheRoupa')));
  simples.add(cabeca);
  const membros = [-1,1].map(lado => {
    const braco=grupo('Ombro ao longe');braco.position.set(lado*(dim.ombros-.028),1.35,0);
    braco.add(peca([.16*dim.membros,.53,.18*dim.membros],0,-.25,0,corTronco));
    simples.add(braco);
    const mao=new THREE.Group();
    mao.name=lado<0?'Mão distante esquerda':'Mão distante direita';
    mao.position.set(0,-.52,-.015);braco.add(mao);
    const quadril = grupo('Quadril'), joelho = grupo('Joelho');
    quadril.position.set(lado*(dim.quadril-.022),.838,0);
    joelho.position.y = -.374;
    simples.add(quadril);
    quadril.add(joelho);
    quadril.add(peca([.192*dim.membros,.36,.19*dim.membros],0,-.19,0,cor('calca')));
    joelho.add(peca([.18*dim.membros,.395,.18*dim.membros],0,-.205,0,cor('calca')));
    const prope=uniformeNPC?.propesDinamicos ? peca([.20*dim.membros,.11,.275],0,-.403,-.039,0x9bdddb) : null;
    if(prope){prope.name='Propé distante';prope.visible=false;joelho.add(prope);}
    return { braco,quadril,joelho,mao,prope };
  });
  simples.traverse(o => { o.userData.ignorarRaio = true; o.castShadow = false; });
  raiz.add(simples);
  let rig;
  const pos = new THREE.Vector3();
  const perfilAnimacao=perfilAnimacaoNPC(pessoa.sementeAnimacao ?? pessoa.semente), passoNPC={}, refeicaoNPC={}, socialNPC={};
  let qualidade = false, assentoDistante = 0, alturaBanco = .55, faseDistante = 0, passoDistante = 0;
  return {
    raiz,perfilAnimacao,
    gestoComer(tempo){return gestoComerNPC(tempo,perfilAnimacao.comer,refeicaoNPC);},
    get maoDireita() { return qualidade ? rig.maoDireita : null; },
    get maoEsquerda() { return qualidade ? rig.maoEsquerda : null; },
    get ancoraMaoEsquerda(){return qualidade?rig.maoEsquerda:membros[0].mao;},
    get ancoraMaoDireita(){return qualidade?rig.maoDireita:membros[1].mao;},
    animar({ dt, t, camera, raioDetalheNPC = 8 }, velocidade, acao, pose = {}) {
      const d2 = raiz.getWorldPosition(pos).distanceToSquared(camera.position);
      const perto = raioDetalheNPC > 0 && d2 <= (raioDetalheNPC+(qualidade ? .65 : 0)) ** 2;
      if (perto !== qualidade) {
        qualidade = perto;
        if (perto) {
          rig ??= criarExplorador(config,{fixo:true,propesDinamicos:uniformeNPC?.propesDinamicos});
          rig.root.traverseVisible(o => { o.userData.ignorarRaio = true; o.castShadow = false; });
          raiz.remove(simples).add(rig.root);
        } else raiz.remove(rig.root).add(simples);
      }
      if(uniformeNPC?.propesDinamicos){
        const tecnico=!!pose.areaTecnica;
        raiz.userData.propes=tecnico;
        if(perto)rig.mostrarPropes(tecnico);
        else for(const {prope} of membros)prope.visible=tecnico;
      }
      const altura=pose.assento==null?undefined:pose.assento/(raiz.scale.y*dim.altura);
      amostrarPassoNPC(perfilAnimacao,velocidade,faseDistante,passoNPC,velocidade*dt*5.4*(pose.cadencia??1));
      faseDistante=passoNPC.fase;
      passoDistante=THREE.MathUtils.damp(passoDistante,Math.min(1,velocidade/1.65),11,dt);
      const gesto=pose.gesto??acao;
      const ocupada=pose.cesto ? pose.maoOcupada==='direita'?'ambas':pose.maoOcupada??'esquerda' : pose.maoOcupada;
      const social=d2<23**2 ? (pose.animacaoFesta??gestoSocialNPC(gesto,perfilAnimacao,t,pose.acaoProgresso,socialNPC,ocupada,!perto)):null;
      if(perto)rig.animar(dt,t,velocidade,acao,{...pose,assento:altura,npcPasso:passoNPC,npcSocial:social,
        npcAssento:perfilAnimacao.sentar,npcFase:faseDistante,npcMovimento:passoDistante});
      else {
        const passo=passoNPC.passo*passoDistante*passoNPC.quadril;
        if (altura != null) alturaBanco = altura;
        assentoDistante = THREE.MathUtils.damp(assentoDistante,Number(altura != null),perfilAnimacao.sentar.vel,dt);
        simples.position.y=((alturaBanco-.838)*assentoDistante+Math.abs(passo)*.027*(1-assentoDistante))*dim.altura;
        cabeca.rotation.y = THREE.MathUtils.damp(cabeca.rotation.y,gestosDeOlhar.has(gesto) ? Math.sin(t*2.7)*.43 : pose.olhar ?? 0,10,dt);
        cabeca.rotation.x=THREE.MathUtils.damp(cabeca.rotation.x,social?.assentir??(gesto==='assentir'?Math.sin(t*6)*.24:gestosDeLeitura.has(gesto)?.26:0),10,dt);
        cabeca.rotation.z=THREE.MathUtils.damp(cabeca.rotation.z,social?.inclinarCabeca??0,10,dt);
        membros.forEach(({braco,quadril,joelho},i)=>{
          const aplicavel=gesto&&!social&&gesto!=='conversar'&&gesto!=='escutar'&&gesto!=='rir'&&gesto!=='comprar'&&!gestosDeOlhar.has(gesto)&&(i||nosDoisBracos.has(gesto));
          const socialAtivo=i?social?.ativaD:social?.ativaE;
          const reservada=ocupada==='ambas'||ocupada===(i?'direita':'esquerda');
          const trabalho=!i&&pose.cesto?-.30:i&&pose.comer?.mordida!=null ? .45+pose.comer.mordida*.89:
            i&&pose.gole!=null?-.55-pose.gole*.68:socialAtivo?(i?social.dx:social.ex):reservada&&social ? .27:aplicavel?
            (alturaGesto[gesto]??-.60)+Math.sin(t*(gesto==='atender'?12:5)+i)*.17:
            THREE.MathUtils.lerp((i?passo:-passo)*passoNPC.braco,perfilAnimacao.sentar.braco,assentoDistante);
          braco.rotation.x=THREE.MathUtils.damp(braco.rotation.x,trabalho,12,dt);
          braco.rotation.z=THREE.MathUtils.damp(braco.rotation.z,socialAtivo?(i?social.dz:social.ez):gesto==='alongar'?(i ? .72 : -.72):gesto==='mostrar'&&i ? .36:0,10,dt);
          const lado=i?-1:1;
          quadril.rotation.x=THREE.MathUtils.lerp(passo*lado,perfilAnimacao.sentar.coxa,assentoDistante);
          joelho.rotation.x=THREE.MathUtils.lerp(-Math.max(0,passoNPC.transicao*lado)*passoDistante*passoNPC.joelho*.63,
            perfilAnimacao.sentar.joelho,assentoDistante);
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
    return { pessoa,modelo,x,z,i,ritmo:velocidadeFuncionario(pessoa),ferramentas:new Map(),trajeto:[],
      desvio:variar(pessoa.semente,9),maneira:variar(pessoa.semente,21),versao:pessoa.semente%3 };
  });
  const mao = new THREE.Vector3();
  return {
    raiz,
    posicoes:() => equipe.filter(p => p.modelo.raiz.visible).map(p => p.modelo.raiz.position),
    posicaoFuncionario:pessoa => equipe.find(p => p.pessoa===pessoa&&p.modelo.raiz.visible)?.modelo.raiz.position,
    trabalhando:acao => equipe.some(p => p.acaoAtiva === acao),
    animar(anim, obterAtividade, externos=[]) {
      const ocupantes = [...externos,...equipe.filter(p => p.modelo.raiz.visible).map(p => p.modelo.raiz.position)];
      for (const posto of equipe) {
        const { pessoa,modelo,x,z,i,ritmo,ferramentas } = posto;
        const {fase,progresso,acao,bebida,chavePosto,olharPara,velocidadePrevia=0} = obterAtividade(pessoa);
        const previa=opcoes.previa===true;
        posto.acaoAtiva = null;
        modelo.raiz.visible = fase !== 'entrega';
        if (!modelo.raiz.visible) continue;
        const pos = modelo.raiz.position;
        const corredor = opcoes.corredor ?? corredores[setor];
        const rotas = opcoes.rotas?.();
        const ciclo = anim.t+posto.desvio*15;
        const intervalo = 11+posto.desvio*5;
        const ronda = Math.floor(ciclo/intervalo);
        const circulando = !previa && fase === 'espera' && ciclo%intervalo > intervalo*.63;
        const emServico = fase === 'ida' || fase === 'trabalho' || fase === 'posto';
        const chaveAlvo = emServico && acao ? acao+':'+bebida+(chavePosto ? ':'+chavePosto : '') : '';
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
        // A prévia caminha no próprio lugar; não precisa de uma rota do mapa.
        const velocidade = previa ? velocidadePrevia : anim.dt ? Math.hypot(dx,dz)/anim.dt : 0;
        let virada = alvo?.[2] ?? (setor === 'mercado' && i < 2 ? Math.PI : -.05);
        if (olharPara && alvo && Math.hypot(alvo[0]-pos.x,alvo[1]-pos.z)<.52) {
          const angulo = Math.atan2(pos.x-olharPara.x,pos.z-olharPara.z)-virada;
          const ajuste = Math.atan2(Math.sin(angulo),Math.cos(angulo));
          virada += THREE.MathUtils.clamp(ajuste,-.52,.52);
        }
        const rot = modelo.raiz.rotation.y;
        const desejo = previa ? 0 : velocidade > .05 ? Math.atan2(-dx,-dz) : emServico ? virada : Math.sin(ciclo*.62)*.42;
        const giro = Math.atan2(Math.sin(desejo-rot),Math.cos(desejo-rot));
        modelo.raiz.rotation.y += giro*(1-Math.exp(-13*anim.dt));
        const maquinaObrigatoria = acao === 'desengacar' || acao === 'envasar';
        const tarefa = fase === 'trabalho' && posto.temRota && !posto.trajeto.length && velocidade < .08 &&
          (!maquinaObrigatoria || alvo && Math.hypot(alvo[0]-pos.x,alvo[1]-pos.z) < .22) && acao;
        const tempoPose = anim.t*ritmo+posto.desvio*9;
        if (tarefa && tarefa !== posto.ultimaTarefa) posto.inicioGesto = anim.t;
        posto.ultimaTarefa = tarefa;
        posto.acaoAtiva = tarefa;
        const variantes = tarefa ? gestos[tarefa] : null;
        const tempoPausa = ciclo%(5.8+posto.desvio*3.2);
        const repouso = repousos[setor] ?? repousos.cantina;
        const [gesto,andamento] = variantes ? escolherGesto(variantes,(anim.t-posto.inicioGesto)*ritmo,previa?0:posto.versao%variantes.length) :
          !previa && !emServico && velocidade < .05 && tempoPausa < 1.45 ? [repouso[(Math.floor(ciclo/(5.8+posto.desvio*3.2))+posto.versao)%repouso.length],tempoPausa/1.45] : [tarefa,progresso];
        const pulso = modelo.animar({ ...anim,t:tempoPose },velocidade,gesto,
          {acaoProgresso:andamento, postura:posto.desvio, maneira:posto.maneira, versao:posto.versao, cadencia:.92+posto.desvio*.18,
            ...(previa&&setor==='farmacia'&&acao==='checarPainel'?{areaTecnica:true}:{})});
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
