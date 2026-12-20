import { time } from "./charts.js";
export const $ = (id) => document.getElementById(id);
export const escape = (s) =>
  String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
export const icon = (name) =>
  '<svg aria-hidden="true"><use href="./vendor/icons.svg#' +
  name +
  '"></use></svg>';
export const label = [
  "Observação",
  "Hipótese",
  "Revisado",
  "Confirmado pela fonte",
  "Inconclusivo",
];
export function editor(rows, j, duration, refresh) {
  const r = rows[j],
    el = $("editor");
  el.innerHTML =
    "<small>" +
    escape(r.mode) +
    " · " +
    time(r.t) +
    " – " +
    time(r.to) +
    "</small><pre>" +
    escape(r.observed) +
    "</pre><small>" +
    escape(r.limit) +
    "</small>" +
    '<label>Revisão humana<textarea id="review" placeholder="O que você conferiu?"></textarea></label>' +
    '<div class="pair"><label>Início (s)<input type="number" step=".001" id="rt"></label><label>Fim (s)<input type="number" step=".001" id="re"></label></div>' +
    '<label><input type="checkbox" id="timed">Conferi os tempos no original</label>' +
    '<label>Rótulo<select id="status">' +
    label
      .filter((x) => x !== label[3] || r.source)
      .map((x) => "<option>" + x + "</option>")
      .join("") +
    '</select></label><button id="save">Salvar revisão</button><small id="issue" role="status"></small>';
  $("rt").value = r.t;
  $("re").value = r.to;
  $("review").value = r.review || "";
  $("timed").checked = !!r.timed;
  $("status").value = r.status;
  $("review").oninput = () => {
    if ($("review").value.trim()) $("status").value = label[2];
  };
  $("save").onclick = () => {
    const t = $("rt").valueAsNumber,
      to = $("re").valueAsNumber;
    if (!(t >= 0 && to >= t && to <= duration + 0.001))
      return ($("issue").textContent = "Confira o intervalo.");
    if ($("status").value === label[2] && !$("review").value.trim())
      return ($("issue").textContent = "Escreva a revisão.");
    Object.assign(r, {
      t,
      to,
      review: $("review").value.trim(),
      timed: $("timed").checked,
      status: $("status").value,
    });
    refresh(j);
  };
}
export function renderRows(rows, select, active = -1) {
  $("notes").innerHTML =
    '<div class="row pad"><h3>Achados e marcações</h3><span class="tag">' +
    rows.length +
    '</span></div><div id="list"></div>';
  if (!rows.length)
    $("list").innerHTML =
      '<p class="pad">Marque um instante para registrar uma observação.</p>';
  rows.forEach((r, j) => {
    const el = document.createElement("div");
    el.className = "finding" + (active === j ? " active" : "");
    el.innerHTML =
      '<button aria-expanded="' +
      (j === active) +
      '"><time>' +
      time(r.t) +
      '</time><span class="name">' +
      escape(r.name) +
      '</span><span class="tag">' +
      escape(r.status) +
      "</span>" +
      icon("chevron-right") +
      "</button>" +
      (active === j ? '<div class="editor pad form" id="editor"></div>' : "");
    el.firstChild.onclick = () => select(active === j ? -1 : j);
    $("list").append(el);
  });
}
