export const PROFUNDIDADE_NEUBAUER_MM = 0.1;
export const LADO_GRUPO_NEUBAUER_MM = 0.2;
export const CAMPOS_NEUBAUER = [
  ['Superior esquerdo', -1, -1], ['Superior central', 0, -1], ['Superior direito', 1, -1],
  ['Esquerdo', -1, 0], ['Central', 0, 0], ['Direito', 1, 0],
  ['Inferior esquerdo', -1, 1], ['Inferior central', 0, 1], ['Inferior direito', 1, 1],
];
export const GRUPOS_CONTAGEM_NEUBAUER = [
  ['1 · Superior esquerdo', -0.4, -0.4], ['2 · Superior direito', 0.4, -0.4],
  ['3 · Centro', 0, 0],
  ['4 · Inferior esquerdo', -0.4, 0.4], ['5 · Inferior direito', 0.4, 0.4],
];
export const VOLUME_CONTAGEM_UL = GRUPOS_CONTAGEM_NEUBAUER.length * LADO_GRUPO_NEUBAUER_MM ** 2 * PROFUNDIDADE_NEUBAUER_MM;

function hash(i, sal) {
  let n = Math.imul(i ^ sal, 0x9e3779b1);
  n = Math.imul(n ^ (n >>> 16), 0x85ebca6b);
  return ((n ^ (n >>> 13)) >>> 0) / 4294967296;
}

// Coordenadas em mm e identidades estáveis em toda a lâmina ao mover ou ampliar a ocular.
export function celulasNaGrade({ celMl, viab, brot, cepa }, diluicao, xMin, yMin, xMax, yMax) {
  const lado = LADO_GRUPO_NEUBAUER_MM;
  const esperado = celMl * 1000 * lado ** 2 * PROFUNDIDADE_NEUBAUER_MM / diluicao;
  const sal = [...cepa.id].reduce((n, letra) => (n * 31 + letra.charCodeAt(0)) | 0, 0);
  const celulas = [];
  for (let col = 0; col < 15; col++) for (let lin = 0; lin < 15; lin++) {
    const x0 = (col - 7.5) * lado, y0 = (lin - 7.5) * lado;
    if (x0 >= xMax || y0 >= yMax || x0 + lado <= xMin || y0 + lado <= yMin) continue;
    const base = (col * 15 + lin) * 10000;
    const n = Math.round(esperado * (0.85 + 0.3 * hash(base, sal)));
    for (let j = 0; j < n; j++) {
      const i = base + j + 1;
      const x = x0 + hash(i, sal ^ 113) * lado, y = y0 + hash(i, sal ^ 271) * lado;
      // Superior e esquerda pertencem ao campo. Inferior e direita ficam para o vizinho.
      if (x < xMin || y < yMin || x >= xMax || y >= yMax) continue;
      const morta = hash(i, sal ^ 431) >= viab;
      celulas.push({ i, x, y, morta, brotando: !morta && hash(i, sal ^ 617) < brot / 100 });
    }
  }
  return celulas;
}

export function contarNeubauer(dados, diluicao) {
  const metade = LADO_GRUPO_NEUBAUER_MM / 2;
  const grupos = GRUPOS_CONTAGEM_NEUBAUER.map(([nome, x, y]) => {
    const celulas = celulasNaGrade(dados, diluicao, x - metade, y - metade, x + metade, y + metade);
    return { nome, total: celulas.length, vivas: celulas.filter(c => !c.morta).length, brotando: celulas.filter(c => c.brotando).length };
  });
  const total = grupos.reduce((n, g) => n + g.total, 0);
  const vivas = grupos.reduce((n, g) => n + g.vivas, 0);
  const brotando = grupos.reduce((n, g) => n + g.brotando, 0);
  return { grupos, total, vivas, brotando, celMl: total * diluicao / VOLUME_CONTAGEM_UL / 1000 };
}
