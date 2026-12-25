// Peças mecânicas e de processo detalhadas: tanque sanitário, válvula flangeada, bomba centrífuga,
// tubulação com flanges, agitador com redutor/pás inclinadas, queimador bicorona e rolos engrenados.
import * as THREE from '../../../vendor/three.module.js';
import { malha, material } from '../temas.js';
import { V, grupo, aoAtualizar, clicavel } from './base.js';
import { comInercia, engrenagem, parafusos, plaqueta, motorEletrico, labaredas } from './detalhes.js';
import { fundirPorMaterial } from '../refino.js';

const TAU = Math.PI * 2;

export function tanque({ nome = 'Tanque', raio = 0.6, altura = 1.6, conico = false, aberto = false, getNivel = () => 0, getCor = () => 0xd9c27a, pernas = true, chave = 'inox', visorNivel = true, tampa = true, maquina = null }) {
  const g = grupo(nome, maquina), raizTanque = g, yb = pernas ? 0.45 : 0;
  // Ferragens paradas: juntas no fim para custar poucas chamadas de desenho
  const ferragens = new THREE.Group();
  raizTanque.add(ferragens);

  // Costado cilíndrico com cordões de solda / reforço estrutural
  const corpo = malha(new THREE.CylinderGeometry(raio, raio, altura, 40, 1, true), chave);
  corpo.position.y = yb + altura / 2;
  corpo.userData.casca = true;
  g.add(corpo);
  for (const f of [0.02, 0.5, 0.98]) {
    const anel = malha(new THREE.TorusGeometry(raio + 0.006, 0.0125, 10, 56), 'inoxEscuro');
    anel.rotation.x = Math.PI / 2;
    anel.position.y = yb + altura * f;
    ferragens.add(anel);
  }
  // Cordões de solda, plaqueta, termopoço, olhais de içamento e registro de amostra
  for (const f of [0.27, 0.74]) { const s = malha(new THREE.TorusGeometry(raio + 0.0015, 0.0035, 6, 56), 'inox'); s.rotation.x = Math.PI / 2; s.position.y = yb + altura * f; ferragens.add(s); }
  if (raio > .25) {
    const angP = 2.5, pl = plaqueta(nome.length > 22 ? 'TANQUE' : nome.toUpperCase(), { w: Math.min(.26, raio * .5), h: Math.min(.1, raio * .19), sub: 'AISI 304' });
    pl.position.set(Math.sin(angP) * (raio + .004), yb + altura * .64, Math.cos(angP) * (raio + .004)); pl.rotation.y = angP; g.add(pl);
    const termo = malha(new THREE.CylinderGeometry(.017, .017, .1, 14), 'inox'); const angT = -1.15, tx = Math.sin(angT), tz = Math.cos(angT); termo.rotation.set(Math.PI / 2, 0, -angT); termo.position.set(tx * (raio + .03), yb + altura * .3, tz * (raio + .03)); ferragens.add(termo);
    const cab = malha(new THREE.CylinderGeometry(.034, .034, .05, 18), 'inoxEscuro'); cab.rotation.set(Math.PI / 2, 0, -angT); cab.position.set(tx * (raio + .09), yb + altura * .3, tz * (raio + .09)); ferragens.add(cab);
    if (!aberto && tampa) for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .5, ol = malha(new THREE.TorusGeometry(.032, .0085, 8, 18), 'inoxEscuro'); ol.position.set(Math.cos(a) * raio * .93, yb + altura + raio * .1, Math.sin(a) * raio * .93); ol.rotation.y = -a; ferragens.add(ol); }
  }

  // Fundo cônico (fermentador cilindrocônico) ou fundo plano com bocal de drenagem
  if (conico) {
    const hCone = Math.min(yb * 0.92, raio * 0.85);
    const cone = malha(new THREE.ConeGeometry(raio, hCone, 40, 1, true), chave);
    cone.rotation.x = Math.PI;
    cone.position.y = yb - hCone / 2 + 0.001;
    cone.userData.casca = true;
    g.add(cone);
    const dreno = malha(new THREE.CylinderGeometry(0.035, 0.035, 0.1, 12), 'inoxEscuro');
    dreno.position.y = yb - hCone - 0.03;
    g.add(dreno);
  } else {
    const f = malha(new THREE.CircleGeometry(raio, 40), chave);
    f.rotation.x = -Math.PI / 2;
    f.position.y = yb + 0.002;
    g.add(f);
  }

  // Tampo torisférico com boca de visita (manway) + volante, ou borda sanitária aberta
  if (!aberto && tampa) {
    const t = malha(new THREE.SphereGeometry(raio, 40, 14, 0, TAU, 0, Math.PI / 2), chave);
    t.scale.y = 0.34;
    t.position.y = yb + altura;
    t.userData.casca = true;
    g.add(t);
    // Boca de visita sanitária com volante de travamento
    const boc = malha(new THREE.CylinderGeometry(raio * 0.24, raio * 0.24, 0.09, 20), 'inoxEscuro');
    boc.position.set(-raio * 0.32, yb + altura + raio * 0.3, raio * 0.24);
    boc.rotation.z = 0.18;
    g.add(boc);
    const tam = malha(new THREE.CylinderGeometry(raio * 0.26, raio * 0.26, 0.025, 20), chave);
    tam.position.set(-raio * 0.33, yb + altura + raio * 0.345, raio * 0.24);
    tam.rotation.z = 0.18;
    g.add(tam);
    // Seis manípulos prendem a boca de visita, com dobradiça e volante raiado
    const bx = -raio * 0.33, by = yb + altura + raio * 0.36, bz = raio * 0.24;
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, k = malha(new THREE.CylinderGeometry(raio * .03, raio * .04, .034, 8), 'latao'); k.position.set(bx + Math.cos(a) * raio * .235, by + .012 - Math.cos(a) * raio * .235 * -.18, bz + Math.sin(a) * raio * .235); ferragens.add(k); }
    const vol = malha(new THREE.TorusGeometry(raio * 0.1, 0.011, 8, 28), 'ferro');
    vol.rotation.x = Math.PI / 2;
    vol.position.set(-raio * 0.34, yb + altura + raio * 0.4, raio * 0.24);
    ferragens.add(vol);
    for (let i = 0; i < 3; i++) { const r = malha(new THREE.BoxGeometry(raio * .2, .009, .014), 'ferro'); r.position.copy(vol.position); r.rotation.y = i / 3 * Math.PI; ferragens.add(r); }
    const fuso = malha(new THREE.CylinderGeometry(.013, .013, raio * .09, 10), 'latao'); fuso.position.set(-raio * .338, yb + altura + raio * .37, raio * .24); ferragens.add(fuso);
  } else {
    const aro = malha(new THREE.TorusGeometry(raio, 0.024, 10, 40), chave);
    aro.rotation.x = Math.PI / 2;
    aro.position.y = yb + altura;
    g.add(aro);
  }

  // Pernas tubulares com sapatas niveladoras e contraventamento
  if (pernas) {
    const rx = raio * 0.84;
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + Math.PI / 4;
      const px = Math.cos(a) * rx, pz = Math.sin(a) * rx;
      const p = malha(new THREE.CylinderGeometry(0.036, 0.036, yb + 0.04, 10), 'inoxEscuro');
      p.position.set(px, yb / 2, pz);
      ferragens.add(p);
      const sap = malha(new THREE.CylinderGeometry(0.065, 0.07, 0.03, 12), 'ferro');
      sap.position.set(px, 0.015, pz);
      ferragens.add(sap);
      const reg = malha(new THREE.CylinderGeometry(.024, .024, .05, 14), 'inox'); reg.position.set(px, .055, pz); ferragens.add(reg);
    }
    const aroPe = malha(new THREE.TorusGeometry(rx, 0.016, 6, 28), 'inoxEscuro');
    aroPe.rotation.x = Math.PI / 2;
    aroPe.position.y = yb * 0.36;
    ferragens.add(aroPe);
  }

  // Volume de líquido interno com menisco superior brilhante
  const liq = malha(new THREE.CylinderGeometry(raio * 0.965, raio * 0.965, 1, 32), 'liquido', getCor());
  liq.position.y = yb;
  g.add(liq);

  // Visor de nível borossilicato com válvulas de bloqueio superior/inferior e escala graduada
  let vliq = null;
  if (visorNivel) {
    const vx = raio + 0.075;
    for (const vy of [yb + 0.06, yb + altura * 0.92]) {
      const br = malha(new THREE.CylinderGeometry(0.022, 0.022, 0.09, 10), 'latao');
      br.rotation.z = Math.PI / 2;
      br.position.set(raio + 0.04, vy, 0);
      g.add(br);
      const porca = malha(new THREE.CylinderGeometry(0.036, 0.036, 0.03, 6), 'latao');
      porca.position.set(vx, vy, 0);
      g.add(porca);
    }
    const vt = malha(new THREE.CylinderGeometry(0.028, 0.028, altura * 0.86, 14), 'vidro');
    vt.position.set(vx, yb + altura * 0.49, 0);
    g.add(vt);
    vliq = malha(new THREE.CylinderGeometry(0.021, 0.021, 1, 10), 'liquido', getCor());
    vliq.position.set(vx, yb + 0.06, 0);
    g.add(vliq);
    const guarda = malha(new THREE.BoxGeometry(0.008, altura * 0.86, 0.016), 'inoxEscuro');
    guarda.position.set(vx + 0.038, yb + altura * 0.49, 0);
    g.add(guarda);
    for (let i = 0; i <= 8; i++) {
      const tk = malha(new THREE.BoxGeometry(i % 2 === 0 ? 0.042 : 0.026, 0.005, 0.006), 'ferro');
      tk.position.set(vx + 0.055, yb + 0.06 + (altura * 0.86 * i) / 8, 0);
      ferragens.add(tk);
    }
  }

  fundirPorMaterial(ferragens);
  let corAtual = getCor(), nVisto = Math.max(0, Math.min(1, getNivel()));
  aoAtualizar(g, (anim) => {
    // O nível corre atrás do valor real: enche e esvazia sem degraus.
    const alvoN = Math.max(0, Math.min(1, getNivel()));
    nVisto = anim?.frameFixo != null || Math.abs(alvoN - nVisto) > .5 ? alvoN : nVisto + (alvoN - nVisto) * (1 - Math.exp(-(anim?.dt ?? .016) * 7));
    const n = nVisto;
    liq.visible = n > 0.002;
    liq.scale.y = Math.max(0.001, n * altura * 0.97);
    liq.position.y = yb + (n * altura * 0.97) / 2;
    if (vliq) {
      vliq.visible = n > 0.002;
      vliq.scale.y = Math.max(0.001, n * altura * 0.84);
      vliq.position.y = yb + 0.06 + (n * altura * 0.84) / 2;
    }
    const c = getCor();
    if (c !== corAtual) {
      corAtual = c;
      const m = material('liquido', undefined, c);
      liq.material = m;
      liq.userData.cor = c;
      if (vliq) {
        vliq.material = m;
        vliq.userData.cor = c;
      }
    }
  });
  g.userData.topo = yb + altura;
  g.userData.raio = raio;
  g.userData.base = yb;
  return g;
}

export function valvula({ getAberta = () => false, maquina = null, controle = null, nome = 'Válvula', escala = 1 }) {
  const g = grupo(nome, maquina);
  const s = escala;
  const corpo = malha(new THREE.SphereGeometry(0.088 * s, 16, 12), 'latao');
  g.add(corpo);
  const cx = malha(new THREE.CylinderGeometry(0.056 * s, 0.056 * s, 0.26 * s, 14), 'latao');
  cx.rotation.z = Math.PI / 2;
  g.add(cx);
  // Flanges de conexão nas extremidades
  for (const x of [-0.125 * s, 0.125 * s]) {
    const fl = malha(new THREE.CylinderGeometry(0.082 * s, 0.082 * s, 0.022 * s, 14), 'inoxEscuro');
    fl.rotation.z = Math.PI / 2;
    fl.position.x = x;
    g.add(fl);
  }
  // Porca sextavada de gaxeta e haste
  const porca = malha(new THREE.CylinderGeometry(0.038 * s, 0.038 * s, 0.03 * s, 6), 'latao');
  porca.position.y = 0.09 * s;
  g.add(porca);
  const haste = malha(new THREE.CylinderGeometry(0.015 * s, 0.015 * s, 0.09 * s, 10), 'inox');
  haste.position.y = 0.125 * s;
  g.add(haste);

  const alav = new THREE.Group();
  alav.position.y = 0.17 * s;
  g.add(alav);
  const cubo = malha(new THREE.CylinderGeometry(0.028 * s, 0.028 * s, 0.026 * s, 10), 'inoxEscuro');
  alav.add(cubo);
  const barra = malha(new THREE.BoxGeometry(0.14 * s, 0.02 * s, 0.032 * s), 'inox');
  barra.position.x = 0.065 * s;
  alav.add(barra);
  const punho = malha(new THREE.BoxGeometry(0.18 * s, 0.028 * s, 0.044 * s), 'pinturaVermelha', 0xc83228);
  punho.position.x = 0.21 * s;
  alav.add(punho);

  const marca = malha(new THREE.SphereGeometry(0.028 * s, 10, 8), 'led');
  marca.position.set(0, 0.065 * s, 0.07 * s);
  g.add(marca);

  let ang = 0;
  aoAtualizar(g, (anim) => {
    const alvo = getAberta() ? 0 : -Math.PI / 2;
    ang += (alvo - ang) * Math.min(1, (anim?.dt ?? 0.016) * 10);
    alav.rotation.y = ang;
    const ab = getAberta();
    const m = material(ab ? 'led' : 'pinturaVermelha', undefined, ab ? 0x22dd66 : 0xd03020);
    marca.material = m;
    marca.userData.matKey = ab ? 'led' : 'pinturaVermelha';
    marca.userData.cor = ab ? 0x22dd66 : 0xd03020;
  });
  if (maquina) clicavel(g, maquina, controle, 'Abrir/fechar válvula');
  return g;
}

export function bomba({ getLigada = () => false, getVazao = () => 0, maquina = null, controle = null, nome = 'Bomba' }) {
  const g = grupo(nome, maquina);
  // Base metálica com pés e parafusos de ancoragem
  const base = malha(new THREE.BoxGeometry(0.74, 0.055, 0.36), 'ferro');
  base.position.y = 0.028;
  g.add(base);
  g.add(parafusos([[-.32, .055, -.14], [-.32, .055, .14], [.32, .055, -.14], [.32, .055, .14]], .016));
  const motor = motorEletrico({ raio: .125, comprimento: .42 });
  motor.position.set(-0.16, 0.215, 0);
  g.add(motor);
  // Acoplamento entre motor e voluta
  const acopl = malha(new THREE.CylinderGeometry(0.055, 0.055, 0.12, 14), 'inoxEscuro');
  acopl.rotation.z = Math.PI / 2;
  acopl.position.set(0.08, 0.21, 0);
  g.add(acopl);

  // Voluta sanitária em aço inox com flanges de sucção e recalque
  const voluta = malha(new THREE.CylinderGeometry(0.165, 0.165, 0.11, 26), 'inox');
  voluta.rotation.z = Math.PI / 2;
  voluta.position.set(0.19, 0.21, 0);
  voluta.userData.casca = true;
  g.add(voluta);
  const anelVol = malha(new THREE.TorusGeometry(0.165, 0.015, 8, 24), 'inoxEscuro');
  anelVol.rotation.y = Math.PI / 2;
  anelVol.position.set(0.24, 0.21, 0);
  g.add(anelVol);
  // Bocal de sucção (axial) e descarga (tangencial superior)
  const suc = malha(new THREE.CylinderGeometry(0.05, 0.05, 0.09, 14), 'inox');
  suc.rotation.z = Math.PI / 2;
  suc.position.set(0.28, 0.21, 0);
  g.add(suc);
  const desc = malha(new THREE.CylinderGeometry(0.045, 0.045, 0.14, 14), 'inox');
  desc.position.set(0.19, 0.36, 0);
  g.add(desc);
  const flDesc = malha(new THREE.CylinderGeometry(0.072, 0.072, 0.02, 14), 'inoxEscuro');
  flDesc.position.set(0.19, 0.42, 0);
  g.add(flDesc);

  // Rotor interno (visível no modo corte) e ventoinha traseira
  const rotor = new THREE.Group();
  rotor.position.set(0.19, 0.21, 0);
  g.add(rotor);
  for (let i = 0; i < 6; i++) {
    const p = malha(new THREE.BoxGeometry(0.02, 0.115, 0.028), 'latao');
    p.position.set(0, Math.cos((i / 6) * TAU) * 0.06, Math.sin((i / 6) * TAU) * 0.06);
    p.rotation.x = -(i / 6) * TAU + 0.25;
    rotor.add(p);
  }
  const ventoinha = new THREE.Group();
  ventoinha.position.set(-0.35, 0.21, 0);
  g.add(ventoinha);
  for (let i = 0; i < 5; i++) {
    const p = malha(new THREE.BoxGeometry(0.012, 0.2, 0.036), 'plasticoEscuro');
    p.rotation.x = (i / 5) * Math.PI;
    ventoinha.add(p);
  }
  const led = malha(new THREE.SphereGeometry(0.026, 10, 8), 'ledOff');
  led.position.set(-0.16, 0.405, 0.03);
  g.add(led);

  const girar = comInercia(.9, 2.6), motorY = motor.position.y;
  aoAtualizar(g, (anim) => {
    const on = getLigada(), fase = girar(on ? 8 + 10 * Math.min(1, getVazao()) : 0, anim);
    // Ligado, o motor vibra de leve.
    motor.position.y = motorY + (on ? Math.sin((anim?.t ?? 0) * 88) * .0007 : 0);
    rotor.rotation.x = fase;
    ventoinha.rotation.x = fase;
    led.material = material(on ? 'led' : 'ledOff');
    led.userData.matKey = on ? 'led' : 'ledOff';
  });
  g.userData.entrada = V(0.32, 0.21, 0);
  g.userData.saida = V(0.19, 0.43, 0);
  if (maquina) clicavel(g, maquina, controle, 'Ligar/desligar bomba');
  return g;
}

export function tubo(pontos, { raio = 0.035, getFluxo = null, getCor = () => 0xd9c27a, chave = 'inox', nParticulas = 22, nome = 'Tubo', vidro = false, flanges = true, segmentos = Math.max(18,pontos.length*14), lados = 12 } = {}) {
  const g = grupo(nome);
  const curva = new THREE.CatmullRomCurve3(pontos, false, 'catmullrom', 0.06);
  const t = malha(new THREE.TubeGeometry(curva, segmentos, raio, lados, false), vidro ? 'vidro' : chave);
  t.userData.casca = !vidro;
  g.add(t);
  if (flanges && !vidro && raio >= 0.02) {
    const up = new THREE.Vector3(0, 1, 0);
    for (const u of [0.02, 0.98]) {
      const pos = curva.getPointAt(u);
      const tan = curva.getTangentAt(u).normalize();
      const fl = malha(new THREE.CylinderGeometry(raio * 1.55, raio * 1.55, raio * 0.5, 12), 'inoxEscuro');
      fl.position.copy(pos);
      fl.quaternion.setFromUnitVectors(up, tan);
      g.add(fl);
    }
  }
  g.userData.curva = curva;
  // Peças estáticas nunca têm fluxo. Não crie uma malha de partículas para
  // elas: de longe, antes do primeiro tick, as instâncias ficavam na origem.
  if (!getFluxo || nParticulas <= 0) return g;
  const geo = new THREE.SphereGeometry(raio * 0.56, 8, 6);
  const inst = new THREE.InstancedMesh(geo, material('liquido', undefined, getCor()), nParticulas);
  inst.userData.matKey = 'liquido';
  inst.userData.cor = getCor();
  inst.frustumCulled = false;
  inst.castShadow = false;
  inst.visible = false;
  g.add(inst);
  const m4 = new THREE.Matrix4();
  const p = new THREE.Vector3();
  let cor = getCor();
  aoAtualizar(g, (anim) => {
    const f = getFluxo();
    inst.visible = f > 0.001;
    if (!inst.visible) return;
    const c = getCor();
    if (c !== cor) {
      cor = c;
      inst.material = material('liquido', undefined, c);
      inst.userData.cor = c;
    }
    const tt = anim?.t ?? 0;
    for (let i = 0; i < nParticulas; i++) {
      const u = (i / nParticulas + tt * 0.35 * Math.max(0.2, f)) % 1;
      curva.getPointAt(u, p);
      m4.makeTranslation(p.x, p.y, p.z);
      inst.setMatrixAt(i, m4);
    }
    inst.instanceMatrix.needsUpdate = true;
  });
  return g;
}

export function agitador({ getLigado = () => false, comprimento = 1.2, raioPa = 0.3, nome = 'Agitador' }) {
  const g = grupo(nome);
  // Motoredutor com flange de acoplamento no tampo
  const fl = malha(new THREE.CylinderGeometry(0.13, 0.13, 0.03, 18), 'inoxEscuro');
  fl.position.y = comprimento / 2 + 0.02;
  g.add(fl);
  const redutor = malha(new THREE.LatheGeometry([[0, 0], [.1, 0], [.112, .012], [.112, .035], [.098, .05], [.092, .105], [.104, .12], [.104, .14], [0, .14]].map(([r, y]) => new THREE.Vector2(r, y)), 30), 'ferro', 0x4d5560);
  redutor.position.y = comprimento / 2 + 0.03;
  g.add(redutor);
  g.add(parafusos(Array.from({ length: 6 }, (_, i) => [Math.cos(i / 6 * TAU) * .115, comprimento / 2 + .034, Math.sin(i / 6 * TAU) * .115]), .009));
  const motor = motorEletrico({ raio: .092, comprimento: .3, pes: false });
  motor.rotation.z = -Math.PI / 2;
  motor.position.y = comprimento / 2 + .33;
  g.add(motor);
  const eixo = new THREE.Group();
  g.add(eixo);
  const h = malha(new THREE.CylinderGeometry(0.022, 0.022, comprimento, 10), 'inox');
  eixo.add(h);
  const cubo = malha(new THREE.CylinderGeometry(0.045, 0.045, 0.07, 12), 'inoxEscuro');
  cubo.position.y = -comprimento / 2 + 0.1;
  eixo.add(cubo);
  // Turbina de 3 pás inclinadas (hydrofoil / pitched blade)
  for (let i = 0; i < 3; i++) {
    const br = new THREE.Group();
    br.position.y = -comprimento / 2 + 0.1;
    br.rotation.y = (i / 3) * TAU;
    // Pá curva, larga na raiz e afinada na ponta
    const geoPa = new THREE.BoxGeometry(raioPa, .1, .009, 10, 4, 1), pp = geoPa.attributes.position;
    for (let k = 0; k < pp.count; k++) { const u = pp.getX(k) / raioPa + .5, y = pp.getY(k) * (1 - u * .38), a = .62 - u * .34; pp.setXYZ(k, pp.getX(k), y * Math.cos(a), pp.getZ(k) + y * Math.sin(a) + y * y * 1.6); }
    geoPa.computeVertexNormals();
    const pa = malha(geoPa, 'inox');
    pa.position.x = raioPa * 0.52;
    br.add(pa);
    eixo.add(br);
  }
  const girar = comInercia(1.3, 2.8);
  aoAtualizar(g, (anim) => { eixo.rotation.y = girar(getLigado() ? 6.5 : 0, anim); });
  return g;
}

export function queimador({ getPotencia = () => 0, raio = 0.4, nome = 'Fogo' }) {
  const g = grupo(nome);
  // Dupla coroa de latão com bicos injetores e tubo Venturi
  const anelExt = malha(new THREE.TorusGeometry(raio * 0.72, 0.036, 10, 28), 'ferro');
  anelExt.rotation.x = Math.PI / 2;
  g.add(anelExt);
  const anelInt = malha(new THREE.TorusGeometry(raio * 0.36, 0.026, 8, 20), 'latao');
  anelInt.rotation.x = Math.PI / 2;
  g.add(anelInt);
  const duto = malha(new THREE.CylinderGeometry(0.028, 0.028, raio * 1.1, 10), 'latao');
  duto.rotation.z = Math.PI / 2;
  duto.position.x = raio * 0.55;
  g.add(duto);

  g.add(labaredas({ raio, getPotencia }));
  return g;
}

export function rolos({ n = 3, raio = 0.22, comprimento = 0.9, getLigado = () => false, getGap = () => 1, chave = 'ferro', nome = 'Rolos', ranhuras = true }) {
  const g = grupo(nome);
  const rs = [];
  // Arranjo triangular real (1 rolo superior + 2 inferiores: entrada e saída) para moenda de 3 rolos
  const pos = n === 3 ? [[-raio * 1.06, 0], [raio * 1.06, 0], [0, raio * 1.82]] : [[-raio * 1.02, 0], [raio * 1.02, 0]];
  pos.forEach(([x, y], i) => {
    const r = new THREE.Group();
    r.position.set(x, y, 0);
    g.add(r);
    const cil = malha(new THREE.CylinderGeometry(raio, raio, comprimento, 28), chave);
    cil.rotation.x = Math.PI / 2;
    r.add(cil);
    // Eixo passante e mancais nas extremidades
    const eixo = malha(new THREE.CylinderGeometry(raio * 0.28, raio * 0.28, comprimento + 0.28, 12), 'inoxEscuro');
    eixo.rotation.x = Math.PI / 2;
    r.add(eixo);
    // Engrenagem de acoplamento numa das pontas
    const eng = engrenagem({ raio: raio * 1.09, espessura: .07, dentes: 20 });
    eng.position.z = -comprimento / 2 - 0.06;
    eng.rotation.z = i * Math.PI / 20;
    r.add(eng);
    if (ranhuras) {
      const nR = 36, fr = malha(new THREE.CylinderGeometry(raio * .028, raio * .028, comprimento * .985, 6), chave), inst = new THREE.InstancedMesh(fr.geometry, fr.material, nR), o = new THREE.Object3D();
      inst.userData = { ...fr.userData };
      for (let k = 0; k < nR; k++) { const a = k / nR * TAU; o.position.set(Math.cos(a) * raio, Math.sin(a) * raio, 0); o.rotation.set(Math.PI / 2, 0, 0); o.updateMatrix(); inst.setMatrixAt(k, o.matrix); }
      inst.computeBoundingSphere(); r.add(inst);
    }
    rs.push({ r, sentido: i === 2 ? -1 : i % 2 ? -1 : 1, x0: x });
  });
  const girar = comInercia(1.8, 3.4);
  aoAtualizar(g, (anim) => {
    const fase = girar(getLigado() ? 2.2 : 0, anim);
    const gap = getGap();
    rs.forEach(({ r, sentido, x0 }) => {
      r.rotation.z = fase * sentido;
      if (n === 2) r.position.x = x0 + Math.sign(x0) * (gap - 1) * 0.03;
    });
  });
  return g;
}
