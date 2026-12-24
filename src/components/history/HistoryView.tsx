import React, { useCallback, useEffect, useState } from 'react';
import { useDashboardSection } from '../common/DashboardPage';
import { useApp } from '../../context/AppContext';
import { OrderCategory, HistoryItem } from '../../types';
import { historyApi, orderApi } from '../../api/endpoints';
import { adaptHistoryItem } from '../../api/adapters';
import {
  Search,
  ShoppingBag,
  ShoppingCart,
  CreditCard,
  Zap,
  Smartphone,
  Rocket,
  Wallet,
  Send,
  ChevronRight,
  Radio,
  Clock,
  ArrowDownLeft,
  Code,
  Loader2,
  User,
} from 'lucide-react';
import { PlatformIcon } from '../common/PlatformIcon';
import {
  IvoryBuyOtpIcon,
  IvoryAccountsIcon,
  IvorySmmBoostIcon,
  IvoryDepositIcon,
  IvoryTransferIcon,
} from '../common/IvoryIcons';
import { ReceiptDrawer } from './ReceiptDrawer';
import { ActiveNumbersSection } from '../common/ActiveNumbersSection';
import { hapticFeedback } from '../../utils/haptics';

export const HistoryView: React.FC = () => {
  const { history, activeNumbers, formatPrice, openReceiptDrawer, setActiveTab, theme } = useApp();
  const isIvory = theme === 'ivory';

  const [historySection, setHistorySection] = useState<'active' | 'past'>(() => {
    try {
      if (sessionStorage.getItem('krish_open_active_history') === '1') {
        sessionStorage.removeItem('krish_open_active_history');
        return 'active';
      }
      if (sessionStorage.getItem('krish_open_api_history') === '1') {
        return 'past';
      }
    } catch {}
    return activeNumbers.length > 0 ? 'active' : 'past';
  });
  const [historyScope, setHistoryScope] = useState<'personal' | 'api'>(() => {
    try {
      if (sessionStorage.getItem('krish_open_api_history') === '1') {
        sessionStorage.removeItem('krish_open_api_history');
        return 'api';
      }
    } catch {}
    return 'personal';
  });
  useDashboardSection(historySection === 'active' ? 'active' : historyScope);
  const [apiHistory, setApiHistory] = useState<HistoryItem[]>([]);
  const [isLoadingApiHistory, setIsLoadingApiHistory] = useState(false);
  const [activeCategory, setActiveCategory] = useState<OrderCategory | 'all'>('all');
  const [search, setSearch] = useState('');
  const [isTrackingOrder, setIsTrackingOrder] = useState(false);
  const [trackError, setTrackError] = useState<string | null>(null);

  const handleTrackByOrderId = async (rawRef?: string) => {
    const ref = (rawRef ?? search).trim();
    if (!ref) return;
    setIsTrackingOrder(true);
    setTrackError(null);
    try {
      const res = await orderApi.trackOrder(ref);
      if (res?.success && res.order) {
        const o = res.order;
        const serverStr = String(o.server || '');
        const isSmm = serverStr.includes('5') || String(o.order_ref || o.id).toUpperCase().startsWith('SMM_');
        const isVirtual = ['3', '4', '6', '7'].some((s) => serverStr.includes(s));
        const rawStatus = String(o.status || (o.refunded ? 'refunded' : o.otp ? 'success' : 'waiting')).toLowerCase();
        const status: HistoryItem['status'] =
          o.refunded || rawStatus === 'refunded'
            ? 'refunded'
            : rawStatus === 'cancelled' || rawStatus === 'canceled'
            ? 'cancelled'
            : rawStatus === 'failed'
            ? 'failed'
            : rawStatus === 'waiting' || rawStatus === 'pending'
            ? 'waiting'
            : rawStatus === 'in_progress'
            ? 'in_progress'
            : 'success';

        const mapped: HistoryItem = {
          id: String(o.order_ref || o.id || ref),
          category: isSmm ? 'smm_order' : isVirtual ? 'otp_activation' : 'account_purchase',
          title: String(o.service_name || o.country || `Order ${o.order_ref || o.id}`),
          subtitle: `${serverStr ? `Server ${serverStr.replace(/server\s*/i, '')}` : 'Order'}${o.phone ? ` • ${o.phone}` : ''}`,
          date: String(o.date || o.created_at || ''),
          amountInr: -Math.abs(Number(o.price || 0)),
          status,
          server: serverStr ? (serverStr.toLowerCase().startsWith('server') ? serverStr : `Server ${serverStr}`) : undefined,
          phone: o.phone ? String(o.phone) : undefined,
          otpCode: o.otp ? String(o.otp) : undefined,
          twoFa: o.twofa ? String(o.twofa) : undefined,
          sessionDownloadUrl: o.download_url ? String(o.download_url) : undefined,
          source: o.source === 'api' ? 'api' : undefined,
        };
        openReceiptDrawer(mapped);
      } else {
        setTrackError(res?.error || `Order "${ref}" was not found on your account.`);
      }
    } catch (err: any) {
      setTrackError(err?.response?.data?.error || err?.message || `Order "${ref}" was not found on your account.`);
    } finally {
      setIsTrackingOrder(false);
    }
  };

  const loadApiHistory = useCallback(async () => {
    setIsLoadingApiHistory(true);
    try {
      const res = await historyApi.getHistory('api');
      if (res?.success && Array.isArray(res.items)) {
        setApiHistory(res.items.map((item, idx) => adaptHistoryItem(item, idx)));
      }
    } catch {
      // Ignore transient errors
    } finally {
      setIsLoadingApiHistory(false);
    }
  }, []);

  useEffect(() => {
    if (historyScope === 'api') {
      void loadApiHistory();
    }
  }, [historyScope, loadApiHistory]);

  useEffect(() => {
    const onOpenApiHistory = () => {
      try {
        sessionStorage.removeItem('krish_open_api_history');
      } catch {}
      setHistorySection('past');
      setHistoryScope('api');
      setActiveCategory('all');
    };
    const onOpenActiveHistory = () => {
      try {
        sessionStorage.removeItem('krish_open_active_history');
      } catch {}
      setHistorySection('active');
      setHistoryScope('personal');
      setActiveCategory('all');
    };
    window.addEventListener('krish_open_api_history', onOpenApiHistory);
    window.addEventListener('krish_open_active_history', onOpenActiveHistory);
    return () => {
      window.removeEventListener('krish_open_api_history', onOpenApiHistory);
      window.removeEventListener('krish_open_active_history', onOpenActiveHistory);
    };
  }, []);

  const filterTabs: { id: OrderCategory | 'all'; label: string }[] =
    historyScope === 'api'
      ? [
          { id: 'all', label: 'All API Orders' },
          { id: 'otp_activation', label: 'Virtual OTP' },
          { id: 'account_purchase', label: 'Accounts' },
          { id: 'smm_order', label: 'SMM Boost' },
        ]
      : [
          { id: 'all', label: 'All Orders' },
          { id: 'otp_activation', label: 'Virtual OTP' },
          { id: 'account_purchase', label: 'Accounts' },
          { id: 'smm_order', label: 'SMM Boost' },
          { id: 'deposit', label: 'Deposits' },
        ];

  const getCleanTitle = (title: string): string => {
    return title
      .replace(/^[\s\uFE0F]*[\u{1F300}-\u{1FAD6}\u{1F600}-\u{1F64F}\u{1F680}-\u{1F6FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F900}-\u{1F9FF}\u{FE00}-\u{FE0F}]+\s*/u, '')
      .trim();
  };

  const getTitleIcon = (item: HistoryItem) => {
    const raw = item.title;
    if (raw.includes('💳') || item.category === 'deposit') {
      const isDeclined = item.status === 'rejected' || item.status === 'failed' || item.status === 'cancelled';
      const isPending = item.status === 'waiting';
      const isInProg = item.status === 'in_progress';
      const color = isDeclined ? 'text-red-400' : isPending ? 'text-amber-400' : isInProg ? 'text-blue-400' : 'text-[#22c55e]';
      return <CreditCard className={`w-3.5 h-3.5 ${color} shrink-0`} />;
    }
    if (raw.includes('📤') || (item.category === 'transfer' && item.amountInr < 0)) {
      return <Send className="w-3.5 h-3.5 text-purple-400 shrink-0" />;
    }
    if (raw.includes('📥') || (item.category === 'transfer' && item.amountInr > 0)) {
      return <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-400 shrink-0" />;
    }
    if (raw.includes('🚀') || item.category === 'smm_order') {
      return <Rocket className="w-3.5 h-3.5 text-[#f59e0b] shrink-0" />;
    }
    if (item.category === 'otp_activation' || raw.includes('Server 3') || raw.includes('Server 4') || raw.includes('Server 6') || raw.includes('Server 7')) {
      return <Zap className="w-3.5 h-3.5 text-[#8b5cf6] shrink-0" />;
    }
    return <ShoppingCart className="w-3.5 h-3.5 text-[#a78bfa] shrink-0" />;
  };

  const activeHistoryList =
    historyScope === 'api'
      ? apiHistory
      : history.filter((item) => item.source !== 'api');

  const filteredHistory = activeHistoryList.filter((item) => {
    if (activeCategory !== 'all' && item.category !== activeCategory) return false;
    if (search) {
      const q = search.toLowerCase();
      const matchTitle = item.title.toLowerCase().includes(q);
      const matchId = item.id.toLowerCase().includes(q);
      if (!matchTitle && !matchId) return false;
    }
    return true;
  });

  const getItemIcon = (item: HistoryItem) => {
    const t = (item.title + ' ' + (item.subtitle || '')).toLowerCase();
    if (
      t.includes('telegram') ||
      t.includes('teleg') ||
      t.includes('tg') ||
      t.includes('server 1') ||
      t.includes('server 2')
    ) {
      return <PlatformIcon platform="tg" className="w-5 h-5" />;
    }
    if (t.includes('whatsapp') || t.includes('wa')) return <PlatformIcon platform="wa" className="w-5 h-5" />;
    if (t.includes('instagram') || t.includes('instag') || t.includes('ig')) return <PlatformIcon platform="ig" className="w-5 h-5" />;
    if (t.includes('youtube') || t.includes('yt')) return <PlatformIcon platform="yt" className="w-5 h-5" />;
    if (t.includes('tiktok') || t.includes('tk')) return <PlatformIcon platform="tk" className="w-5 h-5" />;
    if (t.includes('twitter') || t.includes(' x ')) return <PlatformIcon platform="tw" className="w-5 h-5" />;
    if (t.includes('google') || t.includes('gmail')) return <PlatformIcon platform="go" className="w-5 h-5" />;

    switch (item.category) {
      case 'otp_activation':
        return <Smartphone className="w-4 h-4 text-[#8b5cf6]" />;
      case 'account_purchase':
        return <ShoppingBag className="w-4 h-4 text-blue-400" />;
      case 'smm_order':
        return <Rocket className="w-4 h-4 text-[#f59e0b]" />;
      case 'deposit': {
        const isDeclined = item.status === 'rejected' || item.status === 'failed' || item.status === 'cancelled';
        const isPending = item.status === 'waiting';
        const isInProg = item.status === 'in_progress';
        const color = isDeclined ? 'text-red-400' : isPending ? 'text-amber-400' : isInProg ? 'text-blue-400' : 'text-[#22c55e]';
        return <Wallet className={`w-4 h-4 ${color}`} />;
      }
      case 'transfer':
        return <Send className="w-4 h-4 text-purple-400" />;
    }
  };

  const getIvoryItemIcon = (item: HistoryItem) => {
    switch (item.category) {
      case 'otp_activation':
        return <IvoryBuyOtpIcon className="w-6 h-6" />;
      case 'account_purchase':
        return <IvoryAccountsIcon className="w-6 h-6" />;
      case 'smm_order':
        return <IvorySmmBoostIcon className="w-6 h-6" />;
      case 'deposit':
        return <IvoryDepositIcon className="w-6 h-6" />;
      case 'transfer':
        return <IvoryTransferIcon className="w-6 h-6" />;
    }
  };

  return (
    <div className="w-full max-w-5xl lg:max-w-6xl mx-auto flex flex-col pt-2 pb-10">
      {/* Header */}
      {isIvory ? (
        <div className="p-3.5 mb-3 rounded-2xl bg-[#FFFFFF] border border-[#E8E6E0] flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-xs sm:text-sm font-bold text-[#111827]">Order &amp; Ledger History</span>
            <span className="text-[11px] text-[#6B7280]">
              All virtual numbers, account credentials, and top-ups
            </span>
          </div>
          <span className="text-[11px] font-mono font-bold uppercase tracking-[0.12em] text-[#111827] whitespace-nowrap shrink-0">
            {history.length} Records
          </span>
        </div>
      ) : (
        <div className="p-3.5 mb-3 rounded-2xl bg-[#181820] flex items-center justify-between shadow-sm">
          <div className="flex flex-col">
            <span className="text-xs font-bold text-white">Order &amp; Ledger History</span>
            <span className="text-[11px] text-[#a1a1aa]">
              All virtual numbers, account credentials, and top-ups
            </span>
          </div>
          <span className={`text-[11px] font-mono font-bold uppercase tracking-[0.12em] whitespace-nowrap shrink-0 ${
            theme === 'light' ? 'text-slate-900' : 'text-zinc-200'
          }`}>
            {history.length} Records
          </span>
        </div>
      )}

      {/* Unified 3-Tab Top Bar (Ivory) OR Dedicated Section Switcher (Dark/Light) */}
      {isIvory ? (
        <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#FFFFFF] border border-[#E8E6E0] rounded-2xl mb-3">
          <button
            type="button"
            onClick={() => {
              hapticFeedback.selection();
              setHistorySection('active');
            }}
            className={`py-2 px-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              historySection === 'active'
                ? 'bg-[#14532D] text-white'
                : 'text-[#6B7280] hover:text-[#111827] hover:bg-[#F7F6F2]'
            }`}
          >
            <Radio className={`w-3.5 h-3.5 ${activeNumbers.length > 0 && historySection !== 'active' ? 'text-[#14532D] animate-pulse' : ''}`} />
            <span>Active</span>
            <span
              className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                historySection === 'active'
                  ? 'bg-white/20 text-white'
                  : activeNumbers.length > 0
                  ? 'bg-[#ECFDF5] text-[#14532D] border border-[#BBF7D0]'
                  : 'bg-[#F7F6F2] text-[#6B7280]'
              }`}
            >
              {activeNumbers.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              hapticFeedback.selection();
              setHistorySection('past');
              setHistoryScope('personal');
              setActiveCategory('all');
            }}
            className={`py-2 px-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              historySection === 'past' && historyScope === 'personal'
                ? 'bg-[#14532D] text-white'
                : 'text-[#6B7280] hover:text-[#111827] hover:bg-[#F7F6F2]'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Personal</span>
          </button>

          <button
            type="button"
            onClick={() => {
              hapticFeedback.selection();
              setHistorySection('past');
              setHistoryScope('api');
              setActiveCategory('all');
            }}
            className={`py-2 px-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              historySection === 'past' && historyScope === 'api'
                ? 'bg-[#14532D] text-white'
                : 'text-[#6B7280] hover:text-[#111827] hover:bg-[#F7F6F2]'
            }`}
          >
            <Code className="w-3.5 h-3.5" />
            <span>API Orders</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2 p-1.5 bg-[#121217] rounded-2xl mb-3">
          <button
            onClick={() => {
              hapticFeedback.selection();
              setHistorySection('active');
            }}
            className={`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              historySection === 'active'
                ? 'btn-25d-primary'
                : 'text-[#a1a1aa] hover:text-white'
            }`}
          >
            <Radio className={`w-3.5 h-3.5 ${activeNumbers.length > 0 ? 'text-[#22c55e] animate-pulse' : ''}`} />
            <span>Active Numbers</span>
            <span
              className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                historySection === 'active'
                  ? 'bg-white/20 text-white'
                  : activeNumbers.length > 0
                  ? 'bg-[#22c55e]/20 text-[#22c55e] border border-[#22c55e]/30'
                  : 'bg-[#1f1f2a] text-[#71717a]'
              }`}
            >
              {activeNumbers.length}
            </span>
          </button>

          <button
            onClick={() => {
              hapticFeedback.selection();
              setHistorySection('past');
            }}
            className={`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              historySection === 'past'
                ? 'btn-25d-primary'
                : 'text-[#a1a1aa] hover:text-white'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Past Orders</span>
            <span
              className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                historySection === 'past' ? 'bg-white/20 text-white' : 'bg-[#1f1f2a] text-[#71717a]'
              }`}
            >
              {history.length}
            </span>
          </button>
        </div>
      )}

      {/* SECTION 1: Dedicated Active Numbers Section */}
      {historySection === 'active' && (
        <div className="w-full">
          <ActiveNumbersSection expandAll={true} showEmptyState={true} />
        </div>
      )}

      {/* SECTION 2: Past Orders Section */}
      {historySection === 'past' && (
        <>
          {/* Active numbers notification banner if any pending */}
          {activeNumbers.length > 0 && (
            <div
              onClick={() => {
                hapticFeedback.selection();
                setHistorySection('active');
              }}
              className={
                isIvory
                  ? 'p-3 mb-3 rounded-2xl bg-[#ECFDF5] border border-[#BBF7D0] flex items-center justify-between cursor-pointer active:scale-[0.99] transition-all'
                  : 'p-3 mb-3 rounded-2xl bg-gradient-to-r from-[#7c3aed]/15 to-[#22c55e]/15 border border-[#7c3aed]/30 flex items-center justify-between cursor-pointer active:scale-[0.99] transition-all'
              }
            >
              <div className="flex items-center gap-2.5">
                <span className={`w-2 h-2 rounded-full animate-pulse shrink-0 ${isIvory ? 'bg-[#14532D]' : 'bg-[#22c55e]'}`} />
                <span className={`text-xs font-bold ${isIvory ? 'text-[#14532D]' : 'text-white'}`}>
                  {activeNumbers.length} Active Number{activeNumbers.length > 1 ? 's' : ''} Awaiting OTP
                </span>
              </div>
              <span className={`text-[11px] font-bold flex items-center gap-1 ${isIvory ? 'text-[#14532D]' : 'text-[#8b5cf6]'}`}>
                View Active <ChevronRight className="w-3.5 h-3.5" />
              </span>
            </div>
          )}

          {/* Personal vs API Orders Switch (Dark/Light only — Ivory uses unified 3-tab top bar) */}
          {!isIvory && (
            <div className="grid grid-cols-2 gap-1.5 p-1 mb-3 rounded-xl bg-[#121217] border border-[#262630]">
              <button
                type="button"
                onClick={() => {
                  hapticFeedback.selection();
                  setHistoryScope('personal');
                  setActiveCategory('all');
                }}
                className={`py-1.5 px-3 rounded-lg text-[11px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                  historyScope === 'personal'
                    ? 'bg-[#7c3aed] text-white shadow-sm'
                    : 'text-[#a1a1aa] hover:text-white'
                }`}
              >
                <User className="w-3.5 h-3.5" />
                <span>Personal</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  hapticFeedback.selection();
                  setHistoryScope('api');
                  setActiveCategory('all');
                }}
                className={`py-1.5 px-3 rounded-lg text-[11px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                  historyScope === 'api'
                    ? 'bg-[#7c3aed] text-white shadow-sm'
                    : 'text-[#a1a1aa] hover:text-white'
                }`}
              >
                <Code className="w-3.5 h-3.5" />
                <span>API Orders</span>
              </button>
            </div>
          )}

          {/* Filterable Segmented Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-2 mb-3 -mx-4 px-4 md:mx-0 md:px-0">
            {filterTabs.map((tab) => {
              const isActive = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveCategory(tab.id)}
                  className={
                    isIvory
                      ? `px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-all cursor-pointer ${
                          isActive
                            ? 'bg-[#14532D] text-white border border-[#14532D]'
                            : 'bg-[#FFFFFF] border border-[#E8E6E0] text-[#6B7280] hover:text-[#111827] hover:bg-[#F7F6F2]'
                        }`
                      : `px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-all cursor-pointer ${
                          isActive
                            ? 'btn-25d-primary'
                            : 'btn-25d-secondary text-[#a1a1aa] hover:text-white'
                        }`
                  }
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Search Bar + Server-side Order ID Tracker */}
          <div className="mb-3 space-y-1.5">
            <div className="flex items-center gap-2">
              <div className="relative flex-1 min-w-0">
                <Search className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${isIvory ? 'text-[#9CA3AF]' : 'text-[#a1a1aa]'}`} />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    if (trackError) setTrackError(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && search.trim()) {
                      void handleTrackByOrderId(search);
                    }
                  }}
                  placeholder="Search or enter Order ID (ORD_ / SMM_ / #)..."
                  className={
                    isIvory
                      ? 'w-full bg-[#FFFFFF] border border-[#E8E6E0] rounded-xl pl-10 pr-4 py-2.5 text-xs text-[#111827] placeholder-[#9CA3AF] focus:outline-none focus:border-[#14532D] transition-all'
                      : 'w-full bg-[#181820] rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-[#a1a1aa] focus:outline-none focus:ring-2 focus:ring-[#7c3aed]/50 transition-all'
                  }
                />
              </div>
              {search.trim().length > 0 && (
                <button
                  type="button"
                  disabled={isTrackingOrder}
                  onClick={() => void handleTrackByOrderId(search)}
                  className={
                    isIvory
                      ? 'shrink-0 px-3.5 py-2.5 rounded-xl text-xs font-bold bg-[#14532D] hover:bg-[#166534] text-white inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer'
                      : 'shrink-0 px-3.5 py-2.5 rounded-xl text-xs font-bold bg-[#7c3aed] hover:bg-[#6d28d9] text-white inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer'
                  }
                >
                  {isTrackingOrder ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
                  <span>Track ID</span>
                </button>
              )}
            </div>
            {trackError && (
              <p className="text-[11px] font-medium text-rose-500 px-1">{trackError}</p>
            )}
          </div>

          {/* History Items List */}
          <div className={isIvory ? 'bg-[#FFFFFF] border border-[#E8E6E0] rounded-2xl divide-y divide-[#E8E6E0] overflow-hidden' : 'flex flex-col gap-2'}>
            {historyScope === 'api' && isLoadingApiHistory ? (
              <div className={isIvory ? 'p-10 text-center flex items-center justify-center gap-2 text-xs text-[#6B7280]' : 'p-10 text-center bg-[#181820] rounded-2xl flex items-center justify-center gap-2 text-xs text-[#a1a1aa]'}>
                <Loader2 className={`w-4 h-4 animate-spin ${isIvory ? 'text-[#14532D]' : 'text-[#8b5cf6]'}`} />
                <span>Loading API order history...</span>
              </div>
            ) : activeHistoryList.length === 0 ? (
              <div className={isIvory ? 'p-10 text-center flex flex-col items-center justify-center gap-3' : 'p-10 text-center bg-[#181820] rounded-2xl flex flex-col items-center justify-center gap-3'}>
                {historyScope === 'api' ? (
                  <Code className={`w-8 h-8 ${isIvory ? 'text-[#9CA3AF]' : 'text-[#71717a]'}`} />
                ) : (
                  <ShoppingBag className={`w-8 h-8 ${isIvory ? 'text-[#9CA3AF]' : 'text-[#71717a]'}`} />
                )}
                <div className="flex flex-col gap-1">
                  <span className={`text-sm font-semibold ${isIvory ? 'text-[#111827]' : 'text-white'}`}>
                    {historyScope === 'api' ? 'No API Orders Yet' : 'No Orders Placed Yet'}
                  </span>
                  <span className={`text-xs ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>
                    {historyScope === 'api'
                      ? 'Orders placed using your Developer API keys will appear here separately from your personal orders.'
                      : 'Your personal transactions, accounts, and virtual OTP orders will appear here once placed.'}
                  </span>
                </div>
              </div>
            ) : filteredHistory.length === 0 ? (
              <div className={isIvory ? 'p-8 text-center text-xs text-[#6B7280] space-y-2.5' : 'p-8 text-center bg-[#181820] rounded-2xl text-xs text-[#a1a1aa] space-y-2.5'}>
                <p>No recent orders matched your filter.</p>
                {search.trim().length > 0 && (
                  <button
                    type="button"
                    disabled={isTrackingOrder}
                    onClick={() => void handleTrackByOrderId(search)}
                    className={
                      isIvory
                        ? 'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#14532D] text-white cursor-pointer disabled:opacity-50'
                        : 'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#7c3aed] text-white cursor-pointer disabled:opacity-50'
                    }
                  >
                    {isTrackingOrder && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>Search full history for &ldquo;{search.trim()}&rdquo;</span>
                  </button>
                )}
              </div>
            ) : (
              filteredHistory.map((item) => {
                const isRejected = item.status === 'rejected';
                const isCancelled = item.status === 'cancelled';
                const isFailed = item.status === 'failed';
                const isSuccess = item.status === 'success';
                const isWaiting = item.status === 'waiting';
                const isInProgress = item.status === 'in_progress';
                const isRefunded = item.status === 'refunded';
                const isDeclinedOrNotCredited = isRejected || isFailed || isCancelled;

                // Real balance credit: successful deposit, transfer received, or positive refund
                const isCredited = !isDeclinedOrNotCredited && (
                  (item.category === 'deposit' && isSuccess) ||
                  (item.category === 'transfer' && item.amountInr > 0) ||
                  (isRefunded && item.amountInr > 0)
                );

                return (
                  <div
                    key={item.id}
                    onClick={() => openReceiptDrawer(item)}
                    className={
                      isIvory
                        ? 'flex items-center justify-between px-3.5 py-3 bg-[#FFFFFF] hover:bg-[#FAF9F6] transition-colors cursor-pointer'
                        : 'flex items-center justify-between p-3.5 rounded-2xl bg-[#181820] hover:bg-[#1f1f2a] active:scale-[0.99] transition-all cursor-pointer shadow-sm'
                    }
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={isIvory ? 'w-9 h-9 rounded-xl bg-[#F7F6F2] border border-[#E8E6E0] flex items-center justify-center shrink-0' : 'w-10 h-10 rounded-xl bg-[#121217] flex items-center justify-center shrink-0'}>
                        {isIvory ? getIvoryItemIcon(item) : getItemIcon(item)}
                      </div>
                      <div className="flex flex-col min-w-0">
                        <div className="flex items-center gap-1.5 min-w-0">
                          {!isIvory && getTitleIcon(item)}
                          <span className={`text-xs font-bold truncate ${isIvory ? 'text-[#111827]' : 'text-white'}`}>
                            {getCleanTitle(item.title)}
                          </span>
                          {item.source === 'api' && (
                            <span
                              className={
                                isIvory
                                  ? 'text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-[#ECFDF5] text-[#14532D] border border-[#BBF7D0] shrink-0'
                                  : 'text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-[#7c3aed]/20 text-[#c4b5fd] shrink-0'
                              }
                            >
                              API
                            </span>
                          )}
                        </div>
                        <span className={`text-[10px] truncate mt-0.5 ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>
                          {item.subtitle} • {item.date}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col items-end shrink-0 ml-3">
                      <span
                        className={`text-xs font-bold font-mono ${
                          isIvory
                            ? isDeclinedOrNotCredited
                              ? 'text-[#9CA3AF]'
                              : isCredited
                              ? 'text-[#14532D]'
                              : isWaiting
                              ? 'text-amber-700'
                              : isInProgress
                              ? 'text-blue-700'
                              : 'text-[#111827]'
                            : isDeclinedOrNotCredited
                            ? 'text-[#a1a1aa]'
                            : isCredited
                            ? 'text-[#22c55e]'
                            : isWaiting
                            ? 'text-amber-400'
                            : isInProgress
                            ? 'text-blue-400'
                            : 'text-white'
                        }`}
                      >
                        {isCredited
                          ? `+${formatPrice(item.amountInr)}`
                          : formatPrice(item.amountInr)}
                      </span>
                      <div className="flex items-center gap-1 mt-1">
                        <span
                          className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase ${
                            isIvory
                              ? isRejected || isFailed || isCancelled
                                ? 'bg-red-50 text-red-700 border border-red-200'
                                : isSuccess
                                ? 'bg-[#ECFDF5] text-[#14532D] border border-[#BBF7D0]'
                                : isWaiting
                                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                : isInProgress
                                ? 'bg-blue-50 text-blue-700 border border-blue-200'
                                : isRefunded
                                ? 'bg-purple-50 text-purple-700 border border-purple-200'
                                : 'bg-[#ECFDF5] text-[#14532D] border border-[#BBF7D0]'
                              : isRejected || isFailed || isCancelled
                              ? 'bg-red-500/15 text-red-400'
                              : isSuccess
                              ? 'bg-[#22c55e]/15 text-[#22c55e]'
                              : isWaiting
                              ? 'bg-[#f59e0b]/15 text-[#f59e0b] animate-pulse'
                              : isInProgress
                              ? 'bg-blue-500/15 text-blue-400 animate-pulse'
                              : isRefunded
                              ? 'bg-purple-500/15 text-purple-300'
                              : 'bg-emerald-500/10 text-emerald-400'
                          }`}
                        >
                          {isRejected
                            ? 'Rejected'
                            : isFailed
                            ? 'Failed'
                            : isCancelled
                            ? 'Cancelled'
                            : isRefunded
                            ? 'Refunded'
                            : isWaiting
                            ? (item.category === 'deposit' ? 'Pending' : item.category === 'smm_order' ? 'Pending' : 'Active')
                            : isInProgress
                            ? (item.category === 'deposit' ? 'Verifying' : 'In Progress')
                            : item.category === 'deposit'
                            ? 'Credited'
                            : item.category === 'transfer'
                            ? (item.amountInr > 0 ? 'Received' : 'Sent')
                            : 'Delivered'}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            const rawId = String(item.id || '');
                            try {
                              if (rawId && !rawId.startsWith('ACT_')) {
                                sessionStorage.setItem('krish_support_order_id', rawId);
                              }
                            } catch {}
                            setActiveTab('support');
                            window.dispatchEvent(new Event('krish_open_support'));
                          }}
                          title="Open support ticket for this item"
                          className={
                            isIvory
                              ? 'text-[11px] px-2.5 py-1.5 min-h-[30px] rounded-full font-bold bg-[#F7F6F2] border border-[#E8E6E0] text-[#374151] hover:bg-[#ECFDF5] hover:text-[#14532D] hover:border-[#BBF7D0] transition-colors cursor-pointer'
                              : 'text-[11px] px-2.5 py-1.5 min-h-[30px] rounded-full font-bold bg-[#7c3aed]/15 text-[#a78bfa] hover:bg-[#7c3aed]/25 transition-colors cursor-pointer'
                          }
                        >
                          Support
                        </button>
                        <ChevronRight className={`w-3.5 h-3.5 ${isIvory ? 'text-[#9CA3AF]' : 'text-[#a1a1aa]'}`} />
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </>
      )}

      {/* Slide-over Receipt Drawer Modal */}
      <ReceiptDrawer />
    </div>
  );
};
