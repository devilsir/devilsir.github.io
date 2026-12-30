import * as THREE from '../../vendor/three.module.js';
import { clamp } from '../utils.js';

export const interactionsMethods = {
  isUiInteractionTarget(target) {
    const element = target instanceof Element ? target : null;
    return Boolean(element?.closest?.([
      'input', 'select', 'textarea', 'button', 'summary', '[contenteditable="true"]',
      'dialog', '.sheet', '.modal-card', '.wardrobe-panel', '.build-panel', '.dev-panel', '.dock', '.hud-top',
      '.photo-bar', '.bath-bar', '.sleep-card', '.moment-card'
    ].join(', ')));
  },

  async renderStableFrame() {
    await this.warmUp();
    return new Promise((resolve) => {
      requestAnimationFrame(() => {
        this.renderer.render(this.scene, this.camera);
        requestAnimationFrame(resolve);
      });
    });
  },

  bindEvents() {
    this.handleViewportPointerMove = this.handleViewportPointerMove.bind(this);
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(this.canvas.parentElement || this.canvas);
    window.addEventListener('resize', this.resize);
    window.addEventListener('orientationchange', this.resize);
    this.canvas.addEventListener('pointerdown', this.handlePointerDown);
    this.canvas.addEventListener('pointermove', this.handlePointerMove);
    this.canvas.addEventListener('pointerup', this.handlePointerUp);
    this.canvas.addEventListener('pointercancel', this.handlePointerUp);
    this.canvas.addEventListener('pointerleave', this.handleViewportPointerLeave);
    window.addEventListener('pointermove', this.handleViewportPointerMove);
    window.addEventListener('pointerup', this.handleViewportPointerEnd);
    window.addEventListener('pointercancel', this.handleViewportPointerEnd);
    window.addEventListener('wheel', this.handleWheel, { passive: false, capture: true });
    document.addEventListener('visibilitychange', () => {
      this.clock.getDelta();
    });
  },

  updatePointer(event) {
    const rect = this.canvas.getBoundingClientRect();
    this.pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);
  },

  // Um toque testa ~600 pontos da pelagem, não os triângulos do modelo.
  raycastPet() {
    const pet = this.currentPet;
    if (!pet) return [];
    if (!pet.surface) return this.raycaster.intersectObject(pet.model, true);
    const hit = pet.surface.hit(this.raycaster.ray);
    return hit ? [hit] : [];
  },

  processPetGesture(hit, dragging = false) {
    if (this.petControlsLocked) return;
    const now = performance.now();
    if (now - this.pointerState.lastPetAt < (dragging ? 160 : 70)) return;
    this.pointerState.lastPetAt = now;
    const pet = this.currentPet;
    if (pet) {
      pet.affection = Math.min(1, (pet.affection || 0) + (dragging ? 0.3 : 0.5));
      const right = new THREE.Vector3(Math.cos(pet.modelHolder.rotation.y), 0, -Math.sin(pet.modelHolder.rotation.y));
      pet.affectionSide = clamp(right.dot(hit.point.clone().sub(pet.stage.position)) / Math.max(0.1, pet.size.x * 0.4), -1, 1) || 0.4;
      if (!dragging) pet.squashVelocity = (pet.squashVelocity || 0) - 0.45;
      pet.joyUntil = now + 1800;
    }
    if (!dragging || Math.random() < 0.55) this.spawnParticles('heart', dragging ? 1 : 4, hit.point.clone().add(new THREE.Vector3(0, 0.08, 0.06)));
    const duration = Math.max(0, now - (this.pointerState.startedAt || now));
    const direction = Math.abs(this.pointerState.totalDx) >= Math.abs(this.pointerState.totalDy)
      ? (this.pointerState.totalDx < 0 ? 'left' : 'right')
      : (this.pointerState.totalDy < 0 ? 'up' : 'down');
    this.onPetGesture?.({
      dragging,
      kind: dragging ? 'stroke' : 'tap',
      region: hit.region || 'back',
      point: hit.point.clone(),
      duration,
      speed: this.pointerState.gestureSpeed || 0,
      direction
    });
  },

  handleViewportPointerMove(event) {
    if (!this.canvas || !this.buildViewportPointer) return;
    const frame = this.canvas.getBoundingClientRect();
    if (event.pointerType !== 'touch' || this.pointerState.down) {
      this.gazePointer ||= { ndc: new THREE.Vector2(), at: 0 };
      this.gazePointer.ndc.set(((event.clientX - frame.left) / frame.width) * 2 - 1, 1 - ((event.clientY - frame.top) / frame.height) * 2);
      this.gazePointer.at = performance.now();
    }
    if (event.pointerType === 'touch') {
      this.buildViewportPointer.inside = false;
      this.buildViewportPointer.pointerType = 'touch';
      return;
    }
    if (this.isUiInteractionTarget(event.target)) {
      this.buildViewportPointer.inside = false;
      return;
    }
    const rect = this.canvas.getBoundingClientRect();
    const inside = event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom;
    this.buildViewportPointer.x = event.clientX;
    this.buildViewportPointer.y = event.clientY;
    this.buildViewportPointer.pointerType = event.pointerType || 'mouse';
    this.buildViewportPointer.inside = inside;
  },

  handleViewportPointerLeave() {
    if (this.buildViewportPointer) this.buildViewportPointer.inside = false;
  },

  handleViewportPointerEnd(event) {
    if (event?.pointerType === 'touch' || event?.type === 'pointercancel') {
      this.handleViewportPointerLeave();
    }
  },

  rotateSelection(delta) {
    if (this.currentPet) this.currentPet.modelHolder.rotation.y += delta;
  }
};
