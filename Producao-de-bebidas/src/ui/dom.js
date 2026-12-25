// Auxiliares de DOM, notificações toast, widgets de controle incremental e lista inteligente de leituras.
export function h(tag, attrs = {}, ...filhos) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style' && typeof v === 'object') {
      for (const [sk, sv] of Object.entries(v)) {
        if (sk.startsWith('--')) el.style.setProperty(sk, sv);
        else el.style[sk] = sv;
      }
    }
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'html') el.innerHTML = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const f of filhos.flat()) if (f != null && f !== false) el.append(f.nodeType ? f : document.createTextNode(String(f)));
  return el;
}

export const limpar = (el) => { while (el.firstChild) el.firstChild.remove(); return el; };

/** Seção recolhida. `id` mantém o estado aberto quando a página é redesenhada. */
export const dobra = (id, titulo, nota, ...conteudo) => h('details', { class: 'jogo-card jogo-dobra', 'data-manter': id },
  h('summary', {}, h('span', {}, titulo), nota ? h('small', {}, nota) : ''), ...conteudo);

let toastT = 0;
export function toast(txt, ms = 3200) {
  const t = document.getElementById('toast');
  if (!t) return;
  if (!txt) { t.classList.remove('on'); return; } // aviso vencido: a tela mudou de assunto
  t.textContent = virgula(txt);
  // Centrado na cena, para não cobrir os controles do painel; com janela aberta, centrado na tela.
  const cena = document.querySelector('dialog[open], #modal:not([hidden])') ? null : document.getElementById('cena')?.getBoundingClientRect();
  t.style.left = cena?.width ? `${Math.round(cena.left + cena.width / 2)}px` : '';
  t.classList.remove('on');
  void t.offsetWidth;
  t.classList.add('on');
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove('on'), ms);
}

/** Vírgula decimal nas leituras vindas da simulação (códigos como V1.2 ficam como estão). */
export const virgula = (t) => String(t ?? '').replace(/(?<![A-Z]\d*)(\d)\.(\d{1,2})(?!\d)/g, '$1,$2');

export const ESTADO_TXT = { ok: 'ok', alerta: 'atenção', erro: 'erro', info: '' };

/** Controle genérico com atualização incremental (não perde foco nem estado de digitação). */
export function controle(c) {
  const wrap = h('div', { class: `ctl${c.tipo === 'botao' ? ' ctl-bt-row' : ''}`, 'data-id': c.id });
  const lab = h('span', {}, c.label);
  const mot = h('div', { class: 'motivo', id: `mot-${c.id}-${Math.random().toString(36).slice(2, 7)}` });
  let el;
  let valEl;

  if (c.tipo === 'toggle') {
    el = h('button', {
      class: 'tg',
      type: 'button',
      onclick: () => { if (!el.disabled) c.acao(!(el.getAttribute('aria-pressed') === 'true')); },
    });
    wrap.append(lab, el);
  } else if (c.tipo === 'botao') {
    el = h('button', { class: 'bt', type: 'button', onclick: () => c.acao() }, c.label);
    wrap.append(el);
  } else if (c.tipo === 'slider') {
    valEl = h('span', { class: 'ctl-val' });
    el = h('input', {
      type: 'range',
      name: c.id,
      min: c.min,
      max: c.max,
      step: c.passo ?? 0.01,
      'aria-label': c.label,
      oninput: (e) => c.acao(Number(e.target.value)),
    });
    el.value = c.valor;
    wrap.append(lab, valEl, el);
  } else if (c.tipo === 'escolha') {
    el = h(
      'select',
      { name: c.id, 'aria-label': c.label, onchange: (e) => c.acao(e.target.value) },
      ...c.opcoes.map(([v, t]) => h('option', { value: v }, t)),
    );
    wrap.append(lab, el);
  } else if (c.tipo === 'dosagem') {
    const num = h('input', {
      type: 'number',
      name: c.id,
      min: c.min,
      max: c.max,
      step: c.passo,
      value: c.valor,
      'aria-label': `${c.label} (${c.unidade})`,
      onchange: (e) => c.mudar(e.target.value),
    });
    el = h('button', {
      class: 'bt mini destaque',
      type: 'button',
      onclick: () => { c.mudar(num.value); c.acao(); },
    }, 'Adicionar');
    wrap.append(lab, h('span', { class: 'ctl-dos' }, num, h('span', { class: 'ctl-un' }, c.unidade), el));
  }

  wrap.append(mot);

  const atualizar = (n) => {
    c = n;
    const dis = n.enabled === false;
    if (el) {
      el.disabled = dis;
      if (dis && n.motivo) el.setAttribute('aria-describedby', mot.id);
      else el.removeAttribute('aria-describedby');
    }
    mot.textContent = dis && n.motivo ? n.motivo : '';
    if (n.tipo === 'botao' && el.textContent !== n.label) el.textContent = n.label;
    if (n.tipo === 'toggle') {
      el.setAttribute('aria-pressed', String(!!n.valor));
      el.textContent = n.valor ? n.rotuloOn || 'Ligado' : n.rotuloOff || 'Desligado';
    }
    if (n.tipo === 'slider') {
      if (document.activeElement !== el) el.value = n.valor;
      valEl.textContent = virgula(n.fmt ? n.fmt(n.valor) : `${Number(n.valor).toFixed(1)} ${n.unidade || ''}`.trim());
    }
    if (n.tipo === 'escolha' && document.activeElement !== el) {
      el.value = String(n.valor);
    }
  };

  atualizar(c);
  return { el: wrap, atualizar };
}

/** Lista de leituras/sensores com quebra inteligente para valores longos e destaque semântico. */
export function leituras(lista) {
  const dl = h('dl', { class: 'leit' });
  for (const l of lista) {
    const valStr = virgula(l.valor ?? '—');
    const labStr = String(l.label ?? '');
    const longo = valStr.length > 22 || labStr.length + valStr.length > 38;
    const est = l.estado || 'info';
    const row = h(
      'div',
      { class: `leit-row${longo ? ' longo' : ''}${est !== 'info' ? ` estado-${est}` : ''}` },
      h('dt', {}, labStr),
      h(
        'dd',
        { class: `est-${est}` },
        valStr,
        est === 'erro' || est === 'alerta' ? h('span', { class: 'vh' }, ` (${ESTADO_TXT[est]})`) : '',
      ),
    );
    dl.append(row);
  }
  return dl;
}
