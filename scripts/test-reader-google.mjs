import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { generateKeyPair, exportJWK, SignJWT } from 'jose';
import { createStationMemberRuntime, memberFixtureCookie, memberFixturePassword } from './helpers/station-member-runtime.mjs';

const origin = 'https://wwwstationcat.org';
const client = '123-localtest.apps.googleusercontent.com';
const cookie = response => response.headers.get('set-cookie')?.split(';')[0];
test('Google identity uses the existing Station Cat reader session and preserves account boundaries', async t => {
  const { publicKey, privateKey } = await generateKeyPair('RS256');
  const jwk = { ...await exportJWK(publicKey), kid: 'local' };
  const assetRoot = fileURLToPath(new URL('../.generated/station-member-preview/', import.meta.url));
  const { mf, reader, close } = await createStationMemberRuntime({ assetRoot, googleFixture: { client, jwk } });
  t.after(close);
  for (const locale of ['zh-hant', 'en']) {
    const path = '/fixture-member-on/' + locale + '/library/?returnTo=%2Fgames%2Ffrontier-2a%2F';
    const page = await mf.dispatchFetch(origin + path);
    assert.equal(page.headers.get('Referrer-Policy'), 'strict-origin-when-cross-origin');
    assert.match(await page.text(), /name="station-google-login"/);
    const preview = await mf.dispatchFetch('https://preview.example.test' + path);
    assert.equal(preview.headers.get('Referrer-Policy'), 'same-origin');
    assert.doesNotMatch(await preview.text(), /name="station-google-login"/);
  }
  const token = (nonce, fields = {}, key = privateKey) => new SignJWT({
    sub: 'new-member', nonce, email: 'new@example.test', hd: 'example.test', email_verified: true, ...fields
  }).setProtectedHeader({ alg: 'RS256', kid: 'local' }).setIssuer('https://accounts.google.com')
    .setAudience(fields.aud || client).setIssuedAt().setExpirationTime(fields.exp || '5m').sign(key);
  async function post(step, data, cookies = '', source = origin) {
    const res = await mf.dispatchFetch(origin + '/api/readers/google/' + step, {
      method: 'POST', headers: { origin: source, cookie: cookies, 'x-station-login': 'google',
        'content-type': 'application/json' }, body: JSON.stringify(data)
    });
    assert.match(res.headers.get('cache-control'), /no-store/);
    return { ...await res.json(), cookie: cookie(res), status: res.status };
  }
  const who = async value => (await (await mf.dispatchFetch(origin + '/api/readers/session',
    { headers: { cookie: value } })).json()).account;
  const start = async (id = 0) => {
    const session = id ? memberFixtureCookie(id) : '';
    const data = { mode: id ? 'link' : 'login', accountId: id };
    const challenge = await post('start', data, session);
    assert.equal(challenge.client, client, challenge.code);
    assert.match(challenge.cookie, /^__Host-station_google=/);
    return { ...challenge, complete: async (fields = {}, extra = {}, key) => post('complete', {
      ...data, credential: await token(challenge.nonce, fields, key), ...extra
    }, [session, challenge.cookie].filter(Boolean).join('; ')) };
  };
  const original = { email: 'archivefriend@example.test', sub: 'archive', hd: undefined };
  const password = memberFixturePassword;
  assert.equal((await post('start', { mode: 'login' }, '', 'https://elsewhere.test')).status, 403);
  assert.equal((await post('start', { mode: 'link', accountId: 2 }, memberFixtureCookie(1))).status, 409);
  assert.equal((await post('start', { mode: 'login', extra: 'a'.repeat(13000) })).status, 400);
  const guest = await start();
  for (const fields of [{ aud: 'different' }, { azp: 'different' }, { nonce: 'different' },
    { email_verified: false }, { exp: 10 }]) {
    assert.equal((await guest.complete(fields)).code, 'GOOGLE_VERIFY');
  }
  const differentKey = (await generateKeyPair('RS256')).privateKey;
  assert.equal((await guest.complete({}, {}, differentKey)).code, 'GOOGLE_VERIFY');
  assert.equal((await guest.complete(original)).code, 'GOOGLE_EXISTING');
  assert.equal((await guest.complete(original)).code, 'GOOGLE_EXPIRED');
  assert.equal((await (await start()).complete({ hd: undefined })).code, 'GOOGLE_REGISTER_FIRST');
  assert.equal((await (await start()).complete({ hd: '' })).code, 'GOOGLE_REGISTER_FIRST');
  assert.equal((await (await start(2)).complete(original, { password: 'bad' })).code, 'GOOGLE_REAUTH');
  assert.equal((await (await start(1)).complete(original, { password })).code, 'GOOGLE_CONFLICT');
  const link = await start(2);
  assert.equal((await link.complete(original, { password })).linked, true);
  assert.equal((await link.complete(original, { password })).code, 'GOOGLE_EXPIRED');
  assert.equal((await (await start(1)).complete(original, { password })).code, 'GOOGLE_CONFLICT');
  const known = await (await start()).complete({ ...original, email: 'changed@example.test' });
  assert.equal((await who(known.cookie)).id, 2);
  assert.equal((await reader.prepare('SELECT balance_credits FROM reader_credit_accounts WHERE account_id=2').first()).balance_credits, 23);
  assert.equal((await reader.prepare('SELECT revision FROM reader_game_saves WHERE account_id=2').first()).revision, 4);
  await reader.prepare("UPDATE reader_accounts SET status='disabled' WHERE id=2").run();
  assert.equal((await (await start()).complete(original)).code, 'GOOGLE_INACTIVE');

  await reader.prepare("INSERT INTO reader_totp_credentials(account_id,secret_base32,enabled_at) VALUES(1,'JBSWY3DPEHPK3PXP',CURRENT_TIMESTAMP)").run();
  assert.equal((await (await start(1)).complete({ sub: 'with-totp' }, { password })).code, 'GOOGLE_REAUTH');

  const signup = await start();
  const attempts = await Promise.all([signup.complete(), signup.complete()]);
  assert.deepEqual(attempts.map(item => item.status).sort(), [200, 401]);
  const fresh = await who(attempts.find(item => item.ok).cookie);
  assert.equal(fresh.googleOnly, true);
  assert.equal(fresh.email, 'new@example.test');
  assert.equal((await who((await (await start()).complete()).cookie)).id, fresh.id);
  assert.equal((await reader.prepare('SELECT count(*) n FROM reader_accounts').first()).n, 4);
  const gmail = await (await start()).complete({ hd: undefined, email: 'station.test@gmail.com', sub: 'gmail' });
  assert.equal((await who(gmail.cookie)).googleOnly, true);
});
