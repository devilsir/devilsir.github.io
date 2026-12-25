// =============================================================================
// game/cutscene/script.js — Roteiro da introdução.
// As falas não têm hora marcada: cada uma diz quanto tempo depois do FIM da
// anterior ela começa (`gap`), e buildTimeline() monta os tempos com a duração
// real de cada voz. Ninguém fala por cima de ninguém: o menor intervalo é MIN_GAP
// (0,08 = emenda na fala do outro); gap grande = silêncio. Trocou uma fala ou a
// voz? O resto da cena se ajusta sozinho.
//   Prólogo      A fita: alguém no Nível 0, dias depois. Rebobina até o jantar.
//   Abertura     Plano geral do jantar, no meio de uma conversa.
//   Ato A        Visão do Nando sentado à cabeceira; o filme, as Backrooms.
//   Ato B        Ele sai; "Alguns minutos depois…".
//   Ato C        Volta de traje e filmadora; Duda, Caio e Bia vão com ele.
//   Ato D        Pela filmadora: corredor, luz piscando, tropeço, queda, Nível 0.
// Campos de uma fala (LINES):
//   id       nome para os planos de câmera (shots.js) e para T
//   who/text quem fala (id em game/party/friends.js) e o quê
//   gap      s depois do fim da fala anterior (ou at: tempo no corredor, Ato D)
//   to       para quem a pessoa olha ao falar
//   gesture  clipe: sitTalk, sitTalk2, sitThink, sitShrug, sitLaugh, sitCheer,
//            sitClap, sitWave (sentado); talk, talk2 (em pé)
//   say      como a voz pronuncia, se for diferente da legenda (gritos)
//   tone     { speed, pitch } da gravação: vezes a velocidade, mais semitons
//            (say e tone são do gerador: tools/voices/gen_npc_voices.mjs)
//   gain/wet volume e eco da voz (padrão: 1,15 e sem eco)
//   react    [quem, clipe, s depois do FIM da fala, duração] — quem reage
// Mudou o texto: rode tools/voices/gen_intro_voices.py (sem voz, fica a legenda).
// =============================================================================

/** Ato D (relativo a T.hall). */
export const HALL = {
  turnBack: 2.6, // vira a câmera para filmar os amigos atrás
  turnFront: 6.6, // volta a olhar para a frente
  flicker: 5.0, // a luz do corredor começa a piscar
  lookUp: 7.9, // ergue a câmera para a lâmpada
  stop: 8.7, // para de andar para escutar o zumbido
  go: 10.0, // segue
  trip: 11.8, // pé enrosca na dobra do tapete
  open: 13.1, // o chão se abre
  tumble: 16.4, // some o buraco lá em cima; vira de bruços no vazio
  impact: 20.6, // bate no carpete do Nível 0
  wake: 25.4, // fim (o jogo começa)
};

/** Prólogo (tempos em s desde o PLAY). who 'fita' = quem gravou; a voz lembra alguém. */
export const PROLOGUE = [
  { id: 'fita1', who: 'fita', text: 'Se alguém achar esta fita… o jantar ainda tá na mesa.', at: 1.5 },
  { id: 'fita2', who: 'fita', text: 'Avisa que eu já volto.', at: 6.0 },
];
export const PROLOGUE_LEN = 10.2; // rebobina em 8,6 e corta para o jantar

export const LINES = [
  // ---- abertura (plano geral) ----
  { id: 'lasanha', who: 'tiago', text: 'Mais lasanha, alguém? O Rafa caprichou hoje.', gap: 2.3, to: 'lia', gesture: 'sitTalk' },
  { id: 'congelada', who: 'rafa', text: 'Caprichei nada, é congelada. Mas tá quente, que é o que importa.', gap: 0.08, to: 'tiago', gesture: 'sitShrug', react: [['lia', 'bia', 'caio', 'duda', 'tiago'], 'sitLaugh', -1.7, 3.0] },
  // ---- Ato A (visão do Nando) ----
  { id: 'filme', who: 'lia', text: 'E aí, esse filme sai ou não sai? É o terceiro jantar falando disso.', gap: 2.0, to: 'nando', gesture: 'sitTalk2' },
  { id: 'juro', who: 'nando', text: 'Sai. Dessa vez sai. Eu juro.', gap: 0.55, to: 'lia' },
  { id: 'jurou', who: 'lia', text: 'Você jurou no último também.', gap: 0.12, to: 'caio', gesture: 'sitShrug', react: [['caio', 'duda', 'rafa'], 'sitLaugh', -0.5, 2.1] },
  { id: 'roteiro', who: 'bia', text: 'O roteiro tá pronto! Um grupo de amigos some num lugar que não existe…', gap: 0.3, to: 'lia', gesture: 'sitTalk2' },
  { id: 'corredores', who: 'bia', text: 'Corredores amarelos sem fim, carpete úmido, luz zumbindo. E nenhuma saída.', gap: 0.55, to: 'tiago', gesture: 'sitTalk' },
  { id: 'fotos', who: 'tiago', text: 'Tipo aquelas fotos da internet? As tais Backrooms?', gap: 0.7, to: 'bia', gesture: 'sitThink' },
  { id: 'isso', who: 'bia', text: 'Isso! Dizem que dá pra cair lá se você "sair da realidade" do jeito errado.', gap: 0.08, to: 'tiago', gesture: 'sitTalk2' },
  { id: 'creepypasta', who: 'lia', text: 'Gente. É só uma creepypasta. Ninguém "cai" em lugar nenhum.', gap: 0.35, to: 'bia', gesture: 'sitThink' },
  // três batidas na janela (T.knock). Na Fita 7, quem bate é quem gravou.
  { id: 'bateram', who: 'tiago', text: 'Ué. Bateram na janela?', gap: 2.5, to: 'bia', gesture: 'sitThink' },
  { id: 'ninguem', who: 'duda', text: 'Não tem ninguém lá fora.', gap: 1.1, to: 'tiago', gesture: 'sitShrug' },
  { id: 'vento', who: 'rafa', text: 'É o vento, querendo lasanha.', gap: 0.45, to: 'duda', gesture: 'sitShrug', react: [['caio', 'bia', 'tiago'], 'sitLaugh', -0.3, 1.8] },
  // um silêncio sem graça… e o Caio quebra o clima
  { id: 'som', who: 'caio', text: 'O som é comigo. Já gravei o zumbido da geladeira. Ficou assustador.', gap: 1.3, to: 'nando', gesture: 'sitTalk', react: [['lia', 'tiago', 'bia'], 'sitLaugh', -0.6, 1.9] },
  { id: 'luz', who: 'duda', text: 'E a luz é comigo. Fluorescente piscando, filtro amarelo… vai ficar lindo.', gap: 0.1, to: 'caio', gesture: 'sitTalk2' },
  { id: 'toalha', who: 'rafa', text: 'Desde que ninguém derrube vinho na minha toalha nova.', tone: { speed: 0.9 }, gap: 0.2, to: 'duda', gesture: 'sitShrug', react: [['tiago', 'caio', 'lia'], 'sitLaugh', -0.4, 2.0] },
  { id: 'enrolar', who: 'duda', text: 'Só falta o diretor parar de enrolar. Né, Nando?', gap: 0.9, to: 'nando', gesture: 'sitTalk' },
  { id: 'esperem', who: 'nando', text: 'Pois é… esperem aí. Eu comprei uma coisa pro filme.', gap: 0.9, to: 'duda' },
  // ---- Ato C (de traje) ----
  { id: 'tada', who: 'nando', text: 'Ta-dá! Traje de proteção e uma filmadora VHS de verdade. Pro nosso filme!', from: 'tada', to: 'duda', gesture: 'talk2' },
  { id: 'maneiro', who: 'caio', text: 'MANEIRO! Parece coisa de laboratório secreto!', gap: 0.08, to: 'nando', gesture: 'sitCheer', react: [['duda', 'bia'], 'sitClap', -1.9, 2.4] },
  { id: 'dedetizador', who: 'lia', text: 'Isso é roupa de dedetizador, Nando.', gap: 0.6, to: 'nando', gesture: 'sitShrug', react: [['rafa', 'tiago', 'caio', 'duda'], 'sitLaugh', -0.35, 2.6] },
  { id: 'figurino', who: 'nando', text: 'É figurino, Lia. FI-GU-RI-NO.', gap: 0.3, to: 'lia', gesture: 'talk' },
  { id: 'perfeito', who: 'bia', text: 'É perfeito. Parece que saiu direto de uma fita perdida.', gap: 0.7, to: 'nando', gesture: 'sitTalk' },
  { id: 'arrumou', who: 'tiago', text: 'Onde você arrumou uma filmadora dessas?', tone: { speed: 0.86 }, gap: 0.5, to: 'nando', gesture: 'sitThink' },
  { id: 'brecho', who: 'nando', text: 'Num brechó. O vendedor disse que ela veio com uma fita… mas a fita sumiu.', gap: 0.35, to: 'tiago', gesture: 'talk' },
  // a luz falha um instante; ninguém fala nada
  { id: 'otimo', who: 'rafa', text: 'Ah, que ótimo. Começou o filme de terror.', gap: 2.0, to: 'lia', gesture: 'sitShrug', react: [['lia', 'tiago', 'caio', 'bia'], 'sitLaugh', -0.4, 2.2] },
  { id: 'liga', who: 'duda', text: 'Liga essa câmera! Bora testar a luz no corredor.', tone: { speed: 0.92 }, gap: 0.6, to: 'nando', gesture: 'sitTalk2' },
  { id: 'bora', who: 'nando', text: 'Bora. Bia, Caio, Duda — vem comigo. O resto lava a louça.', tone: { speed: 0.88 }, gap: 0.15, to: 'bia', gesture: 'talk' },
  { id: 'cozinhei', who: 'rafa', text: 'Eu cozinhei! Eu não lavo NADA!', gap: 0.08, to: 'nando', gesture: 'sitTalk2', react: [['lia', 'tiago'], 'sitLaugh', -0.8, 1.9] },
  { id: 'tapete', who: 'tiago', text: 'Cuidado com o tapete do corredor, ele escorrega!', gap: 0.9, to: 'nando', gesture: 'sitWave' },
  // ---- Ato D (corredor, pela filmadora: tempos fixos, é ação) ----
  { id: 'gravando', who: 'caio', text: 'Tá gravando?', at: 0.7, to: 'nando' },
  { id: 'take', who: 'nando', text: 'Gravando. Teste de luz, take um.', at: 1.6 },
  { id: 'mae', who: 'bia', text: 'Oi, mãe!', at: 4.0, to: 'nando' },
  { id: 'piscando', who: 'duda', text: 'Espera… a luz tá piscando sozinha. Não fui eu.', tone: { speed: 0.92 }, at: 5.0, to: 'lamp' },
  { id: 'zumbido', who: 'caio', text: 'Que zumbido é esse? Tá entrando no microfone…', at: 7.85, to: 'lamp' },
  { id: 'continua', who: 'nando', text: 'Continua. O corredor do Tia—', at: 10.15 }, // a voz é cortada no tropeço
  // tropeço e queda: gritos (ficam mais longe conforme ele cai)
  { id: 'grito', who: 'bia', text: 'NANDO!', say: 'Nando!', tone: { speed: 0.85, pitch: 1.6 }, at: 12.0, gain: 1.35 },
  { id: 'segura', who: 'caio', text: 'SEGURA A MINHA MÃO!', say: 'Segura a minha mão!', tone: { speed: 0.76, pitch: 1.2 }, at: 13.3, gain: 1.4, wet: 0.35 },
  { id: 'gritoduda', who: 'duda', text: 'NANDOOO!', say: 'Nandôôô!', tone: { speed: 0.72, pitch: 1.4 }, at: 15.2, gain: 1.2, wet: 0.9 },
];

/** Menor silêncio entre duas falas do jantar (s). */
export const MIN_GAP = 0.08;

/** Primeiras falas no Nível 0, depois da introdução (ms depois de começar a jogar). */
export const ARRIVAL = [
  { ms: 2600, who: 'bia', text: 'Nando?! NANDO! Cadê a casa?!' },
  { ms: 5200, who: 'caio', text: 'Escuta esse zumbido… é o mesmo da geladeira. Só que pior.' },
  { ms: 10600, who: 'duda', text: 'Continua gravando. Se a gente sair daqui, alguém precisa acreditar.' },
  { ms: 16200, who: 'bia', text: '…Corredores amarelos. Carpete úmido. Eu escrevi isso, Nando.' },
];

/** Duração provável de uma fala sem voz gravada (dá tempo de ler a legenda). */
export const guessDuration = (text) => 0.7 + text.length * 0.058;

/**
 * Monta a cena com a duração de cada fala.
 * @param {(who:string, text:string)=>number} durOf  duração da voz (0 = sem voz)
 * @returns {{T, LINES, REACTIONS}} T = marcos do filme em segundos
 */
export function buildTimeline(durOf = () => 0) {
  const T = {};
  const lines = LINES.map((l) => ({ ...l, dur: durOf(l.who, l.text) || guessDuration(l.text) }));
  const reactions = [{ t: 0, who: ['caio', 'duda', 'bia'], clip: 'sitLaugh', dur: 1.7 }]; // a cena abre no meio de uma risada
  let end = 0;
  for (const l of lines) {
    if (l.id === 'filme') T.povStart = end + 1.0; // corta para a visão do Nando no meio da risada
    if (l.from === 'tada') {
      // o Nando sai da mesa e volta de traje
      T.standUp = end - 1.0;
      T.fadeOut = T.standUp + 2.4;
      T.card = T.fadeOut + 0.7;
      T.walkIn = T.card + 0.9;
      T.fadeIn = T.card + 1.9;
      T.showOff = T.fadeIn + 1.3;
      l.t = T.walkIn + 3.3;
    } else if (l.at !== undefined) {
      T.hall ??= Math.max(T.leave + 7.2, end + 0.5);
      l.t = T.hall + l.at;
    } else l.t = end + Math.max(MIN_GAP, l.gap);
    end = l.t + l.dur;
    if (l.id === 'bateram') T.knock = l.t - 1.55;
    if (l.id === 'bora') T.leave = l.t + 2.1; // "vem comigo": já vai andando
    if (l.id === 'brecho') T.lampDip = end + 0.45;
    if (l.react) {
      const [who, clip, at, dur] = l.react;
      reactions.push({ t: end + at, who, clip, dur });
    }
  }
  T.end = T.hall + HALL.wake;
  return { T, LINES: lines, REACTIONS: reactions };
}

/** Atraso de cada pessoa ao reagir (ninguém ri no mesmo instante). */
const LAG = { tiago: 0.18, rafa: 0.42, lia: 0.3, bia: 0.05, caio: 0, duda: 0.24, nando: 0.1 };

/** Consultas no roteiro montado. */
export class Script {
  constructor(durOf) {
    Object.assign(this, buildTimeline(durOf));
  }
  line(id) {
    return this.LINES.find((l) => l.id === id);
  }
  /** Fala mais recente ainda no ar em `t`. */
  speakerAt(t) {
    let cur = null;
    for (const l of this.LINES) if (l.t <= t && t < l.t + l.dur + 0.1) cur = l;
    return cur;
  }
  /** Fala de `id` em `t` — o gesto começa um pouco antes da voz e termina com ela. */
  gestureLine(id, t) {
    for (const l of this.LINES) if (l.who === id && t >= l.t - 0.18 && t < l.t + l.dur - 0.05) return l;
    return null;
  }
  /** Clipe de reação de `id` em `t` (ou null), cada um no seu tempo. */
  reactionAt(id, t) {
    const lag = LAG[id] || 0;
    for (const r of this.REACTIONS) if (r.who.includes(id) && t >= r.t + lag && t <= r.t + r.dur + lag * 1.6) return r.clip;
    return null;
  }
}
