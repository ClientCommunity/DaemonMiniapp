import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  Clock,
  Image as ImageIcon,
  LifeBuoy,
  Loader2,
  Mail,
  MessageSquare,
  Plus,
  RefreshCw,
  Send,
  Upload,
  X,
} from 'lucide-react';
import { supportApi } from '../../api/endpoints';
import { isTelegramWebApp } from '../../api/client';
import { useApp } from '../../context/AppContext';
import { SupportMessage, SupportTicket, SupportTicketCategory, SupportTicketStatus } from '../../types';

const STATUS_BADGE: Record<SupportTicketStatus, { label: string; cls: string }> = {
  open: { label: 'Open', cls: 'bg-amber-500/15 text-amber-400' },
  in_progress: { label: 'In Progress', cls: 'bg-[#7c3aed]/20 text-[#a78bfa]' },
  resolved: { label: 'Resolved', cls: 'bg-emerald-500/15 text-[#22c55e]' },
  closed: { label: 'Closed', cls: 'bg-zinc-500/20 text-[#a1a1aa]' },
};

export const SupportAttachmentImage: React.FC<{
  attachmentUrl: string;
  onZoom?: (blobUrl: string) => void;
}> = ({ attachmentUrl, onZoom }) => {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    let localUrl: string | null = null;
    supportApi
      .fetchAttachmentBlobUrl(attachmentUrl)
      .then((u) => {
        if (!active) {
          window.URL.revokeObjectURL(u);
          return;
        }
        localUrl = u;
        setBlobUrl(u);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
      if (localUrl) window.URL.revokeObjectURL(localUrl);
    };
  }, [attachmentUrl]);

  if (failed) {
    return (
      <div className="mt-2 px-2.5 py-1.5 rounded-lg bg-black/20 text-[11px] text-[#a1a1aa] inline-flex items-center gap-1.5">
        <ImageIcon className="w-3.5 h-3.5" />
        <span>Screenshot unavailable</span>
      </div>
    );
  }
  if (!blobUrl) {
    return (
      <div className="mt-2 px-2.5 py-1.5 rounded-lg bg-black/20 text-[11px] text-[#a1a1aa] inline-flex items-center gap-1.5">
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
        <span>Loading screenshot...</span>
      </div>
    );
  }
  return (
    <img
      src={blobUrl}
      alt="Ticket attachment"
      onClick={() => onZoom?.(blobUrl)}
      className="mt-2 max-h-48 rounded-xl border border-white/10 object-cover cursor-pointer hover:opacity-90 transition-opacity"
    />
  );
};

interface SupportTicketsViewProps {
  initialOrderId?: string | null;
  onConsumedInitialOrder?: () => void;
  onConnectEmail?: () => void;
}

export const SupportTicketsView: React.FC<SupportTicketsViewProps> = ({
  initialOrderId,
  onConsumedInitialOrder,
  onConnectEmail,
}) => {
  const { history, addToast, theme, user } = useApp();
  const isLight = theme === 'light';
  const isIvory = theme === 'ivory';
  const isTg = isTelegramWebApp();

  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [emailConnected, setEmailConnected] = useState<boolean>(Boolean(user?.email));
  const [isCheckingEmail, setIsCheckingEmail] = useState<boolean>(!user?.email);
  const [connectedEmail, setConnectedEmail] = useState<string | null>(user?.email || null);
  const [isLoadingList, setIsLoadingList] = useState(true);
  const [view, setView] = useState<'list' | 'create' | 'chat'>('list');

  // Create Ticket state
  const [ticketType, setTicketType] = useState<'order' | 'general'>('general');
  const [category, setCategory] = useState<SupportTicketCategory>('general');
  const [selectedOrderId, setSelectedOrderId] = useState<string>('');
  const [subject, setSubject] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [screenshotFile, setScreenshotFile] = useState<File | null>(null);
  const [screenshotPreview, setScreenshotPreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Active Chat state
  const [activeTicket, setActiveTicket] = useState<SupportTicket | null>(null);
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [isLoadingThread, setIsLoadingThread] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [replyFile, setReplyFile] = useState<File | null>(null);
  const [isSendingReply, setIsSendingReply] = useState(false);
  const [isStartingBotHandoff, setIsStartingBotHandoff] = useState(false);
  const [confirmClose, setConfirmClose] = useState(false);
  const [isClosingTicket, setIsClosingTicket] = useState(false);
  const [zoomedImg, setZoomedImg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const replyFileInputRef = useRef<HTMLInputElement | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const recentOrders = useMemo(() => {
    return history
      .filter((h) => h.id && !String(h.id).startsWith('ACT_'))
      .slice(0, 25);
  }, [history]);

  const loadTickets = useCallback(async () => {
    setIsLoadingList(true);
    try {
      const res = await supportApi.listTickets();
      if (res?.success && Array.isArray(res.tickets)) {
        setTickets(res.tickets);
        if (typeof res.email_connected === 'boolean') {
          setEmailConnected(res.email_connected);
        }
        if (res.connected_email !== undefined) {
          setConnectedEmail(res.connected_email);
        }
      }
    } catch {
      // silent
    } finally {
      setIsLoadingList(false);
      setIsCheckingEmail(false);
    }
  }, []);

  useEffect(() => {
    void loadTickets();
  }, [loadTickets]);

  // If navigated from HistoryView with an orderId, open Create form pre-filled
  useEffect(() => {
    if (initialOrderId) {
      setTicketType('order');
      setCategory('order');
      setSelectedOrderId(initialOrderId);
      setSubject(`Issue with Order ${initialOrderId}`);
      setView('create');
      onConsumedInitialOrder?.();
    }
  }, [initialOrderId, onConsumedInitialOrder]);

  const openTicketChat = useCallback(async (ticketId: number, silent = false) => {
    if (!silent) setIsLoadingThread(true);
    try {
      const res = await supportApi.getTicket(ticketId);
      if (res?.success && res.ticket) {
        setActiveTicket(res.ticket);
        setMessages(res.messages || []);
        setConfirmClose(false);
        setView('chat');
      } else if (!silent) {
        addToast(res?.error || 'Could not load ticket.', 'error', 'Error');
      }
    } catch (err: any) {
      if (!silent) addToast(err?.message || 'Could not load ticket.', 'error', 'Error');
    } finally {
      if (!silent) setIsLoadingThread(false);
    }
  }, [addToast]);

  // Poll active ticket chat every 5s so admin replies & bot screenshots appear automatically
  useEffect(() => {
    if (view !== 'chat' || !activeTicket?.id) return;
    const id = setInterval(() => {
      void openTicketChat(activeTicket.id, true);
    }, 5000);
    return () => clearInterval(id);
  }, [view, activeTicket?.id, openTicketChat]);

  useEffect(() => {
    if (view === 'chat') {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages.length, view]);

  useEffect(() => {
    return () => {
      if (screenshotPreview) {
        window.URL.revokeObjectURL(screenshotPreview);
      }
    };
  }, [screenshotPreview]);

  const handleSelectWebsiteFile = (file: File | null, isReply = false) => {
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
    if (isReply) {
      setReplyFile(file);
    } else {
      if (screenshotPreview) {
        window.URL.revokeObjectURL(screenshotPreview);
      }
      setScreenshotFile(file);
      const url = window.URL.createObjectURL(file);
      setScreenshotPreview(url);
    }
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    const subj = subject.trim();
    const msg = message.trim();
    if (subj.length < 3) {
      addToast('Please enter a short subject (min 3 characters).', 'warning', 'Subject Required');
      return;
    }
    if (msg.length < 3) {
      addToast('Please describe your issue (min 3 characters).', 'warning', 'Message Required');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await supportApi.createTicket({
        subject: subj,
        message: msg,
        category: ticketType === 'order' ? 'order' : category,
        order_id: ticketType === 'order' ? selectedOrderId.trim() || null : null,
        screenshot: !isTg ? screenshotFile : null,
      });

      if (res?.success && res.ticket) {
        addToast(`Ticket #${res.ticket.id} created!`, 'success', 'Ticket Submitted');
        setSubject('');
        setMessage('');
        setSelectedOrderId('');
        setScreenshotFile(null);
        setScreenshotPreview(null);
        setActiveTicket(res.ticket);
        setMessages(res.messages || []);
        setConfirmClose(false);
        setView('chat');
        void loadTickets();
      } else {
        if (res?.code === 'EMAIL_REQUIRED') {
          setEmailConnected(false);
        }
        addToast(res?.error || 'Failed to submit support ticket.', 'error', 'Submit Failed');
      }
    } catch (err: any) {
      addToast(err?.message || 'Failed to submit support ticket.', 'error', 'Submit Failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket || isSendingReply) return;
    if (!replyText.trim() && !replyFile) return;

    setIsSendingReply(true);
    try {
      const res = await supportApi.replyTicket(activeTicket.id, {
        message: replyText.trim(),
        screenshot: !isTg ? replyFile : null,
      });
      if (res?.success && res.ticket) {
        setActiveTicket(res.ticket);
        setMessages(res.messages || []);
        setReplyText('');
        setReplyFile(null);
      } else {
        addToast(res?.error || 'Failed to send reply.', 'error', 'Error');
      }
    } catch (err: any) {
      addToast(err?.message || 'Failed to send reply.', 'error', 'Error');
    } finally {
      setIsSendingReply(false);
    }
  };

  const handleBotHandoff = async (ticketId: number) => {
    if (isStartingBotHandoff) return;
    setIsStartingBotHandoff(true);
    try {
      const res = await supportApi.botHandoff(ticketId);
      if (res?.success) {
        addToast(
          'Bot chat is ready! Send your screenshot photo in the bot chat (or skip).',
          'info',
          'Attach via Bot'
        );
        if (res.bot_url) {
          const tg = (window as any).Telegram?.WebApp;
          if (tg?.openTelegramLink) {
            tg.openTelegramLink(res.bot_url);
          } else {
            window.open(res.bot_url, '_blank');
          }
        }
      } else {
        addToast(res?.error || 'Could not start bot upload.', 'error', 'Error');
      }
    } catch (err: any) {
      addToast(err?.message || 'Could not start bot upload.', 'error', 'Error');
    } finally {
      setIsStartingBotHandoff(false);
    }
  };

  const cardBg = isLight
    ? 'bg-white border border-slate-200 shadow-sm'
    : 'bg-[#14141d] border border-[#262630]';

  const handleCloseTicket = async () => {
    if (!activeTicket || isClosingTicket) return;
    setIsClosingTicket(true);
    try {
      const res = await supportApi.closeTicket(activeTicket.id, 'closed');
      if (res?.success && res.ticket) {
        setActiveTicket(res.ticket);
        if (res.messages) setMessages(res.messages);
        setConfirmClose(false);
        addToast(`Ticket #${activeTicket.id} closed.`, 'success', 'Ticket Closed');
      } else {
        addToast(res?.error || 'Failed to close ticket.', 'error', 'Error');
      }
    } catch (err: any) {
      addToast(err?.message || 'Failed to close ticket.', 'error', 'Error');
    } finally {
      setIsClosingTicket(false);
    }
  };

  // --------------------------------------------------------------------------
  // VIEW: CREATE TICKET
  // --------------------------------------------------------------------------
  if (view === 'create') {
    if (isCheckingEmail) {
      return (
        <div className={`p-6 rounded-2xl flex items-center justify-center gap-2 text-xs text-[#a1a1aa] ${cardBg}`}>
          <Loader2 className="w-4 h-4 animate-spin text-[#a78bfa]" />
          <span>Checking account eligibility...</span>
        </div>
      );
    }

    if (!emailConnected) {
      return (
        <div className="w-full flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setView('list')}
              className="btn-25d-secondary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Tickets</span>
            </button>
            <span className="text-xs font-extrabold text-white">Email Required</span>
          </div>

          <div className={`p-5 rounded-2xl text-center flex flex-col items-center gap-3 ${cardBg}`}>
            <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${
              isIvory ? 'bg-[#ECFDF5] text-[#14532D]' : isLight ? 'bg-violet-100 text-[#7c3aed]' : 'bg-[#7c3aed]/15 text-[#a78bfa]'
            }`}>
              <Mail className="w-5 h-5" />
            </div>
            <div className="space-y-1 max-w-xs">
              <h4 className="text-sm font-extrabold text-white">Connect &amp; Verify Email First</h4>
              <p className="text-[11px] text-[#a1a1aa] leading-relaxed">
                To prevent spam and ensure you receive support updates, please connect and verify an email address on your account before creating a support ticket.
              </p>
            </div>
            {onConnectEmail && (
              <button
                type="button"
                onClick={onConnectEmail}
                className="btn-25d-primary inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold cursor-pointer"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Connect &amp; Verify Email</span>
              </button>
            )}
          </div>
        </div>
      );
    }

    return (
      <div className="w-full flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setView('list')}
            className="btn-25d-secondary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Tickets</span>
          </button>
          <span className="text-xs font-extrabold text-white">New Support Ticket</span>
        </div>

        <form onSubmit={handleCreateSubmit} className={`p-4 rounded-2xl flex flex-col gap-3.5 ${cardBg}`}>
          {/* Type Switch: Order Issue vs General Support */}
          <div>
            <label className="block text-[11px] font-bold text-[#a1a1aa] uppercase tracking-wider mb-1.5">
              Ticket Type
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setTicketType('order');
                  setCategory('order');
                }}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  ticketType === 'order' ? 'btn-25d-primary' : 'btn-25d-secondary text-[#a1a1aa]'
                }`}
              >
                Order Reference
              </button>
              <button
                type="button"
                onClick={() => {
                  setTicketType('general');
                  setCategory('general');
                }}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  ticketType === 'general' ? 'btn-25d-primary' : 'btn-25d-secondary text-[#a1a1aa]'
                }`}
              >
                General Support
              </button>
            </div>
          </div>

          {ticketType === 'order' ? (
            <div className="flex flex-col gap-2">
              <label className="block text-[11px] font-bold text-[#a1a1aa] uppercase tracking-wider">
                Select Recent Order or Enter Order ID
              </label>
              {recentOrders.length > 0 && (
                <select
                  value={selectedOrderId}
                  onChange={(e) => setSelectedOrderId(e.target.value)}
                  className="w-full bg-[#181820] border border-[#262630] rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-[#7c3aed]/50"
                >
                  <option value="">-- Pick an order (or type below) --</option>
                  {recentOrders.map((ord) => (
                    <option key={ord.id} value={ord.id}>
                      #{ord.id} · {ord.title} ({ord.status})
                    </option>
                  ))}
                </select>
              )}
              <input
                type="text"
                value={selectedOrderId}
                onChange={(e) => setSelectedOrderId(e.target.value)}
                placeholder="Order ID (e.g. ORD_1234 or S3_9981)"
                className="w-full bg-[#181820] border border-[#262630] rounded-xl px-3 py-2.5 text-xs text-white placeholder-[#71717a] focus:outline-none focus:ring-2 focus:ring-[#7c3aed]/50"
              />
            </div>
          ) : (
            <div>
              <label className="block text-[11px] font-bold text-[#a1a1aa] uppercase tracking-wider mb-1.5">
                Category
              </label>
              <div className="flex items-center gap-2">
                {(['general', 'deposit'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize cursor-pointer ${
                      category === cat ? 'btn-25d-primary' : 'btn-25d-secondary text-[#a1a1aa]'
                    }`}
                  >
                    {cat === 'deposit' ? 'Deposit / Balance' : 'General Question'}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="block text-[11px] font-bold text-[#a1a1aa] uppercase tracking-wider mb-1.5">
              Subject
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Brief summary of your issue..."
              maxLength={160}
              className="w-full bg-[#181820] border border-[#262630] rounded-xl px-3 py-2.5 text-xs text-white placeholder-[#71717a] focus:outline-none focus:ring-2 focus:ring-[#7c3aed]/50"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[#a1a1aa] uppercase tracking-wider mb-1.5">
              Details
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
              maxLength={2000}
              placeholder="Describe the error or issue in detail..."
              className="w-full bg-[#181820] border border-[#262630] rounded-xl px-3 py-2.5 text-xs text-white placeholder-[#71717a] focus:outline-none focus:ring-2 focus:ring-[#7c3aed]/50 resize-none"
            />
          </div>

          {/* Optional Screenshot Section */}
          <div>
            <label className="block text-[11px] font-bold text-[#a1a1aa] uppercase tracking-wider mb-1.5">
              Error Screenshot <span className="text-[#71717a] font-normal">(Optional — you can skip)</span>
            </label>

            {isTg ? (
              <div className="p-3 rounded-xl bg-[#181820] border border-[#262630] text-[11px] text-[#a1a1aa]">
                Submit your ticket first, then you can optionally attach a screenshot directly via the Telegram Bot chat (or skip).
              </div>
            ) : (
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => handleSelectWebsiteFile(e.target.files?.[0] || null, false)}
                  className="hidden"
                />
                {screenshotPreview ? (
                  <div className="relative inline-block">
                    <img
                      src={screenshotPreview}
                      alt="Screenshot preview"
                      className="max-h-36 rounded-xl border border-[#262630] object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setScreenshotFile(null);
                        setScreenshotPreview(null);
                      }}
                      className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-[#ef4444] text-white flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="btn-25d-secondary w-full py-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Upload className="w-4 h-4 text-[#a78bfa]" />
                    <span>Upload Screenshot (JPG, PNG, WebP · Optional)</span>
                  </button>
                )}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-25d-primary w-full py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            <span>{isSubmitting ? 'Submitting...' : 'Submit Support Ticket'}</span>
          </button>
        </form>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // VIEW: TICKET CHAT THREAD
  // --------------------------------------------------------------------------
  if (view === 'chat' && activeTicket) {
    const stInfo = STATUS_BADGE[activeTicket.status] || STATUS_BADGE.open;
    const isClosed = activeTicket.status === 'closed';

    return (
      <div className="w-full flex flex-col gap-2.5">
        {/* Chat Header */}
        <div className={`p-3 rounded-2xl flex items-center justify-between gap-2 ${cardBg}`}>
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => {
                setView('list');
                void loadTickets();
              }}
              className="btn-25d-secondary p-2 rounded-xl shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-mono font-bold text-[#a78bfa]">
                  #{activeTicket.id}
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${stInfo.cls}`}>
                  {stInfo.label}
                </span>
                {activeTicket.order_id && (
                  <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                    isIvory ? 'bg-[#F7F6F2] text-[#6B7280] border border-[#E8E6E0]' : isLight ? 'bg-slate-100 text-[#64748b]' : 'text-[#a1a1aa] bg-white/[0.06]'
                  }`}>
                    Order: {activeTicket.order_id}
                  </span>
                )}
              </div>
              <span className="text-xs font-extrabold text-white truncate">
                {activeTicket.subject}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {!isClosed && (
              confirmClose ? (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={isClosingTicket}
                    onClick={() => void handleCloseTicket()}
                    className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-red-600 hover:bg-red-700 text-white cursor-pointer disabled:opacity-50"
                  >
                    {isClosingTicket ? 'Closing...' : 'Confirm Close'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClose(false)}
                    className="btn-25d-secondary px-2 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClose(true)}
                  className="btn-25d-secondary px-2.5 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer"
                  title="Close this ticket"
                >
                  Close
                </button>
              )
            )}
            <button
              type="button"
              onClick={() => void openTicketChat(activeTicket.id)}
              className="btn-25d-secondary p-2 rounded-xl shrink-0 cursor-pointer"
              title="Refresh messages"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingThread ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Mini App Optional Bot Screenshot Handoff Bar */}
        {isTg && !isClosed && (
          <div className="px-3 py-2 rounded-xl bg-[#7c3aed]/10 border border-[#7c3aed]/30 flex items-center justify-between gap-2">
            <span className={`text-[11px] ${isIvory ? 'text-[#111827]' : isLight ? 'text-[#211536]' : 'text-[#d4d4d8]'}`}>
              Need to send an error screenshot? <span className="text-[#a1a1aa]">(Optional)</span>
            </span>
            <button
              type="button"
              onClick={() => void handleBotHandoff(activeTicket.id)}
              disabled={isStartingBotHandoff}
              className="btn-25d-primary inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-bold shrink-0 cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>{isStartingBotHandoff ? 'Opening...' : 'Attach via Bot'}</span>
            </button>
          </div>
        )}

        {/* Messages Thread */}
        <div className={`p-3 rounded-2xl flex flex-col gap-2.5 max-h-[52vh] overflow-y-auto ${cardBg}`}>
          {messages.map((m) => {
            const isUser = m.sender_role === 'user';
            return (
              <div key={m.id} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
                <span className="text-[10px] text-[#71717a] mb-0.5 px-1">
                  {isUser ? 'You' : 'Support Admin'}
                </span>
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    isUser
                      ? 'bg-[#7c3aed] text-white rounded-br-sm'
                      : isLight
                      ? 'bg-slate-100 text-slate-900 rounded-bl-sm'
                      : 'bg-[#1e1e2a] text-[#e4e4e7] rounded-bl-sm'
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

        {/* Reply Bar */}
        {isClosed ? (
          <div className="p-3 rounded-xl bg-zinc-500/10 text-center text-xs text-[#a1a1aa]">
            This ticket is closed. Open a new ticket if you need further help.
          </div>
        ) : (
          <form onSubmit={handleSendReply} className="flex items-center gap-2">
            {!isTg && (
              <>
                <input
                  ref={replyFileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => handleSelectWebsiteFile(e.target.files?.[0] || null, true)}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => replyFileInputRef.current?.click()}
                  title="Attach screenshot (optional)"
                  className={`btn-25d-secondary p-2.5 rounded-xl shrink-0 cursor-pointer ${
                    replyFile ? 'ring-2 ring-[#7c3aed]' : ''
                  }`}
                >
                  <ImageIcon className="w-4 h-4 text-[#a78bfa]" />
                </button>
              </>
            )}

            <input
              type="text"
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder={replyFile ? `Reply (${replyFile.name})...` : 'Write a message...'}
              className="flex-1 bg-[#181820] border border-[#262630] rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-[#71717a] focus:outline-none focus:ring-2 focus:ring-[#7c3aed]/50"
            />
            <button
              type="submit"
              disabled={isSendingReply || (!replyText.trim() && !replyFile)}
              className="btn-25d-primary p-2.5 rounded-xl shrink-0 disabled:opacity-40 cursor-pointer"
            >
              {isSendingReply ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </button>
          </form>
        )}

        {zoomedImg && (
          <div
            onClick={() => setZoomedImg(null)}
            className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          >
            <img src={zoomedImg} alt="Zoomed screenshot" className="max-w-full max-h-[85vh] rounded-2xl" />
          </div>
        )}
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // VIEW: TICKET LIST
  // --------------------------------------------------------------------------
  return (
    <div className="w-full flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <LifeBuoy className="w-4 h-4 text-[#a78bfa]" />
          <div>
            <h3 className="text-sm font-extrabold text-white">Support Tickets</h3>
            <p className="text-[11px] text-[#a1a1aa]">
              {connectedEmail ? `Connected: ${connectedEmail}` : 'Connect & verify email to raise a ticket'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setView('create')}
          className="btn-25d-primary inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Ticket</span>
        </button>
      </div>

      {isLoadingList ? (
        <div className={`p-6 rounded-2xl flex items-center justify-center gap-2 text-xs text-[#a1a1aa] ${cardBg}`}>
          <Loader2 className="w-4 h-4 animate-spin text-[#a78bfa]" />
          <span>Loading tickets...</span>
        </div>
      ) : tickets.length === 0 ? (
        <div className={`p-6 rounded-2xl text-center flex flex-col items-center gap-2 ${cardBg}`}>
          <MessageSquare className="w-7 h-7 text-[#71717a]" />
          <p className="text-xs font-bold text-white">No support tickets yet</p>
          <p className="text-[11px] text-[#a1a1aa] max-w-xs">
            Having an issue with an order, deposit, or general question? Open a ticket and chat directly with an admin.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {tickets.map((t) => {
            const st = STATUS_BADGE[t.status] || STATUS_BADGE.open;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => void openTicketChat(t.id)}
                className={`p-3.5 rounded-2xl text-left flex items-center justify-between gap-3 transition-all hover:border-[#7c3aed]/50 cursor-pointer ${cardBg}`}
              >
                <div className="flex flex-col min-w-0 gap-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[11px] font-mono font-bold text-[#a78bfa]">#{t.id}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${st.cls}`}>
                      {st.label}
                    </span>
                    {t.order_id && (
                      <span className="text-[10px] font-mono text-[#a1a1aa] bg-white/[0.06] px-1.5 py-0.5 rounded">
                        {t.order_id}
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-extrabold text-white truncate">{t.subject}</span>
                  {t.last_message && (
                    <span className="text-[11px] text-[#a1a1aa] truncate">{t.last_message}</span>
                  )}
                </div>
                <div className="flex flex-col items-end shrink-0 gap-1 text-[10px] text-[#71717a]">
                  {t.status === 'resolved' ? (
                    <CheckCircle2 className="w-4 h-4 text-[#22c55e]" />
                  ) : (
                    <Clock className="w-4 h-4 text-[#a1a1aa]" />
                  )}
                  <span>{t.message_count || 1} msg</span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
