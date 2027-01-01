import { PART_TYPES, MODULES } from '../data/hardware.js';
import { AGENT_ROLES } from '../data/people.js';
import { PRODUCTS } from '../data/market.js';

const meta = {
  'trabalho:Tarefas':['Aceite encomendas de clientes e acompanhe as tarefas.','trabalhar missão encomenda cliente aceitar proposta projeto entrega serviço tarefa','aceitar tarefa|pegar encomenda|trabalhar|ganhar dinheiro com encomendas'],
  'trabalho:Agentes':['Ative e configure agentes de IA, modelos e ferramentas.','criar agente contratar ia assistente robô configurar modelo rag memória ferramenta supervisão trocar modelo selecionar todos agrupar excluir desativar lote atualizar programação','contratar agente|criar agente|ativar agente|contratar ia|agentes|trocar modelo dos agentes|trocar todos os agentes|desativar agentes|excluir agentes|agrupar agentes|gerenciar agentes'],
  'produtos:Seus produtos':['Gerencie preço, usuários, capacidade e planos de produtos existentes.','produto aplicativo cliente usuário preço assinatura receita consumo fila latência plano editar comercializar vender cota franquia tokens limite semanal cinco horas simultâneo','alterar preço|mudar preço produto|gerenciar produtos|usuários|limite de tokens|limites simultâneos|limites extras|aumentar limite|cota de tokens|franquia de tokens|limite semanal|limite de 5 horas'],
  'produtos:Novo produto':['Crie um produto e escolha o modelo de IA.','criar aplicativo lançar produto novo serviço desenvolver vender comercializar chatbot api','criar produto|novo produto|lançar produto|criar aplicativo'],
  'mercado:Contratos corporativos':['Veja propostas e contratos de clientes empresariais.','contrato empresa corporação cliente corporativo sla proposta negócio vender serviço','contrato corporativo|contratos empresa'],
  'mercado:Benchmarks':['Compare avaliações simuladas, suas IAs e as concorrentes.','benchmark benchmarks avaliação ranking capacidade classificação velocidade custo modelo teste','benchmark|ranking de modelos|avaliar modelos|testar modelos'],
  'mercado:Concorrentes':['Compare empresas e modelos rivais.','rival concorrente mercado competição ranking empresa','concorrentes'],
  'mercado:Tendências':['Veja demanda e modas do mercado.','mercado tendência moda demanda interesse clientes hype','tendências do mercado'],
  'trabalho:Fluxo':['Defina responsáveis, etapas, rodadas, orçamento e supervisão.','workflow fluxo trabalho rodadas revisao testar teste planejar desenvolver implementar aprovação automatizar auto orçamento prazo','fluxo de trabalho|rodadas|limite de rodadas|aprovação humana|automatizar tarefas'],
  'modelos:Mercado':['Compare modelos e fornecedores do mercado.','modelos disponíveis gpt claude gemini grok mistral qwen deepseek llama fornecedor pesos abertos benchmark comparar','comprar modelo|comparar modelos|modelos abertos|mercado ia|modelos descontinuados|modelos antigos'],
  'modelos:Planos':['Contrate assinaturas de assistentes para pessoas.','assinatura plano plus pro assento mensagens mensal chatgpt claude aplicativo contratar assistente','assinar plano|comprar assinatura|contratar assinatura|assinar chatgpt'],
  'laboratorio:Treinar':['Configure o treinamento do seu próprio modelo e acompanhe a perda.','treinar ia treinamento modelo próprio criar rede neural gpu treino comunicação eficiência de comunicação gargalo rede switch quantos parâmetros épocas tokens loss checkpoints fine tuning','treinar modelo|criar minha ia|treinar minha ia|criar modelo próprio|treinar ia|melhorar comunicação|aumentar eficiência de comunicação|taxa de comunicação|treinar dois modelos|treino simultâneo|treinar em paralelo'],
  'pesquisa:Árvore':['Pesquise tecnologias e veja os pré-requisitos.','tecnologia pesquisa pesquisar desbloquear inovação desenvolver árvore upgrade melhorias','pesquisar tecnologia|desbloquear tecnologia|pesquisa'],
  'laboratorio:Dados':['Adquira dados, limpe duplicatas e dados pessoais.','dataset dados treino treinamento adquirir comprar limpar limpeza dedup licença conjunto sintético dados pessoais','comprar dados|limpar dados|adquirir dataset|dados de treino'],
  'laboratorio:Modelos':['Avalie, personalize, faça pós-treino e publique os modelos próprios.','modelo próprio publicar pesos release benchmark avaliação avaliar testar cartão documentação alinhamento pós treino identidade visual símbolo cor logotipo marca','publicar modelo|avaliar modelo|pós treino|ver meus modelos|renomear versão|alterar versão|mudar versão|avaliar minha ia|ir para pós treino|treinamento contínuo|treino automático|atualizar modelo automaticamente|alterar cor do modelo|símbolo da IA|logo da IA|personalizar modelo'],
  'modelos:Contratos':['Gerencie contratos de API e níveis de consumo.','api contrato fornecedor contratar token limite faturamento consumo preço requisição','contratar api|comprar api|cancelar api|contratos de api|api'],
  'modelos:Calculadora':['Calcule os custos de entrada e saída de tokens.','calcular conta preço tokens custo api entrada saída orçamento inferência estimativa','calcular tokens|custo tokens|calcular api|quanto custa token'],
  'laboratorio:Experimentos':['Audite segurança, privacidade, factualidade e robustez dos modelos.','auditoria avaliação teste laboratório experimentos privacidade robustez procedência segurança modelo','auditar modelo|testar segurança da ia|experimentos|auditoria de modelos'],
  'construir:Segurança':['Veja proteção e incidentes da instalação.','segurança física catraca câmera barreira cerca metal acesso firewall proteção backup monitoramento incidente cibersegurança incêndio','segurança da instalação|proteção do datacenter|incidentes digitais|segurança'],
  'laboratorio:Arquitetura':['Visualize a arquitetura e os componentes de um modelo.','arquitetura rede neural transformer parâmetros camada camada atenção arquitetura modelo','arquitetura modelo|ver arquitetura'],
  'pesquisa:Publicações':['Publique artigos e licencie tecnologia.','publicar artigo pesquisa paper licenciar tecnologia ciência publicação','publicar artigo|licenciar tecnologia'],
  'hardware:Servidores':['Gerencie servidores instalados, funções, estado e reparos.','servidor reparar defeito manutenção instalar hardware gpu inferência treino servidor ligado desligar','servidores|consertar servidor|reparar servidor|configurar servidor|hospedar servidor'],
  'construir:Módulos':['Escolha móveis, racks e equipamentos para posicionar.','construir comprar móveis mover mesa rack módulo cadeira bancada laboratório refrigeração banheiro energia switch','construir móveis|colocar mesa|comprar móveis|construir rack|mover móvel'],
  'hardware:Entregas':['Acompanhe as encomendas e recolha peças chegadas em cada instalação.','pedido encomenda caixa correio rastrear entrega frete caminhão retirar recolher receber mercadoria chegada estoque transporte','minha encomenda|minha encomenda chegou|onde está minha encomenda|rastrear encomenda|recolher encomenda|recolher peças|caixa de correio|entregas|quando chega minha compra'],
  'construir:Ampliar':['Amplie lateralmente ou construa andares, subsolo e pátio.','expandir área prédio ampliação ampliar maior terreno escritório andar subsolo porão pátio externo quintal construção lateral laje cobertura telhado','ampliar prédio|ampliar escritório|fazer subsolo|criar subsolo|construir subsolo|criar andar|construir andar|fazer andar|área externa|criar pátio|ampliar pátio|expandir área externa|expandir lateralmente'],
  'construir:Instalação':['Confira energia, refrigeração, PUE e uso de TI.','energia temperatura calor cpu gpu resfriar refrigeração potência consumo pue sobreaquecer energia instalação','temperatura|calor|consumo de energia|pue|refrigeração'],
  'hardware:Comprar':['Compre kits e peças para montar servidores.','comprar peça hardware gpu placa vídeo processador ram ssd fonte kit placa mãe equipamento compra fornecedor','comprar hardware|comprar peças|comprar kit|comprar servidor'],
  'hardware:Estoque':['Confira peças recebidas, monte e instale servidores.','estoque peça montar servidor montagem instalar desmontar equipamento componente vender peça','montar servidor|instalar servidor|peças estoque|vender peças|estoque'],
  'hardware:Nuvem':['Alugue GPUs e administre capacidade na nuvem.','alugar locar nuvem cloud gpu acelerador reserva hospedagem aluguel','alugar gpu|alugar na nuvem|nuvem|gpu nuvem|comprar nuvem|aumentar gpu na nuvem|alugar mais gpu'],
  'construir:Energia':['Escolha contrato e fonte de energia.','contrato energia eletricidade renovável tarifação fonte rede comprar energia energia elétrica','contrato energia|trocar energia|fonte energia'],
  'construir:Água':['Gerencie mananciais, fontes, reservatórios e outorga.','água consumo seca outorga manancial poço reuso reutilizar captação fonte wue reservatório','gerenciar água|trocar fonte água|fonte de água|falta água|wue|outorga'],
  'hardware:Cabe?':['Verifique VRAM, quantização, tamanho de modelo e lote.','calcular memória vram ram contexto parâmetros quantização bits modelo cabe gpu capacidade inferência','o modelo cabe|calcular vram|quanto de vram|cabe na gpu'],
  'mundo:Regiões':['Escolha uma região para construir outra instalação.','datacenter data center abrir filial escritório região país localização instalar construir novo local','abrir datacenter|criar datacenter|construir datacenter|abrir filial|abrir escritório|mudar país'],
  'noticias:Manchetes':['Leia notícias e acontecimentos históricos ou simulados.','notícia evento manchete guerra lançamento história acontecimento fonte','notícias|acontecimentos|eventos mundiais'],
  'mundo:Clima':['Consulte fenômenos climáticos e previsão.','clima tempo meteorologia chuva seca tempestade raio relâmpago el niño la niña previsão estação dia noite temperatura amanhecer anoitecer horário local','previsão do tempo|clima|el niño|temperatura local|dia e noite|horário local|raios'],
  'sociedade:Regiões':['Veja protestos e grupos, negocie e responda à pressão social.','protesto manifestação regulador comunidade sociedade boicote reputação diálogo ambientalista sindicato greve resolver','resolver protesto|gerenciar protestos|protestos|opinião pública|negociar protesto'],
  'mundo:Instalações':['Veja todos os locais e visite um deles em 3D.','instalações locais filiais sede datacenter escritório abrir visitar viajar ver mapa construção','ver datacenter|visitar filial|ver instalações|ir para sede'],
  'mundo:Geopolítica':['Veja rotas e proteções geopolíticas.','rota navio frete geopolítica logística canal ormuz suez panamá malaca proteção guerra sanção','rotas comerciais|rotas navios|geopolítica|proteções'],
  'sociedade:Debates':['Debates sociais, ética, ciência e políticas de IA.','rede social ética privacidade slop criadores direitos civil trabalho pesquisa medicina ciência segurança vigilância governança dados','rede social|ética da ia|debates públicos|controle de privacidade|ia slop'],
  'sociedade:Programas':['Invista em programas sociais e ambientais.','programa social requalificar criadores sustentabilidade transparência água ambiental sociedade investir comunidade','programas sociais|requalificar trabalhadores|investir comunidade'],
  'noticias:Índices':['Confira evolução dos índices de preços.','preço inflação memória ram gpu chips frete energia mercado índice custo escassez','preço dos chips|inflação|índice de preços|preços hardware'],
  'pessoas:Equipe':['Gerencie funcionários, salários, demissões, formação e folgas.','equipe pessoa funcionário empregado demitir salário aumentar promover treinar formação curso folga férias greve funcionário','ver funcionários|demitir funcionário|aumentar salário|treinar funcionário|dar folga|equipe'],
  'pessoas:Contratar':['Veja candidatos e contrate funcionários.','contratar admitir recrutar contratar alguém empregado pessoa especialista funcionário programador engenheiro pesquisador equipe vaga seleção','contratar funcionário|contratar alguém|contratar pessoa|contratar empregado|contratar|recrutar'],
  'pessoas:Departamentos':['Veja a estrutura e força dos departamentos.','departamento setor equipe organização funcionário organograma rh','departamentos|setores da empresa'],
  'financas:Resultado':['Confira caixa, receitas e gastos. No sandbox, ajuste o saldo.','dinheiro caixa lucro custo receita gasto saldo sandbox recurso ilimitado infinito orçamento finança capital','mudar dinheiro|dinheiro infinito|saldo sandbox|recursos ilimitados|finanças|ver caixa'],
  'financas:Crédito':['Gerencie empréstimos e investidores.','crédito financiamento banco empréstimo dívida juros investidor capital captar pagar amortizar','pegar empréstimo|contratar empréstimo|investidores|captar investimento'],
  'financas:Gráficos':['Confira a evolução financeira em gráficos.','gráfico financeiro histórico receita despesas lucro faturamento balanço desempenho gastos caixa','gráfico gastos|gráficos financeiros|histórico lucro'],
  'painel:Metas':['Veja objetivos e etapas do tutorial.','tutorial missão meta objetivo próximo passo progresso etapa conquista','próximo passo|tutorial|metas|missões'],
  'painel:Visão geral':['Confira os indicadores gerais e a reputação da empresa.','resumo visão geral empresa valor valorização reputação avaliação usuário caixa indicadores dashboard','resumo empresa|valor da empresa|reputação'],
  'painel:Diário':['Leia o registro de acontecimentos da partida.','diário histórico acontecimento registro log registro empresa','diário|histórico acontecimentos'],
  'ajustes:Jogo':['Personalize a empresa, salve, importe, exporte e volte ao menu inicial.','salvar save gravar exportar importar carregar partida sair reiniciar menu backup marca empresa símbolo cor logotipo identidade visual','salvar jogo|exportar save|importar save|salvar partida|voltar menu|mudar cor da empresa|alterar símbolo da empresa|personalizar empresa|logo da empresa'],
  'ajustes:Som e imagem':['Ajuste volume, gráficos, sombras e desempenho.','gráfico fps resolução desempenho lento travando lag som áudio volume música efeito mudo silenciar qualidade','aumentar fps|melhorar desempenho|jogo travando|tirar som|desligar som|silenciar jogo|volume|qualidade gráfica|gráficos'],
  'ajustes:Acessibilidade':['Ajuste contraste, movimentos e texto; veja atalhos.','acessibilidade movimento contraste fonte letras tamanho texto teclado tecla atalho pausar pausa velocidade','reduzir movimento|texto maior|atalhos teclado|pausar jogo'],
  'enciclopedia:Artigos':['Leia explicações didáticas sobre inteligência artificial.','aprender ia conceito artigo educação como funciona treinamento história inteligência artificial','aprender sobre ia|como funciona ia|artigos'],
  'enciclopedia:Glossário':['Consulte a definição dos termos técnicos.','glossário definição significado termo dicionário explicar conceito token','glossário|dicionário|definições'],
  'enciclopedia:Conquistas':['Confira conquistas desbloqueadas.','conquista troféu achievement medalha recompensa progresso','conquistas|troféus'],
};
const partTags={gpu:'gpu gpus placa de vídeo acelerador placa gráfica vram',cpu:'cpu processador processadores',ram:'ram memória pentes memória ram',ssd:'ssd armazenamento disco hd',board:'placa mãe chassis motherboard',psu:'fonte alimentação psu energia'};
const popular=['pessoas:Contratar','trabalho:Agentes','hardware:Comprar','hardware:Entregas','construir:Ampliar','laboratorio:Treinar'];
export function catalogoMenu(grupos) {
  const entries=[], byKey=new Map();
  for(const grupo of grupos) for(const [panel,tab,title] of [...grupo.p,...grupo.mais]){
    const key=panel+':'+tab,[description='',terms='',aliases='']=meta[key]||[];
    const e={key,panel,tab,title,group:grupo.n,icon:grupo.id,description,terms,aliases:aliases.split('|').filter(Boolean),bonus:0};
    entries.push(e);byKey.set(key,e);
  }
  const add=(key,id,title,terms,aliases,form,description,bonus=12)=>{
    const base=byKey.get(key); if(!base)return;
    entries.push({...base,key:id,title,terms,aliases:aliases.split('|').filter(Boolean),form,description:description||base.description,bonus});
  };
  for(const [id,name] of Object.entries(PART_TYPES)) {
    const tag=partTags[id]||name;
    add('hardware:Comprar','part:'+id,'Comprar '+name,'comprar adquirir hardware peça '+tag,'comprar '+id+'|comprar '+name+'|comprar '+tag.split(' ').slice(0,2).join(' '),{'hw.t':id},'Abra o catálogo nesta categoria.');
  }
  for(const [id,m] of Object.entries(MODULES)) add('construir:Módulos','module:'+id,'Construir '+m.n,'construir instalar comprar módulo '+m.n+' '+m.g+' '+m.d+(id==='mesa'?' mesa estação de trabalho':''),'construir '+m.n+'|colocar '+m.n+'|comprar '+m.n+(id==='mesa'?'|construir mesa|colocar mesa|comprar mesa|mesa de trabalho':''),{'b.g':m.g},'Abra a categoria '+m.g+' para posicionar o módulo.',6);
  for(const [id,a] of Object.entries(AGENT_ROLES)) add('trabalho:Agentes','agent:'+id,'Ativar agente '+a.n,'agente ia contratar ativar criar '+a.n+' '+a.d,'agente '+a.n+'|contratar agente '+a.n+'|ativar agente '+a.n,{'ag.role':id},'Abra a contratação com essa função selecionada.',8);
  for(const [id,p] of Object.entries(PRODUCTS)) add('produtos:Novo produto','product:'+id,'Criar '+p.n,'criar lançar produto aplicativo inteligência artificial '+p.n+' '+p.d+' '+id,'criar '+p.n+'|lançar '+p.n+'|criar '+id+'|lançar '+id,{'np.k':id},'Abra Novo produto com esta modalidade selecionada.',8);
  entries.push({key:'notificacoes',panel:null,tab:null,title:'Notificações',group:'Menu',icon:'sino',description:'Abra o histórico, veja entregas e dispense avisos.',terms:'notificação notificações aviso alerta sininho histórico recibo mensagens',aliases:['notificações','avisos','sininho','histórico de notificações','ver notificações','histórico de avisos'],bonus:16});
  return entries;
}

const normal=v=>String(v??'').normalize('NFD').replace(/\p{M}+/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const stop=new Set('a o as os um uma de do da dos das no na nos nas em para pra pro por com e como eu quero onde esta estao estar saber achar encontrar conseguir consigo posso tem vejo veja ve ver fica que qual quais meu minha meus minhas isso coisa fazer faco preciso gostaria me'.split(' '));
const tokens=v=>normal(v).split(' ').filter(Boolean);
const variants={compra:'comprar',compro:'comprar',adquirir:'comprar',adquirindo:'comprar',comprando:'comprar',contratacao:'contratar',admissao:'contratar',admitir:'contratar',recrutar:'contratar',contrato:'contrato',funcionarios:'funcionario',empregado:'funcionario',empregados:'funcionario',trabalhador:'funcionario',trabalhadores:'funcionario',colaborador:'funcionario',colaboradores:'funcionario',agentes:'agente',gpus:'gpu',placas:'placa',processadores:'processador',memorias:'memoria',sdd:'ssd',ssd:'ssd',treinamento:'treinar',treino:'treinar',treinando:'treinar',treinei:'treinar',encomendas:'encomenda',pedidos:'pedido',receber:'recolher',retirar:'recolher',recolho:'recolher',chegou:'chega',entregas:'entrega',entregar:'entrega',ampliacao:'ampliar',expandir:'ampliar',expansao:'ampliar',aumentar:'ampliar',porão:'subsolo',porao:'subsolo',externo:'externa',quintal:'patio',graphics:'grafico',graficos:'grafico',grafica:'grafico',performance:'desempenho',lag:'travando',trava:'travando',travamento:'travando',notificacoes:'notificacao',avisos:'aviso',silenciar:'mudo',desligar:'desativar',desligo:'desativar',armazenagem:'estoque',armazem:'estoque',deposito:'estoque'};
const form=v=>variants[v]??(v.length>4&&v.endsWith('s')?v.slice(0,-1):v);
const phrase=(text,part)=>(' '+text+' ').includes(' '+part+' ');
const clean=v=>{const t=tokens(v),c=t.filter(x=>!stop.has(x));return c.length?c:t;};
function distanceOne(a,b){
  if(a.length<4||b.length<4||Math.abs(a.length-b.length)>1)return false;
  if(a.length===b.length){const i=[];for(let x=0;x<a.length;x++)if(a[x]!==b[x])i.push(x);return i.length===1||i.length===2&&i[0]+1===i[1]&&a[i[0]]===b[i[1]]&&a[i[1]]===b[i[0]];}
  const m=a.length<b.length?a:b,M=a.length>b.length?a:b;let p=0;while(p<m.length&&m[p]===M[p])p++;return m.slice(p)===M.slice(p+1);
}
const cache=new WeakMap();
function index(grupos){
  if(!cache.has(grupos)) cache.set(grupos,catalogoMenu(grupos).map(item=>{
    const fields=[item.title,item.terms,item.description,item.group].map(tokens);
    return {item,fields,normFields:fields.map(f=>f.join(' ')),aliases:item.aliases.flatMap(x=>[normal(x),clean(x).map(form).join(' ')])};
  }));
  return cache.get(grupos);
}
const wordScore=(f,p)=>f.includes(p)?1:f.some(w=>form(w)===form(p))?.9:p.length>=3&&f.some(w=>w.startsWith(p))?.65:f.some(w=>distanceOne(p,w))?.36:0;
export function localizarNoMenu(grupos,query,limit=7){
  const raw=tokens(String(query??'').slice(0,112)), words=[...new Set(clean(raw.join(' ')))], exact=raw.join(' '), search=words.join(' '), normalized=words.map(form).join(' '), results=[];
  for(const {item,fields,normFields,aliases} of index(grupos)){
    if(!search){if(popular.includes(item.key))results.push({...item,score:100-popular.indexOf(item.key)});continue;}
    const direct=normFields[0]===exact||normFields[0]===search, alias=aliases.includes(exact)||aliases.includes(search)||aliases.includes(normalized), titlePhrase=phrase(normFields[0],search);
    let score=(direct?170:alias?135:titlePhrase?36:phrase(normFields[1],search)&&words.length>1?13:0)+(item.bonus||0),valid=true,strong=0;
    for(const word of words){
      const [a,b,c,d]=fields.map(f=>wordScore(f,word));const gain=Math.max(a*28,b*16,c*10,d*4);
      if(!gain&&!alias){valid=false;break;}if(Math.max(a,b,c)>=.9)strong++;score+=gain;
    }
    if(valid)results.push({...item,score:score+strong*2});
  }
  const seen=new Set(), ranked=results.sort((a,b)=>b.score-a.score||a.title.localeCompare(b.title,'pt-BR')).filter(r=>!seen.has(r.key)&&seen.add(r.key));
  return limit===null?ranked:ranked.slice(0,Math.max(0,Math.min(ranked.length,Number(limit)||0)));
}
