import React, { useState, useCallback, useEffect } from 'react';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import { LandingHeader } from '../sections/LandingHeader';
import { LandingFooter } from '../sections/LandingFooter';
import { AuthModal } from '../modals/AuthModal';
import { LegalTermsModal } from '../modals/LegalTermsModal';
import { OtpVerificationModal } from '../../auth/OtpVerificationModal';
import { ForgotPasswordModal } from '../../auth/ForgotPasswordModal';
import { ResetPasswordModal } from '../../auth/ResetPasswordModal';
import { setWebUserToken } from '../../../api/client';

export const BASE_PATH = (
  (import.meta as unknown as { env?: { BASE_URL?: string } })?.env?.BASE_URL || '/'
).replace(/\/$/, '');

export const buildHref = (path: string): string => {
  if (path === '/') return BASE_PATH ? `${BASE_PATH}/` : '/';
  return `${BASE_PATH}${path.startsWith('/') ? path : `/${path}`}`;
};

export interface ServiceLandingPageProps {
  onLoginSuccess: (
    token: string,
    user?: unknown,
    targetTab?: 'home' | 'store' | 'deposit' | 'history' | 'profile'
  ) => void;
  onNavigate?: (path: string) => void;
}

interface ServiceLandingLayoutProps extends ServiceLandingPageProps {
  breadcrumbLabel: string;
  currentPath: string;
  children: (helpers: {
    openAuth: (
      mode?: 'signin' | 'register',
      targetTab?: 'home' | 'store' | 'deposit' | 'history' | 'profile'
    ) => void;
    navigate: (path: string) => void;
  }) => React.ReactNode;
}

const RELATED_LINKS = [
  { label: 'Home Overview', path: '/', desc: 'All 4 Server Pipelines & Live Terminal' },
  { label: 'Virtual SMS OTP', path: '/virtual-otp', desc: 'Servers 3 & 4 · 500+ Apps' },
  { label: 'Telegram Accounts', path: '/telegram-accounts', desc: 'Servers 1 & 2 · .session & TData' },
  { label: 'Telegram Members', path: '/telegram-members', desc: 'Server 5 · Non-Drop Growth' },
  { label: 'SMM Panel API', path: '/smm-api', desc: 'Reseller REST v1 & INR Billing' },
  { label: 'Refund Policy', path: '/refund-policy', desc: '100% Auto-Refund Guard' },
  { label: 'Terms of Service', path: '/terms', desc: 'Fair Use & Compliance' },
  { label: 'API Docs', path: '/docs', desc: 'Developer REST API v1' },
];

export const ServiceLandingLayout: React.FC<ServiceLandingLayoutProps> = ({
  onLoginSuccess,
  onNavigate,
  breadcrumbLabel,
  currentPath,
  children,
}) => {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'signin' | 'register'>('register');
  const [preferredTab, setPreferredTab] = useState<
    'home' | 'store' | 'deposit' | 'history' | 'profile'
  >('store');
  const [isTermsModalOpen, setIsTermsModalOpen] = useState(false);

  const [isOtpModalOpen, setIsOtpModalOpen] = useState(false);
  const [otpEmail, setOtpEmail] = useState('');
  const [isForgotModalOpen, setIsForgotModalOpen] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [resetToken, setResetToken] = useState('');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [currentPath]);

  useEffect(() => {
    try {
      if (typeof window === 'undefined') return;
      const params = new URLSearchParams(window.location.search);
      const token = params.get('token');
      if (token) {
        setResetToken(token);
        setIsResetModalOpen(true);
        params.delete('token');
        const nextSearch = params.toString();
        const cleanUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ''}${window.location.hash}`;
        window.history.replaceState({}, '', cleanUrl);
      }
    } catch {
      // ignore URL parse issues
    }
  }, []);

  const navigate = useCallback(
    (path: string) => {
      if (onNavigate) {
        onNavigate(path);
      } else {
        window.location.href = buildHref(path);
      }
    },
    [onNavigate]
  );

  const openAuth = useCallback(
    (
      mode: 'signin' | 'register' = 'register',
      targetTab: 'home' | 'store' | 'deposit' | 'history' | 'profile' = 'store'
    ) => {
      setAuthModalMode(mode);
      setPreferredTab(targetTab);
      setIsAuthModalOpen(true);
    },
    []
  );

  const handleAuthSuccess = useCallback(
    (
      token: string,
      user?: unknown,
      targetTab?: 'home' | 'store' | 'deposit' | 'history' | 'profile'
    ) => {
      setIsAuthModalOpen(false);
      onLoginSuccess(token, user, targetTab || preferredTab);
    },
    [onLoginSuccess, preferredTab]
  );

  const handleOtpSuccess = useCallback(
    (token: string, user: unknown) => {
      setIsOtpModalOpen(false);
      setWebUserToken(token);
      handleAuthSuccess(token, user);
    },
    [handleAuthSuccess]
  );

  return (
    <div className="min-h-screen bg-[#FAF8FF] text-[#211536] flex flex-col selection:bg-[#EDE9FE] selection:text-[#6D28D9]">
      <LandingHeader
        onOpenAuth={(mode) => openAuth(mode || 'signin', 'home')}
        onOpenTerms={() => setIsTermsModalOpen(true)}
        onNavigate={navigate}
      />

      {/* Breadcrumb Strip */}
      <nav
        aria-label="Breadcrumb"
        className="border-b border-[#E5DCF4] bg-white/70 backdrop-blur-xs"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-11 flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 text-[#211536]/65 font-medium">
            <a
              href={buildHref('/')}
              onClick={(e) => {
                if (onNavigate) {
                  e.preventDefault();
                  navigate('/');
                }
              }}
              className="hover:text-[#6D28D9] transition-colors inline-flex items-center gap-1 font-semibold text-[#211536]"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#6D28D9]" />
              <span>Daemon OTP</span>
            </a>
            <ChevronRight className="w-3.5 h-3.5 text-[#211536]/35" />
            <span className="text-[#6D28D9] font-semibold">{breadcrumbLabel}</span>
          </div>

          <a
            href={buildHref('/docs')}
            onClick={(e) => {
              if (onNavigate) {
                e.preventDefault();
                navigate('/docs');
              }
            }}
            className="hidden sm:inline-flex items-center gap-1 text-[#6D28D9] font-semibold hover:underline"
          >
            <span>REST API v1 Docs</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </nav>

      <main className="flex-1">
        {children({ openAuth, navigate })}

        {/* Internal Cross-Links Strip */}
        <section className="py-12 bg-white border-t border-[#E5DCF4]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <h2 className="text-base sm:text-lg font-extrabold text-[#211536] mb-5">
              Explore More Daemon OTP Services &amp; Policies
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {RELATED_LINKS.filter((item) => item.path !== currentPath).map((item) => (
                <a
                  key={item.path}
                  href={buildHref(item.path)}
                  onClick={(e) => {
                    if (onNavigate) {
                      e.preventDefault();
                      navigate(item.path);
                    }
                  }}
                  className="group p-3.5 rounded-2xl bg-[#FAF8FF] border border-[#E5DCF4] hover:border-[#6D28D9] hover:shadow-sm transition-all flex flex-col justify-between"
                >
                  <span className="text-xs font-bold text-[#211536] group-hover:text-[#6D28D9] transition-colors">
                    {item.label}
                  </span>
                  <span className="text-[11px] text-[#211536]/60 mt-1 leading-snug">
                    {item.desc}
                  </span>
                </a>
              ))}
            </div>
          </div>
        </section>
      </main>

      <LandingFooter
        onOpenTermsModal={() => setIsTermsModalOpen(true)}
        onExploreRates={() => navigate('/')}
        onExploreServer={() => navigate('/')}
        onNavigate={navigate}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        initialMode={authModalMode}
        onLoginSuccess={handleAuthSuccess}
        onOpenOtpModal={(email) => {
          setOtpEmail(email);
          setIsOtpModalOpen(true);
        }}
        onOpenForgotPassword={() => setIsForgotModalOpen(true)}
        onOpenTermsModal={() => setIsTermsModalOpen(true)}
      />

      <LegalTermsModal
        isOpen={isTermsModalOpen}
        onClose={() => setIsTermsModalOpen(false)}
      />

      <OtpVerificationModal
        isOpen={isOtpModalOpen}
        email={otpEmail}
        onClose={() => setIsOtpModalOpen(false)}
        onSuccess={handleOtpSuccess}
      />

      <ForgotPasswordModal
        isOpen={isForgotModalOpen}
        initialEmail=""
        onClose={() => setIsForgotModalOpen(false)}
      />

      <ResetPasswordModal
        isOpen={isResetModalOpen}
        token={resetToken}
        onClose={() => {
          setIsResetModalOpen(false);
          if (typeof window !== 'undefined' && window.history?.replaceState) {
            window.history.replaceState({}, document.title, window.location.pathname);
          }
        }}
        onSuccess={() => {
          setIsResetModalOpen(false);
          openAuth('signin', 'home');
        }}
      />
    </div>
  );
};
