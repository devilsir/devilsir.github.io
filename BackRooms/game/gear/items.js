// =============================================================================
// game/gear/items.js — Itens novos: recursos (pedra, ferro, cobre), fogo
// (isqueiro, fósforos), comida (barra de cereais), corda, armas (bastão de
// beisebol, bastão com pregos, cano, pé de cabra, revólver + munição) e
// arremessáveis (sinalizador, coquetel molotov).
// Juntados ao catálogo ITEMS em game/items.js. A lógica fica em gear.js
// (game.gear): `use()` aqui só chama o sistema.
//   weapon: { kind: 'melee'|'gun', dmg, stun, range, cool, stamina, noise }
//   pickup: quantos vêm ao pegar no chão (padrão 1)
// =============================================================================

export const WEAPON_ORDER = ['bat', 'nailbat', 'pipe', 'crowbar', 'pistol'];

export const GEAR_ITEMS = {
  // ---- recursos de construção
  stone: { name: 'Pedra', short: 'Pedra', desc: 'Blocos de concreto e pedras soltas. Paredes de pedra, barricadas, piso, fogueira e forja. Túneis, Depósito, Subúrbio e entulho de paredes quebradas.', color: '#8d8a82', resource: true },
  iron: { name: 'Barra de ferro', short: 'Ferro', desc: 'Vergalhões e barras. Portão de ferro, parede blindada, estacas, bancada, gerador. Funda 3 Sucata na Forja para fazer 2.', color: '#5f6870', resource: true },
  copper: { name: 'Fio de cobre', short: 'Cobre', desc: 'Bobinas arrancadas de painéis. Gerador a diesel e holofote. Subestação e Túneis.', color: '#c8743a', resource: true },
  ammo: { name: 'Munição .38', short: 'Munição', desc: 'Balas para o revólver. Faça mais na Bancada (2 Sucata + 1 Peça = 6).', color: '#c9a246', pickup: 6 },
  // ---- fogo e luz
  lighter: {
    name: 'Isqueiro',
    desc: 'Tecla L: acende/apaga uma chama pequena (luz quente, acalma um pouco). Acende fogueiras, a forja e o pavio do molotov. Gasta fluido; recarregue com 1 Combustível na Bancada.',
    color: '#d8432f',
    use: (g) => (g.gear.toggleFlame(), false),
  },
  matches: {
    name: 'Fósforos',
    desc: 'Cada um queima ~12 s (tecla L sem isqueiro). Acende fogueiras e a forja. Uma caixa traz 8.',
    color: '#e3c27a',
    pickup: 8,
    use: (g) => (g.gear.toggleFlame('match'), false),
  },
  flare: {
    name: 'Sinalizador',
    desc: 'Tecla 5: arremessa. Queima vermelho por 40 s e chia alto — entidades vão investigar o barulho (distração). Ilumina bem.',
    color: '#ff3a2a',
    quick: 5,
    use: (g) => g.gear.throwItem('flare'),
  },
  molotov: {
    name: 'Coquetel molotov',
    desc: 'Tecla 6: acende o pavio e arremessa (precisa de isqueiro ou fósforo). Fogo por 7 s que queima entidades. Bancada: 1 Combustível + 1 Corda.',
    color: '#e8862a',
    quick: 6,
    use: (g) => g.gear.throwItem('molotov'),
  },
  glowstick: {
    name: 'Bastão de luz',
    short: 'Bastão',
    desc: 'Tecla 7. Dobre, estale e largue no chão: 2 minutos de luz verde. Funciona até onde lanterna nenhuma funciona (Nível 6). Marca o caminho.',
    color: '#8dff9e',
    pickup: 2,
    quick: 7,
    use: (g) => g.gear.dropGlow(),
  },
  bear_trap: {
    name: 'Armadilha de urso',
    short: 'Armadilha',
    desc: 'Tecla 8. Desarmada e pesada. Use para armar no chão à sua frente: a primeira entidade que pisar fica presa uns segundos. Você também pode pisar.',
    color: '#8a7a68',
    quick: 8,
    use: (g) => g.gear.setBearTrap(),
  },
  // ---- comida
  cereal_bar: {
    name: 'Barra de cereais',
    short: 'Barra',
    desc: 'Tecla 4. Doce e crocante: +25% energia, fôlego cheio e +5% sanidade.',
    color: '#d9a64a',
    quick: 4,
    use: (g) => {
      const p = g.player;
      p.energy = Math.min(1, p.energy + 0.25);
      p.sanity = Math.min(1, p.sanity + 0.05);
      p.stamina = 1;
      p.exhausted = false;
      g.audio.eat();
      g.audio.playSample?.('paper', { gain: 0.35 });
      g.toast('Você come a barra de cereais. Açúcar! As pernas respondem de novo.');
      return true;
    },
  },
  // ---- utilidade
  rope: {
    name: 'Corda',
    desc: 'Corda de náilon (10 m). Na borda de um buraco para o andar de baixo: E para descer sem se machucar. Também vai no molotov e no alarme de latas.',
    color: '#d6c79a',
    use: (g) => (g.toast('Use a corda na borda de um buraco (E) para descer com segurança.', 3), false),
  },
  // ---- armas (Tab → Usar, ou X para trocar; clique ataca com a câmera abaixada)
  bat: {
    name: 'Bastão de beisebol',
    short: 'Bastão',
    desc: 'X: empunhar. Clique: golpe que atordoa entidades (dano 22). Cansa um pouco a cada golpe.',
    color: '#c79a5a',
    weapon: { kind: 'melee', dmg: 22, stun: 0.9, range: 2.1, cool: 0.7, stamina: 0.12, noise: 7 },
    use: (g) => (g.gear.equip('bat'), false),
  },
  nailbat: {
    name: 'Bastão com pregos',
    short: 'Bastão+',
    desc: 'O bastão com pregos de sucata. Golpe pesado (dano 34). Bancada: Bastão + 2 Sucata.',
    color: '#9a7a4a',
    weapon: { kind: 'melee', dmg: 34, stun: 1.0, range: 2.1, cool: 0.8, stamina: 0.14, noise: 8 },
    use: (g) => (g.gear.equip('nailbat'), false),
  },
  pipe: {
    name: 'Cano de metal',
    short: 'Cano',
    desc: 'Pesado e barulhento (dano 26). Bancada: 1 Ferro + 1 Sucata.',
    color: '#8a9096',
    weapon: { kind: 'melee', dmg: 26, stun: 0.8, range: 2.0, cool: 0.85, stamina: 0.15, noise: 10 },
    use: (g) => (g.gear.equip('pipe'), false),
  },
  crowbar: {
    name: 'Pé de cabra',
    desc: 'Arma (dano 24, rápida) e ferramenta: arromba portas trancadas (E) — às vezes há suprimentos atrás. Bancada: 2 Ferro.',
    color: '#b8322a',
    weapon: { kind: 'melee', dmg: 24, stun: 0.7, range: 1.9, cool: 0.6, stamina: 0.1, noise: 7 },
    use: (g) => (g.gear.equip('crowbar'), false),
  },
  pistol: {
    name: 'Revólver .38',
    short: 'Revólver',
    desc: 'X: empunhar. Clique: atira (dano 55, longe). MUITO barulhento — tudo no andar escuta. Usa Munição .38.',
    color: '#3a3c40',
    weapon: { kind: 'gun', dmg: 55, stun: 0.8, range: 32, cool: 0.55, stamina: 0, noise: 38, ammo: 'ammo' },
    use: (g) => (g.gear.equip('pistol'), false),
  },
};

/** Preço base (game/economy.js → PRICES). */
export const GEAR_PRICES = { glowstick: 8, bear_trap: 34, stone: 3, iron: 7, copper: 6, ammo: 3, lighter: 18, matches: 4, flare: 16, molotov: 22, cereal_bar: 9, rope: 12, bat: 30, nailbat: 42, pipe: 24, crowbar: 36, pistol: 140 };

/** Receitas da Bancada de trabalho. need: itens consumidos; tool: precisa ter (não gasta). */
export const RECIPES = [
  { id: 'pipe', n: 1, need: { iron: 1, scrap: 1 } },
  { id: 'crowbar', n: 1, need: { iron: 2 } },
  { id: 'nailbat', n: 1, need: { bat: 1, scrap: 2 } },
  { id: 'molotov', n: 1, need: { fuel: 1, rope: 1 } },
  { id: 'flare', n: 1, need: { part: 1, fuel: 1 } },
  { id: 'ammo', n: 6, need: { scrap: 2, part: 1 } },
  { id: 'rope', n: 1, need: { copper: 2 }, label: 'Trançar cabo de cobre em corda' },
  { id: 'lighter_refill', n: 0, need: { fuel: 1 }, tool: 'lighter', label: 'Recarregar o isqueiro (fluido 100%)' },
];
