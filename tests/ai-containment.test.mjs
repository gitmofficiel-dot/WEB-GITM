import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../public/_worker.js';
import { onRequest } from '../public/ai-proxy.js';

test('AI routes fail closed without provider, body or env access', async () => {
  const oldFetch = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = async () => { calls++; throw new Error('No network allowed'); };
  try {
    for (const path of ['/api/ai', '/api/chat/completions']) {
      for (const body of ['{}', 'invalid-json', JSON.stringify({ model: 'arbitrary', messages: [{ role: 'user', content: 'test' }] })]) {
        const req = new Request(`https://gitm.pages.dev${path}`, { method: 'POST', body });
        const env = new Proxy({}, { get() { throw new Error('env access'); } });
        const res = await worker.fetch(req, env);
        assert.equal(res.status, 503);
        assert.equal(res.headers.get('Cache-Control'), 'no-store');
        assert.equal(res.headers.get('Retry-After'), '3600');
        assert.equal((await res.json()).error, 'AI_TEMPORARILY_UNAVAILABLE');
        assert.equal(req.bodyUsed, false);
      }
    }
    assert.equal(calls, 0);
  } finally { globalThis.fetch = oldFetch; }
});
test('methods and narrow CORS', async () => {
  for (const origin of ['https://gitm.pages.dev', 'https://other.invalid']) {
    for (const method of ['GET', 'HEAD', 'PUT', 'DELETE', 'OPTIONS', 'POST']) {
      const req = new Request('https://gitm.pages.dev/api/ai', { method, headers: { Origin: origin } });
      const res = await onRequest({ request: req });
      assert.equal(res.status, method === 'OPTIONS' ? 204 : method === 'POST' ? 503 : 405);
      assert.equal(res.headers.get('Access-Control-Allow-Origin'), origin === 'https://gitm.pages.dev' ? origin : null);
      assert.equal(res.headers.get('Vary'), 'Origin');
    }
  }
});
test('MCP metadata and assets unchanged', async () => {
  const req = new Request('https://gitm.pages.dev/mcp');
  const mcp = await worker.fetch(req, {});
  assert.equal(mcp.status, 200);
  assert.equal((await mcp.json()).protocol, 'mcp');
  const asset = await worker.fetch(new Request('https://gitm.pages.dev/'), { ASSETS: { fetch: () => new Response('asset') } });
  assert.equal(await asset.text(), 'asset');
});
