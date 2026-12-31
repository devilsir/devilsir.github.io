// O núcleo (página, código, fontes e sons curtos) entra na instalação. Modelos, músicas e
// vozes entram quando são usados: instalar tudo de uma vez baixava 230 MB na primeira visita.
const CACHE_NAME = 'pocket-companions-v205-antonio';
const CORE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/app.css',
  './css/games.css',
  './css/tools.css',
  './assets/fontes/cormorant.woff2',
  './assets/fontes/cormorant-italico.woff2',
  './assets/fontes/dm-sans.woff2',
  './assets/icons/icon-192.png',
  './assets/icons/sponge-cursor.svg',
  './assets/audio/click.wav',
  './assets/audio/positive.wav',
  './vendor/three.module.js',
  './vendor/GLTFLoader.js',
  './js/accessory-gizmo.js',
  './js/animations.js',
  './js/app.js',
  './js/asset-catalog.js',
  './js/audio.js',
  './js/build-mode.js',
  './js/config.js',
  './js/dev-tools.js',
  './js/games.js',
  './js/i18n.js',
  './js/living-data.js',
  './js/living-systems.js',
  './js/living-ui.js',
  './js/persistence.js',
  './js/photos.js',
  './js/scene.js',
  './js/scene/accessories.js',
  './js/scene/accessory-finish.js',
  './js/scene/accessory-tailoring.js',
  './js/scene/activities.js',
  './js/scene/apollo-cape.js',
  './js/scene/atmosphere.js',
  './js/scene/bath.js',
  './js/scene/building.js',
  './js/scene/effects.js',
  './js/scene/environment.js',
  './js/scene/interactions.js',
  './js/scene/liveliness.js',
  './js/scene/lilith-blink.js',
  './js/scene/pet-blink.js',
  './js/scene/blink-profiles.js',
  './assets/models/pet-blinks.png',
  './assets/models/lilith-blink.png',
  './js/scene/media.js',
  './js/scene/navigation.js',
  './js/scene/pet-surface.js',
  './js/scene/plant-detail.js',
  './js/scene/screen-programs.js',
  './js/scene/sprites.js',
  './js/scene/surfaces.js',
  './js/simulation/agent.js',
  './js/simulation/body-language.js',
  './js/simulation/environment-actions.js',
  './js/simulation/events.js',
  './js/simulation/habits.js',
  './js/simulation/memory.js',
  './js/simulation/offline-simulation.js',
  './js/simulation/routines.js',
  './js/simulation/schema.js',
  './js/simulation/simulation.js',
  './js/simulation/species-behaviors.js',
  './js/simulation/training.js',
  './js/simulation/utility-ai.js',
  './js/store.js',
  './js/ui/icons.js',
  './js/ui/pages.js',
  './js/utils.js',
  './js/wardrobe.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await Promise.all(CORE.map(async (url) => {
      const response = await fetch(url, { cache: 'reload' });
      if (!response.ok) throw new Error(`${response.status} ${url}`);
      await cache.put(url, response);
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    const old = names.filter((name) => name.startsWith('pocket-companions-') && name !== CACHE_NAME);
    // Aproveita os modelos e sons que a versão anterior já tinha baixado.
    const current = await caches.open(CACHE_NAME);
    for (const name of old) {
      const previous = await caches.open(name);
      for (const request of await previous.keys()) {
        if (/\/(caramelo|kiara|lilith|pacoca|pietro)_todas_animacoes\.glb$/.test(new URL(request.url).pathname)) continue;
        if (!/\/assets\/(models|audio)\//.test(request.url) || await current.match(request)) continue;
        const response = await previous.match(request);
        if (response) await current.put(request, response);
      }
      await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

async function networkFirst(request, fallbackToIndex = false) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const response = await fetch(request, { cache: 'no-cache' });
    if (response.ok) await cache.put(request, response.clone());
    return response;
  } catch (error) {
    const cached = await cache.match(request, { ignoreSearch: true });
    if (cached) return cached;
    if (fallbackToIndex) {
      const index = await cache.match('./index.html');
      if (index) return index;
    }
    throw error;
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  // Resposta parcial (206) de áudio não pode ser guardada.
  if (response.status === 200) {
    try { await cache.put(request, response.clone()); } catch { /* sem espaço: segue sem guardar */ }
  }
  return response;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (request.mode === 'navigate') event.respondWith(networkFirst(request, true));
  else if (/\/assets\/(models|audio|fontes)\//.test(url.pathname)) event.respondWith(cacheFirst(request));
  else event.respondWith(networkFirst(request));
});
