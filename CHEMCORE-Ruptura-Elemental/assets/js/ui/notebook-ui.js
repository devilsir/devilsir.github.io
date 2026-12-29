// Caderno: conceitos, tabela periódica, moléculas em 3D, referência e registros.
(function(){
  const C = window.ChemCore = window.ChemCore || {}, U = C.Utils;
  const TABS = [['concepts', 'Conceitos'], ['periodic', 'Tabela periódica'], ['molecules', 'Moléculas'], ['reference', 'Referência'], ['records', 'Registros']];
  const KIND = {alkali:'Metal alcalino', alkaline:'Alcalino-terroso', transition:'Metal de transição', post:'Outros metais', metalloid:'Semimetal', nonmetal:'Não metal', halogen:'Halogênio', noble:'Gás nobre', lanthanide:'Lantanídeo', actinide:'Actinídeo'};

  class NotebookUI {
    constructor(app) { this.app = app; this.tab = 'concepts'; }
    open(tab) {
      if (tab) this.tab = tab; this.sheet?.close(true);
      const s = this.sheet = C.sheet({title:'Caderno', full:true, onClose:() => this.stage?.stop()});
      s.body.innerHTML = `<div class="tabs" role="tablist">${TABS.map(([id, l]) => `<button type="button" role="tab" data-tab="${id}">${l}</button>`).join('')}</div><div class="pane"></div>`; this.pane = s.body.querySelector('.pane');
      s.body.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { this.tab = b.dataset.tab; this.draw(); }); this.draw();
    }
    draw() { this.stage?.stop(); this.stage = null; this.sheet.body.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === this.tab))); this.pane.className = 'pane ' + this.tab; this.pane.scrollTop = 0; this[this.tab](this.pane, C.Data.notebook, this.app.save.data); }

    // Lista à esquerda, leitura à direita: um conceito por vez.
    concepts(box, data, save) {
      const open = new Set(save.progress.notebookUnlocked), list = data.concepts, locked = y => list.filter(c => c.year === y && !open.has(c.id)).length;
      box.innerHTML = `<div class="index">${[1, 2, 3].map(y => `<h3>${y}º ano</h3>${list.filter(c => c.year === y && open.has(c.id)).map(c => `<button type="button" data-c="${c.id}">${U.escape(c.title)}</button>`).join('')}${locked(y) ? `<p class="dim">${locked(y)} por descobrir nas missões</p>` : ''}`).join('')}</div><article class="read"></article>`;
      const read = box.querySelector('.read'), pick = id => { const c = list.find(x => x.id === id); box.querySelectorAll('[data-c]').forEach(b => b.toggleAttribute('aria-current', b.dataset.c === id)); read.innerHTML = `<h2>${U.escape(c.title)}</h2><p class="lead">${U.chem(c.summary)}</p><h4>Você domina quando consegue</h4><p>${U.chem(c.evidence)}</p>`; };
      box.querySelectorAll('[data-c]').forEach(b => b.onclick = () => pick(b.dataset.c)); pick(list.find(c => open.has(c.id)).id);
    }
    periodic(box, data, save) {
      const got = new Set(save.progress.elements), els = C.Data.elements;
      box.innerHTML = `<div class="ptable-wrap"><div class="ptable">${els.map(e => `<button type="button" class="el k-${e.category} ${got.has(e.number) ? 'got' : ''}" style="grid-row:${e.row};grid-column:${e.column}" data-z="${e.number}" aria-label="${e.name}, número atômico ${e.number}"><small>${e.number}</small>${e.symbol}</button>`).join('')}<div class="el-card" aria-live="polite"></div></div></div><p class="dim">${got.size} de 118 elementos encontrados nas missões. Os achados têm um ponto dourado.</p>`;
      const card = box.querySelector('.el-card'), pick = z => { const e = els[z - 1]; box.querySelectorAll('[data-z]').forEach(b => b.toggleAttribute('aria-current', +b.dataset.z === z)); const common = /^O risco depende/.test(e.safety); card.innerHTML = `<div class="sym k-${e.category}"><small>${e.number}</small>${e.symbol}<em>${U.num(e.mass, 3)}</em></div><div><h3>${e.name}</h3><p class="dim">${KIND[e.category] || e.classification}${e.group ? ` · grupo ${e.group}` : ''} · período ${e.period}</p><p>${U.escape(e.application[0].toUpperCase() + e.application.slice(1))}.</p>${common ? '' : `<p class="warn">${U.escape(e.safety)}</p>`}</div>`; };
      box.querySelectorAll('[data-z]').forEach(b => { b.onclick = () => pick(+b.dataset.z); b.onpointerenter = ev => { if (ev.pointerType === 'mouse') pick(+b.dataset.z); }; }); pick(6);
    }
    molecules(box, data) {
      box.innerHTML = `<div class="index">${data.molecules.map((m, i) => `<button type="button" data-m="${i}">${U.escape(m.name)} <em>${U.chem(m.formula)}</em></button>`).join('')}</div><article class="read"><div class="viewer"></div><div class="about"></div></article>`; let mol = null;
      const st = this.stage = C.Kit.stage(box.querySelector('.viewer'), (g, t, dt) => { spin.step(dt); if (mol) { C.Art.light(g, 0, 0, 190, '#9ec9e6', .2); C.Art.drawMol(g, mol, 0, 0, Math.min(84, 150 / mol.size), spin.ry, spin.rx); } }, {w:560, h:330, label:'Modelo 3D: arraste para girar'}), spin = st.spin(.4);
      const pick = i => { const m = data.molecules[i]; mol = C.Art.mol(m.formula); box.querySelectorAll('[data-m]').forEach(b => b.toggleAttribute('aria-current', +b.dataset.m === i)); box.querySelector('.about').innerHTML = `<h2>${U.escape(m.name)} <em>${U.chem(m.formula)}</em></h2><p>Geometria ${U.chem(m.geometry)}. Ligações: ${U.chem(m.bonds)}.</p><p>${U.escape(m.use[0].toUpperCase() + m.use.slice(1))}.</p><p class="warn">${U.escape(m.safety)}</p>`; }; box.querySelectorAll('[data-m]').forEach(b => b.onclick = () => pick(+b.dataset.m)); pick(0);
    }
    reference(box, data) {
      box.innerHTML = `<section><h3>Fórmulas</h3><dl class="formulas">${data.formulas.map(f => `<div><dt>${U.escape(f[0])}</dt><dd>${U.chem(f[1])}<small>${U.chem(f[2])}</small></dd></div>`).join('')}</dl></section><section><h3>Erros comuns</h3>${data.misconceptions.map(m => `<details><summary>${U.escape(m[0].replace(/[“”]/g, ''))}</summary><p>${U.chem(m[1])}</p></details>`).join('')}</section><section><h3>Glossário</h3><dl class="gloss">${data.glossary.map(g => `<div><dt>${U.escape(g[0])}</dt><dd>${U.escape(g[1])}</dd></div>`).join('')}</dl></section>`;
    }
    records(box, data, save) {
      const r = save.reports; box.innerHTML = r.length ? `<div class="scroll"><table><thead><tr><th>Missão</th><th>Conceito</th><th>Aproveitamento</th><th>Data</th></tr></thead><tbody>${r.map(x => `<tr><td>${U.escape(x.missionTitle)}</td><td>${U.escape(x.rank)}</td><td>${Math.round((x.accuracy || 0) * 100)}%</td><td>${U.formatDate(x.date)}</td></tr>`).join('')}</tbody></table></div><div class="actions"><button type="button" class="quiet" data-json>Baixar meu progresso</button></div>` : '<p class="lead">Seus resultados aparecem aqui depois da primeira missão.</p>'; box.querySelector('[data-json]')?.addEventListener('click', () => this.app.save.exportJSON());
    }
  }
  C.NotebookUI = NotebookUI;
})();
