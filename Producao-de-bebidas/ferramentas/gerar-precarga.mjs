// Lista os módulos que o navegador deve pedir de uma vez, em vez de descobrir um nível de imports por vez.
// Uso: npm run precarga            → regrava o bloco de index.html e src/app/precarga.js
//      npm run precarga -- --conferir → só avisa se algo mudou (saída 1)
// Lista desatualizada não quebra nada: o que faltar é baixado do jeito comum.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ESTATICO = /(?:^|[\n;])\s*(?:import|export)\s*(?:[\w*{}\s,$]+?\s*from\s*)?['"](\.[^'"]+)['"]/g;

/** Tudo o que estes arquivos importam de forma estática, na ordem dos níveis. */
function grafo(...entradas) {
  const vistos = new Set(), fila = entradas.map((e) => path.join(raiz, e));
  while (fila.length) {
    const arq = fila.shift();
    if (vistos.has(arq)) continue;
    vistos.add(arq);
    for (const [, alvo] of fs.readFileSync(arq, 'utf8').matchAll(ESTATICO)) fila.push(path.join(path.dirname(arq), alvo));
  }
  return [...vistos].map((a) => path.relative(raiz, a).replaceAll('\\', '/'));
}

const abertura = grafo('src/main.js', 'src/render/cena_abertura.js');
// O que a vinícola usa: campus, laboratório, a rota do vinho e as coleções que a oficina importa sob demanda.
const jogo = grafo('src/estacoes/mercado_vinicola.js', 'src/estacoes/laboratorio.js', 'src/estacoes/padrao.js', 'src/rotas/vinho.js', 'src/rotas/demos_estados.js',
  'src/estacoes/oficina_maquinas_alimentos.js', 'src/estacoes/oficina_maquinas_conservas.js').filter((m) => !abertura.includes(m));
const folhas = [...fs.readFileSync(path.join(raiz, 'css/app.css'), 'utf8').matchAll(/@import\s+'\.\/([^']+)'/g)].map((m) => `css/${m[1]}`);

const INICIO = '  <!-- precarga: gerado por npm run precarga -->', FIM = '  <!-- /precarga -->';
const indice = path.join(raiz, 'index.html'), html = fs.readFileSync(indice, 'utf8').replaceAll('\r\n', '\n');
const a = html.indexOf(INICIO), b = html.indexOf(FIM);
if (a < 0 || b < a) { console.error('index.html não tem o bloco de precarga.'); process.exit(1); }
const bloco = [INICIO, ...folhas.map((f) => `  <link rel="preload" as="style" href="${f}" />`), ...abertura.map((m) => `  <link rel="modulepreload" href="${m}" />`), ''].join('\n');
const novoHtml = html.slice(0, a) + bloco + html.slice(b);

const destino = path.join(raiz, 'src/app/precarga.js');
const novoJs = `// Gerado por \`npm run precarga\`; não edite à mão.
// Módulos da vinícola. Depois que a abertura aparece, o navegador os baixa com calma, sem executar nada.
const JOGO = [
${jogo.map((m) => `  '${m}',`).join('\n')}
];

let pedido = false;
/** Baixa os módulos da vinícola quando a página fica ociosa. Quem pediu economia de dados fica de fora. */
export function adiantarJogo() {
  if (pedido || navigator.connection?.saveData) return;
  pedido = true;
  const ocioso = globalThis.requestIdleCallback ?? ((fn) => setTimeout(fn, 1200));
  ocioso(() => {
    const base = new URL('../../', import.meta.url), links = document.createDocumentFragment();
    for (const m of JOGO) links.append(Object.assign(document.createElement('link'), { rel: 'modulepreload', href: new URL(m, base).href }));
    document.head.append(links);
  }, { timeout: 4000 });
}
`;
const atualJs = fs.existsSync(destino) ? fs.readFileSync(destino, 'utf8').replaceAll('\r\n', '\n') : '';
const mudou = [novoHtml !== html && 'index.html', novoJs !== atualJs && 'src/app/precarga.js'].filter(Boolean);
if (process.argv.includes('--conferir')) {
  console.log(mudou.length ? `Desatualizado: ${mudou.join(', ')}. Rode npm run precarga.` : 'Precarga em dia.');
  process.exit(mudou.length ? 1 : 0);
}
const crlf = (t) => t.replaceAll('\n', '\r\n');
if (novoHtml !== html) fs.writeFileSync(indice, crlf(novoHtml));
if (novoJs !== atualJs) fs.writeFileSync(destino, crlf(novoJs));
console.log(`Abertura: ${abertura.length} módulos. Vinícola: ${jogo.length} módulos. ${mudou.length ? 'Atualizado: ' + mudou.join(', ') : 'Nada mudou'}.`);
