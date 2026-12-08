// Índice das rotas. Cada rota é carregada sob demanda (import dinâmico).
export const ROTAS = [
  { id: 'vinho', nome: 'Vinho', obrigatoria: true, icone: '🍇', inicio: 'Vinhedo (colheita por °Brix)', carregar: () => import('./vinho.js') },
  { id: 'cerveja', nome: 'Cerveja', obrigatoria: true, icone: '🌾', inicio: 'Campo de cevada e maltaria', carregar: () => import('./cerveja.js') },
  { id: 'cachaca', nome: 'Cachaça', obrigatoria: true, icone: '🎋', inicio: 'Canavial', carregar: () => import('./cachaca.js') },
  { id: 'refrigerante', nome: 'Refrigerante', obrigatoria: true, icone: '🥤', inicio: 'Recebimento de insumos', carregar: () => import('./refrigerante.js') },
  { id: 'hidromel', nome: 'Hidromel', obrigatoria: false, icone: '🍯', inicio: 'Apiário (origem do mel)', carregar: () => import('./hidromel.js') },
  { id: 'uisque', nome: 'Uísque', obrigatoria: false, icone: '🥃', inicio: 'Maltagem da cevada', carregar: () => import('./uisque.js') },
  { id: 'vodca', nome: 'Vodca', obrigatoria: false, icone: '🧊', inicio: 'Recebimento do álcool base', carregar: () => import('./vodca.js') },
  { id: 'gim', nome: 'Gim', obrigatoria: false, icone: '🌿', inicio: 'Zimbro e botânicos', carregar: () => import('./gim.js') },
];

// Bebidas citadas nas referências sem material suficiente para uma rota própria (ver Lacunas na matriz).
export const LACUNAS_BEBIDAS = [
  { nome: 'Espumante', onde: 'aula teórica Vinhos p.53', tem: 'segunda fermentação com adição de açúcar; até 6 atm na garrafa; uvas Macabeu, Chardonnay, Pinot Noir; maturação mínima de 9 meses', falta: 'dose de açúcar de tiragem, levedura, temperatura, remuage/dégorgement, licor de expedição, controles analíticos' },
  { nome: 'Vinho rosé', onde: 'aula teórica Vinhos p.52', tem: 'uvas tintas, pouco contato do mosto com o bagaço; depois igual ao branco', falta: 'tempo de contato, alvos de cor — implementado só como variante do vinho (tempo de maceração curto)' },
  { nome: 'Kombucha', onde: 'ENQ 472 (cronograma), manual ABValuer (tabela de diluição)', tem: 'apenas citação na ementa e faixa 0–2 % abv do ABValuer', falta: 'chá, açúcar, SCOBY, tempos, pH, acidez — nenhum roteiro' },
  { nome: 'Tequila', onde: 'ENQ 472 (ementa), aula 2 cachaça p.4', tem: 'aguardente de agave (citação)', falta: 'processo, equipamentos e análises' },
  { nome: 'Tiquira', onde: 'ENQ 472 (ementa)', tem: 'citação', falta: 'todo o processo' },
  { nome: 'Saquê', onde: 'AULA HIDROMEL p.2 (tabela)', tem: 'arroz sacarificado por Aspergillus oryzae (citação)', falta: 'processo e análises' },
  { nome: 'Sidra e fermentado de fruta/jabuticaba', onde: 'AULA HIDROMEL p.2; ENQ 472', tem: 'faixas de teor alcoólico da tabela do Decreto 6.871/09', falta: 'processo e análises' },
  { nome: 'Bebidas isotônicas e estimulantes', onde: 'ENQ 472 (ementa)', tem: 'citação', falta: 'formulação, processo e análises' },
  { nome: 'Rum', onde: 'Aula Vodka e Gin (diagrama de destilados)', tem: 'citação como destilado congênere', falta: 'processo' },
];
