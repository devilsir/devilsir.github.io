/* Registered module: neighborhood-design */
(function(initialize) {
  if (window.VoicesModules) window.VoicesModules.define("neighborhood-design", initialize);
  else if (window.VOICES_MODULE_MODE) throw new Error("Module loader is missing");
  else initialize();
})(function() {
  (function() {
    "use strict";
    const V = window.V, C = V.Cozy, W = V.World, L = V.Living, T = 48, copy = (x) => JSON.parse(JSON.stringify(x));
    const p = (family, prop, x, y, size = 1, solid = false, meta = {}) => [family, prop, x, y, size, solid, meta];
    const b = (i, x, y, s2 = 1, solid = false, m = {}) => p("base", i, x, y, s2, solid, m), c = (i, x, y, s2 = 1, solid = false, m = {}) => p("cozy", i, x, y, s2, solid, m), w = (i, x, y, s2 = 1, solid = false, m = {}) => p("world", i, x, y, s2, solid, m), s = (i, x, y, size = 1, solid = true, meta = {}) => p("scene", i, x, y, size, solid, meta), u = (i, x, y, size = 1, solid = false) => p("culture", i, x, y, size, solid);
    const config = {
      hub: { paths: [[4, 6, 3, 4], [25, 6, 3, 4], [7, 7, 20, 2], [10, 9, 4, 5], [18, 9, 5, 5], [10, 12, 13, 3], [3, 15, 26, 3], [3, 18, 3, 3], [26, 18, 3, 3], [18, 4, 3, 4]], decor: [b(0, 2, 7, 1.4, true), b(0, 11, 2, 1.5, true), b(0, 20, 2, 1.5, true), b(0, 29, 9, 1.5, true), b(0, 2, 15, 1.6, true), b(0, 29, 16, 1.5, true), s(31, 10.5, 8, 1.6), s(31, 20, 8, 1.6), s(31, 11, 13, 1.4), s(31, 20, 13, 1.4), c(42, 3, 6, 1.4, true), w(2, 5, 10, 2.8), s(7, 5, 12, 1.7), s(8, 22, 12, 2.5, false, { layer: "ground" }), c(11, 24.5, 12, 1.1), b(5, 9, 7), b(5, 22, 7), s(0, 23, 15, 1.3), b(28, 6, 10, 1.1)], rugs: [], meeting: [12, 14], scenes: { "square-water-left": [12, 10, "scene", 2, 1.6, 2], "square-water-right": [20, 10, "scene", 3, 1.6, 1], "square-tea": [7, 13, "scene", 0, 1.4, 0], "square-news": [8, 6, "cozy", 43, 1.5], "square-guitar": [23, 13, "cozy", 12, 1.25] }, positions: { "parcel": [6, 13.5], "community-board": [9, 6], "note-01": [8, 12], "note-02": [22, 15], "hub-student": [24, 14], "resident-courier": [6, 14], "hub-record": [9, 12.7], "history-hub": [26, 18] }, anchors: [["observe-water", 17, 14, "observing", 16, 3], ["mail-sort", 6, 14, "working", 12, 1]], zones: [["Fonte e encontro", 11, 9, 10, 6], ["Caf\xE9 de bairro", 4, 10, 5, 4], ["Roda de m\xFAsica", 21, 12, 5, 5]] },
      library: { decor: [b(10, 2, 2.7, 2, true), b(10, 5, 2.7, 2, true), b(10, 8, 2.7, 2, true), b(10, 15, 2.7, 2, true), b(10, 18, 2.7, 2, true), b(10, 21, 2.7, 1.7, true), s(5, 10, 4.4, 2.2), c(1, 9, 5.7, 1.25, true), s(6, 4, 7.8, 2.2), s(4, 16, 8.2, 2.2), s(7, 19, 11.5, 1.4), b(28, 2, 12, 1.3), b(28, 21, 12, 1.3), s(23, 19, 5.2, 1.7)], rugs: [[2.5, 9.5, 6, 4.8, "#71604d"], [15, 9.6, 6.5, 4.8, "#55665b"]], meeting: [12, 10], scenes: { "reading-left": [4, 11, "cozy", 3, 1.3, 0], "reading-right": [17, 11, "cozy", 3, 1.3, 0], "library-recommend": [6, 5, "scene", 21, 1.3], "library-returns": [11, 5, "scene", 5, 1.7], "library-catalog": [18, 13, "scene", 29, 1.6], "library-culture": [20, 8, "scene", 21, 1.35] }, positions: { "room-librarian": [11, 6.3], "resident-archivist": [18, 6.7], "resident-amara": [4, 12], "library-desk": [12, 6.5], "work-backup": [19, 14], "history-library": [20, 11], "room-source-library": [21, 6], "room-terminal-library": [2, 6], "room-bonus-library": [20, 14] }, anchors: [["shelf-check", 7, 5.5, "working", 16, 3], ["catalog-work", 18, 7, "writing", 17, 3]], zones: [["Devolu\xE7\xE3o e empr\xE9stimo", 9, 4, 5, 4], ["Leitura individual", 2, 8, 6, 6], ["Leitura em grupo", 15, 8, 7, 6], ["Acervo cultural", 18, 3, 4, 6]] },
      park: { paths: [[12, 2, 2.5, 20], [4, 11, 12, 2], [14, 10, 11, 2], [14, 12, 8, 3], [5, 15, 10, 2], [8, 17, 6, 2]], pond: { x: 17, y: 4, w: 7, h: 6 }, decor: [b(0, 2, 3, 1.8, true), b(0, 6, 3, 1.8, true), b(0, 3, 15, 1.8, true), b(0, 24, 3, 1.6, true), b(0, 24, 12, 1.6, true), b(0, 23, 18, 1.8, true), w(5, 5, 16, 2.5, true), c(38, 8, 18, 0.9), c(39, 17, 4), c(39, 22, 9), c(40, 16.5, 7), c(40, 23, 9), c(41, 20, 5), c(41, 21, 8), s(31, 5, 9, 1.6), s(31, 9, 9, 1.2), s(25, 18, 13, 2), b(5, 11, 11)], rugs: [], meeting: [8, 12], scenes: { "park-reading": [7, 10, "scene", 0, 1.6, 0], "park-lake": [16, 9.5, "scene", 2, 1.6, 2], "park-picnic": [8, 16.5, "scene", 3, 1.4, 1], "park-sketch": [9, 6, "scene", 25, 1.6], "park-field": [20, 12.5, "scene", 21, 1.4] }, positions: { "resident-teacher": [7, 11.5], "resident-elder": [16, 11], "resident-elisa": [9, 7.3], "work-interview": [10, 15], "work-field-notes": [19, 15], "history-park": [23, 14] }, anchors: [["dog-owner", 8, 18, "observing", 18, 1]], zones: [["Observa\xE7\xE3o do lago", 16, 4, 9, 8], ["Caderno ao ar livre", 7, 5, 5, 4], ["Piquenique", 4, 15, 6, 5], ["Esta\xE7\xE3o de campo", 17, 12, 6, 5]] },
      market: { paths: [[12, 2, 5, 18], [3, 8, 24, 3], [3, 15, 24, 3], [3, 18, 24, 2]], decor: [w(2, 3, 3, 3.8), w(2, 21, 3, 3.8), w(2, 3, 10.5, 3.8), w(2, 21, 10.5, 3.8), s(12, 3.8, 5.3, 2.4), s(14, 21.5, 5.3, 2.4), s(13, 3.8, 12.7, 2.4), s(15, 21.5, 12.7, 2.4), c(35, 3, 5, 1), c(36, 7, 6, 1.1), c(36, 25, 6, 1.1), c(45, 3, 13.9, 1), u(0, 25, 11.4, 1.5), u(1, 24.5, 13.1, 1.2), u(6, 25, 4.7, 1.4), u(4, 21.3, 4.4, 1.1), s(27, 22, 17, 1.8), b(0, 2, 18, 1.5, true), b(0, 27, 18, 1.5, true)], rugs: [], meeting: [19, 10], scenes: { "market-food": [5, 13, "culture", 8, 1.7], "market-labels": [23, 6.4, "culture", 5, 1.5], "market-paper": [24, 17, "cozy", 24, 1.45], "market-rest": [10, 12, "scene", 0, 1.5, 0], "market-hair": [23, 13.5, "culture", 3, 1.4] }, positions: { "resident-vendor": [5, 5.3], "resident-viviane": [5, 12.7], "resident-bisa": [23, 12.7], "resident-dandara": [23, 5.3], "label-1": [8, 7], "label-2": [25, 7.5], "label-3": [8, 14], "work-labels": [9, 8], "work-community-mail": [20, 17], "cozy-book-07": [9, 15], "culture-book-01": [25.5, 14.5], "culture-book-04": [25.5, 8], "culture-book-05": [8, 13] }, anchors: [["fruit-arrange", 5, 5.3, "working", 17, 0], ["handwash-work", 3, 14.8, "working", 9, 3], ["braid-work", 23, 12.7, "working", 17, 0], ["braid-tools", 22, 12.7, "working", 12, 0], ["sewing-work", 22, 5.3, "working", 16, 0], ["fabric-check", 24, 5.3, "observing", 11, 0]], zones: [["Frutas e compras", 3, 3, 7, 5], ["Ateli\xEA de Dandara", 21, 3, 7, 6], ["Tabuleiro de Viviane", 3, 10, 7, 5], ["Oficina de Bisa", 21, 10, 7, 5], ["Jornal e correspond\xEAncia", 20, 16, 7, 3]] },
      garden: { paths: [[11, 2, 3, 16], [4, 8.5, 18, 1.6], [4, 14, 18, 1.6], [14, 5, 7, 2]], decor: [w(1, 5, 4.5, 2.5, true, { bed: 0 }), w(1, 16, 4.5, 2.5, true, { bed: 1 }), w(1, 5, 10.5, 2.5, true, { bed: 2 }), w(1, 16, 10.5, 2.5, true, { nursery: true }), s(16, 2.3, 5.2, 1.5), s(18, 2.4, 7.5, 1.3), s(17, 2.5, 12.3, 1.6), s(19, 20, 11.2, 1.8), c(6, 3.5, 8, 0.75), c(44, 7, 4.5, 0.8), c(44, 18, 4.5, 0.8), c(44, 7, 10.5, 0.8), c(44, 18, 10.5, 0.8), b(0, 2, 2.1, 1.6, true), b(0, 22, 2.1, 1.6, true), s(30, 20, 6, 2.1, false), s(31, 18, 16, 1.5)], rugs: [], meeting: [15, 15], scenes: { "garden-seeds": [21, 13, "scene", 19, 1.7], "garden-compost": [3, 14, "scene", 21, 1.15], "garden-rest": [20, 8, "scene", 0, 1.4, 0], "garden-turns": [9, 4, "cozy", 43, 1.4] }, positions: { "resident-gardener": [8, 8], "resident-maite": [20, 14.3], "bed-1": [7, 7.4], "bed-2": [18, 7.4], "bed-3": [7, 13.4] }, anchors: [["garden-inspect", 8, 5.5, "observing", 10, 1], ["garden-water", 18, 8, "watering", 12, 3]], zones: [["Ferramentas e \xE1gua", 2, 5, 3, 5], ["Canteiros de cuidado", 5, 4, 14, 10], ["Viveiro e sementes", 16, 10, 8, 5], ["Descanso \xE0 sombra", 19, 6, 4, 4]] },
      "chapter-1": { paths: [[5, 5, 3, 4], [25, 6, 3, 4], [5, 8, 23, 2], [14, 9, 4, 11], [3, 12, 10, 6], [20, 11, 6, 6]], decor: [s(8, 3, 13, 3, false, { layer: "ground" }), s(8, 6, 13, 3, false, { layer: "ground" }), b(25, 4, 13.5, 1.6, true), c(46, 3, 16, 0.9), c(46, 8, 16, 0.9), s(9, 9, 12, 1.7), s(11, 20, 12, 2), s(0, 10, 15, 1.5), b(0, 2, 9, 1.6, true), b(0, 29, 13, 1.6, true), s(31, 11, 6, 1.6), s(31, 21, 6, 1.6)], rugs: [], meeting: [11, 17], scenes: { "rhythm-tune": [7, 14, "cozy", 12, 1.2], "rhythm-listen": [11, 14, "scene", 3, 1.5, 1], "rhythm-program": [22, 13, "scene", 21, 1.4], "rhythm-rehearse": [5, 15, "world", 15, 1.3] }, positions: { "npc-1-0": [4, 14.8], "npc-1-1": [21, 15], "resident-percussionist": [7, 14.8], "c1_samba": [9, 10], "c1_capoeira": [23, 15], "c1_credit": [9, 17], "work-rhythm-workshop": [10, 12], "note-03": [9, 8.5], "note-04": [23, 11], "station-1": [16, 10] }, zones: [["Pequeno palco", 3, 12, 7, 5], ["Escuta e autoria", 20, 11, 5, 6]] },
      "room-1": { decor: [c(13, 3, 2, 2), c(13, 7, 2, 2), c(13, 16, 2, 2), c(13, 20, 2, 2), s(9, 2, 5, 1.8), s(9, 2, 10, 1.8), s(10, 6, 8, 1.8, false, { layer: "ground" }), s(10, 16, 8, 1.8, false, { layer: "ground" }), c(14, 7, 7, 1.2), c(46, 4, 8, 1), s(11, 16, 6.5, 2.2), s(7, 18, 12, 1.7), b(28, 21, 12, 1.2)], rugs: [[4, 6, 5, 4, "#77685a"], [16, 11, 5, 3.6, "#596a60"]], meeting: [14, 11], scenes: { "studio-tune": [5, 7, "cozy", 12, 1.35], "studio-record": [18, 8, "scene", 11, 1.5], "studio-pause": [17, 12, "scene", 2, 1.3, 2], "studio-credit": [11, 4, "cozy", 43, 1.5] }, positions: { "room-librarian": [18, 9.4], "resident-andre": [6, 8.8], "book-01": [9, 6], "book-02": [19, 5], "cozy-book-03": [6, 11] }, zones: [["Ensaio", 4, 5, 6, 6], ["Grava\xE7\xE3o e arranjo", 16, 5, 5, 6], ["Intervalo", 16, 11, 6, 4]] },
      "chapter-2": { paths: [[6, 6, 3, 4], [26, 6, 3, 4], [6, 8, 23, 2], [13, 9, 5, 11], [7, 10, 7, 4], [3, 14, 11, 4], [19, 11, 7, 6]], decor: [s(30, 4, 14, 3, false), s(20, 4, 15, 1.3), s(20, 7, 15, 1.3), s(20, 10, 15, 1.3), s(21, 5, 16.5, 1.1), s(21, 8, 16.5, 1.1), s(21, 11, 16.5, 1.1), s(0, 8, 10, 1.5), s(0, 11, 10, 1.5), b(0, 2, 10, 1.6, true), b(0, 29, 14, 1.6, true), s(31, 19, 3, 1.7), s(20, 21, 11, 1.8)], rugs: [], meeting: [23, 16], scenes: { "museum-courtyard": [10, 11, "scene", 0, 1.5, 0], "museum-label": [22, 13, "scene", 21, 1.4], "museum-visit": [10, 8, "cozy", 43, 1.5], "museum-culture": [24, 13, "culture", 17, 1.4] }, positions: { "resident-guide": [11, 12.5], "resident-jaci": [23, 14.5], "work-exhibition": [21, 15], "c2_mali": [4, 15.7], "c2_songhai": [7, 15.7], "c2_kongo": [10, 15.7], "note-05": [8, 13], "note-06": [22, 10], "culture-book-07": [25, 15.5] }, zones: [["Acolhimento da visita", 7, 10, 7, 4], ["Mali \xB7 Songhai \xB7 Kongo", 3, 14, 10, 4], ["Entrevista e contexto", 20, 10, 7, 7]] },
      "room-2": { decor: [s(23, 2, 3, 1.8), s(23, 5, 3, 1.8), s(23, 8, 3, 1.8), s(23, 18, 3, 1.8), s(23, 21, 3, 1.4), s(22, 4, 7, 2.3), c(17, 5, 7, 0.9), w(13, 17, 7, 2.2, true), s(20, 14, 5, 1.8), u(14, 14, 4.6, 1.6), s(7, 6, 12, 1.4), b(28, 2, 12, 1.2)], rugs: [[4, 11.5, 6, 3.5, "#75674f"]], meeting: [11, 11], scenes: { "archive-label": [18, 10.5, "scene", 21, 1.3], "archive-work": [6, 9.5, "scene", 22, 1.6], "archive-pause": [8, 12, "scene", 3, 1.3, 1], "archive-drawer": [11, 4, "scene", 21, 1.25], "archive-clothing": [15, 6.5, "scene", 21, 1.4] }, positions: { "room-librarian": [18, 12], "resident-rui": [6, 11], "book-03": [8, 6.5], "book-04": [19, 6.5], "cozy-book-05": [7, 11], "culture-book-08": [16, 8.5] }, zones: [["Conserva\xE7\xE3o", 3, 6, 7, 5], ["Vitrine documentada", 16, 6, 5, 6], ["Vestu\xE1rio e contexto", 13, 4, 4, 5]] },
      "chapter-3": { paths: [[5, 6, 3, 4], [25, 6, 3, 4], [5, 8, 23, 2], [14, 9, 4, 11], [4, 10, 8, 5], [18, 10, 8, 3], [19, 14, 6, 4]], decor: [s(24, 4, 11, 2.3), b(17, 21, 9, 1.6, true), s(25, 21, 11.5, 1.8), s(6, 20, 15, 2), s(31, 9, 7, 1.6), s(31, 20, 7, 1.6), b(0, 2, 11, 1.6, true), b(0, 29, 15, 1.5, true)], rugs: [], meeting: [10, 16], scenes: { "science-observe": [5, 12.5, "scene", 24, 1.6], "science-pause": [9, 15, "scene", 0, 1.5, 0], "science-notebook": [22, 15.5, "scene", 6, 1.4] }, positions: { "resident-technician": [7, 14], "npc-3-0": [5, 14], "npc-3-1": [21, 17], "work-experiment": [20, 13.5], "c3_johnson": [9, 10], "c3_carolina": [23, 13], "c3_reboucas": [7, 16.5], "note-07": [8, 11.5], "note-08": [23, 10] }, zones: [["Demonstra\xE7\xE3o aberta", 4, 10, 8, 5], ["Observar o c\xE9u", 20, 9, 6, 5], ["Registrar resultados", 19, 14, 6, 4]] },
      "room-3": { decor: [c(23, 2, 3, 1.8, true), c(23, 19, 3, 1.8, true), s(24, 4, 7, 2.4), s(24, 16, 7, 2.4), b(16, 18, 6.8, 1), c(22, 4.5, 7, 0.65), s(28, 10, 11.4, 1.8), c(45, 2, 11, 1), b(28, 21, 12, 1.1)], rugs: [], meeting: [11, 13], scenes: { "lab-sensor": [6, 9.5, "scene", 24, 1.55], "lab-notes": [18, 9.5, "scene", 6, 1.55], "lab-pause": [9, 12, "scene", 2, 1.25, 2], "lab-team": [11, 4, "cozy", 43, 1.5] }, positions: { "room-librarian": [18, 11], "resident-tomas": [6, 11], "book-05": [8, 6], "book-06": [19, 6], "cozy-book-01": [8, 11.8] }, zones: [["Sensor e compara\xE7\xE3o", 3, 6, 6, 5], ["Observa\xE7\xE3o biom\xE9dica", 16, 6, 6, 5], ["Discuss\xE3o dos resultados", 9, 11, 5, 3]] },
      "chapter-4": { paths: [[4, 6, 3, 4], [25, 5, 3, 5], [4, 8, 24, 2], [14, 9, 4, 11], [4, 10, 7, 5], [20, 11, 6, 6], [7, 16, 8, 2]], decor: [s(30, 4, 10, 3, false), c(24, 4, 11, 1.6, true), s(26, 6, 11, 2), c(25, 9, 10, 1.5), s(30, 20, 11, 3, false), s(27, 20.5, 12, 2), c(42, 4, 17, 1.4, true), b(0, 2, 12, 1.6, true), b(0, 29, 16, 1.6, true), s(31, 10, 6, 1.7)], rugs: [], meeting: [12, 16], scenes: { "news-kiosk": [7, 13, "scene", 26, 1.5], "news-discuss": [10, 15, "scene", 0, 1.5, 0], "news-corrections": [9, 11, "cozy", 25, 1.4] }, positions: { "resident-student2": [8, 14.7], "work-newsroom": [22, 14.5], "c4_racism": [8, 10], "c4_stereotype": [23, 11], "c4_context": [7, 16.5], "note-09": [5, 14], "note-10": [23, 15.5], "cozy-book-04": [9, 17.5] }, zones: [["Jornal e corre\xE7\xF5es", 4, 10, 7, 5], ["Entrevistas", 20, 11, 6, 6], ["Conversa sobre not\xEDcias", 8, 15, 5, 4]] },
      "room-4": { decor: [s(27, 4, 7, 2.3), s(26, 16, 7, 2.3), c(25, 5, 2.5, 2), c(26, 9, 3.3, 1.1), s(23, 20, 3.5, 1.6), s(7, 19, 12, 1.6), c(24, 2, 5, 1.4, true), b(28, 21, 12, 1)], rugs: [[17, 11, 5, 4, "#67705e"]], meeting: [13, 11], scenes: { "editor-draft": [6, 9.5, "scene", 27, 1.6], "editor-correct": [11, 4, "cozy", 25, 1.4], "editor-pause": [18, 12, "scene", 2, 1.2, 2], "editor-reference": [18, 9.5, "scene", 26, 1.6] }, positions: { "room-librarian": [18, 11], "resident-otavio": [6, 11], "book-07": [8, 6], "book-08": [19, 6] }, zones: [["Entrevistas e edi\xE7\xE3o", 3, 6, 6, 5], ["Verifica\xE7\xE3o", 16, 6, 6, 5], ["Pausa do caf\xE9", 17, 11, 5, 4]] },
      "chapter-5": { paths: [[5, 6, 3, 4], [26, 6, 3, 4], [5, 8, 24, 2], [13, 9, 5, 11], [3, 10, 9, 4], [19, 10, 8, 4], [7, 14, 18, 3]], decor: [w(16, 3, 10, 2.6), s(28, 5, 12, 1.8), s(0, 9, 14, 1.5), s(1, 9, 16, 1.5), s(0, 12, 14, 1.5), s(30, 20, 10, 3, false), u(6, 24, 10, 1.6), u(4, 23, 11.5, 1.1), s(31, 10, 6, 1.7), b(0, 2, 14, 1.5, true), b(0, 29, 16, 1.5, true)], rugs: [], meeting: [11, 15.5], scenes: { "community-mural": [6, 12.5, "scene", 28, 1.4], "community-listen": [10, 14, "scene", 0, 1.4, 0], "community-proposal": [20, 12, "cozy", 43, 1.5], "community-access": [13, 11, "scene", 21, 1.25], "community-clothing": [25, 12.5, "culture", 20, 1.4] }, positions: { "resident-jamila": [7, 14], "c5_indigenous": [8, 10], "c5_access": [23, 14], "c5_participation": [9, 17], "note-11": [7, 16.5], "culture-book-03": [26, 15] }, zones: [["Mural e participa\xE7\xE3o", 3, 10, 9, 7], ["Proposta da comunidade", 19, 10, 3, 5], ["Vestu\xE1rio autoral", 23, 10, 5, 6]] },
      "room-5": { decor: [s(3, 7, 7, 1.3), s(3, 7, 10, 1.3), s(2, 15, 7, 1.3), s(2, 15, 10, 1.3), s(1, 10, 13, 1.3), s(1, 13, 13, 1.3), s(28, 4, 11, 1.8), s(28, 18, 11, 1.8), u(4, 19, 4.5, 1.5), u(6, 20, 6.3, 1.5), c(28, 10, 3, 1.6), b(28, 2, 12, 1.2)], rugs: [], meeting: [11, 9], scenes: { "assembly-listen": [8, 11, "scene", 2, 1.2, 2], "assembly-quiet": [18, 12.5, "scene", 0, 1.2, 0], "assembly-note": [5, 12.5, "scene", 28, 1.4], "assembly-turn": [11, 5, "cozy", 28, 1.4], "assembly-fashion": [19, 8.5, "culture", 20, 1.4] }, positions: { "room-librarian": [11, 6.5], "book-09": [5, 7], "book-10": [18, 5.5], "cozy-book-06": [4, 9], "culture-book-06": [19, 10] }, zones: [["Roda de escuta", 7, 6, 10, 8], ["Participa\xE7\xE3o escrita", 3, 11, 4, 4], ["Oficina de vestu\xE1rio", 18, 4, 4, 7]] },
      "chapter-6": { paths: [[6, 6, 3, 4], [26, 6, 3, 4], [6, 8, 23, 2], [14, 9, 4, 11], [4, 10, 8, 5], [19, 10, 7, 4], [18, 14, 7, 4]], decor: [s(30, 4, 10, 3, false), s(29, 5, 11, 2.2), s(23, 9, 11, 1.8), w(13, 21, 10, 2.1, true), s(22, 20, 15, 2.1), c(31, 23, 15, 1.2, true), s(31, 11, 6, 1.6), b(0, 2, 14, 1.6, true), b(0, 29, 15, 1.6, true)], rugs: [], meeting: [12, 16], scenes: { "central-catalog": [6, 13, "scene", 29, 1.5], "central-review": [22, 16, "cozy", 43, 1.4], "central-pause": [10, 15, "scene", 0, 1.5, 0] }, positions: { "work-human-review": [20, 17], "c6_dataset": [9, 10], "c6_logic": [23, 12.5], "c6_review": [22, 14], "note-12": [8, 14.5] }, zones: [["Cat\xE1logo p\xFAblico", 4, 10, 8, 5], ["Exposi\xE7\xE3o de registros", 20, 10, 5, 4], ["Revis\xE3o humana", 19, 14, 6, 4]] },
      "room-6": { decor: [w(24, 15, 3, 1.8, true), w(24, 18, 3, 1.8, true), w(24, 21, 3, 1.5, true), s(10, 15, 5.2, 2, false, { layer: "ground" }), s(10, 18, 5.2, 2, false, { layer: "ground" }), s(29, 4, 7.5, 2.2), s(22, 17, 8, 2.2), s(23, 20, 8, 1.6), c(31, 20, 11, 1.2, true), s(7, 10, 12, 1.4), b(28, 2, 12, 1.2)], rugs: [], meeting: [12, 12], scenes: { "control-catalog": [6, 10, "scene", 29, 1.5], "control-backup": [20, 12, "cozy", 31, 1.4], "control-review": [18, 10.5, "scene", 22, 1.5], "control-pause": [9, 12, "scene", 2, 1.2, 2] }, positions: { "room-librarian": [18, 12], "book-11": [8, 6.5], "book-12": [19, 6.5], "cozy-book-02": [7, 11.5] }, zones: [["Consulta p\xFAblica", 3, 7, 6, 5], ["Revis\xE3o e c\xF3pias", 16, 7, 6, 6], ["Equipamentos", 14, 3, 9, 3]] }
    };
    for (const [id, a] of Object.entries(config)) {
      const d = V.cozyLayouts[id];
      Object.assign(d, { decor: a.decor, rugs: a.rugs || [], zones: a.zones || [] });
      for (const key of ["paths", "pond", "meeting", "anchors"]) if (a[key]) d[key] = a[key];
      d.positions = { ...d.positions, ...a.positions };
      for (const o of d.scenes) {
        const z = a.scenes[o.id];
        if (z) {
          [o.x, o.y, o.family, o.prop, o.size] = z;
          if (z[5] !== void 0) o.dir = z[5];
        }
        if (o.kind === "seat" && !o.size) o.size = 1.25;
      }
      d.decor.forEach((row, i) => {
        row[6] = { id: "prop-" + id + "-" + i, ...row[6] };
        if (row[0] === "world" && row[1] === 2) row[6].layer = "ground";
        if (id === "market" && row[0] === "scene") {
          const links = { 12: [["fruit-arrange"], ["resident-vendor"]], 14: [["sewing-work", "fabric-check"], ["resident-dandara"]], 15: [["braid-work", "braid-tools"], ["resident-bisa"]] };
          if (links[row[1]]) [row[6].anchorIds, row[6].objectIds] = links[row[1]];
        }
        if (id === "garden" && Number.isInteger(row[6].bed)) row[6].anchorIds = row[6].bed === 0 ? ["garden-inspect"] : row[6].bed === 1 ? ["garden-water"] : [];
      });
    }
    const hostLinks = { library: { "library-returns": ["scene", 5, 10] }, "room-1": { "studio-record": ["scene", 11, 16] }, "room-2": { "archive-work": ["scene", 22, 4] }, "room-3": { "lab-sensor": ["scene", 24, 4], "lab-notes": ["scene", 24, 16] }, "room-4": { "editor-draft": ["scene", 27, 4], "editor-reference": ["scene", 26, 16] }, "room-5": { "assembly-note": ["scene", 28, 4] }, "room-6": { "control-catalog": ["scene", 29, 4], "control-review": ["scene", 22, 17], "control-backup": ["cozy", 31, 20] }, "chapter-3": { "science-observe": ["scene", 24, 4] }, "chapter-4": { "news-kiosk": ["scene", 26, 6] }, "chapter-6": { "central-catalog": ["scene", 29, 5] }, garden: { "garden-seeds": ["scene", 19, 20] }, market: { "market-food": ["scene", 13, 3.8], "market-labels": ["scene", 14, 21.5], "market-hair": ["scene", 15, 21.5] } };
    for (const [id, links] of Object.entries(hostLinks)) {
      const d = V.cozyLayouts[id];
      for (const [key, [family, prop, x]] of Object.entries(links)) {
        const scene = d.scenes.find((s2) => s2.id === key), row = d.decor.find((r) => r[0] === family && r[1] === prop && r[2] === x);
        if (scene && row) {
          scene.hostDecor = row[6].id;
          row[6].sceneIds = (row[6].sceneIds || []).concat(key);
        }
      }
    }
    V.cozyLayouts.library.scenes.push({ id: "library-music-section", kind: "shelf", x: 3.5, y: 5, family: "scene", prop: 21, size: 1.1, title: "Estante de m\xFAsica", text: "Composi\xE7\xE3o, arranjo, canto e circula\xE7\xE3o de conhecimentos. Escolha uma leitura.", readingIds: ["book-01", "book-02", "cozy-book-03"] }, { id: "library-science-section", kind: "shelf", x: 8.5, y: 5, family: "scene", prop: 21, size: 1.1, title: "Estante de ci\xEAncia e escrita", text: "Descobertas, registros e trabalho em equipe. Consulte as fontes de cada texto.", readingIds: ["book-05", "book-06", "cozy-book-01"] }, { id: "library-history-section", kind: "shelf", x: 16, y: 5, family: "scene", prop: 21, size: 1.1, title: "Estante de hist\xF3ria e mem\xF3ria", text: "Compare contextos documentados. Mali, Songhai e Kongo mant\xEAm suas hist\xF3rias distintas.", readingIds: ["book-03", "book-04", "cozy-book-05"] });
    const originals = { compose: C.compose.bind(C), prop: C.prop.bind(C), draw: C.drawObject.bind(C), load: V.Assets.load.bind(V.Assets), shelf: C.shelf.bind(C), init: W.init.bind(W), atlas: V.Atlas.signature.bind(V.Atlas) };
    const runtimeFields = new Set(["chat", "home", "waypoints", "route", "destination", "bubble", "reservations", "path", "group"]);
    V.SceneDesign = {
      version: 1,
      revision: 0,
      defaults: copy(V.cozyLayouts),
      raw: {},
      saved: {},
      layers: { ground: "Sobre o piso", object: "Objeto com profundidade", canopy: "Acima dos personagens" },
      hostDecor(d, scene) {
        return d.decor.find((row) => scene.hostDecor && row[6]?.id === scene.hostDecor || row[6]?.sceneIds?.includes(scene.id));
      },
      linkedScenes(d, row) {
        return d.scenes.filter((s2) => this.hostDecor(d, s2) === row);
      },
      asset(family, index) {
        return V.sceneAssets.find((a) => a.family === family && a.index === index);
      },
      rawMap(m) {
        const base = {};
        for (const k of ["id", "theme", "width", "height", "name", "chapter", "biome", "buildings"]) if (m[k] !== void 0) base[k] = copy(m[k]);
        base.objects = m.objects.map((o) => copy(Object.fromEntries(Object.entries(o).filter(([k, v]) => !runtimeFields.has(k) && typeof v !== "function"))));
        base.solids = [];
        base.decor = [];
        return base;
      },
      footprints(family, index, x, y, size, solid, owner) {
        if (!solid) return [];
        const a = this.asset(family, index), f = a?.solidFootprint;
        return (Array.isArray(f) ? f : f ? [f] : [{ x: 0.16, y: 0.55, width: 0.68, height: 0.35 }]).map((r) => ({ x: x + r.x * size, y: y + r.y * size, w: r.width * size, h: r.height * size, owner }));
      },
      addDecor(m, row, index) {
        const [family, prop, x, y, size = 1, solid = false, meta = {}] = row, id = meta.id || "prop-" + m.id + "-" + index, a = this.asset(family, prop), o = { id, family, prop, x: x * T, y: y * T, size: size * T, solid, rotation: meta.rotation || 0, flip: !!meta.flip, layer: meta.layer || a?.layer || "object", meta };
        m.decor.push(o);
        this.footprints(family, prop, o.x, o.y, o.size, solid, id).forEach((f) => {
          if (o.rotation || o.flip) {
            const corners = [[f.x, f.y], [f.x + f.w, f.y], [f.x, f.y + f.h], [f.x + f.w, f.y + f.h]].map(([px, py]) => {
              let xx = px - o.x - o.size / 2, yy = py - o.y - o.size / 2;
              if (o.flip) xx = -xx;
              for (let turn = 0; turn < o.rotation / 90; turn++) [xx, yy] = [-yy, xx];
              return [xx + o.x + o.size / 2, yy + o.y + o.size / 2];
            });
            const xs = corners.map((p2) => p2[0]), ys = corners.map((p2) => p2[1]);
            f = { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys), owner: id };
          }
          m.solids.push(f);
        });
      },
      drawDecor(ctx, o, cam = { x: 0, y: 0 }) {
        const x = o.x - cam.x, y = o.y - cam.y;
        ctx.save();
        if (o.rotation || o.flip) {
          ctx.translate(x + o.size / 2, y + o.size / 2);
          ctx.rotate((o.rotation || 0) * Math.PI / 180);
          if (o.flip) ctx.scale(-1, 1);
          C.prop(ctx, o.family, o.prop, -o.size / 2, -o.size / 2, o.size);
        } else C.prop(ctx, o.family, o.prop, x, y, o.size);
        ctx.restore();
      },
      drawScene(ctx, o, cam = { x: 0, y: 0 }) {
        if (o.scene.hostDecor && W.current?.decor.some((d) => d.id === o.scene.hostDecor)) return;
        const size = T * (o.scene.size || 1);
        C.prop(ctx, o.scene.family, o.scene.prop, o.x - size / 2 - cam.x, o.y - size * 0.79 - cam.y, size);
      },
      host(m, o, family = "scene", prop = 4, size = 1.15) {
        const px = o.x - size * T / 2, py = o.y - size * T * 0.78, id = "host-" + o.id;
        if (m.decor.some((d) => d.id === id)) return;
        m.decor.push({ id, family, prop, x: px, y: py, size: size * T, solid: true, linked: o.id });
        m.solids.push({ x: px + size * T * 0.17, y: py + size * T * 0.5, w: size * T * 0.66, h: size * T * 0.27, owner: id });
      },
      finalize(m) {
        const d = m.design;
        m.zones = d.zones || [];
        const activityPlaces = { "cozy-activity-cozy-activity-heat": [9.5, 9.5], "cozy-activity-cozy-activity-team": [11, 7], "cozy-activity-cozy-activity-music": [11, 6], "cozy-activity-cozy-activity-caption": [11, 8], "cozy-activity-cozy-activity-sketch": [10, 8], "cozy-activity-cozy-activity-craft": [8, 12] };
        for (const o of m.objects) {
          const z = d.positions?.[o.id] || activityPlaces[o.id];
          if (z) {
            o.x = z[0] * T + 24;
            o.y = z[1] * T + 24;
          }
          if (C.person(o)) {
            o.home = { x: o.x, y: o.y };
            const home = m.anchors.get("home-" + o.id);
            if (home) Object.assign(home, { x: o.x, y: o.y });
            o.route = [];
          }
          if (o.type === "reading") {
            if (m.id === "library") {
              o.hiddenVisual = true;
              o.collectionOnly = true;
              const shelf = o.reading.chapter <= 2 ? [5, 5.3] : o.reading.chapter <= 4 ? [8, 5.3] : [18, 5.3];
              if (!z) {
                o.x = shelf[0] * T + 24;
                o.y = shelf[1] * T + 24;
              }
            } else this.host(m, o, "scene", o.reading.kind === "book" ? 4 : 21, 1.15);
          }
          if (o.scene?.kind === "activity") {
            o.scene = { ...o.scene, family: "scene", prop: 21, size: 1.1 };
          }
          if (o.type === "workbench") this.host(m, o, "scene", m.id === "chapter-3" ? 24 : m.id === "chapter-4" ? 26 : m.id === "chapter-6" ? 22 : m.id === "market" ? 27 : 28, 1.45);
          if (o.type === "clue") this.host(m, o, "scene", 20, 1.15);
        }
        for (const o of m.objects.filter((o2) => o2.type === "animal")) C.prepareAnimal(m, o);
        for (const o of m.objects.filter((o2) => C.person(o2) && !d.positions?.[o2.id] && L.blocked(m, o2.x, o2.y, 9))) {
          const place = C.safe(m, o.x / T - 0.5, o.y / T - 0.5, m.objects.filter((other) => other !== o && C.person(other)));
          o.x = place.x * T + 24;
          o.y = place.y * T + 24;
          o.home = { x: o.x, y: o.y };
          const home = m.anchors.get("home-" + o.id);
          if (home) Object.assign(home, o.home);
        }
        if (m.id === "library") for (const o of m.objects.filter((o2) => o2.type === "animal" && o2.species === 1)) {
          o.waypoints = [{ id: "cat-cushion", x: 6 * T + 24, y: 13 * T + 24, state: "sleeping", duration: 28 }];
          o.x = o.waypoints[0].x;
          o.y = o.waypoints[0].y;
        }
        m.layoutRevision = this.revision;
        m.cache = null;
      },
      preview(id, design) {
        if (!this.raw[id]) throw Error("Este cen\xE1rio ainda n\xE3o foi carregado.");
        const m = copy(this.raw[id]), old = C.layouts[id], state = V.state;
        C.layouts[id] = design;
        V.state = state ? copy(state) : this.previewState();
        try {
          C.compose(m);
          return m;
        } finally {
          C.layouts[id] = old;
          V.state = state;
        }
      },
      previewState() {
        return { version: 1, name: "Visita ao cen\xE1rio", character: "nia", cosmetic: "#27c8d8", grade: 6, map: "hub", unlocked: 1, completed: [], evidence: [], talked: [], minis: [], bonus: [], words: [], tools: [], achievements: [], flags: { prologueDone: true }, projects: [], dialogueHistory: [], seenChapters: [], playSeconds: 0 };
      },
      flood(m) {
        const seen = new Set(), queue = [];
        const known = new Map(), allowed = (x, y) => {
          if (x < 1 || y < 2 || x >= m.width - 1 || y >= m.height - 1) return false;
          const key = x + "," + y;
          let free = known.get(key);
          if (free === void 0) known.set(key, free = !L.blocked(m, x * T + 24, y * T + 24, 11));
          return free;
        };
        const passage = (x, y, dx, dy) => {
          for (let i = 1; i <= 6; i++) if (L.blocked(m, (x + dx * i / 6) * T + 24, (y + dy * i / 6) * T + 24, 11)) return false;
          return true;
        };
        const origin = m.design?.spawn || V.CoastalExploration?.regions[m.id]?.dock.land;
        const start = (m.maritime || m.capeRegion || m.salon || m.africanMuseum || m.coastalNavigation) && origin ? [Math.floor(origin[0]), Math.floor(origin[1])] : [Math.floor(m.width / 2), m.height - 4];
        if (allowed(...start)) queue.push(start);
        else for (let r = 1; r < 4 && !queue.length; r++) for (let y = start[1] - r; y <= start[1] + r && !queue.length; y++) for (let x = start[0] - r; x <= start[0] + r && !queue.length; x++) if (allowed(x, y)) queue.push([x, y]);
        for (let i = 0; i < queue.length; i++) {
          const [x, y] = queue[i], key = x + "," + y;
          if (seen.has(key)) continue;
          seen.add(key);
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!seen.has(x + dx + "," + (y + dy)) && allowed(x + dx, y + dy) && passage(x, y, dx, dy)) queue.push([x + dx, y + dy]);
        }
        return [...seen].map((k) => {
          const [x, y] = k.split(",").map(Number);
          return { x: x * T + 24, y: y * T + 24 };
        });
      },
      validate(m) {
        const cells = this.flood(m), issues = [], range = (o) => o.type === "animal" ? 150 : o.interactionRange || 80;
        for (const o of m.objects) {
          if (o.scene?.kind === "conversation" || o.collectionOnly) continue;
          if (!cells.some((p2) => V.dist(p2, o) < range(o))) issues.push({ id: o.id, message: "Sem caminho at\xE9 " + (o.label || o.id), x: o.x, y: o.y });
          if (C.person(o) && L.blocked(m, o.x, o.y, 11)) issues.push({ id: o.id, message: "Pessoa sobre uma colis\xE3o: " + (V.content.characters[o.character]?.name || o.id), x: o.x, y: o.y });
        }
        for (const a of m.anchors.values()) if (!cells.some((p2) => V.dist(p2, a) < 56) && a.object?.scene?.kind !== "seat") issues.push({ id: a.id, message: "Atividade isolada: " + a.id, x: a.x, y: a.y });
        for (const g of m.chats) for (const target of [g.anchor0, g.anchor1]) if (target && [...m.anchors.values()].some((a) => a.object?.scene?.kind === "seat" && V.dist(a, target) < 32)) issues.push({ id: g.id, message: "A conversa est\xE1 sobre um assento reservado. Afaste o ponto de encontro.", x: target.x, y: target.y });
        const people = m.objects.filter((o) => C.person(o));
        for (let i = 0; i < people.length; i++) for (let j = i + 1; j < people.length; j++) if (V.dist(people[i], people[j]) < 23) issues.push({ id: people[i].id, message: "Pessoas ocupam o mesmo lugar: " + (V.content.characters[people[i].character]?.name || people[i].id), x: people[i].x, y: people[i].y });
        return { ok: issues.length === 0, cells: cells.length, issues };
      },
      normalise(doc) {
        if (!doc || doc.format !== "voices-scenes" || doc.version !== 1 || !doc.maps || typeof doc.maps !== "object" || Array.isArray(doc.maps)) throw Error("Use um arquivo de cen\xE1rios exportado por este editor.");
        if (JSON.stringify(doc).length > 2e6) throw Error("Arquivo de cen\xE1rios muito grande.");
        const clean = {};
        const finite = (v, min, max) => Number.isFinite(v) && v >= min && v <= max;
        for (const [id, input] of Object.entries(doc.maps)) {
          if (!Object.hasOwn(this.defaults, id)) throw Error("Cen\xE1rio desconhecido: " + id);
          const size = this.raw[id] || { width: id.startsWith("room-") || id === "library" ? 24 : id === "park" ? 28 : id === "market" ? 30 : id === "garden" ? 26 : 32, height: id === "park" ? 24 : id === "garden" ? 20 : id.startsWith("room-") || id === "library" ? 18 : 22 }, d = copy(this.defaults[id]);
          if (!input || typeof input !== "object" || Array.isArray(input)) throw Error("Configura\xE7\xE3o inv\xE1lida: " + id);
          for (const key of Object.keys(input)) if (["__proto__", "constructor", "prototype"].includes(key)) throw Error("Campo n\xE3o permitido.");
          const point = (x, y) => finite(x, 1, size.width - 1) && finite(y, 2, size.height - 1), asset = (f, i) => !!this.asset(f, i);
          if (input.decor) {
            if (!Array.isArray(input.decor) || input.decor.length > 1500) throw Error("Cat\xE1logo de objetos inv\xE1lido.");
            const propIds = new Set();
            d.decor = input.decor.map((row, i) => {
              if (!Array.isArray(row) || !asset(row[0], row[1]) || !point(row[2], row[3]) || !finite(row[4], 0.5, 12) || row[2] + row[4] > size.width - 1 || row[3] + row[4] > size.height - 1 || typeof row[5] !== "boolean") throw Error("Objeto inv\xE1lido em " + id);
              const meta = row[6] || {}, uid = typeof meta.id === "string" ? meta.id.slice(0, 100) : "custom-prop-" + i;
              if (propIds.has(uid)) throw Error("Objetos com identificadores repetidos.");
              propIds.add(uid);
              if (![0, 90, 180, 270].includes(meta.rotation || 0)) throw Error("Rota\xE7\xE3o inv\xE1lida.");
              return [row[0], row[1], row[2], row[3], row[4], row[5], { sceneIds: Array.isArray(meta.sceneIds) ? meta.sceneIds.filter((k) => typeof k === "string" && this.defaults[id].scenes.some((s2) => s2.id === k)).slice(0, 8) : [], id: uid, rotation: meta.rotation || 0, flip: !!meta.flip, layer: Object.hasOwn(this.layers, meta.layer) ? meta.layer : this.asset(row[0], row[1])?.layer || "object", ...Number.isInteger(meta.bed) && meta.bed >= 0 && meta.bed <= 2 ? { bed: meta.bed } : {}, ...meta.nursery ? { nursery: true } : {}, anchorIds: Array.isArray(meta.anchorIds) ? meta.anchorIds.filter((k) => typeof k === "string" && (this.defaults[id].anchors || []).some((a) => a[0] === k)).slice(0, 8) : [], objectIds: Array.isArray(meta.objectIds) ? meta.objectIds.filter((k) => typeof k === "string" && Object.hasOwn(this.defaults[id].positions || {}, k)).slice(0, 8) : [] }];
            });
          }
          if (input.scenes) {
            if (!Array.isArray(input.scenes) || input.scenes.length > 100) throw Error("Intera\xE7\xF5es inv\xE1lidas.");
            const base = new Map(d.scenes.map((a) => [a.id, a])), seen = new Set();
            d.scenes = input.scenes.map((item) => {
              const original = base.get(item.id);
              if (typeof item.id !== "string" || seen.has(item.id) || !point(item.x, item.y) || !asset(item.family, item.prop) || !finite(item.size || 1, 0.5, 12) || typeof item.title !== "string" || item.title.length > 90 || typeof item.text !== "string" || item.text.length > 1600) throw Error("Intera\xE7\xE3o inv\xE1lida em " + id);
              seen.add(item.id);
              if (!original && !item.id.startsWith("custom-")) throw Error("Identificador de intera\xE7\xE3o n\xE3o reconhecido.");
              const kind = original?.kind || item.kind;
              if (!["seat", "notice", "instrument", "listening", "shelf", "catalog", "food", "plant", "test", "sketch", "editorial", "exhibit", "proposal", "backup", "labels"].includes(kind)) throw Error("Tipo de intera\xE7\xE3o n\xE3o reconhecido.");
              return { ...original || {}, id: item.id, kind, x: item.x, y: item.y, family: item.family, prop: item.prop, size: item.size || 1, dir: finite(item.dir, 0, 3) ? Math.round(item.dir) : 0, title: item.title, text: item.text };
            });
            for (const key of base.keys()) if (!seen.has(key)) throw Error("Falta uma intera\xE7\xE3o educativa: " + key);
          }
          if (input.positions) {
            if (typeof input.positions !== "object" || Array.isArray(input.positions) || Object.keys(input.positions).length > 300) throw Error("Posi\xE7\xF5es inv\xE1lidas.");
            const known = new Set([...(W.maps[id]?.objects || []).map((o) => o.id), ...(this.raw[id]?.objects || []).map((o) => o.id), ...Object.keys(this.objectRegistry?.[id] || {})]);
            d.positions = { ...d.positions };
            for (const [key, z] of Object.entries(input.positions)) {
              if (["__proto__", "constructor", "prototype"].includes(key) || known.size && !known.has(key) || !Array.isArray(z) || !point(z[0], z[1])) throw Error("Posi\xE7\xE3o inv\xE1lida em " + id + ": " + key);
              d.positions[key] = z.slice(0, 2);
            }
          }
          for (const key of ["paths", "rugs"]) if (input[key]) {
            if (!Array.isArray(input[key]) || input[key].length > 150) throw Error("Superf\xEDcies inv\xE1lidas.");
            d[key] = input[key].map((row) => {
              if (!Array.isArray(row) || !point(row[0], row[1]) || !finite(row[2], 0.5, size.width) || !finite(row[3], 0.5, size.height) || row[0] + row[2] > size.width - 1 || row[1] + row[3] > size.height - 1 || key === "rugs" && !/^#[0-9a-f]{6,8}$/i.test(row[4])) throw Error("Superf\xEDcie fora do cen\xE1rio: " + id);
              return row.slice(0, key === "rugs" ? 5 : 4);
            });
          }
          if (input.anchors) {
            if (!Array.isArray(input.anchors) || input.anchors.length > 100) throw Error("Atividades inv\xE1lidas.");
            d.anchors = input.anchors.map((row) => {
              if (!Array.isArray(row) || typeof row[0] !== "string" || !point(row[1], row[2]) || !finite(row[4], 1, 90) || !finite(row[5], 0, 3) || !["walking", "waiting", "sitting", "reading", "working", "observing", "playing", "writing", "watering", "drawing", "listening", "conversing"].includes(row[3])) throw Error("Destino de atividade inv\xE1lido.");
              return row.slice(0, 6);
            });
          }
          if (input.meeting) {
            if (!Array.isArray(input.meeting) || !point(...input.meeting)) throw Error("Ponto de encontro inv\xE1lido.");
            d.meeting = input.meeting.slice(0, 2);
          }
          clean[id] = d;
        }
        return clean;
      },
      document(maps = this.saved) {
        return { format: "voices-scenes", version: 1, game: "VOICES", maps: copy(maps) };
      },
      apply(maps, persist = true, baseline = null) {
        let clean;
        try {
          clean = this.normalise(this.document(maps));
        } catch (e) {
          return { ok: false, checks: {}, message: e.message };
        }
        const checks = {};
        if (baseline) {
          for (const [id, d] of Object.entries(maps)) if (JSON.stringify(d) === JSON.stringify(baseline[id])) clean[id] = C.layouts[id];
        }
        for (const [id, d] of Object.entries(clean)) {
          if (baseline && d === C.layouts[id]) continue;
          const result = baseline ? this.validateEditorMap(id, d, baseline[id]) : this.validate(this.preview(id, d));
          checks[id] = result;
          if (!result.ok) return { ok: false, checks, message: result.issues[0].message };
        }
        for (const [id, d] of Object.entries(clean)) C.layouts[id] = d;
        this.saved = copy(clean);
        this.revision++;
        const persisted = !persist || V.Save.write("scene-layouts", this.document());
        return { ok: true, checks, persisted };
      },
      load() {
        const saved = V.Save.read("scene-layouts", null);
        if (!saved) return;
        try {
          this.saved = this.restoreLayouts(saved);
          for (const [id, d] of Object.entries(this.saved)) C.layouts[id] = d;
        } catch (e) {
          this.saved = {};
          this.loadError = e.message;
        }
      },
      rebuild() {
        const current = W.current?.id || V.state?.map || "hub", position = V.Player.data && { x: V.Player.data.x, y: V.Player.data.y };
        W.init();
        V.Atlas.cache.clear();
        if (V.state && V.Game.screen === "game") W.load(current, position);
      }
    };
    const D = V.SceneDesign;
    const roomNames = { "room-1": "Est\xFAdio de Ensaio \xB7 grava\xE7\xE3o e arranjo", "room-2": "Arquivo do Museu \xB7 pesquisa e curadoria", "room-3": "Laborat\xF3rio Comunit\xE1rio \xB7 observa\xE7\xE3o em equipe", "room-4": "Reda\xE7\xE3o do Bairro \xB7 entrevistas e verifica\xE7\xE3o", "room-5": "Assembleia da Comunidade \xB7 escuta e propostas", "room-6": "Cat\xE1logo Central \xB7 restaura\xE7\xE3o e revis\xE3o" };
    C.compose = function(m) {
      if (roomNames[m.id]) m.name = roomNames[m.id];
      if (!D.raw[m.id]) D.raw[m.id] = D.rawMap(m);
      originals.compose(m);
      D.finalize(m);
    };
    C.prop = function(ctx, family, index, x, y, size = T) {
      if (family !== "scene") return originals.prop(ctx, family, index, x, y, size);
      const img = V.Assets.images["scene-props"];
      if (img) ctx.drawImage(img, index % 8 * 32, Math.floor(index / 8) * 32, 32, 32, Math.round(x), Math.round(y), size, size);
    };
    V.Hooks.around(V.Cozy, "drawObject", "neighborhood-design:drawObject:1", () => function(ctx, o, cam, t) {
      if (o.hiddenVisual) return;
      const x = o.x - cam.x, y = o.y - cam.y;
      if (o.type === "cozy" && o.scene.kind !== "conversation" && (o.scene.family === "scene" || o.scene.size)) {
        D.drawScene(ctx, o, cam);
        if (W.nearest?.id === o.id) L.marker(ctx, x, y, o.scene.kind === "seat" ? "\u2193" : "E", "#dccba0");
        return;
      }
      if (o.type === "reading") {
        ctx.fillStyle = V.state.readings.includes(o.reading.id) ? "#8abd8e" : "#e2bd76";
        ctx.fillRect(x + 12, y - 17, 4, 8);
        if (W.nearest?.id === o.id) L.marker(ctx, x, y, "L", "#e2c997");
        return;
      }
      if (o.type === "workbench") {
        if (W.nearest?.id === o.id) L.marker(ctx, x, y, V.state.sideQuests[o.mission]?.done ? "\u2713" : "E", "#c2d6a3");
        return;
      }
      return originals.draw(ctx, o, cam, t);
    });
    C.shelf = function(o) {
      if (!o.scene.readingIds) return originals.shelf(o);
      const readings = V.learning.readings.filter((r) => o.scene.readingIds.includes(r.id));
      V.UI.modal(o.scene.title, "ESTANTE DE CONSULTA", `<p>${V.escape(o.scene.text)}</p><div class="two-cols">${readings.map((r) => `<button class="book-card" data-scene-reading="${V.escape(r.id)}"><small>${V.escape(r.theme)}</small><strong>${V.escape(r.title)}</strong><span>Abrir leitura</span></button>`).join("")}</div>`);
      V.$$("[data-scene-reading]").forEach((button) => button.onclick = () => L.read(button.dataset.sceneReading, 0, () => C.shelf(o)));
    };
    V.Hooks.around(V.Assets, "load", "neighborhood-design:load:1", () => async function() {
      await Promise.all([originals.load(), this.loadEntries([["scene-props", "assets/tilesets/scene-props.png"]])]);
      return this.errors;
    });
    W.interactables = function() {
      return this.current.objects.filter((o) => !o.collectionOnly);
    };
    V.Atlas.signature = function(m) {
      return originals.atlas(m) + "|layout:" + D.revision + ":" + (m.layoutRevision || 0);
    };
    V.Hooks.around(V.Atlas, "landmark", "neighborhood-design:landmark:1", (atlasLandmark) => function(ctx, o, m) {
      if (o.hiddenVisual || o.type === "reading" || o.type === "workbench") return;
      if (o.type === "cozy" && o.scene?.kind !== "conversation") {
        D.drawScene(ctx, o);
        return;
      }
      return atlasLandmark(ctx, o, m);
    });
  })();
});
