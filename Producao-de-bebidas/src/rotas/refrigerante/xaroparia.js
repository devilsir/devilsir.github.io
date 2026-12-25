// Refrigerante – etapas iniciais (xaroparia): recebimento, xarope simples e xarope composto.
import { Celula, PROPS_AGUA, misturar } from '../../sim/celula.js';
import { round, rhoSolucaoAcucar } from '../../sim/chem.js';
import { CORES } from '../../sim/cores.js';
import { estacaoPadrao, pontoVaso, dosagem, ultimo, ultimoValido, linhaDado } from '../comum.js';
import { trocador, balanca } from '../../estacoes/maquinas.js';

// Especificação do produto (didática: a aula traz o exemplo 52,6 → 10,50 °Brix e a proporção 5:1; acidez e CO2-alvo não constam).
export const ESPEC = { brixXarope: 52.6, brixBebida: 10.5, tolBrix: 0.3, acidez: [27, 33], co2: [3.4, 4.2], proporcao: 5 };
const EQ_CITRICO = 64.04; // g/eq (192,12/3)

function avaliarXarope(app) {
  const v = app.estacao.celula.vasos.comp.props;
  const d = app.estado.dados;
  const b = ultimoValido(app, 'xarope-composto', 'brix');
  const a = ultimoValido(app, 'xarope-composto', 'acidez titulável');
  const okB = b && Math.abs(b.resultado.valor - ESPEC.brixXarope) <= 0.4;
  const okA = a && a.resultado.valor >= ESPEC.acidez[0] * 6 && a.resultado.valor <= ESPEC.acidez[1] * 6;
  const t = `°Brix real ${round(v.brix, 2)}, acidez real ${round(v.taMeqL, 0)} meq/L.${d.precipitou ? ' Benzoato entrou depois do ácido: turvação.' : ''}`;
  return { aceita: true, texto: t, certo: !!(okB && okA && !d.precipitou) };
}

export const etapaRecebimentoRefri = {
  id: 'recebimento', titulo: 'Recebimento dos insumos', local: 'recebimento', fonte: 'aula refrigerantes img. 3–7, 39–43 (ingredientes, sacarose, conservantes, CO₂); roteiro prático (polpa de maracujá)',
  objetivo: 'Conferir os insumos: água potável tratada, açúcar cristal seco, polpa de maracujá, ácido cítrico, benzoato de sódio, aroma, corante e CO₂ de alta pureza. Medir o pH da água recebida.',
  dica: 'A fase agrícola do açúcar (cana) está na rota da cachaça; o material de refrigerantes começa no recebimento.',
  estacao: estacaoPadrao,
  requisitos: [{ ponto: 'agua-recebida', ensaio: 'pH', descricao: 'pH válido da água recebida' }],
  montar(ctx) {
    const { app, dados } = ctx;
    const ins = (dados.insumos ||= { conferidos: {} });
    const itens = [['acucar', 'Açúcar cristal (cana ou beterraba; seco)'], ['polpa', 'Polpa de maracujá'], ['citrico', 'Ácido cítrico'], ['benzoato', 'Benzoato de sódio (≤ 0,05 g/100 mL)'], ['aroma', 'Aroma'], ['corante', 'Corante'], ['co2', 'CO₂ (elevado grau de pureza)']];
    const cel = new Celula({ vasos: { agua: { nome: 'Água potável tratada', cap: 1500, vol: 1200, props: { ...PROPS_AGUA, pH: 7.1 } } }, linhas: [] });
    const ob = balanca({ getKg: () => (ins.conferidos.acucar ? 150 : 0), carga: 'sacos' }); ob.position.set(2.2, 0, 0);
    return {
      celula: cel, layout: { vasos: { agua: { x: -1.6, z: 0, raio: 0.8, altura: 1.8 } } },
      extras: [{ obj: ob, maquina: { id: 'insumos', nome: 'Conferência de insumos', controles: () => itens.map(([k, n]) => ({ id: k, tipo: 'toggle', label: n, valor: !!ins.conferidos[k], rotuloOn: 'conferido', rotuloOff: 'pendente', enabled: true, acao: (x) => { ins.conferidos[k] = x; app.registrar(`${n}: ${x ? 'conferido' : 'pendente'}`); } })), leituras: () => [{ label: 'Origem agrícola do açúcar', valor: 'Veja o canavial na rota da cachaça.', estado: 'info' }] } }],
      placa: { texto: 'Esta rota começa no RECEBIMENTO: o material de refrigerantes não descreve a fase agrícola dos insumos.', pos: [0, 2.6, -3], w: 3.6, h: 0.8 },
      pontos: [pontoVaso(cel, 'agua', 'agua-recebida', 'Água potável recebida')],
      camera: { alvo: { x: 0, y: 1, z: 0 }, raio: 7, theta: 0.3, phi: 1.1 },
      concluir() { const falta = itens.filter(([k]) => !ins.conferidos[k]); return falta.length ? { ok: false, motivo: `Confira: ${falta.map((f) => f[1]).join(', ')}` } : { ok: true }; },
    };
  },
};

export const etapaXaropeSimples = {
  id: 'xarope-simples', titulo: 'Xarope simples (xaroparia)', local: 'xaroparia', fonte: 'aula refrigerantes img. 44–46 (60 °Brix; dissolução a 60 °C, 85 °C/5 min; carvão ativado 2–5 g/kg; terra diatomácea; filtro de placas; trocador)',
  objetivo: 'Dissolver açúcar cristal em água até 60 °Brix no tanque dissolvedor, aquecer (60 °C para dissolver, depois 85 °C por 5 min), tratar com carvão ativado e terra diatomácea, filtrar e resfriar.',
  dica: 'Para 60 °Brix: massa de açúcar = 1,5 × massa de água. O refratômetro de 0–32 °Brix não lê xarope: troque a escala.',
  estacao: estacaoPadrao,
  requisitos: [{ ponto: 'xarope-simples', ensaio: 'brix', descricao: '°Brix válido do xarope simples' }],
  montar(ctx) {
    const { app, lote, dados } = ctx;
    const st = (dados.xs ||= { acucarKg: 0, dissolvido: 0, min85: 0, carvaoG: 0, terraG: 0 });
    const aguaL = 100;
    const cel = new Celula({
      vasos: {
        diss: {
          nome: 'Tanque dissolvedor/fervedor', cap: 220, vol: aguaL, props: { ...PROPS_AGUA, tempC: 22 }, aquecedor: true, termostato: true, agitador: true, setpoint: 60,
          extra: {
            dosagens: [
              dosagem({ id: 'acucar', label: 'Açúcar cristal', unidade: 'kg', min: 0, max: 200, passo: 1, inicial: 150, aplicar: (_v, q) => { st.acucarKg += q; app.registrar(`${q} kg de açúcar no dissolvedor`); } }),
              dosagem({ id: 'carvao', label: 'Carvão ativado', unidade: 'g', min: 0, max: 2000, passo: 10, inicial: 450, aplicar: (v, q) => { st.carvaoG += q; v.props.turbidez += 10; app.registrar(`${q} g de carvão ativado`); } }),
              dosagem({ id: 'terra', label: 'Terra diatomácea (auxiliar de filtração)', unidade: 'g', min: 0, max: 2000, passo: 10, inicial: 450, aplicar: (_v, q) => { st.terraG += q; app.registrar(`${q} g de terra diatomácea`); } }),
            ],
            sensores: [() => ({ label: 'Açúcar dissolvido (visual)', valor: st.acucarKg ? `${Math.round((st.dissolvido / st.acucarKg) * 100)} %` : '—', estado: 'info' }), () => ({ label: 'Tempo a ≥ 85 °C', valor: `${round(st.min85, 1)} min`, estado: st.min85 >= 5 ? 'ok' : 'info' })],
          },
        },
        frio: { nome: 'Tanque de xarope simples (frio)', cap: 220, vol: 0, props: { ...PROPS_AGUA, tempC: 20 } },
      },
      linhas: [{ id: 'X', de: 'diss', para: 'frio', bomba: true, valvulas: 1, vazao: 8, nome: 'Filtro de placas → trocador → tanque frio' }],
    });
    const d = cel.vasos.diss;
    const tr = trocador({ getAtivo: () => cel.linhas.X.vazaoAtual > 0, getTq: () => d.props.tempC, getTs: () => (cel.linhas.X.vazaoAtual > 0 ? 22 : d.props.tempC), titulo: 'Filtro de placas + trocador' });
    tr.position.set(0, 0, -1.3);
    const atualizarProps = () => {
      const m = st.dissolvido; const w = aguaL * 0.998;
      d.props.brix = (m / (m + w)) * 100;
      d.vol = (m + w) / rhoSolucaoAcucar(d.props.brix);
      d.props.cor = st.dissolvido > 0 ? CORES.xarope : CORES.agua;
    };
    return {
      celula: cel, layout: { vasos: { diss: { x: -2, z: 0, raio: 0.6, altura: 1.2 }, frio: { x: 2, z: 0, raio: 0.6, altura: 1.2 } } },
      extras: [{ obj: tr, maquina: { id: 'filtro', nome: 'Filtro de placas + trocador', controles: () => [], leituras: () => [{ label: 'Aparência do filtrado', valor: st.carvaoG > 0 && st.terraG > 0 ? 'límpido' : 'turvo/cor residual', estado: 'info' }] } }],
      pontos: [pontoVaso(cel, 'frio', 'xarope-simples', 'Xarope simples (tanque frio)'), pontoVaso(cel, 'diss', 'xarope-quente', 'Xarope no dissolvedor')],
      passo(dtMin) {
        if (d.vol > 0 && st.dissolvido < st.acucarKg && cel.linhas.X.transferido === 0) {
          const taxa = (d.agitando ? 1 : 0.15) * (d.props.tempC >= 60 ? 6 : d.props.tempC >= 40 ? 2 : 0.5);
          st.dissolvido = Math.min(st.acucarKg, st.dissolvido + taxa * dtMin);
          atualizarProps();
        }
        if (d.props.tempC >= 84.5) st.min85 += dtMin;
        if (cel.linhas.X.vazaoAtual > 0) { const f = cel.vasos.frio; f.props.tempC = 22; f.props.turbidez = st.carvaoG && st.terraG ? 1 : 20; f.props.contaminacao = st.min85 >= 5 ? 0 : 0.2; }
      },
      camera: { alvo: { x: 0, y: 0.8, z: 0 }, raio: 6, theta: 0.3, phi: 1.05 },
      concluir() {
        const f = cel.vasos.frio;
        if (st.dissolvido < st.acucarKg - 0.1) return { ok: false, motivo: 'Açúcar ainda não dissolvido (aqueça a 60 °C com agitação).' };
        if (st.min85 < 5) return { ok: false, motivo: 'Mantenha 85 °C por 5 min (elimina microrganismos).' };
        if (d.vol > 1) return { ok: false, motivo: 'Filtre e transfira o xarope ao tanque frio.' };
        if (!st.carvaoG || !st.terraG) return { ok: false, motivo: 'Use carvão ativado e terra diatomácea (2–5 g/kg de açúcar).' };
        Object.assign(lote.props, f.props, { volumeL: f.vol });
        return { ok: true };
      },
    };
  },
};

export const etapaXaropeComposto = {
  id: 'xarope-composto', titulo: 'Xarope composto', local: 'xaroparia', fonte: 'aula refrigerantes img. 10–14 (inversão; xarope concentrado; tabela 52,4–53,5 °Brix), 40–41, 47–49 (ordem de adição; controle do xarope)',
  objetivo: `Montar o xarope composto na ordem: xarope simples → conservante → acidulante → antioxidante → suco → aroma → corante, com agitação moderada. Ajustar a ${ESPEC.brixXarope} °Brix (bebida de ${ESPEC.brixBebida} °Brix a 5:1) e medir a acidez.`,
  dica: 'O benzoato pode precipitar em meio ácido: entra antes do acidulante. Guardar o xarope quente e ácido inverte a sacarose e o °Brix sobe (até 5 %).',
  estacao: estacaoPadrao,
  requisitos: [{ ponto: 'xarope-composto', ensaio: 'brix', descricao: '°Brix válido do xarope composto' }, { ponto: 'xarope-composto', ensaio: 'acidez titulável', descricao: 'Acidez titulável válida do xarope composto' }],
  decisao: {
    pergunta: 'O xarope composto atende ao controle (°Brix, acidez)?',
    previsao: { pergunta: 'Se este xarope ficar 2 dias aquecido antes do uso, o °Brix…', opcoes: ['Sobe (inversão)', 'Cai', 'Não muda'] },
    dados: (app) => [linhaDado(ultimo(app, 'xarope-composto', 'brix')), linhaDado(ultimo(app, 'xarope-composto', 'acidez titulável')), `Especificação: ${ESPEC.brixXarope} °Brix; acidez da bebida ${ESPEC.acidez.join('–')} meq/L → xarope ≈ ${ESPEC.acidez.map((x) => x * 6).join('–')} meq/L (×6 a 5:1)`, `Ordem de adição: ${(app.estado.dados.ordem || []).join(' → ')}`],
    opcoes: [{ id: 'aprovar', label: 'Aprovar o xarope', aplicar: (app) => avaliarXarope(app) }, { id: 'corrigir', label: 'Corrigir', aplicar: () => ({ aceita: false, texto: 'Ajuste e meça de novo.', certo: null }) }],
    justificativas: ['°Brix e acidez medidos (válidos) dentro da especificação e ordem de adição correta', 'Coloquei tudo de uma vez', 'O sabor estava bom'],
  },
  montar(ctx) {
    const { app, lote, dados } = ctx;
    const ordem = (dados.ordem ||= []);
    const ORDEM_CERTA = ['conservante', 'acidulante', 'antioxidante', 'suco', 'aroma', 'corante'];
    const add = (nome, fn) => (v, q) => {
      ordem.push(nome);
      fn(v, q);
      if (nome === 'acidulante' && !ordem.includes('conservante')) dados.erroOrdem = true;
      if (nome === 'conservante' && ordem.includes('acidulante')) { dados.precipitou = true; v.props.turbidez += 25; app.registrar('Benzoato adicionado em meio já ácido: turvação (precipitação).', 'alerta'); }
      app.registrar(`Adicionado: ${nome} (${q})`);
    };
    const misturarVol = (v, p, q) => { const r = misturar(v.props, v.vol, p, q); v.vol += q; return r; };
    const cel = new Celula({
      vasos: {
        comp: {
          nome: 'Tanque de xarope composto', cap: lote.props.volumeL * 1.4, vol: lote.props.volumeL, props: { ...lote.props }, agitador: true,
          extra: {
            dosagens: [
              dosagem({ id: 'benzoato', label: 'Conservante: benzoato de sódio', unidade: 'g', min: 0, max: 500, passo: 5, inicial: 180, aplicar: add('conservante', (v, q) => { v.props.benzoatoG = (v.props.benzoatoG ?? 0) + q; }) }),
              dosagem({ id: 'citrico', label: 'Acidulante: ácido cítrico', unidade: 'g', min: 0, max: 3000, passo: 10, inicial: 2050, aplicar: add('acidulante', (v, q) => { v.props.taMeqL += ((q / EQ_CITRICO) * 1000) / v.vol; v.props.pH = Math.min(v.props.pH, 2.9); }) }),
              dosagem({ id: 'ascorbico', label: 'Antioxidante: ácido ascórbico', unidade: 'g', min: 0, max: 200, passo: 5, inicial: 30, aplicar: add('antioxidante', (v, q) => { v.props.taMeqL += ((q / 176.12) * 1000) / v.vol; }) }),
              dosagem({ id: 'polpa', label: 'Suco: polpa de maracujá', unidade: 'L', min: 0, max: 40, passo: 0.5, inicial: 12, aplicar: add('suco', (v, q) => { const p = { ...PROPS_AGUA, brix: 13, taMeqL: 450, pH: 2.9, cor: '#f3c03a', turbidez: 30 }; Object.assign(v.props, misturarVol(v, p, q)); }) }),
              dosagem({ id: 'aroma', label: 'Aroma', unidade: 'mL', min: 0, max: 2000, passo: 10, inicial: 200, aplicar: add('aroma', (v, q) => { v.vol += q / 1000; }) }),
              dosagem({ id: 'corante', label: 'Corante', unidade: 'g', min: 0, max: 200, passo: 1, inicial: 10, aplicar: add('corante', (v) => { v.props.cor = CORES.xaropeComposto; }) }),
              dosagem({ id: 'agua', label: 'Água tratada (ajuste de °Brix)', unidade: 'L', min: 0, max: 30, passo: 0.1, inicial: 0, aplicar: (v, q) => { Object.assign(v.props, misturarVol(v, { ...PROPS_AGUA }, q)); app.registrar(`Ajuste: +${q} L de água`); } }),
            ],
            sensores: [() => ({ label: 'Ordem de adição', valor: ordem.join(' → ') || '—', estado: dados.precipitou ? 'erro' : 'info' })],
          },
        },
      },
      linhas: [],
    });
    return {
      celula: cel, layout: { vasos: { comp: { x: 0, z: 0, raio: 0.65, altura: 1.3 } } },
      pontos: [pontoVaso(cel, 'comp', 'xarope-composto', 'Xarope composto')],
      camera: { alvo: { x: 0, y: 0.8, z: 0 }, raio: 4, theta: 0.5, phi: 1.1 },
      concluir() { const v = cel.vasos.comp; if (!ORDEM_CERTA.every((x) => ordem.includes(x))) return { ok: false, motivo: `Falta adicionar: ${ORDEM_CERTA.filter((x) => !ordem.includes(x)).join(', ')}` }; Object.assign(lote.props, v.props, { volumeL: v.vol }); return { ok: true }; },
    };
  },
};
