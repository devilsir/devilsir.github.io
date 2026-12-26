// O que não pode ser visto não é desenhado: salas fechadas só aparecem pelas portas e janelas, e setores somem atrás de muros.
// Tudo aqui vale só para o desenho. Colisão, equipe, estoque e tempo continuam iguais.
import * as THREE from '../../vendor/three.module.js';
import { SETORES_MAPA } from '../sim/mapa_vinicola.js';
import { ENTRADA_MERCADO, FUNDOS_MERCADO } from '../sim/layout_mercado.js';

/** Retângulo num plano vertical. `eixo` é a normal ('x' ou 'z'); [a,b] é a faixa no outro eixo do chão. */
const plano = (eixo, pos, a, b, y1, y2, extra) => ({ eixo, pos, a, b, y1, y2, ...extra });
const CHAO = -3; // o terreno fecha por baixo de todo muro

const [LX1, LX2, LZ1, LZ2] = [6.2, 23.8, 14.8, 25.6], [CX1, CX2, CZ1, CZ2] = [-19, -3, 14.8, 26.8];
/** Aberturas do laboratório: porta dupla, janelas altas da frente e do fundo e o janelão virado para o pavilhão. */
export const ABERTURAS_LAB = [
  plano('z', LZ1, 13.88, 16.12, 0, 2.38, { fora: -1, porta: true }),
  plano('z', LZ1, 6.85, 13.33, 2.46, 4.92, { fora: -1 }), plano('z', LZ1, 16.67, 23.15, 2.46, 4.92, { fora: -1 }),
  plano('z', LZ2, 6.75, 23.25, 2.46, 4.92, { fora: 1 }), plano('x', LX1, 16, 23.9, 1.42, 4.35, { fora: -1 }),
];
export const ABERTURAS_CANTINA = [plano('z', CZ1, -12.15, -9.85, 0, 3.08, { fora: -1, porta: true })];
const ABERTURAS_LOJA = [plano('z', ENTRADA_MERCADO, -5.95, 5.95, 0, 2.72, { fora: 1 })];
/** As mesmas aberturas, para quem está dentro e olha para fora. */
const paraFora = (lista) => lista.map((ab) => ({ ...ab, fora: -ab.fora }));
const [SAIDAS_LAB, SAIDAS_CANTINA, SAIDAS_LOJA] = [ABERTURAS_LAB, ABERTURAS_CANTINA, ABERTURAS_LOJA].map(paraFora);

/** Paredes opacas, em trechos sem vidro. */
const MUROS = [
  plano('x', LX2, LZ1, LZ2, CHAO, 5.2), plano('x', LX1, LZ1, LZ2, CHAO, 1.42), plano('x', LX1, LZ1, 16, CHAO, 5.2), plano('x', LX1, 23.9, LZ2, CHAO, 5.2),
  plano('z', LZ2, LX1, LX2, CHAO, 2.46), plano('z', LZ1, LX1, 13.88, CHAO, 2.46), plano('z', LZ1, 16.12, LX2, CHAO, 2.46),
  plano('x', CX1, CZ1, CZ2, CHAO, 5.2), plano('x', CX2, CZ1, CZ2, CHAO, 5.2), plano('z', CZ2, CX1, CX2, CHAO, 5.2),
  plano('z', CZ1, CX1, -12.15, CHAO, 5.2), plano('z', CZ1, -9.85, CX2, CHAO, 5.2),
];
const murosDaLoja = FUNDOS_MERCADO.map((fundo) => [
  plano('x', -6.05, -fundo, ENTRADA_MERCADO - .1, CHAO, 3.2), plano('x', 6.05, -fundo, ENTRADA_MERCADO - .1, CHAO, 3.2), plano('z', -fundo, -6.1, 6.1, CHAO, 3.2),
]);

/** A caixa inteira fica atrás de um só muro? Se os oito cantos cruzam o retângulo, todo o resto também cruza. */
export function atrasDeMuro(olho, caixa, muros) {
  const { min, max } = caixa;
  return muros.some((m) => {
    const emX = m.eixo === 'x', o = emX ? olho.x : olho.z, d = m.pos - o;
    if (Math.abs(d) < .05) return false;
    const n1 = emX ? min.x : min.z, n2 = emX ? max.x : max.z;
    if (d > 0 ? n1 <= m.pos : n2 >= m.pos) return false; // a caixa precisa estar toda do outro lado
    const l = emX ? olho.z : olho.x, l1 = emX ? min.z : min.x, l2 = emX ? max.z : max.x;
    for (const n of [n1, n2]) {
      const t = d / (n - o); // onde a linha de visão cruza o muro
      if (l + (l1 - l) * t < m.a || l + (l2 - l) * t > m.b || olho.y + (min.y - olho.y) * t < m.y1 || olho.y + (max.y - olho.y) * t > m.y2) return false;
    }
    return true;
  });
}

const quadro = new THREE.Box3();
/** Alguma parte da caixa, do outro lado desta abertura, aparece por ela? Na dúvida responde que sim. */
export function apareceNaAbertura(olho, caixa, ab, alcance, frustum) {
  const emX = ab.eixo === 'x', o = emX ? olho.x : olho.z, d = (o - ab.pos) * ab.fora;
  if (d < -.2) return false; // quem está do outro lado do plano não olha por ele nesse sentido
  const l = emX ? olho.z : olho.x, dl = Math.max(0, ab.a - l, l - ab.b), dy = Math.max(0, ab.y1 - olho.y, olho.y - ab.y2);
  if (d * d + dl * dl + dy * dy > alcance * alcance) return false;
  if (d < .35) return true;
  if (emX) { quadro.min.set(ab.pos - .2, ab.y1, ab.a); quadro.max.set(ab.pos + .2, ab.y2, ab.b); } else { quadro.min.set(ab.a, ab.y1, ab.pos - .2); quadro.max.set(ab.b, ab.y2, ab.pos + .2); }
  if (!frustum.intersectsBox(quadro)) return false;
  // O feixe que passa pela abertura abre em linha reta: basta comparar as faixas na frente e no fundo da caixa.
  const n = emX ? [caixa.min.x, caixa.max.x] : [caixa.min.z, caixa.max.z], l1 = emX ? caixa.min.z : caixa.min.x, l2 = emX ? caixa.max.z : caixa.max.x;
  let a = Infinity, b = -Infinity, y1 = Infinity, y2 = -Infinity;
  for (const p of n) {
    const k = Math.max(1, (p - o) / (ab.pos - o));
    a = Math.min(a, l + (ab.a - l) * k); b = Math.max(b, l + (ab.b - l) * k);
    y1 = Math.min(y1, olho.y + (ab.y1 - olho.y) * k); y2 = Math.max(y2, olho.y + (ab.y2 - olho.y) * k);
  }
  return a < l2 && b > l1 && y1 < caixa.max.y && y2 > caixa.min.y;
}

const caixaDaArea = ([x1, x2, z1, z2], alto, folga = .1) => new THREE.Box3(new THREE.Vector3(x1 + folga, 0, z1 + folga), new THREE.Vector3(x2 - folga, alto, z2 - folga));
// Até onde vale mostrar a sala pela porta: fechada, só o vidro dela deixa ver alguma coisa.
const ALCANCE = { baixa: { lab: [6, 14], cantina: [9, 14], janela: 9 }, media: { lab: [10, 20], cantina: [14, 22], janela: 14 }, alta: { lab: [30, 30], cantina: [30, 30], janela: 30 } };

const dentro = (p, [x1, x2, z1, z2]) => p.x > x1 && p.x < x2 && p.z > z1 && p.z < z2;
const temGente = (o) => { let achou = false; o.traverse((f) => { achou ||= !!f.userData.perfilVisual; }); return achou; };

/**
 * `setores()` devolve as raízes que podem sumir inteiras; `loja()` diz a ampliação atual e o que é mobília interna.
 */
export function criarOclusao({ setores, loja }) {
  const frustum = new THREE.Frustum(), vp = new THREE.Matrix4(), olho = new THREE.Vector3(), escondidos = [];
  const caixasLab = { baixa: caixaDaArea(SETORES_MAPA.lab.area, 2.4), media: caixaDaArea(SETORES_MAPA.lab.area, 2.4), alta: caixaDaArea(SETORES_MAPA.lab.area, 5) };
  const caixaCantina = caixaDaArea(SETORES_MAPA.cantina.area, 4.9), registros = new Map();
  let vez = 0, proxima = 0;
  function olhar(camera) {
    olho.setFromMatrixPosition(camera.matrixWorld);
    frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
  }
  const pelas = (caixa, aberturas, porta, janela) => aberturas.some((ab) => apareceNaAbertura(olho, caixa, ab, ab.porta ? porta : janela, frustum));

  /** Mede o setor sem as pessoas, que andam: elas ficam sempre por conta do recorte comum da câmera. */
  function medir(raiz) {
    const partes = temGente(raiz) ? raiz.children.filter((o) => !temGente(o)) : [raiz], caixa = new THREE.Box3();
    for (const p of partes) caixa.expandByObject(p);
    caixa.expandByScalar(.4);
    registros.set(raiz, { partes, caixa });
  }

  return {
    labAparece(camera, qualidade, aberta) {
      olhar(camera);
      const { lab, janela } = ALCANCE[qualidade] ?? ALCANCE.media;
      return dentro(olho, SETORES_MAPA.lab.area) || pelas(caixasLab[qualidade] ?? caixasLab.media, ABERTURAS_LAB, lab[+aberta], janela);
    },
    cantinaAparece(camera, qualidade, aberta) {
      olhar(camera);
      const { cantina } = ALCANCE[qualidade] ?? ALCANCE.media;
      return dentro(olho, SETORES_MAPA.cantina.area) || pelas(caixaCantina, ABERTURAS_CANTINA, cantina[+aberta], 0);
    },
    /** Remede um setor por vez: compras e colheitas mudam o que há em cada um. */
    remedir(t) {
      const lista = setores();
      if (registros.size && t < proxima && t > proxima - 2) return;
      proxima = t + .7;
      for (const r of registros.keys()) if (!lista.includes(r)) registros.delete(r);
      const novo = lista.find((r) => !registros.has(r));
      if (novo) { for (const r of lista) if (!registros.has(r)) medir(r); } else if (lista.length) medir(lista[vez++ % lista.length]);
    },
    /** Desenha com os setores encobertos ou fora do quadro desligados, e devolve tudo como estava. */
    desenhar(render, camera) {
      olhar(camera);
      const { nivel, mobilia } = loja(), muros = [...MUROS, ...murosDaLoja[nivel] ?? murosDaLoja[0]], fundo = FUNDOS_MERCADO[nivel] ?? FUNDOS_MERCADO[0];
      const esconder = (o) => { if (o.visible) { o.visible = false; o.userData.recortado = true; escondidos.push(o); } };
      const naLoja = olho.y < -.15 || dentro(olho, [-6.1, 6.1, -fundo - .1, ENTRADA_MERCADO + .1]);
      // De dentro de uma sala fechada, o resto do campus só existe através das aberturas dela.
      const saidas = olho.y > 5 ? null : naLoja ? SAIDAS_LOJA : dentro(olho, SETORES_MAPA.lab.area) ? SAIDAS_LAB : dentro(olho, SETORES_MAPA.cantina.area) ? SAIDAS_CANTINA : null;
      for (const { partes, caixa } of registros.values()) {
        if (caixa.isEmpty() || caixa.containsPoint(olho)) continue;
        if (!frustum.intersectsBox(caixa) || (saidas ? !pelas(caixa, saidas, Infinity, Infinity) : atrasDeMuro(olho, caixa, muros))) partes.forEach(esconder);
      }
      if (!naLoja) {
        const caixaLoja = caixaDaArea([-6, 6, -fundo, ENTRADA_MERCADO], 3.1);
        if (!pelas(caixaLoja, ABERTURAS_LOJA, 40, 40) || atrasDeMuro(olho, caixaLoja, muros)) mobilia().forEach(esconder);
      }
      try { render(); } finally { for (const o of escondidos) { o.visible = true; o.userData.recortado = false; } escondidos.length = 0; }
    },
  };
}
