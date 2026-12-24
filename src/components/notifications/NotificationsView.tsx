import React, { useMemo, useState } from 'react';
import {
  CheckCheck,
  RefreshCw,
  ShoppingBag,
  Wallet,
  LifeBuoy,
  Shield,
  Megaphone,
  ChevronRight,
  Inbox,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useWebsiteNotifications } from '../../context/WebsiteNotificationsContext';
import { NotificationItem } from '../../api/endpoints';
import { hapticFeedback } from '../../utils/haptics';

type FilterCategory = 'all' | 'orders' | 'wallet' | 'support' | 'system';

function mapNotificationCategory(item: NotificationItem): Exclude<FilterCategory, 'all'> {
  const t = String(item.type || item.kind || '').toLowerCase();
  if (t.includes('order') || t.includes('otp') || t.includes('refund')) return 'orders';
  if (t.includes('wallet') || t.includes('deposit') || t.includes('transfer') || t.includes('balance')) {
    return 'wallet';
  }
  if (t.includes('support') || t.includes('ticket')) return 'support';
  return 'system';
}

function formatRelativeTime(raw?: string): string {
  if (!raw) return '';
  const parsed = new Date(raw.includes('T') ? raw : `${raw.replace(' ', 'T')}Z`);
  if (Number.isNaN(parsed.getTime())) {
    const fallback = new Date(raw);
    if (Number.isNaN(fallback.getTime())) return raw;
    return formatRelativeFromMs(fallback.getTime());
  }
  return formatRelativeFromMs(parsed.getTime());
}

function formatRelativeFromMs(ms: number): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay}d ago`;
  return new Date(ms).toLocaleDateString();
}

export const NotificationsView: React.FC = () => {
  const { theme, setActiveTab, history, openReceiptDrawer } = useApp();
  const {
    notifications,
    broadcasts,
    isOpened,
    unreadCount,
    loading,
    notificationsError,
    markAsRead,
    markAllAsRead,
    refreshNotifications,
  } = useWebsiteNotifications();

  const [category, setCategory] = useState<FilterCategory>('all');
  const isLight = theme === 'light';
  const isIvory = theme === 'ivory';

  // Merge server notifications, falling back to broadcasts if server returned none
  const items: NotificationItem[] = useMemo(() => {
    if (notifications.length > 0) return notifications;
    return broadcasts.map((b) => ({
      id: b.id,
      kind: 'broadcast',
      type: b.priority === 'offer' ? 'offer' : b.priority === 'important' ? 'important' : 'system',
      title: b.title,
      message: b.message,
      priority: b.priority,
      is_read: isOpened(b.id),
      created_at: b.created_at,
      expires_at: b.expires_at,
    }));
  }, [notifications, broadcasts, isOpened]);

  const filteredItems = useMemo(() => {
    if (category === 'all') return items;
    return items.filter((n) => mapNotificationCategory(n) === category);
  }, [items, category]);

  const handleOpenNotification = (item: NotificationItem) => {
    hapticFeedback.selection();
    if (!item.is_read) {
      void markAsRead(item.id, item.kind);
    }

    const cat = mapNotificationCategory(item);
    const meta = (item.meta || {}) as Record<string, unknown>;

    if (cat === 'support') {
      const tid = meta.ticket_id || meta.ticketId;
      try {
        if (tid) {
          sessionStorage.setItem('krish_open_ticket_id', String(tid));
        }
      } catch {}
      setActiveTab('support');
      window.dispatchEvent(new Event('krish_open_support'));
      return;
    }

    if (cat === 'orders' || cat === 'wallet') {
      const orderRef = String(meta.order_id || meta.order_ref || '').trim();
      if (orderRef) {
        const matched = history.find((h) => String(h.id) === orderRef || String(h.phone || '') === orderRef);
        if (matched) {
          openReceiptDrawer(matched);
        }
      }
      setActiveTab('history');
      return;
    }

    if (String(item.type || '').toLowerCase().includes('security')) {
      setActiveTab('security');
    }
  };

  const getIcon = (item: NotificationItem) => {
    const t = String(item.type || item.kind || '').toLowerCase();
    if (t.includes('security') || t.includes('login')) return Shield;
    const cat = mapNotificationCategory(item);
    if (cat === 'orders') return ShoppingBag;
    if (cat === 'wallet') return Wallet;
    if (cat === 'support') return LifeBuoy;
    return Megaphone;
  };

  const cardCls = isIvory
    ? 'bg-[#FFFFFF] border border-[#E8E6E0]'
    : isLight
    ? 'bg-white border border-[#E5DCF4]'
    : 'bg-[#14141d] border border-[#262630]';

  const titleCls = isIvory ? 'text-[#111827]' : isLight ? 'text-[#211536]' : 'text-white';
  const mutedCls = isIvory ? 'text-[#6B7280]' : isLight ? 'text-[#74638B]' : 'text-[#a1a1aa]';
  const dividerCls = isIvory ? 'divide-[#E8E6E0]' : isLight ? 'divide-[#E5DCF4]' : 'divide-[#262630]';
  const pillActiveCls = isIvory
    ? 'bg-[#14532D] text-white border-[#14532D]'
    : 'bg-[#7c3aed] text-white border-[#7c3aed]';
  const pillInactiveCls = isIvory
    ? 'bg-[#FFFFFF] border-[#E8E6E0] text-[#374151] hover:bg-[#F7F6F2]'
    : isLight
    ? 'bg-white border-[#E5DCF4] text-[#514364] hover:bg-[#F3EEFF]'
    : 'bg-[#181820] border-[#262630] text-[#a1a1aa] hover:text-white';

  const filterPills: { id: FilterCategory; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'orders', label: 'Orders' },
    { id: 'wallet', label: 'Wallet' },
    { id: 'support', label: 'Support' },
    { id: 'system', label: 'System' },
  ];

  return (
    <div className="w-full max-w-4xl lg:max-w-5xl mx-auto py-2 sm:py-4 pb-10 space-y-4">
      {/* Header */}
      <div className={`rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 ${cardCls}`}>
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              isIvory
                ? 'bg-[#ECFDF5] text-[#14532D] border border-[#BBF7D0]'
                : isLight
                ? 'bg-violet-100 text-[#7c3aed]'
                : 'bg-[#7c3aed]/15 text-[#a78bfa]'
            }`}
          >
            <img src={`${import.meta.env.BASE_URL}icons/bell.svg`} alt="Notifications" className="w-6 h-6 object-contain" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className={`text-base sm:text-lg font-extrabold tracking-tight ${titleCls}`}>
                Notifications
              </h1>
              {unreadCount > 0 && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-500 text-[11px] font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                  {unreadCount} unread
                </span>
              )}
            </div>
            <p className={`text-xs ${mutedCls}`}>
              Orders, deposits, refunds, support replies, and system updates
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={() => void markAllAsRead()}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                isIvory
                  ? 'bg-[#ECFDF5] border-[#BBF7D0] text-[#14532D] hover:bg-[#DCFCE7]'
                  : isLight
                  ? 'bg-violet-50 border-[#E5DCF4] text-[#7c3aed] hover:bg-violet-100'
                  : 'bg-[#7c3aed]/15 border-[#7c3aed]/30 text-[#c4b5fd] hover:bg-[#7c3aed]/25'
              }`}
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span>Mark all as read</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => void refreshNotifications()}
            aria-label="Refresh notifications"
            className={`p-2 rounded-xl border transition-colors cursor-pointer ${pillInactiveCls}`}
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {filterPills.map((pill) => (
          <button
            key={pill.id}
            type="button"
            onClick={() => setCategory(pill.id)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-colors shrink-0 cursor-pointer ${
              category === pill.id ? pillActiveCls : pillInactiveCls
            }`}
          >
            {pill.label}
          </button>
        ))}
      </div>

      {notificationsError && items.length === 0 && (
        <div className={`rounded-2xl p-6 text-center space-y-2.5 ${cardCls}`}>
          <p className="text-xs font-bold text-rose-500">{notificationsError}</p>
          <button
            type="button"
            onClick={() => void refreshNotifications()}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              isIvory ? 'bg-[#14532D] text-white' : 'bg-[#7c3aed] text-white'
            }`}
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {/* Hairline-Border Inbox List */}
      <div className={`rounded-2xl overflow-hidden divide-y ${dividerCls} ${cardCls}`}>
        {loading && items.length === 0 ? (
          <div className={`p-10 flex items-center justify-center gap-2 text-xs ${mutedCls}`}>
            <RefreshCw className="w-4 h-4 animate-spin" />
            <span>Loading notifications...</span>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="p-12 flex flex-col items-center justify-center text-center gap-2">
            <Inbox className={`w-8 h-8 opacity-50 ${mutedCls}`} />
            <p className={`text-sm font-bold ${titleCls}`}>You&apos;re all caught up</p>
            <p className={`text-xs max-w-xs ${mutedCls}`}>
              {category === 'all'
                ? 'Order completions, wallet credits, refunds, and support replies will appear here.'
                : `No ${category} notifications yet.`}
            </p>
          </div>
        ) : (
          filteredItems.map((item) => {
            const Icon = getIcon(item);
            const isUnread = !item.is_read;
            const cat = mapNotificationCategory(item);
            const canNavigate =
              cat === 'orders' ||
              cat === 'wallet' ||
              cat === 'support' ||
              String(item.type || '').toLowerCase().includes('security');

            return (
              <button
                key={`${item.kind || 'notif'}_${item.id}`}
                type="button"
                onClick={() => handleOpenNotification(item)}
                className={`w-full px-4 py-3.5 flex items-start gap-3 text-left transition-colors cursor-pointer ${
                  isUnread
                    ? isIvory
                      ? 'bg-[#F7FBF8] hover:bg-[#ECFDF5]/60'
                      : isLight
                      ? 'bg-[#FAF7FF] hover:bg-[#F3EEFF]'
                      : 'bg-[#7c3aed]/[0.06] hover:bg-[#7c3aed]/[0.1]'
                    : isIvory
                    ? 'hover:bg-[#FAF9F6]'
                    : isLight
                    ? 'hover:bg-[#FAF8FF]'
                    : 'hover:bg-white/[0.025]'
                }`}
              >
                <div
                  className={`relative w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                    isIvory
                      ? 'bg-[#F7F6F2] border border-[#E8E6E0] text-[#14532D]'
                      : isLight
                      ? 'bg-[#F3EEFF] text-[#7c3aed]'
                      : 'bg-[#1c1c26] text-[#a78bfa]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {isUnread && (
                    <span
                      className={`absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-rose-500 ring-2 ${
                        isIvory ? 'ring-[#FFFFFF]' : isLight ? 'ring-white' : 'ring-[#14141d]'
                      }`}
                      aria-label="Unread"
                    />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <span className={`text-xs sm:text-sm ${isUnread ? 'font-extrabold' : 'font-semibold'} ${titleCls}`}>
                      {item.title}
                    </span>
                    <span className={`text-[11px] shrink-0 whitespace-nowrap ${mutedCls}`}>
                      {formatRelativeTime(item.created_at)}
                    </span>
                  </div>
                  <p className={`text-xs mt-0.5 leading-relaxed whitespace-pre-wrap break-words ${mutedCls}`}>
                    {item.message}
                  </p>
                </div>

                {canNavigate && (
                  <ChevronRight className={`w-4 h-4 shrink-0 mt-2 opacity-50 ${mutedCls}`} />
                )}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};
