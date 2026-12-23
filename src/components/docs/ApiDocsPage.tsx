import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Copy,
  Download,
  Key,
  Moon,
  Server,
  Shield,
  Sun,
  Terminal,
  Webhook,
  Zap,
} from 'lucide-react';

type LangTab = 'curl' | 'python' | 'node';
type ServerTab = 1 | 2 | 3 | 4 | 5 | 6 | 7;

const API_BASE = 'https://api.daemonx.in/api/v1';

const NAV_SECTIONS = [
  { id: 'auth', label: 'Authentication' },
  { id: 'balance', label: 'Balance' },
  { id: 'services', label: 'List Services' },
  { id: 'buy', label: 'Place Order' },
  { id: 'orders', label: 'Order Status & Cancel' },
  { id: 'webhooks', label: 'Webhooks' },
  { id: 'errors', label: 'Error Codes' },
];

const CodeBlock: React.FC<{
  title: string;
  code: string;
  isDark: boolean;
}> = ({ title, code, isDark }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    const markCopied = () => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    };

    const fallbackCopy = () => {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = code;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        textarea.style.pointerEvents = 'none';
        document.body.appendChild(textarea);
        textarea.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(textarea);
        if (ok) markCopied();
      } catch {
        // Ignore copy failures in restricted environments
      }
    };

    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(code).then(markCopied).catch(fallbackCopy);
    } else {
      fallbackCopy();
    }
  };

  return (
    <div
      style={{
        backgroundColor: isDark ? '#0d0d13' : '#0f172a',
        borderColor: isDark ? '#252533' : '#1e293b',
      }}
      className="rounded-2xl border overflow-hidden shadow-sm"
    >
      <div
        style={{
          backgroundColor: isDark ? '#15151f' : '#1e293b',
          borderColor: isDark ? '#252533' : '#334155',
        }}
        className="flex items-center justify-between gap-2 px-3.5 py-2 border-b"
      >
        <span style={{ color: '#94a3b8' }} className="text-[11px] font-mono font-semibold truncate">
          {title}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          style={{ color: copied ? '#22c55e' : '#c4b5fd' }}
          className="inline-flex items-center gap-1 text-[11px] font-bold shrink-0 cursor-pointer whitespace-nowrap"
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre
        style={{ color: '#e2e8f0' }}
        className="p-3.5 text-[11px] sm:text-xs font-mono overflow-x-auto leading-relaxed no-scrollbar"
      >
        <code>{code}</code>
      </pre>
    </div>
  );
};

const SERVICE_EXAMPLES: Record<
  ServerTab,
  { label: string; query: string; desc: string; tip: string; response: string }
> = {
  1: {
    label: 'S1 · Economy TG',
    query: '/services?server=1&search=India&spam=no&twofa=yes&offline=7&sort=price_low&limit=20',
    desc: 'Lists ready-to-login Telegram accounts from Server 1 by country. Supports optional filter overrides: spam (no/yes/any), geoblock (no/yes/any), login_mail (yes/no/any), premium (yes/no/any), offline (any or 1-3650 days), twofa (no/yes/any), published_from / published_to (YYYY-MM-DD or any), and sort (az/price_low/price_high/stock_high/stock_low). Also available: GET/POST /server1/filters and GET /server1/check?country=India.',
    tip: 'Copy country and price into POST /orders/buy -> item, and optionally pass the same filters object.',
    response: `{
  "success": true,
  "server": 1,
  "filters": {
    "spam": "no",
    "geoblock": "no",
    "login_mail": "any",
    "premium": "any",
    "offline": "7",
    "twofa": "yes",
    "published_from": "any",
    "published_to": "any",
    "sort": "price_low"
  },
  "total": 14,
  "items": [
    {
      "id": "India",
      "name": "India",
      "country": "India",
      "code": "GL",
      "price": 55,
      "stock": 18
    }
  ]
}`,
  },
  2: {
    label: 'S2 · Sessions',
    query: '/services?server=2&tier=good&search=India&limit=20',
    desc: 'Lists Server 2 Telegram session stock grouped by country and account year. Pass tier=good (default) or tier=cheap.',
    tip: 'Copy country, year, and price into POST /orders/buy -> item (and set tier).',
    response: `{
  "success": true,
  "server": 2,
  "tier": "good",
  "total": 9,
  "items": [
    {
      "id": "India_2025",
      "name": "India (2025)",
      "country": "India",
      "year": 2025,
      "price": 60,
      "stock": 42
    }
  ]
}`,
  },
  3: {
    label: 'S3 · Fast OTP',
    query: '/services?server=3&search=whatsapp&limit=20',
    desc: 'Lists Server 3 instant virtual OTP services with service_code, server_code, and price.',
    tip: 'Copy service_code, server_code, name, and price into POST /orders/buy -> item.',
    response: `{
  "success": true,
  "server": 3,
  "total": 12,
  "items": [
    {
      "id": "wa_0",
      "service_code": "wa",
      "server_code": "0",
      "name": "WhatsApp",
      "country": "India",
      "price": 45
    }
  ]
}`,
  },
  4: {
    label: 'S4 · Fresh SIM',
    query: '/services?server=4&search=telegram&limit=20',
    desc: 'Lists Server 4 private carrier SIM combinations with service_code, country_code, and operator_code.',
    tip: 'Copy service_code, country_code, operator_code, name, and price into POST /orders/buy -> item.',
    response: `{
  "success": true,
  "server": 4,
  "total": 8,
  "items": [
    {
      "id": "s4_tg_22",
      "service_code": "tg",
      "country_code": "22",
      "operator_code": "1",
      "name": "Telegram (India)",
      "country": "India",
      "price": 82,
      "stock": 35
    }
  ]
}`,
  },
  5: {
    label: 'S5 · SMM Boost',
    query: '/services?server=5&platform=tg&page=1&limit=20',
    desc: 'Lists paginated Server 5 SMM services. Filter by platform (tg, ig, yt, tt, fb) or search, and paginate with page.',
    tip: 'Copy id (as service_id) and price into POST /orders/buy -> item, along with qty and link.',
    response: `{
  "success": true,
  "server": 5,
  "page": 1,
  "has_more": true,
  "total": 140,
  "items": [
    {
      "id": 1234,
      "name": "Telegram Channel Members",
      "category": "Telegram Members",
      "platform": "telegram",
      "price": 15,
      "min_qty": 100,
      "max_qty": 50000,
      "cancellable": true
    }
  ]
}`,
  },
  6: {
    label: 'S6 · Multi-Route',
    query: '/services?server=6&search=whatsapp&limit=20',
    desc: 'Lists Server 6 multi-route virtual OTP services with service_code, server_code, and price.',
    tip: 'Copy service_code, server_code, name, and price into POST /orders/buy -> item.',
    response: `{
  "success": true,
  "server": 6,
  "total": 45,
  "items": [
    {
      "id": "wa_India Server 3",
      "service_code": "wa",
      "server_code": "India Server 3",
      "name": "WhatsApp (India Server 3)",
      "country": "India Server 3",
      "price": 18,
      "stock": null
    }
  ]
}`,
  },
  7: {
    label: 'S7 · India Direct',
    query: '/services?server=7&search=whatsapp&limit=20',
    desc: 'Lists Server 7 dedicated India SIM routes with service_code, server_code, country_code, and price.',
    tip: 'Supports POST /orders/:id/next-sms (after SMS) and POST /orders/:id/reget (after completion). 2-minute cancel cooldown applies.',
    response: `{
  "success": true,
  "server": 7,
  "total": 30,
  "items": [
    {
      "id": "whatsapp_1_22",
      "service_code": "whatsapp",
      "server_code": "1",
      "country_code": "22",
      "name": "WhatsApp (India · Server-1)",
      "country": "Server-1",
      "price": 12,
      "stock": null
    }
  ]
}`,
  },
};

const BUY_EXAMPLES: Record<ServerTab, { label: string; desc: string; body: string; response: string }> = {
  1: {
    label: 'S1 · Economy TG',
    desc: 'Purchase ready-to-login Telegram accounts from Server 1 (LZT Economy).',
    body: `{
  "server": 1,
  "item": {
    "country": "India",
    "price": 55
  }
}`,
    response: `{
  "success": true,
  "order_id": "ORD_4812",
  "phone": "+919876543210",
  "twofa": "My2FA@2026",
  "delivery_type": "account_live",
  "metadata": {
    "is_premium": false,
    "has_spam": false,
    "has_geo_block": false,
    "offline_days": 14,
    "has_mail": false
  },
  "new_balance": 485,
  "new_promo_balance": 0
}`,
  },
  2: {
    label: 'S2 · Sessions',
    desc: 'Session-file delivery (tiers: good / cheap). Optional session_format: "session" (default qty=1), "zip" (default qty>1), or "string" (returns Telethon session_string / session_strings). Servers 1, 3, and 4 handle OTP delivery.',
    body: `{
  "server": 2,
  "qty": 1,
  "tier": "good",
  "session_format": "session",
  "item": {
    "country": "India",
    "year": 2025,
    "price": 60
  }
}`,
    response: `{
  "success": true,
  "order_id": "919876543210",
  "phone": "+919876543210",
  "twofa": "Session2FA",
  "delivery_type": "account_live",
  "download_url": "/api/session/download/919876543210",
  "new_balance": 480,
  "new_promo_balance": 0
}`,
  },
  3: {
    label: 'S3 · Fast OTP',
    desc: 'Allocate a fast 1–3s virtual OTP number. Poll /orders/{id} or receive webhook.',
    body: `{
  "server": 3,
  "item": {
    "service_code": "wa",
    "server_code": "0",
    "name": "WhatsApp",
    "price": 45
  }
}`,
    response: `{
  "success": true,
  "order_id": "998120",
  "phone": "+919876543210",
  "delivery_type": "account_live",
  "new_balance": 495,
  "new_promo_balance": 0
}`,
  },
  4: {
    label: 'S4 · Fresh SIM',
    desc: 'Allocate a private carrier SIM number from Server 4.',
    body: `{
  "server": 4,
  "item": {
    "service_code": "tg",
    "country_code": "22",
    "operator_code": "1",
    "name": "Telegram",
    "price": 82
  }
}`,
    response: `{
  "success": true,
  "order_id": "T440912",
  "phone": "+919811223344",
  "delivery_type": "account_live",
  "new_balance": 458,
  "new_promo_balance": 0
}`,
  },
  5: {
    label: 'S5 · SMM Boost',
    desc: 'Place an SMM growth order (members, views, followers, likes) with target link.',
    body: `{
  "server": 5,
  "qty": 1000,
  "item": {
    "service_id": 1234,
    "link": "https://t.me/yourchannel",
    "price": 15
  }
}`,
    response: `{
  "success": true,
  "order_id": "SMM_77210",
  "provider_order_id": "884120",
  "phone": "https://t.me/yourchannel",
  "charged_amount": 15,
  "delivery_type": "smm_order",
  "new_balance": 525,
  "new_promo_balance": 0
}`,
  },
  6: {
    label: 'S6 · Multi-Route',
    desc: 'Allocate a virtual number from Server 6 using service_code and server_code.',
    body: `{
  "server": 6,
  "item": {
    "service_code": "wa",
    "server_code": "India Server 3",
    "name": "WhatsApp",
    "price": 18
  }
}`,
    response: `{
  "success": true,
  "order_id": "85749201",
  "phone": "+919876543210",
  "delivery_type": "account_live",
  "new_balance": 482,
  "new_promo_balance": 0
}`,
  },
  7: {
    label: 'S7 · India Direct',
    desc: 'Allocate a dedicated India SIM number from Server 7. Supports POST /orders/:id/next-sms and POST /orders/:id/reget.',
    body: `{
  "server": 7,
  "item": {
    "service_code": "whatsapp",
    "server_code": "1",
    "country_code": "22",
    "name": "WhatsApp",
    "price": 12
  }
}`,
    response: `{
  "success": true,
  "order_id": "XyZ123AbC456",
  "phone": "+919876543210",
  "delivery_type": "account_live",
  "new_balance": 488,
  "new_promo_balance": 0
}`,
  },
};

export const ApiDocsPage: React.FC = () => {
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem('krish_theme') !== 'light';
    } catch {
      return true;
    }
  });
  const [lang, setLang] = useState<LangTab>('curl');
  const [listServer, setListServer] = useState<ServerTab>(3);
  const [buyServer, setBuyServer] = useState<ServerTab>(3);

  useEffect(() => {
    document.title = 'DaemonX API v1 — Virtual OTP & Telegram API Docs';
    const desc = document.querySelector('meta[name="description"]');
    if (desc) {
      desc.setAttribute(
        'content',
        'REST API v1 and Webhooks documentation for Daemon OTP: virtual SMS OTPs, aged Telegram .session/TData accounts, and SMM orders.'
      );
    }
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) {
      canonical.setAttribute('href', 'https://daemonx.in/docs');
    }
  }, []);

  const pageBg = isDark ? '#09090d' : '#f8fafc';
  const cardBg = isDark ? '#12121a' : '#ffffff';
  const cardBorder = isDark ? '#232332' : '#e2e8f0';
  const headingColor = isDark ? '#ffffff' : '#0f172a';
  const bodyColor = isDark ? '#a1a1aa' : '#475569';
  const mutedColor = isDark ? '#71717a' : '#64748b';
  const codePillBg = isDark ? 'rgba(124,58,237,0.18)' : 'rgba(124,58,237,0.10)';
  const codePillText = isDark ? '#c4b5fd' : '#6d28d9';

  const authSnippet =
    lang === 'curl'
      ? `curl -s "${API_BASE}/balance" \\\n  -H "X-API-Key: dk_live_YOUR_API_KEY"`
      : lang === 'python'
      ? `import requests\n\nres = requests.get(\n    "${API_BASE}/balance",\n    headers={"X-API-Key": "dk_live_YOUR_API_KEY"},\n    timeout=10,\n)\nprint(res.json())`
      : `const res = await fetch('${API_BASE}/balance', {\n  headers: { 'X-API-Key': 'dk_live_YOUR_API_KEY' },\n});\nconsole.log(await res.json());`;

  const activeService = SERVICE_EXAMPLES[listServer];
  const activeServiceReq =
    lang === 'curl'
      ? `curl -s "${API_BASE}${activeService.query}" \\\n  -H "X-API-Key: dk_live_YOUR_API_KEY"`
      : lang === 'python'
      ? `import requests\n\nres = requests.get(\n    "${API_BASE}${activeService.query}",\n    headers={"X-API-Key": "dk_live_YOUR_API_KEY"},\n    timeout=10,\n)\nprint(res.json())`
      : `const res = await fetch('${API_BASE}${activeService.query}', {\n  headers: { 'X-API-Key': 'dk_live_YOUR_API_KEY' },\n});\nconsole.log(await res.json());`;

  const activeBuy = BUY_EXAMPLES[buyServer];

  return (
    <div style={{ backgroundColor: pageBg, color: headingColor }} className="min-h-screen w-full transition-colors select-text">
      {/* Top Bar */}
      <header
        style={{
          backgroundColor: isDark ? 'rgba(9,9,13,0.92)' : 'rgba(248,250,252,0.92)',
          borderColor: cardBorder,
        }}
        className="sticky top-0 z-30 backdrop-blur-md border-b"
      >
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              style={{ backgroundColor: codePillBg, borderColor: isDark ? 'rgba(139,92,246,0.35)' : 'rgba(124,58,237,0.25)' }}
              className="w-8 h-8 rounded-xl border flex items-center justify-center shrink-0"
            >
              <Terminal style={{ color: codePillText }} className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div style={{ color: headingColor }} className="text-xs sm:text-sm font-extrabold tracking-tight truncate">
                DaemonX API v1
              </div>
              <div style={{ color: mutedColor }} className="text-[10px] sm:text-[11px] truncate">
                REST API &amp; Webhooks · Servers 1–7
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                setIsDark((d) => {
                  const next = !d;
                  try {
                    localStorage.setItem('krish_theme', next ? 'dark' : 'light');
                  } catch {}
                  return next;
                })
              }
              aria-label="Toggle theme"
              style={{
                backgroundColor: cardBg,
                borderColor: cardBorder,
                color: headingColor,
              }}
              className="p-2 rounded-xl border cursor-pointer hover:opacity-80 transition-opacity"
            >
              {isDark ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-violet-600" />}
            </button>

            <a
              href="/daemonx-api-docs.md"
              download="daemonx-api-docs.md"
              style={{
                backgroundColor: isDark ? 'rgba(124, 58, 237, 0.16)' : 'rgba(124, 58, 237, 0.10)',
                borderColor: isDark ? 'rgba(167, 139, 250, 0.45)' : 'rgba(124, 58, 237, 0.35)',
                color: isDark ? '#c4b5fd' : '#6d28d9',
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold whitespace-nowrap shrink-0 hover:opacity-85 transition-opacity"
              title="Download full Markdown documentation for developers and AI assistants"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Download full .md file for AI</span>
              <span className="sm:hidden">.md for AI</span>
            </a>

            <a
              href="/"
              style={{
                backgroundColor: cardBg,
                borderColor: cardBorder,
                color: headingColor,
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold whitespace-nowrap shrink-0 hover:opacity-85 transition-opacity"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to App</span>
            </a>
          </div>
        </div>

        {/* Mobile Quick Jump Strip */}
        <div
          style={{ borderColor: cardBorder }}
          className="lg:hidden border-t px-4 py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar"
        >
          {NAV_SECTIONS.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              style={{
                backgroundColor: cardBg,
                borderColor: cardBorder,
                color: bodyColor,
              }}
              className="px-2.5 py-1 rounded-lg border text-[11px] font-semibold whitespace-nowrap shrink-0"
            >
              {s.label}
            </a>
          ))}
        </div>
      </header>

      {/* Main 2-Column Docs Layout */}
      <div className="max-w-6xl mx-auto px-4 py-6 sm:py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Desktop Sticky Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 sticky top-20 space-y-1">
          <div style={{ color: mutedColor }} className="text-[10px] font-extrabold uppercase tracking-wider px-3 pb-1.5">
            API Reference
          </div>
          {NAV_SECTIONS.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              style={{ color: bodyColor }}
              className="block px-3 py-2 rounded-xl text-xs font-semibold hover:bg-violet-500/10 transition-colors"
            >
              {s.label}
            </a>
          ))}
        </aside>

        {/* Content Column */}
        <main className="lg:col-span-9 min-w-0 space-y-10 pb-14">
          <div style={{ borderColor: cardBorder }} className="pb-6 border-b space-y-2">
            <h1 style={{ color: headingColor }} className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              DaemonX API v1 Documentation
            </h1>
            <p style={{ color: bodyColor }} className="text-xs sm:text-sm leading-relaxed">
              Automate virtual SMS OTP verification, aged Telegram .session/TData purchases, and SMM orders with REST endpoints and signed webhooks.
            </p>
          </div>
          {/* 1. Authentication & Rate Limits */}
          <section id="auth" className="scroll-mt-28 lg:scroll-mt-20 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span
                style={{ backgroundColor: codePillBg, color: codePillText }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold"
              >
                <Key className="w-3.5 h-3.5" />
                <span>Base URL: {API_BASE}</span>
              </span>
            </div>

            <h2 style={{ color: headingColor }} className="text-xl sm:text-2xl font-extrabold tracking-tight">
              Authentication &amp; Rate Limits
            </h2>
            <p style={{ color: bodyColor }} className="text-xs sm:text-sm leading-relaxed">
              Generate an API key in <strong style={{ color: headingColor }}>Settings → Developer API</strong>.
              Include it in every request via{' '}
              <code style={{ backgroundColor: codePillBg, color: codePillText }} className="px-1.5 py-0.5 rounded font-mono text-[11px] whitespace-nowrap">
                X-API-Key
              </code>{' '}
              or{' '}
              <code style={{ backgroundColor: codePillBg, color: codePillText }} className="px-1.5 py-0.5 rounded font-mono text-[11px] whitespace-nowrap">
                Authorization: Bearer dk_live_...
              </code>
              . Default rate limit is <strong style={{ color: headingColor }}>60 req/min</strong> enforced both{' '}
              <strong style={{ color: headingColor }}>per API key and per IP address</strong> (headers:{' '}
              <code style={{ backgroundColor: codePillBg, color: codePillText }} className="px-1.5 py-0.5 rounded font-mono text-[11px] whitespace-nowrap">
                X-RateLimit-Limit
              </code>
              ,{' '}
              <code style={{ backgroundColor: codePillBg, color: codePillText }} className="px-1.5 py-0.5 rounded font-mono text-[11px] whitespace-nowrap">
                X-RateLimit-Remaining
              </code>
              ).
            </p>

            {/* Language Tabs */}
            <div className="flex items-center gap-1.5">
              {(['curl', 'python', 'node'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setLang(t)}
                  style={{
                    backgroundColor: lang === t ? '#7c3aed' : cardBg,
                    borderColor: lang === t ? '#7c3aed' : cardBorder,
                    color: lang === t ? '#ffffff' : bodyColor,
                  }}
                  className="px-3 py-1 rounded-lg border text-[11px] font-bold uppercase cursor-pointer transition-colors"
                >
                  {t}
                </button>
              ))}
            </div>
            <CodeBlock title={`${lang.toUpperCase()} · Quick Start`} code={authSnippet} isDark={isDark} />
          </section>

          {/* 2. Balance */}
          <section id="balance" className="scroll-mt-28 lg:scroll-mt-20 space-y-3">
            <h2 style={{ color: headingColor }} className="text-lg sm:text-xl font-extrabold">
              1. Account Balance
            </h2>
            <div style={{ backgroundColor: cardBg, borderColor: cardBorder }} className="p-4 sm:p-5 rounded-2xl border space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="inline-flex items-center gap-2 flex-wrap">
                  <span
                    className={`px-2 py-0.5 rounded-md text-[11px] font-mono font-bold ${
                      isDark ? 'bg-emerald-500/15 text-[#22c55e]' : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    GET
                  </span>
                  <code style={{ color: headingColor }} className="text-xs sm:text-sm font-mono font-bold">
                    /balance
                  </code>
                </div>
                <span style={{ backgroundColor: codePillBg, color: codePillText }} className="px-2 py-0.5 rounded-md text-[10px] font-bold">
                  No Query Params · No Body
                </span>
              </div>
              <p style={{ color: bodyColor }} className="text-xs">
                Returns your Main Balance, Promo Balance, and active INR/USDT conversion rate. Send only your <code style={{ color: codePillText }} className="font-mono">X-API-Key</code> header.
              </p>
              <CodeBlock
                title="200 OK · JSON"
                isDark={isDark}
                code={`{\n  "success": true,\n  "user_id": 123456789,\n  "balance": 540,\n  "promo_balance": 20,\n  "currency": "INR",\n  "exchange_rate_usdt": 87\n}`}
              />
            </div>
          </section>

          {/* 3. Services */}
          <section id="services" className="scroll-mt-28 lg:scroll-mt-20 space-y-3">
            <h2 style={{ color: headingColor }} className="text-lg sm:text-xl font-extrabold flex items-center gap-2">
              <Server className="w-5 h-5 text-[#8b5cf6]" />
              <span>2. List Services (Servers 1–7)</span>
            </h2>
            <div style={{ backgroundColor: cardBg, borderColor: cardBorder }} className="p-4 sm:p-5 rounded-2xl border space-y-4">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="inline-flex items-center gap-2 flex-wrap">
                  <span
                    className={`px-2 py-0.5 rounded-md text-[11px] font-mono font-bold ${
                      isDark ? 'bg-emerald-500/15 text-[#22c55e]' : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    GET
                  </span>
                  <code style={{ color: headingColor }} className="text-xs sm:text-sm font-mono font-bold break-all">
                    /services?server=1..5
                  </code>
                </div>
                <span style={{ backgroundColor: codePillBg, color: codePillText }} className="px-2 py-0.5 rounded-md text-[10px] font-bold">
                  URL Query Params · No Request Body
                </span>
              </div>

              <p style={{ color: bodyColor }} className="text-xs leading-relaxed">
                This is a <strong style={{ color: headingColor }}>GET</strong> endpoint. Pass all parameters in the{' '}
                <strong style={{ color: headingColor }}>URL query string</strong> (e.g.{' '}
                <code style={{ color: codePillText }} className="font-mono">?server=3&amp;search=whatsapp</code>) — do{' '}
                <strong style={{ color: headingColor }}>not</strong> send a JSON request body.
              </p>

              {/* Query Parameter Table */}
              <div style={{ borderColor: cardBorder }} className="rounded-xl border overflow-hidden text-xs">
                <div
                  style={{ backgroundColor: isDark ? '#181824' : '#f1f5f9', borderColor: cardBorder, color: mutedColor }}
                  className="grid grid-cols-12 px-3 py-2 font-bold border-b"
                >
                  <div className="col-span-4 sm:col-span-3">Query Param</div>
                  <div className="col-span-3 sm:col-span-2">Required</div>
                  <div className="col-span-5 sm:col-span-7">Type &amp; Description</div>
                </div>
                {[
                  ['server', 'Yes', 'int — 1 (TG Economy), 2 (Sessions), 3 (Fast OTP), 4 (Fresh SIM), or 5 (SMM).'],
                  ['search', 'No', 'string — Keyword filter (country on S1/S2; service/country on S3/S4; name/category/id on S5).'],
                  ['tier', 'No', 'string (Server 2 only) — "good" (default) or "cheap".'],
                  ['platform', 'No', 'string (Server 5 only) — Platform slug filter (e.g. tg, ig, yt, tt, fb).'],
                  ['page', 'No', 'int (Server 5 only) — Page number starting at 1 (default 1).'],
                  ['limit', 'No', 'int — Max items returned (1–200 for S1–S4, 1–100 for S5; default 50).'],
                ].map(([param, req, desc]) => (
                  <div key={param} style={{ borderColor: cardBorder }} className="grid grid-cols-12 px-3 py-2 border-b last:border-none gap-1">
                    <div style={{ color: codePillText }} className="col-span-4 sm:col-span-3 font-mono font-bold break-words">
                      {param}
                    </div>
                    <div style={{ color: req === 'Yes' ? '#22c55e' : mutedColor }} className="col-span-3 sm:col-span-2 font-semibold">
                      {req}
                    </div>
                    <div style={{ color: bodyColor }} className="col-span-5 sm:col-span-7">
                      {desc}
                    </div>
                  </div>
                ))}
              </div>

              {/* Interactive Server Selector for GET /services */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                {([1, 2, 3, 4, 5, 6, 7] as ServerTab[]).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setListServer(s)}
                    style={{
                      backgroundColor: listServer === s ? '#7c3aed' : isDark ? '#181824' : '#f1f5f9',
                      color: listServer === s ? '#ffffff' : bodyColor,
                    }}
                    className="px-3 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                  >
                    {SERVICE_EXAMPLES[s].label}
                  </button>
                ))}
              </div>

              <p style={{ color: bodyColor }} className="text-xs leading-relaxed">
                {activeService.desc}{' '}
                <span style={{ color: codePillText }} className="font-semibold">
                  {activeService.tip}
                </span>
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <CodeBlock title={`${lang.toUpperCase()} · GET ${activeService.query}`} code={activeServiceReq} isDark={isDark} />
                <CodeBlock title={`Response (200 OK · Server ${listServer})`} code={activeService.response} isDark={isDark} />
              </div>
            </div>
          </section>

          {/* 4. Place Order (Interactive Server Tabs) */}
          <section id="buy" className="scroll-mt-28 lg:scroll-mt-20 space-y-3">
            <h2 style={{ color: headingColor }} className="text-lg sm:text-xl font-extrabold flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-400" />
              <span>3. Place Order (Servers 1–7)</span>
            </h2>
            <div style={{ backgroundColor: cardBg, borderColor: cardBorder }} className="p-4 sm:p-5 rounded-2xl border space-y-4">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="inline-flex items-center gap-2 flex-wrap">
                  <span
                    className={`px-2 py-0.5 rounded-md text-[11px] font-mono font-bold ${
                      isDark ? 'bg-[#7c3aed]/20 text-[#a78bfa]' : 'bg-violet-100 text-violet-800'
                    }`}
                  >
                    POST
                  </span>
                  <code style={{ color: headingColor }} className="text-xs sm:text-sm font-mono font-bold">
                    /orders/buy
                  </code>
                </div>
                <span style={{ backgroundColor: codePillBg, color: codePillText }} className="px-2 py-0.5 rounded-md text-[10px] font-bold">
                  JSON Request Body · Content-Type: application/json
                </span>
              </div>

              <p style={{ color: bodyColor }} className="text-xs leading-relaxed">
                This is a <strong style={{ color: headingColor }}>POST</strong> endpoint. Send all parameters in a{' '}
                <strong style={{ color: headingColor }}>JSON Request Body</strong> with header{' '}
                <code style={{ color: codePillText }} className="font-mono">Content-Type: application/json</code> (not as URL query parameters).
              </p>

              {/* JSON Body Fields Table */}
              <div style={{ borderColor: cardBorder }} className="rounded-xl border overflow-hidden text-xs">
                <div
                  style={{ backgroundColor: isDark ? '#181824' : '#f1f5f9', borderColor: cardBorder, color: mutedColor }}
                  className="grid grid-cols-12 px-3 py-2 font-bold border-b"
                >
                  <div className="col-span-4 sm:col-span-3">JSON Field</div>
                  <div className="col-span-3 sm:col-span-2">Required</div>
                  <div className="col-span-5 sm:col-span-7">Type &amp; Description</div>
                </div>
                {[
                  ['server', 'Yes', 'int — 1, 2, 3, 4, or 5.'],
                  ['item', 'Yes', 'object — Service item fields copied from GET /services?server=... (varies by server; see tabs below).'],
                  ['qty', 'No', 'int — Quantity (default 1). Used for Server 2 bulk orders and Server 5 SMM quantity.'],
                  ['tier', 'No', 'string (Server 2 only) — "good" (default) or "cheap".'],
                  ['session_format', 'No', 'string (Server 2 only) — "session" (default qty=1), "zip" (default qty>1), or "string".'],
                  ['webhook', 'No', 'boolean (Servers 3 & 4) — Force enable/disable webhook callback for this order.'],
                ].map(([field, req, desc]) => (
                  <div key={field} style={{ borderColor: cardBorder }} className="grid grid-cols-12 px-3 py-2 border-b last:border-none gap-1">
                    <div style={{ color: codePillText }} className="col-span-4 sm:col-span-3 font-mono font-bold break-words">
                      {field}
                    </div>
                    <div style={{ color: req === 'Yes' ? '#22c55e' : mutedColor }} className="col-span-3 sm:col-span-2 font-semibold">
                      {req}
                    </div>
                    <div style={{ color: bodyColor }} className="col-span-5 sm:col-span-7">
                      {desc}
                    </div>
                  </div>
                ))}
              </div>

              {/* Interactive Server Selector */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                {([1, 2, 3, 4, 5, 6, 7] as ServerTab[]).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setBuyServer(s)}
                    style={{
                      backgroundColor: buyServer === s ? '#7c3aed' : isDark ? '#181824' : '#f1f5f9',
                      color: buyServer === s ? '#ffffff' : bodyColor,
                    }}
                    className="px-3 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                  >
                    {BUY_EXAMPLES[s].label}
                  </button>
                ))}
              </div>

              <p style={{ color: bodyColor }} className="text-xs">
                {activeBuy.desc}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <CodeBlock title="Request Body (JSON)" code={activeBuy.body} isDark={isDark} />
                <CodeBlock title="Response (200 OK)" code={activeBuy.response} isDark={isDark} />
              </div>
              {buyServer === 2 && (
                <p style={{ color: mutedColor }} className="text-[11px] leading-relaxed">
                  Note: Server 2 (<code style={{ color: codePillText }} className="font-mono">good</code> /{' '}
                  <code style={{ color: codePillText }} className="font-mono">cheap</code>) is session-file delivery (Servers 1, 3, and 4 handle OTP delivery). Pass optional{' '}
                  <code style={{ color: codePillText }} className="font-mono">session_format</code>:{' '}
                  <code style={{ color: codePillText }} className="font-mono">"session"</code> (default for <code style={{ color: codePillText }} className="font-mono">qty=1</code>),{' '}
                  <code style={{ color: codePillText }} className="font-mono">"zip"</code> (default for <code style={{ color: codePillText }} className="font-mono">qty&gt;1</code>), or{' '}
                  <code style={{ color: codePillText }} className="font-mono">"string"</code> (returns Telethon{' '}
                  <code style={{ color: codePillText }} className="font-mono">session_string</code> /{' '}
                  <code style={{ color: codePillText }} className="font-mono">session_strings</code>).{' '}
                  <code style={{ color: codePillText }} className="font-mono">download_url</code> (e.g.{' '}
                  <code style={{ color: codePillText }} className="font-mono">/api/session/download/{'{phone}'}</code> or{' '}
                  <code style={{ color: codePillText }} className="font-mono">/api/session/download_zip/{'{order_id}'}</code>) is relative to the root host (
                  <code style={{ color: codePillText }} className="font-mono">https://api.daemonx.in</code>, not <code style={{ color: codePillText }} className="font-mono">/api/v1</code>). Pass{' '}
                  <code style={{ color: codePillText }} className="font-mono">X-API-Key</code> or{' '}
                  <code style={{ color: codePillText }} className="font-mono">Authorization: Bearer dk_live_...</code>; logged-out sessions return <strong style={{ color: headingColor }}>410 Gone</strong>.
                </p>
              )}
            </div>
          </section>

          {/* 5. Order Status & Cancel */}
          <section id="orders" className="scroll-mt-28 lg:scroll-mt-20 space-y-3">
            <h2 style={{ color: headingColor }} className="text-lg sm:text-xl font-extrabold">
              4. Order Status &amp; Cancel
            </h2>
            <div style={{ backgroundColor: cardBg, borderColor: cardBorder }} className="p-4 sm:p-5 rounded-2xl border space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[11px] font-mono font-bold ${
                        isDark ? 'bg-emerald-500/15 text-[#22c55e]' : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      GET
                    </span>
                    <code style={{ color: headingColor }} className="text-xs sm:text-sm font-mono font-bold">
                      /orders/{'{order_id}'}
                    </code>
                  </span>
                  <span style={{ color: mutedColor }} className="hidden sm:inline">|</span>
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[11px] font-mono font-bold ${
                        isDark ? 'bg-amber-500/15 text-amber-400' : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      POST
                    </span>
                    <code style={{ color: headingColor }} className="text-xs sm:text-sm font-mono font-bold">
                      /orders/{'{order_id}'}/cancel
                    </code>
                  </span>
                </div>
                <span style={{ backgroundColor: codePillBg, color: codePillText }} className="px-2 py-0.5 rounded-md text-[10px] font-bold">
                  URL Path Param: order_id · No Body
                </span>
              </div>
              <p style={{ color: bodyColor }} className="text-xs">
                Poll live OTP delivery or cancel a waiting Server 3/4/6/7 order for an instant atomic wallet refund (Server 7 enforces a 2-minute cancel window after purchase). For Server 5 (<code style={{ color: codePillText }} className="font-mono">SMM_&lt;id&gt;</code>), <code style={{ color: codePillText }} className="font-mono">GET /orders/{'{order_id}'}</code> returns <code style={{ color: codePillText }} className="font-mono">status</code>, <code style={{ color: codePillText }} className="font-mono">quantity</code>, <code style={{ color: codePillText }} className="font-mono">link</code>, <code style={{ color: codePillText }} className="font-mono">charge</code>, <code style={{ color: codePillText }} className="font-mono">start_count</code>, and <code style={{ color: codePillText }} className="font-mono">remains</code>. For Server 7, you can also request a follow-up SMS (<code style={{ color: codePillText }} className="font-mono">POST /orders/{'{order_id}'}/next-sms</code>) or re-order OTP on a closed number (<code style={{ color: codePillText }} className="font-mono">POST /orders/{'{order_id}'}/reget</code>).
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <CodeBlock
                  title="GET /orders/998120"
                  isDark={isDark}
                  code={`{\n  "success": true,\n  "order_id": "998120",\n  "status": "completed",\n  "otp": "482910",\n  "phone": "+919876543210",\n  "server": "Server 3"\n}`}
                />
                <CodeBlock
                  title="POST /orders/998120/cancel"
                  isDark={isDark}
                  code={`{\n  "success": true,\n  "order_id": "998120",\n  "message": "Order cancelled successfully. ₹45 refunded to your balance.",\n  "refund_amount": 45,\n  "refunded_amount": 45,\n  "new_balance": 540\n}`}
                />
                <CodeBlock
                  title="POST /orders/{order_id}/next-sms (Server 7)"
                  isDark={isDark}
                  code={`{\n  "success": true,\n  "order_id": "XyZ123AbC456",\n  "phone": "+919876543210",\n  "status": "waiting",\n  "message": "Next SMS requested. Polling for new code..."\n}`}
                />
                <CodeBlock
                  title="POST /orders/{order_id}/reget (Server 7)"
                  isDark={isDark}
                  code={`{\n  "success": true,\n  "order_id": "NewOrder789",\n  "phone": "+919876543210",\n  "charged": 12,\n  "new_balance": 476,\n  "new_promo_balance": 0\n}`}
                />
              </div>

              {/* Order Status Reference Table */}
              <div className="pt-2 space-y-2">
                <h3 style={{ color: headingColor }} className="text-xs sm:text-sm font-extrabold">
                  Order Status Values (<code style={{ color: codePillText }} className="font-mono">status</code>)
                </h3>
                <div style={{ borderColor: cardBorder }} className="rounded-xl border overflow-hidden text-xs">
                  <div
                    style={{ backgroundColor: isDark ? '#181824' : '#f1f5f9', borderColor: cardBorder, color: mutedColor }}
                    className="grid grid-cols-12 px-3 py-2 font-bold border-b"
                  >
                    <div className="col-span-4 sm:col-span-3">Status</div>
                    <div className="col-span-3 sm:col-span-2">Servers</div>
                    <div className="col-span-5 sm:col-span-7">Meaning</div>
                  </div>
                  {[
                    ['waiting', 'S1–S4, S6, S7', 'Order is active and polling for the incoming OTP code (otp is null).'],
                    ['completed', 'All (S1–S7)', 'OTP received or SMM/account order fully delivered.'],
                    ['cancelled', 'All (S1–S7)', 'Order cancelled or expired before OTP delivery — wallet refunded (refunded: true).'],
                    ['logged_out', 'S2', 'Server 2 bot session has already been logged out (session_logged_out: true).'],
                    ['session_invalid', 'S2', 'Server 2 session was dead/revoked and auto-refunded (refunded: true).'],
                    ['pending', 'S5 (SMM)', 'SMM order queued and waiting for provider pickup.'],
                    ['processing', 'S5 (SMM)', 'SMM order is actively running upstream (may also appear as in_progress).'],
                    ['partial', 'S5 (SMM)', 'SMM order partially delivered; remaining quantity is auto-refunded.'],
                    ['failed', 'S5 (SMM)', 'SMM order failed upstream and wallet balance was auto-refunded.'],
                  ].map(([statusVal, servers, desc]) => (
                    <div key={statusVal} style={{ borderColor: cardBorder }} className="grid grid-cols-12 px-3 py-2 border-b last:border-none gap-1 items-start">
                      <div style={{ color: codePillText }} className="col-span-4 sm:col-span-3 font-mono font-bold break-words">
                        {statusVal}
                      </div>
                      <div style={{ color: mutedColor }} className="col-span-3 sm:col-span-2 font-semibold">
                        {servers}
                      </div>
                      <div style={{ color: bodyColor }} className="col-span-5 sm:col-span-7">
                        {desc}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* 6. Webhooks */}
          <section id="webhooks" className="scroll-mt-28 lg:scroll-mt-20 space-y-3">
            <h2 style={{ color: headingColor }} className="text-lg sm:text-xl font-extrabold flex items-center gap-2">
              <Webhook className="w-5 h-5 text-amber-400" />
              <span>5. Real-Time Webhooks</span>
            </h2>
            <p style={{ color: bodyColor }} className="text-xs sm:text-sm leading-relaxed">
              Configure a <strong style={{ color: headingColor }}>Webhook URL</strong> on your API key to receive signed{' '}
              <code style={{ backgroundColor: codePillBg, color: codePillText }} className="px-1.5 py-0.5 rounded font-mono text-[11px]">
                POST
              </code>{' '}
              callbacks (<code style={{ backgroundColor: codePillBg, color: codePillText }} className="px-1.5 py-0.5 rounded font-mono text-[11px]">otp.received</code>,{' '}
              <code style={{ backgroundColor: codePillBg, color: codePillText }} className="px-1.5 py-0.5 rounded font-mono text-[11px]">order.cancelled</code>) routed strictly to the key used to place the order. Verify{' '}
              <code style={{ backgroundColor: codePillBg, color: codePillText }} className="px-1.5 py-0.5 rounded font-mono text-[11px] whitespace-nowrap">
                X-Daemon-Signature
              </code>{' '}
              with that key&apos;s Webhook Secret. Optionally pass{' '}
              <code style={{ backgroundColor: codePillBg, color: codePillText }} className="px-1.5 py-0.5 rounded font-mono text-[11px]">
                &quot;webhook&quot;: true | false
              </code>{' '}
              in <code style={{ backgroundColor: codePillBg, color: codePillText }} className="px-1.5 py-0.5 rounded font-mono text-[11px]">POST /orders/buy</code> to require or opt out per order.
            </p>
            <CodeBlock
              title="Webhook Payload (otp.received)"
              isDark={isDark}
              code={`{\n  "event": "otp.received",\n  "timestamp": "2026-11-30T13:45:00Z",\n  "data": {\n    "order_id": "998120",\n    "server": 3,\n    "phone": "+919876543210",\n    "otp": "482910",\n    "status": "completed"\n  }\n}`}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <CodeBlock
                title="Python · Verify Signature"
                isDark={isDark}
                code={`import hmac, hashlib\n\ndef verify(secret: str, body: bytes, sig: str | None) -> bool:\n    exp = "sha256=" + hmac.new(\n        secret.encode(), body, hashlib.sha256\n    ).hexdigest()\n    return hmac.compare_digest(exp, sig or "")`}
              />
              <CodeBlock
                title="Node.js · Verify Signature"
                isDark={isDark}
                code={`import crypto from 'crypto';\n\nexport function verify(secret, body, sig) {\n  const exp = 'sha256=' + crypto\n    .createHmac('sha256', secret)\n    .update(body).digest('hex');\n  const a = Buffer.from(exp);\n  const b = Buffer.from(sig || '');\n  return a.length === b.length && crypto.timingSafeEqual(a, b);\n}`}
              />
            </div>
          </section>

          {/* 7. Error Codes */}
          <section id="errors" className="scroll-mt-28 lg:scroll-mt-20 space-y-3">
            <h2 style={{ color: headingColor }} className="text-lg sm:text-xl font-extrabold flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-red-400" />
              <span>6. HTTP Error Codes</span>
            </h2>
            <div style={{ backgroundColor: cardBg, borderColor: cardBorder }} className="rounded-2xl border overflow-hidden text-xs">
              <div
                style={{ backgroundColor: isDark ? '#181824' : '#f1f5f9', borderColor: cardBorder, color: mutedColor }}
                className="grid grid-cols-12 px-4 py-2.5 font-bold border-b"
              >
                <div className="col-span-3 sm:col-span-2">Status</div>
                <div className="col-span-9 sm:col-span-10">Meaning</div>
              </div>
              {[
                ['200', 'Success — request completed.'],
                ['400', 'Bad Request — invalid payload or out of stock (auto-refunded).'],
                ['401', 'Unauthorized — missing, invalid, or revoked API key.'],
                ['402', 'Payment Required — insufficient wallet balance.'],
                ['403', 'Forbidden — IP not in key allowlist or account suspended.'],
                ['404', 'Not Found — order ID does not exist or belongs to another user.'],
                ['410', 'Gone — Server 2 bot session has already been logged out and removed (download endpoints).'],
                ['429', 'Rate Limit Exceeded — wait Retry-After seconds before retrying.'],
              ].map(([code, desc]) => (
                <div key={code} style={{ borderColor: cardBorder }} className="grid grid-cols-12 px-4 py-2.5 border-b last:border-none">
                  <div style={{ color: codePillText }} className="col-span-3 sm:col-span-2 font-mono font-bold">
                    {code}
                  </div>
                  <div style={{ color: bodyColor }} className="col-span-9 sm:col-span-10">
                    {desc}
                  </div>
                </div>
              ))}
            </div>

            <div style={{ backgroundColor: cardBg, borderColor: cardBorder, color: bodyColor }} className="p-3.5 rounded-2xl border flex items-center gap-2.5 text-xs">
              <Shield className="w-4 h-4 text-[#22c55e] shrink-0" />
              <span>Manage API keys, IP allowlists, and webhooks inside Settings → Developer API.</span>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};
