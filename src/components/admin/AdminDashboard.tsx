import React, { Suspense, useEffect, useState } from 'react';
import { AdminTab, useAdmin } from '../../context/AdminContext';
import { AdminHeader } from './AdminHeader';
import { AdminDrawer } from './AdminDrawer';

// Code-split admin tabs to ensure fast initial page load and tiny customer bundles
const OverviewTab = React.lazy(() =>
  import('./tabs/OverviewTab').then((m) => ({ default: m.OverviewTab }))
);
const ServerManagementTab = React.lazy(() =>
  import('./tabs/ServerManagementTab').then((m) => ({ default: m.ServerManagementTab }))
);
const PaymentsHubTab = React.lazy(() =>
  import('./tabs/PaymentsHubTab').then((m) => ({ default: m.PaymentsHubTab }))
);
const UserManagementTab = React.lazy(() =>
  import('./tabs/UserManagementTab').then((m) => ({ default: m.UserManagementTab }))
);
const WebsiteBroadcastsTab = React.lazy(() =>
  import('./tabs/WebsiteBroadcastsTab').then((m) => ({ default: m.WebsiteBroadcastsTab }))
);
const MarketingSettingsTab = React.lazy(() =>
  import('./tabs/MarketingSettingsTab').then((m) => ({ default: m.MarketingSettingsTab }))
);
const SupportTicketsTab = React.lazy(() =>
  import('./tabs/SupportTicketsTab').then((m) => ({ default: m.SupportTicketsTab }))
);

const AdminTabSkeleton: React.FC = () => (
  <div className="w-full space-y-4 animate-pulse pt-2">
    <div className="h-12 bg-[#181820] border border-[#262630] rounded-2xl w-full" />
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      <div className="h-24 bg-[#181820] border border-[#262630] rounded-2xl" />
      <div className="h-24 bg-[#181820] border border-[#262630] rounded-2xl" />
      <div className="h-24 bg-[#181820] border border-[#262630] rounded-2xl" />
      <div className="h-24 bg-[#181820] border border-[#262630] rounded-2xl" />
    </div>
    <div className="h-64 bg-[#181820] border border-[#262630] rounded-2xl w-full" />
  </div>
);

export const AdminDashboard: React.FC = () => {
  const { activeAdminTab, urgentBadges, refreshUrgentBadges } = useAdmin();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [visitedTabs, setVisitedTabs] = useState<Set<AdminTab>>(
    () => new Set<AdminTab>([activeAdminTab])
  );

  // Track visited tabs so they stay mounted (preserves search/filter/scroll state)
  // and scroll to top so deep-links/tab switches always start cleanly in view
  useEffect(() => {
    setVisitedTabs((prev) => {
      if (prev.has(activeAdminTab)) return prev;
      const next = new Set(prev);
      next.add(activeAdminTab);
      return next;
    });
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [activeAdminTab]);

  // Fetch lightweight pending-deposit & open-ticket alert badges once on dashboard mount
  useEffect(() => {
    void refreshUrgentBadges();
  }, [refreshUrgentBadges]);

  const urgentCount = (urgentBadges.payments ?? 0) + (urgentBadges.tickets ?? 0);

  return (
    <div className="min-h-screen w-full bg-[#0b0b0e] text-white flex flex-col font-sans selection:bg-[#7c3aed]/30 selection:text-white">
      {/* Compact Sticky Top Bar with Hamburger Menu & Urgent Alert Dot */}
      <AdminHeader
        onOpenDrawer={() => setIsDrawerOpen(true)}
        urgentCount={urgentCount}
      />

      {/* 7-Tab Slide-Over Navigation Drawer */}
      <AdminDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        badges={urgentBadges}
      />

      {/* Main Tab Content Viewport (keeps visited tabs mounted via hidden) */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-3 sm:px-4 pt-3 sm:pt-5 pb-[max(24px,env(safe-area-inset-bottom))]">
        <Suspense fallback={<AdminTabSkeleton />}>
          {visitedTabs.has('overview') && (
            <div className={activeAdminTab === 'overview' ? '' : 'hidden'}>
              <OverviewTab />
            </div>
          )}
          {visitedTabs.has('servers') && (
            <div className={activeAdminTab === 'servers' ? '' : 'hidden'}>
              <ServerManagementTab />
            </div>
          )}
          {visitedTabs.has('payments') && (
            <div className={activeAdminTab === 'payments' ? '' : 'hidden'}>
              <PaymentsHubTab />
            </div>
          )}
          {visitedTabs.has('users') && (
            <div className={activeAdminTab === 'users' ? '' : 'hidden'}>
              <UserManagementTab />
            </div>
          )}
          {visitedTabs.has('broadcasts') && (
            <div className={activeAdminTab === 'broadcasts' ? '' : 'hidden'}>
              <WebsiteBroadcastsTab />
            </div>
          )}
          {visitedTabs.has('marketing') && (
            <div className={activeAdminTab === 'marketing' ? '' : 'hidden'}>
              <MarketingSettingsTab />
            </div>
          )}
          {visitedTabs.has('tickets') && (
            <div className={activeAdminTab === 'tickets' ? '' : 'hidden'}>
              <SupportTicketsTab />
            </div>
          )}
        </Suspense>
      </main>
    </div>
  );
};

export default AdminDashboard;
