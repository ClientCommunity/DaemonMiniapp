import React, { useEffect } from 'react';
import { Gift } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAdmin } from '../../context/AdminContext';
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

export interface TelegramShellProps {
  isTransferModalOpen: boolean;
  onOpenTransferModal: () => void;
  onCloseTransferModal: () => void;
  hasAcceptedTerms: boolean;
  onAcceptTerms: () => void;
}

/**
 * 100% Frozen & Untouched Shell for Telegram Mini App
 * Preserves exact max-w-[430px] mobile container, Telegram BackButton lifecycle, and styling.
 */
export const TelegramShell: React.FC<TelegramShellProps> = ({
  isTransferModalOpen,
  onOpenTransferModal,
  onCloseTransferModal,
  hasAcceptedTerms,
  onAcceptTerms,
}) => {
  const {
    activeTab,
    setActiveTab,
    theme,
    purchasedCredentialsModal,
    purchasedServer2Modal,
    selectedReceiptItem,
    closeCredentialsModal,
    closeServer2Modal,
    closeReceiptDrawer,
  } = useApp();

  const { isAdminMode } = useAdmin();
  const [isDrawerOpen, setIsDrawerOpen] = React.useState(false);
  const mainRef = React.useRef<HTMLElement | null>(null);

  useEffect(() => {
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
  const isIvory = theme === 'ivory';
  const isOffer = theme === 'offer';
  const surfaceBg = isIvory
    ? '#F7F6F2'
    : isOffer
    ? '#1A0B14'
    : theme === 'light'
    ? '#f0f2f7'
    : '#0b0b0e';

  useEffect(() => {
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

  const hasOpenModal = !!(
    isDrawerOpen ||
    purchasedCredentialsModal?.isOpen ||
    purchasedServer2Modal?.isOpen ||
    selectedReceiptItem ||
    isTransferModalOpen
  );

  // Sync Telegram native BackButton with active tab and open modals (prevents accidental loss of numbers)
  useEffect(() => {
    try {
      const backButton = window.Telegram?.WebApp?.BackButton;
      if (backButton) {
        if ((activeTab !== 'home' || hasOpenModal) && !isAdminMode) {
          backButton.show();
          const handleBack = () => {
            if (isDrawerOpen) {
              setIsDrawerOpen(false);
              return;
            }
            if (purchasedCredentialsModal?.isOpen) {
              closeCredentialsModal();
              return;
            }
            if (purchasedServer2Modal?.isOpen) {
              closeServer2Modal();
              return;
            }
            if (selectedReceiptItem) {
              closeReceiptDrawer();
              return;
            }
            if (isTransferModalOpen) {
              onCloseTransferModal();
              return;
            }
            if (activeTab === 'support' || activeTab === 'settings') {
              try {
                const subview = sessionStorage.getItem('krish_support_subview');
                if (subview === 'chat' || subview === 'create') {
                  const ev = new Event('krish_support_back', { cancelable: true });
                  window.dispatchEvent(ev);
                  if (ev.defaultPrevented) {
                    return;
                  }
                }
              } catch {}
            }
            if (activeTab !== 'home') {
              setActiveTab('home');
            }
          };
          backButton.onClick(handleBack);
          return () => {
            backButton.offClick(handleBack);
          };
        } else {
          backButton.hide();
        }
      }
    } catch {
      // not in telegram webview
    }
  }, [
    activeTab,
    setActiveTab,
    isAdminMode,
    hasOpenModal,
    isDrawerOpen,
    purchasedCredentialsModal?.isOpen,
    purchasedServer2Modal?.isOpen,
    selectedReceiptItem,
    isTransferModalOpen,
    closeCredentialsModal,
    closeServer2Modal,
    closeReceiptDrawer,
    onCloseTransferModal,
  ]);

  return (
    <div
      className={`relative w-full max-w-[430px] mx-auto border-x min-h-screen flex flex-col shadow-2xl ${
        isIvory
          ? 'border-[#E8E6E0] bg-[#F7F6F2] text-[#111827]'
          : 'border-[#181820]/40 bg-[#0b0b0e] text-white'
      }`}
    >
      {/* Toast Notifications */}
      <ToastContainer />

      {/* Festive Gift-Style Ribbon (Offer Theme only) */}
      {isOffer && (
        <div className="offer-gift-ribbon w-full px-3 py-1.5 flex items-center justify-center gap-2 text-[11px] font-bold text-amber-50 tracking-wide">
          <Gift className="w-3.5 h-3.5 shrink-0 text-amber-200" />
          <span>Special Offer Edition — Extra Rewards Active</span>
          <Gift className="w-3.5 h-3.5 shrink-0 text-amber-200" />
        </div>
      )}

      {/* Persistent Sticky Header with Telegram profile & testing switcher for admins */}
      <Header onOpenDrawer={() => setIsDrawerOpen(true)} />

      {/* Ivory Mode Left Slide-Out Navigation Drawer */}
      {isIvory && (
        <HamburgerDrawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} />
      )}

      {/* Persistent Seamless Recovery Banner (Restores ongoing OTP or Deposit action) */}
      <GlobalRecoveryBanner />

      {/* Main View Container */}
      <main ref={mainRef} className={`flex-1 px-4 pt-2 overflow-y-auto no-scrollbar ${isIvory ? 'pb-8' : 'pb-28'}`}>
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
            <div className="w-full py-2 pb-10">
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

      {/* Persistent Sticky Bottom Navigation Bar (Dark & Light modes only) */}
      {!isIvory && <BottomNav />}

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
