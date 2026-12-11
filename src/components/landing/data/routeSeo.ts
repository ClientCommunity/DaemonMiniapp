export interface RouteSeoMeta {
  title: string;
  description: string;
  canonical: string;
}

export const ROUTE_SEO_MAP: Record<string, RouteSeoMeta> = {
  '/': {
    title: 'Daemon OTP — Virtual SMS OTP & Telegram Accounts',
    description:
      'Instant virtual SMS OTP numbers for 500+ apps, aged Telegram .session & TData 2FA accounts, and non-drop Telegram members with 100% auto-refunds.',
    canonical: 'https://daemonx.in/',
  },
  '/virtual-otp': {
    title: 'Buy Virtual Phone Numbers for SMS OTP Verification | Daemon OTP',
    description:
      'Instant virtual SMS OTP numbers across 150+ countries for Telegram, WhatsApp, OpenAI, Google, and 500+ apps. <4s arrival with automated wallet refunds.',
    canonical: 'https://daemonx.in/virtual-otp',
  },
  '/telegram-accounts': {
    title: 'Buy Aged Telegram Accounts (.session, TData & 2FA) | Daemon OTP',
    description:
      'Buy verified 2021–2025 aged Telegram accounts in .session (Pyrogram/Telethon), TData, and 2FA formats with instant ZIP bulk downloads.',
    canonical: 'https://daemonx.in/telegram-accounts',
  },
  '/telegram-members': {
    title: 'Buy Non-Drop Telegram Channel Members & SMM Growth | Daemon OTP',
    description:
      'Grow Telegram channels and groups with high-retention non-drop members, post views, and reactions. 100% passwordless with a 30-day refill guarantee.',
    canonical: 'https://daemonx.in/telegram-members',
  },
  '/smm-api': {
    title: 'SMM Panel API for Indian Resellers | Daemon OTP',
    description:
      'Automate Telegram, Instagram, YouTube, and X SMM orders via DaemonX REST API v1. INR UPI & USDT billing, per-1,000 rates, and live order tracking.',
    canonical: 'https://daemonx.in/smm-api',
  },
  '/docs': {
    title: 'DaemonX API v1 — Virtual OTP & Telegram API Docs',
    description:
      'REST API v1 and Webhooks documentation for Daemon OTP: virtual SMS OTPs, aged Telegram .session/TData accounts, and SMM orders.',
    canonical: 'https://daemonx.in/docs',
  },
  '/refund-policy': {
    title: '100% Automated Refund & Replacement Policy | Daemon OTP',
    description:
      'Learn how Daemon OTP protects every order: instant automated refunds for unreceived SMS OTPs, account pre-check replacement warranty, and 30-day SMM refill.',
    canonical: 'https://daemonx.in/refund-policy',
  },
  '/terms': {
    title: 'Terms of Service & Acceptable Use | Daemon OTP',
    description:
      'Read the Daemon OTP Terms of Service covering account usage, automated wallet deposits (UPI & USDT), privacy, and compliance.',
    canonical: 'https://daemonx.in/terms',
  },
};

function setMetaContent(selector: string, content: string): void {
  const el = document.querySelector(selector);
  if (el) {
    el.setAttribute('content', content);
  }
}

export function syncDocumentSeo(route: string): void {
  if (typeof document === 'undefined') return;
  const meta = ROUTE_SEO_MAP[route] || ROUTE_SEO_MAP['/'];
  document.title = meta.title;
  setMetaContent('meta[name="description"]', meta.description);
  setMetaContent('meta[property="og:title"]', meta.title);
  setMetaContent('meta[property="og:description"]', meta.description);
  setMetaContent('meta[property="og:url"]', meta.canonical);
  setMetaContent('meta[name="twitter:title"]', meta.title);
  setMetaContent('meta[name="twitter:description"]', meta.description);

  const canonical = document.querySelector('link[rel="canonical"]');
  if (canonical) {
    canonical.setAttribute('href', meta.canonical);
  }
}
