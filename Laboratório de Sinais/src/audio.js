export function inspect(input, car, signal) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL("./audio-worker.js", import.meta.url), {
      type: "module",
    });
    function finish(fn, v) {
      signal.removeEventListener("abort", abort);
      worker.terminate();
      fn(v);
    }
    const abort = () => finish(reject, signal.reason);
    signal.addEventListener("abort", abort, { once: true });
    worker.onmessage = (e) => finish(resolve, e.data);
    worker.onerror = (e) => finish(reject, Error(e.message));
    worker.postMessage({ ...input, car }, [input.data.buffer]);
  });
}
export function compareHits(times, truth, tolerance = 0.065) {
  const left = [...truth],
    extra = [];
  for (const t of times) {
    let i = left.findIndex((v) => Math.abs(v - t) <= tolerance);
    if (i < 0) extra.push(t);
    else left.splice(i, 1);
  }
  return { correct: truth.length - left.length, missing: left, extra };
}
