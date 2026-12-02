// O andarilho: silhueta de tinta com chapéu de palha, cajado e lenço dourado ao vento.
// Origem (0,0) nos pés; altura ~100 unidades.
export function wandererMarkup() {
  return `<g class="wanderer" fill="#16130f">
  <path class="scarf" d="M-4,-70 C-20,-66 -34,-74 -52,-64 C-40,-61 -26,-57 -6,-62 Z" fill="#f2c318"/>
  <path d="M-11,-72 Q-18,-30 -25,0 L23,0 Q16,-30 11,-72 Z"/>
  <circle cx="0" cy="-77" r="7"/>
  <path d="M-27,-80 L0,-95 L27,-80 Q0,-75 -27,-80 Z"/>
  <path d="M17,-102 L23,2" stroke="#16130f" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M9,-62 L19,-50" stroke="#16130f" stroke-width="6" stroke-linecap="round"/>
</g>`;
}

export function buildWanderers() {
  document.querySelectorAll('svg[data-wanderer]').forEach((svg) => {
    svg.setAttribute('viewBox', '-60 -110 120 115');
    svg.innerHTML = wandererMarkup();
  });
}
