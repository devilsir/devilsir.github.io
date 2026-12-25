// =============================================================================
// game/voice/cast.js — Quem fala com qual voz.
//   VOICES[id]  receita da voz para o gerador (tools/voices/synth.mjs):
//               engine kokoro (style = timbre ou mistura) | piper (model);
//               speed, pitch (semitons), rasp (aspereza 0..1)
//   voiceOf(agente) → { id, rate }: amigos têm voz própria; NPCs usam a voz da
//               facção + gênero, e cada pessoa um tom um pouco diferente (rate).
// Voz nova: uma entrada em VOICES + as falas dela em lines-index.js; rode o gerador.
// =============================================================================
const k = (style, speed, pitch = 0, rasp = 0) => ({ engine: 'kokoro', style, speed, pitch, rasp });
const p = (name, speed, pitch = 0, rasp = 0) => ({ engine: 'piper', model: `pt_BR-${name}-medium`, speed, pitch, rasp });

export const VOICES = {
  // amigos: as mesmas da introdução (tools/voices/gen_intro_voices.py)
  nando: k('pm_alex', 1.06),
  tiago: p('faber', 1.0),
  rafa: p('cadu', 1.04),
  caio: p('jeff', 1.1, 0.8),
  bia: k('pf_dora', 1.08, 0.6),
  duda: k([['pf_dora', 0.9], ['pm_alex', 0.1]], 1.05, 2.1),
  lia: k([['pf_dora', 0.86], ['pm_santa', 0.14]], 0.98, -0.6),
  // NPCs: timbres divididos entre as facções (ver BY_FACTION)
  m1: p('jeff', 1.02, -2.2),
  m2: p('cadu', 1.12, 1.3),
  m3: p('faber', 1.0, -0.6),
  m4: p('jeff', 0.86, -3.6),
  m5: p('cadu', 1.06, -3, 0.16),
  f1: k([['pf_dora', 0.8], ['pm_alex', 0.2]], 1.08, -0.8),
  f2: k('pf_dora', 0.98, 1.5),
  f3: k([['pf_dora', 0.68], ['pm_santa', 0.32]], 0.86, -0.8),
  clark: k('pm_santa', 0.92, -3.2, 0.22),
};

/** Facção → [voz, tom] de homem e mulher. O tom (velocidade de reprodução) separa quem divide o timbre. */
export const BY_FACTION = {
  meg: { m: ['m1', 1], f: ['f1', 0.97] },
  bntg: { m: ['m2', 1], f: ['f1', 1.05] },
  errantes: { m: ['m3', 0.95], f: ['f2', 0.95] },
  independentes: { m: ['m3', 1.06], f: ['f2', 1.03] },
  culto: { m: ['m4', 1], f: ['f3', 1] },
  saqueadores: { m: ['m5', 1] }, // os avatares mascarados são todos homens
  jerry: { m: ['m4', 1.03], f: ['f3', 1.04] }, // só o papo; o resto tem voz própria (game/jerry/voice.js)
};
const FRIENDS = ['nando', 'tiago', 'rafa', 'caio', 'bia', 'duda', 'lia'];
const hash = (s) => {
  let h = 7;
  for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
};
/** Mulher ou homem? O corpo decide (Rocketbox marca; os outros, pela chave). */
export function genderOf(agent) {
  const key = agent.model?.avatar || agent.char?.model || '';
  return /Female|michelle/i.test(key) ? 'f' : 'm';
}

/** Voz de um NPC, amigo ou recrutado. null = não fala com estas vozes (Jerry, objetos). */
export function voiceOf(agent) {
  if (!agent) return null;
  if (agent.kind === 'captain') return { id: 'clark', rate: 1 };
  if (agent.voiceId) return { id: agent.voiceId, rate: agent.voiceRate || 1 }; // personagens únicos (Pat)
  const friend = agent.friendId || agent.char?.id;
  if (FRIENDS.includes(friend)) return { id: friend, rate: 1 };
  const f = agent.faction && agent.faction !== 'none' ? agent.faction : agent.char?.recruit?.faction;
  if (!f) return null;
  const [id, tone] = BY_FACTION[f]?.[genderOf(agent)] || [];
  return id ? { id, rate: tone * (0.96 + (hash(agent.name) % 9) / 100) } : null;
}