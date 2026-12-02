// =============================================================================
// game/party/companion.js — Um amigo controlado pela IA.
//   - 'follow': segue o SEU RASTRO (game/party/follow.js): passa por portas,
//     túneis baixos (agachado), painéis abertos e por cima do que você pulou;
//     agacha quando você agacha; destrava sozinho.
//   - Você se escondeu: eles se escondem também (game/party/hide.js).
//   - Entidade por perto: desviam dela e fogem/escondem-se (game/npc/fear.js);
//     com a ordem "atacar" (G ou conversa) partem para cima dela.
//   - 'wait': fica parado onde está.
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
import { friendshipLine } from '../factions/friendship.js';
import { RECRUIT_CHAT, releaseCompanion } from './recruit.js';
import { ITEMS } from '../items.js';

const GIFTS = { almond_water: 10, ration: 6, sunflower_seeds: 7, battery: 4 };

const _ipos = new THREE.Vector3();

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
      label: () => `Falar com ${self.char.name}`,
      enabled: () => self.visible && !self.hideSpot,
      action: (g) => g.ui.openDialogue(self),
    };
    // diálogo usa a mesma interface dos NPCs (estilo RuneScape)
    this.kind = 'friend';
  }

  get name() {
    return this.char.name;
  }
  get roleLabel() {
    return this.char.recruit ? this.char.role : `amigo · ${this.char.role}`;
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
    if (this.lost) return;
    const g = this.game;
    this.hp -= dmg;
    if (this.pos.distanceTo(g.player.pos) > 25) g.factions.addAffinity(this.char.id, -3); // ferido longe de você: "cadê você?"
    g.audio.fleshHit?.(this.pos);
    g.audio.scream?.(this.pos, this.pos.distanceTo(g.player.pos) > 14);
    if (this.fear?.hidden) this.fear.flushed = true;
    if (this.stealth) this._leaveSpot(); // arrancado do armário
    if (this.fear) this.fear.boost = 3; // adrenalina (fear.js)
    if (this.hp <= 0) return g.party.lose(this, e);
    g.ui.subtitle?.(this.char.name, this.hp < 45 ? 'ME AJUDA! ELE TÁ ME PEGANDO!' : 'AAAH! Ele me acertou!', this.char.color, 2.5);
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
    const rc = this.char.recruit;
    const lines = CHAT[this.char.id] || (rc && RECRUIT_CHAT[rc.faction]) || CHAT._;
    const back = { label: 'Voltar', run: () => this.dialogue() };
    const aff = g.factions.npcAffinity(this.char.id);
    const gifts = Object.keys(GIFTS).filter((id) => g.inventory.has(id));
    return {
      text: `${lines[Math.floor(Math.random() * lines.length)]}

(${friendshipLine(g, this)})`,
      options: [
        this.mode === 'follow'
          ? { label: 'Espera aqui um pouco.', run: () => ((this.mode = 'wait'), { text: 'Tá… mas não demora. Sério.', options: [bye] }) }
          : { label: 'Vem comigo.', run: () => ((this.mode = 'follow'), { text: 'Graças a Deus. Bora.', options: [bye] }) },
        { label: `Deixa que eu sigo daqui (controlar ${this.char.name}).`, run: () => (party.takeControl(this), null) },
        { label: 'Todo mundo me seguindo!', run: () => (party.orderAll('follow'), { text: 'Fechou, grupo junto.', options: [bye] }) },
        { label: 'Todo mundo parado aqui.', run: () => (party.orderAll('wait'), { text: 'Ninguém se mexe. Entendido.', options: [bye] }) },
        party.stance === 'attack'
          ? { label: 'Para de atacar. Só foge dessas coisas.', run: () => (party.setStance(null), { text: 'Graças a Deus. Correr eu sei.', options: [bye] }) }
          : { label: 'Se aparecer uma entidade, a gente ataca junto!', run: () => (party.setStance('attack'), { text: 'Tá maluco? …Tá. Se é pra bater, bate todo mundo junto.', options: [bye] }) },
        { label: 'Você tá bem?', run: () => ({ text: FEEL[Math.floor(Math.random() * FEEL.length)], options: [bye] }) },
        {
          label: 'Bater papo',
          run: () => {
            const now = g.time?.() ?? 0;
            if (now - (this._chatAt ?? -999) < 45) return { text: 'A gente acabou de conversar. Depois a gente fala mais.', options: [back] };
            this._chatAt = now;
            g.factions.addAffinity(this.char.id, 4);
            g.player.sanity = Math.min(1, g.player.sanity + 0.03); // conversar acalma
            const talk = TALK[Math.floor(Math.random() * TALK.length)];
            return { text: `${talk}

(+4 de amizade · ${friendshipLine(g, this)})`, options: [back] };
          },
        },
        ...(gifts.length
          ? [
              {
                label: 'Dar um presente',
                run: () => ({
                  text: 'O que você quer dar?',
                  options: [
                    ...gifts.map((id) => ({
                      label: `Dar 1× ${ITEMS[id].name}`,
                      run: () => {
                        g.inventory.remove(id);
                        g.factions.addAffinity(this.char.id, GIFTS[id]);
                        g.audio.pickup();
                        return { text: `"Pra mim? Valeu mesmo." (+${GIFTS[id]} · ${friendshipLine(g, this)})`, options: [back] };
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
                label: 'Pode seguir seu caminho (sair do grupo)',
                run: () => ({
                  text: aff >= 50 ? '"Sério? …Tá. Se precisar, me procura."' : '"Tá bom. Boa sorte aí."',
                  options: [
                    {
                      label: 'Confirmar: dispensar',
                      run: () => {
                        if (party.controlled === this.char) return { text: 'Não dá para dispensar quem você está controlando.', options: [bye] };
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
      ],
    };
  }

  update(dt, level, leader, i) {
    const rig = this.rig;
    if (!rig) return;
    this.t += dt;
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
    this.crouching = false;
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
      onPanic: (a, mode) => {
        const g = this.game;
        const fight = attack ? ['Pra cima dele!', 'Vem, desgraçado! VEM!', 'Bate junto, bate junto!'][Math.floor(Math.random() * 3)] : 'Sai de perto de mim!';
        const flee = ['CORRE!', 'Tá vindo! TÁ VINDO!', 'Eu vou me esconder!', 'Socorro!'][Math.floor(Math.random() * 4)];
        if (g.player.pos.distanceTo(this.pos) < 25) g.ui.subtitle?.(this.char.name, mode === 'fight' ? fight : flee, this.char.color, 2.2);
      },
    });
    if (fr?.hidden) return rig.update(dt);
    if (fr) {
      moving = fr.moving;
      if (this.stealth) this._leaveSpot();
      this.tc = null;
      this.lastThreat = this.fear?.threat || this.lastThreat;
    } else if (!(this.getUp > 0)) {
      const h = this._hideWithLeader(dt, level, leader);
      if (h?.hidden) return rig.update(dt);
      if (h) moving = h.moving;
      else if (this.mode === 'follow') {
        // a coisa ainda está perto de você: espera agachado em vez de voltar correndo para ela
        const th = this.lastThreat;
        if (th && (!th.active || Math.hypot(th.pos.x - lp.x, th.pos.z - lp.z) > 12 || dist > 24)) this.lastThreat = null;
        if (this.lastThreat && !attack && Math.hypot(th.pos.x - this.pos.x, th.pos.z - this.pos.z) < 16) {
          this.crouching = true;
          this._stuck(dt, false);
        } else moving = this._follow(dt, level, leader, i, this.game.party.trail);
      }
    }
    // afasta dos outros amigos (não se empilham)
    for (const o of this.game.party.members) {
      if (o === this || o.drop > 0) continue;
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
    // parado: olha para você
    if (!moving && dist < 8) {
      const target = Math.atan2(lp.x - this.pos.x, lp.z - this.pos.z);
      this.yaw += Math.atan2(Math.sin(target - this.yaw), Math.cos(target - this.yaw)) * Math.min(1, dt * 3);
    }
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
    } else rig.play(this.crouching && realCrouch ? 'crouch' : 'idle', { fade: 0.35 });
    rig.update(dt);
    this.y = level.floorAt ? Math.max(-0.6, Math.min(0, level.floorAt(this.pos.x, this.pos.z))) : 0;
    // pulinho por cima do que você pulou (mureta, cerca, buraco)
    if (this.hopT !== undefined && this.hopT < 0.5) {
      this.hopT += dt;
      this.y += Math.sin(Math.PI * Math.min(1, this.hopT / 0.5)) * 0.55;
    }
    this._apply();
  }

  _move(tx, tz, speed, dt, level) {
    const dx = tx - this.pos.x;
    const dz = tz - this.pos.z;
    const d = Math.hypot(dx, dz);
    if (d < 0.05) return false;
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

applyMixins(Companion, CompanionFollow, CompanionHide);

/** Falas soltas de cada amigo. */
const CHAT = {
  _: ['Isso não pode ser real. A gente tava jantando agora há pouco.', 'Você ainda tá gravando? …Continua. Alguém precisa ver isso.'],
  nando: ['E aí, chefe. Agora é você quem segue a gente?', 'A roupa de hazmat até que combinou com o lugar, hein.'],
  bia: ['Eu escrevi um filme de terror, não pedi pra morar em um.', 'Se isso fosse roteiro, agora é a hora que alguém se separa do grupo. Então NÃO.', 'O zumbido… dá pra sentir nos dentes.'],
  caio: ['Escuta esse zumbido. 60 hertz. Lâmpada fluorescente velha. Muitas delas.', 'Se ouvir passos que não são nossos, a gente corre. Combinado?', 'Eu trouxe o fone, mas o gravador ficou na mesa. Típico.'],
  duda: ['A luz aqui é horrível. Chapada, amarela, sem sombra nenhuma. Perfeita pra um filme de terror.', 'Tô contando as lâmpadas. Perdi a conta no corredor anterior.', 'Fica com a lanterna ligada perto de mim, por favor.'],
  rafa: ['Eu deixei o forno ligado. É sério, eu deixei o forno ligado.', 'Acho que eu ouvi o Tiago chamando. Mas ele ficou lá em cima…'],
  lia: ['Tá, eu admito. Isso não é efeito especial.', 'Deve ter uma explicação lógica. Deve ter. Né?'],
  tiago: ['Essa casa é minha e eu nunca vi esse porão.', 'Se a gente sair daqui, ninguém conta pra minha mãe.'],
};

const TALK = [
  'Lembra quando a gente achava que isso era só uma creepypasta? Bons tempos.',
  'Quando a gente sair daqui, a primeira coisa que eu vou fazer é abrir uma janela. Uma de verdade.',
  'Obrigado por não me deixar pra trás. Sério.',
  'Às vezes eu conto os passos só pra ter certeza de que ainda sou eu andando.',
  'Se você tivesse que morar num desses níveis, qual seria? …Nenhum. Resposta certa.',
];

const FEEL = ['Não. Mas tô aqui. Vamos.', 'Minhas pernas tremem, mas dá pra andar.', 'Só não me deixa pra trás, tá?', 'Melhor agora que a gente tá junto.'];
