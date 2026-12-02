// =============================================================================
// game/factions/friendship.js — Amizade individual com as pessoas.
// - Cada pessoa (NPC de facção, sobrevivente, guarda, comerciante, amigo do
//   grupo, recrutado) tem uma afinidade −100…100 em game.factions.affinity,
//   pela chave estável (npc.key; amigos/recrutados: char.id).
// - Faixas (TIERS): inimigo → desafeto → conhecido → colega → amigo → melhor amigo.
// - Sobe: conversar (com intervalo), presentes, missões, lutar junto, salvar.
//   Desce: provocar, roubar, deixar esperando sozinho, ver você recrutar
//   alguém do grupo dele, falar mal de Jerry perto dos Seguidores…
// - A amizade pesa no recrutamento (game/party/recruit.js), nos preços e em
//   quanto os recrutados aguentam ficar no seu grupo.
// - game.factions.people guarda quem você conheceu (nome/grupo) para o diário.
// =============================================================================
import { FACTIONS } from './data.js';

export const TIERS = [
  { min: 80, id: 'best', label: 'melhor amigo', color: '#7dffa0' },
  { min: 50, id: 'friend', label: 'amigo', color: '#a6ff7d' },
  { min: 20, id: 'pal', label: 'colega', color: '#d6f07a' },
  { min: -20, id: 'known', label: 'conhecido', color: '#c9c3b0' },
  { min: -60, id: 'dislike', label: 'desafeto', color: '#ffb36a' },
  { min: -101, id: 'enemy', label: 'inimigo', color: '#ff6a5a' },
];

export const tierOf = (aff) => TIERS.find((t) => aff >= t.min) || TIERS[TIERS.length - 1];

let _seq = 0;
/** Chave estável da pessoa (cria uma para NPCs que não tinham). */
export function npcKey(who) {
  if (who.char) return who.char.id;
  if (!who.key) who.key = `npc:${who.game?.world.current?.id || 'x'}:${who.game?.world.current?.seed || 0}:${who.name}:${_seq++}`;
  return who.key;
}

/** Registra que você conheceu a pessoa (aparece em Diário → Grupos → Pessoas). */
export function remember(game, who) {
  const key = npcKey(who);
  const F = game.factions;
  F.people ||= {};
  const p = (F.people[key] ||= { name: who.name, faction: who.char ? 'grupo' : who.faction, met: Math.round(game.time?.() ?? 0) });
  p.name = who.name;
  if (!who.char) p.faction = who.faction;
  p.where = game.world.current?.id;
  return key;
}

/** Texto curto da amizade (cabeçalho do diálogo). */
export function friendshipLine(game, who) {
  const aff = Math.round(game.factions.npcAffinity(npcKey(who)));
  const t = tierOf(aff);
  return `Amizade: ${t.label} (${aff >= 0 ? '+' : ''}${aff})`;
}

const SMALLTALK = {
  meg: ['Mapeamos três corredores hoje. Dois sumiram de novo.', 'Se ouvir assobio no Nível 0, é o Clark. Não corre, só se afasta.', 'Nunca toque em pássaros azuis. Ordem direta do comando.'],
  bntg: ['Tudo tem preço aqui. Até conversa. Mas essa é por conta da casa.', 'Gravação boa de entidade vale mais que pilha. Lembre disso.', 'Semente de girassol anda cara. Os malucos da arara compram tudo.'],
  errantes: ['A gente anda para não enlouquecer. Parar é pior.', 'Uma vez dormi num corredor e acordei em outro nível.', 'Conhece os Seguidores? Fique longe deles e da ave.'],
  culto: ['O zumbido fala com quem escuta de verdade.', 'As lâmpadas piscam quando os anjos passam.', 'Aquela ave azul é uma falsa deusa. O zumbido é o único deus.'],
  saqueadores: ['Tu até que é gente boa pra quem anda de câmera.', 'Território nosso, regra nossa. Mas contigo dá pra conversar.', 'Vi uns malucos de pena azul arrastando um cara. Nem a gente faz isso.'],
  jerry: ['Jerry falou comigo hoje. Disse meu nome. Todos saúdam Jerry.', 'Antes eu tinha medo. Agora eu tenho Jerry.', 'Você vai entender quando tocar nele. Todo mundo entende.'],
  independentes: ['Às vezes eu acho que ouço minha casa do outro lado da parede.', 'Valeu por parar pra conversar. Faz tempo que ninguém fala comigo.', 'Se algum dia eu achar a saída, te chamo. Prometo.'],
};

const COOLDOWN = 45;

/** Opção "Bater papo" (sobe a amizade, com intervalo por pessoa). */
export function chatOption(npc, back) {
  const g = npc.game;
  return {
    label: 'Bater papo',
    run: () => {
      const key = remember(g, npc);
      npc._chatAt ??= -999;
      const now = g.time?.() ?? 0;
      const lines = SMALLTALK[npc.faction] || SMALLTALK.independentes;
      const line = lines[Math.floor(Math.random() * lines.length)];
      if (now - npc._chatAt < COOLDOWN) return { text: `${line}\n\n(${npc.name} já conversou bastante com você por agora.)`, options: [back] };
      npc._chatAt = now;
      const st = FACTIONS[npc.faction] ? g.factions.stance(npc.faction).id : 'neutral';
      const gain = st === 'hostile' ? 1 : st === 'unfriendly' ? 3 : 6;
      g.factions.addAffinity(key, gain);
      g.audio.mumble?.(npc.pos);
      return { text: `${line}\n\n(+${gain} de amizade · ${friendshipLine(g, npc)})`, options: [back] };
    },
  };
}
