// Utilitários compartilhados por todo o jogo.
(function(){
  const C = window.ChemCore = window.ChemCore || {};
  const U = C.Utils = {};

  U.clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  U.lerp = (a, b, t) => a + (b - a) * t;
  U.ease = t => t * t * (3 - 2 * t);
  U.rects = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

  U.escape = s => String(s ?? '').replace(/[&<>'"]/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[ch]));
  U.el = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };

  U.num = (n, digits = 2) => Number(n).toLocaleString('pt-BR', {maximumFractionDigits:digits});
  U.signed = n => n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : '0';
  U.formatTime = s => {
    s = Math.max(0, Math.floor(s || 0));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  };
  U.formatDate = d => new Intl.DateTimeFormat('pt-BR', {dateStyle:'short', timeStyle:'short'}).format(new Date(d));
  // Data no fuso do aparelho: com toISOString() o "dia" virava às 21h no Brasil.
  U.dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  U.id = prefix => `${prefix || 'id'}-${Math.random().toString(36).slice(2, 9)}`;
  U.hash = s => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
  U.seeded = seed => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
  U.shuffle = (arr, rng = Math.random) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  // Embaralha garantindo que a ordem original não saia pronta.
  U.scramble = arr => {
    if (arr.length < 2) return [...arr];
    for (let k = 0; k < 40; k++) { const a = U.shuffle(arr); if (a.filter((x, i) => x === arr[i]).length <= Math.floor(arr.length / 4)) return a; }
    return [...arr].reverse();
  };
  U.gcd = (a, b) => b ? U.gcd(b, a % b) : a;

  U.safeJSON = (text, fallback) => { try { return JSON.parse(text); } catch { return fallback; } };
  U.csvCell = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
  U.download = (filename, text, type = 'application/json') => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], {type}));
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  };

  // ---- Notação química: os dados usam ₂ e ³⁺; a tela mostra índices de verdade. ----
  const SUB = {'₀':'0','₁':'1','₂':'2','₃':'3','₄':'4','₅':'5','₆':'6','₇':'7','₈':'8','₉':'9','₊':'+','₋':'−','ₙ':'n'};
  const SUP = {'⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9','⁺':'+','⁻':'−'};
  U.chemRuns = text => {
    const runs = [];
    for (const ch of String(text ?? '')) {
      const kind = ch in SUB ? 'sub' : ch in SUP ? 'sup' : '';
      const c = SUB[ch] ?? SUP[ch] ?? ch;
      const last = runs[runs.length - 1];
      if (last && last.kind === kind) last.text += c; else runs.push({kind, text:c});
    }
    return runs;
  };
  U.chem = text => U.chemRuns(text).map(r => r.kind ? `<${r.kind}>${U.escape(r.text)}</${r.kind}>` : U.escape(r.text)).join('');
  // Mesmo texto, no canvas. Devolve a largura desenhada.
  U.chemDraw = (g, text, x, y, {size = 18, weight = 500, align = 'center', color = null} = {}) => {
    const runs = U.chemRuns(text);
    const font = k => `${weight} ${k ? size * .66 : size}px ${U.font}`;
    let w = 0;
    for (const r of runs) { g.font = font(r.kind); r.w = g.measureText(r.text).width; w += r.w; }
    let cx = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
    if (color) g.fillStyle = color;
    const old = g.textAlign;
    g.textAlign = 'left';
    for (const r of runs) {
      g.font = font(r.kind);
      g.fillText(r.text, cx, y + (r.kind === 'sub' ? size * .2 : r.kind === 'sup' ? -size * .36 : 0));
      cx += r.w;
    }
    g.textAlign = old;
    return w;
  };
  U.font = '"DM Sans", "Segoe UI", system-ui, sans-serif';

  // ---- Modulador: três cargas, cada uma com a cor e o símbolo que a Química usa. ----
  U.modes = ['electron', 'proton', 'thermal'];
  U.modeLabel = {electron:'Elétrons', proton:'Prótons', thermal:'Calor', catalyst:'Impulso catalítico'};
  U.modeSign = {electron:'−', proton:'+', thermal:'Δ', catalyst:'»'};
  U.modeColor = {electron:'#8cc4f2', proton:'#f08d78', thermal:'#f4bd63', catalyst:'#9fe0c6'};
  U.actionLabel = {left:'Mover para a esquerda', right:'Mover para a direita', jump:'Pular (duas vezes no ar)', dash:'Impulso', fire:'Disparar', interact:'Usar terminal', pause:'Pausar', mode1:'Elétrons', mode2:'Prótons', mode3:'Calor'};
  U.keyName = code => ({Space:'Espaço', ArrowLeft:'←', ArrowRight:'→', ArrowUp:'↑', ArrowDown:'↓', Escape:'Esc', ShiftLeft:'Shift', ShiftRight:'Shift', ControlLeft:'Ctrl', ControlRight:'Ctrl', Enter:'Enter', Tab:'Tab'}[code] || String(code).replace(/^(Key|Digit|Numpad)/, ''));
})();
