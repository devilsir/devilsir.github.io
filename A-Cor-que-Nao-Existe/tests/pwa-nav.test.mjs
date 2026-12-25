import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const read = (path) => fs.readFileSync(new URL(path, import.meta.url), 'utf8');
const origin = 'https://devilsir.github.io/';
const base = origin + 'A-Cor-que-Nao-Existe/';
const navCode = read('../../central-pwa-nav.js');

function events() {
  const handlers = new Map();
  return {
    addEventListener(type, handler) {
      if (!handlers.has(type)) handlers.set(type, new Set());
      handlers.get(type).add(handler);
    },
    removeEventListener(type, handler) { handlers.get(type)?.delete(handler); },
    fire(type, event) { for (const handler of [...(handlers.get(type) || [])]) handler(event); }
  };
}

function fixture(page, href, options = {}) {
  const { reduced = false, installed = true, launched = true } = options;
  const windowEvents = events(), document = events(), widget = events(), dialog = events(), root = events(), yes = events(), no = events();
  const url = new URL(page, base), destination = new URL(href, url).href;
  const timers = new Map(), moves = [];
  let nextId = 0;
  const loc = {
    get href() { return url.href; },
    set href(value) { this.assign(value); },
    get pathname() { return url.pathname; },
    get search() { return url.search; },
    assign(value) {
      moves.push({ to: new URL(value, url).href, warned: unload() });
    },
    replace(value) { this.assign(value); }
  };
  const anchor = Object.assign(events(), {
    href: destination, target: '_self',
    getAttribute(name) { return name === 'target' ? this.target : null; },
    hasAttribute() { return false; },
    closest() { return this; }
  });
  const event = (overrides = {}) => ({
    isTrusted: true, button: 0, target: anchor, currentTarget: anchor, defaultPrevented: false,
    preventDefault() { this.defaultPrevented = true; },
    stopPropagation() {},
    ...overrides
  });
  function unload() {
    const e = event();
    windowEvents.fire('beforeunload', e);
    return e.defaultPrevented;
  }
  const host = { id: '', style: {}, attachShadow: () => root };
  root.querySelector = (selector) => selector === '.widget' ? widget : dialog;
  dialog.querySelector = (selector) => selector === '.yes' ? yes : no;
  dialog.showModal = () => { dialog.open = true; };
  dialog.open = false;
  document.currentScript = { src: origin + 'central-pwa-nav.js?v=3' };
  document.querySelectorAll = () => [anchor];
  document.querySelector = (selector) => selector === 'a.volta' ? anchor : null;
  document.createElement = () => host;
  document.documentElement = { appendChild() {}, clientWidth: 390, clientHeight: 844 };
  const ctx = vm.createContext({
    URL, document, location: loc, navigator: { standalone: installed },
    matchMedia: () => ({ matches: installed }),
    sessionStorage: { getItem: (key) => key === 'devilsir.central.launch.v1' && launched ? '1' : null, setItem() {} },
    addEventListener: windowEvents.addEventListener, removeEventListener: windowEvents.removeEventListener,
    setTimeout(fn, delay) { const id = ++nextId; timers.set(id, { fn, delay }); return id; },
    clearTimeout(id) { timers.delete(id); },
    parado: () => reduced, reduzido: () => reduced, corpo: { classList: { add() {} } },
    $: () => anchor, console
  });
  ctx.window = ctx;
  ctx.top = ctx;
  vm.runInContext(navCode, ctx);
  return {
    ctx, moves, anchor, event, unload, windowEvents, widget, yes, dialog,
    fire(overrides = {}) {
      const e = event(overrides);
      windowEvents.fire('pointerdown', e);
      anchor.fire('click', e);
      windowEvents.fire('click', e);
      e.currentTarget = null;
      if (!e.defaultPrevented && !e.ctrlKey && !e.altKey && !e.metaKey && !e.shiftKey) loc.assign(anchor.href);
      return e;
    },
    flushNext() {
      const entry = [...timers].sort((a, b) => a[1].delay - b[1].delay)[0];
      assert.ok(entry, 'expected a deferred transition');
      timers.delete(entry[0]);
      entry[1].fn();
    }
  };
}

function route(name) {
  const source = read('../js/' + name + '.js');
  const patterns = {
    menu: /for \(const a of document\.querySelectorAll\('\.porta'\)\) a\.addEventListener\('click'[^\n]+/,
    app: /\$\('ir-prismas'\)\.addEventListener\('click', \(e\) => \{[\s\S]*?\n  \}\);/,
    prismas: /function sairPara\(u\)[^\n]+\n  for \(const l of document\.querySelectorAll\('\.volta'\)\)[^\n]+/,
    galeria: /document\.querySelector\('a\.volta'\)\.addEventListener\('click'[^\n]+/
  };
  const block = source.match(patterns[name]);
  assert.ok(block, 'transition handler must be covered: ' + name);
  return block[0];
}

const routes = [
  ['menu', 'index.html', 'atelie.html?entrar'],
  ['menu', 'index.html', 'prismas.html'],
  ['menu', 'index.html', 'galeria.html'],
  ['app', 'atelie.html', 'prismas.html'],
  ['prismas', 'prismas.html', 'index.html'],
  ['prismas', 'prismas.html', 'atelie.html'],
  ['galeria', 'galeria.html', 'index.html']
];

for (const [name, page, href] of routes) {
  test(name + ': animated route to ' + href + ' does not warn', () => {
    const f = fixture(page, href);
    vm.runInContext(route(name), f.ctx);
    const clicked = f.fire({ target: { closest: () => f.anchor } });
    assert.equal(clicked.defaultPrevented, true);
    assert.equal(f.moves.length, 0);
    assert.equal(f.unload(), true, 'close or reload during the fade still warns');
    f.flushNext();
    assert.deepEqual(f.moves, [{ to: new URL(href, base).href, warned: false }]);
  });
  test(name + ': reduced motion to ' + href + ' does not warn', () => {
    const f = fixture(page, href, { reduced: true });
    vm.runInContext(route(name), f.ctx);
    f.fire();
    assert.deepEqual(f.moves, [{ to: new URL(href, base).href, warned: false }]);
  });
}

test('a cancelled click without a navigation request keeps the warning', () => {
  const f = fixture('index.html', 'atelie.html');
  f.anchor.addEventListener('click', (e) => e.preventDefault());
  f.fire();
  assert.equal(f.moves.length, 0);
  assert.equal(f.unload(), true);
});

test('external programmatic navigation keeps the warning', () => {
  const f = fixture('index.html', 'atelie.html');
  f.windowEvents.fire('pointerdown', f.event());
  f.ctx.CentralPwaNav.navigate('https://example.org/');
  assert.deepEqual(f.moves, [{ to: 'https://example.org/', warned: true }]);
});

test('reload of the same address is not exempt', () => {
  const f = fixture('index.html', 'atelie.html');
  f.windowEvents.fire('pointerdown', f.event());
  f.ctx.CentralPwaNav.navigate(base + 'index.html');
  assert.deepEqual(f.moves, [{ to: base + 'index.html', warned: true }]);
});

test('explicit Central widget still confirms once', () => {
  const f = fixture('atelie.html', 'prismas.html');
  f.windowEvents.fire('pointerdown', f.event());
  f.widget.fire('click', f.event());
  assert.equal(f.dialog.open, true);
  f.yes.fire('click', f.event());
  assert.deepEqual(f.moves, [{ to: origin, warned: false }]);
});

test('normal browser does not receive the PWA exit guard', () => {
  const f = fixture('index.html', 'atelie.html', { installed: false, launched: false });
  vm.runInContext(route('menu'), f.ctx);
  f.fire();
  f.flushNext();
  assert.deepEqual(f.moves, [{ to: base + 'atelie.html', warned: false }]);
});

test('modifier clicks are not hijacked by the fade', () => {
  const f = fixture('index.html', 'atelie.html');
  vm.runInContext(route('menu'), f.ctx);
  assert.equal(f.fire({ ctrlKey: true }).defaultPrevented, false);
  assert.equal(f.moves.length, 0);
});
