// Utilidades de interface: criação de elementos, formatação PT-BR, gráficos em canvas, dicas.
import { GLOSS } from './glossary.js';
import { emit } from '../sim/core.js';

export function h(tag, attrs, ...kids) {
  const [t, ...cls] = tag.split('.'), el = document.createElement(t || 'div'); if (cls.length) el.className = cls.join(' ');
  if (attrs != null && (typeof attrs !== 'object' || attrs instanceof Node || Array.isArray(attrs))) { kids.unshift(attrs); attrs = null; }
  for (const k in attrs || {}) { const v = attrs[k]; if (v == null || v === false) continue; if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v); else if (k === 'html') el.innerHTML = v; else if (k in el && k !== 'list' && k !== 'type') el[k] = v; else el.setAttribute(k, v === true ? '' : v); }
  add(el, kids); return el;
}
export function fill(el, ...kids) { el.replaceChildren(); add(el, kids); return el; }
function add(el, kids) { for (const k of kids) { if (k == null || k === false) continue; if (Array.isArray(k)) add(el, k); else el.appendChild(k instanceof Node ? k : document.createTextNode(String(k))); } }

const nf = new Intl.NumberFormat('pt-BR'); export const num = (v, d = 0) => (Number.isFinite(v) ? v : 0).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
export function short(v, d = 1) { const a = Math.abs(v), s = v < 0 ? '−' : ''; if (a >= 1e12) return s + num(a / 1e12, d) + ' tri'; if (a >= 1e9) return s + num(a / 1e9, d) + ' bi'; if (a >= 1e6) return s + num(a / 1e6, d) + ' mi'; if (a >= 1e4) return s + num(a / 1e3, d) + ' mil'; return s + num(a, a < 10 && a % 1 ? 2 : 0); }
export const usd = (v, d) => (v < 0 ? '−' : '') + 'US$ ' + (Math.abs(v) >= 1e4 ? short(Math.abs(v), d ?? 1) : num(Math.abs(v), d ?? (Math.abs(v) < 10 && v % 1 ? 2 : 0)));
export const pct = (v, d = 0) => num(v * 100, d) + '%';
export const kw = v => v >= 1000 ? num(v / 1000, 2) + ' MW' : num(v, v < 10 ? 1 : 0) + ' kW';
export const kwh = v => v >= 1e6 ? num(v / 1e6, 2) + ' GWh' : v >= 1000 ? num(v / 1000, 1) + ' MWh' : num(v, 0) + ' kWh';
export const tok = v => v >= 1e3 ? num(v / 1e3, 2) + ' bi' : v >= 1 ? num(v, 1) + ' mi' : num(v * 1e3, 0) + ' mil';
export const dateStr = t => new Date(t).toLocaleDateString('pt-BR', { timeZone: 'UTC', day: '2-digit', month: 'short', year: 'numeric' }).replace(/ de /g, ' ').replace('.', '');
export const params = p => p >= 1 ? `${num(p, p < 10 ? 1 : 0)}B` : `${num(p * 1000, 0)}M`;

/** Termo do glossário com dica ao passar o mouse ou focar */
export const g = (k, text) => h('span.gl', { tabIndex: 0, 'data-g': k }, text || GLOSS[k]?.t || k);
const tip = document.getElementById('tip');
export function initTips() {
  const show = (el, x, y) => { const k = el.dataset.g, G = GLOSS[k], t = el.dataset.t; if (!G && !t) return; tip.innerHTML = G ? `<b>${G.t}</b><br>${G.d}` : t; tip.hidden = false; const r = tip.getBoundingClientRect(); tip.style.left = Math.min(innerWidth - r.width - 8, x + 12) + 'px'; tip.style.top = Math.min(innerHeight - r.height - 8, y + 14) + 'px'; };
  document.addEventListener('pointerover', e => { const el = e.target.closest?.('[data-g],[data-t]'); if (el) show(el, e.clientX, e.clientY); else tip.hidden = true; });
  document.addEventListener('focusin', e => { const el = e.target.closest?.('[data-g],[data-t]'); if (el) { const r = el.getBoundingClientRect(); show(el, r.left, r.bottom); } });
  document.addEventListener('focusout', () => tip.hidden = true);
}
export const tt = (text) => ({ 'data-t': text });

export const bar = (v, cls = '') => h('div.bar' + (cls ? '.' + cls : ''), h('i', { style: { width: Math.max(0, Math.min(100, v * 100)) + '%' } }));
export function meter(label, value, ratio, extra, highBad = false) {
  const finite = Number.isFinite(ratio), r = finite ? Math.max(0, Math.min(1, ratio)) : 0;
  const color = !finite ? '' : highBad ? (ratio >= 1 ? 'b' : ratio >= .8 ? 'w' : 'g') : (r < .35 ? 'b' : r < .65 ? 'w' : 'g');
  return h('div.stat.meter', h('small', label), h('b', value), h('div.bar.meter-track' + (color ? '.' + color : ''), { role: 'meter', 'aria-label': typeof label === 'string' ? label : label.textContent, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': finite ? Math.round(r * 100) : null, 'aria-valuetext': String(value) }, h('i', { style: { width: (r * 100) + '%' } })), extra ? h('div.muted', extra) : null);
}
export const stat = (label, value, extra) => h('div.stat', h('small', label), h('b', value), extra ? h('div.muted', extra) : null);
export function liveReadout(make, key) {
  const el = h('div.live-readout', {'data-live-readout': ''});
  let lastKey;
  el._refreshReadout = () => {
    if(key){const k=key();if(k===lastKey)return;lastKey=k;fill(el,make());return;}
    const next = make(), before = el.firstChild || el.children[0];
    if (!before || before.textContent !== next.textContent || before.querySelector('.bar')?.getAttribute?.('aria-valuenow') !== next.querySelector('.bar')?.getAttribute?.('aria-valuenow')) fill(el,next);
  };
  el._refreshReadout(); return el;
}
export function refreshReadouts(root) {
  if (!root) return;
  for (const el of root.querySelectorAll('[data-live-readout]')) el._refreshReadout?.();
}

export const tag = (txt, c = '') => h('span.tag' + (c ? '.' + c : ''), txt);
export const btn = (txt, on, o = {}) => h('button.btn' + (o.cls ? '.' + o.cls.split(' ').join('.') : ''), { onclick: on, disabled: o.disabled, title: o.title, type: 'button', 'aria-label': o.label }, txt);
/** Explicação recolhida: um toque abre */
export const edu = (...k) => h('details.edu', h('summary', 'Entenda'), h('div', ...k));

/** Gráfico de linhas: series = [{n, c, d: [[x,y],...], fmt}] */
export function chart(series, o = {}) {
  const c = h('canvas.chart' + (o.tall ? '.tall' : ''), { role: 'img', 'aria-label': o.label || series.map(s => s.n).join(', ') });
  requestAnimationFrame(() => draw(c, series, o));
  return h('div', c, h('div.legend', series.map(s => h('span', h('i', { style: { background: s.c } }), s.n + (s.d.length ? `: ${(s.fmt || short)(s.d[s.d.length - 1][1])}` : '')))));
}
function draw(c, series, o) {
  const r = c.getBoundingClientRect(); if (!r.width) return; const dpr = Math.min(2, devicePixelRatio), W = r.width, H = r.height; c.width = W * dpr; c.height = H * dpr; const x = c.getContext('2d'); x.scale(dpr, dpr);
  const all = series.flatMap(s => s.d); if (all.length < 2) { x.fillStyle = '#66748a'; x.font = '12px sans-serif'; x.fillText('Dados insuficientes ainda.', 10, H / 2); return; }
  const X0 = Math.min(...all.map(p => p[0])), X1 = Math.max(...all.map(p => p[0])), sep = o.sep, ys = s => s.d.map(p => p[1]);
  const pad = { l: 46, r: 8, t: 8, b: 18 }, pw = W - pad.l - pad.r, ph = H - pad.t - pad.b;
  const groups = sep ? series.map(s => [s]) : [series];
  groups.forEach((grp, gi) => {
    const v = grp.flatMap(ys), lo = o.zero === false ? Math.min(...v) : Math.min(0, ...v), hi = Math.max(...v, lo + 1e-9), sx = p => pad.l + (p - X0) / Math.max(1, X1 - X0) * pw, sy = p => pad.t + ph - (p - lo) / (hi - lo) * ph;
    if (gi === 0) { x.strokeStyle = 'rgba(150,180,230,.12)'; x.fillStyle = '#66748a'; x.font = '10px sans-serif'; for (let i = 0; i <= 3; i++) { const yv = lo + (hi - lo) * i / 3, yy = sy(yv); x.beginPath(); x.moveTo(pad.l, yy); x.lineTo(W - pad.r, yy); x.stroke(); x.fillText((grp[0].fmt || short)(yv), 2, yy + 3); } if (lo < 0) { x.strokeStyle = 'rgba(255,255,255,.3)'; x.beginPath(); x.moveTo(pad.l, sy(0)); x.lineTo(W - pad.r, sy(0)); x.stroke(); } if (o.xfmt) { x.fillText(o.xfmt(X0), pad.l, H - 4); const e = o.xfmt(X1); x.fillText(e, W - pad.r - x.measureText(e).width, H - 4); } }
    for (const s of grp) { if (s.d.length < 2) continue; x.strokeStyle = s.c; x.lineWidth = 1.8; x.beginPath(); s.d.forEach((p, i) => i ? x.lineTo(sx(p[0]), sy(p[1])) : x.moveTo(sx(p[0]), sy(p[1]))); x.stroke(); if (s.fill) { x.lineTo(sx(s.d[s.d.length - 1][0]), sy(lo)); x.lineTo(sx(s.d[0][0]), sy(lo)); x.closePath(); x.fillStyle = s.c + '22'; x.fill(); } }
  });
}
/** Barras horizontais simples */
export function hbars(items, fmt = short, max) { const m = max ?? Math.max(1e-9, ...items.map(i => Math.abs(i[1]))); return h('div', items.map(([n, v, c]) => h('div.row', { style: { margin: '3px 0', gap: '6px' } }, h('span', { style: { width: '42%', fontSize: '12px', color: 'var(--dim)' } }, n), h('div', { style: { flex: 1, height: '8px', background: 'rgba(255,255,255,.06)', borderRadius: '4px', overflow: 'hidden' } }, h('i', { style: { display: 'block', height: '100%', width: Math.abs(v) / m * 100 + '%', background: c || (v < 0 ? 'var(--bad)' : 'var(--acc2)') } })), h('span', { style: { width: '74px', textAlign: 'right', fontSize: '12px', fontVariantNumeric: 'tabular-nums' } }, fmt(v))))); }
/** Radar (notas por domínio) */
export function radar(sets, keys, names) {
  const c = h('canvas', { style: { width: '100%', height: '220px', display: 'block' }, role: 'img', 'aria-label': 'Notas por domínio' });
  requestAnimationFrame(() => { const r = c.getBoundingClientRect(); if (!r.width) return; const d = Math.min(2, devicePixelRatio); c.width = r.width * d; c.height = r.height * d; const x = c.getContext('2d'); x.scale(d, d); const cx = r.width / 2, cy = r.height / 2 + 4, R = Math.min(cx, cy) - 26, n = keys.length, ang = i => -Math.PI / 2 + i / n * Math.PI * 2;
    x.strokeStyle = 'rgba(150,180,230,.15)'; for (let k = 1; k <= 4; k++) { x.beginPath(); for (let i = 0; i <= n; i++) { const a = ang(i % n); x.lineTo(cx + Math.cos(a) * R * k / 4, cy + Math.sin(a) * R * k / 4); } x.stroke(); }
    x.fillStyle = '#9aa8bd'; x.font = '10px sans-serif'; x.textAlign = 'center'; keys.forEach((k, i) => { const a = ang(i); x.fillText(names[k], cx + Math.cos(a) * (R + 14), cy + Math.sin(a) * (R + 12) + 3); });
    for (const s of sets) { x.beginPath(); keys.forEach((k, i) => { const a = ang(i), v = (s.v[k] || 0) / 100; x.lineTo(cx + Math.cos(a) * R * v, cy + Math.sin(a) * R * v); }); x.closePath(); x.strokeStyle = s.c; x.lineWidth = 1.6; x.stroke(); x.fillStyle = s.c + '26'; x.fill(); } });
  return c;
}
export function toast(msg, kind = 'info', ms = 3800, record = true) {
  if (record) emit('ui-notice', {kind,text:msg});
  const cx = document.getElementById('toasts');
  if (!cx) return;
  let timer, dismissed=false;
  const dismiss = () => { if (dismissed) return; dismissed=true; clearTimeout(timer); el.classList.add('sai'); setTimeout(()=>el.remove(),260); };
  const el = h('div.toast.' + kind, h('span.toast-copy',msg), h('button.toast-close',{type:'button',title:'Fechar aviso','aria-label':'Fechar aviso',onclick:dismiss},'×'));
  while (cx.children.length > 2) cx.firstChild.remove();
  cx.appendChild(el); timer=setTimeout(dismiss,ms);
}
export const RES = r => { if (r) toast(r.msg, r.ok ? 'bom' : 'erro'); return r; };
