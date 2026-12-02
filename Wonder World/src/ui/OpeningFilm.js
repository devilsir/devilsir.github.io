import { createOpeningArtwork } from "./OpeningArtwork.js";

const voices = Object.freeze({
    convite: new URL("../../assets/opening/voice/convite.mp3", import.meta.url).href,
    body: new URL("../../assets/opening/voice/body.mp3", import.meta.url).href,
    fita: new URL("../../assets/opening/voice/fita.mp3", import.meta.url).href,
    quadro: new URL("../../assets/opening/voice/quadro.mp3", import.meta.url).href,
    arquivo: new URL("../../assets/opening/voice/arquivo.mp3", import.meta.url).href,
    rota17: new URL("../../assets/opening/voice/rota17.mp3", import.meta.url).href,
    noah: new URL("../../assets/opening/voice/noah.mp3", import.meta.url).href,
    maya: new URL("../../assets/opening/voice/maya.mp3", import.meta.url).href,
    daniel: new URL("../../assets/opening/voice/daniel.mp3", import.meta.url).href,
    projecao: new URL("../../assets/opening/voice/projecao.mp3", import.meta.url).href,
    fechamento: new URL("../../assets/opening/voice/fechamento.mp3", import.meta.url).href,
    monitor: new URL("../../assets/opening/voice/monitor.mp3", import.meta.url).href,
    pista: new URL("../../assets/opening/voice/pista.mp3", import.meta.url).href,
    estrada: new URL("../../assets/opening/voice/estrada.mp3", import.meta.url).href,
    promessa: new URL("../../assets/opening/voice/promessa.mp3", import.meta.url).href
});

const paintings = Object.freeze([
    {
        cue: "convite", until: 9000,
        title: "Wonder World",
        detail: "Onde a diversão ganha vida.",
        narration: "Na Rota Dezessete, toda criança encontra uma parte de si mesma. Venha viver o Wonder World."
    },
    {
        cue: "projecao", until: 20000,
        detail: "O comercial prometia uma segunda visita.",
        narration: "O último espetáculo começa quando as portas se fecham. Guardem a ficha azul. Ela vale uma segunda visita."
    },
    {
        cue: "body", until: 27800,
        detail: "O amigo de quatro braços está esperando por você.",
        narration: "Quando as luzes se apagarem, Body vai continuar aqui, esperando por você."
    },
    {
        cue: "fechamento", until: 38800,
        detail: "A última música parou no meio.",
        narration: "O último turno terminou como qualquer outro. O bilheteiro fechou a grade. No palco, a música parou no meio."
    },
    {
        cue: "fita", until: 47000,
        detail: "Depois do comercial, a câmera continuou gravando.",
        narration: "O comercial acabava ali. Mas, naquela noite, alguém deixou a câmera gravando."
    },
    {
        cue: "monitor", until: 57500,
        detail: "Alguém voltou a fita um quadro.",
        narration: "A primeira cópia pulava do corredor vazio para uma tela preta. Na segunda, alguém voltou um quadro."
    },
    {
        cue: "quadro", until: 66500,
        detail: "A quarta sombra não pertencia a ninguém.",
        narration: "Três pessoas cruzaram o corredor. Uma quarta sombra não acompanhou ninguém."
    },
    {
        cue: "arquivo", until: 74500,
        detail: "A placa sumiu da estrada. A fita, não.",
        narration: "O parque fechou. A placa sumiu da estrada. A fita, não."
    },
    {
        cue: "pista", until: 85500,
        detail: "A estrada mudou de nome. O prédio ainda estava lá.",
        narration: "Noah reconheceu a entrada num recorte de jornal. A estrada mudara de nome, mas o prédio ainda estava lá."
    },
    {
        cue: "estrada", until: 96600,
        detail: "A chuva apagou as marcas no asfalto.",
        narration: "Depois da última placa, só havia chuva. Ninguém no carro conseguia lembrar a última vez que o parque estivera aberto."
    },
    {
        cue: "rota17", until: 105300,
        detail: "A marquise ainda estava de pé.",
        narration: "Anos depois, quatro amigos voltaram à Rota Dezessete. Eles queriam ver o que a fita não mostrava."
    },
    {
        cue: "ficha", until: 112700,
        detail: "Noah: Se a gente se separar, volta pro carro.",
        narration: "Se a gente se separar, volta pro carro. Não vale seguir uma voz no escuro.",
        voice: "promessa"
    },
    {
        cue: "chegada", until: 120000,
        title: "Atração Final",
        dialogue: [
            { until: 114900, voice: "noah", speaker: "Noah", text: "Lembra da ficha azul?" },
            { until: 117150, voice: "maya", speaker: "Maya", text: "Eu vou na frente." },
            { until: 120000, voice: "daniel", speaker: "Daniel", text: "Cinco minutos. Espera aqui." }
        ]
    }
]);

export function openingCueAt(elapsed) {
    return paintings.find((shot) => elapsed < shot.until)?.cue ?? "fim";
}

function detailFor(shot, elapsed) {
    return shot?.dialogue?.find((line) => elapsed < line.until) ?? { text: shot?.detail ?? "" };
}

export function openingDetailAt(elapsed) {
    const line = detailFor(paintings.find((shot) => elapsed < shot.until), elapsed);
    return line.speaker ? line.speaker + ": " + line.text : line.text;
}

export function playIllustratedOpening(screen, settings, onSkip, onCue = () => {}) {
    const title = screen.querySelector(".opening-title");
    const subtitle = screen.querySelector(".opening-subtitle");
    const skip = screen.querySelector("#skip-film");
    const artwork = createOpeningArtwork(screen.querySelector(".opening-painting"));
    const synth = window.speechSynthesis;
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const volume = Math.max(0, Math.min(1, (settings.masterVolume ?? 1) * (settings.dialogueVolume ?? 1)));
    let elapsed = 0;
    let last = null;
    let shown = null;
    let spoken = null;
    let activeVoice = null;
    let voiceTimer;
    let frame;
    let finished = false;
    let ready = false;

    title.hidden = true;
    subtitle.hidden = !settings.subtitles;
    subtitle.textContent = "";
    screen.classList.remove("hidden");
    screen.showModal();
    skip.focus({ preventScroll: true });

    return new Promise((resolve) => {
        const signal = (cue) => {
            try { onCue(cue); }
            catch (error) { console.warn("Som da abertura indisponível:", error); }
        };
        const stopVoice = () => {
            clearTimeout(voiceTimer);
            if (activeVoice) {
                activeVoice.pause();
                activeVoice.removeAttribute("src");
                activeVoice.load();
                activeVoice = null;
            }
            if (synth?.speaking || synth?.pending) synth.cancel();
        };
        const speak = (id, text, commercial, delay) => {
            stopVoice();
            if (volume <= 0 || !text || !id) return;
            voiceTimer = setTimeout(() => {
                if (finished || document.hidden || spoken !== id) return;
                const fallback = () => {
                    if (finished || document.hidden || spoken !== id || !synth || typeof SpeechSynthesisUtterance !== "function") return;
                    const voice = synth.getVoices().find((v) => v.lang.toLowerCase().replace("_", "-").startsWith("pt-br"));
                    if (!voice) return;
                    const words = new SpeechSynthesisUtterance(text);
                    words.lang = "pt-BR";
                    words.voice = voice;
                    words.rate = commercial ? 1.03 : .99;
                    words.pitch = commercial ? 1.02 : .88;
                    words.volume = volume;
                    synth.speak(words);
                };
                if (typeof Audio !== "function" || !voices[id]) { fallback(); return; }
                const audio = new Audio(voices[id]);
                activeVoice = audio;
                audio.volume = volume;
                audio.play().catch(() => {
                    if (activeVoice === audio) fallback();
                });
            }, delay);
        };
        const finish = (skipped) => {
            if (finished) return;
            finished = true;
            cancelAnimationFrame(frame);
            stopVoice();
            document.removeEventListener("visibilitychange", visibility);
            document.removeEventListener("keydown", keydown, true);
            skip.removeEventListener("click", skipFilm);
            screen.removeEventListener("cancel", cancel);
            screen.close();
            screen.classList.add("hidden");
            delete screen.dataset.cue;
            artwork.clear();
            signal("fim");
            resolve();
            if (skipped) onSkip?.();
        };
        const skipFilm = () => finish(true);
        const cancel = (event) => {
            event.preventDefault();
            skipFilm();
        };
        const keydown = (event) => {
            if (event.key !== "Escape") return;
            event.preventDefault();
            event.stopImmediatePropagation();
            skipFilm();
        };
        const advance = () => {
            if (finished || document.hidden) return;
            const now = performance.now();
            if (last !== null) elapsed += now - last;
            last = now;
            const index = paintings.findIndex((shot) => elapsed < shot.until);
            if (index === -1) { finish(false); return; }

            const shot = paintings[index];
            const previous = paintings[index - 1];
            const shotStart = previous?.until ?? 0;
            const shotTime = elapsed - shotStart;
            const calm = motionPreference.matches || settings.reducedCameraShake || settings.reducedFlashing;

            if (shot !== shown) {
                shown = shot;
                spoken = null;
                stopVoice();
                screen.dataset.cue = shot.cue;
                signal(shot.cue);
            }

            // The park's name opens the film. The game title appears as the final tableau darkens.
            const showTitle = (shot.cue === "convite" && shotTime < 2600) ||
                (shot.cue === "chegada" && elapsed >= 118800);
            if (showTitle && title.textContent !== shot.title) title.textContent = shot.title;
            title.hidden = !showTitle;
            const line = detailFor(shot, elapsed);
            const caption = shot.narration ?? (line.speaker && settings.speakerLabels !== false
                ? line.speaker + ": " + line.text : line.text);
            if (subtitle.textContent !== caption) subtitle.textContent = caption;
            const voice = line.voice ?? (shot.narration ? (shot.voice ?? shot.cue) : null);
            if (voice !== spoken) {
                spoken = voice;
                const delay = line.voice ? 90 : shot.cue === "quadro" ? 700 : shot.cue === "convite" ? 850 : 230;
                speak(voice, shot.narration ?? line.text, index < 3, delay);
            }

            artwork.paint(shot.cue, shotTime, shot.until - shotStart, previous?.cue,
                shotStart - (paintings[index - 2]?.until ?? 0), calm);
            frame = requestAnimationFrame(advance);
        };
        const visibility = () => {
            cancelAnimationFrame(frame);
            if (document.hidden) {
                if (last !== null) elapsed += performance.now() - last;
                last = null;
                clearTimeout(voiceTimer);
                activeVoice?.pause();
                if (synth?.speaking) synth.pause();
            } else if (ready && !finished) {
                if (synth?.paused) synth.resume();
                if (activeVoice && !activeVoice.ended) activeVoice.play().catch(() => {});
                else if (!activeVoice && !synth?.speaking) spoken = null;
                advance();
            }
        };
        document.addEventListener("keydown", keydown, true);
        document.addEventListener("visibilitychange", visibility);
        skip.addEventListener("click", skipFilm);
        screen.addEventListener("cancel", cancel);
        artwork.ready.then(() => {
            ready = true;
            advance();
        });
    });
}
