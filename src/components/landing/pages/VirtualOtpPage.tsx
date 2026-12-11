import React from 'react';
import {
  Smartphone,
  Zap,
  ShieldCheck,
  RefreshCcw,
  Globe,
  ArrowRight,
  CheckCircle2,
  Code2,
} from 'lucide-react';
import { ServiceLandingLayout, ServiceLandingPageProps, buildHref } from './ServiceLandingLayout';

const OTP_TIERS = [
  {
    app: 'Telegram Messenger OTP',
    country: 'India · US · Global',
    priceInr: '₹15',
    priceUsdt: '$0.18',
    speed: '< 3s Avg',
    success: '99.4%',
    note: 'Carrier SIM lines for personal accounts, bot admins, and channel managers.',
  },
  {
    app: 'WhatsApp & WA Business OTP',
    country: 'India · UK · Global',
    priceInr: '₹18',
    priceUsdt: '$0.22',
    speed: '< 4s Avg',
    success: '98.9%',
    note: 'Non-recycled mobile lines for personal and business WhatsApp registration.',
  },
  {
    app: 'OpenAI / ChatGPT / Claude OTP',
    country: 'United States · Europe',
    priceInr: '₹12',
    priceUsdt: '$0.15',
    speed: '< 2s Avg',
    success: '99.8%',
    note: 'Fast SMS verification for developer APIs, ChatGPT Plus, and Claude accounts.',
  },
  {
    app: 'Google, Gmail & YouTube OTP',
    country: 'United States · Global',
    priceInr: '₹16',
    priceUsdt: '$0.20',
    speed: '< 3s Avg',
    success: '99.5%',
    note: 'High-trust carrier numbers for Google Workspace and Gmail sign-ups.',
  },
  {
    app: 'Instagram & Facebook OTP',
    country: 'India · Global',
    priceInr: '₹10',
    priceUsdt: '$0.12',
    speed: '< 3s Avg',
    success: '99.1%',
    note: 'Instant mobile lines for Meta platforms, creators, and ad managers.',
  },
  {
    app: 'Binance / Bybit / Exchanges',
    country: 'United Kingdom · Global',
    priceInr: '₹22',
    priceUsdt: '$0.26',
    speed: '< 3s Avg',
    success: '99.2%',
    note: 'Dedicated financial SMS lines for major crypto exchange verification.',
  },
];

const OTP_FAQS = [
  {
    q: 'What happens if an SMS OTP code does not arrive?',
    a: 'You are never charged for undelivered SMS codes. If a number expires or you cancel before an OTP arrives, 100% of the order amount is automatically refunded to your Daemon OTP wallet.',
  },
  {
    q: 'How fast do virtual SMS OTP codes arrive?',
    a: 'Servers 3 and 4 route directly through high-throughput carrier gateways, delivering most OTP codes in under 4 seconds with real-time WebSocket polling.',
  },
  {
    q: 'Can I automate OTP purchases using an API?',
    a: 'Yes. Every account includes access to our REST API v1 for programmatic number requests, SMS polling, and automated cancellations.',
  },
];

export const VirtualOtpPage: React.FC<ServiceLandingPageProps> = ({ onLoginSuccess, onNavigate }) => {
  return (
    <ServiceLandingLayout
      onLoginSuccess={onLoginSuccess}
      onNavigate={onNavigate}
      breadcrumbLabel="Virtual SMS OTP Numbers"
      currentPath="/virtual-otp"
    >
      {({ openAuth, navigate }) => (
        <>
          {/* Hero Section */}
          <section className="py-14 sm:py-20 border-b border-[#E5DCF4] bg-gradient-to-b from-[#FAF8FF] to-white">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EDE9FE] text-[#6D28D9] text-xs font-bold">
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Servers 3 &amp; 4 · 500+ Supported Apps</span>
                </div>

                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-[#211536] leading-[1.12]">
                  Buy Virtual Phone Numbers for{' '}
                  <span className="text-[#6D28D9]">Instant SMS OTP</span> Verification
                </h1>

                <p className="text-sm sm:text-base text-[#211536]/75 leading-relaxed max-w-2xl">
                  Verify Telegram, WhatsApp, OpenAI ChatGPT, Google, Instagram, and 500+ global apps in under 4 seconds. Powered by non-recycled carrier SIM lines with zero-fee UPI &amp; USDT deposits and 100% automated refunds if no SMS arrives.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => openAuth('register', 'store')}
                    className="px-6 py-3.5 rounded-2xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-bold inline-flex items-center gap-2 shadow-md transition-all cursor-pointer"
                  >
                    <span>Get Virtual Number Now</span>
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
                    <span>View OTP API Docs</span>
                  </a>
                </div>
              </div>

              {/* Right Trust Card */}
              <div className="lg:col-span-5 bg-white rounded-3xl border border-[#E5DCF4] p-6 sm:p-7 shadow-sm space-y-5">
                <div className="flex items-center justify-between border-b border-[#E5DCF4] pb-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#6D28D9]">
                      Live Pipeline Specs
                    </p>
                    <p className="text-lg font-extrabold text-[#211536]">Servers 3 &amp; 4 Carrier Grid</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
                    99.4% Delivery
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-2xl bg-[#FAF8FF] border border-[#E5DCF4]">
                    <Zap className="w-4 h-4 text-[#6D28D9] mb-1.5" />
                    <p className="text-lg font-black text-[#211536]">&lt; 4 sec</p>
                    <p className="text-xs text-[#211536]/65">Average SMS Arrival</p>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-[#FAF8FF] border border-[#E5DCF4]">
                    <RefreshCcw className="w-4 h-4 text-[#6D28D9] mb-1.5" />
                    <p className="text-lg font-black text-[#211536]">100%</p>
                    <p className="text-xs text-[#211536]/65">Auto-Refund on Timeout</p>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-[#FAF8FF] border border-[#E5DCF4]">
                    <Globe className="w-4 h-4 text-[#6D28D9] mb-1.5" />
                    <p className="text-lg font-black text-[#211536]">150+ Countries</p>
                    <p className="text-xs text-[#211536]/65">India, US, UK, EU &amp; Asia</p>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-[#FAF8FF] border border-[#E5DCF4]">
                    <ShieldCheck className="w-4 h-4 text-[#6D28D9] mb-1.5" />
                    <p className="text-lg font-black text-[#211536]">0% Fee</p>
                    <p className="text-xs text-[#211536]/65">UPI &amp; USDT Deposits</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Popular App Rates */}
          <section className="py-14 sm:py-16 border-b border-[#E5DCF4]">
            <div className="max-w-6xl mx-auto px-4 sm:px-6">
              <div className="max-w-2xl mb-10">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#211536] tracking-tight mb-3">
                  Popular Virtual SMS OTP Rates
                </h2>
                <p className="text-sm text-[#211536]/70 leading-relaxed">
                  Transparent per-verification pricing in INR and USDT. Pay only when a valid SMS code is received.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {OTP_TIERS.map((tier) => (
                  <div
                    key={tier.app}
                    className="bg-white rounded-2xl border border-[#E5DCF4] p-5 shadow-xs hover:border-[#6D28D9] hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <h3 className="text-base font-bold text-[#211536] leading-snug">{tier.app}</h3>
                        <span className="px-2.5 py-0.5 rounded-full bg-[#EDE9FE] text-[#6D28D9] text-xs font-extrabold shrink-0">
                          {tier.priceInr} / {tier.priceUsdt}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-[#6D28D9] mb-2">{tier.country}</p>
                      <p className="text-xs text-[#211536]/70 leading-relaxed mb-4">{tier.note}</p>
                    </div>

                    <div className="pt-3 border-t border-[#E5DCF4] flex items-center justify-between text-xs">
                      <span className="text-[#211536]/70 font-medium">
                        Speed: <strong className="text-[#211536]">{tier.speed}</strong> · {tier.success}
                      </span>
                      <button
                        type="button"
                        onClick={() => openAuth('register', 'store')}
                        className="font-bold text-[#6D28D9] hover:underline cursor-pointer"
                      >
                        Buy OTP &rarr;
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* How It Works + Refund Guarantee */}
          <section className="py-14 sm:py-16 bg-white border-b border-[#E5DCF4]">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
              <div>
                <h2 className="text-2xl font-extrabold text-[#211536] mb-4">
                  How Virtual SMS Verification Works
                </h2>
                <div className="space-y-4">
                  {[
                    {
                      title: '1. Select App & Country',
                      desc: 'Choose from 500+ platforms across Servers 3 & 4, including Telegram, WhatsApp, OpenAI, and Google.',
                    },
                    {
                      title: '2. Receive Dedicated Number Instantly',
                      desc: 'Copy your temporary carrier number into the target app registration screen.',
                    },
                    {
                      title: '3. Read OTP in Under 4 Seconds',
                      desc: 'Your SMS verification code appears automatically in your dashboard or via REST API v1.',
                    },
                  ].map((step) => (
                    <div
                      key={step.title}
                      className="p-4 rounded-2xl bg-[#FAF8FF] border border-[#E5DCF4] flex items-start gap-3"
                    >
                      <CheckCircle2 className="w-5 h-5 text-[#6D28D9] shrink-0 mt-0.5" />
                      <div>
                        <h3 className="text-sm font-bold text-[#211536]">{step.title}</h3>
                        <p className="text-xs text-[#211536]/70 mt-1 leading-relaxed">{step.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="text-2xl font-extrabold text-[#211536] mb-4">
                  Virtual OTP Frequently Asked Questions
                </h2>
                <div className="space-y-3">
                  {OTP_FAQS.map((faq) => (
                    <div key={faq.q} className="p-4 rounded-2xl bg-[#FAF8FF] border border-[#E5DCF4]">
                      <h3 className="text-sm font-bold text-[#211536] mb-1.5">{faq.q}</h3>
                      <p className="text-xs text-[#211536]/75 leading-relaxed">{faq.a}</p>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-[#211536]/65 mt-4">
                  Read our full{' '}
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
                    Automated Refund Guarantee Policy
                  </a>{' '}
                  for full timeout &amp; cancellation details.
                </p>
              </div>
            </div>
          </section>
        </>
      )}
    </ServiceLandingLayout>
  );
};
