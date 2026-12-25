// ROTA HIDROMEL – apiário (origem do mel) → mosto 15 °Brix → tratamento térmico 70 °C/15 min e resfriamento → fermentação 10 dias →
// maturação 21 dias a 0 °C → engarrafamento e 10 dias para formar gás.
// Fontes: apostila Como Fazer Hidromel 2022; AULA HIDROMEL; página UFPB/LAPBA (IN 34/2012 e Decreto 6.871/2009 citados). Apoio: lista vinho e hidromel.
import { Celula, PROPS_AGUA } from '../sim/celula.js';
import { round, clamp, acucarGLPorBrix } from '../sim/chem.js';
import { CORES } from '../sim/cores.js';
import { estacaoPadrao, pontoVaso, ponto, dosagem, ultimo, ultimoValido, linhaDado, req } from './comum.js';
import { etapaFermentacao } from './etapas.js';
import { etapaMaturacao, etapaPrimingEnvase } from './cervejaria.js';
import { apiario } from '../estacoes/campo.js';

const UMIDADE_MEL = 18; // % – abaixo do máximo de 20 % citado pela UFPB; o valor do lote viria do fornecedor (análise do mel não consta nas referências)

export default {
  id: 'hidromel', nome: 'Hidromel', prefixo: 'HID',
  opcoesPadrao: {},
  loteInicial: () => ({ volumeL: 0, massaKg: 0, cor: CORES.mel, pH: 3.9, tempC: 25 }),
  etapas: [
    {
      id: 'apiario', titulo: 'Apiário: origem do mel', local: 'campo', fonte: 'UFPB/LAPBA (umidade máx. 20 %; mel deficiente em nitrogênio); lista vinho e hidromel (apoio: o mel varia com abelhas e plantas)',
      objetivo: 'Acompanhar a florada e retirar melgueiras cheias. O mel varia com a espécie de abelha e a florada, e isso afeta nutrientes, aroma e °Brix do mosto.',
      dica: 'Use a umidade informada pelo fornecedor para estimar a água e os sólidos do mel.',
      estacao: estacaoPadrao,
      montar(ctx) {
        const { app, lote, dados } = ctx;
        const st = (dados.api ||= { dias: 0, florada: true, retirado: 0 });
        const cheia = () => st.dias >= 19.9;
        const ob = apiario({ getFlorada: () => st.florada, getMelgueiraCheia: () => cheia() && !st.retirado });
        return {
          ambiente: 'campo',
          extras: [{ obj: ob, maquina: { id: 'apiario', nome: 'Apiário (4 colmeias)', controles: () => [{ id: 'retirar', tipo: 'botao', label: 'Retirar melgueiras cheias e extrair o mel', enabled: cheia() && !st.retirado, motivo: st.retirado ? 'Já retiradas.' : 'Melgueiras ainda leves.', acao: () => { st.retirado = 6; lote.props.massaKg = 6; app.registrar('6 kg de mel extraídos (umidade informada: 18 %)'); } }], leituras: () => [{ label: 'Dias de florada', valor: round(st.dias, 0), estado: 'info' }, { label: 'Melgueiras', valor: st.retirado ? 'retiradas' : cheia() ? 'cheias (opérculos)' : 'enchendo', estado: 'info' }, { label: 'Umidade do mel (fornecedor)', valor: `${UMIDADE_MEL} % (máx. 20 %, UFPB)`, estado: 'info' }] } }],
          tempo: { titulo: 'Florada', botoes: [24 * 10] },
          avancar(h) { st.dias += h / 24; },
          camera: { alvo: { x: 0, y: 0.7, z: 0 }, raio: 8, theta: 0.3, phi: 1.1 },
          concluir: () => (st.retirado ? { ok: true } : { ok: false, motivo: 'Retire o mel.' }),
        };
      },
    },
    {
      id: 'mosto', titulo: 'Preparo do mosto de mel', local: 'cozinha industrial', fonte: 'apostila Hidromel p.2–3 (5 kg de mel, 20 L de água, corrigir para 15 °Brix; mel a 40 °C); UFPB (pH 3,7–4,0; nutrientes; não usar sacarose)',
      objetivo: 'Dissolver 5 kg de mel em 20 L de água mineral (mel a ~40 °C), medir o °Brix e corrigir para 15 °Brix; conferir o pH (3,7–4,0 para iniciar).',
      dica: 'A legislação citada pela UFPB não permite sacarose no hidromel: corrija com mel ou água. Os nutrientes (fosfato monoamônio etc.) estão citados na página da UFPB.',
      estacao: estacaoPadrao,
      requisitos: [{ ponto: 'mosto-mel', ensaio: 'brix', descricao: '°Brix válido do mosto de mel' }, { ponto: 'mosto-mel', ensaio: 'pH', descricao: 'pH válido do mosto' }],
      decisao: {
        pergunta: 'O mosto de mel está pronto?',
        previsao: { pergunta: 'Diluir mel em água: se o °Brix estiver em 17, o que fazer?', opcoes: ['Adicionar água', 'Adicionar sacarose', 'Adicionar mais mel'] },
        dados: (app) => [linhaDado(ultimo(app, 'mosto-mel', 'brix')), linhaDado(ultimo(app, 'mosto-mel', 'pH')), `Mel usado: ${round(app.estado.dados.melKg ?? 0, 2)} kg`],
        opcoes: [{ id: 'pronto', label: 'Pronto (≈ 15 °Brix)', aplicar: (app) => { const b = ultimoValido(app, 'mosto-mel', 'brix'); const ok = b && Math.abs(b.resultado.valor - 15) <= 0.5; return { aceita: true, texto: `°Brix medido ${b?.resultado.valor ?? '—'}; real ${round(app.estacao.celula.vasos.panela.props.brix, 2)}.`, certo: !!ok }; } }, { id: 'ajustar', label: 'Ajustar mais', aplicar: () => ({ aceita: false, texto: 'Continue.', certo: null }) }],
        justificativas: ['°Brix válido em 15 ± 0,5 corrigido só com mel/água', 'Coloquei a receita e não medi', 'Adicionei açúcar'],
      },
      montar(ctx) {
        const { app, lote, dados } = ctx;
        dados.melKg ??= 0;
        const solidos = (kg) => kg * (1 - UMIDADE_MEL / 100);
        const cel = new Celula({ vasos: { panela: { nome: 'Panela (30 L)', cap: 30, vol: 20, props: { ...PROPS_AGUA, tempC: 40 }, aquecedor: true, termostato: true, setpoint: 40, agitador: true, extra: { dosagens: [
          dosagem({ id: 'mel', label: 'Mel', unidade: 'kg', min: 0, max: 6, passo: 0.1, inicial: 5, habilitado: () => dados.melKg < (lote.props.massaKg || 6), aplicar: (v, q) => { q = Math.min(q, (lote.props.massaKg || 6) - dados.melKg); dados.melKg += q; const mAntes = v.vol * 0.998 + (v.massaSol ?? 0); v.massaSol = (v.massaSol ?? 0) + solidos(q); v.vol += q / 1.42; const mTot = 20 * 0.998 + (dados.aguaExtra ?? 0) * 0.998 + dados.melKg; v.props.brix = (v.massaSol / mTot) * 100; v.props.cor = CORES.mostoMel; v.props.pH = 3.9; v.props.taMeqL = 25; v.props.naoFermentaveisGL = acucarGLPorBrix(v.props.brix) * 0.06; app.registrar(`${q} kg de mel dissolvidos`); } }),
          dosagem({ id: 'agua', label: 'Água mineral (correção)', unidade: 'L', min: 0, max: 8, passo: 0.1, inicial: 0, aplicar: (v, q) => { dados.aguaExtra = (dados.aguaExtra ?? 0) + q; v.vol += q; const mTot = 20 * 0.998 + dados.aguaExtra * 0.998 + dados.melKg; v.props.brix = ((v.massaSol ?? 0) / mTot) * 100; app.registrar(`+${q} L de água`); } }),
          dosagem({ id: 'nutriente', label: 'Fosfato monoamônio (nutriente; UFPB cita 1,5 g/L)', unidade: 'g', min: 0, max: 60, passo: 1, inicial: 30, aplicar: (v, q) => { v.props.nutrientes = (v.props.nutrientes ?? 0) + q / v.vol; app.registrar(`${q} g de fosfato monoamônio`); } }),
        ] } } }, linhas: [] });
        return {
          celula: cel, layout: { vasos: { panela: { x: 0, z: 0, raio: 0.4, altura: 0.6 } } },
          pontos: [pontoVaso(cel, 'panela', 'mosto-mel', 'Mosto de mel')],
          camera: { alvo: { x: 0, y: 0.7, z: 0 }, raio: 3, theta: 0.5, phi: 1.1 },
          concluir() { const v = cel.vasos.panela; if (v.aquecendo) return { ok: false, motivo: 'Desligue o aquecimento.' }; Object.assign(lote.props, v.props, { volumeL: v.vol }); return { ok: true }; },
        };
      },
    },
    {
      id: 'tratamento', titulo: 'Tratamento térmico e resfriamento', local: 'cozinha industrial', fonte: 'apostila Hidromel p.2–3 (70 °C/15 min; resfriar até 25 °C com chiller)',
      objetivo: 'Aquecer o mosto a 70 °C por 15 min (pasteurizar) e resfriar a 25 °C com o chiller antes de inocular.',
      dica: 'O termostato segura 70 °C; o chiller (camisa) baixa até 25 °C.',
      estacao: estacaoPadrao,
      montar(ctx) {
        const { lote } = ctx;
        let min70 = 0;
        const cel = new Celula({ vasos: { panela: { nome: 'Panela com chiller', cap: 30, vol: lote.props.volumeL, props: { ...lote.props }, aquecedor: true, termostato: true, setpoint: 70, camisa: false, extra: { sensores: [() => ({ label: 'Tempo a ≥ 70 °C', valor: `${round(min70, 1)} min`, estado: min70 >= 15 ? 'ok' : 'info' })] } } }, linhas: [] });
        const v = cel.vasos.panela;
        const st = { chiller: false };
        return {
          celula: cel, layout: { vasos: { panela: { x: 0, z: 0, raio: 0.4, altura: 0.6 } } },
          extras: [{ obj: null, maquina: { id: 'chiller', nome: 'Chiller de imersão', controles: () => [{ id: 'chiller', tipo: 'toggle', label: 'Água fria no chiller', valor: st.chiller, enabled: !v.aquecendo, motivo: 'Desligue o fogo antes de resfriar.', acao: (x) => { st.chiller = x; } }], leituras: () => [] } }],
          ativo: () => st.chiller,
          guia: () => ({ min70 }),
          passo(dtMin) { if (v.props.tempC >= 69.5) { min70 += dtMin; v.props.contaminacao = min70 >= 15 ? 0 : v.props.contaminacao; } if (st.chiller) v.props.tempC += (22 - v.props.tempC) * (1 - Math.exp(-dtMin / 6)); },
          camera: { alvo: { x: 0, y: 0.7, z: 0 }, raio: 3, theta: 0.5, phi: 1.1 },
          concluir() { if (min70 < 15) return { ok: false, motivo: 'Mantenha 70 °C por 15 min.' }; if (v.props.tempC > 25.5) return { ok: false, motivo: `Resfrie até 25 °C (está em ${round(v.props.tempC, 1)} °C).` }; Object.assign(lote.props, v.props, { volumeL: v.vol }); return { ok: true }; },
        };
      },
    },
    etapaFermentacao({
      id: 'fermentacao', titulo: 'Fermentação (10 dias)', perfil: 'hidromel', setpoint: 22, tempos: [24, 48], cap: 22, raio: 0.35, altura: 0.8,
      inoculo: { nome: 'levedura T58', label: 'Inocular fermento liofilizado T58', inicial: () => 5 },
      fonte: 'apostila Hidromel p.2 (T58; 10 dias à temperatura ambiente; balde de 20 L com airlock); UFPB (inóculos citados divergem até 250×)',
      objetivo: 'Inocular a 25 °C e fermentar 10 dias em temperatura ambiente com airlock. Medir °Brix ao longo do tempo e o teor alcoólico no fim.',
      dica: 'A dose de fermento é a adotada no exercício.',
      ponto: { id: 'hidromel-fermentando', label: 'Hidromel no balde fermentador' },
      requisitos: [req('≥ 3 leituras de °Brix em dias diferentes', (app) => ({ ok: new Set(app.ensaiosDe({ ponto: 'hidromel-fermentando', tipo: 'brix' }).map((e) => Math.round(e.t / 24))).size >= 3 })), { ponto: 'hidromel-fermentando', ensaio: 'teor alcoólico', descricao: 'Teor alcoólico válido ao fim de 10 dias' }],
    }),
    etapaMaturacao({ titulo: 'Maturação a 0 °C (21 dias)', setpoint: 0, tMin: 0, tMax: 4, diasMin: 21, nomeVaso: 'Câmara de refrigeração', fonte: 'apostila Hidromel p.2–3 (maturar 21 dias sob refrigeração / 0 °C; trasfega opcional)', pontoId: 'hidromel-maturado', pontoLabel: 'Hidromel maturado', objetivo: 'Maturar 21 dias a 0 °C. Você pode trasfegar antes da maturação.', dica: 'O frio clarifica e paralisa a levedura.' }),
    etapaPrimingEnvase({
      priming: false, levedGarrafa: 0.5,
      titulo: 'Engarrafamento e formação de gás', fonte: 'apostila Hidromel p.2 (engarrafar e aguardar 10 dias a formação do gás); UFPB (IN 34/2012: 4–14 % v/v; acidez volátil ≤ 20 meq/L – citada)',
      objetivo: 'Engarrafar e manter 10 dias em temperatura ambiente: o açúcar residual refermenta e forma gás. Medir teor alcoólico e acidez volátil antes de liberar.',
      dica: 'Sem priming: o gás vem do açúcar que sobrou. Os limites são os citados pela UFPB (IN 34/2012) – confira a vigência.',
      requisitos: [{ ponto: 'garrafa-teste', ensaio: 'teor alcoólico', descricao: 'Teor alcoólico válido' }, { ponto: 'garrafa-teste', ensaio: 'acidez volátil', descricao: 'Acidez volátil válida' }, { ponto: 'garrafa-teste', ensaio: 'CO2', descricao: 'Leitura de CO₂ da garrafa' }],
      decisao: {
        pergunta: 'Liberar o hidromel?',
        previsao: { pergunta: 'O gás do hidromel engarrafado vem de…', opcoes: ['Fermentação do açúcar residual na garrafa', 'CO₂ adicionado', 'Do mel'] },
        dados: (app) => [linhaDado(ultimo(app, 'garrafa-teste', 'teor alcoólico')), linhaDado(ultimo(app, 'garrafa-teste', 'acidez volátil')), linhaDado(ultimo(app, 'garrafa-teste', 'CO2'))],
        opcoes: [{ id: 'liberar', label: 'Liberar', aplicar: (app) => { const a = ultimoValido(app, 'garrafa-teste', 'teor alcoólico'), v = ultimoValido(app, 'garrafa-teste', 'acidez volátil'); const avMeq = v ? (v.resultado.valor * 1000 * 10) / 60 : 999; const ok = a && a.resultado.valor >= 4 && a.resultado.valor <= 14 && avMeq <= 20; if (ok) app.lote.status = 'liberado'; return { aceita: !!ok, texto: `Teor ${a?.resultado.valor ?? '—'} % v/v (faixa 4–14); AV ${round(avMeq, 1)} meq/L (máx. 20).`, certo: !!ok }; } }, { id: 'reter', label: 'Reter', aplicar: () => ({ aceita: false, texto: 'Retido.', certo: null }) }],
        justificativas: ['Teor e acidez volátil válidos dentro dos limites citados', 'Formou gás, então está pronto', 'Passaram 10 dias'],
      },
    }),
  ],
};
