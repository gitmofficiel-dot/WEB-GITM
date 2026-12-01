import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const w = readFileSync(new URL('../public/_worker.js', import.meta.url), 'utf8');

test('worker proxies /__/auth and /__/firebase to the Firebase auth host', () => {
  assert.match(w, /\/__\/auth\//);
  assert.match(w, /\/__\/firebase\//);
  assert.match(w, /gitm-1b637\.firebaseapp\.com/);
});

test('worker keeps its other routes', () => {
  assert.match(w, /handleMcp/);
  assert.match(w, /env\.ASSETS\.fetch/);
});
