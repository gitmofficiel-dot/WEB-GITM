const ALLOWED_ORIGINS = new Set(['https://gitm.pages.dev']);

// Temporary circuit breaker. Re-enable only after server-side auth and quotas.
export async function onRequest({ request }) {
  const headers = new Headers({
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    Vary: 'Origin',
  });
  const origin = request.headers.get('Origin');
  if (ALLOWED_ORIGINS.has(origin)) {
    headers.set('Access-Control-Allow-Origin', origin);
    headers.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
    headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  }
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
  headers.set('Content-Type', 'application/json; charset=utf-8');
  if (request.method !== 'POST') {
    headers.set('Allow', 'POST, OPTIONS');
    return new Response(request.method === 'HEAD' ? null : JSON.stringify({ error: 'METHOD_NOT_ALLOWED' }), { status: 405, headers });
  }
  headers.set('Retry-After', '3600');
  // Do not read the body, environment, or dispatch any provider request.
  return new Response(JSON.stringify({ error: 'AI_TEMPORARILY_UNAVAILABLE' }), { status: 503, headers });
}
