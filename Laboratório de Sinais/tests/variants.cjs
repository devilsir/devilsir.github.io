const { execFileSync } = require("node:child_process");
if(!process.env.REAL)throw Error("Defina REAL para uma pasta de teste exclusiva.");
const run = (...args) =>
  execFileSync(
    process.env.FFMPEG || "ffmpeg",
    ["-hide_banner", "-loglevel", "error", "-y", ...args],
    { cwd: process.env.REAL, windowsHide: true },
  );
const keyboard = (name, ...args) =>
  run("-ss", "8", "-i", "typing.webm", "-t", "8", ...args, name);
keyboard(
  "regular.mp4",
  "-vf",
  "scale=720:-2",
  "-c:v",
  "libx264",
  "-preset",
  "veryfast",
  "-c:a",
  "aac",
);
for (let [name, af] of Object.entries({
  quiet: "volume=-24dB",
  opposite: "pan=stereo|c0=c0|c1=-1*c0",
  muted: "volume=0",
  delay: "adelay=450:all=1",
  overload: "volume=56dB,aresample=osf=s16",
  clipping: "volume=30dB,aresample=osf=s16",
  noise: "aeval=val(0)+0.035*(2*random(0)-1):c=mono",
}))
  run(
    "-i",
    "regular.mp4",
    "-c:v",
    "copy",
    "-af",
    af,
    "-t",
    "8",
    "-c:a",
    "pcm_s16le",
    name + ".mov",
  );
run("-i", "regular.mp4", "-an", "-c:v", "copy", "no-track.mp4");
run(
  "-display_rotation",
  "90",
  "-i",
  "regular.mp4",
  "-c",
  "copy",
  "rotated.mp4",
);
for (const [name, vf] of Object.entries({
  dark: "eq=brightness=-0.35:contrast=0.7",
  blurred: "gblur=sigma=8",
  small: "scale=192:108",
  sparse: "fps=4",
  covered: "drawbox=x=0:y=0:w=300:h=90:color=black:t=fill",
  angle: "rotate=0.07",
  variable: "select='if(lt(t,2),not(mod(n,2)),not(mod(n,5)))'",
}))
  run(
    "-ss",
    "14",
    "-i",
    "talk.webm",
    "-t",
    "6",
    "-vf",
    vf,
    "-fps_mode",
    "vfr",
    "-preset",
    "veryfast",
    "-c:v",
    "libx264",
    "-c:a",
    "aac",
    name + ".mp4",
  );
