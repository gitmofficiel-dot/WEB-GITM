import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  formatAuthError,
  shouldFallbackToRedirect,
  signInWithPopupFallback,
} from '../src/utils/authPopupFallback.js';

const authFormsSrc = readFileSync(new URL('../src/components/AuthForms.jsx', import.meta.url), 'utf8');

test('AuthForms wires up redirect fallback and getRedirectResult on mount', () => {
  assert.match(authFormsSrc, /signInWithRedirect/);
  assert.match(authFormsSrc, /getRedirectResult\(auth\)/);
  assert.match(authFormsSrc, /signInWithPopupFallback/);
});

test('shouldFallbackToRedirect matches popup-blocked, web-storage-unsupported, and unsupported environment', () => {
  assert.equal(shouldFallbackToRedirect({ code: 'auth/popup-blocked' }), true);
  assert.equal(shouldFallbackToRedirect({ code: 'auth/web-storage-unsupported' }), true);
  assert.equal(
    shouldFallbackToRedirect({ code: 'auth/operation-not-supported-in-this-environment' }),
    true
  );
  assert.equal(
    shouldFallbackToRedirect({ message: 'Firebase: Error (auth/popup-blocked).' }),
    true
  );
  assert.equal(shouldFallbackToRedirect({ code: 'auth/popup-closed-by-user' }), false);
  assert.equal(shouldFallbackToRedirect(null), false);
});

test('signInWithPopupFallback falls back to signInWithRedirect when popup is blocked', async () => {
  let redirectArgs = null;
  const auth = { name: 'mock-auth' };
  const provider = { providerId: 'google.com' };

  const outcome = await signInWithPopupFallback({
    auth,
    provider,
    signInWithPopup: async () => {
      const err = new Error('Firebase: Error (auth/popup-blocked).');
      err.code = 'auth/popup-blocked';
      throw err;
    },
    signInWithRedirect: async (a, p) => {
      redirectArgs = [a, p];
    },
  });

  assert.equal(outcome.method, 'redirect');
  assert.deepEqual(redirectArgs, [auth, provider]);
});

test('signInWithPopupFallback does not redirect when user closes the popup', async () => {
  let redirectCalled = false;

  await assert.rejects(
    () =>
      signInWithPopupFallback({
        auth: {},
        provider: {},
        signInWithPopup: async () => {
          const err = new Error('closed');
          err.code = 'auth/popup-closed-by-user';
          throw err;
        },
        signInWithRedirect: async () => {
          redirectCalled = true;
        },
      }),
    (err) => err.code === 'auth/popup-closed-by-user'
  );

  assert.equal(redirectCalled, false);
});

test('signInWithPopupFallback surfaces redirect error when fallback also fails', async () => {
  await assert.rejects(
    () =>
      signInWithPopupFallback({
        auth: {},
        provider: {},
        signInWithPopup: async () => {
          const err = new Error('blocked');
          err.code = 'auth/popup-blocked';
          throw err;
        },
        signInWithRedirect: async () => {
          const err = new Error('storage blocked');
          err.code = 'auth/web-storage-unsupported';
          throw err;
        },
      }),
    (err) => err.code === 'auth/web-storage-unsupported'
  );
});

test('formatAuthError returns localized non-raw messages and handles null errors safely', () => {
  const storageEn = formatAuthError({ code: 'auth/web-storage-unsupported' }, 'en');
  assert.doesNotMatch(storageEn, /Firebase: Error/);
  assert.doesNotMatch(storageEn, /Redirecting you/i);
  assert.match(storageEn, /storage|cookies/i);

  const popupAr = formatAuthError({ code: 'auth/popup-blocked' }, 'ar');
  assert.match(popupAr, /المتصفح/);

  const closedFr = formatAuthError({ code: 'auth/popup-closed-by-user' }, 'fr');
  assert.match(closedFr, /fermée/);

  const networkZh = formatAuthError({ code: 'auth/network-request-failed' }, 'zh');
  assert.match(networkZh, /网络错误/);

  const unknown = formatAuthError(null, 'en');
  assert.ok(unknown.length > 0);
});
