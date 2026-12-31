import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mountIsland } from '../src/redesign/islandClient.js';
import { syncWebStats } from '../src/redesign/webStats.js';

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

test('public analytics waits for consent, counts once and expires host and domain cookies on withdrawal', t => {
  const controls = Object.fromEntries(['yes', 'no', 'change', 'question', 'saved'].map(k => ['[data-' + k + ']', element()]));
  const panel = Object.assign(element(controls), { dataset: { scWebStats: '/games/' }, toggleAttribute() {} });
  const cookies = [], scripts = [], storage = new Map();
  const document = Object.assign(element({ '[data-sc-web-stats]': panel }), {
    documentElement: { lang: 'en' }, head: { append: node => scripts.push(node) },
    createElement: () => ({}), referrer: 'https://www.google.com/search?q=private'
  });
  Object.defineProperty(document, 'cookie', { set: value => cookies.push(value) });
  const { window } = mount(t, 'https://wwwstationcat.org/games/?src=test#q=private', element(), {
    document, sessionStorage: { getItem: () => null }, navigator: {},
    localStorage: { getItem: k => storage.get(k), setItem: (k, v) => storage.set(k, v) }
  });
  syncWebStats();
  assert.equal(scripts.length, 0);
  controls['[data-yes]'].onclick();
  syncWebStats();
  assert.equal(scripts.length, 1);
  assert.deepEqual(window.dataLayer.map(args => args[0]), ['set', 'consent', 'js', 'config', 'event']);
  assert.equal(window.dataLayer[0][1].send_page_view, false);
  assert.equal(window.dataLayer[0][1].page_referrer, 'https://www.google.com/');
  assert.equal(window.dataLayer[0][1].page_location, 'https://wwwstationcat.org/games/');
  const views = window.dataLayer.filter(args => args[1] === 'page_view');
  assert.equal(views.length, 1);
  assert.equal(views[0][2].page_location, 'https://wwwstationcat.org/games/');
  assert.equal(views[0][2].page_referrer, 'https://www.google.com/');
  controls['[data-change]'].onclick();
  assert.equal(window['ga-disable-' + views[0][2].send_to], true);
  for (const name of ['_ga', '_ga_' + views[0][2].send_to.slice(2)]) {
    const expired = name + '=; Max-Age=0; Path=/; Secure';
    assert.ok(cookies.includes(expired));
    assert.ok(cookies.includes(expired + '; Domain=wwwstationcat.org'));
  }
});

function library(t, hash) {
  const input = element(), select = element(), next = element(), output = element();
  const pager = element({ '[data-prev]': element(), '[data-next]': next, output });
  const cards = ['Cat', 'Miner', 'Trail', 'Angler'].map(name => Object.assign(element(), {
    dataset: { keywords: name, platforms: 'web', gameGenre: ['Cat', 'Angler'].includes(name) ? 'casual' : 'action' },
  }));
  const genres = ['all', 'casual', 'action'].map(genre => Object.assign(element({ '[data-count]': element() }), {
    dataset: { genre }, setAttribute(key, value) { this[key] = value; },
  }));
  const clear = element();
  input.focus = () => {};
  const shelf = element({ input, select, '[data-game-slug]': cards, '.is-pager': pager, '.is-empty': element(),
    '[data-genre]': genres, '[data-clear]': clear });
  let size = 2;
  const ui = mount(t, '/games/?cursor=abc' + hash, element({ '[data-library]': shelf }), {
    getComputedStyle: () => ({ getPropertyValue: () => String(size) }),
  });
  return { ...ui, input, select, next, output, cards, genres, clear, resize(n) { size = n; ui.window.dispatchEvent(new Event('resize')); } };
}

test('genre combines with search and platform, resets pagination and survives a language change', t => {
  const ui = library(t, '#page=2&genre=unknown');
  const visible = () => ui.cards.filter(card => !card.hidden).map(card => card.dataset.keywords);
  assert.equal(ui.location.hash, '#page=2');
  ui.genres[2].dispatchEvent(new Event('click'));
  assert.deepEqual(visible(), ['Miner', 'Trail']);
  assert.equal(ui.genres[2]['aria-pressed'], 'true');
  assert.equal(ui.alternate.hash, '#genre=action');
  ui.input.value = 'Miner';
  ui.input.dispatchEvent(new Event('input'));
  ui.select.value = 'web';
  ui.select.dispatchEvent(new Event('change'));
  assert.deepEqual(visible(), ['Miner']);
  assert.equal(ui.alternate.hash, '#q=Miner&platform=web&genre=action');
  assert.equal(ui.genres[1].querySelector('[data-count]').textContent, '0');
  ui.genres[1].dispatchEvent(new Event('click'));
  assert.deepEqual(visible(), []);
  ui.clear.dispatchEvent(new Event('click'));
  assert.equal(ui.location.hash, '');
  assert.equal(ui.genres[0]['aria-pressed'], 'true');
  assert.deepEqual(visible(), ['Cat', 'Miner']);
});
test('a shared genre link goes directly to the selected games', t => {
  const ui = library(t, '#genre=casual&unknown=1');
  assert.equal(ui.location.hash, '#genre=casual');
  assert.deepEqual(ui.cards.map(card => card.hidden), [false, true, true, false]);
});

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
