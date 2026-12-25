// O que os personagens têm nas mãos enquanto trabalham: modelos, qual mão segura e como cada peça acompanha o punho.
import * as THREE from '../../vendor/three.module.js';
import { malha } from '../render/temas.js';
import { fundirPorMaterial } from '../render/refino.js';
import { taca } from './mobilia_loja.js';

const { PI } = Math;
const por = (g, o, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); g.add(o); return o; };
const cx = (w, h, d, chave, cor = null) => malha(new THREE.BoxGeometry(w, h, d), chave, cor);
const ci = (a, b, h, chave, cor = null, n = 14) => malha(new THREE.CylinderGeometry(a, b, h, n), chave, cor);
const giro = (perfil, chave, cor = null, n = 18) => malha(new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), n), chave, cor);
const bola = (r, chave, cor = null) => malha(new THREE.SphereGeometry(r, 10, 8), chave, cor);
function folha(g, x, y, z, tam, giroY, queda, cor) {
  const f = new THREE.PlaneGeometry(tam * .62, tam, 2, 4), p = f.attributes.position;
  for (let i = 0; i < p.count; i++) { const v = p.getY(i) / tam + .5; p.setXYZ(i, p.getX(i) * Math.sin(PI * (.1 + .86 * v)), v * tam, -v * v * tam * .4 + Math.abs(p.getX(i)) * .4); }
  f.computeVertexNormals(); por(g, malha(f, 'folha', cor), x, y, z, queda, giroY, 0).rotation.order = 'YXZ';
}

const MODELOS = {
  pazinha(g) {
    por(g, giro([[0, .07], [.012, .068], [.016, .055], [.013, .03], [.0155, 0], [.0125, -.04], [.014, -.052], [0, -.054]], 'madeira', 0xb98a55));
    por(g, ci(.0145, .0145, .012, 'latao'), 0, -.055, 0); por(g, ci(.006, .007, .06, 'inoxEscuro'), 0, -.088, 0);
    const l = new THREE.CylinderGeometry(.036, .036, .15, 12, 8, true, -1.05, 2.1), p = l.attributes.position;
    for (let i = 0; i < p.count; i++) { const v = .5 - p.getY(i) / .15, k = v < .55 ? 1 : Math.sqrt(Math.max(0, 1 - ((v - .55) / .45) ** 2)); p.setX(i, p.getX(i) * k); }
    l.computeVertexNormals(); const lam = malha(l, 'inox', 0xc8d0d2); lam.material = lam.material.clone(); lam.material.side = THREE.DoubleSide; por(g, lam, 0, -.185, -.026);
  },
  tesoura(g) {
    // Cabos dentro da mão, lâminas para a frente dos dedos (-y)
    for (const s of [-1, 1]) {
      por(g, ci(.0085, .0075, .105, 'plastico', 0xb23a2e), s * .017, .004, 0, 0, 0, s * .17); por(g, bola(.0095, 'plastico', 0xb23a2e), s * .0262, .055, 0);
      por(g, cx(.013, .078, .005, 'inox'), s * .0062, -.082, s * .003, 0, 0, s * .1);
    }
    por(g, ci(.0095, .0095, .016, 'latao'), 0, -.047, 0, PI / 2); por(g, ci(.0045, .0045, .03, 'inoxEscuro'), 0, -.015, 0, 0, 0, PI / 2);
  },
  caixote(g) {
    const W = .40, D = .27, H = .17, n = 3;
    for (let i = 0; i < n; i++) { const y = .024 + i * .058; for (const s of [-1, 1]) { por(g, cx(W, .045, .011, 'madeiraClara', 0xc79c66), 0, y, s * D / 2); por(g, cx(.011, .045, D, 'madeiraClara', 0xc0935c), s * W / 2, y, 0); } }
    for (const a of [-1, 1]) for (const b of [-1, 1]) por(g, cx(.022, H, .022, 'madeira', 0x9c7443), a * (W / 2 - .014), H / 2, b * (D / 2 - .014));
    por(g, cx(W - .02, .01, D - .02, 'madeira', 0x8a6238), 0, .008, 0);
    for (let i = 0; i < 26; i++) { const a = i * 2.4, r = Math.sqrt((i + .5) / 26); por(g, bola(.027 + (i % 3) * .003, 'uvaTinta', [0x4a1c46, 0x5b2350, 0x3b1740][i % 3]), Math.cos(a) * r * .155, .148 + (1 - r) * .035, Math.sin(a) * r * .098); }
    folha(g, .07, .17, .02, .08, .8, .5, 0x4f7c3a); folha(g, -.08, .172, -.03, .07, 3.6, .6, 0x5b8a42);
  },
  pipeta(g) {
    por(g, giro([[0, -.03], [.0085, -.028], [.0105, 0], [.0145, .04], [.0165, .1], [.014, .118], [0, .12]], 'plastico', 0xeef2f4)); por(g, ci(.0055, .0055, .03, 'plastico', 0x2f7fb8), 0, .134, 0); por(g, ci(.0098, .0098, .008, 'plastico', 0x2f7fb8), 0, .15, 0);
    por(g, cx(.007, .045, .02, 'plastico', 0xdfe6ea), 0, .1, .02); por(g, cx(.012, .02, .003, 'plasticoEscuro'), 0, .062, -.0155); por(g, ci(.0072, .0016, .075, 'plastico', 0xbfd7ea), 0, -.066, 0);
  },
  tubo(g) {
    por(g, giro([[0, -.062], [.008, -.059], [.0125, -.05], [.0125, .062], [.0148, .064], [.0148, .067], [.0112, .067], [.0112, -.048], [0, -.056]], 'vidro')); por(g, giro([[0, -.055], [.007, -.053], [.0106, -.046], [.0106, .012], [0, .011]], 'liquido', 0x8f1f3c));
  },
  frasco(g) {
    por(g, giro([[0, 0], [.044, 0], [.048, .004], [.047, .012], [.0185, .082], [.0175, .122], [.0215, .126], [.0215, .129], [.0155, .127], [.0158, .082], [.044, .012], [0, .004]], 'vidro', null, 26)); por(g, giro([[0, .005], [.043, .009], [.0425, .014], [.0275, .052], [0, .052]], 'liquido', 0xa62c4c, 24));
    for (let i = 0; i < 3; i++) por(g, cx(.014, .0014, .001, 'pintura', 0xffffff), 0, .022 + i * .013, -.043 + i * .0052);
  },
  taca(g) { const t = taca(0x6a1b30, 1.12); por(g, t, 0, -.055, 0); },
  garrafa(g) {
    por(g, giro([[0, .012], [.024, .006], [.0365, 0], [.0385, .006], [.0385, .19], [.036, .206], [.022, .226], [.0155, .24], [.0145, .288], [.0172, .29], [.0172, .302], [0, .302]], 'pintura', 0x223b2a, 22), 0, -.13, 0);
    por(g, giro([[.0152, .244], [.0166, .246], [.0166, .282], [.0186, .3], [.0178, .305], [0, .305]], 'pintura', 0x8c2236, 18), 0, -.13, 0); por(g, malha(new THREE.CylinderGeometry(.0392, .0392, .092, 20, 1, true, PI - 1.7, 3.4), 'papel', 0xf0e6cc), 0, -.025, 0);
    por(g, malha(new THREE.CylinderGeometry(.0395, .0395, .012, 20, 1, true, PI - 1.7, 3.4), 'pintura', 0xb08a45), 0, .006, 0);
  },
  prancheta(g) {
    por(g, cx(.235, .32, .009, 'madeiraClara', 0xe0b985)); por(g, cx(.205, .272, .004, 'papel', 0xfbf8ee), 0, -.012, .006); por(g, cx(.09, .026, .014, 'inox'), 0, .142, .008); por(g, cx(.036, .02, .02, 'inoxEscuro'), 0, .158, .008);
    for (let i = 0; i < 7; i++) { por(g, cx(.012, .012, .001, 'pintura', i < 4 ? 0x3f8f58 : 0xc9c4b4), -.08, .083 - i * .029, .0086); por(g, cx(.115 - (i % 3) * .02, .0045, .001, 'pintura', 0x8b8f96), .002 - (i % 3) * .01, .083 - i * .029, .0086); }
  },
  caneta(g) { por(g, ci(.0048, .0048, .11, 'plastico', 0x24446f, 10), 0, -.01, 0); por(g, ci(.0046, .001, .018, 'inox', null, 10), 0, -.074, 0); por(g, cx(.003, .034, .004, 'latao'), 0, .026, .006); },
  muda(g) {
    por(g, giro([[0, -.052], [.02, -.05], [.03, -.03], [.0305, -.004], [.022, .004], [0, .006]], 'pintura', 0x4a3324, 14)); por(g, ci(.0028, .004, .1, 'pintura', 0x5f8a3e, 8), 0, .05, 0);
    for (let i = 0; i < 6; i++) folha(g, 0, .035 + i * .013, 0, .075 - i * .005, i * 2.2, .95 - i * .1, [0x4c8a3c, 0x5f9d48, 0x3f7a35][i % 3]);
  },
  escova(g) {
    por(g, giro([[0, .09], [.011, .087], [.013, .06], [.01, .02], [.013, -.02], [0, -.022]], 'madeira', 0xc79a63)); por(g, cx(.034, .1, .022, 'madeira', 0xc08f57), 0, -.066, 0);
    for (let i = 0; i < 12; i++) por(g, ci(.0045, .0058, .028, 'tecido', i % 2 ? 0xf2ead2 : 0xe2d6b4, 6), ((i % 3) - 1) * .01, -.03 - Math.floor(i / 3) * .024, -.023, PI / 2);
  },
  maquininha(g) {
    por(g, cx(.08, .15, .022, 'plasticoEscuro', 0x24292e)); por(g, cx(.064, .042, .002, 'pintura', 0x9fd6c4), 0, .042, .012); por(g, cx(.05, .004, .002, 'pintura', 0x1f4c42), -.004, .05, .0135); por(g, cx(.032, .004, .002, 'pintura', 0x1f4c42), -.013, .038, .0135);
    for (let i = 0; i < 12; i++) por(g, cx(.014, .009, .005, 'plastico', i === 9 ? 0xc64b3f : i === 11 ? 0x3f9a5c : 0xd9dee2), ((i % 3) - 1) * .021, .004 - Math.floor(i / 3) * .0155, .012);
  },
};

// eixo: 'polegar' = a peça fica de pé quando a palma olha para dentro; 'dedos' = aponta para onde os dedos apontam; 'leitura' = virada para o rosto.
// solta: 0 mantém a peça a prumo, 1 acompanha o punho inteiro.
const PEGADA = {
  pazinha: ['polegar', 1], tesoura: ['dedos', 1], pipeta: ['polegar', .25], tubo: ['polegar', .12], frasco: ['polegar', .22, 0, -.062], taca: ['polegar', .12], garrafa: ['polegar', .4],
  prancheta: ['leitura', 0, 0, .085, -.012], caneta: ['caneta', 1], muda: ['polegar', .1, 0, .02], escova: ['dedos', 1], maquininha: ['leitura', 0, 0, .01, -.01], caixote: ['entre', 0, 0, -.085],
};
const vidro = { plantar: 'muda', estufa: 'muda', campo: 'muda', adega: 'taca', lavar: 'taca', pavilhao: 'taca' };
const metade = (p) => (p < .5 ? 'd' : 'e');
const EM_USO = {
  plantar: () => [['pazinha', 'd']], colher: () => [['tesoura', 'd']], pipetar: () => [['pipeta', 'd'], ['tubo', 'e']],
  erguerCaixa: (c, p) => (p > .2 ? [['caixote', '2']] : null), guardarCaixa: (c, p) => (p < .8 ? [['caixote', '2']] : null), carregarUvas: () => [['caixote', '2']],
  examinar: (c) => [[vidro[c] ?? 'frasco', 'd']], conferir: () => [['prancheta', 'e'], ['caneta', 'd']],
  alinharFrasco: () => [['garrafa', '2']], envasar: (c, p) => (p > .08 ? [['garrafa', metade(p)]] : null), lerRotulo: () => [['garrafa', 'd']],
  lavar: () => [['escova', 'd'], ['garrafa', 'e']], enxaguar: () => [['garrafa', 'd']], pegar: (c, p) => (p > .44 ? [[c === 'estufa' ? 'muda' : 'garrafa', 'd']] : null), atender: () => [['maquininha', 'e']],
};

const pontos = { d: new THREE.Vector3(), e: new THREE.Vector3() }, pega = new THREE.Vector3(), qRaiz = new THREE.Quaternion(), qMao = new THREE.Quaternion(), qPeca = new THREE.Quaternion(), prumo = new THREE.Quaternion();
const eixo = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));
const PARA = { polegar: { d: eixo(0, 0, -PI / 2), e: eixo(0, 0, PI / 2) }, dedos: { d: eixo(0, 0, 0), e: eixo(0, 0, 0) }, caneta: { d: eixo(-.5, 0, .35), e: eixo(-.5, 0, -.35) } };
const LEITURA = eixo(-.62, 0, 0), RETO = new THREE.Quaternion();

/** Ferramentas de um personagem. Os modelos só nascem no primeiro uso e somem quando ele está longe. */
export function ferramentasDoNPC(npc) {
  const pecas = new Map();
  function peca(id) {
    let o = pecas.get(id);
    if (!o) {
      const g = new THREE.Group(), base = new THREE.Group(); MODELOS[id](base); g.add(fundirPorMaterial(base)); g.name = 'Na mão: ' + id;
      g.traverse((m) => { m.userData.ignorarRaio = true; m.castShadow = false; }); npc.raiz.add(g); pecas.set(id, o = { g, k: 0, em: 0 });
    }
    return o;
  }
  return {
    /** `contexto` é a tarefa ou o setor: decide se o exame é de uma muda, de uma taça ou de um frasco. */
    atualizar(dt, gesto, contexto, p = .5) {
      const d = npc.maoDireita, e = npc.maoEsquerda, lista = d && e ? EM_USO[gesto]?.(contexto, p) : null;
      for (const o of pecas.values()) o.uso = false;
      if (lista) {
        const raiz = npc.raiz;
        raiz.updateWorldMatrix(true, true); raiz.getWorldQuaternion(qRaiz).invert();
        for (const [m, mao] of [['d', d], ['e', e]]) raiz.worldToLocal(mao.localToWorld(pontos[m].set(0, -.074, -.044)));
        for (const [id, mao] of lista) {
          const o = peca(id), [modo, solta, x = 0, y = 0, z = 0] = PEGADA[id], g = o.g; o.uso = true;
          if (mao === '2') {
            g.position.addVectors(pontos.d, pontos.e).multiplyScalar(.5); g.quaternion.setFromUnitVectors(pega.set(1, 0, 0), qPecaEixo.subVectors(pontos.d, pontos.e).normalize());
          } else {
            g.position.copy(pontos[mao]);
            if (modo === 'leitura') g.quaternion.copy(LEITURA);
            else {
              qMao.copy(qRaiz).multiply((mao === 'd' ? d : e).getWorldQuaternion(qPeca)).multiply(PARA[modo][mao]);
              g.quaternion.copy(modo === 'polegar' ? prumo.copy(RETO) : qMao).slerp(qMao, solta);
            }
          }
          g.position.add(pega.set(x, y, z).applyQuaternion(g.quaternion));
        }
      }
      for (const o of pecas.values()) { o.k += ((o.uso ? 1 : 0) - o.k) * (1 - Math.exp(-(o.uso ? 20 : 30) * dt)); o.g.visible = !!d && o.k > .04; o.g.scale.setScalar(Math.max(.04, o.k)); }
    },
    dispose() { for (const { g } of pecas.values()) { g.traverse((m) => m.geometry?.dispose()); g.removeFromParent(); } pecas.clear(); },
  };
}
const qPecaEixo = new THREE.Vector3();
