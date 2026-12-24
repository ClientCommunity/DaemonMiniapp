import React from 'react';
import { ArrowLeft, Check, Gift, Moon, Sparkles, Sun } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { hapticFeedback } from '../../utils/haptics';

interface ThemeOption {
  id: 'ivory' | 'dark' | 'light' | 'offer';
  name: string;
  tagline: string;
  navLabel: string;
  swatches: string[];
  preview: {
    bg: string;
    card: string;
    border: string;
    accent: string;
    softAccent: string;
    text: string;
    muted: string;
    hasDrawer: boolean;
  };
}

const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'ivory',
    name: 'Ivory Mode',
    tagline: 'Crisp warm off-white canvas, forest green accents, custom icons & left drawer.',
    navLabel: 'Hamburger Drawer',
    swatches: ['#F7F6F2', '#FFFFFF', '#14532D', '#ECFDF5'],
    preview: {
      bg: '#F7F6F2',
      card: '#FFFFFF',
      border: '#E8E6E0',
      accent: '#14532D',
      softAccent: '#ECFDF5',
      text: '#111827',
      muted: '#6B7280',
      hasDrawer: true,
    },
  },
  {
    id: 'dark',
    name: 'Obsidian Dark',
    tagline: 'Deep obsidian night interface with glowing violet accents & bottom navigation.',
    navLabel: 'Bottom Bar',
    swatches: ['#0B0B0E', '#181820', '#7C3AED', '#22C55E'],
    preview: {
      bg: '#0b0b0e',
      card: '#181820',
      border: '#262630',
      accent: '#7c3aed',
      softAccent: '#251e3e',
      text: '#ffffff',
      muted: '#a1a1aa',
      hasDrawer: false,
    },
  },
  {
    id: 'light',
    name: 'Lavender Light',
    tagline: 'Clean bright lavender-tinted surfaces with classic bottom navigation.',
    navLabel: 'Bottom Bar',
    swatches: ['#FAF8FF', '#FFFFFF', '#7C3AED', '#EDE9FE'],
    preview: {
      bg: '#FAF8FF',
      card: '#FFFFFF',
      border: '#E5DCF4',
      accent: '#7C3AED',
      softAccent: '#EDE9FE',
      text: '#211536',
      muted: '#64748B',
      hasDrawer: false,
    },
  },
  {
    id: 'offer',
    name: 'Offer Theme',
    tagline: 'Festive ruby & gold gift-style theme with celebratory ribbon accents.',
    navLabel: 'Gift Edition',
    swatches: ['#1A0B14', '#26111E', '#F59E0B', '#EC4899'],
    preview: {
      bg: '#1A0B14',
      card: '#26111E',
      border: '#4A1F38',
      accent: '#F59E0B',
      softAccent: '#3D152C',
      text: '#FFF7ED',
      muted: '#D6B4C8',
      hasDrawer: false,
    },
  },
];

export const AppearanceView: React.FC = () => {
  const { theme, setTheme, setActiveTab } = useApp();
  const isIvory = theme === 'ivory';
  const isLight = theme === 'light';
  const isOffer = theme === 'offer';

  const handleSelectTheme = (id: 'ivory' | 'dark' | 'light' | 'offer') => {
    hapticFeedback.selection();
    setTheme(id);
  };

  return (
    <div className="w-full max-w-4xl lg:max-w-5xl xl:max-w-6xl mx-auto py-2 sm:py-4 px-1 sm:px-3 pb-10 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('home')}
          className="btn-25d-secondary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Home</span>
        </button>

        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold ${
            isIvory
              ? 'bg-[#ECFDF5] text-[#14532D]'
              : isLight
              ? 'bg-violet-100 text-[#7C3AED]'
              : isOffer
              ? 'bg-[#F59E0B]/15 text-[#FBBF24] border border-[#F59E0B]/30'
              : 'bg-[#7c3aed]/15 text-[#c4b5fd]'
          }`}
        >
          <img src={`${import.meta.env.BASE_URL}icons/palette.svg`} alt="Theme" className="w-4 h-4 object-contain" />
          <span>Active: {THEME_OPTIONS.find((t) => t.id === theme)?.name}</span>
        </span>
      </div>

      <div>
        <h1 className={`text-lg sm:text-xl font-extrabold tracking-tight ${isIvory ? 'text-[#111827]' : isLight ? 'text-[#211536]' : 'text-white'}`}>
          Appearance &amp; Theme
        </h1>
        <p className={`text-xs mt-0.5 ${isIvory ? 'text-[#6B7280]' : isLight ? 'text-[#74638B]' : 'text-[#a1a1aa]'}`}>
          Preview and switch your interface design live. Ivory Mode features a crisp light layout with a slide-out menu.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        {THEME_OPTIONS.map((opt) => {
          const isSelected = theme === opt.id;
          const p = opt.preview;

          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => handleSelectTheme(opt.id)}
              className={`text-left rounded-2xl p-3.5 border transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                isSelected
                  ? isIvory
                    ? 'bg-[#FFFFFF] border-[#14532D] ring-2 ring-[#14532D]/20 shadow-sm'
                    : isLight
                    ? 'bg-white border-[#7C3AED] ring-2 ring-[#7C3AED]/20 shadow-sm'
                    : isOffer
                    ? 'bg-[#26111E] border-[#F59E0B] ring-2 ring-[#F59E0B]/25'
                    : 'bg-[#181820] border-[#7c3aed] ring-2 ring-[#7c3aed]/25'
                  : isIvory
                  ? 'bg-[#FFFFFF] border-[#E8E6E0] hover:border-[#D6D3CB]'
                  : isLight
                  ? 'bg-white border-[#E5DCF4] hover:border-[#7C3AED]/40'
                  : isOffer
                  ? 'bg-[#26111E] border-[#4A1F38] hover:border-[#F59E0B]/50'
                  : 'bg-[#14141d] border-[#262630] hover:border-[#3b3b4d]'
              }`}
            >
              {/* Live Mini UI Preview */}
              <div
                style={{ backgroundColor: p.bg, borderColor: p.border }}
                className="w-full rounded-xl border p-2.5 space-y-2 overflow-hidden"
              >
                {/* Mini Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    {p.hasDrawer && (
                      <div className="space-y-0.5">
                        <div style={{ backgroundColor: p.text }} className="w-2.5 h-0.5 rounded" />
                        <div style={{ backgroundColor: p.text }} className="w-2.5 h-0.5 rounded" />
                        <div style={{ backgroundColor: p.text }} className="w-2.5 h-0.5 rounded" />
                      </div>
                    )}
                    <div style={{ backgroundColor: p.accent }} className="w-3.5 h-3.5 rounded-md" />
                    <div style={{ backgroundColor: p.text, opacity: 0.7 }} className="w-10 h-1.5 rounded" />
                  </div>
                  <div
                    style={{ backgroundColor: p.card, borderColor: p.border }}
                    className="w-4 h-4 rounded-full border"
                  />
                </div>

                {/* Mini Active Banner */}
                <div
                  style={{ backgroundColor: p.softAccent, borderColor: p.border }}
                  className="rounded-lg border px-2 py-1.5 flex items-center justify-between"
                >
                  <div className="space-y-1">
                    <div style={{ backgroundColor: p.text, opacity: 0.75 }} className="w-12 h-1.5 rounded" />
                    <div style={{ backgroundColor: p.muted, opacity: 0.5 }} className="w-8 h-1 rounded" />
                  </div>
                  <div style={{ backgroundColor: p.accent }} className="w-7 h-3 rounded-md" />
                </div>

                {/* Mini Balance + 3 Service Tiles */}
                <div
                  style={{ backgroundColor: p.card, borderColor: p.border }}
                  className="rounded-lg border p-2 space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <div style={{ color: p.accent }} className="text-[11px] font-extrabold">
                      ₹2,450
                    </div>
                    <div style={{ backgroundColor: p.accent }} className="w-8 h-2.5 rounded-full" />
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    {[0, 1, 2].map((idx) => (
                      <div
                        key={idx}
                        style={{ backgroundColor: p.bg, borderColor: p.border }}
                        className="h-5 rounded border flex items-center justify-center"
                      >
                        <div style={{ backgroundColor: p.softAccent }} className="w-2.5 h-2.5 rounded-sm" />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Mini Nav Indicator */}
                {!p.hasDrawer && (
                  <div
                    style={{ backgroundColor: p.card, borderColor: p.border }}
                    className="h-3 rounded-md border flex items-center justify-around px-2"
                  >
                    {[0, 1, 2, 3].map((dot) => (
                      <div
                        key={dot}
                        style={{ backgroundColor: dot === 0 ? p.accent : p.muted, opacity: dot === 0 ? 1 : 0.35 }}
                        className="w-1.5 h-1.5 rounded-full"
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Metadata & Swatches */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {opt.id === 'ivory' ? (
                      <Sparkles className="w-3.5 h-3.5 text-[#14532D]" />
                    ) : opt.id === 'dark' ? (
                      <Moon className="w-3.5 h-3.5 text-[#a78bfa]" />
                    ) : opt.id === 'offer' ? (
                      <Gift className="w-3.5 h-3.5 text-amber-400" />
                    ) : (
                      <Sun className="w-3.5 h-3.5 text-amber-500" />
                    )}
                    <span
                      className={`text-xs font-extrabold ${
                        isIvory ? 'text-[#111827]' : isLight ? 'text-[#211536]' : 'text-white'
                      }`}
                    >
                      {opt.name}
                    </span>
                  </div>

                  {isSelected && (
                    <span
                      className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isIvory
                          ? 'bg-[#ECFDF5] text-[#14532D]'
                          : isLight
                          ? 'bg-violet-100 text-[#7C3AED]'
                          : isOffer
                          ? 'bg-[#F59E0B]/20 text-[#FBBF24]'
                          : 'bg-[#7c3aed]/20 text-[#c4b5fd]'
                      }`}
                    >
                      <Check className="w-3 h-3" />
                      Active
                    </span>
                  )}
                </div>

                <p className={`text-[11px] leading-relaxed ${isIvory ? 'text-[#6B7280]' : isLight ? 'text-[#64748B]' : 'text-[#a1a1aa]'}`}>
                  {opt.tagline}
                </p>

                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center gap-1">
                    {opt.swatches.map((hex) => (
                      <span
                        key={hex}
                        title={hex}
                        style={{ backgroundColor: hex }}
                        className="w-4 h-4 rounded-full border border-black/15"
                      />
                    ))}
                  </div>
                  <span className={`text-[10px] font-semibold ${isIvory ? 'text-[#6B7280]' : 'text-[#71717a]'}`}>
                    {opt.navLabel}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
