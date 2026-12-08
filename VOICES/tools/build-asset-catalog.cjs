// Run with Node from any directory to refresh js/asset-catalog-data.js.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const normalize = value => value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
const tile = (col, row, cols, rows) => [col / cols, row / rows, 1 / cols, 1 / rows]
  .map(fraction => Math.round(fraction * 1e6) / 1e6);
const columns = (row, cols, rows, first = 0, last = cols - 1) =>
  Array.from({ length: last - first + 1 }, (_, i) => tile(first + i, row, cols, rows));
const join = values => [...new Set(values.filter(Boolean))].join(' · ');
const dialogues = record => record.lines?.find(line => typeof line.pt === 'string')?.pt;

function build() {
  const context = vm.createContext({});
  vm.runInContext('window = globalThis; V = {};', context);
  const load = file => vm.runInContext(read(file), context, { filename: file });
  const graph = JSON.parse(read('data/module-graph.json'));
  const loader = require('../js/module-loader.js');
  for (const entry of loader.resolve(graph.editor).filter(entry =>
    !['sprite-editor', 'image-delivery-data'].includes(entry.id))) load(entry.src.split('?')[0]);

  // These modules populate data registries. The callbacks below let the food
  // expansion register its recipes and stock without starting the game.
  const V = context.V;
  const noop = () => {};
  Object.assign(V, {
    PlaygroundData: { games: [], guides: {} }, Quests: { achievements: [] },
    CookingArt: { dish: noop }, Progress: { icon: noop }, MapAssets: { addGroupRule: noop },
    Hooks: { around: noop }, MaritimeData: { assets: [], asset: noop }, NatureArt: { frame: noop },
    Markets: { vendor: id => V.MarketData.vendors.find(v => v.id === id), draw: noop, shop: noop },
    Playground: { game: id => V.PlaygroundData.games.find(game => game.id === id), attach: noop }
  });
  for (const id of [
    'content', 'scene-assets', 'cozy-content', 'cozy-layouts', 'regional-content',
    'furnishings-content', 'furniture-plus-content', 'neighborhood-assets', 'neighbors-content',
    'atelier-content', 'heritage-content', 'cultural-pack-content', 'homestead-data',
    'npc-dialogue-data', 'adventure-data', 'market-data', 'cooking-data', 'food-expansion',
    'food-museum-data', 'nature-data', 'wildlife-data', 'marine-life-data', 'marine-art-data', 'npc-art',
    'community-furniture-data', 'terreiros-collection-data', 'terreiros-collection-plans', 'asset-recuts-data'
  ]) load(`js/${id}.js`);
  const recuts = context.VoicesSpriteRecuts;

  const sprites = context.VOICES_SPRITES;
  const registeredSprites = new Set(sprites.map(sprite => sprite.path));
  for (const file of V.NpcArt.paths) if (/\/town-.+(?<!-portrait)\.webp$/.test(file) && !registeredSprites.has(file)) {
    const id = path.basename(file, '.webp');
    sprites.push({ path: file, name: V.content.characters[id].name, category: 'personagens',
      width: 384, height: 576, frameWidth: 96, frameHeight: 96 });
  }
  const entries = [];
  const add = entry => entries.push(entry);
  const mapNames = {
    ...Object.fromEntries(Object.entries(V.AdventureData.atlas).map(([id, map]) => [id, map.name || map.title])),
    ...Object.fromEntries(V.content.chapters.map(chapter => [`chapter-${chapter.id}`, chapter.name])),
    ...Object.fromEntries(V.NatureData.maps.map(map => [map.id, map.name])),
    hub: 'Praça das Vozes', library: 'Biblioteca', market: 'Feira de New Harmony',
    'cape-market': 'Mercado do Cabo', 'food-museum': 'Museu da Comida', beach: 'Praia das Vozes'
  };
  const places = ids => join(ids.map(id => mapNames[id] || (/^room-\d+$/.test(id) ? `Interior · ${mapNames[`chapter-${id.slice(5)}`]}` : '')));
  const namedFrame = (src, col, row, cols, rows) => ({ src, box: tile(col, row, cols, rows) });
  const indexedFrame = (src, index, cols, rows) => namedFrame(src, index % cols, Math.floor(index / cols), cols, rows);
  const animation = (name, src, frames, fps = 5) => ({ name, src, frames, fps });
  const dishRecut = step => step?.art?.sheet === 'dishes' && recuts.dishes[step.art.row * 4 + step.art.from];

  const recipes = new Map(V.CookingData.recipes.map(recipe => [recipe.output, recipe]));
  for (const [id, item] of Object.entries(V.AdventureData.items)) {
    const recipe = recipes.get(id);
    if (!recipe && !item.marketItem && !item.foodExpansion) continue;
    const vendors = V.MarketData.vendors.filter(v => v.stock.includes(id));
    const lastStep = recipe?.steps.findLast(step => step.kind === 'plate');
    const cookingPath = sheet => /^new-/.test(sheet) ? `assets/nature/${sheet}.webp` : `assets/cooking/${sheet}.webp`;
    const animations = (recipe?.steps || []).filter(step => step.art && step.art.to > step.art.from).map(({ title, art }) =>
      animation(title, cookingPath(art.sheet), columns(art.row, 4, art.sheet === 'new-dishes' ? 2 : 4, art.from, art.to)));
    const museum = recipe && V.FoodMuseumData.entries.some(entry => [entry.id, 'food-' + entry.id].includes(recipe.id));
    const food = !item.marketDecor && !['market-beads', 'market-flask'].includes(id);
    const art = item.foodExpansion
      ? indexedFrame(`assets/nature/${item.expansionSheet}.webp`, item.expansionFrame, 4, item.expansionSheet === 'new-dishes' ? 2 : 4)
      : dishRecut(lastStep) ? { src: dishRecut(lastStep) }
      : lastStep?.art ? namedFrame(cookingPath(lastStep.art.sheet), lastStep.art.from, lastStep.art.row, 4, 4)
      : indexedFrame(`assets/markets/items-${item.region === 'sa' ? 'south-africa' : 'brazil'}.webp`, item.frame, 4, 4);
    add({ id, name: recipe?.name || item.name, category: food ? 'food' : 'objects', art, animations,
      description: recipe?.context || item.description, aliases: [item.name, recipe?.ingredients].filter(Boolean),
      place: join([recipe && 'Cozinha dos Saberes', museum && mapNames['food-museum'], places(vendors.map(v => v.map))]),
      story: [recipe && 'Você prepara este prato na oficina Cozinha dos Saberes.', museum && 'O Museu da Comida apresenta a história do prato e do seu nome.',
        vendors.length && `É encontrado em ${join(vendors.map(v => v.shop))}.`].filter(Boolean).join(' ') });
  }

  const people = new Map(Object.entries(V.content.characters));
  const mergePerson = (id, data) => people.set(id, { ...people.get(id), ...Object.fromEntries(Object.entries(data).filter(([, value]) => value)) });
  for (const [id, dialogue] of Object.entries(V.NpcDialogueData)) mergePerson(id, { quote: dialogue.pt });
  for (const person of V.HomesteadData.actors) mergePerson(person.character, { name: person.name, place: places([person.work]) });
  for (const source of [V.cozyContent, V.neighborsContent, V.furnishingsContent, V.atelierContent, V.heritageContent]) {
    for (const person of Object.values(source.residents || {}).flat()) {
      if (person?.character) mergePerson(person.character, { name: person.name, role: person.role, place: places([person.map]), quote: dialogues(person) });
    }
  }
  for (const chapter of V.content.chapters) for (const person of chapter.npcs) {
    mergePerson(person.character, { role: person.name.split(' — ')[1], place: chapter.name, quote: dialogues(person) });
  }
  for (const vendor of V.MarketData.vendors) mergePerson(vendor.sprite, {
    name: vendor.name, role: `Atende em ${vendor.shop}.`, place: places([vendor.map]), quote: vendor.text
  });
  for (const chapter of V.content.chapters) mergePerson(`boss-${chapter.boss.id}`, {
    name: chapter.boss.name, role: 'Adversário da campanha.', place: chapter.name, story: chapter.boss.logic
  });
  mergePerson('zambeto', { place: `${mapNames['chapter-2']} · pátio`,
    story: 'Zambeto aparece no pátio do museu durante a primeira vigília. Ele reconhece o Historiógrafo, ajuda a vigiar a cidade e pode acompanhar o jogador.' });

  const spriteId = file => path.basename(file).replace(/\.[^.]+$/, '');
  const spriteURL = ({ path: src, revision }) => revision ? `${src}?v=${revision}` : src;
  const actionSheets = new Map(sprites.filter(sprite => /-actions\./.test(sprite.path) && sprite.rowNames?.length)
    .map(sprite => [spriteId(sprite.path).replace(/-actions$/, ''), sprite]));
  function spriteAnimations(sprite, names = sprite.rowNames) {
    const cols = Math.floor(sprite.width / sprite.frameWidth);
    const rows = Math.floor(sprite.height / sprite.frameHeight);
    return (names || []).slice(0, rows).flatMap((name, row) => name && cols > 1 ? [
      animation(name, spriteURL(sprite), columns(row, cols, rows), sprite.category === 'efeitos' ? 8 : 7)
    ] : []);
  }
  const homes = new Set(['assets/homestead/home-collection.webp', 'assets/community/community-furnishings.webp', 'assets/community/apartment-furnishings.webp']);
  const collectionSheets = new Map(Object.values(V.TerreirosCollectionData.groups).map(sheet => [sheet.path, sheet]));
  const collectionPlaces = {
    'interior-umbanda': 'Casa das Águas Claras',
    'interior-candomble': 'Ilê da Memória Viva',
    'interior-botica': 'Botica Raízes'
  };
  const apartmentPlaces = { 2: 'Sala do apartamento 204 · Edifício Horizonte', 17: 'Banheiro do apartamento 304 · Edifício Horizonte', 19: 'Sala do apartamento 303 · Edifício Horizonte' };
  const apartmentSheet = V.CommunityFurnitureData.sheets.apartments;
  for (const sprite of sprites) {
    const { path: src, category, role, frameNames, rowNames } = sprite;
    if (src === 'assets/optimized/ui/art-preview.webp') continue;
    const id = spriteId(src);
    const cols = Math.floor(sprite.width / sprite.frameWidth);
    const rows = Math.floor(sprite.height / sprite.frameHeight);
    const file = spriteURL(sprite);
    if (category === 'retratos' || category === 'animais' || src.startsWith('assets/tilesets/')) continue;
    if (homes.has(src) || src.startsWith('assets/community/') && frameNames?.length) {
      const furniture = homes.has(src);
      const collection = collectionSheets.get(src);
      const apartment = src === apartmentSheet.path;
      const sheet = collection || (apartment ? apartmentSheet : src === V.CommunityFurnitureData.sheets.community.path ? V.CommunityFurnitureData.sheets.community : null);
      const sheetKey = apartment ? 'community-apartments' : sheet?.key;
      frameNames.forEach((name, index) => {
        const clean = recuts.props[sheetKey]?.[index];
        const bounds = sheet?.bounds[index];
        const item = collection?.items[index] || (apartment ? V.CommunityFurnitureData.apartments[index] : null);
        const storyPlace = collection && Object.keys(collectionPlaces).find(id =>
          V.TerreirosCollectionPlans[id]?.some(scene => scene.family === collection.key && scene.prop === index));
        const place = apartment && apartmentPlaces[index] || collectionPlaces[storyPlace] || (furniture ? 'Moradias de New Harmony' : sprite.name);
        const art = clean ? { src: clean } : bounds ? { src: file, box: bounds.map((value, i) =>
          Math.round(value / (i % 2 ? sheet.height : sheet.width) * 1e6) / 1e6) } : indexedFrame(file, index, cols, rows);
        add({ id: `${id}-${index}`, name, category: furniture ? 'furniture' : 'culture', art,
          description: item?.description || (furniture ? 'Peça de ambientação de interiores.' : sprite.name), place,
          story: apartment && apartmentPlaces[index] ? 'Peça disponível para examinar no apartamento e no catálogo de móveis.'
            : storyPlace ? 'O objeto tem uma ficha interativa dentro da casa.'
            : furniture ? 'Faz parte das coleções de mobiliário usadas nos interiores da cidade.' : `Faz parte da coleção ${sprite.name}.` });
      });
      continue;
    }
    const person = people.get(id) || (/-(?:actions|daily)$/.test(id) ? people.get(id.replace(/-(?:actions|daily)$/, '')) : null);
    const playable = V.PlayableCharacters.includes(id.replace(/-(?:actions|daily)$/, ''));
    const personSprite = category === 'personagens';
    const names = personSprite && !rowNames && cols === 4 && rows === 6 && /\/characters\//.test(src)
      ? ['Andar para baixo', 'Andar para a esquerda', 'Andar para a direita', 'Andar para cima', 'Interagir', 'Celebrar']
      : rowNames;
    const animations = personSprite || category === 'efeitos' ? spriteAnimations(sprite, names) : [];
    const extra = actionSheets.get(id);
    if (extra) animations.push(...spriteAnimations(extra));
    const appliance = id === 'home-appliances';
    if (appliance) {
      rowNames.slice(0, 4).forEach((name, row) => add({ id: `${id}-${row}`, name, category: 'furniture',
        art: namedFrame(file, 0, row, cols, rows), animations: [animation('Em funcionamento', file, columns(row, cols, rows))],
        description: 'Eletrodoméstico interativo das moradias.', place: 'Moradias de New Harmony',
        story: 'Usado nas atividades do cotidiano dentro de casa.' }));
      continue;
    }
    const namedPerson = id === 'zambeto' || id === 'historiograph' || !/-(?:actions|daily)$/.test(id);
    const categoryId = personSprite ? playable ? 'playable' : 'npc' : ['tea', 'water'].includes(id) && src.includes('/icons/') ? 'food'
      : ({ cultura: 'culture', cenarios: 'places', efeitos: 'effects', interface: 'objects' }[category] || 'objects');
    add({ id: src, name: (namedPerson && person?.name) || sprite.name, category: categoryId,
      art: namedFrame(file, 0, 0, cols, rows), animations,
      description: person?.role || (categoryId === 'food' && V.AdventureData.items[id]?.description) || role || ({ npc: 'Personagem de VOICES.', culture: 'Peça do acervo cultural de VOICES.', places: 'Arte de cenário.', effects: 'Efeito visual do jogo.' }[categoryId] || 'Arte de objeto ou interface.'),
      aliases: [sprite.name, ...(Array.isArray(sprite.tags) ? sprite.tags : [sprite.tags])].filter(Boolean),
      place: person?.place,
      story: person?.story || (playable ? 'Personagem disponível na criação da aventura.'
        : person?.quote ? `“${person.quote}”` : id === 'new-harmony' ? 'A cidade é o ponto de partida da investigação sobre o desaparecimento das memórias.' : undefined) });
  }

  const sheets = {
    base: ['props-polished.webp', 12, 4], world: ['world-props-polished.webp', 8, 4],
    cozy: ['cozy-props-polished.webp', 8, 6], culture: ['culture-props.png', 8, 3],
    scene: ['scene-props.png', 8, 4], neighbors: ['neighbors-props.png', 8, 4],
    furnishings: ['furnishings-props.png', 8, 18], 'furniture-plus': ['furniture-plus.png', 8, 10],
    neighborhood: ['neighborhood-props.png', 8, 8], atelier: ['atelier-props.png', 8, 3],
    expanded: ['expanded-props.png', 8, 8]
  };
  const packArt = new Map(sprites.filter(sprite => sprite.path.includes('voices-cultural-items/'))
    .map(sprite => [Number(spriteId(sprite.path).split('_')[0]), spriteURL(sprite)]));
  const placements = new Map();
  for (const layouts of [V.cozyLayouts, V.regionalContent]) for (const [map, layout] of Object.entries(layouts)) {
    const register = (family, index, scene) => {
      const key = `${family}-${index}`;
      if (!placements.has(key)) placements.set(key, { maps: new Set(), text: '' });
      const placement = placements.get(key);
      placement.maps.add(map);
      placement.text ||= scene?.text || '';
    };
    for (const [family, index] of layout.decor || []) register(family, index);
    for (const scene of layout.scenes || []) register(scene.family, scene.prop, scene);
  }
  for (const prop of V.sceneAssets) {
    const { family, index, name, description, category } = prop;
    const sheet = sheets[family], pack = family === 'cultural-pack' && packArt.get(index);
    if (!sheet && !pack) continue;
    const [file, cols, rows] = sheet || [];
    const art = pack ? { src: pack } : indexedFrame(`assets/tilesets/${file}`, index, cols, rows);
    const key = `${family}-${index}`;
    const placement = placements.get(key);
    const place = places([...(placement?.maps || []), prop.mapTheme]);
    const furniture = family === 'furniture-plus' || /\b(banco|mesa|cadeira|estante|sofa|poltrona|comoda|armario|gaveteiro|escrivaninha|cama|bancada|banqueta|pufe|beliche|aparador)\b/.test(normalize(name));
    const itemCategory = /comidas|bebidas/.test(category) ? 'food' : furniture ? 'furniture'
      : /natureza|horta|plantas/.test(category) ? 'nature' : /cultura|musica|artesanato|instrument/.test(normalize(category)) || pack ? 'culture' : 'objects';
    add({ id: key, name, category: itemCategory, art, aliases: [category],
      description: description || ({ furniture: 'Peça de mobiliário.', nature: 'Elemento da paisagem.', food: 'Arte de comida da coleção cultural.' }[itemCategory] || 'Objeto de cenário.'),
      place,
      story: placement?.text || (place ? 'Faz parte da ambientação deste local.' : 'Disponível no acervo do editor de cenários.') });
  }

  for (const species of V.NatureData.species) {
    const split = ['south-africa', 'brazil'].includes(species.sheet);
    const sheet = split ? `${species.sheet}-${species.row < 4 ? 'a' : 'b'}` : species.sheet;
    const row = split ? species.row % 4 : species.row;
    const src = `assets/nature/${sheet}.webp`;
    const art = namedFrame(src, 0, row, 4, 4);
    const animations = [animation('Movimento no habitat', src, columns(row, 4, 4))];
    if (species.waterArt) animations.push(animation(species.waterLabel || 'Movimento na água',
      `assets/nature/${species.waterArt.sheet}.webp`, columns(species.waterArt.row, 4, 4)));
    add({ id: `nature-${species.id}`, name: species.name, category: 'animals', art, animations,
      aliases: [species.scientific], description: species.description, place: places(species.maps || []),
      story: 'Espécie observável nos passeios de natureza do jogo.' });
  }
  for (const species of V.MarineLifeData.species) {
    const sheet = V.MarineArtData[species.sheet];
    if (!sheet) continue;
    const art = namedFrame(sheet.file, 0, species.row, sheet.cols, sheet.rows);
    add({ id: `marine-${species.id}`, name: species.name, category: 'animals', art,
      animations: [animation('Movimento na água', sheet.file, columns(species.row, sheet.cols, sheet.rows))],
      aliases: [species.en, species.scientific], description: species.note, place: species.location,
      story: 'Espécie que pode ser observada nas viagens marítimas.' });
  }

  for (const entry of entries) {
    for (const src of [entry.art.src, ...(entry.animations || []).map(clip => clip.src)]) {
      if (!fs.existsSync(path.join(root, src.split('?')[0]))) throw new Error(`Imagem ausente em ${entry.id}: ${src}`);
    }
  }
  const data = [...new Map(entries.map(entry => [entry.id, entry])).values()];
  fs.writeFileSync(path.join(root, 'js/asset-catalog-data.js'),
    `/* Generated by tools/build-asset-catalog.cjs. */\nwindow.VoicesAssetCatalog = [\n${data.map(entry => `  ${JSON.stringify(entry)}`).join(',\n')}\n];\n`);
  return data.length;
}

if (require.main === module) console.log(`${build()} assets catalogados.`);
module.exports = build;
