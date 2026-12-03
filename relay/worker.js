// Market Scout price relay: a tiny Cloudflare Worker (free plan: 100,000 requests a day).
// It fetches Yahoo Finance's public chart data for ONE share at a time and passes it back
// to the Market Scout web app, adding the CORS header that lets a phone browser read it.
// It stores nothing, needs no keys, and only answers the Market Scout site.

const ALLOWED_ORIGIN = "https://lkz007.github.io";
const RANGES = new Set(["1d", "5d", "1mo", "3mo", "1y", "max"]);
const INTERVALS = new Set(["5m", "30m", "1d", "1wk", "1mo"]);

export default {
  async fetch(request, env, ctx) {
    const cors = { "Access-Control-Allow-Origin": ALLOWED_ORIGIN, "Vary": "Origin" };
    if (request.method === "OPTIONS") return new Response(null, { headers: { ...cors, "Access-Control-Allow-Methods": "GET" } });
    if (request.method !== "GET") return new Response("Only GET", { status: 405, headers: cors });

    // only the Market Scout site may use this relay
    const origin = request.headers.get("Origin");
    if (origin && origin !== ALLOWED_ORIGIN) return new Response("Not allowed", { status: 403 });

    const url = new URL(request.url);
    const m = url.pathname.match(/^\/chart\/([A-Za-z0-9.\-^=]{1,20})$/);
    const range = url.searchParams.get("range"), interval = url.searchParams.get("interval");
    if (!m || !RANGES.has(range) || !INTERVALS.has(interval)) return new Response("Bad request", { status: 400, headers: cors });

    const target = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(m[1])}?range=${range}&interval=${interval}`;
    // short cache so many taps don't hammer Yahoo: 30s for today's chart, 5 min for longer ones
    const ttl = range === "1d" ? 30 : 300;
    const cache = caches.default, key = new Request(target);
    let res = await cache.match(key);
    if (!res) {
      const up = await fetch(target, { headers: { "User-Agent": "Mozilla/5.0", "Accept": "application/json" } });
      res = new Response(up.body, { status: up.status, headers: { "Content-Type": "application/json", "Cache-Control": `public, max-age=${ttl}` } });
      if (up.ok) ctx.waitUntil(cache.put(key, res.clone()));
    }
    const out = new Response(res.body, res);
    for (const [k, v] of Object.entries(cors)) out.headers.set(k, v);
    return out;
  },
};
