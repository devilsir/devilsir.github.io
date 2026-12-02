function cloneWithEffects(scene, patch) {
  return {
    ...scene,
    effects: {
      ...scene.effects,
      ...patch
    }
  };
}
const FX_LIBRARY_ITEMS = [
  // === Visual Effects (VFX) ===
  {
    id: "fx-staged-draw",
    name: "Desenho em Etapas (Sumi-\xEA)",
    category: "vfx",
    categoryLabel: "Revela\xE7\xE3o Pintada",
    summary: "Desenha a cena em etapas no papel arroz: esbo\xE7o a nanquim, aguadas, personagens e luz final.",
    accentHex: "#E0BE74",
    previewMode: "effect",
    applyToScene: (scene) => cloneWithEffects(scene, {
      stagedDraw: true,
      stagedDrawDuration: scene.effects.stagedDrawDuration ?? 3.4,
      parchmentGrain: Math.max(scene.effects.parchmentGrain, 0.7)
    })
  },
  {
    id: "fx-color-bloom",
    name: "Coloriza\xE7\xE3o em Aquarela",
    category: "vfx",
    categoryLabel: "Pintura Viva",
    summary: "Come\xE7a em nanquim monocrom\xE1tico e inunda a cena com pigmento \xFAmido em expans\xE3o.",
    accentHex: "#E8B838",
    previewMode: "effect",
    applyToScene: (scene) => cloneWithEffects(scene, {
      colorBloom: 0.92,
      parchmentGrain: Math.max(scene.effects.parchmentGrain, 0.65)
    })
  },
  {
    id: "fx-ink-splatter",
    name: "Respingos de Tinta Viva",
    category: "vfx",
    categoryLabel: "Pintura Viva",
    summary: "Jatos e gotas org\xE2nicas de tinta arremessadas pelo pincel conforme a paleta da cena.",
    accentHex: "#4EE81C",
    previewMode: "effect",
    applyToScene: (scene) => cloneWithEffects(scene, {
      inkSplatter: 0.88
    })
  },
  {
    id: "fx-golden-ribbon",
    name: "Fita de Seda Dourada",
    category: "vfx",
    categoryLabel: "Motivo do Prel\xFAdio",
    summary: "Fita caligr\xE1fica amarelo-a\xE7afr\xE3o ondulando pelo quadro como no Prel\xFAdio.",
    accentHex: "#F0C632",
    previewMode: "effect",
    applyToScene: (scene) => cloneWithEffects(scene, {
      goldenRibbon: 0.92,
      particles: Math.max(scene.effects.particles, 0.4),
      particleKind: "gold-dust"
    })
  },
  {
    id: "fx-fel-meteors",
    name: "Meteoros de Fogo Vil",
    category: "vfx",
    categoryLabel: "Legi\xE3o Ardente",
    summary: "Cometas esmeralda-vil rasgando o c\xE9u em diagonal com rastro de nanquim e fa\xEDscas.",
    accentHex: "#56F224",
    previewMode: "effect",
    applyToScene: (scene) => cloneWithEffects(scene, {
      felMeteors: 0.92,
      inkSplatter: Math.max(scene.effects.inkSplatter ?? 0, 0.48)
    })
  },
  {
    id: "fx-cherry-petals",
    name: "P\xE9talas de Cerejeira & Aves",
    category: "vfx",
    categoryLabel: "Motivo do Prel\xFAdio",
    summary: "P\xE9talas rosadas pintadas \xE0 m\xE3o dan\xE7ando ao vento com pequenas aves de nanquim.",
    accentHex: "#F09CA8",
    previewMode: "effect",
    applyToScene: (scene) => cloneWithEffects(scene, {
      cherryPetals: 0.88,
      windRibbons: Math.max(scene.effects.windRibbons, 0.35)
    })
  },
  {
    id: "fx-ink-crack-shockwave",
    name: "Fissuras da Cis\xE3o",
    category: "vfx",
    categoryLabel: "Impacto Dram\xE1tico",
    summary: "Rachaduras tect\xF4nicas em pincel seco de nanquim pulsando com energia interna.",
    accentHex: "#7CFF3E",
    previewMode: "effect",
    applyToScene: (scene) => cloneWithEffects(scene, {
      inkCrackShockwave: 0.9,
      inkVignette: Math.max(scene.effects.inkVignette, 0.58)
    })
  },
  {
    id: "fx-four-winds",
    name: "Rajada dos Quatro Ventos",
    category: "vfx",
    categoryLabel: "Efeito Atmosf\xE9rico",
    summary: "Fitas caligr\xE1ficas brancas em espiral com folhas levadas pela ventania.",
    accentHex: "#E6DCC8",
    previewMode: "effect",
    applyToScene: (scene) => cloneWithEffects(scene, {
      windRibbons: 0.92,
      particles: 0.68,
      particleKind: "leaves"
    })
  },
  {
    id: "fx-sha-corruption",
    name: "Espiral Sombria (Sha)",
    category: "vfx",
    categoryLabel: "Efeito Sombrio",
    summary: "Tent\xE1culos de nanquim vivo, respingos de tinta e vinheta dram\xE1tica.",
    accentHex: "#C84332",
    previewMode: "effect",
    applyToScene: (scene) => cloneWithEffects(scene, {
      shaTendrils: 0.95,
      particles: 0.72,
      particleKind: "ink-drops",
      inkVignette: 0.72
    })
  },
  {
    id: "fx-amber-rain",
    name: "Chuva de Seiva \xC2mbar",
    category: "vfx",
    categoryLabel: "Parte III \xB7 Medo",
    summary: "Gotas pesadas de \xE2mbar Kypari dourado-alaranjado caindo com brilho transl\xFAcido.",
    accentHex: "#E87B1E",
    previewMode: "effect",
    applyToScene: (scene) => cloneWithEffects(scene, {
      amberRain: 0.92,
      particles: Math.max(scene.effects.particles, 0.45),
      particleKind: "gold-dust"
    })
  },
  {
    id: "fx-fear-thorns",
    name: "Espinhos do Medo & Brasa \xC2mbar",
    category: "vfx",
    categoryLabel: "Parte III \xB7 Medo",
    summary: "Garras e espinhos Kypari em nanquim negro rasgados por veios incandescentes de \xE2mbar.",
    accentHex: "#D86418",
    previewMode: "effect",
    applyToScene: (scene) => cloneWithEffects(scene, {
      fearThorns: 0.92,
      inkVignette: Math.max(scene.effects.inkVignette, 0.62)
    })
  },
  {
    id: "fx-anger-flames",
    name: "Chamas do Sha da Raiva",
    category: "vfx",
    categoryLabel: "Parte IV \xB7 Raiva",
    summary: "Chicotes furiosos de tinta negra rasgados por fissuras carmesim e fa\xEDscas incandescentes.",
    accentHex: "#D83526",
    previewMode: "effect",
    applyToScene: (scene) => cloneWithEffects(scene, {
      angerFlames: 0.92,
      inkVignette: Math.max(scene.effects.inkVignette, 0.64)
    })
  },
  {
    id: "fx-sacred-mist",
    name: "N\xE9voas Sagradas de Pandaria",
    category: "vfx",
    categoryLabel: "Parte V \xB7 A Cis\xE3o",
    summary: "Fitas luminosas de n\xE9voa marfim-p\xE9rola e p\xE9talas rosadas envolvendo o quadro em prote\xE7\xE3o.",
    accentHex: "#F2EBD8",
    previewMode: "effect",
    applyToScene: (scene) => cloneWithEffects(scene, {
      sacredMist: 0.92,
      sunbeams: Math.max(scene.effects.sunbeams, 0.35)
    })
  },
  {
    id: "fx-monsoon-lightning",
    name: "Tempestade e Rel\xE2mpago",
    category: "vfx",
    categoryLabel: "Clima Din\xE2mico",
    summary: "Chuva obl\xEDqua intensa com clar\xF5es pintados \xE0 m\xE3o e tremor de impacto.",
    accentHex: "#C9C3B4",
    previewMode: "effect",
    applyToScene: (scene) => cloneWithEffects(scene, {
      stormRain: 0.88,
      lightning: true,
      windRibbons: Math.max(scene.effects.windRibbons, 0.55)
    })
  },
  {
    id: "fx-celestial-rays",
    name: "Raios Celestiais e Poeira",
    category: "vfx",
    categoryLabel: "Ilumina\xE7\xE3o",
    summary: "Feixes diagonais de luz dourada com part\xEDculas luminosas flutuantes.",
    accentHex: "#D3B266",
    previewMode: "effect",
    applyToScene: (scene) => cloneWithEffects(scene, {
      sunbeams: 0.9,
      particles: 0.55,
      particleKind: "gold-dust"
    })
  },
  {
    id: "fx-brush-frame",
    name: "Moldura de Pincelada Viva",
    category: "vfx",
    categoryLabel: "Acabamento Sumi-\xEA",
    summary: "Tra\xE7o vigoroso de tinta nanquim desenhado ao redor do quadro com gr\xE3o forte.",
    accentHex: "#9C8B71",
    previewMode: "effect",
    applyToScene: (scene) => cloneWithEffects(scene, {
      brushBorder: true,
      parchmentGrain: 0.85,
      inkVignette: 0.58
    })
  },
  {
    id: "fx-swamp-ripples",
    name: "Ondula\xE7\xF5es no Espelho d\u2019\xC1gua",
    category: "vfx",
    categoryLabel: "\xC1gua e Reflexo",
    summary: "An\xE9is expansivos sobre a \xE1gua com brilho sutil de pergaminho.",
    accentHex: "#6E9B87",
    previewMode: "effect",
    applyToScene: (scene) => cloneWithEffects(scene, {
      waterRipples: 0.9
    })
  },
  // === Transitions ===
  {
    id: "tr-brush-wipe",
    name: "Pincelada Sumi-\xEA",
    category: "transition",
    categoryLabel: "Transi\xE7\xE3o de Cena",
    summary: "Varredura org\xE2nica com cerdas de pincel e respingos revelando a pr\xF3xima cena.",
    accentHex: "#C84332",
    previewMode: "transition",
    transitionType: "brush-wipe",
    applyToScene: (scene) => ({
      ...scene,
      transition: "brush-wipe"
    })
  },
  {
    id: "tr-ink-bleed",
    name: "Dissolu\xE7\xE3o de Tinta",
    category: "transition",
    categoryLabel: "Transi\xE7\xE3o de Cena",
    summary: "Fus\xE3o suave por manchas de nanquim absorvidas no papel arroz.",
    accentHex: "#B89B62",
    previewMode: "transition",
    transitionType: "ink-bleed",
    applyToScene: (scene) => ({
      ...scene,
      transition: "ink-bleed"
    })
  },
  {
    id: "tr-lacquer-fade",
    name: "Fade em Laca Negra",
    category: "transition",
    categoryLabel: "Transi\xE7\xE3o de Cena",
    summary: "Escurecimento cerimonial em laca antes de abrir o pr\xF3ximo ato.",
    accentHex: "#8E8475",
    previewMode: "transition",
    transitionType: "lacquer-fade",
    applyToScene: (scene) => ({
      ...scene,
      transition: "lacquer-fade"
    })
  },
  {
    id: "tr-cut",
    name: "Corte Seco de Impacto",
    category: "transition",
    categoryLabel: "Transi\xE7\xE3o de Cena",
    summary: "Corte imediato para momentos de choque, trov\xE3o ou revela\xE7\xE3o s\xFAbita.",
    accentHex: "#DFD5C3",
    previewMode: "transition",
    transitionType: "cut",
    applyToScene: (scene) => ({
      ...scene,
      transition: "cut"
    })
  },
  {
    id: "tr-white-water-flash",
    name: "Clar\xE3o de \xC1gua Branca",
    category: "transition",
    categoryLabel: "Transi\xE7\xE3o do Prel\xFAdio",
    summary: "Torrente branca luminosa de cachoeira e n\xE9voa revelando a pr\xF3xima paisagem.",
    accentHex: "#F4F2EA",
    previewMode: "transition",
    transitionType: "white-water-flash",
    applyToScene: (scene) => ({
      ...scene,
      transition: "white-water-flash"
    })
  },
  {
    id: "tr-watercolor-bloom",
    name: "Absor\xE7\xE3o de Aquarela",
    category: "transition",
    categoryLabel: "Transi\xE7\xE3o do Prel\xFAdio",
    summary: "Manchas \xFAmidas de pigmento florescem em m\xFAltiplos pontos com bordas de \xE1gua.",
    accentHex: "#D8A644",
    previewMode: "transition",
    transitionType: "watercolor-bloom",
    applyToScene: (scene) => ({
      ...scene,
      transition: "watercolor-bloom"
    })
  },
  {
    id: "tr-ink-ribbon-sweep",
    name: "Tra\xE7o de Estrada em Nanquim",
    category: "transition",
    categoryLabel: "Transi\xE7\xE3o do Prel\xFAdio",
    summary: "Fita sinuosa de nanquim preto e branco rasga o pergaminho revelando o ato seguinte.",
    accentHex: "#2C2824",
    previewMode: "transition",
    transitionType: "ink-ribbon-sweep",
    applyToScene: (scene) => ({
      ...scene,
      transition: "ink-ribbon-sweep"
    })
  },
  // === Camera Choreography ===
  {
    id: "cam-epic-push",
    name: "Aproxima\xE7\xE3o do Olhar",
    category: "camera",
    categoryLabel: "Movimento de C\xE2mera",
    summary: "Zoom dram\xE1tico em 2.5D separando primeiro plano e horizonte.",
    accentHex: "#D3B266",
    previewMode: "effect",
    applyToScene: (scene) => ({
      ...scene,
      camera: { preset: "push-in", intensity: 0.82, speed: 1.05 }
    })
  },
  {
    id: "cam-scroll-pan",
    name: "Travelling de Pergaminho",
    category: "camera",
    categoryLabel: "Movimento de C\xE2mera",
    summary: "Deslocamento lateral cont\xEDnuo como um rolo pintado desenrolando.",
    accentHex: "#C5B089",
    previewMode: "effect",
    applyToScene: (scene) => ({
      ...scene,
      camera: { preset: "pan-scroll", intensity: 0.85, speed: 1.15 }
    })
  },
  {
    id: "cam-thunder-shock",
    name: "Tremor de Confronto",
    category: "camera",
    categoryLabel: "Movimento de C\xE2mera",
    summary: "Aproxima\xE7\xE3o tensa com vibra\xE7\xE3o org\xE2nica de impacto.",
    accentHex: "#C84332",
    previewMode: "effect",
    applyToScene: (scene) => ({
      ...scene,
      camera: { preset: "impact-shake", intensity: 0.78, speed: 1.15 }
    })
  },
  // === Color Grading ===
  {
    id: "grade-jade",
    name: "Esmeralda de Yu\u2019lon",
    category: "grade",
    categoryLabel: "Paleta de Tinta",
    summary: "Pergaminho dourado equilibrado com acentos espirituais em jade.",
    accentHex: "#1D8A6B",
    previewMode: "effect",
    applyToScene: (scene) => ({
      ...scene,
      palette: "jade-serpent"
    })
  },
  {
    id: "grade-krasarang",
    name: "Ocre de Krasarang",
    category: "grade",
    categoryLabel: "Paleta de Tinta",
    summary: "Atmosfera \xFAmida de p\xE2ntano com musgo escuro e carmim.",
    accentHex: "#B8332A",
    previewMode: "effect",
    applyToScene: (scene) => ({
      ...scene,
      palette: "krasarang-swamp"
    })
  },
  {
    id: "grade-townlong-amber",
    name: "Estepes de Taolong & \xC2mbar",
    category: "grade",
    categoryLabel: "Paleta de Tinta",
    summary: "Crep\xFAsculo s\xE9pia-oliva, lua p\xE1lida e brilho quente de seiva \xE2mbar Kypari.",
    accentHex: "#E87B1E",
    previewMode: "effect",
    applyToScene: (scene) => ({
      ...scene,
      palette: "townlong-amber"
    })
  },
  {
    id: "grade-kunlai-frost",
    name: "Geada de Kun-Lai & Tigre Branco",
    category: "grade",
    categoryLabel: "Paleta de Tinta",
    summary: "Neve azul-gelo de Kun-Lai, luz celestial ciano de Xuen e acentos carmesim da raiva.",
    accentHex: "#7ED4EC",
    previewMode: "effect",
    applyToScene: (scene) => ({
      ...scene,
      palette: "kunlai-frost"
    })
  },
  {
    id: "grade-pandaria-dawn",
    name: "Aurora Dourada de Pandaria",
    category: "grade",
    categoryLabel: "Paleta de Tinta",
    summary: "Luz solar de amanhecer, n\xE9voa marfim, jade luminoso e p\xE9talas de cerejeira.",
    accentHex: "#E8B84B",
    previewMode: "effect",
    applyToScene: (scene) => ({
      ...scene,
      palette: "pandaria-dawn"
    })
  },
  {
    id: "style-ink-sketch",
    name: "Esbo\xE7o Nanquim Puro",
    category: "grade",
    categoryLabel: "Estilo de Pintura",
    summary: "Converte a cena para nanquim monocrom\xE1tico contrastado sobre papel arroz cru.",
    accentHex: "#3A352E",
    previewMode: "effect",
    applyToScene: (scene) => cloneWithEffects(scene, {
      paintStyle: "ink-sketch-only",
      parchmentGrain: Math.max(scene.effects.parchmentGrain, 0.78)
    })
  },
  {
    id: "style-gold-leaf",
    name: "Pergaminho Folha de Ouro",
    category: "grade",
    categoryLabel: "Estilo de Pintura",
    summary: "Ilumina\xE7\xE3o imperial dourada com reflexo quente de folha de ouro artesanal.",
    accentHex: "#E5BD52",
    previewMode: "effect",
    applyToScene: (scene) => cloneWithEffects(scene, {
      paintStyle: "gold-leaf-scroll",
      sunbeams: Math.max(scene.effects.sunbeams, 0.45)
    })
  },
  {
    id: "style-fel-splatter",
    name: "Vis\xE3o Vil & Manchas Verdes",
    category: "grade",
    categoryLabel: "Estilo de Pintura",
    summary: "Contraste sombrio invadido por respingos vibrantes de aquarela verde vil.",
    accentHex: "#4EE81C",
    previewMode: "effect",
    applyToScene: (scene) => cloneWithEffects(scene, {
      paintStyle: "fel-splatter",
      inkSplatter: Math.max(scene.effects.inkSplatter ?? 0, 0.65)
    })
  },
  {
    id: "style-high-contrast-sumi",
    name: "Nanquim Alto Contraste",
    category: "grade",
    categoryLabel: "Estilo de Pintura",
    summary: "Contraste dram\xE1tico de nanquim puro, branco luminoso e realce de pigmento vibrante.",
    accentHex: "#F3EFE4",
    previewMode: "effect",
    applyToScene: (scene) => cloneWithEffects(scene, {
      paintStyle: "high-contrast-sumi",
      inkVignette: Math.max(scene.effects.inkVignette, 0.52)
    })
  }
];
export {
  FX_LIBRARY_ITEMS
};
