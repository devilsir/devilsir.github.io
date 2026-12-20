// A necessary energy check, never a classifier of speech or language.
export function assessSignal({data, rate, coverage = 1}) {
  const reject = (reason) => ({ok:false, reason});
  if (!Number.isFinite(rate) || rate < 1000 || !data || !Number.isFinite(coverage) || coverage < .98)
    return reject("Amostras ausentes ou incompletas.");
  const size = Math.round(rate * .02);
  if (data.length < rate * .12) return reject("Duração abaixo de 120 ms.");
  let best = 0, run = 0, peak = 0;
  for (let start = 0; start < data.length; start += size) {
    let mean = 0, m2 = 0;
    const length = Math.min(size, data.length - start);
    for (let j = 0; j < length; j++) {
      const x = data[start+j];
      if (!Number.isFinite(x)) return reject("Amostras inválidas.");
      const delta = x - mean;
      mean += delta / (j + 1);
      m2 += delta * (x - mean);
    }
    if (length < size) break;
    const power = m2 / size;
    peak = Math.max(peak, power);
    run = power > 10 ** -6.5 ? run + 1 : 0;
    best = Math.max(run, best);
  }
  return {ok:best >= 3, peakDb:peak ? 10 * Math.log10(peak) : null, activeMs:Math.round(best*size*1000/rate),
    reason:best >= 3 ? "Há energia sustentada. Ruído e música também podem atingir esse nível." :
      "Sinal insuficiente para transcrição. Pode haver silêncio ou som muito baixo."};
}
export function signalReport(input) {
  const result = assessSignal(input);
  const detail = result.activeMs === undefined ? "" :
    " Maior sequência acima de −65 dBFS em janelas de 20 ms sem componente contínua: " +
    result.activeMs + " ms. " + (result.peakDb === null ? "Sem variação detectável." :
    "Maior RMS: " + result.peakDb.toFixed(1).replace(".", ",") + " dBFS.");
  return {ok:result.ok, text:result.reason + detail + (input.cancellation ? " Usado o primeiro canal por cancelamento na mistura." : "")};
}
