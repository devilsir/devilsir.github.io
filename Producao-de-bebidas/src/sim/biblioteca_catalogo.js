import { CONTEXTO_BIBLIOTECA,secoesDeContexto } from './biblioteca_contexto.js';
import {DOCS_LAB} from './biblioteca_laboratorio.js';
import {DOCS_BIOSSEGURANCA,REL_BIOSSEGURANCA} from './biblioteca_biosseguranca.js';
import {DOCS_PRODUCAO} from './biblioteca_producao.js';
import {DOCS_OFICINA,REL_OFICINA} from './biblioteca_oficina.js';
import {DOCS_FONTES_GERAIS,FONTES_POR_FICHA,FICHAS_RELACIONADAS,REF_BIB} from './biblioteca_fontes.js';

const fonte=(nome,url,tipo=url.includes('oiv.int')?'método de referência':'fabricante')=>({nome,url,tipo});
const tabela=(cabecalho,linhas)=>({cabecalho,linhas});
const secao=(titulo,texto,tb)=>({titulo,texto,...(tb?{tabela:tb}:{})});
const documento=(id,titulo,resumo,tags,secoes,fontes)=>({id,titulo,resumo,categoria:'documentos',tags,secoes,fontes});
const EC='https://www.lallemandwine.com/en/united-states/products/wine-yeasts/lalvin-ec1118-prise-de-mousse';
const D47='https://www.lallemandwine.com/en/united-states/products/wine-yeasts/lalvin-icv-d47';
const L71='https://www.lallemandwine.com/en/united-states/products/wine-yeasts/lalvin-71b/';
const K1='https://www.lallemandwine.com/en/serbia/products/wine-yeasts/lalvin-v1116/';
const US05='https://fermentis.com/pt-br/produto/safale-us-05/';
const S04='https://fermentis.com/pt-br/product/safale-s-04/';
const W34='https://fermentis.com/pt-br/produto/saflager-w-34-70/';
const ATAGO='https://atago.net/en/atagodirect-index.php?key=ABS42888';
const DMA='https://www.anton-paar.com/br-pt/produtos/detalhes/dma-35/?sku=183057';
const DMA_MANUAL='https://www.anton-paar.com/corp-en/user-login/?document=74277';
const ONE='https://www.nowacreations.com.br/abvaluer-one-equipamento-portatil-para-medicao-de-teor-alcoolico-em-bebidas-ate-6-abv';
const LOW='https://www.nowacreations.com.br/lancamento-abvaluer-low-equipamento-portatil-para-medicao-de-concentracao-alcoolica-em-bebidas-de-baixo-teor-ate-25-abv';
const OIV='https://www.oiv.int/standards/compendium-of-international-methods-of-wine-and-must-analysis';
const OIV2=OIV+'/annex-a-methods-of-analysis-of-wines-and-musts/section-2-physical-analysis';
const OIVALC=REF_BIB.alcool.url;

const DOCS_REFERENCIAS=[
  documento('fichas-leveduras-vinho','Leveduras de vinho: quadro de fichas técnicas oficiais',
    'Compare linhagens comerciais em vinificação e interprete a tolerância alcoólica sem confundir com o teor do lote.',
    ['leveduras','linhagem','cepa','estirpe','vinho','EC-1118','EC 1118','D47','71B','K1-V1116','Saccharomyces','tolerância alcoólica'],
    [secao('Dados declarados por fabricante','Resumo das páginas técnicas vinculadas, com identificação do produto e do parâmetro. Temperatura mínima é a indicação da ficha, não uma faixa operacional completa para todos os mostos. Valores dependem da linhagem e das condições. Compare versão e região: quadros antigos podem divergir das páginas atuais.',
      tabela(['Produto','Temperatura mínima divulgada','Tolerância alcoólica divulgada'],
        [['Lalvin EC1118','10 °C','18% v/v'],['Lalvin ICV D47','15 °C','15% v/v'],['Lalvin 71B','15 °C','14% v/v'],['Lalvin V1116 K1','10 °C','18% v/v']])),
      secao('O que a coluna de álcool não diz','Tolerância não prevê o álcool final nem indica quando uma fermentação terminou. Comparam-se também mosto, temperatura, nutrientes, evolução da densidade e perfil sensorial.'),
      secao('No jogo','Padrão da casa, Aromática, Robusta e Neutra são categorias didáticas. Não correspondem a EC1118, D47, 71B ou K1-V1116. A tabela oficial é referência de leitura, não um conjunto de parâmetros da simulação.')],
    [fonte('Lallemand Wine · EC1118',EC),fonte('Lallemand Wine · ICV D47',D47),fonte('Lallemand Wine · 71B',L71),fonte('Lallemand Wine · V1116',K1)]),
  documento('fichas-leveduras-cerveja','Leveduras de cerveja: fichas de ale e lager',
    'O que comparar entre SafAle US-05, SafAle S-04 e SafLager W-34/70: faixa publicada, aplicação e interpretação da atenuação.',
    ['cerveja','leveduras','ale','lager','US05','US-05','S04','S-04','W3470','W-34/70','atenuação','floculação'],
    [secao('Quadro técnico Fermentis','As faixas são as identificadas como ideais nas páginas do fabricante para esses produtos. Não são uma recomendação genérica para toda cerveja, nem garantem o mesmo resultado em mostos diferentes.',
      tabela(['Produto','Grupo de aplicação','Faixa divulgada','Leitura de perfil'],
        [['SafAle US-05','Ale','18–26 °C','Perfil relativamente neutro'],['SafAle S-04','Ale','18–26 °C','Perfil frutado e floculação alta'],['SafLager W-34/70','Lager','12–18 °C','Aplicação em lager']])),
      secao('Atenuação aparente e floculação','Atenuação aparente descreve a queda de extrato medido com a fermentação, com influência do álcool sobre a densidade. Floculação é a agregação das células em flocos. Não são a mesma coisa: clarificar não prova que a fermentação terminou.')],
    [fonte('Fermentis · SafAle US-05',US05),fonte('Fermentis · SafAle S-04',S04),fonte('Fermentis · SafLager W-34/70',W34)]),
  documento('manual-pal1','Refratômetro de bolso: ficha do ATAGO PAL-1',
    'Use a ficha de um refratômetro de referência para identificar escala, resolução e limites de interpretação do °Brix.',
    ['refratômetro','refratometria','°Brix','Brix','PAL-1','ATAGO','manual','luz','índice de refração','prisma'],
    [secao('Instrumento real de referência','O PAL-1 é um exemplo de modelo comercial. Esta ficha não identifica o modelo da malha 3D do jogo. A faixa da escala não define por si só quais misturas podem ser interpretadas como sacarose.',
      tabela(['Especificação','Valor publicado'],[['Faixa da escala','0,0 a 53,0 °Brix'],['Resolução exibida','0,1 °Brix']])),
      secao('Verificações e leitura','Identifique a amostra, confirme o zero conforme o fabricante, verifique se o prisma está limpo e compare leituras sob condições equivalentes de temperatura. Misturas com álcool: não transforme a leitura aparente em açúcar residual sem método apropriado. Consulte as instruções do modelo exato.')],
    [fonte('ATAGO · ficha PAL-1',ATAGO),fonte('ATAGO · guia PAL-1 em português','https://atago.net/lp/lp_pal-1/br/landing.php'),fonte('OIV · refratometria de mostos',OIV2)]),
  documento('manual-dma35','Densímetro portátil DMA 35: ficha e manual oficial',
    'Entenda a leitura de densidade, o papel da temperatura e por que uma leitura direta não basta para achar o ABV do vinho.',
    ['densímetro','densidade','DMA 35','Anton Paar','manual','tubo oscilante','ABV','picnometria','bolhas'],
    [secao('Ficha do DMA 35','A especificação abaixo é a do modelo de referência do fabricante, não de toda a família DMA e não de um valor deduzido da animação.',
      tabela(['Indicador','Valor publicado'],[['Faixa de densidade','0 a 3 g/cm³'],['Resolução digital de densidade','0,0001 g/cm³'],['Exatidão de densidade declarada','0,001 g/cm³ (condições da ficha)']])),
      secao('Como ler essa medição','Densidade é massa por volume. Registre a temperatura e observe bolhas na célula; ar não é líquido e pode enviesar a leitura. No mosto ou vinho, densidade reflete todos os componentes. O método de referência de ABV da OIV trata o destilado, não presume que vinho bruto seja só água e etanol.'),
      secao('Acesso ao manual','A documentação oficial do fabricante está vinculada abaixo. O download do manual pode exigir conta no site externo.')],
    [fonte('Anton Paar · especificações do DMA 35',DMA),fonte('Anton Paar · manual e segurança (pode pedir cadastro)',DMA_MANUAL),fonte('OIV · teor alcoólico',OIVALC)]),
  documento('manual-abvaluer','ABValuer ONE e LOW: manual, faixa direta e limites',
    'Compare os dois modelos e reconheça quando o resultado mostrado não pode ser lido diretamente.',
    ['ABValuer','ABV','alcoometria','teor alcoólico','manual','limite de medição','kombucha','cerveja'],
    [secao('Faixa direta divulgada pelo fabricante','São dois modelos diferentes. A resolução do visor não estende a faixa de medição. Use o manual correspondente para interpretar a medição real.',
      tabela(['Modelo','Faixa de leitura direta'],[['ABValuer ONE','0,00 a 6,00% ABV'],['ABValuer LOW','0,00 a 2,50% ABV']])),
      secao('Quando parar e conferir','Uma bebida de 11% ABV está fora da faixa direta dos dois. Uma tela virtual com esse número não demonstra que um aparelho físico conseguiria ler a amostra sem um procedimento validado. Se o jogo exibir valor acima da faixa, trate como resultado didático, não como leitura direta certificada.')],
    [fonte('NOWA Creations · Ficha do ABValuer ONE',ONE),fonte('NOWA Creations · ABValuer LOW',LOW),fonte('OIV · método de teor alcoólico',OIVALC)]),
  documento('documentos-oiv-metodos','Compêndio da OIV: escolha do método de análise',
    'Encontre a referência correta antes de comparar Brix, densidade, álcool e acidez de matrizes diferentes.',
    ['OIV','método','documento oficial','norma','mosto','°Brix','densidade','acidez titulável','acidez volátil','ABV'],
    [secao('Qual método responde a qual pergunta','Leia o campo de aplicação e a definição antes de buscar a tabela. Use sempre a mesma unidade e condições para comparar amostras.',
      tabela(['Pergunta','Ponto de partida na OIV'],[['Quão densa é a amostra?','OIV-MA-AS2-01: densidade e densidade relativa'],['Como estimar concentração de açúcar no mosto por refração?','OIV-MA-AS2-02: refratometria de mostos'],['Qual é o teor alcoólico em volume?','OIV-MA-AS312-01: teor alcoólico em volume'],['Qual é o pH?','OIV-MA-AS313-15: medição por eletrodos'],['Como comparar acidez total e volátil?','AS313-01 e AS313-02: são mensurandos diferentes']])),
      secao('No simulador','Uma animação é uma representação. Quando o jogo e o método oficial usam um ponto final, faixa ou instrumento diferentes, anote qual referência você está levando em conta.')],
    [fonte('OIV · Compêndio de Métodos de Análise de Vinhos e Mostos',OIV),fonte('OIV · métodos físicos',OIV2),fonte('OIV · teor alcoólico em volume',OIVALC)]),
  documento('guia-manual-equipamentos-jogo','Manual da vinícola: o que cada máquina faz',
    'Escolha o equipamento antes de executar a etapa: da pesagem e preparo ao controle de qualidade, maturação e envase.',
    ['manual','máquinas','equipamentos','desengaçadeira','balança','fermentador','airlock','envasadora','adega','cromatografia','visores'],
    [secao('Mapa dos equipamentos do jogo','Use esta lista para decidir em qual setor agir. Ela descreve a interação simulada, não substitui instruções ou supervisão para um equipamento real.',
      tabela(['Equipamento ou posto','Função didática','O que observar'],
        [['Balança da cantina','Registrar a massa que entrou','Unidade, tara e matéria-prima disponível'],['Desengaçadeira','Separar bagas do engaço','Saída dos dois fluxos e acionamento pelo operador'],['Fermentador e airlock','Acompanhar o lote e ilustrar saída de gás','Temperatura, fase e tendência das medições; bolha não significa aprovação'],['Estufa e irrigação','Acompanhar ambiente e fornecimento às plantas','Temperatura, disponibilidade de água e status do sistema'],['Frascos e vidrarias de bancada','Preparar, transferir e medir amostras','Rótulo, unidade, menisco e diferença entre aproximar e medir'],['Adega e barril','Representar evolução do lote durante a maturação','Recipiente, tempo e identidade da safra'],['Envasadora','Colocar o produto aprovado na embalagem','Estoque de garrafas, fechamento e lote no rótulo']])),
      secao('O que fazer quando um lote para','Veja a fila de Safras ou a bancada correspondente. Confira primeiro matéria-prima e equipe; depois equipamento, etapa, insumos, capacidade e aprovação. A máquina de outra linha não substitui uma análise pendente.')],
    [fonte('OIV · compêndio de análise para comparar medições reais',OIV)]),
];
const baseDocumental=[...DOCS_PRODUCAO,...DOCS_LAB,...DOCS_BIOSSEGURANCA,...DOCS_OFICINA,...DOCS_REFERENCIAS,...DOCS_FONTES_GERAIS];
const porId=new Map(baseDocumental.map(f=>[f.id,f]));
export const DOCUMENTOS=baseDocumental.map(f=>{
  const contexto=CONTEXTO_BIBLIOTECA[f.id];
  // Prioriza a ficha/método direto e preserva as referências anteriormente publicadas.
  const fontes=new Map();
  for(const ref of [...(FONTES_POR_FICHA[f.id]??[]),...(f.fontes??[]),...(contexto?.fontes??[])]){
    if(ref.url&&!fontes.has(ref.url))fontes.set(ref.url,ref);
  }
  const relacionados=[...new Set([...(FICHAS_RELACIONADAS[f.id]??[]),...(REL_BIOSSEGURANCA[f.id]??[]),...(REL_OFICINA[f.id]??[])])].map(id=>porId.get(id)).filter(Boolean)
    .map(({id,titulo})=>({id,titulo}));
  return {...f,fontes:[...fontes.values()],...(contexto?{secoes:[...(f.secoes??[]),...secoesDeContexto(contexto)]}:{}),...(relacionados.length?{relacionados}:{})};
});
