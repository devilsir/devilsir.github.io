export const ACOES_HIGIENE = [
  ['sabao', 'Lavar com sabão'],
  ['alcool', 'Higienizar bancada com álcool'],
  ['sanitaria', 'Higienizar utensílios com água sanitária'],
  ['sujar', 'Simular sujidade'],
];

export function estadoHigiene(dados) {
  return dados?.higiene ?? { bancada: 'higienizada', utensilios: 'higienizados' };
}

export function higieneCompleta(dados) {
  const { bancada, utensilios } = estadoHigiene(dados);
  return bancada === 'higienizada' && utensilios === 'higienizados';
}

export function executarHigiene(dados, acao) {
  if (!dados) return '';
  const estado = (dados.higiene ??= estadoHigiene(dados));
  switch (acao) {
    case 'sujar':
      estado.bancada = 'suja';
      estado.utensilios = 'sujos';
      return 'Sujidade simulada na bancada e nos utensílios.';
    case 'sabao':
      if (estado.bancada === 'suja') estado.bancada = 'limpa';
      if (estado.utensilios === 'sujos') estado.utensilios = 'limpos';
      return 'O sabão removeu a sujidade. Confira quais superfícies ainda precisam de higienização.';
    case 'alcool':
      if (estado.bancada === 'suja') return 'Lave a bancada com sabão primeiro.';
      estado.bancada = 'higienizada';
      return 'A bancada foi higienizada na simulação.';
    case 'sanitaria':
      if (estado.utensilios === 'sujos') return 'Lave os utensílios com sabão primeiro.';
      estado.utensilios = 'higienizados';
      return 'Os utensílios foram higienizados na simulação.';
    default:
      return '';
  }
}
