// Missões tutoriais: cada uma ensina um conceito por meio de uma ação concreta.
import { has } from './core.js';
import { CHALLENGES } from '../data/market.js';
import { hosting } from './compute.js';

export const MISSIONS = [
  { id: 'm1', t: 'Assine um assistente para a equipe', d: 'Em IA, abra Assinaturas e escolha qualquer plano.', learn: 'Assinatura de aplicativo dá cota de mensagens a uma pessoa. Não é API: agentes e produtos não podem usá-la.', go: 'modelos', ok: S => S.subs.length > 0, prize: 0 },
  { id: 'm2', t: 'Contrate uma API e um agente', d: 'Contrate a API de um fornecedor e depois um agente programador que use esse modelo.', learn: 'API cobra por milhão de tokens: entrada × tarifa de entrada + saída × tarifa de saída.', go: 'trabalho', ok: S => S.agents.length > 0, prize: 0 },
  { id: 'm3', t: 'Entregue 3 encomendas', d: 'Aceite encomendas em Trabalho e deixe a equipe (agentes e você) executar.', learn: 'Cada etapa pode falhar. Testes e revisões pegam defeitos antes do cliente. O que importa é o custo por tarefa concluída corretamente.', go: 'trabalho', ok: S => S.stat.jobsOk >= 3, prize: 3000 },
  { id: 'm4', t: 'Contrate uma pessoa', d: 'Em Empresa, abra Equipe e contrate alguém que complemente suas habilidades.', learn: 'Pessoas supervisionam agentes, avaliam resultados e cuidam do que modelos ainda fazem mal.', go: 'pessoas', ok: S => S.staff.length >= 2 },
  { id: 'm5', t: 'Rode um modelo aberto no seu computador', d: 'Compre as peças de um "PC de inferência local", monte, instale numa bancada e hospede um modelo de pesos abertos.', learn: 'Um modelo cabe se pesos + cache de contexto couberem na VRAM. 7 bilhões de parâmetros em 4 bits ≈ 3,7 GB.', go: 'hardware', ok: S => Object.values(hosting(S)).some(h => h.fits), prize: 4000 },
  { id: 'm6', t: 'Lance seu primeiro produto', d: 'Em Produtos, crie um produto, escolha o modelo e aguarde a equipe construir.', learn: 'Usuários consomem tokens. Se a capacidade não acompanhar, surgem filas, latência e cancelamentos.', go: 'produtos', ok: S => S.products.some(p => p.state === 'ativo'), prize: 6000 },
  { id: 'm7', t: 'Conclua uma pesquisa', d: 'Em IA, abra Pesquisa e escolha um tema.', learn: 'Pesquisa custa tempo, dinheiro e equipe, e pode falhar. Desbloqueia mecânicas novas, não só porcentagens.', go: 'pesquisa', ok: S => S.research.done.length > (CHALLENGES.find(c => c.id === S.challenge)?.unlock?.length || 0), prize: 5000 },
  { id: 'm8', t: 'Alcance 1.000 usuários', d: 'Ajuste preço, qualidade e capacidade dos seus produtos.', learn: 'Plano gratuito atrai, mas custa inferência. Margem = receita − custo de tokens − infraestrutura.', go: 'produtos', ok: S => S.stat.users >= 1000, prize: 10000 },
  { id: 'm9', t: 'Compre e limpe dados', d: 'Em IA, compre um conjunto de dados de treino e faça a limpeza.', learn: 'Duplicatas, dados pessoais e direitos autorais importam tanto quanto o volume.', go: 'laboratorio', ok: S => S.datasets.some(d => d.clean), prize: 0 },
  { id: 'm10', t: 'Treine um modelo próprio', d: 'Coloque GPUs na função Treino (próprias ou alugadas) e treine um modelo pequeno.', learn: 'Treinar custa cerca de 6 × parâmetros ativos × tokens FLOPs. Observe a perda de validação: se ela subir enquanto a de treino cai, é overfitting.', go: 'laboratorio', ok: S => S.models.length > 0, prize: 15000 },
  { id: 'm11', t: 'Avalie e publique seu modelo', d: 'Rode a avaliação, escreva o cartão do modelo e publique.', learn: 'Benchmark não garante desempenho universal. Contaminação infla notas.', go: 'laboratorio', ok: S => S.models.some(m => m.published), prize: 20000 },
  { id: 'm12', t: 'Abra um datacenter', d: 'Em Mundo, escolha uma região e construa um datacenter.', learn: 'Clima, energia, água, impostos, conectividade e aceitação social mudam o custo real.', go: 'mundo', ok: S => S.sites.some(s => s.type === 'datacenter' && !s.building), prize: 0 },
  { id: 'm13', t: 'Opere com PUE abaixo de 1,4', d: 'Com pelo menos 50 kW de TI, mantenha a eficiência por um dia.', learn: 'PUE = energia total da instalação ÷ energia de TI. Refrigeração eficiente reduz custo e emissões.', go: 'construir', ok: S => S.stat.pueDay > 0 && S.stat.pueDay < 1.4 && S.stat.kwIT > 50, prize: 0 },
  { id: 'm14', t: 'Cuide da água', d: 'Em Servidores, abra Água e troque a fonte de um datacenter ou opere com até 0,4 litro por kWh.', learn: 'WUE = litros de água consumidos ÷ kWh de TI. Torres gastam pouca eletricidade e muita água; circuitos fechados fazem o contrário.', go: 'construir', ok: S => S.sites.some(s => s.type === 'datacenter' && !s.building && ((s.agua && s.agua.fonte !== 'rede') || (s.live.yIT > 1200 && s.live.yWue <= .4))), prize: 0 },
];
export const ACH = [
  { id: 'a_api', n: 'Primeiro milhão de tokens', ok: S => S.stat.tokOut >= 1 },
  { id: 'a_bill', n: 'Um bilhão de tokens servidos', ok: S => S.stat.tokOut >= 1000 },
  { id: 'a_10k', n: '10 mil usuários', ok: S => S.stat.users >= 1e4 },
  { id: 'a_100k', n: '100 mil usuários', ok: S => S.stat.users >= 1e5 },
  { id: 'a_1m', n: 'Um milhão de usuários', ok: S => S.stat.users >= 1e6 },
  { id: 'a_open', n: 'Ciência aberta', ok: S => S.models.some(m => m.published && m.access.includes('pesos')) },
  { id: 'a_small', n: 'Pequeno e capaz: modelo de até 3B com nota 60 em algum domínio', ok: S => S.models.some(m => m.p <= 3 && Object.values(m.s).some(v => v >= 60)) },
  { id: 'a_green', n: 'Reputação ambiental acima de 80', ok: S => S.rep.green >= 80 },
  { id: 'a_trust', n: 'Confiança pública acima de 85', ok: S => S.rep.trust >= 85 },
  { id: 'a_mw', n: '1 MW de TI instalado', ok: S => S.stat.kwIT >= 1000 },
  { id: 'a_campus', n: 'Campus em operação', ok: S => S.sites.some(s => s.type === 'datacenter' && !s.building && ['campus', 'hiper'].includes(s.porte)) },
  { id: 'a_agua', n: '60 dias com até 0,4 L por kWh em 100 kW de TI', ok: S => (S.stat.aguaStreak || 0) >= 60 },
  { id: 'a_tree', n: 'Metade da árvore de pesquisa', ok: S => S.research.done.length >= 19 },
  { id: 'a_chip', n: 'Silício próprio', ok: S => has(S, 'chip_proprio') },
  { id: 'a_val', n: 'Unicórnio (US$ 1 bilhão)', ok: S => S.stat.valuation >= 1e9 },
  { id: 'a_peace', n: 'Bom vizinho: protesto encerrado por diálogo e ação', ok: S => S.log.some(l => l.x.startsWith('Protesto em')) },
];
