// =============================================================================
// game/cutscene/shots.js — Planos de câmera em 3ª pessoa da introdução
// (coordenadas LOCAIS da casa: sala x −3..3, z 2..8,4; corredor z < 2).
//   from/to   posição da câmera no início/fim do plano (move suave dentro dele)
//   look      ponto fixo [x,y,z] OU id de ator (segue a cabeça dele)
//   lookTo    (opcional) ponto final do olhar
// Troca de plano = corte seco (como num filme); dentro do plano tudo é suave.
// =============================================================================

export const SHOTS = [
  // abertura: plano geral do canto da janela, aproximando devagar
  { t0: 0, t1: 7.0, from: [2.55, 1.95, 8.05], to: [1.85, 1.62, 7.25], look: [0, 0.85, 4.9], lookTo: [0, 0.95, 5.3] },
  // Ato C: plano geral do fundo, ele entra pela porta
  { t0: 44.6, t1: 51.2, from: [-2.45, 1.8, 7.95], to: [-2.1, 1.65, 7.4], look: [0, 1.25, 2.6], lookTo: [0, 1.3, 3.0] },
  // por cima do ombro do Rafa/Lia: Caio comemorando do outro lado da mesa
  { t0: 51.2, t1: 53.6, from: [-2.05, 1.72, 5.58], to: [-1.92, 1.68, 5.52], look: 'caio' },
  // contraplano da porta: costas do Nando, a mesa inteira reagindo
  { t0: 53.6, t1: 57.6, from: [0.42, 1.62, 1.75], to: [0.32, 1.6, 1.95], look: [-0.2, 1.0, 5.6] },
  // Bia e a fileira da direita, do lado esquerdo da sala
  { t0: 57.6, t1: 61.8, from: [-1.75, 1.5, 7.0], to: [-1.6, 1.45, 6.7], look: 'bia', lookTo: 'caio' },
  // lateral da janela: Nando contando da fita, a mesa ao fundo
  { t0: 61.8, t1: 69.6, from: [2.55, 1.55, 3.3], to: [2.4, 1.5, 3.7], look: 'nando', lookTo: [0, 1.15, 4.6] },
  // saída: do canto, acompanhando o grupo até a porta
  { t0: 69.6, t1: 77.0, from: [2.5, 1.85, 7.9], to: [1.9, 1.75, 6.9], look: 'group' },
];

/** Plano ativo em `t` (ou null). */
export function shotAt(t) {
  for (const s of SHOTS) if (t >= s.t0 && t < s.t1) return s;
  return null;
}
