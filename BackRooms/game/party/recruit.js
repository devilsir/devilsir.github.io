// =============================================================================
// game/party/recruit.js — Recrutar pessoas para o seu grupo.
// - Qualquer pessoa sem grupo (andarilhos, sobreviventes que você ajudou) ou
//   membro de facção (M.E.G., B.N.T.G., Errantes, Culto, Saqueadores) pode ser
//   convidada. Seguidores de Jerry NÃO: a lavagem cerebral é irreversível.
// - Chance = lealdade ao grupo (LOYALTY em factions/data.js) × amizade com a
//   pessoa × sua reputação com o grupo dela (+ água/créditos oferecidos).
// - Recrutar alguém de uma facção custa reputação com ela (−18) e enfraquece o
//   domínio dela no andar; se outros membros virem, piora (amizade deles cai e
//   podem partir para cima de você).
// - O recrutado vira um Companion (mesmo corpo/avatar do NPC): segue, espera,
//   luta (armado se era da M.E.G./Saqueadores), pode ser controlado com Q.
//   Amizade baixa demais (ou ser deixado esperando sozinho) → ele vai embora.
// - spawnPersonNPC(): volta a ser NPC (dispensado, desertou, ou convertido por Jerry).
// =============================================================================
import { FACTIONS, LOYALTY } from '../factions/data.js';
import { makeController } from '../factions/behavior.js';
import { createNPC } from '../npc/index.js';
import { clearFear } from '../npc/fear.js';
import { npcKey, remember, friendshipLine } from '../factions/friendship.js';
import { ITEMS } from '../items.js';

/** Máximo de companheiros além de quem você controla. */
export const MAX_PARTY = 7;
const RETRY = 60; // s até poder convidar a mesma pessoa de novo
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** Pode convidar? { ok, why } */
export function canRecruit(game, npc) {
  const F = FACTIONS[npc.faction];
  if (!F || npc.kind === 'captain' || npc.dead || npc.leaving) return { ok: false, why: 'Não dá.' };
  if (F.recruitable === false) return { ok: false, why: `${npc.name} sorri sem piscar. "Eu já tenho um grupo. Eu tenho Jerry."` };
  if (game.party.members.length >= MAX_PARTY) return { ok: false, why: `Seu grupo já tem gente demais (${MAX_PARTY}). Dispense alguém antes.` };
  if (game.factions.hostileToPlayer(npc.faction)) return { ok: false, why: `${npc.name} cospe no chão. "Com você? Nunca."` };
  if (game.factions.npcAffinity(npcKey(npc)) < -20) return { ok: false, why: `"Depois do que você fez? Esquece."` };
  return { ok: true };
}

/** Chance (0..1) de aceitar. `bonus` = água/créditos oferecidos. */
export function recruitChance(game, npc, bonus = 0) {
  const f = npc.faction;
  const loyalty = LOYALTY[f] ?? 0.5;
  const aff = game.factions.npcAffinity(npcKey(npc));
  const st = game.factions.stance(f).id;
  let c = 0.6 - loyalty * 0.55 + (aff / 100) * 0.55;
  c += { ally: 0.1, friendly: 0.05, unfriendly: -0.1 }[st] || 0;
  if (npc.helped) c += 0.25;
  // colegas do mesmo grupo por perto pesam contra
  const level = game.world.current;
  const peers = level.npcs.filter((o) => o !== npc && !o.dead && o.faction === f && o.pos.distanceTo(npc.pos) < 10).length;
  if (!FACTIONS[f]?.neutral) c -= Math.min(0.2, peers * 0.05);
  return clamp(c + bonus, 0.02, 0.95);
}

const pct = (c) => `${Math.round(c * 100)}%`;

const YES = {
  meg: '"Ordens são ordens… mas lá fora quem morre é gente. Tô contigo."',
  bntg: '"Negócio fechado. Sócio, não empregado, entendeu?"',
  errantes: '"Andar sozinho cansa. Bora."',
  culto: '"O zumbido me disse que você viria. Eu vou."',
  saqueadores: '"Cansei desses canos. Mas se me trair, já era."',
  independentes: '"Sério? Eu… eu adoraria. Obrigado!"',
};
const NO = {
  meg: '"Não abandono meu posto. Mas valeu a consideração."',
  bntg: '"Sem chance. Meus clientes precisam de mim."',
  errantes: '"Ainda não. Talvez no próximo corredor."',
  culto: '"Minha família é o Culto. Vá em paz."',
  saqueadores: '"Ha! Tu não paga o suficiente."',
  independentes: '"Não te conheço direito ainda… quem sabe depois."',
};

/** Opção "Chamar para o grupo" (entra no diálogo de NPCs). */
export function recruitOption(npc, back) {
  const g = npc.game;
  const check = canRecruit(g, npc);
  const label = check.ok ? `Chamar ${npc.name} para o seu grupo (${pct(recruitChance(g, npc))})` : `Chamar ${npc.name} para o seu grupo`;
  return {
    label,
    run: () => {
      remember(g, npc);
      if (!check.ok) return { text: check.why, options: [back] };
      const now = g.time?.() ?? 0;
      if (npc._recruitAt !== undefined && now - npc._recruitAt < RETRY) return { text: `"Já te respondi. Me dá um tempo."`, options: [back] };
      const F = FACTIONS[npc.faction];
      const warn = F.neutral ? '' : `\n\n(Tirar alguém de ${F.name} custa reputação com eles${g.factions.stance(npc.faction).id === 'ally' ? ', mesmo sendo aliados' : ''}. Se outros membros virem, pior.)`;
      const tryIt = (bonus, pay) => () => {
        pay?.();
        npc._recruitAt = now;
        if (Math.random() < recruitChance(g, npc, bonus)) {
          recruitNPC(g, npc);
          return { text: `${YES[npc.faction] || YES.independentes}\n\n${npc.name} entrou no seu grupo.`, options: [{ label: 'Bem-vindo(a).', run: () => null }] };
        }
        g.factions.addAffinity(npcKey(npc), -4);
        return { text: NO[npc.faction] || NO.independentes, options: [back] };
      };
      const opts = [{ label: `Só convidar (${pct(recruitChance(g, npc))})`, run: tryIt(0) }];
      if (g.inventory.has('almond_water')) opts.push({ label: `Oferecer 1× ${ITEMS.almond_water.name} (${pct(recruitChance(g, npc, 0.2))})`, run: tryIt(0.2, () => g.inventory.remove('almond_water')) });
      if (g.economy.canPay(40)) opts.push({ label: `Oferecer 40 cr (${pct(recruitChance(g, npc, 0.15))})`, run: tryIt(0.15, () => g.economy.pay(40)) });
      opts.push(back);
      return { text: `"Entrar no seu grupo?" ${npc.name} pensa.\n${friendshipLine(g, npc)}${warn}`, options: opts };
    },
  };
}

/** O NPC sai do mundo e vira companheiro do grupo. */
export function recruitNPC(game, npc) {
  const level = game.world.current;
  const f = npc.faction;
  const F = FACTIONS[f] || FACTIONS.independentes;
  const key = remember(game, npc);
  // consequências com o grupo dele
  if (!F.neutral) {
    const witnesses = level.npcs.filter((o) => o !== npc && !o.dead && !o.leaving && o.faction === f && o.pos.distanceTo(npc.pos) < 14 && !level.collision.segmentBlocked(o.pos.x, o.pos.z, npc.pos.x, npc.pos.z));
    game.factions.addRep(f, witnesses.length ? -25 : -18, 'recrutou um dos nossos');
    for (const w of witnesses) {
      game.factions.addAffinity(npcKey(w), -15);
      if ((game.factions.rep[f] ?? 0) < -30 && w.ai) w.ai.aggroPlayer = 10;
    }
    const fl = game.factions.floor(level.id);
    if (fl?.owner === f) fl.strength = clamp(fl.strength - 5, 0, 100);
    if (witnesses.length) game.toast(`${witnesses[0].name} viu tudo: "${F.name} não esquece traidor."`, 3.5);
  }
  const aff = game.factions.npcAffinity(key);
  game.factions.affinity[key] = clamp(Math.max(aff, 0) + 15, -100, 100);
  const char = {
    id: key,
    name: npc.name,
    model: npc.model.avatar || 'xbot',
    color: F.hex,
    role: F.neutral ? 'recrutado · sem grupo' : `recrutado · ex-${F.name}`,
    recruit: { faction: f, kind: npc.kind },
    armed: !!F.armed || npc.kind === 'guard',
    brave: npc.kind === 'guard' ? 0.55 : F.armed ? 0.4 : 0.18,
  };
  removeNPC(level, npc);
  game.factions.fates[key] = 'party';
  const comp = game.party.add(char, { x: npc.pos.x, z: npc.pos.z, yaw: npc.yaw });
  game.audio.uiClick?.();
  game.toast(`${npc.name} entrou no seu grupo! (${game.party.members.length}/${MAX_PARTY})`, 3);
  return comp;
}

/** Tira um NPC do nível (recrutado ou convertido em outra coisa). */
export function removeNPC(level, npc) {
  clearFear(npc, false);
  npc.recruited = true;
  npc.controller = null;
  const i = level.npcs.indexOf(npc);
  if (i >= 0) level.npcs.splice(i, 1);
  const k = level.interactables.indexOf(npc.interactable);
  if (k >= 0) level.interactables.splice(k, 1);
  npc.group.parent?.remove(npc.group);
  npc.dispose?.();
}

/** Cria uma pessoa (membro de facção) no nível com um corpo específico. */
export function spawnPersonNPC(game, level, { faction, name, avatar, x, z, yaw = 0, key, role = 'worker' }) {
  const F = FACTIONS[faction] || FACTIONS.independentes;
  const npc = createNPC(F.kind === 'member' ? 'member' : F.kind, { faction, name, avatar }, game);
  npc.member = true;
  npc.role = role;
  npc.home = { x, z, r: 6 };
  npc.hp = F.armed ? 120 : 90;
  npc.key = key || `npc:${level.id}:${Date.now()}:${Math.random()}`;
  npc.controller = makeController(npc);
  npc.place(x, z, yaw);
  level.group.add(npc.group);
  level.npcs.push(npc);
  level.interactables.push(npc.interactable);
  return npc;
}

/** O companheiro sai do grupo e volta a ser uma pessoa no mundo. */
export function releaseCompanion(game, comp, faction = 'independentes', role = 'worker') {
  const level = game.world.current;
  game.party.remove(comp);
  if (comp.char.recruit) game.factions.fates[comp.char.id] = faction === 'jerry' ? 'jerry' : 'gone';
  if (!level) return null;
  return spawnPersonNPC(game, level, { faction, name: comp.char.name, avatar: comp.char.model, x: comp.pos.x, z: comp.pos.z, yaw: comp.yaw, key: comp.char.id, role });
}

/** Falas soltas dos recrutados (pelo grupo de origem). */
export const RECRUIT_CHAT = {
  meg: ['Mantém o grupo junto e a luz acesa. Regra número um.', 'Se eu disser "corre", não pergunta por quê.'],
  bntg: ['Achei três pilhas ontem. Uma é sua, as outras a gente negocia.', 'Tô de olho em tudo que dá pra vender por aqui.'],
  errantes: ['Esse corredor eu já vi. Ou vi um igualzinho.', 'Bom andar com gente de novo.'],
  culto: ['Você ouve o zumbido mudar de tom? Eu ouço.', 'Saí do Culto, mas as lâmpadas ainda falam comigo.'],
  saqueadores: ['Se alguém mexer contigo, chama que eu resolvo.', 'Os caras do cano devem estar me caçando agora. Valeu a pena.'],
  independentes: ['Obrigado por me deixar vir junto. Sério.', 'Eu não sabia mais quanto tempo aguentava sozinho.'],
};
