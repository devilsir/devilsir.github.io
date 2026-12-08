// Lotes de demonstração usados SÓ no modo livre/gravação quando o aluno salta para uma etapa sem ter feito as anteriores.
// O lote recebe a marca "demonstração" no histórico. Valores coerentes com as etapas anteriores das rotas (didáticos).
import { CORES } from '../sim/cores.js';
import { acucarGLPorBrix } from '../sim/chem.js';

const caldo = { volumeL: 600, brix: 20, pH: 5.5, taMeqL: 18, naoFermentaveisGL: 28, cor: CORES.caldoCana, turbidez: 50, tempC: 26, o2mgL: 6 };
export const DEMOS = {
  cachaca: {
    recebimento: {}, moagem: { massaKg: 1000, brix: 20, contaminacao: 0.02, turbidez: 55 },
    tratamento: caldo, mosto: { ...caldo, turbidez: 4 },
    fermentacao: { volumeL: 760, brix: 15.3, pH: 5.0, taMeqL: 15, naoFermentaveisGL: 22, cor: CORES.mostoCana, leveduraViab: 1, tempC: 27, turbidez: 5 },
    destilacao: { volumeL: 760, brix: 2, abv: 8.3, pH: 4.2, taMeqL: 40, avG100: 0.045, cor: CORES.vinhoCana, tempC: 25, turbidez: 20, co2Ferm: 1.6 },
    descanso: { volumeL: 127, abv: 39.6, avG100: 0.045, cor: CORES.cachaca, tempC: 22, brix: 0 },
    padronizacao: { volumeL: 127, abv: 39.6, avG100: 0.046, cor: CORES.cachaca, tempC: 22, brix: 0 },
    envase: { volumeL: 132, abv: 38, cor: CORES.cachaca, tempC: 22, brix: 0 },
    $glMedidoVinho: 8.3,
  },
  cerveja: {
    moagem: { massaKg: 5.5, enzimasAtivas: 1 }, agua: { massaKg: 5.5, enzimasAtivas: 1 }, mostura: { massaKg: 5.5, enzimasAtivas: 1 },
    filtracao: { volumeL: 30, brix: 11.5, amido: 0.02, pH: 5.4, taMeqL: 20, cor: CORES.mostoCerveja, turbidez: 60, tempC: 76, naoFermentaveisGL: 30 },
    fervura: { volumeL: 34, brix: 10.2, pH: 5.4, taMeqL: 20, cor: CORES.mostoCerveja, turbidez: 8, tempC: 70, naoFermentaveisGL: 27 },
    resfriamento: { volumeL: 31.5, brix: 11, pH: 5.3, taMeqL: 20, cor: CORES.mostoCerveja, turbidez: 6, tempC: 98, naoFermentaveisGL: 29 },
    fermentacao: { volumeL: 31.5, brix: 11, pH: 5.3, taMeqL: 20, cor: CORES.mostoCerveja, turbidez: 6, tempC: 19, o2mgL: 8.5, naoFermentaveisGL: 29 },
    maturacao: { volumeL: 31.5, brix: 3.4, abv: 5.5, pH: 4.4, taMeqL: 30, cor: CORES.cerveja, turbidez: 40, tempC: 20, co2Ferm: 1.7, leveduraViab: 0.8, naoFermentaveisGL: 29, diacetil: 0.6 },
    envase: { volumeL: 31.5, brix: 3.4, abv: 5.5, pH: 4.4, taMeqL: 30, cor: CORES.cerveja, turbidez: 6, tempC: 2, co2Ferm: 1.7, leveduraViab: 0.8, naoFermentaveisGL: 29 },
  },
  vinho: {
    recepcao: {}, desengace: { massaKg: 200, contaminacao: 0.02 }, correcao: { volumeL: 156, brix: 22.2, naoFermentaveisGL: acucarGLPorBrix(22.2) * 0.2, comBagaco: true, bagacoKg: 44, cor: CORES.mostoBranco, pH: 3.3, taMeqL: 95, malico: 3.2, tempC: 20 },
    fermentacao: { volumeL: 156, brix: 22.2, naoFermentaveisGL: acucarGLPorBrix(22.2) * 0.2, comBagaco: true, bagacoKg: 44, cor: CORES.mostoBranco, pH: 3.3, taMeqL: 95, malico: 3.2, so2mgL: 45, tempC: 22 },
    descuba: { volumeL: 156, brix: 8, abv: 8.5, naoFermentaveisGL: 47, comBagaco: true, bagacoKg: 44, cor: CORES.vinhoTinto, pH: 3.25, taMeqL: 96, malico: 3.2, leveduraViab: 1, tempC: 24, turbidez: 50 },
    malolatica: { volumeL: 150, brix: 4.7, abv: 11.4, cor: CORES.vinhoTinto, pH: 3.22, taMeqL: 96, malico: 3.2, tempC: 20, turbidez: 25 },
    estabilizacao: { volumeL: 150, brix: 4.7, abv: 11.4, cor: CORES.vinhoTinto, pH: 3.39, taMeqL: 73, malico: 0.2, so2mgL: 79, tempC: 18, turbidez: 25 },
    maturacao: { volumeL: 148, brix: 4.7, abv: 11.4, cor: CORES.vinhoTinto, pH: 3.39, taMeqL: 70, tempC: 15, turbidez: 1, avG100: 0.05 },
    envase: { volumeL: 148, brix: 4.7, abv: 11.4, cor: CORES.vinhoTinto, pH: 3.39, taMeqL: 70, tempC: 15, turbidez: 1, avG100: 0.054 },
  },
  refrigerante: {
    'xarope-composto': { volumeL: 195, brix: 60, cor: CORES.xarope, tempC: 22, pH: 6.5 },
    desaeracao: { volumeL: 207, brix: 52.7, taMeqL: 175, pH: 2.9, cor: CORES.xaropeComposto, tempC: 22 },
    mistura: { volumeL: 207, brix: 52.7, taMeqL: 175, pH: 2.9, cor: CORES.xaropeComposto, tempC: 22 },
    carbonatacao: { volumeL: 1240, brix: 10.5, taMeqL: 29, pH: 3.0, cor: CORES.refrigerante, tempC: 18, co2Add: 0.2 },
    envase: { volumeL: 1240, brix: 10.5, taMeqL: 29, pH: 3.0, cor: CORES.refrigerante, tempC: 4, co2Add: 7.0 },
  },
};
/** aplica o demo da etapa, se o lote estiver vazio */
export function aplicarDemo(app, rota, etapaId) {
  const d = DEMOS[rota]?.[etapaId];
  if (!d || app.lote.props.volumeL > 0 || app.lote.props.massaKg > 0) return false;
  Object.assign(app.lote.props, d);
  if (DEMOS[rota].$glMedidoVinho) app.estado.dados.glMedidoVinho ??= DEMOS[rota].$glMedidoVinho;
  app.lote.registrar(app.tSim, etapaId, 'Lote de DEMONSTRAÇÃO carregado (modo livre/gravação): etapas anteriores não foram feitas.');
  return true;
}
