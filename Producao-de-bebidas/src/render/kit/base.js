// Primitivas 3D, agrupamento, sistema de atualização por quadro e interação por clique.
// Regra: nenhuma peça se move sozinha; cada atualizar(anim) lê um getter do estado da simulação.
import * as THREE from '../../../vendor/three.module.js';
import { malha } from '../temas.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);

export function grupo(nome, maquina = null) {
  const g = new THREE.Group();
  g.name = nome;
  if (maquina) g.userData.maquina = maquina;
  g.userData.atualizar = [];
  return g;
}

/**
 * Subárvore de interior fechado: Three.js não envia a geometria invisível à GPU,
 * mas normalmente ainda visita suas matrizes. Ao reabrir, a atualização normal
 * recalcula a hierarquia a partir da posição atual do móvel.
 */
export function grupoOcultavel(nome, visivel = false) {
  const g = grupo(nome);
  g.visible = visivel;
  g.updateMatrixWorld = function (forcar) {
    if (this.visible) THREE.Group.prototype.updateMatrixWorld.call(this, forcar);
  };
  return g;
}

/** Registra função de atualização no grupo (chamada a cada quadro com anim). */
export function aoAtualizar(g, fn) {
  (g.userData.atualizar ||= []).push(fn);
  return g;
}

export function atualizarArvore(raiz, anim) {
  raiz.traverse((o) => {
    const a = o.userData.atualizar;
    if (a) for (const f of a) f(anim);
  });
}

/** Marca a malha/grupo como clicável: abre controles da máquina e pode acionar um controle direto.
 *  Não sobrescreve sub-peças já marcadas com interativo() ou ignorarRaio. */
export function clicavel(obj, maquina, controle = null, dica = '') {
  if (controle != null) obj.userData.controle3D = { maquina, controle };
  obj.traverse((o) => {
    if (!o.isMesh || o.userData.ignorarRaio || o.userData.interacao) return;
    o.userData.clique = { maquina, controle, dica };
  });
  return obj;
}

/** Marca uma peça 3D (botão, torneira, porta, reagente, vidraria) como diretamente operável no 3D. */
export function interativo(obj, spec) {
  const dados = { ...spec, alvoDestaque: spec.alvoDestaque || obj };
  obj.userData.interacao = dados;
  obj.traverse((o) => {
    if (!o.isMesh || o.userData.ignorarRaio || o.userData.rotulo) return;
    if (!o.userData.interacao) o.userData.interacao = dados;
  });
  return obj;
}

/** Botão físico 3D chanfrado de alta nitidez (hi-DPI) com moldura embutida, legenda gravada e recuo tátil. */
export function botao3d({
  w = 0.032,
  h = 0.012,
  d = 0.02,
  texto = 'ON',
  fundo = '#1d58c8',
  corTexto = '#ffffff',
  corLateral = 0x1e293b,
} = {}) {
  const g = new THREE.Group();
  // Moldura escura de encaixe no painel (base fixa)
  const aro = malha(new THREE.BoxGeometry(w * 1.09, h * 0.42, d * 1.12), 'plasticoEscuro', 0x0f172a);
  aro.position.y = h * 0.21;
  g.add(aro);

  // Corpo chanfrado da tecla
  const base = malha(new THREE.BoxGeometry(w, h, d), 'plastico', corLateral);
  base.position.y = h / 2;
  g.add(base);

  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 320;
    c.height = 192;
    const ctx = c.getContext('2d');
    // Fundo com gradiente suave tátil de tecla
    const grad = ctx.createLinearGradient(0, 0, 0, c.height);
    grad.addColorStop(0, fundo);
    grad.addColorStop(1, '#0d1520');
    ctx.fillStyle = fundo;
    ctx.fillRect(0, 0, c.width, c.height);
    // Brilho superior sutil (aspecto polido)
    const sheen = ctx.createLinearGradient(0, 0, 0, c.height * 0.55);
    sheen.addColorStop(0, 'rgba(255,255,255,0.28)');
    sheen.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(6, 6, c.width - 12, c.height * 0.52);
    // Sombra inferior interna
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(0, c.height - 16, c.width, 16);
    // Borda chanfrada nítida
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 8;
    ctx.strokeRect(5, 5, c.width - 10, c.height - 10);
    // Texto de altíssima legibilidade
    ctx.fillStyle = corTexto;
    const tam = texto.length > 5 ? 54 : texto.length > 3 ? 66 : 80;
    ctx.font = `800 ${tam}px "Segoe UI", system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0,0,0,0.35)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetY = 2;
    ctx.fillText(texto, c.width / 2, c.height / 2 + 2, c.width - 28);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    const topo = new THREE.Mesh(
      new THREE.PlaneGeometry(w * 0.96, d * 0.96),
      new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.25, metalness: 0.04, clearcoat: 0.65, clearcoatRoughness: 0.18 }),
    );
    topo.rotation.x = -Math.PI / 2;
    topo.position.y = h + 0.0006;
    topo.castShadow = false;
    g.add(topo);
  }
  g.userData.botao = true;
  return g;
}

export function piso(tam = 30, chave = 'piso') {
  const m = malha(new THREE.PlaneGeometry(tam, tam), chave);
  m.rotation.x = -Math.PI / 2;
  m.receiveShadow = true;
  m.castShadow = false;
  m.userData.piso = true;
  return m;
}

export function caixa(w, h, d, chave, cor = null) {
  return malha(new THREE.BoxGeometry(w, h, d), chave, cor);
}

export function cilindro(rt, rb, h, chave, cor = null, seg = 20) {
  return malha(new THREE.CylinderGeometry(rt, rb, h, seg), chave, cor);
}

export function esfera(r, chave, cor = null) {
  return malha(new THREE.SphereGeometry(r, 18, 14), chave, cor);
}

/** Sólido de revolução a partir de perfil [[r, y], ...]. */
export function torno(perfil, chave, cor = null, seg = 36) {
  return malha(new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), seg), chave, cor);
}

/** Líquido de revolução que acompanha com exatidão milimétrica o perfil interno até a altura h,
 *  com menisco côncavo capilar real, anel especular na borda e vórtice parabólico / pulsação SiMoEns sob agitação e aquecimento. */
export function liquidoTorno(perfil, getAltura, getCor, seg = 32, { folga = 0.945, menisco = true, getAgita = null, getFervendo = null } = {}) {
  const g = grupo('líquido');
  let m = null;
  let anelMen = null;
  let hAnt = -1;
  let corAnt = null;
  let agAnt = null;
  const y0Base = perfil[0][1];
  g.userData.superficie = { y: y0Base, r: 0, h: 0 };

  aoAtualizar(g, (anim) => {
    const h = getAltura();
    const c = getCor();
    const ag = !!(getAgita && getAgita());
    const ferv = !!(getFervendo && getFervendo());
    const t = anim?.t ?? 0;
    if (m) {
      // Oscilação vertical sutil do líquido fiel ao SiMoEns Jn (ancorada na base y0Base!)
      const sy = ag ? 0.986 + Math.sin(t * 8) * 0.016 : ferv ? 1 + Math.sin(t * 5.2) * 0.015 : 1;
      m.scale.y = sy;
      m.position.y = y0Base * (1 - sy);
      if (anelMen) {
        if (ag) anelMen.rotation.z = t * 6.5;
        const dyTop = (g.userData.superficie.y - y0Base) * (sy - 1);
        anelMen.position.y = g.userData.superficie.yMen + dyTop;
      }
    }
    if (Math.abs(h - hAnt) < 1e-4 && c === corAnt && ag === agAnt) return;
    hAnt = h;
    corAnt = c;
    agAnt = ag;
    if (m) {
      g.remove(m);
      m.geometry.dispose();
      m = null;
    }
    if (anelMen) {
      g.remove(anelMen);
      anelMen.geometry.dispose();
      anelMen = null;
    }
    if (h <= y0Base + 0.001) {
      g.userData.superficie = { y: y0Base, r: 0, h: 0, yMen: y0Base };
      return;
    }
    const pts = [];
    for (let i = 0; i < perfil.length; i++) {
      const [r, y] = perfil[i];
      if (y >= h) {
        const [r0, y0] = perfil[i - 1] || [r, y];
        const frac = (h - y0) / Math.max(1e-6, y - y0);
        pts.push([r0 + (r - r0) * frac, h]);
        break;
      }
      pts.push([r, y]);
    }
    const topo = pts[pts.length - 1];
    const rTop = Math.max(0, topo[0] * folga);
    const yTop = Math.min(h, topo[1]);
    const hProf = Math.max(0.001, yTop - y0Base);
    const mH = menisco && rTop > 0.0035 ? Math.min(0.0042, rTop * 0.11, hProf * 0.35) : 0;
    g.userData.superficie = { y: yTop, r: rTop, h: hProf, yMen: yTop + mH * 0.55 };

    const lathePts = [new THREE.Vector2(0, y0Base)];
    for (const [r, y] of pts) {
      lathePts.push(new THREE.Vector2(Math.max(0, r * folga), y));
    }

    if (menisco && rTop > 0.0035) {
      const dip = ag ? Math.min(hProf * 0.38, rTop * 0.32) : mH * 0.12;
      // Parede capilar levemente erguida na borda do vidro → curva suave → centro plano ou vórtice de agitação
      lathePts.push(new THREE.Vector2(rTop, yTop + mH));
      lathePts.push(new THREE.Vector2(rTop * 0.9, yTop + mH * 0.3));
      lathePts.push(new THREE.Vector2(rTop * 0.72, yTop - dip * 0.12));
      lathePts.push(new THREE.Vector2(rTop * 0.4, yTop - dip * 0.55));
      lathePts.push(new THREE.Vector2(0, Math.max(y0Base + 0.001, yTop - dip)));

      // Anel de brilho capilar translúcido na linha do menisco (realça nitidamente o nível através do vidro!)
      const corBrilho = new THREE.Color(c).lerp(new THREE.Color(0xffffff), 0.72).getHex();
      anelMen = malha(new THREE.TorusGeometry(Math.max(0.002, rTop * 0.975), Math.max(0.0009, Math.min(0.0024, rTop * 0.038)), 8, seg), 'liquido', corBrilho);
      anelMen.rotation.x = Math.PI / 2;
      anelMen.position.y = yTop + mH * 0.55;
      anelMen.castShadow = false;
      anelMen.userData.ignorarRaio = true;
      g.add(anelMen);
    } else {
      lathePts.push(new THREE.Vector2(0, yTop));
    }

    m = malha(new THREE.LatheGeometry(lathePts, seg), 'liquido', c);
    m.castShadow = false;
    g.add(m);
  });
  return g;
}
