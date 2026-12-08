// Vinho – etapas finais: malolática, estabilização tartárica/filtração, maturação e análise final/engarrafamento.
import { Celula, PROPS_AGUA } from '../../sim/celula.js';
import { round } from '../../sim/chem.js';
import { estacaoPadrao, pontoVaso, dosagem, ultimo, ultimoValido, linhaDado, req } from '../comum.js';
import { etapaEnvase } from '../etapas.js';
import { barris, trocador } from '../../estacoes/maquinas.js';
import { aoAtualizar, grupo, tanque } from '../../render/kit.js';
import { BARRIS_VINHO, perfilVinho } from '../../sim/vinho_perfis.js';
import { corLiquido } from '../../sim/cores.js';

function avaliarVinho(app) {
  const av = ultimoValido(app, 'vinho-final', 'acidez volátil');
  const gl = ultimoValido(app, 'vinho-final', 'teor alcoólico');
  if (!av || !gl) return { aceita: false, texto: 'Faltam análises válidas.', certo: false };
  const alto = av.resultado.mg100 > 100; // critério didático de liberação
  if (!alto) app.lote.status = 'liberado';
  return { aceita: !alto, texto: `AV ${av.resultado.mg100} mg/100 mL; teor ${gl.resultado.valor} % v/v. ${alto ? 'AV elevada para o histórico do lote: reter e investigar (critério didático).' : 'Liberado.'}`, certo: !alto };
}

export const etapaMalolatica = {
  id: 'malolatica', titulo: 'Fermentação malolática (tinto)', local: 'cantina',
  objetivo: 'No tinto, compare a acidez titulável e o pH antes e depois da fermentação malolática. No branco e no rosé, siga para a estabilização.',
  dica: 'pH e acidez titulável são grandezas diferentes: a acidez cai bastante, o pH muda pouco. SO₂ alto inibe as bactérias.',
  estacao: estacaoPadrao,
  requisitos: [req('Acidez titulável e pH antes e depois (tinto)', (app) => {
    if (app.estado.opcoes.tipo !== 'tinto') return { ok: true };
    const ok = ['antes-mlf', 'depois-mlf'].every((p) => app.ensaiosDe({ ponto: p, tipo: 'acidez titulável' }).some((e) => e.resultado.valido) && app.ensaiosDe({ ponto: p, tipo: 'pH' }).some((e) => e.resultado.valido));
    return { ok };
  })],
  montar(ctx) {
    const { app, lote, dados, opcoes } = ctx;
    const tinto = opcoes.tipo === 'tinto';
    dados.mlf = { dias: 0, inoculado: false, sulfitado: false };
    const cel = new Celula({
      vasos: {
        pipa: {
          nome: 'Pipa', cap: lote.props.volumeL * 1.15, vol: lote.props.volumeL, props: { ...lote.props }, camisa: true, setpoint: 20,
          extra: {
            dosagens: tinto ? [
              dosagem({ id: 'bacterias', label: 'Inocular bactérias láticas (cultura comercial)', unidade: 'g', min: 0, max: 50, passo: 1, inicial: 1, aplicar: () => { dados.mlf.inoculado = true; app.registrar('Bactérias láticas inoculadas'); } }),
              dosagem({ id: 'so2', label: 'Sulfitar após a malolática (g/hL)', unidade: 'g/hL', min: 0, max: 20, passo: 1, inicial: 6, aplicar: (v, q) => { dados.mlf.sulfitado = true; v.props.so2mgL += q * 10 * 0.57; app.registrar(`Sulfitagem pós-malolática: ${q} g/hL`); } }),
            ] : [],
          },
        },
      },
      linhas: [],
    });
    const v = cel.vasos.pipa;
    return {
      celula: cel, layout: { vasos: { pipa: { x: 0, z: 0, raio: 0.6, altura: 1.3, conico: true } } },
      pontos: tinto ? [pontoVaso(cel, 'pipa', 'antes-mlf', 'Vinho antes da malolática'), pontoVaso(cel, 'pipa', 'depois-mlf', 'Vinho depois da malolática')] : [],
      tempo: tinto ? { titulo: 'Malolática', botoes: [24 * 3, 24 * 7] } : null,
      avancar(h) {
        dados.mlf.dias += h / 24;
        if (!tinto || !dados.mlf.inoculado || dados.mlf.sulfitado) return;
        const T = v.props.tempC; const inib = v.props.so2mgL > 60 ? 0.2 : 1;
        const k = (T >= 18 && T <= 22 ? 0.18 : 0.06) * inib;
        const conv = v.props.malico * (1 - Math.exp(-(k * h) / 24));
        v.props.malico -= conv;
        v.props.taMeqL -= (conv / 134.09) * 1000;
        v.props.pH += conv * 0.05;
        v.props.co2Ferm += conv * 0.33;
      },
      camera: { alvo: { x: 0, y: 1, z: 0 }, raio: 4, theta: 0.5, phi: 1.1 },
      concluir() {
        if (tinto && (!dados.mlf.inoculado || v.props.malico > 0.5)) return { ok: false, motivo: 'Malolática incompleta (acompanhe pela acidez).' };
        if (tinto && !dados.mlf.sulfitado) return { ok: false, motivo: 'Sulfite após a malolática.' };
        Object.assign(lote.props, v.props, { volumeL: v.vol });
        return { ok: true };
      },
    };
  },
};

export const etapaEstabilizacaoVinho = {
  id: 'estabilizacao', titulo: 'Clarificação, estabilização tartárica e filtração', local: 'cantina',
  objetivo: 'Resfriar o vinho a −3/−4 °C por 8–10 dias para precipitar bitartarato de potássio, trasfegar deixando a borra e filtrar.',
  dica: 'O atesto mantém o recipiente cheio e ajuda a prevenir oxidação e alteração acética.',
  estacao: estacaoPadrao,
  montar(ctx) {
    const { app, lote } = ctx;
    const st = { dias: 0, atesto: false };
    const cel = new Celula({
      vasos: {
        frio: { nome: 'Tanque de estabilização (camisa fria)', cap: lote.props.volumeL * 1.05, vol: lote.props.volumeL, props: { ...lote.props }, camisa: true, setpoint: -3.5 },
        limpo: { nome: 'Tanque de vinho filtrado', cap: lote.props.volumeL * 1.1, vol: 0, props: { ...PROPS_AGUA, tempC: 15 } },
      },
      linhas: [{ id: 'F', de: 'frio', para: 'limpo', bomba: true, valvulas: 2, vazao: 3, nome: 'Trasfega pelo filtro de placas' }],
    });
    const v = cel.vasos.frio;
    const filtro = trocador({ getAtivo: () => cel.linhas.F.vazaoAtual > 0, getTq: () => v.props.tempC, getTs: () => cel.vasos.limpo.props.tempC, maquina: 'filtro-placas', titulo: 'Filtro de placas' });
    filtro.position.set(0, 0, -1.1);
    return {
      celula: cel, layout: { vasos: { frio: { x: -1.8, z: 0, raio: 0.6, altura: 1.3 }, limpo: { x: 1.8, z: 0, raio: 0.6, altura: 1.3 } } },
      extras: [
        { obj: filtro, maquina: { id: 'filtro-placas', nome: 'Filtro de placas', controles: () => [], leituras: () => [{ label: 'Turbidez após filtro', valor: `${round(cel.vasos.limpo.props.turbidez, 1)} NTU`, estado: cel.vasos.limpo.props.turbidez <= 5 ? 'ok' : 'info' }] } },
        { obj: null, maquina: { id: 'atesto', nome: 'Atesto', controles: () => [{ id: 'atesto', tipo: 'botao', label: 'Completar o tanque com vinho igual (atesto)', enabled: !st.atesto, motivo: 'Feito.', acao: () => { st.atesto = true; app.registrar('Atesto feito'); } }], leituras: () => [{ label: 'Dias a frio', valor: round(st.dias, 1), estado: 'info' }, { label: 'Cristais de tartarato no fundo', valor: st.dias >= 8 ? 'precipitados' : 'formando', estado: 'info' }] } },
      ],
      pontos: [pontoVaso(cel, 'limpo', 'vinho-filtrado', 'Vinho filtrado')],
      tempo: { titulo: 'Estabilização a frio', botoes: [24, 24 * 4] },
      guiaEstabilizacao: () => st,
      avancar(h) { const frio = v.resfriando && v.setpoint <= -3; v.props.tempC += ((v.resfriando ? v.setpoint : 15) - v.props.tempC) * (1 - Math.exp(-h / 8)); if (frio && v.props.tempC < -2) { st.dias += h / 24; v.props.taMeqL -= 0.4 * (h / 24); v.props.turbidez = Math.max(1, v.props.turbidez * Math.exp(-h / 60)); } if (!st.atesto) v.props.avG100 += 0.0002 * (h / 24); },
      passo() { const l = cel.linhas.F; if (l.vazaoAtual > 0) cel.vasos.limpo.props.turbidez = Math.min(cel.vasos.limpo.props.turbidez, 1); },
      camera: { alvo: { x: 0, y: 0.9, z: 0 }, raio: 7.2, theta: 0.3, phi: 1.05 },
      concluir() {
        if (st.dias < 8) return { ok: false, motivo: `Estabilização a frio por 8–10 dias (feito: ${round(st.dias, 1)}).` };
        if (v.vol > 1) return { ok: false, motivo: 'Filtre/trasfegue o vinho.' };
        const l = cel.vasos.limpo; Object.assign(lote.props, l.props, { volumeL: l.vol, turbidez: 1 });
        return { ok: true };
      },
    };
  },
};

export const etapaMaturacaoVinho = {
  id: 'maturacao', titulo: 'Maturação em adega', local: 'adega',
  objetivo: 'Escolha o recipiente e o tempo de amadurecimento antes da análise final.',
  estacao: estacaoPadrao,
  montar(ctx) {
    const { app, lote, dados } = ctx;
    const st = (dados.mat ||= { meses: 0 });
    const opcoes = [[0, 'Sem espera'], [3, '3 meses'], [6, '6 meses'], [12, '12 meses']];
    const ler = () => perfilVinho({barril:st.barril || 'frances',...dados.perfilVinho});
    const salvar = (perfil) => { if (!st.definido) { dados.perfilVinho = perfilVinho(perfil); st.barril = dados.perfilVinho.barril; } };
    const adega = grupo('Recipientes de amadurecimento');
    const objTonel = barris({ n:3, getCor:() => BARRIS_VINHO[ler().barril].cor });
    const objInox = tanque({ nome:'Tanque de conservação em inox', raio:.70, altura:1.70, getNivel:() => .78, getCor:() => corLiquido(lote.props), chave:'inox' });
    adega.add(objTonel,objInox);
    aoAtualizar(adega,() => { objInox.visible = ler().barril === 'inox'; objTonel.visible = !objInox.visible; });
    const registrarTempo = (meses) => {
      const novosMeses = Math.max(0, meses - st.meses);
      st.meses += novosMeses;
      app.tSim += novosMeses * 720;
      lote.props.avG100 += (ler().barril === 'inox' ? .00015 : .0006) * novosMeses;
      lote.props.idadeMeses = st.meses;
      app.emitir('tempo');
    };
    return {
      ambiente: 'adega',
      extras: [{ obj: adega }],
      fluxoMaturacao: {
        recipiente3D: () => ler().barril === 'inox' ? objInox : objTonel,
        opcoes: opcoes.filter(([meses]) => meses >= st.meses),
        perfil: { ler, salvar, estilo:ctx.opcoes.tipo, campos:['barril','taca'] },
        definido: () => st.definido,
        confirmar(meses) {
          if (st.definido || !opcoes.some(([valor]) => valor === meses) || meses < st.meses) return;
          registrarTempo(meses);
          dados.perfilVinho = ler();
          st.definido = true;
        },
      },
      camera: { alvo: { x: 0, y: 0.9, z: 0 }, raio: 5, theta: 0.3, phi: 1.15 },
      concluir() {
        if (!st.definido && st.meses === 0) return { ok: false, motivo: 'Escolha a duração da maturação.' };
        st.definido = true;
        const recipiente = BARRIS_VINHO[ler().barril];
        dados.classe = st.meses ? `${round(st.meses, 1)} meses · ${recipiente.nome}` : 'Sem amadurecimento';
        dados.aromaVinho = st.meses ? recipiente.aroma : 'Perfil do vinho jovem';
        app.registrar(`Maturação: ${dados.classe}`);
        return { ok: true };
      },
    };
  },
};

export const etapaEnvaseVinho = etapaEnvase({
  id: 'envase', titulo: 'Análise final e engarrafamento', unidadeL: 0.75, recipiente: 'garrafa', vinho:true,
  objetivo: 'Medir teor alcoólico e acidez volátil do vinho pronto, decidir liberar ou reter, e engarrafar o lote liberado.',
  dica: 'Compare a acidez volátil com o histórico do lote. Uma elevação pode indicar alteração acética.',
  pontoId: 'vinho-final', pontoLabel: 'Vinho pronto (pulmão)',
  requisitos: [{ ponto: 'vinho-final', ensaio: 'teor alcoólico', descricao: 'Teor alcoólico válido' }, { ponto: 'vinho-final', ensaio: 'acidez volátil', descricao: 'Acidez volátil válida' }],
  decisao: {
    pergunta: 'Liberar o vinho para engarrafar?',
    previsao: { pergunta: 'Se o vinho ficou sem atesto, a acidez volátil tende a…', opcoes: ['Subir', 'Cair', 'Não mudar'] },
    dados: (app) => [linhaDado(ultimo(app, 'vinho-pipa', 'teor alcoólico'), 'Na pipa'), linhaDado(ultimo(app, 'vinho-final', 'teor alcoólico'), 'Final'), linhaDado(ultimo(app, 'vinho-final', 'acidez volátil'), 'AV final'), `Maturação: ${app.estado.dados.classe ?? '—'}`],
    opcoes: [{ id: 'liberar', label: 'Liberar', aplicar: (app) => avaliarVinho(app) }, { id: 'reter', label: 'Reter (investigar alteração)', aplicar: () => ({ aceita: false, texto: 'Lote retido.', certo: null }) }],
    justificativas: ['Teor e acidez volátil medidos com métodos válidos, coerentes com o histórico do lote', 'O vinho estava bonito', 'Já tinha passado o tempo'],
  },
  liberado: (app) => app.decisoes.some((d) => d.lotId === app.lote.id && d.etapaId === 'envase' && d.aceita),
});
