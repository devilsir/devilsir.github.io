// =============================================================================
// game/cutscene/script.js — Roteiro da introdução (tempos em segundos).
//   Ato A  0 – 19   Jantar: visão do Nando sentado à cabeceira; conversa.
//   Ato B  19 – 22  Ele se levanta e sai; "Alguns minutos depois…"
//   Ato C  22 – 40  Volta com o traje e a filmadora; reações; chama 3 amigos.
//   Ato D  40 – 50  Pela filmadora: corredor, tropeço no tapete, queda, Nível 0.
// Para mudar falas, edite LINES (who = id em game/party/friends.js).
// =============================================================================

export const T = {
  standUp: 17.4, // começa a levantar
  fadeOut: 19.0,
  card: 20.0, // "Alguns minutos depois…"
  showOff: 22.0, // volta de traje (3ª pessoa)
  leave: 37.5, // vai para o corredor com 3 amigos
  hall: 41.0, // visão da filmadora no corredor
};
// a queda reaproveita os tempos antigos a partir de T.hall
export const HALL = { walk: 3.6, trip: 5.4, fall: 7.4, wake: 10.2 };

export const LINES = [
  { t: 1.2, who: 'tiago', text: 'Mais lasanha, alguém? O Rafa caprichou hoje.' },
  { t: 3.7, who: 'rafa', text: 'Caprichei nada, é congelada. Mas tá quente, que é o que importa.' },
  { t: 6.3, who: 'lia', text: 'E aí, esse filme sai ou não sai? É o terceiro jantar falando disso.' },
  { t: 8.9, who: 'bia', text: 'O roteiro tá pronto! Um grupo de amigos se perde num lugar que não existe…' },
  { t: 11.5, who: 'caio', text: 'O som é comigo. Já gravei o zumbido da geladeira. Ficou assustador.' },
  { t: 13.9, who: 'duda', text: 'Só falta o diretor parar de enrolar. Né, Nando?' },
  { t: 16.0, who: 'nando', text: 'Pois é… esperem aí. Eu comprei uma coisa pro filme.' },
  { t: 24.6, who: 'nando', text: 'Ta-dá! Traje de proteção e uma filmadora VHS de verdade. Pro nosso filme de terror.' },
  { t: 27.6, who: 'caio', text: 'MANEIRO! Parece coisa de laboratório secreto!' },
  { t: 29.6, who: 'lia', text: 'Isso é roupa de dedetizador, Nando.' },
  { t: 31.4, who: 'bia', text: 'É perfeito. Parece que saiu direto de uma fita perdida.' },
  { t: 33.4, who: 'duda', text: 'Liga essa câmera! Bora testar a luz no corredor.' },
  { t: 35.4, who: 'nando', text: 'Bora. Bia, Caio, Duda — vem comigo. O resto lava a louça.' },
  { t: 38.2, who: 'tiago', text: 'Cuidado com o tapete do corredor, ele escorrega!' },
  { t: 41.4, who: 'caio', text: 'Tá gravando?' },
  { t: 42.6, who: 'nando', text: 'Gravando. Teste de luz, take um. O corredor da casa do Tia—' },
];

/** Quem fala está olhando para onde (para a câmera do Ato A seguir). */
export function speakerAt(t) {
  let cur = null;
  for (const l of LINES) if (l.t <= t) cur = l;
  return cur && t - cur.t < 3 ? cur : null;
}
