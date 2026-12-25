// Cachaça – etapas iniciais: canavial, colheita/recebimento e moagem.
import { Celula, PROPS_AGUA } from '../../sim/celula.js';
import { round, clamp, RENDIMENTO_CANA } from '../../sim/chem.js';
import { CORES } from '../../sim/cores.js';
import { controlesVaso, leiturasVaso } from '../../estacoes/celula3d.js';
import { estacaoPadrao, pontoVaso, ponto, ultimoValido, ultimo, linhaDado, req, fmtH } from '../comum.js';
import { canavial } from '../../estacoes/campo.js';
import { moenda, balanca } from '../../estacoes/maquinas.js';

export const VARIEDADES = {
  precoce: { nome: 'RB 76-5418 (precoce: maio–junho)', pico: 40 },
  media: { nome: 'RB 867515 (média: julho–setembro)', pico: 100 },
  tardia: { nome: 'RB 72-454 (tardia: outubro–novembro)', pico: 170 },
};
const OFFSETS = [-0.6, 0.4, -1.4]; // diferença entre talhões (didático)
const MESES = ['maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const dataCampo = (d) => `${MESES[Math.min(7, Math.floor(d / 30))]} (dia ${Math.round(d)} da safra)`;

/** °Brix real do caldo no campo (didático: curva de maturação até o pico da variedade). */
export function brixCampo(dias, variedade, talhao) {
  const pico = VARIEDADES[variedade].pico;
  const m = 1 / (1 + Math.exp(-(dias - (pico - 35)) / 12));
  const pos = dias > pico + 45 ? (dias - pico - 45) * 0.02 : 0;
  return round(13 + 7.4 * m + OFFSETS[talhao] - pos, 2);
}

function cortar(app, i, queima) {
  const d = app.estado.dados;
  const v = app.estado.opcoes.variedade;
  const real = brixCampo(d.dias, v, i);
  const med = ultimoValido(app, `talhao-${i}`, 'brix');
  d.talhao = i; d.queima = queima; d.cortado = true; d.brixCorte = real;
  let texto = `Talhão ${i + 1} cortado com °Brix real de ${real}.`;
  const certo = real >= 19 && real <= 20.6 && !queima && !!med;
  if (!med) texto += ' Você não tinha leitura válida deste talhão.';
  if (real < 19) texto += ' Abaixo do corte ideal: menos açúcar → menos álcool por tonelada.';
  if (queima) texto += ' A queima destrói a cera dos colmos e facilita o ataque de microrganismos, aumentando a contaminação.';
  return { aceita: true, texto, certo };
}

export const etapaCanavial = {
  id: 'canavial', titulo: 'Canavial', local: 'campo', fonte: 'aula 2 cachaça p.14–16; PRÁTICA cachaça item 2.1',
  objetivo: 'Escolher a variedade e decidir quando e qual talhão cortar pelo °Brix do caldo no campo (corte ideal 19–20 °Brix).',
  dica: 'Colete caldo dos três talhões, leia o °Brix no refratômetro (laboratório) e só então decida.',
  estacao: estacaoPadrao,
  requisitos: [req('°Brix válido dos 3 talhões na data atual', (app) => {
    const d = app.estado.dados;
    const ok = [0, 1, 2].every((i) => app.ensaiosDe({ ponto: `talhao-${i}`, tipo: 'brix' }).some((e) => e.resultado.valido && e.t >= (d.ultimaVisita ?? 0)));
    return { ok, texto: ok ? 'ok' : 'leia o caldo dos talhões 1, 2 e 3 após o último avanço de tempo' };
  })],
  decisao: {
    pergunta: 'O que fazer com o canavial?',
    previsao: { pergunta: 'Se você esperar mais 15 dias, o que espera do °Brix do talhão de maior leitura?', opcoes: ['Sobe', 'Fica praticamente igual', 'Cai'] },
    dados: (app) => [0, 1, 2].map((i) => linhaDado(ultimo(app, `talhao-${i}`, 'brix'), `Talhão ${i + 1}`)).concat([`Data: ${dataCampo(app.estado.dados.dias ?? 0)} · variedade ${VARIEDADES[app.estado.opcoes.variedade].nome}`]),
    opcoes: [0, 1, 2].map((i) => ({ id: `cortar-${i}`, label: `Cortar o talhão ${i + 1} (sem queimar)`, aplicar: (app) => cortar(app, i, false) })).concat([
      { id: 'cortar-queima', label: 'Queimar o talhão de maior °Brix e cortar', aplicar: (app) => { const d = app.estado.dados; const best = [0, 1, 2].sort((a, b) => brixCampo(d.dias, app.estado.opcoes.variedade, b) - brixCampo(d.dias, app.estado.opcoes.variedade, a))[0]; return cortar(app, best, true); } },
      { id: 'esperar', label: 'Aguardar 15 dias e medir de novo', aplicar: (app) => { app.estado.dados.dias += 15; app.estado.dados.ultimaVisita = app.tSim + 0.001; app.tSim += 360; return { aceita: false, texto: `Passaram-se 15 dias (${dataCampo(app.estado.dados.dias)}). As leituras anteriores ficaram velhas: colete de novo.`, certo: null }; } },
    ]),
    justificativas: ['O talhão escolhido estava na faixa de corte ideal (19–20 °Brix) com leitura válida', 'Escolhi pela cor das folhas', 'Os talhões ainda estavam abaixo de 19 °Brix', 'Escolhi o maior °Brix mesmo com leitura problemática'],
  },
  montar(ctx) {
    const { app, dados, opcoes } = ctx;
    dados.dias ??= 60; dados.ultimaVisita ??= 0;
    const obj = canavial({ getMaturacao: (i) => clamp((brixCampo(dados.dias, opcoes.variedade, i) - 13) / 7.4, 0, 1), getCortado: (i) => dados.talhao === i && dados.cortado, getQueimada: (i) => dados.talhao === i && dados.queima, getVariedade: () => opcoes.variedade });
    const maq = {
      id: 'campo', nome: 'Canavial (talhões 1–3)',
      controles: () => [{ id: 'var', tipo: 'escolha', label: 'Variedade plantada', valor: opcoes.variedade, opcoes: Object.entries(VARIEDADES).map(([k, v]) => [k, v.nome]), enabled: !app.ensaiosDe({ tipo: 'brix' }).length, motivo: 'Variedade fixada após as primeiras medições.', acao: (x) => { opcoes.variedade = x; app.registrar(`Variedade: ${VARIEDADES[x].nome}`); } }],
      leituras: () => [{ label: 'Data', valor: dataCampo(dados.dias), estado: 'info' }, { label: '°Brix alvo no corte', valor: '19 a 20 °Brix (refratômetro de campo)', estado: 'info' }],
    };
    return {
      ambiente: 'campo',
      extras: [{ obj, maquina: maq }],
      pontos: [0, 1, 2].map((i) => ponto(`talhao-${i}`, `Caldo de colmos do talhão ${i + 1}`, () => ({ ...PROPS_AGUA, brix: brixCampo(dados.dias, opcoes.variedade, i), pH: 5.5, taMeqL: 18, naoFermentaveisGL: 28, tempC: 26, cor: CORES.caldoCana, o2mgL: 0, turbidez: 30 }), { volumeML: 50, obj: obj.getObjectByName(`Talhão ${i + 1}`) })),
      tempo: { titulo: 'Avançar no calendário', botoes: [24 * 7, 24 * 15] },
      avancar(h) { dados.dias += h / 24; dados.ultimaVisita = app.tSim + h + 0.001; },
      camera: { alvo: { x: 0, y: 1.2, z: 0.4 }, raio: 19.5, theta: 0.16, phi: 1.05 },
      concluir: () => (dados.talhao != null ? { ok: true } : { ok: false, motivo: 'Decida qual talhão cortar.' }),
    };
  },
};

export const etapaRecebimento = {
  id: 'recebimento', titulo: 'Colheita e recebimento', local: 'pátio', fonte: 'PRÁTICA cachaça 2.1–2.2; aula 2 p.22',
  objetivo: 'Cortar a quantidade de um dia de moagem, limpar a cana (sem palha e terra) e pesar. Moer em até 24 h após o corte.',
  dica: 'Pese a carga e faça a moagem em até 24 horas após o corte.',
  estacao: estacaoPadrao,
  montar(ctx) {
    const { app, lote, dados } = ctx;
    const r = (dados.receb ||= { kg: 0, limpa: false, pesado: false, tCorte: app.tSim, queima: !!dados.queima });
    const obj = balanca({ getKg: () => r.kg, carga: 'cana' });
    const maq = {
      id: 'balanca', nome: 'Balança de plataforma',
      controles: () => [
        { id: 'carga', tipo: 'escolha', label: 'Carga cortada para 1 dia de moagem', valor: String(r.kg || 0), opcoes: [['0', '—'], ['500', '500 kg'], ['1000', '1000 kg'], ['1500', '1500 kg']], enabled: !r.pesado, motivo: 'Já pesado.', acao: (x) => { r.kg = Number(x); } },
        { id: 'limpar', tipo: 'botao', label: 'Retirar palha e terra dos colmos', enabled: r.kg > 0 && !r.limpa, motivo: r.limpa ? 'Já limpa.' : 'Sem carga.', acao: () => { r.limpa = true; app.registrar('Cana limpa: palha e terra retiradas.'); } },
        { id: 'pesar', tipo: 'botao', label: 'Pesar e registrar', enabled: r.kg > 0 && !r.pesado, motivo: 'Sem carga.', acao: () => { r.pesado = true; app.registrar(`Pesagem: ${r.kg} kg de cana.`); } },
      ],
      leituras: () => [{ label: 'Massa', valor: `${r.kg} kg`, estado: 'info' }, { label: 'Tempo desde o corte', valor: fmtH(app.tSim - r.tCorte), estado: app.tSim - r.tCorte > 24 ? 'erro' : 'ok' }, { label: 'Caldo esperado', valor: `${round((r.kg / 1000) * RENDIMENTO_CANA.litrosCaldoPorT, 0)} L (600 L/t)`, estado: 'info' }],
    };
    return {
      extras: [{ obj, maquina: maq }],
      tempo: { titulo: 'Espera no pátio', botoes: [6, 12] },
      avancar() {},
      camera: { alvo: { x: 0, y: 0.6, z: 0 }, raio: 4.5, theta: 0.5, phi: 1.1 },
      concluir: () => {
        if (!r.pesado) return { ok: false, motivo: 'Pese a carga.' };
        const horas = app.tSim - r.tCorte;
        lote.props.massaKg = r.kg;
        lote.props.contaminacao = (dados.queima ? 0.25 : 0) + (r.limpa ? 0 : 0.15) + (horas > 24 ? 0.2 : 0);
        lote.props.turbidez = r.limpa ? 55 : 85;
        lote.props.brix = (dados.brixCorte ?? 19) - (horas > 24 ? 1.2 : 0);
        if (horas > 24) app.registrar('Cana moída depois de 24 h: perda de açúcar e mais contaminação.', 'alerta');
        return { ok: true };
      },
    };
  },
};

export const etapaMoagemCana = {
  id: 'moagem', titulo: 'Moagem', local: 'engenho', fonte: 'aula 2 p.18–23; PRÁTICA cachaça 2.2',
  objetivo: 'Moer a cana na moenda de 3 rolos e recolher o caldo na caixa (≈600 L de caldo por tonelada).',
  dica: 'Ligue a moenda, depois alimente. Os rolos só giram com o motor ligado; o caldo só escorre com cana entrando.',
  estacao: estacaoPadrao,
  montar(ctx) {
    const { app, lote } = ctx;
    const st = { ligada: false, alimentando: false, kgRest: lote.props.massaKg };
    const cel = new Celula({ vasos: { caixa: { nome: 'Caixa de caldo', cap: Math.max(100, lote.props.massaKg * 0.65), vol: 0, props: { ...PROPS_AGUA, ...lote.props, cor: CORES.caldoCana, volumeL: 0, o2mgL: 6, tempC: 26 }, aberto: true } }, linhas: [] });
    const obj = moenda({ getLigada: () => st.ligada, getAlimentando: () => st.alimentando && st.kgRest > 0, getNivel: () => cel.nivel('caixa'), getCor: () => 0xb9b04a });
    obj.position.set(-1.8, 0, 0);
    const maq = {
      id: 'moenda', nome: 'Moenda de 3 rolos',
      controles: () => [
        { id: 'motor', tipo: 'toggle', label: 'Motor da moenda', valor: st.ligada, enabled: true, acao: (x) => { st.ligada = x; app.registrar(`Moenda ${x ? 'ligada' : 'desligada'}`); } },
        { id: 'alim', tipo: 'toggle', label: 'Alimentar colmos na mesa', valor: st.alimentando, enabled: st.ligada, motivo: 'Ligue a moenda antes de alimentar (os rolos estão parados).', acao: (x) => { st.alimentando = x; } },
      ],
      leituras: () => [{ label: 'Cana a moer', valor: `${round(st.kgRest, 0)} kg`, estado: 'info' }, { label: 'Rolos', valor: st.ligada ? 'girando' : 'parados', estado: st.ligada ? 'ok' : 'info' }],
    };
    const coletor = obj.getObjectByName('Recipiente coletor de caldo');
    return {
      celula: cel, layout: { vasos: { caixa: { oculto: true } } },
      extras: [{ obj, maquina: maq }, { maquina: {
        id: 'vaso:caixa', nome: 'Caixa de caldo', tipo: 'vaso', obj: coletor,
        controles: () => controlesVaso(cel, 'caixa', app),
        leituras: () => leiturasVaso(cel, 'caixa'),
      } }],
      aposMontar() { this.objsCelula.caixa = coletor; },
      pontos: [pontoVaso(cel, 'caixa', 'caldo-bruto', 'Caldo bruto (caixa da moenda)')],
      camera: { alvo: { x: -1.45, y: 0.9, z: 0.32 }, raio: 5.6, theta: 0.6, phi: 1.1 },
      ativo: () => st.ligada,
      guia: () => ({ kgRest: st.kgRest }),
      passo(dtMin) {
        if (!(st.ligada && st.alimentando && st.kgRest > 0)) return;
        const kg = Math.min(st.kgRest, 25 * dtMin);
        st.kgRest -= kg;
        cel.vasos.caixa.vol = Math.min(cel.vasos.caixa.cap, cel.vasos.caixa.vol + kg * 0.6);
      },
      concluir: () => {
        if (st.kgRest > 1) return { ok: false, motivo: `Ainda há ${round(st.kgRest, 0)} kg de cana.` };
        if (st.ligada) return { ok: false, motivo: 'Desligue a moenda.' };
        Object.assign(lote.props, cel.vasos.caixa.props, { volumeL: cel.vasos.caixa.vol, massaKg: 0 });
        return { ok: true };
      },
    };
  },
};
