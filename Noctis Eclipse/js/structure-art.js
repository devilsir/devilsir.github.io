/* NOCTIS ECLIPSE — Ilustrações das estruturas do refúgio (evoluem do nível 1 ao 5)
   e retratos dos lojistas. */
(function () {
  "use strict";

  const G = window.WB_RIG;
  const { n, mix, darker, lighter, fill, line, shape, poly, smooth } = G;
  const STONE = ["#1c1f26", "#474d58", "#8a919d"], WOOD = ["#22150e", "#5b3d2a", "#9a7050"], IRON = ["#15171c", "#4a515c", "#a5aebb"], GOLD = ["#5a3a10", "#c9943f", "#ffe09a"];
  const INK = "#07080c";

  function tools(faction, level) {
    const c = new G.Ctx(), blood = faction === "bloodbound";
    const T = {
      c, blood, level, glow: blood ? "#ff4a63" : "#8fc1ff", warm: "#ffb45a",
      has: (need, art) => (level >= need ? art : ""),
      st: () => c.lin([STONE[2], STONE[1], STONE[0]], "d"), wd: () => c.lin([WOOD[2], WOOD[1], WOOD[0]], "d"), ir: () => c.lin([IRON[2], IRON[1], IRON[0]], "d"), gd: () => c.lin([GOLD[2], GOLD[1], GOLD[0]], "d"),
      box: (x, y, w, h, f, o) => shape(`M${x} ${y}h${w}v${h}h${-w}Z`, f, o || INK, 1.6),
      lamp: (x, y, s) => c.glow(x, y, 15 * (s || 1), T.warm, 0.7) + shape(`M${x - 2.6} ${y - 4}h5.2l1 7h-7.2Z`, "#ffe4ad", INK, 1.2) + line(`M${x - 4} ${y - 5}h8`, IRON[1], 2),
      candle: (x, y) => c.glow(x, y - 7, 11, T.warm, 0.8) + fill(`M${x - 1.8} ${y}v-6h3.6v6Z`, "#e9dcc0") + fill(`M${x} ${y - 13}q3 4 0 7q-3-3 0-7Z`, "#ffe08a"),
      brick: (x, y, w, h, rows) => { let d = ""; for (let r = 1; r < rows; r++) d += `M${x} ${n(y + (h * r) / rows)}h${w}`; for (let r = 0; r < rows; r++) for (let k = r % 2 ? 0.5 : 1; k * 13 < w; k++) d += `M${n(x + k * 13)} ${n(y + (h * r) / rows)}v${n(h / rows)}`; return line(d, INK, 1, 'opacity=".5"'); },
    };
    return T;
  }

  const SCENES = {
    trainingDiscount: (t) => {
      const post = (x, s) => shape(`M${x - 3 * s} 78V${40}h${6 * s}V78Z`, t.wd(), INK, 1.6) + shape(`M${x - 12 * s} 46h${24 * s}v5h${-24 * s}Z`, t.wd(), INK, 1.4) + shape(smooth([[x - 8 * s, 44], [x, 41], [x + 8 * s, 44], [x + 7 * s, 64], [x - 7 * s, 64]]), t.c.lin(["#c9a878", "#7d5e3c"]), INK, 1.6) + `<circle cx="${x}" cy="34" r="${7 * s}" fill="${t.c.lin(["#d8ba8a", "#8c6a45"])}" stroke="${INK}" stroke-width="1.6"/>` + line(`M${x - 5} 50l10 8M${x + 5} 50l-10 8`, "#5a3d24", 1.4);
      return `<ellipse cx="80" cy="80" rx="62" ry="11" fill="none" stroke="${t.glow}" stroke-width="1.6" opacity="${0.3 + t.level * 0.12}" stroke-dasharray="6 4"/>` + post(80, 1.05) + t.has(2, post(42, 0.8)) + t.has(3, post(118, 0.8)) + line("M96 78L108 34", INK, 5) + line("M96 78L108 34", IRON[2], 2.6) + line("M94 66l8 3", GOLD[1], 3) + t.has(4, t.lamp(18, 58) + t.lamp(142, 58) + line("M18 78V62M142 78V62", IRON[1], 2.4)) + t.has(5, t.c.glow(80, 34, 40, t.glow, 0.6) + line("M68 22l12-8 12 8M80 14v-6", t.glow, 2.2));
    },
    goldBonus: (t) => {
      const plaque = (x, y, s) => shape(`M${x - 9 * s} ${y - 8 * s}h${18 * s}v${10 * s}l${-9 * s} ${9 * s}l${-9 * s} ${-9 * s}Z`, t.wd(), GOLD[1], 1.4) + shape(`M${x - 5 * s} ${y - 5 * s}q${5 * s} ${-5 * s} ${10 * s} 0q${2 * s} ${6 * s} ${-2 * s} ${8 * s}h${-6 * s}q${-4 * s} ${-2 * s} ${-2 * s} ${-8 * s}Z`, "#e9dfc6", INK, 1) + fill(`M${x - 3 * s} ${y - 2 * s}h${2 * s}v${2 * s}h${-2 * s}ZM${x + 1 * s} ${y - 2 * s}h${2 * s}v${2 * s}h${-2 * s}Z`, INK) + line(`M${x - 5 * s} ${y - 6 * s}q${-9 * s} ${-3 * s} ${-9 * s} ${-13 * s}M${x + 5 * s} ${y - 6 * s}q${9 * s} ${-3 * s} ${9 * s} ${-13 * s}`, "#d9ccab", 2.2 * s);
      return t.box(8, 20, 144, 54, t.c.lin(["#3a2430", "#1b1118"])) + line("M8 62H152", GOLD[1], 1.6) + plaque(80, 38, 1.2) + t.has(2, plaque(40, 42, 0.9)) + t.has(3, plaque(120, 42, 0.9)) + shape("M66 78h28l-4-10h-20Z", t.st(), INK, 1.6) + shape("M70 52h20q0 12-7 14v4h-6v-4q-7-2-7-14Z", t.gd(), INK, 1.6) + line("M70 55q-8 0-5 8M90 55q8 0 5 8", GOLD[1], 2) + t.has(4, t.candle(22, 74) + t.candle(138, 74)) + t.has(5, t.c.glow(80, 58, 34, GOLD[2], 0.7));
    },
    storage: (t) => {
      const crate = (x, y, s) => t.box(x, y, 24 * s, 22 * s, t.wd()) + line(`M${x + 2} ${y + 2}l${20 * s} ${18 * s}M${x + 22 * s} ${y + 2}l${-20 * s} ${18 * s}`, WOOD[0], 2) + line(`M${x} ${y + 4}h${24 * s}M${x} ${y + 18 * s}h${24 * s}`, WOOD[2], 1.4);
      const barrel = (x, y) => shape(smooth([[x - 9, y - 24], [x + 9, y - 24], [x + 12, y - 12], [x + 9, y], [x - 9, y], [x - 12, y - 12]]), t.wd(), INK, 1.6) + line(`M${x - 11} ${y - 18}q11 4 22 0M${x - 11} ${y - 6}q11 4 22 0`, IRON[1], 2.4);
      return t.box(10, 22, 140, 56, t.c.lin(["#262a33", "#14161c"])) + t.brick(10, 22, 140, 56, 5) + crate(56, 56, 1) + t.has(2, crate(84, 56, 1)) + barrel(36, 78) + t.has(3, crate(70, 34, 1)) + t.has(3, barrel(126, 78)) + t.has(4, shape("M100 78h14v-12q-7-7-14 0Z", t.c.lin(["#b99a62", "#6b5236"]), INK, 1.5) + t.lamp(22, 38)) + t.has(5, t.lamp(138, 38) + t.c.glow(82, 34, 22, GOLD[2], 0.6) + fill("M76 34l6-7 6 7Z", GOLD[1]));
    },
    arenaBonus: (t) => {
      const h = 40 + t.level * 3, tower = (x) => shape(`M${x - 11} 80V${80 - h}h22V80Z`, t.st(), INK, 1.8) + t.brick(x - 11, 80 - h, 22, h, 6) + shape(`M${x - 14} ${80 - h}v-7h5v4h5v-4h8v4h5v-4h5v7Z`, t.st(), INK, 1.5);
      return shape("M46 80V48Q80 14 114 48V80Z", t.c.lin(["#0d0f15", "#1b1f29"]), INK, 2) + line("M56 80V44M66 80V36M76 80V32M86 80V32M96 80V37M106 80V45M48 56H112M48 68H112", IRON[2], 2.2) + line("M46 80V48Q80 14 114 48V80", INK, 8) + line("M46 80V48Q80 14 114 48V80", STONE[2], 4.6) + tower(38) + tower(122) + t.has(2, t.lamp(38, 52) + t.lamp(122, 52)) + t.has(3, [56, 66, 76, 86, 96, 106].map((x) => shape(`M${x - 3} 80l3-8 3 8Z`, t.ir(), INK, 0.8)).join("")) + t.has(4, [38, 122].map((x) => line(`M${x} ${73 - h}v-13`, IRON[1], 1.8) + shape(`M${x} ${60 - h}l14 4-14 5Z`, t.glow, INK, 1)).join("")) + t.has(5, t.c.glow(80, 28, 22, t.glow, 0.8) + shape("M80 18l6 9-6 9-6-9Z", t.glow, "#fff", 1.2));
    },
    craftBonus: (t) => {
      const flask = (x, y, col) => t.c.glow(x, y, 9, col, 0.7) + shape(`M${x - 2} ${y - 9}h4v5q5 3 4 8h-12q-1-5 4-8Z`, col, "#e9f2f7", 1);
      return t.box(10, 18, 140, 60, t.c.lin(["#24262c", "#121318"])) + line("M18 40H60M100 40H142", WOOD[1], 4) + flask(26, 34, "#8dff7a") + t.has(2, flask(40, 34, "#ff6a7d") + flask(54, 34, "#7fc4ff")) + t.has(3, flask(108, 34, "#ffd36b") + flask(122, 34, "#c691ff") + flask(136, 34, "#8dff7a")) + t.c.glow(80, 74, 26, "#ff8a3a", 0.8) + line("M66 80l8-9M94 80l-8-9M80 82V72", WOOD[1], 3.4) + shape("M58 44h44q5 24-10 30h-24q-15-6-10-30Z", t.ir(), INK, 2) + `<ellipse cx="80" cy="44" rx="23" ry="6" fill="${t.blood ? "#c4203c" : "#5fd98a"}" stroke="${INK}" stroke-width="1.8"/>` + [[72, 40, 3], [86, 38, 4], [80, 30, 2.4], [92, 28, 2]].slice(0, 1 + t.level).map((b) => `<circle cx="${b[0]}" cy="${b[1]}" r="${b[2]}" fill="${t.blood ? "#ff8a9a" : "#c4ffd6"}" opacity=".85"/>`).join("") + t.has(4, line("M60 20q-4 10 2 16M100 20q4 10-2 16", "#5a7a48", 4)) + t.has(5, t.c.glow(80, 30, 34, t.blood ? "#ff4a63" : "#8dffb0", 0.6));
    },
    accuracyBonus: (t) => {
      const h = 36 + t.level * 5;
      return shape("M0 80V66h160V80Z", t.st(), INK, 1.6) + t.brick(0, 66, 160, 14, 2) + shape(`M62 80L66 ${80 - h}h28L98 80Z`, t.st(), INK, 2) + t.brick(66, 80 - h, 28, h, 7) + shape(`M58 ${80 - h}h44v-9h-7v4h-7v-4h-16v4h-7v-4h-7Z`, t.st(), INK, 1.8) + shape(`M62 ${71 - h}L80 ${54 - h}L98 ${71 - h}Z`, t.c.lin(t.blood ? ["#8a2234", "#3a0a14"] : ["#41608f", "#172339"]), INK, 1.8) + t.c.glow(80, 92 - h, 16, t.warm, 0.8) + shape(`M76 ${98 - h}v-8q4-5 8 0v8Z`, "#ffe4ad", INK, 1.4) + t.has(2, t.lamp(20, 58)) + t.has(3, t.lamp(140, 58)) + t.has(4, line(`M80 ${54 - h}v-9`, IRON[1], 1.6) + shape(`M80 ${45 - h}l13 4-13 4Z`, t.glow, INK, 0.9)) + t.has(5, fill(`M84 ${94 - h}L160 ${70 - h}V${104 - h}Z`, t.warm, 'opacity=".22"'));
    },
    lootBonus: (t) => t.box(14, 16, 132, 62, t.c.lin(["#2b2933", "#14131a"])) + t.brick(14, 16, 132, 62, 5) + t.c.glow(80, 52, 24 + t.level * 6, GOLD[2], 0.4 + t.level * 0.08) + shape("M54 58h52v20H54Z", t.wd(), INK, 2) + shape("M54 58q2-20 26-20t26 20Z", t.wd(), INK, 2) + line("M54 58h52M64 78V44M96 78V44", GOLD[1], 3) + shape("M74 54h12v11q-6 5-12 0Z", t.gd(), INK, 1.5) + `<circle cx="80" cy="60" r="1.8" fill="${INK}"/>` + t.has(2, [[46, 77], [112, 77], [120, 78], [40, 79]].map((p) => `<ellipse cx="${p[0]}" cy="${p[1]}" rx="4" ry="2" fill="${GOLD[1]}" stroke="${GOLD[0]}"/>`).join("")) + t.has(3, shape("M122 78v-14h16v14Z", t.st(), INK, 1.5) + shape("M130 50l6 7-6 8-6-8Z", t.c.lin(["#fff", t.glow]), INK, 1.2)) + t.has(4, shape("M22 78v-14h16v14Z", t.st(), INK, 1.5) + shape("M25 56h10q0 6-4 7v2h-2v-2q-4-1-4-7Z", t.gd(), INK, 1.2)) + t.has(5, [[66, 34], [94, 30], [80, 22]].map((p) => shape(`M${p[0]} ${p[1] - 4}l2.4 4-2.4 4-2.4-4Z`, "#fff4cf", GOLD[1], 0.8)).join("")),
    missionSlots: (t) => shape("M22 50L42 40H118L138 50Z", t.wd(), INK, 2) + shape("M22 50h116v6H22Z", t.wd(), INK, 1.6) + line("M32 56V80M128 56V80", WOOD[1], 5) + shape("M46 48l6-6h56l6 6Z", "#dcc79a", "#6b5236", 1.2) + line("M56 46q10-4 18 0t18-1 14 0", "#8a4a3a", 1.4) + [[62, 44], [84, 45], [102, 44], [74, 43]].slice(0, t.level).map((p, i) => line(`M${p[0]} ${p[1]}v-9`, INK, 1.4) + shape(`M${p[0]} ${p[1] - 9}l7 2.4-7 2.6Z`, ["#ff5d73", "#7fb4ff", "#ffd36b", "#8dffb0"][i], INK, 0.8)).join("") + t.has(2, t.candle(34, 48)) + t.has(3, t.candle(126, 48)) + t.has(4, line("M112 46l14-16", INK, 4) + line("M112 46l14-16", IRON[2], 2.2)) + t.has(5, t.lamp(80, 16, 1.4) + line("M80 0V10", IRON[1], 1.6)),
    healthRegen: (t) => t.box(12, 16, 136, 62, t.c.lin(t.blood ? ["#3a141e", "#16080d"] : ["#22304a", "#0f1624"])) + (t.blood
      ? shape("M46 78L40 58L54 50H112L122 58L116 78Z", t.wd(), INK, 2.2) + shape("M50 60h62l-4 12H54Z", t.c.lin(["#c4334a", "#5d0f1c"]), GOLD[1], 1.4) + line("M80 52v-6M76 48h8", GOLD[1], 2.4)
      : shape("M36 78V50h6v12h76V56h6v22Z", t.wd(), INK, 2) + shape("M44 62q36-10 72 0v8H44Z", t.c.lin(["#c9b08a", "#6e5136"]), INK, 1.6) + G.mane(80, 64, 34, 5, 16, 0.6, t.c.lin(["#d8c7a6", "#8a6c48"]), INK, "bed") + shape("M46 60q8-8 18 0Z", "#e9e2d2", INK, 1.3)) + t.has(2, line("M28 16q4 30-6 60M132 16q-4 30 6 60", t.blood ? "#8b1a2f" : "#3d5f94", 9)) + t.has(3, t.candle(24, 78) + t.candle(136, 78)) + t.has(4, line("M22 18H138", GOLD[1], 2.4)) + t.has(5, t.c.glow(80, 58, 42, t.glow, 0.5) + [66, 80, 94].map((x, i) => fill(`M${x} ${36 - i % 2 * 5}q-4-5-6-1t6 7q8-3 6-7t-6 1Z`, t.glow, 'opacity=".8"')).join("")),
    resourceBonus: (t) => t.c.glow(80, 34, 40 + t.level * 4, t.warm, 0.5) + `<circle cx="80" cy="32" r="19" fill="#07060b" stroke="#ffcf73" stroke-width="2.6"/>` + Array.from({ length: 4 + t.level * 2 }, (_, i, a) => { const g = (i / (4 + t.level * 2)) * Math.PI * 2; return line(`M${n(80 + Math.cos(g) * 23)} ${n(32 + Math.sin(g) * 23)}L${n(80 + Math.cos(g) * 29)} ${n(32 + Math.sin(g) * 29)}`, "#ffdf9a", 2); }).join("") + shape("M44 80V66h72v14Z", t.st(), INK, 1.8) + shape("M54 66V56h52v10Z", t.st(), INK, 1.8) + shape("M68 56q12 9 24 0l-3 6h-18Z", t.gd(), INK, 1.4) + shape("M76 56q4-9 8 0Z", t.glow, INK, 1) + t.has(2, t.candle(50, 66) + t.candle(110, 66)) + t.has(3, [24, 136].map((x) => shape(`M${x - 6} 80V36l6-8 6 8V80Z`, t.st(), INK, 1.7) + line(`M${x} 46v8M${x - 3} 50h6M${x - 3} 60l6 6`, t.glow, 1.8)).join("")) + t.has(5, `<ellipse cx="80" cy="32" rx="38" ry="9" fill="none" stroke="${t.glow}" stroke-width="1.8" stroke-dasharray="8 5" transform="rotate(-14 80 32)"/>`),
    wallDefense: (t) => { const h = 22 + t.level * 6; let o = shape(`M0 80V${80 - h}h160V80Z`, t.st(), INK, 2) + t.brick(0, 80 - h, 160, h, Math.max(3, Math.round(h / 8))); for (let x = 0; x < 160; x += 20) o += shape(`M${x} ${80 - h}v-8h11v8Z`, t.st(), INK, 1.6); return o + t.has(2, line(`M4 ${92 - h}h152`, IRON[1], 3)) + t.has(3, [22, 62, 98, 138].map((x) => shape(`M${x - 3} ${72 - h}l3-13 3 13Z`, t.ir(), INK, 1)).join("")) + t.has(4, t.lamp(40, 90 - h) + t.lamp(120, 90 - h)) + t.has(5, shape(`M70 ${86 - h}h20v12q-10 10-20 0Z`, t.c.lin([t.glow, darker(t.glow, 0.5)]), GOLD[1], 1.6)); },
    pathSpeed: (t) => { let o = shape("M66 30h26L132 80H30Z", t.c.lin(["#3a3f4a", "#1b1e25"]), INK, 1.8); [[72, 36, 7], [84, 40, 8], [68, 47, 9], [86, 52, 10], [60, 60, 12], [84, 64, 13], [106, 68, 11], [50, 73, 13], [80, 76, 14]].forEach((s) => (o += `<ellipse cx="${s[0]}" cy="${s[1]}" rx="${s[2]}" ry="${n(s[2] * 0.34)}" fill="${t.st()}" stroke="${INK}" stroke-width="1"/>`)); const posts = [[56, 32, 0.7], [102, 32, 0.7], [38, 48, 0.9], [122, 48, 0.9], [18, 68, 1.1], [142, 68, 1.1]]; o += posts.slice(0, 1 + t.level).map((p) => line(`M${p[0]} ${p[1] + 14 * p[2]}V${p[1]}`, IRON[1], 2.4) + t.lamp(p[0], p[1] - 3, p[2])).join(""); return o + t.has(5, t.c.glow(80, 28, 26, t.glow, 0.6)); },
  };

  const cache = {};
  function scene(bonus, level, faction) {
    const key = bonus + level + faction;
    if (cache[key]) return G.fresh(cache[key]);
    const t = tools(faction, level), art = (SCENES[bonus] || SCENES.storage)(t);
    const sky = t.c.lin(t.blood ? ["#1a0a12", "#34131d", "#160a0f"] : ["#0b1120", "#1b2a45", "#0d131f"]);
    return (cache[key] = `<svg class="structure-art" viewBox="0 0 160 92" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>${t.c.defs}</defs><rect width="160" height="92" fill="${sky}"/><g fill="#fff" opacity=".5"><circle cx="20" cy="10" r=".8"/><circle cx="52" cy="6" r=".6"/><circle cx="112" cy="9" r=".9"/><circle cx="146" cy="14" r=".6"/></g><path d="M0 78h160v14H0Z" fill="${t.blood ? "#12070b" : "#0a0f18"}"/>${art}</svg>`);
  }

  window.WB_STRUCTURE_ART = { scene };
})();
