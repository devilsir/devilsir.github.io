// Fachada das etapas compartilhadas entre bebidas (reexporta src/rotas/etapas/).
import * as THREE from '../../vendor/three.module.js';
import { Celula, PROPS_AGUA, misturar } from '../sim/celula.js';
import { teorVapor, temperaturaEbulicao } from '../sim/process.js';
import { round, clamp } from '../sim/chem.js';
import { corLiquido } from '../sim/cores.js';
import { coluna } from '../estacoes/maquinas.js';
import { rotulo } from '../render/kit.js';

export { etapaFermentacao } from './etapas/fermentacao.js';
export { etapaAlambique, propsFracao } from './etapas/alambique.js';
export { etapaEnvase, etapaDescanso, etapaPadronizacao } from './etapas/finalizacao.js';
export { Celula, PROPS_AGUA, misturar, round, clamp, corLiquido, teorVapor, temperaturaEbulicao, coluna, rotulo, THREE };
