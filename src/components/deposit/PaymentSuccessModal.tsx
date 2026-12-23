import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import lottie, { AnimationItem } from 'lottie-web/build/player/lottie_light';
import { X, ArrowRight, ReceiptText } from 'lucide-react';
import paymentSuccessAnim from '../../assets/payment-success.json';
import { playPaymentCompletedSound } from '../../utils/soundAlerts';

export interface PaymentSuccessData {
  amountInr: number;
  methodLabel: string;
  referenceId?: string;
}

interface PaymentSuccessModalProps {
  data: PaymentSuccessData | null;
  theme: 'dark' | 'light' | 'ivory' | 'offer';
  onClose: () => void;
  onGoToStore: () => void;
  onViewHistory: () => void;
}

const AUTO_CLOSE_MS = 4500;

export const PaymentSuccessModal: React.FC<PaymentSuccessModalProps> = ({
  data,
  theme,
  onClose,
  onGoToStore,
  onViewHistory,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const animRef = useRef<AnimationItem | null>(null);
  const isIvory = theme === 'ivory';
  const isLight = theme === 'light';

  useEffect(() => {
    if (!data) return;
    playPaymentCompletedSound();

    const timer = window.setTimeout(() => {
      onClose();
    }, AUTO_CLOSE_MS);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [data, onClose]);

  useEffect(() => {
    if (!data || !containerRef.current) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const anim = lottie.loadAnimation({
      container: containerRef.current,
      renderer: 'svg',
      loop: false,
      autoplay: !prefersReducedMotion,
      animationData: paymentSuccessAnim,
    });
    animRef.current = anim;

    if (prefersReducedMotion) {
      anim.goToAndStop(Math.max(0, anim.totalFrames - 1), true);
    }

    return () => {
      anim.destroy();
      animRef.current = null;
    };
  }, [data]);

  if (!data || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Payment Successful"
    >
      <div
        data-gift-overlay={theme === 'offer' ? 'true' : undefined}
        className={`relative w-full max-w-sm rounded-3xl overflow-hidden border shadow-2xl p-6 text-center ${
          isIvory
            ? 'bg-[#FFFFFF] border-[#E8E6E0] text-[#111827]'
            : isLight
            ? 'bg-[#FFFFFF] border-slate-200 text-slate-900'
            : theme === 'offer'
            ? 'bg-[#26111E] border-[#4A1F38] text-[#FFF7ED]'
            : 'bg-[#121826] border-white/10 text-white'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Icon */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className={`absolute top-3.5 right-3.5 w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
            isIvory
              ? 'bg-[#F7F6F2] text-[#6B7280] hover:text-[#111827]'
              : isLight
              ? 'bg-slate-100 text-slate-500 hover:text-slate-900'
              : 'bg-white/[0.06] text-zinc-400 hover:text-white'
          }`}
        >
          <X className="w-4 h-4" />
        </button>

        {/* Lottie Vector Animation */}
        <div
          ref={containerRef}
          className="w-32 h-32 mx-auto -mt-2 mb-1 flex items-center justify-center"
          aria-hidden="true"
        />

        <h3 className="text-lg font-extrabold tracking-tight">
          Payment Successful
        </h3>
        <p
          className={`text-xs mt-1 ${
            isIvory ? 'text-[#6B7280]' : isLight ? 'text-slate-500' : 'text-zinc-400'
          }`}
        >
          Your wallet has been credited instantly
        </p>

        {/* Amount Display */}
        <div
          className={`mt-4 py-3 px-4 rounded-2xl border ${
            isIvory
              ? 'bg-[#ECFDF5] border-[#BBF7D0]'
              : isLight
              ? 'bg-emerald-50 border-emerald-200'
              : 'bg-emerald-500/10 border-emerald-500/20'
          }`}
        >
          <div
            className={`text-2xl font-extrabold font-mono tabular-nums ${
              isIvory ? 'text-[#14532D]' : 'text-emerald-500'
            }`}
          >
            +₹{Number(data.amountInr || 0).toLocaleString('en-IN')}
          </div>
          <div
            className={`text-[11px] font-medium mt-0.5 ${
              isIvory ? 'text-[#166534]' : isLight ? 'text-emerald-700' : 'text-emerald-300'
            }`}
          >
            {data.methodLabel}
          </div>
          {data.referenceId && (
            <div
              className={`text-[11px] font-mono mt-1 truncate ${
                isIvory ? 'text-[#6B7280]' : isLight ? 'text-slate-500' : 'text-zinc-400'
              }`}
            >
              Ref: {data.referenceId}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="mt-5 flex flex-col gap-2">
          <button
            type="button"
            onClick={onGoToStore}
            className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] cursor-pointer ${
              isIvory
                ? 'bg-[#14532D] hover:bg-[#166534]'
                : 'bg-emerald-600 hover:bg-emerald-500'
            }`}
          >
            <span>Go to Store</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onViewHistory}
            className={`w-full py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border transition-all active:scale-[0.98] cursor-pointer ${
              isIvory
                ? 'bg-[#F7F6F2] border-[#E8E6E0] text-[#111827] hover:bg-[#EEEDE8]'
                : isLight
                ? 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                : 'bg-white/[0.04] border-white/10 text-zinc-200 hover:bg-white/[0.08]'
            }`}
          >
            <ReceiptText className="w-3.5 h-3.5" />
            <span>View History</span>
          </button>
        </div>

        {/* Subtle Auto-Close Progress Bar */}
        <div
          className={`absolute bottom-0 left-0 right-0 h-1 overflow-hidden ${
            isIvory ? 'bg-[#E8E6E0]' : isLight ? 'bg-slate-100' : 'bg-white/[0.06]'
          }`}
        >
          <div
            className={`h-full origin-left ${
              isIvory ? 'bg-[#14532D]' : 'bg-emerald-500'
            }`}
            style={{
              animation: `payment-success-countdown ${AUTO_CLOSE_MS}ms linear forwards`,
            }}
          />
        </div>
      </div>
    </div>,
    document.body
  );
};
