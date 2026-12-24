import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  Clock,
  Image as ImageIcon,
  Loader2,
  Mail,
  MessageSquare,
  Plus,
  RefreshCw,
  Search,
  Send,
  Upload,
  X,
} from 'lucide-react';
import { supportApi } from '../../api/endpoints';
import { isTelegramWebApp } from '../../api/client';
import { useApp } from '../../context/AppContext';
import { useDashboardSection } from '../common/DashboardPage';
import { SupportMessage, SupportTicket, SupportTicketCategory, SupportTicketStatus } from '../../types';

const getStatusBadge = (status: SupportTicketStatus, isIvory: boolean, isLight: boolean) => {
  switch (status) {
    case 'open':
      return {
        label: 'Open',
        cls: isIvory
          ? 'bg-amber-50 text-amber-800 border border-amber-200'
          : isLight
          ? 'bg-amber-50 text-amber-700 border border-amber-200'
          : 'bg-amber-500/15 text-amber-400 border border-amber-500/25',
      };
    case 'in_progress':
      return {
        label: 'In Progress',
        cls: isIvory
          ? 'bg-emerald-50 text-[#14532D] border border-emerald-200'
          : isLight
          ? 'bg-violet-50 text-[#7c3aed] border border-violet-200'
          : 'bg-[#7c3aed]/20 text-[#c4b5fd] border border-[#7c3aed]/30',
      };
    case 'resolved':
      return {
        label: 'Resolved',
        cls: isIvory || isLight
          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
          : 'bg-emerald-500/15 text-[#22c55e] border border-emerald-500/25',
      };
    case 'closed':
    default:
      return {
        label: 'Closed',
        cls: isIvory || isLight
          ? 'bg-gray-100 text-gray-600 border border-gray-200'
          : 'bg-zinc-500/20 text-zinc-400 border border-zinc-500/25',
      };
  }
};

const formatShortTime = (iso?: string): string => {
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
      <div className="mt-2 px-2.5 py-1.5 rounded-lg bg-white/15 border border-white/20 text-[11px] inline-flex items-center gap-1.5">
        <ImageIcon className="w-3.5 h-3.5 shrink-0" />
        <span>Screenshot unavailable</span>
      </div>
    );
  }
  if (!blobUrl) {
    return (
      <div className="mt-2 px-2.5 py-1.5 rounded-lg bg-white/15 border border-white/20 text-[11px] inline-flex items-center gap-1.5">
        <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
        <span>Loading screenshot...</span>
      </div>
    );
  }
  return (
    <img
      src={blobUrl}
      alt="Ticket attachment"
      onClick={() => onZoom?.(blobUrl)}
      className="mt-2 max-h-48 rounded-xl border border-white/20 object-cover cursor-pointer hover:opacity-90 transition-opacity"
    />
  );
};

interface SupportTicketsViewProps {
  initialOrderId?: string | null;
  onConsumedInitialOrder?: () => void;
  onConnectEmail?: () => void;
}

const TOPIC_OPTIONS: { key: string; id: SupportTicketCategory; label: string; type: 'order' | 'general'; hint: string }[] = [
  { key: 'order', id: 'order', label: 'Order Issue', type: 'order', hint: 'OTP, session, or refund' },
  { key: 'deposit', id: 'deposit', label: 'Deposit / Wallet', type: 'general', hint: 'UPI, USDT, or balance' },
  { key: 'account', id: 'general', label: 'Account & Sync', type: 'general', hint: 'Login, merge, or email' },
  { key: 'general', id: 'general', label: 'General Help', type: 'general', hint: 'Other questions' },
];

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
  const [listError, setListError] = useState<string | null>(null);
  const [view, setView] = useState<'list' | 'create' | 'chat'>('list');
  useDashboardSection(view);
  const [listFilter, setListFilter] = useState<'all' | 'active' | 'closed'>('all');
  const [listSearch, setListSearch] = useState('');

  // Create Ticket state
  const [ticketType, setTicketType] = useState<'order' | 'general'>('general');
  const [category, setCategory] = useState<SupportTicketCategory>('general');
  const [selectedOrderId, setSelectedOrderId] = useState<string>('');
  const [subject, setSubject] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [formErrors, setFormErrors] = useState<{ subject?: string; message?: string }>({});
  const [screenshotFile, setScreenshotFile] = useState<File | null>(null);
  const [screenshotPreview, setScreenshotPreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [selectedTopicKey, setSelectedTopicKey] = useState<string>('general');
  const [activeTicket, setActiveTicket] = useState<SupportTicket | null>(null);
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [isLoadingThread, setIsLoadingThread] = useState(false);
  const [threadError, setThreadError] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [replyFile, setReplyFile] = useState<File | null>(null);
  const [replyPreview, setReplyPreview] = useState<string | null>(null);
  const [isSendingReply, setIsSendingReply] = useState(false);
  const [isStartingBotHandoff, setIsStartingBotHandoff] = useState(false);
  const [confirmClose, setConfirmClose] = useState(false);
  const [isClosingTicket, setIsClosingTicket] = useState(false);
  const [isReopeningTicket, setIsReopeningTicket] = useState(false);
  const [supportUnreadCount, setSupportUnreadCount] = useState<number>(0);
  const [zoomedImg, setZoomedImg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const replyFileInputRef = useRef<HTMLInputElement | null>(null);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);
  const isNearBottomRef = useRef<boolean>(true);
  const lastTicketIdRef = useRef<number | null>(null);

  const recentOrders = useMemo(() => {
    return history
      .filter((h) => h.id && !String(h.id).startsWith('ACT_'))
      .slice(0, 25);
  }, [history]);

  const filteredTickets = useMemo(() => {
    const q = listSearch.trim().toLowerCase();
    return tickets.filter((t) => {
      if (listFilter === 'active' && (t.status === 'closed' || t.status === 'resolved')) return false;
      if (listFilter === 'closed' && t.status !== 'closed' && t.status !== 'resolved') return false;
      if (!q) return true;
      return (
        String(t.id).includes(q) ||
        (t.subject || '').toLowerCase().includes(q) ||
        (t.order_id || '').toLowerCase().includes(q) ||
        (t.last_message || '').toLowerCase().includes(q)
      );
    });
  }, [tickets, listFilter, listSearch]);

  const loadTickets = useCallback(async () => {
    setIsLoadingList(true);
    setListError(null);
    try {
      const res = await supportApi.listTickets();
      if (res?.success && Array.isArray(res.tickets)) {
        setTickets(res.tickets);
        if (typeof res.unread_count === 'number') {
          setSupportUnreadCount(res.unread_count);
        }
        if (typeof res.email_connected === 'boolean') {
          setEmailConnected(res.email_connected);
        }
        if (res.connected_email !== undefined) {
          setConnectedEmail(res.connected_email);
        }
      } else {
        setListError(res?.error || 'Could not load support tickets. Please try again.');
      }
    } catch (err: any) {
      setListError(err?.message || 'Network error while loading support tickets.');
    } finally {
      setIsLoadingList(false);
      setIsCheckingEmail(false);
    }
  }, []);

  useEffect(() => {
    void loadTickets();
  }, [loadTickets]);

  // Listen for Telegram native BackButton event when inside chat/create sub-view
  useEffect(() => {
    try {
      sessionStorage.setItem('krish_support_subview', view);
    } catch {}
    const onSupportBack = (e: Event) => {
      if (view === 'chat' || view === 'create') {
        e.preventDefault();
        setView('list');
        if (view === 'chat') {
          void loadTickets();
        }
      }
    };
    window.addEventListener('krish_support_back', onSupportBack);
    return () => {
      window.removeEventListener('krish_support_back', onSupportBack);
    };
  }, [view, loadTickets]);

  useEffect(() => {
    return () => {
      try {
        sessionStorage.removeItem('krish_support_subview');
      } catch {}
    };
  }, []);

  // Escape key closes zoomed image lightbox
  useEffect(() => {
    if (!zoomedImg) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomedImg(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [zoomedImg]);

  const openTicketChat = useCallback(async (ticketId: number, silent = false) => {
    if (!silent) {
      setIsLoadingThread(true);
      setThreadError(null);
    }
    try {
      const res = await supportApi.getTicket(ticketId);
      if (res?.success && res.ticket) {
        setActiveTicket(res.ticket);
        setMessages(res.messages || []);
        setThreadError(null);
        if (!silent) {
          setConfirmClose(false);
          setView('chat');
        }
      } else if (!silent) {
        const msg = res?.error || 'Could not load ticket.';
        setThreadError(msg);
        addToast(msg, 'error', 'Error');
      }
    } catch (err: any) {
      if (!silent) {
        const msg = err?.message || 'Could not load ticket.';
        setThreadError(msg);
        addToast(msg, 'error', 'Error');
      }
    } finally {
      if (!silent) setIsLoadingThread(false);
    }
  }, [addToast]);

  // Consume deep-link ?ticket=<id> stored by App.tsx
  useEffect(() => {
    const consumeDeepLink = () => {
      try {
        const raw = sessionStorage.getItem('krish_open_ticket_id');
        if (!raw) return;
        sessionStorage.removeItem('krish_open_ticket_id');
        const tid = Number(raw.trim());
        if (Number.isInteger(tid) && tid > 0) {
          void openTicketChat(tid);
        }
      } catch {}
    };
    consumeDeepLink();
    window.addEventListener('krish_open_support', consumeDeepLink);
    return () => window.removeEventListener('krish_open_support', consumeDeepLink);
  }, [openTicketChat]);

  // Pre-fill create flow when navigated from HistoryView/ReceiptDrawer
  useEffect(() => {
    if (!initialOrderId) return;
    const rawId = String(initialOrderId).trim();
    const matched = history.find((h) => String(h.id) === rawId);
    const isActivity = rawId.startsWith('ACT_');
    const isDeposit = matched?.category === 'deposit';
    const isTransfer = matched?.category === 'transfer';

    if (isDeposit) {
      setSelectedTopicKey('deposit');
      setTicketType('general');
      setCategory('deposit');
      setSelectedOrderId('');
      setSubject(`Issue with Deposit ${rawId}`);
    } else if (isTransfer || isActivity) {
      setSelectedTopicKey('account');
      setTicketType('general');
      setCategory('general');
      setSelectedOrderId('');
      setSubject(isActivity ? 'Issue with account activity' : `Issue with Transfer ${rawId}`);
    } else {
      setSelectedTopicKey('order');
      setTicketType('order');
      setCategory('order');
      setSelectedOrderId(rawId);
      setSubject(`Issue with Order ${rawId}`);
    }
    setFormErrors({});
    setView('create');
    onConsumedInitialOrder?.();
  }, [initialOrderId, history, onConsumedInitialOrder]);

  // Smart 5s polling: pause when tab hidden, ticket closed, or mobile on list view
  useEffect(() => {
    if (!activeTicket?.id || view === 'create' || activeTicket.status === 'closed') return;
    const id = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      if (view === 'list' && typeof window !== 'undefined' && window.innerWidth < 1024) return;
      void openTicketChat(activeTicket.id, true);
    }, 5000);
    return () => clearInterval(id);
  }, [view, activeTicket?.id, activeTicket?.status, openTicketChat]);

  useEffect(() => {
    if (!activeTicket?.id || view === 'create') return;
    const switchedTicket = lastTicketIdRef.current !== activeTicket.id;
    if (switchedTicket) {
      lastTicketIdRef.current = activeTicket.id;
      isNearBottomRef.current = true;
    }
    const thread = chatScrollRef.current;
    if (!thread || !isNearBottomRef.current) return;
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    thread.scrollTo({
      top: thread.scrollHeight,
      behavior: switchedTicket || reduceMotion ? 'auto' : 'smooth',
    });
  }, [messages.length, activeTicket?.id, view]);

  useEffect(() => {
    return () => {
      if (screenshotPreview) {
        window.URL.revokeObjectURL(screenshotPreview);
      }
    };
  }, [screenshotPreview]);

  useEffect(() => {
    return () => {
      if (replyPreview) {
        window.URL.revokeObjectURL(replyPreview);
      }
    };
  }, [replyPreview]);

  const handleSelectWebsiteFile = (file: File | null, isReply = false) => {
    if (isReply && replyFileInputRef.current) {
      replyFileInputRef.current.value = '';
    }
    if (!isReply && fileInputRef.current) {
      fileInputRef.current.value = '';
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
    if (isReply) {
      if (replyPreview) {
        window.URL.revokeObjectURL(replyPreview);
      }
      setReplyFile(file);
      setReplyPreview(window.URL.createObjectURL(file));
    } else {
      if (screenshotPreview) {
        window.URL.revokeObjectURL(screenshotPreview);
      }
      setScreenshotFile(file);
      setScreenshotPreview(window.URL.createObjectURL(file));
    }
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    const subj = subject.trim();
    const msg = message.trim();
    const nextErrors: { subject?: string; message?: string } = {};
    if (subj.length < 3) {
      nextErrors.subject = 'Please enter a short subject (min 3 characters).';
    }
    if (msg.length < 3) {
      nextErrors.message = 'Please describe your issue (min 3 characters).';
    }
    if (Object.keys(nextErrors).length > 0) {
      setFormErrors(nextErrors);
      addToast(nextErrors.subject || nextErrors.message || 'Please fix form errors.', 'warning', 'Check Form');
      return;
    }
    setFormErrors({});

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
        addToast(`Ticket #${res.ticket.id} created! We typically reply within a few hours.`, 'success', 'Ticket Submitted');
        setSubject('');
        setMessage('');
        setFormErrors({});
        setSelectedOrderId('');
        setScreenshotFile(null);
        setScreenshotPreview(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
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

  const submitReply = async () => {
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
        if (replyPreview) {
          window.URL.revokeObjectURL(replyPreview);
          setReplyPreview(null);
        }
        if (replyFileInputRef.current) replyFileInputRef.current.value = '';
        void loadTickets();
      } else {
        addToast(res?.error || 'Failed to send reply.', 'error', 'Error');
      }
    } catch (err: any) {
      addToast(err?.message || 'Failed to send reply.', 'error', 'Error');
    } finally {
      setIsSendingReply(false);
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitReply();
  };

  const handleBotHandoff = async (ticketId: number) => {
    if (isStartingBotHandoff) return;
    setIsStartingBotHandoff(true);
    try {
      const res = await supportApi.botHandoff(ticketId);
      if (res?.success) {
        addToast('Bot chat is ready! Send your screenshot photo in the bot chat.', 'info', 'Attach via Bot');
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

  const handleCloseTicket = async () => {
    if (!activeTicket || isClosingTicket) return;
    setIsClosingTicket(true);
    try {
      const res = await supportApi.closeTicket(activeTicket.id, 'closed');
      if (res?.success && res.ticket) {
        setActiveTicket(res.ticket);
        if (res.messages) setMessages(res.messages);
        setConfirmClose(false);
        void loadTickets();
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

  const handleReopenTicket = async () => {
    if (!activeTicket || isReopeningTicket) return;
    setIsReopeningTicket(true);
    try {
      const res = await supportApi.reopenTicket(activeTicket.id);
      if (res?.success && res.ticket) {
        setActiveTicket(res.ticket);
        if (Array.isArray(res.messages)) {
          setMessages(res.messages);
        }
        addToast(res.message || `Ticket #${activeTicket.id} reopened.`, 'success', 'Reopened');
        void loadTickets();
      } else {
        addToast(res?.error || 'Could not reopen ticket.', 'error', 'Error');
      }
    } catch (err: any) {
      addToast(err?.message || 'Could not reopen ticket.', 'error', 'Error');
    } finally {
      setIsReopeningTicket(false);
    }
  };

  // Theme tokens
  const shellCls = isIvory
    ? 'bg-[#FFFFFF] border border-[#E8E6E0] shadow-sm'
    : isLight
    ? 'bg-white border border-[#E5DCF4] shadow-sm'
    : 'bg-[#14141d] border border-[#262630]';
  const subSurfaceCls = isIvory
    ? 'bg-[#F7F6F2] border-[#E8E6E0]'
    : isLight
    ? 'bg-[#FAF8FF] border-[#E5DCF4]'
    : 'bg-[#181822] border-[#262630]';
  const borderCls = isIvory ? 'border-[#E8E6E0]' : isLight ? 'border-[#E5DCF4]' : 'border-[#262630]';
  const titleCls = isIvory ? 'text-[#111827]' : isLight ? 'text-[#211536]' : 'text-white';
  const mutedCls = isIvory ? 'text-[#6B7280]' : isLight ? 'text-[#74638B]' : 'text-[#a1a1aa]';
  const accentTextCls = isIvory ? 'text-[#14532D]' : isLight ? 'text-[#7C3AED]' : 'text-[#a78bfa]';
  const primaryBtnCls = isIvory
    ? 'bg-[#14532D] hover:bg-[#166534] text-white'
    : 'bg-[#7C3AED] hover:bg-[#6D28D9] text-white';
  const secondaryBtnCls = isIvory
    ? 'bg-[#F7F6F2] hover:bg-[#EFECE4] border border-[#E8E6E0] text-[#111827]'
    : isLight
    ? 'bg-[#FAF8FF] hover:bg-[#F1EBFF] border border-[#E5DCF4] text-[#211536]'
    : 'bg-[#1c1c28] hover:bg-[#242434] border border-[#2a2a38] text-[#e4e4e7]';
  const inputCls = isIvory
    ? 'bg-[#F7F6F2] border border-[#E8E6E0] text-[#111827] placeholder-[#9CA3AF] focus:border-[#14532D] focus:ring-2 focus:ring-[#14532D]/15'
    : isLight
    ? 'bg-[#FAF8FF] border border-[#E5DCF4] text-[#211536] placeholder-[#A494B8] focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/15'
    : 'bg-[#181822] border border-[#2a2a38] text-white placeholder-[#71717a] focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/25';

  // Reusable Create Ticket Pane
  const renderCreatePane = () => {
    if (isCheckingEmail) {
      return (
        <div className="flex-1 flex items-center justify-center p-8 gap-2 text-xs">
          <Loader2 className={`w-4 h-4 animate-spin ${accentTextCls}`} />
          <span className={mutedCls}>Checking account eligibility...</span>
        </div>
      );
    }

    if (listError && !user?.email) {
      return (
        <div className="flex-1 flex flex-col">
          <div className={`px-4 py-3 border-b ${borderCls} flex items-center justify-between gap-2`}>
            <button
              type="button"
              onClick={() => setView('list')}
              className={`lg:hidden inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${secondaryBtnCls}`}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
            <span className={`text-xs font-bold ${titleCls}`}>Connection Error</span>
            <button
              type="button"
              onClick={() => setView('list')}
              className={`hidden lg:inline-flex px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${secondaryBtnCls}`}
            >
              Cancel
            </button>
          </div>
          <div className="flex-1 p-6 flex flex-col items-center justify-center text-center gap-3">
            <div className="space-y-1 max-w-xs">
              <h4 className={`text-sm font-extrabold ${titleCls}`}>Could Not Verify Account</h4>
              <p className={`text-xs leading-relaxed ${mutedCls}`}>{listError}</p>
            </div>
            <button
              type="button"
              onClick={() => void loadTickets()}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${primaryBtnCls}`}
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
          </div>
        </div>
      );
    }

    if (!emailConnected) {
      return (
        <div className="flex-1 flex flex-col">
          <div className={`px-4 py-3 border-b ${borderCls} flex items-center justify-between gap-2`}>
            <button
              type="button"
              onClick={() => setView('list')}
              className={`lg:hidden inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${secondaryBtnCls}`}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
            <span className={`text-xs font-bold ${titleCls}`}>Email Verification Required</span>
            <button
              type="button"
              onClick={() => setView('list')}
              className={`hidden lg:inline-flex px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${secondaryBtnCls}`}
            >
              Cancel
            </button>
          </div>
          <div className="flex-1 p-6 flex flex-col items-center justify-center text-center gap-3">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
              isIvory ? 'bg-[#ECFDF5] text-[#14532D]' : isLight ? 'bg-violet-100 text-[#7C3AED]' : 'bg-[#7c3aed]/15 text-[#a78bfa]'
            }`}>
              <Mail className="w-5 h-5" />
            </div>
            <div className="space-y-1 max-w-xs">
              <h4 className={`text-sm font-extrabold ${titleCls}`}>Connect &amp; Verify Email First</h4>
              <p className={`text-xs leading-relaxed ${mutedCls}`}>
                Please connect and verify an email address on your account before creating a support ticket so we can notify you of replies.
              </p>
            </div>
            {onConnectEmail && (
              <button
                type="button"
                onClick={onConnectEmail}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold cursor-pointer ${primaryBtnCls}`}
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
      <div className="flex-1 flex flex-col min-h-0">
        <div className={`px-4 py-3 border-b ${borderCls} flex items-center justify-between gap-2 shrink-0`}>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setView('list')}
              className={`lg:hidden inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${secondaryBtnCls}`}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
            <div>
              <h4 className={`text-sm font-extrabold ${titleCls}`}>New Support Ticket</h4>
              <p className={`text-[11px] ${mutedCls}`}>Select a topic and describe your issue clearly</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setView('list')}
            className={`hidden lg:inline-flex px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${secondaryBtnCls}`}
          >
            Cancel
          </button>
        </div>

        <form onSubmit={handleCreateSubmit} className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Step 1: Topic Chips */}
          <div>
            <label className={`block text-[11px] font-bold uppercase tracking-wider mb-2 ${mutedCls}`}>
              1. Choose Topic
            </label>
            <div className="grid grid-cols-2 gap-2">
              {TOPIC_OPTIONS.map((opt) => {
                const selected = selectedTopicKey === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => {
                      setSelectedTopicKey(opt.key);
                      setCategory(opt.id);
                      setTicketType(opt.type);
                      if (opt.type !== 'order') {
                        setSelectedOrderId('');
                        if (subject.startsWith('Issue with Order ')) {
                          setSubject('');
                        }
                      }
                    }}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      selected
                        ? isIvory
                          ? 'bg-[#ECFDF5] border-[#14532D] text-[#14532D]'
                          : isLight
                          ? 'bg-violet-50 border-[#7C3AED] text-[#7C3AED]'
                          : 'bg-[#7c3aed]/15 border-[#7c3aed] text-white'
                        : `${subSurfaceCls} border ${titleCls} opacity-85 hover:opacity-100`
                    }`}
                  >
                    <div className="text-xs font-bold">{opt.label}</div>
                    <div className={`text-[10px] mt-0.5 ${selected ? 'opacity-80' : mutedCls}`}>{opt.hint}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Order Picker when Order Issue */}
          {ticketType === 'order' && (
            <div>
              <label className={`block text-[11px] font-bold uppercase tracking-wider mb-1.5 ${mutedCls}`}>
                Related Order
              </label>
              {recentOrders.length > 0 && (
                <select
                  value={selectedOrderId}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSelectedOrderId(val);
                    if (val && (!subject.trim() || subject.startsWith('Issue with Order '))) {
                      setSubject(`Issue with Order ${val}`);
                    }
                  }}
                  className={`w-full rounded-xl px-3 py-2.5 text-xs focus:outline-none mb-2 ${inputCls}`}
                >
                  <option value="">-- Select from recent orders (optional) --</option>
                  {recentOrders.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.id} · {o.title} ({o.status})
                    </option>
                  ))}
                </select>
              )}
              <input
                type="text"
                value={selectedOrderId}
                onChange={(e) => setSelectedOrderId(e.target.value)}
                placeholder="Or type Order ID (e.g. ORD_101329)"
                className={`w-full rounded-xl px-3 py-2 text-xs font-mono focus:outline-none ${inputCls}`}
              />
            </div>
          )}

          {/* Subject */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className={`text-[11px] font-bold uppercase tracking-wider ${mutedCls}`}>
                2. Subject
              </label>
              <span className={`text-[10px] font-mono ${mutedCls}`}>{subject.length}/160</span>
            </div>
            <input
              type="text"
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value);
                if (formErrors.subject) setFormErrors((prev) => ({ ...prev, subject: undefined }));
              }}
              maxLength={160}
              placeholder="Short summary (e.g. OTP not received / Deposit pending)"
              className={`w-full rounded-xl px-3.5 py-2.5 text-xs focus:outline-none ${inputCls} ${
                formErrors.subject ? '!border-rose-500' : ''
              }`}
            />
            {formErrors.subject && (
              <p className="text-[11px] text-rose-500 mt-1">{formErrors.subject}</p>
            )}
          </div>

          {/* Message */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className={`text-[11px] font-bold uppercase tracking-wider ${mutedCls}`}>
                3. Message
              </label>
              <span className={`text-[10px] font-mono ${mutedCls}`}>{message.length}/2000</span>
            </div>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (formErrors.message) setFormErrors((prev) => ({ ...prev, message: undefined }));
              }}
              maxLength={2000}
              placeholder="Explain what happened and include any relevant details..."
              className={`w-full rounded-xl px-3.5 py-2.5 text-xs focus:outline-none resize-none ${inputCls} ${
                formErrors.message ? '!border-rose-500' : ''
              }`}
            />
            {formErrors.message && (
              <p className="text-[11px] text-rose-500 mt-1">{formErrors.message}</p>
            )}
          </div>

          {/* Optional Screenshot */}
          <div>
            <label className={`block text-[11px] font-bold uppercase tracking-wider mb-1.5 ${mutedCls}`}>
              Screenshot <span className="font-normal normal-case">(Optional)</span>
            </label>
            {isTg ? (
              <div className={`p-3 rounded-xl border text-[11px] ${subSurfaceCls} ${mutedCls}`}>
                After submitting, you can tap <strong>Attach via Bot</strong> inside the ticket chat to send a screenshot directly.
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
                      className={`max-h-36 rounded-xl border object-cover ${borderCls}`}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setScreenshotFile(null);
                        setScreenshotPreview(null);
                        if (fileInputRef.current) fileInputRef.current.value = '';
                      }}
                      className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-rose-600 text-white flex items-center justify-center cursor-pointer shadow"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className={`w-full py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer ${secondaryBtnCls}`}
                  >
                    <Upload className={`w-4 h-4 ${accentTextCls}`} />
                    <span>Attach Screenshot (JPG, PNG, WebP)</span>
                  </button>
                )}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className={`w-full py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer shadow-sm ${primaryBtnCls}`}
          >
            {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            <span>{isSubmitting ? 'Submitting...' : 'Submit Ticket & Open Chat'}</span>
          </button>
        </form>
      </div>
    );
  };

  // Reusable Chat Pane
  const renderChatPane = () => {
    if (!activeTicket) {
      return (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center gap-3">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
            isIvory ? 'bg-[#F7F6F2] text-[#14532D]' : isLight ? 'bg-violet-50 text-[#7C3AED]' : 'bg-white/[0.04] text-[#a78bfa]'
          }`}>
            <MessageSquare className="w-6 h-6" />
          </div>
          <div className="space-y-1 max-w-xs">
            <h4 className={`text-sm font-extrabold ${titleCls}`}>Select a Conversation</h4>
            <p className={`text-xs ${mutedCls}`}>
              Pick a ticket on the left to view replies, or start a new support ticket. We typically reply within a few hours.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setView('create')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${primaryBtnCls}`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Ticket</span>
          </button>
        </div>
      );
    }

    const stInfo = getStatusBadge(activeTicket.status, isIvory, isLight);
    const isClosed = activeTicket.status === 'closed';

    return (
      <div className="flex-1 flex flex-col min-h-0">
        {/* Sticky Chat Header */}
        <div className={`px-3.5 py-2.5 border-b ${borderCls} flex items-center justify-between gap-2 shrink-0`}>
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => {
                setView('list');
                void loadTickets();
              }}
              className={`lg:hidden p-1.5 rounded-lg shrink-0 cursor-pointer ${secondaryBtnCls}`}
              title="Back to tickets"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className={`text-[11px] font-mono font-bold ${accentTextCls}`}>#{activeTicket.id}</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${stInfo.cls}`}>
                  {stInfo.label}
                </span>
                {activeTicket.order_id && (
                  <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${subSurfaceCls} ${mutedCls}`}>
                    {activeTicket.order_id}
                  </span>
                )}
              </div>
              <div className={`text-xs font-extrabold truncate mt-0.5 ${titleCls}`}>
                {activeTicket.subject}
              </div>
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
                    className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-rose-600 hover:bg-rose-500 text-white cursor-pointer disabled:opacity-50"
                  >
                    {isClosingTicket ? 'Closing...' : 'Confirm'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClose(false)}
                    className={`px-2 py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer ${secondaryBtnCls}`}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClose(true)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer ${secondaryBtnCls}`}
                >
                  Close Ticket
                </button>
              )
            )}
            <button
              type="button"
              onClick={() => void openTicketChat(activeTicket.id)}
              className={`p-1.5 rounded-lg shrink-0 cursor-pointer ${secondaryBtnCls}`}
              title="Refresh messages"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingThread ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Mini App Bot Screenshot Handoff Strip */}
        {isTg && !isClosed && (
          <div className={`px-3.5 py-2 border-b ${borderCls} flex items-center justify-between gap-2 shrink-0 ${
            isIvory ? 'bg-[#ECFDF5]/60' : isLight ? 'bg-violet-50/70' : 'bg-[#7c3aed]/10'
          }`}>
            <span className={`text-[11px] ${titleCls}`}>
              Need to send a screenshot? <span className={mutedCls}>(Optional)</span>
            </span>
            <button
              type="button"
              onClick={() => void handleBotHandoff(activeTicket.id)}
              disabled={isStartingBotHandoff}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold shrink-0 cursor-pointer ${primaryBtnCls}`}
            >
              <Camera className="w-3 h-3" />
              <span>{isStartingBotHandoff ? 'Opening...' : 'Attach via Bot'}</span>
            </button>
          </div>
        )}

        {/* Resolved ticket notice */}
        {activeTicket.status === 'resolved' && (
          <div className={`px-3.5 py-2 border-b ${borderCls} flex flex-wrap items-center justify-between gap-2 text-[11px] shrink-0 ${
            isIvory ? 'bg-emerald-50/70 text-[#14532D]' : isLight ? 'bg-emerald-50 text-emerald-800' : 'bg-emerald-500/10 text-emerald-300'
          }`}>
            <span>
              This ticket is marked as <strong>Resolved</strong>. Replying below will reopen it for our team.
            </span>
            <button
              type="button"
              disabled={isReopeningTicket}
              onClick={() => void handleReopenTicket()}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer disabled:opacity-50 ${secondaryBtnCls}`}
            >
              {isReopeningTicket ? <Loader2 className="w-3 h-3 animate-spin" /> : <RefreshCw className="w-3 h-3" />}
              <span>Reopen</span>
            </button>
          </div>
        )}

        {/* Thread load error banner */}
        {threadError && (
          <div className={`px-3.5 py-2 border-b ${borderCls} flex items-center justify-between gap-2 text-[11px] shrink-0 ${
            isIvory || isLight ? 'bg-rose-50 text-rose-700' : 'bg-rose-500/10 text-rose-300'
          }`}>
            <span className="truncate">{threadError}</span>
            <button
              type="button"
              onClick={() => void openTicketChat(activeTicket.id)}
              className="font-bold underline shrink-0 cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* Messenger Thread */}
        <div
          ref={chatScrollRef}
          onScroll={() => {
            const el = chatScrollRef.current;
            if (!el) return;
            isNearBottomRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 100;
          }}
          className="flex-1 overflow-y-auto p-3.5 space-y-3 min-h-[260px] max-h-[54vh] lg:max-h-[430px]"
        >
          {messages.map((m) => {
            const isUser = m.sender_role === 'user';
            const timeLabel = formatShortTime(m.created_at);
            return (
              <div key={m.id} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
                <div className={`flex items-center gap-1.5 text-[10px] mb-1 px-1 ${mutedCls}`}>
                  <span className="font-semibold">{isUser ? 'You' : 'Support Admin'}</span>
                  {timeLabel && <span>· {timeLabel}</span>}
                </div>
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-sm ${
                    isUser
                      ? isIvory
                        ? 'bg-[#14532D] text-white rounded-br-sm'
                        : 'bg-[#7C3AED] text-white rounded-br-sm'
                      : isIvory
                      ? 'bg-[#F7F6F2] border border-[#E8E6E0] text-[#111827] rounded-bl-sm'
                      : isLight
                      ? 'bg-[#FAF8FF] border border-[#E5DCF4] text-[#211536] rounded-bl-sm'
                      : 'bg-[#1e1e2a] border border-[#2a2a38] text-[#e4e4e7] rounded-bl-sm'
                  }`}
                >
                  {m.message && <p className="whitespace-pre-wrap break-words">{m.message}</p>}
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
        </div>

        {/* Sticky Composer */}
        {isClosed ? (
          <div className={`px-4 py-3 border-t ${borderCls} flex flex-col sm:flex-row items-center justify-between gap-2 text-xs ${mutedCls} shrink-0`}>
            <span>This ticket is closed. Reopen it to continue the conversation.</span>
            <button
              type="button"
              disabled={isReopeningTicket}
              onClick={() => void handleReopenTicket()}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer shrink-0 disabled:opacity-50 ${primaryBtnCls}`}
            >
              {isReopeningTicket ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
              <span>Reopen Ticket</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleSendReply} className={`p-3 border-t ${borderCls} space-y-2 shrink-0`}>
            {replyFile && (
              <div className="flex items-start gap-2">
                {replyPreview ? (
                  <div className="relative inline-block">
                    <img
                      src={replyPreview}
                      alt="Reply attachment preview"
                      className={`max-h-24 rounded-xl border object-cover ${borderCls}`}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setReplyFile(null);
                        if (replyPreview) {
                          window.URL.revokeObjectURL(replyPreview);
                          setReplyPreview(null);
                        }
                        if (replyFileInputRef.current) replyFileInputRef.current.value = '';
                      }}
                      aria-label="Remove attachment"
                      className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center cursor-pointer shadow"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ) : (
                  <div className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-lg border text-[11px] ${subSurfaceCls} ${titleCls}`}>
                    <ImageIcon className={`w-3.5 h-3.5 ${accentTextCls}`} />
                    <span className="truncate max-w-[200px]">{replyFile.name}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setReplyFile(null);
                        if (replyFileInputRef.current) replyFileInputRef.current.value = '';
                      }}
                      className="text-rose-500 hover:text-rose-600 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            )}
            <div className="flex items-end gap-2">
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
                    className={`p-2.5 rounded-xl shrink-0 cursor-pointer ${secondaryBtnCls} ${
                      replyFile ? (isIvory ? 'ring-2 ring-[#14532D]' : 'ring-2 ring-[#7C3AED]') : ''
                    }`}
                  >
                    <ImageIcon className={`w-4 h-4 ${accentTextCls}`} />
                  </button>
                </>
              )}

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
                placeholder="Write a message... (Enter to send)"
                className={`flex-1 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none resize-none max-h-24 ${inputCls}`}
              />
              <button
                type="submit"
                disabled={isSendingReply || (!replyText.trim() && !replyFile)}
                className={`p-2.5 rounded-xl shrink-0 disabled:opacity-40 cursor-pointer ${primaryBtnCls}`}
              >
                {isSendingReply ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </button>
            </div>
          </form>
        )}
      </div>
    );
  };

  return (
    <div className={`w-full rounded-2xl overflow-hidden flex flex-col lg:grid lg:grid-cols-12 min-h-[460px] lg:h-[calc(100vh-220px)] lg:min-h-[540px] ${shellCls}`}>
      {/* LEFT PANE: Ticket Inbox List (always visible on lg+, visible when view==='list' on mobile) */}
      <div
        className={`lg:col-span-5 lg:border-r ${borderCls} flex flex-col min-h-0 ${
          view === 'list' ? 'flex' : 'hidden lg:flex'
        }`}
      >
        {/* Inbox Header */}
        <div className={`px-4 py-3 border-b ${borderCls} flex items-center justify-between gap-2`}>
          <div className="flex items-center gap-2 min-w-0">
            <img
              src={`${import.meta.env.BASE_URL}icons/support-24-7.svg`}
              alt="Support Desk"
              className="w-6 h-6 shrink-0 object-contain"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h3 className={`text-sm font-extrabold truncate ${titleCls}`}>Support Desk</h3>
                {supportUnreadCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[11px] font-bold leading-none">
                    {supportUnreadCount > 9 ? '9+' : supportUnreadCount}
                  </span>
                )}
              </div>
              <p className={`text-[11px] truncate ${mutedCls}`}>
                {connectedEmail ? connectedEmail : 'Connect email to raise a ticket'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setView('create')}
            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 cursor-pointer ${primaryBtnCls}`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New</span>
          </button>
        </div>

        {/* Filter & Search Bar */}
        <div className={`px-3 py-2.5 border-b ${borderCls} space-y-2`}>
          <div className="relative">
            <Search className={`w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 ${mutedCls}`} />
            <input
              type="text"
              value={listSearch}
              onChange={(e) => setListSearch(e.target.value)}
              placeholder="Search #ID, order, or subject..."
              className={`w-full pl-8 pr-3 py-1.5 rounded-lg text-[11px] focus:outline-none ${inputCls}`}
            />
          </div>
          <div className="flex items-center gap-1.5">
            {(['all', 'active', 'closed'] as const).map((f) => {
              const active = listFilter === f;
              return (
                <button
                  key={f}
                  type="button"
                  onClick={() => setListFilter(f)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold capitalize cursor-pointer transition-colors ${
                    active ? primaryBtnCls : `${secondaryBtnCls} opacity-80`
                  }`}
                >
                  {f}
                </button>
              );
            })}
          </div>
        </div>

        {/* Clean Border-Divided Ticket Rows */}
        <div className="flex-1 overflow-y-auto max-h-[56vh] lg:max-h-none">
          {isLoadingList ? (
            <div className={`p-8 flex items-center justify-center gap-2 text-xs ${mutedCls}`}>
              <Loader2 className={`w-4 h-4 animate-spin ${accentTextCls}`} />
              <span>Loading tickets...</span>
            </div>
          ) : listError ? (
            <div className="p-8 text-center flex flex-col items-center gap-2.5">
              <p className={`text-xs font-bold ${titleCls}`}>Unable to load tickets</p>
              <p className={`text-[11px] max-w-xs ${mutedCls}`}>{listError}</p>
              <button
                type="button"
                onClick={() => void loadTickets()}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${primaryBtnCls}`}
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry</span>
              </button>
            </div>
          ) : filteredTickets.length === 0 ? (
            <div className="p-8 text-center flex flex-col items-center gap-2">
              <MessageSquare className={`w-7 h-7 ${mutedCls} opacity-60`} />
              <p className={`text-xs font-bold ${titleCls}`}>
                {tickets.length === 0 ? 'No support tickets yet' : 'No matching tickets'}
              </p>
              <p className={`text-[11px] max-w-xs ${mutedCls}`}>
                {tickets.length === 0
                  ? 'Need help with an order, deposit, or account? Tap New to start a chat with Support.'
                  : 'Try clearing your search or switching filters.'}
              </p>
            </div>
          ) : (
            filteredTickets.map((t) => {
              const st = getStatusBadge(t.status, isIvory, isLight);
              const isSelected = activeTicket?.id === t.id && view !== 'create';
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => void openTicketChat(t.id)}
                  className={`w-full px-3.5 py-3 text-left flex items-start justify-between gap-2.5 transition-colors cursor-pointer border-b ${borderCls} ${
                    isSelected
                      ? isIvory
                        ? 'bg-[#ECFDF5]/70'
                        : isLight
                        ? 'bg-violet-50'
                        : 'bg-[#7c3aed]/15'
                      : isIvory
                      ? 'hover:bg-[#F7F6F2]'
                      : isLight
                      ? 'hover:bg-[#FAF8FF]'
                      : 'hover:bg-white/[0.03]'
                  }`}
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className={`text-[11px] font-mono font-bold ${accentTextCls}`}>#{t.id}</span>
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${st.cls}`}>
                        {st.label}
                      </span>
                      {t.order_id && (
                        <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${subSurfaceCls} ${mutedCls}`}>
                          {t.order_id}
                        </span>
                      )}
                    </div>
                    <div className={`text-xs font-bold truncate ${titleCls}`}>{t.subject}</div>
                    {t.last_message && (
                      <div className={`text-[11px] truncate ${mutedCls}`}>{t.last_message}</div>
                    )}
                  </div>
                  <div className={`flex flex-col items-end shrink-0 gap-1 text-[10px] ${mutedCls}`}>
                    {t.status === 'resolved' ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <Clock className="w-3.5 h-3.5 opacity-70" />
                    )}
                    <span>{t.message_count || 1} msg</span>
                    {t.updated_at && (
                      <span className="text-[9.5px] opacity-80 whitespace-nowrap">
                        {formatRelativeTime(t.updated_at)}
                      </span>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* RIGHT PANE: Create Form or Active Chat */}
      <div className={`lg:col-span-7 flex flex-col min-h-0 ${view === 'list' ? 'hidden lg:flex' : 'flex'}`}>
        {view === 'create' ? renderCreatePane() : renderChatPane()}
      </div>

      {zoomedImg && (
        <div
          onClick={() => setZoomedImg(null)}
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setZoomedImg(null)}
            aria-label="Close zoomed screenshot"
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={zoomedImg}
            alt="Zoomed screenshot"
            onClick={(e) => e.stopPropagation()}
            className="max-w-full max-h-[85vh] rounded-2xl"
          />
        </div>
      )}
    </div>
  );
};
