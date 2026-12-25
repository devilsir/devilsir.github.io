// Etapas de acabamento da cervejaria: maturação a frio e priming/envase/refermentação na garrafa.
import { Celula } from '../../sim/celula.js';
import { passoFermentacao, PERFIS_FERMENTACAO, volumesTotais } from '../../sim/process.js';
import { round, priming as calcPriming, volumesCO2, acucarGLPorBrix } from '../../sim/chem.js';
import { corLiquido } from '../../sim/cores.js';
import { estacaoPadrao, pontoVaso, ponto, dosagem, ultimoValido, ultimo, linhaDado } from '../comum.js';
import { envasadora } from '../../estacoes/maquinas.js';
import { manometro } from '../../render/kit.js';
import { rotuladorDoLote } from '../etapas/finalizacao.js';

export function pressaoGarrafa(p) {
  if (!p) return 0;
  const vol = volumesTotais(p);
  return Math.max(0, vol / volumesCO2(20, 1) - 1);
}

function avaliarPriming(app) {
  const c = ultimoValido(app, 'garrafa-teste', 'CO2');
  const pr = c?.resultado.pMan ?? 0;
  const ok = pr >= 1.5 && pr <= 2.0;
  if (ok) app.lote.status = 'liberado';
  return {
    aceita: ok,
    texto: `Pressão medida ${pr} atm (SIA: 1,5–2,0 atm). ${ok ? 'Carbonatação natural concluída.' : pr < 1.5 ? 'Ainda pouco gás: aguarde.' : 'Gás em excesso: risco de garrafas estourarem.'}`,
    certo: ok,
  };
}

export function etapaMaturacao(cfg) {
  return {
    id: 'maturacao', titulo: cfg.titulo || 'Maturação', local: 'adega fria', fonte: cfg.fonte, objetivo: cfg.objetivo, dica: cfg.dica,
    estacao: estacaoPadrao, requisitos: cfg.requisitos,
    montar(ctx) {
      const { lote } = ctx;
      const cel = new Celula({ vasos: { mat: { nome: cfg.nomeVaso || 'Tanque de maturação', cap: lote.props.volumeL * 1.3, vol: lote.props.volumeL, props: { ...lote.props }, camisa: true, setpoint: cfg.setpoint } }, linhas: [] });
      const v = cel.vasos.mat;
      let dias = 0;
      return {
        celula: cel, layout: { vasos: { mat: { x: 0, z: 0, raio: 0.55, altura: 1.3, conico: true } } },
        pontos: [pontoVaso(cel, 'mat', cfg.pontoId || 'maturada', cfg.pontoLabel || 'Bebida em maturação')],
        tempo: { titulo: 'Avançar a maturação', botoes: [24, 24 * 7] },
        leiturasGerais: () => [{ label: 'Dias em maturação', valor: round(dias, 1), estado: 'info' }],
        avancar(h) {
          dias += h / 24;
          if (v.resfriando) v.props.tempC += (v.setpoint - v.props.tempC) * (1 - Math.exp(-h / 6)); else v.props.tempC += (20 - v.props.tempC) * (1 - Math.exp(-h / 12));
          const frio = v.props.tempC <= cfg.tMax + 0.5;
          v.props.diacetil = Math.max(0, (v.props.diacetil ?? 0.6) * Math.exp(-h / (frio ? 90 : 60)));
          v.props.turbidez = Math.max(2, v.props.turbidez * Math.exp(-h / (frio ? 70 : 200)));
          cfg.aoAvancar?.(v, h);
        },
        camera: { alvo: { x: 0, y: 1, z: 0 }, raio: 4, theta: 0.5, phi: 1.1 },
        guia: () => ({ dias, diasMin: cfg.diasMin, setpoint: cfg.setpoint, tMax: cfg.tMax ?? 99 }),
        concluir() {
          if (dias < cfg.diasMin - 1e-6) return { ok: false, motivo: `Matura por pelo menos ${cfg.diasMin} dias (feito: ${round(dias, 1)}).` };
          if (cfg.tMax != null && v.props.tempC > cfg.tMax + 1) return { ok: false, motivo: `Temperatura ${round(v.props.tempC, 1)} °C acima da faixa ${cfg.tMin}–${cfg.tMax} °C.` };
          Object.assign(lote.props, v.props, { volumeL: v.vol });
          return { ok: true };
        },
      };
    },
  };
}

export function etapaPrimingEnvase(cfg) {
  const comPriming = cfg.priming !== false;
  return {
    id: 'envase', titulo: cfg.titulo || 'Priming, envase e refermentação', local: 'envase', fonte: cfg.fonte || 'apostila SIA p.7 e p.10; slides cerveja p.104–105',
    objetivo: cfg.objetivo || 'Adicionar a solução de priming (1 mL por 100 mL de cerveja), envasar, fechar e manter ~10 dias em temperatura ambiente: a levedura gera CO₂ dentro da garrafa até 1,5–2,0 atm no manômetro.',
    dica: cfg.dica || 'Aqui o gás é GERADO pela fermentação (diferente do refrigerante, em que o CO₂ é adicionado).',
    estacao: estacaoPadrao,
    requisitos: cfg.requisitos || [{ ponto: 'garrafa-teste', ensaio: 'CO2', descricao: 'Leitura do manômetro/CO₂ da garrafa-teste' }, { ponto: 'garrafa-teste', ensaio: 'teor alcoólico', descricao: 'Teor alcoólico válido da cerveja pronta' }],
    decisao: cfg.decisao || {
      pergunta: 'Liberar as garrafas?',
      previsao: { pergunta: 'Se o priming fosse dobrado, a pressão na garrafa seria…', opcoes: ['Maior (risco de excesso de gás)', 'A mesma', 'Menor'] },
      dados: (app) => [linhaDado(ultimo(app, 'garrafa-teste', 'CO2')), linhaDado(ultimo(app, 'garrafa-teste', 'teor alcoólico')), `Dias de refermentação: ${round(app.estado.dados.refer?.dias ?? 0, 1)}`],
      opcoes: [{ id: 'liberar', label: 'Liberar (gás na faixa)', aplicar: (app) => avaliarPriming(app) }, { id: 'aguardar', label: 'Aguardar mais dias', aplicar: () => ({ aceita: false, texto: 'Garrafas continuam em refermentação.', certo: null }) }],
      justificativas: ['A pressão medida ficou entre 1,5 e 2,0 atm e o teor foi medido com método válido', 'Passaram 10 dias', 'A garrafa fez barulho ao abrir'],
    },
    montar(ctx) {
      const { app, lote, dados } = ctx;
      const r = (dados.refer ||= { primingML: 0, dias: 0, cont: 0, ligada: false });
      const cel = new Celula({
        vasos: {
          pulmao: {
            nome: 'Tanque de envase', cap: lote.props.volumeL * 1.2, vol: lote.props.volumeL, props: { ...lote.props },
            extra: {
              dosagens: !comPriming ? [] : [dosagem({ id: 'priming', label: 'Solução de priming (280 g/400 mL)', unidade: 'mL', min: 0, max: 2000, passo: 10, inicial: Math.round(calcPriming(lote.props.volumeL).mlSolucao), aplicar: (v, q) => { r.primingML += q; const gAcucar = (q * 280) / 400; v.props.naoFermentaveisGL = Math.min(v.props.naoFermentaveisGL ?? 0, acucarGLPorBrix(v.props.brix)); v.props.brix += gAcucar / v.vol / 10; v.vol += q / 1000; app.registrar(`Priming: ${q} mL (${round(gAcucar, 1)} g de sacarose)`); } })],
            },
          },
        },
        linhas: [],
      });
      const v = cel.vasos.pulmao;
      const garrafa = { props: null };
      const rotulador = rotuladorDoLote(ctx, 600);
      const en = envasadora({ getLigada: () => r.ligada && v.vol >= 0.6, getCor: () => corLiquido(v.props), getContagem: () => r.cont, getRotulo: rotulador.ler });
      en.position.set(2.2, 0, 0);
      const man = manometro({ get: () => pressaoGarrafa(garrafa.props), max: 4, unidade: 'atm', rotulo: 'garrafa' }); man.position.set(4.6, 1.3, 0.3);
      return {
        celula: cel, layout: { vasos: { pulmao: { x: -1.6, z: 0, raio: 0.5, altura: 1.2 } } },
        extras: [
          { obj: en, maquina: { id: 'envasadora', nome: 'Envasadora + arrolhador (600 mL)', rotulador, controles: () => [{ id: 'liga', tipo: 'toggle', label: 'Envasar', valor: r.ligada, enabled: !comPriming || r.primingML > 0, motivo: 'Adicione o priming antes de envasar (sem priming não há gás na garrafa).', acao: (x) => { r.ligada = x; if (x && !garrafa.props) garrafa.props = { ...v.props }; } }], leituras: () => [{ label: 'Garrafas', valor: r.cont, estado: 'info' }] } },
          { obj: man, maquina: { id: 'garrafa', nome: 'Garrafa-teste com manômetro', controles: () => [], leituras: () => [{ label: 'Pressão (manométrica)', valor: garrafa.props ? `${round(pressaoGarrafa(garrafa.props), 2)} atm a 20 °C` : '—', estado: 'info' }, { label: 'Dias em temperatura ambiente', valor: round(r.dias, 1), estado: 'info' }] } },
        ],
        pontos: [ponto('garrafa-teste', 'Garrafa-teste (aberta para análise)', () => (garrafa.props ? { ...garrafa.props } : null), { volumeML: 600, obj: man })],
        tempo: { titulo: 'Refermentação na garrafa', botoes: [24, 24 * 5] },
        avancar(h) { if (!garrafa.props) return; r.dias += h / 24; const g = { props: garrafa.props }; garrafa.props.leveduraViab = Math.max(garrafa.props.leveduraViab, cfg.levedGarrafa ?? 0.6); passoFermentacao(g, h, PERFIS_FERMENTACAO.priming, { fechado: true }); garrafa.props.tempC = 20; },
        ativo: () => r.ligada && v.vol >= 0.6,
        passo(dtMin) { if (!(r.ligada && v.vol >= 0.6)) return; const n = Math.min(Math.floor(v.vol / 0.6), Math.max(1, Math.round(dtMin * 4))); v.vol -= n * 0.6; r.cont += n; },
        camera: { alvo: { x: 0.7, y: 1, z: 0 }, raio: 8.4, theta: 0.3, phi: 1.1 },
        concluir() { if (!r.cont) return { ok: false, motivo: 'Envase as garrafas.' }; lote.status = 'envasado'; lote.props = { ...garrafa.props, volumeL: r.cont * 0.6 }; dados.envase = { cont: r.cont }; return { ok: true }; },
      };
    },
  };
}
