import React from 'react';
import {
  Terminal,
  Zap,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  Code2,
  Server,
  IndianRupee,
  RefreshCcw,
} from 'lucide-react';
import { ServiceLandingLayout, ServiceLandingPageProps, buildHref } from './ServiceLandingLayout';

const SMM_API_FEATURES = [
  {
    title: 'INR (UPI) & USDT Billing',
    desc: 'Fund your reseller wallet with zero-fee Indian UPI (GPay, PhonePe, Paytm) or USDT TRC-20/BEP-20. Service rates are transparent per 1,000 units.',
    icon: IndianRupee,
  },
  {
    title: 'Custom REST v1 Architecture',
    desc: 'Uses clean JSON REST endpoints (X-API-Key header, GET /services?server=5, POST /orders/buy, GET /orders/{id}) — distinct from legacy form-encoded action=add panels.',
    icon: Terminal,
  },
  {
    title: 'Multi-Platform Coverage',
    desc: 'Filter Server 5 inventory across Telegram (tg), Instagram (ig), YouTube (yt), TikTok (tt), and Facebook (fb) with min/max quantity and refill flags.',
    icon: Server,
  },
  {
    title: 'Live Status & Refill Tracking',
    desc: 'Poll GET /orders/{order_id} (SMM_<id>) for real-time status, start_count, charge, and remains — plus 60 req/min per-key & per-IP rate limits.',
    icon: RefreshCcw,
  },
];

const SMM_API_FAQS = [
  {
    q: 'Is DaemonX SMM API compatible with generic PHP/PerfectPanel action=add scripts?',
    a: 'No — DaemonX uses a modern, documented JSON REST v1 contract (X-API-Key authentication, GET /services?server=5, POST /orders/buy, and GET /orders/{order_id}). Check our /docs reference before connecting an existing panel so your adapter maps JSON fields cleanly.',
  },
  {
    q: 'How are SMM API orders billed and priced?',
    a: 'All SMM services are priced per 1,000 units in INR (₹) or USDT equivalent. Your main wallet balance is deducted atomically per order based on quantity and the service rate returned by GET /services?server=5.',
  },
  {
    q: 'What happens if an SMM order fails or drops?',
    a: 'If an order cannot be fulfilled, eligible undelivered portions are refunded back to your wallet. Services marked with a refill guarantee include automated 30-day refill coverage as outlined in our Refund Policy.',
  },
];

export const SmmApiPage: React.FC<ServiceLandingPageProps> = ({ onLoginSuccess, onNavigate }) => {
  return (
    <ServiceLandingLayout
      onLoginSuccess={onLoginSuccess}
      onNavigate={onNavigate}
      breadcrumbLabel="SMM Panel API (India)"
      currentPath="/smm-api"
    >
      {({ openAuth, navigate }) => (
        <>
          {/* Hero Section */}
          <section className="py-14 sm:py-20 border-b border-[#E5DCF4] bg-gradient-to-b from-[#FAF8FF] to-white">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EDE9FE] text-[#6D28D9] text-xs font-bold">
                  <Terminal className="w-3.5 h-3.5" />
                  <span>Server 5 · REST API v1 · INR &amp; USDT</span>
                </div>

                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-[#211536] leading-[1.12]">
                  SMM Panel API for{' '}
                  <span className="text-[#6D28D9]">Indian Resellers</span> &amp; Automation
                </h1>

                <p className="text-sm sm:text-base text-[#211536]/75 leading-relaxed max-w-2xl">
                  Connect your reseller dashboard, Telegram bot, or SaaS backend to DaemonX REST API v1. Automate Telegram channel members, post views, Instagram, and YouTube orders with transparent per-1,000 INR pricing, zero-fee UPI deposits, and real-time order tracking.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => openAuth('register', 'profile')}
                    className="px-6 py-3.5 rounded-2xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-bold inline-flex items-center gap-2 shadow-md transition-all cursor-pointer"
                  >
                    <span>Generate API Key</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <a
                    href={buildHref('/docs')}
                    onClick={(e) => {
                      if (onNavigate) {
                        e.preventDefault();
                        navigate('/docs');
                      }
                    }}
                    className="px-5 py-3.5 rounded-2xl bg-white border border-[#E5DCF4] hover:border-[#6D28D9] text-[#211536] text-sm font-bold inline-flex items-center gap-2 transition-all"
                  >
                    <Code2 className="w-4 h-4 text-[#6D28D9]" />
                    <span>Full REST API v1 Docs</span>
                  </a>
                </div>
              </div>

              {/* Right Quick Spec Card */}
              <div className="lg:col-span-5 bg-white rounded-3xl border border-[#E5DCF4] p-6 sm:p-7 shadow-sm space-y-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#6D28D9]">
                    Reseller API Snapshot
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold">
                    60 req / min
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3.5">
                  <div className="p-3.5 rounded-2xl bg-[#FAF8FF] border border-[#E5DCF4]">
                    <div className="text-lg font-black text-[#211536]">REST JSON</div>
                    <div className="text-[11px] text-[#211536]/65 font-medium">X-API-Key Header</div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-[#FAF8FF] border border-[#E5DCF4]">
                    <div className="text-lg font-black text-[#6D28D9]">INR / USDT</div>
                    <div className="text-[11px] text-[#211536]/65 font-medium">Zero-Fee UPI Topup</div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-[#FAF8FF] border border-[#E5DCF4]">
                    <div className="text-lg font-black text-[#211536]">Per 1,000</div>
                    <div className="text-[11px] text-[#211536]/65 font-medium">Transparent Unit Rate</div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-[#FAF8FF] border border-[#E5DCF4]">
                    <div className="text-lg font-black text-emerald-700">30-Day</div>
                    <div className="text-[11px] text-[#211536]/65 font-medium">Refill on Marked Plans</div>
                  </div>
                </div>
                <ul className="space-y-2 text-xs text-[#211536]/80">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Base URL: <code className="font-mono text-[#6D28D9]">https://api.daemonx.in/api/v1</code></span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Filter by platform: <code className="font-mono text-[#6D28D9]">tg, ig, yt, tt, fb</code></span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Live <code className="font-mono text-[#6D28D9]">start_count</code> &amp; <code className="font-mono text-[#6D28D9]">remains</code> tracking</span>
                  </li>
                </ul>
              </div>
            </div>
          </section>

          {/* 4-Card Reseller Features */}
          <section className="py-14 bg-white border-b border-[#E5DCF4]">
            <div className="max-w-6xl mx-auto px-4 sm:px-6">
              <div className="mb-10 max-w-2xl">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#211536] mb-3">
                  Built for High-Volume Resellers &amp; Developers
                </h2>
                <p className="text-sm text-[#211536]/70">
                  Everything needed to list SMM services, place automated orders, and track delivery status in real time.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {SMM_API_FEATURES.map((feat) => {
                  const Icon = feat.icon;
                  return (
                    <div
                      key={feat.title}
                      className="p-6 rounded-2xl bg-[#FAF8FF] border border-[#E5DCF4] space-y-3"
                    >
                      <div className="w-10 h-10 rounded-xl bg-white border border-[#E5DCF4] flex items-center justify-center text-[#6D28D9]">
                        <Icon className="w-5 h-5" />
                      </div>
                      <h3 className="text-base font-bold text-[#211536]">{feat.title}</h3>
                      <p className="text-xs sm:text-sm text-[#211536]/75 leading-relaxed">{feat.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Code Examples */}
          <section className="py-14 bg-[#FAF8FF] border-b border-[#E5DCF4]">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-[#211536] mb-2">
                    Quick Integration Examples (REST v1)
                  </h2>
                  <p className="text-sm text-[#211536]/70">
                    List Server 5 Telegram services, submit an order, and poll order status in 3 calls.
                  </p>
                </div>
                <a
                  href={buildHref('/telegram-members')}
                  onClick={(e) => {
                    if (onNavigate) {
                      e.preventDefault();
                      navigate('/telegram-members');
                    }
                  }}
                  className="text-xs font-bold text-[#6D28D9] hover:underline inline-flex items-center gap-1"
                >
                  <span>View Telegram SMM Pricing</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="rounded-2xl bg-[#0d0d13] border border-[#252533] p-5 text-xs font-mono text-zinc-200 overflow-x-auto space-y-2">
                  <div className="text-[#c4b5fd] font-bold">1. List Telegram SMM Services</div>
                  <pre className="leading-relaxed">{`curl -s "https://api.daemonx.in/api/v1/services?server=5&platform=tg&page=1&limit=20" \\
  -H "X-API-Key: dk_live_YOUR_API_KEY"`}</pre>
                </div>

                <div className="rounded-2xl bg-[#0d0d13] border border-[#252533] p-5 text-xs font-mono text-zinc-200 overflow-x-auto space-y-2">
                  <div className="text-[#c4b5fd] font-bold">2. Place SMM Order &amp; Track Status</div>
                  <pre className="leading-relaxed">{`curl -s -X POST "https://api.daemonx.in/api/v1/orders/buy" \\
  -H "X-API-Key: dk_live_YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"server":5,"qty":1000,"item":{"service_id":1234,"link":"https://t.me/yourchannel","price":15}}'`}</pre>
                </div>
              </div>
            </div>
          </section>

          {/* FAQs */}
          <section className="py-14 bg-white">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-6">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#211536]">
                SMM Panel API Frequently Asked Questions
              </h2>
              <div className="space-y-4">
                {SMM_API_FAQS.map((item) => (
                  <div key={item.q} className="p-5 rounded-2xl bg-[#FAF8FF] border border-[#E5DCF4]">
                    <h3 className="text-sm sm:text-base font-bold text-[#211536] mb-1.5">{item.q}</h3>
                    <p className="text-xs sm:text-sm text-[#211536]/75 leading-relaxed">{item.a}</p>
                  </div>
                ))}
              </div>
              <div className="pt-2 flex flex-wrap gap-4 text-xs font-bold text-[#6D28D9]">
                <a
                  href={buildHref('/docs')}
                  onClick={(e) => {
                    if (onNavigate) {
                      e.preventDefault();
                      navigate('/docs');
                    }
                  }}
                  className="hover:underline inline-flex items-center gap-1"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>Explore Complete API Reference (/docs)</span>
                </a>
                <a
                  href={buildHref('/refund-policy')}
                  onClick={(e) => {
                    if (onNavigate) {
                      e.preventDefault();
                      navigate('/refund-policy');
                    }
                  }}
                  className="hover:underline inline-flex items-center gap-1"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Read Refund &amp; Refill Policy</span>
                </a>
              </div>
            </div>
          </section>
        </>
      )}
    </ServiceLandingLayout>
  );
};
