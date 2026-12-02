(function () {
  'use strict';

  const button = document.getElementById('asset-catalog-button');
  const dialog = document.getElementById('asset-catalog');
  const find = selector => dialog.querySelector(selector);
  const search = find('input[type="search"]');
  const filters = find('.catalog-filters');
  const results = find('.catalog-results');
  const grid = find('.catalog-grid');
  const details = find('.catalog-details');
  const count = find('.catalog-count');
  const message = find('.catalog-message');
  const retry = find('.catalog-retry');
  const reset = find('.catalog-reset');
  const more = find('.catalog-more');
  const narrow = window.matchMedia('(max-width: 720px)');
  const categories = {
    all: 'Todos', food: 'Comida e bebida', npc: 'NPCs', playable: 'Jogáveis', furniture: 'Móveis',
    animals: 'Animais', nature: 'Natureza', places: 'Cenários', culture: 'Cultura', objects: 'Objetos', effects: 'Efeitos'
  };
  const pageSize = 24;
  const normalize = text => text.toLocaleLowerCase('pt-BR').normalize('NFD').replace(/\p{M}/gu, '');
  const images = new Map();
  const cardArt = new WeakMap();
  const renderedCards = new Map();
  let entries, loading, category = 'all', matches = [], drawn = 0, selected;
  let timer, previewRequest = 0, openedCard;

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function loadEntries() {
    if (entries) return Promise.resolve(entries);
    if (loading) return loading;
    loading = new Promise((resolve, reject) => {
      const script = element('script');
      script.src = 'js/asset-catalog-data.js';
      script.onload = () => {
        script.remove();
        const records = window.VoicesAssetCatalog;
        if (!Array.isArray(records)) { reject(new Error('Catálogo indisponível')); return; }
        const collator = new Intl.Collator('pt-BR', { sensitivity: 'base', numeric: true });
        entries = records.map(entry => ({ ...entry, searchName: normalize(entry.name), terms: normalize([
          entry.name, entry.description, entry.place, entry.story, categories[entry.category],
          ...(entry.aliases || []), ...(entry.animations || []).map(clip => clip.name)
        ].join(' ')) })).sort((a, b) => collator.compare(a.name, b.name));
        resolve(entries);
      };
      script.onerror = () => { script.remove(); reject(new Error('Catálogo indisponível')); };
      document.head.append(script);
    }).finally(() => { loading = null; });
    return loading;
  }

  function image(src) {
    if (images.has(src)) return images.get(src);
    const request = new Promise((resolve, reject) => {
      const asset = new Image();
      asset.onload = () => resolve(asset);
      asset.onerror = reject;
      asset.src = src;
    }).catch(error => { images.delete(src); throw error; });
    images.set(src, request);
    if (images.size > 64) images.delete(images.keys().next().value);
    return request;
  }

  function draw(canvas, asset, box = [0, 0, 1, 1]) {
    const context = canvas.getContext('2d');
    const [x, y, w, h] = box.map((fraction, i) => Math.round(fraction * (i % 2 ? asset.naturalHeight : asset.naturalWidth)));
    const scale = Math.min(canvas.width / w, canvas.height / h) * 0.91;
    const width = w * scale, height = h * scale;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.imageSmoothingEnabled = scale < 1;
    context.drawImage(asset, x, y, w, h, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
  }

  function thumbnail(canvas, art) {
    image(art.src).then(asset => {
      if (canvas.isConnected) draw(canvas, asset, art.box);
    }).catch(() => { if (canvas.isConnected) canvas.hidden = true; });
  }

  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(items => {
    for (const item of items) if (item.isIntersecting) {
      observer.unobserve(item.target);
      const art = cardArt.get(item.target);
      if (art) thumbnail(item.target, art);
    }
  }, { rootMargin: '96px 0px' }) : null;

  function appendPage() {
    const fragment = document.createDocumentFragment();
    const next = matches.slice(drawn, drawn + pageSize);
    for (const entry of next) {
      const card = element('button', 'catalog-card');
      card.type = 'button';
      card.setAttribute('aria-pressed', String(entry === selected));
      const art = element('span', 'catalog-card-art');
      const canvas = element('canvas');
      canvas.width = 260;
      canvas.height = 168;
      canvas.setAttribute('aria-hidden', 'true');
      art.append(canvas);
      const copy = element('span', 'catalog-card-copy');
      copy.append(element('span', 'catalog-card-name', entry.name), element('span', 'catalog-card-type', categories[entry.category]));
      card.append(art, copy);
      card.addEventListener('click', () => {
        openedCard = card;
        showDetails(entry);
        dialog.classList.add('catalog-open-detail');
        if (narrow.matches) details.querySelector('.catalog-back').focus();
      });
      renderedCards.set(entry, card);
      fragment.append(card);
      if (observer) {
        cardArt.set(canvas, entry.art);
        observer.observe(canvas);
      } else thumbnail(canvas, entry.art);
    }
    grid.append(fragment);
    drawn += next.length;
    more.hidden = drawn >= matches.length;
    return renderedCards.get(next[0]);
  }

  function updateResults() {
    if (!entries) return;
    const query = normalize(search.value).trim().replace(/\s+/g, ' ');
    const tokens = query.split(' ').filter(Boolean);
    matches = entries.filter(entry => (category === 'all' || entry.category === category) &&
      tokens.every(token => entry.terms.includes(token)));
    if (tokens.length) {
      const relevance = entry => entry.searchName === query ? 0 : entry.searchName.startsWith(query) ? 1
        : tokens.every(token => entry.searchName.includes(token)) ? 2 : 3;
      matches.sort((a, b) => relevance(a) - relevance(b));
    }
    count.textContent = `${matches.length.toLocaleString('pt-BR')} ${matches.length === 1 ? 'asset' : 'assets'}`;
    reset.hidden = category === 'all' && !tokens.length;
    for (const chip of filters.children) chip.setAttribute('aria-pressed', String(chip.dataset.category === category));
    observer?.disconnect();
    renderedCards.clear();
    grid.replaceChildren();
    drawn = 0;
    results.scrollTop = 0;
    openedCard = null;
    dialog.classList.remove('catalog-open-detail');
    message.textContent = 'Nenhum asset encontrado. Tente outro termo ou categoria.';
    message.hidden = matches.length > 0;
    appendPage();
    if (matches.length && !narrow.matches) showDetails(matches[0]);
    else clearDetails();
  }

  function pause() {
    clearInterval(timer);
    timer = null;
    previewRequest++;
  }

  function clearDetails() {
    pause();
    renderedCards.get(selected)?.setAttribute('aria-pressed', 'false');
    selected = null;
    details.hidden = true;
    details.replaceChildren();
  }

  function showDetails(entry) {
    clearDetails();
    selected = entry;
    renderedCards.get(entry)?.setAttribute('aria-pressed', 'true');
    details.hidden = false;
    details.scrollTop = 0;
    const back = element('button', 'catalog-back', '← Voltar aos resultados');
    back.type = 'button';
    back.addEventListener('click', () => {
      dialog.classList.remove('catalog-open-detail');
      clearDetails();
      openedCard?.focus();
    });
    const label = element('p', 'catalog-detail-category', categories[entry.category]);
    const name = element('h3', null, entry.name);
    const art = element('div', 'catalog-detail-art');
    const canvas = element('canvas');
    canvas.width = 540;
    canvas.height = 330;
    canvas.setAttribute('aria-hidden', 'true');
    const unavailable = element('span', 'catalog-preview-error', 'Imagem indisponível');
    unavailable.hidden = true;
    art.append(canvas, unavailable);
    details.append(back, label, name, art, element('p', 'catalog-description', entry.description));
    if (entry.place) details.append(element('p', 'catalog-place', entry.place));
    details.append(element('h4', null, 'História no jogo'), element('p', null, entry.story || 'Contexto ainda sem registro no catálogo.'));
    const clips = entry.animations || [];
    if (!clips.length) {
      art.after(element('p', 'catalog-static', 'Prévia estática'));
      paint(entry.art.src, [entry.art.box]);
      return;
    }

    const animationLabel = element('label', 'catalog-animation-label', 'Animações');
    const controls = element('div', 'catalog-animation-controls');
    const select = element('select');
    select.id = 'catalog-animation';
    animationLabel.htmlFor = select.id;
    const cover = element('option', null, 'Imagem do asset');
    cover.value = '';
    select.append(cover);
    for (const [i, clip] of clips.entries()) {
      const option = element('option', null, clip.name);
      option.value = i;
      select.append(option);
    }
    const play = element('button', 'catalog-play', 'Reproduzir');
    play.type = 'button';
    controls.append(select, play);
    art.after(animationLabel, controls);
    paint(entry.art.src, [entry.art.box]);
    select.addEventListener('change', () => {
      pause();
      play.textContent = 'Reproduzir';
      if (select.value === '') paint(entry.art.src, [entry.art.box]);
      else {
        const clip = clips[Number(select.value)];
        paint(clip.src, clip.frames);
      }
    });
    play.addEventListener('click', () => {
      if (play.textContent === 'Pausar') {
        pause();
        play.textContent = 'Reproduzir';
        return;
      }
      if (select.value === '') select.value = '0';
      const clip = clips[Number(select.value)];
      play.textContent = 'Pausar';
      paint(clip.src, clip.frames, clip.fps, () => { play.textContent = 'Reproduzir'; });
    });

    function paint(src, frames, fps, onError) {
      const request = ++previewRequest;
      unavailable.hidden = true;
      canvas.hidden = false;
      image(src).then(asset => {
        if (request !== previewRequest || !dialog.open) return;
        let frame = 0;
        draw(canvas, asset, frames[frame]);
        if (fps) timer = setInterval(() => {
          frame = (frame + 1) % frames.length;
          draw(canvas, asset, frames[frame]);
        }, 1000 / fps);
      }).catch(() => {
        if (request !== previewRequest) return;
        canvas.hidden = true;
        unavailable.hidden = false;
        onError?.();
      });
    }
  }

  async function refresh() {
    retry.hidden = true;
    if (!entries) {
      count.textContent = 'Carregando catálogo…';
      message.hidden = true;
      results.setAttribute('aria-busy', 'true');
    }
    try {
      await loadEntries();
      if (dialog.open) updateResults();
    } catch {
      count.textContent = '';
      message.textContent = 'O catálogo está indisponível no momento.';
      message.hidden = false;
      retry.hidden = false;
    } finally {
      results.removeAttribute('aria-busy');
    }
  }

  for (const [id, label] of Object.entries(categories)) {
    const chip = element('button', 'catalog-filter', label);
    chip.type = 'button';
    chip.dataset.category = id;
    chip.setAttribute('aria-pressed', String(id === category));
    chip.addEventListener('click', () => { category = id; updateResults(); });
    filters.append(chip);
  }
  button.addEventListener('click', () => { dialog.showModal(); refresh(); });
  dialog.addEventListener('close', () => { clearDetails(); button.focus(); });
  dialog.addEventListener('keydown', event => event.stopPropagation());
  search.addEventListener('input', updateResults);
  reset.addEventListener('click', () => { category = 'all'; search.value = ''; updateResults(); search.focus(); });
  retry.addEventListener('click', refresh);
  more.addEventListener('click', () => appendPage()?.focus());
  narrow.addEventListener('change', () => {
    if (!dialog.open) return;
    if (narrow.matches && !dialog.classList.contains('catalog-open-detail')) clearDetails();
    else if (!narrow.matches && !selected && matches.length) showDetails(matches[0]);
  });
})();
