// Procedural Web Audio API sound effects + reliable Web Speech API Portuguese narration
function detectMobileTouchDevice() {
    if (typeof window === 'undefined')
        return false;
    const coarse = Boolean(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
    const mobileUa = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '');
    return coarse || mobileUa;
}
class LabAudioNarrator {
    constructor() {
        this.ctx = null;
        this.soundEnabled = true;
        this.voiceEnabled = true;
        this.playbackRate = 1.0;
        this.lastSpokenKey = '';
        this.activeUtterance = null; // Prevent Chromium GC mid-speech
        this.speaking = false;
        this.holdUntilTimestamp = 0;
        this.fallbackEndTimer = null;
        this.startWatchdogTimer = null;
        this.isMobileTouch = detectMobileTouchDevice();
        this.hasUserGesture = !this.isMobileTouch;
        this.bindGestureUnlock();
    }
    bindGestureUnlock() {
        if (typeof window === 'undefined' || this.hasUserGesture)
            return;
        const unlock = () => {
            this.markUserGesture();
            window.removeEventListener('pointerdown', unlock, true);
            window.removeEventListener('touchstart', unlock, true);
            window.removeEventListener('keydown', unlock, true);
            window.removeEventListener('click', unlock, true);
        };
        window.addEventListener('pointerdown', unlock, { capture: true, passive: true });
        window.addEventListener('touchstart', unlock, { capture: true, passive: true });
        window.addEventListener('keydown', unlock, { capture: true, passive: true });
        window.addEventListener('click', unlock, { capture: true, passive: true });
    }
    markUserGesture() {
        this.hasUserGesture = true;
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => { });
        }
    }
    clearSpeechTimers() {
        if (this.fallbackEndTimer !== null) {
            window.clearTimeout(this.fallbackEndTimer);
            this.fallbackEndTimer = null;
        }
        if (this.startWatchdogTimer !== null) {
            window.clearTimeout(this.startWatchdogTimer);
            this.startWatchdogTimer = null;
        }
    }
    getContext() {
        if (!this.soundEnabled || typeof window === 'undefined')
            return null;
        if (!this.ctx) {
            const AudioCtx = window.AudioContext ||
                window.webkitAudioContext;
            if (AudioCtx) {
                this.ctx = new AudioCtx();
            }
        }
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => { });
        }
        return this.ctx;
    }
    setSoundEnabled(enabled) {
        this.soundEnabled = enabled;
    }
    setPlaybackRate(rate) {
        this.playbackRate = Math.max(0.85, Math.min(2.5, rate));
    }
    setVoiceEnabled(enabled) {
        this.voiceEnabled = enabled;
        if (!enabled) {
            this.stopSpeech();
        }
    }
    isCurrentlySpeaking() {
        if (!this.voiceEnabled)
            return false;
        if (typeof window === 'undefined' || !('speechSynthesis' in window))
            return false;
        if (this.isMobileTouch && !this.hasUserGesture)
            return false;
        const now = Date.now();
        // Keep a brief breathing pause after utterance finishes before advancing cues
        if (now < this.holdUntilTimestamp) {
            return true;
        }
        return this.speaking || (this.activeUtterance !== null && window.speechSynthesis.speaking);
    }
    playDropSound() {
        const ctx = this.getContext();
        if (!ctx)
            return;
        try {
            const now = ctx.currentTime;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(540, now);
            osc.frequency.exponentialRampToValueAtTime(1240, now + 0.085);
            gain.gain.setValueAtTime(0.001, now);
            gain.gain.linearRampToValueAtTime(0.14, now + 0.015);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now);
            osc.stop(now + 0.12);
        }
        catch {
            // Ignore audio errors on restricted autoplay
        }
    }
    playSuctionSound() {
        const ctx = this.getContext();
        if (!ctx)
            return;
        try {
            const now = ctx.currentTime;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(220, now);
            osc.frequency.exponentialRampToValueAtTime(420, now + 0.25);
            gain.gain.setValueAtTime(0.001, now);
            gain.gain.linearRampToValueAtTime(0.06, now + 0.06);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now);
            osc.stop(now + 0.3);
        }
        catch {
            // Ignore
        }
    }
    playBubbleSound() {
        const ctx = this.getContext();
        if (!ctx)
            return;
        try {
            const now = ctx.currentTime;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'triangle';
            const baseFreq = 280 + Math.random() * 240;
            osc.frequency.setValueAtTime(baseFreq, now);
            osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.65, now + 0.06);
            gain.gain.setValueAtTime(0.001, now);
            gain.gain.linearRampToValueAtTime(0.045, now + 0.01);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now);
            osc.stop(now + 0.08);
        }
        catch {
            // Ignore
        }
    }
    playCrystalChime() {
        const ctx = this.getContext();
        if (!ctx)
            return;
        try {
            const now = ctx.currentTime;
            const freqs = [880, 1318.5, 1760];
            freqs.forEach((f, idx) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(f, now + idx * 0.04);
                gain.gain.setValueAtTime(0.001, now + idx * 0.04);
                gain.gain.linearRampToValueAtTime(0.045, now + idx * 0.04 + 0.02);
                gain.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.04 + 0.42);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(now + idx * 0.04);
                osc.stop(now + idx * 0.04 + 0.45);
            });
        }
        catch {
            // Ignore
        }
    }
    speakNarration(key, text, force = false) {
        if (!this.voiceEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
            return;
        }
        if (this.isMobileTouch && !this.hasUserGesture && !force) {
            // Avoid silently locking timeline on mobile autoplay restriction before first user gesture
            this.speaking = false;
            this.holdUntilTimestamp = 0;
            return;
        }
        if (!force && this.lastSpokenKey === key) {
            return;
        }
        this.lastSpokenKey = key;
        this.clearSpeechTimers();
        try {
            window.speechSynthesis.cancel();
            const voices = window.speechSynthesis.getVoices();
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = 'pt-BR';
            utterance.rate = Math.min(2.5, Math.max(0.85, 0.98 * this.playbackRate));
            utterance.pitch = 1.0;
            const ptVoice = voices.find((v) => v.lang.toLowerCase().includes('pt-br')) ||
                voices.find((v) => v.lang.toLowerCase().includes('pt'));
            if (ptVoice) {
                utterance.voice = ptVoice;
            }
            // Keep strong reference so browser never garbage-collects active utterance
            this.activeUtterance = utterance;
            let didStart = false;
            // Only lock speaking state when browser actually supports voices, guarded by start watchdog
            const hasVoices = voices.length > 0;
            if (hasVoices) {
                this.speaking = true;
            }
            const clearIfBlocked = () => {
                if (!didStart && this.activeUtterance === utterance) {
                    this.speaking = false;
                    this.activeUtterance = null;
                    this.holdUntilTimestamp = 0;
                    this.clearSpeechTimers();
                    try {
                        window.speechSynthesis.cancel();
                    }
                    catch {
                        // Ignore
                    }
                }
            };
            // Quick watchdog: if browser blocks/drops TTS before onstart (~1200ms), never freeze the timeline!
            this.startWatchdogTimer = window.setTimeout(clearIfBlocked, 1200);
            utterance.onstart = () => {
                if (this.activeUtterance !== utterance)
                    return;
                didStart = true;
                if (this.startWatchdogTimer !== null) {
                    window.clearTimeout(this.startWatchdogTimer);
                    this.startWatchdogTimer = null;
                }
                this.speaking = true;
            };
            const finishSpeech = () => {
                if (this.activeUtterance === utterance) {
                    this.speaking = false;
                    this.activeUtterance = null;
                    this.holdUntilTimestamp = Date.now() + Math.round(450 / this.playbackRate);
                }
                this.clearSpeechTimers();
            };
            utterance.onend = finishSpeech;
            utterance.onerror = () => {
                if (this.activeUtterance === utterance) {
                    this.speaking = false;
                    this.activeUtterance = null;
                    this.holdUntilTimestamp = 0;
                }
                this.clearSpeechTimers();
            };
            // Safety fallback timeout scaled inversely by playbackRate
            const baseMs = Math.ceil((text.length / 10) * 1000) + 4000;
            const maxSpeechMs = Math.max(3500, Math.min(22000, Math.round(baseMs / this.playbackRate)));
            this.fallbackEndTimer = window.setTimeout(finishSpeech, maxSpeechMs);
            window.speechSynthesis.speak(utterance);
        }
        catch {
            this.speaking = false;
            this.activeUtterance = null;
            this.clearSpeechTimers();
        }
    }
    stopSpeech(clearLastKey = false) {
        this.speaking = false;
        this.activeUtterance = null;
        this.holdUntilTimestamp = 0;
        if (clearLastKey) {
            this.lastSpokenKey = '';
        }
        this.clearSpeechTimers();
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            try {
                window.speechSynthesis.cancel();
            }
            catch {
                // Ignore
            }
        }
    }
}
export const labAudio = new LabAudioNarrator();
