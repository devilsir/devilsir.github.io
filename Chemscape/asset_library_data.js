(() => {
  'use strict';
  const levels = window.CHEMSCAPE_LEVELS;
  const meta = window.CHEMSCAPE_ASSET_META;
  const store = window.CHEMSCAPE_SPRITE_STORE;
  const origins = window.CHEMSCAPE_ASSET_ORIGINS;
  const sources = window.CHEMSCAPE_ASSET_FILES;
  const intro = window.CHEMSCAPE_DATA.intro.animations;
  const sort = new Intl.Collator('pt-BR', { numeric: true, sensitivity: 'base' });
  const categories = {
    audio: 'Áudio', backgrounds: 'Fundos', characters: 'Personagens', creatures: 'Criaturas',
    effects: 'Efeitos', items: 'Itens', maps: 'Mapas', terrain: 'Terreno',
    ui: 'Interface', interface: 'Interface', rpg: 'Interface', expedition: 'Expedição',
    novos: 'Pacotes de arte', sprites: 'Pacotes de arte', background: 'Fundos',
    'mobs e inimigos': 'Criaturas', rebuilt: 'Arte reconstruída'
  };
  const regionCategories = {
    buildings: 'Construções', vegetation: 'Vegetação', furniture: 'Mobília',
    portals: 'Portais', fountains: 'Fontes', doors: 'Portas', props: 'Objetos',
    banners: 'Bandeiras'
  };
  const labels = {
    idle: 'Parado', stand: 'Em pé', walk: 'Andar', run: 'Correr', attack: 'Atacar',
    work: 'Trabalhar', death: 'Derrota', jump: 'Saltar', cast: 'Conjurar', bare: 'Sem frutos',
    walkl: 'Andar para a esquerda', walkr: 'Andar para a direita', walkf: 'Andar de frente',
    attack_left: 'Atacar para a esquerda', breathing: 'Respirar', waiting: 'Esperar',
    pedrafilosofal: 'Pedra filosofal', potionstrike: 'Golpe de poção', rain: 'Chuva',
    silverrain: 'Chuva argêntea', summon_elemental: 'Invocar elemental',
    summon_flask: 'Invocar frasco', habilidade: 'Habilidade', interagir: 'Interagir'
  };
  const humanize = value => value.replace(/[_-]+/g, ' ').replace(/^./, char => char.toUpperCase());
  const actionName = value => labels[value] || humanize(value);
  const basename = path => path.split('/').at(-1);
  const normalize = value => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
  const rawURL = file => 'assets/' + file.split('/').map(encodeURIComponent).join('/') + '?v=19';
  const sheetFrames = (count, row, cols) => Array.from({ length: count }, (_, col) => row * cols + col);

  function spriteClips(sprite) {
    const sheet = sprite.sheet;
    if (!sheet) return [{ label: 'Imagem', frames: [0], sprite }];
    const clips = Object.entries(sheet.animations || {}).filter(([, frames]) => frames.length)
      .map(([action, frames]) => ({
        label: actionName(action), frames, sprite,
        fps: sheet.fpsByAnimation?.[action] || (typeof sheet.fps === 'number' ? sheet.fps : sheet.fps?.[action])
          || (/attack|strike/.test(action) ? 10 : /walk|run/.test(action) ? 8 : 5)
      }));
    return clips.length ? clips : [{ label: 'Imagem', frames: [0], sprite }];
  }

  // The archive sheets use different grid sizes within each pack. Rows with different
  // actions stay separate so paired directions and static variants never flicker.
  function archiveClips(file) {
    const path = file.toLowerCase();
    const name = basename(path);
    let layout;
    if (path.includes('tiny swords')) {
      const unit = path.match(/\/troops\/(warrior|archer|pawn|tnt|torch|barrel|dead)\//)?.[1];
      if (name === 'dynamite.png') layout = [64, 64, 6, [6]];
      else if (unit && name !== 'arrow.png') {
        const units = {
          warrior: [192, 192, 6, [6, 6, 6, 6, 6, 6, 6, 6]],
          archer: name.includes('noarms') ? [192, 192, 6, [6, 6]]
            : name.includes('_bow_') ? [192, 192, 8, [8, 8]] : [192, 192, 8, [6, 6, 8, 8, 8, 8, 8]],
          pawn: [192, 192, 6, [6, 6, 6, 6, 6, 6]],
          tnt: [192, 192, 7, [6, 6, 7]],
          torch: [192, 192, 7, [7, 6, 6, 6, 6]],
          barrel: [128, 128, 6, [6, 6, 6, 6, 6, 6]],
          dead: [128, 128, 7, [7, 7]]
        };
        layout = units[unit];
      } else if (name === 'tree.png') layout = [192, 192, 4, [4, 4, 4]];
      else if (/^wood_tower_(blue|purple|red|yellow)\.png$/.test(name)) layout = [256, 192, 4, [4]];
    }
    if (path.includes('tiny swords') || path.startsWith('terrain/tilesets/fantasy/water/')) {
      if (name === 'foam.png') layout = [192, 192, 8, [8]];
      if (/^rocks_\d+\.png$/.test(name)) layout = [128, 128, 8, [8]];
    }
    if (name === 'warrior blue death.png') layout = [192, 192, 6, [6, 6, 6, 6, 6, 6, 6, 6]];
    if (name === 'tronk_spritesheet_8x8_remontado.png') {
      return spriteClips({ ...levels.sprites.tronk, file });
    }
    if (name === 'failedtransmutationdustanimated.png') {
      const sprite = { file, sheet: { fw: 697, fh: 538, cols: 4 }, anchor: [348, 420] };
      return [{ label: 'Brilho', frames: sheetFrames(8, 0, 8), sprite, fps: 5 }];
    }
    if (/^cientista[_ ]wlkb\.png$/.test(name)) {
      const sprite = { file, sheet: { fw: 145, fh: 262, cols: 6 } };
      return [{ label: 'Andar de costas', frames: sheetFrames(36, 0, 36), sprite, fps: 20 }];
    }
    if (name === 'fire.png') layout = [128, 128, 7, [7]];
    if (name === 'explosions.png') layout = [192, 192, 9, [9]];
    if (name === 'dust_particles_01.png') layout = [12, 12, 4, [4]];
    if (/^[gmw]_spawn\.png$/.test(name)) layout = [128, 128, 7, [7]];
    if (name === 'happysheep_all.png') layout = [128, 128, 8, [8, 6]];
    if (name === 'happysheep_idle.png') layout = [128, 128, 8, [8]];
    if (name === 'happysheep_bouncing.png') layout = [128, 128, 6, [6]];
    if (path.includes('mystic woods')) {
      if (/^chest_0[12]\.png$/.test(name)) layout = [16, 16, 4, [4]];
      if (/^rock_in_water(?:_01)?-sheet\.png$/.test(name)) layout = [16, 16, 6, [6]];
      if (name === 'player.png') layout = [48, 48, 6, Array(10).fill(6)];
      if (name === 'slime.png') layout = [32, 32, 7, Array(13).fill(7)];
    }
    if (!layout) return [];
    const [fw, fh, cols, rows] = layout;
    const sprite = { file, sheet: { fw, fh, cols } };
    return rows.map((count, row) => ({
      label: rows.length === 1 ? 'Animação' : 'Linha ' + (row + 1),
      frames: sheetFrames(count, row, cols), sprite, fps: 7, skipEmpty: true
    }));
  }

  function build() {
    const entries = [];
    const bySource = new Map();
    const adaptations = new Map();
    const fileSet = new Set(Object.entries(sources).flatMap(([dir, files]) =>
      files.map(file => dir ? dir + '/' + file : file)));
    const gameNames = new Map();
    for (const map of [...Object.values(levels.worlds), ...Object.values(levels.rooms)]) {
      for (const list of ['objects', 'npcs', 'mobs', 'pickups']) {
        for (const item of map[list] || []) {
          if (!item.sprite || !item.name) continue;
          if (!gameNames.has(item.sprite)) gameNames.set(item.sprite, new Set());
          gameNames.get(item.sprite).add(item.name);
        }
      }
    }
    const add = entry => {
      entry.type ||= entry.native || entry.clips.some(clip => clip.frames.length > 1) ? 'animated' : 'image';
      entry.search = normalize([entry.title, entry.file, entry.id, entry.category, entry.keywords,
        entry.origin?.pack, entry.origin?.author, entry.origin?.badge].join(' '));
      entries.push(entry);
    };
    function addSequence(id, title, category, file, clips) {
      add({ id, title, category, file, clips, scope: 'sequence' });
    }
    const originalClips = Object.entries(intro.SpriteFrames_fpb5v).map(([action, animation]) => ({
      label: actionName(action), frames: animation.frames.map(frame => store.canonical(frame.file)), fps: animation.fps
    }));
    for (const [id, sprite] of Object.entries(levels.sprites)) {
      const file = store.canonical(sprite.file);
      const record = store.get(file);
      const title = meta[id]?.label || humanize(id);
      const category = meta[id]?.category || 'Sprites';
      const clips = spriteClips(sprite);
      const knownFile = origins.find(file);
      const source = sprite.source && origins.find(store.canonical(sprite.source));
      const origin = knownFile || (source ? origins.adapted(source, file) : null);
      if (origin && !knownFile) adaptations.set(file, origin);
      add({ id, title, category, file, clips: id === 'scientist' && !record ? originalClips : clips,
        scope: 'game', origin: record && origin ? origins.adapted(origin) : origin,
        keywords: [...(gameNames.get(id) || [])].join(' ') });
      if (sprite.sheet && file === sprite.file) {
        if (!bySource.has(file)) bySource.set(file, []);
        bySource.get(file).push({ title, clips, category });
      }
    }

    const backgrounds = intro.SpriteFrames_3kosk.default;
    const introFiles = backgrounds.frames.map(frame => store.canonical(frame.file));
    addSequence('intro-background', 'Laboratório · Abertura', 'Fundos', introFiles[0],
      [{ label: 'Abertura', frames: introFiles, fps: backgrounds.fps }]);

    const sequenceGroups = new Map();
    for (const file of fileSet) {
      const name = basename(file);
      const path = file.split('/');
      const ext = name.split('.').at(-1).toLowerCase();
      const type = /^(wav|mp3|ogg|flac|m4a)$/.test(ext) ? 'audio'
        : !/^(png|webp|jpe?g|gif|svg|avif)$/.test(ext) ? 'other' : undefined;
      const category = categories[path[0].toLowerCase()]
        || (path[0] === 'environment' && regionCategories[path[1]]) || 'Outros';
      const matching = bySource.get(file) || [];
      const sheets = matching.flatMap(group => group.clips.map(clip => ({
        ...clip, label: matching.length > 1 ? group.title + ' · ' + clip.label : clip.label
      })));
      const clips = sheets.length ? sheets : archiveClips(file);
      add({ id: 'file:' + file, title: name, category: matching[0]?.category || category,
        file, type, clips, scope: 'file', native: ext === 'gif', ext,
        origin: origins.find(file) || adaptations.get(file) });

      const numbered = name.match(/^(.*?)(\d{2,3})([^\d]*\.(?:png|webp))$/i);
      if (!numbered) continue;
      const isCharacter = path[0] === 'novos' && path[2] === 'Personagens';
      const isLab = /^(backgrounds\/laboratory\/frames|SPRITES\/lab)\//.test(file);
      const isLegacyIntro = file.startsWith('Background/Background_');
      if (!isCharacter && !isLab && !isLegacyIntro) continue;
      const [,, index, suffix] = numbered;
      const folder = path.slice(0, isCharacter ? -2 : -1).join('/');
      const sequence = sequenceGroups.get(folder) || {
        title: isCharacter ? humanize(path[3]) : isLab ? 'Laboratório · Ambiente' : 'Laboratório · Abertura original',
        category: isCharacter ? 'Personagens' : 'Fundos', clips: new Map()
      };
      sequenceGroups.set(folder, sequence);
      const action = isCharacter ? path.at(-2) : 'Ambiente';
      const key = [action, numbered[1], suffix].join('/');
      const variant = suffix.replace(/\.[^.]+$/, '').replace(/^[_-]+/, '');
      const clip = sequence.clips.get(key) || {
        label: actionName(action) + (variant ? ' · ' + humanize(variant) : ''),
        fps: isLegacyIntro ? backgrounds.fps : isLab ? 10 : 5, indexed: []
      };
      clip.indexed.push([Number(index), file]);
      sequence.clips.set(key, clip);
    }
    for (const [folder, group] of sequenceGroups) {
      const clips = [...group.clips.values()].filter(clip => clip.indexed.length > 1).map(clip => ({
        label: clip.label, fps: clip.fps,
        frames: clip.indexed.sort(([a], [b]) => a - b).map(([, file]) => file)
      })).sort((a, b) => sort.compare(a.label, b.label));
      if (clips.length) addSequence(folder, group.title, group.category, clips[0].frames[0], clips);
    }
    const order = { game: 0, sequence: 1, file: 2 };
    return entries.sort((a, b) => order[a.scope] - order[b.scope]
      || sort.compare(a.title, b.title) || sort.compare(a.file, b.file));
  }

  window.CHEMSCAPE_LIBRARY = { build, normalize, rawURL, sort };
})();
