// Desafios de qualidade. Cada um prepara amostras com uma situação escondida; o aluno prevê, mede, decide e justifica.
// No modo desafio o laboratório NÃO mostra o diagnóstico de preparo até a decisão.
import { Sample } from '../sim/lot.js';
import { PROPS_AGUA } from '../sim/celula.js';
import { passoDestilacao, acumular, novoReceptor } from '../sim/process.js';
import { propsFracao } from '../rotas/etapas.js';
import { CORES } from '../sim/cores.js';
import { round } from '../sim/chem.js';
import { brixUva, podridao } from '../rotas/vinho.js';

function amostra(app, props, rotulo, ml = 600) {
  const s = new Sample({ lot: { id: app.lote.id, bebida: app.lote.bebida, props: { ...PROPS_AGUA, ...props } }, ponto: `desafio-${rotulo}`, pontoLabel: `Amostra ${rotulo} (desafio)`, t: app.tSim, volumeML: ml });
  s.etapa = 'Desafio'; s.etapaId = 'desafio';
  app.amostras.push(s);
  return s;
}
function embaralhar(arr, seed) { const a = [...arr]; let s = seed; for (let i = a.length - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor((s / 233280) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
async function preparar(app, rota, desafio) {
  app.modo = 'desafio';
  await app.iniciarRota(rota);
  app.desafio = desafio;
  app.registrar(`Desafio iniciado: ${desafio.titulo}`, 'sistema');
}
const seed = () => Math.floor(Math.random() * 1000) + 1;

export const DESAFIOS = [
  {
    id: 'vinho-parcela', titulo: 'Qual uva colher?', rotaNome: 'Vinho', resumo: 'Três parcelas com históricos diferentes. Use °Brix medido e sanidade.',
    async iniciar(app) {
      await preparar(app, 'vinho', {
        titulo: 'Qual uva colher?', enunciado: 'Dia 16 da amostragem. Colete as bagas das três parcelas, meça o °Brix e decida qual colher (ou se espera). O refratômetro da bancada não foi conferido hoje.',
        decisao: null, // usa a própria decisão da etapa Vinhedo
      });
      app.estado.dados.dias = 16; app.estado.dados.ultimaVisita = app.tSim;
      app.inst.refrat.offset = 0.9; app.inst.refrat.zeroConferido = false;
    },
  },
  {
    id: 'cerveja-mostura', titulo: 'Mosturação ou fermentação?', rotaNome: 'Cerveja', resumo: 'Três amostras sem rótulo: antes da mostura, depois da mostura, depois da fermentação.',
    async iniciar(app) {
      const ids = embaralhar(['inicio', 'fim', 'fermentada'], seed());
      const props = {
        inicio: { brix: 0.4, amido: 0.95, abv: 0, cor: CORES.mostoCerveja, pH: 5.6, turbidez: 70, tempC: 22 },
        fim: { brix: 11.6, amido: 0.02, abv: 0, cor: CORES.mostoCerveja, pH: 5.4, turbidez: 40, tempC: 22, naoFermentaveisGL: 30 },
        fermentada: { brix: 3.1, amido: 0.02, abv: 5.4, cor: CORES.cerveja, pH: 4.3, turbidez: 20, tempC: 22, co2Ferm: 1.7, naoFermentaveisGL: 30 },
      };
      await preparar(app, 'cerveja', { titulo: 'Mosturação ou fermentação?', enunciado: 'As amostras A, B e C são: mosto logo após adicionar o malte, mosto no fim da rampa e cerveja após a fermentação. Identifique cada uma com iodo, °Brix/densidade e teor alcoólico.' });
      const rot = ['A', 'B', 'C'];
      ids.forEach((k, i) => amostra(app, props[k], rot[i]));
      app.desafio.decisao = {
        pergunta: 'Qual amostra é a cerveja fermentada?',
        previsao: { pergunta: 'Qual grandeza distingue a mosturação da fermentação?', opcoes: ['Teor alcoólico (só a fermentação produz álcool)', 'A cor', 'O pH sozinho'] },
        dados: (a) => a.ensaios.filter((e) => e.ponto?.startsWith('desafio')).map((e) => `${e.pontoLabel}: ${e.resultado.tipo} → ${e.resultado.texto}${e.resultado.valido === false ? ' ⚠' : ''}`),
        opcoes: rot.map((r, i) => ({ id: r, label: `Amostra ${r}`, aplicar: () => { const certo = ids[i] === 'fermentada'; return { aceita: true, certo, texto: `Gabarito: A = ${nome(ids[0])}, B = ${nome(ids[1])}, C = ${nome(ids[2])}. Na mostura o °Brix sobe e o iodo deixa de ficar azul sem formar álcool; na fermentação a densidade cai e surge álcool.` }; } })),
        justificativas: ['Iodo negativo, °Brix/densidade menor que o mosto final e teor alcoólico presente', 'Era a mais escura', 'Chutei'],
      };
      function nome(k) { return { inicio: 'início da mostura', fim: 'fim da mostura', fermentada: 'cerveja fermentada' }[k]; }
    },
  },
  {
    id: 'cachaca-fracoes', titulo: 'Cabeça, coração ou cauda?', rotaNome: 'Cachaça', resumo: 'Três frações de alambique sem rótulo; distinga por teor alcoólico e acidez volátil.',
    async iniciar(app) {
      await preparar(app, 'cachaca', { titulo: 'Cabeça, coração ou cauda?', enunciado: 'Um alambique de 200 L de vinho a 8 °GL gerou três frações. Identifique cada uma pelas análises (teor alcoólico e acidez volátil).' });
      const cald = { volL: 200, abv: 8, avG100: 0.05, cabeca: 1, cauda: 1, tempC: 25 };
      const esp = (200 * 8) / 40; const rec = { cabeca: novoReceptor('c'), coracao: novoReceptor('h'), cauda: novoReceptor('t') };
      let k = 'cabeca';
      for (let i = 0; i < 4000; i++) { const s = passoDestilacao(cald, 0.02, { potencia: 1, resfriamentoOK: true }); if (s.volL > 0) acumular(rec[k], s); if (k === 'cabeca' && rec.cabeca.volL >= esp * 0.1) k = 'coracao'; else if (k === 'coracao' && rec.coracao.volL >= esp * 0.8) k = 'cauda'; else if (k === 'cauda' && rec.cauda.volL >= esp * 0.1) break; }
      const ids = embaralhar(['cabeca', 'coracao', 'cauda'], seed());
      const rot = ['A', 'B', 'C'];
      ids.forEach((f, i) => amostra(app, propsFracao({ ...PROPS_AGUA }, rec[f]), rot[i], 800));
      app.desafio.decisao = {
        pergunta: 'Qual amostra é o coração (a cachaça)?',
        previsao: { pergunta: 'Qual fração deve ter MAIOR acidez volátil?', opcoes: ['Cauda', 'Cabeça', 'Coração'] },
        dados: (a) => a.ensaios.filter((e) => e.ponto?.startsWith('desafio')).map((e) => `${e.pontoLabel}: ${e.resultado.tipo} → ${e.resultado.texto}${e.resultado.valido === false ? ' ⚠' : ''}`),
        opcoes: rot.map((r, i) => ({ id: r, label: `Amostra ${r}`, aplicar: () => ({ aceita: true, certo: ids[i] === 'coracao', texto: `Gabarito: ${rot.map((x, j) => `${x} = ${ids[j]} (${round(rec[ids[j]].abv, 1)} % v/v; AV ${round(rec[ids[j]].avG100 * 1000, 0)} mg/100 mL)`).join(' · ')}. A cabeça sai primeiro com maior teor e compostos voláteis leves; a cauda tem menor teor e mais ácidos voláteis.` }) })),
        justificativas: ['Teor intermediário e acidez volátil intermediária, medidos com métodos válidos', 'Maior teor alcoólico', 'Menor acidez'],
      };
    },
  },
  {
    id: 'refri-meta', titulo: 'Refrigerante fora da meta', rotaNome: 'Refrigerante', resumo: 'O °Brix da bebida saiu alto. É o produto ou a medição?',
    async iniciar(app) {
      const causas = ['diluicao', 'medicao', 'amostragem', 'carbonatacao'];
      const causa = causas[seed() % causas.length];
      await preparar(app, 'refrigerante', { titulo: 'Refrigerante fora da meta', enunciado: 'O controle de linha reprovou a bebida pronta (meta: 10,5 ± 0,3 °Brix; 27–33 meq/L; 3,4–4,2 vol CO₂). Investigue xarope, bebida, acidez, CO₂ e o próprio instrumento. Você pode coletar de novo pelo botão do desafio.' });
      const xarope = { brix: 52.6, taMeqL: 180, pH: 2.9, cor: CORES.xaropeComposto, tempC: 20 };
      const base = { brix: 10.48, taMeqL: 30, pH: 3.0, cor: CORES.refrigerante, co2Add: 7.3, tempC: 4 };
      let bebida = { ...base };
      if (causa === 'diluicao') bebida = { ...base, brix: 12.6, taMeqL: 36 };
      if (causa === 'amostragem') bebida = { ...base, brix: 11.9, taMeqL: 34 }; // amostra do fundo sem homogeneizar
      if (causa === 'carbonatacao') bebida = { ...base, co2Add: 4.0, tempC: 15 };
      if (causa === 'medicao') { app.inst.refrat.offset = 1.3; app.inst.refrat.zeroConferido = true; }
      amostra(app, xarope, 'X – xarope composto');
      amostra(app, bebida, 'B – bebida pronta (torneira do fundo)');
      app.desafio.recoletar = () => amostra(app, causa === 'amostragem' ? base : bebida, 'B2 – bebida homogeneizada');
      app.desafio.causa = causa;
      const ops = [['diluicao', 'Proporção xarope:água errada (diluição)'], ['medicao', 'Defeito na medição (instrumento descalibrado)'], ['amostragem', 'Amostragem sem homogeneizar'], ['carbonatacao', 'Carbonatação insuficiente (temperatura alta)']];
      app.desafio.decisao = {
        pergunta: 'Qual a causa principal?',
        previsao: { pergunta: 'Se a proporção água:xarope estiver errada, a acidez da bebida…', opcoes: ['Também sai da meta, na mesma direção do °Brix', 'Fica igual', 'Vai na direção contrária'] },
        dados: (a) => a.ensaios.filter((e) => e.ponto?.startsWith('desafio')).map((e) => `${e.pontoLabel}: ${e.resultado.tipo} → ${e.resultado.texto}`).concat(['Meta: 10,5 ± 0,3 °Brix; 27–33 meq/L; 3,4–4,2 vol CO₂ (especificação didática)']),
        opcoes: ops.map(([id, label]) => ({ id, label, aplicar: () => ({ aceita: true, certo: id === causa, texto: `Causa real: ${ops.find((o) => o[0] === causa)[1]}. ${explicar(causa)}` }) })),
        justificativas: ['Comparei °Brix com acidez e CO₂ e conferi o zero do refratômetro com água destilada', 'Só olhei o °Brix', 'O sabor estava doce'],
      };
      function explicar(c) {
        return {
          diluicao: '°Brix e acidez subiram juntos na bebida e o xarope estava certo: menos água que 5:1.',
          medicao: 'Água destilada no refratômetro não lia 0,0: o °Brix alto era do instrumento. Acidez e CO₂ estavam na meta.',
          amostragem: 'A torneira do fundo pegou a camada mais densa de xarope; depois de homogeneizar a bebida estava na meta.',
          carbonatacao: 'O CO₂ estava baixo (bebida a 15 °C dissolve menos – tabela de solubilidade de CO₂); °Brix e acidez estavam na meta.',
        }[c];
      }
    },
  },
];
