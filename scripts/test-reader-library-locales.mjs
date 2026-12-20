import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { vipMembershipCopy } from '../src/data/vip-membership.js';
import {
  getReaderErrorMessageKey,
  getReaderLibraryMessages,
  getReaderLibraryPath,
  readerErrorMessageKeys,
  readerLibraryClientMessages,
  readerLibraryPaths
} from '../src/data/reader-library-client.js';

const locales = ['en', 'ja', 'zh-Hant', 'zh-Hans'];
const expectedPaths = {
  en: '/en/library/',
  ja: '/ja/library/',
  'zh-Hant': '/zh-hant/library/',
  'zh-Hans': '/zh-hans/library/'
};

assert.deepEqual(readerLibraryPaths, expectedPaths);
for (const locale of locales) {
  assert.equal(getReaderLibraryPath(locale), expectedPaths[locale]);
}

const referenceKeys = Object.keys(readerLibraryClientMessages.en).sort();
for (const locale of locales) {
  const messages = getReaderLibraryMessages(locale);
  assert.match(vipMembershipCopy[locale].name, /VIP/);
  assert.deepEqual(Object.keys(vipMembershipCopy[locale]).sort(), Object.keys(vipMembershipCopy.en).sort());
  for (const key of ['membershipActive', 'membershipInactive', 'membershipRule', 'redeemMembership', 'renewMembership', 'membershipRedeeming', 'membershipRedeemed', 'membershipRedeemFailed']) {
    assert.match(messages[key], /VIP/, `${locale}.${key} must use the VIP name`);
  }
  assert.deepEqual(Object.keys(messages).sort(), referenceKeys, `${locale} must expose the full client message set`);
  for (const key of referenceKeys) {
    assert.ok(String(messages[key]).trim(), `${locale}.${key} must not be empty`);
  }
}

assert.equal(getReaderLibraryMessages('en').membershipActive, 'VIP membership active');
for (const [locale, reading, unlock] of [
  ['zh-Hant', /目前提供小說閱讀/, /單獨解鎖指定小說章節/],
  ['zh-Hans', /目前提供小说阅读/, /单独解锁指定小说章节/],
  ['en', /Currently includes fiction reading/, /unlock individual fiction chapters/],
  ['ja', /現在は小説の閲覧に対応/, /小説を章ごと/]
]) {
  const copy = vipMembershipCopy[locale];
  assert.match(copy.readingDescription, reading);
  assert.match(copy.useIntro, unlock);
  assert.doesNotMatch(JSON.stringify(copy), /music|音樂|音乐|音楽|楽曲/i);
}
for (const message of Object.values(getReaderLibraryMessages('ja'))) {
  assert.doesNotMatch(message, /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]VIP/u);
}
assert.equal(getReaderLibraryMessages('ja').paymentCancelled, '支払いはキャンセルされました。Station Points は変更されていません。');
assert.equal(getReaderLibraryMessages('zh-Hans').bookmarkDeleted, '书签已删除。');
assert.equal(getReaderLibraryMessages('zh-Hant').totpBound, '兩步驗證器已綁定。');

for (const [code, key] of Object.entries(readerErrorMessageKeys)) {
  assert.equal(getReaderErrorMessageKey(code), key);
  for (const locale of locales) {
    assert.ok(getReaderLibraryMessages(locale)[key], `${code} must resolve for ${locale}`);
  }
}

const [librarySource, chapterSource, globalStyles] = await Promise.all([
  readFile(new URL('../src/components/ReaderLibraryPage.astro', import.meta.url), 'utf8'),
  readFile(new URL('../src/components/SerialChapterPage.astro', import.meta.url), 'utf8'),
  readFile(new URL('../src/styles/global.css', import.meta.url), 'utf8')
]);

assert.match(librarySource, /messages:\s*getReaderLibraryMessages\(lang\)/);
assert.match(librarySource, /errorMessageKeys:\s*readerErrorMessageKeys/);
assert.match(librarySource, /const localizedApiMessage =/);
assert.match(librarySource, /formatReaderMessage\('paymentReturnedPending'\)/);
assert.doesNotMatch(librarySource, /USDT|USDC|FDUSD|reader-pay-chip|reader-pay-currency/);
assert.equal(
  (librarySource.match(/chapterCostFallback:/g) || []).length,
  locales.length,
  'Every Member Center locale must provide a safe chapter-cost fallback'
);
const libraryServerMarkup = librarySource.slice(
  librarySource.indexOf('<LibraryLayout'),
  librarySource.indexOf('  <script>')
);
assert.match(libraryServerMarkup, /id="reader-credit-cost">\{copy\.chapterCostFallback\}<\/p>/);
assert.doesNotMatch(
  libraryServerMarkup,
  /id="reader-credit-cost">\{copy\.chapterCost\}<\/p>/,
  'Server-rendered Member Center markup must not expose the {cost} template'
);
assert.doesNotMatch(
  librarySource.slice(librarySource.indexOf('<script>')),
  /[\u4e00-\u9fff]/,
  'Member Center runtime script must not contain fixed Chinese UI copy'
);
assert.match(libraryServerMarkup, /class="reader-auth-shell" id="reader-auth-shell"/);
assert.match(libraryServerMarkup, /data-reader-view-panel="overview"/);
assert.match(libraryServerMarkup, /data-reader-view-panel="points"/);
assert.match(libraryServerMarkup, /data-reader-view-panel="shelf"/);
assert.match(libraryServerMarkup, /data-reader-view-panel="security"/);
assert.match(libraryServerMarkup, /class="reader-mobile-nav"/);
assert.match(libraryServerMarkup, /id="reader-checkout-dialog"/);
assert.match(libraryServerMarkup, /role="tab"[^>]+aria-controls="reader-shelf-panel-unlocked"/);
assert.match(libraryServerMarkup, /role="tab"[^>]+aria-controls="reader-shelf-panel-history"/);
assert.match(libraryServerMarkup, /role="tabpanel"[^>]+aria-labelledby="reader-shelf-tab-unlocked"/);
assert.match(libraryServerMarkup, /role="tabpanel"[^>]+aria-labelledby="reader-shelf-tab-history"/);
assert.match(libraryServerMarkup, /data-reader-view="overview" aria-current="true"/);
assert.match(librarySource, /renderCreditLedger\(Array\.isArray\(data\.ledger\)/);
assert.match(librarySource, /typeof checkoutDialog\.showModal === 'function'/);
assert.match(librarySource, /checkoutConfirm\.click\(\)/);
assert.match(librarySource, /credits: pendingCreditPack\.credits/);
assert.doesNotMatch(librarySource, /form\.hidden = false/);
assert.doesNotMatch(librarySource, /aria-current=['"]page['"]/);
assert.doesNotMatch(
  libraryServerMarkup,
  />\s*(?:60|8)\s*Station Points\s*</,
  'Reference-only sample balances and pack values must not be exposed in the real Member Center'
);
assert.match(globalStyles, /\.reader-auth-intro\s*\{[^}]*order:\s*2;/s);
assert.match(globalStyles, /\.reader-auth-card-wrap\s*\{[^}]*order:\s*1;/s);

assert.match(chapterSource, /const libraryPath = getReaderLibraryPath\(locale\)/);
assert.match(chapterSource, /href=\{libraryReturnHref\}/);
assert.match(chapterSource, /define:vars=\{\{ bookmarkCopy, libraryPath,/);
assert.match(chapterSource, /define:vars=\{\{ interactionCopy,[^\n]+libraryPath,/);
assert.match(chapterSource, /define:vars=\{\{ accessGateCopy, libraryPath \}\}/);
assert.doesNotMatch(chapterSource, /href="\/library\/"/);
assert.doesNotMatch(chapterSource, /window\.location\.href = `\/library\//);

console.log('reader library locale checks passed');

// Reuse the existing public refund policy verbatim; music does not create a new refund rule.
const { musicNotices } = await import('../src/data/music-notices.js');
const pointsSource = await readFile(new URL('../src/components/StationPointsPage.astro', import.meta.url), 'utf8');
assert.deepEqual(Object.keys(musicNotices).sort(), locales.slice().sort());
for (const locale of locales) {
  assert.ok(pointsSource.includes(musicNotices[locale].refund), `${locale}: music refund wording must match the existing points policy`);
}
