import React from 'react';
import { DualBalanceCard } from './DualBalanceCard';
import { QuickActions } from './QuickActions';
import { ActiveNumbersSection } from '../common/ActiveNumbersSection';
import { RecentActivity } from './RecentActivity';
import { PinnedDealsSection } from './PinnedDealsSection';

interface DashboardViewProps {
  onOpenTransferModal: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onOpenTransferModal }) => {
  return (
    <div className="w-full flex flex-col pt-3 pb-6">
      {/* Desktop: ATM Card + Quick Actions on Left, Deals/Active/Activity on Right (container-query driven) */}
      <div className="web-dashboard-grid">
        {/* Left Column: ATM Card + Quick Actions */}
        <div className="web-dashboard-left flex flex-col">
          <DualBalanceCard onOpenTransferModal={onOpenTransferModal} />
          <QuickActions />
        </div>

        {/* Right Column: Active Numbers, Pinned Deals & Recent Activity */}
        <div className="web-dashboard-right flex flex-col min-w-0">
          <ActiveNumbersSection />
          <PinnedDealsSection />
          <RecentActivity />
        </div>
      </div>
    </div>
  );
};
