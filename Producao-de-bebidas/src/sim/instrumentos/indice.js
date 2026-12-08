// Índice e fábrica dos instrumentos do laboratório.
import { Refratometro } from './refratometro.js';
import { PHmetro } from './phmetro.js';
import { Bureta } from './bureta.js';
import { AcidezTitulavel } from './acidez_titulavel.js';
import { AcidezVolatil } from './acidez_volatil.js';
import { Picnometro } from './picnometro.js';
import { ABValuer } from './abvaluer.js';
import { Densimetro } from './densimetro.js';
import { Microscopio, Espectrometro } from './microbiologia.js';

export { rng, InstrumentoBase } from './base.js';
export { Refratometro } from './refratometro.js';
export { PHmetro } from './phmetro.js';
export { Bureta } from './bureta.js';
export { AcidezTitulavel } from './acidez_titulavel.js';
export { AcidezVolatil } from './acidez_volatil.js';
export { Picnometro } from './picnometro.js';
export { ABValuer } from './abvaluer.js';
export { Densimetro } from './densimetro.js';
export { Microscopio, Espectrometro, OBJETIVAS_MICRO } from './microbiologia.js';
export { testeIodo, testeCO2 } from './rapidos.js';

/** Cria o conjunto padrão de instrumentos da bancada com sementes reprodutíveis. */
export function criarInstrumentos() {
  const bureta = new Bureta(31);
  return {
    refrat: new Refratometro(11),
    ph: new PHmetro(12),
    bureta,
    at: new AcidezTitulavel(13, bureta),
    av: new AcidezVolatil(14, bureta),
    picno: new Picnometro(15),
    abv: new ABValuer(16),
    dens: new Densimetro(17),
    micro: new Microscopio(41),
    espectro: new Espectrometro(42),
  };
}
