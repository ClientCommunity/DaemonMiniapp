import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useDashboardSection } from '../common/DashboardPage';
import { ResellerEngine } from '../reseller/ResellerEngine';
import {
  ArrowLeft,
  Check,
  Copy,
  Share2,
  Sliders,
  Sparkles,
  Users,
  Wallet,
} from 'lucide-react';

export const ReferralsView: React.FC = () => {
  const { user, formatPrice, addToast, theme, setActiveTab } = useApp();
  const isIvory = theme === 'ivory';
  const isLight = theme === 'light';

  const [subTab, setSubTab] = useState<'standard' | 'reseller'>('standard');
  useDashboardSection(subTab);
  const [copiedRef, setCopiedRef] = useState(false);

  const referralLink = user.telegramId
    ? `https://t.me/DeamonOTPbot?start=ref_${user.telegramId}`
    : 'https://t.me/DeamonOTPbot?start=ref';

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(referralLink);
    setCopiedRef(true);
    addToast('Referral link copied to clipboard!', 'success', 'Link Copied');
    setTimeout(() => setCopiedRef(false), 2000);
  };

  const handleShareTelegram = () => {
    const shareText = encodeURIComponent(
      'Get instant virtual OTP numbers & Telegram accounts on Deamon OTP!'
    );
    const shareUrl = `https://t.me/share/url?url=${encodeURIComponent(referralLink)}&text=${shareText}`;
    try {
      if (window.Telegram?.WebApp?.openTelegramLink) {
        window.Telegram.WebApp.openTelegramLink(shareUrl);
        return;
      }
      if (navigator.share) {
        void navigator.share({
          title: 'Deamon OTP',
          text: 'Get instant virtual OTP numbers & Telegram accounts on Deamon OTP!',
          url: referralLink,
        });
        return;
      }
    } catch {}
    window.open(shareUrl, '_blank', 'noopener,noreferrer');
  };

  const cardCls = isIvory
    ? 'bg-[#FFFFFF] border border-[#E8E6E0] shadow-sm'
    : isLight
    ? 'bg-white border border-[#E5DCF4] shadow-sm'
    : 'bg-[#181820] border border-[#262630]';

  const subCardCls = isIvory
    ? 'bg-[#F7F6F2] border border-[#E8E6E0]'
    : isLight
    ? 'bg-[#FAF8FF] border border-[#E5DCF4]'
    : 'bg-[#121217] border border-[#262630]';

  const titleCls = isIvory
    ? 'text-[#111827]'
    : isLight
    ? 'text-[#211536]'
    : 'text-white';

  const mutedCls = isIvory
    ? 'text-[#6B7280]'
    : isLight
    ? 'text-[#74638B]'
    : 'text-[#a1a1aa]';

  return (
    <div className="w-full max-w-4xl lg:max-w-5xl mx-auto flex flex-col pt-2 pb-12 gap-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className={`p-2 rounded-xl border transition-colors cursor-pointer ${
              isIvory
                ? 'bg-[#FFFFFF] border-[#E8E6E0] text-[#111827] hover:bg-[#F7F6F2]'
                : isLight
                ? 'bg-white border-[#E5DCF4] text-[#211536] hover:bg-purple-50'
                : 'bg-[#181820] border-[#262630] text-white hover:bg-[#22222d]'
            }`}
            aria-label="Back to Account"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className={`text-base sm:text-lg font-extrabold tracking-tight flex items-center gap-2 ${titleCls}`}>
              <img src={`${import.meta.env.BASE_URL}icons/gift.svg`} alt="Refer & Earn" className="w-6 h-6 shrink-0 object-contain" />
              <span>Refer &amp; Earn</span>
            </h2>
            <p className={`text-[11px] ${mutedCls}`}>
              Invite friends and earn lifetime commission on every deposit
            </p>
          </div>
        </div>

        <span
          className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full border ${
            isIvory
              ? 'bg-[#ECFDF5] border-[#BBF7D0] text-[#14532D]'
              : isLight
              ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
              : 'bg-emerald-500/15 border-emerald-500/30 text-[#22c55e]'
          }`}
        >
          10% Lifetime
        </span>
      </div>

      {/* Mode Switcher: Standard Referral vs Reseller Link */}
      <div
        className={`p-1 rounded-2xl border grid grid-cols-2 gap-1 ${
          isIvory
            ? 'bg-[#FFFFFF] border-[#E8E6E0]'
            : isLight
            ? 'bg-white border-[#E5DCF4]'
            : 'bg-[#121217] border-[#262630]'
        }`}
      >
        <button
          type="button"
          onClick={() => setSubTab('standard')}
          className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            subTab === 'standard'
              ? isIvory
                ? 'bg-[#14532D] text-white shadow-sm'
                : 'bg-[#7c3aed] text-white shadow-sm'
              : `${mutedCls} hover:opacity-80`
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>Referral Link</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('reseller')}
          className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            subTab === 'reseller'
              ? isIvory
                ? 'bg-[#14532D] text-white shadow-sm'
                : 'bg-[#7c3aed] text-white shadow-sm'
              : `${mutedCls} hover:opacity-80`
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>Reseller Engine</span>
        </button>
      </div>

      {subTab === 'standard' ? (
        <div className="flex flex-col gap-3.5">
          {/* Desktop: Stats + Invite Link side-by-side */}
          <div className="flex flex-col gap-3.5 lg:grid lg:grid-cols-12 lg:gap-4 lg:items-stretch">
            {/* Stats Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-1 gap-3 lg:col-span-4">
              <div className={`p-4 rounded-2xl ${cardCls}`}>
                <div className="flex items-center gap-1.5 mb-1">
                  <Wallet className={`w-3.5 h-3.5 ${isIvory ? 'text-[#14532D]' : 'text-[#22c55e]'}`} />
                  <span className={`text-[11px] font-semibold ${mutedCls}`}>Referral Earnings</span>
                </div>
                <div className={`text-xl font-extrabold tabular-nums ${isIvory ? 'text-[#14532D]' : 'text-[#22c55e]'}`}>
                  {formatPrice(user.salesBalance || 0)}
                </div>
              </div>

              <div className={`p-4 rounded-2xl ${cardCls}`}>
                <div className="flex items-center gap-1.5 mb-1">
                  <Sparkles className={`w-3.5 h-3.5 ${isIvory ? 'text-[#14532D]' : isLight ? 'text-[#7C3AED]' : 'text-[#a78bfa]'}`} />
                  <span className={`text-[11px] font-semibold ${mutedCls}`}>Reward Rate</span>
                </div>
                <div className={`text-xl font-extrabold tabular-nums ${titleCls}`}>
                  10% <span className={`text-xs font-semibold ${mutedCls}`}>per friend</span>
                </div>
              </div>
            </div>

            {/* Shareable Referral Link Card */}
            <div className={`p-4 sm:p-5 rounded-2xl space-y-3.5 lg:col-span-8 flex flex-col justify-between ${cardCls}`}>
              <div>
                <h3 className={`text-sm font-extrabold ${titleCls}`}>Your Personal Invite Link</h3>
                <p className={`text-[11px] mt-0.5 ${mutedCls}`}>
                  Share this link with friends. When they join and deposit, your commission is credited automatically.
                </p>
              </div>

              <div className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 ${subCardCls}`}>
                <span className={`text-xs font-mono truncate select-all ${titleCls}`}>
                  {referralLink}
                </span>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    isIvory
                      ? 'bg-[#FFFFFF] hover:bg-[#ECFDF5] text-[#14532D] border border-[#E8E6E0]'
                      : isLight
                      ? 'bg-white hover:bg-purple-50 text-[#7C3AED] border border-[#E5DCF4]'
                      : 'bg-[#1f1f2a] hover:bg-[#262635] text-white border border-[#262630]'
                  }`}
                >
                  {copiedRef ? <Check className="w-3.5 h-3.5 text-[#22c55e]" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedRef ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleShareTelegram}
                className={`w-full py-2.5 px-4 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer ${
                  isIvory
                    ? 'bg-[#14532D] hover:bg-[#166534] text-white shadow-sm'
                    : 'btn-25d-primary text-white'
                }`}
              >
                <Share2 className="w-4 h-4" />
                <span>Share Invite Link</span>
              </button>
            </div>
          </div>

          {/* How It Works */}
          <div className={`p-4 rounded-2xl space-y-2.5 ${cardCls}`}>
            <h4 className={`text-xs font-extrabold uppercase tracking-wider ${mutedCls}`}>
              How Refer &amp; Earn Works
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {[
                { step: '1', title: 'Share Link', desc: 'Send your invite link to friends or communities.' },
                { step: '2', title: 'Friend Joins', desc: 'They start the bot and make their first deposit.' },
                { step: '3', title: 'Earn Instantly', desc: 'Receive referral rewards directly to your balance.' },
              ].map((item) => (
                <div key={item.step} className={`p-3 rounded-xl ${subCardCls}`}>
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className={`w-5 h-5 rounded-full text-[10px] font-extrabold flex items-center justify-center ${
                        isIvory
                          ? 'bg-[#14532D] text-white'
                          : isLight
                          ? 'bg-[#7C3AED] text-white'
                          : 'bg-[#7c3aed]/25 text-[#a78bfa]'
                      }`}
                    >
                      {item.step}
                    </span>
                    <span className={`text-xs font-bold ${titleCls}`}>{item.title}</span>
                  </div>
                  <p className={`text-[11px] leading-relaxed ${mutedCls}`}>{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <ResellerEngine />
      )}
    </div>
  );
};
