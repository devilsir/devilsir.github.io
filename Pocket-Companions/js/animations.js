import * as THREE from '../vendor/three.module.js';

export class AnimationController {
  constructor(root, clips, onSound = () => {}) {
    this.root = root;
    this.mixer = new THREE.AnimationMixer(root);
    this.actions = new Map();
    this.currentName = null;
    this.currentAction = null;
    this.sequenceToken = 0;
    this.pending = new Set();
    this.onSound = onSound;

    clips.forEach((clip) => {
      const action = this.mixer.clipAction(clip);
      action.enabled = true;
      action.clampWhenFinished = true;
      this.actions.set(clip.name, action);
    });
  }

  has(name) { return this.actions.has(name); }

  list() {
    return [...this.actions.entries()]
      .map(([name, action]) => ({ name, duration: Number(action.getClip()?.duration) || 0 }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  // Uma sequência nova encerra quem ainda esperava a anterior terminar. Sem isso,
  // a promessa ficava pendurada para sempre e o ouvinte nunca saía do mixer.
  nextToken() {
    this.sequenceToken += 1;
    for (const settle of [...this.pending]) settle(false);
    return this.sequenceToken;
  }

  play(name, { fade = 0.28, loop = true, timeScale = 1, force = false } = {}) {
    const next = this.actions.get(name);
    if (!next) return null;
    const same = this.currentAction === next;
    if (!force && this.currentName === name && next.isRunning()) return next;

    this.nextToken();
    next.enabled = true;
    next.setEffectiveTimeScale(timeScale);
    // Pedir de novo o clipe que já está em laço não pode reiniciá-lo: com peso zero
    // o modelo voltava à pose de repouso por um instante e o pet "piscava".
    if (same && loop && next.isRunning() && next.loop === THREE.LoopRepeat) {
      next.paused = false;
      next.setEffectiveWeight(1);
      return next;
    }
    next.setEffectiveWeight(1);
    next.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, loop ? Infinity : 1);
    next.clampWhenFinished = !loop;
    next.reset();
    next.play();
    if (this.currentAction && !same) this.currentAction.crossFadeTo(next, fade, false);

    this.currentAction = next;
    this.currentName = name;
    return next;
  }

  setRate(rate) {
    if (this.currentAction) this.currentAction.setEffectiveTimeScale(rate);
  }

  waitFinish(action, token) {
    return new Promise((resolve) => {
      const settle = (finished) => {
        this.mixer.removeEventListener('finished', handler);
        this.pending.delete(settle);
        resolve(finished && token === this.sequenceToken);
      };
      const handler = (event) => { if (event.action === action) settle(true); };
      this.mixer.addEventListener('finished', handler);
      this.pending.add(settle);
    });
  }

  async playOnce(name, options = {}) {
    const action = this.play(name, { ...options, loop: false, force: true });
    if (!action) return false;
    return this.waitFinish(action, this.sequenceToken);
  }

  async jumpSequence({ fullClip = false } = {}) {
    const token = this.nextToken();
    this.onSound('jump');
    // Alguns modelos já trazem impulso, voo e pouso no mesmo clipe.
    const steps = fullClip
      ? [['jump', 0.12, 1]]
      : [['jump_start', 0.12, 1], ['jump', 0.12, 1.25], ['jump_fall', 0.1, 1.35], ['jump_end', 0.08, 1.15]];
    for (const [name, fade, rate] of steps) {
      if (!this.has(name)) continue;
      if (!await this.playStep(name, token, fade, rate)) return false;
    }
    this.onSound('land');
    this.play('idle', { fade: 0.22, force: true });
    return true;
  }

  playStep(name, token, fade, timeScale = 1) {
    const action = this.actions.get(name);
    if (!action) return Promise.resolve(true);
    action.enabled = true;
    action.setEffectiveTimeScale(timeScale);
    action.setEffectiveWeight(1);
    action.setLoop(THREE.LoopOnce, 1);
    action.clampWhenFinished = true;
    action.reset().play();
    if (this.currentAction && this.currentAction !== action) this.currentAction.crossFadeTo(action, fade, false);
    this.currentAction = action;
    this.currentName = name;
    return this.waitFinish(action, token);
  }

  update(delta) {
    const blink = this.actions.get('blink');
    if (blink && (this.currentName === 'walk' || this.currentName === 'run')) {
      this.blinkDelay = (this.blinkDelay ?? 2.4) - delta;
      if (this.blinkDelay <= 0 && !blink.isRunning()) {
        blink.clampWhenFinished = false;
        blink.reset().setLoop(THREE.LoopOnce, 1).setEffectiveWeight(1).setEffectiveTimeScale(1).play();
        this.blinkDelay = 2.8 + Math.random() * 2.4;
      }
    } else {
      if (blink && blink !== this.currentAction && blink.isRunning()) blink.stop();
      this.blinkDelay = null;
    }
    this.mixer.update(delta);
  }

  stop() {
    this.nextToken();
    this.mixer.stopAllAction();
    this.blinkDelay = null;
    this.currentAction = null;
    this.currentName = null;
  }

  dispose() {
    this.stop();
    this.actions.forEach((action) => this.mixer.uncacheAction(action.getClip(), this.root));
    this.mixer.uncacheRoot(this.root);
    this.actions.clear();
  }
}
