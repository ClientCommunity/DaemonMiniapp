import React, { useCallback, useEffect, useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AdminProvider, useAdmin } from './context/AdminContext';
import { ToastContainer } from './components/common/Toast';
import { InitialLoadingScreen } from './components/common/InitialLoadingScreen';
import { MaintenanceScreen } from './components/common/MaintenanceScreen';

// Code-split shells and heavy non-customer / route components
const TelegramShell = React.lazy(() =>
  import('./components/shells/TelegramShell').then((m) => ({ default: m.TelegramShell }))
);
const WebShell = React.lazy(() =>
  import('./components/shells/WebShell').then((m) => ({ default: m.WebShell }))
);
const AdminDashboard = React.lazy(() => import('./components/admin/AdminDashboard'));
const LandingPage = React.lazy(() =>
  import('./components/landing/LandingPage').then((m) => ({ default: m.LandingPage }))
);
const ApiDocsPage = React.lazy(() =>
  import('./components/docs/ApiDocsPage').then((m) => ({ default: m.ApiDocsPage }))
);
const VirtualOtpPage = React.lazy(() =>
  import('./components/landing/pages').then((m) => ({ default: m.VirtualOtpPage }))
);
const TelegramAccountsPage = React.lazy(() =>
  import('./components/landing/pages').then((m) => ({ default: m.TelegramAccountsPage }))
);
const TelegramMembersPage = React.lazy(() =>
  import('./components/landing/pages').then((m) => ({ default: m.TelegramMembersPage }))
);
const SmmApiPage = React.lazy(() =>
  import('./components/landing/pages').then((m) => ({ default: m.SmmApiPage }))
);
const RefundPolicyPage = React.lazy(() =>
  import('./components/landing/pages').then((m) => ({ default: m.RefundPolicyPage }))
);
const TermsPage = React.lazy(() =>
  import('./components/landing/pages').then((m) => ({ default: m.TermsPage }))
);
import { syncDocumentSeo } from './components/landing/data/routeSeo';

function getBasePath(): string {
  const rawBase =
    ((import.meta as unknown as { env?: Record<string, string | undefined> })?.env?.BASE_URL || '/').trim();
  return rawBase.replace(/\/+$/, '');
}

function getNormalizedRoute(): string {
  if (typeof window === 'undefined') return '/';
  const base = getBasePath();
  let path = window.location.pathname || '/';
  if (base && path.startsWith(base)) {
    path = path.slice(base.length) || '/';
  }
  const normalized = path.replace(/\/+$/, '') || '/';
  return normalized.startsWith('/') ? normalized : `/${normalized}`;
}
import { isTelegramWebApp, getWebUserToken } from './api/client';
import { downloadApi, webAuthApi } from './api/endpoints';
import { MergeCelebrationModal } from './components/common/MergeCelebrationModal';
import { WebsiteNotificationsProvider } from './context/WebsiteNotificationsContext';
import { WebsiteBroadcastPopup } from './components/common/WebsiteBroadcastPopup';
import { NotificationInboxModal } from './components/common/NotificationInboxModal';
import { AccountBackupPromptModal } from './components/common/AccountBackupPromptModal';

interface AppContentProps {
  currentRoute: string;
  onNavigate: (path: string) => void;
}

const AppContent: React.FC<AppContentProps> = ({ currentRoute, onNavigate }) => {
  const {
    activeTab,
    setActiveTab,
    setSelectedServer,
    isInitialLoading,
    initialLoadingStep,
    initialLoadingMessage,
    backendConnected,
    isMaintenanceMode,
    isCheckingBackend,
    recheckConnection,
    refreshUser,
    refreshStore,
    refreshHistory,
    refreshReseller,
    theme,
    addToast,
  } = useApp();

  const { isAdminMode } = useAdmin();
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [mergeCelebration, setMergeCelebration] = useState<{
    telegramId: number | string;
    message?: string;
  } | null>(null);

  // First-time visitor Terms & Conditions acceptance gate
  const [hasAcceptedTerms, setHasAcceptedTerms] = useState<boolean>(() => {
    try {
      return localStorage.getItem('deamon_terms_accepted_v1') === 'true';
    } catch {
      return false;
    }
  });

  const handleAcceptTerms = () => {
    try {
      localStorage.setItem('deamon_terms_accepted_v1', 'true');
      localStorage.setItem('deamon_terms_accepted_at', new Date().toISOString());
    } catch {}
    setHasAcceptedTerms(true);
  };

  const isTg = isTelegramWebApp();
  const [webToken, setWebToken] = useState<string | null>(() => getWebUserToken());

  useEffect(() => {
    const handleUnauthorized = () => {
      setWebToken(null);
    };
    window.addEventListener('krish:web_unauthorized', handleUnauthorized);
    return () => window.removeEventListener('krish:web_unauthorized', handleUnauthorized);
  }, []);

  const handleLoginSuccess = async (
    token: string,
    _user?: unknown,
    targetTab?: 'home' | 'store' | 'deposit' | 'history' | 'profile'
  ) => {
    setWebToken(token);

    // Carry-Over Intent Resolution: Check if user staged a purchase from landing page
    try {
      const pendingRaw = sessionStorage.getItem('deamon_pending_buy_intent');
      if (pendingRaw) {
        const intent = JSON.parse(pendingRaw);
        if (intent?.item?.category === 'session') {
          setSelectedServer(2);
        } else if (intent?.item?.category === 'otp') {
          setSelectedServer(3);
        } else if (intent?.item?.category === 'smm') {
          setSelectedServer(5);
        } else {
          setSelectedServer(1);
        }
        setActiveTab('store');
        sessionStorage.removeItem('deamon_pending_buy_intent');
      } else if (targetTab) {
        setActiveTab(targetTab);
      }
    } catch {
      if (targetTab) {
        setActiveTab(targetTab);
      }
    }

    // Check if login/register auto-merged a Telegram account
    const userObj = _user as any;
    const mergeData = userObj?.account_merged || userObj?.user?.account_merged;
    if (mergeData?.telegram_user_id) {
      setMergeCelebration({
        telegramId: mergeData.telegram_user_id,
        message: mergeData.message,
      });
    }
    await refreshUser();
    await refreshStore();
  };

  // 1-Click Fast Connect & Mini App Deep-Link Routing (?tgWebAppStartParam / start_param)
  useEffect(() => {
    try {
      if (typeof window === 'undefined') return;
      const params = new URLSearchParams(window.location.search);
      const tgStart = (window as any).Telegram?.WebApp?.initDataUnsafe?.start_param;
      const urlStart = params.get('tgWebAppStartParam') || params.get('startapp');
      const startParam = String(tgStart || urlStart || '').trim();
      if (startParam === 'deposit_usdt_bep20') {
        try {
          sessionStorage.setItem('krish_deeplink_deposit_method', 'usdt_bep20_auto');
        } catch {}
        setActiveTab('deposit');
      } else if (startParam === 'deposit') {
        setActiveTab('deposit');
      }

      const ticketParam = params.get('ticket');
      if (ticketParam && /^\d+$/.test(ticketParam.trim())) {
        try {
          sessionStorage.setItem('krish_open_support_tab', '1');
          sessionStorage.setItem('krish_open_ticket_id', ticketParam.trim());
        } catch {}
        window.dispatchEvent(new Event('krish_open_support'));
        setActiveTab('settings');
        params.delete('ticket');
        const nextSearch = params.toString();
        const cleanUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ''}${window.location.hash || ''}`;
        window.history.replaceState({}, document.title, cleanUrl);
      }

      const mToken = params.get('merge_token');
      if (mToken) {
        sessionStorage.setItem('krish_merge_token', mToken);
        try {
          localStorage.setItem('krish_merge_token', mToken);
        } catch {}
        const cleanUrl = window.location.pathname + (window.location.hash || '');
        window.history.replaceState({}, document.title, cleanUrl);
      }
    } catch {}
  }, []);

  // 1-Click Fast Connect: If logged in on website and pending merge_token exists, claim it
  useEffect(() => {
    if (!isTg && webToken && backendConnected) {
      let pendingToken: string | null = null;
      try {
        pendingToken = sessionStorage.getItem('krish_merge_token') || localStorage.getItem('krish_merge_token');
      } catch {}
      if (pendingToken) {
        webAuthApi
          .claimMergeToken(pendingToken)
          .then((res) => {
            try {
              sessionStorage.removeItem('krish_merge_token');
              localStorage.removeItem('krish_merge_token');
            } catch {}
            if (res.success && res.merged_telegram_id) {
              setMergeCelebration({
                telegramId: res.merged_telegram_id,
                message: res.message || 'Accounts merged successfully!',
              });
              refreshUser().catch(() => {});
            }
          })
          .catch((err: any) => {
            try {
              sessionStorage.removeItem('krish_merge_token');
              localStorage.removeItem('krish_merge_token');
            } catch {}
            const errMsg =
              err?.response?.data?.error ||
              err?.message ||
              'Fast Connect link has expired. Please generate a fresh one from Telegram.';
            addToast(errMsg, 'error', 'Connection Expired');
          });
      }
    }
  }, [isTg, webToken, backendConnected, refreshUser, addToast]);

  // Stale-While-Revalidate (SWR): Defer background tab refreshes until after the 360ms transition settles
  useEffect(() => {
    if (!backendConnected) return;

    const timer = window.setTimeout(() => {
      // Refresh wallet balance on every tab transition
      refreshUser().catch(() => {});

      if (activeTab === 'store') {
        refreshStore().catch(() => {});
      } else if (activeTab === 'history') {
        refreshHistory().catch(() => {});
      } else if (activeTab === 'profile') {
        refreshReseller().catch(() => {});
      }
    }, 360);

    return () => {
      window.clearTimeout(timer);
    };
  }, [activeTab, backendConnected, refreshUser, refreshStore, refreshHistory, refreshReseller]);

  // Initialize Telegram WebApp SDK
  useEffect(() => {
    try {
      if (window.Telegram?.WebApp) {
        const tg = window.Telegram.WebApp;
        tg.ready();
        tg.expand();
        tg.enableClosingConfirmation?.();
        const headerColor =
          theme === 'ivory'
            ? '#F7F6F2'
            : theme === 'light'
            ? '#ffffff'
            : theme === 'offer'
            ? '#1A0B14'
            : '#0b0b0e';
        tg.setHeaderColor?.(headerColor);
        tg.setBackgroundColor?.(headerColor);
      }
    } catch {
      // not in telegram webview
    }
  }, [theme]);

  // Handle frontend download query parameters (e.g. ?download=session&phone=... or ?download=zip&order_id=...)
  useEffect(() => {
    try {
      if (typeof window === 'undefined') return;
      const params = new URLSearchParams(window.location.search);
      const dlType = params.get('download');
      const dlPhone = params.get('phone');
      const dlOrder = params.get('order_id') || params.get('id');

      if (dlType === 'session' && dlPhone) {
        const url = downloadApi.getSessionDownloadUrl(dlPhone);
        downloadApi.triggerDownload(url, `${dlPhone}.session`);
      } else if ((dlType === 'zip' || dlType === 'bulk') && dlOrder) {
        const url = downloadApi.getBulkZipDownloadUrl(dlOrder);
        downloadApi.triggerDownload(url, `bulk_sessions_${dlOrder}.zip`);
      }
    } catch {
      // Ignore URL parsing errors
    }
  }, []);

  // 1. When accessed via website without an authenticated web session, present full responsive Landing Page or dedicated SEO route
  if (!isTg && !webToken) {
    const renderPublicPage = () => {
      switch (currentRoute) {
        case '/virtual-otp':
          return <VirtualOtpPage onLoginSuccess={handleLoginSuccess} onNavigate={onNavigate} />;
        case '/telegram-accounts':
          return <TelegramAccountsPage onLoginSuccess={handleLoginSuccess} onNavigate={onNavigate} />;
        case '/telegram-members':
          return <TelegramMembersPage onLoginSuccess={handleLoginSuccess} onNavigate={onNavigate} />;
        case '/smm-api':
          return <SmmApiPage onLoginSuccess={handleLoginSuccess} onNavigate={onNavigate} />;
        case '/refund-policy':
          return <RefundPolicyPage onLoginSuccess={handleLoginSuccess} onNavigate={onNavigate} />;
        case '/terms':
          return <TermsPage onLoginSuccess={handleLoginSuccess} onNavigate={onNavigate} />;
        default:
          return <LandingPage onLoginSuccess={handleLoginSuccess} />;
      }
    };

    return (
      <div className="relative w-full min-h-screen flex flex-col">
        <ToastContainer />
        <React.Suspense fallback={null}>{renderPublicPage()}</React.Suspense>
      </div>
    );
  }

  // 2. Initial synchronization loading screen (for Telegram WebApp or returning web users)
  if (isInitialLoading) {
    if (isTg) {
      return (
        <InitialLoadingScreen
          step={initialLoadingStep}
          statusMessage={initialLoadingMessage}
        />
      );
    }

    // Modern minimal circling spinner for returning logged-in web users
    return (
      <div className="relative w-full min-h-screen bg-[#0b0b0e] text-white flex flex-col items-center justify-center p-4 select-none">
        <div className="flex flex-col items-center justify-center gap-4">
          <div className="relative w-12 h-12 flex items-center justify-center">
            <div className="w-12 h-12 rounded-full border-2 border-violet-500/20 border-t-violet-500 animate-spin" />
          </div>
          <div className="flex flex-col items-center gap-1 text-center">
            <span className="text-sm font-semibold text-white tracking-wide">
              Connecting to Daemon OTP...
            </span>
            <span className="text-xs text-zinc-400">
              {initialLoadingMessage || 'Restoring your session'}
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (backendConnected === false || (isMaintenanceMode && !isAdminMode)) {
    return (
      <MaintenanceScreen
        onRetry={() => recheckConnection(true)}
        isRetrying={isCheckingBackend}
      />
    );
  }

  // When Admin Mode is active, render the comprehensive 5-tab Admin Dashboard UI
  if (isAdminMode) {
    return (
      <div className="relative w-full min-h-screen bg-[#0b0b0e] text-white flex flex-col shadow-2xl">
        <ToastContainer />
        <React.Suspense fallback={<InitialLoadingScreen />}>
          <AdminDashboard />
        </React.Suspense>
      </div>
    );
  }

  // Dual-Shell Architecture: Isolated presentation shells for Telegram vs Standalone Web
  if (isTg) {
    return (
      <>
        <AccountBackupPromptModal suppressed={!hasAcceptedTerms} />
        <React.Suspense
          fallback={
            <InitialLoadingScreen
              step={initialLoadingStep}
              statusMessage={initialLoadingMessage}
            />
          }
        >
          <TelegramShell
            isTransferModalOpen={isTransferModalOpen}
            onOpenTransferModal={() => setIsTransferModalOpen(true)}
            onCloseTransferModal={() => setIsTransferModalOpen(false)}
            hasAcceptedTerms={hasAcceptedTerms}
            onAcceptTerms={handleAcceptTerms}
          />
        </React.Suspense>
      </>
    );
  }

  return (
    <WebsiteNotificationsProvider
      suppressAutoPopup={!hasAcceptedTerms || Boolean(mergeCelebration)}
    >
      <AccountBackupPromptModal suppressed={!hasAcceptedTerms || Boolean(mergeCelebration)} />
      <MergeCelebrationModal
        isOpen={Boolean(mergeCelebration)}
        onClose={() => setMergeCelebration(null)}
        telegramId={mergeCelebration?.telegramId || ''}
        message={mergeCelebration?.message}
      />
      <WebsiteBroadcastPopup />
      <NotificationInboxModal />
      <React.Suspense
        fallback={
          <InitialLoadingScreen
            step={initialLoadingStep}
            statusMessage={initialLoadingMessage}
          />
        }
      >
        <WebShell
          isTransferModalOpen={isTransferModalOpen}
          onOpenTransferModal={() => setIsTransferModalOpen(true)}
          onCloseTransferModal={() => setIsTransferModalOpen(false)}
          hasAcceptedTerms={hasAcceptedTerms}
          onAcceptTerms={handleAcceptTerms}
        />
      </React.Suspense>
    </WebsiteNotificationsProvider>
  );
};

export const App: React.FC = () => {
  const [currentRoute, setCurrentRoute] = useState<string>(() => getNormalizedRoute());

  useEffect(() => {
    syncDocumentSeo(currentRoute);
  }, [currentRoute]);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentRoute(getNormalizedRoute());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleNavigate = useCallback((targetPath: string) => {
    const normalized = (targetPath.replace(/\/+$/, '') || '/').startsWith('/')
      ? targetPath.replace(/\/+$/, '') || '/'
      : `/${targetPath.replace(/\/+$/, '')}`;
    const base = getBasePath();
    const fullUrl = `${base}${normalized === '/' ? '/' : normalized}`;
    if (typeof window !== 'undefined' && window.location.pathname !== fullUrl) {
      window.history.pushState({}, '', fullUrl);
    }
    setCurrentRoute(normalized);
    if (typeof window !== 'undefined') {
      window.scrollTo(0, 0);
    }
  }, []);

  if (currentRoute === '/docs') {
    return (
      <React.Suspense
        fallback={
          <div className="min-h-screen w-full bg-[#0b0b0e] text-white flex items-center justify-center text-xs font-semibold">
            Loading API Documentation...
          </div>
        }
      >
        <ApiDocsPage />
      </React.Suspense>
    );
  }

  return (
    <AdminProvider>
      <AppProvider>
        <AppContent currentRoute={currentRoute} onNavigate={handleNavigate} />
      </AppProvider>
    </AdminProvider>
  );
};

export default App;
