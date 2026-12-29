// node final.mjs <cena> [W H spp fios] : traça uma vez e guarda cada grupo de luz já limpo.
import { render } from './tracador.mjs'; import { limpar } from './revelar.mjs';
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const onde = { casa: 'cena-casa.mjs', bairro: 'cena-bairro.mjs', lab: 'cena-lab.mjs', nucleo: 'cena-nucleo.mjs', estacao: 'cena-estacao.mjs', quarto: 'cena-quarto.mjs', lamp: 'cena-quarto.mjs', shoes: 'cena-quarto.mjs', rug: 'cena-quarto.mjs', key: 'cena-quarto.mjs', pillow: 'cena-quarto.mjs', plant: 'cena-quarto.mjs' }, G = { estacao: 2, quarto: 1, lamp: 1, shoes: 1, rug: 1, key: 1, pillow: 1, plant: 1 };
const [, , nome, W = 1200, H = 1000, spp = 90, fios = 3] = process.argv, d = import.meta.dirname, out = path.join(d, 'bruto'); fs.mkdirSync(out, { recursive: true });
const arq = onde[nome] || 'personagens.mjs', t = Date.now(), g = G[nome] || (onde[nome] ? 5 : 1);
const l = limpar(await render({ mod: pathToFileURL(path.join(d, arq)).href, name: nome, W: +W, H: +H, spp: +spp, G: g, threads: +fios }), 5);
const n = W * H, buf = Buffer.alloc(16 + n * 4 + g * n * 12); buf.writeUInt32LE(+W, 0); buf.writeUInt32LE(+H, 4); buf.writeUInt32LE(g, 8); Buffer.from(l.cov.buffer).copy(buf, 16); l.groups.forEach((a, i) => a && Buffer.from(a.buffer).copy(buf, 16 + n * 4 + i * n * 12));
fs.writeFileSync(path.join(out, nome + '.bin'), buf); console.log(nome, ((Date.now() - t) / 1000).toFixed(0) + 's');
export {};
