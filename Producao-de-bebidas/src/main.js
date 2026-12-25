// Ponto de entrada do aplicativo: instancia motor 3D, controlador App, instrumentos, Lab, UI e API window.DTC.
import './render/movimento.js';
import { Motor } from './render/motor.js';
import { App } from './app/app.js';
import { UI } from './ui/ui.js';
import { Lab } from './ui/lab.js';
import { criarInstrumentos } from './sim/instrumentos/indice.js';
import { instalarApiDTC, aplicarParametrosURL } from './app/api_dtc.js';
import { Jogo } from './ui/jogo.js';

const motor = new Motor(document.getElementById('cena'));
const app = new App(motor);
app.inst = criarInstrumentos();
const lab = new Lab(app);
const ui = new UI(app, lab);
app.jogo = new Jogo(app, ui);

motor.iniciar();

const api = instalarApiDTC(app, motor, ui);
aplicarParametrosURL(api, app, ui);
