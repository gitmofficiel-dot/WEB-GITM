import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../src/components/AuthForms.jsx', import.meta.url), 'utf8');

test('Google/GitHub sign-in falls back to redirect when the popup is blocked', () => {
  assert.match(src, /signInWithRedirect/);
  assert.match(src, /auth\/popup-blocked/);
  assert.match(src, /auth\/operation-not-supported-in-this-environment/);
});

test('redirect sign-in result is processed on the login page', () => {
  assert.match(src, /getRedirectResult\(auth\)/);
});

test('popup errors have readable localized messages', () => {
  assert.match(src, /auth\/popup-closed-by-user/);
  assert.match(src, /auth\/network-request-failed/);
});

test('web-storage-unsupported also uses the redirect fallback', () => {
  assert.match(src, /auth\/web-storage-unsupported/);
});
