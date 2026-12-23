import React from 'react';
import { useApp } from '../../context/AppContext';
import { setWebUserToken } from '../../api/client';
import { webAuthApi } from '../../api/endpoints';
import { Header } from '../Header';
import { BottomNav } from '../common/BottomNav';
import { ToastContainer } from '../common/Toast';
import { GlobalRecoveryBanner } from '../common/GlobalRecoveryBanner';
import { DashboardView } from '../dashboard/DashboardView';
import { StorefrontView } from '../store/StorefrontView';
import { DepositHub } from '../deposit/DepositHub';
import { HistoryView } from '../history/HistoryView';
import { ProfileView } from '../profile/ProfileView';
import { SettingsView } from '../settings/SettingsView';
import { SecurityView } from '../security/SecurityView';
import { SupportTicketsView } from '../support/SupportTicketsView';
import { NotificationsView } from '../notifications/NotificationsView';
import { AppearanceView } from '../settings/AppearanceView';
import { ReferralsView } from '../reseller/ReferralsView';
import { HamburgerDrawer } from '../common/HamburgerDrawer';
import { DepthZoomStage } from '../common/DepthZoomStage';
import { P2PTransferModal } from '../profile/P2PTransferModal';
import { TermsAcceptanceModal } from '../common/TermsAcceptanceModal';

const TAB_ORDER = [
  'home',
  'store',
  'deposit',
  'history',
  'profile',
  'settings',
  'security',
  'support',
  'notifications',
  'appearance',
  'refer',
] as const;
import {
  LayoutDashboard,
  ShoppingBag,
  Wallet,
  Clock,
  Gift,
  LogOut,
} from 'lucide-react';

export interface WebShellProps {
  isTransferModalOpen: boolean;
  onOpenTransferModal: () => void;
  onCloseTransferModal: () => void;
  hasAcceptedTerms: boolean;
  onAcceptTerms: () => void;
}

const navTabs = [
  { id: 'home', label: 'Home', icon: LayoutDashboard },
  { id: 'store', label: 'Store', icon: ShoppingBag },
  { id: 'deposit', label: 'Deposit', icon: Wallet },
  { id: 'history', label: 'History', icon: Clock },
  { id: 'refer', label: 'Refer', icon: Gift },
] as const;

/**
 * Dedicated Shell for Standalone Web Visitors (Chrome, Safari, Edge, etc.)
 * Features responsive desktop top-bar tabs on wide screens and mobile bottom nav on small viewports.
 * Completely isolated from Telegram SDK hooks and mobile-only container limits.
 */
export const WebShell: React.FC<WebShellProps> = ({
  isTransferModalOpen,
  onOpenTransferModal,
  onCloseTransferModal,
  hasAcceptedTerms,
  onAcceptTerms,
}) => {
  const { activeTab, setActiveTab, theme, addToast } = useApp();
  const [isDrawerOpen, setIsDrawerOpen] = React.useState(false);
  const mainRef = React.useRef<HTMLElement | null>(null);

  React.useEffect(() => {
    if (mainRef.current) {
      mainRef.current.scrollTop = 0;
    }
    if (typeof window !== 'undefined') {
      window.scrollTo(0, 0);
    }
  }, [activeTab]);
  const [supportOrderId, setSupportOrderId] = React.useState<string | null>(() => {
    try {
      const oid = sessionStorage.getItem('krish_support_order_id');
      if (oid) {
        sessionStorage.removeItem('krish_support_order_id');
        return oid;
      }
    } catch {}
    return null;
  });
  const isLight = theme === 'light';
  const isIvory = theme === 'ivory';
  const isOffer = theme === 'offer';
  const surfaceBg = isIvory
    ? '#F7F6F2'
    : isOffer
    ? '#1A0B14'
    : isLight
    ? '#F8FAFC'
    : '#0B0F17';

  React.useEffect(() => {
    const onOpenSupport = () => {
      try {
        sessionStorage.removeItem('krish_open_support_tab');
        const oid = sessionStorage.getItem('krish_support_order_id');
        if (oid) {
          sessionStorage.removeItem('krish_support_order_id');
          setSupportOrderId(oid);
        }
      } catch {}
      setActiveTab('support');
    };
    window.addEventListener('krish_open_support', onOpenSupport);
    return () => {
      window.removeEventListener('krish_open_support', onOpenSupport);
    };
  }, [setActiveTab]);

  const handleConnectEmailFromSupport = React.useCallback(() => {
    try {
      sessionStorage.setItem('krish_open_telegram_tab', '1');
      window.dispatchEvent(new Event('krish_open_telegram'));
    } catch {}
    setActiveTab('settings');
  }, [setActiveTab]);

  const handleSignOut = async () => {
    try {
      await webAuthApi.logout();
    } catch {
      // best-effort server revocation
    }
    setWebUserToken(null);
    try {
      localStorage.removeItem('krish_web_user_token');
      sessionStorage.removeItem('krish_merge_token');
      localStorage.removeItem('krish_merge_token');
    } catch {}
    addToast('Signed out successfully.', 'info', 'Signed Out');
    window.location.reload();
  };

  return (
    <div
      className={`relative w-full px-3 sm:px-6 lg:px-8 min-h-screen flex flex-col transition-colors duration-200 ${
        isIvory
          ? 'bg-[#F7F6F2] text-[#111827]'
          : isLight
          ? 'bg-[#F8FAFC] text-[#211536]'
          : 'bg-[#0B0F17] text-white'
      }`}
    >
      {/* Toast Notifications */}
      <ToastContainer />

      {/* Festive Gift-Style Ribbon (Offer Theme only) */}
      {isOffer && (
        <div className="offer-gift-ribbon -mx-3 sm:-mx-6 lg:-mx-8 px-4 py-1.5 flex items-center justify-center gap-2 text-[11px] sm:text-xs font-bold text-amber-50 tracking-wide">
          <Gift className="w-3.5 h-3.5 shrink-0 text-amber-200" />
          <span>Special Offer Edition — Extra Rewards Active</span>
          <Gift className="w-3.5 h-3.5 shrink-0 text-amber-200" />
        </div>
      )}

      {/* Header with Website layout (Brand on left, Profile & Balance on right) */}
      <Header isWeb={true} onOpenDrawer={() => setIsDrawerOpen(true)} />

      {/* Ivory Mode Left Slide-Out Navigation Drawer */}
      {isIvory && (
        <HamburgerDrawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} />
      )}

      {/* Desktop Top Navigation Bar (All themes on md+ screens) */}
      <nav
        className={`hidden md:flex items-center justify-between gap-2 p-1.5 mt-3 mb-2 backdrop-blur-md border rounded-2xl transition-all ${
          isIvory
            ? 'bg-[#FFFFFF] border-[#E8E6E0] shadow-sm'
            : isLight
            ? 'bg-white/95 border-[#E5DCF4] shadow-sm'
            : 'bg-[#121217]/90 border-[#262630] shadow-sm'
        }`}
      >
        <div className="flex items-center gap-1.5 flex-1">
          {navTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? isIvory
                      ? 'bg-[#14532D] text-white font-bold shadow-sm'
                      : 'btn-25d-primary font-bold'
                    : isIvory
                    ? 'text-[#374151] hover:text-[#111827] hover:bg-[#F7F6F2]'
                    : isLight
                    ? 'text-[#514364] hover:text-[#211536] hover:bg-[#F3EEFF]'
                    : 'text-[#a1a1aa] hover:text-white hover:bg-[#181820]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={handleSignOut}
            title="Sign Out"
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold transition-all cursor-pointer shrink-0 ${
              isIvory || isLight
                ? 'text-rose-600 hover:bg-rose-50'
                : 'text-rose-400 hover:bg-rose-500/10'
            }`}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span className="hidden xl:inline">Sign Out</span>
          </button>
        </div>
      </nav>

      {/* Recovery Banner */}
      <GlobalRecoveryBanner />

      {/* Main View Container: responsive pb-24 on mobile vs pb-8 on desktop */}
      <main ref={mainRef} className={`flex-1 w-full pt-2 overflow-y-auto no-scrollbar ${isIvory ? 'pb-8' : 'pb-24 md:pb-8'}`}>
        <DepthZoomStage viewKey={activeTab} viewOrder={TAB_ORDER} surfaceBg={surfaceBg}>
          {activeTab === 'home' && (
            <DashboardView onOpenTransferModal={onOpenTransferModal} />
          )}
          {activeTab === 'store' && <StorefrontView />}
          {activeTab === 'deposit' && <DepositHub />}
          {activeTab === 'history' && <HistoryView />}
          {activeTab === 'profile' && <ProfileView />}
          {activeTab === 'settings' && <SettingsView />}
          {activeTab === 'security' && <SecurityView />}
          {activeTab === 'support' && (
            <div className="w-full max-w-5xl mx-auto py-2 sm:py-4 pb-10">
              <SupportTicketsView
                initialOrderId={supportOrderId}
                onConsumedInitialOrder={() => setSupportOrderId(null)}
                onConnectEmail={handleConnectEmailFromSupport}
              />
            </div>
          )}
          {activeTab === 'notifications' && <NotificationsView />}
          {activeTab === 'appearance' && <AppearanceView />}
          {activeTab === 'refer' && <ReferralsView />}
        </DepthZoomStage>
      </main>

      {/* Bottom Navigation (Dark & Light modes on mobile viewports) */}
      {!isIvory && (
        <div className="md:hidden">
          <BottomNav />
        </div>
      )}

      {/* Global P2P Transfer Modal */}
      <P2PTransferModal
        isOpen={isTransferModalOpen}
        onClose={onCloseTransferModal}
      />

      {/* First-Time User Terms & Conditions Acceptance Modal */}
      <TermsAcceptanceModal
        isOpen={!hasAcceptedTerms}
        onAccept={onAcceptTerms}
      />
    </div>
  );
};
