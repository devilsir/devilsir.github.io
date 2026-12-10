import {climaDaFazenda,manejoCampo,normalizarAgro,registrarSafra,receberSafra,consumirSafra,atualizarFermentacaoClima,usaClimaNaFermentacao,atualizarEstufa} from './agro_vinicola.js';
import {normalizarCultivoAvancado,atualizarCultivoAvancado} from './cultivo_avancado.js';
import {normalizarEventosGestao,atualizarEventosGestao,bonusProcuraGestao,eventoGestaoPendente} from './eventos_gestao.js';
import { normalizarInfraestrutura } from './infraestrutura.js';
import { normalizarSalaoFestas } from './salao_festas.js';
import { abrirDiaVerbaSetores,custoOperacionalSetor,fatorOperacional,normalizarVerbaSetores } from './verba_setores.js';
import { atualizarHigieneSetores,estadoHigieneSetor,higienizarSetoresLegado,impactoHigieneSetor,indiceVistoriaHigiene,
  normalizarHigieneSetores,registrarVistoriaHigiene,SETORES_HIGIENE,sujarSetor } from './higiene_setores.js';
import { normalizarResiduosSetores,semearResiduosIniciais } from './residuos_setores.js';
import { normalizarEmbalagensLoja } from './embalagens_loja.js';
import { cancelarSafraProgramada,criarPlanoSafra,efeitoCopoSafra,efeitoEmbalagemSafra,enfileirarSafra,listarSafras,metaLoteSafra,normalizarSafrasProgramadas,recuperarPlanoSafra,registrarInicioSafra,reservaSafra,safraJaIniciada } from './safras_programadas.js';
import { ajustePermiteEnvase,ajustePodeIrAoLab,normalizarAjusteLote,normalizarContadorAjustes,validarAjusteNoLab } from './ajustes_lote.js';
export { ajustarLote,listarLotesAjustaveis,preverCustoAjuste,reavaliarLoteAjustado } from './ajustes_lote.js';
export { cancelarSafraProgramada,listarSafras };
import { normalizarConcursos,atualizarConcursos } from './concursos.js';
import { SEGUNDOS_CANONICOS_DIA,aplicarDuracaoDiaPendente,escalaJornada,normalizarDuracaoDia,segundosCanonicos,valorDiarioNaJornada } from './tempo_vinicola.js';
export { DURACOES_DIA_MIN,configurarDuracaoDia,duracaoDiaVinicola,HORA_ABERTURA,HORA_FECHAMENTO,horaSolar } from './tempo_vinicola.js';
import { BARRIS_VINHO, FECHAMENTOS_VINHO, GARRAFAS_VINHO, perfilVinho } from './vinho_perfis.js';
import { normalizarFermentados,atualizarFermentados } from './fermentados.js';
import { normalizarFarmacia,atualizarFarmacia } from './farmacia.js';
import { normalizarEquipeSetoresNovos,atualizarEquipeSetoresNovos,atividadeFuncionarioNovo } from './equipe_setores_novos.js';
import { normalizarExpansaoPlantacao,bonusColheitaPlantacao } from './expansao_plantacao.js';
import { AMPLIACOES_MERCADO, BEBIDAS, BEBIDAS_ATACADO, CAIXA_INICIAL, DECORACOES, efeitosDecoracao, EQUIPAMENTOS, ESTOQUE_INICIAL_VINHO, GARRAFAS_INICIAIS,
  SUPRIMENTOS, precoDecoracao, precoEquipamento } from './catalogo_jogo.js';
import { normalizarOrganizacao } from './organizacao_vinicola.js';
import { POSICOES_MERCADO, posicaoDisponivel, posicaoDecoracao, encaixarDecoracao, atualizarEncaixeDecoracao, encaixarVitrineMercado, atualizarEncaixeVitrine, reconciliarPosicoesMercado } from './layout_mercado.js';
import { SETORES_MAPA, TIPOS_CARGA, trajetoEntrega } from './mapa_vinicola.js';
import { GANHO_CULTURA, receitaJogo, RENDIMENTO_UVA, tituloReceita } from './receitas_jogo.js';
import { avaliarCompra,registrarAvaliacaoCliente } from './avaliacoes_clientes.js';
import { chaveGarrafas,MODULOS_ADEGA,ocupacaoAdega,POSICOES_ADEGA } from './adega.js';
import { CAMPANHAS_LOJA,POSTOS_CAIXA_LOJA,PRATELEIRAS_LOJA,campanhaLoja,estoqueLoja,normalizarProgressaoLoja,postosCaixaLoja } from './progressao_loja.js';
import { fecharMovimentoDia,novoMovimentoDia,registrarDespesa,registrarProducao,validarMovimentoDia } from './relatorios_vinicola.js';

export const SETORES = {
  campo: { nome: 'Plantação', cargo: 'Produtor rural', entrada: 120, diaria: 36 },
  cantina: { nome: 'Cantina', cargo: 'Operador de máquinas', entrada: 160, diaria: 47 },
  lab: { nome: 'Laboratório', cargo: 'Analista', entrada: 180, diaria: 55 },
  adega: { nome: 'Adega', cargo: 'Adegueiro', entrada: 100, diaria: 30 },
  mercado: { nome: 'Mercado', cargo: 'Atendente', entrada: 125, diaria: 38 },
  fabrica: { nome:'Fábrica de fermentados',cargo:'Operador de alimentos',entrada:130,diaria:38,novo:true },
  praca: { nome:'Praça de alimentação',cargo:'Atendente e repositor',entrada:115,diaria:32,novo:true },
  farmacia: { nome:'Farmácia de biotecnologia',cargo:'Monitor do acervo',entrada:110,diaria:24,novo:true },
  estufa: { nome:'Estufa',cargo:'Cultivo protegido',entrada:140,diaria:44,novo:true },
  pavilhao: { nome:'Pavilhão',cargo:'Apoio a eventos',entrada:145,diaria:46,novo:true },
  salao: { nome:'Salão de festas',cargo:'Anfitrião do salão',entrada:145,diaria:46,novo:true },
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
export const SEGUNDOS_DIA = SEGUNDOS_CANONICOS_DIA;
export const diariaFuncionario = (s,setor) => valorDiarioNaJornada(s,SETORES[setor]?.diaria??0);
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

function recuperarFuncionario(dados,setor,dia,tempo,deslocamento,s) {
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
      fim:t.fim,volta:t.volta,pronto:!!t.pronto,receita:t.receita ? receitaJogo(t.bebida,t.receita) : undefined,
      plano:setor==='cantina' && t.id==='preparar' && t.plano?.bebida===t.bebida ? recuperarPlanoSafra(s,t.plano) : null };
  }
  if(dados.etapasDia?.dia===dia) {
    pessoa.etapasDia={dia,analisar:inteiro(dados.etapasDia.analisar,6),guardar:inteiro(dados.etapasDia.guardar,6),envasar:inteiro(dados.etapasDia.envasar,6)};
  }
  if(setor==='cantina' && dados.lotesDia?.dia===dia) {
    pessoa.lotesDia={dia,quantidade:inteiro(dados.lotesDia.quantidade,6)};
  }
  return pessoa;
}

export function novaVinicola(nome, tipo = 'tinto', {semearResiduos=true}={}) {
  const materia = zerar(BEBIDAS);
  materia.vinho = 48;
  const estado = {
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
  normalizarDuracaoDia(estado);
  normalizarFermentados(estado);
  normalizarFarmacia(estado);
  normalizarEquipeSetoresNovos(estado);
  normalizarProgressaoLoja(estado);
  normalizarExpansaoPlantacao(estado);
  normalizarCultivoAvancado(estado);
  normalizarEventosGestao(estado);
  normalizarConcursos(estado);
  normalizarSafrasProgramadas(estado);
  normalizarContadorAjustes(estado);
  normalizarInfraestrutura(estado);
  normalizarSalaoFestas(estado);
  normalizarVerbaSetores(estado);
  normalizarResiduosSetores(estado);
  if(semearResiduos)semearResiduosIniciais(estado);
  normalizarHigieneSetores(estado);
  normalizarEmbalagensLoja(estado);
  normalizarAgro(estado);
  return estado;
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
  reconciliarPosicoesMercado(s);
  anotar(s,`${proxima.nome} inaugurado. O mercado agora tem ${proxima.area} m².`);
  return true;
}

export function melhorarPrateleirasLoja(s) {
  const p = s.progressaoLoja ?? normalizarProgressaoLoja(s);
  const proxima = PRATELEIRAS_LOJA[p.prateleiras+1];
  if (!proxima || !pagar(s,proxima.custo,'Compras',proxima.nome)) return false;
  p.prateleiras++;
  anotar(s,`${proxima.nome}: ${proxima.capacidade} garrafas de capacidade total.`);
  return true;
}

export function comprarPostoCaixaLoja(s) {
  const p = s.progressaoLoja ?? normalizarProgressaoLoja(s);
  const proximo = POSTOS_CAIXA_LOJA[p.caixas+1];
  if (!s.equipamentos.caixa || !proximo || !pagar(s,proximo.custo,'Compras',proximo.nome)) return false;
  p.caixas++;
  anotar(s,`${proximo.nome} instalado. A equipe pode atender em mais de um balcão.`);
  return true;
}

export function contratarCampanhaLoja(s,id) {
  if (!Object.hasOwn(CAMPANHAS_LOJA,id) || campanhaLoja(s)) return false;
  const d = CAMPANHAS_LOJA[id];
  if (!pagar(s,d.custo,'Publicidade',d.nome)) return false;
  const p = s.progressaoLoja ?? normalizarProgressaoLoja(s);
  const ateTempo = s.tempo+d.dias*SEGUNDOS_DIA;
  p.campanha = {id,ateTempo,ateDia:Math.floor(ateTempo/SEGUNDOS_DIA)+1};
  anotar(s,`Publicidade: ${d.nome} por ${d.dias} dias de jogo.`);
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
  if(id==='vitrine') {
    const plano=encaixarVitrineMercado(s,{respeitarDeposito:true});
    atualizarEncaixeVitrine(s,plano);
    if(plano?.guardado) { anotar(s,'Vitrine no depósito: libere um local e coloque-a pelo Organizador 3D.'); return true; }
  }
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
  const setor={analises:'lab',embalagens:'cantina',limpeza:'adega'}[id];
  if (!p || !pagar(s,setor?custoOperacionalSetor(s,setor,p.custo):p.custo,'Compras',p.nome)) return false;
  s.suprimentos[id] += p.qtd;
  anotar(s,`Comprado: ${p.nome} (+${p.qtd}).`);
  return true;
}

export function comprarInsumo(s,id) {
  const p = BEBIDAS[id];
  if (!p?.pacote || !pagar(s,custoOperacionalSetor(s,p.cultivo?'campo':'cantina',p.custo),'Compras',p.pacote)) return false;
  if (p.cultivo) s.plantio[id] += 2;
  else s.materia[id] += 52;
  anotar(s,`Comprado: ${p.pacote}.`);
  return true;
}

export function comprarBebidaAtacado(s,id) {
  if (!Object.hasOwn(BEBIDAS_ATACADO,id)) return false;
  const oferta = BEBIDAS_ATACADO[id], nome = BEBIDAS[id].nome;
  if (estoqueLoja(s).livres < oferta.qtd || !pagar(s,custoOperacionalSetor(s,'mercado',oferta.custo),'Compras',`Atacado · ${nome}`)) return false;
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
  const plano = encaixarDecoracao(s,id);
  if (!plano || !pagar(s,precoDecoracao(s,id),'Compras',p.nome)) return false;
  atualizarEncaixeDecoracao(s,id,plano);
  s.decoracoes[id]++;
  if(plano.pos?.guardado) {
    anotar(s,p.nome+' ficou no depósito. Use o Organizador 3D para colocar quando houver espaço.');
    return true;
  }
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
    if(!higienizarSetoresLegado(s,48))return false;
    s.suprimentos.limpeza--;
  } else if(!higienizarSetoresLegado(s,24,78))return false;
  anotar(s,`Higienização concluída · limpeza em ${s.higiene}%.`);
  return true;
}

export function fiscalizar(s) {
  const f = s.fiscal;
  f.proxima = s.dia+4;
  const {nota,setorCritico}=indiceVistoriaHigiene(s), nome=SETORES_HIGIENE[setorCritico].nome;
  if (nota >= 72) {
    const retomou = f.suspenso;
    f.suspenso = false;
    f.infracoes = 0;
    registrarVistoriaHigiene(s,'aprovada');
    evento(s,'fiscal',retomou ? 'Mercado reaberto' : 'Vistoria simulada aprovada',
      'Setor mais exigente: '+nome+' ('+nota+'% de limpeza no jogo).',3);
  } else {
    f.infracoes++;
    const grave = nota < 35 || f.infracoes >= 2;
    registrarVistoriaHigiene(s,grave?'interdicao':'advertencia');
    if (!grave) evento(s,'fiscal','Advertência na vistoria simulada','Limpe o setor '+nome+' ('+nota+'%) antes da próxima vistoria.',-5);
    else {
      const multa = Math.min(s.caixa,nota < 35 ? 240 : 160);
      pagar(s,multa,'Multas','Vistoria simulada');
      f.suspenso = true;
      evento(s,'sancao','Interdição simulada temporária',`Setor crítico: ${nome} (${nota}%). Multa do jogo: R$ ${dinheiro(multa).toFixed(2).replace('.',',')}. Higienize e solicite a reinspeção para retomar as vendas.`,-12);
    }
  }
  return true;
}

export function pedirReinspecao(s) {
  return s.fiscal.suspenso && indiceVistoriaHigiene(s).nota >= 72 && fiscalizar(s);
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
  fabrica:[],praca:[],farmacia:[],estufa:[],pavilhao:[],salao:[],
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
const SETOR_TAREFA_HIGIENE={preparar:'cantina',envasar:'cantina',analisar:'lab'};

export function receitaAtiva(s,id=s.produto) {
  return receitaJogo(id,s.receitas[id],id === 'vinho' ? s.perfil.barril : 'inox');
}

export function configurarReceita(s,id,novo) {
  if (!BEBIDAS[id]) return false;
  s.receitas[id] = receitaJogo(id,novo,id === 'vinho' ? s.perfil.barril : 'inox');
  if (id === 'vinho') s.perfil.barril = s.receitas[id].barril;
  return true;
}

export function programarSafra(s,bebida,opcoes={}) {
  return enfileirarSafra(s,bebida,opcoes);
}

function equipamentoEmPreparo(s,bebida) {
  const id=BEBIDAS[bebida]?.equipamento;
  return s.funcionarios.cantina.some(p=>p.trabalho?.id==='preparar'&&!p.trabalho.pronto&&BEBIDAS[p.trabalho.bebida]?.equipamento===id);
}
function ordemPreparo(s,local,pessoa=null) {
  const fila=s.safrasProgramadas?.fila??[];
  const pode=plano=>!reservaSafra(s,plano.id)&&!equipamentoEmPreparo(s,plano.bebida)&&
    !impedimento(s,'preparar',plano.bebida,local,plano.receita);
  if (fila.length) {
    if(pessoa?.lotesDia?.dia===s.dia && pessoa.lotesDia.quantidade>=Math.max(1,Math.floor(3*escalaJornada(s))))return null;
    return fila.find(pode)??null;
  }
  if(pessoa?.feitos.preparar===s.dia || !pode({bebida:s.produto}))return null;
  return {bebida:s.produto};
}
export function diagnosticoFilaSafras(s,id) {
  const p=s.safrasProgramadas?.fila?.find(o=>o.id===id);
  if(!p)return '';
  if(reservaSafra(s,id))return 'Em preparo pela equipe';
  const motivo=impedimento(s,'preparar',p.bebida,false,p.receita);
  if(motivo)return motivo;
  if(equipamentoEmPreparo(s,p.bebida))return 'Equipamento em uso por outra safra';
  return 'Pronta para o próximo operador ou turno';
}
const ETAPAS_REPETIVEIS = ['analisar','guardar','envasar'];
function etapaRepetivelDisponivel(s,pessoa,tarefa) {
  if(!ETAPAS_REPETIVEIS.includes(tarefa))return pessoa.feitos[tarefa]!==s.dia;
  if(pessoa.etapasDia?.dia!==s.dia)return pessoa.feitos[tarefa]!==s.dia;
  return (pessoa.etapasDia[tarefa]??0)<Math.max(1,Math.floor(2*escalaJornada(s)));
}
function capacidadeLinha(s,tarefa) {
  if(tarefa==='analisar')return Math.max(1,s.equipamentos.vidraria);
  if(tarefa==='envasar')return Math.max(1,s.equipamentos.envase);
  if(tarefa==='guardar')return Math.max(1,s.equipamentos.barris);
  return Infinity;
}
function linhaOcupada(s,setor,tarefa) {
  return s.funcionarios[setor].filter(p=>p.trabalho?.id===tarefa&&!p.trabalho.pronto).length>=capacidadeLinha(s,tarefa);
}

const chaveVolumeSafra = lote => (lote.loteId ? `lote:${lote.loteId}`
  : `${lote.bebida}:${lote.barril}:${lote.safra ?? 0}:${lote.variante ?? ''}`)+':'+(lote.ajuste?.revisao??0)+':'+Number(ajustePermiteEnvase(lote));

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
    if (tipo === 'insumo') for (const item of itens) receberSafra(s,item);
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
  // A receita básica usa bases sem tratamento; não junta inadvertidamente porções com ajustes diferentes.
  const volume = id => s.pronto.reduce((n,l) => n+(l.bebida === id && !l.ajuste ? l.litros : 0),0);
  return Math.floor(Math.min(volume(r.baseA)*100/r.proporcao,volume(r.baseB)*100/(100-r.proporcao))+.00001);
}

function reservaBasesEnvase(s) {
  const operador=s.funcionarios.cantina.find(p=>p.trabalho?.id==='preparar'&&p.trabalho.bebida==='mista'&&!p.trabalho.pronto);
  const fila=s.safrasProgramadas?.fila??[];
  const planejamento=operador?.trabalho.plano??fila.find(p=>p.bebida==='mista');
  if(!planejamento && !s.reservarBases && (s.produto!=='mista'||fila.length))return null;
  if(!s.equipamentos.misturador&&!s.reservarBases)return null;
  const r=planejamento?.receita??receitaAtiva(s,'mista');
  const equipe=s.funcionarios.cantina;
  const maiorRitmo=equipe.reduce((r,p)=>Math.max(r,velocidadeFuncionario(p)),1);
  const ritmo=operador ? velocidadeFuncionario(operador) : maiorRitmo;
  const lote=Math.floor(ritmo*escalaJornada(s)*(35+Math.max(1,s.equipamentos.misturador)*17));
  const livres=new Map();
  for(const [id,fracao] of [[r.baseA,r.proporcao/100],[r.baseB,1-r.proporcao/100]]){
    const existente=s.pronto.reduce((n,l)=>n+(l.bebida===id&&!l.ajuste?l.litros:0),0);
    livres.set(id,Math.max(0,dinheiro(existente-lote*fracao)));
  }
  return livres;
}
const litrosParaEnvase=(lote,livres,litros=lote.litros)=>
  !lote.ajuste&&livres?.has(lote.bebida)?Math.min(litros,livres.get(lote.bebida)):litros;

function misturar(s,r,limite) {
  const litros = Math.min(limite,capacidadeMistura(s,r));
  if (!litros) return null;
  let pontos = 0;
  for (const [id,parte] of [[r.baseA,r.proporcao],[r.baseB,100-r.proporcao]]) {
    let restante = dinheiro(litros*parte/100);
    for (const lote of s.pronto) {
      if (lote.bebida !== id || !restante || lote.ajuste) continue;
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
  const volumes = new Map(), livres=reservaBasesEnvase(s);
  for (const lote of s.pronto) {
    if (!ajustePermiteEnvase(lote)) continue;
    const chave = chaveVolumeSafra(lote);
    const litros = (volumes.get(chave) ?? 0)+lote.litros;
    if (litrosParaEnvase(lote,livres,litros)+.0001 >= BEBIDAS[lote.bebida].unidade) return true;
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
      : !s.fermentando.some(l => disponivelNoTempo(s,l)&&ajustePodeIrAoLab(s,l)) ? 'Aguardando lote pronto para análise ou estabilização do ajuste' : '';
    case 'guardar': return !eq.barris ? 'Faltam barris' : !s.paraAdega.length ? 'Aguardando lote para maturação'
      : espacosBarris(s).some(({livre}) => livre >= .01) ? '' : 'Barris ocupados';
    case 'lavar': return !eq.lavagem ? 'Falta a estação de lavagem' : estadoHigieneSetor(s,'cantina').qualidade >= 100 ? 'A área de lavagem está limpa' : '';
    case 'envasar': return !eq.envase ? 'Falta a envasadora' : !s.suprimentos.embalagens ? 'Aguardando embalagens'
      : !estoqueLoja(s).livres ? 'Estoque de garrafas cheio' : !cabeGarrafa(s) ?
        s.pronto.some(l=>!ajustePermiteEnvase(l)) ? 'Lote ajustado: nova avaliação antes do envase' : 'Aguardando bebida liberada' : '';
    case 'atender': return s.fiscal.suspenso ? 'Mercado interditado' : !eq.caixa ? 'Falta o caixa'
      : !s.garrafas.length ? 'Aguardando estoque' : local ? 'No caixa, aguardando clientes' : '';
  }
}

function guardarResultado(s,setor,mensagem) {
  s.ultimoTurno[setor] = [s.ultimoTurno[setor],mensagem].filter(Boolean).join(' · ').slice(0,160);
  anotar(s,mensagem);
}

function executarTarefa(s,setor,id,bebida,ritmo,local,pessoa=null,ordem=null) {
  ritmo *= escalaJornada(s)*fatorOperacional(s,setor);
  const plano = id==='preparar' ? pessoa?.trabalho?.plano ?? ordem ?? criarPlanoSafra(s,bebida) : null;
  if(id==='preparar' && (!plano||safraJaIniciada(s,plano.id)))return false;
  const r = plano?.receita ?? pessoa?.trabalho?.receita ?? receitaAtiva(s,bebida);
  if (impedimento(s,id,bebida,local,r)) return false;
  const eq = s.equipamentos;
  const receita = BEBIDAS[bebida];
  let resultado;
  switch (id) {
    case 'cultivar': {
      const efeitos=manejoCampo(s,bebida);
      const colhidos = Math.max(1,Math.round(efeitos.multiplicadorRendimento*bonusColheitaPlantacao(s,Math.floor(ritmo*(22+eq.cultivo*14)))));
      const safra=registrarSafra(s,bebida,colhidos,efeitos);
      s.plantio[bebida]--;
      enviarCarga(s,'campo','cantina','insumo',[{bebida,qtd:colhidos,...safra}],pessoa);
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
        const origem=consumirSafra(s,bebida,usados);
        const qualidade=entre(66+nivel*4+Math.floor(estadoHigieneSetor(s,'cantina').qualidade/14)+GANHO_CULTURA[r.levedura]+origem.qualidade,35,100);
        lote = {litros:dinheiro(usados*rendimento),qualidade,
          ...(origem.brix==null ? {} : {brixMosto:origem.brix})};
        s.materia[bebida] -= usados;
      }
      lote.qualidade=entre(lote.qualidade+impactoHigieneSetor(s,'cantina').penalidadeQualidade,35,100);
      const dias = ['cafe','refrigerante'].includes(bebida) ? 0 : r.dias;
      const prazo = fimDeEtapa(s,dias);
      const meta = {loteId:plano.id,nomeSafra:plano.nome,perfil:plano.perfil,copo:plano.copo,estilo:plano.estilo};
      enviarCarga(s,'cantina','lab','fermentando',[{ ...lote,...prazo,...meta,bebida,climaAtivo:dias>0&&usaClimaNaFermentacao(bebida),safra:s.dia,barril:r.barril,idade:r.idade,variante:tituloReceita(bebida,r) }],pessoa);
      registrarInicioSafra(s,plano);
      if(pessoa) pessoa.lotesDia={dia:s.dia,quantidade:(pessoa.lotesDia?.dia===s.dia?pessoa.lotesDia.quantidade:0)+1};
      registrarProducao(s,'L',`Preparo · ${receita.nome}`,lote.litros);
      resultado = `${lote.litros} L preparados · análise a partir do dia ${prazo.dia}`;
      break;
    }
    case 'analisar': {
      let revisados = 0;
      const podeAnalisar=lote=>disponivelNoTempo(s,lote)&&ajustePodeIrAoLab(s,lote);
      const aguardando = s.fermentando.filter(lote => !podeAnalisar(lote));
      const analisar = s.fermentando.filter(podeAnalisar);
      const liberar = [], amadurecer = [];
      s.fermentando = aguardando.concat(retirar(analisar,ritmo*(23+eq.vidraria*13),(lote,litros) => {
        revisados += litros;
        const barril = lote.barril ?? (lote.bebida === 'vinho' ? s.perfil.barril : 'inox');
        const liberado = { ...lote,...(lote.ajuste?{ajuste:validarAjusteNoLab(s,lote)}:{}),litros:dinheiro(litros*.99),dia:s.dia,barril,
          qualidade:entre(lote.qualidade+BARRIS_VINHO[barril].ganho+eq.vidraria*3+impactoHigieneSetor(s,'lab').penalidadeQualidade,0,100) };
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
      const limpeza = Math.min(12,100-estadoHigieneSetor(s,'cantina').qualidade,Math.floor(ritmo*eq.lavagem*4));
      higienizarSetoresLegado(s,limpeza,100,'cantina');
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
  if (CUSTO_HIGIENE[id]) {
    const primeira=s.limpezaTarefas[id]!==s.dia;
    sujarSetor(s,SETOR_TAREFA_HIGIENE[id],CUSTO_HIGIENE[id]/100*(primeira?1:.33));
    s.limpezaTarefas[id] = s.dia;
  }
  guardarResultado(s,setor,resultado);
  return true;
}

function envasarTurno(s,capacidade,pessoa) {
  capacidade = Math.min(capacidade,estoqueLoja(s).livres);
  if (capacidade <= 0) return 0;
  const vasilhas = new Map();
  for (const lote of s.pronto) {
    const chave = chaveVolumeSafra(lote);
    const anterior = vasilhas.get(chave);
    if (!anterior) { vasilhas.set(chave,lote); continue; }
    anterior.qualidade = Math.round((anterior.qualidade*anterior.litros+lote.qualidade*lote.litros)/(anterior.litros+lote.litros));
    anterior.litros = dinheiro(anterior.litros+lote.litros);
  }
  let envasadas = 0;
  const caixas = [], livres = reservaBasesEnvase(s);
  for (const lote of vasilhas.values()) {
    if (!ajustePermiteEnvase(lote)) continue;
    const { unidade } = BEBIDAS[lote.bebida];
    const modelo = lote.perfil ?? (lote.bebida === 'vinho' ? s.perfil : perfilVinho());
    const adicional = lote.loteId ? efeitoEmbalagemSafra(lote).custo
      : lote.bebida === 'vinho' ? Math.max(0,GARRAFAS_VINHO[modelo.garrafa].custo+FECHAMENTOS_VINHO[modelo.fecho].custo-5) : 0;
    const qtd = Math.min(s.suprimentos.embalagens,capacidade-envasadas,Math.floor((litrosParaEnvase(lote,livres)+.0001)/unidade),
      adicional ? Math.floor(s.caixa/adicional) : Infinity);
    if (!qtd) continue;
    pagar(s,qtd*adicional,'Operação','Acabamento de garrafas');
    s.suprimentos.embalagens -= qtd;
    lote.litros = dinheiro(lote.litros-qtd*unidade);
    if(!lote.ajuste&&livres?.has(lote.bebida))livres.set(lote.bebida,Math.max(0,dinheiro(livres.get(lote.bebida)-qtd*unidade)));
    caixas.push({ ...modelo,...(lote.loteId?{loteId:lote.loteId,nomeSafra:lote.nomeSafra,copo:lote.copo,estilo:lote.estilo}:{}),
      ...(lote.ajuste?{ajuste:{...lote.ajuste}}:{}),
      bebida:lote.bebida,barril:lote.barril,qualidade:entre(lote.qualidade+(lote.ajuste?.notaSensorial??0),0,100),
      variante:lote.variante ?? '',safra:lote.safra ?? 0,qtd });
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
    for (const id of tarefas) {
      if (id!=='preparar') {
        const vezes = ETAPAS_REPETIVEIS.includes(id)?Math.max(1,Math.floor(2*escalaJornada(s))):1;
        for(let i=0;i<vezes;i++){
          if(linhaOcupada(s,setor,id)||!executarTarefa(s,setor,id,s.produto,1,local))break;
        }
        continue;
      }
      const qtd = s.safrasProgramadas?.fila?.length ? Math.max(1,Math.floor(2*escalaJornada(s))) : 1;
      for(let i=0;i<qtd;i++){
        const ordem=ordemPreparo(s,local);
        if(!ordem || i>0&&!ordem.id || !executarTarefa(s,setor,id,ordem.bebida,1,local,null,ordem.id?ordem:null))break;
      }
    }
  }
  fecharMovimentoDia(s);
  s.dia++;
  s.demanda = 0;
  atualizarHigieneSetores(s,0,{agendar:false});
  aplicarDuracaoDiaPendente(s);
  abrirDiaVerbaSetores(s);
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
          if (completou) {
            pessoa.feitos[trabalho.id] = s.dia;
            if(ETAPAS_REPETIVEIS.includes(trabalho.id)){
              if(pessoa.etapasDia?.dia!==s.dia)pessoa.etapasDia={dia:s.dia};
              pessoa.etapasDia[trabalho.id]=(pessoa.etapasDia[trabalho.id]??0)+1;
            }
          }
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
          pagar(s,diariaFuncionario(s,setor),'Equipe',`Diária · ${SETORES[setor].nome}`)) {
        pessoa.pago = s.dia;
        mudou = true;
      }
      const ordem=setor==='cantina'?ordemPreparo(s,local,pessoa):null;
      const tarefasOrdenadas=setor==='cantina'&&pessoa.feitos.preparar===s.dia?['envasar','preparar']:tarefas;
      const id = tarefasOrdenadas.find(tarefa => tarefa==='preparar'?!!ordem:
        etapaRepetivelDisponivel(s,pessoa,tarefa)&&!linhaOcupada(s,setor,tarefa)&&!impedimento(s,tarefa,s.produto,local));
      if (!id) continue;
      if (pessoa.pago !== s.dia) {
        if (!pagar(s,diariaFuncionario(s,setor),'Equipe',`Diária · ${SETORES[setor].nome}`)) continue;
        pessoa.pago = s.dia;
      }
      const ritmo = velocidadeFuncionario(pessoa);
      const inicio = s.tempo+.18*i, chegada = inicio+3.4/ritmo;
      const fator = id==='cultivar' ? manejoCampo(s,s.produto).multiplicadorTempo
        : SETOR_TAREFA_HIGIENE[id]?1+impactoHigieneSetor(s,SETOR_TAREFA_HIGIENE[id]).atrasoManutencao:1;
      const fim = chegada+ATIVIDADES[id].segundos*fator/ritmo;
      const plano=id==='preparar' ? ordem.id?ordem:criarPlanoSafra(s,ordem.bebida) : null;
      const bebida=plano?.bebida??s.produto;
      pessoa.trabalho = { id,bebida,ritmo,inicio,chegada,fim,volta:fim+2.8/ritmo,pronto:false,receita:plano?.receita??receitaAtiva(s),plano };
      mudou = true;
    }
  }
  return mudou;
}

export function avancarVinicola(s,segundos,{ vendasNoLocal=false,pararNoFechamento=false,pracaLocal=false,pausarEmEvento=false }={}) {
  if (!Number.isFinite(segundos) || segundos <= 0 || (pausarEmEvento&&eventoGestaoPendente(s))) return false;
  const fim = s.dia*SEGUNDOS_DIA;
  const alvo = s.tempo+Math.min(segundos,SEGUNDOS_DIA);
  const destino = Math.abs(alvo-fim)<1e-7 ? fim : Math.min(pararNoFechamento ? fim : Infinity,alvo);
  let mudou = false;
  do {
    const anterior=s.tempo,clima=climaDaFazenda(s);
    s.tempo = Math.min(destino,s.dia*SEGUNDOS_DIA,s.tempo+1);
    const dt=s.tempo-anterior;
    if (atualizarHigieneSetores(s,dt,{agendar:s.tempo<s.dia*SEGUNDOS_DIA})) mudou=true;
    if (atualizarCultivoAvancado(s,{clima})) mudou=true;
    atualizarEstufa(s,dt,clima);
    atualizarFermentacaoClima(s,dt,clima);
    if (atualizarEventosGestao(s)) mudou=true;
    if (entregarCargas(s)) mudou = true;
    if (recolherMaturados(s)) mudou = true;
    if (s.progressaoLoja?.campanha && !campanhaLoja(s)) {
      anotar(s,`Campanha encerrada: ${CAMPANHAS_LOJA[s.progressaoLoja.campanha.id]?.nome ?? 'publicidade'}.`);
      s.progressaoLoja.campanha = null;
      mudou = true;
    }
    if (atualizarFermentados(s,{pracaLocal})) mudou = true;
    if (atualizarFarmacia(s)) mudou = true;
    if (atualizarEquipeSetoresNovos(s,{salarios:SETORES,pracaLocal})) mudou = true;
    if (s.tempo >= s.dia*SEGUNDOS_DIA) {
      abrirDia(s,vendasNoLocal);
      atualizarConcursos(s);
      atualizarCultivoAvancado(s,{clima:climaDaFazenda(s)});
      mudou = true;
      if (pararNoFechamento) { s.fechamentoPendente = s.dia-1; break; }
    }
    if (atualizarEquipe(s,vendasNoLocal)) mudou = true;
    if (pausarEmEvento&&eventoGestaoPendente(s)) break;
  } while (s.tempo < destino);
  return mudou;
}

export function avancarVinicolaTempoReal(s,segundosReais,opcoes) {
  return avancarVinicola(s,segundosCanonicos(s,segundosReais),{pausarEmEvento:true,...opcoes});
}

export function passarDia(s,opcoes) {
  return avancarVinicola(s,s.dia*SEGUNDOS_DIA-s.tempo,opcoes);
}

export function atividadeFuncionario(s,setor,pessoa,{ vendasNoLocal=false, atendendo=false }={}) {
  const novo = atividadeFuncionarioNovo(s,setor,pessoa);
  if (novo) return novo;
  const entrega = s.entregas.find(e => e.origem === setor && e.semente === pessoa.semente);
  if (entrega) return { fase:'entrega',texto:entrega.entregue ? `Voltando de ${SETORES_MAPA[entrega.destino].nome}`
    : `Levando ${TIPOS_CARGA[entrega.tipo]} → ${SETORES_MAPA[entrega.destino].nome}`,progresso:0 };
  const tarefa = pessoa.trabalho;
  if (tarefa) {
    const { inicio,chegada,fim,volta,id,bebida } = tarefa;
    const desengacando = setor === 'cantina' && id === 'preparar' && bebida === 'vinho';
    const atividade = desengacando ? {local:'a desengaçadeira',nome:'Desengaçando e esmagando as uvas',acao:'desengacar'} : ATIVIDADES[id];
    if (s.tempo < chegada) return { fase:'ida',texto:`Indo para ${atividade.local}`,progresso:entre((s.tempo-inicio)/(chegada-inicio),0,1),acao:atividade.acao,bebida };
    if (s.tempo < fim) {
      const progresso = entre((s.tempo-chegada)/(fim-chegada),0,1);
      const colhendo = id === 'cultivar' && progresso >= .55;
      return { fase:'trabalho',texto:colhendo ? 'Colhendo' : atividade.nome,progresso,acao:colhendo ? 'colher' : atividade.acao,bebida };
    }
    return { fase:'volta',texto:'Voltando ao corredor',progresso:entre((s.tempo-fim)/(volta-fim),0,1),acao:atividade.acao,bebida };
  }
  if (setor === 'mercado' && vendasNoLocal && mercadoAberto(s)) {
    if (pessoa.pago !== s.dia && s.garrafas.length && s.caixa < diariaFuncionario(s,setor)) return { fase:'espera',texto:'Aguardando saldo para a diária',progresso:0 };
    const indice = s.funcionarios.mercado.indexOf(pessoa);
    if (indice > 0) {
      const repondo = s.garrafas.length && Math.floor((s.tempo+indice*2.15)/6)%2;
      return repondo ? {fase:'trabalho',texto:'Organizando as prateleiras',progresso:0,acao:'pegar'}
        : {fase:'espera',texto:'Circulando pela loja',progresso:0};
    }
    return { fase:atendendo ? 'trabalho' : 'posto',texto:atendendo ? 'Atendendo no balcão' : 'No caixa, aguardando clientes',progresso:0,acao:'atender' };
  }
  if(setor==='cantina' && s.safrasProgramadas?.fila?.length && pessoa.feitos.envasar===s.dia) {
    const ordem=ordemPreparo(s,vendasNoLocal,pessoa);
    if(ordem)return {fase:'espera',texto:'Organizando o próximo lote da fila',progresso:0};
    const restantes=s.safrasProgramadas.fila.filter(p=>!reservaSafra(s,p.id));
    const texto=restantes.length?'Fila aguardando insumos, equipamento ou o próximo turno':'Os lotes da fila já foram atribuídos';
    return {fase:'espera',texto,progresso:0};
  }
  const pendentes = TAREFAS[setor].filter(id => etapaRepetivelDisponivel(s,pessoa,id));
  const motivos = pendentes.map(id => impedimento(s,id,s.produto,vendasNoLocal));
  const texto = !pendentes.length ? 'Tarefas do dia concluídas'
    : motivos.includes('') ? pessoa.pago !== s.dia && s.caixa < diariaFuncionario(s,setor) ? 'Aguardando saldo para a diária' : 'Organizando o próximo trabalho'
      : motivos[0];
  return { fase:'espera',texto,progresso:0 };
}

export function mercadoAberto(s) {
  return postosCaixaLoja(s)>0 && !s.fiscal.suspenso;
}

export function cotarMercado(s,bebida=null,envelhecido=null) {
  const grupos = s.garrafas.filter(g => (!bebida || g.bebida === bebida) && (envelhecido == null || (g.barril !== 'inox') === envelhecido));
  const estoque = grupos.reduce((n,g) => n+g.qtd,0);
  const base = BEBIDAS[bebida ?? s.produto].preco;
  const media = estoque ? grupos.reduce((n,g) => n+g.qtd*g.qualidade,0)/estoque : 74;
  const estoqueAtacado = grupos.reduce((n,g) => n+(g.origem === 'atacado' ? g.qtd : 0),0);
  const proporcaoAtacado = estoque ? estoqueAtacado/estoque : 0;
  const bonusEmbalagem=estoque?grupos.reduce((n,g)=>n+g.qtd*efeitoEmbalagemSafra(g).preco,0)/estoque:0;
  const precoReferencia = Math.round(base * (.85 + media / 500 + (envelhecido ? .12 : 0)) * (1-.10*proporcaoAtacado) * (1+bonusEmbalagem));
  const reputacao = Math.round(18+(s.reputacao-50)*.4);
  const { atracao } = efeitosDecoracao(s);
  const vitrine = s.organizacao?.['mercado:vitrine']?.guardado ? 0 : s.equipamentos.vitrine;
  const movimento = 20 + s.dia%4*3 + reputacao + atracao + vitrine*5 + s.equipamentos.caixa*3 + s.ampliacaoMercado*5;
  const caro = bebida ? Math.max(0,s.precos[bebida]/precoReferencia-1.04) : 0;
  const escala = escalaJornada(s);
  const procura = Math.floor(movimento*escala*(1-.30*proporcaoAtacado)*(1+(campanhaLoja(s)?.bonus ?? 0))*(1+bonusProcuraGestao(s))*fatorOperacional(s,'mercado'));
  const disponivel = mercadoAberto(s) ? Math.max(0,procura-Math.ceil(caro*40*escala)-s.demanda) : 0;
  return { estoque,estoqueAtacado,precoReferencia,disponivel,qtd:Math.min(estoque,disponivel) };
}

export function opinarEstoque(s,bebida,motivo='estoque') {
  if (!Object.hasOwn(BEBIDAS,bebida)||!mercadoAberto(s)||s.ultimaOpiniao===s.dia) return false;
  const cotacao=cotarMercado(s,bebida);
  const caro=motivo==='preço'||cotacao.estoque&&s.precos[bebida]>cotacao.precoReferencia*1.23;
  if(!caro&&motivo!=='lote'&&(cotacao.estoque||s.dia<3))return false;
  const produto=BEBIDAS[bebida].nome.toLowerCase();
  const detalhe=caro?'Um cliente desistiu pelo preço de '+produto+'. Reveja a faixa indicada no balcão.':
    motivo==='lote'?'O lote escolhido acabou antes de passar no caixa. Reponha a opção se houver mais no estoque.':
      'Um cliente procurou '+produto+' e não encontrou. Reponha ou varie a seleção.';
  const mudou=registrarAvaliacaoCliente(s,'loja',{titulo:caro?'Preço afastou cliente':'Produto em falta',detalhe,variacao:caro?-2:-1});
  if(mudou)s.ultimaOpiniao=s.dia;
  return mudou;
}

export function opinarDemora(s) {
  if (!mercadoAberto(s) || s.ultimaOpiniao === s.dia) return false;
  const mudou=registrarAvaliacaoCliente(s,'loja',{titulo:'Desistência na fila',detalhe:'Um cliente deixou o caixa por causa da demora. Use um atendente disponível ou assuma o balcão.',variacao:-2});
  if(mudou)s.ultimaOpiniao=s.dia;
  return mudou;
}

export function vender(s,limite=Infinity,envelhecido=null,bebida=s.produto,atendido=false,degustou=false,chavePreferida=null,afinidade=null,visita=null) {
  if (!Object.hasOwn(BEBIDAS,bebida) || !mercadoAberto(s) || !(limite>0)) return false;
  const { qtd:disponivel,precoReferencia } = cotarMercado(s,bebida,envelhecido);
  const exato=chavePreferida!==null;
  const preferido=exato?s.garrafas.find(g=>g.bebida===bebida && chaveGarrafas(g)===chavePreferida &&
    (envelhecido==null||(g.barril!=='inox')===envelhecido)):null;
  if(exato&&!preferido)return false;
  const qtd = Math.min(Math.floor(limite),disponivel,preferido?.qtd??Infinity);
  if (!qtd) return false;
  let restante = qtd, pontos = 0, unidadesAtacado = 0;
  const paladar=preferido?.ajuste&&Number.isFinite(afinidade?.nivel)?entre(afinidade.nivel,-2,2):0;
  const comentario=typeof afinidade?.texto==='string'?afinidade.texto.trim().slice(0,180):'';
  // Sem pedido exato, dê preferência aos lotes da casa e use a revenda para completar estoque.
  const ordem = preferido?[preferido]:[...s.garrafas].sort((a,b) => Number(a.origem === 'atacado')-Number(b.origem === 'atacado'));
  for (const grupo of ordem) {
    if (grupo.bebida !== bebida || envelhecido != null && (grupo.barril !== 'inox') !== envelhecido) continue;
    const venda = Math.min(grupo.qtd,restante);
    grupo.qtd -= venda;
    restante -= venda;
    pontos += venda*(grupo.qualidade+efeitoEmbalagemSafra(grupo).apresentacao+(degustou?efeitoCopoSafra(grupo):0));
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
  sujarSetor(s,'loja',Math.min(.05,qtd*.0019));
  anotar(s,`${qtd} · ${BEBIDAS[bebida].nome} vendidos por R$ ${preco} cada.`);
  if (opinar || visita?.espera>=14) {
    const qualidade = pontos/qtd;
    const { elogios } = efeitosDecoracao(s);
    registrarAvaliacaoCliente(s,'loja',avaliarCompra({qualidade,higiene:estadoHigieneSetor(s,'loja').qualidade,preco:preco/Math.max(1,precoReferencia),
      espera:visita?.espera,paladar,comentario,atacado:unidadesAtacado/qtd,atendido,degustou,ambiente:elogios}));
  }
  return qtd;
}

export function progressoValido(valor) {
  if (!valor || typeof valor.nome !== 'string' || !Number.isFinite(valor.caixa) || !Number.isInteger(valor.dia)) return null;
  const s = novaVinicola(valor.nome, valor.tipo, {semearResiduos:false});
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
  reconciliarPosicoesMercado(s);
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
      if (Number.isInteger(pessoa?.semente) && pessoa.semente >= 0) return recuperarFuncionario(pessoa,id,s.dia,s.tempo,deslocamento,s);
      return funcionario(61250 + pos * 4537 + i * 713);
    });
  }
  const bebida = lote => Object.hasOwn(BEBIDAS,lote.bebida) ? lote.bebida : 'vinho';
  const variante = l => typeof l.variante === 'string' ? l.variante.slice(0,100) : '';
  const qtde = l => ({bebida:bebida(l),qtd:inteiro(l.qtd)});
  const safraInsumo=l=>({...qtde(l),ajusteBrix:entre(Number(l.ajusteBrix)||0,-5,5),ajusteSensorial:entre(Number(l.ajusteSensorial)||0,-24,24)});
  const lotes = lista => (Array.isArray(lista) ? lista : []).filter(l => l && l.litros > 0 && Number.isFinite(l.litros)).slice(0,500)
    .map(l => ({ bebida:bebida(l),litros:l.litros,dia:inteiro(l.dia),qualidade:Number.isFinite(l.qualidade)?entre(l.qualidade,0,100):0,safra:inteiro(l.safra,s.dia),
      modulo:Object.hasOwn(POSICOES_ADEGA,l.modulo) ? l.modulo : undefined,
      climaAtivo:l.climaAtivo===true&&usaClimaNaFermentacao(l.bebida),
      brixMosto:Number.isFinite(l.brixMosto)&&l.bebida==='vinho'?entre(l.brixMosto,10,34):undefined,
      disponivelEm:Number.isFinite(l.disponivelEm) ? Math.max(0,l.disponivelEm*escalaDia) : undefined,
      barril:Object.hasOwn(BARRIS_VINHO,l.barril) ? l.barril : undefined,idade:inteiro(l.idade,5) || undefined,variante:variante(l),...metaLoteSafra(s,l),ajuste:normalizarAjusteLote(l,s) }));
  const garrafas = lista => (Array.isArray(lista) ? lista : []).filter(l => l?.qtd > 0)
    .map(l => ({ ...perfilVinho(l),...qtde(l),qualidade:inteiro(l.qualidade,100),variante:variante(l),
      safra:inteiro(l.safra,s.dia),...metaLoteSafra(s,l),ajuste:normalizarAjusteLote(l,s),...(l.origem === 'atacado' ? {origem:'atacado'} : {}) }));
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
  const entregasSalvas = Array.isArray(valor.entregas) ? valor.entregas : [];
  for (const [i,anterior] of entregasSalvas.entries()) {
    const e = anterior && { ...anterior,inicio:anterior.inicio+deslocamento,fim:anterior.fim+deslocamento,retorno:anterior.retorno+deslocamento };
    if (!e || i>=128 && e.tipo!=='garrafas' || !Object.hasOwn(TIPOS_CARGA,e.tipo) || !Object.hasOwn(SETORES_MAPA,e.origem) ||
        !Object.hasOwn(SETORES_MAPA,e.destino) || e.origem === e.destino || !Array.isArray(e.itens)) continue;
    if (![e.inicio,e.fim,e.retorno].every(Number.isFinite) || e.inicio >= e.fim || e.fim >= e.retorno ||
        e.retorno <= s.tempo || e.inicio > s.tempo) {
      // Se um save antigo terminou com uma carga já envasada sem janela de viagem válida, receba-a em vez de perdê-la.
      if (e.tipo==='garrafas' && !e.entregue)
        for (const lote of garrafas(e.itens)) somarGarrafas(s.garrafas,lote,lote.qtd);
      continue;
    }
    const itens = e.tipo === 'insumo' ? e.itens.filter(l => l?.qtd > 0).slice(0,500).map(safraInsumo)
      : e.tipo === 'garrafas' ? garrafas(e.itens) : lotes(e.itens);
    if (!itens.length) continue;
    s.entregas.push({ ...e,id:inteiro(e.id),semente:Number.isInteger(e.semente) ? e.semente : null,
      nome:typeof e.nome === 'string' ? e.nome.slice(0,48) : 'Entregador',itens,entregue:!!e.entregue });
  }
  s.proximaEntrega = s.entregas.reduce((maior,e) => Math.max(maior,e.id+1),Math.max(inteiro(valor.proximaEntrega),1));
  if (Array.isArray(valor.diario)) s.diario = valor.diario.filter(item => typeof item === 'string').slice(0, 24);
  normalizarDuracaoDia(s,valor);
  s.fermentados = valor.fermentados;
  s.farmacia = valor.farmacia;
  s.expansaoPlantacao = valor.expansaoPlantacao;
  normalizarFermentados(s);
  normalizarFarmacia(s);
  s.operacaoNovos = valor.operacaoNovos;
  normalizarEquipeSetoresNovos(s);
  s.progressaoLoja = valor.progressaoLoja;
  normalizarProgressaoLoja(s);
  normalizarExpansaoPlantacao(s);
  s.cultivoAvancado=valor.cultivoAvancado;
  normalizarCultivoAvancado(s);
  s.eventosGestao=valor.eventosGestao;
  normalizarEventosGestao(s);
  s.concursos = valor.concursos;
  normalizarConcursos(s);
  s.safrasProgramadas=valor.safrasProgramadas;
  normalizarSafrasProgramadas(s);
  normalizarContadorAjustes(s,valor);
  normalizarInfraestrutura(s,valor.infraestrutura);
  normalizarSalaoFestas(s,valor.salaoFestas);
  normalizarVerbaSetores(s,valor.verbaSetores??null);
  normalizarResiduosSetores(s,valor.residuosSetores??null);
  normalizarHigieneSetores(s,valor.higieneSetores??null);
  normalizarEmbalagensLoja(s,valor.embalagensLoja);
  normalizarAgro(s,valor);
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
