// =============================================================================
// game/creative/commands.js — Comandos do console do modo criativo.
// Cada comando: { help, usage, run(game, args, con) → texto | undefined, safe? }
// `safe: true` = não marca a partida como criativa (ajuda, info, limpar…).
// Para adicionar um comando: crie uma entrada em COMMANDS (e apelidos em ALIASES).
// =============================================================================
import { BIOMES } from '../biomes.js';
import { ITEMS } from '../items.js';
import { worldToCell } from '../../engine/maze.js';
import { spawnStalker } from '../entities.js';
import { createNPC } from '../npc/index.js';
import { FACTIONS, FACTION_IDS } from '../factions/data.js';
import { makeController, killNPC, damageNPC } from '../factions/behavior.js';
import { spawnFurniture, FURNITURE_MODES } from '../furniture/index.js';
import { ENTRIES } from '../camera/bestiary.js';
import { floorOf, floorLabel } from '../level/floors.js';
import { recruitNPC } from '../party/recruit.js';
import { npcKey, tierOf } from '../factions/friendship.js';
import { DIFFICULTIES, difficulty } from '../difficulty.js';
import { TAPES } from '../tapes.js';
import { AWARDS } from '../stats.js';
import { HAPPEN_IDS } from '../happenings.js';

/** NPC vivo mais perto do jogador (até `r` m). */
function nearestNPC(g, r = 8) {
  const p = g.player.pos;
  let best = null;
  let bd = r;
  for (const n of g.world.current.npcs) {
    if (n.dead || n.leaving || n.kind === 'captain') continue;
    const d = n.pos.distanceTo(p);
    if (d < bd) {
      bd = d;
      best = n;
    }
  }
  return best;
}

/** Tipos de entidade para `spawn entidade <tipo>`. */
export const ENTITY_TYPES = {
  sombra: {},
  clark: { kind: 'clark' },
  observado: { kind: 'watcher' },
  mariposa: { kind: 'lightseer' },
  ouvinte: { kind: 'listener' },
  lua: { model: 'moon', name: 'Isso não é a lua', sight: 14, particleColor: 0x05060a },
  convidado: { ambush: false, bodyColor: 0xd8c040, particleColor: 0x6a5a20, eyeColor: [10, 10, 10], speed: { chase: 4.6, lunge: 5.6 }, grace: 0 },
  cacador: { hunter: true, grace: 1.5, eyeColor: [12, 12, 12] },
  cao: { kind: 'hound' },
  amontoado: { kind: 'clump', sleeper: 0 },
  rastejante: { kind: 'crawler' },
  espantalho: { kind: 'scarecrow' },
  manequim: { kind: 'mannequin' },
  animacao: { kind: 'toon', nightOnly: false },
  ladrao: { kind: 'skin' },
  coisa: { kind: 'leviathan' },
};

export const EVENTS = ['chainFlicker', 'phantomSteps', 'knock', 'doorSlam', 'whisper', 'waterEcho', 'powerOutage', 'hallucination', 'distantScream', 'laugh', 'metalBang', 'crying', 'sorridente', 'eco', ...HAPPEN_IDS];

const num = (v, d) => (v === undefined || v === '' || Number.isNaN(+v) ? d : +v);

/** Ponto livre a `d` metros na frente do jogador. */
function ahead(game, d = 3) {
  const p = game.player.pos;
  const level = game.world.current;
  const dir = game.camera.getWorldDirection(game.camera.position.clone()).setY(0).normalize();
  let dist = d;
  while (dist > 0.8 && level.collision.segmentBlocked(p.x, p.z, p.x + dir.x * dist, p.z + dir.z * dist)) dist -= 0.4;
  return { x: p.x + dir.x * dist, z: p.z + dir.z * dist, yaw: Math.atan2(dir.x, dir.z) };
}

function findItem(q) {
  if (!q) return null;
  q = q.toLowerCase();
  if (ITEMS[q]) return q;
  return Object.keys(ITEMS).find((id) => id.startsWith(q) || ITEMS[id].name.toLowerCase().startsWith(q)) || null;
}

function findFaction(q) {
  if (!q) return null;
  q = q.toLowerCase().replace(/\./g, '');
  return FACTION_IDS.find((f) => f.startsWith(q) || FACTIONS[f].name.toLowerCase().replace(/\./g, '').startsWith(q)) || null;
}

function findBiome(q) {
  if (!q) return null;
  q = q.toLowerCase();
  if (BIOMES[q]) return q;
  return Object.keys(BIOMES).find((id) => id.startsWith(q) || BIOMES[id].name.toLowerCase().replace(/\s/g, '') === q.replace(/\s/g, '') || BIOMES[id].name.toLowerCase().endsWith(` ${q}`)) || null;
}

function playing(game) {
  return game.world.current && ['playing', 'console', 'paused'].includes(game.state);
}

export function spawnEntity(game, type, x, z) {
  const level = game.world.current;
  const opts = ENTITY_TYPES[type];
  if (!opts) return null;
  return spawnStalker(game, level, { ...opts, grace: opts.grace ?? 3 }, { x, z });
}

export function spawnMemberNPC(game, faction, role, x, z, yaw) {
  const level = game.world.current;
  const F = FACTIONS[faction];
  const npc = createNPC(F.kind === 'member' ? 'member' : F.kind, { faction, name: F.names[Math.floor(Math.random() * F.names.length)], sitting: role === 'sitter' }, game);
  npc.member = true;
  npc.role = role;
  npc.home = { x, z, r: 4 };
  npc.key = `console:${Date.now()}:${Math.random()}`;
  npc.shop = role === 'trader';
  npc.controller = makeController(npc);
  npc.place(x, z, yaw);
  level.group.add(npc.group);
  level.npcs.push(npc);
  level.interactables.push(npc.interactable);
  return npc;
}

export const COMMANDS = {
  ajuda: {
    safe: true,
    help: 'lista os comandos ou explica um',
    usage: 'ajuda [comando]',
    run: (g, [c]) => {
      if (c) {
        const k = ALIASES[c] || c;
        const cmd = COMMANDS[k];
        return cmd ? `<b>${k}</b> — ${cmd.help}<br><code>${cmd.usage || k}</code>` : 'Comando desconhecido.';
      }
      return `<div class="con-help">${Object.entries(COMMANDS)
        .map(([k, v]) => `<div><b>${k}</b> <span>${v.help}</span></div>`)
        .join('')}</div>`;
    },
  },
  limpar: { safe: true, help: 'limpa o console', run: (g, a, con) => void (con.logEl.innerHTML = '') },
  fechar: { safe: true, help: 'fecha o console', run: (g, a, con) => void con.closeConsole() },
  criativo: {
    help: 'liga/desliga o modo criativo (deus + compras grátis)',
    usage: 'criativo [on|off]',
    run: (g, [v], con) => {
      const on = v ? v !== 'off' : !con.active;
      con.enable(on);
      return `Modo criativo ${on ? 'LIGADO' : 'desligado'}.`;
    },
  },
  niveis: {
    safe: true,
    help: 'lista os níveis (ids para tp)',
    run: () => Object.values(BIOMES).map((b) => `${b.id} — ${b.name} (${b.title})`).join('\n'),
  },
  tp: {
    help: 'teleporta: para um nível, coordenadas, entidade, npc ou acampamento',
    usage: 'tp <nivel> [variante] | tp <x> <z> | tp entidade [n] | tp npc [n] | tp acampamento | tp movel [n|modo] | tp escada [n] | tp elevador [n] | tp festa [tema]',
    run: (g, args, con) => {
      if (!playing(g)) return 'Comece uma partida primeiro.';
      const level = g.world.current;
      const p = g.player;
      const [a, b] = args;
      if (a === undefined) return 'Uso: tp <nivel> | tp <x> <z> | tp entidade | tp npc | tp acampamento';
      if (!Number.isNaN(+a) && b !== undefined) {
        p.pos.set(+a, 0, +b);
        return `Teleportado para ${(+a).toFixed(1)}, ${(+b).toFixed(1)}.`;
      }
      if (a === 'entidade' || a === 'npc') {
        const list = a === 'entidade' ? level.entities : level.npcs.filter((n) => !n.dead);
        const t = list[num(b, 0)];
        if (!t) return `Nenhum(a) ${a} nº ${num(b, 0)} (há ${list.length}).`;
        const q = { x: t.pos.x + 1.2, z: t.pos.z + 1.2 };
        level.collision.resolveCircle(q, 0.34, { player: true });
        p.pos.set(q.x, 0, q.z);
        return `Perto de ${t.o?.name || t.name}.`;
      }
      if (a === 'movel' || a === 'moveis') {
        const rooms = level.furnitureRooms || [];
        const r = b && Number.isNaN(+b) ? rooms.find((o) => o.mode === b) : rooms[num(b, 0)];
        if (!r) return `Salas mobiliadas: ${rooms.map((o, i) => `[${i}] ${o.mode}`).join(' ') || 'nenhuma'}`;
        const q = { x: r.x, z: r.z };
        for (let k = 0; k < 40 && level.collision.overlaps(q.x, q.z, 0.4); k++) q.x += 0.3;
        p.pos.set(q.x, 0, q.z);
        return `Sala "${r.mode}". Salas: ${rooms.map((o, i) => `[${i}] ${o.mode}`).join(' ')}`;
      }
      if (a === 'escada' || a === 'elevador') {
        // escadas e elevadores do andar (game/level/floors.js)
        const list = level.vertical.filter((v) => v.type === (a === 'escada' ? 'stairs' : 'lift'));
        const v = list[num(b, 0)];
        const desc = (o, i) => `[${i}] ${o.type === 'lift' ? `${o.kind}${o.door !== 'ok' ? `/${o.door}` : ''}` : `sobe:${o.up} desce:${o.down}`}`;
        if (!v) return list.length ? `${a === 'escada' ? 'Escadas' : 'Elevadores'}: ${list.map(desc).join(' ')}` : `Não há ${a}s neste andar.`;
        p.spawn(v.spawn.x, v.spawn.z, v.spawn.yaw + Math.PI);
        return `${desc(v, num(b, 0))} — ${floorLabel(floorOf(level))}. Todos: ${list.map(desc).join(' ')}`;
      }
      if (a === 'festa') {
        const spots = level.funSpots || [];
        const s = b && Number.isNaN(+b) ? spots.find((o) => o.theme.startsWith(b)) : spots[num(b, 0)];
        const all = [...new Set(spots.map((o) => o.theme))].join(', ');
        if (!s) return spots.length ? `Lugares: ${all}` : 'Não há salas de festa neste nível (vá ao Level Fun: tp fun).';
        const q = { x: s.x, z: s.z };
        level.collision.resolveCircle(q, 0.34, { player: true });
        p.pos.set(q.x, 0, q.z);
        return `Sala "${s.theme}". Lugares: ${all}`;
      }
      if (a === 'acampamento') {
        if (!level.community) return 'Não há acampamento neste nível.';
        const q = { x: level.community.center.x + 1.5, z: level.community.center.z };
        level.collision.resolveCircle(q, 0.34, { player: true });
        p.pos.set(q.x, 0, q.z);
        return `Acampamento de ${FACTIONS[level.community.faction].name}.`;
      }
      const id = a === 'aleatorio' ? 'random' : findBiome(a);
      if (!id) return `Nível desconhecido: ${a}. Use niveis.`;
      con.closeConsole();
      g.world.transition(b ? { biome: id, variant: b } : id, { effect: 'door' });
      return undefined;
    },
  },
  spawn: {
    help: 'cria entidade, npc, item ou móveis na sua frente',
    usage: `spawn entidade <${Object.keys(ENTITY_TYPES).join('|')}> [n] · spawn npc <facção> [guard|trader|worker|sitter|patrol|ritual] [n] · spawn item <id> [n] · spawn movel <${FURNITURE_MODES.join('|')}>`,
    run: (g, [what, type, n1, n2]) => {
      if (!playing(g)) return 'Comece uma partida primeiro.';
      const level = g.world.current;
      if (what === 'entidade' || what === 'entity') {
        if (!ENTITY_TYPES[type]) return `Tipos: ${Object.keys(ENTITY_TYPES).join(', ')}`;
        const n = num(n1, 1);
        for (let i = 0; i < n; i++) {
          const pt = ahead(g, 5 + i);
          spawnEntity(g, type, pt.x, pt.z);
        }
        return `${n}× ${type} criada(s). (deus: ${g.creative.god ? 'ligado' : 'desligado'})`;
      }
      if (what === 'npc') {
        const f = findFaction(type) || 'independentes';
        const role = ['guard', 'trader', 'worker', 'sitter', 'patrol', 'ritual'].includes(n1) ? n1 : 'worker';
        const n = num(role === n1 ? n2 : n1, 1);
        for (let i = 0; i < n; i++) {
          const pt = ahead(g, 2.5 + i * 0.8);
          spawnMemberNPC(g, f, role, pt.x + (Math.random() - 0.5), pt.z + (Math.random() - 0.5), pt.yaw + Math.PI);
        }
        return `${n}× ${FACTIONS[f].name} (${role}).`;
      }
      if (what === 'item') {
        const id = findItem(type);
        if (!id) return 'Item desconhecido. Use itens.';
        const n = num(n1, 1);
        const pt = ahead(g, 1.6);
        for (let i = 0; i < n; i++) level.addPickup?.(id, g.player.pos.clone().set(pt.x + (Math.random() - 0.5) * 0.6, 0.01, pt.z + (Math.random() - 0.5) * 0.6));
        return `${n}× ${ITEMS[id].name} no chão.`;
      }
      if (what === 'movel' || what === 'moveis' || what === 'furniture') {
        const mode = FURNITURE_MODES.includes(type) ? type : 'pile';
        const pt = ahead(g, 3);
        spawnFurniture(g, level, mode, pt.x, pt.z, pt.yaw + Math.PI);
        return `Móveis (${mode}) criados.`;
      }
      return 'Uso: spawn entidade|npc|item|movel …';
    },
  },
  dar: {
    help: 'coloca itens na mochila',
    usage: 'dar <item> [n]  (ex.: dar tape 5, dar almond 3)',
    run: (g, [id, n]) => {
      const it = findItem(id);
      if (!it) return 'Item desconhecido. Use itens.';
      g.inventory.add(it, num(n, 1));
      return `+${num(n, 1)}× ${ITEMS[it].name}`;
    },
  },
  itens: { safe: true, help: 'lista os ids dos itens', run: () => Object.entries(ITEMS).map(([k, v]) => `${k} — ${v.name}`).join('\n') },
  deus: { help: 'invulnerável, sanidade/energia/bateria cheias', run: (g) => `Modo deus ${(g.creative.god = !g.creative.god) ? 'LIGADO' : 'desligado'}.` },
  noclip: { help: 'atravessa paredes', run: (g) => `Noclip ${(g.creative.noclip = !g.creative.noclip) ? 'LIGADO' : 'desligado'}.` },
  velocidade: { help: 'multiplica a velocidade do jogador', usage: 'velocidade <x> (1 = normal)', run: (g, [v]) => `Velocidade ×${(g.creative.speed = Math.max(0.1, Math.min(10, num(v, 1))))}.` },
  congelar: { help: 'congela entidades e NPCs (IA)', run: (g) => `IA ${(g.creative.freezeAI = !g.creative.freezeAI) ? 'CONGELADA' : 'ativa'}.` },
  invisivel: { help: 'ninguém te vê nem te ouve', run: (g) => `Invisível ${(g.creative.invisible = !g.creative.invisible) ? 'LIGADO' : 'desligado'}.` },
  gratis: { help: 'compras de graça nos comerciantes', run: (g) => `Compras grátis ${(g.creative.freeShopping = !g.creative.freeShopping) ? 'LIGADO' : 'desligado'}.` },
  tempo: { help: 'escala do tempo do jogo', usage: 'tempo <x> (0.25 = câmera lenta, 1 = normal)', run: (g, [v]) => `Tempo ×${(g.creative.timeScale = Math.max(0.05, Math.min(4, num(v, 1))))}.` },
  matar: {
    help: 'remove entidades e/ou NPCs',
    usage: 'matar entidades | npcs | todos | perto',
    run: (g, [what = 'entidades']) => {
      if (!playing(g)) return 'Comece uma partida primeiro.';
      const level = g.world.current;
      const p = g.player.pos;
      let n = 0;
      if (what === 'entidades' || what === 'todos' || what === 'perto') {
        for (const e of [...level.entities]) {
          if (what === 'perto' && e.pos.distanceTo(p) > 10) continue;
          e.dispose();
          level.entities.splice(level.entities.indexOf(e), 1);
          n++;
        }
      }
      if (what === 'npcs' || what === 'todos' || what === 'perto') {
        for (const npc of level.npcs) {
          if (npc.dead || npc.leaving || (what === 'perto' && npc.pos.distanceTo(p) > 10)) continue;
          killNPC(g, level, npc, null, 'console');
          n++;
        }
      }
      return `${n} removido(s).`;
    },
  },
  ferir: {
    help: 'causa dano ao NPC mais próximo',
    usage: 'ferir [dano]',
    run: (g, [d]) => {
      const level = g.world.current;
      const npc = level.npcs.filter((n) => !n.dead && !n.leaving).sort((a, b) => a.pos.distanceTo(g.player.pos) - b.pos.distanceTo(g.player.pos))[0];
      if (!npc) return 'Nenhum NPC.';
      damageNPC(g, level, npc, num(d, 40));
      return `${npc.name}: ${Math.max(0, Math.round(npc.hp))} hp.`;
    },
  },
  luz: {
    help: 'controla as luminárias do nível',
    usage: 'luz on | off | pisca | apagao [s] | queimar',
    run: (g, [mode = 'on', s]) => {
      const level = g.world.current;
      if (mode === 'apagao') {
        level.blackout = num(s, 8);
        g.audio.powerDown();
        return 'Apagão.';
      }
      for (const f of level.fixtures) {
        if (mode === 'on') {
          f.type = 'normal';
          f.dying = 0;
        } else if (mode === 'off') f.type = 'dead';
        else if (mode === 'pisca') f.type = 'flicker';
        else if (mode === 'queimar' && Math.hypot(f.x - g.player.pos.x, f.z - g.player.pos.z) < 12) f.dying = 0.5 + Math.random() * 2;
        f.shown = -1;
      }
      return `Luzes: ${mode}.`;
    },
  },
  status: {
    help: 'define sanidade/energia/bateria/fôlego (0–1)',
    usage: 'status <sanidade|energia|bateria|folego> <0-1>   ·   status cheio',
    run: (g, [k, v]) => {
      const p = g.player;
      if (k === 'cheio' || !k) {
        p.sanity = p.energy = p.battery = p.stamina = 1;
        return 'Tudo cheio.';
      }
      const map = { sanidade: 'sanity', energia: 'energy', bateria: 'battery', folego: 'stamina' };
      if (!map[k]) return 'Use sanidade, energia, bateria ou folego.';
      p[map[k]] = Math.max(0, Math.min(1, num(v, 1)));
      return `${k} = ${p[map[k]]}`;
    },
  },
  info: {
    safe: true,
    help: 'posição, nível, semente, entidades e NPCs',
    run: (g) => {
      const level = g.world.current;
      if (!level) return 'Sem nível.';
      const p = g.player.pos;
      const c = worldToCell(level.maze, p.x, p.z);
      const fl = g.factions.floor(level.id);
      const ents = level.entities.map((e, i) => `  [${i}] ${e.o.name} — ${e.state}${e.active ? '' : ' (inativa)'} a ${e.pos.distanceTo(p).toFixed(1)} m`).join('\n');
      const npcs = level.npcs.filter((n) => !n.dead).map((n, i) => `  [${i}] ${n.name} — ${FACTIONS[n.faction]?.name || n.kind}${n.role ? ` / ${n.role}` : ''}${n.ai ? ` / ${n.ai.mode}` : ''} · ${Math.round(n.hp ?? 100)} hp a ${n.pos.distanceTo(p).toFixed(1)} m`).join('\n');
      return `${level.biome.name} (${level.id}${level.variant ? `/${level.variant}` : ''}) · semente ${level.seed}${g.flags.seedText ? ` (partida: ${g.flags.seedText})` : ''}${level.biome.vertical ? ` · ${floorLabel(floorOf(level))}` : ''}${level.section ? ` · seção ${level.section.sx},${level.section.sy}` : ''}\nposição x ${p.x.toFixed(2)} z ${p.z.toFixed(2)} · célula ${c.x},${c.y}\ndomínio: ${fl ? (fl.owner ? `${FACTIONS[fl.owner].name} (${Math.round(fl.strength)}%)` : 'livre') : '—'}${fl?.challenger ? ` · desafiante: ${FACTIONS[fl.challenger].name}` : ''}\nentidades (${level.entities.length}):\n${ents || '  —'}\nNPCs (${level.npcs.filter((n) => !n.dead).length}):\n${npcs || '  —'}`;
    },
  },
  andar: {
    help: 'vai para outro andar do mesmo nível (elevadores/escadas levam aos andares)',
    usage: 'andar <n> (0 = térreo, negativo = subsolo)',
    run: (g, [n], con) => {
      const level = g.world.current;
      if (!playing(g)) return 'Comece uma partida primeiro.';
      const cfg = level.biome.vertical;
      if (!level.section || !cfg) return 'Este nível não tem andares.';
      if (n === undefined) return `Você está no ${floorLabel(floorOf(level))}. Andares: ${cfg.floors[0]} a ${cfg.floors[1]}.`;
      const f = Math.max(cfg.floors[0], Math.min(cfg.floors[1], Math.round(num(n, 0))));
      con.closeConsole();
      g.world.changeFloor(f, { type: 'stairs', link: 0, effect: 'stairs' });
      return undefined;
    },
  },
  regen: {
    help: 'gera o nível atual de novo (outra semente ou a dada)',
    usage: 'regen [semente]',
    run: (g, [seed], con) => {
      const level = g.world.current;
      con.closeConsole();
      g.world.load(level.id, { seed: seed !== undefined ? num(seed, 1) >>> 0 : undefined, variant: level.variant });
      return undefined;
    },
  },
  dinheiro: { help: 'define/soma créditos', usage: 'dinheiro <n> | dinheiro +<n>', run: (g, [v = '+100']) => (v.startsWith('+') ? g.economy.add(+v.slice(1)) : g.economy.add(num(v, 0) - g.economy.money), `Créditos: ${g.economy.money} cr.`) },
  rep: {
    help: 'define a reputação com uma facção (−100…100)',
    usage: 'rep <facção> <valor>',
    run: (g, [f, v]) => {
      const id = findFaction(f);
      if (!id) return `Facções: ${FACTION_IDS.join(', ')}`;
      g.factions.rep[id] = Math.max(-100, Math.min(100, num(v, 0)));
      return `${FACTIONS[id].name}: ${g.factions.rep[id]} (${g.factions.stance(id).label}).`;
    },
  },
  jerry: {
    help: 'Jerry (Entidade 7): cria na sua frente, doma, segue, some',
    usage: 'jerry [aqui|voando|domar|seguir|controlar|voltar|soltar|sumir|info]',
    run: (g, [what = 'aqui']) => {
      if (!playing(g)) return 'Comece uma partida primeiro.';
      const level = g.world.current;
      const J = g.jerry;
      if (what === 'info') return `Domado: ${J.tamed ? 'sim' : 'não'} · seguindo: ${J.following ? 'sim' : 'não'} · neste nível: ${level.jerry ? `${level.jerry.state}${level.jerry.home ? ' (Sala do Jerry)' : ''}` : 'não'} · convertidos: ${J.converted}`;
      if (what === 'domar') return J.tame('console'), 'Jerry domado.';
      if (what === 'controlar') return J.control.begin() ? 'Você controla Jerry.' : 'Domestique Jerry neste nível para assumir o voo.';
      if (what === 'voltar') return J.control.stop(true), 'Controle restaurado.';
      if (what === 'seguir') {
        if (!J.tamed) J.tame('console');
        J.following = true;
        if (!level.jerry) J.onLevelLoad(level);
        else level.jerry.state = 'follow';
        return 'Jerry agora voa com você.';
      }
      if (what === 'soltar') {
        J.control.stop();
        J.tamed = false;
        J.following = false;
        if (level.jerry) level.jerry.returnHome();
        return 'Jerry não está mais domado. Cuidado.';
      }
      if (what === 'sumir') return J.despawn(level), 'Jerry sumiu (no-clip).';
      const pt = ahead(g, 2.6);
      const j = J.spawn(level, pt.x, pt.z, { yaw: pt.yaw + Math.PI, perch: what !== 'voando' });
      if (what === 'voando') j.pos.y = 1.9;
      return `Jerry ${what === 'voando' ? 'voando' : 'no poleiro'} na sua frente. Não encare. (jerry domar | seguir | info)`;
    },
  },
  recrutar: {
    help: 'recruta na hora o NPC mais perto (ignora a chance)',
    run: (g) => {
      if (!playing(g)) return 'Comece uma partida primeiro.';
      const n = nearestNPC(g);
      if (!n) return 'Ninguém a menos de 8 m.';
      if (n.faction === 'jerry') return 'Seguidores de Jerry não podem ser recrutados (lavagem cerebral irreversível).';
      recruitNPC(g, n);
      return `${n.name} entrou no grupo (${g.party.members.length} companheiros).`;
    },
  },
  amizade: {
    help: 'mostra/define a amizade com o NPC mais perto',
    usage: 'amizade [valor -100..100]',
    run: (g, [v]) => {
      if (!playing(g)) return 'Comece uma partida primeiro.';
      const n = nearestNPC(g);
      if (!n) return 'Ninguém a menos de 8 m.';
      const k = npcKey(n);
      if (v !== undefined) g.factions.affinity[k] = Math.max(-100, Math.min(100, num(v, 0)));
      const a = g.factions.npcAffinity(k);
      return `${n.name}: ${Math.round(a)} (${tierOf(a).label}).`;
    },
  },
  faccoes: {
    safe: true,
    help: 'reputação, relações e domínio dos andares',
    run: (g) => {
      const F = g.factions;
      const rep = FACTION_IDS.map((f) => `  ${FACTIONS[f].name}: ${Math.round(F.rep[f])} (${F.stance(f).label})`).join('\n');
      const floors = Object.entries(F.floors).map(([id, fl]) => `  ${BIOMES[id]?.name || id}: ${fl.owner ? FACTIONS[fl.owner].name : 'livre'} ${fl.owner ? `${Math.round(fl.strength)}%` : ''}${fl.challenger ? ` ← ${FACTIONS[fl.challenger].name}` : ''}`).join('\n');
      return `Reputação:\n${rep}\nAndares:\n${floors}`;
    },
  },
  dominar: {
    help: 'muda quem domina um andar',
    usage: 'dominar <facção|livre> [nivel]',
    run: (g, [f, lvl]) => {
      const id = findBiome(lvl) || g.world.current.id;
      const fac = f === 'livre' ? null : findFaction(f);
      if (f !== 'livre' && !fac) return `Facções: ${FACTION_IDS.join(', ')}`;
      if (!g.factions.claim(id, fac, 'tomou (console)')) return 'Esse nível não pode ter dono.';
      return `${BIOMES[id].name}: ${fac ? FACTIONS[fac].name : 'livre'}. Use regen para ver a mudança.`;
    },
  },
  relacao: {
    help: 'define a relação entre duas facções',
    usage: 'relacao <a> <b> <−100…100>',
    run: (g, [a, b, v]) => {
      const fa = findFaction(a);
      const fb = findFaction(b);
      if (!fa || !fb) return `Facções: ${FACTION_IDS.join(', ')}`;
      g.factions.setRelation(fa, fb, num(v, 0));
      return `${FACTIONS[fa].name} ↔ ${FACTIONS[fb].name}: ${g.factions.relation(fa, fb)}`;
    },
  },
  som: {
    help: 'toca um som gravado pela chave (teste)',
    usage: 'som <chave>  (veja sons)',
    run: (g, [k]) => (g.audio.test?.(k) ? `Tocando ${k}.` : 'Chave não carregada. Use sons.'),
  },
  sons: { safe: true, help: 'lista as chaves de sons gravados carregadas', run: (g) => g.audio.sampleKeys?.().join(', ') || 'Nenhum som carregado (o áudio inicia ao entrar no jogo).' },
  evento: {
    help: 'dispara um evento de susto',
    usage: `evento <${EVENTS.join('|')}>`,
    run: (g, [ev]) => {
      if (!EVENTS.includes(ev)) return `Eventos: ${EVENTS.join(', ')}`;
      g.events.fire(ev, g.world.current);
      return `Evento ${ev}.`;
    },
  },
  documentar: {
    help: 'libera todas as anotações do diário de entidades',
    run: (g) => {
      for (const k of Object.keys(ENTRIES)) g.footage.bestiary[k] = { count: 6, best: 1, firstBiome: g.world.current.id, seenIn: [g.world.current.id] };
      return 'Diário de entidades completo.';
    },
  },
  dificuldade: {
    help: 'mostra/muda a dificuldade desta partida (vale para entidades novas)',
    usage: `dificuldade [${Object.keys(DIFFICULTIES).join('|')}]`,
    run: (g, [d]) => {
      if (d && !DIFFICULTIES[d]) return `Dificuldades: ${Object.keys(DIFFICULTIES).join(', ')}`;
      if (d) g.flags.difficulty = d;
      return `Dificuldade: ${difficulty(g).name}.`;
    },
  },
  mapa: { help: 'revela o mapa desta seção (tecla M)', run: (g) => (g.map.reveal(), 'Mapa revelado.') },
  fitas: {
    help: 'fitas perdidas: mostra quantas, dá todas ou zera',
    usage: 'fitas [todas|zerar]',
    run: (g, [v]) => {
      if (v === 'todas') g.flags.tapes = TAPES.map((t) => t.id);
      if (v === 'zerar') g.flags.tapes = [];
      return `Fitas perdidas: ${g.tapes.count} de ${TAPES.length}.${g.tapes.complete ? ' A porta SAÍDA aparece no próximo Nível 0 (tp lobby).' : ''}`;
    },
  },
  conquistas: { safe: true, help: 'lista as conquistas', run: (g) => AWARDS.map((a) => `${g.stats.got[a.id] ? '★' : '·'} ${a.name} — ${a.desc}`).join('\n') },
  salvar: { help: 'salva no slot 1–4', usage: 'salvar <1-4>', run: (g, [s]) => (g.saves.save(num(s, 1) - 1) ? `Salvo no slot ${num(s, 1)}.` : 'Falhou (sem espaço?).') },
  carregar: {
    help: 'carrega o slot 1–4 ou o automático',
    usage: 'carregar <1-4|auto>',
    run: (g, [s], con) => {
      con.closeConsole();
      return g.saves.load(s === 'auto' ? 'auto' : num(s, 1) - 1) ? undefined : 'Slot vazio.';
    },
  },
  colisao: { help: 'mostra/esconde as caixas de colisão', run: (g, a, con) => (con.setBoxes(!con.showBoxes), `Caixas de colisão ${con.showBoxes ? 'visíveis' : 'escondidas'}.`) },
  controlar: {
    safe: true,
    help: 'passa o controle para um amigo do grupo (igual à tecla Q)',
    usage: 'controlar <nome>',
    run: (g, [n]) => {
      const m = g.party.members.find((x) => x.char.name.toLowerCase().startsWith((n || '').toLowerCase()) || x.char.id === n);
      if (!m || !n) return `Grupo: ${g.party.members.map((x) => x.char.name).join(', ')}`;
      g.party.takeControl(m);
      return `Controlando ${g.player.char.name}.`;
    },
  },
  grupo: {
    safe: true,
    help: 'ordens ao grupo: seguir / esperar',
    usage: 'grupo seguir|esperar',
    run: (g, [m]) => (g.party.orderAll(m === 'esperar' || m === 'wait' ? 'wait' : 'follow'), undefined),
  },
  fps: { safe: true, help: 'mostra fps, draw calls e posição', run: (g, a, con) => ((con.showFps = !con.showFps), document.getElementById('fps').classList.toggle('show', con.showFps), undefined) },
};

/** Apelidos (inglês/abreviações). */
export const ALIASES = {
  help: 'ajuda',
  '?': 'ajuda',
  clear: 'limpar',
  cls: 'limpar',
  close: 'fechar',
  creative: 'criativo',
  levels: 'niveis',
  teleport: 'tp',
  give: 'dar',
  items: 'itens',
  god: 'deus',
  speed: 'velocidade',
  freeze: 'congelar',
  invis: 'invisivel',
  free: 'gratis',
  time: 'tempo',
  kill: 'matar',
  hurt: 'ferir',
  light: 'luz',
  lights: 'luz',
  stats: 'status',
  heal: 'status',
  seed: 'info',
  money: 'dinheiro',
  factions: 'faccoes',
  recruit: 'recrutar',
  friendship: 'amizade',
  amigo: 'amizade',
  claim: 'dominar',
  relation: 'relacao',
  sound: 'som',
  sounds: 'sons',
  event: 'evento',
  difficulty: 'dificuldade',
  map: 'mapa',
  tapes: 'fitas',
  achievements: 'conquistas',
  save: 'salvar',
  load: 'carregar',
  boxes: 'colisao',
  collision: 'colisao',
};
