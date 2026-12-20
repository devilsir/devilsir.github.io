// Formats only the aggregate counts. Never includes a candidate or corpus transcript.
const fs = require("node:fs");
const report = require("./independent-results.json");
const percent = (n) =>
  n === null ? "N/D" : n.toFixed(2).replace(".", ",") + "%";
const list = [
  "| Recurso e material | Idioma | Emitidos / total | Cobertura | Inconclusivos | WER | CER |",
  "|---|---|---:|---:|---:|---:|---:|",
];
const langs = { pt: "PT-BR", en: "Inglês" };
for (const [label, group, part] of [
  ["Áudio • FLEURS", "audio", "fleurs"],
  ["Áudio • vídeos", "audio", "videos"],
  ["Imagem • boca visível", "visual", "clear"],
  ["Imagem • desfoque", "visual", "blur"],
  ["Imagem • ocultação total", "visual", "hidden"],
  ["Manuscrito • linhas de páginas", "handwriting", "lines"],
  ["Manuscrito • vídeo", "handwriting", "video"],
]) {
  for (const lang of ["pt", "en"]) {
    const r = report[group][lang][part];
    list.push(
      "| " +
        [
          label,
          langs[lang],
          r.emitted + " / " + r.samples,
          percent(r.coverage),
          percent(r.inconclusive),
          percent(r.answers.wer.pct),
          percent(r.answers.cer.pct),
        ].join(" | ") +
        " |",
    );
  }
}
list.push(
  "",
  "Os erros acima consideram apenas respostas emitidas. N/D indica denominador vazio. Os controles abaixo usam arquivos sem fala ou recortes sem escrita. As marcações também contam para a regra de emissão lexical.",
  "",
  "| Controle | Idioma | Com texto / total | Marcações | Sem marcação | Sem marcação com 2 ou mais palavras |",
  "|---|---|---:|---:|---:|---:|",
);
for (const [label, group, part] of [
  ["Silêncio digital", "audio", "silence"],
  ["Caneta e música", "audio", "videoControls"],
  ["Sons ambientes", "audio", "environmental"],
  ["Imagem sem fala", "visual", "controls"],
  ["Imagem sem texto", "handwriting", "controls"],
]) {
  for (const lang of ["pt", "en"]) {
    const r = report[group][lang][part];
    list.push(
      "| " +
        [
          label,
          langs[lang],
          r.lexicalOutputs + " / " + r.tested,
          r.bracketed,
          r.unmarked,
          r.unmarkedMultiple,
        ].join(" | ") +
        " |",
    );
  }
}
list.push("");
for (const l of ["pt", "en"]) {
  const v = report.visual[l];
  list.push(
    langs[l] +
      " • A mesma saída não vazia persistiu em " +
      v.persistedBlur +
      " de " +
      v.clear.samples +
      " trechos com desfoque e em " +
      v.persistedHidden +
      " com oclusão total. Nos controles visuais sem fala, houve " +
      v.controls.rawNonempty +
      " saídas brutas não vazias, das quais " +
      v.controls.unknownOnly +
      " continham apenas o símbolo de vocabulário desconhecido.",
    "",
  );
}
const clips = [
  "### Erros por trecho de vídeo",
  "",
  "Cada célula traz o número de edições de palavras dividido pelo número de palavras da referência. A comparação é feita separadamente para cada modalidade. N/D indica abstenção.",
  "",
  "| Vídeo | Início–fim (s) | Áudio | Imagem | Desfoque |",
  "|---|---:|---:|---:|---:|",
];
for (const c of report.clips) {
  const count = (k) =>
    c[k].wer.total ? c[k].wer.errors + "/" + c[k].wer.total : "N/D";
  clips.push(
    "| " +
      [
        c.id.split("-")[0],
        (c.start + "–" + c.end).replaceAll(".", ","),
        count("audio"),
        count("visual"),
        count("blur"),
      ].join(" | ") +
      " |",
  );
}
const target = "tests/INDEPENDENTE.md";
const doc = fs.readFileSync(target, "utf8");
const start = doc.indexOf("## Resultados");
const end = doc.indexOf("WER conta edições");
if (start < 0 || end <= start) throw Error("Rever marcações do relatório");
fs.writeFileSync(
  target,
  doc.slice(0, start) +
    "## Resultados\n\n" +
    list.join("\n") +
    "\n" +
    clips.join("\n") +
    "\n\n" +
    doc.slice(end),
);
const readme = fs.readFileSync("README.md", "utf8");
const section = "<!-- TABELA DE AVALIAÇÃO -->";
const stop = "O vocabulário fechado não teve";
const begin = readme.indexOf(section),
  endSection = readme.indexOf(stop);
if (begin < 0 || endSection <= begin) throw Error("Rever marcadores do README");
fs.writeFileSync(
  "README.md",
  readme.slice(0, begin) +
    section +
    "\n\n" +
    list.join("\n") +
    "\n" +
    readme.slice(endSection),
);
console.log(list.join("\n"));
