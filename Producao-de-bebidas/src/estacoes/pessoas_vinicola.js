import * as THREE from '../../vendor/three.module.js';
import { grupo } from '../render/kit.js';
import { velocidadeFuncionario } from '../sim/vinicola.js';
import { CORPO_BALCAO_MERCADO } from '../sim/layout_mercado.js';
import { criarExplorador, dimensoesPersonagem, OPCOES_PERSONAGEM } from './explorador_quimicraft.js';
import { UNIFORMES_NPC } from './uniformes_npc.js';
import { FORMAS, TIPO, materialCorpo } from './formas_corpo.js';
import { instanciarAvatar } from './avatar_instancias.js';
import { passoPessoa } from './caminhos_mercado.js';
import { perfilAnimacaoNPC, amostrarPassoNPC, amplitudePasso, gestoComerNPC, gestoSocialNPC } from './animacoes_npc.js';
import { poseGesto } from './gestos_npc.js';
import { ferramentasDoNPC } from './ferramentas_npc.js';

const postos = {
  campo: [[-1.7,1.7],[.3,1.65],[1.7,1.65],[-2.9,1.7]],
  cantina: [[-1.25,1.3],[-2.8,1.66],[.12,2.5],[-.43,1.47]],
  lab: [[-1.55,.31],[-.08,.28],[1.48,.35],[3.74,.32]],
  mercado: [[CORPO_BALCAO_MERCADO.x+.51,CORPO_BALCAO_MERCADO.z-1.02],[CORPO_BALCAO_MERCADO.x-.61,CORPO_BALCAO_MERCADO.z-1.02],[-.65,-.01],[-3.22,-.92]],
  adega: [[1.55,-3.68],[2.82,-3.56],[-3.42,-3.88],[-4.42,-2.94]],
};
const corredores = { campo:5.0, cantina:3.55, lab:2.65, mercado:-4.65, adega:-2.42 };

const caixaAlvo = new THREE.Box3(), centroAlvo = new THREE.Vector3(), giroMundo = new THREE.Quaternion(), frenteMundo = new THREE.Vector3(), ateAlvo = new THREE.Vector3();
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
// Duração de cada gesto em segundos: o corpo precisa de tempo para antecipar, agir e recolher.
const gestos = {
  plantar:[['plantar',3.3],['examinar',1.9],['plantar',2.8],['limparTesta',1.9]],
  colher:[['colher',2.7],['colher',2.4],['erguerCaixa',2.2],['guardarCaixa',2.1]],
  analisar:[['pipetar',2.8],['examinar',2.2],['conferir',2.5]],
  operar:[['ajustarPainel',2.1],['operar',2.9],['checarPainel',2.1],['assentir',1.1]],
  desengacar:[['checarPainel',2.1],['regularValvula',2.9],['ajustarPainel',2.0],['conferir',2.2]],
  envasar:[['alinharFrasco',2.2],['envasar',3.0],['lerRotulo',2.1]],
  adega:[['regularValvula',2.5],['carregarUvas',2.1],['examinar',2.3]],
  lavar:[['lavar',3.0],['enxaguar',2.3],['examinar',1.8]],
  atender:[['atender',2.3],['mostrar',1.9],['conferir',2.2],['agradecer',1.7]],
  pegar:[['pegar',1.8],['alinharFrasco',2.1],['lerRotulo',2.1]],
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
  const tintas=new Map();
  const tinta=(cor,tipo)=>{const k=cor+':'+tipo;if(!tintas.has(k))tintas.set(k,materialCorpo(cor,tipo));return tintas.get(k);};
  const peca = (d,x,y,z,color,forma='maciaP',tipo=TIPO.tecido) => {
    const m = new THREE.Mesh(FORMAS[forma],tinta(color,tipo));
    m.scale.set(...d);
    m.position.set(x,y,z);
    simples.add(m);
    return m;
  };
  const corTronco=config.epis?.jaleco?0xe7ece8:cor('uniforme');
  peca([.55*dim.torsoX,.70,.33*dim.torsoZ],0,1.144,0,corTronco,'tronco');
  peca([.15,.19,.15],0,1.49,0,cor('pele'),'membro',TIPO.pele);
  peca([.52*dim.torsoX,.06,.33*dim.torsoZ],0,.868,0,0x3a2a24,'maciaP',TIPO.couro);
  if(uniformeNPC){
    peca([.11,.071,.018],-.11,1.29,-.149*dim.torsoZ,cor('detalheRoupa'));
    if(config.roupa===2)peca([.36,.51,.020],0,1.01,-.153*dim.torsoZ,cor('detalheRoupa'));
  }
  const cabeca=grupo('Cabeça ao longe');cabeca.position.y=1.65;
  const adultoJovem=config.idade===1?1.025:1, adultoIdoso=config.idade===2?.985:1;
  const pele=cor('pele');
  cabeca.add(peca([.42*dim.cabecaX*adultoJovem,.42*dim.cabecaY*adultoIdoso,.40],0,.062,-.004,pele,'cabeca',TIPO.pele));
  cabeca.add(peca([.05,.075,.05],0,.045,-.205,pele,'ovalP',TIPO.pele));
  for(const k of [-1,1]){
    cabeca.add(peca([.078,.052,.03],k*.088,.118,-.186,0xf3eee4,'ovalP',TIPO.brilho));
    cabeca.add(peca([.038,.042,.02],k*.086,.117,-.198,cor('iris'),'ovalP',TIPO.brilho));
  }
  if(config.cabeloEstilo!==12){
    const longo=[1,5,7,8,11,17,18].includes(config.cabeloEstilo), volume=[4,10,15,20].includes(config.cabeloEstilo)?1.16:1;
    cabeca.add(peca([.44*dim.cabecaX*volume,.17*volume,.44*volume],0,.238,.008,cabeloLonge.getHex(),'maciaP',TIPO.cabelo));
    cabeca.add(peca([.40*dim.cabecaX,longo?.48:.22,.10],0,longo?-.02:.13,.182,cabeloLonge.getHex(),'maciaP',TIPO.cabelo));
  }
  if(config.epis?.touca)cabeca.add(peca([.47*dim.cabecaX,.19,.46],0,.246,.008,0xadc6c2));
  else if(config.chapeu>0&&uniformeNPC)cabeca.add(peca([.46*dim.cabecaX,.15,.46],0,.29,.006,cor('detalheRoupa')),peca([.38*dim.cabecaX,.035,.24],0,.232,-.262,cor('detalheRoupa')));
  simples.add(cabeca);
  const membros = [-1,1].map(lado => {
    const braco=grupo('Ombro ao longe');braco.position.set(lado*(dim.ombros-.028),1.35,0);
    braco.add(peca([.168*dim.membros,.33,.18*dim.membros],0,-.12,0,corTronco,'membro'),peca([.145*dim.membros,.28,.155*dim.membros],0,-.345,0,corTronco,'membro'),
      peca([.10,.13,.075],0,-.525,-.008,config.epis?.luvas?0x5f86a8:pele,'maciaP',TIPO.pele));
    simples.add(braco);
    const mao=new THREE.Group();
    mao.name=lado<0?'Mão distante esquerda':'Mão distante direita';
    mao.position.set(0,-.52,-.015);braco.add(mao);
    const quadril = grupo('Quadril'), joelho = grupo('Joelho');
    quadril.position.set(lado*(dim.quadril-.022),.838,0);
    joelho.position.y = -.374;
    simples.add(quadril);
    quadril.add(joelho);
    quadril.add(peca([.23*dim.membros,.49,.245*dim.membros],0,-.176,0,cor('calca'),'membro'));
    joelho.add(peca([.196*dim.membros,.37,.204*dim.membros],0,-.136,0,cor('calca'),'membro'),peca([.206,.17,.33],0,-.335,-.055,cor('corCalcado'),'sapato',TIPO.couro));
    const prope=uniformeNPC?.propesDinamicos ? peca([.20*dim.membros,.11,.275],0,-.403,-.039,0x9bdddb) : null;
    if(prope){prope.name='Propé distante';prope.visible=false;joelho.add(prope);}
    return { braco,quadril,joelho,mao,prope };
  });
  simples.traverse(o => { o.userData.ignorarRaio = true; o.castShadow = false; });
  const loteSimples=instanciarAvatar(simples);
  raiz.add(simples);
  let rig;
  const pos = new THREE.Vector3();
  const perfilAnimacao=perfilAnimacaoNPC(pessoa.sementeAnimacao ?? pessoa.semente), passoNPC={}, refeicaoNPC={}, socialNPC={};
  let qualidade = false, assentoDistante = 0, alturaBanco = .55, faseDistante = perfilAnimacao.fase, passoDistante = 0, rumoAntes = null, guinada = 0, atencao = 0, erguer = 0;
  const escalaCorpo = .85*dim.altura, humor = (pessoa.semente%97)/97;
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
      // Quem gira parado dá passinhos; quem anda apoia o pé sem escorregar.
      const rumo=raiz.rotation.y;
      if(rumoAntes!=null&&dt>0)guinada=THREE.MathUtils.damp(guinada,THREE.MathUtils.clamp(Math.atan2(Math.sin(rumo-rumoAntes),Math.cos(rumo-rumoAntes))/dt,-6,6),9,dt);
      rumoAntes=rumo;
      const pivo=velocidade<.05&&altura==null?Math.min(.5,Math.max(0,Math.abs(guinada)-.7)*.22):0;
      amostrarPassoNPC(perfilAnimacao,velocidade,faseDistante,passoNPC,(velocidade+pivo*1.3)*dt/escalaCorpo,pivo?.42:amplitudePasso(velocidade));
      faseDistante=passoNPC.fase;
      passoDistante=THREE.MathUtils.damp(passoDistante,Math.max(pivo,Math.min(1,velocidade/.45)),10,dt);
      const gesto=pose.gesto??acao;
      const ocupada=pose.cesto ? pose.maoOcupada==='direita'?'ambas':pose.maoOcupada??'esquerda' : pose.maoOcupada;
      const social=d2<23**2 ? (pose.animacaoFesta??gestoSocialNPC(gesto,perfilAnimacao,t,pose.acaoProgresso,socialNPC,ocupada,!perto)):null;
      // De perto, quem está à toa nota o visitante: olha por alguns segundos, às vezes sorri, e volta ao que fazia.
      let olhar=pose.olhar;
      if(perto){
        let alvo=0,alvoY=0;
        if(olhar==null&&!pose.comer&&(!gesto||gesto==='conversar'||gesto==='escutar')&&d2<3.6**2&&(t*.13+humor*7)%1<.58){
          const dx=camera.position.x-pos.x,dz=camera.position.z-pos.z,mundo=raiz.getWorldQuaternion(giroMundo),frente=frenteMundo.set(0,0,-1).applyQuaternion(mundo);
          const ang=Math.atan2(frente.z*dx-frente.x*dz,frente.x*dx+frente.z*dz);
          if(Math.abs(ang)<1.35){alvo=THREE.MathUtils.clamp(ang,-.95,.95);alvoY=THREE.MathUtils.clamp((camera.position.y-pos.y-1.42*escalaCorpo)*.35,-.25,.2);}
        }
        atencao=THREE.MathUtils.damp(atencao,alvo,4.2,dt);erguer=THREE.MathUtils.damp(erguer,alvoY,4.2,dt);
        if(olhar==null&&Math.abs(atencao)+Math.abs(erguer)>.02)olhar=atencao;
      }
      if(perto)rig.animar(dt,t,velocidade,acao,{...pose,olhar,assento:altura,npcPasso:passoNPC,npcSocial:social,
        npcAssento:perfilAnimacao.sentar,npcMovimento:passoDistante,npcGuinada:guinada,npcErguer:erguer,npcSorriso:humor>.45&&Math.abs(atencao)>.05});
      else {
        if (altura != null) alturaBanco = altura;
        assentoDistante = THREE.MathUtils.damp(assentoDistante,Number(altura != null),perfilAnimacao.sentar.vel,dt);
        const s=assentoDistante, anda=passoDistante*(1-s), coreo=social||pose.comer||pose.gole!=null?null:poseGesto(gesto,pose.acaoProgresso,t,pose.maneira??0), agacha=(coreo?.agacha??0)*(1-s);
        // De longe, o quadril desce quando as pernas abrem e sobe quando se cruzam.
        const abertura=Math.abs(passoNPC.frente)*anda;
        simples.position.y=THREE.MathUtils.damp(simples.position.y,((alturaBanco-.838)*s-(abertura*abertura*.055+agacha*.34)*(1-s)+passoNPC.salto*anda)*dim.altura,22,dt);
        simples.position.x=passoNPC.lateral*.018*anda;
        simples.rotation.x=THREE.MathUtils.damp(simples.rotation.x,passoNPC.inclinacao*anda+(coreo?.inclina??0),9,dt);
        simples.rotation.z=THREE.MathUtils.damp(simples.rotation.z,THREE.MathUtils.clamp(guinada*velocidade*.034,-.13,.13)-passoNPC.lateral*passoNPC.balanco*anda+(coreo?.pende??0),9,dt);
        cabeca.rotation.y=THREE.MathUtils.damp(cabeca.rotation.y,(pose.olhar??0)+(coreo?.cy??0)+THREE.MathUtils.clamp(guinada*.14,-.5,.5),8,dt);
        cabeca.rotation.x=THREE.MathUtils.damp(cabeca.rotation.x,(social?.assentir??0)+(coreo?.cx??0),9,dt);
        cabeca.rotation.z=THREE.MathUtils.damp(cabeca.rotation.z,(social?.inclinarCabeca??0)+(coreo?.cz??0),9,dt);
        membros.forEach(({braco,quadril,joelho},i)=>{
          const lado=i?1:-1, m=coreo&&(i?coreo.usaD:coreo.usaE)&&!(pose.cesto&&!i)?(i?coreo.d:coreo.e):null;
          const socialAtivo=i?social?.ativaD:social?.ativaE, reservada=ocupada==='ambas'||ocupada===(i?'direita':'esquerda');
          // Sem cotovelo de verdade, o braço distante mira o meio do caminho da mão.
          let ombro=THREE.MathUtils.lerp(passoNPC.bracos[i]*anda+.05,perfilAnimacao.sentar.braco,s), fora=lado*.06;
          if(m){ombro=m.ombro+m.dobra*.42;fora=m.fora*.8-m.torc*.25;}
          else if(reservada&&!social){ombro=ombro*.32+.05;fora=lado*.12;}
          if(!i&&pose.cesto)ombro=.42;
          else if(i&&pose.comer?.mordida!=null)ombro=.45+pose.comer.mordida*.89;
          else if(i&&pose.gole!=null)ombro=.55+pose.gole*.68;
          else if(socialAtivo){ombro=(i?social.dx:social.ex)+(i?social.de:social.ee)*.35;fora=i?social.dz:social.ez;}
          else if(reservada&&social)ombro=.27;
          else if(gesto&&!coreo&&!social&&i)ombro=.8+Math.sin(t*4.2)*.1;
          const alvo=i?pose.alvoD:pose.alvoE;
          if(alvo){simples.worldToLocal(ateAlvo.copy(alvo)).sub(braco.position);ombro=Math.atan2(-ateAlvo.z,-ateAlvo.y);fora=Math.asin(THREE.MathUtils.clamp(ateAlvo.x/ateAlvo.length(),-1,1));}
          braco.rotation.x=THREE.MathUtils.damp(braco.rotation.x,ombro,m?9:17,dt);
          braco.rotation.z=THREE.MathUtils.damp(braco.rotation.z,fora,9,dt);
          quadril.rotation.x=THREE.MathUtils.lerp(passoNPC.coxas[i]*anda+agacha*1.02-simples.rotation.x,perfilAnimacao.sentar.coxa,s);
          joelho.rotation.x=THREE.MathUtils.lerp(-passoNPC.joelhos[i]*anda*.8-agacha*1.86,perfilAnimacao.sentar.joelho,s);
        });
        loteSimples.atualizar();
      }
      return perto ? rig.maoDireita : null;
    },
    dispose() { raiz.removeFromParent(); rig?.dispose(); loteSimples.descartar(); for(const m of tintas.values())m.dispose(); },
  };
}

export function equipe3D(setor, nomes, opcoes={}) {
  const raiz = grupo(`Equipe da ${setor}`);
  const equipe = nomes.map((pessoa, i) => {
    const [x,z] = (opcoes.postos ?? postos[setor])[i];
    const modelo = pessoa3D(pessoa,setor);
    raiz.add(modelo.raiz);
    modelo.raiz.position.set(x,setor === 'adega' ? -2.82 : 0,opcoes.corredor ?? corredores[setor]);
    return { pessoa,modelo,x,z,i,ritmo:velocidadeFuncionario(pessoa),ferramentas:ferramentasDoNPC(modelo),trajeto:[],
      desvio:variar(pessoa.semente,9),maneira:variar(pessoa.semente,21),versao:pessoa.semente%3 };
  });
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
          const falta = Math.hypot(proximo[0]-pos.x,proximo[1]-pos.z), passo = (emServico ? 1.85+posto.desvio*.32 : .96+posto.desvio*.29)*ritmo;
          const frear = posto.trajeto.length === 1 ? Math.min(passo,.34+falta*2.6) : passo;
          posto.vel = THREE.MathUtils.damp(posto.vel ?? 0,frear,frear > (posto.vel ?? 0) ? 5 : 11,anim.dt);
          passoPessoa(pos,proximo,posto.vel*anim.dt,ocupantes,rotas);
        }
        if (!proximo) posto.vel = 0;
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
        const maxGiro = (velocidade > .05 ? 6.2 : 3.4)*anim.dt;
        modelo.raiz.rotation.y += THREE.MathUtils.clamp(giro*(1-Math.exp(-9*anim.dt)),-maxGiro,maxGiro);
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
          !previa && !emServico && velocidade < .05 && tempoPausa < 2.6 ? [repouso[(Math.floor(ciclo/(5.8+posto.desvio*3.2))+posto.versao)%repouso.length],tempoPausa/2.6] : [tarefa,progresso];
        modelo.animar({ ...anim,t:tempoPose },velocidade,gesto,
          {acaoProgresso:andamento, postura:posto.desvio, maneira:posto.maneira, versao:posto.versao, cadencia:.92+posto.desvio*.18,
            ...(previa&&setor==='farmacia'&&acao==='checarPainel'?{areaTecnica:true}:{})});
        // Na pausa, só a prancheta sai do bolso.
        ferramentas.atualizar(anim.dt,tarefa || gesto === 'conferir' ? gesto : null,tarefa || setor,andamento);
      }
    },
    dispose() {
      raiz.removeFromParent();
      for (const {modelo,ferramentas} of equipe) {
        ferramentas.dispose();
        modelo.dispose();
      }
    },
  };
}
