// Aggregate counts only. A report cannot enable a recognizer.
let cached;
const percent = (n) =>
  n == null
    ? "N/D"
    : n.toLocaleString("pt-BR", { maximumFractionDigits: 2 }) + "%";
function explain(report, lang, kind, latest) {
  const audio = report.audio[lang],
    visual = report.visual[lang],
    ink = report.handwriting[lang];
  const parts = ["Rodada inicial · erros nas respostas emitidas"];
  function line(title, r) {
    const { wer, cer } = r.answers;
    parts.push(
      title +
        " · " +
        r.emitted +
        " de " +
        r.samples +
        " com resposta · WER " +
        percent(wer.pct) +
        " · CER " +
        percent(cer.pct),
    );
  }
  if (kind === "writing") {
    line("Linhas de manuscrito", ink.lines);
    line("Recortes de vídeo", ink.video);
    parts.push(
      "Leitura indevida em " +
        ink.controls.lexicalOutputs +
        " de " +
        ink.controls.tested +
        " controles sem texto.",
    );
  } else {
    if (kind !== "audio") {
      line("Boca visível", visual.clear);
      line("Com desfoque", visual.blur);
      parts.push(
        "Com o recorte oculto houve " +
          visual.hidden.emitted +
          " respostas em " +
          visual.hidden.samples +
          " trechos.",
      );
    }
    if (kind !== "visual") {
      line("Áudio de vídeos", audio.videos);
      line("Fala lida · FLEURS", audio.fleurs);
      parts.push(
        "O silêncio digital gerou " +
          (audio.silence.unmarkedMultiple ? "uma frase." : "uma palavra."),
      );
    }
  }
  const current = latest[lang];
  parts.push("Nova comparação · uso experimental em testes");
  if (kind === "writing") {
    for (const [engine, label] of [["htr","HTR small"],["latin","PaddleOCR latino"]]) {
      const model = current.writing[engine];
      line(label + " · linhas",model.lines);
      line(label + " · vídeo",model.video);
      parts.push("Leituras indevidas em " + model.controls.lexicalOutputs + " de " + model.controls.tested + " controles sem texto.");
    }
  } else {
    if (kind !== "audio") {
      const result = current.visual;
      const name = lang === "pt" ? "VSR-low mTEDx" : "Auto-AVSR";
      line(name + " · busca por prefixos",result.clear);
      line("Com desfoque",result.blur);
      parts.push("Respostas com boca oculta em " + result.hidden.emitted + " de " + result.hidden.samples + " trechos. Emissões lexicais em " + result.controls.lexicalOutputs + " de " + result.controls.tested + " controles sem fala.");
    }
    if (kind !== "visual") {
      const a = current.audio;
      line("Whisper small · vídeo segmentado",a.out.video);
      line("Whisper small · vídeo contínuo",a.continuous.video);
      if (a.cv) line("Ajuste em português · vídeo contínuo",a.cv.video);
      line("Whisper base · mesmo subconjunto FLEURS",a.baseRead);
      line("Whisper small · fala lida em subconjunto FLEURS",a.read);
      const controls = [a.out.silence,a.out.controls,a.environmental];
      const total = key => controls.reduce((s,c)=>s+c[key],0);
      parts.push("Com bloqueio, houve texto em " + total("lexicalOutputs") + " de " + total("tested") + " controles sem fala, incluindo silêncio digital. Na bancada, apenas a localização de possível voz está ativa.");
    }
  }
  parts.push(
    "WER mede erros por palavra e CER por caractere nas respostas emitidas. Inserções podem elevar o erro acima de 100%. A amostra não comprova independência do treino.",
  );
  return parts;
}
export function showEvaluation(panel, lang, kind) {
  const output = panel.querySelector("[data-summary]");
  const render = async () => {
    if (!panel.open || panel.hidden) return;
    output.textContent = "Carregando contagens locais…";
    try {
      cached ??= Promise.all(["independent","comparison"].map(async name=>{
        const r = await fetch(new URL("../tests/"+name+"-results.json", import.meta.url));
        if (!r.ok) throw Error(r.status);
        return r.json();
      })).catch((e) => {
          cached = undefined;
          throw e;
        });
      const [report, latest] = await cached;
      if (panel.ontoggle !== render) return;
      const items = explain(report, lang, kind, latest).map((message) => {
        const el = document.createElement("p");
        el.textContent = message;
        return el;
      });
      output.replaceChildren(...items);
    } catch {
      if (panel.ontoggle === render)
        output.textContent =
          "Contagens indisponíveis. Confira o relatório local.";
    }
  };
  panel.ontoggle = render;
  render();
}
