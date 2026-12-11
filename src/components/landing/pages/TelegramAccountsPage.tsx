import React from 'react';
import {
  KeyRound,
  FileArchive,
  ShieldCheck,
  Terminal,
  ArrowRight,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { ServiceLandingLayout, ServiceLandingPageProps, buildHref } from './ServiceLandingLayout';

const ACCOUNT_PACKAGES = [
  {
    title: 'Vintage Telegram Session (2021–2023)',
    server: 'Server 2 · Aged Inventory',
    priceInr: '₹75',
    priceUsdt: '$0.90',
    format: 'ZIP (.session + TData + 2FA)',
    highlights: [
      'Aged 2021–2023 registration vintage with clean trust history',
      'Includes Pyrogram / Telethon .session + Telegram Desktop TData',
      '2FA password & JSON metadata included in instant ZIP download',
    ],
  },
  {
    title: 'Virgin Telegram Session (2025)',
    server: 'Server 2 · Fresh Clean Stock',
    priceInr: '₹50',
    priceUsdt: '$0.60',
    format: 'ZIP (.session + TData + 2FA)',
    highlights: [
      'Zero prior spam, channel, or group activity',
      'Ready for Telegram Desktop portable TData or Python automation',
      'Instant bulk ZIP archive download after checkout',
    ],
  },
  {
    title: 'Global 2FA Telegram Account',
    server: 'Server 1 · Multi-Country',
    priceInr: '₹65',
    priceUsdt: '$0.78',
    format: 'ZIP (.session + 2FA)',
    highlights: [
      '28,700+ international accounts across US, EU, and Asian regions',
      'Automated pre-delivery health validation before release',
      '24-hour replacement warranty if pre-check fails',
    ],
  },
];

export const TelegramAccountsPage: React.FC<ServiceLandingPageProps> = ({
  onLoginSuccess,
  onNavigate,
}) => {
  return (
    <ServiceLandingLayout
      onLoginSuccess={onLoginSuccess}
      onNavigate={onNavigate}
      breadcrumbLabel="Buy Telegram Accounts (.session & TData)"
      currentPath="/telegram-accounts"
    >
      {({ openAuth, navigate }) => (
        <>
          {/* Hero */}
          <section className="py-14 sm:py-20 border-b border-[#E5DCF4] bg-gradient-to-b from-[#FAF8FF] to-white">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EDE9FE] text-[#6D28D9] text-xs font-bold">
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>Servers 1 &amp; 2 · Pyrogram, Telethon &amp; TData</span>
                </div>

                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-[#211536] leading-[1.12]">
                  Buy Aged Telegram Accounts{' '}
                  <span className="text-[#6D28D9]">(.session, TData &amp; 2FA)</span>
                </h1>

                <p className="text-sm sm:text-base text-[#211536]/75 leading-relaxed max-w-2xl">
                  Download pre-validated 2021–2025 aged and virgin Telegram accounts packaged as ready-to-run ZIP archives containing Telethon/Pyrogram <code className="px-1.5 py-0.5 rounded bg-[#EDE9FE] text-[#6D28D9] font-semibold">.session</code> files, Desktop <code className="px-1.5 py-0.5 rounded bg-[#EDE9FE] text-[#6D28D9] font-semibold">TData</code> folders, JSON metadata, and 2FA passwords.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => openAuth('register', 'store')}
                    className="px-6 py-3.5 rounded-2xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-bold inline-flex items-center gap-2 shadow-md transition-all cursor-pointer"
                  >
                    <span>Browse Account Inventory</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <a
                    href={buildHref('/virtual-otp')}
                    onClick={(e) => {
                      if (onNavigate) {
                        e.preventDefault();
                        navigate('/virtual-otp');
                      }
                    }}
                    className="px-5 py-3.5 rounded-2xl bg-white border border-[#E5DCF4] hover:border-[#6D28D9] text-[#211536] text-sm font-bold inline-flex items-center gap-2 transition-all"
                  >
                    <span>Need Virtual OTP Numbers Instead?</span>
                  </a>
                </div>
              </div>

              <div className="lg:col-span-5 bg-white rounded-3xl border border-[#E5DCF4] p-6 sm:p-7 shadow-sm space-y-4">
                <h2 className="text-base font-extrabold text-[#211536]">
                  What You Receive in Every ZIP Archive
                </h2>
                <div className="space-y-3 text-xs">
                  <div className="p-3.5 rounded-2xl bg-[#FAF8FF] border border-[#E5DCF4] flex items-start gap-3">
                    <Terminal className="w-4 h-4 text-[#6D28D9] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-[#211536]">.session + JSON Credentials</p>
                      <p className="text-[#211536]/65 mt-0.5">Compatible with Pyrogram, Telethon, and custom bot automation.</p>
                    </div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-[#FAF8FF] border border-[#E5DCF4] flex items-start gap-3">
                    <FileArchive className="w-4 h-4 text-[#6D28D9] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-[#211536]">Portable Desktop TData</p>
                      <p className="text-[#211536]/65 mt-0.5">Drop directly into Telegram Desktop for instant multi-account login.</p>
                    </div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-[#FAF8FF] border border-[#E5DCF4] flex items-start gap-3">
                    <Clock className="w-4 h-4 text-[#6D28D9] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-[#211536]">2021–2025 Vintages + 24h Warranty</p>
                      <p className="text-[#211536]/65 mt-0.5">Automated pre-delivery check guarantees active, non-banned sessions.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Packages Grid */}
          <section className="py-14 sm:py-16 border-b border-[#E5DCF4]">
            <div className="max-w-6xl mx-auto px-4 sm:px-6">
              <div className="max-w-2xl mb-10">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#211536] tracking-tight mb-3">
                  Telegram Account Tiers &amp; Pricing
                </h2>
                <p className="text-sm text-[#211536]/70">
                  Instant delivery with bulk ZIP downloads and zero-fee UPI or USDT settlement.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {ACCOUNT_PACKAGES.map((pkg) => (
                  <div
                    key={pkg.title}
                    className="bg-white rounded-2xl border border-[#E5DCF4] p-6 shadow-xs hover:border-[#6D28D9] hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div>
                      <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#EDE9FE] text-[#6D28D9] text-[11px] font-bold mb-3">
                        {pkg.server}
                      </span>
                      <h3 className="text-lg font-extrabold text-[#211536] mb-1">{pkg.title}</h3>
                      <p className="text-xs font-semibold text-[#211536]/60 mb-4">{pkg.format}</p>

                      <div className="flex items-baseline gap-2 mb-5 pb-4 border-b border-[#E5DCF4]">
                        <span className="text-2xl font-black text-[#6D28D9]">{pkg.priceInr}</span>
                        <span className="text-xs font-semibold text-[#211536]/60">/ {pkg.priceUsdt} USDT</span>
                      </div>

                      <ul className="space-y-2.5 text-xs text-[#211536]/75 mb-6">
                        {pkg.highlights.map((h) => (
                          <li key={h} className="flex items-start gap-2">
                            <CheckCircle2 className="w-4 h-4 text-[#6D28D9] shrink-0 mt-0.5" />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      onClick={() => openAuth('register', 'store')}
                      className="w-full py-3 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-bold transition-all cursor-pointer"
                    >
                      Purchase &amp; Download ZIP
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Security & Refund Notice */}
          <section className="py-12 bg-white border-b border-[#E5DCF4]">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="flex items-start gap-3 max-w-2xl">
                <ShieldCheck className="w-6 h-6 text-[#6D28D9] shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-base font-extrabold text-[#211536]">
                    Pre-Validated Before Download + 24h Replacement Warranty
                  </h2>
                  <p className="text-xs text-[#211536]/70 mt-1 leading-relaxed">
                    Every session is verified live before delivery. Review our{' '}
                    <a
                      href={buildHref('/refund-policy')}
                      onClick={(e) => {
                        if (onNavigate) {
                          e.preventDefault();
                          navigate('/refund-policy');
                        }
                      }}
                      className="text-[#6D28D9] font-semibold hover:underline"
                    >
                      Refund &amp; Replacement Policy
                    </a>{' '}
                    and{' '}
                    <a
                      href={buildHref('/terms')}
                      onClick={(e) => {
                        if (onNavigate) {
                          e.preventDefault();
                          navigate('/terms');
                        }
                      }}
                      className="text-[#6D28D9] font-semibold hover:underline"
                    >
                      Terms of Service
                    </a>{' '}
                    for usage best practices.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => openAuth('signin', 'store')}
                className="px-5 py-3 rounded-xl border border-[#E5DCF4] hover:border-[#6D28D9] text-xs font-bold text-[#211536] shrink-0 cursor-pointer"
              >
                Sign In to Existing Wallet
              </button>
            </div>
          </section>
        </>
      )}
    </ServiceLandingLayout>
  );
};
