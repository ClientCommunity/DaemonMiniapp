import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  LifeBuoy,
  Loader2,
  MessageSquare,
  RefreshCw,
  Search,
  Send,
} from 'lucide-react';
import { adminSupportApi } from '../../../api/adminApi';
import { SupportAttachmentImage } from '../../support/SupportTicketsView';
import { SupportMessage, SupportTicket, SupportTicketStatus } from '../../../types';
import { useApp } from '../../../context/AppContext';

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

export const SupportTicketsTab: React.FC = () => {
  const { addToast } = useApp();
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isLoadingList, setIsLoadingList] = useState(true);

  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [isLoadingThread, setIsLoadingThread] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [zoomedImg, setZoomedImg] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const loadTickets = useCallback(async () => {
    setIsLoadingList(true);
    try {
      const res = await adminSupportApi.listTickets(statusFilter);
      if (res?.success && Array.isArray(res.tickets)) {
        setTickets(res.tickets);
      }
    } catch {
      // silent
    } finally {
      setIsLoadingList(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    void loadTickets();
  }, [loadTickets]);

  const filteredTickets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return tickets;
    return tickets.filter(
      (t) =>
        String(t.id).includes(q) ||
        String(t.user_id).includes(q) ||
        (t.username || '').toLowerCase().includes(q) ||
        (t.order_id || '').toLowerCase().includes(q) ||
        (t.subject || '').toLowerCase().includes(q) ||
        (t.last_message || '').toLowerCase().includes(q)
    );
  }, [tickets, searchQuery]);

  const openThread = useCallback(async (ticketId: number, silent = false) => {
    if (!silent) setIsLoadingThread(true);
    try {
      const res = await adminSupportApi.getTicket(ticketId);
      if (res?.success && res.ticket) {
        setSelectedTicket(res.ticket);
        setMessages(res.messages || []);
      }
    } catch {
      // silent
    } finally {
      if (!silent) setIsLoadingThread(false);
    }
  }, []);

  useEffect(() => {
    if (!selectedTicket?.id) return;
    const id = setInterval(() => {
      void openThread(selectedTicket.id, true);
    }, 5000);
    return () => clearInterval(id);
  }, [selectedTicket?.id, openThread]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const submitReply = async () => {
    if (!selectedTicket || isSending || !replyText.trim()) return;
    setIsSending(true);
    try {
      const res = await adminSupportApi.replyTicket(selectedTicket.id, replyText.trim());
      if (res?.success && res.ticket) {
        setSelectedTicket(res.ticket);
        setMessages(res.messages || []);
        setReplyText('');
        void loadTickets();
      } else {
        addToast(res?.error || 'Failed to send reply.', 'error', 'Error');
      }
    } catch (err: any) {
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
    if (!selectedTicket) return;
    try {
      const res = await adminSupportApi.updateStatus(selectedTicket.id, newStatus);
      if (res?.success && res.ticket) {
        setSelectedTicket(res.ticket);
        setMessages(res.messages || []);
        addToast(`Ticket #${selectedTicket.id} marked ${newStatus.replace('_', ' ')}`, 'success', 'Status Updated');
        void loadTickets();
      }
    } catch (err: any) {
      addToast(err?.message || 'Could not update status.', 'error', 'Error');
    }
  };

  return (
    <div className="w-full space-y-3 pb-10">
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
        {/* Ticket Queue */}
        <div className="lg:col-span-5 lg:border-r border-[#262630] flex flex-col max-h-[68vh]">
          <div className="p-3 border-b border-[#262630]">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#71717a] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search #ID, user ID, @username, order..."
                className="w-full bg-[#181822] border border-[#262630] rounded-xl pl-8 pr-3 py-2 text-xs text-white placeholder-[#71717a] focus:outline-none focus:border-[#7c3aed]"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-[#262630]">
            {isLoadingList ? (
              <div className="py-12 flex items-center justify-center gap-2 text-xs text-[#a1a1aa]">
                <Loader2 className="w-4 h-4 animate-spin text-[#a78bfa]" />
                <span>Loading tickets...</span>
              </div>
            ) : filteredTickets.length === 0 ? (
              <div className="py-12 text-center text-xs text-[#71717a]">
                No tickets match this filter.
              </div>
            ) : (
              filteredTickets.map((t) => {
                const st = STATUS_BADGE[t.status] || STATUS_BADGE.open;
                const isSelected = selectedTicket?.id === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => void openThread(t.id)}
                    className={`w-full px-3.5 py-3 text-left transition-colors cursor-pointer ${
                      isSelected ? 'bg-[#7c3aed]/15' : 'hover:bg-white/[0.03]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="text-[11px] font-mono font-bold text-[#a78bfa]">#{t.id}</span>
                        <span className={`text-[9.5px] font-bold px-2 py-0.5 rounded-full ${st.cls}`}>
                          {st.label}
                        </span>
                        {t.order_id && (
                          <span className="text-[9.5px] font-mono text-[#d4d4d8] bg-white/[0.06] px-1.5 py-0.5 rounded truncate">
                            {t.order_id}
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-[#71717a] shrink-0">
                        {t.username ? `@${t.username}` : `ID ${t.user_id}`}
                      </span>
                    </div>
                    <div className="text-xs font-extrabold text-white truncate">{t.subject}</div>
                    {t.last_message && (
                      <div className="text-[11px] text-[#a1a1aa] truncate mt-0.5">{t.last_message}</div>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Active Ticket Chat */}
        <div className="lg:col-span-7 p-4 flex flex-col min-h-[420px] max-h-[68vh]">
          {!selectedTicket ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center text-[#71717a] gap-2">
              <MessageSquare className="w-8 h-8 opacity-60" />
              <p className="text-xs font-semibold">Select a ticket on the left to view &amp; reply</p>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#262630]">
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
                  <div className="text-[11px] text-[#a1a1aa] mt-0.5">
                    User: {selectedTicket.first_name || 'User'} {selectedTicket.username ? `(@${selectedTicket.username})` : ''} · ID {selectedTicket.user_id}
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {selectedTicket.status !== 'resolved' && selectedTicket.status !== 'closed' && (
                    <button
                      type="button"
                      onClick={() => void handleStatusChange('resolved')}
                      className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-emerald-600/20 hover:bg-emerald-600/30 text-[#22c55e] border border-emerald-500/30 cursor-pointer"
                    >
                      Resolve
                    </button>
                  )}
                  {selectedTicket.status !== 'closed' && (
                    <button
                      type="button"
                      onClick={() => void handleStatusChange('closed')}
                      className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-500/30 cursor-pointer"
                    >
                      Close
                    </button>
                  )}
                  <select
                    value={selectedTicket.status}
                    onChange={(e) => void handleStatusChange(e.target.value as SupportTicketStatus)}
                    className="bg-[#181820] border border-[#262630] rounded-xl px-2.5 py-1.5 text-xs font-bold text-white focus:outline-none"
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

              <form onSubmit={handleSendReply} className="pt-2 border-t border-[#262630] flex items-end gap-2">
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
                  placeholder="Write an admin reply... (Enter to send, user also gets a Telegram ping)"
                  className="flex-1 bg-[#181820] border border-[#262630] rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-[#71717a] focus:outline-none focus:ring-2 focus:ring-[#7c3aed]/50 resize-none max-h-24"
                />
                <button
                  type="submit"
                  disabled={isSending || !replyText.trim()}
                  className="px-4 py-2.5 rounded-xl bg-[#7c3aed] hover:bg-[#6d28d9] text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
                >
                  {isSending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                  <span>Reply</span>
                </button>
              </form>
            </>
          )}
        </div>
      </div>

      {zoomedImg && (
        <div
          onClick={() => setZoomedImg(null)}
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
        >
          <img src={zoomedImg} alt="Zoomed ticket attachment" className="max-w-full max-h-[85vh] rounded-2xl" />
        </div>
      )}
    </div>
  );
};
