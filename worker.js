const ROUTE_SEO = {
  '/docs': {
    title: 'DaemonX API v1 — Virtual OTP &amp; Telegram API Docs',
    description:
      'REST API v1 and Webhooks documentation for Daemon OTP: virtual SMS OTPs, aged Telegram .session/TData accounts, and SMM orders.',
    canonical: 'https://daemonx.in/docs',
    h1: 'DaemonX API v1 Documentation — Virtual OTP &amp; Telegram REST API',
    intro:
      'Integrate Daemon OTP into your apps, reseller panels, and Telegram bots with REST API v1 (Base URL: https://api.daemonx.in/api/v1) for instant SMS OTPs, aged Telegram .session/TData accounts, and automated SMM orders.',
    sections: [
      {
        h2: 'Authentication &amp; Rate Limits',
        body: 'Generate an API key inside Settings → Developer API and pass X-API-Key: dk_live_YOUR_API_KEY or Authorization: Bearer dk_live_... on every request. Default rate limit is 60 req/min enforced per API key and per IP address (headers: X-RateLimit-Limit, X-RateLimit-Remaining).',
      },
      {
        h2: 'Core REST Endpoints (Servers 1–5)',
        body: 'GET /balance returns Main Balance, Promo Balance, and INR/USDT exchange rate. GET /services?server=1..5 lists live inventory across Server 1 (TG Economy), Server 2 (Sessions), Server 3 (Fast OTP), Server 4 (Fresh SIM), and Server 5 (SMM). POST /orders/buy places orders with JSON payloads, GET /orders/{order_id} polls OTP or SMM status, and POST /orders/{order_id}/cancel cancels waiting Server 3/4 OTP orders for an instant atomic wallet refund.',
      },
      {
        h2: 'Real-Time Webhooks &amp; HTTP Status Codes',
        body: 'Receive signed POST callbacks (otp.received, order.cancelled) verified via HMAC-SHA256 header X-Daemon-Signature. Standard HTTP codes include 200 (Success), 400 (Invalid/Out of Stock), 401 (Unauthorized), 402 (Insufficient Balance), 403 (IP Allowlist/Forbidden), 404 (Not Found), 410 (Session Logged Out), and 429 (Rate Limit Exceeded).',
      },
    ],
    links: [
      { href: '/', label: 'Home' },
      { href: '/smm-api', label: 'SMM Panel API' },
      { href: '/virtual-otp', label: 'Virtual SMS OTP' },
      { href: '/telegram-accounts', label: 'Telegram Accounts' },
      { href: '/telegram-members', label: 'Telegram SMM' },
      { href: '/refund-policy', label: 'Refund Policy' },
    ],
  },
  '/virtual-otp': {
    title: 'Buy Virtual Phone Numbers for SMS OTP Verification | Daemon OTP',
    description:
      'Instant virtual SMS OTP numbers across 150+ countries for Telegram, WhatsApp, OpenAI, Google, and 500+ apps. <4s arrival with automated wallet refunds.',
    canonical: 'https://daemonx.in/virtual-otp',
    h1: 'Virtual Phone Numbers for Instant SMS OTP Verification',
    intro:
      'Get private carrier virtual numbers on Servers 3 &amp; 4 for Telegram, WhatsApp, OpenAI/ChatGPT, Google, Instagram, and 500+ platforms across 150+ countries — with <4s average SMS arrival and 100% automated wallet refunds if no code arrives.',
    sections: [
      {
        h2: 'Supported Platforms &amp; Per-Activation INR Pricing',
        body: 'Popular per-activation rates include Telegram Messenger OTP from ₹15 ($0.18), WhatsApp &amp; WA Business OTP from ₹18 ($0.22), OpenAI / ChatGPT / Claude OTP from ₹12 ($0.15), Google &amp; Gmail OTP from ₹16 ($0.20), Instagram &amp; Facebook OTP from ₹10 ($0.12), and Binance / Bybit Exchange OTP from ₹22 ($0.26). Funded instantly via zero-fee UPI or USDT TRC-20/BEP-20.',
      },
      {
        h2: 'Private Carrier Lines vs. Public Inboxes',
        body: 'Unlike free public SMS websites where anyone can read your verification code, Daemon OTP allocates a dedicated private carrier number to your session. Once the countdown window ends without an SMS or if you cancel before arrival, 100% of the order amount is automatically returned to your wallet.',
      },
      {
        h2: 'Virtual SMS OTP Frequently Asked Questions',
        body: 'Q: What happens if an SMS OTP code does not arrive? A: You are never charged for undelivered SMS codes — expired or cancelled waiting orders are refunded automatically. Q: Can I automate OTP purchases? A: Yes, REST API v1 (/services, /orders/buy, /orders/{id}) supports programmatic number allocation and webhook delivery.',
      },
    ],
    links: [
      { href: '/', label: 'Home' },
      { href: '/telegram-accounts', label: 'Telegram Accounts' },
      { href: '/telegram-members', label: 'Telegram SMM' },
      { href: '/smm-api', label: 'SMM Panel API' },
      { href: '/refund-policy', label: 'Refund Policy' },
      { href: '/docs', label: 'API Docs' },
    ],
  },
  '/telegram-accounts': {
    title: 'Buy Aged Telegram Accounts (.session, TData &amp; 2FA) | Daemon OTP',
    description:
      'Buy verified 2021–2025 aged Telegram accounts in .session (Pyrogram/Telethon), TData, and 2FA formats with instant ZIP bulk downloads.',
    canonical: 'https://daemonx.in/telegram-accounts',
    h1: 'Buy Aged Telegram Accounts (.session, TData &amp; 2FA)',
    intro:
      'Source clean-history Telegram accounts from Servers 1 &amp; 2 across 100+ countries with Pyrogram/Telethon .session files, Telegram Desktop TData archives, and 2FA cloud passwords — pre-screened before delivery.',
    sections: [
      {
        h2: 'Supported Formats: .session, TData, 2FA &amp; String Sessions',
        body: 'Server 1 delivers instant phone credentials + 2FA password across 100+ countries. Server 2 delivers naturally aged 2021–2025 vintage accounts in Good and Cheap tiers as downloadable .session files (Pyrogram &amp; Telethon), TData desktop folders, ZIP bulk batches (up to 500 units), or Telethon session strings via API.',
      },
      {
        h2: 'Pre-Screening, Provenance &amp; Replacement Warranty',
        body: 'Every Server 1 and Server 2 account is pre-screened for spam flags, geoblocks, and 2FA status prior to delivery. If credentials fail initial connection within the warranty window, automated replacement or wallet credit applies per our Refund &amp; Replacement Policy.',
      },
    ],
    links: [
      { href: '/', label: 'Home' },
      { href: '/virtual-otp', label: 'Virtual SMS OTP' },
      { href: '/telegram-members', label: 'Telegram SMM' },
      { href: '/refund-policy', label: 'Refund Policy' },
      { href: '/docs', label: 'API Docs' },
    ],
  },
  '/telegram-members': {
    title: 'Buy Non-Drop Telegram Channel Members &amp; SMM Growth | Daemon OTP',
    description:
      'Grow Telegram channels and groups with high-retention non-drop members, post views, and reactions. 100% passwordless with a 30-day refill guarantee.',
    canonical: 'https://daemonx.in/telegram-members',
    h1: 'Non-Drop Telegram Channel Members &amp; SMM Growth',
    intro:
      'Scale Telegram channels and groups on Server 5 with high-retention non-drop subscribers, post views, and custom emoji reactions — 100% passwordless (public link only) with a 30-day automated refill guarantee on marked packages.',
    sections: [
      {
        h2: 'Telegram SMM Pricing Units &amp; Delivery Specs',
        body: 'Server 5 services are priced transparently per 1,000 units in INR (₹) or USDT. Example: Telegram Channel Members (Non-Drop) from ₹95 per 1,000 (min 100, up to 10,000/day throughput) with 30-day refill coverage. Post views, emoji reactions, and Instagram/YouTube/X growth packages are also available.',
      },
      {
        h2: 'Passwordless Execution &amp; Reseller Automation',
        body: 'Submit only your public channel or post URL — no account login or admin password is ever required. Resellers can automate Server 5 orders in bulk via our REST API v1 (/smm-api).',
      },
    ],
    links: [
      { href: '/', label: 'Home' },
      { href: '/smm-api', label: 'SMM Panel API' },
      { href: '/virtual-otp', label: 'Virtual SMS OTP' },
      { href: '/telegram-accounts', label: 'Telegram Accounts' },
      { href: '/refund-policy', label: 'Refund Policy' },
      { href: '/docs', label: 'API Docs' },
    ],
  },
  '/smm-api': {
    title: 'SMM Panel API for Indian Resellers | Daemon OTP',
    description:
      'Automate Telegram, Instagram, YouTube, and X SMM orders via DaemonX REST API v1. INR UPI &amp; USDT billing, per-1,000 rates, and live order tracking.',
    canonical: 'https://daemonx.in/smm-api',
    h1: 'SMM Panel API for Indian Resellers &amp; Automation',
    intro:
      'Connect your reseller panel, Telegram bot, or SaaS backend to DaemonX REST API v1 (https://api.daemonx.in/api/v1). Order Server 5 Telegram members, views, Instagram, YouTube, and TikTok services with transparent per-1,000 INR billing and zero-fee UPI deposits.',
    sections: [
      {
        h2: 'API Compatibility, Billing &amp; Platform Filters',
        body: 'DaemonX uses a modern JSON REST v1 contract (X-API-Key header, GET /services?server=5&amp;platform=tg, POST /orders/buy, GET /orders/{order_id}) rather than legacy form-encoded action=add PHP scripts. Wallet deposits support zero-fee Indian UPI (GPay, PhonePe, Paytm) and USDT TRC-20/BEP-20.',
      },
      {
        h2: 'Quick Integration Flow (List, Order, Track)',
        body: 'Step 1: Call GET /services?server=5&amp;platform=tg&amp;page=1&amp;limit=20 to fetch service IDs, per-1,000 INR rates, min_qty, and max_qty. Step 2: POST /orders/buy with {"server":5,"qty":1000,"item":{"service_id":1234,"link":"https://t.me/yourchannel","price":15}}. Step 3: Poll GET /orders/SMM_&lt;id&gt; for status, start_count, charge, and remains.',
      },
    ],
    links: [
      { href: '/', label: 'Home' },
      { href: '/docs', label: 'Full API Docs' },
      { href: '/telegram-members', label: 'Telegram SMM Pricing' },
      { href: '/virtual-otp', label: 'Virtual SMS OTP' },
      { href: '/refund-policy', label: 'Refund Policy' },
    ],
  },
  '/refund-policy': {
    title: '100% Automated Refund &amp; Replacement Policy | Daemon OTP',
    description:
      'Learn how Daemon OTP protects every order: instant automated refunds for unreceived SMS OTPs, account pre-check replacement warranty, and 30-day SMM refill.',
    canonical: 'https://daemonx.in/refund-policy',
    h1: '100% Automated Refund &amp; Replacement Policy',
    intro:
      'Every purchase on Daemon OTP is protected by automated service-specific guarantees: instant wallet refunds for unreceived SMS OTPs, pre-checked Telegram account replacement warranty, and 30-day SMM refill coverage.',
    sections: [
      {
        h2: 'Virtual SMS OTP Refund Rules (Servers 3 &amp; 4)',
        body: 'If a carrier number does not receive an SMS verification code within the active countdown window, or if you cancel before an OTP arrives, 100% of the order amount is automatically credited back to your wallet balance.',
      },
      {
        h2: 'Telegram Account Replacement &amp; SMM Refill Rules',
        body: 'Server 1 &amp; 2 Telegram accounts are pre-screened prior to delivery and include replacement/credit eligibility if credentials fail initial connection. Server 5 SMM packages marked with a 30-day refill guarantee automatically replenish drops within the coverage period.',
      },
    ],
    links: [
      { href: '/', label: 'Home' },
      { href: '/virtual-otp', label: 'Virtual SMS OTP' },
      { href: '/telegram-accounts', label: 'Telegram Accounts' },
      { href: '/telegram-members', label: 'Telegram SMM' },
      { href: '/terms', label: 'Terms of Service' },
    ],
  },
  '/terms': {
    title: 'Terms of Service &amp; Acceptable Use | Daemon OTP',
    description:
      'Read the Daemon OTP Terms of Service covering account usage, automated wallet deposits (UPI &amp; USDT), privacy, and compliance.',
    canonical: 'https://daemonx.in/terms',
    h1: 'Daemon OTP Terms of Service',
    intro:
      'Terms governing access to Daemon OTP virtual SMS numbers, Telegram .session/TData accounts, SMM growth services, wallet deposits, and REST API v1 usage.',
    sections: [
      {
        h2: 'Acceptable Use &amp; Account Responsibilities',
        body: 'Users must comply with applicable local laws and platform guidelines when using virtual numbers, Telegram accounts, and SMM services. Automated API access is subject to per-key and per-IP rate limits (60 req/min).',
      },
      {
        h2: 'Wallet Deposits, Sync &amp; Privacy',
        body: 'Deposits via UPI (INR) and USDT TRC-20/BEP-20 (USD) are credited to your unified web + @DeamonOTPbot wallet. Downloadable session files are delivered over SSL with expiring signatures, and plaintext payment credentials are never stored.',
      },
    ],
    links: [
      { href: '/', label: 'Home' },
      { href: '/refund-policy', label: 'Refund Policy' },
      { href: '/virtual-otp', label: 'Virtual SMS OTP' },
      { href: '/docs', label: 'API Docs' },
    ],
  },
};

const KNOWN_HTML_ROUTES = new Set(['/', '/DaemonMiniapp', ...Object.keys(ROUTE_SEO)]);

function normalizePathname(pathname) {
  if (pathname === '/') return '/';
  return pathname.replace(/\/+$/, '') || '/';
}

function buildRouteJsonLd(meta) {
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': 'https://daemonx.in/#organization',
        name: 'Daemon OTP',
        url: 'https://daemonx.in/',
        logo: 'https://daemonx.in/deamon-logo.png',
        sameAs: ['https://t.me/DeamonOTPbot', 'https://t.me/DeamonOTP'],
      },
      {
        '@type': 'WebPage',
        url: meta.canonical,
        name: meta.title.replace(/&amp;/g, '&'),
        description: meta.description.replace(/&amp;/g, '&'),
        isPartOf: { '@id': 'https://daemonx.in/#website' },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://daemonx.in/' },
          {
            '@type': 'ListItem',
            position: 2,
            name: meta.h1.replace(/&amp;/g, '&'),
            item: meta.canonical,
          },
        ],
      },
    ],
  };
  return `<script type="application/ld+json">\n      ${JSON.stringify(graph)}\n    </script>`;
}

function renderRouteHtml(baseHtml, meta) {
  const navHtml = meta.links
    .map((l) => `<a href="${l.href}" style="color:#c4b5fd;text-decoration:none;">${l.label}</a>`)
    .join('\n            ');

  const sectionsHtml = (meta.sections || [])
    .map(
      (s) => `<section style="margin-bottom:24px;">
            <h2 style="color:#ffffff;font-size:1.25rem;margin:0 0 8px;">${s.h2}</h2>
            <p style="color:#d4d4d8;font-size:0.98rem;margin:0;">${s.body}</p>
          </section>`
    )
    .join('\n          ');

  const routeMain = `<div id="root">
      <div style="background:#0b0b0e;color:#e4e4e7;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;line-height:1.6;max-width:1040px;margin:0 auto;padding:32px 20px;">
        <header style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px;padding-bottom:24px;border-bottom:1px solid #27272a;">
          <a href="/" style="color:#ffffff;font-size:1.25rem;font-weight:700;text-decoration:none;">Daemon OTP</a>
          <nav aria-label="Primary navigation" style="display:flex;flex-wrap:wrap;gap:16px;font-size:0.95rem;">
            ${navHtml}
          </nav>
        </header>
        <main style="padding-top:32px;">
          <h1 style="color:#ffffff;font-size:2rem;line-height:1.2;margin:0 0 16px;">${meta.h1}</h1>
          <p style="color:#d4d4d8;font-size:1.05rem;margin:0 0 28px;">${meta.intro}</p>
          ${sectionsHtml}
        </main>
        <footer style="padding-top:20px;border-top:1px solid #27272a;color:#a1a1aa;font-size:0.9rem;display:flex;flex-wrap:wrap;gap:16px;justify-content:space-between;">
          <span>Daemon OTP — Virtual SMS OTP, Telegram Accounts &amp; SMM</span>
          <span><a href="https://t.me/DeamonOTPbot" style="color:#c4b5fd;margin-right:12px;">@DeamonOTPbot</a><a href="/docs" style="color:#c4b5fd;">API Docs</a></span>
        </footer>
      </div>
    </div>`;

  return baseHtml
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${meta.title}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="description" content="${meta.description}" />`
    )
    .replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
      `<link rel="canonical" href="${meta.canonical}" />`
    )
    .replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:url" content="${meta.canonical}" />`
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:title" content="${meta.title}" />`
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:description" content="${meta.description}" />`
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:title" content="${meta.title}" />`
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:description" content="${meta.description}" />`
    )
    .replace(
      /<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/i,
      buildRouteJsonLd(meta)
    )
    .replace(/<div id="root">[\s\S]*?<\/body>/i, `${routeMain}\n  </body>`);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Consolidate www.daemonx.in -> daemonx.in with 301 permanent redirect
    if (url.hostname === 'www.daemonx.in') {
      url.hostname = 'daemonx.in';
      return Response.redirect(url.toString(), 301);
    }

    const normalizedPath = normalizePathname(url.pathname);
    const hasExtension = url.pathname.includes('.');

    let response = await env.ASSETS.fetch(request);

    // For non-extension paths, check if it's a known SPA/HTML route or a real 404
    if (!hasExtension) {
      const isKnownRoute = KNOWN_HTML_ROUTES.has(normalizedPath);
      if (response.status === 404 || isKnownRoute) {
        const indexReq = new Request(new URL('/', request.url), request);
        response = await env.ASSETS.fetch(indexReq);
      }

      const newHeaders = new Headers(response.headers);
      newHeaders.set('content-type', 'text/html; charset=utf-8');
      newHeaders.set('cache-control', 'public, max-age=0, must-revalidate');

      if (!isKnownRoute) {
        let notFoundHtml = await response.text();
        notFoundHtml = notFoundHtml
          .replace(/<title>[\s\S]*?<\/title>/i, '<title>404 — Page Not Found | Daemon OTP</title>')
          .replace(
            /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
            '<meta name="robots" content="noindex, nofollow" />'
          );
        return new Response(notFoundHtml, {
          status: 404,
          statusText: 'Not Found',
          headers: newHeaders,
        });
      }

      const routeMeta = ROUTE_SEO[normalizedPath];
      if (routeMeta) {
        const baseHtml = await response.text();
        const routeHtml = renderRouteHtml(baseHtml, routeMeta);
        return new Response(routeHtml, {
          status: 200,
          statusText: 'OK',
          headers: newHeaders,
        });
      }

      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers: newHeaders,
      });
    }

    // Static assets with extensions (.js, .css, .json, .xml, .txt, images)
    const newHeaders = new Headers(response.headers);
    if (url.pathname.endsWith('.js') || url.pathname.endsWith('.mjs')) {
      newHeaders.set('content-type', 'application/javascript; charset=utf-8');
    } else if (url.pathname.endsWith('.css')) {
      newHeaders.set('content-type', 'text/css; charset=utf-8');
    } else if (url.pathname.endsWith('.json')) {
      newHeaders.set('content-type', 'application/json; charset=utf-8');
    } else if (url.pathname.endsWith('.xml')) {
      newHeaders.set('content-type', 'application/xml; charset=utf-8');
    } else if (url.pathname.endsWith('.txt')) {
      newHeaders.set('content-type', 'text/plain; charset=utf-8');
    }

    if (url.pathname.startsWith('/assets/')) {
      newHeaders.set('cache-control', 'public, max-age=31536000, immutable');
    }

    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers: newHeaders,
    });
  },
};
