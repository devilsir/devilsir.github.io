(function () {
  'use strict';
  // Montador de fases. Cada missão combina trechos desta lista em uma ordem própria e sempre igual (semente = id da missão).
  // g: chão [x, largura, y] · l: saliências [x, y, largura] (dá para pular através delas) · t: espinhos [x, largura]
  // e: inimigos [x, tipo, y do piso] · c: Language Core [x, y]
  // Limites usados no desenho: pulo simples alcança 130 px de altura, duplo 245 px; vãos de até 170 px.
  const FLOOR = 630;
  const CHUNKS = [
    { id: 'campo', w: 720, g: [[0, 720, 630]], l: [[150, 520, 150], [390, 430, 140]], e: [[430, 0], [600, 2]], c: [460, 380] },
    { id: 'degraus', w: 720, g: [[0, 190, 630], [190, 220, 560], [410, 150, 490], [560, 160, 630]], e: [[300, 0], [650, 1]], c: [485, 370] },
    { id: 'ponte', w: 700, g: [[0, 175, 630], [525, 175, 630]], l: [[215, 550, 105], [380, 500, 100]], e: [[430, 2]], c: [430, 400] },
    { id: 'torres', w: 780, g: [[0, 190, 630], [190, 110, 540], [300, 190, 630], [490, 120, 525], [610, 170, 630]], t: [[350, 90]], e: [[710, 1]], c: [395, 460] },
    { id: 'ilhas', w: 820, g: [[0, 140, 630], [255, 140, 590], [510, 140, 555], [760, 60, 630]], e: [[325, 0], [580, 1]], c: [580, 420] },
    { id: 'mirante', w: 780, g: [[0, 780, 630]], l: [[130, 530, 120], [270, 440, 320]], e: [[450, 1, 440], [620, 0]], c: [530, 385] },
    { id: 'escada', w: 740, g: [[0, 740, 630]], l: [[110, 530, 115], [265, 435, 115], [420, 340, 125]], e: [[330, 0], [590, 0]], c: [482, 285] },
    { id: 'espinhos', w: 760, g: [[0, 760, 630]], t: [[210, 110], [480, 110]], l: [[245, 510, 120]], e: [[400, 0], [660, 2]], c: [305, 450] },
    { id: 'duplo', w: 780, g: [[0, 160, 630], [290, 175, 630], [605, 175, 630]], l: [[455, 505, 115]], e: [[375, 1], [520, 2]], c: [512, 430] },
    { id: 'vale', w: 780, g: [[0, 120, 630], [120, 185, 545], [305, 190, 630], [495, 185, 545], [680, 100, 630]], t: [[355, 90]], e: [[212, 0], [590, 1]], c: [400, 455] },
    { id: 'ceu', w: 840, g: [[0, 140, 630], [700, 140, 630]], l: [[185, 555, 115], [350, 480, 115], [520, 545, 115]], e: [[408, 2], [600, 2]], c: [408, 400] },
    { id: 'galeria', w: 800, g: [[0, 800, 630]], l: [[130, 515, 540]], e: [[300, 0], [430, 1, 515], [680, 0]], c: [400, 575] }
  ];
  // Quantos trechos vêm antes de cada portão; a primeira missão de cada ano é mais curta.
  const PLAN_FIRST = [1, 1, 1], PLAN = [1, 2, 2];

  function hash(text) { let h = 2166136261; for (const ch of String(text)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  function random(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  function build({ seed, first = false, combat = true, bossOnly = false, hard = 0 }) {
    const R = random(hash(seed));
    const level = { grounds: [], ledges: [], thorns: [], gates: [], terminals: [], checkpoints: [], cores: [], enemies: [], start: { x: 110, y: FLOOR }, seed: hash(seed) };
    let x = 0, bag = [];
    const draw = () => { if (!bag.length) bag = CHUNKS.slice().sort(() => R() - .5); return bag.pop(); };
    const ground = (gx, w, y = FLOOR) => {
      const last = level.grounds[level.grounds.length - 1];
      if (last && last.y === y && last.x + last.w === gx) last.w += w; else level.grounds.push({ x: gx, y, w, h: 760 - y });
    };
    const place = (chunk, withCore) => {
      const flip = R() < .5, at = (px, w = 0) => x + (flip ? chunk.w - px - w : px);
      const pieces = chunk.g.map(([gx, w, y]) => [at(gx, w), w, y]).sort((a, b) => a[0] - b[0]);
      pieces.forEach(p => ground(...p));
      (chunk.l || []).forEach(([lx, y, w]) => level.ledges.push({ x: at(lx, w), y, w, h: 24, oneway: true }));
      (chunk.t || []).forEach(([tx, w]) => level.thorns.push({ x: at(tx, w), y: FLOOR - 20, w, h: 20 }));
      if (combat) (chunk.e || []).forEach(([ex, type, y]) => {
        const px = at(ex), base = y || pieces.find(p => px >= p[0] && px <= p[0] + p[1])?.[2] || FLOOR;
        level.enemies.push({ x: px, type, base });
      });
      if (combat && hard > R() * 3 && chunk.w > 700) { const last = pieces[pieces.length - 1]; if (last[1] >= 170) level.enemies.push({ x: last[0] + last[1] * .5, type: 0, base: last[2] }); }
      if (withCore) level.cores.push({ x: at(chunk.c[0]), y: chunk.c[1] });
      x += chunk.w;
    };
    const gate = kind => {
      if (kind !== 'knowledge') level.checkpoints.push({ x: x + 70, y: FLOOR });
      if (kind === 'knowledge') { ground(x, 640); level.terminals.push({ x: x + 230, y: FLOOR, kind }); level.gates.push({ x: x + 450, w: 96 }); x += 640; }
      else if (kind === 'bridge') { ground(x, 320); ground(x + 780, 300); level.terminals.push({ x: x + 190, y: FLOOR, kind, gap: { x: x + 320, w: 460, y: FLOOR } }); level.gates.push({ x: x + 700, w: 96 }); x += 1080; }
      else { ground(x, 1240); level.terminals.push({ x: x + 240, y: FLOOR, kind, arena: { x: x + 60, w: 1000 } }); level.gates.push({ x: x + 1070, w: 96 }); x += 1240; }
    };

    ground(0, 460); x = 460;
    if (!bossOnly) {
      const plan = first ? PLAN_FIRST : PLAN;
      ['knowledge', 'bridge', 'target'].forEach((kind, i) => {
        const coreAt = Math.floor(R() * plan[i]);
        for (let n = 0; n < plan[i]; n++) place(draw(), n === coreAt);
        gate(kind);
      });
      level.checkpoints.push({ x: x + 70, y: FLOOR });
    }
    level.arena = { x, w: 1420, door: x + 170, trigger: x + 430, boss: x + 1060, exit: x + 760 };
    ground(x, 1420); x += 1420;
    level.width = x;
    // Patrulha dos inimigos andantes: nunca passam da borda do próprio piso nem pisam em espinhos.
    level.enemies.forEach(e => {
      const floor = level.grounds.find(g => g.y === e.base && e.x >= g.x && e.x <= g.x + g.w) || level.ledges.find(l => l.y === e.base && e.x >= l.x && e.x <= l.x + l.w);
      let min = Math.max(e.x - 130, (floor?.x ?? e.x) + 24), max = Math.min(e.x + 130, (floor ? floor.x + floor.w : e.x) - 24);
      level.thorns.forEach(t => { if (e.base === FLOOR) { if (t.x + t.w <= e.x) min = Math.max(min, t.x + t.w + 22); else if (t.x >= e.x) max = Math.min(max, t.x - 22); } });
      e.min = min; e.max = max;
    });
    // Poças de tinta: todo vão entre dois pedaços de chão.
    const sorted = level.grounds.slice().sort((a, b) => a.x - b.x);
    level.pits = [];
    for (let i = 1; i < sorted.length; i++) { const from = sorted[i - 1].x + sorted[i - 1].w; if (sorted[i].x - from > 4) level.pits.push({ x: from, w: sorted[i].x - from }); }
    level.grounds = sorted;
    return level;
  }

  window.LexiconLevels = { build, hash, random, FLOOR, CHUNKS };
})();
