import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ShieldCheck,
  Check,
  ExternalLink,
  CreditCard,
  AlertTriangle,
  Scale,
  Lock,
  ArrowRight,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { hapticFeedback } from '../../utils/haptics';

interface TermsAcceptanceModalProps {
  isOpen: boolean;
  onAccept: () => void;
}

export const TermsAcceptanceModal: React.FC<TermsAcceptanceModalProps> = ({
  isOpen,
  onAccept,
}) => {
  const { theme } = useApp();
  const isLight = theme === 'light';
  const isIvory = theme === 'ivory';
  const [isChecked, setIsChecked] = useState(false);

  // Prevent background scrolling while modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleOpenTermsLink = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    hapticFeedback.light();
    const url = 'https://profather.in/DeamonOTPbot';
    try {
      if (window.Telegram?.WebApp?.openLink) {
        window.Telegram.WebApp.openLink(url);
        return;
      }
      if (window.Telegram?.WebApp?.openTelegramLink) {
        window.Telegram.WebApp.openTelegramLink(url);
        return;
      }
    } catch {}
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleToggleCheckbox = () => {
    hapticFeedback.light();
    setIsChecked((prev) => !prev);
  };

  const handleContinue = () => {
    if (!isChecked) return;
    hapticFeedback.success();
    onAccept();
  };

  const policyItems = [
    {
      icon: CreditCard,
      title: 'Non-Refundable Payments',
      desc: 'All deposits and purchases are final and non-refundable. Cheap quality accounts carry zero warranty.',
      iconBox: isIvory
        ? 'bg-amber-50 border-amber-200 text-amber-700'
        : isLight
        ? 'bg-amber-50 border-amber-200 text-amber-600'
        : 'bg-amber-500/10 border-amber-500/25 text-amber-400',
    },
    {
      icon: AlertTriangle,
      title: 'Account Longevity & Platform Risk',
      desc: 'Telegram account bans, freezes, or logouts depend on your usage and device environment. Use at your own risk.',
      iconBox: isIvory
        ? 'bg-rose-50 border-rose-200 text-rose-700'
        : isLight
        ? 'bg-rose-50 border-rose-200 text-rose-600'
        : 'bg-rose-500/10 border-rose-500/25 text-rose-400',
    },
    {
      icon: Scale,
      title: 'Strict Conduct & Anti-Abuse',
      desc: 'Abusive language, false scam accusations, or malicious disputes towards admin/support will result in permanent ban and balance removal.',
      iconBox: isIvory
        ? 'bg-[#ECFDF5] border-[#BBF7D0] text-[#14532D]'
        : isLight
        ? 'bg-violet-50 border-violet-200 text-[#7c3aed]'
        : 'bg-purple-500/10 border-purple-500/25 text-[#a78bfa]',
    },
    {
      icon: Lock,
      title: 'Account Security Notice',
      desc: 'Always enable Two-Step Verification (2FA) and bind your recovery Gmail immediately upon receiving any account.',
      iconBox: isIvory
        ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
        : isLight
        ? 'bg-emerald-50 border-emerald-200 text-emerald-600'
        : 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400',
    },
  ];

  const modalNode = (
    <div
      data-gift-overlay={theme === 'offer' ? 'true' : undefined}
      className={`fixed inset-0 z-[99999] flex items-center justify-center p-3 sm:p-4 backdrop-blur-md animate-fade-in select-none ${
        isIvory ? 'bg-black/45' : isLight ? 'bg-slate-900/50' : 'bg-black/85'
      }`}
    >
      {/* Modal Dialog */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="terms-modal-title"
        className={`relative w-full max-w-[430px] rounded-3xl p-5 sm:p-6 shadow-2xl flex flex-col max-h-[92vh] overflow-hidden animate-slide-up border ${
          isIvory
            ? 'bg-[#FFFFFF] border-[#E8E6E0] text-[#111827]'
            : isLight
            ? 'bg-white border-[#E5DCF4] text-[#211536]'
            : theme === 'offer'
            ? 'bg-[#26111E] border-[#4A1F38] text-[#FFF7ED]'
            : 'bg-[#121218] border-[#272738] text-white'
        }`}
      >
        {/* Top accent bar */}
        <div
          className={`absolute top-0 left-1/2 -translate-x-1/2 w-36 h-[3px] rounded-b-full ${
            isIvory
              ? 'bg-[#14532D]'
              : theme === 'offer'
              ? 'bg-gradient-to-r from-transparent via-[#F59E0B] to-transparent'
              : 'bg-gradient-to-r from-transparent via-[#7c3aed] to-transparent'
          }`}
        />

        {/* Header Emblem & Title */}
        <div className="flex flex-col items-center text-center pt-1 shrink-0">
          <div
            className={`w-12 h-12 rounded-2xl border flex items-center justify-center mb-2.5 ${
              isIvory
                ? 'bg-[#ECFDF5] border-[#BBF7D0] text-[#14532D]'
                : isLight
                ? 'bg-violet-50 border-violet-200 text-[#7c3aed]'
                : theme === 'offer'
                ? 'bg-[#F59E0B]/15 border-[#F59E0B]/40 text-[#FBBF24]'
                : 'bg-gradient-to-br from-[#7c3aed]/25 to-[#6366f1]/10 border-[#7c3aed]/40 text-[#a78bfa] shadow-violet-glow-sm'
            }`}
          >
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h2
            id="terms-modal-title"
            className={`text-base sm:text-lg font-extrabold tracking-tight ${
              isIvory ? 'text-[#111827]' : isLight ? 'text-[#211536]' : 'text-white'
            }`}
          >
            Terms, Conditions &amp; Policies
          </h2>
          <p
            className={`text-[11px] sm:text-xs mt-1 max-w-[330px] leading-relaxed ${
              isIvory ? 'text-[#6B7280]' : isLight ? 'text-[#64748b]' : 'text-[#a1a1aa]'
            }`}
          >
            Please review our official service rules and policies before using Deamon OTP.
          </p>
        </div>

        {/* Policy Highlights */}
        <div className="flex-1 overflow-y-auto no-scrollbar space-y-2 my-3.5 pr-0.5">
          {policyItems.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className={`p-3 rounded-2xl border flex items-start gap-2.5 ${
                  isIvory
                    ? 'bg-[#F7F6F2] border-[#E8E6E0]'
                    : isLight
                    ? 'bg-[#FAF8FF] border-[#E5DCF4]'
                    : 'bg-[#171722] border-[#262635]'
                }`}
              >
                <div className={`p-1.5 rounded-lg border shrink-0 mt-0.5 ${item.iconBox}`}>
                  <Icon className="w-3.5 h-3.5" />
                </div>
                <div className="flex flex-col">
                  <span
                    className={`text-[11px] font-bold ${
                      isIvory ? 'text-[#111827]' : isLight ? 'text-[#211536]' : 'text-white'
                    }`}
                  >
                    {item.title}
                  </span>
                  <span
                    className={`text-[10px] leading-relaxed mt-0.5 ${
                      isIvory ? 'text-[#4B5563]' : isLight ? 'text-[#64748b]' : 'text-[#a1a1aa]'
                    }`}
                  >
                    {item.desc}
                  </span>
                </div>
              </div>
            );
          })}

          {/* Full Document Link */}
          <div
            className={`p-2.5 px-3 rounded-2xl border flex items-center justify-between text-xs ${
              isIvory
                ? 'bg-[#F7F6F2] border-[#E8E6E0]'
                : isLight
                ? 'bg-[#FAF8FF] border-[#E5DCF4]'
                : 'bg-[#161622] border-[#27273a]'
            }`}
          >
            <span className={`text-[11px] ${isIvory ? 'text-[#6B7280]' : isLight ? 'text-[#64748b]' : 'text-[#a1a1aa]'}`}>
              View full document:
            </span>
            <button
              type="button"
              onClick={handleOpenTermsLink}
              className={`text-[11px] font-bold inline-flex items-center gap-1 hover:underline cursor-pointer active:scale-95 transition-all ${
                isIvory
                  ? 'text-[#14532D]'
                  : isLight
                  ? 'text-[#7c3aed]'
                  : 'text-[#a78bfa] hover:text-[#c4b5fd]'
              }`}
            >
              <span>Terms and Conditions</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Checkbox Section */}
        <div
          onClick={handleToggleCheckbox}
          className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-start gap-3 shrink-0 ${
            isChecked
              ? isIvory
                ? 'bg-[#ECFDF5] border-[#14532D]/40'
                : isLight
                ? 'bg-violet-50 border-[#7c3aed]/50'
                : 'bg-[#181826] border-[#7c3aed]/50'
              : isIvory
              ? 'bg-[#F7F6F2] border-[#E8E6E0] hover:border-[#D6D3CB]'
              : isLight
              ? 'bg-[#FAF8FF] border-[#E5DCF4] hover:border-violet-300'
              : 'bg-[#14141d] border-[#262635] hover:border-[#38384d]'
          }`}
        >
          <div
            className={`w-5 h-5 mt-0.5 rounded-md border flex items-center justify-center shrink-0 transition-all ${
              isChecked
                ? isIvory
                  ? 'bg-[#14532D] border-[#14532D] text-white'
                  : 'bg-[#7c3aed] border-[#7c3aed] text-white shadow-violet-glow-sm'
                : isIvory
                ? 'border-[#D1D5DB] bg-white'
                : isLight
                ? 'border-violet-300 bg-white'
                : 'border-[#3f3f52] bg-[#0f0f15]'
            }`}
          >
            {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
          </div>

          <label
            className={`text-[11px] sm:text-xs leading-tight cursor-pointer select-none ${
              isIvory ? 'text-[#374151]' : isLight ? 'text-[#3B2660]' : 'text-[#d4d4d8]'
            }`}
          >
            I have read, understood, and accept all the{' '}
            <span
              onClick={handleOpenTermsLink}
              className={`underline font-semibold ${
                isIvory
                  ? 'text-[#14532D]'
                  : isLight
                  ? 'text-[#7c3aed]'
                  : 'text-[#a78bfa] hover:text-[#c4b5fd]'
              }`}
            >
              terms and conditions
            </span>{' '}
            and usage policies.
          </label>
        </div>

        {/* Action Button */}
        <div className="pt-3 shrink-0">
          <button
            type="button"
            onClick={handleContinue}
            disabled={!isChecked}
            className={`w-full py-3 px-4 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${
              isChecked
                ? isIvory
                  ? 'bg-[#14532D] hover:bg-[#166534] text-white shadow-sm active:scale-[0.98] cursor-pointer'
                  : theme === 'offer'
                  ? 'bg-[#F59E0B] hover:bg-[#FBBF24] text-[#1A0B14] shadow-md active:scale-[0.98] cursor-pointer'
                  : 'bg-gradient-to-r from-[#7c3aed] to-[#6366f1] text-white shadow-violet-glow hover:brightness-110 active:scale-[0.98] cursor-pointer'
                : isIvory
                ? 'bg-[#F7F6F2] text-[#9CA3AF] border border-[#E8E6E0] cursor-not-allowed'
                : isLight
                ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                : theme === 'offer'
                ? 'bg-[#331628] text-[#A68097] border border-[#4A1F38] cursor-not-allowed opacity-70'
                : 'bg-[#1a1a24] text-[#52525b] border border-[#262635] cursor-not-allowed opacity-60'
            }`}
          >
            <span>{isChecked ? 'Accept & Continue' : 'Check Box to Continue'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined'
    ? createPortal(modalNode, document.body)
    : null;
};
