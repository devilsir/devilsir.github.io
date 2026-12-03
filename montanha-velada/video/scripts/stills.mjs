// Gera quadros de conferência: node scripts/stills.mjs 30 95 130 ... (segundos)
import path from 'path';
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition, openBrowser } from '@remotion/renderer';

// node scripts/stills.mjs [ParteII] 30 95 …
const args = process.argv.slice(2);
const id = isNaN(+args[0]) ? args.shift() : 'ParteI';
const secs = args.map(Number);
const dir = `check-${id}`;
const cwd = process.cwd();
const serveUrl = await bundle({
  entryPoint: path.join(cwd, 'src/index.ts'),
  publicDir: path.join(cwd, '..', 'audio'),
  webpackOverride: (config) => ({
    ...config,
    resolve: { ...config.resolve, alias: { ...(config.resolve?.alias ?? {}), [path.join(cwd, '..', 'js', 'sfx.js')]: path.join(cwd, 'src', 'engine', 'sfx-stub.js') } },
  }),
});
const browser = await openBrowser('chrome');
const composition = await selectComposition({ serveUrl, id, puppeteerInstance: browser });
for (const s of secs) {
  const frame = Math.round(s * 30);
  await renderStill({
    composition, serveUrl, frame, output: path.join(cwd, 'out', dir, `t${String(s).padStart(5, '0')}.jpg`),
    imageFormat: 'jpeg', jpegQuality: 70, scale: 0.5, puppeteerInstance: browser,
    onBrowserLog: (l) => { if (l.text.startsWith('[mv]')) console.log(l.text); },
  });
  console.log('ok', s);
}
await browser.close({ silent: true });
