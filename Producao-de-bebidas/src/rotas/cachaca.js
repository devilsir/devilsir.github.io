// ROTA CACHAÇA – manifesto que compõe as 10 etapas a partir de src/rotas/cachaca/.
// Fontes principais: aulas 2–5, PRÁTICA cachaça, Protocolo AV, picnometria, manual ABValuer.
import { CORES } from '../sim/cores.js';
import { brixCampo, etapaCanavial, etapaRecebimento, etapaMoagemCana } from './cachaca/campo_moagem.js';
import { etapaTratamentoCaldo, etapaMostoCachaca, etapaFermentacaoCachaca } from './cachaca/caldo_fermentacao.js';
import { avaliarLiberacao, etapaDestilacaoCachaca, etapaDescansoCachaca, etapaPadronizacaoCachaca, etapaEnvaseCachaca } from './cachaca/destilacao_envase.js';

export { brixCampo, avaliarLiberacao };

export default {
  id: 'cachaca',
  nome: 'Cachaça',
  prefixo: 'CAC',
  opcoesPadrao: { variedade: 'media', glAlvo: 40 },
  resumo: 'Cana-de-açúcar → caldo → mosto 14–16 °Brix → fermentação ~24 h → alambique de cobre (cabeça/coração/cauda) → descanso → padronização 38–48 % v/v → envase.',
  loteInicial: () => ({ volumeL: 0, massaKg: 0, cor: CORES.caldoCana, pH: 5.5, tempC: 25, taMeqL: 18, naoFermentaveisGL: 28, avG100: 0.002 }),
  etapas: [
    etapaCanavial,
    etapaRecebimento,
    etapaMoagemCana,
    etapaTratamentoCaldo,
    etapaMostoCachaca,
    etapaFermentacaoCachaca,
    etapaDestilacaoCachaca,
    etapaDescansoCachaca,
    etapaPadronizacaoCachaca,
    etapaEnvaseCachaca,
  ],
};
