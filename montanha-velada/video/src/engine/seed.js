// Aleatório determinístico para o vídeo. O jogo usa Math.random (e alguns módulos guardam
// uma referência a ele ao carregar), então este módulo tem de ser o PRIMEIRO a ser importado.
// Cada simulação roda com o próprio gerador (run(gen, fn)); fora dela vale o Math.random original:
// assim o que o Remotion sorteia entre um quadro e outro não muda o filme.
const original = Math.random;
let active = null;
Math.random = () => (active ? active() : original());

export function mulberry(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function run(gen, fn) {
  const prev = active;
  active = gen;
  try { return fn(); } finally { active = prev; }
}
