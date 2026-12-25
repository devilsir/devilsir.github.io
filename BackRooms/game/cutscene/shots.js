// =============================================================================
// game/cutscene/shots.js — Planos de câmera em 3ª pessoa da introdução
// (coordenadas LOCAIS da casa: sala x −3..3, z 2..8,4; corredor z < 2).
//   start     [marco de T ou id de fala, deslocamento em s] — quando o plano começa;
//             vai até o começo do próximo (ou `until`)
//   from/to   posição da câmera no início/fim do plano (move suave dentro dele)
//   look      ponto fixo [x,y,z] OU id de ator (segue a cabeça dele)
//   lookTo    (opcional) ponto final do olhar
//   shake     câmera na mão (0..1)
//   fov       lente: 34 = rosto, 50 = duas pessoas, 60 = a sala
// Troca de plano = corte seco. Os cortes caem um pouco DEPOIS de a pessoa começar
// a falar (ou antes, para pegar a reação), nunca todos em cima da fala.
// =============================================================================

const SHOTS = [
  // abertura: plano geral do canto da janela, aproximando devagar
  { start: [null, 0], until: ['povStart', 0], from: [2.55, 1.95, 8.05], to: [1.85, 1.62, 7.25], look: [0, 0.85, 4.9], lookTo: [0, 0.95, 5.3], shake: 0.6, fov: 60 },
  // Ato C: plano geral do fundo, ele entra pela porta
  { start: ['walkIn', 0], from: [-2.45, 1.8, 7.95], to: [-2.1, 1.65, 7.4], look: [0, 1.25, 2.6], lookTo: [0, 1.3, 3.0], shake: 0.7, fov: 54 },
  // por cima do ombro do Rafa/Lia: Caio comemorando do outro lado da mesa
  { start: ['maneiro', 0.35], from: [-2.05, 1.72, 5.58], to: [-1.92, 1.68, 5.52], look: 'caio', shake: 1, fov: 40 },
  // a Lia, sem se impressionar
  { start: ['dedetizador', -0.35], from: [1.95, 1.5, 6.75], to: [1.8, 1.46, 6.65], look: 'lia', shake: 0.8, fov: 34 },
  // contraplano da porta: costas do Nando, a mesa inteira rindo
  { start: ['figurino', 0.5], from: [0.42, 1.62, 1.75], to: [0.32, 1.6, 1.95], look: [-0.2, 1.0, 5.6], shake: 1, fov: 54 },
  // Bia, depois o Tiago
  { start: ['perfeito', -0.2], from: [-1.75, 1.5, 7.0], to: [-1.6, 1.45, 6.7], look: 'bia', shake: 0.8, fov: 36 },
  { start: ['arrumou', 0.25], from: [1.9, 1.5, 5.3], to: [1.75, 1.46, 5.2], look: 'tiago', shake: 0.8, fov: 34 },
  // lateral da janela: Nando contando da fita; fica nele no silêncio
  { start: ['brecho', 0.4], from: [2.3, 1.55, 4.3], to: [1.75, 1.5, 4.05], look: 'nando', shake: 0.9, fov: 44 },
  // a mesa, ainda olhando para a lâmpada
  { start: ['lampDip', 0.75], from: [1.9, 1.52, 6.9], to: [1.8, 1.48, 6.75], look: 'rafa', shake: 0.9, fov: 38 },
  // Duda animada → Nando chamando
  { start: ['liga', 0.2], from: [2.55, 1.55, 3.3], to: [2.4, 1.5, 3.7], look: 'nando', lookTo: [0, 1.15, 4.6], shake: 1, fov: 52 },
  // saída: do canto, acompanhando o grupo até a porta
  { start: ['leave', 0.4], until: ['hall', 0], from: [2.5, 1.85, 7.9], to: [1.9, 1.75, 6.9], look: 'group', shake: 1, fov: 60 },
];

/** Planos com tempos (roteiro montado em script.js). */
export function buildShots(script) {
  const when = ([key, off]) => (key === null ? off : (script.T[key] ?? script.line(key).t) + off);
  const out = SHOTS.map((s) => ({ ...s, t0: when(s.start) }));
  out.forEach((s, i) => (s.t1 = s.until ? when(s.until) : out[i + 1].t0));
  return out;
}

/** Plano ativo em `t` (ou null). */
export function shotAt(shots, t) {
  for (const s of shots) if (t >= s.t0 && t < s.t1) return s;
  return null;
}
