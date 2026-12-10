// Peças mecânicas e de processo detalhadas: tanque sanitário, válvula flangeada, bomba centrífuga,
// tubulação com flanges, agitador com redutor/pás inclinadas, queimador bicorona e rolos engrenados.
import * as THREE from '../../../vendor/three.module.js';
import { malha, material } from '../temas.js';
import { V, grupo, aoAtualizar, clicavel } from './base.js';

const TAU = Math.PI * 2;

export function tanque({ nome = 'Tanque', raio = 0.6, altura = 1.6, conico = false, aberto = false, getNivel = () => 0, getCor = () => 0xd9c27a, pernas = true, chave = 'inox', visorNivel = true, tampa = true, maquina = null }) {
  const g = grupo(nome, maquina);
  const yb = pernas ? 0.45 : 0;

  // Costado cilíndrico com cordões de solda / reforço estrutural
  const corpo = malha(new THREE.CylinderGeometry(raio, raio, altura, 40, 1, true), chave);
  corpo.position.y = yb + altura / 2;
  corpo.userData.casca = true;
  g.add(corpo);
  for (const f of [0.02, 0.5, 0.98]) {
    const anel = malha(new THREE.TorusGeometry(raio + 0.008, 0.012, 8, 40), 'inoxEscuro');
    anel.rotation.x = Math.PI / 2;
    anel.position.y = yb + altura * f;
    g.add(anel);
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
    const vol = malha(new THREE.TorusGeometry(raio * 0.09, 0.012, 8, 16), 'ferro');
    vol.rotation.x = Math.PI / 2;
    vol.position.set(-raio * 0.34, yb + altura + raio * 0.38, raio * 0.24);
    g.add(vol);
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
      g.add(p);
      const sap = malha(new THREE.CylinderGeometry(0.065, 0.07, 0.03, 12), 'ferro');
      sap.position.set(px, 0.015, pz);
      g.add(sap);
    }
    const aroPe = malha(new THREE.TorusGeometry(rx, 0.016, 6, 28), 'inoxEscuro');
    aroPe.rotation.x = Math.PI / 2;
    aroPe.position.y = yb * 0.36;
    g.add(aroPe);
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
      g.add(tk);
    }
  }

  let corAtual = getCor();
  aoAtualizar(g, () => {
    const n = Math.max(0, Math.min(1, getNivel()));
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
  for (const x of [-0.31, 0.31]) for (const z of [-0.13, 0.13]) {
    const prf = malha(new THREE.CylinderGeometry(0.016, 0.016, 0.025, 6), 'inox');
    prf.position.set(x, 0.065, z);
    g.add(prf);
  }
  // Carcaça do motor elétrico com aletas radiais de refrigeração e caixa de ligação
  const motor = malha(new THREE.CylinderGeometry(0.135, 0.135, 0.38, 22), 'pintura', 0x255b8a);
  motor.rotation.z = Math.PI / 2;
  motor.position.set(-0.14, 0.21, 0);
  g.add(motor);
  for (let i = 0; i < 8; i++) {
    const al = malha(new THREE.TorusGeometry(0.142, 0.009, 6, 20), 'pintura', 0x1e4c75);
    al.rotation.y = Math.PI / 2;
    al.position.set(-0.28 + i * 0.04, 0.21, 0);
    g.add(al);
  }
  const cxLig = malha(new THREE.BoxGeometry(0.11, 0.08, 0.1), 'pintura', 0x1e4c75);
  cxLig.position.set(-0.14, 0.36, 0);
  g.add(cxLig);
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
  led.position.set(-0.14, 0.41, 0.04);
  g.add(led);

  let fase = 0;
  aoAtualizar(g, (anim) => {
    const on = getLigada();
    const rpm = on ? 8 + 10 * Math.min(1, getVazao()) : 0;
    fase += rpm * (anim?.dt ?? 0.016);
    if (anim?.frameFixo != null) fase = on ? anim.t * 14 : fase;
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
  const redutor = malha(new THREE.CylinderGeometry(0.08, 0.1, 0.11, 16), 'ferro');
  redutor.position.y = comprimento / 2 + 0.09;
  g.add(redutor);
  const motor = malha(new THREE.CylinderGeometry(0.1, 0.1, 0.22, 18), 'pintura', 0x255b8a);
  motor.position.y = comprimento / 2 + 0.25;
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
    const pa = malha(new THREE.BoxGeometry(raioPa, 0.085, 0.014), 'inox');
    pa.position.x = raioPa * 0.52;
    pa.rotation.x = 0.42;
    br.add(pa);
    eixo.add(br);
  }
  let fase = 0;
  aoAtualizar(g, (anim) => {
    if (getLigado()) fase += 6.5 * (anim?.dt ?? 0.016);
    if (anim?.frameFixo != null && getLigado()) fase = anim.t * 6.5;
    eixo.rotation.y = fase;
  });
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

  const chamas = [];
  const aneis = [[raio * 0.72, 14, 0.042, 0.22], [raio * 0.36, 8, 0.032, 0.17]];
  for (const [rA, qtd, rC, hC] of aneis) {
    for (let i = 0; i < qtd; i++) {
      const a = (i / qtd) * TAU;
      const ext = new THREE.Mesh(
        new THREE.ConeGeometry(rC, hC, 7),
        new THREE.MeshBasicMaterial({ color: i % 3 === 0 ? 0xffaa2a : 0x389bff, transparent: true, opacity: 0.85 }),
      );
      ext.position.set(Math.cos(a) * rA, hC * 0.5, Math.sin(a) * rA);
      const nuc = new THREE.Mesh(
        new THREE.ConeGeometry(rC * 0.52, hC * 0.58, 6),
        new THREE.MeshBasicMaterial({ color: 0x7cd4ff, transparent: true, opacity: 0.92 }),
      );
      nuc.position.y = -hC * 0.18;
      ext.add(nuc);
      g.add(ext);
      chamas.push({ m: ext, h: hC });
    }
  }
  aoAtualizar(g, (anim) => {
    const p = getPotencia();
    const t = anim?.t ?? 0;
    chamas.forEach(({ m, h }, i) => {
      m.visible = p > 0.01;
      const s = 0.38 + p * (0.95 + 0.25 * Math.sin(t * 14 + i * 1.3));
      m.scale.set(0.85 + 0.25 * p, s, 0.85 + 0.25 * p);
      m.position.y = h * 0.5 * s;
    });
  });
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
    const eng = malha(new THREE.CylinderGeometry(raio * 0.96, raio * 0.96, 0.06, 14), 'ferro');
    eng.rotation.x = Math.PI / 2;
    eng.position.z = -comprimento / 2 - 0.06;
    r.add(eng);
    if (ranhuras) {
      for (let k = 0; k < 14; k++) {
        const ra = malha(new THREE.BoxGeometry(0.016, 0.018, comprimento * 0.98), 'inoxEscuro');
        const a = (k / 14) * TAU;
        ra.position.set(Math.cos(a) * raio, Math.sin(a) * raio, 0);
        ra.rotation.z = a;
        r.add(ra);
      }
    }
    rs.push({ r, sentido: i === 2 ? -1 : i % 2 ? -1 : 1, x0: x });
  });
  let fase = 0;
  aoAtualizar(g, (anim) => {
    if (getLigado()) fase += 2.2 * (anim?.dt ?? 0.016);
    if (anim?.frameFixo != null && getLigado()) fase = anim.t * 2.2;
    const gap = getGap();
    rs.forEach(({ r, sentido, x0 }) => {
      r.rotation.z = fase * sentido;
      if (n === 2) r.position.x = x0 + Math.sign(x0) * (gap - 1) * 0.03;
    });
  });
  return g;
}
