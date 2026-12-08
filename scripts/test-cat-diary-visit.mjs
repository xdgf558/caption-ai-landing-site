import test from 'node:test';
import assert from 'node:assert/strict';
import { productionAssociation, productionAssociationPath } from '../src/mobile/productionAssociation.js';
import { platformAppLinkProfile, platformAppID, catDiaryAppID } from '../src/redesign/platformAssociation.js';
import { parseCatDiaryVisit, handleCatDiaryVisit, resolveCatDiaryVisitLocale } from '../src/redesign/catDiaryVisit.js';
import { migrationServicePath } from '../src/redesign/routeMigrationPaths.js';

const origin = 'https://wwwstationcat.org';
const enabledEnv = {
  STATION_PUBLIC_APP_LINKS_ENABLED: 'true',
  STATION_PUBLIC_APP_LINKS_PROFILE: platformAppLinkProfile,
  STATION_CONTENT_PUBLIC_ENABLED: 'true'
};

function matches(pattern, value) {
  return new RegExp('^' + pattern.replace(/[.+^${}()|[\]\\]/g, '\\$&').replaceAll('*', '.*').replaceAll('?', '.') + '$').test(value);
}

function delivered(components, value) {
  const url = new URL(value);
  for (const rule of components) {
    if (rule['/'] && !matches(rule['/'], url.pathname)) continue;
    if (rule['#'] && !matches(rule['#'], url.hash.slice(1))) continue;
    if (rule['?'] && !Object.entries(rule['?']).every(([key, pattern]) => matches(pattern, url.searchParams.get(key) || ''))) continue;
    return !rule.exclude;
  }
  return false;
}

test('public AASA preserves music details[0] and publishes Cat Diary /visit in details[1]', async () => {
  const response = await productionAssociation(new Request(origin + productionAssociationPath), enabledEnv);
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.applinks.details.length, 2);
  assert.deepEqual(body.applinks.details[0].appIDs, [platformAppID]);
  assert.deepEqual(body.applinks.details[1].appIDs, [catDiaryAppID]);

  const catComponents = body.applinks.details[1].components;
  assert.equal(delivered(catComponents, origin + '/visit?v=1&t=h&k=a1b2c3d4&rm=l&lv=8&p=18'), true);
  assert.equal(delivered(catComponents, origin + '/visit/?v=1&t=r&k=a1b2c3d4&to=z9y8x7w6&m=1&rm=b&lv=10&p=36'), true);

  for (const rejected of [
    origin + '/visit',
    origin + '/visit?v=2&t=h&k=a1b2c3d4&rm=l&lv=8&p=18',
    origin + '/visit?v=1&t=h&k=a1b2c3d4#frag',
    origin + '/visit%2F?v=1&t=h&k=a1b2c3d4',
    origin + '/visit/sub?v=1',
    origin + '/games/cat-life-game/'
  ]) {
    assert.equal(delivered(catComponents, rejected), false, rejected);
  }
});

test('migrationServicePath treats /visit as an owned Worker service route', () => {
  assert.equal(migrationServicePath('/visit'), true);
  assert.equal(migrationServicePath('/visit/'), true);
});

test('parseCatDiaryVisit validates, clamps, deduplicates furniture bits, and builds canonical catlife:// link', () => {
  const validHome = parseCatDiaryVisit('v=1&t=h&k=a1b2c3d4&rm=l&sk=9&xq=1&r=5-1s-0-0&lv=99&p=-2');
  assert.ok(validHome);
  assert.equal(validHome.kind, 'h');
  assert.equal(validHome.skinIndex, 3);
  assert.equal(validHome.hasXueqiu, true);
  assert.equal(validHome.furnitureCount, 3); // bits 0, 2 in livingroom + bit 6 in bedroom
  assert.equal(validHome.level, 10);
  assert.equal(validHome.photos, 0);
  assert.equal(validHome.customSchemeHref, 'catlife://visit?v=1&t=h&k=a1b2c3d4&rm=l&sk=3&xq=1&r=5-1s&lv=10&p=0');

  const validReply = parseCatDiaryVisit('v=1&t=r&k=a1b2c3d4&to=z9y8x7w6&m=2&rm=b&lv=5&p=18');
  assert.ok(validReply);
  assert.equal(validReply.kind, 'r');
  assert.equal(validReply.messageIndex, 2);

  for (const bad of [
    '',
    'v=2&t=h&k=a1b2c3d4&rm=l&lv=5&p=10',
    'v=1&t=h&k=UPPER123&rm=l&lv=5&p=10',
    'v=1&t=h&k=a1b2c3d4&k=bbbbbbbb&rm=l&lv=5&p=10',
    'v=1&t=r&k=a1b2c3d4&to=z9y8x7w6&m=4&rm=l&lv=5&p=10',
    'v=1&t=h&k=a1b2c3d4&rm=l&r=<script>&lv=5&p=10',
    'v=1&t=h&k=a1b2c3d4&rm=l&lv=1.5&p=10'
  ]) {
    assert.equal(parseCatDiaryVisit(bad), null, bad);
  }
});

test('handleCatDiaryVisit renders localized HTML, WeChat guidance, zero scripts, and safe fallback on malformed input', async () => {
  const wechatRes = handleCatDiaryVisit(new Request(
    origin + '/visit?v=1&t=r&k=a1b2c3d4&to=z9y8x7w6&m=0&rm=l&xq=1&r=1-1s&lv=8&p=24',
    { headers: { 'User-Agent': 'Mozilla/5.0 MicroMessenger/8.0.50', 'Accept-Language': 'zh-CN,zh;q=0.9' } }
  ));
  assert.equal(wechatRes.status, 200);
  assert.match(wechatRes.headers.get('content-security-policy'), /default-src 'none'/);
  assert.match(wechatRes.headers.get('x-robots-tag'), /noindex/);
  const zhHtml = await wechatRes.text();
  assert.match(zhHtml, /正在微信内打开/);
  assert.match(zhHtml, /小橘好可爱，摸摸！/);
  assert.match(zhHtml, /href="catlife:\/\/visit\?v=1&amp;t=r&amp;k=a1b2c3d4&amp;to=z9y8x7w6&amp;m=0&amp;rm=l&amp;xq=1&amp;r=1-1s&amp;lv=8&amp;p=24"/);
  assert.match(zhHtml, /https:\/\/apps\.apple\.com\/app\/id6830428076/);
  assert.doesNotMatch(zhHtml, /<script/i);

  const enRes = handleCatDiaryVisit(new Request(
    origin + '/visit?v=1&t=h&k=a1b2c3d4&rm=b&lv=6&p=15&lang=en'
  ));
  const enHtml = await enRes.text();
  assert.match(enHtml, /A friend invited you to visit their cat room/);
  assert.match(enHtml, /Bedroom/);
  assert.doesNotMatch(enHtml, /Opened inside WeChat/);

  // Malformed or XSS query falls back to clean download card with zero reflection and no catlife:// open button.
  const xssRes = handleCatDiaryVisit(new Request(
    origin + '/visit?v=1&t=h&k=%3Cscript%3Ealert(1)%3C/script%3E&rm=l&lv=5&p=5'
  ));
  assert.equal(xssRes.status, 200);
  const xssHtml = await xssRes.text();
  assert.doesNotMatch(xssHtml, /alert\(1\)|data-catlife-open/);
  assert.match(xssHtml, /https:\/\/apps\.apple\.com\/app\/id6830428076/);

  assert.equal(handleCatDiaryVisit(new Request(origin + '/visit', { method: 'POST' })).status, 405);
  const headRes = handleCatDiaryVisit(new Request(origin + '/visit', { method: 'HEAD' }));
  assert.equal(headRes.status, 200);
  assert.equal(await headRes.text(), '');
  assert.equal(handleCatDiaryVisit(new Request(origin + '/games/')), null);
});

test('resolveCatDiaryVisitLocale honors Accept-Language q weights, q=0 exclusions, and privacy disclosure', async () => {
  const emptyParams = new URLSearchParams();
  assert.equal(resolveCatDiaryVisitLocale(emptyParams, 'en;q=0, zh-TW;q=0.9'), 'zh-Hant');
  assert.equal(resolveCatDiaryVisitLocale(emptyParams, 'en;q=0.3, zh-Hant;q=0.9'), 'zh-Hant');
  assert.equal(resolveCatDiaryVisitLocale(emptyParams, 'fr-FR, en;q=0.7, zh-CN;q=0.8'), 'zh-Hans');
  assert.equal(resolveCatDiaryVisitLocale(emptyParams, 'en;q=0, fr;q=0.8'), 'zh-Hans');
  assert.equal(resolveCatDiaryVisitLocale(emptyParams, 'zh-CN;q=0.5, en-US;q=0.9'), 'en');
  assert.equal(resolveCatDiaryVisitLocale(new URLSearchParams('lang=en'), 'zh-TW;q=1.0'), 'en');

  for (const [lang, expectedPattern] of [
    ['zh-Hans', /随机串门编号.*收件编号与预设问候编号/],
    ['zh-Hant', /隨機串門編號.*收件編號與預設問候編號/],
    ['en', /random visit ID.*recipient ID and preset greeting number/]
  ]) {
    const res = handleCatDiaryVisit(new Request(`${origin}/visit?v=1&t=h&k=a1b2c3d4&rm=l&lv=5&p=12&lang=${lang}`));
    assert.match(await res.text(), expectedPattern, lang);
  }
});

test('parseCatDiaryVisit and handleCatDiaryVisit preserve v1.3 loft xrm, rf, and rn params', async () => {
  const loftVisit = parseCatDiaryVisit('v=1&t=h&k=a1b2c3d4&rm=l&xrm=t&xq=1&r=1&rf=5&rn=11231&lv=9&p=24');
  assert.ok(loftVisit);
  assert.equal(loftVisit.room, 't');
  assert.equal(loftVisit.loftRenovation, '11231');
  // r=1 (bit 0) + rf=5 (bits 0, 2) -> 2 unique items
  assert.equal(loftVisit.furnitureCount, 2);
  assert.equal(
    loftVisit.customSchemeHref,
    'catlife://visit?v=1&t=h&k=a1b2c3d4&rm=l&xrm=t&xq=1&r=1&rf=5&rn=11231&lv=9&p=24'
  );

  // All-zero rn=00000 is valid and canonicalized away; loft-only rf without r is preserved.
  const minimalLoft = parseCatDiaryVisit('v=1&t=h&k=a1b2c3d4&rm=l&xrm=t&rf=4&rn=00000&lv=9&p=10');
  assert.ok(minimalLoft);
  assert.equal(minimalLoft.loftRenovation, null);
  assert.equal(minimalLoft.furnitureCount, 1);
  assert.equal(
    minimalLoft.customSchemeHref,
    'catlife://visit?v=1&t=h&k=a1b2c3d4&rm=l&xrm=t&rf=4&lv=9&p=10'
  );

  for (const badLoft of [
    'v=1&t=h&k=a1b2c3d4&rm=l&xrm=z&lv=9&p=10',
    'v=1&t=h&k=a1b2c3d4&rm=l&xrm=t&xrm=t&lv=9&p=10',
    'v=1&t=h&k=a1b2c3d4&rm=l&rf=<script>&lv=9&p=10',
    'v=1&t=h&k=a1b2c3d4&rm=l&rf=1&rf=2&lv=9&p=10',
    'v=1&t=h&k=a1b2c3d4&rm=l&rn=21111&lv=9&p=10',
    'v=1&t=h&k=a1b2c3d4&rm=l&rn=14111&lv=9&p=10',
    'v=1&t=h&k=a1b2c3d4&rm=l&rn=1111&lv=9&p=10',
    'v=1&t=h&k=a1b2c3d4&rm=l&rn=11231&rn=11231&lv=9&p=10'
  ]) {
    assert.equal(parseCatDiaryVisit(badLoft), null, badLoft);
  }

  for (const [lang, expectedRoom] of [
    ['zh-Hans', '小阁楼'],
    ['zh-Hant', '小閣樓'],
    ['en', 'Attic Loft']
  ]) {
    const res = handleCatDiaryVisit(new Request(
      `${origin}/visit?v=1&t=h&k=a1b2c3d4&rm=l&xrm=t&rf=4&rn=11231&lv=9&p=24&lang=${lang}`
    ));
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.match(html, new RegExp(expectedRoom), lang);
    assert.match(
      html,
      /href="catlife:\/\/visit\?v=1&amp;t=h&amp;k=a1b2c3d4&amp;rm=l&amp;xrm=t&amp;rf=4&amp;rn=11231&amp;lv=9&amp;p=24"/,
      lang
    );
    assert.match(
      html,
      /href="\/visit\?v=1&amp;t=h&amp;k=a1b2c3d4&amp;rm=l&amp;xrm=t&amp;rf=4&amp;rn=11231&amp;lv=9&amp;p=24&amp;lang=en"/,
      lang
    );
  }
});
