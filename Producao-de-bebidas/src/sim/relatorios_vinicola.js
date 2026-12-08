export const novoMovimentoDia = saldoInicial => ({saldoInicial,entradas:0,saidas:[],producao:[],vendidas:0,degustadas:0});

const arredondar = n => Math.round(100*n)/100;

function acumular(lista,categoria,nome,qtd) {
  if (qtd <= 0) return;
  const linha = lista.find(item => item.categoria === categoria && item.nome === nome);
  if (linha) linha.qtd = arredondar(linha.qtd+qtd);
  else lista.push({categoria,nome,qtd:arredondar(qtd)});
}

export const registrarDespesa = (s,categoria,nome,valor) => acumular(s.movimentoDia.saidas,categoria,nome,valor);
export const registrarProducao = (s,unidade,nome,qtd) => acumular(s.movimentoDia.producao,unidade,nome,qtd);

export function fecharMovimentoDia(s) {
  s.relatorios.unshift({...s.movimentoDia,dia:s.dia,saldoFinal:s.caixa});
  s.relatorios.length = Math.min(s.relatorios.length,30);
  s.movimentoDia = novoMovimentoDia(s.caixa);
}

export function validarMovimentoDia(valor,caixa) {
  const numero = n => Number.isFinite(n) ? Math.min(1e9,Math.max(0,n)) : 0;
  const linhas = lista => (Array.isArray(lista) ? lista : []).slice(0,250).filter(l =>
    l && typeof l.categoria === 'string' && typeof l.nome === 'string' && numero(l.qtd) > 0).map(l =>
    ({categoria:l.categoria.slice(0,30),nome:l.nome.slice(0,90),qtd:numero(l.qtd)}));
  return {saldoInicial:Number.isFinite(valor?.saldoInicial) ? numero(valor.saldoInicial) : caixa,entradas:numero(valor?.entradas),
    saidas:linhas(valor?.saidas),producao:linhas(valor?.producao),vendidas:numero(valor?.vendidas),degustadas:numero(valor?.degustadas)};
}
