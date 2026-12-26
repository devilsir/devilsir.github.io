// =============================================================================
// game/voice/turn.js — Uma pessoa fala por vez.
// Todas as coleções de vozes (introdução, NPCs e amigos, Jerry) pedem a vez aqui.
//   takeTurn(audio, parar, s)  começa uma fala de `s` segundos: quem estava falando se
//                              cala (a legenda também troca) e o resto do som abaixa
//   voiceBusy(folga)           alguém está falando? Falas sem pressa esperam por isto
// =============================================================================
let cur = null; // { stop, until }
const now = () => performance.now() / 1000;

/**
 * @param {() => void} stop  cala só esta fala
 * @returns {(s: number) => void} chame quando o som começar de verdade (o arquivo pode
 *          demorar a carregar): a vez passa a contar daí
 */
export function takeTurn(audio, stop, seconds) {
  const prev = cur;
  const mine = (cur = { stop, until: now() + seconds });
  // sempre, mesmo com o tempo dele vencido: se o arquivo ainda não carregou (disco lento),
  // a fala atrasada tocaria por cima desta. Para quem já terminou, não faz nada.
  prev?.stop();
  audio?.duckForSpeech?.(seconds);
  return (s) => {
    if (cur !== mine) return;
    mine.until = now() + s;
    audio?.duckForSpeech?.(s);
  };
}

export const voiceBusy = (gap = 0) => !!cur && now() < cur.until + gap;

/** Todos se calaram (pausa, pular a introdução, voltar ao menu). */
export function clearTurn(audio) {
  cur = null;
  audio?.duckForSpeech?.(0);
}
