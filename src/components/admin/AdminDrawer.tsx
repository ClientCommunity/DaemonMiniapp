import React, { useEffect } from 'react';
import { X, ShoppingBag, LogOut, RefreshCw, Copy, ChevronRight, AlertCircle } from 'lucide-react';
import { AdminTab, useAdmin } from '../../context/AdminContext';
import { useApp } from '../../context/AppContext';
import { ADMIN_TABS } from './AdminNav';
import { useAdminBackButton, triggerAdminHaptic } from './useAdminBackButton';

export interface AdminDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  badges?: Partial<Record<AdminTab, number>>;
}

export const AdminDrawer: React.FC<AdminDrawerProps> = ({ isOpen, onClose, badges }) => {
  const { activeAdminTab, setActiveAdminTab, enterUserMode, logoutAdmin } = useAdmin();
  const {
    user,
    backendConnected,
    isCheckingBackend,
    recheckConnection,
    addToast,
  } = useApp();

  useAdminBackButton(isOpen, onClose);

  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const handleSelectTab = (tab: AdminTab) => {
    triggerAdminHaptic('light');
    setActiveAdminTab(tab);
    onClose();
  };

  const adminId = user?.telegramId ? String(user.telegramId) : null;

  const handleCopyId = () => {
    if (!adminId) return;
    navigator.clipboard?.writeText(adminId);
    addToast(`Admin ID ${adminId} copied!`, 'info', 'Copied');
  };

  const handleSwitchStorefront = () => {
    onClose();
    enterUserMode();
  };

  const handleExitAdmin = () => {
    onClose();
    logoutAdmin();
  };

  const formatBadge = (count?: number): string | null => {
    if (!count || count <= 0) return null;
    return count > 99 ? '99+' : String(count);
  };

  return (
    <div
      className={`fixed inset-0 z-[60] transition-opacity duration-200 ${
        isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
      aria-hidden={!isOpen}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-[#0b0b0e]/75 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Slide-over Panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Admin Navigation Menu"
        className={`relative h-full w-[min(300px,84vw)] bg-[#121217] border-r border-[#262630] shadow-2xl flex flex-col transition-transform duration-200 ease-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Drawer Header */}
        <div className="pt-[max(14px,env(safe-area-inset-top))] pb-3 px-4 border-b border-[#262630] bg-[#181820]/60">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-[#7c3aed]/15 border border-[#7c3aed]/35 flex items-center justify-center shrink-0 overflow-hidden shadow-[0_0_15px_rgba(124,58,237,0.2)]">
                <img
                  src="/icons/security-shield.svg"
                  alt="Deamon Admin"
                  className="w-7 h-7 object-contain"
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-bold text-white tracking-tight truncate">
                    Deamon Admin
                  </span>
                  <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded-full bg-[#7c3aed]/20 text-[#a78bfa] border border-[#7c3aed]/30 shrink-0">
                    RBAC
                  </span>
                </div>
                <span className="text-[11px] font-mono text-[#a78bfa] truncate block">
                  @{user?.username || 'admin'}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="min-h-[44px] min-w-[44px] -mr-2 rounded-xl flex items-center justify-center text-[#a1a1aa] hover:text-white hover:bg-[#22222d] transition-colors cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" strokeWidth={1.75} />
            </button>
          </div>

          {/* Copyable Admin ID */}
          <button
            type="button"
            onClick={handleCopyId}
            disabled={!adminId}
            className="mt-2.5 w-full min-h-[40px] flex items-center justify-between gap-2 px-3 rounded-xl bg-[#121217] border border-[#262630] hover:border-[#3b3b4a] text-left transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            title={adminId ? 'Click to copy Admin ID' : 'Admin ID unavailable'}
          >
            <span className="font-mono text-[11px] text-[#a1a1aa] truncate">
              ID:{' '}
              <span className="text-white font-semibold">
                {adminId || 'Unavailable'}
              </span>
            </span>
            {adminId && (
              <Copy className="w-3.5 h-3.5 text-[#71717a] shrink-0" strokeWidth={1.75} />
            )}
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
          <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-[#71717a]">
            Admin Sections
          </p>
          {ADMIN_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeAdminTab === tab.id;
            const badgeText = formatBadge(badges?.[tab.id]);

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSelectTab(tab.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full min-h-[46px] flex items-center gap-3 px-3 rounded-xl text-sm font-medium transition-all active:scale-[0.99] cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-[#7c3aed] to-[#6366f1] text-white shadow-[0_0_12px_rgba(124,58,237,0.3)] border border-[#a78bfa]/40 font-semibold'
                    : 'text-[#a1a1aa] hover:text-white hover:bg-[#181820] border border-transparent'
                }`}
              >
                <Icon
                  className={`w-[18px] h-[18px] shrink-0 ${
                    isActive ? 'text-white' : 'text-[#71717a]'
                  }`}
                  strokeWidth={1.75}
                />
                <span className="flex-1 text-left truncate">{tab.label}</span>
                {badgeText ? (
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                      isActive
                        ? 'bg-black/30 text-white'
                        : 'bg-[#f59e0b]/20 text-[#f59e0b] border border-[#f59e0b]/30'
                    }`}
                  >
                    {badgeText}
                  </span>
                ) : isActive ? (
                  <ChevronRight className="w-4 h-4 text-white/80 shrink-0" strokeWidth={1.75} />
                ) : null}
              </button>
            );
          })}
        </nav>

        {/* Footer: Quick Urgent Jump, Backend Status, Workspace Switch, Exit */}
        <div className="p-3 pb-[max(14px,env(safe-area-inset-bottom))] border-t border-[#262630] bg-[#181820]/50 space-y-2">
          {(badges?.payments ?? 0) > 0 && activeAdminTab !== 'payments' && (
            <button
              type="button"
              onClick={() => handleSelectTab('payments')}
              className="w-full min-h-[42px] flex items-center justify-between gap-2 px-3 rounded-xl text-xs font-semibold bg-[#f59e0b]/15 hover:bg-[#f59e0b]/25 text-[#f59e0b] border border-[#f59e0b]/35 transition-all active:scale-[0.99] cursor-pointer"
            >
              <span className="flex items-center gap-2 truncate">
                <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                <span className="truncate">Review Pending Payments</span>
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#f59e0b]/25 text-[#fef3c7] shrink-0">
                {formatBadge(badges?.payments)}
              </span>
            </button>
          )}
          <button
            type="button"
            onClick={() => recheckConnection(true)}
            disabled={isCheckingBackend}
            className={`w-full min-h-[44px] flex items-center justify-between gap-2 px-3 rounded-xl text-xs font-semibold border transition-all active:scale-[0.99] cursor-pointer disabled:opacity-60 ${
              backendConnected === true
                ? 'bg-[#10b981]/10 text-[#10b981] border-[#10b981]/30 hover:bg-[#10b981]/15'
                : backendConnected === false
                ? 'bg-[#ef4444]/10 text-[#ef4444] border-[#ef4444]/30 hover:bg-[#ef4444]/15'
                : 'bg-[#f59e0b]/10 text-[#f59e0b] border-[#f59e0b]/30'
            }`}
          >
            <span className="flex items-center gap-2">
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  backendConnected === true
                    ? 'bg-[#10b981] animate-pulse'
                    : backendConnected === false
                    ? 'bg-[#ef4444]'
                    : 'bg-[#f59e0b] animate-ping'
                }`}
              />
              <span>
                {isCheckingBackend
                  ? 'Checking API...'
                  : backendConnected === true
                  ? 'Backend Connected'
                  : 'Backend Offline'}
              </span>
            </span>
            <RefreshCw
              className={`w-3.5 h-3.5 shrink-0 ${isCheckingBackend ? 'animate-spin' : ''}`}
              strokeWidth={1.75}
            />
          </button>

          <button
            type="button"
            onClick={handleSwitchStorefront}
            className="w-full min-h-[44px] flex items-center justify-center gap-2 bg-[#22c55e]/15 hover:bg-[#22c55e]/25 active:scale-[0.99] text-[#22c55e] border border-[#22c55e]/30 px-3 rounded-xl text-xs font-semibold transition-all cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            <span>Storefront (Test Mode)</span>
          </button>

          <button
            type="button"
            onClick={handleExitAdmin}
            className="w-full min-h-[44px] flex items-center justify-center gap-2 bg-[#121217] hover:bg-[#ef4444]/15 active:scale-[0.99] text-[#a1a1aa] hover:text-[#ef4444] border border-[#262630] hover:border-[#ef4444]/40 px-3 rounded-xl text-xs font-semibold transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            <span>Exit Admin Session</span>
          </button>
        </div>
      </aside>
    </div>
  );
};
