// Fachada das etapas compartilhadas de cervejaria (reexporta src/rotas/cervejaria/).
export { etapaMaltagem, etapaMoagem, etapaAgua } from './cervejaria/preparo.js';
export { etapaMostura, etapaFiltracao, etapaFervura, etapaResfriamento } from './cervejaria/brassagem.js';
export { etapaMaturacao, etapaPrimingEnvase, pressaoGarrafa } from './cervejaria/acabamento.js';
