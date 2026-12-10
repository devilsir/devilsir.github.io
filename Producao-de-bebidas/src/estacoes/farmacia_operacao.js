// Estado da cenografia 3D: não controla equipamentos físicos nem parâmetros de processo.
const SEM_PORTA = new Set(['filtracao-tff','cromatografia-industrial']);
const PAUSA_AO_ABRIR = new Set([
  'biorreator-industrial','biorreator-uso-unico','preparo-meio',
  'centrifuga-discos','homogeneizador','cristalizador',
  'cip-sip','hvac-hepa','envase-asseptico','liofilizador-industrial',
  'biorreator','liofilizador','controle','frio',
]);

export const temPortaFarmacia = id => !SEM_PORTA.has(id);
export const pausaAoAbrirFarmacia = id => PAUSA_AO_ABRIR.has(id);

/**
 * {ligada} é o pedido de demonstração; a porta nunca dá partida na máquina.
 * O pedido de abertura interrompe a parte móvel já no primeiro quadro, e a
 * leitura geométrica impede que ela reinicie no meio do fechamento.
 */
export function estadoOperacaoFarmacia(id, abertura=0, ligada=false, abrindo=false) {
  const inspecao = temPortaFarmacia(id)&&(!!abrindo||abertura>.014);
  const bloqueio = !!ligada&&inspecao&&pausaAoAbrirFarmacia(id);
  return {inspecao,bloqueio,rodando:!!ligada&&!bloqueio};
}
