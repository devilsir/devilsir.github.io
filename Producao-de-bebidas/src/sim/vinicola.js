import { BARRIS_VINHO, FECHAMENTOS_VINHO, GARRAFAS_VINHO, perfilVinho } from './vinho_perfis.js';
import { AMPLIACOES_MERCADO, BEBIDAS, BEBIDAS_ATACADO, CAIXA_INICIAL, DECORACOES, efeitosDecoracao, EQUIPAMENTOS, ESTOQUE_INICIAL_VINHO, GARRAFAS_INICIAIS,
  SUPRIMENTOS, precoDecoracao, precoEquipamento } from './catalogo_jogo.js';
import { normalizarOrganizacao } from './organizacao_vinicola.js';
import { POSICOES_MERCADO, posicaoDisponivel, posicaoDecoracao,posicaoBalcao } from './layout_mercado.js';
import { SETORES_MAPA, TIPOS_CARGA, trajetoEntrega } from './mapa_vinicola.js';
import { GANHO_CULTURA, receitaJogo, RENDIMENTO_UVA, tituloReceita } from './receitas_jogo.js';
import { chaveGarrafas,MODULOS_ADEGA,ocupacaoAdega,POSICOES_ADEGA } from './adega.js';
import { fecharMovimentoDia,novoMovimentoDia,registrarDespesa,registrarProducao,validarMovimentoDia } from './relatorios_vinicola.js';

export const SETORES = {
  campo: { nome: 'Plantação', cargo: 'Produtor rural', entrada: 120, diaria: 36 },
  cantina: { nome: 'Cantina', cargo: 'Operador de máquinas', entrada: 160, diaria: 47 },
  lab: { nome: 'Laboratório', cargo: 'Analista', entrada: 180, diaria: 55 },
  adega: { nome: 'Adega', cargo: 'Adegueiro', entrada: 100, diaria: 30 },
  mercado: { nome: 'Mercado', cargo: 'Atendente', entrada: 125, diaria: 38 },
};

export const ESTILOS_VINICOLA = {
  tinto: { nome: 'Tinto', cor: 0x621b37 }, rose: { nome: 'Rosé', cor: 0xd86f81 }, branco: { nome: 'Branco', cor: 0xd7bf66 },
};
const CONTROLE = 'dtc.vinicola.v1';
export const MAX_PARTIDAS = 3;
const ESTADOS_TUTORIAL = ['ativo','ignorado','concluido'];
const MAX_PESSOAS = 4;
const dinheiro = n => Math.round(n * 100) / 100;
const inteiro = (n, max = 1e7) => Number.isFinite(n) ? Math.max(0, Math.min(max, Math.floor(n))) : 0;
const entre = (valor,min,max) => Math.max(min, Math.min(max,valor));
const zerar = tabela => Object.fromEntries(Object.keys(tabela).map(id => [id,0]));
const nomes = ['Dani', 'Ravi', 'Lia', 'Cris', 'Alex', 'Iara', 'Bia', 'Noa', 'Caio', 'Téo', 'Luz', 'Gui'];
const sobrenomes = ['Reis', 'Lima', 'Alves', 'Costa', 'Rocha', 'Moraes', 'Melo', 'Lopes'];

export const MAX_TREINAMENTO = 3;
export const SEGUNDOS_DIA = 300;
export const HORA_ABERTURA = 8;
export const HORA_FECHAMENTO = 20;
export function horaSolar(s,encerrado = false) {
  const parte = encerrado ? 1 : (s.tempo%SEGUNDOS_DIA)/SEGUNDOS_DIA;
  return HORA_ABERTURA+(HORA_FECHAMENTO-HORA_ABERTURA)*parte;
}
const disponivelNoTempo = (s,lote) => s.tempo >= (lote.disponivelEm ?? (lote.dia-1)*SEGUNDOS_DIA);
const fimDeEtapa = (s,dias) => {
  const disponivelEm = s.tempo+dias*SEGUNDOS_DIA;
  return {disponivelEm,dia:Math.floor(disponivelEm/SEGUNDOS_DIA)+1};
};
export const velocidadeFuncionario = ({ treino = 0 }) => 1+treino*.25;
export const precoTreinamento = (id,pessoa) => (SETORES[id].entrada+60)*(1+pessoa.treino);

function funcionario(semente, treino=0) {
  return { semente, treino, pago:0, feitos:{}, trabalho:null,
    nome:`${nomes[semente % nomes.length]} ${sobrenomes[Math.floor(semente / nomes.length) % sobrenomes.length]}` };
}

function recuperarFuncionario(dados,setor,dia,tempo,deslocamento) {
  const pessoa = funcionario(dados.semente,inteiro(dados.treino,MAX_TREINAMENTO));
  pessoa.pago = inteiro(dados.pago,dia);
  for (const id of TAREFAS[setor]) pessoa.feitos[id] = inteiro(dados.feitos?.[id],dia);
  const original = dados.trabalho;
  const t = original && { ...original,inicio:original.inicio+deslocamento,chegada:original.chegada+deslocamento,
    fim:original.fim+deslocamento,volta:original.volta+deslocamento };
  if (t && TAREFAS[setor].includes(t.id) && Object.hasOwn(BEBIDAS,t.bebida) &&
      [t.inicio,t.chegada,t.fim,t.volta,t.ritmo].every(Number.isFinite) &&
      t.inicio >= 0 && t.inicio <= tempo+1 && t.inicio < t.chegada && t.chegada < t.fim &&
      t.fim < t.volta && t.volta-t.inicio <= 180 && t.volta >= tempo) {
    pessoa.trabalho = { id:t.id,bebida:t.bebida,ritmo:entre(t.ritmo,1,1.75),inicio:t.inicio,chegada:t.chegada,
      fim:t.fim,volta:t.volta,pronto:!!t.pronto,receita:t.receita ? receitaJogo(t.bebida,t.receita) : undefined };
  }
  return pessoa;
}

export function novaVinicola(nome, tipo = 'tinto') {
  const materia = zerar(BEBIDAS);
  materia.vinho = 48;
  return {
    nome: nome.trim().slice(0, 48) || 'Minha vinícola', tipo: Object.hasOwn(ESTILOS_VINICOLA, tipo) ? tipo : 'tinto',
    versao:4, produto:'vinho', dia:1, tempo:0, caixa:CAIXA_INICIAL, receita:0, despesa:0, vendidas:0, reputacao:60, tutorial:'ativo', ampliacaoMercado:0,
    movimentoDia:novoMovimentoDia(CAIXA_INICIAL),relatorios:[],amostrasMesa:[],
    precos:Object.fromEntries(Object.entries(BEBIDAS).map(([id,d]) => [id,d.preco])), demanda:0, materia,
    plantio:zerar(BEBIDAS), suprimentos:zerar(SUPRIMENTOS), equipamentos:{...zerar(EQUIPAMENTOS),caixa:1},
    decoracoes:{ ...zerar(DECORACOES),plantas:1,tapete:1,quadros:1,degustacao:1 },
    posicoesDecoracao:zerar(POSICOES_MERCADO),organizacao:{},
    higiene:90, fiscal:{ proxima:5, infracoes:0, suspenso:false }, eventos:[], ultimaOpiniao:0,
    fermentando:[], paraAdega:[], liberando:[], pronto:[], entregas:[], proximaEntrega:1, receitas:{}, reservarBases:false,
    modulosAdega:{oeste:{tipo:'estante',estoque:[]}},
    garrafas:ESTOQUE_INICIAL_VINHO.map(({garrafa,rotulo,qtd}) =>
      ({...perfilVinho({garrafa,rotulo}),bebida:'vinho',qtd,qualidade:76,safra:1})),
    equipe: Object.fromEntries(Object.keys(SETORES).map(id => [id, 0])),
    funcionarios: Object.fromEntries(Object.keys(SETORES).map(id => [id, []])), turnos:{}, ultimoTurno:{}, limpezaTarefas:{}, perfil:perfilVinho(),
    diario:[`Você recebeu ${new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(CAIXA_INICIAL)}, 48 kg de uvas e ${GARRAFAS_INICIAIS} garrafas de vinho na loja, além do caixa básico já instalado.`],
  };
}

function anotar(s, mensagem) {
  s.diario.unshift(`Dia ${s.dia} · ${mensagem}`);
  s.diario.length = Math.min(s.diario.length, 24);
}

function pagar(s, valor, categoria, nome) {
  if (s.caixa < valor) return false;
  s.caixa = dinheiro(s.caixa - valor);
  s.despesa = dinheiro(s.despesa + valor);
  registrarDespesa(s,categoria,nome,valor);
  return true;
}

export function contratar(s, id) {
  const setor = SETORES[id];
  if (!setor || s.equipe[id] === MAX_PESSOAS || !pagar(s,setor.entrada,'Equipe',`Contratação · ${setor.nome}`)) return false;
  const pessoa = funcionario(Math.floor(Math.random() * 0x7fffffff));
  s.funcionarios[id].push(pessoa);
  s.equipe[id] += 1;
  anotar(s, `${pessoa.nome} entrou em ${setor.nome.toLowerCase()}.`);
  return true;
}

export function dispensar(s, id, indice = s.equipe[id] - 1) {
  if (!SETORES[id] || !s.funcionarios[id][indice]) return false;
  const [pessoa] = s.funcionarios[id].splice(indice, 1);
  s.equipe[id] -= 1;
  anotar(s, `${pessoa.nome} saiu da equipe de ${SETORES[id].nome.toLowerCase()}.`);
  return true;
}

export function treinar(s,id,indice) {
  const pessoa = s.funcionarios[id]?.[indice];
  if (!pessoa || pessoa.treino >= MAX_TREINAMENTO || !pagar(s,precoTreinamento(id,pessoa),'Equipe',`Treinamento · ${SETORES[id].nome}`)) return false;
  pessoa.treino++;
  anotar(s,`${pessoa.nome} concluiu o treinamento ${pessoa.treino}/${MAX_TREINAMENTO} em ${SETORES[id].nome.toLowerCase()}.`);
  return true;
}

export function ampliarMercado(s) {
  const proxima = AMPLIACOES_MERCADO[s.ampliacaoMercado+1];
  if (!proxima || !pagar(s,proxima.custo,'Compras',proxima.nome)) return false;
  s.ampliacaoMercado++;
  anotar(s,`${proxima.nome} inaugurado. O mercado agora tem ${proxima.area} m².`);
  return true;
}

export function condicoesAdega(s) {
  const { climatizador, circulador, higrometro } = s.equipamentos;
  return { temperatura:climatizador ? 14+Math.max(0,2-climatizador) : 17+s.dia%4,
    umidade:circulador ? 76-circulador*2 : 83+s.dia%4,
    bonus:climatizador+circulador+Number(!!higrometro) };
}

export function comprarEquipamento(s, id) {
  if (id === 'barris' && !s.equipamentos.barris) {
    const local = ['centro',...Object.keys(POSICOES_ADEGA)].find(l => !s.modulosAdega[l]);
    return instalarModuloAdega(s,local,'barris');
  }
  const def = EQUIPAMENTOS[id];
  if (!def || s.equipamentos[id] >= (def.max ?? 3) || !pagar(s,precoEquipamento(s,id),'Compras',def.nome)) return false;
  s.equipamentos[id]++;
  anotar(s, `${EQUIPAMENTOS[id].nome} instalado · nível ${s.equipamentos[id]}.`);
  return true;
}

export function instalarModuloAdega(s,local,tipo) {
  const def = Object.hasOwn(MODULOS_ADEGA,tipo) && MODULOS_ADEGA[tipo];
  if (!def || !Object.hasOwn(POSICOES_ADEGA,local) || s.modulosAdega[local] || !pagar(s,def.custo,'Compras',def.nome)) return false;
  s.modulosAdega[local] = {tipo,estoque:[]};
  if (tipo === 'barris') s.equipamentos.barris = Math.max(1,s.equipamentos.barris);
  anotar(s,`${def.nome} instalado na adega · ${POSICOES_ADEGA[local].nome}.`);
  return true;
}

export function moverModuloAdega(s,origem,destino) {
  if (!s.modulosAdega[origem] || !Object.hasOwn(POSICOES_ADEGA,destino) || s.modulosAdega[destino]) return false;
  s.modulosAdega[destino] = s.modulosAdega[origem];
  delete s.modulosAdega[origem];
  for (const lote of s.liberando) if (lote.modulo === origem) lote.modulo = destino;
  anotar(s,`Módulo da adega movido para ${POSICOES_ADEGA[destino].nome.toLowerCase()}.`);
  return true;
}

function somarGarrafas(lista,lote,qtd) {
  const chave = chaveGarrafas(lote);
  const anterior = lista.find(l => chaveGarrafas(l) === chave);
  if (anterior) anterior.qtd += qtd;
  else lista.push({...lote,qtd});
}

export function transferirSafra(s,local,chave,quantidade,guardar) {
  const modulo = s.modulosAdega[local];
  if (!modulo || modulo.tipo === 'barris' || !Number.isSafeInteger(quantidade) || quantidade < 1) return false;
  const origem = guardar ? s.garrafas : modulo.estoque, destino = guardar ? modulo.estoque : s.garrafas;
  const lote = origem.find(l => l.bebida === 'vinho' && chaveGarrafas(l) === chave);
  const espaco = MODULOS_ADEGA[modulo.tipo].capacidade-ocupacaoAdega(s,local);
  if (!lote || lote.qtd < quantidade || guardar && quantidade > espaco) return false;
  somarGarrafas(destino,lote,quantidade);
  lote.qtd -= quantidade;
  if (!lote.qtd) origem.splice(origem.indexOf(lote),1);
  anotar(s,`${quantidade} garrafas ${guardar ? 'guardadas na adega' : 'repostas na loja'}.`);
  return true;
}

export function prepararAmostrasMesa(s,chave) {
  if (!s.decoracoes.degustacao || posicaoDecoracao(s,'degustacao').guardado) return false;
  const indice = s.garrafas.findIndex(l => l.bebida === 'vinho' && chaveGarrafas(l) === chave);
  const emUso = s.amostrasMesa.find(a => chaveGarrafas(a.lote) === chave);
  if (indice < 0 || (!emUso && s.amostrasMesa.length >= 3) || emUso?.porcoes > 16) return false;
  const lote = s.garrafas[indice];
  if (emUso) emUso.porcoes += 8;
  else s.amostrasMesa.push({lote:{...lote,qtd:1},porcoes:8});
  lote.qtd--;
  if (!lote.qtd) s.garrafas.splice(indice,1);
  anotar(s,'Uma garrafa de vinho foi separada para oito amostras de degustação.');
  return true;
}

export function servirAmostraMesa(s,chave) {
  const indice = s.amostrasMesa.findIndex(a => chaveGarrafas(a.lote) === chave);
  if (indice < 0) return null;
  const amostra = s.amostrasMesa[indice];
  if (--amostra.porcoes === 0) s.amostrasMesa.splice(indice,1);
  s.movimentoDia.degustadas++;
  return amostra.lote;
}

export function retirarAmostrasMesa(s,chave) {
  const indice = s.amostrasMesa.findIndex(a => chaveGarrafas(a.lote) === chave);
  if (indice < 0) return false;
  s.amostrasMesa.splice(indice,1);
  return true;
}

function espacosBarris(s) {
  return Object.keys(s.modulosAdega).filter(local => s.modulosAdega[local].tipo === 'barris').map(local =>
    ({local,livre:Math.max(0,MODULOS_ADEGA.barris.capacidade-ocupacaoAdega(s,local))}));
}

export function comprarMaterial(s,id) {
  const p = SUPRIMENTOS[id];
  if (!p || !pagar(s,p.custo,'Compras',p.nome)) return false;
  s.suprimentos[id] += p.qtd;
  anotar(s,`Comprado: ${p.nome} (+${p.qtd}).`);
  return true;
}

export function comprarInsumo(s,id) {
  const p = BEBIDAS[id];
  if (!p?.pacote || !pagar(s,p.custo,'Compras',p.pacote)) return false;
  if (p.cultivo) s.plantio[id] += 2;
  else s.materia[id] += 52;
  anotar(s,`Comprado: ${p.pacote}.`);
  return true;
}

export function comprarBebidaAtacado(s,id) {
  if (!Object.hasOwn(BEBIDAS_ATACADO,id)) return false;
  const oferta = BEBIDAS_ATACADO[id], nome = BEBIDAS[id].nome;
  if (!pagar(s,oferta.custo,'Compras',`Atacado · ${nome}`)) return false;
  somarGarrafas(s.garrafas,{
    ...perfilVinho({rotulo:'moderno',fecho:'rosca'}),
    bebida:id,qualidade:oferta.qualidade,safra:0,origem:'atacado',variante:'Linha de atacado',
  },oferta.qtd);
  anotar(s,`Atacado: ${oferta.qtd} garrafas de ${nome.toLowerCase()} adicionadas à loja.`);
  return true;
}

export function comprarDecoracao(s,id) {
  const p = DECORACOES[id];
  if (!p || s.decoracoes[id] >= 3) return false;
  const atual = s.posicoesDecoracao[id];
  const destino = posicaoDisponivel(s,id,atual) ? atual : POSICOES_MERCADO[id].findIndex((_,i) => posicaoDisponivel(s,id,i));
  if (destino < 0 || !pagar(s,precoDecoracao(s,id),'Compras',p.nome)) return false;
  s.posicoesDecoracao[id] = destino;
  s.decoracoes[id]++;
  anotar(s,`${p.nome} · nível ${s.decoracoes[id]}.`);
  return true;
}

export function moverDecoracao(s,id,indice) {
  if (!s.decoracoes[id] || !Number.isInteger(indice) || !posicaoDisponivel(s,id,indice)) return false;
  s.posicoesDecoracao[id] = indice;
  delete s.organizacao?.[`mercado:decoracao-${id}`];
  anotar(s,`${DECORACOES[id].nome} · ${posicaoDecoracao(s,id).nome}.`);
  return true;
}

function evento(s,tipo,titulo,nota,variacao = 0) {
  s.reputacao = entre(dinheiro(s.reputacao + variacao),0,100);
  s.eventos.unshift({ dia:s.dia, tipo, titulo, nota, variacao });
  s.eventos.length = Math.min(s.eventos.length,24);
  anotar(s,`${titulo}. ${nota}`);
}

export function higienizar(s) {
  if (s.higiene >= 100 || (!s.suprimentos.limpeza && s.higiene >= 78)) return false;
  if (s.suprimentos.limpeza) {
    s.suprimentos.limpeza--;
    s.higiene = Math.min(100,s.higiene+48);
  } else s.higiene = Math.min(78,s.higiene+24);
  anotar(s,`Higienização concluída · limpeza em ${s.higiene}%.`);
  return true;
}

export function fiscalizar(s) {
  const f = s.fiscal;
  f.proxima = s.dia+4;
  if (s.higiene >= 72) {
    const retomou = f.suspenso;
    f.suspenso = false;
    f.infracoes = 0;
    evento(s,'fiscal',retomou ? 'Mercado reaberto' : 'Inspeção aprovada','Higiene e organização aprovadas na simulação.',3);
  } else {
    f.infracoes++;
    const grave = s.higiene < 35 || f.infracoes >= 2;
    if (!grave) evento(s,'fiscal','Advertência sanitária','Higienize o estabelecimento antes da próxima inspeção.',-5);
    else {
      const multa = Math.min(s.caixa,s.higiene < 35 ? 240 : 160);
      pagar(s,multa,'Multas','Vigilância sanitária');
      f.suspenso = true;
      evento(s,'sancao','Interdição temporária',`Multa de R$ ${dinheiro(multa).toFixed(2).replace('.',',')}. Higienize e solicite a reinspeção para retomar as vendas.`,-12);
    }
  }
  return true;
}

export function pedirReinspecao(s) {
  return s.fiscal.suspenso && s.higiene >= 72 && fiscalizar(s);
}

export function trabalhar(s, setor) {
  if (!SETORES[setor] || Object.values(s.turnos).filter(Boolean).length >= 2 || s.turnos[setor]) return false;
  s.turnos[setor] = true;
  anotar(s, `Seu turno em ${SETORES[setor].nome.toLowerCase()} está reservado para o próximo dia.`);
  return true;
}

function retirar(lista, limite, operar) {
  for (const lote of lista) {
    if (limite < 1e-4) break;
    const quantidade = Math.min(lote.litros, limite);
    const consumido = operar(lote, quantidade);
    lote.litros = dinheiro(lote.litros - consumido);
    limite -= consumido;
  }
  return lista.filter(lote => lote.litros >= .01);
}

const TAREFAS = {
  campo:['cultivar'], cantina:['preparar','envasar'], lab:['analisar'], adega:['guardar','lavar'], mercado:['atender'],
};
const ATIVIDADES = {
  cultivar:{ local:'a plantação', nome:'Plantando', acao:'plantar', segundos:9 },
  preparar:{ local:'as máquinas', nome:'Preparando a bebida', acao:'operar', segundos:8 },
  envasar:{ local:'a envasadora', nome:'Engarrafando', acao:'envasar', segundos:8 },
  analisar:{ local:'o laboratório', nome:'Analisando o lote', acao:'analisar', segundos:7 },
  guardar:{ local:'os barris', nome:'Transferindo o lote para os barris', acao:'adega', segundos:7 },
  lavar:{ local:'a estação de lavagem', nome:'Lavando a adega', acao:'lavar', segundos:5 },
  atender:{ local:'o caixa', nome:'Atendendo clientes', acao:'atender', segundos:6 },
};
const CUSTO_HIGIENE = { preparar:6, analisar:3, envasar:5 };

export function receitaAtiva(s,id=s.produto) {
  return receitaJogo(id,s.receitas[id],id === 'vinho' ? s.perfil.barril : 'inox');
}

export function configurarReceita(s,id,novo) {
  if (!BEBIDAS[id]) return false;
  s.receitas[id] = receitaJogo(id,novo,id === 'vinho' ? s.perfil.barril : 'inox');
  if (id === 'vinho') s.perfil.barril = s.receitas[id].barril;
  return true;
}

function enviarCarga(s,origem,destino,tipo,itens,pessoa=null) {
  if (!itens.length) return;
  // Um funcionário leva uma carga por vez. Se o laboratório separar destinos, a segunda sai com apoio.
  const responsavel = pessoa && !s.entregas.some(e => e.origem === origem && e.semente === pessoa.semente) ? pessoa : null;
  const duracao = trajetoEntrega(origem,destino).total/(3.05*velocidadeFuncionario(responsavel ?? {}));
  const entrega = {id:s.proximaEntrega++,origem,destino,tipo,itens,inicio:s.tempo,fim:s.tempo+duracao,
    retorno:s.tempo+duracao*2,semente:responsavel?.semente ?? null,nome:responsavel?.nome ?? 'Entregador',entregue:false};
  s.entregas.push(entrega);
  if (responsavel?.trabalho) responsavel.trabalho.volta = entrega.retorno;
}

function entregarCargas(s) {
  let mudou = false;
  for (const entrega of s.entregas) {
    if (entrega.entregue || s.tempo < entrega.fim) continue;
    const {tipo,itens} = entrega;
    if (tipo === 'insumo') for (const item of itens) s.materia[item.bebida] += item.qtd;
    else if (tipo === 'garrafas') {
      for (const lote of itens) somarGarrafas(s.garrafas,lote,lote.qtd);
    } else s[tipo].push(...itens);
    entrega.entregue = true;
    anotar(s,`Chegada de ${TIPOS_CARGA[tipo]} em ${SETORES_MAPA[entrega.destino].nome}.`);
    mudou = true;
  }
  if (s.entregas.some(e => s.tempo >= e.retorno)) {
    s.entregas = s.entregas.filter(e => s.tempo < e.retorno);
    mudou = true;
  }
  return mudou;
}

export function capacidadeMistura(s,r=receitaAtiva(s,'mista')) {
  const volume = id => s.pronto.reduce((n,l) => n+(l.bebida === id ? l.litros : 0),0);
  return Math.floor(Math.min(volume(r.baseA)*100/r.proporcao,volume(r.baseB)*100/(100-r.proporcao))+.00001);
}

function reservadaParaMistura(s,bebida) {
  if (!s.reservarBases && s.produto !== 'mista') return false;
  const {baseA,baseB} = receitaAtiva(s,'mista');
  return bebida === baseA || bebida === baseB;
}

function misturar(s,r,limite) {
  const litros = Math.min(limite,capacidadeMistura(s,r));
  if (!litros) return null;
  let pontos = 0;
  for (const [id,parte] of [[r.baseA,r.proporcao],[r.baseB,100-r.proporcao]]) {
    let restante = dinheiro(litros*parte/100);
    for (const lote of s.pronto) {
      if (lote.bebida !== id || !restante) continue;
      const usados = Math.min(restante,lote.litros);
      lote.litros = dinheiro(lote.litros-usados);
      restante = dinheiro(restante-usados);
      pontos += usados*lote.qualidade;
    }
  }
  s.pronto = s.pronto.filter(l => l.litros > 0);
  return {litros,qualidade:Math.round(pontos/litros)};
}

function cabeGarrafa(s) {
  const volumes = new Map();
  for (const lote of s.pronto) {
    if (reservadaParaMistura(s,lote.bebida)) continue;
    const chave = `${lote.bebida}:${lote.barril}:${lote.safra ?? 0}:${lote.variante ?? ''}`;
    const litros = (volumes.get(chave) ?? 0)+lote.litros;
    if (litros+.0001 >= BEBIDAS[lote.bebida].unidade) return true;
    volumes.set(chave,litros);
  }
  return false;
}

function impedimento(s,id,bebida,local,r) {
  const eq = s.equipamentos, receita = BEBIDAS[bebida];
  switch (id) {
    case 'cultivar': return !receita.cultivo ? 'A bebida atual não usa plantação'
      : !eq.cultivo ? 'Falta o kit de plantio' : !s.plantio[bebida] ? 'Aguardando mudas ou sementes' : '';
    case 'preparar': return !eq[receita.equipamento] ? 'Falta o equipamento de preparo' : bebida === 'mista'
      ? capacidadeMistura(s,r) < 1 ? 'Aguardando as duas bases liberadas' : '' : !s.materia[bebida] ? 'Aguardando matéria-prima' : '';
    case 'analisar': return !eq.vidraria ? 'Falta a vidraria' : !s.suprimentos.analises ? 'Aguardando reagentes'
      : !s.fermentando.some(l => disponivelNoTempo(s,l)) ? 'Aguardando lote pronto para análise' : '';
    case 'guardar': return !eq.barris ? 'Faltam barris' : !s.paraAdega.length ? 'Aguardando lote para maturação'
      : espacosBarris(s).some(({livre}) => livre >= .01) ? '' : 'Barris ocupados';
    case 'lavar': return !eq.lavagem ? 'Falta a estação de lavagem' : s.higiene >= 100 ? 'A adega está limpa' : '';
    case 'envasar': return !eq.envase ? 'Falta a envasadora' : !s.suprimentos.embalagens ? 'Aguardando embalagens'
      : !cabeGarrafa(s) ? 'Aguardando bebida liberada' : '';
    case 'atender': return s.fiscal.suspenso ? 'Mercado interditado' : !eq.caixa ? 'Falta o caixa'
      : !s.garrafas.length ? 'Aguardando estoque' : local ? 'No caixa, aguardando clientes' : '';
  }
}

function guardarResultado(s,setor,mensagem) {
  s.ultimoTurno[setor] = [s.ultimoTurno[setor],mensagem].filter(Boolean).join(' · ').slice(0,160);
  anotar(s,mensagem);
}

function executarTarefa(s,setor,id,bebida,ritmo,local,pessoa=null) {
  const r = pessoa?.trabalho?.receita ?? receitaAtiva(s,bebida);
  if (impedimento(s,id,bebida,local,r)) return false;
  const eq = s.equipamentos;
  const receita = BEBIDAS[bebida];
  let resultado;
  switch (id) {
    case 'cultivar': {
      const colhidos = Math.floor(ritmo*(22+eq.cultivo*14));
      s.plantio[bebida]--;
      enviarCarga(s,'campo','cantina','insumo',[{bebida,qtd:colhidos}],pessoa);
      registrarProducao(s,'un.',`Colheita · ${receita.insumo}`,colhidos);
      resultado = `1 plantio · ${colhidos} unidades colhidas para entrega`;
      break;
    }
    case 'preparar': {
      const nivel = eq[receita.equipamento];
      const limite = Math.floor(ritmo*(35+nivel*17));
      let lote;
      if (bebida === 'mista') {
        lote = misturar(s,r,limite);
        if (!lote) return false;
      } else {
        const usados = Math.min(s.materia[bebida],limite);
        const rendimento = receita.rendimento*(bebida === 'vinho' ? RENDIMENTO_UVA[r.uva] : bebida === 'cafe' && r.metodo === 'expresso' ? .8 : 1);
        lote = {litros:dinheiro(usados*rendimento),qualidade:66+nivel*4+Math.floor(s.higiene/14)+GANHO_CULTURA[r.levedura]};
        s.materia[bebida] -= usados;
      }
      const dias = ['cafe','refrigerante'].includes(bebida) ? 0 : r.dias;
      const prazo = fimDeEtapa(s,dias);
      enviarCarga(s,'cantina','lab','fermentando',[{ ...lote,...prazo,bebida,safra:s.dia,barril:r.barril,idade:r.idade,variante:tituloReceita(bebida,r) }],pessoa);
      registrarProducao(s,'L',`Preparo · ${receita.nome}`,lote.litros);
      resultado = `${lote.litros} L preparados · análise a partir do dia ${prazo.dia}`;
      break;
    }
    case 'analisar': {
      let revisados = 0;
      const aguardando = s.fermentando.filter(lote => !disponivelNoTempo(s,lote));
      const analisar = s.fermentando.filter(lote => disponivelNoTempo(s,lote));
      const liberar = [], amadurecer = [];
      s.fermentando = aguardando.concat(retirar(analisar,ritmo*(23+eq.vidraria*13),(lote,litros) => {
        revisados += litros;
        const barril = lote.barril ?? (lote.bebida === 'vinho' ? s.perfil.barril : 'inox');
        const liberado = { ...lote,litros:dinheiro(litros*.99),dia:s.dia,barril,
          qualidade:Math.min(100,lote.qualidade+BARRIS_VINHO[barril].ganho+eq.vidraria*3) };
        (barril === 'inox' ? liberar : amadurecer).push(liberado);
        return litros;
      }));
      enviarCarga(s,'lab','cantina','pronto',liberar,pessoa);
      enviarCarga(s,'lab','adega','paraAdega',amadurecer,pessoa);
      s.suprimentos.analises--;
      registrarProducao(s,'L','Análise de lotes',revisados);
      resultado = `${dinheiro(revisados)} L analisados`;
      break;
    }
    case 'guardar': {
      let guardados = 0;
      const limite = ritmo*eq.barris*45;
      for (const {local,livre} of espacosBarris(s)) {
        if (guardados >= limite) break;
        s.paraAdega = retirar(s.paraAdega,Math.min(limite-guardados,livre),(lote,litros) => {
          guardados = dinheiro(guardados+litros);
          const prazo = fimDeEtapa(s,lote.idade ?? BARRIS_VINHO[lote.barril].dias ?? 2);
          s.liberando.push({ ...lote,...prazo,litros,modulo:local });
          return litros;
        });
      }
      resultado = `${dinheiro(guardados)} L colocados nos barris`;
      registrarProducao(s,'L','Transferência para maturação',guardados);
      break;
    }
    case 'lavar': {
      const limpeza = Math.min(12,100-s.higiene,Math.floor(ritmo*eq.lavagem*4));
      s.higiene += limpeza;
      resultado = `Lavagem · +${limpeza}% de limpeza`;
      break;
    }
    case 'envasar': {
      const envasadas = envasarTurno(s,Math.floor(ritmo*(23+eq.envase*11)),pessoa);
      if (!envasadas) return false;
      resultado = `${envasadas} garrafas envasadas`;
      break;
    }
    case 'atender': {
      const limite = Math.floor(ritmo*(8+eq.caixa*5))+Math.floor(efeitosDecoracao(s).conforto/3);
      let vendidas = 0;
      for (const bebida of Object.keys(BEBIDAS)) {
        if (vendidas >= limite) break;
        vendidas += vender(s,limite-vendidas,null,bebida) || 0;
      }
      if (!vendidas) return false;
      resultado = `${vendidas} garrafas vendidas`;
      break;
    }
  }
  if (CUSTO_HIGIENE[id] && s.limpezaTarefas[id] !== s.dia) {
    s.higiene = Math.max(0,s.higiene-CUSTO_HIGIENE[id]);
    s.limpezaTarefas[id] = s.dia;
  }
  guardarResultado(s,setor,resultado);
  return true;
}

function envasarTurno(s,capacidade,pessoa) {
  const vasilhas = new Map();
  for (const lote of s.pronto) {
    const chave = `${lote.bebida}:${lote.barril}:${lote.safra ?? 0}:${lote.variante ?? ''}`;
    const anterior = vasilhas.get(chave);
    if (!anterior) { vasilhas.set(chave,lote); continue; }
    anterior.qualidade = Math.round((anterior.qualidade*anterior.litros+lote.qualidade*lote.litros)/(anterior.litros+lote.litros));
    anterior.litros = dinheiro(anterior.litros+lote.litros);
  }
  let envasadas = 0;
  const caixas = [];
  for (const lote of vasilhas.values()) {
    if (reservadaParaMistura(s,lote.bebida)) continue;
    const { unidade } = BEBIDAS[lote.bebida];
    const modelo = lote.bebida === 'vinho' ? s.perfil : perfilVinho();
    const adicional = lote.bebida === 'vinho' ? Math.max(0,GARRAFAS_VINHO[modelo.garrafa].custo+FECHAMENTOS_VINHO[modelo.fecho].custo-5) : 0;
    const qtd = Math.min(s.suprimentos.embalagens,capacidade-envasadas,Math.floor((lote.litros+.0001)/unidade),
      adicional ? Math.floor(s.caixa/adicional) : Infinity);
    if (!qtd) continue;
    pagar(s,qtd*adicional,'Operação','Acabamento de garrafas');
    s.suprimentos.embalagens -= qtd;
    lote.litros = dinheiro(lote.litros-qtd*unidade);
    caixas.push({ ...modelo,bebida:lote.bebida,barril:lote.barril,qualidade:lote.qualidade,variante:lote.variante ?? '',safra:lote.safra ?? 0,qtd });
    registrarProducao(s,'garrafas',`Envase · ${BEBIDAS[lote.bebida].nome}`,qtd);
    envasadas += qtd;
  }
  s.pronto = [...vasilhas.values()].filter(lote => lote.litros >= .01);
  enviarCarga(s,'cantina','mercado','garrafas',caixas,pessoa);
  return envasadas;
}

function recolherMaturados(s) {
  const finalizados = s.liberando.filter(l => disponivelNoTempo(s,l));
  if (!finalizados.length) return false;
  const { bonus } = condicoesAdega(s);
  const disponiveis = finalizados.map(l => ({ ...l,qualidade:Math.min(100,l.qualidade+bonus) }));
  enviarCarga(s,'adega','cantina','pronto',disponiveis,s.funcionarios.adega.find(p => !p.trabalho));
  s.liberando = s.liberando.filter(l => !disponivelNoTempo(s,l));
  return true;
}

function abrirDia(s,local) {
  s.ultimoTurno = {};
  for (const [setor,tarefas] of Object.entries(TAREFAS)) {
    if (!s.turnos[setor]) continue;
    for (const id of tarefas) executarTarefa(s,setor,id,s.produto,1,local);
  }
  fecharMovimentoDia(s);
  s.dia++;
  s.demanda = 0;
  s.higiene = Math.max(0,s.higiene-3);
  s.turnos = {};
  if (s.dia >= s.fiscal.proxima) fiscalizar(s);
}

function atualizarEquipe(s,local) {
  let mudou = false;
  for (const [setor,tarefas] of Object.entries(TAREFAS)) {
    for (const [i,pessoa] of s.funcionarios[setor].entries()) {
      const trabalho = pessoa.trabalho;
      if (trabalho) {
        if (trabalho.id === 'atender' && local && !trabalho.pronto) {
          pessoa.trabalho = null;
          mudou = true;
          continue;
        }
        if (!trabalho.pronto && s.tempo >= trabalho.fim) {
          const completou = executarTarefa(s,setor,trabalho.id,trabalho.bebida,trabalho.ritmo,local,pessoa);
          if (completou) pessoa.feitos[trabalho.id] = s.dia;
          if (!completou && trabalho.id === 'atender') pessoa.feitos[trabalho.id] = s.dia;
          trabalho.pronto = true;
          mudou = true;
        }
        if (s.tempo < trabalho.volta) continue;
        pessoa.trabalho = null;
        mudou = true;
      }
      if (s.entregas.some(e => e.origem === setor && e.semente === pessoa.semente)) continue;
      if (setor === 'mercado' && local && mercadoAberto(s) && s.garrafas.length && pessoa.pago !== s.dia &&
          pagar(s,SETORES[setor].diaria,'Equipe',`Diária · ${SETORES[setor].nome}`)) {
        pessoa.pago = s.dia;
        mudou = true;
      }
      const id = tarefas.find(tarefa => pessoa.feitos[tarefa] !== s.dia && !impedimento(s,tarefa,s.produto,local));
      if (!id) continue;
      if (pessoa.pago !== s.dia) {
        if (!pagar(s,SETORES[setor].diaria,'Equipe',`Diária · ${SETORES[setor].nome}`)) continue;
        pessoa.pago = s.dia;
      }
      const ritmo = velocidadeFuncionario(pessoa);
      const inicio = s.tempo+.18*i, chegada = inicio+3.4/ritmo;
      const fim = chegada+ATIVIDADES[id].segundos/ritmo;
      pessoa.trabalho = { id,bebida:s.produto,ritmo,inicio,chegada,fim,volta:fim+2.8/ritmo,pronto:false,receita:receitaAtiva(s) };
      mudou = true;
    }
  }
  return mudou;
}

export function avancarVinicola(s,segundos,{ vendasNoLocal=false,pararNoFechamento=false }={}) {
  if (!Number.isFinite(segundos) || segundos <= 0) return false;
  const fim = s.dia*SEGUNDOS_DIA;
  const destino = Math.min(pararNoFechamento ? fim : Infinity,s.tempo+Math.min(segundos,SEGUNDOS_DIA));
  let mudou = false;
  do {
    s.tempo = Math.min(destino,s.dia*SEGUNDOS_DIA,s.tempo+1);
    if (entregarCargas(s)) mudou = true;
    if (recolherMaturados(s)) mudou = true;
    if (s.tempo >= s.dia*SEGUNDOS_DIA) {
      abrirDia(s,vendasNoLocal);
      mudou = true;
      if (pararNoFechamento) { s.fechamentoPendente = s.dia-1; break; }
    }
    if (atualizarEquipe(s,vendasNoLocal)) mudou = true;
  } while (s.tempo < destino);
  return mudou;
}

export function passarDia(s,opcoes) {
  return avancarVinicola(s,s.dia*SEGUNDOS_DIA-s.tempo,opcoes);
}

export function atividadeFuncionario(s,setor,pessoa,{ vendasNoLocal=false, atendendo=false }={}) {
  const entrega = s.entregas.find(e => e.origem === setor && e.semente === pessoa.semente);
  if (entrega) return { fase:'entrega',texto:entrega.entregue ? `Voltando de ${SETORES_MAPA[entrega.destino].nome}`
    : `Levando ${TIPOS_CARGA[entrega.tipo]} → ${SETORES_MAPA[entrega.destino].nome}`,progresso:0 };
  const tarefa = pessoa.trabalho;
  if (tarefa) {
    const { inicio,chegada,fim,volta,id,bebida } = tarefa;
    const atividade = ATIVIDADES[id];
    if (s.tempo < chegada) return { fase:'ida',texto:`Indo para ${atividade.local}`,progresso:entre((s.tempo-inicio)/(chegada-inicio),0,1),acao:atividade.acao,bebida };
    if (s.tempo < fim) {
      const progresso = entre((s.tempo-chegada)/(fim-chegada),0,1);
      const colhendo = id === 'cultivar' && progresso >= .55;
      return { fase:'trabalho',texto:colhendo ? 'Colhendo' : atividade.nome,progresso,acao:colhendo ? 'colher' : atividade.acao,bebida };
    }
    return { fase:'volta',texto:'Voltando ao corredor',progresso:entre((s.tempo-fim)/(volta-fim),0,1),acao:atividade.acao,bebida };
  }
  if (setor === 'mercado' && vendasNoLocal && mercadoAberto(s)) {
    if (pessoa.pago !== s.dia && s.garrafas.length && s.caixa < SETORES[setor].diaria) return { fase:'espera',texto:'Aguardando saldo para a diária',progresso:0 };
    const indice = s.funcionarios.mercado.indexOf(pessoa);
    if (indice > 0) {
      const repondo = s.garrafas.length && Math.floor((s.tempo+indice*2.15)/6)%2;
      return repondo ? {fase:'trabalho',texto:'Organizando as prateleiras',progresso:0,acao:'pegar'}
        : {fase:'espera',texto:'Circulando pela loja',progresso:0};
    }
    return { fase:atendendo ? 'trabalho' : 'posto',texto:atendendo ? 'Atendendo no balcão' : 'No caixa, aguardando clientes',progresso:0,acao:'atender' };
  }
  const pendentes = TAREFAS[setor].filter(id => pessoa.feitos[id] !== s.dia);
  const motivos = pendentes.map(id => impedimento(s,id,s.produto,vendasNoLocal));
  const texto = !pendentes.length ? 'Tarefas do dia concluídas'
    : motivos.includes('') ? pessoa.pago !== s.dia && s.caixa < SETORES[setor].diaria ? 'Aguardando saldo para a diária' : 'Organizando o próximo trabalho'
      : motivos[0];
  return { fase:'espera',texto,progresso:0 };
}

export function mercadoAberto(s) {
  return !!s.equipamentos.caixa && !s.fiscal.suspenso && !posicaoBalcao(s).guardado;
}

export function cotarMercado(s,bebida=null,envelhecido=null) {
  const grupos = s.garrafas.filter(g => (!bebida || g.bebida === bebida) && (envelhecido == null || (g.barril !== 'inox') === envelhecido));
  const estoque = grupos.reduce((n,g) => n+g.qtd,0);
  const base = BEBIDAS[bebida ?? s.produto].preco;
  const media = estoque ? grupos.reduce((n,g) => n+g.qtd*g.qualidade,0)/estoque : 74;
  const estoqueAtacado = grupos.reduce((n,g) => n+(g.origem === 'atacado' ? g.qtd : 0),0);
  const proporcaoAtacado = estoque ? estoqueAtacado/estoque : 0;
  const precoReferencia = Math.round(base * (.85 + media / 500 + (envelhecido ? .12 : 0)) * (1-.10*proporcaoAtacado));
  const reputacao = Math.round(18+(s.reputacao-50)*.4);
  const { atracao } = efeitosDecoracao(s);
  const vitrine = s.organizacao?.['mercado:vitrine']?.guardado ? 0 : s.equipamentos.vitrine;
  const movimento = 20 + s.dia%4*3 + reputacao + atracao + vitrine*5 + s.equipamentos.caixa*3 + s.ampliacaoMercado*5;
  const caro = bebida ? Math.max(0,s.precos[bebida]/precoReferencia-1.04) : 0;
  const procura = Math.floor(movimento*(1-.30*proporcaoAtacado));
  const disponivel = mercadoAberto(s) ? Math.max(0,procura-Math.ceil(caro*40)-s.demanda) : 0;
  return { estoque,estoqueAtacado,precoReferencia,disponivel,qtd:Math.min(estoque,disponivel) };
}

export function opinarEstoque(s,bebida) {
  if (!mercadoAberto(s) || s.ultimaOpiniao === s.dia) return false;
  const cotacao = cotarMercado(s,bebida);
  if (cotacao.estoque ? s.precos[bebida] <= cotacao.precoReferencia*1.32 : s.dia < 3) return false;
  const razao = cotacao.estoque ? 'O preço afastou um cliente.' : `Um cliente procurou ${BEBIDAS[bebida].nome.toLowerCase()} e encontrou a prateleira vazia.`;
  s.ultimaOpiniao = s.dia;
  evento(s,'reclamacao','Reclamação de cliente',razao,-3);
  return true;
}

export function opinarDemora(s) {
  if (!mercadoAberto(s) || s.ultimaOpiniao === s.dia) return false;
  s.ultimaOpiniao = s.dia;
  evento(s,'reclamacao','Reclamação de cliente','Um cliente deixou o balcão por causa da demora.',-3);
  return true;
}

export function vender(s,limite=Infinity,envelhecido=null,bebida=s.produto,atendido=false,degustou=false) {
  if (!BEBIDAS[bebida] || !mercadoAberto(s) || limite <= 0) return false;
  const { qtd:disponivel,precoReferencia } = cotarMercado(s,bebida,envelhecido);
  const qtd = Math.min(limite,disponivel);
  if (!qtd) return false;
  let restante = qtd, pontos = 0, unidadesAtacado = 0;
  // Dê preferência aos lotes da casa; a revenda serve para completar o estoque.
  const ordem = [...s.garrafas].sort((a,b) => Number(a.origem === 'atacado')-Number(b.origem === 'atacado'));
  for (const grupo of ordem) {
    if (grupo.bebida !== bebida || envelhecido != null && (grupo.barril !== 'inox') !== envelhecido) continue;
    const venda = Math.min(grupo.qtd,restante);
    grupo.qtd -= venda;
    restante -= venda;
    pontos += venda*grupo.qualidade;
    if (grupo.origem === 'atacado') unidadesAtacado += venda;
    if (!restante) break;
  }
  s.garrafas = s.garrafas.filter(g => g.qtd > 0);
  const preco = s.precos[bebida];
  const total = dinheiro(qtd*preco);
  const opinar = s.vendidas === 0 || Math.floor(s.vendidas/4) < Math.floor((s.vendidas+qtd)/4);
  s.caixa = dinheiro(s.caixa+total);
  s.receita = dinheiro(s.receita+total);
  s.movimentoDia.entradas = dinheiro(s.movimentoDia.entradas+total);
  s.movimentoDia.vendidas += qtd;
  s.vendidas += qtd;
  s.demanda += qtd;
  anotar(s,`${qtd} · ${BEBIDAS[bebida].nome} vendidos por R$ ${preco} cada.`);
  if (opinar) {
    const qualidade = pontos/qtd;
    const caro = preco > precoReferencia*1.27;
    const { elogios } = efeitosDecoracao(s);
    if (caro || s.higiene < 58) {
      evento(s,'reclamacao','Reclamação de cliente',caro ? 'O preço ficou acima do valor percebido.' : 'O cliente reclamou da organização e limpeza da loja.',-4);
    } else if (unidadesAtacado*2 >= qtd) {
      evento(s,'reclamacao','Avaliação da linha comum','O cliente achou a bebida de atacado comum e disse preferir as bebidas da casa.',-1);
    } else if (qualidade+(degustou ? 3 : 0) >= 75-Math.min(elogios,8) || atendido) {
      const destaque = atendido ? 'O cliente elogiou o atendimento no balcão.'
        : degustou ? `O cliente gostou de provar ${BEBIDAS[bebida].nome.toLowerCase()} antes da compra.`
          : elogios > 0 ? 'O cliente elogiou a apresentação da loja.' : `O cliente elogiou a qualidade de ${BEBIDAS[bebida].nome.toLowerCase()}.`;
      evento(s,'elogio','Elogio de cliente',destaque,2+Math.min(3,Math.floor(elogios/3)));
    }
  }
  return qtd;
}

export function progressoValido(valor) {
  if (!valor || typeof valor.nome !== 'string' || !Number.isFinite(valor.caixa) || !Number.isInteger(valor.dia)) return null;
  const s = novaVinicola(valor.nome, valor.tipo);
  s.tutorial = ESTADOS_TUTORIAL.includes(valor.tutorial) ? valor.tutorial : 'ignorado';
  s.ampliacaoMercado = inteiro(valor.ampliacaoMercado,AMPLIACOES_MERCADO.length-1);
  s.reservarBases = !!valor.reservarBases;
  s.organizacao = normalizarOrganizacao(valor.organizacao);
  for (const chave of ['dia','vendidas','demanda','ultimaOpiniao']) s[chave] = inteiro(valor[chave]);
  s.dia = Math.max(1, s.dia);
  const inicioDia = (s.dia-1)*SEGUNDOS_DIA;
  const segundosAntigos = valor.versao === 4 ? SEGUNDOS_DIA : valor.versao === 3 ? 120 : 90;
  const escalaDia = SEGUNDOS_DIA/segundosAntigos;
  const tempoAntigo = Number.isFinite(valor.tempo) ? valor.tempo : (s.dia-1)*segundosAntigos;
  s.tempo = entre(tempoAntigo*escalaDia,inicioDia,inicioDia+SEGUNDOS_DIA-.001);
  const deslocamento = s.tempo-tempoAntigo;
  for (const id of Object.keys(CUSTO_HIGIENE)) s.limpezaTarefas[id] = inteiro(valor.limpezaTarefas?.[id],s.dia);
  const legado = ![2,3,4].includes(valor.versao);
  s.produto = Object.hasOwn(BEBIDAS,valor.produto) ? valor.produto : 'vinho';
  s.reputacao = legado ? entre(55+(Number(valor.reputacao)||0)*.4,55,95) : entre(Number(valor.reputacao)||0,0,100);
  s.higiene = Number.isFinite(valor.higiene) ? inteiro(valor.higiene,100) : 90;
  s.fiscal = { proxima:inteiro(valor.fiscal?.proxima) || s.dia+4,
    infracoes:inteiro(valor.fiscal?.infracoes), suspenso:!!valor.fiscal?.suspenso };
  s.eventos = Array.isArray(valor.eventos) ? valor.eventos.filter(e => e && typeof e.titulo === 'string' && typeof e.nota === 'string')
    .slice(0,24).map(e => ({ dia:inteiro(e.dia), tipo:e.tipo, titulo:e.titulo, nota:e.nota, variacao:entre(Number(e.variacao)||0,-100,100) })) : [];
  for (const [id,def] of Object.entries(BEBIDAS)) {
    s.precos[id] = entre(inteiro(valor.precos?.[id] ?? (id === 'vinho' ? valor.preco : undefined)) || def.preco,4,200);
    s.materia[id] = inteiro(valor.materia?.[id] ?? (id === 'vinho' ? valor.uvas : undefined));
    s.plantio[id] = inteiro(valor.plantio?.[id]);
    if (valor.receitas?.[id]) s.receitas[id] = receitaJogo(id,valor.receitas[id]);
  }
  for (const [id,e] of Object.entries(EQUIPAMENTOS)) s.equipamentos[id] = inteiro(valor.equipamentos?.[id],e.max ?? 3);
  for (const id of Object.keys(DECORACOES)) s.decoracoes[id] = inteiro(valor.decoracoes?.[id],3);
  if (valor.versao !== 4) s.decoracoes.degustacao = Math.max(1,s.decoracoes.degustacao);
  for (const [id,locais] of Object.entries(POSICOES_MERCADO)) {
    s.posicoesDecoracao[id] = inteiro(valor.posicoesDecoracao?.[id],locais.length-1);
  }
  for (const [id,locais] of Object.entries(POSICOES_MERCADO)) {
    if (!s.decoracoes[id] || posicaoDisponivel(s,id,s.posicoesDecoracao[id])) continue;
    const indice = locais.findIndex((_,i) => posicaoDisponivel(s,id,i));
    if (indice >= 0) s.posicoesDecoracao[id] = indice;
  }
  for (const id of Object.keys(SUPRIMENTOS)) s.suprimentos[id] = inteiro(valor.suprimentos?.[id]);
  if (legado) {
    const m = valor.melhorias;
    Object.assign(s.equipamentos,{ cultivo:m?.campo ? 2 : 1, prensa:m?.cantina ? 2 : 1,
      vidraria:m?.lab ? 2 : 1, envase:m?.cantina ? 2 : 1, caixa:1, barris:1, vitrine:m?.mercado ? 1 : 0 });
    Object.assign(s.suprimentos,{ analises:4, embalagens:30, limpeza:2 });
    s.plantio.vinho = 2;
  }
  for (const chave of ['caixa', 'receita', 'despesa']) s[chave] = Math.max(0, Math.min(1e9, Number(valor[chave]) || 0));
  s.movimentoDia = validarMovimentoDia(valor.movimentoDia,s.caixa);
  s.relatorios = (Array.isArray(valor.relatorios) ? valor.relatorios : []).slice(0,30).filter(r => r && inteiro(r.dia) > 0).map(r =>
    ({...validarMovimentoDia(r,s.caixa),dia:inteiro(r.dia,s.dia),saldoFinal:Number.isFinite(r.saldoFinal) ? r.saldoFinal : 0}));
  if (valor.fechamentoPendente === s.dia-1 && s.relatorios[0]?.dia === valor.fechamentoPendente) s.fechamentoPendente = valor.fechamentoPendente;
  s.perfil = perfilVinho(valor.perfil);
  for (const [pos, id] of Object.keys(SETORES).entries()) {
    if (typeof valor.ultimoTurno?.[id] === 'string') s.ultimoTurno[id] = valor.ultimoTurno[id].slice(0,160);
    s.equipe[id] = inteiro(valor.equipe?.[id], MAX_PESSOAS);
    s.turnos[id] = !!valor.turnos?.[id];
    s.funcionarios[id] = Array.from({ length:s.equipe[id] }, (_, i) => {
      const pessoa = valor.funcionarios?.[id]?.[i];
      if (Number.isInteger(pessoa?.semente) && pessoa.semente >= 0) return recuperarFuncionario(pessoa,id,s.dia,s.tempo,deslocamento);
      return funcionario(61250 + pos * 4537 + i * 713);
    });
  }
  const bebida = lote => Object.hasOwn(BEBIDAS,lote.bebida) ? lote.bebida : 'vinho';
  const variante = l => typeof l.variante === 'string' ? l.variante.slice(0,100) : '';
  const qtde = l => ({bebida:bebida(l),qtd:inteiro(l.qtd)});
  const lotes = lista => (Array.isArray(lista) ? lista : []).filter(l => l && l.litros > 0 && Number.isFinite(l.litros)).slice(0,500)
    .map(l => ({ bebida:bebida(l),litros:l.litros,dia:inteiro(l.dia),qualidade:inteiro(l.qualidade,100),safra:inteiro(l.safra,s.dia),
      modulo:Object.hasOwn(POSICOES_ADEGA,l.modulo) ? l.modulo : undefined,
      disponivelEm:Number.isFinite(l.disponivelEm) ? Math.max(0,l.disponivelEm*escalaDia) : undefined,
      barril:Object.hasOwn(BARRIS_VINHO,l.barril) ? l.barril : undefined,idade:inteiro(l.idade,5) || undefined,variante:variante(l) }));
  const garrafas = lista => (Array.isArray(lista) ? lista : []).filter(l => l?.qtd > 0).slice(0,500)
    .map(l => ({ ...perfilVinho(l),...qtde(l),qualidade:inteiro(l.qualidade,100),variante:variante(l),
      safra:inteiro(l.safra,s.dia),...(l.origem === 'atacado' ? {origem:'atacado'} : {}) }));
  for (const fase of ['fermentando','paraAdega','liberando','pronto']) {
    s[fase] = lotes(valor[fase]);
    if (fase !== 'fermentando') for (const lote of s[fase]) lote.barril ??= 'inox';
  }
  s.garrafas = garrafas(valor.garrafas);
  for (const a of (Array.isArray(valor.amostrasMesa) ? valor.amostrasMesa : []).slice(0,3)) {
    const [lote] = garrafas([a?.lote]);
    const porcoes = inteiro(a?.porcoes,24);
    if (lote?.bebida === 'vinho' && porcoes) s.amostrasMesa.push({lote,porcoes});
  }
  if (valor.modulosAdega && typeof valor.modulosAdega === 'object') {
    s.modulosAdega = {};
    for (const local of Object.keys(POSICOES_ADEGA)) {
      const modulo = valor.modulosAdega[local];
      if (!modulo || !Object.hasOwn(MODULOS_ADEGA,modulo.tipo)) continue;
      s.modulosAdega[local] = {tipo:modulo.tipo,estoque:modulo.tipo === 'barris' ? [] : garrafas(modulo.estoque).filter(l => l.bebida === 'vinho')};
    }
  }
  let barris = Object.keys(s.modulosAdega).filter(local => s.modulosAdega[local].tipo === 'barris');
  if (!barris.length && (s.equipamentos.barris || s.liberando.length)) {
    const local = ['centro',...Object.keys(POSICOES_ADEGA)].find(l => !s.modulosAdega[l]);
    if (local) { s.modulosAdega[local] = {tipo:'barris',estoque:[]}; barris = [local]; }
  }
  if (barris.length) {
    s.equipamentos.barris = Math.max(1,s.equipamentos.barris);
    for (const lote of s.liberando) if (!barris.includes(lote.modulo)) lote.modulo = barris[0];
  }
  for (const anterior of (Array.isArray(valor.entregas) ? valor.entregas : []).slice(0,128)) {
    const e = anterior && { ...anterior,inicio:anterior.inicio+deslocamento,fim:anterior.fim+deslocamento,retorno:anterior.retorno+deslocamento };
    if (!e || !Object.hasOwn(TIPOS_CARGA,e.tipo) || !Object.hasOwn(SETORES_MAPA,e.origem) || !Object.hasOwn(SETORES_MAPA,e.destino) ||
        e.origem === e.destino || ![e.inicio,e.fim,e.retorno].every(Number.isFinite) || e.inicio >= e.fim || e.fim >= e.retorno ||
        e.retorno <= s.tempo || e.inicio > s.tempo || !Array.isArray(e.itens)) continue;
    const itens = e.tipo === 'insumo' ? e.itens.filter(l => l?.qtd > 0).slice(0,500).map(qtde)
      : e.tipo === 'garrafas' ? garrafas(e.itens) : lotes(e.itens);
    if (!itens.length) continue;
    s.entregas.push({ ...e,id:inteiro(e.id),semente:Number.isInteger(e.semente) ? e.semente : null,
      nome:typeof e.nome === 'string' ? e.nome.slice(0,48) : 'Entregador',itens,entregue:!!e.entregue });
  }
  s.proximaEntrega = Math.max(inteiro(valor.proximaEntrega),1,...s.entregas.map(e => e.id+1));
  if (Array.isArray(valor.diario)) s.diario = valor.diario.filter(item => typeof item === 'string').slice(0, 24);
  return s;
}

function lerPartida(slot) {
  const jogo = progressoValido(slot?.jogo);
  return jogo ? {jogo,personagem:slot.personagem ?? {},data:slot.data ?? null} : null;
}

export function lerVinicola(storage = localStorage) {
  const vazio = () => ({atual:null,slotAtual:null,personagem:{},slots:Array(MAX_PARTIDAS).fill(null),legado:null});
  try {
    const d = JSON.parse(storage.getItem(CONTROLE) || '{}');
    const dados = vazio();
    dados.personagem = d.personagem ?? {};
    dados.slots = dados.slots.map((_,i) => lerPartida(d.slots?.[i]));
    const antigo = lerPartida(d.legado ?? {jogo:d.atual,personagem:d.personagem});
    if (antigo) {
      const identico = dados.slots.some(slot => slot && JSON.stringify(slot.jogo) === JSON.stringify(antigo.jogo) &&
        JSON.stringify(slot.personagem) === JSON.stringify(antigo.personagem));
      if (!identico) {
        const livre = dados.slots.indexOf(null);
        if (livre === -1) dados.legado = antigo;
        else dados.slots[livre] = antigo;
      }
    }
    return dados;
  } catch { return vazio(); }
}

export function gravarVinicola(dados, storage = localStorage, {copia,recuperarLegado = false} = {}) {
  try {
    const {atual,slotAtual,personagem} = dados;
    const bruto = storage.getItem(CONTROLE);
    let salvo;
    try { salvo = JSON.parse(bruto ?? '{}'); } catch { salvo = null; }
    const formatoAtual = Array.isArray(salvo?.slots) && !Object.hasOwn(salvo,'atual');
    const slots = Array.from({length:MAX_PARTIDAS},(_,i) => {
      const local = dados.slots[i] ?? null;
      if (!formatoAtual) return local;
      const remoto = salvo.slots[i];
      if (local && remoto && local.data === remoto.data && local.data) return local;
      return lerPartida(remoto);
    });
    if (copia && Number.isInteger(copia.i) && copia.i >= 0 && copia.i < MAX_PARTIDAS) slots[copia.i] = copia.partida;
    if (atual && Number.isInteger(slotAtual) && slotAtual >= 0 && slotAtual < MAX_PARTIDAS) {
      slots[slotAtual] = {jogo:atual,personagem,data:new Date().toISOString()};
    }
    const legado = recuperarLegado ? null : formatoAtual ? salvo.legado ?? null : dados.legado;
    storage.setItem(CONTROLE,JSON.stringify({slots,personagem,legado}));
    dados.slots = slots;
    dados.legado = legado;
    return true;
  }
  catch { return false; }
}
