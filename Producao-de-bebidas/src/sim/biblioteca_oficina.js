// Fichas somente de texto: a Biblioteca não carrega malhas nem precisa de rede para buscar.
const sec=(titulo,texto)=>({titulo,texto});
const fabricante=([nome,url])=>({nome,url,tipo:'fabricante · referência visual'});
const codex={nome:'Codex Alimentarius · Princípios Gerais de Higiene dos Alimentos (CXC 1-1969)',url:'https://www.fao.org/fao-who-codexalimentarius/codex-texts/all-standards/en/',tipo:'institucional'};
const anvisa={nome:'Anvisa · Cartilha de Boas Práticas para Serviços de Alimentação',url:'https://www.gov.br/anvisa/pt-br/centraisdeconteudo/publicacoes/alimentos/manuais-guias-e-orientacoes/cartilha-boas-praticas-para-servicos-de-alimentacao.pdf',tipo:'institucional'};
const limite='Os controles, movimentos e sinais da maquete são didáticos. Não são instruções de operação, preparo ou comprovação de segurança na vida real.';
const dados=[
  ['padaria-amassadeira','Amassadeira espiral','Padaria','paes-vegetais',['amassadeira','batedeira espiral','sova','glúten'],
    'A espiral dobra a massa enquanto a cuba gira. O trabalho mecânico ajuda a distribuir os ingredientes e desenvolver a rede de glúten em massas de trigo.',
    'Observe a espiral, a cuba e as dobras da massa. Levantar a grade pausa as partes móveis na demonstração. Misturar e fermentar são ações diferentes.',
    ['Ferneto · amassadeira AEF','https://ferneto.com/en/equipments/spiral-mixer-aef/']],
  ['padaria-forno','Forno modular de lastro','Padaria','paes-vegetais',['forno de piso','assadeira','crosta','dourar','pão'],
    'Lastro é a base de assamento. O calor muda a estrutura da massa e favorece o douramento da superfície; o forno não é a máquina que mistura ou divide as porções.',
    'Compare o interior das câmaras, a cor da crosta e a expansão do pão ao longo da animação. A cor é um efeito visual, não uma prova de que um alimento está seguro.',
    ['Salva · forno de pisos Modular','https://www.salva.es/es/hornos-de-panaderia/horno-de-pisos-electrico/horno-de-piso-modular']],
  ['padaria-divisora','Divisora de massa com alavanca','Padaria','paes-vegetais',['divisora de pão','porcionamento','alavanca','disco divisor','massa'],
    'A divisora transforma uma peça maior em porções. Ela não substitui a sova, a fermentação ou o assamento.',
    'A alavanca move o conjunto divisor; a bandeja mostra quando a peça ainda é contínua e quando já está separada em porções.',
    ['Ferneto · divisora manual, catálogo','https://ferneto.com/wp-content/uploads/Pocket-Ferneto.pdf#page=31']],
  ['laticinios-pasteurizador','Pasteurizador de placas','Laticínios','laticinios',['pasteurização','trocador de calor','placas','calor','lácteos'],
    'Placas próximas permitem transferência de calor entre correntes por meio das paredes metálicas, sem que elas necessariamente se misturem. Pasteurizar não é esterilizar nem fermentar.',
    'Siga as tubulações e seus indicadores. As cores distinguem partes do circuito do jogo, não revelam as temperaturas reais nem comprovam o controle de um lote.',
    ['Tetra Pak · Pasteurizador Base D','https://www.tetrapak.com/pt-br/solutions/integrated-solutions-equipment/processing-equipment/pasteurization/tetra-pak-pasteurizer-d-base']],
  ['laticinios-cuba','Cuba de laticínios com pás','Laticínios','laticinios',['cuba láctea','agitador','coalhada','soro','queijo'],
    'Cuba é o recipiente de processo; as pás movimentam seu conteúdo. Na linha de queijo é possível distinguir a coalhada, parte que se agregou, do soro, parte líquida.',
    'Compare a movimentação das pás com a inspeção pela tampa. A agitação ilustrada é diferente da ação da prensa, que trabalha com a coalhada já colocada em moldes.',
    ['Tetra Pak · Fresh Cheese Vat Paddles','https://www.tetrapak.com/pt-br/solutions/integrated-solutions-equipment/processing-equipment/curd-making/Fresh-Cheese-Vat-Paddles']],
  ['laticinios-prensa','Prensa pneumática de queijos','Laticínios','laticinios',['prensagem','pistão','moldes','soro','queijaria'],
    'A prensa aplica força à coalhada dentro do molde, ajudando a consolidar a forma e a expulsar parte do soro. Ela não cria a coalhada nem substitui a maturação.',
    'Observe o movimento dos pistões, a mudança de forma e o recipiente de coleta. A proteção separa a inspeção da demonstração em movimento.',
    ['C. van ’t Riet · prensa pneumática','https://rietdairy.nl/en/products/cheese-press-pneumatic/']],
  ['laticinios-maturacao','Câmara de maturação de queijos','Laticínios','laticinios',['câmara de maturação','queijo curado','afinagem','casca','ventilação'],
    'Maturação é a transformação do queijo ao longo do tempo. O ambiente pode influenciar a casca, o aroma e a textura. Nem todo queijo passa pela mesma cura.',
    'Veja as prateleiras, o ventilador e as diferenças de cor da casca. Passar pelos estados ilustrados não diz se um queijo real está pronto.',
    ['Plevnik · armário de maturação de queijos','https://www.plevnik.eu/product/cabinet-for-cheese-ripening-ozs-720-1420/']],
  ['laticinios-envase','Envasadora rotativa de laticínios','Laticínios','laticinios',['envase lácteo','carrossel','dosadora','seladora','iogurte','kefir','leite fermentado'],
    'Um carrossel transporta os recipientes entre estações de dosagem e fechamento. Envasar e selar são ações diferentes de produzir a bebida ou o iogurte.',
    'Siga um copo no carrossel: vazio, cheio e selado aparecem como estados visuais diferentes. Compare o carrossel com a esteira de potes das conservas.',
    ['PackLine · envasadora e seladora rotativa','https://www.packline.com/machine.php?aType=2&cType=1&lang=EN&mID=11&sType=1']],
  ['lavadora-vegetais','Lavadora de vegetais com cesto','Conservas','paes-vegetais',['lavagem de hortaliças','cesto','cuba','pepino','resíduos'],
    'A lavagem ajuda a remover sujeira e resíduos visíveis. Lavar não é sinônimo de desinfetar, processar ou fermentar.',
    'Veja a cuba, o cesto com vegetais inteiros e o retorno ilustrado da água. A bandeja ao lado mostra a diferença entre vegetais inteiros e cortados.',
    ['Sormac · lavadora espiral SW-50','https://sormac.com/en-int/machines/spiral-washer-sw50']],
  ['envase-conservas','Envasadora de conservas em potes','Conservas','paes-vegetais',['envase de picles','potes de vidro','tolva','esteira','chucrute','vegetais fermentados'],
    'A tolva reúne o produto antes do dosador, e a esteira leva os potes ao cabeçote. A máquina coloca o produto na embalagem; não é responsável pela conservação em si.',
    'Compare a chegada do pote vazio, a parada sob o bico e o enchimento. Um pote cheio no jogo não demonstra vedação, estabilidade ou segurança do alimento.',
    ['Bajaj Processpack · Pickle/Paste Filler, p. 7','https://www.bajajmachines.com/wp-content/uploads/2024/02/Semi-Automatic-Packaging-brochure-100MD-April-2022.pdf#page=7']],
  ['macerador-licores','Macerador de frutas para licores','Licores','maceracao-licores',['maceração','infusão','extração','jabuticaba','amora','acerola','jambu'],
    'Na maceração, compostos da fruta ou de outra planta passam para o líquido em contato com ela. Extração não significa que microrganismos produziram álcool nessa etapa.',
    'Abra a inspeção para localizar a fruta e o líquido. A cor mostra um aspecto da extração, mas não mede teor alcoólico nem substitui uma análise.',
    ['Artinox · tanques de maceração','https://artinox.md/en/industries/winemaking/maceration-tanks']],
  ['filtro-licores','Filtro de placas para licores','Licores','maceracao-licores',['filtração','clarificação','lâminas filtrantes','turbidez','placas','partículas suspensas'],
    'Um filtro de placas pode reter partículas de um líquido. Claridade visual e pureza não são a mesma coisa: substâncias dissolvidas podem continuar presentes.',
    'Compare os dois visores e reconheça as placas, os trilhos e a bandeja coletora. Ao contrário do pasteurizador de placas, aqui a ideia central é separar partículas.',
    ['Padovan · filtro de placas Master','https://www.padovan.com/en/prodotto/master-filtro-a-piastre-per-vino/']],
  ['envase-licores','Envasadora de bancada para licores','Licores','maceracao-licores',['garrafa','engarrafadora','bico de enchimento','nível de líquido','frasco'],
    'A envasadora de bancada coloca a bebida na garrafa; o nível revela o enchimento, não a composição. Rótulo e identificação do lote têm funções diferentes da dosagem.',
    'Siga o braço articulado e a amostra que sobe na garrafa. Compare o bico individual com o carrossel da envasadora láctea.',
    ['Tenco · Enolmatic','https://www.tenco.it/en/macchina/enolmatic_/']],
  ['padaria-montagem','Bancada fria de sanduíches','Padaria','paes-vegetais',['bancada refrigerada','cubas frias','sanduíche natural','montagem','pão','queijo','picles'],
    'Montagem reúne ingredientes que já tiveram tratamentos diferentes. Pão assado, queijo e picles têm histórias de produção distintas; montar não reinicia uma fermentação.',
    'Veja as cubas de recheio, a superfície de montagem e a bandeja de saída. Refrigeração e separação de ingredientes são ideias representadas, não uma garantia de segurança.',null],
];

const zoneamento={
  id:'oficina-zoneamento-limpeza',titulo:'Zoneamento e fluxo na Oficina de Fermentados',categoria:'tecnicas',locais:['Fábrica de alimentos'],
  resumo:'Entenda como os trajetos de matéria-prima, produto pronto, utensílios usados e resíduos podem causar ou evitar contaminação cruzada.',
  tags:['zoneamento','fluxo limpo e sujo','Oficina de Fermentados','contaminação cruzada','higienização','alergênicos','resíduos','padaria','laticínios','conservas','licores','Casa de Limpeza'],
  secoes:[
    sec('De onde vem o risco?','Se um utensílio usado ou um recipiente de matéria-prima atravessa a área de alimentos prontos, pode transferir sujeira, microrganismos ou resíduos de ingredientes. A contaminação pode ocorrer mesmo quando o alimento parece normal.'),
    sec('Observe os quatro setores','Padaria, laticínios, conservas e licores não usam os mesmos equipamentos nem terminam na mesma embalagem. Compare a entrada de vegetais com a saída de potes e a área refrigerada de montagem de sanduíches. Separar fluxos é diferente de simplesmente pintar áreas com cores distintas.'),
    sec('Limpar, desinfetar e controlar não são a mesma coisa','Limpeza remove resíduos e sujeira. Desinfecção reduz microrganismos para a finalidade prevista. Nenhuma luz de status ou cena limpa no jogo comprova os resultados de um procedimento real. Placas, identificação e registros ajudam a explicar por que o fluxo importa.'),
  ],fontes:[codex,anvisa],
};
const casa={
  id:'casa-de-limpeza',titulo:'Casa de Limpeza: para que serve?',categoria:'tecnicas',locais:['Fábrica de alimentos'],
  resumo:'Visite o anexo de apoio da Oficina para entender por que a guarda de materiais de limpeza não fica no caminho dos alimentos.',
  tags:['Casa de Limpeza','prédio independente','apoio','lavagem','armazenamento de utensílios','materiais de limpeza','resíduos','zoneamento','Oficina de Fermentados'],
  secoes:[
    sec('Apoio, não nova fábrica','No jogo, a Casa de Limpeza é um prédio independente no extremo leste, com entrada pelo passeio principal. Não é uma loja, não produz alimentos e não tem estoque nem economia independentes. Ela dá acesso à gestão de limpeza já existente.'),
    sec('Veja o que não deve dividir espaço','Há uma estação de mãos, uma cuba para utensílios e um espaço separado de armazenamento. Utensílios limpos, objetos que voltaram do trabalho, materiais de limpeza e alimentos têm funções distintas. Usar as mesmas áreas de guarda aumenta o risco de trocas, contato indevido e contaminação.'),
    sec('Compare com a oficina','A Oficina continua com seu próprio espaço de apoio e lavagem. Compare o papel da limpeza em cada lugar e o que não deve seguir pelo caminho do produto pronto. O cenário é uma maquete da organização do trabalho: não oferece instruções para preparar saneantes, tratar resíduos ou operar instalações reais.'),
  ],fontes:[anvisa,codex],
};

export const DOCS_OFICINA=[
  ...dados.map(([id,titulo,setor,,tags,resumo,visual,ref])=>({
    id:'oficina-'+id,titulo,categoria:'tecnicas',locais:['Fábrica de alimentos'],
    resumo,tags:['Oficina de Fermentados',setor,'equipamento',...tags],
    secoes:[sec('O que faz e o que não faz',resumo),sec('O que observar no jogo',visual),sec('Limites da maquete',limite)],
    fontes:ref?[fabricante(ref)]:[anvisa],
  })),zoneamento,casa,
];
const grupos=chave=>dados.filter(d=>d[3]===chave).map(d=>'oficina-'+d[0]);
export const REL_OFICINA={
  ...Object.fromEntries(dados.map(([id,,,tema])=>['oficina-'+id,[tema,...grupos(tema).filter(s=>s!=='oficina-'+id),'oficina-zoneamento-limpeza']])),
  'laticinios':grupos('laticinios'),
  'paes-vegetais':grupos('paes-vegetais'),
  'maceracao-licores':grupos('maceracao-licores'),
  'oficina-zoneamento-limpeza':['casa-de-limpeza','boas-praticas','oficina-lavadora-vegetais','oficina-padaria-montagem'],
  'casa-de-limpeza':['oficina-zoneamento-limpeza','boas-praticas','oficina-lavadora-vegetais'],
  'guia-manual-equipamentos-jogo':['oficina-zoneamento-limpeza','casa-de-limpeza'],
};
