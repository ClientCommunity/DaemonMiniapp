import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Image as ImageIcon,
  LifeBuoy,
  Loader2,
  MessageSquare,
  RefreshCw,
  Search,
  Send,
  X,
} from 'lucide-react';
import { adminSupportApi } from '../../../api/adminApi';
import { SupportAttachmentImage } from '../../support/SupportTicketsView';
import { SupportMessage, SupportTicket, SupportTicketStatus } from '../../../types';
import { useApp } from '../../../context/AppContext';
import { useAdmin } from '../../../context/AdminContext';
import { useAdminBackButton, useAdminOverlayBehavior, triggerAdminHaptic } from '../useAdminBackButton';

const STATUS_BADGE: Record<SupportTicketStatus, { label: string; cls: string }> = {
  open: { label: 'Open', cls: 'bg-amber-500/15 text-amber-400 border border-amber-500/25' },
  in_progress: { label: 'In Progress', cls: 'bg-[#7c3aed]/20 text-[#a78bfa] border border-[#7c3aed]/30' },
  resolved: { label: 'Resolved', cls: 'bg-emerald-500/15 text-[#22c55e] border border-emerald-500/25' },
  closed: { label: 'Closed', cls: 'bg-zinc-500/20 text-[#a1a1aa] border border-zinc-500/25' },
};

const formatMsgTime = (iso?: string): string => {
  if (!iso) return '';
  const ts = Date.parse(iso);
  if (isNaN(ts)) return iso.slice(0, 16).replace('T', ' ');
  return new Date(ts).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const formatRelativeTime = (iso?: string): string => {
  if (!iso) return '';
  const ts = Date.parse(iso);
  if (isNaN(ts)) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return 'just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay}d ago`;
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

const CATEGORY_LABEL: Record<string, string> = {
  order: 'Order',
  deposit: 'Deposit',
  general: 'General',
};

export const SupportTicketsTab: React.FC = () => {
  const { addToast, theme } = useApp();
  const { openUserInAdmin, activeAdminTab, refreshUrgentBadges } = useAdmin();
  const isLight = theme === 'light';
  const isIvory = theme === 'ivory';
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

  useAdminBackButton(activeAdminTab === 'tickets' && mobileShowChat, () => setMobileShowChat(false));
  const [pendingAction, setPendingAction] = useState<'resolved' | 'closed' | null>(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [replyFile, setReplyFile] = useState<File | null>(null);
  const [replyPreview, setReplyPreview] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [zoomedImg, setZoomedImg] = useState<string | null>(null);
  const shouldForceScrollRef = useRef(false);

  useAdminOverlayBehavior(Boolean(zoomedImg), () => setZoomedImg(null));
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const replyFileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      if (replyPreview) {
        window.URL.revokeObjectURL(replyPreview);
      }
    };
  }, [replyPreview]);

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
    setIsLoadingList(true);
    setListError(null);
    try {
      const res = await adminSupportApi.listTickets(statusFilter);
      if (res?.success && Array.isArray(res.tickets)) {
        setTickets(res.tickets);
      } else {
        setListError((res as { error?: string })?.error || 'Could not load support tickets.');
      }
    } catch (err: any) {
      setListError(err?.message || 'Network error while loading support tickets.');
    } finally {
      setIsLoadingList(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    void loadTickets();
  }, [loadTickets]);

  useEffect(() => {
    if (!zoomedImg) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomedImg(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [zoomedImg]);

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
    if (!silent) {
      setIsLoadingThread(true);
      setThreadError(null);
    }
    try {
      const res = await adminSupportApi.getTicket(ticketId);
      if (res?.success && res.ticket) {
        setSelectedTicket(res.ticket);
        setMessages(res.messages || []);
        setThreadError(null);
        if (!silent) {
          setPendingAction(null);
          setMobileShowChat(true);
        }
      } else if (!silent) {
        const msg = res?.error || 'Could not load ticket thread.';
        setThreadError(msg);
        addToast(msg, 'error', 'Error');
      }
    } catch (err: any) {
      if (!silent) {
        const msg = err?.message || 'Could not load ticket thread.';
        setThreadError(msg);
        addToast(msg, 'error', 'Error');
      }
    } finally {
      if (!silent) setIsLoadingThread(false);
    }
  }, [addToast]);

  useEffect(() => {
    if (activeAdminTab !== 'tickets' || !selectedTicket?.id || selectedTicket.status === 'closed') return;
    const id = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      if (typeof window !== 'undefined' && window.innerWidth < 1024 && !mobileShowChat) return;
      void openThread(selectedTicket.id, true);
    }, 5000);
    return () => clearInterval(id);
  }, [activeAdminTab, selectedTicket?.id, selectedTicket?.status, mobileShowChat, openThread]);

  useEffect(() => {
    const el = chatEndRef.current;
    if (!el) return;
    const container = el.parentElement;
    const isNearBottom =
      !container ||
      container.scrollHeight - container.scrollTop - container.clientHeight < 120;
    if (shouldForceScrollRef.current || isNearBottom) {
      shouldForceScrollRef.current = false;
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages.length]);

  const submitReply = async () => {
    if (!selectedTicket || isSending || (!replyText.trim() && !replyFile)) return;
    setIsSending(true);
    try {
      const res = await adminSupportApi.replyTicket(
        selectedTicket.id,
        replyText.trim(),
        undefined,
        replyFile
      );
      if (res?.success && res.ticket) {
        shouldForceScrollRef.current = true;
        triggerAdminHaptic('success');
        setSelectedTicket(res.ticket);
        setMessages(res.messages || []);
        setReplyText('');
        clearAdminFile();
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
    setIsUpdatingStatus(true);
    try {
      const res = await adminSupportApi.updateStatus(selectedTicket.id, newStatus);
      if (res?.success && res.ticket) {
        triggerAdminHaptic('success');
        setSelectedTicket(res.ticket);
        setMessages(res.messages || []);
        setPendingAction(null);
        addToast(`Ticket #${selectedTicket.id} marked ${newStatus.replace('_', ' ')}`, 'success', 'Status Updated');
        void loadTickets();
        void refreshUrgentBadges();
      } else {
        addToast(res?.error || 'Could not update status.', 'error', 'Error');
      }
    } catch (err: any) {
      addToast(err?.message || 'Could not update status.', 'error', 'Error');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  return (
    <div className="w-full space-y-3 pb-[max(24px,env(safe-area-inset-bottom))]">
      {/* Header & Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#14141d] border border-[#262630] rounded-2xl p-3.5">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#7c3aed]/20 flex items-center justify-center">
            <LifeBuoy className="w-4 h-4 text-[#a78bfa]" />
          </div>
          <div>
            <h2 className="text-sm font-extrabold text-white">Support Desk</h2>
            <p className="text-[11px] text-[#a1a1aa]">Search tickets, inspect screenshots &amp; reply in real time</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {(['all', 'open', 'in_progress', 'resolved', 'closed'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold capitalize cursor-pointer transition-all ${
                statusFilter === st
                  ? 'bg-[#7c3aed] text-white'
                  : 'bg-[#1b1b26] text-[#a1a1aa] hover:text-white'
              }`}
            >
              {st.replace('_', ' ')}
            </button>
          ))}
          <button
            type="button"
            onClick={() => void loadTickets()}
            className="p-2 rounded-xl bg-[#1b1b26] text-[#a1a1aa] hover:text-white cursor-pointer"
            title="Refresh"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoadingList ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Unified Split Desk */}
      <div className="bg-[#14141d] border border-[#262630] rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[480px]">
        {/* Ticket Queue (hidden on mobile when viewing a thread) */}
        <div
          className={`lg:col-span-5 lg:border-r border-[#262630] flex flex-col lg:max-h-[68vh] ${
            mobileShowChat ? 'hidden lg:flex' : 'flex'
          }`}
        >
          <div className="p-3 border-b border-[#262630]">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#71717a] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search #ID, email, @username, order..."
                className="w-full bg-[#181822] border border-[#262630] rounded-xl pl-8 pr-3 py-2 text-base sm:text-xs text-white placeholder-[#71717a] focus:outline-none focus:border-[#7c3aed]"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-[#262630]">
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
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#7c3aed] text-white text-xs font-bold cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Retry</span>
                </button>
              </div>
            ) : filteredTickets.length === 0 ? (
              <div className="py-12 text-center text-xs text-[#71717a]">
                No tickets match this filter.
              </div>
            ) : (
              filteredTickets.map((t) => {
                const st = STATUS_BADGE[t.status] || STATUS_BADGE.open;
                const isSelected = selectedTicket?.id === t.id;
                const rowHoverCls = isIvory
                  ? 'hover:bg-[#F7F6F2]'
                  : isLight
                  ? 'hover:bg-[#F5F2FF]'
                  : 'hover:bg-white/[0.03]';
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => void openThread(t.id)}
                    className={`w-full px-3.5 py-3 text-left transition-colors cursor-pointer ${
                      isSelected ? 'bg-[#7c3aed]/15' : rowHoverCls
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                        <span className="text-[11px] font-mono font-bold text-[#a78bfa]">#{t.id}</span>
                        <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${st.cls}`}>
                          {st.label}
                        </span>
                        <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded bg-white/[0.06] text-[#a1a1aa] border border-[#262630]">
                          {CATEGORY_LABEL[t.category] || t.category}
                        </span>
                        {t.order_id && (
                          <span className="text-[11px] font-mono text-[#d4d4d8] bg-white/[0.06] px-1.5 py-0.5 rounded truncate">
                            {t.order_id}
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-[#71717a] shrink-0 whitespace-nowrap">
                        {formatRelativeTime(t.updated_at)}
                      </span>
                    </div>
                    <div className="text-xs font-extrabold text-white truncate">{t.subject}</div>
                    <div className="flex items-center justify-between gap-2 mt-0.5">
                      {t.last_message ? (
                        <div className="text-[11px] text-[#a1a1aa] truncate">{t.last_message}</div>
                      ) : (
                        <span />
                      )}
                      <span className="text-[10px] text-[#71717a] shrink-0 truncate max-w-[140px]">
                        {formatUserHandle(t)}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Active Ticket Chat */}
        <div
          className={`lg:col-span-7 p-4 flex flex-col min-h-[420px] lg:max-h-[68vh] ${
            !mobileShowChat ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {!selectedTicket ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center text-[#71717a] gap-2">
              <MessageSquare className="w-8 h-8 opacity-60" />
              <p className="text-xs font-semibold">Select a ticket on the left to view &amp; reply</p>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#262630]">
                <div className="flex items-start gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={() => setMobileShowChat(false)}
                    className="lg:hidden mt-0.5 p-1.5 rounded-lg bg-[#181820] border border-[#262630] text-[#a1a1aa] hover:text-white shrink-0 cursor-pointer min-h-[36px] min-w-[36px] inline-flex items-center justify-center"
                    title="Back to queue"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-mono font-bold text-[#a78bfa]">#{selectedTicket.id}</span>
                      <span className="text-xs font-extrabold text-white truncate">{selectedTicket.subject}</span>
                      {selectedTicket.order_id && (
                        <span className="text-[10px] font-mono bg-[#7c3aed]/15 text-[#c084fc] px-2 py-0.5 rounded">
                          Order: {selectedTicket.order_id}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-[#a1a1aa] mt-0.5 flex items-center gap-2 flex-wrap">
                      <span>
                        User: {selectedTicket.first_name || 'User'} ({formatUserHandle(selectedTicket)}) · ID {selectedTicket.user_id}
                      </span>
                      <button
                        type="button"
                        onClick={() => openUserInAdmin(String(selectedTicket.user_id))}
                        className="text-[10px] font-bold text-[#a78bfa] hover:text-white bg-[#7c3aed]/15 hover:bg-[#7c3aed]/30 border border-[#7c3aed]/30 px-2 py-0.5 rounded-lg transition-colors cursor-pointer"
                      >
                        View User
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {pendingAction ? (
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10.5px] text-[#a1a1aa] font-semibold">
                        Mark {pendingAction}?
                      </span>
                      <button
                        type="button"
                        disabled={isUpdatingStatus}
                        onClick={() => void handleStatusChange(pendingAction)}
                        className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold text-white cursor-pointer disabled:opacity-50 ${
                          pendingAction === 'closed'
                            ? 'bg-red-600 hover:bg-red-500'
                            : 'bg-emerald-600 hover:bg-emerald-500'
                        }`}
                      >
                        {isUpdatingStatus ? 'Saving...' : 'Confirm'}
                      </button>
                      <button
                        type="button"
                        disabled={isUpdatingStatus}
                        onClick={() => setPendingAction(null)}
                        className="px-2 py-1.5 rounded-xl text-[11px] font-semibold bg-[#181820] border border-[#262630] text-[#a1a1aa] hover:text-white cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <>
                      {selectedTicket.status !== 'resolved' && selectedTicket.status !== 'closed' && (
                        <button
                          type="button"
                          onClick={() => setPendingAction('resolved')}
                          className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-emerald-600/20 hover:bg-emerald-600/30 text-[#22c55e] border border-emerald-500/30 cursor-pointer"
                        >
                          Resolve
                        </button>
                      )}
                      {selectedTicket.status !== 'closed' && (
                        <button
                          type="button"
                          onClick={() => setPendingAction('closed')}
                          className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-500/30 cursor-pointer"
                        >
                          Close
                        </button>
                      )}
                    </>
                  )}
                  <select
                    value={selectedTicket.status}
                    onChange={(e) => void handleStatusChange(e.target.value as SupportTicketStatus)}
                    className="bg-[#181820] border border-[#262630] rounded-xl px-2.5 py-1.5 text-base sm:text-xs font-bold text-white focus:outline-none"
                  >
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                    <option value="closed">Closed</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => void openThread(selectedTicket.id)}
                    className="p-2 rounded-xl bg-[#181820] text-[#a1a1aa] hover:text-white cursor-pointer"
                    title="Refresh thread"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isLoadingThread ? 'animate-spin' : ''}`} />
                  </button>
                </div>
              </div>

              {threadError && (
                <div className="mt-2 px-3 py-2 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-between gap-2 text-[11px] text-rose-400">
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

              <div className="flex-1 overflow-y-auto py-3 space-y-3">
                {messages.map((m) => {
                  const isAdminMsg = m.sender_role === 'admin';
                  const timeLabel = formatMsgTime(m.created_at);
                  return (
                    <div key={m.id} className={`flex flex-col ${isAdminMsg ? 'items-end' : 'items-start'}`}>
                      <span className="text-[10px] text-[#71717a] mb-1 px-1 flex items-center gap-1.5">
                        {isAdminMsg ? (
                          <>
                            <CheckCircle2 className="w-3 h-3 text-[#22c55e]" />
                            <span className="font-semibold">Admin</span>
                          </>
                        ) : (
                          <>
                            <Clock className="w-3 h-3" />
                            <span className="font-semibold">User</span>
                          </>
                        )}
                        {timeLabel && <span>· {timeLabel}</span>}
                      </span>
                      <div
                        className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                          isAdminMsg
                            ? 'bg-[#7c3aed] text-white rounded-br-sm'
                            : 'bg-[#1e1e2a] border border-[#2a2a38] text-[#e4e4e7] rounded-bl-sm'
                        }`}
                      >
                        <p className="whitespace-pre-wrap break-words">{m.message}</p>
                        {m.attachment_url && (
                          <SupportAttachmentImage
                            attachmentUrl={m.attachment_url}
                            onZoom={(u) => setZoomedImg(u)}
                          />
                        )}
                      </div>
                    </div>
                  );
                })}
                <div ref={chatEndRef} />
              </div>

              <form onSubmit={handleSendReply} className="pt-2 border-t border-[#262630] space-y-2">
                {replyFile && (
                  <div className="flex items-start gap-2">
                    {replyPreview ? (
                      <div className="relative inline-block">
                        <img
                          src={replyPreview}
                          alt="Admin attachment preview"
                          className="max-h-20 rounded-xl border border-[#262630] object-cover"
                        />
                        <button
                          type="button"
                          onClick={clearAdminFile}
                          aria-label="Remove attachment"
                          className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center cursor-pointer shadow"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#181822] border border-[#262630] text-[11px] text-white">
                        <ImageIcon className="w-3.5 h-3.5 text-[#a78bfa]" />
                        <span className="truncate max-w-[200px]">{replyFile.name}</span>
                        <button type="button" onClick={clearAdminFile} className="text-rose-400 cursor-pointer">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Quick Canned Replies */}
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                  {[
                    { label: 'Send UTR', text: 'Please share the exact 12-digit UTR / payment screenshot so we can verify this quickly.' },
                    { label: 'Checking', text: 'We are checking this with our team right now and will update you shortly.' },
                    { label: 'Refunded', text: 'This order has been refunded to your wallet balance. Please check your wallet history.' },
                  ].map((chip) => (
                    <button
                      key={chip.label}
                      type="button"
                      onClick={() => setReplyText((prev) => (prev ? `${prev} ${chip.text}` : chip.text))}
                      className="min-h-[32px] px-2.5 rounded-lg bg-[#181820] hover:bg-[#22222d] border border-[#262630] text-[11px] font-semibold text-[#a1a1aa] hover:text-white whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                    >
                      + {chip.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-end gap-2">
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
                    title="Attach screenshot (optional)"
                    aria-label="Attach screenshot"
                    className={`p-2.5 rounded-xl bg-[#181820] border border-[#262630] text-[#a78bfa] hover:text-white shrink-0 cursor-pointer ${
                      replyFile ? 'ring-2 ring-[#7c3aed]' : ''
                    }`}
                  >
                    <ImageIcon className="w-4 h-4" />
                  </button>
                  <textarea
                    rows={1}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        void submitReply();
                      }
                    }}
                    placeholder="Write an admin reply... (Enter to send)"
                    className="flex-1 bg-[#181820] border border-[#262630] rounded-xl px-3.5 py-2.5 text-base sm:text-xs text-white placeholder-[#71717a] focus:outline-none focus:ring-2 focus:ring-[#7c3aed]/50 resize-none max-h-24"
                  />
                  <button
                    type="submit"
                    disabled={isSending || (!replyText.trim() && !replyFile)}
                    className="px-4 py-2.5 rounded-xl bg-[#7c3aed] hover:bg-[#6d28d9] text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
                  >
                    {isSending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                    <span>Reply</span>
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>

      {zoomedImg && (
        <div
          onClick={() => setZoomedImg(null)}
          className="fixed inset-0 z-[70] bg-black/90 flex items-center justify-center p-4 pb-[max(16px,env(safe-area-inset-bottom))]"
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
