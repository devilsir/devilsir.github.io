import {
  CHAPTERS,
  EXTRA_CAPTIONS,
  TOTAL_DURATION,
  getChapterIndexAtTime,
  getInterpolatedExponent,
  formatSuperscriptExponent,
  formatTime
} from '../data/chapters.js';

export class HUDController {
  constructor(sceneManager, audio, narrator) {
    this.sm = sceneManager;
    this.audio = audio;
    this.narrator = narrator;

    // Cache DOM elements
    this.elCaption = document.getElementById('caption');
    this.elVoiceBtn = document.getElementById('voice');
    this.elSubject = document.getElementById('subject');
    this.elDetail = document.getElementById('detail');
    this.elScaleReadout = document.getElementById('scale-readout');
    this.elScaleUnit = document.getElementById('scale-unit');
    this.elActions = document.getElementById('actions');
    this.elPlay = document.getElementById('play');
    this.elPlayIcon = document.getElementById('play-icon');
    this.elCurTime = document.getElementById('cur-time');
    this.elTotTime = document.getElementById('tot-time');
    this.elRail = document.getElementById('rail');
    this.elElapsed = document.getElementById('elapsed');
    this.elHandle = document.getElementById('handle');
    this.elMarkers = document.getElementById('markers');
    this.elBubble = document.getElementById('bubble');
    this.elIndexBtn = document.getElementById('index');
    this.elChaptersDrawer = document.getElementById('chapters');
    this.elChaptersList = document.getElementById('chapters-list');

    this.elMuteBtn = document.getElementById('mute');
    this.elHelpBtn = document.getElementById('help-btn');
    this.elScienceBtn = document.getElementById('science-btn');
    this.elFullBtn = document.getElementById('full-btn');

    this.elHelpModal = document.getElementById('help-modal');
    this.elScienceModal = document.getElementById('science-modal');
    this.elScienceList = document.getElementById('science-list');

    this.elStick = document.getElementById('stick');
    this.elStickKnob = document.getElementById('stick-knob');
    this.elLeaveFly = document.getElementById('leave-fly');

    this.currentChapterIdx = 0;
    this.viewModified = false;
    this.inspectedNucleon = null;
    this.isScrubbing = false;

    this.elTotTime.textContent = formatTime(TOTAL_DURATION);
    this._buildMarkersAndMenus();
    this._bindEvents();
    this._bindRepouso();
    this.updateChapterUI(0);
  }

  _buildMarkersAndMenus() {
    this.elMarkers.innerHTML = '';
    this.elChaptersList.innerHTML = '';
    this.elScienceList.innerHTML = '';

    CHAPTERS.forEach((ch, idx) => {
      // Chapter tick marker on scrubber rail
      if (idx > 0) {
        const pct = (ch.time / TOTAL_DURATION) * 100;
        const dot = document.createElement('i');
        dot.style.left = `${pct}%`;
        this.elMarkers.appendChild(dot);
      }

      // Chapter jump list button
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chapter-item';
      btn.dataset.index = String(idx);
      btn.innerHTML = `
        <span class="ch-scale">${ch.scaleLabel}</span>
        <span class="ch-name">${ch.subject}</span>
        <span class="ch-time">${formatTime(ch.time)}</span>
      `;
      btn.addEventListener('click', () => {
        this.sm.setTime(ch.time, false);
        this.toggleChaptersDrawer(false);
      });
      this.elChaptersList.appendChild(btn);

      // Scientific notes modal entry
      const note = document.createElement('div');
      note.className = 'science-item';
      note.innerHTML = `
        <div class="science-head">
          <strong>${ch.subject}</strong>
          <span>${ch.scaleLabel} · ${ch.unitName}</span>
        </div>
        <p>${ch.science}</p>
      `;
      this.elScienceList.appendChild(note);
    });
  }

  _bindEvents() {
    // Play / Pause
    this.elPlay.addEventListener('click', () => this.togglePlay());

    // Scrubber rail drag & hover tooltip
    const timeFromPointer = clientX => {
      const rect = this.elRail.getBoundingClientRect();
      const pct = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      return pct * TOTAL_DURATION;
    };

    this.elRail.addEventListener('pointerdown', e => {
      this.isScrubbing = true;
      this.elRail.setPointerCapture(e.pointerId);
      this.sm.setPlaying(false);
      this.setPlayButtonState(false);
      this.sm.setTime(timeFromPointer(e.clientX));
    });

    this.elRail.addEventListener('pointermove', e => {
      const rect = this.elRail.getBoundingClientRect();
      const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const hoverTime = pct * TOTAL_DURATION;
      const hoverCh = CHAPTERS[getChapterIndexAtTime(hoverTime)];

      this.elBubble.style.left = `${pct * 100}%`;
      this.elBubble.textContent = `${hoverCh.subject} · ${hoverCh.scaleLabel} · ${formatTime(hoverTime)}`;
      this.elBubble.classList.add('visible');

      if (this.isScrubbing) {
        this.sm.setTime(hoverTime, false, true);
      }
    });

    const stopScrub = () => {
      this.isScrubbing = false;
    };
    this.elRail.addEventListener('pointerup', stopScrub);
    this.elRail.addEventListener('pointercancel', stopScrub);
    this.elRail.addEventListener('pointerleave', () => {
      if (!this.isScrubbing) this.elBubble.classList.remove('visible');
    });

    // Scale index drawer
    this.elIndexBtn.addEventListener('click', e => {
      e.stopPropagation();
      this.toggleChaptersDrawer();
    });

    document.addEventListener('click', e => {
      if (this.elChaptersDrawer.classList.contains('open') && !e.target.closest('#chapters, #index')) {
        this.toggleChaptersDrawer(false);
      }
    });

    // Audio toggle
    this.elMuteBtn.addEventListener('click', () => {
      const on = this.audio.toggle();
      this.elMuteBtn.setAttribute('aria-pressed', String(on));
      this.elMuteBtn.classList.toggle('active', on);
      this.elMuteBtn.title = on ? 'Silenciar som (M)' : 'Ativar trilha cósmica (M)';
    });

    // Narration toggle
    this._renderVoiceButton();
    this.elVoiceBtn.addEventListener('click', () => {
      this.narrator.setEnabled(!this.narrator.enabled);
      this._renderVoiceButton();
      if (this.narrator.enabled) this._sayCurrent();
    });

    // Modals
    this.elHelpBtn.addEventListener('click', () => this.openModal(this.elHelpModal));
    this.elScienceBtn.addEventListener('click', () => this.openModal(this.elScienceModal));
    document.querySelectorAll('[data-close-modal]').forEach(btn => {
      btn.addEventListener('click', () => this.closeModals());
    });
    document.querySelectorAll('.modal-backdrop').forEach(bd => {
      bd.addEventListener('click', e => {
        if (e.target === bd) this.closeModals();
      });
    });

    // Fullscreen
    this.elFullBtn.addEventListener('click', () => this.toggleFullscreen());

    // Exit free-flight button
    this.elLeaveFly.addEventListener('click', () => this.exitFlightUI());

    // Virtual thumbstick for free-flight
    let stickActive = false;
    const updateStick = (clientX, clientY) => {
      const rect = this.elStick.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const maxR = rect.width * 0.36;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
      }
      this.elStickKnob.style.transform = `translate(${dx}px, ${dy}px)`;
      this.sm.setStickInput(dx / maxR, dy / maxR);
    };

    this.elStick.addEventListener('pointerdown', e => {
      stickActive = true;
      this.elStick.setPointerCapture(e.pointerId);
      updateStick(e.clientX, e.clientY);
    });
    this.elStick.addEventListener('pointermove', e => {
      if (stickActive) updateStick(e.clientX, e.clientY);
    });
    const resetStick = () => {
      stickActive = false;
      this.elStickKnob.style.transform = 'translate(0px, 0px)';
      this.sm.setStickInput(0, 0);
    };
    this.elStick.addEventListener('pointerup', resetStick);
    this.elStick.addEventListener('pointercancel', resetStick);

    // Keyboard shortcuts matching Strata
    window.addEventListener('keydown', e => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      if (e.code === 'Escape') {
        if (this.sm.flying) {
          this.exitFlightUI();
        } else {
          this.closeModals();
          this.toggleChaptersDrawer(false);
          if (document.body.classList.contains('clear')) {
            document.body.classList.remove('clear');
          }
        }
        return;
      }

      if (this.sm.flying) return;

      if (e.code === 'Space') {
        e.preventDefault();
        this.togglePlay();
      } else if (e.key === 'n' || e.key === 'N') {
        this.elVoiceBtn.click();
      } else if (e.key === 'm' || e.key === 'M') {
        this.elMuteBtn.click();
      } else if (e.key === 'h' || e.key === 'H') {
        document.body.classList.toggle('clear');
      } else if (e.key === 'f' || e.key === 'F') {
        this.toggleFullscreen();
      } else if (e.key === '?') {
        this.openModal(this.elHelpModal);
      } else if (e.code === 'ArrowRight') {
        const nextIdx = Math.min(CHAPTERS.length - 1, this.currentChapterIdx + 1);
        this.sm.setTime(CHAPTERS[nextIdx].time, false);
      } else if (e.code === 'ArrowLeft') {
        const prevIdx = Math.max(0, this.currentChapterIdx - 1);
        this.sm.setTime(CHAPTERS[prevIdx].time, false);
      }
    });
  }

  // Com o voo em andamento e o ponteiro parado, sobram só a cena e a legenda.
  _bindRepouso() {
    let espera = 0;
    const acordar = () => {
      document.body.classList.remove('assistindo');
      clearTimeout(espera);
      espera = setTimeout(() => {
        const ocupado = this.isScrubbing || this.elChaptersDrawer.classList.contains('open') || document.querySelector('.modal-backdrop.open, #hud :focus-visible');
        if (this.sm.playing && !ocupado) document.body.classList.add('assistindo');
        else if (this.sm.playing) acordar();
      }, 3200);
    };
    this.acordar = acordar;
    ['pointermove', 'pointerdown', 'keydown', 'wheel'].forEach(t => window.addEventListener(t, acordar, { passive: true }));
  }

  toggleChaptersDrawer(force) {
    const open = force !== undefined ? force : !this.elChaptersDrawer.classList.contains('open');
    this.elChaptersDrawer.classList.toggle('open', open);
    this.elIndexBtn.classList.toggle('active', open);
  }

  openModal(el) {
    this.closeModals();
    el.classList.add('open');
  }

  closeModals() {
    this.elHelpModal.classList.remove('open');
    this.elScienceModal.classList.remove('open');
  }

  toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  togglePlay() {
    this.sm.setPlaying(!this.sm.playing);
    this.setPlayButtonState(this.sm.playing);
    if (!this.sm.playing) {
      this.narrator.pause();
    } else if (this.narrator.cur) {
      this.narrator.resume();
    } else if (this.narrator.lastDone !== CHAPTERS[this.currentChapterIdx].id) {
      this._sayCurrent();
    }
  }

  _renderVoiceButton() {
    const on = this.narrator.enabled;
    this.elVoiceBtn.setAttribute('aria-pressed', String(on));
    this.elVoiceBtn.classList.toggle('active', on);
    this.elVoiceBtn.title = on ? 'Desligar narração (N)' : 'Ligar narração (N)';
    this.elVoiceBtn.setAttribute('aria-label', on ? 'Desligar narração' : 'Ligar narração');
  }

  // Narra a legenda que está na tela.
  _sayCurrent() {
    this.narrator.say(this.captionId, CHAPTERS[this.currentChapterIdx + 1]?.id);
  }

  // Cada palavra vira um span, para acender junto com a voz.
  _showCaption(caption) {
    if (this.captionId === caption.id) return;
    this.captionId = caption.id;
    this.captionWords = [];
    [[this.elSubject, caption.subject], [this.elDetail, caption.detail]].forEach(([el, text]) => {
      el.replaceChildren(...text.split(/\s+/).flatMap((word, i) => {
        const span = document.createElement('span');
        span.className = 'w';
        span.textContent = word;
        span.style.setProperty('--i', this.captionWords.length);
        this.captionWords.push(span);
        return i ? [' ', span] : [span];
      }));
    });
  }

  _updateSpokenWords() {
    const said = this.narrator.update();
    const speaking = said !== null && this.narrator.cur.key === this.captionId;
    this.elCaption.classList.toggle('narrando', speaking);
    if (speaking) this.captionWords.forEach((w, i) => w.classList.toggle('dita', i < said));
  }

  setPlayButtonState(playing) {
    this.elPlay.setAttribute('aria-label', playing ? 'Pausar viagem' : 'Iniciar viagem');
    this.elPlayIcon.setAttribute('href', playing ? '#ico-pause' : '#ico-play');
    this.acordar();
  }

  onTimeUpdate(t) {
    const pct = (t / TOTAL_DURATION) * 100;
    this.elElapsed.style.width = `${pct}%`;
    this.elHandle.style.left = `${pct}%`;
    this.elCurTime.textContent = formatTime(t);

    const exp = getInterpolatedExponent(t);
    this.elScaleReadout.textContent = formatSuperscriptExponent(exp);
    this.audio.updateScale(exp);
    this._updateSpokenWords();
  }

  updateChapterUI(idx, narrate = true) {
    this.currentChapterIdx = idx;
    const ch = CHAPTERS[idx];
    if (!ch) return;

    if (!this.sm.flying && !this.inspectedNucleon) {
      this._showCaption(ch);
      // Num salto longo, as escalas do caminho só passam: quem fala é a de destino.
      const passing = Math.abs(this.sm.targetTime - this.sm.time) > 5.05;
      if (passing) this.narrator.stop();
      else if (narrate) this._sayCurrent();
    }
    this.elScaleUnit.textContent = ch.unitName;

    // Highlight active chapter in drawer
    this.elChaptersList.querySelectorAll('.chapter-item').forEach((btn, i) => {
      btn.classList.toggle('here', i === idx);
    });

    this._renderActions();
  }

  onNucleonInspect(nucleon) {
    this.inspectedNucleon = nucleon;
    if (nucleon) {
      this._showCaption(nucleon.caption);
      this._sayCurrent();
    } else {
      this.narrator.stop();
      this._showCaption(CHAPTERS[this.currentChapterIdx]);
    }
    this._renderActions();
  }

  onViewModified(modified) {
    this.viewModified = modified;
    this._renderActions();
  }

  enterFlightUI() {
    this.sm.enterFlightMode();
    document.body.classList.add('flying');
    this._showCaption(EXTRA_CAPTIONS.flight);
    this._sayCurrent();
    this._renderActions();
  }

  exitFlightUI() {
    this.sm.exitFlightMode();
    document.body.classList.remove('flying');
    this.narrator.stop();
    this.updateChapterUI(this.currentChapterIdx, false);
  }

  _renderActions() {
    this.elActions.innerHTML = '';
    if (this.sm.flying) return;

    const ch = CHAPTERS[this.currentChapterIdx];
    if (!ch) return;

    if (ch.actions.includes('pulse')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pill';
      btn.innerHTML = `<svg viewBox="0 0 24 24"><use href="#ico-pulse"></use></svg><span>Enviar pulso</span>`;
      btn.addEventListener('click', () => {
        this.sm.triggerPulse();
        this.audio.playPulse(ch.exponent < 0 ? 1.25 : 0.72);
      });
      this.elActions.appendChild(btn);
    }

    if (ch.actions.includes('fly')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pill accent';
      btn.innerHTML = `<svg viewBox="0 0 24 24"><use href="#ico-fly"></use></svg><span>Voar livre</span>`;
      btn.addEventListener('click', () => this.enterFlightUI());
      this.elActions.appendChild(btn);
    }

    if (this.viewModified) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pill';
      btn.innerHTML = `<svg viewBox="0 0 24 24"><use href="#ico-reset"></use></svg><span>Resetar visão</span>`;
      btn.addEventListener('click', () => this.sm.resetView());
      this.elActions.appendChild(btn);
    }
  }
}
