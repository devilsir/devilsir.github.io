// "Contorna e depois pinta": cada título de capítulo ganha um cartão. Primeiro as linhas da
// moldura se desenham a partir dos cantos (passando um pouco das pontas, como pincel), depois
// o fundo branco se abre em círculo e só então as letras assentam. (Animações em css/paint.css)

const NS = 'http://www.w3.org/2000/svg';

function draw(card, svg) {
  const W = card.offsetWidth, H = card.offsetHeight;
  if (!W || !H) return;
  const m = 6;
  const line = (d, delay) => `<path class="line" pathLength="1" d="${d}" style="--d:${delay}s"/>`;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.innerHTML =
    `<path class="card-fill" d="M${m + 4},${m + 5} L${W - m - 3},${m + 3} L${W - m - 5},${H - m - 3} L${m + 3},${H - m - 5} Z"/>` +
    line(`M${m - 4},${m + 2} L${W - m + 12},${m - 1}`, 0) +              // topo (da esquerda p/ direita)
    line(`M${m + 1},${m - 9} L${m - 1},${H - m + 6}`, 0.12) +           // esquerda (descendo)
    line(`M${W - m},${m - 5} L${W - m + 2},${H - m + 10}`, 0.38) +      // direita
    line(`M${m - 10},${H - m} L${W - m + 6},${H - m - 2}`, 0.52);       // base
}

export function buildTitleCards() {
  document.querySelectorAll('.panel h2.ink-title').forEach((h2) => {
    const card = document.createElement('div');
    card.className = 'title-card';
    h2.before(card);
    card.append(h2);
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'card-art');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('preserveAspectRatio', 'none');
    card.prepend(svg);
    new ResizeObserver(() => draw(card, svg)).observe(card);
  });
}
