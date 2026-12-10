import { avaliarCompra,registrarAvaliacaoCliente } from './avaliacoes_clientes.js';
import {duracaoOficina} from './infraestrutura.js';
import {custoOperacionalSetor,fatorOperacional} from './verba_setores.js';
import { estadoHigieneSetor,impactoHigieneSetor,sujarSetor } from './higiene_setores.js';
import {manejoCampo,somarInsumoOficina,injetarQualidade,retirarQualidade} from './agro_vinicola.js';
import { registrarDespesa, registrarProducao } from './relatorios_vinicola.js';
import { bonusColheitaPlantacao,nivelExpansaoPlantacao } from './expansao_plantacao.js';
import { normalizarTalhoesCampo } from './talhoes_plantacao.js';
import { escalaJornada } from './tempo_vinicola.js';

// Unidades e tempos são do jogo, sem dosagens, temperaturas ou procedimentos de uso real.
const DIA = 300;
const MAX_ESTOQUE = 100000;
const MAX_PRAZO = 2 * DIA;
export const MAX_FILA_FERMENTADOS = 6;
const cultivar = (custo,duracao,rendimento) => ({custo,duracao,rendimento});

export const INGREDIENTES_FERMENTADOS = {
  trigo:{nome:'Trigo',preco:30,quantidade:12,cultivo:cultivar(14,92,16)},
  farinha_integral:{nome:'Farinha integral',preco:28,quantidade:12},
  morango:{nome:'Morango',preco:35,quantidade:12},
  leite:{nome:'Leite pasteurizado',preco:44,quantidade:12},
  fermento:{nome:'Fermento biológico',preco:18,quantidade:6},
  culturas:{nome:'Culturas lácticas',preco:22,quantidade:6},
  cultura_leite:{nome:'Cultura para leite fermentado',preco:24,quantidade:6},
  graos_kefir:{nome:'Grãos de kefir de leite',preco:32,quantidade:6},
  coalho:{nome:'Coalho',preco:21,quantidade:6},
  sal:{nome:'Sal',preco:12,quantidade:18},
  pepino:{nome:'Pepino',preco:28,quantidade:12,cultivo:cultivar(15,85,16)},
  repolho:{nome:'Repolho',preco:29,quantidade:12,cultivo:cultivar(15,100,16)},
  jabuticaba:{nome:'Jabuticaba',preco:40,quantidade:12,cultivo:cultivar(24,175,18)},
  amora:{nome:'Amora',preco:42,quantidade:12,cultivo:cultivar(22,150,16)},
  acerola:{nome:'Acerola',preco:38,quantidade:12,cultivo:cultivar(23,155,18)},
  jambu:{nome:'Jambu',preco:35,quantidade:12,cultivo:cultivar(19,115,16)},
  acucar:{nome:'Açúcar',preco:18,quantidade:16},
  base_alcoolica:{nome:'Base alcoólica alimentícia',preco:59,quantidade:12},
};

export const MAQUINAS_FERMENTADOS = {
  padaria:{nome:'Linha de panificação',custo:390,descricao:'Linha de preparo da massa, divisão em porções e assamento. Inclui posto de montagem para sanduíches.'},
  laticinios:{nome:'Linha de laticínios',custo:620,descricao:'Equipamentos de preparo, cuba, dessoragem e acabamento de iogurtes, kefir, leite fermentado e queijo.'},
  vegetais:{nome:'Linha de vegetais',custo:340,descricao:'Recepção e lavagem dos vegetais, bancada de preparo e linha de potes para picles e chucrute.'},
  macerador:{nome:'Linha de maceração',custo:520,descricao:'Infusão de frutas e ervas, filtração e envase. Usa a base alcoólica pronta, sem destilação.'},
};

export const CATEGORIAS_PRODUTOS_PRACA = Object.freeze({
  padaria:'Padaria e sanduíches',laticinios:'Queijos e laticínios',conservas:'Conservas',bebidas:'Refrigerantes',licores:'Licores',
});
const categoriaMaquina={padaria:'padaria',laticinios:'laticinios',vegetais:'conservas',macerador:'licores'};
const produto = (nome,processo,descricao,maquina,insumos,duracao,rendimento,preco,cor,extras={}) =>
  ({nome,processo,descricao,maquina,insumos,duracao,rendimento,preco,cor,categoria:categoriaMaquina[maquina],...extras});

function licor(ingrediente,nome,cor) {
  return produto(nome,'Maceração (não é fermentação)',
    'A base alcoólica já está pronta. Na maceração, ela extrai substâncias aromáticas da fruta ou erva; o lote não produz álcool por fermentação.',
    'macerador',{[ingrediente]:6,base_alcoolica:4,acucar:2},90,10,26,cor);
}

export const PRODUTOS_FERMENTADOS = {
  pao:produto('Pão artesanal','Fermentação da massa e assamento',
    'As leveduras liberam gás carbônico, a massa cresce e o calor do forno termina de firmar a estrutura.',
    'padaria',{trigo:6,fermento:2,sal:1},48,12,11,0xd19559),
  iogurte:produto('Iogurte natural','Fermentação láctica',
    'As culturas lácticas acidificam o leite; a acidificação ajuda a dar consistência ao iogurte.',
    'laticinios',{leite:6,culturas:2},72,12,14,0xfff5dc),
  leite_fermentado:produto('Leite fermentado','Fermentação láctica',
    'Culturas bacterianas transformam parte da lactose em ácido láctico. Aqui o resultado é uma bebida láctea, não o iogurte de consistência mais firme.',
    'laticinios',{leite:6,cultura_leite:2},66,12,15,0xf9efdf),
  kefir:produto('Kefir de leite','Fermentação por bactérias e leveduras',
    'Os grãos de kefir reúnem bactérias e leveduras. Elas contribuem para a acidez e podem produzir um pouco de gás, diferenciando a bebida do iogurte.',
    'laticinios',{leite:6,graos_kefir:2},88,12,17,0xf2eadc),
  queijo:produto('Queijo artesanal','Acidificação e coagulação',
    'As culturas lácticas acidificam o leite. O coalho participa da coagulação, seguida pela separação da coalhada e do soro.',
    'laticinios',{leite:8,culturas:1,coalho:2,sal:1},100,8,25,0xf5ce71),
  picles:produto('Picles fermentados','Fermentação láctica',
    'Microrganismos produzem ácido láctico; neste lote a acidez vem da fermentação, não de vinagre adicionado.',
    'vegetais',{pepino:6,sal:2},115,10,16,0x85994e),
  chucrute:produto('Chucrute de repolho','Fermentação láctica',
    'As bactérias lácticas convertem açúcares do repolho em ácidos e alteram o sabor e a textura.',
    'vegetais',{repolho:6,sal:2},120,10,17,0xc2c47b),
  licor_jabuticaba:licor('jabuticaba','Licor de jabuticaba',0x713853),
  licor_amora:licor('amora','Licor de amora',0x8d425f),
  licor_acerola:licor('acerola','Licor de acerola',0xc96044),
  licor_jambu:licor('jambu','Licor de jambu',0x758846),
  baguete:produto('Baguete','Fermentação da massa e assamento',
    'O formato comprido muda a relação entre crosta e miolo. A bancada e o forno são os mesmos da padaria.',
    'padaria',{trigo:6,fermento:2,sal:1},56,9,16,0xd69a52),
  pao_integral:produto('Pão integral','Fermentação da massa e assamento',
    'A farinha integral inclui mais componentes do grão, mudando a textura e a coloração do pão.',
    'padaria',{farinha_integral:6,fermento:2,sal:1},62,10,17,0xa77349),
  queijo_fresco:produto('Queijo fresco','Coagulação e dessoragem',
    'O queijo fresco é vendido sem a etapa de maturação; no jogo ele também pode seguir para a cura.',
    'laticinios',{leite:8,culturas:1,coalho:1,sal:1},73,8,19,0xe7d8a6),
  queijo_curado:produto('Queijo curado','Maturação do queijo',
    'Usa queijo fresco já produzido. A maturação modifica textura, aromas e sabor; aqui o tempo é apenas de jogo.',
    'laticinios',{},190,6,33,0xe2a752,{componentes:{queijo_fresco:6}}),
  iogurte_morango:produto('Iogurte de morango','Fermentação láctica e mistura',
    'A cultura acidifica a base láctea; o morango acrescenta cor e aroma ao iogurte.',
    'laticinios',{leite:6,culturas:2,morango:4},80,10,21,0xd9859b),
  iogurte_amora:produto('Iogurte de amora','Fermentação láctica e mistura',
    'A cultura acidifica a base láctea; a amora acrescenta cor e aroma ao iogurte.',
    'laticinios',{leite:6,culturas:2,amora:4},81,10,22,0xa66a99),
  sanduiche_queijo:produto('Sanduíche de queijo','Montagem na padaria',
    'Consome baguete e queijo fresco já prontos no estoque da fábrica. Montar não é fermentar.',
    'padaria',{},28,4,27,0xdeaa63,{componentes:{baguete:2,queijo_fresco:2}}),
  sanduiche_picles:produto('Sanduíche de picles','Montagem na padaria',
    'Consome pão integral, queijo fresco e picles fermentados já prontos no estoque da fábrica.',
    'padaria',{},34,4,32,0xa8a34b,{componentes:{pao_integral:2,queijo_fresco:2,picles:2}}),
  refri_limao:produto('Refrigerante de limão','Revenda de bebida não alcoólica',
    'Caixa pronta do fornecedor da Praça. Refere-se a uma bebida carbonatada, não a um lote da fábrica.',
    null,{},0,0,12,0x91ab58,{categoria:'bebidas',revenda:{qtd:8,custo:52,unidade:'garrafa'}}),
  refri_guarana:produto('Refrigerante de guaraná','Revenda de bebida não alcoólica',
    'Caixa pronta do fornecedor da Praça. Fica no estoque da Praça, separado dos lotes de bebidas da Cantina.',
    null,{},0,0,13,0xcd804a,{categoria:'bebidas',revenda:{qtd:8,custo:56,unidade:'garrafa'}}),
};

export const AMPLIACOES_PRACA = [
  {nome:'Praça inicial',custo:0,capacidade:24,limiteDiario:16,mesas:5,lugares:10},
  {nome:'Varanda coberta',custo:850,capacidade:44,limiteDiario:24,mesas:7,lugares:14},
  {nome:'Praça gastronômica',custo:1500,capacidade:72,limiteDiario:32,mesas:9,lugares:18},
];

export const DECORACOES_PRACA = {
  floreiras:{nome:'Floreiras',custo:180,bonus:2},
  cordao_luzes:{nome:'Cordão de luzes',custo:290,bonus:3},
  quiosque:{nome:'Quiosque decorativo',custo:420,bonus:4},
};

const item = (tabela,id) => Object.hasOwn(tabela,id) ? tabela[id] : undefined;
const mapa = (tabela,valor) => Object.fromEntries(Object.keys(tabela).map(id => [id,valor(id)]));
const inteiro = (n,max=MAX_ESTOQUE) => Number.isFinite(n) ? Math.max(0,Math.min(max,Math.floor(n))) : 0;
const moeda = n => Math.round(n*100)/100;
const hoje = s => Math.max(1,inteiro(s.dia,1e8));
const limite = (s,p) => Math.max(1,Math.floor(escalaJornada(s)*(AMPLIACOES_PRACA[p.nivel].limiteDiario +
  Object.entries(DECORACOES_PRACA).reduce((bonus,[id,d]) => bonus+(p.decoracoes[id] ? d.bonus : 0),0))*fatorOperacional(s,'praca')));
const relogio = s => Math.max(0,Number.isFinite(s.tempo) ? s.tempo : 0);
export const CANTEIROS_HORTA = ['trigo','pepino','repolho','jambu','jabuticaba','amora','acerola',
  'trigo','pepino','repolho','jabuticaba','acerola','jambu'].map((sugestao,i)=>({
    id:`horta-${String(i+1).padStart(2,'0')}`,numero:i+1,nivel:i<7?0:i<10?1:2,sugestao,
  }));
const porCanteiro = Object.fromEntries(CANTEIROS_HORTA.map(d=>[d.id,d]));
const leitoInicial = id => CANTEIROS_HORTA.find(d=>d.nivel===0&&d.sugestao===id)?.id;
export function canteirosHorta(s) {
  const n = nivelExpansaoPlantacao(s,'horta');
  return CANTEIROS_HORTA.filter(d=>d.nivel<=n);
}
function normalizarCultivos(antigo,tempo) {
  // Saves antigos tinham uma única cultura por insumo. Migrar uma vez para seu canteiro original.
  const legados = !Object.keys(antigo??{}).some(id=>Object.hasOwn(porCanteiro,id));
  const ativos = {};
  for (const c of CANTEIROS_HORTA) {
    const salvo = legados && c.nivel===0 ? antigo?.[c.sugestao] : antigo?.[c.id];
    const cultura = legados ? c.sugestao : salvo?.cultura, prazo=salvo?.prontoEm;
    if (Number.isFinite(prazo)&&prazo>=0&&prazo<=tempo+MAX_PRAZO&&item(INGREDIENTES_FERMENTADOS,cultura)?.cultivo)
      ativos[c.id]={cultura,prontoEm:prazo};
  }
  return ativos;
}
const marcosVisitados = (s,p) => Math.max(0,Math.min(limite(s,p),
  Math.floor((relogio(s)-(hoje(s)-1)*DIA)*limite(s,p)/DIA)));

function anotar(s,mensagem) {
  if (!Array.isArray(s.diario)) return;
  s.diario.unshift('Dia '+hoje(s)+' · '+mensagem);
  s.diario.length = Math.min(s.diario.length,24);
}
function pagar(s,valor,nome) {
  if (!Number.isFinite(s.caixa) || s.caixa < valor) return false;
  s.caixa = moeda(s.caixa-valor);
  s.despesa = moeda((s.despesa ?? 0)+valor);
  if (Array.isArray(s.movimentoDia?.saidas)) registrarDespesa(s,'Oficinas e praça',nome,valor);
  return true;
}

export function normalizarFermentados(s) {
  const antigo = s.fermentados;
  const tempo = relogio(s);
  const dia = hoje(s);
  const pracaAntes = antigo?.praca;
  const praca = {
    nivel:inteiro(pracaAntes?.nivel,AMPLIACOES_PRACA.length-1),
    decoracoes:mapa(DECORACOES_PRACA,id => pracaAntes?.decoracoes?.[id] === true),
    dia,
    atendidos:0,
    vendidos:mapa(PRODUTOS_FERMENTADOS,id => inteiro(pracaAntes?.vendidos?.[id])),
    receita:moeda(Number.isFinite(pracaAntes?.receita) ? Math.max(0,Math.min(1e9,pracaAntes.receita)) : 0),
    visitas:0,
  };
  if (pracaAntes?.dia === dia) {
    praca.atendidos = inteiro(pracaAntes.atendidos,limite(s,praca));
    praca.visitas = Number.isFinite(pracaAntes.visitas) ? inteiro(pracaAntes.visitas,limite(s,praca)) : marcosVisitados(s,praca);
  } else praca.visitas = marcosVisitados(s,praca);
  const maquinas = mapa(MAQUINAS_FERMENTADOS,id => antigo?.maquinas?.[id] === true);
  const campos = (tabela,salvos,aceitar) => Object.fromEntries(
    Object.entries(tabela).filter(([id,def]) => {
      const prontoEm = salvos?.[id]?.prontoEm;
      return Number.isFinite(prontoEm) && prontoEm >= 0 && prontoEm <= tempo+MAX_PRAZO && aceitar(def);
    }).map(([id]) => [id,{prontoEm:salvos[id].prontoEm}]));
  const lotes = campos(PRODUTOS_FERMENTADOS,antigo?.lotes,def => maquinas[def.maquina]);
  for(const [id,lote] of Object.entries(lotes)) {
    const q=antigo?.lotes?.[id]?.qualidade;
    if(Number.isFinite(q)) lote.qualidade=Math.max(-24,Math.min(24,q));
  }
  const filas=mapa(MAQUINAS_FERMENTADOS,maquina=> Array.isArray(antigo?.filas?.[maquina])&&maquinas[maquina]
    ? antigo.filas[maquina].slice(0,MAX_FILA_FERMENTADOS).filter(j=>item(PRODUTOS_FERMENTADOS,j?.id)?.maquina===maquina&&
      Number.isFinite(j.duracao)&&j.duracao>0&&j.duracao<=MAX_PRAZO)
      .map(j=>({id:j.id,duracao:j.duracao,qualidade:qualidadeLote(j.qualidade)}))
    : []);
  const emUso = new Set();
  for (const id of Object.keys(lotes).sort((a,b) => lotes[a].prontoEm-lotes[b].prontoEm)) {
    const {maquina} = PRODUTOS_FERMENTADOS[id];
    if (emUso.has(maquina)) {
      // Reaproveita reservas de versões de teste, em vez de perder o lote ao carregar.
      if(filas[maquina].length<MAX_FILA_FERMENTADOS)
        filas[maquina].push({id,duracao:Math.max(1,lotes[id].prontoEm-tempo),qualidade:qualidadeLote(lotes[id].qualidade)});
      delete lotes[id];
    } else emUso.add(maquina);
  }

  s.fermentados = {
    ingredientes:mapa(INGREDIENTES_FERMENTADOS,id => inteiro(antigo?.ingredientes?.[id])),
    cultivos:normalizarCultivos(antigo?.cultivos,tempo),
    talhoes:normalizarTalhoesCampo(antigo?.talhoes,tempo),
    maquinas,lotes,filas,praca,
    estoque:mapa(PRODUTOS_FERMENTADOS,id => inteiro(antigo?.estoque?.[id])),
    vitrine:mapa(PRODUTOS_FERMENTADOS,id => inteiro(antigo?.vitrine?.[id])),
  };
  for(const [id,valores] of [['qualidadeInsumos','ingredientes'],['qualidadeEstoque','estoque'],['qualidadeVitrine','vitrine']]) {
    s.fermentados[id]={};
    for(const [chave,quantidade] of Object.entries(s.fermentados[valores])){
      const saldo=antigo?.[id]?.[chave];
      if(quantidade>0&&Number.isFinite(saldo)&&saldo) s.fermentados[id][chave]=Math.max(-24*quantidade,Math.min(24*quantidade,saldo));
    }
  }
  return s.fermentados;
}

const dados = s => s.fermentados ?? normalizarFermentados(s);
function pracaHoje(s) {
  const {praca} = dados(s);
  if (praca.dia !== hoje(s)) {
    praca.dia = hoje(s);
    praca.visitas = 0;
    praca.atendidos = 0;
  }
  return praca;
}
const ocupacao = f => Object.values(f.vitrine).reduce((soma,n) => soma+n,0);
export function estadoPraca(s) {
  const f = dados(s), p = pracaHoje(s);
  return {capacidade:AMPLIACOES_PRACA[p.nivel].capacidade,ocupados:ocupacao(f),
    limiteDiario:limite(s,p),atendidos:p.atendidos,receita:p.receita};
}

export function comprarIngredienteFermentado(s,id) {
  const f = dados(s), d = item(INGREDIENTES_FERMENTADOS,id);
  if (!d || f.ingredientes[id]+d.quantidade > MAX_ESTOQUE || !pagar(s,custoOperacionalSetor(s,'fabrica',d.preco),d.nome)) return false;
  f.ingredientes[id] += d.quantidade;
  return true;
}

export function plantarIngrediente(s,id,cultura=id) {
  const f = dados(s), leito = item(porCanteiro,id) ?? item(porCanteiro,leitoInicial(id));
  const d = item(INGREDIENTES_FERMENTADOS,cultura);
  if (!leito || leito.nivel>nivelExpansaoPlantacao(s,'horta') || !d?.cultivo || f.cultivos[leito.id] ||
    !pagar(s,custoOperacionalSetor(s,'fabrica',d.cultivo.custo),`Plantio · ${d.nome} (canteiro ${leito.numero})`)) return false;
  f.cultivos[leito.id] = {cultura,prontoEm:relogio(s)+d.cultivo.duracao*manejoCampo(s,cultura).multiplicadorTempo};
  return true;
}

export function colherIngrediente(s,id) {
  const f = dados(s), novoId = item(porCanteiro,id), leito = novoId ?? item(porCanteiro,leitoInicial(id));
  if (!leito || leito.nivel>nivelExpansaoPlantacao(s,'horta')) return false;
  const cultivo = f.cultivos[leito.id], d = item(INGREDIENTES_FERMENTADOS,cultivo?.cultura);
  if (!d?.cultivo || (!novoId && cultivo.cultura!==id) || cultivo.prontoEm > relogio(s)) return false;
  const unidades = Math.max(1,Math.round(bonusColheitaPlantacao(s,d.cultivo.rendimento,'horta')*manejoCampo(s,cultivo.cultura).multiplicadorRendimento*fatorOperacional(s,'fabrica')));
  if (f.ingredientes[cultivo.cultura]+unidades > MAX_ESTOQUE) return false;
  somarInsumoOficina(f,cultivo.cultura,unidades,manejoCampo(s,cultivo.cultura).ajusteSensorial);
  delete f.cultivos[leito.id];
  if (Array.isArray(s.movimentoDia?.producao)) registrarProducao(s,'un. colhidas',d.nome,unidades);
  return true;
}

export function comprarMaquinaFermentados(s,id) {
  const f = dados(s), d = item(MAQUINAS_FERMENTADOS,id);
  if (!d || f.maquinas[id] || !pagar(s,d.custo,d.nome)) return false;
  f.maquinas[id] = true;
  anotar(s,d.nome+' instalada na fábrica.');
  return true;
}

const qualidadeLote = q => Number.isFinite(q) ? Math.max(-24,Math.min(24,q)) : 0;
const ativoNa = (f,m) => Object.keys(f.lotes).find(id=>PRODUTOS_FERMENTADOS[id]?.maquina===m);
const filaDa = (f,m) => f.filas?.[m]??[];

export function planejamentoFermentados(s,id) {
  const f=dados(s),def=item(PRODUTOS_FERMENTADOS,id);
  if(!def||!def.maquina)return {pode:false,motivo:def?.revenda?'fornecedor':'receita',ativo:null,fila:[],faltas:[],faltasComponentes:[]};
  const ativo=ativoNa(f,def.maquina)??null,fila=filaDa(f,def.maquina),faltas=Object.entries(def.insumos)
    .filter(([k,q])=>f.ingredientes[k]<q).map(([k])=>k);
  const faltasComponentes=Object.entries(def.componentes??{}).filter(([k,q])=>f.estoque[k]<q)
    .map(([id,qtd])=>({id,qtd:qtd-f.estoque[id]}));
  const reservados=Number(ativo===id)+fila.filter(j=>j.id===id).length;
  const motivo=!f.maquinas[def.maquina]?'equipamento':faltas.length||faltasComponentes.length?'insumos':
    f.estoque[id]+(reservados+1)*def.rendimento>MAX_ESTOQUE?'estoque':
    fila.length>=MAX_FILA_FERMENTADOS?'fila':null;
  return {pode:!motivo,motivo,ativo,fila,faltas,faltasComponentes};
}

export function podeIniciarLoteFermentado(s,id) {
  return planejamentoFermentados(s,id).pode;
}

export function iniciarLoteFermentado(s,id) {
  const plano=planejamentoFermentados(s,id);
  if(!plano.pode)return false;
  const f=dados(s),d=PRODUTOS_FERMENTADOS[id];
  let qualidade=0,peso=0;
  for(const [ingrediente,qtd] of Object.entries(d.insumos)) {
    qualidade+=qtd*retirarQualidade(f.qualidadeInsumos,ingrediente,f.ingredientes[ingrediente],qtd);
    if(INGREDIENTES_FERMENTADOS[ingrediente].cultivo)peso+=qtd;
    f.ingredientes[ingrediente]-=qtd;
  }
  for(const [componente,qtd] of Object.entries(d.componentes??{})) {
    qualidade+=qtd*retirarQualidade(f.qualidadeEstoque,componente,f.estoque[componente],qtd);
    peso+=qtd;
    f.estoque[componente]-=qtd;
  }
  const manutencao=1+impactoHigieneSetor(s,'oficina').atrasoManutencao;
  const pedido={id,duracao:Math.ceil(duracaoOficina(s,id,d.duracao)*manutencao/fatorOperacional(s,'fabrica')),qualidade:qualidadeLote(peso?qualidade/peso:0)};
  if(plano.ativo||plano.fila.length) {
    f.filas??={};
    (f.filas[d.maquina]??=[]).push(pedido);
  } else f.lotes[id]={prontoEm:relogio(s)+pedido.duracao,qualidade:pedido.qualidade};
  return true;
}

function iniciarProximo(f,maquina,quando) {
  const job=filaDa(f,maquina).shift();
  if(!job)return null;
  f.lotes[job.id]={prontoEm:quando+job.duracao,qualidade:job.qualidade};
  return job.id;
}

export function podeComprarBebidaPraca(s,id) {
  const f=dados(s),revenda=item(PRODUTOS_FERMENTADOS,id)?.revenda;
  return !!revenda && Number.isFinite(s.caixa) && s.caixa>=custoOperacionalSetor(s,'praca',revenda.custo) && f.estoque[id]+revenda.qtd<=MAX_ESTOQUE;
}

export function comprarBebidaPraca(s,id) {
  if(!podeComprarBebidaPraca(s,id))return false;
  const f=dados(s),d=PRODUTOS_FERMENTADOS[id],{qtd,custo}=d.revenda;
  if(!pagar(s,custoOperacionalSetor(s,'praca',custo),'Revenda da praça: '+d.nome+' ('+qtd+' garrafas)'))return false;
  f.estoque[id]+=qtd;
  return true;
}

export function reporPraca(s,id,qtd=1) {
  const f = dados(s);
  if (!item(PRODUTOS_FERMENTADOS,id) || !Number.isSafeInteger(qtd) || qtd < 1 ||
    f.estoque[id] < qtd || qtd+ocupacao(f) > AMPLIACOES_PRACA[f.praca.nivel].capacidade) return false;
  const qualidade=retirarQualidade(f.qualidadeEstoque,id,f.estoque[id],qtd);
  f.estoque[id] -= qtd;
  f.vitrine[id] += qtd;
  injetarQualidade(f.qualidadeVitrine??={},id,qtd,qualidade);
  return true;
}

const vendasRecentes = new WeakMap();
export const ultimaVendaPraca = s => vendasRecentes.get(s) ?? null;

export function venderPraca(s,id,visita=null) {
  const f = dados(s), d = item(PRODUTOS_FERMENTADOS,id), p = pracaHoje(s);
  if (!d || p.atendidos>=limite(s,p) || !Number.isFinite(s.caixa)) return false;
  if (!f.vitrine[id]) {
    const titulo='Porção esgotada: '+d.nome;
    if(visita&&!s.eventos?.some(e=>e.dia===s.dia&&e.titulo==='Praça · '+titulo))
      registrarAvaliacaoCliente(s,'praca',{titulo,variacao:-1,detalhe:'A porção acabou entre a escolha e o pagamento. Reponha a vitrine para atender o próximo visitante.'});
    return false;
  }
  const qualidade=retirarQualidade(f.qualidadeVitrine,id,f.vitrine[id],1);
  f.vitrine[id]--;
  p.atendidos++;
  p.vendidos[id]++;
  sujarSetor(s,'praca',.0045);
  p.receita = moeda(p.receita+d.preco);
  vendasRecentes.set(s,{id:(ultimaVendaPraca(s)?.id ?? 0)+1,produto:id,tempo:relogio(s),preco:d.preco});
  s.caixa = moeda(s.caixa+d.preco);
  s.receita = moeda((s.receita ?? 0)+d.preco);
  if(p.atendidos%4===1||visita?.espera>=12) {
    const base=avaliarCompra({canal:'praca',qualidade:75+qualidade,higiene:estadoHigieneSetor(s,'praca').qualidade,espera:visita?.espera,
      ambiente:Object.values(p.decoracoes??{}).filter(Boolean).length*2});
    registrarAvaliacaoCliente(s,'praca',{...base,detalhe:d.nome+': '+base.detalhe});
  }
  // Não misturar porções com a contagem de garrafas e demanda do mercado.
  if (s.movimentoDia) s.movimentoDia.entradas = moeda((s.movimentoDia.entradas ?? 0)+d.preco);
  return true;
}

export function ampliarPraca(s) {
  const p = pracaHoje(s), proxima = AMPLIACOES_PRACA[p.nivel+1];
  if (!proxima || !pagar(s,proxima.custo,proxima.nome)) return false;
  p.nivel++;
  p.visitas = Math.max(p.visitas,marcosVisitados(s,p));
  anotar(s,proxima.nome+' inaugurada.');
  return true;
}

export function comprarDecoracaoPraca(s,id) {
  const p = pracaHoje(s), d = item(DECORACOES_PRACA,id);
  if (!d || p.decoracoes[id] || !pagar(s,d.custo,d.nome)) return false;
  p.decoracoes[id] = true;
  p.visitas = Math.max(p.visitas,marcosVisitados(s,p));
  return true;
}

export function atualizarFermentados(s,{pracaLocal=false}={}) {
  const f = dados(s), p = pracaHoje(s), tempo = relogio(s);
  let mudou = false;
  const ativos={};
  for(const id in f.lotes)ativos[PRODUTOS_FERMENTADOS[id].maquina]=id;
  for(const maquina in MAQUINAS_FERMENTADOS) {
    if(!f.maquinas[maquina])continue;
    let id=ativos[maquina];
    if(!id&&filaDa(f,maquina).length) {id=iniciarProximo(f,maquina,tempo);mudou=true;}
    while(id) {
      const lote=f.lotes[id],d=PRODUTOS_FERMENTADOS[id];
      if(lote.prontoEm>tempo||f.estoque[id]+d.rendimento>MAX_ESTOQUE)break;
      delete f.lotes[id];
      f.estoque[id]+=d.rendimento;
      const penalidade=impactoHigieneSetor(s,'oficina').penalidadeQualidade;
      injetarQualidade(f.qualidadeEstoque??={},id,d.rendimento,qualidadeLote((lote.qualidade??0)+penalidade));
      sujarSetor(s,'oficina',.028);
      if(Array.isArray(s.movimentoDia?.producao))registrarProducao(s,'porções',d.nome,d.rendimento);
      anotar(s,d.nome+' pronto: '+d.rendimento+' porções no estoque da fábrica.');
      mudou=true;
      id=iniciarProximo(f,maquina,lote.prontoEm);
    }
  }

  const chegaram = marcosVisitados(s,p);
  if (pracaLocal) {
    // O visitante visível confirma a compra no balcão; não executar duas vendas.
    const passaram = chegaram > p.visitas;
    p.visitas = Math.max(p.visitas,chegaram);
    return mudou || passaram;
  }
  while (p.visitas < chegaram) {
    p.visitas++;
    const ofertas = Object.keys(PRODUTOS_FERMENTADOS).filter(id => f.vitrine[id] > 0);
    if (ofertas.length && venderPraca(s,ofertas[(p.visitas+p.dia)%ofertas.length])) mudou = true;
  }
  return mudou;
}

