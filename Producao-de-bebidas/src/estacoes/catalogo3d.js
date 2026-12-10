// Catálogo centralizado de todos os modelos 3D do simulador para visualização, inspeção e edição rápida.
// Cada entrada referencia exatamente o arquivo-fonte e função construtora, com controles interativos de estado.
import * as THREE from '../../vendor/three.module.js';
import { grupo, aoAtualizar, atualizarArvore, piso, cilindro, tanque, valvula, bomba, agitador, queimador } from '../render/kit.js';
import { malha } from '../render/temas.js';
import { plantaCana, canavial, videira, vinhedo, plantaCevada, cevada, colmeiaLangstroth, florCampo, apiario, arbustoZimbro, zimbral, plantaLupulo, plantaAgave, mudaFrutifera } from './campo.js';
import { moenda, moinho, desengacadeira, prensa, balanca, decantador, trocador, airlock, barris, tambor, estufa, alambique, coluna, carbonatador } from './maquinas.js';
import { montarEnvasadoraCantina } from './maquinas/destilacao_envase.js';
import { bequer, erlenmeyer, balaoFundoRedondo, balaoVolumetrico, proveta, tuboEnsaio, buretaVidro, pipeta, condensadorLiebig, frascoDrechsel, vidroRelogio, funilVidro, pisseta, suporteUniversal, chapaAgitadora, mantaAquecimento, peixinhoMagnetico, espatula, balancaAnalitica, phmetroBancada, refratometroBancada } from './vidrarias.js';
import {
  kitasato, funilSeparacao, cristalizador, vialAmostra, dessecador, tuboNessler,
  colunaVigreux, condensadorAllihn, cubaCromatografica, tuboCultura,
  tripeTelaAmianto, cadinhoPorcelana, funilBuchner, escovaLimpeza, pincaMetalica, pincaMadeira, filtroPapel, borrachaVacuo,
  bicoBunsen, fornoMufla, estufaSecagem, rotaevaporador, aparelhoPontoFusao, capelaExaustao, condutivimetro, bombaVacuo, centrifuga, cromatografoGCMS,
} from './vidrarias_simoens.js';
import { frascoReagenteSolido, sacoInsumo, tigelaBotanicos, frascoReagenteLiquido, bombonaLiquido, cilindroGas, plumaGasosa } from './reagentes.js';
import { montarRefratometro } from './lab/instrumentos_basicos.js';
import { montarAcidezVolatil, montarPicnometro, montarABValuer } from './lab/instrumentos_analise.js';
import { torretaTomadas } from './lab/bancada.js';
import { estacaoDescarte } from './lab/expansao_lab.js';
import { ESCALA_NEUBAUER_MM, camaraNeubauer3D, microscopioOptico3D, espectrometroEDX, estacaoLevedura3D, celulasLevedura3D } from './micro_espectro.js';
import { LISTA_CEPAS, CONTAMINANTES, elementosEDXParaAmostra } from '../sim/leveduras.js';

import { CATEGORIAS_JOGO, MODELOS_FIXOS_JOGO, carregarModelosDoCampus, LINKS_CAMPUS } from './catalogo_jogo_campus.js';
import { MODELOS_ANIMACOES_JOGO } from './catalogo_jogo_animacoes.js';
import { MODELOS_LIVROS_JOGO } from './catalogo_jogo_livros.js';

import { MODELOS_PRODUTOS_JOGO } from './catalogo_jogo_produtos.js';
import { MODELOS_PERSONAGENS_JOGO } from './catalogo_jogo_personagens.js';

import { MODELOS_OFICINA } from './catalogo_oficina.js';
import { MODELOS_LIMPEZA } from './catalogo_limpeza.js';
import { MODELOS_HORTA_JOGO } from './catalogo_jogo_horta.js';

export const CATEGORIAS_CATALOGO = [
  { id: 'todos', nome: 'Todos', icone: '🧊' },
  { id: 'plantas', nome: 'Plantas & Mudas', icone: '🌱' },
  { id: 'equipamentos', nome: 'Equipamentos', icone: '⚙' },
  { id: 'vidrarias', nome: 'Laboratório e vidrarias', icone: '🧪' },
  { id: 'reagentes', nome: 'Reagentes (S/L/G)', icone: '⚗' },
  { id: 'limpeza', nome: 'Limpeza', icone: '🧹' },
  ...CATEGORIAS_JOGO.filter(({ id }) => id !== 'jogo-lab'),
];

/** Cria estado mock completo dos instrumentos e controlador Lab3D para pré-visualização no catálogo. */
function mockLab(st) {
  return {
    inst: {
      refrat: {
        escala: [0, 32],
        offset: 0,
        nitido: true,
        tampaAberta: !!st.tampaAberta,
        foco: st.foco ?? 0.5,
        prisma: { gotas: st.comGota ? 2 : 0, conteudo: 'amostra', residuo: false },
      },
      av: {
        s: { gerador: 220, borbulhador: 10, conectado: true, destiladoML: st.destilado ?? 95, torneiraVapor: st.purga ? 'aberta' : 'fechada', aquecendo: !!st.aquecendo },
      },
      picno: {
        ultimaMassa: 48.2415,
        s: { T: 20.0, estado: 'seco', mp: 23.12, mH2O: 48.04, ma: 47.18, conteudo: { tipo: 'amostra' }, bolha: !!st.bolha, tampa: true, destilado: st.destilado ? { completado: true } : null },
      },
      abv: {
        ligado: !!st.ligado,
        ar: !!st.ar,
        tAr: 60,
        aquecimentoMin: 5,
        acoplado: st.acoplado !== false,
        vertical: true,
        calOK: { 0: true, 0.2: true, 0.5: true, 1: true, 2: true },
        frasco: { tipo: 'amostra', antiespuma: !st.espuma, espuma: !!st.espuma },
        visor: () => ({ valor: st.ligado ? '0.52' : '', linha2: 'Sensor: 540  T: 21.4 C' }),
      },
    },
    lab: { amostra: () => null },
    motor: { anim: { t: 0 } },
  };
}

function mockLab3D() {
  return {
    st: {
      segurando: null, balPortaEsq: false, balPortaDir: false, balPortaTopo: false, balNoPrato: 'picnometro', picnoLocal: 'balanca',
      balPes: { fl: 0.5, fr: 0.5, rl: 0.5, rr: 0.5 },
      balTara: 0, barquinhaSolido: null, refratPipT: 0, refratChaveT: 0, mdFervendoT: 0, abvBatfoamT: 0, abvPinoIdx: -1, abvPinoT: 0,
    },
    som: { tocar() {} },
    registrarAlvo() {},
    registrarCorpoMesa(o) { return o; },
    emitirParticulas() {},
    emitirRespingo() {},
    pressionarBotao() {},
    agitarBalanca() {},
    desnivelBalanca: () => ({ dx: 0, dz: 0, mag: 0, desnivelada: false }),
    ajustarPeBalanca: () => 0.5,
    nivelarBalanca() {},
    notificar() {},
    leituraBalanca: () => ({ valor: 48.2415, texto: '48.2415 g', estavel: true, portaAberta: false, tarada: false }),
  };
}

export const CATALOGO_MODELOS = [
  // ===================== PLANTAS, MUDAS E FASES DE CRESCIMENTO =====================
  {
    id: 'planta-cana',
    nome: 'Cana-de-açúcar (3 variedades + fases)',
    categoria: 'plantas',
    tags: ['cana', 'muda', 'tolete', 'perfilhamento', 'crescimento', 'maturacao', 'saccharum', 'colmo', 'roxa', 'caiana', 'pendao'],
    arquivo: 'src/estacoes/campo/cana.js → plantaCana()',
    descricao: 'Touceira de Saccharum spp. com crescimento contínuo sem saltos, tolete enraizado, bainhas foliares abraçadas ao colmo, 3 variedades brasileiras (RB 867515, Cana Roxa e Caiana listrada), pendão floral e balanço ao vento.',
    padrao: { fase: 0.92, variedade: 'media', pendao: false, vento: 1, cortado: false, queimada: false },
    controles: [
      { id: 'fase', tipo: 'slider', label: 'Fase fenológica (0 = muda/tolete → 1 = madura)', min: 0.05, max: 1, passo: 0.01 },
      { id: 'variedade', tipo: 'escolha', label: 'Variedade / Cor do colmo', opcoes: [['media', 'RB 867515'], ['roxa', 'Cana Roxa'], ['caiana', 'Caiana listrada']] },
      { id: 'vento', tipo: 'slider', label: 'Brisa / vento', min: 0, max: 2, passo: 0.1 },
      { id: 'pendao', tipo: 'toggle', label: 'Pendão floral (flecha)' },
      { id: 'cortado', tipo: 'toggle', label: 'Cortado (soqueira)' },
      { id: 'queimada', tipo: 'toggle', label: 'Queimada (colmo chamuscado)' },
    ],
    criar: (st) => plantaCana({ getFase: () => st.fase, getVariedade: () => st.variedade, getPendao: () => st.pendao, getVento: () => st.vento, getCortado: () => st.cortado, getQueimada: () => st.queimada }),
  },
  {
    id: 'canavial',
    nome: 'Canavial (3 talhões + viveiro de mudas)',
    categoria: 'plantas',
    tags: ['cana', 'campo', 'talhao', 'viveiro', 'mudas', 'cachaca'],
    arquivo: 'src/estacoes/campo/cana.js → canavial()',
    descricao: 'Cena agrícola completa com 3 talhões em sulcos, brisa animada, 3 variedades e viveiro frontal comparando as 4 fases fenológicas.',
    padrao: { mat: 0.85, variedade: 'media', cortado: false, queimada: false },
    controles: [
      { id: 'mat', tipo: 'slider', label: 'Maturação dos talhões', min: 0, max: 1, passo: 0.05 },
      { id: 'variedade', tipo: 'escolha', label: 'Variedade', opcoes: [['media', 'RB 867515'], ['roxa', 'Cana Roxa'], ['caiana', 'Caiana']] },
      { id: 'cortado', tipo: 'toggle', label: 'Cortar talhão 2' },
      { id: 'queimada', tipo: 'toggle', label: 'Queimada no talhão 2' },
    ],
    criar: (st) => canavial({ getMaturacao: (i) => Math.max(0, Math.min(1, st.mat + (i - 1) * 0.12)), getVariedade: () => st.variedade, getCortado: (i) => i === 1 && st.cortado, getQueimada: (i) => i === 1 && st.queimada }),
  },
  {
    id: 'videira',
    nome: 'Videira Vitis vinifera (4 cultivares + BBCH)',
    categoria: 'plantas',
    tags: ['uva', 'videira', 'vinho', 'muda', 'bbch', 'floracao', 'veraison', 'cacho', 'botrytis', 'merlot', 'chardonnay', 'niagara'],
    arquivo: 'src/estacoes/campo/vinhedo.js → videira()',
    descricao: 'Videira em espaldeira com muda enxertada tutorada, folhas 3D lobadas em pecíolos reais, gavinhas espirais, 4 cultivares (Merlot, Chardonnay, Pinot Rosé e Niágara), pintor baga-a-baga e balanço ao vento.',
    padrao: { fase: 0.95, cultivar: 'merlot', podridao: 0, vento: 1, colhido: false, velha: false },
    controles: [
      { id: 'fase', tipo: 'slider', label: 'Estágio BBCH (0 = muda → 1 = colheita)', min: 0.05, max: 1, passo: 0.01 },
      { id: 'cultivar', tipo: 'escolha', label: 'Cultivar de uva', opcoes: [['merlot', 'Merlot'], ['chardonnay', 'Chardonnay'], ['rose', 'Pinot Rosé'], ['niagara', 'Niágara']] },
      { id: 'podridao', tipo: 'slider', label: 'Podridão cinzenta (Botrytis)', min: 0, max: 1, passo: 0.1 },
      { id: 'vento', tipo: 'slider', label: 'Brisa / vento', min: 0, max: 2, passo: 0.1 },
      { id: 'colhido', tipo: 'toggle', label: 'Cachos colhidos' },
    ],
    criar: (st) => videira({ getFase: () => st.fase, getCultivar: () => st.cultivar, getTinta: () => st.cultivar !== 'chardonnay', getPodridao: () => st.podridao, getVento: () => st.vento, getColhido: () => st.colhido, velha: st.velha }),
  },
  {
    id: 'vinhedo',
    nome: 'Vinhedo (3 parcelas + viveiro BBCH)',
    categoria: 'plantas',
    tags: ['vinhedo', 'uva', 'espaldeira', 'vinho', 'parcelas'],
    arquivo: 'src/estacoes/campo/vinhedo.js → vinhedo()',
    descricao: 'Vinhedo em espaldeira com sarmentos verticais reais, parcela velha (35 anos), jovem (6 anos), baixada úmida, 4 cultivares e canteiro BBCH.',
    padrao: { mat: 0.9, cultivar: 'merlot', podridao: 0.25 },
    controles: [
      { id: 'mat', tipo: 'slider', label: 'Maturação (pintor/véraison)', min: 0, max: 1, passo: 0.05 },
      { id: 'cultivar', tipo: 'escolha', label: 'Cultivar', opcoes: [['merlot', 'Merlot'], ['chardonnay', 'Chardonnay'], ['rose', 'Rosé'], ['niagara', 'Niágara']] },
      { id: 'podridao', tipo: 'slider', label: 'Podridão na baixada úmida', min: 0, max: 0.6, passo: 0.05 },
    ],
    criar: (st) => vinhedo({ getMaturacao: () => st.mat, getCultivar: () => st.cultivar, getTinta: () => st.cultivar !== 'chardonnay', getPodridao: (i) => (i === 2 ? st.podridao : 0) }),
  },
  {
    id: 'planta-cevada',
    nome: 'Cevada & Cereais (2 fil. / 6 fil. / Trigo)',
    categoria: 'plantas',
    tags: ['cevada', 'trigo', 'muda', 'plantula', 'zadoks', 'espiga', 'aristas', 'cerveja', 'hordeum', 'triticum'],
    arquivo: 'src/estacoes/campo/cevada.js → plantaCevada()',
    descricao: 'Touceira de cereais cervejeiros (Cevada 2 fileiras, 6 fileiras ou Trigo) com plântula em coleóptilo (GS 10), nós, folha bandeira, espiga com ráquis central + aristas e balanço ao vento.',
    padrao: { cresc: 0.95, especie: 'cevada2', vento: 1, colhido: false },
    controles: [
      { id: 'cresc', tipo: 'slider', label: 'Ciclo Zadoks (0 = plântula → 1 = madura)', min: 0.05, max: 1, passo: 0.01 },
      { id: 'especie', tipo: 'escolha', label: 'Espécie / Tipo de espiga', opcoes: [['cevada2', 'Cevada 2 fil.'], ['cevada6', 'Cevada 6 fil.'], ['trigo', 'Trigo']] },
      { id: 'vento', tipo: 'slider', label: 'Brisa / vento', min: 0, max: 2, passo: 0.1 },
      { id: 'colhido', tipo: 'toggle', label: 'Colhida (restolho)' },
    ],
    criar: (st) => plantaCevada({ getCrescimento: () => st.cresc, getEspecie: () => st.especie, getVento: () => st.vento, getColhido: () => st.colhido }),
  },
  {
    id: 'campo-cevada',
    nome: 'Campo de cevada (840 plantas + onda de vento)',
    categoria: 'plantas',
    tags: ['cevada', 'campo', 'cerveja', 'espigas', 'aristas', 'vento'],
    arquivo: 'src/estacoes/campo/cevada.js → cevada()',
    descricao: 'Parcela de 10 m² com 840 plantas instanciadas com onda de vento animada, acoplamento exato colmo-espiga e canteiro comparativo Zadoks.',
    padrao: { cresc: 0.95, especie: 'cevada2', colhido: false },
    controles: [
      { id: 'cresc', tipo: 'slider', label: 'Crescimento / maturação', min: 0.05, max: 1, passo: 0.02 },
      { id: 'especie', tipo: 'escolha', label: 'Cereal', opcoes: [['cevada2', 'Cevada 2 fil.'], ['cevada6', 'Cevada 6 fil.'], ['trigo', 'Trigo']] },
      { id: 'colhido', tipo: 'toggle', label: 'Parcela colhida' },
    ],
    criar: (st) => cevada({ getMaturacao: () => Math.max(0, (st.cresc - 0.5) * 2), getCrescimento: () => st.cresc, getEspecie: () => st.especie, getColhido: () => st.colhido }),
  },
  {
    id: 'planta-lupulo',
    nome: 'Lúpulo (Humulus lupulus · trepadeira e cones)',
    categoria: 'plantas',
    tags: ['lupulo', 'humulus', 'cerveja', 'trepadeira', 'muda', 'cone', 'lupulina', 'cascade', 'citra', 'hallertau'],
    arquivo: 'src/estacoes/campo/especies_extras.js → plantaLupulo()',
    descricao: 'Lúpulo cervejeiro em corda de coco com muda de rizoma, trepadeira helicoidal horária, folhas 3-lobadas em pecíolos, burrs florais, cones em escamas com lupulina e 3 cultivares.',
    padrao: { fase: 0.95, variedade: 'cascade', vento: 1, colhido: false },
    controles: [
      { id: 'fase', tipo: 'slider', label: 'Ciclo (0 = muda/rizoma → 1 = cones maduros)', min: 0.06, max: 1, passo: 0.01 },
      { id: 'variedade', tipo: 'escolha', label: 'Cultivar de lúpulo', opcoes: [['cascade', 'Cascade'], ['hallertau', 'Hallertau'], ['citra', 'Citra']] },
      { id: 'vento', tipo: 'slider', label: 'Brisa / vento', min: 0, max: 2, passo: 0.1 },
      { id: 'colhido', tipo: 'toggle', label: 'Cones colhidos' },
    ],
    criar: (st) => plantaLupulo({ getFase: () => st.fase, getVariedade: () => st.variedade, getVento: () => st.vento, getColhido: () => st.colhido }),
  },
  {
    id: 'planta-agave',
    nome: 'Agave (Tequilana / Espadín / Variegata)',
    categoria: 'plantas',
    tags: ['agave', 'tequila', 'mezcal', 'muda', 'hijuelo', 'pina', 'suculenta', 'destilado', 'quiote'],
    arquivo: 'src/estacoes/campo/especies_extras.js → plantaAgave()',
    descricao: 'Roseta suculenta em espiral Fibonacci com folhas côncavas carnudas e espinho apical, fases de muda (hijuelo) à planta adulta, piña jimada e haste floral (quiote).',
    padrao: { fase: 0.95, variedade: 'azul', jimado: false, quiote: false, vento: 0.8 },
    controles: [
      { id: 'fase', tipo: 'slider', label: 'Crescimento (0 = muda hijuelo → 1 = adulta)', min: 0.08, max: 1, passo: 0.01 },
      { id: 'variedade', tipo: 'escolha', label: 'Espécie de agave', opcoes: [['azul', 'Agave Azul'], ['espadin', 'Espadín'], ['variegata', 'Variegata']] },
      { id: 'jimado', tipo: 'toggle', label: 'Piña jimada (colhida)' },
      { id: 'quiote', tipo: 'toggle', label: 'Haste floral (Quiote)' },
    ],
    criar: (st) => plantaAgave({ getFase: () => st.fase, getVariedade: () => st.variedade, getJimado: () => st.jimado, getQuiote: () => st.quiote, getVento: () => st.vento }),
  },
  {
    id: 'muda-frutifera',
    nome: 'Frutífera & Muda (Macieira / Laranjeira / Limoeiro)',
    categoria: 'plantas',
    tags: ['muda', 'arvore', 'maca', 'macieira', 'sidra', 'laranja', 'laranjeira', 'limao', 'limoeiro', 'citros', 'frutifera'],
    arquivo: 'src/estacoes/campo/especies_extras.js → mudaFrutifera()',
    descricao: 'Muda tutorada com bambu e fitilhos evoluindo para copa ramificada com floração de 5 pétalas e frutos pendurados (Maçã Gala p/ sidra, Laranja Pêra e Limão Siciliano).',
    padrao: { fase: 0.95, especie: 'maca', vento: 1, colhido: false },
    controles: [
      { id: 'fase', tipo: 'slider', label: 'Ciclo (0 = muda tutorada → 0,55 flor → 1 fruto)', min: 0.08, max: 1, passo: 0.01 },
      { id: 'especie', tipo: 'escolha', label: 'Espécie frutífera', opcoes: [['maca', 'Macieira (Sidra)'], ['laranja', 'Laranjeira'], ['limao', 'Limoeiro']] },
      { id: 'vento', tipo: 'slider', label: 'Brisa / vento', min: 0, max: 2, passo: 0.1 },
      { id: 'colhido', tipo: 'toggle', label: 'Frutos colhidos' },
    ],
    criar: (st) => mudaFrutifera({ getFase: () => st.fase, getEspecie: () => st.especie, getVento: () => st.vento, getColhido: () => st.colhido }),
  },
  {
    id: 'colmeia-langstroth',
    nome: 'Colmeia Langstroth & abelhas',
    categoria: 'plantas',
    tags: ['apiario', 'colmeia', 'abelha', 'mel', 'hidromel', 'langstroth', 'favo'],
    arquivo: 'src/estacoes/campo/apiario_zimbro.js → colmeiaLangstroth()',
    descricao: 'Colmeia Langstroth com cavalete, alvado, ninho, melgueiras com quadros de favo de mel (visíveis em corte), tampa metálica e enxame de abelhas com asas batendo.',
    padrao: { florada: true, cheia: true },
    controles: [
      { id: 'florada', tipo: 'toggle', label: 'Florada ativa (voo das abelhas)' },
      { id: 'cheia', tipo: 'toggle', label: '2ª melgueira cheia' },
    ],
    criar: (st) => colmeiaLangstroth({ getFlorada: () => st.florada, getMelgueiraCheia: () => st.cheia }),
  },
  {
    id: 'flor-campo',
    nome: 'Flores melíferas (4 espécies · broto → flor)',
    categoria: 'plantas',
    tags: ['flor', 'florada', 'muda', 'broto', 'mel', 'hidromel', 'camomila', 'girassol', 'lavanda', 'laranjeira'],
    arquivo: 'src/estacoes/campo/apiario_zimbro.js → florCampo()',
    descricao: 'Planta melífera em 4 espécies (Camomila, Girassol, Lavanda e Flor de Laranjeira) com folhas presas ao caule curvo, cálice verde, pétalas articuladas na base e balanço ao vento.',
    padrao: { cresc: 1.0, especie: 'camomila', vento: 1 },
    controles: [
      { id: 'cresc', tipo: 'slider', label: 'Desenvolvimento (muda → botão → flor aberta)', min: 0.1, max: 1, passo: 0.02 },
      { id: 'especie', tipo: 'escolha', label: 'Espécie melífera', opcoes: [['camomila', 'Camomila'], ['girassol', 'Girassol'], ['lavanda', 'Lavanda'], ['laranjeira', 'Laranjeira']] },
      { id: 'vento', tipo: 'slider', label: 'Brisa / vento', min: 0, max: 2, passo: 0.1 },
    ],
    criar: (st) => florCampo({ getCrescimento: () => st.cresc, getEspecie: () => st.especie, getVento: () => st.vento }),
  },
  {
    id: 'apiario',
    nome: 'Apiário completo (4 colmeias + prado 4 espécies)',
    categoria: 'plantas',
    tags: ['apiario', 'mel', 'hidromel', 'flores', 'campo'],
    arquivo: 'src/estacoes/campo/apiario_zimbro.js → apiario()',
    descricao: 'Conjunto de 4 colmeias Langstroth com abelhas animadas e prado melífero misto (Camomila, Girassol, Lavanda e Flor de Laranjeira).',
    padrao: { florada: true, cheia: true },
    controles: [
      { id: 'florada', tipo: 'toggle', label: 'Florada ativa' },
      { id: 'cheia', tipo: 'toggle', label: 'Melgueiras cheias' },
    ],
    criar: (st) => apiario({ getFlorada: () => st.florada, getMelgueiraCheia: () => st.cheia }),
  },
  {
    id: 'arbusto-zimbro',
    nome: 'Zimbro (Juniperus communis · 3 variedades)',
    categoria: 'plantas',
    tags: ['zimbro', 'gim', 'gin', 'muda', 'galbula', 'bagas', 'conifera', 'botanico', 'alpino'],
    arquivo: 'src/estacoes/campo/apiario_zimbro.js → arbustoZimbro()',
    descricao: 'Conífera ramificada com ramos lenhosos curvos, leques aciculares 3D, muda juvenil diferenciada, gálbulas verdes e azuis presas diretamente nos galhos (sem flutuar) e 3 variedades.',
    padrao: { cresc: 1.0, variedade: 'comum', vento: 1, colhido: false },
    controles: [
      { id: 'cresc', tipo: 'slider', label: 'Crescimento (0,18 = muda → 1 = adulto)', min: 0.15, max: 1, passo: 0.02 },
      { id: 'variedade', tipo: 'escolha', label: 'Variedade', opcoes: [['comum', 'Comum'], ['alpino', 'Alpino Azul'], ['dourado', 'Dourado']] },
      { id: 'vento', tipo: 'slider', label: 'Brisa / vento', min: 0, max: 2, passo: 0.1 },
      { id: 'colhido', tipo: 'toggle', label: 'Bagas maduras colhidas' },
    ],
    criar: (st) => arbustoZimbro({ getCrescimento: () => st.cresc, getVariedade: () => st.variedade, getVento: () => st.vento, getColhido: () => st.colhido }),
  },
  {
    id: 'zimbral',
    nome: 'Zimbral completo (6 arbustos + 3 mudas)',
    categoria: 'plantas',
    tags: ['zimbro', 'zimbral', 'campo', 'gim', 'mudas'],
    arquivo: 'src/estacoes/campo/apiario_zimbro.js → zimbral()',
    descricao: 'Campo de 6 arbustos adultos variados de Juniperus communis acompanhados de 3 mudas em diferentes estágios.',
    padrao: { colhido: false },
    controles: [{ id: 'colhido', tipo: 'toggle', label: 'Bagas colhidas' }],
    criar: (st) => zimbral({ getColhido: () => st.colhido }),
  },

  // ===================== EQUIPAMENTOS INDUSTRIAIS =====================
  {
    id: 'tanque-sanitario',
    nome: 'Tanque sanitário / Fermentador cônico',
    categoria: 'equipamentos',
    tags: ['tanque', 'fermentador', 'inox', 'dorna', 'visor', 'boca de visita'],
    arquivo: 'src/render/kit/equipamentos.js → tanque()',
    descricao: 'Tanque sanitário em aço inox com boca de visita, cordões de solda, visor de nível graduado, pés com sapatas e opção de fundo cônico.',
    padrao: { nivel: 0.72, conico: true },
    controles: [{ id: 'nivel', tipo: 'slider', label: 'Nível do líquido', min: 0, max: 1, passo: 0.05 }],
    criar: (st) => tanque({ nome: 'Tanque', raio: 0.62, altura: 1.5, conico: st.conico, getNivel: () => st.nivel, getCor: () => 0xd9a848 }),
  },
  {
    id: 'bomba-centrifuga',
    nome: 'Bomba centrífuga sanitária',
    categoria: 'equipamentos',
    tags: ['bomba', 'motor', 'voluta', 'rotor', 'inox'],
    arquivo: 'src/render/kit/equipamentos.js → bomba()',
    descricao: 'Bomba centrífuga com motor aletado, caixa de ligação, voluta em inox (rotor interno visível em corte) e LED de operação.',
    padrao: { ligada: true },
    controles: [{ id: 'ligada', tipo: 'toggle', label: 'Motor ligado' }],
    criar: (st) => bomba({ getLigada: () => st.ligada, getVazao: () => (st.ligada ? 0.8 : 0) }),
  },
  {
    id: 'valvula-esfera',
    nome: 'Válvula de esfera flangeada',
    categoria: 'equipamentos',
    tags: ['valvula', 'latao', 'registro', 'tubulacao'],
    arquivo: 'src/render/kit/equipamentos.js → valvula()',
    descricao: 'Válvula de esfera em latão com flanges de conexão, alavanca isolada animada e indicador de estado.',
    padrao: { aberta: true },
    controles: [{ id: 'aberta', tipo: 'toggle', label: 'Válvula aberta' }],
    criar: (st) => {
      const v = valvula({ getAberta: () => st.aberta, escala: 2.2 });
      v.position.y = 0.25;
      return v;
    },
  },
  {
    id: 'agitador',
    nome: 'Agitador motoredutor (pás inclinadas)',
    categoria: 'equipamentos',
    tags: ['agitador', 'turbina', 'misturador', 'motor'],
    arquivo: 'src/render/kit/equipamentos.js → agitador()',
    descricao: 'Motoredutor superior com flange, eixo inox e turbina de 3 pás inclinadas.',
    padrao: { ligado: true },
    controles: [{ id: 'ligado', tipo: 'toggle', label: 'Girando' }],
    criar: (st) => {
      const a = agitador({ getLigado: () => st.ligado, comprimento: 1.2, raioPa: 0.34 });
      a.position.y = 0.65;
      return a;
    },
  },
  {
    id: 'queimador',
    nome: 'Queimador a gás bicorona',
    categoria: 'equipamentos',
    tags: ['queimador', 'fogo', 'chama', 'aquecimento', 'latao'],
    arquivo: 'src/render/kit/equipamentos.js → queimador()',
    descricao: 'Queimador industrial de dupla coroa com chamas azuladas/alaranjadas moduladas pela potência.',
    padrao: { potencia: 0.8 },
    controles: [{ id: 'potencia', tipo: 'slider', label: 'Potência da chama', min: 0, max: 1, passo: 0.05 }],
    criar: (st) => {
      const q = queimador({ getPotencia: () => st.potencia, raio: 0.5 });
      q.position.y = 0.06;
      return q;
    },
  },
  {
    id: 'moenda',
    nome: 'Moenda de cana (3 rolos)',
    categoria: 'equipamentos',
    tags: ['moenda', 'cana', 'cachaca', 'rolos', 'volante', 'bagaco', 'engenho'],
    arquivo: 'src/estacoes/maquinas/recepcao_preparo.js → moenda()',
    descricao: 'Moenda triangular de 3 rolos ranhurados com volante raiado, protetor amarelo de correia, colmos segmentados, peneira cônica e bagaço.',
    padrao: { ligada: true, alim: true },
    controles: [
      { id: 'ligada', tipo: 'toggle', label: 'Motor ligado' },
      { id: 'alim', tipo: 'toggle', label: 'Alimentando colmos' },
    ],
    criar: (st) => moenda({ getLigada: () => st.ligada, getAlimentando: () => st.alim }),
  },
  {
    id: 'moinho',
    nome: 'Moinho de malte (2 rolos)',
    categoria: 'equipamentos',
    tags: ['moinho', 'malte', 'cevada', 'cerveja', 'uisque', 'rolos'],
    arquivo: 'src/estacoes/maquinas/recepcao_preparo.js → moinho()',
    descricao: 'Moinho de 2 rolos em inox com tremonha, manípulos de folga em latão, balde coletor e saco de malte.',
    padrao: { ligado: true, gap: 1.0 },
    controles: [
      { id: 'ligado', tipo: 'toggle', label: 'Motor ligado' },
      { id: 'gap', tipo: 'slider', label: 'Folga entre rolos', min: 0.5, max: 1.6, passo: 0.05 },
    ],
    criar: (st) => moinho({ getLigado: () => st.ligado, getGap: () => st.gap }),
  },
  {
    id: 'desengacadeira',
    nome: 'Desengaçadeira-esmagadora',
    categoria: 'equipamentos',
    tags: ['desengacadeira', 'uva', 'vinho', 'engaco', 'cantina'],
    arquivo: 'src/estacoes/maquinas/recepcao_preparo.js → desengacadeira()',
    descricao: 'Desengaçadeira inox com tremonha de uvas, cilindro perfurado, batedores helicoidais e calha de descarte de engaço.',
    padrao: { ligada: true },
    controles: [{ id: 'ligada', tipo: 'toggle', label: 'Motor ligado' }],
    criar: (st) => desengacadeira({ getLigada: () => st.ligada }),
  },
  {
    id: 'prensa',
    nome: 'Prensa de cesto de carvalho',
    categoria: 'equipamentos',
    tags: ['prensa', 'cesto', 'vinho', 'bagaco', 'carvalho', 'fuso'],
    arquivo: 'src/estacoes/maquinas/recepcao_preparo.js → prensa()',
    descricao: 'Prensa vertical com cesto de aduelas de carvalho cintado em ferro, catraca, fuso central e bica de drenagem de mosto.',
    padrao: { curso: 0.45, ativa: true },
    controles: [
      { id: 'curso', tipo: 'slider', label: 'Curso de prensagem', min: 0, max: 1, passo: 0.05 },
      { id: 'ativa', tipo: 'toggle', label: 'Escoamento de mosto' },
    ],
    criar: (st) => prensa({ getCurso: () => st.curso, getAtiva: () => st.ativa }),
  },
  {
    id: 'balanca-plat',
    nome: 'Balança de plataforma industrial',
    categoria: 'equipamentos',
    tags: ['balanca', 'pesagem', 'recepcao', 'caixas', 'frutas', 'uvas', 'macas', 'citricos', 'cana', 'sacos'],
    arquivo: 'src/estacoes/maquinas/recepcao_preparo.js → balanca()',
    descricao: 'Plataforma inox antiderrapante com células de carga, indicador digital e caixas vazadas com frutas esculpidas (uvas, maçãs, laranjas/limões), feixes de cana ou sacos de insumo.',
    padrao: { kg: 680, carga: 'frutas' },
    controles: [
      { id: 'kg', tipo: 'slider', label: 'Carga (kg)', min: 0, max: 800, passo: 50 },
      {
        id: 'carga',
        tipo: 'escolha',
        label: 'Matéria-prima pesada',
        opcoes: [
          ['frutas', 'Frutas variadas'],
          ['uvas', 'Uvas tintas'],
          ['uvas_brancas', 'Uvas brancas'],
          ['macas', 'Maçãs (Sidra)'],
          ['citricos', 'Laranjas & Limões'],
          ['cana', 'Feixes de Cana'],
          ['sacos', 'Sacos (Malte/Açúcar)'],
        ],
      },
    ],
    criar: (st) => balanca({ getKg: () => st.kg, getCarga: () => st.carga }),
  },
  {
    id: 'decantador',
    nome: 'Decantador de caldo (chicanas + peneira)',
    categoria: 'equipamentos',
    tags: ['decantador', 'caldo', 'cana', 'cachaca', 'peneira', 'chicanas'],
    arquivo: 'src/estacoes/maquinas/recepcao_preparo.js → decantador()',
    descricao: 'Caixa decantadora inox com peneira inclinada de entrada, 3 chicanas alternadas e camada de lodo sedimentado.',
    padrao: { nivel: 0.8, turb: 25 },
    controles: [
      { id: 'nivel', tipo: 'slider', label: 'Nível do caldo', min: 0, max: 1, passo: 0.05 },
      { id: 'turb', tipo: 'slider', label: 'Turbidez residual (%)', min: 5, max: 95, passo: 5 },
    ],
    criar: (st) => decantador({ getNivel: () => st.nivel, getCor: () => 0xb4a846, getTurbidez: () => st.turb }),
  },
  {
    id: 'trocador',
    nome: 'Trocador de calor a placas',
    categoria: 'equipamentos',
    tags: ['trocador', 'placas', 'resfriamento', 'cerveja', 'chiller'],
    arquivo: 'src/estacoes/maquinas/termica_fermentacao.js → trocador()',
    descricao: 'Trocador sanitário com 18 placas corrugadas, 4 tirantes roscados com porcas de latão e bocais quente/frio flangeados.',
    padrao: { ativo: true },
    controles: [{ id: 'ativo', tipo: 'toggle', label: 'Fluxo ativo' }],
    criar: (st) => trocador({ getAtivo: () => st.ativo, getTq: () => 95, getTs: () => 20 }),
  },
  {
    id: 'airlock',
    nome: 'Airlock (válvula hidráulica)',
    categoria: 'equipamentos',
    tags: ['airlock', 'fermentacao', 'co2', 'borbulhamento'],
    arquivo: 'src/estacoes/maquinas/termica_fermentacao.js → airlock()',
    descricao: 'Válvula hidráulica de 3 peças com rolha, selo de água, sino pulsante e bolhas de CO₂.',
    padrao: { taxa: 0.8 },
    controles: [{ id: 'taxa', tipo: 'slider', label: 'Taxa de CO₂', min: 0, max: 1, passo: 0.05 }],
    criar: (st) => {
      const a = airlock({ getTaxa: () => st.taxa });
      a.scale.setScalar(2.8);
      return a;
    },
  },
  {
    id: 'barris',
    nome: 'Tonéis / Barris de carvalho',
    categoria: 'equipamentos',
    tags: ['barril', 'tonel', 'carvalho', 'envelhecimento', 'adega', 'cachaca', 'vinho', 'uisque'],
    arquivo: 'src/estacoes/maquinas/termica_fermentacao.js → barris()',
    descricao: 'Bateria de 3 barris de carvalho com bojo arqueado, 6 arcos de ferro, batoque de cortiça e torneira de prova.',
    padrao: { nivel: 0.9 },
    controles: [{ id: 'nivel', tipo: 'slider', label: 'Enchimento (visível no corte)', min: 0, max: 1, passo: 0.1 }],
    criar: (st) => barris({ n: 3, getNivel: () => st.nivel }),
  },
  {
    id: 'tambor',
    nome: 'Tambor rotativo de germinação',
    categoria: 'equipamentos',
    tags: ['tambor', 'maltagem', 'germinacao', 'cevada', 'cerveja', 'uisque'],
    arquivo: 'src/estacoes/maquinas/termica_fermentacao.js → tambor()',
    descricao: 'Tambor de maltagem sobre roletes trunnion com aletas internas de revolvimento e duto de ventilação.',
    padrao: { girando: true },
    controles: [{ id: 'girando', tipo: 'toggle', label: 'Girando' }],
    criar: (st) => tambor({ getGirando: () => st.girando }),
  },
  {
    id: 'estufa',
    nome: 'Estufa de secagem de malte (kilning)',
    categoria: 'equipamentos',
    tags: ['estufa', 'kilning', 'maltagem', 'secagem', 'calor', 'vapor'],
    arquivo: 'src/estacoes/maquinas/termica_fermentacao.js → estufa()',
    descricao: 'Câmara de secagem em alvenaria com piso perfurado, cama de malte, queimador inferior, chaminé e pluma de ar quente.',
    padrao: { aq: true, temp: 72 },
    controles: [
      { id: 'aq', tipo: 'toggle', label: 'Ar quente ligado' },
      { id: 'temp', tipo: 'slider', label: 'Temperatura (°C)', min: 40, max: 110, passo: 2 },
    ],
    criar: (st) => estufa({ getAquecendo: () => st.aq, getTemp: () => st.temp }),
  },
  {
    id: 'alambique',
    nome: 'Alambique de cobre martelado (tradicional)',
    categoria: 'equipamentos',
    tags: ['alambique', 'cobre', 'martelado', 'cachaca', 'destilacao', 'fornalha', 'serpentina', 'parroquet'],
    arquivo: 'src/estacoes/maquinas/destilacao_envase.js → alambique(cobre)',
    descricao: 'Alambique artesanal brasileiro em cobre martelado sobre fornalha de tijolos com chaminé, rebites, manômetro + termômetro analógicos, condensador inox e mesa do parroquet.',
    padrao: { nivel: 0.7, pot: 0.8, fervendo: true, agua: true },
    controles: [
      { id: 'nivel', tipo: 'slider', label: 'Nível do vinho na caldeira', min: 0.1, max: 1, passo: 0.05 },
      { id: 'pot', tipo: 'slider', label: 'Fogo na fornalha', min: 0, max: 1, passo: 0.05 },
      { id: 'fervendo', tipo: 'toggle', label: 'Destilação em curso' },
    ],
    criar: (st) => alambique({
      estilo: 'cobre',
      getNivel: () => st.nivel, getCor: () => 0xd0b052, getPotencia: () => st.pot, getFervendo: () => st.fervendo,
      getVazao: () => (st.fervendo ? 0.5 : 0), getDestino: () => 'Coração', getTemp: () => (st.fervendo ? 88.5 : 26),
      getAbvSaida: () => 48.2, getAguaCond: () => st.agua,
      receptores: [{ nome: 'Cabeça', cap: 5, get: () => ({ volL: 1.5 }) }, { nome: 'Coração', cap: 30, get: () => ({ volL: 18 }) }, { nome: 'Cauda', cap: 10, get: () => ({ volL: 2 }) }],
    }),
  },
  {
    id: 'alambique-inox',
    nome: 'Alambique Sanitário em Aço Inox 316L',
    categoria: 'equipamentos',
    tags: ['alambique', 'inox', 'sanitario', 'vapor', 'destilacao'],
    arquivo: 'src/estacoes/maquinas/destilacao_envase.js → alambique(inox)',
    descricao: 'Alambique industrial em aço inox escovado 316L com camisa de vapor, 4 pés sanitários, válvula de vapor, manômetro/termômetro analógicos e manifold inox.',
    padrao: { nivel: 0.72, pot: 0.8, fervendo: true, agua: true },
    controles: [{ id: 'fervendo', tipo: 'toggle', label: 'Destilação em curso' }],
    criar: (st) => alambique({
      estilo: 'inox',
      getNivel: () => st.nivel, getCor: () => 0xd0b052, getPotencia: () => st.pot, getFervendo: () => st.fervendo,
      getVazao: () => (st.fervendo ? 0.5 : 0), getDestino: () => 'Coração', getTemp: () => (st.fervendo ? 85.2 : 25),
      getAbvSaida: () => 52.0, getAguaCond: () => st.agua,
      receptores: [{ nome: 'Cabeça', cap: 5, get: () => ({ volL: 1.4 }) }, { nome: 'Coração', cap: 30, get: () => ({ volL: 19 }) }, { nome: 'Cauda', cap: 10, get: () => ({ volL: 2 }) }],
    }),
  },
  {
    id: 'alambique-hibrido',
    nome: 'Alambique Híbrido (Cobre + Coluna de Pratos)',
    categoria: 'equipamentos',
    tags: ['alambique', 'hibrido', 'cobre', 'coluna', 'pratos', 'deflegmador', 'gim', 'cachaca'],
    arquivo: 'src/estacoes/maquinas/destilacao_envase.js → alambique(hibrido)',
    descricao: 'Caldeira de cobre martelado combinada a coluna retificadora de 4 pratos com visores circulares de vidro, deflegmador e serpentina de cobre.',
    padrao: { nivel: 0.72, pot: 0.85, fervendo: true, agua: true },
    controles: [{ id: 'fervendo', tipo: 'toggle', label: 'Destilação em curso' }],
    criar: (st) => alambique({
      estilo: 'hibrido',
      getNivel: () => st.nivel, getCor: () => 0xd0b052, getPotencia: () => st.pot, getFervendo: () => st.fervendo,
      getVazao: () => (st.fervendo ? 0.55 : 0), getDestino: () => 'Coração', getTemp: () => (st.fervendo ? 81.4 : 25),
      getAbvSaida: () => 78.5, getAguaCond: () => st.agua,
      receptores: [{ nome: 'Cabeça', cap: 5, get: () => ({ volL: 1.5 }) }, { nome: 'Coração', cap: 30, get: () => ({ volL: 17 }) }, { nome: 'Cauda', cap: 10, get: () => ({ volL: 1.8 }) }],
    }),
  },
  {
    id: 'alambique-escoces',
    nome: 'Pot Still Escocês (Cobre Polido + Worm Tub)',
    categoria: 'equipamentos',
    tags: ['alambique', 'pot still', 'escoces', 'uisque', 'whisky', 'cobre', 'worm tub'],
    arquivo: 'src/estacoes/maquinas/destilacao_envase.js → alambique(escoces)',
    descricao: 'Alambique escocês de pescoço alto em cobre polido com lyne arm e condensador worm tub tradicional em aduelas de carvalho cintadas.',
    padrao: { nivel: 0.7, pot: 0.8, fervendo: true, agua: true },
    controles: [{ id: 'fervendo', tipo: 'toggle', label: 'Destilação em curso' }],
    criar: (st) => alambique({
      estilo: 'escoces',
      getNivel: () => st.nivel, getCor: () => 0xc4953a, getPotencia: () => st.pot, getFervendo: () => st.fervendo,
      getVazao: () => (st.fervendo ? 0.5 : 0), getDestino: () => 'Coração', getTemp: () => (st.fervendo ? 87.2 : 25),
      getAbvSaida: () => 68.0, getAguaCond: () => st.agua,
      receptores: [{ nome: 'Foreshots', cap: 5, get: () => ({ volL: 1.2 }) }, { nome: 'Heart', cap: 30, get: () => ({ volL: 16 }) }, { nome: 'Feints', cap: 10, get: () => ({ volL: 2.5 }) }],
    }),
  },
  {
    id: 'alambique-vidro',
    nome: 'Alambique Piloto de Vidro Borossilicato + Cobre',
    categoria: 'equipamentos',
    tags: ['alambique', 'vidro', 'borossilicato', 'piloto', 'laboratorio', 'cobre'],
    arquivo: 'src/estacoes/maquinas/destilacao_envase.js → alambique(vidro)',
    descricao: 'Alambique didático/piloto com caldeira de vidro borossilicato em manta aquecedora, capitel de cobre e condensador transparente com serpentina visível.',
    padrao: { nivel: 0.72, pot: 0.75, fervendo: true, agua: true },
    controles: [{ id: 'fervendo', tipo: 'toggle', label: 'Ebulição visível' }],
    criar: (st) => alambique({
      estilo: 'vidro',
      getNivel: () => st.nivel, getCor: () => 0xd9a848, getPotencia: () => st.pot, getFervendo: () => st.fervendo,
      getVazao: () => (st.fervendo ? 0.5 : 0), getDestino: () => 'Coração', getTemp: () => (st.fervendo ? 84.5 : 24),
      getAbvSaida: () => 56.0, getAguaCond: () => st.agua,
      receptores: [{ nome: 'Cabeça', cap: 5, get: () => ({ volL: 1.0 }) }, { nome: 'Coração', cap: 30, get: () => ({ volL: 14 }) }, { nome: 'Cauda', cap: 10, get: () => ({ volL: 1.5 }) }],
    }),
  },
  {
    id: 'coluna',
    nome: 'Coluna de retificação + cesto botânicos',
    categoria: 'equipamentos',
    tags: ['coluna', 'retificacao', 'pratos', 'deflegmador', 'vodca', 'gim', 'destilacao', 'vidro'],
    arquivo: 'src/estacoes/maquinas/destilacao_envase.js → coluna()',
    descricao: 'Coluna de vidro borossilicato com tirantes inox, pratos borbulhadores de cobre, gaxetas azuis, cesto de zimbro/botânicos e deflegmador multitubular.',
    padrao: { pot: 0.85, fervendo: true },
    controles: [
      { id: 'pot', tipo: 'slider', label: 'Potência térmica', min: 0, max: 1, passo: 0.05 },
      { id: 'fervendo', tipo: 'toggle', label: 'Vapor e refluxo ativos' },
    ],
    criar: (st) => coluna({
      getNivel: () => 0.72,
      getCor: () => 0xe6d6a6,
      getPotencia: () => st.pot,
      getFervendo: () => st.fervendo,
      getTempTopo: () => (st.fervendo ? 78.8 : 25),
      getAbvSaida: () => 74.5,
      getVazao: () => (st.fervendo ? 0.6 : 0),
      cesto: true,
      getCesto: () => 160,
      pratos: 5,
    }),
  },
  {
    id: 'carbonatador',
    nome: 'Carbonatador + Cilindro de CO₂',
    categoria: 'equipamentos',
    tags: ['carbonatador', 'co2', 'gas', 'refrigerante', 'pressao', 'cilindro'],
    arquivo: 'src/estacoes/maquinas/destilacao_envase.js → carbonatador()',
    descricao: 'Vaso de pressão ASME em inox com pedra difusora, bolhas de CO₂ e cilindro de gás alimentício com regulador de 2 manômetros.',
    padrao: { co2: true, p: 3.2, nivel: 0.78 },
    controles: [
      { id: 'co2', tipo: 'toggle', label: 'Injeção de CO₂ ativa' },
      { id: 'p', tipo: 'slider', label: 'Pressão (atm)', min: 0, max: 5.5, passo: 0.1 },
      { id: 'nivel', tipo: 'slider', label: 'Nível da bebida', min: 0.1, max: 1, passo: 0.05 },
    ],
    criar: (st) => carbonatador({ getPressao: () => st.p, getTemp: () => 4.0, getCO2On: () => st.co2, getNivel: () => st.nivel, getCor: () => 0xeb9b28 }),
  },
  {
    id: 'envasadora',
    aliases: ['jogo-cena-envasadora-da-cantina'],
    nome: 'Envasadora da cantina',
    categoria: 'jogo-producao',
    tags: ['envasadora', 'esteira', 'garrafa', 'envase', 'tampador', 'rotuladora', 'cantina', 'modo jogo'],
    arquivo: 'src/estacoes/maquinas/destilacao_envase.js → montarEnvasadoraCantina()',
    descricao: 'A própria linha da cantina no modo jogo. A esteira transporta as garrafas pelas etapas de enchimento, fechamento e rotulagem.',
    padrao: { ligada: true, contagem: 48 },
    controles: [
      { id: 'ligada', tipo: 'toggle', label: 'Linha em operação' },
      { id: 'contagem', tipo: 'slider', label: 'Garrafas no visor', min: 0, max: 120, passo: 1 },
    ],
    rotulador: true,
    criar: (st) => montarEnvasadoraCantina({ getLigada: () => st.ligada, getContagem: () => st.contagem, getRotulo: () => st.rotulo }),
  },

  // ===================== VIDRARIAS E INSTRUMENTOS DE LABORATÓRIO (SiMoEns) =====================
  {
    id: 'vid-bequer',
    nome: 'Béquer graduado (SiMoEns)',
    categoria: 'vidrarias',
    tags: ['bequer', 'vidraria', 'simoens', 'borossilicato', 'peixinho', 'agitacao'],
    arquivo: 'src/estacoes/vidrarias.js → bequer()',
    descricao: 'Béquer de borossilicato com borda enrolada, escala graduada em arcos, peixinho magnético PTFE, redemoinho e ebulição/vapor.',
    padrao: { nivel: 0.65, agita: true, ferve: false },
    controles: [
      { id: 'nivel', tipo: 'slider', label: 'Volume de líquido', min: 0, max: 0.9, passo: 0.05 },
      { id: 'agita', tipo: 'toggle', label: 'Agitação magnética' },
      { id: 'ferve', tipo: 'toggle', label: 'Ebulição e vapor' },
    ],
    criar: (st) => bequer({ escala: 2.2, getNivel: () => st.nivel, getCor: () => 0x60a5fa, getAgita: () => st.agita, getFervendo: () => st.ferve, comPeixinho: true }),
  },
  {
    id: 'vid-erlenmeyer',
    nome: 'Erlenmeyer 250 mL (SiMoEns)',
    categoria: 'vidrarias',
    tags: ['erlenmeyer', 'vidraria', 'simoens', 'titulacao', 'peixinho', 'agitacao', 'aquecimento'],
    arquivo: 'src/estacoes/vidrarias.js → erlenmeyer()',
    descricao: 'Frasco cônico graduado com peixinho magnético, vórtice 3D SiMoEns, aquecimento (bolhas + vapor) e viragem de fenolftaleína.',
    padrao: { nivel: 0.55, agita: true, ferve: false, rosa: 0.6 },
    controles: [
      { id: 'nivel', tipo: 'slider', label: 'Volume', min: 0, max: 0.9, passo: 0.05 },
      { id: 'rosa', tipo: 'slider', label: 'Viragem fenolftaleína (incolor → rosa)', min: 0, max: 1, passo: 0.05 },
      { id: 'agita', tipo: 'toggle', label: 'Agitação magnética (SiMoEns)' },
      { id: 'ferve', tipo: 'toggle', label: 'Aquecimento / ebulição (SiMoEns)' },
    ],
    criar: (st) => erlenmeyer({
      escala: 2.2,
      getNivel: () => st.nivel,
      getCor: () => new THREE.Color(0xf4f7fb).lerp(new THREE.Color(0xff3fa4), st.rosa).getHex(),
      getAgita: () => st.agita,
      getFervendo: () => st.ferve,
      comPeixinho: true,
    }),
  },
  {
    id: 'vid-balao-dest',
    nome: 'Balão de destilação / fundo redondo (SiMoEns)',
    categoria: 'vidrarias',
    tags: ['balao', 'destilacao', 'fundo redondo', 'vidraria', 'simoens', 'vapor', 'agitacao'],
    arquivo: 'src/estacoes/vidrarias.js → balaoFundoRedondo()',
    descricao: 'Balão de fundo redondo borossilicato com saída lateral inclinada, ebulição/vapor térmico SiMoEns e agitação magnética.',
    padrao: { nivel: 0.6, ferve: true, agita: false },
    controles: [
      { id: 'nivel', tipo: 'slider', label: 'Nível do líquido', min: 0.05, max: 0.95, passo: 0.05 },
      { id: 'ferve', tipo: 'toggle', label: 'Ebulição / vapor (SiMoEns)' },
      { id: 'agita', tipo: 'toggle', label: 'Agitação magnética (SiMoEns)' },
    ],
    criar: (st) => balaoFundoRedondo({ escala: 2.0, lateral: true, getNivel: () => st.nivel, getCor: () => 0xd9a848, getFervendo: () => st.ferve, getAgita: () => st.agita }),
  },
  {
    id: 'vid-balao-vol',
    nome: 'Balão volumétrico 50 mL (SiMoEns)',
    categoria: 'vidrarias',
    tags: ['balao volumetrico', 'menisco', 'vidraria', 'simoens', 'picnometria'],
    arquivo: 'src/estacoes/vidrarias.js → balaoVolumetrico()',
    descricao: 'Balão volumétrico de fundo chato, gargalo longo com traço de aferição e rolha azul.',
    padrao: { nivel: 0.82 },
    controles: [{ id: 'nivel', tipo: 'slider', label: 'Nível até o menisco', min: 0.05, max: 1, passo: 0.05 }],
    criar: (st) => balaoVolumetrico({ escala: 2.2, getNivel: () => st.nivel, getCor: () => 0xcfe8ff }),
  },
  {
    id: 'vid-proveta',
    nome: 'Proveta graduada base hexagonal (SiMoEns)',
    categoria: 'vidrarias',
    tags: ['proveta', 'vidraria', 'simoens', 'densimetro', 'graduada'],
    arquivo: 'src/estacoes/vidrarias.js → proveta()',
    descricao: 'Proveta de 250 mL com base hexagonal azul e 14 marcas graduadas (fiel ao slide 33).',
    padrao: { nivel: 0.8 },
    controles: [{ id: 'nivel', tipo: 'slider', label: 'Volume medido', min: 0, max: 0.95, passo: 0.05 }],
    criar: (st) => proveta({ escala: 1.8, getNivel: () => st.nivel, getCor: () => 0xd9b854 }),
  },
  {
    id: 'vid-tubo',
    nome: 'Tubo de ensaio borossilicato (SiMoEns)',
    categoria: 'vidrarias',
    tags: ['tubo', 'ensaio', 'amostra', 'vidraria', 'simoens'],
    arquivo: 'src/estacoes/vidrarias.js → tuboEnsaio()',
    descricao: 'Tubo de ensaio de fundo hemisférico com borda enrolada e graduação.',
    padrao: { nivel: 0.7 },
    controles: [{ id: 'nivel', tipo: 'slider', label: 'Volume da amostra', min: 0, max: 0.95, passo: 0.05 }],
    criar: (st) => tuboEnsaio({ escala: 2.6, getNivel: () => st.nivel, getCor: () => 0x82244a, graduado: true }),
  },
  {
    id: 'vid-bureta',
    nome: 'Bureta graduada 10 mL + torneira PTFE (SiMoEns)',
    categoria: 'vidrarias',
    tags: ['bureta', 'titulacao', 'torneira', 'teflon', 'vidraria', 'simoens'],
    arquivo: 'src/estacoes/vidrarias.js → buretaVidro()',
    descricao: 'Bureta de precisão graduada com funil superior, torneira PTFE animada e ponteira capilar.',
    padrao: { nivel: 0.85, aberta: false },
    controles: [
      { id: 'nivel', tipo: 'slider', label: 'Volume de titulante', min: 0, max: 1, passo: 0.05 },
      { id: 'aberta', tipo: 'toggle', label: 'Torneira aberta' },
    ],
    criar: (st) => buretaVidro({ escala: 1.5, getNivel: () => st.nivel, getAberta: () => st.aberta }),
  },
  {
    id: 'vid-pipetas',
    nome: 'Pipetas (Volumétrica, Graduada e Pasteur)',
    categoria: 'vidrarias',
    tags: ['pipeta', 'volumetrica', 'graduada', 'pasteur', 'vidraria', 'simoens'],
    arquivo: 'src/estacoes/vidrarias.js → pipeta()',
    descricao: 'Trio de pipetas laboratoriais SiMoEns: volumétrica de 10 mL com bulbo, graduada e Pasteur com pera.',
    padrao: { nivel: 0.75 },
    controles: [{ id: 'nivel', tipo: 'slider', label: 'Volume aspirado', min: 0, max: 1, passo: 0.05 }],
    criar: (st) => {
      const g = grupo('Pipetas');
      const p1 = pipeta({ tipo: 'volumetrica', escala: 1.8, getNivel: () => st.nivel, getCor: () => 0x60a5fa }); p1.position.x = -0.18;
      const p2 = pipeta({ tipo: 'graduada', escala: 1.8, getNivel: () => st.nivel, getCor: () => 0xd9a848 }); p2.position.x = 0;
      const p3 = pipeta({ tipo: 'pasteur', escala: 1.8, getNivel: () => st.nivel, getCor: () => 0xa8264a }); p3.position.x = 0.18;
      g.add(p1, p2, p3);
      return g;
    },
  },
  {
    id: 'vid-liebig',
    nome: 'Condensador Liebig (SiMoEns)',
    categoria: 'vidrarias',
    tags: ['condensador', 'liebig', 'destilacao', 'vidraria', 'simoens'],
    arquivo: 'src/estacoes/vidrarias.js → condensadorLiebig()',
    descricao: 'Condensador reto de vidro com camisa de água fria em contracorrente e mangueiras azul/laranja.',
    padrao: { agua: true, vapor: true },
    controles: [
      { id: 'agua', tipo: 'toggle', label: 'Água na camisa' },
      { id: 'vapor', tipo: 'toggle', label: 'Passagem de vapor' },
    ],
    criar: (st) => {
      const c = condensadorLiebig({ comprimento: 0.75, raio: 0.042, getAgua: () => st.agua, getVapor: () => st.vapor });
      c.position.y = 0.45;
      c.rotation.z = 0.65;
      return c;
    },
  },
  {
    id: 'vid-drechsel',
    nome: 'Frasco Borbulhador Drechsel / Cazenave-Ferré',
    categoria: 'vidrarias',
    tags: ['drechsel', 'borbulhador', 'cazenave', 'acidez volatil', 'vidraria', 'simoens'],
    arquivo: 'src/estacoes/vidrarias.js → frascoDrechsel()',
    descricao: 'Borbulhador de arraste a vapor com tubo mergulhador interno, colar azul e bulbo anti-arraste.',
    padrao: { nivel: 0.55, borb: true },
    controles: [
      { id: 'nivel', tipo: 'slider', label: 'Volume de amostra', min: 0.1, max: 0.85, passo: 0.05 },
      { id: 'borb', tipo: 'toggle', label: 'Arraste a vapor ativo' },
    ],
    criar: (st) => frascoDrechsel({ escala: 2.0, getNivel: () => st.nivel, getCor: () => 0xa42848, getBorbulhando: () => st.borb }),
  },
  {
    id: 'vid-acessorios',
    nome: 'Vidro de relógio, Funil, Pisseta e Espátula',
    categoria: 'vidrarias',
    tags: ['vidro de relogio', 'funil', 'pisseta', 'espatula', 'peixinho', 'vidraria', 'simoens'],
    arquivo: 'src/estacoes/vidrarias.js → vidroRelogio / funilVidro / pisseta / espatula()',
    descricao: 'Conjunto de vidrarias e utensílios auxiliares de bancada reaproveitados do SiMoEns.',
    padrao: { gira: true },
    controles: [{ id: 'gira', tipo: 'toggle', label: 'Peixinho magnético girando' }],
    criar: (st) => {
      const g = grupo('Acessórios de lab');
      const pi = pisseta({ escala: 1.8 }); pi.position.set(-0.26, 0, 0);
      const fu = funilVidro({ escala: 1.8 }); fu.position.set(0.02, 0, -0.05);
      const vr = vidroRelogio({ raio: 0.11, getCorGota: () => 0x101448 }); vr.position.set(0.28, 0, 0.04);
      const es = espatula({ escala: 1.8 }); es.position.set(0.06, 0, 0.16);
      const px = peixinhoMagnetico({ escala: 2.2, getGirando: () => st.gira }); px.position.set(-0.08, 0, 0.16);
      g.add(pi, fu, vr, es, px);
      return g;
    },
  },
  {
    id: 'lab-suporte-chapa',
    nome: 'Suporte Universal + Chapa Agitadora (SiMoEns)',
    categoria: 'vidrarias',
    tags: ['suporte', 'garra', 'chapa', 'agitador magnetico', 'simoens', 'laboratorio'],
    arquivo: 'src/estacoes/vidrarias.js → suporteUniversal() + chapaAgitadora()',
    descricao: 'Suporte universal com mufa/garra emborrachada azul e chapa aquecedora com agitador magnético.',
    padrao: { aq: true, ag: true },
    controles: [
      { id: 'aq', tipo: 'toggle', label: 'Aquecimento da chapa' },
      { id: 'ag', tipo: 'toggle', label: 'Agitação magnética' },
    ],
    criar: (st) => {
      const g = grupo('Suporte e chapa');
      g.add(suporteUniversal({ altura: 0.85, comGarra: true, yGarra: 0.56 }));
      const ch = chapaAgitadora({ escala: 1.0, getAquecendo: () => st.aq, getAgitando: () => st.ag });
      ch.position.set(0.02, 0.018, 0.03);
      g.add(ch);
      const bq = bequer({ escala: 1.02, getNivel: () => 0.64, getCor: () => 0x3b82f6, getAgita: () => st.ag, getFervendo: () => st.aq, comPeixinho: true });
      bq.position.set(0.02, 0.018 + ch.userData.topoY, 0.03);
      g.add(bq);
      return g;
    },
  },
  {
    id: 'lab-manta',
    nome: 'Manta de Aquecimento (SiMoEns)',
    categoria: 'vidrarias',
    tags: ['manta', 'aquecimento', 'laboratorio', 'simoens', 'destilacao'],
    arquivo: 'src/estacoes/vidrarias.js → mantaAquecimento()',
    descricao: 'Manta octogonal com ninho em fibra de vidro, resistências incandescentes, dial de potência e LED piloto.',
    padrao: { aq: true },
    controles: [{ id: 'aq', tipo: 'toggle', label: 'Resistências ligadas' }],
    criar: (st) => mantaAquecimento({ escala: 2.0, getAquecendo: () => st.aq }),
  },
  {
    id: 'lab-balanca',
    nome: 'Balança Analítica 0,0001 g (SiMoEns)',
    categoria: 'vidrarias',
    tags: ['balanca', 'analitica', 'picnometria', 'capela', 'nivel', 'pes regulaveis', 'simoens', 'laboratorio'],
    arquivo: 'src/estacoes/vidrarias.js → balancaAnalitica()',
    descricao: 'Balança analítica com capela corta-vento de 3 portas deslizantes, nível de bolha na parte traseira, 4 pés reguláveis roscados funcionais e visor LCD de 4 casas decimais.',
    padrao: { massa: 48.2415, peFL: 5, peFR: 5, peRL: 8, peRR: 2, autoNivel: false, portas: false },
    controles: [
      { id: 'massa', tipo: 'slider', label: 'Massa exibida (g)', min: 0, max: 120, passo: 0.5 },
      { id: 'autoNivel', tipo: 'toggle', label: 'Nivelar 4 pés automaticamente' },
      { id: 'peFL', tipo: 'slider', label: 'Pé frontal esq. (mm)', min: 0, max: 10, passo: 0.5 },
      { id: 'peFR', tipo: 'slider', label: 'Pé frontal dir. (mm)', min: 0, max: 10, passo: 0.5 },
      { id: 'peRL', tipo: 'slider', label: 'Pé traseiro esq. (mm)', min: 0, max: 10, passo: 0.5 },
      { id: 'peRR', tipo: 'slider', label: 'Pé traseiro dir. (mm)', min: 0, max: 10, passo: 0.5 },
      { id: 'portas', tipo: 'toggle', label: 'Abrir portas da capela' },
    ],
    criar: (st) => balancaAnalitica({
      escala: 1.8,
      getMassa: () => st.massa,
      getPortaEsq: () => st.portas,
      getPortaDir: () => st.portas,
      getPes: () => (st.autoNivel
        ? { fl: 0.5, fr: 0.5, rl: 0.5, rr: 0.5 }
        : { fl: st.peFL / 10, fr: st.peFR / 10, rl: st.peRL / 10, rr: st.peRR / 10 }),
    }),
  },
  {
    id: 'lab-phmetro',
    nome: 'pHmetro de Bancada (SiMoEns)',
    categoria: 'vidrarias',
    tags: ['phmetro', 'ph', 'eletrodo', 'simoens', 'laboratorio'],
    arquivo: 'src/estacoes/vidrarias.js → phmetroBancada()',
    descricao: 'pHmetro digital de bancada com visor LCD inclinado, teclado, braço articulado, eletrodo de vidro e sonda ATC.',
    padrao: { ph: 4.12 },
    controles: [{ id: 'ph', tipo: 'slider', label: 'Leitura de pH', min: 2, max: 12, passo: 0.05 }],
    criar: (st) => phmetroBancada({ escala: 1.8, getDisplay: () => `pH ${st.ph.toFixed(2)}` }),
  },
  {
    id: 'lab-refratometro',
    nome: 'Refratômetros Brix (Portátil Óptico + Bancada Abbemat)',
    categoria: 'vidrarias',
    tags: ['refratometro', 'brix', 'sg', 'prisma', 'ocular', 'abbemat', 'laboratorio', 'acucar'],
    arquivo: 'src/estacoes/lab/instrumentos_basicos.js → montarRefratometro()',
    descricao: 'Estação completa de refratometria: refratômetro óptico portátil com cano coaxial contínuo (sem peças soltas), prisma chanfrado azul, dobradiça real e visão ocular azul/branco Brix % + SG wort, acompanhado do refratômetro digital de bancada Abbemat 3201.',
    padrao: { tampaAberta: false, comGota: true, brix: 15.0, foco: 0.8, escalaAlta: false },
    controles: [
      { id: 'brix', tipo: 'slider', label: 'Amostra (°Brix)', min: 0, max: 32, passo: 0.5 },
      { id: 'foco', tipo: 'slider', label: 'Foco da ocular (0,8 = nítido)', min: 0.2, max: 1.0, passo: 0.05 },
      { id: 'tampaAberta', tipo: 'toggle', label: 'Abrir tampa do prisma' },
      { id: 'comGota', tipo: 'toggle', label: 'Gotas no prisma' },
      { id: 'escalaAlta', tipo: 'toggle', label: 'Escala alta (28–62 °Brix)' },
    ],
    criar: (st) => {
      const mk = mockLab(st);
      mk.inst.refrat.prisma.brix = st.brix;
      mk.inst.refrat.escala = st.escalaAlta ? [28, 62] : [0, 32];
      const r = montarRefratometro(mk, 0, mockLab3D());
      r.position.set(0, 0, 0);
      r.scale.setScalar(2.0);
      return r;
    },
  },
  {
    id: 'lab-refratometro-bancada',
    nome: 'Refratômetro Digital de Bancada (Anton Paar Abbemat 3201)',
    categoria: 'equipamentos',
    tags: ['refratometro', 'bancada', 'digital', 'abbemat', 'anton paar', 'brix', 'nd', 'indice refracao', 'peltier'],
    arquivo: 'src/estacoes/vidrarias.js → refratometroBancada()',
    descricao: 'Refratômetro digital de bancada inspirado no Anton Paar Abbemat 3201 com poço cônico inox oco, prisma de safira, tampa T-Check basculante e touchscreen inclinado exibindo nD, °Brix ou SG a 20,00 °C.',
    padrao: { brix: 14.5, modo: 'nD', tampaAberta: true, temAmostra: true },
    controles: [
      { id: 'brix', tipo: 'slider', label: 'Concentração (°Brix)', min: 0, max: 60, passo: 0.2 },
      { id: 'modo', tipo: 'escolha', label: 'Unidade no visor', opcoes: [['nD', 'nD (Refração)'], ['brix', '% Brix'], ['sg', 'SG 20/20']] },
      { id: 'tampaAberta', tipo: 'toggle', label: 'Abrir tampa do poço T-Check' },
      { id: 'temAmostra', tipo: 'toggle', label: 'Amostra no poço de safira' },
    ],
    criar: (st) => refratometroBancada({
      escala: 2.3,
      getBrix: () => st.brix,
      getModo: () => st.modo,
      getTampaAberta: () => st.tampaAberta,
      getTemAmostra: () => st.temAmostra,
    }),
  },
  {
    id: 'lab-abvaluer',
    nome: 'ABValuer LT2203 (Teor Alcoólico)',
    categoria: 'vidrarias',
    tags: ['abvaluer', 'alcool', 'teor alcoolico', 'oled', 'pedra difusora', 'batfoam', 'laboratorio'],
    arquivo: 'src/estacoes/lab/instrumentos_analise.js → montarABValuer()',
    descricao: 'Módulo vertical em docking base com OLED, botões frontais PWR/AIR, 5 furos de calibração, frasco GL45 250 mL, sensor térmico, pedra difusora e Batfoam SB1.',
    padrao: { ligado: true, ar: true, acoplado: true, espuma: false },
    controles: [
      { id: 'ligado', tipo: 'toggle', label: 'POWER ligado' },
      { id: 'ar', tipo: 'toggle', label: 'Bomba de ar (AIR)' },
      { id: 'acoplado', tipo: 'toggle', label: 'Frasco acoplado' },
      { id: 'espuma', tipo: 'toggle', label: 'Sem antiespumante (espuma)' },
    ],
    criar: (st) => {
      const a = montarABValuer(mockLab(st), 0, mockLab3D());
      a.position.set(0, 0, 0);
      a.scale.setScalar(2.0);
      return a;
    },
  },
  {
    id: 'lab-cazenave',
    nome: 'Estação Cazenave-Ferré (Acidez Volátil)',
    categoria: 'vidrarias',
    tags: ['cazenave', 'acidez volatil', 'destilador', 'tecnal', 'laboratorio'],
    arquivo: 'src/estacoes/lab/instrumentos_analise.js → montarAcidezVolatil()',
    descricao: 'Conjunto completo TE-0871: manta aquecedora oca, balão gerador de vapor com rolha, torneira de purga, borbulhador, 2 suportes universais, condensador Liebig e Erlenmeyer coletor.',
    padrao: { aquecendo: true, purga: false, destilado: 100 },
    controles: [
      { id: 'aquecendo', tipo: 'toggle', label: 'Manta ligada (arraste a vapor)' },
      { id: 'purga', tipo: 'toggle', label: 'Torneira aberta (purga CO₂)' },
      { id: 'destilado', tipo: 'slider', label: 'Destilado coletado (mL)', min: 0, max: 150, passo: 10 },
    ],
    criar: (st) => {
      const a = montarAcidezVolatil(mockLab(st), 0, mockLab3D());
      a.position.set(0, 0, 0);
      a.scale.setScalar(1.3);
      return a;
    },
  },
  {
    id: 'lab-picnometria',
    nome: 'Estação de Picnometria + Microdestilação',
    categoria: 'vidrarias',
    tags: ['picnometro', 'picnometria', 'balanca', 'banho', 'microdestilacao', 'laboratorio'],
    arquivo: 'src/estacoes/lab/instrumentos_analise.js → montarPicnometro()',
    descricao: 'Balança analítica 0,0001 g com picnômetro Gay-Lussac, banho termostatizado 20 °C oco com serpentina e microdestilador simples completo.',
    padrao: { destilado: true, bolha: false },
    controles: [
      { id: 'destilado', tipo: 'toggle', label: 'Microdestilador ativo' },
      { id: 'bolha', tipo: 'toggle', label: 'Bolha de ar no picnômetro (erro)' },
    ],
    criar: (st) => {
      const p = montarPicnometro(mockLab(st), 0, mockLab3D());
      p.position.set(0, 0, 0);
      p.scale.setScalar(1.35);
      return p;
    },
  },

  // ===================== TODOS OS MODELOS ADICIONAIS DO CATÁLOGO SiMoEns =====================
  {
    id: 'simoens-kitasato',
    nome: 'Kitasato + Büchner + Borracha Guko (SiMoEns)',
    categoria: 'vidrarias',
    tags: ['kitasato', 'buchner', 'filtracao', 'vacuo', 'filtro', 'borracha', 'simoens'],
    arquivo: 'src/estacoes/vidrarias_simoens.js → kitasato / funilBuchner / borrachaVacuo()',
    descricao: 'Conjunto completo de filtração sob pressão reduzida do catálogo SiMoEns: Kitasato com oliva lateral, cone Guko de borracha, Funil de Büchner perfurado e papel de filtro.',
    padrao: { nivel: 0.45, vacuo: true },
    controles: [
      { id: 'nivel', tipo: 'slider', label: 'Filtrado no Kitasato', min: 0, max: 0.8, passo: 0.05 },
      { id: 'vacuo', tipo: 'toggle', label: 'Vácuo ativo (bolhas)' },
    ],
    criar: (st) => {
      const g = grupo('Conjunto Filtração a Vácuo');
      const k = kitasato({ escala: 2.0, getNivel: () => st.nivel, getVacuo: () => st.vacuo });
      const b = borrachaVacuo({ escala: 2.0 }); b.position.y = k.userData.bocaY - b.userData.encaixeY;
      const fn = funilBuchner({ escala: 2.0, comFiltro: true }); fn.position.y = b.position.y + b.userData.topoY - fn.userData.encaixeConeY;
      g.add(k, b, fn);
      return g;
    },
  },
  {
    id: 'simoens-funil-sep',
    nome: 'Funil de Separação / Decantação (SiMoEns)',
    categoria: 'vidrarias',
    tags: ['funil', 'separacao', 'decantacao', 'extracao', 'torneira', 'fases', 'simoens'],
    arquivo: 'src/estacoes/vidrarias_simoens.js → funilSeparacao()',
    descricao: 'Funil de decantação periforme com duas fases líquidas imiscíveis, interface luminosa com microgotas de emulsão, rolha ventilada, torneira PTFE completa e drenagem sequencial física.',
    padrao: { nivel: 0.85, aberta: false, agita: false },
    controles: [
      { id: 'aberta', tipo: 'toggle', label: 'Torneira PTFE aberta (drenar fases)' },
      { id: 'agita', tipo: 'toggle', label: 'Agitar (emulsão entre fases)' },
      { id: 'nivel', tipo: 'slider', label: 'Volume interno', min: 0.1, max: 1, passo: 0.05 },
    ],
    criar: (st) => funilSeparacao({ escala: 1.8, getNivel: () => st.nivel, getAberta: () => st.aberta, getAgita: () => st.agita }),
  },
  {
    id: 'simoens-dessecador',
    nome: 'Dessecador com Sílica-gel Azul (SiMoEns)',
    categoria: 'vidrarias',
    tags: ['dessecador', 'silica', 'umidade', 'secagem', 'vidraria', 'simoens'],
    arquivo: 'src/estacoes/vidrarias_simoens.js → dessecador()',
    descricao: 'Dessecador de vidro pesado com tampa deslizante esmerilhada, disco de porcelana perfurado e leito de sílica-gel azul.',
    padrao: { aberto: false },
    controles: [{ id: 'aberto', tipo: 'toggle', label: 'Deslizar tampa' }],
    criar: (st) => dessecador({ escala: 2.2, getAberto: () => st.aberto }),
  },
  {
    id: 'simoens-vigreux-allihn',
    nome: 'Coluna de Vigreux & Condensador Allihn (SiMoEns)',
    categoria: 'vidrarias',
    tags: ['vigreux', 'allihn', 'bolas', 'fracionamento', 'refluxo', 'condensador', 'simoens'],
    arquivo: 'src/estacoes/vidrarias_simoens.js → colunaVigreux / condensadorAllihn()',
    descricao: 'Par de destilação/refluxo avançado: Coluna de Vigreux com indentações radiais e Condensador Allihn de 5 bolas internas.',
    padrao: { agua: true, vapor: true },
    controles: [
      { id: 'agua', tipo: 'toggle', label: 'Água na camisa Allihn' },
      { id: 'vapor', tipo: 'toggle', label: 'Passagem de vapor' },
    ],
    criar: (st) => {
      const g = grupo('Vigreux e Allihn');
      const v = colunaVigreux({ escala: 1.7, getVapor: () => st.vapor }); v.position.x = -0.18;
      const a = condensadorAllihn({ escala: 1.6, getAgua: () => st.agua, getVapor: () => st.vapor }); a.position.x = 0.18;
      g.add(v, a);
      return g;
    },
  },
  {
    id: 'simoens-cuba-ccd',
    nome: 'Cuba Cromatográfica CCD / TLC (Eluição + UV 254 nm)',
    categoria: 'vidrarias',
    tags: ['cuba', 'cromatografia', 'ccd', 'tlc', 'elucao', 'silica', 'uv', 'rf', 'pigmentos', 'simoens'],
    arquivo: 'src/estacoes/vidrarias_simoens.js → cubaCromatografica()',
    descricao: 'Cuba de vidro borossilicato moldado com cantos arredondados, flange esmerilhado, tampa com puxador gota, papel-filtro saturador em U, eluente com menisco, placa de sílica F254 com separação de 8 bandas por Rf (cinética √t) e modo fluorescência UV 254 nm.',
    padrao: { eluindo: true, aberto: false, uv: false },
    controles: [
      { id: 'eluindo', tipo: 'toggle', label: 'Eluição contínua (frente capilar √t)' },
      { id: 'uv', tipo: 'toggle', label: 'Lâmpada UV 254 nm (fluorescência F254)' },
      { id: 'aberto', tipo: 'toggle', label: 'Erguer e deslizar tampa esmerilhada' },
    ],
    criar: (st) => cubaCromatografica({ escala: 2.35, getAberto: () => st.aberto, getEluindo: () => st.eluindo, getUv: () => st.uv }),
  },
  {
    id: 'simoens-cuba-cristal-tubos',
    nome: 'Cuba CCD, Cristalizador, Nessler, Vial e Cultura',
    categoria: 'vidrarias',
    tags: ['cuba', 'cromatografia', 'ccd', 'tlc', 'elucao', 'cristalizador', 'nessler', 'vial', 'cultura', 'simoens'],
    arquivo: 'src/estacoes/vidrarias_simoens.js',
    descricao: 'Conjunto analítico com Cuba CCD moldada (eluição animada + UV 254 nm), Cristalizador, Tubo de Nessler, Vial âmbar e Tubo de cultura.',
    padrao: { aberto: false, eluindo: true, uv: false },
    controles: [
      { id: 'eluindo', tipo: 'toggle', label: 'Eluição CCD em curso' },
      { id: 'uv', tipo: 'toggle', label: 'Revelação UV 254 nm' },
      { id: 'aberto', tipo: 'toggle', label: 'Abrir tampa da cuba CCD' },
    ],
    criar: (st) => {
      const g = grupo('Vidrarias Analíticas SiMoEns');
      const cu = cubaCromatografica({ escala: 1.8, getAberto: () => st.aberto, getEluindo: () => st.eluindo, getUv: () => st.uv }); cu.position.set(-0.28, 0, 0);
      const cr = cristalizador({ escala: 1.8 }); cr.position.set(0.12, 0, 0.08);
      const ne = tuboNessler({ escala: 1.5 }); ne.position.set(0.36, 0, -0.08);
      const vi = vialAmostra({ escala: 2.0, ambar: true }); vi.position.set(0.24, 0, -0.18);
      const tc = tuboCultura({ escala: 1.6 }); tc.position.set(0.45, 0, 0.06);
      g.add(cu, cr, ne, vi, tc);
      return g;
    },
  },
  {
    id: 'simoens-utensilios',
    nome: 'Tripé, Cadinho, Pinças, Escova e Papel Filtro (SiMoEns)',
    categoria: 'vidrarias',
    tags: ['tripe', 'cadinho', 'porcelana', 'pinca', 'escova', 'filtro', 'acessorios', 'simoens'],
    arquivo: 'src/estacoes/vidrarias_simoens.js',
    descricao: 'Acessórios essenciais do SiMoEns: Tripé com tela refratária, Cadinho de porcelana com tampa, Pinça metálica, Pinça de madeira, Escova de limpeza e Papel filtro.',
    padrao: { aberto: false },
    controles: [{ id: 'aberto', tipo: 'toggle', label: 'Abrir tampa do cadinho' }],
    criar: (st) => {
      const g = grupo('Acessórios SiMoEns');
      const tr = tripeTelaAmianto({ escala: 1.6 }); tr.position.set(-0.26, 0, 0);
      const ca = cadinhoPorcelana({ escala: 2.2, getAberto: () => st.aberto }); ca.position.set(-0.26, tr.userData.topoY, 0);
      const pm = pincaMetalica({ escala: 1.8 }); pm.position.set(0.14, 0, 0.14);
      const pd = pincaMadeira({ escala: 1.8 }); pd.position.set(0.14, 0, -0.08);
      const es = escovaLimpeza({ escala: 1.6 }); es.rotation.z = Math.PI / 2; es.position.set(0.26, 0.06, -0.2);
      const fp = filtroPapel({ escala: 1.8 }); fp.position.set(0.32, 0, 0.06);
      g.add(tr, ca, pm, pd, es, fp);
      return g;
    },
  },
  {
    id: 'simoens-bunsen',
    nome: 'Bico de Bunsen + Tripé Refratário (SiMoEns)',
    categoria: 'equipamentos',
    tags: ['bunsen', 'chama', 'aquecimento', 'tripe', 'simoens', 'laboratorio'],
    arquivo: 'src/estacoes/vidrarias_simoens.js → bicoBunsen()',
    descricao: 'Queimador Bico de Bunsen com registro de gás, colar de ar ajustável (chama azul oxidante vs amarela) sob tripé refratário.',
    padrao: { aceso: true, ar: true },
    controles: [
      { id: 'aceso', tipo: 'toggle', label: 'Chama acesa' },
      { id: 'ar', tipo: 'toggle', label: 'Entrada de ar aberta (chama azul)' },
    ],
    criar: (st) => {
      const g = grupo('Bico de Bunsen');
      g.add(bicoBunsen({ escala: 2.0, getAceso: () => st.aceso, getArAberto: () => st.ar }));
      g.add(tripeTelaAmianto({ escala: 2.0 }));
      return g;
    },
  },
  {
    id: 'simoens-bomba-vacuo',
    nome: 'Bomba a Vácuo com Vacuômetro -1..0 bar (SiMoEns)',
    categoria: 'equipamentos',
    tags: ['bomba', 'vacuo', 'vacuometro', 'manometro', 'filtracao', 'simoens', 'laboratorio'],
    arquivo: 'src/estacoes/vidrarias_simoens.js → bombaVacuo()',
    descricao: 'Bomba de diafragma laboratorial com motor aletado, alça, interruptor ON/OFF, vibração realista e vacuômetro analógico calibrado.',
    padrao: { ligada: true, vac: -0.82 },
    controles: [
      { id: 'ligada', tipo: 'toggle', label: 'Bomba ligada' },
      { id: 'vac', tipo: 'slider', label: 'Vácuo (bar)', min: -1.0, max: 0, passo: 0.05 },
    ],
    criar: (st) => bombaVacuo({ escala: 2.2, getLigada: () => st.ligada, getVacuoBar: () => (st.ligada ? st.vac : 0) }),
  },
  {
    id: 'simoens-capela',
    nome: 'Capela de Exaustão Química (SiMoEns)',
    categoria: 'equipamentos',
    tags: ['capela', 'exaustao', 'guilhotina', 'armario', 'seguranca', 'simoens', 'laboratorio'],
    arquivo: 'src/estacoes/vidrarias_simoens.js → capelaExaustao()',
    descricao: 'Capela de exaustão com vidro guilhotina, mini pia interna, LED, exaustor, registros e armário inferior oco abrível de 2 portas ventiladas.',
    padrao: { ab: 0.55, luz: true, ex: true, armario: false },
    controles: [
      { id: 'ab', tipo: 'slider', label: 'Abertura da guilhotina', min: 0.05, max: 0.85, passo: 0.05 },
      { id: 'armario', tipo: 'toggle', label: 'Abrir armário inferior' },
      { id: 'luz', tipo: 'toggle', label: 'Iluminação LED interna' },
      { id: 'ex', tipo: 'toggle', label: 'Exaustor ativo' },
    ],
    criar: (st) => capelaExaustao({ escala: 0.9, getAbertura: () => st.ab, getLuz: () => st.luz, getExaustor: () => st.ex, getArmarioAberto: () => st.armario }),
  },
  {
    id: 'simoens-rotaevaporador',
    nome: 'Evaporador Rotativo / Rotaevaporador (SiMoEns)',
    categoria: 'equipamentos',
    tags: ['rotaevaporador', 'evaporador', 'destilacao', 'banho', 'simoens', 'laboratorio'],
    arquivo: 'src/estacoes/vidrarias_simoens.js → rotaevaporador()',
    descricao: 'Modelo fiel ao SiMoEns (Iae): torre elevatória e banho-maria oco à direita com painel azul, motor inclinado a 60° girando o balão e grande condensador vertical à esquerda com serpentina helicoidal e balão coletor.',
    padrao: { girando: true, elevado: false },
    controles: [
      { id: 'girando', tipo: 'toggle', label: 'Rotação 90 RPM e destilação' },
      { id: 'elevado', tipo: 'toggle', label: 'Elevar coluna motorizada' },
    ],
    criar: (st) => rotaevaporador({ escala: 1.65, getGirando: () => st.girando, getElevado: () => st.elevado }),
  },
  {
    id: 'simoens-centrifuga',
    nome: 'Centrífuga de Bancada 6 Tubos (SiMoEns)',
    categoria: 'equipamentos',
    tags: ['centrifuga', 'rotor', 'rpm', 'simoens', 'laboratorio'],
    arquivo: 'src/estacoes/vidrarias_simoens.js → centrifuga()',
    descricao: 'Modelo SiMoEns (Qae) com câmara circular vazada real (ExtrudeGeometry), tampa articulada com visor acrílico oco, rotor angular de 6 tubos com colares amarelos e 5 botões.',
    padrao: { aberta: false, girando: true, rpm: 4000 },
    controles: [
      { id: 'aberta', tipo: 'toggle', label: 'Abrir tampa' },
      { id: 'girando', tipo: 'toggle', label: 'Centrifugar' },
      { id: 'rpm', tipo: 'slider', label: 'Velocidade (RPM)', min: 1000, max: 6000, passo: 500 },
    ],
    criar: (st) => centrifuga({ escala: 1.9, getAberta: () => st.aberta, getGirando: () => st.girando, getRpm: () => st.rpm }),
  },
  {
    id: 'simoens-mufla',
    nome: 'Forno Mufla 1000 °C (SiMoEns)',
    categoria: 'equipamentos',
    tags: ['mufla', 'forno', 'cinzas', 'calcinacao', 'simoens', 'laboratorio'],
    arquivo: 'src/estacoes/vidrarias_simoens.js → fornoMufla()',
    descricao: 'Forno mufla com porta refratária articulada, câmara incandescente e controlador digital PID.',
    padrao: { aberto: true, aq: true },
    controles: [
      { id: 'aberto', tipo: 'toggle', label: 'Abrir porta refratária' },
      { id: 'aq', tipo: 'toggle', label: 'Aquecimento (850 °C)' },
    ],
    criar: (st) => fornoMufla({ escala: 1.8, getAberto: () => st.aberto, getAquecendo: () => st.aq, getTemp: () => (st.aq ? 850 : 25) }),
  },
  {
    id: 'simoens-estufa-lab',
    nome: 'Estufa de Secagem Laboratorial 105 °C (SiMoEns)',
    categoria: 'equipamentos',
    tags: ['estufa', 'secagem', 'umidade', 'esterilizacao', 'simoens', 'laboratorio'],
    arquivo: 'src/estacoes/vidrarias_simoens.js → estufaSecagem()',
    descricao: 'Estufa laboratorial inox com porta de vidro articulada, 2 prateleiras perfuradas, respiro superior e display digital.',
    padrao: { aberto: true, aq: true },
    controles: [
      { id: 'aberto', tipo: 'toggle', label: 'Abrir porta' },
      { id: 'aq', tipo: 'toggle', label: 'Aquecimento 105 °C' },
    ],
    criar: (st) => estufaSecagem({ escala: 1.6, getAberto: () => st.aberto, getAquecendo: () => st.aq }),
  },
  {
    id: 'simoens-condutivimetro',
    nome: 'Condutivímetro de Bancada (SiMoEns)',
    categoria: 'equipamentos',
    tags: ['condutivimetro', 'condutividade', 'eletrodo', 'simoens', 'laboratorio'],
    arquivo: 'src/estacoes/vidrarias_simoens.js → condutivimetro()',
    descricao: 'Condutivímetro HANNA (SiMoEns Oae) com LCD ciano, 4 botões táteis, braço articulado de 3 juntas com anel porta-célula oco e sonda âmbar com anéis de platina.',
    padrao: { on: true, val: 1416, imerso: false },
    controles: [
      { id: 'on', tipo: 'toggle', label: 'Ligado' },
      { id: 'imerso', tipo: 'toggle', label: 'Imergir célula' },
      { id: 'val', tipo: 'slider', label: 'Condutividade (µS/cm)', min: 20, max: 2000, passo: 20 },
    ],
    criar: (st) => condutivimetro({ escala: 2.0, getLigado: () => st.on, getValor: () => st.val, getImerso: () => st.imerso }),
  },
  {
    id: 'simoens-ponto-fusao',
    nome: 'Aparelho de Ponto de Fusão Digital + Visão da Lupa 3D',
    categoria: 'equipamentos',
    tags: ['ponto de fusao', 'fusao', 'capilar', 'lupa', 'lupa 3d', 'aquecer', 'taxa', 'alarme', 'resfriamento', 'simoens', 'laboratorio'],
    arquivo: 'src/estacoes/vidrarias_simoens.js → aparelhoPontoFusao()',
    descricao: 'Ponto de fusão com rampa de 0,5 a 30 °C/min, alarme sonoro de temperatura alvo, resfriamento ativo (com ambos ligados, cai se taxa < 8 °C/min e sobe mais rápido quanto mais quente se > 8 °C/min), 32 cristais 3D derretendo em gota e Lupa 3D real interativa.',
    padrao: { aquecer: true, resfriar: false, taxa: 12.0, alvo: 155, alarme: true, lupa: true, substancia: 'citrico' },
    controles: [
      { id: 'aquecer', tipo: 'toggle', label: 'Aquecer (rampa térmica)' },
      { id: 'resfriar', tipo: 'toggle', label: 'Resfriar (ventoinha ativa)' },
      { id: 'taxa', tipo: 'slider', label: 'Taxa de aquecimento (°C/min)', min: 0.5, max: 30, passo: 0.5 },
      { id: 'alvo', tipo: 'slider', label: 'Temperatura de alarme (°C)', min: 60, max: 260, passo: 5 },
      { id: 'alarme', tipo: 'toggle', label: 'Apitar ao atingir temperatura alvo' },
      { id: 'substancia', tipo: 'escolha', label: 'Amostra sólida', opcoes: [['benzoico', 'Ác. Benzóico (122 °C)'], ['citrico', 'Ác. Cítrico (153 °C)'], ['sacarose', 'Sacarose (186 °C)']] },
      { id: 'lupa', tipo: 'toggle', label: 'Posicionar lupa 3D sobre a amostra' },
    ],
    criar: (st) => aparelhoPontoFusao({
      escala: 2.2,
      getAtivo: () => st.aquecer,
      getResfriando: () => st.resfriar,
      getTaxa: () => st.taxa,
      getAlvo: () => st.alvo,
      getAlarme: () => st.alarme,
      getSubstancia: () => st.substancia,
      getLupaFoco: () => st.lupa,
    }),
  },
  {
    id: 'simoens-cromatografo-gcms',
    nome: 'Cromatógrafo Gasoso GC-MS (Shimadzu QP2010 + AOC-20i + PC)',
    categoria: 'equipamentos',
    tags: ['cromatografo', 'gc-ms', 'gcms', 'shimadzu', 'aoc-20i', 'espectrometro', 'massas', 'cromatograma', 'volateis', 'laboratorio'],
    arquivo: 'src/estacoes/vidrarias_simoens.js → cromatografoGCMS()',
    descricao: 'Sistema completo GCMS-QP2010 Plus + GC-2010 com forno abríivel (coluna capilar espiralada 30 m), autoinjetor AOC-20i animado com carrossel de vials, regulador de gás Hélio com manômetro, torre PC e monitor exibindo cromatograma TIC e espectro de massas (m/z) ao vivo.',
    padrao: { rodando: true, forno: false, amostra: 'cachaca' },
    controles: [
      { id: 'rodando', tipo: 'toggle', label: 'Corrida GC-MS ativa (injeção + cromatograma)' },
      { id: 'forno', tipo: 'toggle', label: 'Abrir porta do forno (ver coluna capilar)' },
      { id: 'amostra', tipo: 'escolha', label: 'Perfil volátil analisado', opcoes: [['cachaca', 'Cachaça Artesanal'], ['vinho', 'Vinho Tinto'], ['cerveja', 'Cerveja IPA'], ['gim', 'Gim Botânico']] },
    ],
    criar: (st) => cromatografoGCMS({ escala: 1.35, getRodando: () => st.rodando, getPortaForno: () => st.forno, getAmostra: () => st.amostra }),
  },

  // ===================== REAGENTES SÓLIDOS, LÍQUIDOS E GASOSOS =====================
  {
    id: 'reag-solido-cristal',
    nome: 'Reagente sólido cristalino (Ácido cítrico P.A.)',
    categoria: 'reagentes',
    tags: ['reagente', 'solido', 'cristal', 'acido citrico', 'refrigerante', 'espatula', 'ghs'],
    arquivo: 'src/estacoes/reagentes.js → frascoReagenteSolido()',
    descricao: 'Frasco boca larga com rótulo químico GHS, camada de cristais octaédricos instanciados (técnica SiMoEns Tae) e espátula inox.',
    padrao: { aberto: true, nivel: 0.7 },
    controles: [
      { id: 'aberto', tipo: 'toggle', label: 'Frasco aberto' },
      { id: 'nivel', tipo: 'slider', label: 'Quantidade', min: 0.2, max: 0.9, passo: 0.05 },
    ],
    criar: (st) => frascoReagenteSolido({ nome: 'Ácido cítrico', formula: 'C₆H₈O₇ · P.A.', tipoSolido: 'cristal', corSolido: 0xf2f8ff, escala: 2.3, aberto: st.aberto, comEspatula: true, nivel: st.nivel }),
  },
  {
    id: 'reag-solido-po',
    nome: 'Reagente sólido em pó (Metabissulfito K₂S₂O₅)',
    categoria: 'reagentes',
    tags: ['reagente', 'solido', 'po', 'metabissulfito', 'so2', 'vinho', 'ambar'],
    arquivo: 'src/estacoes/reagentes.js → frascoReagenteSolido()',
    descricao: 'Frasco âmbar para reagentes fotossensíveis em pó fino (metabissulfito de potássio / benzoato de sódio).',
    padrao: { aberto: true },
    controles: [{ id: 'aberto', tipo: 'toggle', label: 'Frasco aberto' }],
    criar: (st) => frascoReagenteSolido({ nome: 'Metabissulfito K', formula: 'K₂S₂O₅ · P.A.', tipoSolido: 'po', ambar: true, faixa: '#92400e', corSolido: 0xf6f6f0, escala: 2.3, aberto: st.aberto, comEspatula: true }),
  },
  {
    id: 'reag-solido-carvao-lev',
    nome: 'Sólidos granulares (Carvão ativado & Levedura)',
    categoria: 'reagentes',
    tags: ['reagente', 'solido', 'carvao ativado', 'levedura', 'fermento', 'vodca', 'cerveja', 'granulo'],
    arquivo: 'src/estacoes/reagentes.js → frascoReagenteSolido()',
    descricao: 'Par de frascos demonstrando grânulos negros de carvão ativado (filtração de vodca) e pellets de levedura liofilizada Saccharomyces cerevisiae.',
    padrao: { aberto: true },
    controles: [{ id: 'aberto', tipo: 'toggle', label: 'Frascos abertos' }],
    criar: (st) => {
      const g = grupo('Sólidos granulares');
      const f1 = frascoReagenteSolido({ nome: 'Carvão ativado', formula: 'C (granular)', faixa: '#334155', tipoSolido: 'carvao', corSolido: 0x1b1e24, escala: 2.0, aberto: st.aberto });
      f1.position.x = -0.22;
      const f2 = frascoReagenteSolido({ nome: 'Levedura T58', formula: 'S. cerevisiae', faixa: '#b45309', perigo: null, tipoSolido: 'levedura', corSolido: 0xdcc694, escala: 2.0, aberto: st.aberto });
      f2.position.x = 0.22;
      g.add(f1, f2);
      return g;
    },
  },
  {
    id: 'reag-saco',
    nome: 'Saco de insumo sólido (Malte / Açúcar)',
    categoria: 'reagentes',
    tags: ['saco', 'insumo', 'solido', 'malte', 'acucar', 'cevada', 'xarope'],
    arquivo: 'src/estacoes/reagentes.js → sacoInsumo()',
    descricao: 'Saco kraft/aniagem com amarração e grãos ou cristais de açúcar visíveis na boca aberta.',
    padrao: { aberto: true },
    controles: [{ id: 'aberto', tipo: 'toggle', label: 'Boca aberta' }],
    criar: (st) => sacoInsumo({ nome: 'Malte Pilsen / Açúcar', aberto: st.aberto, escala: 1.35 }),
  },
  {
    id: 'reag-botanicos',
    nome: 'Botânicos & Lúpulo (Zimbro, Coentro, Pellets)',
    categoria: 'reagentes',
    tags: ['botanicos', 'zimbro', 'coentro', 'lupulo', 'especiarias', 'solido', 'gim', 'cerveja'],
    arquivo: 'src/estacoes/reagentes.js → tigelaBotanicos()',
    descricao: 'Tigelas de vidro contendo bagas de zimbro, sementes de coentro, pellets de lúpulo e canela/especiarias.',
    padrao: {},
    controles: [],
    criar: () => {
      const g = grupo('Tigelas de botânicos');
      const tipos = ['zimbro', 'coentro', 'lupulo', 'especiarias'];
      tipos.forEach((tp, i) => {
        const t = tigelaBotanicos({ tipo: tp, escala: 1.6 });
        t.position.set((i % 2 ? 0.22 : -0.22), 0, i < 2 ? -0.18 : 0.18);
        g.add(t);
      });
      return g;
    },
  },
  {
    id: 'reag-liquidos',
    nome: 'Reagentes líquidos (HDPE, Âmbar e Conta-gotas)',
    categoria: 'reagentes',
    tags: ['reagente', 'liquido', 'naoh', 'fenolftaleina', 'iodo', 'tampao', 'ambar', 'conta-gotas', 'simoens'],
    arquivo: 'src/estacoes/reagentes.js → frascoReagenteLiquido()',
    descricao: 'Trio de frascos de reagentes líquidos: NaOH 0,1 N em HDPE com tampa azul, Álcool 92,8° INPM em vidro âmbar GL45 e conta-gotas de Fenolftaleína 1%.',
    padrao: { nivel: 0.76 },
    controles: [{ id: 'nivel', tipo: 'slider', label: 'Nível do reagente', min: 0.1, max: 0.92, passo: 0.05 }],
    criar: (st) => {
      const g = grupo('Reagentes líquidos');
      const f1 = frascoReagenteLiquido({ nome: 'NaOH 0,1 N', formula: 'NaOH (aq)', plastico: true, perigo: '!', nivel: st.nivel, escala: 2.0 }); f1.position.x = -0.26;
      const f2 = frascoReagenteLiquido({ nome: 'Álcool 92,8° INPM', formula: 'C₂H₅OH', ambar: true, faixa: '#dc2626', perigo: '🔥', corTampa: 0xdc2626, nivel: st.nivel, escala: 2.0 }); f2.position.x = 0.02;
      const f3 = frascoReagenteLiquido({ nome: 'Fenolftaleína 1%', formula: 'Indicador pH', ambar: true, contaGotas: true, faixa: '#db2777', corLiquido: 0xfef0f6, nivel: st.nivel, escala: 2.2 }); f3.position.x = 0.26;
      g.add(f1, f2, f3);
      return g;
    },
  },
  {
    id: 'reag-bombona',
    nome: 'Bombona industrial 20 L (Álcool / Insumo líquido)',
    categoria: 'reagentes',
    tags: ['bombona', 'liquido', 'reagente', 'alcool base', 'industrial'],
    arquivo: 'src/estacoes/reagentes.js → bombonaLiquido()',
    descricao: 'Bombona HDPE de 20 litros com visor lateral de nível, alça integrada e rótulo de processo.',
    padrao: {},
    controles: [],
    criar: () => bombonaLiquido({ nome: 'Álcool agrícola 96%', formula: 'C₂H₅OH', escala: 1.9 }),
  },
  {
    id: 'reag-gas-cilindro',
    nome: 'Cilindro de gás comprimido (CO₂ alimentício)',
    categoria: 'reagentes',
    tags: ['gas', 'gasoso', 'co2', 'cilindro', 'regulador', 'manometro', 'reagente', 'carbonatacao'],
    arquivo: 'src/estacoes/reagentes.js → cilindroGas()',
    descricao: 'Cilindro sem costura de CO₂ grau alimentício com válvula de latão, volante, regulador de 2 manômetros, rótulo classe 2.2 e pluma de descarga.',
    padrao: { pressao: 3.4, ativo: true },
    controles: [
      { id: 'pressao', tipo: 'slider', label: 'Pressão de saída (atm)', min: 0, max: 6, passo: 0.2 },
      { id: 'ativo', tipo: 'toggle', label: 'Descarga gasosa visível' },
    ],
    criar: (st) => cilindroGas({ gas: 'CO₂', getPressao: () => st.pressao, getAtivo: () => st.ativo, escala: 1.15 }),
  },
  {
    id: 'lab-descarte-quimico',
    nome: 'Estação de Descarte Químico (Orgânico / Inorgânico / Vidro / Papel)',
    categoria: 'vidrarias',
    tags: ['descarte', 'organico', 'inorganico', 'residuo', 'bombona', 'descarpack', 'vidro', 'seguranca'],
    arquivo: 'src/estacoes/lab/expansao_lab.js → estacaoDescarte()',
    descricao: 'Bacia de contenção amarela com bombonas de descarte orgânico, inorgânico, metais/iodo, coletor Descarpack de vidrarias quebradas e lixeira de papel com tampas articuladas.',
    padrao: { tampasAbertas: false },
    controles: [{ id: 'tampasAbertas', tipo: 'toggle', label: 'Abrir funis e tampas' }],
    criar: (st) => estacaoDescarte({ escala: 1.0, getAberto: () => !!st.tampasAbertas }),
  },
  {
    id: 'lab-torreta-tomadas',
    nome: 'Torreta de Tomadas NBR 14136 (127V / 220V)',
    categoria: 'vidrarias',
    tags: ['tomada', 'energia', 'eletrica', 'bancada', 'disjuntor', 'nbr14136'],
    arquivo: 'src/estacoes/lab/bancada.js → torretaTomadas()',
    descricao: 'Régua laboratorial em alumínio com 3 tomadas 3-pinos padrão NBR 14136, etiqueta de tensão, disjuntor iluminado e LED piloto.',
    padrao: { altaTensao: true },
    controles: [{ id: 'altaTensao', tipo: 'toggle', label: 'Etiqueta 220V (vs 127V)' }],
    criar: (st) => {
      const m = torretaTomadas({ n: 3, tensao: st.altaTensao ? '220V' : '127V' });
      m.scale.setScalar(2.4);
      return m;
    },
  },
  {
    id: 'reag-gas-pluma',
    nome: 'Fase gasosa / Efervescência (CO₂ e Vapor)',
    categoria: 'reagentes',
    tags: ['gas', 'gasoso', 'vapor', 'co2', 'bolhas', 'pluma', 'efervescencia'],
    arquivo: 'src/estacoes/reagentes.js → plumaGasosa()',
    descricao: 'Difusor poroso com microbolhas ascendentes e pluma translúcida de CO₂ ou vapor de destilação.',
    padrao: { taxa: 0.9, vapor: false },
    controles: [
      { id: 'taxa', tipo: 'slider', label: 'Intensidade da emissão gasosa', min: 0, max: 1, passo: 0.05 },
      { id: 'vapor', tipo: 'toggle', label: 'Modo vapor (vs CO₂)' },
    ],
    criar: (st) => plumaGasosa({ tipo: st.vapor ? 'vapor' : 'co2', getTaxa: () => st.taxa, raio: 0.3, altura: 1.0 }),
  },
  {
    id: 'bio-camara-neubauer',
    nome: 'Câmara de Neubauer melhorada',
    categoria: 'vidrarias',
    tags: ['neubauer', 'hemocitometro', 'reticulo', 'contagem', 'laminula'],
    arquivo: 'src/estacoes/micro_espectro.js → camaraNeubauer3D()',
    descricao: 'Modelo ampliado para inspeção. A lâmina tem dois retículos gravados de 3 × 3 mm e a lamínula repousa sobre os apoios, a 0,1 mm do plano de contagem.',
    distanciaCamera: 1.25,
    anguloCamera: { phi: 0.84 },
    unidadesPorMm: ESCALA_NEUBAUER_MM,
    padrao: { grade: true, laminula: true, corada: false },
    controles: [
      { id: 'grade', tipo: 'toggle', label: 'Retículos gravados' },
      { id: 'laminula', tipo: 'toggle', label: 'Lamínula sobre os apoios' },
      { id: 'corada', tipo: 'toggle', label: 'Amostra corada' },
    ],
    criar: (st) => camaraNeubauer3D({ getGrade: () => st.grade, getLaminula: () => st.laminula, getCorada: () => st.corada }),
  },
  {
    id: 'bio-microscopio-optico',
    nome: 'Microscópio Óptico Binocular (Neubauer · Zeiss/Leica)',
    categoria: 'vidrarias',
    tags: ['microscopio', 'levedura', 'neubauer', 'azul', 'metileno', 'celula', 'contaminacao', 'microbiologia', 'objetiva'],
    arquivo: 'src/estacoes/micro_espectro.js → microscopioOptico3D()',
    descricao: 'Microscópio óptico binocular com revólver de 4 objetivas (4×, 10×, 40×, 100× óleo), condensador Abbe, feixe Köhler, platina X/Y com câmara de Neubauer e ocular ao vivo mostrando morfologia de cepas, cicatrizes de geração (G1–G6) e contaminantes.',
    padrao: { objetiva: 2, foco: 0.5, luz: 0.85, azulMetileno: true, cepa: 'ca11', contaminante: 'nenhum', geracao: 1 },
    controles: [
      { id: 'objetiva', tipo: 'escolha', label: 'Objetiva no revólver', opcoes: [[0, '4× (40×)'], [1, '10× (100×)'], [2, '40× (Neubauer)'], [3, '100× Óleo']] },
      { id: 'foco', tipo: 'slider', label: 'Foco macrométrico (ótimo = 0,50)', min: 0.1, max: 0.9, passo: 0.02 },
      { id: 'luz', tipo: 'slider', label: 'Iluminador Köhler', min: 0.2, max: 1.0, passo: 0.05 },
      { id: 'azulMetileno', tipo: 'toggle', label: 'Corante Azul de Metileno 0,01%' },
      { id: 'cepa', tipo: 'escolha', label: 'Cepa na lâmina', opcoes: LISTA_CEPAS.map((c) => [c.id, c.id.toUpperCase()]) },
      { id: 'contaminante', tipo: 'escolha', label: 'Contaminante', opcoes: Object.values(CONTAMINANTES).map((c) => [c.id, c.id === 'nenhum' ? 'Limpa' : c.nome.split(' ')[0]]) },
      { id: 'geracao', tipo: 'slider', label: 'Geração da lama (cicatrizes)', min: 1, max: 6, passo: 1 },
    ],
    criar: (st) => microscopioOptico3D({
      escala: 1.85,
      getObjetiva: () => st.objetiva,
      getMacro: () => st.foco,
      getMicro: () => 0.5,
      getLuz: () => st.luz,
      getAzulMetileno: () => st.azulMetileno,
      getOleo: () => st.objetiva === 3,
    }),
  },
  {
    id: 'bio-espectrometro-edx',
    nome: 'Espectrômetro Shimadzu Rayny EDX-720 & UV-Vis (OD600)',
    categoria: 'vidrarias',
    tags: ['espectrometro', 'edx', 'rayny', 'shimadzu', 'uvvis', 'od600', 'cobre', 'minerais', 'raios-x'],
    arquivo: 'src/estacoes/micro_espectro.js → espectrometroEDX()',
    descricao: 'Espectrômetro de Fluorescência de Raios-X Shimadzu Rayny EDX-720 com cúpula motorizada, carrossel de 12 posições, feixes fluorescentes, monitor ao vivo em keV (K, P, Mg, Ca, Zn e limite de Cu 5 mg/L MAPA) e modo UV-Vis OD600/Cor.',
    padrao: { fechada: true, lendo: true, modo: 'edx', amostra: 'cachaca' },
    controles: [
      { id: 'fechada', tipo: 'toggle', label: 'Câmara fechada (CLOSE / OPEN)' },
      { id: 'lendo', tipo: 'toggle', label: 'Feixe ativo (START / STOP)' },
      { id: 'modo', tipo: 'escolha', label: 'Modo espectral', opcoes: [['edx', 'EDX-720 (keV)'], ['uvvis', 'UV-Vis (OD600)']] },
      { id: 'amostra', tipo: 'escolha', label: 'Matriz de bebida', opcoes: [['cachaca', 'Cachaça'], ['cerveja', 'Cerveja'], ['vinho', 'Vinho'], ['hidromel', 'Hidromel']] },
    ],
    criar: (st) => espectrometroEDX({
      escala: 1.35,
      getFechada: () => st.fechada,
      getLendo: () => st.lendo,
      getModo: () => st.modo,
      getDados: () => ({
        od600: st.amostra === 'cerveja' ? 1.48 : st.amostra === 'vinho' ? 1.12 : 0.92,
        abs420: st.amostra === 'cerveja' ? 0.62 : st.amostra === 'vinho' ? 0.95 : 0.18,
        abs520: st.amostra === 'vinho' ? 1.32 : 0.24,
        elementos: elementosEDXParaAmostra({ abv: st.amostra === 'cachaca' ? 42 : 11, avG100: 0.04, leveduraNutricao: 0.95 }, st.amostra),
      }),
      comMonitor: true,
    }),
  },
  {
    id: 'bio-leveduras-bancada',
    nome: 'Estação de Leveduras, Ativação & Reaproveitamento de Lama',
    categoria: 'reagentes',
    tags: ['levedura', 'ca11', 'caipira', 'pao', 'fermoale', 'lalvin', 'ec1118', 'redstar', 'levulia', 'lama', 'ativacao'],
    arquivo: 'src/estacoes/micro_espectro.js → estacaoLevedura3D()',
    descricao: 'Compare nove embalagens de levedura e um pote de pé-de-cuba. Na bancada, veja a reidratação, o nutriente YAN e as três camadas do cone Imhoff.',
    anguloCamera: { theta: 0.12, phi: 1.12 },
    distanciaCamera: 1.35,
    padrao: { ativa: true, lama: true, contaminada: false },
    controles: [
      { id: 'ativa', tipo: 'toggle', label: 'Espuma de reidratação' },
      { id: 'lama', tipo: 'toggle', label: 'Camadas sedimentadas' },
      { id: 'contaminada', tipo: 'toggle', label: 'Película branca de contaminação' },
    ],
    criar: (st) => estacaoLevedura3D({
      escala: 1.55,
      getAtiva: () => st.ativa,
      getLama: () => st.lama,
      getContaminada: () => st.contaminada,
    }),
  },
  {
    id: 'bio-celulas-levedura-3d',
    nome: 'Morfologia Microscópica 3D (Leveduras, Brotamento & Contaminantes)',
    categoria: 'vidrarias',
    tags: ['celula', 'levedura', 'morfologia', 'brotamento', 'cicatriz', 'lactobacillus', 'acetobacter', 'brettanomyces', 'microbiologia'],
    arquivo: 'src/estacoes/micro_espectro.js → celulasLevedura3D()',
    descricao: 'Diorama macro 3D comparando variações biológicas intra-cepa e inter-cepas (CA-11, Caipira heterogênea, Pão esférica com vacúolos, Fermoale floculante, Non-Saccharomyces pequena, Modificada), brotamento vivo, cicatrizes de geração G1–G6, Azul de Metileno e bactérias/fungos contaminantes.',
    padrao: { cepa: 'ca11', contaminante: 'nenhum', azulMetileno: true, geracao: 2 },
    controles: [
      { id: 'cepa', tipo: 'escolha', label: 'Cepa de levedura', opcoes: LISTA_CEPAS.map((c) => [c.id, c.id.toUpperCase()]) },
      { id: 'contaminante', tipo: 'escolha', label: 'Contaminante microbiano', opcoes: Object.values(CONTAMINANTES).map((c) => [c.id, c.id === 'nenhum' ? 'Nenhum' : c.nome.split(' ')[0]]) },
      { id: 'azulMetileno', tipo: 'toggle', label: 'Corar células mortas (Azul Met.)' },
      { id: 'geracao', tipo: 'slider', label: 'Geração da lama (G1–G6)', min: 1, max: 6, passo: 1 },
    ],
    criar: (st) => celulasLevedura3D({
      escala: 1.45,
      getCepa: () => st.cepa,
      getContaminante: () => st.contaminante,
      getAzulMetileno: () => st.azulMetileno,
      getGeracao: () => st.geracao,
    }),
  },
];

const idsLimpeza = new Set(['jogo-pia-adega','jogo-farmacia-purificador-ar']);
const categoriaUnificada = item => item.id.startsWith('jogo-higiene-')||idsLimpeza.has(item.id)
  ? {...item,categoriasExtras:['limpeza']} : item.categoria==='jogo-lab' ? {...item,categoria:'vidrarias'} : item;

CATALOGO_MODELOS.push(...[...MODELOS_FIXOS_JOGO,...MODELOS_OFICINA,...MODELOS_LIMPEZA,...MODELOS_PRODUTOS_JOGO,...MODELOS_PERSONAGENS_JOGO,...MODELOS_HORTA_JOGO,...MODELOS_ANIMACOES_JOGO,...MODELOS_LIVROS_JOGO.map(m=>({...m,aliases:[...new Set([...(m.aliases??[]),m.idLegado].filter(Boolean))]}))].map(categoriaUnificada));

let cargaDoCampus;
export function completarCatalogoJogo(){
  return cargaDoCampus??=carregarModelosDoCampus().then(entradas=>{
    const ids=new Set(CATALOGO_MODELOS.map(x=>x.id));
    const nomesOficina=new Set(MODELOS_OFICINA.map(x=>x.nome));
    for(const item of entradas)if(!ids.has(item.id)&&!nomesOficina.has(item.nome)){ids.add(item.id);CATALOGO_MODELOS.push(categoriaUnificada(item));}
    const porId=new Map(CATALOGO_MODELOS.map(x=>[x.id,x]));
    const aliasesInscritos=new Set(CATALOGO_MODELOS.flatMap(x=>x.aliases??[]));
    for(const [antigo,id] of LINKS_CAMPUS){
      const alvo=porId.get(id);
      if(alvo&&!porId.has(antigo)&&!aliasesInscritos.has(antigo)){
        alvo.aliases=[...(alvo.aliases??[]),antigo];aliasesInscritos.add(antigo);
      }
    }
    return CATALOGO_MODELOS;
  }).catch(erro=>{cargaDoCampus=null;throw erro;});
}

// Distância para encaixar as oito quinas com margem mesmo em telas estreitas.
function enquadrarAmbiente(perfil,aspecto){
  const {theta,phi}=perfil;
  const a=Math.max(.40,Number.isFinite(aspecto)?aspecto:1);
  if(perfil.olhar)return {alvo:new THREE.Vector3(...perfil.olhar),raio:perfil.raio,theta,phi};
  const [min,max]=perfil.limites, alvo=new THREE.Vector3(...min).lerp(new THREE.Vector3(...max),.5);
  const direcao=new THREE.Vector3(Math.sin(phi)*Math.sin(theta),Math.cos(phi),Math.sin(phi)*Math.cos(theta));
  const horizontal=new THREE.Vector3(Math.cos(theta),0,-Math.sin(theta));
  const vertical=new THREE.Vector3().crossVectors(direcao,horizontal);
  const tangente=Math.tan(Math.PI/8)*.86, canto=new THREE.Vector3();
  let raio=perfil.raioMinimo;
  for(const x of [min[0],max[0]])for(const y of [min[1],max[1]])for(const z of [min[2],max[2]]){
    canto.set(x,y,z).sub(alvo);
    raio=Math.max(raio,canto.dot(direcao)+Math.max(
      Math.abs(canto.dot(horizontal))/(tangente*a),Math.abs(canto.dot(vertical))/tangente));
  }
  return {alvo,raio,theta,phi};
}

/** Monta a cena de vitrine 3D do catálogo com pedestal estático (giro opcional), enquadramento automático e telemetria. */
export function montarCenaCatalogo(item, st, { getGirar = () => false } = {}) {
  const g = grupo(`Catálogo: ${item.nome}`);
  const perfil=item.perfilCenario;
  // Nas fichas de mapa, a base original já faz parte da paisagem. Na ficha
  // de céu, o cenário veio do campus sem o chão — complete a vista local.
  if(!perfil||perfil.olhar){
    const chao = piso(perfil?330:50, perfil?'gramaVinicola':'pisoLab');
    chao.position.y = -0.08;
    g.add(chao);
  }

  const palco = new THREE.Group();
  g.add(palco);

  const modelo = item.criar(st);
  palco.add(modelo);
  if(perfil?.limites&&perfil.phi<.90){
    // Na vista aérea, a camada de nuvens baixas cobria o caminho e telhados.
    const ambiente=modelo.getObjectByName('Céu, Nuvens e Floresta');
    ambiente?.children.find(o=>o.isInstancedMesh&&o.geometry.type==='SphereGeometry'&&o.material.transparent)?.layers.disable(0);
  }

  // Aplica o estado inicial antes de medir a bounding box (evita folga/sombra deslocada ou zoom distante em mudas)
  atualizarArvore(modelo, { t: 0, dt: 0.016, frameFixo: 0 });
  modelo.updateWorldMatrix(true, true);
  const box = new THREE.Box3();
  const tmp = new THREE.Box3();
  modelo.traverse((o) => {
    if (!o.isMesh) return;
    let vis = true;
    for (let p = o; p; p = p.parent) if (!p.visible) { vis = false; break; }
    if (!vis) return;
    tmp.setFromObject(o);
    if (!tmp.isEmpty()) box.union(tmp);
  });
  if (box.isEmpty()) box.setFromObject(modelo);
  const centro = box.getCenter(new THREE.Vector3());
  const tam = box.getSize(new THREE.Vector3());
  if (!perfil && Number.isFinite(centro.x)) {
    modelo.position.x -= centro.x;
    modelo.position.z -= centro.z;
    modelo.position.y -= box.min.y;
  }

  if(!perfil){
    const rPed = item.macro ? Math.max(.058,Math.hypot(tam.x,tam.z)*.64+.016) : Math.max(0.42, Math.min(9.5, Math.hypot(tam.x, tam.z) * 0.62 + 0.18));
    const alturaPedestal=item.macro?.024:.08;
    const ped = cilindro(rPed, rPed * 1.04, alturaPedestal, 'inoxEscuro', 0x4b5563, 40);
    ped.material = ped.material.clone();
    ped.material.polygonOffset = true;
    ped.material.polygonOffsetFactor = 2;
    ped.material.polygonOffsetUnits = 2;
    ped.position.y = -alturaPedestal/2;
    ped.receiveShadow = true;
    ped.castShadow = false;
    palco.add(ped);
    const aro = malha(new THREE.TorusGeometry(rPed, Math.min(0.03, rPed * 0.018), 8, 48), 'inox');
    aro.rotation.x = Math.PI / 2;
    aro.position.y = -0.002;
    palco.add(aro);
  }

  // Função auxiliar para reenquadrar câmera dinamicamente (ex.: após arrastar o slider de muda → madura)
  const reenquadrar = () => {
    atualizarArvore(modelo, { t: 0, dt: 0.016, frameFixo: 0 });
    modelo.updateWorldMatrix(true, true);
    const b2 = new THREE.Box3();
    modelo.traverse((o) => {
      if (!o.isMesh) return;
      let vis = true;
      for (let p = o; p; p = p.parent) if (!p.visible) { vis = false; break; }
      if (!vis) return;
      tmp.setFromObject(o);
      if (!tmp.isEmpty()) b2.union(tmp);
    });
    if (b2.isEmpty()) return null;
    const s2 = b2.getSize(new THREE.Vector3());
    return {
      alvo: new THREE.Vector3(0, Math.max(item.macro ? .015 : .14, s2.y * .48), 0),
      raio: Math.max(item.macro ? .15 : .65, s2.length() * (item.distanciaCamera ?? 1.55)),
      ...item.anguloCamera,
    };
  };

  // Contagem de malhas e vértices para inspeção técnica
  let malhas = 0, triangulos = 0;
  modelo.traverse((o) => {
    if (o.isMesh) {
      const mult = o.isInstancedMesh ? o.count : 1;
      malhas += 1;
      const geo = o.geometry;
      const tris = geo.index ? geo.index.count / 3 : (geo.attributes.position?.count || 0) / 3;
      triangulos += Math.round(tris * mult);
    }
  });

  aoAtualizar(palco, (anim) => {
    if (getGirar()) palco.rotation.y += (anim?.dt ?? 0.016) * 0.42;
  });

  const diag = Math.max(item.macro ? .09 : .55, tam.length());
  const camera = {
    alvo: new THREE.Vector3(0, Math.max(item.macro ? .015 : .18, tam.y * .48), 0),
    raio: Math.max(item.macro ? .15 : 0,diag * (item.distanciaCamera ?? 1.55)),
    theta: 0.58,
    phi: 1.12,
    ...item.anguloCamera,
  };

  const cena = {
    grupo: g,
    maquinas: [],
    pontos: [],
    camera,
    reenquadrar,
    raioMinimo:item.macro?.13:undefined,
    dispose: () => { modelo.userData.descartarModeloCatalogo?.(); modelo.userData.descartarCatalogo?.(); },
    ativo: () => false,
    meta: {
      dim: { x: tam.x, y: tam.y, z: tam.z },
      malhas,
      triangulos,
    },
  };
  if(perfil){
    cena.raioMinimo=perfil.raioMinimo;
    cena.ajustarEnquadramento=aspecto=>{
      cena.camera=enquadrarAmbiente(perfil,aspecto);
      cena.raioMaximo=perfil.raioMaximo??Math.max(62,cena.camera.raio*1.65);
      // Mantém horizonte e edifícios visíveis até o limite do zoom desta ficha.
      cena.alcanceCamera=Math.max(300,cena.raioMaximo+185);
    };
    cena.ajustarEnquadramento(1);
    cena.reenquadrar=()=>cena.camera;
  }
  return cena;
}
