// =============================================================================
// game/party/talents.js — No que cada amigo é bom (só vale com ele por perto, ou
// quando é ele que você controla).
//   Bia     Roteirista     a sanidade cai mais devagar; no aperto, te acalma
//   Caio    Ouvido         percebe entidades através das paredes e diz o lado
//   Duda    Eletricista    a lanterna gasta menos; quase sem pilha, dá um jeito
//   Rafa    Cozinheiro     comida e bebida rendem 50% mais
//   Lia     Cética         sustos e vozes falsas não abalam a sanidade
//   Tiago   Dono da casa   sente onde há passagens
//   Nando   Diretor        fotos e vídeos valem 20% mais
// talentOf(game, id) → o amigo presente (ou { controlled: true }) ou null.
// updateTalents() é chamado por PartySystem.update.
// =============================================================================
import { bearing } from '../npc/express.js';
import { say } from './aware.js';
import { fill } from '../npc/lines.js';
import { TALENT } from './lines.js';

export const TALENTS = {
  bia: { name: 'Roteirista', desc: 'com ela por perto a sanidade cai 25% mais devagar e, no aperto, ela te acalma' },
  caio: { name: 'Ouvido de som', desc: 'escuta entidades através das paredes e diz de que lado vêm' },
  duda: { name: 'Eletricista', desc: 'a lanterna gasta 30% menos e, quase sem pilha, ela dá um jeito' },
  rafa: { name: 'Cozinheiro', desc: 'comida e bebida rendem 50% mais' },
  lia: { name: 'Cética', desc: 'sustos e vozes falsas quase não abalam a sua sanidade' },
  tiago: { name: 'Dono da casa', desc: 'sente corrente de ar: diz onde há uma passagem' },
  nando: { name: 'Diretor', desc: 'fotos e vídeos valem 20% mais' },
};
const NEAR = 14;
const pick = (l) => l[Math.floor(Math.random() * l.length)];

export function talentOf(game, id) {
  if (game.party.controlled.id === id) return { controlled: true };
  return game.party.members.find((m) => m.char.id === id && !m.downed && !(m.drop > 0) && m.visibleOrHidden && m.pos.distanceTo(game.player.pos) < NEAR) || null;
}

/** Multiplicador do consumo (jogador: survival.js). */
export const drainMul = (game, what) => (what === 'sanity' ? (talentOf(game, 'bia') ? 0.75 : 1) : talentOf(game, 'duda') ? 0.7 : 1);

/** Um evento assustador vai mexer na sanidade? Com a Lia por perto, quase nada. */
export function shieldSanity(game, fn) {
  const p = game.player;
  const before = p.sanity;
  const r = fn();
  if (p.sanity < before && talentOf(game, 'lia')) p.sanity = before - (before - p.sanity) * 0.25;
  return r;
}


export function updateTalents(party, dt, level) {
  party.talT = (party.talT || 0) - dt;
  if (party.talT > 0) return;
  party.talT = 0.5;
  const g = party.game;
  const p = g.player;
  const now = g.time();
  const cd = (party.talentAt ||= {}); // { talento: quando pode de novo }
  const ready = (k) => now > (cd[k] ?? 0) && !(g.ui.subT > 0); // espera quem está falando
  const danger = level.entities.some((e) => e.active && e.state === 'chase');

  // Bia: "olha pra mim"
  const bia = talentOf(g, 'bia');
  if (bia && p.sanity < 0.3 && ready('bia') && !danger) {
    cd.bia = now + 200;
    p.sanity = Math.min(1, p.sanity + 0.16);
    if (bia.char) g.ui.subtitle('Bia', pick(TALENT.bia), bia.char.color, 3.4);
  }
  // Duda: gambiarra na lanterna
  const duda = talentOf(g, 'duda');
  if (duda && p.battery < 0.1 && ready('duda') && !danger && !p.hidden) {
    cd.duda = now + 260;
    p.battery = Math.min(1, p.battery + 0.4);
    g.audio.playSample?.('switch', { gain: 0.4 });
    if (duda.char) g.ui.subtitle('Duda', pick(TALENT.duda), duda.char.color, 3.2);
    else g.toast('Você raspa os contatos da lanterna. Dura mais um pouco.', 3);
  }
  if (p.hidden || level.safe) return;
  // Caio: ouve através das paredes
  const caio = talentOf(g, 'caio');
  if (caio && ready('caio')) {
    let best = null;
    let bd = 21;
    for (const e of level.entities) {
      if (!e.active || e.frozen || e.o.freezeWhenSeen || e.state === 'chase') continue; // o Observado não faz barulho
      const d = e.pos.distanceTo(p.pos);
      if (d < bd && d > 6 && level.collision.segmentBlocked(p.pos.x, p.pos.z, e.pos.x, e.pos.z)) {
        bd = d;
        best = e;
      }
    }
    if (best) {
      const text = `${fill(TALENT.caio, bearing(g, best.pos))} (uns ${Math.round(bd / 5) * 5} m)`;
      if (caio.char ? say(party, caio, text) : (g.toast(`Você escuta: ${text}`, 3), true)) {
        cd.caio = now + 40;
        best._calledAt = now;
      }
    }
  }
  // Tiago: sente as passagens
  const tiago = talentOf(g, 'tiago');
  if (tiago && ready('tiago') && !danger && now > 30) {
    let best = null;
    let bd = 45;
    for (const o of level.portals) {
      if (!o.position || !o.target) continue;
      const d = Math.hypot(o.position.x - p.pos.x, o.position.z - p.pos.z);
      if (d < bd && d > 7) {
        bd = d;
        best = o;
      }
    }
    if (best) {
      const text = `${fill(TALENT.tiago, bearing(g, best.position))} (uns ${Math.round(bd / 5) * 5} m)`;
      if (tiago.char ? say(party, tiago, text) : (g.toast(text, 3), true)) cd.tiago = now + 110;
    }
  }
}

/** Lia comenta um barulho falso (events.js). */
export function liaShrugs(game) {
  const lia = talentOf(game, 'lia');
  if (lia?.char && Math.random() < 0.5) say(game.party, lia, pick(TALENT.lia));
}
