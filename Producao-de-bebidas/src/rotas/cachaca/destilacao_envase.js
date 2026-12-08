// Cachaça – etapas finais: destilação no alambique, descanso/envelhecimento, padronização e envase.
import { Celula, PROPS_AGUA } from '../../sim/celula.js';
import { round, aguaParaDiluir } from '../../sim/chem.js';
import { CORES } from '../../sim/cores.js';
import { estacaoPadrao, pontoVaso, ultimoValido, ultimo, linhaDado } from '../comum.js';
import { etapaAlambique, etapaEnvase, etapaDescanso } from '../etapas.js';

function avaliarCortes(app, misturar) {
  const d = app.estado.dados.destilacao;
  const r = d.rec;
  const total = r.cabeca.volL + r.coracao.volL + r.cauda.volL;
  const esperado = d.esperado?.total;
  let texto = `Recolhido: cabeça ${round(r.cabeca.volL, 2)} L, coração ${round(r.coracao.volL, 2)} L, cauda ${round(r.cauda.volL, 2)} L.`;
  if (esperado) texto += ` Eficiência: ${round((total / esperado) * 100, 1)} %.`;
  let certo = !misturar;
  const lote = app.lote;
  if (misturar) {
    lote.props.cabecaRel = (r.cabeca.cabeca + r.coracao.cabeca) / Math.max(1e-6, r.cabeca.volL + r.coracao.volL);
    lote.props.volumeL += r.cabeca.volL;
    texto += ' A cabeça leva metanol e aldeídos ao produto: risco de reprovação por contaminantes.';
  }
  const fCab = r.cabeca.volL / Math.max(1e-6, total);
  if (fCab < 0.05) { texto += ' Cabeça muito pequena (< 5 % do destilado): parte dela foi para o coração.'; certo = false; }
  return { aceita: true, texto, certo };
}

/** Avalia a liberação de destilados pela faixa legal citada na fonte (também usada por uísque, vodca e gim). */
export function avaliarLiberacao(app, [lo, hi], ponto = 'padronizada') {
  const m = ultimoValido(app, ponto, 'teor alcoólico');
  const real = app.estacao.celula ? Object.values(app.estacao.celula.vasos).at(-1).props.abv : app.lote.props.abv;
  if (!m) return { aceita: false, texto: 'Sem teor válido: não é possível liberar.', certo: false };
  const dentroMedido = m.resultado.valor >= lo && m.resultado.valor <= hi;
  const dentroReal = real >= lo && real <= hi;
  if (dentroMedido) app.lote.status = 'liberado';
  let texto = `Teor medido ${m.resultado.valor} % v/v; teor real ${round(real, 2)} %.`;
  if (dentroMedido && !dentroReal) texto += ' Liberado com base numa medição que não representa o lote: produto fora da faixa chegaria ao mercado.';
  if (!dentroMedido) texto += ' Fora da faixa: lote retido para correção.';
  return { aceita: dentroMedido, texto, certo: dentroMedido === dentroReal && dentroReal };
}

export const etapaDestilacaoCachaca = etapaAlambique({
  id: 'destilacao', titulo: 'Destilação no alambique', glAlvo: 40, deflegmador: false,
  fonte: 'aula 4 p.3–8, 21–22; PRÁTICA cachaça 2.5; Relatório 2 (apoio)',
  objetivo: 'Destilar o vinho no alambique de cobre separando cabeça (≈10 %), coração (≈80 %) e cauda (≈10 %) do volume esperado: V = V_vinho·°GL/40.',
  dica: 'Abra a água do condensador ANTES do fogo. Siga o líquido (caldeira), o vapor (capitel e pescoço) e o condensado (serpentina). Troque o seletor de frações pelos volumes esperados.',
  requisitos: [{ ponto: 'fracao-coracao', ensaio: 'teor alcoólico', descricao: 'Teor alcoólico válido do coração' }, { ponto: 'fracao-coracao', ensaio: 'acidez volátil', descricao: 'Acidez volátil válida do coração' }],
  decisao: {
    pergunta: 'Destino das frações',
    previsao: { pergunta: 'Qual fração deve ter MAIOR acidez volátil?', opcoes: ['Cabeça', 'Coração', 'Cauda'] },
    dados: (app) => ['cabeca', 'coracao', 'cauda'].flatMap((k) => [linhaDado(ultimo(app, `fracao-${k}`, 'teor alcoólico'), `${k}: teor`), linhaDado(ultimo(app, `fracao-${k}`, 'acidez volátil'), `${k}: AV`)]).concat([`Volumes: ${Object.entries(app.estado.dados.destilacao?.rec || {}).map(([k, r]) => `${k} ${round(r.volL, 2)} L`).join(' · ')}`]),
    opcoes: [
      { id: 'coracao', label: 'Só o coração segue como cachaça; cabeça e cauda separadas', aplicar: (app) => avaliarCortes(app, false) },
      { id: 'misturar', label: 'Juntar cabeça ao coração para render mais', aplicar: (app) => avaliarCortes(app, true) },
    ],
    justificativas: ['A cabeça concentra metanol/aldeídos e a cauda ácidos voláteis; meus ensaios do coração estavam dentro do esperado', 'Rende mais volume', 'O coração saiu com o maior teor alcoólico'],
  },
});

export const etapaDescansoCachaca = etapaDescanso({
  id: 'descanso', titulo: 'Descanso ou envelhecimento',
  fonte: 'aula 5 p.3–12; PRÁTICA cachaça 2.6',
  objetivo: 'Descansar a cachaça por pelo menos 2–3 meses antes de vender, ou envelhecer ≥ 1 ano em tonel de no máximo 700 L.',
  dica: 'Cada madeira muda a bebida de um jeito. Avance o tempo e colete uma amostra para medir o teor alcoólico antes da padronização.',
  recipientes: [['inox', 'Tanque de inox (descanso)'], ['carvalho', 'Tonel de carvalho (≤ 700 L)'], ['amburana', 'Tonel de amburana'], ['jequitiba', 'Tonel de jequitibá'], ['balsamo', 'Tonel de bálsamo']],
  tempos: [24 * 30, 24 * 90, 24 * 365],
  requisitos: [{ ponto: 'descanso', ensaio: 'teor alcoólico', descricao: 'Teor alcoólico válido após o descanso' }],
  envelhecer(p, m, st) {
    p.abv = Math.max(0, p.abv - 0.02 * m);
    if (st.recipiente !== 'inox' && st.recipiente !== 'jequitiba') p.cor = st.meses + m > 12 ? CORES.cachacaEnvelhecida : '#ecd9a8';
    p.avG100 += 0.0004 * m;
  },
  leituras: (st) => [{ label: 'Classificação', valor: st.meses >= 12 && st.recipiente !== 'inox' ? 'envelhecida (≥ 1 ano em tonel)' : st.meses >= 2 ? 'descansada' : 'ainda agressiva (< 2–3 meses)', estado: st.meses >= 2 ? 'ok' : 'alerta' }],
  concluir: (st) => (st.meses >= 2 ? { ok: true } : { ok: false, motivo: 'Mínimo de 2–3 meses de descanso.' }),
});

export const etapaPadronizacaoCachaca = {
  id: 'padronizacao', titulo: 'Padronização do teor', local: 'envase', fonte: 'PRÁTICA cachaça (definição 38–48 % v/v a 20 °C, citando IN 13/2005); aula prática 1 Eq. 1',
  objetivo: 'Reduzir o teor com água potável até o alvo (ex.: 40 % v/v), calculando por C1·V1 = C2·V2 com o teor MEDIDO, e confirmar com nova análise.',
  dica: 'O manual do ABValuer pede diluição 1:100 para 20–45 %. A faixa 38–48 % é a da fonte (IN 13/2005); confira a norma vigente.',
  estacao: estacaoPadrao,
  requisitos: [{ ponto: 'padronizada', ensaio: 'teor alcoólico', descricao: 'Teor alcoólico válido após padronização' }],
  decisao: {
    pergunta: 'Liberar o lote para envase?',
    previsao: { pergunta: 'Se o teor medido estiver 49 % v/v, a cachaça…', opcoes: ['Pode ser envasada como cachaça', 'Precisa ser corrigida antes', 'Deve ser descartada'] },
    dados: (app) => [linhaDado(ultimo(app, 'descanso', 'teor alcoólico'), 'Antes'), linhaDado(ultimo(app, 'padronizada', 'teor alcoólico'), 'Depois')],
    opcoes: [
      { id: 'liberar', label: 'Liberar', aplicar: (app) => avaliarLiberacao(app, [38, 48]) },
      { id: 'reter', label: 'Reter e corrigir', aplicar: () => ({ aceita: false, texto: 'Lote retido: ajuste e meça de novo.', certo: null }) },
    ],
    justificativas: ['Teor medido com método válido dentro de 38–48 % v/v', 'Fiz a conta e não precisava medir', 'O alcoômetro marcou algo perto'],
  },
  montar(ctx) {
    const { app, lote, dados } = ctx;
    const V = lote.props.volumeL;
    const cel = new Celula({
      vasos: {
        agua: { nome: 'Água potável', cap: V * 1.2, vol: V * 1.0, props: { ...PROPS_AGUA, tempC: 22 } },
        tq: { nome: 'Tanque de padronização', cap: V * 2.2, vol: V, props: { ...lote.props }, agitador: true },
      },
      linhas: [{ id: 'A', de: 'agua', para: 'tq', bomba: true, valvulas: 1, vazao: 8, nome: 'Água → tanque (hidrômetro)' }],
    });
    return {
      celula: cel, layout: { vasos: { agua: { x: -1.8, z: 0, raio: 0.5, altura: 1.5 }, tq: { x: 1.4, z: 0, raio: 0.6, altura: 1.6 } } },
      pontos: [pontoVaso(cel, 'tq', 'padronizada', 'Cachaça no tanque de padronização')],
      extras: [{ obj: null, maquina: { id: 'alvo', nome: 'Especificação do lote', controles: () => [{ id: 'alvo', tipo: 'escolha', label: 'Teor-alvo (% v/v a 20 °C)', valor: String(dados.alvo ?? 40), opcoes: [38, 39, 40, 42, 44, 46, 48].map((x) => [String(x), `${x} %`]), enabled: true, acao: (x) => { dados.alvo = Number(x); } }], leituras: () => [{ label: 'Faixa da fonte', valor: '38–48 % v/v a 20 °C (IN 13/2005 citada; conferir vigência)', estado: 'info' }] } }],
      leiturasGerais: () => {
        const alvo = dados.alvo ?? 40;
        const m = ultimoValido(app, 'descanso', 'teor alcoólico');
        if (!m) return [{ label: 'Cálculo', valor: 'meça o teor após o descanso', estado: 'alerta' }];
        const ag = aguaParaDiluir(m.resultado.valor, V, alvo);
        return [{ label: `Água para ${alvo} % (C1 = ${m.resultado.valor} medido; V1 = ${round(V, 1)} L)`, valor: ag > 0 ? `${round(ag, 2)} L` : 'não adicionar água: o teor medido já está no alvo ou abaixo (água só reduz o teor)', estado: ag > 0 ? 'info' : 'alerta' }, { label: 'Água transferida', valor: `${round(cel.linhas.A.transferido, 2)} L`, estado: 'info' }];
      },
      camera: { alvo: { x: 0, y: 0.9, z: 0 }, raio: 6.5, theta: 0.4, phi: 1.05 },
      concluir: () => { const t = cel.vasos.tq; Object.assign(lote.props, t.props, { volumeL: t.vol }); return { ok: true }; },
    };
  },
};

export const etapaEnvaseCachaca = etapaEnvase({
  id: 'envase', titulo: 'Filtração e envase', unidadeL: 0.7, recipiente: 'garrafa',
  fonte: 'PRÁTICA cachaça (envase e rotulagem: todo produto destinado ao envase deve ser filtrado)',
  objetivo: 'Envasar o lote liberado. Volume da garrafa (700 mL) é escolha didática.',
  dica: 'A envasadora só liga se o lote foi liberado na etapa anterior.',
  liberado: (app) => app.decisoes.some((d) => d.lotId === app.lote.id && d.etapaId === 'padronizacao' && d.aceita),
});
