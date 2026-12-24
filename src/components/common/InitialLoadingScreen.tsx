import React, { useState, useEffect } from 'react';
import { Zap } from 'lucide-react';
import { DEAMON_BRAND_LOGO } from '../../assets/brandLogo';
import { isTelegramWebApp } from '../../api/client';

const IVORY_ICON_URL = `${((import.meta as unknown as { env?: { BASE_URL?: string } })?.env?.BASE_URL || '/').replace(/\/$/, '')}/ivory-icon.png`;

interface InitialLoadingScreenProps {
  statusMessage?: string;
  step?: number;
}

export const InitialLoadingScreen: React.FC<InitialLoadingScreenProps> = ({
  step = 1,
}) => {
  const [progress, setProgress] = useState(25);
  const isIvory = (() => {
    try {
      return localStorage.getItem('krish_theme') === 'ivory';
    } catch {
      return false;
    }
  })();

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (step >= 3) {
          if (prev >= 100) {
            clearInterval(timer);
            return 100;
          }
          return Math.min(100, prev + 12);
        }

        if (step === 2) {
          if (prev >= 92) return prev;
          return Math.min(92, prev + Math.max(1, Math.floor((92 - prev) * 0.18)));
        }

        if (prev >= 65) return prev;
        return Math.min(65, prev + Math.max(1, Math.floor((65 - prev) * 0.16)));
      });
    }, 30);

    return () => clearInterval(timer);
  }, [step]);

  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (Math.min(100, progress) / 100) * circumference;

  const isWebDesktop = !isTelegramWebApp();
  const savedTheme = (() => {
    try {
      return localStorage.getItem('krish_theme') || 'dark';
    } catch {
      return 'dark';
    }
  })();

  if (isWebDesktop) {
    const bgClass =
      savedTheme === 'ivory'
        ? 'bg-[#F7F6F2] text-[#111827]'
        : savedTheme === 'light'
        ? 'bg-[#F8FAFC] text-[#0F172A]'
        : savedTheme === 'offer'
        ? 'bg-[#1A0B14] text-[#FFF7ED]'
        : 'bg-[#0B0F17] text-[#F1F5F9]';
    const ringClass =
      savedTheme === 'ivory'
        ? 'border-[#14532D]/20 border-t-[#14532D]'
        : savedTheme === 'light'
        ? 'border-indigo-200 border-t-[#4F46E5]'
        : savedTheme === 'offer'
        ? 'border-[#F59E0B]/25 border-t-[#F59E0B]'
        : 'border-white/15 border-t-indigo-400';

    return (
      <div
        role="status"
        aria-live="polite"
        className={`w-full min-h-screen flex items-center justify-center ${bgClass} select-none`}
      >
        <div className="flex items-center gap-3 text-sm font-medium tracking-tight opacity-90">
          <span className={`w-4 h-4 rounded-full border-2 ${ringClass} animate-spin`} aria-hidden="true" />
          <span>Connecting...</span>
        </div>
      </div>
    );
  }

  if (isIvory) {
    return (
      <div className="relative w-full max-w-[430px] mx-auto min-h-screen bg-[#F7F6F2] text-[#111827] flex flex-col items-center justify-between py-12 px-6 shadow-2xl border-x border-[#E8E6E0] overflow-hidden select-none">
        {/* Top Subtle Status Badge */}
        <div className="w-full flex items-center justify-center pt-4">
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ECFDF5] border border-[#BBF7D0]">
            <div className="w-2 h-2 rounded-full bg-[#16A34A] animate-pulse" />
            <span className="text-[11px] font-bold text-[#14532D] tracking-wide">SYSTEM ONLINE</span>
          </div>
        </div>

        {/* Center Stage: Circular Progress Meter & Ivory Emblem */}
        <div className="flex flex-col items-center justify-center my-auto w-full">
          <div className="relative flex items-center justify-center mb-8">
            <svg className="w-36 h-36 -rotate-90 transform" viewBox="0 0 130 130">
              <defs>
                <linearGradient id="ivoryLoaderGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#14532D" />
                  <stop offset="100%" stopColor="#16A34A" />
                </linearGradient>
              </defs>
              <circle
                cx="65"
                cy="65"
                r={radius}
                stroke="#E8E6E0"
                strokeWidth="5"
                fill="transparent"
              />
              <circle
                cx="65"
                cy="65"
                r={radius}
                stroke="url(#ivoryLoaderGrad)"
                strokeWidth="5"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="transparent"
                style={{ transition: 'stroke-dashoffset 150ms ease-out' }}
              />
            </svg>

            <div className="absolute w-20 h-20 rounded-full bg-[#FFFFFF] border border-[#E8E6E0] flex items-center justify-center shadow-sm p-1.5 overflow-hidden">
              <img
                src={IVORY_ICON_URL}
                alt="Daemon OTP"
                className="w-full h-full object-contain rounded-full select-none pointer-events-none"
              />
            </div>
          </div>

          <div className="flex flex-col items-center text-center mb-8">
            <h1 className="text-2xl font-extrabold font-serif tracking-tight text-[#14532D] flex items-center gap-2">
              <span>Daemon</span>
              <span className="px-2 py-0.5 rounded-lg bg-[#14532D] text-white text-base font-sans font-extrabold tracking-wide">
                OTP
              </span>
            </h1>
            <p className="text-xs text-[#6B7280] font-medium tracking-wider uppercase mt-1.5">
              Virtual Numbers &amp; Services Hub
            </p>
          </div>

          <div className="w-full max-w-[240px] flex flex-col items-center">
            <div className="w-full flex items-center justify-between text-xs font-mono text-[#6B7280] mb-2 px-0.5">
              <span className="flex items-center gap-1.5 text-[#111827] font-medium">
                <span>Loading</span>
                <span className="inline-flex gap-0.5">
                  <span className="w-1 h-1 rounded-full bg-[#14532D] animate-bounce [animation-delay:0ms]" />
                  <span className="w-1 h-1 rounded-full bg-[#14532D] animate-bounce [animation-delay:150ms]" />
                  <span className="w-1 h-1 rounded-full bg-[#14532D] animate-bounce [animation-delay:300ms]" />
                </span>
              </span>
              <span className="font-bold text-[#14532D] tracking-tight tabular-nums">
                {Math.min(100, Math.round(progress))}%
              </span>
            </div>

            <div className="w-full h-1.5 bg-[#E8E6E0] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#14532D] rounded-full transition-all duration-150 ease-out"
                style={{ width: `${Math.min(100, Math.round(progress))}%` }}
              />
            </div>
          </div>
        </div>

        <div className="w-full flex items-center justify-center pb-2">
          <div className="flex items-center gap-1.5 text-[11px] text-[#6B7280] font-mono">
            <Zap className="w-3 h-3 text-[#166534]" />
            <span>Telegram Mini App • Fast &amp; Encrypted</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full max-w-[430px] mx-auto min-h-screen bg-[#0b0b0e] text-white flex flex-col items-center justify-between py-12 px-6 shadow-2xl border-x border-[#181820]/40 overflow-hidden select-none">
      {/* Background Cyber Ambient Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-[#7c3aed]/15 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/2 -translate-x-1/2 w-72 h-72 bg-[#3b82f6]/10 rounded-full blur-[90px] pointer-events-none" />

      {/* Top Subtle Status Badge */}
      <div className="w-full flex items-center justify-center pt-4">
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#181820]/60 border border-[#262630]/60 backdrop-blur-md">
          <div className="w-2 h-2 rounded-full bg-[#22c55e] animate-pulse" />
          <span className="text-[11px] font-medium text-[#a1a1aa] tracking-wide">SYSTEM ONLINE</span>
        </div>
      </div>

      {/* Center Stage: Circular Progress Meter & Emblem */}
      <div className="flex flex-col items-center justify-center my-auto w-full">
        {/* Modern Circular Progress Ring */}
        <div className="relative flex items-center justify-center mb-8">
          {/* Subtle outer breathing glow ring */}
          <div className="absolute w-36 h-36 rounded-full bg-gradient-to-tr from-[#7c3aed]/20 to-[#3b82f6]/20 blur-xl animate-pulse" />

          {/* SVG Progress Circle */}
          <svg className="w-36 h-36 -rotate-90 transform" viewBox="0 0 130 130">
            <defs>
              <linearGradient id="deamonLoaderGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#8b5cf6" />
                <stop offset="50%" stopColor="#6366f1" />
                <stop offset="100%" stopColor="#06b6d4" />
              </linearGradient>
            </defs>
            {/* Background Track */}
            <circle
              cx="65"
              cy="65"
              r={radius}
              stroke="#181820"
              strokeWidth="5"
              fill="transparent"
            />
            {/* Animated Progress Stroke */}
            <circle
              cx="65"
              cy="65"
              r={radius}
              stroke="url(#deamonLoaderGrad)"
              strokeWidth="5"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="transparent"
              style={{
                transition: 'stroke-dashoffset 150ms ease-out',
              }}
            />
          </svg>

          {/* Center Emblem inside the Circle */}
          <div className="absolute w-20 h-20 rounded-full bg-gradient-to-tr from-[#181820] to-[#121217] flex items-center justify-center shadow-inner border border-white/10 backdrop-blur-md p-1.5 overflow-hidden">
            <img
              src={DEAMON_BRAND_LOGO}
              alt="Deamon OTP Logo"
              className="w-full h-full object-contain drop-shadow-[0_0_14px_rgba(168,85,247,0.7)] animate-pulse select-none pointer-events-none"
            />
          </div>
        </div>

        {/* Title & Slogan */}
        <div className="flex flex-col items-center text-center mb-8">
          <h1 className="text-2xl font-black tracking-wider text-white uppercase flex items-center gap-1.5">
            DEAMON <span className="bg-gradient-to-r from-[#a78bfa] via-[#818cf8] to-[#38bdf8] bg-clip-text text-transparent">OTP</span>
          </h1>
          <p className="text-xs text-[#a1a1aa] font-medium tracking-wider uppercase mt-1">
            Virtual Numbers & Services Hub
          </p>
        </div>

        {/* Minimal Modern Loading Bar & Percentage */}
        <div className="w-full max-w-[240px] flex flex-col items-center">
          <div className="w-full flex items-center justify-between text-xs font-mono text-[#a1a1aa] mb-2 px-0.5">
            <span className="flex items-center gap-1.5 text-[#e4e4e7] font-medium">
              <span>Loading</span>
              <span className="inline-flex gap-0.5">
                <span className="w-1 h-1 rounded-full bg-[#8b5cf6] animate-bounce [animation-delay:0ms]" />
                <span className="w-1 h-1 rounded-full bg-[#8b5cf6] animate-bounce [animation-delay:150ms]" />
                <span className="w-1 h-1 rounded-full bg-[#8b5cf6] animate-bounce [animation-delay:300ms]" />
              </span>
            </span>
            <span className="font-bold text-white tracking-tight">{Math.min(100, Math.round(progress))}%</span>
          </div>

          <div className="w-full h-1.5 bg-[#181820] rounded-full overflow-hidden p-[1px] border border-[#262630]/70">
            <div
              className="h-full bg-gradient-to-r from-[#7c3aed] via-[#8b5cf6] to-[#06b6d4] rounded-full shadow-[0_0_10px_rgba(139,92,246,0.5)] transition-all duration-150 ease-out"
              style={{ width: `${Math.min(100, Math.round(progress))}%` }}
            />
          </div>
        </div>
      </div>

      {/* Bottom Secure Badge */}
      <div className="w-full flex items-center justify-center pb-2">
        <div className="flex items-center gap-1.5 text-[11px] text-[#71717a] font-mono">
          <Zap className="w-3 h-3 text-[#22c55e]" />
          <span>Telegram Mini App • Fast & Encrypted</span>
        </div>
      </div>
    </div>
  );
};
