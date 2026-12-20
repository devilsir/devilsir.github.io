// Ajudantes de DOM. Todo texto entra como nó de texto, nunca como HTML.

const SVG = "http://www.w3.org/2000/svg";

function montar(el, attrs, filhos) {
  for (const [k, v] of Object.entries(attrs ?? {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k.startsWith("on")) el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === "valor") el.value = v;
    else if (k === "marcado") el.checked = v;
    else if (k === "class") el.setAttribute("class", v);
    else el.setAttribute(k, v === true ? "" : v);
  }
  el.append(...filhos.flat(Infinity).filter((f) => f !== null && f !== undefined && f !== false));
  return el;
}

export const h = (tag, attrs, ...filhos) => montar(document.createElement(tag), attrs, filhos);
export const s = (tag, attrs, ...filhos) => montar(document.createElementNS(SVG, tag), attrs, filhos);

export function atributos(el, attrs) {
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
}

export function trocar(el, ...filhos) {
  el.replaceChildren(...filhos.flat(Infinity).filter(Boolean));
  return el;
}

const fmt = {};
/** Número no formato brasileiro, com casas decimais fixas ou máximas. */
export function num(v, max = 2, min = 0) {
  const k = `${max}|${min}`;
  fmt[k] ??= new Intl.NumberFormat("pt-BR", { maximumFractionDigits: max, minimumFractionDigits: min });
  return fmt[k].format(v);
}

export const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

let contador = 0;
export const novoId = (p = "id") => `${p}-${++contador}`;
