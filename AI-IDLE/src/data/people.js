// Pessoas e agentes. Competência depende apenas de habilidades individuais e experiência.
export const SK = { pes: 'Pesquisa', ml: 'Machine learning', dad: 'Dados', sof: 'Software', des: 'Design e conteúdo', inf: 'Infraestrutura', neg: 'Negócios', seg: 'Segurança e avaliação' };

// dept: área onde a pessoa trabalha por padrão · sal: salário mensal base (US$ simulados)
export const ROLES = {
  fundador:   { n: 'Fundador(a)', sk: { sof: 48, neg: 40, ml: 34, dad: 30, des: 30, pes: 26, inf: 30, seg: 24 }, sal: 0, dept: 'projetos', c: '#f2b35d' },
  pesquisador:{ n: 'Pesquisador(a) de IA', sk: { pes: 60, ml: 48, dad: 30 }, sal: 9800, dept: 'pesquisa', c: '#a99bf5' },
  mleng:      { n: 'Engenheiro(a) de ML', sk: { ml: 58, sof: 42, inf: 25 }, sal: 9000, dept: 'modelos', c: '#7ec8e3' },
  cientista:  { n: 'Cientista de dados', sk: { dad: 58, ml: 34, pes: 26 }, sal: 7600, dept: 'modelos', c: '#7de0b3' },
  engdados:   { n: 'Engenheiro(a) de dados', sk: { dad: 56, sof: 40, inf: 22 }, sal: 7400, dept: 'modelos', c: '#59c3a0' },
  dev:        { n: 'Desenvolvedor(a)', sk: { sof: 58, des: 18, inf: 20 }, sal: 6400, dept: 'projetos', c: '#6f9bff' },
  designer:   { n: 'Designer', sk: { des: 60, sof: 18 }, sal: 5200, dept: 'projetos', c: '#ff9ec7' },
  professor:  { n: 'Professor(a) e conteúdo', sk: { des: 46, pes: 26, seg: 30, dad: 20 }, sal: 4600, dept: 'projetos', c: '#ffd37a' },
  avaliador:  { n: 'Avaliador(a) humano(a)', sk: { seg: 52, dad: 32, des: 20 }, sal: 3900, dept: 'qualidade', c: '#f29a76' },
  seguranca:  { n: 'Segurança de IA', sk: { seg: 60, ml: 32, sof: 28 }, sal: 8400, dept: 'qualidade', c: '#e8736a' },
  eletrico:   { n: 'Eng. elétrica e refrigeração', sk: { inf: 60 }, sal: 7200, dept: 'infra', c: '#d8c45a' },
  rede:       { n: 'Engenheiro(a) de redes', sk: { inf: 56, sof: 26 }, sal: 7000, dept: 'infra', c: '#8fb8d8' },
  tecnico:    { n: 'Técnico(a) de datacenter', sk: { inf: 46 }, sal: 4200, dept: 'infra', c: '#9fb0b8' },
  comercial:  { n: 'Comercial', sk: { neg: 56, des: 18 }, sal: 5200, dept: 'comercial', c: '#ffb25e' },
  financeiro: { n: 'Financeiro', sk: { neg: 54, dad: 24 }, sal: 5600, dept: 'gestao', c: '#c5d86d' },
  juridico:   { n: 'Jurídico e licenças', sk: { neg: 40, seg: 46 }, sal: 7000, dept: 'gestao', c: '#b0a48f' },
  rh:         { n: 'RH', sk: { neg: 42, des: 26 }, sal: 4600, dept: 'gestao', c: '#e6a8d7' },
  suporte:    { n: 'Suporte', sk: { neg: 28, seg: 24, des: 30 }, sal: 3200, dept: 'suporte', c: '#86d0c9' },
  relacoes:   { n: 'Relações comunitárias', sk: { neg: 44, des: 40, seg: 24 }, sal: 5000, dept: 'gestao', c: '#8bd17c' },
};
export const DEPTS = {
  projetos: { n: 'Projetos', d: 'Executa encomendas e constrói produtos.', sk: 'sof' },
  modelos: { n: 'Dados e modelos', d: 'Prepara dados, acompanha treinos e pós-treinamento.', sk: 'ml' },
  pesquisa: { n: 'Pesquisa', d: 'Avança a árvore tecnológica.', sk: 'pes' },
  qualidade: { n: 'Qualidade e segurança', d: 'Supervisiona agentes, avalia modelos e audita.', sk: 'seg' },
  infra: { n: 'Infraestrutura', d: 'Mantém servidores e reduz falhas.', sk: 'inf' },
  comercial: { n: 'Comercial', d: 'Atrai encomendas, contratos e usuários.', sk: 'neg' },
  suporte: { n: 'Suporte', d: 'Atende usuários e reduz cancelamentos.', sk: 'neg' },
  gestao: { n: 'Gestão', d: 'Jurídico, finanças, RH e relações comunitárias.', sk: 'neg' },
};
export const EDU = ['Formação técnica', 'Autodidata com portfólio', 'Graduação', 'Especialização', 'Mestrado', 'Doutorado'];
export const TRAITS = {
  metodico: { n: 'Metódico(a)', d: 'Menos erros, ritmo um pouco menor.', q: 1.1, v: .94 },
  veloz: { n: 'Ágil', d: 'Entrega rápido, revisa menos.', q: .94, v: 1.12 },
  mentor: { n: 'Mentor(a)', d: 'Colegas aprendem mais rápido.', q: 1, v: 1, mentor: 1 },
  curioso: { n: 'Curioso(a)', d: 'Aprende mais rápido.', q: 1, v: 1, learn: 1.5 },
  resiliente: { n: 'Resiliente', d: 'Cansa menos.', q: 1, v: 1, calm: .7 },
  colaborativo: { n: 'Colaborativo(a)', d: 'Melhora equipes mistas.', q: 1.03, v: 1, team: 1 },
};
export const FIRST = ['Ana', 'Bruno', 'Camila', 'Davi', 'Elisa', 'Felipe', 'Gabriela', 'Hugo', 'Iara', 'João', 'Kaique', 'Lívia', 'Marcos', 'Nádia', 'Otávio', 'Paula', 'Rafael', 'Sofia', 'Tiago', 'Úrsula', 'Vítor', 'Yasmin', 'Aisha', 'Kenji', 'Mei', 'Ravi', 'Priya', 'Omar', 'Leila', 'Sven', 'Ingrid', 'Chidi', 'Wanjiru', 'Tainá', 'Noah', 'Zoe', 'Mateo', 'Lucía', 'Dmitri', 'Amara'];
export const LAST = ['Almeida', 'Barros', 'Cardoso', 'Duarte', 'Esteves', 'Figueira', 'Gomes', 'Haddad', 'Ishikawa', 'Jardim', 'Khan', 'Lopes', 'Moreira', 'Nunes', 'Okafor', 'Pires', 'Queiroz', 'Rocha', 'Santana', 'Teixeira', 'Uchoa', 'Vieira', 'Wang', 'Xavier', 'Yamada', 'Zanetti', 'Lindqvist', 'Mwangi', 'Sharma', 'Costa'];

// Agentes digitais. dom: domínio do modelo que mais importa · st: etapas que executa bem
export const AGENT_ROLES = {
  planejador:  { n: 'Planejador', dom: 'ling', st: ['plano'], c: '#a99bf5', d: 'Divide o trabalho e define critérios.' },
  programador: { n: 'Programador', dom: 'cod', st: ['fazer'], kind: 'sof', c: '#6f9bff', d: 'Escreve e corrige código.' },
  designer:    { n: 'Designer', dom: 'ling', st: ['fazer'], kind: 'des', c: '#ff9ec7', d: 'Cria textos, telas e materiais.' },
  cientista:   { n: 'Cientista de dados', dom: 'mat', st: ['fazer'], kind: 'dad', c: '#7de0b3', d: 'Analisa dados e organiza bases.' },
  pesquisador: { n: 'Pesquisador', dom: 'cie', st: ['fazer', 'plano'], kind: 'pes', c: '#7ec8e3', d: 'Busca fontes e apoia pesquisas.' },
  professor:   { n: 'Professor', dom: 'fac', st: ['fazer'], kind: 'edu', c: '#ffd37a', d: 'Explica e adapta conteúdo.' },
  qa:          { n: 'QA', dom: 'cod', st: ['testar'], c: '#f29a76', d: 'Testa e encontra defeitos.' },
  revisor:     { n: 'Revisor', dom: 'fac', st: ['revisar'], c: '#e8736a', d: 'Critica a entrega e devolve correções.' },
  suporte:     { n: 'Suporte', dom: 'ling', st: ['atender'], c: '#86d0c9', d: 'Atende usuários dos seus produtos.' },
  infra:       { n: 'Especialista em infraestrutura', dom: 'cod', st: ['operar'], c: '#d8c45a', d: 'Monitora servidores e antecipa falhas.' },
};
export const STAGES = { plano: 'Planejar', fazer: 'Implementar', testar: 'Testar', revisar: 'Revisar' };
