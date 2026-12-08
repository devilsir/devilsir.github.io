// Fachada de compatibilidade: reexporta todos os instrumentos a partir de src/sim/instrumentos/.
// Mantida para que testes e módulos existentes continuem importando './sim/instruments.js'.
export {
  rng,
  InstrumentoBase,
  Refratometro,
  PHmetro,
  Bureta,
  AcidezTitulavel,
  AcidezVolatil,
  Picnometro,
  ABValuer,
  Densimetro,
  Microscopio,
  Espectrometro,
  OBJETIVAS_MICRO,
  testeIodo,
  testeCO2,
  criarInstrumentos,
} from './instrumentos/indice.js';
