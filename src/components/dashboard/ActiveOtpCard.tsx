import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { otpApi } from '../../api/endpoints';
import { Copy, Check, Clock, Radio, XCircle, CheckCircle2, Zap, ArrowRight } from 'lucide-react';
import { PlatformIcon } from '../common/PlatformIcon';
import { hapticFeedback } from '../../utils/haptics';
import { playOtpArrivedSoundOnce } from '../../utils/soundAlerts';

export const ActiveOtpCard: React.FC = () => {
  const {
    activeOtpSession,
    cancelActiveOtp,
    finishActiveOtp,
    resumeNextSmsSession,
    activateRegetOtpSession,
    addToast,
    setActiveTab,
    theme,
  } = useApp();
  const isIvory = theme === 'ivory';
  const isLightTheme = isIvory || theme === 'light';
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [copiedOtp, setCopiedOtp] = useState(false);

  const prevStatusRef = useRef<string | null>(null);

  // Trigger physical haptic vibration and audio chime immediately when SMS status becomes 'received'
  useEffect(() => {
    if (activeOtpSession?.status === 'received' && prevStatusRef.current !== 'received') {
      hapticFeedback.success();
      playOtpArrivedSoundOnce(activeOtpSession?.orderId);
    }
    prevStatusRef.current = activeOtpSession?.status || null;
  }, [activeOtpSession?.status, activeOtpSession?.orderId]);

  if (!activeOtpSession) return null;
  if (
    activeOtpSession.server !== 3 &&
    activeOtpSession.server !== 4 &&
    activeOtpSession.server !== 6 &&
    activeOtpSession.server !== 7
  ) return null;

  const { orderId, serviceName, country, phone, status, otpCode, remainingSeconds } = activeOtpSession;

  const totalSeconds =
    activeOtpSession.totalDurationSeconds || (activeOtpSession.server === 7 ? 900 : 600);
  const progressPercent = Math.min(100, Math.max(0, (remainingSeconds / totalSeconds) * 100));

  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;
  const timeFormatted = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

  const handleCopyPhone = () => {
    hapticFeedback.light();
    navigator.clipboard?.writeText(phone);
    setCopiedPhone(true);
    addToast(`Phone number ${phone} copied!`, 'info', 'Copied');
    setTimeout(() => setCopiedPhone(false), 2000);
  };

  const handleCopyOtp = () => {
    if (!otpCode) return;
    hapticFeedback.light();
    navigator.clipboard?.writeText(otpCode);
    setCopiedOtp(true);
    addToast(`OTP Code ${otpCode} copied!`, 'success', 'Copied');
    setTimeout(() => setCopiedOtp(false), 2000);
  };

  const isReceived = status === 'received';

  if (isIvory) {
    const plat = serviceName.toLowerCase().includes('telegram')
      ? 'tg'
      : serviceName.toLowerCase().includes('whatsapp')
      ? 'wa'
      : serviceName.toLowerCase().includes('instagram')
      ? 'ig'
      : serviceName.toLowerCase().includes('google')
      ? 'go'
      : 'spam';

    return (
      <div className="my-3 p-3.5 rounded-2xl bg-[#ECFDF5] border border-[#BBF7D0] space-y-2.5 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <PlatformIcon platform={plat} className="w-8 h-8 shrink-0" />
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-extrabold text-[#111827] truncate">{serviceName}</span>
              <span className="text-[11px] text-[#6B7280] truncate">Active order · {country}</span>
            </div>
          </div>

          <div className="inline-flex items-center gap-1 text-xs font-bold text-[#14532D] shrink-0">
            <Clock className="w-3.5 h-3.5" />
            <span>{timeFormatted} left</span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="min-w-0">
            {isReceived && otpCode ? (
              <button
                type="button"
                onClick={handleCopyOtp}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FFFFFF] border border-[#BBF7D0] text-sm font-mono font-extrabold text-[#14532D] cursor-pointer"
              >
                <span>{otpCode}</span>
                {copiedOtp ? <Check className="w-3.5 h-3.5 text-[#166534]" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            ) : (
              <span className="text-xs font-extrabold text-[#111827]">Waiting for SMS</span>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {!isReceived && (
              <button
                type="button"
                onClick={() => void cancelActiveOtp(orderId)}
                className="px-2.5 py-1.5 rounded-lg bg-[#FFFFFF] border border-[#E8E6E0] text-[11px] font-bold text-[#6B7280] hover:text-red-600 cursor-pointer"
              >
                Cancel
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (isReceived) {
                  finishActiveOtp(orderId);
                } else {
                  handleCopyPhone();
                  setActiveTab('history');
                }
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#14532D] hover:bg-[#166534] text-white text-xs font-bold cursor-pointer transition-colors"
            >
              <span>{isReceived ? 'Done' : 'View order'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`my-3 p-4 rounded-2xl border transition-all shadow-xl relative overflow-hidden ${
        isReceived
          ? 'bg-[#121217] border-[#22c55e]/50 shadow-green-glow/20'
          : 'bg-[#181820] border-[#f59e0b]/40 shadow-amber-glow/15'
      }`}
    >
      {/* Background ambient pulse */}
      <div
        className={`absolute top-0 right-0 w-32 h-32 rounded-full filter blur-3xl pointer-events-none ${
          isReceived ? 'bg-[#22c55e]/15' : 'bg-[#f59e0b]/10'
        }`}
      />

      {/* Header bar */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <PlatformIcon
            platform={
              serviceName.toLowerCase().includes('telegram')
                ? 'tg'
                : serviceName.toLowerCase().includes('whatsapp')
                ? 'wa'
                : serviceName.toLowerCase().includes('instagram')
                ? 'ig'
                : serviceName.toLowerCase().includes('google')
                ? 'go'
                : 'spam'
            }
            className="w-4 h-4 shrink-0"
          />
          <span className="text-xs font-bold text-white tracking-wide uppercase">
            {serviceName} ({country})
          </span>
        </div>

        {/* Countdown Timer Badge */}
        <div
          className={`flex items-center gap-1 text-xs font-mono font-bold px-2.5 py-0.5 rounded-full border ${
            isReceived
              ? 'bg-[#22c55e]/15 text-[#22c55e] border-[#22c55e]/30'
              : remainingSeconds <= 45
              ? 'bg-rose-500/15 text-rose-400 border-rose-500/30 animate-pulse'
              : remainingSeconds <= 120
              ? 'bg-[#f59e0b]/15 text-[#f59e0b] border-[#f59e0b]/30'
              : 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>{timeFormatted}</span>
        </div>
      </div>

      {/* Dynamic Depleting Countdown Progress Bar (Transitions green -> amber -> red) */}
      <div className="w-full bg-[#0b0b0e] h-1.5 rounded-full overflow-hidden mb-3 border border-white/5 relative">
        <div
          className={`h-full rounded-full transition-all duration-1000 ease-linear ${
            isReceived
              ? 'bg-[#22c55e]'
              : remainingSeconds > 120
              ? 'bg-gradient-to-r from-emerald-500 to-green-400'
              : remainingSeconds > 45
              ? 'bg-gradient-to-r from-amber-500 to-yellow-400'
              : 'bg-gradient-to-r from-red-500 to-rose-500 animate-pulse'
          }`}
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Phone Number Display + 1-Click Copy */}
      <div className="flex items-center justify-between bg-[#0b0b0e] border border-[#262630] rounded-xl px-3.5 py-2.5 mb-3">
        <div className="flex flex-col">
          <span className="text-[10px] text-[#a1a1aa] uppercase font-semibold">Assigned Number</span>
          <span className="text-base font-mono font-bold text-white tracking-wider">
            {phone}
          </span>
        </div>
        <button
          onClick={handleCopyPhone}
          className="flex items-center gap-1.5 bg-[#1f1f2a] hover:bg-[#262630] text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-[#262630] transition-colors active:scale-95 text-white"
        >
          {copiedPhone ? (
            <Check className="w-3.5 h-3.5 text-[#22c55e]" />
          ) : (
            <Copy className="w-3.5 h-3.5 text-[#8b5cf6]" />
          )}
          <span>{copiedPhone ? 'Copied' : 'Copy'}</span>
        </button>
      </div>

      {/* SMS Status & Jumbo Copy Box */}
      {isReceived && otpCode ? (
        <div className="bg-[#22c55e]/10 border-2 border-dashed border-[#22c55e] rounded-xl p-3.5 text-center mb-3">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#22c55e] mb-1 flex items-center justify-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#22c55e]" />
            <span>SMS Code Received</span>
          </div>
          <div className="text-3xl font-mono font-black text-white tracking-widest my-1.5">
            {otpCode}
          </div>

          {/* 1-Tap Jumbo Copy Button */}
          <button
            onClick={handleCopyOtp}
            className="btn-25d-emerald w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl font-black text-sm tracking-wide mt-2 mb-2 cursor-pointer"
          >
            {copiedOtp ? (
              <>
                <Check className="w-5 h-5 stroke-[2.5]" />
                <span>Copied OTP Code ({otpCode})!</span>
              </>
            ) : (
              <>
                <Zap className="w-4 h-4 fill-black stroke-black" />
                <span>Copy OTP Code ({otpCode})</span>
              </>
            )}
          </button>

          {/* Secondary Action: Finish & Archive */}
          {activeOtpSession.server === 7 && (
            <div className="grid grid-cols-2 gap-2 mb-2">
              <button
                type="button"
                onClick={async () => {
                  hapticFeedback.light();
                  try {
                    const res = await otpApi.requestNextSms(orderId);
                    if (res?.success) {
                      resumeNextSmsSession(orderId);
                      addToast(res.message || 'Next SMS requested. Polling...', 'success');
                    } else {
                      addToast(res?.error || 'Could not request next SMS', 'error');
                    }
                  } catch (err: any) {
                    addToast(err?.message || 'Could not request next SMS', 'error');
                  }
                }}
                className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold border transition-all ${
                  isLightTheme
                    ? 'bg-[#7c3aed]/10 hover:bg-[#7c3aed]/20 text-[#6d28d9] border-[#7c3aed]/30'
                    : 'bg-[#7c3aed]/15 hover:bg-[#7c3aed]/25 text-[#a78bfa] border-[#7c3aed]/30'
                }`}
              >
                <span>Next SMS</span>
              </button>
              <button
                type="button"
                onClick={async () => {
                  hapticFeedback.light();
                  try {
                    const res = await otpApi.regetNumber(orderId);
                    if (res?.success) {
                      if (res.order_id) {
                        activateRegetOtpSession(
                          String(res.order_id),
                          res.phone || phone,
                          res.charged,
                          res.new_balance,
                          res.new_promo_balance
                        );
                      }
                      addToast(`Re-OTP ordered (${res.phone || phone})`, 'success');
                    } else {
                      addToast(res?.error || 'Could not re-order OTP', 'error');
                    }
                  } catch (err: any) {
                    addToast(err?.message || 'Could not re-order OTP', 'error');
                  }
                }}
                className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold border transition-all ${
                  isLightTheme
                    ? 'bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-700 border-emerald-600/30'
                    : 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border-emerald-500/30'
                }`}
              >
                <span>Re-OTP</span>
              </button>
            </div>
          )}
          <button
            onClick={() => {
              hapticFeedback.light();
              finishActiveOtp(orderId);
            }}
            className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-[#1f1f2a] hover:bg-[#262630] text-zinc-300 hover:text-white text-xs font-semibold border border-[#262630] transition-all active:scale-98"
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-[#22c55e]" />
            <span>Finish & Archive Order</span>
          </button>
        </div>
      ) : (
        <div className="bg-[#f59e0b]/5 border-2 border-dashed border-[#f59e0b]/40 rounded-xl p-3 text-center mb-3">
          <div className="flex items-center justify-center gap-2 text-xs font-semibold text-[#f59e0b] mb-1">
            <Radio className="w-4 h-4 animate-spin text-[#f59e0b]" />
            <span>Waiting for incoming SMS code...</span>
          </div>
          <p className="text-[11px] text-[#a1a1aa]">
            Auto-detecting OTP from service (typically 3-10 seconds)
          </p>
        </div>
      )}

      {/* Footer controls: Cancel & Refund */}
      <div className="flex items-center justify-between pt-1">
        <span className="text-[10px] text-[#a1a1aa] font-mono">Order: {orderId}</span>
        {!isReceived && (() => {
          const elapsedSec = Math.floor((Date.now() - activeOtpSession.startTime) / 1000);
          const cooldownLeft = activeOtpSession.server === 7 ? Math.max(0, 120 - elapsedSec) : 0;
          return (
            <button
              onClick={() => {
                if (cooldownLeft > 0) {
                  addToast(`Server 7 requires a 2-minute window before cancelling (${cooldownLeft}s left).`, 'info');
                  return;
                }
                hapticFeedback.warning();
                cancelActiveOtp(orderId);
              }}
              className={`flex items-center gap-1 text-[11px] font-semibold transition-colors ${
                cooldownLeft > 0
                  ? isLightTheme
                    ? 'text-amber-700 cursor-not-allowed'
                    : 'text-amber-400/80 cursor-not-allowed'
                  : 'text-[#ef4444] hover:text-red-400 hover:underline'
              }`}
            >
              <XCircle className="w-3.5 h-3.5" />
              <span>{cooldownLeft > 0 ? `Cancel in ${cooldownLeft}s` : 'Cancel & Instant Refund'}</span>
            </button>
          );
        })()}
      </div>
    </div>
  );
};
