(function () {
  'use strict';
  // Ilustrações das questões (apoio visual) e ícones da interface. `f` é preenchimento com a cor do setor.
  const svg = (body, box = 64, cls = 'pic') => `<svg class="${cls}" viewBox="0 0 ${box} ${box}" aria-hidden="true">${body}</svg>`;
  const f = d => `<path class="f" d="${d}"/>`, p = d => `<path d="${d}"/>`, o = (x, y, r, k = '') => `<circle ${k} cx="${x}" cy="${y}" r="${r}"/>`;

  const OBJECTS = {
    stove: f('M12 24h40v32H12z') + p('M12 24h40v32H12zM10 24h44M18 40h28v12H18zM20 36h24') + o(20, 30, 1.6) + o(28, 30, 1.6) + o(36, 30, 1.6) + o(44, 30, 1.6) + p('M20 24v-6h12v6M34 18h5M24 12c0-3 3-3 3-6'),
    bed: f('M8 34h48v12H8z') + p('M8 18v34M8 34h48v18M8 46h48M56 34v-4a6 6 0 0 0-6-6H26v10') + f('M12 26h12v8H12z') + p('M12 34v-5a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v5'),
    shower: p('M16 56V14a7 7 0 0 1 14 0v4') + f('M20 24a10 7 0 0 1 20 0z') + p('M20 24a10 7 0 0 1 20 0zM22 30l-2 6M30 30v6M38 30l2 6M20 42l-2 6M30 42v6M40 42l2 6M10 56h44'),
    sofa: f('M10 32h44v14H10z') + p('M14 32v-8a6 6 0 0 1 6-6h24a6 6 0 0 1 6 6v8M32 18v18M6 34a5 5 0 0 1 10 0v4h32v-4a5 5 0 0 1 10 0v14H6zM12 48v5M52 48v5'),
    table: f('M12 28h40v5H12z') + p('M8 28h48v5H8zM16 33v21M48 33v21M24 28v-6h16v6M28 22v-4M36 22v-4M4 22v32M4 40h8v14M60 22v32M60 40h-8v14'),
    car: f('M8 34h48v12H8z') + p('M8 46V36l6-3 7-11h20l8 11 7 3v10zM22 33h25M32 22v11') + o(19, 47, 5, 'class="s"') + o(45, 47, 5, 'class="s"'),
    flowers: p('M32 56V30M32 46c-8 0-10-5-10-9M32 50c8 0 10-5 10-9') + f('M32 14a5 5 0 0 1 5 5 5 5 0 1 1-5 8 5 5 0 1 1-5-8 5 5 0 0 1 5-5z') + p('M32 12a5 5 0 0 1 5 6 5 5 0 0 1 1 9 5 5 0 0 1-6 3 5 5 0 0 1-6-3 5 5 0 0 1 1-9 5 5 0 0 1 5-6z') + o(32, 21, 2.6) + p('M14 56h36M16 56V44M16 44a4 4 0 1 1 .1 0M48 56V46M48 46a4 4 0 1 1 .1 0'),
    washer: f('M14 10h36v46H14z') + p('M14 10h36v46H14zM14 20h36') + o(32, 38, 12, 'class="s"') + p('M22 40c4-4 7 3 11 0s6-1 9-1') + o(20, 15, 1.6) + o(26, 15, 1.6) + p('M38 15h7'),
    wardrobe: f('M14 8h36v44H14z') + p('M14 8h36v44H14zM32 8v44M28 28v6M36 28v6M18 52v5M46 52v5M14 14h36'),
    sink: f('M12 34h40v6H12z') + p('M8 34h48v6H8zM14 40v16M50 40v16M14 56h36M36 34V20a5 5 0 0 0-10 0v3M42 34v-5M39 29h6M26 27v2M24 48h16'),
    desk: f('M8 34h48v5H8z') + p('M6 34h52v5H6zM10 39v17M54 39v17M34 39v11h20M42 44h4M18 34l-4-12 9-5 6 6M22 34h-8M36 34v-7h12v7M36 30h12'),
    fridge: f('M18 6h28v50H18z') + p('M18 6h28v50H18zM18 24h28M23 13v6M23 30v10M22 56v3M42 56v3'),
    toilet: f('M18 8h28v14H18z') + p('M18 8h28v14H18zM16 28h32c0 9-5 14-11 15l1 13H26l1-13c-6-1-11-6-11-15zM16 28a16 5 0 0 1 32 0M28 13h8M22 22v3M42 22v3'),
    tv: f('M8 14h48v30H8z') + p('M8 14h48v30H8zM24 54h16M32 44v10M22 22l12 7-12 7z'),
    bookshelf: f('M12 8h40v48H12z') + p('M12 8h40v48H12zM12 24h40M12 40h40M18 12v12M23 14v10M28 12v12M40 24l5-11M17 28v12M22 30v10M40 28v12M46 30v10M20 44v12M26 46v10M31 44v12M44 56l-6-10'),
    armchair: f('M18 30h28v14H18z') + p('M20 30V20a8 8 0 0 1 8-8h8a8 8 0 0 1 8 8v10M12 34a5 5 0 0 1 10 0v5h20v-5a5 5 0 0 1 10 0v14H12zM18 48v7M46 48v7'),
    mirror: f('M20 6h24v30H20z') + p('M20 18a12 12 0 0 1 24 0v8a12 12 0 0 1-24 0zM27 16l7-6M27 24l11-10M14 48h36M18 48c0 6 6 9 14 9s14-3 14-9M32 48v-4')
  };
  const ROOMS = {
    kitchen: f('M14 28h32v20H14z') + p('M14 28h32v16a6 6 0 0 1-6 6H20a6 6 0 0 1-6-6zM10 28h40M50 34h6M10 34H4M24 22v-4h12v4M22 12c0-3 3-3 3-6M34 12c0-3 3-3 3-6'),
    bathroom: f('M8 34h48v10H8z') + p('M6 34h52v4a14 14 0 0 1-14 14H20A14 14 0 0 1 6 38zM18 52v5M46 52v5M14 34V14a5 5 0 0 1 10 0') + o(36, 26, 4, 'class="s"') + o(46, 22, 3, 'class="s"') + o(44, 12, 2, 'class="s"'),
    bedroom: f('M36 8a18 18 0 1 0 18 26A15 15 0 0 1 36 8z') + p('M36 8a18 18 0 1 0 18 26A15 15 0 0 1 36 8zM8 56h48M46 10h8l-8 9h8'),
    'living room': f('M20 10h24l5 16H15z') + p('M20 10h24l5 16H15zM32 26v26M22 54h20M42 26v7'),
    'dining room': o(32, 32, 14, 'class="f"') + o(32, 32, 14, 'class="s"') + o(32, 32, 8, 'class="s"') + p('M8 12v10a4 4 0 0 0 8 0V12M12 12v42M54 54V10c-6 4-7 14-6 22h6'),
    garage: f('M14 30h36v26H14z') + p('M6 26L32 8l26 18v30H6zM14 30h36v26H14zM14 38h36M14 46h36'),
    garden: f('M32 6a15 15 0 0 1 13 22 11 11 0 0 1-13 12 11 11 0 0 1-13-12A15 15 0 0 1 32 6z') + p('M32 6a15 15 0 0 1 13 22 11 11 0 0 1-13 12 11 11 0 0 1-13-12A15 15 0 0 1 32 6zM32 56V24M32 34l7-6M32 40l-7-6M8 56h48M12 56l3-7 3 7M46 56l3-7 3 7'),
    'laundry room': f('M22 12l10 5 10-5 12 9-6 9-5-3v26H21V27l-5 3-6-9z') + p('M22 12a10 7 0 0 0 20 0l12 9-6 9-5-3v26H21V27l-5 3-6-9z'),
    hallway: f('M20 8h24v48H20z') + p('M20 8h24v48H20zM8 56h48M25 14h14v14H25z') + o(39, 36, 1.7),
    study: f('M6 16c10-4 20-3 26 3v34c-6-5-16-6-26-3z') + p('M32 19C26 13 16 12 6 16v34c10-3 20-2 26 3 6-5 16-6 26-3V16c-10-4-20-3-26 3zM32 19v34M13 24c5-1 9 0 13 2M13 32c5-1 9 0 13 2')
  };
  const esc = v => window.LexiconEducationUtils.escapeHTML(v);

  // Diagrama de posição: uma bola (o objeto) em relação a uma caixa (a referência), com os nomes escritos.
  function preposition(name, labels = []) {
    const [item, ref, second] = labels, W = 300, H = 132, box = (x, y, s = 58) => `<path class="f" d="M${x} ${y}h${s}v${s}h${-s}z"/><path d="M${x} ${y}h${s}v${s}h${-s}zM${x} ${y}l12 -11h${s}l-12 11M${x + s + 12} ${y - 11}v${s}l-12 11"/>`, tag = (x, y, t, a = 'middle', c = '') => `<text class="${c}" x="${x}" y="${y}" text-anchor="${a}">${esc(t)}</text>`;
    const at = { on: [150, 34], under: [150, 112], in: [150, 76], 'next to': [222, 92], near: [250, 92], 'in front of': [138, 98], behind: [176, 44], between: [150, 90] }[name]; if (!at) return '';
    const ball = `<circle class="ball" cx="${at[0]}" cy="${at[1]}" r="13"/>`; let scene;
    if (name === 'between') scene = box(48, 46) + box(194, 46) + ball + tag(77, 124, ref) + tag(223, 124, second || ref) + tag(150, 66, item, 'middle', 'hot');
    else if (name === 'under') scene = `<path class="f" d="M100 48h100v12H100z"/><path d="M100 48h100v12H100zM108 60v62M192 60v62"/>` + ball + tag(150, 40, ref) + tag(172, 116, item, 'start', 'hot');
    else if (name === 'on') scene = `<path class="f" d="M96 48h108v12H96z"/><path d="M96 48h108v12H96zM106 60v60M194 60v60"/>` + ball + tag(150, 90, ref) + tag(172, 32, item, 'start', 'hot');
    else if (name === 'behind') scene = ball + box(121, 46) + tag(150, 124, ref) + tag(196, 40, item, 'start', 'hot');
    else if (name === 'in') scene = `<path class="f" d="M112 52h76v62h-76z"/><path d="M112 52v62h76V52M112 52l-14 -12M188 52l14 -12M106 52h12M182 52h12"/>` + ball + tag(98, 98, ref, 'end') + tag(210, 80, item, 'start', 'hot');
    else scene = box(name === 'in front of' ? 134 : 121, name === 'in front of' ? 34 : 46) + ball + tag(name === 'in front of' ? 214 : 150, name === 'in front of' ? 66 : 124, ref, name === 'in front of' ? 'start' : 'middle') + (name === 'in front of' ? tag(116, 103, item, 'end', 'hot') : tag(at[0], 72, item, 'middle', 'hot')) + (name === 'near' ? '<path class="dash" d="M198 92h36"/>' : '');
    return `<svg class="pic wide" viewBox="0 0 ${W} ${H}" aria-hidden="true">${scene}</svg>`;
  }

  const UI = {
    play: '<path class="solid" d="M8 5l12 7-12 7z"/>', back: '<path d="M14 5l-7 7 7 7M7 12h12"/>', gear: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/>',
    pause: '<path d="M9 5v14M15 5v14"/>', left: '<path d="M15 5l-7 7 7 7"/>', right: '<path d="M9 5l7 7-7 7"/>', jump: '<path d="M5 14l7-7 7 7M5 20l7-7 7 7"/>', dash: '<path d="M4 7h9M3 12h13M4 17h9M14 6l6 6-6 6"/>', fire: '<path d="M4 20l5-2L20 7l-3-3L6 15zM14 7l3 3"/>', use: '<path d="M12 6c-3-2-6-2-9-1v13c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v13"/>',
    crown: '<path d="M4 18h16M4 15l-1-9 5 4 4-6 4 6 5-4-1 9z"/>', check: '<path d="M5 12.5l4.5 4.5L19 7"/>', heart: '<path class="solid" d="M12 20S4 14.5 4 9a4.2 4.2 0 0 1 8-2 4.2 4.2 0 0 1 8 2c0 5.500-8 11-8 11z"/>', gem: '<path class="solid" d="M12 3l7 9-7 9-7-9z"/>'
  };

  window.LexiconIcons = {
    ui: name => svg(UI[name] || '', 24, 'icon'),
    room: name => ROOMS[name] ? svg(ROOMS[name]) : '',
    forQuestion(q) { const [kind, name] = String(q.visual || '').split(':'); return kind === 'obj' && OBJECTS[name] ? svg(OBJECTS[name]) : kind === 'prep' ? preposition(name, q.labels) : ''; },
    OBJECTS, ROOMS
  };
})();
