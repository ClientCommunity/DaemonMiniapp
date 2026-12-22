import React, { Suspense, useState } from 'react';
import { useAdmin } from '../../context/AdminContext';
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
  const { activeAdminTab } = useAdmin();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  return (
    <div className="min-h-screen w-full bg-[#0b0b0e] text-white flex flex-col font-sans selection:bg-[#7c3aed]/30 selection:text-white">
      {/* Compact Sticky Top Bar with Hamburger Menu */}
      <AdminHeader onOpenDrawer={() => setIsDrawerOpen(true)} />

      {/* 7-Tab Slide-Over Navigation Drawer */}
      <AdminDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
      />

      {/* Main Tab Content Viewport */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-3 sm:px-4 pt-3 sm:pt-5 pb-[max(24px,env(safe-area-inset-bottom))]">
        <Suspense fallback={<AdminTabSkeleton />}>
          {activeAdminTab === 'overview' && <OverviewTab />}
          {activeAdminTab === 'servers' && <ServerManagementTab />}
          {activeAdminTab === 'payments' && <PaymentsHubTab />}
          {activeAdminTab === 'users' && <UserManagementTab />}
          {activeAdminTab === 'broadcasts' && <WebsiteBroadcastsTab />}
          {activeAdminTab === 'marketing' && <MarketingSettingsTab />}
          {activeAdminTab === 'tickets' && <SupportTicketsTab />}
        </Suspense>
      </main>
    </div>
  );
};

export default AdminDashboard;
