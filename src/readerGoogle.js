import { createRemoteJWKSet, jwtVerify } from 'jose';

const keys = createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'), {
  timeoutDuration: 5500, cooldownDuration: 30000, cacheMaxAge: 3600000
});
const challengeName = '__Host-station_google';
const lifetime = 600;
const currentSecond = () => Math.floor(Date.now() / 1000);
const issuers = ['https://accounts.google.com', 'accounts.google.com'];

// GIS JavaScript callback. The browser sends our same-origin JSON request, not
// Google's cross-site HTML POST. Bind the signed nonce to this browser, operation
// and (for linking) the specific reader session that requested the button.
export async function verifyGoogleCredential(token, client, nonce, keySet = keys) {
  const { payload } = await jwtVerify(token, keySet, {
    issuer: issuers, audience: client, algorithms: ['RS256'],
    requiredClaims: ['exp', 'iat', 'sub', 'nonce', 'email'], maxTokenAge: '10m', clockTolerance: 5
  });
  if (payload.aud !== client || (payload.azp !== undefined && payload.azp !== client) ||
      payload.nonce !== nonce || payload.email_verified !== true ||
      typeof payload.email !== 'string' || payload.email.length > 254 ||
      typeof payload.sub !== 'string' || !/^[!-~]{1,255}$/.test(payload.sub)) throw Error('identity');
  const email = payload.email.trim().toLowerCase();
  // For third-party mail Google may have verified the address only at signup.
  // Only Gmail and hosted Workspace accounts can establish a new reader email.
  const authoritative = email.endsWith('@gmail.com') ||
    (typeof payload.hd === 'string' && /^[a-z0-9.-]+\.[a-z0-9-]+$/i.test(payload.hd));
  return { sub: payload.sub, email, authoritative };
}

export function googleReaderRoutes({ privateJson, getCookie, makeCookie, randomToken, sha256Hex, readBody,
  getReaderFromSession, verifyMobileReaderIdentity, createReaderSession, readerSessionCookieName, isEmail }) {
  const fail = (code, status = 400) => privateJson({ ok: false, code }, { status });
  return async (request, env) => {
    const url = new URL(request.url);
    const client = env.READER_GOOGLE_CLIENT_ID;
    if (!env.WAITLIST_DB || !/^[0-9]+-[a-zA-Z0-9_-]+\.apps\.googleusercontent\.com$/.test(client) ||
        url.origin !== 'https://wwwstationcat.org') return fail('GOOGLE_DISABLED', 404);
    if (request.method !== 'POST' || request.headers.get('Origin') !== url.origin ||
        request.headers.get('X-Station-Login') !== 'google' ||
        request.headers.get('Content-Type')?.split(';')[0].trim() !== 'application/json') {
      return fail('GOOGLE_ORIGIN', 403);
    }
    try {
      let body;
      try { body = JSON.parse((await readBody(request))?.text); }
      catch { return fail('GOOGLE_INPUT'); }
      const mode = body?.mode;
      if (!['link', 'login'].includes(mode)) return fail('GOOGLE_INPUT');
      const session = await getReaderFromSession(request, env, { touch: false });
      if ((mode === 'link') !== Boolean(session) || (session && session.account_id !== body.accountId)) {
        return fail('GOOGLE_SESSION', 409);
      }
      const db = env.WAITLIST_DB.withSession('first-primary');
      const digest = secret => sha256Hex(JSON.stringify([client, mode, session?.session_id, secret]));
      if (url.pathname === '/api/readers/google/start') {
        if (session) {
          const linked = await db.prepare('SELECT 1 FROM reader_google_identities WHERE account_id=?').bind(session.account_id).first();
          if (linked) return privateJson({ ok: true, linked: true });
          if (!session.username) return fail('GOOGLE_PASSWORD_REQUIRED', 403);
        }
        const secret = currentSecond() + '.' + randomToken();
        return privateJson({ ok: true, client, nonce: await digest(secret) }, {
          headers: { 'Set-Cookie': makeCookie(challengeName, secret, request, { maxAge: lifetime }) }
        });
      }
      if (url.pathname !== '/api/readers/google/complete') return fail('GOOGLE_INPUT', 404);
      const secret = getCookie(request, challengeName);
      const expires = Number(secret.split('.')[0]) + lifetime;
      if (!/^\d{10}\.[A-Za-z0-9_-]{43}$/.test(secret) || expires <= currentSecond() ||
          expires > currentSecond() + lifetime || typeof body.credential !== 'string' ||
          body.credential.length > 8192) return fail('GOOGLE_EXPIRED', 401);
      const nonce = await digest(secret);
      let profile;
      try { profile = await verifyGoogleCredential(body.credential, client, nonce); }
      catch { return fail('GOOGLE_VERIFY', 401); }
      const { sub, email } = profile;
      if (!isEmail(email)) return fail('GOOGLE_VERIFY', 401);

      // Consume before any mutation, including password or authenticator checks.
      const used = await db.batch([
        db.prepare('DELETE FROM reader_google_receipts WHERE expires_at<=?').bind(currentSecond()),
        db.prepare('INSERT OR IGNORE INTO reader_google_receipts(nonce,expires_at) VALUES (?,?)').bind(nonce, expires)
      ]);
      if (used[1].meta.changes !== 1) return fail('GOOGLE_EXPIRED', 401);
      const known = await db.prepare(`SELECT a.id, a.status FROM reader_google_identities g
          JOIN reader_accounts a ON a.id=g.account_id WHERE g.google_sub=?`).bind(sub).first();
      if (session) {
        if (known) return fail('GOOGLE_CONFLICT', 409);
        const owner = await verifyMobileReaderIdentity(env, { password: body.password, totpCode: body.totpCode }, session.account_id);
        if (!owner) return fail('GOOGLE_REAUTH', 403);
        // Re-check active session and credential versions in the same write.
        const linked = await db.prepare(`INSERT INTO reader_google_identities(google_sub,account_id)
          SELECT ?,a.id FROM reader_accounts a JOIN reader_sessions s ON s.account_id=a.id
          JOIN reader_password_credentials p ON p.account_id=a.id
          LEFT JOIN reader_totp_credentials t ON t.account_id=a.id
          WHERE a.id=? AND a.status='active' AND s.id=? AND s.revoked_at IS NULL
          AND s.expires_at>CURRENT_TIMESTAMP AND p.password_hash=?
          AND coalesce(t.enabled_at,'')=? AND coalesce(t.disabled_at,'')=?
          AND NOT EXISTS (SELECT 1 FROM reader_accounts WHERE normalized_email=? AND id<>a.id)`)
          .bind(sub, session.account_id, session.session_id, owner.passwordVersion,
            ...JSON.parse(owner.totpVersion), email).run();
        if (linked.meta.changes !== 1) return fail('GOOGLE_CONFLICT', 409);
        return privateJson({ ok: true, linked: true });
      }
      let id = known?.id;
      if (known && known.status !== 'active') return fail('GOOGLE_INACTIVE', 403);
      if (!known) {
        // Never upsert a pre-existing account, including passwordless or disabled
        // accounts. Concurrent registrations cannot claim another reader's ID.
        if (await db.prepare('SELECT 1 FROM reader_accounts WHERE normalized_email=?').bind(email).first()) {
          return fail('GOOGLE_EXISTING', 409);
        }
        if (!profile.authoritative) return fail('GOOGLE_REGISTER_FIRST', 409);
        const created = await db.batch([
          db.prepare('INSERT INTO reader_accounts(email,normalized_email) VALUES (?,?) RETURNING id').bind(email,email),
          db.prepare(`INSERT INTO reader_google_identities(google_sub,account_id)
            SELECT ?,id FROM reader_accounts WHERE normalized_email=?`).bind(sub,email)
        ]);
        id = created[0].results[0].id;
      }
      const token = await createReaderSession(db, id, request);
      return privateJson({ ok: true, authenticated: true }, {
        headers: { 'Set-Cookie': makeCookie(readerSessionCookieName, token, request) }
      });
    } catch (error) {
      if (/UNIQUE constraint failed/.test(error?.message)) return fail('GOOGLE_CONFLICT', 409);
      return fail('GOOGLE_UNAVAILABLE', 503);
    }
  };
}
