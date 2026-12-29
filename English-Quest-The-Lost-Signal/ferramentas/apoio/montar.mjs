// node montar.mjs <cena...> : compõe os estados de luz e grava WebP pelo Chrome.
import fs from 'node:fs'; import path from 'node:path'; import { compor } from '../arte/revelar.mjs'; import { launch, serve, GAME } from './cdp.mjs';
const B = path.join(import.meta.dirname, '../arte/bruto'), TMP = path.join(import.meta.dirname, '../tmp'), OUT = path.join(GAME, 'assets/arte'); fs.mkdirSync(TMP, { recursive: true });
const u = 0.1, z = 0.015, est = [[1, u, z, z, z], [1, 1, u, z, z], [1, 1, 1, u, z], [1, 1, 1, 1, u], [1, 1, 1, 1, 1]]; // apagado não é preto: sobra um fio de luz
const R = { casa: { p: est, bg: '#4a2c38', exp: 1.12, amb: 0.82 }, bairro: { p: est, bg: '#253158', exp: 1.05, amb: 1.35 }, lab: { p: est, bg: '#173a42', exp: 1.08, amb: 1.25 }, nucleo: { p: est, bg: '#463252', exp: 1.0, amb: 1.1 }, estacao: { p: [[1, 1]], bg: '#292338', exp: 1.1, amb: 1.25 }, quarto: { p: [[1]], opaco: true, exp: 1.0 } };
const nomes = process.argv.slice(2), s = await serve(TMP), pg = await launch({ width: 400, height: 300 }); fs.writeFileSync(path.join(TMP, 'x.html'), '<canvas>'); await pg.goto(s.url + '/x.html');
for (const nome of nomes) {
  const b = fs.readFileSync(path.join(B, nome + '.bin')), W = b.readUInt32LE(0), H = b.readUInt32LE(4), G = b.readUInt32LE(8), n = W * H, ab = b.buffer.slice(b.byteOffset, b.byteOffset + b.length), cov = new Float32Array(ab, 16, n), groups = Array.from({ length: G }, (_, i) => new Float32Array(ab, 16 + n * 4 + i * n * 12, n * 3)), o = R[nome] || { p: [[1]], bg: '#3a3048', exp: 1, glow: 0.2 };
  if (nome === 'echo') for (let i = 0; i < n; i++) if (i % W < W * 0.06) cov[i] = 0; // a luz do estúdio aparecia na borda
  for (const [i, p] of o.p.entries()) {
    const px = compor({ groups, cov, W, H }, p.map((v, j) => (j ? v : v * (o.amb || 1))), { bg: o.bg || '#000000', exp: o.exp, glow: o.glow ?? 0.32, opaco: o.opaco, sat: 1.08, grain: 0.008 }); fs.writeFileSync(path.join(TMP, 'p.raw'), px);
    const b64 = await pg.eval(`(async()=>{const d=new Uint8ClampedArray(await (await fetch('/p.raw')).arrayBuffer()),c=document.createElement('canvas');c.width=${W};c.height=${H};c.getContext('2d').putImageData(new ImageData(d,${W},${H}),0,0);const b=await new Promise(r=>c.toBlob(r,'image/webp',${o.q || 0.86}));const u=new Uint8Array(await b.arrayBuffer());let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)})()`);
    const f = path.join(OUT, o.p.length > 1 ? `${nome}-${i}.webp` : `${nome}.webp`); fs.writeFileSync(f, Buffer.from(b64, 'base64')); console.log(path.basename(f), (fs.statSync(f).size / 1024).toFixed(0) + ' KB');
  }
}
await pg.close(); s.close();
