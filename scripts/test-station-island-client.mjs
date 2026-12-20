import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mountIsland } from '../src/redesign/islandClient.js';

const element = (children = {}) => Object.assign(new EventTarget(), {
  querySelector: key => children[key] ?? null,
  querySelectorAll: key => children[key] ?? [],
  classList: { add() {}, toggle() {} },
});

function mount(t, url, root, globals = {}) {
  const location = new URL(url, 'https://example.org');
  const alternate = new URL('/en' + location.pathname, location);
  const history = { state: { index: 1 }, writes: 0, replaceState(state, title, path) {
    assert.equal(state, this.state);
    this.writes++;
    location.href = new URL(path, location).href;
  } };
  const document = element({ '.is-languages a': [alternate] });
  document.documentElement = { lang: 'en' };
  const window = new EventTarget();
  const environment = { document, window, location, history, ...globals };
  for (const [key, value] of Object.entries(environment)) {
    const original = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { configurable: true, value });
    t.after(() => {
      if (original) Object.defineProperty(globalThis, key, original);
      else delete globalThis[key];
    });
  }
  t.after(mountIsland(root));
  return { location, history, alternate, window };
}

function library(t, hash) {
  const input = element(), select = element(), next = element(), output = element();
  const pager = element({ '[data-prev]': element(), '[data-next]': next, output });
  const cards = ['Cat', 'Miner', 'Trail', 'Angler'].map(name => Object.assign(element(), {
    dataset: { keywords: name, platforms: 'web' },
  }));
  const shelf = element({ input, select, '[data-game-slug]': cards, '.is-pager': pager, '.is-empty': element() });
  let size = 2;
  const ui = mount(t, '/games/?cursor=abc' + hash, element({ '[data-library]': shelf }), {
    getComputedStyle: () => ({ getPropertyValue: () => String(size) }),
  });
  return { ...ui, input, select, next, output, resize(n) { size = n; ui.window.dispatchEvent(new Event('resize')); } };
}

test('ordinary fragments survive initial draw and repeated resizing, then yield to clean library state', t => {
  const ui = library(t, '#station-main');
  for (let i = 0; i < 200; i++) ui.resize(i % 2 ? 2 : 3);
  assert.equal(ui.location.hash, '#station-main');
  assert.equal(ui.alternate.hash, '');
  assert.equal(ui.history.writes, 0);
  ui.next.dispatchEvent(new Event('click'));
  assert.equal(ui.location.search, '?cursor=abc');
  assert.equal(ui.location.hash, '#page=2');
  assert.equal(ui.alternate.hash, '#page=2');
  for (let i = 0; i < 200; i++) ui.resize(2);
  assert.equal(ui.history.writes, 1);
  ui.resize(4);
  assert.equal(ui.output.textContent, '1 / 1');
  assert.equal(ui.location.hash, '');
  assert.equal(ui.alternate.hash, '');
  assert.equal(ui.history.writes, 2);
});

test('library restores only its own fields and redraws even if history is rate limited', t => {
  const ui = library(t, '#station-work=&game=cat&unknown=1&q=Cat&platform=web');
  assert.equal(ui.input.value, 'Cat');
  assert.equal(ui.select.value, 'web');
  assert.equal(ui.location.hash, '#q=Cat&platform=web');
  const replace = ui.history.replaceState;
  ui.history.replaceState = () => { throw new DOMException('limited', 'SecurityError'); };
  ui.input.value = '';
  ui.input.dispatchEvent(new Event('input'));
  assert.equal(ui.output.textContent, '1 / 2');
  assert.equal(ui.alternate.hash, '#platform=web');
  ui.history.replaceState = replace;
  ui.next.dispatchEvent(new Event('click'));
  assert.equal(ui.location.hash, '#page=2&platform=web');
});

test('map selections never forward a legacy anchor or rewrite an unchanged selection', t => {
  const pin = Object.assign(element(), { dataset: { pin: 'cat-life-game' }, setAttribute() {} });
  const ui = mount(t, '/#station-work', element({ '[data-pin]': [pin] }));
  assert.equal(ui.location.hash, '#station-work');
  pin.dispatchEvent(new Event('click'));
  pin.dispatchEvent(new Event('click'));
  assert.equal(ui.location.hash, '#game=cat-life-game');
  assert.equal(ui.alternate.hash, '#game=cat-life-game');
  assert.equal(ui.history.writes, 1);
});

test('native sharing uses the downloadable card basename, including the edition', async t => {
  const open = element(), device = element();
  const img = { src: 'https://example.org/share/en/cat-life-game-mac.jpg?v=2' };
  const box = Object.assign(element({ img, input: element(), output: element(), '[data-device-share]': device }), {
    dataset: { title: 'Cat Diary', url: 'https://example.org/games/cat-life-game/mac/' }, showModal() {},
  });
  let shared;
  mount(t, '/games/cat-life-game/mac/', element({ '[data-share-box]': box, '[data-share-open]': open }), {
    fetch: async () => new Response('card', { headers: { 'Content-Type': 'image/jpeg' } }),
    navigator: { canShare: () => true, share: data => { shared = data; } },
  });
  open.dispatchEvent(new Event('click'));
  await new Promise(resolve => setImmediate(resolve));
  device.dispatchEvent(new Event('click'));
  assert.equal(shared.files[0].name, 'cat-life-game-mac.jpg');
});
