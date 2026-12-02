import { CATALOG, SECTIONS } from './data.js';
import { JerryVoices } from '../jerry/voice.js';
import { LINES } from '../jerry/data.js';
import { whenModelReady } from '../models.js';

const normalize = (text) => text.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
const SEEDS = [0x0b4c, 0x5a314, 0x98cf3];
const defaultEntry = CATALOG.find((item) => item.id === 'jerry');

export function bindCatalog(game, setState) {
  const dialog = document.getElementById('catalog');
  const el = (suffix) => document.getElementById(`catalog-${suffix}`);
  const search = el('search');
  const animation = el('animation');
  const pause = el('pause');
  const speak = el('speak');
  const seed = el('seed');
  const room = el('room');
  const home = el('home');
  const status = el('status');
  const list = el('results');
  let preview;
  let selected = defaultEntry;
  let section = 'entity';
  let job = 0;
  let voice;
  let speech = 0;
  const records = CATALOG.map((item) => ({
    item, text: normalize([item.name, item.subtitle, item.story, ...(item.details?.flat() || [])].filter(Boolean).join(' ')),
  }));

  function setOptions(select, list, label = select.id.replace('catalog-', '')) {
    select.replaceChildren(...list.map(([value, name]) => new Option(name, value)));
    el(`${label}-label`).hidden = !list.length;
  }

  function showStatus(message = '') {
    status.textContent = message;
    status.hidden = !message;
  }

  function stopSpeech() {
    speech++;
    voice?.stop('jerry');
    speak.textContent = 'Ouvir fala';
    speak.setAttribute('aria-pressed', 'false');
  }

  function updateList() {
    const query = normalize(search.value.trim()).split(/\s+/).filter(Boolean);
    const matches = records.filter(({ item, text }) => query.length ? query.every((word) => text.includes(word)) : item.type === section);
    const chips = Array.from(el('sections').querySelectorAll('button'));
    for (const button of chips) button.setAttribute('aria-pressed', String(!query.length && button.value === section));
    const rows = matches.map(({ item }) => {
      const row = document.createElement('li');
      const b = document.createElement('button');
      const title = document.createElement('span');
      const qualification = document.createElement('small');
      b.type = 'button';
      b.setAttribute('aria-current', String(item === selected));
      title.textContent = item.name;
      qualification.textContent = item.subtitle;
      b.append(title, qualification);
      b.addEventListener('click', () => {
        selected = item;
        section = item.type;
        b.parentElement.parentElement.querySelector('[aria-current="true"]')?.setAttribute('aria-current', 'false');
        b.setAttribute('aria-current', 'true');
        showEntry();
      });
      row.append(b);
      return row;
    });
    if (!rows.length) {
      const empty = document.createElement('li');
      empty.className = 'catalog-empty';
      empty.textContent = 'Nenhum registro encontrado.';
      rows.push(empty);
    }
    list.replaceChildren(...rows);
  }

  function showEntry(keepSeed = false) {
    const entry = selected;
    const current = ++job;
    el('name').textContent = entry.name;
    el('kind').textContent = entry.subtitle || SECTIONS.find(([id]) => id === entry.type)?.[1];
    el('story').textContent = entry.story;
    const fields = (entry.details || []).flatMap(([term, value]) => {
      const dt = document.createElement('dt');
      const dd = document.createElement('dd');
      dt.textContent = term;
      dd.textContent = value;
      return [dt, dd];
    });
    el('details').replaceChildren(...fields);
    el('details').hidden = !fields.length;
    if (!keepSeed) setOptions(seed, entry.type === 'room' ? SEEDS.map((n) => [n, n.toString()]) : []);
    setOptions(room, []);
    setOptions(animation, []);
    pause.hidden = true;
    speak.hidden = true;
    stopSpeech();
    home.disabled = true;
    preview?.clear();
    showStatus(entry.type === 'room' ? 'Gerando ambiente…' : 'Montando a prévia…');
    // Deixa a seleção e o aviso aparecerem antes de gerar a seção.
    requestAnimationFrame(() => setTimeout(async () => {
      if (!dialog.open || current !== job) return;
      try {
        if (!preview) {
          const { CatalogPreview } = await import('./preview.js');
          if (!dialog.open || current !== job) return;
          preview = new CatalogPreview(el('stage'), game);
        }
        if (entry.id === 'jerry') {
          await whenModelReady('jerry');
          if (!dialog.open || current !== job) return;
        }
        const model = preview.show(entry, Number(seed.value));
        if (!model) return showStatus('Modelo indisponível. Se o jogo ainda estiver carregando, selecione este registro novamente.');
        const paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
        preview.setPaused(paused);
        pause.textContent = paused ? 'Reproduzir' : 'Pausar';
        pause.hidden = !model.animations.length;
        speak.hidden = entry.id !== 'jerry';
        setOptions(animation, model.animations);
        setOptions(room, model.views?.map(({ label }, i) => [i, label]) || []);
        home.disabled = false;
        showStatus();
      } catch (error) {
        console.warn('[catálogo]', entry.id, error);
        showStatus('Não foi possível montar esta prévia. Selecione outro registro para continuar.');
      }
    }, 0));
  }

  for (const [id, name] of SECTIONS) {
    const button = document.createElement('button');
    button.type = 'button';
    button.value = id;
    button.textContent = name;
    button.addEventListener('click', () => {
      search.value = '';
      section = id;
      if (selected.type !== id) {
        selected = id === 'entity' ? defaultEntry : CATALOG.find((item) => item.type === id);
        showEntry();
      }
      updateList();
    });
    el('sections').append(button);
  }

  search.addEventListener('input', updateList);
  animation.addEventListener('change', () => {
    stopSpeech();
    preview?.setAnimation(animation.value);
    pause.textContent = 'Pausar';
  });
  speak.addEventListener('click', () => {
    if (speak.getAttribute('aria-pressed') === 'true') return stopSpeech();
    game.audio.init();
    voice = JerryVoices.get(game.audio);
    const request = ++speech;
    animation.value = 'talk';
    preview?.setAnimation('talk');
    pause.textContent = 'Pausar';
    voice.play('jerry', LINES.untamed[0], null, 1.2, {
      start: () => {
        if (request !== speech) return;
        speak.textContent = 'Parar fala';
        speak.setAttribute('aria-pressed', 'true');
      },
      end: () => { if (request === speech) stopSpeech(); },
    });
  });
  seed.addEventListener('change', () => showEntry(true));
  room.addEventListener('change', () => preview?.selectView(Number(room.value)));
  home.addEventListener('click', () => preview?.resetCamera());
  pause.addEventListener('click', () => {
    if (!preview) return;
    preview.setPaused(!preview.paused);
    pause.textContent = preview.paused ? 'Reproduzir' : 'Pausar';
  });
  el('btn').addEventListener('click', () => {
    if (game.state !== 'menu' || dialog.open) return;
    setState('catalog');
    dialog.showModal();
    updateList();
    showEntry();
    search.focus();
  });
  el('close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    job++;
    preview?.close();
    stopSpeech();
    setState('menu');
    el('btn').focus();
  });
}
