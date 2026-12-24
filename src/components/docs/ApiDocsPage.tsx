import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Copy,
  Download,
  Link2,
  Moon,
  Sun,
  WrapText,
} from 'lucide-react';

type LangTab = 'curl' | 'python' | 'node';
type ServerTab = 1 | 2 | 3 | 4 | 5 | 6 | 7;
type DocsTheme = 'light' | 'dark';

const API_BASE = 'https://api.daemonx.in/api/v1';
const DOCS_THEME_KEY = 'daemonx_docs_theme';

const BASE_URL = (
  (import.meta as unknown as { env?: { BASE_URL?: string } })?.env?.BASE_URL || '/'
).replace(/\/$/, '');
const APP_HOME_HREF = `${BASE_URL}/`;
const MD_DOCS_HREF = `${BASE_URL}/daemonx-api-docs.md`;
const LOGO_URL = `${BASE_URL}/deamon-logo.png`;

const SERVER_OPTIONS: readonly ServerTab[] = [1, 2, 3, 4, 5, 6, 7];

interface NavGroup {
  label: string;
  items: { id: string; label: string; method?: string }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Getting Started',
    items: [{ id: 'auth', label: 'Authentication' }],
  },
  {
    label: 'Endpoints',
    items: [
      { id: 'balance', label: 'Balance', method: 'GET' },
      { id: 'services', label: 'List Services', method: 'GET' },
      { id: 'server1-filters', label: 'Server 1 Filters', method: 'GET/POST' },
      { id: 'buy', label: 'Place Order', method: 'POST' },
      { id: 'orders', label: 'Order Status', method: 'GET/POST' },
      { id: 'server7-actions', label: 'Server 7 Actions', method: 'POST' },
    ],
  },
  {
    label: 'Events & Reference',
    items: [
      { id: 'webhooks', label: 'Webhooks' },
      { id: 'errors', label: 'Error Codes' },
    ],
  },
];

const ALL_SECTION_IDS = NAV_GROUPS.flatMap((g) => g.items.map((i) => i.id));

function readInitialDocsTheme(): DocsTheme {
  try {
    const saved = localStorage.getItem(DOCS_THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore storage access errors
  }
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
}

interface DocsPalette {
  canvas: string;
  surface: string;
  heading: string;
  body: string;
  secondary: string;
  accent: string;
  accentSoft: string;
  divider: string;
  codeBg: string;
  codeHeaderBg: string;
  codeText: string;
  getBadgeBg: string;
  getBadgeText: string;
  postBadgeBg: string;
  postBadgeText: string;
  warnBg: string;
  warnBorder: string;
  warnText: string;
}

const LIGHT_PALETTE: DocsPalette = {
  canvas: '#FFFFFF',
  surface: '#F8FAFC',
  heading: '#0F172A',
  body: '#334155',
  secondary: '#53647C',
  accent: '#2563EB',
  accentSoft: 'rgba(37, 99, 235, 0.08)',
  divider: '#E2E8F0',
  codeBg: '#F1F5F9',
  codeHeaderBg: '#E2E8F0',
  codeText: '#0F172A',
  getBadgeBg: '#DCFCE7',
  getBadgeText: '#166534',
  postBadgeBg: '#DBEAFE',
  postBadgeText: '#1E40AF',
  warnBg: '#FFFBEB',
  warnBorder: '#FDE68A',
  warnText: '#92400E',
};

const DARK_PALETTE: DocsPalette = {
  canvas: '#000000',
  surface: '#0A0A0A',
  heading: '#FAFAFA',
  body: '#D4D4D4',
  secondary: '#A3A3A3',
  accent: '#93C5FD',
  accentSoft: 'rgba(147, 197, 253, 0.12)',
  divider: '#262626',
  codeBg: '#050505',
  codeHeaderBg: '#111111',
  codeText: '#E5E5E5',
  getBadgeBg: 'rgba(34, 197, 94, 0.16)',
  getBadgeText: '#86EFAC',
  postBadgeBg: 'rgba(59, 130, 246, 0.18)',
  postBadgeText: '#93C5FD',
  warnBg: 'rgba(245, 158, 11, 0.10)',
  warnBorder: 'rgba(245, 158, 11, 0.35)',
  warnText: '#FCD34D',
};

async function copyText(raw: string): Promise<boolean> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(raw);
      return true;
    } catch {
      // Fallback below
    }
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = raw;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.pointerEvents = 'none';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

const SERVICE_EXAMPLES: Record<
  ServerTab,
  { label: string; shortLabel: string; query: string; desc: string; tip: string; response: string }
> = {
  1: {
    label: 'S1 · Economy TG',
    shortLabel: 'S1 · TG',
    query: '/services?server=1&search=India&spam=no&twofa=yes&offline=7&sort=price_low&limit=20',
    desc: 'Lists ready-to-login Telegram accounts from Server 1 by country. Supports optional per-request filter overrides (spam, geoblock, login_mail, premium, offline, twofa, published_from, published_to, sort) without mutating saved DB filters.',
    tip: 'Copy country and price into POST /orders/buy → item, and optionally pass the same filters object.',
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
    shortLabel: 'S2 · Sessions',
    query: '/services?server=2&tier=good&search=India&limit=20',
    desc: 'Lists Server 2 Telegram session stock grouped by country and account year. Pass tier=good (default) or tier=cheap.',
    tip: 'Copy country, year, and price into POST /orders/buy → item (and set tier).',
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
    shortLabel: 'S3 · OTP',
    query: '/services?server=3&search=whatsapp&limit=20',
    desc: 'Lists Server 3 instant virtual OTP services with service_code, server_code, and price.',
    tip: 'Copy service_code, server_code, name, and price into POST /orders/buy → item.',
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
    shortLabel: 'S4 · SIM',
    query: '/services?server=4&search=telegram&limit=20',
    desc: 'Lists Server 4 private carrier SIM combinations with service_code, country_code, and operator_code.',
    tip: 'Copy service_code, country_code, operator_code, name, and price into POST /orders/buy → item.',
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
    shortLabel: 'S5 · SMM',
    query: '/services?server=5&platform=tg&page=1&limit=20',
    desc: 'Lists paginated Server 5 SMM services. Filter by platform (tg, ig, yt, tt, fb) or search, and paginate with page.',
    tip: 'Copy id (as service_id) and price into POST /orders/buy → item, along with qty and link.',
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
    shortLabel: 'S6 · Multi',
    query: '/services?server=6&search=whatsapp&page=1&limit=20',
    desc: 'Lists paginated Server 6 multi-route virtual OTP services. Also accepts server_code and country query filters.',
    tip: 'Copy service_code, server_code, name, and price into POST /orders/buy → item.',
    response: `{
  "success": true,
  "server": 6,
  "page": 1,
  "has_more": true,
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
    shortLabel: 'S7 · India',
    query: '/services?server=7&search=whatsapp&page=1&limit=20',
    desc: 'Lists paginated Server 7 dedicated India SIM routes. Also accepts server_code and country query filters.',
    tip: 'Supports POST /orders/:id/next-sms and POST /orders/:id/reget. Strict 2-minute (120s) cancel cooldown applies.',
    response: `{
  "success": true,
  "server": 7,
  "page": 1,
  "has_more": true,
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
    desc: 'Purchase a ready-to-login Telegram account from Server 1. Optional filters object overrides saved DB filters for this order.',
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
    desc: 'Session-file delivery (tiers: good / cheap). session_format accepts "session" (default qty=1), "zip" (default qty>1), or "string" (returns Telethon session_string / session_strings).',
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
    desc: 'Allocate a fast virtual OTP number. Poll /orders/{id} every 3–5s or receive webhook events.',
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

function buildRequestSnippet(lang: LangTab, path: string, method: 'GET' | 'POST' = 'GET', body?: string): string {
  const url = `${API_BASE}${path}`;
  if (lang === 'curl') {
    if (method === 'POST' && body) {
      return `curl -s -X POST "${url}" \\\n  -H "X-API-Key: dk_live_YOUR_API_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '${body}'`;
    }
    if (method === 'POST') {
      return `curl -s -X POST "${url}" \\\n  -H "X-API-Key: dk_live_YOUR_API_KEY"`;
    }
    return `curl -s "${url}" \\\n  -H "X-API-Key: dk_live_YOUR_API_KEY"`;
  }
  if (lang === 'python') {
    if (method === 'POST' && body) {
      return `import requests\n\nres = requests.post(\n    "${url}",\n    headers={"X-API-Key": "dk_live_YOUR_API_KEY"},\n    json=${body.replace(/: true/g, ': True').replace(/: false/g, ': False').replace(/: null/g, ': None')},\n    timeout=15,\n)\nprint(res.json())`;
    }
    if (method === 'POST') {
      return `import requests\n\nres = requests.post(\n    "${url}",\n    headers={"X-API-Key": "dk_live_YOUR_API_KEY"},\n    timeout=15,\n)\nprint(res.json())`;
    }
    return `import requests\n\nres = requests.get(\n    "${url}",\n    headers={"X-API-Key": "dk_live_YOUR_API_KEY"},\n    timeout=10,\n)\nprint(res.json())`;
  }
  if (method === 'POST' && body) {
    return `const res = await fetch('${url}', {\n  method: 'POST',\n  headers: {\n    'X-API-Key': 'dk_live_YOUR_API_KEY',\n    'Content-Type': 'application/json',\n  },\n  body: JSON.stringify(${body}),\n});\nconsole.log(await res.json());`;
  }
  if (method === 'POST') {
    return `const res = await fetch('${url}', {\n  method: 'POST',\n  headers: { 'X-API-Key': 'dk_live_YOUR_API_KEY' },\n});\nconsole.log(await res.json());`;
  }
  return `const res = await fetch('${url}', {\n  headers: { 'X-API-Key': 'dk_live_YOUR_API_KEY' },\n});\nconsole.log(await res.json());`;
}

type CodeLang = 'curl' | 'python' | 'node' | 'json';

const LANG_META: Record<CodeLang, { badge: string; darkColor: string; darkBg: string; lightColor: string; lightBg: string }> = {
  curl: {
    badge: 'cURL',
    darkColor: '#38BDF8',
    darkBg: 'rgba(56, 189, 248, 0.14)',
    lightColor: '#0369A1',
    lightBg: 'rgba(3, 105, 161, 0.10)',
  },
  python: {
    badge: 'Python',
    darkColor: '#FACC15',
    darkBg: 'rgba(250, 204, 21, 0.14)',
    lightColor: '#A16207',
    lightBg: 'rgba(161, 98, 7, 0.10)',
  },
  node: {
    badge: 'Node.js',
    darkColor: '#4ADE80',
    darkBg: 'rgba(74, 222, 128, 0.14)',
    lightColor: '#15803D',
    lightBg: 'rgba(21, 128, 61, 0.10)',
  },
  json: {
    badge: 'JSON',
    darkColor: '#C4B5FD',
    darkBg: 'rgba(196, 181, 253, 0.14)',
    lightColor: '#6D28D9',
    lightBg: 'rgba(109, 40, 217, 0.10)',
  },
};

function detectCodeLang(code: string, label: string, explicit?: CodeLang): CodeLang {
  if (explicit) return explicit;
  const trimmed = code.trimStart();
  if (trimmed.startsWith('{') || trimmed.startsWith('[') || /response|payload|json/i.test(label)) {
    return 'json';
  }
  if (trimmed.startsWith('import ') || trimmed.includes('requests.')) return 'python';
  if (trimmed.startsWith('const ') || trimmed.includes('fetch(')) return 'node';
  return 'curl';
}

function renderHighlightedCode(code: string, lang: CodeLang, isDark: boolean): React.ReactNode {
  const cKey = isDark ? '#7DD3FC' : '#0369A1';
  const cStr = isDark ? '#86EFAC' : '#15803D';
  const cNum = isDark ? '#FCD34D' : '#B45309';
  const cKw = isDark ? '#F472B6' : '#BE185D';
  const cFn = isDark ? '#60A5FA' : '#1D4ED8';
  const cFlag = isDark ? '#FBBF24' : '#B45309';
  const cBool = isDark ? '#C4B5FD' : '#7C3AED';
  const cCmd = isDark ? '#38BDF8' : '#0284C7';
  const cPunct = isDark ? '#A3A3A3' : '#64748B';

  const tokenRegex =
    lang === 'json'
      ? /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d+)?/g
      : lang === 'python'
      ? /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|\b(import|from|as|True|False|None|return|def|await|async)\b|\b(requests|print|json|get|post|timeout)\b|-?\d+(?:\.\d+)?/g
      : lang === 'node'
      ? /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|\b(const|let|var|await|async|return|true|false|null)\b|\b(fetch|console|log|JSON|stringify|json|headers|method|body)\b|-?\d+(?:\.\d+)?/g
      : /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|\b(curl|GET|POST|PUT|DELETE)\b|(\s-[sXHd]\b|\\$)/gm;

  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let keyIdx = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(code)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(code.slice(lastIndex, match.index));
    }
    const text = match[0];
    let color: string | undefined;

    if (lang === 'json') {
      if (match[1]) {
        if (match[2]) {
          nodes.push(
            <span key={keyIdx++} style={{ color: cKey }}>
              {match[1]}
            </span>
          );
          nodes.push(
            <span key={keyIdx++} style={{ color: cPunct }}>
              {match[2]}
            </span>
          );
          lastIndex = tokenRegex.lastIndex;
          continue;
        }
        color = cStr;
      } else if (match[3]) {
        color = cBool;
      } else {
        color = cNum;
      }
    } else if (lang === 'python') {
      if (match[1]) color = cStr;
      else if (match[2]) color = cKw;
      else if (match[3]) color = cFn;
      else color = cNum;
    } else if (lang === 'node') {
      if (match[1]) color = cStr;
      else if (match[2]) color = cKw;
      else if (match[3]) color = cFn;
      else color = cNum;
    } else {
      if (match[1]) color = cStr;
      else if (match[2] === 'curl') color = cCmd;
      else if (match[2]) color = cBool;
      else color = cFlag;
    }

    nodes.push(
      <span key={keyIdx++} style={{ color }}>
        {text}
      </span>
    );
    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < code.length) {
    nodes.push(code.slice(lastIndex));
  }

  return nodes;
}

const CodePanel: React.FC<{
  label: string;
  code: string;
  p: DocsPalette;
  allowWrap?: boolean;
  language?: CodeLang;
}> = ({ label, code, p, allowWrap = true, language }) => {
  const [status, setStatus] = useState<'idle' | 'copied' | 'error'>('idle');
  const [wrapped, setWrapped] = useState(false);

  const isDark = p.canvas === '#000000';
  const resolvedLang = detectCodeLang(code, label, language);
  const meta = LANG_META[resolvedLang];
  const highlighted = useMemo(
    () => renderHighlightedCode(code, resolvedLang, isDark),
    [code, resolvedLang, isDark]
  );

  const handleCopy = async () => {
    const ok = await copyText(code);
    setStatus(ok ? 'copied' : 'error');
    window.setTimeout(() => setStatus('idle'), 1800);
  };

  return (
      <div
        style={{ backgroundColor: p.codeBg, borderColor: p.divider }}
        className="rounded-lg border overflow-hidden flex flex-col self-start w-full"
      >
      <div
        style={{ backgroundColor: p.codeHeaderBg, borderColor: p.divider }}
        className="flex items-center justify-between gap-2 px-3 py-1.5 border-b"
      >
        <div className="flex items-center gap-2 min-w-0">
          <span
            style={{
              backgroundColor: isDark ? meta.darkBg : meta.lightBg,
              color: isDark ? meta.darkColor : meta.lightColor,
            }}
            className="px-1.5 py-0.5 rounded font-mono text-[11px] font-semibold shrink-0"
          >
            {meta.badge}
          </span>
          <span style={{ color: p.secondary }} className="text-[12px] font-mono font-medium truncate">
            {label}
          </span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {allowWrap && (
            <button
              type="button"
              onClick={() => setWrapped((w) => !w)}
              aria-pressed={wrapped}
              aria-label={wrapped ? `Disable line wrapping for ${label}` : `Wrap lines for ${label}`}
              style={{
                color: wrapped ? p.accent : p.secondary,
                backgroundColor: wrapped ? p.accentSoft : 'transparent',
              }}
              className="inline-flex items-center gap-1 min-h-[32px] px-2 rounded-md text-[12px] font-medium cursor-pointer transition-colors hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-500"
            >
              <WrapText className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Wrap</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => void handleCopy()}
            aria-label={`Copy ${label}`}
            style={{
              color:
                status === 'copied'
                  ? p.getBadgeText
                  : status === 'error'
                  ? '#DC2626'
                  : p.body,
            }}
            className="inline-flex items-center gap-1 min-h-[32px] px-2 rounded-md text-[12px] font-medium cursor-pointer transition-colors hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-500"
          >
            {status === 'copied' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{status === 'copied' ? 'Copied' : status === 'error' ? 'Failed' : 'Copy'}</span>
          </button>
        </div>
      </div>
      <pre
        tabIndex={0}
        aria-label={label}
        style={{ color: p.codeText }}
        className={`p-4 text-[14px] leading-[22px] font-mono overflow-x-auto docs-code-scroll ${
          isDark ? 'docs-code-scroll-dark' : 'docs-code-scroll-light'
        } focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-blue-500 ${
          wrapped ? 'whitespace-pre-wrap break-words' : 'whitespace-pre'
        }`}
      >
        <code>{highlighted}</code>
      </pre>
    </div>
  );
};

const LanguageBar: React.FC<{
  lang: LangTab;
  onChange: (l: LangTab) => void;
  p: DocsPalette;
}> = ({ lang, onChange, p }) => {
  const isDark = p.canvas === '#000000';
  return (
    <div
      role="group"
      aria-label="Request language"
      style={{ borderColor: p.divider, backgroundColor: p.surface }}
      className="inline-flex items-center gap-0.5 p-0.5 rounded-lg border"
    >
      {(
        [
          { id: 'curl', label: 'cURL' },
          { id: 'python', label: 'Python' },
          { id: 'node', label: 'Node.js' },
        ] as const
      ).map((opt) => {
        const active = lang === opt.id;
        const meta = LANG_META[opt.id];
        return (
          <button
            key={opt.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.id)}
            style={{
              backgroundColor: active ? (isDark ? meta.darkBg : meta.lightBg) : 'transparent',
              color: active ? (isDark ? meta.darkColor : meta.lightColor) : p.secondary,
              borderColor: active ? (isDark ? meta.darkColor : meta.lightColor) : 'transparent',
            }}
            className="px-2.5 py-1 rounded-md border text-[12px] font-semibold cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-500"
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
};

const ServerPicker: React.FC<{
  selected: ServerTab;
  onChange: (s: ServerTab) => void;
  p: DocsPalette;
  label: string;
}> = ({ selected, onChange, p, label }) => (
  <div className="space-y-2">
    <div style={{ color: p.secondary }} className="text-[12px] font-medium">
      {label}
    </div>
    <div
      role="group"
      aria-label={label}
      className="flex flex-wrap items-center gap-1.5"
    >
      {SERVER_OPTIONS.map((srv) => {
        const active = selected === srv;
        return (
          <button
            key={srv}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(srv)}
            style={{
              backgroundColor: active ? p.accentSoft : p.surface,
              borderColor: active ? p.accent : p.divider,
              color: active ? p.accent : p.body,
            }}
            className="px-2.5 py-1.5 rounded-md border text-[13px] font-medium cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-500"
          >
            {SERVICE_EXAMPLES[srv].shortLabel}
          </button>
        );
      })}
    </div>
  </div>
);

const MethodBadge: React.FC<{ method: 'GET' | 'POST' | 'GET/POST'; p: DocsPalette }> = ({ method, p }) => {
  const isGet = method === 'GET';
  return (
    <span
      style={{
        backgroundColor: isGet ? p.getBadgeBg : p.postBadgeBg,
        color: isGet ? p.getBadgeText : p.postBadgeText,
      }}
      className="inline-flex items-center px-2 py-0.5 rounded font-mono text-[12px] font-semibold tracking-wide shrink-0"
    >
      {method}
    </span>
  );
};

const SectionHeading: React.FC<{
  id: string;
  children: React.ReactNode;
  p: DocsPalette;
}> = ({ id, children, p }) => {
  const [copiedLink, setCopiedLink] = useState(false);

  const handleCopyAnchor = async () => {
    const url = `${window.location.origin}${window.location.pathname}#${id}`;
    const ok = await copyText(url);
    if (ok) {
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 1500);
    }
  };

  return (
    <div className="flex items-center gap-2 group">
      <h2
        style={{ color: p.heading }}
        className="text-[22px] leading-[30px] font-semibold tracking-tight"
      >
        {children}
      </h2>
      <button
        type="button"
        onClick={() => void handleCopyAnchor()}
        aria-label={`Copy link to ${id} section`}
        style={{ color: copiedLink ? p.getBadgeText : p.secondary }}
        className="p-1.5 rounded-md opacity-60 group-hover:opacity-100 focus-visible:opacity-100 cursor-pointer transition-opacity focus-visible:outline-2 focus-visible:outline-blue-500"
      >
        {copiedLink ? <Check className="w-4 h-4" /> : <Link2 className="w-4 h-4" />}
      </button>
    </div>
  );
};

const DocsTable: React.FC<{
  caption: string;
  headers: string[];
  rows: React.ReactNode[][];
  p: DocsPalette;
}> = ({ caption, headers, rows, p }) => (
  <div
    style={{ borderColor: p.divider }}
    className="w-full overflow-x-auto rounded-lg border"
  >
    <table className="w-full border-collapse text-left text-[14px] leading-[22px]">
      <caption className="sr-only">{caption}</caption>
      <thead style={{ backgroundColor: p.surface, borderColor: p.divider }} className="border-b">
        <tr>
          {headers.map((h) => (
            <th
              key={h}
              scope="col"
              style={{ color: p.secondary }}
              className="px-4 py-2.5 font-semibold whitespace-nowrap"
            >
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((cells, rIdx) => (
          <tr
            key={rIdx}
            style={{ borderColor: p.divider }}
            className="border-b last:border-b-0 align-top"
          >
            {cells.map((cell, cIdx) =>
              cIdx === 0 ? (
                <th
                  key={cIdx}
                  scope="row"
                  style={{ color: p.heading }}
                  className="px-4 py-3 font-medium whitespace-nowrap"
                >
                  {cell}
                </th>
              ) : (
                <td key={cIdx} style={{ color: p.body }} className="px-4 py-3">
                  {cell}
                </td>
              )
            )}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export const ApiDocsPage: React.FC = () => {
  const [docsTheme, setDocsTheme] = useState<DocsTheme>(readInitialDocsTheme);
  const [lang, setLang] = useState<LangTab>('curl');
  const [selectedServer, setSelectedServer] = useState<ServerTab>(3);
  const [activeSection, setActiveSection] = useState<string>('auth');
  const [baseCopied, setBaseCopied] = useState<'idle' | 'copied' | 'error'>('idle');
  const jumpMenuRef = useRef<HTMLDetailsElement | null>(null);

  const isDark = docsTheme === 'dark';
  const p = isDark ? DARK_PALETTE : LIGHT_PALETTE;

  // Sync SEO metadata
  useEffect(() => {
    document.title = 'Daemon OTP API v1 — Virtual OTP & Telegram API Docs';
    const desc = document.querySelector('meta[name="description"]');
    if (desc) {
      desc.setAttribute(
        'content',
        'REST API v1 and Webhooks documentation for Daemon OTP: virtual SMS OTPs, aged Telegram .session/TData accounts, and SMM orders across Servers 1–7.'
      );
    }
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) {
      canonical.setAttribute('href', 'https://daemonx.in/docs');
    }
  }, []);

  // Resolve direct URL hash after lazy mount and listen for hashchange
  useEffect(() => {
    const scrollToHash = () => {
      const raw = window.location.hash.replace(/^#/, '');
      if (!raw) return;
      const target = document.getElementById(raw);
      if (target) {
        target.scrollIntoView({ behavior: 'auto', block: 'start' });
        setActiveSection(raw);
      }
    };
    const raf = requestAnimationFrame(scrollToHash);
    window.addEventListener('hashchange', scrollToHash);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('hashchange', scrollToHash);
    };
  }, []);

  // Track active section in sidebar via IntersectionObserver (never pushes history)
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-88px 0px -65% 0px', threshold: [0, 0.25] }
    );
    ALL_SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const handleToggleTheme = () => {
    setDocsTheme((prev) => {
      const next: DocsTheme = prev === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem(DOCS_THEME_KEY, next);
      } catch {
        // Ignore storage errors; never touch krish_theme
      }
      return next;
    });
  };

  const handleCopyBase = async () => {
    const ok = await copyText(API_BASE);
    setBaseCopied(ok ? 'copied' : 'error');
    window.setTimeout(() => setBaseCopied('idle'), 1600);
  };

  const handleNavClick = (id: string) => {
    setActiveSection(id);
    if (jumpMenuRef.current) jumpMenuRef.current.open = false;
  };

  const activeService = SERVICE_EXAMPLES[selectedServer];
  const activeBuy = BUY_EXAMPLES[selectedServer];

  const authSnippet = useMemo(() => buildRequestSnippet(lang, '/balance', 'GET'), [lang]);
  const serviceSnippet = useMemo(
    () => buildRequestSnippet(lang, activeService.query, 'GET'),
    [lang, activeService.query]
  );
  const buySnippet = useMemo(
    () => buildRequestSnippet(lang, '/orders/buy', 'POST', activeBuy.body),
    [lang, activeBuy.body]
  );
  const statusSnippet = useMemo(
    () => buildRequestSnippet(lang, '/orders/998120', 'GET'),
    [lang]
  );
  const cancelSnippet = useMemo(
    () => buildRequestSnippet(lang, '/orders/998120/cancel', 'POST'),
    [lang]
  );
  const nextSmsSnippet = useMemo(
    () => buildRequestSnippet(lang, '/orders/XyZ123AbC456/next-sms', 'POST'),
    [lang]
  );
  const regetSnippet = useMemo(
    () => buildRequestSnippet(lang, '/orders/XyZ123AbC456/reget', 'POST'),
    [lang]
  );

  return (
    <div
      style={{
        backgroundColor: p.canvas,
        color: p.body,
        colorScheme: isDark ? 'dark' : 'light',
        fontFamily: "'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      }}
      className="min-h-screen w-full transition-colors duration-150 select-text"
    >
      {/* Top Bar */}
      <header
        style={{
          backgroundColor: isDark ? 'rgba(0, 0, 0, 0.94)' : 'rgba(255, 255, 255, 0.94)',
          borderColor: p.divider,
        }}
        className="sticky top-0 z-30 border-b backdrop-blur-md"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <a
              href={APP_HOME_HREF}
              style={{ color: p.heading }}
              className="inline-flex items-center gap-2 font-semibold text-[15px] tracking-tight truncate hover:opacity-85"
            >
              <img
                src={LOGO_URL}
                alt="Daemon OTP logo"
                className="w-7 h-7 rounded-md object-contain bg-black p-0.5 shrink-0 border border-neutral-800"
                onError={(e) => {
                  const target = e.currentTarget;
                  if (!target.src.endsWith('deamon-logo.webp')) {
                    target.src = `${BASE_URL}/deamon-logo.webp`;
                  }
                }}
              />
              <span className="truncate">Daemon OTP</span>
            </a>
            <span style={{ color: p.divider }} aria-hidden="true">
              /
            </span>
            <span style={{ color: p.secondary }} className="text-[14px] font-medium whitespace-nowrap">
              API v1
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={APP_HOME_HREF}
              style={{
                backgroundColor: isDark ? '#FAFAFA' : '#0F172A',
                color: isDark ? '#000000' : '#FFFFFF',
              }}
              className="inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-md text-[13px] font-medium whitespace-nowrap hover:opacity-90 transition-opacity focus-visible:outline-2 focus-visible:outline-blue-500"
            >
              <span>Get API Key</span>
            </a>

            <a
              href={MD_DOCS_HREF}
              download="daemonx-api-docs.md"
              style={{
                color: p.body,
                borderColor: p.divider,
                backgroundColor: p.surface,
              }}
              className="inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-md border text-[13px] font-medium whitespace-nowrap hover:opacity-85 transition-opacity focus-visible:outline-2 focus-visible:outline-blue-500"
              title="Download full Markdown reference for developers and AI tools"
            >
              <Download className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Download .md</span>
              <span className="sm:hidden">.md</span>
            </a>

            <button
              type="button"
              onClick={handleToggleTheme}
              aria-label={isDark ? 'Switch documentation to light theme' : 'Switch documentation to dark theme'}
              title={isDark ? 'Light theme' : 'Dark theme'}
              style={{
                color: p.body,
                borderColor: p.divider,
                backgroundColor: p.surface,
              }}
              className="inline-flex items-center justify-center w-[34px] h-[34px] rounded-md border cursor-pointer hover:opacity-85 transition-opacity focus-visible:outline-2 focus-visible:outline-blue-500"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <a
              href={APP_HOME_HREF}
              style={{ color: p.accent }}
              className="hidden md:inline-flex items-center gap-1 min-h-[34px] px-2 text-[13px] font-medium whitespace-nowrap hover:underline focus-visible:outline-2 focus-visible:outline-blue-500 rounded-md"
            >
              <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
              <span>Dashboard</span>
            </a>
          </div>
        </div>
      </header>

      {/* Main Layout */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
        {/* Compact Jump Menu for < 1120px (mobile / tablet) */}
        <details
          ref={jumpMenuRef}
          style={{ borderColor: p.divider, backgroundColor: p.surface }}
          className="lg:hidden mb-8 rounded-lg border"
        >
          <summary
            style={{ color: p.heading }}
            className="flex items-center justify-between px-4 py-3 text-[14px] font-medium cursor-pointer list-none"
          >
            <span>On this page</span>
            <ChevronDown className="w-4 h-4 opacity-70" />
          </summary>
          <nav aria-label="API sections" style={{ borderColor: p.divider }} className="border-t px-4 py-3 space-y-4">
            {NAV_GROUPS.map((group) => (
              <div key={group.label} className="space-y-1">
                <div style={{ color: p.secondary }} className="text-[12px] font-semibold uppercase tracking-wider">
                  {group.label}
                </div>
                <ul className="space-y-0.5">
                  {group.items.map((item) => {
                    const active = activeSection === item.id;
                    return (
                      <li key={item.id}>
                        <a
                          href={`#${item.id}`}
                          aria-current={active ? 'location' : undefined}
                          onClick={() => handleNavClick(item.id)}
                          style={{
                            color: active ? p.accent : p.body,
                            backgroundColor: active ? p.accentSoft : 'transparent',
                          }}
                          className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md text-[14px] leading-[21px]"
                        >
                          <span>{item.label}</span>
                          {item.method && (
                            <span style={{ color: p.secondary }} className="font-mono text-[11px]">
                              {item.method}
                            </span>
                          )}
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>
        </details>

        <div className="lg:grid lg:grid-cols-[248px_minmax(0,1fr)] lg:gap-10">
          {/* Desktop Sticky Sidebar */}
          <aside className="hidden lg:block">
            <nav aria-label="API documentation navigation" className="sticky top-24 space-y-6">
              {NAV_GROUPS.map((group) => (
                <div key={group.label} className="space-y-1.5">
                  <div
                    style={{ color: p.secondary }}
                    className="px-2.5 text-[12px] font-semibold uppercase tracking-wider"
                  >
                    {group.label}
                  </div>
                  <ul className="space-y-0.5">
                    {group.items.map((item) => {
                      const active = activeSection === item.id;
                      return (
                        <li key={item.id}>
                          <a
                            href={`#${item.id}`}
                            aria-current={active ? 'location' : undefined}
                            onClick={() => handleNavClick(item.id)}
                            style={{
                              color: active ? p.accent : p.body,
                              backgroundColor: active ? p.accentSoft : 'transparent',
                              borderLeftColor: active ? p.accent : 'transparent',
                            }}
                            className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-r-md border-l-2 text-[14px] leading-[21px] font-medium transition-colors hover:opacity-85 focus-visible:outline-2 focus-visible:outline-blue-500"
                          >
                            <span className="truncate">{item.label}</span>
                            {item.method && (
                              <span style={{ color: p.secondary }} className="font-mono text-[11px] shrink-0">
                                {item.method}
                              </span>
                            )}
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </nav>
          </aside>

          {/* Main Documentation Content */}
          <main className="min-w-0 space-y-14 pb-20">
            {/* Hero / Overview */}
            <header style={{ borderColor: p.divider }} className="pb-10 border-b space-y-5">
              <div className="max-w-[70ch] space-y-3">
                <h1
                  style={{ color: p.heading }}
                  className="text-[30px] leading-[38px] font-semibold tracking-tight"
                >
                  Daemon OTP REST API Reference
                </h1>
                <p style={{ color: p.body }} className="text-[16px] leading-[26px]">
                  Programmatic access to virtual SMS OTP numbers (Servers 3, 4, 6, 7), aged Telegram accounts and
                  sessions (Servers 1, 2), and SMM growth services (Server 5) using your wallet balance in INR.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <div
                  style={{ backgroundColor: p.surface, borderColor: p.divider }}
                  className="inline-flex items-center gap-2 max-w-full rounded-md border px-3 py-1.5"
                >
                  <span style={{ color: p.secondary }} className="text-[12px] font-medium shrink-0">
                    Base URL
                  </span>
                  <code
                    style={{ color: p.heading }}
                    className="font-mono text-[14px] break-all select-all"
                  >
                    {API_BASE}
                  </code>
                  <button
                    type="button"
                    onClick={() => void handleCopyBase()}
                    aria-label="Copy API base URL"
                    style={{ color: baseCopied === 'copied' ? p.getBadgeText : p.accent }}
                    className="inline-flex items-center gap-1 min-h-[28px] px-1.5 rounded text-[12px] font-medium shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-500"
                  >
                    {baseCopied === 'copied' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{baseCopied === 'copied' ? 'Copied' : baseCopied === 'error' ? 'Failed' : 'Copy'}</span>
                  </button>
                </div>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-[70ch] pt-2 text-[14px] leading-[21px]">
                <div>
                  <dt style={{ color: p.secondary }} className="text-[12px] font-medium">
                    Servers supported
                  </dt>
                  <dd style={{ color: p.heading }} className="font-medium mt-0.5">
                    Servers 1–7 (JSON REST)
                  </dd>
                </div>
                <div>
                  <dt style={{ color: p.secondary }} className="text-[12px] font-medium">
                    Rate limit
                  </dt>
                  <dd style={{ color: p.heading }} className="font-medium mt-0.5">
                    60 req/min per key &amp; IP
                  </dd>
                </div>
                <div>
                  <dt style={{ color: p.secondary }} className="text-[12px] font-medium">
                    Webhooks
                  </dt>
                  <dd style={{ color: p.heading }} className="font-medium mt-0.5">
                    HTTPS · HMAC-SHA256
                  </dd>
                </div>
              </dl>
            </header>

            {/* 1. Authentication */}
            <section id="auth" style={{ borderColor: p.divider }} className="scroll-mt-20 pb-12 border-b space-y-5">
              <div className="space-y-2 max-w-[70ch]">
                <SectionHeading id="auth" p={p}>
                  Authentication
                </SectionHeading>
                <p className="text-[16px] leading-[26px]">
                  Create and manage API keys inside{' '}
                  <a
                    href={APP_HOME_HREF}
                    style={{ color: p.accent }}
                    className="font-medium hover:underline"
                  >
                    Daemon OTP Dashboard → Settings → Developer API
                  </a>
                  . Pass your key on every request using either the{' '}
                  <code style={{ color: p.heading }} className="font-mono text-[14px]">
                    X-API-Key
                  </code>{' '}
                  header or an{' '}
                  <code style={{ color: p.heading }} className="font-mono text-[14px]">
                    Authorization: Bearer
                  </code>{' '}
                  header.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 max-w-[70ch]">
                <LanguageBar lang={lang} onChange={setLang} p={p} />
                <span style={{ color: p.secondary }} className="text-[13px]">
                  Keep keys secret — never expose them in browser code.
                </span>
              </div>

              <div className="2xl:grid 2xl:grid-cols-[minmax(0,560px)_minmax(0,1fr)] 2xl:gap-8 space-y-5 2xl:space-y-0">
                <div className="space-y-3 text-[15px] leading-[24px]">
                  <DocsTable
                    caption="Supported authentication headers"
                    headers={['Header', 'Value']}
                    rows={[
                      [
                        <code key="x" className="font-mono text-[13px]">
                          X-API-Key
                        </code>,
                        <code key="xv" className="font-mono text-[13px]">
                          dk_live_YOUR_API_KEY
                        </code>,
                      ],
                      [
                        <code key="a" className="font-mono text-[13px]">
                          Authorization
                        </code>,
                        <code key="av" className="font-mono text-[13px]">
                          Bearer dk_live_YOUR_API_KEY
                        </code>,
                      ],
                    ]}
                    p={p}
                  />
                </div>
                <CodePanel label={`Verify key · ${lang === 'node' ? 'Node.js' : lang === 'python' ? 'Python' : 'cURL'}`} code={authSnippet} p={p} />
              </div>
            </section>

            {/* 2. Balance */}
            <section id="balance" style={{ borderColor: p.divider }} className="scroll-mt-20 pb-12 border-b space-y-5">
              <div className="space-y-3 max-w-[70ch]">
                <SectionHeading id="balance" p={p}>
                  Get Balance
                </SectionHeading>
                <div className="flex flex-wrap items-center gap-2.5">
                  <MethodBadge method="GET" p={p} />
                  <code style={{ color: p.heading }} className="font-mono text-[15px] leading-[22px] font-medium">
                    /balance
                  </code>
                </div>
                <p className="text-[16px] leading-[26px]">
                  Returns the API key owner&apos;s wallet balance, non-transferable promo balance, currency (INR), and
                  current USDT exchange rate. Use this as your first smoke test after generating a key.
                </p>
              </div>

              <div className="2xl:grid 2xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] 2xl:gap-6 2xl:items-start space-y-4 2xl:space-y-0">
                <CodePanel label={`Request · ${lang === 'node' ? 'Node.js' : lang === 'python' ? 'Python' : 'cURL'}`} code={authSnippet} p={p} />
                <CodePanel
                  label="Response · 200 OK"
                  code={`{\n  "success": true,\n  "user_id": 123456789,\n  "balance": 540,\n  "promo_balance": 20,\n  "currency": "INR",\n  "exchange_rate_usdt": 87\n}`}
                  p={p}
                />
              </div>
            </section>

            {/* 3. List Services */}
            <section id="services" style={{ borderColor: p.divider }} className="scroll-mt-20 pb-12 border-b space-y-6">
              <div className="space-y-3 max-w-[70ch]">
                <SectionHeading id="services" p={p}>
                  List Services
                </SectionHeading>
                <div className="flex flex-wrap items-center gap-2.5">
                  <MethodBadge method="GET" p={p} />
                  <code style={{ color: p.heading }} className="font-mono text-[15px] leading-[22px] font-medium">
                    /services?server=1..7
                  </code>
                </div>
                <p className="text-[16px] leading-[26px]">
                  Pass all parameters in the URL query string (no JSON body). The server selector below stays synced
                  with <a href="#buy" style={{ color: p.accent }} className="hover:underline">Place Order</a> so you
                  can follow one server end-to-end.
                </p>
              </div>

              <DocsTable
                caption="GET /services query parameters"
                headers={['Parameter', 'Required', 'Type & Description']}
                rows={[
                  [
                    <code key="server" className="font-mono text-[13px]">server</code>,
                    'Required',
                    'integer — 1 (TG Economy), 2 (Sessions), 3 (Fast OTP), 4 (Fresh SIM), 5 (SMM), 6 (Multi-Route), or 7 (India Direct).',
                  ],
                  [
                    <code key="search" className="font-mono text-[13px]">search</code>,
                    'Optional',
                    'string — Keyword filter by country or service name.',
                  ],
                  [
                    <code key="tier" className="font-mono text-[13px]">tier</code>,
                    'Optional',
                    'string (Server 2 only) — "good" (default) or "cheap".',
                  ],
                  [
                    <code key="platform" className="font-mono text-[13px]">platform</code>,
                    'Optional',
                    'string (Server 5 only) — Platform slug filter (e.g. tg, ig, yt, tt, fb).',
                  ],
                  [
                    <code key="server_code" className="font-mono text-[13px]">server_code</code>,
                    'Optional',
                    'string (Servers 6 & 7) — Filter by route/server code.',
                  ],
                  [
                    <code key="country" className="font-mono text-[13px]">country</code>,
                    'Optional',
                    'string (Servers 6 & 7) — Filter by country name or country_code.',
                  ],
                  [
                    <code key="page" className="font-mono text-[13px]">page</code>,
                    'Optional',
                    'integer (Servers 5, 6, 7) — Page number starting at 1 (default 1).',
                  ],
                  [
                    <code key="limit" className="font-mono text-[13px]">limit</code>,
                    'Optional',
                    'integer — Max items returned (1–200; capped at 100 on Server 5; default 50).',
                  ],
                ]}
                p={p}
              />

              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <ServerPicker
                    selected={selectedServer}
                    onChange={setSelectedServer}
                    p={p}
                    label="Shared server example (synced with Place Order)"
                  />
                  <LanguageBar lang={lang} onChange={setLang} p={p} />
                </div>

                <div className="max-w-[70ch] space-y-1.5">
                  <p className="text-[15px] leading-[24px]">{activeService.desc}</p>
                  <p style={{ color: p.secondary }} className="text-[14px] leading-[21px]">
                    {activeService.tip}
                  </p>
                </div>

                <div className="2xl:grid 2xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] 2xl:gap-6 2xl:items-start space-y-4 2xl:space-y-0">
                  <CodePanel
                    label={`Request · ${activeService.label}`}
                    code={serviceSnippet}
                    p={p}
                  />
                  <CodePanel
                    label={`Response · 200 OK · ${activeService.label}`}
                    code={activeService.response}
                    p={p}
                  />
                </div>
              </div>
            </section>

            {/* 4. Server 1 Filters */}
            <section id="server1-filters" style={{ borderColor: p.divider }} className="scroll-mt-20 pb-12 border-b space-y-5">
              <div className="space-y-3 max-w-[70ch]">
                <SectionHeading id="server1-filters" p={p}>
                  Server 1 Filters &amp; Stock Check
                </SectionHeading>
                <div className="flex flex-wrap items-center gap-2.5">
                  <MethodBadge method="GET/POST" p={p} />
                  <code style={{ color: p.heading }} className="font-mono text-[15px] leading-[22px] font-medium">
                    /server1/filters
                  </code>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <MethodBadge method="GET" p={p} />
                  <code style={{ color: p.heading }} className="font-mono text-[15px] leading-[22px] font-medium">
                    /server1/check?country=India
                  </code>
                </div>
                <p className="text-[16px] leading-[26px]">
                  Read or persist your default Server 1 Telegram account filters via{' '}
                  <code className="font-mono text-[14px]">/server1/filters</code>, or check live filtered stock for a
                  single country via <code className="font-mono text-[14px]">/server1/check</code>. You may also pass
                  these keys as query overrides on <code className="font-mono text-[14px]">GET /services?server=1</code>{' '}
                  or inside <code className="font-mono text-[14px]">filters</code> on{' '}
                  <code className="font-mono text-[14px]">POST /orders/buy</code>.
                </p>
              </div>

              <DocsTable
                caption="Server 1 filter keys"
                headers={['Filter Key', 'Accepted Values']}
                rows={[
                  [<code key="spam" className="font-mono text-[13px]">spam</code>, '"no", "yes", or "any"'],
                  [<code key="geo" className="font-mono text-[13px]">geoblock</code>, '"no", "yes", or "any"'],
                  [<code key="mail" className="font-mono text-[13px]">login_mail</code>, '"yes", "no", or "any"'],
                  [<code key="prem" className="font-mono text-[13px]">premium</code>, '"yes", "no", or "any"'],
                  [<code key="off" className="font-mono text-[13px]">offline</code>, '"any" or integer days (1–3650)'],
                  [<code key="twofa" className="font-mono text-[13px]">twofa</code>, '"no", "yes", or "any"'],
                  [<code key="pf" className="font-mono text-[13px]">published_from</code>, '"any" or YYYY-MM-DD'],
                  [<code key="pt" className="font-mono text-[13px]">published_to</code>, '"any" or YYYY-MM-DD'],
                  [<code key="sort" className="font-mono text-[13px]">sort</code>, '"az", "price_low", "price_high", "stock_high", or "stock_low"'],
                ]}
                p={p}
              />
            </section>

            {/* 5. Place Order */}
            <section id="buy" style={{ borderColor: p.divider }} className="scroll-mt-20 pb-12 border-b space-y-6">
              <div className="space-y-3 max-w-[70ch]">
                <SectionHeading id="buy" p={p}>
                  Place Order
                </SectionHeading>
                <div className="flex flex-wrap items-center gap-2.5">
                  <MethodBadge method="POST" p={p} />
                  <code style={{ color: p.heading }} className="font-mono text-[15px] leading-[22px] font-medium">
                    /orders/buy
                  </code>
                </div>
                <p className="text-[16px] leading-[26px]">
                  Purchases an account, session, virtual OTP number, or SMM order from Servers 1–7 and debits your
                  balance atomically.
                </p>
              </div>

              <DocsTable
                caption="POST /orders/buy body fields"
                headers={['Field', 'Required', 'Type & Description']}
                rows={[
                  [
                    <code key="b-srv" className="font-mono text-[13px]">server</code>,
                    'Required',
                    'integer — 1, 2, 3, 4, 5, 6, or 7.',
                  ],
                  [
                    <code key="b-item" className="font-mono text-[13px]">item</code>,
                    'Required',
                    'object — Service descriptor copied from GET /services (must include positive numeric price if provided).',
                  ],
                  [
                    <code key="b-qty" className="font-mono text-[13px]">qty</code>,
                    'Optional',
                    'integer — Positive integer (1–1,000,000; default 1). Servers 1, 3, 4, 6, 7 enforce qty = 1.',
                  ],
                  [
                    <code key="b-tier" className="font-mono text-[13px]">tier</code>,
                    'Optional',
                    'string (Server 2) — "good" (default) or "cheap".',
                  ],
                  [
                    <code key="b-sfmt" className="font-mono text-[13px]">session_format</code>,
                    'Optional',
                    'string (Server 2) — "session" (default qty=1), "zip" (default qty>1), or "string" (returns session_string / session_strings).',
                  ],
                  [
                    <code key="b-flt" className="font-mono text-[13px]">filters</code>,
                    'Optional',
                    'object (Server 1) — Optional per-order filter override object using the 9 keys above.',
                  ],
                  [
                    <code key="b-wh" className="font-mono text-[13px]">webhook</code>,
                    'Optional',
                    'boolean — Enables webhook watcher for Servers 3, 4, 6, 7. Returns HTTP 400 if true and key has no webhook_url.',
                  ],
                ]}
                p={p}
              />

              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <ServerPicker
                    selected={selectedServer}
                    onChange={setSelectedServer}
                    p={p}
                    label="Shared server example (synced with List Services)"
                  />
                  <LanguageBar lang={lang} onChange={setLang} p={p} />
                </div>

                <p className="text-[15px] leading-[24px] max-w-[70ch]">{activeBuy.desc}</p>

                <div className="2xl:grid 2xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] 2xl:gap-6 2xl:items-start space-y-4 2xl:space-y-0">
                  <CodePanel label={`Request · ${activeBuy.label}`} code={buySnippet} p={p} />
                  <CodePanel label={`Response · 200 OK · ${activeBuy.label}`} code={activeBuy.response} p={p} />
                </div>
              </div>
            </section>

            {/* 6. Order Status & Cancel */}
            <section id="orders" style={{ borderColor: p.divider }} className="scroll-mt-20 pb-12 border-b space-y-6">
              <div className="space-y-3 max-w-[70ch]">
                <SectionHeading id="orders" p={p}>
                  Order Status &amp; Cancel
                </SectionHeading>
                <div className="flex flex-wrap items-center gap-2.5">
                  <MethodBadge method="GET" p={p} />
                  <code style={{ color: p.heading }} className="font-mono text-[15px] leading-[22px] font-medium">
                    /orders/:order_id
                  </code>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <MethodBadge method="POST" p={p} />
                  <code style={{ color: p.heading }} className="font-mono text-[15px] leading-[22px] font-medium">
                    /orders/:order_id/cancel
                  </code>
                </div>
                <p className="text-[16px] leading-[26px]">
                  Poll OTP orders (Servers 3, 4, 6, 7) every 3–5 seconds until{' '}
                  <code className="font-mono text-[14px]">status</code> reaches{' '}
                  <code className="font-mono text-[14px]">completed</code> (with{' '}
                  <code className="font-mono text-[14px]">otp</code>) or{' '}
                  <code className="font-mono text-[14px]">cancelled</code>. For Server 5 SMM orders, pass the{' '}
                  <code className="font-mono text-[14px]">SMM_&lt;id&gt;</code> order ID.
                </p>
              </div>

              <div className="2xl:grid 2xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] 2xl:gap-6 2xl:items-start space-y-4 2xl:space-y-0">
                <CodePanel label="Poll order status" code={statusSnippet} p={p} />
                <CodePanel label="Cancel & refund order" code={cancelSnippet} p={p} />
              </div>

              <DocsTable
                caption="Order status reference across Servers 1–7"
                headers={['Status', 'Servers', 'Meaning']}
                rows={[
                  [<code key="st-w" className="font-mono text-[13px]">waiting</code>, '3, 4, 6, 7', 'Number allocated; waiting for incoming SMS OTP.'],
                  [<code key="st-c" className="font-mono text-[13px]">completed</code>, '1–7', 'Delivered (OTP code received for virtual numbers; SMM finished).'],
                  [<code key="st-x" className="font-mono text-[13px]">cancelled</code>, '3, 4, 5, 6, 7', 'Cancelled and refunded atomically where eligible.'],
                  [<code key="st-p" className="font-mono text-[13px]">pending / processing</code>, '5', 'SMM order submitted to provider and actively fulfilling.'],
                  [<code key="st-par" className="font-mono text-[13px]">partial</code>, '5', 'Partially fulfilled; remaining quantity tracked in remains.'],
                ]}
                p={p}
              />
            </section>

            {/* 7. Server 7 Actions */}
            <section id="server7-actions" style={{ borderColor: p.divider }} className="scroll-mt-20 pb-12 border-b space-y-5">
              <div className="space-y-3 max-w-[70ch]">
                <SectionHeading id="server7-actions" p={p}>
                  Server 7 Actions
                </SectionHeading>
                <div className="flex flex-wrap items-center gap-2.5">
                  <MethodBadge method="POST" p={p} />
                  <code style={{ color: p.heading }} className="font-mono text-[15px] leading-[22px] font-medium">
                    /orders/:order_id/next-sms
                  </code>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <MethodBadge method="POST" p={p} />
                  <code style={{ color: p.heading }} className="font-mono text-[15px] leading-[22px] font-medium">
                    /orders/:order_id/reget
                  </code>
                </div>
                <div
                  style={{ backgroundColor: p.warnBg, borderColor: p.warnBorder, color: p.warnText }}
                  className="rounded-lg border px-4 py-3 text-[14px] leading-[22px]"
                >
                  <strong>2-minute cancel cooldown:</strong> Server 7 enforces a strict 120-second cooldown after
                  purchase. Calling <code className="font-mono text-[13px]">/cancel</code> earlier returns HTTP{' '}
                  <code className="font-mono text-[13px]">400</code> and does not refund.
                </div>
              </div>

              <div className="2xl:grid 2xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] 2xl:gap-6 2xl:items-start space-y-4 2xl:space-y-0">
                <CodePanel label="Request next SMS (same active number)" code={nextSmsSnippet} p={p} />
                <CodePanel label="Re-OTP (new paid order on same number)" code={regetSnippet} p={p} />
              </div>
            </section>

            {/* 8. Webhooks */}
            <section id="webhooks" style={{ borderColor: p.divider }} className="scroll-mt-20 pb-12 border-b space-y-5">
              <div className="space-y-2 max-w-[70ch]">
                <SectionHeading id="webhooks" p={p}>
                  Webhooks
                </SectionHeading>
                <p className="text-[16px] leading-[26px]">
                  Configure an HTTPS webhook URL on your API key (public IPs only). For virtual OTP orders on{' '}
                  <strong style={{ color: p.heading }}>Servers 3, 4, 6, and 7</strong>, Daemon OTP dispatches signed{' '}
                  <code className="font-mono text-[14px]">POST</code> events:
                </p>
              </div>

              <DocsTable
                caption="Webhook event types"
                headers={['Event', 'Trigger']}
                rows={[
                  [
                    <code key="ev-otp" className="font-mono text-[13px]">otp.received</code>,
                    'OTP code arrived (status is "completed" and otp field is populated).',
                  ],
                  [
                    <code key="ev-can" className="font-mono text-[13px]">order.cancelled</code>,
                    'Order terminated (status is "cancelled", "logged_out", or "session_invalid").',
                  ],
                ]}
                p={p}
              />

              <CodePanel
                label="Webhook payload · otp.received"
                code={`{\n  "event": "otp.received",\n  "order_id": "998120",\n  "server": 3,\n  "phone": "+919876543210",\n  "otp": "482910",\n  "status": "completed"\n}`}
                p={p}
              />
            </section>

            {/* 9. Error Codes */}
            <section id="errors" className="scroll-mt-20 space-y-5">
              <div className="space-y-2 max-w-[70ch]">
                <SectionHeading id="errors" p={p}>
                  Error Codes
                </SectionHeading>
                <p className="text-[16px] leading-[26px]">
                  Failed requests return <code className="font-mono text-[14px]">{`{ "success": false, "error": "..." }`}</code>{' '}
                  with standard HTTP status codes.
                </p>
              </div>

              <DocsTable
                caption="HTTP error codes"
                headers={['Status', 'Meaning']}
                rows={[
                  [<code key="400" className="font-mono text-[13px]">400</code>, 'Invalid parameter, unsupported server/filter, missing webhook_url when webhook=true, or Server 7 cancel before 2-minute cooldown.'],
                  [<code key="401" className="font-mono text-[13px]">401</code>, 'Missing, revoked, or invalid API key.'],
                  [<code key="402" className="font-mono text-[13px]">402</code>, 'Insufficient wallet balance to complete the purchase.'],
                  [<code key="404" className="font-mono text-[13px]">404</code>, 'Order not found or does not belong to this API key owner.'],
                  [<code key="429" className="font-mono text-[13px]">429</code>, 'Rate limit exceeded (60 requests/minute per key and IP).'],
                  [<code key="500" className="font-mono text-[13px]">500</code>, 'Unexpected server or upstream provider error.'],
                ]}
                p={p}
              />
            </section>
          </main>
        </div>
      </div>
    </div>
  );
};
