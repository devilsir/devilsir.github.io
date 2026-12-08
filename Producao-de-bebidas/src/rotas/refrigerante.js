// ROTA REFRIGERANTE – manifesto que compõe as 7 etapas a partir de src/rotas/refrigerante/.
// O CO2 aqui é ADICIONADO no carbonatador (não há fermentação).
import { CORES } from '../sim/cores.js';
import { ESPEC, etapaRecebimentoRefri, etapaXaropeSimples, etapaXaropeComposto } from './refrigerante/xaroparia.js';
import { avaliarRefri, etapaDesaeracao, etapaMisturaRefri, etapaCarbonatacaoRefri, etapaEnvaseRefri } from './refrigerante/bebida_envase.js';

export { ESPEC, avaliarRefri };

export default {
  id: 'refrigerante',
  nome: 'Refrigerante de maracujá',
  prefixo: 'REF',
  opcoesPadrao: {},
  loteInicial: () => ({ volumeL: 0, cor: CORES.agua, pH: 7, tempC: 22 }),
  etapas: [
    etapaRecebimentoRefri,
    etapaXaropeSimples,
    etapaXaropeComposto,
    etapaDesaeracao,
    etapaMisturaRefri,
    etapaCarbonatacaoRefri,
    etapaEnvaseRefri,
  ],
};
