// =============================================================================
// game/camera/subjects.js — O que está "no quadro" da câmera agora.
// Para cada coisa filmável calcula uma nota 0..1 (tamanho na tela, centro do
// quadro, iluminação/lanterna, linha de visão livre). Usado pela foto
// (instantâneo) e pelo vídeo (acumulado ao longo da gravação).
// =============================================================================
import * as THREE from 'three';
import { entityKey } from './bestiary.js';

const _v = new THREE.Vector3();
const _d = new THREE.Vector3();

/** Projeta um ponto; retorna {x,y,dist} em NDC ou null se fora do quadro. */
function inFrame(camera, x, y, z, margin = 0.92) {
  _v.set(x, y, z);
  const dist = _v.distanceTo(camera.position);
  _v.project(camera);
  if (_v.z > 1 || _v.z < -1 || Math.abs(_v.x) > margin || Math.abs(_v.y) > margin) return null;
  return { x: _v.x, y: _v.y, dist };
}

/** Quanto um ponto está iluminado (luminárias + lanterna). */
function lightOn(game, level, x, y, z) {
  let l = level.lightAt(x, z);
  const p = game.player;
  if (p.flashOn && game.flashlight.intensity > 1) {
    _d.set(x - p.flashPos.x, y - p.flashPos.y, z - p.flashPos.z);
    const dist = _d.length();
    if (dist < 22 && _d.normalize().dot(p.flashDir) > Math.cos(game.flashlight.angle)) l = Math.max(l, 1 - dist / 26);
  }
  return Math.min(1, l);
}

function frameScore(f, size) {
  const center = 1 - Math.min(1, Math.hypot(f.x, f.y) * 0.6);
  const big = Math.min(1, size / Math.max(0.5, f.dist));
  return big * (0.55 + 0.45 * center);
}

/**
 * @returns {{key:string, kind:string, score:number, label:string}[]}
 */
export function scanSubjects(game, level) {
  const cam = game.camera;
  const cp = cam.position;
  const out = [];
  const seeable = (x, z) => !level.collision.segmentBlocked(cp.x, cp.z, x, z);

  // entidades
  for (const e of level.entities) {
    if (!e.active || !e.group?.visible) continue;
    const f = inFrame(cam, e.pos.x, e.eyeHeight * 0.75, e.pos.z);
    if (!f || f.dist > 30 || !seeable(e.pos.x, e.pos.z)) continue;
    const lit = lightOn(game, level, e.pos.x, 1.2, e.pos.z);
    const score = frameScore(f, 2.6) * (0.3 + 0.7 * lit);
    if (e.disguised) continue; // na foto, por enquanto, é só alguém
    const key = entityKey(e, level.id);
    out.push({ key, kind: 'entity', score, ref: e });
    if (e.state === 'chase') out.push({ key: 'chase', kind: 'situation', score: Math.min(1, score + 0.25) });
  }
  // Jerry (Entidade 7) — não é uma entidade "caçadora", mas é documentável
  const j = level.jerry;
  if (j?.visible) {
    const f = inFrame(cam, j.pos.x, j.state === 'perch' ? 0.85 : j.pos.y, j.pos.z);
    if (f && f.dist < 20 && seeable(j.pos.x, j.pos.z)) out.push({ key: 'Jerry', kind: 'entity', score: frameScore(f, 1.2) * (0.35 + 0.65 * lightOn(game, level, j.pos.x, 1, j.pos.z)) });
  }
  // alucinação (evento)
  const ph = game.events?.phantom;
  if (ph?.fig) {
    const f = inFrame(cam, ph.fig.position.x, 1.3, ph.fig.position.z);
    if (f && seeable(ph.fig.position.x, ph.fig.position.z)) out.push({ key: 'phantom', kind: 'situation', score: frameScore(f, 3) });
  }
  // o Sorridente: brilha sozinho, não precisa de luz (game/smiler.js)
  const sm = game.smiler?.s;
  if (sm) {
    const q = sm.sp.position;
    const f = inFrame(cam, q.x, q.y, q.z);
    if (f && seeable(q.x, q.z)) out.push({ key: 'Sorridente', kind: 'entity', score: frameScore(f, 3.2) });
  }
  // o Eco: só a filmadora mostra (game/echo.js)
  const ec = game.echo?.e;
  if (ec && game.camOn) {
    const f = inFrame(cam, ec.pos.x, 1.5, ec.pos.z);
    if (f && seeable(ec.pos.x, ec.pos.z)) out.push({ key: 'O Eco', kind: 'entity', score: frameScore(f, 2.6) * 0.95 });
  }
  // janelas vivas (game/windows.js)
  for (const w of level.windows || []) {
    if (w.empty) continue;
    const f = inFrame(cam, w.at.x, w.at.y, w.at.z);
    if (f && f.dist < 14 && seeable(w.at.x + w.mount.nx * 0.3, w.at.z + w.mount.nz * 0.3)) out.push({ key: 'Janela', kind: 'entity', score: frameScore(f, 2.6) });
  }
  // NPCs e comunidades
  const seen = {};
  for (const n of level.npcs) {
    if (n.dead || n.leaving || !n.group.visible) continue;
    if (n.faceless) {
      const f = inFrame(cam, n.pos.x, 1.3, n.pos.z);
      if (f && f.dist < 16 && seeable(n.pos.x, n.pos.z)) out.push({ key: 'Sem-Rosto', kind: 'entity', score: frameScore(f, 2.2) * (0.4 + 0.6 * lightOn(game, level, n.pos.x, 1.3, n.pos.z)) });
      continue;
    }
    const f = inFrame(cam, n.pos.x, 1.2, n.pos.z);
    if (!f || f.dist > 18 || !seeable(n.pos.x, n.pos.z)) continue;
    const s = frameScore(f, 2.2) * (0.4 + 0.6 * lightOn(game, level, n.pos.x, 1.2, n.pos.z));
    if (n.faction && n.faction !== 'none') {
      const k = `faction:${n.faction}`;
      seen[k] = Math.max(seen[k] || 0, s);
      seen._count = (seen._count || 0) + 1;
    }
  }
  for (const [k, s] of Object.entries(seen)) if (k !== '_count') out.push({ key: k, kind: 'faction', score: s });
  if (seen._count >= 3) out.push({ key: 'community', kind: 'situation', score: 0.6 });
  // acontecimentos (brigas, mortes, rituais, tiroteios)
  for (const h of level.happenings || []) {
    const f = inFrame(cam, h.x, 1.1, h.z, 0.98);
    if (!f || f.dist > 22 || !seeable(h.x, h.z)) continue;
    out.push({ key: h.type, kind: 'situation', score: Math.min(1, frameScore(f, 3.5) + 0.2) });
  }
  // luz: apagão / lâmpadas piscando no quadro
  if (level.blackout > 0) out.push({ key: 'blackout', kind: 'situation', score: 0.7 });
  let flick = 0;
  for (const fx of level.fixtures) {
    if (fx.type !== 'flicker' && !(fx.dying > 0)) continue;
    const f = inFrame(cam, fx.x, fx.y, fx.z);
    if (f && f.dist < 14) flick++;
  }
  if (flick) out.push({ key: 'flicker', kind: 'situation', score: Math.min(1, 0.35 + flick * 0.2) });
  // anomalias (paredes instáveis, portas de noclip)
  for (const w of level.falseWalls) {
    const f = inFrame(cam, w.center.x, 1.5, w.center.z);
    if (f && f.dist < 12) out.push({ key: 'anomaly', kind: 'situation', score: frameScore(f, 4) });
  }
  for (const pt of level.portals) {
    if (!pt.noclip || !pt.position) continue;
    const f = inFrame(cam, pt.position.x, 1.2, pt.position.z);
    if (f && f.dist < 12 && seeable(pt.position.x, pt.position.z)) out.push({ key: 'anomaly', kind: 'situation', score: frameScore(f, 3) * 0.8 });
  }
  // agrupa por chave (fica a melhor nota)
  const best = new Map();
  for (const s of out) if (!best.has(s.key) || best.get(s.key).score < s.score) best.set(s.key, s);
  return [...best.values()].filter((s) => s.score > 0.05).sort((a, b) => b.score - a.score);
}
