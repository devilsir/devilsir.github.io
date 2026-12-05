(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const data = window.CHEMSCAPE_LIBRARY;
  const store = window.CHEMSCAPE_SPRITE_STORE;
  const frames = window.CHEMSCAPE_SPRITES;
  const grid = $('asset-grid');
  const dialog = $('asset-dialog');
  const panel = $('asset-preview');
  const motion = $('asset-autoplay');
  const pageSize = 24;
  const number = new Intl.NumberFormat('pt-BR');
  const images = new Map();
  const previews = new Map();
  const measure = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  let entries = [];
  let page = 0;
  let detail;
  let detailVersion = 0;
  let timer = 0;
  let origin;

  motion.checked = !matchMedia('(prefers-reduced-motion: reduce)').matches;

  function node(tag, className, value) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (value) el.textContent = value;
    return el;
  }

  function readImage(url) {
    if (images.has(url)) {
      const cached = images.get(url);
      images.delete(url);
      images.set(url, cached);
      return cached;
    }
    const result = new Promise(resolve => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = url;
    });
    images.set(url, result);
    if (images.size > 56) images.delete(images.keys().next().value);
    return result;
  }

  function source(entry, file = entry.file) {
    return entry.scope === 'file' || entry.scope === 'sequence' && file.startsWith('Background/')
      ? data.rawURL(file) : store.url(file);
  }

  function makeCanvas(detailed) {
    const canvas = document.createElement('canvas');
    canvas.width = detailed ? 620 : 220;
    canvas.height = detailed ? 360 : 120;
    return canvas;
  }

  function previewCanvas(parent, detailed) {
    const canvas = makeCanvas(detailed);
    parent.prepend(canvas);
    return canvas.getContext('2d');
  }

  function inkBounds(image, rect) {
    const ratio = Math.min(1, 112 / Math.max(rect[2], rect[3]));
    const w = Math.max(1, Math.ceil(rect[2] * ratio)), h = Math.max(1, Math.ceil(rect[3] * ratio));
    measure.canvas.width = w;
    measure.canvas.height = h;
    measure.drawImage(image, ...rect, 0, 0, w, h);
    let pixels;
    try {
      pixels = measure.getImageData(0, 0, w, h).data;
    } catch {
      // Local file previews can draw image pixels even when the browser disallows reading them.
      return [0, 0, rect[2], rect[3]];
    }
    let left = w, top = h, right = 0, bottom = 0;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (pixels[(y * w + x) * 4 + 3] < 24) continue;
        left = Math.min(left, x);
        top = Math.min(top, y);
        right = Math.max(right, x + 1);
        bottom = Math.max(bottom, y + 1);
      }
    }
    return right ? [left / ratio, top / ratio, right / ratio, bottom / ratio] : null;
  }

  function paint(context, image, rect, anchor, bounds) {
    const { width, height } = context.canvas;
    context.clearRect(0, 0, width, height);
    const [x, y, right, bottom] = bounds;
    const w = right - x, h = bottom - y;
    const scale = Math.min((width - 16) / w, (height - 10) / h);
    context.imageSmoothingEnabled = scale < 1;
    const dx = (width - w * scale) / 2 - (anchor[0] + x) * scale;
    const dy = (height - h * scale) / 2 - (anchor[1] + y) * scale;
    context.drawImage(image, ...rect, dx, dy, rect[2] * scale, rect[3] * scale);
  }

  async function sheetPreview(entry, clip, context) {
    const sprite = clip.sprite;
    const image = await readImage(source(entry, sprite.file));
    if (!image) return null;
    const cells = [];
    const bounds = [Infinity, Infinity, -Infinity, -Infinity];
    for (const index of clip.frames) {
      const cell = frames.cell(sprite, index);
      const [x, y, w, h] = frames.clip(sprite, index);
      const rect = [cell[0] + x, cell[1] + y, w, h];
      if (rect[0] + w > image.naturalWidth || rect[1] + h > image.naturalHeight) continue;
      const a = frames.anchor(sprite, index);
      const anchor = [a[0] - x, a[1] - y];
      const ink = inkBounds(image, rect);
      if (!ink && clip.skipEmpty) continue;
      cells.push({ rect, anchor });
      if (!ink) continue;
      bounds[0] = Math.min(bounds[0], ink[0] - anchor[0]);
      bounds[1] = Math.min(bounds[1], ink[1] - anchor[1]);
      bounds[2] = Math.max(bounds[2], ink[2] - anchor[0]);
      bounds[3] = Math.max(bounds[3], ink[3] - anchor[1]);
    }
    if (!cells.length) return null;
    const content = Number.isFinite(bounds[0]) ? bounds : [-1, -1, 1, 1];
    return {
      count: cells.length, fps: clip.fps, index: -1,
      draw(index) {
        const cell = cells[index];
        paint(context, image, cell.rect, cell.anchor, content);
      }
    };
  }

  async function sequencePreview(entry, clip, context) {
    const { frames: files, fps } = clip;
    // Decode a moving window so an 82-frame background needn't load before it plays.
    const buffer = new Map();
    const get = index => {
      if (buffer.has(index)) return buffer.get(index);
      const image = readImage(source(entry, files[index]));
      buffer.set(index, image);
      if (buffer.size > 6) buffer.delete(buffer.keys().next().value);
      return image;
    };
    if (!await get(0)) return null;
    let newest = 0;
    let displayed = -1;
    let version = 0;
    return {
      count: files.length, fps, index: -1,
      draw(index, seek) {
        newest = index;
        if (seek) { version++; displayed = -1; }
        const expected = version;
        for (let step = 0; step < 3; step++) get((index + step) % files.length);
        get(index).then(image => {
          const distance = (newest - index + files.length) % files.length;
          if (!image || version !== expected || distance > 2 || displayed === newest) return;
          if (displayed !== -1 && distance > (newest - displayed + files.length) % files.length) return;
          const w = image.naturalWidth, h = image.naturalHeight;
          paint(context, image, [0, 0, w, h], [0, 0], [0, 0, w, h]);
          displayed = index;
        });
      }
    };
  }

  function defaultClip(entry) {
    return entry.clips.find(clip => clip.frames.length > 1) || entry.clips[0];
  }

  function hasCanvas(clip) {
    return clip && (!clip.sprite || clip.sprite.sheet || clip.sprite.cell);
  }

  function createPlayback(entry, clip, context) {
    return clip.sprite ? sheetPreview(entry, clip, context) : sequencePreview(entry, clip, context);
  }

  async function staticPreview(entry, parent, detailed, animateNative) {
    if (entry.type === 'audio' || entry.type === 'other') {
      parent.prepend(node('span', 'asset-placeholder', entry.type === 'audio' ? 'Áudio' : entry.ext?.toUpperCase() || 'Arquivo'));
      return;
    }
    const img = document.createElement('img');
    img.alt = '';
    img.decoding = 'async';
    img.onerror = () => img.replaceWith(node('span', 'asset-placeholder', 'Prévia indisponível'));
    const url = source(entry);
    if (entry.native && !animateNative) {
      const context = previewCanvas(parent, detailed);
      const image = await readImage(url);
      if (image) paint(context, image, [0, 0, image.width, image.height], [0, 0], [0, 0, image.width, image.height]);
      else context.canvas.replaceWith(node('span', 'asset-placeholder', 'Prévia indisponível'));
      return;
    }
    parent.prepend(img);
    img.src = url;
  }

  function setFrame(playback, index, seek = false) {
    if (playback.index === index && !seek) return;
    playback.index = index;
    playback.draw(index, seek);
  }

  function schedule() {
    if (!timer) timer = requestAnimationFrame(animate);
  }

  function animate(time) {
    timer = 0;
    let active = false;
    if (detail?.playing && detail.playback?.count > 1) {
      const play = detail.playback;
      detail.start ??= time;
      setFrame(play, (detail.offset + Math.floor((time - detail.start) * play.fps / 1000)) % play.count);
      updateFrameLabel();
      active = true;
    } else if (!dialog.open && motion.checked) {
      for (const play of previews.values()) {
        if (play.count < 2) continue;
        play.start ??= time;
        setFrame(play, Math.floor((time - play.start) * play.fps / 1000) % play.count);
        active = true;
      }
    }
    if (active) schedule();
  }

  const cardEntries = new WeakMap();
  const observer = new IntersectionObserver(records => {
    for (const { target, isIntersecting } of records) {
      const info = cardEntries.get(target);
      info.visible = isIntersecting;
      if (!isIntersecting) {
        if (info.entry.native) target.querySelector('img')?.remove();
        previews.delete(target);
        continue;
      }
      if (info.playback) {
        previews.set(target, info.playback);
        schedule();
      } else if (!info.ready || info.entry.native && motion.checked && !target.querySelector('img')) {
        loadCard(target, info);
      }
    }
  }, { rootMargin: '48px' });

  async function loadCard(target, info) {
    const { entry, clip } = info;
    info.ready = true;
    if (!hasCanvas(clip)) {
      await staticPreview(entry, target, false, motion.checked);
      return;
    }
    const context = previewCanvas(target, false);
    const play = await createPlayback(entry, clip, context);
    if (!target.isConnected) return;
    if (!play) {
      context.canvas.remove();
      await staticPreview(entry, target, false, motion.checked);
      return;
    }
    info.playback = play;
    setFrame(play, 0);
    if (info.visible) previews.set(target, play);
    schedule();
  }

  function card(entry) {
    const li = document.createElement('li');
    const button = node('button', 'asset-card');
    button.type = 'button';
    button.title = entry.title + ' · ' + entry.file;
    button.addEventListener('click', () => openEntry(entry, button));
    const target = node('span', 'asset-card-preview');
    if (entry.type === 'animated') target.append(node('span', 'asset-type', 'Animação'));
    const category = node('span', 'asset-card-meta', entry.category);
    if (entry.origin) {
      const badge = node('span', 'asset-license-badge', entry.origin.badge);
      badge.dataset.license = entry.origin.filter;
      badge.title = entry.origin.pack + ' · ' + entry.origin.author;
      category.append(badge);
    }
    button.append(target, node('span', 'asset-card-title', entry.title), category);
    li.append(button);
    cardEntries.set(target, { entry, clip: defaultClip(entry) });
    observer.observe(target);
    return li;
  }

  function render() {
    const query = data.normalize($('asset-search').value.trim()).split(/\s+/).filter(Boolean);
    const scope = $('asset-scope').value;
    const kind = $('asset-type').value;
    const category = $('asset-category').value;
    const license = $('asset-license').value;
    const results = entries.filter(entry => (!scope || scope === entry.scope) && (!kind || kind === entry.type)
      && (!category || category === entry.category) && (!license || license === (entry.origin?.filter || 'unknown'))
      && query.every(term => entry.search.includes(term)));
    const last = Math.max(0, Math.ceil(results.length / pageSize) - 1);
    page = Math.max(0, Math.min(page, last));
    observer.disconnect();
    previews.clear();
    grid.replaceChildren(...results.slice(page * pageSize, (page + 1) * pageSize).map(card));
    $('asset-results').textContent = results.length ? number.format(results.length) + (results.length === 1 ? ' resultado' : ' resultados')
      : license === 'open' ? 'Nenhum asset com CC0 confirmada neste filtro.' : 'Nenhum asset encontrado.';
    $('asset-page').textContent = (page + 1) + ' / ' + (last + 1);
    $('asset-prev').disabled = page === 0;
    $('asset-next').disabled = page === last;
    document.querySelector('.library-pages').hidden = last === 0;
  }

  function openEntry(entry, button) {
    origin = button;
    detail = { entry };
    $('asset-title').textContent = entry.title;
    $('asset-category-label').textContent = entry.category;
    const licenseTitle = $('asset-license-title');
    const licenseTerms = $('asset-license-terms');
    const licenseSource = $('asset-license-source');
    licenseTitle.textContent = entry.origin
      ? entry.origin.pack + ' · ' + entry.origin.author + (entry.origin.adapted ? ' · Adaptado' : '')
      : 'Licença não verificada';
    licenseTerms.hidden = licenseSource.hidden = !entry.origin;
    if (entry.origin) {
      licenseTerms.textContent = entry.origin.terms;
      licenseSource.href = entry.origin.url;
    }
    const select = $('asset-animation');
    select.replaceChildren(...entry.clips.map((clip, index) => new Option(clip.label, index)));
    select.value = entry.clips.indexOf(defaultClip(entry));
    dialog.showModal();
    loadDetail();
  }

  function updateFrameLabel() {
    const play = detail.playback;
    if (+$('asset-frame').value !== play.index + 1) $('asset-frame').value = play.index + 1;
    const label = (play.index + 1) + ' / ' + play.count;
    if ($('asset-frame-label').value !== label) $('asset-frame-label').value = label;
  }

  async function loadDetail(playing = motion.checked) {
    const version = ++detailVersion;
    const { entry } = detail;
    const clip = entry.clips[+$('asset-animation').value];
    detail.playback = null;
    detail.playing = playing;
    detail.start = null;
    detail.offset = 0;
    $('asset-controls').hidden = entry.type !== 'animated' && entry.clips.length < 2;
    $('asset-timeline').hidden = !entry.native;
    $('asset-frame').hidden = entry.native;
    $('asset-frame-label').hidden = entry.native;
    $('asset-play').textContent = playing ? 'Pausar' : 'Reproduzir';
    $('asset-animation').parentElement.hidden = entry.clips.length < 2;
    panel.replaceChildren();

    const file = clip && !clip.sprite ? clip.frames[0] : entry.file;
    const url = source(entry, file);
    $('asset-path').textContent = 'assets/' + file;
    $('asset-original').href = url;
    if (entry.type === 'audio') {
      const audio = document.createElement('audio');
      audio.controls = true;
      audio.preload = 'none';
      audio.src = url;
      panel.append(audio);
      return;
    }
    if (!hasCanvas(clip)) {
      await staticPreview(entry, panel, true, playing);
      return;
    }
    const context = previewCanvas(panel, true);
    const play = await createPlayback(entry, clip, context);
    if (version !== detailVersion) return;
    if (!play) {
      context.canvas.replaceWith(node('span', 'asset-placeholder', 'Prévia indisponível'));
      return;
    }
    detail.playback = play;
    setFrame(play, 0);
    $('asset-timeline').hidden = play.count <= 1;
    $('asset-frame').max = play.count;
    updateFrameLabel();
    schedule();
  }

  function setPlaying(playing) {
    if (!detail) return;
    if (detail.entry.native) {
      loadDetail(playing);
      return;
    }
    detail.playing = playing;
    detail.start = null;
    detail.offset = detail.playback?.index || 0;
    $('asset-play').textContent = playing ? 'Pausar' : 'Reproduzir';
    schedule();
  }

  function refresh() {
    entries = data.build();
    const select = $('asset-category');
    const current = select.value;
    const categories = [...new Set(entries.map(entry => entry.category))].sort(data.sort.compare);
    select.replaceChildren(new Option('Todas', ''), ...categories.map(category => new Option(category)));
    if (categories.includes(current)) select.value = current;
    render();
  }

  for (const id of ['asset-search', 'asset-scope', 'asset-category', 'asset-type', 'asset-license']) {
    $(id).addEventListener('input', () => { page = 0; render(); });
  }
  for (const [id, amount] of [['asset-prev', -1], ['asset-next', 1]]) {
    $(id).addEventListener('click', () => { page += amount; render(); });
  }
  motion.addEventListener('change', () => render());
  $('asset-animation').addEventListener('change', () => loadDetail(detail.playing));
  $('asset-play').addEventListener('click', () => setPlaying(!detail.playing));
  $('asset-frame').addEventListener('input', () => {
    setPlaying(false);
    setFrame(detail.playback, +$('asset-frame').value - 1, true);
    updateFrameLabel();
  });
  dialog.addEventListener('close', () => {
    detailVersion++;
    detail = null;
    panel.replaceChildren();
    if (origin?.isConnected) origin.focus();
    schedule();
  });
  window.addEventListener('chemscape:sprites-changed', () => { images.clear(); refresh(); });
  store.ready.then(refresh);
})();
