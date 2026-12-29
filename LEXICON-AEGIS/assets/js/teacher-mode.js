(function () {
  'use strict';
  const { escapeHTML: esc, cleanQuestion, solved } = window.LexiconEducationUtils;
  const store = window.LexiconStorage, edu = window.LexiconEducation, curriculum = window.LexiconCurriculum;

  function download(name, content, type) {
    const url = URL.createObjectURL(new Blob([content], { type })), a = document.createElement('a');
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
  // Ponto e vírgula + BOM: é o que o Excel em português abre direto em colunas e com acentos.
  function csvCell(value) {
    let s = String(value ?? ''); if (/^[=+\-@\t]/.test(s)) s = "'" + s;
    return /[";\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  }
  const option = (value, label, selected) => `<option value="${esc(value)}" ${String(value) === String(selected) ? 'selected' : ''}>${esc(label)}</option>`;
  const toggle = (name, label, value) => `<label class="toggle"><span>${label}</span><input type="checkbox" name="${name}" ${value ? 'checked' : ''}><i></i></label>`;

  const count = (n, one, many) => `${n} ${n === 1 ? one : many}`;

  class TeacherMode {
    constructor(hooks) { this.hooks = hooks; }
    get app() { return this.hooks.app; }

    render(root) {
      const t = store.state.teacher; this.root = root;
      root.innerHTML = `<section class="sheet teacher">
        <header class="sheet-head"><div><h1>Professor</h1><p class="lede">Monte a atividade e projete ou deixe a turma jogar. Sem login e sem internet.</p></div></header>
        <div class="teacher-grid">
          <form id="teacher-form">
            <div class="fields two">
              <label>Atividade<select name="mode">${option('practice', 'Treino com correção', t.mode)}${option('assessment', 'Avaliação', t.mode)}${option('random', 'Missão no jogo', t.mode)}</select></label>
              <label>Ano<select name="year">${[6, 7, 8, 9].map(y => option(y, `${y}º ano`, t.year)).join('')}</select></label>
              <label>Tópico<select name="topic"></select></label>
              <label>Nível<select name="supportLevel">${option(1, 'Com apoio', t.supportLevel)}${option(2, 'Guiado', t.supportLevel)}${option(3, 'Independente', t.supportLevel)}</select></label>
              <label data-for="questions">Questões<input name="sessionLength" type="number" inputmode="numeric" min="3" max="40" value="${Number(t.sessionLength) || 10}"></label>
            </div>
            <div class="toggles">${toggle('timers', '45 segundos por questão', t.timers)}${toggle('ptSupport', 'Instruções em português', t.ptSupport)}${toggle('projector', 'Letras grandes para projetor', t.projector)}<div data-for="mission">${toggle('combat', 'Criaturas no caminho', t.combat)}${toggle('bosses', 'Chefe no final', t.bosses)}</div></div>
            <div class="row"><button class="primary-button" type="submit">Iniciar</button><button class="quiet-button" type="button" id="preview">Ver questões</button></div>
            <p class="note" id="pool"></p>
          </form>
          <aside class="alignment" id="alignment"></aside>
        </div>
        <div id="question-list" hidden></div>
        <details class="class-data"><summary>Dados da turma</summary>
          <div class="row"><button class="quiet-button" id="csv">Resultados em planilha</button><button class="quiet-button" id="report">Relatório para imprimir</button><button class="quiet-button" id="bank">Baixar banco de questões</button><label class="quiet-button file">Importar questões<input id="import" type="file" accept="application/json,.json"></label></div>
          <div class="row"><button class="quiet-button danger" id="reset">Zerar o progresso do perfil atual</button><button class="quiet-button danger" id="clear">Apagar tudo deste aparelho</button></div>
        </details>
      </section>`;
      const $ = s => root.querySelector(s), form = $('#teacher-form'); this.form = form;
      this.fillTopics(t.topic); this.refresh();
      form.addEventListener('change', e => { if (e.target.name === 'year') this.fillTopics('all'); this.persist(); this.refresh(); });
      form.addEventListener('submit', e => { e.preventDefault(); this.hooks.launch(this.persist()); });
      $('#preview').onclick = () => this.preview(); $('#csv').onclick = () => this.exportResults(); $('#report').onclick = () => this.report();
      $('#bank').onclick = () => download('lexicon-aegis-questoes.json', JSON.stringify(edu.allQuestions(), null, 2), 'application/json');
      $('#import').onchange = e => this.importQuestions(e.target);
      $('#reset').onclick = async () => { const p = store.activeProfile(); if (!p) return this.app.toast('Nenhum perfil ativo.'); if (await this.app.confirm(`Zerar o progresso de ${p.name}?`, 'Missões, Cores e domínio voltam a zero. O histórico de atividades continua nos resultados.', 'Zerar')) { store.resetProfileProgress(p.id); this.app.toast('Progresso zerado.'); } };
      $('#clear').onclick = async () => { if (await this.app.confirm('Apagar tudo deste aparelho?', 'Todos os perfis, resultados, questões importadas e ajustes serão apagados. Não dá para desfazer.', 'Apagar tudo')) { store.clearClassroomData(); window.LexiconAccessibility.apply(store.state.settings); this.app.showHome(); this.app.openProfile(); } };
    }
    fillTopics(selected) { const year = curriculum.getYear(this.form.year.value); this.form.topic.innerHTML = option('all', 'Todos os tópicos', selected) + year.topics.map(t => option(t.id, t.pt, selected)).join(''); }
    persist() {
      const f = this.form, config = { mode: f.mode.value, year: Number(f.year.value), topic: f.topic.value, supportLevel: Number(f.supportLevel.value), sessionLength: Math.max(3, Math.min(40, Number(f.sessionLength.value) || 10)), timers: f.timers.checked, combat: f.combat.checked, bosses: f.bosses.checked, ptSupport: f.ptSupport.checked, projector: f.projector.checked };
      store.setTeacher(config); window.LexiconAccessibility.apply(store.state.settings); return config;
    }
    refresh() {
      const f = this.form, year = curriculum.getYear(f.year.value), mission = f.mode.value === 'random', topics = f.topic.value === 'all' ? year.topics : year.topics.filter(t => t.id === f.topic.value), pool = edu.filter({ year: year.id, topic: f.topic.value, supportLevel: Number(f.supportLevel.value) }), codes = f.topic.value === 'all' ? year.bncc : [...new Set(pool.flatMap(q => q.bnccCodes))].sort();
      this.root.querySelectorAll('[data-for="mission"]').forEach(e => { e.hidden = !mission; }); this.root.querySelectorAll('[data-for="questions"]').forEach(e => { e.hidden = mission; });
      this.root.querySelector('#pool').textContent = mission ? 'A missão usa as questões do tópico e completa com outras do mesmo ano, se faltar.' : `${count(pool.length, 'questão disponível', 'questões disponíveis')} nesta combinação.`;
      this.root.querySelector('#alignment').innerHTML = `<h2>Objetivos</h2><ul>${topics.map(t => `<li><b>${esc(t.pt)}</b> ${esc(t.objective)}</li>`).join('')}</ul><h2>BNCC</h2><p class="codes">${codes.map(c => `<span>${esc(c)}</span>`).join('')}</p><p class="note">Os códigos são referência de alinhamento. O recorte por trimestre (2º trimestre de ${curriculum.schoolYear}) é uma escolha do planejamento, não da BNCC.</p>`;
    }
    preview() {
      const config = this.persist(), list = edu.filter(config), box = this.root.querySelector('#question-list'); box.hidden = false;
      box.innerHTML = `<h2>${count(list.length, 'questão', 'questões')}</h2><ol class="question-list">${list.map(q => `<li>${solved(q)}${q.listenText ? `<p class="note" lang="en">Áudio: ${esc(q.listenText)}</p>` : ''}</li>`).join('')}</ol>`; box.scrollIntoView({ behavior: window.LexiconAccessibility.calm() ? 'auto' : 'smooth' });
    }
    describe(s) { return s.missionName || (s.topic === 'all' ? 'Vários tópicos' : curriculum.findTopic(s.topic)?.pt) || 'Treino'; }
    exportResults() {
      const types = { practice: 'Treino', assessment: 'Avaliação', campaign: 'Missão', boss: 'Chefe' }, rows = store.state.sessions.map(s => [new Date(s.date).toLocaleString('pt-BR'), store.state.profiles.find(p => p.id === s.profileId)?.name || '', types[s.type] || s.type, s.year ? `${s.year}º` : '', this.describe(s), s.correct || 0, s.incorrect || 0, `${s.accuracy ?? 0}%`, Math.round(s.time || 0), s.rank || '', s.cores ?? '', s.score ?? '']);
      if (!rows.length) { this.app.toast('Ainda não há resultados para exportar.'); return; }
      download('lexicon-aegis-resultados.csv', '\ufeff' + [['Data', 'Estudante', 'Atividade', 'Ano', 'Conteúdo', 'Acertos', 'Erros', 'Aproveitamento', 'Tempo (s)', 'Conceito', 'Cores', 'Pontos'], ...rows].map(r => r.map(csvCell).join(';')).join('\r\n'), 'text/csv;charset=utf-8');
    }
    // O relatório sai em uma moldura invisível: não depende de janela nova, que o navegador costuma bloquear.
    report() {
      const p = store.activeProfile(); if (!p) { this.app.toast('Escolha um perfil para gerar o relatório.'); return; }
      const sessions = store.state.sessions.filter(s => s.profileId === p.id).slice(0, 30), topics = [6, 7, 8, 9].flatMap(y => curriculum.getYear(y).topics.map(t => ({ y, t, m: store.mastery(p, t.id) }))).filter(x => x.m.attempts), frame = document.createElement('iframe'); frame.style.cssText = 'position:fixed;width:0;height:0;border:0;right:0;bottom:0'; document.body.appendChild(frame);
      const doc = frame.contentDocument; doc.open(); doc.write(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Lexicon Aegis — ${esc(p.name)}</title><style>body{font:11pt/1.45 Georgia,serif;color:#1c1830;margin:1.6cm}h1{font-size:20pt;margin:0}h2{font-size:13pt;margin:22pt 0 6pt}table{width:100%;border-collapse:collapse}th,td{border-bottom:1px solid #bbb;padding:5pt 6pt;text-align:left}th{font-weight:600}td:last-child,th:last-child{text-align:right}</style></head><body><h1>${esc(p.name)}</h1><p>${p.year}º ano · ${p.completedMissions.length} missões concluídas · gerado em ${new Date().toLocaleDateString('pt-BR')}</p><h2>Domínio por tópico</h2>${topics.length ? `<table><tr><th>Tópico</th><th>Ano</th><th>Situação</th><th>De primeira</th><th>Domínio</th></tr>${topics.map(({ y, t, m }) => `<tr><td>${esc(t.pt)}</td><td>${y}º</td><td>${edu.stateLabel(m.state)}</td><td>${m.correct} de ${m.attempts}</td><td>${m.percent}%</td></tr>`).join('')}</table>` : '<p>Ainda sem respostas registradas.</p>'}<h2>Atividades recentes</h2>${sessions.length ? `<table><tr><th>Data</th><th>Conteúdo</th><th>Acertos</th><th>Aproveitamento</th></tr>${sessions.map(s => `<tr><td>${new Date(s.date).toLocaleDateString('pt-BR')}</td><td>${esc(this.describe(s))}</td><td>${s.correct || 0} de ${(s.correct || 0) + (s.incorrect || 0)}</td><td>${s.accuracy ?? 0}%</td></tr>`).join('')}</table>` : '<p>Nenhuma atividade ainda.</p>'}</body></html>`); doc.close();
      setTimeout(() => { frame.contentWindow.focus(); frame.contentWindow.print(); setTimeout(() => frame.remove(), 60000); }, 150);
    }
    async importQuestions(input) {
      const file = input.files?.[0]; input.value = ''; if (!file) return;
      try {
        let data; try { data = JSON.parse(await file.text()); } catch { throw new Error('o arquivo não é um JSON válido'); }
        if (!Array.isArray(data)) throw new Error('o arquivo precisa ser uma lista de questões');
        const own = new Map(window.LEXICON_QUESTIONS.map(q => [q.id, JSON.stringify(q)])), valid = data.map(cleanQuestion).filter(Boolean), fresh = valid.filter(q => own.get(q.id) !== JSON.stringify(data.find(d => d.id === q.id)));
        if (!valid.length) throw new Error('nenhuma questão válida encontrada'); store.state.customQuestions = fresh; store.save(true); this.refresh(); const skipped = data.length - valid.length;
        this.app.toast(fresh.length ? `${count(fresh.length, 'questão importada', 'questões importadas')}${skipped ? `; ${count(skipped, 'incompleta ficou', 'incompletas ficaram')} de fora` : ''}.` : 'O arquivo é igual ao banco atual. Nada mudou.');
      } catch (error) { this.app.toast(`Não foi possível importar: ${error.message}.`); }
    }
  }
  window.LexiconTeacherMode = TeacherMode;
})();
