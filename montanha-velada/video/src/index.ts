// O aleatório determinístico TEM de vir antes de qualquer módulo do jogo (ver engine/seed.js).
import './engine/seed.js';
import { registerRoot } from 'remotion';
import { Root } from './Root';

registerRoot(Root);
