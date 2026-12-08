export function passoInicial(s) {
  if (s.tutorial === 'concluido') return 'concluido';
  if (!s.equipamentos.caixa) return 'caixa';
  if (!s.vendidas && !s.equipe.mercado && !s.turnos.mercado) return 'atendente';
  if (!s.vendidas) return 'venda';
  if (!s.equipamentos.prensa) return 'prensa';
  if ([s.fermentando,s.paraAdega,s.liberando,s.pronto].some(lotes => lotes.some(lote => lote.bebida === 'vinho'))) return 'feito';
  return 'lote';
}
