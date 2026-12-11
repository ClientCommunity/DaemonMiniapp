const ROUTE_SEO = {
  '/docs': {
    title: 'DaemonX API v1 — Virtual OTP &amp; Telegram API Docs',
    description:
      'REST API v1 and Webhooks documentation for Daemon OTP: virtual SMS OTPs, aged Telegram .session/TData accounts, and SMM orders.',
    canonical: 'https://daemonx.in/docs',
    h1: 'DaemonX API v1 Documentation — Virtual OTP &amp; Telegram REST API',
    intro:
      'Integrate Daemon OTP into your apps and bots with our REST API v1 for instant SMS OTPs, aged Telegram .session/TData accounts, and automated SMM orders.',
    links: [
      { href: '/', label: 'Home' },
      { href: '/virtual-otp', label: 'Virtual SMS OTP' },
      { href: '/telegram-accounts', label: 'Telegram Accounts' },
      { href: '/telegram-members', label: 'Telegram SMM' },
    ],
  },
  '/virtual-otp': {
    title: 'Buy Virtual Phone Numbers for SMS OTP Verification | Daemon OTP',
    description:
      'Instant virtual SMS OTP numbers across 180+ countries for Telegram, WhatsApp, OpenAI, Google, and 500+ apps. <4s arrival with 100% automated refund protection.',
    canonical: 'https://daemonx.in/virtual-otp',
    h1: 'Virtual Phone Numbers for Instant SMS OTP Verification',
    intro:
      'Get private carrier virtual numbers on Servers 3 &amp; 4 for Telegram, WhatsApp, OpenAI/ChatGPT, Google, and 500+ platforms starting from ₹10 ($0.12) with 100% automated refunds.',
    links: [
      { href: '/', label: 'Home' },
      { href: '/telegram-accounts', label: 'Telegram Accounts' },
      { href: '/telegram-members', label: 'Telegram SMM' },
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
      'Source clean-history Telegram accounts from Servers 1 &amp; 2 across 100+ countries with Pyrogram/Telethon .session files, Telegram Desktop TData archives, and 2FA cloud passwords.',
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
      'Scale Telegram channels and groups on Server 5 with high-retention non-drop subscribers, post views, and custom emoji reactions — passwordless with a 30-day automated refill guarantee.',
    links: [
      { href: '/', label: 'Home' },
      { href: '/virtual-otp', label: 'Virtual SMS OTP' },
      { href: '/telegram-accounts', label: 'Telegram Accounts' },
      { href: '/refund-policy', label: 'Refund Policy' },
      { href: '/docs', label: 'API Docs' },
    ],
  },
  '/refund-policy': {
    title: '100% Automated Refund &amp; Replacement Policy | Daemon OTP',
    description:
      'Learn how Daemon OTP protects every order: instant automated refunds for unreceived SMS OTPs, account pre-check replacement warranty, and 30-day SMM refill.',
    canonical: 'https://daemonx.in/refund-policy',
    h1: '100% Automated Refund &amp; Replacement Policy',
    intro:
      'Every purchase on Daemon OTP is protected by automated guarantees: zero-pay unreceived SMS OTP refunds, pre-checked Telegram account replacement, and 30-day SMM refill.',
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
      'Terms governing access to Daemon OTP virtual SMS numbers, Telegram .session/TData accounts, SMM growth services, wallet deposits, and API v1 usage.',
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

function renderRouteHtml(baseHtml, meta) {
  const navHtml = meta.links
    .map((l) => `<a href="${l.href}" style="color:#c4b5fd;text-decoration:none;">${l.label}</a>`)
    .join('\n            ');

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
    .replace(/<div id="root">[\s\S]*?<\/body>/i, `${routeMain}\n  </body>`);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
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
        let html = await response.text();
        html = html.replace(
          /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
          '<meta name="robots" content="noindex, nofollow" />'
        );
        return new Response(html, {
          status: 404,
          statusText: 'Not Found',
          headers: newHeaders,
        });
      }

      const routeMeta = ROUTE_SEO[normalizedPath];
      if (routeMeta) {
        const baseHtml = await response.text();
        const html = renderRouteHtml(baseHtml, routeMeta);
        return new Response(html, {
          status: 200,
          statusText: 'OK',
          headers: newHeaders,
        });
      }

      return new Response(response.body, {
        status: 200,
        statusText: 'OK',
        headers: newHeaders,
      });
    }

    // Ensure correct Content-Type & Cache-Control headers for static assets
    const newHeaders = new Headers(response.headers);
    if (url.pathname.endsWith('.js') || url.pathname.endsWith('.mjs')) {
      newHeaders.set('content-type', 'application/javascript; charset=utf-8');
    } else if (url.pathname.endsWith('.css')) {
      newHeaders.set('content-type', 'text/css; charset=utf-8');
    } else if (url.pathname.endsWith('.json')) {
      newHeaders.set('content-type', 'application/json; charset=utf-8');
    } else if (url.pathname.endsWith('.html')) {
      newHeaders.set('content-type', 'text/html; charset=utf-8');
      newHeaders.set('cache-control', 'public, max-age=0, must-revalidate');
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
