import React from 'react';
import { RefreshCcw, ShieldCheck, CheckCircle2, Mail, Send, ArrowRight } from 'lucide-react';
import { ServiceLandingLayout, ServiceLandingPageProps, buildHref } from './ServiceLandingLayout';

const REFUND_RULES = [
  {
    title: '1. Virtual SMS OTP Timeouts & Cancellations (Servers 3 & 4)',
    points: [
      'If no SMS verification code arrives before the session window expires, 100% of the order amount is automatically credited back to your wallet.',
      'You may manually cancel an active number at any time prior to SMS receipt for an instant full refund.',
      'Once a valid SMS code has been received and displayed, the verification order is considered fulfilled.',
    ],
  },
  {
    title: '2. Aged Telegram Accounts & .session / TData Archives (Servers 1 & 2)',
    points: [
      'Every Telegram account is automatically pre-validated before delivery to confirm active, non-banned status.',
      'If an account fails initial validation upon immediate download, our 24-hour replacement warranty provides a fresh replacement or wallet credit.',
      'Accounts that are banned due to client-side spam, aggressive automation without proxies, or post-login policy violations are not eligible for replacement.',
    ],
  },
  {
    title: '3. Telegram Channel Members & SMM Orders (Server 5)',
    points: [
      'If an SMM order cannot be started or is partially fulfilled, the unfulfilled balance is automatically refunded to your wallet.',
      'Non-drop packages include a 30-day refill guarantee—eligible drops within the warranty window are replenished automatically or via support ticket.',
    ],
  },
  {
    title: '4. Wallet Deposits (UPI & USDT)',
    points: [
      'UPI and USDT deposits are credited with 0% platform fee and remain available indefinitely in your unified Web + @DeamonOTPbot wallet.',
      'Incorrect network transfers or unverified external transactions require TXID / UTR proof sent to official@daemonx.in for manual reconciliation.',
    ],
  },
];

export const RefundPolicyPage: React.FC<ServiceLandingPageProps> = ({
  onLoginSuccess,
  onNavigate,
}) => {
  return (
    <ServiceLandingLayout
      onLoginSuccess={onLoginSuccess}
      onNavigate={onNavigate}
      breadcrumbLabel="Automated Refund Guarantee Policy"
      currentPath="/refund-policy"
    >
      {({ openAuth, navigate }) => (
        <>
          <section className="py-14 sm:py-16 border-b border-[#E5DCF4] bg-gradient-to-b from-[#FAF8FF] to-white">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
                <RefreshCcw className="w-3.5 h-3.5" />
                <span>100% Automated Refund Protection</span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-[#211536]">
                Automated Refund Guarantee &amp; Replacement Policy
              </h1>

              <p className="text-sm sm:text-base text-[#211536]/75 leading-relaxed">
                Daemon OTP operates on a strict pay-for-delivery model. Whether you are purchasing{' '}
                <a
                  href={buildHref('/virtual-otp')}
                  onClick={(e) => {
                    if (onNavigate) {
                      e.preventDefault();
                      navigate('/virtual-otp');
                    }
                  }}
                  className="text-[#6D28D9] font-semibold hover:underline"
                >
                  virtual SMS OTP numbers
                </a>
                ,{' '}
                <a
                  href={buildHref('/telegram-accounts')}
                  onClick={(e) => {
                    if (onNavigate) {
                      e.preventDefault();
                      navigate('/telegram-accounts');
                    }
                  }}
                  className="text-[#6D28D9] font-semibold hover:underline"
                >
                  aged Telegram .session/TData accounts
                </a>
                , or{' '}
                <a
                  href={buildHref('/telegram-members')}
                  onClick={(e) => {
                    if (onNavigate) {
                      e.preventDefault();
                      navigate('/telegram-members');
                    }
                  }}
                  className="text-[#6D28D9] font-semibold hover:underline"
                >
                  Telegram SMM growth
                </a>
                , our automated guard ensures you never pay for undelivered services.
              </p>
            </div>
          </section>

          <section className="py-14 border-b border-[#E5DCF4]">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-6">
              {REFUND_RULES.map((section) => (
                <div
                  key={section.title}
                  className="bg-white rounded-2xl border border-[#E5DCF4] p-6 shadow-xs space-y-3"
                >
                  <h2 className="text-lg font-extrabold text-[#211536]">{section.title}</h2>
                  <ul className="space-y-2.5 text-xs sm:text-sm text-[#211536]/80">
                    {section.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-[#6D28D9] shrink-0 mt-0.5" />
                        <span className="leading-relaxed">{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}

              <div className="bg-white rounded-2xl border border-[#E5DCF4] p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="w-6 h-6 text-[#6D28D9] shrink-0 mt-0.5" />
                  <div>
                    <h2 className="text-base font-extrabold text-[#211536]">Need Manual Order Review?</h2>
                    <p className="text-xs text-[#211536]/70 mt-1">
                      Contact our 24/7 support desk with your Order ID via Telegram or email.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href="https://t.me/DeamonOTPbot"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2.5 rounded-xl bg-[#6D28D9] text-white text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>@DeamonOTPbot</span>
                  </a>
                  <a
                    href="mailto:official@daemonx.in"
                    className="px-4 py-2.5 rounded-xl border border-[#E5DCF4] text-[#211536] text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <Mail className="w-3.5 h-3.5 text-[#6D28D9]" />
                    <span>official@daemonx.in</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => openAuth('signin', 'history')}
                    className="px-4 py-2.5 rounded-xl bg-[#EDE9FE] text-[#6D28D9] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Check Wallet History</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </section>
        </>
      )}
    </ServiceLandingLayout>
  );
};
