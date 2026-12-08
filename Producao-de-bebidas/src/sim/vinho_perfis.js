export const BARRIS_VINHO = {
  inox: { nome: 'Inox', cor: 0xb9cede, aroma: 'Fruta e frescor do próprio vinho', nota: 'O inox preserva o perfil do lote. A tampa e o controle de oxigênio continuam importantes.', ganho: 0 },
  frances: { nome: 'Carvalho francês', cor: 0xb17845, aroma: 'Especiarias, cedro e baunilha discreta', nota: 'A madeira e a tosta podem acrescentar especiarias. A intensidade depende do barril, do tempo e do vinho.', ganho: 9 },
  americano: { nome: 'Carvalho americano', cor: 0xd3a467, aroma: 'Baunilha, coco e tosta', nota: 'Lactonas do carvalho podem dar notas de coco. A tosta e o uso anterior mudam o resultado.', ganho: 7 },
  usado: { nome: 'Carvalho de segundo uso', cor: 0x795642, aroma: 'Fruta em destaque, madeira suave', nota: 'Um barril usado costuma ceder menos compostos aromáticos. O vinho ainda evolui durante o contato.', ganho: 5 },
  hungaro: { nome:'Carvalho húngaro', cor:0xa6734d, aroma:'Especiarias e tosta suave', nota:'O carvalho da Hungria permite comparar outra origem de madeira e diferentes tostas.', ganho:8, dias:2 },
  castanheiro: { nome:'Castanheiro', cor:0x9d6340, aroma:'Estrutura e notas amadeiradas', nota:'Nesta simulação, dá mais estrutura e pede um dia extra de contato.', ganho:10, dias:3 },
  acacia: { nome:'Acácia', cor:0xcaa96a, aroma:'Flores e mel suave', nota:'Experimente com vinhos brancos e compare com a mesma amostra no inox.', ganho:6, dias:2 },
  cerejeira: { nome:'Cerejeira', cor:0x9c5542, aroma:'Frutas e notas de madeira', nota:'Madeira alternativa para comparar em lotes pequenos. A intensidade varia com o tempo de contato.', ganho:7, dias:3 },
};

export const GARRAFAS_VINHO = {
  bordalesa: { nome: 'Bordalesa verde', cor: 0x416044, ombro: .24, largura: 1, custo: 2, nota: 'Ombro alto. O vidro verde reduz parte da exposição à luz.' },
  borgonha: { nome: 'Borgonha verde-oliva', cor: 0x7a7739, ombro: .54, largura: 1.13, custo: 3, nota: 'Ombro inclinado, corpo mais largo. A forma por si só não altera o aroma.' },
  renana: { nome: 'Renana âmbar', cor: 0x98531e, ombro: .78, largura: .84, custo: 3, nota: 'Garrafa esguia. O vidro âmbar ajuda a proteger vinhos sensíveis à luz.' },
  transparente: { nome: 'Bordalesa transparente', cor: 0xc5dadd, ombro: .24, largura: 1, custo: 2, nota: 'Realça a cor do vinho. Proteja a garrafa da luz direta no armazenamento.' },
  espumante: { nome:'Champanhesa escura', cor:0x414e32, ombro:.58, largura:1.18, altura:1.04, custo:5, nota:'Corpo robusto com base reforçada. Para produtos com pressão, use uma garrafa e um fecho especificados para esse uso.' },
  flet: { nome:'Cantil de vidro âmbar', cor:0x875f3f, ombro:.36, largura:1.31, altura:.82, lateral:.59, custo:5, nota:'Corpo achatado, largo na frente e estreito de lado.' },
  licor: { nome:'Garrafa baixa de sobremesa', cor:0xc3af81, ombro:.20, largura:1.20, altura:.76, custo:4, nota:'Uma garrafa baixa, arredondada e de ombros marcados.' },
  imperial: { nome:'Garrafa alta azul', cor:0x445e79, ombro:.60, largura:.77, altura:1.15, custo:4, nota:'Vidro azul e gargalo alto. O rótulo acompanha o corpo esguio.' },
};

export const FECHAMENTOS_VINHO = {
  natural: { nome: 'Rolha natural', cor: 0xca9661, custo: 3, tipo: 'cortica', nota: 'Cortiça de peça única. A permeabilidade varia entre rolhas. Pode ocorrer contaminação por TCA.' },
  tecnica: { nome: 'Rolha técnica', cor: 0xa6774c, custo: 2, tipo: 'cortica', nota: 'Cortiça processada, com propriedades mais uniformes. A especificação de oxigênio depende do fabricante.' },
  sintetica: { nome: 'Rolha sintética', cor: 0xdfbc9b, custo: 2, tipo: 'polimero', nota: 'Vedação polimérica sem cortiça. A transferência de oxigênio depende do modelo.' },
  rosca: { nome: 'Tampa de rosca', cor: 0x9caab4, custo: 1, tipo: 'rosca', nota: 'Fecho metálico com junta. É usado em gargalos roscados, e a junta controla a transferência de oxigênio.' },
  vidro: { nome: 'Tampa de vidro', cor: 0xb1e3e8, custo: 4, tipo: 'vidro', nota: 'Peça rígida com anel vedante e acabamento de gargalo compatível.' },
  colmatada: { nome:'Rolha colmatada', cor:0xba8a55, custo:2, tipo:'cortica', nota:'Os poros da cortiça natural são preenchidos para regularizar a superfície.' },
  disco: { nome:'Rolha aglomerada com discos', cor:0xb48864, custo:3, tipo:'disco', nota:'Corpo de cortiça aglomerada com discos de cortiça natural nas extremidades.' },
  cogumelo: { nome:'Rolha cogumelo', cor:0xcfaa72, custo:4, tipo:'cogumelo', nota:'O formato clássico para bebidas espumantes usa um arame de retenção.' },
  bartop: { nome:'Rolha com cabeça de madeira', cor:0x905a38, custo:4, tipo:'bartop', nota:'Cabeça rígida para retirar e recolocar a rolha em garrafas de serviço.' },
};

export const TACAS_VINHO = {
  bordalesa: { nome: 'Taça bordalesa', boca: .80, bojo: 1, nota: 'Bojo amplo. Deixe espaço para girar o vinho e compare o aroma antes e depois.' },
  borgonha: { nome: 'Taça borgonha', boca: .66, bojo: 1.23, nota: 'Bojo largo e boca fechada. O espaço acima do líquido muda a concentração dos voláteis junto à borda.' },
  tulipa: { nome: 'Taça tulipa', boca: .62, bojo: .81, nota: 'Bojo estreito com boca afunilada. Experimente a mesma amostra à mesma temperatura nas três taças.' },
  flute: { nome:'Taça flute', boca:.89, bojo:.54, haste:1.12, altura:1.27, nota:'Bojo estreito e alto que valoriza a subida das bolhas.' },
  coupe: { nome:'Taça coupe', boca:.99, bojo:1.27, haste:.86, altura:.61, nota:'Bojo baixo, largo e aberto, com maior superfície de contato com o ar.' },
  iso: { nome:'Taça de prova ISO', boca:.72, bojo:.71, haste:.78, altura:.86, nota:'Formato para comparar amostras em condições semelhantes.' },
  porto: { nome:'Taça de vinho do Porto', boca:.70, bojo:.62, haste:.67, altura:.77, nota:'Taça pequena para doses de vinhos fortificados.' },
};

export const ROTULOS_VINHO = {
  casa:{nome:'Seleção da casa', papel:0xf2e2bd, tinta:0x4c4030, faixa:0x765940, nota:'Papel creme com moldura clássica.'},
  botanic:{nome:'Jardim botânico', papel:0xdbecd1, tinta:0x233d31, faixa:0x4c765b, nota:'Composição verde inspirada nas folhas do vinhedo.'},
  reserva:{nome:'Reserva dourada', papel:0x773d48, tinta:0xf9de9d, faixa:0xc9a16b, nota:'Fundo vinho com detalhes dourados.'},
  moderno:{nome:'Azul geométrico', papel:0xd9e8ef, tinta:0x263f68, faixa:0x355d84, nota:'Faixas azuis e um desenho geométrico.'},
};

export const ESCOLHAS_VINHO = { barril:BARRIS_VINHO, garrafa:GARRAFAS_VINHO, fecho:FECHAMENTOS_VINHO, taca:TACAS_VINHO, rotulo:ROTULOS_VINHO };
export const PERFIL_VINHO = { barril:'inox', garrafa:'bordalesa', fecho:'natural', taca:'bordalesa', rotulo:'casa' };

export function perfilVinho(valores = {}) {
  return Object.fromEntries(Object.entries(PERFIL_VINHO).map(([chave, padrao]) => [chave,
    Object.hasOwn(ESCOLHAS_VINHO[chave], valores?.[chave]) ? valores[chave] : padrao]));
}
