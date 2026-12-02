let sceneCounter = 1;
function createSceneId(prefix = "scene") {
  sceneCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${sceneCounter}`;
}
const COLOR_PALETTES = {
  "parchment-gold": {
    id: "parchment-gold",
    name: "Pergaminho Cl\xE1ssico",
    description: "Papel envelhecido, nuvens s\xE9pia e tinta nanquim quente",
    skyTop: "#C5B089",
    skyBottom: "#DFCEAC",
    cloudFill: "#8B7F6B",
    cloudStroke: "#4D4539",
    mountainFar: "#9D8E73",
    mountainMid: "#6E614B",
    inkDark: "#1E1B17",
    inkAccent: "#B73B2A",
    highlight: "#F4EBD7",
    swatches: ["#DFCEAC", "#6E614B", "#1E1B17"]
  },
  "jade-serpent": {
    id: "jade-serpent",
    name: "Serpente de Jade",
    description: "Pergaminho dourado com acentos esmeralda espirituais",
    skyTop: "#B9A682",
    skyBottom: "#D8C7A4",
    cloudFill: "#7D7462",
    cloudStroke: "#3F3A30",
    mountainFar: "#8E826A",
    mountainMid: "#5B5141",
    inkDark: "#181917",
    inkAccent: "#1D8A6B",
    highlight: "#B4F0D7",
    swatches: ["#D8C7A4", "#1D8A6B", "#181917"]
  },
  "krasarang-swamp": {
    id: "krasarang-swamp",
    name: "P\xE2ntano Ocre",
    description: "N\xE9voa \xFAmida de selva, musgo escuro e gar\xE7a escarlate",
    skyTop: "#9A8C6D",
    skyBottom: "#CFC09B",
    cloudFill: "#736B55",
    cloudStroke: "#383428",
    mountainFar: "#7E745A",
    mountainMid: "#4A4633",
    inkDark: "#171713",
    inkAccent: "#B8332A",
    highlight: "#F2E7CA",
    swatches: ["#CFC09B", "#4A4633", "#B8332A"]
  },
  "neverest-storm": {
    id: "neverest-storm",
    name: "Tempestade de Nevereste",
    description: "Chuva gelada, nuvens densas e clar\xF5es de rel\xE2mpago",
    skyTop: "#7C786B",
    skyBottom: "#B7AF9A",
    cloudFill: "#59574F",
    cloudStroke: "#282723",
    mountainFar: "#6C685E",
    mountainMid: "#423F38",
    inkDark: "#141413",
    inkAccent: "#E7E4DC",
    highlight: "#F5F4EE",
    swatches: ["#B7AF9A", "#59574F", "#141413"]
  },
  "imperial-lacquer": {
    id: "imperial-lacquer",
    name: "Laca Imperial",
    description: "Fundo negro de laca, selo dourado e t\xEDtulo carmim",
    skyTop: "#0A0908",
    skyBottom: "#13110E",
    cloudFill: "#24201A",
    cloudStroke: "#4D422A",
    mountainFar: "#1D1914",
    mountainMid: "#14110D",
    inkDark: "#090807",
    inkAccent: "#C23526",
    highlight: "#D3B266",
    swatches: ["#0A0908", "#D3B266", "#C23526"]
  },
  "fel-vision": {
    id: "fel-vision",
    name: "Vis\xE3o Vil da Legi\xE3o",
    description: "Pergaminho chamuscado, nanquim abissal e fogo vil esmeralda",
    skyTop: "#8C7E62",
    skyBottom: "#C7B894",
    cloudFill: "#3D3B32",
    cloudStroke: "#1A1C16",
    mountainFar: "#4B483B",
    mountainMid: "#23241D",
    inkDark: "#0F110D",
    inkAccent: "#39DF1C",
    highlight: "#B4FF8C",
    swatches: ["#C7B894", "#161813", "#39DF1C"]
  },
  "townlong-amber": {
    id: "townlong-amber",
    name: "Estepes de Taolong & \xC2mbar",
    description: "Crep\xFAsculo oliva-s\xE9pia, lua p\xE1lida e brilho quente de seiva \xE2mbar Kypari",
    skyTop: "#6A6352",
    skyBottom: "#A69C82",
    cloudFill: "#4A4539",
    cloudStroke: "#22201B",
    mountainFar: "#544E40",
    mountainMid: "#2D2A23",
    inkDark: "#12110E",
    inkAccent: "#E27A1E",
    highlight: "#F3EAD5",
    swatches: ["#A69C82", "#1B1A16", "#E27A1E"]
  },
  "kunlai-frost": {
    id: "kunlai-frost",
    name: "Geada de Kun-Lai & Tigre Branco",
    description: "Neve azul-gelo de Kun-Lai, luz espiritual ciano de Xuen e carmesim da raiva",
    skyTop: "#566C78",
    skyBottom: "#BCCCD4",
    cloudFill: "#465864",
    cloudStroke: "#1D272E",
    mountainFar: "#526570",
    mountainMid: "#2B3842",
    inkDark: "#10151A",
    inkAccent: "#7ED4EC",
    highlight: "#EFF8FC",
    swatches: ["#BCCCD4", "#2B3842", "#7ED4EC"]
  },
  "pandaria-dawn": {
    id: "pandaria-dawn",
    name: "Aurora Dourada de Pandaria",
    description: "Luz solar de amanhecer, n\xE9voa marfim, jade luminoso e p\xE9talas de cerejeira",
    skyTop: "#88B4A2",
    skyBottom: "#F5E4BA",
    cloudFill: "#CBB994",
    cloudStroke: "#6D5B3E",
    mountainFar: "#5D8674",
    mountainMid: "#375B4B",
    inkDark: "#19211B",
    inkAccent: "#E8B84B",
    highlight: "#FFFBF0",
    swatches: ["#F5E4BA", "#5D8674", "#E8B84B"]
  }
};
const CAMERA_PRESETS = [
  { id: "pan-scroll", name: "Travelling Pergaminho", hint: "Deslize horizontal cont\xEDnuo em 2.5D" },
  { id: "push-in", name: "Aproxima\xE7\xE3o Dram\xE1tica", hint: "Zoom lento com separa\xE7\xE3o de planos" },
  { id: "pull-back", name: "Recuo \xC9pico", hint: "Abertura revelando toda a composi\xE7\xE3o" },
  { id: "tilt-descent", name: "Descida Vertical", hint: "Pan vertical de cume ou mergulho" },
  { id: "cinematic-drift", name: "Respira\xE7\xE3o Suave", hint: "Flutua\xE7\xE3o org\xE2nica contemplativa" },
  { id: "impact-shake", name: "Impacto e Tens\xE3o", hint: "Aproxima\xE7\xE3o com tremor dram\xE1tico" }
];
const LAYER_ANIMATIONS = [
  { id: "none", name: "Est\xE1tico" },
  { id: "breathe", name: "Respira\xE7\xE3o Suave" },
  { id: "glide", name: "Planar / Voar" },
  { id: "sway-wind", name: "Balan\xE7ar ao Vento" },
  { id: "shadow-pulse", name: "Pulso Sombrio" },
  { id: "scroll-drift", name: "Deriva Cont\xEDnua" },
  { id: "brush-reveal", name: "Revela\xE7\xE3o Pincelada" }
];
const TRANSITION_TYPES = [
  { id: "ink-bleed", name: "Dissolu\xE7\xE3o de Tinta" },
  { id: "brush-wipe", name: "Pincelada Sumi-\xEA" },
  { id: "white-water-flash", name: "Clar\xE3o de \xC1gua Branca" },
  { id: "watercolor-bloom", name: "Absor\xE7\xE3o de Aquarela" },
  { id: "ink-ribbon-sweep", name: "Tra\xE7o de Estrada em Nanquim" },
  { id: "lacquer-fade", name: "Fade em Laca" },
  { id: "cut", name: "Corte Seco" }
];
const SCENE_PRESETS = [
  // =========================================================================
  // PRELÚDIO — A VISÃO (12 cenas pintadas com todas as falas, estilos e transições)
  // =========================================================================
  {
    id: "prelude-opening",
    name: "Abertura \u2014 Prel\xFAdio: A Vis\xE3o",
    category: "Prel\xFAdio \xB7 Abertura",
    chapter: "prelude",
    summary: "Laca negra imperial, selo caligr\xE1fico dourado e o t\xEDtulo Prel\xFAdio: A Vis\xE3o.",
    createScene: () => ({
      id: createSceneId("prelude-title"),
      name: "Prel\xFAdio \u2014 A Vis\xE3o",
      presetId: "prelude-opening",
      duration: 5.5,
      palette: "imperial-lacquer",
      transition: "lacquer-fade",
      camera: { preset: "cinematic-drift", intensity: 0.25, speed: 0.55 },
      effects: {
        windRibbons: 0.08,
        shaTendrils: 0,
        stormRain: 0,
        lightning: false,
        spiralClouds: 0,
        sunbeams: 0.14,
        particles: 0.35,
        particleKind: "gold-dust",
        waterRipples: 0,
        parchmentGrain: 0.35,
        inkVignette: 0.55,
        brushBorder: false
      },
      text: {
        enabled: true,
        style: "title-card",
        chapterLabel: "PREL\xDADIO",
        title: "A Vis\xE3o",
        subtitle: "\u201CDez mil anos atr\xE1s, todos os continentes de Azeroth eram um...\u201D",
        dialogue: [
          {
            speaker: "Narrador",
            text: "\u201CPrel\xFAdio: \u2018A Vis\xE3o\u2019 \u2014 A origem do \xFAltimo Imperador de Pandaria.\u201D"
          }
        ],
        showSeal: true
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "Laca Imperial",
          kind: "sky-wash",
          visible: true,
          depth: 0,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "none"
        },
        {
          id: createSceneId("layer"),
          name: "Moldura Imperial Grega",
          kind: "imperial-frame",
          visible: true,
          depth: 0.1,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "brush-reveal"
        }
      ]
    })
  },
  {
    id: "prelude-ink-waterfall",
    name: "A Cascata de Nanquim e a Fita Dourada",
    category: "Prel\xFAdio \xB7 Abertura Pintada",
    chapter: "prelude",
    summary: "Duas pinceladas de nanquim despencam na cascata branca, florescendo em aquarela viva com carpa dourada, tigre branco e a seda a\xE7afr\xE3o.",
    createScene: () => ({
      id: createSceneId("prelude-waterfall"),
      name: "Cascata de Nanquim",
      presetId: "prelude-ink-waterfall",
      duration: 11.5,
      palette: "parchment-gold",
      transition: "white-water-flash",
      camera: { preset: "push-in", intensity: 0.46, speed: 0.68 },
      effects: {
        windRibbons: 0.4,
        shaTendrils: 0,
        stormRain: 0,
        lightning: false,
        spiralClouds: 0.35,
        sunbeams: 0.54,
        particles: 0.5,
        particleKind: "gold-dust",
        waterRipples: 0.72,
        parchmentGrain: 0.66,
        inkVignette: 0.38,
        brushBorder: false,
        stagedDraw: true,
        stagedDrawDuration: 3.1,
        paintStyle: "sumi-watercolor",
        colorBloom: 0.72,
        inkSplatter: 0.42,
        goldenRibbon: 0,
        cherryPetals: 0.48
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "PREL\xDADIO \xB7 A NASCENTE",
        title: "Todos os Rios em Um",
        subtitle: "\u201CDez mil anos atr\xE1s, todos os continentes de Azeroth eram um...\u201D",
        dialogue: [
          {
            speaker: "Narrador",
            text: "\u201CDez mil anos atr\xE1s, todos os continentes de Azeroth eram um...\u201D"
          },
          {
            speaker: "Narrador",
            text: "\u201CE dizem que todos os rios do mundo flu\xEDam para um s\xF3 lugar encantado.\u201D"
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "Pergaminho da Nascente",
          kind: "sky-wash",
          visible: true,
          depth: 0,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "none"
        },
        {
          id: createSceneId("layer"),
          name: "Cascata de Nanquim, Carpas e Seda",
          kind: "prelude-ink-waterfall",
          visible: true,
          depth: 0.9,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "breathe"
        }
      ]
    })
  },
  {
    id: "prelude-imperial-valley",
    name: "A Nascente e o Imp\xE9rio de Pandaria",
    category: "Prel\xFAdio \xB7 O Vale Ancestral",
    chapter: "prelude",
    summary: "Cachoeira de nanquim, tigre branco nas pedras, pal\xE1cios dourados e gar\xE7as com fita de seda.",
    createScene: () => ({
      id: createSceneId("prelude-valley"),
      name: "Imp\xE9rio de Pandaria",
      presetId: "prelude-imperial-valley",
      duration: 14,
      palette: "parchment-gold",
      transition: "ink-bleed",
      camera: { preset: "pull-back", intensity: 0.55, speed: 0.72 },
      effects: {
        windRibbons: 0.48,
        shaTendrils: 0,
        stormRain: 0,
        lightning: false,
        spiralClouds: 0.55,
        sunbeams: 0.52,
        particles: 0.55,
        particleKind: "leaves",
        waterRipples: 0.55,
        parchmentGrain: 0.66,
        inkVignette: 0.42,
        brushBorder: false,
        stagedDraw: true,
        stagedDrawDuration: 3.4
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "PREL\xDADIO \xB7 PANDARIA",
        title: "O Imp\xE9rio Ancestral",
        subtitle: "\u201CDez mil anos atr\xE1s, todos os continentes de Azeroth eram um.\u201D",
        dialogue: [
          {
            speaker: "Narrador",
            text: "\u201CDez mil anos atr\xE1s, todos os continentes de Azeroth eram um.\u201D"
          },
          {
            speaker: "Narrador",
            text: "\u201CE dizem que todos os rios do mundo flu\xEDam a um s\xF3 lugar m\xE1gico.\u201D"
          },
          {
            speaker: "Narrador",
            text: "\u201CEste era o ancestral Imp\xE9rio de Pandaria, aninhado no mais f\xE9rtil dos vales fluviais, no lado distante do mundo.\u201D"
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "C\xE9u Dourado do Vale",
          kind: "sky-wash",
          visible: true,
          depth: 0,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "none"
        },
        {
          id: createSceneId("layer"),
          name: "Nuvens em Espiral",
          kind: "spiral-clouds",
          visible: true,
          depth: 0.28,
          opacity: 0.58,
          x: 0,
          y: -0.06,
          scale: 1.02,
          animation: "scroll-drift"
        },
        {
          id: createSceneId("layer"),
          name: "Cachoeira e Pal\xE1cios de Pandaria",
          kind: "prelude-imperial-valley",
          visible: true,
          depth: 0.88,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "breathe"
        }
      ]
    })
  },
  {
    id: "prelude-imperial-pagoda",
    name: "Os Pagodes Dourados e as Gar\xE7as da Seda",
    category: "Prel\xFAdio \xB7 O Vale Ancestral",
    chapter: "prelude",
    summary: "Aquarela dourada colore os pagodes imperiais entre pilares de n\xE9voa enquanto gar\xE7as carregam a fita de seda a\xE7afr\xE3o.",
    createScene: () => ({
      id: createSceneId("prelude-pagoda"),
      name: "Pagodes de Pandaria",
      presetId: "prelude-imperial-pagoda",
      duration: 11,
      palette: "parchment-gold",
      transition: "watercolor-bloom",
      camera: { preset: "pan-scroll", intensity: 0.48, speed: 0.64 },
      effects: {
        windRibbons: 0.36,
        shaTendrils: 0,
        stormRain: 0,
        lightning: false,
        spiralClouds: 0.48,
        sunbeams: 0.68,
        particles: 0.56,
        particleKind: "gold-dust",
        waterRipples: 0.32,
        parchmentGrain: 0.62,
        inkVignette: 0.36,
        brushBorder: false,
        stagedDraw: true,
        stagedDrawDuration: 3,
        paintStyle: "gold-leaf-scroll",
        colorBloom: 0.85,
        inkSplatter: 0.2,
        goldenRibbon: 0,
        cherryPetals: 0.65
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "PREL\xDADIO \xB7 ESPLENDOR",
        title: "Pagodes Sob o Sol Dourado",
        subtitle: "\u201CSob seus telhados dourados floresciam a paz, a arte e a fartura de mil gera\xE7\xF5es.\u201D",
        dialogue: [
          {
            speaker: "Narrador",
            text: "\u201CSob seus telhados dourados floresciam a paz, a arte e a fartura de mil gera\xE7\xF5es.\u201D"
          },
          {
            speaker: "Narrador",
            text: "\u201CNenhum imp\xE9rio do mundo antigo conhecia tanta harmonia.\u201D"
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "C\xE9u de Folha de Ouro",
          kind: "sky-wash",
          visible: true,
          depth: 0,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "none"
        },
        {
          id: createSceneId("layer"),
          name: "Pagodes Dourados e Gar\xE7as da Seda",
          kind: "prelude-imperial-pagoda",
          visible: true,
          depth: 0.9,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "breathe"
        }
      ]
    })
  },
  {
    id: "prelude-coronation",
    name: "A Coroa\xE7\xE3o do Imperador Shaohao",
    category: "Prel\xFAdio \xB7 O \xDAltimo Imperador",
    chapter: "prelude",
    summary: "Jovem Shaohao erguendo a fita imperial dourada sob pombas brancas e p\xE9talas de cerejeira.",
    createScene: () => ({
      id: createSceneId("prelude-coron"),
      name: "Coroa\xE7\xE3o de Shaohao",
      presetId: "prelude-coronation",
      duration: 12.5,
      palette: "parchment-gold",
      transition: "brush-wipe",
      camera: { preset: "push-in", intensity: 0.48, speed: 0.68 },
      effects: {
        windRibbons: 0.45,
        shaTendrils: 0,
        stormRain: 0,
        lightning: false,
        spiralClouds: 0.35,
        sunbeams: 0.64,
        particles: 0.62,
        particleKind: "gold-dust",
        waterRipples: 0,
        parchmentGrain: 0.64,
        inkVignette: 0.42,
        brushBorder: false,
        stagedDraw: true,
        stagedDrawDuration: 3.2
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "PREL\xDADIO \xB7 COROA\xC7\xC3O",
        title: "O Jovem Imperador",
        subtitle: "\u201CContemple o \xFAltimo imperador no dia da coroa\xE7\xE3o. Seu nome era Shaohao.\u201D",
        dialogue: [
          {
            speaker: "Narrador",
            text: "\u201CContemple o \xFAltimo imperador no dia da coroa\xE7\xE3o. Seu nome era Shaohao.\u201D"
          },
          {
            speaker: "Narrador",
            text: "\u201CO jovem Shaohao nasceu para ser um imperador, e nunca lhe faltou nada.\u201D"
          },
          {
            speaker: "Narrador",
            text: "\u201CA riqueza do grande Imp\xE9rio Pandariano estava sob seu comando.\u201D"
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "C\xE9u Dourado",
          kind: "sky-wash",
          visible: true,
          depth: 0,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "none"
        },
        {
          id: createSceneId("layer"),
          name: "Shaohao na Coroa\xE7\xE3o",
          kind: "prelude-coronation",
          visible: true,
          depth: 0.9,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "breathe"
        }
      ]
    })
  },
  {
    id: "prelude-jinyu-oracle",
    name: "O Anci\xE3o Parl\xE1gua Jinyu nas \xC1guas",
    category: "Prel\xFAdio \xB7 O Or\xE1culo dos Rios",
    chapter: "prelude",
    summary: "O s\xE1bio parl\xE1gua jinyu escuta os sussurros do futuro no espelho do rio diante de Shaohao.",
    createScene: () => ({
      id: createSceneId("prelude-jinyu"),
      name: "O Parl\xE1gua Jinyu",
      presetId: "prelude-jinyu-oracle",
      duration: 15.5,
      palette: "parchment-gold",
      transition: "ink-bleed",
      camera: { preset: "cinematic-drift", intensity: 0.44, speed: 0.65 },
      effects: {
        windRibbons: 0.2,
        shaTendrils: 0,
        stormRain: 0,
        lightning: false,
        spiralClouds: 0.25,
        sunbeams: 0.35,
        particles: 0.46,
        particleKind: "gold-dust",
        waterRipples: 0.78,
        parchmentGrain: 0.68,
        inkVignette: 0.48,
        brushBorder: false,
        stagedDraw: true,
        stagedDrawDuration: 3.4
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "PREL\xDADIO \xB7 OS RIOS",
        title: "O S\xE1bio Parl\xE1gua",
        subtitle: "\u201CTodos os imperadores pandarens iniciavam seus reinados consultando os grandes anci\xF5es jinyus.\u201D",
        dialogue: [
          {
            speaker: "Narrador",
            text: "\u201CTodos os imperadores pandarens iniciavam seus reinados consultando os grandes anci\xF5es jinyus.\u201D"
          },
          {
            speaker: "Narrador",
            text: "\u201CDizia-se que os jinyus falavam com os rios, que ouviam os sussurros do futuro no ondular das ondas.\u201D"
          },
          {
            speaker: "Narrador",
            text: "\u201CO grande parl\xE1gua fechou os olhos e escutou os rios. Ele buscou escutar a longa vida e o reino pr\xF3spero do imperador...\u201D"
          },
          {
            speaker: "Narrador",
            text: "\u201C...mas ele ouviu uma coisa completamente diferente.\u201D"
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "Pergaminho do Santu\xE1rio",
          kind: "sky-wash",
          visible: true,
          depth: 0,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "none"
        },
        {
          id: createSceneId("layer"),
          name: "Parl\xE1gua Jinyu, Shaohao e Carpas",
          kind: "prelude-jinyu-oracle",
          visible: true,
          depth: 0.92,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "breathe"
        }
      ]
    })
  },
  {
    id: "prelude-jinyu-closeup",
    name: "O Olhar do Anci\xE3o Parl\xE1gua Jinyu",
    category: "Prel\xFAdio \xB7 O Or\xE1culo dos Rios",
    chapter: "prelude",
    summary: "Plano fechado do parl\xE1gua jinyu em armadura a\xE7afr\xE3o com barbatanas peroladas e longos bigodes de carpa ouvindo o sussurro terr\xEDvel das \xE1guas.",
    createScene: () => ({
      id: createSceneId("prelude-jinyu-cu"),
      name: "Close-up do Parl\xE1gua",
      presetId: "prelude-jinyu-closeup",
      duration: 11.5,
      palette: "parchment-gold",
      transition: "white-water-flash",
      camera: { preset: "push-in", intensity: 0.42, speed: 0.58 },
      effects: {
        windRibbons: 0.16,
        shaTendrils: 0,
        stormRain: 0,
        lightning: false,
        spiralClouds: 0.18,
        sunbeams: 0.34,
        particles: 0.48,
        particleKind: "leaves",
        waterRipples: 0.82,
        parchmentGrain: 0.66,
        inkVignette: 0.48,
        brushBorder: false,
        stagedDraw: true,
        stagedDrawDuration: 2.9,
        paintStyle: "sumi-watercolor",
        colorBloom: 0.64,
        inkSplatter: 0.35,
        goldenRibbon: 0,
        cherryPetals: 0.62
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "PREL\xDADIO \xB7 O SUSSURRO",
        title: "Os Olhos do Or\xE1culo",
        subtitle: "\u201CO grande parl\xE1gua inclinou-se sobre o espelho branco do rio e congelou de horror...\u201D",
        dialogue: [
          {
            speaker: "Narrador",
            text: "\u201CO grande parl\xE1gua inclinou-se sobre o espelho branco do rio...\u201D"
          },
          {
            speaker: "Narrador",
            text: "\u201C...e no murm\xFArio das ondas, ouviu o grito de um mundo prestes a se partir.\u201D"
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "Pergaminho do Espelho Fluvial",
          kind: "sky-wash",
          visible: true,
          depth: 0,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "none"
        },
        {
          id: createSceneId("layer"),
          name: "Retrato do Anci\xE3o Parl\xE1gua Jinyu",
          kind: "prelude-jinyu-closeup",
          visible: true,
          depth: 0.94,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "breathe"
        }
      ]
    })
  },
  {
    id: "prelude-fel-vision",
    name: "A Vis\xE3o da Legi\xE3o e a Cis\xE3o",
    category: "Prel\xFAdio \xB7 Profecia Sombria",
    chapter: "prelude",
    summary: "Cidade \xE9lfica sob rel\xE2mpagos, v\xF3rtice vil esmeralda, horda de dem\xF4nios e continentes partidos.",
    createScene: () => ({
      id: createSceneId("prelude-fel"),
      name: "A Vis\xE3o da Legi\xE3o",
      presetId: "prelude-fel-vision",
      duration: 16,
      palette: "fel-vision",
      transition: "ink-bleed",
      camera: { preset: "impact-shake", intensity: 0.62, speed: 1.05 },
      effects: {
        windRibbons: 0.22,
        shaTendrils: 0.12,
        stormRain: 0.32,
        lightning: true,
        spiralClouds: 0.35,
        sunbeams: 0,
        particles: 0.68,
        particleKind: "ink-drops",
        waterRipples: 0,
        parchmentGrain: 0.72,
        inkVignette: 0.62,
        brushBorder: true,
        stagedDraw: true,
        stagedDrawDuration: 3.2,
        paintStyle: "high-contrast-sumi",
        colorBloom: 0.78,
        inkSplatter: 0.24,
        felMeteors: 0.92,
        inkCrackShockwave: 0.42
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "PREL\xDADIO \xB7 A VIS\xC3O",
        title: "O Abismo de Fogo",
        subtitle: "\u201CO velho s\xE1bio jinyu viu uma terra distante, um reino onde os elfos se tornaram ousados e arrogantes.\u201D",
        dialogue: [
          {
            speaker: "Narrador",
            text: "\u201CO velho s\xE1bio jinyu viu uma terra distante, um reino onde os elfos se tornaram ousados e arrogantes.\u201D"
          },
          {
            speaker: "Narrador",
            text: "\u201CEle viu um abismo de fogo, uma grande boca abrindo-se e despejando horrores indiz\xEDveis.\u201D"
          },
          {
            speaker: "Narrador",
            text: "\u201CDem\xF4nios incont\xE1veis estavam prestes a se derramar sobre Azeroth, destruindo a terra, corrompendo tudo o que tocassem.\u201D"
          },
          {
            speaker: "Narrador",
            text: "\u201CMesmo que os dem\xF4nios fossem derrotados, o mundo seria partido \u2014 os continentes destro\xE7ados para sempre.\u201D"
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "C\xE9u Chamuscado da Profecia",
          kind: "sky-wash",
          visible: true,
          depth: 0,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "none"
        },
        {
          id: createSceneId("layer"),
          name: "Cidade \xC9lfica, V\xF3rtice e Legi\xE3o",
          kind: "prelude-fel-vision",
          visible: true,
          depth: 0.94,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "shadow-pulse"
        }
      ]
    })
  },
  {
    id: "prelude-shattering-demon",
    name: "A Explos\xE3o Vil e os Continentes Partidos",
    category: "Prel\xFAdio \xB7 Profecia Sombria",
    chapter: "prelude",
    summary: "Respingos de tinta verde-vil e nanquim explodem sobre o pergaminho enquanto o senhor demon\xEDaco ruge e os continentes de Azeroth se partem.",
    createScene: () => ({
      id: createSceneId("prelude-shatter"),
      name: "A Cis\xE3o do Mundo",
      presetId: "prelude-shattering-demon",
      duration: 12,
      palette: "fel-vision",
      transition: "watercolor-bloom",
      camera: { preset: "impact-shake", intensity: 0.72, speed: 1.1 },
      effects: {
        windRibbons: 0.16,
        shaTendrils: 0.14,
        stormRain: 0.24,
        lightning: true,
        spiralClouds: 0.22,
        sunbeams: 0,
        particles: 0.76,
        particleKind: "ink-drops",
        waterRipples: 0,
        parchmentGrain: 0.72,
        inkVignette: 0.66,
        brushBorder: true,
        stagedDraw: true,
        stagedDrawDuration: 2.8,
        paintStyle: "fel-splatter",
        colorBloom: 0.88,
        inkSplatter: 0.48,
        goldenRibbon: 0,
        felMeteors: 0.48,
        inkCrackShockwave: 0.65
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "PREL\xDADIO \xB7 A CIS\xC3O",
        title: "Continentes Destro\xE7ados",
        subtitle: "\u201CFogo vil manchava o pergaminho do destino enquanto a pr\xF3pria terra rasgava-se ao meio.\u201D",
        dialogue: [
          {
            speaker: "Narrador",
            text: "\u201CFogo vil manchava o pergaminho do destino enquanto os dem\xF4nios erguiam-se das chamas.\u201D"
          },
          {
            speaker: "Narrador",
            text: "\u201CMesmo na vit\xF3ria, a f\xFAria do cataclismo partiria os continentes para todo o sempre.\u201D"
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "C\xE9u Chamuscado da Cis\xE3o",
          kind: "sky-wash",
          visible: true,
          depth: 0,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "none"
        },
        {
          id: createSceneId("layer"),
          name: "Dem\xF4nio Vil e Continentes Partidos",
          kind: "prelude-shattering-demon",
          visible: true,
          depth: 0.94,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "shadow-pulse"
        }
      ]
    })
  },
  {
    id: "prelude-oracle-terror",
    name: "O Terror do Parl\xE1gua e Shaohao",
    category: "Prel\xFAdio \xB7 Descren\xE7a",
    chapter: "prelude",
    summary: "O parl\xE1gua recua em p\xE2nico ao lado do cajado ca\xEDdo enquanto Shaohao pergunta o que ele viu.",
    createScene: () => ({
      id: createSceneId("prelude-terror"),
      name: "O Terror do Parl\xE1gua",
      presetId: "prelude-oracle-terror",
      duration: 12,
      palette: "parchment-gold",
      transition: "brush-wipe",
      camera: { preset: "push-in", intensity: 0.48, speed: 0.72 },
      effects: {
        windRibbons: 0.18,
        shaTendrils: 0,
        stormRain: 0,
        lightning: false,
        spiralClouds: 0.28,
        sunbeams: 0.22,
        particles: 0.42,
        particleKind: "leaves",
        waterRipples: 0.62,
        parchmentGrain: 0.68,
        inkVignette: 0.56,
        brushBorder: false,
        stagedDraw: true,
        stagedDrawDuration: 3.2
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "PREL\xDADIO \xB7 REVELA\xC7\xC3O",
        title: "Descren\xE7a",
        subtitle: "\u201CO Imperador Shaohao observou em descren\xE7a quando o parl\xE1gua jinyu fugiu do terror da vis\xE3o.\u201D",
        dialogue: [
          {
            speaker: "Narrador",
            text: "\u201CO Imperador Shaohao observou em descren\xE7a quando o parl\xE1gua jinyu fugiu do terror da vis\xE3o.\u201D"
          },
          {
            speaker: "Shaohao",
            text: "\u201CO que voc\xEA viu? Vida longa? ...Reino pr\xF3spero?\u201D"
          },
          {
            speaker: "Narrador",
            text: "\u201CO futuro, por\xE9m, n\xE3o reservava nada disso ao \xFAltimo imperador dos pandarens.\u201D"
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "Pergaminho Sombreado",
          kind: "sky-wash",
          visible: true,
          depth: 0,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "none"
        },
        {
          id: createSceneId("layer"),
          name: "Parl\xE1gua em Choque e Shaohao",
          kind: "prelude-oracle-terror",
          visible: true,
          depth: 0.92,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "breathe"
        }
      ]
    })
  },
  {
    id: "prelude-ink-road",
    name: "A Estrada Pintada em Nanquim",
    category: "Prel\xFAdio \xB7 O Caminho Pintado",
    chapter: "prelude",
    summary: "O pagode dourado refletido nas \xE1guas dissolve-se em uma pincelada de estrada sinuosa em nanquim que nasce no pergaminho at\xE9 o bonsai de Shaohao.",
    createScene: () => ({
      id: createSceneId("prelude-road"),
      name: "Estrada de Nanquim",
      presetId: "prelude-ink-road",
      duration: 12.5,
      palette: "parchment-gold",
      transition: "ink-ribbon-sweep",
      camera: { preset: "cinematic-drift", intensity: 0.45, speed: 0.62 },
      effects: {
        windRibbons: 0.28,
        shaTendrils: 0,
        stormRain: 0,
        lightning: false,
        spiralClouds: 0.24,
        sunbeams: 0.48,
        particles: 0.48,
        particleKind: "gold-dust",
        waterRipples: 0.45,
        parchmentGrain: 0.72,
        inkVignette: 0.46,
        brushBorder: false,
        stagedDraw: true,
        stagedDrawDuration: 3.4,
        paintStyle: "sumi-watercolor",
        colorBloom: 0.78,
        inkSplatter: 0.48,
        goldenRibbon: 0,
        cherryPetals: 0.55
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "PREL\xDADIO \xB7 A ESTRADA",
        title: "Um Novo Caminho Pintado",
        subtitle: "\u201CN\xE3o. Para salvar sua terra, Shaohao precisaria trilhar uma jornada jamais vista.\u201D",
        dialogue: [
          {
            speaker: "Narrador",
            text: "\u201CO esplendor dourado do imp\xE9rio n\xE3o bastaria para deter a tempestade que se aproximava.\u201D"
          },
          {
            speaker: "Narrador",
            text: "\u201CUm caminho solit\xE1rio tra\xE7ava-se diante do jovem imperador, levando-o para al\xE9m das montanhas.\u201D"
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "Pergaminho da Estrada Sumi-\xEA",
          kind: "sky-wash",
          visible: true,
          depth: 0,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "none"
        },
        {
          id: createSceneId("layer"),
          name: "Pagode Invertido, Estrada em Nanquim e Bonsai",
          kind: "prelude-ink-road",
          visible: true,
          depth: 0.92,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "breathe"
        }
      ]
    })
  },
  {
    id: "prelude-journey-begins",
    name: "O In\xEDcio da Jornada \u2014 Os Fardos de Shaohao",
    category: "Prel\xFAdio \xB7 Encerramento",
    chapter: "prelude",
    summary: "Shaohao no penhasco sob a \xE1rvore retorcida com sua faixa dourada ao vento e aves voando ao horizonte.",
    createScene: () => ({
      id: createSceneId("prelude-journey"),
      name: "Os Fardos de Shaohao",
      presetId: "prelude-journey-begins",
      duration: 13.5,
      palette: "parchment-gold",
      transition: "lacquer-fade",
      camera: { preset: "pull-back", intensity: 0.52, speed: 0.65 },
      effects: {
        windRibbons: 0.34,
        shaTendrils: 0,
        stormRain: 0,
        lightning: false,
        spiralClouds: 0.22,
        sunbeams: 0.68,
        particles: 0.52,
        particleKind: "gold-dust",
        waterRipples: 0,
        parchmentGrain: 0.7,
        inkVignette: 0.48,
        brushBorder: false,
        stagedDraw: true,
        stagedDrawDuration: 3.4,
        cherryPetals: 0.48
      },
      text: {
        enabled: true,
        style: "cinematic-lower",
        chapterLabel: "PREL\xDADIO \xB7 A JORNADA",
        title: "Os Fardos de Shaohao",
        subtitle: "\u201CSacrificaria tudo o que ele era. Esta... \xE9 a sua hist\xF3ria.\u201D",
        dialogue: [
          {
            speaker: "Narrador",
            text: "\u201CN\xE3o. O jovem Shaohao n\xE3o poderia depender das riquezas do imp\xE9rio.\u201D"
          },
          {
            speaker: "Narrador",
            text: "\u201CPara salvar sua terra e seu povo, teria de fazer algo maior. Iria embarcar numa jornada \xE9pica.\u201D"
          },
          {
            speaker: "Narrador",
            text: "\u201CSacrificaria tudo o que ele era. Esta... \xE9 a sua hist\xF3ria.\u201D"
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "Pergaminho Envelhecido",
          kind: "sky-wash",
          visible: true,
          depth: 0,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "none"
        },
        {
          id: createSceneId("layer"),
          name: "Shaohao no Penhasco e \xC1rvore Sumi-\xEA",
          kind: "prelude-journey-begins",
          visible: true,
          depth: 0.9,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "breathe"
        }
      ]
    })
  },
  // =========================================================================
  // PARTE I — DÚVIDA (11 cenas pintadas com todos os diálogos e narrações)
  // =========================================================================
  {
    id: "chapter-opening",
    name: "Abertura \u2014 Parte I: D\xFAvida",
    category: "Parte I \xB7 Abertura",
    chapter: "part-1",
    summary: "Laca negra imperial, moldura grega dourada, selo caligr\xE1fico e t\xEDtulo D\xFAvida.",
    createScene: () => ({
      id: createSceneId("title"),
      name: "Abertura \u2014 Parte I",
      presetId: "chapter-opening",
      duration: 5.5,
      palette: "imperial-lacquer",
      transition: "lacquer-fade",
      camera: { preset: "push-in", intensity: 0.35, speed: 0.7 },
      effects: {
        windRibbons: 0,
        shaTendrils: 0,
        stormRain: 0,
        lightning: false,
        spiralClouds: 0.15,
        sunbeams: 0,
        particles: 0.35,
        particleKind: "gold-dust",
        waterRipples: 0,
        parchmentGrain: 0.25,
        inkVignette: 0.65,
        brushBorder: false
      },
      text: {
        enabled: true,
        style: "title-card",
        chapterLabel: "OS FARDOS DE SHAOHAO \xB7 PARTE I",
        title: "D\xDAVIDA",
        subtitle: "A jornada do \xFAltimo Imperador de Pandaria.",
        dialogue: [{ text: "A jornada do \xFAltimo Imperador de Pandaria." }],
        showSeal: true
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "Fundo de Laca",
          kind: "sky-wash",
          visible: true,
          depth: 0,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "none"
        },
        {
          id: createSceneId("layer"),
          name: "Moldura Ornamental Dourada",
          kind: "imperial-frame",
          visible: true,
          depth: 0.15,
          opacity: 0.9,
          x: 0,
          y: 0,
          scale: 1,
          animation: "brush-reveal"
        }
      ]
    })
  },
  {
    id: "neverest-ascent-scene",
    name: "Subida ao Monte Nevereste",
    category: "Parte I \xB7 Escalada",
    chapter: "part-1",
    summary: "Shaohao escala os penhascos nevados sob ventos cortantes em busca de sabedoria.",
    createScene: () => ({
      id: createSceneId("neverest"),
      name: "Subida ao Monte Nevereste",
      presetId: "neverest-ascent-scene",
      duration: 8.5,
      palette: "neverest-storm",
      transition: "ink-bleed",
      camera: { preset: "tilt-descent", intensity: 0.52, speed: 0.82 },
      effects: {
        windRibbons: 0.72,
        shaTendrils: 0,
        stormRain: 0.28,
        lightning: false,
        spiralClouds: 0.85,
        sunbeams: 0.18,
        particles: 0.65,
        particleKind: "snow",
        waterRipples: 0,
        parchmentGrain: 0.66,
        inkVignette: 0.54,
        brushBorder: false,
        stagedDraw: true,
        stagedDrawDuration: 3.4
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "MONTE NEVERESTE",
        title: "A Escalada do Imperador",
        subtitle: "\u201CTemendo pelo futuro de seu povo, o Imperador Shaohao subiu o Monte Nevereste.\u201D",
        dialogue: [
          {
            speaker: "Narrador",
            text: "\u201CTemendo pelo futuro de seu povo, o Imperador Shaohao subiu o Monte Nevereste...\u201D"
          },
          {
            speaker: "Narrador",
            text: "\u201C...em busca do conselho da Serpente de Jade, o Esp\xEDrito da Sabedoria.\u201D"
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "C\xE9u Gelado de Nevereste",
          kind: "sky-wash",
          visible: true,
          depth: 0,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "none"
        },
        {
          id: createSceneId("layer"),
          name: "Nuvens do Pico",
          kind: "spiral-clouds",
          visible: true,
          depth: 0.3,
          opacity: 0.9,
          x: 0,
          y: -0.05,
          scale: 1.04,
          animation: "scroll-drift"
        },
        {
          id: createSceneId("layer"),
          name: "Shaohao na Escalada",
          kind: "neverest-ascent",
          visible: true,
          depth: 0.96,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "breathe"
        }
      ]
    })
  },
  {
    id: "jade-serpent-summit",
    name: "Cume da Serpente de Jade",
    category: "Parte I \xB7 Di\xE1logo com Yu\u2019lon",
    chapter: "part-1",
    summary: "Di\xE1logo completo entre Shaohao e Yu\u2019lon no pico nevado entre nuvens esmeralda.",
    createScene: () => ({
      id: createSceneId("jade"),
      name: "Cume da Serpente de Jade",
      presetId: "jade-serpent-summit",
      duration: 15,
      palette: "jade-serpent",
      transition: "ink-bleed",
      camera: { preset: "pull-back", intensity: 0.58, speed: 0.75 },
      effects: {
        windRibbons: 0.72,
        shaTendrils: 0,
        stormRain: 0,
        lightning: false,
        spiralClouds: 0.8,
        sunbeams: 0.35,
        particles: 0.45,
        particleKind: "snow",
        waterRipples: 0,
        parchmentGrain: 0.65,
        inkVignette: 0.45,
        brushBorder: false,
        stagedDraw: true,
        stagedDrawDuration: 3.4
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "SABEDORIA",
        title: "A Serpente de Jade",
        subtitle: "\u201CLiberte-se destes fardos. Que a terra seja sua professora.\u201D",
        dialogue: [
          { speaker: "Yu'lon", text: "\u201CO que o aflige, jovem imperador?\u201D" },
          {
            speaker: "Shaohao",
            text: "\u201CIn\xFAmeros dem\xF4nios logo invadir\xE3o Azeroth! O que devo fazer para salvar meu reino?\u201D"
          },
          {
            speaker: "Yu'lon",
            text: "\u201CBusque o cora\xE7\xE3o de Pandaria, pois a resposta est\xE1 em seu interior.\u201D"
          },
          { speaker: "Shaohao", text: "\u201CMas como posso encontr\xE1-lo?\u201D" },
          {
            speaker: "Yu'lon",
            text: "\u201CSuas emo\xE7\xF5es o nublam. Liberte-se destes fardos; que a terra seja sua professora.\u201D"
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "C\xE9u em Pergaminho",
          kind: "sky-wash",
          visible: true,
          depth: 0,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "none"
        },
        {
          id: createSceneId("layer"),
          name: "Nuvens em Espiral",
          kind: "spiral-clouds",
          visible: true,
          depth: 0.25,
          opacity: 0.92,
          x: 0,
          y: 0,
          scale: 1,
          animation: "scroll-drift"
        },
        {
          id: createSceneId("layer"),
          name: "Serpente de Jade",
          kind: "jade-serpent",
          visible: true,
          depth: 0.55,
          opacity: 1,
          x: 0,
          y: -0.05,
          scale: 1,
          animation: "glide"
        },
        {
          id: createSceneId("layer"),
          name: "Pico de Nevereste",
          kind: "snow-summit",
          visible: true,
          depth: 0.95,
          opacity: 1,
          x: 0,
          y: 0.04,
          scale: 1,
          animation: "none"
        },
        {
          id: createSceneId("layer"),
          name: "Imperador no Cume",
          kind: "emperor-summit",
          visible: true,
          depth: 1,
          opacity: 1,
          x: 0,
          y: 0.02,
          scale: 1,
          animation: "breathe"
        }
      ]
    })
  },
  {
    id: "emperor-meditation",
    name: "Despertar e D\xFAvida do Imperador",
    category: "Parte I \xB7 Close-up Heroico",
    chapter: "part-1",
    summary: "Retrato fechado de Shaohao perplexo com o enigma da Serpente de Jade.",
    createScene: () => ({
      id: createSceneId("emperor-cu"),
      name: "Despertar do Imperador",
      presetId: "emperor-meditation",
      duration: 9,
      palette: "parchment-gold",
      transition: "ink-bleed",
      camera: { preset: "push-in", intensity: 0.45, speed: 0.72 },
      effects: {
        windRibbons: 0.45,
        shaTendrils: 0.14,
        stormRain: 0,
        lightning: false,
        spiralClouds: 0.75,
        sunbeams: 0.42,
        particles: 0.48,
        particleKind: "snow",
        waterRipples: 0,
        parchmentGrain: 0.68,
        inkVignette: 0.52,
        brushBorder: false
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "PARTE I \xB7 D\xDAVIDA",
        title: "O Peso do Imp\xE9rio",
        subtitle: "\u201CO Imperador ficou perplexo com o conselho da Serpente de Jade.\u201D",
        dialogue: [
          {
            speaker: "Narrador",
            text: "\u201CO Imperador ficou perplexo com o conselho da Serpente de Jade. Ele lutou para encontrar sentido...\u201D"
          },
          {
            speaker: "Shaohao",
            text: "\u201CComo posso salvar Pandaria se nem consigo ouvir meu pr\xF3prio cora\xE7\xE3o? N\xE3o consigo fazer isso sozinho!\u201D"
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "C\xE9u em Pergaminho",
          kind: "sky-wash",
          visible: true,
          depth: 0,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "none"
        },
        {
          id: createSceneId("layer"),
          name: "Nuvens em Espiral",
          kind: "spiral-clouds",
          visible: true,
          depth: 0.3,
          opacity: 0.88,
          x: 0,
          y: -0.02,
          scale: 1.04,
          animation: "scroll-drift"
        },
        {
          id: createSceneId("layer"),
          name: "Close-up do Imperador",
          kind: "emperor-closeup",
          visible: true,
          depth: 0.95,
          opacity: 1,
          x: 0,
          y: 0.02,
          scale: 1,
          animation: "breathe"
        }
      ]
    })
  },
  {
    id: "bamboo-mask-ritual",
    name: "A M\xE1scara de Bambu do Rei Macaco",
    category: "Parte I \xB7 Encontro na Floresta",
    chapter: "part-1",
    summary: "O Rei Macaco entrega a m\xE1scara de bambu entalhada a Shaohao entre os bambuzais.",
    createScene: () => ({
      id: createSceneId("mask"),
      name: "A M\xE1scara de Bambu",
      presetId: "bamboo-mask-ritual",
      duration: 11,
      palette: "parchment-gold",
      transition: "brush-wipe",
      camera: { preset: "cinematic-drift", intensity: 0.48, speed: 0.8 },
      effects: {
        windRibbons: 0.56,
        shaTendrils: 0,
        stormRain: 0,
        lightning: false,
        spiralClouds: 0.42,
        sunbeams: 0.45,
        particles: 0.55,
        particleKind: "leaves",
        waterRipples: 0,
        parchmentGrain: 0.66,
        inkVignette: 0.48,
        brushBorder: false,
        stagedDraw: true,
        stagedDrawDuration: 3.4
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "FLORESTA DE JADE",
        title: "A M\xE1scara de Bambu",
        subtitle: "\u201CTome esta m\xE1scara de bambu, imperador! Deixe sua d\xFAvida sair para fora!\u201D",
        dialogue: [
          {
            speaker: "Narrador",
            text: "\u201CSem saber como se libertar da incerteza, Shaohao encontrou seu amigo brincalh\xE3o, o Rei Macaco.\u201D"
          },
          {
            speaker: "Rei Macaco",
            text: "\u201CEi, amigo! Tome esta m\xE1scara de bambu! Coloque no rosto e deixe sua d\xFAvida sair para fora!\u201D"
          },
          {
            speaker: "Shaohao",
            text: "\u201CUma m\xE1scara... para encarar o que carrego dentro de mim?\u201D"
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "C\xE9u da Floresta de Jade",
          kind: "sky-wash",
          visible: true,
          depth: 0,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "none"
        },
        {
          id: createSceneId("layer"),
          name: "Nuvens Suaves",
          kind: "spiral-clouds",
          visible: true,
          depth: 0.3,
          opacity: 0.55,
          x: 0,
          y: -0.05,
          scale: 1,
          animation: "scroll-drift"
        },
        {
          id: createSceneId("layer"),
          name: "Rei Macaco, Shaohao e M\xE1scara",
          kind: "bamboo-mask",
          visible: true,
          depth: 0.94,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "breathe"
        }
      ]
    })
  },
  {
    id: "monkey-king-lesson",
    name: "O Rei Macaco e os Bambus",
    category: "Parte I \xB7 Salto no Desfiladeiro",
    chapter: "part-1",
    summary: "Salto acrob\xE1tico do Rei Macaco na fita de vento com esp\xEDrito nas nuvens e bambus em espiral.",
    createScene: () => ({
      id: createSceneId("monkey"),
      name: "O Rei Macaco e os Bambus",
      presetId: "monkey-king-lesson",
      duration: 9,
      palette: "parchment-gold",
      transition: "brush-wipe",
      camera: { preset: "pan-scroll", intensity: 0.62, speed: 0.95 },
      effects: {
        windRibbons: 0.82,
        shaTendrils: 0,
        stormRain: 0,
        lightning: false,
        spiralClouds: 0.55,
        sunbeams: 0.3,
        particles: 0.58,
        particleKind: "leaves",
        waterRipples: 0,
        parchmentGrain: 0.66,
        inkVignette: 0.44,
        brushBorder: false,
        stagedDraw: true,
        stagedDrawDuration: 3.2
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "LI\xC7\xC3O DO REI MACACO",
        title: "O Rei Macaco",
        subtitle: "\u201CN\xE3o lute contra o vento \u2014 dobre-se como o bambu e deixe o fardo ir.\u201D",
        dialogue: [
          {
            speaker: "Rei Macaco",
            text: "\u201CHa! N\xE3o lute contra o vento \u2014 dobre-se como os cani\xE7os de bambu e deixe o peso ir!\u201D"
          },
          {
            speaker: "Narrador",
            text: "\u201CRindo ao vento, o Rei Macaco saltou sobre o abismo, deixando Shaohao diante da pr\xF3pria verdade.\u201D"
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "C\xE9u Dourado",
          kind: "sky-wash",
          visible: true,
          depth: 0,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "none"
        },
        {
          id: createSceneId("layer"),
          name: "Picos C\xE1rsticos",
          kind: "distant-peaks",
          visible: true,
          depth: 0.35,
          opacity: 0.88,
          x: 0,
          y: 0.04,
          scale: 1,
          animation: "none"
        },
        {
          id: createSceneId("layer"),
          name: "Nuvens do Vale",
          kind: "spiral-clouds",
          visible: true,
          depth: 0.48,
          opacity: 0.62,
          x: 0,
          y: -0.04,
          scale: 0.96,
          animation: "scroll-drift"
        },
        {
          id: createSceneId("layer"),
          name: "Rei Macaco e Bambus",
          kind: "monkey-king",
          visible: true,
          depth: 0.96,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "glide"
        }
      ]
    })
  },
  {
    id: "shadow-of-doubt",
    name: "Manifesta\xE7\xE3o da Tinta Sombria",
    category: "Parte I \xB7 O Sha da D\xFAvida",
    chapter: "part-1",
    summary: "Tent\xE1culos de nanquim vivo e o Sha da D\xFAvida emergindo sobre o pergaminho.",
    createScene: () => ({
      id: createSceneId("sha"),
      name: "Manifesta\xE7\xE3o da D\xFAvida",
      presetId: "shadow-of-doubt",
      duration: 9.5,
      palette: "parchment-gold",
      transition: "ink-bleed",
      camera: { preset: "push-in", intensity: 0.72, speed: 1 },
      effects: {
        windRibbons: 0.35,
        shaTendrils: 0.35,
        stormRain: 0.15,
        lightning: false,
        spiralClouds: 0.45,
        sunbeams: 0,
        particles: 0.75,
        particleKind: "ink-drops",
        waterRipples: 0,
        parchmentGrain: 0.75,
        inkVignette: 0.72,
        brushBorder: true,
        stagedDraw: true,
        stagedDrawDuration: 3.4
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "CONFRONTO",
        title: "Sombra da D\xFAvida",
        subtitle: "\u201CToda incerteza tomou forma em uma terr\xEDvel energia sombria: o Sha da D\xFAvida!\u201D",
        dialogue: [
          {
            speaker: "Narrador",
            text: "\u201CE naquele instante, toda a incerteza de Shaohao tomou forma em uma terr\xEDvel energia sombria: o Sha da D\xFAvida!\u201D"
          },
          {
            speaker: "Narrador",
            text: "\u201CQuanto mais o Imperador lutava contra ela, mais forte e sombria a criatura se tornava...\u201D"
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "Pergaminho Envelhecido",
          kind: "sky-wash",
          visible: true,
          depth: 0,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "none"
        },
        {
          id: createSceneId("layer"),
          name: "Picos ao Fundo",
          kind: "distant-peaks",
          visible: true,
          depth: 0.35,
          opacity: 0.65,
          x: 0,
          y: 0.05,
          scale: 1,
          animation: "none"
        },
        {
          id: createSceneId("layer"),
          name: "Entidade de Tinta Sombria",
          kind: "sha-beast",
          visible: true,
          depth: 0.78,
          opacity: 1,
          x: 0.05,
          y: 0,
          scale: 1,
          animation: "shadow-pulse"
        },
        {
          id: createSceneId("layer"),
          name: "Imperador Resistindo",
          kind: "emperor-runner",
          visible: true,
          depth: 0.95,
          opacity: 1,
          x: -0.22,
          y: 0.06,
          scale: 0.92,
          animation: "breathe"
        },
        {
          id: createSceneId("layer"),
          name: "Cani\xE7os em Primeiro Plano",
          kind: "foreground-reeds",
          visible: true,
          depth: 1.5,
          opacity: 0.85,
          x: 0,
          y: 0.08,
          scale: 1,
          animation: "sway-wind"
        }
      ]
    })
  },
  {
    id: "doubt-faceoff-scene",
    name: "Confronto Face a Face: D\xFAvida",
    category: "Parte I \xB7 Cl\xEDmax Interior",
    chapter: "part-1",
    summary: "Shaohao encara frente a frente sua sombra de nanquim com olhos brancos brilhantes.",
    createScene: () => ({
      id: createSceneId("faceoff"),
      name: "Confronto com a D\xFAvida",
      presetId: "doubt-faceoff-scene",
      duration: 9.5,
      palette: "parchment-gold",
      transition: "ink-bleed",
      camera: { preset: "impact-shake", intensity: 0.52, speed: 0.9 },
      effects: {
        windRibbons: 0.4,
        shaTendrils: 0,
        stormRain: 0,
        lightning: false,
        spiralClouds: 0.45,
        sunbeams: 0.2,
        particles: 0.65,
        particleKind: "ink-drops",
        waterRipples: 0,
        parchmentGrain: 0.72,
        inkVignette: 0.68,
        brushBorder: true,
        stagedDraw: true,
        stagedDrawDuration: 3.2
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "DUELO INTERIOR",
        title: "Face a Face com a D\xFAvida",
        subtitle: "\u201CVoc\xEA n\xE3o vai dominar meu destino! Minha incerteza termina aqui!\u201D",
        dialogue: [
          {
            speaker: "Shaohao",
            text: "\u201CVoc\xEA n\xE3o vai dominar meu destino! Minha incerteza termina aqui!\u201D"
          },
          {
            speaker: "Narrador",
            text: "\u201CPor sete longas horas eles batalharam, face a face, at\xE9 que a sombra come\xE7asse a ceder.\u201D"
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "Pergaminho S\xE9pia",
          kind: "sky-wash",
          visible: true,
          depth: 0,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "none"
        },
        {
          id: createSceneId("layer"),
          name: "Nuvens de Tens\xE3o",
          kind: "spiral-clouds",
          visible: true,
          depth: 0.28,
          opacity: 0.75,
          x: 0,
          y: -0.02,
          scale: 1.06,
          animation: "scroll-drift"
        },
        {
          id: createSceneId("layer"),
          name: "Shaohao vs. Sombra da D\xFAvida",
          kind: "doubt-faceoff",
          visible: true,
          depth: 0.96,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "shadow-pulse"
        }
      ]
    })
  },
  {
    id: "eye-of-faith-scene",
    name: "O Olhar da F\xE9 \u2014 A D\xFAvida Enterrada",
    category: "Parte I \xB7 Epifania",
    chapter: "part-1",
    summary: "Close-up macro do olho de Shaohao refletindo os cani\xE7os dobrando-se ao vento.",
    createScene: () => ({
      id: createSceneId("eye-faith"),
      name: "O Olhar da F\xE9",
      presetId: "eye-of-faith-scene",
      duration: 10.5,
      palette: "parchment-gold",
      transition: "ink-bleed",
      camera: { preset: "push-in", intensity: 0.44, speed: 0.65 },
      effects: {
        windRibbons: 0.22,
        shaTendrils: 0,
        stormRain: 0,
        lightning: false,
        spiralClouds: 0,
        sunbeams: 0.32,
        particles: 0.48,
        particleKind: "gold-dust",
        waterRipples: 0,
        parchmentGrain: 0.62,
        inkVignette: 0.65,
        brushBorder: false
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "F\xC9 INABAL\xC1VEL",
        title: "Criatura de F\xE9",
        subtitle: "\u201CDaquele dia em diante, ele se tornou uma criatura de f\xE9.\u201D",
        dialogue: [
          {
            speaker: "Narrador",
            text: "\u201CPor sete horas lutaram, at\xE9 que o Sha da D\xFAvida fosse finalmente enterrado na terra.\u201D"
          },
          {
            speaker: "Narrador",
            text: "\u201CDaquele dia em diante, o \xFAltimo imperador n\xE3o teve mais d\xFAvidas de que salvaria Pandaria. Ele se tornou uma criatura de f\xE9.\u201D"
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "Olho de Shaohao com Reflexo",
          kind: "eye-of-faith",
          visible: true,
          depth: 0.72,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "breathe"
        }
      ]
    })
  },
  {
    id: "four-winds-storm",
    name: "Tempestade dos Quatro Ventos",
    category: "Parte I \xB7 A\xE7\xE3o e Clima",
    chapter: "part-1",
    summary: "Chuva obl\xEDqua, rel\xE2mpagos em pincelada branca, rajadas espirais e bambus agitados.",
    createScene: () => ({
      id: createSceneId("storm"),
      name: "Tempestade dos Quatro Ventos",
      presetId: "four-winds-storm",
      duration: 7.5,
      palette: "neverest-storm",
      transition: "brush-wipe",
      camera: { preset: "impact-shake", intensity: 0.7, speed: 1.1 },
      effects: {
        windRibbons: 0.9,
        shaTendrils: 0,
        stormRain: 0.85,
        lightning: true,
        spiralClouds: 0.9,
        sunbeams: 0,
        particles: 0.7,
        particleKind: "leaves",
        waterRipples: 0.3,
        parchmentGrain: 0.6,
        inkVignette: 0.58,
        brushBorder: false
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "TEMPESTADE",
        title: "Os Quatro Ventos",
        subtitle: "\u201COs cani\xE7os que se dobram ao vento suportam a tempestade.\u201D",
        dialogue: [
          {
            speaker: "Narrador",
            text: "\u201COs cani\xE7os que se dobram ao vento suportam at\xE9 a mais feroz tempestade.\u201D"
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "C\xE9u de Tempestade",
          kind: "sky-wash",
          visible: true,
          depth: 0,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "none"
        },
        {
          id: createSceneId("layer"),
          name: "Nuvens Trovejantes",
          kind: "spiral-clouds",
          visible: true,
          depth: 0.3,
          opacity: 0.95,
          x: 0,
          y: -0.05,
          scale: 1.05,
          animation: "scroll-drift"
        },
        {
          id: createSceneId("layer"),
          name: "Montanhas Distantes",
          kind: "distant-peaks",
          visible: true,
          depth: 0.45,
          opacity: 0.9,
          x: 0,
          y: 0.02,
          scale: 1,
          animation: "none"
        },
        {
          id: createSceneId("layer"),
          name: "Viajante na Corrida",
          kind: "emperor-runner",
          visible: true,
          depth: 0.9,
          opacity: 1,
          x: -0.06,
          y: 0.04,
          scale: 1,
          animation: "breathe"
        },
        {
          id: createSceneId("layer"),
          name: "Bambus e Cani\xE7os",
          kind: "foreground-reeds",
          visible: true,
          depth: 1.45,
          opacity: 0.95,
          x: 0,
          y: 0.04,
          scale: 1,
          animation: "sway-wind"
        }
      ]
    })
  },
  {
    id: "horizon-travelling",
    name: "Travelling pelo Horizonte",
    category: "Parte I \xB7 Encerramento",
    chapter: "part-1",
    summary: "Corrida lateral cinematogr\xE1fica entre montanhas c\xE1rsticas em busca do Rei Macaco.",
    createScene: () => ({
      id: createSceneId("travel"),
      name: "Travelling ao Horizonte",
      presetId: "horizon-travelling",
      duration: 8,
      palette: "parchment-gold",
      transition: "lacquer-fade",
      camera: { preset: "pan-scroll", intensity: 0.85, speed: 1.15 },
      effects: {
        windRibbons: 0.82,
        shaTendrils: 0,
        stormRain: 0.25,
        lightning: false,
        spiralClouds: 0.6,
        sunbeams: 0.28,
        particles: 0.65,
        particleKind: "leaves",
        waterRipples: 0.65,
        parchmentGrain: 0.65,
        inkVignette: 0.42,
        brushBorder: false
      },
      text: {
        enabled: true,
        style: "cinematic-lower",
        chapterLabel: "FIM DA PARTE I",
        title: "Pelos Quatro Ventos",
        subtitle: "Livre da d\xFAvida, com o vento \xE0s suas costas, Shaohao avan\xE7ou em busca de seu amigo.",
        dialogue: [
          {
            speaker: "Narrador",
            text: "Livre da d\xFAvida, com o vento \xE0s suas costas, o Imperador Shaohao avan\xE7ou em busca de seu amigo."
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "Pergaminho Dourado",
          kind: "sky-wash",
          visible: true,
          depth: 0,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "none"
        },
        {
          id: createSceneId("layer"),
          name: "Montanhas C\xE1rsticas",
          kind: "distant-peaks",
          visible: true,
          depth: 0.4,
          opacity: 0.95,
          x: 0,
          y: -0.02,
          scale: 1.05,
          animation: "scroll-drift"
        },
        {
          id: createSceneId("layer"),
          name: "Lago Raso com Reflexo",
          kind: "water-pond",
          visible: true,
          depth: 0.85,
          opacity: 0.95,
          x: 0,
          y: 0.05,
          scale: 1,
          animation: "none"
        },
        {
          id: createSceneId("layer"),
          name: "Corredor em Silhueta",
          kind: "emperor-runner",
          visible: true,
          depth: 1,
          opacity: 1,
          x: -0.08,
          y: 0.04,
          scale: 0.92,
          animation: "breathe"
        },
        {
          id: createSceneId("layer"),
          name: "Vegeta\xE7\xE3o R\xE1pida",
          kind: "foreground-reeds",
          visible: true,
          depth: 1.55,
          opacity: 0.9,
          x: 0,
          y: 0.06,
          scale: 1,
          animation: "sway-wind"
        }
      ]
    })
  },
  // =========================================================================
  // PARTE II — DESESPERO (8 cenas pintadas com todos os diálogos e narrações)
  // =========================================================================
  {
    id: "chapter-opening-part2",
    name: "Abertura \u2014 Parte II: Desespero",
    category: "Parte II \xB7 Abertura",
    chapter: "part-2",
    summary: "Cart\xE3o de t\xEDtulo da Parte II em laca negra, moldura dourada e pincelada de Desespero.",
    createScene: () => ({
      id: createSceneId("title-p2"),
      name: "Abertura \u2014 Parte II",
      presetId: "chapter-opening-part2",
      duration: 5.5,
      palette: "imperial-lacquer",
      transition: "lacquer-fade",
      camera: { preset: "push-in", intensity: 0.35, speed: 0.7 },
      effects: {
        windRibbons: 0,
        shaTendrils: 0.16,
        stormRain: 0,
        lightning: false,
        spiralClouds: 0.18,
        sunbeams: 0,
        particles: 0.38,
        particleKind: "gold-dust",
        waterRipples: 0,
        parchmentGrain: 0.26,
        inkVignette: 0.7,
        brushBorder: false
      },
      text: {
        enabled: true,
        style: "title-card",
        chapterLabel: "OS FARDOS DE SHAOHAO \xB7 PARTE II",
        title: "DESESPERO",
        subtitle: "Nos p\xE2ntanos sombrios da Selva de Krasarang.",
        dialogue: [{ text: "Nos p\xE2ntanos sombrios da Selva de Krasarang." }],
        showSeal: true
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "Fundo de Laca",
          kind: "sky-wash",
          visible: true,
          depth: 0,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "none"
        },
        {
          id: createSceneId("layer"),
          name: "Moldura Ornamental Dourada",
          kind: "imperial-frame",
          visible: true,
          depth: 0.15,
          opacity: 0.9,
          x: 0,
          y: 0,
          scale: 1,
          animation: "brush-reveal"
        }
      ]
    })
  },
  {
    id: "krasarang-stumble-scene",
    name: "O Trope\xE7o em Krasarang",
    category: "Parte II \xB7 Queda no P\xE2ntano",
    chapter: "part-2",
    summary: "Amplo p\xE2ntano enevoado de Krasarang onde Shaohao trope\xE7a e cai nas \xE1guas sombrias.",
    createScene: () => ({
      id: createSceneId("stumble"),
      name: "O Trope\xE7o em Krasarang",
      presetId: "krasarang-stumble-scene",
      duration: 9.5,
      palette: "krasarang-swamp",
      transition: "ink-bleed",
      camera: { preset: "push-in", intensity: 0.55, speed: 0.76 },
      effects: {
        windRibbons: 0.18,
        shaTendrils: 0.12,
        stormRain: 0.22,
        lightning: false,
        spiralClouds: 0.4,
        sunbeams: 0.35,
        particles: 0.42,
        particleKind: "leaves",
        waterRipples: 0.7,
        parchmentGrain: 0.7,
        inkVignette: 0.62,
        brushBorder: false,
        stagedDraw: true,
        stagedDrawDuration: 3.4
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "SELVA DE KRASARANG",
        title: "O Trope\xE7o no P\xE2ntano",
        subtitle: "\u201CO Imperador perseguiu seu amigo com pressa, mas um trope\xE7o o tirou do caminho.\u201D",
        dialogue: [
          {
            speaker: "Narrador",
            text: "\u201CO Imperador Shaohao perseguiu seu amigo com grande pressa, mas um trope\xE7o o tirou do caminho.\u201D"
          },
          {
            speaker: "Narrador",
            text: "\u201CEm sua urg\xEAncia, ele caiu nos p\xE2ntanos densos e indomados da Selva de Krasarang.\u201D"
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "N\xE9voa de Krasarang",
          kind: "sky-wash",
          visible: true,
          depth: 0,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "none"
        },
        {
          id: createSceneId("layer"),
          name: "P\xE2ntano e Queda do Imperador",
          kind: "krasarang-stumble",
          visible: true,
          depth: 0.9,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "breathe"
        }
      ]
    })
  },
  {
    id: "swamp-vortex-despair",
    name: "V\xF3rtice do Desespero no P\xE2ntano",
    category: "Parte II \xB7 O Sha do Desespero",
    chapter: "part-2",
    summary: "Shaohao enredado em um redemoinho de tinta negra e cip\xF3s enquanto o desespero o puxa.",
    createScene: () => ({
      id: createSceneId("vortex"),
      name: "V\xF3rtice do Desespero",
      presetId: "swamp-vortex-despair",
      duration: 12,
      palette: "krasarang-swamp",
      transition: "ink-bleed",
      camera: { preset: "push-in", intensity: 0.62, speed: 0.85 },
      effects: {
        windRibbons: 0.22,
        shaTendrils: 0.18,
        stormRain: 0.2,
        lightning: false,
        spiralClouds: 0.4,
        sunbeams: 0.55,
        particles: 0.68,
        particleKind: "ink-drops",
        waterRipples: 0.55,
        parchmentGrain: 0.74,
        inkVignette: 0.72,
        brushBorder: true
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "PARTE II \xB7 DESESPERO",
        title: "O P\xE2ntano do Desespero",
        subtitle: "\u201CQuanto mais se debatia, mais afundava... Suas preocupa\xE7\xF5es tomaram forma.\u201D",
        dialogue: [
          { speaker: "Shaohao", text: "\u201CN\xE3o!\u201D" },
          {
            speaker: "Narrador",
            text: "\u201CEle pelejou para deixar o p\xE2ntano para tr\xE1s, mas quanto mais se debatia, mais afundava.\u201D"
          },
          {
            speaker: "Narrador",
            text: "\u201CSuas preocupa\xE7\xF5es tomaram forma: o Sha do Desespero.\u201D"
          },
          { speaker: "Shaohao", text: "\u201CSocorro!\u201D" }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "N\xE9voa de Krasarang",
          kind: "sky-wash",
          visible: true,
          depth: 0,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "none"
        },
        {
          id: createSceneId("layer"),
          name: "Copa Sombria do P\xE2ntano",
          kind: "swamp-canopy",
          visible: true,
          depth: 0.45,
          opacity: 0.82,
          x: 0,
          y: -0.02,
          scale: 1.04,
          animation: "sway-wind"
        },
        {
          id: createSceneId("layer"),
          name: "V\xF3rtice e Imperador",
          kind: "despair-vortex",
          visible: true,
          depth: 0.96,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "shadow-pulse"
        }
      ]
    })
  },
  {
    id: "swamp-of-hope",
    name: "Voo da Gar\xE7a Escarlate",
    category: "Parte II \xB7 Apari\xE7\xE3o de Chi-Ji",
    chapter: "part-2",
    summary: "\xC1rvore ancestral, raios de luz divina e a majestosa Gar\xE7a Vermelha planando no alto.",
    createScene: () => ({
      id: createSceneId("crane"),
      name: "Voo da Gar\xE7a Escarlate",
      presetId: "swamp-of-hope",
      duration: 11,
      palette: "krasarang-swamp",
      transition: "ink-bleed",
      camera: { preset: "tilt-descent", intensity: 0.55, speed: 0.75 },
      effects: {
        windRibbons: 0.25,
        shaTendrils: 0.12,
        stormRain: 0,
        lightning: false,
        spiralClouds: 0.35,
        sunbeams: 0.88,
        particles: 0.5,
        particleKind: "gold-dust",
        waterRipples: 0.8,
        parchmentGrain: 0.7,
        inkVignette: 0.48,
        brushBorder: false
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "ESPERAN\xC7A",
        title: "A Gar\xE7a Escarlate",
        subtitle: "\u201CBem no alto, a majestosa Gar\xE7a Vermelha da Esperan\xE7a planava sobre o p\xE2ntano.\u201D",
        dialogue: [
          {
            speaker: "Narrador",
            text: "\u201CBem no alto, a majestosa Gar\xE7a Vermelha da Esperan\xE7a planava sobre o p\xE2ntano.\u201D"
          },
          { speaker: "Chi-Ji", text: "\u201CPor que voc\xEA se debate tanto?\u201D" },
          {
            speaker: "Shaohao",
            text: "\u201CEu perdi meu amigo, meu reino... N\xE3o h\xE1 esperan\xE7a!\u201D"
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "N\xE9voa de Krasarang",
          kind: "sky-wash",
          visible: true,
          depth: 0,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "none"
        },
        {
          id: createSceneId("layer"),
          name: "\xC1rvore Ancestral e Cip\xF3s",
          kind: "swamp-canopy",
          visible: true,
          depth: 0.55,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "sway-wind"
        },
        {
          id: createSceneId("layer"),
          name: "Gar\xE7a Escarlate",
          kind: "scarlet-crane",
          visible: true,
          depth: 0.75,
          opacity: 1,
          x: 0,
          y: -0.06,
          scale: 1,
          animation: "glide"
        },
        {
          id: createSceneId("layer"),
          name: "Espelho d\u2019\xC1gua e L\xF3tus",
          kind: "water-pond",
          visible: true,
          depth: 1.05,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "none"
        }
      ]
    })
  },
  {
    id: "crane-closeup-scene",
    name: "O Olhar da Gar\xE7a Escarlate",
    category: "Parte II \xB7 Conselho de Chi-Ji",
    chapter: "part-2",
    summary: "Close-up majestoso de Chi-Ji com crista escarlate, bico afilado e olhar \xE2mbar sereno.",
    createScene: () => ({
      id: createSceneId("crane-cu"),
      name: "O Olhar de Chi-Ji",
      presetId: "crane-closeup-scene",
      duration: 9.5,
      palette: "krasarang-swamp",
      transition: "ink-bleed",
      camera: { preset: "push-in", intensity: 0.42, speed: 0.68 },
      effects: {
        windRibbons: 0.24,
        shaTendrils: 0,
        stormRain: 0,
        lightning: false,
        spiralClouds: 0.3,
        sunbeams: 0.62,
        particles: 0.52,
        particleKind: "gold-dust",
        waterRipples: 0,
        parchmentGrain: 0.66,
        inkVignette: 0.48,
        brushBorder: false,
        stagedDraw: true,
        stagedDrawDuration: 3.4
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "CHI-JI \xB7 ESPERAN\xC7A",
        title: "A Palavra da Gar\xE7a",
        subtitle: "\u201CSeu amigo n\xE3o est\xE1 perdido. Voc\xEA \xE9 quem est\xE1.\u201D",
        dialogue: [
          { speaker: "Chi-Ji", text: "\u201CSeu amigo n\xE3o est\xE1 perdido. Voc\xEA \xE9 quem est\xE1.\u201D" },
          {
            speaker: "Chi-Ji",
            text: "\u201COlhe ao seu redor, imperador. Encontre a esperan\xE7a mesmo na lama mais escura.\u201D"
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "C\xE9u Dourado do P\xE2ntano",
          kind: "sky-wash",
          visible: true,
          depth: 0,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "none"
        },
        {
          id: createSceneId("layer"),
          name: "Perfil da Gar\xE7a Escarlate",
          kind: "crane-closeup",
          visible: true,
          depth: 0.92,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "breathe"
        }
      ]
    })
  },
  {
    id: "crane-sanctuary-tree",
    name: "Santu\xE1rio da \xC1rvore e da Gar\xE7a",
    category: "Parte II \xB7 Ra\xEDzes da Esperan\xE7a",
    chapter: "part-2",
    summary: "\xC1rvore ancestral retorcida contra raios solares com a Gar\xE7a Escarlate pousada no galho.",
    createScene: () => ({
      id: createSceneId("sanctuary"),
      name: "Santu\xE1rio de Chi-Ji",
      presetId: "crane-sanctuary-tree",
      duration: 10,
      palette: "krasarang-swamp",
      transition: "ink-bleed",
      camera: { preset: "cinematic-drift", intensity: 0.5, speed: 0.72 },
      effects: {
        windRibbons: 0.28,
        shaTendrils: 0,
        stormRain: 0,
        lightning: false,
        spiralClouds: 0.35,
        sunbeams: 0.92,
        particles: 0.56,
        particleKind: "gold-dust",
        waterRipples: 0.45,
        parchmentGrain: 0.68,
        inkVignette: 0.45,
        brushBorder: false
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "SANTU\xC1RIO",
        title: "A Grande \xC1rvore do P\xE2ntano",
        subtitle: "\u201CSeus galhos alcan\xE7avam os c\xE9us, mas suas ra\xEDzes se estendiam fundo na terra.\u201D",
        dialogue: [
          {
            speaker: "Narrador",
            text: "\u201CMais uma vez, Shaohao olhou para Pandaria em busca da resposta.\u201D"
          },
          {
            speaker: "Narrador",
            text: "\u201CEle viu a grande \xE1rvore crescendo no meio do p\xE2ntano: seus galhos alcan\xE7avam os c\xE9us, mas suas ra\xEDzes se estendiam fundo na terra.\u201D"
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "C\xE9u Dourado do P\xE2ntano",
          kind: "sky-wash",
          visible: true,
          depth: 0,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "none"
        },
        {
          id: createSceneId("layer"),
          name: "Nuvens de N\xE9voa",
          kind: "spiral-clouds",
          visible: true,
          depth: 0.25,
          opacity: 0.62,
          x: 0,
          y: -0.05,
          scale: 1,
          animation: "scroll-drift"
        },
        {
          id: createSceneId("layer"),
          name: "\xC1rvore Ancestral e Gar\xE7a Pousada",
          kind: "perched-crane-tree",
          visible: true,
          depth: 0.92,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "breathe"
        },
        {
          id: createSceneId("layer"),
          name: "Lago Sereno de Krasarang",
          kind: "water-pond",
          visible: true,
          depth: 1.15,
          opacity: 0.78,
          x: 0,
          y: 0.08,
          scale: 1,
          animation: "none"
        }
      ]
    })
  },
  {
    id: "water-reflection-hope",
    name: "Reflexo da Esperan\xE7a nas \xC1guas",
    category: "Parte II \xB7 Despertar na \xC1gua",
    chapter: "part-2",
    summary: "Espelho de \xE1gua e tinta refletindo Shaohao enquanto o aperto do desespero se desfaz.",
    createScene: () => ({
      id: createSceneId("reflection"),
      name: "Reflexo nas \xC1guas",
      presetId: "water-reflection-hope",
      duration: 9,
      palette: "krasarang-swamp",
      transition: "ink-bleed",
      camera: { preset: "pull-back", intensity: 0.48, speed: 0.65 },
      effects: {
        windRibbons: 0.16,
        shaTendrils: 0,
        stormRain: 0,
        lightning: false,
        spiralClouds: 0,
        sunbeams: 0.62,
        particles: 0.52,
        particleKind: "gold-dust",
        waterRipples: 0.9,
        parchmentGrain: 0.66,
        inkVignette: 0.56,
        brushBorder: false
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "PARTE II \xB7 DESPERTAR",
        title: "A Luz na \xC1gua",
        subtitle: "\u201CCom esperan\xE7a no cora\xE7\xE3o, ele ergueu-se, e o aperto do desespero se desfez.\u201D",
        dialogue: [
          {
            speaker: "Narrador",
            text: "\u201COs p\xE9s de Shaohao encontraram firmeza sobre as ra\xEDzes submersas.\u201D"
          },
          {
            speaker: "Narrador",
            text: "\u201CCom esperan\xE7a no cora\xE7\xE3o, ele ergueu-se, e o aperto do desespero finalmente se desfez.\u201D"
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "Reflexo do Imperador no Lago",
          kind: "water-reflection",
          visible: true,
          depth: 0.55,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "breathe"
        },
        {
          id: createSceneId("layer"),
          name: "Cani\xE7os da Margem",
          kind: "foreground-reeds",
          visible: true,
          depth: 1.45,
          opacity: 0.48,
          x: 0,
          y: 0.14,
          scale: 1.05,
          animation: "sway-wind"
        }
      ]
    })
  },
  {
    id: "emperor-oath-finale",
    name: "O Juramento do Imperador",
    category: "Parte II \xB7 Cl\xEDmax Heroico",
    chapter: "part-2",
    summary: "Silhueta heroica de Shaohao erguido contra os raios de sol dourados no final da Parte II.",
    createScene: () => ({
      id: createSceneId("oath"),
      name: "O Juramento do Imperador",
      presetId: "emperor-oath-finale",
      duration: 9,
      palette: "krasarang-swamp",
      transition: "lacquer-fade",
      camera: { preset: "push-in", intensity: 0.45, speed: 0.62 },
      effects: {
        windRibbons: 0.2,
        shaTendrils: 0,
        stormRain: 0,
        lightning: false,
        spiralClouds: 0.25,
        sunbeams: 0.9,
        particles: 0.65,
        particleKind: "gold-dust",
        waterRipples: 0,
        parchmentGrain: 0.64,
        inkVignette: 0.5,
        brushBorder: false
      },
      text: {
        enabled: true,
        style: "cinematic-lower",
        chapterLabel: "FIM DA PARTE II \xB7 ESPERAN\xC7A",
        title: "O \xDAltimo Imperador",
        subtitle: "\u201CEu sou o Imperador... e eu salvarei esta terra!\u201D",
        dialogue: [
          {
            speaker: "Shaohao",
            text: "\u201CEu nunca devo esquecer quem eu sou. Eu sou o Imperador... e eu salvarei esta terra!\u201D"
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "C\xE9u Dourado de Krasarang",
          kind: "sky-wash",
          visible: true,
          depth: 0,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "none"
        },
        {
          id: createSceneId("layer"),
          name: "Shaohao Erguido na Luz",
          kind: "emperor-oath",
          visible: true,
          depth: 0.9,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "breathe"
        }
      ]
    })
  },
  // =========================================================================
  // PARTE III: MEDO (Os Fardos de Shaohao — Parte III)
  // =========================================================================
  {
    id: "chapter-opening-part3",
    name: "Abertura \u2014 Parte III: Medo",
    category: "Abertura de Cap\xEDtulo",
    chapter: "part-3",
    summary: "Laca negra imperial, moldura dourada e selo caligr\xE1fico anunciando Parte III: Medo.",
    createScene: () => ({
      id: createSceneId("scene"),
      name: "Abertura \u2014 Parte III: Medo",
      presetId: "chapter-opening-part3",
      duration: 5.5,
      palette: "imperial-lacquer",
      transition: "lacquer-fade",
      camera: { preset: "push-in", intensity: 0.32, speed: 0.7 },
      effects: {
        windRibbons: 0.08,
        shaTendrils: 0,
        stormRain: 0,
        lightning: false,
        spiralClouds: 0,
        sunbeams: 0,
        particles: 0.28,
        particleKind: "gold-dust",
        waterRipples: 0,
        parchmentGrain: 0.34,
        inkVignette: 0.6,
        brushBorder: false
      },
      text: {
        enabled: true,
        style: "title-card",
        chapterLabel: "OS FARDOS DE SHAOHAO \xB7 PARTE III",
        title: "Medo",
        subtitle: "Al\xE9m da Muralha do Espinha\xE7o da Serpente",
        dialogue: [
          {
            speaker: "Narrador",
            text: "Os Fardos de Shaohao \u2014 Parte III: Medo."
          }
        ],
        showSeal: true
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "Fundo Laca Negra",
          kind: "sky-wash",
          visible: true,
          depth: 0,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "none"
        },
        {
          id: createSceneId("layer"),
          name: "Moldura Imperial Dourada",
          kind: "imperial-frame",
          visible: true,
          depth: 0.25,
          opacity: 0.94,
          x: 0,
          y: 0,
          scale: 1,
          animation: "brush-reveal"
        }
      ]
    })
  },
  {
    id: "part3-serpent-spine-scene",
    name: "Muralha do Espinha\xE7o da Serpente",
    category: "Paisagem \xC9pica",
    chapter: "part-3",
    summary: "A lua cheia p\xE1lida surge sobre a Muralha do Espinha\xE7o da Serpente e o reino dos mant\xEDdeos.",
    createScene: () => ({
      id: createSceneId("scene"),
      name: "Muralha do Espinha\xE7o da Serpente",
      presetId: "part3-serpent-spine-scene",
      duration: 9.5,
      palette: "townlong-amber",
      transition: "ink-bleed",
      camera: { preset: "pan-scroll", intensity: 0.52, speed: 0.85 },
      effects: {
        windRibbons: 0.38,
        shaTendrils: 0,
        stormRain: 0,
        lightning: false,
        spiralClouds: 0.32,
        sunbeams: 0,
        particles: 0.34,
        particleKind: "leaves",
        waterRipples: 0,
        parchmentGrain: 0.72,
        inkVignette: 0.56,
        brushBorder: false,
        stagedDraw: true,
        stagedDrawDuration: 3.2,
        fearThorns: 0.34
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "PARTE III \xB7 MEDO",
        title: "A Muralha do Espinha\xE7o da Serpente",
        subtitle: "",
        dialogue: [
          {
            speaker: "Narrador",
            text: "Shaohao podia ouvir a gargalhada do Rei Macaco no vento. Mas vinha do oeste, al\xE9m da Muralha do Espinha\xE7o da Serpente."
          },
          {
            speaker: "Narrador",
            text: "Era a terra dos mant\xEDdeos \u2014 inimigos mortais de todos os pandarens."
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "Lua e Muralha do Espinha\xE7o da Serpente",
          kind: "part3-serpent-spine",
          visible: true,
          depth: 0.72,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "breathe"
        }
      ]
    })
  },
  {
    id: "part3-shaohao-hesitates-scene",
    name: "O Medo de Shaohao sob a Lua",
    category: "Close Dram\xE1tico",
    chapter: "part-3",
    summary: "Silhueta de Shaohao contra a lua colossal, tremendo ao recuar diante do ermo sombrio.",
    createScene: () => ({
      id: createSceneId("scene"),
      name: "O Medo de Shaohao sob a Lua",
      presetId: "part3-shaohao-hesitates-scene",
      duration: 10.5,
      palette: "townlong-amber",
      transition: "brush-wipe",
      camera: { preset: "push-in", intensity: 0.48, speed: 0.72 },
      effects: {
        windRibbons: 0.26,
        shaTendrils: 0.14,
        stormRain: 0,
        lightning: false,
        spiralClouds: 0,
        sunbeams: 0,
        particles: 0.22,
        particleKind: "ink-drops",
        waterRipples: 0,
        parchmentGrain: 0.68,
        inkVignette: 0.64,
        brushBorder: false
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "HESITA\xC7\xC3O",
        title: "O Medo de Shaohao",
        subtitle: "",
        dialogue: [
          {
            speaker: "Shaohao",
            text: "\u201CEu n\xE3o posso fazer isso...\u201D \u2014 decidiu Shaohao. Tremendo, o imperador se voltou para ir embora."
          },
          {
            speaker: "Niuzao",
            text: "\u201CPara onde voc\xEA est\xE1 indo?\u201D"
          },
          {
            speaker: "Shaohao",
            text: "\u201CEu estou com medo de continuar.\u201D"
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "Shaohao sob a Lua Cheia",
          kind: "part3-shaohao-hesitates",
          visible: true,
          depth: 0.85,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "breathe"
        }
      ]
    })
  },
  {
    id: "part3-black-ox-scene",
    name: "Niuzao, o Grande Boi Negro",
    category: "Celestial",
    chapter: "part-3",
    summary: "Niuzao observa do rochedo em meio \xE0s n\xE9voas com olhos azul-ciano brilhantes.",
    createScene: () => ({
      id: createSceneId("scene"),
      name: "Niuzao, o Grande Boi Negro",
      presetId: "part3-black-ox-scene",
      duration: 8.5,
      palette: "townlong-amber",
      transition: "ink-bleed",
      camera: { preset: "push-in", intensity: 0.56, speed: 0.8 },
      effects: {
        windRibbons: 0.32,
        shaTendrils: 0,
        stormRain: 0,
        lightning: false,
        spiralClouds: 0.22,
        sunbeams: 0,
        particles: 0.3,
        particleKind: "leaves",
        waterRipples: 0,
        parchmentGrain: 0.72,
        inkVignette: 0.58,
        brushBorder: false,
        stagedDraw: true,
        stagedDrawDuration: 2.8,
        fearThorns: 0.25
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "NIUZAO \xB7 O BOI NEGRO",
        title: "O Grande Boi Negro",
        subtitle: "",
        dialogue: [
          {
            speaker: "Narrador",
            text: "Olhando para o ermo, ele viu um grande Boi Negro."
          },
          {
            speaker: "Niuzao",
            text: "\u201CApenas siga seus p\xE9s. Eles saber\xE3o o caminho.\u201D"
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "Niuzao no Penhasco e Muralha",
          kind: "part3-black-ox",
          visible: true,
          depth: 0.78,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "breathe"
        }
      ]
    })
  },
  {
    id: "part3-wasteland-march-scene",
    name: "Travessia do Pesadelo Ambulante",
    category: "Jornada Sombria",
    chapter: "part-3",
    summary: "Shaohao adentra as Estepes de Taolong entre espinhos negros e p\xE2ntanos de garras mant\xEDdeas.",
    createScene: () => ({
      id: createSceneId("scene"),
      name: "Travessia do Pesadelo Ambulante",
      presetId: "part3-wasteland-march-scene",
      duration: 9.5,
      palette: "townlong-amber",
      transition: "brush-wipe",
      camera: { preset: "push-in", intensity: 0.62, speed: 0.9 },
      effects: {
        windRibbons: 0.28,
        shaTendrils: 0.18,
        stormRain: 0,
        lightning: false,
        spiralClouds: 0,
        sunbeams: 0,
        particles: 0.32,
        particleKind: "ink-drops",
        waterRipples: 0.36,
        parchmentGrain: 0.74,
        inkVignette: 0.66,
        brushBorder: false,
        fearThorns: 0.42
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "ESTEPES DE TAOLONG",
        title: "Pesadelo Ambulante",
        subtitle: "",
        dialogue: [
          {
            speaker: "Narrador",
            text: "Shaohao desceu a muralha e adentrou o estranho reino. Para o imperador, era um pesadelo ambulante \u2014 mas seus p\xE9s o guiaram."
          },
          {
            speaker: "Narrador",
            text: "Ele logo ouviu um som horrendo..."
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "Caminho de Espinhos e Garras",
          kind: "part3-wasteland-march",
          visible: true,
          depth: 0.82,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "breathe"
        }
      ]
    })
  },
  {
    id: "part3-mantid-ambush-scene",
    name: "Os Mant\xEDdeos e o Rei Macaco",
    category: "Emboscada",
    chapter: "part-3",
    summary: "Tr\xEAs guerreiros mant\xEDdeos de asas transl\xFAcidas disputam sua presa: o Rei Macaco capturado!",
    createScene: () => ({
      id: createSceneId("scene"),
      name: "Os Mant\xEDdeos e o Rei Macaco",
      presetId: "part3-mantid-ambush-scene",
      duration: 9,
      palette: "townlong-amber",
      transition: "ink-bleed",
      camera: { preset: "impact-shake", intensity: 0.44, speed: 1.05 },
      effects: {
        windRibbons: 0.2,
        shaTendrils: 0.16,
        stormRain: 0,
        lightning: false,
        spiralClouds: 0,
        sunbeams: 0,
        particles: 0.35,
        particleKind: "leaves",
        waterRipples: 0,
        parchmentGrain: 0.68,
        inkVignette: 0.58,
        brushBorder: false,
        fearThorns: 0.38
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "EMBOSCADA MANT\xCDDEA",
        title: "O Rei Macaco Capturado",
        subtitle: "",
        dialogue: [
          {
            speaker: "Narrador",
            text: "Tr\xEAs guerreiros mant\xEDdeos vis estavam discutindo como iam dividir e devorar sua presa..."
          },
          {
            speaker: "Narrador",
            text: "O Rei Macaco!"
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "Guerreiros Mant\xEDdeos e Rei Macaco",
          kind: "part3-mantid-ambush",
          visible: true,
          depth: 0.88,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "breathe"
        }
      ]
    })
  },
  {
    id: "part3-sha-of-fear-scene",
    name: "O Sha do Medo",
    category: "Confronto Sombrio",
    chapter: "part-3",
    summary: "Garras aracn\xEDdeas do Sha do Medo rasgadas por veios de \xE2mbar paralisam Shaohao de terror.",
    createScene: () => ({
      id: createSceneId("scene"),
      name: "O Sha do Medo",
      presetId: "part3-sha-of-fear-scene",
      duration: 8.5,
      palette: "townlong-amber",
      transition: "cut",
      camera: { preset: "impact-shake", intensity: 0.68, speed: 1.2 },
      effects: {
        windRibbons: 0,
        shaTendrils: 0.62,
        stormRain: 0,
        lightning: false,
        spiralClouds: 0,
        sunbeams: 0,
        particles: 0.52,
        particleKind: "ink-drops",
        waterRipples: 0,
        parchmentGrain: 0.72,
        inkVignette: 0.78,
        brushBorder: true,
        fearThorns: 0.88,
        inkSplatter: 0.42
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "PARTE III \xB7 O SHA DO MEDO",
        title: "Paralisado pelo Terror",
        subtitle: "",
        dialogue: [
          {
            speaker: "Narrador",
            text: "Shaohao ficou paralisado de terror."
          },
          {
            speaker: "Narrador",
            text: "O insidioso Sha do Medo n\xE3o o deixava sair dali."
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "Sha do Medo e Garras de \xC2mbar",
          kind: "part3-sha-of-fear",
          visible: true,
          depth: 0.92,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "shadow-pulse"
        }
      ]
    })
  },
  {
    id: "part3-amber-epiphany-scene",
    name: "A Gota de \xC2mbar \u2014 Controlar o Medo",
    category: "Epifania",
    chapter: "part-3",
    summary: "Na escurid\xE3o, uma gota transl\xFAcida de \xE2mbar Kypari acende o olhar determinado de Shaohao.",
    createScene: () => ({
      id: createSceneId("scene"),
      name: "A Gota de \xC2mbar \u2014 Controlar o Medo",
      presetId: "part3-amber-epiphany-scene",
      duration: 11.5,
      palette: "imperial-lacquer",
      transition: "lacquer-fade",
      camera: { preset: "push-in", intensity: 0.52, speed: 0.68 },
      effects: {
        windRibbons: 0,
        shaTendrils: 0,
        stormRain: 0,
        lightning: false,
        spiralClouds: 0,
        sunbeams: 0,
        particles: 0.42,
        particleKind: "gold-dust",
        waterRipples: 0,
        parchmentGrain: 0.48,
        inkVignette: 0.72,
        brushBorder: false,
        colorBloom: 0.52
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "SEIVA KYPARI",
        title: "Controlar o Medo",
        subtitle: "",
        dialogue: [
          {
            speaker: "Niuzao",
            text: "\u201CN\xE3o deixe seu medo o controlar, meu imperador. Voc\xEA precisa controlar o medo!\u201D"
          },
          {
            speaker: "Narrador",
            text: "As grandes \xE1rvores Kypari das Estepes de Taolong eram lend\xE1rias por sua seiva. Shaohao encontrou a resposta em uma gota de \xE2mbar."
          },
          {
            speaker: "Shaohao",
            text: "\u201CEu n\xE3o serei paralisado pelo medo!\u201D"
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "Olhar \xC2mbar e Gota Kypari",
          kind: "part3-amber-epiphany",
          visible: true,
          depth: 0.9,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "breathe"
        }
      ]
    })
  },
  {
    id: "part3-kypari-amber-rain-scene",
    name: "A Chuva de \xC2mbar Kypari",
    category: "A\xE7\xE3o e Resgate",
    chapter: "part-3",
    summary: "Shaohao investe contra a \xE1rvore Kypari e faz chover grandes gotas de seiva aprisionando os mant\xEDdeos!",
    createScene: () => ({
      id: createSceneId("scene"),
      name: "A Chuva de \xC2mbar Kypari",
      presetId: "part3-kypari-amber-rain-scene",
      duration: 9.5,
      palette: "townlong-amber",
      transition: "watercolor-bloom",
      camera: { preset: "impact-shake", intensity: 0.6, speed: 1.15 },
      effects: {
        windRibbons: 0.24,
        shaTendrils: 0,
        stormRain: 0,
        lightning: false,
        spiralClouds: 0,
        sunbeams: 0.25,
        particles: 0.55,
        particleKind: "gold-dust",
        waterRipples: 0,
        parchmentGrain: 0.66,
        inkVignette: 0.52,
        brushBorder: false,
        amberRain: 0.92,
        inkSplatter: 0.36
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "RESGATE",
        title: "Chuva de Seiva Kypari",
        subtitle: "",
        dialogue: [
          {
            speaker: "Narrador",
            text: "Shaohao jogou seu peso contra a \xE1rvore mais pr\xF3xima, e grandes gotas de seiva choveram do alto."
          },
          {
            speaker: "Narrador",
            text: "E agora eram os mant\xEDdeos que estavam presos, forcejando por se livrarem da seiva. O imperador salvara seu amigo."
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "\xC1rvore Kypari e Chuva de \xC2mbar",
          kind: "part3-kypari-amber-rain",
          visible: true,
          depth: 0.86,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "breathe"
        }
      ]
    })
  },
  {
    id: "part3-cliff-resolve-scene",
    name: "A Confian\xE7a do Imperador",
    category: "Her\xF3i e Aliado",
    chapter: "part-3",
    summary: "Livre das d\xFAvidas e mestre de seus medos, Shaohao encara o Rei Macaco sob luz dourada.",
    createScene: () => ({
      id: createSceneId("scene"),
      name: "A Confian\xE7a do Imperador",
      presetId: "part3-cliff-resolve-scene",
      duration: 11.5,
      palette: "parchment-gold",
      transition: "brush-wipe",
      camera: { preset: "pull-back", intensity: 0.45, speed: 0.78 },
      effects: {
        windRibbons: 0.22,
        shaTendrils: 0,
        stormRain: 0,
        lightning: false,
        spiralClouds: 0,
        sunbeams: 0.65,
        particles: 0.48,
        particleKind: "gold-dust",
        waterRipples: 0,
        parchmentGrain: 0.66,
        inkVignette: 0.46,
        brushBorder: false,
        stagedDraw: true,
        stagedDrawDuration: 2.8
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "MESTRE DO MEDO",
        title: "A Confian\xE7a de Shaohao",
        subtitle: "",
        dialogue: [
          {
            speaker: "Rei Macaco",
            text: "\u201CImperador! N\xE3o podemos fazer isso sozinhos! Voc\xEA precisa criar um ex\xE9rcito para esmagarmos os mant\xEDdeos de uma vez por todas!\u201D"
          },
          {
            speaker: "Narrador",
            text: "Livre das d\xFAvidas e mestre dos seus medos, o imperador estava mais confiante do que nunca."
          },
          {
            speaker: "Shaohao",
            text: "\u201CN\xE3o! A tempestade que queima os c\xE9us tamb\xE9m cai sobre os mant\xEDdeos.\u201D"
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "Shaohao e Rei Macaco no Penhasco",
          kind: "part3-cliff-resolve",
          visible: true,
          depth: 0.88,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "breathe"
        }
      ]
    })
  },
  {
    id: "part3-legion-horizon-scene",
    name: "Um Ex\xE9rcito para uma Legi\xE3o",
    category: "Encerramento de Ato",
    chapter: "part-3",
    summary: "Shaohao e o Rei Macaco contemplam o horizonte onde rel\xE2mpagos verdes vis anunciam a Legi\xE3o.",
    createScene: () => ({
      id: createSceneId("scene"),
      name: "Um Ex\xE9rcito para uma Legi\xE3o",
      presetId: "part3-legion-horizon-scene",
      duration: 8.5,
      palette: "fel-vision",
      transition: "lacquer-fade",
      camera: { preset: "pull-back", intensity: 0.56, speed: 0.72 },
      effects: {
        windRibbons: 0.28,
        shaTendrils: 0,
        stormRain: 0.16,
        lightning: true,
        spiralClouds: 0.36,
        sunbeams: 0,
        particles: 0.34,
        particleKind: "leaves",
        waterRipples: 0,
        parchmentGrain: 0.72,
        inkVignette: 0.68,
        brushBorder: false
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "FIM DA PARTE III \xB7 MEDO",
        title: "Um Ex\xE9rcito para uma Legi\xE3o",
        subtitle: "",
        dialogue: [
          {
            speaker: "Shaohao",
            text: "\u201CN\xF3s precisamos de um ex\xE9rcito... para esmagar uma Legi\xE3o.\u201D"
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "Horizonte da Legi\xE3o e Cidadela",
          kind: "part3-legion-horizon",
          visible: true,
          depth: 0.76,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "breathe"
        }
      ]
    })
  },
  // =========================================================================
  // PARTE IV — RAIVA (11 cenas no Monte Kun-Lai com Xuen e os Shado-Pan)
  // =========================================================================
  {
    id: "part4-opening",
    name: "Abertura \u2014 Parte IV: Raiva",
    category: "Parte IV \xB7 Abertura",
    chapter: "part-4",
    summary: "Laca negra imperial, selo dourado e o t\xEDtulo da Parte IV: Raiva.",
    createScene: () => ({
      id: createSceneId("title-p4"),
      name: "Abertura \u2014 Parte IV",
      presetId: "part4-opening",
      duration: 5.5,
      palette: "imperial-lacquer",
      transition: "lacquer-fade",
      camera: { preset: "push-in", intensity: 0.35, speed: 0.7 },
      effects: {
        windRibbons: 0,
        shaTendrils: 0,
        angerFlames: 0.24,
        stormRain: 0,
        lightning: false,
        spiralClouds: 0.16,
        sunbeams: 0,
        particles: 0.36,
        particleKind: "gold-dust",
        waterRipples: 0,
        parchmentGrain: 0.28,
        inkVignette: 0.72,
        brushBorder: false
      },
      text: {
        enabled: true,
        style: "title-card",
        chapterLabel: "OS FARDOS DE SHAOHAO \xB7 PARTE IV",
        title: "RAIVA",
        subtitle: "Parte IV: 'Raiva' \u2014 O \xDAltimo Imperador de Pandaria encarava um destino terr\xEDvel.",
        dialogue: [
          {
            text: "Parte IV: 'Raiva' \u2014 O \xDAltimo Imperador de Pandaria encarava um destino terr\xEDvel."
          }
        ],
        showSeal: true
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "Fundo de Laca",
          kind: "sky-wash",
          visible: true,
          depth: 0,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "none"
        },
        {
          id: createSceneId("layer"),
          name: "Moldura Ornamental Dourada",
          kind: "imperial-frame",
          visible: true,
          depth: 0.15,
          opacity: 0.9,
          x: 0,
          y: 0,
          scale: 1,
          animation: "brush-reveal"
        }
      ]
    })
  },
  {
    id: "part4-legion-march-scene",
    name: "A Marcha Contra a Legi\xE3o",
    category: "Parte IV \xB7 Destino",
    chapter: "part-4",
    summary: "Silhuetas da Legi\xE3o Ardente sob c\xE9us verdes enquanto Shaohao parte confiante para montar um ex\xE9rcito.",
    createScene: () => ({
      id: createSceneId("p4-legion"),
      name: "A Marcha Contra a Legi\xE3o",
      presetId: "part4-legion-march-scene",
      duration: 10.5,
      palette: "fel-vision",
      transition: "brush-wipe",
      camera: { preset: "push-in", intensity: 0.56, speed: 0.78 },
      effects: {
        windRibbons: 0.24,
        shaTendrils: 0,
        stormRain: 0.12,
        lightning: true,
        spiralClouds: 0.35,
        sunbeams: 0,
        particles: 0.45,
        particleKind: "ink-drops",
        waterRipples: 0,
        parchmentGrain: 0.68,
        inkVignette: 0.62,
        brushBorder: false,
        felMeteors: 0.45,
        stagedDraw: true,
        stagedDrawDuration: 3.2
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "PARTE IV \xB7 RAIVA",
        title: "A Marcha Contra a Legi\xE3o",
        subtitle: "\u201CO \xFAltimo imperador de Pandaria encarava um destino terr\xEDvel.\u201D",
        dialogue: [
          {
            speaker: "Narrador",
            text: "\u201CO \xFAltimo imperador de Pandaria encarava um destino terr\xEDvel: a Legi\xE3o Ardente, pronta para estra\xE7alhar o mundo.\u201D"
          },
          {
            speaker: "Narrador",
            text: "\u201CEle havia se livrado de sua d\xFAvida, seu desespero e seu medo. Agora, cheio de confian\xE7a, ele construiria um ex\xE9rcito.\u201D"
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "Legi\xE3o Ardente e Shaohao",
          kind: "part4-legion-march",
          visible: true,
          depth: 0.85,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "breathe"
        }
      ]
    })
  },
  {
    id: "part4-shadopan-training-scene",
    name: "Os Mil Guerreiros de Kun-Lai",
    category: "Parte IV \xB7 Monte Kun-Lai",
    chapter: "part-4",
    summary: "No alto dos picos nevados do Monte Kun-Lai, guerreiros Shado-Pan treinam sob o olhar celestial de Xuen.",
    createScene: () => ({
      id: createSceneId("p4-train"),
      name: "Os Mil Guerreiros de Kun-Lai",
      presetId: "part4-shadopan-training-scene",
      duration: 9.5,
      palette: "kunlai-frost",
      transition: "ink-bleed",
      camera: { preset: "pan-scroll", intensity: 0.62, speed: 0.8 },
      effects: {
        windRibbons: 0.36,
        shaTendrils: 0,
        stormRain: 0,
        lightning: false,
        spiralClouds: 0.35,
        sunbeams: 0.42,
        particles: 0.62,
        particleKind: "snow",
        waterRipples: 0,
        parchmentGrain: 0.64,
        inkVignette: 0.46,
        brushBorder: false,
        stagedDraw: true,
        stagedDrawDuration: 3.4
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "MONTE KUN-LAI",
        title: "O Tigre Branco",
        subtitle: "\u201COs mil maiores guerreiros de Pandaria aperfei\xE7oavam sua arte sob o olhar atento do Tigre Branco.\u201D",
        dialogue: [
          {
            speaker: "Narrador",
            text: "\u201CBem no alto dos picos do Monte Kun-Lai, os mil maiores guerreiros de Pandaria aperfei\xE7oavam sua arte sob o olhar atento do Tigre Branco, o Esp\xEDrito da For\xE7a.\u201D"
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "Treino Shado-Pan e Xuen",
          kind: "part4-shadopan-training",
          visible: true,
          depth: 0.88,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "breathe"
        }
      ]
    })
  },
  {
    id: "part4-gong-arrival-scene",
    name: "A Chegada ao Monast\xE9rio",
    category: "Parte IV \xB7 O Gongo",
    chapter: "part-4",
    summary: "Shaohao adentra o p\xE1tio nevado diante do grande gongo imperial enquanto Xuen percebe uma escurid\xE3o oculta.",
    createScene: () => ({
      id: createSceneId("p4-gong"),
      name: "A Chegada ao Monast\xE9rio",
      presetId: "part4-gong-arrival-scene",
      duration: 9,
      palette: "kunlai-frost",
      transition: "ink-bleed",
      camera: { preset: "push-in", intensity: 0.52, speed: 0.75 },
      effects: {
        windRibbons: 0.25,
        shaTendrils: 0,
        stormRain: 0,
        lightning: false,
        spiralClouds: 0.25,
        sunbeams: 0.3,
        particles: 0.56,
        particleKind: "snow",
        waterRipples: 0,
        parchmentGrain: 0.65,
        inkVignette: 0.5,
        brushBorder: false
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "MONAST\xC9RIO DO TIGRE BRANCO",
        title: "Eu Preciso de um Ex\xE9rcito",
        subtitle: "\u201CEu preciso de um ex\xE9rcito! Eu vim ver meus guerreiros!\u201D",
        dialogue: [
          {
            speaker: "Shaohao",
            text: "\u201CEu preciso de um ex\xE9rcito! Eu vim ver meus guerreiros!\u201D"
          },
          {
            speaker: "Narrador",
            text: "\u201CMas o Tigre Branco reconheceu uma grande escurid\xE3o no \xEDntimo do ousado imperador.\u201D"
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "Chegada de Shaohao ao Gongo",
          kind: "part4-gong-arrival",
          visible: true,
          depth: 0.88,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "breathe"
        }
      ]
    })
  },
  {
    id: "part4-xuen-question-scene",
    name: "A Pergunta do Tigre Branco",
    category: "Parte IV \xB7 Xuen",
    chapter: "part-4",
    summary: "Xuen, radiante em aura celestial azul-gelo, confronta o imperador: \u201CPor que voc\xEA luta?\u201D",
    createScene: () => ({
      id: createSceneId("p4-xuen"),
      name: "A Pergunta de Xuen",
      presetId: "part4-xuen-question-scene",
      duration: 12,
      palette: "kunlai-frost",
      transition: "ink-bleed",
      camera: { preset: "cinematic-drift", intensity: 0.48, speed: 0.7 },
      effects: {
        windRibbons: 0.28,
        shaTendrils: 0,
        stormRain: 0,
        lightning: false,
        spiralClouds: 0.28,
        sunbeams: 0.48,
        particles: 0.55,
        particleKind: "snow",
        waterRipples: 0,
        parchmentGrain: 0.62,
        inkVignette: 0.52,
        brushBorder: false
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "XUEN \xB7 ESP\xCDRITO DA FOR\xC7A",
        title: "Por Que Voc\xEA Luta?",
        subtitle: "\u201CPor que voc\xEA luta?\u201D",
        dialogue: [
          { speaker: "Xuen", text: "\u201CPor que voc\xEA luta?\u201D" },
          {
            speaker: "Shaohao",
            text: "\u201CPara destruir hordas de dem\xF4nios! Para esmagar os que se op\xF5em a mim!\u201D"
          },
          {
            speaker: "Xuen",
            text: "\u201CN\xE3o. Isso n\xE3o \xE9 raz\xE3o para lutar. Voc\xEA de fato n\xE3o tem medo, mas carrega um fardo mesmo assim.\u201D"
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "Confronto com o Tigre Branco",
          kind: "part4-xuen-question",
          visible: true,
          depth: 0.9,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "breathe"
        }
      ]
    })
  },
  {
    id: "part4-staff-challenge-scene",
    name: "O Desafio do Cajado",
    category: "Parte IV \xB7 Prova\xE7\xE3o",
    chapter: "part-4",
    summary: "Shaohao gira o cajado furiosamente tentando acertar os \xE1geis guerreiros Shado-Pan enquanto o Rei Macaco ri.",
    createScene: () => ({
      id: createSceneId("p4-staff"),
      name: "O Desafio do Cajado",
      presetId: "part4-staff-challenge-scene",
      duration: 10.5,
      palette: "kunlai-frost",
      transition: "brush-wipe",
      camera: { preset: "pan-scroll", intensity: 0.72, speed: 1.05 },
      effects: {
        windRibbons: 0.55,
        shaTendrils: 0,
        stormRain: 0,
        lightning: false,
        spiralClouds: 0.25,
        sunbeams: 0.2,
        particles: 0.6,
        particleKind: "snow",
        waterRipples: 0,
        parchmentGrain: 0.65,
        inkVignette: 0.54,
        brushBorder: false
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "A PROVA\xC7\xC3O",
        title: "O Desafio do Cajado",
        subtitle: "\u201CSe voc\xEA conseguir tocar um s\xF3 dos meus guerreiros com ele, caber\xE1 a voc\xEA comand\xE1-los.\u201D",
        dialogue: [
          {
            speaker: "Xuen",
            text: "\u201CPegue este cajado. Se voc\xEA conseguir tocar um s\xF3 dos meus guerreiros com ele, caber\xE1 a voc\xEA comand\xE1-los.\u201D"
          },
          {
            speaker: "Narrador",
            text: "\u201CEspica\xE7ado pelos uivos do Rei Macaco, o imperador girava pelo local, estocando e girando o cajado \u2014 mas os guerreiros desviavam-se facilmente de cada golpe.\u201D"
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "Desafio do Cajado em Kun-Lai",
          kind: "part4-staff-challenge",
          visible: true,
          depth: 0.92,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "breathe"
        }
      ]
    })
  },
  {
    id: "part4-sha-of-anger-scene",
    name: "A Erup\xE7\xE3o do Sha da Raiva",
    category: "Parte IV \xB7 O Sha da Raiva",
    chapter: "part-4",
    summary: "Shaohao ruge e quebra o cajado no joelho, libertando o Sha da Raiva, do \xD3dio e da Viol\xEAncia em chamas negras e carmesim.",
    createScene: () => ({
      id: createSceneId("p4-anger"),
      name: "O Sha da Raiva",
      presetId: "part4-sha-of-anger-scene",
      duration: 10.5,
      palette: "kunlai-frost",
      transition: "cut",
      camera: { preset: "impact-shake", intensity: 0.85, speed: 1.2 },
      effects: {
        windRibbons: 0.25,
        shaTendrils: 0.45,
        angerFlames: 0.94,
        stormRain: 0,
        lightning: true,
        spiralClouds: 0.2,
        sunbeams: 0,
        particles: 0.72,
        particleKind: "ink-drops",
        waterRipples: 0,
        parchmentGrain: 0.72,
        inkVignette: 0.76,
        brushBorder: true,
        inkCrackShockwave: 0.72
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "RAIVA, \xD3DIO E VIOL\xCANCIA",
        title: "O Sha da Raiva",
        subtitle: "\u201CFurioso, Shaohao rugiu! A soma de toda a sua raiva \u2014 o Sha da Raiva \u2014 apareceu!\u201D",
        dialogue: [
          {
            speaker: "Narrador",
            text: "\u201CFurioso, Shaohao rugiu! A soma de toda a sua raiva \u2014 o Sha da Raiva \u2014 apareceu!\u201D"
          },
          {
            speaker: "Narrador",
            text: "\u201CO imperador furioso quebrou o cajado no joelho. Viol\xEAncia e \xD3dio irromperam!\u201D"
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "Erup\xE7\xE3o do Sha da Raiva",
          kind: "part4-sha-of-anger",
          visible: true,
          depth: 0.96,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "shadow-pulse"
        }
      ]
    })
  },
  {
    id: "part4-three-shas-attack-scene",
    name: "O Ataque dos Tr\xEAs Shas",
    category: "Parte IV \xB7 Cl\xEDmax",
    chapter: "part-4",
    summary: "Raiva, \xD3dio e Viol\xEAncia avan\xE7am como um s\xF3 sobre o imperador indefeso enquanto Xuen revela sua li\xE7\xE3o.",
    createScene: () => ({
      id: createSceneId("p4-three-shas"),
      name: "O Ataque dos Tr\xEAs Shas",
      presetId: "part4-three-shas-attack-scene",
      duration: 10,
      palette: "kunlai-frost",
      transition: "brush-wipe",
      camera: { preset: "impact-shake", intensity: 0.88, speed: 1.25 },
      effects: {
        windRibbons: 0.2,
        shaTendrils: 0.55,
        angerFlames: 0.96,
        stormRain: 0,
        lightning: true,
        spiralClouds: 0.2,
        sunbeams: 0,
        particles: 0.76,
        particleKind: "ink-drops",
        waterRipples: 0,
        parchmentGrain: 0.7,
        inkVignette: 0.78,
        brushBorder: true
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "A ESCURID\xC3O DE SHAOHAO",
        title: "Os Shas Atacam",
        subtitle: "\u201CSua raiva n\xE3o o fortalece \u2014 ela o deixa fraco.\u201D",
        dialogue: [
          {
            speaker: "Xuen",
            text: "\u201CAgora voc\xEA entende por que n\xE3o est\xE1 pronto para liderar! Sua raiva n\xE3o o fortalece \u2014 ela o deixa fraco.\u201D"
          },
          {
            speaker: "Narrador",
            text: "\u201CIndefeso, Shaohao encarou as trevas que ele havia criado. Os Shas atacaram como um s\xF3!\u201D"
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "Ataque Conjunto dos Tr\xEAs Shas",
          kind: "part4-three-shas-attack",
          visible: true,
          depth: 0.96,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "shadow-pulse"
        }
      ]
    })
  },
  {
    id: "part4-warrior-sacrifice-scene",
    name: "O Sacrif\xEDcio do Guerreiro",
    category: "Parte IV \xB7 Sacrif\xEDcio",
    chapter: "part-4",
    summary: "Quando a fuma\xE7a se dissipa, Shaohao est\xE1 ileso \u2014 diante do guerreiro Shado-Pan que deu a vida para salv\xE1-lo.",
    createScene: () => ({
      id: createSceneId("p4-sacrifice"),
      name: "O Sacrif\xEDcio do Guerreiro",
      presetId: "part4-warrior-sacrifice-scene",
      duration: 10,
      palette: "kunlai-frost",
      transition: "ink-bleed",
      camera: { preset: "push-in", intensity: 0.44, speed: 0.64 },
      effects: {
        windRibbons: 0.18,
        shaTendrils: 0,
        angerFlames: 0.12,
        stormRain: 0,
        lightning: false,
        spiralClouds: 0.32,
        sunbeams: 0.38,
        particles: 0.58,
        particleKind: "snow",
        waterRipples: 0,
        parchmentGrain: 0.68,
        inkVignette: 0.64,
        brushBorder: false
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "O PRE\xC7O MAIS ALTO",
        title: "O Sacrif\xEDcio",
        subtitle: "\u201CUm guerreiro que pagou o pre\xE7o mais alto para salvar seu imperador.\u201D",
        dialogue: [
          {
            speaker: "Narrador",
            text: "\u201CMas, quando a fuma\xE7a clareou, o imperador ainda estava de p\xE9, ileso.\u201D"
          },
          {
            speaker: "Narrador",
            text: "\u201CA forma de um poderoso guerreiro jazia alquebrada aos seus p\xE9s \u2014 um guerreiro que pagou o pre\xE7o mais alto para salvar seu imperador.\u201D"
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "Guerreiro Ca\xEDdo na Neve",
          kind: "part4-warrior-sacrifice",
          visible: true,
          depth: 0.88,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "breathe"
        }
      ]
    })
  },
  {
    id: "part4-humility-answer-scene",
    name: "Pelo Meu Lar e Pela Minha Fam\xEDlia",
    category: "Parte IV \xB7 Humildade",
    chapter: "part-4",
    summary: "Shaohao curva-se com humildade diante do Tigre Branco e revela a verdadeira raz\xE3o pela qual luta.",
    createScene: () => ({
      id: createSceneId("p4-humility"),
      name: "A Resposta de Shaohao",
      presetId: "part4-humility-answer-scene",
      duration: 12.5,
      palette: "kunlai-frost",
      transition: "ink-bleed",
      camera: { preset: "cinematic-drift", intensity: 0.45, speed: 0.66 },
      effects: {
        windRibbons: 0.22,
        shaTendrils: 0,
        stormRain: 0,
        lightning: false,
        spiralClouds: 0.25,
        sunbeams: 0.56,
        particles: 0.52,
        particleKind: "snow",
        waterRipples: 0,
        parchmentGrain: 0.62,
        inkVignette: 0.48,
        brushBorder: false,
        stagedDraw: true,
        stagedDrawDuration: 3.2
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "FRATERNIDADE, AMOR E PAZ",
        title: "Por Que Voc\xEA Luta?",
        subtitle: "\u201CPelo meu lar e pela minha fam\xEDlia. Pelo povo que eu protejo.\u201D",
        dialogue: [
          {
            speaker: "Shaohao",
            text: "\u201CMinha raiva custou um pre\xE7o alto. Um \xFAnico sacrif\xEDcio me mostrou o poder da fraternidade, do amor e da paz.\u201D"
          },
          { speaker: "Xuen", text: "\u201CEu pergunto novamente: por que voc\xEA luta?\u201D" },
          {
            speaker: "Shaohao",
            text: "\u201CPelo meu lar e pela minha fam\xEDlia. Pelo povo que eu protejo. Por eles, eu daria meu \xFAltimo suspiro. Obrigado, Tigre Branco.\u201D"
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "Humildade Diante de Xuen",
          kind: "part4-humility-answer",
          visible: true,
          depth: 0.9,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "breathe"
        }
      ]
    })
  },
  {
    id: "part4-sundering-departure-scene",
    name: "Rumo ao Cora\xE7\xE3o de Pandaria",
    category: "Parte IV \xB7 Encerramento",
    chapter: "part-4",
    summary: "Livre de seus fardos, Shaohao e o Rei Macaco partem pela neve sob c\xE9us escurecidos pela Cis\xE3o iminente.",
    createScene: () => ({
      id: createSceneId("p4-depart"),
      name: "Rumo ao Cora\xE7\xE3o de Pandaria",
      presetId: "part4-sundering-departure-scene",
      duration: 10.5,
      palette: "kunlai-frost",
      transition: "lacquer-fade",
      camera: { preset: "pull-back", intensity: 0.6, speed: 0.72 },
      effects: {
        windRibbons: 0.42,
        shaTendrils: 0,
        stormRain: 0.14,
        lightning: true,
        spiralClouds: 0.38,
        sunbeams: 0,
        particles: 0.64,
        particleKind: "snow",
        waterRipples: 0,
        parchmentGrain: 0.68,
        inkVignette: 0.66,
        brushBorder: false,
        felMeteors: 0.38
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "FIM DA PARTE IV \xB7 RAIVA",
        title: "A Hora da Cis\xE3o",
        subtitle: "\u201CEra chegada a hora da Cis\xE3o!\u201D",
        dialogue: [
          {
            speaker: "Shaohao",
            text: "\u201CEnfim livre de todos os seus fardos... Venha, Rei Macaco! Precisamos ir at\xE9 o cora\xE7\xE3o de Pandaria antes que seja tarde demais!\u201D"
          },
          {
            speaker: "Narrador",
            text: "\u201CEnquanto o imperador e seu amigo partiam, os c\xE9us escureciam \u2014 pois era chegada a hora da Cis\xE3o!\u201D"
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "Partida na Neve Sob a Cis\xE3o",
          kind: "part4-sundering-departure",
          visible: true,
          depth: 0.86,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "breathe"
        }
      ]
    })
  },
  // =========================================================================
  // PARTE V — A CISÃO (11 cenas finais com o sacrifício de Shaohao e Pandaria)
  // =========================================================================
  {
    id: "part5-opening",
    name: "Abertura \u2014 Parte V: A Cis\xE3o",
    category: "Parte V \xB7 Abertura",
    chapter: "part-5",
    summary: "Laca negra imperial, selo dourado e o t\xEDtulo do ato final: A Cis\xE3o.",
    createScene: () => ({
      id: createSceneId("title-p5"),
      name: "Abertura \u2014 Parte V",
      presetId: "part5-opening",
      duration: 5.5,
      palette: "imperial-lacquer",
      transition: "lacquer-fade",
      camera: { preset: "push-in", intensity: 0.35, speed: 0.7 },
      effects: {
        windRibbons: 0,
        shaTendrils: 0,
        sacredMist: 0.22,
        stormRain: 0,
        lightning: false,
        spiralClouds: 0.18,
        sunbeams: 0,
        particles: 0.42,
        particleKind: "gold-dust",
        waterRipples: 0,
        parchmentGrain: 0.28,
        inkVignette: 0.7,
        brushBorder: false
      },
      text: {
        enabled: true,
        style: "title-card",
        chapterLabel: "OS FARDOS DE SHAOHAO \xB7 PARTE V",
        title: "A CIS\xC3O",
        subtitle: "Parte V: 'A Cis\xE3o' \u2014 O \xFAltimo ato de Os Fardos de Shaohao.",
        dialogue: [
          {
            text: "Parte V: 'A Cis\xE3o' \u2014 O \xFAltimo ato de Os Fardos de Shaohao."
          }
        ],
        showSeal: true
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "Fundo de Laca",
          kind: "sky-wash",
          visible: true,
          depth: 0,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "none"
        },
        {
          id: createSceneId("layer"),
          name: "Moldura Ornamental Dourada",
          kind: "imperial-frame",
          visible: true,
          depth: 0.15,
          opacity: 0.9,
          x: 0,
          y: 0,
          scale: 1,
          animation: "brush-reveal"
        }
      ]
    })
  },
  {
    id: "part5-fel-meteors-temple-scene",
    name: "Meteoros sobre o Vale Sagrado",
    category: "Parte V \xB7 Aproxima\xE7\xE3o da Cis\xE3o",
    chapter: "part-5",
    summary: "Meteoros de fogo vil partem picos ao longe enquanto Shaohao alcan\xE7a o dourado Vale das Flores Eternas.",
    createScene: () => ({
      id: createSceneId("p5-vale"),
      name: "O Vale Sagrado",
      presetId: "part5-fel-meteors-temple-scene",
      duration: 10,
      palette: "fel-vision",
      transition: "watercolor-bloom",
      camera: { preset: "pan-scroll", intensity: 0.62, speed: 0.8 },
      effects: {
        windRibbons: 0.24,
        shaTendrils: 0,
        stormRain: 0,
        lightning: true,
        spiralClouds: 0.3,
        sunbeams: 0.32,
        particles: 0.48,
        particleKind: "gold-dust",
        waterRipples: 0,
        parchmentGrain: 0.66,
        inkVignette: 0.56,
        brushBorder: false,
        felMeteors: 0.88,
        inkCrackShockwave: 0.55,
        stagedDraw: true,
        stagedDrawDuration: 3.4
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "O VALE SAGRADO",
        title: "O Cora\xE7\xE3o da Terra",
        subtitle: "\u201CE assim, Shaohao foi at\xE9 o cora\xE7\xE3o da terra: o Vale Sagrado, no centro do seu imp\xE9rio.\u201D",
        dialogue: [
          {
            speaker: "Narrador",
            text: "\u201CMeteoros de fogo vil rasgavam os c\xE9us enquanto a Cis\xE3o se aproximava de Pandaria...\u201D"
          },
          {
            speaker: "Narrador",
            text: "\u201CE assim, Shaohao foi at\xE9 o cora\xE7\xE3o da terra: o Vale Sagrado, no centro do seu imp\xE9rio.\u201D"
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "Meteoros e Pagode do Vale Sagrado",
          kind: "part5-fel-meteors-temple",
          visible: true,
          depth: 0.85,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "breathe"
        }
      ]
    })
  },
  {
    id: "part5-sacred-hall-enlightenment-scene",
    name: "O Esclarecimento no Sal\xE3o Sagrado",
    category: "Parte V \xB7 Esclarecimento",
    chapter: "part-5",
    summary: "Purificado, Shaohao irradia luz dourada no templo at\xE9 que o vento vira trazendo brasas verdes de fogo vil.",
    createScene: () => ({
      id: createSceneId("p5-hall"),
      name: "O Sal\xE3o Sagrado",
      presetId: "part5-sacred-hall-enlightenment-scene",
      duration: 9.5,
      palette: "pandaria-dawn",
      transition: "ink-bleed",
      camera: { preset: "push-in", intensity: 0.48, speed: 0.7 },
      effects: {
        windRibbons: 0.26,
        shaTendrils: 0,
        stormRain: 0,
        lightning: false,
        spiralClouds: 0.15,
        sunbeams: 0.72,
        particles: 0.54,
        particleKind: "gold-dust",
        waterRipples: 0,
        parchmentGrain: 0.6,
        inkVignette: 0.54,
        brushBorder: false,
        cherryPetals: 0.35
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "SAL\xC3O SAGRADO",
        title: "Esclarecimento",
        subtitle: "\u201CPurificado de seus fardos, o imperador irradiava esclarecimento.\u201D",
        dialogue: [
          {
            speaker: "Narrador",
            text: "\u201CPurificado de seus fardos, o imperador irradiava esclarecimento.\u201D"
          },
          {
            speaker: "Narrador",
            text: "\u201CMas o vento mudou subitamente \u2014 trazendo brasas verdes de fogo vil pelo sal\xE3o sagrado.\u201D"
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "Shaohao no Sal\xE3o Sagrado",
          kind: "part5-sacred-hall-enlightenment",
          visible: true,
          depth: 0.9,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "breathe"
        }
      ]
    })
  },
  {
    id: "part5-burning-vale-crowd-scene",
    name: "O Clamor do Povo no Vale em Chamas",
    category: "Parte V \xB7 Desespero do Povo",
    chapter: "part-5",
    summary: "\xC1rvores do vale ardem em fogo vil enquanto os pandarens imploram ajuda a Shaohao nas escadarias do templo.",
    createScene: () => ({
      id: createSceneId("p5-crowd"),
      name: "O Vale em Chamas",
      presetId: "part5-burning-vale-crowd-scene",
      duration: 11,
      palette: "fel-vision",
      transition: "brush-wipe",
      camera: { preset: "impact-shake", intensity: 0.56, speed: 0.85 },
      effects: {
        windRibbons: 0.32,
        shaTendrils: 0,
        stormRain: 0,
        lightning: true,
        spiralClouds: 0.25,
        sunbeams: 0,
        particles: 0.58,
        particleKind: "leaves",
        waterRipples: 0,
        parchmentGrain: 0.68,
        inkVignette: 0.62,
        brushBorder: false,
        felMeteors: 0.65
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "POVO DE PANDARIA",
        title: "O Clamor no Vale",
        subtitle: "\u201CPovo de Pandaria! Fiquem calmos! Concentrem-se, e juntos passaremos por isso inc\xF3lumes!\u201D",
        dialogue: [
          {
            speaker: "Narrador",
            text: "\u201CDentro do vale, seu povo se encolhia em grupos procurando abrigo. Eles sabiam que o fim do mundo havia chegado e gritavam para que o imperador os salvasse.\u201D"
          },
          {
            speaker: "Shaohao",
            text: "\u201CPovo de Pandaria! Fiquem calmos! Concentrem-se, e juntos passaremos por isso inc\xF3lumes!\u201D"
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "Vale em Chamas e Multid\xE3o Pandaren",
          kind: "part5-burning-vale-crowd",
          visible: true,
          depth: 0.9,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "breathe"
        }
      ]
    })
  },
  {
    id: "part5-burdens-of-people-scene",
    name: "Os Quatro Fardos no Rosto do Povo",
    category: "Parte V \xB7 Revela\xE7\xE3o",
    chapter: "part-5",
    summary: "Shaohao enxerga d\xFAvida, desespero, medo e raiva pairando como sombras Sha sobre os rostos de seu povo.",
    createScene: () => ({
      id: createSceneId("p5-burdens"),
      name: "Os Fardos do Povo",
      presetId: "part5-burdens-of-people-scene",
      duration: 10.5,
      palette: "krasarang-swamp",
      transition: "ink-bleed",
      camera: { preset: "push-in", intensity: 0.5, speed: 0.72 },
      effects: {
        windRibbons: 0.15,
        shaTendrils: 0.52,
        stormRain: 0,
        lightning: false,
        spiralClouds: 0.2,
        sunbeams: 0,
        particles: 0.55,
        particleKind: "ink-drops",
        waterRipples: 0,
        parchmentGrain: 0.72,
        inkVignette: 0.74,
        brushBorder: true
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "D\xDAVIDA, DESESPERO, MEDO E RAIVA",
        title: "Os Fardos do Povo",
        subtitle: "\u201CQuando Shaohao olhou para o rosto do povo, viu os mesmos fardos que ele tinha superado.\u201D",
        dialogue: [
          {
            speaker: "Narrador",
            text: "\u201CMas o povo n\xE3o entendeu. Quando Shaohao olhou para o rosto do povo, viu os mesmos fardos que ele tinha superado: d\xFAvida, desespero, medo e raiva.\u201D"
          },
          {
            speaker: "Narrador",
            text: "\u201CE sabia que n\xE3o havia tempo para que aprendessem o que ele havia aprendido.\u201D"
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "Rostos do Povo e Sombras Sha",
          kind: "part5-burdens-of-people",
          visible: true,
          depth: 0.94,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "shadow-pulse"
        }
      ]
    })
  },
  {
    id: "part5-eye-memory-yulon-scene",
    name: "Mem\xF3ria de Yu\u2019lon \u2014 Tempo",
    category: "Parte V \xB7 Lembran\xE7a",
    chapter: "part-5",
    summary: "Close-up macro do olho de Shaohao refletindo a Serpente de Jade ao recordar o conselho do Cora\xE7\xE3o de Pandaria.",
    createScene: () => ({
      id: createSceneId("p5-eye"),
      name: "Mem\xF3ria de Yu\u2019lon",
      presetId: "part5-eye-memory-yulon-scene",
      duration: 10,
      palette: "jade-serpent",
      transition: "ink-bleed",
      camera: { preset: "push-in", intensity: 0.45, speed: 0.65 },
      effects: {
        windRibbons: 0.16,
        shaTendrils: 0,
        stormRain: 0,
        lightning: false,
        spiralClouds: 0,
        sunbeams: 0.35,
        particles: 0.52,
        particleKind: "gold-dust",
        waterRipples: 0,
        parchmentGrain: 0.62,
        inkVignette: 0.65,
        brushBorder: false
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "A LI\xC7\xC3O DE YU\u2019LON",
        title: "Tempo...",
        subtitle: "\u201CTempo... meu povo precisa de tempo.\u201D",
        dialogue: [
          { speaker: "Shaohao", text: "\u201CTempo... meu povo precisa de tempo.\u201D" },
          {
            speaker: "Narrador",
            text: "\u201CE naquele instante, o imperador se lembrou da li\xE7\xE3o da Serpente de Jade: \u2018Busque o cora\xE7\xE3o de Pandaria, pois l\xE1 est\xE1 a resposta.\u2019\u201D"
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "Olho de Shaohao com Reflexo de Yu\u2019lon",
          kind: "part5-eye-memory-yulon",
          visible: true,
          depth: 0.78,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "breathe"
        }
      ]
    })
  },
  {
    id: "part5-flower-in-hands-scene",
    name: "Uma \xDAnica Flor ao Vento",
    category: "Parte V \xB7 Epifania",
    chapter: "part-5",
    summary: "As m\xE3os de Shaohao acolhem uma \xFAnica flor rosada luminosa: as respostas verdadeiras sempre vieram de dentro.",
    createScene: () => ({
      id: createSceneId("p5-flower"),
      name: "Uma \xDAnica Flor ao Vento",
      presetId: "part5-flower-in-hands-scene",
      duration: 11,
      palette: "pandaria-dawn",
      transition: "watercolor-bloom",
      camera: { preset: "cinematic-drift", intensity: 0.42, speed: 0.64 },
      effects: {
        windRibbons: 0.24,
        shaTendrils: 0,
        stormRain: 0,
        lightning: false,
        spiralClouds: 0.15,
        sunbeams: 0.52,
        particles: 0.54,
        particleKind: "gold-dust",
        waterRipples: 0,
        parchmentGrain: 0.58,
        inkVignette: 0.45,
        brushBorder: false,
        cherryPetals: 0.68,
        stagedDraw: true,
        stagedDrawDuration: 3.2
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "A RESPOSTA INTERIOR",
        title: "Uma \xDAnica Flor",
        subtitle: "\u201CA terra me orientou, mas as respostas verdadeiras sempre vieram de dentro.\u201D",
        dialogue: [
          {
            speaker: "Narrador",
            text: "\u201CEnquanto Shaohao refletia sobre a sua jornada, ele olhou para a terra e viu uma \xFAnica flor ao vento.\u201D"
          },
          {
            speaker: "Shaohao",
            text: "\u201CN\xE3o importa os fardos que eu carregue... a terra me orientou, mas as respostas verdadeiras sempre vieram de dentro. Ent\xE3o, tudo ficou claro.\u201D"
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "Flor Luminosa nas M\xE3os do Imperador",
          kind: "part5-flower-in-hands",
          visible: true,
          depth: 0.88,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "breathe"
        }
      ]
    })
  },
  {
    id: "part5-heart-of-pandaria-scene",
    name: "Eu Sou o Cora\xE7\xE3o de Pandaria",
    category: "Parte V \xB7 Apoteose",
    chapter: "part-5",
    summary: "Shaohao eleva-se em luz dourada cercado por pombas brancas e fitas de seda a\xE7afr\xE3o declarando seu destino.",
    createScene: () => ({
      id: createSceneId("p5-heart"),
      name: "O Cora\xE7\xE3o de Pandaria",
      presetId: "part5-heart-of-pandaria-scene",
      duration: 13,
      palette: "pandaria-dawn",
      transition: "white-water-flash",
      camera: { preset: "pull-back", intensity: 0.54, speed: 0.68 },
      effects: {
        windRibbons: 0.3,
        shaTendrils: 0,
        sacredMist: 0.45,
        goldenRibbon: 0.85,
        stormRain: 0,
        lightning: false,
        spiralClouds: 0.22,
        sunbeams: 0.88,
        particles: 0.66,
        particleKind: "gold-dust",
        waterRipples: 0,
        parchmentGrain: 0.54,
        inkVignette: 0.36,
        brushBorder: false,
        cherryPetals: 0.55
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "APOTEOSE DE SHAOHAO",
        title: "O Cora\xE7\xE3o de Pandaria",
        subtitle: "\u201CPois eu sou o Cora\xE7\xE3o de Pandaria!\u201D",
        dialogue: [
          {
            speaker: "Shaohao",
            text: "\u201CEra para eu ter uma vida longa e um reino pr\xF3spero. Mas eu sou mais que apenas um imperador. Eu sei o que preciso fazer \u2014 pois eu sou o Cora\xE7\xE3o de Pandaria!\u201D"
          },
          {
            speaker: "Shaohao",
            text: "\u201CPovo de Pandaria! Voc\xEAs ainda n\xE3o est\xE3o prontos para encarar a tempestade que se aproxima, mas voc\xEAs suportar\xE3o esta tempestade e muitas outras \u2014 pois eu lhes darei tempo para aprender as li\xE7\xF5es que eu aprendi!\u201D"
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "Ascens\xE3o Dourada e Pombas Brancas",
          kind: "part5-heart-of-pandaria",
          visible: true,
          depth: 0.9,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "breathe"
        }
      ]
    })
  },
  {
    id: "part5-mists-envelop-pandaria-scene",
    name: "O \xDAltimo Suspiro e as N\xE9voas",
    category: "Parte V \xB7 A Cis\xE3o",
    chapter: "part-5",
    summary: "Enquanto o mundo se esfacela em raios verdes da Cis\xE3o, o \xFAltimo suspiro de Shaohao envolve Pandaria em n\xE9voa sagrada.",
    createScene: () => ({
      id: createSceneId("p5-mists"),
      name: "As N\xE9voas de Pandaria",
      presetId: "part5-mists-envelop-pandaria-scene",
      duration: 12,
      palette: "pandaria-dawn",
      transition: "white-water-flash",
      camera: { preset: "pull-back", intensity: 0.62, speed: 0.72 },
      effects: {
        windRibbons: 0.45,
        shaTendrils: 0,
        sacredMist: 0.96,
        stormRain: 0,
        lightning: true,
        spiralClouds: 0.42,
        sunbeams: 0.4,
        particles: 0.56,
        particleKind: "gold-dust",
        waterRipples: 0.35,
        parchmentGrain: 0.62,
        inkVignette: 0.5,
        brushBorder: false,
        inkCrackShockwave: 0.65
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "O \xDALTIMO SUSPIRO",
        title: "Pandaria se Libertou",
        subtitle: "\u201CUma densa n\xE9voa cercou e protegeu seu imp\xE9rio.\u201D",
        dialogue: [
          {
            speaker: "Narrador",
            text: "\u201CE ent\xE3o, o \xFAltimo imperador de Pandaria sacrificou tudo o que era e tudo o que viria a ser. Deu seu \xFAltimo suspiro e se tornou um com a terra.\u201D"
          },
          {
            speaker: "Narrador",
            text: "\u201CUma densa n\xE9voa cercou e protegeu seu imp\xE9rio. Enquanto o resto do mundo se esfacelou na f\xFAria da Cis\xE3o, Pandaria se libertou!\u201D"
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "N\xE9voas Envolvendo Pandaria na Cis\xE3o",
          kind: "part5-mists-envelop-pandaria",
          visible: true,
          depth: 0.86,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "breathe"
        }
      ]
    })
  },
  {
    id: "part5-island-and-legacy-scene",
    name: "\xC0 Deriva Como uma Flor ao Vento",
    category: "Parte V \xB7 Legado",
    chapter: "part-5",
    summary: "Pandaria segue protegida pelo mar sereno sob os picos nevados de Kun-Lai, onde o esp\xEDrito do imperador vigia pela n\xE9voa.",
    createScene: () => ({
      id: createSceneId("p5-legacy"),
      name: "O Legado de Shaohao",
      presetId: "part5-island-and-legacy-scene",
      duration: 12,
      palette: "pandaria-dawn",
      transition: "watercolor-bloom",
      camera: { preset: "pan-scroll", intensity: 0.52, speed: 0.66 },
      effects: {
        windRibbons: 0.28,
        shaTendrils: 0,
        sacredMist: 0.72,
        stormRain: 0,
        lightning: false,
        spiralClouds: 0.35,
        sunbeams: 0.64,
        particles: 0.52,
        particleKind: "gold-dust",
        waterRipples: 0.42,
        parchmentGrain: 0.56,
        inkVignette: 0.38,
        brushBorder: false,
        cherryPetals: 0.65
      },
      text: {
        enabled: true,
        style: "subtitle-only",
        chapterLabel: "O LEGADO DO IMPERADOR",
        title: "Uma Flor ao Vento",
        subtitle: "\u201CDos picos nevados do Monte Kun-Lai ele nos observa \u2014 e dizem que ele ainda fala conosco atrav\xE9s da n\xE9voa.\u201D",
        dialogue: [
          {
            speaker: "Narrador",
            text: "\u201CEscondida pelo suspiro do imperador, ela seguiu \xE0 deriva no mar feito uma flor ao vento. As \xE1rvores no vale nunca pararam de florescer.\u201D"
          },
          {
            speaker: "Narrador",
            text: "\u201CE com o passar do tempo, n\xF3s pandarens aprendemos a viver como nosso imperador viveu. Dos picos nevados do Monte Kun-Lai ele nos observa \u2014 e dizem que ele ainda fala conosco atrav\xE9s da n\xE9voa.\u201D"
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "Ilha Velada e Picos de Kun-Lai",
          kind: "part5-island-and-legacy",
          visible: true,
          depth: 0.85,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "breathe"
        }
      ]
    })
  },
  {
    id: "part5-behold-pandaria-finale-scene",
    name: "E Essa \xC9... Pandaria!",
    category: "Parte V \xB7 Grande Final",
    chapter: "part-5",
    summary: "Panorama solar da Floresta de Jade com cachoeiras, picos c\xE1rsticos, flores de cerejeira e a Serpente de Jade voando e rodopiando pelos c\xE9us.",
    createScene: () => ({
      id: createSceneId("p5-finale"),
      name: "E Essa \xC9 Pandaria!",
      presetId: "part5-behold-pandaria-finale-scene",
      duration: 11,
      palette: "pandaria-dawn",
      transition: "lacquer-fade",
      camera: { preset: "pull-back", intensity: 0.62, speed: 0.66 },
      effects: {
        windRibbons: 0.25,
        shaTendrils: 0,
        sacredMist: 0.56,
        stormRain: 0,
        lightning: false,
        spiralClouds: 0.28,
        sunbeams: 0.82,
        particles: 0.58,
        particleKind: "gold-dust",
        waterRipples: 0.25,
        parchmentGrain: 0.52,
        inkVignette: 0.34,
        brushBorder: false,
        cherryPetals: 0.78,
        stagedDraw: true,
        stagedDrawDuration: 3.4
      },
      text: {
        enabled: true,
        style: "cinematic-lower",
        chapterLabel: "FIM DE OS FARDOS DE SHAOHAO",
        title: "Pandaria",
        subtitle: "\u201CEssas s\xE3o as d\xE1divas do imperador para n\xF3s... E essa \xE9... Pandaria!\u201D",
        dialogue: [
          {
            speaker: "Narrador",
            text: "\u201CEssas s\xE3o as d\xE1divas do imperador para n\xF3s...\u201D"
          },
          {
            speaker: "Narrador",
            text: "\u201CE essa \xE9... Pandaria!\u201D"
          }
        ],
        showSeal: false
      },
      layers: [
        {
          id: createSceneId("layer"),
          name: "Floresta de Jade e Serpente de Jade em Voo",
          kind: "part5-behold-pandaria-finale",
          visible: true,
          depth: 0.84,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          animation: "breathe"
        }
      ]
    })
  }
];
function createPreludeStoryboard() {
  return SCENE_PRESETS.filter((p) => p.chapter === "prelude").map((p) => p.createScene());
}
function createPart1Storyboard() {
  return SCENE_PRESETS.filter((p) => p.chapter === "part-1").map((p) => p.createScene());
}
function createPart2Storyboard() {
  return SCENE_PRESETS.filter((p) => p.chapter === "part-2").map((p) => p.createScene());
}
function createPart3Storyboard() {
  return SCENE_PRESETS.filter((p) => p.chapter === "part-3").map((p) => p.createScene());
}
function createPart4Storyboard() {
  return SCENE_PRESETS.filter((p) => p.chapter === "part-4").map((p) => p.createScene());
}
function createPart5Storyboard() {
  return SCENE_PRESETS.filter((p) => p.chapter === "part-5").map((p) => p.createScene());
}
function createDefaultStoryboard() {
  const byId = (id) => (SCENE_PRESETS.find((p) => p.id === id) ?? SCENE_PRESETS[0]).createScene();
  return [
    byId("prelude-imperial-valley"),
    byId("jade-serpent-summit"),
    byId("crane-closeup-scene"),
    byId("part3-black-ox-scene"),
    byId("part4-xuen-question-scene"),
    byId("part5-heart-of-pandaria-scene")
  ];
}
export {
  CAMERA_PRESETS,
  COLOR_PALETTES,
  LAYER_ANIMATIONS,
  SCENE_PRESETS,
  TRANSITION_TYPES,
  createDefaultStoryboard,
  createPart1Storyboard,
  createPart2Storyboard,
  createPart3Storyboard,
  createPart4Storyboard,
  createPart5Storyboard,
  createPreludeStoryboard,
  createSceneId
};
