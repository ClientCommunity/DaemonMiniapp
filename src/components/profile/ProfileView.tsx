import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useApp } from '../../context/AppContext';
import { P2PTransferModal } from './P2PTransferModal';
import {
  BadgeCheck,
  Send,
  Lock,
  Check,
  Copy,
  ArrowRight,
  LogOut,
  Mail,
  Sun,
  Moon,
  ShieldCheck,
  ExternalLink,
  ChevronRight,
  Wallet,
  Gift,
} from 'lucide-react';
import { isTelegramWebApp, setWebUserToken } from '../../api/client';
import { webAuthApi } from '../../api/endpoints';
import { useWebsiteNotifications } from '../../context/WebsiteNotificationsContext';

export const ProfileView: React.FC = () => {
  const { user, transferableBalance, formatPrice, addToast, theme, setActiveTab } = useApp();
  const {
    isEnabled: isWebNotificationsEnabled,
    unreadCount,
    openInbox,
  } = useWebsiteNotifications();

  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const isIvory = theme === 'ivory';
  const isLight = theme === 'light';
  const isOffer = theme === 'offer';

  useEffect(() => {
    if (!showLogoutConfirm) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isLoggingOut) setShowLogoutConfirm(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showLogoutConfirm, isLoggingOut]);

  const handleOpenTerms = () => {
    const url = 'https://profather.in/DeamonOTPbot';
    try {
      if (window.Telegram?.WebApp?.openLink) {
        window.Telegram.WebApp.openLink(url);
        return;
      }
      if (window.Telegram?.WebApp?.openTelegramLink) {
        window.Telegram.WebApp.openTelegramLink(url);
        return;
      }
    } catch {}
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleCopyId = () => {
    navigator.clipboard?.writeText(user.telegramId);
    setCopiedId(true);
    addToast(`Account ID ${user.telegramId} copied!`, 'info', 'Copied');
    setTimeout(() => setCopiedId(false), 2000);
  };

  const handleWebLogout = () => {
    setShowLogoutConfirm(true);
  };

  const confirmWebLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await webAuthApi.logout();
    } catch {
      // Best-effort revocation; proceed with local sign-out
    } finally {
      setWebUserToken(null);
      setShowLogoutConfirm(false);
      setIsLoggingOut(false);
      addToast('You have been signed out safely.', 'info', 'Signed Out');
      setTimeout(() => {
        window.location.reload();
      }, 450);
    }
  };

  const logoutModalNode =
    showLogoutConfirm && typeof document !== 'undefined'
      ? createPortal(
          <div
            className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={(e) => {
              if (e.target === e.currentTarget && !isLoggingOut) setShowLogoutConfirm(false);
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Confirm Sign Out"
              className={`w-full max-w-sm rounded-2xl p-5 shadow-2xl border space-y-4 ${
                isIvory
                  ? 'bg-[#FFFFFF] border-[#E8E6E0] text-[#111827]'
                  : isLight
                  ? 'bg-white border-[#E5DCF4] text-[#211536]'
                  : 'bg-[#181820] border-[#262630] text-white'
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    isIvory
                      ? 'bg-red-50 border border-red-200 text-red-600'
                      : 'bg-rose-500/15 border border-rose-500/30 text-rose-500'
                  }`}
                >
                  <LogOut className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold">Sign Out of Account?</h3>
                  <p
                    className={`text-xs mt-1 leading-relaxed ${
                      isIvory ? 'text-[#6B7280]' : isLight ? 'text-[#74638B]' : 'text-zinc-400'
                    }`}
                  >
                    This will revoke your current browser session and return you to the sign-in screen.
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  disabled={isLoggingOut}
                  onClick={() => setShowLogoutConfirm(false)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                    isIvory
                      ? 'bg-[#F7F6F2] border border-[#E8E6E0] text-[#374151] hover:bg-[#EFECE4]'
                      : isLight
                      ? 'bg-[#FAF8FF] border border-[#E5DCF4] text-[#514364] hover:bg-[#F3EEFF]'
                      : 'bg-[#1f1f2a] border border-[#2e2e3d] text-zinc-300 hover:text-white'
                  }`}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isLoggingOut}
                  onClick={confirmWebLogout}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white cursor-pointer disabled:opacity-60"
                >
                  {isLoggingOut ? 'Signing Out...' : 'Sign Out'}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  const handleOpenDeveloperApi = () => {
    try {
      sessionStorage.setItem('krish_open_developer_tab', '1');
    } catch {}
    window.dispatchEvent(new Event('krish_open_developer'));
    setActiveTab('settings');
  };

  const handleOpenSupport = () => {
    try {
      sessionStorage.setItem('krish_open_support_tab', '1');
    } catch {}
    window.dispatchEvent(new Event('krish_open_support'));
    setActiveTab('settings');
  };

  if (isIvory) {
    return (
      <div className="w-full max-w-4xl lg:max-w-6xl mx-auto flex flex-col pt-2 pb-12 gap-4">
        <div className="flex flex-col gap-4 lg:grid lg:grid-cols-12 lg:gap-6 lg:items-start">
        {/* Left Column: Ivory Profile Summary Card */}
        <div className="p-5 rounded-2xl bg-[#FFFFFF] border border-[#E8E6E0] shadow-sm lg:col-span-5 lg:sticky lg:top-24">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="relative shrink-0">
                <div className="w-14 h-14 rounded-full bg-[#ECFDF5] border border-[#BBF7D0] flex items-center justify-center font-extrabold text-lg text-[#14532D]">
                  {user.avatarUrl ? (
                    <img src={user.avatarUrl} alt={user.firstName} className="w-full h-full rounded-full object-cover" />
                  ) : (
                    user.firstName.substring(0, 2).toUpperCase()
                  )}
                </div>
                <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-[#16A34A] rounded-full border-2 border-[#FFFFFF]" />
              </div>

              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-base text-[#111827] truncate">
                    {user.firstName}
                  </span>
                  <BadgeCheck className="w-4 h-4 text-[#14532D] shrink-0" />
                </div>

                <div className="flex items-center gap-1.5 mt-0.5 text-xs text-[#6B7280] flex-wrap">
                  {user.username ? (
                    <span className="text-[#14532D] font-mono font-semibold">@{user.username}</span>
                  ) : (
                    <span>No username</span>
                  )}
                  {user.telegramId && (
                    <>
                      <span>&middot;</span>
                      <span className="font-mono text-[#4B5563]">ID {user.telegramId}</span>
                    </>
                  )}
                </div>

                {user.email && (
                  <div className="flex items-center gap-1 text-[11px] text-[#4B5563] mt-1 truncate">
                    <Mail className="w-3 h-3 text-[#14532D] shrink-0" />
                    <span className="truncate">{user.email}</span>
                  </div>
                )}
                <div className="text-[11px] text-[#6B7280] mt-0.5">
                  Member since {user.joinedDate}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {!isTelegramWebApp() && isWebNotificationsEnabled && (
                <button
                  type="button"
                  onClick={openInbox}
                  className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-[#F7F6F2] border border-[#E8E6E0] text-[#374151] hover:text-[#14532D] hover:bg-[#ECFDF5] transition-colors cursor-pointer"
                  title={unreadCount > 0 ? `${unreadCount} unread notifications` : 'Notifications'}
                  aria-label="Open notifications"
                >
                  <img src={`${import.meta.env.BASE_URL}icons/bell.svg`} alt="Notifications" className="w-5 h-5 object-contain" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-rose-600 text-white text-[9px] font-extrabold flex items-center justify-center ring-2 ring-[#FFFFFF]">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={handleCopyId}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#F7F6F2] border border-[#E8E6E0] text-[#111827] hover:bg-[#ECFDF5] hover:text-[#14532D] transition-colors cursor-pointer"
                title="Copy User ID"
              >
                {copiedId ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#14532D]" />
                    <span className="text-[11px] font-bold text-[#14532D]">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[#6B7280]" />
                    <span className="text-[11px] font-mono font-bold">Copy ID</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* 2x2 Wallet Stats Grid */}
          <div className="mt-4 pt-4 border-t border-[#E8E6E0] grid grid-cols-2 gap-2.5">
            <div className="p-3 rounded-xl bg-[#ECFDF5] border border-[#BBF7D0]">
              <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-[#14532D]">
                <Wallet className="w-3 h-3" />
                <span>Wallet Balance</span>
              </div>
              <div className="text-sm font-extrabold font-mono tabular-nums text-[#14532D] mt-1">
                {formatPrice(user.balance)}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#F7F6F2] border border-[#E8E6E0]">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-[#6B7280]">
                Total Deposited
              </span>
              <div className="text-sm font-bold font-mono tabular-nums text-[#111827] mt-1">
                {formatPrice(user.totalDeposited)}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#F7F6F2] border border-[#E8E6E0]">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-[#6B7280]">
                Total Saved
              </span>
              <div className="text-sm font-bold font-mono tabular-nums text-[#14532D] mt-1">
                {formatPrice(user.totalSaved)}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#F7F6F2] border border-[#E8E6E0]">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-[#6B7280]">
                Sales Profit
              </span>
              <div className="text-sm font-bold font-mono tabular-nums text-[#111827] mt-1">
                {formatPrice(user.salesBalance)}
              </div>
            </div>
          </div>

          {/* P2P Transfer CTA Bar */}
          <div className="mt-3 p-3.5 rounded-xl bg-[#F7F6F2] border border-[#E8E6E0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#ECFDF5] border border-[#BBF7D0] flex items-center justify-center shrink-0">
                <Send className="w-4 h-4 text-[#14532D]" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#111827]">P2P Balance Transfer</div>
                <div className="flex items-center gap-3 text-[11px] font-mono mt-0.5 flex-wrap">
                  <span className="text-[#4B5563]">
                    Transferable: <strong className="text-[#14532D]">{formatPrice(transferableBalance)}</strong>
                  </span>
                  <span className="inline-flex items-center gap-1 text-amber-700">
                    <Lock className="w-3 h-3" />
                    <span>Locked: {formatPrice(user.promoBalance)}</span>
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsTransferModalOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#14532D] hover:bg-[#166534] text-white text-xs font-bold transition-colors cursor-pointer shrink-0"
            >
              <span>Transfer Balance</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Right Column: Quick Links Card */}
        <div className="rounded-2xl bg-[#FFFFFF] border border-[#E8E6E0] shadow-sm divide-y divide-[#E8E6E0] overflow-hidden lg:col-span-7">
          <button
            type="button"
            onClick={() => setActiveTab('settings')}
            className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-[#F7F6F2] transition-colors text-left cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0">
                <img src={`${import.meta.env.BASE_URL}icons/settings-gear.svg`} alt="Settings" className="w-8 h-8 object-contain" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#111827]">Settings &amp; Security</div>
                <div className="text-[11px] text-[#6B7280] truncate">
                  {isTelegramWebApp()
                    ? 'Merge with website, security & preferences'
                    : 'Password, Telegram sync & preferences'}
                </div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#9CA3AF] shrink-0" />
          </button>

          <button
            type="button"
            onClick={handleOpenDeveloperApi}
            className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-[#F7F6F2] transition-colors text-left cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0">
                <img src={`${import.meta.env.BASE_URL}icons/developer-code.svg`} alt="Developer API" className="w-8 h-8 object-contain" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#111827]">Developer API</div>
                <div className="text-[11px] text-[#6B7280] truncate">
                  REST API keys, docs &amp; webhook integration
                </div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#9CA3AF] shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('appearance')}
            className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-[#F7F6F2] transition-colors text-left cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0">
                <img src={`${import.meta.env.BASE_URL}icons/palette.svg`} alt="Appearance" className="w-8 h-8 object-contain" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#111827]">Appearance</div>
                <div className="text-[11px] text-[#6B7280] truncate">
                  Ivory Mode (Crisp Light &amp; Drawer)
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-[11px] font-semibold text-[#14532D]">
                Ivory
              </span>
              <ChevronRight className="w-4 h-4 text-[#9CA3AF]" />
            </div>
          </button>

          <button
            type="button"
            onClick={handleOpenSupport}
            className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-[#F7F6F2] transition-colors text-left cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0">
                <img
                  src={`${import.meta.env.BASE_URL}icons/support-24-7.svg`}
                  alt="Support Tickets"
                  className="w-9 h-9 object-contain"
                />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#111827]">Support Tickets</div>
                <div className="text-[11px] text-[#6B7280] truncate">
                  Report order issues or chat with support
                </div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#9CA3AF] shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('refer')}
            className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-[#F7F6F2] transition-colors text-left cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0">
                <img src={`${import.meta.env.BASE_URL}icons/gift.svg`} alt="Refer & Earn" className="w-8 h-8 object-contain" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#111827]">Refer &amp; Earn</div>
                <div className="text-[11px] text-[#6B7280] truncate">
                  Invite friends, 10% lifetime commission &amp; reseller links
                </div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#9CA3AF] shrink-0" />
          </button>

          <button
            type="button"
            onClick={handleOpenTerms}
            className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-[#F7F6F2] transition-colors text-left cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#ECFDF5] border border-[#BBF7D0] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4 text-[#14532D]" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#111827]">Terms &amp; Conditions</div>
                <div className="text-[11px] text-[#6B7280] truncate">
                  Usage policies, refund rules &amp; warranties
                </div>
              </div>
            </div>
            <ExternalLink className="w-4 h-4 text-[#9CA3AF] shrink-0" />
          </button>
        </div>

        {/* Sign Out Button for Web Users */}
        {!isTelegramWebApp() && (
          <button
            type="button"
            onClick={handleWebLogout}
            className="w-full py-3 px-4 rounded-2xl bg-[#FFFFFF] hover:bg-rose-50 border border-rose-200 text-rose-600 font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-sm lg:col-span-12"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out of Account</span>
          </button>
        )}
        </div>

        {/* Modals */}
        <P2PTransferModal
          isOpen={isTransferModalOpen}
          onClose={() => setIsTransferModalOpen(false)}
        />
        {logoutModalNode}
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl lg:max-w-6xl mx-auto flex flex-col pt-2 pb-12">
      <div className="flex flex-col lg:grid lg:grid-cols-12 lg:gap-6 lg:items-start">
      {/* Left Column: Profile Overview Card */}
      <div className="p-4 mb-4 lg:mb-0 rounded-2xl bg-[#181820] border border-[#262630] relative overflow-hidden shadow-sm lg:col-span-5 lg:sticky lg:top-24">
        <div className="flex items-center gap-3.5">
          <div className="relative">
            <div className={`w-14 h-14 rounded-full flex items-center justify-center font-bold text-lg shadow-lg ring-2 ${
              isOffer
                ? 'bg-gradient-to-tr from-[#9D174D] to-[#F59E0B] text-[#FFF7ED] ring-[#4A1F38]'
                : 'bg-gradient-to-tr from-[#7c3aed] to-[#3b82f6] text-white ring-[#262630]'
            }`}>
              {user.avatarUrl ? (
                <img src={user.avatarUrl} alt={user.firstName} className="w-full h-full rounded-full object-cover" />
              ) : (
                user.firstName.substring(0, 2).toUpperCase()
              )}
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-[#22c55e] rounded-full border-2 border-[#121217]" />
          </div>

          <div className="flex flex-col flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-base text-white truncate">
                {user.firstName}
              </span>
              <BadgeCheck className="w-4 h-4 text-[#22c55e] shrink-0" />
            </div>
            <div className="flex items-center gap-2 mt-0.5 flex-wrap">
              {user.username ? (
                <span className="text-xs text-[#8b5cf6] font-mono">@{user.username}</span>
              ) : (
                <span className="text-xs text-[#71717a] font-sans">No username</span>
              )}
              {user.telegramId && (
                <button
                  type="button"
                  onClick={handleCopyId}
                  className="inline-flex items-center gap-1 text-[11px] font-mono bg-[#1f1f2a] hover:bg-[#262635] text-[#a1a1aa] hover:text-white border border-[#262630] px-2 py-0.5 rounded-lg transition-all active:scale-95 cursor-pointer"
                  title="Click to copy User ID"
                >
                  <span className="text-[#71717a]">ID:</span>
                  <span className="font-bold text-white tracking-wide">{user.telegramId}</span>
                  {copiedId ? (
                    <Check className="w-3 h-3 text-[#22c55e] ml-0.5" />
                  ) : (
                    <Copy className="w-3 h-3 text-[#71717a] ml-0.5" />
                  )}
                </button>
              )}
            </div>
            {user.email && (
              <div className="flex items-center gap-1 text-[11px] text-[#38bdf8] mt-0.5 truncate">
                <Mail className="w-3 h-3 shrink-0" />
                <span className="truncate">{user.email}</span>
              </div>
            )}
            <div className="flex items-center gap-2 text-[11px] text-[#a1a1aa] mt-1">
              <span>Member since {user.joinedDate}</span>
            </div>
          </div>

          {/* Right-side Hero Actions: Website Notification Icon + Copy User ID */}
          <div className="flex items-center gap-2 shrink-0">
            {!isTelegramWebApp() && isWebNotificationsEnabled && (
              <button
                type="button"
                onClick={openInbox}
                className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-[#1f1f2a] border border-[#262630] text-[#d4d4d8] hover:text-white hover:border-[#7c3aed]/60 active:scale-95 transition-all shadow-sm cursor-pointer"
                title={unreadCount > 0 ? `${unreadCount} unread notifications` : 'Notifications'}
                aria-label="Open notifications"
              >
                <img src={`${import.meta.env.BASE_URL}icons/bell.svg`} alt="Notifications" className="w-5 h-5 object-contain" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-rose-500 text-white text-[9px] font-extrabold flex items-center justify-center ring-2 ring-[#181820] animate-pulse">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>
            )}

            {/* Copy User ID button */}
            <button
              type="button"
              onClick={handleCopyId}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#1f1f2a] border border-[#262630] text-[#a1a1aa] hover:text-white hover:border-[#38384a] active:scale-95 transition-all shadow-sm shrink-0"
              title="Copy User ID"
            >
              {copiedId ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#22c55e]" />
                  <span className="text-[11px] font-bold text-[#22c55e]">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#71717a]" />
                  <span className="text-[11px] font-mono font-bold text-white">Copy ID</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-[#262630]">
          <div className="flex flex-col items-center p-2 rounded-xl bg-[#0b0b0e]/70 border border-[#262630]">
            <span className="text-[10px] text-[#a1a1aa] uppercase font-semibold">Total Deposited</span>
            <span className="text-xs font-mono font-bold text-white mt-0.5">
              {formatPrice(user.totalDeposited)}
            </span>
          </div>
          <div className="flex flex-col items-center p-2 rounded-xl bg-[#0b0b0e]/70 border border-[#262630]">
            <span className="text-[10px] text-[#a1a1aa] uppercase font-semibold">Total Saved</span>
            <span className="text-xs font-mono font-bold text-[#22c55e] mt-0.5">
              {formatPrice(user.totalSaved)}
            </span>
          </div>
          <div className="flex flex-col items-center p-2 rounded-xl bg-[#0b0b0e]/70 border border-[#262630]">
            <span className="text-[10px] text-[#a1a1aa] uppercase font-semibold">Sales Profit</span>
            <span className="text-xs font-mono font-bold text-[#8b5cf6] mt-0.5">
              {formatPrice(user.salesBalance)}
            </span>
          </div>
        </div>
      </div>

      {/* Right Column: P2P Transfer & Quick Action Cards */}
      <div className="flex flex-col lg:col-span-7">
      {/* P2P Balance Transfer Shortcut Card */}
      <div className="p-4 mb-4 rounded-2xl bg-[#181820] border border-[#262630]">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center">
              <Send className="w-4 h-4 text-purple-400" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-white">P2P Balance Transfer</h3>
              <p className="text-[10px] text-[#a1a1aa]">Send transferable funds to another user</p>
            </div>
          </div>

          <button
            onClick={() => setIsTransferModalOpen(true)}
            className="flex items-center gap-1 bg-[#7c3aed] hover:bg-[#6d28d9] text-white text-xs font-semibold px-3 py-1.5 rounded-xl shadow-sm transition-all active:scale-95"
          >
            <span>Transfer</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Transferable vs Promo breakdown mini bar */}
        <div className="p-2.5 rounded-xl bg-[#0b0b0e] border border-[#262630] flex items-center justify-between text-xs font-mono mt-3">
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] text-[#a1a1aa]">Transferable:</span>
            <span className="font-bold text-[#22c55e]">{formatPrice(transferableBalance)}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Lock className="w-3 h-3 text-[#f59e0b]" />
            <span className="text-[11px] text-[#f59e0b]">Locked: {formatPrice(user.promoBalance)}</span>
          </div>
        </div>
      </div>

      {/* Quick Action Cards Grid on Desktop */}
      <div className="flex flex-col lg:grid lg:grid-cols-2 lg:gap-3">
      {/* Account Settings & Security Card */}
      <div className="p-4 mb-4 lg:mb-0 rounded-2xl bg-[#181820] border border-[#262630] flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0">
            <img src={`${import.meta.env.BASE_URL}icons/settings-gear.svg`} alt="Settings" className="w-8 h-8 object-contain" />
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-bold text-white">Settings &amp; Security</span>
            <span className="text-[10px] text-[#a1a1aa]">
              {isTelegramWebApp()
                ? 'Merge with website, security & preferences'
                : 'Password, Telegram connection & security'}
            </span>
          </div>
        </div>

        <button
          onClick={() => setActiveTab('settings')}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#7c3aed] hover:bg-[#6d28d9] text-xs font-semibold text-white shadow-sm transition-all active:scale-95 cursor-pointer"
        >
          <span>Manage</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Support Tickets Card */}
      <div className="p-4 mb-4 lg:mb-0 rounded-2xl bg-[#181820] border border-[#262630] flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0">
            <img
              src={`${import.meta.env.BASE_URL}icons/support-24-7.svg`}
              alt="Support Tickets"
              className="w-9 h-9 object-contain"
            />
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-bold text-white">Support Tickets</span>
            <span className="text-[10px] text-[#a1a1aa]">
              Report order issues or chat with support
            </span>
          </div>
        </div>

        <button
          onClick={() => {
            try {
              sessionStorage.setItem('krish_open_support_tab', '1');
            } catch {}
            window.dispatchEvent(new Event('krish_open_support'));
            setActiveTab('settings');
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#7c3aed] hover:bg-[#6d28d9] text-xs font-semibold text-white shadow-sm transition-all active:scale-95 cursor-pointer"
        >
          <span>Open</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Theme Preference Setting Card */}
      <div className={`p-4 mb-4 lg:mb-0 rounded-2xl border flex items-center justify-between shadow-sm ${
        isOffer ? 'bg-[#26111E] border-[#4A1F38]' : 'bg-[#181820] border-[#262630]'
      }`}>
        <div className="flex items-center gap-3">
          <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${
            isOffer
              ? 'bg-[#F59E0B]/15 border-[#F59E0B]/30'
              : 'bg-[#7c3aed]/15 border-[#7c3aed]/30'
          }`}>
            {theme === 'offer' ? (
              <Gift className="w-4 h-4 text-[#FBBF24]" />
            ) : theme === 'dark' ? (
              <Moon className="w-4 h-4 text-[#8b5cf6]" />
            ) : (
              <Sun className="w-4 h-4 text-[#f59e0b]" />
            )}
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-bold text-white">Interface Theme</span>
            <span className={`text-[10px] ${isOffer ? 'text-[#D6B4C8]' : 'text-[#a1a1aa]'}`}>
              {theme === 'offer'
                ? 'Gift Edition (Offer Theme)'
                : theme === 'dark'
                ? 'Dark Mode (OLED Optimized)'
                : 'Light Mode (Clean & Bright)'}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setActiveTab('appearance')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold text-white transition-all active:scale-95 cursor-pointer ${
            isOffer
              ? 'bg-[#331628] border-[#4A1F38] hover:border-[#F59E0B]/50 hover:bg-[#421D32]'
              : 'bg-[#1f1f2a] border-[#262630] hover:border-[#7c3aed]/50'
          }`}
        >
          <span>Appearance</span>
          <ArrowRight className={`w-3.5 h-3.5 ${isOffer ? 'text-[#FBBF24]' : 'text-[#a78bfa]'}`} />
        </button>
      </div>

      {/* Official Terms & Usage Policies Card */}
      <div className="p-4 mb-4 lg:mb-0 rounded-2xl bg-[#181820] border border-[#262630] flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0">
            <img
              src={`${import.meta.env.BASE_URL}icons/terms.svg`}
              alt="Terms & Conditions"
              className="w-9 h-9 object-contain"
            />
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-bold text-white">Terms & Conditions</span>
            <span className="text-[10px] text-[#a1a1aa]">
              Usage policies, refund rules & warranties
            </span>
          </div>
        </div>

        <button
          onClick={handleOpenTerms}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1f1f2a] border border-[#262630] text-xs font-semibold text-[#a78bfa] hover:border-[#7c3aed]/50 transition-all active:scale-95 cursor-pointer"
        >
          <span>View</span>
          <ExternalLink className="w-3 h-3" />
        </button>
      </div>

      {/* Refer & Earn Card */}
      <div className="p-4 mb-4 lg:mb-0 rounded-2xl bg-[#181820] border border-[#262630] flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0">
            <img src={`${import.meta.env.BASE_URL}icons/gift.svg`} alt="Refer & Earn" className="w-8 h-8 object-contain" />
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-bold text-white">Refer &amp; Earn</span>
            <span className="text-[10px] text-[#a1a1aa]">
              Invite friends (10% lifetime) &amp; reseller links
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setActiveTab('refer')}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1f1f2a] border border-[#262630] text-xs font-semibold text-[#22c55e] hover:border-emerald-500/40 transition-all active:scale-95 cursor-pointer"
        >
          <span>Open</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
      </div>
      </div>
      </div>

      {/* Sign Out Button for Web Users */}
      {!isTelegramWebApp() && (
        <button
          onClick={handleWebLogout}
          className="mt-3 w-full py-3 px-4 rounded-2xl bg-red-500/10 hover:bg-red-500/20 active:scale-[0.98] border border-red-500/30 text-red-400 font-semibold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out of Account</span>
        </button>
      )}

      {/* Modals */}
      <P2PTransferModal
        isOpen={isTransferModalOpen}
        onClose={() => setIsTransferModalOpen(false)}
      />
      {logoutModalNode}
    </div>
  );
};
