// Refrigerante – etapas finais: desaeração da água, mistura 5:1, carbonatação e controle/envase.
import { Celula, PROPS_AGUA } from '../../sim/celula.js';
import { round, bebidaBrixPorXarope, volumesCO2 } from '../../sim/chem.js';
import { passoCarbonatacao, volumesTotais } from '../../sim/process.js';
import { corLiquido } from '../../sim/cores.js';
import { estacaoPadrao, pontoVaso, ponto, ultimo, ultimoValido, linhaDado } from '../comum.js';
import { etapaEnvase } from '../etapas.js';
import { carbonatador } from '../../estacoes/maquinas.js';
import { ESPEC } from './xaroparia.js';

export function avaliarRefri(app) {
  const p = app.estacao.celula.vasos.pulmao.props;
  const b = ultimoValido(app, 'bebida-pronta', 'brix');
  const a = ultimoValido(app, 'bebida-pronta', 'acidez titulável');
  const c = ultimoValido(app, 'bebida-pronta', 'CO2');
  const real = { brix: p.brix, acidez: p.taMeqL, co2: volumesTotais(p) };
  const dentro = (x, [lo, hi]) => x >= lo && x <= hi;
  const realOk = Math.abs(real.brix - ESPEC.brixBebida) <= ESPEC.tolBrix && dentro(real.acidez, ESPEC.acidez) && dentro(real.co2, ESPEC.co2);
  const medOk = b && a && c && Math.abs(b.resultado.valor - ESPEC.brixBebida) <= ESPEC.tolBrix && dentro(a.resultado.valor, ESPEC.acidez) && dentro(c.resultado.valor, ESPEC.co2);
  if (medOk) app.lote.status = 'liberado';
  let t = `Medido: ${b?.resultado.valor ?? '—'} °Brix, ${a?.resultado.valor ?? '—'} meq/L, ${c?.resultado.valor ?? '—'} vol CO₂. Real: ${round(real.brix, 2)} °Brix, ${round(real.acidez, 1)} meq/L, ${round(real.co2, 2)} vol.`;
  if (medOk && !realOk) t += ' Liberado com base em medições que não representam o lote!';
  if (!medOk) t += ' Fora da especificação medida: não liberado.';
  return { aceita: !!medOk, texto: t, certo: !!medOk === realOk && realOk };
}

export const etapaDesaeracao = {
  id: 'desaeracao', titulo: 'Desaeração da água', local: 'mistura', fonte: 'aula refrigerantes img. 53 (O₂ dissolvido < 0,5 ppm; arraste por gás inerte, vácuo, aquecimento)',
  objetivo: 'Reduzir o oxigênio dissolvido da água de mistura abaixo de 0,5 ppm (ar deteriora o produto e atrapalha a dissolução do CO₂).',
  dica: 'O sensor de O₂ lê a água do tanque. O arraste usa gás inerte (N₂ ou CO₂).',
  estacao: estacaoPadrao,
  montar(ctx) {
    const { dados } = ctx;
    const st = { arraste: false };
    const cel = new Celula({ vasos: { agua: { nome: 'Tanque de água desaerada', cap: 1500, vol: 1300, props: { ...PROPS_AGUA, o2mgL: 8.2, tempC: 18 } } }, linhas: [] });
    const v = cel.vasos.agua;
    return {
      celula: cel, layout: { vasos: { agua: { x: 0, z: 0, raio: 0.8, altura: 1.8 } } },
      extras: [{ obj: null, maquina: { id: 'desaerador', nome: 'Desaerador (arraste por CO₂)', controles: () => [{ id: 'arraste', tipo: 'toggle', label: 'Borbulhar CO₂ no fundo do tanque', valor: st.arraste, enabled: true, acao: (x) => { st.arraste = x; } }], leituras: () => [{ label: 'O₂ dissolvido (sensor)', valor: `${round(v.props.o2mgL, 2)} mg/L`, estado: v.props.o2mgL < 0.5 ? 'ok' : 'alerta' }] } }],
      pontos: [pontoVaso(cel, 'agua', 'agua-desaerada', 'Água desaerada')],
      ativo: () => st.arraste,
      passo(dtMin) { if (st.arraste) { v.props.o2mgL *= Math.exp(-dtMin / 6); v.props.co2Add = Math.min(1.5, v.props.co2Add + 0.02 * dtMin); } },
      camera: { alvo: { x: 0, y: 1, z: 0 }, raio: 4.5, theta: 0.5, phi: 1.1 },
      concluir() { if (v.props.o2mgL >= 0.5) return { ok: false, motivo: `O₂ ${round(v.props.o2mgL, 2)} mg/L: precisa ficar < 0,5 ppm.` }; if (st.arraste) return { ok: false, motivo: 'Desligue o arraste.' }; dados.aguaDesaerada = { ...v.props }; return { ok: true }; },
    };
  },
};

export const etapaMisturaRefri = {
  id: 'mistura', titulo: 'Mistura (proporção xarope : água)', local: 'mistura', fonte: 'aula refrigerantes img. 10–14, 48, 50–52 (1 parte de xarope para 3–6 de água; controle da proporção pela acidez; misturador)',
  objetivo: `Dosar xarope e água desaerada na proporção ${ESPEC.proporcao}:1 (água:xarope) no misturador, homogeneizar e conferir °Brix e acidez da bebida base.`,
  dica: 'Use a acidez do produto para controlar a proporção. Amostre só depois de homogeneizar: o xarope é mais denso e afunda.',
  estacao: estacaoPadrao,
  requisitos: [{ ponto: ['bebida-base', 'bebida-topo'], ensaio: 'brix', descricao: '°Brix válido da bebida base' }, { ponto: ['bebida-base', 'bebida-topo'], ensaio: 'acidez titulável', descricao: 'Acidez titulável válida da bebida base' }],
  montar(ctx) {
    const { lote, dados } = ctx;
    const ag = dados.aguaDesaerada || { ...PROPS_AGUA, o2mgL: 0.3 };
    const cel = new Celula({
      vasos: {
        xar: { nome: 'Xarope composto', cap: lote.props.volumeL * 1.2, vol: lote.props.volumeL, props: { ...lote.props } },
        agua: { nome: 'Água desaerada', cap: lote.props.volumeL * 6, vol: lote.props.volumeL * 5.6, props: { ...ag } },
        mix: { nome: 'Misturador', cap: lote.props.volumeL * 7, vol: 0, props: { ...PROPS_AGUA, tempC: 18 }, agitador: true, extra: { estratificado: false } },
      },
      linhas: [
        { id: 'S', de: 'xar', para: 'mix', bomba: true, valvulas: 1, vazao: 2, vazaoMax: 4, nome: 'Dosadora de xarope' },
        { id: 'W', de: 'agua', para: 'mix', bomba: true, valvulas: 1, vazao: 10, vazaoMax: 20, nome: 'Dosadora de água' },
      ],
    });
    const mx = cel.vasos.mix;
    mx.homog = 1;
    return {
      celula: cel, layout: { vasos: { xar: { x: -2.4, z: -0.8, raio: 0.5, altura: 1.2 }, agua: { x: -2.4, z: 1.2, raio: 0.6, altura: 1.6 }, mix: { x: 1.8, z: 0, raio: 0.7, altura: 1.5 } } },
      pontos: [
        ponto('bebida-topo', 'Bebida base – torneira do TOPO do misturador', () => (mx.vol > 1 ? { ...mx.props, brix: mx.props.brix * (1 - 0.25 * (1 - mx.homog)), taMeqL: mx.props.taMeqL * (1 - 0.25 * (1 - mx.homog)) } : null), { vasoId: 'mix' }),
        ponto('bebida-base', 'Bebida base – torneira do FUNDO do misturador', () => (mx.vol > 1 ? { ...mx.props, brix: mx.props.brix * (1 + 0.25 * (1 - mx.homog)), taMeqL: mx.props.taMeqL * (1 + 0.25 * (1 - mx.homog)) } : null), { vasoId: 'mix' }),
      ],
      leiturasGerais: () => [{ label: 'Proporção atual dosada (água : xarope)', valor: cel.linhas.S.transferido > 0 ? `${round(cel.linhas.W.transferido / cel.linhas.S.transferido, 2)} : 1` : '—', estado: 'info' }, { label: 'Homogeneização (aparência)', valor: mx.homog > 0.95 ? 'homogêneo' : 'estratificado (camadas visíveis)', estado: mx.homog > 0.95 ? 'ok' : 'alerta' }],
      passo(dtMin) {
        if (cel.linhas.S.vazaoAtual > 0 || cel.linhas.W.vazaoAtual > 0) mx.homog = Math.max(0, mx.homog - 0.2 * dtMin);
        if (mx.agitando) mx.homog = Math.min(1, mx.homog + 0.15 * dtMin);
      },
      camera: { alvo: { x: 0, y: 0.9, z: 0 }, raio: 6.5, theta: 0.3, phi: 1.05 },
      concluir() { if (mx.vol < 10) return { ok: false, motivo: 'Misture o lote.' }; if (mx.homog < 0.95) return { ok: false, motivo: 'Homogeneíze antes de seguir.' }; Object.assign(lote.props, mx.props, { volumeL: mx.vol }); dados.proporcao = cel.linhas.W.transferido / Math.max(1e-6, cel.linhas.S.transferido); return { ok: true }; },
    };
  },
};

export const etapaCarbonatacaoRefri = {
  id: 'carbonatacao', titulo: 'Carbonatação (CO₂ adicionado)', local: 'mistura', fonte: 'aula refrigerantes img. 43, 54–55 (≈4 °C, alta pressão; solubilidade do CO₂ × temperatura)',
  objetivo: 'Resfriar a bebida a ~4 °C e dissolver CO₂ sob pressão no carbonatador. Quanto mais fria, mais CO₂ dissolve (tabela de solubilidade).',
  dica: 'Representação didática: não é instrução de operação de vaso pressurizado. Compare com a cerveja, em que o CO₂ é gerado pela levedura.',
  estacao: estacaoPadrao,
  requisitos: [{ ponto: 'bebida-carbonatada', ensaio: 'CO2', descricao: 'Medida de CO₂ da bebida carbonatada' }],
  montar(ctx) {
    const { app, lote } = ctx;
    const st = { co2: false, p: 0 };
    const cel = new Celula({ vasos: { carb: { nome: 'Carbonatador', cap: lote.props.volumeL * 1.3, vol: lote.props.volumeL, props: { ...lote.props }, camisa: true, setpoint: 4 } }, linhas: [] });
    const v = cel.vasos.carb;
    const ob = carbonatador({ getPressao: () => (st.co2 ? st.p : 0), getTemp: () => v.props.tempC, getCO2On: () => st.co2, getNivel: () => v.vol / v.cap, getCor: () => corLiquido(v.props) });
    ob.position.set(0, 0, 0);
    return {
      layout: { vasos: { carb: { oculto: true } } }, celula: cel,
      extras: [{ obj: ob, maquina: { id: 'carbonatador', nome: 'Carbonatador', controles: () => [{ id: 'frio', tipo: 'toggle', label: 'Resfriamento (camisa)', valor: v.resfriando, enabled: true, acao: (x) => { v.resfriando = x; } }, { id: 'setpoint', tipo: 'slider', label: 'Temperatura-alvo', valor: v.setpoint, min: 2, max: 20, passo: 0.5, unidade: '°C', enabled: true, acao: (x) => { v.setpoint = x; } }, { id: 'p', tipo: 'slider', label: 'Regulador de CO₂ (pressão manométrica)', valor: st.p, min: 0, max: 4, passo: 0.1, unidade: 'atm', enabled: true, acao: (x) => { st.p = x; } }, { id: 'co2', tipo: 'toggle', label: 'Válvula de CO₂', valor: st.co2, enabled: st.p > 0, motivo: 'Ajuste a pressão no regulador.', acao: (x) => { st.co2 = x; app.registrar(`CO₂ ${x ? 'aberto' : 'fechado'} a ${st.p} atm`); } }], leituras: () => [{ label: 'Temperatura', valor: `${round(v.props.tempC, 1)} °C`, estado: 'info' }, { label: 'Pressão no tanque', valor: `${round(st.co2 ? st.p : 0, 2)} atm (man.)`, estado: 'info' }, { label: 'Equilíbrio (tabela × pressão)', valor: `${round(volumesCO2(v.props.tempC, st.p + 1), 2)} volumes`, estado: 'info' }] } }],
      pontos: [ponto('bebida-carbonatada', 'Bebida carbonatada (válvula de amostra)', () => ({ ...v.props }), { obj: ob })],
      ativo: () => st.co2 || v.resfriando,
      passo(dtMin) { if (st.co2) passoCarbonatacao({ props: v.props }, dtMin, { pManAtm: st.p, T: v.props.tempC }); },
      camera: { alvo: { x: -0.4, y: 1.2, z: 0 }, raio: 4.5, theta: 0.4, phi: 1.1 },
      concluir() { if (st.co2) return { ok: false, motivo: 'Feche o CO₂.' }; Object.assign(lote.props, v.props, { volumeL: v.vol }); return { ok: true }; },
    };
  },
};

export const etapaEnvaseRefri = etapaEnvase({
  id: 'envase', titulo: 'Controle de qualidade e envase', unidadeL: 0.6, recipiente: 'garrafa PET',
  fonte: 'aula refrigerantes img. 5, 49–52 (controle: sólidos solúveis, acidez, ratio, CO₂); especificação didática',
  objetivo: `Antes de envasar, compare a bebida pronta com o xarope: °Brix (${ESPEC.brixBebida} ± ${ESPEC.tolBrix}), acidez (${ESPEC.acidez.join('–')} meq/L) e CO₂ (${ESPEC.co2.join('–')} volumes, alvo didático). Libere ou investigue.`,
  dica: 'Se algo sair da meta, descubra se o problema é o produto (diluição, mistura, carbonatação) ou a medição (calibração, amostragem).',
  pontoId: 'bebida-pronta', pontoLabel: 'Refrigerante pronto (pulmão)',
  requisitos: [{ ponto: 'bebida-pronta', ensaio: 'brix', descricao: '°Brix válido da bebida pronta' }, { ponto: 'bebida-pronta', ensaio: 'acidez titulável', descricao: 'Acidez válida da bebida pronta' }, { ponto: 'bebida-pronta', ensaio: 'CO2', descricao: 'CO₂ da bebida pronta' }],
  decisao: {
    pergunta: 'Liberar o lote?',
    previsao: { pergunta: 'Se a proporção água:xarope fosse 4:1 em vez de 5:1, °Brix e acidez da bebida iriam…', opcoes: ['Subir os dois', 'Subir só o °Brix', 'Cair os dois'] },
    dados: (app) => [linhaDado(ultimo(app, 'xarope-composto', 'brix'), 'Xarope'), linhaDado(ultimo(app, 'xarope-composto', 'acidez titulável'), 'Xarope'), linhaDado(ultimo(app, 'bebida-pronta', 'brix'), 'Bebida'), linhaDado(ultimo(app, 'bebida-pronta', 'acidez titulável'), 'Bebida'), linhaDado(ultimo(app, 'bebida-pronta', 'CO2'), 'Bebida'), `Tabela (img. 14): xarope ${ultimoValido(app, 'xarope-composto', 'brix')?.resultado.valor ?? '—'} °Brix → bebida ${bebidaBrixPorXarope(ultimoValido(app, 'xarope-composto', 'brix')?.resultado.valor ?? 0) ?? 'fora da tabela'} °Brix`],
    opcoes: [{ id: 'liberar', label: 'Liberar para envase', aplicar: (app) => avaliarRefri(app) }, { id: 'reter', label: 'Reter e investigar', aplicar: () => ({ aceita: false, texto: 'Lote retido para investigação.', certo: null }) }],
    justificativas: ['Bebida dentro da especificação em °Brix, acidez e CO₂, coerente com o xarope e a tabela', 'O sabor estava bom', 'Só medi o °Brix'],
  },
  liberado: (app) => app.decisoes.some((d) => d.lotId === app.lote.id && d.etapaId === 'envase' && d.aceita),
  aoEnvasar: (v) => { v.props.tempC = 4; },
});
