import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  PRELOAD_RELOAD_KEY,
  PRELOAD_CLEAR_DELAY_MS,
  handlePreloadError,
  clearPreloadReloadFlag,
  installPreloadRecovery,
} from '../src/utils/preloadRecovery.js';

const mainSrc = readFileSync(new URL('../src/main.jsx', import.meta.url), 'utf8');
const ebSrc = readFileSync(new URL('../src/components/AppErrorBoundary.jsx', import.meta.url), 'utf8');

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
}

test('app is wrapped in AppErrorBoundary and installs preload recovery', () => {
  assert.match(mainSrc, /<AppErrorBoundary>/);
  assert.match(mainSrc, /installPreloadRecovery\(\)/);
  assert.match(ebSrc, /getDerivedStateFromError/);
  assert.match(ebSrc, /role="alert"/);
});

test('handlePreloadError reloads once per session and prevents reload loops', () => {
  const store = createMemoryStorage();
  let reloads = 0;
  let prevented = 0;
  const event = { preventDefault: () => { prevented += 1; } };

  const first = handlePreloadError({ event, getStorage: () => store, reload: () => { reloads += 1; } });
  assert.equal(first, true);
  assert.equal(reloads, 1);
  assert.equal(prevented, 1);
  assert.equal(store.getItem(PRELOAD_RELOAD_KEY), '1');

  const second = handlePreloadError({ event, getStorage: () => store, reload: () => { reloads += 1; } });
  assert.equal(second, false);
  assert.equal(reloads, 1);
  assert.equal(prevented, 1);
});

test('clearPreloadReloadFlag allows a subsequent auto-reload after healthy uptime', () => {
  const store = createMemoryStorage();
  let reloads = 0;

  assert.equal(handlePreloadError({ getStorage: () => store, reload: () => { reloads += 1; } }), true);
  assert.equal(clearPreloadReloadFlag(() => store), true);
  assert.equal(store.getItem(PRELOAD_RELOAD_KEY), null);
  assert.equal(handlePreloadError({ getStorage: () => store, reload: () => { reloads += 1; } }), true);
  assert.equal(reloads, 2);
});

test('preload recovery does not throw or loop when sessionStorage is blocked', () => {
  let reloads = 0;
  const throwingGetter = () => {
    throw new Error('SecurityError');
  };

  assert.equal(handlePreloadError({ getStorage: throwingGetter, reload: () => { reloads += 1; } }), false);
  assert.equal(clearPreloadReloadFlag(throwingGetter), false);
  assert.equal(reloads, 0);
});

test('installPreloadRecovery wires vite:preloadError and schedules 10s healthy flag clear', () => {
  const store = createMemoryStorage();
  store.setItem(PRELOAD_RELOAD_KEY, '1');
  const listeners = new Map();
  let scheduledDelay = null;
  let scheduledFn = null;
  let reloads = 0;

  const target = {
    addEventListener: (type, fn) => listeners.set(type, fn),
    removeEventListener: (type) => listeners.delete(type),
  };

  installPreloadRecovery({
    target,
    getStorage: () => store,
    reload: () => { reloads += 1; },
    schedule: (fn, delay) => {
      scheduledFn = fn;
      scheduledDelay = delay;
      return 1;
    },
  });

  assert.equal(scheduledDelay, PRELOAD_CLEAR_DELAY_MS);
  assert.equal(typeof listeners.get('vite:preloadError'), 'function');

  // Before 10s clear, flag is still set so no reload happens
  listeners.get('vite:preloadError')({});
  assert.equal(reloads, 0);

  // After 10s healthy uptime, flag clears and a later deploy error reloads once
  scheduledFn();
  assert.equal(store.getItem(PRELOAD_RELOAD_KEY), null);
  listeners.get('vite:preloadError')({});
  assert.equal(reloads, 1);
});
