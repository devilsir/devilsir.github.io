import { iniciarLoteFermentado,planejamentoFermentados,PRODUTOS_FERMENTADOS,estadoPraca,reporPraca,ultimaVendaPraca } from './fermentados.js';
import { CASOS_FARMACIA,INSUMOS_FARMACIA,casosAtivosFarmacia } from './farmacia.js';
import { colherEstufa,estadoCicloEstufa as dadosCiclo } from './agro_vinicola.js';
import { agendaConcursos } from './concursos.js';
import { registrarDespesa } from './relatorios_vinicola.js';
import { valorDiarioNaJornada } from './tempo_vinicola.js';
import {fatorOperacional} from './verba_setores.js';

const SETORES_NOVOS = ['fabrica','praca','farmacia','estufa','pavilhao','salao'];
const CARGOS = {fabrica:'Produção',praca:'Atendimento da praça',farmacia:'Apoio didático',estufa:'Cultivo protegido',pavilhao:'Apoio a eventos',salao:'Anfitrião do salão'};
const SALARIOS = {fabrica:{diaria:48},praca:{diaria:38},farmacia:{diaria:43},estufa:{diaria:44},pavilhao:{diaria:46},salao:{diaria:46}};
const apoioFarmacia=new WeakMap();
const acoes = {
  acompanharCaso:['o painel da maquete','Acompanhando uma demonstração'],
  prepararConferencia:['a bancada de qualidade','Preparando a conferência de um caso'],
  monitorarEstufa:['a bancada de cultivo','Inspecionando mudas e irrigação'],
  colherEstufa:['o canteiro pronto','Colhendo e encaminhando à oficina'],
  prepararPavilhao:['as bancadas do pavilhão','Conferindo e preparando as bancadas'],
  receberPavilhao:['a entrada do pavilhão','Recebendo participantes e visitantes'],
  prepararSalao:['o salão','Conferindo mesas e a lista de convidados'],
  receberSalao:['a entrada do salão','Recebendo convidados da festa'],
  prepararLote:['a linha de produção','Preparando o lote'],
  reporPraca:['a vitrine','Repondo a vitrine'],
  atenderPraca:['o balcão','Entregando o pedido'],
  inventariarFarmacia:['o armário','Conferindo materiais didáticos'],
  organizarExposicao:['a exposição','Organizando a exposição'],
};
const tem = (t,id) => typeof id === 'string' && Object.hasOwn(t,id);
const round = n => Math.round(n*100)/100;
const limite = (n,max) => Number.isFinite(n) ? Math.min(max,Math.max(0,Math.floor(n))) : 0;
const pessoas = (s,setor) => s.funcionarios?.[setor] ?? [];
const etapa = (setor,pessoa) => setor+':'+pessoa.semente;
const progresso = (a,b,t) => Math.min(1,Math.max(0,(t-a)/(b-a)));
const status = (texto,fase='espera',acao,produto) => ({fase,texto,progresso:0,acao,produto});

// Agenda transitória: ao retomar um save as preparações que ainda não efetivaram
// uma operação recomeçam; lotes reais, estoque, caixa e folha continuam preservados.
const agendas = new WeakMap();
function agenda(s) {
  if (!agendas.has(s)) agendas.set(s,{abertas:new Map(),ultimaVenda:0,encerradas:new Map()});
  return agendas.get(s);
}

export function normalizarEquipeSetoresNovos(s) {
  const anterior = s.operacaoNovos;
  const fila = Object.fromEntries(pessoas(s,'fabrica').flatMap(pessoa => {
    const produto = anterior?.fila?.[pessoa.semente];
    return tem(PRODUTOS_FERMENTADOS,produto) && PRODUTOS_FERMENTADOS[produto].maquina ? [[pessoa.semente,produto]] : [];
  }));
  const antiga = anterior?.farmacia;
  const inventario = antiga?.inventario && Number.isFinite(antiga.inventario.tempo) ?
    {tempo:limite(antiga.inventario.tempo,s.tempo),
      suprimentos:Object.fromEntries(Object.keys(INSUMOS_FARMACIA).map(id => [id,limite(antiga.inventario.suprimentos?.[id],999)]))} : null;
  const exposicao = [...new Set(Array.isArray(antiga?.exposicao) ? antiga.exposicao.filter(id=>tem(CASOS_FARMACIA,id)&&s.farmacia?.casos[id]) : [])].slice(0,4);
  const p=anterior?.pavilhao;
  const pavilhao={preparoDia:limite(p?.preparoDia,s.dia),recepcaoDia:limite(p?.recepcaoDia,s.dia)};
  s.operacaoNovos = {fila,farmacia:{inventario,exposicao},pavilhao};
  agendas.delete(s);
  return s.operacaoNovos;
}
const dados = s => s.operacaoNovos ?? normalizarEquipeSetoresNovos(s);

export function configurarFuncionarioFabrica(s,semente,produto) {
  const {fila} = dados(s);
  if (!pessoas(s,'fabrica').some(p=>p.semente===semente) || produto !== '' && (!tem(PRODUTOS_FERMENTADOS,produto)||!PRODUTOS_FERMENTADOS[produto].maquina)) return false;
  if (produto) fila[semente] = produto;
  else delete fila[semente];
  agenda(s).abertas.delete('fabrica:'+semente);
  return true;
}

function garantirDiaria(s,setor,pessoa,salarios) {
  if (pessoa.pago === s.dia) return true;
  const valor = valorDiarioNaJornada(s,salarios[setor]?.diaria ?? SALARIOS[setor].diaria);
  if (!Number.isFinite(s.caixa) || s.caixa < valor) return false;
  s.caixa = round(s.caixa-valor);
  s.despesa = round((s.despesa ?? 0)+valor);
  pessoa.pago = s.dia;
  if (Array.isArray(s.movimentoDia?.saidas)) registrarDespesa(s,'Equipe','Diária · '+(salarios[setor]?.nome ?? CARGOS[setor]),valor);
  return true;
}
function melhorReposicao(s) {
  const f = s.fermentados;
  if (!f) return '';
  const p = estadoPraca(s);
  if (p.ocupados >= p.capacidade) return '';
  return Object.keys(PRODUTOS_FERMENTADOS).filter(id => f.estoque[id]>0)
    .sort((a,b)=>f.vitrine[a]-f.vitrine[b] || f.estoque[b]-f.estoque[a])[0] ?? '';
}

function podePreparar(s,operacao,pessoa,produto) {
  if(!produto)return false;
  const plano=planejamentoFermentados(s,produto);
  // Um trabalhador mantém até um lote de reserva, sem tomar a fila manual inteira.
  if(!plano.pode||plano.fila.length)return false;
  const {maquina,insumos,componentes}=PRODUTOS_FERMENTADOS[produto];
  const prometidos={...insumos}, produtosPrometidos={...componentes};
  for(const [chave,tarefa] of operacao.abertas) {
    if(chave===etapa('fabrica',pessoa)||tarefa.acao!=='prepararLote'||tarefa.pronto)continue;
    const outro=PRODUTOS_FERMENTADOS[tarefa.produto];
    if(outro.maquina===maquina)return false;
    for(const [id,qtd] of Object.entries(outro.insumos))prometidos[id]=(prometidos[id]??0)+qtd;
    for(const [id,qtd] of Object.entries(outro.componentes??{}))produtosPrometidos[id]=(produtosPrometidos[id]??0)+qtd;
  }
  return Object.entries(prometidos).every(([id,qtd])=>s.fermentados.ingredientes[id]>=qtd)&&
    Object.entries(produtosPrometidos).every(([id,qtd])=>s.fermentados.estoque[id]>=qtd);
}

function proximasTarefas(s,setor,pessoa,operacao) {
  const o = dados(s);
  if (setor === 'fabrica') {
    const produto = o.fila[pessoa.semente];
    return podePreparar(s,operacao,pessoa,produto) ? {acao:'prepararLote',produto,segundos:5} : null;
  }
  if (setor === 'praca') {
    const produto = melhorReposicao(s);
    return produto ? {acao:'reporPraca',produto,segundos:3.5} : null;
  }
  const prontidao = acao=>![...operacao.abertas.values()].some(t=>t.acao===acao&&!t.pronto) &&
    s.tempo >= (operacao.encerradas.get(acao)??-100000)+20;
  if (setor === 'estufa') {
    const c = s.cicloEstufa;
    const cultivar = c?.id;
    // O funcionário mantém o ciclo que o jogador escolheu. Não planta nem formula solução nova.
    const ciclo = c && dadosCiclo(s);
    if (ciclo?.pronto && prontidao('colherEstufa'))
      return {acao:'colherEstufa',produto:cultivar,segundos:4};
    return prontidao('monitorarEstufa') ? {acao:'monitorarEstufa',produto:cultivar,segundos:4.5} : null;
  }
  if (setor === 'pavilhao') {
    const evento = s.concursos?.ativo?.id ?? agendaConcursos(s).find(c=>c.hoje)?.id;
    if (evento && prontidao('receberPavilhao') && o.pavilhao?.recepcaoDia!==s.dia)
      return {acao:'receberPavilhao',produto:evento,segundos:4.5};
    return prontidao('prepararPavilhao') ? {acao:'prepararPavilhao',produto:evento,segundos:4.5} : null;
  }
  if (setor === 'salao') {
    const festa = reservaAtiva(s);
    if (!festa || s.salaoFestas.ativo.anfitriao!==pessoa.nome) return null;
    if (prontidao('receberSalao')) return {acao:'receberSalao',segundos:5};
    return prontidao('prepararSalao') ? {acao:'prepararSalao',segundos:4.5} : null;
  }
  const f = s.farmacia;
  if (!f) return null;
  const tarefas = [...operacao.abertas.values()];
  const casos=casosAtivosFarmacia(s).filter(l=>l.fase!=='fila'&&apoioFarmacia.get(l)!==l.fase&&
    !tarefas.some(t=>t.produto===l.id&&!t.pronto&&['acompanharCaso','prepararConferencia'].includes(t.acao)));
  const disponivel=casos.find(l=>l.fase==='qualidade')??casos[0];
  if(disponivel)return {acao:disponivel.fase==='qualidade'?'prepararConferencia':'acompanharCaso',
    produto:disponivel.id,referencia:disponivel,faseCaso:disponivel.fase,segundos:4};
  const ultima = o.farmacia.inventario;
  const mudaramInsumos = !ultima || Object.keys(INSUMOS_FARMACIA).some(id => f.insumos[id] !== ultima.suprimentos[id]);
  if (mudaramInsumos && !tarefas.some(t=>t.acao==='inventariarFarmacia')) return {acao:'inventariarFarmacia',segundos:4};
  const faltantes = Object.keys(CASOS_FARMACIA).filter(id => f.casos[id]&&!o.farmacia.exposicao.includes(id));
  if (faltantes.length && o.farmacia.exposicao.length<4 && !tarefas.some(t=>t.acao==='organizarExposicao'))
    return {acao:'organizarExposicao',produto:faltantes[0],segundos:5};
  return null;
}

const reservaAtiva=s=>!!s.salaoFestas?.ativo;
function concluir(s,pessoa,tarefa) {
  const o = dados(s);
  if (tarefa.acao === 'colherEstufa') {
    if (s.cicloEstufa?.id===tarefa.produto) colherEstufa(s);
  } else if (tarefa.acao==='prepararPavilhao' || tarefa.acao==='receberPavilhao') {
    const p=o.pavilhao??=( {preparoDia:0,recepcaoDia:0} );
    p[tarefa.acao==='prepararPavilhao'?'preparoDia':'recepcaoDia']=s.dia;
  } else if (tarefa.acao === 'prepararLote') {
    if (o.fila[pessoa.semente]===tarefa.produto) iniciarLoteFermentado(s,tarefa.produto);
  } else if (tarefa.acao === 'reporPraca') {
    const p = estadoPraca(s);
    const f = s.fermentados;
    const qtd = Math.max(0,Math.min(3+pessoa.treino,p.capacidade-p.ocupados,f.estoque[tarefa.produto]));
    if (qtd) reporPraca(s,tarefa.produto,qtd);
  } else if (tarefa.acao==='acompanharCaso'||tarefa.acao==='prepararConferencia') {
    const l=s.farmacia.lotes?.[tarefa.produto];
    if(l&&l===tarefa.referencia&&l.fase===tarefa.faseCaso)apoioFarmacia.set(l,l.fase);
    // Apenas prepara/acompanha; a resposta didática continua sendo do jogador.
  } else if (tarefa.acao === 'inventariarFarmacia') {
    o.farmacia.inventario = {tempo:s.tempo,suprimentos:{...s.farmacia.insumos}};
  } else if (tarefa.acao === 'organizarExposicao') {
    if (s.farmacia.casos[tarefa.produto] && !o.farmacia.exposicao.includes(tarefa.produto) && o.farmacia.exposicao.length<4)
      o.farmacia.exposicao.push(tarefa.produto);
  }
}

export function atualizarEquipeSetoresNovos(s,{salarios=SALARIOS,pracaLocal=false}={}) {
  const pessoal = SETORES_NOVOS.map(setor=>[setor,pessoas(s,setor)]);
  if (!pessoal.some(([,ps])=>ps.length)) return false;
  const op = agenda(s);
  const ativos = new Set(pessoal.flatMap(([setor,ps])=>ps.map(p=>etapa(setor,p))));
  let mudou = false;
  for (const chave of op.abertas.keys()) if (!ativos.has(chave)) op.abertas.delete(chave);
  const venda = ultimaVendaPraca(s);
  const vendaNova = !!venda && venda.id>op.ultimaVenda;
  if (vendaNova) op.ultimaVenda = venda.id;
  for (const [setor,ps] of pessoal) {
    for (const [i,pessoa] of ps.entries()) {
      const chave = etapa(setor,pessoa);
      const atender = setor==='praca' && i===0 && vendaNova && s.tempo-venda.tempo<=4;
      if (atender && op.abertas.get(chave)?.acao==='reporPraca') op.abertas.delete(chave);
      const tarefa = op.abertas.get(chave);
      if (tarefa) {
        if (s.tempo>=tarefa.fim && !tarefa.pronto) {
          concluir(s,pessoa,tarefa);
          op.encerradas.set(tarefa.acao,s.tempo);
          tarefa.pronto = true;
          mudou = true;
        }
        if (s.tempo < tarefa.volta) continue;
        op.abertas.delete(chave);
        mudou = true;
      }
      const proxima = atender ? {acao:'atenderPraca',produto:venda.produto,segundos:2.5} : proximasTarefas(s,setor,pessoa,op);
      if (!proxima || !garantirDiaria(s,setor,pessoa,salarios)) continue;
      const ritmo = (1+.25*(pessoa.treino ?? 0))*fatorOperacional(s,setor), inicio = s.tempo;
      const chegada = inicio+(atender && pracaLocal ? 1.25 : 3)/ritmo;
      const fim = chegada+proxima.segundos/ritmo;
      op.abertas.set(chave,{...proxima,inicio,chegada,fim,volta:fim+2.5/ritmo,pronto:false});
      mudou = true;
    }
  }
  return mudou;
}

export function atividadeFuncionarioNovo(s,setor,pessoa) {
  if (!SETORES_NOVOS.includes(setor)) return null;
  const tarefa = agenda(s).abertas.get(etapa(setor,pessoa));
  if (tarefa && s.tempo<tarefa.volta) {
    const {acao,produto,inicio,chegada,fim,volta} = tarefa, agora = s.tempo;
    const [local,acaoTexto] = acoes[acao];
    if (agora<chegada) return {fase:'ida',texto:'Indo para '+local,progresso:progresso(inicio,chegada,agora),acao,produto};
    if (agora<fim) return {fase:'trabalho',texto:acaoTexto,progresso:progresso(chegada,fim,agora),acao,produto};
    return {fase:'volta',texto:'Voltando ao posto',progresso:progresso(fim,volta,agora),acao,produto};
  }
  if (setor==='fabrica') {
    const produto = dados(s).fila[pessoa.semente];
    if (!produto) return status('Sem produto definido na equipe');
    const d = PRODUTOS_FERMENTADOS[produto];
    const f = s.fermentados;
    if (!f?.maquinas[d.maquina]) return status('Falta instalar a linha de produção',undefined,undefined,produto);
    const plano=planejamentoFermentados(s,produto);
    if(plano.fila.length)return status('Lote em espera nesta estação: '+d.nome,undefined,undefined,produto);
    if(plano.motivo==='insumos')return status('Faltam insumos: '+d.nome,undefined,undefined,produto);
    if(plano.motivo==='estoque')return status('Estoque cheio: '+d.nome,undefined,undefined,produto);
    if(plano.ativo)return status('Acompanhando a linha: '+PRODUTOS_FERMENTADOS[plano.ativo].nome,undefined,undefined,produto);
    return status('Aguardando nova preparação: '+d.nome,undefined,undefined,produto);
  }
  if (setor==='praca') return status('No balcão, aguardando clientes','posto','atenderPraca');
  if (setor==='estufa') return status('Acompanhando os canteiros da estufa','posto');
  if (setor==='pavilhao') return status('Aguardando no apoio do pavilhão','posto');
  if (setor==='salao') return status('Aguardando na recepção do salão','posto');
  return status('Acompanhando a exposição didática','posto');
}

