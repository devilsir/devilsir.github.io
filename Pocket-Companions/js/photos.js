import { uid } from './utils.js';

const LIMIT = 30;
const WIDTH = 1000;
const HEIGHT = 750;

// Álbum de verdade: a foto fica guardada no navegador, separada do save.
export class PhotoAlbum {
  constructor(repository) {
    this.repository = repository;
    this.slotId = null;
    this.photos = [];
  }

  async open(slotId) {
    this.slotId = slotId;
    const record = await this.repository.get(`photos:${slotId}`);
    if (this.slotId !== slotId) return this.photos;
    this.photos = Array.isArray(record?.photos) ? record.photos : [];
    return this.photos;
  }

  save() { return this.repository.put(`photos:${this.slotId}`, { photos: this.photos }); }

  // crop: retângulo do visor em frações da tela, para a foto sair igual ao que se via.
  async add(sceneCanvas, { name, room, crop = null }) {
    const canvas = document.createElement('canvas');
    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    const ratio = WIDTH / HEIGHT;
    const { width, height } = sceneCanvas;
    const cropWidth = crop ? crop.width * width : Math.min(width, height * ratio);
    const cropHeight = crop ? crop.height * height : cropWidth / ratio;
    const left = crop ? crop.x * width : (width - cropWidth) / 2;
    const top = crop ? crop.y * height : (height - cropHeight) / 2;
    canvas.getContext('2d').drawImage(sceneCanvas, left, top, cropWidth, cropHeight, 0, 0, WIDTH, HEIGHT);
    const photo = { id: uid(), at: Date.now(), name, room, url: canvas.toDataURL('image/jpeg', 0.86) };
    this.photos.unshift(photo);
    this.photos.length = Math.min(this.photos.length, LIMIT);
    const stored = await this.save();
    return { photo, stored };
  }

  async remove(id) {
    this.photos = this.photos.filter((photo) => photo.id !== id);
    await this.save();
  }

  forget(slotId) { return this.repository.put(`photos:${slotId}`, { photos: [] }); }

  // Cópia para baixar: papel, margem larga embaixo, nome e data.
  async print(photo, language = 'pt-BR') {
    const image = new Image();
    image.src = photo.url;
    await image.decode();
    await document.fonts?.load?.('italic 60px Cormorant');
    const margin = 54;
    const canvas = document.createElement('canvas');
    canvas.width = WIDTH + margin * 2;
    canvas.height = HEIGHT + margin * 2 + 96;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fdf9f1';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, margin, margin, WIDTH, HEIGHT);
    ctx.fillStyle = '#2b1f1a';
    ctx.font = 'italic 62px Cormorant, Georgia, serif';
    ctx.textBaseline = 'middle';
    ctx.fillText(photo.name, margin + 4, HEIGHT + margin + 78);
    ctx.fillStyle = '#7b675a';
    ctx.font = '26px "DM Sans", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(new Date(photo.at).toLocaleDateString(language, { day: 'numeric', month: 'long', year: 'numeric' }), WIDTH + margin - 4, HEIGHT + margin + 80);
    return new Promise((resolve) => { canvas.toBlob(resolve, 'image/jpeg', 0.92); });
  }
}
