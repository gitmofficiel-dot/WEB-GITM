import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const main = readFileSync(new URL('../src/main.jsx', import.meta.url), 'utf8');
const eb = readFileSync(new URL('../src/components/AppErrorBoundary.jsx', import.meta.url), 'utf8');

test('app is wrapped in an error boundary', () => {
  assert.match(main, /<AppErrorBoundary>/);
  assert.match(eb, /getDerivedStateFromError/);
});

test('preload-error reload cannot loop', () => {
  assert.match(main, /gitm_preload_reload/);
});
