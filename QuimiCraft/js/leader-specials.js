"use strict";

globalThis.QuimiCraftLeaderSpecials = (() => {
  // Signature special attacks & weapon profiles for ALL Faction Leaders, Generals, Old Gods & Dragon Aspects
  const byType = {
    // 1. Flagelo da Geada
    lich_king: {
      name: "Tempestade da Lâmina Rúnica",
      weapon: "sword",
      element: "ice",
      color: 0x72e6ff,
      volley: { count: 6, spread: "fan", speed: 15.5, damageScale: 0.58 },
      slow: 2.8,
      push: 4.5,
      resilience: 0.72
    },
    // 2. Exército Dourado
    light_archon: {
      name: "Julgamento da Primeira Luz",
      weapon: "sword",
      element: "light",
      color: 0xffe47a,
      volley: { count: 7, spread: "radial", speed: 16.5, damageScale: 0.55 },
      allyHeal: 0.14,
      heal: 0.06,
      resilience: 0.74
    },
    // 3. Legião da Fenda Vil
    fel_supreme: {
      name: "Cataclismo da Glaive Vil",
      weapon: "halberd",
      element: "fel",
      color: 0xa2ff34,
      volley: { count: 8, spread: "radial", speed: 16, damageScale: 0.56 },
      fel: 26,
      push: 5.2,
      resilience: 0.70
    },
    fel_master: {
      name: "Tempestade da Brasa Vil",
      weapon: "staff",
      pattern: "ring",
      element: "fel",
      color: 0xa6ff3c,
      damage: 56,
      range: 17,
      cooldown: 6.8,
      duration: 1.08,
      fel: 24,
      burn: 2.4,
      volley: { count: 6, spread: "radial", speed: 15.5, damageScale: 0.55 },
      resilience: 0.78
    },
    // 4. Círculo Druídico Xamânico
    druid_archdruid: {
      name: "Ira dos Quatro Elementos",
      weapon: "staff",
      pattern: "spores",
      element: "nature",
      color: 0x6effa6,
      damage: 64,
      range: 18,
      cooldown: 6.6,
      duration: 1.05,
      slow: 2.6,
      heal: 0.09,
      allyHeal: 0.16,
      volley: { count: 8, spread: "radial", speed: 15.5, damageScale: 0.52, multiColors: [0xff6b2c, 0x38d8ff, 0x74ff9a, 0xd8b866] },
      resilience: 0.74
    },
    druid_high_shaman: {
      name: "Tempestade dos Ancestrais",
      weapon: "hammer",
      pattern: "line",
      element: "lightning",
      color: 0xffe46b,
      damage: 62,
      range: 16,
      cooldown: 6.5,
      duration: 1.02,
      slow: 2.2,
      push: 5.0,
      volley: { count: 5, spread: "fan", speed: 17.5, damageScale: 0.56 },
      resilience: 0.76
    },
    // 5. Ordem dos Alquimistas
    alchemist_master: {
      name: "Cataclismo da Pedra Filosofal",
      weapon: "staff",
      pattern: "ring",
      element: "arcane",
      color: 0x6af5e6,
      damage: 64,
      range: 18,
      cooldown: 6.8,
      duration: 1.06,
      slow: 2.4,
      heal: 0.10,
      allyHeal: 0.14,
      volley: { count: 6, spread: "radial", speed: 16, damageScale: 0.56, multiColors: [0x6af5e6, 0xffe066, 0xd47eff, 0x6cff82] },
      resilience: 0.75
    },
    // 6. Liga dos Aldeões
    villager_captain: {
      name: "Investida do Estandarte Dourado",
      weapon: "halberd",
      pattern: "line",
      element: "physical",
      color: 0xffd268,
      damage: 62,
      range: 14,
      cooldown: 6.2,
      duration: 0.96,
      push: 6.4,
      lift: 5.5,
      heal: 0.08,
      allyHeal: 0.18,
      volley: { count: 5, spread: "fan", speed: 16.5, damageScale: 0.52 },
      resilience: 0.75
    },
    // 7. Conselho dos Arvorosos
    living_tree_elder: {
      name: "Despertar das Raízes Milenares",
      weapon: "unarmed",
      pattern: "pulse",
      element: "nature",
      color: 0xd8f078,
      damage: 68,
      range: 14,
      cooldown: 7.0,
      duration: 1.15,
      slow: 3.0,
      lift: 7.4,
      heal: 0.10,
      allyHeal: 0.16,
      volley: { count: 6, spread: "radial", speed: 13.5, damageScale: 0.54 },
      resilience: 0.72
    },
    // 8. Pacto da Brasa Insurgente
    deus_brasa: {
      name: "Forja da Coroa Partida",
      weapon: "sword",
      element: "fire",
      color: 0xff7838,
      volley: { count: 7, spread: "fan", speed: 16, damageScale: 0.56 },
      burn: 3.0,
      push: 5.4,
      resilience: 0.68
    },
    brasa_general: {
      name: "Corte das Correntes Ardentes",
      weapon: "sword",
      pattern: "line",
      element: "fire",
      color: 0xff8142,
      damage: 58,
      range: 15,
      cooldown: 6.4,
      duration: 1.0,
      burn: 2.6,
      push: 4.8,
      volley: { count: 5, spread: "fan", speed: 16, damageScale: 0.54 },
      resilience: 0.78
    },
    // 9. Concílio do Farol
    deus_farol: {
      name: "Sentença da Primeira Lâmpada",
      weapon: "staff",
      element: "light",
      color: 0xffdf88,
      volley: { count: 8, spread: "radial", speed: 16.5, damageScale: 0.54 },
      allyHeal: 0.16,
      heal: 0.06,
      resilience: 0.68
    },
    farol_general: {
      name: "Bastião do Juramento Solar",
      weapon: "shield_sword",
      pattern: "pulse",
      element: "light",
      color: 0xf8dc8e,
      damage: 54,
      range: 13,
      cooldown: 6.6,
      duration: 1.02,
      push: 5.8,
      heal: 0.09,
      allyHeal: 0.18,
      volley: { count: 6, spread: "radial", speed: 15.5, damageScale: 0.50 },
      resilience: 0.76
    },
    // 10. Hostes do Tambor de Pedra
    deus_tambor: {
      name: "Ruptura dos Sete Clãs",
      weapon: "hammer",
      element: "earth",
      color: 0xf0b264,
      volley: { count: 6, spread: "radial", speed: 14.5, damageScale: 0.58 },
      lift: 7.2,
      push: 6.0,
      resilience: 0.66
    },
    tambor_general: {
      name: "Estrondo do Martelo dos Clãs",
      weapon: "hammer",
      pattern: "pulse",
      element: "earth",
      color: 0xecae58,
      damage: 64,
      range: 13,
      cooldown: 6.5,
      duration: 1.05,
      lift: 6.8,
      push: 5.4,
      volley: { count: 5, spread: "fan", speed: 15, damageScale: 0.54 },
      resilience: 0.76
    },
    // 11. Guardiões do Limiar
    deus_marco: {
      name: "Prisão dos Marcos Vivos",
      weapon: "unarmed",
      element: "nature",
      color: 0xcbe88c,
      volley: { count: 6, spread: "radial", speed: 14.5, damageScale: 0.55 },
      slow: 3.2,
      heal: 0.07,
      allyHeal: 0.16,
      resilience: 0.68
    },
    marco_general: {
      name: "Círculo das Raízes Antigas",
      weapon: "staff",
      pattern: "ring",
      element: "nature",
      color: 0xc8e688,
      damage: 56,
      range: 16,
      cooldown: 6.6,
      duration: 1.04,
      slow: 3.0,
      heal: 0.08,
      allyHeal: 0.15,
      volley: { count: 6, spread: "radial", speed: 15, damageScale: 0.52 },
      resilience: 0.78
    },
    // 12. Vigília dos Ventos
    deus_vento: {
      name: "Tempestade das Asas Abertas",
      weapon: "halberd",
      element: "wind",
      color: 0xa2e8ff,
      volley: { count: 7, spread: "fan", speed: 18, damageScale: 0.56 },
      push: 6.8,
      lift: 5.8,
      resilience: 0.68
    },
    vento_general: {
      name: "Saraivada das Correntes Celestes",
      weapon: "bow",
      pattern: "line",
      element: "wind",
      color: 0xa6ecff,
      damage: 56,
      range: 20,
      cooldown: 6.2,
      duration: 0.96,
      push: 5.8,
      slow: 1.8,
      volley: { count: 7, spread: "fan", speed: 21, damageScale: 0.54 },
      resilience: 0.78
    },
    // 13. Deuses Antigos & Império Negro
    ancient_sovereign: {
      name: "Eclipse do Olho Eterno",
      weapon: "staff",
      pattern: "spores",
      element: "void",
      color: 0xd866ff,
      damage: 72,
      range: 20,
      cooldown: 6.4,
      duration: 1.08,
      corrupted: 28,
      slow: 2.4,
      volley: { count: 8, spread: "radial", speed: 16.5, damageScale: 0.56 },
      resilience: 0.72
    },
    sarvaz: { name: "Eclipse do Olho Âmbar", weapon: "unarmed", element: "void", color: 0xffb74f, volley: { count: 6, spread: "fan", speed: 15.5, damageScale: 0.55 }, corrupted: 22, resilience: 0.72 },
    mormur: { name: "Coro Abissal das Mil Bocas", weapon: "unarmed", element: "ice", color: 0x9dd3ff, volley: { count: 7, spread: "radial", speed: 15, damageScale: 0.55 }, slow: 3.0, corrupted: 22, resilience: 0.72 },
    nacreon: { name: "Maré Abissal de Nácar", weapon: "unarmed", element: "water", color: 0x6affd0, volley: { count: 6, spread: "radial", speed: 15, damageScale: 0.55 }, slow: 2.4, corrupted: 22, resilience: 0.72 },
    veltrio: { name: "Batimento das Sete Mandíbulas", weapon: "unarmed", element: "void", color: 0xff627e, volley: { count: 8, spread: "radial", speed: 16, damageScale: 0.56 }, corrupted: 26, push: 5.5, resilience: 0.70 },
    fermento: { name: "Peste dos Esporos Vivos", weapon: "unarmed", element: "nature", color: 0xd7fa64, volley: { count: 7, spread: "radial", speed: 14.5, damageScale: 0.54 }, slow: 2.6, corrupted: 24, resilience: 0.72 },
    // 14. Revoadas Dracônicas (5 Aspectos — stats e poderes sem alterar geometria em dragons.js)
    aspect_time: {
      name: "Paradoxo das Areias Eternas",
      weapon: "dragon",
      pattern: "ring",
      element: "time",
      color: 0xffe084,
      damage: 68,
      range: 22,
      cooldown: 7.4,
      duration: 1.12,
      slow: 4.5,
      volley: { count: 6, spread: "fan", speed: 17, damageScale: 0.56 },
      resilience: 0.72
    },
    aspect_dream: {
      name: "Despertar do Sonho Esmeralda",
      weapon: "dragon",
      pattern: "spores",
      element: "nature",
      color: 0x7effb4,
      damage: 62,
      range: 21,
      cooldown: 7.2,
      duration: 1.10,
      slow: 2.8,
      heal: 0.10,
      allyHeal: 0.18,
      volley: { count: 6, spread: "radial", speed: 16, damageScale: 0.52 },
      resilience: 0.72
    },
    aspect_life: {
      name: "Chama Sagrada da Vida",
      weapon: "dragon",
      pattern: "line",
      element: "fire",
      color: 0xff7c3d,
      damage: 74,
      range: 22,
      cooldown: 7.0,
      duration: 1.08,
      burn: 3.0,
      heal: 0.08,
      allyHeal: 0.18,
      volley: { count: 7, spread: "fan", speed: 18, damageScale: 0.56 },
      resilience: 0.70
    },
    aspect_magic: {
      name: "Vórtice do Nexus Arcano",
      weapon: "dragon",
      pattern: "spores",
      element: "arcane",
      color: 0x9b82ff,
      damage: 72,
      range: 23,
      cooldown: 6.8,
      duration: 1.05,
      slow: 3.2,
      volley: { count: 8, spread: "radial", speed: 18.5, damageScale: 0.56 },
      resilience: 0.72
    },
    aspect_cataclysm: {
      name: "Fenda do Cataclismo Vulcânico",
      weapon: "dragon",
      pattern: "pulse",
      element: "fire",
      color: 0xff5a18,
      damage: 84,
      range: 22,
      cooldown: 7.2,
      duration: 1.15,
      burn: 3.4,
      lift: 7.8,
      push: 6.8,
      volley: { count: 8, spread: "radial", speed: 17.5, damageScale: 0.58 },
      resilience: 0.68
    },
    // 15. Convergência Elemental
    convergence_lord: {
      name: "Cataclismo dos Oito Elementos",
      weapon: "staff",
      element: "arcane",
      color: 0x9ef6ff,
      resilience: 0.68
    }
  };

  // Boosted leader stats for the 5 Dragon Aspects (applied at spawn without editing dragons.js)
  const aspectStats = {
    aspect_time: { hp: 1120, damage: 52 },
    aspect_dream: { hp: 1050, damage: 46 },
    aspect_life: { hp: 1180, damage: 60 },
    aspect_magic: { hp: 1120, damage: 56 },
    aspect_cataclysm: { hp: 1280, damage: 68 }
  };

  // Determine exact weapon-use choreography for every leader, general, soldier, and armed unit
  const formWeaponStyles = {
    king: "sword",
    archon: "sword",
    supreme: "halberd",
    master: "staff",
    archdruid: "staff",
    highShaman: "hammer",
    shaman: "staff",
    totemist: "hammer",
    druidWarden: "halberd",
    alchemistMaster: "staff",
    alchemistHalberdier: "halberd",
    alchemistGuard: "staff",
    villagerCaptain: "halberd",
    villagerRanger: "bow",
    villagerSoldier: "halberd",
    scourgeVanguard: "halberd",
    scourgeDeathknight: "sword",
    deathknight: "sword",
    skeleton: "shield_sword",
    brute: "dual",
    lich: "staff",
    necromancer: "staff",
    lightSpearguard: "halberd",
    crusader: "halberd",
    vindicator: "hammer",
    paladin: "hammer",
    seraph: "halberd",
    sentinel: "shield_sword",
    valkyr: "shield_sword",
    felLegionnaire: "halberd",
    felguard: "sword",
    guard: "sword",
    doomguard: "sword",
    doomlord: "staff",
    eredar: "staff",
    pitlord: "halberd",
    shivarra: "dual",
    dragonkinWarden: "halberd",
    sovereign: "staff",
    zealot: "halberd"
  };

  function weaponStyleFor(e) {
    if (!e) return "unarmed";
    const special = byType[e.type];
    if (special?.weapon) return special.weapon;
    const f = e.faction;
    if (f?.form === "divine") {
      if (f.role === "bow") return "bow";
      if (f.role === "staff") return "staff";
      if (f.role === "shield") return "shield_sword";
      if (f.role === "soldier") return "halberd";
      if (f.role === "blade") return f.order === "tambor" ? "hammer" : "sword";
      if (f.aspect === "drum") return "hammer";
      if (f.aspect === "ember") return "sword";
      if (f.aspect === "lantern") return "staff";
      if (f.aspect === "wing") return "halberd";
      return "unarmed";
    }
    const form = f?.form || e.ancient?.form;
    if (form && formWeaponStyles[form]) return formWeaponStyles[form];
    return "unarmed";
  }

  function isLeaderEntity(e) {
    if (!e || e.playerSummon) return false;
    if (byType[e.type]) return true;
    if (e.faction?.leader || e.faction?.god || e.faction?.rank === "general") return true;
    if (e.ancient?.leader || e.ancient?.id) return true;
    if (globalThis.QuimiCraftBiomeFauna?.species[e.type]?.lord) return true;
    return false;
  }

  // Unique per-faction world events for ALL 15 Factions!
  const factionEvents = {
    light: {
      title: "Cruzada da Primeira Alvorada",
      banner: "Trombetas douradas ecoam! O Exército Dourado iniciou a Cruzada da Primeira Alvorada!",
      sub: "Os campeões da Luz marcham contra as forças das trevas.",
      color: "#ffd866",
      fx: 0xffe47a,
      leader: "light_archon",
      champion: "light_naaru_warden",
      escort: ["light_paladin", "light_vindicator", "light_crusader", "light_spearguard", "light_seraph"],
      rival: "scourge",
      rep: 36
    },
    scourge: {
      title: "Marcha da Geada Eterna",
      banner: "Uma nevasca gélida desce sobre a terra! O Flagelo da Geada lançou a Marcha da Geada Eterna!",
      sub: "Os cavaleiros rúnicos e mortos-vivos avançam liderados pelo Trono Gelado.",
      color: "#70e2ff",
      fx: 0x70e2ff,
      leader: "lich_king",
      champion: "scourge_deathknight",
      escort: ["scourge_vanguard", "scourge_lich", "scourge_abomination", "scourge_wyrm", "scourge_necromancer"],
      rival: "light",
      rep: 36
    },
    fel: {
      title: "Chuva de Meteoros da Fenda Vil",
      banner: "O céu rasga em chamas esmeralda! A Legião da Fenda Vil abriu portais de invasão!",
      sub: "Infernais caem dos céus sob o comando da Maestra da Brasa Vil.",
      color: "#9cf94b",
      fx: 0xa2ff34,
      leader: "fel_master",
      champion: "fel_doomlord",
      escort: ["fel_infernal", "fel_infernal", "fel_legionnaire", "fel_eredar", "fel_felguard"],
      rival: "light",
      rep: 38
    },
    druid: {
      title: "Despertar dos Quatro Elementos",
      banner: "Os totens antigos ressoam! O Círculo Druídico convocou o Despertar dos Quatro Elementos!",
      sub: "Arquidruida Thoran e Grão-Xamã Kaelen reúnem espíritos contra a corrupção.",
      color: "#68f09c",
      fx: 0x6effa6,
      leader: "druid_archdruid",
      champion: "druid_high_shaman",
      escort: ["druid_warden", "druid_shaman", "druid_shapeshifter", "druid_totemist"],
      rival: "fel",
      rep: 35
    },
    alchemist: {
      title: "Experimento da Grande Transmutação",
      banner: "Reatores de latão brilham no horizonte! A Ordem dos Alquimistas ativou a Grande Transmutação!",
      sub: "O Grão-Mestre testa a Pedra Filosofal sob escolta de constructos e alabardeiros.",
      color: "#66ead6",
      fx: 0x6af5e6,
      leader: "alchemist_master",
      champion: "alchemist_sentinel",
      escort: ["alchemist_halberdier", "alchemist_pyromancer", "alchemist_sentinel", "alchemist_halberdier"],
      rival: "ancient",
      rep: 35
    },
    villager: {
      title: "Convocação da Milícia das Vilas",
      banner: "Os sinos das vilas repicam em uníssono! Capitã Íris convocou a Milícia da Liga dos Aldeões!",
      sub: "Defenda a caravana e os soldados da Liga contra os saqueadores.",
      color: "#f4c06c",
      fx: 0xffd268,
      leader: "villager_captain",
      champion: "villager_soldier",
      escort: ["villager_soldier", "villager_ranger", "villager_soldier", "villager_ranger"],
      rival: "scourge",
      rep: 34
    },
    arvoroso: {
      title: "Conselho das Raízes Antigas",
      banner: "O solo estremece com raízes luminosas! A Anciã da Copa convocou o Conselho das Raízes Antigas!",
      sub: "Os gigantes da floresta marcham em defesa das matas vivas.",
      color: "#cce17f",
      fx: 0xd8f078,
      leader: "living_tree_elder",
      champion: "living_tree_sentinel",
      escort: ["living_tree_sentinel", "living_tree_amber", "living_tree_warden", "living_tree_fig"],
      rival: "fel",
      rep: 36
    },
    brasa: {
      title: "Insurreição da Fornalha",
      banner: "Correntes se partem em fogo vivo! General Varkhan lidera a Insurreição da Fornalha!",
      sub: "As hostes de Návar marcham com brasas insurgentes.",
      color: "#f6814e",
      fx: 0xff7838,
      leader: "brasa_general",
      champion: "brasa_cornifero",
      escort: ["brasa_soldado", "brasa_soldado", "brasa_ruptura", "brasa_escoria"],
      rival: "farol",
      rep: 36
    },
    farol: {
      title: "Vigília dos Seis Faróis",
      banner: "Pilares de luz dourada acendem no horizonte! General Aurel ergueu a Vigília dos Seis Faróis!",
      sub: "O Concílio do Farol protege as estradas e peregrinos contra hostes hostis.",
      color: "#f4d897",
      fx: 0xffdf88,
      leader: "farol_general",
      champion: "farol_paladina",
      escort: ["farol_soldado", "farol_soldado", "farol_vigilia", "farol_soleira"],
      rival: "brasa",
      rep: 36
    },
    tambor: {
      title: "Desafio dos Sete Clãs",
      banner: "Tambores de guerra sacodem as montanhas! General Gorath proclamou o Desafio dos Sete Clãs!",
      sub: "Os campeões de Turog avançam em busca de duelos e conquista.",
      color: "#eaaf63",
      fx: 0xf0b264,
      leader: "tambor_general",
      champion: "tambor_ariete",
      escort: ["tambor_soldado", "tambor_soldado", "tambor_martelo", "tambor_estandarte"],
      rival: "vento",
      rep: 36
    },
    marco: {
      title: "Despertar dos Marcos Vivos",
      banner: "Runas de musgo despertam na terra! General Theryn ativou os Marcos Vivos de Iriom!",
      sub: "Os Guardiões do Limiar selam as passagens contra invasores.",
      color: "#cbe092",
      fx: 0xc8e688,
      leader: "marco_general",
      champion: "marco_sentinela",
      escort: ["marco_soldado", "marco_soldado", "marco_marcos", "marco_passagem"],
      rival: "tambor",
      rep: 36
    },
    vento: {
      title: "Assembleia das Correntes Celestes",
      banner: "Vendavais prateados rasgam os céus! General Aerion lidera a Assembleia das Correntes Celestes!",
      sub: "A Vigília dos Ventos patrulha os céus e media disputas com flechas de vendaval.",
      color: "#a8e8f4",
      fx: 0xa6ecff,
      leader: "vento_general",
      champion: "vento_arqueira",
      escort: ["vento_soldado", "vento_soldado", "vento_batedor", "vento_pacto"],
      rival: "tambor",
      rep: 36
    },
    ancient: {
      title: "Eclipse do Império Negro",
      banner: "Sussurros abissais ecoam sob o céu! Xal'thos proclamou o Eclipse do Império Negro!",
      sub: "O Profeta do Império Negro e seus servos emergem das profundezas para corromper a superfície.",
      color: "#c968ff",
      fx: 0xd866ff,
      leader: "ancient_sovereign",
      champion: "bruto_abissal",
      escort: ["ancient_zealot", "ancient_zealot", "kthir_harbinger", "aqir_colossus", "void_horror"],
      rival: "light",
      rep: 40
    },
    revoadas: {
      title: "Confluência das Cinco Revoadas",
      banner: "Rugidos ancestrais cortam as nuvens! As Revoadas Dracônicas iniciaram a Confluência nos céus!",
      sub: "Um Aspecto Dragão e os Guardiões Draconídeos descem para enfrentar ameaças primordiais.",
      color: "#ffbe55",
      fx: 0xffa838,
      leader: "aspect_life",
      champion: "aspect_time",
      escort: ["dragonkin_warden", "dragonkin_warden", "ruby_drake", "bronze_drake", "azure_drake"],
      rival: "ancient",
      rep: 40
    },
    elemental: {
      title: "Convergência das Fissuras Elementais",
      banner: "Fissuras de oito elementos pulsam juntas! Prismarion despertou a Convergência Elemental!",
      sub: "Senhores Elementais e Guardiões Primordiais emergem em tempestade arcana.",
      color: "#7ef2ff",
      fx: 0x8ef2ff,
      leader: "convergence_lord",
      champion: "fire_lord",
      escort: ["elemental_vanguard", "elemental_vanguard", "solar_flame_elemental", "tidal_wave_elemental", "armored_storm_elemental"],
      rival: "fel",
      rep: 40
    }
  };

  return { byType, aspectStats, weaponStyleFor, isLeaderEntity, factionEvents };
})();
