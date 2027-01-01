import assert from 'node:assert/strict';
import { test, before, after } from 'node:test';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { firstLaunchAssets } from './build-station-first-launch.mjs';
import { migrationFlags } from '../src/redesign/routeMigrationPaths.js';
import { legacyContentClosed, closedLegacyCheckout } from '../src/redesign/legacyClosure.js';
import { firstLaunchHtmlAllowed, checkFirstLaunchScope } from './helpers/station-first-launch.mjs';
import { firstLaunchConfiguration } from './build-station-first-launch-config.mjs';
import { stationReleaseCandidate, releaseRoot } from './build-station-release-candidate.mjs';
import { musicProductionCandidate } from './build-music-production-candidate.mjs';
import { PRODUCTION_ACCOUNT_ID } from '../src/mobile/environment.js';
import { createStationRouteRuntime, routeFixtureCookie } from './helpers/station-route-runtime.mjs';
import { homeFixture } from './helpers/station-content-fixture.mjs';
import { assessFirstLaunchContent } from './verify-station-first-launch-content.mjs';

const scope = JSON.parse(await readFile(new URL('../ops/station-first-launch.json', import.meta.url)));
const enabled = { ...Object.fromEntries(migrationFlags.map(key => [key, 'true'])), STATION_LEGACY_CONTENT_CLOSED: 'true' };
const base = musicProductionCandidate(await readFile(new URL('../wrangler.toml', import.meta.url), 'utf8'), {
  account_id: PRODUCTION_ACCOUNT_ID, compatibility_date: '2026-05-17',
  d1_databases: [{ binding: 'MUSIC_DB', database_name: 'station-cat-music-production', database_id: 'ca230000-0000-4000-8000-000000000001', migrations_dir: join(releaseRoot, 'migrations-music') }],
  r2_buckets: [{ binding: 'MUSIC_BUCKET', bucket_name: 'station-cat-music-production-private' }],
});
Object.assign(base.vars, { MUSIC_PUBLIC_ENABLED: 'true', MUSIC_VIP_DELIVERY_ENABLED: 'true' });

test('launch scope leaves music promotion, preview and video empty and never deletes stored business data', () => {
  assert.equal(checkFirstLaunchScope(scope), scope);
  for (const mutate of [s => s.music.featuredTrackId = 'a-song', s => s.music.previewEnabled = true,
    s => s.music.videoEnabled = true, s => s.legacy.deleteStoredData = true, s => s.game.slug = 'cat-life']) {
    const changed = structuredClone(scope); mutate(changed); assert.throws(() => checkFirstLaunchScope(changed));
  }
  assert.equal(legacyContentClosed(enabled), true);
  for (const flag of migrationFlags) assert.equal(legacyContentClosed({ ...enabled, [flag]: 'false' }), false);
  assert.equal(legacyContentClosed({ ...enabled, STATION_LEGACY_CONTENT_CLOSED: 'false' }), false);
});
test('new activation proposal preserves old bindings/vars and enables no independent publishing/media/analytics switch', () => {
  const original = structuredClone(base), config = firstLaunchConfiguration(base, scope);
  assert.deepEqual(base, original);
  const expected = stationReleaseCandidate(base);
  for (const key of migrationFlags) expected.vars[key] = 'true';
  expected.vars.STATION_LEGACY_CONTENT_CLOSED = 'true';
  expected.assets.directory = firstLaunchAssets;
  assert.deepEqual(config, expected);
  assert.equal(config.vars.MUSIC_PUBLIC_ENABLED, 'true'); assert.equal(config.vars.MUSIC_VIP_DELIVERY_ENABLED, 'true');
});
test('package allows only required templates, actual game, admin and account/legal surfaces', () => {
  for (const path of ['/music/site-shell/en/', '/music/site-shell/brand-home/zh-Hant/', '/member/site-shell/zh-Hant/',
    '/games/site-shell/en/', '/games/cat-life/', '/admin/music/', '/en/points/', '/zh-hant/privacy/',
    '/en/404/']) assert.equal(firstLaunchHtmlAllowed(path), true, path);
  for (const path of ['/', '/en/', '/about/', '/music/', '/en/music/', '/novel/story/chapter/a/',
    '/works/story/', '/devlog/a/', '/signal/a/', '/apps/cat-life-game/', '/en/apps/caption-ai/',
    '/ja/apps/privatepinyin/download/', '/en/apps/caption-ai/terms/', '/android/', '/en/library/']) assert.equal(firstLaunchHtmlAllowed(path), false, path);
});
test('shared checkout retires all novel products but preserves general Station Points', () => {
  for (const type of ['chapter', 'bundle', 'supporter', 'tip', '', 'unknown']) assert.equal(closedLegacyCheckout(enabled, { orderType: type }), true);
  for (const type of ['credit-pack', 'credits', ' CREDITS ']) {
    assert.equal(closedLegacyCheckout(enabled, { orderType: type }), false);
    assert.equal(closedLegacyCheckout(enabled, { orderType: type, seriesSlug: 'old-story' }), true);
  }
  assert.equal(closedLegacyCheckout({}, { orderType: 'tip' }), false);
});

let runtime, ip = 1;
before(async () => { runtime = await createStationRouteRuntime({ bindings: enabled, assetsDirectory: firstLaunchAssets }); });
after(async () => { await runtime?.close(); });
const get = (path, options = {}) => runtime.mf.dispatchFetch('http://127.0.0.1' + path, {
  redirect: 'manual', ...options, headers: { 'CF-Connecting-IP': '192.0.2.' + (ip++ % 250 + 1), ...options.headers },
});
test('release package serves every iPhone introduction and its resources through the real route handler', async () => {
  for (const prefix of ['', '/en']) {
    const path = prefix + '/music/iphone/';
    const response = await get(path); assert.equal(response.status, 200, path);
    const html = await response.text(); assert.match(html, /data-sc-iphone-page/);
    assert(html.includes('https://apps.apple.com/app/id6822797145'));
    assert.doesNotMatch(html, /TestFlight|testflight\.apple\.com|id899247664|公測|公测|ベータ版|\bbeta\b/i);
    assert(html.includes('rel="canonical" href="http://127.0.0.1' + path + '"'));
    const assets = new Set([...html.matchAll(/(?:src|href)="(\/(?:_astro|images)\/[^"?#]+)"/g)].map(match => match[1]));
    for (const asset of assets) {
      const file = await get(asset); assert.equal(file.status, 200, asset); await file.body?.cancel();
    }
    const head = await get(path, { method: 'HEAD' }); assert.equal(head.status, 200); assert.equal(await head.text(), '');
  }
  const template = await get('/music/site-shell/iphone/zh-Hant/'); assert.equal(template.status, 404); await template.body?.cancel();
});
test('old chapters and aliases are gone for both guests and historical purchasers without redirecting to login', async () => {
  for (const prefix of ['', '/en']) for (const path of [prefix + '/novel/t20-history/chapter/chapter-one/', prefix + '/works/t20-history/chapter-one/']) {
    for (const cookie of ['', routeFixtureCookie(2)]) {
      const response = await get(path, { headers: { Cookie: cookie } });
      assert.equal(response.status, 410, path); assert.equal(response.headers.get('Location'), null);
      assert.equal(response.headers.get('X-Robots-Tag'), 'noindex, nofollow');
      assert.doesNotMatch(await response.text(), /T20-PRESERVED-FREE-CHAPTER/);
    }
  }
  assert.equal((await get('/novel/t20-history/chapter/missing/')).status, 404);
});
test('old content APIs and unlocks cannot expose data or create purchases, including encoded aliases and HEAD', async () => {
  for (const path of ['/api/content/entries', '/api/content/body', '/api/content/media', '/api/novels/pricing',
    '/api/novels/access', '/api/novels/chapters/protected-content', '/api/novels/comments',
    '/api/novels/credits/unlock', '/api/novels/reading-events', '/api/readers/comments', '/api/%63ontent/body/']) {
    const response = await get(path, { method: 'POST', body: '{}', headers: { Cookie: routeFixtureCookie(2) } });
    assert.equal(response.status, 410, path); assert.equal((await response.json()).code, 'LEGACY_CONTENT_CLOSED');
    const head = await get(path, { method: 'HEAD' }); assert.equal(head.status, 410); assert.equal(await head.text(), '');
  }
  for (const orderType of ['tip', 'supporter', 'chapter', 'bundle']) {
    const response = await get('/api/novels/payments/checkout', { method: 'POST', body: JSON.stringify({ orderType, seriesSlug: 't20-history' }),
      headers: { 'Content-Type': 'application/json', Cookie: routeFixtureCookie(2) } });
    assert.equal(response.status, 410); assert.equal((await response.json()).code, 'LEGACY_CONTENT_CLOSED');
  }
});
test('old products, downloads and display entrances retire while general site policies and actual game keep their handlers', async () => {
  for (const path of ['/en/apps/privatepinyin/download/', '/apps/caption-ai/android/', '/downloads/nodepilot/old.pkg',
    '/android/', '/download/', '/devlog/t20-old-dynamic/', '/signal/t20-old-signal/', '/novel/t20-history/',
    '/en/apps/caption-ai/privacy/', '/en/apps/caption-ai/terms/', '/apps/privatepinyin/support/']) {
    const response = await get(path); assert.equal(response.status, 410, path); assert.equal(response.headers.get('Location'), null);
    await response.body?.cancel();
  }
  for (const path of ['/games/cat-life/', '/games/cat-life/src/js/main.js', '/en/privacy/', '/en/terms/']) {
    const response = await get(path); assert.equal(response.status, 200, path); await response.body?.cancel();
  }
});
test('partial activation hands old content back to its actual handler; closure never enables its own replacements', async () => {
  for (const flag of migrationFlags) {
    const response = await get('/api/novels/access?series=t20-history', { headers: { 'x-sc-fixture-mode': flag, Cookie: routeFixtureCookie(2) } });
    assert.notEqual(response.status, 410); await response.body?.cancel();
  }
});
test('account, historical order lookup, callbacks, native library and game saves are not retired or modified', async () => {
  for (const [path, options] of [
    ['/api/readers/session', {}], ['/api/novels/library', { headers: { Cookie: routeFixtureCookie(2) } }],
    ['/api/novels/payments/order?order=synthetic-missing', { headers: { Cookie: routeFixtureCookie(2) } }],
    ['/api/readers/game-saves/cat-life', { headers: { Cookie: routeFixtureCookie(2) } }],
    ['/api/mobile/v1/me/music/likes', {}], ['/.well-known/apple-app-site-association', {}],
    ['/api/novels/webhooks/nowpayments', { method: 'POST', body: '{}' }], ['/api/novels/webhooks/creem', { method: 'POST', body: '{}' }],
  ]) {
    const response = await get(path, options); assert.notEqual(response.status, 410, path); assert.notEqual(response.status, 500, path); await response.body?.cancel();
  }
  const saves = (await runtime.reader.prepare('SELECT account_id,game_key,save_json,save_hash,save_bytes,revision FROM reader_game_saves ORDER BY account_id').all()).results;
  const entitlements = (await runtime.reader.prepare('SELECT account_id,series_slug,scope,access_level FROM novel_entitlements ORDER BY id').all()).results;
  assert.deepEqual(saves, runtime.references.saves); assert.deepEqual(entitlements, runtime.references.entitlements);
  assert.equal((await runtime.reader.prepare('SELECT COUNT(*) AS n FROM novel_orders').first()).n, 0);
});
test('scope check rejects existing example publications and malformed or duplicated check rows', async () => {
  const sql = await readFile(new URL('../ops/station-first-launch-content-check.sql', import.meta.url), 'utf8');
  const rows = (await runtime.db.prepare(sql).all()).results;
  const result = assessFirstLaunchContent(rows); assert.equal(result.contentScopeMatches, false);
  assert.ok(result.failed.includes('published_tracks')); assert.ok(result.failed.includes('published_promotions'));
  assert.throws(() => assessFirstLaunchContent(rows.slice(1)));
  assert.throws(() => assessFirstLaunchContent([rows[0], rows[0]]));
});
function frontierLabels(html) {
  const links = html.matchAll(/<a\b([^>]*\bhref="\/games\/frontier-2a\/"[^>]*)>([\s\S]*?)<\/a>/g);
  return Array.from(links, ([, attrs, body]) =>
    body.replace(/<[^>]+>/g, '').trim() || attrs.match(/aria-label="([^"]+)"/)?.[1]);
}

test('home shows twelve published game destinations in both locales', async () => {
  for (const prefix of ['', '/en']) {
    const response = await get(prefix + '/'); assert.equal(response.status, 200);
    const html = await response.text();
    assert.match(html, /data-showcase/);
    assert.equal((html.match(/data-pin=/g) || []).length, 12);
    assert.ok(html.includes('data-pin="thunder-1945-rogue-skies"'));
    assert.ok(html.includes('href="https://play.taptap.com/g/84mbyf-thunder-1945-rogue-skies"'));
    assert.ok(html.includes('data-pin="shanhe-yexing"'));
    assert.ok(html.includes('href="https://stationcat.cloud.run/"'));
    assert.ok(html.includes('data-pin="frontier-legends"'));
    assert.deepEqual(frontierLabels(html), prefix
      ? ['Play', 'Play · Frontier Legends']
      : ['進入遊戲', '進入遊戲 · 拓荒者傳奇']);
    assert.ok(html.includes(prefix ? 'Member sign-in · 24 seats, queue when full' : '會員登入 · 24 人同時遊玩，滿員候補'));
    assert.doesNotMatch(html, /\b\d+[A-Z] · (?:Members only|會員登入)/);
    assert.ok(html.includes('data-pin="heaven-s-thunderforge"'));
    assert.ok(html.includes('href="https://play.taptap.com/g/n58vqu-heaven-s-thunderforge"'));
    assert.ok(html.includes('data-pin="affix-outbreak-greed"'));
    assert.ok(html.includes('href="https://play.taptap.com/g/fsdgkg-affix-outbreak-greed"'));
    assert.ok(html.includes('data-pin="ashfall-outpost"'));
    assert.ok(html.includes('href="https://play.taptap.com/g/js4bht-ashfall-outpost"'));
    assert.equal((html.match(/class="tile"/g) || []).length, 12);
    assert.equal((html.match(/fetchpriority="high"/g) || []).length, 1);
    assert.ok(html.includes('href="' + prefix + '/games/"'));
    assert.doesNotMatch(html, /data-home-slot="music"|data-home-track=|__cover-files/);
    const catalog = await get(prefix + '/games/');
    assert.equal(catalog.status, 200);
    assert.deepEqual(frontierLabels(await catalog.text()), [prefix ? 'Play' : '進入遊戲']);
  }
});
test('actual pruned Assets and game-only local publications produce both language homes without music or media', async () => {
  // Disposable fixture state only; operational publications go through T16.
  await runtime.db.batch([
    runtime.db.prepare("UPDATE station_track_publications SET status='draft'"),
    runtime.db.prepare("UPDATE station_promotions SET status='draft'"),
    runtime.db.prepare("UPDATE station_clips SET status='draft'"),
  ]);
  await homeFixture(runtime.db, { game: runtime.content.game.id });
  const sql = await readFile(new URL('../ops/station-first-launch-content-check.sql', import.meta.url), 'utf8');
  const proof = assessFirstLaunchContent((await runtime.db.prepare(sql).all()).results);
  assert.equal(proof.contentScopeMatches, true); assert.equal(proof.rightsAndHttpVerified, false);
  for (const locale of ['zh-Hans', 'ja']) { // retired pages, but the content API still serves stored locales
    const dto = await get('/api/station/content/home?locale=' + locale); assert.equal(dto.status, 200); await dto.body?.cancel();
    const page = await get((locale === 'ja' ? '/ja' : '/zh-hans') + '/'); assert.equal(page.status, 404); await page.body?.cancel();
  }
  for (const [prefix, locale] of [['', 'zh-Hant'], ['/en', 'en']]) {
    const response = await get(prefix + '/'); assert.equal(response.status, 200);
    const body = await response.text(); assert.match(body, /data-home-game=/); assert.match(body, /games\/cat-life-game\//);
    assert.doesNotMatch(body, /data-home-track=|data-home-clip=|<audio\b|<video\b|<iframe\b|href="[^\"]*\/novel\//);
    const dto = await get('/api/station/content/home?locale=' + locale); assert.equal(dto.status, 200);
    const home = (await dto.json()).home; assert.equal(home.music, null); assert.equal(home.clips.length, 0); assert.equal(home.selectedTracks.length, 0);
    assert.ok(home.game.href.endsWith('/games/cat-life-game/'));
    const macPath = home.game.href + 'mac/';
    assert.ok(body.includes('href="' + macPath + '"'));
    const promo = await get(macPath);
    assert.equal(promo.status, 200);
    const macHtml = await promo.text();
    assert.ok(macHtml.includes('href="https://apps.apple.com/app/id6834426813"'));
    assert.ok(macHtml.includes('hreflang="en" href="http://127.0.0.1/en/games/cat-life-game/mac/"'));
    const shots = [...macHtml.matchAll(/<img[^>]+src="([^"]+mac-[^"]+\.jpg)"/g)];
    assert.equal(shots.length, 2);
    for (const [, src] of shots) {
      const image = await get(src);
      assert.equal(image.status, 200);
      assert.match(image.headers.get('content-type'), /image\/jpeg/);
      await image.body?.cancel();
    }
    const game = await get(prefix + '/games/cat-life-game/'); assert.equal(game.status, 200); await game.body?.cancel();
  }
  const guestMusic = await get('/api/station/content/tracks'); assert.equal(guestMusic.status, 200); assert.equal((await guestMusic.json()).items.length, 0);
  for (const path of ['/music/?collection=valid-legacy-album', '/en/music/?track=' + runtime.content.tracks[0].id,
    '/music/' + runtime.content.tracks[0].slug + '/']) {
    const retired = await get(path); assert.equal(retired.status, 410, path); await retired.body?.cancel();
  }
  const oldStaticFallback = await get('/en/apps/privatepinyin/', { headers: { 'x-sc-fixture-mode': 'closed' } });
  assert.equal(oldStaticFallback.status, 404); await oldStaticFallback.body?.cancel();
});

test('both languages serve downloadable QR cards and X intents pointing at each canonical game', async () => {
  for (const [prefix, locale] of [['','zh-Hant'],['/en','en']]) {
    for (const slug of ['shanhe-yexing','frontier-legends','reed-hat-angler','cat-life-game','cat-life-game/mac','starfall-miner','starfall-trail','antique-coin-match','boba-tycoon','ashfall-outpost','affix-outbreak-greed','heaven-s-thunderforge','thunder-1945-rogue-skies']) {
      const path = prefix + '/games/' + slug + '/';
      const card = '/images/games/island/share/' + locale + '/' + slug.replace('/', '-') + '.jpg';
      const detail = await get(path);
      assert.equal(detail.status, 200, path);
      const page = await detail.text();
      if (slug === 'frontier-legends') {
        const label = prefix ? 'Play' : '進入遊戲';
        assert.deepEqual(frontierLabels(page), [label, label]);
        assert.ok(page.includes(prefix ? 'Frontier outposts' : '邊境爭奪'));
        assert.ok(page.includes(prefix ? 'Sign in or register with Station Cat to play.' : '登入或註冊 Station Cat 會員即可遊玩。'));
        assert.match(page, prefix ? /24 players.*queue/ : /24 人.*候補/);
        assert.doesNotMatch(page, /邀請碼|invitation code|by invitation/i);
        assert.doesNotMatch(page, /\b\d+[A-Z] · (?:Expedition test|遠征測試)/);
      }
      assert.ok(page.includes('href="' + card + '" download'), path);
      assert.ok(page.includes('name="twitter:card" content="summary_large_image"'));
      for (const key of ['og:image','twitter:image']) {
        assert.ok(page.includes(key + '" content="http://127.0.0.1' + card + '"'), key);
      }
      const intent = new URL(page.match(/href="(https:\/\/twitter.com\/intent\/tweet\?[^"]+)"/)[1].replaceAll('&amp;', '&'));
      assert.equal(intent.searchParams.get('url'), 'https://wwwstationcat.org' + path);
      const image = await get(card);
      assert.equal(image.status, 200, card);
      assert.match(image.headers.get('content-type'), /image\/jpeg/);
      await image.body.cancel();
    }
  }
});

test('retiring reading only keeps other live VIP services available without advertising chapters', async () => {
  const html = await (await get('/en/library/')).text();
  assert.doesNotMatch(html, /id="reader-vip-reading-coverage"|data-redemption-paused|<h4>Fiction reading/);
  const data = await (await get('/api/readers/credits', { headers: { Cookie: routeFixtureCookie(1) } })).json();
  assert.equal(data.membershipSettings.membershipCoversPaidContent, false);
  assert.equal(data.membershipSettings.enabled, true);
  assert.equal(data.membership.active, true);
});

test('without web VIP benefits, only a prior receipt can replay and no further points are spent', async t => {
  const instance = await createStationRouteRuntime({
    bindings: { ...enabled, STATION_MUSIC_PAGES_ENABLED: 'retired' }, assetsDirectory: firstLaunchAssets,
  });
  t.after(() => instance.close());
  await instance.reader.prepare(`INSERT INTO reader_credit_accounts (account_id, balance_credits, currency_label)
    VALUES (1, 1000, 'Station Points')`).run();
  const origin = 'http://127.0.0.1';
  const headers = { Cookie: routeFixtureCookie(1), 'CF-Connecting-IP': '192.0.2.8' };
  const credits = async () => (await instance.mf.dispatchFetch(origin + '/api/readers/credits', { headers })).json();
  const redeem = (key, extra = {}) => instance.mf.dispatchFetch(origin + '/api/readers/membership/redeem', {
    method: 'POST', headers: { ...headers, Origin: origin, 'X-Reader-Account': '1', 'Idempotency-Key': key, ...extra },
  });
  const key = 'local-pre-closure-receipt';
  const prior = await redeem(key, { 'x-sc-fixture-mode': 'closed' });
  assert.equal(prior.status, 200);
  const receipt = (await prior.json()).redemption;
  const before = await credits();
  assert.equal(before.membership.active, true);
  assert.equal(before.membershipSettings.enabled, false);
  assert.equal(before.membershipSettings.membershipCoversPaidContent, false);
  const blocked = await redeem('local-post-closure-request');
  assert.equal(blocked.status, 503);
  assert.equal((await blocked.json()).code, 'MEMBERSHIP_DISABLED');
  const replay = await redeem(key);
  assert.equal(replay.status, 200);
  assert.deepEqual((await replay.json()).redemption, receipt);
  const after = await credits();
  assert.equal(after.account.balanceCredits, before.account.balanceCredits);
  assert.equal(after.membership.expiresAt, before.membership.expiresAt);
  assert.deepEqual(after.ledger, before.ledger);
});

function checkServiceNavigation(html, prefix) {
  const header = html.match(/<header class="is-header"[\s\S]*?<\/header>/)?.[0];
  const footer = html.match(/<footer class="sc-footer [\s\S]*?<\/footer>/)?.[0];
  for (const category of ['single-player', 'online']) assert.ok(header?.includes(`href="${prefix}/games/${category}/"`));
  assert.ok(footer?.includes(`href="${prefix}/games/"`));
  assert.ok(footer?.includes(`href="${prefix}/about/"`));
}

test('retired music pages leave games, members and search online without music destinations', async t => {
  const instance = await createStationRouteRuntime({
    bindings: { ...enabled, STATION_MUSIC_PAGES_ENABLED: 'retired', STATION_SEARCH_INDEXING_ENABLED: 'true',
      STATION_MUSIC_SHARE_ENABLED: 'true' },
    assetsDirectory: firstLaunchAssets,
  });
  t.after(() => instance.close());
  const request = (path, method = 'GET') => instance.mf.dispatchFetch('https://wwwstationcat.org' + path, {
    method, redirect: 'manual', headers: { 'CF-Connecting-IP': '192.0.2.9', 'x-sc-fixture-mode': 'missing-music-bucket' },
  });
  for (const path of ['/music/', '/music?track=old', '/en/music/iphone/', '/zh-hant/music/tracks/song/',
    '/%6dusic/tracks/song/', '/music/share/track/song/', '/music/share/track/song/card.png', '/sitemaps/tracks-1.xml?at=1']) {
    for (const method of ['GET','HEAD']) {
      const res = await request(path, method);
      assert.equal(res.status, 410, path);
      assert.match(res.headers.get('x-robots-tag'), /noindex/);
      if (method === 'HEAD') assert.equal(await res.text(), '');
      else await res.body?.cancel();
    }
  }
  const index = await (await request('/sitemap.xml')).text();
  assert.doesNotMatch(index, /tracks-/);
  const shard = index.match(/<loc>https:\/\/wwwstationcat\.org(\/sitemaps\/games-1\.xml[^<]*)<\/loc>/)?.[1];
  assert.ok(shard);
  const games = await (await request(shard.replaceAll('&amp;', '&'))).text();
  const base = await (await request('/sitemaps/base.xml')).text();
  assert.doesNotMatch(base, /\/music\//);
  for (const prefix of ['', '/en']) {
    for (const suffix of ['', 'cat-life-game/', 'cat-life-game/mac/']) {
      const path = prefix + '/games/' + suffix;
      if (suffix) assert.ok(games.includes('<loc>https://wwwstationcat.org' + path + '</loc>'), path);
      const response = await request(path);
      assert.equal(response.status, 200, path);
      const page = await response.text();
      assert.ok(page.includes('cat-life-game'), path);
      assert.doesNotMatch(page, /CONTENT_MEDIA_UNAVAILABLE/);
    }
    assert.ok(base.includes(prefix + '/games/boba-tycoon/'));
    const soloGames = [
      { slug: 'thunder-1945-rogue-skies', id: '84mbyf', title: prefix ? 'Thunder 1945: Rogue Skies' : '雷霆 1945：肉鴿空戰', screen: 'fortress' },
      { slug: 'ashfall-outpost', id: 'js4bht', title: prefix ? 'Ashfall Outpost' : '餘燼哨站', screen: 'night-watch' },
      { slug: 'heaven-s-thunderforge', id: 'n58vqu', title: prefix ? 'Thunderforge' : '天劫煉器宗', screen: 'forge' },
      { slug: 'affix-outbreak-greed', id: 'fsdgkg', title: prefix ? 'Affix Outbreak: Greed' : '詞條失控：貪婪試煉', screen: 'arena' },
    ];
    for (const { slug, id, title, screen } of soloGames) {
      const path = `${prefix}/games/${slug}/`;
      assert.ok(base.includes(path), path);
      const game = await request(path);
      assert.equal(game.status, 200, path);
      const detail = await game.text();
      assert.ok(detail.includes(title), path);
      assert.ok(detail.includes(`href="https://play.taptap.com/g/${id}-${slug}"`), path);
      assert.ok(detail.includes(`/images/games/${slug}/taptap-play-qr.svg`), path);
      assert.ok(detail.includes(`/images/games/${slug}/${screen}.webp`), path);
      if (slug === 'thunder-1945-rogue-skies') {
        assert.ok(detail.includes('href="https://www.bilibili.com/toy/thunder-1945/index.html"'));
        assert.ok(detail.includes(`/images/games/${slug}/bilibili-qr.svg`));
        assert.equal((detail.match(/data-feature="thunder/g) || []).length, 4);
      }
      assert.match(detail, /"@type":"VideoGame"/);
      assert.match(detail, /content="index,follow"/);
    }
    for (const category of ['single-player', 'online']) {
      const list = await request(prefix + '/games/' + category + '/');
      assert.equal(list.status, 200);
      const html = await list.text();
      assert.equal(html.includes('data-game-slug="frontier-legends"'), category === 'online');
      assert.equal(html.includes('data-game-slug="shanhe-yexing"'), category === 'online');
      if (category === 'online') {
        assert.ok(html.includes('href="https://stationcat.cloud.run/"'));
        assert.ok(html.includes('href="' + prefix + '/games/shanhe-yexing/"'));
        assert.deepEqual(frontierLabels(html), [prefix ? 'Play' : '進入遊戲']);
        assert.ok(html.includes('href="' + prefix + '/games/frontier-legends/"'));
        assert.doesNotMatch(html, /目前還沒有網路遊戲|No online games yet|原版免登入|No login needed|href="\/games\/frontier\/"/);
      }
      for (const { slug } of soloGames) {
        assert.equal(html.includes(`data-game-slug="${slug}"`), category === 'single-player', slug);
      }
    }
    for (const name of ['privacy', 'terms']) {
      const res = await request((prefix || '/zh-hant') + '/' + name + '/');
      const page = await res.text();
      assert.equal(res.status, 200);
      checkServiceNavigation(page, prefix);
      assert.ok(page.includes('href="' + (prefix ? '/zh-hant/' : '/en/') + name + '/"'));
      const panel = page.match(/<div class="link-panel">([\s\S]*?)<\/div>/)?.[1];
      assert.ok(panel?.includes(name === 'terms' ? '/points/' : '#station-cat-music-privacy'));
      assert.doesNotMatch(panel, /SnapCopy|MindBudget|花有數|猫栈拼音/);
    }
    for (const path of [prefix + '/', prefix + '/about/', prefix + '/games/single-player/', prefix + '/games/boba-tycoon/',
      (prefix || '/zh-hant') + '/library/', (prefix || '/zh-hant') + '/points/']) {
      const res = await request(path);
      assert.equal(res.status, 200, path);
      const html = await res.text();
      assert.doesNotMatch(html, /href="\/(?:en\/|zh-hant\/)?music\/|data-sc-music-audio|class="sc-member-card sc-member-music"/);
      assert.match(html, /class="is-header"/, path);
      assert.ok(html.includes('href="' + prefix + '/games/single-player/"'), path);
      if (path.endsWith('/about/')) {
        assert.match(html, /"@type":"AboutPage"/);
        assert.match(html, /property="og:image"/);
        assert.match(html, /name="twitter:card"/);
        assert.ok(html.includes('property="og:url" content="https://wwwstationcat.org' + path + '"'));
      }
      if (path.endsWith('/points/') || path.endsWith('/library/')) {
        checkServiceNavigation(html, prefix);
        assert.ok(html.includes(prefix ? 'VIP redemptions and renewals are paused' : '目前暫停 VIP 兌換與續期'));
      }
      if (path.endsWith('/points/')) {
        assert.doesNotMatch(html, /音樂|音乐|音楽|\bmusic\b/i);
        assert.doesNotMatch(html, /付費小說章節|單獨解鎖|小說閱讀|fiction chapters|fiction reading|data-sc-legacy-offer/i);
        assert.doesNotMatch(html, /Redeem points for VIP|積分可以兌換 VIP|data-state="active"|Sign in to see the VIP points cost/);
        assert.match(html, /id="station-points-purchase"/);
        assert.ok(html.includes(prefix ? 'Points Shop' : '積分商店'));
        assert.match(html, /class="shop-panel"/);
        assert.match(html, /library\/#points/);
        assert.match(html, /aria-controls="points-rules"/);
        assert.ok(html.includes('href="' + (prefix ? '/zh-hant/' : '/en/') + 'points/"'));
        assert.match(res.headers.get('x-robots-tag'), /noindex/);
      } else if (path.endsWith('/library/')) {
        assert.doesNotMatch(html, /音樂欣賞|Music listening|Music and software/i);
        assert.doesNotMatch(html, /class="reader-vip-existing"|id="reader-vip-reading-coverage"|<h4>(小說閱讀|Fiction reading)/);
        assert.match(html, /id="reader-membership-panel"[^>]+data-redemption-paused/);
        assert.match(html, /id="reader-membership-redeem"[^>]+hidden[^>]+disabled/);
        assert.ok(html.includes(prefix ? 'Member Center' : '會員中心'));
        assert.match(html, /class="member-intro"/);
        assert.match(html, /aria-controls="cottage-orders"/);
        assert.match(html, /data-sc-member-order-form/);
        assert.match(html, /data-sc-member-cloud/);
        assert.match(res.headers.get('x-robots-tag'), /noindex/);
      } else assert.match(html, /content="index,follow"/);
      if (path.endsWith('/boba-tycoon/')) {
        const url = 'https://www.taptap.cn/app/1146741';
        assert.equal(html.split('class="sc-button" href="' + url + '"').length - 1, 1);
        assert.ok(html.includes('<h3><a href="' + url + '"'));
        assert.ok(html.includes('/images/games/boba-tycoon/tower.webp'));
        assert.doesNotMatch(html, /sc-game-feature-icon-well|class="sc-game-closing/);
        assert.ok(html.includes('/images/games/boba-tycoon/taptap-qr.svg'));
        assert.ok(html.includes(prefix ? 'Boba Tycoon' : '打工首富記'));
      }
    }
  }
});
