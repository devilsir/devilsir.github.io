// Cor do líquido derivada das propriedades (apenas visual).
export function hex(c) { return typeof c === 'number' ? c : parseInt(String(c || '#d9c27a').replace('#', ''), 16); }
export function corLiquido(props) {
  const base = hex(props.cor);
  const tb = Math.min(1, (props.turbidez || 0) / 80);
  if (tb <= 0.02) return base;
  const r = (base >> 16) & 255, g = (base >> 8) & 255, b = base & 255;
  const mix = (x) => Math.round(x + (225 - x) * tb * 0.45);
  return (mix(r) << 16) | (mix(g) << 8) | mix(b);
}
export const CORES = {
  agua: '#cfe8ff', caldoCana: '#b9b04a', mostoCana: '#c8be6a', vinhoCana: '#d8d2a0', cachaca: '#f2f0e6', cachacaEnvelhecida: '#d9a441',
  mostoTinto: '#5b1830', vinhoTinto: '#5a0f24', mostoBranco: '#d7d08a', vinhoBranco: '#e8df9c', rose: '#e58aa0',
  mostoCerveja: '#c98b2e', cerveja: '#e0a83a', xarope: '#e7c25a', xaropeComposto: '#f0b23a', refrigerante: '#f7c44a',
  mel: '#d99a1e', mostoMel: '#e8c25a', hidromel: '#f0d77a', alcool: '#f4f6f8', gin: '#f2f6f0', infusaoGin: '#c9c89a', mostoUisque: '#b97a2a', uisque: '#c8862f',
};
