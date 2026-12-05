(() => {
  const fromStyle = label => ({ value: 'style', label });
  const choice = (value, label, color) => ({ value, label, color });
  const fields = {
    hair: { label: 'Corte de cabelo', choices: [
      fromStyle('Do estilo'), choice('buzz', 'Raspado'), choice('swept', 'Franja lateral'),
      choice('curls', 'Cachos'), choice('braids', 'Tranças'), choice('bun', 'Coque alto'),
      choice('crest', 'Crista'),
    ] },
    hairColor: { label: 'Cor do cabelo', choices: [
      fromStyle('Do estilo'), choice('ink', 'Ônix', '#171a2a'), choice('chestnut', 'Castanho', '#67423c'),
      choice('copper', 'Cobre', '#b45036'), choice('gold', 'Dourado', '#da9c48'),
      choice('silver', 'Prata', '#cecddd'), choice('plum', 'Ameixa', '#8e4d9a'),
      choice('teal', 'Petróleo', '#168d8d'),
    ] },
    skin: { label: 'Tom de pele', choices: [
      fromStyle('Do estilo'), choice('porcelain', 'Porcelana', '#eab49b'), choice('peach', 'Pêssego', '#d99276'),
      choice('sand', 'Areia', '#c08b64'), choice('honey', 'Mel', '#aa6a49'),
      choice('bronze', 'Bronze', '#8c5241'), choice('cocoa', 'Cacau', '#703e36'),
      choice('umber', 'Âmbar escuro', '#56332e'), choice('espresso', 'Ébano', '#402621'),
    ] },
    outfit: { label: 'Traje', choices: [
      fromStyle('Do estilo'), choice('scout', 'Jaqueta de batedor'), choice('mechanic', 'Armadura de oficina'),
      choice('archivist', 'Casaco de arquivo'), choice('drifter', 'Poncho de viajante'),
    ] },
    signal: { label: 'Cor do sinal', choices: [
      choice('#62f6ff', 'Ciano', '#62f6ff'), choice('#ff77d7', 'Rosa', '#ff77d7'),
      choice('#ffc45c', 'Âmbar', '#ffc45c'), choice('#a8ff78', 'Verde', '#a8ff78'),
      choice('#aa99ff', 'Lilás', '#aa99ff'), choice('#73aaff', 'Azul', '#73aaff'),
      choice('#ff8078', 'Coral', '#ff8078'), choice('#e9ff82', 'Lima', '#e9ff82'),
      choice('#ffe9b4', 'Champanhe', '#ffe9b4'), choice('#78ffd1', 'Menta', '#78ffd1'),
    ] },
    trim: { label: 'Cor dos detalhes', choices: [
      fromStyle('Do estilo'), choice('chalk', 'Marfim', '#d8e6e4'), choice('ultramarine', 'Ultramar', '#4c70bc'),
      choice('ochre', 'Ocre', '#d28a48'), choice('moss', 'Musgo', '#679477'),
      choice('rose', 'Rosa seco', '#bd667e'), choice('violet', 'Violeta', '#8864b4'),
    ] },
    face: { label: 'Acessório facial', choices: [
      fromStyle('Sem acessório'), choice('comms', 'Comunicador'), choice('band', 'Faixa de testa'),
      choice('paint', 'Pintura de sinal'), choice('respirator', 'Respirador'),
      choice('earrings', 'Argolas orbitais'),
    ] },
    gear: { label: 'Equipamento', choices: [
      fromStyle('Sem equipamento'), choice('strap', 'Correia de expedição'), choice('pads', 'Ombreiras'),
      choice('pouches', 'Bolsas de campo'), choice('beacon', 'Balizador de ombro'),
    ] },
  };
  const appearanceFields = Object.keys(fields).filter(key => key !== 'signal');
  const optionsByValue = new Map(Object.entries(fields).map(([key, { choices }]) => [
    key, new Map(choices.map(option => [option.value, option])),
  ]));
  const optionFor = (key, value) => optionsByValue.get(key).get(value);
  const defaultSignal = fields.signal.choices[0].value;

  // A missing choice inherits the original preset, including on saves from before the editor.
  function normalize(value) {
    return Object.fromEntries(appearanceFields.flatMap(key => {
      const option = optionFor(key, value?.[key]);
      return option && option.value !== 'style' ? [[key, option.value]] : [];
    }));
  }

  function portraitProperties(avatar, signal = defaultSignal, appearance) {
    const custom = normalize(appearance);
    const style = { '--runner-color': signal };
    const attributes = {};
    const colors = { skin: '--runner-skin', hairColor: '--runner-hair-color', trim: '--runner-trim' };
    for (const [key, value] of Object.entries(custom)) {
      const attribute = key === 'hairColor' ? 'hair-color' : key;
      attributes['data-runner-' + attribute] = value;
      if (colors[key]) style[colors[key]] = optionFor(key, value).color;
    }
    return { className: 'avatar-portrait avatar-' + avatar, style, ...attributes };
  }

  const portraitLayers = [
    ['span', 'avatar-scarf'], ['span', 'avatar-hair-back'],
    ['span', 'avatar-arm avatar-arm-left', 1], ['span', 'avatar-arm avatar-arm-right', 1],
    ['span', 'avatar-leg avatar-leg-left', 1], ['span', 'avatar-leg avatar-leg-right', 1],
    ['b', 'avatar-body'], ['span', 'avatar-coat-tails'], ['i', 'avatar-face'],
    ['span', 'avatar-hair'], ['em', 'avatar-visor'], ['span', 'avatar-utility-belt', 3],
    ['span', 'avatar-trim'], ['span', 'avatar-headgear'], ['span', 'avatar-kit'],
  ];
  const cosmeticLayers = {
    'runner-cape': ['span', 'portrait-cosmetic portrait-cape'],
    'runner-antenna': ['span', 'portrait-cosmetic portrait-antenna', 1],
    'runner-visor': ['span', 'portrait-cosmetic portrait-visor'],
    'runner-boots': ['span', 'portrait-cosmetic portrait-boots', 1],
    'runner-halo': ['span', 'portrait-cosmetic portrait-halo'],
  };

  function components(h) {
    function Portrait({ avatar, color, appearance, cosmetics = [], tag = 'div' }) {
      const layers = [...portraitLayers, ...Object.entries(cosmeticLayers)
        .filter(([id]) => cosmetics.includes(id)).map(([, layer]) => layer)];
      return h(tag, { ...portraitProperties(avatar, color, appearance), 'aria-hidden': true },
        layers.map(([tag, className, children = 0]) => h(tag, { className, key: className },
          Array.from({ length: children }, (_, i) => h('i', { key: i })))));
    }

    function AppearanceControls({ avatar, color, appearance, cosmetics, onColor, onAppearance }) {
      return h('fieldset', { className: 'runner-appearance' },
        h('legend', null, 'Detalhes do Runner'),
        h('div', { className: 'runner-appearance-layout' },
          h('div', { className: 'runner-appearance-controls' },
            ...Object.entries(fields).map(([key, { label, choices }]) => {
              const value = key === 'signal' ? color : appearance[key] ?? 'style';
              const swatch = optionFor(key, value)?.color;
              return h('label', { key, className: 'runner-appearance-field' },
                h('span', null, label),
                h('select', {
                  name: 'runner-' + key,
                  value,
                  onChange(event) {
                    const next = event.target.value;
                    if (key === 'signal') onColor(next);
                    else onAppearance(previous => normalize({ ...previous, [key]: next }));
                  },
                }, choices.map(({ value, label }) => h('option', { key: value, value }, label))),
                swatch && h('i', { 'aria-hidden': true, style: { '--swatch': swatch } }));
            }),
            h('button', {
              type: 'button', className: 'runner-appearance-reset',
              onClick: () => onAppearance({}),
              disabled: Object.keys(appearance).length === 0,
            }, 'Restaurar detalhes do estilo')),
          h('div', { className: 'runner-appearance-mini', 'aria-hidden': true },
            h(Portrait, { avatar, color, appearance, cosmetics }))));
    }

    function Actor({ save, className, legacy, renderCosmetics = false, style = {}, children, ...props }) {
      const custom = Object.keys(normalize(save.appearance)).length > 0;
      const cosmetics = save.equippedCosmetics ?? [];
      const layered = custom || (renderCosmetics && cosmetics.length > 0);
      const tag = className === 'hud-avatar' ? 'span' : 'div';
      return h(tag, {
        ...props,
        className: className + ' avatar-' + save.avatar + (layered ? ' runner-layered' : ''),
        style: { '--runner-color': save.suitColor, ...style },
      },
      layered ? h(Portrait, {
        avatar: save.avatar, color: save.suitColor, appearance: save.appearance, cosmetics, tag,
      }) : legacy,
      children);
    }
    return { Portrait, AppearanceControls, Actor };
  }

  globalThis.EchoRunnerAppearance = { fields, appearanceFields, defaultSignal, normalize, portraitLayers, portraitProperties, components };
})();
