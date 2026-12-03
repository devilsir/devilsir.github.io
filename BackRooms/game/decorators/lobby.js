// =============================================================================
// game/decorators/lobby.js — Nível 0 — o Lobby amarelo
// (extraído de game/decorators.js)
// =============================================================================
import * as THREE from 'three';
import * as P from '../props/index.js';
import { createStatic } from '../models.js';
import { shuffle } from './shared.js';
import { decorateLobbyExtras } from './lobby-extras.js';
import { addBurnMarks } from './burn-marks.js';

// ---------------------------------------------------------------------------
// Nível 0 — O Saguão: cadeiras de madeira (soltas, tombadas e empilhadas) e o
// recorte de papelão do homem das cavernas com interfone no peito.
// ---------------------------------------------------------------------------
export const CAVEMAN_LINES = [
  'Um chiado. Depois, uma voz gravada: "Você está indo muito bem. Continue andando."',
  'O interfone estala: "Por favor, permaneça na área de espera. Alguém virá buscá-lo."',
  'Silêncio. E então, bem baixinho, alguém respira do outro lado.',
  'Uma musiquinha de elevador começa… e para no meio de uma nota.',
  '"Funcionário do mês." A voz ri. Você não acha graça.',
];

export function decorateLobby(ctx) {
  decorateLobbyExtras(ctx); // placa STOP, tomadas, grelhas do forro
  const { maze, rng, batch, M } = ctx;
  addBurnMarks(ctx, 3 + Math.floor(rng() * 3)); // fuligem: algo (ou alguém) queimou aqui
  const cell = maze.cell;
  const rooms = shuffle(ctx.roomCells.filter((c) => !ctx.isReserved(c.x, c.y)), rng);
  // cadeiras soltas
  for (const c of ctx.openCells) {
    if (ctx.isReserved(c.x, c.y)) continue;
    const room = maze.isRoom[c.y * maze.W + c.x];
    if (rng() > (room ? 0.16 : 0.035)) continue;
    const cc = ctx.cellCenter(c.x, c.y);
    const n = 1 + Math.floor(rng() * (room ? 3 : 1));
    for (let i = 0; i < n; i++) {
      const x = cc.x + (rng() - 0.5) * cell * 0.6;
      const z = cc.z + (rng() - 0.5) * cell * 0.6;
      const fallen = rng() < 0.22;
      ctx.breakable({ name: 'cadeira', yields: { wood: 2 }, x, y: fallen ? 0.2 : 0, z, w: 0.48, d: 0.48, h: fallen ? 0.45 : 0.95 }, (it) => {
        if (fallen) P.chair(batch, M, x, 0.2, z, rng() * 6.3, rng() < 0.5 ? Math.PI / 2 : 0, rng() < 0.5 ? 0 : Math.PI / 2);
        else P.chair(batch, M, x, 0, z, rng() * 6.3);
        it.box = ctx.addBox({ minX: x - 0.25, maxX: x + 0.25, minZ: z - 0.25, maxZ: z + 0.25 }, { sight: false });
      });
    }
  }
  // pilha de cadeiras encostada num canto (como nas fotos)
  for (let p = 0; p < Math.min(2, rooms.length); p++) {
    const c = rooms.pop();
    ctx.reserve(c.x, c.y);
    const corner = ctx.corner(c.x, c.y, Math.floor(rng() * 4), 0.75);
    const pileBox = ctx.addBox({ minX: corner.x - 0.7, maxX: corner.x + 0.7, minZ: corner.z - 0.7, maxZ: corner.z + 0.7 }, { sight: false });
    const groupBox = { box: pileBox, remaining: 0 };
    // base: cadeiras no chão; depois camadas cada vez mais tortas e menores
    const layers = [[4, 0, 0.75, 0], [3, 0.42, 0.55, 0.5], [3, 0.78, 0.45, 0.9], [2, 1.12, 0.35, 1.2], [1, 1.42, 0.2, 1.4]];
    for (const [n, y, spread, tiltAmt] of layers) {
      for (let i = 0; i < n; i++) {
        const x = corner.x + (rng() - 0.5) * spread;
        const z = corner.z + (rng() - 0.5) * spread;
        const flip = y > 0 && rng() < 0.3 ? Math.PI : 0; // de pernas para o ar
        groupBox.remaining++;
        ctx.breakable({ name: 'cadeira', yields: { wood: 2 }, x, y, z, w: 0.48, d: 0.48, h: 0.9, groupBox }, () => {
          P.chair(batch, M, x, y + (flip ? 0.95 : 0), z, rng() * 6.3, (rng() - 0.5) * tiltAmt, (rng() - 0.5) * tiltAmt * 0.6 + flip);
        });
      }
    }
  }
  // recorte de papelão: vira para você quando você não está olhando
  const cut = createStatic('caveman');
  if (cut && rooms.length) {
    const c = rooms.pop();
    ctx.reserve(c.x, c.y);
    const cc = ctx.cellCenter(c.x, c.y);
    const pos = new THREE.Vector3(cc.x + (rng() - 0.5) * cell * 0.3, 0, cc.z + (rng() - 0.5) * cell * 0.3);
    cut.position.copy(pos);
    cut.rotation.y = rng() * 6.3;
    ctx.group.add(cut);
    ctx.addBox({ minX: pos.x - 0.3, maxX: pos.x + 0.3, minZ: pos.z - 0.2, maxZ: pos.z + 0.2 }, { sight: false });
    const camDir = new THREE.Vector3();
    const to = new THREE.Vector3();
    let pressed = 0;
    ctx.onUpdate((dt, game) => {
      to.subVectors(pos, game.camera.position).setY(0);
      const d = to.length();
      game.camera.getWorldDirection(camDir);
      camDir.y = 0;
      if (d > 3.5 && camDir.normalize().dot(to.normalize()) < 0.2) cut.rotation.y = Math.atan2(game.camera.position.x - pos.x, game.camera.position.z - pos.z);
    });
    ctx.addInteractable({
      position: pos.clone().setY(1.25),
      radius: 1.9,
      facing: 0.4,
      label: () => 'Apertar o botão do interfone',
      action: (g) => {
        g.audio.radio({ x: pos.x, y: 1.25, z: pos.z }, 0.7);
        g.toast(CAVEMAN_LINES[pressed++ % CAVEMAN_LINES.length], 5);
        g.player.sanity = Math.max(0, g.player.sanity - 0.04);
        if (pressed >= 3) g.audio.whisper(0.6);
      },
    });
  }
}
