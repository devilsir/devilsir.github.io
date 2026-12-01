// =============================================================================
// game/party/companion.js — Um amigo controlado pela IA.
//   - 'follow': segue quem você controla em formação (pathfinding pela grade
//     quando a linha reta está bloqueada; corre se ficar longe; reaparece atrás
//     de você se ficar muito para trás).
//   - 'wait': fica parado onde está.
//   - Queda: chega caindo do teto alguns instantes depois de você (Nível 0).
// O "personagem" (char) pode ser trocado: ao assumir o controle de um amigo,
// você e ele trocam de corpo/posição (ver party.js).
// =============================================================================
import * as THREE from 'three';
import { worldToCell, cellCenter, findPath } from '../../engine/maze.js';
import { ensureRig } from './friends.js';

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
    this.setChar(char);
    const self = this;
    this.interactable = {
      get position() {
        return _ipos.set(self.pos.x, 1.4, self.pos.z);
      },
      radius: 2.2,
      facing: 0.45,
      label: () => `Falar com ${self.char.name}`,
      enabled: () => self.visible,
      action: (g) => g.ui.openDialogue(self),
    };
    // diálogo usa a mesma interface dos NPCs (estilo RuneScape)
    this.kind = 'friend';
  }

  get name() {
    return this.char.name;
  }
  get roleLabel() {
    return `amigo · ${this.char.role}`;
  }
  get visible() {
    return !!this.rig?.root.visible;
  }

  setChar(char) {
    if (this.rig) this.rig.root.visible = false;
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
    const lines = CHAT[this.char.id] || CHAT._;
    return {
      text: lines[Math.floor(Math.random() * lines.length)],
      options: [
        this.mode === 'follow'
          ? { label: 'Espera aqui um pouco.', run: () => ((this.mode = 'wait'), { text: 'Tá… mas não demora. Sério.', options: [bye] }) }
          : { label: 'Vem comigo.', run: () => ((this.mode = 'follow'), { text: 'Graças a Deus. Bora.', options: [bye] }) },
        { label: `Deixa que eu sigo daqui (controlar ${this.char.name}).`, run: () => (party.takeControl(this), null) },
        { label: 'Todo mundo me seguindo!', run: () => (party.orderAll('follow'), { text: 'Fechou, grupo junto.', options: [bye] }) },
        { label: 'Todo mundo parado aqui.', run: () => (party.orderAll('wait'), { text: 'Ninguém se mexe. Entendido.', options: [bye] }) },
        { label: 'Você tá bem?', run: () => ({ text: FEEL[Math.floor(Math.random() * FEEL.length)], options: [bye] }) },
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
    } else rig.root.rotation.x = 0;

    // ---- seguir
    let moving = false;
    const lp = leader.pos;
    const dist = Math.hypot(lp.x - this.pos.x, lp.z - this.pos.z);
    if (this.mode === 'follow' && !(this.getUp > 0)) {
      if (dist > 26) {
        // ficou para trás demais: alcança você (corre "fora da tela")
        const bx = lp.x + Math.sin(leader.yaw) * 1.4;
        const bz = lp.z + Math.cos(leader.yaw) * 1.4;
        if (!level.collision.overlaps(bx, bz, 0.3)) this.place(bx, bz, leader.yaw);
      }
      // posição na formação: atrás de quem lidera, em leque
      const back = 1.3 + Math.floor(i / 2) * 0.9;
      const side = (i % 2 ? 1 : -1) * (0.55 + (i === 2 ? 0 : 0.2));
      const sx = Math.sin(leader.yaw);
      const sz = Math.cos(leader.yaw);
      let tx = lp.x + sx * back + sz * side;
      let tz = lp.z + sz * back - sx * side;
      if (level.collision.overlaps(tx, tz, 0.3) || level.collision.segmentBlocked(lp.x, lp.z, tx, tz)) {
        tx = lp.x + sx * 1.1;
        tz = lp.z + sz * 1.1;
      }
      const td = Math.hypot(tx - this.pos.x, tz - this.pos.z);
      if (td > 0.45 && dist > 1.2) {
        let gx = tx;
        let gz = tz;
        if (level.collision.segmentBlocked(this.pos.x, this.pos.z, gx, gz)) {
          this.repath -= dt;
          if (this.repath <= 0 || !this.path.length) {
            this.repath = 0.6;
            const a = worldToCell(level.maze, this.pos.x, this.pos.z);
            const b = worldToCell(level.maze, lp.x, lp.z);
            this.path = findPath(level.maze, a.x, a.y, b.x, b.y);
          }
          if (this.path.length) {
            const c = cellCenter(level.maze, this.path[0].x, this.path[0].y);
            if (Math.hypot(c.x - this.pos.x, c.z - this.pos.z) < 0.4) this.path.shift();
            gx = c.x;
            gz = c.z;
          } else {
            gx = lp.x;
            gz = lp.z;
          }
        } else this.path = [];
        const run = dist > 4.5 || leader.running;
        const sp = run ? 4.4 : Math.min(2.6, 0.8 + td * 1.2);
        moving = this._move(gx, gz, sp, dt, level);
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
        level.collision.resolveCircle(p, 0.28);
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
    if (moving) {
      const run = this.speed > 3 && rig.has('run');
      rig.play(run ? 'run' : 'walk', { timeScale: THREE.MathUtils.clamp(this.speed / (run ? 4 : 1.5), 0.6, 1.6), fade: 0.25 });
    } else rig.play('idle', { fade: 0.35 });
    rig.update(dt);
    this.y = level.floorAt ? Math.max(-0.6, Math.min(0, level.floorAt(this.pos.x, this.pos.z))) : 0;
    this._apply();
  }

  _move(tx, tz, speed, dt, level) {
    const dx = tx - this.pos.x;
    const dz = tz - this.pos.z;
    const d = Math.hypot(dx, dz);
    if (d < 0.05) return false;
    this.speed = speed;
    const step = Math.min(d, speed * dt);
    const p = { x: this.pos.x + (dx / d) * step, z: this.pos.z + (dz / d) * step };
    level.collision.resolveCircle(p, 0.28);
    this.pos.x = p.x;
    this.pos.z = p.z;
    const target = Math.atan2(dx, dz);
    this.yaw += Math.atan2(Math.sin(target - this.yaw), Math.cos(target - this.yaw)) * Math.min(1, dt * 7);
    return true;
  }

  hide() {
    if (this.rig) this.rig.root.visible = false;
  }
}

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

const FEEL = ['Não. Mas tô aqui. Vamos.', 'Minhas pernas tremem, mas dá pra andar.', 'Só não me deixa pra trás, tá?', 'Melhor agora que a gente tá junto.'];
