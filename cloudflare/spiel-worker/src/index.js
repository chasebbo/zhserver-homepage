// Spieldateien aus Cloudflare R2 unter www.zhserver.de/game/survival-* ausliefern.
// Alles andere unter /game/ (README, SQL) und jede fehlende Datei kommt weiter von GitHub Pages.
// Schalter R2_LIVE: "1" = für alle aus R2, sonst nur mit dem Test-Cookie zh_r2=1.
// Der Worker speichert nichts über Besucher.

const TYPES = {
  html: 'text/html; charset=utf-8',
  js: 'application/javascript',
  wasm: 'application/wasm',
  png: 'image/png',
  pck: 'application/octet-stream',
};

function contentType(key) {
  const name = key.split('/').pop();
  if (/\.pck\.part\d+$/.test(name)) return TYPES.pck;
  const ext = name.split('.').pop().toLowerCase();
  return TYPES[ext] || 'application/octet-stream';
}

function useR2(request, env) {
  if (env.R2_LIVE === '1') return true;
  const cookie = request.headers.get('cookie') || '';
  return /(?:^|;\s*)zh_r2=1(?:;|$)/.test(cookie);
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/game/survival-') || !['GET', 'HEAD'].includes(request.method) || !useR2(request, env)) {
      return fetch(request);
    }
    const key = decodeURIComponent(url.pathname.slice(1));
    const cacheKey = new Request(url.origin + url.pathname, { method: 'GET' });
    const cache = caches.default;
    const hasRange = request.headers.has('range');
    if (!hasRange) {
      const cached = await cache.match(cacheKey);
      if (cached) {
        const response = new Response(request.method === 'HEAD' ? null : cached.body, cached);
        response.headers.set('x-zh-quelle', 'r2-cache');
        return response;
      }
    }
    const object = await env.SPIEL.get(key, { range: request.headers, onlyIf: request.headers });
    if (object === null) return fetch(request); // Rückfall: Datei fehlt in R2, GitHub Pages liefert sie.
    const headers = new Headers();
    object.writeHttpMetadata(headers);
    headers.set('content-type', contentType(key));
    headers.set('etag', object.httpEtag);
    headers.set('cache-control', 'public, max-age=31536000, immutable');
    headers.set('access-control-allow-origin', url.origin);
    headers.set('x-zh-quelle', 'r2');
    if (!('body' in object)) return new Response(null, { status: 304, headers });
    let status = 200;
    if (object.range && hasRange) {
      status = 206;
      const offset = object.range.offset ?? 0;
      const length = object.range.length ?? (object.size - offset);
      headers.set('content-range', `bytes ${offset}-${offset + length - 1}/${object.size}`);
    }
    const response = new Response(request.method === 'HEAD' ? null : object.body, { status, headers });
    if (status === 200 && request.method === 'GET') ctx.waitUntil(cache.put(cacheKey, response.clone()));
    return response;
  },
};
