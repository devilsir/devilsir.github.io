// =============================================================================
// game/items.js — Definições de itens, inventário e modelos 3D dos coletáveis.
// =============================================================================
import * as THREE from 'three';
import { labelTexture, paperTexture } from '../engine/textures/index.js';
import { createStatic } from './models.js';
import { GEAR_ITEMS } from './gear/items.js';
import { gearPickup } from './gear/models.js';

/**
 * Catálogo de itens. `use(game)` retorna true se o item foi consumido.
 * Itens de missão e chaves não são consumíveis.
 */
export const ITEMS = {
  battery: {
    name: 'Pilha',
    desc: 'Recarrega 50% da bateria da lanterna.',
    color: '#c9d64a',
    quick: 1,
    use: (g) => {
      if (g.player.battery >= 0.99) return g.toast('A lanterna já está carregada.'), false;
      g.player.battery = Math.min(1, g.player.battery + 0.5);
      g.audio.flashlightClick(true);
      g.toast('Lanterna recarregada.');
      return true;
    },
  },
  almond_water: {
    name: 'Água de Amêndoas',
    desc: 'Líquido levemente adocicado. Acalma a mente (+35% sanidade) e hidrata (+15% energia).',
    color: '#f3eedb',
    quick: 2,
    use: (g) => {
      g.player.sanity = Math.min(1, g.player.sanity + 0.35);
      g.player.energy = Math.min(1, g.player.energy + 0.15);
      g.audio.drink();
      g.toast('Você bebe a Água de Amêndoas. A cabeça clareia.');
      return true;
    },
  },
  ration: {
    name: 'Ração enlatada',
    desc: 'Lata sem rótulo. Restaura 40% de energia.',
    color: '#b07a3a',
    quick: 3,
    use: (g) => {
      g.player.energy = Math.min(1, g.player.energy + 0.4);
      g.audio.eat();
      g.toast('Você come a ração. Tem gosto de papelão salgado.');
      return true;
    },
  },
  sunflower_seeds: {
    name: 'Sementes de girassol',
    short: 'Sementes',
    desc: 'Um saquinho de sementes torradas. Dizem que é a única coisa que acalma Jerry, a arara-azul — ofereça ANTES de qualquer toque. Comer: +10% energia.',
    color: '#e8c840',
    use: (g) => {
      g.player.energy = Math.min(1, g.player.energy + 0.1);
      g.audio.eat();
      g.toast('Você mastiga algumas sementes. Talvez devesse ter guardado para alguém com bico.');
      return true;
    },
  },
  jerry_pamphlet: {
    name: 'Panfleto de Jerry',
    short: 'Panfleto',
    desc: 'Papel azul fotocopiado. Use para ler. Os Seguidores espalham estes panfletos para atrair exploradores.',
    color: '#3f8cff',
    use: (g) => {
      const t = PAMPHLETS[Math.floor(Math.random() * PAMPHLETS.length)];
      g.audio.paper?.();
      g.ui.toast(`Panfleto: "${t}"`, 7);
      return false; // continua na mochila
    },
  },
  part: { name: 'Peça eletrônica', short: 'Peças', desc: 'Relés, capacitores e fios da Subestação. Moeda de troca e componente de portas automáticas e defesas.', color: '#4ac06a', resource: true },
  wood: { name: 'Madeira', short: 'Madeira', desc: 'Tábuas e cadeiras desmontadas. Paredes, pisos, tetos, janelas, cercas. Muita no Nível 0, no Hotel e nos Arquivos.', color: '#a8743a', resource: true },
  scrap: { name: 'Sucata de metal', short: 'Sucata', desc: 'Chapas, canos e parafusos. Grades, portões, portas e defesas. Depósito, Túneis e Subestação.', color: '#9aa0a4', resource: true },
  brick: { name: 'Tijolos e azulejos', short: 'Tijolos', desc: 'Para erguer muros resistentes. Poolrooms, Depósito, Subestação e Subúrbio.', color: '#c46a4a', resource: true },
  fuel: { name: 'Combustível', short: 'Combustível', desc: 'Galões de diesel. Alimenta o lança-chamas automático. Túneis e Subúrbio.', color: '#d83a2a', resource: true },
  tape: { name: 'Fita VHS', short: 'Fitas', desc: 'Cada vídeo gravado com a câmera (tecla R) usa uma fita. Fotos (clique) são de graça. Comerciantes vendem.', color: '#3a3a3a' },
  lost_tape: { name: 'Fita perdida', desc: 'Uma VHS com etiqueta escrita à mão. Guardada no diário (aba Fitas), não na mochila.', color: '#8fc8ff', quest: true },
  record: { name: 'Registro antigo', desc: 'Pasta de documentos dos Arquivos. Comerciantes e postos pagam bem.', color: '#d8c69a' },
  package: { name: 'Pacote lacrado', desc: 'Entrega entre abrigos. Leve até um comerciante B.N.T.G. no Escritório.', color: '#8a6a3a', quest: true },
  diary: { name: 'Diário perdido', desc: 'Diário encharcado de um explorador. Entregue a um guarda M.E.G.', color: '#5a3a2a', quest: true },
  key_hub_02: { name: 'Chave do Hub — 02', desc: 'Abre a porta 02 do Hub (Túneis de Tubulação).', color: '#d6b04a', key: '02' },
  key_hub_05: { name: 'Chave do Hub — 05', desc: 'Abre a porta 05 do Hub (Hotel).', color: '#d6b04a', key: '05' },
  key_hub_37: { name: 'Chave do Hub — 37', desc: 'Abre a porta 37 do Hub (Poolrooms).', color: '#d6b04a', key: '37' },
  key_hub_arq: { name: 'Chave do Hub — ARQ', desc: 'Abre a porta ARQ do Hub (Arquivos).', color: '#d6b04a', key: 'ARQ' },
};

// itens novos (recursos de pedra/metal, fogo, comida, corda, armas, arremessáveis): game/gear/items.js
Object.assign(ITEMS, GEAR_ITEMS);

/** Textos dos panfletos falsos dos Seguidores de Jerry. */
export const PAMPHLETS = [
  'NÍVEL SEGURO À FRENTE! Água de Amêndoas grátis, camas e comida. Siga as penas azuis.',
  'Cansado de fugir? Na Sala do Jerry ninguém tem medo. Jerry protege. Jerry é tudo.',
  'Encontrou uma arara-azul? NÃO TENHA MEDO. Faça carinho. Ela é amiga. Todos saúdam Jerry.',
  'M.E.G. MENTE. Eles querem que você continue perdido. Jerry sabe a saída.',
  'Ponto de resgate oficial — Nível 1, depósito norte. Procure o poleiro. (assinado: "amigos")',
];

/** Inventário simples por contagem. */
export class Inventory {
  constructor() {
    this.items = new Map();
    this.listeners = new Set();
  }
  count(id) {
    return this.items.get(id) || 0;
  }
  has(id, n = 1) {
    return this.count(id) >= n;
  }
  add(id, n = 1) {
    this.items.set(id, this.count(id) + n);
    this._emit();
  }
  remove(id, n = 1) {
    const c = this.count(id) - n;
    if (c <= 0) this.items.delete(id);
    else this.items.set(id, c);
    this._emit();
  }
  /** Tem todos os itens de um "custo" {id: n}? */
  hasAll(cost) {
    return Object.entries(cost).every(([id, n]) => this.has(id, n));
  }
  removeAll(cost) {
    for (const [id, n] of Object.entries(cost)) this.remove(id, n);
  }
  list() {
    return [...this.items.entries()].filter(([, n]) => n > 0);
  }
  clear() {
    this.items.clear();
    this._emit();
  }
  onChange(fn) {
    this.listeners.add(fn);
  }
  _emit() {
    this.listeners.forEach((fn) => fn());
  }
}

/** Usa um item do inventário (consumíveis). */
export function useItem(game, id) {
  const def = ITEMS[id];
  if (!def || !def.use) return false;
  if (!game.inventory.has(id)) {
    game.toast(`Você não tem ${def.name}.`);
    game.audio.deny();
    return false;
  }
  const before = { energy: game.player.energy, sanity: game.player.sanity };
  if (def.use(game)) {
    game.party?.foodBonus(before); // talento do Rafa (game/party/talents.js)
    game.inventory.remove(id);
    return true;
  }
  return false;
}

/** Descrição curta de um conjunto {id:n}. */
export function describeItems(set) {
  return Object.entries(set)
    .map(([id, n]) => `${n}× ${ITEMS[id]?.name || id}`)
    .join(', ');
}

// ---------------------------------------------------------------------------
// Modelos 3D dos coletáveis (geometrias/materiais compartilhados, criados 1x)
// ---------------------------------------------------------------------------
let shared = null;
function sharedAssets() {
  if (shared) return shared;
  const std = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.1, ...extra });
  shared = {
    geo: {
      battery: new THREE.CylinderGeometry(0.035, 0.035, 0.12, 12),
      cap: new THREE.CylinderGeometry(0.012, 0.012, 0.012, 8),
      bottle: new THREE.CylinderGeometry(0.05, 0.055, 0.2, 14),
      neck: new THREE.CylinderGeometry(0.018, 0.04, 0.07, 12),
      label: new THREE.CylinderGeometry(0.0565, 0.0565, 0.09, 14, 1, true),
      can: new THREE.CylinderGeometry(0.045, 0.045, 0.09, 14),
      board: new THREE.BoxGeometry(0.16, 0.015, 0.1),
      chip: new THREE.BoxGeometry(0.04, 0.02, 0.03),
      folder: new THREE.BoxGeometry(0.24, 0.03, 0.32),
      book: new THREE.BoxGeometry(0.16, 0.05, 0.22),
      box: new THREE.BoxGeometry(0.3, 0.2, 0.24),
      tape: new THREE.BoxGeometry(0.31, 0.205, 0.05),
      keyRing: new THREE.TorusGeometry(0.03, 0.007, 6, 16),
      keyBlade: new THREE.BoxGeometry(0.09, 0.012, 0.02),
      paper: new THREE.PlaneGeometry(0.21, 0.28),
    },
    mat: {
      battery: std(0x2b2b2b, { metalness: 0.4 }),
      batteryBand: std(0xc9d64a, { roughness: 0.3 }),
      metal: std(0xaaaaaa, { metalness: 0.9, roughness: 0.3 }),
      glass: new THREE.MeshPhysicalMaterial({ color: 0xf6f1df, roughness: 0.08, transmission: 0.0, transparent: true, opacity: 0.75 }),
      label: new THREE.MeshStandardMaterial({ map: labelTexture('ÁGUA DE\nAMÊNDOAS'), roughness: 0.6 }),
      can: std(0x8d8f8a, { metalness: 0.8, roughness: 0.35 }),
      pcb: std(0x1f6b33, { roughness: 0.6 }),
      chip: std(0x111111),
      folder: std(0xc7b07a, { roughness: 0.9 }),
      book: std(0x4a2a1e, { roughness: 0.8 }),
      box: std(0x8a6a3a, { roughness: 0.9 }),
      tape: std(0xc9b26a, { roughness: 0.5 }),
      gold: std(0xd6b04a, { metalness: 0.9, roughness: 0.25 }),
      paper: new THREE.MeshStandardMaterial({ map: paperTexture(4), roughness: 0.95, side: THREE.DoubleSide }),
    },
  };
  return shared;
}

/**
 * Cria o modelo de um coletável. Retorna um Group (sem o brilho).
 * @param {string} id  id do item ou 'note'
 */
export function createPickupModel(id) {
  const { geo, mat } = sharedAssets();
  const g = new THREE.Group();
  const m = (gg, mm, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    const mesh = new THREE.Mesh(gg, mm);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, ry, rz);
    mesh.castShadow = true;
    g.add(mesh);
    return mesh;
  };
  switch (id) {
    case 'battery':
      for (const dx of [-0.045, 0.045]) {
        m(geo.battery, mat.battery, dx, 0.035, 0, 0, 0, Math.PI / 2);
        m(geo.cap, mat.metal, dx + 0.066, 0.035, 0, 0, 0, Math.PI / 2);
      }
      break;
    case 'almond_water': {
      const bottle = createStatic('almond');
      if (bottle) {
        bottle.traverse((o) => {
          if (o.isMesh) o.castShadow = true;
        });
        g.add(bottle);
        break;
      }
      m(geo.bottle, mat.glass, 0, 0.1, 0);
      m(geo.neck, mat.glass, 0, 0.235, 0);
      m(geo.label, mat.label, 0, 0.1, 0);
      m(geo.cap, mat.metal, 0, 0.275, 0);
      break;
    }
    case 'ration':
      m(geo.can, mat.can, 0, 0.045, 0);
      m(geo.can, mat.can, 0.1, 0.045, 0.02);
      break;
    case 'part':
      m(geo.board, mat.pcb, 0, 0.01, 0, 0, 0.3);
      m(geo.chip, mat.chip, 0.02, 0.03, 0, 0, 0.3);
      m(geo.chip, mat.chip, -0.04, 0.03, 0.02, 0, 0.3);
      break;
    case 'record':
      m(geo.folder, mat.folder, 0, 0.015, 0, 0, 0.4);
      break;
    case 'diary':
      m(geo.book, mat.book, 0, 0.025, 0, 0, 0.6);
      break;
    case 'package':
      m(geo.box, mat.box, 0, 0.1, 0, 0, 0.2);
      m(geo.tape, mat.tape, 0, 0.1, 0, 0, 0.2);
      break;
    case 'tape':
    case 'lost_tape':
      mat.vhs ||= new THREE.MeshStandardMaterial({ color: 0x202226, roughness: 0.55 });
      mat.vhsLabel ||= new THREE.MeshStandardMaterial({ color: 0xe6dec8, roughness: 0.85 });
      if (!geo.vhs) {
        geo.vhs = new THREE.BoxGeometry(0.19, 0.026, 0.105);
        geo.vhs.userData.keep = true;
        geo.vhsLbl = new THREE.BoxGeometry(0.11, 0.002, 0.05);
        geo.vhsLbl.userData.keep = true;
      }
      m(geo.vhs, mat.vhs, 0, 0.013, 0, 0, 0.35);
      m(geo.vhsLbl, mat.vhsLabel, 0, 0.027, 0, 0, 0.35);
      break;
    case 'note':
      m(geo.paper, mat.paper, 0, 0.005, 0, -Math.PI / 2, 0, 0.3);
      break;
    case 'jerry_pamphlet':
      mat.bluePaper ||= new THREE.MeshStandardMaterial({ color: 0x5f9cff, roughness: 0.9, side: THREE.DoubleSide });
      m(geo.paper, mat.bluePaper, 0, 0.005, 0, -Math.PI / 2, 0, -0.5);
      break;
    case 'sunflower_seeds':
      mat.seedBag ||= new THREE.MeshStandardMaterial({ color: 0xe8c840, roughness: 0.8 });
      mat.seed ||= new THREE.MeshStandardMaterial({ color: 0x2a2620, roughness: 0.7 });
      m(geo.bag ||= new THREE.BoxGeometry(0.12, 0.16, 0.05), mat.seedBag, 0, 0.08, 0, 0, 0.4);
      for (let i = 0; i < 5; i++) m(geo.seed ||= new THREE.SphereGeometry(0.012, 6, 4), mat.seed, 0.1 + Math.sin(i * 2.1) * 0.05, 0.008, Math.cos(i * 2.1) * 0.05);
      break;
    default:
      if (GEAR_ITEMS[id]) {
        g.add(gearPickup(id));
        break;
      }
      if (ITEMS[id]?.key) {
        m(geo.keyRing, mat.gold, 0, 0.01, 0, Math.PI / 2);
        m(geo.keyBlade, mat.gold, 0.07, 0.01, 0);
      } else m(geo.box, mat.box, 0, 0.1, 0);
  }
  return g;
}
