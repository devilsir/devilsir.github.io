import { BEBIDAS,BEBIDAS_ATACADO,EQUIPAMENTOS,SUPRIMENTOS } from '../sim/catalogo_jogo.js';

import {ROBOS_LIMPEZA} from '../sim/robos_limpeza.js';
import {INSUMOS_LIMPEZA,SETORES_RESIDUOS} from '../sim/residuos_setores.js';
import {SETORES_VERBA} from '../sim/verba_setores.js';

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
  verbas:['Ajuste o orçamento de cada setor até 200% e veja o efeito na produção e no atendimento.','verba orçamento porcentagem orçamento de produção dinheiro despesa operação percentual alocação'],
  higiene:['Limpe equipamentos, contrate a equipe e ajuste a verba diária.','casa de limpeza depósito de limpeza lavagem limpeza higienizar manutenção sujeira orçamento verba contratar funcionário de limpeza equipe de limpeza saneamento lavadora vistoria sanitaria kit de limpeza lixeira lixo resíduos reciclagem descarte sabão detergente','equipamentos'],
  equipe:['Gerencie os funcionários e suas áreas de trabalho.','contratar funcionário trabalhadores empregados equipe npcs treinamento cargo','contratar'],
  farmacia:['Consulte o estoque e a exposição didática.','medicamentos remédios farmácia galeria casos'],
  biblioteca:['Pesquise termos e leia referências da biblioteca.','acervo livros estante glossário fontes laboratório pesquisar conceitos biblioteca','biblioteca'],
  eventos:['Veja avaliações, reputação e inspeções.','estrela críticas avaliação fiscalização inspeção reputação higiene vigilância'],
  concursos:['Veja datas, inscrições e prêmios.','competição prêmio prova concurso inscrição'],
  salao:['Reserve o salão e escolha o cardápio do evento.','festa buffet piscina aluguel salão reservar'],
  saves:['Crie, carregue ou gerencie partidas salvas.','salvar gravar carregar progresso slot exportar save backup'],
  personagem:['Personalize corpo, rosto, roupa e aparência.','aparência avatar roupa cabelo idade altura'],
  ritmo:['Ajuste a duração do dia e o ritmo do expediente.','duração velocidade horário expediente até 22 horas dia tempo'],
  graficos:['Ajuste o desempenho do 3D e ligue ou desligue as decorações de datas especiais.','gráfico gráficas fps qualidade resolução sombras memória desempenho render gpu cpu modo leve performance travando lento engasgando lag decoração decorações sazonal sazonais festas natal neve halloween páscoa carnaval ano novo','desempenho'],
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
  acao('higiene','higiene:robos','Robôs de limpeza','Veja os robôs instalados e compre uma unidade para cada local.',
    'comprar robô aspirador automatizar piso ronda instalar doca robôs limpeza automação',
    ['robô','robôs','robô de limpeza','comprar robô','instalar robô','robôs de limpeza','comprar aspirador'],
    aba('higiene-robos'),'equipamentos',30),
  acao('higiene','higiene:robos-farmacia','Robôs da farmácia','Compare as três instalações: recepção, ala técnica e área biológica.',
    'comprar robô robôs limpeza farmácia galeria recepção ala técnica área biológica',
    ['robô farmácia','comprar robô farmácia','robôs da farmácia'],
    aba('higiene-robos'),'equipamentos',22),
  acao('higiene','higiene:casa','Casa de Limpeza','Abra o acesso ao prédio no extremo leste do pátio, com lavatório, cuba e depósito.',
    'visitar casa de limpeza prédio depósito almoxarifado lavagem apoio lavar utensílios pia lavatório',
    ['casa de limpeza','visitar casa de limpeza','onde fica a casa de limpeza','depósito de limpeza'],
    aba('visitar-casa-limpeza'),'equipamentos',22),
  acao('higiene','higiene:lixeiras','Lixeiras e lixo no chão','Instale lixeiras, esvazie recipientes ou recolha o lixo por área.',
    'lixeira lixeiras lixo resíduos lixo no chão reciclagem descarte papel lata canudo folha recibo guardanapo lixo inicial recolher esvaziar',
    ['lixeira','lixo','resíduos','recolher lixo','lixo no chão','comprar lixeira','esvaziar lixeira','coleta de lixo'],
    aba('higiene-residuos'),'equipamentos',27),
  acao('higiene','higiene:materiais','Materiais de limpeza','Abre o estoque de sabão, detergente e limpador para reposição.',
    'comprar materiais limpeza sabão detergente limpador produto consumíveis insumos de limpeza estoque',
    ['materiais de limpeza','comprar material de limpeza','comprar materiais de limpeza','insumos de limpeza','produtos de limpeza'],
    aba('higiene-consumiveis'),'insumos',24),
  acao('higiene','higiene:equipe','Contratar equipe de limpeza','Abra a escala e contrate alguém para as rotinas automáticas.',
    'contratar funcionário equipe de limpeza trabalhador pessoal manutenção faxina',
    ['contratar limpeza','contratar funcionário de limpeza','contratar equipe de limpeza','equipe de limpeza'],
    aba('higiene-contratar'),'contratar',23),
  acao('higiene','higiene:verba','Verba diária de limpeza','Ajuste quanto a equipe pode gastar com rotinas automáticas por dia.',
    'orçamento verba dinheiro limite diário limpeza manutenção lavagem gasto equipe',
    ['verba de limpeza','orçamento de limpeza','limite diário de limpeza'],
    aba('higiene-verba'),'estoque',24),
  acao('graficos','graficos:sazonal','Decorações de datas especiais','Ative ou desative enfeites, luzes festivas e neve de Natal sem alterar o clima normal.',
    'desativar desligar tirar remover ligar ativar festa datas especiais enfeites ornamento decoração sazonal neve natal halloween páscoa carnaval ano novo ambientação',
    ['desligar natal','tirar neve','desativar neve','desativar decorações','decorações sazonais','decorações de datas especiais','desligar decorações','enfeites de natal','ambientação'],
    aba('decoracoes-sazonais'),'desempenho',25),
  acao('fermentados','fermentados:visita','Visitar a Oficina de Fermentados','Encontre a entrada 3D e os setores de padaria, laticínios, conservas e licores.',
    'visitar oficina fábrica produção alimentos fermentados padaria laticínios conservas licor',
    ['visitar oficina','oficina de fermentados','visitar oficina de fermentados','visitar fabrica de fermentados'],
    aba('visitar-fabrica'),'equipamentos',22),
  acao('fermentados','fermentados:maquinas','Equipamentos da oficina','Veja as estações necessárias para produzir pães, laticínios, conservas e licores.',
    'máquinas forno amassadeira pasteurizador prensa cuba maturação envasadora macerador filtro oficina fermentados',
    ['equipamentos da oficina','máquinas da oficina','comprar máquinas da oficina','máquinas de fermentados'],
    {...aba('fermentados-maquinas'),painel:'maquinas'},'equipamentos',22),
  acao('fermentados','fermentados:referencias','Referências da oficina','Abra as referências dos fabricantes que serviram para modelar as máquinas.',
    'referências oficina fontes documentação fabricante modelos equipamentos padaria laticínios máquina ficha equipamento',
    ['referências da oficina','fontes da oficina','fabricantes dos equipamentos da oficina'],
    {...aba('fermentados-referencias'),painel:'referencias'},'biblioteca',21),
  acao('farmacia','farmacia:acervo','Acervo da farmácia','Consulte os casos didáticos e os equipamentos da ala técnica.',
    'farmácia biorreator tratamento biotecnologia cabine biossegurança centrífuga medicamentos ala técnica',
    ['acervo da farmácia','ala técnica da farmácia','equipamentos da farmácia'],
    {...aba('acervo-farmacia'),painel:'acervo'},'equipamentos',20),
  acao('biblioteca','biblioteca:pesquisar','Pesquisar na biblioteca','Abra o acervo de máquinas e o glossário de química, cultivo e fermentação.',
    'pesquisar biblioteca consultar livro glossário equipamento conceitos brix npk aeroponia fermentação limpeza oficina fontes',
    ['pesquisar na biblioteca','biblioteca de equipamentos','glossário','buscar livro'],
    aba('ir-biblioteca'),'biblioteca',21),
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
for(const [id,def] of Object.entries(ROBOS_LIMPEZA)){
  const local=def.nome;
  ACOES.push(acao('higiene','robo:'+id,'Robô de limpeza: '+local,
    def.inicial?'Equipamento inicial. Consulte o robô instalado nesta área.':'Consulte o preço e compre o robô para esta área.',
    'robo robô comprar instalar aspirador limpeza estação '+local,
    ['robô '+local,'robô de limpeza '+local,'comprar robô '+local,'instalar robô '+local],
    aba('higiene-robo-'+id),'equipamentos',21));
}
for(const [id,def] of Object.entries(INSUMOS_LIMPEZA)){
  ACOES.push(acao('higiene','limpeza-insumo:'+id,'Comprar '+def.nome+' de limpeza',def.descricao,
    'comprar repor higiene limpeza estoque consumível '+def.nome,
    ['comprar '+def.nome,def.nome],aba('comprar-material-limpeza-'+id),'insumos',21));
}
for(const [id,def] of Object.entries(SETORES_RESIDUOS)){
  ACOES.push(acao('higiene','lixeira:'+id,'Comprar lixeira: '+def.nome,
    'Escolha o modelo de lixeira para esta área.',
    'comprar lixeira lixo coletor descarte instalar '+def.nome,
    ['comprar lixeira '+def.nome,'lixeira '+def.nome],aba('comprar-lixeira-'+id),'equipamentos',22));
}
for(const [id,def] of Object.entries(SETORES_VERBA)){
  ACOES.push(acao('verbas','verba:'+id,'Verba: '+def.nome,def.efeito,
    'verba orçamento percentual até 200 alocação '+def.nome,
    ['verba '+def.nome,'orçamento '+def.nome],aba('verba-'+id+'-salvar'),'estoque',19));
}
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
