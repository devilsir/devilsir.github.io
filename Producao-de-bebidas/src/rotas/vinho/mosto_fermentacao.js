// Vinho – etapas intermediárias: sulfitagem/chaptalização, fermentação aberta e descuba/fermentação na pipa.
import { Celula, PROPS_AGUA } from '../../sim/celula.js';
import { round, chaptalizacao, acucarGLPorBrix, brixPorAcucarGL } from '../../sim/chem.js';
import { CORES, corLiquido } from '../../sim/cores.js';
import { estacaoPadrao, pontoVaso, dosagem, ultimo, ultimoValido, linhaDado, req, fermentarVaso } from '../comum.js';
import { etapaFermentacao } from '../etapas.js';
import { prensa } from '../../estacoes/maquinas.js';
import { PERFIS_FERMENTACAO } from '../../sim/process.js';

function avaliarCorrecao(app) {
  const v = app.estacao.celula.vasos.cuba.props;
  const d = app.estado.dados;
  const m0 = ultimoValido(app, 'mosto', 'brix');
  const c = m0 ? chaptalizacao(m0.resultado.valor, 11) : null;
  const esperado = c && !c.foraDaTabela ? (c.kg100L * app.estacao.celula.vasos.cuba.vol) / 100 : 0;
  const so2ok = d.so2GhL >= 6 && d.so2GhL <= 10;
  const acucarOk = Math.abs(d.acucarKg - esperado) <= Math.max(0.3, esperado * 0.15);
  return { aceita: true, texto: `Açúcar adicionado ${round(d.acucarKg, 2)} kg (pela tabela, para 11 °GL: ${round(esperado, 2)} kg). SO₂: ${d.so2GhL} g/hL. °Brix real do mosto: ${round(v.brix, 1)}.`, certo: so2ok && acucarOk };
}

function avaliarAberta(app) {
  const d = app.estado.dados;
  const tipo = app.estado.opcoes.tipo;
  const dias = d.diasAberta ?? 0;
  // O relógio soma intervalos fracionários. Ignore a imprecisão nos limites.
  const diasAvaliados = round(dias, 9);
  const ok = tipo === 'tinto' ? diasAvaliados >= 3 && diasAvaliados <= 5.5 : tipo === 'rose' ? diasAvaliados <= 1 : diasAvaliados <= 2.5;
  return { aceita: true, texto: `Fase aberta: ${round(dias, 1)} dias, ${d.remontagens ?? 0} remontagens. No guia: tinto 3–5 dias, branco até 2 dias, rosé até 24 horas de contato com o bagaço.`, certo: ok };
}

export const etapaCorrecaoVinho = {
  id: 'correcao', titulo: 'Sulfitagem e chaptalização', local: 'cantina',
  objetivo: 'Medir o °Brix do mosto, decidir a correção de açúcar pela tabela de chaptalização (antes do fermento) e sulfitar (metabissulfito 6–10 g/hL).',
  dica: 'Use o °Brix medido e o volume do lote para calcular a correção na tabela.',
  estacao: estacaoPadrao,
  requisitos: [{ ponto: 'mosto-corrigido', ensaio: 'brix', descricao: '°Brix válido do mosto após a correção' }, { ponto: 'mosto-corrigido', ensaio: 'pH', descricao: 'pH válido do mosto' }, { ponto: 'mosto-corrigido', ensaio: 'acidez titulável', descricao: 'Acidez titulável válida do mosto' }],
  decisao: {
    pergunta: 'O mosto está pronto para o fermento?',
    previsao: { pergunta: 'Adicionar açúcar ao mosto muda principalmente…', opcoes: ['O álcool provável', 'O pH', 'A cor'] },
    dados: (app) => [linhaDado(ultimo(app, 'mosto', 'brix'), 'Antes'), linhaDado(ultimo(app, 'mosto-corrigido', 'brix'), 'Depois'), linhaDado(ultimo(app, 'mosto-corrigido', 'pH')), linhaDado(ultimo(app, 'mosto-corrigido', 'acidez titulável')), `Açúcar adicionado: ${round(app.estado.dados.acucarKg ?? 0, 2)} kg · metabissulfito: ${round(app.estado.dados.so2GhL ?? 0, 1)} g/hL`],
    opcoes: [{ id: 'pronto', label: 'Pronto: inocular', aplicar: (app) => avaliarCorrecao(app) }, { id: 'ajustar', label: 'Ajustar mais', aplicar: () => ({ aceita: false, texto: 'Continue.', certo: null }) }],
    justificativas: ['A correção seguiu a tabela com o °Brix medido e o SO₂ está em 6–10 g/hL', 'Coloquei açúcar “a olho”', 'A acidez estava alta'],
  },
  montar(ctx) {
    const { app, lote, dados } = ctx;
    dados.acucarKg ??= 0; dados.so2GhL ??= 0;
    const cel = new Celula({
      vasos: {
        cuba: {
          nome: lote.props.comBagaco ? 'Cuba (mosto + bagaço)' : 'Tanque de mosto', cap: lote.props.volumeL * 1.5, vol: lote.props.volumeL, props: { ...lote.props }, aberto: true, agitador: true,
          extra: {
            dosagens: [
              dosagem({ id: 'acucar', label: 'Açúcar (sacarose) dissolvido em mosto', unidade: 'kg', min: 0, max: 30, passo: 0.1, inicial: 0, aplicar: (v, q) => { dados.acucarKg += q; const gL = acucarGLPorBrix(v.props.brix) + (q * 1000) / v.vol; v.props.brix = brixPorAcucarGL(gL); app.registrar(`Chaptalização: +${q} kg de açúcar`); } }),
              dosagem({ id: 'so2', label: 'Metabissulfito (g por hL)', unidade: 'g/hL', min: 0, max: 30, passo: 1, inicial: 8, aplicar: (v, q) => { dados.so2GhL += q; v.props.so2mgL += q * 10 * 0.57; v.props.contaminacao = Math.max(0, v.props.contaminacao - q * 0.01); app.registrar(`Sulfitagem: ${q} g/hL (${round(q * (v.vol / 100), 1)} g no lote)`); } }),
            ],
          },
        },
      },
      linhas: [],
    });
    return {
      celula: cel, layout: { vasos: { cuba: { x: 0, z: 0, raio: 0.7, altura: 1.2, sacoDosagemX: -0.79 } } },
      pontos: [pontoVaso(cel, 'cuba', 'mosto', 'Mosto antes da correção'), pontoVaso(cel, 'cuba', 'mosto-corrigido', 'Mosto corrigido')],
      leiturasGerais: () => {
        const b = ultimoValido(app, 'mosto', 'brix');
        if (!b) return [{ label: 'Tabela de chaptalização', valor: 'meça o °Brix do mosto', estado: 'alerta' }];
        const c11 = chaptalizacao(b.resultado.valor, 11); const c12 = chaptalizacao(b.resultado.valor, 12);
        const V = cel.vasos.cuba.vol;
        if (c11.foraDaTabela && c11.kg100L == null) return [{ label: 'Tabela', valor: `°Brix ${b.resultado.valor} abaixo da tabela (mín. 10,8)`, estado: 'alerta' }];
        return [{ label: `Álcool provável (°Brix ${b.resultado.valor})`, valor: `${round(c11.alcoolProvavel, 1)} °GL`, estado: 'info' }, { label: `Açúcar para 11 °GL (${round(V, 0)} L)`, valor: `${round(c11.kg100L, 1)} kg/100 L → ${round((c11.kg100L * V) / 100, 2)} kg`, estado: 'info' }, { label: 'Açúcar para 12 °GL', valor: `${round(c12.kg100L, 1)} kg/100 L → ${round((c12.kg100L * V) / 100, 2)} kg`, estado: 'info' }];
      },
      camera: { alvo: { x: -0.55, y: 0.9, z: 0 }, raio: 4.65, theta: 0.42, phi: 1.1 },
      concluir() { const v = cel.vasos.cuba; Object.assign(lote.props, v.props, { volumeL: v.vol }); return { ok: true }; },
    };
  },
};

export const etapaFermentacaoVinho = etapaFermentacao({
  id: 'fermentacao', titulo: 'Fermentação alcoólica (aberta)', perfil: 'vinho', aberto: true, nomeVaso: 'Cuba de fermentação', setpoint: 23, tempos: [12, 24],
  inoculo: { nome: 'levedura enológica', label: 'Levedura reidratada (25 g por 100 kg de uva)', inicial: (lote) => Math.max(5, Math.round(((lote.props.volumeL / 0.78) * 25) / 100)) },
  objetivo: 'Inocular, manter 20–25 °C e, no tinto/rosé, fazer remontagens (bombear o mosto sobre o “chapéu” de bagaço) para extrair cor e taninos. Acompanhar a densidade.',
  dica: 'Na fase tumultuosa a temperatura sobe, sai CO₂ e a densidade cai. A cor do tinto vem da casca: sem remontagem, extrai pouco.',
  ponto: { id: 'fermentando', label: 'Vinho em fermentação' },
  maquinaExtra: (ctx, v) => (ctx.lote.props.comBagaco ? { id: 'remontagem', nome: 'Remontagem do chapéu de bagaço', controles: () => [{ id: 'remontar', tipo: 'botao', label: 'Remontar (bombear o mosto do fundo sobre o chapéu)', enabled: v.vol > 0, acao: () => { ctx.dados.remontagens = (ctx.dados.remontagens ?? 0) + 1; ctx.dados.ultimaRemontagem = ctx.app.tSim; ctx.app.registrar('Remontagem'); } }], leituras: () => [{ label: 'Remontagens', valor: ctx.dados.remontagens ?? 0, estado: 'info' }, { label: 'Cor extraída (aparência)', valor: (ctx.dados.extracao ?? 0) > 0.7 ? 'vermelho-escuro' : (ctx.dados.extracao ?? 0) > 0.38 ? 'rubi claro' : (ctx.dados.extracao ?? 0) > 0.05 ? 'rosado' : 'quase incolor', estado: 'info' }] } : null),
  aoAvancar: (ctx, v, h) => {
    const d = ctx.dados; d.diasAberta = (d.diasAberta ?? 0) + h / 24;
    if (!ctx.lote.props.comBagaco) { v.props.cor = CORES.mostoBranco; return; }
    const recente = d.ultimaRemontagem != null && ctx.app.tSim - d.ultimaRemontagem < 12;
    d.extracao = Math.min(1, (d.extracao ?? 0) + (h / 24) * (recente ? 0.32 : 0.08));
    const x = d.extracao;
    v.props.cor = x > 0.6 ? CORES.vinhoTinto : x > 0.38 ? '#9a2a44' : x > 0.04 ? CORES.rose : CORES.mostoBranco;
  },
  requisitos: [req('≥ 3 leituras de densidade com ≥ 6 h de intervalo', (app) => { const ts = app.ensaiosDe({ ponto: 'fermentando', tipo: 'densidade' }).filter((e) => e.resultado.valido).map((e) => e.t).sort((x, y) => x - y); let n = 0; let ult = -1e9; for (const t of ts) if (t - ult >= 6) { n++; ult = t; } return { ok: n >= 3 }; })],
  decisao: {
    pergunta: 'Encerrar a fase aberta (descubar/trasfegar)?',
    previsao: { pergunta: 'No tinto, se a maceração durar só algumas horas, o vinho fica…', opcoes: ['Mais claro (rosé)', 'Mais escuro', 'Igual'] },
    dados: (app) => app.ensaiosDe({ ponto: 'fermentando' }).slice(-6).map((e) => linhaDado(e)).concat([`Dias de maceração/fermentação aberta: ${round(app.estado.dados.diasAberta ?? 0, 1)} · remontagens: ${app.estado.dados.remontagens ?? 0}`]),
    opcoes: [{ id: 'descubar', label: 'Encerrar a fase aberta', aplicar: (app) => avaliarAberta(app) }, { id: 'continuar', label: 'Continuar', aplicar: () => ({ aceita: false, texto: 'Fermentação aberta continua.', certo: null }) }],
    justificativas: ['A densidade caiu e a duração da fase aberta foi adequada ao estilo do vinho', 'A espuma parou', 'Quis acelerar'],
  },
});

export const etapaDescuba = {
  id: 'descuba', titulo: 'Descuba/prensagem ou trasfega + fermentação na pipa', local: 'cantina',
  objetivo: 'Tinto/rosé: separar o vinho do bagaço e prensar o bagaço. Branco: trasfegar para a pipa. Na pipa fechada com suspiro (airlock), terminar a fermentação até a densidade estabilizar e medir o teor alcoólico.',
  dica: 'Deixe ~10 cm livres na pipa por causa da espuma. O teor alcoólico: ABValuer 1:10 ou picnometria após destilação (o refratômetro não serve em vinho pronto).',
  estacao: estacaoPadrao,
  requisitos: [{ ponto: 'vinho-pipa', ensaio: 'teor alcoólico', descricao: 'Teor alcoólico válido do vinho na pipa' }, req('2 densidades iguais com ≥ 2 dias de intervalo', (app) => { const es = app.ensaiosDe({ ponto: 'vinho-pipa', tipo: 'densidade' }).filter((e) => e.resultado.valido); const ok = es.length >= 2 && Math.abs(es.at(-1).resultado.valor - es.at(-2).resultado.valor) <= 1 && es.at(-1).t - es.at(-2).t >= 47; return { ok }; })],
  montar(ctx) {
    const { app, lote, dados, opcoes } = ctx;
    const comPrensa = opcoes.tipo !== 'branco';
    const volumeMosto = lote.props.volumeL;
    const rendimentoPrensa = 0.4;
    const volumePrensa = comPrensa ? (lote.props.bagacoKg ?? 0) * rendimentoPrensa : 0;
    const capacidadePipa = Math.max(volumeMosto * 1.15, (volumeMosto + volumePrensa) / 0.94);
    const st = { extraido: 0, prensando: false };
    const cursoPrensa = () => volumePrensa > 0 ? st.extraido / volumePrensa : 0;
    const cel = new Celula({
      vasos: {
        cuba: { nome: 'Cuba', cap: volumeMosto * 1.3, vol: volumeMosto, props: { ...lote.props }, aberto: true },
        pipa: { nome: 'Pipa com suspiro', cap: capacidadePipa, vol: 0, props: { ...PROPS_AGUA, tempC: 20 }, camisa: true, setpoint: 20 },
      },
      linhas: [{ id: 'D', de: 'cuba', para: 'pipa', bomba: true, valvulas: 1, vazao: 4, nome: comPrensa ? 'Descuba (vinho-flor) → pipa' : 'Trasfega → pipa' }],
    });
    const pipa = cel.vasos.pipa;
    const pr = prensa({ getCurso: cursoPrensa, getAtiva: () => st.prensando, getCor: () => corLiquido(lote.props) });
    pr.position.set(0, 0, -1.8);
    const controlePrensa = {
      id: 'prensa', nome: 'Prensa do bagaço (vinho de prensa)',
      controles: () => [{
        id: 'prensar', tipo: 'toggle', label: 'Prensar bagaço', valor: st.prensando,
        enabled: cel.vasos.cuba.vol < 1 && st.extraido < volumePrensa,
        motivo: cel.vasos.cuba.vol >= 1 ? 'Escorra primeiro o vinho-flor da cuba.' : 'Sem bagaço para prensar.',
        acao: (ligada) => { st.prensando = ligada; },
      }],
      leituras: () => [{ label: 'Curso', valor: `${Math.round(cursoPrensa() * 100)} %`, estado: 'info' }],
    };
    return {
      celula: cel, layout: { vasos: { cuba: { x: -2, z: 0, raio: 0.7, altura: 1.2 }, pipa: { x: 2, z: 0, raio: 0.6, altura: 1.3, conico: true, suspiro: true } } },
      extras: comPrensa ? [{ obj: pr, maquina: controlePrensa }] : [],
      pontos: [pontoVaso(cel, 'pipa', 'vinho-pipa', 'Vinho na pipa')],
      tempo: { titulo: 'Fermentação na pipa', botoes: [24, 48] },
      avancar(h) { if (pipa.vol > 0) { fermentarVaso(pipa, h, PERFIS_FERMENTACAO.vinho, { tempAmb: 20 }); pipa.props.turbidez = Math.max(8, pipa.props.turbidez * Math.exp(-h / 120)); } },
      ativo: () => st.prensando,
      passo(dtMin) {
        if (!st.prensando) return;
        const proximoVolume = Math.min(volumePrensa, st.extraido + dtMin * 0.5);
        pipa.vol += proximoVolume - st.extraido;
        pipa.props.turbidez += 0.5;
        st.extraido = proximoVolume;
        if (st.extraido === volumePrensa) st.prensando = false;
      },
      camera: { alvo: { x: 0, y: 0.95, z: 0 }, raio: 7.8, theta: 0.28, phi: 1.05 },
      concluir() {
        if (cel.vasos.cuba.vol > 1) return { ok: false, motivo: 'Transfira o vinho para a pipa.' };
        if (pipa.vol > pipa.cap * 0.95) return { ok: false, motivo: 'Pipa cheia demais: deixe espaço para a espuma.' };
        if (st.prensando) return { ok: false, motivo: 'Desligue a prensa.' };
        Object.assign(lote.props, pipa.props, { volumeL: pipa.vol, bagacoKg: 0, comBagaco: false });
        dados.glMedido = ultimoValido(app, 'vinho-pipa', 'teor alcoólico')?.resultado.valor;
        return { ok: true };
      },
    };
  },
};
