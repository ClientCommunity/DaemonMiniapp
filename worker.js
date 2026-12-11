export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    let response = await env.ASSETS.fetch(request);

    // If file not found and doesn't have an extension, fallback to index.html for SPA routing
    if (response.status === 404 && !url.pathname.includes('.')) {
      const indexReq = new Request(new URL('/', request.url), request);
      response = await env.ASSETS.fetch(indexReq);
    }

    // Ensure correct Content-Type headers for browser module loading
    const newHeaders = new Headers(response.headers);
    if (url.pathname.endsWith('.js') || url.pathname.endsWith('.mjs')) {
      newHeaders.set('content-type', 'application/javascript; charset=utf-8');
    } else if (url.pathname.endsWith('.css')) {
      newHeaders.set('content-type', 'text/css; charset=utf-8');
    } else if (url.pathname.endsWith('.json')) {
      newHeaders.set('content-type', 'application/json; charset=utf-8');
    } else if (url.pathname.endsWith('.html') || !url.pathname.includes('.')) {
      newHeaders.set('content-type', 'text/html; charset=utf-8');
    }

    // Cache control for immutable hashed assets
    if (url.pathname.startsWith('/assets/')) {
      newHeaders.set('cache-control', 'public, max-age=31536000, immutable');
    }

    // Serve route-specific SEO metadata for /docs so crawlers (Bing/Google) do not treat it as a duplicate of /
    if (url.pathname === '/docs' || url.pathname === '/docs/') {
      newHeaders.set('content-type', 'text/html; charset=utf-8');
      let html = await response.text();
      html = html
        .replace(
          /<title>[\s\S]*?<\/title>/i,
          '<title>DaemonX API v1 — Virtual OTP &amp; Telegram API Docs</title>'
        )
        .replace(
          /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
          '<meta name="description" content="REST API v1 and Webhooks documentation for Daemon OTP: virtual SMS OTPs, aged Telegram .session/TData accounts, and SMM orders." />'
        )
        .replace(
          /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
          '<link rel="canonical" href="https://daemonx.in/docs" />'
        )
        .replace(
          /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
          '<meta property="og:url" content="https://daemonx.in/docs" />'
        )
        .replace(
          /<h1[^>]*>[\s\S]*?<\/h1>/i,
          '<h1 style="color:#ffffff;font-size:2rem;line-height:1.2;margin:0 0 16px;">DaemonX API v1 Documentation — Virtual OTP &amp; Telegram REST API</h1>'
        );

      return new Response(html, {
        status: response.status,
        statusText: response.statusText,
        headers: newHeaders,
      });
    }

    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers: newHeaders,
    });
  },
};
