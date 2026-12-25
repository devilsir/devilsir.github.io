// =============================================================================
// game/npc/chat.js — Conversa entre NPCs. De vez em quando dois membros parados
// se aproximam, viram um para o outro e trocam algumas falas; quem passa perto
// lê a legenda (às vezes é uma dica do andar). Perigo, briga ou você chegando
// para falar interrompe.
//   updateChats(dt, game, level)      escolhe os pares e conduz a conversa
//   chatStep(npc, dt, level)          movimento de quem conversa (null = livre)
//   warn(game, level, npc, entity)    NPC assustado avisa você e os vizinhos
// Para escrever outra conversa: acrescente em TALKS[facção] (ou em `_`).
// =============================================================================
import { BIOME_TIPS } from '../lore.js';
import { FACTIONS } from '../factions/data.js';
import { navTo } from './walk.js';
import { bearing } from './express.js';
import { TALKS, TIP_TALK, CHATTY, SHOUT, WARN, fill } from './lines.js';

const HEAR = 9; // m para ler a conversa
const LINE = 3.4; // s por fala


const pick = (l) => l[Math.floor(Math.random() * l.length)];
const dist = (a, b) => Math.hypot(a.pos.x - b.pos.x, a.pos.z - b.pos.z);
const free = (n) => n.member && !n.dead && !(n.leaving > 0) && !n.possessed && !n.following && !n.fear?.mode && !n.chat && n.role !== 'patrol' && (n.ai?.mode ?? 'idle') === 'idle';

function end(c) {
  for (const n of [c.a, c.b]) {
    if (n.chat !== c) continue;
    n.chat = null;
    n.focus = null;
    if (n.ai) n.ai.wanderT = 1 + Math.random() * 4;
  }
}

export function updateChats(dt, game, level) {
  const list = (level.chats ||= []);
  for (let i = list.length - 1; i >= 0; i--) {
    const c = list[i];
    const broke = [c.a, c.b].some((n) => n.dead || n.leaving > 0 || n.fear?.mode || n.possessed || n.following || (n.ai?.mode ?? 'idle') !== 'idle');
    c.life -= dt;
    if (broke || c.life <= 0 || c.i >= c.lines.length) {
      end(c);
      list.splice(i, 1);
      continue;
    }
    if (dist(c.a, c.b) > 2.1) continue; // ainda se aproximando
    c.t -= dt;
    if (c.t > 0) continue;
    const who = c.i % 2 ? c.b : c.a;
    const text = c.lines[c.i++];
    c.t = 1.6 + Math.min(LINE, text.length / 17);
    const d = who.pos.distanceTo(game.player.pos);
    if (d > HEAR || (d > 2.5 && level.collision.segmentBlocked(who.pos.x, who.pos.z, game.player.pos.x, game.player.pos.z))) continue;
    if (game.ui.subT > 0) continue;
    const dur = game.ui.subtitle(who.name, text, FACTIONS[who.faction]?.hex, c.t - 0.15);
    c.t = Math.max(c.t, dur + 0.35); // espera a voz terminar
  }
  level.chatT = (level.chatT ?? 6 + Math.random() * 8) - dt;
  if (level.chatT > 0) return;
  level.chatT = 12 + Math.random() * 16;
  const near = level.npcs.filter((n) => free(n) && n.pos.distanceTo(game.player.pos) < 26);
  for (let k = near.length; k > 1; k--) {
    const a = near.splice(Math.floor(Math.random() * near.length), 1)[0];
    const b = near.find((o) => o.faction === a.faction && dist(a, o) < 9 && !(a.sitting && o.sitting && dist(a, o) > 2));
    if (!b) continue;
    const tips = BIOME_TIPS[level.id];
    const own = TALKS[a.faction];
    const general = CHATTY.includes(a.faction);
    const lines = tips && general && Math.random() < 0.3 ? [TIP_TALK[0], pick(tips), TIP_TALK[1]] : pick(own && (!general || Math.random() < 0.55) ? own : TALKS._);
    const c = { a, b, lines, i: 0, t: 0.8, life: 45 };
    a.chat = b.chat = c;
    list.push(c);
    return;
  }
}

/** Movimento de quem está conversando: chega perto e olha para o outro. */
export function chatStep(npc, dt, level) {
  const c = npc.chat;
  if (!c) return null;
  const o = c.a === npc ? c.b : c.a;
  npc.focus = o.pos;
  if (npc.sitting || npc.role === 'trader' || dist(npc, o) < 1.5) return { moving: false };
  return { moving: navTo(npc, o.pos.x, o.pos.z, 1.15, dt, level) };
}


/** Viu uma entidade: grita para os vizinhos e, se ela está perto de você, te avisa. */
export function warn(game, level, npc, entity, mode) {
  const p = game.player.pos;
  if (mode !== 'quiet') {
    for (const o of level.npcs) if (o !== npc && !o.fear?.mode && dist(o, npc) < 10) o.alarmT = 5; // ficam atentos (fear.js)
  }
  const now = game.time();
  if (npc.pos.distanceTo(p) > 15 || now - (level.warnAt ?? -99) < 8 || level.collision.segmentBlocked(npc.pos.x, npc.pos.z, p.x, p.z)) return;
  if (mode === 'quiet' && now < (game.party.quietUntil ?? 0)) return; // um amigo já avisou
  level.warnAt = now;
  game.party.quietUntil = Math.max(game.party.quietUntil ?? 0, now + 4);
  const close = entity.pos.distanceTo(p) < 14;
  const w = bearing(game, entity.pos);
  const text = mode === 'quiet' ? (close ? fill(WARN.quiet, w) : WARN.still) : close ? fill(WARN.loud, w) : pick(SHOUT);
  game.ui.subtitle(npc.name, text, FACTIONS[npc.faction]?.hex, 2);
}
