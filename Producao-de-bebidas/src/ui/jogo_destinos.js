import { BEBIDAS,BEBIDAS_ATACADO,EQUIPAMENTOS,SUPRIMENTOS } from '../sim/catalogo_jogo.js';

const ABAS={
  gestao:['Veja caixa, lotes em andamento e próximos passos.','início painel visão geral balanço de hoje atalhos'],
  relatorios:['Confira vendas, despesas e saldo de cada dia.','gráfico de vendas desempenho das vendas lucro faturamento dinheiro caixa balanço relatório histórico'],
  safras:['Acompanhe lotes, alertas e planejamento da produção.','lote lotes brix fermentação produzir programar safra vinificação'],
  receitas:['Altere levedura, matéria-prima e preparo do próximo lote.','composição fórmula bebidas cultivar mistura levedura ajustar receita'],
  fermentados:['Cuide das máquinas e lotes de alimentos e licores.','produção pão iogurte queijo kefir conservas licor fábrica'],
  plantacao:['Escolha e plante culturas ou expanda os talhões.','cultura canteiro horta cultivo colheita expandir área semente'],
  agro:['Consulte a previsão, irrigue e gerencie o cultivo protegido.','irrigação clima tempo previsão estufa hidroponia aeroponia npk praga nutrientes','clima'],
  adega:['Guarde, mova e acompanhe lotes e barris.','barris envelhecimento guardar armazenamento amadurecimento carvalho','adega'],
  vinho:['Ajuste garrafa, rótulo, fecho e apresentação.','garrafas taça rolha rótulo estilo apresentação do vinho'],
  mercado:['Veja vendas, procure estoque à venda e ajuste preços.','preço vender atender vendas balcão definir valor comércio'],
  estrutura:['Amplie a loja, o estoque, as prateleiras e os caixas.','estoque depósito capacidade prateleiras balcões caixa registradora ampliar loja','estoque'],
  embalagens:['Escolha o modelo de embalagem usado depois das vendas.','embalagem pacote sacola sacolas papel kraft caixa presente alça reutilizável'],
  campanhas:['Anuncie o negócio e acompanhe as campanhas.','marketing propaganda publicidade jornal rádio tv'],
  praca:['Reponha as porções da vitrine e gerencie mesas.','mesas comida cardápio praça alimentos licores vitrine'],
  degustacao:['Prepare e gerencie as amostras da mesa.','provar amostras clientes vinhos degustação'],
  terminal:['Veja pedidos, vendas e o terminal do balcão.','caixa registradora pedidos terminal computador caixa'],
  organizar:['Reposicione móveis e decorações no cenário.','mover mobília reposicionar itens decorações layout posição reforma'],
  compras:['Compre equipamentos, insumos, itens de decoração ou bebidas de atacado.','atacado insumos equipamento comprar aquisição decoração instalações','equipamentos'],
  equipe:['Gerencie os funcionários e suas áreas de trabalho.','contratar funcionário trabalhadores empregados equipe npcs treinamento cargo','contratar'],
  farmacia:['Consulte o estoque e a exposição didática.','medicamentos remédios farmácia galeria casos'],
  biblioteca:['Pesquise termos e leia referências da biblioteca.','acervo livros estante glossário fontes laboratório pesquisar conceitos biblioteca','biblioteca'],
  eventos:['Veja avaliações, reputação e inspeções.','estrela críticas avaliação fiscalização inspeção reputação higiene vigilância'],
  concursos:['Veja datas, inscrições e prêmios.','competição prêmio prova concurso inscrição'],
  salao:['Reserve o salão e escolha o cardápio do evento.','festa buffet piscina aluguel salão reservar'],
  saves:['Crie, carregue ou gerencie partidas salvas.','salvar gravar carregar progresso slot exportar save backup'],
  personagem:['Personalize corpo, rosto, roupa e aparência.','aparência avatar roupa cabelo idade altura'],
  ritmo:['Ajuste a duração do dia e o ritmo do expediente.','duração velocidade horário expediente até 22 horas dia tempo'],
  graficos:['Ajuste o desempenho do 3D: FPS, resolução, sombras e qualidade.','gráfico gráficas fps qualidade resolução sombras memória desempenho render gpu cpu modo leve performance travando lento engasgando lag','desempenho'],
};

const AREAS={
  campo:['no campo','campo plantação fazenda colheita agricultura agricultor'],
  cantina:['na cantina','cantina vinícola bebidas produção envasar preparador'],
  lab:['no laboratório','lab laboratório analista reagente análise'],
  mercado:['na loja','loja mercado balcão caixa caixas atendente vendedor'],
  adega:['na adega','adega barril fermentação guarda armazenamento'],
  fabrica:['na fábrica','fábrica alimentos fermentados operador produção'],
  praca:['na praça','praça alimentação lanches balcão'],
  farmacia:['na farmácia','farmácia galeria estoque'],
  estufa:['na estufa','estufa horta hidroponia cultivo'],
  pavilhao:['no pavilhão','pavilhão evento concurso apoio'],
  salao:['no salão','salão recepção festa anfitrião'],
};
const compra=(categoria,setor='todos',foco)=>({acao:'compras',categoria,setor,foco:foco??'categoria-'+categoria});
const aba=(foco,setor)=>({acao:'aba',foco,setor});

function acao(id,chave,nome,descricao,termos,frases,destino,miniatura,bonus=0){
  return {id,chave,nome,descricao,termos,frases,destino,miniatura,bonus};
}
const ACOES=[
  acao('equipe','equipe:contratar','Contratar funcionário','Escolha a área, confira vagas e veja a diária antes de contratar.',
    'contratar contratação admito recrutar admissão empregar funcionário trabalhador empregado equipe contratação vaga contratar gente contratar npc',
    ['contratar','contratar funcionário','contratar alguém','admitir funcionário','recrutar trabalhadores'],
    aba('filtro-equipe','todos'),'contratar',26),
  acao('equipe','equipe:treinar','Treinar funcionário','Escolha um funcionário para consultar custo e nível de treinamento.',
    'treinar melhorar aprender treinamento funcionário equipe trabalhador capacidade nível especialização',
    ['treinar','treinar funcionário','treinamento'],aba('filtro-equipe','todos'),'contratar',19),
  acao('compras','compras:equipamentos','Comprar equipamentos','Abra a lista de máquinas e instrumentos e filtre pela área.',
    'comprar equipamento equipamentos adquirir máquinas equipamento aparelhagem maquinário ferramenta instrumento compra instalar instalação',
    ['comprar equipamento','equipamento','equipamentos','comprar máquinas','comprar ferramenta','maquinário'],
    compra('equipamentos'),'equipamentos',26),
  acao('compras','compras:insumos','Comprar insumos','Reponha ingredientes, reagentes e outros materiais de produção.',
    'insumo insumos comprar material materiais repor matérias primas matéria prima ingrediente ingredientes suprimento reagente mudas semente uvas',
    ['insumo','insumos','comprar insumo','comprar insumos','comprar material','comprar reagentes','repor materiais','comprar ingredientes'],
    compra('insumos'),'insumos',26),
  acao('compras','compras:atacado','Comprar bebidas no atacado','Reponha o estoque da loja com bebidas em caixas.',
    'comprar bebida bebidas atacado comprar vinho comum refrigerante cerveja revenda caixa pronta mais vinho',
    ['atacado','comprar no atacado','comprar bebidas','comprar bebidas no atacado'],compra('atacado'),'estoque',23),
  acao('compras','compras:decoracao','Comprar decoração','Consulte móveis, plantas e outras decorações.',
    'comprar decoração móveis quadros tapete plantas holofote comprar mobília bancos mesa',
    ['comprar decoração','comprar móveis','decoração'],compra('decoracao'),null,16),
  acao('compras','compras:infraestrutura','Comprar instalações','Veja equipamentos de apoio à infraestrutura do negócio.',
    'comprar instalações instalar infraestrutura gerador reservatório bombas equipamento armazenamento',
    ['infraestrutura','comprar instalações','comprar infraestrutura'],compra('infraestrutura'),'equipamentos',18),
  acao('graficos','graficos:desempenho','Desempenho e gráficos','Abra o painel do 3D para ajustar FPS, resolução e sombras ou usar o modo leve.',
    'desempenho gráfico gráficos fps otimizar computador lento trava travando engasgo shader sombras resolução perfil qualidade render gpu cpu queda lag modo leve',
    ['desempenho','gráfico','gráficos','qualidade gráfica','melhorar desempenho','aumentar fps','modo leve','fps','jogo travando'],
    aba(),'desempenho',28),
];
for(const [id,[onde,tags]] of Object.entries(AREAS))
  ACOES.push(acao('equipe','equipe:'+id,'Contratar '+onde,'Filtra a equipe por esta área e abre a opção de contratação.',
    'contratar contratar funcionário trabalhador empregado recrutar admissão '+tags,
    ['contratar '+onde],aba('contratar-'+id,id),'contratar',4));
for(const [id,def] of Object.entries(EQUIPAMENTOS))
  ACOES.push(acao('compras','equipamento:'+id,'Comprar '+def.nome,
    def.desc??def.descricao??'Abra este equipamento no catálogo de compras.',
    'comprar instalar equipamento máquina '+def.nome+' '+(AREAS[def.setor]?.[1]??''),
    ['comprar '+def.nome,def.nome],compra('equipamentos',def.setor,'equip-'+id),'equipamentos',4));
for(const [id,def] of Object.entries(SUPRIMENTOS))
  ACOES.push(acao('compras','insumo:'+id,'Comprar '+def.nome,
    'Veja o estoque e o pacote deste item.',
    'comprar repor insumo material suprimento '+def.nome,
    ['comprar '+def.nome,def.nome],compra('insumos','todos','insumo-'+id),'insumos',5));
for(const id of Object.keys(BEBIDAS_ATACADO)) {
  const nome=BEBIDAS[id].nome;
  ACOES.push(acao('compras','atacado:'+id,nome+' no atacado','Abra a caixa desta bebida no catálogo de atacado.',
    'comprar bebida repor atacado revenda '+nome,
    ['comprar '+nome+' no atacado',nome+' no atacado','atacado '+nome],compra('atacado','todos','atacado-'+id),'estoque',3));
}

export function catalogoMenu(grupos) {
  const entradas=[], porId=new Map();
  for(const grupo of grupos)for(const [id,nome] of grupo.abas){
    const [descricao='',termos='',miniatura]=ABAS[id]??[];
    porId.set(id,grupo);entradas.push({id,chave:id,nome,grupo,descricao,termos,miniatura,frases:[],bonus:0});
  }
  for(const a of ACOES){const grupo=porId.get(a.id);if(grupo)entradas.push({...a,grupo});}
  return entradas;
}
