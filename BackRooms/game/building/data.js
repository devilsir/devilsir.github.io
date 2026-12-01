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
export const RESOURCE_IDS = ['wood', 'scrap', 'brick', 'part', 'fuel'];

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
  { id: 'autodoor', cat: 'struct', name: 'Porta automática', cost: { scrap: 3, part: 2 }, slot: 'edge', hp: 260, sight: true, desc: 'Abre sozinha para você; entidades batem.' },
  // ---- defesa
  { id: 'turret', cat: 'defense', name: 'Metralhadora automática', cost: { scrap: 5, part: 3 }, slot: 'cell', layer: 'device', hp: 140, desc: 'Atira em entidades por perto.' },
  { id: 'flamer', cat: 'defense', name: 'Lança-chamas automático', cost: { scrap: 4, part: 2, fuel: 3 }, slot: 'cell', layer: 'device', hp: 140, desc: 'Curto alcance, muito dano.' },
  // ---- móveis
  { id: 'anchor', cat: 'home', name: 'Marco da base', cost: { wood: 3, part: 1 }, slot: 'cell', layer: 'device', hp: 250, desc: 'Você é "lembrado" aqui ao morrer.' },
  { id: 'bed', cat: 'home', name: 'Cama', cost: { wood: 4, scrap: 1 }, slot: 'cell', layer: 'device', hp: 120, desc: 'E: dormir (recupera sanidade e energia).' },
  { id: 'radio', cat: 'home', name: 'Rádio', cost: { scrap: 2, part: 2 }, slot: 'cell', layer: 'device', hp: 80, power: 'use', draw: 0.05, desc: 'E: liga/desliga. Precisa de energia.' },
  // ---- energia
  { id: 'crank', cat: 'power', name: 'Carregador a manivela', cost: { scrap: 3, part: 1 }, slot: 'cell', layer: 'device', hp: 120, power: 'gen', gen: 6, desc: 'E: girar a manivela (+carga, cansa pouco).' },
  { id: 'pedal', cat: 'power', name: 'Bicicleta geradora', cost: { scrap: 4, part: 2 }, slot: 'cell', layer: 'device', hp: 140, power: 'gen', gen: 14, desc: 'E: pedalar (+muita carga, cansa e faz barulho).' },
  { id: 'battery', cat: 'power', name: 'Bateria', cost: { scrap: 2, part: 2 }, slot: 'cell', layer: 'device', hp: 120, power: 'store', cap: 100, desc: 'Guarda a energia da rede (100).' },
  { id: 'lamp', cat: 'power', name: 'Lâmpada', cost: { scrap: 1, part: 1 }, slot: 'cell', layer: 'light', hp: 60, power: 'use', draw: 0.12, desc: 'Pendurada no teto. Acende com energia.' },
  { id: 'cable', cat: 'power', name: 'Cabo de rede', cost: { scrap: 1 }, slot: 'cell', layer: 'cable', hp: 40, power: 'wire', desc: 'Liga as peças de energia (células vizinhas).' },
];

export const PIECE = Object.fromEntries(PIECES.map((p) => [p.id, p]));

/** Teclas 1..9 escolhem dentro da categoria. */
export const KEYS = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9'];

export const NO_BUILD = new Set(['hub', 'shelter', 'emergency']);

export const _fwd = new THREE.Vector3();

export const _v = new THREE.Vector3();

export const costText = (cost) => Object.entries(cost).map(([id, n]) => `${n} ${ITEMS[id].short || ITEMS[id].name}`).join(' + ');
