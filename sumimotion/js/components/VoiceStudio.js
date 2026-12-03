import { jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useRef, useState } from "react";
import { Download, Plus, Trash2, X } from "lucide-react";
import { downloadBlob } from "../engine/exporter.js";
import { readWavDataUrl, sceneVoiceSources, voiceClips } from "../engine/sceneAudio.js";
import { cancelVoiceSynthesis, encodeWav, MAX_VOICE_TEXT, synthesizeVoice, VOICES, VOICE_SAMPLE_RATE } from "../engine/voiceSynthesis.js";

const seconds = (value) => value.toLocaleString("pt-BR", { maximumFractionDigits: 2 }) + " s";
const voiceTitle = (id) => VOICES.find((voice) => voice.id === id)?.name ?? "Voz";
const limitStart = (value, duration) => Math.max(0, Math.min(Number(value) || 0, Math.max(0, duration - 0.01)));

function VoiceSlider({ title, value, min, max, step, display, onChange }) {
  return jsxs("label", { className: "voice-slider", children: [
    jsxs("span", { children: [title, jsx("output", { children: display })] }),
    jsx("input", {
      type: "range", className: "studio-slider", min, max, step, value,
      "aria-label": title, "aria-valuetext": display,
      onChange: (event) => onChange(Number(event.target.value))
    })
  ] });
}

function VoiceClip({ clip, duration, onMove, onRemove }) {
  return jsxs("li", { className: "voice-clip", children: [
    jsxs("div", { className: "voice-clip-name", children: [
      jsx("strong", { children: clip.label }),
      jsx("span", { children: voiceTitle(clip.voice) + " · " + seconds(clip.duration) }),
      clip.start + clip.duration > duration + 0.01 &&
        jsx("span", { className: "voice-warning", children: "O áudio será cortado no fim da cena." })
    ] }),
    jsxs("label", { className: "voice-clip-start", children: [
      "Início (s)",
      jsx("input", {
        type: "number", min: 0, max: Math.max(0, duration - 0.01), step: "any", defaultValue: clip.start,
        "aria-label": "Início de " + clip.label + " em segundos",
        onBlur: (event) => {
          const value = limitStart(event.target.value, duration);
          event.target.value = String(value);
          onMove(clip.id, value);
        }
      })
    ] }),
    jsx("button", {
      className: "studio-icon", type: "button", onClick: () => onRemove(clip.id),
      "aria-label": "Remover clipe " + clip.label,
      children: jsx(Trash2, { size: 17, "aria-hidden": true })
    })
  ] });
}

export function VoiceStudio({ scene, initialSource = "free", onClose, onClipsChange }) {
  const sources = sceneVoiceSources(scene);
  const initial = sources.find(({ id }) => id === initialSource) ?? sources[0];
  const duration = Math.max(1, scene.duration);
  const [sourceId, setSourceId] = useState(initial.id);
  const [text, setText] = useState(initial.text);
  const [start, setStart] = useState(String(limitStart(initial.start.toFixed(2), duration)));
  const [voice, setVoice] = useState(VOICES[0].id);
  const [speed, setSpeed] = useState(1);
  const [pitch, setPitch] = useState(0);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [attaching, setAttaching] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const dialogRef = useRef(null);
  const textRef = useRef(null);
  const source = sources.find(({ id }) => id === sourceId) ?? sources[0];
  const clipStart = limitStart(start, duration);
  const clips = voiceClips(scene);
  const resultUrl = result?.url;
  const endsAfterScene = result && clipStart + result.duration > duration + 0.01;
  const overlapsCue = result && source.end != null && clipStart + result.duration > source.end + 0.01;
  const sourceWarning = endsAfterScene ? "A cena termina antes deste áudio. Antecipe o início ou aumente a duração da cena."
    : overlapsCue ? "O áudio passa do tempo previsto para esta fala." : "";

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    textRef.current.focus();
    return () => {
      dialog.close();
      cancelVoiceSynthesis();
    };
  }, []);

  useEffect(() => () => {
    if (resultUrl) URL.revokeObjectURL(resultUrl);
  }, [resultUrl]);

  function close() {
    dialogRef.current.close();
    onClose();
  }

  function changeSetting(setter, value) {
    setter(value);
    setResult(null);
    setMessage("");
    setError("");
  }

  function selectSource(id) {
    const next = sources.find((item) => item.id === id) ?? sources[0];
    setSourceId(next.id);
    setStart(String(limitStart(next.start.toFixed(2), duration)));
    changeSetting(setText, next.text);
  }

  async function generate(event) {
    event.preventDefault();
    if (busy || !text.trim() || text.length > MAX_VOICE_TEXT) return;
    setBusy(true);
    setResult(null);
    setError("");
    setMessage("Preparando a voz…");
    try {
      const samples = await synthesizeVoice({ text, voice, speed, pitch }, setMessage);
      const blob = encodeWav(samples);
      setResult({ blob, url: URL.createObjectURL(blob), duration: samples.length / VOICE_SAMPLE_RATE });
      setMessage("Prévia pronta.");
    } catch (failure) {
      setMessage(failure.name === "AbortError" ? "Geração cancelada." : "");
      if (failure.name !== "AbortError") setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  async function attach() {
    setAttaching(true);
    setError("");
    try {
      const wav = await readWavDataUrl(result.blob);
      if (!dialogRef.current?.open) return;
      const label = source.id === "free" ? text.trim().slice(0, 54) : source.label;
      const clip = { id: crypto.randomUUID(), label, voice, start: clipStart, duration: result.duration, wav };
      onClipsChange((previous) => [...previous, clip]);
      setMessage("Clipe adicionado à cena.");
    } catch (failure) {
      setError(failure.message);
    } finally {
      setAttaching(false);
    }
  }

  return jsxs("dialog", {
    className: "voice-dialog",
    ref: dialogRef,
    "aria-labelledby": "voice-title",
    onCancel: (event) => { event.preventDefault(); close(); },
    children: [
      jsxs("header", { className: "voice-header", children: [
        jsxs("div", { children: [
          jsx("h2", { id: "voice-title", children: "Estúdio de voz" }),
          jsx("p", { children: scene.name + " · " + seconds(duration) })
        ] }),
        jsx("button", {
          type: "button", className: "studio-icon", onClick: close, "aria-label": "Fechar estúdio de voz",
          children: jsx(X, { size: 20, "aria-hidden": true })
        })
      ] }),
      jsxs("form", { className: "voice-body", onSubmit: generate, children: [
        jsxs("fieldset", { className: "voice-fields", disabled: busy || attaching, children: [
          jsxs("div", { className: "voice-row", children: [
            jsxs("label", { children: [
              "Usar texto de",
              jsx("select", { value: source.id, onChange: (event) => selectSource(event.target.value),
                children: sources.map((option) => jsx("option", { value: option.id, children: option.label }, option.id))
              })
            ] }),
            jsxs("label", { children: [
              "Voz · português brasileiro",
              jsx("select", { value: voice, onChange: (event) => changeSetting(setVoice, event.target.value),
                children: VOICES.map((option) => jsx("option", { value: option.id, children: option.name + " · " + option.description }, option.id))
              })
            ] })
          ] }),
          jsxs("label", { children: [
            jsxs("span", { className: "voice-field-label", children: [
              "Texto da fala", jsx("small", { children: text.length + " / " + MAX_VOICE_TEXT })
            ] }),
            jsx("textarea", {
              ref: textRef, rows: 4, value: text, maxLength: MAX_VOICE_TEXT,
              placeholder: "Ex.: A névoa baixou sobre a montanha.",
              onChange: (event) => changeSetting(setText, event.target.value)
            })
          ] }),
          jsxs("details", { className:"studio-disclosure", children:[
            jsx("summary",{children:"Ajustar velocidade e tom"}),
            jsx("div",{className:"studio-disclosure-body",children:jsxs("div", { className: "voice-row", children: [
            jsx(VoiceSlider, {
              title: "Velocidade", value: speed, min: 0.7, max: 1.35, step: 0.05,
              display: speed.toLocaleString("pt-BR") + "×", onChange: (value) => changeSetting(setSpeed, value)
            }),
            jsx(VoiceSlider, {
              title: "Tom", value: pitch, min: -5, max: 5, step: 1,
              display: pitch === 0 ? "Natural" : (pitch > 0 ? "+" : "") + pitch + " semitons",
              onChange: (value) => changeSetting(setPitch, value)
            })
          ] })})
          ] })
        ] }),
        jsxs("div", { className: "voice-actions", children: [
          jsx("button", { className: "studio-button studio-button-primary", type: "submit", disabled: busy || attaching || !text.trim() || text.length > MAX_VOICE_TEXT, children: "Gerar prévia" }),
          busy && jsx("button", { className: "studio-button", type: "button", onClick: cancelVoiceSynthesis, children: "Cancelar" }),
          jsx("p", { role: "status", children: message })
        ] }),
        error && jsx("p", { className: "voice-warning", role: "alert", children: error }),
        result && jsxs("section", { className: "voice-result", "aria-label": "Áudio gerado", children: [
          jsxs("div", { className: "voice-preview", children: [
            jsx("audio", { "aria-label": "Ouvir prévia gerada", controls: true, src: result.url }),
            jsx("span", { children: seconds(result.duration) })
          ] }),
          jsxs("div", { className: "voice-actions", children: [
            jsxs("button", {
              type: "button", className: "studio-button",
              onClick: () => downloadBlob(result.blob, "sumimotion-" + voiceTitle(voice).toLowerCase() + ".wav"),
              children: [jsx(Download, { size: 16, "aria-hidden": true }), "Baixar WAV"]
            }),
            jsxs("label", { className: "voice-clip-start", children: [
              "Início na cena (s)",
              jsx("input", {
                type: "number", min: 0, max: Math.max(0, duration - 0.01), step: "any", value: start,
                onChange: (event) => setStart(event.target.value),
                onBlur: () => setStart(String(clipStart))
              })
            ] }),
            jsxs("button", {
              type: "button", className: "studio-button studio-button-primary", disabled: attaching, onClick: attach,
              children: [jsx(Plus, { size: 16, "aria-hidden": true }), "Adicionar à cena"]
            })
          ] }),
          sourceWarning && jsx("p", { className: "voice-warning", children: sourceWarning })
        ] }),
        clips.length > 0 && jsxs("section", { className: "voice-tracks", children: [
          jsx("h3", { children: "Clipes da cena" }),
          jsx("ul", { children: clips.map((clip) => jsx(VoiceClip, {
            clip, duration,
            onMove: (id, position) => onClipsChange((previous) => previous.map((item) =>
              item.id === id && item.start !== position ? { ...item, start: position } : item)),
            onRemove: (id) => onClipsChange((previous) => previous.filter((item) => item.id !== id))
          }, clip.id)) })
        ] }),
        jsxs("p", { className: "voice-credits", children: [
          "Síntese local com Kokoro 82M. ",
          jsx("a", { href: "./assets/voices/creditos.html", target: "_blank", rel: "noreferrer", children: "Créditos e licenças" })
        ] })
      ] })
    ]
  });
}
