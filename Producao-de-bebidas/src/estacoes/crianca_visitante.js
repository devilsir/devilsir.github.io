// Criança que acompanha as famílias: corpo próprio (não é um adulto encolhido), joelhos e cotovelos, e um jeito mais solto de andar e esperar.
import * as THREE from '../../vendor/three.module.js';
import { FORMAS, TIPO, materialCorpo } from './formas_corpo.js';
import { instanciarAvatar } from './avatar_instancias.js';
import { amostrarPassoNPC, amplitudePasso } from './animacoes_npc.js';
import { poseGesto, ROLO_SOLTO } from './gestos_npc.js';

const PELE = [0xeac1a3, 0xbf8260, 0x895a47, 0x694132], CABELO = [0x2e241f, 0x483024, 0xa06736, 0x372b2a], CAMISETA = [0xd7876a, 0x6395b4, 0xc5a55d, 0x7faa85, 0xa281a7];
const SHORTS = [0x3f5f73, 0x5b4a3c, 0x44506e], TENIS = [0xc8473c, 0x2f7a8c, 0xe0a53a, 0x5b8a4a], ESTAMPA = [0xf6e9c8, 0xffffff, 0x35506b];
// Passo curto e joelho alto: é assim que uma criança acompanha adultos.
const PASSO = {
  andar: { cad: 1, quadril: .50, joelho: .74, braco: .62, cotovelo: .24, balanco: .034, inclinacao: -.035, onda: 0 },
  correr: { cad: 1, quadril: .70, joelho: 1.05, braco: .82, cotovelo: .8, balanco: .04, inclinacao: -.17, onda: 0 },
};
const QUADRIL = .395, COXA = .175, CANELA = .172, PERNA = .37 / .74;
const { sin, cos, max, abs, PI } = Math, limitar = THREE.MathUtils.clamp, misturar = THREE.MathUtils.lerp;

export function crianca3D(pessoa) {
  const raiz = new THREE.Group(), seed = pessoa.semente >>> 0, de = (lista, n = 0) => lista[(seed >>> n) % lista.length];
  raiz.name = pessoa.nome;
  const tintas = new Map(), tinta = (cor, tipo) => { const k = cor + ':' + tipo; if (!tintas.has(k)) tintas.set(k, materialCorpo(cor, tipo)); return tintas.get(k); };
  const no = (pai, x, y, z, nome = '') => { const g = new THREE.Group(); g.position.set(x, y, z); g.name = nome; pai.add(g); return g; };
  const peca = (pai, forma, cor, tipo, [x, y, z], [w, h, d], [rx, ry, rz] = [0, 0, 0]) => {
    const m = new THREE.Mesh(FORMAS[forma], tinta(cor, tipo)); m.position.set(x, y, z); m.scale.set(w, h, d); m.rotation.set(rx, ry, rz); m.userData.ignorarRaio = true; pai.add(m); return m;
  };
  const pele = PELE[seed % 4], cabelo = CABELO[seed % 4], camiseta = CAMISETA[seed % 5], shorts = de(SHORTS, 3), tenis = de(TENIS, 5), estampa = de(ESTAMPA, 7), { tecido, brilho, couro } = TIPO, tPele = TIPO.pele, tCabelo = TIPO.cabelo;

  const corpo = no(raiz, 0, 0, 0, 'Corpo infantil'), tronco = no(corpo, 0, QUADRIL, 0, 'Tronco');
  peca(tronco, 'tronco', camiseta, tecido, [0, .148, 0], [.30, .33, .20]);
  peca(tronco, 'macia', shorts, tecido, [0, -.012, 0], [.272, .12, .196]);
  peca(tronco, 'maciaP', camiseta, tecido, [0, .006, 0], [.292, .035, .204]);
  peca(tronco, 'membro', pele, tPele, [0, .315, 0], [.085, .10, .085]);
  // Listras, estrela bordada ou bolso, conforme a criança
  if (seed % 3 === 0) for (const y of [.09, .15, .21]) peca(tronco, 'maciaP', estampa, tecido, [0, y, -.002], [.292 + (y > .1 ? .004 : 0), .02, .204]);
  else if (seed % 3 === 1) { peca(tronco, 'ovalP', estampa, tecido, [0, .165, -.092], [.10, .10, .025]); peca(tronco, 'ovalP', tenis, tecido, [0, .165, -.099], [.055, .055, .022]); }
  else { peca(tronco, 'chapaP', estampa, tecido, [.062, .19, -.094], [.075, .07, .018]); peca(tronco, 'maciaP', tenis, tecido, [.062, .222, -.097], [.078, .013, .018]); }
  if (seed % 4 === 1) { // mochila escolar
    peca(tronco, 'macia', tenis, tecido, [0, .165, .148], [.225, .26, .13]); peca(tronco, 'macia', shorts, tecido, [0, .11, .212], [.165, .12, .05]);
    for (const s of [-1, 1]) peca(tronco, 'barra', tenis, tecido, [s * .092, .2, -.088], [.032, .19, .03]);
  }

  const cabeca = no(tronco, 0, .465, -.012, 'Cabeça');
  peca(cabeca, 'cabeca', pele, tPele, [0, 0, 0], [.305, .32, .30]);
  for (const s of [-1, 1]) {
    peca(cabeca, 'ovalP', pele, tPele, [s * .152, -.012, .008], [.035, .062, .045]);
    peca(cabeca, 'ovalP', 0xe59a86, tPele, [s * .082, -.052, -.128], [.05, .03, .02]);
    peca(cabeca, 'barra', cabelo, tCabelo, [s * .062, .058, -.143], [.016, .05, .016], [0, 0, PI / 2 - s * .16]);
    peca(cabeca, 'barra', 0xa84f4a, tPele, [s * .036, -.071, -.135], [.013, .026, .013], [0, 0, PI / 2 + s * .75]);
  }
  peca(cabeca, 'ovalP', pele, tPele, [0, -.022, -.152], [.034, .032, .034]);
  const boca = peca(cabeca, 'barra', 0xa84f4a, tPele, [0, -.0795, -.138], [.015, .062, .014], [0, 0, PI / 2]);
  const olhos = [-1, 1].map((s) => {
    const o = no(cabeca, s * .062, .016, -.139, 'Olho');
    peca(o, 'ovalP', 0xf8f4ec, brilho, [0, 0, 0], [.052, .058, .022]); peca(o, 'ovalP', de([0x3b2a20, 0x4b6b3c, 0x3d6285], 9), brilho, [0, -.001, -.008], [.034, .038, .014]); peca(o, 'ovalP', 0x15100e, brilho, [0, -.001, -.0125], [.017, .02, .009]); peca(o, 'ovalP', 0xffffff, brilho, [.007, .01, -.016], [.009, .010, .006]);
    return o;
  });
  // Cabelo: curto espetado, cachos ou marias-chiquinhas; alguns de boné
  peca(cabeca, 'macia', cabelo, tCabelo, [0, .082, .022], [.325, .20, .315]); peca(cabeca, 'macia', cabelo, tCabelo, [0, -.01, .102], [.29, .22, .13]);
  const soltos = [], penteado = seed % 3;
  if (penteado === 0) for (const s of [-1, 1]) {
    const rabo = no(cabeca, s * .15, .05, .06, 'Mecha solta'); soltos.push(rabo);
    peca(rabo, 'ovalP', tenis, tecido, [s * .012, 0, 0], [.04, .04, .04]); peca(rabo, 'mecha', cabelo, tCabelo, [s * .03, -.075, .01], [.075, .17, .075], [0, 0, s * .22]);
  } else if (penteado === 1) for (let i = 0; i < 15; i++) { const a = i * 2.4, r = .05 + (i % 5) * .026; peca(cabeca, 'ovalP', cabelo, tCabelo, [cos(a) * r * 1.05, .172 - r * r * 3.6, sin(a) * r - .004], [.085, .08, .085]); }
  else for (let i = 0; i < 7; i++) peca(cabeca, 'mecha', cabelo, tCabelo, [(i - 3) * .037, .128 - abs(i - 3) * .008, -.108], [.058, .105, .05], [-2.35 - (i % 2) * .2, 0, (i - 3) * -.13]);
  if (seed % 5 === 2 && penteado) { peca(cabeca, 'macia', tenis, tecido, [0, .125, .012], [.345, .165, .34]); peca(cabeca, 'chapaP', tenis, tecido, [0, .078, -.205], [.24, .025, .17], [.12, 0, 0]); peca(cabeca, 'ovalP', estampa, tecido, [0, .125, -.155], [.07, .06, .03]); }

  const bracos = [-1, 1].map((s) => {
    const ombro = no(tronco, s * .158, .268, 0, 'Ombro');
    peca(ombro, 'membro', camiseta, tecido, [0, -.05, 0], [.10, .135, .105]); peca(ombro, 'membro', pele, tPele, [0, -.085, 0], [.066, .13, .068]);
    const cotovelo = no(ombro, 0, -.135, 0, 'Cotovelo'); peca(cotovelo, 'membro', pele, tPele, [0, -.055, 0], [.062, .15, .062]);
    const punho = no(cotovelo, 0, -.128, 0, 'Punho'); peca(punho, 'macia', pele, tPele, [0, -.022, -.002], [.052, .062, .04]); peca(punho, 'barra', pele, tPele, [s * .024, -.012, -.014], [.018, .042, .018], [-.3, 0, s * .5]);
    for (let i = 0; i < 3; i++) peca(punho, 'barra', pele, tPele, [(i - 1) * .016, -.055, -.006], [.016, .036, .017], [.35, 0, 0]);
    return { ombro, cotovelo, punho };
  });
  const pernas = [-1, 1].map((s) => {
    const quadril = no(corpo, s * .072, QUADRIL, 0, 'Quadril'); quadril.rotation.order = 'ZXY';
    peca(quadril, 'membro', shorts, tecido, [0, -.068, 0], [.132, .19, .142]); peca(quadril, 'membro', pele, tPele, [0, -.12, 0], [.092, .16, .096]);
    const joelho = no(quadril, 0, -COXA, 0, 'Joelho'); peca(joelho, 'membro', pele, tPele, [0, -.06, 0], [.086, .17, .088]); peca(joelho, 'membro', 0xf4f0e6, tecido, [0, -.118, 0], [.09, .08, .092]);
    const pe = no(joelho, 0, -CANELA, 0, 'Pé'); peca(pe, 'sapato', tenis, couro, [0, -.004, -.026], [.105, .085, .172]); peca(pe, 'macia', 0xf4efe4, tecido, [0, -.036, -.026], [.108, .022, .178]); peca(pe, 'maciaP', 0xf4efe4, tecido, [0, .018, -.052], [.05, .012, .045], [.35, 0, 0]);
    return { quadril, joelho, pe };
  });
  raiz.traverse((o) => { o.castShadow = false; });
  const lote = instanciarAvatar(raiz), tamanho = .98 + (seed % 4) * .045, fase = (seed % 991) / 157;
  raiz.scale.setScalar(tamanho);

  const passo = {}; let fasePasso = fase % 6, anda = 0, rumoAntes = null, guinada = 0, molaZ = 0, velZ = 0;
  return {
    raiz,
    animar({ t, dt }, v, gesto) {
      dt = Math.min(.1, max(0, dt || 0)); const k = (n) => 1 - Math.exp(-n * dt), rumo = raiz.rotation.y;
      if (rumoAntes != null && dt) guinada = misturar(guinada, limitar(Math.atan2(sin(rumo - rumoAntes), cos(rumo - rumoAntes)) / dt, -6, 6), k(8));
      rumoAntes = rumo; const pivo = v < .05 ? Math.min(.45, max(0, abs(guinada) - .7) * .22) : 0;
      amostrarPassoNPC(PASSO, v, fasePasso, passo, (v + pivo) * dt / (PERNA * tamanho), pivo ? .45 : amplitudePasso(v * 1.35)); fasePasso = passo.fase;
      anda = misturar(anda, max(pivo, Math.min(1, v / .4)), k(11));
      const parado = 1 - anda, q = t + fase, c = parado > .8 && (!gesto || gesto === 'olharAoRedor') ? poseGesto(gesto || null, undefined, q) : poseGesto(gesto || null, undefined, q);
      const rindo = gesto === 'rir', falando = gesto === 'conversar', livre = parado > .9 && !gesto;
      // À toa, balança na ponta dos pés, dá pulinhos e olha em volta.
      const ciclo = (q * .9) % 9.4, pula = livre && ciclo < 1.2 ? max(0, sin(ciclo / .6 * PI % PI)) : rindo ? max(0, sin(t * 9)) * .35 : 0, aterrissa = livre && ciclo < 1.35 ? max(0, cos(ciclo / .6 * PI * 2)) * .5 : 0, ponta = livre && ciclo > 4 && ciclo < 7 ? .5 - .5 * cos((ciclo - 4) / 3 * PI * 4) : 0;
      const peso = parado * sin(q * .8), agacha = max(c?.agacha ?? 0, aterrissa * .55), giro = passo.frente * .24 * anda + (livre ? sin(q * 1.3) * .16 : 0) + (c?.giro ?? 0);
      tronco.rotation.set(misturar(tronco.rotation.x, passo.inclinacao * anda + (c?.inclina ?? 0) + (rindo ? -.12 + sin(t * 13) * .05 : 0), k(11)), misturar(tronco.rotation.y, giro, k(12)), misturar(tronco.rotation.z, limitar(guinada * v * .05, -.14, .14) - passo.lateral * passo.balanco * anda - peso * .03, k(9)));
      tronco.position.x = passo.lateral * .012 * anda + peso * .014; tronco.scale.y = 1 + sin(q * 2.1) * .008;
      bracos.forEach(({ ombro, cotovelo, punho }, i) => {
        const s = i ? 1 : -1, m = c && (i ? c.usaD : c.usaE) ? (i ? c.d : c.e) : null; let o = passo.bracos[i] * anda + .06 + (livre ? sin(q * 1.3 + i * PI) * .22 : 0), f = s * (.10 + pula * .9 + parado * .03), d = passo.cotovelos[i] * anda + parado * .26 + pula * .5, r = ROLO_SOLTO, p = -.05;
        if (m) { o = m.ombro; f = m.fora; d = m.dobra; r = m.rolo; p = m.punho; }
        else if (rindo) { o = .55 + sin(t * 13 + i) * .05; f = s * -.12; d = 1.5; r = .6; } else if (falando && i) { o = .55 + sin(t * 4.6) * .22; d = .95 + sin(t * 5.7) * .25; f = .16; r = .3; }
        const z = k(m ? 11 : 15); ombro.rotation.set(misturar(ombro.rotation.x, o, z), misturar(ombro.rotation.y, m?.torc ?? 0, z), misturar(ombro.rotation.z, f, z)); cotovelo.rotation.x = misturar(cotovelo.rotation.x, d, z * .85); punho.rotation.set(misturar(punho.rotation.x, p, z), misturar(punho.rotation.y, s * r, z), 0);
      });
      let apoio = Infinity;
      pernas.forEach(({ quadril, joelho, pe }, i) => {
        const s = i ? 1 : -1, solta = max(0, -peso * s) * parado, h = passo.coxas[i] * anda + solta * .12 + agacha * 1.0 + pula * .25, j = -(passo.joelhos[i] * anda + solta * .22 + agacha * 1.85 + pula * .5 + .03), pisa = passo.pes[i] * anda * .9 - ponta * .55 * parado - pula * .4;
        quadril.rotation.set(h, 0, s * (.03 + agacha * .1) - tronco.position.x * 2.2 * parado); joelho.rotation.x = j; pe.rotation.set(-h - j + pisa, -s * .12 * parado, -quadril.rotation.z);
        apoio = Math.min(apoio, QUADRIL - COXA * cos(h) - CANELA * cos(h + j) - .046 * cos(pisa) - (pisa > 0 ? .06 : -.105) * sin(pisa));
      });
      corpo.position.y = -apoio + pula * .075 + passo.salto * .7 * anda;
      const olha = livre ? sin(q * .7) * .32 + sin(q * 1.9) * .12 : 0;
      cabeca.rotation.x = misturar(cabeca.rotation.x, (c?.cx ?? 0) + (rindo ? .16 + sin(t * 13) * .06 : gesto === 'escutar' ? .12 + max(0, sin(q * 2.6)) * -.14 : .05) - tronco.rotation.x * .5, k(9)); cabeca.rotation.y = misturar(cabeca.rotation.y, (c?.cy ?? 0) + olha + limitar(guinada * .16, -.5, .5) - tronco.rotation.y * .6, k(7)); cabeca.rotation.z = misturar(cabeca.rotation.z, (c?.cz ?? 0) + sin(q * .53) * .06, k(7));
      if (soltos.length && dt) { velZ += (-60 * molaZ - 7 * velZ - guinada * 5 + (pula - .2) * anda) * Math.min(dt, .033); molaZ = limitar(molaZ + velZ * Math.min(dt, .033), -.5, .5); soltos.forEach((g, i) => { const s = i ? 1 : -1; g.rotation.z = molaZ + s * (pula * .7 + abs(passo.frente) * anda * .22); g.rotation.x = anda * .2 + passo.corrida * .4; }); }
      const tempo = q % 3.7, pisca = tempo > 3.58 ? max(.1, abs(tempo - 3.64) * 16) : 1; for (const o of olhos) o.scale.y = pisca * (rindo ? .55 : 1);
      const abre = rindo ? 2.6 : falando ? 1.2 + max(0, sin(t * 11)) * 1.3 : 1; boca.scale.x = misturar(boca.scale.x, .015 * abre, k(18));
      lote.atualizar();
    },
    dispose() { raiz.removeFromParent(); lote.descartar(); for (const m of tintas.values()) m.dispose(); },
  };
}
