// =============================================================================
// game/npc/express.js — Expressão de NPCs e amigos: para onde olham e o rosto.
//   express(agent, rig, game, dt, { look, amount, fear, smile, anger, sad, still })
//       cabeça acompanha um ponto e marca as sílabas fortes; a boca segue a voz
//   tickDialogue(agent, rig, game, dt)
//       durante a conversa (estado 'ui', o resto do mundo parado) quem fala vira
//       para você, gesticula e mexe a boca pelo tempo da frase
//   bearing(game, pos)  "atrás de você" / "à sua direita"… (para os avisos)
// =============================================================================
import * as THREE from 'three';
import { lookAt } from '../cutscene/cast.js';
import { faceOf, mouthOf } from '../face.js';

const _p = new THREE.Vector3();
const FAR = 14; // m: além disso ninguém nota a cabeça nem a boca

export function express(agent, rig, game, dt, { look = null, amount = 0.9, fear = 0, smile = 0, anger = 0, sad = 0, still = false } = {}) {
  if (agent.pos.distanceTo(game.player.pos) > FAR) return;
  const mouth = mouthOf(game, agent);
  // quem fala marca as sílabas fortes com a cabeça
  const beat = (agent._beat = (agent._beat || 0) + (mouth.amp - (agent._beat || 0)) * Math.min(1, dt * 7));
  lookAt(rig, look, amount, dt, { rate: 4.2, extra: still ? 0 : beat * 0.07 });
  const st = rig.root.userData.look;
  faceOf(rig)?.update(dt, {
    mouth,
    fear,
    smile,
    anger,
    sad,
    still,
    yaw: (st?.wantYaw ?? 0) - (st?.yaw ?? 0),
    pitch: (st?.wantPitch ?? 0) - (st?.pitch ?? 0),
  });
}

export function tickDialogue(agent, rig, game, dt) {
  const ui = game.ui;
  agent.t += dt;
  const mood = ui.node?.mood;
  if (ui.node !== agent._dlgNode) {
    agent._dlgNode = ui.node;
    // concorda ou nega com a cabeça ao responder
    agent._gest = (mood === 'yes' || mood === 'happy') && rig.has('agree') ? 'agree' : mood === 'no' && rig.has('no') ? 'no' : null;
    agent._gestT = agent._gest ? 1.7 : 0;
  }
  agent._gestT = Math.max(0, (agent._gestT || 0) - dt);
  const talking = ui.talking;
  const p = game.player.pos;
  const yaw = Math.atan2(p.x - agent.pos.x, p.z - agent.pos.z);
  if (!agent.sitting) {
    agent.yaw += Math.atan2(Math.sin(yaw - agent.yaw), Math.cos(yaw - agent.yaw)) * Math.min(1, dt * 4);
    if (agent.group) agent.group.rotation.y = agent.yaw;
    else rig.root.rotation.y = agent.yaw;
    const long = agent.t % 9 > 5 && rig.has('talk2') ? 'talk2' : 'talk';
    rig.play(agent._gestT > 0 ? agent._gest : talking && rig.has(long) ? long : talking && rig.has('talk') ? 'talk' : 'idle', { fade: 0.4 });
  }
  rig.update(dt);
  agent._afterDialoguePose?.(rig);
  express(agent, rig, game, dt, { look: _p.copy(game.camera.position), ...(MOODS[mood] || MOODS.calm), ...agent.faceMood });
}

/** Humor do nó da conversa (ui/dialogue.js) → expressão do rosto. */
const MOODS = {
  calm: { smile: 0.15 },
  happy: { smile: 0.8 },
  yes: { smile: 0.55 },
  no: { anger: 0.25, sad: 0.2 },
  scared: { fear: 0.75 },
  angry: { anger: 0.9 },
  sad: { sad: 0.8 },
};

/** Onde `pos` está em relação ao olhar do jogador. */
export function bearing(game, pos) {
  const p = game.player;
  const a = Math.atan2(pos.x - p.pos.x, pos.z - p.pos.z) - (p.yaw + Math.PI);
  const r = Math.atan2(Math.sin(a), Math.cos(a)); // + = esquerda
  if (Math.abs(r) < 0.7) return 'bem na sua frente';
  if (Math.abs(r) > 2.3) return 'atrás de você';
  return r > 0 ? 'à sua esquerda' : 'à sua direita';
}
