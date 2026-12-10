// Vinho – etapas iniciais: vinhedo (maturação e colheita), recepção/triagem e desengace/esmagamento/prensa.
import { Celula, PROPS_AGUA } from '../../sim/celula.js';
import { round, clamp, chaptalizacao, acucarGLPorBrix } from '../../sim/chem.js';
import { CORES } from '../../sim/cores.js';
import { estacaoPadrao, pontoVaso, ponto, req } from '../comum.js';
import { vinhedo } from '../../estacoes/campo.js';
import { balanca, desengacadeira, prensa } from '../../estacoes/maquinas.js';

export const TIPOS = {
  tinto: { nome: 'Tinto (Merlot)', uva: 'tinta' },
  rose: { nome: 'Rosé (uva tinta)', uva: 'tinta' },
  branco: { nome: 'Branco (Chardonnay)', uva: 'branca' },
};
const FIM_SAFRA = 28;
export const PARCELAS = [
  { perfil: 'Vinhas de 35 anos', base: 15.5, ganho: 0.42, podridao: 0.004 },
  { perfil: 'Vinhas de 6 anos', base: 16.8, ganho: 0.36, podridao: 0.012 },
  { perfil: 'Baixada úmida', base: 16.2, ganho: 0.4, podridao: 0.03 },
];
export const NF = 0.2; // fração dos sólidos solúveis do mosto que não é açúcar fermentescível (DID)
export const ADUBOS_VINHEDO = [
  ['granulado', 'NPK granulado'], ['natural', 'Natural (composto orgânico)'], ['liquido', 'NPK líquido'],
];
export const NIVEIS_ADUBACAO = [
  ['normal', 'Normal'], ['equilibrado', 'Bom (equilibrado)'], ['excesso', 'Em excesso'],
];

export function perfilParcela(i, dias, { tipo, adubo = 'granulado', nivel = 'normal' } = {}) {
  // Cenários didáticos com disponibilidades distintas ao longo da maturação.
  const progresso = clamp(dias / FIM_SAFRA, 0, 1);
  const granulado = 0.85 + progresso * 0.1;
  const resposta = adubo === 'natural' ? 0.48 + progresso * 0.46
    : adubo === 'liquido' ? 1.1 - progresso * 0.14 : granulado;
  const equilibrio = nivel === 'equilibrado' ? resposta : 0;
  const excesso = nivel === 'excesso' ? resposta * (i === 2 ? 1.25 : 1) : 0;
  const branco = tipo === 'branco';
  return {
    brix: round(clamp(brixUva(i, dias) + 0.65 * (resposta - granulado) + 0.85 * equilibrio - 1.35 * excesso - (branco ? .4 : 0), 0, 25), 2),
    podridao: clamp(podridao(i, dias) * (1 - .23 * equilibrio + .55 * excesso) + .055 * excesso, 0, .6),
    pH: round(3.3 + i * .05 + dias * .004 + .07 * excesso - (branco ? .05 : 0), 2),
    taMeqL: round(100 - dias * .8 + 3.5 * excesso + (branco ? 4 : 0), 1),
  };
}

export function brixUva(i, dias) {
  const p = PARCELAS[i];
  return round(Math.min(25, p.base + p.ganho * dias * (1 - dias / 90)), 2);
}

export function podridao(i, dias) {
  return clamp(PARCELAS[i].podridao * Math.max(0, dias - 5) ** 1.2, 0, 0.6);
}

function parcelasAtuais(app) {
  const d = app.estado.dados;
  const amostras = app.amostras.filter((a) => a.lotId === app.lote.id && a.etapaId === 'vinhedo' && a.t >= d.ultimaVisita);
  return PARCELAS.map((parcela, i) => {
    const ponto = `parcela-${i}`;
    const amostra = amostras.findLast((a) => a.ponto === ponto);
    const medicao = amostra && app.ensaiosDe({ ponto, tipo: 'brix' }).findLast((e) => e.amostraId === amostra.id && e.resultado.valido);
    const manejo = { ...d.adubacao, tipo: app.estado.opcoes.tipo };
    return { ...parcela, amostra, brix: medicao?.resultado.valor, podridao: perfilParcela(i, d.dias, manejo).podridao };
  });
}

export const etapaVinhedo = {
  id: 'vinhedo', titulo: 'Maturação e colheita das uvas', local: 'campo',
  objetivo: 'Compare o °Brix e a sanidade das três parcelas para escolher onde colher.',
  estacao: estacaoPadrao,
  requisitos: [req('°Brix válido das 3 parcelas da semana', (app) => ({ ok: parcelasAtuais(app).every((p) => p.brix != null) }))],
  montar(ctx) {
    const { app, dados, opcoes } = ctx;
    dados.dias ??= 0;
    dados.ultimaVisita ??= app.tSim;
    const adubacao = (dados.adubacao ??= { adubo: 'granulado', nivel: 'normal' });
    const perfil = (i) => perfilParcela(i, dados.dias, { ...adubacao, tipo: opcoes.tipo });
    const ob = vinhedo({
      mapa: !!ctx.mapa,
      getMaturacao: (i) => clamp((perfil(i).brix - 14) / 9, 0, 1),
      getTinta: () => TIPOS[opcoes.tipo].uva === 'tinta',
      getCultivar: () => (opcoes.tipo === 'branco' ? 'chardonnay' : opcoes.tipo === 'rose' ? 'rose' : 'merlot'),
      getPodridao: (i) => perfil(i).podridao, getColhido: (i) => dados.parcela === i,
      getAdubo: () => adubacao.adubo,
    });
    const pontos = PARCELAS.map((_, i) => ponto(`parcela-${i}`, `Parcela ${i + 1} · mosto de 50 bagas`, () => {
      const { brix, pH, taMeqL } = perfil(i);
      return { ...PROPS_AGUA, brix, naoFermentaveisGL: acucarGLPorBrix(brix) * NF, pH, taMeqL, cor: CORES.mostoBranco, o2mgL: 0, tempC: 20 };
    }, { volumeML: 60 }));
    const podeDecidir = (parcelas) => dados.parcela == null && (app.modo === 'livre' || parcelas.every((p) => p.brix != null));
    return {
      ambiente: 'campo',
      extras: [{ obj: ob }],
      fluxoVinhedo: {
        parcelas3D: ob.userData.parcelas,
        tipos: Object.entries(TIPOS).map(([id, tipo]) => [id, tipo.nome]),
        adubos: ADUBOS_VINHEDO, niveis: NIVEIS_ADUBACAO,
        focarAdubos: () => app.motor.focarObjeto(ob.userData.adubos),
        estado() {
          const parcelas = parcelasAtuais(app);
          return { parcelas, tipo: opcoes.tipo, adubacao, dia: dados.dias, limite: FIM_SAFRA, colhida: dados.parcela, podeDecidir: podeDecidir(parcelas) };
        },
        mudarAdubacao(adubo, nivel) {
          if (dados.tipoFixado || dados.parcela != null) return;
          if (!ADUBOS_VINHEDO.some(([id]) => id === adubo) || !NIVEIS_ADUBACAO.some(([id]) => id === nivel)) return;
          Object.assign(adubacao, { adubo, nivel });
        },
        mudarTipo(tipo) {
          if (dados.tipoFixado || dados.parcela != null || !Object.hasOwn(TIPOS, tipo)) return;
          opcoes.tipo = tipo;
          app.lote.props.cor = TIPOS[tipo].uva === 'tinta' ? CORES.mostoTinto : CORES.mostoBranco;
        },
        coletar(indice = null) {
          if (dados.parcela != null) return;
          dados.tipoFixado = true;
          parcelasAtuais(app).forEach((p, i) => {
            if (!p.amostra && (indice == null || indice === i)) app.coletar(pontos[i]);
          });
        },
        esperar() {
          if (!podeDecidir(parcelasAtuais(app)) || dados.dias >= FIM_SAFRA) return false;
          const dias = Math.min(7, FIM_SAFRA - dados.dias);
          dados.dias += dias;
          dados.ultimaVisita = app.tSim + dias * 24;
          app.tSim = dados.ultimaVisita;
          app.registrar(`Vinhedo: ${dias} dias de maturação (dia ${dados.dias}).`);
          app.emitir('tempo');
          return true;
        },
        colher(i) {
          const parcelas = parcelasAtuais(app);
          if (!parcelas[i] || !podeDecidir(parcelas)) return null;
          dados.parcela = i;
          const { brix, pH, taMeqL, podridao: pod } = perfil(i);
          dados.brixColheita = brix;
          dados.podridaoColheita = pod;
          Object.assign(app.lote.props, { pH, taMeqL });
          const notas = parcelas.map((p, k) => perfil(k).brix - p.podridao * 10);
          const certo = parcelas[i].brix == null ? null : notas[i] >= Math.max(...notas) - 0.3 && pod < 0.2;
          const c = chaptalizacao(dados.brixColheita, 11);
          let resumo = `Parcela ${i + 1} colhida: ${brix} °Brix, ${Math.round(pod * 100)}% de cachos com podridão. ${ADUBOS_VINHEDO.find(([id]) => id === adubacao.adubo)[1]} · ${NIVEIS_ADUBACAO.find(([id]) => id === adubacao.nivel)[1].toLowerCase()}.`;
          if (c.alcoolProvavel) resumo += ` Álcool provável: ${round(c.alcoolProvavel, 1)} °GL.`;
          app.decidir({ opcaoId: `colher-${i}`, opcaoLabel: `Colher a parcela ${i + 1}`, consequencia: resumo, aceita: true, certo });
          return resumo;
        },
        tipoFixado: () => dados.tipoFixado || dados.parcela != null,
      },
      camera: { alvo: { x: 0, y: 1.0, z: 0.4 }, raio: 19.2, theta: 0.16, phi: 1.05 },
      concluir: () => (dados.parcela != null ? { ok: true } : { ok: false, motivo: 'Decida qual parcela colher.' }),
    };
  },
};

export const etapaRecepcaoVinho = {
  id: 'recepcao', titulo: 'Recepção das uvas', local: 'cantina',
  objetivo: 'Escolha a carga que chegou da colheita, faça a triagem e pese as uvas.',
  dica: 'Separe os cachos podres ou verdes antes de pesar. Eles podem contaminar o mosto.',
  estacao: estacaoPadrao,
  montar(ctx) {
    const { app, lote, dados, opcoes } = ctx;
    const r = (dados.recep ||= { kg: 0, triado: false, pesado: false });
    const fracaoPodre = dados.podridaoColheita ?? (dados.parcela == null ? podridao(1, 7) : podridao(dados.parcela, dados.dias));
    const ob = balanca({ getKg: () => r.kg, carga: TIPOS[opcoes?.tipo]?.uva === 'branca' ? 'uvas_brancas' : 'uvas' });
    return {
      extras: [{ obj: ob, maquina: { id: 'balanca', nome: 'Balança e mesa de triagem', controles: () => [
        { id: 'kg', tipo: 'escolha', label: 'Carga recebida', valor: String(r.cargaKg ?? r.kg), opcoes: [['0', 'Escolha a carga'], ['100', '100 kg'], ['200', '200 kg'], ['300', '300 kg']], enabled: !r.pesado && !r.triado, acao: (x) => { r.kg = r.cargaKg = Number(x); } },
        { id: 'triar', tipo: 'botao', label: r.triado ? 'Triagem feita' : 'Separar cachos impróprios', enabled: r.kg > 0 && !r.triado && !r.pesado, acao: () => { r.cargaKg ??= r.kg; r.kg = round(r.kg * (1 - fracaoPodre), 1); r.triado = true; app.registrar(`Triagem: ${Math.round(fracaoPodre * 100)}% descartado`); } },
        { id: 'pesar', tipo: 'botao', label: r.pesado ? 'Peso registrado' : 'Pesar e registrar', enabled: r.kg > 0 && !r.pesado, acao: () => { r.pesado = true; app.registrar(`Pesagem: ${r.kg} kg de uva`); } },
      ], leituras: () => [{ label: 'Massa', valor: `${r.kg} kg`, estado: 'info' }, { label: 'Triagem', valor: r.triado ? 'feita' : 'pendente', estado: r.triado ? 'ok' : 'alerta' }] } }],
      camera: { alvo: { x: 0, y: 0.6, z: 0 }, raio: 4.5, theta: 0.5, phi: 1.1 },
      concluir() {
        if (!r.pesado) return { ok: false, motivo: 'Pese as uvas.' };
        lote.props.massaKg = r.kg;
        lote.props.contaminacao = r.triado ? 0.02 : 0.02 + fracaoPodre;
        return { ok: true };
      },
    };
  },
};

export const etapaDesengace = {
  id: 'desengace', titulo: 'Desengace e esmagamento (prensa no branco)', local: 'cantina',
  objetivo: 'Separar o engaço e romper as bagas. No TINTO e no ROSÉ, mosto e bagaço seguem juntos para a cuba. No BRANCO, o esmagado vai direto à prensa e só o mosto segue (deburbagem).',
  dica: 'A calha aberta da desengaçadeira conduz o mosto para a cuba de coleta. No branco, prense as uvas esmagadas e deixe o mosto decantar antes de seguir.',
  estacao: estacaoPadrao,
  montar(ctx) {
    const { lote, dados, opcoes } = ctx;
    const branco = opcoes.tipo === 'branco';
    const st = { liga: false, kgRest: lote.props.massaKg, prensaCurso: 0, prensando: false, esmagado: 0 };
    const corUva = TIPOS[opcoes.tipo].uva === 'tinta' ? 0x3b1846 : 0xc9cf62;
    const brix = dados.brixColheita ?? brixUva(1, 7);
    const base = { ...PROPS_AGUA, ...lote.props, brix, naoFermentaveisGL: acucarGLPorBrix(brix) * NF, cor: CORES.mostoBranco, turbidez: 60, o2mgL: 6, tempC: 20, volumeL: 0 };
    const cel = new Celula({ vasos: { cuba: { nome: branco ? 'Tanque de deburbagem' : 'Cuba de fermentação (mosto + bagaço)', cap: lote.props.massaKg * 1.1, vol: 0, props: base, aberto: true, extra: { decanta: branco } } }, linhas: [] });
    const de = desengacadeira({ getLigada: () => ctx.mapa ? !!ctx.motorDesengace?.() : st.liga && st.kgRest > 0, getCorUva: () => corUva }); de.position.set(-2.4, 0, 0);
    const pr = prensa({ getCurso: () => st.prensaCurso, getAtiva: () => st.prensando && st.esmagado > 0, getCor: () => 0xd7d08a }); pr.position.set(0, 0, -1.6); pr.visible = branco;
    let decantH = 0;
    return {
      celula: cel, layout: { vasos: { cuba: { x: 2.2, z: 0, raio: 0.7, altura: 1.2 } } },
      extras: [
        { obj: de, maquina: { id: 'desengacadeira', nome: 'Desengaçadeira-esmagadora', controles: () => [{ id: 'liga', tipo: 'toggle', label: 'Motor', valor: st.liga, enabled: true, acao: (x) => { st.liga = x; } }], leituras: () => [{ label: 'Uva a processar', valor: `${round(st.kgRest, 0)} kg`, estado: 'info' }] } },
        ...(branco ? [{ obj: pr, maquina: { id: 'prensa', nome: 'Prensa de cesto', controles: () => [{ id: 'prensar', tipo: 'toggle', label: 'Prensar (fuso)', valor: st.prensando, enabled: st.esmagado > 0 || st.prensando, motivo: 'Cesto vazio: esmague primeiro.', acao: (x) => { st.prensando = x; } }], leituras: () => [{ label: 'Curso do prato', valor: `${Math.round(st.prensaCurso * 100)} %`, estado: 'info' }, { label: 'Esmagado no cesto', valor: `${round(st.esmagado, 0)} kg`, estado: 'info' }] } }] : []),
      ],
      pontos: [pontoVaso(cel, 'cuba', 'mosto', branco ? 'Mosto (tanque de deburbagem)' : 'Mosto da cuba')],
      tempo: branco ? { titulo: 'Deburbagem (decantação)', botoes: [6, 12] } : null,
      guiaDesengace: () => ({ uvaRestante: st.kgRest, esmagado: st.esmagado, decantH }),
      avancar(h) { decantH += h; const v = cel.vasos.cuba; v.props.turbidez = Math.max(5, v.props.turbidez * Math.exp(-h / 6)); },
      ativo: () => st.liga || st.prensando,
      passo(dtMin) {
        const v = cel.vasos.cuba;
        if (st.liga && st.kgRest > 0) { const kg = Math.min(st.kgRest, 6 * dtMin); st.kgRest -= kg; if (branco) st.esmagado += kg; else { v.vol += kg * 0.78; v.bagacoKg = (v.bagacoKg ?? 0) + kg * 0.22; } }
        if (branco && st.prensando && st.esmagado > 0) { st.prensaCurso = Math.min(1, st.prensaCurso + dtMin * 0.02); const kg = Math.min(st.esmagado, 4 * dtMin); st.esmagado -= kg; v.vol += kg * (0.6 + 0.12 * st.prensaCurso); }
        if (!st.prensando) st.prensaCurso = Math.max(0, st.prensaCurso - dtMin * 0.05);
      },
      camera: { alvo: { x: 0, y: 0.95, z: 0 }, raio: 7.8, theta: 0.28, phi: 1.05 },
      concluir() {
        const v = cel.vasos.cuba;
        if (st.kgRest > 0.5 || (branco && st.esmagado > 0.5)) return { ok: false, motivo: 'Processe toda a uva.' };
        if (st.liga || st.prensando) return { ok: false, motivo: 'Desligue as máquinas.' };
        if (branco && decantH < 6) return { ok: false, motivo: 'Faça a deburbagem (decantação) do mosto branco.' };
        Object.assign(lote.props, v.props, { volumeL: v.vol, massaKg: 0, comBagaco: !branco, bagacoKg: v.bagacoKg ?? 0 });
        return { ok: true };
      },
    };
  },
};
