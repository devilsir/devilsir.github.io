// ROTA UÍSQUE (malte) – maltagem → moagem → mosturação → filtração → resfriamento → fermentação → 1ª destilação (wash) → 2ª destilação com cortes
// → envelhecimento em carvalho → envase. Reaproveita maltaria, moinho, tina, trocador e alambique (equipamentos de fato compartilhados).
// Fontes: aula whisky (whisky 1.pdf); relatório Whisky (apoio: 4 kg malte/20 L; 65 °C/60 min, 72 °C/10, 75 °C/5; 10 °Brix, pH 5,8; cortes).
import { round } from '../sim/chem.js';
import { CORES } from '../sim/cores.js';
import { ultimo, ultimoValido, linhaDado, req } from './comum.js';
import { etapaFermentacao, etapaAlambique, etapaDescanso, etapaEnvase, etapaPadronizacao } from './etapas.js';
import { etapaMaltagem, etapaMoagem, etapaAgua, etapaMostura, etapaFiltracao, etapaResfriamento } from './cervejaria.js';
import { avaliarLiberacao } from './cachaca.js';

export default {
  id: 'uisque', nome: 'Uísque de malte', prefixo: 'UIS',
  opcoesPadrao: {},
  loteInicial: () => ({ volumeL: 0, massaKg: 6.5, cor: CORES.mostoUisque, pH: 5.8, tempC: 22, enzimasAtivas: 0 }),
  etapas: [
    etapaMaltagem({}),
    etapaMoagem({ kg: 4 }),
    etapaAgua({ brassagemL: 20, lavagemL: 6, t1: 65, pHagua: 6.8 }),
    etapaMostura({ rampa: [[65, 60], [72, 10], [75, 5]], kgMalte: 4, extratoPorKg: 0.72, cor: CORES.mostoUisque, fonte: 'aula whisky p.12 (água 64 °C/75 °C), p.28–29, 39 (rampa e iodo); relatório Whisky (apoio: 65 °C/60 min, 72 °C/10 min, 75 °C/5 min)' }),
    etapaFiltracao({ kgMalte: 4, lavagemL: 6 }),
    { ...etapaResfriamento({ tMin: 18, tMax: 22, tAgua: 20, aerar: false, fonteT: 'aula whisky p.41 (abaixar a 20 °C); relatório (apoio: placa 76 → 27 °C)' }), id: 'resfriamento' },
    etapaFermentacao({
      id: 'fermentacao', titulo: 'Fermentação do mosto', perfil: 'uisque', aberto: true, setpoint: 20, tempos: [12, 24], nomeVaso: 'Dorna aberta', cap: 30, raio: 0.45, altura: 0.9,
      inoculo: { nome: 'levedura (S. cerevisiae)', label: 'Inocular levedura', inicial: () => 10 },
      fonte: 'aula whisky p.41–42 (20 °C, 2–5 dias, 5–10 % v/v); relatório (apoio: 7 dias em dorna aberta)',
      objetivo: 'Fermentar a ~20 °C por 2–5 dias até 5–10 % v/v; medir o teor alcoólico para calcular a destilação.',
      dica: 'O teor medido aqui entra no cálculo do volume da 1ª destilação.',
      ponto: { id: 'wash', label: 'Mosto fermentado (wash)' },
      requisitos: [req('≥ 3 leituras de densidade ou °Brix', (app) => ({ ok: app.ensaiosDe({ ponto: 'wash', tipo: ['densidade', 'brix'] }).length >= 3 })), { ponto: 'wash', ensaio: 'teor alcoólico', descricao: 'Teor alcoólico válido do wash' }],
      decisao: {
        pergunta: 'Encerrar a fermentação?',
        previsao: { pergunta: 'O teor alcoólico esperado ao fim é…', opcoes: ['5–10 % v/v', '20–30 % v/v', '40 % v/v'] },
        dados: (app) => app.ensaiosDe({ ponto: 'wash' }).slice(-5).map((e) => linhaDado(e)),
        opcoes: [{ id: 'encerrar', label: 'Encerrar e destilar', aplicar: (app) => { const m = ultimoValido(app, 'wash', 'teor alcoólico'); app.estado.dados.glWash = m?.resultado.valor ?? null; return { aceita: true, texto: `Teor medido ${m?.resultado.valor ?? '—'} %; real ${round(app.estacao.celula.vasos.ferm.props.abv, 2)} %.`, certo: !!m && m.resultado.valor >= 4.5 }; } }, { id: 'continuar', label: 'Continuar', aplicar: () => ({ aceita: false, texto: 'Continua.', certo: null }) }],
        justificativas: ['Leituras estáveis e teor dentro de 5–10 %', 'Passou o tempo previsto'],
      },
    }),
    etapaAlambique({
      id: 'destilacao1', titulo: '1ª destilação (wash still)', glAlvo: 25, semCortes: true, chaveGL: 'glWash',
      fonte: 'aula whisky p.45 (malt whisky escocês: 2 destilações em pot still de cobre)',
      objetivo: 'Destilar todo o wash e recolher o destilado (low wines) sem separar frações; ele volta ao alambique na 2ª destilação.',
      dica: 'Recolha tudo no receptor do meio até o teor na saída cair perto de zero.',
    }),
    etapaAlambique({
      id: 'destilacao2', titulo: '2ª destilação com cortes', glAlvo: 45, chaveGL: 'glLow',
      fonte: 'aula whisky p.45, 55 (coleta do coração; 10 % cabeça, 80 % coração, 10 % cauda para whisky 40 °GL)',
      objetivo: 'Redestilar os low wines separando cabeça (≈10 %), coração (≈80 %) e cauda (≈10 %). O exercício usa 45 °GL como estimativa para o coração, que será diluído com água na padronização.',
      dica: 'Meça o teor dos low wines antes (ponto “descanso” do laboratório não se aplica): use a amostra do receptor de entrada.',
      requisitos: [{ ponto: 'fracao-coracao', ensaio: 'teor alcoólico', descricao: 'Teor alcoólico válido do coração' }],
      decisao: { pergunta: 'Destino das frações', previsao: { pergunta: 'Qual fração tem o maior teor alcoólico?', opcoes: ['Cabeça', 'Coração', 'Cauda'] }, dados: (app) => ['cabeca', 'coracao', 'cauda'].map((k) => linhaDado(ultimo(app, `fracao-${k}`, 'teor alcoólico'), k)), opcoes: [{ id: 'coracao', label: 'Coração segue para o barril', aplicar: () => ({ aceita: true, texto: 'Coração separado.', certo: true }) }], justificativas: ['As leituras sustentam a separação da cabeça e da cauda'] },
    }),
    etapaDescanso({
      id: 'envelhecimento', titulo: 'Envelhecimento em barril de carvalho', fonte: 'aula whisky p.47–48 (madeira, tamanho e pré-tratamento dos barris, ambiente, tempo); Decreto 6.871/2009 citado (destilado de cereais envelhecido)',
      objetivo: 'Envelhecer o destilado em barril de carvalho. A madeira, o ambiente e o tempo influenciam a evolução do destilado.',
      dica: 'Avance o tempo; cor e teor mudam.',
      recipientes: [['carvalho', 'Barril de carvalho']], tempos: [24 * 365, 24 * 365 * 3],
      requisitos: [{ ponto: 'barril', ensaio: 'teor alcoólico', descricao: 'Teor alcoólico válido após o envelhecimento' }], pontoId: 'barril',
      envelhecer(p, m) { p.abv = Math.max(0, p.abv - 0.05 * m); p.cor = CORES.uisque; },
      concluir: (st) => (st.meses >= 12 ? { ok: true } : { ok: false, motivo: 'Envelheça ao menos 1 ano (escolha didática).' }),
    }),
    etapaPadronizacao({ id: 'padronizacao', faixa: [38, 54], alvos: [40, 43, 46], pontoAntes: 'uisque-barril', fonte: 'aula whisky p.5 (Decreto 6.871/2009 citado: água para redução de graduação alcoólica; 38–54 % v/v)', objetivo: 'Reduzir o teor com água até o alvo pelo teor medido.', dica: 'C1·V1 = C2·V2 com o teor medido.' }),
    etapaEnvase({
      id: 'envase', titulo: 'Controle final e envase', unidadeL: 0.75,
      fonte: 'aula whisky p.5 (Decreto 6.871/2009 citado: 38–54 % v/v a 20 °C; água para reduzir graduação; caramelo para cor)',
      objetivo: 'Conferir o teor (38–54 % v/v a 20 °C pela definição citada) e engarrafar.',
      dica: 'Use picnometria (destilados) ou ABValuer 1:100.',
      pontoId: 'uisque-final', pontoLabel: 'Uísque pronto',
      requisitos: [{ ponto: 'uisque-final', ensaio: 'teor alcoólico', descricao: 'Teor alcoólico válido' }],
      decisao: { pergunta: 'Liberar?', previsao: { pergunta: 'O teor está na faixa citada?', opcoes: ['Sim', 'Não', 'Não sei: preciso medir'] }, dados: (app) => [linhaDado(ultimo(app, 'uisque-final', 'teor alcoólico'))], opcoes: [{ id: 'liberar', label: 'Liberar', aplicar: (app) => avaliarLiberacao(app, [38, 54], 'uisque-final') }, { id: 'reter', label: 'Reter', aplicar: () => ({ aceita: false, texto: 'Retido.', certo: null }) }], justificativas: ['Teor válido dentro de 38–54 %'] },
      liberado: (app) => app.decisoes.some((d) => d.lotId === app.lote.id && d.etapaId === 'envase' && d.aceita),
    }),
  ],
};
