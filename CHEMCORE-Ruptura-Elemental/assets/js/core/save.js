// Progresso local. Mantém a mesma chave da versão anterior: ninguém perde o que já fez.
(function(){
  const C = window.ChemCore = window.ChemCore || {}, U = C.Utils;
  const KEY = 'chemcore-ruptura-save-v1';
  let memory = '';
  const read = () => { try { return localStorage.getItem(KEY) || ''; } catch { return memory; } };
  const write = text => { try { localStorage.setItem(KEY, text); return true; } catch { memory = text; return false; } };

  const defaults = () => ({
    version:2,
    profile:{name:'Agente', createdAt:new Date().toISOString()},
    settings:{
      sound:true, music:true, shake:!matchMedia('(prefers-reduced-motion: reduce)').matches, reducedMotion:false, highContrast:false, simplifiedEffects:false, textScale:1, effectsVolume:.7, musicVolume:.5,
      controls:{left:'KeyA', right:'KeyD', jump:'Space', dash:'ShiftLeft', fire:'KeyJ', interact:'KeyE', pause:'Escape', mode1:'Digit1', mode2:'Digit2', mode3:'Digit3'}
    },
    progress:{unlocked:['a1', 't1', 'c1'], completed:{}, researchPoints:0, notebookUnlocked:['matter', 'particle-model', 'transformations'], diagnostic:{}, daily:{lastDate:null, streak:0, completed:0}, enem:{best:0, attempts:0}, elements:[], practice:{}, rush:{best:0}},
    teacher:{codeHash:U.hash('3141'), unlockedMissions:[], playlist:[], timers:true, guided:true, allowReveal:true, sessionMode:'complete', studentName:'Agente'},
    reports:[]
  });
  const plain = v => v && typeof v === 'object' && !Array.isArray(v);
  const merge = (base, extra) => { if (!plain(extra)) return base; for (const k of Object.keys(extra)) { if (plain(extra[k]) && plain(base[k])) merge(base[k], extra[k]); else if (extra[k] !== undefined && extra[k] !== null) base[k] = extra[k]; } return base; };

  const RANKS = ['S', 'A', 'B', 'C', 'D'];
  const better = (a, b) => !a ? b : RANKS.indexOf(b) < RANKS.indexOf(a) ? b : a;

  class SaveSystem {
    constructor() { this.data = merge(defaults(), U.safeJSON(read(), {})); this.normalize(); this.applySettings(); }
    normalize() {
      const d = this.data, ids = C.Data.missions.map(m => m.id), keep = Object.keys(defaults().settings);
      if (d.version < 2 || !d.version) { if (d.settings.sound === false) d.settings.effectsVolume = 0; if (d.settings.music === false) d.settings.musicVolume = 0; }
      d.settings.sound = d.settings.music = true; // agora o volume zero é o "desligado"
      d.version = 2;
      for (const k of Object.keys(d.settings)) if (!keep.includes(k)) delete d.settings[k];
      delete d.settings.controls.mode4; delete d.settings.controls.mode5; delete d.teacher.unlimitedAttempts; delete d.progress.mastery;
      for (const k of ['unlocked', 'notebookUnlocked', 'elements']) if (!Array.isArray(d.progress[k])) d.progress[k] = defaults().progress[k];
      for (const k of ['unlockedMissions', 'playlist']) d.teacher[k] = (Array.isArray(d.teacher[k]) ? d.teacher[k] : []).filter(id => ids.includes(id));
      if (!Array.isArray(d.reports)) d.reports = [];
      d.progress.unlocked = [...new Set(['a1', 't1', 'c1', ...d.progress.unlocked.filter(id => ids.includes(id))])];
    }
    save() { return write(JSON.stringify(this.data)); }
    reset() { this.data = defaults(); this.save(); this.applySettings(); }
    importJSON(text) {
      const d = U.safeJSON(text, null);
      if (!plain(d) || !plain(d.progress) || !plain(d.settings)) return false;
      this.data = merge(defaults(), d); this.normalize(); this.save(); this.applySettings(); return true;
    }
    applySettings() {
      const s = this.data.settings, c = document.body.classList;
      document.documentElement.style.setProperty('--text-scale', String(s.textScale || 1));
      c.toggle('high-contrast', !!s.highContrast); c.toggle('reduced-motion', !!s.reducedMotion);
    }
    set(key, value) { this.data.settings[key] = value; this.save(); this.applySettings(); document.dispatchEvent(new CustomEvent('chemcore:settings', {detail:key})); }

    isUnlocked(id) { return this.data.progress.unlocked.includes(id) || this.data.teacher.unlockedMissions.includes(id); }
    unlock(id) { if (!this.data.progress.unlocked.includes(id)) this.data.progress.unlocked.push(id); }
    addElement(z) { const e = this.data.progress.elements; if (!e.includes(z)) { e.push(z); this.save(); } }
    get rushOpen() { return ['a5', 't5', 'c5'].every(id => this.data.progress.completed[id] || this.data.teacher.unlockedMissions.includes(id)); }

    // Nota da missão: o que se aprendeu pesa mais que a pressa.
    static rank(r) { const s = r.accuracy * 100 - r.deaths * 3 - (r.shortMode ? 0 : (3 - r.cores) * 2); return s >= 94 ? 'S' : s >= 80 ? 'A' : s >= 62 ? 'B' : s >= 42 ? 'C' : 'D'; }
    completeMission(mission, result) {
      const p = this.data.progress, prev = p.completed[mission.id], rank = result.rank = SaveSystem.rank(result);
      result.researchPoints = Math.round(40 + result.accuracy * 160 + result.cores * 20 + (result.elements?.length || 0) * 5);
      p.completed[mission.id] = {rank, time:result.time, cores:result.cores, accuracy:result.accuracy, completedAt:new Date().toISOString(), attempts:(prev?.attempts || 0) + 1, bestRank:better(prev?.bestRank || prev?.rank, rank), bestTime:Math.min(prev?.bestTime || prev?.time || Infinity, result.time), bestCores:Math.max(prev?.bestCores || 0, result.cores)};
      p.researchPoints += result.researchPoints;
      const main = C.Data.missions.filter(m => m.year === mission.year && m.main), i = main.findIndex(m => m.id === mission.id);
      const next = i >= 0 ? main[i + 1] || C.Data.missions.find(m => m.year === mission.year && m.mastery) : null;
      if (next) this.unlock(next.id);
      const step = i < 0 ? main.length : i + 1;
      C.Data.notebook.concepts.filter(c => c.year === mission.year).slice(0, step * 3 + 2).forEach(c => { if (!p.notebookUnlocked.includes(c.id)) p.notebookUnlocked.push(c.id); });
      const report = {id:U.id('report'), missionId:mission.id, missionTitle:mission.title, year:mission.year, student:this.data.teacher.studentName || 'Agente', date:new Date().toISOString(), rank, time:Math.round(result.time), cores:result.cores, attemptsUsed:result.attemptsUsed, hints:result.hints, conceptErrors:result.conceptErrors, accuracy:Math.round(result.accuracy * 100) / 100, deaths:result.deaths, bncc:mission.bncc, crmg:mission.crmg, topic:mission.topic, details:(result.details || []).map((d, k) => ({title:mission.challenges[k]?.title, errors:d.errors, hints:d.hints, revealed:!!d.revealed}))};
      this.data.reports.unshift(report); this.data.reports.length = Math.min(this.data.reports.length, 200);
      this.save();
      return {report, next, prev};
    }
    campaignProgress(year) { const list = C.Data.missions.filter(m => m.year === year), done = list.filter(m => this.data.progress.completed[m.id]).length; return {done, total:list.length}; }
    exportJSON() { U.download(`chemcore-progresso-${U.dayKey()}.json`, JSON.stringify(this.data, null, 2)); }
    exportCSV() {
      const head = ['estudante', 'data', 'ano', 'missao', 'topico', 'conceito', 'tempo_s', 'nucleos', 'erros', 'dicas', 'aproveitamento_%', 'bncc'];
      const rows = this.data.reports.map(r => [r.student, U.formatDate(r.date), r.year, r.missionTitle, r.topic, r.rank, r.time, r.cores, r.conceptErrors, r.hints, Math.round((r.accuracy || 0) * 100), (r.bncc || []).join(' ')]);
      U.download(`chemcore-relatorios-${U.dayKey()}.csv`, '\ufeff' + [head, ...rows].map(r => r.map(U.csvCell).join(';')).join('\n'), 'text/csv;charset=utf-8');
    }
  }
  C.SaveSystem = SaveSystem;
})();
