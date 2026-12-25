// =============================================================================
// game/party/camp.js — Roda na fogueira. Fique parado perto de uma fogueira acesa,
// sem perigo por perto: o grupo senta em volta, conta histórias (sanidade e amizade
// sobem) e levanta quando você se afasta ou algo aparece.
//   Com TODOS os seis amigos e 1 ração na mochila: O JANTAR, DE NOVO (uma vez por
//   partida) — as falas da introdução voltam, agora ditas por quem está ali.
// campTick(party, dt, level) roda uma vez por quadro (PartySystem.update).
// Mixin CompanionCamp: _camp() leva cada um ao seu lugar (companion.js).
// Histórias e o jantar: STORIES e DINNER em lines.js.
// =============================================================================
import { guessDuration } from '../cutscene/script.js';
import { IntroVoices } from '../cutscene/voices.js';
import { FRIENDS } from './friends.js';
import { STORIES, DINNER } from './lines.js';

const NEAR = 4.2; // m da fogueira para a roda começar
const LEAVE = 5.6;
const RING = 1.9; // sentados, as pernas não entram no fogo



const present = (party) => new Set([...party.members.filter((m) => !m.downed).map((m) => m.char.id), party.controlled.id]);
export const allTogether = (party) => {
  const here = present(party);
  return FRIENDS.every((f) => here.has(f.id));
};

function fireNear(g, r) {
  let best = null;
  let bd = r;
  for (const pc of g.build.live || []) {
    if (pc.def.id !== 'campfire' || !pc.rec.lit) continue;
    const d = Math.hypot(pc.center.x - g.player.pos.x, pc.center.z - g.player.pos.z);
    if (d < bd) {
      bd = d;
      best = pc;
    }
  }
  return best;
}

/** Desfaz a roda. Jantar interrompido: a ração volta e o zumbido também. */
export function endCamp(party) {
  const g = party.game;
  if (party.camp?.story?.dinner) {
    g.inventory.add('ration', 1);
    g.audio.duckTo?.(1, 0, 1.2);
  }
  party.camp = null;
  party.campT = 0;
}

function seat(party, fire, level) {
  const g = party.game;
  const c = fire.center;
  const crew = party.members.filter((m) => m.mode === 'follow' && !m.downed && !(m.drop > 0) && m.pos.distanceTo(g.player.pos) < 13);
  const me = Math.atan2(g.player.pos.x - c.x, g.player.pos.z - c.z);
  const n = Math.max(crew.length + 1, 5);
  const free = [];
  for (let i = 1; i < n * 2; i++) {
    const a = me + (Math.PI * i) / n; // o arco atrás de você fica livre
    const x = c.x + Math.sin(a) * RING;
    const z = c.z + Math.cos(a) * RING;
    if (Math.abs(Math.atan2(Math.sin(a - me), Math.cos(a - me))) > 0.75 && !level.collision.overlaps(x, z, 0.26) && !level.collision.segmentBlocked(c.x, c.z, x, z)) free.push({ x, z, a });
  }
  const seats = new Map();
  for (const m of crew) {
    // o lugar livre mais perto, sem encostar em quem já sentou
    let best = null;
    let bd = Infinity;
    for (const s of free) {
      if ([...seats.values()].some((o) => Math.hypot(o.x - s.x, o.z - s.z) < 0.72)) continue;
      const d = Math.hypot(s.x - m.pos.x, s.z - m.pos.z);
      if (d < bd) {
        bd = d;
        best = s;
      }
    }
    if (best) seats.set(m, best);
  }
  return seats;
}

/** Escolhe a próxima história (as já contadas ficam para o fim). */
function nextStory(party) {
  const g = party.game;
  const told = (g.flags.stories ||= []);
  const here = present(party);
  const seated = [...party.camp.seats.keys()];
  if (allTogether(party) && !g.flags.dinner && g.inventory.has('ration')) {
    g.inventory.remove('ration');
    return { dinner: true, lines: DINNER };
  }
  const ok = STORIES.map((s, i) => ({ s, i })).filter(({ s }) => (s.cast ? s.cast.every((id) => here.has(id)) : seated.length >= 2));
  if (!ok.length) return null;
  const fresh = ok.filter(({ i }) => !told.includes(i));
  const { s, i } = (fresh.length ? fresh : ok)[Math.floor(Math.random() * (fresh.length || ok.length))];
  if (!told.includes(i)) told.push(i);
  if (s.cast) return s;
  const two = seated.sort(() => Math.random() - 0.5);
  return { lines: s.lines.map(([k, t]) => [two[k].char.id, t]) };
}

export function campTick(party, dt, level) {
  const g = party.game;
  const p = g.player;
  const camp = party.camp;
  const danger = p.hidden || level.entities.some((e) => e.active && !e.frozen && (e.state === 'chase' || e.pos.distanceTo(p.pos) < 11));
  if (!camp) {
    const still = p.speed < 0.4 && !danger && g.state === 'playing';
    const fire = still ? fireNear(g, NEAR) : null;
    party.campT = fire ? (party.campT || 0) + dt : 0;
    if (party.campT < 2) return;
    const seats = seat(party, fire, level);
    party.campT = 0;
    if (!seats.size) return void (party.campT = -20);
    party.camp = { fire, seats, story: null, i: 0, t: 4, warm: 0 };
    if (!g.flags.campHint) {
      g.flags.campHint = true;
      g.toast('O grupo senta em volta do fogo. Fique por perto para ouvir.', 5);
    }
    return;
  }
  const c = camp.fire.center;
  if (danger || !camp.fire.rec.lit || Math.hypot(c.x - p.pos.x, c.z - p.pos.z) > LEAVE) return endCamp(party);
  for (const m of camp.seats.keys()) if (m.lost || m.mode !== 'follow' || m.fear?.mode) camp.seats.delete(m);
  if (!camp.seats.size) return endCamp(party);
  p.sanity = Math.min(1, p.sanity + dt * 0.008);
  p.energy = Math.min(1, p.energy + dt * 0.002);
  camp.t -= dt;
  if (camp.t > 0) return;
  if (!camp.story) {
    camp.story = nextStory(party);
    camp.i = 0;
    if (!camp.story) return void (camp.t = 30);
    if (camp.story.dinner) g.audio.duckTo?.(0.12, 60, 2.5); // o zumbido se cala
  }
  const line = camp.story.lines[camp.i++];
  if (!line) {
    // fim da história
    const who = new Set(camp.story.lines.map(([id]) => id));
    for (const m of camp.seats.keys()) if (who.has(m.char.id)) g.factions.addAffinity(m.char.id, 2);
    g.stats.add('stories');
    if (camp.story.dinner) {
      g.flags.dinner = true;
      g.stats.add('dinner');
      p.sanity = p.energy = 1;
      g.audio.duckTo?.(1, 0, 4);
      g.toast('O jantar, de novo. Sete lugares. Por um tempo, isto é uma casa.', 9, 'gold');
    }
    camp.story = null;
    camp.t = 16 + Math.random() * 14;
    return;
  }
  const [id, text, v] = line;
  const m = [...camp.seats.keys()].find((o) => o.char.id === id);
  const char = m?.char || FRIENDS.find((f) => f.id === id) || party.controlled;
  const at = m ? { x: m.pos.x, y: 1.1, z: m.pos.z } : null;
  // 'v' = a voz da introdução; as outras a legenda toca sozinha
  const intro = v ? IntroVoices.get(g.audio).play(id, text, { over: true, pos: at || undefined, gain: 1.6 }) : 0;
  const own = g.ui.subtitle(char.name, text, char.color, (intro || guessDuration(text)) + 0.5, { voiced: !!v });
  const dur = intro || own || guessDuration(text);
  party.quietUntil = g.time() + dur + 2;
  camp.speaker = m || null;
  camp.t = dur + (text.startsWith('…') ? 1.6 : 0.75);
}

export class CompanionCamp {
  /** Vai até o lugar na roda e senta. null = não há roda. */
  _camp(dt, level) {
    const camp = this.game.party.camp;
    const s = camp?.seats.get(this);
    if (!s) return null;
    this._stuck(dt, false);
    this.tc = null;
    const d = Math.hypot(s.x - this.pos.x, s.z - this.pos.z);
    this.seatT = (this.seatT || 0) + dt;
    if (d > 0.22 && !(this.seated && d < 0.6) && this.seatT < 14) return { moving: this._navTo(s.x, s.z, 1.5, dt, level), sit: false };
    this.seated = true;
    const yaw = Math.atan2(camp.fire.center.x - this.pos.x, camp.fire.center.z - this.pos.z);
    this.yaw += Math.atan2(Math.sin(yaw - this.yaw), Math.cos(yaw - this.yaw)) * Math.min(1, dt * 5);
    return { moving: false, sit: true };
  }
}
