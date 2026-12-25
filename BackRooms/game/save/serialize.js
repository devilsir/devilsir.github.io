// =============================================================================
// game/save/serialize.js — Converte o estado da partida em JSON e de volta.
// Salvo: nível atual (id + semente + variante + posição), jogador (status),
// bandeiras de progresso, mochila, missões, bases construídas + Marco,
// lembrança (mortes/deformações), dinheiro, facções, gravações da câmera e
// diário de entidades, modo criativo e tempo de jogo.
// O nível é regerado pela mesma semente (o loot já pego não volta).
// Mapa, marcas de giz, fitas, estatísticas da partida, dificuldade e semente
// moram em game.flags e vão junto com elas.
// =============================================================================
import { SET_FLAGS } from '../flags.js';
import { HUB_DOORS } from '../biomes.js';

export const SAVE_VERSION = 1;

/** Cópia JSON segura (descarta objetos 3D, funções e campos "_privados"). */
function plain(v) {
  return JSON.parse(
    JSON.stringify(v, (k, val) => {
      if (k.startsWith('_')) return undefined;
      if (typeof val === 'function') return undefined;
      if (val && typeof val === 'object' && (val.isObject3D || val.isMaterial || val.isTexture || val.game)) return undefined;
      if (val instanceof Set) return [...val];
      if (val instanceof Map) return [...val.entries()];
      return val;
    })
  );
}

export function serializeGame(game, rtState) {
  const lvl = game.world.current;
  const p = game.player;
  const flags = { ...game.flags };
  for (const k of SET_FLAGS) flags[k] = [...(game.flags[k] || [])];
  const b = game.build;
  const store = [...b.store.entries()];
  let anchor = null;
  if (b.anchor) {
    const list = b.store.get(`${b.anchor.id}:${b.anchor.seed}`) || [];
    const { piece, rec, ...rest } = b.anchor;
    anchor = { ...rest, recIndex: list.indexOf(rec) };
  }
  const r = game.remembrance;
  return {
    v: SAVE_VERSION,
    date: Date.now(),
    label: lvl.id === 'shelter' ? (lvl.variant === 'bntg' ? 'Posto B.N.T.G.' : 'Posto M.E.G.') : `${lvl.biome.name} — ${lvl.biome.title}`,
    playTime: Math.round(rtState.gameTime),
    world: { id: lvl.id, seed: lvl.seed, variant: lvl.variant ?? null, section: lvl.section || null, returnInfo: game.world.returnInfo || null },
    player: { x: +p.pos.x.toFixed(3), z: +p.pos.z.toFixed(3), yaw: +p.yaw.toFixed(4), battery: p.battery, sanity: p.sanity, energy: p.energy, flashOn: p.flashOn },
    camOn: game.camOn,
    flags: plain(flags),
    inventory: game.inventory.list(),
    quests: plain({ quests: game.quests.quests, nextId: game.quests.nextId }),
    build: { store: plain(store), anchor: plain(anchor) },
    remembrance: { count: r.count, deforms: [...r.deforms], checkpoint: plain(r.checkpoint) },
    economy: game.economy.serialize(),
    factions: plain(game.factions.serialize()),
    jerry: game.jerry?.serialize() || null,
    gear: game.gear?.serialize() || null,
    footage: plain(game.footage.serialize()),
    creative: game.creative.serialize(),
    party: game.party?.serialize() || null,
    thumb: game.lastThumb || null,
  };
}

/** Restaura tudo menos o nível (quem chama carrega o nível depois). */
export function restoreGame(game, d) {
  const flags = { ...d.flags };
  for (const k of SET_FLAGS) flags[k] = new Set(d.flags?.[k] || []);
  game.flags = flags;
  game.flags.upgrades ||= { flashlight: false, detector: false };
  game.flags.codeNotes ||= {};
  // salvos antigos não conhecem as portas novas do Hub: sorteia o código que faltar
  game.flags.codes ||= {};
  for (const d of HUB_DOORS) if (d.lock?.type === 'code') game.flags.codes[d.num] ||= String(Math.floor(1000 + Math.random() * 9000));
  game.inventory.clear();
  for (const [id, n] of d.inventory || []) game.inventory.add(id, n);
  game.quests.reset();
  game.quests.quests = d.quests?.quests || [];
  game.quests.nextId = d.quests?.nextId || game.quests.quests.length + 1;
  const b = game.build;
  b.reset();
  for (const [k, list] of d.build?.store || []) b.store.set(k, list);
  if (d.build?.anchor) {
    const a = d.build.anchor;
    const list = b.store.get(`${a.id}:${a.seed}`) || [];
    b.anchor = { ...a, rec: list[a.recIndex] || null, piece: null };
    delete b.anchor.recIndex;
  }
  game.economy.restore(d.economy);
  game.factions.restore(d.factions);
  game.jerry?.restore(d.jerry);
  game.gear?.restore(d.gear);
  game.footage.restore(d.footage);
  game.creative.restore(d.creative);
  game.party?.restore(d.party);
  game.world.returnInfo = d.world?.returnInfo || null;
}

/** Depois do nível carregado: lembrança e status (world.load reescreve o checkpoint). */
export function restoreAfterLoad(game, d) {
  const r = game.remembrance;
  r.reset();
  r.count = d.remembrance?.count || 0;
  r.deforms = d.remembrance?.deforms || [];
  r.checkpoint = d.remembrance?.checkpoint || r.checkpoint;
  const p = game.player;
  p.battery = d.player?.battery ?? 1;
  p.sanity = d.player?.sanity ?? 1;
  p.energy = d.player?.energy ?? 1;
  p.flashOn = d.player?.flashOn ?? true;
}
