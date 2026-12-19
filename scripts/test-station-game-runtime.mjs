import assert from 'node:assert/strict';
import { test, before, after } from 'node:test';
import { createStationMusicRuntime } from './helpers/station-music-runtime.mjs';
let runtime, ip = 1;
before(async () => { runtime = await createStationMusicRuntime({ gameCases: true }); });
after(async () => { await runtime?.close(); });
const get = (path, options = {}) => runtime.mf.dispatchFetch('http://127.0.0.1' + path, { redirect: 'manual', headers: { 'CF-Connecting-IP': '192.0.2.' + ip++ }, ...options });
for (const [prefix, locale] of [['', 'zh-Hant'], ['/en', 'en']]) test(`${locale}: actual Worker/D1/R2 renders catalog, intro, language links and original runtime`, async () => {
  const catalog = await get('/fixture-pages-on' + prefix + '/games/'); assert.equal(catalog.status, 200); const html = await catalog.text();
  assert.match(html, new RegExp('lang="' + locale + '"')); assert.ok(html.includes('data-sc-game-page')); assert.ok(html.includes(prefix + '/games/cat-life-game/'));
  assert.ok(html.includes('href="https://apps.apple.com/app/id6834426813"'));
  assert.ok(html.includes('href="https://apps.apple.com/app/id6830428076"'));
  assert.ok(html.includes(prefix + '/games/reed-hat-angler/'));
  assert.ok(html.includes(prefix + '/games/antique-coin-match/'));
  assert.ok(html.includes(prefix + '/games/starfall-miner/'));
  assert.ok(html.includes(prefix + '/games/starfall-trail/'));
  assert.ok(html.includes('https://play.taptap.com/g/nqy8c5-wei-mao-yu-pu'));
  assert.ok(html.includes('https://www.taptap.cn/app/1138130'));
  assert.ok(html.includes('https://www.crazygames.com/game/starfall-miner-huf?bypassCache=ks29r'));
  assert.ok(html.includes('https://www.taptap.cn/app/1141281'));
  assert.equal(catalog.headers.get('X-Robots-Tag'), 'noindex, nofollow'); assert.equal(catalog.headers.get('Cache-Control'), 'private, no-store');
  const anglerDetail = await get('/fixture-pages-on' + prefix + '/games/reed-hat-angler/'); assert.equal(anglerDetail.status, 200); const anglerBody = await anglerDetail.text();
  assert.ok(anglerBody.includes('https://play.taptap.com/g/nqy8c5-wei-mao-yu-pu'));
  assert.ok(anglerBody.includes('/images/games/reed-hat-angler/taptap-play-qr.svg'));
  for (const lang of ['', '/en']) assert.ok(anglerBody.includes('href="' + lang + '/games/reed-hat-angler/"'));
  const coinDetail = await get('/fixture-pages-on' + prefix + '/games/antique-coin-match/'); assert.equal(coinDetail.status, 200); const coinBody = await coinDetail.text();
  assert.ok(coinBody.includes('https://www.taptap.cn/app/1138130'));
  assert.ok(coinBody.includes('/images/games/antique-coin-match/taptap-qr.svg'));
  for (const lang of ['', '/en']) assert.ok(coinBody.includes('href="' + lang + '/games/antique-coin-match/"'));
  const minerDetail = await get('/fixture-pages-on' + prefix + '/games/starfall-miner/'); assert.equal(minerDetail.status, 200); const minerBody = await minerDetail.text();
  assert.ok(minerBody.includes('https://www.crazygames.com/game/starfall-miner-huf?bypassCache=ks29r'));
  assert.ok(minerBody.includes('/images/games/starfall-miner/crazygames-qr.svg'));
  assert.ok(minerBody.includes('星陨矿主'));
  for (const lang of ['', '/en']) assert.ok(minerBody.includes('href="' + lang + '/games/starfall-miner/"'));
  const trailDetail = await get('/fixture-pages-on' + prefix + '/games/starfall-trail/'); assert.equal(trailDetail.status, 200); const trailBody = await trailDetail.text();
  assert.ok(trailBody.includes('https://www.taptap.cn/app/1141281'));
  assert.ok(trailBody.includes('/images/games/starfall-trail/taptap-qr.svg'));
  for (const lang of ['', '/en']) assert.ok(trailBody.includes('href="' + lang + '/games/starfall-trail/"'));
  const detail = await get('/fixture-pages-on' + prefix + '/games/cat-life-game/'); assert.equal(detail.status, 200); const body = await detail.text();
  assert.ok(!body.includes('data-sc-game-launch')); assert.ok(!body.includes('data-sc-game-entry'));
  assert.ok(body.includes('http://127.0.0.1' + prefix + '/games/cat-life-game/'));
  assert.ok(body.includes('href="https://apps.apple.com/app/id6834426813"'));
  assert.ok(body.includes('data-channel-id="ios-appstore"'));
  assert.ok(body.includes('data-channel-id="macos-appstore"'));
  assert.ok(body.includes('data-channel-id="wechat-minigame"'));
  assert.ok(body.includes('/images/games/cat-life-art/wechat-qr.jpg'));
  assert.ok(body.includes('href="https://apps.apple.com/app/id6830428076"')); assert.ok(body.includes('aria-labelledby="sc-game-channels-title"'));
  for (const lang of ['', '/en']) assert.ok(body.includes('href="' + lang + '/games/cat-life-game/"'));
  const macPath = prefix + '/games/cat-life-game/mac/';
  const mac = await get('/fixture-pages-on' + macPath);
  assert.equal(mac.status, 200);
  const promo = await mac.text();
  assert.ok(promo.includes('href="http://127.0.0.1' + macPath + '"'));
  assert.ok(promo.includes('href="https://apps.apple.com/app/id6834426813"'));
  assert.ok(promo.includes(locale === 'en' ? 'Cat Diary: Cat Life' : '養貓日記本'));
  assert.ok(promo.includes(locale === 'en' ? 'mac-en.jpg' : 'mac-home.jpg'));
  assert.match(promo, /macOS 14/);
  assert.doesNotMatch(promo, /testflight|6830428076|data-sc-game-launch/i);
  for (const lang of ['', '/en']) assert.ok(promo.includes('href="' + lang + '/games/cat-life-game/mac/"'));
  const old = await get('/fixture-pages-on/games/cat-life/?lang=en'); assert.equal(old.status, 200); assert.ok((await old.text()).includes('src/js/main.js'));
  const head = await get('/fixture-pages-on' + prefix + '/games/cat-life-game/', { method: 'HEAD' }); assert.equal(head.status, 200); assert.equal(await head.text(), '');
});
test('half-enabled rollout does not own new game paths; registered runtime remains reachable under every mode', async () => {
  for (const mode of ['pages-only', 'content-only']) {
    for (const path of ['/games/', '/games/cat-life-game/', '/games/cat-life-game/mac/']) { const response = await get('/fixture-' + mode + path); assert.equal(response.status, 404); assert.ok(!(await response.text()).includes('data-sc-game-entry')); }
    assert.equal((await get('/fixture-' + mode + '/games/cat-life/')).status, 200);
  }
  assert.equal((await get('/games/cat-life/')).status, 200);
});
test('actual Worker only enables same-origin runtime framing for gated valid launch requests', async () => {
  const query = '?sc_entry=1&sc_launch_id=ff000000-0000-4000-8000-000000000001';
  for (const prefix of ['', '/fixture-pages-only', '/fixture-content-only']) {
    const r = await get(prefix + '/games/cat-life/' + query);
    assert.equal(r.status, 200); assert.equal(r.headers.get('X-Frame-Options'), 'DENY');
    assert.equal(r.headers.get('Content-Security-Policy'), "frame-ancestors 'none'"); await r.body.cancel();
  }
  const embedded = await get('/fixture-pages-on/games/cat-life/' + query);
  assert.equal(embedded.status, 200); assert.equal(embedded.headers.get('X-Frame-Options'), 'SAMEORIGIN');
  assert.match(embedded.headers.get('Content-Security-Policy'), /frame-ancestors 'self'/);
  assert.equal(embedded.headers.get('Cache-Control'), 'private, no-store'); assert.match(await embedded.text(), /host-bridge.js/);
  for (const suffix of ['', '?sc_entry=1&sc_launch_id=bad', query + '&sc_launch_id=ff000000-0000-4000-8000-000000000002']) {
    const r = await get('/fixture-pages-on/games/cat-life/' + suffix);
    assert.equal(r.headers.get('X-Frame-Options'), 'DENY'); await r.body.cancel();
  }
  const asset = await get('/fixture-pages-on/games/cat-life/src/js/main.js' + query);
  assert.equal(asset.status, 200); assert.equal(asset.headers.get('X-Frame-Options'), null); await asset.body.cancel();
});
test('canonical alias/no-slash redirects, unmapped detail and method/query errors', async () => {
  const alias = await get('/fixture-pages-on/zh-hant/games/cat-life-game'); assert.equal(alias.status, 302); assert.equal(alias.headers.get('Location'), '/games/cat-life-game/');
  const unknown = await get('/fixture-pages-on/games/missing/'); assert.equal(unknown.status, 404);
  assert.equal((await get('/fixture-pages-on/games/', { method: 'POST' })).status, 405);
  assert.equal((await get('/fixture-pages-on/games/?cursor=a&cursor=b')).status, 400);
  assert.equal((await get('/fixture-pages-no-db/games/')).status, 503);
  assert.equal((await get('/fixture-pages-no-assets/games/')).status, 503);
  assert.equal((await get('/fixture-pages-on/games/site-shell/en/')).status, 404);
});
test('screenshots are actual prior runtime capture bytes and go through controlled assets with revocation', async () => {
  const response = await get('/fixture-pages-on/api/station/content/games/cat-life-game?locale=en'); assert.equal(response.status, 200);
  const { game } = await response.json(), path = game.screenshots[0].url;
  const asset = await get('/fixture-pages-on' + path); assert.equal(asset.status, 200);
  const { createHash } = await import('node:crypto'); assert.equal(createHash('sha256').update(new Uint8Array(await asset.arrayBuffer())).digest('hex'), runtime.gameScenarios.screenshotSha256);
  const row = await runtime.db.prepare('SELECT object_key FROM station_media_assets WHERE id=?').bind(runtime.content.game.screenshot).first();
  await runtime.bucket.delete(row.object_key);
  const revoked = await get('/fixture-pages-on' + path); assert.equal(revoked.status, 404);
  const detail = await get('/fixture-pages-on/games/cat-life-game/'); assert.equal(detail.status, 200); assert.ok(!(await detail.text()).includes('src="' + path + '"'));
});
