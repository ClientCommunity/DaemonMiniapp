import React, { useEffect } from 'react';
import {
  Wallet,
  X,
} from 'lucide-react';
import { useApp, AppTab } from '../../context/AppContext';
import { useWebsiteNotifications } from '../../context/WebsiteNotificationsContext';
import { hapticFeedback } from '../../utils/haptics';

interface HamburgerDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HamburgerDrawer: React.FC<HamburgerDrawerProps> = ({ isOpen, onClose }) => {
  const { activeTab, setActiveTab } = useApp();
  const { unreadCount } = useWebsiteNotifications();

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const primaryItems: {
    id: 'home' | 'store' | 'deposit' | 'history' | 'profile';
    label: string;
    iconSrc?: string;
    icon?: React.FC<{ className?: string }>;
  }[] = [
    { id: 'home', label: 'Home', iconSrc: `${import.meta.env.BASE_URL}icons/nav-home.svg` },
    { id: 'store', label: 'Store', iconSrc: `${import.meta.env.BASE_URL}icons/nav-store.svg` },
    { id: 'deposit', label: 'Deposit', icon: Wallet },
    { id: 'history', label: 'History', iconSrc: `${import.meta.env.BASE_URL}icons/nav-history.svg` },
    { id: 'profile', label: 'Profile', iconSrc: `${import.meta.env.BASE_URL}icons/user-avatar.svg` },
  ];

  const handleNav = (tab: AppTab) => {
    hapticFeedback.selection();
    setActiveTab(tab);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/30 backdrop-blur-[1px] transition-opacity"
        aria-hidden="true"
      />

      {/* Slide-out Drawer */}
      <aside
        role="dialog"
        aria-label="Navigation Menu"
        className="relative z-10 w-72 max-w-[82vw] h-full bg-[#FFFFFF] border-r border-[#E8E6E0] shadow-xl flex flex-col justify-between p-4"
      >
        <div className="space-y-5">
          {/* Drawer Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#F7F6F2] border border-[#E8E6E0] flex items-center justify-center p-0.5 shadow-sm overflow-hidden">
                <img
                  src={`${((import.meta as unknown as { env?: { BASE_URL?: string } })?.env?.BASE_URL || '/').replace(/\/$/, '')}/ivory-icon.png`}
                  alt="Daemon OTP"
                  className="w-full h-full object-contain rounded-lg"
                />
              </div>
              <div className="flex items-center gap-1">
                <span className="text-sm font-extrabold font-serif tracking-tight text-[#14532D]">Daemon</span>
                <span className="px-1.5 py-0.5 rounded-md bg-[#14532D] text-white text-[10px] font-extrabold">OTP</span>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close menu"
              className="p-1.5 rounded-xl text-[#6B7280] hover:text-[#111827] hover:bg-[#F7F6F2] cursor-pointer transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Primary Navigation */}
          <nav className="space-y-1">
            {primaryItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#ECFDF5] text-[#14532D] font-bold'
                      : 'text-[#374151] hover:bg-[#F7F6F2] font-medium'
                  }`}
                >
                  {item.iconSrc ? (
                    <img src={item.iconSrc} alt={item.label} className="w-5 h-5 shrink-0 object-contain" />
                  ) : Icon ? (
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#14532D]' : 'text-[#6B7280]'}`} />
                  ) : null}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Divider */}
          <div className="border-t border-[#E8E6E0]" />

          {/* Direct Settings, Developer API & Appearance Shortcuts */}
          <div className="space-y-1">
            <div className="px-3.5 pb-1 text-[11px] font-bold uppercase tracking-wider text-[#9CA3AF]">
              Preferences &amp; Tools
            </div>

            <button
              type="button"
              onClick={() => handleNav('notifications')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm transition-colors cursor-pointer ${
                activeTab === 'notifications'
                  ? 'bg-[#ECFDF5] text-[#14532D] font-bold'
                  : 'text-[#374151] hover:bg-[#F7F6F2] font-medium'
              }`}
            >
              <span className="flex items-center gap-3">
                <img src={`${import.meta.env.BASE_URL}icons/bell.svg`} alt="Notifications" className="w-5 h-5 shrink-0 object-contain" />
                <span>Notifications</span>
              </span>
              {unreadCount > 0 && (
                <span className="text-[11px] font-bold px-1.5 py-0.5 rounded-full bg-rose-500 text-white leading-none">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => handleNav('security')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition-colors cursor-pointer ${
                activeTab === 'security'
                  ? 'bg-[#ECFDF5] text-[#14532D] font-bold'
                  : 'text-[#374151] hover:bg-[#F7F6F2] font-medium'
              }`}
            >
              <img src={`${import.meta.env.BASE_URL}icons/security-shield.svg`} alt="Security" className="w-5 h-5 shrink-0 object-contain" />
              <span>Security</span>
            </button>

            <button
              type="button"
              onClick={() => handleNav('support')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition-colors cursor-pointer ${
                activeTab === 'support'
                  ? 'bg-[#ECFDF5] text-[#14532D] font-bold'
                  : 'text-[#374151] hover:bg-[#F7F6F2] font-medium'
              }`}
            >
              <img
                src={`${import.meta.env.BASE_URL}icons/support-24-7.svg`}
                alt="Support Tickets"
                className="w-5 h-5 shrink-0 object-contain"
              />
              <span>Support Tickets</span>
            </button>

            <button
              type="button"
              onClick={() => {
                try {
                  sessionStorage.setItem('krish_open_telegram_tab', '1');
                  window.dispatchEvent(new Event('krish_open_telegram'));
                } catch {}
                handleNav('settings');
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition-colors cursor-pointer ${
                activeTab === 'settings'
                  ? 'bg-[#ECFDF5] text-[#14532D] font-bold'
                  : 'text-[#374151] hover:bg-[#F7F6F2] font-medium'
              }`}
            >
              <img src={`${import.meta.env.BASE_URL}icons/settings-gear.svg`} alt="Settings" className="w-5 h-5 shrink-0 object-contain" />
              <span>Settings</span>
            </button>

            <button
              type="button"
              onClick={() => {
                try {
                  sessionStorage.setItem('krish_open_developer_tab', '1');
                  window.dispatchEvent(new Event('krish_open_developer'));
                } catch {}
                handleNav('settings');
              }}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm text-[#374151] hover:bg-[#F7F6F2] font-medium transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-3">
                <img src={`${import.meta.env.BASE_URL}icons/developer-code.svg`} alt="Developer API" className="w-5 h-5 shrink-0 object-contain" />
                <span>Developer API</span>
              </span>
              <span className="text-[11px] font-mono font-bold px-1.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#14532D]">
                v1
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleNav('appearance')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm transition-colors cursor-pointer ${
                activeTab === 'appearance'
                  ? 'bg-[#ECFDF5] text-[#14532D] font-bold'
                  : 'text-[#374151] hover:bg-[#F7F6F2] font-medium'
              }`}
            >
              <span className="flex items-center gap-3">
                <img src={`${import.meta.env.BASE_URL}icons/palette.svg`} alt="Appearance" className="w-5 h-5 shrink-0 object-contain" />
                <span>Appearance</span>
              </span>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#F7F6F2] border border-[#E8E6E0] text-[#14532D]">
                Ivory
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                try {
                  sessionStorage.setItem('krish_open_active_history', '1');
                  sessionStorage.removeItem('krish_open_api_history');
                  window.dispatchEvent(new Event('krish_open_active_history'));
                } catch {}
                handleNav('history');
              }}
              className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm text-[#374151] hover:bg-[#F7F6F2] font-medium transition-colors cursor-pointer"
            >
              <img src={`${import.meta.env.BASE_URL}icons/active-pulse.svg`} alt="Active Numbers" className="w-5 h-5 shrink-0 object-contain" />
              <span>Active Numbers</span>
            </button>

            <button
              type="button"
              onClick={() => handleNav('refer')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition-colors cursor-pointer ${
                activeTab === 'refer'
                  ? 'bg-[#ECFDF5] text-[#14532D] font-bold'
                  : 'text-[#374151] hover:bg-[#F7F6F2] font-medium'
              }`}
            >
              <img src={`${import.meta.env.BASE_URL}icons/gift.svg`} alt="Refer & Earn" className="w-5 h-5 shrink-0 object-contain" />
              <span>Refer &amp; Earn</span>
            </button>
          </div>
        </div>

        <div className="pt-3 border-t border-[#E8E6E0] text-[11px] text-[#9CA3AF] px-2">
          Ivory Mode · Crisp Light UI
        </div>
      </aside>
    </div>
  );
};
