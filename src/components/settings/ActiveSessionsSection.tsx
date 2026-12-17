import React, { useCallback, useEffect, useState } from 'react';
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
  if (!iso) return 'Just now';
  const ts = Date.parse(iso);
  if (isNaN(ts)) return iso.slice(0, 19).replace('T', ' ');
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return 'Active now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
};

export const ActiveSessionsSection: React.FC = () => {
  const { theme, addToast } = useApp();
  const isIvory = theme === 'ivory';
  const isLight = theme === 'light';

  const [sessions, setSessions] = useState<LoginSessionItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [confirmTarget, setConfirmTarget] = useState<LoginSessionItem | 'others' | null>(null);
  const [isTerminating, setIsTerminating] = useState(false);

  const loadSessions = useCallback(async (silent = false) => {
    if (!silent) setIsLoading(true);
    try {
      const res = await webAuthApi.getSessions();
      if (res?.success && Array.isArray(res.sessions)) {
        setSessions(res.sessions);
      }
    } catch {
      if (!silent) addToast('Could not load active login sessions.', 'error');
    } finally {
      if (!silent) setIsLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    void loadSessions();
  }, [loadSessions]);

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
          disabled={isLoading}
          className={`p-2 rounded-xl border text-xs transition-colors cursor-pointer shrink-0 ${
            isIvory
              ? 'bg-[#F7F6F2] border-[#E8E6E0] text-[#111827] hover:bg-[#EFECE4]'
              : isLight
              ? 'bg-[#FAF8FF] border-[#E5DCF4] text-[#211536] hover:bg-[#F3EEFF]'
              : 'bg-[#1a1a24] border-[#2a2a38] text-zinc-300 hover:text-white'
          }`}
          title="Refresh sessions"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Confirm Terminate Banner */}
      {confirmTarget && (
        <div
          className={`p-3.5 rounded-xl border space-y-2.5 ${
            isIvory
              ? 'bg-red-50 border-red-200 text-red-900'
              : isLight
              ? 'bg-rose-50 border-rose-200 text-rose-900'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-200'
          }`}
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
            <div className="text-xs leading-relaxed">
              <div className="font-bold">Confirm Terminate Session</div>
              {confirmTarget === 'others' ? (
                <p className="opacity-90 mt-0.5">
                  This will immediately sign out {otherRevocableCount} other website/email session(s). Your current session will remain active.
                </p>
              ) : (
                <p className="opacity-90 mt-0.5">
                  Terminate <strong>{confirmTarget.device_label}</strong> ({confirmTarget.ip_address})?
                  {confirmTarget.is_current
                    ? ' You will be signed out of this browser immediately.'
                    : ' That device will be signed out immediately.'}
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              disabled={isTerminating}
              onClick={() => setConfirmTarget(null)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                isIvory || isLight
                  ? 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
                  : 'bg-[#1f1f2a] border border-[#2e2e3d] text-zinc-300 hover:text-white'
              }`}
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isTerminating}
              onClick={handleConfirmTerminate}
              className="px-3 py-1.5 rounded-lg text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {isTerminating && <Loader2 className="w-3 h-3 animate-spin" />}
              <span>Confirm Terminate</span>
            </button>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="py-6 flex items-center justify-center gap-2 text-xs text-zinc-400">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Loading active sessions...</span>
        </div>
      ) : sessions.length === 0 ? (
        <div className={`py-5 text-center text-xs ${isIvory ? 'text-[#6B7280]' : isLight ? 'text-[#74638B]' : 'text-zinc-400'}`}>
          No tracked web or Mini App sessions recorded yet. New website logins will appear here automatically.
        </div>
      ) : (
        <div className="space-y-2.5">
          {sessions.map((s) => {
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
                          ? 'bg-[#ECFDF5] text-[#14532D]'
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
                              : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                          }`}
                        >
                          Current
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
                    </div>

                    <div className={`flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] ${isIvory ? 'text-[#6B7280]' : isLight ? 'text-[#74638B]' : 'text-zinc-400'}`}>
                      <span className="inline-flex items-center gap-1 font-mono">
                        <Globe className="w-3 h-3 shrink-0" />
                        {s.ip_address || 'Unknown'}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3 shrink-0" />
                        {s.location || 'Unknown'}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3 shrink-0" />
                        {formatSessionTime(s.last_active_at || s.created_at)}
                      </span>
                    </div>
                  </div>
                </div>

                {s.can_terminate ? (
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
                  <span className={`text-[10px] font-semibold px-2.5 py-1 rounded-lg shrink-0 ${
                    isIvory
                      ? 'bg-white border border-[#E8E6E0] text-[#6B7280]'
                      : isLight
                      ? 'bg-white border border-[#E5DCF4] text-[#74638B]'
                      : 'bg-[#121218] border border-[#262630] text-zinc-500'
                  }`}>
                    Managed by Telegram
                  </span>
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
