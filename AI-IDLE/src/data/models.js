import { EXTRA_VENDORS, additionalModels, simulatedModels } from './market-expansion.js';
// Mercado de modelos.
// FATO (com fonte): nome, fornecedor, data, tipo de acesso, licença, parâmetros divulgados.
// SIMULADO: notas por domínio (s), preços (pin/pout por milhão de tokens), velocidade e confiabilidade.
// As notas servem ao equilíbrio do jogo e NÃO são um ranking de qualidade real.
// chk: 'pagina' = conferido na página oficial em 31/12/2026 · 'imprensa' = conferido em cobertura
//      'geral' = conhecimento geral, página oficial não reconferida nesta edição
export const DOM = {
  ling: 'Linguagem', cod: 'Programação', mat: 'Matemática', cie: 'Ciências', tra: 'Tradução',
  vis: 'Visão', aud: 'Áudio', vid: 'Vídeo', fac: 'Factualidade', rob: 'Robustez', seg: 'Segurança',
};
export const DK = Object.keys(DOM);
const s = (b, d = {}) => { const o = {}; for (const k of DK) o[k] = 'vis aud vid'.includes(k) ? 0 : b; for (const k in d) o[k] = k in o && o[k] ? b + d[k] : d[k]; return o; };

export const VENDORS = {
  ...EXTRA_VENDORS,
  openai: { n: 'OpenAI', c: '#8fd6bf' }, anthropic: { n: 'Anthropic', c: '#e0a07a' }, google: { n: 'Google', c: '#8ab4f8' },
  xai: { n: 'xAI', c: '#cfd6dd' }, mistral: { n: 'Mistral AI', c: '#ffb25e' }, alibaba: { n: 'Alibaba · Qwen', c: '#a99bf5' },
  deepseek: { n: 'DeepSeek', c: '#6f9bff' }, meta: { n: 'Meta', c: '#74b3ff' },
};
export const LIC = {
  servico: { n:'Serviço (pesos não catalogados)',host:0,com:1,tune:0,d:'Representa o acesso gerenciado pelo fornecedor; não afirma que existam ou não pesos abertos fora deste catálogo.' },
  nemotron: { n:'NVIDIA Nemotron Open Model License',host:1,com:1,tune:1,cond:1,d:'Licença própria NVIDIA para pesos abertos. No jogo, permite hospedagem e uso comercial; consulte seus termos na vida real.' },
  sim_aberta: { n:'Licença aberta simulada',host:1,com:1,tune:1,d:'Hipótese de licença para esta geração futura do jogo; não representa termos de uso reais.' },
  prop:   { n: 'Proprietária (somente serviço)', host: 0, com: 1, tune: 0, d: 'Pesos não disponíveis. Você usa pelo aplicativo ou pela API do fornecedor, conforme os termos dele.' },
  apache: { n: 'Apache 2.0 (permissiva)', host: 1, com: 1, tune: 1, d: 'Permite uso comercial, modificação e redistribuição, mantendo avisos. Ainda assim, dados e código de treino podem não estar disponíveis.' },
  mit:    { n: 'MIT (permissiva)', host: 1, com: 1, tune: 1, d: 'Muito permissiva: exige manter o aviso de licença.' },
  llama:  { n: 'Comunitária da Meta (com condições)', host: 1, com: 1, tune: 1, cond: 1, d: 'Pesos abertos com condições próprias, como regras de uso e limite para empresas muito grandes. Não é uma licença de código aberto padrão.' },
  pesquisa: { n: 'Pesquisa, não comercial', host: 1, com: 0, tune: 1, d: 'Pesos acessíveis para pesquisa; vender produtos com ele viola a licença.' },
};

export const MODELS = [
  { id: 'gpt35', n: 'GPT-3.5 (ChatGPT)', v: 'openai', date: '2022-11-30', lic: 'prop', ctx: 4, s: s(44, { cod: -2, mat: -14, fac: -10, rob: -8 }), pin: .8, pout: 1.6, tps: 70, rel: .965, src: 'https://openai.com/index/chatgpt/', chk: 'pagina', note: 'Aplicativo lançado em 30/11/2022. No jogo, o acesso por API já existe desde o início, por simplificação.' },
  { id: 'llama1', n: 'LLaMA 13B', v: 'meta', date: '2023-02-24', lic: 'pesquisa', p: 13, ctx: 2, s: s(36, { cod: -10, mat: -14, fac: -10, seg: -16 }), src: 'https://ai.meta.com/blog/large-language-model-llama-meta-ai/', chk: 'pagina' },
  { id: 'gpt4', n: 'GPT-4', v: 'openai', date: '2023-03-14', lic: 'prop', ctx: 8, s: s(62, { cod: 3, mat: -8, vis: 50 }), pin: 24, pout: 48, tps: 22, rel: .96, src: 'https://openai.com/index/gpt-4-research/', chk: 'pagina' },
  { id: 'claude1', n: 'Claude', v: 'anthropic', date: '2023-03-14', lic: 'prop', ctx: 9, s: s(55, { mat: -12, seg: 8 }), pin: 9, pout: 26, tps: 35, rel: .965, src: 'https://www.anthropic.com/news/introducing-claude', chk: 'pagina' },
  { id: 'claude2', n: 'Claude 2', v: 'anthropic', date: '2023-07-11', lic: 'prop', ctx: 100, s: s(59, { mat: -8, seg: 8 }), pin: 8, pout: 24, tps: 38, rel: .965, src: 'https://www.anthropic.com/news/claude-2', chk: 'pagina' },
  { id: 'llama2_70', n: 'Llama 2 70B', v: 'meta', date: '2023-07-18', lic: 'llama', p: 70, ctx: 4, s: s(49, { cod: -10, mat: -14, seg: 4 }), src: 'https://ai.meta.com/blog/llama-2/', chk: 'pagina' },
  { id: 'llama2_7', n: 'Llama 2 7B', v: 'meta', date: '2023-07-18', lic: 'llama', p: 7, ctx: 4, s: s(37, { cod: -10, mat: -14, seg: 4 }), src: 'https://ai.meta.com/blog/llama-2/', chk: 'pagina' },
  { id: 'mistral7', n: 'Mistral 7B', v: 'mistral', date: '2023-09-27', lic: 'apache', p: 7.3, ctx: 8, s: s(43, { mat: -10, seg: -10 }), src: 'https://mistral.ai/news/announcing-mistral-7b', chk: 'pagina' },
  { id: 'gemini1', n: 'Gemini 1.0 Pro', v: 'google', date: '2023-12-06', lic: 'prop', ctx: 32, s: s(56, { vis: 54, aud: 40, vid: 36 }), pin: .7, pout: 2, tps: 75, rel: .965, src: 'https://blog.google/technology/ai/google-gemini-ai/', chk: 'pagina' },
  { id: 'mixtral', n: 'Mixtral 8x7B (MoE)', v: 'mistral', date: '2023-12-11', lic: 'apache', p: 46.7, a: 12.9, ctx: 32, s: s(53, { seg: -10, tra: 4 }), src: 'https://mistral.ai/news/mixtral-of-experts', chk: 'pagina' },
  { id: 'claude3', n: 'Claude 3 Sonnet', v: 'anthropic', date: '2024-03-04', lic: 'prop', ctx: 200, s: s(64, { vis: 58, seg: 6 }), pin: 3, pout: 14, tps: 65, rel: .97, src: 'https://www.anthropic.com/news/claude-3-family', chk: 'pagina' },
  { id: 'grok1', n: 'Grok-1 (pesos)', v: 'xai', date: '2024-03-17', lic: 'apache', p: 314, a: 79, ctx: 8, s: s(54, { seg: -12 }), src: 'https://github.com/xai-org/grok-1', chk: 'pagina', note: 'Licença, parâmetros e contexto conferidos no repositório. Data (17/03/2024) de conhecimento geral. Parâmetros ativos estimados: 2 de 8 especialistas por token.' },
  { id: 'gpt4o', n: 'GPT-4o', v: 'openai', date: '2024-05-13', lic: 'prop', ctx: 128, s: s(68, { vis: 66, aud: 66 }), pin: 4, pout: 13, tps: 95, rel: .97, src: 'https://openai.com/index/hello-gpt-4o/', chk: 'pagina' },
  { id: 'claude35', n: 'Claude 3.5 Sonnet', v: 'anthropic', date: '2024-06-21', lic: 'prop', ctx: 200, s: s(69, { cod: 5, vis: 64, seg: 5 }), pin: 3, pout: 14, tps: 75, rel: .97, src: 'https://www.anthropic.com/news/claude-3-5-sonnet', chk: 'pagina' },
  { id: 'llama31_405', n: 'Llama 3.1 405B', v: 'meta', date: '2024-07-23', lic: 'llama', p: 405, ctx: 128, s: s(67, { seg: -2 }), src: 'https://ai.meta.com/blog/meta-llama-3-1/', chk: 'pagina' },
  { id: 'llama31_8', n: 'Llama 3.1 8B', v: 'meta', date: '2024-07-23', lic: 'llama', p: 8, ctx: 128, s: s(52, { mat: -4 }), src: 'https://ai.meta.com/blog/meta-llama-3-1/', chk: 'pagina' },
  { id: 'qwen25_32', n: 'Qwen2.5 32B', v: 'alibaba', date: '2024-09-19', lic: 'apache', p: 32, ctx: 128, s: s(62, { mat: 5, cod: 4, seg: -4 }), src: 'https://qwenlm.github.io/blog/qwen2.5/', chk: 'pagina' },
  { id: 'o1', n: 'OpenAI o1', v: 'openai', date: '2024-12-05', lic: 'prop', ctx: 200, s: s(71, { mat: 11, cie: 8, cod: 5, vis: 62 }), pin: 14, pout: 55, tps: 40, rel: .965, src: 'https://openai.com/index/openai-o1-system-card/', chk: 'pagina' },
  { id: 'dsv3', n: 'DeepSeek-V3', v: 'deepseek', date: '2024-12-26', lic: 'mit', p: 671, a: 37, ctx: 128, s: s(69, { cod: 3, seg: -6 }), pin: .4, pout: 1.4, tps: 50, rel: .95, src: 'https://api-docs.deepseek.com/news/news1226', chk: 'pagina', note: 'Data e parâmetros conferidos. Tratamos a licença como MIT, por simplificação: a página de lançamento não detalha os termos dos pesos.' },
  { id: 'dsr1', n: 'DeepSeek-R1', v: 'deepseek', date: '2025-01-20', lic: 'mit', p: 671, a: 37, ctx: 128, s: s(71, { mat: 10, cod: 5, seg: -8 }), pin: .7, pout: 2.6, tps: 38, rel: .945, src: 'https://api-docs.deepseek.com/news/news250120', chk: 'pagina' },
  { id: 'mistrals3', n: 'Mistral Small 3 24B', v: 'mistral', date: '2025-01-30', lic: 'apache', p: 24, ctx: 32, s: s(62, { tra: 4, seg: -3 }), src: 'https://mistral.ai/news/mistral-small-3', chk: 'pagina' },
  { id: 'grok3', n: 'Grok 3', v: 'xai', date: '2025-02-17', lic: 'prop', ctx: 128, s: s(74, { mat: 6, vis: 60, seg: -6 }), pin: 3.2, pout: 15, tps: 60, rel: .955, src: 'https://x.ai/news/grok-3', chk: 'geral' },
  { id: 'gemini25', n: 'Gemini 2.5 Pro', v: 'google', date: '2025-03-25', lic: 'prop', ctx: 1000, s: s(77, { mat: 6, vis: 76, aud: 70, vid: 72 }), pin: 2, pout: 11, tps: 90, rel: .97, src: 'https://blog.google/technology/google-deepmind/gemini-model-thinking-updates-march-2025/', chk: 'pagina' },
  { id: 'llama4s', n: 'Llama 4 Scout (MoE)', v: 'meta', date: '2025-04-05', lic: 'llama', p: 109, a: 17, ctx: 10000, s: s(66, { vis: 64 }), src: 'https://ai.meta.com/blog/llama-4-multimodal-intelligence/', chk: 'pagina' },
  { id: 'qwen3_30', n: 'Qwen3-30B-A3B (MoE)', v: 'alibaba', date: '2025-04-29', lic: 'apache', p: 30, a: 3, ctx: 128, s: s(67, { mat: 7, cod: 3, seg: -4 }), src: 'https://qwenlm.github.io/blog/qwen3/', chk: 'pagina' },
  { id: 'claude4', n: 'Claude Sonnet 4', v: 'anthropic', date: '2025-05-22', lic: 'prop', ctx: 200, s: s(78, { cod: 7, vis: 70, seg: 5 }), pin: 3, pout: 14, tps: 75, rel: .972, src: 'https://www.anthropic.com/news/claude-4', chk: 'pagina' },
  { id: 'gptoss', n: 'gpt-oss-20b (MoE)', v: 'openai', date: '2025-08-05', lic: 'apache', p: 21, a: 3.6, ctx: 128, s: s(68, { mat: 6, fac: -10, seg: 2 }), src: 'https://openai.com/index/introducing-gpt-oss/', chk: 'pagina' },
  { id: 'gpt5', n: 'GPT-5', v: 'openai', date: '2025-08-07', lic: 'prop', ctx: 400, s: s(81, { mat: 6, cod: 4, vis: 78 }), pin: 1.6, pout: 11, tps: 80, rel: .97, src: 'https://openai.com/index/introducing-gpt-5/', chk: 'pagina' },
  { id: 'gemini3', n: 'Gemini 3 Pro', v: 'google', date: '2025-11-18', lic: 'prop', ctx: 1000, s: s(84, { mat: 6, vis: 84, aud: 76, vid: 80 }), pin: 2.2, pout: 13, tps: 90, rel: .97, src: 'https://blog.google/products/gemini/gemini-3/', chk: 'pagina' },
  { id: 'opus45', n: 'Claude Opus 4.5', v: 'anthropic', date: '2025-11-24', lic: 'prop', ctx: 200, s: s(84, { cod: 7, vis: 78, seg: 5 }), pin: 5, pout: 24, tps: 60, rel: .974, src: 'https://www.anthropic.com/news/claude-opus-4-5', chk: 'pagina' },
  { id: 'gpt6', n: 'GPT-6 Astra', v: 'openai', date: '2026-09-03', lic: 'prop', ctx: 400, s: s(90, { cod: 4, vis: 86 }), pin: 8, pout: 38, tps: 80, rel: .97, src: 'https://www.axios.com/2026/09/03/openai-astra-gpt-6-agi-brockman', chk: 'imprensa' },
  { id: 'gemini4', n: 'Gemini 4 Carbon', v: 'google', date: '2026-11-01', lic: 'prop', ctx: 1000, s: s(91, { mat: 4, vis: 91, aud: 84, vid: 89 }), pin: 4, pout: 20, tps: 100, rel: .97, src: 'https://deepmind.google/models/gemini/', chk: 'pagina', note: 'A página informa disponibilidade em novembro de 2026, sem o dia. O jogo usa o dia 1º.' },
  { id: 'qwen4', n: 'Qwen4-35B-A3B (MoE)', v: 'alibaba', date: '2026-12-01', lic: 'apache', p: 57, a: 3, ctx: 1000, s: s(82, { cod: 4, vis: 78, vid: 68, seg: -4 }), src: 'https://huggingface.co/Qwen/Qwen4-35B-A3B', chk: 'pagina', note: 'A página cita dezembro de 2026, sem o dia. "35B com 3B ativos", além de tabelas n-gram e MTP: 57B parâmetros no total publicado.' },
  { id: 'gpt63', n: 'GPT-6.3 Astra', v: 'openai', date: '2026-12-11', lic: 'prop', ctx: 400, s: s(94, { cod: 3, vis: 90, aud: 86, vid: 86 }), pin: 8, pout: 38, tps: 100, rel: .97, src: 'https://openai.com/index/introducing-gpt-6-3-astra/', chk: 'imprensa', note: 'Data confirmada em cobertura de imprensa. O contexto usado no jogo é simulado.' },
  { id: 'dsv41', n: 'DeepSeek-V4.1-Flash-1214 (MoE)', v: 'deepseek', date: '2026-12-14', lic: 'mit', p: 552, a: 16, ctx: 1000, s: s(86, { cod: 5, vis: 74, seg: -6 }), pin: .3, pout: 1.1, tps: 90, rel: .95, src: 'https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash-1214', chk: 'imprensa', note: 'As fontes divergem no tamanho: a página lista 763B parâmetros no total e a imprensa cita 552B, com 16B ativos. O jogo usa 552B/16B.' },
  { id: 'helium', n: 'Gemini Helium', v: 'google', date: '2026-12-15', lic: 'prop', ctx: 1000, s: s(93, { vis: 91, aud: 86, vid: 90 }), pin: 6, pout: 28, tps: 90, rel: .97, src: 'https://deepmind.google/models/gemini/', chk: 'pagina', note: 'A página informa dezembro de 2026, sem o dia. O jogo usa o dia 15.' },
  { id: 'sonnet56', n: 'Claude Sonnet 5.6', v: 'anthropic', date: '2026-12-21', lic: 'prop', ctx: 1000, s: s(90, { cod: 5, vis: 85, seg: 4 }), pin: 2.2, pout: 11, tps: 95, rel: .975, src: 'https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6', chk: 'pagina', note: 'O contexto usado no jogo é simulado: o trecho lido da página não informa.' },
  { id: 'opus56', n: 'Claude Opus 5.6', v: 'anthropic', date: '2026-12-21', lic: 'prop', ctx: 1000, s: s(94, { cod: 4, vis: 88, seg: 4 }), pin: 4.5, pout: 21, tps: 75, rel: .975, src: 'https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6', chk: 'pagina', note: 'O contexto usado no jogo é simulado: o trecho lido da página não informa.' },
];
MODELS.push(...additionalModels(s), ...simulatedModels(s));
for (const m of MODELS) { if (m.p && !m.a) m.a = m.p; m.t = Date.parse(m.date); }
export const MODEL = Object.fromEntries(MODELS.map(m => [m.id, m]));

// Planos de aplicativo (por pessoa). Nomes e valores simulados, sem equivalência com ofertas reais.
// msgs = mensagens/mês por assento. Assinatura NÃO dá acesso de API: agentes e produtos não podem usá-la.
export const PLANS = [
  { id: 'free', n: 'Gratuito', price: 0, msgs: 150, boost: .03, d: 'Cota pequena, sem garantia de disponibilidade.' },
  { id: 'basic', n: 'Básico', price: 9, msgs: 600, boost: .06, d: 'Para uso ocasional.' },
  { id: 'plus', n: 'Plus', price: 21, msgs: 1800, boost: .1, d: 'Uso diário individual.' },
  { id: 'pro', n: 'Pro', price: 55, msgs: 4500, boost: .13, d: 'Modelos mais capazes por mais tempo.' },
  { id: 'max', n: 'Max / Ultra', price: 190, msgs: 16000, boost: .17, d: 'Cotas altas para trabalho intenso.' },
  { id: 'business', n: 'Business', price: 32, msgs: 2500, boost: .11, min: 3, priv: 1, d: 'Mínimo de 3 assentos; dados não usados em treino.' },
  { id: 'enterprise', n: 'Enterprise', price: 68, msgs: 9000, boost: .15, min: 10, priv: 1, d: 'Mínimo de 10 assentos; controles de administração.' },
];
// Níveis de contrato de API: teto de gasto mensal e limite de milhões de tokens por hora
export const API_TIERS = [
  { id: 't1', n: 'Pré-pago', mtph: 4, disc: 0, commit: 0, d: 'Sem compromisso, limite baixo.' },
  { id: 't2', n: 'Crescimento', mtph: 40, disc: .06, commit: 1500, d: 'Consumo mínimo mensal e 6% de desconto.' },
  { id: 't3', n: 'Escala', mtph: 600, disc: .16, commit: 20000, d: 'Consumo mínimo alto, 16% de desconto e prioridade.' },
];
