// Fachada do kit 3D procedural: reexporta primitivas, visores, equipamentos e efeitos de src/render/kit/.
export { V, grupo, grupoOcultavel, aoAtualizar, atualizarArvore, clicavel, interativo, botao3d, piso, caixa, cilindro, esfera, torno, liquidoTorno } from './kit/base.js';
export { visorTexto, rotulo, manometro } from './kit/visores.js';
export { tanque, valvula, bomba, tubo, agitador, queimador, rolos } from './kit/equipamentos.js';
export { comInercia, engrenagem, parafusos, plaqueta, motorEletrico, lateralFundida, labaredas } from './kit/detalhes.js';
export { bolhas, vaporPluma, espumaSuperficie, redemoinho, aquecimentoSimoens, gotejamento } from './kit/efeitos.js';
