export const TOTAL_DURATION = 110; // 1:50 total flight across 22 physically nested scales

export const CHAPTERS = [
  {
    id: 'quark',
    time: 0.0,
    exponent: -18,
    scaleLabel: '10⁻¹⁸ m',
    unitName: 'attômetro',
    subject: 'Quark Elementar',
    detail: 'A menor partícula elementar já detectada vibra na espuma quântica do vácuo.',
    science: 'Quarks são partículas fundamentais no Modelo Padrão, com limite superior de raio abaixo de 10⁻¹⁸ m medido em colisões de altíssima energia no LHC (CERN).',
    actions: ['pulse'],
    camPos: [0, 0.35, 7.2],
    camTarget: [0, 0, 0],
    fov: 44,
    bloom: 0.76,
    bg: '#05060b',
    starOpacity: 0.06,
    accentColor: '#ff9654'
  },
  {
    id: 'proton',
    time: 5.0,
    exponent: -15,
    scaleLabel: '10⁻¹⁵ m',
    unitName: 'femtômetro',
    subject: 'Interior de um Próton',
    detail: 'Dois quarks up e um quark down confinados por filamentos pulsantes de glúons.',
    science: 'Mais de 98% da massa de um próton vem da energia cinética dos quarks e da tensão dos campos de glúons da cromodinâmica quântica.',
    actions: ['pulse'],
    camPos: [0.3, 0.45, 8.2],
    camTarget: [0, 0, 0],
    fov: 44,
    bloom: 0.74,
    bg: '#06070d',
    starOpacity: 0.08,
    accentColor: '#ff7b47'
  },
  {
    id: 'nucleus',
    time: 10.0,
    exponent: -14,
    scaleLabel: '10⁻¹⁴ m',
    unitName: '10 femtômetros',
    subject: 'Núcleo de Carbono-12',
    detail: 'Seis prótons e seis nêutrons unidos pela força nuclear forte. Clique em um núcleon para inspecionar.',
    science: 'O núcleo de Carbono-12 concentra 99,97% da massa do átomo em um volume cem mil vezes menor em diâmetro que a nuvem eletrônica.',
    actions: ['pulse'],
    inspectNucleons: true,
    camPos: [0.5, 0.65, 8.8],
    camTarget: [0, 0, 0],
    fov: 44,
    bloom: 0.66,
    bg: '#060810',
    starOpacity: 0.1,
    accentColor: '#7cb8ff'
  },
  {
    id: 'atom',
    time: 15.0,
    exponent: -10,
    scaleLabel: '10⁻¹⁰ m',
    unitName: 'angstrom',
    subject: 'Átomo de Carbono',
    detail: 'Lobos quânticos traçam a probabilidade de encontrar os seis elétrons ao redor do núcleo.',
    science: 'Os elétrons comportam-se como ondas estacionárias distribuídas em orbitais 1s e 2p, formando a espinha dorsal química das moléculas orgânicas.',
    actions: ['pulse'],
    camPos: [1.1, 1.0, 10.2],
    camTarget: [0, 0, 0],
    fov: 45,
    bloom: 0.7,
    bg: '#050912',
    starOpacity: 0.12,
    accentColor: '#66d9ff'
  },
  {
    id: 'nucleotide',
    time: 20.0,
    exponent: -9.3,
    scaleLabel: '5×10⁻¹⁰ m',
    unitName: '0,5 nanômetro',
    subject: 'Par de Bases & Pontes de Hidrogênio',
    detail: 'Átomos de carbono, nitrogênio e oxigênio formam anéis moleculares de Adenina e Timina unidos por pontes de hidrogênio.',
    science: 'Cada degrau do DNA é um par complementar (Adenina–Timina ou Citosina–Guanina) mantido unido por pontes de hidrogênio eletrostáticas precisas.',
    actions: ['pulse'],
    camPos: [0.4, 0.8, 9.6],
    camTarget: [0, 0, 0],
    fov: 44,
    bloom: 0.62,
    bg: '#050a13',
    starOpacity: 0.1,
    accentColor: '#58e8c8'
  },
  {
    id: 'dna',
    time: 25.0,
    exponent: -8.7,
    scaleLabel: '2×10⁻⁹ m',
    unitName: '2 nanômetros',
    subject: 'Dupla Hélice de DNA',
    detail: 'Milhões de pares de bases empilham-se em duas fitas helicoidais que codificam a arquitetura da vida.',
    science: 'A dupla hélice tem ~2 nm de diâmetro com sulcos maior e menor assimétricos; todo o DNA de uma célula humana desenrolado mede cerca de 2 metros.',
    actions: ['pulse'],
    camPos: [0.0, 0.5, 10.8],
    camTarget: [0, 0, 0],
    fov: 44,
    bloom: 0.6,
    bg: '#050b12',
    starOpacity: 0.1,
    accentColor: '#58e8c8'
  },
  {
    id: 'chromatin',
    time: 30.0,
    exponent: -7.5,
    scaleLabel: '3×10⁻⁸ m',
    unitName: '30 nanômetros',
    subject: 'Cromatina & Nucleossomos',
    detail: 'A fita de DNA enrola-se em torno de núcleos proteicos de histonas para caber dentro do núcleo celular.',
    science: 'Em cada nucleossomo, 147 pares de bases dão 1,65 volta em torno de um octâmero de proteínas histonas, compactando o genoma milhares de vezes.',
    actions: ['pulse'],
    camPos: [0.9, 1.1, 10.6],
    camTarget: [0, 0, 0],
    fov: 44,
    bloom: 0.58,
    bg: '#070914',
    starOpacity: 0.08,
    accentColor: '#d9a4ff'
  },
  {
    id: 'cell',
    time: 35.0,
    exponent: -5,
    scaleLabel: '10⁻⁵ m',
    unitName: '10 micrômetros',
    subject: 'Célula Humana',
    detail: 'O núcleo guarda a cromatina, cercado por mitocôndrias, complexo de Golgi e fibras do citoesqueleto.',
    science: 'O corpo humano contém cerca de 30 trilhões de células eucariontes, cada uma operando como uma usina bioquímica autônoma.',
    actions: [],
    camPos: [0.9, 1.1, 11.0],
    camTarget: [0, 0, 0],
    fov: 44,
    bloom: 0.54,
    bg: '#060a11',
    starOpacity: 0.06,
    accentColor: '#67c8f7'
  },
  {
    id: 'bloodstream',
    time: 40.0,
    exponent: -4,
    scaleLabel: '10⁻⁴ m',
    unitName: '100 micrômetros',
    subject: 'Capilar & Hemácias',
    detail: 'Células de defesa e glóbulos vermelhos bicôncavos deslizam juntos pelo plasma dentro de um microcapilar.',
    science: 'Cada hemácia (~7,5 µm) possui formato bicôncavo flexível para maximizar a troca de oxigênio ao atravessar capilares microscópicos.',
    actions: [],
    camPos: [0.3, 0.3, 10.2],
    camTarget: [0, 0, 0],
    fov: 45,
    bloom: 0.48,
    bg: '#100508',
    starOpacity: 0.04,
    accentColor: '#ff6b6b'
  },
  {
    id: 'vascular_hand',
    time: 45.0,
    exponent: -1.3,
    scaleLabel: '5×10⁻² m',
    unitName: 'centímetros',
    subject: 'Rede Vascular & Mão Humana',
    detail: 'Milhares de capilares ramificam-se em artérias e veias pulsantes irrigando cada dedo da mão humana.',
    science: 'O sistema circulatório humano reúne quase 100.000 km de vasos sanguíneos — o suficiente para dar mais de duas voltas ao redor da Terra.',
    actions: ['pulse'],
    camPos: [0.6, 0.6, 10.4],
    camTarget: [0, 0.2, 0],
    fov: 44,
    bloom: 0.56,
    bg: '#09060c',
    starOpacity: 0.08,
    accentColor: '#ff7a70'
  },
  {
    id: 'human',
    time: 50.0,
    exponent: 0,
    scaleLabel: '10⁰ m',
    unitName: 'metro',
    subject: 'Escala Humana',
    detail: 'Um observador sobre um pico rochoso sob a Via Láctea — o ponto médio entre o quark e o cosmos.',
    science: 'Em escala logarítmica, um ser humano (~1,7 m) situa-se quase exatamente no centro entre o diâmetro de um núcleo atômico e o diâmetro do Sistema Solar.',
    actions: [],
    camPos: [0.65, 1.52, 4.95],
    camTarget: [-0.08, 1.08, 0.05],
    fov: 43,
    bloom: 0.48,
    bg: '#060a14',
    starOpacity: 0.65,
    accentColor: '#ffd29c'
  },
  {
    id: 'mountain_valley',
    time: 55.0,
    exponent: 3,
    scaleLabel: '10³ m',
    unitName: 'quilômetro',
    subject: 'Vale & Cordilheira Alpina',
    detail: 'O pico rochoso dá lugar a um anfiteatro de montanhas nevadas, florestas de coníferas e um lago espelhado.',
    science: 'Forças tectônicas e erosão glacial esculpem cordilheiras de vários quilômetros de altura, visíveis diretamente da órbita terrestre.',
    actions: [],
    camPos: [1.4, 7.8, 13.8],
    camTarget: [0, -0.45, -0.6],
    fov: 45,
    bloom: 0.34,
    bg: '#070e1c',
    starOpacity: 0.4,
    accentColor: '#a6d2ff'
  },
  {
    id: 'low_orbit',
    time: 60.0,
    exponent: 5.6,
    scaleLabel: '4×10⁵ m',
    unitName: '400 km · órbita baixa',
    subject: 'Órbita Baixa & Estação Espacial',
    detail: 'A 400 km acima das cordilheiras, a Estação Espacial desliza sobre a curvatura da Terra e auroras boreais.',
    science: 'Em órbita baixa terrestre, astronautas completam 16 voltas por dia a 27.600 km/h enquanto partículas solares criam cortinas de aurora na termosfera.',
    actions: [],
    camPos: [1.5, 2.8, 10.2],
    camTarget: [0, 0.55, 0.2],
    fov: 44,
    bloom: 0.54,
    bg: '#040710',
    starOpacity: 0.82,
    accentColor: '#56f5b0'
  },
  {
    id: 'earth',
    time: 65.0,
    exponent: 7.1,
    scaleLabel: '10⁷ m',
    unitName: '12.742 km',
    subject: 'Planeta Terra',
    detail: 'O horizonte curvo fecha-se no globo inteiro: oceanos, sombras de nuvens, relevo e cidades noturnas.',
    science: 'A fina atmosfera que sustenta a vida até a Linha de Kármán (100 km) equivale a menos de 1% do diâmetro total do planeta.',
    actions: [],
    camPos: [1.0, 1.1, 9.4],
    camTarget: [0, 0, 0],
    fov: 42,
    bloom: 0.48,
    bg: '#03050b',
    starOpacity: 0.88,
    accentColor: '#69b8ff'
  },
  {
    id: 'earth_moon',
    time: 70.0,
    exponent: 8.6,
    scaleLabel: '4×10⁸ m',
    unitName: '384.400 km',
    subject: 'Sistema Terra-Lua',
    detail: 'Um salto de 1,28 segundo-luz separa nosso planeta de seu satélite natural em órbita.',
    science: 'A distância média Terra-Lua equivale a 30 diâmetros terrestres — espaço suficiente para alinhar todos os outros planetas do Sistema Solar entre eles.',
    actions: [],
    camPos: [0.7, 2.2, 12.2],
    camTarget: [0, 0, 0],
    fov: 44,
    bloom: 0.46,
    bg: '#03050a',
    starOpacity: 0.92,
    accentColor: '#c9d7ef'
  },
  {
    id: 'solar_system',
    time: 75.0,
    exponent: 12.5,
    scaleLabel: '10¹² m',
    unitName: 'bilhões de km',
    subject: 'Sistema Solar',
    detail: 'Oito planetas, anéis de Saturno, cinturão de asteroides e cometas em órbita ao redor do Sol.',
    science: 'A luz solar leva 8 minutos e 20 segundos para alcançar a Terra e mais de 4 horas para cruzar a órbita de Netuno.',
    actions: [],
    camPos: [2.2, 5.2, 14.5],
    camTarget: [0, -0.3, 0],
    fov: 46,
    bloom: 0.65,
    bg: '#03040a',
    starOpacity: 0.95,
    accentColor: '#ffbe6b'
  },
  {
    id: 'interstellar',
    time: 80.0,
    exponent: 16.5,
    scaleLabel: '10¹⁶ m',
    unitName: 'anos-luz',
    subject: 'Vizinhança Interestelar',
    detail: 'O Sol torna-se apenas uma estrela entre Alfa Centauri, Sírius e Vega em meio à nuvem interestelar local.',
    science: 'Próxima Centauri fica a 4,24 anos-luz (~40 trilhões de km) — mais de 268 mil vezes a distância entre a Terra e o Sol.',
    actions: ['pulse'],
    camPos: [1.3, 1.8, 12.4],
    camTarget: [0, 0, 0],
    fov: 46,
    bloom: 0.66,
    bg: '#04040c',
    starOpacity: 0.98,
    accentColor: '#c49eff'
  },
  {
    id: 'nebula',
    time: 85.0,
    exponent: 17.8,
    scaleLabel: '10¹⁸ m',
    unitName: 'dezenas de anos-luz',
    subject: 'Nebulosa Estelar',
    detail: 'As estrelas vizinhas revelam-se imersas em nuvens gigantes de gás ionizado e poeira onde nascem novos sóis.',
    science: 'Berçários estelares como as Nebulosas de Órion e Carina estendem-se por dezenas de anos-luz, brilhando nas emissões de hidrogênio e oxigênio.',
    actions: ['pulse'],
    camPos: [0.5, 0.9, 12.0],
    camTarget: [0, 0, 0],
    fov: 46,
    bloom: 0.7,
    bg: '#05040c',
    starOpacity: 0.94,
    accentColor: '#e879c5'
  },
  {
    id: 'milky_way',
    time: 90.0,
    exponent: 21,
    scaleLabel: '10²¹ m',
    unitName: '100.000 anos-luz',
    subject: 'Via Láctea',
    detail: 'Mais de 100 bilhões de estrelas giram em braços espirais ao redor do núcleo galáctico.',
    science: 'O Sistema Solar orbita no Braço de Órion a ~26.000 anos-luz de Sagitário A*, levando cerca de 230 milhões de anos para completar uma volta.',
    actions: ['fly'],
    camPos: [0.8, 5.2, 12.6],
    camTarget: [0, 0, 0],
    fov: 46,
    bloom: 0.6,
    bg: '#03040a',
    starOpacity: 0.82,
    accentColor: '#ffd9a8'
  },
  {
    id: 'local_group',
    time: 95.0,
    exponent: 22.5,
    scaleLabel: '10²² m',
    unitName: '10 milhões de anos-luz',
    subject: 'Grupo Local de Galáxias',
    detail: 'Via Láctea, Andrômeda (M31), Triângulo (M33) e dezenas de galáxias satélites unidas pela gravidade.',
    science: 'Andrômeda aproxima-se da Via Láctea a ~110 km/s; em cerca de 4,5 bilhões de anos as duas galáxias espirais irão se fundir.',
    actions: ['fly'],
    camPos: [2.0, 4.2, 14.8],
    camTarget: [0, 0, 0],
    fov: 47,
    bloom: 0.62,
    bg: '#030409',
    starOpacity: 0.68,
    accentColor: '#a6c8ff'
  },
  {
    id: 'laniakea',
    time: 100.0,
    exponent: 23.7,
    scaleLabel: '5×10²³ m',
    unitName: '520 milhões de anos-luz',
    subject: 'Superaglomerado Laniakea',
    detail: 'Cem mil galáxias fluem em rios gravitacionais convergindo em direção ao Grande Atrator.',
    science: 'Mapeado em 2014 por Tully e colaboradores, Laniakea ("céu incomensurável" em havaiano) reúne cerca de 100.000 galáxias em uma bacia gravitacional comum.',
    actions: ['fly'],
    camPos: [0.4, 3.6, 14.8],
    camTarget: [0, 0, 0],
    fov: 47,
    bloom: 0.66,
    bg: '#020309',
    starOpacity: 0.56,
    accentColor: '#ffb580'
  },
  {
    id: 'cosmic_web',
    time: 105.0,
    exponent: 26,
    scaleLabel: '10²⁶ m',
    unitName: '93 bilhões de anos-luz',
    subject: 'Teia Cósmica & Universo Observável',
    detail: 'Bilhões de galáxias entrelaçadas em filamentos luminosos dentro do horizonte do universo observável.',
    science: 'Na maior escala conhecida, filamentos de matéria escura e galáxias cercam vastos vazios cósmicos, delimitados pelo horizonte da Radiação Cósmica de Fundo.',
    actions: ['fly'],
    camPos: [0.0, 2.2, 15.8],
    camTarget: [0, 0, 0],
    fov: 48,
    bloom: 0.68,
    bg: '#020308',
    starOpacity: 0.45,
    accentColor: '#c9a6ff'
  }
];

// Legendas fora da linha do tempo. O id também dá nome ao arquivo de narração.
export const EXTRA_CAPTIONS = {
  proton: {
    id: 'legenda-proton',
    subject: 'Próton',
    detail: 'Dois quarks up e um quark down · Carga elétrica +1 · Parte do núcleo de Carbono-12'
  },
  neutron: {
    id: 'legenda-neutron',
    subject: 'Nêutron',
    detail: 'Um quark up e dois quarks down · Carga elétrica 0 · Estabiliza a repulsão entre prótons'
  },
  flight: {
    id: 'legenda-voo',
    subject: 'Voo Livre pelo Cosmos',
    detail: 'Arraste para olhar ao redor. Use WASD, setas ou o direcional para voar entre as galáxias.'
  }
};

export function getChapterIndexAtTime(t) {
  for (let i = CHAPTERS.length - 1; i >= 0; i--) {
    if (t >= CHAPTERS[i].time) return i;
  }
  return 0;
}

export function getInterpolatedExponent(t) {
  const clamped = Math.max(0, Math.min(TOTAL_DURATION, t));
  const idx = getChapterIndexAtTime(clamped);
  if (idx >= CHAPTERS.length - 1) return CHAPTERS[CHAPTERS.length - 1].exponent;
  const cur = CHAPTERS[idx];
  const next = CHAPTERS[idx + 1];
  const span = Math.max(0.001, next.time - cur.time);
  const f = (clamped - cur.time) / span;
  const smooth = f * f * f * (f * (f * 6 - 15) + 10);
  return cur.exponent + (next.exponent - cur.exponent) * smooth;
}

export function formatSuperscriptExponent(expFloat) {
  const rounded = Math.round(expFloat);
  const supMap = {
    '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³',
    '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹'
  };
  const str = String(rounded).split('').map(c => supMap[c] || c).join('');
  return `10${str} m`;
}

export function formatTime(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r < 10 ? '0' : ''}${r}`;
}
