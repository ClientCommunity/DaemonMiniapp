import React, { useEffect, useState } from 'react';
import { ArrowRight, Mail, ShieldCheck, Smartphone, X } from 'lucide-react';
import { isTelegramWebApp } from '../../api/client';
import { webAuthApi } from '../../api/endpoints';
import { useApp } from '../../context/AppContext';
import { hapticFeedback } from '../../utils/haptics';

const SKIP_COOLDOWN_MS = 24 * 60 * 60 * 1000; // 24 hours

interface AccountBackupPromptModalProps {
  suppressed?: boolean;
}

export const AccountBackupPromptModal: React.FC<AccountBackupPromptModalProps> = ({
  suppressed = false,
}) => {
  const { user, theme, setActiveTab, backendConnected, isInitialLoading } = useApp();
  const isTg = isTelegramWebApp();
  const isLight = theme === 'light';

  const [isOpen, setIsOpen] = useState(false);

  const storageKey = isTg
    ? `krish_backup_prompt_skip_tg_${user.id || 'anon'}`
    : `krish_backup_prompt_skip_web_${user.id || 'anon'}`;

  useEffect(() => {
    if (suppressed || isInitialLoading || !backendConnected || !user.id) return;

    // Respect 24h skip cooldown
    try {
      const skippedAt = Number(localStorage.getItem(storageKey) || '0');
      if (skippedAt && Date.now() - skippedAt < SKIP_COOLDOWN_MS) {
        return;
      }
    } catch {}

    let cancelled = false;
    if (isTg) {
      Promise.all([
        webAuthApi.getTelegramBackupStatus().catch(() => null),
        webAuthApi.getSettings().catch(() => null),
      ]).then(([backupRes, settingsRes]) => {
        if (cancelled) return;
        const hasLinkedEmail = Boolean(
          backupRes?.is_linked ||
            backupRes?.pending_backup_email ||
            settingsRes?.account_link ||
            (settingsRes?.email && settingsRes.email.includes('@'))
        );
        if (!hasLinkedEmail) {
          setIsOpen(true);
        }
      });
    } else {
      webAuthApi
        .getSettings()
        .then((res) => {
          if (cancelled || !res?.success) return;
          const hasTg = Boolean(res.account_link?.telegram_user_id);
          if (!hasTg) {
            setIsOpen(true);
          }
        })
        .catch(() => {
          // Silent — never block user on network check
        });
    }

    return () => {
      cancelled = true;
    };
  }, [suppressed, isInitialLoading, backendConnected, user.id, isTg, storageKey]);

  if (!isOpen) return null;

  const handleSkip = () => {
    hapticFeedback.light();
    try {
      localStorage.setItem(storageKey, String(Date.now()));
    } catch {}
    setIsOpen(false);
  };

  const handleContinue = () => {
    hapticFeedback.medium();
    setIsOpen(false);
    try {
      sessionStorage.setItem('krish_open_telegram_tab', '1');
    } catch {}
    window.dispatchEvent(new Event('krish_open_telegram'));
    setActiveTab('settings');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn"
      onClick={handleSkip}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full max-w-sm rounded-3xl p-5 shadow-2xl overflow-hidden animate-slideUp ${
          isLight
            ? 'bg-white border border-slate-200 text-slate-900'
            : 'bg-[#14141d] border border-[#262630] text-white'
        }`}
      >
        <button
          type="button"
          onClick={handleSkip}
          aria-label="Skip for now"
          className={`absolute top-3.5 right-3.5 w-7 h-7 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
            isLight
              ? 'bg-slate-100 hover:bg-slate-200 text-slate-500'
              : 'bg-white/[0.06] hover:bg-white/[0.12] text-[#a1a1aa]'
          }`}
        >
          <X className="w-3.5 h-3.5" />
        </button>

        {/* Icon Header */}
        <div className="flex items-center gap-3 mb-3.5 pr-6">
          <div className="w-11 h-11 rounded-2xl bg-[#7c3aed]/15 border border-[#7c3aed]/30 flex items-center justify-center shrink-0">
            {isTg ? (
              <Mail className="w-5 h-5 text-[#a78bfa]" />
            ) : (
              <Smartphone className="w-5 h-5 text-[#a78bfa]" />
            )}
          </div>
          <div className="flex flex-col">
            <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-[#22c55e]">
              <ShieldCheck className="w-3 h-3" />
              <span>{isTg ? 'Account Backup' : 'Account Sync'}</span>
            </span>
            <h3 className={`text-sm font-extrabold leading-snug ${isLight ? 'text-slate-900' : 'text-white'}`}>
              {isTg
                ? 'Backup Your Account via Email'
                : 'Do you have a Telegram account on this platform?'}
            </h3>
          </div>
        </div>

        {/* Description */}
        <p className={`text-xs leading-relaxed mb-5 ${isLight ? 'text-slate-600' : 'text-[#a1a1aa]'}`}>
          {isTg
            ? 'Connect an email address to protect your wallet balance and order history, and log in seamlessly on our website anytime.'
            : 'Connect your Telegram account now to combine your balances, active OTPs, and order history across both platforms.'}
        </p>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleSkip}
            className="btn-25d-secondary flex-1 py-2.5 rounded-xl text-xs font-bold cursor-pointer"
          >
            Skip
          </button>
          <button
            type="button"
            onClick={handleContinue}
            className="btn-25d-primary flex-[1.4] py-2.5 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>{isTg ? 'Continue' : 'Connect Now'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
