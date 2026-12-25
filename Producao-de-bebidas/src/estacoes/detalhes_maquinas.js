// Detalhes próprios de cada máquina da farmácia e da oficina: instrumentos, válvulas, linhas, ferragens e sinalização.
// As medidas acompanham os modelos (metros, frente em +z). Nada aqui se move sozinho: o que vai numa porta entra no grupo dela.
import * as T from '../../vendor/three.module.js';
import { compactarModelo, posesDeEnsaio, materialMaquina } from './acabamento_maquinas.js';
import {
  torno, manometro, triclamp, valvulaDiafragma, valvulaBorboleta, parafusosCirculo, parafusosFace, flangeAnel, visorTanque, motorVertical, motorDeitado, grade,
  emergencia, torreSinal, placaInox, aviso, mangueira, linha, dobradica, fecho, alca, volante, filtroRespiro, sonda, bocal, nivelVidro, comandos, reguladorAr, olhal,
  bloco, solido, ventilador,
} from './pecas_industriais.js';

const H = Math.PI / 2, sen = Math.sin, cos = Math.cos;

const DETALHES = {
  // ---------------- farmácia · cultivo ----------------
  'biorreator-industrial'({ P }) {
    const X = -.105, Z = -.026, Y = 1.187, em = (a, r = .215) => [X + sen(a) * r, Z + cos(a) * r];
    P(flangeAnel(.328, .034, .024, 20), X, Y + .004, Z);
    for (const a of [.95, 2.3, 4.05]) { const [x, z] = em(a); P(bocal(.019, .04), x, Y + .068, z); }
    { const [x, z] = em(.95); P(manometro(.04), x, Y + .21, z, 0, .35); }
    { const [x, z] = em(2.3); P(filtroRespiro(.034, .21), x, Y + .125, z); }
    { const [x, z] = em(4.05); P(filtroRespiro(.027, .16), x, Y + .125, z); }
    { const [x, z] = em(5.35, .2); P(visorTanque(.034), x, Y + .098, z, -.95, 5.35); }
    P(linha([[.225, 1.0, -.09], [.312, 1.0, -.09], [.312, .33, -.09], [.23, .33, -.09]], .014, 'polido', [[1, .3], [1, .75]]));
    P(valvulaDiafragma(.015), .312, .62, -.09, 0, 0, H);
    P(linha([[X, .4, Z], [X, .235, Z], [.24, .235, Z], [.24, .235, .24]], .02, 'polido', [[0, .5], [2, .75]]));
    P(valvulaDiafragma(.02, 'verde'), .07, .235, Z);
    for (const [i, y] of [.434, .544, .654].entries()) P(sonda(.05, .009, ['azul', 'verde', 'amarelo'][i]), X - .335, y, -.104, 0, 0, H);
    P(mangueira([[X + .1, Y + .2, Z], [.12, 1.44, -.12], [.33, 1.2, -.23], [.40, .9, -.236]], .011));
    P(torreSinal(.2), .47, .893, -.236);
    P(comandos(.13, .045), .43, .655, -.093);
    P(placaInox('BR-300', 'BIORREATOR · 300 L', .22, .044), -.32, .049, .417);
  },
  'biorreator-uso-unico'({ P }) {
    for (const x of [-.171, 0, .171]) P(filtroRespiro(.03, .19), x, 1.193, -.254);
    P(torreSinal(.2), .326, 1.192, .254);
    P(manometro(.04), -.326, 1.272, .254);
    P(emergencia(), .205, .172, .289); P(placaInox('BOLSA 200', 'USO ÚNICO', .11, .05), -.2, .172, .289);
    P(bloco(.13, .19, .16, 'inox'), .415, .64, -.02); P(bloco(.05, .04, .1, 'fosco'), .352, .6, -.02);
    P(solido(torno([[0, 0], [1, 0], [1, .5], [.92, .62], [0, .62]], .056, 32), 'grafite'), .415, .665, .06, H);
    for (let i = 0; i < 3; i++) P(solido(torno([[0, 0], [1, 0], [1, 1.6], [.8, 1.8], [0, 1.8]], .012, 18), 'polido'), .415 + cos(i * 2.094) * .03, .665 + sen(i * 2.094) * .03, .092, H);
    P(mangueira([[.36, .63, .1], [.415, .605, .11], [.475, .665, .11], [.42, .73, .1], [.31, .8, .06]], .008, 'silicone', false));
    for (const [i, y] of [.46, .53].entries()) P(sonda(.06, .009, i ? 'verde' : 'azul'), .345, y, .09, 0, 0, -H);
    for (const x of [-.326, .326]) for (const z of [-.254, .254]) P(parafusosCirculo(4, .036, .006), x, 1.192, z);
  },
  'seed-train'({ P }) {
    [[-.555, .139, .277], [-.152, .177, .40], [.396, .247, .56]].forEach(([x, r, h], i) => {
      const z = -.091, b = .29 * r / .32 + .2, y = b + h, a = .85, e = r / .247;
      P(flangeAnel(r, .022, .016, 10 + i * 3, .0055), x, y + .002, z);
      P(bocal(.012, .026), x + sen(a) * r * .64, y + .068, z + cos(a) * r * .64);
      P(manometro(.022 + i * .005, { haste: .02 }), x + sen(a) * r * .64, y + .145 + i * .007, z + cos(a) * r * .64, 0, .3);
      P(filtroRespiro(.017 + i * .004, .1 + i * .03), x - sen(a) * r * .62, y + .07, z + cos(a) * r * .5);
      P(visorTanque(.027 + i * .006), x, b + h * .52, z + r + .028);
      P(valvulaDiafragma(.011 * Math.max(.8, e), 'verde'), x, b - .155, z, 0, 0, H);
      P(placaInox(`T${i + 1}`, `${[10, 50, 200][i]} L`, .075, .034), x + .0, b + h * .52 - .075 - i * .012, z + r + .029);
    });
    P(valvulaBorboleta(.02), -.31, .91, -.155); P(valvulaBorboleta(.02), .16, 1.134, -.155);
    P(torreSinal(.18), .73, .09, -.26);
  },
  'preparo-meio'({ P }) {
    const X = -.112, Z = -.052;
    P(parafusosCirculo(20, .322, .0075), X, .925, Z);
    P(bocal(.018, .034), X - .25, .92, Z - .13); P(manometro(.038), X - .25, 1.045, Z - .13);
    P(bocal(.018, .034), X + .25, .92, Z - .13); P(filtroRespiro(.03, .18), X + .25, .97, Z - .13);
    P(nivelVidro(.36, .008, 0x5aa79a, .7), X - .386, .45, Z, 0, -H);
    P(linha([[.23, .74, -.13], [.315, .74, -.13], [.315, .2, -.13], [.1, .2, -.2]], .015, 'polido', [[1, .35]]));
    P(valvulaDiafragma(.016), .315, .42, -.13, 0, 0, H);
    P(comandos(.16, .05), .41, .285, .247); P(torreSinal(.18), .5, .546, .175);
    P(mangueira([[.41, .1, .1], [.38, .13, .0], [.12, .13, -.05], [X + .09, .2, Z]], .009));
    P(placaInox('PM-150', 'PREPARO DE MEIO', .22, .044), -.34, .049, .437);
  },
  esterilizacao({ P, grupo }) {
    const X = -.352, Z = -.065, porta = grupo('Porta circular articulada');
    P(volante(.082, 6), .258, 0, .078, 0, 0, 0, porta); P(solido(torno([[0, 0], [1.4, 0], [1, .5], [.8, 1.6], [0, 1.6]], .026, 24), 'polido'), .258, 0, .044, H, 0, 0, porta);
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; P(bloco(.052, .026, .024, 'polido'), .258 + cos(a) * .226, sen(a) * .226, .042, 0, 0, a, porta); }
    P(manometro(.034, { haste: .008, valor: .3 }), X - .305, 1.021, Z + .294); P(manometro(.034, { sub: '°C', haste: .008, valor: .6 }), X - .035, 1.021, Z + .294);
    P(linha([[-.72, .9, -.22], [-.785, .9, -.22], [-.785, .24, -.22], [-.72, .24, -.22]], .015, 'polido', [[1, .2], [1, .85]]));
    P(valvulaBorboleta(.018, 'vermelho'), -.785, .56, -.22, 0, 0, H);
    P(bocal(.02, .05), -.55, 1.062, -.14); P(filtroRespiro(.028, .15), -.55, 1.12, -.14); P(torreSinal(.19), -.12, 1.063, -.16);
    P(aviso('quente', .07), X + .07, .29, Z + .299); P(placaInox('AUTOCLAVE', 'VAPOR SATURADO', .16, .048), X - .2, .345, Z + .297);
    const x = .432, z = .045, porca = () => solido(new T.CylinderGeometry(.021, .021, .026, 6), 'latao');
    for (const s of [-1, 1]) for (const y of [.339, .741]) for (const w of [-.137, .137]) P(porca(), x + s * .246, y, z + w, 0, 0, H);
    P(manometro(.034, { sub: '°C', haste: .02 }), x + .196, .84, z - .05); P(manometro(.034, { haste: .02, valor: .35 }), x - .196, .84, z - .05);
    P(placaInox('TROCADOR', 'PLACAS', .2, .05), x, .306, z + .208); P(aviso('quente', .055), x + .19, .54, z + .165);
  },
  scada({ P, grupo }) {
    const X = -.25, Z = -.068;
    P(torreSinal(.2), X + .3, 1.219, Z - .15); P(emergencia(), X + .315, .641, Z + .21, -H);
    P(grade(.24, .34, 10), X - .345, .5, Z - .11, 0, -H); P(grade(.24, .34, 10), X + .345, .5, Z - .11, 0, H);
    P(aviso('raio', .055), .1, .55, .02, 0, 0, 0, grupo('Porta de inspeção do gabinete CLP')); P(fecho(.042), .283, .3, .02, 0, 0, 0, grupo('Porta de inspeção do gabinete CLP'));
    P(bloco(.17, .008, .22, 'preto'), X - .27, .645, Z + .17, 0, .16); P(bloco(.15, .002, .2, 'branco'), X - .27, .6505, Z + .172, 0, .16); P(bloco(.05, .01, .016, 'polido'), X - .286, .652, Z + .08, 0, .16);
    P(solido(torno([[0, .55], [.5, .5], [.9, .28], [1, .08], [.96, 0], [0, 0]], .024, 24), 'preto'), X + .22, .641, Z + .21);
    const s = .464;
    for (let i = 0; i < 6; i++) {
      const x = s - .157 + (i % 3) * .153, y = .51 + (i < 3 ? .23 : 0);
      P(mangueira([[x, y + .09, -.094], [x + .004, y + .125, -.09], [x + .03, y + .14, -.11], [x + .05, y + .13, -.145]], .0045, 'preto', false));
      P(solido(new T.CylinderGeometry(.0225, .0225, .012, 6), 'polido'), x, y + .06, -.094);
    }
    P(placaInox('SONDAS', 'INSTRUMENTAÇÃO', .24, .05), s, .925, -.142);
    P(mangueira([[s - .2, .4, -.2], [s - .28, .3, -.26], [X + .3, .2, -.3]], .012));
  },

  // ---------------- farmácia · purificação ----------------
  'centrifuga-discos'({ P }) {
    const X = -.254, Z = -.06;
    for (const a of [1.2, 3.14, 5.1]) P(olhal(.014), X + sen(a) * .2, 1.05, Z + cos(a) * .2);
    P(triclamp(.036), X, 1.128, Z); P(triclamp(.034), X + .355, .87, -.303); P(manometro(.036), X + .085, 1.272, -.19);
    P(visorTanque(.034), X, 1.045, Z + .19, -.72);
    P(comandos(.22, .052), .405, .42, .1395); P(torreSinal(.2), .53, .654, -.2); P(grade(.3, .3, 9), .582, .4, -.06, 0, H);
    P(placaInox('DISCOS 900', 'SEPARAÇÃO CONTÍNUA', .24, .06), X, .25, .17); P(parafusosFace([[X - .27, .17, .169], [X + .27, .17, .169], [X - .27, .36, .169], [X + .27, .36, .169]], .01));
    P(bloco(.11, .05, .08, 'grafite'), X, .445, -.268); P(mangueira([[X + .05, .44, -.3], [X + .16, .46, -.33], [.2, .3, -.3], [.3, .24, -.24]], .011));
    P(solido(torno([[.2, 0], [1, 0], [1.02, .4], [.96, .5], [.2, .5]], .1, 32), 'preto'), X - .156, .327, -.268, 0, 0, H);
    P(aviso('atencao', .06), .28, .29, .139);
  },
  homogeneizador({ P, grupo }) {
    P(grade(.36, .3, 9), -.682, .43, -.09, 0, -H); P(olhal(.016), -.58, .714, -.27); P(olhal(.016), -.15, .714, -.27); P(torreSinal(.2), -.6, .716, -.05);
    P(comandos(.24, .05), -.365, .478, .211); P(placaInox('HP-1500', 'HOMOGENEIZADOR TRIPLEX', .24, .055), -.365, .195, .211);
    P(solido(torno([[0, 0], [1.6, 0], [1.6, .4], [.8, .6], [.8, 2.4], [0, 2.4]], .02, 24), 'polido'), .66, .62, -.05, 0, 0, -H); P(volante(.068, 5), .715, .62, -.05, 0, H);
    P(manometro(.036, { sub: 'x100', valor: .55 }), .525, .795, .212);
    for (const x of [.22, .5]) P(solido(torno([[0, 0], [.7, 0], [1, .3], [1, 1.9], [.8, 2.35], [.3, 2.55], [.3, 2.8], [0, 2.8]], .036, 26), 'azul'), x, .747, -.17);
    P(aviso('atencao', .055), -.1, .1, .0165, 0, 0, 0, grupo('Tampa frontal do homogeneizador'));
    P(parafusosFace([.1, .22, .5, .63].map((x) => [x, .4, .0]).map(([x, y]) => [x, y, .111]), .011));
    P(mangueira([[-.05, .3, -.2], [.05, .22, -.26], [.17, .23, -.251]], .013));
  },
  'filtracao-tff'({ P }) {
    for (const s of [-1, 1]) { P(manometro(.034, { valor: s > 0 ? .3 : .6 }), s * .51, .826, -.065); P(valvulaDiafragma(.019, s > 0 ? 'verde' : 'azul'), s * .51, .215, -.065, 0, 0, H); P(triclamp(.036), s * .51, .39, -.065); }
    P(torreSinal(.2), -.62, 1.098, -.277); P(placaInox('TFF-3', 'FILTRAÇÃO TANGENCIAL', .3, .055), .28, 1.057, -.204);
    P(olhal(.018), .45, 1.098, -.277); P(parafusosFace([[-.62, .95, -.199], [-.62, .3, -.199], [.62, .95, -.199], [.62, .3, -.199]], .01));
    P(aviso('atencao', .05), .56, .985, -.31);
  },
  'cromatografia-industrial'({ P }) {
    [[-.45, .551, .093], [-.173, .653, .074], [.108, .475, .06]].forEach(([x, h, r], i) => {
      P(triclamp(.02), x, .24 + h + .062, .08); P(parafusosCirculo(8, r + .006, .0055), x, .24 + h + .0255, .08);
      P(manometro(.026, { haste: .012, valor: .3 + i * .15 }), x, .24 + h * .74 + .005, -.02 + r * .3);
    });
    for (const [i, x] of [-.33, -.04, .2].entries()) P(valvulaBorboleta(.027, ['azul', 'verde', 'amarelo'][i], i !== 1), x, .867, -.21);
    P(comandos(.22, .05), .489, .435, .178); P(torreSinal(.2), .6, .7245, -.2); P(alca(.3, .05), .655, .62, -.05, 0, H); P(grade(.3, .24, 8), .656, .36, -.06, 0, H);
    P(mangueira([[.322, .36, .08], [.25, .3, .16], [.16, .2, .22], [.108, .215, .15]], .009, 'silicone', false)); P(mangueira([[.322, .3, .1], [.2, .17, .25], [-.05, .165, .25], [-.173, .215, .16]], .009, 'silicone', false));
    P(placaInox('COLUNAS', 'CROMATOGRAFIA', .26, .055), -.158, 1.026, -.152);
  },
  cristalizador({ P }) {
    const X = -.23, Z = -.051;
    P(motorVertical(.066, .21), X, 1.0, Z);
    P(visorTanque(.034), X - .13, .935, Z + .14, -.82, -.74); P(bocal(.016, .034), X + .15, .915, Z + .08); P(manometro(.036), X + .15, 1.035, Z + .08, 0, .3); P(filtroRespiro(.026, .16), X + .02, .945, Z - .19);
    P(triclamp(.05), .286, .728, -.239); P(manometro(.034, { sub: '°C', haste: .004, valor: .62 }), .286, .47, -.13); P(parafusosCirculo(8, .1, .008), .286, .6865, -.239);
    P(valvulaBorboleta(.036, 'verde'), -.02, .149, -.236); P(comandos(.21, .05), .478, .29, .2375); P(grade(.2, .085, 4), .478, .2, .2375); P(torreSinal(.18), .57, .4905, -.02);
    P(placaInox('CR-80', 'CRISTALIZAÇÃO', .2, .045), -.23, .269, -.219);
    P(mangueira([[X + .08, 1.12, Z], [X + .25, 1.16, -.03], [.38, .8, .02], [.44, .49, .05]], .01));
  },

  // ---------------- farmácia · utilidades ----------------
  'cip-sip'({ P }) {
    const Z = -.072;
    for (const [x, y, h, a, t] of [[-.45, .44, .4, -1.0, 'CIP 1'], [.01, .42, .3, .95, 'CIP 2']]) {
      P(nivelVidro(h, .0075, 0x7fb7c9, .65), x + sen(a) * .224, y, Z + cos(a) * .224, 0, a);
      P(placaInox(t, x < 0 ? 'ENXÁGUE' : 'SOLUÇÃO', .1, .044), x, y + .06, Z + .1945);
      P(flangeAnel(.192, .016, .014, 14, .005), x, x < 0 ? .955 : .796, Z);
    }
    P(bocal(.015, .032), -.335, 1.02, .005); P(manometro(.034), -.335, 1.135, .005); P(bocal(.015, .032), .125, .86, .005); P(manometro(.034, { sub: '°C', valor: .7 }), .125, .975, .005);
    P(triclamp(.021), -.33, 1.162, Z, 0, 0, H); P(triclamp(.021), -.11, 1.162, Z, 0, 0, H); P(triclamp(.021), .01, 1.0, Z);
    P(valvulaBorboleta(.028, 'verde'), .19, .244, Z); P(valvulaDiafragma(.016), -.45, .195, Z, 0, 0, H);
    P(motorDeitado(.056, .19), .521, .331, .055, 0, -H); P(bloco(.12, .1, .12, 'fosco'), .521, .225, .05);
    P(comandos(.22, .052), .542, .6, -.1115); P(torreSinal(.2), .65, .843, -.144); P(aviso('quente', .055), .42, .5, -.111);
  },
  'agua-wfi'({ P, grupo }) {
    const X = -.42, Z = -.01;
    for (const y of [.46, .94]) P(flangeAnel(.2, .014, .022, 0), X, y, Z); P(flangeAnel(.2, .018, .014, 16, .005), X, 1.078, Z);
    P(nivelVidro(.46, .008, 0x9fd0e2, .8), X + sen(.95) * .234, .47, Z + cos(.95) * .234, 0, .95);
    P(visorTanque(.036), X, .985, Z + .205); P(bocal(.015, .032), X - .115, 1.14, .06); P(manometro(.036, { sub: '°C', valor: .74 }), X - .115, 1.26, .06);
    P(valvulaBorboleta(.022), -.17, 1.26, Z); P(triclamp(.021), -.3, 1.26, Z, 0, 0, H); P(triclamp(.021), .0, 1.26, Z, 0, 0, H);
    P(placaInox('WFI', 'ÁGUA PARA INJETÁVEIS', .24, .075), .33, .1, .017, 0, 0, 0, grupo('Dobradiça da porta')); P(aviso('quente', .06), .33, -.03, .0165, 0, 0, 0, grupo('Dobradiça da porta'));
    P(torreSinal(.2), .67, 1.058, -.25); P(manometro(.034), .11, 1.126, .14); P(manometro(.034, { valor: .6 }), .2, 1.126, .14); P(grade(.34, .4, 11), .73, .55, -.06, 0, H);
  },
  'hvac-hepa'({ P }) {
    P(manometro(.036, { sub: 'Pa', haste: .004 }), -.14, 1.12, .183); P(manometro(.036, { sub: 'Pa', haste: .004, valor: .6 }), -.04, 1.12, .183);
    P(mangueira([[-.37, 1.355, -.22], [-.37, 1.43, -.225], [-.37, 1.5, -.28], [-.37, 1.53, -.4]], .088, 'fosco'));
    P(grade(.44, .46, 12), .712, .56, -.02, 0, H); P(grade(.44, .46, 12), -.712, .56, -.02, 0, -H); P(torreSinal(.18), .63, 1.07, .22); P(olhal(.016), .6, 1.18, -.2); P(olhal(.016), -.1, 1.18, -.2);
    P(parafusosFace([-.6, -.45, -.3, .1, .25, .4, .55].map((x) => [x, 1.165, .176]), .007)); P(parafusosFace([-.6, -.45, -.3, .1, .25, .4, .55].map((x) => [x, 1.075, .176]), .007));
    P(placaInox('AHU-02', 'FILTRAGEM HEPA H14', .2, .045), -.45, .092, .3935);
  },
  'envase-asseptico'({ P, todos }) {
    P(bloco(.74, .1, .52, 'inox'), -.22, 1.041, -.06); P(grade(.64, .07, 4), -.22, 1.041, .203); P(alca(.2, .035), -.22, 1.092, -.06, -H); P(placaInox('HEPA', 'FLUXO UNIDIRECIONAL', .16, .04), -.48, .97, .3335);
    P(manometro(.034, { sub: 'Pa', haste: .012 }), .215, 1.036, .24); P(torreSinal(.2), .66, .99, -.3);
    const tigela = P(solido(torno([[0, 0], [.7, 0], [.72, .3], [.95, .5], [1.04, 1.1], [1.0, 1.1], [.9, .56], [.6, .36], [0, .36]], .105, 40), 'polido'), .46, .99, -.12); tigela.name = 'Alimentador vibratório de tampas';
    for (let i = 0; i < 26; i++) { const a = i * 2.4, r = .018 + (i % 7) * .0105; P(solido(torno([[0, 0], [1, 0], [1, .6], [.9, .7], [0, .7]], .0095, 12), i % 3 ? 'fosco' : 'azul'), .46 + sen(a) * r, 1.03 + (i % 3) * .004, -.12 + cos(a) * r, (i % 4) * .2, a); }
    for (const p of todos('Manga clara de demonstração recolhida')) P(flangeAnel(.078, .02, .016, 8, .0045), p.x, p.y, .371, H);
    P(aviso('atencao', .045), .3, .97, .3335);
  },
  'liofilizador-industrial'({ P }) {
    for (const y of [.42, .78]) P(fecho(.055), .172, y, .356, 0, 0, H);
    P(manometro(.036, { sub: 'mbar', haste: .004, valor: .15 }), -.617, .92, .357); P(visorTanque(.026), -.617, .8, .36);
    P(comandos(.26, .055), .47, .6, .2505); P(placaInox('LIO-20', 'LIOFILIZADOR', .26, .06), .47, .515, .2475); P(grade(.32, .2, 7), .47, .34, .248); P(torreSinal(.2), .63, 1.062, -.22);
    P(linha([[-.5, 1.055, -.18], [-.5, 1.17, -.18], [.36, 1.17, -.18], [.36, 1.055, -.18]], .03, 'polido', [[0, .3], [1, .75]])); P(valvulaBorboleta(.033, 'azul'), -.18, 1.17, -.18); P(manometro(.034, { sub: 'mbar', valor: .1 }), .1, 1.265, -.18);
    P(olhal(.017), -.6, 1.06, .2); P(olhal(.017), .16, 1.06, .2); P(grade(.4, .5, 13), .692, .5, -.04, 0, H);
  },

  // ---------------- farmácia · modelos de balcão e higiene ----------------
  'mini-biorreator'({ P }) {
    const X = -.127, Z = -.073;
    P(motorVertical(.052, .16), X, .95, Z); P(bocal(.012, .024), X + .16, .826, Z + .13); P(manometro(.027), X + .16, .916, Z + .13, 0, .4); P(bocal(.012, .024), X - .17, .826, Z + .1); P(filtroRespiro(.02, .12), X - .17, .862, Z + .1); P(filtroRespiro(.017, .1), X + .02, .835, Z - .19);
    P(comandos(.2, .042), .364, .377, .1685); P(torreSinal(.15, .012), .47, .598, -.2); P(placaInox('BR-20', 'BANCADA', .16, .044), -.3, .047, .2605); P(grade(.3, .3, 9), .5105, .36, -.05, 0, H); P(mangueira([[X + .06, 1.02, Z], [.1, 1.06, -.1], [.28, .82, -.16], [.33, .6, -.16]], .008));
  },
  'mini-purificacao'({ P }) {
    for (const [i, x] of [-.31, .006, .318].entries()) P(manometro(.026, { haste: .02, valor: .35 + i * .12 }), x, .945, .1);
    P(alca(.22, .035), .546, .52, 0, 0, H); P(alca(.22, .035), -.546, .52, 0, 0, -H); P(torreSinal(.15, .012), .47, .855, -.17); P(placaInox('PURIFICA 3', 'CARTUCHOS', .2, .05), -.36, .055, .297); P(comandos(.2, .046), .36, .055, .3);
  },
  'mini-liofilizador'({ P }) {
    P(linha([[-.35, .69, -.12], [-.35, .79, -.12], [.32, .79, -.12], [.32, .63, -.12]], .02, 'polido', [[1, .3]])); P(manometro(.032, { sub: 'mbar', valor: .12 }), .06, .872, -.12); P(valvulaBorboleta(.022), .18, .79, -.12); P(comandos(.2, .04), .366, .402, .1835);
    P(torreSinal(.15, .012), .48, .636, -.17); P(placaInox('LIO-5', 'LIOFILIZADOR', .18, .046), -.3, .052, .2925); P(grade(.28, .3, 9), .503, .36, -.02, 0, H);
  },
  'mini-controle'({ P }) {
    P(torreSinal(.15, .012), .4, .437, -.2); P(manometro(.028, { sub: '°C', valor: .4 }), -.36, .492, -.02); P(grade(.24, .2, 7), .47, .25, -.1, 0, H); P(grade(.24, .2, 7), -.467, .25, -.1, 0, -H); P(placaInox('QC-4', 'AMOSTRAS', .18, .046), -.36, .046, .2755); P(alca(.26, .03), 0, .437, -.1, -H);
    for (const x of [-.4, .4]) P(olhal(.012), x, .437, -.24);
  },
  'mini-frio'({ P }) {
    for (const y of [.31, 1.13]) P(dobradica(.09, .01), -.449, y, .282); P(manometro(.026, { sub: '°C', haste: .002, valor: .2 }), .37, 1.417, .263); P(ventilador(.11), -.18, 1.457, -.05); P(ventilador(.11), .16, 1.457, -.05); P(grade(.6, .06, 3), 0, .055, .292); P(grade(.34, .5, 14), .4465, .6, -.05, 0, H);
  },
  'cabine-bio'({ P }) {
    P(manometro(.034, { sub: 'Pa', haste: .003, valor: .55 }), .088, 1.965, .418); P(torreSinal(.2), .62, 2.202, -.28); for (const x of [-.6, .3]) P(olhal(.018), x, 2.202, .2);
    P(grade(.3, .16, 5), .7225, 2.0, -.08, 0, H); P(grade(.3, .16, 5), -.7225, 2.0, -.08, 0, -H); P(alca(.3, .04), .7305, 1.2, .05, 0, H, 0); P(placaInox('SB-120', 'CLASSE II · TIPO A2', .26, .05), -.5, .812, .404);
    P(bloco(.24, .012, .09, 'branco'), -.36, .935, -.12); P(bloco(.24, .006, .09, 'branco'), -.36, .91, -.12); for (let i = 0; i < 12; i++) { const x = -.46 + (i % 6) * .04, z = -.142 + (i > 5) * .044; P(solido(torno([[0, 0], [.6, .1], [1, .5], [1, 8], [1.1, 8], [1.1, 8.4], [0, 8.4]], .0095, 14), 'vidro'), x, .892, z); P(solido(torno([[0, 0], [1.2, 0], [1.2, 1.7], [0, 1.8]], .0095, 14), i % 3 ? 'azul' : 'vermelho'), x, .972, z); }
    for (let i = 0; i < 4; i++) { P(solido(torno([[0, 0], [1, 0], [1, .24], [.96, .24], [.95, .04], [0, .04]], .045, 30), 'vidro'), .2, .892 + i * .014, -.1); P(solido(torno([[0, 0], [.94, 0], [.94, .08], [0, .08]], .045, 26), 'amarelo'), .2, .8945 + i * .014, -.1); }
    P(solido(torno([[0, 0], [1, 0], [1, .8], [.4, 1.4], [.36, 2], [.5, 2.1], [0, 2.1]], .036, 26), 'silicone'), .42, .89, -.16); P(solido(torno([[0, 0], [1.4, 0], [1.4, 2], [1.1, 4], [0, 4]], .012, 16), 'verde'), .42, .966, -.16);
    P(bloco(.09, .12, .02, 'silicone'), .5, 1.15, -.335); for (const x of [.48, .52]) P(solido(torno([[0, 0], [1, 0], [.9, .3], [0, .3]], .009, 14), 'preto'), x, 1.15, -.325, H);
  },
  'hig-cabine-uv'({ P }) {
    for (const y of [.32, 1.004]) P(dobradica(.1, .011), -.362, y, .338); P(aviso('atencao', .07), .1, .95, .3625); P(grade(.34, .16, 5), .372, 1.2, 0, 0, H); P(grade(.34, .16, 5), -.372, 1.2, 0, 0, -H);
  },
  'hig-posto-higiene'({ P }) {
    P(placaInox('LAVE AS MÃOS', '', .2, .05), -.28, 1.2, -.188); P(solido(torno([[0, 0], [1, 0], [1, 2.2], [.5, 2.7], [.4, 3.1], [.4, 3.4], [0, 3.4]], .028, 24), 'silicone'), .36, .867, .1); P(solido(torno([[0, 0], [.55, 0], [.55, .5], [.25, .6], [.25, 1.1], [0, 1.1]], .028, 20), 'azul'), .36, .962, .1); P(bloco(.05, .008, .012, 'azul'), .345, .99, .1);
    P(linha([[-.122, .77, .027], [-.122, .62, .027], [-.122, .62, -.1], [-.122, .7, -.17]], .02, 'polido', [[0, .5]]));
  },
  'bancada-sanduiche'({ P }) {
    P(manometro(.026, { sub: '°C', haste: .002, valor: .15 }), .0, .72, .262); P(comandos(.17, .044), -.42, .722, .2495);
    for (const x of [-.56, .56]) P(solido(new T.CylinderGeometry(.011, .011, .44, 16), 'polido'), x, 1.06, -.262);
    P(bloco(1.2, .02, .2, 'inox'), 0, 1.285, -.2); P(alca(1.1, .03, .007), 0, 1.2, -.262);
    [0x9c4a2a, 0x7d8f3c, 0xc9a13a, 0x5b3a26, 0xb9b2a0].forEach((cor, i) => { const x = -.44 + i * .1; P(solido(torno([[0, 0], [1, 0], [1.05, .2], [1.05, 2.3], [.9, 2.6], [.9, 2.7], [0, 2.7]], .032, 26), 'vidro'), x, 1.296, -.2); P(solido(torno([[0, 0], [.94, 0], [.94, 1.7], [0, 1.75]], .032, 22), materialMaquina(cor, 'alimento')), x, 1.3, -.2); P(solido(torno([[0, 0], [1.02, 0], [1.02, .5], [.9, .62], [0, .62]], .032, 26), 'latao'), x, 1.38, -.2); });
    for (const [i, x] of [.1, .2, .3].entries()) { P(solido(torno([[.0, .5], [.3, .35], [1, .3], [.6, .1], [0, 0]].map(([r, y]) => [r, -y]), .035, 20), 'polido'), x, 1.09 - i * .006, -.225); P(solido(new T.CylinderGeometry(.005, .005, .1, 10), 'polido'), x, 1.14, -.225); }
    for (let i = 0; i < 5; i++) P(solido(torno([[0, 0], [1, .05], [1.04, .12], [.6, .16], [0, .12]], .085, 34), 'branco'), .42, 1.296 + i * .011, -.2);
  },

  // ---------------- oficina · padaria ----------------
  'padaria-amassadeira'({ P }) {
    P(comandos(.2, .055), .18, .82, .0045); P(placaInox('ESPIRAL 40', 'ATÉ 25 KG DE MASSA', .24, .07), .18, .69, .003); P(emergencia(), -.13, 1.035, .091); P(olhal(.016), .2, 1.14, -.3); P(olhal(.016), -.1, 1.14, -.2);
    P(mangueira([[.41, .22, -.3], [.47, .16, -.34], [.46, .06, -.42], [.3, .03, -.46]], .009, 'preto', false)); P(solido(torno([[0, 0], [1.6, 0], [1.6, .4], [1, .8], [1, 1.6], [0, 1.6]], .014, 18), 'preto'), .409, .22, -.3, 0, 0, -H);
    P(aviso('atencao', .055), .4125, .86, -.12, 0, H); P(parafusosFace([[-.0, .18, .0035], [.36, .18, .0035], [.36, .92, .0035]], .008));
    P(solido(torno([[1, 0], [1.03, .02], [1.03, .1], [1, .12]], .281, 44), 'borracha'), -.12, .255, .11);
  },
  'padaria-forno'({ P }) {
    const ch = P(solido(torno([[1.3, 0], [1.3, .16], [.98, .2], [.98, 2.4], [1.05, 2.42], [1.05, 2.62], [.98, 2.64], [.98, 3.1], [.9, 3.1], [.9, .2]], .062, 32), 'inox'), .27, 1.28, -.2); ch.name = 'Chaminé do forno';
    P(solido(torno([[1.5, 0], [1.5, .08], [.2, .62], [0, .64]], .066, 32), 'inox'), .27, 1.5, -.2); for (const a of [0, 2.09, 4.19]) P(bloco(.006, .05, .01, 'polido'), .27 + sen(a) * .06, 1.485, -.2 + cos(a) * .06, 0, a);
    for (const y of [.735, 1.155]) P(manometro(.04, { sub: '°C', haste: .004, valor: y > 1 ? .64 : .58 }), .5, y, .3);
    P(comandos(.2, .052), .5, .28, .3); P(grade(.44, .6, 14), .632, .62, -.04, 0, H); P(alca(.46, .055, .009), -.628, .9, -.02, 0, -H); P(placaInox('LASTRO DUPLO', 'FORNO DE PEDRA', .26, .046), -.1, 1.25, .352); P(aviso('quente', .055), .43, .2, .297);
    for (const x of [-.57, .37]) P(olhal(.016), x, 1.281, .25);
    for (const y of [.42, .89]) P(solido(torno([[0, 0], [1, 0], [1, .5], [.4, .8], [.4, 2.2], [0, 2.2]], .016, 18), 'latao'), -.628, y, .22, 0, 0, H);
  },
  'padaria-divisora'({ P }) {
    P(parafusosCirculo(14, .247, .0075), -.05, .695, .05); for (const x of [-.215, .175]) P(fecho(.05), x, .38, .235); P(placaInox('DIVISORA 30', 'PORÇÕES IGUAIS', .2, .055), -.02, .29, .233);
    P(manometro(.036, { valor: .5 }), -.24, 1.285, -.15); P(emergencia(), -.16, .52, .233); P(grade(.26, .2, 7), .292, .36, -.03, 0, H); P(grade(.26, .2, 7), -.372, .36, -.03, 0, -H);
    P(aviso('atencao', .05), .16, .29, .233); P(solido(torno([[0, 0], [1, 0], [1.1, .3], [1, .6], [0, .6]], .05, 30), 'polido'), .18, 1.215, -.15);
  },

  // ---------------- oficina · laticínios ----------------
  'laticinios-pasteurizador'({ P }) {
    P(manometro(.034, { sub: '°C', valor: .72 }), .07, .815, -.1); P(manometro(.034), -.39, .815, -.1); P(torreSinal(.2), .65, .835, -.3);
    for (const x of [-.425, .11]) for (const y of [.29, .69]) for (const z of [-.25, .05]) P(solido(new T.CylinderGeometry(.021, .021, .026, 6), 'latao'), x, y, z, 0, 0, H);
    P(bloco(.21, .22, .09, 'grafite'), -.22, .68, .3); P(manometro(.074, { sub: '°C', haste: .002, valor: .7 }), -.22, .685, .349); P(bloco(.03, .06, .03, 'polido'), -.22, .8, .3); P(placaInox('PASTEURIZADOR', 'PLACAS · 500 L/H', .3, .05), .1, .077, .402);
    P(bloco(.09, .05, .08, 'grafite'), .45, .335, -.16); P(mangueira([[.47, .36, -.2], [.55, .45, -.25], [.52, .6, -.22]], .009)); P(comandos(.2, .05), .49, .62, -.138); P(filtroRespiro(.024, .13), -.52, .7, -.13);
    P(nivelVidro(.24, .007, 0xefe6cb, .7), -.52 - .155, .38, -.13, 0, -H);
  },
  'laticinios-cuba'({ P }) {
    P(manometro(.038, { sub: '°C', haste: .004, valor: .4 }), -.36, .64, .292, 0, -.36); P(valvulaBorboleta(.03, 'verde'), -.03, .29, .375, 0, H); P(torreSinal(.18), .55, .796, -.1);
    P(linha([[-.54, .56, -.06], [-.625, .56, -.06], [-.625, .15, -.06], [-.4, .15, -.06]], .015, 'polido', [[1, .2]])); P(valvulaDiafragma(.015), -.625, .32, -.06, 0, 0, H);
    P(placaInox('QUEIJARIA 200', 'CUBA DUPLA CAMISA', .24, .05), -.07, .077, .417); P(bloco(.12, .05, .1, 'grafite'), .46, .797, .05); P(parafusosFace([.4, .44, .48, .52].map((x) => [x, .62, .101]), .007));
    P(emergencia(.016), .57, .45, -.094);
  },
  'laticinios-prensa'({ P }) {
    P(reguladorAr(.055), -.24, 1.205, .335); P(emergencia(), -.42, 1.21, .3015); P(placaInox('PRENSA 3', 'PNEUMÁTICA', .15, .055), -.06, 1.21, .3025);
    for (const [i, x] of [-.27, 0, .27].entries()) { P(mangueira([[x, 1.265, -.01], [x + .02, 1.32, -.03], [x + .06, 1.345 + i * .006, -.12], [x + .09, 1.29, -.22], [x + .09, 1.262, -.23]], .006, 'azul', false)); P(solido(new T.CylinderGeometry(.034, .034, .02, 6), 'latao'), x, 1.274, -.01); }
    for (const x of [-.46, .46]) for (const z of [-.27, .27]) P(solido(new T.CylinderGeometry(.03, .03, .034, 6), 'polido'), x, 1.282, z);
    P(mangueira([[-.21, 1.25, .33], [-.2, 1.32, .27], [-.2, 1.31, .05], [-.18, 1.29, -.2]], .007, 'azul', false)); P(valvulaBorboleta(.018, 'azul'), .56, .4, .04); P(aviso('atencao', .055), -.46, .95, .313);
  },
  'laticinios-maturacao'({ P }) {
    for (const x of [-.412, .412]) for (const y of [.32, .77, 1.22]) P(dobradica(.11, .0115), x, y, .333);
    P(manometro(.036, { sub: '%UR', haste: .003, valor: .8 }), -.005, 1.5, .309); P(ventilador(.17), -.17, 1.652, -.03); P(ventilador(.17), .21, 1.652, -.03);
    P(placaInox('MATURAÇÃO', '12 °C · 85% UR', .28, .056), 0, .15, .3085); P(grade(.4, .18, 6), .437, 1.5, -.02, 0, H); P(grade(.4, .18, 6), -.437, 1.5, -.02, 0, -H);
    P(linha([[.44, .2, -.2], [.49, .2, -.2], [.49, .09, -.2]], .011));
  },
  'laticinios-envase'({ P }) {
    P(solido(torno([[.24, 0], [.28, .4], [1, 1.25], [1, 1.95], [1.05, 1.98], [1.05, 2.05], [.97, 2.05], [.96, 1.3], [.22, .42]], .118, 40), 'polido'), .13, 1.322, -.18).name = 'Tremonha';
    for (let i = 0; i < 9; i++) P(solido(torno([[.72, 0], [1, .9], [1.07, .92], [1.07, .98], [.97, .98], [.7, .06], [0, .05]], .036, 24), 'branco'), -.36, 1.325 + i * .021, -.18);
    for (let i = 0; i < 3; i++) P(solido(new T.CylinderGeometry(.004, .004, .28, 10), 'polido'), -.36 + sen(i * 2.09) * .043, 1.465, -.18 + cos(i * 2.09) * .043);
    P(comandos(.22, .055), .26, .55, .3075); P(placaInox('ROTATIVA 12', 'ENVASE E SELAGEM', .24, .06), .26, .455, .3045); P(torreSinal(.18), .5, 1.256, .02);
    P(mangueira([[-.26, 1.232, -.09], [-.2, 1.3, -.02], [-.05, 1.36, -.04], [.0, 1.32, -.13]], .006, 'azul', false)); P(reguladorAr(.045), -.45, .62, .33); P(aviso('atencao', .05), .47, .455, .3045);
    P(grade(.38, .3, 9), .527, .42, -.02, 0, H);
  },

  // ---------------- oficina · conservas e licores ----------------
  'lavadora-vegetais'({ P }) {
    P(linha([[.22, .745, -.255], [.22, 1.05, -.255], [.22, 1.05, -.03], [.22, .97, -.03]], .014)); P(solido(torno([[1, 0], [1.5, -.2], [1.5, -.9], [1.2, -1.1], [0, -1.1]], .015, 20), 'fosco'), .22, .985, -.03); P(valvulaBorboleta(.017, 'azul'), .22, .87, -.255, 0, 0, H);
    P(manometro(.032), -.46, .925, -.232); P(motorDeitado(.05, .17), .01, .315, -.33, 0, Math.PI); P(bloco(.36, .018, .15, 'fosco'), -.08, .248, -.32); for (const x of [-.22, .06]) P(bloco(.03, .09, .03, 'inox'), x, .2, -.3);
    P(emergencia(.017), .52, .86, -.239); P(torreSinal(.17), .6, 1.075, -.2); P(valvulaBorboleta(.02, 'verde'), -.42, .43, .05, 0, 0, H); P(placaInox('LAVADORA', 'IMERSÃO E ASPERSÃO', .26, .05), -.13, .465, .331);
  },
  'envase-conservas'({ P }) {
    P(motorDeitado(.052, .18), .5, .5, -.12, 0, -H); P(bloco(.14, .15, .035, 'grafite'), .5, .55, -.02 - .11); P(emergencia(), .52, .61, .2935); P(placaInox('ENVASE 8', 'CONSERVAS', .2, .055), -.36, .61, .293); P(torreSinal(.18), .48, 1.366, -.16);
    for (const x of [-.12, .3]) { P(bloco(.03, .05, .028, 'amarelo'), x, .775, .275); P(solido(torno([[0, 0], [1, 0], [.8, .5], [0, .6]], .008, 14), 'luzVermelha'), x, .785, .26, -H); P(mangueira([[x, .75, .285], [x + .02, .7, .31], [x + .03, .64, .3]], .004, 'preto', false)); }
    const cores = [0x7d9d3e, 0xc9682c, 0x9c2f3a, 0xc9b13c].map((c) => materialMaquina(c, 'alimento'));
    for (let i = 0; i < 30; i++) { const a = i * 2.39996, r = .155 * Math.sqrt((i + .5) / 30), s = .024 + (i % 4) * .004; const o = P(solido(new T.SphereGeometry(s, 14, 10), cores[i % 4]), sen(a) * r, 1.305 + (i % 3) * .009 - r * .05, .088 + cos(a) * r, i, a); o.scale.set(1, .82 + (i % 3) * .3, 1); }
    P(parafusosFace([-.6, -.2, .1, .38, .62].map((x) => [x, .635, .2905]), .007)); P(mangueira([[.05, 1.1, .02], [.13, 1.15, -.08], [.2, 1.1, -.24]], .007, 'azul', false));
  },
  'macerador-licores'({ P }) {
    const X = -.09;
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + .3; P(fecho(.052), X + sen(a) * .366, .982, cos(a) * .366, 0, a); }
    P(bocal(.016, .034), X - .17, 1.055, -.12); P(manometro(.036), X - .17, 1.175, -.12); P(bocal(.016, .034), X + .2, 1.05, -.1); P(filtroRespiro(.024, .14), X + .2, 1.095, -.1);
    P(valvulaBorboleta(.028, 'vermelho'), X + .01, .185, .31, 0, H); P(nivelVidro(.34, .008, 0x8b305b, .75), X + sen(1.05) * .392, .56, cos(1.05) * .392, 0, 1.05); P(manometro(.036, { sub: '°C', haste: .004, valor: .35 }), X + sen(-.75) * .362, .6, cos(-.75) * .362, 0, -.75);
    P(placaInox('MACERADOR 120', 'LICORES ARTESANAIS', .17, .06), X, .8, .3575); for (const y of [.47, .93]) P(parafusosCirculo(1, .388, .01), X, y, 0);
  },
  'filtro-licores'({ P }) {
    P(manometro(.036, { valor: .6 }), -.53, 1.055, .06); P(manometro(.036, { valor: .3 }), .57, 1.048, 0);
    P(motorDeitado(.052, .18), .12, .33, -.06, 0, Math.PI); P(solido(torno([[0, 0], [1, 0], [1.05, .15], [1.05, .5], [.6, .66], [.3, .9], [0, .9]], .066, 32), 'polido'), -.01, .33, -.06, 0, 0, H); P(bloco(.4, .018, .17, 'fosco'), .06, .262, -.06); for (const x of [-.1, .22]) P(bloco(.03, .1, .5, 'inox'), x, .205, -.03);
    P(mangueira([[-.075, .33, -.06], [-.2, .34, -.02], [-.36, .4, .1], [-.44, .46, .17]], .015, 'silicone', false)); P(mangueira([[-.01, .39, -.06], [.05, .47, .0], [.25, .45, .1], [.42, .46, .16]], .013, 'silicone', false));
    P(placaInox('FILTRO PRENSA', '9 PLACAS', .24, .045), .3, .553, .2675); P(valvulaBorboleta(.02, 'verde'), .59, .53, .17); P(emergencia(.016), -.53, .62, .2285);
    for (const x of [-.59, .63]) for (const z of [-.18, .18]) P(solido(new T.CylinderGeometry(.026, .026, .022, 6), 'latao'), x, .76, z, 0, 0, H);
  },
  'envase-licores'({ P }) {
    P(manometro(.024, { haste: .018 }), -.03, .953, -.12); P(placaInox('ENVASE 2', 'LICORES', .16, .042), .12, .708, .2065); P(emergencia(.015), -.2, .708, .2065); P(alca(.2, .035), .393, .742, 0, 0, H); P(alca(.2, .035), -.393, .742, 0, 0, -H);
    P(solido(torno([[.2, 0], [.24, .5], [1, 1.3], [1.06, 1.36], [1.06, 1.42], [.96, 1.4], [.18, .52]], .045, 30), 'latao'), -.18, 1.083, -.09); P(aviso('atencao', .035), -.06, .84, .0325);
    P(solido(torno([[0, 0], [1, 0], [1, .3], [.92, .36], [0, .36]], .05, 30), 'fosco'), .07, .757, .02);
  },
};

/** Coloca os detalhes da máquina. Peças presas a portas recebem o grupo delas como último argumento de P. */
export function detalharMaquina(id, g) {
  const f = DETALHES[id];
  if (!f) return g;
  const raiz = new T.Group(); raiz.name = 'Detalhes de acabamento'; g.add(raiz);
  const achar = (nome) => { let a = null; g.traverse((o) => { if (!a && o.name === nome) a = o; }); return a ?? raiz; };
  f({
    P(o, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, pai = raiz) { o.position.set(x, y, z); o.rotation.set(rx, ry, rz, 'YXZ'); pai.add(o); return o; },
    grupo: achar,
    todos(nome) { const l = []; g.updateMatrixWorld(true); g.traverse((o) => { if (o.name === nome) l.push(o.getWorldPosition(new T.Vector3())); }); return l; },
  });
  return g;
}

/** Detalha e une um modelo que tem interface própria. `clicaveis` continuam como malhas separadas. */
export function refinarModelo(id, g, posar, clicaveis = []) {
  for (const o of clicaveis) if (o) o.userData.solto = true;
  detalharMaquina(id, g);
  return compactarModelo(g, posesDeEnsaio(posar));
}

/** Último passo de todo modelo de máquina: detalhes, união das peças paradas e a interface de sempre. */
export function finalizarMaquina(id, g, atualizar, posar = (v, t, a) => atualizar(v, t, a, { efeitos: true })) {
  detalharMaquina(id, g);
  compactarModelo(g, posesDeEnsaio(posar));
  return { g, atualizar };
}
