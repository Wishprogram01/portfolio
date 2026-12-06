import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildClearSessionCookieHeader,
  buildSessionCookieHeader,
  createSessionToken,
  hashPassword,
  isTrustedMutationOrigin,
  parseCookies,
  SESSION_COOKIE_NAME,
  verifyPasswordHash,
  verifyPlainPassword,
  verifySessionToken,
} from './auth';

test('signed session token verifies with matching secret and fails on tamper or expiry', () => {
  const secret = 'test-session-secret-with-plenty-of-entropy-123456';
  const now = 1_700_000_000_000;
  const token = createSessionToken(secret, now, 3600);

  assert.equal(verifySessionToken(token, secret, now + 1000), true);
  assert.equal(verifySessionToken(token, 'wrong-secret', now + 1000), false);
  assert.equal(verifySessionToken(token + 'x', secret, now + 1000), false);
  assert.equal(verifySessionToken(token, secret, now + 3601 * 1000), false);
});

test('password hashing and timing-safe verification work correctly', () => {
  const hash = hashPassword('MyStrongPass123!');
  assert.equal(verifyPasswordHash('MyStrongPass123!', hash), true);
  assert.equal(verifyPasswordHash('WrongPass123!', hash), false);

  assert.equal(verifyPlainPassword('secret-admin', 'secret-admin'), true);
  assert.equal(verifyPlainPassword('secret-admi', 'secret-admin'), false);
});

test('cookie serialization and parsing preserve httpOnly signed session', () => {
  const header = buildSessionCookieHeader('abc.def');
  assert.match(header, /HttpOnly/);
  assert.match(header, /Secure/);
  assert.match(header, /SameSite=None/);
  assert.match(header, /Partitioned/);

  const parsed = parseCookies(`foo=bar; ${SESSION_COOKIE_NAME}=abc.def`);
  assert.equal(parsed[SESSION_COOKIE_NAME], 'abc.def');

  const cleared = buildClearSessionCookieHeader();
  assert.match(cleared, /Max-Age=0/);
});

test('CSRF origin validation accepts same-origin or fetch header and rejects foreign origins', () => {
  assert.equal(
    isTrustedMutationOrigin({
      origin: 'https://darwisy.vercel.app',
      host: 'darwisy.vercel.app',
    }),
    true
  );
  assert.equal(
    isTrustedMutationOrigin({
      origin: 'https://evil.example',
      host: 'darwisy.vercel.app',
    }),
    false
  );
  assert.equal(
    isTrustedMutationOrigin({
      xRequestedWith: 'fetch',
      host: 'darwisy.vercel.app',
    }),
    true
  );
});
