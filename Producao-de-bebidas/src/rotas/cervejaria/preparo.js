// Etapas de preparo da cervejaria (compartilhadas por cerveja e uísque): maltagem, moagem e água cervejeira.
import { Celula, PROPS_AGUA } from '../../sim/celula.js';
import { round, clamp } from '../../sim/chem.js';
import { estacaoPadrao, pontoVaso, ponto, fmtH } from '../comum.js';
import { moinho, tambor, estufa } from '../../estacoes/maquinas.js';
import { tanque } from '../../render/kit.js';

export function etapaMaltagem() {
  return {
    id: 'maltagem', titulo: 'Maltagem', local: 'maltaria', fonte: 'aula whisky (whisky 1.pdf) p.9–12; livro cerveja (Hornink) PDF p.23',
    objetivo: 'Transformar cevada em malte: macerar até ~45 % de umidade, germinar no tambor (~5 dias) e secar na estufa até ~4,5 % sem queimar as enzimas.',
    dica: 'Avance o tempo e acompanhe a umidade. Na estufa, ar quente demais desnatura as enzimas que a mosturação vai usar.',
    estacao: estacaoPadrao,
    montar(ctx) {
      const { app, lote, dados } = ctx;
      const st = (dados.malte ||= { fase: 'cevada', umidade: 12, imersa: false, germH: 0, girando: false, estufa: false, tEstufa: 60, enzimas: 0, secoH: 0, maxT: 0 });
      const tq = tanque({ nome: 'Tanque de maceração', raio: 0.6, altura: 1.3, aberto: true, getNivel: () => (st.imersa ? 0.85 : 0), getCor: () => 0xb8d6e8, maquina: 'maceracao' });
      tq.position.set(-3.2, 0, 0);
      const tb = tambor({ getGirando: () => st.girando }); tb.position.set(0, 0, 0);
      const es = estufa({ getAquecendo: () => st.estufa, getTemp: () => (st.estufa ? st.tEstufa : 25) }); es.position.set(3.2, 0, 0);
      const leit = () => [
        { label: 'Umidade do grão (pesagem de amostra)', valor: `${round(st.umidade, 1)} %`, estado: 'info' },
        { label: 'Fase', valor: st.fase, estado: 'info' },
        { label: 'Germinação acumulada', valor: fmtH(st.germH), estado: 'info' },
        { label: 'Poder enzimático (relativo)', valor: `${Math.round(st.enzimas * 100)} %`, estado: st.enzimas > 0.6 ? 'ok' : 'alerta' },
      ];
      return {
        extras: [
          { obj: tq, maquina: { id: 'maceracao', nome: 'Tanque de maceração (steeping)', controles: () => [{ id: 'imersa', tipo: 'toggle', label: 'Grão imerso em água', valor: st.imersa, enabled: st.fase === 'cevada' || st.fase === 'maceração', motivo: 'Maceração já encerrada.', acao: (x) => { st.imersa = x; st.fase = 'maceração'; app.registrar(`Maceração: ${x ? 'grão imerso' : 'água drenada (descanso ao ar)'}`); } }], leituras: leit } },
          { obj: tb, maquina: { id: 'tambor', nome: 'Tambor de germinação', controles: () => [{ id: 'girar', tipo: 'toggle', label: 'Girar tambor (ventilação forçada)', valor: st.girando, enabled: st.umidade >= 40 && st.fase !== 'estufagem', motivo: st.fase === 'estufagem' ? 'Já na estufa.' : 'Grão ainda seco para germinar (macere até ~45 %).', acao: (x) => { st.girando = x; st.imersa = false; st.fase = 'germinação'; } }], leituras: leit } },
          { obj: es, maquina: { id: 'estufa', nome: 'Estufa (kilning)', controles: () => [{ id: 'aquecer', tipo: 'toggle', label: 'Ar quente', valor: st.estufa, enabled: st.germH >= 24, motivo: 'Germine antes de secar.', acao: (x) => { st.estufa = x; st.girando = false; st.fase = 'estufagem'; } }, { id: 'temp', tipo: 'slider', label: 'Temperatura do ar', valor: st.tEstufa, min: 40, max: 110, passo: 1, unidade: '°C', enabled: true, acao: (x) => { st.tEstufa = x; } }], leituras: leit } },
        ],
        tempo: { titulo: 'Avançar a maltagem', botoes: [6, 12, 24] },
        avancar(h) {
          if (st.imersa) st.umidade += (47 - st.umidade) * (1 - Math.exp(-h / 16));
          if (st.girando && st.umidade >= 40) { st.germH += h; st.enzimas = clamp(st.germH / 120, 0, 1); }
          if (!st.girando && !st.imersa && !st.estufa && st.umidade >= 40 && st.fase === 'germinação') st.germH += h * 0.3;
          if (st.estufa) {
            st.secoH += h; st.maxT = Math.max(st.maxT, st.tEstufa);
            st.umidade += (4.5 - st.umidade) * (1 - Math.exp((-h * (st.tEstufa / 60)) / 12));
            if (st.tEstufa > 85) st.enzimas = Math.max(0, st.enzimas - (0.04 * h * (st.tEstufa - 85)) / 10);
          }
        },
        camera: { alvo: { x: 0, y: 1.1, z: 0 }, raio: 11.4, theta: 0.28, phi: 1.1 },
        concluir() {
          if (st.umidade > 6) return { ok: false, motivo: `Umidade ${round(st.umidade, 1)} %: seque até ~4,5 % na estufa.` };
          if (st.germH < 72) return { ok: false, motivo: 'Germinação curta (o slide indica ~5 dias).' };
          lote.props.enzimasAtivas = st.enzimas;
          lote.props.umidadeGrao = st.umidade;
          app.registrar(`Malte pronto: umidade ${round(st.umidade, 1)} %, poder enzimático ${Math.round(st.enzimas * 100)} %${st.maxT > 85 ? ' (estufa quente demais)' : ''}`);
          return { ok: true };
        },
      };
    },
  };
}

export function etapaMoagem(cfg) {
  return {
    id: 'moagem', titulo: 'Moagem do malte', local: 'brassagem', fonte: 'apostila SIA p.3; slides cerveja p.20, 36; aula whisky p.14, 18',
    objetivo: `Moer ${cfg.kg} kg de malte no moinho de rolos: casca preservada e endosperma exposto, sem finos.`,
    dica: 'A folga entre os rolos decide a moagem: fechada demais faz farinha (finos) e atrapalha a filtração; aberta demais deixa grãos inteiros. A escala da folga é relativa.',
    estacao: estacaoPadrao,
    montar(ctx) {
      const { app, lote, dados } = ctx;
      const st = { ligado: false, gap: 1.0, kgRest: cfg.kg, moido: 0 };
      const ob = moinho({ getLigado: () => st.ligado && st.kgRest > 0, getGap: () => st.gap });
      return {
        extras: [{ obj: ob, maquina: { id: 'moinho', nome: 'Moinho de 2 rolos', controles: () => [{ id: 'gap', tipo: 'slider', label: 'Folga entre rolos (escala relativa)', valor: st.gap, min: 0.5, max: 1.6, passo: 0.05, fmt: (x) => (x < 0.8 ? `${x.toFixed(2)} (fechada)` : x > 1.3 ? `${x.toFixed(2)} (aberta)` : `${x.toFixed(2)} (média)`), enabled: !st.ligado, motivo: 'Desligue para ajustar a folga.', acao: (x) => { st.gap = x; } }, { id: 'motor', tipo: 'toggle', label: 'Motor', valor: st.ligado, enabled: true, acao: (x) => { st.ligado = x; app.registrar(`Moinho ${x ? 'ligado' : 'desligado'} (folga ${st.gap})`); } }], leituras: () => [{ label: 'Malte a moer', valor: `${round(st.kgRest, 2)} kg`, estado: 'info' }, { label: 'Aparência da moagem (peneira)', valor: st.moido ? (dados.finos > 0.25 ? 'muita farinha (finos)' : dados.inteiros > 0.25 ? 'muitos grãos inteiros' : 'cascas inteiras, endosperma exposto') : '—', estado: st.moido && (dados.finos > 0.25 || dados.inteiros > 0.25) ? 'alerta' : 'info' }] } }],
        pontos: [ponto('malte-moido', 'Malte moído (peneira)', () => (st.moido > 0 ? { ...lote.props, brix: 0, amido: 1 } : null), { volumeML: 50 })],
        camera: { alvo: { x: 0, y: 0.8, z: 0.3 }, raio: 3.5, theta: 0.6, phi: 1.1 },
        ativo: () => st.ligado,
        guia: () => ({ kgRest: st.kgRest }),
        passo(dtMin) { if (!st.ligado || st.kgRest <= 0) return; const kg = Math.min(st.kgRest, 0.5 * dtMin); st.kgRest -= kg; st.moido += kg; dados.finos = clamp((0.9 - st.gap) * 1.2 + 0.08, 0, 0.8); dados.inteiros = clamp((st.gap - 1.25) * 1.2, 0, 0.8); },
        concluir() { if (st.kgRest > 0.01) return { ok: false, motivo: 'Ainda há malte no moinho.' }; if (st.ligado) return { ok: false, motivo: 'Desligue o moinho.' }; lote.props.massaKg = cfg.kg; return { ok: true }; },
      };
    },
  };
}

export function etapaAgua(cfg) {
  return {
    id: 'agua', titulo: 'Preparo da água', local: 'brassagem', fonte: 'apostila SIA p.3 e p.9; slides cerveja p.14–15',
    objetivo: `Separar água potável sem cloro (${cfg.brassagemL} L para a brassagem e ${cfg.lavagemL} L para lavagem), aquecer a da brassagem ao primeiro patamar e a de lavagem a ~76–78 °C. Conferir o pH.`,
    dica: 'Meça o pH da água e confira novamente após misturar o malte. O pH da mostura afeta a atividade das enzimas.',
    estacao: estacaoPadrao,
    requisitos: [{ ponto: 'agua-cervejeira', ensaio: 'pH', descricao: 'pH válido da água cervejeira' }],
    montar(ctx) {
      const { dados } = ctx;
      const cel = new Celula({
        vasos: {
          brass: { nome: 'Tina de brassagem', cap: cfg.brassagemL * 1.5, vol: cfg.brassagemL, props: { ...PROPS_AGUA, pH: cfg.pHagua ?? 6.8, tempC: 22 }, aquecedor: true, termostato: true, setpoint: cfg.t1 },
          lav: { nome: 'Panela de água de lavagem', cap: cfg.lavagemL * 1.4, vol: cfg.lavagemL, props: { ...PROPS_AGUA, pH: cfg.pHagua ?? 6.8, tempC: 22 }, aquecedor: true, termostato: true, setpoint: 76 },
        },
        linhas: [],
      });
      return {
        celula: cel,
        layout: { vasos: { brass: { x: -1.3, z: 0, raio: 0.45, altura: 0.7 }, lav: { x: 1.3, z: 0, raio: 0.35, altura: 0.55 } } },
        pontos: [pontoVaso(cel, 'brass', 'agua-cervejeira', 'Água cervejeira')],
        camera: { alvo: { x: 0, y: 0.75, z: 0 }, raio: 6.0, theta: 0.35, phi: 1.1 },
        guia: () => ({ t1: cfg.t1 }),
        concluir() {
          const b = cel.vasos.brass;
          const l = cel.vasos.lav;
          if (Math.abs(b.props.tempC - cfg.t1) > 2) return { ok: false, motivo: `Leve a água da brassagem a ${cfg.t1} °C (termostato).` };
          if (l.props.tempC < 74) return { ok: false, motivo: 'Aqueça a água de lavagem a ~76 °C.' };
          dados.aguaBrass = { vol: b.vol, props: { ...b.props } };
          dados.aguaLav = { vol: l.vol, props: { ...l.props } };
          return { ok: true };
        },
      };
    },
  };
}
