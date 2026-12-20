import {
  Output,
  BufferTarget,
  CanvasSource,
  WebMOutputFormat,
  AudioBufferSource,
} from "../vendor/mediabunny.min.mjs";
import { hits, sound } from "../src/signals.js";
export const clips = Object.fromEntries(
  "sync paper letter script cursive mirror tiny glasses eye blink gesture shadow shift sparse cover smile calm turn nervous still move angle blur blocked vfr pt0 pt1 pt2 pt3 en0 en1 en2 en3"
    .split(" ")
    .map((k) => [k, true]),
);
const c = document.createElement("canvas"),
  g = c.getContext("2d");
c.width = 768;
c.height = 432;
function box(x, y, w, h, col, r = 0) {
  g.fillStyle = col;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
}
function oval(x, y, w, h, col) {
  g.fillStyle = col;
  g.beginPath();
  g.ellipse(x, y, w, h, 0, 0, 7);
  g.fill();
}
function line(x, y, a, b, m, n, col, width) {
  g.strokeStyle = col;
  g.lineWidth = width;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(x, y);
  g.quadraticCurveTo(a, b, m, n);
  g.stroke();
}
function draw(id, t, vol) {
  const dark = "#142032",
    skin = "#edb586",
    light = "#deeafa";
  let grad = g.createLinearGradient(0, 0, 768, 432);
  grad.addColorStop(0, "#365773");
  grad.addColorStop(1, "#102632");
  box(0, 0, 768, 432, grad);
  if (id === "sync") {
    box(38, 64, 690, 304, dark, 18);
    for (let j = 0; j < 40; j++) {
      const down = hits.some(
        (v, i) => j === (i * 7) % 40 && t >= v && t < v + 0.11,
      );
      box(
        58 + (j % 10) * 66,
        85 + ((j / 10) | 0) * 66 + down * 6,
        58,
        55,
        down ? "#44f6e1" : "#48677b",
        8,
      );
    }
    return;
  }
  if (["paper", "letter", "script", "cursive"].includes(id)) {
    const pt = ["paper", "script"].includes(id);
    box(40, 32, 688, 368, "#faf9ef", 5);
    g.font =
      "bold 46px " +
      (["script", "cursive"].includes(id) ? '"Segoe Script"' : "Arial");
    g.fillStyle = dark;
    g.fillText(pt ? "Café às três." : "Coffee at three.", 95, 142);
    g.fillText(pt ? "Ação e luz!" : "Light and air!", 95, 218);
    box(85, 265, 590, 76, "#29323b", 5);
    let x = 270 + Math.min(500, Math.max(0, (t - 1) * 360));
    box(x, 68, 480, 180, "#a86940", 51);
    box(x - 30, 96, 180, 45, skin, 26);
    return;
  }
  if (["mirror", "tiny", "glasses", "eye"].includes(id)) {
    function target(x, y, w) {
      box(x - w, y - w * 0.6, 2 * w, 1.2 * w, "#2d485c", w * 0.1);
      box(x - w * 0.64, y - w * 0.4, w * 1.1, w * 0.77, "#fff7c8");
      if (w > 10) {
        box(x - w * 0.1, y - w * 0.4, 5, w * 0.77, dark);
        box(x - w * 0.64, y, 1.1 * w, 5, dark);
      }
    }
    if (id === "eye") {
      oval(384, 216, 290, 155, light);
      oval(384, 216, 145, 145, "#39727a");
      oval(384, 216, 88, 88, dark);
      target(424, 173, 36);
    } else if (id === "glasses") {
      box(315, 186, 130, 32, dark);
      for (let x of [216, 552]) {
        box(x - 155, 90, 310, 245, dark, 72);
        target(x, 210, 135);
      }
    } else {
      box(110, 47, 548, 338, light, 22);
      target(384, 216, 250);
      if (id === "tiny") {
        let s = document.createElement("canvas");
        s.width = 7;
        s.height = 4;
        s.getContext("2d").drawImage(c, 0, 0, 7, 4);
        g.drawImage(s, 0, 0, 768, 432);
      }
    }
    return;
  }
  const pulse = (a, d) => Math.max(0, 1 - Math.abs(t - a) / d);
  let k = id === "sparse" ? pulse(1.5, 0.32) : pulse(1.6, 0.17);
  let blink = ["blink", "sparse", "vfr"].includes(id)
    ? k
    : id === "nervous"
      ? pulse(1, 0.15) + pulse(1.8, 0.14) + pulse(2.6, 0.16)
      : 0;
  let smile = id === "smile" ? Math.min(1, Math.max(0, (t - 0.7) * 1.8)) : 0;
  g.save();
  if (id === "angle") {
    g.translate(190, 0);
    g.scale(0.52, 1);
    g.transform(1, 0.17, 0, 1, 0, -60);
  }
  if (id === "blur") g.filter = "blur(13px)";
  if (id === "shift" && t > 1.2 && t < 2) g.translate(56, 32);
  if (id === "nervous") g.translate(4 * Math.sin(t * 23), 0);
  oval(384, 474, 223, 102, "#43989f");
  box(343, 318, 82, 86, skin);
  oval(384, 189, 161, 182, "#302637");
  oval(384, 214, 145, 170, skin);
  for (const x of [323, 445]) {
    let h = 18 - 17 * blink;
    oval(x, 182, 32, h, "#fff3e4");
    oval(
      x + (id === "turn" ? 20 * pulse(2, 1) : 0),
      182,
      Math.min(14, h),
      Math.min(15, h),
      dark,
    );
    line(x - 30, 146, x, 132, x + 29, 145, "#493230", 8);
  }
  line(381, 194, 361, 239, 391, 233, "#b2745a", 6);
  let open =
    id === "gesture"
      ? pulse(1.6, 0.6)
      : id === "move"
        ? Math.abs(Math.sin(6 * t))
        : vol;
  oval(384, 289, 48, 4 + open * 35, "#672f38");
  line(
    326,
    289 - smile * 26,
    384,
    296 + smile * 24,
    442,
    289 - smile * 26,
    "#672f38",
    7,
  );
  if (id === "shadow" && t > 1 && t < 2) box(160, 110, 430, 130, "#0007");
  if (id === "blocked") box(244, 223, 280, 124, dark);
  if (id === "cover" && t > 1) box(236, 123, 298, 202, dark);
  g.restore();
}
export async function build(id) {
  let scene = id;
  if (["angle", "blur", "blocked"].includes(id)) id = "pt0";
  let sync = id === "sync",
    voice = /^(pt|en)\d/.test(id);
  let audio = null,
    d = sync ? 12 : 4,
    f = id === "sparse" ? 4 : sync ? 24 : 30;
  if (voice || sync) {
    audio = new AudioBuffer({
      numberOfChannels: 1,
      length: 48000 * d,
      sampleRate: 48000,
    });
    if (sync) audio.copyToChannel(sound("keys"), 0);
    else {
      let a = await new OfflineAudioContext(1, 1, 48000).decodeAudioData(
        await (
          await fetch(
            (id.startsWith("pt") ? "pt-br" : "en-us") + id[2] + ".wav",
          )
        ).arrayBuffer(),
      );
      audio.copyToChannel(a.getChannelData(0), 0, 24000);
    }
  }
  const output = new Output({
    format: new WebMOutputFormat(),
    target: new BufferTarget(),
  });
  const src = new CanvasSource(c, {
    codec: "vp9",
    bitrate: 1350000,
    keyFrameInterval: 1,
  });
  output.addVideoTrack(src, scene === "vfr" ? {} : { frameRate: f });
  let track;
  if (audio) {
    track = new AudioBufferSource({ codec: "opus", bitrate: 96000 });
    output.addAudioTrack(track);
  }
  await output.start();
  if (audio) await track.add(audio);
  for (let j = 0; j < d * f; j++) {
    let t = j / f,
      vol = 0;
    if (voice) {
      let a = audio.getChannelData(0);
      for (let i = j * 1600; i < (j + 1) * 1600; i++) vol += a[i] ** 2;
    }
    draw(id, t, Math.min(1, Math.sqrt(vol / 1600) * 7));
    if (scene === "vfr") {
      const pts = (i) => Math.floor(i / 3) * 0.1 + [0, 0.016, 0.074][i % 3];
      await src.add(pts(j), pts(j + 1) - pts(j));
    } else await src.add(t, 1 / f);
  }
  await output.finalize();
  const a = document.createElement("a");
  a.download = id + ".webm";
  a.href = URL.createObjectURL(new Blob([output.target.buffer]));
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}
