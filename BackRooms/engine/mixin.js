// =============================================================================
// engine/mixin.js — Junta métodos de várias "classes parciais" numa classe só.
// Permite dividir classes grandes (AudioEngine, Stalker, UI, BuildSystem…) em
// arquivos menores por assunto, mantendo `this` e a mesma API pública.
// =============================================================================
export function applyMixins(target, ...sources) {
  for (const src of sources) {
    for (const key of Object.getOwnPropertyNames(src.prototype)) {
      if (key === 'constructor') continue;
      Object.defineProperty(target.prototype, key, Object.getOwnPropertyDescriptor(src.prototype, key));
    }
  }
  return target;
}
