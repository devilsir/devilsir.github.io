// Motor da Dança: contagens, escolha de quem troca e conservação do total.

export function elencoInicial({ A, B }) {
  return Array.from({ length: A + B }, (_, i) => ({
    id: i + 1,
    estado: i < A ? "A" : "B",
    ultimaTroca: 0,
  }));
}

export function contar(elenco) {
  const A = elenco.filter((b) => b.estado === "A").length;
  return { A, B: elenco.length - A };
}

/** Contagens previstas no início e ao fim de cada ciclo. */
export function prever(inicial, ciclos) {
  const fotos = [{ ...inicial }];
  for (const { ab, ba } of ciclos) {
    const f = fotos[fotos.length - 1];
    if (ab > f.A || ba > f.B || ab < 0 || ba < 0) throw new Error("Passagens acima do que existe no grupo no início do ciclo.");
    fotos.push({ A: f.A - ab + ba, B: f.B + ab - ba });
  }
  return fotos;
}

/** Reduz valores impossíveis e devolve quais ciclos precisaram de ajuste. */
export function ajustar(inicial, ciclos) {
  let f = { ...inicial };
  const ajustados = [];
  const limites = [];
  const saida = ciclos.map((c, i) => {
    const limpo = (v) => (Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0);
    limites.push({ ab: f.A, ba: f.B });
    const ab = Math.min(f.A, limpo(c.ab));
    const ba = Math.min(f.B, limpo(c.ba));
    if (ab !== c.ab || ba !== c.ba) ajustados.push(i);
    f = { A: f.A - ab + ba, B: f.B + ab - ba };
    return { ab, ba, ...(Array.isArray(c.quemAB) && { quemAB: c.quemAB }), ...(Array.isArray(c.quemBA) && { quemBA: c.quemBA }) };
  });
  return { ciclos: saida, ajustados, limites };
}

/**
 * Quem foi escolhido a dedo vai primeiro, se estiver no grupo. Depois, quem está há mais tempo
 * sem trocar: pessoas diferentes a cada ciclo.
 */
function escalar(elenco, estado, quantos, escolhidos = []) {
  const vez = (b) => (Array.isArray(escolhidos) && escolhidos.includes(b.id) ? 0 : 1);
  const grupo = elenco
    .filter((b) => b.estado === estado)
    .sort((x, y) => vez(x) - vez(y) || x.ultimaTroca - y.ultimaTroca || x.id - y.id);
  if (quantos > grupo.length) throw new Error("Não há bailarinos suficientes no grupo.");
  return grupo.slice(0, quantos).map((b) => b.id);
}

export function ensaiarCiclo(elenco, { ab, ba, quemAB, quemBA }, numero) {
  const vaoB = escalar(elenco, "A", ab, quemAB); // as duas escolhas olham o início do ciclo
  const vaoA = escalar(elenco, "B", ba, quemBA);
  const depois = elenco.map((b) => {
    if (vaoB.includes(b.id)) return { ...b, estado: "B", ultimaTroca: numero };
    if (vaoA.includes(b.id)) return { ...b, estado: "A", ultimaTroca: numero };
    return { ...b };
  });
  return { elenco: depois, ab: vaoB, ba: vaoA };
}

/** Ensaio completo: estado do elenco em cada fronteira de ciclo e quem trocou. */
export function ensaiar(inicial, ciclos) {
  let elenco = elencoInicial(inicial);
  const quadros = [{ elenco, contagem: contar(elenco) }];
  const trocas = [];
  ciclos.forEach((c, i) => {
    const r = ensaiarCiclo(elenco, c, i + 1);
    elenco = r.elenco;
    trocas.push({ ab: r.ab, ba: r.ba });
    quadros.push({ elenco, contagem: contar(elenco) });
  });
  return { quadros, trocas };
}

/**
 * Alguém foi levado pela mão para um lado do palco, no ciclo i. Devolve a cena nova.
 * Voltar para o lado em que começou o ciclo desfaz a passagem.
 */
export function levar(inicial, ciclos, i, id, lado) {
  const { quadros, trocas } = ensaiar(inicial, ciclos);
  const era = quadros[i].elenco.find((b) => b.id === id).estado;
  const ab = trocas[i].ab.filter((x) => x !== id);
  const ba = trocas[i].ba.filter((x) => x !== id);
  if (era !== lado) (lado === "B" ? ab : ba).push(id);
  return ciclos.map((c, k) => (k === i ? { ab: ab.length, ba: ba.length, quemAB: ab, quemBA: ba } : { ...c }));
}

export const mesmaContagem = (x, y) => x.A === y.A && x.B === y.B;
export const mesmaHistoria = (c1, c2) =>
  c1.length === c2.length && c1.every((c, i) => c.ab === c2[i].ab && c.ba === c2[i].ba);

/** Duas cenas servem ao desafio se têm as mesmas fotos nas pontas e meios diferentes. */
export function compararCenas(inicial, c1, c2) {
  const f1 = prever(inicial, c1);
  const f2 = prever(inicial, c2);
  return {
    mesmoInicio: mesmaContagem(f1[0], f2[0]),
    mesmoFim: mesmaContagem(f1.at(-1), f2.at(-1)),
    meioDiferente: !mesmaHistoria(c1, c2),
  };
}

/** Gerador com semente (mulberry32), para que os testes e o aluno repitam a cena. */
export function sorteador(semente) {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Regra: em cada ciclo, cada A troca com probabilidade pAB e cada B com pBA. */
export function improvisar(inicial, { pAB, pBA, ciclos, semente, descarte = 0 }) {
  const rnd = sorteador(semente);
  let { A, B } = inicial;
  const linhas = [];
  for (let i = 0; i < ciclos; i++) {
    let ab = 0;
    let ba = 0;
    for (let k = 0; k < A; k++) if (rnd() < pAB) ab++;
    for (let k = 0; k < B; k++) if (rnd() < pBA) ba++;
    A += ba - ab;
    B += ab - ba;
    linhas.push({ A, B, ab, ba });
  }
  const uteis = linhas.slice(descarte);
  const media = (c) => uteis.reduce((s, l) => s + l[c], 0) / uteis.length;
  return { linhas, medias: { A: media("A"), B: media("B"), ab: media("ab"), ba: media("ba") } };
}
