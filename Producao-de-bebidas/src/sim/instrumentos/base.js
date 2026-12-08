// Base comum para os instrumentos do laboratório (sem dependência de DOM ou Three.js).
// Cada instrumento lê a AMOSTRA (cópia congelada) e devolve valor, sintomas e diagnóstico de preparo.

/** Gerador determinístico simples (LCG) para ruído de leitura reprodutível por semente. */
export function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

export class InstrumentoBase {
  constructor(nome, seed = 7) {
    this.nome = nome;
    this.r = rng(seed);
    this.log = [];
    this.amostra = null;
  }

  ruido(amp) {
    return (this.r() - 0.5) * 2 * amp;
  }

  nota(txt) {
    this.log.push(txt);
    if (this.log.length > 60) this.log.shift();
    return txt;
  }

  passo(id, label, ok, motivo = '', extra = {}) {
    return { id, label, enabled: !!ok, motivo: ok ? '' : motivo, ...extra };
  }
}
