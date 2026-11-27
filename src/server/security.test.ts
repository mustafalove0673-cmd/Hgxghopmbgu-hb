import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AdminTokenService,
  SlidingWindowRateLimiter,
  extractBearerToken,
  hashPasscode,
  isValidWorkflowStatus,
  validatePasscodeStrength,
  verifyConstantTimeSecret,
  verifyPasscodeHash,
} from './security.ts';

test('scrypt passcode hashing verifies matching passcodes and rejects mismatches', () => {
  const stored = hashPasscode('GunesTesisat2026!');
  assert.equal(verifyPasscodeHash('GunesTesisat2026!', stored), true);
  assert.equal(verifyPasscodeHash('WrongPasscode123', stored), false);
  assert.equal(verifyPasscodeHash('', stored), false);
});

test('validatePasscodeStrength enforces minimum and maximum length bounds', () => {
  assert.equal(validatePasscodeStrength('short').valid, false);
  assert.equal(validatePasscodeStrength('ValidPass123').valid, true);
  assert.equal(validatePasscodeStrength('a'.repeat(130)).valid, false);
});

test('constant-time env passcode comparison matches exact secret only', () => {
  assert.equal(verifyConstantTimeSecret('AnkaraSecret#99', 'AnkaraSecret#99'), true);
  assert.equal(verifyConstantTimeSecret('AnkaraSecret#98', 'AnkaraSecret#99'), false);
  assert.equal(verifyConstantTimeSecret('', 'AnkaraSecret#99'), false);
});

test('AdminTokenService signs, verifies, expires, and revokes Bearer tokens', () => {
  const svc = new AdminTokenService('test-signing-secret-at-least-16-chars');
  const t0 = 1_700_000_000_000;
  const { token } = svc.issue(t0);

  const verified = svc.verify(token, t0 + 1000);
  assert.ok(verified);
  assert.equal(verified?.sub, 'admin');

  // Tampered payload rejected
  const [payloadPart, sigPart] = token.split('.');
  const tampered = `${payloadPart}x.${sigPart}`;
  assert.equal(svc.verify(tampered, t0 + 1000), null);

  // Expired token rejected
  assert.equal(svc.verify(token, t0 + 9 * 60 * 60 * 1000), null);

  // Revoked token rejected immediately
  assert.equal(svc.revoke(token, t0 + 2000), true);
  assert.equal(svc.verify(token, t0 + 2500), null);
});

test('extractBearerToken parses well-formed Bearer headers and rejects malformed ones', () => {
  assert.equal(extractBearerToken('Bearer abc.def_123'), 'abc.def_123');
  assert.equal(extractBearerToken('Basic abc123'), null);
  assert.equal(extractBearerToken('Bearer invalid space'), null);
  assert.equal(extractBearerToken(undefined), null);
});

test('SlidingWindowRateLimiter enforces per-key request budgets and resets after window', () => {
  const limiter = new SlidingWindowRateLimiter({ maxRequests: 3, windowMs: 10_000 });
  const start = 100_000;

  assert.equal(limiter.check('1.2.3.4', start).allowed, true);
  assert.equal(limiter.check('1.2.3.4', start + 100).allowed, true);
  assert.equal(limiter.check('1.2.3.4', start + 200).allowed, true);

  const blocked = limiter.check('1.2.3.4', start + 300);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSeconds >= 1);

  // Another IP is unaffected
  assert.equal(limiter.check('5.6.7.8', start + 300).allowed, true);

  // After window expires, requests are allowed again
  assert.equal(limiter.check('1.2.3.4', start + 10_500).allowed, true);
});

test('isValidWorkflowStatus only accepts known admin workflow statuses', () => {
  assert.equal(isValidWorkflowStatus('received'), true);
  assert.equal(isValidWorkflowStatus('contacted'), true);
  assert.equal(isValidWorkflowStatus('completed'), true);
  assert.equal(isValidWorkflowStatus('deleted'), false);
});
