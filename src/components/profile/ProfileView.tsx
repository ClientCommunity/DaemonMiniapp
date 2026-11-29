import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { P2PTransferModal } from './P2PTransferModal';
import { ResellerEngine } from '../reseller/ResellerEngine';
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
  Settings,
  Bell,
  LifeBuoy,
} from 'lucide-react';
import { isTelegramWebApp, setWebUserToken } from '../../api/client';
import { useWebsiteNotifications } from '../../context/WebsiteNotificationsContext';

export const ProfileView: React.FC = () => {
  const { user, transferableBalance, formatPrice, addToast, theme, toggleTheme, setActiveTab } = useApp();
  const {
    isEnabled: isWebNotificationsEnabled,
    unreadCount,
    openInbox,
  } = useWebsiteNotifications();

  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [copiedId, setCopiedId] = useState(false);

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
    setWebUserToken(null);
    window.location.reload();
  };

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col pt-2 pb-12">
      {/* Profile Overview Card */}
      <div className="p-4 mb-4 rounded-2xl bg-[#181820] border border-[#262630] relative overflow-hidden shadow-sm">
        <div className="flex items-center gap-3.5">
          <div className="relative">
            <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-[#7c3aed] to-[#3b82f6] flex items-center justify-center font-bold text-lg text-white shadow-lg ring-2 ring-[#262630]">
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
                <Bell className="w-4 h-4" />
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

      {/* Account Settings & Security Card */}
      <div className="p-4 mb-4 rounded-2xl bg-[#181820] border border-[#262630] flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#7c3aed]/15 border border-[#7c3aed]/30 flex items-center justify-center shrink-0">
            <Settings className="w-4 h-4 text-[#a78bfa]" />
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
      <div className="p-4 mb-4 rounded-2xl bg-[#181820] border border-[#262630] flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#7c3aed]/15 border border-[#7c3aed]/30 flex items-center justify-center shrink-0">
            <LifeBuoy className="w-4 h-4 text-[#a78bfa]" />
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
      <div className="p-4 mb-4 rounded-2xl bg-[#181820] border border-[#262630] flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#7c3aed]/15 border border-[#7c3aed]/30 flex items-center justify-center shrink-0">
            {theme === 'dark' ? (
              <Moon className="w-4 h-4 text-[#8b5cf6]" />
            ) : (
              <Sun className="w-4 h-4 text-[#f59e0b]" />
            )}
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-bold text-white">Interface Theme</span>
            <span className="text-[10px] text-[#a1a1aa]">
              {theme === 'dark' ? 'Dark Mode (OLED Optimized)' : 'Light Mode (Clean & Bright)'}
            </span>
          </div>
        </div>

        <button
          onClick={toggleTheme}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1f1f2a] border border-[#262630] text-xs font-semibold text-white hover:border-[#7c3aed]/50 transition-all active:scale-95 cursor-pointer"
        >
          {theme === 'dark' ? (
            <>
              <Sun className="w-3.5 h-3.5 text-[#f59e0b]" />
              <span>Light Mode</span>
            </>
          ) : (
            <>
              <Moon className="w-3.5 h-3.5 text-[#8b5cf6]" />
              <span>Dark Mode</span>
            </>
          )}
        </button>
      </div>

      {/* Official Terms & Usage Policies Card */}
      <div className="p-4 mb-4 rounded-2xl bg-[#181820] border border-[#262630] flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#7c3aed]/15 border border-[#7c3aed]/30 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4 h-4 text-[#a78bfa]" />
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

      {/* Embedded Reseller Custom Margin Engine */}
      <ResellerEngine />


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
    </div>
  );
};
