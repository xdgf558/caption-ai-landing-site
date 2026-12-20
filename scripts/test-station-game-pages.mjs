import assert from 'node:assert/strict';
import { test } from 'node:test';
import { handleStationGamePage, stationGameRoute } from '../src/redesign/gamePages.js';
import { renderGamePage } from '../src/redesign/gameRender.js';
import { islandItems } from '../src/redesign/island.js';
const locales = [['', 'zh-Hant'], ['/en', 'en']];
test('gameplay category is independent of the platform and distribution method', () => {
  const games = [{slug:'reed-hat-angler'}, {slug:'new-game', category:'online'}];
  for (const [category, expected] of [['online','new-game'], ['single-player','reed-hat-angler']]) {
    assert.equal(stationGameRoute('/games/' + category + '/').category, category);
    assert.deepEqual(islandItems(games, 'en', category).map(g => g.slug), [expected]);
  }
});
for (const [prefix, locale] of locales) test(`${locale}: canonical catalog, safe detail and reserved runtime`, async () => {
  assert.equal(stationGameRoute(prefix + '/games/').locale, locale);
  assert.equal(stationGameRoute(prefix + '/games/cat-life-game/').kind, 'detail');
  for (const path of ['/games/cat-life', '/games/cat-life/', '/games/cat-life/src/js/main.js', prefix + '/games/cat-life/']) assert.equal(stationGameRoute(path), null);
  const env = { STATION_GAME_PAGES_ENABLED: 'true', STATION_CONTENT_PUBLIC_ENABLED: 'true', get MUSIC_DB() { throw new Error('Runtime must bypass DB'); } };
  assert.equal(await handleStationGamePage(new Request('https://wwwstationcat.org/games/cat-life/'), env), null);
});
for (const flags of [{}, { STATION_GAME_PAGES_ENABLED: 'true' }, { STATION_CONTENT_PUBLIC_ENABLED: 'true' }, { STATION_GAME_PAGES_ENABLED: 'true', STATION_CONTENT_PUBLIC_ENABLED: 'false' }]) test(`closed page ownership before method, query and binding: ${JSON.stringify(flags)}`, async () => {
  const env = { ...flags, get MUSIC_DB() { throw new Error('Unexpected DB read'); }, get ASSETS() { throw new Error('Unexpected asset read'); } };
  for (const [prefix] of locales) for (const method of ['GET', 'HEAD', 'POST']) for (const path of ['/games/', '/games/cat-life-game/', '/games/unknown/']) assert.equal(await handleStationGamePage(new Request('https://wwwstationcat.org' + prefix + path + '?cursor=!&cursor=!', { method }), env), null);
});
test('internal shells are never directly published and unknown descendants remain with existing handler', async () => {
  assert.equal((await handleStationGamePage(new Request('https://wwwstationcat.org/games/site-shell/en/'), {})).status, 404);
  assert.equal(await handleStationGamePage(new Request('https://wwwstationcat.org/games/old/deeper/'), { STATION_GAME_PAGES_ENABLED: true, STATION_CONTENT_PUBLIC_ENABLED: true }), null);
});
test('rendered DTO is escaped, has no unconfirmed continue button and unregistered launch paths cannot navigate', () => {
  const game = { title: '<script>unsafe</script>', summary: 'daily', href: '/games/example/', screenshots: [], supportedDevices: ['desktop', 'Tablet browser'], launchPath: '/games/arbitrary/' };
  const html = renderGamePage({ mode: 'detail', locale: 'en', game });
  assert.ok(html.includes('Tablet browser')); assert.ok(html.includes('Game screenshots are not available yet.'));
  assert.ok(html.includes('&lt;script&gt;')); assert.ok(!html.includes('<script>unsafe')); assert.ok(!html.includes('data-sc-game-launch'));
  game.launchPath = '/games/cat-life/'; const registered = renderGamePage({ mode: 'detail', locale: 'en', game });
  assert.match(registered, /data-sc-game-launch hidden/); assert.ok(!registered.includes('Continue game'));
});
for (const [, locale] of locales) test(`${locale}: cat-life-game retires browser launch and exposes iOS App Store + Mac App Store + WeChat Mini Game`, () => {
  const game = { slug: 'cat-life-game', title: 'Cat Life Diary', summary: 'daily', href: '/games/cat-life-game/', screenshots: [], supportedDevices: ['desktop', 'mobile'], launchPath: '/games/cat-life/' };
  const macStore = 'href="https://apps.apple.com/app/id6834426813"';
  const iosStore = 'href="https://apps.apple.com/app/id6830428076"';
  const expectedTitle = locale === 'zh-Hant' ? '養貓日記本 · 小橘與雪球' : 'Cat Diary · Marmalade';
  for (const mode of ['catalog', 'detail']) {
    const render = item => renderGamePage({ mode, locale, game: item, items: [item] });
    const html = render(game);
    assert.ok(html.includes(expectedTitle));
    assert.ok(html.includes(iosStore));
    assert.ok(!html.includes('https://testflight.apple.com/join/UV4nkZnA'));
    assert.ok(html.includes(macStore));
    assert.doesNotMatch(html, /TestFlight|Mac beta|Mac 測試|macos-testflight/i);
    assert.ok(html.includes('data-platform="macos"'));
    assert.ok(html.includes('data-platform="wechat"'));
    assert.ok(html.includes('/images/games/island/cat.webp'));
    assert.ok(!html.includes('/images/games/cat-life-mac/'));
    if (mode === 'detail') {
      assert.ok(html.includes('href="' + (locale === 'en' ? '/en' : '') + '/games/cat-life-game/mac/"'));
      assert.ok(html.includes('/images/games/cat-life-art/key-art.webp'));
      for (const feature of ['care', 'home', 'work', 'town']) assert.ok(html.includes(`/images/games/cat-life-art/feature-${feature}.webp`));
      assert.ok(html.includes('aria-labelledby="sc-game-features-title"'));
      assert.ok(html.includes('data-channel-id="ios-appstore"'));
      assert.ok(html.includes('data-channel-id="macos-appstore"'));
      assert.ok(html.includes('data-channel-id="wechat-minigame"'));
      assert.ok(html.includes('/images/games/cat-life-art/wechat-qr.jpg'));
      assert.ok(html.includes('养猫日记本'));
      assert.ok(html.includes('/images/games/cat-life-art/street.webp'));
    }
    assert.ok(!html.includes('data-sc-game-launch'));
    assert.ok(!html.includes('data-sc-game-entry'));
    assert.ok(!render({ ...game, slug: 'another-game' }).includes(macStore));
    assert.ok(!render({ ...game, slug: 'another-game' }).includes(iosStore));
    assert.ok(!renderGamePage({ mode, locale, game, items: [game], error: true }).includes(macStore));
    assert.ok(!renderGamePage({ mode, locale, game, items: [game], error: true }).includes(iosStore));
  }
});
test('catalog scales to multiple cat games across WeChat Mini Game and Steam channels', () => {
  const catLife = { slug: 'cat-life-game', title: 'Cat Life Diary', summary: 'daily', href: '/games/cat-life-game/', screenshots: [] };
  const futureGame = {
    slug: 'cat-cafe-puzzle', title: 'Cat Cafe Puzzle', summary: 'cozy', href: '/games/cat-cafe-puzzle/', screenshots: [],
    channels: [
      { id: 'wechat-mini', platform: 'wechat', status: 'live', href: 'https://example.com/wechat', title: 'WeChat Mini Game' },
      { id: 'steam-store', platform: 'steam', status: 'coming', title: 'Steam' },
    ],
  };
  const singleHtml = renderGamePage({ mode: 'catalog', locale: 'en', items: [catLife] });
  assert.equal(singleHtml.match(/class="is-card"/g).length, 1);
  assert.ok(singleHtml.includes('data-library'));
  const multiHtml = renderGamePage({ mode: 'catalog', locale: 'en', items: [catLife, futureGame] });
  assert.equal(multiHtml.match(/class="is-card"/g).length, 2);
  assert.ok(multiHtml.includes('data-next'));
  assert.ok(multiHtml.includes('data-game-slug="cat-cafe-puzzle"'));
  assert.ok(multiHtml.includes('data-platform="wechat"'));
  assert.ok(!multiHtml.includes('value="steam"'), 'unreleased channels stay out of filters');
  const detailHtml = renderGamePage({ mode: 'detail', locale: 'en', game: futureGame });
  assert.ok(detailHtml.includes('href="https://example.com/wechat"'));
  assert.ok(detailHtml.includes('Coming soon'));
});
for (const [, locale] of locales) test(`${locale}: starfall-miner and starfall-trail render dedicated channels, QR codes and copy without cat-diary notices`, () => {
  const miner = { slug: 'starfall-miner', title: 'Starfall Miner', summary: 'mine', href: (locale === 'en' ? '/en' : '') + '/games/starfall-miner/', screenshots: [] };
  const trail = { slug: 'starfall-trail', title: 'Starfall Trail', summary: 'tank', href: (locale === 'en' ? '/en' : '') + '/games/starfall-trail/', screenshots: [] };
  const minerHtml = renderGamePage({ mode: 'detail', locale, game: miner });
  assert.ok(minerHtml.includes('https://www.crazygames.com/game/starfall-miner-huf?bypassCache=ks29r'));
  assert.ok(minerHtml.includes('/images/games/starfall-miner/crazygames-qr.svg'));
  assert.ok(minerHtml.includes('/images/games/starfall-miner/key-art.webp'));
  assert.ok(minerHtml.includes('星陨矿主'));
  assert.ok(minerHtml.includes('data-channel-id="crazygames-web"'));
  assert.ok(minerHtml.includes('data-channel-id="wechat-minigame"'));
  assert.ok(minerHtml.includes('sc-game-search-box'));
  assert.ok(!minerHtml.includes('/images/games/cat-life-art/wechat-qr.jpg'));
  assert.ok(!minerHtml.includes('網頁版已停止公開入口'));
  assert.ok(!minerHtml.includes('Browser version unlisted'));

  const trailHtml = renderGamePage({ mode: 'detail', locale, game: trail });
  assert.ok(trailHtml.includes('https://www.taptap.cn/app/1141281'));
  assert.ok(trailHtml.includes('/images/games/starfall-trail/taptap-qr.svg'));
  assert.ok(trailHtml.includes('/images/games/starfall-trail/key-art.webp'));
  assert.ok(trailHtml.includes('data-channel-id="taptap-store"'));
  assert.ok(trailHtml.includes('sc-game-feature-icon-well'));
  assert.ok(!trailHtml.includes('網頁版已停止公開入口'));
  assert.ok(!trailHtml.includes('Browser version unlisted'));

  const angler = { slug: 'reed-hat-angler', title: 'Reed Hat Angler', summary: 'fish', href: (locale === 'en' ? '/en' : '') + '/games/reed-hat-angler/', screenshots: [] };
  const anglerHtml = renderGamePage({ mode: 'detail', locale, game: angler });
  assert.ok(anglerHtml.includes('https://play.taptap.com/g/nqy8c5-wei-mao-yu-pu'));
  assert.ok(anglerHtml.includes('/images/games/reed-hat-angler/taptap-play-qr.svg'));
  assert.ok(anglerHtml.includes('/images/games/reed-hat-angler/key-art.webp'));
  assert.ok(anglerHtml.includes('data-channel-id="taptap-play"'));
  assert.ok(!anglerHtml.includes('網頁版已停止公開入口'));
  assert.ok(!anglerHtml.includes('Browser version unlisted'));

  const coin = { slug: 'antique-coin-match', title: 'Antique Coin Match', summary: 'coin', href: (locale === 'en' ? '/en' : '') + '/games/antique-coin-match/', screenshots: [] };
  const coinHtml = renderGamePage({ mode: 'detail', locale, game: coin });
  assert.ok(coinHtml.includes('https://www.taptap.cn/app/1138130'));
  assert.ok(coinHtml.includes('/images/games/antique-coin-match/taptap-qr.svg'));
  assert.ok(coinHtml.includes('/images/games/antique-coin-match/card-art.webp'));
  assert.ok(coinHtml.includes('data-channel-id="taptap-store"'));
  assert.ok(!coinHtml.includes('網頁版已停止公開入口'));
  assert.ok(!coinHtml.includes('Browser version unlisted'));
});
