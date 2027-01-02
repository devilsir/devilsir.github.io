// Produtos, encomendas, concorrentes e modos de jogo. Tudo aqui é fictício/simulado.
// dom: pesos por domínio · size: público potencial maduro · tok: milhões de tokens de saída por usuário/mês
// ratio: tokens de entrada por token de saída · ref: preço mensal de referência · tol: tolerância à latência (s)
export const PRODUCTS = {
  chatbot:  { n: 'Assistente conversacional', dom: { ling: 3, fac: 2, rob: 1 }, size: 900e3, tok: .12, ratio: 3, ref: 12, tol: 6, units: 40, trend: 'chat', d: 'Mercado enorme e disputado.' },
  tutor:    { n: 'Tutor educacional', dom: { ling: 2, fac: 3, mat: 1, seg: 2 }, size: 260e3, tok: .1, ratio: 4, ref: 10, tol: 8, units: 45, trend: 'educacao', rag: 1, soc: 1, d: 'Exige factualidade e segurança; ganha simpatia social.' },
  traducao: { n: 'Tradução especializada', dom: { tra: 4, ling: 1, fac: 1 }, size: 190e3, tok: .06, ratio: 1.2, ref: 9, tol: 12, units: 30, d: 'Modelos pequenos bem ajustados brilham aqui.' },
  copiloto: { n: 'Copiloto de programação', dom: { cod: 5, mat: 1, rob: 1 }, size: 230e3, tok: .7, ratio: 5, ref: 21, tol: 4, units: 70, trend: 'agentes', d: 'Consome muitos tokens: cuidado com a margem.' },
  pesquisa: { n: 'Assistente de pesquisa', dom: { cie: 3, fac: 3, ling: 1 }, size: 90e3, tok: .5, ratio: 8, ref: 30, tol: 25, units: 65, trend: 'pesquisa', rag: 1, priv: 1, d: 'Universidades e laboratórios valorizam citações.' },
  visao:    { n: 'Visão e documentos', dom: { vis: 5, rob: 2 }, size: 120e3, tok: .09, ratio: 9, ref: 26, tol: 15, units: 75, mod: 'vis', priv: 1, d: 'Leitura de imagens e formulários para empresas.' },
  voz:      { n: 'Assistente de voz', dom: { aud: 4, ling: 2, rob: 1 }, size: 240e3, tok: .22, ratio: 2, ref: 15, tol: 1.6, units: 85, mod: 'aud', trend: 'voz', d: 'Latência alta estraga a conversa.' },
  midia:    { n: 'Estúdio de mídia gerada', dom: { vid: 4, vis: 2, aud: 1 }, size: 210e3, tok: 1.1, ratio: .4, ref: 27, tol: 60, units: 110, mod: 'vid', trend: 'midia', art: 1, d: 'Alto valor, alto consumo e questões autorais.' },
  imagem: { n:'Gerador de imagens', dom:{vis:5,ling:1},size:180e3,tok:.28,ratio:.5,ref:14,tol:20,units:75,mod:'vis',mediaPurpose:['imagem','midia'],need:'video',trend:'midia',art:1,d:'Gera imagens; requer modelo de geração de imagem próprio ou API compatível.' },
  video: { n:'Gerador de vídeos',dom:{vid:5,vis:2},size:130e3,tok:1.6,ratio:.5,ref:35,tol:80,units:110,mod:'vid',mediaPurpose:['video','midia'],need:'video',trend:'midia',art:1,d:'Gera vídeo; demanda mais computação por sequência.' },
  sinteseVoz: { n:'Síntese de voz',dom:{aud:5,ling:1},size:140e3,tok:.18,ratio:.4,ref:16,tol:5,units:70,mod:'aud',mediaPurpose:['sinteseVoz'],need:'audio',trend:'voz',d:'Texto em fala, com um modelo de voz treinado.' },
  agentes:  { n: 'Automação com agentes', dom: { cod: 2, ling: 2, rob: 3, seg: 1 }, size: 110e3, tok: 1.9, ratio: 7, ref: 60, tol: 40, units: 100, need: 'ferramentas', trend: 'agentes', priv: 1, job: 1, d: 'Empresas pagam bem, mas cobram confiabilidade.' },
  api:      { n: 'API de modelos', kind: 'api', dom: { ling: 2, cod: 2, rob: 1 }, units: 60, need: 'api_publica', own: 1, d: 'Cobra por milhão de tokens. Exige modelo hospedado por você.' },
  gpu:      { n: 'Aluguel de capacidade', kind: 'gpu', dom: {}, units: 30, d: 'Vende GPU-horas ociosas dos seus servidores.' },
};
export const PLAN_KEYS = { free: 'Gratuito', basic: 'Básico', pro: 'Profissional' };

// Modelos de encomenda. stages: esforço em horas de especialista; kind: habilidade principal
export const JOBS = [
  { t: 'Chat de atendimento para {cli}', k: 'sof', dom: 'ling', u: [2, 8, 2, 1], dif: 34 },
  { t: 'Resumo automático de atas para {cli}', k: 'dad', dom: 'ling', u: [1, 7, 2, 1], dif: 32 },
  { t: 'Página de vendas para {cli}', k: 'des', dom: 'ling', u: [1, 7, 1, 2], dif: 30 },
  { t: 'Planilha preditiva para {cli}', k: 'dad', dom: 'mat', u: [2, 10, 3, 2], dif: 40 },
  { t: 'Trilha de aulas para {cli}', k: 'edu', dom: 'fac', u: [3, 12, 2, 4], dif: 42, soc: 1 },
  { t: 'Integração de sistemas de {cli}', k: 'sof', dom: 'cod', u: [4, 20, 6, 3], dif: 50 },
  { t: 'Catálogo traduzido de {cli}', k: 'des', dom: 'tra', u: [1, 14, 2, 4], dif: 44 },
  { t: 'Painel de indicadores de {cli}', k: 'dad', dom: 'cod', u: [4, 22, 6, 3], dif: 54 },
  { t: 'Triagem de documentos de {cli}', k: 'sof', dom: 'fac', u: [5, 26, 8, 6], dif: 60, priv: 1 },
  { t: 'Levantamento científico para {cli}', k: 'pes', dom: 'cie', u: [6, 28, 4, 9], dif: 64, soc: 1 },
  { t: 'Agente de compras para {cli}', k: 'sof', dom: 'cod', u: [8, 40, 14, 8], dif: 70 },
  { t: 'Otimização logística de {cli}', k: 'dad', dom: 'mat', u: [9, 46, 14, 8], dif: 74 },
  { t: 'Modernização de sistema legado de {cli}', k: 'sof', dom: 'cod', u: [14, 80, 28, 14], dif: 80 },
  { t: 'Plataforma nacional de ensino de {cli}', k: 'edu', dom: 'fac', u: [16, 90, 24, 24], dif: 82, soc: 1, priv: 1 },
];
export const CLIENTS = ['Padaria Aurora', 'Clínica Vale Verde', 'Escola Horizonte', 'Transportes Lumiar', 'Museu da Maré', 'Cooperativa Serra Alta', 'Editora Lua Nova', 'Observatório Pampa', 'Rede Mercatto', 'Instituto Araucária', 'Porto Sereno Logística', 'Banco Ipê', 'Universidade do Cerrado', 'Construtora Pedra Azul', 'Estúdio Girassol', 'Agro Boa Terra', 'Hospital São Miguel', 'Companhia Elétrica Farol'];

export const RIVALS = [
  { id: 'apice', n: 'Ápice Labs', st: 'Pesquisa de fronteira', q: 1.04, price: 1.25, foc: ['chatbot', 'copiloto', 'pesquisa', 'agentes'], trust: 62, c: '#e8736a' },
  { id: 'baratto', n: 'Baratto IA', st: 'Preço baixo', q: .84, price: .5, foc: ['chatbot', 'traducao', 'copiloto', 'voz'], trust: 46, c: '#c5d86d' },
  { id: 'comuna', n: 'Comum Aberto', st: 'Pesos abertos', q: .88, price: .65, foc: ['tutor', 'pesquisa', 'traducao', 'copiloto'], trust: 74, c: '#7de0b3', open: 1 },
  { id: 'colosso', n: 'Colosso Compute', st: 'Grande infraestrutura', q: .95, price: .95, foc: ['chatbot', 'midia', 'voz', 'visao'], trust: 50, c: '#6f9bff' },
  { id: 'lince', n: 'Lince Visão', st: 'Especialização', q: 1.02, price: 1.1, foc: ['visao', 'midia'], trust: 60, c: '#a99bf5' },
  { id: 'semente', n: 'Semente Educa', st: 'Mercado regional e educação', q: .9, price: .8, foc: ['tutor', 'traducao'], trust: 72, c: '#ffd37a' },
  { id: 'formiga', n: 'Formiga Eficiente', st: 'Eficiência', q: .92, price: .7, foc: ['agentes', 'copiloto', 'voz'], trust: 58, c: '#ffb25e' },
];

export const SPECS = {
  agentes: { n: 'Automação com agentes', d: 'Agentes erram 8% menos e chegam mais encomendas.', bonus: { agente: .08, jobs: 1.2 } },
  produto: { n: 'Produtos e assistentes', d: 'Produtos ficam prontos 25% mais rápido.', bonus: { build: 1.25 } },
  educacao: { n: 'IA educacional e científica', d: 'Começa com mais confiança pública e bônus de factualidade.', bonus: { fac: 5, trust: 8 } },
  laboratorio: { n: 'Laboratório de modelos', d: 'Pesquisa 20% mais rápida e um conjunto de dados inicial.', bonus: { pesquisa: 1.2, data: 1 } },
  infra: { n: 'Infraestrutura e hospedagem', d: 'Hardware 8% mais barato e falhas menos frequentes.', bonus: { hw: .92, fail: .7 } },
};
export const DIFFS = {
  tranquilo: { n: 'Tranquilo', cash: 90000, demand: 1.2, cost: .85, risk: .6 },
  normal: { n: 'Equilibrado', cash: 45000, demand: 1, cost: 1, risk: 1 },
  dificil: { n: 'Exigente', cash: 22000, demand: .85, cost: 1.15, risk: 1.4 },
};
export const GOALS = {
  valor: { n: 'Crescer com solidez', d: 'Valor de mercado de US$ 100 milhões.', get: S => S.stat.valuation / 1e8 },
  ciencia: { n: 'Avançar a ciência', d: '24 pesquisas concluídas e um modelo próprio com nota média 75.', get: S => (Math.min(1, S.research.done.length / 24) + Math.min(1, (S.stat.bestModel || 0) / 75)) / 2 },
  impacto: { n: 'Impacto positivo', d: 'Confiança 85, sustentabilidade 75 e 100 mil usuários.', get: S => (Math.min(1, S.rep.trust / 85) + Math.min(1, S.rep.green / 75) + Math.min(1, S.stat.users / 1e5)) / 3 },
  escala: { n: 'Rede internacional', d: 'Datacenters em 4 regiões e 20 MW instalados.', get: S => (Math.min(1, new Set(S.sites.filter(s => s.type === 'datacenter' && !s.building).map(s => s.region)).size / 4) + Math.min(1, (S.stat.kwIT || 0) / 20000)) / 2 },
};
export const MODES = {
  historico: { n: 'Campanha histórica', d: 'De novembro de 2022 em diante, com acontecimentos reais, fontes e efeitos simulados. Depois do último registro, a história segue de forma procedural.' },
  livre: { n: 'Modo livre', d: 'Os mesmos sistemas com acontecimentos fictícios sorteados. Os modelos do mercado seguem as datas de lançamento.' },
  sandbox: { n: 'Sandbox', d: 'Caixa ajustável, facilidades independentes para pesquisa, mercado, montagem, entrega e obras e os mesmos eventos do modo livre, mais cenários contrafactuais manuais. Efeitos simulados, não previsões.' },
  desafio: { n: 'Desafios', d: 'Situações prontas com prazo e meta.' },
};
export const CHALLENGES = [
  { id: 'enxuta', n: 'Startup enxuta', d: 'Chegue a US$ 40 mil de lucro acumulado em 180 dias com no máximo 3 pessoas.', days: 180, start: '2024-01-10', cash: 20000, test: S => S.stat.profitTotal >= 40000 && S.staff.length <= 3 },
  { id: 'pequeno', n: 'Pequeno e notável', d: 'Publique um modelo próprio de até 10B parâmetros com nota 55 em algum domínio. 365 dias.', days: 365, start: '2024-09-25', cash: 400000, unlock: ['lora', 'quant8', 'dedup'], test: S => S.models.some(m => m.published && m.p <= 10 && Object.values(m.s).some(v => v >= 55)) },
  { id: 'calor', n: 'Verão no deserto', d: 'No Golfo, opere 150 kW de TI por 30 dias seguidos com PUE até 1,45 e sem superaquecer.', days: 300, start: '2025-03-01', cash: 5e6, region: 'gc', unlock: ['refrig_liquida', 'redes_ia'], test: S => (S.stat.coolStreak || 0) >= 30 },
  { id: 'seca', n: 'Cidade sem chuva', d: 'Em Mumbai, com o manancial em 24%, opere 100 kW de TI por 45 dias seguidos gastando até 0,4 L de água por kWh. 300 dias.', days: 300, start: '2025-03-01', cash: 5e6, region: 'in', seca: 1, terreno: 1, unlock: ['refrig_liquida', 'redes_ia', 'controle'], test: S => (S.stat.aguaStreak || 0) >= 45 },
  { id: 'dialogo', n: 'Boa vizinhança', d: 'Na Índia, com a comunidade insatisfeita desde o início, leve todos os grupos locais a 55 de aprovação. 365 dias.', days: 365, start: '2025-02-01', cash: 2.5e6, region: 'in', tense: 1, test: S => Object.values(S.society.in.groups).every(g => g.v >= 55) },
  { id: 'energia', n: 'Choque de energia', d: 'Comece em fevereiro de 2026, na Irlanda, e termine 300 dias com caixa acima do inicial.', days: 300, start: '2026-02-10', cash: 900000, region: 'eu', endOnly: 1, test: S => S.cash > 900000 },
];

