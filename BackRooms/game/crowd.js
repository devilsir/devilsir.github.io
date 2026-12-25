// =============================================================================
// game/crowd.js — Personagens não se atravessam: jogador, amigos do grupo e NPCs
// viram círculos que se empurram (separação suave, com "massa"), e cada empurrão
// respeita paredes e móveis (collision.resolveCircle).
//   massa: quem é mais pesado se mexe menos. Sentados/escondidos não se mexem.
// separateCrowd(game, level, dt) é chamada no loop, depois de tudo se mover.
// =============================================================================

const R_PLAYER = 0.34;
const R_BODY = 0.3;

/** Agentes que ocupam espaço neste quadro. */
function gather(game, level) {
  const out = [];
  const p = game.player;
  if (p && !p.hidden && !p.holeFall && !game.creative?.noclip) out.push({ pos: p.pos, r: R_PLAYER, mass: 2.5, player: true });
  for (const m of game.party?.members || []) {
    if (!m.visible || m.drop > 0 || m.fear?.hidden || m.controlled) continue;
    out.push({ pos: m.pos, r: R_BODY, mass: m.downed || m.seated ? Infinity : 1 });
  }
  for (const n of level.npcs || []) {
    if (n.dead || n.leaving > 0 || n.fear?.hidden || n.group?.visible === false) continue;
    out.push({ pos: n.pos, r: R_BODY, mass: n.sitting ? Infinity : 1.2 });
  }
  return out;
}

export function separateCrowd(game, level) {
  const a = gather(game, level);
  if (a.length < 2) return;
  const col = level.collision;
  const q = { x: 0, z: 0 };
  // duas passadas: grupos de 3+ se acomodam sem tremer
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < a.length; i++) {
      for (let j = i + 1; j < a.length; j++) {
        const A = a[i];
        const B = a[j];
        let dx = B.pos.x - A.pos.x;
        let dz = B.pos.z - A.pos.z;
        const min = A.r + B.r;
        const d2 = dx * dx + dz * dz;
        if (d2 >= min * min) continue;
        let d = Math.sqrt(d2);
        if (d < 1e-4) {
          // exatamente no mesmo lugar: separa numa direção qualquer
          dx = Math.cos(i * 2.4 + j);
          dz = Math.sin(i * 2.4 + j);
          d = 1;
        }
        const overlap = min - Math.min(d, min);
        const ia = A.mass === Infinity ? 0 : 1 / A.mass;
        const ib = B.mass === Infinity ? 0 : 1 / B.mass;
        if (ia + ib === 0) continue;
        const nx = dx / d;
        const nz = dz / d;
        for (const [ag, s] of [
          [A, -ia / (ia + ib)],
          [B, ib / (ia + ib)],
        ]) {
          if (!s) continue;
          q.x = ag.pos.x + nx * overlap * s;
          q.z = ag.pos.z + nz * overlap * s;
          col?.resolveCircle(q, ag.r, ag.player ? { player: true } : undefined);
          ag.pos.x = q.x;
          ag.pos.z = q.z;
        }
      }
    }
  }
}
