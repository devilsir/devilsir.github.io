import * as THREE from 'three';

const HOSTS = new Set(['stalker', 'lightseer', 'listener']);
const NO_KEYS = Object.freeze({});
const forward = new THREE.Vector3();
const direction = new THREE.Vector3();
const right = new THREE.Vector3();
const moved = new THREE.Vector3();
const offset = new THREE.Vector3();
const facing = new THREE.Euler(0, 0, 0, 'YXZ');

/** Controle remoto: o personagem principal permanece no nível durante o vínculo. */
export class JerryControl {
  constructor(system) {
    this.system = system;
    this.game = system.game;
    this.savedLook = new THREE.Quaternion();
    this.remoteLook = new THREE.Quaternion();
    this.focus = new THREE.Vector3();
    this.velocity = new THREE.Vector3();
    this.jerry = null;
    this.host = null;
    this.hostLayers = new Map();
  }

  get active() { return Boolean(this.jerry); }

  begin(jerry = this.system.current) {
    const g = this.game;
    if (this.active || !this.system.tamed || !jerry || g.player.hidden || g.player.holeFall || g.world.busy) return false;
    this.savedLook.copy(g.player.look.quaternion);
    this.velocity.set(0, 0, 0);
    this.jerry = jerry;
    this.cooldown = 0;
    this.linkCooldown = 0;
    this.health = 100;
    jerry.state = 'piloted';
    const body = g.player._ensureBody?.();
    if (body) body.root.visible = true;
    g.party.renderHUD?.();
    g.build.setActive(false);
    if (g.footage.recording) g.footage.toggleRecord();
    this.lookAt(jerry.yaw);
    g.audio.wingFlap?.(jerry.pos);
    g.toast('Você controla Jerry. WASD voa, Espaço sobe, C desce, X ataca, E cria um vínculo e Y volta.', 7);
    return true;
  }

  lookAt(yaw) {
    this.game.player.look.quaternion.setFromEuler(facing.set(-.08, yaw + Math.PI, 0, 'YXZ'));
    this.game.player.look.updateMatrixWorld();
  }

  _release(message) {
    const host = this.host;
    if (!host) return;
    host.possessed = false;
    host.possessedMoving = false;
    for (const [object, mask] of this.hostLayers) object.layers.mask = mask;
    this.hostLayers.clear();
    host.clearPursuit?.();
    this.host = null;
    this.game.party.renderHUD?.();
    this.linkCooldown = 2;
    if (this.jerry) this.lookAt(this.jerry.yaw);
    if (message) this.game.toast(message, 3);
  }

  stop(announce = false) {
    if (!this.jerry) return;
    const j = this.jerry;
    this._release();
    this.jerry = null;
    const g = this.game;
    g.player.look.quaternion.copy(this.savedLook);
    g.player.look.updateMatrixWorld();
    if (j.home || this.system.following) j.returnHome();
    else j.state = 'hover';
    g.party.renderHUD?.();
    if (announce) g.toast('Você voltou ao seu corpo.', 3);
  }

  /** Atualiza o corpo humano onde ele ficou e posiciona a câmera do vínculo. */
  update(dt, keys, level) {
    const g = this.game;
    const p = g.player;
    this.remoteLook.copy(p.look.quaternion);
    p.look.quaternion.copy(this.savedLook);
    p.update(dt, NO_KEYS, level);
    p.look.quaternion.copy(this.remoteLook);
    if (keys.ArrowLeft || keys.ArrowRight || keys.ArrowUp || keys.ArrowDown) {
      facing.setFromQuaternion(p.look.quaternion, 'YXZ');
      facing.y += (Number(!!keys.ArrowLeft) - Number(!!keys.ArrowRight)) * 1.9 * dt;
      facing.x = THREE.MathUtils.clamp(facing.x + (Number(!!keys.ArrowUp) - Number(!!keys.ArrowDown)) * 1.55 * dt, -1.32, 1.32);
      p.look.quaternion.setFromEuler(facing);
    }
    p.look.updateMatrixWorld();
    if (p.holeFall || p.fellToDeath || this.jerry !== level.jerry) return this.stop();

    this.cooldown = Math.max(0, this.cooldown - dt);
    this.linkCooldown = Math.max(0, this.linkCooldown - dt);
    if (this.host && ((this.host.active === false || this.host.dead || this.host.leaving) || (this.remaining -= dt) <= 0)) {
      this._release('O vínculo acabou. Você voltou a controlar Jerry.');
    }
    forward.set(0, 0, -1).applyQuaternion(p.look.quaternion).setY(0).normalize();
    right.set(-forward.z, 0, forward.x);
    direction.copy(forward).multiplyScalar(Number(!!keys.KeyW) - Number(!!keys.KeyS))
      .addScaledVector(right, Number(!!keys.KeyD) - Number(!!keys.KeyA)).normalize();
    const rush = keys.ShiftLeft || keys.ShiftRight;
    const actor = this.host || this.jerry;
    const yaw = Math.atan2(forward.x, forward.z);
    if (!this.host) {
      const speed = rush ? 5.1 : 3.2;
      direction.multiplyScalar(speed);
      direction.y = (Number(!!keys.Space) - Number(!!keys.KeyC)) * 2.2;
      this.velocity.lerp(direction, 1 - Math.exp(-9 * dt));
      moved.copy(actor.pos).addScaledVector(this.velocity, dt);
      level.collision.resolveCircle(moved, .19);
      const floor = level.floorAt(moved.x, moved.z);
      moved.y = THREE.MathUtils.clamp(moved.y, floor + .49, Math.max(floor + .5, level.maze.height - .30));
      actor.pos.copy(moved);
      actor.yaw = yaw;
      actor.manualBank = (Number(!!keys.KeyD) - Number(!!keys.KeyA)) * .27;
      actor.manualSpeed = rush ? 1.17 : .92;
    } else {
      const speed = rush ? 3.9 : 2.35;
      moved.copy(actor.pos).addScaledVector(direction, speed * dt);
      level.collision.resolveCircle(moved, .29);
      const distance = Math.hypot(moved.x - actor.pos.x, moved.z - actor.pos.z);
      actor.pos.copy(moved);
      if (actor.o) {
        actor.heading = yaw;
        actor.curSpeed = THREE.MathUtils.damp(actor.curSpeed, distance / Math.max(dt, .001), 12, dt);
        actor.walkPhase += distance * 2.2;
        actor.uTime.value += dt;
        actor._animate(dt, 4);
        g.audio.setEmitterPosition(actor.emitter, actor.pos.x, actor.eyeHeight, actor.pos.z);
      } else {
        actor.yaw = yaw;
        actor.sitting = false;
        actor.possessedMoving = distance > .001;
        actor.moveSpeed = speed;
      }
    }
    this.placeCamera(actor, level);
  }

  placeCamera(actor, level) {
    const g = this.game;
    const cam = g.camera;
    const q = g.player.look.quaternion;
    this.focus.copy(actor.pos);
    if (actor !== this.jerry) {
      const height = level.floorAt(actor.pos.x, actor.pos.z) + (actor.o ? actor.eyeHeight : 1.55);
      cam.position.set(actor.pos.x, Math.min(height, level.maze.height - .16), actor.pos.z);
      cam.quaternion.copy(q);
      cam.updateMatrixWorld();
      return;
    }
    offset.set(0, .19, .99).applyQuaternion(q);
    cam.position.copy(this.focus).add(offset);
    if (level.collision.segmentBlocked(this.focus.x, this.focus.z, cam.position.x, cam.position.z)) {
      cam.position.copy(this.focus).addScaledVector(offset, .14);
    }
    cam.quaternion.copy(q);
    cam.updateMatrixWorld();
  }

  nearby(list, range, minimumDot, level, origin = this.host || this.jerry) {
    if (!origin || !level) return null;
    forward.set(0, 0, -1).applyQuaternion(this.game.player.look.quaternion).setY(0).normalize();
    let best = null;
    let score = Infinity;
    for (const actor of list) {
      if (actor === origin || actor.dead || actor.leaving || actor.lost || actor.active === false || actor.fear?.hidden || actor.group?.visible === false) continue;
      offset.set(actor.pos.x - origin.pos.x, 0, actor.pos.z - origin.pos.z);
      const distance = offset.length();
      const dot = distance < .25 ? 1 : offset.dot(forward) / distance;
      if (distance > range || dot < minimumDot || level.collision.segmentBlocked(origin.pos.x, origin.pos.z, actor.pos.x, actor.pos.z)) continue;
      const quality = distance * (2 - dot);
      if (quality < score) {
        score = quality;
        best = actor;
      }
    }
    return best;
  }

  attack() {
    if (!this.active || this.cooldown > 0) return;
    const g = this.game;
    const level = g.world.current;
    const actor = this.host || this.jerry;
    const enemy = this.nearby(level.entities, this.host ? 2.65 : 2.15, .45, level);
    this.cooldown = this.host ? .82 : .52;
    if (this.host?.o) this.host.lungeT = .27;
    else if (this.host) this.host.possessedStrike = .29;
    else if (!this.host) this.jerry.peckT = .29;
    if (enemy) {
      enemy.damage(this.host ? 46 : 23, actor.pos, actor);
      g.toast(enemy.active ? (this.host ? 'Golpe acertou.' : 'Bicada acertou.') : 'A entidade se dispersou.', 1.2);
    } else if (!this.host) g.audio.wingFlap?.(this.jerry.pos);
  }

  link() {
    if (!this.active) return;
    if (this.host) return this._release('Você desfez o vínculo.');
    const level = this.game.world.current;
    if (this.linkCooldown > 0) return this.game.toast('Jerry ainda está recuperando o vínculo.', 2);
    const animals = level.entities.filter((e) => HOSTS.has(e.kind) && !e.o.hunter && !e.o.freezeWhenSeen && e.o.model !== 'moon' && !e.frozen);
    const people = level.npcs.filter((n) => n.kind !== 'captain' && !n.recruited);
    const host = this.nearby([...animals, ...people], 4.1, .63, level);
    if (!host) return this.game.toast('Aproxime-se e mire em um NPC, Sombra, Mariposa ou Ouvinte.', 3);
    this.host = host;
    host.possessed = true;
    // Na visão do hospedeiro, o próprio corpo fica fora da camada da câmera.
    host.group.traverse((object) => {
      this.hostLayers.set(object, object.layers.mask);
      object.layers.disable(0);
    });
    host.clearPursuit?.();
    this.remaining = host.o ? 12 : 14;
    this.velocity.set(0, 0, 0);
    this.game.party.renderHUD?.();
    this.game.audio.jerrySquawk?.(this.jerry.pos);
    this.game.toast(`Vínculo com ${host.o?.name === 'Entidade' ? 'uma Sombra' : host.o?.name || host.name} por ${this.remaining} s.`, 4);
  }

  switchFriend() {
    const g = this.game;
    const friend = this.nearby(g.party.members.filter((m) => m.visible && !m.drop), 6, .42, g.world.current);
    if (!friend) return g.toast('Mire em um companheiro próximo para transferir o controle.', 3);
    this.stop();
    g.party.takeControl(friend);
  }

  prompt() {
    const tail = this.host ? `<kbd>E</kbd> soltar · ${Math.ceil(this.remaining)} s` : '<kbd>E</kbd> vincular · <kbd>Q</kbd> assumir companheiro';
    return `<kbd>X</kbd> atacar · ${tail} · <kbd>Y</kbd> voltar ao corpo${this.health < 100 ? ` · Jerry ${Math.ceil(this.health)} PV` : ''}`;
  }

  combatTarget() {
    const actor = this.host || this.jerry;
    if (!this.active || !actor) return null;
    if (this.target?.ref === actor) return this.target;
    this.target = {
      ref: actor, kind: 'link', pos: actor.pos, hidden: false, r: .24,
      alive: () => this.active && (this.host || this.jerry) === actor && !actor.dead && actor.active !== false,
      canReach: (enemy) => actor !== this.jerry || actor.pos.y <= enemy.pos.y + enemy.eyeHeight + .24,
      hurt: (damage, enemy) => {
        if (actor !== (this.host || this.jerry) || !this.target.canReach(enemy)) return;
        if (actor.o) return actor.damage(damage, enemy.pos);
        this.health -= damage;
        if (this.health > 0) return;
        this.stop();
        this.game.toast('O vínculo se rompeu. Você voltou ao seu corpo.', 4);
      },
    };
    return this.target;
  }
}
