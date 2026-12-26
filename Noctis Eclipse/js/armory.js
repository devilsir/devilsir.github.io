/* NOCTIS ECLIPSE — Arsenal: materiais, formatos e conjuntos.
   Cada peça tem um só desenho, usado tanto no ícone quanto vestido no corpo. */
(function () {
  "use strict";

  const D = window.WB_DATA, G = window.WB_RIG;
  const { n, mix, darker, lighter, fill, line, shape, poly, smooth, P } = G;
  const lower = (v) => String(v == null ? "" : v).toLowerCase();
  const plain = (v) => lower(v).normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  /* ---------- 20 materiais (um por família de nome) ---------- */
  const mat = (id, key, set, tex, d, m, l, e, g, glow, b2, b4, b6) => ({ id, key, set, tex, d, m, l, e, g, glow, o: darker(d, 0.6), bonus: { 2: b2, 4: b4, 6: b6 } });
  const MATERIALS = [
    mat("cinzas", "das cinzas", "Regalia das Cinzas", "metal", "#26272c", "#5f626a", "#b3b6bd", "#8d929b", "#ff8442", 0, { burnProc: 0.05 }, { damageMult: 0.04 }, { burnProc: 0.12, critDamage: 0.12 }),
    mat("blackthorn", "de blackthorn", "Espinhos de Blackthorn", "leather", "#171d15", "#3d4a34", "#82935f", "#6d5636", "#9be06c", 0, { regenFlat: 1 }, { armorMult: 0.05 }, { regenFlat: 3, blockChance: 0.04 }),
    mat("vidro", "de vidro de sangue", "Vitral de Sangue", "glass", "#3a0611", "#a5162e", "#ff97a2", "#ffc3c8", "#ff3b57", 1, { lifesteal: 0.02 }, { critChance: 0.03 }, { lifesteal: 0.05, damageMult: 0.04 }),
    mat("ossos", "dos ossos", "Ossário do Uivo", "bone", "#6b5b41", "#b9a883", "#f6edd4", "#8a7753", "#ff5b4a", 0, { maxHealthFlat: 20 }, { armorMult: 0.05 }, { healthMult: 0.08, blockChance: 0.03 }),
    mat("brasa", "de brasa", "Armadura de Brasa", "metal", "#2a130d", "#84391c", "#ffab5e", "#e57a30", "#ffbf4d", 1, { burnProc: 0.05 }, { critDamage: 0.1 }, { burnProc: 0.14, damageMult: 0.05 }),
    mat("carmesim", "carmesim", "Corte Carmesim", "metal", "#360812", "#901d31", "#ee7b88", "#e0ab4e", "#ff5b73", 0, { lifesteal: 0.02 }, { damageMult: 0.04 }, { lifesteal: 0.04, critDamage: 0.12 }),
    mat("pavor", "do pavor", "Vestes do Pavor", "leather", "#150f1f", "#3d2f55", "#8c77b4", "#6d5a8c", "#c091ff", 0, { initiative: 4 }, { evasion: 0.03 }, { weaknessBonus: 0.12, critChance: 0.03 }),
    mat("eclipse", "do eclipse", "Panóplia do Eclipse", "metal", "#0b0a10", "#2c2937", "#837b98", "#ecbd5e", "#ffd377", 1, { damageMult: 0.03 }, { healthMult: 0.04, armorMult: 0.03 }, { damageMult: 0.06, critChance: 0.04 }),
    mat("feral", "feral", "Couro da Matilha", "leather", "#2a1b11", "#6e4c30", "#c49767", "#9a764c", "#f3e6c6", 0, { critDamage: 0.08 }, { initiative: 6 }, { damageMult: 0.05, critDamage: 0.14 }),
    mat("sepulcral", "sepulcral", "Guarda Sepulcral", "stone", "#1c2426", "#506363", "#a9c1b8", "#74918a", "#8ff5d2", 0, { blockChance: 0.02 }, { armorMult: 0.06 }, { armorMult: 0.08, regenFlat: 3 }),
    mat("vazio", "do vazio", "Relíquias do Vazio", "metal", "#08060f", "#241b3d", "#6c55aa", "#8465df", "#b07aff", 1, { evasion: 0.02 }, { damageMult: 0.04 }, { weaknessBonus: 0.15, damageMult: 0.04 }),
    mat("ferro", "de ferro", "Legião de Ferro", "metal", "#22252a", "#59606a", "#b5bdc7", "#7f8892", "#d6dfe9", 0, { armorMult: 0.03 }, { maxHealthFlat: 40 }, { armorMult: 0.1, blockChance: 0.04 }),
    mat("luar", "ao luar", "Vigília do Luar", "metal", "#1a2740", "#5478a6", "#dceaff", "#eaf3ff", "#a3cdff", 1, { critChance: 0.02 }, { regenFlat: 2 }, { critChance: 0.05, healthMult: 0.05 }),
    mat("noite", "da noite", "Manto da Noite", "cloth", "#0c111f", "#253253", "#6680b8", "#93a8d6", "#88a9ff", 0, { evasion: 0.02 }, { initiative: 6 }, { evasion: 0.05, critChance: 0.03 }),
    mat("obsidiana", "de obsidiana", "Fio de Obsidiana", "glass", "#07070b", "#2a2a38", "#a4a4c4", "#8080a6", "#d2d2ff", 0, { critDamage: 0.08 }, { critChance: 0.03 }, { critDamage: 0.22, damageMult: 0.03 }),
    mat("nevoa", "da nevoa palida", "Peregrinos da Névoa", "cloth", "#38434d", "#8a9ba8", "#edf5f9", "#ffffff", "#d6f3ff", 0, { evasion: 0.02 }, { regenFlat: 2 }, { evasion: 0.05, regenFlat: 3 }),
    mat("fenda", "da fenda", "Fragmentos da Fenda", "metal", "#1c0823", "#632075", "#dc79ec", "#f5abff", "#ff63e4", 1, { weaknessBonus: 0.06 }, { critChance: 0.03 }, { weaknessBonus: 0.16, critDamage: 0.12 }),
    mat("runas", "com runas", "Selo das Runas", "metal", "#19272b", "#40646c", "#a6dada", "#d0ab60", "#62f7e6", 1, { armorMult: 0.03 }, { damageMult: 0.04 }, { armorMult: 0.06, damageMult: 0.05 }),
    mat("sombras", "das sombras", "Lâminas das Sombras", "cloth", "#07080c", "#1d1f2a", "#545a72", "#3e4358", "#9aa1c6", 0, { initiative: 4 }, { critChance: 0.03 }, { evasion: 0.05, critDamage: 0.12 }),
    mat("prata", "de prata", "Ordem de Prata", "metal", "#46505b", "#9caab8", "#fbfeff", "#ffffff", "#b0dcff", 0, { maxHealthFlat: 20 }, { weaknessBonus: 0.08 }, { damageMult: 0.05, weaknessBonus: 0.12 }),
  ];
  const RANK = { common: 0, uncommon: 1, rare: 2, epic: 3, legendary: 4, mythic: 5, cursed: 5 };
  const TRIM = { legendary: "#ffcf6b", mythic: "#ff93a4", cursed: "#b57af0" };

  const NOUNS = {
    weapon: ["garra", "presa", "lamina", "cutelo", "sabre", "machado", "foice", "lanca", "martelo", "espadao"],
    secondary: ["gancho", "adaga", "talisma", "pistola", "foco", "escudo", "lanterna", "grimorio", "besta"],
    head: ["coroa", "capuz", "elmo", "mascara", "viseira", "chapeu", "diadema", "chifres"],
    chest: ["arreio", "casaco", "carapaca", "vestimenta", "couraca"],
    hands: ["manoplas de guerra", "manoplas", "faixas", "garras", "luvas"],
    legs: ["calcas de malha", "grevas", "calcas", "perneiras", "ataduras"],
    feet: ["botas", "solados", "escarpes", "passos", "patas"],
    amulet: ["medalhao", "amuleto", "corrente", "torques", "rosario"],
    ring1: ["anel", "sinete", "argola", "selo", "espiral"],
    relic: ["idolo", "calice", "totem", "coracao", "fragmento", "olho", "cranio"],
  };
  NOUNS.ring2 = NOUNS.ring1;

  const templates = {};
  D.itemTemplates.forEach((t) => (templates[t.templateId] = t));
  function materialOf(item) {
    const t = templates[item.templateId], name = plain((t && t.name) || item.name);
    let best = null, at = 999;
    MATERIALS.forEach((m) => { const i = name.search(new RegExp("(^|\\s)" + (m.id === "feral" ? "ferais|feral" : m.id === "sepulcral" ? "sepulcrais|sepulcral" : m.key) + "(\\s|$)")); if (i >= 0 && i < at) { at = i; best = m; } });
    return best || MATERIALS[11];
  }
  function designOf(item) {
    const list = NOUNS[item.slot] || [], t = templates[item.templateId], name = plain((t && t.name) || item.name);
    return list.find((x) => name.startsWith(x)) || list[0];
  }
  function look(item) {
    const m = Object.assign({}, materialOf(item)), r = RANK[item.rarity] || 0;
    m.tr = TRIM[item.rarity] || (r >= 2 ? lighter(m.e, 0.2) : m.e);
    m.hot = m.glow || r >= 3;
    if (r === 0) { m.l = mix(m.l, m.m, 0.4); m.tr = mix(m.e, m.m, 0.5); }
    return { m, r, k: designOf(item), rarity: item.rarity, up: item.upgrade || 0, cursed: item.rarity === "cursed" };
  }

  /* ---------- peças básicas ---------- */
  const LEATHER = { tex: "leather", d: "#22150f", m: "#553828", l: "#9a7050", o: "#0f0805", e: "#8a6546", tr: "#8a6546", g: "#f0c27a" };
  const DARK = { tex: "metal", d: "#121319", m: "#2a2d37", l: "#565c6b", o: "#050609", e: "#454b5a", tr: "#454b5a", g: "#9fb4d8" };
  const plate = (c, d, m, w) => shape(d, c.mat(m), m.o, w || 3.4) + line(d, m.tr || m.e, 1.3);
  const soft = (c, d, m, w) => shape(d, c.mat(m), m.o, w || 2);
  function gem(c, x, y, r, m, tall) {
    const h = r * (tall || 1.35);
    return (m.hot ? c.glow(x, y, r * 3, m.g, 0.6) : "") + shape(`M${n(x)} ${n(y - h)}L${n(x + r)} ${n(y)}L${n(x)} ${n(y + h)}L${n(x - r)} ${n(y)}Z`, c.lin([lighter(m.g, 0.65), m.g, darker(m.g, 0.45)]), m.tr || m.e, Math.max(0.9, r * 0.26)) + fill(`M${n(x)} ${n(y - h * 0.8)}L${n(x - r * 0.62)} ${n(y)}L${n(x)} ${n(y - h * 0.1)}Z`, "#fff", 'opacity=".5"');
  }
  const stud = (x, y, r, m) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${m.l}" stroke="${m.o}" stroke-width="${n(r * 0.42)}"/>`;
  const runes = (c, pts, m, w) => (m.hot ? line(pts, m.g, (w || 1.8) * 2.6, 'opacity=".28"') : "") + line(pts, m.hot ? lighter(m.g, 0.35) : m.tr, w || 1.8);

  /* ---------- ombreiras ---------- */
  function pauldron(c, J, A, m, r, kind) {
    const s = A.side, R = A.U.w(0) * (J.kind === "wolf" ? 1.62 : 1.95), x0 = A.s[0] + s * R * 0.12, y0 = A.s[1] - R * 0.12, q = (x, y) => [x0 + s * x * R, y0 + y * R];
    let o = "";
    if (kind === "fur") return G.mane(q(0.1, 0)[0], q(0, 0.02)[1], R * 0.98, R * 0.6, 13, 0.4, c.lin([m.l, m.m, m.d]), m.o, "p" + s);
    if (kind === "cloth") return soft(c, smooth([q(-1.05, -0.36), q(0, -0.72), q(1.02, -0.2), q(1.3, 0.7), q(0.5, 0.98), q(-0.6, 0.62)]), m) + line(smooth([q(1.3, 0.68), q(0.5, 0.96), q(-0.6, 0.6)], true), m.tr, 2.2) + line(smooth([q(0.1, -0.6), q(0.5, 0.1), q(0.5, 0.8)], true), m.o, 1.5, 'opacity=".5"');
    for (let i = 2; i >= 1; i--) o += plate(c, smooth([q(-0.62, 0.1 + i * 0.24), q(0.2, -0.04 + i * 0.26), q(1.1, 0.12 + i * 0.28), q(1.12 - i * 0.05, 0.5 + i * 0.3), q(0.3, 0.56 + i * 0.28), q(-0.58, 0.44 + i * 0.22)]), m, 2.8);
    o += plate(c, smooth([q(-0.98, 0.2), q(-0.66, -0.52), q(0.1, -0.86), q(0.86, -0.5), q(1.2, 0.22), q(1.02, 0.54), q(0.1, 0.34), q(-0.72, 0.46)]), m);
    o += line(smooth([q(-0.6, -0.18), q(0.06, -0.52), q(0.8, -0.16)], true), m.l, 2.2, 'opacity=".75"');
    if (kind === "spike" || r >= 3) o += [[0.34, -0.74, 0.62, -1.5], [0.78, -0.5, 1.4, -1.02]].slice(0, r >= 4 || kind === "spike" ? 2 : 1).map((p) => plate(c, poly([q(p[0] - 0.2, p[1] + 0.12), q(p[2], p[3]), q(p[0] + 0.22, p[1] + 0.22)]), m, 2.4)).join("");
    if (r >= 2) { const g = q(0.18, -0.12); o += gem(c, g[0], g[1], R * 0.17, m); } else o += [[-0.6, 0.18], [0.94, 0.22]].map((p) => { const g = q(p[0], p[1]); return stud(g[0], g[1], 1.8, m); }).join("");
    return o;
  }
  const bothSides = (J, fn) => J.arms.map(fn).join("");

  /* ---------- peitorais ---------- */
  const CHEST = {
    couraca(c, J, L, out) {
      const T = J.T, m = L.m, w = J.kind === "wolf";
      out.torso = [0, 1, 2].map((i) => { const v = 0.96 - i * 0.085, k = 1.12 - i * 0.03; return plate(c, T.p([[v - 0.08, -k], [v - 0.05, 0], [v - 0.08, k], [v + 0.03, k + 0.02], [v + 0.075, 0], [v + 0.03, -k - 0.02]]), m, 2.8); }).join("");
      out.torso += plate(c, smooth(G.mirror([T.q(w ? 0.12 : 0.06, 0), T.q(0.02, -0.42), T.q(0.04, -0.82), T.q(0.2, -1.0), T.q(0.36, -1.09), T.q(0.58, -1.08), T.q(0.74, -1.06), T.q(0.82, 0)], J.cx).filter((p, i, a) => !i || p[0] !== a[i - 1][0] || p[1] !== a[i - 1][1])), m);
      out.torso += [-1, 1].map((u) => line(T.s([[0.12, u * 0.84], [0.32, u * 0.86], [0.42, u * 0.5], [0.4, u * 0.05]], true), m.o, 2.4, 'opacity=".8"') + line(T.s([[0.14, u * 0.7], [0.3, u * 0.74], [0.38, u * 0.44]], true), m.l, 1.8, 'opacity=".7"') + line(T.p([[0.5, u * 0.92], [0.56, u * 0.3], [0.52, 0]], true) + T.p([[0.64, u * 0.92], [0.7, u * 0.3], [0.66, 0]], true), m.o, 1.8, 'opacity=".6"')).join("") + line(T.p([[0.12, 0], [0.8, 0]], true), m.tr, 2);
      const g = T.q(w ? 0.42 : 0.3, 0);
      out.torso += L.r >= 1 ? gem(c, g[0], g[1], w ? 9 : 7, m, 1.5) : stud(g[0], g[1], 4, m);
      if (L.r >= 3) out.torso += runes(c, [-1, 1].map((u) => T.s([[0.32, u * 0.14], [0.24, u * 0.4], [0.18, u * 0.3]], true) + T.s([[0.5, u * 0.12], [0.62, u * 0.4], [0.56, u * 0.6]], true)).join(""), m, 1.7);
      out.shoulders = bothSides(J, (A) => pauldron(c, J, A, m, L.r, "plate"));
      if (!w) { out.hidesCollar = true; out.neck0 = plate(c, `M${J.cx - 17} ${J.neck.y - 2}Q${J.cx} ${J.neck.y + 6} ${J.cx + 17} ${J.neck.y - 2}L${J.cx + 24} ${J.neck.y + 18}Q${J.cx} ${J.neck.y + 28} ${J.cx - 24} ${J.neck.y + 18}Z`, m, 2.6); }
    },
    carapaca(c, J, L, out) {
      const T = J.T, m = L.m;
      out.torso = [6, 5, 4, 3, 2, 1, 0].map((i) => { const v = 0.05 + i * 0.135, k = 1.1 - Math.abs(2 - i) * 0.012; return plate(c, T.p([[v, -k * 0.86], [v + 0.02, -k], [v + 0.16, -k * 1.02], [v + 0.2, -k * 0.5], [v + 0.25, 0], [v + 0.2, k * 0.5], [v + 0.16, k * 1.02], [v + 0.02, k], [v, k * 0.86], [v + 0.05, 0]]), m, 2.8) + line(T.p([[v + 0.06, -0.72], [v + 0.1, 0], [v + 0.06, 0.72]], true), m.l, 1.5, 'opacity=".5"'); }).join("");
      const g = T.q(0.2, 0);
      if (L.r >= 1) out.torso += gem(c, g[0], g[1] + 4, 7, m, 1.7);
      if (L.r >= 3) out.torso += [0.36, 0.5, 0.64].map((v) => { const p = T.q(v, 0); return gem(c, p[0], p[1], 3.6, m); }).join("");
      out.shoulders = bothSides(J, (A) => pauldron(c, J, A, m, L.r, "spike"));
      out.hidesCollar = J.kind !== "wolf";
    },
    arreio(c, J, L, out) {
      const T = J.T, m = L.m, str = Object.assign({}, m.tex === "leather" ? m : LEATHER, { tr: m.tr, g: m.g, hot: m.hot }), w = J.kind === "wolf", mid = w ? 0.46 : 0.34;
      const strap = (a, b, w0) => { const pa = T.q(a[0], a[1]), pb = T.q(b[0], b[1]), dx = pb[0] - pa[0], dy = pb[1] - pa[1], l = Math.hypot(dx, dy), nx = (-dy / l) * w0, ny = (dx / l) * w0; return plate(c, poly([[pa[0] + nx, pa[1] + ny], [pb[0] + nx, pb[1] + ny], [pb[0] - nx, pb[1] - ny], [pa[0] - nx, pa[1] - ny]]), str, 2.6) + [0.25, 0.5, 0.75].map((t) => stud(pa[0] + dx * t, pa[1] + dy * t, 1.7, m)).join(""); };
      const z = w ? 7.5 : 5.4;
      out.torso = strap([0.02, -0.74], [mid, 0], z) + strap([0.02, 0.74], [mid, 0], z) + strap([mid, 0], [0.7, -0.98], z) + strap([mid, 0], [0.7, 0.98], z) + plate(c, T.p([[0.68, -1.06], [0.74, 0], [0.68, 1.06], [0.8, 1.06], [0.87, 0], [0.8, -1.06]]), str, 2.8);
      const p = T.q(mid, 0), R = w ? 19 : 14;
      out.torso += `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="${R}" fill="${c.mat(m)}" stroke="${m.o}" stroke-width="3"/><circle cx="${n(p[0])}" cy="${n(p[1])}" r="${R - 1}" fill="none" stroke="${m.tr}" stroke-width="1.5"/>` + [0, 1, 2, 3, 4, 5].map((i) => { const a = (i * Math.PI) / 3; return stud(p[0] + Math.cos(a) * R * 0.74, p[1] + Math.sin(a) * R * 0.74, 1.5, m); }).join("") + gem(c, p[0], p[1], R * 0.42, m, 1.2);
      const b = T.q(0.78, 0); out.torso += plate(c, poly([[b[0] - 9, b[1] - 8], [b[0] + 9, b[1] - 8], [b[0] + 9, b[1] + 10], [b[0] - 9, b[1] + 10]]), m, 2.4);
      out.shoulders = pauldron(c, J, J.L, Object.assign({}, str), L.r, "plate") + pauldron(c, J, J.R, m.tex === "leather" ? m : Object.assign({}, m, { l: lighter(LEATHER.l, 0.2), m: LEATHER.m, d: LEATHER.d }), L.r, "fur");
    },
    casaco(c, J, L, out) {
      const T = J.T, m = Object.assign({}, L.m, { tex: "cloth", l: mix(L.m.m, L.m.l, 0.45) }), cx = J.cx, w = J.kind === "wolf", len = w ? 482 : 506;
      out.hidesSkirt = true;
      const hip = Math.abs(T.q(0.9, 1)[0] - cx), yb = T.q(0.86, 0)[1];
      out.back = [-1, 1].map((u) => shape(poly([[cx, yb], [cx + u * hip * 1.1, yb], [cx + u * hip * 1.8, len + 12], [cx + u * hip * 1.2, len + 26], [cx + u * 8, len + 6]]), c.lin([m.d, darker(m.d, 0.4)]), m.o, 2)).join("");
      const body = (u) => { const a = T.q(0, u * 0.44), b = T.q(0.02, u * 0.9), k = 1.08; return `M${P(a)}L${P(b)}` + [[0.16, k], [0.4, k + 0.02], [0.72, k], [0.92, k + 0.02]].map((p) => "L" + P(T.q(p[0], u * p[1]))).join("") + `C${P([cx + u * hip * 1.24, yb + 60])} ${P([cx + u * hip * 1.5, len - 80])} ${P([cx + u * hip * 1.78, len])}L${P([cx + u * hip * 1.02, len + 14])}L${P([cx + u * hip * 0.62, len - 4])}C${P([cx + u * hip * 0.5, yb + 90])} ${P([cx + u * hip * 0.24, yb + 40])} ${P(T.q(0.72, u * 0.14))}L${P(T.q(0.42, u * 0.2))}Z`; };
      out.torso = (w ? "" : shape(T.p([[0, -0.4], [0, 0.4], [0.74, 0.3], [0.8, 0], [0.74, -0.3]]), c.lin([mix(L.m.g, "#1a1a22", 0.62), "#14141b"]), "#08080c", 1.6)) + [-1, 1].map((u) => shape(body(u), c.lin(u < 0 ? [m.l, m.m, m.d] : [m.m, m.m, m.d], "d"), m.o, 2.4) + line(`M${P(T.q(0.42, u * 0.24))}L${P(T.q(0.72, u * 0.18))}C${P([cx + u * hip * 0.28, yb + 40])} ${P([cx + u * hip * 0.54, yb + 90])} ${P([cx + u * hip * 0.66, len - 6])}L${P([cx + u * hip * 1.02, len + 10])}`, m.tr, 2.2) + line(`M${P(T.q(0.9, u * 0.7))}C${P([cx + u * hip * 0.98, yb + 60])} ${P([cx + u * hip * 1.16, len - 90])} ${P([cx + u * hip * 1.3, len - 4])}`, m.o, 2, 'opacity=".5"')).join("");
      out.torso += [-1, 1].map((u) => shape(T.p([[0, u * 0.36], [0.02, u * 0.84], [0.2, u * 0.96], [0.26, u * 0.74], [0.46, u * 0.22], [0.2, u * 0.3]]), c.lin([L.m.l, L.m.m, L.m.d]), m.o, 2) + line(T.p([[0.02, u * 0.82], [0.2, u * 0.93], [0.26, u * 0.72], [0.45, u * 0.24]], true), m.tr, 1.6) + [0.5, 0.6, 0.7].map((v) => { const p = T.q(v, u * 0.42); return stud(p[0], p[1], 2.8, Object.assign({}, m, { l: m.tr })); }).join("")).join("");
      out.torso += plate(c, T.p([[0.76, -1.1], [0.8, 0], [0.76, 1.1], [0.85, 1.1], [0.9, 0], [0.85, -1.1]]), LEATHER, 2.6); const b = T.q(0.84, 0); out.torso += gem(c, b[0], b[1], 6, L.m, 1.1);
      if (!w) out.sleeves = G.sleeves(c, J, m, Object.assign({}, L.m, { e: m.tr }), 0.98);
      out.shoulders = L.r >= 2 ? bothSides(J, (A) => pauldron(c, J, A, L.m, 0, "plate")) : bothSides(J, (A) => pauldron(c, J, A, m, 0, "cloth"));
    },
    vestimenta(c, J, L, out) {
      const T = J.T, m = Object.assign({}, L.m, { tex: "cloth", l: mix(L.m.m, L.m.l, 0.55) }), cx = J.cx, w = J.kind === "wolf", y1 = w ? 470 : 520, a = Math.abs(T.q(0.3, 0.62)[0] - cx), b = Math.abs(T.q(0.9, 0.66)[0] - cx);
      out.hidesSkirt = true; out.hidesLoin = true;
      if (!w) out.torso = shape(G.torsoPath(J, 1.03), c.lin([m.m, m.d, darker(m.d, 0.3)]), m.o, 2); else out.torso = "";
      out.torso += [-1, 1].map((u) => { const h = Math.abs(T.q(0.92, 1.06)[0] - cx); return shape(poly([[cx + u * b * 0.8, T.q(0.86, 0)[1]], [cx + u * h, T.q(0.84, 0)[1]], [cx + u * h * 1.5, y1 - 20], [cx + u * h * 1.18, y1 - 4], [cx + u * h * 0.9, y1 - 22]]), c.lin([m.m, m.d]), m.o, 2.2); }).join("");
      const d = `M${P(T.q(0.0, -0.42))}L${P(T.q(0.0, 0.42))}L${P([cx + a, T.q(0.3, 0)[1]])}L${P([cx + b, T.q(0.9, 0)[1]])}L${P([cx + b * 1.24, y1])}L${P([cx, y1 + 22])}L${P([cx - b * 1.24, y1])}L${P([cx - b, T.q(0.9, 0)[1]])}L${P([cx - a, T.q(0.3, 0)[1]])}Z`;
      out.torso += plate(c, d, m) + line(`M${P([cx - b * 0.84, T.q(0.94, 0)[1]])}L${P([cx - b * 1.04, y1 - 8])}L${P([cx, y1 + 11])}L${P([cx + b * 1.04, y1 - 8])}L${P([cx + b * 0.84, T.q(0.94, 0)[1]])}`, m.tr, 1.8);
      const yy = (y1 + T.q(0.95, 0)[1]) / 2; /* selo lunar bordado */
      out.torso += (m.hot ? c.glow(cx, yy, 46, m.g, 0.4) : "") + `<circle cx="${cx}" cy="${n(yy)}" r="17" fill="none" stroke="${m.tr}" stroke-width="2.2"/>` + fill(`M${cx + 3} ${n(yy - 11)}A11 11 0 1 0 ${cx + 9} ${n(yy + 6)}A9 9 0 0 1 ${cx + 3} ${n(yy - 11)}Z`, L.m.g) + runes(c, `M${cx} ${n(yy - 24)}V${n(yy - 44)}M${cx - 6} ${n(yy - 36)}L${cx + 6} ${n(yy - 36)}M${cx} ${n(yy + 24)}V${n(yy + 40)}M${cx - 26} ${n(yy)}L${cx - 20} ${n(yy)}M${cx + 26} ${n(yy)}L${cx + 20} ${n(yy)}`, m, 2);
      out.torso += plate(c, T.p([[0.72, -1.08], [0.76, 0], [0.72, 1.08], [0.84, 1.08], [0.89, 0], [0.84, -1.08]]), Object.assign({}, LEATHER, { tr: m.tr }), 2.6); const g = T.q(0.82, 0); out.torso += gem(c, g[0], g[1], w ? 9 : 7, L.m, 1.1);
      if (!w) out.sleeves = G.sleeves(c, J, m, Object.assign({}, L.m, { e: m.tr }), 0.98);
      out.shoulders = bothSides(J, (A) => pauldron(c, J, A, m, L.r, "cloth")) + (w ? "" : shape(smooth([[cx - 28, J.neck.y + 6], [cx, J.neck.y + 14], [cx + 28, J.neck.y + 6], [cx + 40, J.neck.y + 26], [cx, J.neck.y + 48], [cx - 40, J.neck.y + 26]]), c.lin([m.l, m.m]), m.o, 2) + line(smooth([[cx - 40, J.neck.y + 26], [cx, J.neck.y + 48], [cx + 40, J.neck.y + 26]], true), m.tr, 2));
    },
  };

  /* ---------- pernas ---------- */
  const under = (c, J, m) => J.legs.map((L) => shape(G.legPath(L, 1.06), c.lin([m.m, m.d], "h"), m.o, 2)).join("");
  const kneecap = (c, L, m, r) => { const k = L.k, w = L.T.w(1) * 1.24, s = L.side, q = (x, y) => [k[0] + s * x * w, k[1] + y * w]; return plate(c, smooth([q(-0.94, -0.3), q(0, -0.98), q(1, -0.34), q(1.12, 0.36), q(0, 0.98), q(-1.02, 0.34)]), m, 2.8) + line(smooth([q(-0.6, -0.1), q(0, -0.5), q(0.66, -0.12)], true), m.l, 1.8, 'opacity=".75"') + (r >= 2 ? gem(c, k[0], k[1] + w * 0.1, w * 0.3, m) : stud(k[0], k[1] + w * 0.12, 2, m)); };
  const LEGS = {
    grevas(c, J, L) {
      const m = L.m;
      return under(c, J, DARK) + J.legs.map((g) => plate(c, g.T.s([[0.1, -0.86], [0.08, 0.3], [0.14, 1.18], [0.5, 1.2], [0.84, 1.1], [0.88, 0], [0.84, -0.96], [0.46, -0.98]]), m, 2.8) + line(g.T.s([[0.2, 0.5], [0.5, 0.52], [0.78, 0.4]], true), m.l, 2, 'opacity=".6"') + line(g.T.s([[0.5, -0.9], [0.56, 0.1], [0.5, 1.12]], true), m.o, 1.7, 'opacity=".7"') + plate(c, g.S.s([[0.12, -1.06], [0.08, 0], [0.12, 1.16], [0.4, 1.26], [0.92, 1.3], [0.98, 0], [0.92, -1.2], [0.4, -1.16]]), m, 2.8) + line(g.S.s([[0.14, 0.06], [0.5, 0.1], [0.94, 0.06]], true), m.tr, 1.8) + (L.r >= 3 ? runes(c, g.S.p([[0.34, -0.5], [0.42, 0.06], [0.34, 0.6]], true) + g.S.p([[0.54, -0.5], [0.62, 0.06], [0.54, 0.6]], true), m, 1.6) : "") + kneecap(c, g, m, L.r)).join("");
    },
    calcas(c, J, L) {
      const m = Object.assign({}, L.m, { tex: "cloth", l: mix(L.m.m, L.m.l, 0.4) });
      return G.trousers(c, J, m, m.tr) + J.legs.map((g) => soft(c, g.T.s([[0.76, -0.84], [0.72, 0], [0.76, 0.86], [1.02, 0.94], [1.08, 0], [1.02, -0.92]]), LEATHER, 1.8) + [0.3, 0.42, 0.54].map((t) => line(g.T.p([[t, 0.62], [t + 0.05, 1.02]], true) + g.T.p([[t + 0.05, 0.62], [t, 1.02]], true), m.tr, 1.4)).join("") + line(g.S.p([[0.2, -0.7], [0.24, 0], [0.2, 0.72]], true), m.o, 1.8, 'opacity=".6"')).join("");
    },
    perneiras(c, J, L) {
      const m = L.m.tex === "leather" ? L.m : Object.assign({}, L.m, { tex: "leather" });
      return under(c, J, { d: "#0f1016", m: "#22242e", o: "#050609" }) + J.legs.map((g) => plate(c, g.T.s([[0.02, -0.5], [0.0, 0.4], [0.08, 1.2], [0.5, 1.26], [0.94, 1.18], [0.98, 0], [0.9, -0.8], [0.5, -0.72]]), m, 2.8) + plate(c, g.S.s([[0.02, -0.9], [0, 0], [0.02, 1.14], [0.5, 1.26], [0.86, 1.2], [0.88, 0], [0.84, -1.04], [0.4, -1.04]]), m, 2.8) + [[g.T, 0.24], [g.T, 0.62], [g.S, 0.22], [g.S, 0.62]].map((b) => soft(c, b[0].p([[b[1], -1.12], [b[1] + 0.03, 0], [b[1], 1.28], [b[1] + 0.1, 1.28], [b[1] + 0.13, 0], [b[1] + 0.1, -1.12]]), LEATHER, 1.7) + (() => { const p = b[0].q(b[1] + 0.075, 0.42); return `<rect x="${n(p[0] - 3.4)}" y="${n(p[1] - 3.4)}" width="6.8" height="6.8" fill="none" stroke="${L.m.tr}" stroke-width="2"/>`; })()).join("")).join("");
    },
    "calcas de malha"(c, J, L) {
      const m = L.m, id = c.id + "ml";
      if (!c.defs.includes(id)) c.defs += `<pattern id="${id}" width="7" height="6" patternUnits="userSpaceOnUse"><rect width="7" height="6" fill="${darker(m.m, 0.35)}"/><path d="M0 3a3.5 3 0 0 1 7 0M-3.5 6a3.5 3 0 0 1 7 0M3.5 6a3.5 3 0 0 1 7 0" fill="none" stroke="${m.l}" stroke-width="1.1"/></pattern>`;
      return J.legs.map((g) => shape(G.legPath(g, 1.1), `url(#${id})`, m.o, 2.4) + fill(g.T.s([[0, -0.9], [0.5, -0.94], [1, -0.96], [1, -0.4], [0.5, -0.3], [0, -0.4]]), "#000", 'opacity=".34"') + fill(g.S.s([[0, -0.9], [0.5, -0.94], [1, -0.96], [1, -0.3], [0.5, -0.2], [0, -0.3]]), "#000", 'opacity=".34"') + line(g.T.p([[0.06, -0.96], [0.1, 1.1]], true), m.tr, 2.4) + plate(c, g.S.s([[0.3, -0.7], [0.26, 0.3], [0.32, 1.22], [0.9, 1.26], [0.96, 0.3], [0.88, -0.7]]), m, 2.6) + kneecap(c, g, m, L.r)).join("");
    },
    ataduras(c, J, L) {
      const m = Object.assign({}, L.m, { tex: "cloth" });
      const wrap = (B, a, b, k) => { let o = ""; for (let i = k - 1; i >= 0; i--) { const t = a + ((b - a) * i) / k, z = (b - a) / k; const f = i % 2 ? 0.05 : -0.03; o += shape(B.s([[t + f, -1.12], [t + 0.02, 0], [t - f, 1.16], [t + z * 1.26 - f, 1.14], [t + z * 1.3 + 0.02, 0], [t + z * 1.26 + f, -1.1]]), c.lin(i % 2 ? [m.l, m.m, m.d] : [m.m, mix(m.m, m.l, 0.4), m.d], "h"), m.o, 1.6); } return o; };
      return J.legs.map((g) => wrap(g.T, 0.3, 1, 5) + wrap(g.S, 0, 0.96, 6) + line(`M${P(g.T.q(0.52, 1.1))}Q${P(g.T.q(0.66, 1.9))} ${P(g.T.q(0.84, 1.5))}`, m.m, 4) + line(`M${P(g.T.q(0.52, 1.1))}Q${P(g.T.q(0.66, 1.9))} ${P(g.T.q(0.84, 1.5))}`, m.l, 1.2, 'opacity=".6"') + (L.r >= 2 ? runes(c, g.S.p([[0.3, -0.4], [0.42, 0.2], [0.52, -0.3], [0.64, 0.3]], true), m, 1.6) : "")).join("");
    },
  };

  /* ---------- pés: x de -1 (calcanhar) a 1 (ponta), y de 0 (tornozelo) a 1 (chão) ---------- */
  function footFrame(J, L) {
    const w = J.kind === "wolf", a = L.f, s = L.side, x0 = w ? -19 : -11, x1 = w ? 33 : 24, y0 = w ? -12 : 0, y1 = w ? 27 : 34;
    return { q: (x, y) => [a[0] + s * (x0 + ((x + 1) / 2) * (x1 - x0)), a[1] + y0 + y * (y1 - y0)], shin: L.M || L.S, t: L.M ? 0.1 : 0.5, w };
  }
  const FEET = {
    botas(c, J, L) {
      const m = L.m.tex === "metal" || L.m.tex === "stone" ? Object.assign({}, L.m, { tex: "leather" }) : L.m;
      return J.legs.map((g) => { const f = footFrame(J, g), q = f.q, B = f.shin, k = f.w ? 1.22 : 1.3; return plate(c, `M${P(B.q(f.t, -k))}L${P(B.q(f.t, k))}L${P(B.q(0.94, k * 1.02))}Q${P(q(0.42, 0.24))} ${P(q(0.9, 0.56))}Q${P(q(1.16, 0.74))} ${P(q(1.08, 1))}L${P(q(-1.04, 1))}Q${P(q(-1.16, 0.4))} ${P(B.q(0.92, -k * 1.02))}Z`, m, 3) + line(`M${P(q(-1.04, 0.94))}L${P(q(1.08, 0.94))}`, m.o, 4) + plate(c, B.p([[f.t - 0.06, -k * 1.16], [f.t - 0.02, 0], [f.t - 0.06, k * 1.16], [f.t + (f.w ? 0.3 : 0.12), k * 1.12], [f.t + (f.w ? 0.36 : 0.16), 0], [f.t + (f.w ? 0.3 : 0.12), -k * 1.12]]), Object.assign({}, m, { m: mix(m.m, m.l, 0.3) }), 2.6) + [0.34, 0.58].map((y) => line(`M${P(q(-0.92, y))}Q${P(q(0, y + 0.14))} ${P(q(0.66, y + 0.02))}`, m.o, 4.4) + line(`M${P(q(-0.92, y))}Q${P(q(0, y + 0.14))} ${P(q(0.66, y + 0.02))}`, L.m.tr, 1.6)).join("") + (L.r >= 2 ? (() => { const p = B.q(f.t + 0.06, 0); return gem(c, p[0], p[1], 3.6, L.m); })() : ""); }).join("");
    },
    solados(c, J, L) {
      const m = L.m;
      return J.legs.map((g) => { const f = footFrame(J, g), q = f.q, B = f.shin; return plate(c, B.s([[f.t - 0.04, -1.3], [f.t - 0.08, 0], [f.t - 0.04, 1.3], [0.98, 1.34], [1.02, 0], [0.98, -1.3]]), m, 2.8) + plate(c, poly([q(-1.12, 0.76), q(1.2, 0.76), q(1.26, 1.06), q(-1.16, 1.06)]), Object.assign({}, DARK, { tr: m.tr }), 2.6) + [2, 1, 0].map((i) => plate(c, smooth([q(-1.06 + i * 0.05, 0.12 + i * 0.12), q(0.02, -0.02 + i * 0.14), q(0.5 + i * 0.26, 0.24 + i * 0.12), q(0.86 + i * 0.16, 0.8), q(-1.04, 0.8)]), m, 2.4)).reverse().join("") + [-0.8, -0.2, 0.4, 0.95].map((x) => { const p = q(x, 0.92); return stud(p[0], p[1], 1.8, m); }).join(""); }).join("");
    },
    escarpes(c, J, L) {
      const m = L.m;
      return J.legs.map((g) => { const f = footFrame(J, g), q = f.q, B = f.shin; return plate(c, B.s([[f.t, -1.24], [f.t - 0.06, 0], [f.t, 1.24], [0.98, 1.28], [1.02, 0], [0.98, -1.24]]), m, 2.8) + plate(c, `M${P(q(-1.06, 0.2))}Q${P(q(0.1, -0.1))} ${P(q(0.7, 0.46))}Q${P(q(1.2, 0.7))} ${P(q(1.86, 0.94))}L${P(q(1.7, 1.02))}L${P(q(-1.08, 1.02))}Z`, m, 3) + [-0.42, 0.04, 0.48, 0.9].map((x) => line(`M${P(q(x, 0.12 + Math.max(0, x) * 0.42))}Q${P(q(x + 0.24, 0.56))} ${P(q(x + 0.12, 1))}`, m.o, 2, 'opacity=".75"')).join("") + line(`M${P(q(-0.9, 0.3))}Q${P(q(0.1, 0.06))} ${P(q(0.7, 0.58))}`, m.l, 1.8, 'opacity=".7"') + (L.r >= 1 ? (() => { const p = q(-0.18, 0.32); return gem(c, p[0], p[1], 3.8, m); })() : ""); }).join("");
    },
    passos(c, J, L) {
      const m = Object.assign({}, L.m, { tex: "cloth" });
      return J.legs.map((g) => { const f = footFrame(J, g), q = f.q, B = f.shin; return soft(c, `M${P(q(-1.02, 0.14))}Q${P(q(0.2, 0.02))} ${P(q(0.86, 0.56))}Q${P(q(1.1, 0.72))} ${P(q(1.04, 1))}L${P(q(-1.04, 1))}Z`, m, 2.2) + line(`M${P(q(-1.02, 0.95))}L${P(q(1.04, 0.95))}`, m.tr, 2.4) + [0.5, 0.66, 0.82, 0.98].map((t, i) => shape(B.p([[t - 0.1, -1.18], [t - 0.04 + (i % 2) * 0.04, 1.2], [t + 0.1, 1.2], [t + 0.04, -1.18]]), c.lin([m.l, m.m, m.d], "h"), m.o, 1.6)).join("") + line(`M${P(q(-0.6, 0.2))}Q${P(q(0.1, 0.5))} ${P(q(0.5, 0.86))}M${P(q(0.3, 0.2))}Q${P(q(-0.1, 0.5))} ${P(q(-0.6, 0.8))}`, m.tr, 2) + (m.hot ? c.glow(q(0, 1)[0], q(0, 1)[1], 26, m.g, 0.4) : ""); }).join("");
    },
    patas(c, J, L) {
      const m = L.m, claw = ["#2e2417", "#b7a37b", "#fff8e4"];
      return J.legs.map((g) => { const f = footFrame(J, g), q = f.q, B = f.shin, p = B.q(f.t + 0.08, 0); return plate(c, B.s([[f.t, -1.3], [f.t - 0.04, 0], [f.t, 1.3], [0.98, 1.3], [1.04, 0], [0.98, -1.3]]), Object.assign({}, m, { tex: "leather" }), 2.6) + soft(c, smooth([q(-1.08, 0.1), q(0, -0.08), q(0.8, 0.34), q(1.26, 0.8), q(0.8, 1.02), q(-1.04, 1.02), q(-1.24, 0.6)]), Object.assign({}, m, { tex: "leather" }), 2.6) + [-0.62, 0.12, 0.86].map((x) => shape(poly([q(x - 0.2, 0.66), q(x + 0.26, 0.66), q(x + 0.22, 1.2)]), c.lin([claw[2], claw[1]]), claw[0], 1.5)).join("") + line(smooth([q(-0.9, 0.44), q(0.1, 0.3), q(0.9, 0.62)], true), m.tr, 2) + G.mane(p[0], p[1], B.w(0.6) * 1.5, f.w ? 9 : 11, 12, 0.5, c.lin([lighter(m.l, 0.2), m.m, m.d]), m.o, "pt" + g.side); }).join("");
    },
  };

  /* ---------- mãos ---------- */
  function handGear(c, J, L, out) {
    const m = L.m, k = L.k, w = J.kind === "wolf";
    const hard = k === "manoplas" || k === "manoplas de guerra", pal = hard || k === "garras" ? [m.d, m.m, m.l] : k === "faixas" ? [m.d, mix(m.m, m.l, 0.25), m.l] : [m.d, m.m, mix(m.m, m.l, 0.5)];
    pal.o = m.o;
    const claw = k === "garras" ? [m.o, m.m, lighter(m.l, 0.3)] : ["#3d3222", "#a8966f", "#fbf2dc"];
    out.glove = (A, held, part) => {
      if (part === "fingers") return G.gripFingers(c, J, A, Object.assign([pal[0], pal[1], pal[2]], { o: m.o }), k === "garras" || (w && k === "faixas") ? claw : null) + (hard || L.r >= 2 ? line(poly([[A.h[0] - A.side * J.hand * 0.5, A.h[1] - J.hand], [A.h[0] + A.side * J.hand * 0.9, A.h[1] - J.hand]], true), m.tr, 1.6) : "");
      let o = w ? G.wolfHand(c, J, A, pal, claw, held) : G.hand(c, J, A, pal, held);
      const h = A.h, s = A.side, z = J.hand / 9.4, q = (x, y) => [h[0] + s * x * z, h[1] + y * z];
      if (hard) o += plate(c, smooth([q(-8, -12), q(0, -15), q(8, -12), q(9.5, 0), q(0, 4), q(-9, 0)]), m, 2.2) + (k === "manoplas de guerra" ? [-6, 0, 6].map((x) => plate(c, poly([q(x - 2.4, 0), q(x + 2.4, 0), q(x + 0.6, 10)]), m, 1.6)).join("") : line(poly([q(-7, -5), q(8, -5)], true), m.o, 1.4));
      if (!w && k === "garras" && !held) o += [[-7.4, 16], [-2, 20], [3.4, 20], [8.6, 17]].map((p) => shape(poly([q(p[0] - 2, p[1] - 2), q(p[0] + 2, p[1] - 2), q(p[0] + 1.6, p[1] + 13)]), c.lin([claw[2], claw[1]]), m.o, 1)).join("");
      return o;
    };
    out.arms = J.arms.map((A) => {
      const F = A.F;
      if (hard) {
        const big = k === "manoplas de guerra";
        return plate(c, F.s([[0.16, -1.36], [0.08, 0], [0.16, 1.46], [0.56, 1.34], [0.98, 1.42], [1.02, 0], [0.98, -1.4], [0.56, -1.24]]), m, 3) + line(F.s([[0.24, 0.4], [0.56, 0.46], [0.9, 0.42]], true), m.l, 2, 'opacity=".65"') + line(F.p([[0.36, -1.24], [0.4, 0], [0.36, 1.32]], true) + F.p([[0.66, -1.2], [0.7, 0], [0.66, 1.28]], true), m.o, 1.8, 'opacity=".7"') + (big ? [0.2, 0.46, 0.72].map((t) => plate(c, F.p([[t, 1.16], [t + 0.04, 2.2], [t + 0.16, 1.14]]), m, 2)).join("") : "") + (L.r >= 1 ? (() => { const p = F.q(0.54, 0.02); return gem(c, p[0], p[1], w ? 6 : 4.4, m); })() : "") + (L.r >= 3 ? runes(c, F.p([[0.24, -0.5], [0.34, 0], [0.24, 0.5]], true) + F.p([[0.84, -0.5], [0.76, 0], [0.84, 0.5]], true), m, 1.5) : "");
      }
      if (k === "faixas") { let o = ""; for (let i = 6; i >= 0; i--) { const t = 0.06 + i * 0.135, f = i % 2 ? 0.04 : -0.04; o += shape(F.s([[t + f, -1.16], [t, 0], [t - f, 1.2], [t + 0.17 - f, 1.2], [t + 0.18, 0], [t + 0.17 + f, -1.16]]), c.lin(i % 2 ? [m.l, m.m, m.d] : [m.m, mix(m.m, m.l, 0.45), m.d], "h"), m.o, 1.5); } const e = F.q(0.2, 1.2), b = F.q(0.5, 2.1), g = F.q(0.74, 1.8); return o + line(`M${P(e)}Q${P(b)} ${P(g)}`, m.o, 5) + line(`M${P(e)}Q${P(b)} ${P(g)}`, m.l, 3) + (L.r >= 2 ? runes(c, F.p([[0.3, -0.4], [0.42, 0.3], [0.54, -0.3], [0.66, 0.4]], true), m, 1.6) : ""); }
      const cuff = k === "luvas" ? 0.44 : 0.3;
      return plate(c, F.s([[cuff, -1.42], [cuff - 0.05, 0], [cuff, 1.5], [0.98, 1.24], [1.02, 0], [0.98, -1.22]]), Object.assign({}, m, m.tex === "metal" ? { tex: "leather" } : {}), 2.8) + line(F.p([[cuff + 0.1, -1.3], [cuff + 0.08, 0], [cuff + 0.1, 1.38]], true), m.tr, 2) + [0.62, 0.8].map((t) => line(F.p([[t, -1.2], [t + 0.03, 0], [t, 1.24]], true), m.o, 3.4) + line(F.p([[t, -1.2], [t + 0.03, 0], [t, 1.24]], true), m.tr, 1.3)).join("") + (L.r >= 2 ? (() => { const p = F.q(0.52, 0); return gem(c, p[0], p[1], w ? 5 : 3.8, m); })() : "");
    }).join("");
  }

  /* ---------- cabeça (coordenadas do rosto; lobo é mais largo) ---------- */
  function headGear(c, J, L, out) {
    const H = J.head, w = J.kind === "wolf", m = L.m, k = L.k, W = (d) => `<g transform="translate(${n(H.x)} ${n(H.y)}) scale(${n(H.s * 100) / 100})">${d}</g>`, x = w ? 1.5 : 1, sym = (pts) => poly(G.mirror(pts, 0));
    const eyes = (y, dx, sx) => [-1, 1].map((s) => c.glow(s * dx, y, 13, m.hot ? m.g : "#ffd9a0", 0.7) + line(`M${n(s * (dx - sx))} ${n(y + 1.6)}L${n(s * (dx + sx))} ${n(y - 1.4)}`, lighter(m.g, 0.45), 2.6)).join("");
    if (k === "coroa") {
      const b = w ? -30 : -23, z = w ? 29 : 26.5, t = w ? 34 : 27, sp = L.r >= 3 ? 1.24 : 1;
      out.head = W(shape(`M${-z} ${b}Q0 ${b - 12} ${z} ${b}L${z - 2} ${b - 11}Q0 ${b - 24} ${-z + 2} ${b - 11}Z`, darker(m.d, 0.4), m.o, 1.8) + plate(c, `M${-z} ${b}L${-z - 3} ${b - t * 0.86 * sp}L${-z * 0.6} ${b - 13}L${-z * 0.46} ${b - t * 1.02 * sp}L${-z * 0.2} ${b - 13}L0 ${n(b - t * 1.36 * sp)}L${z * 0.2} ${b - 13}L${z * 0.46} ${b - t * 1.02 * sp}L${z * 0.6} ${b - 13}L${z + 3} ${b - t * 0.86 * sp}L${z} ${b}Q0 ${b + 11} ${-z} ${b}Z`, m, 3) + line(`M${-z + 1} ${b - 5}Q0 ${b + 5} ${z - 1} ${b - 5}`, m.o, 1.6, 'opacity=".6"') + gem(c, 0, b - 5, w ? 5.4 : 4.6, m, 1.7) + (L.r >= 2 ? [-1, 1].map((s) => gem(c, s * z * 0.6, b - 3, 3, m)).join("") : [-1, 1].map((s) => stud(s * z * 0.6, b - 3, 2, m)).join("")) + [-z - 3, -z * 0.46, 0, z * 0.46, z + 3].map((v, i) => stud(v, b - t * [0.86, 1.02, 1.36, 1.02, 0.86][i] * sp, 2.1, m)).join(""));
    } else if (k === "capuz") {
      const cm = Object.assign({}, m, { tex: "cloth", l: mix(m.m, m.l, 0.4) });
      out.coversHair = !w;
      if (w) { out.headBack = W(shape(smooth([[0, -66], [-30, -60], [-60, -26], [-72, 26], [-66, 74], [0, 92], [66, 74], [72, 26], [60, -26], [30, -60]]), c.lin([cm.m, cm.d]), cm.o, 2.6) + line(smooth([[-62, 60], [-64, 20], [-52, -22], [-28, -52]], true) + smooth([[62, 60], [64, 20], [52, -22], [28, -52]], true), m.tr, 2.4)); out.head = W([-1, 1].map((s) => shape(smooth([[s * 34, 40], [s * 58, 18], [s * 68, 34], [s * 62, 78], [s * 26, 96], [s * 6, 84], [s * 26, 66]]), c.lin([cm.l, cm.m, cm.d]), cm.o, 2.2)).join("") + gem(c, 0, 86, 6.4, m, 1.2)); }
      else { out.headBack = W(shape(smooth([[0, -56], [-26, -48], [-42, -14], [-46, 34], [-38, 66], [0, 74], [38, 66], [46, 34], [42, -14], [26, -48]]), darker(cm.d, 0.45), cm.o, 2)); out.head = W(shape("M0 -60C-28 -56 -44 -22 -46 20C-48 46 -56 60 -50 70Q-26 84 -8 72Q-24 48 -26 16C-28 -14 -18 -32 0 -35C18 -32 28 -14 26 16Q24 48 8 72Q26 84 50 70C56 60 48 46 46 20C44 -22 28 -56 0 -60Z", c.lin([cm.l, cm.m, cm.d]), cm.o, 2.6) + line("M-8 72Q-24 48 -26 16C-28 -14 -18 -32 0 -35C18 -32 28 -14 26 16Q24 48 8 72", m.tr, 2.4) + line("M-12 -52Q-34 -30 -37 20M12 -52Q34 -30 37 20M-40 34Q-38 56 -26 70M40 34Q38 56 26 70", cm.o, 1.8, 'opacity=".5"') + fill("M-25 -6C-24 -20 -14 -30 0 -32C14 -30 24 -20 25 -6Q12 -16 0 -16Q-12 -16 -25 -6Z", "#000", 'opacity=".5"') + gem(c, 0, 74, 4.8, m, 1.2)); }
    } else if (k === "elmo") {
      out.coversHair = true;
      if (w) out.head = W(plate(c, sym([[0, -54], [-18, -52], [-34, -36], [-42, -12], [-50, 12], [-44, 40], [-30, 48], [-27, 22], [-34, 2], [-12, 0], [-8, 14], [0, 20]]), m) + line("M-34 -8Q-20 -14 -8 -2M34 -8Q20 -14 8 -2", m.o, 3) + line("M-42 14L-30 18M-42 28L-30 32M42 14L30 18M42 28L30 32", m.o, 1.8) + plate(c, "M-5 -60L0 -78L5 -60L6 8L0 20L-6 8Z", m, 2.4) + eyes(3, 19, 8) + gem(c, 0, -32, 5, m, 1.6));
      else out.head = W(plate(c, "M0 -48C-24 -48 -32 -28 -31 -4L-29 26L-14 42L-7 34L-7 14L0 9L7 14L7 34L14 42L29 26L31 -4C32 -28 24 -48 0 -48Z", m) + fill("M-24 -5L-5 -1L-5 6L-23 3ZM24 -5L5 -1L5 6L23 3Z", "#050509") + eyes(1, 13.5, 6) + plate(c, "M-4 -54L0 -70L4 -54L4.6 4L0 13L-4.6 4Z", m, 2.4) + line("M-26 -14Q-14 -20 -5 -14M26 -14Q14 -20 5 -14", m.tr, 1.8) + [12, 19, 26].map((y) => line(`M-24 ${y}L-13 ${y + 5}M24 ${y}L13 ${y + 5}`, m.o, 1.8)).join("") + (L.r >= 1 ? gem(c, 0, -30, 4, m, 1.6) : "") + (L.r >= 3 ? [-1, 1].map((s) => plate(c, `M${s * 26} -34L${s * 48} -62L${s * 33} -16Z`, m, 2.2)).join("") : ""));
    } else if (k === "mascara") {
      if (w) out.head = W(plate(c, sym([[0, -40], [-14, -44], [-33, -30], [-40, -10], [-34, 12], [-22, 14], [-15, 30], [0, 26]]), m) + fill("M-32 -8L-9 0L-13 9Q-26 9 -32 -8ZM32 -8L9 0L13 9Q26 9 32 -8Z", "#060509") + eyes(1.5, 19, 8) + line("M0 -36V-8M-16 -34L-10 -20M16 -34L10 -20M-9 12L-6 24M9 12L6 24", m.o, 1.8) + (L.r >= 1 ? gem(c, 0, -20, 4.6, m, 1.6) : ""));
      else out.head = W(plate(c, sym([[0, -30], [-14, -31], [-27, -20], [-26, 4], [-18, 20], [-9, 25], [-4, 15], [0, 17]]), m) + fill("M-22 -4Q-13 -10 -4 0Q-9 7 -18 5ZM22 -4Q13 -10 4 0Q9 7 18 5Z", "#060509") + eyes(-0.4, 12.5, 5) + line("M-24 -16Q-14 -22 -5 -12M24 -16Q14 -22 5 -12", m.tr, 1.8) + line("M-14 10Q-16 16 -12 21M14 10Q16 16 12 21", m.hot ? m.g : m.o, 1.8) + (L.r >= 1 ? gem(c, 0, -20, 3.6, m, 1.7) : "") + (L.r >= 3 ? [-1, 1].map((s) => plate(c, `M${s * 21} -24L${s * 38} -46L${s * 27} -13Z`, m, 2)).join("") : ""));
    } else if (k === "viseira") {
      const z = x * 27, y = w ? -4 : -2;
      out.head = W(plate(c, `M${-z} ${y - 15}Q0 ${y - 26} ${z} ${y - 15}L${z + 3} ${y + 5}Q${z * 0.5} ${y + 13} ${z * 0.2} ${y + 9}L0 ${y + 17}L${-z * 0.2} ${y + 9}Q${-z * 0.5} ${y + 13} ${-z - 3} ${y + 5}Z`, m, 3) + fill(`M${-z + 4} ${y - 5}Q0 ${y - 11} ${z - 4} ${y - 5}L${z - 5} ${y + 1.6}Q0 ${y - 3} ${-z + 5} ${y + 1.6}Z`, "#050509") + line(`M${-z + 7} ${y - 2}Q0 ${y - 7} ${z - 7} ${y - 2}`, m.g, 5, 'opacity=".4"') + line(`M${-z + 7} ${y - 2}Q0 ${y - 7} ${z - 7} ${y - 2}`, lighter(m.g, 0.5), 2) + [-1, 1].map((s) => `<circle cx="${n(s * (z + 1))}" cy="${y - 4}" r="${w ? 7 : 5.4}" fill="${c.mat(m)}" stroke="${m.o}" stroke-width="2"/>` + stud(s * (z + 1), y - 4, 2, m)).join("") + line(`M${-z + 3} ${y - 13}Q0 ${y - 23} ${z - 3} ${y - 13}`, m.l, 1.6, 'opacity=".7"'));
    } else if (k === "chapeu") {
      const cm = Object.assign({}, m, { tex: "leather" }), y = w ? -34 : -22, z = w ? 1.3 : 1;
      out.head = W(shape(`M${-58 * z} ${y + 4}Q${-30 * z} ${y + 20} 0 ${y + 12}Q${30 * z} ${y + 20} ${58 * z} ${y + 4}Q${34 * z} ${y - 12} 0 ${y - 11}Q${-34 * z} ${y - 12} ${-58 * z} ${y + 4}Z`, c.lin([cm.l, cm.m, cm.d]), cm.o, 2.6) + line(`M${-56 * z} ${y + 5}Q${-30 * z} ${y + 19} 0 ${y + 11}Q${30 * z} ${y + 19} ${56 * z} ${y + 5}`, m.tr, 1.6) + shape(`M${-25 * z} ${y + 4}Q${-27 * z} ${y - 32} ${-15 * z} ${y - 38}Q0 ${y - 30} ${15 * z} ${y - 38}Q${27 * z} ${y - 32} ${25 * z} ${y + 4}Q0 ${y + 13} ${-25 * z} ${y + 4}Z`, c.lin([cm.l, cm.m, cm.d], "d"), cm.o, 2.4) + shape(`M${-25.4 * z} ${y - 4}Q0 ${y + 5} ${25.4 * z} ${y - 4}L${25 * z} ${y + 5}Q0 ${y + 14} ${-25 * z} ${y + 5}Z`, m.d, cm.o, 1.4) + gem(c, -13 * z, y + 4, 4.4, m, 1.2) + shape(`M${-14 * z} ${y + 2}Q${-34 * z} ${y - 22} ${-26 * z} ${y - 50}Q${-14 * z} ${y - 30} ${-9 * z} ${y}Z`, c.lin([lighter(m.g, 0.3), darker(m.g, 0.5)]), cm.o, 1.4));
    } else if (k === "diadema") {
      const y = w ? -26 : -18, z = w ? 33 : 26;
      out.head = W(line(`M${-z} ${y + 5}Q${-z * 0.4} ${y - 7} 0 ${y}Q${z * 0.4} ${y - 7} ${z} ${y + 5}`, m.o, 5.6) + line(`M${-z} ${y + 5}Q${-z * 0.4} ${y - 7} 0 ${y}Q${z * 0.4} ${y - 7} ${z} ${y + 5}`, m.l, 3.2) + [-1, 1].map((s) => line(`M${s * z * 0.34} ${y - 4}Q${s * z * 0.5} ${y - 18} ${s * z * 0.16} ${y - 18}`, m.o, 4) + line(`M${s * z * 0.34} ${y - 4}Q${s * z * 0.5} ${y - 18} ${s * z * 0.16} ${y - 18}`, m.l, 2.2) + gem(c, s * z * 0.62, y - 1, 2.8, m)).join("") + gem(c, 0, y - 5, w ? 7.4 : 6, m, 1.7));
    } else {
      out.coversHair = !w; const z = w ? 1.32 : 1, y = w ? -26 : -16;
      const horn = (s) => plate(c, `M${s * 20 * z} ${y - 16}C${s * 44 * z} ${y - 22} ${s * 58 * z} ${y - 40} ${s * 50 * z} ${y - 74}C${s * 72 * z} ${y - 40} ${s * 60 * z} ${y + 2} ${s * 25 * z} ${y + 2}Z`, { tex: "bone", d: "#3a2f22", m: "#8f7c5c", l: "#eaddc0", o: "#140e08", tr: m.tr }, 2.8) + [0.3, 0.5, 0.7].map((t) => line(`M${n(s * (30 + t * 26) * z)} ${n(y - 16 - t * 14)}L${n(s * (32 + t * 30) * z)} ${n(y - 2 - t * 22)}`, "#2b2117", 1.8, 'opacity=".7"')).join("");
      out.head = W(horn(-1) + horn(1) + plate(c, `M${-29 * z} ${y + 10}C${-32 * z} ${y - 24} ${-16 * z} ${y - 34} 0 ${y - 34}C${16 * z} ${y - 34} ${32 * z} ${y - 24} ${29 * z} ${y + 10}L${20 * z} ${y + 5}L${6 * z} ${y + 9}L0 ${y + 30}L${-6 * z} ${y + 9}L${-20 * z} ${y + 5}Z`, m) + line(`M${-27 * z} ${y - 3}Q0 ${y - 12} ${27 * z} ${y - 3}`, m.tr, 2) + (L.r >= 1 ? gem(c, 0, y - 14, 5, m, 1.5) : stud(0, y - 14, 3, m)) + [-18, 18].map((v) => stud(v * z, y - 6, 1.8, m)).join(""));
    }
  }

  /* ---------- amuletos ---------- */
  function pendant(c, x, y, z, L) {
    const m = L.m, k = L.k;
    if (k === "medalhao") return (m.hot ? c.glow(x, y + 9 * z, 26 * z, m.g, 0.5) : "") + `<circle cx="${n(x)}" cy="${n(y + 9 * z)}" r="${n(10 * z)}" fill="${c.mat(m)}" stroke="${m.o}" stroke-width="${n(2 * z)}"/><circle cx="${n(x)}" cy="${n(y + 9 * z)}" r="${n(8 * z)}" fill="none" stroke="${m.tr}" stroke-width="${n(1.2 * z)}"/>` + fill(`M${n(x + 2 * z)} ${n(y + 3.4 * z)}A5.8 5.8 0 1 0 ${n(x + 4.6 * z)} ${n(y + 13 * z)}A4.8 4.8 0 0 1 ${n(x + 2 * z)} ${n(y + 3.4 * z)}Z`, m.g).replace(/A5\.8 5\.8/, `A${n(5.8 * z)} ${n(5.8 * z)}`).replace(/A4\.8 4\.8/, `A${n(4.8 * z)} ${n(4.8 * z)}`);
    if (k === "amuleto") return plate(c, poly([[x - 5 * z, y], [x + 5 * z, y], [x + 3 * z, y + 5 * z], [x - 3 * z, y + 5 * z]]), m, 1.8) + gem(c, x, y + 14 * z, 6 * z, Object.assign({}, m, { hot: 1 }), 1.7);
    if (k === "corrente") return plate(c, poly([[x - 9 * z, y - 1 * z], [x + 9 * z, y - 1 * z], [x + 6 * z, y + 12 * z], [x, y + 18 * z], [x - 6 * z, y + 12 * z]]), m, 2) + gem(c, x, y + 7 * z, 3.4 * z, m, 1.3);
    if (k === "torques") return gem(c, x, y + 3 * z, 6.4 * z, m, 1.1);
    return line(`M${n(x)} ${n(y)}V${n(y + 24 * z)}M${n(x - 7 * z)} ${n(y + 9 * z)}H${n(x + 7 * z)}`, m.o, 6 * z) + line(`M${n(x)} ${n(y)}V${n(y + 24 * z)}M${n(x - 7 * z)} ${n(y + 9 * z)}H${n(x + 7 * z)}`, m.l, 3.4 * z) + stud(x, y + 9 * z, 2.2 * z, Object.assign({}, m, { l: m.g }));
  }
  function amulet(c, J, L) {
    const T = J.T, w = J.kind === "wolf", m = L.m, wide = w ? 0.62 : 0.5, a = [J.cx - Math.abs(T.q(0.02, wide)[0] - J.cx), w ? J.neck.y + 6 : J.neck.y + 12], b = [2 * J.cx - a[0], a[1]], low = w ? 258 : L.k === "torques" ? J.neck.y + 30 : 206, d = `M${P(a)}Q${n(J.cx)} ${n(low * 2 - a[1])} ${P(b)}`;
    const w0 = L.k === "torques" ? 7 : L.k === "corrente" ? 5.4 : 2.6;
    let o = line(d, m.o, w0 + 2.6);
    if (L.k === "torques") o += line(d, m.m, w0) + line(d, m.l, 2);
    else if (L.k === "rosario") o += line(d, m.g, 4.6, 'stroke-dasharray="0 6.6"');
    else o += line(d, m.l, w0, `stroke-dasharray="${L.k === "corrente" ? "6 3" : "3 2.4"}"`);
    return o + pendant(c, J.cx, low, w ? 1.4 : 1, L);
  }

  /* ---------- relíquias (desenho centrado em 0,0, raio ~20) ---------- */
  const RELICS = {
    idolo: (c, m) => plate(c, "M-9 20L-12 4L-9 -10Q0 -24 9 -10L12 4L9 20Z", m, 2.8) + fill("M-6 -6L-1.6 -4L-5 -1ZM6 -6L1.6 -4L5 -1Z", m.g) + line("M-4 4Q0 8 4 4M-9 12H9M0 12V20", m.o, 1.8) + gem(c, 0, -14, 3, m),
    calice: (c, m) => plate(c, "M-13 -18H13Q13 0 3 5V13L10 20H-10L-3 13V5Q-13 0 -13 -18Z", m, 2.8) + `<ellipse cx="0" cy="-17" rx="12" ry="3.6" fill="${m.g}" stroke="${m.o}" stroke-width="1.6"/>` + gem(c, 0, -5, 3.6, m) + line("M-9 -11Q-8 -3 -4 1", m.l, 1.8, 'opacity=".7"'),
    totem: (c, m) => plate(c, "M-8 22V4H8V22Z", m, 2.4) + plate(c, "M-10 5L-13 -6L-7 -9H7L13 -6L10 5Z", m, 2.4) + plate(c, "M-7 -9L-16 -22L-4 -17L0 -25L4 -17L16 -22L7 -9Z", m, 2.4) + fill("M-6 -4H-2V0H-6ZM6 -4H2V0H6Z", m.g) + line("M-4 10H4M-4 15H4", m.g, 1.8),
    coracao: (c, m) => (m.hot ? c.glow(0, 0, 34, m.g, 0.5) : "") + plate(c, "M0 20C-20 6 -19 -14 -7 -15Q0 -14 0 -7Q0 -14 7 -15C19 -14 20 6 0 20Z", m, 2.8) + plate(c, "M-6 -14L-8 -24L-2 -22L0 -14ZM4 -14L7 -23L11 -20L9 -13Z", m, 2) + line("M-9 -4L-3 2L-6 9M7 -6L3 1L8 6L4 12", lighter(m.g, 0.3), 2),
    fragmento: (c, m) => c.glow(0, 0, 32, m.g, 0.5) + shape("M2 -26L12 -6L6 22L-8 16L-12 -4Z", c.lin([lighter(m.g, 0.6), m.g, darker(m.g, 0.5)], "d"), m.tr, 2) + line("M2 -26L-1 -4L-12 -4M-1 -4L6 22M-1 -4L12 -6", "#fff", 1.4, 'opacity=".6"'),
    olho: (c, m) => plate(c, "M-22 0Q0 -22 22 0Q0 22 -22 0Z", m, 2.8) + `<circle r="9.4" fill="${c.rad([lighter(m.g, 0.6), m.g, darker(m.g, 0.5)])}" stroke="${m.o}" stroke-width="1.8"/><ellipse rx="2.4" ry="7.4" fill="#050507"/><circle cx="-3" cy="-4" r="1.8" fill="#fff"/>`,
    cranio: (c, m) => plate(c, "M-15 -5C-15 -26 15 -26 15 -5Q15 4 9 7V17H-9V7Q-15 4 -15 -5Z", Object.assign({}, m, { tex: "bone" }), 2.8) + fill("M-10 -5Q-6 -10 -2.4 -4Q-5 2 -9 1ZM10 -5Q6 -10 2.4 -4Q5 2 9 1ZM-1.6 4H1.6L0 0Z", "#08070a") + `<circle cx="-6" cy="-3" r="2" fill="${m.g}"/><circle cx="6" cy="-3" r="2" fill="${m.g}"/>` + line("M-4 10V17M0 10V17M4 10V17", m.o, 1.6),
  };
  function relic(c, J, L) {
    const x = J.cx - (J.cx - J.L.s[0]) - (J.kind === "wolf" ? 58 : 64), y = J.neck.y - (J.kind === "wolf" ? 60 : 44), m = L.m;
    return `<g class="wb-relic" transform="translate(${n(x)} ${n(y)})">${c.glow(0, 0, 42, m.g, 0.42)}<ellipse class="wb-relic-halo" rx="31" ry="9" fill="none" stroke="${m.tr}" stroke-width="1.8" stroke-dasharray="7 5" transform="rotate(-16)"/>${(RELICS[L.k] || RELICS.idolo)(c, m, L)}</g>`;
  }

  /* ---------- armas: cabo na origem, ponta para cima ---------- */
  const hilt = (c, m, a, b, w) => shape(`M${-w} ${a}H${w}V${b}H${-w}Z`, c.lin(["#6b4a35", "#3a261b", "#1d120c"], "h"), "#0c0705", 1.8) + [0.25, 0.5, 0.75].map((t) => line(`M${-w} ${n(a + (b - a) * t)}L${w} ${n(a + (b - a) * t - 2.4)}`, m.tr, 1.3)).join("");
  const guard = (c, m, y, w) => plate(c, `M${-w} ${y - 6}Q${-w * 0.5} ${y + 3} 0 ${y - 3}Q${w * 0.5} ${y + 3} ${w} ${y - 6}L${w * 0.84} ${y + 5}Q0 ${y + 12} ${-w * 0.84} ${y + 5}Z`, m, 2.6);
  const pommel = (c, m, y) => `<circle cy="${y}" r="6" fill="${c.mat(m)}" stroke="${m.o}" stroke-width="2.2"/>` + gem(c, 0, y, 2.8, m, 1);
  const edge = (d, m) => line(d, "#fff", 1.6, 'opacity=".62"');
  const inlay = (c, L, y0, y1, k) => { if (L.r < 2 && !L.m.glow) return ""; let d = ""; for (let i = 0; i < k; i++) { const y = y0 + ((y1 - y0) * (i + 0.5)) / k; d += i % 2 ? `M-3 ${n(y - 5)}L3 ${n(y)}L-3 ${n(y + 5)}` : `M0 ${n(y - 6)}V${n(y + 6)}M-3 ${n(y)}H3`; } return runes(c, d, L.m, 1.8); };
  const WEAPONS = {
    lamina: { tip: -164, end: 30, d: (c, L) => { const m = L.m; return plate(c, "M-8 -14L-8.6 -124L0 -164L8.6 -124L8 -14Z", m, 3) + fill("M0 -160L8 -124L7.4 -14H0Z", m.d, 'opacity=".34"') + line("M0 -26V-132", m.o, 3, 'opacity=".5"') + inlay(c, L, -120, -34, 4) + edge("M-6.4 -20L-6.8 -124L-1 -152") + hilt(c, m, -8, 20, 4) + guard(c, m, -12, 27) + gem(c, 0, -11, 4, m) + pommel(c, m, 25); } },
    sabre: { tip: -162, end: 28, d: (c, L) => { const m = L.m; return plate(c, "M-7 -14C-11 -60 -5 -116 28 -162C28 -112 18 -60 8 -14Z", m, 3) + fill("M26 -156C26 -112 16 -60 8 -14H2C10 -60 14 -108 26 -156Z", m.d, 'opacity=".4"') + edge("M-5 -20C-8 -62 -2 -112 22 -148") + line("M2 -26C2 -64 6 -98 16 -126", m.tr, 1.8) + hilt(c, m, -8, 20, 4) + line("M-6 -12Q-24 4 -4 24", m.o, 6.4) + line("M-6 -12Q-24 4 -4 24", m.l, 3.4) + guard(c, m, -12, 18) + pommel(c, m, 24); } },
    presa: { tip: -132, end: 26, d: (c, L) => { const m = L.m; return plate(c, "M-11 -12C-18 -50 -10 -98 20 -132C20 -92 17 -48 11 -12Z", m, 3) + line("M-7 -20C-12 -54 -4 -92 14 -118", m.l, 2.4, 'opacity=".75"') + line("M-13 -44L-2 -38M-12 -64L1 -56M-8 -84L5 -74", m.o, 1.8, 'opacity=".6"') + inlay(c, L, -84, -28, 2) + hilt(c, m, -8, 18, 4.4) + shape("M-15 -14Q0 -4 15 -14L13 -4Q0 6 -13 -4Z", c.lin(["#8a6546", "#3c271a"]), "#0c0705", 2) + [-9, 0, 9].map((x) => stud(x, -8 + Math.abs(x) * -0.2, 1.7, m)).join("") + plate(c, "M-5 18L5 18L1 34Z", m, 2); } },
    cutelo: { tip: -142, end: 30, d: (c, L) => { const m = L.m; return plate(c, "M-8 -14L-13 -42L-20 -122L8 -142L30 -128L26 -36L9 -14Z", m, 3.2) + fill("M30 -126L26 -36L9 -14L4 -14L18 -40L20 -130Z", m.d, 'opacity=".36"') + edge("M-10 -42L-16 -120L4 -135") + `<circle cx="13" cy="-116" r="5.4" fill="#0a0a0f" stroke="${m.tr}" stroke-width="2"/>` + line("M-12 -60L-3 -57M-14 -80L-5 -78", m.o, 2) + inlay(c, L, -104, -44, 2) + hilt(c, m, -10, 24, 5) + plate(c, "M-9 -18H11L9 -7H-7Z", m, 2.2) + stud(0, 26, 4, m); } },
    garra: { tip: -126, end: 18, d: (c, L) => { const m = L.m; return [[-15, -112, -9], [15, -112, 9], [0, -126, 0]].map((b) => plate(c, `M${b[0] - 5} -12C${b[0] - 9} -52 ${b[0] - 6 + b[2]} -90 ${b[0] + b[2] + 7} ${b[1]}C${b[0] + b[2] + 6} -80 ${b[0] + 8} -46 ${b[0] + 6} -12Z`, m, 2.6) + edge(`M${b[0] - 2} -20C${b[0] - 5} -54 ${b[0] - 2 + b[2]} -84 ${b[0] + b[2] + 4} ${b[1] + 14}`)).join("") + plate(c, "M-25 -20Q0 -30 25 -20L22 -3Q0 5 -22 -3Z", m, 3) + [-15, 15].map((x) => stud(x, -12, 2.4, m)).join("") + gem(c, 0, -13, 5, m, 1.1) + hilt(c, m, 0, 14, 4); } },
    machado: { tip: -158, end: 62, d: (c, L) => { const m = L.m; return shape("M-4.4 60L-4 -146H4L4.4 60Z", c.lin(["#7b5840", "#432c1f", "#1f130d"], "h"), "#0c0705", 2) + plate(c, "M3 -148Q30 -160 46 -142Q58 -116 44 -84Q28 -96 3 -98Z", m, 3) + plate(c, "M-3 -140L-24 -150L-20 -124L-24 -102L-3 -106Z", m, 2.8) + edge("M44 -140Q54 -116 43 -90") + line("M10 -138Q26 -124 12 -106", m.o, 2, 'opacity=".6"') + (L.r >= 2 || m.glow ? runes(c, "M24 -134L32 -122L22 -112", m, 2) : "") + plate(c, "M-7 -150H7V-96H-7Z", m, 2.4) + gem(c, 0, -123, 4.4, m) + plate(c, "M-5 -150L0 -168L5 -150Z", m, 2) + [-30, 0, 20].map((y) => line(`M-4.6 ${y}H4.6`, m.tr, 3)).join("") + stud(0, 60, 4.4, m); } },
    foice: { tip: -196, end: 172, d: (c, L) => { const m = L.m; return shape("M-4 170Q-10 60 -3 -10Q4 -90 -4 -178H4Q12 -90 4 -10Q-2 60 4 170Z", c.lin(["#6b4c39", "#38251b", "#1b110c"], "h"), "#0c0705", 2) + plate(c, "M-2 -190C46 -206 92 -186 116 -132C84 -164 44 -172 0 -160Z", m, 3) + edge("M4 -164C46 -174 82 -162 108 -138") + line("M10 -182C48 -192 78 -178 98 -156", m.o, 2, 'opacity=".55"') + inlay(c, L, -190, -160, 1) + plate(c, "M-9 -194L-22 -206L-6 -176L-9 -160H9V-194Z", m, 2.6) + gem(c, 0, -174, 5, m) + plate(c, "M-5 164H5L0 186Z", m, 2) + [-60, 30].map((y) => line(`M-6 ${y}H7`, m.tr, 3.4)).join(""); } },
    lanca: { tip: -206, end: 176, d: (c, L) => { const m = L.m; return shape("M-3.6 172V-150H3.6V172Z", c.lin(["#7b5840", "#432c1f", "#1f130d"], "h"), "#0c0705", 2) + plate(c, "M0 -206C14 -182 13 -164 6 -146H-6C-13 -164 -14 -182 0 -206Z", m, 3) + edge("M-2 -198C-10 -180 -9 -166 -4 -150") + line("M0 -192V-150", m.o, 2.4, 'opacity=".55"') + plate(c, "M-5 -150L-24 -164L-13 -140L-5 -134ZM5 -150L24 -164L13 -140L5 -134Z", m, 2.4) + plate(c, "M-6 -148H6V-128H-6Z", m, 2.2) + gem(c, 0, -138, 4, m) + shape("M-5 -128Q-16 -108 -9 -88L-3 -106L1 -84L5 -106L12 -92Q14 -112 5 -128Z", c.lin([m.g, darker(m.g, 0.6)]), m.o, 1.6) + plate(c, "M-4.6 170H4.6L0 192Z", m, 2); } },
    martelo: { tip: -156, end: 64, d: (c, L) => { const m = L.m; return shape("M-4.6 62L-4 -120H4L4.6 62Z", c.lin(["#7b5840", "#432c1f", "#1f130d"], "h"), "#0c0705", 2) + plate(c, "M-34 -148L-28 -154H22L36 -140V-112L22 -100H-28L-34 -106Z", m, 3.4) + fill("M36 -138V-112L22 -101V-152Z", m.d, 'opacity=".4"') + plate(c, "M-34 -146L-44 -140V-114L-34 -108Z", m, 2.6) + plate(c, "M-12 -157H12V-97H-12Z", m, 2.6) + gem(c, 0, -127, 6, m, 1.4) + line("M-26 -146V-108M22 -146V-108", m.l, 1.8, 'opacity=".6"') + (L.r >= 2 || m.glow ? runes(c, "M-24 -138L-17 -127L-24 -116", m, 2) : "") + [-40, -6, 20].map((y) => line(`M-4.8 ${y}H4.8`, m.tr, 3)).join("") + stud(0, 62, 5, m); } },
    espadao: { tip: -196, end: 44, d: (c, L) => { const m = L.m; return plate(c, "M-13 -18L-15 -56L-10 -66L-14 -160L0 -196L14 -160L10 -66L15 -56L13 -18Z", m, 3.2) + fill("M0 -192L13 -160L9.6 -66L14 -56L12 -18H0Z", m.d, 'opacity=".34"') + line("M0 -40V-164", m.o, 4.4, 'opacity=".5"') + edge("M-10 -24L-12 -56L-7 -66L-11 -158L-2 -182") + inlay(c, L, -156, -46, 5) + hilt(c, m, -10, 34, 4.6) + guard(c, m, -14, 36) + gem(c, 0, -13, 5.4, m) + pommel(c, m, 40); } },
  };
  const SECOND = {
    gancho: { tip: -86, end: 26, tilt: 26, d: (c, L) => { const m = L.m; return line("M0 -10V-36Q0 -84 30 -84Q52 -82 48 -60", m.o, 14) + line("M0 -10V-36Q0 -84 30 -84Q52 -82 48 -60", m.m, 9) + line("M-2 -14V-38Q-1 -80 28 -81", m.l, 2.6, 'opacity=".8"') + plate(c, "M52 -66L46 -30L38 -60Z", m, 2.4) + hilt(c, m, -10, 20, 4.4) + plate(c, "M-8 -16H8V-6H-8Z", m, 2.2) + gem(c, 0, -38, 3.6, m) + stud(0, 22, 4, m); } },
    adaga: { tip: -88, end: 24, tilt: 24, d: (c, L) => { const m = L.m; return plate(c, "M-7.6 -10L-9 -40L-5 -48L-7 -66L0 -88L7 -66L5 -48L9 -40L7.6 -10Z", m, 2.8) + fill("M0 -84L6 -66L4.6 -48L8 -40L7 -10H0Z", m.d, 'opacity=".34"') + edge("M-5 -14L-6 -38L-3 -48L-4 -64") + line("M0 -18V-62", m.o, 2.2, 'opacity=".55"') + hilt(c, m, -6, 16, 3.8) + guard(c, m, -9, 18) + gem(c, 0, -8, 3.2, m) + pommel(c, m, 20); } },
    talisma: { tip: -10, end: 74, tilt: 0, hang: true, d: (c, L) => { const m = L.m; return line("M0 -4Q-9 12 -5 24M0 -4Q9 12 5 24", m.tr, 2.2) + c.glow(0, 42, 36, m.g, 0.5) + `<circle cy="42" r="19" fill="${c.mat(m)}" stroke="${m.o}" stroke-width="3"/><circle cy="42" r="17" fill="none" stroke="${m.tr}" stroke-width="1.6"/>` + gem(c, 0, 42, 7.4, m, 1.5) + [0, 60, 120, 180, 240, 300].map((a) => { const r = (a * Math.PI) / 180; return stud(Math.cos(r) * 13.4, 42 + Math.sin(r) * 13.4, 1.6, m); }).join("") + [-9, 0, 9].map((x) => line(`M${x} ${60 - Math.abs(x) * 0.3}V${72 - Math.abs(x) * 0.4}`, m.tr, 2) + stud(x, 74 - Math.abs(x) * 0.4, 2, m)).join(""); } },
    pistola: { tip: -78, end: 22, tilt: 30, d: (c, L) => { const m = L.m; return shape("M-7 18Q-12 4 -5 -10L6 -14L9 -4Q2 4 3 18Q-2 24 -7 18Z", c.lin(["#7b5840", "#3c271b"], "d"), "#0c0705", 2) + shape("M-6 -12L-5 -44H6V-14Z", c.lin(["#7b5840", "#3c271b"], "h"), "#0c0705", 1.8) + plate(c, "M-4 -26V-74H4V-26Z", m, 2.4) + plate(c, "M-6 -78H6V-70H-6Z", m, 2.2) + line("M-1.6 -30V-68", "#fff", 1.4, 'opacity=".5"') + plate(c, "M4 -30L14 -34L13 -24L6 -20Z", m, 2) + line("M4 -10Q16 -6 8 6", m.o, 5) + line("M4 -10Q16 -6 8 6", m.l, 2.4) + gem(c, 0, -20, 3.2, m) + stud(-3, 17, 3, m); } },
    foco: { tip: -92, end: 34, tilt: 20, d: (c, L) => { const m = L.m; return shape("M-3.4 32L-3 -50H3L3.4 32Z", c.lin(["#6b4c39", "#1f130d"], "h"), "#0c0705", 1.8) + c.glow(0, -68, 44, m.g, 0.62) + line("M-3 -48Q-21 -58 -17 -80M3 -48Q21 -58 17 -80M0 -48V-54", m.o, 7) + line("M-3 -48Q-21 -58 -17 -80M3 -48Q21 -58 17 -80", m.l, 3.6) + `<circle cy="-69" r="12.5" fill="${c.rad(["#ffffff", lighter(m.g, 0.4), m.g, darker(m.g, 0.55)], 0.36, 0.32, 0.75)}" stroke="${m.o}" stroke-width="1.8"/>` + plate(c, "M-7 -52H7L4 -42H-4Z", m, 2.2) + [-14, 12].map((y) => line(`M-3.6 ${y}H3.6`, m.tr, 3)).join("") + stud(0, 32, 3.6, m); } },
    escudo: { tip: -58, end: 62, tilt: 0, shield: true, d: (c, L) => { const m = L.m; return plate(c, "M0 -58Q24 -50 40 -44Q42 14 0 62Q-42 14 -40 -44Q-24 -50 0 -58Z", m, 4) + shape("M0 -46Q18 -40 30 -36Q31 10 0 48Q-31 10 -30 -36Q-18 -40 0 -46Z", c.lin([mix(m.m, m.d, 0.3), m.d], "d"), m.tr, 1.8) + fill("M0 -46V48Q-31 10 -30 -36Q-18 -40 0 -46Z", m.l, 'opacity=".16"') + (L.k && line("M0 -40V42M-28 -8H28", m.tr, 2.4)) + `<circle cy="-8" r="13" fill="${c.mat(m)}" stroke="${m.o}" stroke-width="2.6"/>` + gem(c, 0, -8, 6.4, m, 1.2) + [[-31, -34], [31, -34], [-27, 10], [27, 10], [0, 50]].map((p) => stud(p[0], p[1], 2.4, m)).join(""); } },
    lanterna: { tip: -10, end: 78, tilt: 0, hang: true, d: (c, L) => { const m = L.m; return line("M0 -4V8M-13 22Q-13 6 0 6Q13 6 13 22", m.o, 5) + line("M0 -4V8M-13 22Q-13 6 0 6Q13 6 13 22", m.l, 2.4) + c.glow(0, 44, 66, m.g, 0.66) + plate(c, "M-17 28L-9 16H9L17 28Z", m, 2.4) + `<path d="M-14 28H14V62H-14Z" fill="${c.rad(["#ffffff", lighter(m.g, 0.4), m.g, darker(m.g, 0.45)])}" stroke="${m.o}" stroke-width="2.4"/>` + shape("M0 34Q8 44 4 54H-4Q-8 46 0 34Z", "#fffbe6", m.g, 1) + line("M-14 28V62M-5 28V62M5 28V62M14 28V62", m.o, 2.6) + plate(c, "M-18 62H18L14 72H-14Z", m, 2.4) + stud(0, 74, 3, m); } },
    grimorio: { tip: -46, end: 26, tilt: 10, d: (c, L) => { const m = L.m; return c.glow(0, -12, 50, m.g, 0.4) + shape("M-23 -42H25V20H-23Z", "#e8dcc0", "#2a2118", 2) + line("M-20 16H22M-20 12H22", "#a89472", 1.2) + plate(c, "M-27 -46H21V14H-27Z", Object.assign({}, m, { tex: "leather" }), 3.2) + fill("M-27 -46H-19V14H-27Z", m.o, 'opacity=".4"') + `<circle cx="1" cy="-16" r="13" fill="none" stroke="${m.tr}" stroke-width="2"/>` + gem(c, 1, -16, 6.4, m, 1.3) + [[-15, -41], [16, -41], [-15, 9], [16, 9]].map((p) => stud(p[0], p[1], 2.6, m)).join("") + plate(c, "M17 -22H29V-10H17Z", m, 2); } },
    besta: { tip: -72, end: 30, tilt: 18, d: (c, L) => { const m = L.m; return shape("M-5 28L-4 -60H4L6 28Q0 34 -5 28Z", c.lin(["#7b5840", "#3c271b", "#1f130d"], "h"), "#0c0705", 2) + line("M-40 -34Q-26 -62 0 -58Q26 -62 40 -34", m.o, 9) + line("M-40 -34Q-26 -62 0 -58Q26 -62 40 -34", m.m, 5.6) + line("M-36 -40Q-24 -60 0 -56", m.l, 1.8) + line("M-40 -34L0 -12L40 -34", "#e9e2d2", 1.6) + line("M0 -12V-66", "#cfc3a8", 2.6) + plate(c, "M-5 -62L0 -78L5 -62Z", m, 1.8) + gem(c, 0, -46, 3.6, m) + line("M5 2Q14 6 7 16", m.o, 4.4) + line("M5 2Q14 6 7 16", m.l, 2); } },
  };

  function held(c, J, A, item) {
    if (!item) return "";
    const L = look(item), set = item.slot === "weapon" ? WEAPONS : SECOND, w = set[L.k] || Object.values(set)[0];
    const s = A.side, long = w.end > 100, z = (J.kind === "wolf" ? 1.16 : 1) * (long && J.kind !== "wolf" ? 0.96 : 1), tilt = (w.tilt !== undefined ? w.tilt : long ? 3 : 15) * (J.kind === "wolf" ? 0.55 : 1);
    const x = A.h[0], y = w.shield ? A.h[1] - 14 : A.h[1];
    const aura = L.r >= 4 && !w.hang ? `<ellipse cx="0" cy="${n((w.tip + 10) / 2)}" rx="${w.shield ? 60 : 34}" ry="${n(Math.abs(w.tip) * 0.66)}" fill="${c.rad([L.m.tr + "@0.42", L.m.tr + "@0"])}"/>` : "";
    return `<g class="wb-weapon" transform="translate(${n(x)} ${n(y)}) rotate(${s * tilt}) scale(${n(s * z * 100) / 100} ${n(z * 100) / 100})">${aura}${w.d(c, L)}</g>`;
  }

  /* ---------- vestir ---------- */
  function wear(c, J, eq) {
    const out = {}, L = {};
    Object.keys(eq).forEach((s) => { if (eq[s] && eq[s].slot) L[s] = look(eq[s]); });
    if (L.chest) (CHEST[L.chest.k] || CHEST.couraca)(c, J, L.chest, out);
    if (L.legs) { out.legs = (LEGS[L.legs.k] || LEGS.grevas)(c, J, L.legs); }
    if (L.feet) out.feet = (FEET[L.feet.k] || FEET.botas)(c, J, L.feet);
    if (L.hands) handGear(c, J, L.hands, out);
    if (L.head) headGear(c, J, L.head, out);
    out.neck = (out.neck0 || "") + (L.amulet ? amulet(c, J, L.amulet) : "");
    let front = "";
    [["ring1", J.R], ["ring2", J.L]].forEach((r) => { if (!L[r[0]]) return; const A = r[1], z = J.hand / 9.4, x = A.h[0] + A.side * 3 * z, y = A.h[1] + 1.5 * z, m = L[r[0]].m; front += c.glow(x, y, 9 * z, m.g, 0.5) + `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(3.6 * z)}" ry="${n(2.2 * z)}" fill="none" stroke="${m.tr}" stroke-width="${n(1.8 * z)}"/>` + gem(c, x, y - 1.6 * z, 2.3 * z, m, 1.1); });
    if (L.relic) front += relic(c, J, L.relic);
    /* aura das raridades mais altas */
    const best = Object.values(eq).filter(Boolean).sort((a, b) => (RANK[b.rarity] || 0) - (RANK[a.rarity] || 0))[0], r = best ? RANK[best.rarity] || 0 : 0;
    if (r >= 4) {
      const col = TRIM[best.rarity], R = G.rng("aura" + best.rarity), count = Object.values(eq).filter((i) => i && (RANK[i.rarity] || 0) >= 4).length;
      out.back = c.glow(J.cx, 330, 210, col, Math.min(0.5, 0.18 + count * 0.05)) + (out.back || "");
      for (let i = 0; i < 7 + count; i++) { const x = J.cx + (R() * 2 - 1) * 150, y = 130 + R() * 400, s = 1.6 + R() * 2.4; front += `<path d="M${n(x)} ${n(y - s * 2.2)}L${n(x + s)} ${n(y)}L${n(x)} ${n(y + s * 2.2)}L${n(x - s)} ${n(y)}Z" fill="${lighter(col, 0.35)}" opacity="${n(0.35 + R() * 0.5)}"/>`; }
    }
    out.front = front;
    return out;
  }

  /* ---------- ícones ---------- */
  const CROP = { head: "142 22 116 116", chest: "116 142 168 206", hands: "234 258 112 112", legs: "134 322 132 222", feet: "136 478 128 98" };
  const CROP_HEAD = { coroa: "162 28 76 76", viseira: "166 64 68 68", mascara: "162 52 76 76", diadema: "166 50 68 68", chapeu: "142 28 116 116", chifres: "138 8 124 124", elmo: "154 24 92 124" };
  const RINGS = {
    anel: (c, m) => gem(c, 0, -27, 13, m, 1.15),
    sinete: (c, m) => plate(c, "M-15 -38H15L18 -22L10 -12H-10L-18 -22Z", m, 3) + fill("M3 -34A9 9 0 1 0 8 -18A7.4 7.4 0 0 1 3 -34Z", m.g),
    argola: (c, m) => [-1, 1].map((s) => gem(c, s * 13, -23, 6, m)).join("") + gem(c, 0, -29, 8, m, 1.2),
    selo: (c, m) => `<circle cy="-26" r="15" fill="${c.mat(m)}" stroke="${m.o}" stroke-width="3"/><circle cy="-26" r="12" fill="none" stroke="${m.tr}" stroke-width="1.8"/>` + runes(c, "M0 -35V-17M-8 -30L8 -22M8 -30L-8 -22", m, 2.2),
    espiral: (c, m) => line("M-20 -8Q-26 -30 0 -32Q22 -32 16 -18Q10 -10 2 -18Q-2 -26 8 -26", m.o, 9) + line("M-20 -8Q-26 -30 0 -32Q22 -32 16 -18Q10 -10 2 -18Q-2 -26 8 -26", m.l, 5) + gem(c, 7, -25, 4.6, m),
  };
  function potion(c, item) {
    const col = { energy: "#5fb2ff", heal_cleanse: "#dfe9f2", resource_heal: "#ff5a72", full_restore: "#ffd36b" }[item.effect] || "#7fe08a";
    return c.glow(64, 74, 46, col, 0.4) + shape("M52 30H76V44Q100 58 98 86Q96 112 64 112Q32 112 30 86Q28 58 52 44Z", c.lin(["#d9e8f3@0.34", "#8ba4b8@0.2", "#33414f@0.42"], "d"), "#dbe7f0", 3) + fill("M35 76Q48 68 64 76T93 76Q97 108 64 108Q31 108 35 76Z", c.lin([lighter(col, 0.35), col, darker(col, 0.5)])) + `<ellipse cx="64" cy="76" rx="28.6" ry="4.6" fill="${lighter(col, 0.45)}" opacity=".7"/>` + [[52, 92, 3], [72, 88, 4], [62, 99, 2.4], [80, 97, 2]].map((b) => `<circle cx="${b[0]}" cy="${b[1]}" r="${b[2]}" fill="#fff" opacity=".5"/>`).join("") + shape("M54 16H74L76 31H52Z", c.lin(["#b98a5c", "#5d3f28"]), "#1c110a", 2.4) + line("M50 38H78", "#c9a15a", 4) + line("M42 62Q36 74 38 88", "#fff", 3.4, 'opacity=".6"');
  }
  function draw(c, item) {
    const slot = item.slot;
    if (!slot) return potion(c, item);
    const L = look(item), m = L.m;
    if (slot === "weapon" || slot === "secondary") {
      const set = slot === "weapon" ? WEAPONS : SECOND, w = set[L.k] || Object.values(set)[0], len = w.end - w.tip, straight = w.hang || w.shield || L.k === "grimorio", z = Math.min(1.02, (straight ? 106 : 142) / len);
      return `<g transform="translate(64 64) rotate(${straight ? 0 : 42}) scale(${n(z * 100) / 100}) translate(0 ${n(-(w.tip + w.end) / 2)})">${w.d(c, L)}</g>`;
    }
    if (slot === "amulet") { const d = L.k === "torques" ? "M22 24Q16 88 64 88Q112 88 106 24" : "M24 14Q30 74 64 74Q98 74 104 14", w0 = L.k === "torques" ? 11 : L.k === "corrente" ? 8 : 4; return line(d, m.o, w0 + 5) + (L.k === "torques" ? line(d, m.m, w0) + line(d, m.l, 3.4) : L.k === "rosario" ? line(d, m.g, 8, 'stroke-dasharray="0 11"') : line(d, m.l, w0, `stroke-dasharray="${L.k === "corrente" ? "10 5" : "5 4"}"`)) + pendant(c, 64, L.k === "torques" ? 84 : 72, 2, L); }
    if (slot === "ring1" || slot === "ring2") return `<g transform="translate(64 72) scale(1.12)"><circle r="25" fill="none" stroke="${m.o}" stroke-width="13"/><circle r="25" fill="none" stroke="${c.mat(m)}" stroke-width="8.4"/><path d="M-20 -13A24 24 0 0 0 -21 12" fill="none" stroke="#fff" stroke-width="2" opacity=".6"/><circle r="29" fill="none" stroke="${m.tr}" stroke-width="1.2"/>${(RINGS[L.k] || RINGS.anel)(c, m)}</g>`;
    if (slot === "relic") return `<g transform="translate(64 64) scale(2.05)">${(RELICS[L.k] || RELICS.idolo)(c, m, L)}</g>`;
    const J = G.human({ poseL: "rest", poseR: "rest" }), g = wear(c, J, { [slot]: Object.assign({}, item, { rarity: L.r >= 4 ? "epic" : item.rarity }) });
    let body = "";
    if (slot === "head") body = (g.headBack || "") + (g.head || "");
    if (slot === "chest") body = (g.back || "") + (g.sleeves || "") + (g.torso || "") + (g.neck || "") + (g.shoulders || "");
    if (slot === "hands") { const A = J.R; body = g.arms.length ? g.arms : ""; body += g.glove(A, false, "palm"); }
    if (slot === "legs") body = g.legs;
    if (slot === "feet") body = g.feet;
    const box = L.k === "casaco" ? "100 140 200 382" : L.k === "vestimenta" ? "100 146 200 398" : (slot === "head" && CROP_HEAD[L.k]) || CROP[slot];
    if (slot === "hands") body = `<g transform="rotate(-32 290 318)">${body}</g>`;
    return `<svg x="6" y="6" width="116" height="116" viewBox="${box}" preserveAspectRatio="xMidYMid meet" overflow="${slot === "hands" ? "hidden" : "visible"}">${body}</svg>`;
  }
  function icon(item) {
    item = item || {};
    const c = new G.Ctx(), r = RANK[item.rarity] || 0, col = { common: "#9aa0aa", uncommon: "#72b67a", rare: "#5b9cf0", epic: "#af74e4", legendary: "#ffcf6b", mythic: "#ff6f83", cursed: "#9a5fe0" }[item.rarity] || "#9aa0aa";
    const halo = `<circle cx="64" cy="64" r="60" fill="${c.rad([col + "@" + n(0.22 + r * 0.07), col + "@0"])}"/>`;
    const rays = r >= 4 ? `<g opacity=".34" stroke="${col}" stroke-width="2">${[15, 45, 75, 105, 135, 165].map((a) => `<path d="M64 4V20M64 108V124" transform="rotate(${a} 64 64)"/>`).join("")}</g>` : "";
    const art = draw(c, item);
    const badge = item.upgrade > 0 ? `<g><rect x="84" y="4" width="40" height="24" rx="8" fill="#0d0e15" stroke="${col}" stroke-width="2.4"/><text x="104" y="21.5" text-anchor="middle" fill="#fff4dc" font-size="15" font-weight="800" font-family="sans-serif">+${item.upgrade}</text></g>` : "";
    return `<svg class="equipment-icon" viewBox="0 0 128 128" aria-hidden="true" focusable="false"><defs>${c.defs}</defs>${halo}${rays}${art}${badge}</svg>`;
  }

  /* ---------- conjuntos ---------- */
  const BONUS_TEXT = {
    damageMult: (v) => `+${n(v * 100)}% dano`, armorMult: (v) => `+${n(v * 100)}% armadura`, healthMult: (v) => `+${n(v * 100)}% vida`, maxHealthFlat: (v) => `+${v} vida máxima`, lifesteal: (v) => `+${n(v * 100)}% dreno de vida`,
    evasion: (v) => `+${n(v * 100)}% evasão`, initiative: (v) => `+${v} iniciativa`, critChance: (v) => `+${n(v * 100)}% crítico`, critDamage: (v) => `+${n(v * 100)}% dano crítico`, blockChance: (v) => `+${n(v * 100)}% bloqueio`, regenFlat: (v) => `+${v} regeneração`,
    weaknessBonus: (v) => `+${n(v * 100)}% contra fraquezas`, burnProc: (v) => `${n(v * 100)}% de queimar`,
  };
  const bonusText = (b) => Object.entries(b).map(([k, v]) => BONUS_TEXT[k](v)).join(" e ");
  function setsOf(equipment) {
    const count = {};
    Object.values(equipment || {}).forEach((i) => { if (i && i.slot) { const m = materialOf(i); count[m.id] = (count[m.id] || 0) + 1; } });
    return Object.entries(count).map(([id, pieces]) => { const m = MATERIALS.find((x) => x.id === id); return { id, name: m.set, color: m.l, gem: m.g, pieces, tiers: [2, 4, 6].map((need) => ({ need, active: pieces >= need, text: bonusText(m.bonus[need]) })) }; }).filter((s) => s.pieces >= 1).sort((a, b) => b.pieces - a.pieces);
  }
  function setTotals(equipment) {
    const total = {};
    setsOf(equipment).forEach((s) => { const m = MATERIALS.find((x) => x.id === s.id); [2, 4, 6].forEach((need) => { if (s.pieces >= need) Object.entries(m.bonus[need]).forEach(([k, v]) => (total[k] = (total[k] || 0) + v)); }); });
    return total;
  }

  /* Equipa rivais da arena e personagens do mundo de acordo com o nível. */
  function outfitFor(faction, level, seed) {
    const U = window.WB_UTIL, r = seed ? G.rng(seed) : Math.random, slots = ["weapon", "chest", "legs", "feet", "hands", "head", "secondary", "amulet", "relic", "ring1", "ring2"], out = {};
    const amount = U.clamp(4 + Math.floor(level / 4), 4, 11), rar = level > 32 ? ["epic", "legendary", "mythic"] : level > 22 ? ["rare", "epic", "legendary"] : level > 11 ? ["uncommon", "rare", "epic"] : ["common", "uncommon", "rare"];
    slots.slice(0, amount).forEach((s) => {
      const list = D.itemTemplates.filter((t) => t.slot === s && (t.faction === "any" || t.faction === faction));
      const near = list.filter((t) => Math.abs(t.level - level) <= 12), pool = near.length ? near : list;
      const t = pool[Math.floor(r() * pool.length)];
      out[s] = { id: "npc_" + s, templateId: t.templateId, name: t.name, slot: s, rarity: rar[Math.floor(Math.pow(r(), 1.7) * rar.length)], stats: {}, upgrade: 0, level };
    });
    return out;
  }

  window.WB_ARMORY = { MATERIALS, RANK, wear, held, icon, look, materialOf, designOf, setsOf, setTotals, bonusText, outfitFor, plate, gem, stud, runes, pauldron, WEAPONS, SECOND, NOUNS };
})();
