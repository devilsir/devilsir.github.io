// Preços e papéis dentro do jogo; não representa aptidão de máquinas reais.
const robo=(nome,custo,descricao,inicial=false)=>Object.freeze({nome,custo,descricao,inicial});
export const ROBOS_LIMPEZA=Object.freeze({
  loja:robo('Loja',0,'Percorre o salão de vendas e recolhe resíduos leves no caminho.',true),
  oficina:robo('Oficina dos Fermentados',0,'Patrulha o anexo de apoio e lavagem, sem entrar nas salas de produção.',true),
  cantina:robo('Cantina',240,'Percorre os corredores livres entre os equipamentos.'),
  adega:robo('Adega',270,'Patrulha o piso do porão, sem subir a escada.'),
  lab:robo('Laboratório de bebidas',310,'Percorre o piso acessível sem mover bancadas nem equipamentos.'),
  biblioteca:robo('Biblioteca',215,'Limpa os corredores livres entre estantes e assentos.'),
  estufa:robo('Estufa de cultivo',240,'Percorre os caminhos livres, longe dos canteiros e das bancadas.'),
  concurso:robo('Pavilhão de concursos',220,'Patrulha o piso coberto fora dos eventos.'),
  festas:robo('Salão de festas',260,'Percorre o salão coberto fora das festas; não vai à piscina.'),
  limpeza:robo('Casa de Limpeza',205,'Patrulha a circulação sem invadir as cubas e os armários.'),
  'farmacia-recepcao':robo('Farmácia — recepção e galeria',265,'Patrulha a área de atendimento e exposição.'),
  'farmacia-tecnica':robo('Farmácia — ala técnica',335,'Percorre a ala técnica e espera as divisórias abrirem antes de cruzar.'),
  'farmacia-biologica':robo('Farmácia — sala biológica',380,'Tem rota e doca próprias, isoladas das demais áreas.'),
});

export function normalizarRobosLimpeza(salvo){
  return Object.fromEntries(Object.entries(ROBOS_LIMPEZA).map(([id,d])=>[id,d.inicial||Boolean(salvo&&Object.hasOwn(salvo,id)&&salvo[id]===true)]));
}
export function roboLimpezaInstalado(s,id){
  if(typeof id!=='string'||!Object.hasOwn(ROBOS_LIMPEZA,id))return false;
  const salvo=s?.higieneSetores?.robos;
  return ROBOS_LIMPEZA[id].inicial||Boolean(salvo&&Object.hasOwn(salvo,id)&&salvo[id]===true);
}
