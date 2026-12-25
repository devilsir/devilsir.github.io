// Preferência de movimento: segue o sistema operacional ou a escolha feita nas opções.
// A classe `movimento-reduzido` na raiz do documento vale para o CSS; o JavaScript consulta movimentoReduzido().
const CHAVE = 'dtc.movimento';
const sistema = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
export const OPCOES_MOVIMENTO = { sistema: { nome: 'Seguir o sistema' }, ligado: { nome: 'Ligadas' }, reduzido: { nome: 'Reduzidas' } };

let escolha = 'sistema';
try { escolha = localStorage.getItem(CHAVE) ?? 'sistema'; } catch { /* armazenamento bloqueado */ }
if (!Object.hasOwn(OPCOES_MOVIMENTO, escolha)) escolha = 'sistema';

export const escolhaMovimento = () => escolha;
export const movimentoReduzido = () => (escolha === 'sistema' ? !!sistema?.matches : escolha === 'reduzido');
const aplicar = () => document.documentElement.classList.toggle('movimento-reduzido', movimentoReduzido());

export function definirMovimento(valor) {
  if (!Object.hasOwn(OPCOES_MOVIMENTO, valor)) return;
  escolha = valor;
  try { localStorage.setItem(CHAVE, valor); } catch { /* vale só nesta sessão */ }
  aplicar();
}

sistema?.addEventListener?.('change', aplicar);
aplicar();
