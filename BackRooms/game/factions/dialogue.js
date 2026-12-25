// =============================================================================
// game/factions/dialogue.js — Conversas com pessoas de grupos (e com guardas,
// comerciantes e sobreviventes "clássicos", que usam as mesmas opções sociais).
//   Raiz: negociar · trabalho · entregar · conversar… · chamar · presentear ·
//         arrumar confusão… · tchau
//   Conversar: papo, como veio parar aqui, medo, o andar, Jerry
// As falas moram em game/npc/lines.js (têm voz gravada). Nós: game/ui/dialogue.js.
// =============================================================================
import { FACTIONS } from './data.js';
import { ITEMS } from '../items.js';
import { BIOMES } from '../biomes.js';
import { chatOption, remember, npcKey } from './friendship.js';
import { recruitOption } from '../party/recruit.js';
import { followerDialogue, jerryTalkOption } from '../jerry/dialogue.js';
import { GREET, HELLO_FRIEND, HELLO_AGAIN, ORIGIN, FEARS, FLOOR, BYE, REPLY } from '../npc/lines.js';

const GIFTS = ['almond_water', 'ration', 'battery', 'record', 'part'];
const GIFT_VALUE = { almond_water: 9, ration: 5, battery: 5, record: 7, part: 4 };
const pick = (l) => l[Math.floor(Math.random() * l.length)];
/** Cada pessoa conta sempre a mesma história. */
const mine = (npc, list) => list[[...npc.name].reduce((n, c) => n + c.charCodeAt(0), 0) % list.length];

/** Saudação: pela amizade, pela fama com o grupo e por quando se falaram. */
export function greetLine(npc) {
  const g = npc.game;
  const F = FACTIONS[npc.faction];
  const aff = g.factions.npcAffinity(npcKey(npc));
  const now = g.time?.() ?? 0;
  const again = now - (npc._talkedAt ?? -999) < 40;
  npc._talkedAt = now;
  if (again) return pick(HELLO_AGAIN);
  if (aff >= 40) return pick(HELLO_FRIEND);
  const st = g.factions.stance(npc.faction).id;
  const key = st === 'ally' || st === 'friendly' ? 'friendly' : st === 'unfriendly' ? 'unfriendly' : 'neutral';
  return pick([F.greet[key], ...(GREET[npc.faction]?.[key] || [])]);
}

/** Despedida falada enquanto você se afasta (UI._endTalk). */
export function byeLine(npc) {
  const list = BYE[npc.faction];
  return list && !npc.game.factions.hostileToPlayer(npc.faction) ? pick(list) : null;
}

/** "Conversar": tudo que é papo num lugar só. */
function talkMenu(npc, back, extra = []) {
  const g = npc.game;
  const F = FACTIONS[npc.faction];
  const again = { label: 'Voltar', run: () => talkMenu(npc, back, extra) };
  const first = (k, n) => {
    if ((npc._told ||= {})[k]) return;
    npc._told[k] = true;
    g.factions.addAffinity(npcKey(npc), n);
  };
  const opts = [chatOption(npc, again), ...extra.map((f) => f(again))];
  if (ORIGIN[npc.faction]) opts.push({ label: 'Como você veio parar aqui?', run: () => (first('origin', 4), { text: mine(npc, ORIGIN[npc.faction]), options: [again] }) });
  if (FEARS[npc.faction]) opts.push({ label: 'O que te assusta neste lugar?', run: () => (first('fear', 3), { text: FEARS[npc.faction], mood: 'scared', options: [again] }) });
  opts.push({
    label: 'Como estão as coisas neste andar?',
    run: () => {
      const level = g.world.current;
      const fl = g.factions.floor(level.id);
      const foes = Object.keys(FACTIONS).filter((f) => f !== npc.faction && g.factions.hostile(npc.faction, f)).map((f) => FACTIONS[f].name);
      const info = [g.factions.describeFloor(level.id), foes.length ? `Inimigos deles: ${foes.join(', ')}.` : '', fl?.owner === npc.faction && fl.challenger ? `Para ajudar: suprimentos, trabalhos, e nada para ${FACTIONS[fl.challenger].name}.` : ''].filter(Boolean).join(' ');
      g.flags.journalTips.add(`${BIOMES[level.id]?.name || level.id}: ${g.factions.describeFloor(level.id)}`);
      return { text: `${FLOOR[npc.faction]}\n\n(${info.replace(/[()]/g, '')})`, options: [again] };
    },
  });
  const jt = jerryTalkOption(npc, again);
  if (jt) opts.push(jt);
  opts.push(back);
  return { text: F ? pick(['Fala.', 'Olha…', 'Hm.']) : 'Hm.', options: opts };
}

/** Opções sociais. `extra`: funções (voltar) → opção, somadas ao menu Conversar. */
export function socialOptions(npc, back, extra = []) {
  const g = npc.game;
  const F = FACTIONS[npc.faction];
  if (!F) return [];
  remember(g, npc);
  const opts = [{ label: 'Conversar…', say: '', tone: 'talk', run: () => talkMenu(npc, back, extra) }];
  if (F.recruitable !== false) opts.push(recruitOption(npc, back));
  const gifts = GIFTS.filter((id) => g.inventory.has(id));
  if (gifts.length) {
    opts.push({
      label: 'Trouxe uma coisa pra você.',
      run: () => ({
        text: `${REPLY.forMe}\n\n(O que você quer dar?)`,
        options: [
          ...gifts.map((id) => ({
            label: `Dar 1× ${ITEMS[id].name}`,
            say: 'Toma, é seu.',
            tone: 'gift',
            run: () => {
              g.inventory.remove(id);
              g.factions.addRep(npc.faction, GIFT_VALUE[id] || 4, 'presente');
              g.factions.addAffinity(npcKey(npc), 12);
              g.audio.pickup();
              return { text: pick(REPLY.thanks), mood: 'happy', options: [back] };
            },
          })),
          back,
        ],
      }),
    });
  }
  if (!F.neutral) {
    const calm = { label: 'Deixa pra lá.', say: '', tone: 'leave', run: back.run };
    opts.push({
      label: 'Arrumar confusão…',
      say: '',
      tone: 'bad',
      run: () => ({
        text: '(Pensa bem: os outros do grupo vão ficar sabendo.)',
        options: [
          {
            label: 'Provocar',
            say: 'Você tá me encarando por quê?',
            run: () => {
              g.factions.addRep(npc.faction, -12, 'provocação');
              g.factions.addAffinity(npcKey(npc), -25);
              if (npc.ai) npc.ai.aggroPlayer = 12;
              return { text: pick(REPLY.provoked), mood: 'angry', options: [{ label: '(Recuar.)', tone: 'leave', run: () => null }] };
            },
          },
          {
            label: 'Tentar roubar algo da mochila',
            say: '',
            run: () => {
              if (Math.random() < (g.player.crouching ? 0.55 : 0.35)) {
                const id = pick(['battery', 'ration', 'part', 'almond_water', 'tape']);
                g.inventory.add(id, 1);
                g.audio.pickup();
                g.factions.addRep(npc.faction, -2);
                return { text: `(Você pega 1× ${ITEMS[id].name} sem ${npc.name} perceber.)`, options: [back] };
              }
              g.factions.addRep(npc.faction, -25, 'roubo');
              g.factions.addAffinity(npcKey(npc), -50);
              if (npc.ai) npc.ai.aggroPlayer = 20;
              return { text: REPLY.robbed, mood: 'angry', options: [{ label: '(Correr.)', tone: 'leave', run: () => null }] };
            },
          },
          calm,
        ],
      }),
    });
  }
  return opts;
}

/** Oferta de missão. */
export function jobNode(npc, back, thanks = '') {
  const g = npc.game;
  if (g.quests.active.length >= 5) return { text: REPLY.busy, mood: 'no', options: [back] };
  const q = g.quests.offer('guard', npc);
  if (!q) return { text: REPLY.noJob, mood: 'no', options: [back] };
  return {
    text: `${REPLY.job}\n\n(${`${q.title}. ${q.desc}`.replace(/[()]/g, '')})\n\n(Recompensa: ${g.quests.describeReward(q.reward).replace(/[()]/g, '')}${thanks})`,
    options: [
      {
        label: 'Eu aceito.',
        tone: 'job',
        run: () => {
          if (npc.member) {
            q.faction = npc.faction;
            g.factions.addRep(npc.faction, 3);
          }
          g.quests.accept(q);
          return { text: `${REPLY.accept}\n\n(Anotado no diário, tecla J.)`, mood: 'yes', options: [back] };
        },
      },
      { label: 'Agora não.', run: back.run },
    ],
  };
}

/** Diálogo completo de um membro de comunidade. */
export function memberDialogue(npc, again = false) {
  const g = npc.game;
  const F = FACTIONS[npc.faction];
  const back = { label: 'Voltar', run: () => memberDialogue(npc, true) };
  const bye = { label: 'Até mais.', run: () => null };
  if (F.converts) return followerDialogue(npc);
  if (g.factions.hostileToPlayer(npc.faction)) return { text: REPLY.hostile, mood: 'angry', options: [bye] };
  const opts = [];
  if (npc.shop || npc.kind === 'trader') opts.push({ label: 'Quero negociar.', run: () => (g.ui.openTrade(npc), undefined) });
  if (!F.neutral) opts.push({ label: 'Tem algum trabalho pra mim?', run: () => jobNode(npc, back, ` e a gratidão de ${F.name}`) });
  for (const q of g.quests.turnInOptions({ kind: 'guard' })) {
    opts.push({
      label: `Entregar: ${q.title}`,
      say: 'Aqui está o que você pediu.',
      run: () => {
        g.factions.addRep(npc.faction, 6, 'missão');
        g.factions.support(npc.faction, 4);
        return { text: g.quests.turnIn(q, npc), mood: 'happy', options: [back, bye] };
      },
    });
  }
  opts.push(...socialOptions(npc, back), bye);
  const aff = g.factions.npcAffinity(npcKey(npc));
  return { text: again ? pick(REPLY.more) : greetLine(npc), mood: aff <= -30 ? 'angry' : aff >= 40 ? 'happy' : undefined, options: opts };
}
