import React from 'react';
import {
  Users,
  Eye,
  ShieldCheck,
  Zap,
  ArrowRight,
  CheckCircle2,
  Lock,
} from 'lucide-react';
import { ServiceLandingLayout, ServiceLandingPageProps, buildHref } from './ServiceLandingLayout';

const SMM_PACKAGES = [
  {
    name: 'Telegram Channel Members (Non-Drop)',
    price: '₹120 / 1,000',
    usdt: '$1.45 / 1k',
    speed: 'Instant Drip-Feed',
    warranty: '30-Day Refill Guarantee',
    desc: 'High-retention real-looking channel subscribers with automated drop protection.',
  },
  {
    name: 'Telegram Post Views & Reactions',
    price: '₹18 / 1,000',
    usdt: '$0.22 / 1k',
    speed: 'Under 2 Minutes',
    warranty: 'Lifetime Stability',
    desc: 'Boost channel post reach, engagement ratios, and positive emoji reactions automatically.',
  },
  {
    name: 'Telegram Group Active Members',
    price: '₹150 / 1,000',
    usdt: '$1.80 / 1k',
    speed: 'Gradual Safe Delivery',
    warranty: '30-Day Refill Guarantee',
    desc: 'Passwordless group member delivery requiring only your public @username or invite link.',
  },
];

export const TelegramMembersPage: React.FC<ServiceLandingPageProps> = ({
  onLoginSuccess,
  onNavigate,
}) => {
  return (
    <ServiceLandingLayout
      onLoginSuccess={onLoginSuccess}
      onNavigate={onNavigate}
      breadcrumbLabel="Telegram Channel Members & SMM"
      currentPath="/telegram-members"
    >
      {({ openAuth, navigate }) => (
        <>
          {/* Hero */}
          <section className="py-14 sm:py-20 border-b border-[#E5DCF4] bg-gradient-to-b from-[#FAF8FF] to-white">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EDE9FE] text-[#6D28D9] text-xs font-bold">
                  <Users className="w-3.5 h-3.5" />
                  <span>Server 5 · Passwordless Telegram SMM Growth</span>
                </div>

                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-[#211536] leading-[1.12]">
                  Buy Non-Drop Telegram{' '}
                  <span className="text-[#6D28D9]">Channel Members</span>, Views &amp; Reactions
                </h1>

                <p className="text-sm sm:text-base text-[#211536]/75 leading-relaxed max-w-2xl">
                  Scale your Telegram channels and groups safely on Server 5. No admin access or account passwords ever required—just paste your public channel link, pay via zero-fee UPI or USDT, and track live order progress with a 30-day refill guarantee.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => openAuth('register', 'store')}
                    className="px-6 py-3.5 rounded-2xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-sm font-bold inline-flex items-center gap-2 shadow-md transition-all cursor-pointer"
                  >
                    <span>Order Telegram Members</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <a
                    href={buildHref('/telegram-accounts')}
                    onClick={(e) => {
                      if (onNavigate) {
                        e.preventDefault();
                        navigate('/telegram-accounts');
                      }
                    }}
                    className="px-5 py-3.5 rounded-2xl bg-white border border-[#E5DCF4] hover:border-[#6D28D9] text-[#211536] text-sm font-bold inline-flex items-center gap-2 transition-all"
                  >
                    <span>Explore Aged TG Accounts</span>
                  </a>
                </div>
              </div>

              <div className="lg:col-span-5 bg-white rounded-3xl border border-[#E5DCF4] p-6 sm:p-7 shadow-sm space-y-4">
                <h2 className="text-base font-extrabold text-[#211536]">
                  Why Server 5 SMM Stands Out
                </h2>
                <div className="space-y-3 text-xs">
                  <div className="p-3.5 rounded-2xl bg-[#FAF8FF] border border-[#E5DCF4] flex items-start gap-3">
                    <Lock className="w-4 h-4 text-[#6D28D9] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-[#211536]">100% Passwordless Delivery</p>
                      <p className="text-[#211536]/65 mt-0.5">We only need your public channel link or post URL—never your login.</p>
                    </div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-[#FAF8FF] border border-[#E5DCF4] flex items-start gap-3">
                    <ShieldCheck className="w-4 h-4 text-[#6D28D9] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-[#211536]">30-Day Non-Drop Refill</p>
                      <p className="text-[#211536]/65 mt-0.5">Automatic refill protection keeps your subscriber count steady.</p>
                    </div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-[#FAF8FF] border border-[#E5DCF4] flex items-start gap-3">
                    <Zap className="w-4 h-4 text-[#6D28D9] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-[#211536]">Zero-Fee UPI &amp; USDT</p>
                      <p className="text-[#211536]/65 mt-0.5">Instant wallet top-up with GPay, PhonePe, Paytm, or USDT TRC-20/BEP-20.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* SMM Packages */}
          <section className="py-14 sm:py-16 border-b border-[#E5DCF4]">
            <div className="max-w-6xl mx-auto px-4 sm:px-6">
              <div className="max-w-2xl mb-10">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#211536] tracking-tight mb-3">
                  Telegram Growth Services &amp; Rates
                </h2>
                <p className="text-sm text-[#211536]/70">
                  Built for community managers, crypto channels, and creators seeking reliable, drip-fed growth.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {SMM_PACKAGES.map((pkg) => (
                  <div
                    key={pkg.name}
                    className="bg-white rounded-2xl border border-[#E5DCF4] p-6 shadow-xs hover:border-[#6D28D9] hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-2 text-xs font-bold text-[#6D28D9] mb-2">
                        <Eye className="w-4 h-4" />
                        <span>{pkg.warranty}</span>
                      </div>
                      <h3 className="text-lg font-extrabold text-[#211536] mb-2">{pkg.name}</h3>
                      <p className="text-xs text-[#211536]/70 leading-relaxed mb-4">{pkg.desc}</p>

                      <div className="py-3 border-y border-[#E5DCF4] mb-4 flex items-baseline justify-between">
                        <span className="text-xl font-black text-[#6D28D9]">{pkg.price}</span>
                        <span className="text-xs font-semibold text-[#211536]/60">{pkg.usdt}</span>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-[#211536]/75 mb-5">
                        <CheckCircle2 className="w-4 h-4 text-[#6D28D9] shrink-0" />
                        <span>Speed: {pkg.speed}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => openAuth('register', 'store')}
                      className="w-full py-3 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-bold transition-all cursor-pointer"
                    >
                      Launch Growth Order
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </>
      )}
    </ServiceLandingLayout>
  );
};
