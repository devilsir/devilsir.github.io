// =============================================================================
// game/voice/parts.js — Divide o texto de uma conversa em "tempos": cada parágrafo
// é um tempo, com o que se lê (text) e o que a pessoa diz em voz alta (say).
//   (entre parênteses)  pensamento ou aviso do jogo: lê-se, ninguém fala
//   Fulano sorri. "Oi!"  com narração e aspas: só o que está entre aspas é falado
//   sem aspas            tudo é falado
// Usado pela janela de conversa (game/ui/dialogue.js), pelas legendas e pelo
// gerador de vozes — por isso a mesma fala é sempre achada pela mesma chave.
// =============================================================================

/** O que se fala de um trecho (sem parênteses e, se houver narração, só as aspas). */
export function spokenPart(t) {
  let s = String(t).replace(/\([^)]*\)/g, ' ').trim();
  const quoted = [...s.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  const outside = s.replace(/"[^"]*"/g, '').replace(/[\s.,;:!?…—]/g, '');
  // aspas só de ênfase no meio de uma fala ("cai", "eu avisei") não contam
  if (quoted.length && (!outside || quoted.join('').length > outside.length || /^[A-ZÀ-Ú][^"]*[.!?]\s*"/.test(s))) s = quoted.join(' ');
  return s.replace(/^[—–-]\s*/, '').replace(/\s+/g, ' ').trim();
}

/** @returns {{text:string, say:string, aside:boolean}[]} */
export function beats(text) {
  return String(text)
    .split(/\n{2,}/)
    .map((t) => t.trim())
    .filter(Boolean)
    .map((t) => {
      const say = spokenPart(t);
      return { text: t, say, aside: !/[\p{L}\p{N}]/u.test(say) };
    });
}
