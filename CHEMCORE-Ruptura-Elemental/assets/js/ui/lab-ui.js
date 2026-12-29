// Laboratório livre: as mesmas simulações dos desafios, sem meta e com os instrumentos ligados.
(function(){
  const C = window.ChemCore = window.ChemCore || {};
  const STATIONS = [
    ['states', 'Partículas', 'Mude ordem, mobilidade e distância e veja em que estado a matéria fica.', {}],
    ['atom', 'Átomo', 'Some prótons, nêutrons e elétrons. Descubra qual deles muda o elemento.', {}],
    ['carbon', 'Carbono', 'Monte cadeias, troque ligações e pendure um grupo funcional. O modelo 3D acompanha.', {}],
    ['solution', 'Soluções', 'Dobre o soluto, depois dobre o volume. O que acontece com a concentração?', {solute:[0, 2, .05], volume:[.25, 2, .05], target:1, tol:.01}],
    ['titration', 'Titulação', 'Goteje a base no ácido e observe onde o pH dispara.', {}],
    ['gas', 'Gases', 'Aqueça ou comprima e acompanhe o manômetro.', {}],
    ['equilibrium', 'Equilíbrio', 'N₂ + 3 H₂ ⇌ 2 NH₃. Mexa nas condições e veja a mistura responder.', {}],
    ['cell', 'Pilhas', 'Combine dois metais e meça a diferença de potencial.', {}]
  ];
  class LabUI {
    constructor(app) { this.app = app; this.at = 0; }
    open() {
      const s = this.sheet = C.sheet({title:'Laboratório', full:true, cls:'lab', onClose:() => this.stop()});
      s.body.innerHTML = `<div class="tabs" role="tablist">${STATIONS.map((x, i) => `<button type="button" role="tab" data-i="${i}">${x[1]}</button>`).join('')}</div><p class="t-ask"></p><div class="t-body"></div><p class="note" role="status"></p>`;
      s.body.querySelectorAll('[data-i]').forEach(b => b.onclick = () => this.set(+b.dataset.i)); this.set(this.at);
    }
    stop() { this.game?.destroy?.(); this.game = null; }
    set(i) {
      this.stop(); this.at = i; const [type, , idea, ch] = STATIONS[i], b = this.sheet.body, host = b.querySelector('.t-body'), note = b.querySelector('.note'), none = () => {};
      b.querySelectorAll('[data-i]').forEach(x => x.setAttribute('aria-selected', String(+x.dataset.i === i))); b.querySelector('.t-ask').innerHTML = C.Utils.chem(idea); note.textContent = ''; host.innerHTML = ''; host.className = `t-body game-${type}`;
      this.game = C.Games[type]({host, ch, free:true, guided:true, accent:'#9ec9e6', audio:this.app.audio, miss:none, good:none, win:none, round:none, ask:none, note:t => note.textContent = t[0].toUpperCase() + t.slice(1)});
    }
  }
  C.LabUI = LabUI;
})();
