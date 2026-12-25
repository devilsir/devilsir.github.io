// Biblioteca de vidrarias e equipamentos laboratoriais 3D em Three.js ESM puro.
// Geometrias procedurais reaproveitadas e adaptadas de catalogo-assets/simoens-vidrarias (UFV Química Visual / SiMoEns)
// para o sistema de temas (malha/material) e animação orientada por estado (aoAtualizar) deste simulador.
// Convenção: toda peça nasce apoiada com base em y = 0.
import * as THREE from '../../vendor/three.module.js';
import { etiquetaCurva } from './etiqueta3d.js';
import { detalharLab } from './detalhes_lab.js';
import { malha, material } from '../render/temas.js';
import { grupo, aoAtualizar, caixa, cilindro, esfera, torno, liquidoTorno, visorTexto, botao3d, bolhas, vaporPluma, redemoinho, aquecimentoSimoens, V } from '../render/kit.js';

const TAU = Math.PI * 2;

/** Escala graduada em arcos cilíndricos (técnica oa do SiMoEns) rente à parede externa. */
export function graduacoes({ raio, raioTopo = raio, altura = 0.5, y0 = 0.1, n = 6, cor = 0xf4f7fb, angulo = 0 }) {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const f = n === 1 ? 0.5 : i / (n - 1);
    const y = y0 + f * altura;
    const rBase = raio + (raioTopo - raio) * f;
    const r = rBase + Math.min(0.0014, Math.max(0.0005, rBase * 0.018));
    const maior = i % 2 === 0;
    const arco = maior ? 0.8 : 0.42;
    const geo = new THREE.CylinderGeometry(r, r, Math.max(0.0022, altura * 0.014), 16, 1, true, angulo - arco / 2, arco);
    const m = malha(geo, 'papel', cor);
    m.position.y = y;
    m.castShadow = false;
    g.add(m);
  }
  return g;
}

/** Peixinho magnético revestido em PTFE (adaptado de SiMoEns Lk). */
export function peixinhoMagnetico({ escala = 1, getGirando = () => false, raioOrbita = 0 } = {}) {
  const g = grupo('Peixinho magnético');
  const s = escala;
  const bar = new THREE.Group();
  const corpo = malha(new THREE.CapsuleGeometry(0.012 * s, 0.042 * s, 6, 12), 'teflon');
  corpo.rotation.z = Math.PI / 2;
  bar.add(corpo);
  const anel = malha(new THREE.TorusGeometry(0.0125 * s, 0.0025 * s, 6, 12), 'inoxEscuro');
  anel.rotation.y = Math.PI / 2;
  bar.add(anel);
  bar.position.y = 0.013 * s;
  g.add(bar);
  let ang = 0;
  aoAtualizar(g, (anim) => {
    if (getGirando()) ang += 15 * (anim?.dt ?? 0.016);
    if (anim?.frameFixo != null && getGirando()) ang = anim.t * 15;
    bar.rotation.y = ang;
    if (raioOrbita > 0) {
      bar.position.x = Math.cos(ang * 0.5) * raioOrbita;
      bar.position.z = Math.sin(ang * 0.5) * raioOrbita;
    }
  });
  return g;
}

/** Béquer de borossilicato graduado oco (perfil contínuo + bico vertedor), líquido com menisco côncavo, peixinho e redemoinho (SiMoEns Sae). */
export function bequer({ escala = 1, raio = 0.075, altura = 0.19, getNivel = () => 0.6, getCor = () => 0x60a5fa, getAgita = () => false, getFervendo = () => false, comPeixinho = false, graduado = true, nome = 'Béquer' } = {}) {
  const g = grupo(nome);
  const r = raio * escala, h = altura * escala;
  const yBase = 0.005 * escala;

  // Uma só malha para base, paredes e bico. A borda nunca briga com um toro
  // transparente; o bico acompanha as duas faces da mesma parede.
  const perfilVidro = [[0,0],[r*.87,0],[r*.974,.004*escala],[r,.014*escala],
    [r,h*.81],[r*1.015,h-.005*escala],[r*1.037,h],[r*1.020,h+.004*escala],
    [r*.969,h+.004*escala],[r*.955,h-.001*escala],[r*.951,h*.81],
    [r*.95,.020*escala],[r*.89,.0075*escala],[0,.0075*escala]];
  const vidro=torno(perfilVidro,'vidro',null,40);
  const pos=vidro.geometry.attributes.position;
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),d=Math.hypot(x,z);
    if(d<r*.7||y<h*.81)continue;
    const lobo=THREE.MathUtils.smoothstep(x/d,.89,.999);
    const alto=THREE.MathUtils.smoothstep(y,h*.81,h);
    pos.setXYZ(i,x+r*.195*lobo*alto,y+(.027*h)*lobo*alto,z*(1-.085*lobo*alto));
  }
  pos.needsUpdate=true;vidro.geometry.computeVertexNormals();
  vidro.name='Béquer inteiro com bico vertedor incorporado';vidro.castShadow=false;g.add(vidro);

  if (graduado) g.add(graduacoes({ raio: r, altura: h * 0.68, y0: h * 0.16, n: 6 }));

  const perfilLiq = [
    [r * 0.92, yBase],
    [r * 0.976, 0.017 * escala],
    [r * 0.976, h * 0.96],
  ];
  const liq = liquidoTorno(
    perfilLiq,
    () => {
      const f = Math.max(0, Math.min(0.92, getNivel()));
      return f <= 0.005 ? 0 : yBase + f * (h - yBase) * 0.93;
    },
    getCor,
    30,
    { folga: 0.95, menisco: true, getAgita, getFervendo },
  );
  g.add(liq);

  // Agitação SiMoEns (funil vórtice 3D Jw + espiral superficial 3 braços) + Aquecimento SiMoEns (bolhas J4 + vapor $4)
  const red = redemoinho({
    raio: r * 0.88,
    altura: h * 0.55,
    getAtivo: () => getAgita() && getNivel() > 0.05,
    getRaio: () => liq.userData.superficie.r,
    getAltura: () => liq.userData.superficie.h,
    getCor,
  });
  g.add(red);
  const aq = aquecimentoSimoens({
    raio: r * 0.85,
    altura: h * 0.65,
    getAtivo: () => getFervendo() && getNivel() > 0.05,
    getRaio: () => liq.userData.superficie.r,
    getAltura: () => liq.userData.superficie.h,
    getTopY: () => liq.userData.superficie.y,
    raioBoca: r * 0.86,
  });
  g.add(aq);
  const px = peixinhoMagnetico({ escala: escala * 0.72, getGirando: getAgita });
  px.position.y = 0.006 * escala;
  px.visible = comPeixinho;
  g.add(px);

  aoAtualizar(g, () => {
    const sup = liq.userData.superficie;
    red.position.y = sup.y + 0.0012 * escala;
    px.visible = comPeixinho || (getAgita() && getNivel() > 0.05);
  });
  return g;
}

/** Erlenmeyer 250 mL oco contínuo graduado com líquido fiel ao perfil cônico interno, menisco côncavo e vórtice de agitação (SiMoEns wae). */
export function erlenmeyer({ escala = 1, getNivel = () => 0.45, getCor = () => 0xf4f6f9, getAgita = () => false, getFervendo = () => false, comPeixinho = false, nome = 'Erlenmeyer' } = {}) {
  const g = grupo(nome);
  const s = escala;
  const rBase = 0.095 * s, rTop = 0.03 * s, hCone = 0.145 * s, hPesc = 0.068 * s;
  const yBase = 0.005 * s;

  // Perfil borossilicato contínuo e oco: base chata → curva suave (knuckle) → cone real → ombro arredondado → gargalo → lábio enrolado
  const perfilVidro = [
    [0, 0],
    [rBase * 0.82, 0],
    [rBase * 0.95, 0.006 * s],
    [rBase, 0.018 * s],
    [rBase * 0.985, 0.03 * s],
    [rTop * 1.18, hCone * 0.92],
    [rTop, hCone + 0.014 * s],
    [rTop, hCone + hPesc],
    [rTop * 1.16, hCone + hPesc + 0.007 * s],
  ];
  g.add(torno(perfilVidro, 'vidro', null, 34));
  const borda = malha(new THREE.TorusGeometry(rTop * 1.13, 0.0038 * s, 10, 28), 'vidro');
  borda.rotation.x = Math.PI / 2;
  borda.position.y = hCone + hPesc + 0.006 * s;
  g.add(borda);

  g.add(graduacoes({ raio: rBase * 0.88, raioTopo: rTop * 1.48, altura: hCone * 0.62, y0: 0.028 * s, n: 5 }));

  // Líquido cônico exato que acompanha milimetricamente o perfil interno em qualquer nível (0..95 %) + menisco + vórtice
  const perfilLiq = [
    [rBase * 0.88, yBase],
    [rBase * 0.97, 0.018 * s],
    [rBase * 0.96, 0.03 * s],
    [rTop * 1.14, hCone * 0.92],
    [rTop * 0.96, hCone + 0.014 * s],
  ];
  const liq = liquidoTorno(
    perfilLiq,
    () => {
      const f = Math.max(0, Math.min(0.95, getNivel()));
      return f <= 0.008 ? 0 : yBase + f * (hCone * 0.86);
    },
    getCor,
    32,
    { folga: 0.95, menisco: true, getAgita, getFervendo },
  );
  g.add(liq);

  const red = redemoinho({
    raio: rBase * 0.62,
    altura: hCone * 0.5,
    getAtivo: () => getAgita() && getNivel() > 0.05,
    getRaio: () => liq.userData.superficie.r,
    getAltura: () => liq.userData.superficie.h,
    getCor,
  });
  g.add(red);
  const aq = aquecimentoSimoens({
    raio: rBase * 0.65,
    altura: hCone * 0.55,
    getAtivo: () => getFervendo() && getNivel() > 0.05,
    getRaio: () => Math.max(rTop, liq.userData.superficie.r * 1.1),
    getAltura: () => liq.userData.superficie.h,
    getTopY: () => liq.userData.superficie.y,
    raioBoca: rTop * 1.1,
  });
  g.add(aq);
  const px = peixinhoMagnetico({ escala: s * 0.62, getGirando: getAgita });
  px.position.y = 0.006 * s;
  px.visible = comPeixinho;
  g.add(px);

  aoAtualizar(g, () => {
    const sup = liq.userData.superficie;
    red.position.y = sup.y + 0.001 * s;
    px.visible = comPeixinho || (getAgita() && getNivel() > 0.05);
  });
  return g;
}

/** Balão de fundo redondo contínuo e oco (LatheGeometry sem costura interna) com líquido esférico exato, menisco e saída lateral opcional. */
export function balaoFundoRedondo({ escala = 1, getNivel = () => 0.5, getCor = () => 0xcfe8ff, getAgita = () => false, getFervendo = () => false, comPeixinho = false, lateral = false, nome = 'Balão de fundo redondo' } = {}) {
  const g = grupo(nome);
  const s = escala;
  const r = 0.095 * s, rP = 0.025 * s, hP = 0.115 * s;

  // Perfil contínuo oco (fundo redondo → bulbo → transição suave → gargalo aberto → lábio enrolado)
  const perfil = [];
  const perfilLiq = [];
  for (let i = 0; i <= 18; i++) {
    const ang = -Math.PI / 2 + (i / 18) * (Math.PI * 0.89);
    const rr = Math.max(rP, Math.cos(ang) * r);
    const yy = r + Math.sin(ang) * r;
    perfil.push([i === 0 ? 0 : rr, Math.max(0, yy)]);
    if (i > 0) perfilLiq.push([rr, Math.max(0.004 * s, yy)]);
  }
  const yBasePesc = r * 1.92;
  perfil.push([rP, yBasePesc + hP * 0.92], [rP * 1.18, yBasePesc + hP]);
  perfilLiq.push([rP, yBasePesc + hP * 0.5]);
  g.add(torno(perfil, 'vidro', null, 34));
  // Colar de junta esmerilhada 24/40 na boca do gargalo
  const junta = malha(new THREE.CylinderGeometry(rP * 1.07, rP * 1.04, 0.028 * s, 22, 1, true), 'vidroFosco');
  junta.position.y = yBasePesc + hP - 0.016 * s;
  g.add(junta);

  if (lateral) {
    const braco = malha(new THREE.CylinderGeometry(0.009 * s, 0.009 * s, 0.14 * s, 14, 1, true), 'vidro');
    braco.position.set(0.072 * s, yBasePesc + hP * 0.45, 0);
    braco.rotation.z = -Math.PI / 3;
    g.add(braco);
  }

  // Líquido esférico exato (sem deformação nem vazamento fora da esfera!) + menisco côncavo
  const liq = liquidoTorno(
    perfilLiq,
    () => {
      const f = Math.max(0, Math.min(0.95, getNivel()));
      return f <= 0.008 ? 0 : 0.006 * s + f * (r * 1.72);
    },
    getCor,
    30,
    { folga: 0.94, menisco: true, getAgita, getFervendo },
  );
  g.add(liq);

  const red = redemoinho({
    raio: r * 0.78,
    altura: r * 1.05,
    getAtivo: () => getAgita() && getNivel() > 0.05,
    getRaio: () => liq.userData.superficie.r,
    getAltura: () => liq.userData.superficie.h,
    getCor,
  });
  g.add(red);
  const aq = aquecimentoSimoens({
    raio: r * 0.84,
    altura: r * 1.15,
    esferico: true,
    getAtivo: () => getFervendo() && getNivel() > 0.05,
    getRaio: () => r * 0.84,
    getAltura: () => liq.userData.superficie.h,
    getTopY: () => liq.userData.superficie.y,
    raioBoca: rP * 1.15,
  });
  g.add(aq);
  const px = peixinhoMagnetico({ escala: s * 0.56, getGirando: getAgita });
  px.position.y = 0.01 * s;
  px.visible = comPeixinho;
  g.add(px);

  aoAtualizar(g, () => {
    const sup = liq.userData.superficie;
    red.position.y = sup.y + 0.001 * s;
    px.visible = comPeixinho || (getAgita() && getNivel() > 0.05);
  });

  g.userData.topoY = yBasePesc + hP;
  return g;
}

/** Balão volumétrico com fundo chato, gargalo longo, traço de aferição, líquido contínuo exato e rolha (SiMoEns Cae themeId=2). */
export function balaoVolumetrico({ escala = 1, getNivel = () => 0.72, getCor = () => 0xeaf4ff, comRolha = true, nome = 'Balão volumétrico' } = {}) {
  const g = grupo(nome);
  const s = escala;
  const perfil = [
    [0, 0],
    [0.056 * s, 0],
    [0.068 * s, 0.014 * s],
    [0.072 * s, 0.036 * s],
    [0.068 * s, 0.068 * s],
    [0.044 * s, 0.104 * s],
    [0.018 * s, 0.128 * s],
    [0.015 * s, 0.145 * s],
    [0.015 * s, 0.275 * s],
    [0.019 * s, 0.282 * s],
  ];
  g.add(torno(perfil, 'vidro', null, 32));
  // Traço de menisco / aferição no gargalo
  const marca = malha(new THREE.TorusGeometry(0.0162 * s, 0.0017 * s, 6, 22), 'papel', 0xffffff);
  marca.rotation.x = Math.PI / 2;
  marca.position.y = 0.225 * s;
  g.add(marca);
  if (comRolha) {
    const rolha = malha(new THREE.CylinderGeometry(0.018 * s, 0.013 * s, 0.038 * s, 16), 'plasticoAzul');
    rolha.position.y = 0.292 * s;
    g.add(rolha);
  }

  const perfilLiq = perfil.slice(1, -1).map(([r, y], i) => [r, i === 0 ? 0.004 * s : y]);
  const liq = liquidoTorno(
    perfilLiq,
    () => {
      const f = Math.max(0, Math.min(1, getNivel()));
      if (f <= 0.01) return 0;
      // Curva volumétrica realista: 0..0.68 preenche o bulbo (até 0.132), 0.68..1.0 sobe pelo gargalo até o traço de 0.225!
      return f <= 0.68
        ? 0.005 * s + (f / 0.68) * (0.128 * s)
        : 0.133 * s + ((f - 0.68) / 0.32) * (0.092 * s);
    },
    getCor,
    28,
    { folga: 0.94, menisco: true },
  );
  g.add(liq);
  return g;
}

/** Proveta graduada oca com base hexagonal, bico vertedor e líquido com menisco côncavo real (SiMoEns Eae). */
export function proveta({ escala = 1, raio = 0.044, altura = 0.44, getNivel = () => 0.85, getCor = () => 0xd9c27a, baseChave = 'plasticoAzul', nome = 'Proveta graduada' } = {}) {
  const g = grupo(nome);
  const r = raio * escala, h = altura * escala;
  const base = malha(new THREE.CylinderGeometry(r * 1.65, r * 1.85, 0.018 * escala, 6), baseChave);
  base.position.y = 0.009 * escala;
  g.add(base);
  const colar = malha(new THREE.CylinderGeometry(r * 1.15, r * 1.25, 0.024 * escala, 20), baseChave);
  colar.position.y = 0.025 * escala;
  g.add(colar);
  const corpo = malha(new THREE.CylinderGeometry(r, r, h, 30, 1, true), 'vidro');
  corpo.position.y = 0.018 * escala + h / 2;
  g.add(corpo);
  const borda = malha(new THREE.TorusGeometry(r, 0.004 * escala, 8, 30), 'vidro');
  borda.rotation.x = Math.PI / 2;
  borda.position.y = 0.018 * escala + h;
  g.add(borda);

  g.add(graduacoes({ raio: r, altura: h * 0.82, y0: 0.05 * escala, n: 14 }));

  const yBase = 0.02 * escala;
  const liq = liquidoTorno(
    [[r * 0.98, yBase], [r * 0.98, yBase + h * 0.96]],
    () => {
      const f = Math.max(0, Math.min(0.95, getNivel()));
      return f <= 0.005 ? 0 : yBase + f * h * 0.94;
    },
    getCor,
    26,
    { folga: 0.93, menisco: true },
  );
  g.add(liq);
  return g;
}

/** Tubo de ensaio contínuo oco com fundo hemisférico, lábio enrolado e líquido com menisco côncavo (SiMoEns _ae). */
export function tuboEnsaio({ escala = 1, raio = 0.018, altura = 0.17, getNivel = () => 0.6, getCor = () => 0xd9c27a, graduado = false, nome = 'Tubo de ensaio' } = {}) {
  const g = grupo(nome);
  const r = raio * escala, h = altura * escala;
  const perfil = [];
  const perfilLiq = [];
  for (let i = 0; i <= 10; i++) {
    const a = -Math.PI / 2 + (i / 10) * (Math.PI / 2);
    const rr = Math.cos(a) * r;
    const yy = r + Math.sin(a) * r;
    perfil.push([i === 0 ? 0 : rr, Math.max(0, yy)]);
    if (i > 0) perfilLiq.push([rr, Math.max(0.002 * escala, yy)]);
  }
  perfil.push([r, h - 0.004 * escala], [r * 1.14, h]);
  perfilLiq.push([r, h * 0.94]);
  g.add(torno(perfil, 'vidro', null, 24));
  const borda = malha(new THREE.TorusGeometry(r * 1.1, 0.0024 * escala, 8, 22), 'vidro');
  borda.rotation.x = Math.PI / 2;
  borda.position.y = h;
  g.add(borda);
  if (graduado) g.add(graduacoes({ raio: r, altura: (h - r) * 0.72, y0: r + (h - r) * 0.12, n: 6 }));

  const liq = liquidoTorno(
    perfilLiq,
    () => {
      const f = Math.max(0, Math.min(0.95, getNivel()));
      return f <= 0.005 ? 0 : r * 0.3 + f * (h - r * 0.5) * 0.88;
    },
    getCor,
    22,
    { folga: 0.91, menisco: true },
  );
  g.add(liq);
  return g;
}

/** Bureta graduada de 10 mL com funil superior, torneira PTFE animada e ponteira capilar (SiMoEns Mae themeId=2). */
export function buretaVidro({ escala = 1, getNivel = () => 0.9, getCor = () => 0xeef6ff, getAberta = () => false, nome = 'Bureta graduada' } = {}) {
  const g = grupo(nome);
  const s = escala;
  const r = 0.013 * s, hCorpo = 0.56 * s, yBase = 0.08 * s;

  // Ponteira capilar inferior
  const ponta = malha(new THREE.CylinderGeometry(0.006 * s, 0.0022 * s, 0.055 * s, 12, 1, true), 'vidro');
  ponta.position.y = 0.028 * s;
  g.add(ponta);
  // Cone de transição até a torneira
  const coneInf = malha(new THREE.CylinderGeometry(r, 0.006 * s, 0.025 * s, 14, 1, true), 'vidro');
  coneInf.position.y = 0.068 * s;
  g.add(coneInf);
  // Corpo cilíndrico graduado
  const corpo = malha(new THREE.CylinderGeometry(r, r, hCorpo, 20, 1, true), 'vidro');
  corpo.position.y = yBase + hCorpo / 2;
  g.add(corpo);
  // Topo alargado (funil de enchimento)
  const topoG = new THREE.Group();
  g.add(topoG);
  const topo = malha(new THREE.CylinderGeometry(r * 1.45, r, 0.022 * s, 18, 1, true), 'vidro');
  topo.position.y = yBase + hCorpo + 0.011 * s;
  topoG.add(topo);
  const borda = malha(new THREE.TorusGeometry(r * 1.45, 0.0025 * s, 8, 18), 'vidro');
  borda.rotation.x = Math.PI / 2;
  borda.position.y = yBase + hCorpo + 0.022 * s;
  topoG.add(borda);

  g.add(graduacoes({ raio: r, altura: hCorpo * 0.86, y0: yBase + 0.04 * s, n: 22, cor: 0x1a2634 }));

  // Torneira PTFE (bloco + registro giratório azul)
  const tornG = new THREE.Group();
  g.add(tornG);
  const corpoTorn = malha(new THREE.CylinderGeometry(0.01 * s, 0.01 * s, 0.036 * s, 12), 'teflon');
  corpoTorn.rotation.z = Math.PI / 2;
  corpoTorn.position.y = 0.065 * s;
  tornG.add(corpoTorn);
  const pino = new THREE.Group();
  pino.position.set(0.022 * s, 0.065 * s, 0);
  tornG.add(pino);
  const aleta = malha(new THREE.BoxGeometry(0.012 * s, 0.044 * s, 0.013 * s), 'plasticoAzul');
  pino.add(aleta);

  const liq = malha(new THREE.CylinderGeometry(r * 0.84, r * 0.84, 1, 18), 'liquido', getCor());
  liq.castShadow = false;
  g.add(liq);
  const menB = malha(new THREE.TorusGeometry(r * 0.82, 0.0018 * s, 8, 18), 'liquido', 0x0ea5e9);
  menB.rotation.x = Math.PI / 2;
  menB.castShadow = false;
  menB.userData.ignorarRaio = true;
  g.add(menB);

  let ang = 0, corAnt = getCor();
  aoAtualizar(g, (anim) => {
    const f = Math.max(0, Math.min(1, getNivel()));
    liq.visible = menB.visible = f > 0.005;
    const hL = Math.max(0.001, f * hCorpo * 0.94);
    liq.scale.y = hL;
    liq.position.y = yBase + hL / 2;
    menB.position.y = yBase + hL;
    const alvo = getAberta() ? 0 : Math.PI / 2;
    ang += (alvo - ang) * Math.min(1, (anim?.dt ?? 0.016) * 14);
    pino.rotation.x = ang;
    const c = getCor();
    if (c !== corAnt) { corAnt = c; liq.material = material('liquido', undefined, c); liq.userData.cor = c; }
  });
  g.userData.partes = { torneira: tornG, topo: topoG, corpo };
  return g;
}

/** Pipeta volumétrica (com bulbo), graduada ou Pasteur (com pera de látex) (SiMoEns Eae themeId 2/3/4). */
export function pipeta({ tipo = 'volumetrica', escala = 1, getNivel = () => 0.55, getCor = () => 0x60a5fa, nome = null } = {}) {
  const g = grupo(nome || `Pipeta ${tipo}`);
  const s = escala;
  if (tipo === 'pasteur') {
    const ponta = malha(new THREE.CylinderGeometry(0.004 * s, 0.0015 * s, 0.09 * s, 10, 1, true), 'vidro');
    ponta.position.y = 0.045 * s;
    g.add(ponta);
    const corpo = malha(new THREE.CylinderGeometry(0.006 * s, 0.004 * s, 0.09 * s, 12, 1, true), 'vidro');
    corpo.position.y = 0.135 * s;
    g.add(corpo);
    const pera = malha(new THREE.SphereGeometry(0.015 * s, 14, 12), 'plasticoVermelho', 0xd65a3a);
    pera.scale.set(0.85, 1.55, 0.85);
    pera.position.y = 0.2 * s;
    g.add(pera);
    const liq = malha(new THREE.CylinderGeometry(0.003 * s, 0.0014 * s, 0.075 * s, 10), 'liquido', getCor());
    liq.position.y = 0.045 * s;
    g.add(liq);
    aoAtualizar(g, () => { liq.visible = getNivel() > 0.02; liq.scale.y = Math.max(0.01, getNivel()); });
    return g;
  }
  const ponta = malha(new THREE.CylinderGeometry(0.005 * s, 0.002 * s, 0.08 * s, 12, 1, true), 'vidro');
  ponta.position.y = 0.04 * s;
  g.add(ponta);
  if (tipo === 'volumetrica') {
    const hInf = malha(new THREE.CylinderGeometry(0.005 * s, 0.005 * s, 0.09 * s, 12, 1, true), 'vidro');
    hInf.position.y = 0.125 * s;
    g.add(hInf);
    const bulbo = malha(new THREE.SphereGeometry(0.018 * s, 18, 14), 'vidro');
    bulbo.scale.set(0.85, 2.0, 0.85);
    bulbo.position.y = 0.205 * s;
    g.add(bulbo);
    const hSup = malha(new THREE.CylinderGeometry(0.005 * s, 0.005 * s, 0.14 * s, 12, 1, true), 'vidro');
    hSup.position.y = 0.305 * s;
    g.add(hSup);
    const marca = malha(new THREE.TorusGeometry(0.006 * s, 0.0012 * s, 6, 16), 'papel', 0x1d4ed8);
    marca.rotation.x = Math.PI / 2;
    marca.position.y = 0.31 * s;
    g.add(marca);
    const liq = malha(new THREE.SphereGeometry(0.0155 * s, 14, 12), 'liquido', getCor());
    liq.scale.set(0.85, 1.9, 0.85);
    liq.position.y = 0.205 * s;
    g.add(liq);
    aoAtualizar(g, () => { liq.visible = getNivel() > 0.02; });
  } else {
    const tubo = malha(new THREE.CylinderGeometry(0.006 * s, 0.005 * s, 0.28 * s, 14, 1, true), 'vidro');
    tubo.position.y = 0.22 * s;
    g.add(tubo);
    g.add(graduacoes({ raio: 0.006 * s, altura: 0.22 * s, y0: 0.11 * s, n: 12, cor: 0x1e293b }));
    const liq = malha(new THREE.CylinderGeometry(0.0045 * s, 0.004 * s, 0.24 * s, 10), 'liquido', getCor());
    liq.position.y = 0.2 * s;
    g.add(liq);
    aoAtualizar(g, () => {
      const f = Math.max(0, Math.min(1, getNivel()));
      liq.visible = f > 0.02;
      liq.scale.y = Math.max(0.01, f);
      liq.position.y = 0.08 * s + 0.12 * s * f;
    });
  }
  return g;
}

/** Condensador Liebig com tubo interno, camisa de refrigeração e bicos de entrada/saída de água (SiMoEns Mae themeId=3). */
export function condensadorLiebig({ comprimento = 0.48, raio = 0.026, getAgua = () => true, getVapor = () => false, nome = 'Condensador Liebig' } = {}) {
  const g = grupo(nome);
  const L = comprimento, r = raio;
  // Tubo interno de vapor
  const intT = malha(new THREE.CylinderGeometry(r * 0.34, r * 0.34, L * 1.24, 16, 1, true), 'vidro');
  g.add(intT);
  // Camisa externa de água
  const cam = malha(new THREE.CylinderGeometry(r, r, L * 0.82, 22, 1, true), 'vidro');
  g.add(cam);
  // Cones de selagem nas extremidades da camisa
  for (const s of [-1, 1]) {
    const cone = malha(new THREE.CylinderGeometry(s > 0 ? r * 0.36 : r, s > 0 ? r : r * 0.36, L * 0.07, 18, 1, true), 'vidro');
    cone.position.y = s * (L * 0.41 + L * 0.035);
    g.add(cone);
    // Bico lateral (entrada inferior / saída superior de água fria)
    const bico = malha(new THREE.CylinderGeometry(r * 0.18, r * 0.18, r * 2.1, 10), 'vidro');
    bico.rotation.z = Math.PI / 2;
    bico.position.set(r * 1.75, s * L * 0.34, 0);
    g.add(bico);
    const mang = malha(new THREE.CylinderGeometry(r * 0.22, r * 0.22, r * 1.1, 10), 'plasticoTranslucido', s < 0 ? 0x60a5fa : 0xf97316);
    mang.rotation.z = Math.PI / 2;
    mang.position.set(r * 2.55, s * L * 0.34, 0);
    g.add(mang);
  }
  // Água circulante na camisa
  const agua = malha(new THREE.CylinderGeometry(r * 0.9, r * 0.9, L * 0.8, 18), 'liquido', 0x7ac4f5);
  agua.castShadow = false;
  g.add(agua);
  const vap = bolhas({ raio: r * 0.24, altura: L * 0.95, getTaxa: () => (getVapor() ? 0.85 : 0), n: 14, chave: 'vapor', tam: r * 0.18 });
  vap.position.y = -L * 0.48;
  g.add(vap);
  aoAtualizar(g, () => { agua.visible = !!getAgua(); });
  return g;
}

/** Frasco borbulhador de Drechsel / Cazenave-Ferré com tubo mergulhador e bulbo anti-arraste (SiMoEns Cae themeId=4). */
export function frascoDrechsel({ escala = 1, getNivel = () => 0.45, getCor = () => 0xd9c27a, getBorbulhando = () => false, nome = 'Borbulhador (Drechsel / Cazenave-Ferré)' } = {}) {
  const g = grupo(nome);
  const s = escala;
  const r = 0.052 * s, h = 0.21 * s;
  const corpo = malha(new THREE.CylinderGeometry(r, r, h, 24, 1, true), 'vidro');
  corpo.position.y = h / 2 + 0.004 * s;
  g.add(corpo);
  const fundo = malha(new THREE.CylinderGeometry(r, r, 0.008 * s, 24), 'vidro');
  fundo.position.y = 0.004 * s;
  g.add(fundo);
  const colar = malha(new THREE.CylinderGeometry(r * 0.65, r * 0.72, 0.028 * s, 20), 'plasticoAzul');
  colar.position.y = h + 0.018 * s;
  g.add(colar);
  // Tubo mergulhador interno que injeta vapor até o fundo da amostra
  const merg = malha(new THREE.CylinderGeometry(0.006 * s, 0.006 * s, h * 1.1, 12), 'vidro');
  merg.position.set(-0.012 * s, h * 0.6, 0);
  g.add(merg);
  // Bulbo anti-arraste (splash-head) no topo
  const bulbo = malha(new THREE.SphereGeometry(r * 0.62, 18, 14), 'vidro');
  bulbo.position.y = h + 0.068 * s;
  g.add(bulbo);
  const liq = liquidoTorno(
    [[r * 0.96, 0.006 * s], [r * 0.96, h * 0.88]],
    () => {
      const f = Math.max(0, Math.min(0.85, getNivel()));
      return f <= 0.01 ? 0 : 0.007 * s + f * h * 0.75;
    },
    getCor,
    24,
    { folga: 0.94, menisco: true, getAgita: getBorbulhando },
  );
  g.add(liq);
  const bol = bolhas({ raio: r * 0.68, altura: h * 0.55, getTaxa: () => (getBorbulhando() ? 0.9 : 0), n: 16, chave: 'vapor', tam: 0.0065 * s });
  bol.position.y = 0.016 * s;
  g.add(bol);
  return g;
}

/** Vidro de relógio côncavo (SiMoEns Zae). */
export function vidroRelogio({ raio = 0.072, getCorGota = () => 0x6a3a1a, getVisivel = () => true, nome = 'Vidro de relógio' } = {}) {
  const g = grupo(nome);
  // Perfil único e fechado: base externa, parede côncava, borda polida e face interna.
  // A base não é coplanar ao tampo; a pequena marca de apoio fica abaixo do centro.
  const concavidade = raio * .221, esp = raio*.034, apoio = raio*.018;
  const curva = r => apoio + concavidade * (r / raio)**2;
  const perfil = [[0, apoio], [raio*.17, apoio]];
  for(let i=3;i<=13;i++){
    const r = raio * i/13;
    perfil.push([r,curva(r)-esp*.29]);
  }
  perfil.push([raio + esp*.20,curva(raio)+esp*.20],[raio-esp*.22,curva(raio)+esp*.82]);
  for(let i=12;i>=0;i--){
    const r=raio*i/13;
    perfil.push([r,curva(r)+esp]);
  }
  const prato = torno(perfil,'vidro',null,36);
  prato.name='Casca contínua do vidro de relógio';
  prato.castShadow=false;
  prato.receiveShadow=false;
  g.add(prato);
  g.userData.alturaBorda = curva(raio)+esp;
  const rGota = raio*.29, pisoGota = r => curva(r)+esp+.0007;
  const perfilGota=[[0,pisoGota(0)],[rGota*.83,pisoGota(rGota*.83)],[rGota,pisoGota(rGota)+.0006],
    [rGota*.92,pisoGota(rGota)+.003],[rGota*.62,pisoGota(rGota)+.0048],[0,pisoGota(rGota)+.0055]];
  const gota = torno(perfilGota,'liquido',getCorGota(),22);
  gota.name='Amostra dentro da concavidade';
  gota.visible=!!getVisivel();gota.castShadow=false;
  g.add(gota);
  let corAnt = getCorGota();
  aoAtualizar(g, () => {
    gota.visible = !!getVisivel();
    const c = getCorGota();
    if (c !== corAnt) { corAnt = c; gota.material = material('liquido', undefined, c); gota.userData.cor = c; }
  });
  return g;
}

/** Funil analítico de vidro borossilicato (SiMoEns zae). */
export function funilVidro({ escala = 1, nome = 'Funil de vidro' } = {}) {
  const g = grupo(nome);
  const s = escala;
  const perfil=[[.0056,0],[.0063,.003],[.0070,.079],[.0079,.097],[.0147,.109],
    [.0542,.167],[.0571,.171],[.0564,.174],[.0531,.174],[.0513,.170],
    [.0125,.111],[.00515,.097],[.0050,.080],[.0045,.003],[.0046,0],[.0056,0]];
  const conico=torno(perfil.map(([r,y])=>[r*s,y*s]),'vidro',null,30);
  conico.name='Corpo contínuo do funil com haste e boca abertas';conico.castShadow=false;g.add(conico);
  return g;
}

/** Pisseta / frasco lavador LDPE translúcido com bico curvo (SiMoEns Hae). */
export function pisseta({ escala = 1, corLiquido = 0xcfe8ff, corTampa = 0x1d58c8, nome = 'Pisseta (água destilada)' } = {}) {
  const g = grupo(nome), s = escala, r = .042 * s, h = .155 * s;
  const perfil=[[0,.001*s],[r*.82,.001*s],[r*.95,.005*s],[r,.012*s],[r,h*.89],
    [r*.966,h],[r*.84,h+.009*s],[r*.45,h+.022*s],[r*.43,h+.031*s],[r*.36,h+.031*s]];
  const corpo = torno(perfil,'plasticoTranslucido',0xf1f6f9,32);
  corpo.name='Corpo LDPE moldado em uma peça';
  corpo.castShadow=false;g.add(corpo);
  const alcool = /[áa]lcool/i.test(nome);
  const adesivo = etiquetaCurva({ perfil,yMin:h*.245,yMax:h*.729,titulo:alcool ? 'ÁLCOOL' : 'ÁGUA',
    subtitulo:alcool ? 'ETÍLICO' : 'DESTILADA',faixa:alcool ? '#963238' : '#24649b',
    fundo:alcool?'#fff0e9':'#eef6fb',escalaTitulo:.42, segmentos:32,folga:.00036*s });
  const verso = adesivo.clone();
  verso.rotation.y = Math.PI;
  g.add(adesivo,verso);
  const tampada=torno([[0,h+.025*s],[r*.44,h+.025*s],[r*.49,h+.028*s],[r*.49,h+.046*s],
    [r*.44,h+.049*s],[0,h+.049*s]],'plasticoAzul',corTampa,28);
  tampada.name='Tampa rosqueada da pisseta';g.add(tampada);
  const crista=new THREE.BoxGeometry(.00165*s,.014*s,.0025*s), t = new THREE.Object3D();
  const friso = new THREE.InstancedMesh(crista,tampada.material,14);
  for(let i=0;i<14;i++){
    const a=i*TAU/14;
    t.position.set(Math.sin(a)*r*.49,h+.037*s,Math.cos(a)*r*.49);
    t.rotation.y=a;t.updateMatrix();friso.setMatrixAt(i,t.matrix);
  }
  friso.name='Ranhuras da tampa';friso.userData.matKey='plasticoAzul';friso.userData.cor=corTampa;
  g.add(friso);
  const liq=torno([[0,.009*s],[r*.81,.009*s],[r*.91,.021*s],
    [r*.91,h*.693],[r*.89,h*.707],[r*.75,h*.69],[0,h*.683]],'liquido',corLiquido,24);
  liq.name='Nível de líquido, sem atravessar o corpo';liq.castShadow=false;g.add(liq);
  // O tubo começa dentro da tampa e tem uma saída própria; não há união coplanar com o plástico LDPE.
  const pontos=[
    V(0,h+.043*s,0),V(.002*s,h+.074*s,0),V(.022*s,h+.105*s,0),
    V(.057*s,h+.108*s,0),V(.092*s,h+.088*s,0),
  ];
  const curva=new THREE.CatmullRomCurve3(pontos);
  const bico=malha(new THREE.TubeGeometry(curva,22,.0041*s,9,false),'plasticoTranslucido',0xf0f4eb);
  bico.name='Bico contínuo da pisseta';bico.castShadow=false;g.add(bico);
  const corte=malha(new THREE.TorusGeometry(.00315*s,.0010*s,6,12),'plasticoTranslucido',0xdfe8e5);
  corte.quaternion.setFromUnitVectors(V(0,0,1),curva.getTangent(1));
  corte.position.copy(pontos.at(-1));g.add(corte);
  const tubo=cilindro(.0026*s,.0026*s,h*.88,'plasticoTranslucido',0xe8f6ed,10);
  tubo.name='Tubo interno de captação';tubo.castShadow=false;tubo.position.y=h*.562;g.add(tubo);
  return g;
}

/** Suporte universal de laboratório com haste cromada, mufa e garra emborrachada (SiMoEns iI + nI). */
export function suporteUniversal({ altura = 0.85, comGarra = true, yGarra = 0.58, lado = 1, nome = 'Suporte universal' } = {}) {
  const g = grupo(nome);
  const base = caixa(0.24, 0.018, 0.17, 'ferro');
  base.position.y = 0.009;
  g.add(base);
  const colar = cilindro(0.018, 0.02, 0.025, 'inoxEscuro', null, 12);
  colar.position.set(-0.085 * lado, 0.026, -0.045);
  g.add(colar);
  const haste = cilindro(0.007, 0.007, altura, 'inox', null, 12);
  haste.position.set(-0.085 * lado, altura / 2 + 0.018, -0.045);
  g.add(haste);
  if (comGarra) {
    const gr = new THREE.Group();
    gr.position.set(-0.085 * lado, yGarra, -0.045);
    g.add(gr);
    // Mufa dupla com parafuso borboleta
    gr.add(caixa(0.028, 0.032, 0.028, 'ferro'));
    const parf = cilindro(0.005, 0.005, 0.028, 'latao', null, 8);
    parf.rotation.z = Math.PI / 2;
    parf.position.x = -0.022 * lado;
    gr.add(parf);
    // Haste ligada ao fulcro em coordenadas locais; dedos saem da mesma articulação.
    const raizHaste=V(.014*lado,0,.006), destino=V(.084*lado,0,.045);
    const d=destino.clone().sub(raizHaste);
    const br=cilindro(.006,.006,d.length()+.004,'inox',null,10);
    br.position.copy(raizHaste).addScaledVector(d,.5);
    br.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());
    br.name='Haste da mufa até o pivô da garra';gr.add(br);
    const eixoGarra=cilindro(.0125,.0125,.022,'inoxEscuro',null,12);
    eixoGarra.position.copy(destino);eixoGarra.name='Pivô da garra';gr.add(eixoGarra);
    for (const sign of [-1, 1]) {
      const trilha=new THREE.CatmullRomCurve3([
        V(.081*lado,0,.045+sign*.005),V(.105*lado,0,.045+sign*.016),V(.129*lado,0,.045+sign*.014)]);
      const dedo=malha(new THREE.TubeGeometry(trilha,8,.0055,7,false),'inox');
      dedo.name='Braço curvo da garra';gr.add(dedo);
      const mordente=caixa(.021,.015,.010,'plasticoAzul');
      mordente.name='Mordente de proteção';
      mordente.position.set(.126*lado,0,.045+sign*.012);mordente.rotation.y=-sign*.17*lado;gr.add(mordente);
    }
  }
  return g;
}

/** Agitador magnético com aquecimento fiel ao SiMoEns eI (IKA C-MAG HS 7):
 *  chassi azul-marinho (#1e3a8a), console frontal inclinado com faixa branca (#f8fafc), display LED vermelho,
 *  dois botões rotativos com ponteiro branco, degrau térmico grafite (#111827) e tampo cerâmico quadrado branco brilhante! */
export function chapaAgitadora({ escala = 1, getAquecendo = () => false, getAgitando = () => false, nome = 'Agitador magnético (IKA C-MAG HS 7)' } = {}) {
  const g = grupo(nome);
  const s = escala;

  // 4 pés emborrachados antiderrapantes apoiados exatamente em y = 0
  for (const x of [-0.088 * s, 0.088 * s]) {
    for (const z of [-0.072 * s, 0.095 * s]) {
      const pe = cilindro(0.011 * s, 0.013 * s, 0.006 * s, 'borracha', null, 12);
      pe.position.set(x, 0.003 * s, z);
      g.add(pe);
    }
  }

  // Corpo principal azul-marinho IKA (#1e3a8a) centralizado sob a vidraria (z = 0)
  const corpo = caixa(0.214 * s, 0.036 * s, 0.178 * s, 'plasticoAzul', 0x1e3a8a);
  corpo.position.set(0, 0.023 * s, 0);
  g.add(corpo);

  // Degraus de isolamento térmico escuro (#111827) entre a carcaça azul e a chapa cerâmica
  const degrau1 = caixa(0.194 * s, 0.015 * s, 0.162 * s, 'plasticoEscuro', 0x111827);
  degrau1.position.set(0, 0.048 * s, 0);
  g.add(degrau1);
  const degrau2 = caixa(0.18 * s, 0.007 * s, 0.148 * s, 'plasticoEscuro', 0x111827);
  degrau2.position.set(0, 0.059 * s, 0);
  g.add(degrau2);

  // Tampo cerâmico QUADRADO branco brilhante característico da IKA C-MAG HS 7 (topo exato em y = 0.076 * s)
  const tampo = caixa(0.178 * s, 0.013 * s, 0.164 * s, 'ceramica', 0xffffff);
  tampo.position.set(0, 0.0685 * s, 0);
  g.add(tampo);
  const tampoSup = caixa(0.17 * s, 0.003 * s, 0.156 * s, 'ceramica', 0xffffff);
  tampoSup.position.set(0, 0.0755 * s, 0);
  g.add(tampoSup);

  // Marca central de alinhamento magnético + anel de aquecimento suave na superfície cerâmica
  const cruz1 = caixa(0.042 * s, 0.0008 * s, 0.0025 * s, 'plasticoAzul', 0x1e40af);
  cruz1.position.set(0, 0.0772 * s, 0);
  g.add(cruz1);
  const cruz2 = caixa(0.0025 * s, 0.0008 * s, 0.042 * s, 'plasticoAzul', 0x1e40af);
  cruz2.position.set(0, 0.0772 * s, 0);
  g.add(cruz2);
  const anelQuenteMat = new THREE.MeshStandardMaterial({
    color: 0xff5a1f,
    emissive: 0xff3b00,
    emissiveIntensity: 1.4,
    roughness: 0.35,
    transparent: true,
    opacity: 0.9,
  });
  const anelQuente = new THREE.Mesh(new THREE.TorusGeometry(0.054 * s, 0.0038 * s, 8, 28), anelQuenteMat);
  anelQuente.rotation.x = Math.PI / 2;
  anelQuente.position.set(0, 0.0774 * s, 0);
  anelQuente.visible = false;
  g.add(anelQuente);
  const discoQuenteMat = new THREE.MeshBasicMaterial({ color: 0xff6b2b, transparent: true, opacity: 0.22, depthWrite: false });
  const discoQuente = new THREE.Mesh(new THREE.CircleGeometry(0.052 * s, 28), discoQuenteMat);
  discoQuente.rotation.x = -Math.PI / 2;
  discoQuente.position.set(0, 0.0773 * s, 0);
  discoQuente.visible = false;
  discoQuente.userData.ignorarRaio = true;
  g.add(discoQuente);
  // Ondas sutis de calor ascendentes sobre a chapa cerâmica quando aquecendo
  const ondasCalor = [];
  for (let i = 0; i < 3; i++) {
    const om = new THREE.MeshBasicMaterial({ color: 0xffb38a, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
    const od = new THREE.Mesh(new THREE.RingGeometry(0.022 * s, 0.052 * s, 24), om);
    od.rotation.x = -Math.PI / 2;
    od.position.y = 0.08 * s;
    od.visible = false;
    od.userData.ignorarRaio = true;
    g.add(od);
    ondasCalor.push({ mesh: od, mat: om, fase: i / 3 });
  }

  // Console frontal inclinado (projetado à frente da vidraria para plena visibilidade do display e botões!)
  const consoleG = new THREE.Group();
  consoleG.position.set(0, 0.025 * s, 0.105 * s);
  consoleG.rotation.x = -Math.PI / 9;
  g.add(consoleG);

  const blocoF = caixa(0.214 * s, 0.052 * s, 0.056 * s, 'plasticoAzul', 0x1e3a8a);
  consoleG.add(blocoF);

  // Faixa superior branca (#f8fafc) com visor digital vermelho + identificação "IKA C-MAG HS 7"
  const faixaB = caixa(0.198 * s, 0.019 * s, 0.003 * s, 'plastico', 0xf8fafc);
  faixaB.position.set(0, 0.014 * s, 0.0285 * s);
  consoleG.add(faixaB);

  const visorIka = visorTexto({
    w: 0.194 * s,
    h: 0.0175 * s,
    px: 384,
    fundo: '#f8fafc',
    cor: '#1e40af',
    linhas: () => {
      const aq = !!getAquecendo(), ag = !!getAgitando();
      const dig = aq ? '355°C' : ag ? '600rpm' : '---';
      return [{ t: `[ ${dig} ]  IKA C-MAG HS 7`, big: true, cor: aq ? '#dc2626' : '#1e40af' }];
    },
  });
  visorIka.position.set(0, 0.014 * s, 0.0306 * s);
  consoleG.add(visorIka);

  // LEDs piloto (vermelho = Heat/Hot, verde = Stir) + dois botões rotativos azul-marinho com ponteiro branco
  const ledAq = esfera(0.0034 * s, 'ledOff');
  ledAq.position.set(-0.082 * s, -0.004 * s, 0.029 * s);
  consoleG.add(ledAq);
  const ledAg = esfera(0.0034 * s, 'ledOff');
  ledAg.position.set(0.082 * s, -0.004 * s, 0.029 * s);
  consoleG.add(ledAg);

  const knobs = [];
  for (const x of [-0.052 * s, 0.052 * s]) {
    const knG = new THREE.Group();
    knG.position.set(x, -0.011 * s, 0.029 * s);
    consoleG.add(knG);
    // Anel graduado branco ao redor do dial
    const aro = malha(new THREE.TorusGeometry(0.0145 * s, 0.0012 * s, 6, 20), 'papel', 0xe2e8f0);
    knG.add(aro);
    const corpoKn = cilindro(0.0125 * s, 0.014 * s, 0.015 * s, 'plasticoAzul', 0x1e3a8a, 24);
    corpoKn.rotation.x = Math.PI / 2;
    corpoKn.position.z = 0.006 * s;
    knG.add(corpoKn);
    const ponteiro = caixa(0.0024 * s, 0.009 * s, 0.002 * s, 'papel', 0xffffff);
    ponteiro.position.set(0, 0.0055 * s, 0.014 * s);
    knG.add(ponteiro);
    knobs.push(knG);
  }

  let angAq = 0, angAg = 0, calorGain = 0;
  aoAtualizar(g, (anim) => {
    const dt = anim?.dt ?? 0.016;
    const t = anim?.t ?? 0;
    const aq = !!getAquecendo(), ag = !!getAgitando();
    calorGain += ((aq ? 1 : 0) - calorGain) * Math.min(1, dt * 4);
    const pulso = 0.85 + Math.sin(t * 4.5) * 0.25;
    anelQuente.visible = calorGain > 0.02;
    discoQuente.visible = calorGain > 0.02;
    anelQuenteMat.emissiveIntensity = 1.6 * calorGain * pulso;
    anelQuenteMat.opacity = 0.9 * calorGain;
    discoQuenteMat.opacity = 0.24 * calorGain * pulso;
    for (const o of ondasCalor) {
      o.mesh.visible = calorGain > 0.04;
      if (!o.mesh.visible) continue;
      const u = (t * 0.65 + o.fase) % 1;
      o.mesh.position.y = (0.08 + u * 0.09) * s;
      const sc = 0.82 + u * 0.45;
      o.mesh.scale.set(sc, sc, 1);
      o.mat.opacity = Math.sin(u * Math.PI) * 0.22 * calorGain;
    }
    ledAq.material = material(aq ? 'brasa' : 'ledOff');
    ledAq.userData.matKey = aq ? 'brasa' : 'ledOff';
    ledAg.material = material(ag ? 'led' : 'ledOff');
    ledAg.userData.matKey = ag ? 'led' : 'ledOff';
    angAq += ((aq ? -1.45 : 0.45) - angAq) * Math.min(1, dt * 10);
    angAg += ((ag ? -1.35 : 0.45) - angAg) * Math.min(1, dt * 10);
    knobs[0].rotation.z = angAq;
    knobs[1].rotation.z = angAg;
  });
  g.userData.topoY = 0.077 * s;
  g.userData.partes = { dialAq: knobs[0], dialAg: knobs[1], tampo };
  return g;
}

/** Manta de aquecimento verdadeiramente oca com cavidade em fibra de vidro e resistências incandescentes visíveis. */
export function mantaAquecimento({ escala = 1, getAquecendo = () => false, nome = 'Manta aquecedora' } = {}) {
  const g = grupo(nome);
  const s = escala;
  const base = cilindro(0.145 * s, 0.155 * s, 0.036 * s, 'ferro', null, 16);
  base.position.y = 0.018 * s;
  g.add(base);
  // Parede cilíndrica EXTERNA OCA (openEnded: true) para revelar o ninho côncavo interno!
  const corpo = malha(new THREE.CylinderGeometry(0.142 * s, 0.145 * s, 0.098 * s, 24, 1, true), 'pintura', 0x2b5f8e);
  corpo.position.y = 0.085 * s;
  g.add(corpo);
  const borda = malha(new THREE.TorusGeometry(0.128 * s, 0.018 * s, 12, 28), 'inoxEscuro');
  borda.rotation.x = Math.PI / 2;
  borda.position.y = 0.132 * s;
  g.add(borda);
  // Cavidade interna côncava (hemisfério com face interna visível) em fibra de vidro trançada
  const ninho = malha(new THREE.SphereGeometry(0.114 * s, 24, 14, 0, TAU, Math.PI * 0.5, Math.PI * 0.5), 'papel', 0xdcd7c8);
  ninho.material = ninho.material.clone();
  ninho.material.side = THREE.DoubleSide;
  ninho.position.y = 0.132 * s;
  g.add(ninho);
  const resistMat = new THREE.MeshStandardMaterial({
    color: 0x3b424c,
    emissive: 0xff3b00,
    emissiveIntensity: 0,
    roughness: 0.45,
    metalness: 0.65,
  });
  const resist = [];
  for (const r of [0.048 * s, 0.084 * s]) {
    const co = new THREE.Mesh(new THREE.TorusGeometry(r, 0.0055 * s, 8, 24), resistMat);
    co.rotation.x = Math.PI / 2;
    co.position.y = 0.048 * s + r * 0.55;
    g.add(co);
    resist.push(co);
  }
  const brilhoNinhoMat = new THREE.MeshBasicMaterial({ color: 0xff5a1f, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
  const brilhoNinho = new THREE.Mesh(new THREE.SphereGeometry(0.111 * s, 20, 12, 0, TAU, Math.PI * 0.56, Math.PI * 0.44), brilhoNinhoMat);
  brilhoNinho.position.y = 0.132 * s;
  brilhoNinho.userData.ignorarRaio = true;
  g.add(brilhoNinho);

  // Placa frontal com comando rotativo de duas posições e piloto de aquecimento separado.
  const painelG = grupo('Painel de comando da manta');
  const painel = caixa(.151 * s, .081 * s, .040 * s, 'plasticoEscuro', 0x243440);
  painel.position.set(0, .064 * s, .138 * s);
  painelG.add(painel);
  const moldura = caixa(.145 * s, .077 * s, .008 * s, 'inoxEscuro');
  moldura.position.set(0, .064 * s, .158 * s);
  painelG.add(moldura);

  const arte = document.createElement('canvas');
  arte.width = 768; arte.height = 414;
  const ctx = arte.getContext('2d');
  const px = (x) => 384 + x * 768 / .140;
  const py = (y) => 207 - (y - .064) * 414 / .075;
  ctx.fillStyle = '#18252f';
  ctx.fillRect(0, 0, 768, 414);
  ctx.strokeStyle = '#607d8a'; ctx.lineWidth = 3;
  ctx.strokeRect(8, 8, 752, 398);
  ctx.fillStyle = '#e5f0f3'; ctx.textAlign = 'center';
  ctx.font = '700 35px sans-serif';
  ctx.fillText('AQUECIMENTO', px(0), py(.089));
  ctx.font = '700 31px sans-serif';
  ctx.fillText('0', px(-.047), py(.038));
  ctx.fillText('I', px(.004), py(.071));
  ctx.font = '700 27px sans-serif';
  ctx.fillStyle = '#f2bd75';
  ctx.fillText('PILOTO', px(.039), py(.040));
  const dialX = -.025, dialY = .060, off = 2.15, on = -1.20;
  for (const ang of [off, on]) {
    const reach = (r) => [px(dialX - Math.sin(ang)*r), py(dialY + Math.cos(ang)*r)];
    ctx.strokeStyle = '#f0f5f5'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(...reach(.0165)); ctx.lineTo(...reach(.0195)); ctx.stroke();
  }
  const textura = new THREE.CanvasTexture(arte);
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.anisotropy = 4;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(.140*s,.075*s),new THREE.MeshBasicMaterial({map:textura}));
  face.name = 'Legendas do painel da manta';
  face.position.set(0,.064*s,.1622*s);
  face.userData.ignorarRaio = true;
  painelG.add(face);

  function discoPainel(nome, r1, r2, h, x, y, z, chave, cor, lados=24) {
    const obj = cilindro(r1*s,r2*s,h*s,chave,cor,lados);
    obj.name = nome;
    obj.rotation.x = Math.PI/2;
    obj.position.set(x*s,y*s,z*s);
    return obj;
  }
  for (const x of [-.063,.063]) for (const y of [.034,.093])
    painelG.add(discoPainel('Parafuso da placa',.003,.003,.002,x,y,.163,'inoxEscuro',null,6));
  painelG.add(discoPainel('Aro fixo do seletor',.0148,.0148,.004,dialX,dialY,.165,'inoxEscuro'));
  const dial = grupo('Seletor rotativo 0/I da manta');
  dial.position.set(dialX*s,dialY*s,.166*s);
  painelG.add(dial);
  const corpoDial = discoPainel('Manopla cinza estriada',.0115,.013,.012,0,0,.006,'plasticoEscuro',0x39444d);
  dial.add(corpoDial);
  for (let i=0;i<12;i++) {
    const a=i*TAU/12;
    const friso=caixa(.0022*s,.0025*s,.009*s,'plasticoEscuro',0x667782);
    friso.position.set(Math.cos(a)*.0117*s,Math.sin(a)*.0117*s,.0055*s);
    friso.rotation.z=a;
    dial.add(friso);
  }
  const ponteiro=caixa(.0025*s,.010*s,.0012*s,'papel',0xf7fbff);
  ponteiro.position.set(0,.005*s,.0125*s); dial.add(ponteiro);
  painelG.add(discoPainel('Aro fixo do piloto de aquecimento',.010,.010,.004,.039,.063,.165,'inoxEscuro'));
  const led = discoPainel('Piloto âmbar do aquecimento',.005,.007,.004,.039,.063,.168,'ledOff',null);
  painelG.add(led);
  g.add(painelG);

  let aqGain = 0;
  aoAtualizar(g, (anim) => {
    const dt = anim?.dt ?? 0.016;
    const t = anim?.t ?? 0;
    const on = !!getAquecendo();
    aqGain += ((on ? 1 : 0) - aqGain) * Math.min(1, dt * 3.5);
    const pulso = 0.88 + Math.sin(t * 4.2) * 0.18;
    dial.rotation.z = on ? -1.20 : off;
    const chaveLed = on ? 'brasa' : 'ledOff';
    if (led.userData.matKey !== chaveLed) {
      led.material = material(chaveLed);
      led.userData.matKey = chaveLed;
    }
    resistMat.emissiveIntensity = 2.2 * aqGain * pulso;
    resistMat.color.setHex(aqGain > 0.25 ? 0xd94816 : 0x3b424c);
    brilhoNinho.visible = aqGain > 0.02;
    brilhoNinhoMat.opacity = 0.24 * aqGain * pulso;
  });
  g.userData.topoY = 0.132 * s;
  g.userData.partes = { dial: painelG };
  return g;
}

/** Espátula dupla de aço inox (lâmina + concha) (SiMoEns Kae). */
export function espatula({ escala = 1, nome = 'Espátula de laboratório' } = {}) {
  const g = grupo(nome);
  const s = escala;
  const cabo = cilindro(0.003 * s, 0.003 * s, 0.14 * s, 'inox', null, 8);
  cabo.rotation.z = Math.PI / 2;
  cabo.position.y = 0.005 * s;
  g.add(cabo);
  const lamina = caixa(0.036 * s, 0.002 * s, 0.011 * s, 'inox');
  lamina.position.set(-0.085 * s, 0.005 * s, 0);
  g.add(lamina);
  const concha = malha(new THREE.SphereGeometry(0.01 * s, 10, 8, 0, TAU, Math.PI * 0.5, Math.PI * 0.5), 'inox');
  concha.scale.set(1.8, 0.55, 0.9);
  concha.position.set(0.084 * s, 0.008 * s, 0);
  g.add(concha);
  return g;
}

/** Balança analítica refinada (SiMoEns Nae + precisão real 0,0001 g):
 *  4 PÉS REGULÁVEIS ROSCADOS que inclinam fisicamente o chassi, NÍVEL DE BOLHA NA PARTE TRASEIRA com bolha móvel real,
 *  tampo superior com poço circular real (ExtrudeGeometry), capela de vidro com 3 portas deslizantes e teclas táteis TARA/PESAR/CALC! */
export function balancaAnalitica({
  escala = 1,
  getEnergia = () => true,
  getMassa = () => 0,
  getLeitura = null,
  getPortaEsq = () => false,
  getPortaDir = () => false,
  getPortaTopo = () => false,
  getPes = null, // () => ({ fl: 0.5, fr: 0.5, rl: 0.5, rr: 0.5 }) em [0..1]
  nome = 'Balança analítica',
} = {}) {
  const g = grupo(nome);
  const s = escala;

  // 1) 4 PÉS REGULÁVEIS RECARTILHADOS com sapata de borracha no piso, roda giratória de ajuste e rosca de latão extensível!
  const xPe = 0.118 * s, zPe = 0.145 * s;
  const maxExt = 0.014 * s;
  const pesCfg = [
    ['peFL', 'fl', -xPe, zPe],
    ['peFR', 'fr', xPe, zPe],
    ['peRL', 'rl', -xPe, -zPe],
    ['peRR', 'rr', xPe, -zPe],
  ];
  const pesObjs = {};
  for (const [parteKey, k, px, pz] of pesCfg) {
    const pG = new THREE.Group();
    pG.position.set(px, 0, pz);
    g.add(pG);
    // Sapata de borracha apoiada firme em y = 0
    const sap = cilindro(0.014 * s, 0.017 * s, 0.007 * s, 'borracha', null, 16);
    sap.position.y = 0.0035 * s;
    pG.add(sap);
    // Roda recartilhada giratória de ajuste manual (gira conforme o usuário sobe/desce o pé!)
    const rodaG = new THREE.Group();
    rodaG.position.y = 0.01 * s;
    pG.add(rodaG);
    rodaG.add(cilindro(0.0165 * s, 0.0165 * s, 0.0075 * s, 'plasticoEscuro', 0x1e293b, 18));
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU;
      const ranh = caixa(0.0022 * s, 0.007 * s, 0.003 * s, 'inoxEscuro');
      ranh.position.set(Math.cos(a) * 0.0165 * s, 0, Math.sin(a) * 0.0165 * s);
      ranh.rotation.y = -a;
      rodaG.add(ranh);
    }
    // Haste roscada de latão que liga exatamente a sapata ao alojamento do chassi inclinado
    const rosca = cilindro(0.0055 * s, 0.0055 * s, 1, 'latao', null, 12);
    rosca.position.y = 0.016 * s;
    pG.add(rosca);
    pesObjs[parteKey] = { grp: pG, roda: rodaG, rosca, key: k, px, pz };
  }

  // Pivô do chassi superior que inclina fisicamente (pitch/roll) conforme a regulagem dos 4 pés!
  const chassiTilt = new THREE.Group();
  chassiTilt.position.y = 0.011 * s;
  g.add(chassiTilt);

  // Corpo principal bicolor polido SEM faces coplanares (baseInf y=0.018..0.058, frisoLat y=0.023..0.033, deckSup y=0.060..0.082!)
  const baseInf = caixa(0.288 * s, 0.04 * s, 0.348 * s, 'plastico', 0xe2e8f0);
  baseInf.position.y = 0.038 * s;
  chassiTilt.add(baseInf);
  const frisoLat = caixa(0.294 * s, 0.01 * s, 0.354 * s, 'inoxEscuro');
  frisoLat.position.y = 0.028 * s;
  detalharLab('balanca', chassiTilt, s);
  chassiTilt.add(frisoLat);

  // Deck superior da câmara extrudado COM FURO CIRCULAR REAL (poço da célula de carga) sentado exatamente acima de baseInf
  const wDeck = 0.28 * s, dDeck = 0.34 * s, zPrato = -0.022 * s;
  const shpDeck = new THREE.Shape();
  shpDeck.moveTo(-wDeck / 2, -dDeck / 2);
  shpDeck.lineTo(wDeck / 2, -dDeck / 2);
  shpDeck.lineTo(wDeck / 2, dDeck / 2);
  shpDeck.lineTo(-wDeck / 2, dDeck / 2);
  shpDeck.closePath();
  const furoPrato = new THREE.Path();
  furoPrato.absarc(0, -zPrato, 0.064 * s, 0, TAU, true);
  shpDeck.holes.push(furoPrato);
  const geoDeck = new THREE.ExtrudeGeometry(shpDeck, { depth: 0.02 * s, bevelEnabled: true, bevelThickness: 0.0018 * s, bevelSize: 0.002 * s, bevelSegments: 2, curveSegments: 26 });
  geoDeck.rotateX(-Math.PI / 2);
  const deckSup = malha(geoDeck, 'plastico', 0xf8fafc);
  deckSup.position.y = 0.0602 * s;
  chassiTilt.add(deckSup);

  // Fundo escuro do poço sob o prato + anel de proteção corta-vento inox
  const pocoFundo = cilindro(0.063 * s, 0.063 * s, 0.004 * s, 'plasticoEscuro', 0x0f172a, 24);
  pocoFundo.position.set(0, 0.062 * s, zPrato);
  chassiTilt.add(pocoFundo);
  const anel = malha(new THREE.TorusGeometry(0.066 * s, 0.005 * s, 10, 28), 'inoxEscuro');
  anel.rotation.x = Math.PI / 2;
  anel.position.set(0, 0.086 * s, zPrato);
  chassiTilt.add(anel);

  // NÍVEL DE BOLHA NA PARTE TRASEIRA DA BALANÇA (alojamento traseiro dedicado com bolha móvel + mira preta + aro inox!)
  const nivelG = new THREE.Group();
  nivelG.position.set(0, 0.082 * s, -0.184 * s);
  chassiTilt.add(nivelG);
  const prateleiraNiv = caixa(0.082 * s, 0.026 * s, 0.042 * s, 'plastico', 0xe2e8f0);
  prateleiraNiv.position.y = -0.011 * s;
  nivelG.add(prateleiraNiv);
  const baseNiv = cilindro(0.0175 * s, 0.019 * s, 0.008 * s, 'inoxEscuro', null, 24);
  baseNiv.position.y = 0.004 * s;
  nivelG.add(baseNiv);
  const nivLiqMat = new THREE.MeshStandardMaterial({ color: 0x4ade80, emissive: 0x16a34a, emissiveIntensity: 0.35, roughness: 0.18, transparent: true, opacity: 0.88 });
  const nivLiq = new THREE.Mesh(new THREE.CylinderGeometry(0.015 * s, 0.015 * s, 0.006 * s, 22), nivLiqMat);
  nivLiq.position.y = 0.0065 * s;
  nivelG.add(nivLiq);
  // Mira circular preta de referência (quando nivelada, a bolha fica exatamente dentro deste anel!)
  const miraAlvo = malha(new THREE.TorusGeometry(0.0052 * s, 0.0008 * s, 6, 18), 'plasticoEscuro', 0x090d14);
  miraAlvo.rotation.x = Math.PI / 2;
  miraAlvo.position.y = 0.0102 * s;
  nivelG.add(miraAlvo);
  // Bolha de ar translúcida que desliza fisicamente conforme pitch/roll dos 4 pés!
  const nivBolha = esfera(0.0042 * s, 'plastico', 0xfefce8);
  nivBolha.scale.set(1, 0.42, 1);
  nivBolha.position.set(0, 0.0104 * s, 0);
  nivelG.add(nivBolha);
  const nivAro = malha(new THREE.TorusGeometry(0.0165 * s, 0.0022 * s, 8, 24), 'inox');
  nivAro.rotation.x = Math.PI / 2;
  nivAro.position.y = 0.0105 * s;
  nivelG.add(nivAro);
  // Cúpula de vidro protetora sobre o nível de bolha
  const cupNiv = malha(new THREE.SphereGeometry(0.0155 * s, 18, 10, 0, TAU, 0, Math.PI * 0.45), 'vidro');
  cupNiv.scale.y = 0.36;
  cupNiv.position.y = 0.008 * s;
  cupNiv.userData.ignorarRaio = true;
  nivelG.add(cupNiv);

  // 2) Console frontal em CUNHA INTEGRADA (ExtrudeGeometry contínua sem fresta nem penetração no piso/bancada!)
  // Perfil lateral (Z-Y): base horizontal SEMPRE em y = 0.018*s (acima do piso mesmo com inclinação máxima dos pés!),
  // subindo suavemente da ponta dianteira (z = 0.242*s, y = 0.036*s) até o deck frontal (z = 0.168*s, y = 0.080*s)!
  const wCons = 0.282 * s;
  const shpCons = new THREE.Shape();
  shpCons.moveTo(0.168 * s, 0.018 * s);
  shpCons.lineTo(0.242 * s, 0.018 * s);
  shpCons.lineTo(0.242 * s, 0.036 * s);
  shpCons.lineTo(0.172 * s, 0.08 * s);
  shpCons.lineTo(0.168 * s, 0.08 * s);
  shpCons.closePath();
  const geoCons = new THREE.ExtrudeGeometry(shpCons, { depth: wCons, bevelEnabled: true, bevelThickness: 0.003 * s, bevelSize: 0.0025 * s, bevelSegments: 2 });
  geoCons.rotateY(-Math.PI / 2);
  const corpoCons = malha(geoCons, 'plasticoEscuro', 0x1e293b);
  corpoCons.position.x = wCons / 2;
  chassiTilt.add(corpoCons);

  // Face inclinada alinhada exatamente à rampa do console (ang = atan2(0.080-0.036, 0.242-0.172) ≈ 0.561 rad)
  const angCons = Math.atan2(0.08 - 0.036, 0.242 - 0.172);
  const painelFrontal = new THREE.Group();
  painelFrontal.position.set(0, 0.059 * s, 0.208 * s);
  painelFrontal.rotation.x = -(Math.PI / 2 - angCons);
  chassiTilt.add(painelFrontal);
  const frisoPrata = caixa(0.274 * s, 0.072 * s, 0.005 * s, 'aluminio');
  frisoPrata.position.z = 0.001 * s;
  painelFrontal.add(frisoPrata);
  const fundoFace = caixa(0.266 * s, 0.064 * s, 0.005 * s, 'plasticoEscuro', 0x0f172a);
  fundoFace.position.z = 0.0025 * s;
  painelFrontal.add(fundoFace);

  let tempoAnim = 0;
  let rollAtual = 0, pitchAtual = 0;
  const lerPes = () => {
    const p = getPes ? getPes() : null;
    return {
      fl: Math.max(0, Math.min(1, p?.fl ?? 0.5)),
      fr: Math.max(0, Math.min(1, p?.fr ?? 0.5)),
      rl: Math.max(0, Math.min(1, p?.rl ?? 0.5)),
      rr: Math.max(0, Math.min(1, p?.rr ?? 0.5)),
    };
  };
  const estaDesnivelada = () => Math.hypot(rollAtual, pitchAtual) > 0.008;

  const lcd = visorTexto({
    w: 0.186 * s,
    h: 0.052 * s,
    px: 340,
    fundo: '#091f1b',
    cor: '#74ffbc',
    linhas: () => {
      if (!getEnergia()) return ['SEM ENERGIA'];
      const desn = estaDesnivelada();
      if (getLeitura) {
        const L = getLeitura(tempoAnim);
        const tag = desn ? '⚠ DESNIVELADA' : L.portaAberta ? '⚠ PORTA' : L.tarada ? 'TARA ●' : L.estavel ? '● ESTÁVEL' : '~ MEDINDO';
        return [
          { t: L.texto, big: true, cor: desn ? '#fb923c' : L.portaAberta ? '#fde047' : '#74ffbc' },
          { t: tag, cor: desn ? '#fdba74' : L.portaAberta ? '#fbbf24' : '#94e2c6' },
        ];
      }
      const mBase = Number(getMassa() || 0);
      const erroTilt = desn ? (Math.cos(Math.hypot(rollAtual, pitchAtual)) - 1) * mBase * 8 + (rollAtual - pitchAtual) * 0.45 : 0;
      const mExib = mBase + erroTilt;
      return [
        { t: `${mExib.toFixed(4)} g`, big: true, cor: desn ? '#fb923c' : '#74ffbc' },
        { t: desn ? '⚠ AJUSTE OS PÉS (NÍVEL)' : '● NIVELADA · 0,1 mg', cor: desn ? '#fdba74' : '#94e2c6' },
      ];
    },
  });
  lcd.position.set(-0.034 * s, 0, 0.0065 * s);
  painelFrontal.add(lcd);

  const painelBts = new THREE.Group();
  painelBts.position.set(0.096 * s, 0, 0.0055 * s);
  painelBts.rotation.x = Math.PI / 2;
  painelFrontal.add(painelBts);
  const btTara = botao3d({ w: 0.052 * s, h: 0.01 * s, d: 0.016 * s, texto: 'TARA', fundo: '#1d58c8' });
  btTara.position.set(0, 0, -0.02 * s);
  painelBts.add(btTara);
  const btPesar = botao3d({ w: 0.052 * s, h: 0.01 * s, d: 0.016 * s, texto: 'PESAR', fundo: '#15803d' });
  btPesar.position.set(0, 0, 0.0);
  painelBts.add(btPesar);
  const btCalc = botao3d({ w: 0.052 * s, h: 0.01 * s, d: 0.016 * s, texto: 'CALC', fundo: '#c2410c' });
  btCalc.position.set(0, 0, 0.02 * s);
  painelBts.add(btCalc);

  // 3) Câmara de pesagem corta-vento (ZERO coplanaridade entre colunas, trilhos e vidros; puxadores presos por pinos reais!)
  const hCam = 0.248 * s, wCam = 0.236 * s, dCam = 0.232 * s, yCam = 0.082 * s;
  const colTraseiraBase = caixa(wCam + 0.014 * s, 0.052 * s, 0.022 * s, 'plastico', 0xe2e8f0);
  colTraseiraBase.position.set(0, yCam + 0.026 * s, zPrato - dCam / 2 - 0.014 * s);
  chassiTilt.add(colTraseiraBase);
  const vidroTras = caixa(wCam - 0.016 * s, hCam - 0.06 * s, 0.004 * s, 'vidro');
  vidroTras.position.set(0, yCam + 0.054 * s + (hCam - 0.06 * s) / 2, zPrato - dCam / 2);
  vidroTras.userData.ignorarRaio = true;
  chassiTilt.add(vidroTras);
  for (const x of [-wCam / 2, wCam / 2]) for (const z of [-dCam / 2, dCam / 2]) {
    const col = caixa(0.012 * s, hCam - 0.004 * s, 0.012 * s, 'inoxEscuro');
    col.position.set(x, yCam + (hCam - 0.004 * s) / 2, z + zPrato);
    chassiTilt.add(col);
  }
  for (const sz of [-dCam / 2, dCam / 2]) {
    const barraX = caixa(wCam + 0.012 * s, 0.012 * s, 0.012 * s, 'inoxEscuro');
    barraX.position.set(0, yCam + hCam, sz + zPrato);
    chassiTilt.add(barraX);
  }
  for (const sx of [-wCam / 2, wCam / 2]) {
    const barraZ = caixa(0.012 * s, 0.012 * s, dCam - 0.012 * s, 'inoxEscuro');
    barraZ.position.set(sx, yCam + hCam, zPrato);
    chassiTilt.add(barraZ);
    const trilInf = caixa(0.009 * s, 0.005 * s, dCam - 0.012 * s, 'inoxEscuro');
    trilInf.position.set(sx, yCam + 0.0025 * s, zPrato);
    chassiTilt.add(trilInf);
  }

  // Tampa superior de vidro deslizante rebaixada no trilho interno (zero Z-fighting com a moldura!)
  const portaTopo = new THREE.Group();
  portaTopo.position.set(0, yCam + hCam - 0.006 * s, zPrato);
  const vidroTop = caixa(wCam - 0.018 * s, 0.0045 * s, dCam - 0.018 * s, 'vidro');
  portaTopo.add(vidroTop);
  const puxTop = caixa(0.056 * s, 0.008 * s, 0.01 * s, 'inox');
  puxTop.position.set(0, 0.006 * s, dCam / 2 - 0.028 * s);
  portaTopo.add(puxTop);
  chassiTilt.add(portaTopo);

  // Vidro frontal estritamente interno às colunas (zero Z-fighting nas bordas!)
  const vidroF = caixa(wCam - 0.016 * s, hCam - 0.014 * s, 0.0045 * s, 'vidro');
  vidroF.position.set(0, yCam + hCam / 2, dCam / 2 + zPrato);
  vidroF.userData.ignorarRaio = true;
  chassiTilt.add(vidroF);

  // Portas laterais correndo em trilhos paralelos internos (x = ±(wCam/2 - 0.0095*s)) com puxadores fixados por 2 pinos cromados!
  const portas = {};
  for (const [lado, sx] of [['esq', -1], ['dir', 1]]) {
    const pg = new THREE.Group();
    pg.position.set(sx * (wCam / 2 - 0.0095 * s), yCam + hCam / 2, zPrato);
    const vLat = caixa(0.0045 * s, hCam - 0.018 * s, dCam - 0.018 * s, 'vidro');
    pg.add(vLat);
    const trilho = caixa(0.007 * s, 0.008 * s, dCam - 0.018 * s, 'inoxEscuro');
    trilho.position.y = (hCam - 0.018 * s) / 2 + 0.001 * s;
    pg.add(trilho);
    const pux = cilindro(0.0052 * s, 0.0052 * s, 0.072 * s, 'inox', null, 12);
    pux.position.set(sx * 0.016 * s, 0, 0.055 * s);
    pg.add(pux);
    for (const py of [-0.024 * s, 0.024 * s]) {
      const pinoPux = cilindro(0.0028 * s, 0.0028 * s, 0.015 * s, 'inoxEscuro', null, 8);
      pinoPux.rotation.z = Math.PI / 2;
      pinoPux.position.set(sx * 0.008 * s, py, 0.055 * s);
      pg.add(pinoPux);
    }
    chassiTilt.add(pg);
    portas[lado] = pg;
  }

  // 4) Prato circular de inox emergindo do POÇO CIRCULAR REAL pela haste da célula de carga + compressão elástica!
  const pratoG = new THREE.Group();
  const yPratoBase = yCam + 0.012 * s;
  pratoG.position.set(0, yPratoBase, zPrato);
  chassiTilt.add(pratoG);
  const hastePrato = cilindro(0.012 * s, 0.014 * s, 0.03 * s, 'inoxEscuro', null, 14);
  hastePrato.position.y = -0.015 * s;
  pratoG.add(hastePrato);
  const prato = cilindro(0.058 * s, 0.056 * s, 0.008 * s, 'inox', null, 30);
  pratoG.add(prato);
  const rebPrato = malha(new THREE.TorusGeometry(0.057 * s, 0.0025 * s, 8, 28), 'inoxEscovado');
  rebPrato.rotation.x = Math.PI / 2;
  rebPrato.position.y = 0.004 * s;
  pratoG.add(rebPrato);

  let zEsq = zPrato, zDir = zPrato, zTop = zPrato, yPrato = yPratoBase;
  let pesSuave = { fl: 0.5, fr: 0.5, rl: 0.5, rr: 0.5 };

  aoAtualizar(g, (anim) => {
    tempoAnim = anim?.t ?? 0;
    const k = anim?.frameFixo != null ? 1 : Math.min(1, (anim?.dt ?? 0.016) * 10);

    // 1) Atualiza os 4 pés reguláveis, rotação da roda recartilhada, inclinação real do chassi e posição da bolha traseira!
    const alvoPes = lerPes();
    for (const kk of ['fl', 'fr', 'rl', 'rr']) {
      pesSuave[kk] += (alvoPes[kk] - pesSuave[kk]) * k;
    }
    const hFL = pesSuave.fl * maxExt;
    const hFR = pesSuave.fr * maxExt;
    const hRL = pesSuave.rl * maxExt;
    const hRR = pesSuave.rr * maxExt;
    const hAvg = (hFL + hFR + hRL + hRR) * 0.25;

    // Inclinação física a partir da diferença de altura entre esquerda/direita (roll Z) e frente/traseira (pitch X)
    const dX = ((hFR + hRR) * 0.5) - ((hFL + hRL) * 0.5);
    const dZ = ((hRL + hRR) * 0.5) - ((hFL + hFR) * 0.5);
    rollAtual = Math.atan2(dX, xPe * 2);
    pitchAtual = Math.atan2(dZ, zPe * 2);
    chassiTilt.position.y = 0.004 * s + hAvg;
    chassiTilt.rotation.set(pitchAtual, 0, rollAtual);

    // Gira a roda recartilhada e ajusta a haste roscada EXATAMENTE entre a sapata (0.007*s) e o alojamento sob chassiTilt!
    for (const po of Object.values(pesObjs)) {
      const f = pesSuave[po.key];
      const yAloj = chassiTilt.position.y + 0.018 * s + po.px * Math.sin(rollAtual) - po.pz * Math.sin(pitchAtual);
      const yBaseP = 0.007 * s;
      const lenRosca = Math.max(0.008 * s, yAloj - yBaseP + 0.004 * s);
      po.roda.position.y = yBaseP + Math.min(lenRosca * 0.45, 0.004 * s + f * maxExt * 0.45);
      po.roda.rotation.y = f * TAU * 2.5;
      po.rosca.scale.y = lenRosca;
      po.rosca.position.y = yBaseP + lenRosca * 0.5;
    }

    // Bolha de ar do nível traseiro desloca-se para o lado MAIS ALTO da balança (física real de nível de bolha!)
    const maxDesl = 0.0095 * s;
    const bx = Math.max(-maxDesl, Math.min(maxDesl, Math.sin(rollAtual) * 0.22 * s));
    const bz = Math.max(-maxDesl, Math.min(maxDesl, -Math.sin(pitchAtual) * 0.22 * s));
    const rB = Math.hypot(bx, bz);
    if (rB > maxDesl) {
      nivBolha.position.x = (bx / rB) * maxDesl;
      nivBolha.position.z = (bz / rB) * maxDesl;
    } else {
      nivBolha.position.x = bx;
      nivBolha.position.z = bz;
    }
    const desn = estaDesnivelada();
    nivLiqMat.color.setHex(desn ? 0xfacc15 : 0x4ade80);
    nivLiqMat.emissive.setHex(desn ? 0xd97706 : 0x16a34a);

    // 2) Portas deslizantes e compressão elástica do prato (curso limpo sem atravessar a coluna traseira!)
    const alvoEsq = (getPortaEsq() ? -0.155 : zPrato / s) * s;
    const alvoDir = (getPortaDir() ? -0.155 : zPrato / s) * s;
    const alvoTop = (getPortaTopo() ? -0.155 : zPrato / s) * s;
    zEsq += (alvoEsq - zEsq) * k;
    zDir += (alvoDir - zDir) * k;
    zTop += (alvoTop - zTop) * k;
    portas.esq.position.z = zEsq;
    portas.dir.position.z = zDir;
    portaTopo.position.z = zTop;
    const mCur = getLeitura ? Math.abs(getLeitura(tempoAnim).valor || 0) : Math.abs(getMassa() || 0);
    const afunda = Math.min(0.0032 * s, mCur * 0.00009 * s);
    yPrato += (yPratoBase - afunda - yPrato) * k;
    pratoG.position.y = yPrato;
  });

  g.userData.pratoY = 0.011 * s + yCam + 0.016 * s;
  g.userData.pratoZ = zPrato;
  g.userData.partes = {
    prato: pratoG,
    portaEsq: portas.esq,
    portaDir: portas.dir,
    portaTopo,
    btTara,
    btPesar,
    btCalc,
    lcd,
    nivelBolha: nivelG,
    peFL: pesObjs.peFL.grp,
    peFR: pesObjs.peFR.grp,
    peRL: pesObjs.peRL.grp,
    peRR: pesObjs.peRR.grp,
  };
  return g;
}

/** pHmetro de bancada refinado (SiMoEns Fae + console em cunha EXTRUDADO contínuo sem caixas recortadas,
 *  soquetes BNC/ATC traseiros rebaixados, coluna inox com trilho, e CABEÇOTE PORTA-ELETRODO COM 2 FUROS CIRCULARES REAIS!). */
export function phmetroBancada({
  escala = 1,
  getDisplay = () => 'pH 7.00',
  getStatus = null,
  getCal = null,
  nome = 'pHmetro de bancada',
} = {}) {
  const g = grupo(nome);
  const s = escala;

  // 1) 4 pés antiderrapantes + carcaça ergonômica em cunha CONTÍNUA (ExtrudeGeometry lateral suave!)
  for (const x of [-0.1 * s, 0.1 * s]) for (const z of [-0.095 * s, 0.095 * s]) {
    const pe = cilindro(0.012 * s, 0.014 * s, 0.008 * s, 'borracha', null, 10);
    pe.position.set(x, 0.004 * s, z); g.add(pe);
  }
  // Perfil lateral (Z-Y) extrudado ao longo de X: frente baixa (y=0.042) subindo em rampa suave até traseira alta (y=0.132)
  const wC = 0.244 * s;
  const shpPh = new THREE.Shape();
  shpPh.moveTo(-0.115 * s, 0.008 * s); // trás-base
  shpPh.lineTo(0.118 * s, 0.008 * s);  // frente-base
  shpPh.lineTo(0.118 * s, 0.042 * s);  // frente-topo baixo
  shpPh.lineTo(-0.072 * s, 0.134 * s); // topo inclinado do visor
  shpPh.lineTo(-0.115 * s, 0.134 * s); // platô traseiro
  shpPh.closePath();
  const geoC = new THREE.ExtrudeGeometry(shpPh, { depth: wC, bevelEnabled: true, bevelThickness: 0.005 * s, bevelSize: 0.004 * s, bevelSegments: 2 });
  geoC.rotateY(-Math.PI / 2); // shape +x -> +world z; extrusão +z -> -world x
  const corpoC = malha(geoC, 'plastico', 0xf4f7fa);
  corpoC.position.x = wC / 2;
  g.add(corpoC);

  // Friso azul científico inferior + protetores laterais emborrachados + painel frontal azul-petróleo alinhado exatamente à rampa!
  const angRampa = Math.atan2(0.134 - 0.042, 0.118 - (-0.072)); // 0.451 rad (~25.8°)
  const friso = caixa(wC + 0.008 * s, 0.01 * s, 0.236 * s, 'plasticoAzul', 0x1d4ed8);
  friso.position.set(0, 0.014 * s, 0.001 * s);
  g.add(friso);
  for (const sx of [-1, 1]) {
    const bumper = caixa(0.008 * s, 0.036 * s, 0.195 * s, 'borracha');
    bumper.position.set(sx * (wC / 2 + 0.005 * s), 0.032 * s, 0.002 * s);
    g.add(bumper);
  }
  // Aletas de ventilação traseiras
  for (let k = 0; k < 4; k++) {
    const fenda = caixa(0.082 * s, 0.004 * s, 0.004 * s, 'plasticoEscuro', 0x334155);
    fenda.position.set(-0.042 * s, (0.045 + k * 0.016) * s, -0.116 * s);
    g.add(fenda);
  }

  const faceG = new THREE.Group();
  faceG.position.set(0, 0.091 * s, 0.024 * s);
  faceG.rotation.x = -(Math.PI / 2 - angRampa);
  g.add(faceG);
  // Painel azul-ardósia refinado + faixa superior de identificação + moldura escura rebaixada + LCD hi-DPI (pH, mV, slope, ATC)
  faceG.add(caixa(0.214 * s, 0.175 * s, 0.008 * s, 'plasticoAzul', 0x476f84));
  const barraMarca = caixa(0.206 * s, 0.016 * s, 0.009 * s, 'plasticoEscuro', 0x0f172a);
  barraMarca.position.set(0, 0.08 * s, 0.003 * s);
  faceG.add(barraMarca);
  const moldLcd = caixa(0.196 * s, 0.094 * s, 0.01 * s, 'plasticoEscuro', 0x0b1220);
  moldLcd.position.set(0, 0.024 * s, 0.005 * s);
  faceG.add(moldLcd);
  const disp = visorTexto({
    w: 0.184 * s,
    h: 0.082 * s,
    px: 400,
    fundo: '#081f2a',
    cor: '#7af5cc',
    linhas: () => {
      const val = getDisplay();
      const st = getStatus?.();
      const cal = getCal?.();
      const mPh = /(-?\d+[.,]\d+)/.exec(String(val));
      const phNum = mPh ? parseFloat(mPh[1].replace(',', '.')) : null;
      const mvTxt = phNum != null && Number.isFinite(phNum) ? `${((7 - phNum) * 59.16 >= 0 ? '+' : '')}${((7 - phNum) * 59.16).toFixed(1)} mV` : '0.0 mV';
      const tags = `${cal?.p7 ? '●pH7' : '○pH7'} ${cal?.p4 ? '●pH4' : '○pH4'} · ${mvTxt}`;
      return [
        { t: val, big: true },
        { t: st || 'ATC 25.0 °C · SLOPE 99.4%', cor: '#a7f3d0' },
        { t: tags, cor: '#7dd3fc' },
      ];
    },
  });
  disp.position.set(0, 0.024 * s, 0.0115 * s);
  faceG.add(disp);

  const led7 = esfera(0.0052 * s, 'ledOff');
  led7.position.set(-0.078 * s, 0.08 * s, 0.009 * s);
  faceG.add(led7);
  const led4 = esfera(0.0052 * s, 'ledOff');
  led4.position.set(-0.056 * s, 0.08 * s, 0.009 * s);
  faceG.add(led4);
  const ledPwr = esfera(0.0044 * s, 'led');
  ledPwr.position.set(0.082 * s, 0.08 * s, 0.009 * s);
  faceG.add(ledPwr);

  // 4 teclas táteis rente à face inclinada (subgrupo rotacionado para que recuo em 'y' pressione perpendicularmente!)
  const btsPhG = new THREE.Group();
  btsPhG.position.set(0, -0.054 * s, 0.008 * s);
  btsPhG.rotation.x = Math.PI / 2;
  faceG.add(btsPhG);
  const defsBt = [['btOn', 'ON', '#1d58c8'], ['btCal', 'CAL', '#15803d'], ['btLer', 'LER', '#c2410c'], ['btEsp', '+10s', '#475569']];
  const bts = {};
  defsBt.forEach(([k, txt, cor], i) => {
    const bt = botao3d({ w: 0.044 * s, h: 0.011 * s, d: 0.026 * s, texto: txt, fundo: cor });
    bt.position.set((-0.075 + i * 0.05) * s, 0, 0);
    btsPhG.add(bt);
    bts[k] = bt;
  });

  // 2 Conectores traseiros REBAIXADOS COM FUROS REAIS + plugues encaixados (BNC coaxial + entrada ATC)
  for (const [bx, corAro] of [[0.065 * s, 'inox'], [0.025 * s, 'latao']]) {
    const aro = malha(new THREE.TorusGeometry(0.0085 * s, 0.0028 * s, 8, 16), corAro);
    aro.position.set(bx, 0.072 * s, -0.118 * s);
    g.add(aro);
    const furo = cilindro(0.006 * s, 0.006 * s, 0.012 * s, 'plasticoEscuro', 0x0b1220, 12);
    furo.rotation.x = Math.PI / 2;
    furo.position.set(bx, 0.072 * s, -0.115 * s);
    g.add(furo);
    const plug = cilindro(0.0065 * s, 0.0055 * s, 0.02 * s, 'borracha', null, 12);
    plug.rotation.x = Math.PI / 2;
    plug.position.set(bx, 0.072 * s, -0.128 * s);
    g.add(plug);
  }

  // 2) Coluna vertical com base ponderada + presilha de cabos + braço telescópico + CABEÇOTE COM 2 FUROS CIRCULARES REAIS!
  const rodX = 0.148 * s, rodZ = -0.05 * s;
  const baseHaste = caixa(0.058 * s, 0.022 * s, 0.098 * s, 'plasticoEscuro', 0x1e293b);
  baseHaste.position.set(rodX, 0.011 * s, rodZ + 0.02 * s);
  g.add(baseHaste);
  const suporte = cilindro(0.0085 * s, 0.0095 * s, 0.45 * s, 'inox', null, 14);
  suporte.position.set(rodX, 0.232 * s, rodZ);
  g.add(suporte);
  const presilhaCabo = cilindro(0.013 * s, 0.013 * s, 0.014 * s, 'plasticoEscuro', 0x0f172a, 14);
  presilhaCabo.position.set(rodX, 0.26 * s, rodZ);
  g.add(presilhaCabo);
  const tampaHaste = esfera(0.01 * s, 'plasticoEscuro');
  tampaHaste.position.set(rodX, 0.457 * s, rodZ);
  g.add(tampaHaste);

  // Cabos duplos (BNC preto + ATC cinza) ligando os plugues traseiros à coluna guia
  const curvaBnc = new THREE.CatmullRomCurve3([
    V(0.065 * s, 0.072 * s, -0.135 * s),
    V(0.105 * s, 0.14 * s, -0.165 * s),
    V(rodX + 0.006 * s, 0.26 * s, rodZ - 0.016 * s),
    V(rodX + 0.004 * s, 0.365 * s, rodZ - 0.005 * s),
  ]);
  g.add(malha(new THREE.TubeGeometry(curvaBnc, 22, 0.003 * s, 8, false), 'borracha'));
  const curvaAtc = new THREE.CatmullRomCurve3([
    V(0.025 * s, 0.072 * s, -0.135 * s),
    V(0.078 * s, 0.125 * s, -0.172 * s),
    V(rodX - 0.006 * s, 0.26 * s, rodZ - 0.018 * s),
    V(rodX - 0.004 * s, 0.362 * s, rodZ - 0.006 * s),
  ]);
  g.add(malha(new THREE.TubeGeometry(curvaAtc, 22, 0.0022 * s, 8, false), 'plasticoEscuro', 0x475569));

  const colarHaste = new THREE.Group();
  colarHaste.position.set(rodX, 0.36 * s, rodZ);
  g.add(colarHaste);
  colarHaste.add(cilindro(0.017 * s, 0.017 * s, 0.038 * s, 'plasticoEscuro', null, 14));
  const parafJ = cilindro(0.0065 * s, 0.0065 * s, 0.024 * s, 'latao', null, 10);
  parafJ.rotation.x = Math.PI / 2;
  parafJ.position.set(0, 0, -0.019 * s);
  colarHaste.add(parafJ);

  const bracoPivo = new THREE.Group();
  colarHaste.add(bracoPivo);
  const lanca = caixa(0.014 * s, 0.014 * s, 1, 'inox');
  bracoPivo.add(lanca);
  const cabecote = new THREE.Group();
  cabecote.position.set(0, 0, 0.16 * s);
  bracoPivo.add(cabecote);

  // Cabeçote porta-eletrodo EXTRUDADO COM 2 FUROS REAIS (Ø 19 mm para eletrodo pH + Ø 10 mm para sonda ATC!)
  const shpClipe = new THREE.Shape();
  const cw = 0.058 * s, cd = 0.036 * s, cr = 0.008 * s;
  shpClipe.moveTo(-cw / 2 + cr, -cd / 2);
  shpClipe.lineTo(cw / 2 - cr, -cd / 2);
  shpClipe.quadraticCurveTo(cw / 2, -cd / 2, cw / 2, -cd / 2 + cr);
  shpClipe.lineTo(cw / 2, cd / 2 - cr);
  shpClipe.quadraticCurveTo(cw / 2, cd / 2, cw / 2 - cr, cd / 2);
  shpClipe.lineTo(-cw / 2 + cr, cd / 2);
  shpClipe.quadraticCurveTo(-cw / 2, cd / 2, -cw / 2, cd / 2 - cr);
  shpClipe.lineTo(-cw / 2, -cd / 2 + cr);
  shpClipe.quadraticCurveTo(-cw / 2, -cd / 2, -cw / 2 + cr, -cd / 2);
  const fEl = new THREE.Path(); fEl.absarc(-0.01 * s, 0, 0.0096 * s, 0, TAU, true); shpClipe.holes.push(fEl);
  const fAtc = new THREE.Path(); fAtc.absarc(0.015 * s, 0, 0.0052 * s, 0, TAU, true); shpClipe.holes.push(fAtc);
  const geoClipe = new THREE.ExtrudeGeometry(shpClipe, { depth: 0.022 * s, bevelEnabled: true, bevelThickness: 0.002 * s, bevelSize: 0.002 * s, bevelSegments: 2, curveSegments: 18 });
  geoClipe.rotateX(-Math.PI / 2);
  const clipe = malha(geoClipe, 'plasticoAzul', 0x1d4ed8);
  clipe.position.y = -0.011 * s;
  cabecote.add(clipe);

  // Eletrodo combinado de vidro borossilicato (solução KCl interna, bobina espiral Ag/AgCl, tampa de recarga, junção cerâmica, bulbo azul e gaiola protetora!)
  const eletrodo = malha(new THREE.CylinderGeometry(0.0086 * s, 0.0086 * s, 0.19 * s, 20, 1, true), 'vidro');
  eletrodo.position.set(-0.01 * s, -0.07 * s, 0);
  cabecote.add(eletrodo);
  const kclInt = cilindro(0.0072 * s, 0.0072 * s, 0.145 * s, 'liquido', 0xdbf4ff, 14);
  kclInt.position.set(-0.01 * s, -0.085 * s, 0);
  cabecote.add(kclInt);
  // Espiral interna de referência Ag/AgCl
  const ptsEspAg = [];
  for (let i = 0; i <= 32; i++) {
    const f = i / 32;
    const ang = f * TAU * 5.5;
    ptsEspAg.push(V((-0.01 + Math.cos(ang) * 0.0028) * s, (-0.015 - f * 0.135) * s, Math.sin(ang) * 0.0028 * s));
  }
  cabecote.add(malha(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsEspAg), 36, 0.0009 * s, 6, false), 'inox'));
  // Orifício lateral de recarga de KCl 3M com tampão azul-celeste
  const portaKcl = cilindro(0.0024 * s, 0.0024 * s, 0.006 * s, 'plasticoAzul', 0x38bdf8, 10);
  portaKcl.rotation.z = Math.PI / 2;
  portaKcl.position.set(-0.019 * s, -0.025 * s, 0);
  cabecote.add(portaKcl);
  const juncaoCer = esfera(0.0022 * s, 'ceramica', 0xfef3c7);
  juncaoCer.position.set(-0.01 * s, -0.148 * s, 0.0085 * s);
  cabecote.add(juncaoCer);
  const tampaEl = cilindro(0.0115 * s, 0.0115 * s, 0.032 * s, 'plasticoAzul', 0x1d4ed8, 14);
  tampaEl.position.set(-0.01 * s, 0.032 * s, 0);
  cabecote.add(tampaEl);
  const botaEl = cilindro(0.004 * s, 0.006 * s, 0.016 * s, 'borracha', null, 10);
  botaEl.position.set(-0.01 * s, 0.055 * s, 0);
  cabecote.add(botaEl);
  // Gaiola protetora fenestrada azul em torno do bulbo sensível de vidro
  const colarProt = malha(new THREE.TorusGeometry(0.0096 * s, 0.0018 * s, 8, 18), 'plasticoAzul', 0x1d4ed8);
  colarProt.rotation.x = Math.PI / 2;
  colarProt.position.set(-0.01 * s, -0.156 * s, 0);
  cabecote.add(colarProt);
  const anelProtInf = malha(new THREE.TorusGeometry(0.0096 * s, 0.0016 * s, 8, 18), 'plasticoAzul', 0x1d4ed8);
  anelProtInf.rotation.x = Math.PI / 2;
  anelProtInf.position.set(-0.01 * s, -0.181 * s, 0);
  cabecote.add(anelProtInf);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU + Math.PI / 4;
    const hasteP = cilindro(0.0013 * s, 0.0013 * s, 0.026 * s, 'plasticoAzul', 0x1d4ed8, 6);
    hasteP.position.set((-0.01 + Math.cos(a) * 0.0096) * s, -0.1685 * s, Math.sin(a) * 0.0096 * s);
    cabecote.add(hasteP);
  }
  const bulboPh = esfera(0.0092 * s, 'vidro', 0x38bdf8);
  bulboPh.position.set(-0.01 * s, -0.169 * s, 0);
  cabecote.add(bulboPh);
  const atc = cilindro(0.0042 * s, 0.0042 * s, 0.17 * s, 'inox', null, 12);
  atc.position.set(0.015 * s, -0.065 * s, 0);
  cabecote.add(atc);
  const pontaAtc = esfera(0.0042 * s, 'inox');
  pontaAtc.position.set(0.015 * s, -0.15 * s, 0);
  cabecote.add(pontaAtc);
  const tampaAtc = cilindro(0.0068 * s, 0.0068 * s, 0.022 * s, 'plasticoEscuro', null, 12);
  tampaAtc.position.set(0.015 * s, 0.028 * s, 0);
  cabecote.add(tampaAtc);
  // Alças flexíveis conectando o topo do eletrodo e da sonda ATC ao cabeçote
  cabecote.add(malha(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
    V(-0.01 * s, 0.062 * s, 0), V(-0.012 * s, 0.088 * s, -0.026 * s), V(0, 0.024 * s, -0.062 * s),
  ]), 14, 0.0024 * s, 7, false), 'borracha'));
  cabecote.add(malha(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
    V(0.015 * s, 0.04 * s, 0), V(0.016 * s, 0.068 * s, -0.026 * s), V(0.004 * s, 0.02 * s, -0.062 * s),
  ]), 14, 0.0018 * s, 7, false), 'plasticoEscuro', 0x475569));

  const atualizarBraco = (alvoX, alvoZ, alvoY) => {
    colarHaste.position.y = alvoY;
    const dx = alvoX - rodX;
    const dz = alvoZ - rodZ;
    const dist = Math.max(0.08 * s, Math.hypot(dx, dz));
    const yaw = Math.atan2(dx, dz);
    bracoPivo.rotation.y = yaw;
    lanca.scale.z = dist;
    lanca.position.z = dist / 2;
    cabecote.position.z = dist;
    cabecote.rotation.y = -yaw;
  };
  atualizarBraco(0.148 * s, 0.11 * s, 0.36 * s);

  aoAtualizar(g, () => {
    if (!getCal) return;
    const c = getCal();
    led7.material = material(c?.p7 ? 'led' : 'ledOff');
    led7.userData.matKey = c?.p7 ? 'led' : 'ledOff';
    led4.material = material(c?.p4 ? 'led' : 'ledOff');
    led4.userData.matKey = c?.p4 ? 'led' : 'ledOff';
  });

  g.userData.braco = cabecote;
  g.userData.atualizarBraco = atualizarBraco;
  g.userData.partes = { ...bts, braco: cabecote, lcd: disp };
  return g;
}

/** Refratômetro Digital de Bancada estilo Anton Paar Abbemat 3201:
 *  chassi em cunha branco/azul-marinho com friso vermelho, poço de amostra cônico inox VERDADEIRAMENTE OCO com prisma de safira,
 *  tampa basculante T-Check em alumínio escovado e painel touchscreen preto inclinado com leitura nD / °Brix / SG e Peltier 20,00 °C! */
export function refratometroBancada({
  escala = 1,
  getBrix = () => 14.2,
  getModo = () => 'brix', // 'nD' | 'brix' | 'sg'
  getTampaAberta = () => false,
  getTemAmostra = () => true,
  getCorAmostra = () => 0xd9a848,
  getTemp = () => 20.0,
  getMedindo = () => false,
  nome = 'Refratômetro Digital de Bancada (Abbemat 3201)',
} = {}) {
  const g = grupo(nome);
  const s = escala;

  // 1) 4 pés emborrachados antiderrapantes
  for (const fx of [-0.088 * s, 0.088 * s]) for (const fz of [-0.112 * s, 0.112 * s]) {
    const pe = cilindro(0.013 * s, 0.015 * s, 0.01 * s, 'borracha', 0x111827, 14);
    pe.position.set(fx, 0.005 * s, fz);
    g.add(pe);
  }

  // 2) Subchassi inferior azul-ardósia escuro (#2c3a4f) em perfil lateral contínuo
  const wBody = 0.22 * s;
  const shpBase = new THREE.Shape();
  shpBase.moveTo(-0.14 * s, 0.009 * s);
  shpBase.lineTo(0.132 * s, 0.009 * s);
  shpBase.lineTo(0.144 * s, 0.028 * s);
  shpBase.lineTo(0.082 * s, 0.068 * s);
  shpBase.lineTo(-0.135 * s, 0.1 * s);
  shpBase.lineTo(-0.142 * s, 0.088 * s);
  shpBase.closePath();
  const geoBase = new THREE.ExtrudeGeometry(shpBase, { depth: wBody - 0.008 * s, bevelEnabled: true, bevelThickness: 0.003 * s, bevelSize: 0.003 * s, bevelSegments: 2 });
  geoBase.rotateY(-Math.PI / 2);
  const corpoInf = malha(geoBase, 'plasticoEscuro', 0x2c3a4f);
  corpoInf.position.x = (wBody - 0.008 * s) / 2;
  g.add(corpoInf);

  // 3) Carena superior branca-laboratório (#eef2f6) esculpida + friso vermelho Anton Paar nas laterais e frente!
  const shpSup = new THREE.Shape();
  shpSup.moveTo(-0.142 * s, 0.095 * s);  // trás-baixo
  shpSup.lineTo(0.005 * s, 0.072 * s);   // transição lateral
  shpSup.lineTo(0.145 * s, 0.028 * s);   // frente-baixo
  shpSup.lineTo(0.148 * s, 0.044 * s);   // queixo frontal
  shpSup.lineTo(0.018 * s, 0.126 * s);   // topo da rampa do touchscreen (~33°)
  shpSup.lineTo(-0.128 * s, 0.132 * s);  // mesa superior traseira
  shpSup.lineTo(-0.142 * s, 0.114 * s);
  shpSup.closePath();
  const geoSup = new THREE.ExtrudeGeometry(shpSup, { depth: wBody, bevelEnabled: true, bevelThickness: 0.005 * s, bevelSize: 0.004 * s, bevelSegments: 2 });
  geoSup.rotateY(-Math.PI / 2);
  const corpoSup = malha(geoSup, 'plastico', 0xeef2f6);
  corpoSup.position.x = wBody / 2;
  g.add(corpoSup);

  // Friso vermelho característico (Abbemat 3201) na base frontal e nos flancos
  const frisoFr = caixa(wBody * 0.86, 0.0035 * s, 0.004 * s, 'plasticoVermelho', 0xb91c1c);
  frisoFr.position.set(0, 0.047 * s, 0.147 * s);
  g.add(frisoFr);
  for (const sx of [-1, 1]) {
    const frisoLat = caixa(0.0035 * s, 0.0045 * s, 0.255 * s, 'plasticoVermelho', 0xb91c1c);
    frisoLat.position.set(sx * (wBody / 2 + 0.0028 * s), 0.088 * s, -0.015 * s);
    frisoLat.rotation.x = 0.23;
    g.add(frisoLat);
  }

  // 4) MESA DE AMOSTRA INOX NO TOPO DIREITO COM POÇO CÔNICO VERDADEIRAMENTE OCO + PRISMA DE SAFIRA + TAMPA T-CHECK!
  const deckX = 0.036 * s, deckY = 0.131 * s, deckZ = -0.062 * s;
  // Placa inox vazada com furo circular de 28 mm para o poço cônico!
  const shpDeck = new THREE.Shape();
  const dw = 0.095 * s, dd = 0.108 * s;
  shpDeck.moveTo(-dw / 2, -dd / 2);
  shpDeck.lineTo(dw / 2, -dd / 2);
  shpDeck.lineTo(dw / 2, dd / 2);
  shpDeck.lineTo(-dw / 2, dd / 2);
  shpDeck.closePath();
  const holeWell = new THREE.Path();
  holeWell.absarc(0, 0.004 * s, 0.022 * s, 0, TAU, true);
  shpDeck.holes.push(holeWell);
  const geoDeck = new THREE.ExtrudeGeometry(shpDeck, { depth: 0.006 * s, bevelEnabled: true, bevelThickness: 0.0012 * s, bevelSize: 0.0012 * s, bevelSegments: 2, curveSegments: 24 });
  geoDeck.rotateX(Math.PI / 2);
  const deckInox = malha(geoDeck, 'inoxEscovado');
  deckInox.position.set(deckX, deckY + 0.006 * s, deckZ);
  g.add(deckInox);

  // Poço cônico inox escovado REAL (LatheGeometry oco afunilando até o prisma de safira no fundo!)
  const wellG = new THREE.Group();
  wellG.position.set(deckX, deckY + 0.005 * s, deckZ + 0.004 * s);
  g.add(wellG);
  const perfilPoco = [
    [0.022 * s, 0],
    [0.015 * s, -0.006 * s],
    [0.009 * s, -0.013 * s],
    [0.007 * s, -0.014 * s],
  ];
  const pocoM = torno(perfilPoco, 'inox', null, 28);
  pocoM.material = pocoM.material.clone();
  pocoM.material.side = THREE.DoubleSide;
  wellG.add(pocoM);
  // Janela óptica de safira escura polida no fundo do poço
  const safira = cilindro(0.0072 * s, 0.0072 * s, 0.002 * s, 'vidro', 0x1e3a5f, 20);
  safira.position.y = -0.0132 * s;
  wellG.add(safira);
  // Gota/poça líquida brilhante dentro do poço cônico quando há amostra!
  const gotaWell = cilindro(0.0125 * s, 0.0078 * s, 0.0055 * s, 'liquido', getCorAmostra(), 22);
  gotaWell.position.y = -0.0095 * s;
  wellG.add(gotaWell);

  // Tampa protetora articulada estilo T-Check / Abbemat em alumínio anodizado (abre suavemente para trás!)
  const tampaPiv = new THREE.Group();
  tampaPiv.position.set(deckX, deckY + 0.008 * s, deckZ - dd / 2 + 0.006 * s);
  g.add(tampaPiv);
  const dobrBench = cilindro(0.0045 * s, 0.0045 * s, 0.056 * s, 'inoxEscuro', null, 12);
  dobrBench.rotation.z = Math.PI / 2;
  tampaPiv.add(dobrBench);
  const capaBench = caixa(0.078 * s, 0.016 * s, 0.088 * s, 'aluminio', 0xd6dde6);
  capaBench.position.set(0, 0.009 * s, 0.048 * s);
  tampaPiv.add(capaBench);
  const faixaVermT = caixa(0.052 * s, 0.005 * s, 0.003 * s, 'plasticoVermelho', 0xb91c1c);
  faixaVermT.position.set(0, 0.008 * s, 0.0925 * s);
  tampaPiv.add(faixaVermT);
  const puxadorT = caixa(0.028 * s, 0.007 * s, 0.014 * s, 'plasticoEscuro', 0x1e293b);
  puxadorT.position.set(0, 0.019 * s, 0.072 * s);
  tampaPiv.add(puxadorT);

  // 5) PAINEL TOUCHSCREEN PRETO INCLINADO NA FACE FRONTAL (estilo Abbemat 3201: dígitos brancos grandes + 4 teclas táteis!)
  const angSlope = Math.atan2(0.126 - 0.044, 0.148 - 0.018); // ~32.2°
  const faceG = new THREE.Group();
  faceG.position.set(0, 0.087 * s, 0.085 * s);
  faceG.rotation.x = -(Math.PI / 2 - angSlope);
  g.add(faceG);

  // Moldura de vidro preto brilhante do painel touchscreen
  const vidroPainel = caixa(0.184 * s, 0.118 * s, 0.006 * s, 'plasticoEscuro', 0x05080d);
  faceG.add(vidroPainel);

  const calcLeitura = () => {
    const brix = Math.max(0, Math.min(85, Number(getBrix() ?? 0)));
    // Conversão ICUMSA aproximada °Brix ↔ Índice de Refração nD20 e SG
    const nD = 1.33299 + 0.001428 * brix + 0.0000058 * brix * brix;
    const sg = 1 + (brix / (258.6 - (brix / 258.2) * 227.1));
    const modo = getModo?.() || 'brix';
    if (!getTemAmostra()) return { pri: '---.---', uni: 'SEM AMOSTRA', sec: `Peltier ${getTemp().toFixed(2)} °C` };
    if (modo === 'nD') return { pri: `${nD.toFixed(4)}`, uni: 'nD', sec: `${brix.toFixed(2)} %Brix · ${getTemp().toFixed(2)} °C` };
    if (modo === 'sg') return { pri: `${sg.toFixed(4)}`, uni: 'SG 20/20', sec: `${brix.toFixed(2)} %Brix · ${nD.toFixed(4)} nD` };
    return { pri: `${brix.toFixed(2)}`, uni: '% Brix', sec: `${nD.toFixed(4)} nD · ${getTemp().toFixed(2)} °C` };
  };

  const lcd = visorTexto({
    w: 0.17 * s,
    h: 0.064 * s,
    px: 400,
    fundo: '#060a10',
    cor: '#ffffff',
    tituloCor: '#f8fafc',
    linhas: () => {
      const L = calcLeitura();
      const med = !!getMedindo();
      return [
        { t: med ? 'MEDINDO...' : `${L.pri} ${L.uni}`, big: true, cor: med ? '#38bdf8' : '#ffffff' },
        { t: `Abbemat 3201 · ${L.sec}`, cor: '#94a3b8' },
      ];
    },
  });
  lcd.position.set(0, 0.019 * s, 0.004 * s);
  faceG.add(lcd);

  // 4 botões touch clicáveis abaixo do visor (START destacado em branco como na foto do Abbemat!)
  const btsG = new THREE.Group();
  btsG.position.set(0, -0.036 * s, 0.004 * s);
  btsG.rotation.x = Math.PI / 2;
  faceG.add(btsG);
  const bts = {};
  [
    ['btStart', 'START', '#f8fafc', '#0f172a'],
    ['btModo', 'MODO', '#1e293b', '#f8fafc'],
    ['btZero', 'ZERO', '#1e293b', '#f8fafc'],
    ['btTampa', 'TAMPA', '#b91c1c', '#ffffff'],
  ].forEach(([k, txt, fundo, corTxt], i) => {
    const bt = botao3d({ w: 0.038 * s, h: 0.007 * s, d: 0.022 * s, texto: txt, fundo, corTexto: corTxt });
    bt.position.set((-0.063 + i * 0.042) * s, 0, 0);
    btsG.add(bt);
    bts[k] = bt;
  });

  let angT = 0;
  aoAtualizar(g, (anim) => {
    const dt = anim?.dt ?? 0.016;
    const alvoT = getTampaAberta() ? -1.68 : 0;
    angT += (alvoT - angT) * Math.min(1, dt * 10);
    tampaPiv.rotation.x = angT;

    const tem = !!getTemAmostra();
    gotaWell.visible = tem;
    if (tem) {
      const c = getCorAmostra();
      if (gotaWell.userData.cor !== c) {
        gotaWell.material = material('liquido', undefined, c);
        gotaWell.userData.cor = c;
      }
    }
  });

  g.userData.partes = { ...bts, poco: wellG, tampa: tampaPiv, lcd };
  return g;
}
