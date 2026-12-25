// =============================================================================
// game/biomes.js — Registro de biomas (rooms temáticas). Cada bioma é puro
// dado + um decorador opcional. Para adicionar uma nova sala: crie uma entrada
// aqui (e, se quiser props próprios, uma função em decorators.js).
//
// Campos:
//   layout    → tipo de grade (maze | open | city), tamanho, célula, pé-direito
//   surfaces  → [gerador, opções, metros por repetição] para parede/piso/teto
//   fog/hemi/exposure/grade → atmosfera e gradação de cor
//   lights    → estilo das luminárias, densidade, flicker e luz pontual
//   ambience  → zumbido, reverb e camadas de áudio procedural
//   danger    → 0..5, só informativo (bolinhas do diário)
//   hazardRate→ 0..1, chance de entidades EXTRAS em seções/andares (padrão: danger/5)
//   hazard    → entidades hostis: {count, opts:{kind,…}} ou lista delas
//               kinds: stalker | clark | watcher | lightseer | listener
//   stealth   → esconderijos ocos, túneis, passagens secretas, noclips no chão
//   resources → montes de recursos de construção {wood:[min,max], …}
//   loot      → quantidade e tabela de pesos
//   portals   → portas fora de contexto, paredes instáveis, passagens e abrigo
//   npcs      → chance de cada tipo de NPC aparecer
//   events    → eventos dinâmicos possíveis
// =============================================================================
import * as D from './decorators/index.js';
import { WIKI_BIOMES, WIKI_HUB, WIKI_WEIGHTS } from './biomes-wiki.js';

/** Portas numeradas do Hub. */
export const HUB_DOORS = [
  { num: '00', target: 'lobby', lock: null },
  { num: '01', target: 'warehouse', lock: null },
  { num: '02', target: 'pipes', lock: { type: 'key', item: 'key_hub_02' } },
  { num: '03', target: 'substation', lock: { type: 'code' } },
  { num: '04', target: 'office', lock: null },
  { num: '05', target: 'hotel', lock: { type: 'key', item: 'key_hub_05' } },
  { num: '09', target: 'suburbs', lock: { type: 'code' } },
  { num: '37', target: 'poolrooms', lock: { type: 'key', item: 'key_hub_37' } },
  { num: 'FUN', target: 'fun', lock: { type: 'code' } },
  { num: 'ARQ', target: 'archives', lock: { type: 'key', item: 'key_hub_arq' } },
  ...WIKI_HUB, // 06, 08, 10, 11, 33, 40, 94, 188
];

/** Estilo de porta "fora de contexto" → bioma de origem daquela porta. */
export const DOOR_STYLE_TARGET = {
  wood: 'suburbs',
  hotel: 'hotel',
  party: 'fun',
  office: 'office',
  metal: 'warehouse',
  reinforced: 'substation',
};

/** Pesos para destinos aleatórios de noclip. */
export const RANDOM_WEIGHTS = {
  lobby: 3,
  warehouse: 3,
  pipes: 2,
  substation: 2,
  office: 3,
  hotel: 2,
  suburbs: 2,
  poolrooms: 2,
  fun: 1.4,
  archives: 2,
  hub: 1.5,
  ...WIKI_WEIGHTS,
};

const lobbyHum = { freq: 60, saw: 0.16, buzz: 0.05, gain: 0.11 };

export const BIOMES = {
  // ---------------------------------------------------------------------------
  lobby: {
    name: 'Nível 0',
    title: 'O Saguão',
    fill: 0.6,
    danger: 2,
    // pilares grossos (~1 m), mais salões de pilares e mais paredes grossas, como nas fotos
    layout: { type: 'maze', W: 26, H: 26, cell: 3, height: 3, thickWalls: 0.3, opts: { pillar: 1.0, pillarHall: 0.7 } },
    // muretas com corrimão de madeira dentro das salas e salas com poços no chão
    features: { halfWalls: 8, pits: 1 },
    surfaces: {
      // estética das fotos clássicas: papel creme-amarelo com colunas de "setas",
      // carpete bege-mostarda de pelo curto, úmido em manchas amplas
      // papel de parede LIMPO: quase sem umidade, sem escorridos e pouca sujeira
      // amarelo-creme puxado para o oliva (menos saturado; medido nas fotos)
      wall: ['wallpaper', { base: '#d4c77c', pattern: 'chevron', ink: 'rgba(110,100,46,0.17)', cols: 7, damp: 0, leaks: 0, grime: 0, scuffs: 0 }],
      // carpete de pelo cortado (tufos com relevo, fio mesclado), marrom-mostarda —
      // bem mais escuro e marrom que a parede, como nas fotos
      floor: ['carpet', { base: '#968650', soft: true, tufted: true, tuft: 3.0, wet: 0.06, macro: { tone: 0.1, wet: 0.05, wetGloss: 0.15 } }, 2.2],
      ceiling: ['ceiling', { base: '#d6cfa4', stains: 0.12 }, 'cell'],
    },
    // tudo puxado para o amarelo-mostarda das fotos
    fog: { color: 0x4e4626, density: 0.038 },
    hemi: { sky: 0xfff4c6, ground: 0x5c5130, intensity: 1.0 },
    exposure: 1.0,
    grade: [1.03, 1.0, 0.9],
    decorate: D.decorateLobby,
    lights: { style: 'panel', chance: 0.72, roomChance: 0.9, flicker: 0.1, dead: 0.06, color: 0xfff5d4, intensity: 7.5, distance: 11, decay: 1.6, emissive: [3.4, 3.3, 2.7] },
    ambience: { hum: lobbyHum, reverb: { seconds: 1.4, decay: 3.2, wet: 0.3 }, layers: [{ type: 'noise', color: 'brown', filter: 'lowpass', freq: 260, gain: 0.09 }] },
    footsteps: 'carpet',
    sanityDrain: 0.0022,
    // o pirata perdido é a anomalia do Nível 0 — o nível mais calmo: no máximo
    // uma sombra a mais em outros andares/seções (game/level/build.js)
    hazard: { count: 1, opts: { kind: 'clark' } },
    hazardRate: 0.12,
    maxExtraHazards: 1,
    extraHazard: [{ count: 1, opts: { speed: { patrol: 1.3, investigate: 2.4, chase: 3.9, lunge: 4.8 } } }],
    stealth: { hides: 6, hideStyle: 'panel', tunnels: 4, secrets: 3, floorNoclips: 2 },
    resources: { wood: [5, 7], scrap: [1, 3], stone: [1, 2], iron: [1, 2], copper: [0, 1] },
    loot: { count: [8, 11], table: { almond_water: 3, battery: 3, ration: 2, cereal_bar: 1.8, matches: 1.2, lighter: 0.45, rope: 0.6, flare: 0.35, glowstick: 0.5, bat: 0.6, pipe: 0.3, crowbar: 0.3, tape: 0.3, record: 0.5, sunflower_seeds: 0.35 }, notes: 0.7 },
    portals: { doors: 2, falseWalls: 2, styles: ['wood', 'hotel', 'party', 'office', 'metal'] },
    // andares: escadas (algumas quebradas) e elevadores (alguns com defeito) — game/level/floors.js
    vertical: { floors: [-1, 6], stairs: 2, elevators: 2, brokenStairs: 0.3, brokenLifts: 0.25, lifts: { floors: 2, local: 1, faulty: 1.4 }, style: 'steel' },
    traps: { rot: [0, 1], tripwire: [0, 1] },
    windows: [0, 1],
    npcs: { survivor: 0.15, trader: 0.08 },
    events: ['chainFlicker', 'phantomSteps', 'knock', 'doorSlam', 'whisper', 'double', 'supply'],
  },

  // ---------------------------------------------------------------------------
  warehouse: {
    name: 'Nível 1',
    title: 'Zona Habitável — Depósito',
    fill: 0.8,
    danger: 1,
    layout: { type: 'maze', W: 15, H: 15, cell: 6, height: 6, opts: { wallT: 0.3, pillar: 0.8, roomDensity: 1 / 14, roomW: [2, 4], roomH: [2, 4], pillarHall: 0.9, braid: 0.25, freePillars: 0.4 } },
    surfaces: {
      wall: ['concrete', { base: '#8a877e', damp: 0.6 }],
      floor: ['concrete', { base: '#6f6c65', ties: false, forms: false, spots: 14 }, 3],
      ceiling: ['concrete', { base: '#4a4945', ties: false }, 3],
    },
    fog: { color: 0x22221d, density: 0.032 },
    hemi: { sky: 0xd8d4c4, ground: 0x2e2a22, intensity: 0.55 },
    exposure: 1.0,
    grade: [1.0, 0.98, 0.94],
    lights: { style: 'cage', drop: 1.4, chance: 0.5, roomChance: 0.75, flicker: 0.12, dead: 0.1, color: 0xffe2b0, intensity: 16, distance: 18, decay: 1.6, emissive: [5, 4, 2.5] },
    ambience: {
      hum: { freq: 60, saw: 0.08, buzz: 0.02, gain: 0.05 },
      reverb: { seconds: 2.6, decay: 2.4, wet: 0.38 },
      layers: [
        { type: 'noise', color: 'brown', filter: 'lowpass', freq: 180, gain: 0.12, lfo: { rate: 0.05, depth: 80 } },
        { type: 'hits', kind: 'clang', rate: 0.6, gain: 0.12 },
      ],
    },
    footsteps: 'concrete',
    sanityDrain: 0.0012,
    hazard: { count: 1, opts: { kind: 'lightseer', speed: { patrol: 1.4, investigate: 2.5, chase: 4.0 } } },
    extraHazard: [{ count: 1, opts: { kind: 'skin' } }, { count: 1, opts: { kind: 'lightseer' } }, { count: 1, opts: { kind: 'hound' } }],
    traps: { tripwire: [0, 2], bear: [0, 1] },
    rats: 0.35,
    stealth: { hides: 5, hideStyle: 'locker', tunnels: 3, secrets: 1, floorNoclips: 1 },
    resources: { wood: [3, 5], scrap: [3, 5], brick: [2, 3], stone: [2, 3], iron: [2, 3], copper: [1, 2], part: [1, 2], fuel: [1, 2] },
    loot: { count: [10, 14], table: { ration: 3.5, almond_water: 3, battery: 3, cereal_bar: 2, matches: 1.2, lighter: 0.5, rope: 1, flare: 0.6, part: 0.8, sunflower_seeds: 0.6, jerry_pamphlet: 0.9, tape: 0.3, glowstick: 0.8, bear_trap: 0.2, bat: 0.4, pipe: 0.7, crowbar: 0.65, molotov: 0.25, pistol: 0.15, ammo: 0.5 }, notes: 0.5 },
    portals: { doors: 2, falseWalls: 1, styles: ['hotel', 'wood', 'party', 'office'], shelter: 'meg' },
    vertical: { floors: [-1, 3], stairs: 0, elevators: 2, brokenLifts: 0.3, lifts: { floors: 3, faulty: 1 }, style: 'steel' },
    npcs: { guard: 0.45, trader: 0.3, survivor: 0.1 },
    events: ['chainFlicker', 'doorSlam', 'phantomSteps', 'broadcast', 'supply', 'blackoutWave'],
    decorate: D.decorateWarehouse,
  },

  // ---------------------------------------------------------------------------
  pipes: {
    name: 'Nível 2',
    title: 'Túneis de Tubulação',
    danger: 4,
    layout: { type: 'maze', W: 28, H: 28, cell: 2.2, height: 2.6, opts: { wallT: 0.2, straightBias: 0.5, braid: 0.1, roomDensity: 1 / 160, roomW: [2, 3], roomH: [2, 3], freePillars: 0 } },
    surfaces: {
      wall: ['metal', { base: '#4b4f4c', rust: 0.7, panels: 2 }],
      floor: ['metal', { base: '#3b3d3c', grate: true, rust: 0.5 }, 1.1],
      ceiling: ['metal', { base: '#2b2d2c', rust: 0.6 }, 1.1],
    },
    fog: { color: 0x170f08, density: 0.11 },
    hemi: { sky: 0x8a6040, ground: 0x1a0f08, intensity: 0.28 },
    exposure: 1.1,
    grade: [1.05, 0.95, 0.85],
    lights: { style: 'cage', drop: 0.35, chance: 0.32, roomChance: 0.6, flicker: 0.25, dead: 0.15, color: 0xffa45a, intensity: 5, distance: 8, decay: 1.7, emissive: [5, 2.6, 1.2] },
    ambience: {
      hum: { freq: 50, saw: 0.1, buzz: 0.02, gain: 0.04 },
      reverb: { seconds: 1.8, decay: 2.2, wet: 0.45 },
      layers: [
        { type: 'noise', color: 'white', filter: 'highpass', freq: 3500, gain: 0.025, lfo: { rate: 0.13, depth: 0.02, target: 'gain' } },
        { type: 'noise', color: 'brown', filter: 'lowpass', freq: 120, gain: 0.14 },
        { type: 'hits', kind: 'hydraulic', rate: 1.2, gain: 0.25 },
        { type: 'hits', kind: 'metal', rate: 0.8, gain: 0.15 },
      ],
    },
    footsteps: 'metal',
    sanityDrain: 0.004,
    hazard: [
      { count: 1, opts: { speed: { chase: 4.5, investigate: 3.0 }, hearing: 1.3 } },
      { count: 1, opts: { kind: 'listener' } },
    ],
    extraHazard: [{ count: 1, opts: { kind: 'clump' } }, { count: 1, opts: { kind: 'listener' } }, { count: 1, opts: {} }],
    traps: { gas: [1, 2], tripwire: [0, 2] },
    rats: 0.7,
    stealth: { hides: 3, hideStyle: 'locker', tunnels: 5, secrets: 1, floorNoclips: 1 },
    resources: { scrap: [4, 6], fuel: [2, 4], iron: [2, 3], copper: [1, 3], stone: [1, 2], part: [1, 2], wood: [1, 2] },
    loot: { count: [8, 11], table: { battery: 3, part: 2, almond_water: 1.8, ration: 1.5, cereal_bar: 1.2, matches: 1, lighter: 0.6, rope: 0.7, flare: 0.9, sunflower_seeds: 0.4, jerry_pamphlet: 0.8, glowstick: 0.9, pipe: 0.9, crowbar: 0.55, molotov: 0.45, pistol: 0.18, ammo: 0.6 }, notes: 0.5 },
    portals: { doors: 1, falseWalls: 2, styles: ['wood', 'metal', 'office'] },
    npcs: { survivor: 0.15 },
    events: ['chainFlicker', 'phantomSteps', 'knock', 'ratRun', 'tremor'],
    decorate: D.decoratePipes,
  },

  // ---------------------------------------------------------------------------
  substation: {
    name: 'Nível 3',
    title: 'Subestação Elétrica',
    danger: 4,
    layout: { type: 'maze', W: 22, H: 22, cell: 3, height: 3.2, opts: { wallT: 0.24, roomDensity: 1 / 45, roomW: [2, 4], roomH: [2, 4], pillarHall: 0.3, braid: 0.15 } },
    surfaces: {
      wall: ['brick', { base: [110, 50, 36], damp: 0.7 }],
      floor: ['concrete', { base: '#4f4e4a', ties: false, spots: 12, spotColor: 'rgba(10,10,10,0.45)' }, 2],
      ceiling: ['concrete', { base: '#2e2e2c', ties: false }, 2],
    },
    fog: { color: 0x0c0d10, density: 0.07 },
    hemi: { sky: 0x8090a8, ground: 0x15110e, intensity: 0.3 },
    exposure: 1.1,
    grade: [0.95, 1.0, 1.08],
    lights: { style: 'cage', drop: 0.4, chance: 0.5, roomChance: 0.7, flicker: 0.15, dead: 0.12, color: 0xcfe0ff, intensity: 7, distance: 10, decay: 1.6, emissive: [3.2, 3.4, 3.8] },
    ambience: {
      hum: { freq: 50, saw: 0.35, buzz: 0.15, gain: 0.14 },
      reverb: { seconds: 1.6, decay: 2.8, wet: 0.32 },
      layers: [
        { type: 'tone', freqs: [50, 100, 150, 200], filter: 600, gain: 0.05, tremolo: 0.3 },
        { type: 'noise', color: 'brown', filter: 'lowpass', freq: 200, gain: 0.08 },
        { type: 'hits', kind: 'metal', rate: 0.5, gain: 0.1 },
      ],
    },
    footsteps: 'concrete',
    sanityDrain: 0.0035,
    hazard: [
      { count: 1, opts: { eyeColor: [3, 6, 12], particleColor: 0x05080c } },
      { count: 1, opts: { kind: 'lightseer', eyeColor: [6, 10, 14] } },
    ],
    extraHazard: [{ count: 1, opts: { kind: 'clump' } }, { count: 1, opts: { kind: 'lightseer' } }, { count: 1, opts: { eyeColor: [3, 6, 12], particleColor: 0x05080c } }],
    traps: { spark: [3, 5] },
    stealth: { hides: 4, hideStyle: 'locker', tunnels: 3, secrets: 2, floorNoclips: 1 },
    resources: { scrap: [3, 5], part: [2, 4], brick: [1, 3], copper: [2, 4], iron: [2, 3], stone: [1, 2], fuel: [1, 2] },
    loot: { count: [9, 12], table: { battery: 3.5, part: 3, almond_water: 1.5, ration: 1.5, cereal_bar: 1.2, matches: 0.9, lighter: 0.5, rope: 0.6, flare: 0.7, tape: 0.3, glowstick: 0.8, crowbar: 0.65, pipe: 0.65, molotov: 0.25, pistol: 0.22, ammo: 0.8 }, notes: 0.5 },
    portals: { doors: 2, falseWalls: 2, styles: ['wood', 'hotel', 'office', 'metal'] },
    npcs: { survivor: 0.1 },
    events: ['powerOutage', 'powerOutage', 'chainFlicker', 'phantomSteps', 'blackoutWave'],
    decorate: D.decorateSubstation,
  },

  // ---------------------------------------------------------------------------
  office: {
    name: 'Nível 4',
    title: 'Escritório Liminal',
    fill: 0.7,
    danger: 2,
    // andar de escritório em plano aberto (fotos de referência): salões grandes com
    // colunas quadradas, baias, corredores de arquivos, salas de reunião
    layout: {
      type: 'maze', W: 24, H: 24, cell: 3, height: 2.8,
      opts: { roomDensity: 1 / 20, roomKinds: { tiny: 0.6, small: 1, medium: 2, large: 2.6, huge: 1.2, hall: 0.6 }, roomW: [3, 6], roomH: [3, 5], pillar: 0.55, pillarHall: 0.75, freePillars: 0.25, braid: 0.3, roomPartial: 0.02 },
    },
    surfaces: {
      // pintura branco-gelo limpa com rodapé escuro
      wall: ['paint', { base: '#dcd9cf', baseboard: { color: '#2b2c30', frac: 0.04 }, damp: 0, grime: 0.04, scuffs: 0, streaks: 14 }],
      // carpete cinza-azulado mesclado (berber), com áreas gastas/manchadas grandes
      floor: ['carpet', { base: '#6b7482', soft: true, tufted: true, tuft: 2.6, speckle: 2.2, heather: [[0.58, 0.6, 0.66], [1.3, 1.3, 1.3], [0.8, 0.86, 1.0], [1.12, 1.1, 1.04]], wet: 0.1, macro: { tone: 0.15, wet: 0.08, wetGloss: 0.1 } }, 1.8],
      ceiling: ['ceiling', { base: '#e3e2dc', stains: 0.06, missing: 0.03 }, 'cell'],
    },
    fog: { color: 0x2b2d30, density: 0.04 },
    hemi: { sky: 0xeef1f6, ground: 0x3a3d44, intensity: 0.75 },
    exposure: 1.0,
    grade: [0.98, 1.0, 1.02],
    lights: { style: 'panel', chance: 0.8, roomChance: 0.95, flicker: 0.06, dead: 0.07, color: 0xf2f5ff, intensity: 6.5, distance: 10, decay: 1.6, emissive: [3.2, 3.3, 3.4] },
    ambience: {
      hum: { freq: 60, saw: 0.1, buzz: 0.03, gain: 0.07 },
      reverb: { seconds: 1.1, decay: 3.5, wet: 0.22 },
      layers: [
        { type: 'noise', color: 'white', filter: 'bandpass', freq: 500, q: 0.6, gain: 0.035, lfo: { rate: 0.08, depth: 120 } },
        { type: 'rain', glass: true, gain: 0.03 },
      ],
    },
    footsteps: 'carpet',
    sanityDrain: 0.0018,
    hazard: [
      { count: 1, opts: {} },
      { count: 1, opts: { kind: 'watcher' } },
    ],
    extraHazard: [{ count: 1, opts: { kind: 'skin' } }, { count: 1, opts: {} }, { count: 1, opts: { kind: 'watcher' } }],
    traps: { rot: [0, 1], spark: [0, 1] },
    windows: [0, 2],
    stealth: { hides: 5, hideStyle: 'locker', tunnels: 3, secrets: 2, floorNoclips: 1 },
    resources: { wood: [2, 4], scrap: [2, 3], part: [1, 3], copper: [1, 2], iron: [1, 2], stone: [1, 2] },
    loot: { count: [9, 12], table: { battery: 3, record: 2, almond_water: 2, ration: 1.5, cereal_bar: 2, matches: 0.9, lighter: 0.5, rope: 0.75, flare: 0.45, tape: 0.5, sunflower_seeds: 0.35, bat: 0.6, crowbar: 0.45, pipe: 0.35, pistol: 0.15, ammo: 0.45 }, notes: 0.8 },
    portals: { doors: 2, falseWalls: 1, styles: ['party', 'hotel', 'wood', 'metal'], shelter: 'bntg' },
    vertical: { floors: [-2, 12], stairs: 2, elevators: 3, brokenStairs: 0.25, brokenLifts: 0.2, lifts: { floors: 3, local: 1, faulty: 1 }, style: 'steel' },
    npcs: { guard: 0.35, trader: 0.2, survivor: 0.1 },
    events: ['chainFlicker', 'knock', 'phantomSteps', 'doorSlam', 'broadcast', 'double', 'blackoutWave'],
    decorate: D.decorateOffice,
  },

  // ---------------------------------------------------------------------------
  hotel: {
    name: 'Nível 5',
    title: 'Hotel Clássico',
    danger: 3,
    layout: { type: 'maze', W: 22, H: 22, cell: 3, height: 3.3, opts: { straightBias: 0.8, braid: 0.12, roomDensity: 1 / 70, roomW: [2, 4], roomH: [2, 3], pillarHall: 0, freePillars: 0, roomPartial: 0 } },
    surfaces: {
      wall: ['wallpaper', { base: '#5a1e1a', ink: 'rgba(200,150,70,0.35)', pattern: 'damask', damp: 0.3, leaks: 1, wainscot: { color: '#3a1f12', frac: 0.3 }, grime: 0.25 }],
      floor: ['carpet', { base: '#6a1414', dark: [50, 8, 8], light: [140, 40, 30], pattern: 'hotel', wet: 0.2 }, 1.5],
      ceiling: ['paint', { base: '#d8ccb0', wrapY: true, damp: 0, grime: 0.25 }, 1.5],
    },
    fog: { color: 0x1c0d09, density: 0.065 },
    hemi: { sky: 0xffc89a, ground: 0x2a0e08, intensity: 0.4 },
    exposure: 1.05,
    grade: [1.06, 0.97, 0.88],
    lights: { style: 'bulb', drop: 0.35, chance: 0.5, roomChance: 0, flicker: 0.1, dead: 0.05, color: 0xffc27a, intensity: 4.5, distance: 8, decay: 1.6, emissive: [5, 3.2, 1.6] },
    ambience: {
      hum: { gain: 0 },
      reverb: { seconds: 1.6, decay: 3.2, wet: 0.28 },
      layers: [
        { type: 'jazz', gain: 0.07 },
        { type: 'noise', color: 'brown', filter: 'lowpass', freq: 220, gain: 0.06 },
        { type: 'hits', kind: 'knock', rate: 0.3, gain: 0.12 },
      ],
    },
    footsteps: 'carpet',
    sanityDrain: 0.0045,
    hazard: [
      { count: 1, opts: { bodyColor: 0x0a0405, eyeColor: [10, 8, 4] } },
      { count: 1, opts: { kind: 'listener' } },
    ],
    stealth: { hides: 6, hideStyle: 'wardrobe', tunnels: 2, secrets: 3, floorNoclips: 1 },
    resources: { wood: [4, 6], scrap: [1, 3], stone: [1, 2], iron: [1, 2], part: [1, 2], copper: [0, 1] },
    loot: { count: [8, 11], table: { almond_water: 2.2, battery: 2.2, record: 1.5, ration: 1.4, cereal_bar: 1.4, matches: 1.2, lighter: 0.6, rope: 0.6, flare: 0.45, tape: 0.35, glowstick: 0.9, bat: 0.55, crowbar: 0.45, pipe: 0.35, molotov: 0.25, pistol: 0.25, ammo: 0.7 }, notes: 0.8 },
    portals: { doors: 1, falseWalls: 1, styles: ['wood', 'party', 'office', 'metal'], passages: { kind: 'elevator', count: 2 }, routes: [{ target: 'lightsout', style: 'metal', prompt: 'Descer à casa das caldeiras', dist: 8 }] },
    traps: { rot: [0, 2] },
    windows: [1, 3],
    vertical: { floors: [0, 9], stairs: 2, elevators: 2, brokenStairs: 0.3, brokenLifts: 0.2, lifts: { floors: 3, local: 1, faulty: 1 }, style: 'hotel' },
    npcs: { survivor: 0.3 },
    events: ['hallucination', 'hallucination', 'whisper', 'chainFlicker', 'knock', 'payphone', 'double', 'inversion'],
    decorate: D.decorateHotel,
  },

  // ---------------------------------------------------------------------------
  suburbs: {
    name: 'Nível 9',
    title: 'Subúrbio Noturno',
    fill: 1.5,
    danger: 3,
    layout: { type: 'city', W: 13, H: 13, cell: 8, height: 6, renderWalls: false, ceiling: false },
    surfaces: {
      wall: ['concrete', {}],
      floor: ['asphalt', { wet: 1 }, 4],
      ceiling: null,
    },
    fog: { color: 0x090b10, density: 0.045 },
    hemi: { sky: 0x34405a, ground: 0x0d0c0b, intensity: 0.35 },
    exposure: 1.1,
    grade: [0.92, 0.98, 1.1],
    lights: { style: 'none', chance: 0, flicker: 0.2, dead: 0.1, color: 0xffb35a, intensity: 28, distance: 22, decay: 1.5, emissive: [6, 4, 2] },
    ambience: {
      hum: { freq: 60, saw: 0.05, buzz: 0.01, gain: 0.03 },
      reverb: { seconds: 2.2, decay: 4, wet: 0.2 },
      layers: [
        { type: 'rain', gain: 0.06 },
        { type: 'noise', color: 'brown', filter: 'lowpass', freq: 300, gain: 0.08, lfo: { rate: 0.04, depth: 150 } },
        { type: 'hits', kind: 'thunder', rate: 0.25, gain: 0.2 },
      ],
    },
    footsteps: 'asphalt',
    sanityDrain: 0.003,
    hazard: { count: 1, opts: { sight: 14, model: 'moon', name: 'Isso não é a lua', particleColor: 0x05060a } },
    stealth: { floorNoclips: 1 },
    resources: { wood: [3, 5], scrap: [3, 5], brick: [3, 4], fuel: [2, 4], stone: [2, 4], iron: [2, 3], copper: [1, 2], part: [1, 2] },
    loot: { count: [12, 16], table: { ration: 3, almond_water: 2.2, battery: 2.2, cereal_bar: 1.8, part: 1, sunflower_seeds: 0.7, rope: 0.85, lighter: 0.6, matches: 1, flare: 0.6, tape: 0.3, bear_trap: 0.25, bat: 0.7, nailbat: 0.2, crowbar: 0.55, pipe: 0.45, pistol: 0.28, ammo: 0.8, molotov: 0.45 }, notes: 0.6 },
    portals: { doors: 2, falseWalls: 0, styles: ['hotel', 'office', 'party', 'metal'], passages: { kind: 'manhole', count: 3, target: 'pipes' }, routes: [{ target: 'wheat', style: 'wood', prompt: 'Seguir a trilha até o trigal', dist: 5 }] },
    extraHazard: [{ count: 1, opts: { kind: 'hound' } }],
    maxExtraHazards: 1,
    traps: { bear: [0, 2] },
    npcs: { survivor: 0.3, trader: 0.15 },
    events: ['phantomSteps', 'doorSlam', 'whisper', 'payphone', 'bloodMoon', 'procession'],
    decorate: D.decorateSuburbs,
  },

  // ---------------------------------------------------------------------------
  poolrooms: {
    name: 'Nível 37',
    title: 'Poolrooms',
    danger: 0,
    // colunas redondas de azulejo, piscinas fundas nas salas, corredores alagados
    layout: { type: 'maze', W: 16, H: 16, cell: 4, height: 4.2, roundPillars: true, opts: { wallT: 0.2, pillar: 0.7, roomDensity: 1 / 16, roomW: [3, 6], roomH: [3, 6], pillarHall: 0.85, braid: 0.35, freePillars: 0.35 } },
    surfaces: {
      wall: ['tiles', { color: [238, 238, 228], grout: '#a9ada2', count: 10, gloss: 30 }],
      floor: ['tiles', { color: [228, 229, 218], grout: '#a2a698', count: 10, gloss: 20 }, 2],
      ceiling: ['tiles', { color: [240, 240, 232], grout: '#b6b8ae', count: 8, gloss: 50 }, 2],
      poolFloor: ['tiles', { color: [64, 178, 168], grout: '#24635c', count: 10, gloss: 40, checker: [52, 160, 152] }, 2],
    },
    fog: { color: 0x53726c, density: 0.022 },
    hemi: { sky: 0xfff6e2, ground: 0x3d6a64, intensity: 0.45 },
    exposure: 0.9,
    grade: [1.02, 1.02, 0.97],
    terrain: D.poolTerrain,
    lights: { style: 'skylight', chance: 0.6, roomChance: 0.85, flicker: 0.02, dead: 0.03, color: 0xfff2da, intensity: 6, distance: 15, decay: 1.5, emissive: [2.9, 2.8, 2.5] },
    ambience: {
      hum: { gain: 0 },
      reverb: { seconds: 4.5, decay: 1.8, wet: 0.55 },
      layers: [
        { type: 'drips', rate: 1.2, gain: 0.12 },
        { type: 'noise', color: 'white', filter: 'bandpass', freq: 900, q: 0.4, gain: 0.012, lfo: { rate: 0.06, depth: 300 } },
      ],
    },
    footsteps: 'tile',
    sanityDrain: 0.0015,
    hazard: null,
    stealth: { hides: 3, hideStyle: 'tile', tunnels: 2, secrets: 2, floorNoclips: 1 },
    resources: { brick: [4, 6], scrap: [2, 3], stone: [2, 3], wood: [1, 2], iron: [1, 2], copper: [0, 1], part: [0, 1] },
    loot: { count: [6, 9], table: { almond_water: 4, battery: 1.8, ration: 1.2, cereal_bar: 1.4, matches: 0.8, lighter: 0.4, rope: 0.7, flare: 0.45, sunflower_seeds: 0.35, pipe: 0.55, crowbar: 0.35, bat: 0.35 }, notes: 0.6 },
    portals: { doors: 1, falseWalls: 1, styles: ['wood', 'hotel', 'office'], passages: { kind: 'drain', count: 3 } },
    npcs: { survivor: 0.1 },
    events: ['waterEcho', 'waterEcho', 'whisper'],
    decorate: D.decoratePoolrooms,
  },

  // ---------------------------------------------------------------------------
  fun: {
    name: 'Level Fun',
    title: 'Sala da Festa  =)',
    fill: 0.8,
    danger: 5,
    layout: { type: 'maze', W: 20, H: 20, cell: 3, height: 3, opts: { roomDensity: 1 / 28, roomW: [3, 5], roomH: [3, 5], pillarHall: 0.1, braid: 0.2, roomPartial: 0, braidPartial: 0 } },
    surfaces: {
      wall: ['wallpaper', { base: '#f3d9e6', pattern: 'confetti', damp: 0.2, leaks: 0, baseboard: { color: '#e0a8c8', frac: 0.04 } }],
      floor: ['carpet', { base: '#7a4a8a', dark: [60, 30, 70], light: [200, 160, 210], pattern: 'confetti', wet: 0.2 }, 1.5],
      ceiling: ['ceiling', { base: '#f2e4ea', grid: '#e8c8d8', stains: 0.05 }, 'cell'],
    },
    fog: { color: 0x2d1c24, density: 0.05 },
    hemi: { sky: 0xffe0ee, ground: 0x4a2a3a, intensity: 0.85 },
    exposure: 1.05,
    grade: [1.04, 0.98, 1.02],
    lights: { style: 'panel', chance: 0.8, roomChance: 0.95, flicker: 0.08, dead: 0.04, color: 0xffd6e8, intensity: 7, distance: 11, decay: 1.6, emissive: [3.6, 2.9, 3.2] },
    ambience: {
      hum: { freq: 60, saw: 0.05, buzz: 0.02, gain: 0.04 },
      reverb: { seconds: 1.3, decay: 3.2, wet: 0.3 },
      layers: [{ type: 'party', gain: 0.14 }],
    },
    footsteps: 'carpet',
    sanityDrain: 0.004,
    hazard: { count: 2, opts: { ambush: true, bodyColor: 0xd8c040, particleColor: 0x6a5a20, eyeColor: [10, 10, 10], speed: { chase: 4.6, lunge: 5.6 }, grace: 0 } },
    ambushOnLoot: 0.35,
    stealth: { hides: 5, hideStyle: 'wardrobe', tunnels: 3, secrets: 2, floorNoclips: 1 },
    resources: { wood: [3, 5], scrap: [2, 3], part: [1, 2], iron: [1, 2], stone: [1, 2] },
    loot: { count: [14, 18], table: { almond_water: 3.5, ration: 2.8, battery: 2.8, cereal_bar: 2.5, part: 1, record: 1, sunflower_seeds: 0.5, matches: 1, lighter: 0.5, rope: 0.7, flare: 0.5, tape: 0.3, bat: 0.75, nailbat: 0.2, crowbar: 0.45, pipe: 0.4, molotov: 0.35, pistol: 0.18, ammo: 0.55 }, notes: 0.6 },
    portals: { doors: 1, falseWalls: 1, styles: ['wood', 'hotel', 'office'], passages: { kind: 'trapdoor', count: 2 } },
    // andares da festa: escadas e elevadores coloridos, vários com defeito
    vertical: { floors: [-2, 5], stairs: 3, elevators: 3, brokenStairs: 0.35, brokenLifts: 0.25, lifts: { floors: 3, local: 1.5, faulty: 1.6 }, style: 'fun' },
    npcs: {},
    events: ['chainFlicker', 'whisper', 'phantomSteps'],
    // piscinas de bolinhas (piso rebaixado) nas salas de parquinho — game/decorators/fun.js
    terrain: D.funTerrain,
    decorate: D.decorateFun,
  },

  // ---------------------------------------------------------------------------
  archives: {
    name: 'Os Arquivos',
    title: 'Estantes Infinitas',
    danger: 3,
    layout: { type: 'maze', W: 26, H: 26, cell: 2.4, height: 4.4, opts: { wallT: 0.45, straightBias: 0.85, braid: 0.22, roomDensity: 1 / 90, roomW: [2, 4], roomH: [2, 3], pillarHall: 0, freePillars: 0, partialFrac: 0.45 } },
    surfaces: {
      wall: ['books', {}],
      floor: ['wood', { base: [92, 60, 34], planks: 5 }, 1.2],
      ceiling: ['paint', { base: '#3a2a1c', wrapY: true, damp: 0, grime: 0.4 }, 2],
    },
    fog: { color: 0x120b06, density: 0.085 },
    hemi: { sky: 0xffc890, ground: 0x1a0e06, intensity: 0.32 },
    exposure: 1.1,
    grade: [1.05, 0.97, 0.86],
    lights: { style: 'bulb', drop: 0.9, chance: 0.32, roomChance: 0.6, flicker: 0.1, dead: 0.08, color: 0xffc98a, intensity: 4.5, distance: 9, decay: 1.6, emissive: [5, 3.4, 1.8] },
    ambience: {
      hum: { gain: 0 },
      reverb: { seconds: 0.9, decay: 4, wet: 0.18 },
      layers: [
        { type: 'hits', kind: 'creak', rate: 1.1, gain: 0.25 },
        { type: 'noise', color: 'brown', filter: 'lowpass', freq: 160, gain: 0.07 },
      ],
    },
    footsteps: 'wood',
    sanityDrain: 0.003,
    // silêncio na biblioteca: um caça pelo som, o outro só se move quando ninguém olha
    hazard: [
      { count: 1, opts: { kind: 'listener', speed: { patrol: 1.0, chase: 4.2 } } },
      { count: 1, opts: { kind: 'watcher' } },
    ],
    stealth: { hides: 4, hideStyle: 'wardrobe', tunnels: 3, secrets: 3, floorNoclips: 1 },
    resources: { wood: [5, 7], scrap: [1, 3], stone: [1, 2], iron: [1, 2], part: [1, 2], copper: [0, 1] },
    loot: { count: [8, 12], table: { record: 4, almond_water: 2, battery: 2, ration: 1.4, cereal_bar: 1.4, matches: 1, lighter: 0.5, rope: 0.6, flare: 0.45, tape: 0.45, glowstick: 0.7, bat: 0.55, crowbar: 0.5, pipe: 0.35, pistol: 0.18, ammo: 0.45 }, notes: 1 },
    portals: { doors: 1, falseWalls: 2, styles: ['wood', 'hotel', 'office', 'party'] },
    npcs: { survivor: 0.35 },
    traps: { rot: [0, 1], tripwire: [0, 1] },
    rats: 0.4,
    events: ['phantomSteps', 'whisper', 'chainFlicker', 'inversion'],
    decorate: D.decorateArchives,
  },

  // ---------------------------------------------------------------------------
  hub: {
    name: 'O Hub',
    title: 'Entroncamento de Portas',
    fill: 0.6,
    danger: 0,
    safe: true,
    layout: { type: 'open', W: 1, H: 12, cell: 4, height: 3.6, opts: { wallT: 0.3 } },
    surfaces: {
      wall: ['concrete', { base: '#7a776f', damp: 0.8 }],
      floor: ['concrete', { base: '#58564f', ties: false, spots: 10 }, 2],
      ceiling: ['concrete', { base: '#3a3936', ties: false }, 2],
    },
    fog: { color: 0x0f0f0e, density: 0.05 },
    hemi: { sky: 0xffe6b8, ground: 0x1a1814, intensity: 0.4 },
    exposure: 1.05,
    grade: [1.02, 1.0, 0.95],
    lights: { style: 'bulb', drop: 0.4, every: 2, flicker: 0.1, dead: 0, color: 0xffe0a8, intensity: 9, distance: 12, decay: 1.6, emissive: [5, 4, 2.4] },
    ambience: {
      hum: { freq: 60, saw: 0.05, buzz: 0.02, gain: 0.03 },
      reverb: { seconds: 2.8, decay: 2.4, wet: 0.42 },
      layers: [
        { type: 'drips', rate: 0.5, gain: 0.08 },
        { type: 'noise', color: 'brown', filter: 'lowpass', freq: 90, gain: 0.12 },
      ],
    },
    footsteps: 'concrete',
    sanityDrain: 0,
    hazard: null,
    loot: { count: [1, 2], table: { battery: 2, almond_water: 1.5, ration: 1, cereal_bar: 1, matches: 1, rope: 0.6 }, notes: 0.3 },
    resources: { scrap: [1, 2], brick: [1, 1], iron: [0, 1] },
    portals: { doors: 0, falseWalls: 0 },
    npcs: {},
    events: ['doorSlam', 'knock'],
    spawn: { cell: [0, 6], dir: 0 },
    decorate: D.decorateHub,
  },

  // ---------------------------------------------------------------------------
  shelter: {
    name: 'Abrigo',
    title: 'Posto Avançado',
    fill: 0.7,
    danger: 0,
    safe: true,
    layout: { type: 'open', W: 3, H: 3, cell: 3.5, height: 3, opts: { wallT: 0.3 } },
    surfaces: {
      wall: ['concrete', { base: '#77736a', damp: 0.4 }],
      floor: ['concrete', { base: '#5f5a50', ties: false }, 2],
      ceiling: ['concrete', { base: '#3e3b35', ties: false }, 2],
    },
    fog: { color: 0x1b140c, density: 0.02 },
    hemi: { sky: 0xffc890, ground: 0x2a1c10, intensity: 0.35 },
    exposure: 1.0,
    grade: [1.06, 1.0, 0.9],
    lights: { style: 'bulb', drop: 0.5, chance: 0.4, flicker: 0, dead: 0, color: 0xffc88a, intensity: 5, distance: 9, decay: 1.6, emissive: [5, 3.6, 2] },
    ambience: {
      hum: { gain: 0 },
      reverb: { seconds: 0.8, decay: 4, wet: 0.15 },
      layers: [
        { type: 'generator', gain: 0.05 },
        { type: 'chatter', gain: 0.03 },
      ],
    },
    footsteps: 'concrete',
    sanityDrain: -0.01,
    hazard: null,
    loot: { count: [0, 0], table: {} },
    portals: { doors: 0, falseWalls: 0 },
    npcs: {},
    events: [],
    spawn: { cell: [1, 1], dir: 1 },
    decorate: D.decorateShelter,
  },

  // ---------------------------------------------------------------------------
  emergency: {
    name: 'Nível !',
    title: 'CORRA.',
    fill: 0.3,
    danger: 5,
    layout: { type: 'open', W: 1, H: 38, cell: 3.4, height: 3, opts: { wallT: 0.2 } },
    surfaces: {
      wall: ['paint', { base: '#c9d4cc', stripe: { color: '#5a8a7a', y: 0.32, h: 0.05 }, baseboard: { color: '#3a4a44', frac: 0.04 }, damp: 0.5 }],
      floor: ['tiles', { color: [200, 206, 200], checker: [150, 160, 155], grout: '#6a706c', count: 6, gloss: 60 }, 1.7],
      ceiling: ['ceiling', { base: '#d0d4d0', panelFrame: false }, 'cell'],
    },
    fog: { color: 0x1a0303, density: 0.03 },
    hemi: { sky: 0xff4030, ground: 0x200404, intensity: 0.45 },
    exposure: 1.1,
    grade: [1.15, 0.8, 0.8],
    lights: { style: 'emergency', chance: 1, flicker: 0.5, dead: 0, color: 0xff2a1a, intensity: 10, distance: 9, decay: 1.5, emissive: [7, 0.4, 0.3] },
    ambience: {
      hum: { gain: 0 },
      reverb: { seconds: 1.6, decay: 2.6, wet: 0.35 },
      layers: [{ type: 'siren', gain: 0.09, rate: 0.45 }],
    },
    footsteps: 'tile',
    sanityDrain: 0.006,
    staminaMul: 0.25,
    hazard: { count: 1, opts: { hunter: true, grace: 1.5, speed: { chase: 4.35, lunge: 5.0 }, eyeColor: [12, 12, 12] }, spawnCell: [0, 0] },
    loot: { count: [3, 5], table: { cereal_bar: 3, almond_water: 2, flare: 0.6 } },
    portals: { doors: 0, falseWalls: 0 },
    npcs: {},
    events: [],
    spawn: { cell: [0, 4], dir: 1 },
    decorate: D.decorateEmergency,
  },
};

Object.assign(BIOMES, WIKI_BIOMES); // níveis 6, 7, 8, 10, 11, 33, 40, 94, 188
for (const [id, b] of Object.entries(BIOMES)) b.id = id;

/** Sorteia um bioma de destino ponderado (exclui o atual). */
export function randomBiome(exclude, rng = Math.random) {
  const entries = Object.entries(RANDOM_WEIGHTS).filter(([id]) => id !== exclude);
  const total = entries.reduce((s, [, w]) => s + w, 0);
  let r = rng() * total;
  for (const [id, w] of entries) {
    r -= w;
    if (r <= 0) return id;
  }
  return entries[0][0];
}
