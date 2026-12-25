// =============================================================================
// game/ui/hud.js — HUD: medidores, atalhos, alerta, postura, prompt, toast, cartão de título
// Mixin: métodos copiados para o protótipo de UI (ver game/ui/ui.js).
// =============================================================================
import { ITEMS, useItem } from '../items.js';
import { $ } from './ui.js';

export class UIHud {
  // ---------------------------------------------------------------------------
  // HUD
  // ---------------------------------------------------------------------------
  showHUD(on) {
    this.el.hud.classList.toggle('show', on);
  }

  updateHUD(p) {
    const set = (key, v, low, extra) => {
      const m = this.el.meters[key];
      const r = Math.round(v * 100);
      if (this.cache[key] !== r) {
        m.querySelector('.fill').style.transform = `scaleX(${v})`;
        this.cache[key] = r;
      }
      m.classList.toggle('low', low);
      if (extra) for (const [c, on] of Object.entries(extra)) m.classList.toggle(c, on);
    };
    set('battery', p.battery, p.battery < 0.15, { off: !p.flashOn });
    set('stamina', p.stamina, p.exhausted, { full: p.stamina >= 0.999 });
    set('sanity', p.sanity, p.sanity < 0.3);
    set('energy', p.energy, p.energy < 0.2);
  }

  /** Créditos no canto da tela. */
  updateMoney() {
    const el = document.getElementById('money');
    if (el) el.textContent = `${this.game.economy?.money ?? 0} cr`;
  }

  updateQuick() {
    this.updateMoney();
    this.game.footage?.refreshHud();
    const inv = this.game.inventory;
    this.el.quick.innerHTML = ['battery', 'almond_water', 'ration', 'cereal_bar', 'flare', 'molotov', 'glowstick', 'bear_trap']
      .filter((id) => ITEMS[id].quick <= 3 || inv.count(id))
      .map((id) => `<span data-quick-id="${id}" class="${inv.count(id) ? '' : 'empty'}"><kbd>${ITEMS[id].quick}</kbd> ${ITEMS[id].name.split(' ')[0]} ×${inv.count(id)}</span>`)
      .join('');
    if (!this._quickTapBound) {
      this._quickTapBound = true;
      this.el.quick.addEventListener('pointerdown', (e) => {
        const slot = e.target.closest('[data-quick-id]');
        if (!slot || this.game.state !== 'playing') return;
        e.preventDefault();
        e.stopPropagation();
        useItem(this.game, slot.dataset.quickId);
      });
    }
  }

  /** Frestas do esconderijo. */
  setHidden(on) {
    $('hide-overlay')?.classList.toggle('show', !!on);
  }

  /** Câmera ligada/desligada (ícone REC some). */
  setCamera(on) {
    document.body.classList.toggle('cam-off', !on);
  }

  /** Olho de alerta (quanto alguma entidade já percebeu você) + postura. */
  updateStealth(p, alert, chasing, vis) {
    const a = $('alert');
    if (a) {
      const v = Math.round(alert * 20) / 20;
      if (this.cache.alert !== v || this.cache.chasing !== chasing) {
        a.style.setProperty('--a', v.toFixed(2));
        a.classList.toggle('show', v > 0.05 || chasing);
        a.classList.toggle('chase', chasing);
        this.cache.alert = v;
        this.cache.chasing = chasing;
      }
    }
    const st = $('stance');
    if (st) {
      const t = p.hidden ? (p.holdingBreath ? 'SEM RESPIRAR' : 'ESCONDIDO') : p.swimming ? 'NADANDO' : p.crouching ? 'AGACHADO' : '';
      const lit = p.hidden ? '' : vis > 0.5 ? 'VISÍVEL' : vis < 0.25 ? 'NA SOMBRA' : '';
      const txt = [t, lit].filter(Boolean).join(' · ');
      if (this.cache.stance !== txt) {
        st.textContent = txt;
        this.cache.stance = txt;
      }
    }
  }

  setBiomeLabel(text) {
    this.el.biome.textContent = text;
  }

  prompt(html) {
    if (html === this.lastPrompt) return;
    this.lastPrompt = html;
    this.el.prompt.innerHTML = html;
    this.el.prompt.classList.toggle('show', !!html);
  }

  /**
   * Aviso curto. Avisos seguidos empilham (até 4) em vez de um apagar o outro;
   * o mesmo texto repetido só renova o tempo. cls: classe extra ('gold' = conquista).
   */
  toast(msg, seconds = 3, cls = '') {
    const same = this.toasts.find((t) => t.msg === msg);
    if (same) {
      same.t = Math.max(same.t, seconds);
      return;
    }
    const el = document.createElement('div');
    el.className = `toast-item ${cls}`;
    el.textContent = msg;
    this.el.toast.appendChild(el);
    this.toasts.push({ msg, el, t: seconds });
    while (this.toasts.length > 4) this.toasts.shift().el.remove();
    requestAnimationFrame(() => el.classList.add('show'));
  }

  clearToasts() {
    for (const t of this.toasts) t.el.remove();
    this.toasts.length = 0;
  }

  /**
   * Legenda de fala. who = nome, color = cor do nome. Toca a voz da pessoa
   * (game/voice/player.js) e a legenda fica até ela terminar.
   * @param {{voiced?:boolean, as?:string}} o  voiced: quem chamou já toca a voz;
   *        as: de quem é a voz, se o nome mostrado for outro
   * @returns {number} segundos da voz (0 = sem voz)
   */
  subtitle(who, text, color = '#f4e8b0', seconds = 3, o = {}) {
    const el = document.getElementById('subtitle');
    if (!el) return 0;
    const dur = text && !o.voiced && this.game.state !== 'intro' ? this.game.voice?.bark(o.as || who, text) || 0 : 0;
    if (dur) seconds = Math.max(seconds, dur + 0.4);
    el.innerHTML = text ? `${who ? `<b style="color:${color}">${who}:</b> ` : ''}${String(text).replace(/</g, '&lt;')}` : '';
    el.classList.toggle('show', !!text);
    this.subT = text ? seconds : 0;
    this.speaking = text ? { name: o.as || who } : null; // quem mexe a boca (game/face.js)
    return dur;
  }

  /** Cartão de título ao entrar num bioma. */
  titleCard(biome, first, variant) {
    const t = this.el.title;
    const name = biome.id === 'shelter' ? (variant === 'bntg' ? 'Posto B.N.T.G.' : 'Posto M.E.G.') : biome.name;
    t.querySelector('.tc-name').textContent = name;
    t.querySelector('.tc-title').textContent = biome.id === 'shelter' ? 'Área segura' : biome.title;
    t.querySelector('.tc-sub').textContent = first ? 'novo local registrado no diário' : '';
    t.classList.toggle('danger', biome.id === 'emergency');
    t.classList.add('show');
    this.titleT = 3.5;
    this.setBiomeLabel(`${name} — ${biome.id === 'shelter' ? 'Área segura' : biome.title}`.toUpperCase());
  }

  detectorPulse(strength) {
    const d = this.el.detector;
    d.style.setProperty('--s', strength.toFixed(2));
    d.classList.remove('ping');
    void d.offsetWidth;
    d.classList.add('ping');
  }

  showSkip(on) {
    this.el.skip.classList.toggle('show', on);
  }

  update(dt) {
    this.talkCam?.settle(dt);
    if (this.subT > 0) {
      this.subT -= dt;
      if (this.subT <= 0) document.getElementById('subtitle')?.classList.remove('show');
    }
    for (let i = this.toasts.length - 1; i >= 0; i--) {
      const t = this.toasts[i];
      t.t -= dt;
      if (t.t > 0) continue;
      t.el.classList.remove('show');
      if (t.t < -0.5) {
        t.el.remove();
        this.toasts.splice(i, 1);
      }
    }
    if (this.titleT > 0) {
      this.titleT -= dt;
      if (this.titleT <= 0) this.el.title.classList.remove('show');
    }
  }
}
