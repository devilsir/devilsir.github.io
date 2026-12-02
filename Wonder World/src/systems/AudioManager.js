import { Atmosphere } from "./Atmosphere.js";
import { Soundtrack } from "./Soundtrack.js";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
export class AudioManager {
    context = null;
    master = null;
    effects = null;
    music = null;
    dialogue = null;
    settings;
    recordedLoops = new Map();
    recordedVoices = new Set();
    effectEpoch = 0;
    noteSequence = 0;
    soundtrack = new Soundtrack();
    soundtrackMood = null;
    atmosphere = new Atmosphere();
    horrorScoreBus = null;
    ambienceBus = null;
    horrorMix = "normal";
    constructor(settings) {
        this.settings = settings;
    }
    get unlocked() {
        return this.context?.state === "running";
    }
    async unlock() {
        const context = this.ensureContext();
        if (context.state === "suspended") {
          try {
            await context.resume();
          } catch (error) {
            console.warn("Não foi possível liberar o áudio do navegador.", error);
          }
        }
        this.syncSoundtrack();
        for (const key of ["step-close", "metal", "creature-breath", "music-box-note"])
            void this.atmosphere.load(key, context);
    }

    setSoundtrack(mood) {
        if (this.soundtrackMood === mood) return;
        this.soundtrackMood = mood;
        this.syncSoundtrack();
    }

    syncSoundtrack() {
        if (this.context?.state !== "running" || !this.music) return;
        const audible = this.settings.musicVolume > 0 && this.settings.masterVolume > 0;
        this.soundtrack.update(audible ? this.soundtrackMood : null, this.context, this.horrorScoreBus ?? this.music);
    }

    setHorrorMix(mode) {
        if (this.horrorMix === mode) return;
        this.horrorMix = mode;
        if (mode === "off") this.atmosphere.reset();
        this.syncHorrorMix();
    }

    syncHorrorMix() {
        if (!this.context || !this.horrorScoreBus || !this.ambienceBus) return;
        const time = this.context.currentTime;
        this.horrorScoreBus.gain.setTargetAtTime(this.horrorMix === "normal" ? 1 : this.horrorMix === "film" ? .52 : 0, time, .075);
        this.ambienceBus.gain.setTargetAtTime(this.horrorMix === "normal" ? 1 : this.horrorMix === "film" ? .45 : this.horrorMix === "quiet" ? .035 : .015, time, .095);
    }

    updateAtmosphere(dt, stage, position, mode, caption) {
        if (!this.context || !this.ambienceBus || this.context.state !== "running") return;
        const muted = !this.settings.effectsVolume || !this.settings.masterVolume;
        this.atmosphere.update(dt, stage, position, muted ? "off" : mode, this.context, this.ambienceBus, caption);
    }

    playHorrorSting(strength) {
        if (this.context?.state !== "running" || !this.effects || !this.settings.effectsVolume || !this.settings.masterVolume) return;
        void this.atmosphere.playSting(strength, this.context, this.effects);
    }

    stopAtmosphere() {
        this.atmosphere.reset();
        this.setHorrorMix("off");
    }

    applySettings(settings) {
        this.settings = settings;
        if (!this.context || !this.master || !this.effects || !this.music || !this.dialogue)
            return;
        this.master.gain.value = settings.masterVolume;
        this.effects.gain.value = settings.effectsVolume;
        this.music.gain.value = settings.musicVolume;
        this.dialogue.gain.value = settings.dialogueVolume;
        this.syncSoundtrack();
    }
    startProjector() {
        this.startRecordingLoop("projector", "machine", 0.055, { rate: 1.48, filter: 1380 });
    }
    startRain() {
        this.startRecordingLoop("rain", "rain-bed", 0.29);
    }
    startInteriorHum() {
        this.startRecordingLoop("interior", "machine", 0.036, { filter: 470 });
    }
    startHorrorDrone() {
        this.setSoundtrack("chase");
    }
    stopLoop(id) {
        if (id === "jesse-melody") this.noteSequence++;
        if (id === "drone" && this.soundtrackMood === "chase") this.setSoundtrack(null);
        const loop = this.recordedLoops.get(id);
        if (!loop) return;
        this.recordedLoops.delete(id);
        if (loop.voice) this.stopRecordedVoice(loop.voice, 0.16);
    }
    stopAll() {
        this.effectEpoch++;
        this.noteSequence++;
        this.jesseTune = null;
        this.soundtrackMood = null;
        this.soundtrack.stop();
        this.stopAtmosphere();
        for (const id of this.recordedLoops.keys()) this.stopLoop(id);
        for (const voice of this.recordedVoices) this.stopRecordedVoice(voice);
        this.recordedVoices.clear();
    }
    thunder(intensity = 1) {
        this.playRecorded("rain-bed", { gain: 0.25 * intensity, offset: 17, duration: 2.2, filter: 720 });
    }
    impact(strength = 1) {
        this.playRecorded("metal", { gain: 0.19 * strength, duration: 0.34, rate: 0.77, filter: 2100 });
    }
    uiClick() {
        this.playRecorded("metal", { gain: 0.066, duration: 0.07, rate: 1.55, filter: 2200 });
    }
    objective() {
        this.playRecorded("music-box-note", { gain: 0.14, duration: 0.35, rate: 0.89 });
        this.playRecorded("music-box-note", { gain: 0.11, duration: 0.36, rate: 1.20, delay: 0.13 });
    }
    pickup() {
        this.playRecorded("music-box-note", { gain: 0.18, duration: 0.29, rate: 1.34 });
    }
    plushCry(position) {
        this.playRecorded("creature-breath", { position, gain: 0.28, offset: 0.18, duration: 0.77, rate: 1.51 });
    }
    fireBurst() {
        this.playRecorded("fire-foley", { gain: 0.24, offset: 0.13, duration: 0.85 });
    }
    footstep(surface) {
        const filter = surface === "wood" ? 730 : surface === "tile" ? 2600 : 1550;
        this.playRecorded("step-close", { gain: 0.10, rate: 0.91 + Math.random() * 0.19, filter, duration: 0.32 });
    }
    playVoiceLikeLine(duration = 1.4) {
        this.playRecorded("creature-breath", { gain: 0.15, duration, rate: 1.14, filter: 1380, bus: "dialogue" });
    }
    startIndustrialDepths() {
        this.startRecordingLoop("industrial-depths", "machine", 0.10, { rate: 0.86, filter: 1150 });
    }
    startMachineAlarm() {
        this.startRecordingLoop("machine-alarm", "metal", 0.095, { rate: 1.12, filter: 2350, bus: "effects" });
    }
    startMusicBoxTheme() {
        this.startRecordingLoop("music-box", "music-box-waltz", 0.18, { bus: "music", filter: 3200 });
    }
    stopMusicBoxTheme() {
        this.stopLoop("music-box");
    }
    startJesseMelody(variant, position) {
        const current = this.jesseTune;
        if (current?.variant === variant && (!position || !current.position
            || Vector3.DistanceSquared(position, current.position) < 6 ** 2)) return;
        this.stopJesseMelody();
        this.jesseTune = { variant, position: position?.clone() };
        const id = this.noteSequence;
        const base = [659.25, 783.99, 698.46, 523.25, 587.33, 493.88, 392];
        const notes = variant === "reversed" ? [...base].reverse() : base;
        const pace = variant === "slow" ? 1.48 : variant === "danger" ? 0.67 : 1.1;
        const pitch = variant === "detuned" || variant === "danger" ? 0.985 : 1;
        const repeat = () => {
            if (this.noteSequence !== id) return;
            for (const [index, frequency] of notes.entries()) {
                this.playRecorded("music-box-note", {
                    position, gain: variant === "distant" ? 0.17 : 0.31, rate: frequency / 587.33 * pitch,
                    delay: index * 0.29 * pace, duration: 0.47 * pace, group: "jesse-melody", sequence: id
                });
            }
            setTimeout(repeat, Math.round((2.85 + (variant === "distant" ? 1.05 : 0)) * pace * 1000));
        };
        repeat();
    }
    stopJesseMelody() {
        this.jesseTune = null;
        this.stopLoop("jesse-melody");
        for (const voice of this.recordedVoices) {
            if (voice.group === "jesse-melody") this.stopRecordedVoice(voice, 0.055);
        }
    }
    startJesseChase() {
        this.setSoundtrack("chase");
    }
    stopJesseChase() {
        if (this.soundtrackMood === "chase") this.setSoundtrack(null);
    }
    playJesseFalseCue(position) {
        [783.99, 698.46, 521].forEach((note, index) => {
            this.playRecorded("music-box-note", { position, gain: 0.23, rate: note / 587.33, delay: index * 0.38, duration: 0.52 });
        });
    }
    playMusicNote(index, position, reversed = false) {
        const frequencies = [392, 493.88, 523.25, 587.33, 659.25, 783.99];
        const safe = Math.max(0, Math.min(frequencies.length - 1, index));
        const frequency = frequencies[reversed ? frequencies.length - 1 - safe : safe];
        this.playRecorded("music-box-note", { position, gain: 0.48, rate: frequency / 587.33, duration: 0.65 });
    }
    clubSwing(charged = false) {
        this.playRecorded("fire-foley", { gain: charged ? 0.21 : 0.13, duration: charged ? 0.28 : 0.19, rate: 1.6, filter: 1450 });
    }
    clubImpact(position, material, charged = false) {
        this.playRecorded("metal", { position, gain: charged ? 0.61 : 0.41,
            duration: 0.34, rate: material === "metal" ? 1 : 0.78, filter: material === "plastic" ? 2200 : 1450 });
    }
    springRelease(position) {
        this.playRecorded("metal", { position, gain: 0.48, duration: 0.78, rate: 0.67 });
    }
    gasHiss(position, strength = 1) {
        this.playRecorded("fire-foley", { position, gain: 0.3 * strength, duration: 1.05, rate: 1.2, filter: 4900 });
    }
    generatorStart(position) {
        this.playRecorded("machine", { position, gain: 0.48, duration: 1.85, rate: 1.27 });
    }
    startPrisonDrone() {
        this.startRecordingLoop("prison-drone", "drips", 0.09, { rate: 0.82, filter: 1280 });
    }
    stopPrisonDrone() {
        this.stopLoop("prison-drone");
    }
    falseVoice(variant, position, intensity = 1) {
        this.playRecorded("creature-breath", { position, gain: intensity * (variant === "chorus" ? 0.39 : 0.27),
            rate: variant === "cry" ? 1.38 : variant === "answer" ? 0.78 : 1, filter: variant === "intercom" ? 1050 : 2300, bus: "dialogue" });
    }
    electricalBurst(position) {
        this.playRecorded("metal", { position, gain: 0.36, duration: 0.32, rate: 1.74, filter: 4200 });
    }
    noahCue(position) {
        this.playRecorded("creature-breath", { position, gain: 0.14, duration: 0.57, rate: 1.55, filter: 1600, bus: "dialogue" });
    }
    mimicVoice() {
        this.playRecorded("creature-breath", { gain: 0.32, rate: 0.82, filter: 1520, bus: "dialogue" });
    }
    memoryFragments() {
        this.playRecorded("sting", { gain: 0.24, rate: 0.79, filter: 3600, bus: "music" });
    }
    mannequinJoint(position, intensity = 0.45) {
        this.playRecorded("metal", { position, gain: 0.26 * intensity,
            duration: 0.16, rate: 1.28 + Math.random() * 0.19, filter: 2200 });
    }
    mannequinBreak(position) {
        this.playRecorded("metal", { position, gain: 0.57, duration: 0.8, rate: 0.77 });
    }
    rearProximity(distance) {
        this.playRecorded("step-close", { gain: Math.max(0.03, 0.17 - distance * 0.018), duration: 0.27,
            rate: 0.9, filter: 860, pan: Math.random() < 0.5 ? -0.62 : 0.62 });
    }
    metalLure(position, strength = 1) {
        this.playRecorded("metal", { position, gain: 0.42 * strength, duration: 1.1, filter: 2800 });
    }
    electricalSnap(position, strength = 1) {
        this.playRecorded("metal", { position, gain: 0.21 * strength, duration: 0.16, rate: 1.91 });
    }
    hydraulicPulse(strength = 1) {
        this.playRecorded("machine", { gain: 0.19 * strength, duration: 0.62, filter: 820 });
    }
    elevatorTick(floor) {
        this.playRecorded("music-box-note", { gain: 0.16, duration: 0.19, rate: 0.65 + Number(floor || 0) * 0.08 });
    }
    distortedAnnouncement() {
        this.playRecorded("creature-breath", { gain: 0.23, rate: 1.3, filter: 1250, bus: "dialogue" });
    }
    blackoutDrop() {
        this.playRecorded("metal", { gain: 0.35, duration: 0.85, rate: 0.54, filter: 1020 });
    }
    windGust() {
        this.playRecorded("rain-bed", { gain: 0.24, offset: 8, duration: 1.45, filter: 720 });
    }
    startTemporaryBuzzer(position, duration) {
        const id = "temporary-buzzer-" + (this.buzzerCount = (this.buzzerCount ?? 0) + 1);
        this.startRecordingLoop(id, "metal", 0.24, { position, filter: 3400, rate: 1.82, bus: "effects" });
        setTimeout(() => this.stopLoop(id), duration * 1000);
    }
    updateListener(position, forward, up = Vector3.Up()) {
        if (!this.context)
            return;
        const listener = this.context.listener;
        if (listener.positionX) {
            listener.positionX.value = position.x;
            listener.positionY.value = position.y;
            listener.positionZ.value = position.z;
            listener.forwardX.value = forward.x;
            listener.forwardY.value = forward.y;
            listener.forwardZ.value = forward.z;
            listener.upX.value = up.x;
            listener.upY.value = up.y;
            listener.upZ.value = up.z;
        }
    }
    createSpatialNoise(id, position, volume = 0.08) {
        this.startRecordingLoop(id, "machine", volume * 2, { position, filter: 900 });
    }


    createPanner(position) {
        const context = this.ensureContext();
        const panner = context.createPanner();
        panner.panningModel = "HRTF";
        panner.distanceModel = "inverse";
        panner.refDistance = 2;
        panner.maxDistance = 55;
        panner.rolloffFactor = 1.3;
        panner.positionX.value = position.x;
        panner.positionY.value = position.y;
        panner.positionZ.value = position.z;
        return panner;
    }

    ensureContext() {
        if (this.context)
            return this.context;
        this.context = new AudioContext();
        this.master = this.context.createGain();
        this.effects = this.context.createGain();
        this.music = this.context.createGain();
        this.dialogue = this.context.createGain();
        this.effects.connect(this.master);
        this.horrorScoreBus = this.context.createGain();
        this.ambienceBus = this.context.createGain();
        this.horrorScoreBus.connect(this.music);
        this.ambienceBus.connect(this.effects);
        this.syncHorrorMix();
        this.music.connect(this.master);
        this.dialogue.connect(this.master);
        this.master.connect(this.context.destination);
        this.applySettings(this.settings);
        return this.context;
    }
    bus(bus) {
        this.ensureContext();
        if (bus === "music")
            return this.music;
        if (bus === "dialogue")
            return this.dialogue;
        return this.effects;
    }
    startRecordingLoop(id, name, gain, options = {}) {
        if (this.recordedLoops.has(id)) return;
        const loop = { voice: null };
        this.recordedLoops.set(id, loop);
        this.playRecorded(name, { ...options, gain, loop: true, id, token: loop });
    }

    playRecorded(name, options = {}) {
        const context = this.ensureContext();
        const epoch = this.effectEpoch;
        const requestedAt = context.currentTime;
        void this.atmosphere.load(name, context).then(buffer => {
            if (!buffer || context.state !== "running" || epoch !== this.effectEpoch
                || (options.sequence !== undefined && options.sequence !== this.noteSequence)
                || (options.loop && this.recordedLoops.get(options.id) !== options.token)
                || (!options.loop && context.currentTime - requestedAt > 0.36 + (options.delay ?? 0))) {
                if (options.loop && this.recordedLoops.get(options.id) === options.token)
                    this.recordedLoops.delete(options.id);
                return;
            }
            if (!options.loop && this.recordedVoices.size >= 22) {
                const old = [...this.recordedVoices].find(voice => !voice.loop && !voice.group);
                if (old) this.stopRecordedVoice(old);
                else if (!options.group) return;
            }
            const source = context.createBufferSource();
            source.buffer = buffer;
            source.loop = options.loop ?? false;
            const rate = options.rate ?? 1;
            source.playbackRate.value = rate;
            const volume = context.createGain();
            const output = options.bus ? this.bus(options.bus) : options.loop ? this.ambienceBus : this.effects;
            source.connect(volume);
            const nodes = [source, volume];
            let chain = volume;
            if (options.filter) {
                const filter = context.createBiquadFilter();
                filter.type = "lowpass";
                filter.frequency.value = options.filter;
                chain.connect(filter);
                chain = filter;
                nodes.push(filter);
            }
            if (options.position || options.pan !== undefined) {
                const pan = options.position ? this.createPanner(options.position) : context.createStereoPanner();
                if (!options.position) pan.pan.value = options.pan;
                chain.connect(pan);
                chain = pan;
                nodes.push(pan);
            }
            chain.connect(output);
            const offset = Math.min(options.offset ?? 0, Math.max(0, buffer.duration - 0.1));
            const duration = Math.min(options.duration ?? (buffer.duration - offset) / rate, (buffer.duration - offset) / rate);
            const start = Math.max(context.currentTime, requestedAt + (options.delay ?? 0));
            volume.gain.setValueAtTime(0, start);
            volume.gain.linearRampToValueAtTime(options.gain ?? 0.18, start + (source.loop ? 0.6 : 0.018));
            if (!source.loop) {
                volume.gain.setValueAtTime(options.gain ?? 0.18, Math.max(start + 0.018, start + duration - 0.055));
                volume.gain.linearRampToValueAtTime(0, start + duration);
            }
            const voice = { source, volume, nodes, loop: source.loop, group: options.group };
            this.recordedVoices.add(voice);
            if (options.loop) options.token.voice = voice;
            source.onended = () => {
                this.recordedVoices.delete(voice);
                for (const node of nodes) node.disconnect();
            };
            source.start(start, offset);
            if (!source.loop) source.stop(start + duration);
        }).catch(error => console.warn("Não foi possível tocar uma gravação.", error));
    }

    stopRecordedVoice(voice, fade = 0) {
        if (!this.recordedVoices.delete(voice)) return;
        const time = this.context.currentTime;
        voice.volume.gain.cancelScheduledValues(time);
        voice.volume.gain.setTargetAtTime(0, time, 0.025);
        try { voice.source.stop(time + fade); }
        catch { /* source already ended */ }
    }

}
