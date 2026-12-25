// Realce do controle que o passo a passo está pedindo.
export function marcarPasso(alvo, ativo = true) {
  alvo?.classList.toggle('guia-alvo', ativo);
}
