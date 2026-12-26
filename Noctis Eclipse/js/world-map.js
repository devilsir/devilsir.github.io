/* NOCTIS ECLIPSE — Mapa ilustrado das 10 regiões e cenas dos eventos de caçada.
   Usa as mesmas peças dos cenários de batalha (WB_BATTLE_SCENES.Kit). */
(function () {
  "use strict";

  const G = window.WB_RIG, B = window.WB_BATTLE_SCENES;
  const { n, mix, darker, lighter, fill, line, shape, poly, smooth } = G;
  const INK = "#05060a", W = 1120, H = 480;
  const esc = (v) => String(v == null ? "" : v).replace(/[&<>'"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[ch]);

  /* Base de cada marco (o desenho sobe a partir daqui; o nome fica embaixo). */
  const NODES = [
    [124, 356], [208, 192], [316, 358], [408, 198], [514, 358], [606, 190], [714, 372], [806, 186], [910, 344], [1002, 180],
  ];
  /* Trilhas em "S" entre marcos vizinhos. */
  const ROUTES = NODES.slice(1).map((q, i) => { const p = NODES[i], dx = q[0] - p[0], dy = q[1] - p[1]; return [p, [p[0] + dx * 0.72, p[1] + dy * 0.2], [p[0] + dx * 0.2, p[1] + dy * 0.72], q]; });

  /* ---------- marcos: desenhados em torno de (0,0), com cerca de 110×100 ---------- */
  const at = (x, y, s, art) => `<g transform="translate(${n(x)} ${n(y)}) scale(${s})">${art}</g>`;
  const MARKS = {
    blackthorn(K) {
      const { c } = K, wall = ["#1a2130", "#46546e", "#7c8ea8"], roof = ["#10131d", "#2d3852", "#55678c"], red = ["#191018", "#442b3c", "#7a5666"], warm = "#ffb454";
      return at(-38, 0, 0.3, B.house(K, 0, 0, 170, 130, wall, roof, warm, { chimney: 1 })) + at(40, 2, 0.31, B.house(K, 0, 0, 170, 126, wall, red, warm, { steep: 1 })) +
        c.glow(0, -66, 26, "#8fd6ff", 0.8) + shape("M-15 4V-44H15V4Z", c.lin([wall[2], wall[1], wall[0]], "d"), INK, 2) + shape("M-10 -44V-78H10V-44Z", c.lin([wall[2], wall[0]], "h"), INK, 2) + shape("M-14 -77L0 -106L14 -77Z", c.lin([roof[2], roof[0]]), INK, 2) + line("M0 -106V-115M-4 -111H4", INK, 2.4) + shape("M-5 -52Q-3 -56 -3 -62Q0 -70 3 -62Q3 -56 5 -52Z", c.lin(["#f2fbff", "#8fd6ff"]), INK, 1.2) + K.ell(0, -28, 6, 6, warm, `stroke="${INK}" stroke-width="1.6"`) + shape("M-6 4V-10Q0 -19 6 -10V4Z", "#3b2417", INK, 1.6);
    },
    ashen(K) {
      const { c } = K, g = "#8dffb0", bone = "#e6dab4";
      return c.glow(0, -34, 48, g, 0.45) + K.tree(-42, 0, 25, -0.1, "#101a17", "#6fae92", 4, "#ff7a2c") + K.tree(42, 2, 27, 0.12, "#101a17", "#6fae92", 4, "#ff7a2c") + K.tree(-68, 6, 18, 0.1, "#16231e", null, 3) + K.tree(68, 8, 18, -0.1, "#16231e", null, 3) +
        [-1, 1].map((s) => { const d = `M${s * 4} -26C${s * 12} -36 ${s * 10} -50 ${s * 19} -62M${s * 11} -42C${s * 22} -46 ${s * 26} -54 ${s * 31} -58M${s * 11} -50C${s * 5} -58 ${s * 7} -64 ${s * 4} -72`; return line(d, INK, 6) + line(d, bone, 3.4); }).join("") + shape("M-9 -24Q-9 -36 0 -37Q9 -36 9 -24L6 -13Q0 -8 -6 -13Z", c.lin(["#fff6da", "#a8946a"]), INK, 1.8) + K.ell(-3.8, -24, 2.4, 2.4, g) + K.ell(3.8, -24, 2.4, 2.4, g) + shape("M-17 4L-13 -9H13L17 4Z", c.lin(["#93a99d", "#2b3831"]), INK, 2);
    },
    railway(K) {
      const { c } = K, lamp = "#cdeeff";
      return shape(smooth([[-70, 4], [-52, -30], [-22, -60], [10, -66], [42, -48], [62, -18], [72, 4]]), c.lin(["#76635c", "#41342f", "#1d1614"]), INK, 2.4) + fill("M-46 2L-36 -28L-14 -50L-22 -20L-26 2ZM34 -40L52 -18L58 2H40Z", "#a08a80", 'opacity=".3"') + shape("M-29 4V-26Q0 -62 29 -26V4Z", c.lin(["#a4958e", "#574b47"]), INK, 2.2) + fill("M-22 4V-23Q0 -50 22 -23V4Z", "#06080c") + c.glow(0, -15, 38, lamp, 0.8) + shape("M-13 4V-17Q0 -34 13 -17V4Z", c.lin(["#5f7988", "#15212a"]), INK, 1.8) + K.ell(0, -14, 5.6, 5.6, "#f4fcff", `stroke="${INK}" stroke-width="1.6"`) + fill("M-5 -28h10v-9h-10Z", "#2a3942") + line("M-7 5L-26 22M7 5L26 22", INK, 4.4) + line("M-7 5L-26 22M7 5L26 22", "#b7aaa2", 2.2) + line("M-14 8H14M-19 13H19M-25 19H25", "#6b4d36", 2.6) + line("M52 6V-26", INK, 4) + c.glow(52, -30, 14, "#ff4030", 0.9) + K.ell(52, -29, 4, 4, "#ff6a5a", `stroke="${INK}" stroke-width="1.6"`);
    },
    bloodmarket(K) {
      const { c } = K, red = "#ff4a64", wall = ["#1b0a12", "#5a2636", "#94505e"], roof = ["#12070d", "#3b1624", "#6e3244"];
      const stall = (x) => shape(`M${x - 18} 4V-8H${x + 18}V4Z`, c.lin(["#8d5b3a", "#3a2214"]), INK, 1.8) + [0, 1, 2, 3].map((i) => shape(`M${x - 20 + i * 10} -27h10v9q-5 5 -10 0Z`, i % 2 ? "#e6d8c0" : "#b3233a", INK, 1.4)).join("") + line(`M${x - 17} -18V-8M${x + 17} -18V-8`, INK, 2.4) + [-9, 0, 9].map((d, i) => K.ell(x + d, -11, 2.3, 3, ["#8fd0ff", "#ffc95a", "#c98bff"][i])).join("");
      const lamp = (x, y) => c.glow(x, y, 17, red, 0.85) + K.ell(x, y, 4.4, 5.2, c.rad(["#ffe2c0", "#ff6a6a", "#b3152f"]), `stroke="${INK}" stroke-width="1.4"`);
      return at(-40, 0, 0.32, B.house(K, 0, 0, 170, 150, wall, roof, "#ff9a5a", { steep: 1 })) + at(40, 0, 0.32, B.house(K, 0, 0, 170, 150, wall, roof, "#ff9a5a", { steep: 1 })) + shape("M-17 4V-28Q0 -52 17 -28V4H10V-24Q0 -40 -10 -24V4Z", c.lin(["#e0ab62", "#6d4119"]), INK, 2) + fill("M-10 4V-24Q0 -40 10 -24V4Z", c.lin(["#a02238", "#3a0813"])) + shape("M-6 -40Q0 -46 6 -40L4 -31Q0 -28 -4 -31Z", c.lin(["#fff0c2", "#b9812e"]), INK, 1.4) + line("M-62 -62Q-30 -44 0 -56T62 -62", INK, 1.8) + lamp(-42, -48) + lamp(-18, -47) + lamp(20, -47) + lamp(44, -49) + stall(-38) + stall(38);
    },
    hollowgrave(K) {
      const { c } = K, g = "#8ff0ff", st = ["#1f2536", "#56617a", "#a3b0c8"];
      const tomb = (x, y, s) => shape(`M${x - 6 * s} ${y}V${y - 13 * s}Q${x} ${y - 23 * s} ${x + 6 * s} ${y - 13 * s}V${y}Z`, c.lin([st[2], st[1], st[0]], "d"), INK, 1.6), cross = (x, y, s) => { const d = `M${x} ${y}V${y - 21 * s}M${x - 6 * s} ${y - 14 * s}H${x + 6 * s}`; return line(d, INK, 5.4 * s) + line(d, st[2], 2.8 * s); };
      return K.tree(-56, 0, 25, 0.12, "#0f1424", "#8894c4", 4) + c.glow(0, -20, 50, g, 0.5) + shape("M-34 4V-34H34V4Z", c.lin([st[2], st[1], st[0]], "d"), INK, 2.2) + shape("M-41 -33L0 -62L41 -33V-28H-41Z", c.lin([lighter(st[2], 0.2), st[1]]), INK, 2.2) + line("M0 -62V-76M-5 -70H5", INK, 4) + line("M0 -62V-76M-5 -70H5", st[2], 1.8) + [-27, -16, 16, 27].map((x) => shape(`M${x - 3} 2V-27H${x + 3}V2Z`, c.lin([lighter(st[2], 0.25), st[1]], "h"), INK, 1.4)).join("") + shape("M-8 4V-17Q0 -28 8 -17V4Z", c.lin(["#f2feff", g, "#2b7f96"]), INK, 1.8) + fill("M2 -46A6 6 0 1 0 6 -37A4.8 4.8 0 0 1 2 -46Z", g) + tomb(-49, 11, 1) + cross(-30, 15, 0.9) + cross(47, 9, 1.05) + tomb(62, 4, 0.9) + tomb(32, 16, 0.95);
    },
    silvermine(K) {
      const { c } = K, ice = "#a9e4ff";
      const gem = (x, y, s) => c.glow(x, y - 9 * s, 17 * s, ice, 0.7) + [[-5, 13, -20], [5, 14, 18], [0, 22, 0]].map((k) => `<g transform="translate(${x + k[0] * s} ${y}) rotate(${k[2]}) scale(${s})">${shape(`M-3 1V${-k[1] * 0.7}L0 ${-k[1]}L3 ${-k[1] * 0.7}V1Z`, c.lin(["#ffffff", ice, "#3f8fb8"], "h"), "#123a52", 1.1)}</g>`).join("");
      return shape("M-72 6L-48 -40L-28 -58L-8 -86L16 -62L40 -46L58 -22L74 6Z", c.lin(["#a3b8ca", "#51667b", "#212e3c"], "d"), INK, 2.4) + fill("M-48 -40L-28 -58L-8 -86L16 -62L40 -46L30 -44L14 -52L4 -44L-8 -60L-20 -44L-34 -46Z", "#f4faff") + line("M-54 -18L-44 -8L-48 2M42 -30L48 -18L42 -8", "#eaf6ff", 1.8) + c.glow(0, -14, 34, "#ffb860", 0.8) + fill("M-17 6V-22L-11 -30H11L17 -22V6Z", "#120b06") + line("M-15 6V-23M15 6V-23M-19 -24H19", INK, 7) + line("M-15 6V-23M15 6V-23M-19 -24H19", "#9a6e49", 4) + shape("M-4 -17h8l1.6 9h-11Z", "#ffd68a", INK, 1.4) + line("M-6 7L-13 20M6 7L13 20M-9 11H9M-12 16H12", "#6f7f90", 2) + gem(-38, 9, 1) + gem(38, 10, 1.1) + gem(58, 10, 0.8);
    },
    harbor(K) {
      const { c } = K;
      const sail = (x, y, w, h) => shape(`M${x - w} ${y}H${x + w}L${x + w * 0.9} ${y + h}L${x + w * 0.3} ${y + h - 3}L${x - w * 0.2} ${y + h + 2}L${x - w} ${y + h - 2}Z`, c.lin(["#7a3a4a", "#2a101b"]), INK, 1.4);
      return c.glow(-44, -62, 40, "#ffdf9a", 0.7) + fill("M-44 -61L-112 -86V-44Z", c.lin(["#ffe9b8@0", "#ffe9b8@0.5"], "h")) + shape("M-66 5Q-58 -11 -42 -11T-20 5Z", c.lin(["#8d5550", "#3a1a22"]), INK, 2) + shape("M-53 -9L-50 -53H-38L-35 -9Z", c.lin(["#f0d2c6", "#7d4a4c"], "h"), INK, 2) + fill("M-51 -28H-37L-36 -18H-52ZM-49.6 -47H-38.4L-38 -39H-50Z", "#9b2538") + shape("M-52 -53V-64H-36V-53Z", "#ffe9ae", INK, 1.8) + shape("M-55 -63L-44 -75L-33 -63Z", "#5d1e29", INK, 1.8) + K.ell(30, 12, 42, 4, "#0a0407", 'opacity=".6"') + line("M16 -4V-58M34 -4V-68M52 -4V-52", INK, 3.4) + sail(16, -54, 10, 19) + sail(16, -31, 13, 19) + sail(34, -64, 11, 21) + sail(34, -39, 15, 25) + sail(52, -48, 9, 17) + sail(52, -28, 11, 17) + shape("M-8 -10Q-2 8 6 10H60Q72 6 76 -14L64 -9H-1Z", c.lin(["#5d303a", "#190b11"]), INK, 2) + [12, 26, 40, 54].map((x) => K.ell(x, 1, 1.8, 1.8, "#9dffe0")).join("") + line("M-20 6L-8 18M-28 9L-16 21", "#6b4436", 3);
    },
    mountains(K) {
      const { c } = K, peak = (x, w, h) => fill(poly([[x - w, 5], [x, -h], [x + w * 0.1, 5]]), c.lin(["#9fbde6", "#4c6ea8"])) + fill(poly([[x, -h], [x + w, 5], [x + w * 0.1, 5]]), c.lin(["#6486bd", "#263e6c"])) + fill(poly([[x, -h], [x - w * 0.32, -h * 0.62], [x - w * 0.12, -h * 0.7], [x + w * 0.02, -h * 0.54], [x + w * 0.16, -h * 0.68], [x + w * 0.32, -h * 0.6]]), "#f6faff") + line(poly([[x - w, 5], [x, -h], [x + w, 5]], true), INK, 2.2);
      return c.glow(0, -74, 46, "#dfeaff", 0.7) + shape("M-3 -94L2 -83L-3 -74L2 -64L0 -54A20 20 0 1 1 -3 -94Z", c.rad(["#ffffff", "#a9c0ea"]), "#4a659c", 1.2) + shape("M5 -93A20 20 0 0 1 7 -55L9 -64L4 -74L9 -83Z", c.rad(["#ffffff", "#a9c0ea"]), "#4a659c", 1.2) + peak(-44, 32, 52) + peak(44, 34, 56) + peak(0, 40, 60) + shape("M-15 8Q-17 -9 0 -11Q17 -9 15 8L9 6L5 11H-5L-9 6Z", c.lin(["#ffffff", "#9fb0d2"]), INK, 1.8) + [-1, 1].map((s) => shape(`M${s * 12} -5C${s * 21} -9 ${s * 24} -18 ${s * 20} -27C${s * 31} -17 ${s * 28} -1 ${s * 15} 3Z`, c.lin(["#ffffff", "#8c9dc2"]), INK, 1.6)).join("") + K.ell(-6, -1, 3.2, 3.2, "#0a1630") + K.ell(6, -1, 3.2, 3.2, "#0a1630") + K.ell(-6, -1, 1.5, 1.5, "#9fe4ff") + K.ell(6, -1, 1.5, 1.5, "#9fe4ff");
    },
    capital(K) {
      const { c } = K, st = ["#221a30", "#5e4c78", "#a590c6"], v = "#d3a8ff", gold = "#e0b25e";
      const tower = (x, w, h, r) => shape(`M${x - w} 4V${-h}H${x + w}V4Z`, c.lin([st[2], st[1], st[0]], "h"), INK, 2) + shape(`M${x - w - 3} ${-h}L${x} ${-h - r}L${x + w + 3} ${-h}Z`, c.lin(["#8d54c4", "#331650"]), INK, 2) + line(`M${x} ${-h - r}v-7`, gold, 1.8) + K.win(x, -h + 9, w * 0.9, 9, v);
      return c.glow(0, -46, 56, v, 0.5) + tower(-48, 8, 42, 20) + tower(48, 8, 42, 20) + shape("M-42 4V-28H42V4Z", c.lin([st[2], st[1], st[0]]), INK, 2) + tower(-25, 9, 56, 24) + tower(25, 9, 56, 24) + shape("M-17 4V-60L0 -88L17 -60V4Z", c.lin([lighter(st[2], 0.15), st[1], st[0]]), INK, 2.2) + line("M0 -88V-100M-4 -96H4", gold, 2) + K.ell(0, -48, 10, 10, c.rad(["#ffffff", "#e2c6ff", "#8d4fd0"]), `stroke="${gold}" stroke-width="2"`) + line("M0 -58V-38M-10 -48H10M-7 -55L7 -41M7 -55L-7 -41", "#331650", 1.2) + shape("M-8 4V-18Q0 -30 8 -18V4Z", c.lin(["#7a2a58", "#2a0719"]), INK, 1.8) + [-35, 35].map((x) => K.win(x, -19, 6, 11, v)).join("");
    },
    rift(K) {
      const { c } = K, p = "#d27aff", rk = ["#1c1030", "#4a2d76", "#8d63c4"];
      const isle = (x, y, w) => shape(`M${x - w} ${y}L${x - w * 0.4} ${y - 5}H${x + w * 0.5}L${x + w} ${y}L${x + w * 0.3} ${y + w * 0.6}L${x} ${y + w * 1.1}L${x - w * 0.5} ${y + w * 0.5}Z`, c.lin([rk[2], rk[1], rk[0]]), INK, 1.8);
      const crystal = (x, y, s) => shape(`M${x - 4 * s} ${y}L${x - 2 * s} ${y - 14 * s}L${x} ${y - 20 * s}L${x + 3 * s} ${y - 13 * s}L${x + 4 * s} ${y}Z`, c.lin(["#ffffff", p, "#5a1f8c"], "h"), INK, 1.4);
      return c.glow(0, -46, 78, p, 0.7) + isle(-54, -44, 15) + isle(54, -52, 16) + isle(-34, -78, 9) + isle(38, -86, 8) + shape("M-62 8L-34 -6L-10 0L12 -7L40 -3L64 8L30 17H-32Z", c.lin([rk[2], rk[1], rk[0]]), INK, 2.2) + line("M0 0L-12 7L-30 5M0 0L10 9L32 6", "#f3b6ff", 2) + shape("M0 -108L7 -84L2 -70L18 -50L20 -38L9 -20L4 -8L0 6L-4 -8L-10 -20L-20 -38L-17 -52L-3 -70L-7 -86Z", c.lin(["#ffffff", "#e9a8ff", "#7b2cc0"]), "#2a0a4a", 2.4) + fill("M0 -86L3 -70L13 -50L15 -39L6 -22L0 -4L-6 -22L-15 -39L-12 -51L-3 -70Z", "#120322") + shape("M-14 -41Q0 -57 14 -41Q0 -26 -14 -41Z", c.lin(["#fff4d6", "#ffcf73", "#c25a1c"]), "#1c0a04", 1.6) + K.ell(0, -41, 5.6, 6, "#c22a3c") + K.ell(0, -41, 1.6, 5, "#07030a") + crystal(-48, 8, 1.1) + crystal(47, 9, 1.2) + crystal(34, 12, 0.8);
    },
  };
  const TINT = { blackthorn: "#4f74ad", ashen: "#4f8f6e", railway: "#8d6a52", bloodmarket: "#a3324a", hollowgrave: "#5b6aa6", silvermine: "#a9cbe0", harbor: "#b34a50", mountains: "#c9defa", capital: "#7a52a8", rift: "#a04fe0" };

  /* ---------- terreno ---------- */
  function terrain() {
    const K = B.Kit("mapa-eclipse"), { c, R } = K, o = [];
    const coast = smooth([[40, 392], [34, 300], [78, 236], [84, 168], [150, 104], [252, 84], [338, 104], [430, 82], [540, 78], [640, 62], [742, 70], [838, 48], [946, 64], [1034, 48], [1092, 108], [1084, 200], [1046, 262], [1062, 336], [1034, 398], [950, 420], [856, 408], [806, 380], [744, 368], [690, 372], [636, 410], [570, 430], [470, 420], [400, 436], [310, 426], [226, 436], [140, 420], [80, 428]]);
    o.push(K.rect(0, 0, W, H, c.lin(["#0c1428", "#13213f", "#2a1526"], "d")), K.rect(0, 0, W, H, c.rad(["#a02a40@0.5", "#5a1428@0.2", "#5a1428@0"], 0.76, 0.98, 0.42)));
    { let d = "", e = ""; for (let i = 0; i < 210; i++) { const x = R() * W, y = 8 + R() * (H - 14), w = 9 + R() * 14, s = `M${n(x - w)} ${n(y)}q${n(w * 0.5)} -5 ${n(w)} 0t${n(w)} 0`; x > 620 && y > 330 ? (e += s) : (d += s); } o.push(line(d, "#6f93cf", 1.2, 'opacity=".28"'), line(e, "#ff9a90", 1.2, 'opacity=".36"')); }
    /* águas rasas, praia e terra */
    o.push(line(coast, "#7fb0e6", 34, 'opacity=".07"'), line(coast, "#8fc0f0", 20, 'opacity=".1"'), line(coast, "#cfe6ff", 9, 'opacity=".2"'), shape(coast, c.lin(["#3a4c4a", "#31414a", "#4a3d52", "#2f2740"], "h"), INK, 3), line(coast, "#d9c48f", 1.6, 'opacity=".7"'));
    o.push(`<clipPath id="${c.id}land"><path d="${coast}"/></clipPath><g clip-path="url(#${c.id}land)">`);
    NODES.forEach((p, i) => { const t = TINT[Object.keys(MARKS)[i]]; o.push(K.ell(p[0], p[1] - 24, 128, 104, c.rad([t + "@0.72", t + "@0.3", t + "@0"]))); });
    { let g = ""; for (let i = 0; i < 260; i++) { const x = R() * W, y = 60 + R() * 370; g += `M${n(x)} ${n(y)}l2 -4l2 4`; } o.push(line(g, "#dfe9d8", 0.9, 'opacity=".16"')); }
    /* rios */
    ["M306 92Q322 140 304 190T232 296T218 440", "M704 66Q716 130 706 190T624 300T598 432", "M902 52Q916 120 904 180T824 292T800 396"].forEach((d) => o.push(line(d, INK, 7, 'opacity=".5"'), line(d, "#6aa0dc", 4.4), line(d, "#d3eaff", 1.2, 'opacity=".7"')));
    /* serras, bosques e colinas longe dos marcos */
    const clear = (x, y, r) => NODES.every((p) => Math.hypot(p[0] - x, (p[1] - 28 - y) * 1.15) > r) && NODES.every((p) => Math.abs(p[0] - x) > 72 || y < p[1] - 6 || y > p[1] + 52);
    const things = [];
    for (let i = 0; i < 900; i++) { const x = 70 + R() * 990, y = 92 + R() * 330; if (!clear(x, y, 74)) continue; const kind = x > 520 && y < 262 ? "peak" : x < 420 ? "pine" : y > 300 ? "hill" : R() > 0.5 ? "pine" : "hill"; const gap = kind === "peak" ? 25 : 15; if (things.some((t) => Math.hypot(t[0] - x, (t[1] - y) * 1.6) < gap)) continue; things.push([x, y, kind, 0.8 + R() * 0.5]); }
    things.sort((a, b) => a[1] - b[1]).forEach(([x, y, k, s]) => {
      if (k === "peak") o.push(shape(poly([[x - 15 * s, y], [x, y - 25 * s], [x + 15 * s, y]]), c.lin(["#c3d3ea", "#5b6d8c", "#2c3750"], "d"), INK, 1.5), fill(poly([[x, y - 25 * s], [x - 6 * s, y - 14 * s], [x - 1 * s, y - 16 * s], [x + 3 * s, y - 12 * s], [x + 6 * s, y - 15 * s]]), "#ffffff"));
      else if (k === "pine") o.push(K.pine(x, y, 21 * s, x < 420 ? "#16302a" : "#221a30", x < 420 ? "#6fae92" : "#8d78b4"));
      else o.push(line(`M${n(x - 12 * s)} ${n(y)}Q${n(x)} ${n(y - 13 * s)} ${n(x + 12 * s)} ${n(y)}`, INK, 3.4), line(`M${n(x - 12 * s)} ${n(y)}Q${n(x)} ${n(y - 13 * s)} ${n(x + 12 * s)} ${n(y)}`, "#b9a3b4", 1.4), line(`M${n(x + 2 * s)} ${n(y - 3)}l${n(4 * s)} 3`, INK, 1.4, 'opacity=".6"'));
    });
    o.push("</g>");
    /* navio fantasma no mar vermelho, serpente marinha, rosa dos ventos e moldura */
    o.push(`<g transform="translate(1012 448)">${c.glow(0, -8, 46, "#ff8a7a", 0.35)}${line("M-7 0V-26M8 0V-21", INK, 2.6)}${shape("M-16 -24H1L-1 -9H-14ZM1 -20H16L14 -7H3Z", c.lin(["#d9c7cf@0.9", "#7d5a6a@0.7"]), INK, 1.4)}${shape("M-22 -3Q-18 7 -12 8H12Q19 6 23 -5L14 -2H-14Z", c.lin(["#6a3b48", "#1d0c13"]), INK, 1.8)}${line("M-30 11q6 -4 12 0t12 0t12 0t12 0t12 0", "#ffb0a4", 1.3, 'opacity=".6"')}</g>`);
    { const sx = 556, sy = 462, d = `M${sx - 46} ${sy + 6}q8 -22 18 0M${sx - 22} ${sy + 6}q10 -28 21 0M${sx + 6} ${sy + 6}Q${sx + 10} ${sy - 26} ${sx + 28} ${sy - 24}`; o.push(line(d, INK, 9), line(d, "#4d8a86", 5.6), line(d, "#a8e0d6", 1.4, 'opacity=".7"'), shape(`M${sx + 24} ${sy - 30}q14 -5 20 4l-7 2l5 4q-10 6 -18 -1Z`, "#5fa39c", INK, 1.8), K.ell(sx + 33, sy - 27, 1.5, 1.5, "#ffe08a")); }
    o.push(`<g transform="translate(52 60)">${c.glow(0, 0, 44, "#ffcf73", 0.3)}<circle r="27" fill="#0b0d16" fill-opacity=".72" stroke="#d5b26e" stroke-width="1.6"/><circle r="21" fill="none" stroke="#d5b26e" stroke-width="1" stroke-dasharray="2 4"/>${[45, 135, 225, 315].map((a) => `<g transform="rotate(${a})">${fill("M0 -18L3 0H-3Z", "#8d6f3c")}</g>`).join("")}${[0, 90, 180, 270].map((a) => `<g transform="rotate(${a})">${fill("M0 -34L5 0H0Z", "#ffe9b4")}${fill("M0 -34L-5 0H0Z", "#a97f38")}</g>`).join("")}${K.ell(0, 0, 4, 4, "#0b0d16", 'stroke="#ffe9b4" stroke-width="1.6"')}</g>`);
    o.push(shape("M424 14H696L714 28L696 42H424L406 28Z", c.lin(["#3b2a1c", "#1c130c"]), "#d5b26e", 1.8), line("M430 18H690M430 38H690", "#d5b26e", 0.8, 'opacity=".5"'), `<text x="560" y="33" text-anchor="middle" fill="#ffe9bf" font-family="Cinzel,Georgia,serif" font-size="13.5" font-weight="700" letter-spacing="2.4">DOMÍNIOS DO ECLIPSE OCO</text>`);
    o.push(`<rect x="7" y="7" width="${W - 14}" height="${H - 14}" rx="9" fill="none" stroke="#d5b26e" stroke-opacity=".5" stroke-width="1.6"/><rect x="12" y="12" width="${W - 24}" height="${H - 24}" rx="6" fill="none" stroke="#d5b26e" stroke-opacity=".22"/>`, [[7, 7, 1, 1], [W - 7, 7, -1, 1], [7, H - 7, 1, -1], [W - 7, H - 7, -1, -1]].map((k) => `<g transform="translate(${k[0]} ${k[1]}) scale(${k[2]} ${k[3]})">${line("M0 30Q4 4 30 0M0 18Q14 14 18 0", "#d5b26e", 2)}${K.ell(12, 12, 3, 3, "#ffe9b4")}</g>`).join(""));
    const marks = Object.values(MARKS).map((draw) => draw(K));
    return { defs: c.defs, land: o.join(""), marks, glow: (x, y, r, col, op) => c.glow(x, y, r, col, op), kit: K };
  }

  let base = null;
  const padlock = (x, y) => line(`M${x - 3.8} ${y - 2}v-3.4a3.8 3.8 0 0 1 7.6 0v3.4`, INK, 4.4) + line(`M${x - 3.8} ${y - 2}v-3.4a3.8 3.8 0 0 1 7.6 0v3.4`, "#dfe3f0", 2) + shape(`M${x - 6.6} ${y - 2.6}h13.2v10h-13.2Z`, "#c3a25f", INK, 1.6) + fill(`M${x - 1.2} ${y + 0.6}h2.4v3.6h-2.4Z`, INK);
  const cubic = (p) => `M${p[0].join(" ")}C${p.slice(1).map((q) => q.join(" ")).join(" ")}`;

  /* extra: { faction, bosses: [ids de regiões com chefe vencido] } */
  function renderMap(regions, selectedIndex, playerLevel, storyFlags, extra) {
    if (!base) { base = terrain(); base.halo = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => base.glow(NODES[i][0], NODES[i][1] - 20, 86, "#ffe2a0", 0.6)); base.flags = { moonborn: base.kit.c.lin(["#7fb0ff", "#2f5ba8", "#152c58"]), bloodbound: base.kit.c.lin(["#ff8a98", "#a81e38", "#4a0815"]) }; base.defs = base.kit.c.defs; }
    const flags = storyFlags || {}, won = (extra && extra.bosses) || [], blood = extra && extra.faction === "bloodbound";
    const open = (i) => playerLevel >= (regions[i]?.level || 1);
    const routes = ROUTES.map((p, i) => { const d = cubic(p), ok = open(i + 1); return ok ? line(d, INK, 6, 'opacity=".55"') + `<path class="map-route unlocked" d="${d}"/>` : `<path class="map-route locked" d="${d}"/>`; }).join("");
    /* Nome comprido vira duas linhas equilibradas, para a faixa não invadir a vizinha. */
    const split = (name) => { const w = name.split(" "); if (name.length < 16 || w.length < 2) return [name]; let best = null; for (let k = 1; k < w.length; k++) { const a = w.slice(0, k).join(" "), b = w.slice(k).join(" "), m = Math.max(a.length, b.length); if (!best || m <= best.m) best = { m, l: [a, b] }; } return best.l; };
    const node = (r, i) => {
      const [x, y] = NODES[i], ok = open(i), sel = i === selectedIndex, secret = !!flags["secret_" + r.id], boss = won.includes(i);
      const rows = split(r.name), wide = (Math.max(...rows.map((t) => t.length), 8) * 8.5) / 2 + 9, tall = rows.length * 15 + 6, mid = tall / 2;
      const flag = `<g transform="translate(${x + 50} ${y - 10})">${line("M0 12V-50", INK, 4.6)}${line("M0 12V-50", "#d9b775", 2.2)}${shape("M1 -49H30L23 -39L30 -28H1Z", base.flags[blood ? "bloodbound" : "moonborn"], INK, 1.8)}${blood ? fill("M12 -46q7 9 3 13q-3 3 -6 0q-4 -4 3 -13Z", "#ffe3e6") : fill("M13 -45a7 7 0 1 0 4 11a5.8 5.8 0 0 1 -4 -11Z", "#f1f7ff")}</g>`;
      return `<g class="map-node ${ok ? "unlocked" : "locked"}${sel ? " selected" : ""}${secret ? " has-secret" : ""}" tabindex="0" role="button" aria-label="${esc(r.name)} — ${ok ? "Nível " + r.level : "Bloqueada até o nível " + r.level}${boss ? ", chefe derrotado" : ""}${secret ? ", segredo descoberto" : ""}" data-action="select-region" data-region="${i}">` +
        `<rect class="map-hit" x="${x - 74}" y="${y - 104}" width="148" height="${142 + tall}" rx="16"/>` +
        (sel ? base.halo[i] + `<ellipse class="map-node-pulse" cx="${x}" cy="${y + 4}" rx="62" ry="17"/>` : "") +
        `<ellipse class="map-ground" cx="${x}" cy="${y + 5}" rx="60" ry="15"/>` +
        `<g class="map-art" transform="translate(${x} ${y})">${base.marks[i]}</g>` + (sel ? flag : "") +
        `<g class="map-plate"><path class="map-ribbon" d="M${n(x - wide)} ${y + 18}H${n(x + wide)}l7 ${mid}l-7 ${mid}H${n(x - wide)}l-7 ${-mid}Z"/>${rows.map((t, k) => `<text class="map-node-name" x="${x}" y="${y + 33 + k * 15}">${esc(t)}</text>`).join("")}` +
        `<text class="map-node-lvl" x="${x}" y="${y + 32 + tall}">${ok ? "Nível " + r.level + "+" : "Abre no nível " + r.level}</text></g>` +
        (ok ? "" : `<g transform="translate(${x} ${y - 14}) scale(1.5)">${padlock(0, 0)}</g>`) +
        (secret ? `<path class="map-secret-dot" d="M${n(x + wide - 1)} ${y + 8}l2.8 6l6.4 .7l-4.8 4.3l1.4 6.4l-5.8 -3.3l-5.8 3.3l1.4 -6.4l-4.8 -4.3l6.4 -.7Z"/>` : "") +
        (boss ? `<g transform="translate(${n(x - wide + 1)} ${y + 17})">${shape("M-6 -3Q-6 -10 0 -10Q6 -10 6 -3Q6 0 3.6 1.4V5H-3.6V1.4Q-6 0 -6 -3Z", "#f3e8cd", INK, 1.6)}${fill("M-3.8 -4h2.8v2.8h-2.8ZM1 -4h2.8v2.8h-2.8Z", INK)}</g>` : "") + "</g>";
    };
    /* a região escolhida é desenhada por último, por cima das vizinhas */
    const order = regions.map((r, i) => i).sort((a, b) => (a === selectedIndex) - (b === selectedIndex) || NODES[a][1] - NODES[b][1]);
    const svg = `<svg class="world-map-svg" viewBox="0 0 ${W} ${H}" role="group" aria-label="Mapa dos Domínios do Eclipse Oco"><defs>${base.defs}</defs>${base.land}${routes}${order.map((i) => node(regions[i], i)).join("")}</svg>`;
    const pills = regions.map((r, i) => { const ok = open(i), sel = i === selectedIndex; return `<button type="button" class="map-region-pill ${ok ? "unlocked" : "locked"}${sel ? " selected" : ""}${flags["secret_" + r.id] ? " has-secret" : ""}" data-action="select-region" data-region="${i}" aria-pressed="${sel}"><span class="pill-idx">${i + 1}</span><span class="pill-name">${esc(r.name)}</span><span class="pill-lvl">Nv. ${r.level}</span>${flags["secret_" + r.id] ? '<span class="pill-secret" aria-label="Segredo descoberto">★</span>' : ""}</button>`; }).join("");
    const mini = (art) => `<svg viewBox="-10 -12 20 20" width="18" height="18" aria-hidden="true">${art}</svg>`;
    return `<div class="world-map-frame"><div class="world-map-scroll">${G.fresh(svg)}</div><div class="world-map-region-pills" role="group" aria-label="Selecionar região de caçada">${pills}</div><div class="world-map-legend"><span>${mini(line("M-5 7V-10", "#d9b775", 2) + fill("M-4 -10H8L5 -5L8 0H-4Z", blood ? "#d43a54" : "#5b8ee0"))}Você está aqui</span><span>${mini(fill("M-6 -3Q-6 -10 0 -10Q6 -10 6 -3Q6 0 3.6 1.4V5H-3.6V1.4Q-6 0 -6 -3Z", "#f3e8cd") + fill("M-3.8 -4h2.8v2.8h-2.8ZM1 -4h2.8v2.8h-2.8Z", INK))}Chefe derrotado</span><span>${mini(fill("M0 -10l2.8 6l6.4 .7l-4.8 4.3l1.4 6.4l-5.8 -3.3l-5.8 3.3l1.4 -6.4l-4.8 -4.3l6.4 -.7Z", "#ffe08a"))}Segredo descoberto</span><span>${mini(padlock(0, -2))}Bloqueada</span></div></div>`;
  }

  /* ---------- cenas dos eventos ---------- */
  function wagon(K, dark) {
    const { c } = K, body = dark ? ["#0b0910", "#2a2434", "#5b5070"] : ["#4a525c", "#a7b3bf", "#ffffff"], trim = dark ? "#b3263f" : "#d5b26e", lit = dark ? "#ff5a6a" : "#ffcf75";
    const wheel = (x, r) => K.ell(x, 268, r, r, "#17120f", `stroke="${INK}" stroke-width="9"`) + K.ell(x, 268, r, r, "none", `stroke="${dark ? "#6b5a80" : "#a37b4a"}" stroke-width="5"`) + line([0, 45, 90, 135].map((a) => { const g = (a * Math.PI) / 180; return `M${n(x - Math.cos(g) * r)} ${n(268 - Math.sin(g) * r)}L${n(x + Math.cos(g) * r)} ${n(268 + Math.sin(g) * r)}`; }).join(""), dark ? "#6b5a80" : "#a37b4a", 4) + K.ell(x, 268, 7, 7, trim, `stroke="${INK}" stroke-width="2.4"`);
    const steed = (x, s) => `<g transform="translate(${x} 0) scale(${s} 1)">` + shape(smooth([[-78, 196], [-46, 176], [6, 176], [34, 158], [56, 116], [84, 104], [104, 128], [118, 146], [104, 158], [84, 150], [70, 178], [58, 212], [-60, 220]]), c.lin(dark ? ["#3b3346", "#0d0a12"] : ["#8a7a6c", "#2f2620"], "d"), INK, 3.4) + [[-62, 214], [-40, 216], [32, 212], [52, 206]].map((l, i) => shape(`M${l[0] - 8} ${l[1]}L${l[0] - 5 + (i % 2) * 8} 292H${l[0] + 9 + (i % 2) * 8}L${l[0] + 9} ${l[1]}Z`, c.lin(dark ? ["#2a2434", "#07050a"] : ["#6b5b4e", "#231c17"]), INK, 2.8)).join("") + fill("M36 160Q46 128 74 102Q58 104 44 124Q32 140 26 164Z", dark ? "#7a1a2c" : "#1c1511") + shape("M-78 194Q-108 206 -100 258Q-86 240 -72 214Z", dark ? "#7a1a2c" : "#1c1511", INK, 2) + shape("M78 106L82 88L92 104Z", dark ? "#2a2434" : "#6b5b4e", INK, 2) + c.glow(97, 126, dark ? 20 : 0.1, "#ff4a5a", 0.9) + K.ell(97, 126, 3.2, 3.2, dark ? "#ffb0b0" : "#0b0907") + "</g>";
    return line("M352 214H470", INK, 9) + line("M352 214H470", "#6b4d33", 4.6) + steed(470, 0.96) + shape("M116 226L104 118Q214 76 332 118L322 226Z", c.lin([body[2], body[1], body[0]], "d"), INK, 4) + shape("M94 122Q214 60 344 122L334 106Q214 40 104 106Z", c.lin([body[1], body[0]]), INK, 3.4) + line("M112 210H326M108 132H330", trim, 4) + [160, 218, 276].map((x) => K.win(x, 150, 32, 40, lit)).join("") + shape("M124 226H316V240H124Z", c.lin(["#5b3d2a", "#22150e"]), INK, 3) + wheel(152, 30) + wheel(290, 34) + c.glow(344, 146, 44, lit, 0.9) + shape("M338 134h12l3 22h-18Z", lighter(lit, 0.5), INK, 2.4) + (dark ? shape("M206 100L214 82L222 100L214 112Z", "#ff5a6a", INK, 2) : fill("M212 84A10 10 0 1 0 222 100A8 8 0 0 1 212 84Z", "#7f95ab"));
  }
  const candle = (K, x, y, s, col) => fill(`M${x - 5 * s} ${y}v${-26 * s}h${10 * s}v${26 * s}Z`, "#eadfc6") + K.c.glow(x, y - 34 * s, 34 * s, col || "#ffb45a", 0.85) + fill(`M${x} ${y - 48 * s}q${7 * s} ${11 * s} 0 ${20 * s}q${-7 * s} ${-9 * s} 0 ${-20 * s}Z`, "#fff1c2");
  /* objetos em quadro de 600×300 com o chão em y = 292 */
  const PROPS = {
    "caravana de prata": (K) => wagon(K, false),
    "carruagem negra": (K) => wagon(K, true),
    "adega sussurrante": (K) => {
      const { c } = K, barrel = (x, y, s) => K.ell(x, y, 46 * s, 46 * s, c.rad(["#a8754a", "#6b4429", "#2c190d"]), `stroke="${INK}" stroke-width="4"`) + K.ell(x, y, 39 * s, 39 * s, "none", 'stroke="#8f98a5" stroke-width="4"') + line([-22, -8, 8, 22].map((d) => `M${x + d * s} ${n(y - Math.sqrt(38 * 38 - d * d) * s)}V${n(y + Math.sqrt(38 * 38 - d * d) * s)}`).join(""), "#2c190d", 2, 'opacity=".7"');
      const face = (x, y, s) => c.glow(x, y, 50 * s, "#ff5a6e", 0.6) + fill(`M${x - 18 * s} ${y - 8 * s}l${13 * s} ${5 * s}l${-9 * s} ${6 * s}ZM${x + 18 * s} ${y - 8 * s}l${-13 * s} ${5 * s}l${9 * s} ${6 * s}Z`, "#ffc0b8") + line(`M${x - 13 * s} ${y + 14 * s}q${13 * s} ${11 * s} ${26 * s} 0`, "#ffc0b8", 3);
      return K.rect(20, 0, 560, 292, c.lin(["#3a2a26", "#1c1311"])) + line(Array.from({ length: 9 }, (_, r) => `M20 ${r * 34}H580` + Array.from({ length: 9 }, (_, k) => `M${40 + k * 64 + (r % 2) * 32} ${r * 34}v34`).join("")).join(""), "#0e0908", 2.4, 'opacity=".6"') + shape("M20 292V60Q300 -70 580 60V292H548V84Q300 -34 52 84V292Z", c.lin(["#7a675c", "#2c211d"]), INK, 4) + barrel(150, 244, 1) + barrel(250, 244, 1) + barrel(350, 244, 1) + barrel(450, 244, 1) + barrel(200, 162, 1) + barrel(300, 162, 1) + barrel(400, 162, 1) + face(300, 162, 1) + face(150, 246, 0.8) + face(450, 246, 0.8) + candle(K, 76, 292, 1) + candle(K, 524, 292, 1);
    },
    "santuário amaldiçoado": (K) => {
      const { c } = K, g = "#c98bff";
      return c.glow(300, 150, 170, g, 0.6) + [130, 470].map((x) => shape(`M${x - 24} 292V96L${x} 62L${x + 24} 96V292Z`, c.lin(["#7f74a0", "#3b3352", "#171225"], "d"), INK, 3.6) + line(`M${x - 10} 130l20 16l-20 16l20 16M${x} 196v34M${x - 9} 212h18`, lighter(g, 0.4), 4)).join("") + shape("M190 292L212 236H388L410 292Z", c.lin(["#8d82ae", "#4a4066", "#1d172c"], "d"), INK, 4) + shape("M222 236L236 206H364L378 236Z", c.lin(["#a298c0", "#574c76"], "d"), INK, 4) + shape("M264 206Q258 140 300 112Q342 140 336 206Z", c.lin(["#4a3a70", "#120c20"]), INK, 3.6) + shape("M276 166Q300 142 324 166Q300 192 276 166Z", c.lin(["#fff4d6", "#ffcf73", "#c25a1c"]), INK, 2.6) + K.ell(300, 166, 9, 10, "#b3203a") + K.ell(300, 166, 2.6, 8, "#07030a") + line("M284 206L292 250L280 270M322 236L314 262L324 284", g, 4) + [206, 234, 366, 394].map((x, i) => candle(K, x, i % 3 ? 236 : 292, 0.8, g)).join("");
    },
    "lua vermelha": (K) => K.moon(300, 132, 104, "#ff6a5e", "#6a0f1c") + [[150, 92], [196, 60], [424, 74], [462, 118], [120, 140]].map((b, i) => `<g transform="translate(${b[0]} ${b[1]}) scale(${1 + (i % 3) * 0.3})">${fill("M0 0Q-5 -8 -11 -6Q-19 -14 -27 -5Q-18 -7 -15 0Q-9 -3 -6 4Q-3 1 0 7Q3 1 6 4Q9 -3 15 0Q18 -7 27 -5Q19 -14 11 -6Q5 -8 0 0Z", "#0c0407")}</g>`).join("") + fill("M-420 300V270Q-250 236 -120 268T90 262T220 262T330 250T460 264T640 258T820 266T1020 262V340H-420Z", "#0c0407") + K.tree(150, 270, 48, -0.12, "#0c0407", null, 5) + K.tree(456, 272, 52, 0.12, "#0c0407", null, 5),
    "sombra viva": (K) => {
      const { c } = K;
      return c.glow(300, 160, 170, "#7a5cff", 0.4) + fill(smooth([[300, 34], [336, 52], [346, 92], [392, 112], [446, 96], [428, 132], [470, 146], [424, 166], [404, 214], [430, 262], [400, 292], [200, 292], [170, 262], [196, 214], [176, 166], [130, 146], [172, 132], [154, 96], [208, 112], [254, 92], [264, 52]]), c.lin(["#1c1530", "#07050d", "#000000"])) + line("M246 120Q200 180 214 280M354 120Q400 180 386 280M300 130Q292 210 300 288", "#4a3a7a", 3, 'opacity=".5"') + c.glow(280, 78, 28, "#c9b4ff", 1) + c.glow(320, 78, 28, "#c9b4ff", 1) + fill("M266 72L294 80L272 88ZM334 72L306 80L328 88Z", "#ffffff") + line("M274 108Q300 122 326 108", "#c9b4ff", 3.4) + [[196, 60], [420, 50], [150, 210], [456, 214]].map((p) => fill(smooth([[p[0], p[1] - 12], [p[0] + 9, p[1]], [p[0] + 2, p[1] + 14], [p[0] - 8, p[1] + 2]]), "#0b0814")).join("");
    },
    "totem partido": (K) => {
      const { c } = K, wd = ["#2a1a10", "#76502f", "#c39662"], head = (x, y, r, col) => `<g transform="translate(${x} ${y}) rotate(${r})">` + shape("M-42 34V-30H42V34Z", c.lin([wd[2], wd[1], wd[0]], "d"), INK, 4) + shape("M-42 -30L-60 -54L-24 -40L0 -58L24 -40L60 -54L42 -30Z", c.lin([wd[2], wd[1]]), INK, 3.6) + fill("M-30 -14L-6 -6L-26 6ZM30 -14L6 -6L26 6Z", col) + shape("M-22 16H22L14 28H-14Z", "#1a0f08", INK, 2.4) + fill("M-18 16l5 8l5 -8ZM8 16l5 8l5 -8Z", "#f3e8cd") + line("M-42 8H-32M32 8H42", col, 4) + "</g>";
      return K.ell(300, 292, 190, 16, "#0b0705", 'opacity=".6"') + c.glow(280, 150, 130, "#8fd0ff", 0.5) + shape("M250 292V196L268 206L284 190L302 204L322 192L334 200V292Z", c.lin([wd[2], wd[1], wd[0]], "d"), INK, 4) + line("M250 222H334M250 262H334", "#8fd0ff", 4) + line("M284 190L292 238L282 268L294 290", "#cfeaff", 3) + head(286, 128, -9, "#cfeaff") + head(424, 246, 74, "#5b7a94") + [[190, 280, 20], [356, 284, 14], [220, 288, 12], [496, 286, 16]].map((k) => shape(poly([[k[0] - k[2], k[1] + 8], [k[0] - k[2] * 0.4, k[1] - k[2] * 0.6], [k[0] + k[2] * 0.7, k[1] - k[2] * 0.3], [k[0] + k[2], k[1] + 8]]), c.lin([wd[2], wd[0]]), INK, 2.6)).join("") + [[262, 92], [330, 70], [368, 128]].map((p) => fill(`M${p[0]} ${p[1] - 9}l2.4 6.6l6.6 2.4l-6.6 2.4l-2.4 6.6l-2.4 -6.6l-6.6 -2.4l6.6 -2.4Z`, "#dff2ff")).join("");
    },
    "pomar sepulcral": (K) => {
      const { c } = K, st = ["#1f2536", "#56617a", "#a3b0c8"], fruit = (x, y) => c.glow(x, y, 20, "#ff5a78", 0.9) + line(`M${x} ${y - 12}V${y - 6}`, INK, 2) + shape(`M${x} ${y - 6}q10 -4 9 6q-2 10 -9 10q-7 0 -9 -10q-1 -10 9 -6Z`, c.rad(["#ffd9dd", "#ff4a68", "#7a0c22"], 0.36, 0.3, 0.8), INK, 1.8), grave = (x, s) => shape(`M${x - 20 * s} 292V${292 - 40 * s}Q${x} ${292 - 74 * s} ${x + 20 * s} ${292 - 40 * s}V292Z`, c.lin([st[2], st[1], st[0]], "d"), INK, 3) + line(`M${x} ${292 - 50 * s}v${26 * s}m${-8 * s} ${-18 * s}h${16 * s}`, INK, 3);
      return K.tree(150, 286, 66, 0.06, "#150f1a", "#8d78a8", 5) + K.tree(446, 286, 68, -0.08, "#150f1a", "#8d78a8", 5) + K.tree(300, 282, 58, 0.02, "#1c1522", "#8d78a8", 5) + [[96, 150], [142, 116], [196, 148], [232, 176], [282, 148], [322, 132], [356, 172], [402, 140], [448, 112], [494, 146], [522, 172], [170, 188], [424, 184]].map((p) => fruit(p[0], p[1])).join("") + grave(226, 1) + grave(376, 1.1) + grave(82, 0.8) + grave(520, 0.8);
    },
    "círculo de sal": (K) => {
      const { c } = K, pt = (i) => { const a = (i * 2 * Math.PI) / 5 - Math.PI / 2; return [300 + Math.cos(a) * 196, 228 + Math.sin(a) * 50]; }, star = [0, 2, 4, 1, 3].map(pt);
      return c.glow(300, 216, 210, "#bfe0ff", 0.4) + K.ell(300, 228, 236, 62, "none", 'stroke="#0a0c14" stroke-width="16"') + K.ell(300, 228, 236, 62, "none", 'stroke="#ffffff" stroke-width="8" stroke-dasharray="26 3 14 2"') + K.ell(300, 228, 196, 50, "none", 'stroke="#dfeaff" stroke-width="3.4" stroke-dasharray="10 6"') + line(poly(star), "#e9f2ff", 4) + fill("M300 90Q330 150 316 206Q300 226 284 206Q270 150 300 90Z", c.lin(["#dff0ff@0", "#bfe0ff@0.8", "#ffffff"])) + c.glow(300, 186, 60, "#ffffff", 0.7) + [0, 1, 2, 3, 4].map((i) => { const p = pt(i); return candle(K, n(p[0]), n(p[1] + 4), i ? 1 : 0.8, "#9fd0ff"); }).join("");
    },
  };
  /* personagens: quem aparece em cena (ids dos inimigos ou "npc:tipo") */
  const CAST = {
    "metamorfo ferido": ["enemy_16"], "emboscada de caçadores": ["enemy_2", "enemy_3"], "informante apavorado": ["enemy_0"], "alquimista viajante": ["npc:alchemist"],
    "guardião dos sinos cego": ["npc:bellkeeper"], "coro faminto": ["enemy_8", "enemy_9", "enemy_21"], "criança ao luar": ["npc:moonchild"], "duelista mascarado": ["npc:duelist"],
  };

  const propCache = {};
  function eventArtwork(event, region) {
    const subject = String((event && event.title) || "").split(":")[0].trim().toLowerCase();
    const scene = `<div class="event-scene${subject === "lua vermelha" ? " red-night" : ""}">${B.get((region && region.id) || "blackthorn", false).svg}</div>`;
    if (PROPS[subject]) {
      if (!propCache[subject]) { const K = B.Kit("ev" + subject), art = PROPS[subject](K); propCache[subject] = `<svg class="event-prop" viewBox="0 0 600 300" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><defs>${K.c.defs}</defs>${art}</svg>`; }
      return scene + G.fresh(propCache[subject]);
    }
    const cast = CAST[subject] || ["enemy_0"], art = window.WB_ENEMY_ART;
    return scene + `<div class="event-cast">${cast.map((id) => `<div class="event-actor${id === "npc:moonchild" ? " small" : ""}">${id.startsWith("npc:") ? art.npc(id.slice(4)) : art.render({ id }, {})}</div>`).join("")}</div>`;
  }

  window.WB_WORLD_MAP = { renderMap, eventArtwork, subjects: [...Object.keys(PROPS), ...Object.keys(CAST)] };
})();
