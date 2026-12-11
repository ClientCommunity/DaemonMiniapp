import React from 'react';
import { FileText, ShieldAlert, Lock, CheckCircle2, ArrowRight } from 'lucide-react';
import { ServiceLandingLayout, ServiceLandingPageProps, buildHref } from './ServiceLandingLayout';

const TERMS_SECTIONS = [
  {
    title: '1. Acceptance of Terms & Eligibility',
    body: 'By accessing Daemon OTP (daemonx.in), our Telegram Mini App (@DeamonOTPbot), or REST API v1, you agree to comply with these Terms of Service and all applicable local and international laws. You must be at least 18 years old or have legal authorization to use our digital verification and automation infrastructure.',
  },
  {
    title: '2. Lawful & Fair Use Policy',
    body: 'Daemon OTP provides virtual SMS numbers, pre-validated Telegram sessions, and social growth tools strictly for legitimate software testing, QA automation, privacy protection, developer workflows, and authorized marketing. Use of our infrastructure for fraud, phishing, spam, harassment, financial scams, or unauthorized account access is strictly prohibited and results in immediate account termination.',
  },
  {
    title: '3. Account Security & Unified Wallet Sync',
    body: 'Your Daemon OTP balance is synchronized between the web portal and @DeamonOTPbot. You are responsible for safeguarding your login credentials, Google OAuth session, and REST API keys. Never share your API token publicly.',
  },
  {
    title: '4. Privacy & Data Retention',
    body: 'We collect only the minimum metadata required to process orders, prevent abuse, and maintain wallet accounting. Temporary SMS payloads are retained briefly for order verification and automatically purged on schedule. We never sell user data to third parties.',
  },
  {
    title: '5. Service Availability & Refunds',
    body: 'While Servers 1–5 operate with high-availability carrier routing, third-party platform policies and carrier delivery rates may vary. All eligible undelivered orders are governed by our Automated Refund Guarantee Policy.',
  },
];

export const TermsPage: React.FC<ServiceLandingPageProps> = ({ onLoginSuccess, onNavigate }) => {
  return (
    <ServiceLandingLayout
      onLoginSuccess={onLoginSuccess}
      onNavigate={onNavigate}
      breadcrumbLabel="Terms of Service & Privacy"
      currentPath="/terms"
    >
      {({ openAuth, navigate }) => (
        <>
          <section className="py-14 sm:py-16 border-b border-[#E5DCF4] bg-gradient-to-b from-[#FAF8FF] to-white">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EDE9FE] text-[#6D28D9] text-xs font-bold">
                <FileText className="w-3.5 h-3.5" />
                <span>DaemonX Technologies · Legal &amp; Compliance</span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-[#211536]">
                Terms of Service, Fair Use &amp; Privacy Policy
              </h1>

              <p className="text-sm sm:text-base text-[#211536]/75 leading-relaxed">
                Clear, transparent rules governing the use of Daemon OTP&apos;s{' '}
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
                  Telegram session accounts
                </a>
                ,{' '}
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
                  Telegram SMM services
                </a>
                , and{' '}
                <a
                  href={buildHref('/docs')}
                  onClick={(e) => {
                    if (onNavigate) {
                      e.preventDefault();
                      navigate('/docs');
                    }
                  }}
                  className="text-[#6D28D9] font-semibold hover:underline"
                >
                  REST API v1
                </a>
                .
              </p>
            </div>
          </section>

          <section className="py-14 border-b border-[#E5DCF4]">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-5">
              {TERMS_SECTIONS.map((sec) => (
                <div
                  key={sec.title}
                  className="bg-white rounded-2xl border border-[#E5DCF4] p-6 shadow-xs space-y-2"
                >
                  <h2 className="text-lg font-extrabold text-[#211536] flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#6D28D9] shrink-0" />
                    <span>{sec.title}</span>
                  </h2>
                  <p className="text-xs sm:text-sm text-[#211536]/80 leading-relaxed">{sec.body}</p>
                </div>
              ))}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="bg-white rounded-2xl border border-[#E5DCF4] p-5 space-y-2">
                  <div className="flex items-center gap-2 text-sm font-extrabold text-[#211536]">
                    <ShieldAlert className="w-4 h-4 text-[#6D28D9]" />
                    <h3>Refund &amp; Replacement Rules</h3>
                  </div>
                  <p className="text-xs text-[#211536]/70 leading-relaxed">
                    See exact timeout, auto-refund, and 24-hour replacement terms.
                  </p>
                  <a
                    href={buildHref('/refund-policy')}
                    onClick={(e) => {
                      if (onNavigate) {
                        e.preventDefault();
                        navigate('/refund-policy');
                      }
                    }}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#6D28D9] hover:underline"
                  >
                    <span>Read Refund Policy</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>

                <div className="bg-white rounded-2xl border border-[#E5DCF4] p-5 space-y-2">
                  <div className="flex items-center gap-2 text-sm font-extrabold text-[#211536]">
                    <Lock className="w-4 h-4 text-[#6D28D9]" />
                    <h3>Ready to Get Started?</h3>
                  </div>
                  <p className="text-xs text-[#211536]/70 leading-relaxed">
                    Create your unified account or sign in with Google in one click.
                  </p>
                  <button
                    type="button"
                    onClick={() => openAuth('register', 'home')}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#6D28D9] hover:underline cursor-pointer"
                  >
                    <span>Open Daemon OTP Dashboard</span>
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
