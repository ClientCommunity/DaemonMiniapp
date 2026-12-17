import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { useApp } from '../../context/AppContext';
import { OtpAppCode, VirtualOtpServiceItem } from '../../types';
import { PlatformIcon } from '../common/PlatformIcon';
import { PriceSortFilter, PriceSortOrder } from '../common/PriceSortFilter';
import { PriceRangeFilter, parsePriceRangeInr, matchesPriceRangeInr } from '../common/PriceRangeFilter';
import { Search, ShoppingBag, Radio, X, Globe, Sparkles, Layers, Check, Server, Repeat, Square, RefreshCw } from 'lucide-react';
import { ActiveOtpCard } from '../dashboard/ActiveOtpCard';
import { Server34SkeletonList } from '../common/GlassSkeleton';
import { unlockAudio } from '../../utils/soundAlerts';

interface Server34OtpProps {
  serverId: 3 | 4 | 6 | 7;
}

interface AppChipItem {
  code: OtpAppCode;
  label: string;
  count: number;
  badge?: string;
  order?: number;
}

/**
 * Matches a virtual OTP service item against an active category filter.
 * Handles canonical codes (wa, tg, ig, go, snap, fb, etc.), slug comparisons,
 * and exact service name matches.
 */
function matchesCategory(item: VirtualOtpServiceItem, cat: string): boolean {
  if (!cat || cat === 'all') return true;
  const c = cat.toLowerCase().trim();
  const itemCat = (item.category || '').toLowerCase().trim();
  if (itemCat === c) return true;

  const code = (item.serviceCode || '').toLowerCase().trim();
  if (code === c) return true;

  const name = (item.serviceName || '').toLowerCase();
  if (c === 'wa') return name.includes('whatsapp') || code === 'wa';
  if (c === 'tg') return name.includes('telegram') || code === 'tg';
  if (c === 'ig') return name.includes('instagram') || name.includes('insta') || code === 'ig';
  if (c === 'go') return name.includes('google') || name.includes('gmail') || code === 'go';
  if (c === 'snap') return name.includes('snapchat') || name.includes('snap') || code === 'snap' || code === 'fu';
  if (c === 'fb') return name.includes('facebook') || code === 'fb';
  if (c === 'tiktok' || c === 'tk') return name.includes('tiktok') || code === 'tk';
  if (c === 'twitter' || c === 'tw' || c === 'x') return name.includes('twitter') || name === 'x' || code === 'tw';
  if (c === 'discord' || c === 'dc') return name.includes('discord') || code === 'dc';
  if (c === 'openai') return name.includes('openai') || name.includes('chatgpt') || code === 'oa';
  if (c === 'steam') return name.includes('steam') || code === 'steam';

  return name.includes(c);
}

export const Server34Otp: React.FC<Server34OtpProps> = ({ serverId }) => {
  const {
    user,
    theme,
    currency,
    formatPrice,
    requestVirtualOtp,
    requestVirtualOtpAttempt,
    activeOtpSession,
    addToast,
    server34Items,
    isServerLoading,
    refreshVirtualServer,
  } = useApp();
  const isIvory = theme === 'ivory';
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [autoTarget, setAutoTarget] = useState<VirtualOtpServiceItem | null>(null);
  const [autoAttempts, setAutoAttempts] = useState<number>(0);
  const autoRunningRef = useRef<boolean>(false);
  const autoInFlightRef = useRef<boolean>(false);
  const autoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stopAutoClicker = useCallback(
    (reasonToast?: string) => {
      autoRunningRef.current = false;
      autoInFlightRef.current = false;
      if (autoTimerRef.current) {
        clearTimeout(autoTimerRef.current);
        autoTimerRef.current = null;
      }
      setAutoTarget(null);
      setAutoAttempts(0);
      if (reasonToast) {
        addToast(reasonToast, 'info', 'Auto Clicker Stopped');
      }
    },
    [addToast]
  );

  const runAutoLoop = useCallback(
    async (service: VirtualOtpServiceItem) => {
      if (!autoRunningRef.current || autoInFlightRef.current) return;
      autoInFlightRef.current = true;
      setAutoAttempts((c) => c + 1);

      const res = await requestVirtualOtpAttempt(service, {
        autoClicker: true,
        silentFailToast: true,
      });

      autoInFlightRef.current = false;

      if (!autoRunningRef.current) return;

      if (res.ok) {
        stopAutoClicker();
        return;
      }

      if (res.reason === 'insufficient_balance' || res.reason === 'active_session') {
        stopAutoClicker();
        return;
      }

      const delayMs = res.reason === 'rate_limit' ? 4000 : 2000;
      autoTimerRef.current = setTimeout(() => {
        void runAutoLoop(service);
      }, delayMs);
    },
    [requestVirtualOtpAttempt, stopAutoClicker]
  );

  const startAutoClicker = useCallback(
    (service: VirtualOtpServiceItem) => {
      unlockAudio();
      if (activeOtpSession && activeOtpSession.status === 'waiting') {
        addToast(
          'Finish or cancel your active OTP session before starting Auto Clicker.',
          'warning',
          'Active Session Exists'
        );
        return;
      }
      const totalAvail = (user.balance || 0) + (user.promoBalance || 0);
      if (totalAvail < service.priceInr) {
        addToast(
          `Insufficient balance. Required: ${formatPrice(service.priceInr)}, Available: ${formatPrice(totalAvail)}.`,
          'error',
          'Insufficient Balance'
        );
        return;
      }

      stopAutoClicker();
      autoRunningRef.current = true;
      setAutoTarget(service);
      setAutoAttempts(0);
      void runAutoLoop(service);
    },
    [activeOtpSession, addToast, formatPrice, runAutoLoop, stopAutoClicker, user.balance, user.promoBalance]
  );

  // Safety stops: server switch, active OTP started, tab hidden/minimized, or unmount
  useEffect(() => {
    if (autoRunningRef.current) {
      stopAutoClicker();
    }
  }, [serverId, stopAutoClicker]);

  useEffect(() => {
    if (activeOtpSession?.status === 'waiting' && autoRunningRef.current && !autoInFlightRef.current) {
      stopAutoClicker();
    }
  }, [activeOtpSession?.status, stopAutoClicker]);

  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden && autoRunningRef.current) {
        stopAutoClicker('Auto Clicker stopped because you left or minimized the app.');
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      autoRunningRef.current = false;
      if (autoTimerRef.current) {
        clearTimeout(autoTimerRef.current);
      }
    };
  }, [stopAutoClicker]);
  const { minInr, maxInr } = useMemo(
    () => parsePriceRangeInr(minPrice, maxPrice, currency, user.exchangeRateUsdt),
    [minPrice, maxPrice, currency, user.exchangeRateUsdt]
  );

  const [activeCategory, setActiveCategory] = useState<OtpAppCode>(() => {
    try {
      const saved = localStorage.getItem(`krish_otp_cat_s${serverId}`);
      if (saved === 'spam') return 'snap';
      return (saved as OtpAppCode) || 'all';
    } catch {
      return 'all';
    }
  });
  const [search, setSearch] = useState<string>(() => {
    try {
      return localStorage.getItem(`krish_otp_search_s${serverId}`) || '';
    } catch {
      return '';
    }
  });
  const [debouncedSearch, setDebouncedSearch] = useState(search);
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 150);
    return () => clearTimeout(timer);
  }, [search]);
  const [priceSort, setPriceSort] = useState<PriceSortOrder>(() => {
    try {
      const saved = localStorage.getItem(`krish_otp_sort_s${serverId}`);
      return (saved as PriceSortOrder) || 'default';
    } catch {
      return 'default';
    }
  });
  const [displayCount, setDisplayCount] = useState(60);
  const observerRef = React.useRef<HTMLDivElement | null>(null);
  const [isAppPickerOpen, setIsAppPickerOpen] = useState(false);
  const [appPickerSearch, setAppPickerSearch] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(`krish_otp_cat_s${serverId}`, activeCategory);
      localStorage.setItem(`krish_otp_search_s${serverId}`, search);
      localStorage.setItem(`krish_otp_sort_s${serverId}`, priceSort);
    } catch {}
  }, [activeCategory, search, priceSort, serverId]);

  const isServer3 = serverId === 3;

  // Live stock loaded from backend /api/store/servers for this server
  const serverItems = useMemo(
    () => server34Items.filter((item) => item.server === serverId),
    [server34Items, serverId]
  );

  // On-demand fallback fetch if user opens a virtual server whose pool is empty (e.g. synced after initial mount)
  const autoFetchedRef = useRef<Set<number>>(new Set());
  useEffect(() => {
    if (serverItems.length === 0 && !isServerLoading[serverId] && !autoFetchedRef.current.has(serverId)) {
      autoFetchedRef.current.add(serverId);
      void refreshVirtualServer(serverId);
    }
  }, [serverId, serverItems.length, isServerLoading, refreshVirtualServer]);

  // Dynamically extract all available apps, their route counts, and popular chips
  const { appChips, allUniqueApps, activeAppLabel } = useMemo(() => {
    const popularDefs: Record<string, { label: string; badge?: string; order: number }> = {
      wa: { label: 'WhatsApp', badge: 'Popular', order: 1 },
      tg: { label: 'Telegram', badge: 'Hot', order: 2 },
      ig: { label: 'Instagram', order: 3 },
      go: { label: 'Google / Gmail', order: 4 },
      snap: { label: 'Snapchat', order: 5 },
      fb: { label: 'Facebook', order: 6 },
      tiktok: { label: 'TikTok', order: 7 },
      twitter: { label: 'Twitter / X', order: 8 },
      discord: { label: 'Discord', order: 9 },
      openai: { label: 'OpenAI / ChatGPT', order: 10 },
      steam: { label: 'Steam', order: 11 },
    };

    const map = new Map<string, AppChipItem>();

    for (let i = 0; i < serverItems.length; i++) {
      const item = serverItems[i];
      const cat = (item.category || item.serviceCode || 'other').toLowerCase();
      const pDef = popularDefs[cat];

      const matchedCode = cat;
      const matchedLabel = pDef?.label || item.serviceName?.trim() || 'Service';
      const matchedBadge = pDef?.badge;
      const order = pDef ? pDef.order : 1000;

      const existing = map.get(matchedCode);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(matchedCode, {
          code: matchedCode as OtpAppCode,
          label: matchedLabel,
          count: 1,
          badge: matchedBadge,
          order,
        });
      }
    }

    // All unique apps sorted alphabetically (for full list search/picker)
    const allUnique = Array.from(map.values()).sort((a, b) =>
      a.label.localeCompare(b.label)
    );

    // Dynamic horizontal chips: "All Services" first, then popular apps in stock, then remaining by count
    const chips: AppChipItem[] = [
      {
        code: 'all',
        label: 'All Services',
        count: serverItems.length,
      },
    ];

    const popularInStock = Array.from(map.values())
      .filter((e) => (e.order || 0) < 999 && e.count > 0)
      .sort((a, b) => (a.order || 0) - (b.order || 0));

    chips.push(...popularInStock);

    const othersInStock = Array.from(map.values())
      .filter((e) => (e.order || 0) >= 999 && e.count > 0)
      .sort((a, b) => b.count - a.count);

    chips.push(...othersInStock);

    // If activeCategory is set to an app far down the list, pin it right after "All Services"
    if (activeCategory !== 'all') {
      const activeIdx = chips.findIndex((c) => c.code === activeCategory);
      if (activeIdx > 6) {
        const [activeChip] = chips.splice(activeIdx, 1);
        chips.splice(1, 0, activeChip);
      } else if (activeIdx === -1) {
        chips.splice(1, 0, {
          code: activeCategory,
          label: activeCategory,
          count: 0,
        });
      }
    }

    let label = 'All Services';
    if (activeCategory !== 'all') {
      const found = map.get(activeCategory) || allUnique.find((x) => x.code === activeCategory || x.label.toLowerCase() === activeCategory.toLowerCase());
      label = found ? found.label : activeCategory;
    }

    return {
      appChips: chips,
      allUniqueApps: allUnique,
      activeAppLabel: label,
    };
  }, [serverItems, activeCategory]);

  // Modal filtered apps based on search query
  const modalFilteredApps = useMemo(() => {
    const q = appPickerSearch.trim().toLowerCase();
    if (!q) return allUniqueApps;
    return allUniqueApps.filter(
      (app) => app.label.toLowerCase().includes(q) || app.code.toLowerCase().includes(q)
    );
  }, [allUniqueApps, appPickerSearch]);

  // Dynamic route/country shortcuts scoped to the active server
  const countrySearches = useMemo(() => {
    if (serverId === 3) {
      return [
        { label: 'India (+91)', query: 'India' },
        { label: 'USA (+1)', query: 'USA' },
        { label: 'UK (+44)', query: 'UK' },
        { label: 'Nigeria (+234)', query: 'Nigeria' },
        { label: 'Indonesia (+62)', query: 'Indonesia' },
        { label: 'Brazil (+55)', query: 'Brazil' },
        { label: 'Colombia (+57)', query: 'Colombia' },
        { label: 'Netherlands (+31)', query: 'Netherlands' },
        { label: 'Server 105', query: '105', isServer: true },
      ];
    }
    const counts = new Map<string, number>();
    for (const item of serverItems) {
      const c = (item.country || '').trim();
      if (!c) continue;
      counts.set(c, (counts.get(c) || 0) + 1);
    }
    const dynamic = Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 8)
      .map(([name]) => ({
        label: name,
        query: name,
        isServer: serverId === 6 || serverId === 7,
      }));
    if (dynamic.length > 0) return dynamic;
    if (serverId === 7) {
      return [{ label: 'India (+91)', query: 'India', isServer: false }];
    }
    return [
      { label: 'India (+91)', query: 'India' },
      { label: 'USA (+1)', query: 'USA' },
      { label: 'UK (+44)', query: 'UK' },
      { label: 'Indonesia (+62)', query: 'Indonesia' },
    ];
  }, [serverId, serverItems]);

  // Multi-attribute search matching: region, country, dial code, number, operator, service name
  const filtered = useMemo(() => {
    const trimmed = debouncedSearch.trim().toLowerCase();
    const searchTokens = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];

    return serverItems.filter((item: VirtualOtpServiceItem) => {
      // 1. Strict Category Chip enforcement:
      // If a specific category chip is selected (e.g. WhatsApp, Discord), ONLY services matching that category are shown.
      if (activeCategory !== 'all' && !matchesCategory(item, activeCategory)) {
        return false;
      }

      // 2. Multi-word search token matching (e.g. "India WhatsApp", "WhatsApp +91", "TG India")
      if (searchTokens.length > 0) {
        const allTokensMatch = searchTokens.every((token) => {
          const cleanNumber = token.replace(/^\+/, ''); // "+91" -> "91"
          const isExplicitPlus = token.startsWith('+');

          const matchName = item.serviceName.toLowerCase().includes(token);
          const matchRawName = item.rawName ? item.rawName.toLowerCase().includes(token) : false;
          const matchCountry = item.country.toLowerCase().includes(token);
          const matchCountryCode = item.countryCode ? item.countryCode.toLowerCase() === token : false;
          const matchServiceCode = item.serviceCode.toLowerCase().includes(token);

          // Match calling codes (e.g. "+91" or "91")
          const itemDial = (item.callingCode || '').replace(/^\+/, '').toLowerCase();
          let matchCallingCode = false;
          if (isExplicitPlus) {
            matchCallingCode = Boolean(item.callingCode && item.callingCode.toLowerCase().startsWith(token));
          } else if (cleanNumber.length > 0) {
            matchCallingCode = itemDial === cleanNumber || (cleanNumber.length >= 2 && itemDial.startsWith(cleanNumber));
          }

          // Match server / operator numbers (e.g. "105" in "Server 105", or "server 105")
          const matchOperatorNumber =
            (cleanNumber.length >= 2 && item.country.toLowerCase().includes(cleanNumber)) ||
            item.country.toLowerCase().includes('server ' + cleanNumber);

          return (
            matchName ||
            matchRawName ||
            matchCountry ||
            matchCountryCode ||
            matchServiceCode ||
            matchCallingCode ||
            matchOperatorNumber
          );
        });

        if (!allTokensMatch) return false;
      }

      if (!matchesPriceRangeInr(item.priceInr, minInr, maxInr)) return false;

      return true;
    });
  }, [serverItems, debouncedSearch, activeCategory, minInr, maxInr]);

  // Reset pagination window when search query, category, sort, price range, or active server changes
  useEffect(() => {
    setDisplayCount(60);
  }, [search, activeCategory, priceSort, minInr, maxInr, serverId]);

  const sorted = useMemo(() => {
    if (priceSort === 'asc') {
      return [...filtered].sort((a, b) => a.priceInr - b.priceInr);
    }
    if (priceSort === 'desc') {
      return [...filtered].sort((a, b) => b.priceInr - a.priceInr);
    }
    return filtered;
  }, [filtered, priceSort]);

  // Virtual slice: Render only top items to maintain 60fps and avoid DOM overload
  const visibleItems = useMemo(() => {
    return sorted.slice(0, displayCount);
  }, [sorted, displayCount]);

  // Infinite scroll observer: Automatically loads more items 400px before reaching the bottom
  useEffect(() => {
    if (visibleItems.length >= sorted.length) return;

    const target = observerRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setDisplayCount((prev) => Math.min(prev + 60, sorted.length));
        }
      },
      { rootMargin: '400px' }
    );

    observer.observe(target);
    return () => {
      observer.disconnect();
    };
  }, [visibleItems.length, sorted.length]);

  return (
    <div className="w-full flex flex-col pt-1">
      {/* Active OTP session widget if present */}
      <ActiveOtpCard />

      {/* Active Auto Clicker Banner */}
      {autoTarget && (
        <div className={`mb-3 p-3 rounded-2xl border flex items-center justify-between gap-2.5 animate-fadeIn ${isIvory ? 'bg-[#ECFDF5] border-[#BBF7D0]' : 'bg-[#7c3aed]/15 border-[#7c3aed]/40'}`}>
          <div className="flex items-center gap-2.5 min-w-0">
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${isIvory ? 'bg-[#14532D]/10' : 'bg-[#7c3aed]/25'}`}>
              <Repeat className={`w-4 h-4 animate-spin ${isIvory ? 'text-[#14532D]' : 'text-[#a78bfa]'}`} />
            </div>
            <div className="flex flex-col min-w-0">
              <span className={`text-xs font-extrabold truncate ${isIvory ? 'text-[#111827]' : 'text-white'}`}>
                Auto Clicker: {autoTarget.serviceName} ({autoTarget.country})
              </span>
              <span className={`text-[11px] truncate ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>
                Attempt #{autoAttempts} · Retrying safely until number is allocated...
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => stopAutoClicker('Auto Clicker stopped.')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#ef4444] hover:bg-[#dc2626] text-white text-xs font-bold shrink-0 transition-all active:scale-95 cursor-pointer"
          >
            <Square className="w-3 h-3 fill-white" />
            <span>Stop Auto Clicker</span>
          </button>
        </div>
      )}

      {/* Multi-Attribute Search Bar & Price Sort Filter */}
      <div className="flex items-center gap-2 mb-2.5">
        <div className="relative flex-1">
          <Search className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              activeCategory !== 'all'
                ? `Search ${activeAppLabel} numbers by country (+91, USA, UK)...`
                : isServer3
                ? 'Search by country, dial code (+91, +1, +44), or app (WhatsApp, Telegram)...'
                : 'Search 21,000+ carrier services (WhatsApp, Telegram, Steam, Netflix)...'
            }
            className={
              isIvory
                ? 'w-full bg-[#F7F6F2] border border-[#E8E6E0] rounded-xl pl-10 pr-10 py-2.5 text-xs text-[#111827] placeholder-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#14532D]/20 focus:border-[#14532D] transition-all'
                : 'w-full bg-[#181820] rounded-xl pl-10 pr-10 py-2.5 text-xs text-white placeholder-[#71717a] focus:outline-none focus:ring-2 focus:ring-[#7c3aed]/50 transition-all shadow-sm'
            }
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className={`absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full flex items-center justify-center transition-colors ${
                isIvory
                  ? 'bg-[#E8E6E0] hover:bg-[#D6D3CB] text-[#6B7280] hover:text-[#111827]'
                  : 'bg-[#262632] hover:bg-[#323244] text-[#a1a1aa] hover:text-white'
              }`}
              title="Clear search"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
        <PriceSortFilter value={priceSort} onChange={setPriceSort} />
        <button
          type="button"
          onClick={() => void refreshVirtualServer(serverId)}
          disabled={isServerLoading[serverId]}
          title={`Refresh Server ${serverId} services`}
          aria-label={`Refresh Server ${serverId} services`}
          className={`p-2.5 rounded-xl border transition-all shrink-0 cursor-pointer disabled:opacity-50 ${
            isIvory
              ? 'bg-[#FFFFFF] border-[#E8E6E0] text-[#14532D] hover:bg-[#F7F6F2]'
              : 'btn-25d-secondary text-[#c4b5fd] hover:text-white'
          }`}
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isServerLoading[serverId] ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Price Range Filter (From - Up To) */}
      <PriceRangeFilter
        minPrice={minPrice}
        maxPrice={maxPrice}
        onMinChange={setMinPrice}
        onMaxChange={setMaxPrice}
        className="mb-2.5"
      />

      {/* Quick Country Shortcut Navigation Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-2 mb-2 text-[11px]">
        <span className={`font-medium shrink-0 flex items-center gap-1 pl-0.5 ${isIvory ? 'text-[#6B7280]' : 'text-[#71717a]'}`}>
          <Sparkles className="w-3 h-3 text-[#f59e0b]" />
          <span>{serverId === 6 || serverId === 7 ? 'Route:' : 'Country:'}</span>
        </span>
        {countrySearches.map((qs) => {
          const isSelected = search.toLowerCase() === qs.query.toLowerCase();
          return (
            <button
              key={qs.query}
              type="button"
              onClick={() => {
                if (isSelected) {
                  setSearch('');
                } else {
                  setSearch(qs.query);
                }
              }}
              className={`px-2.5 py-1 rounded-lg shrink-0 transition-all duration-150 cursor-pointer ${
                isSelected
                  ? isIvory
                    ? 'bg-[#14532D] text-white border border-[#14532D] font-bold'
                    : 'btn-25d-primary font-bold'
                  : isIvory
                  ? 'bg-[#FFFFFF] border border-[#E8E6E0] text-[#6B7280] hover:text-[#111827]'
                  : 'btn-25d-secondary text-[#a1a1aa] hover:text-white'
              }`}
            >
              <span className="flex items-center gap-1.5 text-xs">
                {qs.isServer ? <Server className="w-3 h-3" /> : <Globe className={`w-3 h-3 ${isSelected ? 'text-white' : isIvory ? 'text-[#14532D]' : 'text-[#8b5cf6]'}`} />}
                <span>{qs.label}</span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Quick-Filter App Chips with SVG Icons and Full App Selector */}
      <div className="mb-3">
        <div className={`text-[11px] font-bold mb-2 px-0.5 uppercase tracking-wider flex items-center justify-between ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>
          <div className="flex items-center gap-1.5">
            <span>Supported Platforms</span>
            <span className={`text-[10px] font-normal ${isIvory ? 'text-[#6B7280]' : 'text-[#71717a]'}`}>
              ({allUniqueApps.length} apps)
            </span>
          </div>
          <button
            type="button"
            onClick={() => setIsAppPickerOpen(true)}
            className={`flex items-center gap-1 text-[11px] font-semibold transition-colors py-0.5 px-2.5 rounded-lg cursor-pointer ${
              isIvory
                ? 'text-[#14532D] bg-[#ECFDF5] border border-[#BBF7D0] hover:bg-[#D1FAE5]'
                : 'text-[#a78bfa] hover:text-white bg-[#7c3aed]/15'
            }`}
          >
            <Layers className="w-3 h-3" />
            <span>All Apps ({allUniqueApps.length}) ▾</span>
          </button>
        </div>

        {/* Horizontal Chips Bar */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1.5 -mx-4 px-4">
          {/* Quick Select App Pill */}
          <button
            type="button"
            onClick={() => setIsAppPickerOpen(true)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold shrink-0 cursor-pointer ${
              isIvory
                ? 'bg-[#FFFFFF] border border-[#E8E6E0] text-[#14532D] hover:bg-[#F7F6F2]'
                : 'btn-25d-secondary text-[#c4b5fd]'
            }`}
          >
            <Layers className={`w-3.5 h-3.5 ${isIvory ? 'text-[#14532D]' : 'text-[#8b5cf6]'}`} />
            <span>Select App ▾</span>
          </button>

          {appChips.map((chip) => {
            const isActive = activeCategory === chip.code;
            return (
              <button
                key={chip.code}
                type="button"
                onClick={() => {
                  setActiveCategory(isActive ? 'all' : chip.code);
                }}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold shrink-0 transition-all duration-200 cursor-pointer ${
                  isActive
                    ? isIvory
                      ? 'bg-[#14532D] text-white border border-[#14532D]'
                      : 'btn-25d-primary'
                    : isIvory
                    ? 'bg-[#FFFFFF] border border-[#E8E6E0] text-[#6B7280] hover:text-[#111827]'
                    : 'btn-25d-secondary text-[#a1a1aa] hover:text-white'
                }`}
              >
                <div className="w-4 h-4 flex items-center justify-center shrink-0">
                  <PlatformIcon platform={chip.code} className="w-4 h-4" />
                </div>
                <span>{chip.label}</span>
                {chip.count !== undefined && chip.code !== 'all' && (
                  <span className={`text-[10px] font-mono font-normal ${isIvory ? (isActive ? 'text-white/80' : 'text-[#6B7280]') : 'text-[#71717a]'}`}>
                    {chip.count}
                  </span>
                )}
                {!isIvory && chip.badge && (
                  <span
                    className={`text-[9px] px-1 py-0.2 rounded font-extrabold uppercase ${
                      isActive
                        ? 'bg-[#7c3aed] text-white'
                        : 'bg-[#262630] text-[#a1a1aa]'
                    }`}
                  >
                    {chip.badge}
                  </span>
                )}
                {isActive && chip.code !== 'all' && (
                  <X className={`w-3 h-3 ml-0.5 ${isIvory ? 'text-white/80 hover:text-white' : 'text-[#c4b5fd] hover:text-white'}`} />
                )}
              </button>
            );
          })}
        </div>

        {/* Active Category Filter Status Indicator */}
        {activeCategory !== 'all' && (
          <div className={`flex items-center justify-between mt-2 px-2.5 py-1.5 rounded-xl border text-xs ${isIvory ? 'bg-[#ECFDF5] border-[#BBF7D0]' : 'bg-[#7c3aed]/15 border-[#7c3aed]/30'}`}>
            <div className="flex items-center gap-2 min-w-0">
              <PlatformIcon platform={activeCategory} className="w-4 h-4 shrink-0" />
              <span className={`font-semibold truncate ${isIvory ? 'text-[#111827]' : 'text-white'}`}>
                Filtered to: <span className={isIvory ? 'text-[#14532D]' : 'text-[#c4b5fd]'}>{activeAppLabel}</span>
              </span>
              <span className={`text-[10px] shrink-0 font-mono ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>
                ({filtered.length} {filtered.length === 1 ? 'number' : 'numbers'})
              </span>
            </div>
            <button
              type="button"
              onClick={() => setActiveCategory('all')}
              className={`flex items-center gap-1 text-[11px] font-bold ml-2 shrink-0 px-2 py-0.5 rounded-lg transition-colors ${
                isIvory
                  ? 'text-[#14532D] hover:text-[#166534] bg-[#FFFFFF] border border-[#BBF7D0]'
                  : 'text-[#c4b5fd] hover:text-white bg-[#7c3aed]/20 hover:bg-[#7c3aed]/40'
              }`}
            >
              <X className="w-3 h-3" />
              <span>Clear Filter</span>
            </button>
          </div>
        )}
      </div>

      {/* Virtual Services List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 w-full">
        {isServerLoading[serverId] && serverItems.length === 0 ? (
          <Server34SkeletonList count={6} />
        ) : serverItems.length === 0 ? (
          <div className={`p-10 text-center border rounded-2xl flex flex-col items-center justify-center gap-3 ${isIvory ? 'bg-[#FFFFFF] border-[#E8E6E0]' : 'bg-[#181820] border-[#262630]'}`}>
            <Radio className={`w-8 h-8 ${isIvory ? 'text-[#6B7280]' : 'text-[#71717a]'}`} />
            <div className="flex flex-col gap-1">
              <span className={`text-sm font-semibold ${isIvory ? 'text-[#111827]' : 'text-white'}`}>No OTP Services in Stock</span>
              <span className={`text-xs ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>
                Live pool is currently empty for Server {serverId}. Check back shortly.
              </span>
            </div>
            <button
              type="button"
              onClick={() => void refreshVirtualServer(serverId)}
              disabled={isServerLoading[serverId]}
              className={`mt-1 px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 ${
                isIvory
                  ? 'bg-[#14532D] text-white hover:bg-[#166534]'
                  : 'btn-25d-primary'
              }`}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isServerLoading[serverId] ? 'animate-spin' : ''}`} />
              <span>Refresh Services</span>
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className={`p-8 text-center border rounded-2xl flex flex-col items-center justify-center gap-3 ${isIvory ? 'bg-[#FFFFFF] border-[#E8E6E0]' : 'bg-[#181820] border-[#262630]'}`}>
            <Globe className={`w-8 h-8 ${isIvory ? 'text-[#6B7280]' : 'text-[#71717a]'}`} />
            <div className="flex flex-col gap-1">
              <span className={`text-xs font-semibold ${isIvory ? 'text-[#111827]' : 'text-white'}`}>No virtual services found</span>
              <span className={`text-[11px] ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>
                No services matching &quot;{search}&quot;
                {activeCategory !== 'all' ? ` in ${activeAppLabel}` : ''}.
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setActiveCategory('all');
              }}
              className={`mt-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                isIvory
                  ? 'bg-[#F7F6F2] hover:bg-[#EFECE4] border border-[#E8E6E0] text-[#111827]'
                  : 'bg-[#262632] hover:bg-[#323244] text-white'
              }`}
            >
              Reset Filters &amp; View All
            </button>
          </div>
        ) : (
          visibleItems.map((service) => (
            <div
              key={service.id}
              className={`flex items-center justify-between p-3.5 rounded-2xl transition-all shadow-sm ${
                isIvory
                  ? 'bg-[#FFFFFF] border border-[#E8E6E0] hover:border-[#14532D]/40'
                  : 'bg-[#181820] hover:bg-[#1f1f2a]'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                {/* Authentic Platform SVG Badge */}
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center p-2 shrink-0 ${isIvory ? 'bg-[#F7F6F2] border border-[#E8E6E0]' : 'bg-[#101016]'}`}>
                  <PlatformIcon platform={service.category || service.serviceCode} className="w-6 h-6" />
                </div>

                <div className="flex flex-col min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className={`text-xs font-bold truncate ${isIvory ? 'text-[#111827]' : 'text-white'}`}>
                      {service.serviceName}
                    </span>
                    <span className={isIvory ? 'inline-flex items-center gap-1 text-[11px] font-medium text-[#6B7280]' : 'inline-flex items-center gap-1 text-[10px] font-semibold text-[#d4d4d8] px-2 py-0.5 rounded-md bg-[#101016]'}>
                      {service.flag && <span className="text-xs leading-none">{service.flag}</span>}
                      <span>{service.country}</span>
                      {service.callingCode && (
                        <span className={`font-mono font-bold ml-0.5 ${isIvory ? 'text-[#14532D]' : 'text-[#38bdf8]'}`}>
                          {service.callingCode}
                        </span>
                      )}
                    </span>
                  </div>
                  <div className={`flex items-center gap-2 text-[10px] mt-1 ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>
                    <span className={`font-semibold flex items-center gap-1 ${isIvory ? 'text-[#15803D]' : 'text-[#22c55e]'}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${isIvory ? 'bg-[#15803D]' : 'bg-[#22c55e]'}`} />
                      {service.speed}
                    </span>
                    <span>•</span>
                    <span className={`font-mono ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>{isServer3 || !service.availableCount || service.availableCount >= 999 ? "Available" : `${service.availableCount} stock`}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-end gap-1.5 shrink-0 pl-2">
                <span className={`text-sm font-extrabold font-mono ${isIvory ? 'text-[#14532D]' : 'text-[#22c55e]'}`}>
                  {formatPrice(service.priceInr)}
                </span>
                <div className="flex items-center gap-1.5">
                  {autoTarget?.id === service.id ? (
                    <button
                      type="button"
                      onClick={() => stopAutoClicker('Auto Clicker stopped.')}
                      className="flex items-center gap-1 bg-[#ef4444] hover:bg-[#dc2626] text-white text-xs font-semibold px-2.5 py-1.5 rounded-xl transition-all active:scale-95 cursor-pointer"
                    >
                      <Square className="w-3 h-3 fill-white" />
                      <span>Stop</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => startAutoClicker(service)}
                      disabled={Boolean(autoTarget)}
                      title="Auto-retry until a number is purchased"
                      className={`flex items-center gap-1 text-xs font-semibold px-2.5 py-1.5 rounded-xl transition-all active:scale-95 disabled:opacity-40 cursor-pointer ${
                        isIvory
                          ? 'bg-[#F7F6F2] border border-[#E8E6E0] text-[#374151] hover:bg-[#EFECE4]'
                          : 'btn-25d-secondary'
                      }`}
                    >
                      <Repeat className={`w-3 h-3 ${isIvory ? 'text-[#14532D]' : 'text-[#a78bfa]'}`} />
                      <span>Auto</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => requestVirtualOtp(service)}
                    disabled={Boolean(autoTarget)}
                    className={`flex items-center gap-1.5 text-white text-xs font-semibold px-3 py-1.5 rounded-xl transition-all active:scale-95 disabled:opacity-40 cursor-pointer ${
                      isIvory
                        ? 'bg-[#14532D] hover:bg-[#166534] shadow-sm'
                        : 'bg-[#7c3aed] hover:bg-[#6d28d9] shadow-violet-glow-sm'
                    }`}
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Get OTP</span>
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Infinite Scroll Sentinel & Dynamic Status */}
      {visibleItems.length < sorted.length ? (
        <div ref={observerRef} className={`py-5 flex items-center justify-center gap-2 text-xs ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>
          <div className={`w-4 h-4 border-2 border-t-transparent rounded-full animate-spin ${isIvory ? 'border-[#14532D]' : 'border-[#7c3aed]'}`} />
          <span>Loading more services ({visibleItems.length} of {sorted.length.toLocaleString()})...</span>
        </div>
      ) : sorted.length > 0 ? (
        <div className={`py-5 text-center text-[11px] flex items-center justify-center gap-1.5 ${isIvory ? 'text-[#6B7280]' : 'text-[#71717a]'}`}>
          <Sparkles className={`w-3.5 h-3.5 ${isIvory ? 'text-[#14532D]' : 'text-[#8b5cf6]'}`} />
          <span>All {sorted.length.toLocaleString()} services directly displayed</span>
        </div>
      ) : null}

      {/* All Apps Search & Selection Bottom-Sheet Modal */}
      {isAppPickerOpen && (
        <div
          className={`fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fadeIn ${
            isIvory ? 'bg-black/40 backdrop-blur-sm' : 'bg-black/75 backdrop-blur-sm'
          }`}
          onClick={() => {
            setIsAppPickerOpen(false);
            setAppPickerSearch('');
          }}
        >
          <div
            className={`w-full sm:max-w-lg border rounded-t-3xl sm:rounded-2xl flex flex-col max-h-[85vh] sm:max-h-[80vh] shadow-2xl overflow-hidden animate-slideUp ${
              isIvory ? 'bg-[#FFFFFF] border-[#E8E6E0]' : 'bg-[#14141b] border-[#272736]'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className={`p-4 border-b flex items-center justify-between ${isIvory ? 'border-[#E8E6E0] bg-[#FFFFFF]' : 'border-[#232330] bg-[#181822]'}`}>
              <div className="flex flex-col">
                <span className={`text-sm font-bold flex items-center gap-2 ${isIvory ? 'text-[#111827]' : 'text-white'}`}>
                  <Layers className={`w-4 h-4 ${isIvory ? 'text-[#14532D]' : 'text-[#8b5cf6]'}`} />
                  <span>All Supported Platforms</span>
                </span>
                <span className={`text-[11px] ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>
                  Choose from {allUniqueApps.length} services available on Server {serverId}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsAppPickerOpen(false);
                  setAppPickerSearch('');
                }}
                className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                  isIvory
                    ? 'bg-[#F7F6F2] border border-[#E8E6E0] text-[#6B7280] hover:text-[#111827] hover:bg-[#EFECE4]'
                    : 'bg-[#232332] hover:bg-[#303044] text-[#a1a1aa] hover:text-white'
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Search Bar */}
            <div className={`p-3 border-b ${isIvory ? 'border-[#E8E6E0] bg-[#FFFFFF]' : 'border-[#232330] bg-[#14141b]'}`}>
              <div className="relative">
                <Search className={`w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none ${isIvory ? 'text-[#6B7280]' : 'text-[#71717a]'}`} />
                <input
                  type="text"
                  value={appPickerSearch}
                  onChange={(e) => setAppPickerSearch(e.target.value)}
                  placeholder={`Search ${allUniqueApps.length} platforms (e.g. Netflix, Steam, Tinder)...`}
                  className={
                    isIvory
                      ? 'w-full bg-[#F7F6F2] border border-[#E8E6E0] focus:border-[#14532D] rounded-xl pl-9 pr-9 py-2 text-xs text-[#111827] placeholder-[#9CA3AF] focus:outline-none'
                      : 'w-full bg-[#1b1b26] border border-[#2e2e40] focus:border-[#7c3aed] rounded-xl pl-9 pr-9 py-2 text-xs text-white placeholder-[#71717a] focus:outline-none'
                  }
                  autoFocus
                />
                {appPickerSearch && (
                  <button
                    type="button"
                    onClick={() => setAppPickerSearch('')}
                    className={`absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full flex items-center justify-center ${
                      isIvory
                        ? 'bg-[#E8E6E0] text-[#6B7280] hover:text-[#111827]'
                        : 'bg-[#2a2a3c] text-[#a1a1aa] hover:text-white'
                    }`}
                  >
                    <X className="w-2.5 h-2.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Modal Apps List */}
            <div className="p-3 overflow-y-auto max-h-[60vh] space-y-1.5 no-scrollbar">
              {/* Option to select "All Services" */}
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('all');
                  setIsAppPickerOpen(false);
                  setAppPickerSearch('');
                }}
                className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-xs transition-all ${
                  activeCategory === 'all'
                    ? isIvory
                      ? 'bg-[#ECFDF5] border-[#14532D] text-[#14532D] font-bold'
                      : 'bg-[#7c3aed]/25 border-[#8b5cf6] text-white font-bold'
                    : isIvory
                    ? 'bg-[#FFFFFF] hover:bg-[#F7F6F2] border-[#E8E6E0] text-[#111827]'
                    : 'bg-[#181822] hover:bg-[#20202e] border-[#262634] text-[#d4d4d8]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-6 h-6 flex items-center justify-center">
                    <PlatformIcon platform="all" className="w-5 h-5" />
                  </div>
                  <div className="flex flex-col text-left">
                    <span className={`font-bold ${isIvory ? 'text-[#111827]' : 'text-white'}`}>All Services</span>
                    <span className={`text-[10px] ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>View everything across all countries</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-mono ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>
                    {serverItems.length.toLocaleString()} routes
                  </span>
                  {activeCategory === 'all' && <Check className={`w-4 h-4 ${isIvory ? 'text-[#14532D]' : 'text-[#8b5cf6]'}`} />}
                </div>
              </button>

              {/* Filtered App List */}
              {modalFilteredApps.length === 0 ? (
                <div className={`p-8 text-center text-xs ${isIvory ? 'text-[#6B7280]' : 'text-[#71717a]'}`}>
                  No platforms matching &quot;{appPickerSearch}&quot; found
                </div>
              ) : (
                modalFilteredApps.map((app) => {
                  const isSelected = activeCategory === app.code;
                  return (
                    <button
                      key={app.code}
                      type="button"
                      onClick={() => {
                        setActiveCategory(app.code);
                        setIsAppPickerOpen(false);
                        setAppPickerSearch('');
                      }}
                      className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-xs transition-all active:scale-[0.99] ${
                        isSelected
                          ? isIvory
                            ? 'bg-[#ECFDF5] border-[#14532D] text-[#14532D] font-bold'
                            : 'bg-[#7c3aed]/25 border-[#8b5cf6] text-white font-bold shadow-violet-glow-sm'
                          : isIvory
                          ? 'bg-[#FFFFFF] hover:bg-[#F7F6F2] border-[#E8E6E0] text-[#111827]'
                          : 'bg-[#181822] hover:bg-[#20202e] border-[#262634] text-[#d4d4d8]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-6 h-6 flex items-center justify-center shrink-0">
                          <PlatformIcon platform={app.code} className="w-5 h-5" />
                        </div>
                        <span className={`font-semibold truncate text-left ${isIvory ? 'text-[#111827]' : 'text-white'}`}>
                          {app.label}
                        </span>
                        {!isIvory && app.badge && (
                          <span className="text-[8px] px-1 py-0.2 rounded font-extrabold uppercase bg-[#7c3aed]/30 text-[#c4b5fd] border border-[#7c3aed]/40 shrink-0">
                            {app.badge}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className={`text-[10px] font-mono ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>
                          {app.count} {app.count === 1 ? 'route' : 'routes'}
                        </span>
                        {isSelected && <Check className={`w-4 h-4 ${isIvory ? 'text-[#14532D]' : 'text-[#8b5cf6]'}`} />}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
