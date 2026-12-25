// =============================================================================
// game/npc/dialogue.js — Conversas "clássicas": guarda, comerciante, Capitão Clark,
// sobrevivente e desaparecido. As falas moram em lines.js e lore.js (têm voz
// gravada); o que é só informação vai entre parênteses. Nós: game/ui/dialogue.js.
// Mixin: métodos copiados para o protótipo de NPC (ver game/npc/npc.js).
// =============================================================================
import { BIOME_TIPS } from '../lore.js';
import { BIOMES } from '../biomes.js';
import { cardinal } from './data.js';
import { memberDialogue, socialOptions, greetLine, byeLine, jobNode } from '../factions/dialogue.js';
import { recruitOption } from '../party/recruit.js';
import { chatOption } from '../factions/friendship.js';
import { RUMOR, SURVIVOR, CLARK, REPLY } from './lines.js';

const pick = (l) => l[Math.floor(Math.random() * l.length)];

export class NPCDialogue {
  /** O que diz enquanto você se afasta (UI._endTalk). null = nada. */
  byeLine() {
    if (this.dead || this.leaving || this.recruited || this.following || this.ai?.aggroPlayer > 0) return null;
    if (this.kind === 'captain') return CLARK.bye;
    return this.kind === 'missing' ? null : byeLine(this);
  }

  dialogue(again = false) {
    const g = this.game;
    if (this.member) return memberDialogue(this, again);
    if (this.kind === 'missing') return this._missingDialogue();
    if (this.kind === 'survivor') return this._survivorDialogue();
    if (this.kind === 'captain') return this._captainDialogue(again);

    const bye = { label: 'Até mais.', run: () => null };
    const back = { label: 'Voltar', run: () => this.dialogue(true) };
    const text = again ? pick(REPLY.more) : Math.random() < 0.4 ? this.greeting : greetLine(this);
    const turnIns = g.quests.turnInOptions(this).map((q) => ({
      label: `Entregar: ${q.title}`,
      say: 'Aqui está o que você pediu.',
      run: () => ({ text: g.quests.turnIn(q, this), mood: 'happy', options: [back, bye] }),
    }));
    if (this.kind === 'trader') {
      const rumor = (b) => ({ label: 'Ouviu falar de algo estranho por aí?', run: () => ({ text: pick(RUMOR), options: [b] }) });
      return { text, options: [{ label: 'Quero negociar.', run: () => (g.ui.openTrade(this), undefined) }, ...turnIns, ...socialOptions(this, back, [rumor]), bye] };
    }
    const tip = (b) => ({ label: 'Alguma dica sobre este lugar?', run: () => ({ text: this._tip(), options: [b] }) });
    return {
      text,
      options: [
        { label: 'Tem algum trabalho pra mim?', run: () => jobNode(this, back) },
        ...turnIns,
        { label: 'Vocês compram gravações?', run: () => (g.ui.openTrade(this, 'footage'), undefined) },
        ...socialOptions(this, back, [tip]),
        bye,
      ],
    };
  }

  /** Dica do nível (falada) + a passagem mais perto (entre parênteses). */
  _tip() {
    const g = this.game;
    const level = g.world.current;
    const biomeId = level.id === 'shelter' ? (level.variant === 'bntg' ? 'office' : 'warehouse') : level.id;
    let text = pick(BIOME_TIPS[biomeId] || ['Fique perto da luz.']);
    g.flags.journalTips.add(`${BIOMES[biomeId].name}: ${text}`);
    if (level.id === 'shelter') return text;
    let best = null;
    const see = (x, z, what) => {
      const d = Math.hypot(x - this.pos.x, z - this.pos.z);
      if (!best || d < best.d) best = { d, x, z, what };
    };
    for (const w of level.falseWalls) see(w.center.x, w.center.z, 'uma parede instável');
    for (const p of level.portals) if (p.noclip) see(p.position.x, p.position.z, p.kind === 'door' ? 'uma porta que não devia estar ali' : 'uma passagem estranha');
    if (best) text += `\n\n(Aponta para o ${cardinal(best.x - this.pos.x, best.z - this.pos.z)}: viu ${best.what} a uns ${Math.round(best.d / 5) * 5 || 5} metros.)`;
    return text;
  }

  /** Capitão Clark: pirata que "afundou" pelo fundo do mar e caiu no Nível 0. */
  _captainDialogue(again = false) {
    const g = this.game;
    const back = { label: 'Voltar', run: () => this._captainDialogue(true) };
    const bye = { label: 'Até mais.', run: () => null };
    const turnIns = g.quests.turnInOptions({ kind: 'guard' }).map((q) => ({
      label: `Entregar: ${q.title}`,
      say: 'Aqui está o que você pediu.',
      run: () => ({ text: g.quests.turnIn(q, this), options: [back, bye] }),
    }));
    const opts = [
      { label: 'Como um pirata veio parar aqui?', run: () => ({ text: CLARK.origin, options: [back, bye] }) },
      { label: 'Alguma dica sobre este lugar?', run: () => ({ text: `${CLARK.wind}\n\n(${this._tip().replace(/[()]/g, '')})`, options: [back, bye] }) },
      { label: 'Tem algum trabalho pra mim?', run: () => jobNode(this, back) },
      ...turnIns,
    ];
    if (!this.captainGift) {
      opts.push({
        label: 'Tem algo pra trocar?',
        run: () => {
          if (!g.inventory.has('ration')) return { text: CLARK.food, options: [back, bye] };
          g.inventory.remove('ration');
          this.captainGift = true;
          g.inventory.add('battery', 2);
          g.inventory.add('almond_water', 1);
          g.audio.pickup();
          return { text: CLARK.gift, mood: 'happy', options: [back, bye] };
        },
      });
    }
    opts.push(bye);
    return { text: again ? pick(['Escuta só.', 'Pois é.']) : pick(CLARK.hello), options: opts };
  }

  _survivorDialogue() {
    const g = this.game;
    const bye = { label: 'Preciso ir.', run: () => null };
    if (this.helped) {
      const back = { label: 'Voltar', run: () => this.dialogue() };
      return { text: SURVIVOR.again, mood: 'happy', options: [recruitOption(this, back), chatOption(this, back), bye] };
    }
    if (this.following) return { text: SURVIVOR.following, mood: 'scared', options: [{ label: '(Seguir em frente.)', tone: 'leave', run: () => null }] };
    if (this.request === 'water') {
      const opts = [];
      if (g.inventory.has('almond_water')) {
        opts.push({
          label: 'Toma, uma Água de Amêndoas.',
          run: () => {
            g.inventory.remove('almond_water');
            g.audio.drink();
            this.helped = true;
            return { text: `${SURVIVOR.thanks}\n\n(${g.grantSurvivorReward().replace(/[()]/g, '')})`, mood: 'happy', options: [bye] };
          },
        });
      }
      opts.push(bye);
      return { text: `${this.greeting}\n\n${SURVIVOR.water}`, mood: 'scared', options: opts };
    }
    return {
      text: `${this.greeting}\n\n${SURVIVOR.escort}`,
      mood: 'scared',
      options: [
        {
          label: 'Vem comigo. Fica perto.',
          run: () => {
            this.following = true;
            this.sitting = false;
            g.toast(`${this.name} está seguindo você. Atravesse uma porta ou passagem com ele por perto.`);
            return null;
          },
        },
        bye,
      ],
    };
  }

  _missingDialogue() {
    const g = this.game;
    const q = this.quest;
    if (!q || q.status !== 'active') return { text: SURVIVOR.again, options: [{ label: 'Se cuida.', run: () => null }] };
    return {
      text: `(${this.name}: é quem o posto mandou procurar.)\n\n${SURVIVOR.found}`,
      mood: 'scared',
      options: [
        {
          label: 'Vamos. O caminho até o abrigo está marcado.',
          run: () => {
            const msg = g.quests.completeMissing(q);
            this.leave();
            return { text: `${SURVIVOR.shortcut}\n\n(${msg.replace(/[()]/g, '')})`, mood: 'happy', options: [{ label: 'Se cuida.', run: () => null }] };
          },
        },
      ],
    };
  }
}
