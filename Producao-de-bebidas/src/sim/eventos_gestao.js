import { registrarDespesa } from './relatorios_vinicola.js';
import { higienizarSetoresLegado,indiceVistoriaHigiene } from './higiene_setores.js';

export const DIA_GESTAO = 300;
const CADUCA_EM = 1.5*DIA_GESTAO;
const por = (caixa,reputacao,procura=0,dias=0) => ({caixa,reputacao,procura,dias});
const escolha = (id,titulo,texto,efeito) => ({id,titulo,texto,efeito});

export const EVENTOS_GESTAO = {
  feira:{
    titulo:'Feira de produtores do vale',tipo:'Comunidade',
    texto:'A feira abriu uma vaga perto da entrada. A taxa cabe no orçamento, mas há outra forma de apresentar o projeto.',
    opcoes:[
      escolha('banca','Montar uma banca','Reserve o espaço e prepare uma apresentação das bebidas da casa.',por(-210,5,.22,2)),
      escolha('convite','Divulgar uma visita na loja','Convide os organizadores a sair da feira e conhecer a loja, sem pagar taxa.',por(0,1,.07,1)),
    ],
  },
  clientes:{
    titulo:'Fila num sábado de movimento',tipo:'Clientes',
    texto:'Um grupo chegou de uma excursão e encontrou espera. A loja precisa decidir como receber o restante do público.',
    opcoes:[
      escolha('apoio','Organizar atendimento extra','Pague um apoio temporário e organize a recepção da excursão.',por(-135,4,.13,1)),
      escolha('horarios','Distribuir os horários','Agende as pessoas para horários menos cheios. Parte da excursão prefere não voltar.',por(0,1,-.08,1)),
    ],
  },
  vigilancia:{
    titulo:'Visita educativa da vigilância sanitária',tipo:'Boas práticas',
    texto:'Uma equipe simulada propôs revisar com você a identificação dos lotes e a organização do depósito. Este cenário não é uma inspeção oficial da Anvisa nem orientação regulatória.',
    opcoes:[
      escolha('revisar','Reservar um turno de revisão','Use parte do orçamento para reorganizar registros, treinar a equipe e melhorar a limpeza do setor mais crítico no jogo.',por(-150,5,.08,2)),
      escolha('guiada','Participar da conversa orientada','Discuta os registros existentes e deixe a melhoria física para outro momento.',por(0,2)),
    ],
  },
  jornal:{
    titulo:'O caderno de negócios quer uma visita',tipo:'Imprensa',
    texto:'Uma jornalista prepara uma matéria independente sobre produtores da região e pediu para conhecer a loja.',
    opcoes:[
      escolha('receber','Receber a equipe na loja','Reserve tempo e material para mostrar os bastidores, sem controlar a matéria.',por(-105,3,.18,2)),
      escolha('nota','Enviar uma apresentação curta','Compartilhe apenas a história do projeto e mantenha a rotina de trabalho.',por(0,1,.06,1)),
    ],
  },
  fornecedores:{
    titulo:'Os custos de entrega mudaram',tipo:'Fornecedores',
    texto:'A cooperativa sugeriu compartilhar a próxima entrega com outros produtores. A coleta coletiva poupa dinheiro, mas deixa os horários menos flexíveis.',
    opcoes:[
      escolha('coletiva','Aceitar a entrega compartilhada','Receba um abatimento do parceiro. Algumas visitas serão reagendadas.',por(95,0,-.13,1)),
      escolha('direta','Custear uma entrega direta','Mantenha os horários divulgados, assumindo o custo extra.',por(-75,2,.06,1)),
    ],
  },
  comunidade:{
    titulo:'A turma da escola pediu uma conversa',tipo:'Comunidade',
    texto:'Uma escola quer uma atividade sobre a ciência da fermentação. A turma vai usar materiais didáticos e observar apenas; não haverá degustação de álcool.',
    opcoes:[
      escolha('aberta','Receber a turma com uma exposição','Monte uma demonstração sem consumo, com apoio de material educativo.',por(-125,5,.10,2)),
      escolha('painel','Preparar uma atividade em papel','Envie um roteiro de observação à escola, sem ocupar a área de atendimento.',por(0,2)),
    ],
  },
  retorno:{
    titulo:'Uma avaliação pediu mais transparência',tipo:'Clientes',
    texto:'A avaliação elogia a loja, mas pede uma distinção mais clara entre bebidas da casa e produtos comuns de atacado.',
    opcoes:[
      escolha('cartazes','Identificar as prateleiras por origem','Prepare novas plaquinhas e convide quem avaliou a conhecer a organização.',por(-95,4,.12,2)),
      escolha('resposta','Responder e orientar no balcão','Explique as diferenças publicamente e organize a comunicação com a equipe.',por(0,2,.04,1)),
    ],
  },
  energia:{
    titulo:'Manutenção elétrica anunciada',tipo:'Operação',
    texto:'A manutenção no bairro coincide com o horário de maior movimento. A loja precisa escolher como reagendar as visitas.',
    opcoes:[
      escolha('reforco','Reagendar e reforçar o atendimento','Estenda os horários após a manutenção e custeie o apoio necessário.',por(-160,3,.09,1)),
      escolha('pausa','Fechar durante o intervalo','Avise os clientes e retome o atendimento no horário normal, com menos visitas no período.',por(0,0,-.15,1)),
    ],
  },
};

const chaves = Object.keys(EVENTOS_GESTAO);
const tem = id => typeof id==='string' && Object.hasOwn(EVENTOS_GESTAO,id);
const clamp = (n,min,max) => Math.min(max,Math.max(min,n));
const moeda = n => Math.round(n*100)/100;
const relogio = s => Math.max(0,Number.isFinite(s.tempo) ? s.tempo : (Math.max(1,s.dia??1)-1)*DIA_GESTAO);
const seedInicial = s => {
  let result = 2166136261;
  for(const c of ((s.nome??'Vinícola')+'|'+(s.tipo??'')).normalize('NFKC')) result = Math.imul(result^c.codePointAt(0),16777619);
  return result>>>0 || 1;
};
const proximo = x => (Math.imul(x,1664525)+1013904223)>>>0;
const historiaVazia = () => [];
const novoRegistro = (s,tempo) => ({semente:seedInicial(s),pendente:null,
  proximoEm:tempo < DIA_GESTAO ? DIA_GESTAO+35+seedInicial(s)%61 : tempo+48+seedInicial(s)%55,
  efeitos:[],historico:historiaVazia()});

function marca(s,texto) {
  if (!Array.isArray(s.diario)) return;
  s.diario.unshift('Dia '+(s.dia??1)+' · '+texto);
  s.diario.length = Math.min(s.diario.length,24);
}

export function normalizarEventosGestao(s) {
  const tempo = relogio(s), carregado = s.eventosGestao;
  const n = novoRegistro(s,tempo);
  if (carregado) {
    const p = carregado.pendente;
    n.semente = Number.isInteger(carregado.semente) && carregado.semente>=0 && carregado.semente<=0xffffffff
      ? carregado.semente : n.semente;
    if(Number.isFinite(carregado.proximoEm) && carregado.proximoEm>=0 && carregado.proximoEm<=tempo+3*DIA_GESTAO)
      n.proximoEm = carregado.proximoEm;
    if(tem(p?.id) && Number.isFinite(p.abertoEm) && p.abertoEm>=0 && p.abertoEm<=tempo+.001 &&
      p.expiraEm===p.abertoEm+CADUCA_EM && p.expiraEm>tempo)
      n.pendente = {id:p.id,abertoEm:p.abertoEm,expiraEm:p.expiraEm};
    const hist = Array.isArray(carregado.historico)?carregado.historico:[];
    for(const row of hist.slice(0,15)){
      if(!tem(row?.id) || !Number.isFinite(row.em) || row.em<0 || row.em>tempo+.001)continue;
      const o=EVENTOS_GESTAO[row.id].opcoes.find(c=>c.id===row.opcao);
      if(!o && row.opcao!==null)continue;
      n.historico.push({id:row.id,opcao:row.opcao,em:row.em,caixa:o?.efeito.caixa??0,
        reputacao:o&&Number.isFinite(row.reputacao)?clamp(row.reputacao,-100,100):0});
    }
    const vistos = new Set();
    const ef = Array.isArray(carregado.efeitos)?carregado.efeitos:[];
    for(const row of ef.slice(0,8)){
      const o = tem(row?.id) && EVENTOS_GESTAO[row.id].opcoes.find(c=>c.id===row.opcao);
      if(!o?.efeito.procura || !Number.isFinite(row.ateTempo) || row.ateTempo<=tempo ||
        row.ateTempo>tempo+DIA_GESTAO*o.efeito.dias+.001 || vistos.has(row.id))continue;
      vistos.add(row.id);
      n.efeitos.push({id:row.id,opcao:row.opcao,ateTempo:row.ateTempo,bonus:o.efeito.procura});
    }
  }
  s.eventosGestao=n;
  return n;
}
const dados = s => s.eventosGestao ?? normalizarEventosGestao(s);

export function eventoGestaoPendente(s) {
  const p = s.eventosGestao?.pendente;
  return tem(p?.id) && p.expiraEm>relogio(s) ? {...EVENTOS_GESTAO[p.id],...p} : null;
}
export const historicoEventosGestao = s => s.eventosGestao?.historico ?? [];
export function bonusProcuraGestao(s) {
  const t = relogio(s);
  const efeitos = s.eventosGestao?.efeitos ?? [];
  return clamp(efeitos.reduce((n,e)=>e.ateTempo>t?n+e.bonus:n,0),-.35,.50);
}

function registrarHistorico(n,p,opcao,em,caixa=0,reputacao=0) {
  n.historico.unshift({id:p.id,opcao,em,caixa,reputacao});
  n.historico.length=Math.min(n.historico.length,15);
}
function reagendar(n,t) {
  n.semente = proximo(n.semente);
  n.proximoEm = t+SUSPENSAO_MIN+n.semente%181;
}
const SUSPENSAO_MIN = 305;

export function atualizarEventosGestao(s) {
  const n=dados(s), t=relogio(s);
  let mudou=false;
  if(n.efeitos.some(e=>e.ateTempo<=t)) {
    n.efeitos=n.efeitos.filter(e=>e.ateTempo>t);
    mudou=true;
  }
  if(n.pendente?.expiraEm<=t) {
    registrarHistorico(n,n.pendente,null,t);
    marca(s,'O prazo de “'+EVENTOS_GESTAO[n.pendente.id].titulo+'” terminou sem escolha.');
    n.pendente=null;
    reagendar(n,t);
    mudou=true;
  }
  if(!n.pendente && t>=n.proximoEm) {
    n.semente=proximo(n.semente);
    const evitar=new Set(n.historico.slice(0,3).map(e=>e.id).concat(n.efeitos.map(e=>e.id)));
    const opcoes=chaves.filter(id=>!evitar.has(id));
    const candidatos=opcoes.length?opcoes:chaves;
    const id=candidatos[n.semente%candidatos.length];
    n.pendente={id,abertoEm:t,expiraEm:t+CADUCA_EM};
    mudou=true;
  }
  return mudou;
}

export function dispensarEventoGestao(s) {
  const p=eventoGestaoPendente(s);
  if(!p) return false;
  const n=dados(s), t=relogio(s);
  registrarHistorico(n,p,null,t);
  n.pendente=null;
  reagendar(n,t);
  marca(s,'“'+p.titulo+'” encerrado sem escolha e sem cobrança.');
  return true;
}

export function resolverEventoGestao(s,opcaoId) {
  const p=eventoGestaoPendente(s);
  if(!p) return false;
  const o=p.opcoes.find(c=>c.id===opcaoId);
  if(!o || !Number.isFinite(s.caixa) || s.caixa+o.efeito.caixa<0) return false;
  const {caixa,reputacao,procura,dias}=o.efeito;
  s.caixa=moeda(s.caixa+caixa);
  if(caixa<0){
    s.despesa=moeda((s.despesa??0)-caixa);
    if(Array.isArray(s.movimentoDia?.saidas))registrarDespesa(s,'Eventos de gestão',p.titulo,-caixa);
  }else if(caixa>0) {
    s.receita=moeda((s.receita??0)+caixa);
    if(s.movimentoDia)s.movimentoDia.entradas=moeda((s.movimentoDia.entradas??0)+caixa);
  }
  if(p.id==='vigilancia'&&o.id==='revisar')higienizarSetoresLegado(s,15,100,indiceVistoriaHigiene(s).setorCritico);
  const antiga=Number.isFinite(s.reputacao)?s.reputacao:60;
  s.reputacao=clamp(antiga+reputacao,0,100);
  const n=dados(s), t=relogio(s);
  if(procura) n.efeitos=[...n.efeitos.filter(e=>e.id!==p.id&&e.ateTempo>t),{id:p.id,opcao:o.id,bonus:procura,ateTempo:t+dias*DIA_GESTAO}].slice(-8);
  registrarHistorico(n,p,o.id,t,caixa,s.reputacao-antiga);
  n.pendente=null;
  reagendar(n,t);
  marca(s,p.titulo+': '+o.titulo+'.');
  return true;
}

