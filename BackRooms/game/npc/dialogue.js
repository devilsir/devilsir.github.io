// =============================================================================
// game/npc/dialogue.js — árvores de diálogo (guarda, comerciante, capitão, sobrevivente, desaparecido)
// Mixin: métodos copiados para o protótipo de NPC (ver game/npc/npc.js).
// =============================================================================
import { NAMES, GREETINGS, BIOME_TIPS } from '../lore.js';
import { BIOMES } from '../biomes.js';
import { cardinal } from './data.js';

import { memberDialogue, socialOptions } from '../factions/dialogue.js';
import { recruitOption } from '../party/recruit.js';
import { chatOption } from '../factions/friendship.js';

export class NPCDialogue {
  // -------------------------------------------------------------------------
  // Diálogo: cada nó = { text, options: [{ label, run: () => nó | null }] }
  // -------------------------------------------------------------------------
  dialogue() {
    const g = this.game;
    const bye = { label: 'Até mais.', run: () => null };
    const back = { label: 'Voltar', run: () => this.dialogue() };
    if (this.member) return memberDialogue(this);
    if (this.kind === 'missing') return this._missingDialogue();
    if (this.kind === 'survivor') return this._survivorDialogue();
    if (this.kind === 'captain') return this._captainDialogue();

    const turnIns = g.quests.turnInOptions(this).map((q) => ({
      label: `Entregar: ${q.title}`,
      run: () => ({ text: g.quests.turnIn(q, this), options: [{ label: 'Voltar', run: () => this.dialogue() }, bye] }),
    }));

    if (this.kind === 'trader') {
      return {
        text: this.greeting,
        options: [
          { label: 'Quero negociar.', run: () => (g.ui.openTrade(this), undefined) },
          ...turnIns,
          { label: 'Ouviu falar de algo estranho por aí?', run: () => ({ text: this._rumor(), options: [{ label: 'Voltar', run: () => this.dialogue() }, bye] }) },
          ...socialOptions(this, back),
          bye,
        ],
      };
    }
    // guarda
    return {
      text: this.greeting,
      options: [
        { label: 'Alguma dica sobre este lugar?', run: () => ({ text: this._tip(), options: [{ label: 'Voltar', run: () => this.dialogue() }, bye] }) },
        { label: 'Tem algum trabalho para mim?', run: () => this._jobNode() },
        ...turnIns,
        { label: 'Vocês compram gravações da câmera?', run: () => (g.ui.openTrade(this, 'footage'), undefined) },
        ...socialOptions(this, back),
        bye,
      ],
    };
  }

  _tip() {
    const g = this.game;
    const level = g.world.current;
    const biomeId = level.id === 'shelter' ? (level.variant === 'bntg' ? 'office' : 'warehouse') : level.id;
    const tips = BIOME_TIPS[biomeId] || [];
    let text = tips[Math.floor(Math.random() * tips.length)] || 'Fique perto da luz.';
    g.flags.journalTips.add(`${BIOMES[biomeId].name}: ${text}`);
    if (level.id !== 'shelter') {
      let best = null;
      for (const w of level.falseWalls) {
        const d = Math.hypot(w.center.x - this.pos.x, w.center.z - this.pos.z);
        if (!best || d < best.d) best = { d, x: w.center.x, z: w.center.z, what: 'uma parede instável' };
      }
      for (const p of level.portals) {
        if (!p.noclip) continue;
        const d = Math.hypot(p.position.x - this.pos.x, p.position.z - this.pos.z);
        if (!best || d < best.d) best = { d, x: p.position.x, z: p.position.z, what: p.kind === 'door' ? 'uma porta que não devia estar ali' : 'uma passagem estranha' };
      }
      if (best) text += ` Ah, e eu vi ${best.what} a uns ${Math.round(best.d / 5) * 5 || 5} metros daqui, para o ${cardinal(best.x - this.pos.x, best.z - this.pos.z)}.`;
    }
    return text;
  }

  _rumor() {
    const r = [
      'Dizem que tem uma porta de hospital em algum lugar. Quem atravessa ouve sirene e não para de correr.',
      'As Poolrooms ficam atrás da porta 37 do Hub. Tenho a chave… por um preço.',
      'No Hotel, use os elevadores. Escada não existe lá.',
      'Peças da Subestação valem ouro. Bem, valem pilhas.',
      'Se um dia achar um rádio chiando sozinho, ouça. Às vezes eles falam códigos.',
    ];
    return r[Math.floor(Math.random() * r.length)];
  }

  _jobNode() {
    const g = this.game;
    const back = { label: 'Voltar', run: () => this.dialogue() };
    if (g.quests.active.length >= 5) return { text: 'Você já está atolado de tarefas. Termine alguma antes.', options: [back] };
    const q = g.quests.offer('guard', this);
    if (!q) return { text: 'Por enquanto, nada. Volte mais tarde.', options: [back] };
    return {
      text: `${q.title}\n\n${q.desc}\n\nRecompensa: ${g.quests.describeReward(q.reward)}`,
      options: [
        { label: 'Aceito.', run: () => (g.quests.accept(q), { text: 'Ótimo. Anotei no seu diário (tecla J). Boa sorte lá fora.', options: [back] }) },
        { label: 'Agora não.', run: () => this.dialogue() },
      ],
    };
  }

  /** Capitão Clark: pirata que "afundou" pelo fundo do mar e caiu no Nível 0. */
  _captainDialogue() {
    const g = this.game;
    const back = { label: 'Voltar', run: () => this._captainDialogue() };
    const bye = { label: 'Bons ventos, capitão.', run: () => null };
    const greetings = [
      'Arr… mais um náufrago! Bem-vindo a bordo deste navio sem mar, marujo.',
      'Alto lá! Ah, é só você. Pensei que fosse a coisa que anda sem fazer barulho.',
      'Capitão Clark, ao seu dispor. Meu navio afundou e eu… continuei afundando. Até aqui.',
    ];
    if (!this.captainGreeting) this.captainGreeting = greetings[Math.floor(Math.random() * greetings.length)];
    const turnIns = g.quests.turnInOptions({ kind: 'guard' }).map((q) => ({
      label: `Entregar: ${q.title}`,
      run: () => ({ text: g.quests.turnIn(q, this), options: [back, bye] }),
    }));
    const opts = [
      {
        label: 'Como um pirata veio parar aqui?',
        run: () => ({
          text: 'Uma tempestade, um redemoinho e um estalo. Quando abri os olhos, o oceano tinha virado carpete molhado e o céu, essas lâmpadas que zumbem. Ainda escuto as ondas… às vezes acho que são as paredes respirando.',
          options: [back, bye],
        }),
      },
      { label: 'Alguma dica para sobreviver?', run: () => ({ text: `Um velho lobo do mar aprende a ler o vento. Aqui, leia as luzes. ${this._tip()}`, options: [back, bye] }) },
      { label: 'Precisa de ajuda com alguma coisa?', run: () => this._jobNode() },
      ...turnIns,
    ];
    if (!this.captainGift) {
      opts.push({
        label: 'Tem algo para trocar?',
        run: () => {
          if (!g.inventory.has('ration')) return { text: 'Um biscoito de bordo, uma ração, qualquer coisa! Traga comida e eu divido meu tesouro com você.', options: [back, bye] };
          g.inventory.remove('ration');
          this.captainGift = true;
          g.inventory.add('battery', 2);
          g.inventory.add('almond_water', 1);
          g.audio.pickup();
          return { text: 'Hah! Comida de verdade! Tome: duas pilhas e uma garrafa de Água de Amêndoas. Achei num baú… quer dizer, numa caixa de papelão.', options: [back, bye] };
        },
      });
    }
    opts.push(bye);
    return { text: this.captainGreeting, options: opts };
  }

  _survivorDialogue() {
    const g = this.game;
    const bye = { label: 'Preciso ir.', run: () => null };
    if (this.helped) {
      const back = { label: 'Voltar', run: () => this.dialogue() };
      return { text: 'Obrigado de novo. Tome cuidado.', options: [recruitOption(this, back), chatOption(this, back), bye] };
    }
    if (this.following) return { text: 'Estou logo atrás de você. Me leve até uma porta, qualquer porta…', options: [{ label: 'Fique perto.', run: () => null }] };
    if (this.request === 'water') {
      const opts = [];
      if (g.inventory.has('almond_water')) {
        opts.push({
          label: 'Tome, uma Água de Amêndoas.',
          run: () => {
            g.inventory.remove('almond_water');
            g.audio.drink();
            this.helped = true;
            return { text: `Obrigado… obrigado. ${g.grantSurvivorReward()}`, options: [bye] };
          },
        });
      }
      opts.push(bye);
      return { text: `${this.greeting}\nVocê… teria Água de Amêndoas? Minha cabeça não para de girar.`, options: opts };
    }
    return {
      text: `${this.greeting}\nNão consigo sair sozinho. Me leva até uma porta? Qualquer saída serve.`,
      options: [
        {
          label: 'Venha comigo. Fique perto.',
          run: () => {
            this.following = true;
            this.sitting = false;
            g.toast(`${this.name} está seguindo você. Leve-o por uma porta ou passagem.`);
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
    if (!q || q.status !== 'active') return { text: 'Eu… vou ficar bem. Vá.', options: [{ label: 'Tchau.', run: () => null }] };
    return {
      text: `${this.name}? O posto mandou procurar você.\n\n— Achei que ninguém viria… Faz tanto tempo.`,
      options: [
        {
          label: 'Vamos. O caminho até o abrigo está marcado.',
          run: () => {
            const msg = g.quests.completeMissing(q);
            this.leave();
            return { text: `— Eu conheço um atalho, vou na frente. Tome isto.\n\n${msg}`, options: [{ label: 'Boa sorte.', run: () => null }] };
          },
        },
      ],
    };
  }
}
