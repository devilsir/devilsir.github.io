// Motor da Partitura: transforma uma curva de quantidade acumulada em eventos.
// Uma nota para cada incremento igual de produto, nunca uma nota por amostra.

const EPS = 1e-9;

export function validar(pontos) {
  for (let i = 1; i < pontos.length; i++) {
    if (pontos[i].t <= pontos[i - 1].t) return false;
    if (pontos[i].n < pontos[i - 1].n - EPS) return false;
  }
  return pontos.length >= 2;
}

/** Quantidade no instante t, por interpolação linear entre amostras. */
export function valorEm(pontos, t) {
  if (t <= pontos[0].t) return pontos[0].n;
  for (let i = 1; i < pontos.length; i++) {
    const a = pontos[i - 1];
    const b = pontos[i];
    if (t <= b.t + EPS) return a.n + ((b.n - a.n) * (t - a.t)) / (b.t - a.t);
  }
  return pontos[pontos.length - 1].n;
}

export const ehAmostra = (pontos, t) => pontos.some((p) => Math.abs(p.t - t) < 1e-6);

/**
 * Instantes em que a curva ATINGE cada nível n0 + k·Δn (k = 1, 2, ...).
 * Não há evento em t = 0. Em trechos planos, vale a primeira chegada ao nível.
 */
export function passagens(pontos, dn = 1) {
  if (!validar(pontos)) throw new Error("A série precisa ser crescente no tempo e não decrescente em quantidade.");
  if (!(dn > 0)) throw new Error("Δn precisa ser positivo.");
  const n0 = pontos[0].n;
  const total = pontos[pontos.length - 1].n - n0;
  const quantos = Math.floor(total / dn + EPS);
  const eventos = [];
  let i = 1;
  for (let k = 1; k <= quantos; k++) {
    const nivel = n0 + k * dn;
    while (pontos[i].n < nivel - EPS) i++;
    const a = pontos[i - 1];
    const b = pontos[i];
    // arredonda só o ruído de ponto flutuante, para a nota cair dentro do trecho certo
    const t = Math.round((a.t + ((nivel - a.n) * (b.t - a.t)) / (b.n - a.n)) * 1e9) / 1e9;
    eventos.push({ k, nivel, t, interpolado: !ehAmostra(pontos, t), entre: [a, b] });
  }
  return eventos;
}

/** Taxa média de aparecimento de P entre t1 e t2, em mmol/s. */
export function taxaMedia(pontos, t1, t2) {
  return (valorEm(pontos, t2) - valorEm(pontos, t1)) / (t2 - t1);
}

/** Notas em (t1, t2]: a nota que cai na fronteira pertence ao trecho que termina nela. */
export function notasNoTrecho(eventos, t1, t2) {
  return eventos.filter((e) => e.t > t1 + EPS && e.t <= t2 + EPS);
}

/** Move um ponto intermediário respeitando vizinhos, passo e extremos fixos. */
export function moverPonto(pontos, i, n, passo = 0.5) {
  if (i <= 0 || i >= pontos.length - 1) return pontos;
  const arred = Math.round(n / passo) * passo;
  const limitado = Math.min(pontos[i + 1].n, Math.max(pontos[i - 1].n, arred));
  return pontos.map((p, j) => (j === i ? { t: p.t, n: limitado } : { ...p }));
}

/** O que mudou entre duas curvas, trecho a trecho. */
export function compararTrechos(original, nova, cortes, dn = 1) {
  const eo = passagens(original, dn);
  const en = passagens(nova, dn);
  return cortes.slice(1).map((fim, i) => {
    const ini = cortes[i];
    return {
      ini,
      fim,
      antes: notasNoTrecho(eo, ini, fim).length,
      depois: notasNoTrecho(en, ini, fim).length,
      taxaAntes: taxaMedia(original, ini, fim),
      taxaDepois: taxaMedia(nova, ini, fim),
    };
  });
}

/** Ditado: uma curva escondida, com os mesmos finais fixos, para desenhar de ouvido. */
export function sortearDitado(rnd, modelo, evitar = []) {
  const chave = (p) => p.map((q) => q.n).join();
  const fora = new Set([modelo, ...evitar].map(chave));
  for (let i = 0; i < 200; i++) {
    const a = Math.floor(rnd() * 10); // 0 a 9
    const b = a + Math.floor(rnd() * (11 - a)); // de a até 10
    const p = modelo.map((q, j) => ({ t: q.t, n: j === 1 ? a : j === 2 ? b : q.n }));
    if (!fora.has(chave(p))) return p;
  }
  throw new Error("Sem ditado novo.");
}

/** Compara a tentativa com o ditado, trecho a trecho, sem revelar a curva. */
export function conferirDitado(ditado, tentativa) {
  const trechos = ditado.slice(1).map((p, i) => {
    const q = ditado[i];
    const d = p.n - q.n - (tentativa[i + 1].n - tentativa[i].n);
    return { ini: q.t, fim: p.t, dica: Math.abs(d) < EPS ? "igual" : d > 0 ? "mais" : "menos" };
  });
  return { certo: trechos.every((t) => t.dica === "igual"), trechos };
}
