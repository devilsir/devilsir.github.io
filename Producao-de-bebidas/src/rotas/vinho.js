// ROTA VINHO (tinto, rosé ou branco) – manifesto que compõe as 10 etapas a partir de src/rotas/vinho/.
import { CORES } from '../sim/cores.js';
import { brixUva, podridao, etapaVinhedo, etapaRecepcaoVinho, etapaDesengace } from './vinho/vinhedo_recepcao.js';
import { etapaCorrecaoVinho, etapaFermentacaoVinho, etapaDescuba } from './vinho/mosto_fermentacao.js';
import { etapaMalolatica, etapaEstabilizacaoVinho, etapaMaturacaoVinho, etapaEnvaseVinho } from './vinho/acabamento.js';

export { brixUva, podridao };

export default {
  id: 'vinho',
  nome: 'Vinho',
  prefixo: 'VIN',
  opcoesPadrao: { tipo: 'tinto' },
  loteInicial: () => ({ volumeL: 0, massaKg: 0, cor: CORES.mostoTinto, pH: 3.4, taMeqL: 95, malico: 3.2, tempC: 22 }),
  etapas: [
    etapaVinhedo,
    etapaRecepcaoVinho,
    etapaDesengace,
    etapaCorrecaoVinho,
    etapaFermentacaoVinho,
    etapaDescuba,
    etapaMalolatica,
    etapaEstabilizacaoVinho,
    etapaMaturacaoVinho,
    etapaEnvaseVinho,
  ],
};
