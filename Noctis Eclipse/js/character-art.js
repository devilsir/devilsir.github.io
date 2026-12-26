/* NOCTIS ECLIPSE — Retratos vetoriais dos personagens.
   Desenha o corpo com WB_RIG e veste o equipamento com WB_ARMORY. */
(function () {
  "use strict";

  const D = window.WB_DATA, U = window.WB_UTIL, G = window.WB_RIG;
  const PT = window.WB_I18N || { label: (v) => v };
  const { n, mix, darker, lighter, fill, line, shape, poly, smooth, mirror } = G;
  const lower = (v) => String(v == null ? "" : v).trim().toLowerCase();
  const esc = (v) => String(v == null ? "" : v).replace(/[&<>'"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[ch]);

  /* ---------- opções de aparência ---------- */
  const appearance = {
    skin: ["Ash", "Umber", "Pale", "Onyx", "Russet", "Silver", "Sable", "Alabaster"],
    eyes: ["Amber", "Crimson", "Ice", "Violet", "Emerald", "White", "Gold", "Moonstone"],
    eyeGlow: ["Dormant", "Gleaming", "Radiant", "Eclipse"],
    hairColor: ["Raven", "Ashen", "Silver", "Umber", "Russet", "Blood", "Moonlight", "Obsidian"],
    accessories: ["None", "Silver Ear Cuffs", "Blood Crystal Earrings", "Ritual Veil", "Raven Feather", "Chain Halo", "Reliquary Brooch", "Thorn Crown", "Trophy Fangs", "Moonstone Torque", "Bone Charms"],
    markings: ["None", "Moon Sigil", "Blood Sigil", "Claw Marks", "Ritual Runes", "Eclipse Cracks", "War Paint", "Silver Brands", "Constellation"],
    metals: ["Blackened Silver", "Grave Iron", "Moon Silver", "Blood Bronze", "Ancient Gold", "Obsidian"],
    accents: ["Night Blue", "Crimson", "Bone", "Moss", "Violet", "Ash", "Ember", "Teal"],
    backgrounds: ["Exile", "Survivor", "Acolyte", "Outrider", "Heir", "Bell Warden", "Grave Pilgrim", "Rift Touched"],
    portraits: [],
  };
  const factionAppearance = {
    moonborn: {
      skin: ["Ash", "Umber", "Onyx", "Russet", "Silver", "Sable", "Alabaster"],
      accessories: ["None", "Trophy Fangs", "Moonstone Torque", "Bone Charms", "Thorn Crown", "Chain Halo", "Raven Feather"],
      markings: ["None", "Moon Sigil", "Claw Marks", "War Paint", "Ritual Runes", "Silver Brands", "Eclipse Cracks", "Constellation"],
      metals: ["Blackened Silver", "Grave Iron", "Moon Silver", "Ancient Gold", "Obsidian"],
      accents: ["Night Blue", "Bone", "Moss", "Violet", "Ash", "Ember", "Teal"],
    },
    bloodbound: {
      skin: ["Ash", "Umber", "Pale", "Onyx", "Russet", "Sable", "Alabaster"],
      accessories: ["None", "Silver Ear Cuffs", "Blood Crystal Earrings", "Ritual Veil", "Raven Feather", "Chain Halo", "Reliquary Brooch", "Thorn Crown"],
      markings: ["None", "Blood Sigil", "Ritual Runes", "Eclipse Cracks", "Silver Brands", "Constellation", "Claw Marks"],
      metals: ["Blackened Silver", "Grave Iron", "Blood Bronze", "Ancient Gold", "Obsidian"],
      accents: ["Crimson", "Bone", "Violet", "Ash", "Ember", "Teal"],
    },
  };
  const defaults = {
    moonborn: { skin: "ash", eyes: "amber", eyeGlow: "radiant", hairColor: "obsidian", marking: "none", accessory: "none", metal: "moon silver", accent: "night blue", background: "survivor", portrait: "moonborn_howlwarden" },
    bloodbound: { skin: "pale", eyes: "crimson", eyeGlow: "gleaming", hairColor: "raven", marking: "none", accessory: "none", metal: "blood bronze", accent: "crimson", background: "heir", portrait: "bloodbound_crimson_moon" },
  };

  /* ---------- paletas: [sombra, base, luz] ---------- */
  const skinColors = {
    ash: ["#50505c", "#8f8f99", "#c5c5cc"], umber: ["#432a24", "#7d5545", "#b1826a"], pale: ["#8a6d78", "#d3bcc0", "#f5e8e6"], onyx: ["#1d1a24", "#443d4c", "#77708a"],
    russet: ["#5a2c26", "#a35d4a", "#d49379"], silver: ["#5b6670", "#a7b0b8", "#e0e7ea"], sable: ["#2c221e", "#5f4a3f", "#927766"], alabaster: ["#9c8b84", "#e2d6cd", "#fffaf3"],
  };
  const furColors = {
    ash: ["#1c1f27", "#474d5a", "#8a92a0"], umber: ["#24160f", "#5f402f", "#a67b5b"], pale: ["#5f5d66", "#aba8b0", "#eeebee"], onyx: ["#090a0f", "#23262f", "#5a6071"],
    russet: ["#2c110d", "#7a3726", "#c9744d"], silver: ["#35414d", "#8093a4", "#dae6ee"], sable: ["#16100c", "#40322a", "#87715f"], alabaster: ["#696871", "#bab8bf", "#f8f5f0"],
  };
  const eyeColors = { amber: "#ffb53c", crimson: "#ff3048", ice: "#7fdcff", violet: "#b57bff", emerald: "#53ef95", white: "#f3f6ff", gold: "#ffe07a", moonstone: "#aebfff" };
  const hairColors = {
    raven: ["#0c0e14", "#1f2430", "#4d5870"], ashen: ["#3a3d45", "#72767f", "#adb2bb"], silver: ["#5f6a76", "#a9b4bf", "#eef4f8"], umber: ["#24160f", "#553628", "#936a50"],
    russet: ["#3b150d", "#84351f", "#d06f43"], blood: ["#2f060f", "#7b1427", "#cf4358"], moonlight: ["#5d7690", "#b4cbe2", "#f7fbff"], obsidian: ["#08090d", "#171a22", "#434a5c"],
  };
  const accentColors = {
    "night blue": ["#2b4f86", "#86aee4"], crimson: ["#8b1a2f", "#e85d73"], bone: ["#8d7f68", "#dccdae"], moss: ["#3b6349", "#8bb27f"], violet: ["#5d3d7c", "#b88fd6"], ash: ["#4d525d", "#a9b0ba"], ember: ["#93401f", "#f08c53"], teal: ["#1f6566", "#6fcbc2"],
  };
  const metalColors = {
    "blackened silver": ["#24272f", "#6f7886", "#cfd6de"], "grave iron": ["#2b2b31", "#66676f", "#b3b4ba"], "moon silver": ["#4d5c6e", "#a4b6c8", "#f4faff"],
    "blood bronze": ["#451d18", "#a5593f", "#eeb08a"], "ancient gold": ["#50360f", "#b98739", "#f7dc94"], obsidian: ["#141220", "#473f5e", "#a093c4"],
  };
  const rarityColors = { common: "#9aa0aa", uncommon: "#72b67a", rare: "#5b9cf0", epic: "#af74e4", legendary: "#e0aa52", mythic: "#ff6f83", cursed: "#8052b5" };

  /* ---------- as 19 figuras ---------- */
  const PRESETS = [
    { id: "moonborn_howlwarden", label: "Guardião do Uivo", build: {}, head: { scar: true }, extra: "strap" },
    { id: "moonborn_moonghost", label: "Fantasma Lunar", build: { sh: 0.93, bulk: 0.92, wa: 0.94 }, head: { ears: 1.22, jaw: "closed", mask: "#dfe6f2" }, extra: "ghost" },
    { id: "moonborn_frostfang", label: "Presa Glacial", build: { sh: 1.08, bulk: 1.1, wa: 1.08 }, head: { beard: true }, extra: "frost" },
    { id: "moonborn_eclipsehowl", label: "Uivo do Eclipse", build: { sh: 0.95, bulk: 0.95, poseL: "open" }, head: { ears: 1.08 }, extra: "eclipse" },
    { id: "moonborn_stonefur", label: "Pelagem de Pedra", build: { sh: 1.12, bulk: 1.18, wa: 1.12, head: 0.96 }, head: { jaw: "closed", ears: 0.82 }, extra: "stone" },
    { id: "moonborn_goldfang", label: "Presa Dourada", build: {}, head: { goldTooth: true, jaw: "open" }, extra: "gold" },
    { id: "moonborn_ironmaw", label: "Presa de Ferro", build: { sh: 1.05, bulk: 1.1 }, head: { ears: 0.92 }, extra: "iron" },
    { id: "moonborn_bloodscratch", label: "Garra Rubra", build: { sh: 1.02 }, head: { blind: true, scar: true, notch: true }, extra: "scars" },
    { id: "moonborn_stormpelt", label: "Pelagem da Tempestade", build: { bulk: 1.02 }, head: { beard: true, ears: 1.05 }, extra: "storm" },
    { id: "bloodbound_crimson_moon", label: "Lua Carmesim", outfit: "lord", hair: "slick", cape: "high", face: {}, extra: "moonpin" },
    { id: "bloodbound_nocturne_heir", label: "Herdeiro Noturno", outfit: "coat", hair: "swept", cape: "short", face: {}, build: { sh: 0.95 } },
    { id: "bloodbound_crimsonveil", label: "Véu Carmesim", outfit: "gown", hair: "long", cape: "long", fem: true, face: {}, extra: "veil" },
    { id: "bloodbound_bloodhalo", label: "Halo de Sangue", outfit: "priest", hair: "none", cape: "long", face: { broad: true }, beard: "goatee", extra: "halo" },
    { id: "bloodbound_dark_prince", label: "Príncipe Sombrio", outfit: "prince", hair: "grave", cape: "fur", face: {}, build: { sh: 1.08, bulk: 1.08 }, extra: "circlet" },
    { id: "bloodbound_royal_dusk", label: "Crepúsculo Real", outfit: "lord", hair: "slick", cape: "fur", face: { broad: true }, beard: "lord", build: { wa: 1.1, bulk: 1.05 } },
    { id: "bloodbound_mooncourt", label: "Corte Lunar", outfit: "gown", hair: "updo", cape: "high", fem: true, face: {}, extra: "tiara" },
    { id: "bloodbound_nightwing", label: "Asa da Noite", outfit: "prince", hair: "crop", cape: "wings", face: { snarl: true }, extra: "" },
    { id: "bloodbound_velvetfang", label: "Presa de Veludo", outfit: "suit", hair: "wavy", cape: "short", fem: true, face: {}, extra: "choker" },
    { id: "bloodbound_blackveil", label: "Véu Sombrio", outfit: "shade", hair: "bob", cape: "torn", fem: true, face: {}, extra: "halfmask" },
  ].map((p) => Object.assign(p, { faction: p.id.split("_")[0] }));
  const presetById = Object.fromEntries(PRESETS.map((p) => [p.id, p]));

  const bloodline = (f) => (f === "bloodbound" ? "bloodbound" : "moonborn");
  const optionsFor = (source, faction) => (factionAppearance[bloodline(faction)][source] || appearance[source] || []).slice();
  const presetOptions = (faction) => PRESETS.filter((p) => p.faction === bloodline(faction)).map((p) => ({ id: p.id, label: p.label }));
  const presetLabel = (id) => (presetById[id] ? presetById[id].label : id);
  const FIELDS = { skin: "skin", eyes: "eyes", eyeGlow: "eyeGlow", hairColor: "hairColor", marking: "markings", accessory: "accessories", metal: "metals", accent: "accents", background: "backgrounds" };

  function normalizeAppearance(raw, faction) {
    const line_ = bloodline(faction), source = raw || {}, base = defaults[line_], out = {};
    Object.keys(FIELDS).forEach((key) => {
      const value = lower(source[key] !== undefined ? source[key] : base[key]);
      out[key] = optionsFor(FIELDS[key], line_).map(lower).includes(value) ? value : base[key];
    });
    const wanted = lower(source.portrait);
    out.portrait = presetById[wanted] && presetById[wanted].faction === line_ ? wanted : base.portrait;
    return out;
  }
  function randomAppearance(faction) {
    const out = {};
    Object.keys(FIELDS).forEach((key) => (out[key] = lower(U.pick(optionsFor(FIELDS[key], faction)))));
    out.portrait = U.pick(presetOptions(faction)).id;
    return normalizeAppearance(out, faction);
  }
  const defaultAppearance = (faction) => normalizeAppearance(defaults[bloodline(faction)], faction);

  /* ---------- roupas de base dos Bloodbound ---------- */
  function outfit(c, J, style, col) {
    const T = J.T, cx = J.cx, out = { legs: "", torso: "", skirt: "", arms: "", neck: "" };
    const coat = G.cloth(col.coat, col.metal[1]), vest = G.cloth(col.accent[0], col.metal[1]), silk = G.cloth(col.shirt, "#fff"), boot = Object.assign(G.cloth("#1c1a21", col.metal[1]), { tex: "leather" });
    const metal = { d: col.metal[0], m: col.metal[1], l: col.metal[2], o: darker(col.metal[0], 0.7), e: col.metal[2], tex: "metal" };
    const btn = (v, u, r) => { const p = T.q(v, u || 0); return `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="${r || 2.4}" fill="${c.mat(metal)}" stroke="${metal.o}" stroke-width=".9"/>`; };
    const tails = (len, open, m, trim) => [-1, 1].map((u) => {
      const h = T.q(0.92, u), x = (a) => cx + u * a, w = Math.abs(h[0] - cx);
      const p = (a, b) => n(x(a)) + " " + n(b), drop = len - h[1];
      const d = `M${p(open, h[1] - 10)}L${p(w * 1.04, h[1] - 14)}C${p(w * 1.2, h[1] + drop * 0.3)} ${p(w * 1.36, h[1] + drop * 0.66)} ${p(w * 1.62, len)}L${p(w * 1.02, len + 12)}L${p(open + w * 0.42, len - 14)}C${p(open + w * 0.34, h[1] + drop * 0.6)} ${p(open + w * 0.14, h[1] + drop * 0.3)} ${p(open, h[1] - 10)}Z`;
      return shape(d, c.lin(u < 0 ? [m.l, m.m, m.d] : [m.m, m.m, m.d], "d"), m.o, 2.2) + line(smooth([[x(w * 0.8), h[1] + 6], [x(w * 0.98), h[1] + 80], [x(w * 1.06), len - 10]], true), m.o, 2, 'opacity=".5"') + (trim ? line(`M${p(open + 2, h[1] - 6)}C${p(open + w * 0.16, h[1] + drop * 0.3)} ${p(open + w * 0.36, h[1] + drop * 0.6)} ${p(open + w * 0.45, len - 14)}L${p(w * 1.02, len + 9)}`, trim, 2) : "");
    }).join("");
    const lapels = (m, trim, low) => [-1, 1].map((u) => shape(T.p([[0, u * 0.24], [0.02, u * 0.62], [0.24, u * 0.72], [0.3, u * 0.5], [low || 0.62, u * 0.08], [low || 0.62, 0]]), c.lin([lighter(m.l, 0.08), m.m, m.d]), m.o, 1.7) + line(T.p([[0.02, u * 0.6], [0.24, u * 0.7], [0.3, u * 0.5], [low || 0.62, u * 0.1]], true), trim || m.l, 1.5)).join("");
    const cravat = (color) => { const p = T.q(0, 0), m = G.cloth(color, "#fff"); return shape(smooth([[cx - 13, p[1] - 12], [cx + 13, p[1] - 12], [cx + 9, p[1] + 2], [cx + 14, p[1] + 26], [cx, p[1] + 40], [cx - 14, p[1] + 26], [cx - 9, p[1] + 2]]), c.lin([m.l, m.m, m.d]), m.o, 1.6) + line(`M${cx - 7} ${n(p[1])}Q${cx - 3} ${n(p[1] + 14)} ${cx - 7} ${n(p[1] + 28)}M${cx + 6} ${n(p[1])}Q${cx + 2} ${n(p[1] + 14)} ${cx + 6} ${n(p[1] + 28)}`, m.o, 1.3, 'opacity=".5"') + shape(poly([[cx, p[1] - 5], [cx + 6, p[1] + 2], [cx, p[1] + 9], [cx - 6, p[1] + 2]]), c.lin([lighter(col.accent[1], 0.5), col.accent[1], col.accent[0]]), metal.l, 1.5); };
    const collar = (m) => shape(smooth([[cx - 15, J.neck.y - 8], [cx, J.neck.y - 2], [cx + 15, J.neck.y - 8], [cx + 20, J.neck.y + 12], [cx, J.neck.y + 22], [cx - 20, J.neck.y + 12]]), c.lin([m.l, m.m]), m.o, 1.7);
    const belt = (m) => shape(T.p([[0.76, -1.05], [0.79, 0], [0.76, 1.05], [0.84, 1.05], [0.87, 0], [0.84, -1.05]]), c.mat(boot), boot.o, 1.7) + shape(T.p([[0.76, -0.2], [0.76, 0.2], [0.89, 0.2], [0.89, -0.2]]), c.mat(m || metal), metal.o, 1.5);
    const base = (m) => shape(G.torsoPath(J, 1), c.lin([m.l, m.m, m.d]), m.o, 2);

    out.robe = style === "gown";
    out.legs = G.trousers(c, J, style === "suit" ? vest : G.cloth(mix(col.coat, "#15151d", 0.5)), style === "lord" ? col.accent[0] : style === "prince" ? metal.m : "") + G.shoes(c, J, boot, style !== "lord" && style !== "suit");
    out.arms = G.sleeves(c, J, coat, style === "prince" ? metal : silk, 0.98);
    if (style === "lord") {
      out.torso = base(silk) + shape(T.p([[0.1, -0.5], [0.42, 0], [0.1, 0.5], [0.2, 0.96], [0.78, 0.94], [0.98, 0.24], [0.9, 0], [0.98, -0.24], [0.78, -0.94], [0.2, -0.96]]), c.lin([vest.l, vest.m, vest.d]), vest.o, 1.8) + [0.5, 0.6, 0.7, 0.8].map((v) => btn(v)).join("") + line(T.s([[0.62, 0.04], [0.7, 0.34], [0.62, 0.6]], true), metal.l, 1.5);
      out.torso += [-1, 1].map((u) => shape(T.p([[0, u * 0.5], [0.02, u * 1], [0.2, u * 1.03], [0.7, u * 1.04], [0.96, u * 1.05], [0.9, u * 0.6], [0.5, u * 0.44], [0.2, u * 0.52]]), c.lin([coat.l, coat.m, coat.d], u < 0 ? "d" : "v"), coat.o, 2)).join("") + [-1, 1].map((u) => shape(T.p([[0, u * 0.3], [0.03, u * 0.72], [0.22, u * 0.84], [0.28, u * 0.66], [0.56, u * 0.42], [0.3, u * 0.38]]), c.lin([vest.l, vest.m]), coat.o, 1.6)).join("");
      out.skirt = tails(468, 24, coat, metal.m); out.neck = collar(silk) + cravat(col.shirt);
    } else if (style === "coat") {
      out.torso = base(coat) + shape(T.p([[0, -0.3], [0.34, 0], [0, 0.3]]), c.lin([silk.l, silk.m]), silk.o, 1.5) + lapels(vest, metal.l, 0.4) + [0.46, 0.58, 0.7].map((v) => btn(v, -0.3) + btn(v, 0.3)).join("") + line(T.p([[0.4, 0], [1, 0]], true), coat.o, 1.6) + belt();
      out.skirt = tails(496, 6, coat, metal.m); out.neck = collar(silk) + cravat(col.accent[0]);
    } else if (style === "priest") {
      out.torso = base(coat) + line(T.p([[0.05, 0], [1, 0]], true), coat.o, 1.6) + [0.12, 0.24, 0.36, 0.48, 0.6].map((v) => btn(v, 0, 1.8)).join("");
      out.skirt = tails(536, 2, coat) + [-1, 1].map((u) => { const x = (a) => cx + u * a; return shape(poly([[x(8), 172], [x(22), 170], [x(22), 440], [x(15), 452], [x(8), 440]]), c.lin([vest.l, vest.m, vest.d]), metal.m, 1.6) + shape(`M${x(15)} 398V426M${x(9)} 407H${x(21)}`, "none", metal.l, 2.4); }).join("");
      out.torso += belt(); out.neck = collar(coat) + shape(poly([[cx - 8, J.neck.y - 4], [cx + 8, J.neck.y - 4], [cx + 7, J.neck.y + 9], [cx - 7, J.neck.y + 9]]), "#efe6da", coat.o, 1.3);
    } else if (style === "prince") {
      out.torso = base(vest) + shape(T.p([[0, -0.36], [0.14, -0.5], [0.72, -0.42], [0.9, 0], [0.72, 0.42], [0.14, 0.5], [0, 0.36], [0.06, 0]]), c.lin([coat.l, coat.m, coat.d]), metal.m, 1.8) + [0.16, 0.28, 0.4, 0.52, 0.64].map((v) => line(T.p([[v, -0.26], [v + 0.02, 0], [v, 0.26]], true), metal.l, 2)).join("") + [-1, 1].map((u) => line(T.s([[0.14, u * 0.66], [0.4, u * 0.7], [0.74, u * 0.64]], true), metal.m, 1.6)).join("") + belt();
      out.skirt = tails(414, 22, vest, metal.m); out.neck = collar(coat) + line(`M${cx - 18} ${J.neck.y + 10}Q${cx} ${J.neck.y + 22} ${cx + 18} ${J.neck.y + 10}`, metal.l, 2);
    } else if (style === "gown") {
      out.torso = base(vest) + shape(T.p([[0, -0.34], [0.22, -0.5], [0.42, -0.3], [0.8, -0.22], [0.96, 0], [0.8, 0.22], [0.42, 0.3], [0.22, 0.5], [0, 0.34]]), c.lin([coat.l, coat.m, coat.d]), metal.m, 1.7) + [0.34, 0.44, 0.54, 0.64, 0.74].map((v, i) => line(T.p([[v, -0.2], [v + 0.05, 0.2]], true) + T.p([[v, 0.2], [v + 0.05, -0.2]], true), metal.l, 1.2)).join("") + [-1, 1].map((u) => line(T.s([[0.12, u * 0.86], [0.3, u * 0.84], [0.38, u * 0.44], [0.36, u * 0.1]], true), vest.o, 1.6, 'opacity=".5"')).join("");
      const h = T.q(0.86, 1)[0] - cx;
      out.skirt = shape(smooth([[cx - h * 1.02, 312], [cx + h * 1.02, 312], [cx + h * 1.5, 400], [cx + h * 1.9, 548], [cx + h * 0.9, 562], [cx + 15, 550], [cx + 4, 486], [cx - 4, 486], [cx - 15, 550], [cx - h * 0.9, 562], [cx - h * 1.9, 548], [cx - h * 1.5, 400]]), c.lin([vest.l, vest.m, vest.d]), vest.o, 2) + [-1.3, -0.8, -0.4, 0.4, 0.8, 1.3].map((k) => line(`M${n(cx + k * h * 0.6)} 330Q${n(cx + k * h)} 430 ${n(cx + k * h * 1.25)} 546`, k % 0.8 ? vest.o : vest.l, 2, 'opacity=".45"')).join("") + line(`M${cx} 330Q${cx - 2} 420 ${cx - 4} 486L${cx - 15} 550M${cx + 4} 486L${cx + 15} 550`, metal.m, 1.8) + shape(T.p([[0.8, -1.06], [0.86, 0], [0.8, 1.06], [0.88, 1.06], [0.97, 0], [0.88, -1.06]]), c.mat(metal), metal.o, 1.4);
      out.arms = G.sleeves(c, J, vest, metal, 0.94); out.neck = collar(coat);
    } else if (style === "suit") {
      out.torso = base(vest) + shape(T.p([[0, -0.34], [0.54, 0], [0, 0.34]]), c.lin([silk.l, silk.m, silk.d]), silk.o, 1.4) + lapels(coat, metal.l, 0.6) + [0.68, 0.8].map((v) => btn(v)).join("") + line(T.p([[0.6, 0], [1, 0]], true), vest.o, 1.6);
      out.skirt = shape(T.p([[0.84, -1.05], [1.08, -1.14], [1.13, -0.3], [0.9, 0], [1.13, 0.3], [1.08, 1.14], [0.84, 1.05]]), c.lin([vest.m, vest.d]), vest.o, 2) + line(T.p([[1.06, -1.1], [1.1, -0.3], [0.9, 0], [1.1, 0.3], [1.06, 1.1]], true), metal.l, 1.6); out.arms = G.sleeves(c, J, vest, silk, 0.98); out.neck = "";
    } else {
      out.torso = base(coat) + [[-1, 1], [1, -1]].map((p, i) => shape(T.p([[0.02, p[0] * 0.8], [0.02, p[0] * 0.54], [0.74, p[1] * 0.7], [0.74, p[1] * 0.98]]), c.mat(boot), boot.o, 1.5)).join("") + shape(T.p([[0.26, -0.16], [0.26, 0.16], [0.46, 0.16], [0.46, -0.16]]), c.mat(metal), metal.o, 1.5) + belt() + [-0.7, 0.62].map((u) => { const p = T.q(0.88, u); return shape(poly([[p[0] - 7, p[1]], [p[0] + 7, p[1]], [p[0] + 6, p[1] + 17], [p[0] - 6, p[1] + 17]]), c.mat(boot), boot.o, 1.5) + line(`M${n(p[0] - 6)} ${n(p[1] + 6)}H${n(p[0] + 6)}`, metal.m, 1.4); }).join("");
      out.skirt = tails(420, 26, coat); out.arms = G.sleeves(c, J, coat, boot, 1); out.neck = collar(coat);
    }
    return out;
  }

  /* ---------- roupas de base dos Moonborn ---------- */
  function loincloth(c, J, col) {
    const T = J.T, cx = J.cx, m = G.cloth(col.accent[0], col.metal[1]), metal = { d: col.metal[0], m: col.metal[1], l: col.metal[2], o: darker(col.metal[0], 0.7), tex: "metal" };
    const h = T.q(1, 1)[0] - cx, y = T.q(0.86, 0)[1];
    let s = shape(poly([[cx - h * 1.02, y], [cx + h * 1.02, y], [cx + h * 1.2, y + 48], [cx + h * 1.06, y + 92], [cx + h * 0.8, y + 74], [cx + h * 0.62, y + 98], [cx + h * 0.42, y + 66], [cx + 14, y + 60], [cx + 10, y + 104], [cx - 2, y + 118], [cx - 14, y + 100], [cx - 14, y + 58], [cx - h * 0.44, y + 72], [cx - h * 0.6, y + 96], [cx - h * 0.84, y + 78], [cx - h * 1.04, y + 98], [cx - h * 1.2, y + 46]]), c.lin([m.l, m.m, m.d]), m.o, 2.2);
    s += [-0.8, -0.4, 0.36, 0.78].map((k) => line(`M${n(cx + k * h)} ${n(y + 10)}Q${n(cx + k * h * 1.1)} ${n(y + 40)} ${n(cx + k * h * 1.02)} ${n(y + 70)}`, m.o, 2, 'opacity=".5"')).join("") + line(`M${cx} ${n(y + 14)}V${n(y + 96)}`, m.l, 1.8, 'opacity=".4"');
    s += shape(T.p([[0.82, -1.03], [0.86, 0], [0.82, 1.03], [0.92, 1.04], [0.97, 0], [0.92, -1.04]]), c.lin(["#5b4030", "#2d1d15"]), "#120a07", 1.9) + [-0.72, -0.42, 0.42, 0.72].map((u) => { const p = T.q(0.88 + (0.72 - Math.abs(u)) * 0.06, u); return `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="2.4" fill="${metal.l}" stroke="${metal.o}" stroke-width=".8"/>`; }).join("");
    const b = T.q(0.915, 0);
    return s + `<circle cx="${n(b[0])}" cy="${n(b[1])}" r="11" fill="${c.mat(metal)}" stroke="${metal.o}" stroke-width="2"/>` + fill(`M${n(b[0] - 1)} ${n(b[1] - 7)}A7 7 0 1 0 ${n(b[0] + 6)} ${n(b[1] + 3)}A5.6 5.6 0 0 1 ${n(b[0] - 1)} ${n(b[1] - 7)}Z`, metal.d);
  }

  /* Traços próprios de cada lobo: {b: atrás, t: no tronco, f: na frente} */
  function wolfExtra(c, J, kind, col, pal) {
    const T = J.T, cx = J.cx, H = J.head, out = { b: "", t: "", a: "", f: "" }, met = { d: col.metal[0], m: col.metal[1], l: col.metal[2], o: darker(col.metal[0], 0.7), tex: "metal" };
    if (kind === "strap") out.t = shape(T.p([[0.04, -0.86], [0.04, -0.62], [0.82, 0.84], [0.82, 1.02], [0.72, 1.02]]), c.lin(["#6b4a36", "#33211a"]), "#120a07", 1.8) + [0.18, 0.36, 0.54].map((v) => { const p = T.q(v, -0.6 + v * 1.7); return `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="3" fill="${met.l}" stroke="${met.o}"/>`; }).join("");
    if (kind === "ghost") { out.b = c.glow(cx, 250, 190, "#bcd6ff", 0.28); out.t = [-1, 1].map((u) => line(T.s([[0.1, u * 0.2], [0.22, u * 0.6], [0.4, u * 0.5], [0.5, u * 0.16]], true) + T.s([[0.56, u * 0.7], [0.68, u * 0.4], [0.8, u * 0.6]], true), "#e8f0ff", 3, 'opacity=".62"')).join(""); }
    if (kind === "frost") {
      const ice = (x, y, h, r) => shape(`M${n(x)} ${n(y - h)}L${n(x + h * 0.24)} ${n(y - h * 0.3)}L${n(x + h * 0.16)} ${n(y + 4)}H${n(x - h * 0.16)}L${n(x - h * 0.24)} ${n(y - h * 0.3)}Z`, c.lin(["#f4fcff", "#8fd8f5", "#3c84ad"], "d"), "#1d4c68", 1.4).replace("<path", `<path transform="rotate(${r} ${n(x)} ${n(y)})"`);
      J.arms.forEach((A) => { const s = A.side, x = A.s[0], y = A.s[1]; out.f += ice(x + s * 22, y + 2, 40, s * 46) + ice(x + s * 4, y - 8, 46, s * 18) + ice(x + s * 30, y + 22, 30, s * 74) + ice(x - s * 14, y - 8, 30, -s * 6); });
    }
    if (kind === "eclipse") {
      const x = H.x, y = H.y - 4;
      out.b = c.glow(x, y, 122, "#ffb84a", 0.5) + `<circle cx="${x}" cy="${n(y)}" r="74" fill="#07060b" stroke="#ffcf73" stroke-width="3"/>` + Array.from({ length: 18 }, (_, i) => { const a = (i * Math.PI) / 9, r = i % 2 ? 90 : 101; return line(`M${n(x + Math.cos(a) * 80)} ${n(y + Math.sin(a) * 80)}L${n(x + Math.cos(a) * r)} ${n(y + Math.sin(a) * r)}`, "#ffd88a", 2.4, 'opacity=".75"'); }).join("");
      const p = T.q(0.5, 0); out.t = c.glow(p[0], p[1], 34, "#ffb84a", 0.6) + `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="13" fill="#0b090f" stroke="#ffcf73" stroke-width="2.6"/>` + line(`M${n(p[0] - 30)} ${n(p[1])}H${n(p[0] - 17)}M${n(p[0] + 17)} ${n(p[1])}H${n(p[0] + 30)}M${n(p[0])} ${n(p[1] + 17)}V${n(p[1] + 32)}`, "#ffcf73", 2.4);
    }
    if (kind === "stone") {
      const st = ["#4a4f57", "#83898f", "#c0c4c6"];
      J.arms.forEach((A) => { out.a += [0.12, 0.42, 0.7].map((t, i) => shape(A.F.p([[t, -0.7], [t - 0.06, 0.2], [t + 0.02, 1.24], [t + 0.24, 1.12], [t + 0.28, 0.1], [t + 0.2, -0.6]]), c.lin([st[2], st[1], st[0]], "d"), "#1d2024", 1.9) + line(A.F.p([[t + 0.06, 0.1], [t + 0.14, 0.5], [t + 0.1, 0.9]], true), "#2c3036", 1.3)).join(""); const s = A.side, x = A.s[0], y = A.s[1]; out.f += shape(poly([[x - s * 26, y - 22], [x - s * 4, y - 36], [x + s * 22, y - 24], [x + s * 32, y + 4], [x + s * 18, y + 18], [x - s * 6, y + 2]]), c.lin([st[2], st[1], st[0]], "d"), "#1d2024", 2.2) + line(poly([[x - s * 4, y - 34], [x + s * 4, y - 14], [x + s * 28, y - 2]], true) + poly([[x + s * 4, y - 14], [x - s * 8, y]], true), "#2c3036", 1.6) + fill(poly([[x - s * 4, y - 18], [x + s * 6, y - 23], [x + s * 5, y - 10], [x - s * 3, y - 6]]), "#7fa36c", 'opacity=".7"'); });
    }
    if (kind === "gold") {
      const g = c.lin(["#fff0b8", "#dba23b", "#7a4e12"], "d");
      J.arms.forEach((A) => (out.a += [[0.3, 0.42], [0.72, 0.9]].map((t) => shape(A.F.p([[t[0], -1.18], [t[0] + 0.02, 1.2], [t[1], 1.18], [t[1] - 0.02, -1.16]]), g, "#3b2405", 1.8)).join("") + shape(A.U.p([[0.5, -1.12], [0.52, 1.14], [0.64, 1.12], [0.62, -1.1]]), g, "#3b2405", 1.8)));
      out.f = [-1, 1].map((s) => `<circle cx="${n(H.x + s * 47 * H.s)}" cy="${n(H.y - 34 * H.s)}" r="6" fill="none" stroke="#e8b44c" stroke-width="2.8"/>`).join("");
      out.f += [0.4, 0.5].map((v, i) => { const d = T.s([[0.06, -0.62 - i * 0.08], [v - 0.06, -0.34], [v, 0], [v - 0.06, 0.34], [0.06, 0.62 + i * 0.08]], true); return line(d, "#3b2405", 6.4) + line(d, i ? "#c98c2e" : "#f7d47c", 3.6, 'stroke-dasharray="6 3"'); }).join("") + (() => { const p = T.q(0.5, 0); return `<circle cx="${n(p[0])}" cy="${n(p[1] + 9)}" r="10" fill="${g}" stroke="#3b2405" stroke-width="2"/>` + line(`M${n(p[0])} ${n(p[1] + 3)}V${n(p[1] + 15)}M${n(p[0] - 5)} ${n(p[1] + 7)}L${n(p[0] + 5)} ${n(p[1] + 11)}`, "#6b430c", 2); })();
    }
    if (kind === "iron") {
      const iron = c.lin(["#c4cad2", "#6b727c", "#2a2e35"], "d");
      const h = (x, y) => [H.x + x * H.s, H.y + y * H.s];
      out.f = shape(poly([h(-27, 30), h(-22, 50), h(-13, 68), h(0, 72), h(13, 68), h(22, 50), h(27, 30), h(18, 46), h(0, 58), h(-18, 46)]), iron, "#0e1013", 2) + [[-20, 48], [-9, 63], [9, 63], [20, 48]].map((p) => { const q = h(p[0], p[1]); return `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="2" fill="#e5e9ee"/>`; }).join("") + line(poly([h(-27, 32), h(-42, 6)], true) + poly([h(27, 32), h(42, 6)], true), "#4b3527", 4);
      J.arms.forEach((A) => (out.a += shape(A.F.p([[0.62, -1.24], [0.64, 1.26], [0.9, 1.26], [0.88, -1.24]]), iron, "#0e1013", 2)));
      const p = J.L.F.q(0.88, 1.1); out.a += [0, 1, 2, 3].map((i) => `<ellipse cx="${n(p[0] - i * 1.5)}" cy="${n(p[1] + 10 + i * 10)}" rx="${i % 2 ? 2.6 : 4.4}" ry="6" fill="none" stroke="#99a1ab" stroke-width="2.6"/>`).join("");
    }
    if (kind === "scars") out.t = [0, 1, 2].map((i) => { const a = T.q(0.24 + i * 0.05, -0.76 + i * 0.28), b = T.q(0.62 + i * 0.05, 0.02 + i * 0.28); const d = `M${n(a[0])} ${n(a[1])}Q${n((a[0] + b[0]) / 2 + 7)} ${n((a[1] + b[1]) / 2 - 8)} ${n(b[0])} ${n(b[1])}`; return line(d, "#3f0912", 7) + line(d, "#cf2f45", 3.6) + line(d, "#ff97a0", 1.2, 'opacity=".7"'); }).join("");
    if (kind === "storm") {
      const bolt = (pts) => { const d = poly(pts, true); return line(d, "#3f86ff", 7, 'opacity=".28"') + line(d, "#8ec6ff", 3) + line(d, "#f2faff", 1.2); };
      out.b = c.glow(cx, 230, 180, "#4f94ff", 0.26);
      J.arms.forEach((A) => (out.a += bolt([A.U.q(0.1, 0.5), A.U.q(0.36, -0.1), A.U.q(0.44, 0.4), A.U.q(0.86, -0.2)]) + bolt([A.F.q(0.1, 0.4), A.F.q(0.4, -0.2), A.F.q(0.5, 0.36), A.F.q(0.9, -0.1)])));
      out.t = bolt([T.q(0.24, -0.72), T.q(0.42, -0.34), T.q(0.46, -0.56), T.q(0.74, -0.1)]) + bolt([T.q(0.24, 0.72), T.q(0.42, 0.34), T.q(0.46, 0.56), T.q(0.74, 0.1)]);
    }
    return out;
  }

  /* ---------- marcas e acessórios ---------- */
  function markingArt(c, J, a, col) {
    if (!a.marking || a.marking === "none") return "";
    const w = J.kind === "wolf", T = J.T, H = J.head, s = H.s, k = a.marking;
    const f = w ? (x, y) => { const p = T.q(0.5, 0); return [p[0] + x * 1.4, p[1] + y * 1.4]; } : (x, y) => [H.x + x * s, H.y + y * s];
    const col1 = k === "silver brands" ? "#eef5fb" : k === "blood sigil" ? "#ff3f58" : k === "eclipse cracks" ? "#ffb347" : k === "claw marks" ? "#d14a5a" : col.accent[1];
    const st = (pts, width) => line(poly(pts.map((p) => f(p[0], p[1])), true), darker(col1, 0.65), width + 2.2, 'opacity=".7"') + line(poly(pts.map((p) => f(p[0], p[1])), true), col1, width);
    const head = !w ? 1 : 0;
    if (k === "moon sigil") { const p = f(0, head ? -24 : -4), r = head ? 6.5 : 17; return c.glow(p[0], p[1], r * 2.4, col1, 0.5) + fill(`M${n(p[0] + r * 0.3)} ${n(p[1] - r)}A${r} ${r} 0 1 0 ${n(p[0] + r * 0.3)} ${n(p[1] + r)}A${n(r * 0.8)} ${n(r * 0.8)} 0 1 1 ${n(p[0] + r * 0.3)} ${n(p[1] - r)}Z`, lighter(col1, 0.3)); }
    if (k === "blood sigil") return st([[0, -34], [-5, -26], [0, -19], [5, -26], [0, -34]], 1.6) + st([[0, -19], [0, -12]], 1.6) + fill(poly([f(13, 5), f(15.4, 12), f(13, 15.6), f(10.6, 12)]), col1);
    if (k === "claw marks") return w ? [-8, 0, 8].map((x) => st([[x - 9, -16], [x + 7, 18]], 3)).join("") : [0, 5, 10].map((x) => st([[7 + x * 0.9, -13], [3 + x * 1.1, 18]], 1.7)).join("");
    if (k === "ritual runes") return head ? st([[-19, 6], [-14, 10], [-19, 15], [-14, 20]], 1.5) + st([[19, 6], [14, 10], [19, 15], [14, 20]], 1.5) + st([[-5, -27], [0, -32], [5, -27], [0, -21], [-5, -27]], 1.4) : [-22, 0, 22].map((x) => st([[x, -14], [x + 6, -6], [x - 5, 2], [x + 4, 10]], 2.4)).join("") + st([[-28, 18], [28, 18]], 2);
    if (k === "eclipse cracks") return head ? st([[20, -20], [13, -14], [16, -8], [8, 6], [13, 12], [9, 22]], 1.6) + st([[13, 12], [20, 16]], 1.4) : st([[-3, -22], [5, -10], [-4, 0], [6, 12], [-2, 26]], 3) + st([[-4, 0], [-20, 6], [-26, 16]], 2.4) + st([[6, 12], [22, 8]], 2.4);
    if (k === "war paint") return head ? fill(poly([f(-24, -2), f(-4, 3), f(-6, 8), f(-23, 7)]) + poly([f(24, -2), f(4, 3), f(6, 8), f(23, 7)]), col.accent[0], 'opacity=".8"') : [-1, 1].map((u) => fill(poly([f(u * 5, -16), f(u * 32, -22), f(u * 27, -11), f(u * 5, -6)]) + poly([f(u * 5, 0), f(u * 28, -5), f(u * 22, 6), f(u * 5, 9)]), col1, 'opacity=".78"')).join("");
    if (k === "silver brands") return head ? st([[-9, -30], [0, -24], [9, -30]], 1.6) + st([[-20, 10], [-15, 17]], 1.6) + st([[20, 10], [15, 17]], 1.6) : st([[-26, -10], [0, 4], [26, -10]], 3) + st([[-20, 4], [0, 16], [20, 4]], 3) + st([[0, 16], [0, 30]], 3);
    const stars = head ? [[-18, 7], [-13, 13], [-17, 19], [16, -20], [19, -12], [14, 9], [18, 15]] : [[-28, -12], [-12, -2], [2, -14], [16, 2], [30, -8], [6, 18]];
    return line(poly(stars.slice(0, head ? 3 : 6).map((p) => f(p[0], p[1])), true), col1, 1, 'opacity=".6"') + stars.map((p, i) => { const q = f(p[0], p[1]); return `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="${n((w ? 2.6 : 1.3) + (i % 2) * 0.7)}" fill="${lighter(col1, 0.5)}"/>`; }).join("");
  }
  function accessoryArt(c, J, a, col) {
    const k = a.accessory, out = { b: "", f: "" };
    if (!k || k === "none") return out;
    const H = J.head, s = H.s, w = J.kind === "wolf", h = (x, y) => [H.x + x * s, H.y + y * s], m = col.metal, met = c.lin([m[2], m[1], m[0]], "d"), o = darker(m[0], 0.7), T = J.T;
    const chain = (v, wide, bead) => { const P0 = T.q(0, -wide), P1 = T.q(0, wide), mid = T.q(v, 0); return line(`M${G.P(P0)}Q${n(mid[0])} ${n(mid[1] * 2 - P0[1])} ${G.P(P1)}`, o, bead + 1.6) + line(`M${G.P(P0)}Q${n(mid[0])} ${n(mid[1] * 2 - P0[1])} ${G.P(P1)}`, m[2], bead, 'stroke-dasharray="3 3.4"'); };
    const along = (v, wide, t) => { const A = T.q(0, -wide), B = T.q(0, wide), M = T.q(v, 0), my = M[1] * 2 - A[1]; return [A[0] * (1 - t) * (1 - t) + 2 * M[0] * t * (1 - t) + B[0] * t * t, A[1] * (1 - t) * (1 - t) + 2 * my * t * (1 - t) + B[1] * t * t]; };
    if (k === "silver ear cuffs") out.f = [-1, 1].map((d) => line(poly([h(d * 33, -15), h(d * 38, -10)], true) + poly([h(d * 31, -8), h(d * 36, -3)], true), m[2], 3)).join("");
    if (k === "blood crystal earrings") out.f = [-1, 1].map((d) => line(poly([h(d * 28, 9), h(d * 28, 17)], true), m[2], 1.4) + shape(poly([h(d * 28, 16), h(d * 28 + 4, 24), h(d * 28, 36), h(d * 28 - 4, 24)]), c.lin(["#ffc1c9", "#e21f3f", "#6b0418"]), "#33030d", 1.2)).join("");
    if (k === "ritual veil") out.f = shape(smooth([h(-24, 4), h(0, 10), h(24, 4), h(27, 34), h(12, 50), h(0, 58), h(-12, 50), h(-27, 34)]), c.lin([col.accent[1] + "@0.5", col.accent[0] + "@0.72"]), col.accent[1], 1.2) + line(smooth([h(-24, 4), h(0, 10), h(24, 4)], true), m[2], 2) + [-14, 0, 14].map((x) => { const p = h(x, 9 - Math.abs(x) * 0.18); return `<circle cx="${n(p[0])}" cy="${n(p[1] + 2)}" r="2" fill="${m[2]}"/>`; }).join("");
    if (k === "raven feather") { const p = w ? h(40, -30) : h(22, -24); out[w ? "f" : "b"] = [[18, 0], [40, 1], [-4, 2]].map((r) => `<g transform="translate(${n(p[0])} ${n(p[1])}) rotate(${r[0]}) scale(${w ? 1.25 : 1})">` + shape("M0 6Q-9 -18 -2 -52Q10 -26 6 4Z", c.lin(["#4a5570", "#1a1e2b", "#0b0d14"], "h"), "#05060a", 1.4) + line("M2 4Q0 -20 -1 -46M1 -10L6 -15M0 -20L6 -26M0 -12L-5 -20", "#7f8cab", 1, 'opacity=".7"') + "</g>").join(""); }
    if (k === "chain halo") { const p = h(0, w ? -20 : -14), r = w ? 86 : 56; out.b = c.glow(p[0], p[1], r * 1.4, col.accent[1], 0.24) + `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="${r}" fill="none" stroke="${o}" stroke-width="7"/><circle cx="${n(p[0])}" cy="${n(p[1])}" r="${r}" fill="none" stroke="${m[2]}" stroke-width="3.6" stroke-dasharray="9 5"/>` + Array.from({ length: 9 }, (_, i) => { const g = Math.PI + (i * Math.PI) / 8, x = p[0] + Math.cos(g) * (r + 2), y = p[1] + Math.sin(g) * (r + 2); return shape(`M0 -13L4 0L0 5L-4 0Z`, met, o, 1.2).replace("<path", `<path transform="translate(${n(x)} ${n(y)}) rotate(${n((g * 180) / Math.PI + 90)})"`); }).join(""); }
    if (k === "reliquary brooch") { const p = T.q(0.08, -0.52); out.f = c.glow(p[0], p[1], 20, col.accent[1], 0.5) + `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="10" fill="${met}" stroke="${o}" stroke-width="1.8"/><circle cx="${n(p[0])}" cy="${n(p[1])}" r="5.4" fill="${c.rad([lighter(col.accent[1], 0.6), col.accent[1], col.accent[0]])}" stroke="${o}"/>` + line(`M${n(p[0])} ${n(p[1] + 10)}V${n(p[1] + 26)}M${n(p[0] - 5)} ${n(p[1] + 9)}V${n(p[1] + 19)}M${n(p[0] + 5)} ${n(p[1] + 9)}V${n(p[1] + 19)}`, m[2], 1.7); }
    if (k === "thorn crown") { const y = w ? -34 : -27, R = w ? 34 : 26; out.f = line(smooth([h(-R, y + 8), h(-R * 0.5, y + 1), h(0, y + 5), h(R * 0.5, y), h(R, y + 8)], true), "#1c1210", 6) + line(smooth([h(-R, y + 5), h(-R * 0.45, y + 6), h(0, y), h(R * 0.45, y + 6), h(R, y + 5)], true), "#6d4a36", 3.4) + [-0.95, -0.6, -0.25, 0.1, 0.45, 0.8].map((t, i) => shape(poly([h(R * t - 2.6, y + 4), h(R * t + (i % 2 ? 5 : -4), y - 11), h(R * t + 2.6, y + 3)]), "#8d6248", "#1c1210", 1.1)).join(""); }
    if (k === "trophy fangs") out.f = chain(0.3, 0.6, 2.4) + [0.2, 0.32, 0.44, 0.56, 0.68, 0.8].map((t, i) => { const p = along(0.3, 0.6, t), z = i % 2 ? 24 : 17; return shape(`M${n(p[0] - 4)} ${n(p[1] - 1)}Q${n(p[0] - 3)} ${n(p[1] + z * 0.6)} ${n(p[0] + 2)} ${n(p[1] + z)}Q${n(p[0] + 5)} ${n(p[1] + z * 0.4)} ${n(p[0] + 4)} ${n(p[1] - 1)}Z`, c.lin(["#cfbf9b", "#fffaf0"]), "#4a3c28", 1.2); }).join("");
    if (k === "moonstone torque") { const p = along(0.13, 0.5, 0.5), A = T.q(0, -0.5), B = T.q(0, 0.5), M = T.q(0.13, 0), d = `M${G.P(A)}Q${n(M[0])} ${n(M[1] * 2 - A[1])} ${G.P(B)}`; out.f = line(d, o, 11) + line(d, m[1], 8) + line(d, m[2], 2.4) + c.glow(p[0], p[1] + 6, 26, "#a9c8ff", 0.6) + `<circle cx="${n(p[0])}" cy="${n(p[1] + 5)}" r="9" fill="${c.rad(["#ffffff", "#bcd4ff", "#5d7fc0"], 0.35, 0.3, 0.8)}" stroke="${o}" stroke-width="2"/>`; }
    if (k === "bone charms") out.f = chain(0.24, 0.66, 2) + [0.22, 0.38, 0.62, 0.78].map((t, i) => { const p = along(0.24, 0.66, t); return `<g transform="translate(${n(p[0])} ${n(p[1] + 4)}) rotate(${i % 2 ? 8 : -8})">` + shape("M-2.4 2Q-6 0 -4 -4Q0 -5 0 -2Q0 -5 4 -4Q6 0 2.4 2V16Q6 18 4 22Q0 23 0 20Q0 23 -4 22Q-6 18 -2.4 16Z", c.lin(["#fff7e2", "#cdbb94"]), "#4a3c28", 1.1) + "</g>"; }).join("") + (() => { const p = along(0.24, 0.66, 0.5); return `<g transform="translate(${n(p[0])} ${n(p[1] + 10)})">` + shape("M-9 -6Q-9 -14 0 -14Q9 -14 9 -6Q9 0 5 2V7H-5V2Q-9 0 -9 -6Z", c.lin(["#fff7e2", "#cdbb94"]), "#4a3c28", 1.3) + fill("M-6 -6h4v4h-4zM2 -6h4v4h-4zM-1 -1h2v3h-2z", "#2a2118") + "</g>"; })();
    return out;
  }

  /* Detalhes próprios de cada vampiro. */
  function vampExtra(c, J, kind, col) {
    const H = J.head, h = (x, y) => [H.x + x * H.s, H.y + y * H.s], m = col.metal, met = c.lin([m[2], m[1], m[0]], "d"), o = darker(m[0], 0.7), out = { b: "", f: "" }, red = c.lin(["#ffb1bb", "#e3203f", "#6d0619"]);
    if (kind === "moonpin") { const p = J.T.q(0.06, 0.6); out.f = fill(`M${n(p[0] + 2)} ${n(p[1] - 9)}A9 9 0 1 0 ${n(p[0] + 8)} ${n(p[1] + 5)}A7.4 7.4 0 0 1 ${n(p[0] + 2)} ${n(p[1] - 9)}Z`, red) + line(`M${n(p[0] - 7)} ${n(p[1])}`, o, 1); }
    if (kind === "veil") { out.b = shape(smooth([h(-12, -46), h(12, -46), h(36, -20), h(46, 40), h(58, 104), h(30, 116), h(-30, 116), h(-58, 104), h(-46, 40), h(-36, -20)]), c.lin([col.accent[1] + "@0.85", col.accent[0] + "@0.8", darker(col.accent[0], 0.5) + "@0.7"]), darker(col.accent[0], 0.6), 1.8); out.f = line(smooth([h(-26, -20), h(-14, -31), h(0, -34), h(14, -31), h(26, -20)], true), o, 5) + line(smooth([h(-26, -20), h(-14, -31), h(0, -34), h(14, -31), h(26, -20)], true), m[2], 3) + shape(poly([h(0, -40), h(4, -32), h(0, -24), h(-4, -32)]), red, o, 1.3); }
    if (kind === "halo") { const p = h(0, -12); out.b = c.glow(p[0], p[1], 92, "#ff2846", 0.42) + `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="54" fill="none" stroke="#4d0613" stroke-width="10"/><circle cx="${n(p[0])}" cy="${n(p[1])}" r="54" fill="none" stroke="#e72a48" stroke-width="5.5"/><circle cx="${n(p[0])}" cy="${n(p[1])}" r="56" fill="none" stroke="#ff9aa8" stroke-width="1.4"/>` + [0.62, 1.05, 2.2, 2.6].map((a, i) => { const x = p[0] + Math.cos(a) * 54, y = p[1] + Math.sin(a) * 54; return fill(`M${n(x - 3)} ${n(y)}Q${n(x)} ${n(y + 22 + i * 5)} ${n(x + 3)} ${n(y)}Z`, "#c51934"); }).join("") + [-1.2, -0.75, -Math.PI / 2, -1.95, -2.4].map((a) => line(`M${n(p[0] + Math.cos(a) * 60)} ${n(p[1] + Math.sin(a) * 60)}L${n(p[0] + Math.cos(a) * 74)} ${n(p[1] + Math.sin(a) * 74)}`, "#ff5a70", 3)).join(""); }
    if (kind === "circlet") out.f = line(smooth([h(-25, -16), h(-12, -24), h(0, -21), h(12, -24), h(25, -16)], true), o, 5) + line(smooth([h(-25, -16), h(-12, -24), h(0, -21), h(12, -24), h(25, -16)], true), m[1], 3) + shape(poly([h(0, -31), h(4.4, -22), h(0, -13), h(-4.4, -22)]), red, m[2], 1.3);
    if (kind === "tiara") out.f = shape(poly([h(-22, -28), h(-15, -38), h(-9, -34), h(0, -50), h(9, -34), h(15, -38), h(22, -28), h(0, -33)]), met, o, 1.5) + `<circle cx="${n(h(0, -40)[0])}" cy="${n(h(0, -39)[1])}" r="3.2" fill="#dfeaff" stroke="${o}"/>`;
    if (kind === "choker") { const y = J.neck.y - 2, x = J.cx; out.f = line(`M${n(x - 9)} ${n(y - 4)}Q${x} ${n(y + 3)} ${n(x + 9)} ${n(y - 4)}`, "#120a10", 6) + shape(poly([[x, y - 3], [x + 4.4, y + 4], [x, y + 13], [x - 4.4, y + 4]]), red, m[2], 1.3); }
    if (kind === "halfmask") out.f = shape(smooth([h(-24, 5), h(0, 9), h(24, 5), h(21, 20), h(11, 33), h(0, 39), h(-11, 33), h(-21, 20)]), c.lin(["#3a3843", "#17161d", "#0a0a0e"]), "#040406", 1.6) + line(poly([h(0, 9), h(0, 38)], true) + poly([h(-14, 18), h(-5, 22)], true) + poly([h(14, 18), h(5, 22)], true) + poly([h(-12, 25), h(-5, 28)], true) + poly([h(12, 25), h(5, 28)], true), m[1], 1.3);
    return out;
  }

  /* ---------- figura completa ---------- */
  function figure(c, faction, a, equipment, size) {
    const P0 = presetById[a.portrait], arm = window.WB_ARMORY, eq = equipment || {}, bust = size === "bust";
    const col = { metal: metalColors[a.metal], accent: accentColors[a.accent], shirt: "#d8cfca" };
    col.coat = mix(col.accent[0], "#101017", 0.72);
    const eye = eyeColors[a.eyes], glow = { dormant: 0, gleaming: 0.6, radiant: 1.2, eclipse: 2 }[a.eyeGlow] || 0;
    const hair = hairColors[a.hairColor].slice(), wolfy = P0.faction === "moonborn";
    const build = Object.assign({ fem: P0.fem }, P0.build);
    const w1 = !bust && eq.weapon && arm, w2 = !bust && eq.secondary && arm;
    if (w1) build.poseR = "hold";
    if (w2) build.poseL = "hold";
    const J = wolfy ? G.wolf(build) : G.human(build);
    const gear = arm ? arm.wear(c, J, eq) : {};
    const g = (k) => gear[k] || "";
    const acc = accessoryArt(c, J, a, col), mark = markingArt(c, J, a, col);
    const hideHair = gear.coversHair, o = [];

    if (wolfy) {
      const f = furColors[a.skin], pal = [f[0], f[1], f[2]]; pal.o = darker(f[0], 0.62);
      const claw = ["#3d3222", "#a8966f", "#fbf2dc"], sd = a.portrait, X = wolfExtra(c, J, P0.extra, col, pal);
      const hm = [hair[0], mix(hair[1], pal[1], 0.25), hair[2]];
      o.push(X.b, acc.b, g("back"), G.wolfTail(c, J, pal, sd));
      o.push(J.legs.map((L) => G.wolfLeg(c, L, pal, sd + L.side)).join(""), g("legs"), J.legs.map((L) => G.paw(c, L, pal, claw)).join(""), g("feet"));
      o.push(G.mane(J.cx, J.neck.y + 2, J.T.hw(180) * 0.98, 52, 22, 0.3, c.lin([hm[1], hm[0]]), pal.o, sd + "m0"));
      o.push(G.wolfTorso(c, J, pal, sd), X.t, mark, gear.hidesLoin ? "" : loincloth(c, J, col), g("torso"));
      o.push(J.arms.map((A) => G.wolfArm(c, A, pal, sd + A.side)).join(""), X.a, g("arms"));
      J.arms.forEach((A) => {
        const held = A.side > 0 ? w1 : w2, gl = gear.glove;
        o.push(gl ? "" : G.wolfHand(c, J, A, pal, claw, held));
        if (gl) o.push(gl(A, held, "palm"));
        if (held) o.push(arm.held(c, J, A, A.side > 0 ? eq.weapon : eq.secondary));
        if (held) o.push(gl ? gl(A, held, "fingers") : G.gripFingers(c, J, A, Object.assign([pal[0], mix(pal[0], pal[1], 0.7), pal[1]], { o: pal.o }), claw));
      });
      o.push(G.mane(J.cx, J.neck.y - 12, 62 * J.head.s, 46, 20, 0.34, c.lin([hm[2], hm[1], hm[0]]), pal.o, sd + "m1"));
      o.push(X.f && P0.extra !== "iron" && P0.extra !== "gold" && !g("shoulders") ? X.f : "", g("shoulders"), g("neck"));
      o.push(G.mane(J.head.x, J.head.y + 6, 47 * J.head.s, 48 * J.head.s, 19, 0.32, c.lin([hm[1], hm[0]]), pal.o, sd + "m2"));
      o.push(g("headBack"), G.wolfHead(c, J, pal, hm, Object.assign({ eye, glow, seed: sd }, P0.head)), P0.extra === "iron" || P0.extra === "gold" ? X.f : "", acc.f, g("head"));
    } else {
      const s0 = skinColors[a.skin], skin = [s0[0], s0[1], s0[2]]; skin.o = darker(s0[0], 0.66);
      const dress = outfit(c, J, P0.outfit, col), X = vampExtra(c, J, P0.extra, col);
      const oc = G.cloth(mix(col.accent[0], "#0c0b12", 0.78)), inn = G.cloth(col.accent[0]);
      const cp = gear.cape || G.cape(c, J, P0.cape, oc, inn, col.metal[1]);
      o.push(X.b, acc.b, g("back"), cp.b, hideHair ? "" : `<g transform="translate(${n(J.head.x)} ${n(J.head.y)}) scale(${J.head.s})">${G.hairDraw(c, P0.hair, "b", hair)}</g>`, g("headBack"));
      o.push(gear.hidesLegs ? "" : dress.legs, g("legs"), g("feet"));
      o.push(gear.hidesTorso ? "" : dress.torso, gear.hidesSkirt || (eq.legs && arm) ? "" : dress.skirt, g("torso"));
      o.push(gear.sleeves || dress.arms, g("arms"));
      J.arms.forEach((A) => {
        const held = A.side > 0 ? w1 : w2, gl = gear.glove;
        o.push(gl ? gl(A, held, "palm") : G.hand(c, J, A, skin, held));
        if (held) o.push(arm.held(c, J, A, A.side > 0 ? eq.weapon : eq.secondary), gl ? gl(A, held, "fingers") : G.gripFingers(c, J, A, Object.assign([skin[0], skin[1], skin[2]], { o: skin.o })));
      });
      o.push(G.neck(c, J, skin), gear.hidesCollar ? "" : dress.neck, cp.f, g("shoulders"), g("neck"));
      const beard = P0.beard ? G.BEARDS[P0.beard](hair) : "";
      o.push(`<g transform="translate(${n(J.head.x)} ${n(J.head.y)}) scale(${J.head.s})">${G.face(c, J, skin, Object.assign({ eye, glow, brow: darker(hair[0], 0.2), beard }, P0.face))}</g>`);
      o.push(mark, hideHair ? "" : `<g transform="translate(${n(J.head.x)} ${n(J.head.y)}) scale(${J.head.s})">${G.hairDraw(c, P0.hair, "f", hair)}</g>`, gear.head ? "" : X.f, gear.head && P0.extra !== "tiara" && P0.extra !== "circlet" && P0.extra !== "veil" && P0.extra !== "halfmask" ? X.f : "", acc.f, g("head"));
    }
    o.push(g("front"));
    return { J, body: o.join("") };
  }

  /* Contorno de luz da lua (ou de sangue) calculado sobre a silhueta pronta. */
  function rimFilter(id, color) {
    return `<filter id="${id}" x="-12%" y="-6%" width="124%" height="112%" color-interpolation-filters="sRGB"><feOffset in="SourceAlpha" dx="3.2" dy="2.6" result="o"/><feComposite in="SourceAlpha" in2="o" operator="out" result="e"/><feGaussianBlur in="e" stdDeviation=".7" result="b"/><feFlood flood-color="${color}" flood-opacity=".8"/><feComposite in2="b" operator="in" result="r"/><feComposite in="r" in2="SourceAlpha" operator="in" result="k"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="k"/></feMerge></filter>`;
  }

  const VIEW = { full: "-16 -14 432 606", battle: "-30 -6 460 596", mini: "118 30 164 164", avatar: "112 26 176 176", bust: "92 22 216 324", thumb: "104 28 192 192" };
  const VIEW_WOLF = { mini: "104 18 192 192", avatar: "98 14 204 204", bust: "66 16 268 402", thumb: "88 10 224 224" };

  function render(entity, size) {
    size = VIEW[size] ? size : "full";
    entity = entity || {};
    const faction = bloodline(entity.faction), a = normalizeAppearance(entity.appearance, faction);
    const equipment = entity.equipment || (entity.player && entity.player.equipment) || {};
    const c = new G.Ctx(), fig = figure(c, faction, a, equipment, size), rim = size === "full" || size === "battle" || size === "bust";
    const tone = faction === "moonborn" ? "#cfe2ff" : "#ffb4b0", view = (faction === "moonborn" && VIEW_WOLF[size]) || VIEW[size];
    const label = (entity.name ? entity.name + " — " : "") + describe({ faction, appearance: a });
    const shadow = size === "full" ? `<ellipse cx="200" cy="570" rx="122" ry="13" fill="#000" opacity=".5"/>` : "";
    const svg = `<svg class="ne-figure" viewBox="${view}" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><defs>${c.defs}${rim ? rimFilter(c.id + "rim", tone) : ""}</defs>${shadow}<g class="wb-character-core"${rim ? ` filter="url(#${c.id}rim)"` : ""}>${fig.body}</g></svg>`;
    const back = size === "battle" ? "" : G.stage(a.background, faction, accentColors[a.accent][1]);
    return `<span class="portrait-svg wb-character-portrait ne-portrait ne-${size} wb-faction-${faction}" role="img" aria-label="${esc(label)}">${back}<span class="wb-preset-canvas">${svg}</span></span>`;
  }

  const thumbCache = {};
  function renderThumb(presetId, faction) {
    if (!presetById[presetId]) return "";
    if (thumbCache[presetId]) return G.fresh(thumbCache[presetId]);
    return (thumbCache[presetId] = render({ faction, appearance: Object.assign(defaultAppearance(faction), { portrait: presetId, accessory: "none" }) }, "thumb"));
  }

  function describe(entity) {
    const faction = bloodline(entity.faction), a = normalizeAppearance(entity.appearance, faction);
    const say = (v) => PT.label(v).toLowerCase();
    const parts = [presetLabel(a.portrait), "olhos: " + say(a.eyes), "metal: " + say(a.metal)];
    if (a.marking !== "none") parts.push("marca: " + say(a.marking));
    if (a.accessory !== "none") parts.push("acessório: " + say(a.accessory));
    return parts.join(" • ");
  }

  function swatchStyle(source, value, faction) {
    const key = lower(value), ramp = (p) => `linear-gradient(135deg, ${p[2] || p[1]} 0%, ${p[1]} 50%, ${p[0]} 100%)`;
    if (source === "skin") return ramp((faction === "moonborn" ? furColors : skinColors)[key] || skinColors.ash);
    if (source === "hairColor" && hairColors[key]) return ramp(hairColors[key]);
    if (source === "eyes" && eyeColors[key]) return `radial-gradient(circle at 38% 35%, #ffffff 0%, ${eyeColors[key]} 46%, ${darker(eyeColors[key], 0.48)} 100%)`;
    if (source === "metals" && metalColors[key]) return ramp(metalColors[key]);
    if (source === "accents" && accentColors[key]) return `linear-gradient(135deg, ${accentColors[key][1]} 0%, ${accentColors[key][0]} 100%)`;
    return "linear-gradient(135deg, #666, #222)";
  }

  D.appearance = appearance;
  const createOpponent = D.generateOpponent;
  D.generateOpponent = function (player) {
    const rival = createOpponent(player);
    rival.appearance = randomAppearance(rival.faction);
    rival.equipment = window.WB_ARMORY ? window.WB_ARMORY.outfitFor(rival.faction, rival.level) : {};
    return rival;
  };

  window.WB_CHARACTER_ART = {
    options: appearance, optionsFor, normalizeAppearance, randomAppearance, defaultAppearance, render, renderThumb, swatchStyle, describe, presetOptions, presetLabel, rarityColors, rimFilter,
    palettes: { skinColors, furColors, eyeColors, hairColors, accentColors, metalColors },
    outfit,
    itemIcon: (item) => (window.WB_ARMORY ? window.WB_ARMORY.icon(item) : ""),
  };
})();
