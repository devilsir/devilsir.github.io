(function () {
  'use strict';

  const SEQUENCE_TYPES = ['build-sentence', 'put-words-in-order'];
  const LEVEL = { starter: 1, guided: 2, independent: 3 };
  const STATES = { Starting: 'Começando', Practicing: 'Praticando', Developing: 'Em progresso', Secure: 'Seguro', Mastered: 'Dominado' };
  const ENCOURAGE = ['Quase! Olhe a palavra-chave.', 'Boa tentativa. Leia a frase mais uma vez.', 'Confira o sujeito e o verbo.', 'Veja a relação entre as duas ideias.'];

  function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>'"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[char]));
  }
  function normalize(value) {
    return String(value ?? '').trim().replace(/[’‘]/g, "'").replace(/[.,?!;:]+$/g, '').replace(/\s+/g, ' ').toLowerCase();
  }
  function shuffle(array) {
    const copy = array.slice();
    for (let i = copy.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [copy[i], copy[j]] = [copy[j], copy[i]]; }
    return copy;
  }
  // Em listas, a lacuna aparece já preenchida: “Ana studied hard, so she passed the test.”
  const solved = q => q.prompt.includes('___') ? `<p lang="en">${escapeHTML(q.prompt).replace('___', `<b>${escapeHTML(q.correctAnswer)}</b>`)}</p>` : `<p lang="en">${escapeHTML(q.prompt)}</p><p lang="en"><b>${escapeHTML(q.correctAnswer)}</b></p>`;
  const joinWords = words => words.join(' ').replace(/\s+([?.!,])/g, '$1');

  // Questões importadas podem vir incompletas: aqui elas ganham o mínimo para não quebrar nenhuma tela.
  function cleanQuestion(q) {
    if (!q || !q.id || !q.topic || !q.prompt || !q.correctAnswer || !Array.isArray(q.options) || !q.options.length) return null;
    const year = Number(q.schoolYear); if (![6, 7, 8, 9].includes(year)) return null;
    const sequence = SEQUENCE_TYPES.includes(q.type);
    const options = q.options.map(String), answer = String(q.correctAnswer);
    if (sequence && !Array.isArray(q.sequence)) return null;
    if (!sequence && !options.some(o => normalize(o) === normalize(answer))) return null;
    const difficulty = LEVEL[q.difficulty] ? q.difficulty : 'guided';
    return Object.assign({ subtopic: q.topic, type: 'multiple-choice', explanation: '', hint: '', crmgReference: '' }, q, {
      id: String(q.id), schoolYear: year, options, correctAnswer: answer, difficulty,
      accessibilityLevel: Number(q.accessibilityLevel) || LEVEL[difficulty],
      bnccCodes: Array.isArray(q.bnccCodes) ? q.bnccCodes : []
    });
  }

  class EducationEngine {
    constructor() { this.recentIds = []; this.challengeOpen = false; this.cache = null; }

    allQuestions() {
      const custom = window.LexiconStorage.state.customQuestions || [];
      if (this.cache && this.cache.custom === custom) return this.cache.list;
      // Uma questão importada com id igual substitui a original, em vez de aparecer duas vezes.
      const byId = new Map((window.LEXICON_QUESTIONS || []).map(q => [q.id, q]));
      custom.map(cleanQuestion).filter(Boolean).forEach(q => byId.set(q.id, q));
      const list = [...byId.values()];
      this.cache = { custom, list };
      return list;
    }
    isSequence(q) { return SEQUENCE_TYPES.includes(q?.type); }

    filter({ year, topic, supportLevel = 3, type } = {}) {
      return this.allQuestions().filter(q =>
        (!year || q.schoolYear === Number(year)) &&
        (!topic || topic === 'all' || q.topic === topic) &&
        q.accessibilityLevel <= Number(supportLevel) &&
        (!type || q.type === type));
    }

    // Abre o leque aos poucos (tópico no nível → tópico inteiro → ano inteiro) para nunca faltar questão.
    pick({ year, topic, supportLevel }, used = new Set(), accept = () => true) {
      const tiers = [{ year, topic, supportLevel }, { year, topic }, { year, supportLevel }, { year }];
      for (const fresh of [true, false]) for (const tier of tiers) {
        const pool = this.filter(tier).filter(q => accept(q) && !used.has(q.id));
        const list = fresh ? pool.filter(q => !this.recentIds.includes(q.id)) : pool;
        if (list.length) {
          const q = list[Math.floor(Math.random() * list.length)];
          this.recentIds.push(q.id); this.recentIds = this.recentIds.slice(-60);
          return q;
        }
      }
      return null;
    }

    selectSession(config = {}, count = 10) {
      const list = [], seen = new Set();
      const add = pool => { for (const q of shuffle(pool)) { if (list.length >= count) return; if (!seen.has(q.id)) { seen.add(q.id); list.push(q); } } };
      const own = this.filter(config);
      add(own.filter(q => !this.recentIds.includes(q.id))); add(own);
      if (list.length < count) add(this.filter({ year: config.year, topic: config.topic }));
      this.recentIds = this.recentIds.concat(list.map(q => q.id)).slice(-60);
      return list;
    }

    record(question, correct, usedHint = false, formatOverride = null) {
      const profile = window.LexiconStorage.activeProfile();
      if (!profile || !question) return;
      const m = profile.mastery[question.topic] || (profile.mastery[question.topic] = window.LexiconStorage.emptyMastery());
      m.attempts += 1;
      if (correct) { m.correct += 1; m.streak += 1; } else m.streak = 0;
      if (usedHint) m.hints += 1;
      const format = formatOverride || question.type;
      if (!m.formats.includes(format)) m.formats.push(format);
      m.recent.push(correct ? 1 : 0); m.recent = m.recent.slice(-10);
      const accuracy = m.correct / m.attempts;
      const recent = m.recent.reduce((a, b) => a + b, 0) / m.recent.length;
      const variety = Math.min(1, m.formats.length / 5);
      const boss = Math.min(1, (m.bossWins || 0) / 2);
      m.percent = Math.round(Math.max(0, Math.min(100, accuracy * 52 + recent * 28 + variety * 14 + boss * 6 - m.hints / m.attempts * 8)));
      m.state = m.percent >= 88 && m.attempts >= 12 ? 'Mastered' : m.percent >= 72 && m.attempts >= 8 ? 'Secure' : m.percent >= 48 && m.attempts >= 5 ? 'Developing' : m.attempts >= 2 ? 'Practicing' : 'Starting';
      window.LexiconStorage.save();
    }
    addBossWin(topic) {
      const profile = window.LexiconStorage.activeProfile(); if (!profile) return;
      const m = profile.mastery[topic] || (profile.mastery[topic] = window.LexiconStorage.emptyMastery());
      m.bossWins = (m.bossWins || 0) + 1;
      window.LexiconStorage.save();
    }
    stateLabel(state) { return STATES[state] || STATES.Starting; }

    /* Mostra uma questão e devolve { correct, firstTry, attempts, usedHint, answer, timeout, exit }.
       `correct` diz se o aluno chegou à resposta; `firstTry` é o que conta como acerto. */
    show(question, config = {}) {
      const layer = document.getElementById('challenge-layer');
      if (!layer || !question) return Promise.resolve({ correct: false, firstTry: false, attempts: 0, question });
      const audio = window.LexiconAudio, icons = window.LexiconIcons;
      const settings = window.LexiconStorage.state.settings;
      const assessment = !!config.assessment, ptSupport = config.ptSupport ?? settings.ptSupport;
      const listening = question.type === 'listening', sequence = this.isSequence(question);
      const showText = listening && (settings.listenText || !audio.canSpeak());
      const options = shuffle(question.options.map((value, index) => ({ value, index })));
      const targets = sequence ? [question.sequence, ...(question.accept || []).map(s => s.replace(/[.?!]$/, '').split(' '))] : [];
      let seconds = Number(config.timeLimit || settings.challengeTime || 0);
      let usedHint = false, attempts = 0, settled = null, chosen = [], timerId = null, done = false;
      this.challengeOpen = true;

      return new Promise(resolve => {
        const finish = result => {
          if (done) return; done = true;
          clearInterval(timerId); document.removeEventListener('keydown', onKey, true); audio.hush();
          this.challengeOpen = false;
          layer.classList.remove('open'); layer.setAttribute('aria-hidden', 'true'); layer.innerHTML = '';
          const correct = !!result.correct;
          resolve(Object.assign({ question, usedHint, attempts, firstTry: correct && attempts === 1 }, result, { correct }));
        };

        const [before, after] = question.prompt.split('___');
        const promptHTML = after === undefined ? escapeHTML(question.prompt) : `${escapeHTML(before)}<span class="slot" id="slot"></span>${escapeHTML(after)}`;
        const visual = icons?.forQuestion(question) || '';
        const picture = question.type === 'choose-image' && options.every(o => icons?.room(o.value));
        const progress = config.progress ? `<span class="ch-count">${config.progress.index} de ${config.progress.total}</span>` : '';
        layer.innerHTML = `
          <section class="challenge-card" role="dialog" aria-modal="true" aria-labelledby="challenge-title">
            <header class="ch-head">
              <span class="ch-topic">${escapeHTML(question.subtopic)}</span>${progress}
              ${seconds ? `<strong class="ch-timer" id="challenge-timer" aria-label="Segundos restantes">${seconds}</strong>` : ''}
              ${config.allowExit ? '<button class="icon-button" id="challenge-exit" aria-label="Encerrar treino">×</button>' : ''}
            </header>
            ${visual ? `<div class="ch-visual">${visual}</div>` : ''}
            <h2 id="challenge-title" lang="en">${promptHTML}</h2>
            ${ptSupport && question.instructionPt ? `<p class="ch-pt">${escapeHTML(question.instructionPt)}</p>` : ''}
            ${listening ? `<div class="ch-listen"><button class="quiet-button" data-listen="1">Ouvir</button><button class="quiet-button" data-listen=".7">Ouvir devagar</button>${showText ? `<q lang="en">${escapeHTML(question.listenText)}</q>` : ''}</div>` : ''}
            ${sequence ? '<div class="ch-build" id="sequence-answer" lang="en"></div>' : ''}
            <div class="${sequence ? 'ch-words' : picture ? 'ch-options pictures' : 'ch-options'}" id="challenge-options" lang="en"></div>
            <footer class="ch-foot" id="challenge-foot">
              <p class="ch-feedback" id="challenge-feedback" aria-live="polite"></p>
              ${assessment || !question.hint ? '' : '<button class="quiet-button" id="challenge-hint">Dica</button>'}
              <button class="primary-button" id="challenge-next" hidden>Continuar</button>
            </footer>
            ${config.teacher ? `<details class="ch-teacher"><summary>Alinhamento curricular</summary><p><b>BNCC</b> ${escapeHTML((question.bnccCodes || []).join(', '))}</p><p><b>Objetivo</b> ${escapeHTML(window.LexiconCurriculum.getTopic(question.schoolYear, question.topic).objective)}</p><p><b>CRMG</b> ${escapeHTML(question.crmgReference)}</p></details>` : ''}
          </section>`;
        layer.classList.add('open'); layer.setAttribute('aria-hidden', 'false');
        const $ = s => layer.querySelector(s);
        const optionsEl = $('#challenge-options'), answerEl = $('#sequence-answer'), feedback = $('#challenge-feedback'), next = $('#challenge-next');

        const say = (kind, title, text) => { feedback.className = `ch-feedback ${kind}`; feedback.innerHTML = `<b>${escapeHTML(title)}</b>${text ? `<span lang="en">${escapeHTML(text)}</span>` : ''}`; };
        const settle = result => {
          settled = result; clearInterval(timerId); audio.hush();
          layer.querySelectorAll('.answer-button,.word-chip').forEach(b => { b.disabled = true; });
          $('#challenge-hint')?.remove();
          if (assessment) { setTimeout(() => finish(result), 260); return; }
          next.hidden = false; next.focus({ preventScroll: true });
        };

        const succeed = value => {
          attempts += 1; audio.correct();
          const slot = $('#slot'); if (slot) { slot.textContent = value; slot.classList.add('filled'); }
          if (assessment) say('', 'Resposta registrada.');
          else say('success', attempts === 1 ? 'Isso mesmo!' : 'Agora sim!', question.explanation + (listening && !question.explanation.includes(question.listenText) ? ` “${question.listenText}”` : ''));
          settle({ correct: true, answer: value });
        };
        const fail = value => {
          attempts += 1; audio.incorrect();
          if (assessment) { say('', 'Resposta registrada.'); settle({ correct: false, answer: value }); return; }
          say('error', ENCOURAGE[(attempts - 1) % ENCOURAGE.length], attempts >= 2 ? question.explanation : '');
        };

        const choose = button => {
          if (settled || button.disabled) return;
          const value = button.dataset.value, right = normalize(value) === normalize(question.correctAnswer);
          button.classList.add(assessment ? 'chosen' : right ? 'correct' : 'wrong');
          if (right) succeed(value); else { if (!assessment) button.disabled = true; fail(value); }
        };

        const renderOptions = () => {
          optionsEl.innerHTML = options.map((o, i) => picture
            ? `<button type="button" class="answer-button" data-value="${escapeHTML(o.value)}">${icons.room(o.value)}<span>${escapeHTML(o.value)}</span></button>`
            : `<button type="button" class="answer-button" data-value="${escapeHTML(o.value)}"><kbd>${i + 1}</kbd><span>${escapeHTML(o.value)}</span></button>`).join('');
          optionsEl.querySelectorAll('button').forEach(b => b.addEventListener('click', () => choose(b)));
        };

        const renderSequence = focusBank => {
          const left = options.filter(o => !chosen.includes(o));
          answerEl.innerHTML = chosen.map((o, i) => `<button type="button" class="word-chip placed" data-pos="${i}" aria-label="Devolver ${escapeHTML(o.value)}">${escapeHTML(o.value)}</button>`).join('') || '<span class="ch-empty" lang="pt-BR">Toque nas palavras na ordem certa</span>';
          optionsEl.innerHTML = left.map((o, i) => `<button type="button" class="word-chip" data-word="${options.indexOf(o)}">${escapeHTML(o.value)}</button>`).join('');
          answerEl.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { if (settled) return; audio.word(); chosen.splice(Number(b.dataset.pos), 1); renderSequence(true); }));
          optionsEl.querySelectorAll('button').forEach(b => b.addEventListener('click', () => place(options[Number(b.dataset.word)])));
          if (focusBank) optionsEl.querySelector('button')?.focus({ preventScroll: true });
        };
        const place = item => {
          if (settled || !item) return;
          audio.word(); chosen.push(item); renderSequence(true);
          if (chosen.length === options.length) checkSequence();
        };
        const checkSequence = () => {
          const words = chosen.map(o => o.value), built = joinWords(words);
          if (targets.some(t => normalize(joinWords(t)) === normalize(built)) || normalize(built) === normalize(question.correctAnswer)) { succeed(question.accept && normalize(built) !== normalize(question.correctAnswer) ? built : question.correctAnswer); return; }
          fail(built);
          if (assessment) return;
          if (attempts >= 3) { // Depois de três tentativas mostra a frase, para ninguém ficar preso.
            say('error', 'A frase é:', question.correctAnswer); settle({ correct: false, revealed: true, answer: built }); return;
          }
          // Mantém o começo que já está certo e devolve só o resto.
          const keep = Math.max(...targets.map(t => { let n = 0; while (n < t.length && normalize(t[n]) === normalize(words[n])) n++; return n; }));
          chosen = chosen.slice(0, keep); renderSequence(true);
        };

        const speak = rate => audio.speak(question.listenText || question.prompt, rate);
        const onKey = e => {
          if (e.key === 'Tab' && !layer.contains(document.activeElement)) { e.preventDefault(); layer.querySelector('button')?.focus(); return; }
          if (e.ctrlKey || e.altKey || e.metaKey) return;
          if (e.repeat && e.key === 'Enter') { e.preventDefault(); return; } // segurar Enter não pula a explicação
          if (settled) { if (e.key === 'Enter' && !next.hidden && document.activeElement !== next) { e.preventDefault(); next.click(); } return; }
          const n = Number(e.key);
          if (n >= 1 && n <= 9) { const list = optionsEl.querySelectorAll('button'); if (list[n - 1]) { e.preventDefault(); list[n - 1].click(); } }
          else if (e.key === 'Backspace' && sequence && chosen.length) { e.preventDefault(); chosen.pop(); renderSequence(true); }
        };

        $('#challenge-hint')?.addEventListener('click', () => { if (settled) return; usedHint = true; say('hint', 'Dica', question.hint); audio.ui(); });
        $('#challenge-exit')?.addEventListener('click', () => finish(settled ? Object.assign({ exit: true }, settled) : { correct: false, exit: true }));
        next.addEventListener('click', () => finish(settled || { correct: false }));
        layer.querySelectorAll('[data-listen]').forEach(b => b.addEventListener('click', () => speak(Number(b.dataset.listen))));
        document.addEventListener('keydown', onKey, true);
        if (listening) setTimeout(() => { if (!done) speak(1); }, 280);
        if (seconds) timerId = setInterval(() => {
          seconds -= 1; const el = $('#challenge-timer'); if (el) { el.textContent = seconds; el.classList.toggle('low', seconds <= 10); }
          if (seconds <= 0 && !settled) { attempts += 1; audio.incorrect(); if (assessment) finish({ correct: false, timeout: true }); else { say('error', 'O tempo acabou. A resposta era:', question.correctAnswer); settle({ correct: false, timeout: true }); } }
        }, 1000);
        if (sequence) renderSequence(false); else renderOptions();
        setTimeout(() => { if (!done) optionsEl.querySelector('button')?.focus({ preventScroll: true }); }, 30);
      });
    }
  }

  window.LexiconEducation = new EducationEngine();
  window.LexiconEducationUtils = { escapeHTML, normalize, shuffle, cleanQuestion, solved };
})();
