// Fachada das cenas agrícolas e espécimes botânicos 3D (com mudas e fases fenológicas).
// Reexporta os módulos especializados em src/estacoes/campo/.
export { plantaCana, canavial } from './campo/cana.js';
export { videira, vinhedo } from './campo/vinhedo.js';
export { plantaCevada, cevada } from './campo/cevada.js';
export { colmeiaLangstroth, florCampo, apiario, arbustoZimbro, zimbral } from './campo/apiario_zimbro.js';
export { plantaLupulo, plantaAgave, mudaFrutifera } from './campo/especies_extras.js';
