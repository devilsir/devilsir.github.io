import { ROTAS } from '../rotas/indice.js';

const receitas = {
  vinho:       { insumo:'Uvas', pacote:'Mudas de videira', cultivo:true, custo:90, equipamento:'prensa', dias:2, rendimento:.75, unidade:.75, preco:32, cor:0xb25e78 },
  cerveja:     { insumo:'Cevada', pacote:'Sementes de cevada', cultivo:true, custo:60, equipamento:'brassagem', dias:2, rendimento:.85, unidade:.5, preco:15, cor:0xd7aa52 },
  cachaca:     { insumo:'Cana-de-açúcar', pacote:'Mudas de cana', cultivo:true, custo:72, equipamento:'engenho', dias:2, rendimento:.65, unidade:.7, preco:34, cor:0xe4ce86 },
  refrigerante:{ insumo:'Insumos de xarope', pacote:'Açúcar e concentrados', custo:62, equipamento:'misturador', dias:0, rendimento:1.1, unidade:.5, preco:11, cor:0xf17552 },
  hidromel:    { insumo:'Mel', pacote:'Insumos do apiário', cultivo:true, custo:106, equipamento:'extrator', dias:3, rendimento:.80, unidade:.75, preco:39, cor:0xe3a056 },
  uisque:      { insumo:'Cevada maltada', pacote:'Sementes para malte', cultivo:true, custo:88, equipamento:'alambique', dias:3, rendimento:.51, unidade:.7, preco:58, cor:0xc9814d },
  vodca:       { insumo:'Base para vodca', pacote:'Base para vodca', custo:95, equipamento:'alambique', dias:1, rendimento:.76, unidade:.7, preco:36, cor:0xacd8ed },
  gim:         { insumo:'Botânicos e base', pacote:'Mudas e insumos botânicos', cultivo:true, custo:96, equipamento:'alambique', dias:1, rendimento:.71, unidade:.7, preco:46, cor:0x93c8a6 },
};

export const BEBIDAS = {
  ...Object.fromEntries(ROTAS.map(rota => [rota.id,{ ...receitas[rota.id], nome:rota.nome }])),
  kombucha:{ nome:'Kombucha',insumo:'Chá e cultura de kombucha',pacote:'Chá, açúcar e cultura',custo:105,equipamento:'tanqueCha',dias:2,rendimento:.9,unidade:.5,preco:21,cor:0xc18849 },
  cafe:{ nome:'Café',insumo:'Grãos de café',pacote:'Grãos de café torrados',custo:93,equipamento:'cafeteira',dias:0,rendimento:.82,unidade:.35,preco:19,cor:0x795036 },
  mista:{ nome:'Bebida mista',insumo:'Bases líquidas liberadas',equipamento:'misturador',dias:0,rendimento:1,unidade:.5,preco:30,cor:0xb96d67 },
};

export const EQUIPAMENTOS = {
  cultivo:{ setor:'campo', nome:'Kit de plantio e irrigação', custo:230, efeito:'Permite cultivar. Cada nível aumenta a colheita.' },
  prensa:{ setor:'cantina', nome:'Prensa e tanque de vinho', custo:390, efeito:'Prepara os lotes de vinho.' },
  brassagem:{ setor:'cantina', nome:'Tina de brassagem', custo:410, efeito:'Prepara os lotes de cerveja.' },
  engenho:{ setor:'cantina', nome:'Moenda e alambique de cana', custo:520, efeito:'Prepara os lotes de cachaça.' },
  misturador:{ setor:'cantina', nome:'Misturador e carbonatador', custo:340, efeito:'Prepara os lotes de refrigerante.' },
  extrator:{ setor:'cantina', nome:'Extrator e tanque de mel', custo:350, efeito:'Prepara os lotes de hidromel.' },
  alambique:{ setor:'cantina', nome:'Linha de destilação', custo:600, efeito:'Prepara os lotes de uísque, vodca e gim.' },
  tanqueCha:{ setor:'cantina', nome:'Tanque de kombucha', custo:310, efeito:'Prepara o chá e inicia os lotes de kombucha.' },
  cafeteira:{ setor:'cantina', nome:'Cafeteira de produção', custo:285, efeito:'Prepara lotes de café por coado, expresso ou extração a frio.' },
  vidraria:{ setor:'lab', nome:'Vidraria e bancada de análise', custo:240, efeito:'Instala bureta e densímetro, amplia a vidraria e libera análises da equipe.' },
  labPh:{ setor:'lab', nome:'pHmetro e refratômetro digital', custo:315,max:1, efeito:'Instala o pHmetro, o Abbemat e a estação de reagentes.' },
  labBalanca:{ setor:'lab', nome:'Balança e picnômetro', custo:360,max:1, efeito:'Instala a estação de pesagem e picnometria.' },
  labMetodos:{ setor:'lab', nome:'Análise de álcool e acidez volátil', custo:540,max:1, efeito:'Instala o ABValuer e os instrumentos de acidez, iodo e CO₂.' },
  labFrio:{ setor:'lab', nome:'Geladeira de amostras', custo:330,max:1, efeito:'Instala a estação refrigerada.' },
  labCapelas:{ setor:'lab', nome:'Capelas de exaustão', custo:680,max:1, efeito:'Instala as duas capelas de trabalho.' },
  labPreparo:{ setor:'lab', nome:'Bancadas auxiliares e vácuo', custo:575,max:1, efeito:'Instala o armário de reagentes, a bancada de vácuo e o alambique de laboratório.' },
  labOptica:{ setor:'lab', nome:'Microscópio e espectrômetro', custo:750,max:1, efeito:'Instala a bancada de microscopia e espectrometria.' },
  labCromato:{ setor:'lab', nome:'Cromatógrafo GC-MS', custo:1050,max:1, efeito:'Instala a estação de cromatografia.' },
  envase:{ setor:'cantina', nome:'Envasadora', custo:310, efeito:'Engarrafa bebidas liberadas.' },
  barris:{ setor:'adega', nome:'Barris e estantes', custo:205, efeito:'Permite envelhecer os lotes com maturação em madeira.' },
  caixa:{ setor:'mercado', nome:'Caixa e leitor de códigos', custo:175, efeito:'Libera vendas. Melhorias reduzem a espera no caixa.' },
  vitrine:{ setor:'mercado', nome:'Vitrine climatizada', custo:280, efeito:'Atrai clientes e melhora a conservação percebida.' },
  circulador:{ setor:'adega', nome:'Circulador de ar', custo:410, efeito:'Mantém o ar em circulação e protege o vinho em maturação.' },
  climatizador:{ setor:'adega', nome:'Climatizador de adega', custo:760, efeito:'Estabiliza a temperatura e protege o vinho em maturação.' },
  higrometro:{ setor:'adega', nome:'Termo-higrômetro', custo:180, efeito:'Monitora a temperatura e a umidade e melhora o controle da maturação.' },
  lavagem:{ setor:'adega', nome:'Estação de lavagem', custo:400, efeito:'A equipe da adega usa a estação para manter a higiene.' },
};

export const CAIXA_INICIAL = 11_000;
// A loja original começa com vinho suficiente para todo o movimento dos dias 1 a 3.
export const ESTOQUE_INICIAL_VINHO = [
  {garrafa:'bordalesa',rotulo:'casa',qtd:60},
  {garrafa:'borgonha',rotulo:'botanic',qtd:60},
  {garrafa:'renana',rotulo:'reserva',qtd:60},
  {garrafa:'transparente',rotulo:'moderno',qtd:60},
];
export const BEBIDAS_ATACADO = {
  vinho:{qtd:12,custo:204,qualidade:57},
  cerveja:{qtd:24,custo:192,qualidade:61},
  cachaca:{qtd:12,custo:216,qualidade:55},
  refrigerante:{qtd:24,custo:144,qualidade:63},
};
export const GARRAFAS_INICIAIS = ESTOQUE_INICIAL_VINHO.reduce((total,{qtd}) => total+qtd,0);
export const AMPLIACOES_MERCADO = [
  { nome:'Loja original', custo:0, area:123 },
  { nome:'Salão de vinhos', custo:2850, area:173 },
  { nome:'Galeria de bebidas', custo:4200, area:223 },
];

export const SUPRIMENTOS = {
  analises:{ nome:'Reagentes para análise', custo:48, qtd:4, unidade:'análises' },
  embalagens:{ nome:'Garrafas, tampas e rótulos', custo:90, qtd:30, unidade:'unidades' },
  limpeza:{ nome:'Kit de limpeza', custo:54, qtd:3, unidade:'limpezas' },
};

export const DECORACOES = {
  cristaleira:{nome:'Cristaleira de vinhos',custo:160,atracao:1,conforto:0,elogios:2,efeito:'Armário suspenso de madeira e fundo verde. Melhore para expor taças e abrir a bandeja basculante.'},
  plantas:{ nome:'Jardim de entrada', custo:85, atracao:2, conforto:0, elogios:1, efeito:'Comece com vasos e amplie com jardineiras e flores.' },
  tapete:{ nome:'Tapete de entrada', custo:75, atracao:0, conforto:2, elogios:1, efeito:'Receba os clientes com um tapete que ganha acabamento a cada nível.' },
  quadros:{ nome:'Galeria do salão', custo:130, atracao:2, conforto:0, elogios:1, efeito:'Acrescente quadros, molduras e uma galeria da produção.' },
  pendentes:{ nome:'Luminárias pendentes', custo:125, atracao:1, conforto:1, elogios:1, efeito:'Ilumine o salão com cúpulas e pontos de luz decorativos.' },
  banco:{ nome:'Banco de espera', custo:105, atracao:0, conforto:3, elogios:1, efeito:'Deixe a espera mais confortável com assentos, almofadas e uma mesa lateral.' },
  degustacao:{ nome:'Mesa de degustação', custo:190, atracao:3, conforto:1, elogios:2, efeito:'Sirva amostras de vinho. As melhorias ampliam o serviço e favorecem elogios.' },
  fachada:{ nome:'Letreiro da fachada', custo:145, atracao:4, conforto:0, elogios:0, efeito:'Destaque a entrada com moldura, placa de boas-vindas e iluminação.' },
};

export const precoEquipamento = (s,id) => EQUIPAMENTOS[id].custo * (1 + (s.equipamentos[id] || 0));
export const precoDecoracao = (s,id) => DECORACOES[id].custo * (1 + (s.decoracoes[id] || 0));

export function efeitosDecoracao(s) {
  const efeitos = { atracao:0, conforto:0, elogios:0 };
  for (const [id,d] of Object.entries(DECORACOES)) {
    if (s.organizacao?.[`mercado:decoracao-${id}`]?.guardado) continue;
    const nivel = s.decoracoes[id] || 0;
    efeitos.atracao += d.atracao*nivel;
    efeitos.conforto += d.conforto*nivel;
    efeitos.elogios += d.elogios*nivel;
  }
  return efeitos;
}
