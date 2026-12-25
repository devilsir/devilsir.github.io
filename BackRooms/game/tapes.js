// =============================================================================
// game/tapes.js — Fitas perdidas: a história opcional.
// Oito fitas VHS gravadas por alguém que passou antes por aqui, uma por nível.
// Cada nível pode ter a sua no chão (nunca garantido, mas a chance sobe a cada
// visita sem achar). Assistidas de novo no diário, aba Fitas.
// Com as oito, uma porta SAÍDA aparece no Nível 0 (level/build.js) e leva ao
// final (core/ending.js). O final não encerra a partida.
// Fita nova: uma entrada em TAPES com o id de um nível.
// =============================================================================
export const TAPES = [
  { id: 't1', biome: 'lobby', title: 'Fita 1 — O tapete', text: 'A imagem treme. Alguém respira perto do microfone.\n\n"Teste, teste. Tá gravando? A luzinha acendeu. Certo.\n\nEu tropecei. Foi só isso. O tapete do corredor dobrou, eu caí, e o chão não estava lá. Agora tem carpete molhado e lâmpada zumbindo, e eu já andei umas duas horas em linha reta sem achar uma parede que fosse a última.\n\nSe alguém achar esta fita: o jantar ainda está na mesa. Avisa que eu já volto."' },
  { id: 't2', biome: 'warehouse', title: 'Fita 2 — As caixas', text: 'Um galpão. A câmera está no chão, de lado.\n\n"Abri umas trinta caixas. Trinta. Todas vazias, menos uma. Nela tinha uma fita VHS.\n\nEu assisti no visor. É a minha voz. Sou eu falando que tropecei no tapete. Só que eu falo umas coisas que eu não falei.\n\nEu não gravei aquilo. Eu gravei outra parecida."' },
  { id: 't3', biome: 'pipes', title: 'Fita 3 — O que escuta', text: 'Tudo preto. Só som: vapor, metal, passos longe.\n\n(sussurrando) "Ele não enxerga. Fiquei a um metro dele. Um metro. Prendi o ar até a vista escurecer.\n\nEle parou, virou a cabeça pra mim e repetiu a última coisa que eu tinha dito em voz alta. Com a minha voz.\n\nMeu nome. Ele disse o meu nome. E sabe o que é pior? Eu precisei ouvir pra lembrar."' },
  { id: 't4', biome: 'office', title: 'Fita 4 — Ficha funcional', text: 'Uma mesa, um crachá, uma mão folheando papéis.\n\n"Achei um arquivo com gente que passou por aqui. Tem uma ficha com a minha foto. Data de entrada: hoje. Tem outra atrás, igual, com data de três anos atrás. E outra. E outra.\n\nEm cada foto tem uma coisa errada. Numa a orelha é mais baixa. Noutra eu tenho dentes demais.\n\nNo campo motivo da saída está escrito, sempre: LEMBRADO."' },
  { id: 't5', biome: 'hotel', title: 'Fita 5 — Quarto 304', text: 'Um quarto arrumado. A câmera filma o espelho; quem segura não aparece inteiro.\n\n"Perguntei pra uma guarda o que acontece quando alguém morre aqui. Ela riu. Disse que ninguém morre. Disse que o lugar lembra da gente, e que ele tem a memória ruim.\n\nÉ como descrever um cachorro pra alguém que nunca viu, ela falou, e pedir pra essa pessoa desenhar.\n\nEntão eu sou o desenho de quem?"' },
  { id: 't6', biome: 'poolrooms', title: 'Fita 6 — Azulejo', text: 'Água. Luz branca. Pela primeira vez a voz está calma.\n\n"Aqui não tem nada atrás de mim. Eu podia ficar.\n\nPassei o dia tentando lembrar do rosto dos meus amigos. Consegui a jaqueta de um, a risada de outra. O resto eu inventei, eu acho. Eu inventei e agora eles estão assim.\n\nSe eles caíram atrás de mim, se eles estiverem aí, olha bem pra eles antes de falar comigo. Eu posso ter errado alguma coisa."' },
  { id: 't7', biome: 'suburbs', title: 'Fita 7 — A casa', text: 'Uma rua à noite. A câmera para em frente a uma casa com a luz acesa.\n\n"É a casa. A do jantar. A mesma cortina, o mesmo quadro torto.\n\nEu olhei pela janela. Tem quatro pessoas rindo na mesa e um prato a mais. Uma delas levanta, pega uma câmera e vai pro corredor testar a luz.\n\nEu bati no vidro. Ela olhou. Ela me viu. E tropeçou."' },
  { id: 't8', biome: 'archives', title: 'Fita 8 — Devolução', text: 'Estantes até o teto. A voz está rouca, mas firme.\n\n"Entendi como funciona. A porta não aparece pra quem procura saída. Aparece pra quem consegue contar a história inteira, sem inventar nada. As oito partes.\n\nEla fica onde tudo começou, no carpete amarelo do Nível 0. Sempre esteve.\n\nEu não vou. Alguém tem que ficar lembrando dos outros, e eu já decorei o caminho.\n\nVocê está com a minha voz agora. Usa direito. Fim da fita."' },
];
const BY_ID = Object.fromEntries(TAPES.map((t) => [t.id, t]));

export class TapeSystem {
  constructor(game) {
    this.game = game;
  }

  get got() {
    return (this.game.flags.tapes ||= []);
  }
  get count() {
    return this.got.length;
  }
  get complete() {
    return this.count >= TAPES.length;
  }

  /** Fita a deixar no chão deste nível, ou null. */
  spawnFor(level, rng) {
    const t = TAPES.find((o) => o.biome === level.id);
    if (!t || this.got.includes(t.id)) return null;
    const miss = (this.game.flags.tapeMiss ||= {});
    miss[t.id] = (miss[t.id] || 0) + 1;
    return rng() < 0.25 + miss[t.id] * 0.2 ? t : null;
  }

  collect(id) {
    const g = this.game;
    if (!this.got.includes(id)) this.got.push(id);
    g.stats?.add('tapes');
    this.play(id);
    if (this.complete) {
      g.flags.journalTips.add('As oito fitas contam a história inteira. A porta SAÍDA está em algum lugar do Nível 0.');
      g.toast('As oito fitas estão completas. Alguma coisa mudou no Nível 0.', 8, 'gold');
    } else g.toast(`Fita perdida ${this.count} de ${TAPES.length}. Reveja no diário, aba Fitas.`, 5);
  }

  play(id) {
    const t = BY_ID[id];
    if (!t) return;
    this.game.audio.staticBurst();
    this.game.ui.openReader(t.title, t.text);
  }
}
