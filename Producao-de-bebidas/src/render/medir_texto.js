// Medidas de texto para rótulos e placas em canvas.
// Medir no tamanho final obrigava o navegador a preparar uma fonte nova por rótulo (cerca de 1 s ao abrir a vinícola).
// A largura cresce na mesma proporção da fonte: mede-se uma vez, num tamanho fixo, e o resto é conta.
const REFERENCIA = 64, medidas = new Map();
let ctx = null;

/** Largura, subida e descida de um texto com fonte de 1 px. Multiplique pelo tamanho desejado. */
export function medidaDoTexto(texto, peso, familia) {
  const chave = `${peso}|${familia}|${texto}`;
  let m = medidas.get(chave);
  if (m) return m;
  ctx ??= document.createElement('canvas').getContext('2d');
  ctx.font = `${peso} ${REFERENCIA}px ${familia}`;
  const t = ctx.measureText(texto);
  m = { largura: t.width / REFERENCIA, sobe: t.actualBoundingBoxAscent / REFERENCIA, desce: t.actualBoundingBoxDescent / REFERENCIA };
  if (medidas.size > 4000) medidas.clear();
  medidas.set(chave, m);
  return m;
}

/** Tamanho em pixels inteiros: rótulos vizinhos passam a dividir a mesma fonte já preparada. */
export const tamanhoInteiro = (tamanho) => (tamanho >= 10 ? Math.floor(tamanho) : tamanho);
