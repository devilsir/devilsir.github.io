// Compilação dos materiais antes do primeiro quadro.
// Sem isto o three.js compila um shader por vez, no meio do desenho, e a página inteira congela até o último ficar pronto.
// Aqui todos são pedidos de uma vez: o navegador compila em paralelo e a tela de carregamento continua viva.
import * as THREE from '../../vendor/three.module.js';

const desenhavel = o => o.isMesh || o.isPoints || o.isLine || o.isSprite;
const pausa = ms => new Promise(ok => setTimeout(ok, ms));

export const compilaEmParalelo = renderer => renderer.extensions.has('KHR_parallel_shader_compile');

/** Um ramo desligado com muitas peças é uma sala que ainda vai abrir; com poucas, é um efeito apagado (vapor, chuva, chama). */
function ehSala(o) {
  let n = 0;
  (function contar(p) { if (desenhavel(p)) n++; for (const c of p.children) { if (n >= 40) return; contar(c); } })(o);
  return n >= 40;
}
/**
 * Percorre o que pode aparecer. Efeitos apagados ficam de fora de propósito: o navegador guarda poucos megabytes de shaders
 * prontos entre uma visita e outra, e compilar os que quase nunca são usados expulsa de lá os que importam.
 * `userData.recortado` marca o que só está fora da vista (oclusao_campus.js, campus_vinicola.js).
 */
function percorrer(raiz, ver) {
  (function visitar(o, visivel) {
    if (!o.visible && !o.userData.recortado && !ehSala(o)) return;
    visivel &&= o.visible;
    if (desenhavel(o) && o.material) ver(o, visivel);
    for (const filho of o.children) visitar(filho, visivel);
  })(raiz, true);
}

/** Separa o que este quadro desenharia do resto da cena, que só aparece quando a pessoa virar ou andar. */
export function separarPorVista(cena, camera) {
  const frustum = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
  const agora = [], depois = [];
  percorrer(cena, (o, visivel) => {
    // Camada zerada: a peça já está sendo desenhada por um lote.
    if (visivel && o.layers.test(camera.layers) && (!o.frustumCulled || o.isSprite || frustum.intersectsObject(o))) agora.push(o); else if (o.layers.mask) depois.push(o);
  });
  return { agora, depois };
}

/** Peças de uma parte recém-montada. As que recebem neve ainda vão trocar de material: ficam para a cena pronta. */
export function pecasMontadas(raiz) {
  const lista = [];
  percorrer(raiz, (o) => { if (!o.userData.neveSuperficie) lista.push(o); });
  return lista;
}

/** O que muda o shader de um material. Centenas de materiais que só trocam cor ou textura dividem o mesmo programa. */
function variacao(o, m) {
  const g = o.geometry?.attributes ?? {};
  return [m.isShaderMaterial ? m.uuid : m.type, m.customProgramCacheKey(), !!m.map, !!m.emissiveMap, !!m.alphaMap, !!m.normalMap, !!m.roughnessMap, m.map?.channel,
    m.transparent, m.side, m.forceSinglePass, m.alphaTest > 0, m.vertexColors && g.color?.itemSize, m.flatShading, m.fog, m.toneMapped, m.wireframe,
    m.clearcoat > 0, m.transmission > 0, m.sheen > 0, m.iridescence > 0, m.sizeAttenuation, m.blending, m.premultipliedAlpha,
    o.isInstancedMesh && (o.instanceColor ? 2 : 1), o.isBatchedMesh && (o._colorsTexture ? 2 : 1), o.isPoints, o.isSprite].join('|');
}

/**
 * Pede a compilação dos materiais destes objetos, com as luzes e a névoa da cena, e devolve os programas a esperar.
 * `pedidas` (um Map) guarda o que já foi visto, para não preparar o mesmo shader mil vezes.
 */
export function pedirCompilacao(renderer, cena, camera, objetos, pedidas = new Map()) {
  const novos = objetos.filter(o => {
    let nova = false;
    // A maioria dos objetos repete um material já conferido com o mesmo tipo de malha: isso se resolve sem montar a chave.
    const forma = (o.isInstancedMesh ? o.instanceColor ? 2 : 1 : 0) + (o.isBatchedMesh ? o._colorsTexture ? 8 : 4 : 0) + (o.isPoints ? 16 : 0) + (o.isSprite ? 32 : 0) + (o.geometry?.attributes?.color ? 64 * o.geometry.attributes.color.itemSize : 0);
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
      let formas = pedidas.get(m);
      if (!formas) pedidas.set(m, formas = new Set());
      if (formas.has(forma)) continue;
      formas.add(forma);
      const k = variacao(o, m);
      if (!pedidas.has(k)) { pedidas.set(k, true); nova = true; }
    }
    return nova;
  });
  const lista = { traverse: fn => novos.forEach(fn), traverseVisible() {} }, programas = new Set();
  for (const m of renderer.compile(lista, camera, cena)) {
    const p = renderer.properties.get(m).currentProgram;
    if (p) programas.add(p);
  }
  return programas;
}

/** Espera os programas ficarem prontos sem bloquear a página. `limite` evita prender alguém num driver muito lento. */
export async function esperarProgramas(programas, { limite = 30000, aoProgredir, continuar = () => true } = {}) {
  const total = programas.size, fim = performance.now() + limite;
  while (programas.size && continuar()) {
    for (const p of programas) if (p.isReady()) programas.delete(p);
    aoProgredir?.(total ? (total - programas.size) / total : 1);
    if (!programas.size || performance.now() > fim) return;
    await pausa(16);
  }
}

/** Texturas que ainda não foram para a placa de vídeo, usadas por estes objetos. */
export function texturasPendentes(renderer, objetos) {
  const vistas = new Set();
  for (const o of objetos) for (const m of Array.isArray(o.material) ? o.material : [o.material]) for (const k of ['map', 'emissiveMap', 'alphaMap', 'normalMap', 'roughnessMap']) {
    const t = m[k];
    if (t?.isTexture && t.image && t.version > 0 && !t.isVideoTexture && !vistas.has(t) && renderer.properties.get(t).__version !== t.version) vistas.add(t);
  }
  return vistas;
}

/** Envia as texturas em fatias curtas: juntas, no primeiro quadro, elas são outra parada longa. */
export async function enviarTexturas(renderer, objetos, { fatia = 10, continuar = () => true } = {}) {
  let inicio = performance.now();
  for (const t of texturasPendentes(renderer, objetos)) {
    if (!continuar()) return;
    renderer.initTexture(t);
    if (performance.now() - inicio < fatia) continue;
    await pausa(0);
    inicio = performance.now();
  }
}
