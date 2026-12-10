import { criarModeloUpstream } from './farmacia_upstream.js';
import { criarModeloDownstream } from './farmacia_downstream.js';
import { criarModeloUtilidades } from './farmacia_utilidades.js';

// Fichas da exposição: função de cada conjunto, não instruções de operação.
export const ZONAS_FARMACIA = [
  { id:'cultivo', nome:'01  Cultivo e fermentação', sub:'UPSTREAM', cor:0x46a389, linhas:3 },
  { id:'purificacao', nome:'02  Colheita e purificação', sub:'DOWNSTREAM', cor:0x57a6c6, linhas:3 },
  { id:'utilidades', nome:'03  Acabamento e utilidades', sub:'SUPORTE À PRODUÇÃO', cor:0xd6a662, linhas:3 },
];

const grupos = [
  ['cultivo', criarModeloUpstream, [
    ['biorreator-industrial','Biorreator industrial de inox','Abrir proteção do corte','Demonstração em corte com camisa térmica, agitador interno e difusor de gás.'],
    ['biorreator-uso-unico','Biorreator de uso único','Abrir porta da bolsa','Bolsa flexível apoiada em um conjunto de suporte e monitoramento.'],
    ['seed-train','Linha de propagação (seed train)','Levantar tampa de inspeção','Tanques menores, de tamanhos crescentes, representam a propagação antes do estágio principal.'],
    ['preparo-meio','Tanque de preparo de meio','Abrir tampa do misturador','Representa a mistura dos componentes do meio antes de seguir para o cultivo.'],
    ['esterilizacao','Estação de esterilização','Abrir câmara e puxar bandeja','A autoclave tem porta metálica. Na demo, o calor é representado no trocador ao lado, não como vapor saindo da câmara.'],
    ['scada','Painel SCADA / CLP e sensores','Abrir gabinete do CLP','Visores e sondas ilustram o monitoramento de pH, oxigênio dissolvido, temperatura, pressão, espuma e densidade óptica.'],
  ]],
  ['purificacao', criarModeloDownstream, [
    ['centrifuga-discos','Centrífuga industrial de discos','Abrir tampa da centrífuga','A tampa superior é de metal, não de vidro. Abra para ver o conjunto de discos em corte.'],
    ['homogeneizador','Homogeneizador de alta pressão','Abrir proteção dos pistões','A tampa de inox abre para o lado e dá acesso à vista didática dos pistões.'],
    ['filtracao-tff','Filtração tangencial (TFF)','Abrir portinha de vidro','A caixa de vidro protege a maquete dos módulos de membrana. Abra a portinha para inspecionar os roletes, os módulos e as conexões.'],
    ['cromatografia-industrial','Cromatografia industrial','Demonstrar atuadores das colunas','Colunas com leitos ilustrativos e um painel integrado representam a separação cromatográfica.'],
    ['cristalizador','Reator de cristalização e precipitação','Abrir tampa de inspeção','Tanque em corte para visualizar a formação de uma fase sólida. Algumas rotas terminam assim; outras não.'],
  ]],
  ['utilidades', criarModeloUtilidades, [
    ['cip-sip','Skid de limpeza e esterilização (CIP/SIP)','Abrir acesso de serviço','Tanques, válvulas e linhas representam limpeza e esterilização internas, sem desmontar os equipamentos.'],
    ['agua-wfi','Sistema de água farmacêutica (WFI)','Abrir armário de inspeção','Representa a preparação e distribuição de água para injetáveis.'],
    ['hvac-hepa','Tratamento de ar HVAC / HEPA','Abrir acesso ao filtro','A unidade ilustra filtragem do ar, recirculação e controle da diferença de pressão em áreas limpas.'],
    ['envase-asseptico','Isolador de envase e sala limpa','Abrir porta lateral do isolador','O vidro frontal com luvas é fixo. A porta lateral abre para inspeção; o isolador representa a separação da área de enchimento.'],
    ['liofilizador-industrial','Liofilizador industrial','Abrir porta e mostrar bandejas','Câmara com bandejas para visualizar o acabamento por liofilização, quando a rota pede um produto seco.'],
  ]],
];

const animacoes = {
  'biorreator-industrial':'Girar agitador e mostrar bolhas',
  'biorreator-uso-unico':'Animar bolsa e painel',
  'seed-train':'Animar indicadores dos tanques',
  'preparo-meio':'Girar pás e mostrar a mistura',
  'esterilizacao':'Mostrar circulação, calor no trocador e indicadores',
  'scada':'Animar supervisão e sondas',
  'centrifuga-discos':'Girar o conjunto de discos',
  'homogeneizador':'Mover os pistões',
  'filtracao-tff':'Animar fluxo e bombas do skid',
  'cromatografia-industrial':'Animar o fluxo nas colunas',
  'cristalizador':'Animar a formação de cristais',
  'cip-sip':'Animar o circuito de serviço',
  'agua-wfi':'Animar o fluxo de água',
  'hvac-hepa':'Girar ventilador e indicar o fluxo',
  'envase-asseptico':'Mover o mecanismo de envase',
  'liofilizador-industrial':'Animar bandejas e indicadores',
};

const referencias = {
  "biorreator-industrial": [
    "Sartorius · Biostat D-DCU",
    "https://www.sartorius.com/en/products/fermentation-bioreactors/stainless-steel-bioreactors/biostat-d-dcu"
  ],
  "biorreator-uso-unico": [
    "Sartorius · Biostat STR",
    "https://www.sartorius.com/en/products/fermentation-bioreactors/single-use-bioreactors/biostat-str"
  ],
  "seed-train": [
    "Sartorius · família Biostat STR",
    "https://www.sartorius.com/en/products/fermentation-bioreactors/single-use-bioreactors/biostat-str"
  ],
  "preparo-meio": [
    "Syntegon · skids de formulação",
    "https://www.syntegon.com/solutions/pharma/pharmaceutical-formulation/"
  ],
  "esterilizacao": [
    "Getinge · esterilizador GSS P",
    "https://www.getinge.com/br/produtos/esterilizador-a-vapor-gss-p/"
  ],
  "scada": [
    "Siemens · painéis SIMATIC",
    "https://www.siemens.com/en-us/products/simatic-hmi/panels/"
  ],
  "centrifuga-discos": [
    "Alfa Laval · Culturefuge",
    "https://www.alfalaval.com/pt/produtos/separacao/separadoras-centrifugas/separadoras/culturefuge/"
  ],
  "homogeneizador": [
    "GEA · Pharma Skid",
    "https://www.gea.com/en/products/homogenizers/skid-mounted-homogenizers/homogenizers-plug-play-pharma-skid/"
  ],
  "filtracao-tff": [
    "Cytiva · ÄKTA readyflux",
    "https://cdn.cytivalifesciences.com/api/public/content/digi-18402-pdf?v=bb0bf1a2#page=1"
  ],
  "cromatografia-industrial": [
    "Cytiva · ÄKTA ready",
    "https://www.cytivalifesciences.com/en/us/products/items/akta-ready-single-use-system-p-05843?selectedProduct=29032038"
  ],
  "cristalizador": [
    "GEA · COMPAcryst",
    "https://www.gea.com/en/products/evaporators-crystallizers/solution-crystallization-plants/evaporation-crystallization-compacryst/"
  ],
  "cip-sip": [
    "GEA · sistemas CIP/SIP",
    "https://www.gea.com/en/products/cleaners-sterilizers/cip-sip/cip-for-pharma/"
  ],
  "agua-wfi": [
    "Syntegon · módulos de água farmacêutica",
    "https://www.syntegon.com/solutions/pharma/pure-media-generation-and-distribution/"
  ],
  "hvac-hepa": [
    "Camfil · carcaças e filtros HEPA",
    "https://www.camfil.com/dfsmedia/baeefe6b74df44be8a2bccfb2c57af8e/25570-source/brochure-life-science-eng-2024#page=4"
  ],
  "envase-asseptico": [
    "Syntegon · linha de envase de frascos",
    "https://www.syntegon.com/solutions/pharma/vial-filling-machines/"
  ],
  "liofilizador-industrial": [
    "Syntegon · liofilizador farmacêutico",
    "https://www.syntegon.com/solutions/pharma/pharmaceutical-lyophilizer/"
  ]
};

export const EQUIPAMENTOS_LINHA_FARMACIA = grupos.flatMap(([zona, criar, itens]) =>
  itens.map(([id,nome,controle,descricao]) => ({id,nome,controle,descricao,zona,animacao:animacoes[id],referencia:referencias[id],criar:()=>criar(id)})));

