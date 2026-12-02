// =============================================================================
// game/building/data.js — peças construíveis, categorias, custos e constantes.
//   slot 'edge' = entre duas células da grade (paredes, portas…)
//   slot 'cell' + layer = dentro da célula; camadas diferentes convivem na
//   mesma célula (piso + móvel + cabo + lâmpada no teto).
//   power: 'gen' (gera), 'store' (guarda), 'use' (consome), 'wire' (só liga)
//   — ver game/building/power.js.
// =============================================================================
import * as THREE from 'three';
import { ITEMS } from '../items.js';

/** Recursos de construção (itens do inventário). */
export const RESOURCE_IDS = ['wood', 'scrap', 'brick', 'stone', 'iron', 'copper', 'part', 'fuel', 'rope'];

/** Categorias do menu (Z / X trocam). */
export const CATEGORIES = [
  { id: 'struct', name: 'Estrutura' },
  { id: 'defense', name: 'Defesa' },
  { id: 'home', name: 'Móveis' },
  { id: 'power', name: 'Energia' },
];

export const PIECES = [
  // ---- estrutura
  { id: 'wall', cat: 'struct', name: 'Parede', cost: { wood: 3 }, slot: 'edge', hp: 150, sight: true, desc: 'Bloqueia passagem e visão.' },
  { id: 'window', cat: 'struct', name: 'Janela', cost: { wood: 2, scrap: 1 }, slot: 'edge', hp: 110, sight: false, desc: 'Parede com vidro: dá para vigiar.' },
  { id: 'floor', cat: 'struct', name: 'Piso', cost: { wood: 2 }, slot: 'cell', layer: 'floor', hp: 100, desc: 'Também serve de ponte sobre a água.' },
  { id: 'ceiling', cat: 'struct', name: 'Teto', cost: { wood: 2 }, slot: 'cell', layer: 'ceiling', hp: 100, desc: 'Cobre a célula.' },
  { id: 'gate', cat: 'struct', name: 'Portão', cost: { wood: 3, scrap: 2 }, slot: 'edge', hp: 200, sight: false, desc: 'Abre e fecha com E.' },
  { id: 'fence', cat: 'struct', name: 'Cerca', cost: { wood: 2 }, slot: 'edge', hp: 80, sight: false, desc: 'Barreira baixa e barata.' },
  { id: 'masonry', cat: 'struct', name: 'Muro', cost: { brick: 4 }, slot: 'edge', hp: 420, sight: true, desc: 'O mais resistente.' },
  { id: 'bars', cat: 'struct', name: 'Grade', cost: { scrap: 3 }, slot: 'edge', hp: 300, sight: false, desc: 'Resistente, mas dá para ver através.' },
  { id: 'stonewall', cat: 'struct', name: 'Parede de pedra', cost: { stone: 5 }, slot: 'edge', hp: 520, sight: true, desc: 'Blocos de pedra assentados. Bem mais forte que madeira.' },
  { id: 'stonefloor', cat: 'struct', name: 'Piso de pedra', cost: { stone: 3 }, slot: 'cell', layer: 'floor', hp: 260, desc: 'Lajes de pedra. Também serve de ponte.' },
  { id: 'barricade', cat: 'struct', name: 'Barricada de pedras', cost: { stone: 3, wood: 1 }, slot: 'edge', hp: 320, sight: false, top: 0.95, desc: 'Monte de pedras até a cintura: entidades batem, você pula por cima.' },
  { id: 'irongate', cat: 'struct', name: 'Portão de ferro', cost: { iron: 3, scrap: 1 }, slot: 'edge', hp: 480, sight: false, desc: 'Grades de ferro com pontas. Abre e fecha com E.' },
  { id: 'armorwall', cat: 'struct', name: 'Parede blindada', cost: { iron: 4, stone: 2 }, slot: 'edge', hp: 900, sight: true, desc: 'Chapa de aço rebitada sobre pedra. A mais resistente.' },
  { id: 'autodoor', cat: 'struct', name: 'Porta automática', cost: { scrap: 3, part: 2 }, slot: 'edge', hp: 260, sight: true, desc: 'Abre sozinha para você; entidades batem.' },
  // ---- defesa
  { id: 'turret', cat: 'defense', name: 'Metralhadora automática', cost: { scrap: 5, part: 3 }, slot: 'cell', layer: 'device', hp: 220, desc: 'Rajadas curtas em entidades até 13 m. Elas vêm destruí-la.' },
  { id: 'flamer', cat: 'defense', name: 'Lança-chamas automático', cost: { scrap: 4, part: 2, fuel: 3 }, slot: 'cell', layer: 'device', hp: 200, desc: 'Curto alcance (4,6 m). Superaquece e precisa esfriar.' },
  { id: 'spikes', cat: 'defense', name: 'Estacas de ferro', cost: { iron: 2, wood: 1 }, slot: 'cell', layer: 'trap', hp: 160, desc: 'Entidade que pisa se fere e fica lenta (e vem quebrar as estacas). Você passa por cima.' },
  { id: 'alarm', cat: 'defense', name: 'Alarme de latas', cost: { rope: 1, scrap: 1 }, slot: 'cell', layer: 'trap', hp: 40, desc: 'Latas numa corda: chacoalham quando algo passa. Você é avisado.' },
  // ---- móveis
  { id: 'anchor', cat: 'home', name: 'Marco da base', cost: { wood: 3, part: 1 }, slot: 'cell', layer: 'device', hp: 250, desc: 'Você é "lembrado" aqui ao morrer.' },
  { id: 'bed', cat: 'home', name: 'Cama', cost: { wood: 4, scrap: 1 }, slot: 'cell', layer: 'device', hp: 120, desc: 'E: dormir (recupera sanidade e energia).' },
  { id: 'radio', cat: 'home', name: 'Rádio', cost: { scrap: 2, part: 2 }, slot: 'cell', layer: 'device', hp: 80, power: 'use', draw: 0.05, desc: 'E: liga/desliga. Precisa de energia.' },
  { id: 'campfire', cat: 'home', name: 'Fogueira', cost: { stone: 4, wood: 2 }, slot: 'cell', layer: 'device', hp: 150, top: 0.4, desc: 'E: acender (isqueiro/fósforo) e pôr lenha. Luz, calor (+sanidade) e queima entidades.' },
  { id: 'forge', cat: 'home', name: 'Forja', cost: { stone: 6, iron: 1 }, slot: 'cell', layer: 'device', hp: 300, desc: 'E: funde 3 Sucata + 1 Madeira em 2 Barras de ferro (precisa de fogo).' },
  { id: 'workbench', cat: 'home', name: 'Bancada de trabalho', cost: { wood: 4, iron: 2 }, slot: 'cell', layer: 'device', hp: 180, desc: 'E: fabricar armas, munição, molotov, sinalizador, corda; recarregar o isqueiro.' },
  // ---- energia
  { id: 'crank', cat: 'power', name: 'Carregador a manivela', cost: { scrap: 3, part: 1 }, slot: 'cell', layer: 'device', hp: 120, power: 'gen', gen: 6, desc: 'E: girar a manivela (+carga, cansa pouco).' },
  { id: 'pedal', cat: 'power', name: 'Bicicleta geradora', cost: { scrap: 4, part: 2 }, slot: 'cell', layer: 'device', hp: 140, power: 'gen', gen: 14, desc: 'E: pedalar (+muita carga, cansa e faz barulho).' },
  { id: 'battery', cat: 'power', name: 'Bateria', cost: { scrap: 2, part: 2 }, slot: 'cell', layer: 'device', hp: 120, power: 'store', cap: 100, desc: 'Guarda a energia da rede (100).' },
  { id: 'lamp', cat: 'power', name: 'Lâmpada', cost: { scrap: 1, part: 1 }, slot: 'cell', layer: 'light', hp: 60, power: 'use', draw: 0.12, desc: 'Pendurada no teto. Acende com energia.' },
  { id: 'generator', cat: 'power', name: 'Gerador a diesel', cost: { iron: 3, copper: 2, part: 2 }, slot: 'cell', layer: 'device', hp: 200, power: 'gen', gen: 0, desc: 'E: abastecer (1 Combustível = 2 min). Carrega a rede sozinho, mas faz barulho.' },
  { id: 'floodlight', cat: 'power', name: 'Holofote', cost: { iron: 1, copper: 1, part: 1 }, slot: 'cell', layer: 'device', hp: 90, power: 'use', draw: 0.25, desc: 'Luz forte numa direção (gire com R). Gasta bastante energia.' },
  { id: 'cable', cat: 'power', name: 'Cabo de rede', cost: { scrap: 1 }, slot: 'cell', layer: 'cable', hp: 40, power: 'wire', desc: 'Liga as peças de energia (células vizinhas).' },
];

export const PIECE = Object.fromEntries(PIECES.map((p) => [p.id, p]));

/** Teclas 1..9 escolhem dentro da categoria. */
export const KEYS = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9'];

export const NO_BUILD = new Set(['hub', 'shelter', 'emergency']);

export const _fwd = new THREE.Vector3();

export const _v = new THREE.Vector3();

export const costText = (cost) => Object.entries(cost).map(([id, n]) => `${n} ${ITEMS[id].short || ITEMS[id].name}`).join(' + ');
