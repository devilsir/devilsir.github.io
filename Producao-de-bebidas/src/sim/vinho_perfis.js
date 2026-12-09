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

Object.assign(BARRIS_VINHO,{
  frances_leve:{nome:'Carvalho francês · tosta leve',cor:0xc49667,aroma:'Cedro e especiarias suaves',nota:'Realça madeira sem esconder tanto a fruta. É a opção de carvalho novo mais discreta no jogo.',ganho:5,dias:2},
  frances_media:{nome:'Carvalho francês · tosta média',cor:0xa16946,aroma:'Baunilha, cacau e especiarias',nota:'Perfil mais tostado que a versão leve. Uma escolha para dar destaque à madeira no simulador.',ganho:8,dias:3},
  americano_tostado:{nome:'Carvalho americano · tosta intensa',cor:0x77452d,aroma:'Caramelo, café e tosta',nota:'A madeira domina o perfil de prova; compare com inox para separar notas do vinho e do recipiente.',ganho:9,dias:4},
});
Object.assign(GARRAFAS_VINHO,{
  bordalesa_fume:{forma:'bordalesa',nome:'Bordalesa fumê',cor:0x3e514b,ombro:.22,largura:.99,altura:1.05,custo:3,nota:'Vidro escuro, ombro alto e perfil elegante. A forma não muda o sabor.'},
  renana_verde:{forma:'renana',nome:'Renana verde esguia',cor:0x566e46,ombro:.84,largura:.79,altura:1.14,custo:4,nota:'Longa e estreita, com vidro verde e rótulo que acompanha a curvatura.'},
  borgonha_rosada:{forma:'borgonha',nome:'Borgonha de vidro rosado',cor:0xe6b9bd,ombro:.66,largura:1.2,altura:.89,custo:4,material:'claro',nota:'Vidro claro e corpo arredondado. Valoriza a cor da bebida, mas protege menos da luz.'},
});
Object.assign(FECHAMENTOS_VINHO,{
  microgranulada:{nome:'Rolha microgranulada',cor:0xbc8652,custo:3,tipo:'cortica',nota:'Cortiça aglomerada de grão fino. No jogo diferencia a apresentação; não calcula entrada de oxigênio.'},
  rosca_cobre:{nome:'Tampa roscada de cobre',cor:0xb96d49,custo:3,tipo:'rosca',nota:'Acabamento metalizado cor de cobre. A vedação vem da junta, não da cor.'},
  vidro_fume:{nome:'Tampa de vidro fumê',cor:0x66887d,custo:5,tipo:'vidro',nota:'Vidro escuro com vedante. É um acabamento de maior custo, não uma melhoria do vinho.'},
});
Object.assign(TACAS_VINHO,{
  riesling:{nome:'Taça de branco · estreita',boca:.67,bojo:.74,haste:1.12,altura:1.10,nota:'Bojo mais contido. No jogo favorece a prova de brancos.'},
  bordeaux_grande:{nome:'Taça de tinto · bojo amplo',boca:.77,bojo:1.28,haste:1.12,altura:1.04,nota:'Mais espaço para girar a bebida. No jogo favorece a prova de tintos.'},
  sem_haste:{nome:'Taça sem haste',tipo:'sem_haste',nota:'Bojo redondo com base larga. No mostruário, compare sua boca ampla com a da tulipa.'},
});
Object.assign(ROTULOS_VINHO,{
  serra:{nome:'Serra ao amanhecer',papel:0xf4dcb1,tinta:0x43362e,faixa:0x9b5841,peso:.02,nota:'Silhueta de montanhas com papel quente e contraste alto para identificar a safra.'},
  noturno:{nome:'Edição noturna',papel:0x213343,tinta:0xf6ead4,faixa:0x8eb5c1,peso:.03,nota:'Fundo azul profundo com lua e filetes prateados. Dá destaque à linha premium no jogo.'},
  vinhedo:{nome:'Linhas do vinhedo',papel:0xe7e6c9,tinta:0x303c23,faixa:0x576c3c,peso:.01,nota:'Linhas do plantio em perspectiva e paleta verde. Identifica a origem sem alterar a bebida.'},
  cobre:{nome:'Selo de cobre',papel:0x402c2d,tinta:0xf7dbc1,faixa:0xcb9366,peso:.025,nota:'Brasão circular acobreado sobre fundo escuro. Acabamento de apresentação.'},
});
export const ESCOLHAS_VINHO = { barril:BARRIS_VINHO, garrafa:GARRAFAS_VINHO, fecho:FECHAMENTOS_VINHO, taca:TACAS_VINHO, rotulo:ROTULOS_VINHO };
export const PERFIL_VINHO = { barril:'inox', garrafa:'bordalesa', fecho:'natural', taca:'bordalesa', rotulo:'casa' };

export function perfilVinho(valores = {}) {
  return Object.fromEntries(Object.entries(PERFIL_VINHO).map(([chave, padrao]) => [chave,
    Object.hasOwn(ESCOLHAS_VINHO[chave], valores?.[chave]) ? valores[chave] : padrao]));
}


Object.assign(GARRAFAS_VINHO,{
  cerveja_longneck:{nome:'Long neck âmbar',cor:0x9c510f,custo:2,altura:.86,ombro:.5,largura:.86,bocal:.024,material:'vidro',forma:'longneck',nota:'Gargalo longo e vidro âmbar. Modelo com boca para tampa coroa.'},
  cerveja_stubby:{nome:'Garrafa curta âmbar',cor:0x804716,custo:3,altura:.79,ombro:.3,largura:1.04,bocal:.024,forma:'stubby',nota:'Corpo baixo e ombros arredondados.'},
  refrigerante_pet:{nome:'PET acinturada',cor:0xc4e8da,custo:2,altura:.95,ombro:.42,largura:1.07,bocal:.028,material:'pet',forma:'pet',nota:'Corpo leve com cintura e reforços na base. Gargalo roscado.'},
  refrigerante_vidro:{nome:'Vidro cinturado retrô',cor:0xc2dbb7,custo:4,altura:.92,ombro:.48,largura:.88,bocal:.023,forma:'retro',nota:'Vidro transparente e corpo curvo, fechado com tampa coroa.'},
  cachaca_reta:{nome:'Garrafa reta de cachaça',cor:0xd9e9e6,custo:3,altura:1.03,ombro:.24,largura:.94,bocal:.027,forma:'reta',nota:'Corpo cilíndrico, ombro alto e vidro claro.'},
  hidromel_esguia:{nome:'Garrafa esguia cor de mel',cor:0xc9a761,custo:3,altura:1.00,ombro:.49,largura:.82,bocal:.026,forma:'esguia',nota:'Ombros suaves e vidro dourado.'},
  whisky_quadrada:{nome:'Garrafa quadrada de uísque',cor:0xd5d4b8,custo:5,altura:.79,ombro:.24,largura:1.16,bocal:.030,forma:'quadrada',nota:'Quatro faces abauladas e fundo espesso; a face frontal recebe o rótulo.'},
  vodca_alta:{nome:'Garrafa alta fosca de vodca',cor:0xd8ecf2,custo:4,altura:1.11,ombro:.24,largura:.84,bocal:.026,material:'fosco',forma:'reta',nota:'Vidro claro acetinado e ombros altos.'},
  gim_botanica:{nome:'Garrafa verde botânica',cor:0x75aba2,custo:5,altura:.91,ombro:.30,largura:1.13,bocal:.029,forma:'botanica',nota:'Vidro esverdeado, corpo achatado, quinas suaves e gargalo curto.'},
});
Object.assign(FECHAMENTOS_VINHO,{
  coroa:{nome:'Tampa coroa',cor:0xb49960,custo:1,tipo:'coroa',nota:'Saia metálica ondulada que abraça a boca da garrafa.'},
  rosca_pet:{nome:'Rosca plástica',cor:0x26838a,custo:1,tipo:'rosca_pet',nota:'Rosca plástica com anel inferior inviolável.'},
  tampa_t:{nome:'Tampa em T',cor:0x594132,custo:3,tipo:'bartop',nota:'Cabeça rígida larga e haste interna; característica de várias garrafas de destilado.'},
  rosca_metal:{nome:'Rosca metálica longa',cor:0xd5d5d2,custo:2,tipo:'rosca',nota:'Saia fina longa com ranhuras para os dedos.'},
});
Object.assign(TACAS_VINHO,{
  tulipa_cerveja:{nome:'Taça tulipa de cerveja',tipo:'tulipa_cerveja',nota:'Pé curto, bojo amplo e borda ligeiramente aberta.'},
  pint:{nome:'Copo pint',tipo:'pint',nota:'Copo alto de serviço com abaulamento acima da metade.'},
  copo_alto:{nome:'Copo alto',tipo:'alto',nota:'Parede reta, base reforçada e espaço para gelo.'},
  dose:{nome:'Copo de dose',tipo:'dose',nota:'Copo pequeno, base grossa e boca livre.'},
  tumbler:{nome:'Copo baixo de uísque',tipo:'tumbler',nota:'Base larga e baixa, com fundo espesso.'},
  copa_balao:{nome:'Copa balão de gim',tipo:'copa',nota:'Bojo em balão e haste alta, com espaço para gelo e guarnição.'},
  calice:{nome:'Cálice de hidromel',tipo:'calice',nota:'Cálice pequeno com pé e taça alta.'},
});
Object.assign(ROTULOS_VINHO,{
  gravura:{nome:'Gravura da oficina',papel:0xe7ded0,tinta:0x213b42,faixa:0x5a776a,nota:'Papel cru com medalhão e linhas de gravura.'},
  faixa:{nome:'Faixa da rota',papel:0xe6ebeb,tinta:0x213640,faixa:0x226570,nota:'Faixa lateral forte de estilo contemporâneo.'},
  sem_rotulo:{nome:'Sem rótulo',papel:0xede9e3,tinta:0x283238,faixa:0x977452,nota:'Deixa o material e a cor da bebida à vista.'},
});

const rotasEmbalagem = {
  vinho:{
    garrafa:['bordalesa','borgonha','renana','transparente','espumante','flet','licor','imperial','bordalesa_fume','renana_verde','borgonha_rosada'],
    fecho:['natural','tecnica','sintetica','rosca','vidro','colmatada','disco','cogumelo','bartop','microgranulada','rosca_cobre','vidro_fume'],
    taca:['bordalesa','borgonha','tulipa','flute','coupe','iso','porto','riesling','bordeaux_grande','sem_haste'],
  },
  cerveja:{garrafa:['cerveja_longneck','cerveja_stubby'],fecho:['coroa'],taca:['tulipa_cerveja','pint','copo_alto']},
  refrigerante:{garrafa:['refrigerante_pet','refrigerante_vidro'],fecho:['rosca_pet','coroa'],taca:['copo_alto','pint']},
  cachaca:{garrafa:['cachaca_reta','licor','transparente'],fecho:['tampa_t','rosca_metal','bartop'],taca:['dose','tumbler']},
  hidromel:{garrafa:['hidromel_esguia','borgonha','licor'],fecho:['tecnica','natural','rosca_metal'],taca:['calice','tulipa','iso']},
  uisque:{garrafa:['whisky_quadrada','flet','licor'],fecho:['tampa_t','bartop','rosca_metal'],taca:['tumbler','dose','iso']},
  vodca:{garrafa:['vodca_alta','imperial','cachaca_reta'],fecho:['rosca_metal','tampa_t','rosca'],taca:['dose','copo_alto','tumbler']},
  gim:{garrafa:['gim_botanica','vodca_alta','transparente'],fecho:['tampa_t','rosca_metal','vidro'],taca:['copa_balao','copo_alto','tumbler']},
  kombucha:{garrafa:['refrigerante_vidro','cerveja_longneck'],fecho:['coroa'],taca:['copo_alto','tulipa_cerveja']},
  cafe:{garrafa:['licor','transparente'],fecho:['rosca_metal','rosca'],taca:['copo_alto','tumbler']},
  mista:{garrafa:['transparente','refrigerante_pet'],fecho:['rosca','rosca_pet'],taca:['copo_alto','tumbler']},
};
const corDaRota = {cerveja:'gravura',refrigerante:'faixa',cachaca:'casa',hidromel:'botanic',uisque:'reserva',vodca:'moderno',gim:'botanic'};
const bocaComprativel = {bordalesa_fume:['natural','tecnica','sintetica','colmatada','disco','microgranulada'],renana_verde:['rosca','rosca_cobre'],borgonha_rosada:['vidro','vidro_fume','natural','tecnica','microgranulada'],refrigerante_pet:['rosca_pet'],refrigerante_vidro:['coroa'],cerveja_longneck:['coroa'],cerveja_stubby:['coroa']};
function escolher(registro,chaves) {
  return Object.fromEntries(chaves.map(chave=>[chave,registro[chave]]));
}
export function opcoesEmbalagem(bebida='vinho', valores={}) {
  const rota=rotasEmbalagem[bebida] ?? rotasEmbalagem.vinho;
  const fechos=bocaComprativel[valores.garrafa];
  return {barril:BARRIS_VINHO,garrafa:escolher(GARRAFAS_VINHO,rota.garrafa),fecho:escolher(FECHAMENTOS_VINHO,fechos ?? rota.fecho),taca:escolher(TACAS_VINHO,rota.taca),rotulo:ROTULOS_VINHO};
}
export function perfilEmbalagem(bebida='vinho', valores={}) {
  const rota=rotasEmbalagem[bebida] ?? rotasEmbalagem.vinho;
  const valido=(lista,valor,padrao=lista[0])=>lista.includes(valor)?valor:padrao;
  const garrafa=valido(rota.garrafa,valores.garrafa);
  const fechos=bocaComprativel[garrafa] ?? rota.fecho;
  const taca=valores.taca ?? valores.copo;
  return {barril:Object.hasOwn(BARRIS_VINHO,valores.barril)?valores.barril:'inox',garrafa,fecho:valido(fechos,valores.fecho),taca:valido(rota.taca,taca),rotulo:Object.hasOwn(ROTULOS_VINHO,valores.rotulo)?valores.rotulo:(corDaRota[bebida] ?? 'casa')};
}
