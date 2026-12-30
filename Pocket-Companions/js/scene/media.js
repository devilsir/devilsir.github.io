import * as THREE from '../../vendor/three.module.js';

export const mediaMethods = {
  setPhotoMode(enabled) {
    this.mode = enabled ? 'photo' : 'home';
    if (enabled && this.currentPet) {
      this.stopMovement('photo');
      this.currentPet.turnTo = 0;
      // O pet em pé ocupa uns 70% da altura do visor, seja gato ou cachorro grande.
      const { size, stage } = this.currentPet;
      this.baseCamera.z = size.y * 2.65 + size.z * 0.5 + stage.position.z * 0.8;
      this.baseCamera.y *= 0.88;
    }
    if (!enabled) this.frameCurrentPet(false);
  },

  // Retrato do rosto, com fundo transparente, para o medalhão e os minijogos.
  getPetAvatarDataUrl(pet = this.currentPet) {
    if (!pet || !this.renderer || !this.camera) return '';
    const key = `${pet.id}:${pet.appearance || 'classic'}`;
    if (this.petPortraitCache.has(key)) return this.petPortraitCache.get(key);

    const keep = new Set([this.petStage, this.hemisphere, this.keyLight, this.rimLight]);
    const hidden = [];
    for (const child of this.scene.children) {
      if (keep.has(child) || !child.visible) continue;
      child.visible = false;
      hidden.push(child);
    }
    for (const other of this.petStage.children) {
      if (other === pet.stage || !other.visible) continue;
      other.visible = false;
      hidden.push(other);
    }
    const { background, fog } = this.scene;
    this.scene.background = null;
    this.scene.fog = null;
    const stagePosition = pet.stage.position.clone();
    const holderPosition = pet.modelHolder.position.clone();
    const holderRotation = pet.modelHolder.rotation.clone();
    const shadowVisible = pet.shadow?.holder.visible;
    pet.stage.position.set(0, 0, 0);
    pet.modelHolder.position.set(0, 0, 0);
    pet.modelHolder.rotation.set(0, 0.32, 0);
    if (pet.shadow) pet.shadow.holder.visible = false;
    pet.stage.updateMatrixWorld(true);

    const head = this.petHeadPosition(new THREE.Vector3(), pet);
    const height = pet.size.y;
    const portrait = new THREE.PerspectiveCamera(24, this.camera.aspect, 0.05, 30);
    const focus = head.clone().add(new THREE.Vector3(0, -height * 0.02, 0));
    portrait.position.copy(focus).add(new THREE.Vector3(0, height * 0.08, height * 1.42));
    portrait.lookAt(focus);
    this.renderer.render(this.scene, portrait);

    const source = this.renderer.domElement;
    const crop = Math.min(source.width, source.height);
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 256;
    canvas.getContext('2d').drawImage(source, (source.width - crop) / 2, (source.height - crop) / 2, crop, crop, 0, 0, 256, 256);
    const dataUrl = canvas.toDataURL('image/webp', 0.9);

    hidden.forEach((child) => { child.visible = true; });
    this.scene.background = background;
    this.scene.fog = fog;
    pet.stage.position.copy(stagePosition);
    pet.modelHolder.position.copy(holderPosition);
    pet.modelHolder.rotation.copy(holderRotation);
    if (pet.shadow) pet.shadow.holder.visible = shadowVisible;
    this.renderer.render(this.scene, this.camera);
    this.petPortraitCache.set(key, dataUrl);
    return dataUrl;
  },

  // Devolve um canvas com a cena já revelada; quem chama decide moldura e formato.
  captureCanvas() {
    this.renderer.render(this.scene, this.camera);
    const canvas = document.createElement('canvas');
    canvas.width = this.canvas.width;
    canvas.height = this.canvas.height;
    canvas.getContext('2d').drawImage(this.canvas, 0, 0);
    return canvas;
  },

  // As últimas fotos do álbum aparecem nas molduras da parede.
  setWallPhotos(urls = []) {
    this.wallPhotos = urls;
    this.applyWallPhotos();
  },

  applyWallPhotos() {
    (this.photoFrames || []).forEach((art, index) => {
      const url = this.wallPhotos?.[index];
      if (!url) return;
      new THREE.TextureLoader().load(url, (texture) => {
        if (!art.parent) { texture.dispose(); return; }
        texture.colorSpace = THREE.SRGBColorSpace;
        const { width, height } = art.geometry.parameters;
        const image = texture.image.width / texture.image.height;
        const frame = width / height;
        if (image > frame) { texture.repeat.set(frame / image, 1); texture.offset.set((1 - frame / image) / 2, 0); }
        else { texture.repeat.set(1, image / frame); texture.offset.set(0, (1 - image / frame) / 2); }
        art.material.map?.dispose();
        art.material.map = texture;
        art.material.needsUpdate = true;
      });
    });
  }
};
