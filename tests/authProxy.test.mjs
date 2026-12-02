import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import worker from '../public/_worker.js';

const workerSrc = readFileSync(new URL('../public/_worker.js', import.meta.url), 'utf8');
const viteConfigSrc = readFileSync(new URL('../vite.config.js', import.meta.url), 'utf8');

test('worker proxies /__/auth/* and /__/firebase/* to Firebase auth host preserving query and manual redirects', async () => {
  const originalFetch = globalThis.fetch;
  const captured = [];
  let assetsCalled = false;

  globalThis.fetch = async (req) => {
    captured.push(req);
    return new Response('ok', { status: 302, headers: { location: 'https://accounts.google.com/' } });
  };

  const env = {
    ASSETS: {
      fetch: async () => {
        assetsCalled = true;
        return new Response('asset');
      },
    },
  };

  try {
    const authRes = await worker.fetch(
      new Request('https://gitm.pages.dev/__/auth/handler?apiKey=abc&state=123', {
        method: 'GET',
        headers: { host: 'gitm.pages.dev', 'x-test': '1' },
      }),
      env
    );
    assert.equal(authRes.status, 302);
    assert.equal(captured[0].url, 'https://gitm-1b637.firebaseapp.com/__/auth/handler?apiKey=abc&state=123');
    assert.equal(captured[0].redirect, 'manual');
    assert.equal(captured[0].headers.get('host'), null);
    assert.equal(captured[0].headers.get('x-test'), '1');

    const fbRes = await worker.fetch(
      new Request('https://gitm.pages.dev/__/firebase/init.json', { method: 'GET' }),
      env
    );
    assert.equal(fbRes.status, 302);
    assert.equal(captured[1].url, 'https://gitm-1b637.firebaseapp.com/__/firebase/init.json');
    assert.equal(assetsCalled, false);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('worker forwards POST body for /__/auth/* without throwing', async () => {
  const originalFetch = globalThis.fetch;
  let capturedReq = null;
  globalThis.fetch = async (req) => {
    capturedReq = req;
    return new Response('posted', { status: 200 });
  };

  try {
    const res = await worker.fetch(
      new Request('https://gitm.pages.dev/__/auth/handler', {
        method: 'POST',
        headers: { 'content-type': 'application/x-www-form-urlencoded' },
        body: 'code=xyz',
      }),
      { ASSETS: { fetch: async () => new Response('asset') } }
    );
    assert.equal(res.status, 200);
    assert.equal(capturedReq.method, 'POST');
    assert.equal(await capturedReq.text(), 'code=xyz');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('worker keeps non-auth routes on ASSETS and other handlers', async () => {
  const originalFetch = globalThis.fetch;
  let upstreamCalled = false;
  let assetsCalled = false;

  globalThis.fetch = async () => {
    upstreamCalled = true;
    return new Response('upstream');
  };

  try {
    const res = await worker.fetch(new Request('https://gitm.pages.dev/login'), {
      ASSETS: {
        fetch: async () => {
          assetsCalled = true;
          return new Response('spa', { status: 200 });
        },
      },
    });
    assert.equal(res.status, 200);
    assert.equal(assetsCalled, true);
    assert.equal(upstreamCalled, false);
    assert.match(workerSrc, /handleMcp/);
    assert.match(workerSrc, /env\.ASSETS\.fetch/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('PWA Workbox navigateFallbackDenylist excludes /__/ auth helper paths', () => {
  assert.match(viteConfigSrc, /navigateFallbackDenylist:\s*\[[^\]]*\/\^\\\/__\\\//);
});
