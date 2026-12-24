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
import { DashboardPage } from '../common/DashboardPage';
import { P2PTransferModal } from '../profile/P2PTransferModal';
import { TermsAcceptanceModal } from '../common/TermsAcceptanceModal';

import {
  LayoutDashboard,
  ShoppingBag,
  Wallet,
  Clock,
  Gift,
  LogOut,
  User,
  Settings,
  Shield,
  LifeBuoy,
  Palette,
  Bell,
} from 'lucide-react';

export interface WebShellProps {
  isTransferModalOpen: boolean;
  onOpenTransferModal: () => void;
  onCloseTransferModal: () => void;
  hasAcceptedTerms: boolean;
  onAcceptTerms: () => void;
}

const mainNavTabs = [
  { id: 'home', label: 'Home', icon: LayoutDashboard },
  { id: 'store', label: 'Store', icon: ShoppingBag },
  { id: 'deposit', label: 'Deposit', icon: Wallet },
  { id: 'history', label: 'History', icon: Clock },
  { id: 'refer', label: 'Refer & Earn', icon: Gift },
] as const;

const accountNavTabs = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'settings', label: 'Settings', icon: Settings },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'support', label: 'Support', icon: LifeBuoy },
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'notifications', label: 'Notifications', icon: Bell },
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
  const [isSidebarOpen, setIsSidebarOpen] = React.useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('daemon_web_sidebar_open');
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });
  const handleToggleSidebar = React.useCallback(() => {
    setIsSidebarOpen((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('daemon_web_sidebar_open', String(next));
      } catch {}
      return next;
    });
  }, []);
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
      data-gift-shell={isOffer ? 'true' : undefined}
      data-dark-app-root={!isIvory && !isLight && !isOffer ? 'true' : undefined}
      className={`relative w-full min-h-screen flex flex-col transition-colors duration-200 ${
        isIvory
          ? 'bg-[#F7F6F2] text-[#111827]'
          : isLight
          ? 'bg-[#F8FAFC] text-[#211536]'
          : isOffer
          ? 'bg-[#1A0B14] text-[#FFF7ED]'
          : 'bg-[#0B0F17] text-white'
      }`}
    >
      {/* Toast Notifications */}
      <ToastContainer />

      {/* Festive Gift-Style Ribbon (Offer Theme only) */}
      {isOffer && (
        <div className="offer-gift-ribbon w-full px-4 py-1.5 flex items-center justify-center gap-2 text-[11px] sm:text-xs font-bold text-amber-50 tracking-wide">
          <Gift className="w-3.5 h-3.5 shrink-0 text-amber-200" />
          <span>Special Offer Edition — Extra Rewards Active</span>
          <Gift className="w-3.5 h-3.5 shrink-0 text-amber-200" />
        </div>
      )}

      {/* Header with Website layout (Burger + Brand on left, Profile & Balance on right) */}
      <Header
        isWeb={true}
        onOpenDrawer={() => setIsDrawerOpen(true)}
        onToggleSidebar={handleToggleSidebar}
      />

      {/* Ivory Mode Left Slide-Out Navigation Drawer (Mobile only) */}
      {isIvory && (
        <HamburgerDrawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} />
      )}

      {/* Desktop Body: Collapsible Left Sidebar + Fluid Content Area */}
      <div className="flex-1 flex w-full min-h-0">
        {/* Desktop Collapsible Sidebar (All 4 themes on md+ screens) */}
        <aside
          aria-label="Primary navigation"
          className={`hidden md:flex flex-col shrink-0 sticky top-[61px] h-[calc(100vh-61px)] border-r transition-[width] duration-200 overflow-y-auto overflow-x-hidden ${
            isSidebarOpen ? 'w-[240px] px-3 py-4' : 'w-[68px] px-2 py-4'
          } ${
            isIvory
              ? 'bg-[#FFFFFF] border-[#E8E6E0]'
              : isLight
              ? 'bg-white border-[#E5DCF4]'
              : isOffer
              ? 'bg-[#26111E] border-[#4A1F38]'
              : 'bg-[#11131A] border-[#232838]'
          }`}
        >
          <div className="space-y-5 flex-1">
            {/* Main Section */}
            <div className="space-y-1">
              {isSidebarOpen && (
                <div
                  className={`px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider ${
                    isIvory
                      ? 'text-[#6B7280]'
                      : isLight
                      ? 'text-[#74638B]'
                      : isOffer
                      ? 'text-[#C49BB3]'
                      : 'text-[#71717a]'
                  }`}
                >
                  Menu
                </div>
              )}
              {mainNavTabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    title={!isSidebarOpen ? tab.label : undefined}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center ${
                      isSidebarOpen ? 'justify-start gap-3 px-3' : 'justify-center px-0'
                    } py-2.5 rounded-xl text-[13px] font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 ${
                      isActive
                        ? isIvory
                          ? 'bg-[#14532D] text-white font-semibold shadow-sm'
                          : isOffer
                          ? 'bg-[#F59E0B] text-[#1A0B14] font-semibold shadow-sm'
                          : 'bg-[#4F46E5] text-white font-semibold shadow-sm'
                        : isIvory
                        ? 'text-[#374151] hover:text-[#111827] hover:bg-[#F7F6F2]'
                        : isLight
                        ? 'text-[#514364] hover:text-[#211536] hover:bg-[#F3EEFF]'
                        : isOffer
                        ? 'text-[#D6B4C8] hover:text-[#FFF7ED] hover:bg-[#421D32]'
                        : 'text-[#a1a1aa] hover:text-white hover:bg-[#1A1E2B]'
                    }`}
                  >
                    <Icon className="w-[18px] h-[18px] shrink-0" />
                    {isSidebarOpen && <span className="truncate">{tab.label}</span>}
                  </button>
                );
              })}
            </div>

            {/* Account Section */}
            <div className="space-y-1">
              {isSidebarOpen && (
                <div
                  className={`px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider ${
                    isIvory
                      ? 'text-[#6B7280]'
                      : isLight
                      ? 'text-[#74638B]'
                      : isOffer
                      ? 'text-[#C49BB3]'
                      : 'text-[#71717a]'
                  }`}
                >
                  Account
                </div>
              )}
              {accountNavTabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    title={!isSidebarOpen ? tab.label : undefined}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center ${
                      isSidebarOpen ? 'justify-start gap-3 px-3' : 'justify-center px-0'
                    } py-2.5 rounded-xl text-[13px] font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 ${
                      isActive
                        ? isIvory
                          ? 'bg-[#14532D] text-white font-semibold shadow-sm'
                          : isOffer
                          ? 'bg-[#F59E0B] text-[#1A0B14] font-semibold shadow-sm'
                          : 'bg-[#4F46E5] text-white font-semibold shadow-sm'
                        : isIvory
                        ? 'text-[#374151] hover:text-[#111827] hover:bg-[#F7F6F2]'
                        : isLight
                        ? 'text-[#514364] hover:text-[#211536] hover:bg-[#F3EEFF]'
                        : isOffer
                        ? 'text-[#D6B4C8] hover:text-[#FFF7ED] hover:bg-[#421D32]'
                        : 'text-[#a1a1aa] hover:text-white hover:bg-[#1A1E2B]'
                    }`}
                  >
                    <Icon className="w-[18px] h-[18px] shrink-0" />
                    {isSidebarOpen && <span className="truncate">{tab.label}</span>}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sidebar Footer: Sign Out */}
          <div
            className={`pt-3 mt-4 border-t ${
              isIvory
                ? 'border-[#E8E6E0]'
                : isLight
                ? 'border-[#E5DCF4]'
                : isOffer
                ? 'border-[#4A1F38]'
                : 'border-[#232838]'
            }`}
          >
            <button
              type="button"
              onClick={handleSignOut}
              title={!isSidebarOpen ? 'Sign Out' : undefined}
              className={`w-full flex items-center ${
                isSidebarOpen ? 'justify-start gap-3 px-3' : 'justify-center px-0'
              } py-2.5 rounded-xl text-[13px] font-medium transition-colors cursor-pointer ${
                isIvory || isLight
                  ? 'text-slate-600 hover:text-rose-600 hover:bg-rose-50'
                  : isOffer
                  ? 'text-[#D6B4C8] hover:text-rose-300 hover:bg-rose-500/10'
                  : 'text-[#a1a1aa] hover:text-rose-400 hover:bg-rose-500/10'
              }`}
            >
              <LogOut className="w-[18px] h-[18px] shrink-0" />
              {isSidebarOpen && <span>Sign Out</span>}
            </button>
          </div>
        </aside>

        {/* Main Content Column (container-query host for responsive desktop grids) */}
        <div
          data-web-desktop="true"
          className={`flex-1 min-w-0 px-4 sm:px-6 lg:px-8 pt-2 ${isIvory ? 'pb-8' : 'pb-24 md:pb-8'}`}
        >
          <div className="w-full md:max-w-[1360px] md:mx-auto">
            <GlobalRecoveryBanner />
            <main className="w-full">
              <DashboardPage>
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
                  <div className="w-full py-2 sm:py-4 pb-10">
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
              </DashboardPage>
            </main>
          </div>
        </div>
      </div>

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
