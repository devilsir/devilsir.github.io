import {NAMED_PARTS, NEW_KITS} from './hardware-expansion.js';
// Catálogo de hardware. Fabricantes, preços e números são FICTÍCIOS, calibrados em ordens de
// grandeza plausíveis. Para expandir: acrescente uma linha; nada mais precisa mudar.
// GPU: vram GB · bw GB/s (memória) · tf TFLOPS em 16 bits · w watts · link GB/s entre GPUs
export const PARTS = {

  g8: { t:'gpu',n:'Íon G8',cls:'consumo',vram:8,mem:'GDDR6',bw:224,tf:14,w:115,link:16,price:220,from:'2021-01-01',lead:2,tag:'Entrada econômica, VRAM limitada.' },
  g16: { t:'gpu',n:'Íon G16',cls:'consumo',vram:16,mem:'GDDR6',bw:420,tf:34,w:180,link:16,price:650,from:'2023-05-01',lead:5,tag:'Mais memória sem consumo de uma GPU topo de linha.' },
  g48: { t:'gpu',n:'Íon Studio G48',cls:'consumo',vram:48,mem:'GDDR7',bw:1480,tf:125,w:450,link:24,price:5400,from:'2025-08-01',lead:10,tag:'Estação profissional voltada à geração de mídia.' },
  l16: { t:'gpu',n:'Kuarta Eco L16',cls:'inferencia',vram:16,mem:'GDDR6',bw:240,tf:40,w:60,link:16,price:1450,from:'2022-01-01',lead:5,tag:'Inferência leve, baixo consumo.' },
  l64: { t:'gpu',n:'Kuarta L64',cls:'inferencia',vram:64,mem:'GDDR7',bw:1250,tf:310,w:285,link:32,price:10500,from:'2025-04-01',lead:14,tag:'Equilíbrio entre memória, velocidade e potência.' },
  t128: { t:'gpu',n:'Tupã T128',cls:'inferencia',vram:128,mem:'HBM3e',bw:2650,tf:650,w:450,link:100,price:17500,from:'2026-05-01',lead:20,local:true,tag:'Alternativa regional para modelos maiores.' },
  a40: { t:'gpu',n:'Boreal A40',cls:'datacenter',vram:40,mem:'HBM2',bw:1550,tf:190,w:260,link:300,price:7900,from:'2020-06-01',lead:10,ctrl:true,tag:'Acelerador de treino de geração anterior.' },
  b96: { t:'gpu',n:'Boreal B96',cls:'datacenter',vram:96,mem:'HBM3e',bw:4200,tf:1600,w:650,link:1200,price:23500,from:'2025-07-01',lead:25,ctrl:true,tag:'Treinamento modular em menores densidades.' },
  c4: { t:'cpu',n:'Meridian 4 núcleos',w:55,price:130,from:'2020-01-01',lead:2,sock:'desk' },
  c16: { t:'cpu',n:'Meridian 16 núcleos',w:170,price:660,from:'2022-10-01',lead:4,sock:'desk' },
  c24: { t:'cpu',n:'Meridian Pro 24',w:180,price:1800,from:'2021-03-01',lead:4,sock:'srv' },
  c64: { t:'cpu',n:'Meridian Pro 64',w:320,price:4900,from:'2023-03-01',lead:6,sock:'srv' },
  c128: { t:'cpu',n:'Meridian Titan 128',w:430,price:12600,from:'2025-05-01',lead:9,sock:'srv' },
  r16: { t:'ram',n:'RAM 16 GB',gb:16,w:4,price:45,from:'2020-01-01',lead:2,sock:'desk' },
  r48: { t:'ram',n:'RAM 48 GB',gb:48,w:7,price:160,from:'2023-04-01',lead:3,sock:'desk' },
  r96: { t:'ram',n:'RAM 96 GB',gb:96,w:11,price:310,from:'2025-05-01',lead:4,sock:'desk' },
  r32e: { t:'ram',n:'RAM ECC 32 GB',gb:32,w:5,price:125,from:'2020-01-01',lead:2,sock:'srv' },
  r256: { t:'ram',n:'RAM ECC 256 GB',gb:256,w:16,price:1550,from:'2025-01-01',lead:8,sock:'srv' },
  s1: { t:'ssd',n:'SSD 1 TB',tb:1,w:5,price:75,from:'2020-01-01',lead:2 },
  s4: { t:'ssd',n:'SSD 4 TB',tb:4,w:10,price:270,from:'2022-01-01',lead:3 },
  s8: { t:'ssd',n:'SSD 8 TB',tb:8,w:14,price:660,from:'2024-01-01',lead:5 },
  s30: { t:'ssd',n:'SSD datacenter 30 TB',tb:30,w:22,price:2500,from:'2024-06-01',lead:7 },
  s60: { t:'ssd',n:'SSD datacenter 60 TB',tb:60,w:28,price:4200,from:'2026-03-01',lead:9 },
  bws4: { t:'board',n:'Estação profissional 4 GPUs',gpus:4,rams:8,ssds:6,sock:'desk',cls:['consumo','inferencia'],w:125,price:1650,from:'2024-09-01',lead:5 },
  bsv2: { t:'board',n:'Chassi compacto 2 GPUs',gpus:2,rams:12,ssds:6,sock:'srv',cls:['inferencia','datacenter'],w:120,price:2500,from:'2022-01-01',lead:6 },
  p500: { t:'psu',n:'Fonte 500 W',out:500,eff:.87,w:0,price:75,from:'2020-01-01',lead:2 },
  p1200: { t:'psu',n:'Fonte 1,2 kW',out:1200,eff:.91,w:0,price:245,from:'2022-11-01',lead:3 },
  p2400: { t:'psu',n:'Fonte 2,4 kW',out:2400,eff:.94,w:0,price:650,from:'2024-01-01',lead:4 },
  p6k: { t:'psu',n:'Fontes redundantes 6,4 kW',out:6400,eff:.955,w:0,price:2300,from:'2024-04-01',lead:6 },

  // ---- GPUs de consumo
  g12:  { t: 'gpu', n: 'Íon G12', cls: 'consumo', vram: 12, mem: 'GDDR6', bw: 360, tf: 25, w: 200, link: 16, price: 420, from: '2021-01-01', lead: 3, tag: 'Entrada: roda modelos pequenos quantizados.' },
  g24:  { t: 'gpu', n: 'Íon G24', cls: 'consumo', vram: 24, mem: 'GDDR6X', bw: 1000, tf: 80, w: 450, link: 16, price: 1900, from: '2022-10-01', lead: 5, tag: 'Topo de consumo: muito cálculo, pouca memória.' },
  g32:  { t: 'gpu', n: 'Íon G32', cls: 'consumo', vram: 32, mem: 'GDDR7', bw: 1800, tf: 105, w: 575, link: 24, price: 2500, from: '2025-01-30', lead: 9, tag: 'Consumo de nova geração.' },
  // ---- Aceleradores de inferência
  l24:  { t: 'gpu', n: 'Kuarta L24', cls: 'inferencia', vram: 24, mem: 'GDDR6', bw: 300, tf: 65, w: 72, link: 16, price: 2600, from: '2022-11-01', lead: 8, tag: 'Baixíssimo consumo, memória lenta.' },
  l48:  { t: 'gpu', n: 'Kuarta L48', cls: 'inferencia', vram: 48, mem: 'GDDR6', bw: 864, tf: 180, w: 350, link: 24, price: 8200, from: '2023-08-10', lead: 12, tag: 'Equilíbrio para inferência.' },
  t96:  { t: 'gpu', n: 'Tupã T96', cls: 'inferencia', vram: 96, mem: 'HBM2e', bw: 1600, tf: 400, w: 310, link: 60, price: 11500, from: '2025-02-01', lead: 14, local: true, tag: 'Cadeia alternativa: menos exposta a controles de exportação.' },
  // ---- Aceleradores de datacenter
  a80:  { t: 'gpu', n: 'Boreal A80', cls: 'datacenter', vram: 80, mem: 'HBM2e', bw: 2000, tf: 312, w: 400, link: 600, price: 14000, from: '2021-01-01', lead: 14, ctrl: true, tag: 'Geração anterior, ainda capaz de treinar.' },
  h80:  { t: 'gpu', n: 'Boreal H80', cls: 'datacenter', vram: 80, mem: 'HBM3', bw: 3350, tf: 990, w: 700, link: 900, price: 30000, from: '2023-02-01', lead: 30, ctrl: true, tag: 'O acelerador da corrida dos LLMs.' },
  h141: { t: 'gpu', n: 'Boreal H141', cls: 'datacenter', vram: 141, mem: 'HBM3e', bw: 4800, tf: 990, w: 700, link: 900, price: 34000, from: '2024-06-01', lead: 28, ctrl: true, tag: 'Mesmo cálculo do H80, mais memória.' },
  b192: { t: 'gpu', n: 'Boreal B192', cls: 'datacenter', vram: 192, mem: 'HBM3e', bw: 8000, tf: 2500, w: 1000, link: 1800, price: 43000, from: '2025-02-15', lead: 32, ctrl: true, tag: 'Exige refrigeração líquida em alta densidade.' },
  r288: { t: 'gpu', n: 'Boreal R288', cls: 'datacenter', vram: 288, mem: 'HBM4', bw: 20000, tf: 4000, w: 1800, link: 3600, price: 66000, from: '2026-10-01', lead: 40, ctrl: true, tag: 'Última geração: potência por rack extrema.' },
  own1: { t: 'gpu', n: 'Acelerador próprio', cls: 'datacenter', vram: 128, mem: 'HBM3', bw: 4200, tf: 1300, w: 450, link: 900, price: 12500, from: '2021-01-01', lead: 45, need: 'chip_proprio', local: true, tag: 'Projetado pela sua empresa, fabricado sob contrato.' },
  // ---- CPUs
  c8:   { t: 'cpu', n: 'Meridian 8 núcleos', w: 95, price: 280, from: '2021-01-01', lead: 2, sock: 'desk' },
  c32:  { t: 'cpu', n: 'Meridian Pro 32', w: 280, price: 2600, from: '2021-01-01', lead: 4, sock: 'srv' },
  c96:  { t: 'cpu', n: 'Meridian Titan 96', w: 360, price: 7800, from: '2022-11-10', lead: 8, sock: 'srv' },
  // ---- RAM (memória do sistema, não confundir com VRAM)
  r32:  { t: 'ram', n: 'RAM 32 GB', gb: 32, w: 5, price: 95, from: '2021-01-01', lead: 2, sock: 'desk' },
  r64:  { t: 'ram', n: 'RAM ECC 64 GB', gb: 64, w: 8, price: 260, from: '2021-01-01', lead: 3, sock: 'srv' },
  r128: { t: 'ram', n: 'RAM ECC 128 GB', gb: 128, w: 10, price: 720, from: '2023-01-10', lead: 6, sock: 'srv' },
  // ---- SSD
  s2:   { t: 'ssd', n: 'SSD 2 TB', tb: 2, w: 7, price: 150, from: '2021-01-01', lead: 2 },
  s15:  { t: 'ssd', n: 'SSD datacenter 15 TB', tb: 15, w: 18, price: 1500, from: '2021-06-01', lead: 5 },
  // ---- Placas-mãe / chassis
  bmini:{ t: 'board', n: 'Placa-mãe compacta', gpus: 1, rams: 4, ssds: 2, sock: 'desk', cls: ['consumo', 'inferencia'], w: 40, price: 190, from: '2021-01-01', lead: 2 },
  bws:  { t: 'board', n: 'Estação de 2 GPUs', gpus: 2, rams: 4, ssds: 4, sock: 'desk', cls: ['consumo', 'inferencia'], w: 60, price: 620, from: '2021-01-01', lead: 3 },
  bsv4: { t: 'board', n: 'Chassi 4 GPUs', gpus: 4, rams: 16, ssds: 8, sock: 'srv', cls: ['consumo', 'inferencia', 'datacenter'], w: 180, price: 4200, from: '2021-01-01', lead: 8 },
  bsv8: { t: 'board', n: 'Chassi 8 GPUs interligadas', gpus: 8, rams: 32, ssds: 8, sock: 'srv', cls: ['datacenter'], w: 600, price: 21000, from: '2021-01-01', lead: 14, fast: true },
  // ---- Fontes
  p850: { t: 'psu', n: 'Fonte 850 W', out: 850, eff: .9, w: 0, price: 120, from: '2021-01-01', lead: 2 },
  p1600:{ t: 'psu', n: 'Fonte 1,6 kW', out: 1600, eff: .92, w: 0, price: 340, from: '2021-01-01', lead: 2 },
  p3k:  { t: 'psu', n: 'Fontes redundantes 3,2 kW', out: 3200, eff: .94, w: 0, price: 1100, from: '2021-01-01', lead: 4 },
  p12k: { t: 'psu', n: 'Fontes redundantes 12 kW', out: 12000, eff: .95, w: 0, price: 4600, from: '2021-01-01', lead: 6 },
  p20k: { t: 'psu', n: 'Barramento 20 kW', out: 20000, eff: .965, w: 0, price: 7800, from: '2025-01-01', lead: 8 },
  ...NAMED_PARTS,
};
export const PART_TYPES = { gpu: 'GPUs e aceleradores', cpu: 'Processadores', ram: 'Memória RAM', ssd: 'Armazenamento', board: 'Placas-mãe e chassis', psu: 'Fontes' };

// Receitas prontas (o jogador também pode montar peça por peça)
export const KITS = [
  { id: 'k_desk', n: 'PC de inferência local', parts: { board: 'bmini', cpu: 'c8', ram: ['r32', 2], ssd: ['s2', 1], gpu: ['g12', 1], psu: 'p850' }, d: 'Um modelo pequeno quantizado, na sua mesa.' },
  { id: 'k_ws', n: 'Estação 2× G24', parts: { board: 'bws', cpu: 'c8', ram: ['r32', 4], ssd: ['s2', 2], gpu: ['g24', 2], psu: 'p1600' }, d: 'Fine-tuning leve e inferência para poucos milhares de usuários.' },
  { id: 'k_inf', n: 'Servidor 4× L24', parts: { board: 'bsv4', cpu: 'c32', ram: ['r64', 4], ssd: ['s2', 2], gpu: ['l24', 4], psu: 'p1600' }, d: 'Inferência econômica em watts.' },
  { id: 'k_l48', n: 'Servidor 4× L48', parts: { board: 'bsv4', cpu: 'c32', ram: ['r64', 8], ssd: ['s15', 1], gpu: ['l48', 4], psu: 'p3k' }, d: 'Inferência de modelos médios.' },
  { id: 'k_t96', n: 'Servidor 4× Tupã T96', parts: { board: 'bsv4', cpu: 'c32', ram: ['r64', 8], ssd: ['s15', 1], gpu: ['t96', 4], psu: 'p3k' }, d: 'Cadeia alternativa com muita memória.' },
  { id: 'k_a80', n: 'Nó de treino 8× A80', parts: { board: 'bsv8', cpu: 'c32', ram: ['r64', 16], ssd: ['s15', 2], gpu: ['a80', 8], psu: 'p12k' }, d: 'Treinamento com GPUs interligadas.' },
  { id: 'k_h80', n: 'Nó de treino 8× H80', parts: { board: 'bsv8', cpu: 'c96', ram: ['r64', 32], ssd: ['s15', 2], gpu: ['h80', 8], psu: 'p12k' }, d: 'Padrão da corrida dos LLMs.' },
  { id: 'k_h141', n: 'Nó 8× H141', parts: { board: 'bsv8', cpu: 'c96', ram: ['r128', 16], ssd: ['s15', 2], gpu: ['h141', 8], psu: 'p12k' }, d: 'Mais memória para contextos longos.' },
  { id: 'k_b192', n: 'Nó 8× B192', parts: { board: 'bsv8', cpu: 'c96', ram: ['r128', 24], ssd: ['s15', 4], gpu: ['b192', 8], psu: 'p12k' }, d: 'Alta densidade: pede refrigeração líquida.' },
  { id: 'k_r288', n: 'Nó 8× R288', parts: { board: 'bsv8', cpu: 'c96', ram: ['r128', 32], ssd: ['s15', 4], gpu: ['r288', 8], psu: 'p20k' }, d: 'Fronteira de 2026.' },
  { id: 'k_own', n: 'Nó 8× acelerador próprio', parts: { board: 'bsv8', cpu: 'c96', ram: ['r128', 16], ssd: ['s15', 2], gpu: ['own1', 8], psu: 'p12k' }, d: 'Seu chip, seus servidores.', need: 'chip_proprio' },
  ...NEW_KITS,
];

export const SUPPLIERS = [
  { id: 'global', n: 'Atlas Global', price: 1, lead: 1, rel: .93, warranty: 365, exposure: 1, d: 'Importação direta: preço de tabela, exposta a frete e geopolítica.' },
  { id: 'regional', n: 'Distribuidor regional', price: 1.14, lead: .5, rel: .97, warranty: 365, exposure: .55, d: 'Mais caro, estoque local, menos exposto a rotas marítimas.' },
  { id: 'usado', n: 'Mercado de usados', price: .55, lead: .4, rel: .85, warranty: 0, exposure: .3, d: 'Barato e sem garantia. Desgaste inicial maior.', used: true },
];

// Aluguel de GPUs em nuvem: US$ simulados por GPU-hora
export const CLOUD = [
  {gpu:'amdMI300X',price:3.6,from:'2024-03-01'},
  {gpu:'amdMI500',price:7.1,from:'2027-10-01'},
  {gpu:'nvRubinU',price:7.6,from:'2027-09-01'},
  {gpu:'nvFeynman',price:9.1,from:'2028-10-01'},
  {gpu:'futureGpu29',price:9.3,from:'2029-07-01'},
  {gpu:'futureGpu30',price:10,from:'2030-07-01'},
  { gpu: 'a80', price: 1.9, from: '2021-01-01' },
  { gpu: 'h80', price: 3.4, from: '2023-05-01' },
  { gpu: 'h141', price: 3.9, from: '2024-10-01' },
  { gpu: 'b192', price: 5.8, from: '2025-06-01' },
  { gpu: 'l24', price: .55, from: '2022-11-15' },
  { gpu: 'l48', price: 1.1, from: '2023-10-01' },
];

// Módulos posicionáveis. w×h em células. Todos têm efeito real na simulação.
// kwCap: capacidade elétrica · cool: calor removível (kW) · cop: calor removido por kW elétrico
// evap: litros evaporados por kWh de calor · wd: litros captados por kWh de calor
export const MODULES = {
  // Escritório
  mesa:     { n: 'Estação de trabalho', g: 'Escritório', w: 2, h: 1, price: 900, desk: 1, d: 'Lugar para 1 pessoa e 2 agentes de IA simultaneamente. A falta de uma estação reduz a produtividade humana.' },
  bancada:  { n: 'Bancada de computador', g: 'Escritório', w: 1, h: 1, price: 350, slots: 1, small: true, d: 'Abriga 1 computador pequeno (até 1,2 kW).' },
  reuniao:  { n: 'Sala de reunião', g: 'Escritório', w: 3, h: 2, price: 4200, meet: 1, d: 'Equipes complementares rendem mais nos projetos.' },
  cafe:     { n: 'Copa', g: 'Escritório', w: 2, h: 1, price: 1800, rest: 5, d: 'Recupera energia da equipe.' },
  sofa:     { n: 'Área de descanso', g: 'Escritório', w: 2, h: 2, price: 2600, rest: 9, d: 'Reduz estresse e rotatividade.' },
  leitura:  { n:'Cantinho de leitura', g:'Escritório', w:2,h:2,price:2100,rest:3,joy:1.5,learn:1,d:'Dois lugares para ler e relaxar; melhora aprendizado e bem-estar com retorno decrescente.' },
  lazer:    { n:'Mesa de jogos', g:'Escritório', w:2,h:2,price:2400,rest:4,joy:2.5,d:'Dois lugares de lazer para recuperar energia e aliviar estresse, sem exigir móveis por profissão.' },
  planta:   { n: 'Planta', g: 'Escritório', w: 1, h: 1, price: 90, joy: .6, d: 'Bem-estar (com retorno decrescente).' },
  arte:     { n: 'Escultura luminosa', g: 'Escritório', w: 1, h: 1, price: 1500, joy: 2.5, d: 'Bem-estar e identidade da empresa.' },
  estante:  { n: 'Biblioteca técnica', g: 'Escritório', w: 2, h: 1, price: 1400, learn: 1, d: 'Acelera o aprendizado da equipe.' },
  labor:    { n: 'Bancada de pesquisa', g: 'Laboratório', w: 2, h: 2, price: 9000, lab: 1, d: 'Mais velocidade de pesquisa. Necessária para temas avançados.' },
  holo:     { n: 'Mesa holográfica', g: 'Laboratório', w: 2, h: 2, price: 26000, lab: 2, holo: 1, d: 'Visualiza o modelo em treinamento e reduz falhas de pesquisa.' },
  anotacao: { n: 'Estúdio de dados', g: 'Laboratório', w: 2, h: 2, price: 7000, data: 1, d: 'Acelera limpeza e curadoria de dados.' },
  avalia:   { n: 'Estação de avaliação de IA', g: 'Laboratório', w: 2, h: 2, price: 12500, lab: 1, audit: 1, pw: .35, d: 'Reduz o custo de auditorias de modelos em até 40%. Teste segurança, robustez e privacidade.' },
  curadoria:{ n: 'Laboratório de curadoria', g: 'Laboratório', w: 2, h: 2, price: 14500, data: 2, pw: .45, d: 'Acelera a limpeza de dados e reduz contaminação em conjuntos processados.' },
  simulador:{ n: 'Centro de experimentos', g: 'Laboratório', w: 3, h: 2, price: 32000, lab: 3, experiment: 1, pw: .8, d: 'Acelera pesquisa e reduz a chance de experimentos falharem.' },
  // Computação
  rack:     { n: 'Rack a ar', g: 'Computação', w: 1, h: 1, price: 3200, slots: 4, kw: 22, d: '4 servidores, até 22 kW com ar.' },
  rackliq:  { n: 'Rack de alta densidade', g: 'Computação', w: 1, h: 1, price: 11000, slots: 6, kw: 110, liquid: true, need: 'refrig_liquida', d: '6 servidores, até 110 kW. Precisa de distribuidor líquido (CDU).' },
  salao:    { n: 'Salão modular', g: 'Computação', w: 6, h: 2, price: 27000, slots: 24, kw: 290, racks: 6, d: '6 racks em corredor confinado: 24 servidores, até 290 kW com ar. Usa 6 portas de switch.' },
  salaoliq: { n: 'Salão de alta densidade', g: 'Computação', w: 6, h: 2, price: 84000, slots: 36, kw: 660, racks: 6, liquid: true, need: 'refrig_liquida', d: '36 servidores, até 660 kW. Precisa de CDUs próximos.' },
  switchdesk: { n: 'Switch de estações (25 Gb/s)', g: 'Computação', w: 1, h: 1, price: 1900, ports: 8, deskOnly: true, gbps: 25, netQuality: .65, pw: .09, d: 'Conecta até 8 bancadas de computador próximas; melhora a comunicação de pequenos treinos.' },
  switch:   { n: 'Switch', g: 'Computação', w: 1, h: 1, price: 5200, ports: 8, gbps: 100, netQuality: .76, pw: .4, d: '8 portas para racks ou bancadas. Melhora a comunicação; racks sem porta ficam fora da rede.' },
  switch200: { n: 'Switch de rede avançada (200 Gb/s)', g: 'Computação', w: 1, h: 1, price: 13500, ports: 12, gbps: 200, netQuality: .90, pw: .65, need: 'rede_local', d: 'Conecta 12 racks ou bancadas a até 12 células. Reduz a espera entre nós de treino.' },
  switch2:  { n: 'Switch de baixa latência', g: 'Computação', w: 1, h: 1, price: 38000, ports: 16, gbps: 800, netQuality: 1, pw: 1.4, need: 'redes_ia', d: '16 portas para racks ou bancadas. Rede de baixa latência preserva a capacidade distribuída.' },
  switchfabric: { n: 'Gabinete de interconexão (1,6 Tb/s)', g: 'Computação', w: 1, h: 1, price: 98000, ports: 32, gbps: 1600, netQuality: 1, pw: 2.1, need: 'fabric_ia', d: '32 portas para racks ou bancadas. Interconexão de alta capacidade para grandes conjuntos de treino.' },
  storage:  { n: 'Armazenamento distribuído', g: 'Computação', w: 1, h: 1, price: 16000, tb: 200, pw: 1.2, d: '200 TB para dados e checkpoints.' },
  fibra:    { n: 'Entrada de fibra', g: 'Computação', w: 1, h: 1, price: 7000, fiber: 10, pw: .2, d: 'Capacidade de atender usuários externos (milhões de tokens/h).' },
  noc:      { n: 'Sala de operação', g: 'Computação', w: 3, h: 2, price: 24000, noc: 1, pw: 1, d: 'Detecta falhas cedo: reparos 2× mais rápidos.' },
  // Energia
  quadro:   { n: 'Quadro elétrico', g: 'Energia', w: 1, h: 1, price: 1500, kwCap: 30, d: '+30 kW de potência disponível.' },
  trafo:    { n: 'Transformador', g: 'Energia', w: 2, h: 2, price: 68000, kwCap: 600, lead: 25, d: '+600 kW. Item com fila de entrega.' },
  subest:   { n: 'Subestação', g: 'Energia', w: 4, h: 3, price: 620000, kwCap: 8000, lead: 75, d: '+8 MW. Depende da conexão à rede local.' },
  ups:      { n: 'UPS (no-break)', g: 'Energia', w: 1, h: 1, price: 14000, ups: 150, d: 'Sustenta 150 kW durante quedas de energia.' },
  gerador:  { n: 'Gerador de emergência', g: 'Energia', w: 2, h: 1, price: 52000, gen: 700, d: 'Assume 700 kW em quedas longas, com emissões.' },
  bateria:  { n: 'Banco de baterias', g: 'Energia', w: 2, h: 1, price: 85000, batt: 1000, need: 'armazen_energia', d: '1 MWh: carrega na hora barata, descarrega no pico.' },
  solar:    { n: 'Painéis solares', g: 'Energia', w: 3, h: 2, price: 21000, solar: 30, d: 'Pico de 30 kW, conforme sol e região.' },
  // Refrigeração
  ac:       { n: 'Ar-condicionado', g: 'Refrigeração', w: 1, h: 1, price: 2400, cool: 14, cop: 2.8, air: 1, d: 'Remove 14 kW de calor. Sem água, menos eficiente.' },
  crac:     { n: 'Climatizador de precisão', g: 'Refrigeração', w: 2, h: 1, price: 19000, cool: 90, cop: 3.6, air: 1, d: 'Remove 90 kW. Sem consumo direto de água.' },
  torre:    { n: 'Torre evaporativa', g: 'Refrigeração', w: 2, h: 2, price: 58000, cool: 900, cop: 9, air: 1, evap: 1.5, wd: 1.9, d: '900 kW com pouca eletricidade, mas evapora água.' },
  freecool: { n: 'Resfriador seco', g: 'Refrigeração', w: 3, h: 1, price: 74000, cool: 600, cop: 7, air: 1, dry: 1, d: 'Usa o ar externo: ótimo em clima frio, fraco no calor. Sem água.' },
  reservatorio: { n: 'Reservatório de água', g: 'Refrigeração', w: 2, h: 2, price: 36000, tank: 400, d: 'Guarda 400 m³. Enche com a sobra da outorga e segura as torres no racionamento.' },
  etar:     { n: 'Estação de reúso', g: 'Refrigeração', w: 3, h: 2, price: 138000, reuso: .4, pw: 6, d: 'Trata e devolve a purga das torres: capta 40% menos água.' },
  cdu:      { n: 'Distribuidor líquido (CDU)', g: 'Refrigeração', w: 1, h: 1, price: 46000, cool: 450, cop: 14, liq: 1, wd: .02, evap: .01, need: 'refrig_liquida', d: 'Circuito fechado direto no chip: 450 kW para racks de alta densidade.' },
  calor:    { n: 'Recuperador de calor', g: 'Refrigeração', w: 2, h: 1, price: 60000, heatrec: 300, need: 'calor_util', d: 'Vende até 300 kW de calor para aquecimento local.' },
  // Segurança
  incendio: { n: 'Proteção contra incêndio', g: 'Segurança', w: 1, h: 1, price: 6500, fire: 1, d: 'Contém incêndios por sobrecarga.' },
  socsec:   { n: 'Central de monitoramento de segurança', g: 'Segurança', w: 3, h: 2, price: 25000, secmon: 1, pw: .7, d: 'Reforça a supervisão de produtos e diminui o risco de incidentes digitais.' },
  firewall: { n: 'Gateway de segurança', g: 'Segurança', w: 1, h: 1, price: 9500, cyber: 1, pw: .25, d: 'Reduz a chance de interrupções digitais na instalação, sem eliminar o risco.' },
  backupseg:{ n: 'Cofre de backup e recuperação', g: 'Segurança', w: 1, h: 1, price: 18000, backup: 1, pw: .4, d: 'Limita a perda de progresso de treinos próprios e reduz o custo de recuperação de incidentes.' },
  seguranca:{ n: 'Segurança física (catraca)', g: 'Segurança', w: 1, h: 1, price: 5200, guard: 1, d: 'Passagem controlada: funcionários atravessam pelo centro. Use barreiras metálicas ao lado para delimitar a entrada.' },
  barreira: { n: 'Barreira metálica', g: 'Segurança', w: 1, h: 1, price: 420, fence: 1, d: 'Grade metálica de 1 bloco, giratória em 90°. Bloqueia passagem de pessoas; conecta automaticamente às grades vizinhas, inclusive em quinas e junções.' },
  barreira_l: { n: 'Barreira metálica de quina (L)', g: 'Segurança', w: 1, h: 1, price: 520, fence: 1, d: 'Quina de 90° para unir dois trechos perpendiculares. Completa automaticamente as ligações com grades vizinhas; use Girar para orientar peças livres. Ocupa um bloco.' },
  barreira_u: { n: 'Barreira metálica em U', g: 'Segurança', w: 1, h: 1, price: 680, fence: 1, d: 'Grade em U para unir duas barreiras retas com um recuo. Completa automaticamente as ligações com grades vizinhas; o recuo em U é preservado quando compatível. Ocupa um bloco.' },
  cameras: { n: 'Câmera de segurança', g: 'Segurança', w: 1, h: 1, price: 1700, camera: 1, pw: .05, d: 'Monitoramento visual independente da catraca; melhora a detecção e reduz danos em incidentes físicos.' },
};
export const MODULE_GROUPS = ['Escritório', 'Laboratório', 'Computação', 'Energia', 'Refrigeração', 'Segurança'];

export const SITE_TYPES = {
  escritorio: { n: 'Escritório', base: 0, rent: 900, w: 10, h: 8, max: 22, grid: 25, d: 'Pessoas, agentes e poucos computadores.' },
  datacenter: { n: 'Datacenter regional', base: 140000, rent: 5200, w: 16, h: 12, max: 34, grid: 60, build: 30, d: 'Terreno industrial para racks, energia e refrigeração.' },
};

