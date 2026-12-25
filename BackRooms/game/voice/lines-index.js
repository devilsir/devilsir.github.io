// =============================================================================
// game/voice/lines-index.js — Lista [voz, fala] de tudo o que precisa de gravação.
// Só o gerador (tools/voices/gen_npc_voices.mjs) usa; o jogo não carrega isto.
// Fala nova num arquivo de textos já entra sozinha; categoria nova: acrescente aqui.
// =============================================================================
import * as N from '../npc/lines.js';
import * as P from '../party/lines.js';
import { FACTIONS } from '../factions/data.js';
import { BIOME_TIPS, GREETINGS } from '../lore.js';
import { RUMORS } from '../jerry/data.js';
import { BY_FACTION } from './cast.js';
import { beats } from './parts.js';

const FR = ['bia', 'caio', 'duda', 'rafa', 'lia', 'tiago'];
const all = (o) => Object.values(o).flat();
const turns = (t) => N.BEARINGS.map((w) => N.fill(t, w));

export function allLines() {
  const out = new Map();
  const add = (voice, ...texts) => {
    for (const t of texts.flat(9)) for (const b of beats(t)) if (!b.aside) out.set(`${voice}|${b.say}`, [voice, b.say]);
  };
  for (const v of ['m4', 'f3']) add(v, N.SMALLTALK.jerry, N.TALKS.jerry, N.FLOOR.jerry);
  for (const [f, by] of Object.entries(BY_FACTION)) {
    if (f === 'jerry') continue;
    for (const v of Object.values(by).map((o) => o[0])) {
      add(v, all(FACTIONS[f].greet), all(N.GREET[f]), N.HELLO_FRIEND, N.HELLO_AGAIN, N.ORIGIN[f], N.SMALLTALK[f], N.TALKED_OUT, N.FLOOR[f], N.FEARS[f], N.BYE[f], all(N.REPLY), N.YES[f], N.NO[f], N.FILL, N.SHOUT);
      add(v, turns(N.WARN.loud), turns(N.WARN.quiet), N.WARN.still, N.TALKS[f] || [], RUMORS[f], P.RECRUIT_CHAT[f], P.FEEL, P.REPLY.wait, P.REPLY.follow, P.REPLY.more);
      if (N.CHATTY.includes(f)) add(v, N.TALKS._, N.TIP_TALK);
      if (f === 'meg') add(v, all(BIOME_TIPS), GREETINGS.guard);
      if (f === 'bntg') add(v, N.RUMOR, GREETINGS.trader);
      if (f === 'independentes') add(v, all(N.SURVIVOR), GREETINGS.survivor);
    }
  }
  add('clark', all(N.CLARK), N.FILL);
  add('m2', all(N.PAT)); // o atendente do Nível 40
  add('m1', all(N.RADIO)); // transmissões da M.E.G. e o telefone (game/events.js)
  add('f2', all(N.PHONE));

  for (const v of FR) {
    add(v, P.CHAT[v] || [], P.CHAT._, P.TALK[v] || [], P.TALK._, P.FEEL, all(P.REPLY), all(P.PANIC).filter((t) => t !== P.PANIC.quiet), turns(P.PANIC.quiet));
    add(v, turns(P.WATCH.chase), P.WATCH.see.map(turns), P.WATCH.item, P.WATCH.lost, P.WATCH.down, P.WATCH.saved, P.ECHO.far, P.ECHO.self);
    if (P.PEOPLE[v]) add(v, all(P.PEOPLE[v]));
    add(v, all(P.AGAIN), P.CROWDED, N.FILL);
    const tal = P.TALENT[v];
    if (tal) add(v, typeof tal === 'string' ? turns(tal) : tal);
    if (P.ECHO[v]) add(v, P.ECHO[v]);
    for (const s of P.STORIES) for (const [who, t] of s.lines) if (who === v || typeof who === 'number') add(v, t);
  }
  for (const by of [...Object.values(P.ARRIVE), ...Object.values(P.REACT)]) for (const [who, t] of Object.entries(by)) add(who, t);
  for (const [who, t, v] of P.DINNER) if (!v) add(who, t);
  for (const [who, t] of P.NUDGE) add(who, t);
  // o Nando só fala como companheiro quando você controla outra pessoa: o essencial
  add('nando', N.PLAYER, P.SCATTERED, P.CHAT.nando, P.TALK.nando, P.FEEL, P.PANIC.flee, P.PANIC.hurt, P.PANIC.dying, P.WATCH.lost, P.WATCH.down, P.WATCH.saved, turns(P.WATCH.chase), N.FILL);
  return [...out.values()];
}
