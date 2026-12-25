// =============================================================================
// game/party/house.js — "Os que ficaram na casa": Rafa, Lia e Tiago foram atrás de
// vocês e caíram também, cada um num nível. Acha quem procura: dão sinal de vida
// quando você passa perto (falam do AGORA; o Eco só repete o jantar: game/echo.js).
// Conversou, vêm para o grupo, cada um com o seu talento (talents.js).
//   Um amigo levado por uma entidade também volta a aparecer assim, perdido noutro
//   nível, um tempo depois — e lembrado meio errado.
// Estado: game.flags.house[id] = { biome, after, miss, back }  (sem entrada e fora
//   do grupo = ainda em HOME[id]). Bilhetes que contam onde estão: NOTES em lore.js.
// =============================================================================
import { byId } from './friends.js';
import { createNPC } from '../npc/index.js';
import { removeNPC, MAX_PARTY } from './recruit.js';
import { bearing } from '../npc/express.js';
import { worldToCell, cellCenter, bfs } from '../../engine/maze.js';
import { BIOMES } from '../biomes.js';
import { TALENTS } from './talents.js';
import { ITEMS } from '../items.js';
import { PEOPLE, AGAIN, CROWDED, NUDGE } from './lines.js';

/** Onde cada um caiu. */
export const HOME = { rafa: 'hotel', lia: 'office', tiago: 'suburbs' };
export const HOUSE = Object.keys(HOME);
const RETURN = ['warehouse', 'office', 'hotel', 'suburbs', 'archives', 'pipes', 'city', 'mall', 'wheat']; // onde reaparece quem foi levado
const pick = (l) => l[Math.floor(Math.random() * l.length)];
/** O que cada um traz no bolso (as falas: lines.js). */
const GIFT = { rafa: { ration: 2 }, lia: { battery: 2, tape: 1 }, tiago: { crowbar: 1 }, bia: { almond_water: 2 }, caio: { battery: 1, stone: 3 }, duda: { battery: 3 }, again: { almond_water: 1 } };

/** Fita "Cada um por si": onde caíram os três que normalmente vêm com você. */
const SCATTER = { bia: 'archives', caio: 'pipes', duda: 'substation' };

/** Começo da partida "Cada um por si": ninguém cai com você. */
export function scatterFriends(g) {
  for (const m of g.party.members) m.hide();
  g.party.members = [];
  for (const [id, biome] of Object.entries(SCATTER)) state(g)[id] = { biome, miss: 1 };
  g.party.renderHUD();
}


const state = (g) => (g.flags.house ||= {});
const inParty = (g, id) => g.party.controlled.id === id || g.party.members.some((m) => m.char.id === id);

/** Onde está cada amigo que não está com você: [{id, biome, known}] */
export function lostFriends(g) {
  const out = [];
  const st = state(g);
  for (const id of new Set([...HOUSE, ...Object.keys(st)])) {
    if (inParty(g, id)) continue;
    const s = st[id];
    const biome = s?.biome || HOME[id];
    if (biome) out.push({ id, biome, after: s?.after || 0, back: !!s?.back, known: !!s?.known });
  }
  return out;
}

/** Levado por uma entidade: um dia reaparece em outro lugar (party.lose). */
export function scheduleReturn(g, id) {
  if (!byId(id)) return;
  const here = g.world.current?.id;
  const seen = RETURN.filter((b) => b !== here && g.flags.discovered.has(b));
  state(g)[id] = { biome: pick(seen.length ? seen : RETURN.filter((b) => b !== here)), after: g.time() + 150, miss: 1, back: true };
}

/** Nível carregado: talvez um deles esteja aqui. */
export function placeLost(g, level) {
  if (level.safe || g.creative?.noFriends) return;
  for (const f of lostFriends(g)) {
    if (f.biome !== level.id || g.time() < f.after) continue;
    const s = (state(g)[f.id] ||= { biome: f.biome, miss: 0 });
    // sem fim: não está em toda seção, mas a chance sobe a cada uma que você vê
    if (s.seed !== level.seed && Math.random() > 0.45 + (s.miss || 0) * 0.25) {
      s.miss = (s.miss || 0) + 1;
      continue;
    }
    if (spawnLost(g, level, f.id, f.back)) s.seed = level.seed;
  }
}

export function spawnLost(g, level, id, back = false, at = null) {
  const char = byId(id);
  const m = level.maze;
  let c = at;
  if (!c) {
    const o = worldToCell(m, g.player.pos.x, g.player.pos.z);
    const dist = bfs(m, o.x, o.y);
    const list = [];
    for (let i = 0; i < dist.length; i++) {
      if (dist[i] < 5 || dist[i] > 16 || m.solid[i]) continue;
      const q = cellCenter(m, i % m.W, Math.floor(i / m.W));
      const far = Math.hypot(q.x - g.player.pos.x, q.z - g.player.pos.z);
      if (far < 16 || far > 62) continue;
      if (level.collision.overlaps(q.x, q.z, 0.4) || level.entities.some((e) => Math.hypot(e.pos.x - q.x, e.pos.z - q.z) < 9)) continue;
      list.push(q);
    }
    if (!list.length) return null;
    c = pick(list);
  }
  const npc = createNPC('survivor', { name: char.name, avatar: char.model, sitting: true, faction: 'independentes' }, g);
  const T = back || !PEOPLE[id] ? { ...AGAIN, gift: GIFT.again } : { ...PEOPLE[id], gift: GIFT[id] };
  npc.friendId = id;
  npc.char = char;
  npc.roleLabel = `amigo · ${char.role}`;
  npc.interactable.label = () => `Falar com ${char.name}`;
  npc.dialogue = () => friendDialogue(g, npc, T);
  npc.byeLine = () => null;
  npc.key = `amigo:${id}`;
  npc.place(c.x, c.z, Math.random() * 6.28);
  level.group.add(npc.group);
  level.npcs.push(npc);
  level.interactables.push(npc.interactable);
  // dá sinal de vida quando você passa perto e não o vê
  let t = 5;
  let n = 0;
  level.updates.push((dt, game) => {
    if (npc.recruited || npc.dead || npc.fear?.mode) return;
    const p = game.player.pos;
    const d = npc.pos.distanceTo(p);
    if (d > 30 || (t -= dt) > 0) return;
    if (d < 5 || game.ui.subT > 0 || game.echo?.e || level.entities.some((e) => e.active && e.state === 'chase')) return void (t = 2);
    t = 13 + Math.random() * 7;
    const text = T.calls[n++ % T.calls.length];
    game.ui.subtitle(d < 16 ? char.name : 'Alguém ao longe', `${text}${n === 1 ? ` (${bearing(game, npc.pos)})` : ''}`, d < 16 ? char.color : '#b9b4a6', 3.6, { as: char.name });
    const s = state(game)[id];
    if (s) s.known = true;
  });
  return npc;
}


/** Uma vez por partida, o grupo se pergunta pelos que ficaram (PartySystem.update). */
export function nudgeHouse(party) {
  const g = party.game;
  const st = state(g);
  if ((st.nudge ?? 0) >= NUDGE.length || g.time() < 95 || g.ui.subT > 0 || party.camp) return;
  if (g.time() < (party.nudgeAt ?? 0)) return;
  party.nudgeAt = g.time() + 0.6;
  const [id, text] = NUDGE[st.nudge ?? 0];
  const calm = !g.world.current.entities.some((e) => e.active && e.state === 'chase') && !g.player.hidden;
  const crew = NUDGE.every(([i]) => party.members.some((m) => m.char.id === i && !m.downed && m.pos.distanceTo(g.player.pos) < 10));
  if (!calm || !crew) return void (party.nudgeAt = g.time() + 6);
  const m = party.members.find((o) => o.char.id === id);
  const dur = g.ui.subtitle(m.char.name, text, m.char.color, 3.4);
  party.nudgeAt = g.time() + Math.max(3.4, dur) + 0.3;
  party.quietUntil = party.nudgeAt + 1;
  st.nudge = (st.nudge ?? 0) + 1;
  if (st.nudge === NUDGE.length) g.flags.journalTips.add('Rafa, Lia e Tiago podem ter descido atrás de vocês. Procure bilhetes com a letra deles e escute quem chama.');
}

function friendDialogue(g, npc, T) {
  const { char, friendId: id } = npc;
  const later = { label: 'Espera aqui. Eu já volto.', tone: 'leave', run: () => null };
  const join = {
    label: 'Vem com a gente.',
    run: () => {
      if (g.party.members.length >= MAX_PARTY) return { text: CROWDED, mood: 'no', options: [later] };
      const at = { x: npc.pos.x, z: npc.pos.z, yaw: npc.yaw };
      removeNPC(g.world.current, npc);
      delete state(g)[id];
      state(g).found = [...new Set([...(state(g).found || []), id])];
      g.party.add(byId(id), at);
      g.factions.affinity[id] = Math.max(g.factions.affinity[id] ?? 0, 60);
      for (const [k, n] of Object.entries(T.gift)) g.inventory.add(k, n);
      g.audio.pickup();
      g.player.sanity = Math.min(1, g.player.sanity + 0.25);
      g.stats.add('friendsFound');
      const all = [...HOUSE, ...Object.keys(SCATTER)].every((h) => inParty(g, h));
      if (all) setTimeout(() => g.toast('Estão todos aqui. Falta só uma fogueira e alguma coisa para comer.', 7, 'gold'), 1500);
      const tal = TALENTS[id];
      return {
        text: `${T.join}\n\n(${char.name} entrou no grupo. ${tal ? `Talento: ${tal.name}, ${tal.desc}.` : ''} Você ganhou: ${Object.entries(T.gift).map(([k, n]) => `${n}× ${ITEMS[k].name}`).join(', ')}.)`,
        mood: 'yes',
        options: [{ label: 'Bom te ver.', run: () => null }],
      };
    },
  };
  const proof = { label: 'Prova que é você.', run: () => ({ text: T.proof, options: [join, later] }) };
  return { text: T.hello, options: [join, proof, later] };
}

/** Linhas para o diário (Grupos). */
export function houseStatus(g) {
  const lost = lostFriends(g);
  return [...HOUSE, 'bia', 'caio', 'duda'].map((id) => {
    const c = byId(id);
    const l = lost.find((f) => f.id === id);
    const t = TALENTS[id];
    let where = 'com você';
    if (l) where = l.known || state(g).hint?.includes(id) ? `perto daqui: ${BIOMES[l.biome].name} (${BIOMES[l.biome].title})` : l.back ? 'desapareceu. Talvez não para sempre' : SCATTER[id] ? 'caiu em outro lugar' : 'ficou na casa. Será?';
    else if (!inParty(g, id)) where = 'não se sabe';
    return { id, name: c.name, color: c.color, where, talent: t.name, desc: t.desc, here: !l && inParty(g, id) };
  });
}
