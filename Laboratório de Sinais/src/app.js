import { locateVoice } from "./vad.js";
import { open, step, readAudio, recorder } from "./media.js";
import { inspect, compareHits } from "./audio.js";
import { hits, wav } from "./signals.js";
import { tabs, roi } from "./catalog.js";
import { time, chart, spectrum } from "./charts.js";
import { renderRows, editor, icon, $, escape as esc } from "./annotations.js";
import {
  crop,
  rectify,
  scan,
  stats,
  treat,
  optics,
  describeChange,
  movementPeaks,
} from "./frames.js";
import { recognize, alignText } from "./ocr.js";
import { download, subtitle } from "./export.js";
import {
  languages,
  unavailable,
  indeterminate,
  modes,
  vocabulary,
  exercise,
} from "./lips.js";
import { showEvaluation } from "./evaluation.js";
import { distance, scores } from "./validation.js";
const player = $("player"),
  still = $("still"),
  overlay = $("overlay"),
  nav = document.querySelector("nav");
let tab = 0,
  id = "",
  blob,
  media,
  url,
  life,
  task,
  recStop,
  recordID = 0,
  rows = [],
  a,
  b,
  motion,
  region,
  quad = [],
  picking = false,
  mode = "visual",
  lang = "pt",
  zoom = 1,
  pos = 0,
  pts = 0,
  from = 0,
  to = 1,
  epoch = 0,
  playing = false,
  ctx,
  source,
  loop,
  manualClock,
  stamp = 0,
  lipSelection = null,
  openRow = -1,
  report = "",
  trainingStop;
const D = () => media?.duration || 0,
  start = () => Number($("start").value),
  end = () => Number($("end").value);
const view = () => (tab === 4 ? mode : "both"),
  isVisual = () => media?.video && view() !== "audio";
const num = (n) => Number(n.toFixed(3)),
  fmt = (n) => n.toFixed(2).replace(".", ",");
const metric = (v, l) =>
  '<div class="metric"><b>' + v + "</b><small>" + l + "</small></div>";
const wrap = (body) => '<div class="pad form">' + body + "</div>";
const note = (s) => '<div class="info">' + s + "</div>";
const opt = (o, sel) =>
  Object.entries(o)
    .map(
      ([k, v]) =>
        '<option value="' +
        k +
        '" ' +
        (sel === k ? "selected" : "") +
        ">" +
        v +
        "</option>",
    )
    .join("");
const language = () =>
  '<label>Idioma do trecho<select id="lang">' + languages + "</select></label>";
function refreshEvidence() {
  const panel = $("evaluation");
  if (!panel) return;
  const writing = tab === 2;
  if (writing) {
    const manual = $("kind").selectedIndex === 1;
    $("deskew").disabled = manual;
    $("deskew").closest("label").hidden = manual;
    panel.hidden = !manual;
  }
  panel.querySelector("summary").textContent =
    "Por que a leitura é manual? · " + (lang === "pt" ? "PT-BR" : "English");
  panel.querySelector("p").textContent = writing
    ? "O OCR errou a transcrição de manuscritos reais e leu uma letra em um recorte sem texto, com papel e parte de uma mão. Confira o recorte antes de registrar sua leitura."
    : "O transcritor gerou texto em silêncio digital. A leitura visual ultrapassou o limite de erro. Em Comparar, as duas anotações são independentes.";
  showEvaluation(panel, lang, writing ? "writing" : mode);
}
const evaluation =
  '<details id="evaluation"><summary>Resultados dos testes</summary><p></p><div data-summary aria-live="polite"></div><a href="./tests/INDEPENDENTE.md" target="_blank" rel="noopener">Consultar o relatório dos testes</a></details>';
const changeLang = () => {
  refreshEvidence();
  if ($("lang")) {
    $("lang").value = lang;
    $("lang").onchange = () => {
      cancel();
      lang = $("lang").value;
      if (tab === 4) refreshEvidence();
      updateExercise();
      if (tab === 4) lipReview();
      if (tab === 2) $("kind").onchange();
    };
  }
};
const add = (
  name,
  t,
  to,
  mode,
  observed,
  limit,
  status = "Observação",
  other = {},
) => {
  const item = {
    name,
    t: num(t),
    to: num(to),
    mode,
    observed,
    limit,
    status,
    original: [num(t), num(to)],
    ...(media?.video ? { region: { ...region }, corners: [...quad] } : {}),
    ...other,
  };
  rows.push(item);
  return item;
};
const info = (s = "", error = false) => {
  $("feedback").className = error ? "error" : "";
  $("feedback").textContent = s;
};
function modal(title, html) {
  $("dialogTitle").textContent = title;
  $("dialogBody").innerHTML = html;
  $("dialog").showModal();
}
function draw() {
  const span = D() / zoom || 1;
  from = Math.max(0, Math.min(D() - span, pos - span * 0.5));
  to = from + span;
  $("seek").min = from;
  $("seek").max = to;
  $("zoom").textContent = zoom + "×";
  chart(
    $("plot"),
    a,
    motion,
    rows.filter((x) => x.mark).map((x) => x.t),
    from,
    to,
    start(),
    end(),
  );
  $("legend").textContent = a
    ? "Forma de onda"
    : motion
      ? "Movimento"
      : "Linha do tempo";
  $("eventLegend").hidden = !a;
  $("eventLegend").innerHTML = "<b></b>" + (tab === 1 ? "Picos" : "Batidas");
  $("summary").textContent = a
    ? "Áudio de " +
      a.start +
      " a " +
      a.end +
      " s, " +
      a.events.length +
      " candidatos. Pico " +
      a.max.toFixed(3) +
      " da escala digital. " +
      (motion
        ? "Curva violeta de movimento em " + motion.length + " quadros."
        : "")
    : motion
      ? motion.length + " quadros medidos."
      : "Linha do tempo sem análise acústica.";
  cursor();
}
function cursor() {
  $("seek").value = pos;
  $("cursor").style.left =
    Math.max(0, Math.min(100, ((pos - from) / (to - from)) * 100)) + "%";
  $("time").innerHTML =
    time(pos) + " <small>/ " + time(D()).replace(/\.000$/, "") + "</small>";
  if ($("pts")) $("pts").textContent = "Quadro " + time(Math.max(0, pts));
}
function list(j = -1, jump = false) {
  openRow = j;
  renderRows(rows, (i) => list(i, true), j);
  if (j >= 0) {
    let r = rows[j];
    if (jump) {
      if (r.t < start() || r.t >= end()) {
        $("start").value = r.t;
        $("end").value = Math.min(num(D()), num(Math.max(r.to, r.t + 2)));
      }
      if (r.settings && $("gamma")) {
        $("gamma").value = r.settings.gamma;
        $("contrast").value = r.settings.contrast;
        $("flip").checked = r.settings.flip;
      }
      if (r.region && isVisual()) {
        region = { ...r.region };
        quad = r.corners || [];
        roiControls();
      }
      seek(r.t);
    }
    editor(rows, j, D(), (i) => {
      list(i);
      info("Revisão salva nesta sessão.");
    });
    if (r.claim && typeof report === "function") {
      const button = document.createElement("button");
      button.textContent = "Rever classificação";
      button.onclick = () => report(r);
      $("editor").append(button);
    }
    if (r.t !== r.original[0]) {
      const original = document.createElement("button");
      original.textContent = "Ver evidência original · " + time(r.original[0]);
      original.onclick = () => seek(r.original[0]);
      $("editor").append(original);
    }
    if (r.peak != null) {
      const button = document.createElement("button");
      button.textContent = "Ir ao pico";
      button.onclick = () => seek(r.peak);
      $("editor").append(button);
    }
    $("list").scrollTop =
      $("editor").parentElement.offsetTop - $("list").offsetTop;
  }
  draw();
}
function unlock() {
  $("region").inert = $("settings").inert = $("track").inert = false;
  overlay.style.pointerEvents = "";
}
function cancel() {
  unlock();
  task?.abort();
  task = null;
  $("loading").hidden = true;
  $("analyze").disabled = !media;
}
async function job(msg, callback) {
  cancel();
  const ctrl = (task = new AbortController());
  $("region").inert = $("settings").inert = $("track").inert = true;
  overlay.style.pointerEvents = "none";
  info(msg);
  $("loading").hidden = false;
  $("analyze").disabled = true;
  const progress = (v) => {
    if (!ctrl.signal.aborted)
      document.querySelector("progress").value = Math.max(0, Math.min(1, v));
  };
  progress(0.01);
  try {
    await callback(ctrl.signal, progress);
    if (task === ctrl) info(media?.warning || "");
  } catch (e) {
    if (!ctrl.signal.aborted) {
      info(e.message || "Não foi possível ler o trecho.", true);
    }
  } finally {
    if (task === ctrl) {
      unlock();
      task = null;
      $("loading").hidden = true;
      $("analyze").disabled = !media;
    }
  }
}
function pause() {
  playing = false;
  epoch++;
  player.pause();
  cancelAnimationFrame(loop);
  source?.stop();
  source = null;
  if (ctx) {
    ctx.close();
    ctx = null;
  }
  $("play").innerHTML = icon("play");
  $("play").ariaLabel = "Reproduzir";
}
function paint(f) {
  if (!f) return;
  pts = f.timestamp;
  still.hidden = false;
  still.getContext("2d").drawImage(f.canvas, 0, 0);
  cursor();
  if ($("matchCrop")) preview();
}
async function seek(t, dir = 0) {
  pause();
  if (!media) return;
  const seq = ++epoch;
  pos = Math.max(0, Math.min(t, D()));
  if (view() === "both" && player.src) player.currentTime = pos;
  if (pos < from || pos > to) draw();
  cursor();
  if (!isVisual()) return;
  try {
    const f = dir
      ? await step(media, pts, dir)
      : await media.video.getCanvas(
          Math.max(media.first, Math.min(pos, D() - 0.0001)),
        );
    if (seq !== epoch || !f) return;
    if (dir) {
      pos = f.timestamp;
      if (view() === "both") player.currentTime = pos;
    }
    paint(f);
  } catch (e) {
    if (seq === epoch)
      info("Falha na decodificação do quadro. " + e.message, true);
  }
}
function tick(t) {
  pos = t;
  if (pos > to || pos < from) draw();
  else cursor();
  if (pos >= stamp - 0.001) {
    seek(stamp);
    return false;
  }
  return true;
}
async function play() {
  if (!media || task || recStop) return;
  try {
    valid(start(), end(), view() === "audio" ? 60 : Infinity);
  } catch (e) {
    info(e.message, true);
    return;
  }
  if (playing) return seek(pos);
  if (pos < start() || pos >= end() - 0.002) pos = start();
  const seq = ++epoch,
    speed = +$("speed").value;
  playing = true;
  stamp = Math.min(D(), end());
  $("play").innerHTML = icon("pause");
  $("play").ariaLabel = "Pausar";
  try {
    if (view() === "visual") {
      // This branch only receives decoded video frames. The media element has no src.
      const at = pos;
      manualClock = performance.now();
      for await (const f of media.video.canvases(pos, stamp)) {
        const delay =
          ((f.timestamp - at) * 1000) / speed -
          (performance.now() - manualClock);
        if (delay > 0) await new Promise((r) => setTimeout(r, delay));
        if (seq !== epoch) return;
        paint(f);
        if (!tick(f.timestamp)) return;
      }
      if (seq === epoch) seek(stamp);
    } else if (view() === "audio") {
      ctx = new AudioContext();
      const context = ctx,
        at = pos;
      const input = await readAudio(media, pos, stamp, life.signal, () => {});
      if (seq === epoch && input.cancellation)
        info(
          "Os canais se cancelam na média. Ouvindo o primeiro canal neste modo.",
        );
      if (seq !== epoch) return;
      const buffer = context.createBuffer(1, input.data.length, input.rate);
      buffer.copyToChannel(input.data, 0);
      source = context.createBufferSource();
      source.buffer = buffer;
      source.playbackRate.value = speed;
      source.connect(context.destination);
      const initial = context.currentTime;
      source.start();
      function audioTick() {
        if (seq === epoch && tick(at + (context.currentTime - initial) * speed))
          loop = requestAnimationFrame(audioTick);
      }
      audioTick();
    } else {
      player.currentTime = pos;
      player.playbackRate = speed;
      await player.play();
      if (seq !== epoch) return;
      if (isVisual()) {
        still.hidden = true;
        function update(_, meta) {
          if (seq !== epoch) return;
          pts = meta.mediaTime;
          player.requestVideoFrameCallback(update);
        }
        player.requestVideoFrameCallback?.(update);
      }
      function nativeTick() {
        if (seq !== epoch) return;
        if (player.ended) {
          seek(stamp);
          return;
        }
        if (tick(player.currentTime)) loop = requestAnimationFrame(nativeTick);
      }
      nativeTick();
    }
  } catch (e) {
    if (seq === epoch) {
      pause();
      info("Reprodução indisponível. " + e.message, true);
    }
  }
}
function reset(keep = false) {
  cancel();
  pause();
  life?.abort();
  recordID++;
  recStop?.();
  recStop = null;
  $("stop").hidden = true;
  $("record").disabled = false;
  trainingStop?.();
  trainingStop = null;
  player.removeAttribute("src");
  player.load();
  if (url) URL.revokeObjectURL(url);
  url = null;
  blob = null;
  media = null;
  a = b = motion = null;
  region = null;
  quad = [];
  picking = false;
  zoom = 1;
  pos = pts = 0;
  still.width = overlay.width = 1;
  $("settings").oninput = null;
  origin = null;
  player.onloadedmetadata = null;
  if (!keep) {
    lipSelection = null;
    rows = [];
    lang = "pt";
    mode = "visual";
    report = "";
    id = "";
  }
  for (const key of [
    "extra",
    "settings",
    "mode",
    "region",
    "notes",
    "results",
    "format",
    "dialogBody",
  ])
    $(key).replaceChildren();
  $("file").value = "";
  $("filename").textContent = "Sem mídia";
  $("badge").hidden = true;
  $("display").hidden = true;
  $("empty").hidden = false;
  $("start").value = $("end").value = 0;
  $("speed").value = 1;
  for (const key of [
    "play",
    "mark",
    "after",
    "before",
    "analyze",
    "export",
    "plus",
    "minus",
    "seek",
    "in",
    "out",
  ])
    $(key).disabled = true;
  info();
  draw();
}
async function loadMedia(data = null, demo = "", keep = false) {
  if (keep && media)
    lipSelection = {
      start: start(),
      end: end(),
      pos,
      region: region || lipSelection?.region,
    };
  const requestedMode = tab === 4 && data && !demo ? { mode, lang } : null;
  reset(keep);
  if (requestedMode) ({ mode, lang } = requestedMode);
  id = demo;
  const owner = (life = new AbortController());
  if (!keep && !requestedMode)
    lang =
      ["letter", "cursive"].includes(id) || id.startsWith("en") ? "en" : "pt";
  await job("Abrindo mídia…", async (signal, progress) => {
    if (!data) {
      if (["keys", "car", "silent"].includes(id)) data = wav(id);
      else {
        let response = await fetch(
          "./demos/" + (id.startsWith("smile") ? "smile" : id) + ".webm",
          { signal },
        );
        if (!response.ok) throw Error("Demo indisponível.");
        data = await response.blob();
      }
    }
    signal.throwIfAborted();
    blob = data;
    const m = await open(data, owner.signal, view());
    signal.throwIfAborted();
    media = m;
    if (view() === "both") {
      url = URL.createObjectURL(data);
      player.src = url;
      player.onloadedmetadata = () => {
        if (
          owner === life &&
          Number.isFinite(player.duration) &&
          player.duration > m.duration &&
          player.duration - m.duration < 1
        ) {
          const all = end() === num(m.duration);
          m.duration = player.duration;
          if (all) $("end").value = num(m.duration);
          draw();
        }
      };
    }
    $("badge").hidden = !id;
    $("empty").hidden = true;
    $("filename").textContent = id
      ? tabs[tab][3][id]
      : tab === 4
        ? "Mídia de estudo"
        : data.name || "Gravação local";
    $("fileicon").innerHTML = icon(m.video ? "video" : "audio-lines");
    $("format").textContent = m.video
      ? m.width + " × " + m.height
      : (data.type.split("/")[1] || "Áudio").toUpperCase();
    $("start").value = 0;
    $("end").value = num(Math.min(m.duration, m.video ? 30 : 60));
    for (const key of [
      "play",
      "mark",
      "export",
      "plus",
      "minus",
      "seek",
      "in",
      "out",
    ])
      $(key).disabled = false;
    $("before").disabled = $("after").disabled = !m.video;
    $("display").hidden = !m.video;
    if (m.video) {
      still.width = overlay.width = m.width;
      still.height = overlay.height = m.height;
      $("stage").style.aspectRatio = m.width + "/" + m.height;
      $("stage").style.width =
        Math.min(1000, (390 * m.width) / m.height) + "px";
      region = roi(id, m.width, m.height, tab);
      roiControls();
    }
    controls();
    if (keep && lipSelection) {
      const sel = lipSelection;
      if (sel.start >= 0 && sel.start < m.duration && sel.end > sel.start) {
        $("start").value = sel.start;
        $("end").value = num(Math.min(m.duration, sel.end));
        if (m.video && sel.region) {
          region = { ...sel.region };
          updateBox();
        }
      }
    }
    await seek(
      keep && lipSelection
        ? Math.max(start(), Math.min(lipSelection.pos, end()))
        : 0,
    );
    signal.throwIfAborted();
    list();
    if (!id && D() > end() + 0.001 && tab !== 1)
      media.warning +=
        " Análise limitada ao trecho indicado. Selecione outros intervalos para continuar.";
  });
  if (owner !== life) return;
  if (media && tab < 2 && media.audio) {
    await analyze();
  } else if (media && tab < 2)
    info("Faixa de áudio ausente. Você pode marcar o vídeo manualmente.", true);
  else if (media && [2, 3, 5, 6].includes(tab) && !media.video)
    info("Esta bancada precisa de uma faixa de vídeo.", true);
  else if (!media && tab === 4 && blob) lipControls();
}
function switchTab(i, demo) {
  const reuse = !demo && !id && media && blob;
  tab = i;
  document.querySelector("h1").textContent = tabs[i][1];
  $("intro").textContent = tabs[i][2];
  Array.from(nav.children).forEach((n, k) =>
    n.setAttribute("aria-current", i === k),
  );
  return reuse
    ? loadMedia(reuse)
    : loadMedia(null, demo || Object.keys(tabs[i][3])[0]);
}

function overlayDraw() {
  const g = overlay.getContext("2d"),
    { x, y, w, h } = region;
  g.clearRect(0, 0, overlay.width, overlay.height);
  if ($("hideBox")?.checked) return;
  g.strokeStyle = "#15e7db";
  g.fillStyle = "#15e7db";
  g.lineWidth = (2 * overlay.width) / 660;
  if (quad.length) {
    g.beginPath();
    for (let p of quad) {
      g.lineTo(p.x, p.y);
      g.fillRect(p.x - 4, p.y - 4, 8, 8);
    }
    if (quad.length === 4) g.closePath();
    g.stroke();
  } else {
    g.strokeRect(x, y, w, h);
    for (let u of [x, x + w])
      for (let v of [y, y + h]) g.fillRect(u - 4, v - 4, 8, 8);
  }
}
function roiControls() {
  $("region").innerHTML =
    '<div class="row wrap"><small id="pts"></small><span class="grow"></span><label><input type="checkbox" id="hideBox">Ocultar região</label></div><details><summary id="dims"></summary><div class="pair">' +
    ["X", "Y", "Largura", "Altura"]
      .map(
        (k, i) =>
          "<label>" +
          k +
          '<input type="number" id="r' +
          i +
          '" min="0"></label>',
      )
      .join("") +
    "</div>" +
    (tab === 2
      ? '<button id="rectify">Marcar 4 cantos</button><small>Comece no superior esquerdo e siga no sentido horário.</small>'
      : "") +
    '</details><div id="matchCrop"></div>';
  $("hideBox").onchange = overlayDraw;
  if ($("rectify"))
    $("rectify").onclick = () => {
      picking = true;
      quad = [];
      info("Clique nos quatro cantos no sentido horário.");
      overlayDraw();
    };
  for (let i = 0; i < 4; i++)
    $("r" + i).onchange = () => {
      const v = [0, 1, 2, 3].map((j) => Math.round(+$("r" + j).value));
      if (
        v[0] >= 0 &&
        v[1] >= 0 &&
        v[2] > 0 &&
        v[3] > 0 &&
        v[0] + v[2] <= media.width &&
        v[1] + v[3] <= media.height
      ) {
        region = { x: v[0], y: v[1], w: v[2], h: v[3] };
        quad = [];
        picking = false;
        info();
      } else info("A região precisa caber no quadro.", true);
      updateBox();
    };
  updateBox();
}
function updateBox() {
  Object.values(region).forEach((x, i) => ($("r" + i).value = x));
  $("dims").textContent =
    "Recorte " +
    region.w +
    " × " +
    region.h +
    " px · arraste na imagem ou edite aqui";
  overlayDraw();
  preview();
}
function preview() {
  if (!isVisual() || !$("matchCrop")) return;
  if ([2, 3, 4, 5].includes(tab)) {
    const c = quad.length === 4 ? rectify(still, quad) : crop(still, region);
    const out = $("matchCrop");
    out.className = "pair";
    out.replaceChildren();
    const put = (name, can) => {
      let div = document.createElement("div");
      div.textContent = name;
      can.style.width = ($("mag")?.value || 1) * 100 + "%";
      div.style.overflow = "auto";
      div.style.maxHeight = "245px";
      div.append(can);
      out.append(div);
    };
    put(quad.length ? "Retificado" : "Recorte original", c);
    if (tab === 3 && $("gamma"))
      put(
        "Tratamento",
        treat(c, +$("gamma").value, +$("contrast").value, $("flip").checked),
      );
    else if (tab === 2 && $("detected")) {
      let pre = document.createElement("pre");
      pre.textContent = $("detected").textContent;
      out.append(pre);
    } else {
      let s = document.createElement("small");
      s.textContent =
        tab === 4
          ? "Boca · confira no quadro original."
          : "Ajuste a região e pause no quadro de interesse.";
      out.append(s);
    }
  }
}
let origin;
function point(e) {
  let b = overlay.getBoundingClientRect();
  return {
    x: Math.max(
      0,
      Math.min(
        overlay.width,
        Math.round(((e.clientX - b.left) * overlay.width) / b.width),
      ),
    ),
    y: Math.max(
      0,
      Math.min(
        overlay.height,
        Math.round(((e.clientY - b.top) * overlay.height) / b.height),
      ),
    ),
  };
}
overlay.onpointerdown = (e) => {
  if (!media) return;
  if (playing) {
    seek(pos);
    return;
  }
  if (picking) {
    quad.push(point(e));
    if (quad.length === 4) {
      picking = false;
      info();
      const xs = quad.map((p) => p.x),
        ys = quad.map((p) => p.y);
      region = {
        x: Math.min(...xs),
        y: Math.min(...ys),
        w: Math.max(...xs) - Math.min(...xs),
        h: Math.max(...ys) - Math.min(...ys),
      };
      try {
        updateBox();
      } catch (err) {
        quad = [];
        region = roi(id, media.width, media.height, tab);
        updateBox();
        info(err.message, true);
      }
    } else overlayDraw();
    return;
  }
  quad = [];
  origin = point(e);
  overlay.setPointerCapture(e.pointerId);
};
overlay.onpointermove = (e) => {
  if (!origin || !region) return;
  let p = point(e),
    w = Math.abs(p.x - origin.x),
    h = Math.abs(p.y - origin.y);
  if (w >= 3 && h >= 3) {
    region = { x: Math.min(origin.x, p.x), y: Math.min(origin.y, p.y), w, h };
    overlayDraw();
  }
};
overlay.onpointerup = overlay.onpointercancel = () => {
  origin = null;
  if (region) updateBox();
};
function audioResults(res, which = "", video = null) {
  let events = res.events,
    car = tab === 1,
    gaps = res.gaps.filter((x) => x.to - x.t >= 0.7),
    duration = res.end - res.start;
  const name = which ? "Trecho " + which : "Resumo do trecho";
  let html =
    '<div class="pad"><div class="row"><h3>' +
    name +
    '</h3><span class="grow"></span><small>' +
    time(res.start).replace(/\.000$/, "") +
    " – " +
    time(res.end).replace(/\.000$/, "") +
    '</small></div><div class="metrics">' +
    metric(events.length, car ? "Picos" : "Batidas candidatas") +
    metric(
      car ? (res.period ? fmt(res.period) + " s" : "—") : gaps.length,
      car ? "Intervalo mediano" : gaps.length === 1 ? "Pausa" : "Pausas",
    ) +
    metric(fmt(events.length / duration), car ? "Picos/s" : "Batidas/s") +
    "</div>";
  const text = car
    ? "Frequências dos picos em janelas de 2.048 amostras. Sem identificação de peça ou estimativa de RPM."
    : "Ataques acústicos podem incluir ruídos. Pausas são intervalos de pelo menos 0,70 s entre candidatos.";
  const warnings = [];
  if (res.cancellation)
    warnings.push("Cancelamento entre canais. A análise usa o primeiro canal.");
  if (res.clipped > 2)
    warnings.push("Amostras perto do limite digital. Possível saturação.");
  if (res.max > 0 && res.max < 0.02)
    warnings.push("Volume baixo. Confira os candidatos no áudio original.");
  if (res.max === 0) warnings.push("Silêncio digital no trecho.");
  if (res.coverage < 0.98)
    warnings.push(
      "A faixa tem lacunas. Evite inferir pausas nesses intervalos.",
    );
  if (warnings.length) html += note(warnings.join(" "));
  html +=
    "<p><small>Onda ajustada ao pico para visualização. Reprodução original preservada.</small></p>";
  const limit =
    "Limiar RMS " +
    Math.round(20 * Math.log10(res.gate)) +
    " dBFS em janelas de 10 ms. " +
    text +
    " " +
    warnings.join(" ");
  if (!events.length) {
    html += note(
      "<strong>Inconclusivo</strong> · Sem impulsos acima do limiar.",
    );
    add(
      "Sinal insuficiente",
      res.start,
      res.end,
      "Áudio",
      "Nenhum pico isolado.",
      limit,
      "Inconclusivo",
      { auto: true },
    );
  }
  let peaks = [];
  if (video) {
    peaks = movementPeaks(video.rows);
    html += note(
      "Violeta · movimento entre " +
        video.rows.length +
        " quadros. " +
        peaks.length +
        " picos locais de movimento. Pareamento em ±100 ms. Coincidência temporal não comprova a origem do som. Desvios podem indicar atraso ou ruído.",
    );
  }
  for (const e of events) {
    let pair = "";
    if (video) {
      let i = -1,
        gap = 0.1;
      for (let j = 0; j < peaks.length; j++) {
        const d = Math.abs(peaks[j] - e.t);
        if (d <= gap) {
          gap = d;
          i = j;
        }
      }
      pair =
        i < 0
          ? "Sem correspondência visual."
          : "Movimento em " + time(peaks.splice(i, 1)[0]) + ".";
    }
    add(
      (which ? which + " · " : "") +
        (car
          ? e.hz
            ? "Pico " + e.hz + " Hz"
            : "Pico sem frequência definida"
          : e.long
            ? "Possível ruído"
            : pair.startsWith("Sem")
              ? "Som sem par"
              : "Batida candidata"),
      e.t,
      e.to,
      video ? "Áudio e imagem" : "Áudio",
      "Nível RMS " +
        e.db +
        " dBFS." +
        (car
          ? e.hz
            ? " Frequência dominante próxima de " + e.hz + " Hz."
            : " Frequência indeterminada."
          : e.long
            ? " Energia prolongada. Possível interferência."
            : " Ataque curto.") +
        " " +
        pair,
      limit,
      "Hipótese",
      { auto: true, which },
    );
  }
  for (const t of peaks)
    add(
      "Movimento sem ataque detectado",
      t,
      t,
      "Imagem e áudio",
      "Mudança sem ataque correspondente.",
      "Movimento fora da região ou atraso podem afetar o resultado.",
      "Observação",
      { auto: true },
    );
  if (!car)
    for (const gap of gaps)
      add(
        "Pausa · " + fmt(gap.to - gap.t) + " s",
        gap.t,
        gap.to,
        "Áudio",
        "Intervalo sem novos ataques.",
        limit,
        "Observação",
        { auto: true },
      );
  if (id === "keys" || id === "sync") {
    let match = compareHits(
      events.map((x) => x.t),
      hits.filter((t) => t >= res.start && t < res.end),
    );
    html += note(
      '<strong>Conferência da demo</strong><br><span class="cyan">' +
        match.correct +
        ' detectadas</span> · <span class="amber">' +
        match.missing.length +
        (match.missing.length === 1 ? " perdida" : " perdidas") +
        " · " +
        match.extra.length +
        (match.extra.length === 1 ? " falso positivo" : " falsos positivos") +
        "</span><details><summary>Ver horários de referência</summary>Batidas em segundos · " +
        hits.join(", ") +
        ". Interferência em 3,87 s. Tolerância ±65 ms.<br>Perdas · " +
        (match.missing.join(", ") || "—") +
        "<br>Extras · " +
        (match.extra.map(num).join(", ") || "—") +
        "</details>",
    );
    for (const t of match.missing)
      add(
        "Batida perdida",
        t,
        t,
        "Referência sintética",
        "O gerador inseriu uma batida sem detecção.",
        "Referência restrita à demo.",
        "Confirmado pela fonte",
        { auto: true, source: "Gerador · src/signals.js" },
      );
  }
  if (car) {
    const hz = [...new Set(events.map((e) => e.hz).filter(Boolean))];
    html +=
      "<p>Frequências dominantes · " +
      (hz.join(", ") || "—") +
      ' Hz</p><canvas id="wave' +
      which +
      '" class="preview" style="height:88px"></canvas><canvas id="spec' +
      which +
      '" class="preview" aria-label="Espectrograma"></canvas><small>0 a 6 kHz de baixo para cima · amarelo indica maior energia. Escala fixa de −70 a 0 dB. Onda ajustada visualmente ao pico. Áudio original preservado.</small><button data-aud="' +
      which +
      '">Ouvir ' +
      which +
      "</button>";
  }

  return html + "</div>";
}
function displayAudio(video) {
  $("format").textContent =
    a.rate / 1000 + " kHz · " + fmt(a.end - a.start) + " s";
  $("results").innerHTML =
    audioResults(a, tab === 1 ? "A" : "", video) +
    (b ? audioResults(b, "B") : "");
  rows.sort((a, b) => a.t - b.t);
  if (tab === 1) {
    for (let [key, r] of [
      ["A", a],
      ["B", b],
    ])
      if (r) {
        spectrum($("spec" + key), r);
        chart($("wave" + key), r, null, [], r.start, r.end, r.start, r.end);
        document.querySelector('[data-aud="' + key + '"]').onclick =
          async () => {
            $("start").value = num(r.start);
            $("end").value = num(r.end);
            await seek(r.start);
            draw();
            play();
          };
      }
    if (b)
      $("results").insertAdjacentHTML(
        "beforeend",
        wrap(
          note(
            "A → B · " +
              (a.period && b.period
                ? "Intervalo mediano de " +
                  fmt(a.period) +
                  " s para " +
                  fmt(b.period) +
                  " s."
                : "Recorrência inconclusiva.") +
              " " +
              (a.events[0]?.hz && b.events[0]?.hz
                ? "Primeiro pico de " +
                  a.events[0].hz +
                  " para " +
                  b.events[0].hz +
                  " Hz."
                : ""),
          ),
        ),
      );
  }
}
function training() {
  $("extra").innerHTML =
    '<div class="panel"><details class="pad"><summary>' +
    icon("keyboard") +
    ' Treino de digitação</summary><div class="form"><label>Idioma do treino<select id="trainLang">' +
    languages +
    '</select></label><label>Frase de referência<input id="phrase" value="O céu muda de cor ao amanhecer."></label><label>Digite somente aqui<textarea autocomplete="off" spellcheck="false" id="typing"></textarea></label><output id="score">A medição começa na primeira entrada e para ao perder o foco.</output><button id="resetTrain">Reiniciar treino</button></div></details></div><p><small>' +
    icon("info") +
    " A análise mede o ritmo do som. Nenhuma tecla ou palavra é reconstruída.</small></p>";
  const input = $("typing");
  let began,
    last,
    pauses = 0,
    timer,
    done = false;
  function update() {
    if (!began) return;
    const seconds = (performance.now() - began) / 1000;
    const n = Array.from(input.value).length;
    const errors = distance(
      Array.from(input.value),
      Array.from($("phrase").value).slice(0, n),
    );
    $("score").textContent =
      (done ? "Encerrado · " : "") +
      Math.round((n * 60) / Math.max(1, seconds)) +
      " caracteres/min · " +
      errors +
      " erro(s) no prefixo · " +
      pauses +
      " pausa(s) ≥ 1 s · " +
      fmt(seconds) +
      " s";
  }
  input.oninput = () => {
    if (done || document.activeElement !== input) return;
    let now = performance.now();
    if (!began) {
      began = now;
      timer = setInterval(update, 250);
    }
    if (now - last >= 1000) pauses++;
    last = now;
    update();
  };
  input.onblur = trainingStop = () => {
    if (began) {
      clearInterval(timer);
      done = true;
      update();
      input.disabled = true;
    }
  };
  $("resetTrain").onclick = () => {
    trainingStop();
    training();
  };
  $("trainLang").onchange = () => {
    $("phrase").value =
      $("trainLang").value === "pt"
        ? "O céu muda de cor ao amanhecer."
        : "The sky changes color at dawn.";
  };
}
function carControls() {
  $("settings").innerHTML =
    '<div class="form"><h3>Comparar com B</h3><div class="pair"><label>Início B (s)<input type="number" id="bs" min="0" step=".001"></label><label>Fim B (s)<input type="number" id="be" min="0" step=".001"></label></div><button id="compare">Analisar A e B</button></div>';
  $("end").value = $("bs").value = num(Math.min(60, D() / 2));
  $("be").value = num(Math.min(120, D()));
  $("compare").onclick = () => analyze(true);
  $("extra").innerHTML =
    '<div class="panel pad form"><h2>Relato para a oficina</h2><label>Alertas relatados<input id="alerts" placeholder="Fumaça, freio, óleo, temperatura…"></label><label><input type="checkbox" id="danger">Há fumaça, problema de freio ou alerta de óleo ou temperatura</label><div class="warn" id="safety" role="alert" hidden>Priorize a segurança. Consulte o manual específico ou a assistência agora, sem esperar pela análise.</div><label>Marca, modelo e ano<input id="model"></label><label>Motor<select id="temp"><option>Não informado</option><option>Frio</option><option>Quente</option></select></label><label>Condição e anotações<textarea id="condition"></textarea></label><small>Não grave ao dirigir, não provoque falhas e não toque em peças quentes ou em movimento. A triagem não determina se é seguro dirigir.</small><button id="make">Preparar relato editável</button><textarea aria-label="Relato editável" rows="7" id="report"></textarea><button id="shop">Exportar relato TXT</button></div>';
  $("alerts").oninput =
    $("condition").oninput =
    $("danger").onchange =
      () => {
        $("safety").hidden =
          !$("danger").checked &&
          !/fuma[cç]|frei|trav[aã]|[oó]leo|temperatura|aquecimento/i.test(
            $("alerts").value + " " + $("condition").value,
          );
      };
  $("make").onclick = () => {
    $("report").value = [
      "Triagem sonora · causa indeterminada",
      $("model").value,
      "Motor · " + $("temp").value,
      "Alertas · " +
        $("alerts").value +
        ($("danger").checked ? " · alerta crítico informado" : ""),
      $("condition").value,
      ...[a, b].map((r, i) =>
        r
          ? (i ? "B" : "A") +
            " " +
            num(r.start) +
            "–" +
            num(r.end) +
            " s · " +
            r.events.length +
            " picos · " +
            [...new Set(r.events.map((e) => e.hz))].join(", ") +
            " Hz · intervalo mediano " +
            (r.period ? fmt(r.period) + " s" : "indeterminado")
          : "",
      ),
      ...rows.filter((r) => r.review).map((r) => time(r.t) + " " + r.review),
      "O clipe não identifica a peça.",
    ].join("\n");
  };
  $("shop").onclick = () => {
    if (!$("report").value) $("make").click();
    download("oficina.txt", $("report").value);
  };
}

function lipControls() {
  $("mode").innerHTML =
    '<label>Modalidade<select id="mod">' +
    opt(modes, mode) +
    "</select></label>";
  $("mod").onchange = () => {
    mode = $("mod").value;
    loadMedia(blob, id, true);
  };
  if (!media) {
    $("display").hidden = true;
    $("mode").innerHTML +=
      "<small>Selecione outra modalidade ou abra outro arquivo.</small>";
    $("mod").onchange = () => {
      mode = $("mod").value;
      loadMedia(blob, id, true);
    };
    return;
  }
  $("settings").innerHTML =
    '<div class="form">' +
    language() +
    "<small>" +
    unavailable +
    "</small>" +
    evaluation +
    '<div id="exercise"></div></div>';
  updateExercise();
}
function updateExercise() {
  if (tab !== 4 || !$("exercise")) return;
  const isPhrase = /3$/.test(id);
  $("exercise").innerHTML =
    "<p>" +
    (id
      ? "Simulação gráfica. Abertura animada por energia ou movimento programado. Voz sintética quando presente. "
      : "") +
    (isPhrase
      ? "Frase natural · revisão livre."
      : "Vocabulário fechado · " +
        vocabulary[lang].join(", ") +
        ". Sem equivalência visual universal.") +
    "</p>";
}
function lipReview() {
  const entries = mode === "both" ? ["visual", "audio"] : [mode];
  $("results").innerHTML = wrap(
    "<h3>Revisão manual · " +
      (lang === "pt" ? "PT-BR" : "English") +
      "</h3>" +
      (entries.includes("audio") ? '<p id="audioCheck" aria-live="polite">Use Analisar para medir o sinal de áudio no intervalo.</p>' : "") +
      entries
        .map(
          (k) =>
            "<label>" +
            modes[k] +
            '<textarea id="hyp' +
            k +
            '" placeholder="' +
            indeterminate +
            '"></textarea></label>',
        )
        .join("") +
      '<button id="lipSave">Registrar candidatos</button><div id="answer"></div>',
  );
  const l = lang;
  $("lipSave").onclick = () => {
    const lo = start(),
      hi = end();
    try {
      valid(lo, hi, 60);
    } catch (e) {
      info(e.message, true);
      return;
    }
    for (let key of entries) {
      const value = $("hyp" + key).value.trim();
      add(
        "Revisão · " + modes[key],
        lo,
        hi,
        modes[key] + " · " + l,
        value || indeterminate,
        "Registro humano sem reconhecimento automático ou fusão.",
        value ? "Hipótese" : "Inconclusivo",
        { language: l },
      );
    }
    list();
    $("lipSave").disabled = true;
    const next = document.createElement("button");
    next.textContent = "Revisar outro intervalo";
    next.onclick = lipReview;
    $("lipSave").after(next);
    if (id)
      $("answer").innerHTML = '<button id="reveal">Revelar roteiro</button>';
    if ($("reveal"))
      $("reveal").onclick = () => {
        $("answer").textContent =
          "Roteiro da simulação · " +
          (exercise(id) || "Sem fala") +
          ". A animação não reproduz articulação humana.";
      };
  };
}
function emotion() {
  $("results").innerHTML = wrap(
    '<h3>Três trilhas independentes</h3><label>1 · Gesto observado<textarea id="gesture"></textarea></label><label>2 · Interpretação do observador<input id="guess"></label><button id="unknown">Não sei</button><label>3 · Relato voluntário de quem gravou<textarea id="account"></textarea></label><label>O que tentou representar<input id="acting"></label><label>Contexto e divergências<textarea id="diverge"></textarea></label><button id="lockGuess">Registrar palpite</button><div id="script"></div><button id="saveTracks" disabled>Salvar trilhas</button>',
  );
  $("unknown").onclick = () => {
    $("guess").value = "Não sei";
  };
  $("lockGuess").onclick = () => {
    if (!$("guess").value.trim())
      return info("Registre um palpite ou escolha Não sei.", true);
    $("guess").readOnly = true;
    $("unknown").disabled = true;
    $("saveTracks").disabled = false;
    if (id)
      $("script").innerHTML = note(
        "Roteiro fictício · " +
          {
            smile:
              "Sorriso ao reencontrar um amigo. A personagem relata alegria.",
            smile2:
              "Sorriso de cortesia ao receber uma crítica. A personagem relata desconforto.",
            smile3:
              "Sorriso ensaiado para uma foto. Nenhum relato de sentimento.",
          }[id] +
          " O mesmo gesto foi encenado e não permite generalizar para reações espontâneas.",
      );
  };
  $("saveTracks").onclick = () => {
    let tracks = Object.fromEntries(
      ["gesture", "guess", "account", "acting", "diverge"].map((k) => [
        k,
        $(k).value,
      ]),
    );
    add(
      "Trilhas de observação",
      start(),
      end(),
      "Imagem e relato humano",
      [
        "Gesto · " + tracks.gesture,
        "Interpretação · " + tracks.guess,
        "Relato · " + (tracks.account || "ausente"),
        "Representação · " + tracks.acting,
        "Contexto · " + tracks.diverge,
      ].join("\n"),
      "A interpretação não estabelece o estado interno.",
      "Revisado",
      { tracks, review: tracks.diverge },
    );
    list();
  };
}
function truth() {
  const scenes = {
    nervous: [
      "Coloquei a ficha na caixa azul.",
      true,
      "A instrução registra a ficha na caixa azul. A personagem nervosa descreve a ação corretamente.",
    ],
    calm: [
      "A porta ficou fechada.",
      false,
      "A rubrica registra a porta aberta. A personagem calma lê a frase contrária.",
    ],
    turn: [
      "O bilhete ficou na mesa.",
      true,
      "A rubrica indica que o bilhete ficou na mesa. A personagem desviou o olhar.",
    ],
  };
  const scene = scenes[id];
  $("results").innerHTML = wrap(
    (scene
      ? "<h3>Desafio encenado</h3>" +
        note(scene[0]) +
        '<div class="pair"><button id="yes">Verdade</button><button id="no">Mentira</button></div><div id="round"></div>'
      : "") +
      '<h3>Conferir afirmações</h3><label>Frase ou transcrição revisada<textarea id="claim"></textarea></label><label>Fonte local · TXT ou MD em UTF-8<input id="source" type="file" accept=".txt,.md,text/plain"></label><label>Texto da fonte · também pode colar um excerto<textarea id="document" rows="5"></textarea></label><button id="quote">Vincular seleção do texto</button><pre id="selection"></pre><label>Página ou trecho<input id="page"></label><label>Classificação humana<select id="verdict"><option>Não verificada</option><option>Contexto insuficiente</option><option>Sustentada pelas fontes</option><option>Contradita</option></select></label><button id="classify">Salvar classificação</button><small>Uma divergência não indica intenção. Ausência de fonte não demonstra falsidade.</small>',
  );
  if (scene)
    for (let key of ["yes", "no"])
      $(key).onclick = () => {
        $("yes").disabled = $("no").disabled = true;
        $("round").innerHTML =
          '<button id="solution">Revelar resposta</button>';
        $("solution").onclick = () => {
          $("round").innerHTML = note(
            "Seu palpite · " +
              ((key === "yes") === scene[1] ? "acerto" : "erro") +
              " nesta rodada. " +
              scene[2],
          );
        };
      };
  let quote = "",
    editing = null,
    sourceName = "";
  $("claim").oninput = () => {
    if (!editing) return;
    $("classify").textContent = "Atualizar classificação";
  };
  $("source").onchange = async (e) => {
    const f = e.target.files[0],
      el = $("document");
    if (!f) return;
    if (f.size > 2000000)
      return info("Fonte muito longa. Cole um excerto de até 2 MB.", true);
    const body = await f.text();
    if (el !== $("document")) return;
    el.value = body;
    sourceName = f.name;
    quote = "";
    $("selection").textContent = "";
  };
  $("document").oninput = () => {
    quote = "";
    sourceName = "";
    $("selection").textContent = "";
  };
  $("quote").onclick = () => {
    let d = $("document");
    quote = d.value.slice(d.selectionStart, d.selectionEnd);
    $("selection").textContent = quote;
  };
  $("classify").onclick = () => {
    let claim = $("claim").value.trim(),
      excerpt = quote || $("document").value.trim(),
      page = $("page").value,
      status = $("verdict").value;
    if (!claim) return info("Anote uma afirmação.", true);
    if ($("verdict").selectedIndex >= 2 && (!excerpt || !page.trim()))
      return info(
        "Vincule o texto e indique página ou trecho antes de sustentar ou contradizer.",
        true,
      );
    const entry =
      editing ||
      add(
        "Afirmação",
        start(),
        end(),
        "Anotação e fonte local",
        "",
        "Classificação humana da frase, sem inferência de intenção.",
      );
    Object.assign(entry, {
      claim,
      source: excerpt,
      page,
      sourceName,
      classification: status,
      observed:
        claim + "\n" + status + "\n" + sourceName + " " + page + "\n" + excerpt,
      status:
        status === "Sustentada pelas fontes"
          ? "Confirmado pela fonte"
          : status === "Contradita"
            ? "Revisado"
            : "Inconclusivo",
    });
    editing = null;
    list();
    info("Classificação salva. Abra o achado para rever a fonte.");
    $("classify").textContent = "Salvar classificação";
  };
  report = (r) => {
    editing = r;
    $("claim").value = r.claim;
    $("document").value = quote = r.source;
    sourceName = r.sourceName;
    $("selection").textContent = quote;
    $("page").value = r.page;
    $("verdict").value = r.classification;
    $("classify").textContent = "Atualizar classificação";
    $("claim").focus();
  };
}
function controls() {
  $("results").innerHTML = wrap(
    "<h3>Revisão do trecho</h3><p>Escolha o intervalo e use Analisar trecho. Abra um achado para conferir o original e salvar sua revisão.</p>",
  );
  if (tab === 0) training();
  if (tab === 1) carControls();
  if (tab === 2) {
    $("settings").innerHTML =
      '<div class="form"><div class="pair">' +
      language() +
      '<label>Escrita<select id="kind"><option>Impresso</option><option>Manuscrito</option></select></label></div><label><input type="checkbox" id="deskew" checked>Alinhar linhas inclinadas antes do OCR</label><small>Impresso experimental em PT-BR e English. Manuscrito somente manual em ambos. Marque o que ficou encoberto como [ilegível].</small>' +
      evaluation +
      '<button id="find">Buscar quadro com mais superfície clara</button></div>';
    $("kind").selectedIndex = Number(["script", "cursive"].includes(id));
    $("kind").onchange = () => {
      refreshEvidence();
      $("results").innerHTML = wrap(
        "<h3>Revisão do trecho</h3><p>Use Analisar trecho com o tipo de escrita selecionado. Os achados anteriores continuam nas anotações.</p>",
      );
    };
    $("find").onclick = () =>
      job("Buscando superfície exposta…", async (s, p) => {
        const scanResult = await scan(media, region, start(), end(), s, p, tab);
        s.throwIfAborted();
        await seek(scanResult.best.t);
        $("results").innerHTML = wrap(
          note(
            "Candidato em " +
              time(scanResult.best.t) +
              " entre " +
              scanResult.rows.length +
              " quadros. A área clara pode ser brilho ou papel em branco. Confira antes de analisar.",
          ),
        );
      });
  }
  if (tab === 3) {
    $("settings").innerHTML =
      '<div class="pair"><label>Gama<input type="range" min=".2" max="3" step=".1" value="1" id="gamma"></label><label>Contraste<input type="range" min=".25" max="3" step=".05" value="1.3" id="contrast"></label><label><input type="checkbox" id="flip">Inverter horizontalmente</label><label>Ampliação<select id="mag"><option value="1">1×</option><option value="2">2×</option><option value="4">4×</option></select></label></div>';
    $("settings").oninput = preview;
    $("extra").innerHTML =
      '<div class="panel pad form"><small>A ampliação não acrescenta informação. Descreva só o que é visível, sem atribuir identidade, atenção ou conteúdo ausente.</small>' +
      (id
        ? '<button id="target">Revelar o alvo</button><div id="known"></div>'
        : "") +
      "</div>";
    if (id)
      $("target").onclick = () => {
        $("known").textContent =
          "Roteiro · painel luminoso retangular com duas divisórias. O alvo conhecido não garante que o detalhe seja resolvível.";
      };
  }
  if (tab === 4) {
    lipControls();
    lipReview();
  }
  if (tab === 5)
    $("settings").innerHTML =
      '<label>Movimentos breves / microexpressões · região manual<select id="part"><option>Olho · possível piscar</option><option>Boca · abertura</option><option>Sobrancelhas · contração</option><option>Lábios · compressão</option><option>Canto da boca · elevação</option></select></label><p>Use o primeiro quadro como referência estável. Ajuste o recorte ao olho, boca, sobrancelha ou canto escolhido. Medimos mudança de intensidade e posição ou espessura de áreas escuras em 128 × 72 amostras. Confirme o gesto no original. Interrompa se a cabeça girar ou a região sair do quadro.</p>';
  if (id === "gesture") $("part").selectedIndex = 1;
  if (tab === 6) emotion();
  if (tab === 7) truth();
  changeLang();
}

function valid(l, h, max) {
  if (
    !(
      Number.isFinite(l) &&
      Number.isFinite(h) &&
      l >= 0 &&
      h - l >= 0.002 &&
      h <= D() + 0.001
    )
  )
    throw Error(
      "Confira os tempos. O fim precisa vir depois do início e caber na mídia.",
    );
  if (h - l > max + 0.001)
    throw Error("Selecione até " + max + " s por análise.");
}
async function analyze(compare = false) {
  if (!media) return;
  pause();
  await job("Analisando o trecho…", async (s, p) => {
    const l = start(),
      h = end();
    valid(l, h, isVisual() && [0, 5].includes(tab) ? 30 : 60);
    if ([2, 3, 5, 6].includes(tab) && !isVisual())
      throw Error("Faixa de vídeo ausente ou não suportada.");
    if (tab < 2) {
      const read = async (lo, hi) => {
        const input = await readAudio(media, lo, hi, s, p);
        s.throwIfAborted();
        return inspect(input, tab === 1, s);
      };
      let other = null,
        video = null;
      if (compare) {
        valid(+$("bs").value, +$("be").value, 60);
        other = await read(+$("bs").value, +$("be").value);
      }
      const res = await read(l, h);
      if (tab === 0 && media.video)
        video = await scan(media, region, l, h, s, p, tab);
      s.throwIfAborted();
      a = res;
      b = other;
      motion = video?.rows;
      rows = rows.filter((r) => !r.auto || r.review || r.timed);
      displayAudio(video);
    } else if (tab === 2 || tab === 3) {
      await seek(pos < l || pos >= h ? l : pos);
      s.throwIfAborted();
      const frameTime = pts,
        r = quad.length === 4 ? rectify(still, quad) : crop(still, region),
        measure = stats(r);
      if (tab === 2) {
        const manual = $("kind").selectedIndex === 1;
        const aligned =
          !manual && $("deskew").checked
            ? alignText(r)
            : { image: r, angle: 0 };
        const alignment = aligned.angle
          ? "Rotação de " + aligned.angle + "° aplicada apenas ao OCR. "
          : "";
        let text =
          manual || measure.edge < 0.3 || r.width < 18 || r.height < 22
            ? "[ilegível]"
            : await recognize(aligned.image, lang, s, p);
        s.throwIfAborted();
        const hidden =
          id && ["paper", "letter", "script", "cursive"].includes(id);
        if (hidden && text !== "[ilegível]") text += "\n[ilegível]";
        const row = add(
          "Escrita · " + (lang === "pt" ? "PT-BR" : "English"),
          frameTime,
          h,
          manual ? "Imagem · manual" : "OCR local · " + lang,
          text,
          manual
            ? "Revisão manual. O reconhecimento automático de manuscrito está desativado."
            : alignment +
                "Pré-leitura apenas do quadro indicado. Oclusões e caracteres podem passar despercebidos.",
          "[ilegível]" === text ? "Inconclusivo" : "Hipótese",
          {
            language: lang,
            frameTime,
            rotation: aligned.angle,
            kind: "writing",
          },
        );
        $("results").innerHTML = wrap(
          "<h3>" +
            (manual ? "Manuscrito · manual" : "Texto detectado") +
            "</h3><small>Quadro " +
            time(frameTime) +
            " · " +
            r.width +
            " × " +
            r.height +
            ' px</small><pre id="detected"></pre><small>' +
            alignment +
            (!manual && (r.width < 18 || r.height < 22)
              ? "Recorte muito pequeno para leitura automática. "
              : "") +
            (hidden && !manual
              ? "A última linha indica a região permanentemente coberta na demo, fora das duas linhas de teste. "
              : "") +
            "Revise o texto e os tempos abaixo para gerar SRT.</small>",
        );
        $("detected").textContent = row.observed;
        if (hidden && !manual && ["paper", "letter"].includes(id)) {
          const expected =
            id === "paper"
              ? "Café às três.\nAção e luz!"
              : "Coffee at three.\nLight and air!";
          const errors = scores(
            expected,
            row.observed.replace(/\n\[ilegível\]$/, ""),
          );
          const display = ([d, n]) =>
            d + "/" + n + " (" + fmt((100 * d) / n) + "%)";
          const s = document.createElement("small");
          s.textContent =
            "Comparação com as duas linhas completas do cartão · CER " +
            display(errors.cer) +
            " · WER " +
            display(errors.wer) +
            ". A cobertura parcial também conta como erro.";
          $("detected").after(s);
        }
        preview();
        list(rows.length - 1);
        return;
      } else {
        const limit =
          "Poucas bordas também podem indicar superfície uniforme. Saturação digital não recupera detalhes perdidos.";
        const { low, edges, rectangular, width, height } = optics(r);
        const val =
          r.width +
          " × " +
          r.height +
          " px · " +
          measure.clipped +
          " pixels com canal ≥253. " +
          (low
            ? "Pouco detalhe ou possível desfoque."
            : edges + " transições fortes entre pixels adjacentes.") +
          (rectangular
            ? " Região luminosa aproximadamente retangular de " +
              width +
              " × " +
              height +
              " px."
            : measure.white > 0.015
              ? " Há área clara."
              : "");
        add(
          "Recorte óptico",
          frameTime,
          frameTime,
          "Imagem original",
          val,
          limit,
          low ? "Inconclusivo" : "Observação",
          {
            settings: {
              gamma: +$("gamma").value,
              contrast: +$("contrast").value,
              flip: $("flip").checked,
            },
          },
        );
        $("results").innerHTML = wrap(
          "<h3>" +
            (low ? "Inconclusivo" : "Observação") +
            "</h3>" +
            note(val) +
            "<p>" +
            limit +
            "</p>",
        );
      }
    } else if (tab === 4) {
      if (!$("lipSave") || $("lipSave").disabled) lipReview();
      else $("hyp" + (mode === "audio" ? "audio" : "visual")).focus();
      const panel = $("audioCheck");
      if (mode !== "visual" && panel) {
        panel.textContent = "Verificando o sinal…";
        try {
          const input = await readAudio(media, l, h, s, p);
          s.throwIfAborted();
          if (!panel.isConnected) return;
          const result = await locateVoice(input,s);
          s.throwIfAborted();
          if (!panel.isConnected) return;
          const label = result.ok ? "Hipótese" : "Inconclusivo";
          panel.textContent = label + " · " + l.toFixed(3) + "–" + h.toFixed(3) + " s · " + result.text +
            (result.ok ? " Confira no áudio original." : " " + indeterminate);
          const spans = result.spans.length ? result.spans : [[0,h-l]];
          for(const [left,right] of spans) {
            const from=l+left, to=Math.min(h,l+right);
            add(result.ok ? "Possível atividade vocal" : "Sinal de áudio",
              from,to,"Somente áudio",result.text + " Medição global de "+l.toFixed(3)+" a "+h.toFixed(3)+" s.",
              "Triagem de energia e, quando aplicável, Silero VAD. Não reconhece palavras. Confira no áudio original.", result.ok ? "Hipótese" : label);
            if(result.ok) {
              const jump=document.createElement("button");
              jump.type="button";
              jump.textContent="Ir para "+from.toFixed(2)+" s · fim em "+to.toFixed(2)+" s";
              jump.onclick=async()=>{pause();await seek(from);};
              panel.append(document.createElement("br"),jump);
            }
          }
          list();
        } catch (error) {
          if (s.aborted) { panel.textContent = "Verificação cancelada."; throw error; }
          panel.textContent = "Inconclusivo · " + error.message + " Revisão manual disponível.";
        }
      }
    } else if (tab === 5) {
      await seek(l);
      s.throwIfAborted();
      const m = await scan(media, region, l, h, s, p, tab);
      s.throwIfAborted();
      motion = m.rows;
      for (const e of m.events) {
        const imageMeasure = describeChange(m.rows, e, $("part").selectedIndex);
        const summary = e.lost
          ? "Perda de rastreio ou variação de luz. Medição encerrada."
          : "Início " +
            time(e.t) +
            " · pico " +
            time(e.peak) +
            " · " +
            (e.unfinished ? "último quadro " : "fim ") +
            time(e.to) +
            " · " +
            e.n +
            " quadros alterados · " +
            (e.valid
              ? "duração estimada " +
                Math.round((e.to - e.t) * 1000) +
                " ms · incerteza de amostragem até " +
                Math.ceil(e.gap * 1000) +
                " ms por limite"
              : "duração não determinável") +
            " · variação máxima " +
            fmt(e.max) +
            " / 255. " +
            imageMeasure;
        add(
          e.lost ? "Rastreio interrompido" : "Movimento breve",
          e.t,
          e.to,
          "Imagem · " + $("part").value,
          summary,
          "Região fixa. A variação pode ter outras causas. Sem classificação de emoção ou intenção.",
          e.valid ? "Observação" : "Inconclusivo",
          { peak: e.peak },
        );
      }
      if (!m.events.length)
        add(
          "Inconclusivo",
          l,
          h,
          "Imagem",
          "Sem alteração isolada suficiente.",
          "A região pode estar inadequada.",
          "Inconclusivo",
        );
      $("results").innerHTML = wrap(
        "<h3>Movimentos breves</h3>" +
          note(
            m.rows.length +
              " quadros decodificados · " +
              m.events.filter((e) => !e.lost).length +
              " evento(s). Curva violeta de mudança entre quadros." +
              (m.events.some((e) => e.lost)
                ? " Rastreio interrompido. Nenhuma duração é estimada depois da perda."
                : ""),
          ) +
          "<small>" +
          esc(
            rows
              .slice(-Math.max(1, m.events.length))
              .map((r) => r.observed)
              .join(" "),
          ) +
          "</small>",
      );
    } else {
      add(
        "Trecho para revisão",
        l,
        h,
        media.video ? "Vídeo" : "Áudio",
        "Intervalo demarcado para conferência humana.",
        "Este sinal não determina estado interno, veracidade nem intenção.",
        "Inconclusivo",
      );
    }
    list();
  });
}
function exportMenu() {
  modal(
    "Exportar sessão",
    '<p>Somente anotações e medidas desta bancada. Os arquivos de mídia não são anexados.</p><button id="json">Relatório JSON</button><button id="txt">Texto TXT</button>' +
      (tab === 2 || tab === 4
        ? '<button id="srt">Legendas SRT revisadas</button>'
        : "") +
      '<small id="exportInfo"></small>',
  );
  $("json").onclick = () =>
    download(
      "sinais.json",
      JSON.stringify(
        { tab: tabs[tab][1], demo: id || null, duration: D(), entries: rows },
        null,
        2,
      ),
    );
  $("txt").onclick = () =>
    download(
      "sinais.txt",
      rows
        .map((r) =>
          tab === 2
            ? r.review || r.observed
            : [
                time(r.t) +
                  " – " +
                  time(r.to) +
                  " · " +
                  r.mode +
                  " · " +
                  r.status,
                r.observed,
                r.limit,
                r.review ? "Revisão · " + r.review : "",
              ].join("\n"),
        )
        .join("\n\n"),
    );
  if ($("srt"))
    $("srt").onclick = () => {
      const text = subtitle(rows);
      if (!text)
        return ($("exportInfo").textContent =
          "Salve a revisão com texto, início, fim e a confirmação dos tempos.");
      download("revisao.srt", text);
    };
}
document
  .querySelectorAll("[data-i]")
  .forEach((n) => (n.innerHTML = icon(n.dataset.i)));
tabs.forEach(([symbol, title], i) => {
  let btn = document.createElement("button");
  btn.innerHTML = icon(symbol) + title;
  btn.onclick = () => {
    if (tab !== i) switchTab(i);
  };
  nav.append(btn);
});
$("open").onclick = () => $("file").click();
$("file").onchange = (e) => {
  if (e.target.files[0]) loadMedia(e.target.files[0]);
};
$("demos").onclick = () => {
  modal(
    "Demos · " + tabs[tab][1],
    "<p>Exemplos sintéticos criados para conferir o método. A troca de mídia encerra a revisão atual.</p>" +
      Object.entries(tabs[tab][3])
        .map(
          ([k, v]) =>
            '<button data-demo="' + k + '">' + icon("play") + v + "</button>",
        )
        .join(""),
  );
  document.querySelectorAll("[data-demo]").forEach(
    (b) =>
      (b.onclick = () => {
        $("dialog").close();
        switchTab(tab, b.dataset.demo);
      }),
  );
};
$("help").onclick = () =>
  modal(
    "Guia da bancada",
    "<h3>1. Abrir e selecionar</h3><p>Escolha uma demo ou um arquivo local. A troca de aba ou mídia descarta a sessão atual. Exporte antes de trocar.</p><h3>2. Localizar o sinal</h3><p>Arraste na linha do tempo ou use as setas com o controle em foco. Os colchetes definem o início e o fim. Em vídeo, pause e arraste no quadro para selecionar uma região.</p><h3>3. Conferir e exportar</h3><p>Abra cada achado para voltar ao original e registrar uma revisão. A análise acústica é limitada a 60 s e a varredura de vídeo a 30 s por vez. Ondas e curvas têm amplitude ajustada para leitura. A reprodução usa o original no modo combinado.</p><h3>Disponibilidade</h3><p>Impresso experimental nos dois idiomas. Manuscrito, leitura labial e fala em PT-BR e inglês têm revisão humana. Os demais recursos independem do idioma.</p>",
  );
$("close").onclick = () => $("dialog").close();
$("clear").onclick = () => {
  reset();
  info("Sessão limpa. Abra outra mídia ou escolha uma demo.");
};
$("export").onclick = exportMenu;
$("analyze").onclick = () => analyze();
$("cancel").onclick = () => {
  cancel();
  if (!media) reset();
  info("Operação cancelada.");
};
$("play").onclick = play;
$("speed").onchange = () => {
  if (playing) {
    pause();
    play();
  }
};
$("seek").oninput = () => seek(+$("seek").value);
$("before").onclick = () => seek(pos, -1);
$("after").onclick = () => seek(pos, 1);
$("minus").onclick = () => {
  zoom = Math.max(1, zoom / 2);
  draw();
};
$("plus").onclick = () => {
  zoom = Math.min(64, zoom * 2);
  draw();
};
$("in").onclick = () => {
  $("start").value = num(pos);
  draw();
};
$("out").onclick = () => {
  $("end").value = num(pos);
  draw();
};
$("start").onchange = $("end").onchange = draw;
$("mark").onclick = () => {
  const t = isVisual() ? pts : pos;
  add(
    "Marcador",
    t,
    t,
    tab === 4 ? modes[mode] : isVisual() ? "Imagem" : "Áudio",
    "Instante marcado manualmente.",
    "Confira no arquivo original.",
    "Observação",
    { mark: true },
  );
  list(rows.length - 1, true);
  $("review").focus();
};
$("record").onclick = () => {
  modal(
    "Captura local",
    '<p>Grave apenas com autorização. A captura termina ao sair da página, ocultá-la ou trocar de bancada.</p><button id="mic">Microfone</button><button id="cam">Câmera e microfone</button>',
  );
  for (const key of ["mic", "cam"])
    $(key).onclick = async () => {
      $("dialog").close();
      const rid = ++recordID;
      try {
        if (!navigator.mediaDevices?.getUserMedia)
          throw Error("Use localhost ou um contexto seguro.");
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
          video: key === "cam",
        });
        if (rid !== recordID || document.hidden) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        try {
          recStop = recorder(stream, (data) => {
            if (rid === recordID) loadMedia(data);
          });
        } catch (e) {
          stream.getTracks().forEach((t) => t.stop());
          throw e;
        }
        $("stop").hidden = false;
        $("record").disabled = true;
        $("play").disabled = true;
        pause();
        info("● Gravando localmente…");
      } catch (e) {
        if (rid === recordID)
          info(
            e.name === "NotAllowedError"
              ? "Permissão negada. Importe um arquivo ou use uma demo."
              : "Captura indisponível. " + e.message,
            true,
          );
      }
    };
};
$("stop").onclick = () => {
  recStop?.();
  recStop = null;
  $("stop").hidden = true;
  $("record").disabled = false;
};
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    pause();
    if (recStop) $("stop").click();
  }
});
window.addEventListener("pagehide", () => reset());
new ResizeObserver(draw).observe($("track"));
switchTab(0);
