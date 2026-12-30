// Biblioteca do jogo: perguntas, histórico, estatísticas e regras numa janela só.
import { uid, normalizeKey } from './data-store.js?v=20261229-falas';
import { $, $$, esc, num, plural, icon, ask, confirmAsk, wireDialog } from './ui.js?v=20261229-falas';

const LEVELS = { easy: 'Fácil', medium: 'Média', hard: 'Difícil' };
const TABS = { content: 'Perguntas', history: 'Histórico', stats: 'Estatísticas', rules: 'Regras' };
const PAGE = 40;
const when = (value) => (value ? new Date(value).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '');
const clock = (ms) => { const s = Math.round((ms || 0) / 1000); return s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${s % 60 ? `${s % 60} s` : ''}`.trim(); };
const pct = (a, b) => (b ? `${Math.round((a / b) * 100)}%` : 'sem dados');
const cap = (text) => { const t = String(text || ''); return t === t.toUpperCase() ? t.charAt(0) + t.slice(1).toLowerCase() : t; };
const isSolved = (r) => r.solved === true || Boolean(r.solvedBy);

function download(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
const today = () => new Date().toLocaleDateString('sv-SE');
// Ponto e vírgula: é o que o Excel em português abre direto em colunas.
const csv = (rows) => `\ufeff${rows.map((row) => row.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(';')).join('\r\n')}`;

export function parseCsv(input) {
  const text = String(input).replace(/^\ufeff/, '');
  const head = text.slice(0, text.search(/[\r\n]|$/)).replace(/"[^"]*"/g, '');
  const sep = [';', '\t', ','].map((s) => [s, head.split(s).length]).sort((a, b) => b[1] - a[1])[0][0];
  const rows = [];
  let row = [], cell = '', quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (quoted) { if (ch === '"' && text[i + 1] === '"') { cell += '"'; i += 1; } else if (ch === '"') quoted = false; else cell += ch; }
    else if (ch === '"') quoted = true;
    else if (ch === sep) { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i += 1; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += ch;
  }
  row.push(cell); rows.push(row);
  return rows.filter((r) => r.some((c) => c.trim()));
}
export function readLevel(value) {
  const key = normalizeKey(value);
  if (/^(EASY|FACIL|F|1)$/.test(key)) return 'easy';
  if (/^(HARD|DIFICIL|D|3)$/.test(key)) return 'hard';
  return 'medium';
}

export function createLibrary({ store, config, toast }) {
  const state = { themes: [], questions: [], history: [], view: 'content', page: 0, search: '', theme: '', level: '', sort: 'az', selecting: false, selected: new Set(), historySearch: '' };
  document.body.insertAdjacentHTML('beforeend', `
    <dialog id="libraryDialog" class="sheet library" aria-label="Biblioteca do jogo">
      <header class="sheet-head"><nav class="tabs" role="tablist">${Object.entries(TABS).map(([id, label]) => `<button type="button" role="tab" data-tab="${id}">${label}</button>`).join('')}</nav>
        <button class="icon-button" type="button" data-close aria-label="Fechar">${icon('fechar')}</button></header>
      <div id="libraryBody" class="library-body"></div>
    </dialog>
    <dialog id="editorDialog" class="sheet editor" aria-label="Editar"></dialog>
    <input id="importInput" type="file" accept=".json,.csv,application/json,text/csv" hidden>`);
  const dialog = wireDialog($('#libraryDialog'));
  const editor = wireDialog($('#editorDialog'));
  const body = $('#libraryBody');
  const importInput = $('#importInput');
  const themeName = (id) => cap(state.themes.find((t) => t.id === id)?.name || 'Sem tema');

  async function refresh() {
    await store.ready;
    [state.themes, state.questions, state.history] = await Promise.all([store.listThemes(), store.listQuestions(), store.listHistory()]);
    state.themes.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  }
  async function open(view = 'content') { state.view = view; if (!dialog.open) dialog.showModal(); await refresh(); render(); }
  function render() {
    $$('[data-tab]', dialog).forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === state.view)));
    ({ content: renderContent, themes: renderThemes, history: renderHistory, stats: renderStats, rules: renderRules })[state.view]();
    body.scrollTop = 0;
  }
  $$('[data-tab]', dialog).forEach((b) => b.addEventListener('click', () => { state.view = b.dataset.tab; render(); }));

  // Um só ouvinte para os botões da janela: cada um diz a sua ação em data-do.
  const actions = {};
  body.addEventListener('click', (e) => { const b = e.target.closest('[data-do]'); if (!b) return; b.closest('details')?.removeAttribute('open'); actions[b.dataset.do]?.(b.dataset.id, b); });
  const more = (items) => `<details class="more"><summary class="button button-glass">Mais</summary><div>${items.map(([id, label]) => `<button type="button" data-do="${id}">${label}</button>`).join('')}</div></details>`;
  document.addEventListener('click', (e) => $$('details.more[open]').forEach((d) => { if (!d.contains(e.target)) d.open = false; }));

  // ---------------------------------------------------------------- perguntas
  function renderContent() {
    const active = state.questions.filter((q) => q.enabled && state.themes.find((t) => t.id === q.themeId)?.enabled).length;
    const options = (list, value) => list.map(([v, label]) => `<option value="${esc(v)}" ${v === value ? 'selected' : ''}>${esc(label)}</option>`).join('');
    body.innerHTML = `
      <div class="tools"><p class="tally"><b>${num(active)}</b> ${active === 1 ? 'pergunta no jogo' : 'perguntas no jogo'}, de ${num(state.questions.length)}</p>
        ${more([['themes', 'Organizar temas'], ['select', 'Selecionar várias'], ['import', 'Importar arquivo'], ['backup', 'Baixar cópia de segurança'], ['sheet', 'Baixar planilha'], ['forget', 'Esquecer as perguntas recentes'], ['reset', 'Voltar às perguntas originais']])}
        <button type="button" class="button button-gold" data-do="new">Nova pergunta</button></div>
      <div class="filters"><input type="search" data-filter="search" placeholder="Buscar pergunta ou resposta" aria-label="Buscar pergunta ou resposta" value="${esc(state.search)}">
        <select data-filter="theme" aria-label="Tema">${options([['', 'Todos os temas'], ...state.themes.map((t) => [t.id, cap(t.name)])], state.theme)}</select>
        <select data-filter="level" aria-label="Dificuldade">${options([['', 'Toda dificuldade'], ...Object.entries(LEVELS)], state.level)}</select>
        <select data-filter="sort" aria-label="Ordem">${options([['az', 'De A a Z'], ['newest', 'Mais novas'], ['played', 'Mais jogadas'], ['hardest', 'Menos acertadas'], ['paused', 'Pausadas primeiro']], state.sort)}</select></div>
      <div id="bulkBar" class="bulk" hidden></div>
      <ul id="questionList" class="rows"></ul><div id="pager" class="pager"></div>`;
    $$('[data-filter]', body).forEach((input) => input.addEventListener('input', () => { state[input.dataset.filter] = input.value; state.page = 0; renderQuestions(); }));
    renderQuestions();
  }

  function filtered() {
    const words = normalizeKey(state.search).split(' ').filter(Boolean);
    const rate = (q) => (q.timesPlayed ? q.timesSolved / q.timesPlayed : 2);
    const order = {
      az: (a, b) => a.answer.localeCompare(b.answer, 'pt-BR'), newest: (a, b) => String(b.createdAt).localeCompare(String(a.createdAt)),
      played: (a, b) => b.timesPlayed - a.timesPlayed, hardest: (a, b) => rate(a) - rate(b), paused: (a, b) => Number(a.enabled) - Number(b.enabled),
    }[state.sort];
    return state.questions.filter((q) => {
      if ((state.theme && q.themeId !== state.theme) || (state.level && q.difficulty !== state.level)) return false;
      if (!words.length) return true;
      const text = normalizeKey([q.question, q.answer, q.tags?.join(' '), q.notes, themeName(q.themeId)].join(' '));
      return words.every((w) => text.includes(w));
    }).sort(order);
  }

  function renderQuestions() {
    const list = filtered();
    const pages = Math.max(1, Math.ceil(list.length / PAGE));
    state.page = Math.min(state.page, pages - 1);
    $('#questionList').innerHTML = list.slice(state.page * PAGE, (state.page + 1) * PAGE).map((q) => `
      <li class="row ${q.enabled ? '' : 'is-off'}">
        ${state.selecting ? `<input type="checkbox" data-pick="${esc(q.id)}" ${state.selected.has(q.id) ? 'checked' : ''} aria-label="Selecionar ${esc(q.answer)}">` : ''}
        <div class="row-main"><strong>${esc(q.answer)}</strong><p>${esc(q.question || 'Sem pergunta: aparece só o tema.')}</p><small>${esc(themeName(q.themeId))}, ${LEVELS[q.difficulty].toLowerCase()}, ${plural(q.hints.length, 'dica', 'dicas')}${q.timesPlayed ? `, acertada em ${pct(q.timesSolved, q.timesPlayed)} de ${plural(q.timesPlayed, 'vez', 'vezes')}` : ''}</small></div>
        <input type="checkbox" role="switch" class="switch" data-toggle="${esc(q.id)}" ${q.enabled ? 'checked' : ''} aria-label="${esc(q.answer)} no jogo">
        <button type="button" class="icon-button" data-do="edit" data-id="${esc(q.id)}" aria-label="Editar ${esc(q.answer)}">${icon('lapis')}</button>
        <button type="button" class="icon-button" data-do="remove" data-id="${esc(q.id)}" aria-label="Excluir ${esc(q.answer)}">${icon('lixo')}</button>
      </li>`).join('') || '<li class="empty">Nenhuma pergunta combina com essa busca.</li>';
    $('#pager').innerHTML = pages > 1 ? `<button type="button" class="icon-button" data-do="prev" aria-label="Página anterior" ${state.page ? '' : 'disabled'}>${icon('voltar')}</button><span>${state.page + 1} de ${pages}</span><button type="button" class="icon-button" data-do="next" aria-label="Próxima página" ${state.page < pages - 1 ? '' : 'disabled'}>${icon('avancar')}</button>` : '';
    $$('[data-toggle]', body).forEach((i) => i.addEventListener('change', async () => { const q = state.questions.find((x) => x.id === i.dataset.toggle); await store.putQuestion({ ...q, enabled: i.checked }); q.enabled = i.checked; i.closest('.row').classList.toggle('is-off', !i.checked); }));
    $$('[data-pick]', body).forEach((i) => i.addEventListener('change', () => { i.checked ? state.selected.add(i.dataset.pick) : state.selected.delete(i.dataset.pick); renderBulk(); }));
    renderBulk();
  }
  function renderBulk() {
    const bar = $('#bulkBar');
    bar.hidden = !state.selecting;
    if (!state.selecting) return;
    bar.innerHTML = `<strong>${plural(state.selected.size, 'selecionada', 'selecionadas')}</strong><button type="button" data-do="bulkAll">Marcar as ${num(filtered().length)} da lista</button><button type="button" data-do="bulkOn">Ativar</button><button type="button" data-do="bulkOff">Pausar</button><select id="bulkTheme" aria-label="Mover para o tema"><option value="">Mover para…</option>${state.themes.map((t) => `<option value="${esc(t.id)}">${esc(cap(t.name))}</option>`).join('')}</select><button type="button" data-do="bulkDelete">Excluir</button><button type="button" data-do="select">Concluir</button>`;
    $('#bulkTheme').addEventListener('change', (e) => { if (e.target.value) bulk({ themeId: e.target.value }); });
  }
  async function bulk(patch) { if (!state.selected.size) { toast('Marque pelo menos uma pergunta.'); return; } await store.bulkUpdateQuestions([...state.selected], patch); state.selected.clear(); await refresh(); renderContent(); }

  Object.assign(actions, {
    new: () => editQuestion(), edit: (id) => editQuestion(id), prev: () => { state.page -= 1; renderQuestions(); body.scrollTop = 0; }, next: () => { state.page += 1; renderQuestions(); body.scrollTop = 0; },
    themes: () => { state.view = 'themes'; render(); }, back: () => { state.view = 'content'; render(); },
    select: () => { state.selecting = !state.selecting; state.selected.clear(); renderQuestions(); },
    bulkAll: () => { filtered().forEach((q) => state.selected.add(q.id)); renderQuestions(); }, bulkOn: () => bulk({ enabled: true }), bulkOff: () => bulk({ enabled: false }),
    bulkDelete: async () => { if (!state.selected.size || !await confirmAsk(`Excluir ${plural(state.selected.size, 'pergunta', 'perguntas')}?`, 'Não dá para desfazer.', 'Excluir')) return; await store.deleteQuestions([...state.selected]); state.selected.clear(); await refresh(); renderContent(); },
    remove: async (id) => { const q = state.questions.find((x) => x.id === id); if (!await confirmAsk('Excluir esta pergunta?', q.answer, 'Excluir')) return; await store.deleteQuestions([id]); state.selected.delete(id); await refresh(); renderQuestions(); },
    import: () => importInput.click(),
    backup: async () => download(`roda-a-roda-${today()}.json`, JSON.stringify(await store.exportBackup(), null, 2), 'application/json'),
    sheet: () => download(`roda-a-roda-perguntas-${today()}.csv`, csv([['id', 'tema', 'pergunta', 'resposta', 'dificuldade', 'ativa', 'pontuacao_base', 'tags', 'dicas', 'notas'], ...state.questions.map((q) => [q.id, themeName(q.themeId), q.question, q.answer, LEVELS[q.difficulty], q.enabled ? 'sim' : 'não', q.baseScore ?? '', q.tags.join('|'), q.hints.join('|'), q.notes])]), 'text/csv;charset=utf-8'),
    forget: async () => { await store.setKv('recentQuestionIds', []); toast('Pronto: qualquer pergunta pode voltar a sair.'); },
    reset: async () => { if (!await confirmAsk('Voltar às perguntas originais?', 'Os temas e perguntas que você criou ou mudou serão apagados. O histórico fica.', 'Apagar e voltar')) return; await store.resetDefaults(); await refresh(); renderContent(); toast('Perguntas originais de volta.'); },
  });

  // ---------------------------------------------------------------- temas
  function renderThemes() {
    body.innerHTML = `<div class="tools"><button type="button" class="button button-glass" data-do="back">Voltar às perguntas</button><button type="button" class="button button-gold" data-do="newTheme">Novo tema</button></div>
      <ul class="rows">${state.themes.map((t) => `<li class="row ${t.enabled ? '' : 'is-off'}"><div class="row-main"><strong>${esc(cap(t.name))}</strong><small>${plural(state.questions.filter((q) => q.themeId === t.id).length, 'pergunta', 'perguntas')}</small></div><input type="checkbox" role="switch" class="switch" data-theme="${esc(t.id)}" ${t.enabled ? 'checked' : ''} aria-label="${esc(cap(t.name))} no jogo"><button type="button" class="icon-button" data-do="editTheme" data-id="${esc(t.id)}" aria-label="Mudar o nome de ${esc(cap(t.name))}">${icon('lapis')}</button><button type="button" class="icon-button" data-do="removeTheme" data-id="${esc(t.id)}" aria-label="Excluir ${esc(cap(t.name))}">${icon('lixo')}</button></li>`).join('')}</ul>`;
    $$('[data-theme]', body).forEach((i) => i.addEventListener('change', async () => { const t = state.themes.find((x) => x.id === i.dataset.theme); await store.putTheme({ ...t, enabled: i.checked }); await refresh(); i.closest('.row').classList.toggle('is-off', !i.checked); }));
  }
  Object.assign(actions, {
    newTheme: () => editTheme(), editTheme: (id) => editTheme(id),
    removeTheme: async (id) => { const t = state.themes.find((x) => x.id === id); const n = state.questions.filter((q) => q.themeId === id).length; if (!await confirmAsk(`Excluir o tema ${cap(t.name)}?`, n ? `As ${plural(n, 'pergunta dele vai', 'perguntas dele vão')} junto. Não dá para desfazer.` : '', 'Excluir')) return; await store.deleteTheme(id, { cascade: true }); await refresh(); render(); },
  });
  function editTheme(id = '') {
    const theme = state.themes.find((t) => t.id === id) || { name: '', enabled: true };
    editor.innerHTML = `<form class="form" novalidate><h2>${id ? 'Mudar tema' : 'Novo tema'}</h2><label class="field"><span>Nome</span><input name="name" maxlength="60" value="${esc(theme.name)}"></label><p class="form-status" role="status"></p><div class="ask-actions"><button type="button" class="button button-glass" data-close>Cancelar</button><button class="button button-gold">Salvar</button></div></form>`;
    editor.showModal();
    $('form', editor).addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = e.target.elements.name.value.trim();
      const status = $('.form-status', editor);
      if (!name) { status.textContent = 'Escreva o nome do tema.'; return; }
      if (state.themes.some((t) => t.id !== id && normalizeKey(t.name) === normalizeKey(name))) { status.textContent = 'Já existe um tema com esse nome.'; return; }
      await store.putTheme({ ...theme, id: id || uid('theme'), name });
      editor.close(); await refresh(); render();
    });
  }

  // ---------------------------------------------------------------- editor de pergunta
  function editQuestion(id = '') {
    if (!state.themes.length) { toast('Crie um tema antes.'); return; }
    const q = state.questions.find((x) => x.id === id) || { themeId: state.theme || state.themes[0].id, question: '', answer: '', hints: [], difficulty: 'medium', enabled: true, baseScore: null, tags: [], notes: '' };
    let hints = [...q.hints, ...Array(Math.max(1, 3 - q.hints.length)).fill('')];
    editor.innerHTML = `<form class="form" novalidate><h2>${id ? 'Editar pergunta' : 'Nova pergunta'}</h2>
      <label class="field"><span>Pergunta</span><textarea name="question" rows="2" maxlength="300">${esc(q.question)}</textarea></label>
      <label class="field"><span>Resposta que aparece no painel</span><input name="answer" maxlength="90" value="${esc(q.answer)}"></label>
      <div class="form-row"><label class="field"><span>Tema</span><select name="themeId">${state.themes.map((t) => `<option value="${esc(t.id)}" ${t.id === q.themeId ? 'selected' : ''}>${esc(cap(t.name))}</option>`).join('')}</select></label>
      <label class="field"><span>Dificuldade</span><select name="difficulty">${Object.entries(LEVELS).map(([v, l]) => `<option value="${v}" ${v === q.difficulty ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div>
      <fieldset class="hint-fields"><legend>Dicas, da mais difícil para a mais fácil</legend><div></div><button type="button" class="add-player">${icon('mais')} Outra dica</button></fieldset>
      <details class="extra"><summary>Mais detalhes</summary><label class="field"><span>Bônus próprio (vazio usa o das regras)</span><input name="baseScore" type="number" min="0" step="50" value="${q.baseScore ?? ''}"></label><label class="field"><span>Palavras-chave, separadas por vírgula</span><input name="tags" value="${esc(q.tags.join(', '))}"></label><label class="field"><span>Anotações</span><textarea name="notes" rows="2">${esc(q.notes)}</textarea></label></details>
      <p class="form-status" role="status"></p>
      <div class="ask-actions"><button type="button" class="button button-glass" data-close>Cancelar</button><button class="button button-gold">Salvar</button></div></form>`;
    const form = $('form', editor);
    const status = $('.form-status', editor);
    const box = $('.hint-fields div', editor);
    const draw = () => { box.innerHTML = hints.map((h, i) => `<input value="${esc(h)}" aria-label="Dica ${i + 1}" placeholder="Dica ${i + 1}" maxlength="200">`).join(''); $$('input', box).forEach((input, i) => { input.oninput = () => { hints[i] = input.value; }; }); };
    draw();
    $('.add-player', editor).addEventListener('click', () => { hints.push(''); draw(); box.lastElementChild.focus(); });
    const twin = () => { const a = normalizeKey(form.elements.answer.value); return a && state.questions.find((x) => x.id !== id && normalizeKey(x.answer) === a); };
    form.elements.answer.addEventListener('input', () => { const t = twin(); status.textContent = t ? `Já existe uma pergunta com essa resposta em ${themeName(t.themeId)}.` : ''; });
    editor.showModal();
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = form.elements;
      const answer = f.answer.value.trim();
      if (!/[A-Z]/.test(normalizeKey(answer))) { status.textContent = 'A resposta precisa ter pelo menos uma letra.'; f.answer.focus(); return; }
      await store.putQuestion({ ...q, id: id || uid('q'), themeId: f.themeId.value, difficulty: f.difficulty.value, question: f.question.value, answer, baseScore: f.baseScore.value, tags: f.tags.value, hints, notes: f.notes.value });
      editor.close(); await refresh(); renderContent(); toast('Pergunta salva.');
    });
  }

  // ---------------------------------------------------------------- importar
  importInput.addEventListener('change', async () => {
    const file = importInput.files?.[0];
    importInput.value = '';
    if (!file) return;
    try {
      const raw = await file.arrayBuffer();
      let text = new TextDecoder('utf-8').decode(raw);
      if (text.includes('\ufffd')) text = new TextDecoder('windows-1252').decode(raw); // planilha salva pelo Excel antigo
      const total = /\.json$/i.test(file.name) ? await importJson(JSON.parse(text)) : await importCsv(text);
      if (total == null) return;
      await refresh(); render(); toast(`${plural(total, 'pergunta importada', 'perguntas importadas')}.`);
    } catch (error) {
      console.error('[importar]', error);
      await ask({ title: 'Não deu para importar', text: error instanceof SyntaxError ? 'O arquivo não é uma cópia de segurança válida.' : error.message, actions: [{ label: 'Entendi', value: 'cancel', main: true }] });
    }
  });
  async function importJson(data) {
    store.validateBackup(data);
    const mode = await ask({ title: 'Como importar?', text: `O arquivo tem ${plural(data.questions.length, 'pergunta', 'perguntas')}. Juntar mantém o que você já tem. Trocar apaga perguntas, temas e histórico atuais.`, actions: [{ label: 'Cancelar', value: 'cancel' }, { label: 'Trocar tudo', value: 'replace', danger: true }, { label: 'Juntar', value: 'merge', main: true }] });
    if (!mode) return null;
    await store.importBackup(data, { mode, includeHistory: true });
    return data.questions.length;
  }
  async function importCsv(text) {
    const rows = parseCsv(text);
    const heads = (rows[0] || []).map(normalizeKey);
    const at = (name) => heads.indexOf(name);
    if (at('RESPOSTA') < 0 || at('TEMA') < 0) throw new Error('A planilha precisa ter as colunas "tema" e "resposta" na primeira linha.');
    if (rows.length < 2) throw new Error('A planilha só tem o cabeçalho.');
    const get = (row, name) => (at(name) < 0 ? '' : String(row[at(name)] ?? '').trim());
    const themes = new Map(state.themes.map((t) => [normalizeKey(t.name), t]));
    const fresh = [];
    const questions = rows.slice(1).map((row, i) => {
      const name = get(row, 'TEMA');
      const answer = get(row, 'RESPOSTA');
      if (!name || !/[A-Z]/.test(normalizeKey(answer))) throw new Error(`Linha ${i + 2}: faltou o tema, ou a resposta não tem letras. Nada foi importado.`);
      let theme = themes.get(normalizeKey(name));
      if (!theme) { theme = { id: uid('theme'), name, enabled: true }; themes.set(normalizeKey(name), theme); fresh.push(theme); }
      const list = (value) => value.split('|').map((x) => x.trim()).filter(Boolean);
      const old = state.questions.find((q) => q.id === get(row, 'ID'));
      return { ...old, id: get(row, 'ID') || uid('q'), themeId: theme.id, question: get(row, 'PERGUNTA'), answer, difficulty: readLevel(get(row, 'DIFICULDADE')), enabled: !['FALSE', '0', 'NAO', 'N'].includes(normalizeKey(get(row, 'ATIVA'))), baseScore: get(row, 'PONTUACAO_BASE'), tags: list(get(row, 'TAGS')), hints: list(get(row, 'DICAS')), notes: get(row, 'NOTAS') };
    });
    await store.bulkPut({ themes: fresh, questions });
    return questions.length;
  }

  // ---------------------------------------------------------------- histórico
  function renderHistory() {
    body.innerHTML = `<div class="tools"><p class="tally"><b>${num(state.history.length)}</b> ${state.history.length === 1 ? 'partida terminada' : 'partidas terminadas'}</p>${state.history.length ? more([['historySheet', 'Baixar planilha'], ['clearHistory', 'Apagar o histórico']]) : ''}</div>
      ${state.history.length ? `<div class="filters"><input type="search" id="historySearch" placeholder="Buscar jogador, tema ou resposta" aria-label="Buscar no histórico" value="${esc(state.historySearch)}"></div>` : ''}<ul id="historyList" class="rows"></ul>`;
    $('#historySearch')?.addEventListener('input', (e) => { state.historySearch = e.target.value; drawHistory(); });
    drawHistory();
  }
  function drawHistory() {
    const words = normalizeKey(state.historySearch).split(' ').filter(Boolean);
    const list = state.history.filter((m) => { if (!words.length) return true; const text = normalizeKey(JSON.stringify([m.players, m.selectedThemes, (m.rounds || []).map((r) => [r.theme, r.answer])])); return words.every((w) => text.includes(w)); });
    $('#historyList').innerHTML = list.map((m) => {
      const rounds = m.rounds || [];
      const names = (m.players || []).length > 1 ? (m.players || []).map((p) => `${esc(p.name)} ${num(p.score)}`).join(', ') : `${esc(m.players?.[0]?.name || 'Jogador')}, ${num(m.players?.[0]?.score)} pontos`;
      const titleText = m.tie ? 'Empate' : (m.players || []).length > 1 ? `${m.winner?.name || 'Jogador'} venceu` : `${num(m.winner?.score)} pontos`;
      return `<li class="row"><div class="row-main"><strong>${esc(titleText)}</strong><p>${names}</p><small>${when(m.completedAt)}${m.mode === 'multiplayer' ? ', online' : ''}, ${rounds.filter(isSolved).length} de ${plural(rounds.length, 'resposta', 'respostas')}, ${clock(m.durationMs)}</small></div><button type="button" class="button button-glass" data-do="detail" data-id="${esc(m.id)}">Detalhes</button><button type="button" class="icon-button" data-do="removeMatch" data-id="${esc(m.id)}" aria-label="Excluir esta partida">${icon('lixo')}</button></li>`;
    }).join('') || `<li class="empty">${state.history.length ? 'Nenhuma partida combina com essa busca.' : 'Quando uma partida terminar, ela aparece aqui.'}</li>`;
  }
  Object.assign(actions, {
    clearHistory: async () => { if (!await confirmAsk('Apagar todo o histórico?', 'As estatísticas dos jogadores somem junto. Não dá para desfazer.', 'Apagar')) return; await store.clearHistory(); await refresh(); render(); },
    removeMatch: async (id) => { if (!await confirmAsk('Excluir esta partida do histórico?', '', 'Excluir')) return; await store.deleteHistory(id); await refresh(); drawHistory(); },
    historySheet: () => download(`roda-a-roda-historico-${today()}.csv`, csv([['data', 'modo', 'vencedor', 'pontos', 'duração', 'rodadas', 'respostas certas', 'dicas', 'temas', 'jogadores'], ...state.history.map((m) => { const r = m.rounds || []; return [when(m.completedAt), m.mode === 'multiplayer' ? 'online' : 'local', m.winner?.name || '', m.winner?.score || 0, clock(m.durationMs), r.length, r.filter(isSolved).length, r.reduce((n, x) => n + (x.hintsUsed?.length || 0), 0), [...new Set(r.map((x) => x.theme).filter(Boolean))].join(', '), (m.players || []).map((p) => `${p.name}: ${p.score}`).join(', ')]; })]), 'text/csv;charset=utf-8'),
    detail: (id) => {
      const m = state.history.find((x) => x.id === id);
      if (!m) return;
      editor.innerHTML = `<header class="sheet-head"><h2>${when(m.completedAt)}</h2><button type="button" class="icon-button" data-close aria-label="Fechar">${icon('fechar')}</button></header>
        <ol class="podium is-small">${[...(m.players || [])].sort((a, b) => b.score - a.score).map((p, i) => `<li class="${i ? '' : 'is-first'}"><b>${i + 1}º</b><span>${esc(p.name)}</span><strong>${num(p.score)}</strong></li>`).join('')}</ol>
        ${(m.rounds || []).map((r, i) => {
          const wrong = (r.incorrectLetters || []).map((x) => (typeof x === 'string' ? x : x.letter)).filter(Boolean);
          return `<section class="match-round"><h3>Rodada ${i + 1}: ${esc(r.answer)}</h3><p>${esc(r.question)}</p><dl><div><dt>Quem resolveu</dt><dd>${esc(r.solvedBy || 'Ninguém')}</dd></div><div><dt>Tempo</dt><dd>${clock(r.durationMs)}</dd></div><div><dt>Letras erradas</dt><dd>${esc(wrong.join(', ') || 'Nenhuma')}</dd></div><div><dt>Dicas</dt><dd>${r.hintsUsed?.length || 0}</dd></div>${(r.incorrectSolves || []).length ? `<div><dt>Respostas erradas</dt><dd>${esc(r.incorrectSolves.map((x) => `${x.answer} (${x.player})`).join(', '))}</dd></div>` : ''}</dl></section>`;
        }).join('')}`;
      editor.showModal();
    },
  });

  // ---------------------------------------------------------------- estatísticas
  function renderStats() {
    const players = new Map(), themes = new Map(), questions = new Map();
    const at = (map, key, blank) => { if (!map.has(key)) map.set(key, { name: key, ...blank }); return map.get(key); };
    const player = (name) => at(players, name, { games: 0, wins: 0, total: 0, best: 0, hits: 0, misses: 0, solved: 0 });
    for (const m of state.history) {
      for (const p of m.players || []) { const row = player(p.name); row.games += 1; row.total += p.score || 0; row.best = Math.max(row.best, p.score || 0); if (!m.tie && m.winner?.name === p.name && m.players.length > 1) row.wins += 1; }
      for (const r of m.rounds || []) {
        const t = at(themes, cap(r.theme || 'Sem tema'), { played: 0, solved: 0 }); t.played += 1; if (isSolved(r)) t.solved += 1;
        const q = at(questions, r.answer, { played: 0, solved: 0 }); q.played += 1; if (isSolved(r)) q.solved += 1;
        if (r.solvedBy) player(r.solvedBy).solved += 1;
        for (const l of r.lettersAttempted || []) if (l.player) player(l.player)[l.correct ? 'hits' : 'misses'] += 1;
      }
    }
    if (!state.history.length) { body.innerHTML = '<p class="empty">As estatísticas aparecem depois da primeira partida terminada.</p>'; return; }
    const bar = (label, value, share, extra = '') => `<li><span>${esc(label)}</span><i><b style="width:${Math.round(share * 100)}%"></b></i><strong>${value}</strong>${extra ? `<small>${extra}</small>` : ''}</li>`;
    const top = (map, order, n) => [...map.values()].sort(order).slice(0, n);
    const people = top(players, (a, b) => b.total - a.total, 8);
    const most = Math.max(1, ...people.map((p) => p.total));
    body.innerHTML = `<div class="stats">
      <section><h3>Jogadores, por pontos somados</h3><ul class="bars">${people.map((p) => bar(p.name, num(p.total), p.total / most, `${plural(p.games, 'partida', 'partidas')}, ${plural(p.wins, 'vitória', 'vitórias')}, melhor placar ${num(p.best)}, acerta ${pct(p.hits, p.hits + p.misses)} das letras`)).join('')}</ul></section>
      <section><h3>Temas mais jogados, com a taxa de acerto</h3><ul class="bars">${top(themes, (a, b) => b.played - a.played, 8).map((t) => bar(t.name, pct(t.solved, t.played), t.solved / t.played, plural(t.played, 'rodada', 'rodadas'))).join('')}</ul></section>
      <section><h3>Respostas menos acertadas</h3><ul class="bars">${top(questions, (a, b) => a.solved / a.played - b.solved / b.played || b.played - a.played, 8).map((q) => bar(q.name, pct(q.solved, q.played), q.solved / q.played, plural(q.played, 'rodada', 'rodadas'))).join('')}</ul></section></div>`;
  }

  // ---------------------------------------------------------------- regras
  async function renderRules() {
    const base = config.defaultRules;
    const r = { ...base, ...(await store.getKv('rules', base)) };
    if (state.view !== 'rules') return;
    const hints = [0, 1, 2].map((i) => r.hintPenalties?.[i] ?? r.hintPenalties?.at?.(-1) ?? 0);
    const field = (name, label, value, attrs = 'min="0" step="50"') => `<label class="field"><span>${label}</span><input name="${name}" type="number" value="${value}" ${attrs}></label>`;
    const flag = (name, label, on, small = '') => `<label class="option"><span>${label}${small ? `<small>${small}</small>` : ''}</span><input name="${name}" class="switch" type="checkbox" role="switch" ${on ? 'checked' : ''}></label>`;
    body.innerHTML = `<form class="form rules" novalidate><p class="tally">Valem a partir da próxima partida. Online, valem as regras do anfitrião.</p>
      <div class="form-row">${field('solveBonus', 'Bônus por resolver', r.solveBonus)}${field('wrongSolvePenalty', 'Desconto por resposta errada', r.wrongSolvePenalty)}</div>
      <div class="form-row three">${hints.map((h, i) => field(`hint${i}`, `${i + 1}ª dica custa`, h)).join('')}</div>
      <div class="options">${flag('wrongSolveLosesTurn', 'Resposta errada passa a vez', r.wrongSolveLosesTurn !== false)}
        ${flag('bankruptRound', 'Perde tudo zera só os pontos da rodada', r.bankruptBehavior === 'round', 'Desligado, zera o placar inteiro do jogador')}
        ${flag('difficultyBonusEnabled', 'Pergunta difícil vale bônus maior', r.difficultyBonusEnabled)}
        <div class="form-row three" data-when="difficultyBonusEnabled">${field('easy', 'Fácil, vezes', r.difficultyMultipliers.easy, 'min="0.1" max="5" step="0.05"')}${field('medium', 'Média, vezes', r.difficultyMultipliers.medium, 'min="0.1" max="5" step="0.05"')}${field('hard', 'Difícil, vezes', r.difficultyMultipliers.hard, 'min="0.1" max="5" step="0.05"')}</div>
        ${flag('comboEnabled', 'Acertos seguidos valem mais', r.comboEnabled)}
        <div class="form-row" data-when="comboEnabled">${field('comboStep', 'Aumento por acerto', r.comboStep, 'min="0" max="1" step="0.05"')}${field('maxComboMultiplier', 'Limite, vezes', r.maxComboMultiplier, 'min="1" max="5" step="0.1"')}</div></div>
      <div class="ask-actions"><button type="button" class="button button-glass" data-do="resetRules">Voltar ao padrão</button><button class="button button-gold">Salvar regras</button></div></form>`;
    const form = $('form', body);
    const f = form.elements;
    const reveal = () => $$('[data-when]', form).forEach((n) => { n.hidden = !f[n.dataset.when].checked; });
    form.addEventListener('change', reveal); reveal();
    const n = (name, fallback = 0) => { const v = Number(String(f[name].value).replace(',', '.')); return f[name].value !== '' && Number.isFinite(v) ? Math.max(0, v) : fallback; };
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      await store.setKv('rules', { ...r, solveBonus: n('solveBonus'), wrongSolvePenalty: n('wrongSolvePenalty'), hintPenalties: [n('hint0'), n('hint1'), n('hint2')], comboStep: n('comboStep', 0.1), maxComboMultiplier: Math.max(1, n('maxComboMultiplier', 1.5)), difficultyMultipliers: { easy: n('easy', 1) || 1, medium: n('medium', 1.15) || 1.15, hard: n('hard', 1.35) || 1.35 }, bankruptBehavior: f.bankruptRound.checked ? 'round' : 'match', difficultyBonusEnabled: f.difficultyBonusEnabled.checked, comboEnabled: f.comboEnabled.checked, wrongSolveLosesTurn: f.wrongSolveLosesTurn.checked });
      toast('Regras salvas.');
    });
  }
  actions.resetRules = async () => { await store.setKv('rules', config.defaultRules); renderRules(); toast('Regras padrão de volta.'); };

  return { open };
}
