const redirectStatus = 302;
export const assetDirectory = "_hbnets_content";
const assetPrefix = `/${assetDirectory}`;
const metricsHost = "hbnets-site.lucaacsd.chatgpt.site";
const metricsDashboard = "https://metricas-internas.lucaacsd.chatgpt.site";
const metricsOrigins = new Set(["https://hbnets.com.br", `https://${metricsHost}`]);

async function relayMetrics(request, env) {
  const origin = request.headers.get("Origin");
  if (!metricsOrigins.has(origin)) return new Response(null, { status: 403 });
  const headers = { "Access-Control-Allow-Origin": origin, "Vary": "Origin", "Cache-Control": "no-store" };
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: { ...headers, "Access-Control-Allow-Methods": "POST", "Access-Control-Allow-Headers": "Content-Type" } });
  }
  if (request.method !== "POST") return new Response(null, { status: 405, headers });
  if (!env.HB_METRICS_SERVICE_TOKEN || env.HB_METRICS_SITE !== metricsDashboard) {
    return new Response(null, { status: 503, headers });
  }
  const max = 24000;
  if (!request.body || Number(request.headers.get("Content-Length")) > max) return new Response(null, { status: 413, headers });
  const reader = request.body.getReader();
  const contents = new Uint8Array(max);
  let size = 0;
  while (true) {
    const next = await reader.read();
    if (next.done) break;
    if (size + next.value.length > max) {
      await reader.cancel();
      return new Response(null, { status: 413, headers });
    }
    contents.set(next.value, size);
    size += next.value.length;
  }
  try {
    const upstream = await fetch(metricsDashboard + "/api/ingest", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-HB-Metrics": "collect-v1", "OAI-Sites-Authorization": `Bearer ${env.HB_METRICS_SERVICE_TOKEN}` },
      body: contents.slice(0, size),
      redirect: "manual",
      signal: AbortSignal.timeout(4500),
    });
    const status = [204, 400, 413, 429].includes(upstream.status) ? upstream.status : 503;
    return new Response(null, { status, headers });
  } catch {
    return new Response(null, { status: 503, headers });
  }
}

function assetUrl(requestUrl, pathname = requestUrl.pathname) {
  const url = new URL(requestUrl);
  url.pathname = assetPrefix + pathname;
  return url;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === "www.hbnets.com.br") {
      const pathAndQuery = url.href.slice(url.origin.length);
      return new Response(null, {
        status: redirectStatus,
        headers: {
          Location: `https://hbnets.com.br${pathAndQuery}`,
          "Cache-Control": "no-store"
        }
      });
    }
    if (url.pathname === "/api/hb-metrics") {
      return url.hostname === metricsHost ? relayMetrics(request, env) : new Response(null, { status: 404 });
    }

    // Sites can serve an asset before running the worker. Keep the files off
    // the public routes so the hostname check runs before serving a page.
    let response = await env.ASSETS.fetch(new Request(assetUrl(url), request));
    if (response.status === 404 && (request.method === "GET" || request.method === "HEAD")) {
      const errorPage = await env.ASSETS.fetch(new Request(assetUrl(url, "/404"), {
        method: request.method
      }));
      if (errorPage.ok) {
        response = new Response(errorPage.body, { status: 404, headers: errorPage.headers });
      }
    }

    // Confirm during the migration that assets pass through the hostname check.
    const routed = new Response(response.body, response);
    if (url.hostname === metricsHost && url.searchParams.get("hb_preview") === "1") {
      routed.headers.set("Content-Security-Policy", `frame-ancestors ${metricsDashboard} https://chatgpt.com`);
      routed.headers.set("X-Robots-Tag", "noindex");
    }
    const assetLocation = routed.headers.get("Location");
    if (assetLocation?.startsWith(`${assetPrefix}/`)) {
      routed.headers.set("Location", assetLocation.slice(assetPrefix.length));
    }
    routed.headers.append("Server-Timing", "hbnets-router");
    return routed;
  }
};
