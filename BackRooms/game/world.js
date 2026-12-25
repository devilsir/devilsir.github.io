// =============================================================================
// game/world.js — Gerencia o bioma atual e as transições entre biomas.
// Ao trocar de sala o nível anterior é totalmente descarregado (geometria,
// texturas, materiais, entidades, emissores de áudio).
//
// Transição: "out" (glitch/fade) → carrega com a tela preta → "in" (fade-in +
// cartão de título). Noclips têm 8% de chance de desviar para o Nível !.
// =============================================================================
import { safeLanding } from './level/holes.js';
import { BIOMES, randomBiome } from './biomes.js';
import { buildLevel, LIGHT_RANGE } from './level/index.js';
import { BED_FOR } from './sound-map.js';
import { isEndless, sectionSeed, neighborSection } from './level/sections.js';
import { arrivalSpot, floorLabel } from './level/floors.js';
import { nextSeed } from './seeds.js';
import { placeLost } from './party/house.js';
import { tuneLevel } from './mutators.js';

/** O jogo ficou mais escuro: menos luz ambiente e exposição um pouco menor. */
const AMBIENT = 0.5;
const EXPOSURE = 0.9;
const FOG_DARK = 0.5;

const FIXED_SEEDS = { hub: 7771, shelter_meg: 1011, shelter_bntg: 2022 };


export class World {
  constructor(game) {
    this.game = game;
    this.current = null;
    this.busy = false;
    this.phase = null;
    this.returnInfo = null;
  }

  /** Carrega um bioma imediatamente (sem transição). */
  load(id, { seed, variant, from, drop = false, at = null, partyDrop = false, section = null, quiet = false, arrive = null } = {}) {
    const g = this.game;
    if (this.current) this.current.dispose(g);
    this.current = null;
    g.events.reset();
    if (seed === undefined) seed = id === 'hub' ? FIXED_SEEDS.hub : id === 'shelter' ? FIXED_SEEDS[`shelter_${variant}`] : nextSeed(g.flags, id);
    // nível sem fim: a semente vem da seção (a base continua sendo a da entrada)
    if (isEndless(BIOMES[id])) {
      section = section || { base: seed, sx: 0, sy: 0 };
      seed = sectionSeed(section);
    } else section = null;
    const level = buildLevel(g, id, { seed, variant, quality: g.quality, section });
    this.current = level;
    tuneLevel(g, level); // fitas especiais (game/mutators.js)
    const b = level.biome;

    // atmosfera do bioma
    const out = b.outdoor; // a céu aberto: { fog, ambient, exposure } no lugar da penumbra dos corredores
    g.scene.fog.color.set(b.fog.color).multiplyScalar(out?.fog ?? FOG_DARK);
    g.scene.fog.density = b.fog.density * 1.1;
    g.scene.background.copy(g.scene.fog.color);
    g.hemi.color.set(b.hemi.sky);
    g.hemi.groundColor.set(b.hemi.ground);
    g.hemi.intensity = b.hemi.intensity * (out?.ambient ?? AMBIENT);
    g.baseExposure = b.exposure * (out?.exposure ?? EXPOSURE);
    g.applyExposure();
    g.postfx.uniforms.uGrade.value.set(...b.grade);
    for (const l of g.poolLights) {
      l.distance = b.lights.distance * LIGHT_RANGE;
      l.decay = b.lights.decay;
      l.intensity = 0;
      l.userData.fixture = null;
    }
    g.atmosphere?.onLevelLoad(level);
    g.audio.setAmbience(b.ambience);
    g.audio.setBed?.(BED_FOR[id] ?? null, id === 'emergency' ? 0.5 : 0.3);

    // base construída neste nível (antes do spawn: as peças colidem)
    g.build.onLevelLoad(level);

    // posição de chegada: em frente ao portal que aponta de volta para a origem
    let sp = level.spawn;
    if (from) {
      const back = level.portals.find((p) => this._pointsTo(p.target, from.id, from.variant) && p.position);
      if (back) sp = this._spawnAtPortal(back) || sp;
    }
    // chegou por elevador/escada: na frente do mesmo elevador/escada do andar novo
    if (arrive) sp = arrivalSpot(level, arrive, g) || sp;
    if (at) {
      // caiu por um buraco: célula aberta mais perto, sem buraco (game/level/holes.js)
      if (at.land) at = { ...at, ...safeLanding(level, at.x, at.z) };
      // empurra para fora de paredes/estruturas (o marco pode ter mudado de volta)
      const q = { x: at.x, z: at.z };
      level.collision.resolveCircle(q, 0.34, { player: true });
      sp = { x: q.x, z: q.z, yaw: at.yaw ?? sp.yaw };
    }
    g.player.spawn(sp.x, sp.z, sp.yaw, { drop });
    g.party?.onLevelLoad(level, { drop: drop || partyDrop });
    g.jerry?.onLevelLoad(level); // Jerry domado vem junto; às vezes aparece de no-clip
    g.gear?.onLevelLoad(level); // corda nos buracos; limpa sinalizadores/fogo
    g.remembrance.setCheckpoint(level, sp);
    g.creative?.onLevelLoad();
    g.smiler?.reset();
    g.echo?.reset();
    placeLost(g, level); // Rafa, Lia, Tiago… ou quem foi levado
    g.stats?.onLevelLoad(level);
    g.map?.onLevelLoad(level); // mapa explorado + marcas de giz
    g.saves?.queueAuto();
    if (quiet) return level; // continuação do mesmo nível (outra seção): sem cartão de título
    if (g.footage?.recording) g.footage.toggleRecord();

    const first = !g.flags.discovered.has(id);
    g.flags.discovered.add(id);
    g.quests.onBiomeEnter(id);
    g.ui.titleCard(b, first, variant);
    if (id === 'emergency') g.toast('As luzes ficaram vermelhas. Algo vem atrás de você. CORRA até a porta EXIT!', 5);
    return level;
  }

  _pointsTo(target, id, variant) {
    if (!target) return false;
    if (typeof target === 'string') return target === id;
    return target.biome === id && (!variant || target.variant === variant);
  }

  _spawnAtPortal(p) {
    if (p.mount) {
      const m = p.mount;
      return { x: m.x + m.nx * 1.4, z: m.z + m.nz * 1.4, yaw: Math.atan2(-m.nx, -m.nz) };
    }
    return { x: p.position.x + 1.2, z: p.position.z, yaw: -Math.PI / 2 };
  }

  /** Resolve o destino de um portal. */
  _resolve(target, effect) {
    const cur = this.current;
    let id;
    let variant;
    if (target === 'random') id = randomBiome(cur.id);
    else if (typeof target === 'string') id = target;
    else {
      id = target.biome;
      variant = target.variant;
    }
    // Evento raro: o noclip escorrega para o Corredor de Emergência
    if (effect === 'noclip' && !cur.safe && cur.id !== 'emergency' && Math.random() < 0.08) {
      id = 'emergency';
      variant = undefined;
    }
    return { id, variant };
  }

  /**
   * Inicia uma transição.
   * @param {string|object} target  id | 'random' | {biome, variant, parent}
   * @param {{via?:object, effect?:'noclip'|'door'}} opts
   */
  transition(target, { via, effect = 'door', fall = false } = {}) {
    if (this.busy) return;
    const g = this.game;
    const cur = this.current;
    if (target === 'exit') return g.startEnding(); // porta SAÍDA (game/tapes.js)
    const { id, variant } = this._resolve(target, effect);
    // abrigo: lembra a sala de origem para voltar ao mesmo lugar
    // (com a seção: num nível sem fim a semente sozinha geraria outro labirinto)
    if (id === 'shelter' && typeof target === 'object') this.returnInfo = target.parent === cur.id ? { id: cur.id, seed: cur.seed, section: cur.section || null } : null;
    let seed;
    let section = null;
    if (cur.id === 'shelter' && this.returnInfo && this.returnInfo.id === id) {
      seed = this.returnInfo.seed;
      section = this.returnInfo.section || null;
    }
    g.onBeforeTransition(via);
    this.busy = true;
    this.phase = { stage: 'out', t: 0, dur: effect === 'noclip' ? 1.0 : 0.55, id, variant, seed, section, effect, fall, from: { id: cur.id, variant: cur.variant } };
    g.setState('transition');
    if (effect === 'noclip') g.audio.noclipWhoosh();
  }

  /**
   * Atravessou a costura de uma borda: troca para a seção vizinha do mesmo nível,
   * mantendo a posição (as duas seções compartilham a célula da costura).
   */
  continueSection(side) {
    const cur = this.current;
    if (this.busy || !cur?.section) return;
    const g = this.game;
    const next = neighborSection(cur, side);
    this.busy = true;
    this.phase = { stage: 'out', t: 0, dur: 0.35, id: cur.id, variant: cur.variant, effect: 'section', next };
    g.setState('transition');
  }

  /**
   * Troca de andar no mesmo nível (elevador/escada): mesma seção sx/sy, outro `sf`.
   * @param {number} floor  andar de destino
   * @param {{type:'lift'|'stairs', link:number, effect?:string, hold?:number, onArrive?:Function}} how
   */
  changeFloor(floor, { type, link, effect = 'lift', hold = 0, onArrive = null, at = null } = {}) {
    const cur = this.current;
    if (this.busy || !cur?.section) return false;
    const g = this.game;
    this.busy = true;
    const section = { ...cur.section, sf: floor };
    const dur = effect === 'stairs' ? 0.9 : effect === 'fall' ? 0.35 : 0.65;
    this.phase = { stage: 'out', t: 0, dur, id: cur.id, variant: cur.variant, effect: 'floor', how: effect, hold, section, arrive: at ? null : { type, link, from: cur.section.sf || 0 }, at, onArrive };
    g.setState('transition');
    return true;
  }

  /** Teleporte com escurecimento dentro do mesmo nível (elevador "local"). */
  warp(spot, { hold = 0.8, onArrive = null } = {}) {
    if (this.busy || !this.current) return false;
    this.busy = true;
    this.phase = { stage: 'out', t: 0, dur: 0.6, effect: 'warp', spot, hold, onArrive };
    this.game.setState('transition');
    return true;
  }

  update(dt) {
    const ph = this.phase;
    if (!ph) return;
    const g = this.game;
    const u = g.postfx.uniforms;
    ph.t += dt;
    if (ph.stage === 'out') {
      const k = Math.min(1, ph.t / ph.dur);
      u.uFade.value = k;
      if (ph.effect === 'noclip') u.uGlitch.value = k;
      if (k >= 1 && ph.effect === 'floor') {
        this.load(ph.id, { variant: ph.variant, section: ph.section, arrive: ph.arrive, at: ph.at, drop: ph.how === 'fall', quiet: true });
        ph.onArrive?.(this.current);
        if (ph.how !== 'fall') g.toast(`${floorLabel(ph.section.sf)} — ${this.current.biome.name}`, 3);
        ph.stage = ph.hold ? 'hold' : 'in';
        ph.t = 0;
      } else if (k >= 1 && ph.effect === 'warp') {
        const s = ph.spot;
        const q = { x: s.x, z: s.z };
        this.current.collision.resolveCircle(q, 0.34, { player: true });
        g.player.spawn(q.x, q.z, s.yaw);
        g.party?.onLevelLoad(this.current, {});
        ph.onArrive?.(this.current);
        ph.stage = ph.hold ? 'hold' : 'in';
        ph.t = 0;
      } else if (k >= 1 && ph.effect === 'section') {
        const p = g.player.pos;
        const { section, shift } = ph.next;
        this.load(ph.id, { variant: ph.variant, section, at: { x: p.x + shift.x, z: p.z + shift.z, yaw: g.player.yaw }, quiet: true });
        ph.stage = 'in';
        ph.t = 0;
      } else if (k >= 1) {
        // tela preta: troca de sala (pesado, mas invisível)
        // noclip cai em qualquer lugar do nível novo (de cima, atravessando o teto)
        this.load(ph.id, { seed: ph.seed, section: ph.section, variant: ph.variant, from: ph.effect === 'noclip' ? null : ph.from, drop: ph.fall || (ph.effect === 'noclip' && Math.random() < 0.5) });
        ph.stage = 'in';
        ph.t = 0;
      }
    } else if (ph.stage === 'hold') {
      // viagem no escuro (elevador subindo/descendo)
      u.uFade.value = 1;
      if (ph.t >= ph.hold) {
        ph.stage = 'in';
        ph.t = 0;
      }
    } else {
      const k = Math.min(1, ph.t / (ph.effect === 'section' ? 0.6 : 0.9));
      u.uFade.value = 1 - k;
      u.uGlitch.value = ph.effect === 'noclip' ? (1 - k) * 0.6 : 0;
      if (k >= 1) {
        this.phase = null;
        this.busy = false;
        u.uGlitch.value = 0;
        g.setState('playing');
      }
    }
  }
}

export { BIOMES };
