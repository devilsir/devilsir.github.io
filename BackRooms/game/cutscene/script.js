// =============================================================================
// game/cutscene/script.js — Roteiro da introdução (tempos em segundos).
//   Abertura 0 – 7      Plano geral da sala: jantar, conversa e risadas.
//   Ato A    7 – 43     Visão do Nando sentado à cabeceira; o filme, as Backrooms.
//   Ato B    43 – 47    Ele sai; "Alguns minutos depois…".
//   Ato C    47 – 77    Volta de traje e filmadora (3ª pessoa, vários planos);
//                       reações; Duda, Caio e Bia puxam as cadeiras e vão com ele.
//   Ato D    77 – ~100  Pela filmadora: corredor, luz piscando, zumbido, tropeço
//                       no tapete, o chão se abre, queda e despertar no Nível 0.
// Para mudar falas, edite LINES (who = id em game/party/friends.js) e rode de novo
// tools/voices/gen_intro_voices.py (gera as vozes; fala sem voz fica só na legenda).
//   gesture: clipe que quem fala faz enquanto fala (sentado: sitTalk, sitTalk2,
//            sitThink, sitShrug, sitLaugh, sitCheer, sitClap, sitWave; em pé: talk…)
// REACTIONS: outros personagens reagindo (risada geral, aplauso…).
// =============================================================================

export const T = {
  povStart: 7.0, // corta do plano geral para a visão do Nando
  standUp: 40.6, // começa a levantar
  fadeOut: 43.0,
  card: 43.8, // "Alguns minutos depois…"
  showOff: 47.0, // volta de traje (3ª pessoa)
  leave: 69.6, // vai para o corredor; Duda, Caio e Bia levantam
  hall: 77.0, // visão da filmadora no corredor
};

/** Ato D (relativo a T.hall). */
export const HALL = {
  turnBack: 2.6, // vira a câmera para filmar os amigos atrás
  turnFront: 6.6, // volta a olhar para a frente
  flicker: 5.2, // a luz do corredor começa a piscar
  trip: 10.0, // pé enrosca na dobra do tapete
  open: 11.3, // o chão se abre
  tumble: 14.6, // some o buraco lá em cima; vira de bruços no vazio
  impact: 19.0, // bate no carpete do Nível 0
  wake: 23.8, // fim (o jogo começa)
};

export const LINES = [
  // ---- abertura (plano geral) ----
  { t: 2.4, who: 'tiago', text: 'Mais lasanha, alguém? O Rafa caprichou hoje.', gesture: 'sitTalk' },
  { t: 4.8, who: 'rafa', text: 'Caprichei nada, é congelada. Mas tá quente, que é o que importa.', gesture: 'sitShrug' },
  // ---- Ato A (visão do Nando) ----
  { t: 8.2, who: 'lia', text: 'E aí, esse filme sai ou não sai? É o terceiro jantar falando disso.', gesture: 'sitTalk2' },
  { t: 11.0, who: 'nando', text: 'Sai. Dessa vez sai. Eu juro.' },
  { t: 13.0, who: 'lia', text: 'Você jurou no último também.', gesture: 'sitShrug' },
  { t: 15.0, who: 'bia', text: 'O roteiro tá pronto! Um grupo de amigos some num lugar que não existe…', gesture: 'sitTalk2' },
  { t: 18.0, who: 'bia', text: 'Corredores amarelos sem fim, carpete úmido, luz zumbindo. E nenhuma saída.', gesture: 'sitTalk' },
  { t: 21.2, who: 'tiago', text: 'Tipo aquelas fotos da internet? As tais Backrooms?', gesture: 'sitThink' },
  { t: 23.6, who: 'bia', text: 'Isso! Dizem que dá pra cair lá se você "sair da realidade" do jeito errado.', gesture: 'sitTalk2' },
  { t: 26.8, who: 'caio', text: 'O som é comigo. Já gravei o zumbido da geladeira. Ficou assustador.', gesture: 'sitTalk' },
  { t: 29.4, who: 'duda', text: 'E a luz é comigo. Fluorescente piscando, filtro amarelo… vai ficar lindo.', gesture: 'sitTalk2' },
  { t: 32.2, who: 'rafa', text: 'Desde que ninguém derrube vinho na minha toalha nova.', gesture: 'sitShrug' },
  { t: 34.4, who: 'lia', text: 'Gente. É só uma creepypasta. Ninguém "cai" em lugar nenhum.', gesture: 'sitThink' },
  { t: 36.8, who: 'duda', text: 'Só falta o diretor parar de enrolar. Né, Nando?', gesture: 'sitTalk' },
  { t: 38.8, who: 'nando', text: 'Pois é… esperem aí. Eu comprei uma coisa pro filme.' },
  // ---- Ato C (de traje) ----
  { t: 48.4, who: 'nando', text: 'Ta-dá! Traje de proteção e uma filmadora VHS de verdade. Pro nosso filme!', gesture: 'talk2' },
  { t: 51.4, who: 'caio', text: 'MANEIRO! Parece coisa de laboratório secreto!', gesture: 'sitCheer' },
  { t: 53.6, who: 'lia', text: 'Isso é roupa de dedetizador, Nando.', gesture: 'sitShrug' },
  { t: 55.6, who: 'nando', text: 'É figurino, Lia. FI-GU-RI-NO.', gesture: 'talk' },
  { t: 57.6, who: 'bia', text: 'É perfeito. Parece que saiu direto de uma fita perdida.', gesture: 'sitClap' },
  { t: 59.8, who: 'tiago', text: 'Onde você arrumou uma filmadora dessas?', gesture: 'sitThink' },
  { t: 61.8, who: 'nando', text: 'Num brechó. O vendedor disse que ela veio com uma fita… mas a fita sumiu.', gesture: 'talk' },
  { t: 65.0, who: 'rafa', text: 'Ah, que ótimo. Começou o filme de terror.', gesture: 'sitShrug' },
  { t: 67.2, who: 'duda', text: 'Liga essa câmera! Bora testar a luz no corredor.', gesture: 'sitTalk2' },
  { t: 69.2, who: 'nando', text: 'Bora. Bia, Caio, Duda — vem comigo. O resto lava a louça.', gesture: 'talk' },
  { t: 71.8, who: 'rafa', text: 'Eu cozinhei! Eu não lavo NADA!', gesture: 'sitTalk2' },
  { t: 74.0, who: 'tiago', text: 'Cuidado com o tapete do corredor, ele escorrega!', gesture: 'sitWave' },
  // ---- Ato D (corredor, pela filmadora) ----
  { t: T.hall + 0.5, who: 'caio', text: 'Tá gravando?' },
  { t: T.hall + 1.6, who: 'nando', text: 'Gravando. Teste de luz, take um.' },
  { t: T.hall + 3.4, who: 'bia', text: 'Oi, mãe!' },
  { t: T.hall + 5.5, who: 'duda', text: 'Espera… a luz tá piscando sozinha. Não fui eu.' },
  { t: T.hall + 7.5, who: 'caio', text: 'Que zumbido é esse? Tá entrando no microfone…' },
  { t: T.hall + 9.1, who: 'nando', text: 'Continua. O corredor do Tia—' }, // a voz é cortada no tropeço
];

/** Primeiras falas no Nível 0, depois da introdução (ms depois de começar a jogar). */
export const ARRIVAL = [
  { ms: 2600, who: 'bia', text: 'Nando?! NANDO! Cadê a casa?!' },
  { ms: 6200, who: 'caio', text: 'Escuta esse zumbido… é o mesmo da geladeira. Só que pior.' },
  { ms: 9800, who: 'duda', text: 'Continua gravando. Se a gente sair daqui, alguém precisa acreditar.' },
  { ms: 13600, who: 'bia', text: '…Corredores amarelos. Carpete úmido. Eu escrevi isso, Nando.' },
];

/** Reações (quem não está falando): clipe por `dur` segundos. who: id, lista ou 'table' (todos sentados). */
export const REACTIONS = [
  { t: 7.0, who: 'table', clip: 'sitLaugh', dur: 2.6 }, // a lasanha congelada
  { t: 14.2, who: ['caio', 'duda', 'rafa'], clip: 'sitLaugh', dur: 1.8 }, // "jurou no último também"
  { t: 33.8, who: ['tiago', 'bia', 'caio'], clip: 'sitLaugh', dur: 1.6 }, // a toalha nova
  { t: 51.6, who: ['duda', 'bia'], clip: 'sitClap', dur: 2.2 }, // MANEIRO
  { t: 54.4, who: ['rafa', 'tiago', 'caio', 'duda'], clip: 'sitLaugh', dur: 2.2 }, // dedetizador
  { t: 65.8, who: ['lia', 'tiago', 'caio'], clip: 'sitLaugh', dur: 2.0 }, // filme de terror
  { t: 72.6, who: ['lia', 'tiago'], clip: 'sitLaugh', dur: 1.8 }, // "não lavo nada"
];

/** Quem cada sentado olha quando ninguém fala (para a cena não ficar parada). */
export const IDLE_GLANCE = { tiago: 'rafa', rafa: 'lia', lia: 'bia', bia: 'caio', caio: 'duda', duda: 'tiago' };

/** Antes disto o relógio da cena pode esperar uma fala terminar (depois: ação física, sem espera). */
export const HOLD_UNTIL = T.leave - 0.5;

/** Fala ativa em `t` (por até 3 s, ou enquanto a voz dela durar). */
export function speakerAt(t) {
  let cur = null;
  for (const l of LINES) if (l.t <= t) cur = l;
  return cur && t - cur.t < Math.max(3, cur.dur || 0) ? cur : null;
}

/** Clipe de reação de `id` em `t` (ou null). */
export function reactionAt(id, t, seated = true) {
  for (const r of REACTIONS) {
    if (t < r.t || t > r.t + r.dur) continue;
    if (r.who === 'table' ? seated : Array.isArray(r.who) ? r.who.includes(id) : r.who === id) return r.clip;
  }
  return null;
}
