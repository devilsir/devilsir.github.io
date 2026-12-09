// Notas de leitura histórica e cultural. Não alteram as fichas técnicas do jogo.
const ref=(nome,url,tipo='institucional',detalhe)=>({nome,url,tipo,detalhe});
const dicio=(palavra)=>ref('Priberam: '+palavra,'https://dicionario.priberam.org/'+encodeURIComponent(palavra),'consulta','Verbete e etimologia.');
const patrimonio=(nome,caminho)=>ref('UNESCO: '+nome,'https://ich.unesco.org/en/RL/'+caminho);
const ensaio=(nome,url,detalhe)=>ref(nome,url,'pesquisa',detalhe);
const notas=(origem,etimologia,cultura,curiosidade,fontes)=>({origem,etimologia,cultura,curiosidade,fontes});
const georgia=ensaio('McGovern e colaboradores: vinho neolítico na Geórgia','https://doi.org/10.1073/pnas.1714728114','Análise dos resíduos cerâmicos e contexto arqueológico.');
const qvevri=patrimonio('tradição georgiana do qvevri','ancient-georgian-traditional-qvevri-wine-making-method-00870');
const raqefet=ensaio('Liu e colaboradores: pilões da caverna de Raqefet','https://archaeology.stanford.edu/publications/fermented-beverage-and-food-storage-13000-y-old-stone-mortars-raqefet-cave-israel','Interpretação arqueológica de três pilões de pedra.');
const jiahu=ensaio('McGovern e colaboradores: bebidas fermentadas em Jiahu','https://doi.org/10.1073/pnas.0407921102','Resíduos químicos interpretados como bebida de arroz, mel e frutas.');
const minas=patrimonio('modos de fazer Queijo Minas Artesanal','traditional-ways-of-making-artisan-minas-cheese-in-minas-gerais-02102');
const kimjang=patrimonio('Kimjang: preparar e partilhar kimchi','kimjang-making-and-sharing-kimchi-in-the-republic-of-korea-00881');
const baguete=patrimonio('saberes e cultura da baguete','artisanal-know-how-and-culture-of-baguette-bread-01883');
const historiaPH=ref('IUPAC: um século de medições de pH','https://media.iupac.org/publications/ci/2010/3202/1_mfcamoes.html');
const iupacPH=ref('IUPAC: recomendações para a medição de pH','https://doi.org/10.1351/pac200274112169');
const originalPH=ensaio('Sørensen e a história da notação pH','https://doi.org/10.1007/s10698-025-09532-6','Estudo histórico das versões publicadas do trabalho de 1909.');
const abbe=ref('Science History Institute: refratômetro de Abbe','https://digital.sciencehistory.org/works/m039k545g','Acervo com descrição dos prismas, do visor e do ajuste da escala.');
const oiv=ref('OIV: tratados e textos fundamentais','https://www.oiv.int/node/39');
const metro=ref('BIPM: Convenção do Metro de 1875','https://www.bipm.org/en/metre-convention');

export const CONTEXTO_BIBLIOTECA = {
  vinho:notas(
    'Na Geórgia, no sul do Cáucaso, resíduos em potes neolíticos sustentam a presença de vinho de uva por volta de 6000–5800 a.C. Isso documenta uma prática naquele lugar; não identifica um inventor nem prova que todo vinho veio de lá.',
    'A palavra vinho deriva do latim vinum. O nome conta a história do vocabulário português, não a origem arqueológica da bebida.',
    'Na tradição georgiana, famílias e comunidades transmitem o uso do qvevri: um recipiente de barro que costuma ficar enterrado. A UNESCO inscreveu esse saber em 2013.',
    'Cerâmica antiga pode conservar vestígios moleculares mesmo depois de o líquido desaparecer. Essa pista não revela, por si só, se a bebida seria classificada como tinto, branco ou rosé hoje.',
    [georgia,dicio('vinho'),qvevri]),
  cerveja:notas(
    'Em Raqefet, no atual Israel, pesquisadores interpretaram resíduos e marcas em pilões de pedra de cerca de 13 mil anos como vestígios de uma bebida fermentada de cereais. Não é uma prova da primeira cerveja do mundo, nem de uma receita igual à atual.',
    'Cerveja vem de formas latinas como cervisia e cerevisia. O Priberam registra mais de uma grafia antiga.',
    'Na Bélgica, fazer, servir e apreciar cerveja envolve comunidades, ocasiões festivas e até usos culinários. É essa prática social que a UNESCO reconhece, não uma receita nacional única.',
    'Os pilões de Raqefet estavam ligados a um contexto natufiano funerário. Para os pesquisadores, a bebida pode ter participado de refeições rituais; não sabemos como ela era servida em outras ocasiões.',
    [raqefet,dicio('cerveja'),patrimonio('cultura cervejeira da Bélgica','beer-culture-in-belgium-01062')]),
  cachaca:notas(
    'A cachaça se desenvolveu no Brasil colonial, ligada à economia açucareira e ao trabalho nos engenhos, inclusive ao de pessoas escravizadas. As narrativas sobre os primeiros alambiques divergem; não há inventor ou episódio inicial demonstrado.',
    'A origem do nome cachaça é discutida. O parentesco com cagaça, termo usado em relatos sobre o fabrico do açúcar, é uma hipótese registrada pela Embrapa, não um fato fechado.',
    'Os saberes de alambique em Minas incluem a contribuição de populações negras. Uma audiência pública da Assembleia de Minas documentou esse debate sobre memória e reconhecimento, dando voz aos detentores dos saberes.',
    'Cachaça e aguardente de cana não funcionam como nomes intercambiáveis em todo rótulo. Cachaça tem identidade brasileira definida nas normas citadas na ficha.',
    [ref('Embrapa: cachaça, história e identidade','https://www.embrapa.br/web/agencia-de-informacao-tecnologica/cultivos/cana-de-acucar/pos-producao/cachaca'),
     ref('ALMG: debate público sobre cachaça artesanal e contribuições do povo negro','https://www.almg.gov.br/comunicacao/noticias/arquivos/Cachacas-do-Vale-do-Piranga-e-de-Pitangui-podem-ganhar-identificacao-geografica/')]),
  hidromel:notas(
    'Vasilhas de Jiahu, na China, preservaram resíduos de uma antiga bebida fermentada do sétimo milênio a.C. com arroz, mel e frutas. É evidência do emprego do mel, mas chamá-la de primeiro hidromel puro iria além dos dados.',
    'Hidromel chegou pelo latim hydromeli, vindo do grego hudrómeli. O nome junta as ideias de água e mel.',
    'Na China antiga, recipientes e bebidas aparecem associados a encontros e rituais. Os pesquisadores tratam os líquidos de Jiahu e os de vasos rituais chineses de épocas posteriores como evidências distintas, não como a mesma tradição inalterada.',
    'A presença de mel não diz qual ingrediente dominava o aroma da bebida antiga. O estudo de Jiahu distingue as pistas de mel e de arroz, e deixa em aberto qual fruta, ou mistura de frutas, estava presente.',
    [jiahu,dicio('hidromel')]),
  'refrigerante-carbonatacao':notas(
    'No século XVIII, Joseph Priestley estudou como dissolver na água o gás que chamava de ar fixo. O trabalho de 1772 é um marco da água gaseificada, anterior aos refrigerantes aromatizados que conhecemos.',
    'Carbonatação indica a ligação com dióxido de carbono, CO₂. Ar fixo era a expressão histórica usada por Priestley; não quer dizer o ar comum preso à água.',
    'A água com gás já existia em nascentes minerais e era apreciada em estâncias europeias. A carbonatação artificial permitiu que uma característica dessas águas aparecesse em outros contextos de consumo.',
    'A pesquisa de Priestley faz a ponte entre cervejaria e refrigerante: ele se interessou pelo gás produzido durante a fermentação de uma cervejaria vizinha. O refrigerante carbonatado, no entanto, não precisa ser fermentado.',
    [ref('Science History Institute: Joseph Priestley','https://www.sciencehistory.org/education/scientific-biographies/joseph-priestley/'),
     ref('Science History Institute: a história do gás na água','https://www.sciencehistory.org/stories/magazine/powerful-effervescence/')]),
  'uisque-vodca-gim':notas(
    'Uísque, vodca e gim resultam de tradições diferentes. A Escócia documenta e protege a categoria Scotch Whisky; isso não significa que todo uísque venha da Escócia, nem resolve disputas sobre as primeiras destilações.',
    'Uísque é a forma aportuguesada do inglês whisky. Whisky e whiskey coexistem como grafias; o texto europeu reconhece ambas. Para vodca e gim, a ficha usa os nomes correntes no português brasileiro.',
    'O nome Scotch Whisky vincula identidade a um território e a uma especificação. Em contraste, gim e vodca, sem outro nome protegido, designam categorias que podem ser fabricadas em diferentes lugares respeitando as normas locais.',
    'No regulamento europeu, single malt descreve a matéria-prima e uma única destilaria. Não equivale a um único barril. E o traço característico do gim é o zimbro, não a passagem por madeira.',
    [dicio('whisky'),ref('Governo britânico: especificações e proteção do Scotch Whisky','https://www.gov.uk/guidance/producing-scotch-whisky'),
     ref('EUR-Lex: categorias de bebidas espirituosas','https://eur-lex.europa.eu/legal-content/pt/TXT/?uri=CELEX%3A32019R0787')]),
  destilacao:notas(
    'A destilação faz parte de uma longa história de aparelhos de separação. A palavra alambique registra circulação de conhecimentos entre línguas; não identifica, por si, o local da primeira destilação.',
    'Alambique passou ao português pelo árabe al-anbīq. O Priberam remete a uma raiz grega, ámbix.',
    'No Brasil, alambiques se ligam à cultura da cachaça. Em laboratório, aparelhos de destilação podem ter outra finalidade: separar ou recuperar componentes para uma análise.',
    'O condensador não é o que produz álcool. O álcool de uma bebida destilada já estava no líquido fermentado; o equipamento ajuda a separar componentes e a recuperar parte do vapor como líquido.',
    [dicio('alambique'),ref('Embrapa: cachaça e técnicas de destilação','https://www.embrapa.br/web/agencia-de-informacao-tecnologica/cultivos/cana-de-acucar/pos-producao/cachaca')]),
  'fermentacao-alcoolica-producao':notas(
    'A fermentação de alimentos é muito anterior à microbiologia. Em 1883, o pesquisador Emil Christian Hansen passou a empregar culturas puras de levedura na cervejaria Carlsberg, um marco de controle industrial, não o início da fermentação.',
    'Fermentação é formada de fermentar mais o sufixo -ção. Fermentar vem de um verbo latino, ligado aos sentidos de fazer fermentar ou levedar.',
    'Bebidas fermentadas aparecem em tradições muito diferentes. Raqefet e Jiahu são exemplos arqueológicos separados, e seus vestígios não autorizam tratar todas as bebidas antigas como versões de uma mesma receita.',
    'A levedura que faz a massa de pão crescer e a usada numa bebida pode pertencer à mesma espécie, mas o que se aproveita no produto é diferente: no pão, o gás ajuda a formar os alvéolos; no vinho, o etanol permanece na bebida.',
    [ref('Carlsberg: Emil Christian Hansen e a cultura de leveduras','https://www.carlsberg.com/en/pioneers/emil-c-hansen'),
     dicio('fermentar'),raqefet,jiahu]),
  'lactica-malolatica':notas(
    'A conservação de vegetais por fermentação tem tradições distintas. O kimjang coreano documenta uma prática comunitária viva; seu registro não estabelece um local ou data únicos para a descoberta da fermentação láctica.',
    'Láctico remete a leite. Malolática junta málico e láctico: o nome descreve a transformação de um ácido no outro, não uma adição de leite ao vinho.',
    'Na Coreia, o kimjang inclui preparar e compartilhar kimchi. O que a UNESCO descreve é também a transmissão de saberes e a cooperação entre famílias, não só o alimento no pote.',
    'Kimchi e vinho podem envolver bactérias lácticas sem usar o mesmo caminho químico dominante. A ficha separa a produção de ácido láctico a partir de açúcares da transformação malolática no vinho.',
    [kimjang]),
  kombucha:notas(
    'A bebida é associada a tradições asiáticas de chá fermentado. As narrativas sobre a primeira kombucha variam; não é possível atribuir com segurança uma data ou um inventor.',
    'Uma hipótese associa o nome a kombu, uma alga, e cha, chá, em japonês. A etimologia permanece incerta, e a bebida fermentada desta ficha não é simplesmente uma infusão de alga kombu.',
    'A kombucha atual circula entre preparo artesanal e produção comercial, com bebidas de perfis variados. Popularidade e tradição não são evidência de benefício médico.',
    'A película visível não contém, sozinha, toda a comunidade da fermentação. Bactérias e leveduras também aparecem na fase líquida, e a composição pode variar entre amostras.',
    [ensaio('Coton e colaboradores: ecologia microbiana da kombucha','https://doi.org/10.1093/femsec/fix048','Discussão sobre a origem do nome e análise de diferentes fases da fermentação.')]),
  laticinios:notas(
    'Conservar e transformar leite tem histórias variadas. O iogurte, o kefir e os queijos não são invenções de um único lugar. Em Minas Gerais, o modo artesanal de fazer queijo se formou por transmissão entre gerações de produtores.',
    'Iogurte chegou ao português por intermédio do inglês yogurt, de origem turca. O nome não determina a origem de todos os leites fermentados.',
    'Em 2024, a UNESCO inscreveu os modos tradicionais de fazer Queijo Minas Artesanal. O registro valoriza os saberes de pequenos produtores e diferenças regionais, em vez de presumir um queijo igual em todo o estado.',
    'Tradicional descreve saberes e costumes; não é um selo automático de inocuidade. No jogo, a mesma preocupação com controle e qualidade vale para leite fermentado e queijo.',
    [dicio('iogurte'),minas]),
  'paes-vegetais':notas(
    'Pães e conservas fermentadas surgiram em muitas cozinhas. A baguete e o kimjang documentam exemplos específicos de ofícios e costumes, não a origem geral do pão ou da fermentação de vegetais.',
    'Baguete designa um pão alongado. Kimjang, por outro lado, é o nome de uma prática coletiva em torno do kimchi, não o nome de uma variedade do vegetal fermentado.',
    'Na França, a baguete reúne ofício de padaria e hábitos de compra e partilha. Na Coreia, preparar e dividir kimchi é uma prática coletiva; o kimjang liga diversos domicílios e gerações.',
    'Os cortes rasos no pão são por vezes chamados de assinatura do padeiro. No kimjang, a preparação admite variações conforme a região e a família; as duas tradições preservam diversidade, não só repetição.',
    [baguete,kimjang]),
  'cafe-extracao':notas(
    'O cafeeiro arábica tem distribuição nativa na África oriental. Esse é um dado botânico e não resolve, sozinho, quando e onde se consolidaram as primeiras práticas de preparar a bebida.',
    'O português café veio do francês, pelo italiano caffè, com antecedentes turco e árabe. A palavra andou mais longe do que o lugar de origem da espécie.',
    'Servir café é um gesto de hospitalidade em tradições bem diferentes. A UNESCO documenta a cultura do café turco e, separadamente, a do café árabe como símbolo de generosidade.',
    'O que chamamos de grão de café é a semente dentro do fruto. O café turco, o coado e o expresso partem de sementes torradas, mas não usam a mesma forma de tirar delas os compostos solúveis.',
    [ref('Kew: origem botânica de Coffea arabica','https://powo.science.kew.org/taxon/747038-1'),
     dicio('café'),patrimonio('cultura do café turco','turkish-coffee-culture-and-tradition-00645'),
     patrimonio('café árabe, símbolo de generosidade','arabic-coffee-02111')]),
  'refratometro-brix':notas(
    'O acervo do Science History Institute guarda um refratômetro clássico de Abbe, com espelho, prismas e visor de escala. Ele ajuda a ligar os aparelhos de bancada atuais a uma tradição de instrumentos ópticos analógicos.',
    'Refratômetro junta refração, a mudança de direção da luz ao passar entre meios, e -metro, que indica medição. A leitura direta do aparelho é óptica; a escala °Brix é uma interpretação calibrada.',
    'A medição da maturação de frutos aproxima o instrumental de laboratório do trabalho de campo. Na vindima, uma leitura só representa a amostra coletada, e não substitui avaliar várias partes do talhão.',
    'No refratômetro clássico, o operador ajustava um visor para localizar a fronteira entre claro e escuro. No digital, o detector e a eletrônica fazem a leitura; a mudança no caminho da luz continua sendo o princípio.',
    [abbe]),
  'phmetro-e-tampoes':notas(
    'Søren P. L. Sørensen apresentou a escala de pH em 1909 no Laboratório Carlsberg. Décadas depois, Arnold Beckman projetou um medidor com eletrodo de vidro para uma demanda da indústria de cítricos da Califórnia.',
    'pH é o nome da escala e pHmetro é o instrumento de leitura. Potencial hidrogeniônico é uma expansão comum em português; a história das letras é mais complexa. A definição atual se refere à atividade dos íons hidrogênio, não ao total de ácido dissolvido.',
    'Cervejaria e citricultura ajudaram a desenvolver medições que hoje são rotineiras em laboratórios, no controle de alimentos e em outras áreas.',
    'O Smithsonian preserva um pHmetro de Beckman. A inscrição EXPANDOMATIC de uma peça do acervo identifica um modelo de 1964, não o primeiro protótipo que ele apresentou em 1935.',
    [historiaPH,originalPH,iupacPH,ref('Smithsonian: pHmetro e o problema dos cítricos','https://www.si.edu/object/ph-meter%3Anmah_332444')]),
  'microscopia-e-contagem':notas(
    'Na Europa do século XVII, as observações de Robert Hooke e Antoni van Leeuwenhoek ajudaram a tornar visível um mundo de estruturas e organismos pequenos demais para o olho sem ampliação. Isso não exige atribuir o microscópio a um inventor único.',
    'Microscópio combina ideias gregas de pequeno e observar. Em Micrographia, Hooke usou a palavra célula para os pequenos compartimentos que via na cortiça.',
    'Há exemplares e réplicas de microscópios de Leeuwenhoek no Smithsonian. Distinguir uma réplica de um original é parte da leitura de um acervo, tanto quanto saber interpretar a imagem ampliada.',
    'Na Câmara de Neubauer, a malha não é só uma régua: a área e a profundidade definem o volume observado. Ampliar a imagem na tela não aumenta o volume de amostra que foi contado.',
    [ref('Smithsonian Libraries: Micrographia e o termo célula','https://www.sil.si.edu/Exhibitions/Science-and-the-Artists-Book/micr.htm'),
     ref('Smithsonian: réplica do microscópio de Leeuwenhoek','https://americanhistory.si.edu/collections/object/nmah_1060587')]),
  'calibracao-verificacao-ajuste':notas(
    'A Convenção do Metro, assinada em 1875, criou uma estrutura de cooperação internacional para medições. Isso ajuda a entender por que comparar resultados entre laboratórios exige referências compartilhadas.',
    'Metrologia é o estudo da medição. No vocabulário metrológico, calibração, verificação e ajuste são termos diferentes, ainda que apareçam como sinônimos na conversa do dia a dia.',
    'Na cultura de laboratório, um número desacompanhado de unidade, método e registro não é tão útil quanto parece. Documentar a medição permite que outra pessoa interprete ou compare o resultado.',
    'Um equipamento pode ser calibrado e ainda apresentar diferença em relação ao padrão. Ajustá-lo é outra ação. No jogo, isso explica por que terminar uma etapa de conferência não corrige automaticamente um aparelho.',
    [metro,ref('BIPM/JCGM: publicações de metrologia e vocabulário','https://www.bipm.org/en/committees/jc/jcgm/publications')]),
  'documentos-oiv-metodos':notas(
    'A organização internacional atual foi estabelecida pelo acordo de 2001. Ela sucedeu o escritório internacional do vinho criado pelo acordo de 1924.',
    'OIV identifica a Organização Internacional da Vinha e do Vinho. Na documentação antiga, o nome do escritório predecessor variava entre os idiomas, mas a sigla também aparece nos documentos de transição.',
    'Métodos comparáveis ajudam produtores e laboratórios de países diferentes a conversar sobre a mesma medição. A existência de uma referência internacional não dispensa conferir a norma que vale para determinado produto e local.',
    'Um compêndio é uma coleção de métodos, não uma receita única. As palavras exatas do título e o tipo de amostra ajudam a evitar medir vinho, mosto ou outra bebida como se todos fossem a mesma matriz.',
    [oiv,ref('OIV: resolução sobre a transição do escritório para a organização','https://www.oiv.int/public/medias/8421/comex-1-2002en.pdf')]),
};

export const CAMPOS_CONTEXTO_BIB = [
  ['origem','Origem e história'],['etimologia','Etimologia'],['cultura','Cultura e costumes'],['curiosidade','Curiosidade'],
];

export function secoesDeContexto(contexto) {
  return CAMPOS_CONTEXTO_BIB.filter(([k])=>contexto?.[k]).map(([k,titulo])=>({titulo,texto:contexto[k],contexto:k}));
}
