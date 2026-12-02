// =============================================================================
// game/jerry/dialogue.js — Conversas com Jerry e com os Seguidores.
//   jerryDialogue(j)       a própria arara: oferecer sementes/água (domar),
//                          tocar (= lavagem cerebral), afastar-se em silêncio,
//                          falar mal (péssima ideia). Domado: carinho, seguir,
//                          pedir paz aos Seguidores, no-clip para outro nível.
//   followerDialogue(npc)  membros da facção 'jerry' (fanáticos).
//   jerryTalkOption(npc)   "Já ouviu falar de Jerry?" para os outros grupos.
// Formato dos nós: game/npc/dialogue.js ({ text, options: [{ label, run }] }).
// =============================================================================
import { FACTIONS } from '../factions/data.js';
import { socialOptions } from '../factions/dialogue.js';
import { npcKey, friendshipLine } from '../factions/friendship.js';
import { cardinal } from '../npc/data.js';
import { JERRY, LINES, RUMORS, SPEECH, FOLLOWER } from './data.js';
import { speak, followerVoice } from './voice.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];

/** Jerry fala (voz + bico mexendo) e devolve o texto entre aspas para o nó. */
const say = (j, line) => (j.speak(line), `"${line}"`);
/** Um Seguidor fala (voz pelo nome) e devolve o texto entre aspas. */
const fsay = (npc, line) => (speak(npc.game, followerVoice(npc.name), line, npc.pos), `"${line}"`);

/** Falar mal de Jerry: Seguidores por perto partem para cima de você. */
function insult(g, pos) {
  g.factions.addRep('jerry', -30, 'falou mal de Jerry');
  let n = 0;
  for (const o of g.world.current.npcs) {
    if (o.faction !== 'jerry' || o.dead || !o.ai || o.pos.distanceTo(pos) > 25) continue;
    o.ai.aggroPlayer = 25;
    g.factions.addAffinity(npcKey(o), -30);
    n++;
  }
  if (n) g.toast(`${n} Seguidor${n > 1 ? 'es' : ''} ouviu${n > 1 ? 'ram' : ''}. Eles vêm te buscar.`, 3);
}

export function jerryDialogue(j) {
  const g = j.game;
  const sys = g.jerry;
  sys.met = true;
  const bye = { label: 'Ir embora.', run: () => null };
  const back = { label: 'Voltar', run: () => jerryDialogue(j) };
  if (!sys.tamed) {
    const opts = [];
    if (g.inventory.has('sunflower_seeds')) {
      opts.push({
        label: 'Oferecer sementes de girassol',
        run: () => {
          g.inventory.remove('sunflower_seeds');
          sys.tame('sementes de girassol');
          j.eatT = 3.8;
          return { text: `Jerry quebra as sementes com o bico, uma por uma. Depois inclina a cabeça e te encara.\n\n${say(j, SPEECH.seeds)}`, options: [back, bye] };
        },
      });
    }
    if (g.inventory.has('almond_water')) {
      opts.push({
        label: 'Oferecer Água de Amêndoas',
        run: () => {
          g.inventory.remove('almond_water');
          if (Math.random() < JERRY.almondAccept) {
            sys.tame('Água de Amêndoas');
            return { text: `Jerry bebe da tampinha, aos golinhos. Arrepia as penas.\n\n${say(j, SPEECH.almond)}`, options: [back, bye] };
          }
          return { text: `${LINES.refusedWater} ${say(j, SPEECH.refused)}`, options: [back, bye] };
        },
      });
    }
    opts.push({
      label: 'Fazer carinho em Jerry',
      run: () => ({
        text: 'Sua mão para a centímetros das penas azuis. Jerry fecha os olhos, esperando.\n\n(Quem toca em Jerry sem domá-lo antes nunca mais é o mesmo.)',
        options: [
          { label: 'Tocar.', run: () => (sys.convertPlayer('Você tocou em Jerry.'), null) },
          { label: 'Recolher a mão.', run: () => ({ text: say(j, SPEECH.fear), options: [back, bye] }) },
        ],
      }),
    });
    opts.push({
      label: 'Afastar-se devagar, em silêncio',
      run: () => {
        j.stareT = 0;
        j.calmT = 25;
        g.factions.addRep('jerry', 1);
        return null;
      },
    });
    opts.push({
      label: 'Falar mal de Jerry',
      run: () => {
        insult(g, j.pos);
        j.calmT = 0;
        j.say(LINES.insulted, 3);
        if (j.state === 'perch' && !g.creative.active) j.goTo({ kind: 'player', ref: g.player });
        return null;
      },
    });
    return { text: `${say(j, pick(LINES.untamed))}\n\n(Uma arara-azul do tamanho de um gato. Fala como gente. Os olhos não piscam.)`, options: opts };
  }
  // ---- domado
  const opts = [];
  opts.push({
    label: 'Voar pelos olhos de Jerry',
    run: () => sys.control.begin(j) ? null : { text: 'Jerry não consegue criar um vínculo agora.', options: [back, bye] },
  });
  opts.push({
    label: 'Fazer carinho',
    run: () => {
      const now = g.time?.() ?? 0;
      if (now - sys.petT < 50) return { text: `Jerry se arrepia todo. ${say(j, SPEECH.vain)}`, options: [back] };
      sys.petT = now;
      g.player.sanity = Math.min(1, g.player.sanity + 0.15);
      return { text: 'As penas são quentes e macias. Por um instante o zumbido das lâmpadas some.\n\n(+sanidade)', options: [back, bye] };
    },
  });
  opts.push(
    sys.following
      ? { label: 'Fica aqui, Jerry.', run: () => ((sys.following = false), (j.state = j.home ? 'back' : 'hover'), { text: say(j, SPEECH.stay), options: [bye] }) }
      : { label: 'Vem comigo, Jerry!', run: () => ((sys.following = true), (j.state = 'follow'), { text: say(j, SPEECH.come), options: [bye] }) }
  );
  if (g.inventory.has('sunflower_seeds')) {
    opts.push({
      label: 'Jerry, me leva para outro nível (1× sementes)',
      run: () => {
        g.inventory.remove('sunflower_seeds');
        sys.following = true;
        j.state = 'follow';
        // a transição começa depois que a janela fecha (fechar volta o estado para 'playing')
        const go = () => (setTimeout(() => g.world.transition('random', { effect: 'noclip' }), 60), null);
        return { text: `${say(j, SPEECH.noclip)}\n\nJerry abre as asas. O corredor dobra para dentro.`, options: [{ label: '(Segurar firme.)', run: go }] };
      },
    });
  }
  if (!sys.blessed) {
    opts.push({
      label: 'Pede para os Seguidores me deixarem em paz?',
      run: () => {
        sys.blessed = true;
        g.factions.rep.jerry = Math.max(g.factions.rep.jerry ?? 0, 60);
        g.toast('Seguidores de Jerry agora te veem como ALIADO.', 4);
        return { text: `${say(j, SPEECH.bless)}\n\nOs Seguidores, de longe, se curvam.`, options: [back, bye] };
      },
    });
  }
  opts.push({
    label: 'Você pode devolver quem você converteu?',
    run: () => ({ text: `${say(j, SPEECH.giveBack)} Jerry inclina a cabeça.${sys.converted ? `\n\n(${sys.converted} pessoa${sys.converted > 1 ? 's' : ''} tocaram em Jerry desde que você chegou.)` : ''}`, options: [back] }),
  });
  opts.push(bye);
  return { text: say(j, pick(LINES.tamed)), options: opts };
}

/** Seguidores de Jerry (fanáticos; não podem ser recrutados). */
export function followerDialogue(npc) {
  const g = npc.game;
  const F = FACTIONS.jerry;
  const back = { label: 'Voltar', run: () => followerDialogue(npc) };
  const bye = { label: 'Até mais.', run: () => null };
  if (g.factions.hostileToPlayer('jerry') && !g.jerry.tamed) return { text: `${npc.name} sorri sem piscar. ${fsay(npc, FOLLOWER.hostile)}`, options: [bye] };
  const st = g.factions.stance('jerry').id;
  const greet = g.jerry.tamed ? FOLLOWER.tamedGreet : st === 'ally' || st === 'friendly' ? F.greet.friendly : st === 'unfriendly' ? F.greet.unfriendly : F.greet.neutral;
  const opts = [];
  opts.push({
    label: 'Quem é Jerry?',
    run: () => {
      g.flags.journalTips?.add('Jerry (Entidade 7): arara-azul que fala. Tocar nele sem domá-lo = virar Seguidor. Domar: sementes de girassol (ou Água de Amêndoas) ANTES do toque.');
      return { text: `${fsay(npc, FOLLOWER.who)}\n\n(Os olhos dele não piscam.)`, options: [back] };
    },
  });
  opts.push({
    label: 'Todos saúdam Jerry!',
    run: () => {
      g.factions.addRep('jerry', 4);
      g.factions.addAffinity(npcKey(npc), 5);
      return { text: `${fsay(npc, FOLLOWER.hail)} (Seguidores de Jerry gostaram disso.)`, options: [back] };
    },
  });
  opts.push({
    label: 'Onde está Jerry?',
    run: () => {
      const j = g.world.current.jerry;
      if (!j) return { text: fsay(npc, FOLLOWER.where), options: [back] };
      const d = Math.round(j.pos.distanceTo(npc.pos));
      return { text: `"Jerry está a ${d} passos, para o ${cardinal(j.pos.x - npc.pos.x, j.pos.z - npc.pos.z)}. Vá. Toque. Seja feliz."`, options: [back] };
    },
  });
  opts.push({
    label: 'Tentar tirar ele(a) dessa',
    run: () => {
      g.factions.addAffinity(npcKey(npc), -3);
      return { text: `${npc.name} te olha por um bom tempo.\n\n${fsay(npc, FOLLOWER.deprogram)} (A lavagem cerebral de Jerry é irreversível.)`, options: [back] };
    },
  });
  if (npc.shop || npc.role === 'trader') opts.push({ label: 'Quero negociar.', run: () => (g.ui.openTrade(npc), undefined) });
  opts.push(...socialOptions(npc, back).filter((o) => !/^Provocar/.test(o.label)));
  opts.push({
    label: 'Jerry é só um passarinho feio.',
    run: () => {
      insult(g, npc.pos);
      return { text: `${npc.name} para de sorrir.\n\n${fsay(npc, LINES.insulted)}`, options: [{ label: 'Correr', run: () => null }] };
    },
  });
  opts.push(bye);
  fsay(npc, greet);
  return { text: `${greet}\n\n(${friendshipLine(g, npc)} · Seguidores de Jerry: ${g.factions.stance('jerry').label})`, options: opts };
}

/** "Já ouviu falar de Jerry?" — dica dos outros grupos. */
export function jerryTalkOption(npc, back) {
  if (npc.faction === 'jerry') return null;
  const g = npc.game;
  return {
    label: 'Já ouviu falar de Jerry?',
    run: () => {
      g.flags.journalTips?.add('Jerry (Entidade 7): ofereça sementes de girassol ANTES de qualquer toque. Sem sementes, não encare, afaste-se em silêncio e não fale mal dele.');
      return { text: RUMORS[npc.faction] || RUMORS.independentes, options: [back] };
    },
  };
}
