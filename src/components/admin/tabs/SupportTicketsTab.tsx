import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCheck,
  ChevronDown,
  Copy,
  Image as ImageIcon,
  LifeBuoy,
  Loader2,
  MessageSquare,
  MoreVertical,
  RefreshCw,
  Search,
  Send,
  User,
  X,
  Zap,
} from 'lucide-react';
import { adminSupportApi } from '../../../api/adminApi';
import { SupportAttachmentImage } from '../../support/SupportTicketsView';
import { SupportMessage, SupportTicket, SupportTicketStatus } from '../../../types';
import { useApp } from '../../../context/AppContext';
import { useAdmin } from '../../../context/AdminContext';
import {
  useAdminBackButton,
  useAdminOverlayBehavior,
  triggerAdminHaptic,
} from '../useAdminBackButton';

const STATUS_BADGE: Record<SupportTicketStatus, { label: string; cls: string; dot: string }> = {
  open: {
    label: 'Open',
    cls: 'bg-amber-500/15 text-amber-400 border border-amber-500/25',
    dot: 'bg-amber-400',
  },
  in_progress: {
    label: 'In Progress',
    cls: 'bg-[#7c3aed]/20 text-[#a78bfa] border border-[#7c3aed]/30',
    dot: 'bg-[#a78bfa]',
  },
  resolved: {
    label: 'Resolved',
    cls: 'bg-emerald-500/15 text-[#22c55e] border border-emerald-500/25',
    dot: 'bg-emerald-400',
  },
  closed: {
    label: 'Closed',
    cls: 'bg-zinc-500/20 text-[#a1a1aa] border border-zinc-500/25',
    dot: 'bg-zinc-400',
  },
};

const QUICK_REPLIES = [
  {
    label: 'Send UTR',
    text: 'Please share the exact 12-digit UTR / payment screenshot so we can verify this quickly.',
  },
  {
    label: 'Checking',
    text: 'We are checking this with our team right now and will update you shortly.',
  },
  {
    label: 'Refunded',
    text: 'This order has been refunded to your wallet balance. Please check your wallet history.',
  },
  {
    label: 'Resolved',
    text: 'This issue has been resolved. Please let us know if you need any further help!',
  },
];

const formatBubbleTime = (iso?: string): string => {
  if (!iso) return '';
  const ts = Date.parse(iso);
  if (isNaN(ts)) return iso.slice(11, 16);
  return new Date(ts).toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  });
};

const formatDateGroupLabel = (iso?: string): string => {
  if (!iso) return '';
  const ts = Date.parse(iso);
  if (isNaN(ts)) return '';
  const d = new Date(ts);
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfMsg = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diffDays = Math.round((startOfToday - startOfMsg) / 86400000);
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  return d.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: d.getFullYear() === now.getFullYear() ? undefined : 'numeric',
  });
};

const getDateKey = (iso?: string): string => {
  if (!iso) return 'unknown';
  const ts = Date.parse(iso);
  if (isNaN(ts)) return iso.slice(0, 10);
  const d = new Date(ts);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
};

const formatRelativeTime = (iso?: string): string => {
  if (!iso) return '';
  const ts = Date.parse(iso);
  if (isNaN(ts)) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return 'now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay}d`;
  return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
};

const formatUserHandle = (t: SupportTicket): string => {
  const email = (t as SupportTicket & { email?: string | null }).email?.trim();
  const uname = t.username?.trim();
  if (email) return email;
  if (uname) {
    return uname.includes('@') ? uname : `@${uname}`;
  }
  return `ID ${t.user_id}`;
};

const getUserInitial = (t: SupportTicket): string => {
  const source = (t.first_name || t.username || formatUserHandle(t) || 'U').replace(/^@/, '').trim();
  return (source[0] || 'U').toUpperCase();
};

const CATEGORY_LABEL: Record<string, string> = {
  order: 'Order',
  deposit: 'Deposit',
  general: 'General',
};

export const SupportTicketsTab: React.FC = () => {
  const { addToast } = useApp();
  const { openUserInAdmin, activeAdminTab, refreshUrgentBadges } = useAdmin();

  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isLoadingList, setIsLoadingList] = useState(true);
  const [listError, setListError] = useState<string | null>(null);

  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [isLoadingThread, setIsLoadingThread] = useState(false);
  const [threadError, setThreadError] = useState<string | null>(null);
  const [mobileShowChat, setMobileShowChat] = useState(false);

  const [showActionsSheet, setShowActionsSheet] = useState(false);
  const [pendingAction, setPendingAction] = useState<'resolved' | 'closed' | null>(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  const [showQuickReplies, setShowQuickReplies] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [replyFile, setReplyFile] = useState<File | null>(null);
  const [replyPreview, setReplyPreview] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);

  const [zoomedImg, setZoomedImg] = useState<string | null>(null);
  const [showScrollBottom, setShowScrollBottom] = useState(false);
  const [unreadWhileScrolled, setUnreadWhileScrolled] = useState(0);

  const messagesContainerRef = useRef<HTMLDivElement | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const replyFileInputRef = useRef<HTMLInputElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const shouldForceScrollRef = useRef(false);
  const prevMsgCountRef = useRef(0);
  const prevTicketIdRef = useRef<number | null>(null);
  const activeTicketIdRef = useRef<number | null>(null);
  const openSeqRef = useRef(0);
  const manualOpenSeqRef = useRef(0);
  const isManualLoadingRef = useRef(false);
  const listSeqRef = useRef(0);

  activeTicketIdRef.current = selectedTicket?.id ?? null;

  const isMobileFullscreenOpen = activeAdminTab === 'tickets' && mobileShowChat && Boolean(selectedTicket);

  // Back button LIFO order: lightbox -> actions sheet -> fullscreen chat session
  useAdminBackButton(isMobileFullscreenOpen, () => {
    setMobileShowChat(false);
    setShowActionsSheet(false);
    setPendingAction(null);
  });
  useAdminOverlayBehavior(showActionsSheet, () => {
    setShowActionsSheet(false);
    setPendingAction(null);
  }, isUpdatingStatus);
  useAdminOverlayBehavior(Boolean(zoomedImg), () => setZoomedImg(null));

  // Lock body scroll on mobile when full-screen WhatsApp chat session is open
  useEffect(() => {
    if (!isMobileFullscreenOpen) return;
    if (typeof window !== 'undefined' && window.innerWidth >= 1024) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isMobileFullscreenOpen]);

  // Revoke attachment object URL on cleanup
  useEffect(() => {
    return () => {
      if (replyPreview) {
        window.URL.revokeObjectURL(replyPreview);
      }
    };
  }, [replyPreview]);

  // Auto-grow composer textarea (up to ~120px)
  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = `${Math.min(ta.scrollHeight, 120)}px`;
  }, [replyText, isMobileFullscreenOpen]);

  const handleSelectAdminFile = (file: File | null) => {
    if (replyFileInputRef.current) {
      replyFileInputRef.current.value = '';
    }
    if (!file) return;
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      addToast('Please select a JPG, PNG, or WebP screenshot.', 'error', 'Invalid File');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      addToast('Screenshot must be under 5 MB.', 'error', 'File Too Large');
      return;
    }
    if (replyPreview) {
      window.URL.revokeObjectURL(replyPreview);
    }
    setReplyFile(file);
    setReplyPreview(window.URL.createObjectURL(file));
  };

  const clearAdminFile = () => {
    setReplyFile(null);
    if (replyPreview) {
      window.URL.revokeObjectURL(replyPreview);
      setReplyPreview(null);
    }
    if (replyFileInputRef.current) {
      replyFileInputRef.current.value = '';
    }
  };

  const loadTickets = useCallback(async () => {
    const seq = ++listSeqRef.current;
    setIsLoadingList(true);
    setListError(null);
    try {
      const res = await adminSupportApi.listTickets(statusFilter);
      if (seq !== listSeqRef.current) return;
      if (res?.success && Array.isArray(res.tickets)) {
        setTickets(res.tickets);
      } else {
        setListError((res as { error?: string })?.error || 'Could not load support tickets.');
      }
    } catch (err: any) {
      if (seq !== listSeqRef.current) return;
      setListError(err?.message || 'Network error while loading support tickets.');
    } finally {
      if (seq === listSeqRef.current) {
        setIsLoadingList(false);
      }
    }
  }, [statusFilter]);

  useEffect(() => {
    void loadTickets();
  }, [loadTickets]);

  const filteredTickets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return tickets;
    return tickets.filter((t) => {
      const email = ((t as SupportTicket & { email?: string | null }).email || '').toLowerCase();
      return (
        String(t.id).includes(q) ||
        String(t.user_id).includes(q) ||
        (t.username || '').toLowerCase().includes(q) ||
        email.includes(q) ||
        (t.order_id || '').toLowerCase().includes(q) ||
        (t.subject || '').toLowerCase().includes(q) ||
        (t.last_message || '').toLowerCase().includes(q)
      );
    });
  }, [tickets, searchQuery]);

  const openThread = useCallback(async (ticketId: number, silent = false) => {
    // Do not let a background 5s poll preempt an in-flight manual load
    if (silent && isManualLoadingRef.current) return;

    const seq = ++openSeqRef.current;
    let manualSeq = 0;
    if (!silent) {
      manualSeq = ++manualOpenSeqRef.current;
      isManualLoadingRef.current = true;
      setIsLoadingThread(true);
      setThreadError(null);
      setShowActionsSheet(false);
      setPendingAction(null);
    }
    try {
      const res = await adminSupportApi.getTicket(ticketId);
      if (seq !== openSeqRef.current) return;
      if (res?.success && res.ticket) {
        const isSwitchingTicket = activeTicketIdRef.current !== res.ticket.id;
        if (!silent && isSwitchingTicket) {
          // Clear draft reply & attachment so text/screenshots never leak to another user
          setReplyText('');
          setReplyFile(null);
          setReplyPreview((prev) => {
            if (prev) window.URL.revokeObjectURL(prev);
            return null;
          });
          if (replyFileInputRef.current) {
            replyFileInputRef.current.value = '';
          }
          setShowQuickReplies(false);
          setUnreadWhileScrolled(0);
          shouldForceScrollRef.current = true;
        }
        setSelectedTicket(res.ticket);
        setMessages(res.messages || []);
        setThreadError(null);
        if (!silent) {
          setMobileShowChat(true);
        }
      } else if (!silent) {
        const msg = res?.error || 'Could not load ticket thread.';
        setThreadError(msg);
        addToast(msg, 'error', 'Error');
      }
    } catch (err: any) {
      if (seq !== openSeqRef.current) return;
      if (!silent) {
        const msg = err?.message || 'Could not load ticket thread.';
        setThreadError(msg);
        addToast(msg, 'error', 'Error');
      }
    } finally {
      if (!silent && manualSeq === manualOpenSeqRef.current) {
        isManualLoadingRef.current = false;
        setIsLoadingThread(false);
      }
    }
  }, [addToast]);

  // 5s background poll only when tickets tab is visible and chat is open on mobile
  useEffect(() => {
    if (activeAdminTab !== 'tickets' || !selectedTicket?.id || selectedTicket.status === 'closed') return;
    const id = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      if (typeof window !== 'undefined' && window.innerWidth < 1024 && !mobileShowChat) return;
      void openThread(selectedTicket.id, true);
    }, 5000);
    return () => clearInterval(id);
  }, [activeAdminTab, selectedTicket?.id, selectedTicket?.status, mobileShowChat, openThread]);

  const scrollToBottom = useCallback((behavior: ScrollBehavior = 'smooth') => {
    chatEndRef.current?.scrollIntoView({ behavior });
    setUnreadWhileScrolled(0);
    setShowScrollBottom(false);
  }, []);

  const handleMessagesScroll = () => {
    const el = messagesContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const isAway = distanceFromBottom > 140;
    setShowScrollBottom(isAway);
    if (!isAway && unreadWhileScrolled > 0) {
      setUnreadWhileScrolled(0);
    }
  };

  // Smart WhatsApp-style auto-scroll: snap on ticket switch, smooth on near-bottom/send, badge when scrolled up
  useEffect(() => {
    const currentId = selectedTicket?.id ?? null;
    const isNewTicket = currentId !== prevTicketIdRef.current;
    const prevCount = prevMsgCountRef.current;
    const nextCount = messages.length;

    prevTicketIdRef.current = currentId;
    prevMsgCountRef.current = nextCount;

    if (!chatEndRef.current) return;

    const container = messagesContainerRef.current;
    const distanceFromBottom = container
      ? container.scrollHeight - container.scrollTop - container.clientHeight
      : 0;
    const isNearBottom = distanceFromBottom < 140;

    if (isNewTicket || shouldForceScrollRef.current) {
      shouldForceScrollRef.current = false;
      requestAnimationFrame(() => {
        if (isNewTicket && messagesContainerRef.current) {
          messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
        } else {
          chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        }
        setUnreadWhileScrolled(0);
        setShowScrollBottom(false);
      });
      return;
    }

    if (nextCount > prevCount) {
      if (isNearBottom) {
        chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
      } else {
        setUnreadWhileScrolled((c) => c + (nextCount - prevCount));
      }
    }
  }, [messages.length, selectedTicket?.id]);

  const submitReply = async () => {
    if (!selectedTicket || isSending || (!replyText.trim() && !replyFile)) return;
    const targetTicketId = selectedTicket.id;
    setIsSending(true);
    try {
      const res = await adminSupportApi.replyTicket(
        targetTicketId,
        replyText.trim(),
        undefined,
        replyFile
      );
      if (res?.success && res.ticket) {
        triggerAdminHaptic('success');
        if (activeTicketIdRef.current === targetTicketId) {
          shouldForceScrollRef.current = true;
          setSelectedTicket(res.ticket);
          setMessages(res.messages || []);
          setReplyText('');
          setShowQuickReplies(false);
          clearAdminFile();
        }
        void loadTickets();
      } else {
        triggerAdminHaptic('error');
        addToast(res?.error || 'Failed to send reply.', 'error', 'Error');
      }
    } catch (err: any) {
      triggerAdminHaptic('error');
      addToast(err?.message || 'Failed to send reply.', 'error', 'Error');
    } finally {
      setIsSending(false);
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitReply();
  };

  const handleStatusChange = async (newStatus: SupportTicketStatus) => {
    if (!selectedTicket || isUpdatingStatus) return;
    const targetTicketId = selectedTicket.id;
    setIsUpdatingStatus(true);
    try {
      const res = await adminSupportApi.updateStatus(targetTicketId, newStatus);
      if (res?.success && res.ticket) {
        triggerAdminHaptic('success');
        if (activeTicketIdRef.current === targetTicketId) {
          setSelectedTicket(res.ticket);
          setMessages(res.messages || []);
          setPendingAction(null);
          setShowActionsSheet(false);
        }
        addToast(
          `Ticket #${targetTicketId} marked ${newStatus.replace('_', ' ')}`,
          'success',
          'Status Updated'
        );
        void loadTickets();
        void refreshUrgentBadges();
      } else {
        triggerAdminHaptic('error');
        addToast(res?.error || 'Could not update status.', 'error', 'Error');
      }
    } catch (err: any) {
      triggerAdminHaptic('error');
      addToast(err?.message || 'Could not update status.', 'error', 'Error');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleCopy = (val: string, label: string) => {
    navigator.clipboard?.writeText(val);
    triggerAdminHaptic('light');
    addToast(`${label} copied`, 'info', 'Copied');
  };

  // Build grouped message entries with date dividers and WhatsApp-style bubble grouping
  const groupedMessages = useMemo(() => {
    const items: Array<
      | { kind: 'date'; key: string; label: string }
      | {
          kind: 'msg';
          key: string;
          msg: SupportMessage;
          isFirstInGroup: boolean;
          isLastInGroup: boolean;
        }
    > = [];
    let lastDateKey = '';
    messages.forEach((m, idx) => {
      const dKey = getDateKey(m.created_at);
      if (dKey !== lastDateKey) {
        lastDateKey = dKey;
        const label = formatDateGroupLabel(m.created_at);
        if (label) {
          items.push({ kind: 'date', key: `date-${dKey}-${idx}`, label });
        }
      }
      const prev = idx > 0 ? messages[idx - 1] : null;
      const next = idx < messages.length - 1 ? messages[idx + 1] : null;
      const samePrev =
        prev &&
        prev.sender_role === m.sender_role &&
        getDateKey(prev.created_at) === dKey;
      const sameNext =
        next &&
        next.sender_role === m.sender_role &&
        getDateKey(next.created_at) === dKey;

      items.push({
        kind: 'msg',
        key: `msg-${m.id}`,
        msg: m,
        isFirstInGroup: !samePrev,
        isLastInGroup: !sameNext,
      });
    });
    return items;
  }, [messages]);

  const activeStatusMeta = selectedTicket
    ? STATUS_BADGE[selectedTicket.status] || STATUS_BADGE.open
    : null;

  return (
    <div className="w-full space-y-3 pb-[max(24px,env(safe-area-inset-bottom))]">
      {/* Queue Header & Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#14141d] border border-[#262630] rounded-2xl p-3.5">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#7c3aed]/20 border border-[#7c3aed]/30 flex items-center justify-center shrink-0">
            <LifeBuoy className="w-4 h-4 text-[#a78bfa]" strokeWidth={1.75} />
          </div>
          <div>
            <h2 className="text-sm font-extrabold text-white leading-tight">Support Desk</h2>
            <p className="text-[11px] text-[#a1a1aa]">
              Tap any ticket to open a full chat session
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {(['all', 'open', 'in_progress', 'resolved', 'closed'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => {
                triggerAdminHaptic('light');
                setStatusFilter(st);
              }}
              className={`min-h-[34px] px-2.5 py-1 rounded-xl text-[11px] font-bold capitalize cursor-pointer transition-all ${
                statusFilter === st
                  ? 'bg-[#7c3aed] text-white shadow-sm'
                  : 'bg-[#1b1b26] text-[#a1a1aa] hover:text-white border border-transparent'
              }`}
            >
              {st.replace('_', ' ')}
            </button>
          ))}
          <button
            type="button"
            onClick={() => void loadTickets()}
            aria-label="Refresh tickets"
            className="min-h-[36px] min-w-[36px] rounded-xl bg-[#1b1b26] text-[#a1a1aa] hover:text-white inline-flex items-center justify-center cursor-pointer"
            title="Refresh"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoadingList ? 'animate-spin' : ''}`} strokeWidth={1.75} />
          </button>
        </div>
      </div>

      {/* Unified Split Desk (List on left, Full-screen WhatsApp Chat Session on mobile) */}
      <div className="bg-[#14141d] border border-[#262630] rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[480px]">
        {/* Ticket Queue */}
        <div
          className={`lg:col-span-5 lg:border-r border-[#262630] flex flex-col lg:max-h-[76vh] ${
            isMobileFullscreenOpen ? 'hidden lg:flex' : 'flex'
          }`}
        >
          <div className="p-3 border-b border-[#262630]">
            <div className="relative">
              <Search className="w-4 h-4 text-[#71717a] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" strokeWidth={1.75} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search #ID, email, @user, order..."
                className="w-full min-h-[40px] bg-[#181822] border border-[#262630] rounded-xl pl-9 pr-9 py-2 text-base sm:text-xs text-white placeholder-[#71717a] focus:outline-none focus:border-[#7c3aed]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[32px] min-w-[32px] rounded-lg flex items-center justify-center text-[#71717a] hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" strokeWidth={1.75} />
                </button>
              )}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-[#20202b]">
            {isLoadingList ? (
              <div className="py-12 flex items-center justify-center gap-2 text-xs text-[#a1a1aa]">
                <Loader2 className="w-4 h-4 animate-spin text-[#a78bfa]" />
                <span>Loading tickets...</span>
              </div>
            ) : listError ? (
              <div className="py-10 px-4 text-center flex flex-col items-center gap-2.5">
                <p className="text-xs font-bold text-rose-400">Failed to load tickets</p>
                <p className="text-[11px] text-[#a1a1aa] max-w-xs">{listError}</p>
                <button
                  type="button"
                  onClick={() => void loadTickets()}
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-4 rounded-xl bg-[#7c3aed] text-white text-xs font-bold cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Retry</span>
                </button>
              </div>
            ) : filteredTickets.length === 0 ? (
              <div className="py-14 px-4 text-center space-y-2">
                <MessageSquare className="w-7 h-7 text-[#52525b] mx-auto" strokeWidth={1.5} />
                <p className="text-xs font-semibold text-[#a1a1aa]">No tickets match this filter.</p>
                {(searchQuery || statusFilter !== 'all') && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setStatusFilter('all');
                    }}
                    className="text-xs font-bold text-[#a78bfa] hover:underline cursor-pointer"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            ) : (
              filteredTickets.map((t) => {
                const st = STATUS_BADGE[t.status] || STATUS_BADGE.open;
                const isSelected = selectedTicket?.id === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      triggerAdminHaptic('light');
                      void openThread(t.id);
                    }}
                    className={`w-full px-3.5 py-3 text-left transition-colors cursor-pointer flex items-start gap-3 active:bg-[#7c3aed]/15 ${
                      isSelected ? 'bg-[#7c3aed]/15' : 'hover:bg-white/[0.03]'
                    }`}
                  >
                    {/* WhatsApp-style User Avatar */}
                    <div className="relative shrink-0 mt-0.5">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#7c3aed]/35 to-[#3b82f6]/25 border border-[#7c3aed]/35 flex items-center justify-center text-sm font-bold text-white">
                        {getUserInitial(t)}
                      </div>
                      <span
                        className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full ring-2 ring-[#14141d] ${st.dot}`}
                        title={st.label}
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[13px] font-bold text-white truncate">
                          {t.first_name || formatUserHandle(t)}
                        </span>
                        <span
                          className={`text-[10px] shrink-0 whitespace-nowrap font-medium ${
                            t.status === 'open' ? 'text-amber-400' : 'text-[#71717a]'
                          }`}
                        >
                          {formatRelativeTime(t.updated_at)}
                        </span>
                      </div>

                      <div className="text-xs text-[#d4d4d8] font-medium truncate mt-0.5">
                        {t.subject}
                      </div>

                      <div className="flex items-center justify-between gap-2 mt-1">
                        <span className="text-[11px] text-[#71717a] truncate">
                          {t.last_message || 'No messages yet'}
                        </span>
                        <div className="flex items-center gap-1 shrink-0">
                          <span className="text-[10px] font-mono text-[#a78bfa]">#{t.id}</span>
                          {t.category && (
                            <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-white/[0.06] text-[#a1a1aa]">
                              {CATEGORY_LABEL[t.category] || t.category}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Active Ticket Chat — True Full-Screen WhatsApp Session on Mobile, Docked Pane on Desktop */}
        <div
          className={
            isMobileFullscreenOpen
              ? 'fixed inset-0 z-50 h-[100dvh] w-full flex flex-col bg-[#0b0b0e] lg:static lg:z-auto lg:col-span-7 lg:h-[76vh] lg:bg-[#0d0d12]'
              : 'hidden lg:flex lg:col-span-7 flex-col lg:h-[76vh] bg-[#0d0d12]'
          }
        >
          {!selectedTicket ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center text-[#71717a] gap-2.5 p-6">
              <div className="w-14 h-14 rounded-2xl bg-[#181822] border border-[#262630] flex items-center justify-center">
                <MessageSquare className="w-6 h-6 text-[#a78bfa]/70" strokeWidth={1.6} />
              </div>
              <p className="text-sm font-semibold text-[#d4d4d8]">Select a support ticket</p>
              <p className="text-xs text-[#71717a] max-w-xs">
                Open any conversation on the left to start chatting with the user in real time.
              </p>
            </div>
          ) : (
            <>
              {/* WhatsApp-Style Compact Sticky Chat Header */}
              <header className="shrink-0 flex items-center justify-between gap-2 px-2 sm:px-3 pt-[max(10px,env(safe-area-inset-top))] lg:pt-2.5 pb-2.5 bg-[#14141d]/95 backdrop-blur-md border-b border-[#262630]">
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileShowChat(false);
                      setShowActionsSheet(false);
                      setPendingAction(null);
                    }}
                    aria-label="Back to ticket queue"
                    className="lg:hidden min-h-[42px] min-w-[42px] rounded-full hover:bg-white/[0.08] active:bg-white/[0.12] flex items-center justify-center text-white shrink-0 cursor-pointer"
                  >
                    <ArrowLeft className="w-5 h-5" strokeWidth={1.85} />
                  </button>

                  <div className="relative shrink-0">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#7c3aed] to-[#4f46e5] flex items-center justify-center text-sm font-bold text-white shadow-sm">
                      {getUserInitial(selectedTicket)}
                    </div>
                    {activeStatusMeta && (
                      <span
                        className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full ring-2 ring-[#14141d] ${activeStatusMeta.dot}`}
                      />
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowActionsSheet(true)}
                    className="min-w-0 flex-1 text-left cursor-pointer py-0.5"
                    title="Open ticket details & actions"
                  >
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="text-[13px] font-bold text-white truncate">
                        {selectedTicket.first_name || formatUserHandle(selectedTicket)}
                      </span>
                      <span className="text-[10px] font-mono text-[#a78bfa] shrink-0">
                        #{selectedTicket.id}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[10.5px] text-[#a1a1aa] truncate">
                      <span>{activeStatusMeta?.label}</span>
                      <span>·</span>
                      <span className="truncate">{formatUserHandle(selectedTicket)}</span>
                    </div>
                  </button>
                </div>

                {/* Right Header Controls */}
                <div className="flex items-center gap-0.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => void openThread(selectedTicket.id)}
                    aria-label="Refresh thread"
                    className="min-h-[40px] min-w-[40px] rounded-full hover:bg-white/[0.08] text-[#a1a1aa] hover:text-white flex items-center justify-center cursor-pointer"
                    title="Refresh thread"
                  >
                    <RefreshCw
                      className={`w-4 h-4 ${isLoadingThread ? 'animate-spin text-[#a78bfa]' : ''}`}
                      strokeWidth={1.75}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowActionsSheet(true)}
                    aria-label="Ticket options"
                    className="min-h-[40px] min-w-[40px] rounded-full hover:bg-white/[0.08] text-[#a1a1aa] hover:text-white flex items-center justify-center cursor-pointer"
                    title="Ticket actions"
                  >
                    <MoreVertical className="w-4 h-4" strokeWidth={1.85} />
                  </button>
                </div>
              </header>

              {/* Ticket Context Strip (Subject / Order ID / Quick View User) */}
              <div className="shrink-0 px-3 py-2 bg-[#12121a] border-b border-[#22222e] flex items-center justify-between gap-2 text-[11px]">
                <div className="min-w-0 flex-1 flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-white truncate min-w-0">
                    {selectedTicket.subject}
                  </span>
                  {selectedTicket.order_id && (
                    <button
                      type="button"
                      onClick={() => handleCopy(selectedTicket.order_id!, 'Order ID')}
                      className="inline-flex items-center gap-1 font-mono text-[10px] bg-[#7c3aed]/15 text-[#c4b5fd] border border-[#7c3aed]/30 px-1.5 py-0.5 rounded-md cursor-pointer hover:bg-[#7c3aed]/25 shrink-0"
                    >
                      <span>{selectedTicket.order_id}</span>
                      <Copy className="w-2.5 h-2.5" />
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMobileShowChat(false);
                    openUserInAdmin(String(selectedTicket.user_id));
                  }}
                  className="shrink-0 inline-flex items-center gap-1 text-[10px] font-bold text-[#c4b5fd] hover:text-white bg-[#7c3aed]/15 hover:bg-[#7c3aed]/30 border border-[#7c3aed]/30 px-2.5 py-1 rounded-lg cursor-pointer transition-colors"
                >
                  <User className="w-3 h-3" strokeWidth={1.8} />
                  <span>User</span>
                </button>
              </div>

              {threadError && (
                <div className="shrink-0 mx-3 mt-2 px-3 py-2 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-between gap-2 text-[11px] text-rose-400">
                  <span className="truncate">{threadError}</span>
                  <button
                    type="button"
                    onClick={() => void openThread(selectedTicket.id)}
                    className="font-bold underline shrink-0 cursor-pointer"
                  >
                    Retry
                  </button>
                </div>
              )}

              {/* Chat Message Stream (with subtle WhatsApp-style dark dot pattern) */}
              <div className="relative flex-1 min-h-0">
                <div
                  ref={messagesContainerRef}
                  onScroll={handleMessagesScroll}
                  className="h-full overflow-y-auto px-3 py-3 overscroll-contain"
                  style={{
                    backgroundColor: '#0c0c12',
                    backgroundImage:
                      'radial-gradient(rgba(167, 139, 250, 0.055) 1px, transparent 1px)',
                    backgroundSize: '18px 18px',
                  }}
                >
                  {isLoadingThread && messages.length === 0 ? (
                    <div className="h-full flex items-center justify-center gap-2 text-xs text-[#a1a1aa]">
                      <Loader2 className="w-4 h-4 animate-spin text-[#a78bfa]" />
                      <span>Loading conversation...</span>
                    </div>
                  ) : messages.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-xs text-[#71717a]">
                      No messages in this ticket yet.
                    </div>
                  ) : (
                    <div className="flex flex-col">
                      {groupedMessages.map((item) => {
                        if (item.kind === 'date') {
                          return (
                            <div
                              key={item.key}
                              className="flex justify-center my-3 sticky top-1 z-10 pointer-events-none"
                            >
                              <span className="px-3 py-1 rounded-full bg-[#181822]/90 backdrop-blur-sm border border-[#2a2a38] text-[10px] font-semibold text-[#a1a1aa] shadow-sm">
                                {item.label}
                              </span>
                            </div>
                          );
                        }

                        const { msg: m, isFirstInGroup, isLastInGroup } = item;
                        const isAdminMsg = m.sender_role === 'admin';
                        const bubbleTime = formatBubbleTime(m.created_at);

                        const bubbleRadius = isAdminMsg
                          ? `${isFirstInGroup ? 'rounded-tr-sm' : 'rounded-tr-2xl'} rounded-tl-2xl rounded-bl-2xl rounded-br-2xl`
                          : `${isFirstInGroup ? 'rounded-tl-sm' : 'rounded-tl-2xl'} rounded-tr-2xl rounded-br-2xl rounded-bl-2xl`;

                        return (
                          <div
                            key={item.key}
                            className={`flex flex-col ${isAdminMsg ? 'items-end' : 'items-start'} ${
                              isFirstInGroup ? 'mt-2.5' : 'mt-1'
                            }`}
                          >
                            <div
                              className={`max-w-[84%] sm:max-w-[75%] px-3 py-2 text-[13px] leading-[1.45] shadow-sm ${bubbleRadius} ${
                                isAdminMsg
                                  ? 'bg-[#5b21b6] text-white border border-[#7c3aed]/40'
                                  : 'bg-[#1b1b26] border border-[#2b2b3a] text-[#f4f4f5]'
                              }`}
                            >
                              {isFirstInGroup && !isAdminMsg && (
                                <div className="text-[10.5px] font-bold text-[#a78bfa] mb-0.5">
                                  {selectedTicket.first_name || 'User'}
                                </div>
                              )}
                              {m.message && (
                                <p className="whitespace-pre-wrap break-words select-text">
                                  {m.message}
                                </p>
                              )}
                              {m.attachment_url && (
                                <div className={m.message ? 'mt-1.5' : ''}>
                                  <SupportAttachmentImage
                                    attachmentUrl={m.attachment_url}
                                    onZoom={(u) => setZoomedImg(u)}
                                  />
                                </div>
                              )}
                              <div
                                className={`flex items-center justify-end gap-1 mt-1 text-[10px] leading-none ${
                                  isAdminMsg ? 'text-violet-200/80' : 'text-[#8e8ea0]'
                                }`}
                              >
                                <span>{bubbleTime}</span>
                                {isAdminMsg && (
                                  <CheckCheck className="w-3.5 h-3.5 text-emerald-300" strokeWidth={2} />
                                )}
                              </div>
                            </div>
                            {isLastInGroup && <div className="h-0.5" />}
                          </div>
                        );
                      })}
                      <div ref={chatEndRef} className="h-1" />
                    </div>
                  )}
                </div>

                {/* Floating Scroll-to-Bottom Button with Unread Counter */}
                {showScrollBottom && (
                  <button
                    type="button"
                    onClick={() => scrollToBottom('smooth')}
                    aria-label="Scroll to latest message"
                    className="absolute right-3 bottom-3 z-20 w-10 h-10 rounded-full bg-[#1f1f2d] hover:bg-[#2a2a3d] border border-[#34344a] text-white shadow-xl flex items-center justify-center cursor-pointer transition-transform active:scale-95"
                  >
                    <ChevronDown className="w-5 h-5" strokeWidth={2} />
                    {unreadWhileScrolled > 0 && (
                      <span className="absolute -top-1.5 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#22c55e] text-black text-[10px] font-extrabold flex items-center justify-center shadow">
                        {unreadWhileScrolled > 99 ? '99+' : unreadWhileScrolled}
                      </span>
                    )}
                  </button>
                )}
              </div>

              {/* Closed Ticket Notice */}
              {selectedTicket.status === 'closed' && (
                <div className="shrink-0 px-3 py-1.5 bg-zinc-900/90 border-t border-[#262630] flex items-center justify-between gap-2 text-[11px] text-[#a1a1aa]">
                  <span>This ticket is closed.</span>
                  <button
                    type="button"
                    disabled={isUpdatingStatus}
                    onClick={() => void handleStatusChange('open')}
                    className="text-[#a78bfa] font-bold hover:underline cursor-pointer disabled:opacity-50"
                  >
                    Reopen
                  </button>
                </div>
              )}

              {/* WhatsApp-Style Bottom Composer */}
              <form
                onSubmit={handleSendReply}
                className="shrink-0 px-2 sm:px-3 pt-2 pb-[max(10px,env(safe-area-inset-bottom))] lg:pb-2.5 bg-[#14141d] border-t border-[#262630] space-y-2"
              >
                {/* Attachment Preview */}
                {replyFile && (
                  <div className="flex items-start gap-2 px-1">
                    {replyPreview ? (
                      <div className="relative inline-block">
                        <img
                          src={replyPreview}
                          alt="Admin attachment preview"
                          className="max-h-20 rounded-xl border border-[#2e2e40] object-cover"
                        />
                        <button
                          type="button"
                          onClick={clearAdminFile}
                          aria-label="Remove attachment"
                          className="absolute -top-2 -right-2 min-h-[26px] min-w-[26px] rounded-full bg-rose-600 text-white flex items-center justify-center cursor-pointer shadow"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-[#181822] border border-[#262630] text-[11px] text-white">
                        <ImageIcon className="w-3.5 h-3.5 text-[#a78bfa]" />
                        <span className="truncate max-w-[200px]">{replyFile.name}</span>
                        <button type="button" onClick={clearAdminFile} className="text-rose-400 cursor-pointer">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Collapsible Quick Canned Replies Strip */}
                {showQuickReplies && (
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar px-1 pb-0.5">
                    {QUICK_REPLIES.map((chip) => (
                      <button
                        key={chip.label}
                        type="button"
                        onClick={() => {
                          triggerAdminHaptic('light');
                          setReplyText((prev) => (prev ? `${prev} ${chip.text}` : chip.text));
                          setShowQuickReplies(false);
                          textareaRef.current?.focus();
                        }}
                        className="min-h-[32px] px-3 rounded-full bg-[#1e1e2c] hover:bg-[#2a2a3e] border border-[#303046] text-[11px] font-semibold text-[#d4d4d8] hover:text-white whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                      >
                        {chip.label}
                      </button>
                    ))}
                  </div>
                )}

                {/* Composer Pill Row */}
                <div className="flex items-end gap-1.5 sm:gap-2">
                  <div className="flex-1 flex items-end bg-[#1d1d29] border border-[#2e2e40] focus-within:border-[#7c3aed] rounded-[24px] px-1.5 py-1 transition-colors min-h-[44px]">
                    <button
                      type="button"
                      onClick={() => {
                        triggerAdminHaptic('light');
                        setShowQuickReplies((v) => !v);
                      }}
                      aria-label="Toggle quick replies"
                      title="Quick replies"
                      className={`min-h-[36px] min-w-[36px] rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                        showQuickReplies
                          ? 'bg-[#7c3aed]/25 text-[#c4b5fd]'
                          : 'text-[#a1a1aa] hover:text-white'
                      }`}
                    >
                      <Zap className="w-[18px] h-[18px]" strokeWidth={1.8} />
                    </button>

                    <textarea
                      ref={textareaRef}
                      rows={1}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          void submitReply();
                        }
                      }}
                      placeholder="Message..."
                      className="flex-1 bg-transparent px-1.5 py-1.5 text-base sm:text-sm text-white placeholder-[#71717a] focus:outline-none resize-none leading-[1.35] max-h-[120px]"
                    />

                    <input
                      ref={replyFileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => handleSelectAdminFile(e.target.files?.[0] || null)}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => replyFileInputRef.current?.click()}
                      title="Attach screenshot"
                      aria-label="Attach screenshot"
                      className={`min-h-[36px] min-w-[36px] rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                        replyFile
                          ? 'bg-[#7c3aed]/25 text-[#c4b5fd]'
                          : 'text-[#a1a1aa] hover:text-white'
                      }`}
                    >
                      <ImageIcon className="w-[18px] h-[18px]" strokeWidth={1.8} />
                    </button>
                  </div>

                  {/* Circular WhatsApp-Style Send Button */}
                  <button
                    type="submit"
                    disabled={isSending || (!replyText.trim() && !replyFile)}
                    aria-label="Send reply"
                    className="h-[44px] w-[44px] rounded-full bg-[#7c3aed] hover:bg-[#6d28d9] text-white flex items-center justify-center shrink-0 shadow-lg shadow-[#7c3aed]/25 disabled:opacity-40 disabled:shadow-none active:scale-95 transition-all cursor-pointer"
                  >
                    {isSending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-[18px] h-[18px] -ml-0.5" strokeWidth={2} />
                    )}
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>

      {/* Ticket Actions Bottom Sheet (Clean alternative to cramped header dropdowns) */}
      {showActionsSheet && selectedTicket && (
        <div
          className="fixed inset-0 z-[65] bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => {
            if (!isUpdatingStatus) {
              setShowActionsSheet(false);
              setPendingAction(null);
            }
          }}
        >
          <div
            className="w-full sm:max-w-sm bg-[#16161f] border-t sm:border border-[#2b2b3d] rounded-t-2xl sm:rounded-2xl p-4 pb-[max(20px,env(safe-area-inset-bottom))] space-y-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-[#262635]">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-[#a78bfa]">
                    #{selectedTicket.id}
                  </span>
                  {activeStatusMeta && (
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${activeStatusMeta.cls}`}>
                      {activeStatusMeta.label}
                    </span>
                  )}
                </div>
                <h3 className="text-sm font-bold text-white mt-1 break-words">
                  {selectedTicket.subject}
                </h3>
                <p className="text-[11px] text-[#a1a1aa] mt-0.5">
                  {selectedTicket.first_name || 'User'} · {formatUserHandle(selectedTicket)} · ID {selectedTicket.user_id}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowActionsSheet(false);
                  setPendingAction(null);
                }}
                aria-label="Close ticket actions"
                className="min-h-[36px] min-w-[36px] rounded-xl text-[#a1a1aa] hover:text-white hover:bg-[#222230] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {pendingAction ? (
              <div className="p-3 rounded-xl bg-[#121218] border border-[#262635] space-y-2.5">
                <p className="text-xs text-[#d4d4d8]">
                  Mark ticket <span className="font-mono font-bold">#{selectedTicket.id}</span> as{' '}
                  <span className="font-bold text-white capitalize">{pendingAction}</span>?
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={isUpdatingStatus}
                    onClick={() => setPendingAction(null)}
                    className="min-h-[42px] rounded-xl bg-[#1e1e2a] border border-[#2c2c3c] text-xs font-semibold text-[#a1a1aa] hover:text-white cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={isUpdatingStatus}
                    onClick={() => void handleStatusChange(pendingAction)}
                    className={`min-h-[42px] rounded-xl text-xs font-bold text-white cursor-pointer disabled:opacity-50 ${
                      pendingAction === 'closed'
                        ? 'bg-red-600 hover:bg-red-500'
                        : 'bg-emerald-600 hover:bg-emerald-500'
                    }`}
                  >
                    {isUpdatingStatus ? 'Saving...' : 'Confirm'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={isUpdatingStatus}
                    onClick={() => {
                      setShowActionsSheet(false);
                      setMobileShowChat(false);
                      openUserInAdmin(String(selectedTicket.user_id));
                    }}
                    className="min-h-[44px] px-3 rounded-xl bg-[#7c3aed]/15 hover:bg-[#7c3aed]/25 border border-[#7c3aed]/30 text-xs font-bold text-[#c4b5fd] flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <User className="w-3.5 h-3.5" />
                    <span>View User</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopy(String(selectedTicket.user_id), 'User ID')}
                    className="min-h-[44px] px-3 rounded-xl bg-[#1e1e2a] hover:bg-[#282838] border border-[#2c2c3c] text-xs font-semibold text-white flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5 text-[#a1a1aa]" />
                    <span>Copy User ID</span>
                  </button>
                </div>

                <div className="pt-1">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#71717a] mb-1.5 px-0.5">
                    Update Status
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={isUpdatingStatus || selectedTicket.status === 'open'}
                      onClick={() => void handleStatusChange('open')}
                      className="min-h-[42px] rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-xs font-bold text-amber-300 disabled:opacity-40 cursor-pointer"
                    >
                      Open
                    </button>
                    <button
                      type="button"
                      disabled={isUpdatingStatus || selectedTicket.status === 'in_progress'}
                      onClick={() => void handleStatusChange('in_progress')}
                      className="min-h-[42px] rounded-xl bg-[#7c3aed]/20 hover:bg-[#7c3aed]/30 border border-[#7c3aed]/35 text-xs font-bold text-[#c4b5fd] disabled:opacity-40 cursor-pointer"
                    >
                      In Progress
                    </button>
                    <button
                      type="button"
                      disabled={isUpdatingStatus || selectedTicket.status === 'resolved'}
                      onClick={() => setPendingAction('resolved')}
                      className="min-h-[42px] rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-xs font-bold text-emerald-300 disabled:opacity-40 cursor-pointer"
                    >
                      Resolve
                    </button>
                    <button
                      type="button"
                      disabled={isUpdatingStatus || selectedTicket.status === 'closed'}
                      onClick={() => setPendingAction('closed')}
                      className="min-h-[42px] rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-xs font-bold text-red-300 disabled:opacity-40 cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Zoomed Screenshot Lightbox */}
      {zoomedImg && (
        <div
          onClick={() => setZoomedImg(null)}
          className="fixed inset-0 z-[70] bg-black/92 flex items-center justify-center p-4 pb-[max(16px,env(safe-area-inset-bottom))]"
        >
          <button
            type="button"
            onClick={() => setZoomedImg(null)}
            aria-label="Close zoomed screenshot"
            className="absolute top-[max(16px,env(safe-area-inset-top))] right-4 min-h-[44px] min-w-[44px] rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={zoomedImg}
            alt="Zoomed ticket attachment"
            onClick={(e) => e.stopPropagation()}
            className="max-w-full max-h-[85vh] rounded-2xl"
          />
        </div>
      )}
    </div>
  );
};
