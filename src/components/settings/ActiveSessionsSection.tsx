import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Laptop,
  Smartphone,
  Tablet,
  Globe,
  MapPin,
  Clock,
  LogOut,
  RefreshCw,
  ShieldCheck,
  AlertTriangle,
  Loader2,
  Mail,
} from 'lucide-react';
import { webAuthApi } from '../../api/endpoints';
import { setWebUserToken } from '../../api/client';
import { useApp } from '../../context/AppContext';

export interface LoginSessionItem {
  id: string;
  user_id: number;
  session_type: 'web_email' | 'web_google' | 'miniapp';
  device_label: string;
  device_kind: 'desktop' | 'mobile' | 'tablet' | 'miniapp';
  browser: string;
  os: string;
  ip_address: string;
  location: string;
  email?: string | null;
  created_at: string;
  last_active_at: string;
  is_current: boolean;
  can_terminate: boolean;
}

const formatSessionTime = (iso?: string): string => {
  if (!iso) return 'Active now';
  const ts = Date.parse(iso);
  if (isNaN(ts)) return `Last active ${iso.slice(0, 19).replace('T', ' ')}`;
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return 'Active now';
  if (diffSec < 3600) return `Last active ${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `Last active ${Math.floor(diffSec / 3600)}h ago`;
  return `Last active ${new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}`;
};

const formatSessionLocation = (loc?: string): string => {
  const clean = (loc || '').trim();
  if (!clean) return 'Unknown location';
  if (clean.toLowerCase() === 'resolving...') return 'Locating...';
  return clean;
};

export const ActiveSessionsSection: React.FC = () => {
  const { theme, addToast } = useApp();
  const isIvory = theme === 'ivory';
  const isLight = theme === 'light';

  const [sessions, setSessions] = useState<LoginSessionItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [confirmTarget, setConfirmTarget] = useState<LoginSessionItem | 'others' | null>(null);
  const [isTerminating, setIsTerminating] = useState(false);

  const loadSessions = useCallback(async (silent = false) => {
    const hasExisting = sessions.length > 0;
    if (!silent) {
      if (hasExisting) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
    }
    setLoadError(null);
    try {
      const res = await webAuthApi.getSessions();
      if (res?.success && Array.isArray(res.sessions)) {
        setSessions(res.sessions);
      } else {
        const msg = res?.error || 'Could not load active login sessions.';
        setLoadError(msg);
        if (!silent) addToast(msg, 'error');
      }
    } catch (err: unknown) {
      const respErr = (err as any)?.response?.data?.error;
      const msg = respErr || (err instanceof Error ? err.message : 'Could not load active login sessions.');
      setLoadError(msg);
      if (!silent) addToast(msg, 'error');
    } finally {
      if (!silent) {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    }
  }, [addToast, sessions.length]);

  useEffect(() => {
    void loadSessions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!confirmTarget) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isTerminating) setConfirmTarget(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [confirmTarget, isTerminating]);

  const sortedSessions = useMemo(() => {
    return [...sessions].sort((a, b) => {
      if (a.is_current && !b.is_current) return -1;
      if (!a.is_current && b.is_current) return 1;
      return 0;
    });
  }, [sessions]);

  const handleConfirmTerminate = async () => {
    if (!confirmTarget || isTerminating) return;
    setIsTerminating(true);
    try {
      if (confirmTarget === 'others') {
        const res = await webAuthApi.terminateOtherSessions();
        if (res?.success) {
          addToast(res.message || 'Other web sessions terminated.', 'success', 'Sessions Revoked');
          setConfirmTarget(null);
          await loadSessions(true);
        } else {
          addToast(res?.error || 'Failed to terminate sessions.', 'error');
        }
      } else {
        const target = confirmTarget;
        const res = await webAuthApi.terminateSession(target.id);
        if (res?.success) {
          setConfirmTarget(null);
          if (res.terminated_current) {
            setWebUserToken(null);
            addToast('Current session terminated. Redirecting to login...', 'info');
            setTimeout(() => window.location.reload(), 600);
            return;
          }
          addToast(`Terminated session on ${target.device_label}.`, 'success', 'Session Terminated');
          setSessions((prev) => prev.filter((s) => s.id !== target.id));
        } else {
          addToast(res?.error || 'Could not terminate session.', 'error');
        }
      }
    } catch (err: any) {
      addToast(err?.message || 'Failed to terminate session.', 'error');
    } finally {
      setIsTerminating(false);
    }
  };

  const otherRevocableCount = sessions.filter((s) => s.can_terminate && !s.is_current).length;

  const renderDeviceIcon = (kind: LoginSessionItem['device_kind']) => {
    if (kind === 'mobile' || kind === 'miniapp') return <Smartphone className="w-4 h-4" />;
    if (kind === 'tablet') return <Tablet className="w-4 h-4" />;
    return <Laptop className="w-4 h-4" />;
  };

  const cardContainerCls = isIvory
    ? 'p-5 rounded-2xl bg-[#FFFFFF] border border-[#E8E6E0] shadow-sm space-y-4'
    : isLight
    ? 'p-5 rounded-2xl bg-white border border-[#E5DCF4] shadow-sm space-y-4'
    : 'p-5 rounded-2xl bg-[#14141b] border border-[#262630] space-y-4';

  const rowCls = isIvory
    ? 'p-3.5 rounded-xl bg-[#F7F6F2] border border-[#E8E6E0] flex flex-col sm:flex-row sm:items-center justify-between gap-3'
    : isLight
    ? 'p-3.5 rounded-xl bg-[#FAF8FF] border border-[#E5DCF4] flex flex-col sm:flex-row sm:items-center justify-between gap-3'
    : 'p-3.5 rounded-xl bg-[#1a1a24] border border-[#2a2a38] flex flex-col sm:flex-row sm:items-center justify-between gap-3';

  return (
    <div className={cardContainerCls}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className={`text-base font-bold flex items-center gap-2 ${isIvory ? 'text-[#111827]' : isLight ? 'text-[#211536]' : 'text-white'}`}>
            <ShieldCheck className={`w-4 h-4 ${isIvory ? 'text-[#14532D]' : 'text-[#7C3AED]'}`} />
            <span>Active Login Sessions</span>
          </h3>
          <p className={`text-xs mt-0.5 ${isIvory ? 'text-[#6B7280]' : isLight ? 'text-[#74638B]' : 'text-zinc-400'}`}>
            Devices currently signed in to your account with IP address and location details.
          </p>
        </div>

        <button
          type="button"
          onClick={() => loadSessions()}
          disabled={isLoading || isRefreshing}
          className={`p-2 rounded-xl border text-xs transition-colors cursor-pointer shrink-0 disabled:opacity-60 ${
            isIvory
              ? 'bg-[#F7F6F2] border-[#E8E6E0] text-[#111827] hover:bg-[#EFECE4]'
              : isLight
              ? 'bg-[#FAF8FF] border-[#E5DCF4] text-[#211536] hover:bg-[#F3EEFF]'
              : 'bg-[#1a1a24] border-[#2a2a38] text-zinc-300 hover:text-white'
          }`}
          title="Refresh sessions"
          aria-label="Refresh active sessions"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading || isRefreshing ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Centered Confirmation Modal */}
      {confirmTarget &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={(e) => {
              if (e.target === e.currentTarget && !isTerminating) setConfirmTarget(null);
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Confirm Terminate Session"
              className={`w-full max-w-sm rounded-2xl p-5 shadow-2xl border space-y-4 ${
                isIvory
                  ? 'bg-[#FFFFFF] border-[#E8E6E0] text-[#111827]'
                  : isLight
                  ? 'bg-white border-[#E5DCF4] text-[#211536]'
                  : 'bg-[#181820] border-[#262630] text-white'
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    isIvory
                      ? 'bg-red-50 border border-red-200 text-red-600'
                      : 'bg-rose-500/15 border border-rose-500/30 text-rose-500'
                  }`}
                >
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div className="text-xs leading-relaxed min-w-0">
                  <div className="text-sm font-bold">
                    {confirmTarget === 'others'
                      ? 'Terminate All Other Web Sessions?'
                      : 'Terminate Session?'}
                  </div>
                  {confirmTarget === 'others' ? (
                    <p className={`mt-1 ${isIvory ? 'text-[#6B7280]' : isLight ? 'text-[#74638B]' : 'text-zinc-400'}`}>
                      This will immediately sign out <strong>{otherRevocableCount}</strong> other website/email session{otherRevocableCount === 1 ? '' : 's'}. Your <strong>current device will stay signed in</strong>.
                    </p>
                  ) : (
                    <p className={`mt-1 ${isIvory ? 'text-[#6B7280]' : isLight ? 'text-[#74638B]' : 'text-zinc-400'}`}>
                      Terminate <strong>{confirmTarget.device_label}</strong> ({confirmTarget.ip_address})? That device will be signed out immediately.
                    </p>
                  )}
                </div>
              </div>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  disabled={isTerminating}
                  onClick={() => setConfirmTarget(null)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                    isIvory
                      ? 'bg-[#F7F6F2] border border-[#E8E6E0] text-[#374151] hover:bg-[#EFECE4]'
                      : isLight
                      ? 'bg-[#FAF8FF] border border-[#E5DCF4] text-[#514364] hover:bg-[#F3EEFF]'
                      : 'bg-[#1f1f2a] border border-[#2e2e3d] text-zinc-300 hover:text-white'
                  }`}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isTerminating}
                  onClick={handleConfirmTerminate}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {isTerminating && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Confirm Terminate</span>
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {isLoading && sessions.length === 0 ? (
        <div className="py-6 flex items-center justify-center gap-2 text-xs text-zinc-400">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Loading active sessions...</span>
        </div>
      ) : loadError && sessions.length === 0 ? (
        <div
          className={`p-4 rounded-xl border text-center space-y-2.5 ${
            isIvory
              ? 'bg-red-50 border-red-200 text-red-800'
              : isLight
              ? 'bg-rose-50 border-rose-200 text-rose-800'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
          }`}
        >
          <div className="flex items-center justify-center gap-1.5 text-xs font-semibold">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{loadError}</span>
          </div>
          <button
            type="button"
            onClick={() => loadSessions()}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
              isIvory || isLight
                ? 'bg-white border border-rose-200 text-rose-700 hover:bg-rose-50'
                : 'bg-rose-500/20 border border-rose-500/30 text-rose-200 hover:bg-rose-500/30'
            }`}
          >
            Retry
          </button>
        </div>
      ) : sortedSessions.length === 0 ? (
        <div className={`py-5 text-center text-xs ${isIvory ? 'text-[#6B7280]' : isLight ? 'text-[#74638B]' : 'text-zinc-400'}`}>
          No tracked web or Mini App sessions recorded yet. New website logins will appear here automatically.
        </div>
      ) : (
        <div className="space-y-2.5">
          {loadError && (
            <div
              className={`px-3 py-2 rounded-xl border flex items-center justify-between gap-2 text-xs ${
                isIvory
                  ? 'bg-red-50 border-red-200 text-red-800'
                  : isLight
                  ? 'bg-rose-50 border-rose-200 text-rose-800'
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
              }`}
            >
              <span className="truncate">{loadError}</span>
              <button
                type="button"
                onClick={() => loadSessions()}
                className="font-bold underline shrink-0 cursor-pointer"
              >
                Retry
              </button>
            </div>
          )}
          {sortedSessions.map((s) => {
            const typeBadge =
              s.session_type === 'miniapp'
                ? 'Telegram Mini App'
                : s.session_type === 'web_google'
                ? 'Google Login'
                : 'Email Login';
            return (
              <div key={s.id} className={rowCls}>
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                      s.is_current
                        ? isIvory
                          ? 'bg-[#ECFDF5] text-[#14532D] border border-[#BBF7D0]'
                          : 'bg-emerald-500/15 text-emerald-400'
                        : isIvory
                        ? 'bg-white border border-[#E8E6E0] text-[#4B5563]'
                        : isLight
                        ? 'bg-white border border-[#E5DCF4] text-[#74638B]'
                        : 'bg-[#121218] border border-[#262630] text-zinc-400'
                    }`}
                  >
                    {renderDeviceIcon(s.device_kind)}
                  </div>

                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className={`text-xs font-bold truncate ${isIvory ? 'text-[#111827]' : isLight ? 'text-[#211536]' : 'text-white'}`}>
                        {s.device_label || 'Web Browser'}
                      </span>
                      {s.is_current && (
                        <span
                          className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold ${
                            isIvory
                              ? 'bg-[#DCFCE7] text-[#14532D]'
                              : isLight
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                              : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                          }`}
                        >
                          This device
                        </span>
                      )}
                      <span
                        className={`px-1.5 py-0.5 rounded-md text-[10px] font-semibold ${
                          isIvory
                            ? 'bg-white border border-[#E8E6E0] text-[#6B7280]'
                            : isLight
                            ? 'bg-white border border-[#E5DCF4] text-[#74638B]'
                            : 'bg-[#121218] border border-[#262630] text-zinc-400'
                        }`}
                      >
                        {typeBadge}
                      </span>
                      {s.email && (
                        <span
                          className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-mono ${
                            isIvory
                              ? 'bg-white border border-[#E8E6E0] text-[#374151]'
                              : isLight
                              ? 'bg-violet-50 border border-[#E5DCF4] text-[#514364]'
                              : 'bg-[#121218] border border-[#262630] text-zinc-300'
                          }`}
                        >
                          <Mail className="w-2.5 h-2.5 shrink-0" />
                          <span className="truncate max-w-[160px]">{s.email}</span>
                        </span>
                      )}
                    </div>

                    <div className={`flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] ${isIvory ? 'text-[#6B7280]' : isLight ? 'text-[#74638B]' : 'text-zinc-400'}`}>
                      <span className="inline-flex items-center gap-1 font-mono">
                        <Globe className="w-3 h-3 shrink-0" />
                        {s.ip_address || 'Unknown'}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3 shrink-0" />
                        {formatSessionLocation(s.location)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3 shrink-0" />
                        {formatSessionTime(s.last_active_at || s.created_at)}
                      </span>
                    </div>
                  </div>
                </div>

                {s.is_current ? (
                  <span
                    className={`text-[10px] font-semibold px-2.5 py-1 rounded-lg shrink-0 ${
                      isIvory
                        ? 'bg-[#ECFDF5] border border-[#BBF7D0] text-[#14532D]'
                        : isLight
                        ? 'bg-emerald-50 border border-emerald-200 text-emerald-700'
                        : 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-300'
                    }`}
                  >
                    Active Session
                  </span>
                ) : s.can_terminate ? (
                  <button
                    type="button"
                    onClick={() => setConfirmTarget(s)}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors ${
                      isIvory
                        ? 'bg-red-50 border border-red-200 text-red-700 hover:bg-red-100'
                        : isLight
                        ? 'bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100'
                        : 'bg-rose-500/10 border border-rose-500/30 text-rose-400 hover:bg-rose-500/20'
                    }`}
                  >
                    <LogOut className="w-3 h-3" />
                    <span>Terminate Session</span>
                  </button>
                ) : (
                  <div className="flex flex-col sm:items-end gap-0.5 shrink-0">
                    <span className={`text-[10px] font-semibold px-2.5 py-1 rounded-lg ${
                      isIvory
                        ? 'bg-white border border-[#E8E6E0] text-[#6B7280]'
                        : isLight
                        ? 'bg-white border border-[#E5DCF4] text-[#74638B]'
                        : 'bg-[#121218] border border-[#262630] text-zinc-400'
                    }`}>
                      Managed by Telegram
                    </span>
                    <span className={`text-[9px] ${isIvory ? 'text-[#9CA3AF]' : isLight ? 'text-[#9CA3AF]' : 'text-zinc-500'}`}>
                      Telegram &rarr; Settings &rarr; Devices
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {otherRevocableCount > 0 && (
        <div className="pt-1 flex justify-end">
          <button
            type="button"
            onClick={() => setConfirmTarget('others')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              isIvory
                ? 'bg-red-50 border border-red-200 text-red-700 hover:bg-red-100'
                : isLight
                ? 'bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100'
                : 'bg-rose-500/10 border border-rose-500/30 text-rose-400 hover:bg-rose-500/20'
            }`}
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Terminate All Other Web Sessions ({otherRevocableCount})</span>
          </button>
        </div>
      )}
    </div>
  );
};
