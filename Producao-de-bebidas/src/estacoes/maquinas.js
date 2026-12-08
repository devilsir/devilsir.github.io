// Fachada das máquinas 3D especiais: reexporta os módulos de src/estacoes/maquinas/.
export { moenda, moinho, desengacadeira, prensa, balanca, decantador } from './maquinas/recepcao_preparo.js';
export { trocador, airlock, barris, tambor, estufa } from './maquinas/termica_fermentacao.js';
export { alambique, coluna, carbonatador, envasadora } from './maquinas/destilacao_envase.js';
