// =============================================================================
// game/stats.js — Estatísticas e conquistas.
//   - Contadores da partida: flags.stats (vão no save).
//   - Totais de todas as partidas e conquistas: localStorage `backrooms.awards`.
// game.stats.add('chave', n) soma nos dois. As conquistas são conferidas a cada
// 1,5 s (e ao somar) por test(g, s, t): s = partida, t = totais.
// O modo criativo não conta nem libera nada.
// Conquista nova: uma entrada em AWARDS.
// =============================================================================
import { BIOMES } from './biomes.js';
import { ENTRIES } from './camera/bestiary.js';
import { TAPES } from './tapes.js';
import { mut } from './mutators.js';
import { dailyScore } from './daily.js';
import { allTogether } from './party/camp.js';

const KEY = 'backrooms.awards';
const PLACES = Object.keys(BIOMES).length - 1; // o abrigo não conta
const ENTITIES = Object.keys(ENTRIES).filter((k) => ENTRIES[k].kind === 'entity');
const pieces = (g) => [...g.build.store.values()].reduce((n, l) => n + l.length, 0);

const houseFound = (g) => (g.flags.house?.found || []).filter((i) => ['rafa', 'lia', 'tiago'].includes(i)).length;

export const AWARDS = [
  { id: 'noclip', name: 'Fora da realidade', desc: 'Chegue a um segundo nível.', test: (g) => g.flags.discovered.size >= 2 },
  { id: 'places6', name: 'Turista', desc: 'Descubra 6 lugares na mesma partida.', test: (g) => g.flags.discovered.size >= 6, n: (g) => [g.flags.discovered.size, 6] },
  { id: 'placesAll', name: 'Conheço cada carpete', desc: 'Descubra todos os lugares na mesma partida.', test: (g) => [...g.flags.discovered].filter((id) => id !== 'shelter').length >= PLACES, n: (g) => [[...g.flags.discovered].filter((id) => id !== 'shelter').length, PLACES] },
  { id: 'shelter', name: 'Café morno', desc: 'Entre num abrigo.', test: (g) => g.flags.discovered.has('shelter') },
  { id: 'emergency', name: 'Não olhe para trás', desc: 'Escape do corredor vermelho do Nível !.', test: (g, s) => s.emergency > 0 },
  { id: 'hour', name: 'Ainda aqui', desc: 'Passe 1 hora numa partida sem ser lembrado nenhuma vez.', test: (g, s) => g.time() >= 3600 && !s.deaths && !g.remembrance.count },
  { id: 'walk', name: 'Dez mil metros de carpete', desc: 'Ande 10 km (soma de todas as partidas).', test: (g, s, t) => t.meters >= 10000, n: (g, s, t) => [Math.floor(t.meters || 0), 10000] },
  { id: 'cartographer', name: 'Cartógrafo', desc: 'Desenhe 120 trechos do mapa de uma mesma seção.', test: (g) => g.map.count >= 120, n: (g) => [g.map.count, 120] },
  { id: 'chalk', name: 'Migalhas de pão', desc: 'Risque 25 marcas de giz numa partida.', test: (g, s) => s.marks >= 25, n: (g, s) => [s.marks || 0, 25] },
  { id: 'hide', name: 'Prendendo a respiração', desc: 'Fique escondido com uma entidade a menos de 3 metros.', test: (g, s) => s.closeHide > 0 },
  { id: 'escape', name: 'Solta!', desc: 'Escape de um agarrão.', test: (g, s) => s.escapes > 0 },
  { id: 'escape10', name: 'Escorregadio', desc: 'Escape de 10 agarrões (soma de todas as partidas).', test: (g, s, t) => t.escapes >= 10, n: (g, s, t) => [t.escapes || 0, 10] },
  { id: 'smiler', name: 'Sorria de volta', desc: 'Encare o Sorridente até ele desistir.', test: (g, s) => s.smilerCalm > 0 },
  { id: 'photo', name: 'Olhar de cineasta', desc: 'Faça um registro de três estrelas de uma entidade.', test: (g) => ENTITIES.some((k) => (g.footage.bestiary[k]?.best || 0) >= 0.83) },
  { id: 'beasts', name: 'Bestiário completo', desc: `Documente todas as ${ENTITIES.length} entidades.`, test: (g) => ENTITIES.every((k) => g.footage.bestiary[k]), n: (g) => [ENTITIES.filter((k) => g.footage.bestiary[k]).length, ENTITIES.length] },
  { id: 'quest', name: 'Mão na massa', desc: 'Conclua uma missão.', test: (g) => g.quests.done.length >= 1 },
  { id: 'quest10', name: 'Pau para toda obra', desc: 'Conclua 10 missões numa partida.', test: (g) => g.quests.done.length >= 10, n: (g) => [g.quests.done.length, 10] },
  { id: 'builder', name: 'Lar, estranho lar', desc: 'Tenha 20 peças construídas.', test: (g) => pieces(g) >= 20, n: (g) => [pieces(g), 20] },
  { id: 'recruit', name: 'Cabe mais um', desc: 'Recrute alguém que conheceu nas Backrooms.', test: (g) => g.party.members.some((m) => m.char.recruit) },
  { id: 'jerry', name: 'Sementes primeiro', desc: 'Dome Jerry.', test: (g) => g.jerry.tamed },
  { id: 'jerryDeath', name: 'Todos saúdam Jerry', desc: 'Toque em Jerry sem domá-lo.', test: (g, s) => s.jerryDeath > 0 },
  { id: 'rich', name: 'Economia paralela', desc: 'Junte 1000 créditos.', test: (g) => g.economy.money >= 1000, n: (g) => [g.economy.money, 1000] },
  { id: 'copies', name: 'Cópia da cópia', desc: 'Seja lembrado 5 vezes na mesma partida.', test: (g) => g.remembrance.count >= 5, n: (g) => [g.remembrance.count, 5] },
  { id: 'nightmare', name: 'Acordado no pesadelo', desc: 'Passe 30 minutos numa partida em Pesadelo.', test: (g) => g.flags.difficulty === 'hard' && g.time() >= 1800 },
  { id: 'tape1', name: 'Aperte o play', desc: 'Encontre uma fita perdida.', test: (g) => g.tapes.count >= 1 },
  { id: 'tapes', name: 'Sessão completa', desc: `Reúna as ${TAPES.length} fitas perdidas.`, test: (g) => g.tapes.complete, n: (g) => [g.tapes.count, TAPES.length] },
  { id: 'echo', name: 'Essa voz não é sua', desc: 'Desmascare o Eco com a filmadora.', test: (g, s) => s.echoSeen > 0 },
  { id: 'house', name: 'Quem vai lavar a louça?', desc: 'Encontre Rafa, Lia e Tiago na mesma partida.', test: (g) => houseFound(g) >= 3, n: (g) => [houseFound(g), 3] },
  { id: 'dinner', name: 'Sete lugares', desc: 'Junte os sete em volta de uma fogueira, com comida.', test: (g, s) => s.dinner > 0 },
  { id: 'scattered', name: 'Rolo completo', desc: 'Na fita "Cada um por si", junte os seis amigos.', test: (g) => mut(g, 'scattered') && allTogether(g.party) },
  { id: 'daily', name: 'Assinante', desc: 'Faça 600 pontos numa Fita do dia.', test: (g) => !!g.flags.daily && dailyScore(g) >= 600, n: (g) => [g.flags.daily ? dailyScore(g) : 0, 600] },
  { id: 'switch', name: 'Curiosidade', desc: 'Acenda a luz do Nível 6.', test: (g, s) => s.switch > 0 },
  { id: 'dive', name: 'Prenda o ar', desc: 'Chegue às Cavernas passando pelo mar do Nível 7.', test: (g, s) => s.dive > 0 },
  { id: 'toon', name: 'Sessão da meia-noite', desc: 'Sobreviva a uma noite no Nível 94.', test: (g, s) => s.toonNights > 0 },
  { id: 'court', name: 'Janela da alma', desc: 'Saia do Pátio das Janelas.', test: (g, s) => s.courtyard > 0 },
  { id: 'arcade', name: 'Insira ficha', desc: 'Faça a máquina do Nível 40 perguntar o porquê.', test: (g, s) => s.arcadeWhy > 0 },
  { id: 'prize', name: 'Vale um urso', desc: 'Troque fichas por um prêmio com o Pat.', test: (g, s) => s.prizes > 0 },
  { id: 'trapper', name: 'Isca', desc: 'Faça uma entidade cair numa armadilha de urso.', test: (g, s) => s.trapped > 0 },
  { id: 'defuse', name: 'Onde pisa', desc: 'Desarme 10 armadilhas numa partida.', test: (g, s) => s.disarmed >= 10, n: (g, s) => [s.disarmed || 0, 10] },
  { id: 'phone', name: 'Alô?', desc: 'Atenda o telefone.', test: (g, s) => s.phones > 0 },
  { id: 'double', name: 'Bom dia, eu', desc: 'Encontre o seu duplo.', test: (g, s) => s.doubles > 0 },
  { id: 'exit', name: 'A saída', desc: 'Atravesse a porta que não devia existir.', test: (g, s) => s.endings > 0 },
];

export class Stats {
  constructor(game) {
    this.game = game;
    this.t = 1.5;
    this.last = null;
    this.data = { totals: {}, got: {} };
    try {
      Object.assign(this.data, JSON.parse(localStorage.getItem(KEY) || '{}'));
    } catch (e) {
      /* localStorage indisponível */
    }
  }

  /** Contadores desta partida. */
  get run() {
    return (this.game.flags.stats ||= {});
  }
  get totals() {
    return this.data.totals;
  }
  get got() {
    return this.data.got;
  }

  add(key, n = 1) {
    if (this.game.creative?.active) return;
    this.run[key] = (this.run[key] || 0) + n;
    this.totals[key] = (this.totals[key] || 0) + n;
    if (key !== 'meters') this.t = Math.min(this.t, 0.05); // confere já no próximo quadro
  }

  /** Entrou num nível (vivo): saiu do Nível !? */
  onLevelLoad(level) {
    if (this.prev === 'emergency' && level.id !== 'emergency') this.add('emergency');
    this.prev = level.id;
    this.last = null;
  }
  onDeath(cause) {
    this.prev = null;
    this.add('deaths');
    if (cause === 'jerry') this.add('jerryDeath');
  }

  update(dt, level) {
    const g = this.game;
    if (g.creative.active) return;
    const p = g.player;
    if (this.last) {
      const d = Math.hypot(p.pos.x - this.last.x, p.pos.z - this.last.z);
      if (d < 1) this.add('meters', d); // saltos grandes são teleportes
      this.last.x = p.pos.x;
      this.last.z = p.pos.z;
    } else this.last = { x: p.pos.x, z: p.pos.z };
    this.t -= dt;
    if (this.t > 0) return;
    this.t = 1.5;
    if (p.hidden && !this.run.closeHide && level.entities.some((e) => e.active && e.pos.distanceTo(p.pos) < 3)) this.add('closeHide');
    this.check();
    this._store();
  }

  check() {
    const g = this.game;
    if (g.creative.active) return;
    for (const a of AWARDS) {
      if (this.got[a.id] || !a.test(g, this.run, this.totals)) continue;
      this.got[a.id] = Date.now();
      g.ui.toast(`Conquista: ${a.name}`, 5, 'gold');
      g.audio.award?.();
    }
  }

  _store() {
    try {
      localStorage.setItem(KEY, JSON.stringify(this.data));
    } catch (e) {
      /* sem espaço: a conquista vale só nesta sessão */
    }
  }

  /** Apaga conquistas e totais (Opções). */
  wipe() {
    this.data = { totals: {}, got: {} };
    this._store();
  }
}
