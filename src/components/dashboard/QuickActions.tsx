import React from 'react';
import { useApp } from '../../context/AppContext';
import { hapticFeedback } from '../../utils/haptics';
import {
  IvoryAccountsIcon,
  IvoryBuyOtpIcon,
  IvoryDepositIcon,
  IvorySmmBoostIcon,
} from '../common/IvoryIcons';

export const QuickActions: React.FC = () => {
  const { setActiveTab, setSelectedServer, theme } = useApp();
  const isIvory = theme === 'ivory';

  const handleAction = (tab: 'deposit' | 'store', serverId?: 1 | 2 | 3 | 4 | 5) => {
    hapticFeedback.light();
    if (tab === 'store' && serverId) {
      try {
        sessionStorage.setItem('krish_store_open_server', '1');
      } catch {}
    }
    setActiveTab(tab);
    if (serverId) {
      setSelectedServer(serverId);
    }
  };

  const actions = [
    {
      label: 'Add Cash',
      sub: 'Crypto & UPI',
      icon: IvoryDepositIcon,
      onClick: () => handleAction('deposit'),
    },
    {
      label: 'Buy OTP',
      sub: 'Fast Numbers',
      icon: IvoryBuyOtpIcon,
      onClick: () => handleAction('store', 3),
    },
    {
      label: 'Accounts',
      sub: 'Sessions & 2FA',
      icon: IvoryAccountsIcon,
      onClick: () => handleAction('store', 2),
    },
    {
      label: 'SMM Boost',
      sub: 'Growth Tools',
      icon: IvorySmmBoostIcon,
      onClick: () => handleAction('store', 5),
    },
  ];

  if (isIvory) {
    const ivoryServices = [
      {
        label: 'Buy OTP',
        icon: IvoryBuyOtpIcon,
        onClick: () => handleAction('store', 3),
      },
      {
        label: 'Accounts',
        icon: IvoryAccountsIcon,
        onClick: () => handleAction('store', 2),
      },
      {
        label: 'SMM Boost',
        icon: IvorySmmBoostIcon,
        onClick: () => handleAction('store', 5),
      },
    ];

    return (
      <div className="my-3 space-y-2.5">
        <h3 className="text-sm font-extrabold text-[#111827] tracking-tight">Services</h3>
        <div className="grid grid-cols-3 gap-2.5">
          {ivoryServices.map((svc) => {
            const IconSvg = svc.icon;
            return (
              <button
                key={svc.label}
                type="button"
                onClick={svc.onClick}
                className="flex flex-col items-center justify-center gap-2 py-3.5 px-2 rounded-2xl bg-[#FFFFFF] border border-[#E8E6E0] hover:border-[#14532D]/35 shadow-sm active:scale-[0.98] transition-all cursor-pointer"
              >
                <IconSvg className="w-11 h-11" />
                <span className="text-xs font-bold text-[#111827] tracking-tight">{svc.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="web-quick-actions grid grid-cols-2 sm:grid-cols-4 gap-2.5 my-2.5">
      {actions.map((action, idx) => {
        const Icon = action.icon;
        return (
          <button
            key={idx}
            type="button"
            onClick={action.onClick}
            className="btn-25d-secondary flex flex-col items-center p-2.5 rounded-xl group cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
          >
            <div className="w-10 h-10 flex items-center justify-center mb-1.5 transition-transform group-hover:scale-105">
              <Icon className="w-10 h-10" />
            </div>
            <span className="text-[12px] sm:text-[13px] font-semibold text-center tracking-tight leading-snug w-full">
              {action.label}
            </span>
            <span className="text-[11px] sm:text-[12px] text-[#a1a1aa] text-center leading-tight truncate w-full">
              {action.sub}
            </span>
          </button>
        );
      })}
    </div>
  );
};
