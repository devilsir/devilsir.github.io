// Explicitly run from a terminal. All downloaded material stays outside the web root.
const fs = require("node:fs"),
  path = require("node:path"),
  { pipeline } = require("node:stream/promises");
const { createHash } = require("node:crypto");
const root = path.resolve(process.env.VAL);
if (root === process.cwd() || root.startsWith(process.cwd() + path.sep))
  throw Error("Escolha VAL fora do site.");
const hf = "https://huggingface.co/";
const videos = {
  en2: [
    "Vote_Lane_Rasberry_2025_Wikimedia_Foundation_board_election.webm",
    480,
  ],
  en3: ["James_Alexander_-_2025_Board_Candidate.webm", 480],
  en4: [
    "WMF_Board_of_Trustees_Elections_2025_-_Candidate_statement_-_Michał_Buczyński.webm",
    480,
  ],
  pt1: ["Depoimentos_WikiConecta_-_Thais_Morata_1.webm", 480],
  pt2: ["Depoimentos_WikiConecta_-_Rafael_Ghidini_1.webm"],
  hand: ["Handwriting_Minuscule_Alphabet.webm"],
  kh: ["Palavras_monossílabas,_dissílabas,_trissílabas_e_polissílabas.webm"],
  kh2: [
    "Sinais_de_pontuação-_ponto_final,_interrogação,_exclamação,_dois-pontos_e_travessão.webm",
  ],
};
const sources = {
  "en.parquet":
    hf +
    "datasets/google/fleurs/resolve/d5f215a493cfee7cb1c6cf53fca907904cd02f61/en_us/test/0000.parquet",
  "pt.parquet":
    hf +
    "datasets/google/fleurs/resolve/d5f215a493cfee7cb1c6cf53fca907904cd02f61/pt_br/test/0000.parquet",
  "gnhk.parquet":
    hf +
    "datasets/radhakrishnadeshpande/gnhk-pagelevel/resolve/0189a76ad06a7df77f21b1fb6fb1fd12414b00f3/data/test-00000-of-00001.parquet",
  "bressay.zip":
    hf +
    "datasets/marcosrezende/bressay/resolve/de0453d4664be2f86253648e47d521d096c41291/bressay.zip",
  "vsrpt.pth":
    "https://www.dropbox.com/scl/fi/c8wyurx379zhbebwxn763/pt_mted_vox_avs_wer_47.9.pth?dl=1&rlkey=2h3o4xcazmx4si2347gbrxwkv&st=r8h5g2wf",
  "ptsrc/unigram1000_units.txt":
    "https://raw.githubusercontent.com/JeongHun0716/vsr-low/0114f5f1248a55507c551ed88a69bb978ec9f126/spm/mted_vox_avs/pt/unigram1000_units.txt",
};
const vsr =
  hf +
  "eschmechel/auto-avsr-lrs3-vsr-int8-onnx/resolve/9359b251b8d9b8e2d63bada99013bb92eee3b087/";
sources["vsr.onnx"] = vsr + "lipread_ctc.int8.onnx";
sources["tokens.json"] = vsr + "tokens.json";
for (const file of [
  "config.json",
  "generation_config.json",
  "preprocessor_config.json",
  "tokenizer_config.json",
  "tokenizer.json",
  "onnx/encoder_model_quantized.onnx",
  "onnx/decoder_model_merged_quantized.onnx",
]) {
  sources["base/" + file] =
    hf +
    "Xenova/whisper-base/resolve/64da57285918e20ea79ea5c88eed7197933abaa8/" +
    file;
}
for (const [name, [file, size]] of Object.entries(videos)) {
  const h = createHash("md5").update(file).digest("hex"),
    escaped = encodeURIComponent(file);
  sources[name + ".webm"] =
    "https://upload.wikimedia.org/wikipedia/commons/" +
    (size ? "transcoded/" : "") +
    h[0] +
    "/" +
    h.slice(0, 2) +
    "/" +
    escaped +
    (size ? "/" + escaped + "." + size + "p.vp9.webm" : "");
}
if(process.argv.includes("--round2")){
  const htr=hf+"Magn1mf/pp-ocrv6-small-htr-onnx/resolve/a1407c6f95a480177421d289d9d17df4f2e44d18/";
  const latin=hf+"monkt/paddleocr-onnx/resolve/7b02d0a30a07ba2b92ad1ff5a8941ae2c633de65/languages/latin/";
  Object.assign(sources,{"mted.pth":"https://www.dropbox.com/scl/fi/kzvzk99061b4yt0ccmuzd/pt_mted_wer_59.5.pth?rlkey=ncm145vzy2vp02eaoij1wncy5&st=40qouw20&dl=1","mted.txt":"https://raw.githubusercontent.com/JeongHun0716/vsr-low/0114f5f1248a55507c551ed88a69bb978ec9f126/spm/mted/pt/unigram1000_units.txt"},{"htr.onnx":htr+"htr-small-fp32.onnx","codec.json":htr+"codec.json","latin.onnx":latin+"rec.onnx","latin.txt":latin+"dict.txt"});
  for(const file of ["model.bin","config.json","tokenizer.json","vocabulary.txt"]) sources["ctbase/"+file]="https://huggingface.co/Systran/faster-whisper-base/resolve/ebe41f70d5b6dfa9166e2c581c45c9c0cfc57b66/"+file;
  for(const file of ["model.bin","config.json","tokenizer.json","vocabulary.txt"])
    sources["small/"+file]=hf+"Systran/faster-whisper-small/resolve/536b0662742c02347bc0e980a01041f333bce120/"+file;
  for(const file of ["model.bin","config.json","preprocessor_config.json","tokenizer.json","vocabulary.json"])sources["cv/"+file]="https://huggingface.co/marinarosa/faster-whisper-small-pt-cv11-v5/resolve/c2f9f95e5fdb2185e9e1be029908eeea7f1b8806/"+file;
  for(const key of Object.keys(sources))if(key.startsWith("base/")||key.startsWith("ptsrc/")||key==="vsrpt.pth")delete sources[key];
}
async function main() {
  if (!process.argv.includes("--download"))
    throw Error(
      "Consulte as licenças em INDEPENDENTE.md antes de usar --download.",
    );
  for (const [name, url] of Object.entries(sources)) {
    if(process.env.ONLY_FILES && !process.env.ONLY_FILES.split(',').includes(name))continue;
    const dest = path.join(root, name);
    if (fs.existsSync(dest)) continue;
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    const part=dest+".part";
    for (let attempt=0;attempt<8;attempt++) {
      const start=fs.existsSync(part)?fs.statSync(part).size:0;
      try{
        const response=await fetch(url,{headers:start?{Range:"bytes="+start+"-"}:{}});
        if(!response.ok || /text\/html/.test(response.headers.get("content-type")))throw Error(name+" "+response.status);
        const append=response.status===206;
        if(append && !response.headers.get("content-range")?.startsWith("bytes "+start+"-"))throw Error("Intervalo inválido");
        await pipeline(response.body, fs.createWriteStream(part,{flags:append?"a":"w"}));
        const total=response.headers.get("content-range")?.split("/")[1] || response.headers.get("content-length");
        if(total && fs.statSync(part).size!==Number(total))throw Error("Arquivo parcial");
        break;
      }catch(e){
        if(attempt===7||/429|403|404/.test(e.message))throw e;
        console.warn(name,e.message);
        await new Promise(resolve=>setTimeout(resolve,2000));
      }
    }
    fs.renameSync(dest + ".part", dest);
    console.log(name, fs.statSync(dest).size);
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
