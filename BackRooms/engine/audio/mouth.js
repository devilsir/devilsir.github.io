// =============================================================================
// engine/audio/mouth.js — Lê uma voz tocando e diz o formato da boca.
// As vogais se distinguem pelas faixas de frequência em que a voz é forte:
//   "á" aberto (médios) · "i/e" esticado (médios-altos) · "o/u" redondo (só graves)
//   "s/f/ch" chiado: dentes quase juntos.
//   new MouthMeter(ctx, fonte)   .read() → { amp, open, wide, round } (0..1)
// A fonte só é ligada ao analisador; quem cuida do som continua o mesmo.
// =============================================================================
const FFT = 1024;
const BANDS = [
  // Hz de, até, peso (a voz perde força nos agudos)
  [140, 400, 0.6],
  [400, 1100, 1],
  [1100, 2000, 2.4],
  [2000, 3800, 5],
  [4200, 8500, 9],
];
const wave = new Float32Array(FFT);
const spec = new Float32Array(FFT / 2);
const clamp = (x) => Math.min(1, Math.max(0, x));

/** Boca fechada. */
export const SHUT = Object.freeze({ amp: 0, open: 0, wide: 0, round: 0 });

export class MouthMeter {
  constructor(ctx, source) {
    this.an = ctx.createAnalyser();
    this.an.fftSize = FFT;
    this.an.smoothingTimeConstant = 0.25;
    source.connect(this.an);
    this.hz = ctx.sampleRate / FFT;
    this.peak = 0.06; // volume típico desta fala (cada voz foi gravada num nível)
    this.out = { ...SHUT };
  }

  /** Volume simples (0..1). */
  amp() {
    this.an.getFloatTimeDomainData(wave);
    let s = 0;
    for (let i = 0; i < FFT; i++) s += wave[i] * wave[i];
    const rms = Math.sqrt(s / FFT);
    this.peak = Math.max(rms, this.peak * 0.997, 0.03);
    return clamp((rms / this.peak) * 1.15 - 0.08);
  }

  read() {
    const o = this.out;
    o.amp = this.amp();
    if (o.amp < 0.03) {
      o.open = o.wide = o.round = 0;
      return o;
    }
    this.an.getFloatFrequencyData(spec);
    const e = BANDS.map(([a, b, w]) => {
      let s = 0;
      for (let i = Math.floor(a / this.hz); i <= b / this.hz; i++) s += 10 ** (spec[i] / 10);
      return s * w;
    });
    const voiced = e[0] + e[1] + e[2] + e[3] + 1e-12;
    const hiss = e[4] / (voiced + e[4]);
    const k = Math.sqrt(o.amp);
    const loud = 1 - 0.75 * clamp((hiss - 0.35) * 2.5); // chiado: a boca quase não abre
    o.open = clamp(k * (0.25 + (0.95 * (e[1] + e[2])) / voiced)) * loud;
    o.wide = clamp(k * ((1.5 * (e[3] + e[2] * 0.4)) / voiced + hiss * 0.4));
    o.round = clamp((k * 1.35 * (e[0] * 0.8 + e[1] * 0.7 - e[2] * 1.1 - e[3] * 1.6)) / voiced);
    return o;
  }
}
