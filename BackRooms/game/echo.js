// =============================================================================
// game/echo.js — O Eco: chama com a voz de quem você ama.
// De longe, fora da vista, ele repete falas do jantar (as gravações da introdução,
// game/cutscene/voices.js) com a voz de um amigo que NÃO está com você — ou, pior,
// de um que está. A pista: ele só sabe repetir o jantar; gente de verdade fala do
// que está acontecendo agora (game/party/house.js).
//   - Fica parado de costas para você. Chegar perto, ou segurar a lanterna nele:
//     vira o rosto, grita (chama as entidades), tira sanidade e te caça por 22 s.
//   - Pela FILMADORA (V) aparece o que ele é. Enquadrado por um instante, sabe que
//     foi visto e vai embora. Dá para fotografar (diário: "O Eco").
//   - Ignorado, desiste depois de um tempo.
// Comando: evento eco. Reações do grupo: ECHO em game/party/lines.js.
// =============================================================================
import * as THREE from 'three';
import { createRig } from './models.js';
import { figure } from './scares.js';
import { difficulty, tuneEntity } from './difficulty.js';
import { mut } from './mutators.js';
import { byId } from './party/friends.js';
import { IntroVoices } from './cutscene/voices.js';
import { voiceBusy } from './voice/turn.js';
import { guessDuration } from './cutscene/script.js';
import { talentOf } from './party/talents.js';
import { bearing } from './npc/express.js';
import { ECHO } from './party/lines.js';
import { worldToCell, cellCenter, bfs } from '../engine/maze.js';
import { Stalker } from '../engine/entity/index.js';

/** Falas do jantar (o texto precisa ser igual ao do roteiro para achar a voz). */
const LINES = {
  tiago: ['Mais lasanha, alguém? O Rafa caprichou hoje.', 'Cuidado com o tapete do corredor, ele escorrega!', 'Onde você arrumou uma filmadora dessas?'],
  rafa: ['Eu cozinhei! Eu não lavo NADA!', 'Caprichei nada, é congelada. Mas tá quente, que é o que importa.', 'Ah, que ótimo. Começou o filme de terror.'],
  lia: ['Você jurou no último também.', 'E aí, esse filme sai ou não sai? É o terceiro jantar falando disso.', 'Isso é roupa de dedetizador, Nando.'],
  bia: ['Oi, mãe!', 'É perfeito. Parece que saiu direto de uma fita perdida.', 'O roteiro tá pronto! Um grupo de amigos some num lugar que não existe…'],
  caio: ['Tá gravando?', 'Que zumbido é esse? Tá entrando no microfone…', 'O som é comigo. Já gravei o zumbido da geladeira. Ficou assustador.'],
  duda: ['Só falta o diretor parar de enrolar. Né, Nando?', 'Liga essa câmera! Bora testar a luz no corredor.', 'Espera… a luz tá piscando sozinha. Não fui eu.'],
};
const TURN = 0.75; // s virando a cabeça antes do grito
const HUNT = 22; // s caçando depois de descoberto
const pick = (l) => l[Math.floor(Math.random() * l.length)];
const _v = new THREE.Vector3();
const _d = new THREE.Vector3();

export class EchoSystem {
  constructor(game) {
    this.game = game;
    this.e = null;
    this.hunter = null;
    this.cool = 170;
  }

  /** Troca de nível. */
  reset() {
    this.vanish();
    this.hunter = null;
    this.cool = Math.max(this.cool, 45 + Math.random() * 40);
  }
  newGame() {
    this.reset();
    this.cool = 170 + Math.random() * 90;
  }

  /** De quem é a voz: quem não está com você (mais provável) ou quem está. */
  _who() {
    const g = this.game;
    const here = new Set([...g.party.members.map((m) => m.char.id), g.party.controlled.id]);
    const ids = Object.keys(LINES);
    const away = ids.filter((id) => !here.has(id));
    const near = ids.filter((id) => here.has(id) && id !== g.party.controlled.id);
    return pick(away.length && (Math.random() < 0.72 || !near.length) ? away : near.length ? near : ids);
  }

  /** Aparece fora da vista, a uns passos de corredor. force = console/evento. */
  spawn(level, force = false) {
    if (this.e || level.safe || level.id === 'emergency') return false;
    const g = this.game;
    const p = g.player.pos;
    const m = level.maze;
    const from = worldToCell(m, p.x, p.z);
    const dist = bfs(m, from.x, from.y);
    const spots = [];
    for (let i = 0; i < dist.length; i++) {
      if (dist[i] < 3 || dist[i] > 8 || m.solid[i]) continue;
      const c = cellCenter(m, i % m.W, Math.floor(i / m.W));
      const d = Math.hypot(c.x - p.x, c.z - p.z);
      if (d < 9 || d > 26 || level.collision.overlaps(c.x, c.z, 0.35)) continue;
      if (level.collision.segmentBlocked(p.x, p.z, c.x, c.z)) spots.push(c);
    }
    if (!spots.length) return false;
    const c = pick(spots);
    const id = this._who();
    const char = byId(id);
    const rig = createRig(char.model);
    if (!rig) return false;
    const fig = figure(true); // o que a filmadora mostra
    const group = new THREE.Group();
    group.add(rig.root, fig.g);
    group.position.set(c.x, 0, c.z);
    level.group.add(group);
    rig.play('idle');
    this.voices ||= IntroVoices.get(g.audio);
    this.e = { level, id, char, rig, fig, group, pos: group.position, yaw: 0, t: 0, callT: 1.2, calls: 0, lit: 0, framed: 0, turn: 0, life: 85, reactT: 0, lines: [...LINES[id]].sort(() => Math.random() - 0.5), forced: force };
    this._face(1);
    return true;
  }

  vanish() {
    const e = this.e;
    if (!e) return;
    this.e = null;
    e.group.parent?.remove(e.group);
    e.rig.dispose();
    e.fig.g.traverse((o) => o.geometry?.dispose());
    e.fig.mats.forEach((m) => m.dispose());
  }

  /** Sempre de costas para você. */
  _face(k) {
    const e = this.e;
    const p = this.game.player.pos;
    const away = Math.atan2(e.pos.x - p.x, e.pos.z - p.z);
    e.yaw += Math.atan2(Math.sin(away - e.yaw), Math.cos(away - e.yaw)) * k;
    e.rig.root.rotation.y = e.yaw;
    e.fig.g.rotation.y = e.yaw + Math.PI; // na filmadora ele está olhando para você
  }

  _call() {
    const g = this.game;
    const e = this.e;
    if (voiceBusy(0.4) || g.ui.subT > 0) return void (e.callT = 0.5); // espera a vez: ele quer ser ouvido
    const text = e.lines[e.calls % e.lines.length];
    e.calls++;
    const wrong = e.calls > 2; // a cada repetição a voz estraga um pouco
    const dur = this.voices.play(e.id, text, { pos: { x: e.pos.x, y: 1.6, z: e.pos.z }, rate: wrong ? 0.86 : 0.97, gain: 1.5, wet: 0.5 }) || guessDuration(text);
    g.ui.subtitle(`${e.char.name}?`, wrong ? text.replace(/(\S+?)[.!?…]*$/, '$1… $1… $1') : text, '#a9a493', dur + 0.4, { voiced: true });
    e.callT = dur + 7 + Math.random() * 5;
    if (e.calls === 1) e.reactT = dur + 0.9;
  }

  /** Alguém do grupo comenta a voz. */
  _react() {
    const g = this.game;
    const e = this.e;
    const crew = g.party.members.filter((m) => m.visible && !m.downed && m.pos.distanceTo(g.player.pos) < 12);
    if (!crew.length) return;
    const self = crew.find((m) => m.char.id === e.id);
    const ear = talentOf(g, 'caio') || talentOf(g, 'lia');
    let who = self || pick(crew);
    let text = pick(self ? ECHO.self : ECHO.far);
    if (!self && ear && ear.char && Math.random() < 0.6) {
      who = ear;
      text = ECHO[ear.char.id];
    }
    g.ui.subtitle(who.char.name, text, who.char.color, 3.2);
    g.party.quietUntil = g.time() + 5;
  }

  update(dt, level) {
    const g = this.game;
    const p = g.player;
    this._hunt(dt, level);
    const off = g.creative.freezeAI || g.creative.invisible;
    const e = this.e;
    if (!e) {
      if (off || level.safe || level.id === 'emergency' || p.hidden) return;
      this.cool -= dt * difficulty(g).smiler * (mut(g, 'choir') ? 3.5 : 1);
      if (this.cool > 0) return;
      const busy = g.smiler.s || this.hunter || level.entities.some((n) => n.active && (n.state === 'chase' || n.pos.distanceTo(p.pos) < 12));
      this.cool = !busy && this.spawn(level) ? 230 + Math.random() * 150 : 12;
      return;
    }
    if (e.level !== level) return this.vanish();
    e.t += dt;
    e.life -= dt;
    e.rig.update(dt);
    e.rig.root.visible = !g.camOn; // a filmadora não mente
    e.fig.g.visible = g.camOn;
    e.fig.g.position.y = Math.sin(e.t * 1.3) * 0.02;
    const dist = Math.hypot(p.pos.x - e.pos.x, p.pos.z - e.pos.z);
    if (e.turn > 0) return this._turning(dt, level);
    this._face(Math.min(1, dt * 1.6));

    if (e.reactT > 0 && (e.reactT -= dt) <= 0) this._react();
    const seen = !level.collision.segmentBlocked(p.pos.x, p.pos.z, e.pos.x, e.pos.z);
    // perto e à vista, ele se cala: só o zumbido
    if (!(seen && dist < 8)) {
      e.callT -= dt;
      if (e.callT <= 0 && dist < 34) this._call();
    }
    if (off) return;
    g.camera.getWorldDirection(_d);
    _v.set(e.pos.x - g.camera.position.x, 1.3 - g.camera.position.y, e.pos.z - g.camera.position.z);
    const d3 = _v.length() || 1;
    const facing = _v.dot(_d) / d3;
    // enquadrado pela filmadora: sabe que foi visto
    e.framed = g.camOn && seen && facing > 0.9 && dist < 20 ? e.framed + dt : Math.max(0, e.framed - dt);
    if (e.framed > 0.35 && !e.known) {
      e.known = true;
      g.audio.sting?.(0.5);
      g.postfx.uniforms.uGlitch.value = 0.45;
      if (!g.flags.echoSeen) {
        g.flags.echoSeen = true;
        g.toast('Na filmadora não é quem parecia ser. Fotografe, se tiver coragem. Ele vai embora quando se sente visto.', 6);
        g.flags.journalTips.add('O Eco: imita a voz dos seus amigos, mas só repete frases do jantar. Olhe pela filmadora antes de chegar perto.');
      }
    }
    if (e.framed > 3.2) {
      g.stats.add('echoSeen');
      p.sanity = Math.min(1, p.sanity + 0.06);
      g.audio.staticBurst();
      g.toast('A imagem treme. Quando volta, não há mais ninguém ali.', 3.5);
      return this.vanish();
    }
    const lit = !g.camOn && p.flashOn && seen && dist < 9 && facing > 0.96;
    e.lit = lit ? e.lit + dt : Math.max(0, e.lit - dt * 0.5);
    if (seen && (dist < 2.4 || e.lit > 1.8)) {
      e.turn = TURN;
      e.rig.root.visible = true;
      g.audio.duckTo?.(0.05, 1.5, 0.2);
      return;
    }
    if (e.life <= 0 || dist > 40) this.vanish(); // ninguém veio
  }

  /** A cabeça vira para trás. Depois, o grito. */
  _turning(dt, level) {
    const g = this.game;
    const e = this.e;
    e.turn -= dt;
    const k = 1 - Math.max(0, e.turn) / TURN;
    const head = e.rig.bone('Head');
    if (head) e.rig.keep(head).rotateY(Math.PI * k * k);
    if (e.turn > 0) return;
    const { pos, id } = e;
    const p = g.player;
    this.voices.play(id, e.lines[0], { pos: { x: pos.x, y: 1.6, z: pos.z }, rate: 0.5, gain: 1.8, wet: 0.8 });
    g.audio.horrorHit?.(0.8);
    g.audio.playSample?.('screech', { gain: 0.6, duration: 1.4, fadeOut: 0.5 });
    g.postfx.uniforms.uGlitch.value = 0.9;
    g.shake = 0.6;
    p.sanity = Math.max(0.02, p.sanity - 0.14 * difficulty(g).drain * (talentOf(g, 'lia') ? 0.5 : 1));
    g.stats.add('echoTrap');
    g.ui.subtitle(`${e.char.name}?`, 'NANDO.', '#d84a4a', 1.8, { voiced: true });
    if (!g.flags.echoTrap) {
      g.flags.echoTrap = true;
      g.flags.journalTips.add('O Eco: aquilo não era quem parecia. Ele só repete o que foi dito no jantar. Da próxima vez, olhe pela filmadora (V) antes de chegar perto.');
    }
    this.vanish();
    // o que estava ali agora corre
    const h = new Stalker(g.scene, g.sprite, g.audio, { name: 'O Eco', grace: 1.1, hp: 150, eyeColor: [12, 11, 9], speed: { patrol: 1.6, investigate: 3, chase: 4.3, lunge: 5.2 } });
    h.reset(level.maze, level.collision, worldToCell(level.maze, pos.x, pos.z));
    h.pos.set(pos.x, 0, pos.z);
    tuneEntity(h, difficulty(g));
    h.state = 'chase';
    h.alert = 1;
    h.lastSeen = { x: p.pos.x, z: p.pos.z };
    level.entities.push(h);
    this.hunter = { h, t: HUNT, level };
    g.makeNoise(pos.x, pos.z, 26);
  }

  /** O Eco solto dura pouco: some quando o tempo acaba. */
  _hunt(dt, level) {
    const c = this.hunter;
    if (!c) return;
    const { h } = c;
    c.t -= dt;
    if (c.level === level && c.t > 0 && !(h.gone > 0)) return;
    this.hunter = null;
    if (c.level !== level) return;
    if (!(h.gone > 0)) this.game.audio.staticBurst();
    const i = level.entities.indexOf(h);
    if (i >= 0) level.entities.splice(i, 1);
    h.dispose();
  }

  /** Onde está a voz (avisos do grupo). */
  where() {
    return this.e ? bearing(this.game, this.e.pos) : '';
  }
}
