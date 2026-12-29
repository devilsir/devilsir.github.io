const buffers = new Map();
globalThis.atlasBin = (id = 'corpo') => {
  if (!/^[\w.-]+$/.test(id)) return Promise.reject(new Error('Recurso inválido'));
  if (!buffers.has(id)) buffers.set(id, (async () => {
    const response = await fetch(new URL('../assets/atlas/' + encodeURIComponent(id) + '.gz', import.meta.url));
    if (!response.ok) throw new Error('Recurso ' + id + ': ' + response.status);
    const raw = new Uint8Array(await response.arrayBuffer());
    if (raw[0] !== 31 || raw[1] !== 139) return raw.buffer;
    const stream = new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'));
    return new Response(stream).arrayBuffer();
  })().catch(error => { buffers.delete(id); throw error; }));
  return buffers.get(id);
};
import('./reproducao.js').catch(error => {
  document.getElementById('load').textContent = 'Não foi possível iniciar o atlas. Use um navegador atualizado com WebGL 2.';
  console.error(error);
});
