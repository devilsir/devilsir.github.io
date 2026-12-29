// Teclado, toque, mouse e controle. Só captura teclas com o jogo em andamento:
// fora dele, digitar, usar Espaço em botões e navegar com Tab funcionam normalmente.
(function(){
  const C = window.ChemCore = window.ChemCore || {};
  const EXTRA = {
    left:['ArrowLeft'], right:['ArrowRight'], jump:['Space', 'ArrowUp', 'KeyW'], dash:['ShiftLeft', 'ShiftRight', 'KeyL'],
    fire:['KeyJ', 'KeyK', 'KeyF'], interact:['KeyE', 'Enter'], pause:['Escape', 'KeyP'], modeCycle:['KeyQ', 'Tab']
  };
  class InputSystem {
    constructor(save) {
      this.save = save; this.active = false;
      this.keys = new Set(); this.pressed = new Set(); this.virtual = new Set(); this.virtualPressed = new Set(); this.pad = {}; this.padPressed = new Set();
      window.addEventListener('keydown', e => {
        if (!this.active || e.ctrlKey || e.metaKey || e.altKey) return;
        if (this.known(e.code)) e.preventDefault();
        if (!e.repeat && !this.keys.has(e.code)) this.pressed.add(e.code);
        this.keys.add(e.code);
      }, {passive:false});
      window.addEventListener('keyup', e => this.keys.delete(e.code));
      window.addEventListener('blur', () => this.clearAll());
      document.addEventListener('visibilitychange', () => { if (document.hidden) this.clearAll(); });
    }
    // Uma tecla remapeada para uma ação deixa de valer como atalho extra de outra.
    codes(name) {
      const map = this.save.data.settings.controls, own = map[name], taken = new Set(Object.entries(map).filter(([k]) => k !== name).map(([, v]) => v));
      return [own, ...(EXTRA[name] || []).filter(c => !taken.has(c))].filter(Boolean);
    }
    known(code) { return [...Object.keys(this.save.data.settings.controls), 'modeCycle'].some(n => this.codes(n).includes(code)); }
    action(name) { return this.virtual.has(name) || !!this.pad[name] || this.codes(name).some(c => this.keys.has(c)); }
    just(name) { return this.virtualPressed.has(name) || this.padPressed.has(name) || this.codes(name).some(c => this.pressed.has(c)); }
    setVirtual(name, on) { if (on) { if (!this.virtual.has(name)) this.virtualPressed.add(name); this.virtual.add(name); } else this.virtual.delete(name); }
    tap(name) { this.virtualPressed.add(name); }
    update() {
      const gp = [...(navigator.getGamepads?.() || [])].find(Boolean); if (!gp) { this.pad = {}; return; }
      const b = i => !!gp.buttons[i]?.pressed, x = gp.axes[0] || 0;
      const next = {left:x < -.35 || b(14), right:x > .35 || b(15), jump:b(0), dash:b(1), fire:b(2) || b(7), interact:b(3), modeCycle:b(5) || b(4), pause:b(9)};
      for (const k in next) if (next[k] && !this.pad[k]) this.padPressed.add(k);
      this.pad = next;
    }
    endFrame() { this.pressed.clear(); this.virtualPressed.clear(); this.padPressed.clear(); }
    clearAll() { this.keys.clear(); this.pressed.clear(); this.virtual.clear(); this.virtualPressed.clear(); this.padPressed.clear(); }
  }
  C.InputSystem = InputSystem;
})();
