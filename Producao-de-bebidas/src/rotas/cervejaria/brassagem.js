// Etapas de sala de brassagem (compartilhadas por cerveja e uísque): mosturação, filtração/lavagem, fervura e resfriamento.
import { Celula, PROPS_AGUA } from '../../sim/celula.js';
import { passoMostura } from '../../sim/process.js';
import { round } from '../../sim/chem.js';
import { CORES, corLiquido } from '../../sim/cores.js';
import { estacaoPadrao, pontoVaso, dosagem, ultimo, linhaDado } from '../comum.js';
import { trocador } from '../../estacoes/maquinas.js';

function avaliarMostura(app) {
  const v = app.estacao.celula.vasos.tina.props;
  const io = ultimo(app, 'mosto-fim', 'iodo');
  const certo = v.amido < 0.06 && io && !io.resultado.positivo;
  let t = `Amido restante (real): ${Math.round(v.amido * 100)} %; enzimas ativas ${Math.round(v.enzimasAtivas * 100)} %.`;
  if (v.amido >= 0.06) t += ' Ainda há amido: o mosto terá menos açúcar fermentescível e pode turvar.';
  if (v.amido >= 0.06 && v.enzimasAtivas < 0.3) t += ' As enzimas foram desnaturadas por temperatura alta antes de converter o amido (caso da lista 2).';
  else if (v.enzimasAtivas < 0.3) t += ' A inativação das enzimas ocorreu no patamar final (76 °C), depois da conversão: é o esperado.';
  return { aceita: true, texto: t, certo };
}

export function etapaMostura(cfg) {
  return {
    id: 'mostura', titulo: 'Mosturação (brassagem)', local: 'brassagem', fonte: cfg.fonte,
    objetivo: `Adicionar o malte moído à água e seguir a rampa ${cfg.rampa.map(([t, m]) => `${t} °C/${m} min`).join(' → ')}. As enzimas do malte convertem amido em açúcar: o °Brix sobe e o iodo deixa de ficar azul. Não há álcool nem CO₂ aqui.`,
    dica: 'Colete o mosto logo após adicionar o malte e de novo no fim: compare iodo e °Brix. Programe o termostato em cada patamar.',
    estacao: estacaoPadrao,
    requisitos: [{ ponto: 'mosto-inicio', ensaio: 'iodo', descricao: 'Teste do iodo no início da mostura' }, { ponto: 'mosto-fim', ensaio: 'iodo', descricao: 'Teste do iodo no fim da mostura' }, { ponto: 'mosto-fim', ensaio: 'brix', descricao: '°Brix válido no fim da mostura' }],
    decisao: {
      pergunta: 'A mostura pode ser encerrada?',
      previsao: { pergunta: 'Comparando início e fim da mostura, o que você espera ver?', opcoes: ['°Brix maior e iodo sem cor azul no fim', '°Brix menor e teor alcoólico maior no fim', 'Nenhuma mudança'] },
      dados: (app) => [linhaDado(ultimo(app, 'mosto-inicio', 'iodo'), 'Iodo início'), linhaDado(ultimo(app, 'mosto-inicio', 'brix'), '°Brix início'), linhaDado(ultimo(app, 'mosto-fim', 'iodo'), 'Iodo fim'), linhaDado(ultimo(app, 'mosto-fim', 'brix'), '°Brix fim'), `Registro da rampa: ${(app.estado.dados.rampa || []).map((r) => `${r.t} °C ${round(r.min, 0)} min`).join(' · ') || '—'}`],
      opcoes: [
        { id: 'encerrar', label: 'Encerrar: iodo negativo, seguir para filtração', aplicar: (app) => avaliarMostura(app) },
        { id: 'prolongar', label: 'Prolongar o patamar de sacarificação e testar de novo', aplicar: () => ({ aceita: false, texto: 'Mostura prolongada.', certo: null }) },
        { id: 'enzima', label: 'Adicionar enzimas exógenas', aplicar: (app) => { const v = app.estacao.celula.vasos.tina; v.props.enzimasAtivas = 1; return { aceita: false, texto: 'Enzimas adicionadas. Mantenha o patamar e teste de novo.', certo: null }; } },
      ],
      justificativas: ['O iodo ficou negativo e o °Brix subiu em relação ao início', 'Já passou o tempo da receita', 'O mosto ficou mais escuro'],
    },
    montar(ctx) {
      const { app, lote, dados } = ctx;
      const ag = dados.aguaBrass || { vol: cfg.aguaL ?? (lote.props.volumeL > 0 ? lote.props.volumeL : 30), props: { ...PROPS_AGUA, tempC: cfg.rampa[0][0] } };
      dados.rampa = [];
      const cel = new Celula({
        vasos: {
          tina: {
            nome: 'Tina de mostura (fundo falso)', cap: ag.vol * 1.6, vol: ag.vol, props: { ...ag.props, cor: CORES.agua, enzimasAtivas: lote.props.enzimasAtivas ?? 1, amido: 0, extratoPotencialBrix: 0 }, aquecedor: true, termostato: true, agitador: true, setpoint: cfg.rampa[0][0],
            extra: {
              dosagens: [dosagem({
                id: 'malte', label: 'Adicionar malte moído', unidade: 'kg', min: 0, max: 20, passo: 0.1, inicial: cfg.kgMalte, habilitado: () => !dados.malteAdicionado,
                aplicar: (v, q) => {
                  dados.malteAdicionado = q;
                  const E = q * cfg.extratoPorKg;
                  v.props.amido = 1; v.props.extratoPotencialBrix = (100 * E) / (v.vol + E); v.props.cor = cfg.cor; v.props.turbidez = 60 + (dados.finos ?? 0.1) * 60; v.props.pH = cfg.pHmostura ?? 5.4; v.props.taMeqL = 20;
                  app.registrar(`${q} kg de malte adicionados à tina (${round(v.props.tempC, 1)} °C)`);
                },
              })],
              sensores: [() => ({ label: 'Patamar atual', valor: dados.rampa.length ? `${dados.rampa.at(-1).t} °C há ${round(dados.rampa.at(-1).min, 0)} min` : '—', estado: 'info' })],
            },
          },
        },
        linhas: [],
      });
      const v = cel.vasos.tina;
      return {
        celula: cel, layout: { vasos: { tina: { x: 0, z: 0, raio: 0.55, altura: 0.9 } } },
        corDe: (p) => corLiquido(p),
        pontos: [pontoVaso(cel, 'tina', 'mosto-inicio', 'Mosto no início (logo após o malte)', { volumeML: 300 }), pontoVaso(cel, 'tina', 'mosto-fim', 'Mosto ao fim da rampa', { volumeML: 300 })],
        camera: { alvo: { x: 0, y: 0.8, z: 0 }, raio: 3.6, theta: 0.5, phi: 1.1 },
        guia: () => ({ rampa: cfg.rampa, kgMalte: cfg.kgMalte }),
        passo(dtMin) {
          if (!dados.malteAdicionado) return;
          passoMostura({ props: v.props }, dtMin);
          const T = Math.round(v.props.tempC);
          const ult = dados.rampa.at(-1);
          if (!ult || Math.abs(ult.t - T) > 1.5) dados.rampa.push({ t: T, min: dtMin }); else ult.min += dtMin;
        },
        concluir() {
          if (!dados.malteAdicionado) return { ok: false, motivo: 'Adicione o malte.' };
          if (v.aquecendo) return { ok: false, motivo: 'Desligue o aquecimento.' };
          Object.assign(lote.props, v.props, { volumeL: v.vol });
          return { ok: true };
        },
      };
    },
  };
}

export function etapaFiltracao(cfg) {
  return {
    id: 'filtracao', titulo: 'Filtração e lavagem do bagaço', local: 'brassagem', fonte: 'apostila SIA p.5 e p.9; slides cerveja p.50',
    objetivo: 'Recircular o mosto pela torta de bagaço até clarear, transferir para a tina de fervura e lavar o bagaço com a água a ~76 °C (“chuveirinho”, sem quebrar a torta).',
    dica: 'Moagem com muitos finos deixa a recirculação lenta. O bagaço retém parte do líquido.',
    estacao: estacaoPadrao,
    requisitos: [{ ponto: 'mosto-filtrado', ensaio: 'brix', descricao: '°Brix válido do mosto na tina de fervura' }],
    montar(ctx) {
      const { app, lote, dados } = ctx;
      const retido = (dados.malteAdicionado ?? cfg.kgMalte) * 1.0;
      const lav = dados.aguaLav || { vol: cfg.lavagemL, props: { ...PROPS_AGUA, tempC: 76 } };
      const st = { recirc: false };
      const cel = new Celula({
        vasos: {
          tina: { nome: 'Tina de mostura (bagaço)', cap: lote.props.volumeL * 1.6, vol: lote.props.volumeL, props: { ...lote.props }, extra: { minimo: retido } },
          lav: { nome: 'Água de lavagem', cap: lav.vol * 1.3, vol: lav.vol, props: { ...lav.props } },
          ferv: { nome: 'Tina de fervura', cap: (lote.props.volumeL + lav.vol) * 1.2, vol: 0, props: { ...PROPS_AGUA, tempC: 60 } },
        },
        linhas: [
          { id: 'M', de: 'tina', para: 'ferv', bomba: true, valvulas: 1, vazao: 1.5, nome: 'Tina → fervura' },
          { id: 'L', de: 'lav', para: 'tina', bomba: false, valvulas: 1, vazao: 0.8, nome: 'Lavagem (chuveirinho)' },
        ],
      });
      const t = cel.vasos.tina;
      return {
        celula: cel, layout: { vasos: { lav: { x: -2.2, z: -0.6, raio: 0.35, altura: 0.6 }, tina: { x: 0, z: 0, raio: 0.55, altura: 0.9 }, ferv: { x: 2.3, z: 0, raio: 0.55, altura: 0.9 } } },
        extras: [{ obj: null, maquina: { id: 'recirc', nome: 'Recirculação pela torta', controles: () => [{ id: 'recirc', tipo: 'toggle', label: 'Recircular (bomba devolve o mosto ao topo da torta)', valor: st.recirc, enabled: t.vol > retido, motivo: 'Sem mosto livre na tina.', acao: (x) => { st.recirc = x; app.registrar(`Recirculação ${x ? 'ligada' : 'desligada'}`); } }], leituras: () => [{ label: 'Aparência do mosto na saída', valor: t.props.turbidez > 35 ? 'turvo' : t.props.turbidez > 12 ? 'clareando' : 'límpido', estado: t.props.turbidez > 35 ? 'alerta' : 'ok' }, { label: 'Retido no bagaço (estimado)', valor: `${round(retido, 1)} L`, estado: 'info' }] } }],
        pontos: [pontoVaso(cel, 'tina', 'mosto-tina', 'Mosto saindo da tina'), pontoVaso(cel, 'ferv', 'mosto-filtrado', 'Mosto na tina de fervura')],
        ativo: () => st.recirc,
        passo(dtMin) { if (st.recirc) t.props.turbidez = Math.max(2, t.props.turbidez - dtMin * 1.2 * (1 - (dados.finos ?? 0.1))); },
        camera: { alvo: { x: 0, y: 0.8, z: 0 }, raio: 7.2, theta: 0.3, phi: 1.1 },
        concluir() {
          const f = cel.vasos.ferv;
          if (cel.vasos.lav.vol > 0.2) return { ok: false, motivo: 'Use a água de lavagem no bagaço.' };
          if (t.vol > retido + 0.3) return { ok: false, motivo: 'Ainda há mosto livre na tina.' };
          if (f.props.turbidez > 20) return { ok: false, motivo: 'Mosto turvo na fervura: recircule mais antes de transferir.' };
          Object.assign(lote.props, f.props, { volumeL: f.vol });
          return { ok: true };
        },
      };
    },
  };
}

export function etapaFervura(cfg) {
  return {
    id: 'fervura', titulo: 'Fervura e lupulagem', local: 'brassagem', fonte: 'apostila SIA p.5 e p.8–10; slides cerveja p.61–65',
    objetivo: `Ferver ~${cfg.min} min com a tina ABERTA: esteriliza, inativa enzimas, volatiliza indesejáveis e extrai o amargor do lúpulo. Lúpulo de amargor no início; de aroma no fim.`,
    dica: `Receita SIA: ${cfg.lupuloG} g de lúpulo Saaz no total. Meça o °Brix do mosto fervido (extrato original).`,
    estacao: estacaoPadrao,
    requisitos: cfg.semLupulo ? [] : [{ ponto: 'mosto-fervido', ensaio: 'brix', descricao: '°Brix válido do mosto fervido' }],
    montar(ctx) {
      const { app, lote, dados } = ctx;
      const st = (dados.fervura ||= { min: 0, amargor: 0, aroma: 0, adicoes: [] });
      const cel = new Celula({
        vasos: {
          ferv: {
            nome: 'Tina de fervura', cap: lote.props.volumeL * 1.4, vol: lote.props.volumeL, props: { ...lote.props }, aquecedor: true, aberto: true,
            extra: { tetoTemp: 100, dosagens: cfg.semLupulo ? [] : [dosagem({ id: 'lup', label: 'Adicionar lúpulo agora', unidade: 'g', min: 0, max: 200, passo: 1, inicial: Math.round(cfg.lupuloG / 2), aplicar: (_v, q) => { st.adicoes.push({ g: q, aos: st.min }); app.registrar(`${q} g de lúpulo aos ${round(st.min, 0)} min de fervura`); } })] },
          },
        },
        linhas: [],
      });
      const v = cel.vasos.ferv;
      return {
        celula: cel, layout: { vasos: { ferv: { x: 0, z: 0, raio: 0.55, altura: 0.9 } } },
        pontos: [pontoVaso(cel, 'ferv', 'mosto-fervido', 'Mosto fervido')],
        leiturasGerais: () => [{ label: 'Tempo de fervura', valor: `${round(st.min, 0)} min`, estado: st.min >= cfg.min ? 'ok' : 'info' }, { label: 'Lúpulo adicionado', valor: st.adicoes.map((a) => `${a.g} g aos ${round(a.aos, 0)} min`).join(' · ') || '—', estado: 'info' }],
        camera: { alvo: { x: 0, y: 0.8, z: 0 }, raio: 3.4, theta: 0.5, phi: 1.1 },
        passo(dtMin) {
          if (v.props.tempC >= 99 && v.aquecendo) {
            st.min += dtMin;
            const ev = v.vol * 0.0013 * dtMin * v.potencia;
            v.props.brix *= v.vol / (v.vol - ev); v.vol -= ev;
            v.props.contaminacao = 0; v.props.enzimasAtivas = 0; v.props.leveduraViab = 0;
            v.props.turbidez = Math.max(3, v.props.turbidez - dtMin * 0.05);
          }
        },
        concluir() {
          if (st.min < cfg.min - 1) return { ok: false, motivo: `Ferva ${cfg.min} min (feito: ${round(st.min, 0)} min).` };
          if (v.aquecendo) return { ok: false, motivo: 'Desligue o fogo.' };
          const total = st.adicoes.reduce((a, b) => a + b.g, 0);
          st.amargor = st.adicoes.reduce((a, b) => a + b.g * Math.min(1, (st.min - b.aos) / 60), 0);
          st.aroma = st.adicoes.filter((a) => st.min - a.aos <= 10).reduce((a, b) => a + b.g, 0);
          if (!cfg.semLupulo && total === 0) return { ok: false, motivo: 'Nenhum lúpulo adicionado.' };
          Object.assign(lote.props, v.props, { volumeL: v.vol, amargorRel: st.amargor, aromaLupulo: st.aroma });
          return { ok: true };
        },
      };
    },
  };
}

export function etapaResfriamento(cfg) {
  return {
    id: 'resfriamento', titulo: 'Resfriamento e aeração', local: 'brassagem', fonte: `${cfg.fonteT}; slides cerveja p.86 (8–9 mg O₂/L); apostila SIA p.6`,
    objetivo: `Passar o mosto quente pelo trocador de placas até o fermentador a ${cfg.tMin}–${cfg.tMax} °C e oxigenar para a levedura (${cfg.aerar ? '8–9 mg/L de O₂' : 'sem aeração exigida'}).`,
    dica: 'Sem água fria no trocador, o mosto chega quente ao fermentador. O O₂ é para a fase de multiplicação da levedura; depois, a fermentação é anaeróbia.',
    estacao: estacaoPadrao,
    requisitos: [{ ponto: 'mosto-resfriado', ensaio: 'brix', descricao: '°Brix válido do mosto no fermentador (extrato original)' }],
    montar(ctx) {
      const { app, lote } = ctx;
      const st = { agua: false, ar: false };
      const cel = new Celula({
        vasos: {
          ferv: { nome: 'Tina de fervura', cap: lote.props.volumeL * 1.3, vol: lote.props.volumeL, props: { ...lote.props, tempC: 98 } },
          ferm: { nome: 'Fermentador', cap: lote.props.volumeL * 1.4, vol: 0, props: { ...PROPS_AGUA, o2mgL: 0, tempC: 20 } },
        },
        linhas: [{ id: 'T', de: 'ferv', para: 'ferm', bomba: true, valvulas: 1, vazao: cfg.vazao ?? 2, nome: 'Fervura → trocador → fermentador' }],
      });
      const tOut = () => (st.agua ? cfg.tAgua ?? 18 : cel.vasos.ferv.props.tempC - 8);
      const tr = trocador({ getAtivo: () => st.agua && cel.linhas.T.vazaoAtual > 0, getTq: () => cel.vasos.ferv.props.tempC, getTs: () => (cel.linhas.T.vazaoAtual > 0 ? tOut() : cel.vasos.ferv.props.tempC) });
      tr.position.set(0, 0, -1.2);
      return {
        celula: cel, layout: { vasos: { ferv: { x: -2, z: 0, raio: 0.55, altura: 0.9 }, ferm: { x: 2, z: 0, raio: 0.55, altura: 1.2, conico: true } } },
        extras: [{ obj: tr, maquina: { id: 'trocador', nome: 'Trocador de placas (chiller)', controles: () => [{ id: 'agua', tipo: 'toggle', label: 'Água fria no circuito do trocador', valor: st.agua, enabled: true, acao: (x) => { st.agua = x; } }, ...(cfg.aerar ? [{ id: 'ar', tipo: 'toggle', label: 'Injetar ar estéril no fermentador (compressor com filtro)', valor: st.ar, enabled: cel.vasos.ferm.vol > 0, motivo: 'Fermentador vazio.', acao: (x) => { st.ar = x; app.registrar(`Aeração ${x ? 'ligada' : 'desligada'}`); } }] : [])], leituras: () => [{ label: 'Saída do trocador', valor: cel.linhas.T.vazaoAtual > 0 ? `${round(tOut(), 1)} °C` : '—', estado: 'info' }, { label: 'O₂ dissolvido no fermentador (sensor)', valor: `${round(cel.vasos.ferm.props.o2mgL, 1)} mg/L`, estado: 'info' }] } }],
        pontos: [pontoVaso(cel, 'ferm', 'mosto-resfriado', 'Mosto resfriado no fermentador')],
        ativo: () => st.ar,
        passo(dtMin) { if (st.ar) cel.vasos.ferm.props.o2mgL = Math.min(9, cel.vasos.ferm.props.o2mgL + dtMin * 0.6); },
        aposMontar() {
          const cp = cel.subpasso.bind(cel);
          cel.subpasso = (dt) => { const src = cel.vasos.ferv.props; const T0 = src.tempC; src.tempC = tOut(); cp(dt); src.tempC = T0; };
        },
        camera: { alvo: { x: 0, y: 0.85, z: 0 }, raio: 7.2, theta: 0.35, phi: 1.05 },
        concluir() {
          const f = cel.vasos.ferm;
          if (cel.vasos.ferv.vol > 0.3) return { ok: false, motivo: 'Transfira todo o mosto.' };
          if (f.props.tempC < cfg.tMin - 1 || f.props.tempC > cfg.tMax + 1) return { ok: false, motivo: `Mosto a ${round(f.props.tempC, 1)} °C: precisa estar entre ${cfg.tMin} e ${cfg.tMax} °C para inocular.` };
          if (cfg.aerar && f.props.o2mgL < 7.5) return { ok: false, motivo: `O₂ dissolvido ${round(f.props.o2mgL, 1)} mg/L: o slide indica 8–9 mg/L.` };
          Object.assign(lote.props, f.props, { volumeL: f.vol });
          return { ok: true };
        },
      };
    },
  };
}
