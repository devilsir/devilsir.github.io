// =============================================================================
// game/factions/data.js — Dados das facções (somente dados).
// - FACTIONS: nome, cor, aparência, se andam armados, como reagem a entidades,
//   ofertas de troca e falas.
// - RELATIONS: relação entre grupos (-100 guerra … +100 aliança).
// - START_CONTROL: quem domina cada andar no começo de uma partida.
// - START_REP: reputação inicial do jogador com cada grupo.
// Para criar uma facção: adicione em FACTIONS, RELATIONS, START_REP e (opcional)
// START_CONTROL; o resto (comunidades, IA, diálogo, diário) usa estes dados.
// =============================================================================

export const FACTIONS = {
  meg: {
    name: 'M.E.G.',
    long: 'Major Explorer Group',
    hex: '#7fbf6a',
    kind: 'guard', // tipo de NPC usado pelos membros
    armed: true,
    fleeEntities: false, // atiram nas entidades em vez de fugir
    look: { body: 0x3b4a3a, joints: 0x1f261f, acc: 'helmet' },
    names: ['Sgt. Ortega', 'Cabo Nunes', 'Dra. Lima', 'Explorador Tavares', 'Ten. Rocha', 'Batedora Ivi', 'Técnico Brás'],
    greet: {
      friendly: 'Bom te ver inteiro. O posto está seguro enquanto estivermos aqui.',
      neutral: 'Identifique-se. Ah, mais um perdido. Fique perto da luz.',
      unfriendly: 'Você de novo. Não cause problemas no nosso andar.',
    },
    lore: 'Exploradores organizados. Mapeiam níveis, mantêm postos e protegem sobreviventes. Odeiam saqueadores e desconfiam do Culto.',
    buysFootage: { entity: 1.4, situation: 1.0, faction: 1.2 },
  },
  bntg: {
    name: 'B.N.T.G.',
    long: 'Backrooms Nexus Trading Group',
    hex: '#f2c230',
    kind: 'trader',
    armed: false,
    fleeEntities: true,
    look: { body: 0x7a5228, joints: 0x2a1f14, acc: 'hat' },
    names: ['Madame Odete', 'Seu Valdir', 'Kiko Barganha', 'Dona Cida', 'Marcão do Escambo', 'Lu Penhor'],
    greet: {
      friendly: 'Meu cliente favorito! Tenho coisa boa guardada pra você.',
      neutral: 'Comprando, vendendo ou só olhando? Olhar é de graça. Por enquanto.',
      unfriendly: 'Pagamento adiantado. Não confio em você.',
    },
    lore: 'Comerciantes. Compram e vendem de tudo, inclusive gravações de entidades — quanto mais rara, melhor.',
    buysFootage: { entity: 1.1, situation: 1.4, faction: 1.0 },
  },
  errantes: {
    name: 'Os Errantes',
    long: 'Nômades dos corredores',
    hex: '#c9a86a',
    kind: 'member',
    armed: false,
    fleeEntities: true,
    look: { body: 0x8a7a5a, joints: 0x3a3020, acc: 'pack' },
    names: ['Pé-Leve', 'Sina', 'Velho Juca', 'Moa', 'Tainá', 'Zé Corredor', 'Nina Mapa'],
    greet: {
      friendly: 'Senta, descansa. Corredor é longo, mas a gente se acha.',
      neutral: 'A gente só está de passagem. Como todo mundo.',
      unfriendly: 'Segue teu caminho, estranho.',
    },
    lore: 'Nômades que vivem andando entre níveis. Trocam mapas, rações e histórias. Neutros com quase todos.',
    buysFootage: { entity: 0.8, situation: 1.2, faction: 0.8 },
  },
  culto: {
    name: 'Culto da Lâmpada',
    long: 'Os que adoram o zumbido',
    hex: '#e0603a',
    kind: 'member',
    armed: false,
    fleeEntities: false, // acreditam que as entidades são "anjos do zumbido"
    worshipEntities: true,
    look: { body: 0x5a1a14, joints: 0x1a0806, acc: 'hood' },
    names: ['Irmã Lúmen', 'Irmão Faísca', 'O Reator', 'Madre Watt', 'Neófito Ciro', 'Irmã Brasa'],
    greet: {
      friendly: 'O zumbido te escolheu, irmão. Ouça-o comigo.',
      neutral: 'As lâmpadas nos observam. Você está sendo observado agora.',
      unfriendly: 'Você filma os anjos para vendê-los. Sacrílego.',
    },
    lore: 'Seita que venera as luzes e as entidades. Não fogem delas. Inimigos da M.E.G., hostis com quem filma seus rituais.',
    buysFootage: { entity: 1.6, situation: 0.6, faction: 0.4 },
  },
  saqueadores: {
    name: 'Saqueadores do Cano',
    long: 'Gangue dos túneis',
    hex: '#d84a4a',
    kind: 'member',
    armed: true,
    fleeEntities: true,
    look: { body: 0x3a3c40, joints: 0x151515, acc: 'mask' },
    names: ['Ferrugem', 'Cano Torto', 'Dente de Aço', 'Gata Sucata', 'Rato', 'Marreta'],
    greet: {
      friendly: 'Tu é dos nossos agora. Ninguém mexe contigo.',
      neutral: 'Passa a mochila… brincadeira. Ou não.',
      unfriendly: 'Olha só quem veio doar os suprimentos.',
    },
    lore: 'Gangue armada que domina túneis e subestações. Atacam quem entra no território sem pagar pedágio.',
    buysFootage: { entity: 0.7, situation: 0.9, faction: 1.5 },
  },
  independentes: {
    name: 'Sem grupo',
    long: 'Independentes',
    hex: '#b0b0b0',
    kind: 'member',
    armed: false,
    fleeEntities: true,
    neutral: true, // ninguém ataca, não atacam ninguém
    look: { body: 0x5f6a78, joints: 0x34343c, acc: 'band' },
    names: ['Rafa', 'Dona Neusa', 'Caio', 'Bia', 'Sr. Mauro', 'Léo'],
    greet: {
      friendly: 'Ei, amigo! Bom ver um rosto conhecido.',
      neutral: 'Não sou de grupo nenhum. Só tento não morrer.',
      unfriendly: 'Me deixa em paz.',
    },
    lore: 'Gente sem bandeira. Neutros para todos os grupos.',
    buysFootage: { entity: 0.6, situation: 0.6, faction: 0.6 },
  },
};

export const FACTION_IDS = Object.keys(FACTIONS);

/** Relação inicial entre grupos (simétrica). Ausente = 0. */
export const RELATIONS = {
  'meg|bntg': 45,
  'meg|errantes': 15,
  'meg|culto': -70,
  'meg|saqueadores': -90,
  'bntg|errantes': 35,
  'bntg|culto': -15,
  'bntg|saqueadores': -55,
  'errantes|culto': -45,
  'errantes|saqueadores': -60,
  'culto|saqueadores': -35,
};

/** Domínio inicial de cada andar (null = território livre). */
export const START_CONTROL = {
  lobby: null,
  warehouse: 'meg',
  pipes: 'saqueadores',
  substation: 'saqueadores',
  office: 'bntg',
  hotel: 'culto',
  suburbs: 'errantes',
  poolrooms: null,
  fun: 'culto',
  archives: 'meg',
};

/** Reputação inicial do jogador. */
export const START_REP = { meg: 10, bntg: 10, errantes: 5, culto: -10, saqueadores: -35, independentes: 0 };

/** Faixas de reputação → postura. */
export const STANCES = [
  { min: 60, id: 'ally', label: 'aliado', priceMul: 0.7 },
  { min: 25, id: 'friendly', label: 'amigável', priceMul: 0.85 },
  { min: -20, id: 'neutral', label: 'neutro', priceMul: 1 },
  { min: -50, id: 'unfriendly', label: 'desconfiado', priceMul: 1.35 },
  { min: -101, id: 'hostile', label: 'hostil', priceMul: 99 },
];

/** Quando dois grupos se atacam ao se ver. */
export const HOSTILE_BELOW = -40;

/** O que cada grupo vende (por dinheiro) além do catálogo geral. */
export const FACTION_STOCK = {
  meg: ['battery', 'almond_water', 'ration', 'tape'],
  bntg: ['battery', 'almond_water', 'ration', 'tape', 'part', 'scrap', 'fuel', 'record', 'key_hub_02', 'key_hub_05'],
  errantes: ['ration', 'wood', 'almond_water', 'tape'],
  culto: ['almond_water', 'part', 'record'],
  saqueadores: ['scrap', 'fuel', 'part', 'battery', 'key_hub_37'],
  independentes: ['ration', 'battery'],
};
