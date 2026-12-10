import { aoAtualizar, caixa, grupo } from '../render/kit.js';
import { PRODUTOS_FERMENTADOS } from '../sim/fermentados.js';
import { montarFabricaFermentados } from './fabrica_fermentados.js';
import { PORTAS_SALAO, montarSalaoFestas } from './salao_festas.js';
import { PORTAS_CAMPUS, PORTAS_FARMACIA_INTERNA, portaDeCorrer } from './portas_campus.js';
import { criarPlacaPlano } from './placas_proporcionais.js';

const add=(pai,o,x=0,y=0,z=0)=>{o.position.set(x,y,z);pai.add(o);return o;};
const bloco=(pai,w,h,d,x,y,z,chave='pintura',cor)=>add(pai,caixa(w,h,d,chave,cor),x,y,z);
const placa=(pai,w,h,x,y,z,titulo,subtitulo,rot=0)=>{
  const o=add(pai,criarPlacaPlano({largura:w,altura:h,titulo,subtitulo}),x,y,z);
  o.rotation.y=rot;return o;
};
const toggle=(id,label)=>({id,tipo:'toggle',label});
const escolha=(id,label,opcoes)=>({id,tipo:'escolha',label,opcoes});
const jogos='jogo-producao', salao='jogo-salao';

// O catálogo aciona os mesmos controles visuais do mundo, num objeto isolado:
// os handlers que alteram dinheiro, estoque, tempo e reservas não são chamados.
function destacar(instancia,alvo,animar,{frente=false}={}){
  const original=alvo.parent, suporte=grupo(alvo.name);
  const pos=alvo.position.clone(), rot=alvo.quaternion.clone();
  alvo.position.set(0,0,0);
  if(frente)alvo.quaternion.identity();
  suporte.add(alvo);
  aoAtualizar(suporte,animar);
  suporte.userData.descartarModeloCatalogo=()=>{
    original.add(alvo);alvo.position.copy(pos);alvo.quaternion.copy(rot);
    instancia.dispose();
  };
  return suporte;
}

const fichasOficina=[
  ['padaria','Padaria — forno e amassadeira','Amassadeira em movimento e forno com porta, bandeja extraível, luz e aquecimento.','pao',[
    ['forno','Abrir porta do forno',undefined],
  ]],
  ['laticinios','Laticínios — cuba e incubadora','A cuba bate a mistura, a incubadora acende e os recipientes mudam conforme o produto em andamento.','kefir',[]],
  ['vegetais','Conservas — potes de fermentação','As tampas abrem individualmente. A conserva selecionada mostra bolhas da fermentação inteira.','picles',[
    ['picles','Abrir tampa dos picles','picles'],['chucrute','Abrir tampa do chucrute','chucrute'],
  ]],
  ['macerador','Macerador de licores — oficina','A infusão e as frutas se movem dentro da cuba, com indicador e visor da produção.','licor_jabuticaba',[]],
].map(([id,nome,descricao,produto,tampas])=>{
  const opcoes=Object.entries(PRODUTOS_FERMENTADOS).filter(([,p])=>p.maquina===id).map(([chave,p])=>[chave,p.nome]);
  return {
    id:'jogo-anim-'+(id==='vegetais'?'conservas':id),nome,categoria:jogos,descricao,
    tags:['modo jogo','produção','oficina de fermentados','animação',...opcoes.map(([,n])=>n)],
    padrao:{ativo:true,progresso:38,produto,...Object.fromEntries(tampas.map(([k])=>[k,false]))},
    controles:[toggle('ativo','Máquina trabalhando'),escolha('produto','Produto',opcoes),
      {id:'progresso',tipo:'slider',label:'Andamento (%)',min:0,max:100,passo:1},
      ...tampas.map(([k,label])=>toggle(k,label))],
    criar(st){
      const oficina=montarFabricaFermentados(grupo('Prévia da oficina'),{s:{},add,bloco,placa,somenteBancadas:true});
      const aberturas={};
      let tempo=0;
      return destacar(oficina,oficina.locais[id],anim=>{
        tempo+=Math.min(.075,Math.max(0,anim.dt||0));
        for(const [k,,alvo] of tampas)if(!!aberturas[k]!==!!st[k]){
          oficina.acionarBotao({acao:'tampa',maquina:id,alvo});
          aberturas[k]=!!st[k];
        }
        oficina.animarModelo(id,tempo,!!st.ativo,Number(st.progresso)/100,st.produto);
      },{frente:true});
    },
  };
});

function setorFesta(st,alvo,{porta}={}){
  const s={tempo:0,salaoFestas:{ativo:null}};
  const casa=montarSalaoFestas(grupo('Prévia do salão de festas'),{s,add,bloco,placa});
  const reserva={id:'confraternizacao',dia:1,inicio:0,fim:120,comida:'sanduiche_queijo',bebida:'vinho'};
  return destacar(casa,alvo(casa),anim=>{
    s.salaoFestas.ativo=st.festa?reserva:null;
    const dt=st.animar===false?0:anim.dt;
    s.tempo+=Math.max(0,dt||0);
    // Não passamos câmera do estúdio para o teste de distância do jogo.
    // A porta abre pelo sensor original quando um agente de prévia se aproxima.
    casa.tick({...anim,dt,camera:null},true,porta&&st.aberta?[[porta.x,porta.z]]:[]);
  },{frente:!!porta});
}

const fichasFesta=[
  {
    id:'jogo-anim-piscina',nome:'Piscina do salão — ondas e reflexos',categoria:salao,
    descricao:'Piscina original do pátio, com água animada, escada e acabamento rebaixado.',
    tags:['modo jogo','piscina','água','animação'],padrao:{animar:true},
    controles:[toggle('animar','Ondulação da água')],
    criar:st=>setorFesta(st,c=>c.raiz.getObjectByName('Piscina encaixada no pátio')),
  },
  {
    id:'jogo-anim-palco',nome:'Palco e mesa de DJ — evento',categoria:salao,
    descricao:'Abra um evento de demonstração para ver os indicadores de batida e as luzes originais do palco. A prévia não toca áudio.',
    tags:['modo jogo','palco','mesa de dj','música','evento','animação'],padrao:{festa:true},
    controles:[toggle('festa','Evento em andamento')],
    criar:st=>setorFesta(st,c=>c.aderecosFesta.palco),
  },
  {
    id:'jogo-anim-churrasqueira',nome:'Churrasqueira do salão — brasas e fumaça',categoria:salao,
    descricao:'Veja as brasas acesas, fumaça animada e bancada de preparo como aparecem durante a festa.',
    tags:['modo jogo','churrasqueira','brasa','fumaça','evento','animação'],padrao:{festa:true},
    controles:[toggle('festa','Acender durante o evento')],
    criar:st=>setorFesta(st,c=>c.raiz.getObjectByName('Churrasqueira e bancada externa')),
  },
  ...PORTAS_SALAO.map((porta,i)=>({
    id:'jogo-anim-porta-salao-'+i,nome:porta.nome+' — abertura automática',categoria:salao,
    descricao:'As mesmas folhas de correr e o mesmo sensor de presença do jogo: aproxime um visitante de demonstração e depois deixe a porta fechar sozinha.',
    distanciaCamera:2.16,anguloCamera:{theta:.30,phi:1.35},
    tags:['modo jogo','porta automática','sensor de presença','animação'],padrao:{aberta:false},
    controles:[toggle('aberta','Visitante junto à porta')],
    criar:st=>setorFesta(st,c=>c.raiz.getObjectByName(porta.nome),{porta}),
  })),
];

const fichasPortasCampus=[...PORTAS_CAMPUS,...PORTAS_FARMACIA_INTERNA].map(def=>({
  id:'jogo-anim-porta-'+def.id,nome:def.nome+' — abertura automática',
  categoria:def.id.startsWith('farmacia')?'jogo-farmacia':def.id==='horta'?'jogo-cultivo':jogos,
  descricao:'A mesma porta de correr e o mesmo sensor de presença usados no jogo para este prédio.',
  tags:['modo jogo','porta automática','sensor de presença','animação'],padrao:{aberta:false},
  distanciaCamera:2.16,anguloCamera:{theta:.30,phi:1.35},
  controles:[toggle('aberta','Visitante junto à porta')],
  criar(st){
    const p=portaDeCorrer(grupo('Prévia das portas do campus'),def);
    const visitantes=[{x:def.x,y:0,z:def.z}];
    return destacar(p,p.raiz,anim=>p.tick(Math.min(.075,Math.max(0,anim.dt||0)),st.aberta?visitantes:[]),{frente:true});
  },
}));

export const MODELOS_ANIMACOES_JOGO=[...fichasOficina,...fichasFesta,...fichasPortasCampus];
