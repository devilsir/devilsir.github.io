// ROTA CERVEJA (Cream Ale da apostila SIA) – cevada → maltagem → moagem → água → mosturação → filtração → fervura → resfriamento → fermentação → maturação → priming/envase.
// Fontes: livro (Hornink 2022) p.21–23; aula whisky p.9–12 (maltagem); apostila SIA; slides de cerveja. Apoio: lista 2.
import { round, clamp, abvPorDensidades } from '../sim/chem.js';
import { CORES } from '../sim/cores.js';
import { estacaoPadrao, ponto, req, ultimo, ultimoValido, linhaDado, fmtH } from './comum.js';
import { etapaFermentacao } from './etapas.js';
import { etapaMaltagem, etapaMoagem, etapaAgua, etapaMostura, etapaFiltracao, etapaFervura, etapaResfriamento, etapaMaturacao, etapaPrimingEnvase } from './cervejaria.js';
import { cevada } from '../estacoes/campo.js';

// Quadro 3 do livro (PDF p.22): cultivares Embrapa
const CULTIVARES = {
  sampa: { nome: 'BRS Sampa (2008)', tHa: 6.5, epoca: 'SP e GO – primeira semana de maio' },
  manduri: { nome: 'BRS Manduri (2011)', tHa: 6.5, epoca: 'SP (irrigado), MG, GO, DF – primeira semana de maio' },
  itanema: { nome: 'BRS Itanema (2013)', tHa: 7, epoca: 'regiões irrigadas de SP (600 m), GO, MG, DF' },
  quaranta: { nome: 'BRS Quaranta (2015)', tHa: 6, epoca: 'acima de 700 m (preferencialmente junho); RS, SC, PR' },
};

export default {
  id: 'cerveja', nome: 'Cerveja (Cream Ale)', prefixo: 'CER',
  opcoesPadrao: { cultivar: 'sampa' },
  loteInicial: () => ({ volumeL: 0, massaKg: 0, cor: CORES.mostoCerveja, pH: 5.8, tempC: 22, enzimasAtivas: 0 }),
  etapas: [
    {
      id: 'campo', titulo: 'Campo de cevada', local: 'campo', fonte: 'livro cerveja (Hornink 2022) PDF p.21–22, Quadro 3',
      objetivo: 'Escolher uma cultivar cervejeira (duas fileiras, Embrapa), acompanhar o ciclo e colher uma parcela de 10 m² quando os grãos estiverem maduros (dourados).',
      dica: 'Observe a evolução das espigas até a colheita. O calendário é didático.',
      estacao: estacaoPadrao,
      montar(ctx) {
        const { app, lote, dados, opcoes } = ctx;
        const st = (dados.campo ||= { dias: 0, colhido: false });
        const mat = () => clamp((st.dias - 60) / 60, 0, 1);
        const cresc = () => clamp(st.dias / 120, 0, 1);
        const ob = cevada({ getMaturacao: mat, getCrescimento: cresc, getColhido: () => st.colhido });
        return {
          ambiente: 'campo',
          extras: [{ obj: ob, maquina: { id: 'campo', nome: 'Parcela de cevada (10 m²)', controles: () => [
            { id: 'cult', tipo: 'escolha', label: 'Cultivar', valor: opcoes.cultivar, opcoes: Object.entries(CULTIVARES).map(([k, v]) => [k, v.nome]), enabled: st.dias === 0, motivo: 'Cultivar definida no plantio.', acao: (x) => { opcoes.cultivar = x; } },
            { id: 'colher', tipo: 'botao', label: 'Colher e trilhar a parcela', enabled: !st.colhido && mat() >= 1, motivo: mat() < 1 ? 'Espigas ainda verdes.' : 'Já colhida.', acao: () => { st.colhido = true; lote.props.massaKg = round(CULTIVARES[opcoes.cultivar].tHa * 0.1 * 10, 2); app.registrar(`Colheita: ${lote.props.massaKg} kg de cevada (${CULTIVARES[opcoes.cultivar].tHa} t/ha × 10 m²)`); } },
          ], leituras: () => [
            { label: 'Época de plantio indicada', valor: CULTIVARES[opcoes.cultivar].epoca, estado: 'info' },
            { label: 'Rendimento médio (livro)', valor: `${CULTIVARES[opcoes.cultivar].tHa} t/ha`, estado: 'info' },
            { label: 'Dias desde o plantio (didático)', valor: round(st.dias, 0), estado: 'info' },
            { label: 'Espigas', valor: mat() >= 1 ? 'douradas (maduras)' : mat() > 0.3 ? 'amarelando' : 'verdes', estado: mat() >= 1 ? 'ok' : 'info' },
          ] } }],
          tempo: { titulo: 'Avançar o ciclo', botoes: [24 * 15, 24 * 30] },
          avancar(h) { st.dias += h / 24; },
          camera: { alvo: { x: 0, y: 0.6, z: 0 }, raio: 11, theta: 0.3, phi: 1.1 },
          concluir: () => (st.colhido ? { ok: true } : { ok: false, motivo: 'Colha a parcela.' }),
        };
      },
    },
    etapaMaltagem({}),
    etapaMoagem({ kg: 5.5 }),
    etapaAgua({ brassagemL: 30, lavagemL: 10, t1: 45, pHagua: 6.8 }),
    etapaMostura({ rampa: [[45, 15], [67, 75], [72, 15], [76, 10]], kgMalte: 5.5, extratoPorKg: 0.72, cor: CORES.mostoCerveja, fonte: 'apostila SIA p.4 e p.9 (rampa 45/67/72/76 °C); slides cerveja p.46–58; lista 2 (apoio)' }),
    etapaFiltracao({ kgMalte: 5.5, lavagemL: 10 }),
    etapaFervura({ min: 60, lupuloG: 62 }),
    etapaResfriamento({ tMin: 18, tMax: 22, tAgua: 19, aerar: true, fonteT: 'apostila SIA p.6 (Ale 18–22 °C)' }),
    etapaFermentacao({
      id: 'fermentacao', titulo: 'Fermentação (Ale)', perfil: 'cerveja', setpoint: 20, tempos: [12, 24, 48], cap: 45, raio: 0.45, altura: 1.2,
      inoculo: { nome: 'levedura T58 liofilizada', label: 'Inocular levedura T58 (liofilizada)', inicial: () => 11 },
      fonte: 'apostila SIA p.6–7 (Ale 18–22 °C, ~5 dias); slides cerveja p.79–91; lista 2 (apoio: 11–23 g para 30 L)',
      objetivo: 'Inocular a T58 e fermentar a 18–22 °C (~5 dias). Acompanhe pela densidade/°Brix e pelo borbulhamento do airlock; no fim, meça o teor alcoólico.',
      dica: 'A receita simulada usa 11 g de levedura.',
      ponto: { id: 'fermentando', label: 'Cerveja no fermentador' },
      requisitos: [
        req('≥ 3 leituras de densidade ou °Brix em dias diferentes', (app) => { const ts = new Set(app.ensaiosDe({ ponto: 'fermentando', tipo: ['densidade', 'brix'] }).map((e) => Math.round(e.t / 12))); return { ok: ts.size >= 3 }; }),
        { ponto: 'fermentando', ensaio: 'teor alcoólico', descricao: 'Teor alcoólico válido ao fim da fermentação' },
      ],
      decisao: {
        pergunta: 'A fermentação terminou?',
        previsao: { pergunta: 'Durante a fermentação, a densidade do mosto…', opcoes: ['Cai e o teor alcoólico sobe', 'Sobe, como na mosturação', 'Não muda'] },
        dados: (app) => app.ensaiosDe({ ponto: ['mosto-resfriado', 'fermentando'] }).slice(-7).map((e) => linhaDado(e)),
        opcoes: [{ id: 'encerrar', label: 'Sim: leituras estáveis, seguir para maturação', aplicar: (app) => fimFerm(app) }, { id: 'continuar', label: 'Não: continuar', aplicar: () => ({ aceita: false, texto: 'Fermentação continua.', certo: null }) }],
        justificativas: ['Duas leituras seguidas iguais de densidade e teor alcoólico medido', 'O airlock parou de borbulhar', 'Passaram 5 dias'],
      },
    }),
    etapaMaturacao({
      titulo: 'Maturação a frio', setpoint: 2, tMin: 0, tMax: 4, diasMin: 7, nomeVaso: 'Tanque de maturação',
      fonte: 'apostila SIA p.7 (0–4 °C; descanso do diacetil; clarificação)', pontoId: 'maturada', pontoLabel: 'Cerveja maturada',
      objetivo: 'Manter a 0–4 °C para o descanso do diacetil e a clarificação por sedimentação.',
      dica: 'O exercício usa sete dias de maturação. A duração varia conforme o estilo e os resultados do controle.',
    }),
    etapaPrimingEnvase({}),
  ],
};

function fimFerm(app) {
  const v = app.estacao.celula.vasos.ferm.props;
  const es = app.ensaiosDe({ ponto: 'fermentando', tipo: ['densidade', 'brix'] }).filter((e) => e.resultado.valido !== false).slice(-2);
  const estavel = es.length === 2 && Math.abs(es[0].resultado.valor - es[1].resultado.valor) <= (es[0].tipo === 'densidade' ? 1 : 0.2) && es[1].t - es[0].t >= 12;
  const og = ultimoValido(app, 'mosto-resfriado', 'densidade');
  const fg = es.find((e) => e.tipo === 'densidade');
  let t = `Teor real ${round(v.abv, 2)} % v/v; °Brix real ${round(v.brix, 2)}.`;
  if (og && fg) t += ` Estimativa pelo densímetro (Indupropil): (${og.resultado.valor} − ${fg.resultado.valor}) × 0,133 = ${round(abvPorDensidades(og.resultado.valor, fg.resultado.valor), 2)} %.`;
  if (!estavel) t += ' As duas últimas leituras não confirmam estabilidade (≥ 12 h de intervalo).';
  return { aceita: true, texto: t, certo: estavel };
}
