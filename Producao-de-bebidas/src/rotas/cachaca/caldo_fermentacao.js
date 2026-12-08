// Cachaça – etapas intermediárias: tratamento do caldo, preparo do mosto e fermentação na dorna.
import { Celula, PROPS_AGUA } from '../../sim/celula.js';
import { round, clamp, aguaParaDiluir, brixPorAcucarGL, acucarGLPorBrix } from '../../sim/chem.js';
import { corLiquido } from '../../sim/cores.js';
import { estacaoPadrao, pontoVaso, dosagem, ultimoValido, ultimo, linhaDado, req, fmtH } from '../comum.js';
import { etapaFermentacao } from '../etapas.js';
import { decantador } from '../../estacoes/maquinas.js';
import { LISTA_CEPAS, obterCepa, prepararInoculo } from '../../sim/leveduras.js';

function avaliarMosto(app) {
  const m = ultimoValido(app, 'mosto', 'brix');
  const real = app.estacao.celula?.vasos.dorna.props.brix ?? 0;
  const ferm = app.estado.dados.fermentoGL;
  let texto = `°Brix real do mosto: ${round(real, 1)}.`;
  const certo = real >= 14 && real <= 16 && ferm >= 20 && ferm <= 25;
  if (real > 16) texto += ' Acima de 16 °Brix: fermentação mais lenta e risco de sobra de açúcar.';
  if (real < 14) texto += ' Abaixo de 14 °Brix: mais volume para destilar e menos álcool.';
  if (ferm < 20) texto += ` Fermento ${ferm} g/L: abaixo de 20–25 g/L (PRÁTICA cachaça) → partida lenta.`;
  if (ferm > 25) texto += ` Fermento ${ferm} g/L acima do recomendado.`;
  if (m && Math.abs(m.resultado.valor - real) > 0.5) texto += ` Sua leitura (${m.resultado.valor}) diferia do real: confira a calibração.`;
  return { aceita: true, texto, certo };
}

function avaliarFimFerm(app) {
  const v = app.estacao.celula.vasos.ferm.props;
  const m = ultimoValido(app, 'vinho', 'teor alcoólico');
  app.estado.dados.glMedidoVinho = m ? m.resultado.valor : null;
  const sobra = brixPorAcucarGL(Math.max(0, acucarGLPorBrix(v.brix) - (v.naoFermentaveisGL ?? 0)));
  let texto = `Açúcar fermentescível restante ≈ ${round(sobra, 1)} °Brix (o resto da leitura são sólidos não fermentescíveis e o efeito do etanol); teor real ${round(v.abv, 2)} % v/v. O cálculo do alambique usará o teor MEDIDO (${m?.resultado.valor ?? '—'} %).`;
  const certo = sobra < 0.8 && !!m;
  if (sobra >= 0.8) texto += ' Encerrou cedo: açúcar não convertido é álcool perdido.';
  return { aceita: true, texto, certo };
}

export const etapaTratamentoCaldo = {
  id: 'tratamento', titulo: 'Tratamento do caldo', local: 'engenho', fonte: 'PRÁTICA cachaça 2.2; aula 2 p.24–25; aula 4 p.31',
  objetivo: 'Bombear o caldo da caixa para o decantador e deixar decantar (retira bagacilho e terra). Depois medir °Brix e pH do caldo limpo.',
  dica: 'Abra a válvula da linha E ligue a bomba. Se ligar a bomba com a válvula fechada, nada passa: veja o painel.',
  estacao: estacaoPadrao,
  requisitos: [{ ponto: 'caldo-decantado', ensaio: 'brix', descricao: '°Brix válido do caldo decantado' }, { ponto: 'caldo-decantado', ensaio: 'pH', descricao: 'pH válido do caldo decantado' }],
  montar(ctx) {
    const { lote } = ctx;
    const V = lote.props.volumeL;
    const cel = new Celula({
      vasos: {
        caixa: { nome: 'Caixa de caldo', cap: V * 1.1, vol: V, props: { ...lote.props }, aberto: true },
        dec: { nome: 'Decantador', cap: V * 1.15, vol: 0, props: { ...PROPS_AGUA, tempC: 25 }, aberto: true, extra: { decanta: true } },
      },
      linhas: [{ id: '1', de: 'caixa', para: 'dec', bomba: true, valvulas: 1, vazao: 40, nome: 'Linha caixa → decantador' }],
    });
    const dec = cel.vasos.dec;
    const obj = decantador({ getNivel: () => cel.nivel('dec'), getCor: () => corLiquido(dec.props), getTurbidez: () => dec.props.turbidez });
    obj.position.set(2.3, 0, -1.6);
    let decantH = 0;
    return {
      celula: cel, layout: { vasos: { caixa: { x: -1.8, z: 0, raio: 0.6, altura: 1.0, pernas: false }, dec: { x: 1.6, z: 0, raio: 0.55, altura: 1.2, chave: 'inox' } } },
      extras: [{ obj, maquina: { id: 'decantador', nome: 'Decantador (chicanas)', controles: () => [], leituras: () => [{ label: 'Turbidez (aparência)', valor: dec.props.turbidez > 40 ? 'turvo com bagacilho' : dec.props.turbidez > 10 ? 'levemente turvo' : 'límpido', estado: 'info' }, { label: 'Tempo de decantação', valor: fmtH(decantH), estado: 'info' }] } }],
      pontos: [pontoVaso(cel, 'caixa', 'caldo-bruto', 'Caldo bruto (caixa)'), pontoVaso(cel, 'dec', 'caldo-decantado', 'Caldo decantado (saída do decantador)')],
      tempo: { titulo: 'Decantação', botoes: [0.5, 1, 2] },
      avancar(h) { if (dec.vol > 0) { decantH += h; dec.props.turbidez = Math.max(3, dec.props.turbidez * Math.exp(-h * 1.6)); } },
      camera: { alvo: { x: 0, y: 0.8, z: 0 }, raio: 7, theta: 0.3, phi: 1.05 },
      concluir: () => {
        if (cel.vasos.caixa.vol > 1) return { ok: false, motivo: 'Transfira todo o caldo para o decantador.' };
        if (dec.props.turbidez > 15) return { ok: false, motivo: 'Caldo ainda turvo: deixe decantar.' };
        if (cel.linhas['1'].bombaLigada) return { ok: false, motivo: 'Desligue a bomba.' };
        Object.assign(lote.props, dec.props, { volumeL: dec.vol });
        return { ok: true };
      },
    };
  },
};

export const etapaMostoCachaca = {
  id: 'mosto', titulo: 'Preparo do mosto e inoculação', local: 'fermentação', fonte: 'PRÁTICA cachaça 2.3; aula 3 p.7–9; aula prática 1 (Eq. 1); aula 2 p.26',
  objetivo: 'Diluir o caldo para 14–16 °Brix com água potável (C1·V1 = C2·V2), conferir pH (4,0–5,0) e inocular 20–25 g de fermento por litro.',
  dica: 'Calcule a água: V_água = V1·(C1/C2 − 1) usando o °Brix MEDIDO. Depois de diluir, meça de novo antes de inocular.',
  estacao: estacaoPadrao,
  requisitos: [{ ponto: 'mosto', ensaio: 'brix', descricao: '°Brix válido do mosto após diluição' }],
  decisao: {
    pergunta: 'O mosto pode receber o fermento?',
    previsao: { pergunta: 'Se o mosto ficar acima de 16 °Brix, o que tende a acontecer na fermentação?', opcoes: ['Fica mais lenta e pode sobrar açúcar', 'Fica mais rápida', 'Não muda nada'] },
    dados: (app) => [linhaDado(ultimo(app, 'caldo-decantado', 'brix'), 'Caldo'), linhaDado(ultimo(app, 'mosto', 'brix'), 'Mosto'), linhaDado(ultimo(app, 'mosto', 'pH'), 'pH do mosto'), `Fermento dosado: ${round(app.estado.dados.fermentoGL ?? 0, 1)} g/L`],
    opcoes: [
      { id: 'inocular', label: 'Mosto pronto: inocular e seguir para a fermentação', aplicar: (app) => avaliarMosto(app) },
      { id: 'corrigir', label: 'Corrigir de novo (diluir/medir)', aplicar: () => ({ aceita: false, texto: 'Continue ajustando e medindo.', certo: null }) },
    ],
    justificativas: ['O °Brix medido (válido) ficou entre 14 e 16', 'Calculei a água pela fórmula e não precisei medir', 'O pH estava na faixa 4–5', 'A cor do mosto parecia certa'],
  },
  montar(ctx) {
    const { app, lote, dados } = ctx;
    const V = lote.props.volumeL;
    dados.fermentoGL ??= 0;
    dados.cepaMostoCachaca ||= lote.props.leveduraCepa || 'ca11';
    const cel = new Celula({
      vasos: {
        agua: { nome: 'Caixa d’água potável', cap: V * 1.5, vol: V * 1.4, props: { ...PROPS_AGUA, tempC: 24 } },
        dorna: {
          nome: 'Dorna de fermentação',
          cap: V * 2.0,
          vol: V,
          props: { ...lote.props, leveduraCepa: dados.cepaMostoCachaca },
          aberto: true,
          extra: {
            dosagens: [dosagem({
              id: 'fermento',
              label: 'Fermento (CA-11 / caipira / pão / modificada) por L',
              unidade: 'g/L',
              min: 0,
              max: 40,
              passo: 1,
              inicial: 22,
              aplicar: (v, q) => {
                dados.fermentoGL += q;
                const res = prepararInoculo({
                  cepaId: dados.cepaMostoCachaca,
                  fubaFarelo: dados.cepaMostoCachaca === 'caipira',
                  brixMosto: v.props.brix,
                  pHMosto: v.props.pH,
                });
                const fator = clamp(dados.fermentoGL / 20, 0.1, 1);
                Object.assign(v.props, res, { leveduraViab: round(clamp(res.leveduraViab * fator, 0.05, 1), 3) });
                app.registrar(`Fermento ${obterCepa(dados.cepaMostoCachaca).nome}: +${q} g/L (total ${dados.fermentoGL} g/L · Viab. ${Math.round(v.props.leveduraViab * 100)}%)`);
              },
              habilitado: (v) => v.vol > 0,
            })],
          },
        },
      },
      linhas: [{ id: 'A', de: 'agua', para: 'dorna', bomba: true, valvulas: 1, vazao: 30, nome: 'Água → dorna (com hidrômetro)' }],
    });
    const dornaV = cel.vasos.dorna;
    return {
      celula: cel, layout: { vasos: { agua: { x: -2, z: 0, raio: 0.55, altura: 1.6 }, dorna: { x: 1.6, z: 0, raio: 0.85, altura: 1.5, aberto: true } } },
      extras: [{
        obj: null,
        maquina: {
          id: 'cepa-mosto-cachaca',
          nome: 'Escolha da Levedura (CA-11, Caipira, Pão, Modificada…)',
          controles: () => [{
            id: 'sel-cepa-mosto',
            tipo: 'escolha',
            label: 'Cepa p/ inoculação',
            valor: dados.cepaMostoCachaca,
            opcoes: LISTA_CEPAS.map((c) => [c.id, c.nome]),
            acao: (val) => {
              dados.cepaMostoCachaca = val;
              dornaV.props.leveduraCepa = val;
              lote.props.leveduraCepa = val;
            },
          }],
          leituras: () => {
            const cp = obterCepa(dados.cepaMostoCachaca);
            return [{ label: 'Perfil da cepa', valor: `${cp.notas}`, estado: cp.bebidasIdeais.includes('cachaca') ? 'ok' : 'alerta' }];
          },
        },
      }],
      pontos: [pontoVaso(cel, 'dorna', 'mosto', 'Mosto na dorna')],
      leiturasGerais: () => {
        const b = ultimoValido(app, 'caldo-decantado', 'brix');
        if (!b) return [{ label: 'Cálculo de diluição', valor: 'meça o °Brix do caldo decantado primeiro', estado: 'alerta' }];
        const C1 = b.resultado.valor;
        return [{ label: `Água para 15 °Brix (C1 = ${C1} medido; V1 = ${round(V, 0)} L)`, valor: `${round(aguaParaDiluir(C1, V, 15), 0)} L`, estado: 'info' }, { label: 'Água transferida (hidrômetro)', valor: `${round(cel.linhas.A.transferido, 1)} L`, estado: 'info' }];
      },
      camera: { alvo: { x: 0, y: 0.9, z: 0 }, raio: 7, theta: 0.4, phi: 1.05 },
      concluir: () => { const d = cel.vasos.dorna; Object.assign(lote.props, d.props, { volumeL: d.vol }); return { ok: true }; },
    };
  },
};

export const etapaFermentacaoCachaca = etapaFermentacao({
  id: 'fermentacao', titulo: 'Fermentação na dorna', perfil: 'cachaca', aberto: true, nomeVaso: 'Dorna de fermentação', setpoint: 28, tempos: [1, 3, 6],
  fonte: 'aula 3 p.5–12; PRÁTICA cachaça 2.3–2.4; aula 5 p.24 (planilha de controle)',
  objetivo: 'Conduzir a fermentação a 26–32 °C até o °Brix estabilizar perto de 0 (≈24 h), registrando °Brix e temperatura na planilha. Medir o teor alcoólico do vinho.',
  dica: 'O °Brix do refratômetro em meio com álcool não é açúcar residual: use-o só para ver estabilização. O teor alcoólico vem do ABValuer (1:10) ou da picnometria após destilação.',
  ponto: { id: 'vinho', label: 'Vinho de cana (dorna)' },
  requisitos: [
    req('≥ 3 leituras de °Brix em horários diferentes', (app) => { const ts = new Set(app.ensaiosDe({ ponto: 'vinho', tipo: 'brix' }).map((e) => Math.round(e.t))); return { ok: ts.size >= 3 }; }),
    { ponto: 'vinho', ensaio: 'teor alcoólico', descricao: 'Teor alcoólico válido do vinho' },
  ],
  decisao: {
    pergunta: 'Encerrar a fermentação e separar o vinho do pé-de-cuba?',
    previsao: { pergunta: 'Depois de 0 °Brix estabilizado, mais 12 h de dorna fariam o teor alcoólico…', opcoes: ['Subir bastante', 'Ficar praticamente igual', 'Cair'] },
    dados: (app) => app.ensaiosDe({ ponto: 'vinho' }).slice(-6).map((e) => `${fmtH(e.t)} · ${linhaDado(e)}`),
    opcoes: [
      { id: 'encerrar', label: 'Encerrar: °Brix estável e teor medido', aplicar: (app) => avaliarFimFerm(app) },
      { id: 'continuar', label: 'Continuar fermentando', aplicar: () => ({ aceita: false, texto: 'Fermentação continua.', certo: null }) },
    ],
    justificativas: ['Leituras de °Brix pararam de cair e o teor alcoólico foi medido com método válido', 'Passaram 24 h', 'O °Brix chegou a 0, então não há açúcar', 'Parou de borbulhar'],
  },
});
