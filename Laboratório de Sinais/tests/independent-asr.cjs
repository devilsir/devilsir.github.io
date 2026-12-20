const fs = require("node:fs"),
  path = require("node:path"),
  { pathToFileURL } = require("node:url");
const root = process.env.VAL;
const file = (n) => path.join(root, n);
const langList = ["pt", "en"];
async function main() {
  const { pipeline, env } = await import(
    pathToFileURL(
      file("node_modules/@huggingface/transformers/dist/transformers.node.mjs"),
    )
  );
  env.allowRemoteModels = false;
  env.localModelPath = root + "/";
  const asr = await pipeline("automatic-speech-recognition", "base", {
    dtype: "q8",
    device: "cpu",
    session_options: { intraOpNumThreads: 3, interOpNumThreads: 1 },
  });
  const dest = file("asr-local.json");
  let results = fs.existsSync(dest) ? JSON.parse(fs.readFileSync(dest)) : {};
  const speak = async (name, language) => {
    const id = language + "_" + name;
    if (Object.hasOwn(results, id)) return;
    const bytes = fs.readFileSync(file(name + ".raw"));
    const a = new Float32Array(
      bytes.buffer,
      bytes.byteOffset,
      bytes.length / 4,
    );
    const t = Date.now();
    const { text } = await asr(a, {
      language,
      task: "transcribe",
      max_new_tokens: 128,
      do_sample: false,
      num_beams: 1,
    });
    results[id] = text.trim();
    fs.writeFileSync(dest, JSON.stringify(results));
    console.log(id, (Date.now() - t) / 1000, text.length);
  };
  for (const l of langList) await speak("zero", l);
  const count = Number(process.argv[2] || 200);
  for (let i = 0; i <= count; i++) {
    if (fs.existsSync(file("clips.json")))
      for (const ex of JSON.parse(fs.readFileSync(file("clips.json"))))
        await speak(ex.name, ex.lang);
    if (i < count) for (const l of langList) await speak(l + "/" + i, l);
  }
  await asr.dispose();
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
