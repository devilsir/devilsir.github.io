// =============================================================================
// engine/entity/kinds.js — predefinições das entidades (velocidade, visão, audição, aparência por tipo)
// (extraído de entity.js)
// =============================================================================


export const PARTICLES = 360;

export const DEFAULTS = {
  kind: 'stalker',
  name: 'Entidade',
  bodyColor: 0x050403,
  particleColor: 0x0a0806,
  eyeColor: [12, 2.4, 1.1],
  scale: 1,
  speed: { patrol: 1.5, investigate: 2.7, chase: 4.25, lunge: 5.3 },
  hearing: 1, // multiplicador do raio de ruído
  sight: 10,
  fov: 0.3, // cosseno do meio-ângulo de visão (~145°)
  ambush: false,
  hunter: false,
  grace: 12,
  hp: 260, // aguenta bem as defesas (TURRET/FLAMER em game/building/defenses.js)
  breakDmg: 26,
  biteDmg: 34, // dano em NPCs/amigos (prey.js)
  particles: true,
  eyes: true,
};

/** Predefinições dos tipos. */
export const KINDS = {
  stalker: {},
  clark: {
    model: 'clark',
    name: 'Capitão Clark',
    particles: false,
    eyes: false,
    sight: 11,
    fov: 0.35,
    // pirata com perna de pau: bem lento (o jogador o deixa para trás só andando;
    // agachado ele alcança), e manca — a velocidade pulsa a cada passada
    speed: { patrol: 0.6, investigate: 0.9, chase: 1.65, lunge: 1.95 },
    limp: { rate: 0.7, chaseRate: 1.05, depth: 0.75 },
    grace: 14,
    hp: 320,
  },
  watcher: {
    name: 'O Observado',
    bodyColor: 0xd8d0c0,
    particles: false,
    eyes: false,
    freezeWhenSeen: true,
    sight: 24,
    fov: -1,
    hearing: 0.5,
    speed: { patrol: 1.8, investigate: 3.5, chase: 6.2, lunge: 7.5 },
    hp: 380,
    grace: 8,
  },
  lightseer: {
    name: 'Mariposa',
    bodyColor: 0x14110d,
    particleColor: 0x15120c,
    eyeColor: [13, 13, 9],
    bigEyes: true,
    needsLight: true,
    sight: 16,
    fov: 0.15,
    hearing: 0.45,
    speed: { patrol: 1.4, investigate: 2.8, chase: 4.5, lunge: 5.4 },
  },
  listener: {
    name: 'O Ouvinte',
    bodyColor: 0x2a0705,
    particleColor: 0x1a0503,
    eyes: false,
    blind: true,
    hearing: 1.9,
    speed: { patrol: 1.1, investigate: 3.2, chase: 4.6, lunge: 5.2 },
    headScale: [1.55, 0.55, 1.3],
    grace: 6,
  },
};
