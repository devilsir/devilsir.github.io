// Catálogo do modo jogo: usa os rigs, gestos, acessórios e atores reais.
import * as THREE from '../../vendor/three.module.js';
import { aoAtualizar, grupo } from '../render/kit.js';
import { SETORES } from '../sim/vinicola.js';
import { EMBALAGENS_LOJA } from '../sim/embalagens_loja.js';
import { criarExplorador, normalizarPersonagem, OPCOES_PERSONAGEM, EPIS } from './explorador_quimicraft.js';
import { pessoa3D, equipe3D } from './pessoas_vinicola.js';
import { perfilAnimacaoNPC } from './animacoes_npc.js';
import { montarCompanhia, grupoVisitante, PERFIS_VISITANTES } from './convidados_mercado.js';
import { criarSacolaNPC, posicionarSacolaNPC } from './sacolas_npc.js';
import { montarConvidadosSalao, POSTOS_CONVIDADOS_SALAO } from './salao_convidados.js';
import { poseNado } from './piscina_exploracao.js';

const escolha = (id, label, opcoes) => ({ id, tipo:'escolha', label, opcoes });
const toggle = (id, label) => ({ id, tipo:'toggle', label });
const ANGULO = { theta:Math.PI-.33, phi:1.45 };
const perto = { position:new THREE.Vector3(0,1,-2.5) };
const catalogar = (id,nome,arquivo,descricao,tags,padrao,controles,criar,extras={}) => ({
  id:'jogo-'+id,nome,arquivo,descricao,tags:['personagens do jogo',...tags],
  categoria:'jogo-personagens',padrao,controles,criar,anguloCamera:ANGULO,distanciaCamera:1.38,...extras,
});
function palcoAnimado(nome, animar, descartar) {
  const palco = grupo(nome);
  let tempo = 0;
  aoAtualizar(palco, ({dt, frameFixo}={}) => {
    const passo = Math.min(.05, Math.max(0, dt ?? 1/60));
    if (frameFixo == null) tempo += passo;
    animar(passo,tempo);
  });
  palco.userData.descartarCatalogo = descartar;
  return palco;
}
const rotulos = {
  pele:'Tom de pele', cabelo:'Cor do cabelo', uniforme:'Cor da roupa', calca:'Cor da calça',
  cabeloEstilo:'Penteado', silhueta:'Silhueta', roupa:'Roupa', barba:'Barba', calcado:'Calçado',
  iris:'Cor dos olhos', detalheRoupa:'Cor dos detalhes', corCalcado:'Cor dos calçados',
  rosto:'Formato do rosto', olhos:'Formato dos olhos', sobrancelha:'Sobrancelhas', nariz:'Nariz',
  boca:'Expressão da boca', labios:'Lábios', marcas:'Marcas no rosto', acessorio:'Acessório',
  brincos:'Brincos', chapeu:'Chapéu', mochila:'Mochila', altura:'Altura', idade:'Faixa etária',
};
const baseJogador = normalizarPersonagem();
const aparenciaJogador = Object.entries(OPCOES_PERSONAGEM).map(([id,lista]) =>
  escolha(id,rotulos[id]??id,lista.map((nome,i) => [i,nome.startsWith('#') ? 'Tom '+(i+1)+' · '+nome.toUpperCase() : nome])));
const controlesEPI = Object.entries(EPIS).map(([id,nome])=>toggle('epi_'+id,nome));
const jogador = catalogar(
  'explorador','Personagem do jogador · personalizável','src/estacoes/explorador_quimicraft.js → criarExplorador()',
  'O mesmo personagem do modo jogo. Troque roupas, acessórios e EPIs e veja os movimentos reais, sem alterar o seu personagem salvo.',
  ['jogador','exploração','personalização','roupa','acessório','epi','natação'],
  {...baseJogador,acao:'parado',...Object.fromEntries(Object.keys(EPIS).map(id=>['epi_'+id,false]))},
  [escolha('acao','Movimento',[['parado','Parado'],['andar','Andar'],['correr','Correr'],['agachar','Andar agachado'],['nadar','Nadar'],['mergulhar','Mergulhar']]),...aparenciaJogador,...controlesEPI],
  st=>{
    const epis=Object.fromEntries(Object.keys(EPIS).map(id=>[id,!!st['epi_'+id]]));
    const rig=criarExplorador({...st,epis});
    const pose={ativaD:true,ativaE:true},params={npcSocial:pose}, nadando=st.acao==='nadar'||st.acao==='mergulhar';
    const palco=palcoAnimado('Prévia do jogador',(dt,t)=>{
      if(nadando) {
        poseNado(t,1,st.acao==='mergulhar',pose);
        rig.animar(dt,t,.65,false,params);
      } else {
        rig.animar(dt,t,({andar:2.1,correr:3.08,agachar:.9})[st.acao]??0,false);
      }
    },()=>rig.dispose());
    if(nadando){rig.root.rotation.x=-Math.PI*.48;rig.root.position.set(0,.84,-.62);}
    if(st.acao==='agachar')rig.root.scale.y=.99/1.51;
    palco.add(rig.root);return palco;
  });

const gestosVida = [
  ['parado','Parado'],['andar','Andar'],['correr','Correr'],['sentar','Sentar'],
  ['comer','Comer'],['beber','Beber'],['comprar','Comprar'],['conversar','Conversar'],
  ['escutar','Escutar'],['rir','Rir'],['acenar','Acenar'],['agradecer','Agradecer'],
  ['comparar','Comparar'],['pensar','Pensar'],['pegar','Pegar'],['pagar','Pagar'],
  ['assentir','Assentir'],['consultarHora','Consultar hora'],['olharAoRedor','Olhar ao redor'],
  ['confuso','Demonstrar dúvida'],['mostrar','Mostrar'],
];
const variantes = [[0,'1'],[1,'2'],[2,'3'],[3,'4']];
const familiasVariaveis = new Set(['andar','correr','sentar','comer','comprar','conversar','escutar','rir']);
const escolhaVisual = escolha('visual','Aparência',[[0,'Original'],[1,'Jovem adulto'],[2,'Maduro'],[3,'Idoso']]);
function sementeVariada(semente,acao,variacao) {
  if(!familiasVariaveis.has(acao) || !(variacao>0)) return semente;
  const chave = valor => typeof valor === 'object' ? valor.nome : valor;
  const versoes=[chave(perfilAnimacaoNPC(semente)[acao])];
  for(let i=1;i<220;i++) {
    const candidata=(semente+i*9743)>>>0, valor=chave(perfilAnimacaoNPC(candidata)[acao]);
    if(versoes.includes(valor))continue;
    versoes.push(valor);
    if(versoes.length>variacao)return candidata;
  }
  return semente;
}
const corpo = i => [{},{idade:1,altura:1,silhueta:3},{idade:3,altura:2,silhueta:4},{idade:2,altura:3,silhueta:6}][i]??{};
function animarPessoa(npc,acao,dt,t,poseExtra={}) {
  const velocidade=({andar:1.57,correr:3.02})[acao]??0;
  const pulso=(t%2.3)/2.3;
  const comer=acao==='comer'?npc.gestoComer(t):undefined;
  const gole=acao==='beber' ? Math.sin(pulso*Math.PI)**2 : undefined;
  const assento=['sentar','comer'].includes(acao)?.45:undefined;
  const gesto=['parado','andar','correr','sentar','comer','beber'].includes(acao)?undefined:acao;
  npc.animar({dt,t,camera:perto,raioDetalheNPC:12},velocidade,gesto,
    {comer,gole,assento,gesto,acaoProgresso:pulso,maneira:.48,emocao:acao==='rir'?'feliz':undefined,...poseExtra});
  return velocidade;
}
const perfisVisitantes = Object.keys(PERFIS_VISITANTES).map(id=>{
  const visita=Array.from({length:12},(_,v)=>grupoVisitante(v)).find(v=>v.idPerfil===id);
  const pessoa=visita.lider;
  return catalogar('visitante-'+id,'Visitante · '+PERFIS_VISITANTES[id].nome,
    'src/estacoes/convidados_mercado.js → grupoVisitante(); src/estacoes/pessoas_vinicola.js → pessoa3D()',
    'Modelo animado do cliente do modo jogo, com a aparência da visita e as variantes nativas de movimento e interação.',
    ['cliente','visitante','mercado','praça','farmácia','animação'],{acao:'andar',variante:0,visual:0},
    [escolha('acao','Animação',gestosVida),escolha('variante','Variante de animação (comprar, conversar, escutar e rir: 1–2)',variantes),escolhaVisual],
    st=>{
      const variacao=['comprar','conversar','escutar','rir'].includes(st.acao)?Number(st.variante)%2:Number(st.variante)||0;
      const npc=pessoa3D({...pessoa,sementeAnimacao:sementeVariada(pessoa.semente,st.acao,variacao),aparencia:{...pessoa.aparencia,...corpo(st.visual)}},'cliente');
      const g=palcoAnimado('Prévia de visitante',(dt,t)=>animarPessoa(npc,st.acao,dt,t),()=>npc.dispose());
      g.add(npc.raiz);return g;
    });
});
const grupos = [
  ['casal',1,'Casal de visitantes'],['familia',2,'Família com criança'],['amigos',9,'Grupo de amigos'],
  ['crianca',2,'Criança visitante'],
].map(([id,indice,nome])=>catalogar('grupo-'+id,nome,
  'src/estacoes/convidados_mercado.js → grupoVisitante(), montarCompanhia()',
  'Companhia de visita gerada pelo jogo. A criança mantém seu modelo e animações próprios, sem encolher o modelo adulto.',
  ['grupo','companhia','visitante','criança','família'],{acao:id==='crianca'?'acenar':'andar'},
  [escolha('acao','Animação',gestosVida.filter(([a])=>['parado','andar','correr','acenar','rir','olharAoRedor'].includes(a)))],
  st=>{
    const visita=grupoVisitante(indice);
    const g=grupo(nome);
    if(id==='crianca') visita.companhia=visita.companhia.filter(p=>p.crianca);
    const lider=id==='crianca' ? {raiz:grupo('Posição de referência')} : pessoa3D(visita.lider,'cliente');
    if(lider.animar)g.add(lider.raiz);
    const extras=montarCompanhia(visita,lider,g);
    if(id==='crianca')extras[0].modelo.raiz.position.set(0,0,0);
    aoAtualizar(g,({dt=1/60,t=0})=>{
      if(lider.animar)animarPessoa(lider,st.acao,dt,t);
      for(const {modelo,p,i} of extras) {
        if(p.crianca) modelo.animar({dt,t:t+i*.14},({andar:1.5,correr:2.7})[st.acao]??0,st.acao);
        else animarPessoa(modelo,st.acao,dt,t+i*.14);
      }
    });
    g.userData.descartarCatalogo=()=>{lider.dispose?.();extras.forEach(({modelo})=>modelo.dispose());};
    return g;
  }));

const ACOES_EQUIPE = {
  campo:[['plantar','Plantar'],['colher','Colher']],
  cantina:[['operar','Operar máquina'],['desengacar','Operar desengaçadeira'],['envasar','Envasar']],
  lab:[['analisar','Analisar amostra']],
  adega:[['adega','Trabalhar com barris'],['lavar','Lavar']],
  mercado:[['atender','Atender no caixa'],['pegar','Repor prateleira']],
};
const ACOES_SETORES_NOVOS = {
  fabrica:[['checarPainel','Operar forno/fermentador'],['regularValvula','Regular válvula'],['lavar','Lavar conservas'],['lerRotulo','Ler rótulo']],
  estufa:[['examinar','Monitorar estufa'],['regularValvula','Regular válvula'],['colher','Colher']],
  farmacia:[['conferir','Conferir fichas'],['mostrar','Organizar exposição'],['checarPainel','Acompanhar demonstração']],
  pavilhao:[['alinharFrasco','Preparar bancada'],['acenar','Receber participantes'],['conferir','Julgar amostra']],
  praca:[['mostrar','Apresentar pedido'],['pegar','Repor vitrine'],['atender','Atender']],
  salao:[['acenar','Recepcionar convidados'],['servir','Servir bebida'],['atender','Conferir reserva']],
};
const LOCOMOCAO_EQUIPE={andar:1.57,correr:3.05,parado:0};
const equipe = Object.entries({...ACOES_EQUIPE,...ACOES_SETORES_NOVOS}).map(([setor,acoes],i)=>catalogar(
  'equipe-'+setor,'Equipe · '+(SETORES[setor]?.nome??setor),
  'src/estacoes/pessoas_vinicola.js → equipe3D()',
  'Funcionário com o uniforme do setor, rotinas e ferramentas do jogo. Andar e correr são vistos no lugar para manter o personagem enquadrado.',
  ['equipe','npc','funcionário','trabalho',setor],{acao:acoes[0][0],visual:0,animar:true},
  [escolha('acao','Rotina',[...acoes,['andar','Andar'],['correr','Correr'],['parado','Em espera']]),escolhaVisual,toggle('animar','Reproduzir animação')],
  st=>{
    const g=grupo('Ciclo do funcionário');
    let eq,visual,acao,tempo=0;
    aoAtualizar(g,({dt=1/60,t=0,frameFixo}={})=>{
      const novoVisual=Number(st.visual)||0, novaAcao=st.acao??acoes[0][0];
      const trocarModelo=!eq||visual!==novoVisual, trocarRotina=acao!==novaAcao;
      if(trocarModelo){
        eq?.dispose();visual=novoVisual;
        const pessoa={nome:'Funcionário de prévia',semente:21510+i*18325,aparencia:corpo(visual)};
        eq=equipe3D(setor,[pessoa],{previa:true,postos:[[0,0]],corredor:0,atividade:()=>[0,0,0]});
        if(setor==='adega')eq.raiz.position.y=2.82;
        g.add(eq.raiz);
      }
      if(trocarRotina){acao=novaAcao;tempo=0;}
      if(st.animar===false&&!trocarModelo&&!trocarRotina)return;
      const passo=THREE.MathUtils.clamp(dt||1/60,1/120,.05);
      const instante=frameFixo!=null?Math.max(0,t):(tempo+=passo);
      const loc=Object.hasOwn(LOCOMOCAO_EQUIPE,acao);
      eq.animar({t:instante,dt:passo,camera:perto,raioDetalheNPC:12},()=>({
        fase:loc?'ensaio':'trabalho',progresso:(instante/1.7)%1,
        acao:loc?null:acao,bebida:'vinho',velocidadePrevia:loc?LOCOMOCAO_EQUIPE[acao]:0,
      }));
    });
    g.userData.descartarCatalogo=()=>eq?.dispose();
    return g;
  }));

const nomesFesta = {
  violao:'Violão',teclado:'Teclado',bateria:'Bateria',cantar:'Canto',danca1:'Dança · Vinícius',danca2:'Dança · Aline',
  churrasco:'Churrasco',bar:'Pedido do bar',repouso:'Descanso',nadar:'Natação',mesa1:'Refeição · Talita',
  mesa2:'Refeição · Diego',ouvir:'Ouvir música',conversa:'Conversa entre convidados',
};
const festa = Object.keys(POSTOS_CONVIDADOS_SALAO).map(id=>catalogar(
  'festa-'+id,'Salão de festas · '+nomesFesta[id],'src/estacoes/salao_convidados.js → montarConvidadosSalao()',
  'Ator original do mapa do salão, com a animação e o acessório que usa durante o evento.',
  ['salão de festas','convidado','animação',id],{animar:true},[toggle('animar','Reproduzir animação')],
  st=>{
    const pai=grupo('Prévia de convidado');
    const postos=Object.fromEntries(Object.keys(POSTOS_CONVIDADOS_SALAO).map(p=>[p,p===id?[0,0,0,0]:null]));
    // Não lê nem escreve na partida: a reserva só existe nesta vitrine.
    const s={dia:1,salaoFestas:{ativo:{id:'catalogo',dia:1,bebida:'vinho',comida:'pao'}}};
    const ator=montarConvidadosSalao(pai,{s,postos});
    let iniciou=false;
    const g=palcoAnimado('Animação do salão',(dt,t)=>{
      if(st.animar||!iniciou){
        ator.tick({dt,t,camera:perto,raioDetalheNPC:12});
        iniciou=true;
      }
    },()=>ator.dispose());
    g.add(pai);return g;
  },{distanciaCamera:id==='nadar'?2.8:1.55}));

const sacolas = [...Object.entries(EMBALAGENS_LOJA),['farmacia',[]],['feira',[]]].map(([local,opcoes])=>catalogar(
  'sacola-'+local,'Sacola em uso · '+({mercado:'Mercado',praca:'Praça',farmacia:'Farmácia',feira:'Feira'}[local]??local),
  'src/estacoes/sacolas_npc.js → criarSacolaNPC(), posicionarSacolaNPC()',
  'As embalagens reais do jogo no pulso do cliente, com suas formas, alças e movimento.',
  ['embalagem','sacola','cliente','acessório'],{embalagem:opcoes[0]?.id,variante:0,andar:true},
  [...(opcoes.length ? [escolha('embalagem','Embalagem',opcoes.map(p=>[p.id,p.nome]))] : []),escolha('variante','Acabamento',variantes.slice(0,2)),toggle('andar','Caminhar')],
  st=>{
    const npc=pessoa3D({...grupoVisitante(0).lider},'cliente');
    const sacola=criarSacolaNPC(local,{produto:local==='mercado'?'vinho':'',qtd:2,semente:st.variante,modelo:st.embalagem});
    const g=palcoAnimado('Cliente com sacola',(dt,t)=>{
      const v=animarPessoa(npc,st.andar?'andar':'parado',dt,t,{maoOcupada:'esquerda'});
      posicionarSacolaNPC(npc,sacola,{t},v);
    },()=>{sacola.removeFromParent();npc.dispose();});
    g.add(npc.raiz);return g;
  }));

export const MODELOS_PERSONAGENS_JOGO = [jogador,...perfisVisitantes,...grupos,...equipe,...festa,...sacolas];

