// =============================================================================
// game/party/companion.js — Um amigo controlado pela IA.
//   - 'follow': segue o SEU RASTRO (game/party/follow.js): passa por portas,
//     túneis baixos (agachado), painéis abertos e por cima do que você pulou;
//     agacha quando você agacha; destrava sozinho.
//   - Você se escondeu: eles se escondem também (game/party/hide.js).
//   - Entidade por perto: desviam dela e fogem/escondem-se (game/npc/fear.js);
//     com a ordem "atacar" (G ou conversa) partem para cima dela.
//   - 'wait': fica parado onde está.
//   - Vigiam em volta, avisam do que veem e podem CAIR: game/party/aware.js.
//   - Queda: chega caindo do teto alguns instantes depois de você (Nível 0).
// O "personagem" (char) pode ser trocado: ao assumir o controle de um amigo,
// você e ele trocam de corpo/posição (ver party.js).
// =============================================================================
import * as THREE from 'three';
import { applyMixins } from '../../engine/mixin.js';
import { ensureRig } from './friends.js';
import { CompanionFollow } from './follow.js';
import { CompanionHide } from './hide.js';
import { updateFear, clearFear } from '../npc/fear.js';
import { releaseCompanion } from './recruit.js';
import { ITEMS } from '../items.js';
import { CompanionAware } from './aware.js';
import { CompanionCamp } from './camp.js';
import { TALENTS } from './talents.js';
import { CHAT, TALK, FEEL, REPLY, PANIC, RECRUIT_CHAT } from './lines.js';
import { fill } from '../npc/lines.js';
import { pace } from '../npc/walk.js';
import { express, tickDialogue, bearing } from '../npc/express.js';
import { bodyLayer, turning, flinch } from '../npc/body-layer.js';
import { floorSitPose } from '../cutscene/cast.js';

const GIFTS = { almond_water: 10, ration: 6, sunflower_seeds: 7, battery: 4 };

const pick = (l) => l[Math.floor(Math.random() * l.length)];
const _ipos = new THREE.Vector3();
const _look = new THREE.Vector3();

export class Companion {
  constructor(game, char, slot) {
    this.game = game;
    this.slot = slot;
    this.pos = new THREE.Vector3();
    this.yaw = 0;
    this.mode = 'follow';
    this.path = [];
    this.repath = 0;
    this.drop = 0; // >0: caindo (s até tocar o chão)
    this.dropDelay = 0;
    this.y = 0;
    this.speed = 0;
    this.t = Math.random() * 10;
    this.hp = 100;
    this.lost = false;
    this.fear = null;
    this.setChar(char);
    const self = this;
    this.interactable = {
      get position() {
        return _ipos.set(self.pos.x, 1.4, self.pos.z);
      },
      radius: 2.2,
      facing: 0.45,
      label: () => (self.downed ? `Ajudar ${self.char.name} a levantar` : `Falar com ${self.char.name}`),
      enabled: () => self.visible && !self.hideSpot,
      action: (g) => (self.downed ? self._help() : g.ui.openDialogue(self)),
    };
    // a conversa usa a mesma interface dos NPCs (game/ui/dialogue.js)
    this.kind = 'friend';
  }

  get name() {
    return this.char.name;
  }
  get roleLabel() {
    return this.char.role;
  }
  get visible() {
    return !!this.rig?.root.visible;
  }
  /** Vivo no nível (visível ou escondido num armário). */
  get visibleOrHidden() {
    return !!this.rig && (this.rig.root.visible || !!this.hideSpot);
  }

  /** Atacado por uma entidade (game/prey.js). */
  hurt(dmg, e) {
    if (this.lost || this.downed) return;
    const g = this.game;
    this.hp -= dmg;
    flinch(this, e?.pos);
    if (this.pos.distanceTo(g.player.pos) > 25) g.factions.addAffinity(this.char.id, -3); // ferido longe de você: "cadê você?"
    g.audio.fleshHit?.(this.pos);
    g.audio.scream?.(this.pos, this.pos.distanceTo(g.player.pos) > 14);
    if (this.fear?.hidden) this.fear.flushed = true;
    if (this.stealth) this._leaveSpot(); // arrancado do armário
    if (this.fear) this.fear.boost = 3; // adrenalina (fear.js)
    if (this.hp <= 0) return this._goDown() || g.party.lose(this, e);
    g.ui.subtitle?.(this.char.name, this.hp < 45 ? PANIC.dying : PANIC.hurt, this.char.color, 2.5);
  }

  /** Coragem de cada um (0..1): quem às vezes encara a entidade no soco. */
  get brave() {
    const base = this.char.brave ?? { caio: 0.35, rafa: 0.3, tiago: 0.25, nando: 0.3, bia: 0.12, duda: 0.1, lia: 0.15 }[this.char.id] ?? 0.15;
    // quem gosta muito de você encara o perigo com mais coragem
    return Math.min(0.9, base + Math.max(0, this.game.factions.npcAffinity(this.char.id) - 50) / 250);
  }

  /** Esquece o medo/esconderijo (troca de nível). */
  calm() {
    clearFear(this);
    this._leaveSpot();
    this.tc = null;
    this.lastThreat = null;
  }

  setChar(char) {
    if (this.rig) {
      this.rig.root.visible = false;
      if (this.rig.root.userData.baseSY) this.rig.root.scale.y = this.rig.root.userData.baseSY; // desfaz o "abaixado"
      this.rig.root.rotation.x = 0;
    }
    this.squat = 0;
    this.char = char;
    this.rig = ensureRig(char, this.game.scene);
    if (this.rig) this.rig.root.visible = this.dropDelay <= 0;
  }

  place(x, z, yaw = 0) {
    this.pos.set(x, 0, z);
    this.yaw = yaw;
    this.path = [];
    this._apply();
  }

  /** Começa a cair do teto daqui a `delay` s. */
  fallIn(delay) {
    this.dropDelay = delay;
    this.drop = 0;
    if (this.rig) this.rig.root.visible = false;
  }

  _apply() {
    if (!this.rig) return;
    this.rig.root.position.set(this.pos.x, this.y, this.pos.z);
    this.rig.root.rotation.y = this.yaw;
  }

  /** Diálogo (nó raiz). */
  dialogue() {
    const g = this.game;
    const party = g.party;
    const bye = { label: 'Nada, deixa pra lá.', run: () => null };
    const id = this.char.id;
    const rc = this.char.recruit;
    const back = { label: 'Voltar', run: () => this._dialogueRoot(true) };
    const aff = g.factions.npcAffinity(id);
    const gifts = Object.keys(GIFTS).filter((k) => g.inventory.has(k));
    this._dialogueRoot = (again) => ({ text: again ? pick(REPLY.more) : pick(CHAT[id] || (rc && RECRUIT_CHAT[rc.faction]) || CHAT._), options: root() });
    // ---- ordens
    const orders = () => ({
      text: REPLY.orders,
      options: [
        this.mode === 'follow'
          ? { label: 'Espera aqui um pouco.', run: () => ((this.mode = 'wait'), { text: REPLY.wait, options: [back, bye] }) }
          : { label: 'Vem comigo.', run: () => ((this.mode = 'follow'), { text: REPLY.follow, mood: 'yes', options: [back, bye] }) },
        { label: 'Todo mundo comigo!', tone: 'join', run: () => (party.orderAll('follow'), { text: REPLY.allFollow, mood: 'yes', options: [back, bye] }) },
        { label: 'Todo mundo parado aqui.', run: () => (party.orderAll('wait'), { text: REPLY.allWait, mood: 'yes', options: [back, bye] }) },
        party.stance === 'attack'
          ? { label: 'Chega de brigar. Só foge dessas coisas.', tone: 'talk', run: () => (party.setStance(null), { text: REPLY.calm, mood: 'happy', options: [back, bye] }) }
          : { label: 'Se aparecer alguma coisa, a gente ataca junto.', tone: 'bad', run: () => (party.setStance('attack'), { text: REPLY.attack, mood: 'scared', options: [back, bye] }) },
        { label: `Deixa que eu sigo daqui. (controlar ${this.char.name})`, tone: 'talk', run: () => (party.takeControl(this), null) },
        back,
      ],
    });
    // ---- conversa
    const chat = () => {
      const now = g.time?.() ?? 0;
      if (now - (this._chatAt ?? -999) < 45) return { text: REPLY.enough, options: [back] };
      this._chatAt = now;
      g.factions.addAffinity(id, 4);
      g.player.sanity = Math.min(1, g.player.sanity + 0.03); // conversar acalma
      const list = [...(TALK[id] || []), ...TALK._];
      this._said ??= Math.floor(Math.random() * list.length);
      return { text: rc ? pick(RECRUIT_CHAT[rc.faction] || TALK._) : list[this._said++ % list.length], options: [back, bye] };
    };
    const root = () => [
      { label: 'E aí, como você tá?', run: chat },
      { label: 'Você tá bem?', run: () => ({ text: pick(FEEL), mood: this.hp < 60 ? 'scared' : undefined, options: [back, bye] }) },
      { label: 'Ordens…', say: '', tone: 'join', run: orders },
      ...(TALENTS[id] ? [{ label: 'Me lembra: qual é o seu talento?', run: () => ({ text: `(${TALENTS[id].name}: ${TALENTS[id].desc}. Vale com ${this.char.name} por perto.)`, options: [back, bye] }) }] : []),
      ...(gifts.length
        ? [
            {
              label: 'Trouxe uma coisa pra você.',
              run: () => ({
                text: '(O que você quer dar?)',
                options: [
                  ...gifts.map((k) => ({
                    label: `Dar 1× ${ITEMS[k].name}`,
                    say: 'Toma, é seu.',
                    tone: 'gift',
                    run: () => {
                      g.inventory.remove(k);
                      g.factions.addAffinity(id, GIFTS[k]);
                      g.audio.pickup();
                      return { text: REPLY.gift, mood: 'happy', options: [back] };
                    },
                  })),
                  back,
                ],
              }),
            },
          ]
        : []),
      ...(rc
        ? [
            {
              label: 'Pode seguir seu caminho. Obrigado por tudo.',
              tone: 'leave',
              run: () => ({
                text: aff >= 50 ? REPLY.byeFriend : REPLY.bye,
                options: [
                  {
                    label: 'Confirmar: dispensar',
                    run: () => {
                      if (party.controlled === this.char) return { text: '(Não dá para dispensar quem você está controlando.)', options: [bye] };
                      releaseCompanion(g, this);
                      g.toast(`${this.char.name} saiu do grupo e agora anda por conta própria.`, 3);
                      return null;
                    },
                  },
                  back,
                ],
              }),
            },
          ]
        : []),
      bye,
    ];
    return this._dialogueRoot(false);
  }

  update(dt, level, leader, i) {
    const rig = this.rig;
    if (!rig) return;
    this.t += dt;
    // ---- caído: espera ajuda (aware.js)
    if (this.downed) {
      this.downT -= dt;
      if (this.downT <= 0) return this.game.party.lose(this);
      rig.root.rotation.x = 0;
      rig.play('idle', { fade: 0.3, timeScale: 1.6 });
      rig.update(dt);
      this.y = 0;
      this._apply();
      floorSitPose(rig);
      express(this, rig, this.game, dt, { look: _look.set(leader.pos.x, 1.5, leader.pos.z), fear: 0.8 });
      return;
    }
    // ---- queda do teto
    if (this.dropDelay > 0) {
      this.dropDelay -= dt;
      if (this.dropDelay > 0) return;
      this.drop = 1;
      this.y = (level.maze.height ?? 3) - 0.2;
      rig.root.visible = true;
      this.vy = 0;
    }
    if (this.drop > 0) {
      this.vy -= 18 * dt;
      this.y += this.vy * dt;
      if (this.y <= 0) {
        this.y = 0;
        this.drop = 0;
        this.game.audio.impact?.();
        this.game.makeNoise(this.pos.x, this.pos.z, 8);
        this.getUp = 0.9;
      }
      rig.play('idle', { fade: 0.1 });
      rig.root.rotation.x = Math.min(1.2, (1 - this.y / 3) * 0.6);
      rig.update(dt);
      this._apply();
      return;
    }
    if (this.getUp > 0) {
      this.getUp -= dt;
      rig.root.rotation.x = Math.max(0, this.getUp) * 1.3; // levantando
    } else rig.root.rotation.x = (this.squat || 0) * 0.22; // abaixado: corpo inclinado para frente
    this.hp = Math.min(100, this.hp + dt * 1.2);

    let moving = false;
    let gaze = null;
    let sit = false;
    this.crouching = false;
    this.speedMul = this.hp < 45 && !(this.fear?.boost > 0) ? 0.82 : 1; // ferido: manca atrás de você
    const lp = leader.pos;
    const dist = Math.hypot(lp.x - this.pos.x, lp.z - this.pos.z);
    // ---- escondido num armário junto com você: fica lá até você sair
    if (this.stealth?.hidden) {
      const h = this._hideWithLeader(dt, level, leader);
      if (h?.hidden) return rig.update(dt);
    }
    // ---- medo: entidade por perto → desvia/foge/esconde-se, ou ataca se você mandou (game/npc/fear.js)
    const attack = this.game.party.stance === 'attack';
    const fr = this.getUp > 0 || this.game.creative?.freezeAI ? null : updateFear(this, this.game, level, dt, {
      brave: this.brave,
      armed: !!this.char.armed,
      attack,
      speed: 4.3,
      anchor: this.mode === 'follow' ? lp : null, // foge para o seu lado, não para o fim do mapa
      regroup: (e) => this._regroup(e, dt, level, leader, i, dist),
      onPanic: (a, mode, e) => {
        const g = this.game;
        if (mode === 'quiet') {
          // ela ainda não viu ninguém: cochicha (e o grupo não repete o aviso)
          const now = g.time();
          if (now < (g.party.quietUntil ?? 0) || g.player.pos.distanceTo(this.pos) > 12) return;
          g.party.quietUntil = now + 6;
          e._calledAt = now;
          return g.ui.subtitle?.(this.char.name, fill(PANIC.quiet, bearing(g, e.pos)), this.char.color, 2.4);
        }
        const fight = attack ? pick(PANIC.attack) : PANIC.fight;
        const flee = pick(PANIC.flee);
        // um grita por vez: quem fala dentro de 2 s não é atropelado pelo próximo
        const now = g.time();
        if (now < (g.party.quietUntil ?? 0) - 2 || g.player.pos.distanceTo(this.pos) > 25) return;
        g.party.quietUntil = now + 4;
        g.ui.subtitle?.(this.char.name, mode === 'fight' ? fight : flee, this.char.color, 2.2);
      },
    });
    if (!fr) this.regrouping = false;
    if (fr?.hidden) return rig.update(dt);
    if (fr) {
      moving = fr.moving;
      if (!this.regrouping) {
        this.crouching = this.sneaking;
        this.tc = null;
      }
      if (this.stealth) this._leaveSpot();
      this.lastThreat = this.fear?.threat || this.lastThreat;
    } else if (!(this.getUp > 0)) {
      const h = this._hideWithLeader(dt, level, leader);
      if (h?.hidden) return rig.update(dt);
      const camp = h ? null : this._camp(dt, level);
      if (h) moving = h.moving;
      else if (camp) {
        moving = camp.moving;
        sit = camp.sit;
      }
      else if (this.mode === 'follow') {
        // a coisa ainda está perto de você: espera agachado em vez de voltar correndo para ela
        const th = this.lastThreat;
        if (th && (!th.active || Math.hypot(th.pos.x - lp.x, th.pos.z - lp.z) > 12 || dist > 14)) this.lastThreat = null;
        if (this.lastThreat && !attack && Math.hypot(th.pos.x - this.pos.x, th.pos.z - this.pos.z) < 16) {
          this.crouching = true;
          this._stuck(dt, false);
        } else moving = this._follow(dt, level, leader, i, this.game.party.trail);
      }
    }
    if (!sit) {
      this.seated = false;
      if (!this.game.party.camp) this.seatT = 0;
    }
    // afasta dos outros amigos (não se empilham)
    for (const o of this.game.party.members) {
      if (o === this || o.drop > 0 || sit) continue;
      const dx = this.pos.x - o.pos.x;
      const dz = this.pos.z - o.pos.z;
      const d = Math.hypot(dx, dz);
      if (d > 0.01 && d < 0.65) {
        const p = { x: this.pos.x + (dx / d) * (0.65 - d) * 0.5, z: this.pos.z + (dz / d) * (0.65 - d) * 0.5 };
        level.collision.resolveCircle(p, 0.28, this.colMode);
        this.pos.x = p.x;
        this.pos.z = p.z;
      }
    }
    // com medo: não tira o olho dela; parado: vigia em volta (aware.js); andando: olha de relance para você
    const danger = this.fear?.mode ? this.fear.threat : this.lastThreat;
    if (danger?.active) gaze = _look.set(danger.pos.x, 1.6, danger.pos.z);
    else if (sit) {
      // na roda: olha para quem fala, para o fogo, de vez em quando para você
      const c = this.game.party.camp;
      const sp = c.speaker;
      if (this.game.ui.subT > 0 && sp && sp !== this) gaze = _look.set(sp.pos.x, 0.85, sp.pos.z);
      else if (Math.sin(this.t * 0.4 + this.slot * 1.7) > 0.5) gaze = _look.set(lp.x, 1.5, lp.z);
      else gaze = _look.set(c.fire.center.x, 0.35, c.fire.center.z);
    }
    else if (!moving) gaze = this._idleGaze(dt, level, leader, i, this.game.party.members.length);
    else if (Math.sin(this.t * 0.7 + this.slot * 2) > 0.75) gaze = _look.set(lp.x, 1.5, lp.z);
    this.walking = moving;
    // animação
    // agachado: Rocketbox tem a pose de verdade; nos outros modelos (Michelle, RPM) o
    // clipe retargetado sai quebrado, então eles andam normal com o corpo abaixado
    const realCrouch = rig.has('crouchWalk') || (!!rig.rocketbox && rig.has('crouch'));
    const squat = this.crouching && !realCrouch;
    this.squat = THREE.MathUtils.damp(this.squat || 0, squat ? 1 : 0, 10, dt);
    const sy = (rig.root.userData.baseSY ??= rig.root.scale.y);
    rig.root.scale.y = sy * (1 - this.squat * 0.3);
    if (moving && this.crouching && realCrouch) {
      const cw = rig.has('crouchWalk');
      rig.play(cw ? 'crouchWalk' : 'crouch', { timeScale: cw ? THREE.MathUtils.clamp(this.speed / 1.1, 0.5, 1.6) : 1, fade: 0.25 });
    } else if (moving) {
      const run = this.speed > 3 && rig.has('run');
      rig.play(run ? 'run' : 'walk', { timeScale: THREE.MathUtils.clamp(this.speed / rig.gait(run ? 'run' : 'walk'), 0.6, 1.6), fade: 0.25 });
    } else {
      const speaking = this.game.ui.speaking?.name === this.char.name && this.game.ui.subT > 0;
      if (!this.crouching && turning(this)) rig.play('walk', { timeScale: 0.7, fade: 0.2 });
      else rig.play(this.crouching && realCrouch ? 'crouch' : speaking && rig.has('talk') ? 'talk' : 'idle', { fade: 0.35 });
    }
    rig.update(dt);
    this.y = level.floorAt ? Math.max(-0.6, Math.min(0, level.floorAt(this.pos.x, this.pos.z))) : 0;
    // pulinho por cima do que você pulou (mureta, cerca, buraco)
    if (this.hopT !== undefined && this.hopT < 0.5) {
      this.hopT += dt;
      this.y += Math.sin(Math.PI * Math.min(1, this.hopT / 0.5)) * 0.55;
    }
    this._apply();
    if (sit) floorSitPose(rig);
    else bodyLayer(this, rig, dt, { moving, fear: danger?.active ? 0.8 : 0, tired: this.hp < 45 ? 1 : 0 });
    express(this, rig, this.game, dt, { look: gaze, amount: moving ? 0.6 : 0.9, fear: danger?.active ? 0.9 : this.hp < 45 ? 0.4 : 0, sad: this.hp < 45 ? 0.5 : 0, smile: sit ? 0.45 : 0 });
  }

  /**
   * Fugindo, mas você já se afastou: corre atrás de você em vez de escolher um
   * canto qualquer. Com a entidade no caminho (indo atrás de você), mantém uns
   * 8–10 m dela: perto demais foge, no meio-termo espera, longe volta a seguir.
   */
  _regroup(e, dt, level, leader, i, dist) {
    const was = this.regrouping;
    this.regrouping = false;
    if (this.mode !== 'follow' || this.game.player.hidden || dist < (was ? 4 : 8)) return null;
    const lx = (leader.pos.x - this.pos.x) / dist;
    const lz = (leader.pos.z - this.pos.z) / dist;
    const ex = e.pos.x - this.pos.x;
    const ez = e.pos.z - this.pos.z;
    const ed = Math.hypot(ex, ez) || 1;
    if (ed < dist && (lx * ex + lz * ez) / ed > 0.5) {
      if (ed < 7.5 || e.prey) return null; // teria de passar por ela
      if (ed < 9.5) {
        this.regrouping = true;
        this.crouching = true;
        this._stuck(dt, false);
        return { moving: false };
      }
    }
    this.regrouping = true;
    return { moving: this._follow(dt, level, leader, i, this.game.party.trail) };
  }

  /** Conversando com você (o resto do mundo está parado): core/loop.js, estado 'ui'. */
  tickDialogue(dt) {
    if (this.rig && this.visible) tickDialogue(this, this.rig, this.game, dt);
  }

  _move(tx, tz, speed, dt, level) {
    const dx = tx - this.pos.x;
    const dz = tz - this.pos.z;
    const d = Math.hypot(dx, dz);
    if (d < 0.05) return false;
    speed = pace(this, speed * (this.speedMul ?? 1), dt);
    this.speed = speed;
    const step = Math.min(d, speed * dt);
    let ux = dx / d;
    let uz = dz / d;
    // desvia das entidades (a não ser partindo para cima delas)
    if (this.fear?.mode !== 'fight') {
      for (const e of level.entities) {
        if (!e.active) continue;
        const ex = this.pos.x - e.pos.x;
        const ez = this.pos.z - e.pos.z;
        const ed = Math.hypot(ex, ez);
        if (ed > 3.2 || ed < 0.01) continue;
        const w = ((3.2 - ed) / 3.2) * 1.8;
        ux += (ex / ed) * w;
        uz += (ez / ed) * w;
      }
      const ul = Math.hypot(ux, uz) || 1;
      ux /= ul;
      uz /= ul;
    }
    const p = { x: this.pos.x + ux * step, z: this.pos.z + uz * step };
    level.collision.resolveCircle(p, 0.28, this.colMode);
    this.pos.x = p.x;
    this.pos.z = p.z;
    const target = Math.atan2(ux, uz);
    this.yaw += Math.atan2(Math.sin(target - this.yaw), Math.cos(target - this.yaw)) * Math.min(1, dt * 7);
    return true;
  }

  hide() {
    if (this.rig) this.rig.root.visible = false;
  }
}

applyMixins(Companion, CompanionFollow, CompanionHide, CompanionAware, CompanionCamp);



