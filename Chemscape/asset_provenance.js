(() => {
  'use strict';
  const tinyURL = 'https://pixelfrog-assets.itch.io/tiny-swords#download';
  const woodsURL = 'https://game-endeavor.itch.io/mystic-woods';
  const tiny = {
    pack: 'Tiny Swords', author: 'Pixel Frog', url: tinyURL, filter: 'open', badge: 'CC0',
    terms: 'Arquivo idêntico ao PNG da edição antiga “TS_old version_CC0 Licensed”, publicada pelo Pixel Frog como CC0. A pasta interna do ZIP é Tiny Swords (Update 010).'
  };
  const tinyAdapted = {
    ...tiny, filter: 'open-derived', badge: 'Base CC0', adapted: true,
    terms: 'A arte de origem vem da edição CC0 do Pixel Frog. O selo CC0 identifica a base usada nesta adaptação do Chemscape.'
  };
  const woods = {
    pack: 'Mystic Woods', author: 'Game Endeavor', url: woodsURL, filter: 'woods', badge: 'Uso não comercial',
    terms: 'Edição gratuita. Permite uso não comercial e modificações. A redistribuição avulsa é proibida. O uso comercial exige a licença da edição paga.'
  };
  const samples = {
    ...woods, filter: 'sample', badge: 'Amostra premium',
    terms: 'Prévia com marca ou ruído da edição premium, incluída para demonstração. O arquivo utilizável é distribuído na edição paga.'
  };
  const mixed = {
    ...woods, filter: 'sample', badge: 'Contém amostras',
    terms: 'A folha reúne sprites de uso não comercial e prévias da edição premium. As áreas com marca ou ruído são amostras para demonstração.'
  };
  const editions = { tiny, woods, samples, mixed };

  // Reorganized paths matched by content to the original pack files.
  // The author's CC0 ZIP, Tiny Swords.zip, has SHA-256
  // e4d79bd4514bad153cfa1cc8f4c8d8bf10ed39bf69bd98b83bdc46c03d14bb9c.
  const copies = {
    tiny: {
      "characters/npcs/goblins/original/barrel/blue": ["barrel_blue.png"],
      "characters/npcs/goblins/original/barrel/purple": ["barrel_purple.png"],
      "characters/npcs/goblins/original/barrel/red": ["barrel_red.png"],
      "characters/npcs/goblins/original/barrel/yellow": ["barrel_yellow.png"],
      "characters/npcs/goblins/original/tnt/blue": ["tnt_blue.png"],
      "characters/npcs/goblins/original/tnt/dynamite": ["dynamite.png"],
      "characters/npcs/goblins/original/tnt/purple": ["tnt_purple.png"],
      "characters/npcs/goblins/original/tnt/red": ["tnt_red.png"],
      "characters/npcs/goblins/original/tnt/yellow": ["tnt_yellow.png"],
      "characters/npcs/goblins/original/torch/blue": ["torch_blue.png"],
      "characters/npcs/goblins/original/torch/purple": ["torch_purple.png"],
      "characters/npcs/goblins/original/torch/red": ["torch_red.png"],
      "characters/npcs/goblins/original/torch/yellow": ["torch_yellow.png"],
      "characters/npcs/knights/original/archer/archer_bow": ["archer_blue_noarms_.png","archer_bow_blue.png","archer_bow_purple.png","archer_bow_red.png","archer_bow_yellow.png","archer_purple_noarms_.png","archer_red_noarms_.png","archer_yellow_noarms_.png"],
      "characters/npcs/knights/original/archer/arrow": ["arrow.png"],
      "characters/npcs/knights/original/archer/blue": ["archer_blue.png"],
      "characters/npcs/knights/original/archer/purple": ["archer_purlple.png"],
      "characters/npcs/knights/original/archer/red": ["archer_red.png"],
      "characters/npcs/knights/original/archer/yellow": ["archer_yellow.png"],
      "characters/npcs/knights/original/dead": ["dead.png"],
      "characters/npcs/knights/original/pawn/blue": ["pawn_blue.png"],
      "characters/npcs/knights/original/pawn/purple": ["pawn_purple.png"],
      "characters/npcs/knights/original/pawn/red": ["pawn_red.png"],
      "characters/npcs/knights/original/pawn/yellow": ["pawn_yellow.png"],
      "characters/npcs/knights/original/warrior/blue": ["warrior_blue.png"],
      "characters/npcs/knights/original/warrior/purple": ["warrior_purple.png"],
      "characters/npcs/knights/original/warrior/red": ["warrior_red.png"],
      "characters/npcs/knights/original/warrior/yellow": ["warrior_yellow.png"],
      "effects/explosion": ["explosions.png"],
      "effects/fire": ["fire.png"],
      "environment/buildings/goblins/original/wood_house": ["goblin_house.png","goblin_house_destroyed.png"],
      "environment/buildings/goblins/original/wood_tower": ["wood_tower_blue.png","wood_tower_destroyed.png","wood_tower_inconstruction.png","wood_tower_purple.png","wood_tower_red.png","wood_tower_yellow.png"],
      "environment/buildings/knights/original/castle": ["castle_blue.png","castle_construction.png","castle_destroyed.png","castle_purple.png","castle_red.png","castle_yellow.png"],
      "environment/buildings/knights/original/house": ["house_blue.png","house_construction.png","house_destroyed.png","house_purple.png","house_red.png","house_yellow.png"],
      "environment/buildings/knights/original/tower": ["tower_blue.png","tower_construction.png","tower_destroyed.png","tower_purple.png","tower_red.png","tower_yellow.png"],
      "environment/buildings/mines/original": ["goldmine_active.png","goldmine_destroyed.png","goldmine_inactive.png"],
      "environment/props/fantasy/decorations": ["01.png","02.png","03.png","04.png","05.png","06.png","07.png","08.png","09.png","10.png","11.png","12.png","13.png","14.png","15.png","16.png","17.png","18.png"],
      "environment/vegetation/trees/original": ["tree.png"],
      "items/resources/animated": ["g_idle.png","g_idle_noshadow_.png","g_spawn.png","m_idle.png","m_idle_noshadow_.png","m_spawn.png","w_idle.png","w_idle_noshadow_.png","w_spawn.png"],
      "terrain/tilesets/fantasy/bridge": ["bridge_all.png"],
      "terrain/tilesets/fantasy/ground": ["shadows.png","tilemap_elevation.png","tilemap_flat.png"],
      "terrain/tilesets/fantasy/water": ["water.png"],
      "terrain/tilesets/fantasy/water/foam": ["foam.png"],
      "terrain/tilesets/fantasy/water/rocks": ["rocks_01.png","rocks_02.png","rocks_03.png","rocks_04.png"],
      "ui/fantasy/banners": ["banner_connection_down.png","banner_connection_left.png","banner_connection_right.png","banner_connection_up.png","banner_horizontal.png","banner_vertical.png","carved_3slides.png","carved_9slides.png","carved_regular.png"],
      "ui/fantasy/buttons": ["button_blue.png","button_blue_3slides.png","button_blue_3slides_pressed.png","button_blue_9slides.png","button_blue_9slides_pressed.png","button_blue_pressed.png","button_disable.png","button_disable_3slides.png","button_disable_9slides.png","button_hover.png","button_hover_3slides.png","button_hover_9slides.png","button_red.png","button_red_3slides.png","button_red_3slides_pressed.png","button_red_9slides.png","button_red_9slides_pressed.png","button_red_pressed.png"],
      "ui/fantasy/icons": ["disable_01.png","disable_02.png","disable_03.png","disable_04.png","disable_05.png","disable_06.png","disable_07.png","disable_08.png","disable_09.png","disable_10.png","pressed_01.png","pressed_02.png","pressed_03.png","pressed_04.png","pressed_05.png","pressed_06.png","pressed_07.png","pressed_08.png","pressed_09.png","pressed_10.png","regular_01.png","regular_02.png","regular_03.png","regular_04.png","regular_05.png","regular_06.png","regular_07.png","regular_08.png","regular_09.png","regular_10.png"],
      "ui/fantasy/pointers": ["01.png","02.png","03.png","04.png","05.png","06.png"],
      "ui/fantasy/ribbons": ["ribbon_blue_3slides.png","ribbon_blue_connection_down.png","ribbon_blue_connection_down_pressed.png","ribbon_blue_connection_left.png","ribbon_blue_connection_left_pressed.png","ribbon_blue_connection_right.png","ribbon_blue_connection_right_pressed.png","ribbon_blue_connection_up.png","ribbon_blue_connection_up_pressed.png","ribbon_red_3slides.png","ribbon_red_connection_down.png","ribbon_red_connection_down_pressed.png","ribbon_red_connection_left.png","ribbon_red_connection_left_pressed.png","ribbon_red_connection_right.png","ribbon_red_connection_right_pressed.png","ribbon_red_connection_up.png","ribbon_red_connection_up_pressed.png","ribbon_yellow_3slides.png","ribbon_yellow_connection_down.png","ribbon_yellow_connection_down_pressed.png","ribbon_yellow_connection_left.png","ribbon_yellow_connection_left_pressed.png","ribbon_yellow_connection_right.png","ribbon_yellow_connection_right_pressed.png","ribbon_yellow_connection_up.png","ribbon_yellow_connection_up_pressed.png"]
    },
    woods: {
      "effects/particles": ["dust_particles_01.png"],
      "environment/props/forest": ["chest_01.png"],
      "terrain/tilesets/forest": ["fences.png","grass.png"],
      "terrain/tilesets/forest/floors": ["wooden.png"],
      "terrain/tilesets/forest/walls": ["walls.png","wooden_door.png","wooden_door_b.png"]
    },
    samples: {
      "environment/props/forest": ["chest_02.png","rock_in_water-sheet.png","rock_in_water_01.png","rock_in_water_02.png","rock_in_water_03.png","rock_in_water_04.png","rock_in_water_05.png"],
      "terrain/tilesets/forest": ["water-sheet.png","water1.png","water2.png","water3.png","water4.png","water6.png","water_decorations.png","water_lillies.png"],
      "terrain/tilesets/forest/floors": ["carpet.png","flooring.png"]
    },
    mixed: {
      "environment/props/forest": ["objects.png"],
      "terrain/tilesets/forest": ["decor_16x16.png","decor_8x8.png","plains.png"]
    }
  };
  const exact = new Map();
  for (const [id, directories] of Object.entries(copies)) {
    for (const [directory, names] of Object.entries(directories)) {
      for (const name of names) exact.set(directory + '/' + name, editions[id]);
    }
  }

  function adapted(edition, file) {
    if (edition === tiny) return tinyAdapted;
    // The game extracts the visible, unmasked art from this mixed Mystic Woods sheet.
    const artwork = edition === mixed && [
      'environment/props/alchemy/crates.png',
      'environment/vegetation/science/tree_altered.png',
      'environment/vegetation/science/tree_science.png'
    ].includes(file) ? woods : edition;
    return { ...artwork, adapted: true };
  }

  const adaptations = new Map([
    ['creatures/animals/sheep/original/happysheep_all.png', adapted(tiny)],
    ['creatures/animals/sheep/original/happysheep_bouncing.png', adapted(tiny)],
    ['creatures/animals/sheep/original/happysheep_idle.png', adapted(tiny)],
    ['characters/player/knight/original/warrior_blue_death.png', adapted(tiny)],
    ['SPRITES/warrior blue death.png', adapted(tiny)],
    ['creatures/forest/slime.png', adapted(woods)]
  ]);

  function find(file) {
    if (exact.has(file)) return exact.get(file);
    if (adaptations.has(file)) return adaptations.get(file);
    if (/^SPRITES\/(?:Tiny Swords\/)?Tiny Swords \(Update 010\)\//.test(file)) return tiny;
    if (!file.startsWith('SPRITES/mystic woods/sprites/') || file.endsWith('/player2.png')) return null;
    const name = file.split('/').at(-1);
    if (/^(?:skeleton(?:_swordless)?|chest_02|rock_in_water.*|carpet|flooring|water(?:-sheet|[1-6]|_decorations|_lillies))\.png$/i.test(name)) return samples;
    if (/^(?:decor_(?:16x16|8x8)|plains|objects)\.png$/i.test(name)) return editions.mixed;
    return woods;
  }

  window.CHEMSCAPE_ASSET_ORIGINS = { find, adapted };
})();
