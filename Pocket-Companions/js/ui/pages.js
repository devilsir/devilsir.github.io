import { FOODS, MINIGAMES, PETS, ROOMS, SHOP_OFFERS } from '../config.js';
import { getLanguage, translate } from '../i18n.js';
import { clamp, downloadBlob, formatTimeAway } from '../utils.js';
import { icon } from './icons.js';

export const tr = (pt, en) => (getLanguage() === 'en' ? en : pt);
export const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

export function make(tag, className = '', html = '') {
  const element = document.createElement(tag);
  if (tag === 'button') element.type = 'button';
  if (className) element.className = className;
  if (html) element.innerHTML = html;
  return element;
}

const FOOD_LOOK = {
  meal: { icon: 'bowl', tint: '#c8744f' }, snack: { icon: 'biscuit', tint: '#b98645' },
  treat: { icon: 'treat', tint: '#c25b78' }, water: { icon: 'drop', tint: '#4f8fa8' }, medicine: { icon: 'pill', tint: '#6f9c6b' }
};
const FOOD_TEXT = {
  meal: ['Refeição completa', 'Balanced meal', 'Mata a fome e faz bem à saúde', 'Fills up and supports health'],
  snack: ['Petisco crocante', 'Crunchy snack', 'Lanche rápido, um pouco de alegria', 'Quick bite, a little joy'],
  treat: ['Mimo especial', 'Star treat', 'Muita alegria, pouca comida', 'Lots of joy, little food'],
  water: ['Água fresca', 'Fresh water', 'Hidrata e dá disposição', 'Hydrates and refreshes'],
  medicine: ['Remédio suave', 'Gentle medicine', 'Para quando a saúde está baixa', 'For low health moments']
};
const ROOM_ICON = { living: 'sofa', garden: 'tree', bedroom: 'moon', kitchen: 'bowl', playroom: 'ball', bathroom: 'tub', park: 'paw', training: 'goal' };
const GAME_LOOK = {
  chase: ['#d77b4a', 'ball'], stars: ['#3f4f8c', 'star'], light: ['#b9793a', 'moon'], hidden: ['#6d8b57', 'biscuit'],
  rhythm: ['#a0507e', 'sound'], obstacle: ['#3f8296', 'paw'], memory: ['#8a6bb0', 'album'], maze: ['#4f8161', 'tree']
};

export const itemName = (id) => (FOOD_TEXT[id] ? tr(FOOD_TEXT[id][0], FOOD_TEXT[id][1]) : id);

function badge(name, tint) {
  return `<span class="badge" style="--tint:${tint}">${icon(name)}</span>`;
}

const stars = (count) => `<span class="stars" aria-label="${count}/3">${[1, 2, 3].map((n) => `<i class="${n <= count ? 'is-on' : ''}">${icon('star')}</i>`).join('')}</span>`;

function sectionTitle(text) { return make('h3', 'section-title', esc(text)); }

export function createPages({ store, living, album, actions }) {
  const slot = () => store.active;

  function menu(root) {
    const petName = slot().petName;
    const entries = [
      ['places', 'home', tr('Casa e passeios', 'Home and walks'), translate(ROOMS[slot().activeRoom]?.name || '')],
      ['life', 'paw', tr(`Vida de ${petName}`, `${petName}’s life`), tr('Personalidade, treino e amigos', 'Personality, training and friends')],
      ['goals', 'goal', tr('Metas do dia', 'Daily goals'), tr(`${slot().daily.objectives.filter((goal) => goal.complete).length} de 3 cumpridas`, `${slot().daily.objectives.filter((goal) => goal.complete).length} of 3 done`)],
      ['album', 'album', tr('Álbum', 'Album'), tr(`${album.photos.length} fotos`, `${album.photos.length} photos`)],
      ['stories', 'book', tr('Histórias', 'Stories'), tr('Missão, eventos e sonhos', 'Quest, events and dreams')],
      ['shop', 'shop', tr('Loja', 'Shop'), tr(`${slot().currency} moedas`, `${slot().currency} coins`)],
      ['wardrobe', 'hanger', tr('Guarda-roupa', 'Wardrobe'), tr('Provar e comprar acessórios', 'Try on and buy accessories')],
      ['decorate', 'sofa', tr('Decorar', 'Decorate'), tr('Comprar e arrumar móveis', 'Buy and arrange furniture')],
      ['pets', 'swap', tr('Meus pets', 'My pets'), tr('Trocar ou adotar outro', 'Switch or adopt another')],
      ['settings', 'gear', tr('Ajustes', 'Settings'), '']
    ];
    const list = make('div', 'menu-list');
    entries.forEach(([id, symbol, label, note]) => {
      const row = make('button', 'menu-row', `${icon(symbol)}<span><strong>${esc(label)}</strong>${note ? `<small>${esc(note)}</small>` : ''}</span>${icon('next', 'is-chevron')}`);
      row.addEventListener('click', () => actions.go(id));
      list.append(row);
    });
    const pause = make('button', 'menu-foot', tr('Pausar o jogo', 'Pause the game'));
    pause.addEventListener('click', actions.pause);
    const home = make('button', 'menu-foot', tr('Tela inicial', 'Title screen'));
    home.addEventListener('click', actions.title);
    const foot = make('div', 'menu-feet');
    foot.append(pause, home);
    root.append(list, foot);
  }

  function serve(root) {
    const { stats, inventory, petName } = slot();
    const full = stats.fullness;
    const meter = make('div', 'fullness', `<span>${full > 82 ? esc(tr(`${petName} está de barriga cheia`, `${petName} is full`)) : tr('Barriga', 'Tummy')}</span><i><b style="width:${clamp(full)}%"></b></i>`);
    root.append(meter);
    const list = make('div', 'food-list');
    Object.values(FOODS).forEach((food) => {
      const count = inventory[food.id] ?? 0;
      const limit = food.id === 'water' ? 98 : food.id === 'treat' ? 92 : 82;
      const look = FOOD_LOOK[food.id];
      const text = FOOD_TEXT[food.id];
      const card = make('button', 'food-card', `${badge(look.icon, look.tint)}<span><strong>${esc(tr(text[0], text[1]))}</strong><small>${esc(tr(text[2], text[3]))}</small></span><b>${count}</b>`);
      card.disabled = count <= 0 || full > limit;
      card.addEventListener('click', () => actions.feed(food.id));
      list.append(card);
    });
    const more = make('button', 'button button-small', tr('Repor a despensa', 'Restock the pantry'));
    more.addEventListener('click', () => actions.go('shop'));
    root.append(list, more);
  }

  function games(root) {
    const stats = slot().minigameStats || {};
    const grid = make('div', 'game-grid');
    MINIGAMES.forEach((game) => {
      const [tint, symbol] = GAME_LOOK[game.id];
      const entry = stats[game.id];
      const card = make('button', 'game-card', `<span class="game-art" data-art="${game.id}" style="--tint:${tint}">${icon(symbol)}</span><strong>${esc(translate(game.name))}</strong><small>${esc(translate(game.type))}</small>${stars(entry?.bestRating || 0)}`);
      card.addEventListener('click', () => actions.game(game.id));
      grid.append(card);
    });
    root.append(grid);
  }

  function health(root) {
    const { stats, inventory, petName } = slot();
    const rows = [
      ['hunger', tr('Fome', 'Food'), tr('Dar comida', 'Feed'), () => actions.go('feed')],
      ['energy', tr('Energia', 'Energy'), tr('Dormir', 'Rest'), () => actions.sleep()],
      ['hygiene', tr('Higiene', 'Hygiene'), tr('Dar banho', 'Bathe'), () => actions.clean()],
      ['happiness', tr('Alegria', 'Joy'), tr('Brincar', 'Play'), () => actions.go('play')],
      ['social', tr('Companhia', 'Company'), tr('Carinho', 'Pet'), () => actions.pet()]
    ];
    const worst = rows.reduce((low, row) => (stats[row[0]] < stats[low[0]] ? row : low), rows[0]);
    const fine = stats.health >= 60 && stats[worst[0]] >= 35;
    root.append(make('p', 'lead', esc(fine ? tr(`${petName} está bem.`, `${petName} is doing well.`) : tr(`${petName} precisa de atenção.`, `${petName} needs some care.`))));
    const list = make('div', 'vital-list');
    const line = (key, label, action, handler) => {
      const value = clamp(stats[key]);
      const row = make('div', `vital ${value < 35 ? 'is-low' : value < 60 ? 'is-mid' : ''}`, `<span>${esc(label)}</span><i><b style="width:${value}%"></b></i><em>${Math.round(value)}</em>`);
      const button = make('button', 'button button-small', esc(action));
      button.addEventListener('click', handler);
      row.append(button);
      list.append(row);
    };
    line('health', tr('Saúde', 'Health'), `${tr('Remédio', 'Medicine')} · ${inventory.medicine ?? 0}`, () => actions.medicine());
    rows.forEach((row) => line(...row));
    root.append(list);
  }

  function rooms(root) {
    const current = slot();
    const list = make('div', 'room-list');
    Object.values(ROOMS).forEach((room) => {
      const unlocked = current.unlockedRooms.includes(room.id);
      const here = current.activeRoom === room.id && !actions.travelling();
      const enoughLevel = current.level >= room.unlockLevel;
      const status = here ? tr('Vocês estão aqui', 'You are here') : unlocked ? '' : enoughLevel ? tr(`${room.cost} moedas`, `${room.cost} coins`) : tr(`Nível ${room.unlockLevel}`, `Level ${room.unlockLevel}`);
      const row = make('button', `menu-row ${here ? 'is-here' : ''} ${unlocked ? '' : 'is-locked'}`, `${icon(unlocked ? ROOM_ICON[room.id] : 'lock')}<span><strong>${esc(translate(room.name))}</strong>${status ? `<small>${esc(status)}</small>` : ''}</span>${here ? '' : icon('next', 'is-chevron')}`);
      row.disabled = here || (!unlocked && (!enoughLevel || current.currency < room.cost));
      row.addEventListener('click', () => actions.room(room.id));
      list.append(row);
    });
    root.append(list);
  }

  function shop(root) {
    root.append(make('p', 'lead', `${icon('coin')} ${slot().currency} <small>${tr('moedas', 'coins')}</small>`));
    const list = make('div', 'food-list');
    SHOP_OFFERS.forEach((offer) => {
      const look = FOOD_LOOK[offer.id];
      const text = FOOD_TEXT[offer.id];
      const owned = slot().inventory[offer.id] ?? 0;
      const row = make('div', 'food-card is-static', `${badge(look.icon, look.tint)}<span><strong>${esc(tr(text[0], text[1]))}</strong><small>${esc(tr(text[2], text[3]))} · ${tr(`você tem ${owned}`, `you have ${owned}`)}</small></span>`);
      const buy = make('button', 'button button-small', `${icon('coin')} ${offer.cost}`);
      buy.setAttribute('aria-label', tr(`Comprar ${text[0]} por ${offer.cost} moedas`, `Buy ${text[1]} for ${offer.cost} coins`));
      buy.disabled = slot().currency < offer.cost;
      buy.addEventListener('click', () => actions.buy(offer));
      row.append(buy);
      list.append(row);
    });
    root.append(list);
    const links = make('div', 'button-row');
    [['wardrobe', tr('Acessórios', 'Accessories')], ['decorate', tr('Móveis', 'Furniture')]].forEach(([id, label]) => {
      const link = make('button', 'button button-small', label);
      link.addEventListener('click', () => actions.go(id));
      links.append(link);
    });
    root.append(links, make('p', 'note', tr('Moedas vêm dos jogos e das metas do dia.', 'Coins come from games and daily goals.')));
  }

  function goals(root, livingUI) {
    const { daily, streak } = slot();
    root.append(make('p', 'lead', streak.current > 0 ? tr(`${streak.current} dias seguidos <small>recorde ${streak.best}</small>`, `${streak.current}-day streak <small>best ${streak.best}</small>`) : tr('Três metas por dia', 'Three goals a day')));
    const list = make('div', 'goal-list');
    daily.objectives.forEach((goal) => {
      const ratio = clamp((goal.progress / goal.target) * 100);
      list.append(make('div', `goal ${goal.complete ? 'is-done' : ''}`, `${icon('goal')}<span><strong>${esc(translate(goal.label))}</strong><i><b style="width:${ratio}%"></b></i></span><em>${goal.complete ? tr('feito', 'done') : `${Math.min(goal.progress, goal.target)}/${goal.target}`}</em>`));
    });
    root.append(list, make('p', 'note', daily.claimed ? tr('Prêmio de hoje recebido: 55 moedas e 35 de experiência.', 'Today’s reward received: 55 coins and 35 XP.') : tr('Completar as três vale 55 moedas e 35 de experiência.', 'Finishing all three earns 55 coins and 35 XP.')));
    livingUI.renderWeekly(root);
    livingUI.renderCalendar(root);
  }

  function photos(root) {
    if (!album.photos.length) {
      const empty = make('div', 'empty-state', `${icon('camera')}<p>${tr('O álbum está vazio. As três últimas fotos também vão para a parede de casa.', 'The album is empty. Your three latest photos also go up on the wall at home.')}</p>`);
      const open = make('button', 'button button-primary', tr('Tirar a primeira foto', 'Take the first photo'));
      open.addEventListener('click', () => actions.photo());
      empty.append(open);
      root.append(empty);
      return;
    }
    const grid = make('div', 'photo-grid');
    album.photos.forEach((photo) => {
      const when = new Date(photo.at).toLocaleDateString(getLanguage(), { day: 'numeric', month: 'short' });
      const card = make('figure', 'photo-card', `<img src="${photo.url}" alt="${esc(tr(`Foto de ${photo.name}`, `Photo of ${photo.name}`))}" loading="lazy"><figcaption>${esc(translate(ROOMS[photo.room]?.name || ''))} · ${when}</figcaption>`);
      const row = make('div', 'photo-actions');
      const save = make('button', 'round-button is-quiet', icon('download'));
      save.setAttribute('aria-label', tr('Baixar foto', 'Download photo'));
      save.addEventListener('click', async () => downloadBlob(await album.print(photo, getLanguage()), `${photo.name.toLowerCase().replace(/[^a-z0-9]+/gi, '-')}-${photo.id}.jpg`));
      const remove = make('button', 'round-button is-quiet', icon('trash'));
      remove.setAttribute('aria-label', tr('Apagar foto', 'Delete photo'));
      remove.addEventListener('click', () => actions.confirm(tr('Apagar esta foto?', 'Delete this photo?'), tr('Ela sai do álbum e não dá para recuperar.', 'It leaves the album and cannot be recovered.'), tr('Apagar', 'Delete'), async () => {
        await album.remove(photo.id);
        actions.photosChanged();
      }));
      row.append(save, remove);
      card.append(row);
      grid.append(card);
    });
    root.append(grid);
  }

  function collection(root) {
    const current = slot();
    const groups = [
      [tr('Conquistas', 'Achievements'), [
        ['first-level', tr('Crescendo juntos', 'Growing together'), tr('Chegar ao nível 2', 'Reach level 2')],
        ['daily-rhythm', tr('Dia completo', 'Full day'), tr('Cumprir as três metas do dia', 'Finish all three daily goals')],
        ['gentle-friend', tr('Mão leve', 'Gentle hand'), tr('Fazer carinho vinte vezes', 'Pet them twenty times')],
        ['first-game', tr('Parceiros de jogo', 'Play partners'), tr('Terminar um jogo', 'Finish a game')]
      ].map(([id, name, how]) => ({ name, how, done: current.achievements.includes(id), symbol: 'star' }))],
      [tr('Descobertas', 'Discoveries'), store.getCollection().map((item) => ({ name: translate(item.name), how: translate(item.condition), done: item.unlocked, symbol: { Toy: 'ball', Bed: 'moon', Lamp: 'star', Photo: 'camera', Memory: 'album' }[item.type] || 'bowl' }))],
      [tr('Lugares', 'Places'), Object.values(ROOMS).map((room) => ({ name: translate(room.name), how: tr('Ainda não visitado', 'Not visited yet'), done: Boolean(current.visitedRooms?.includes(room.id)), symbol: ROOM_ICON[room.id] }))]
    ];
    groups.forEach(([title, items]) => {
      root.append(sectionTitle(`${title} · ${items.filter((item) => item.done).length}/${items.length}`));
      const list = make('div', 'token-grid');
      items.forEach((item) => list.append(make('div', `token ${item.done ? 'is-done' : ''}`, `${icon(item.done ? item.symbol : 'lock')}<strong>${esc(item.name)}</strong>${item.done ? '' : `<small>${esc(item.how)}</small>`}`)));
      root.append(list);
    });
  }

  function slots(root) {
    store.data.slots.forEach((entry, index) => {
      if (!entry) {
        const empty = make('button', 'pet-slot is-empty', `<span class="badge" style="--tint:#b98645">${icon('paw')}</span><span><strong>${tr('Adotar um pet', 'Adopt a pet')}</strong><small>${tr('Lugar livre', 'Free spot')}</small></span>${icon('next', 'is-chevron')}`);
        empty.addEventListener('click', () => actions.adopt(index));
        root.append(empty);
        return;
      }
      const pet = PETS[entry.companionId];
      const active = store.data.activeSlot === index && document.body.dataset.screen === 'game';
      const row = make('div', `pet-slot ${active ? 'is-active' : ''}`);
      const open = make('button', 'pet-slot-open', `<span class="badge" style="--tint:${pet?.accent || '#b98645'}">${icon('paw')}</span><span><strong>${esc(entry.petName)}</strong><small>${tr('Nível', 'Level')} ${entry.level} · ${active ? tr('em casa agora', 'at home now') : tr(`visto há ${formatTimeAway(Date.now() - entry.lastActive)}`, `seen ${formatTimeAway(Date.now() - entry.lastActive)} ago`)}</small></span>`);
      open.disabled = active;
      open.addEventListener('click', () => actions.load(index));
      const remove = make('button', 'round-button is-quiet', icon('trash'));
      remove.setAttribute('aria-label', tr(`Apagar ${entry.petName}`, `Delete ${entry.petName}`));
      remove.addEventListener('click', () => actions.confirm(
        tr(`Apagar ${entry.petName}?`, `Delete ${entry.petName}?`),
        tr('O progresso e as fotos deste pet somem de vez. Se quiser guardar, baixe antes uma cópia em Ajustes → Dados.', 'This pet’s progress and photos are gone for good. To keep them, download a copy first in Settings → Data.'),
        tr('Apagar', 'Delete'), () => actions.remove(index)
      ));
      row.append(open, remove);
      root.append(row);
    });
  }

  // ---------- Ajustes ----------
  const range = (key, label, min, max, step) => ({ kind: 'range', key, label, min, max, step });
  const toggle = (key, label, note = '') => ({ kind: 'switch', key, label, note });
  const choice = (key, label, options) => ({ kind: 'select', key, label, options });

  function form(root, fields) {
    const list = make('div', 'settings-list');
    fields.forEach((field) => {
      const row = make('label', `setting is-${field.kind}`);
      row.append(make('span', '', `<strong>${esc(field.label)}</strong>${field.note ? `<small>${esc(field.note)}</small>` : ''}`));
      let input;
      if (field.kind === 'select') {
        input = document.createElement('select');
        field.options.forEach(([value, label]) => input.append(new Option(label, value)));
        input.value = field.value ?? store.settings[field.key];
        input.addEventListener('change', () => (field.onChange || ((value) => actions.setting(field.key, value)))(input.value));
      } else {
        input = document.createElement('input');
        input.type = field.kind === 'switch' ? 'checkbox' : 'range';
        if (field.kind === 'switch') {
          input.checked = Boolean(store.settings[field.key]);
          input.addEventListener('change', () => actions.setting(field.key, input.checked));
        } else {
          Object.assign(input, { min: field.min, max: field.max, step: field.step });
          input.value = store.settings[field.key];
          input.addEventListener('input', () => actions.setting(field.key, Number(input.value)));
        }
      }
      input.name = field.key || field.name;
      input.id = `setting-${input.name}`;
      row.htmlFor = input.id;
      row.append(input);
      list.append(row);
    });
    root.append(list);
  }

  const settings = {
    look(root) {
      const current = slot();
      const fields = [
        choice('language', tr('Idioma', 'Language'), [['pt-BR', 'Português'], ['en', 'English']]),
        { ...choice(null, tr('Hora do dia', 'Time of day'), [['auto', tr('Igual ao relógio', 'Match the clock')], ['morning', tr('Manhã', 'Morning')], ['day', tr('Dia', 'Day')], ['sunset', tr('Fim de tarde', 'Sunset')], ['night', tr('Noite', 'Night')]]), name: 'dayTime', value: store.settings.realTimeLighting ? 'auto' : store.settings.fixedVisualTime, onChange: actions.dayTime }
      ];
      if (current && PETS[current.companionId]?.alternateModel) {
        const other = current.companionId === 'pacoca' ? ['mel', 'Mel'] : ['onix', tr('Ônix', 'Onyx')];
        fields.push({ ...choice(null, tr(`Pelagem de ${current.petName}`, `${current.petName}’s coat`), [['classic', tr('Clássica', 'Classic')], other]), name: 'coat', value: current.appearance || 'classic', onChange: actions.coat });
      }
      if (current) {
        const names = { clear: tr('Céu limpo', 'Clear'), rain: tr('Chuva', 'Rain'), thunderstorm: tr('Tempestade', 'Storm'), snow: tr('Neve', 'Snow'), fog: tr('Névoa', 'Fog'), wind: tr('Vento', 'Wind'), sunshine: tr('Sol forte', 'Bright sun'), rainbow: tr('Arco-íris', 'Rainbow') };
        const seasons = { spring: tr('Primavera', 'Spring'), summer: tr('Verão', 'Summer'), autumn: tr('Outono', 'Autumn'), winter: tr('Inverno', 'Winter') };
        fields.push({ ...choice(null, tr('Clima', 'Weather'), [['dynamic', tr('Muda sozinho', 'Changes by itself')], ...Object.entries(names)]), name: 'weather', value: living.state?.world?.fixedWeather || 'dynamic', onChange: (value) => living.setWeather(value) });
        fields.push({ ...choice(null, tr('Estação', 'Season'), [['automatic', tr('Muda sozinha', 'Changes by itself')], ...Object.entries(seasons)]), name: 'season', value: living.state?.world?.fixedSeason || 'automatic', onChange: (value) => living.setSeason(value) });
      }
      fields.push(
        range('textScale', tr('Tamanho do texto', 'Text size'), 0.9, 1.3, 0.05),
        toggle('reducedMotion', tr('Menos movimento', 'Reduced motion')),
        toggle('highContrast', tr('Alto contraste', 'High contrast')),
        toggle('lowPerformanceMode', tr('Modo leve', 'Light mode'), tr('Sem sombras e com menos efeitos, para computadores lentos', 'No shadows and fewer effects, for slower computers'))
      );
      form(root, fields);
    },
    sound(root) {
      form(root, [
        toggle('muted', tr('Silenciar tudo', 'Mute everything')),
        range('masterVolume', tr('Volume geral', 'Master volume'), 0, 1, 0.05),
        range('musicVolume', tr('Música', 'Music'), 0, 1, 0.05),
        range('effectsVolume', tr('Efeitos e vozes', 'Effects and voices'), 0, 1, 0.05),
        range('ambientVolume', tr('Som ambiente', 'Ambience'), 0, 1, 0.05),
        toggle('captions', tr('Legendas dos sons', 'Sound captions'))
      ]);
    },
    game(root) {
      form(root, [
        toggle('realTimeDecay', tr('Necessidades caem com o tempo', 'Needs change over time')),
        toggle('simplifiedGames', tr('Jogos mais fáceis', 'Easier games')),
        toggle('bodyLanguageDescriptions', tr('Traduzir a linguagem corporal', 'Describe body language'), tr('Aparece embaixo do nome do pet', 'Shown under the pet’s name')),
        toggle('multiPetRendering', tr('Mostrar o segundo pet', 'Show the second pet')),
        toggle('advancedDirtEffects', tr('Sujeira aparece no pelo', 'Dirt shows on the fur')),
        toggle('routineLearning', tr('Aprender minha rotina', 'Learn my routine'), tr('O pet passa a esperar por você nos horários de sempre', 'Your pet learns when to expect you'))
      ]);
      if (slot()) {
        const reset = make('button', 'button button-small', tr('Esquecer a rotina aprendida', 'Forget the learned routine'));
        reset.addEventListener('click', actions.resetRoutine);
        root.append(reset);
      }
    },
    data(root) {
      root.append(make('p', 'note', tr('O jogo salva sozinho neste navegador. A cópia leva os pets e os ajustes; as fotos ficam só aqui.', 'The game saves by itself in this browser. The copy includes pets and settings; photos stay here only.')));
      const row = make('div', 'button-row');
      const save = make('button', 'button', tr('Baixar cópia', 'Download a copy'));
      save.addEventListener('click', actions.exportSave);
      const load = make('label', 'button', tr('Abrir cópia', 'Open a copy'));
      const input = Object.assign(document.createElement('input'), { type: 'file', accept: 'application/json', name: 'importSave', className: 'visually-hidden' });
      input.addEventListener('change', async () => { if (input.files[0]) await actions.importSave(input.files[0]); input.value = ''; });
      load.append(input);
      row.append(save, load);
      root.append(row);
    }
  };

  return { menu, serve, games, health, rooms, shop, goals, photos, collection, slots, settings };
}
