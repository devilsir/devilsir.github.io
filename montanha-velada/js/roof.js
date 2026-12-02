// Telhado oriental com beirais curvados para cima (usado no templo e na cidade).
// cx = centro, y = linha de baixo do telhado, w = largura do corpo, h = altura até o topo.
export function roofPath(cx, y, w, h) {
  const half = w / 2, l = cx - half - 28, r = cx + half + 28;
  const f = (n) => n.toFixed(1);
  return `M${f(l)},${f(y - 18)} Q${f(cx - half * 0.8)},${f(y + 8)} ${f(cx - half * 0.55)},${f(y + 4)} ` +
    `L${f(cx + half * 0.55)},${f(y + 4)} Q${f(cx + half * 0.8)},${f(y + 8)} ${f(r)},${f(y - 18)} ` +
    `Q${f(cx + half * 0.45)},${f(y - h * 0.35)} ${f(cx)},${f(y - h)} ` +
    `Q${f(cx - half * 0.45)},${f(y - h * 0.35)} ${f(l)},${f(y - 18)} Z`;
}
