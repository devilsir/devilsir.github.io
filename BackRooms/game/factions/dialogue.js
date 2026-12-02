// =============================================================================
// game/factions/dialogue.js — Conversas com membros de facções.
// Nós de diálogo no formato de game/npc/dialogue.js:
//   { text, options: [{ label, run: () => nó | null | undefined }] }
// Opções sociais: negociar (comprar/vender/trocar/vender gravações), perguntar
// sobre o andar, presentear (amizade), pedir trabalho, provocar e roubar.
// =============================================================================
import { FACTIONS } from './data.js';
import { ITEMS } from '../items.js';
import { BIOMES } from '../biomes.js';
import { chatOption, friendshipLine, remember, npcKey } from './friendship.js';
import { recruitOption } from '../party/recruit.js';
import { followerDialogue, jerryTalkOption } from '../jerry/dialogue.js';

const GIFTS = ['almond_water', 'ration', 'battery', 'record', 'part'];
const GIFT_VALUE = { almond_water: 9, ration: 5, battery: 5, record: 7, part: 4 };

function stanceText(game, npc) {
  const st = game.factions.stance(npc.faction).id;
  const F = FACTIONS[npc.faction];
  const aff = game.factions.npcAffinity(npcKey(npc));
  if (aff >= 40) return `${npc.name} sorri ao te ver. "Meu amigo!"`;
  if (st === 'ally' || st === 'friendly') return F.greet.friendly;
  if (st === 'unfriendly') return F.greet.unfriendly;
  return F.greet.neutral;
}

/** Opções sociais (usadas por membros e também por guardas/comerciantes antigos). */
export function socialOptions(npc, back) {
  const g = npc.game;
  const F = FACTIONS[npc.faction];
  if (!F) return [];
  remember(g, npc);
  const opts = [];
  opts.push(chatOption(npc, back));
  if (F.recruitable !== false) opts.push(recruitOption(npc, back));
  const jt = jerryTalkOption(npc, back);
  if (jt) opts.push(jt);
  opts.push({
    label: 'Como estão as coisas neste andar?',
    run: () => {
      const level = g.world.current;
      const fl = g.factions.floor(level.id);
      const enemies = Object.keys(FACTIONS).filter((f) => f !== npc.faction && g.factions.hostile(npc.faction, f)).map((f) => FACTIONS[f].name);
      const text = `${g.factions.describeFloor(level.id)}\n\n${F.lore}${enemies.length ? `\n\nNão confiamos em: ${enemies.join(', ')}.` : ''}${fl?.owner === npc.faction && fl.challenger ? `\n\nSe quiser ajudar: traga suprimentos, faça trabalhos e não ajude ${FACTIONS[fl.challenger].name}.` : ''}`;
      g.flags.journalTips.add(`${BIOMES[level.id]?.name || level.id}: ${g.factions.describeFloor(level.id)}`);
      return { text, options: [back] };
    },
  });
  const gifts = GIFTS.filter((id) => g.inventory.has(id));
  if (gifts.length) {
    opts.push({
      label: `Presentear (${gifts.map((id) => ITEMS[id].short || ITEMS[id].name.split(' ')[0]).join('/')})`,
      run: () => ({
        text: 'O que você quer dar?',
        options: [
          ...gifts.map((id) => ({
            label: `Dar 1× ${ITEMS[id].name}`,
            run: () => {
              g.inventory.remove(id);
              g.factions.addRep(npc.faction, GIFT_VALUE[id] || 4, 'presente');
              g.factions.addAffinity(npcKey(npc), 12);
              g.audio.pickup();
              return { text: `${npc.name} guarda o presente. "Não vou esquecer isso."`, options: [back] };
            },
          })),
          back,
        ],
      }),
    });
  }
  if (!F.neutral) {
    opts.push({
      label: 'Provocar',
      run: () => {
        g.factions.addRep(npc.faction, -12, 'provocação');
        g.factions.addAffinity(npcKey(npc), -25);
        if (npc.ai) npc.ai.aggroPlayer = 12;
        g.audio.mumble?.(npc.pos);
        return null;
      },
    });
    opts.push({
      label: 'Tentar roubar algo da mochila',
      run: () => {
        const ok = Math.random() < (g.player.crouching ? 0.55 : 0.35);
        if (ok) {
          const pool = ['battery', 'ration', 'part', 'almond_water', 'tape'];
          const id = pool[Math.floor(Math.random() * pool.length)];
          g.inventory.add(id, 1);
          g.audio.pickup();
          g.factions.addRep(npc.faction, -2);
          return { text: `Você pega 1× ${ITEMS[id].name} sem ${npc.name} perceber.`, options: [back] };
        }
        g.factions.addRep(npc.faction, -25, 'roubo');
        g.factions.addAffinity(npcKey(npc), -50);
        if (npc.ai) npc.ai.aggroPlayer = 20;
        return { text: `"LADRÃO!" ${npc.name} te empurra.`, options: [{ label: 'Correr', run: () => null }] };
      },
    });
  }
  return opts;
}

/** Diálogo completo de um membro de comunidade. */
export function memberDialogue(npc) {
  const g = npc.game;
  const F = FACTIONS[npc.faction];
  const back = { label: 'Voltar', run: () => memberDialogue(npc) };
  const bye = { label: 'Até mais.', run: () => null };
  if (F.converts) return followerDialogue(npc);
  if (g.factions.hostileToPlayer(npc.faction)) return { text: `${npc.name} não quer conversa. "Some daqui antes que eu chame os outros."`, options: [bye] };
  const opts = [];
  if (npc.shop || npc.kind === 'trader') opts.push({ label: 'Quero negociar.', run: () => (g.ui.openTrade(npc), undefined) });
  if (!F.neutral) {
    opts.push({
      label: 'Tem algum trabalho para mim?',
      run: () => {
        if (g.quests.active.length >= 5) return { text: 'Você já está cheio de tarefas.', options: [back] };
        const q = g.quests.offer('guard', npc);
        if (!q) return { text: 'Nada agora.', options: [back] };
        return {
          text: `${q.title}\n\n${q.desc}\n\nRecompensa: ${g.quests.describeReward(q.reward)} (e a gratidão de ${F.name})`,
          options: [
            {
              label: 'Aceito.',
              run: () => {
                q.faction = npc.faction;
                g.quests.accept(q);
                g.factions.addRep(npc.faction, 3);
                return { text: 'Anotado no seu diário. Volte vivo.', options: [back] };
              },
            },
            back,
          ],
        };
      },
    });
  }
  const turnIns = g.quests.turnInOptions({ kind: 'guard' }).map((q) => ({
    label: `Entregar: ${q.title}`,
    run: () => {
      g.factions.addRep(npc.faction, 6, 'missão');
      g.factions.support(npc.faction, 4);
      return { text: g.quests.turnIn(q, npc), options: [back, bye] };
    },
  }));
  opts.push(...turnIns, ...socialOptions(npc, back), bye);
  const aff = g.factions.npcAffinity(npcKey(npc));
  return { text: `${stanceText(g, npc)}${aff <= -30 ? '\n(Ele te olha com raiva.)' : ''}\n\n(${friendshipLine(g, npc)} · ${F.name}: ${g.factions.stance(npc.faction).label})`, options: opts };
}
