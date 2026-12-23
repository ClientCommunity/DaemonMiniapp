import React from 'react';
import { Menu, RefreshCw } from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import { useApp } from '../../context/AppContext';
import { ADMIN_TABS } from './AdminNav';

export interface AdminHeaderProps {
  onOpenDrawer: () => void;
  urgentCount?: number;
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({ onOpenDrawer, urgentCount = 0 }) => {
  const { activeAdminTab } = useAdmin();
  const { backendConnected, isCheckingBackend, recheckConnection } = useApp();

  const currentTab = ADMIN_TABS.find((t) => t.id === activeAdminTab);

  return (
    <header className="sticky top-0 z-40 w-full bg-[#121217]/95 backdrop-blur-md border-b border-[#262630] pt-[max(8px,env(safe-area-inset-top))] pb-2 px-2.5 sm:px-4 shadow-lg">
      <div className="flex items-center justify-between gap-2 max-w-5xl mx-auto min-h-[44px]">
        {/* Left: Hamburger Menu Button + Active Tab Title */}
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onOpenDrawer}
            aria-label={
              urgentCount > 0
                ? `Open admin navigation menu (${urgentCount} urgent items)`
                : 'Open admin navigation menu'
            }
            className="relative min-h-[44px] min-w-[44px] rounded-xl bg-[#181820] hover:bg-[#22222d] border border-[#262630] flex items-center justify-center text-white transition-all active:scale-95 cursor-pointer shrink-0"
          >
            <Menu className="w-5 h-5" strokeWidth={1.75} />
            {urgentCount > 0 && (
              <span
                aria-hidden="true"
                className="absolute top-2 right-2 w-2.5 h-2.5 rounded-full bg-[#f59e0b] ring-2 ring-[#181820] animate-pulse"
              />
            )}
          </button>

          <div className="flex items-center gap-2 min-w-0">
            <img
              src="/icons/security-shield.svg"
              alt=""
              aria-hidden="true"
              className="w-6 h-6 shrink-0 hidden sm:block"
            />
            <div className="flex flex-col min-w-0">
              <h1 className="text-sm font-bold text-white tracking-tight truncate leading-tight">
                {currentTab?.label || 'Admin Dashboard'}
              </h1>
              <span className="text-[10px] text-[#71717a] leading-tight truncate">
                Deamon Admin
              </span>
            </div>
          </div>
        </div>

        {/* Right: Compact Connection Status Pill / Recheck */}
        <button
          type="button"
          onClick={() => recheckConnection(true)}
          disabled={isCheckingBackend}
          className={`min-h-[40px] flex items-center gap-1.5 px-3 rounded-xl text-[11px] font-semibold border transition-all active:scale-95 cursor-pointer shrink-0 disabled:opacity-60 ${
            backendConnected === true
              ? 'bg-[#10b981]/10 text-[#10b981] border-[#10b981]/30 hover:bg-[#10b981]/20'
              : backendConnected === false
              ? 'bg-[#ef4444]/10 text-[#ef4444] border-[#ef4444]/30 hover:bg-[#ef4444]/20'
              : 'bg-[#f59e0b]/10 text-[#f59e0b] border-[#f59e0b]/30'
          }`}
          title="Click to re-verify backend connectivity"
        >
          <span
            className={`w-2 h-2 rounded-full shrink-0 ${
              backendConnected === true
                ? 'bg-[#10b981] animate-pulse shadow-[0_0_6px_#10b981]'
                : backendConnected === false
                ? 'bg-[#ef4444]'
                : 'bg-[#f59e0b] animate-ping'
            }`}
          />
          <span className="tracking-tight">
            {isCheckingBackend
              ? 'Checking'
              : backendConnected === true
              ? 'Live'
              : 'Offline'}
          </span>
          {isCheckingBackend && (
            <RefreshCw className="w-3 h-3 animate-spin" strokeWidth={1.75} />
          )}
        </button>
      </div>
    </header>
  );
};
