import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useAdmin } from '../context/AdminContext';
import { BadgeCheck, ArrowLeftRight, RefreshCw, ShieldAlert, Store, Sun, Moon, ChevronDown, Menu } from 'lucide-react';
import { hapticFeedback } from '../utils/haptics';
import { ProfileDropdownCard } from './common/ProfileDropdownCard';
import { useWebsiteNotifications } from '../context/WebsiteNotificationsContext';

const BASE_PATH = ((import.meta as unknown as { env?: { BASE_URL?: string } })?.env?.BASE_URL || '/').replace(/\/$/, '');
const LOGO_URL = `${BASE_PATH}/deamon-logo.png`;
const IVORY_ICON_URL = `${BASE_PATH}/ivory-icon.png`;

export interface HeaderProps {
  isWeb?: boolean;
  onOpenDrawer?: () => void;
  onToggleSidebar?: () => void;
}

/**
 * Top navigation header with Telegram profile details, connection monitor,
 * currency preference switcher, and persistent Admin Mode toggle pill for verified administrators.
 * Supports mobile layout (profile on left) and website layout (logo on left, profile on top right).
 */
export const Header: React.FC<HeaderProps> = ({ isWeb = false, onOpenDrawer, onToggleSidebar }) => {
  const {
    user,
    currency,
    formatPrice,
    refreshUser,
    toggleCurrency,
    addToast,
    theme,
    toggleTheme,
    activeTab,
    setActiveTab,
  } = useApp();

  const [isSyncingBalance, setIsSyncingBalance] = React.useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const isLight = theme === 'light';
  const isIvory = theme === 'ivory';
  const isOffer = theme === 'offer';

  const handleSyncBalance = async () => {
    hapticFeedback.light();
    try {
      setIsSyncingBalance(true);
      await refreshUser();
      hapticFeedback.success();
      addToast('Wallet balance synchronized!', 'success', 'Synced');
    } catch {
      hapticFeedback.error();
      addToast('Failed to sync balance.', 'error', 'Error');
    } finally {
      setIsSyncingBalance(false);
    }
  };

  const {
    isAdmin,
    isAdminMode,
    enterAdminMode,
    enterUserMode,
  } = useAdmin();

  const {
    unreadCount,
  } = useWebsiteNotifications();

  const handleOpenNotifications = () => {
    hapticFeedback.selection();
    setActiveTab('notifications');
  };

  const handleOpenSupport = () => {
    hapticFeedback.selection();
    setActiveTab('support');
  };

  const handleToggleCurrency = () => {
    hapticFeedback.selection();
    toggleCurrency();
  };

  const handleToggleTheme = () => {
    hapticFeedback.selection();
    toggleTheme();
  };

  const handleToggleAdmin = () => {
    hapticFeedback.medium();
    if (isAdminMode) {
      enterUserMode();
    } else {
      enterAdminMode();
    }
  };

  if (isIvory) {
    return (
      <header className="sticky top-0 z-40 w-full bg-[#F7F6F2]/95 backdrop-blur-md border-b border-[#E8E6E0] pt-[max(10px,env(safe-area-inset-top))] pb-2.5 px-3 sm:px-4 transition-colors duration-200">
        <div className={`flex items-center justify-between gap-2 w-full ${isWeb ? 'md:px-2' : ''}`}>
          {/* Left: Hamburger + Brand Logo */}
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => {
                hapticFeedback.light();
                if (isWeb && onToggleSidebar && window.innerWidth >= 768) {
                  onToggleSidebar();
                } else {
                  onOpenDrawer?.();
                }
              }}
              aria-label="Toggle navigation menu"
              className="p-2 -ml-1 rounded-xl text-[#111827] hover:bg-black/5 active:scale-95 transition-all cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-[#FFFFFF] border border-[#E8E6E0] flex items-center justify-center p-0.5 shadow-sm shrink-0 overflow-hidden">
                <img
                  src={IVORY_ICON_URL}
                  alt="Daemon OTP"
                  className="w-full h-full object-contain rounded-lg"
                />
              </div>
              {isWeb && (
                <div className="hidden sm:flex items-center gap-1.5">
                  <span className="text-sm font-extrabold font-serif tracking-tight text-[#14532D]">
                    Daemon
                  </span>
                  <span className="px-1.5 py-0.5 rounded-md bg-[#14532D] text-white text-[11px] font-extrabold tracking-wide">
                    OTP
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Right: Admin (if admin) + Currency Pill + Notification Bell (web) + User Avatar */}
          <div className="flex items-center gap-2 shrink-0">
            {isAdmin && (
              <button
                type="button"
                onClick={handleToggleAdmin}
                className="flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-bold bg-[#ECFDF5] border border-[#BBF7D0] text-[#14532D] cursor-pointer"
                title={isAdminMode ? 'Switch to Storefront' : 'Switch to Admin Panel'}
              >
                {isAdminMode ? <Store className="w-3 h-3" /> : <ShieldAlert className="w-3 h-3" />}
                <span>{isAdminMode ? 'Store' : 'Admin'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleToggleCurrency}
              className="h-8 px-3 rounded-full bg-[#FFFFFF] border border-[#E8E6E0] hover:border-[#D6D3CB] flex items-center gap-1.5 text-xs font-bold text-[#14532D] shadow-sm active:scale-95 transition-all cursor-pointer"
              title={`Currency: ${currency} (Click to switch)`}
            >
              <span>{currency}</span>
              <ArrowLeftRight className="w-3 h-3 text-[#166534]" />
              <span>{currency === 'INR' ? 'USDT' : 'INR'}</span>
            </button>

            {isWeb && (
              <button
                type="button"
                onClick={handleOpenSupport}
                className={`hidden md:flex relative h-8 w-8 rounded-full border items-center justify-center shadow-sm cursor-pointer transition-colors ${
                  activeTab === 'support'
                    ? 'bg-[#ECFDF5] border-[#BBF7D0] text-[#14532D]'
                    : 'bg-[#FFFFFF] border-[#E8E6E0] text-[#374151] hover:text-[#14532D]'
                }`}
                title="Support Tickets"
                aria-label="Open support tickets"
              >
                <img src={`${import.meta.env.BASE_URL}icons/support-24-7.svg`} alt="Support Tickets" className="w-5 h-5 object-contain" />
              </button>
            )}

            <button
              type="button"
              onClick={handleOpenNotifications}
              className={`relative h-8 w-8 rounded-full border flex items-center justify-center shadow-sm cursor-pointer transition-colors ${
                activeTab === 'notifications'
                  ? 'bg-[#ECFDF5] border-[#BBF7D0] text-[#14532D]'
                  : 'bg-[#FFFFFF] border-[#E8E6E0] text-[#374151] hover:text-[#14532D]'
              }`}
              title={unreadCount > 0 ? `${unreadCount} unread notifications` : 'Notifications'}
              aria-label="Open notifications"
            >
              <img src={`${import.meta.env.BASE_URL}icons/bell.svg`} alt="Notifications" className="w-5 h-5 object-contain" />
              {unreadCount > 0 && (
                <span className="absolute top-0.5 right-0.5 w-2.5 h-2.5 rounded-full bg-rose-500 ring-2 ring-[#F7F6F2]" />
              )}
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsProfileMenuOpen((prev) => !prev);
                }}
                aria-label="Account Menu"
                className="w-9 h-9 rounded-full border border-[#E8E6E0] bg-[#FFFFFF] shadow-sm overflow-hidden flex items-center justify-center font-bold text-xs text-[#14532D] cursor-pointer active:scale-95 transition-transform"
              >
                {user.avatarUrl ? (
                  <img src={user.avatarUrl} alt={user.firstName} className="w-full h-full object-cover" />
                ) : (
                  user.firstName.substring(0, 2).toUpperCase()
                )}
              </button>

              <ProfileDropdownCard
                isOpen={isProfileMenuOpen}
                onClose={() => setIsProfileMenuOpen(false)}
                align="right"
              />
            </div>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className={`sticky top-0 z-40 w-full backdrop-blur-md border-b pt-[max(10px,env(safe-area-inset-top))] pb-2.5 px-2.5 sm:px-4 transition-colors duration-200 ${
      isLight
        ? 'bg-white/90 border-[#E5DCF4]'
        : isOffer
        ? 'bg-[#26111E]/95 border-[#4A1F38]'
        : 'bg-[#121217]/95 border-[#262630]'
    }`}>
      <div className={`flex items-center justify-between gap-1 sm:gap-2 w-full ${isWeb ? 'md:px-2' : ''}`}>
        {/* Left Side: Brand Logo & Title for Web, or User Profile for Mobile/Telegram */}
        {isWeb ? (
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            {onToggleSidebar && (
              <button
                type="button"
                onClick={() => {
                  hapticFeedback.light();
                  onToggleSidebar();
                }}
                aria-label="Toggle sidebar menu"
                title="Toggle sidebar"
                className={`hidden md:inline-flex items-center justify-center p-2 -ml-1 rounded-xl transition-all active:scale-95 cursor-pointer shrink-0 ${
                  isLight
                    ? 'text-[#211536] hover:bg-[#F3EEFF]'
                    : isOffer
                    ? 'text-[#FFF7ED] hover:bg-[#421D32]'
                    : 'text-zinc-200 hover:bg-white/10'
                }`}
              >
                <Menu className="w-5 h-5" />
              </button>
            )}
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-black flex items-center justify-center p-1 sm:p-1.5 shadow-sm shrink-0 overflow-hidden border border-[#262630]">
              <img
                src={LOGO_URL}
                alt="Daemon OTP Logo"
                className="w-full h-full object-contain"
                onError={(e) => {
                  const target = e.currentTarget;
                  if (!target.src.endsWith('deamon-logo.webp')) {
                    target.src = './deamon-logo.webp';
                  }
                }}
              />
            </div>
            <div className="flex flex-col min-w-0">
              <span className={`font-extrabold text-sm sm:text-base tracking-tight flex items-center gap-1.5 truncate ${
                isLight ? 'text-[#211536]' : 'text-white'
              }`}>
                <span className="truncate">Daemon OTP</span>
                <span className="hidden sm:inline-flex text-[11px] font-mono font-bold bg-[#22c55e]/15 text-[#22c55e] border border-[#22c55e]/30 px-1.5 py-0.2 rounded-full shrink-0">
                  STORE
                </span>
              </span>
              <span className={`hidden sm:block text-[11px] font-medium truncate ${
                isLight ? 'text-[#74638B]' : 'text-[#a1a1aa]'
              }`}>
                Virtual Numbers &amp; Telegram Sessions
              </span>
            </div>
          </div>
        ) : (
          /* User Info (Left for Mobile / Telegram Shell) */
          <div className="relative flex-1 min-w-0">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsProfileMenuOpen((prev) => !prev);
              }}
              className="flex items-center gap-2 min-w-0 text-left rounded-xl p-1 -ml-1 transition-all hover:bg-white/5 active:scale-95 cursor-pointer"
              title="Account & Settings"
            >
              <div className="relative shrink-0">
                <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center font-bold text-xs shadow-md ring-2 overflow-hidden ${
                  isOffer
                    ? 'bg-gradient-to-tr from-[#9D174D] to-[#F59E0B] text-[#FFF7ED] ring-[#4A1F38]'
                    : 'bg-gradient-to-tr from-[#7c3aed] to-[#3b82f6] text-white ring-[#262630]'
                }`}>
                  {user.avatarUrl ? (
                    <img src={user.avatarUrl} alt={user.firstName} className="w-full h-full object-cover" />
                  ) : (
                    user.firstName.substring(0, 2).toUpperCase()
                  )}
                </div>
              </div>

              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-1">
                  <span className="font-bold text-xs sm:text-sm text-white tracking-tight truncate max-w-[95px] xs:max-w-[125px] sm:max-w-[170px] md:max-w-[280px]">
                    {user.firstName}
                  </span>
                  <BadgeCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#22c55e] shrink-0" />
                  <ChevronDown className={`w-3 h-3 text-[#a1a1aa] transition-transform duration-200 ${isProfileMenuOpen ? 'rotate-180' : ''}`} />
                </div>
                <div className="flex items-center gap-1 text-[11px] text-[#a1a1aa]">
                  {user.username ? (
                    <span className="font-mono truncate max-w-[85px] xs:max-w-[105px] sm:max-w-[130px] md:max-w-[200px]">@{user.username}</span>
                  ) : (
                    <span className="font-sans text-[11px] text-[#71717a] truncate max-w-[85px] xs:max-w-[105px] sm:max-w-[130px] md:max-w-[200px]">No username</span>
                  )}
                  <span className="hidden sm:inline">•</span>
                  <span className="hidden sm:inline font-mono">ID: {user.telegramId}</span>
                </div>
              </div>
            </button>

            <ProfileDropdownCard
              isOpen={isProfileMenuOpen}
              onClose={() => setIsProfileMenuOpen(false)}
              align="left"
            />
          </div>
        )}

        {/* Right Actions: Admin + Unified Wallet Chip + Theme + Notifications + (Web Profile) */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          {/* Persistent Admin Mode Toggle Pill for Verified Admins */}
          {isAdmin && (
            <button
              type="button"
              onClick={handleToggleAdmin}
              className={`h-9 flex items-center gap-1 px-2 sm:px-2.5 rounded-xl text-[11px] font-semibold transition-all active:scale-95 shadow-sm cursor-pointer border ${
                isAdminMode
                  ? 'bg-[#22c55e]/15 hover:bg-[#22c55e]/25 text-[#22c55e] border-[#22c55e]/30'
                  : 'bg-[#7c3aed]/20 hover:bg-[#7c3aed]/30 text-[#a78bfa] border-[#7c3aed]/40'
              }`}
              title={isAdminMode ? 'Switch to Storefront' : 'Switch to Admin Panel'}
              aria-label="Toggle Admin Mode"
            >
              {isAdminMode ? (
                <>
                  <Store className="w-3.5 h-3.5 text-[#22c55e]" />
                  <span className="hidden xs:inline font-medium">Store</span>
                </>
              ) : (
                <>
                  <ShieldAlert className="w-3.5 h-3.5 text-[#a78bfa]" />
                  <span className="hidden xs:inline font-medium">Admin</span>
                </>
              )}
            </button>
          )}

          {/* Unified Wallet & Currency Chip */}
          <div
            className={`h-9 flex items-center rounded-xl border transition-all shadow-sm ${
              isLight
                ? 'bg-[#FAF8FF] border-[#E5DCF4]'
                : isOffer && isWeb
                ? 'bg-[#331628] border-[#4A1F38]'
                : 'bg-[#181820] border-[#262630]'
            }`}
          >
            {/* Balance Portion: Click to Sync */}
            <button
              type="button"
              onClick={handleSyncBalance}
              disabled={isSyncingBalance}
              className={`h-full flex items-center gap-1.5 px-2.5 text-left transition-colors cursor-pointer group active:scale-[0.98] ${
                isLight
                  ? 'hover:bg-violet-50/80 rounded-l-xl'
                  : isOffer && isWeb
                  ? 'hover:bg-[#421D32] rounded-l-xl'
                  : 'hover:bg-[#20202c] rounded-l-xl'
              }`}
              title="Click to sync balance"
              aria-label="Wallet Balance - Click to sync"
            >
              <RefreshCw
                className={`w-3 h-3 transition-colors shrink-0 ${
                  isSyncingBalance
                    ? 'animate-spin text-[#8b5cf6]'
                    : isLight
                    ? 'text-[#74638B] group-hover:text-[#7c3aed]'
                    : isOffer && isWeb
                    ? 'text-[#D6B4C8] group-hover:text-[#FBBF24]'
                    : 'text-[#71717a] group-hover:text-[#a78bfa]'
                }`}
              />
              <span className="text-xs font-black font-mono text-[#22c55e] tracking-tight whitespace-nowrap">
                {formatPrice(user.balance)}
              </span>
            </button>

            {/* Subtle Divider */}
            <div className={`h-4 w-px shrink-0 ${isLight ? 'bg-[#E5DCF4]' : isOffer && isWeb ? 'bg-[#4A1F38]' : 'bg-[#2a2a38]'}`} />

            {/* Currency Switcher Portion */}
            <button
              type="button"
              onClick={handleToggleCurrency}
              className={`h-full flex items-center justify-center gap-1 px-2 transition-colors cursor-pointer group active:scale-[0.98] ${
                isLight
                  ? 'hover:bg-violet-50/80 rounded-r-xl'
                  : isOffer && isWeb
                  ? 'hover:bg-[#421D32] rounded-r-xl'
                  : 'hover:bg-[#20202c] rounded-r-xl'
              }`}
              title={`Switch Currency (Current: ${currency})`}
              aria-label="Toggle currency between INR and USDT"
            >
              <span className={`text-[11px] font-bold font-mono whitespace-nowrap ${
                isOffer && isWeb ? 'text-[#FBBF24] group-hover:text-[#FDE68A]' : 'text-[#a78bfa] group-hover:text-[#c4b5fd]'
              }`}>
                {currency === 'INR' ? '₹ INR' : '$ USDT'}
              </span>
              <ArrowLeftRight className={`w-2.5 h-2.5 transition-colors shrink-0 ${
                isOffer && isWeb ? 'text-[#D6B4C8] group-hover:text-[#FFF7ED]' : 'text-[#71717a] group-hover:text-white'
              }`} />
            </button>
          </div>

          {/* Theme Switcher Toggle (Desktop only, mobile has it in Profile menu) */}
          <button
            type="button"
            onClick={handleToggleTheme}
            className={`hidden md:flex h-9 w-9 items-center justify-center active:scale-95 border rounded-xl transition-all shadow-sm cursor-pointer ${
              isLight
                ? 'bg-[#FAF8FF] hover:bg-white border-[#E5DCF4]'
                : isOffer && isWeb
                ? 'bg-[#331628] hover:bg-[#421D32] border-[#4A1F38]'
                : 'bg-[#181820] hover:bg-[#1f1f2a] border-[#262630]'
            }`}
            title={
              theme === 'dark'
                ? 'Switch to Light Mode'
                : theme === 'light'
                ? 'Switch to Ivory Mode'
                : 'Switch to Dark Mode'
            }
            aria-label={
              theme === 'dark'
                ? 'Switch to Light Mode'
                : theme === 'light'
                ? 'Switch to Ivory Mode'
                : 'Switch to Dark Mode'
            }
          >
            {theme === 'dark' || theme === 'offer' ? (
              <Sun className="w-3.5 h-3.5 text-[#f59e0b] hover:rotate-45 transition-transform" />
            ) : (
              <Moon className="w-3.5 h-3.5 text-[#7c3aed] hover:-rotate-12 transition-transform" />
            )}
          </button>

          {/* Desktop Support Shortcut */}
          {isWeb && (
            <button
              type="button"
              onClick={handleOpenSupport}
              className={`hidden md:flex relative h-9 w-9 items-center justify-center active:scale-95 border rounded-xl transition-all shadow-sm cursor-pointer ${
                activeTab === 'support'
                  ? isOffer
                    ? 'bg-[#F59E0B]/15 border-[#F59E0B]/40 text-[#FBBF24]'
                    : 'bg-[#7c3aed]/15 border-[#7c3aed]/40 text-[#a78bfa]'
                  : isLight
                  ? 'bg-[#FAF8FF] hover:bg-white border-[#E5DCF4] text-[#514364] hover:text-[#7c3aed]'
                  : isOffer
                  ? 'bg-[#331628] hover:bg-[#421D32] border-[#4A1F38] text-[#D6B4C8] hover:text-[#FFF7ED]'
                  : 'bg-[#181820] hover:bg-[#1f1f2a] border-[#262630] text-zinc-300 hover:text-white'
              }`}
              title="Support Tickets"
              aria-label="Open support tickets"
            >
              <img src={`${import.meta.env.BASE_URL}icons/support-24-7.svg`} alt="Support Tickets" className="w-5 h-5 object-contain" />
            </button>
          )}

          {/* Unified Notification Bell (Visible on Desktop Web, Mobile Web, AND Telegram Mini App) */}
          <button
            type="button"
            onClick={handleOpenNotifications}
            className={`flex relative h-9 w-9 items-center justify-center active:scale-95 border rounded-xl transition-all shadow-sm cursor-pointer ${
              activeTab === 'notifications'
                ? isOffer && isWeb
                  ? 'bg-[#F59E0B]/15 border-[#F59E0B]/40 text-[#FBBF24]'
                  : 'bg-[#7c3aed]/15 border-[#7c3aed]/40 text-[#a78bfa]'
                : isLight
                ? 'bg-[#FAF8FF] hover:bg-white border-[#E5DCF4] text-[#514364] hover:text-[#7c3aed]'
                : isOffer && isWeb
                ? 'bg-[#331628] hover:bg-[#421D32] border-[#4A1F38] text-[#D6B4C8] hover:text-[#FFF7ED]'
                : 'bg-[#181820] hover:bg-[#1f1f2a] border-[#262630] text-zinc-300 hover:text-white'
            }`}
            title={unreadCount > 0 ? `${unreadCount} unread notifications` : 'Notifications'}
            aria-label="Open notifications"
          >
            <img src={`${import.meta.env.BASE_URL}icons/bell.svg`} alt="Notifications" className="w-5 h-5 object-contain" />
            {unreadCount > 0 && (
              <span
                className={`absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-rose-500 ring-2 ${
                  isLight ? 'ring-white' : isOffer && isWeb ? 'ring-[#26111E]' : 'ring-[#121826]'
                }`}
              />
            )}
          </button>

          {/* User Profile on the Top Right for Web */}
          {isWeb && (
            <div className="relative">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsProfileMenuOpen((prev) => !prev);
                }}
                className={`h-9 flex items-center gap-1.5 sm:gap-2 px-1.5 sm:px-2 rounded-xl border transition-all cursor-pointer active:scale-95 ${
                  isLight
                    ? 'border-[#E5DCF4] bg-[#FAF8FF] hover:bg-violet-500/10'
                    : isOffer
                    ? 'border-[#4A1F38] bg-[#331628] hover:bg-[#421D32]'
                    : 'border-[#262630] bg-[#181820] hover:bg-violet-500/10'
                }`}
                title="Account Menu"
                aria-label="User Account Menu"
              >
                {/* Avatar */}
                <div className="relative shrink-0">
                  <div className={`w-6 h-6 sm:w-7 sm:h-7 rounded-lg flex items-center justify-center font-bold text-[11px] sm:text-xs shadow-sm overflow-hidden ${
                    isOffer
                      ? 'bg-gradient-to-tr from-[#9D174D] to-[#F59E0B] text-[#FFF7ED]'
                      : 'bg-gradient-to-tr from-[#7c3aed] to-[#3b82f6] text-white'
                  }`}>
                    {user.avatarUrl ? (
                      <img src={user.avatarUrl} alt={user.firstName} className="w-full h-full object-cover" />
                    ) : (
                      user.firstName.substring(0, 2).toUpperCase()
                    )}
                  </div>
                </div>

                <div className="hidden sm:flex flex-col items-start min-w-0">
                  <div className="flex items-center gap-1">
                    <span className={`font-bold text-xs tracking-tight truncate max-w-[85px] md:max-w-[120px] ${
                      isLight ? 'text-[#211536]' : 'text-white'
                    }`}>
                      {user.firstName}
                    </span>
                    <BadgeCheck className="w-3 h-3 text-[#22c55e] shrink-0" />
                  </div>
                </div>

                <ChevronDown className={`w-3 h-3 text-[#a1a1aa] transition-transform duration-200 ${isProfileMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              <ProfileDropdownCard
                isOpen={isProfileMenuOpen}
                onClose={() => setIsProfileMenuOpen(false)}
                align="right"
              />
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
