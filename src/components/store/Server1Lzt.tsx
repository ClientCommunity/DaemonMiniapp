import React, { useState, useEffect, useMemo } from 'react';
import { PriceSortFilter, PriceSortOrder } from '../common/PriceSortFilter';
import { PriceRangeFilter, parsePriceRangeInr, matchesPriceRangeInr } from '../common/PriceRangeFilter';
import { useApp } from '../../context/AppContext';
import { downloadApi, authApi, storeApi, Server1Filters } from '../../api/endpoints';
import { Server1AccountItem } from '../../types';
import { hapticFeedback } from '../../utils/haptics';
import {
  Search,
  ShoppingBag,
  ShieldCheck,
  Key,
  Phone,
  Download,
  Check,
  Copy,
  Globe,
  Mail,
  RefreshCw,
  Clock,
  SlidersHorizontal,
  RotateCcw,
  Star,
  AlertTriangle,
  Archive,
  ChevronDown,
  X,
  Calendar,
} from 'lucide-react';
import { Modal } from '../common/Modal';
import { Server1SkeletonList } from '../common/GlassSkeleton';

export const Server1Lzt: React.FC = () => {
  const {
    user,
    theme,
    currency,
    setActiveTab,
    formatPrice,
    purchaseServer1Account,
    purchasedCredentialsModal,
    closeCredentialsModal,
    addToast,
    server1Items,
    isServerLoading,
    refreshStore,
    fetchOtpForNumber,
  } = useApp();
  const isIvory = theme === 'ivory';

  const [search, setSearch] = useState<string>(() => {
    try {
      return localStorage.getItem('krish_s1_search') || '';
    } catch {
      return '';
    }
  });
  const [priceSort, setPriceSort] = useState<PriceSortOrder>(() => {
    try {
      return (localStorage.getItem('krish_s1_sort') as PriceSortOrder) || 'default';
    } catch {
      return 'default';
    }
  });
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [selectedForPurchase, setSelectedForPurchase] = useState<Server1AccountItem | null>(() => {
    try {
      const saved = localStorage.getItem('krish_s1_modal_item');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const DEFAULT_FILTERS: Server1Filters = {
    spam: 'no',
    geoblock: 'no',
    login_mail: 'any',
    premium: 'any',
    offline: 'any',
    twofa: 'no',
    published_age: 'any',
    sort: 'az',
  };

  const [filters, setFilters] = useState<Server1Filters>(() => {
    try {
      const saved = localStorage.getItem('krish_s1_filters');
      return saved ? { ...DEFAULT_FILTERS, ...JSON.parse(saved) } : DEFAULT_FILTERS;
    } catch {
      return DEFAULT_FILTERS;
    }
  });
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [isVerifyingStock, setIsVerifyingStock] = useState(false);
  const [isRefreshingStock, setIsRefreshingStock] = useState(false);
  const [liveStockInfo, setLiveStockInfo] = useState<{
    stock: number;
    price: number;
    hasStock: boolean;
  } | null>(null);

  useEffect(() => {
    if (!selectedForPurchase) {
      setLiveStockInfo(null);
      setIsVerifyingStock(false);
      return;
    }
    let cancelled = false;
    setIsVerifyingStock(true);

    const checkPromise = storeApi.checkServer1Country(selectedForPurchase.country);
    const timeoutPromise = new Promise<{ success: false }>((resolve) =>
      setTimeout(() => resolve({ success: false }), 2500)
    );

    Promise.race([checkPromise, timeoutPromise])
      .then((res: any) => {
        if (!cancelled && res && res.success) {
          setLiveStockInfo({
            stock: res.stock,
            price: res.price,
            hasStock: res.has_stock,
          });
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setIsVerifyingStock(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedForPurchase?.country]);

  const effectiveStock = liveStockInfo !== null ? liveStockInfo.stock : selectedForPurchase?.stockCount ?? 0;
  const effectivePrice = liveStockInfo !== null ? liveStockInfo.price : selectedForPurchase?.priceInr ?? 0;
  const isOutOfStock = liveStockInfo !== null ? !liveStockInfo.hasStock : effectiveStock <= 0;
  const [tempFilters, setTempFilters] = useState<Server1Filters>(filters);
  const [isSavingFilters, setIsSavingFilters] = useState(false);
  const [customOfflineDays, setCustomOfflineDays] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('krish_s1_filters');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.offline && !['any', '1', '7', '14', '30'].includes(parsed.offline)) {
          return String(parsed.offline);
        }
      }
    } catch {}
    return '';
  });

  const isCustomActive = useMemo(() => {
    return Boolean(
      tempFilters.offline &&
      !['any', '1', '7', '14', '30'].includes(tempFilters.offline)
    );
  }, [tempFilters.offline]);

  const [customPublishedAge, setCustomPublishedAge] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('krish_s1_filters');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.published_age && !['any', '1', '2', '3', '7', '14', '30'].includes(parsed.published_age)) {
          return String(parsed.published_age);
        }
      }
    } catch {}
    return '';
  });

  const isCustomPubAgeActive = useMemo(() => {
    return Boolean(
      tempFilters.published_age &&
      !['any', '1', '2', '3', '7', '14', '30'].includes(tempFilters.published_age)
    );
  }, [tempFilters.published_age]);

  const openFilterModal = () => {
    setTempFilters(filters);
    if (filters.offline && !['any', '1', '7', '14', '30'].includes(filters.offline)) {
      setCustomOfflineDays(String(filters.offline));
    } else {
      setCustomOfflineDays('');
    }
    if (filters.published_age && !['any', '1', '2', '3', '7', '14', '30'].includes(filters.published_age)) {
      setCustomPublishedAge(String(filters.published_age));
    } else {
      setCustomPublishedAge('');
    }
    setIsFilterModalOpen(true);
  };

  // Sync filters from backend
  useEffect(() => {
    let active = true;
    authApi.getServer1Filters().then((res) => {
      if (active && res.success && res.filters) {
        const merged = { ...DEFAULT_FILTERS, ...res.filters };
        setFilters(merged);
        try {
          localStorage.setItem('krish_s1_filters', JSON.stringify(merged));
        } catch {}
      }
    }).catch(() => {});
    return () => { active = false; };
  }, []);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.spam !== 'no') count++;
    if (filters.geoblock !== 'no') count++;
    if (filters.login_mail !== 'any') count++;
    if (filters.premium !== 'any') count++;
    if (filters.offline !== 'any') count++;
    if (filters.twofa && filters.twofa !== 'no') count++;
    if (filters.published_age && filters.published_age !== 'any') count++;
    return count;
  }, [filters]);

  const handleApplyFilters = async () => {
    setIsSavingFilters(true);
    try {
      setFilters(tempFilters);
      localStorage.setItem('krish_s1_filters', JSON.stringify(tempFilters));
      await authApi.updateServer1Filters(tempFilters);
      addToast('Search filters updated successfully', 'success', 'Server 1 Filters');
      setIsFilterModalOpen(false);
      await refreshStore();
    } catch {
      addToast('Filters applied', 'info', 'Server 1 Filters');
      setIsFilterModalOpen(false);
    } finally {
      setIsSavingFilters(false);
    }
  };

  const handleResetFilters = () => {
    setTempFilters(DEFAULT_FILTERS);
    setCustomOfflineDays('');
    setCustomPublishedAge('');
  };

  useEffect(() => {
    try {
      localStorage.setItem('krish_s1_search', search);
      localStorage.setItem('krish_s1_sort', priceSort);
      if (selectedForPurchase) {
        localStorage.setItem('krish_s1_modal_item', JSON.stringify(selectedForPurchase));
      } else {
        localStorage.removeItem('krish_s1_modal_item');
      }
    } catch {}
  }, [search, priceSort, selectedForPurchase]);

  const { minInr, maxInr } = useMemo(
    () => parsePriceRangeInr(minPrice, maxPrice, currency, user.exchangeRateUsdt),
    [minPrice, maxPrice, currency, user.exchangeRateUsdt]
  );

  // Strict real data: display live stock from server1Items
  const filtered = useMemo(() => {
    return server1Items.filter((item) => {
      if (search && !item.country.toLowerCase().includes(search.toLowerCase())) return false;
      if (!matchesPriceRangeInr(item.priceInr, minInr, maxInr)) return false;
      return true;
    });
  }, [server1Items, search, minInr, maxInr]);

  const sorted = useMemo(() => {
    if (priceSort === 'asc') {
      return [...filtered].sort((a, b) => a.priceInr - b.priceInr);
    }
    if (priceSort === 'desc') {
      return [...filtered].sort((a, b) => b.priceInr - a.priceInr);
    }
    return filtered;
  }, [filtered, priceSort]);

  const [showArchived, setShowArchived] = useState(false);

  // Cleanly archive 0-stock items so users never browse among stock-0 listings
  const { inStockItems, archivedItems } = useMemo(() => {
    const inStock: Server1AccountItem[] = [];
    const archived: Server1AccountItem[] = [];
    for (const item of sorted) {
      if (item.stockCount > 0) {
        inStock.push(item);
      } else {
        archived.push(item);
      }
    }
    return { inStockItems: inStock, archivedItems: archived };
  }, [sorted]);

  const [copiedPhone, setCopiedPhone] = useState(false);
  const [copied2Fa, setCopied2Fa] = useState(false);
  const [copiedOtp, setCopiedOtp] = useState(false);

  // Live Telegram Login Code (OTP) Retrieval State
  const [isFetchingOtp, setIsFetchingOtp] = useState(false);
  const [fetchedOtp, setFetchedOtp] = useState<string | null>(null);
  const [otpNotice, setOtpNotice] = useState<string | null>(null);

  useEffect(() => {
    if (purchasedCredentialsModal?.isOpen) {
      setFetchedOtp(purchasedCredentialsModal.otpCode || null);
      setOtpNotice(null);
      setCopiedOtp(false);
      setCopiedPhone(false);
      setCopied2Fa(false);
    }
  }, [purchasedCredentialsModal?.isOpen, purchasedCredentialsModal?.orderId, purchasedCredentialsModal?.otpCode]);

  const handleConfirmBuy = () => {
    if (!selectedForPurchase || isOutOfStock) return;
    const itemToBuy = {
      ...selectedForPurchase,
      priceInr: effectivePrice,
      stockCount: effectiveStock,
    };
    const success = purchaseServer1Account(itemToBuy);
    if (success) {
      setSelectedForPurchase(null);
    }
  };

  const handleFetchTelegramCode = async () => {
    if (!purchasedCredentialsModal) return;
    const phoneOrId =
      purchasedCredentialsModal.account?.credentialsSample?.phone ||
      purchasedCredentialsModal.orderId ||
      '';
    setIsFetchingOtp(true);
    setOtpNotice(null);

    try {
      const code = await fetchOtpForNumber(phoneOrId);
      if (code) {
        setFetchedOtp(code);
        setOtpNotice(null);
      } else {
        setOtpNotice('Code not received yet. Request the login code inside official Telegram for this number, then tap Get OTP again.');
      }
    } catch {
      setOtpNotice('Network error while checking for login code. Please tap Get OTP again.');
      addToast('Failed to check login code. Try again.', 'error');
    } finally {
      setIsFetchingOtp(false);
    }
  };

  const handleRefreshStock = async () => {
    if (isRefreshingStock || isServerLoading[1]) return;
    setIsRefreshingStock(true);
    hapticFeedback.light();
    try {
      await refreshStore();
      hapticFeedback.success();
      addToast('Server 1 stock updated', 'success', 'Server 1');
    } catch {
      hapticFeedback.error();
      addToast('Failed to refresh stock. Try again.', 'error', 'Server 1');
    } finally {
      setIsRefreshingStock(false);
    }
  };

  return (
    <div className="w-full min-w-0 flex flex-col pt-1">
      {/* Search Bar, Price Sort, Refresh & Filters */}
      <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 mb-2 w-full min-w-0">
        <div className="relative w-full sm:w-auto sm:flex-1 min-w-0">
          <Search className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search country (e.g. India, USA)..."
            className={
              isIvory
                ? 'w-full bg-[#F7F6F2] border border-[#E8E6E0] rounded-xl pl-10 pr-9 py-2.5 text-xs text-[#111827] placeholder-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#14532D]/20 focus:border-[#14532D] transition-all'
                : 'w-full bg-[#181820] rounded-xl pl-10 pr-9 py-2.5 text-xs text-white placeholder-[#a1a1aa] focus:outline-none focus:ring-2 focus:ring-[#7c3aed]/50 transition-all shadow-sm'
            }
          />
          {search && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                try {
                  localStorage.removeItem('krish_s1_search');
                } catch {}
              }}
              className={`absolute right-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full flex items-center justify-center transition-colors active:scale-95 ${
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
        <div className="flex items-center gap-2 w-full sm:w-auto shrink-0 min-w-0">
          <div className="flex-1 sm:flex-initial min-w-0">
            <PriceSortFilter value={priceSort} onChange={setPriceSort} />
          </div>
          <button
            type="button"
            onClick={handleRefreshStock}
            disabled={isRefreshingStock || isServerLoading[1]}
            className={`flex items-center justify-center p-2.5 rounded-xl shrink-0 disabled:opacity-50 cursor-pointer ${
              isIvory
                ? 'bg-[#FFFFFF] border border-[#E8E6E0] hover:bg-[#F7F6F2] text-[#14532D]'
                : 'btn-25d-secondary'
            }`}
            title="Refresh Server 1 stock"
            aria-label="Refresh Server 1 stock"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingStock || isServerLoading[1] ? `animate-spin ${isIvory ? 'text-[#14532D]' : 'text-[#a78bfa]'}` : isIvory ? 'text-[#14532D]' : 'text-[#c084fc]'}`} />
          </button>
          <button
            type="button"
            onClick={openFilterModal}
            className={`flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold shrink-0 transition-all cursor-pointer ${
              activeFilterCount > 0
                ? isIvory
                  ? 'bg-[#14532D] hover:bg-[#166534] text-white border border-[#14532D]'
                  : 'btn-25d-primary'
                : isIvory
                ? 'bg-[#FFFFFF] border border-[#E8E6E0] text-[#6B7280] hover:text-[#111827] hover:bg-[#F7F6F2]'
                : 'btn-25d-secondary text-[#a1a1aa] hover:text-white'
            }`}
            title="Configure Server 1 bot search filters"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className={`w-4 h-4 rounded-full text-white text-[10px] font-extrabold flex items-center justify-center ${isIvory ? 'bg-white/20' : 'bg-[#7c3aed]'}`}>
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Price Range Filter (From - Up To) */}
      <PriceRangeFilter
        minPrice={minPrice}
        maxPrice={maxPrice}
        onMinChange={setMinPrice}
        onMaxChange={setMaxPrice}
        className="mb-2.5"
      />

      {/* Active Filter Chips Banner */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 mb-2.5 text-[10px]">
        <button
          type="button"
          onClick={openFilterModal}
          className={`px-2 py-1 rounded-lg border font-medium shrink-0 flex items-center gap-1.5 transition-all ${
            filters.spam === 'no'
              ? isIvory
                ? 'bg-[#ECFDF5] border-[#BBF7D0] text-[#14532D]'
                : 'bg-emerald-500/10 border-emerald-500/30 text-[#22c55e]'
              : filters.spam === 'yes'
              ? isIvory
                ? 'bg-rose-50 border-rose-200 text-rose-700'
                : 'bg-rose-500/10 border-rose-500/30 text-[#ef4444]'
              : isIvory
              ? 'bg-[#FFFFFF] border-[#E8E6E0] text-[#6B7280]'
              : 'bg-[#181820] border-[#262630] text-[#a1a1aa]'
          }`}
        >
          <span>Spam:</span>
          <span className="font-bold flex items-center gap-1">
            {filters.spam === 'no' && <span className={`w-1.5 h-1.5 rounded-full ${isIvory ? 'bg-[#14532D]' : 'bg-emerald-400'}`} />}
            {filters.spam === 'yes' && <span className={`w-1.5 h-1.5 rounded-full ${isIvory ? 'bg-rose-600' : 'bg-rose-400'}`} />}
            {filters.spam === 'no' ? 'No Spam' : filters.spam === 'yes' ? 'Allow' : 'Any'}
          </span>
        </button>

        <button
          type="button"
          onClick={openFilterModal}
          className={`px-2 py-1 rounded-lg border font-medium shrink-0 flex items-center gap-1.5 transition-all ${
            filters.geoblock === 'no'
              ? isIvory
                ? 'bg-[#ECFDF5] border-[#BBF7D0] text-[#14532D]'
                : 'bg-emerald-500/10 border-emerald-500/30 text-[#22c55e]'
              : filters.geoblock === 'yes'
              ? isIvory
                ? 'bg-rose-50 border-rose-200 text-rose-700'
                : 'bg-rose-500/10 border-rose-500/30 text-[#ef4444]'
              : isIvory
              ? 'bg-[#FFFFFF] border-[#E8E6E0] text-[#6B7280]'
              : 'bg-[#181820] border-[#262630] text-[#a1a1aa]'
          }`}
        >
          <span>Geo-block:</span>
          <span className="font-bold flex items-center gap-1">
            {filters.geoblock === 'no' && <span className={`w-1.5 h-1.5 rounded-full ${isIvory ? 'bg-[#14532D]' : 'bg-emerald-400'}`} />}
            {filters.geoblock === 'yes' && <span className={`w-1.5 h-1.5 rounded-full ${isIvory ? 'bg-rose-600' : 'bg-rose-400'}`} />}
            {filters.geoblock === 'no' ? 'No Block' : filters.geoblock === 'yes' ? 'Blocked' : 'Any'}
          </span>
        </button>

        <button
          type="button"
          onClick={openFilterModal}
          className={`px-2 py-1 rounded-lg border font-medium shrink-0 flex items-center gap-1.5 transition-all ${
            filters.login_mail === 'yes'
              ? isIvory
                ? 'bg-[#ECFDF5] border-[#BBF7D0] text-[#14532D]'
                : 'bg-emerald-500/10 border-emerald-500/30 text-[#22c55e]'
              : filters.login_mail === 'no'
              ? isIvory
                ? 'bg-rose-50 border-rose-200 text-rose-700'
                : 'bg-rose-500/10 border-rose-500/30 text-[#ef4444]'
              : isIvory
              ? 'bg-[#FFFFFF] border-[#E8E6E0] text-[#6B7280]'
              : 'bg-[#181820] border-[#262630] text-[#a1a1aa]'
          }`}
        >
          <span>Mail:</span>
          <span className="font-bold flex items-center gap-1">
            {filters.login_mail === 'yes' && <span className={`w-1.5 h-1.5 rounded-full ${isIvory ? 'bg-[#14532D]' : 'bg-emerald-400'}`} />}
            {filters.login_mail === 'no' && <span className={`w-1.5 h-1.5 rounded-full ${isIvory ? 'bg-rose-600' : 'bg-rose-400'}`} />}
            {filters.login_mail === 'yes' ? 'Included' : filters.login_mail === 'no' ? 'None' : 'Any'}
          </span>
        </button>

        <button
          type="button"
          onClick={openFilterModal}
          className={`px-2 py-1 rounded-lg border font-medium shrink-0 flex items-center gap-1.5 transition-all ${
            filters.premium === 'yes'
              ? isIvory
                ? 'bg-amber-50 border-amber-200 text-amber-800'
                : 'bg-amber-500/10 border-amber-500/30 text-[#f59e0b]'
              : filters.premium === 'no'
              ? isIvory
                ? 'bg-sky-50 border-sky-200 text-sky-800'
                : 'bg-sky-500/10 border-sky-500/30 text-[#38bdf8]'
              : isIvory
              ? 'bg-[#FFFFFF] border-[#E8E6E0] text-[#6B7280]'
              : 'bg-[#181820] border-[#262630] text-[#a1a1aa]'
          }`}
        >
          <span>Prem:</span>
          <span className="font-bold flex items-center gap-1">
            {filters.premium === 'yes' && <Star className="w-2.5 h-2.5 text-amber-500 fill-amber-500" />}
            {filters.premium === 'yes' ? 'Only' : filters.premium === 'no' ? 'Non-Prem' : 'Any'}
          </span>
        </button>

        <button
          type="button"
          onClick={openFilterModal}
          className={`px-2 py-1 rounded-lg border font-medium shrink-0 flex items-center gap-1 transition-all ${
            filters.offline !== 'any'
              ? isIvory
                ? 'bg-[#ECFDF5] border-[#BBF7D0] text-[#14532D]'
                : 'bg-[#7c3aed]/20 border-[#7c3aed]/40 text-[#c084fc]'
              : isIvory
              ? 'bg-[#FFFFFF] border-[#E8E6E0] text-[#6B7280]'
              : 'bg-[#181820] border-[#262630] text-[#a1a1aa]'
          }`}
        >
          <span>Offline:</span>
          <span className="font-bold">{filters.offline !== 'any' ? `≥${filters.offline}d` : 'Any'}</span>
        </button>

        <button
          type="button"
          onClick={openFilterModal}
          className={`px-2 py-1 rounded-lg border font-medium shrink-0 flex items-center gap-1.5 transition-all ${
            filters.twofa === 'yes'
              ? isIvory
                ? 'bg-amber-50 border-amber-200 text-amber-800'
                : 'bg-amber-500/10 border-amber-500/30 text-[#f59e0b]'
              : filters.twofa === 'any'
              ? isIvory
                ? 'bg-sky-50 border-sky-200 text-sky-800'
                : 'bg-sky-500/10 border-sky-500/30 text-[#38bdf8]'
              : isIvory
              ? 'bg-[#ECFDF5] border-[#BBF7D0] text-[#14532D]'
              : 'bg-emerald-500/10 border-emerald-500/30 text-[#22c55e]'
          }`}
        >
          <span>2FA:</span>
          <span className="font-bold flex items-center gap-1">
            {(!filters.twofa || filters.twofa === 'no') && <span className={`w-1.5 h-1.5 rounded-full ${isIvory ? 'bg-[#14532D]' : 'bg-emerald-400'}`} />}
            {filters.twofa === 'yes' && <span className={`w-1.5 h-1.5 rounded-full ${isIvory ? 'bg-amber-600' : 'bg-amber-400'}`} />}
            {filters.twofa === 'yes' ? 'With 2FA' : filters.twofa === 'any' ? 'Any' : 'Without 2FA'}
          </span>
        </button>

        <button
          type="button"
          onClick={openFilterModal}
          className={`px-2 py-1 rounded-lg border font-medium shrink-0 flex items-center gap-1 transition-all ${
            filters.published_age && filters.published_age !== 'any'
              ? isIvory
                ? 'bg-[#ECFDF5] border-[#BBF7D0] text-[#14532D]'
                : 'bg-[#7c3aed]/20 border-[#7c3aed]/40 text-[#c084fc]'
              : isIvory
              ? 'bg-[#FFFFFF] border-[#E8E6E0] text-[#6B7280]'
              : 'bg-[#181820] border-[#262630] text-[#a1a1aa]'
          }`}
        >
          <Calendar className="w-3 h-3 shrink-0" />
          <span>Listed:</span>
          <span className="font-bold">
            {filters.published_age && filters.published_age !== 'any' ? `≥${filters.published_age}d` : 'Any'}
          </span>
        </button>
      </div>



      {/* Accounts Catalog Grid (Active in-stock listings only) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 w-full">
        {inStockItems.map((item) => (
          <div
            key={item.id}
            onClick={() => setSelectedForPurchase(item)}
            className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all cursor-pointer active:scale-[0.99] ${
              isIvory
                ? 'bg-[#FFFFFF] border-[#E8E6E0] hover:border-[#14532D]/40 shadow-sm'
                : 'bg-[#181820] border-[#262630] hover:border-[#7c3aed]/50'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl">{item.icon}</span>
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span className={`text-sm font-bold ${isIvory ? 'text-[#111827]' : 'text-white'}`}>{item.country}</span>
                  {!isIvory && activeFilterCount > 0 && (
                    <span className="text-[9px] px-1.5 py-0.2 rounded bg-[#7c3aed]/20 text-[#c084fc] border border-[#7c3aed]/30 font-semibold flex items-center gap-0.5">
                      <SlidersHorizontal className="w-2.5 h-2.5" />
                      <span>{activeFilterCount} Criteria</span>
                    </span>
                  )}
                </div>
                <div className={`flex items-center gap-2 text-[11px] mt-0.5 ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>
                  <span>Stock: {item.stockCount} left</span>
                  <span>•</span>
                  <span className={`font-medium ${isIvory ? 'text-[#15803D]' : 'text-[#22c55e]'}`}>Instant Delivery</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-end gap-1.5">
              <span className={`text-sm font-extrabold font-mono ${isIvory ? 'text-[#14532D]' : 'text-[#22c55e]'}`}>
                {formatPrice(item.priceInr)}
              </span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedForPurchase(item);
                }}
                className={`flex items-center gap-1 text-white text-xs font-semibold px-3 py-1.5 rounded-xl shadow-sm transition-all active:scale-95 ${
                  isIvory
                    ? 'bg-[#14532D] hover:bg-[#166534]'
                    : 'bg-[#7c3aed] hover:bg-[#6d28d9]'
                }`}
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Buy</span>
              </button>
            </div>
          </div>
        ))}

        {isServerLoading[1] && server1Items.length === 0 ? (
          <Server1SkeletonList count={6} />
        ) : server1Items.length === 0 ? (
          <div className={`p-8 text-center border rounded-2xl flex flex-col items-center gap-2 ${isIvory ? 'bg-[#FFFFFF] border-[#E8E6E0] text-[#6B7280]' : 'bg-[#181820] border-[#262630] text-[#a1a1aa]'}`}>
            <Globe className={`w-8 h-8 mb-1 ${isIvory ? 'text-[#14532D]/50' : 'text-[#8b5cf6]/50'}`} />
            <span className={`text-sm font-bold ${isIvory ? 'text-[#111827]' : 'text-white'}`}>No Server 1 stock available</span>
            <span className="text-xs">Market inventory is refreshing or currently out of stock.</span>
          </div>
        ) : inStockItems.length === 0 ? (
          <div className={`p-7 text-center border rounded-2xl flex flex-col items-center gap-2 ${isIvory ? 'bg-[#FFFFFF] border-[#E8E6E0] text-[#6B7280]' : 'bg-[#181820] border-[#262630] text-[#a1a1aa]'}`}>
            <SlidersHorizontal className={`w-7 h-7 mb-0.5 ${isIvory ? 'text-[#14532D]/60' : 'text-[#8b5cf6]/60'}`} />
            <span className={`text-sm font-bold ${isIvory ? 'text-[#111827]' : 'text-white'}`}>No active stock matching your criteria</span>
            <span className={`text-xs max-w-xs ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>
              {search
                ? `No in-stock listings match "${search}" with current filters.`
                : 'All matching listings are currently out of stock. Adjust or relax your filters to see more results.'}
            </span>
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={openFilterModal}
                className={`mt-1 text-xs border font-semibold px-3 py-1.5 rounded-xl transition-all ${
                  isIvory
                    ? 'bg-[#ECFDF5] hover:bg-[#D1FAE5] border-[#BBF7D0] text-[#14532D]'
                    : 'bg-[#7c3aed]/20 hover:bg-[#7c3aed]/30 border-[#7c3aed]/40 text-[#c084fc]'
                }`}
              >
                Adjust Filters
              </button>
            )}
          </div>
        ) : null}
      </div>

      {/* Collapsed Archived / Out of Stock Drawer (Keeps 0-stock items out of the main shopping grid) */}
      {archivedItems.length > 0 && (
        <div className={`mt-4 pt-3 border-t flex flex-col gap-2 ${isIvory ? 'border-[#E8E6E0]' : 'border-[#262630]/60'}`}>
          <button
            type="button"
            onClick={() => setShowArchived((prev) => !prev)}
            className={`flex items-center justify-between p-3 rounded-xl border text-xs transition-all active:scale-[0.99] ${
              isIvory
                ? 'bg-[#FFFFFF] border-[#E8E6E0] text-[#6B7280] hover:text-[#111827]'
                : 'bg-[#14141c] border-[#262630] text-[#a1a1aa] hover:text-white'
            }`}
          >
            <span className="flex items-center gap-2 font-semibold">
              <Archive className={`w-3.5 h-3.5 ${isIvory ? 'text-[#14532D]' : 'text-[#8b5cf6]'}`} />
              <span>Archived / Out of Stock ({archivedItems.length})</span>
            </span>
            <div className={`flex items-center gap-1.5 text-[11px] ${isIvory ? 'text-[#6B7280]' : 'text-[#71717a]'}`}>
              <span>{showArchived ? 'Hide' : 'Show'}</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${showArchived ? 'rotate-180' : ''}`} />
            </div>
          </button>

          {showArchived && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5 w-full">
              {archivedItems.map((item) => (
                <div
                  key={item.id}
                  onClick={() => setSelectedForPurchase(item)}
                  className={`flex items-center justify-between p-3 rounded-2xl border transition-all cursor-pointer opacity-70 hover:opacity-100 ${
                    isIvory
                      ? 'bg-[#FFFFFF] border-[#E8E6E0] hover:border-[#D6D3CB]'
                      : 'bg-[#121217] border-[#22222b] hover:border-[#3f3f4e]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl grayscale">{item.icon}</span>
                    <div className="flex flex-col">
                      <span className={`text-sm font-semibold ${isIvory ? 'text-[#111827]' : 'text-white/80'}`}>{item.country}</span>
                      <span className={`text-[11px] font-medium ${isIvory ? 'text-red-600' : 'text-red-400/90'}`}>Out of Stock for selected criteria</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-mono ${isIvory ? 'text-[#6B7280]' : 'text-[#71717a]'}`}>{formatPrice(item.priceInr)}</span>
                    <span className={`text-[10px] px-2 py-1 rounded-lg border ${isIvory ? 'bg-[#F7F6F2] text-[#6B7280] border-[#E8E6E0]' : 'bg-[#22222b] text-[#a1a1aa] border-[#2f2f3d]'}`}>Details</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Confirmation & Account Specifications Modal */}
      <Modal
        isOpen={!!selectedForPurchase}
        onClose={() => setSelectedForPurchase(null)}
        title="Account Details & Purchase"
        subtitle="Full specifications and delivery overview"
        footer={
          selectedForPurchase ? (
            <div className="grid grid-cols-2 gap-3 w-full">
              <button
                type="button"
                onClick={() => setSelectedForPurchase(null)}
                className={`py-3 rounded-xl border text-xs font-bold active:scale-95 transition-all ${
                  isIvory
                    ? 'bg-[#F7F6F2] border-[#E8E6E0] text-[#374151] hover:bg-[#EFECE4]'
                    : 'bg-[#1f1f2a] border-[#262630] text-[#a1a1aa] hover:text-white'
                }`}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmBuy}
                disabled={isOutOfStock || user.balance < effectivePrice}
                className={`py-3 rounded-xl font-extrabold text-xs active:scale-95 transition-all flex items-center justify-center gap-1.5 disabled:opacity-40 disabled:grayscale ${
                  isIvory
                    ? 'bg-[#14532D] hover:bg-[#166534] text-white shadow-sm'
                    : 'bg-gradient-to-r from-[#22c55e] to-[#16a34a] hover:from-[#16a34a] hover:to-[#15803d] text-black shadow-green-glow'
                }`}
              >
                {isOutOfStock ? (
                  <span className={`flex items-center gap-1.5 ${isIvory ? 'text-white' : 'text-black'}`}>
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Out of Stock for Selected Criteria</span>
                  </span>
                ) : (
                  <>
                    <Check className={`w-4 h-4 stroke-[3] ${isIvory ? 'text-white' : 'text-black'}`} />
                    <span>Confirm & Pay ({formatPrice(effectivePrice)})</span>
                    {isVerifyingStock && (
                      <RefreshCw className={`w-3 h-3 animate-spin ml-0.5 ${isIvory ? 'text-white/75' : 'text-black/60'}`} />
                    )}
                  </>
                )}
              </button>
            </div>
          ) : undefined
        }
      >
        {selectedForPurchase && (
          <div className="flex flex-col gap-3">
            {/* Service Title Card */}
            <div className={`p-3 rounded-2xl border flex items-center justify-between ${isIvory ? 'bg-[#F7F6F2] border-[#E8E6E0]' : 'bg-[#0b0b0e] border-[#262630]'}`}>
              <div className="flex items-center gap-3">
                <span className="text-3xl">{selectedForPurchase.icon}</span>
                <div className="flex flex-col">
                  <span className={`text-sm font-bold ${isIvory ? 'text-[#111827]' : 'text-white'}`}>
                    {selectedForPurchase.country} Telegram
                  </span>
                  <div className="flex items-center gap-1.5 text-[11px] font-medium">
                    {isOutOfStock ? (
                      <span className={`font-bold flex items-center gap-1 ${isIvory ? 'text-red-600' : 'text-red-400'}`}>
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>0 in stock for your filters</span>
                      </span>
                    ) : (
                      <span className={`flex items-center gap-1 ${isIvory ? 'text-[#15803D]' : 'text-[#22c55e]'}`}>
                        <Check className="w-3 h-3" />
                        <span>Stock: {effectiveStock} available</span>
                        {isVerifyingStock && (
                          <RefreshCw className={`w-2.5 h-2.5 animate-spin ml-1 ${isIvory ? 'text-[#14532D]' : 'text-[#8b5cf6]'}`} />
                        )}
                      </span>
                    )}
                    <span className={isIvory ? 'text-[#6B7280]' : ''}>•</span>
                    <span className={isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}>Instant Delivery</span>
                  </div>
                </div>
              </div>
              <div className={`text-lg font-extrabold font-mono ${isIvory ? 'text-[#14532D]' : 'text-[#22c55e]'}`}>
                {formatPrice(effectivePrice)}
              </div>
            </div>

            {/* Out of Stock Alert Banner */}
            {isOutOfStock && !isVerifyingStock && (
              <div className={`p-3 rounded-xl border flex items-start gap-2.5 text-xs ${isIvory ? 'bg-red-50 border-red-200 text-red-800' : 'bg-red-500/10 border-red-500/30 text-red-200'}`}>
                <AlertTriangle className={`w-4 h-4 shrink-0 mt-0.5 ${isIvory ? 'text-red-600' : 'text-red-400'}`} />
                <div className="flex flex-col gap-1 w-full">
                  <span className={`font-bold ${isIvory ? 'text-red-900' : 'text-white'}`}>No accounts match your active filters</span>
                  <span className={`text-[11px] ${isIvory ? 'text-red-700' : 'text-[#a1a1aa]'}`}>
                    There are currently 0 active listings in <b>{selectedForPurchase.country}</b> matching your criteria ({activeFilterCount} active filters).
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedForPurchase(null);
                      openFilterModal();
                    }}
                    className={`mt-1 text-xs font-bold hover:underline flex items-center gap-1 self-start ${isIvory ? 'text-[#14532D]' : 'text-[#c084fc]'}`}
                  >
                    <SlidersHorizontal className="w-3 h-3" />
                    <span>Adjust or Relax Filters</span>
                  </button>
                </div>
              </div>
            )}

            {/* Comprehensive Account Specifications & Details Sheet */}
            <div className={`p-3 border rounded-xl flex flex-col gap-2.5 text-xs ${isIvory ? 'bg-[#FFFFFF] border-[#E8E6E0]' : 'bg-[#181820] border-[#262630]'}`}>
              <div className={`flex items-center justify-between pb-1.5 border-b ${isIvory ? 'border-[#E8E6E0]' : 'border-[#262630]'}`}>
                <span className={`font-bold text-[11px] flex items-center gap-1.5 ${isIvory ? 'text-[#111827]' : 'text-white'}`}>
                  <ShieldCheck className={`w-3.5 h-3.5 ${isIvory ? 'text-[#14532D]' : 'text-[#22c55e]'}`} />
                  <span>Account Specifications & Features:</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedForPurchase(null);
                    openFilterModal();
                  }}
                  className={`text-[10px] hover:underline flex items-center gap-1 ${isIvory ? 'text-[#14532D] font-semibold' : 'text-[#8b5cf6]'}`}
                >
                  <SlidersHorizontal className="w-3 h-3" />
                  <span>Configure</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className={`p-2 rounded-lg border flex flex-col gap-0.5 ${isIvory ? 'bg-[#F7F6F2] border-[#E8E6E0]' : 'bg-[#121217] border-[#262630]'}`}>
                  <span className={`text-[10px] uppercase font-semibold ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>Account Type</span>
                  <span className={`font-bold ${isIvory ? 'text-[#111827]' : 'text-white'}`}>
                    {filters.twofa === 'yes' ? 'Aged Telegram 2FA' : filters.twofa === 'any' ? 'Aged Telegram' : 'Aged Telegram (Direct)'}
                  </span>
                </div>

                <div className={`p-2 rounded-lg border flex flex-col gap-0.5 ${isIvory ? 'bg-[#F7F6F2] border-[#E8E6E0]' : 'bg-[#121217] border-[#262630]'}`}>
                  <span className={`text-[10px] uppercase font-semibold ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>Premium Status</span>
                  <span className={`font-bold flex items-center gap-1 ${filters.premium === 'yes' ? (isIvory ? 'text-amber-700' : 'text-amber-400') : filters.premium === 'no' ? (isIvory ? 'text-sky-700' : 'text-sky-300') : (isIvory ? 'text-[#111827]' : 'text-white')}`}>
                    {filters.premium === 'yes' && <Star className="w-3 h-3 text-amber-500 fill-amber-500" />}
                    {filters.premium === 'yes' ? 'Premium Only ⭐' : filters.premium === 'no' ? 'Standard (Non-Prem)' : 'Any (Standard / Prem)'}
                  </span>
                </div>

                <div className={`p-2 rounded-lg border flex flex-col gap-0.5 ${isIvory ? 'bg-[#F7F6F2] border-[#E8E6E0]' : 'bg-[#121217] border-[#262630]'}`}>
                  <span className={`text-[10px] uppercase font-semibold ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>Spam Status</span>
                  <span className={`font-bold flex items-center gap-1 ${isIvory ? 'text-[#15803D]' : 'text-emerald-400'}`}>
                    <Check className={`w-3 h-3 ${isIvory ? 'text-[#15803D]' : 'text-emerald-400'}`} />
                    {filters.spam === 'no' ? 'Clean (No SpamBlock)' : filters.spam === 'yes' ? 'Allow Spam' : 'Standard'}
                  </span>
                </div>

                <div className={`p-2 rounded-lg border flex flex-col gap-0.5 ${isIvory ? 'bg-[#F7F6F2] border-[#E8E6E0]' : 'bg-[#121217] border-[#262630]'}`}>
                  <span className={`text-[10px] uppercase font-semibold ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>2FA Security</span>
                  <span className={`font-bold flex items-center gap-1 ${
                    filters.twofa === 'yes'
                      ? isIvory ? 'text-amber-700' : 'text-amber-400'
                      : filters.twofa === 'any'
                      ? isIvory ? 'text-sky-700' : 'text-sky-300'
                      : isIvory ? 'text-[#15803D]' : 'text-emerald-400'
                  }`}>
                    <Key className="w-3 h-3" />
                    {filters.twofa === 'yes'
                      ? 'With 2FA Password'
                      : filters.twofa === 'any'
                      ? 'Any 2FA Status'
                      : 'Without 2FA (Clean)'}
                  </span>
                </div>

                <div className={`p-2 rounded-lg border flex flex-col gap-0.5 ${isIvory ? 'bg-[#F7F6F2] border-[#E8E6E0]' : 'bg-[#121217] border-[#262630]'}`}>
                  <span className={`text-[10px] uppercase font-semibold ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>Geo Access</span>
                  <span className={`font-bold flex items-center gap-1 ${isIvory ? 'text-[#111827]' : 'text-white'}`}>
                    <Globe className={`w-3 h-3 ${isIvory ? 'text-sky-600' : 'text-sky-400'}`} />
                    {filters.geoblock === 'no' ? 'Worldwide (No Block)' : 'Universal Access'}
                  </span>
                </div>

                <div className={`p-2 rounded-lg border flex flex-col gap-0.5 ${isIvory ? 'bg-[#F7F6F2] border-[#E8E6E0]' : 'bg-[#121217] border-[#262630]'}`}>
                  <span className={`text-[10px] uppercase font-semibold ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>Inactivity / Age</span>
                  <span className={`font-bold flex items-center gap-1 ${isIvory ? 'text-[#14532D]' : 'text-[#c084fc]'}`}>
                    <Clock className={`w-3 h-3 ${isIvory ? 'text-[#14532D]' : 'text-[#c084fc]'}`} />
                    {filters.offline !== 'any' ? `≥${filters.offline}d Inactive` : 'Aged Global Stock'}
                  </span>
                </div>

                <div className={`p-2 rounded-lg border flex flex-col gap-0.5 ${isIvory ? 'bg-[#F7F6F2] border-[#E8E6E0]' : 'bg-[#121217] border-[#262630]'}`}>
                  <span className={`text-[10px] uppercase font-semibold ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>Delivery Format</span>
                  <span className={`font-bold flex items-center gap-1 ${isIvory ? 'text-[#15803D]' : 'text-[#22c55e]'}`}>
                    <Phone className={`w-3 h-3 ${isIvory ? 'text-[#15803D]' : 'text-[#22c55e]'}`} />
                    {filters.twofa === 'yes'
                      ? 'Phone + 2FA + OTP'
                      : filters.twofa === 'any'
                      ? 'Phone + Login Code'
                      : 'Phone + Direct OTP'}
                  </span>
                </div>

                <div className={`p-2 rounded-lg border flex flex-col gap-0.5 ${isIvory ? 'bg-[#F7F6F2] border-[#E8E6E0]' : 'bg-[#121217] border-[#262630]'}`}>
                  <span className={`text-[10px] uppercase font-semibold ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>Login / Mail</span>
                  <span className={`font-bold flex items-center gap-1 ${isIvory ? 'text-[#111827]' : 'text-white'}`}>
                    <Mail className={`w-3 h-3 ${isIvory ? 'text-[#15803D]' : 'text-emerald-400'}`} />
                    {filters.login_mail === 'yes' ? 'Mail Bound' : filters.login_mail === 'no' ? 'Phone Only' : 'Standard'}
                  </span>
                </div>
              </div>
            </div>

            {/* Wallet Balance & Cost Breakdown */}
            <div className={`p-2.5 border rounded-xl flex flex-col gap-1.5 text-xs ${isIvory ? 'bg-[#F7F6F2] border-[#E8E6E0]' : 'bg-[#181820] border-[#262630]'}`}>
              <div className={`flex items-center justify-between text-[11px] ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>
                <span>Your Wallet Balance:</span>
                <span className={`font-mono font-bold ${isIvory ? 'text-[#111827]' : 'text-white'}`}>{formatPrice(user.balance)}</span>
              </div>
              <div className={`flex items-center justify-between text-[11px] ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>
                <span>Cost Deduction:</span>
                <span className="text-[#ef4444] font-mono font-bold">-{formatPrice(effectivePrice)}</span>
              </div>
              <div className={`flex items-center justify-between pt-1 border-t text-[11px] ${isIvory ? 'border-[#E8E6E0] text-[#6B7280]' : 'border-[#262630] text-[#a1a1aa]'}`}>
                <span>Balance After Purchase:</span>
                <span className={`font-mono font-bold ${isIvory ? 'text-[#15803D]' : 'text-[#22c55e]'}`}>
                  {formatPrice(Math.max(0, user.balance - effectivePrice))}
                </span>
              </div>
            </div>

            {user.balance < effectivePrice ? (
              <div className={`p-3 border rounded-xl text-xs flex items-center justify-between ${isIvory ? 'bg-red-50 border-red-200 text-red-700' : 'bg-red-950/20 border-red-500/40 text-[#ef4444]'}`}>
                <span className="flex items-center gap-1.5">
                  <AlertTriangle className={`w-3.5 h-3.5 shrink-0 ${isIvory ? 'text-red-600' : 'text-[#ef4444]'}`} />
                  <span>Insufficient balance for this account.</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedForPurchase(null);
                    setActiveTab('deposit');
                  }}
                  className={`font-bold underline ml-2 shrink-0 ${isIvory ? 'text-[#14532D]' : 'text-white'}`}
                >
                  Deposit Now
                </button>
              </div>
            ) : (
              <div className={`text-xs p-3 rounded-xl border flex flex-col gap-1.5 ${isIvory ? 'text-[#6B7280] bg-[#F7F6F2] border-[#E8E6E0]' : 'text-[#a1a1aa] bg-[#1f1f2a]/50 border-[#262630]'}`}>
                <div className={`flex items-center gap-1.5 font-semibold ${isIvory ? 'text-[#111827]' : 'text-white'}`}>
                  <ShieldCheck className={`w-4 h-4 ${isIvory ? 'text-[#14532D]' : 'text-[#22c55e]'}`} />
                  <span>Instant Account Guarantee</span>
                </div>
                <p className="text-[11px]">
                  Credentials and 2FA password delivered immediately on next screen with live Telegram login OTP retrieval.
                </p>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Account Credential View Modal */}
      <Modal
        isOpen={!!purchasedCredentialsModal?.isOpen}
        onClose={closeCredentialsModal}
        title={purchasedCredentialsModal?.isLoading ? "Allocating Account..." : "Account Delivered!"}
        subtitle={
          purchasedCredentialsModal?.isLoading
            ? "Connecting to secure upstream provider..."
            : `Order ID: ${purchasedCredentialsModal?.orderId || 'S1_000000'}`
        }
        footer={
          <button
            onClick={closeCredentialsModal}
            disabled={purchasedCredentialsModal?.isLoading}
            className={`w-full py-3 rounded-xl border text-xs font-semibold active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
              isIvory
                ? 'bg-[#F7F6F2] border-[#E8E6E0] text-[#111827] hover:bg-[#EFECE4]'
                : 'bg-[#1f1f2a] border-[#262630] text-white hover:bg-[#262630]'
            }`}
          >
            {purchasedCredentialsModal?.isLoading ? 'Allocating & Securing Credentials...' : 'Done / Close'}
          </button>
        }
      >
        {purchasedCredentialsModal?.isLoading ? (
          <div className="flex flex-col gap-4 py-3">
            {/* Pulsing Status Header */}
            <div className={`p-4 border rounded-2xl flex flex-col items-center justify-center text-center gap-2.5 ${isIvory ? 'bg-[#ECFDF5] border-[#BBF7D0]' : 'bg-[#7c3aed]/10 border-[#7c3aed]/30'}`}>
              <div className="relative">
                <RefreshCw className={`w-8 h-8 animate-spin ${isIvory ? 'text-[#14532D]' : 'text-[#8b5cf6]'}`} />
              </div>
              <div className="flex flex-col gap-1">
                <span className={`text-sm font-bold ${isIvory ? 'text-[#111827]' : 'text-white'}`}>
                  Allocating and securing 2FA credentials
                </span>
                <span className={`text-[11px] ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>
                  Allocating {purchasedCredentialsModal.account?.country || 'Telegram'} Account · Securing session & authorizations
                </span>
              </div>
            </div>

            {/* Skeleton Loading Rows */}
            <div className="space-y-3">
              {/* Phone Skeleton */}
              <div className={`p-3 border rounded-xl flex items-center justify-between ${isIvory ? 'bg-[#F7F6F2] border-[#E8E6E0]' : 'bg-[#0b0b0e] border-[#262630]'}`}>
                <div className="flex items-center gap-2.5">
                  <Phone className={`w-4 h-4 animate-pulse ${isIvory ? 'text-[#14532D]' : 'text-[#8b5cf6]'}`} />
                  <div className="flex flex-col gap-1">
                    <span className={`text-[10px] uppercase font-semibold ${isIvory ? 'text-[#6B7280]' : 'text-[#71717a]'}`}>Phone Number</span>
                    <div className={`h-4 w-36 rounded animate-pulse ${isIvory ? 'bg-[#E8E6E0]' : 'bg-[#1f1f2a]'}`} />
                  </div>
                </div>
                <div className={`h-7 w-7 rounded-lg animate-pulse ${isIvory ? 'bg-[#E8E6E0]' : 'bg-[#181820]'}`} />
              </div>

              {/* 2FA Skeleton */}
              <div className={`p-3 border rounded-xl flex items-center justify-between ${isIvory ? 'bg-[#F7F6F2] border-[#E8E6E0]' : 'bg-[#0b0b0e] border-[#262630]'}`}>
                <div className="flex items-center gap-2.5">
                  <Key className="w-4 h-4 text-[#f59e0b] animate-pulse" />
                  <div className="flex flex-col gap-1">
                    <span className={`text-[10px] uppercase font-semibold ${isIvory ? 'text-[#6B7280]' : 'text-[#71717a]'}`}>2FA Password</span>
                    <div className={`h-4 w-28 rounded animate-pulse ${isIvory ? 'bg-[#E8E6E0]' : 'bg-[#1f1f2a]'}`} />
                  </div>
                </div>
                <div className={`h-7 w-7 rounded-lg animate-pulse ${isIvory ? 'bg-[#E8E6E0]' : 'bg-[#181820]'}`} />
              </div>

              {/* OTP section skeleton */}
              <div className={`p-3 border rounded-xl flex items-center justify-between ${isIvory ? 'bg-[#F7F6F2] border-[#E8E6E0]' : 'bg-[#121217] border-[#262630]'}`}>
                <div className="flex items-center gap-2.5">
                  <Mail className={`w-4 h-4 animate-pulse ${isIvory ? 'text-[#6B7280]' : 'text-[#71717a]'}`} />
                  <div className="flex flex-col gap-1">
                    <span className={`text-[10px] uppercase font-semibold ${isIvory ? 'text-[#6B7280]' : 'text-[#71717a]'}`}>Telegram Login Code</span>
                    <div className={`h-3.5 w-40 rounded animate-pulse ${isIvory ? 'bg-[#E8E6E0]' : 'bg-[#1f1f2a]'}`} />
                  </div>
                </div>
              </div>
            </div>

            <div className={`text-[11px] text-center flex items-center justify-center gap-1.5 ${isIvory ? 'text-[#6B7280]' : 'text-[#71717a]'}`}>
              <Clock className="w-3.5 h-3.5 animate-spin" />
              <span>Please hold on, securing 2FA and resetting other sessions...</span>
            </div>
          </div>
        ) : purchasedCredentialsModal?.account && (
          <div className="flex flex-col gap-3.5">
            <div className={`p-3 border rounded-xl flex items-center gap-2 text-xs font-semibold ${isIvory ? 'bg-[#ECFDF5] border-[#BBF7D0] text-[#14532D]' : 'bg-[#22c55e]/10 border-[#22c55e]/30 text-[#22c55e]'}`}>
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Ready for login. Save your credentials below!</span>
            </div>

            {/* Verified Account Quality Specifications */}
            {purchasedCredentialsModal.metadata && (
              <div className={`p-3 border rounded-xl flex flex-col gap-2 text-xs ${isIvory ? 'bg-[#FFFFFF] border-[#E8E6E0]' : 'bg-[#181820] border-[#262630]'}`}>
                <div className={`flex items-center justify-between pb-1 border-b ${isIvory ? 'text-[#6B7280] border-[#E8E6E0]' : 'text-[#a1a1aa] border-[#262630]'}`}>
                  <span className={`font-semibold flex items-center gap-1.5 text-[11px] ${isIvory ? 'text-[#111827]' : 'text-white'}`}>
                    <ShieldCheck className={`w-3.5 h-3.5 ${isIvory ? 'text-[#14532D]' : 'text-[#22c55e]'}`} />
                    <span>Verified Account Specifications:</span>
                  </span>
                  <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${isIvory ? 'text-[#14532D] bg-[#ECFDF5] border-[#BBF7D0]' : 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'}`}>
                    Live Verified
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-[11px] pt-0.5">
                  <div className={`flex items-center justify-between p-1.5 rounded-lg border ${isIvory ? 'bg-[#F7F6F2] border-[#E8E6E0]' : 'bg-[#121217] border-[#262630]'}`}>
                    <span className={isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}>SpamBlock:</span>
                    <span className={`font-bold ${purchasedCredentialsModal.metadata.has_spam ? (isIvory ? 'text-rose-600' : 'text-rose-400') : (isIvory ? 'text-[#15803D]' : 'text-emerald-400')}`}>
                      {purchasedCredentialsModal.metadata.has_spam ? 'Flagged' : '✓ Clean (No Spam)'}
                    </span>
                  </div>
                  <div className={`flex items-center justify-between p-1.5 rounded-lg border ${isIvory ? 'bg-[#F7F6F2] border-[#E8E6E0]' : 'bg-[#121217] border-[#262630]'}`}>
                    <span className={isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}>Premium:</span>
                    <span className={`font-bold flex items-center gap-1 ${purchasedCredentialsModal.metadata.is_premium ? (isIvory ? 'text-amber-700' : 'text-amber-400') : (isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]')}`}>
                      {purchasedCredentialsModal.metadata.is_premium && <Star className="w-3 h-3 fill-amber-500 text-amber-500" />}
                      {purchasedCredentialsModal.metadata.is_premium ? 'Active ⭐' : 'Standard'}
                    </span>
                  </div>
                  <div className={`flex items-center justify-between p-1.5 rounded-lg border ${isIvory ? 'bg-[#F7F6F2] border-[#E8E6E0]' : 'bg-[#121217] border-[#262630]'}`}>
                    <span className={isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}>Inactivity:</span>
                    <span className={`font-bold ${isIvory ? 'text-[#14532D]' : 'text-[#c084fc]'}`}>
                      {purchasedCredentialsModal.metadata.offline_days && purchasedCredentialsModal.metadata.offline_days > 0
                        ? `≥${purchasedCredentialsModal.metadata.offline_days}d offline`
                        : 'Recent'}
                    </span>
                  </div>
                  <div className={`flex items-center justify-between p-1.5 rounded-lg border ${isIvory ? 'bg-[#F7F6F2] border-[#E8E6E0]' : 'bg-[#121217] border-[#262630]'}`}>
                    <span className={isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}>Geo-block:</span>
                    <span className={`font-bold ${purchasedCredentialsModal.metadata.has_geo_block ? (isIvory ? 'text-rose-600' : 'text-rose-400') : (isIvory ? 'text-[#15803D]' : 'text-emerald-400')}`}>
                      {purchasedCredentialsModal.metadata.has_geo_block ? 'Restricted' : '✓ Clean'}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Phone row */}
            <div className={`p-3 border rounded-xl flex items-center justify-between ${isIvory ? 'bg-[#F7F6F2] border-[#E8E6E0]' : 'bg-[#0b0b0e] border-[#262630]'}`}>
              <div className="flex items-center gap-2">
                <Phone className={`w-4 h-4 ${isIvory ? 'text-[#14532D]' : 'text-[#8b5cf6]'}`} />
                <div className="flex flex-col">
                  <span className={`text-[10px] uppercase font-semibold ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>Phone Number</span>
                  <span className={`text-xs font-mono font-bold ${isIvory ? 'text-[#111827]' : 'text-white'}`}>
                    {purchasedCredentialsModal.account.credentialsSample?.phone || 'Allocated (Pending Phone Delivery)'}
                  </span>
                </div>
              </div>
              {purchasedCredentialsModal.account?.credentialsSample?.phone && (
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(
                      purchasedCredentialsModal.account?.credentialsSample?.phone || ''
                    );
                    setCopiedPhone(true);
                    setTimeout(() => setCopiedPhone(false), 2000);
                  }}
                  className={`p-1.5 rounded-lg border ${
                    isIvory
                      ? 'bg-[#FFFFFF] border-[#E8E6E0] text-[#6B7280] hover:text-[#111827]'
                      : 'bg-[#181820] border-[#262630] text-[#a1a1aa] hover:text-white'
                  }`}
                >
                  {copiedPhone ? <Check className={`w-4 h-4 ${isIvory ? 'text-[#14532D]' : 'text-[#22c55e]'}`} /> : <Copy className="w-4 h-4" />}
                </button>
              )}
            </div>

            {/* 2FA Password row */}
            <div className={`p-3 border rounded-xl flex items-center justify-between ${isIvory ? 'bg-[#F7F6F2] border-[#E8E6E0]' : 'bg-[#0b0b0e] border-[#262630]'}`}>
              <div className="flex items-center gap-2">
                <Key className="w-4 h-4 text-[#f59e0b]" />
                <div className="flex flex-col">
                  <span className={`text-[10px] uppercase font-semibold ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>2FA Password</span>
                  <span className={`text-xs font-mono font-bold ${isIvory ? 'text-[#111827]' : 'text-white'}`}>
                    {purchasedCredentialsModal.account.credentialsSample?.twoFa || 'None (No 2FA Required)'}
                  </span>
                </div>
              </div>
              {purchasedCredentialsModal.account?.credentialsSample?.twoFa && (
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(
                      purchasedCredentialsModal.account?.credentialsSample?.twoFa || ''
                    );
                    setCopied2Fa(true);
                    setTimeout(() => setCopied2Fa(false), 2000);
                  }}
                  className={`p-1.5 rounded-lg border ${
                    isIvory
                      ? 'bg-[#FFFFFF] border-[#E8E6E0] text-[#6B7280] hover:text-[#111827]'
                      : 'bg-[#181820] border-[#262630] text-[#a1a1aa] hover:text-white'
                  }`}
                >
                  {copied2Fa ? <Check className={`w-4 h-4 ${isIvory ? 'text-[#14532D]' : 'text-[#22c55e]'}`} /> : <Copy className="w-4 h-4" />}
                </button>
              )}
            </div>

            {/* Telegram Login Code (OTP) Retrieval Section */}
            <div className={`p-3 border rounded-xl flex flex-col gap-2.5 ${isIvory ? 'bg-[#F7F6F2] border-[#E8E6E0]' : 'bg-[#121217] border-[#262630]'}`}>
              <div className="flex items-center justify-between">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${isIvory ? 'text-[#111827]' : 'text-white'}`}>
                  Telegram Login Code (OTP)
                </span>
                {fetchedOtp && (
                  <button
                    onClick={handleFetchTelegramCode}
                    disabled={isFetchingOtp}
                    className={`flex items-center gap-1 text-[10px] ${isIvory ? 'text-[#14532D] hover:text-[#166534] font-semibold' : 'text-[#8b5cf6] hover:text-[#a78bfa]'}`}
                  >
                    <RefreshCw className={`w-3 h-3 ${isFetchingOtp ? 'animate-spin' : ''}`} />
                    <span>Check Again</span>
                  </button>
                )}
              </div>

              {fetchedOtp ? (
                <div className={`p-3 border rounded-xl flex items-center justify-between ${isIvory ? 'bg-[#ECFDF5] border-[#BBF7D0]' : 'bg-emerald-500/15 border-emerald-500/40'}`}>
                  <div className="flex flex-col">
                    <span className={`text-[10px] uppercase font-semibold ${isIvory ? 'text-[#14532D]' : 'text-[#22c55e]'}`}>
                      Live Login Code
                    </span>
                    <span className={`text-xl font-mono font-extrabold tracking-widest mt-0.5 ${isIvory ? 'text-[#111827]' : 'text-white'}`}>
                      {fetchedOtp}
                    </span>
                  </div>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(fetchedOtp);
                      setCopiedOtp(true);
                      setTimeout(() => setCopiedOtp(false), 2000);
                    }}
                    className={`flex items-center gap-1 px-3 py-1.5 rounded-lg font-bold text-xs shadow-sm transition-all active:scale-95 ${
                      isIvory
                        ? 'bg-[#14532D] hover:bg-[#166534] text-white'
                        : 'bg-[#22c55e] hover:bg-[#16a34a] text-black'
                    }`}
                  >
                    {copiedOtp ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedOtp ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleFetchTelegramCode}
                  disabled={isFetchingOtp}
                  className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-white font-bold text-xs transition-all active:scale-95 disabled:opacity-50 ${
                    isIvory
                      ? 'bg-[#14532D] hover:bg-[#166534] shadow-sm'
                      : 'bg-[#7c3aed] hover:bg-[#6d28d9] shadow-violet-glow-sm'
                  }`}
                >
                  {isFetchingOtp ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Contacting Telegram for Code...</span>
                    </>
                  ) : (
                    <>
                      <Mail className="w-4 h-4" />
                      <span>Get OTP / Login Code</span>
                    </>
                  )}
                </button>
              )}

              {otpNotice && (
                <div className={`p-2.5 border rounded-xl text-[11px] flex items-start gap-2 ${isIvory ? 'bg-amber-50 border-amber-200 text-amber-800' : 'bg-amber-500/10 border-amber-500/30 text-amber-300'}`}>
                  <Clock className={`w-4 h-4 shrink-0 mt-0.5 ${isIvory ? 'text-amber-600' : 'text-amber-400'}`} />
                  <span>{otpNotice}</span>
                </div>
              )}
            </div>

            {/* Login Guidance */}
            <div className={`p-3 border rounded-xl text-xs ${isIvory ? 'bg-[#F7F6F2] border-[#E8E6E0] text-[#6B7280]' : 'bg-[#181820] border-[#262630] text-[#a1a1aa]'}`}>
              <span className={`font-semibold block mb-1 ${isIvory ? 'text-[#111827]' : 'text-white'}`}>How to Login:</span>
              <ol className="list-decimal list-inside space-y-0.5 text-[11px]">
                <li>Enter the phone number into official Telegram app.</li>
                <li>Tap <strong className={isIvory ? 'text-[#111827]' : 'text-white'}>Fetch Telegram Login Code</strong> above.</li>
                <li>Enter the 2FA Password if Telegram asks for cloud password.</li>
              </ol>
            </div>

            {/* Optional Session Download (only if provided by backend) */}
            {purchasedCredentialsModal.downloadUrl && (
              <button
                onClick={() => {
                  downloadApi.triggerDownload(
                    purchasedCredentialsModal.downloadUrl!,
                    `session_${purchasedCredentialsModal.orderId}.session`
                  );
                  addToast('Downloading session file...', 'info');
                }}
                className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border text-xs font-semibold ${
                  isIvory
                    ? 'bg-[#FFFFFF] border-[#E8E6E0] text-[#111827] hover:bg-[#F7F6F2]'
                    : 'bg-[#1f1f2a] border-[#262630] text-white hover:bg-[#262630]'
                }`}
              >
                <Download className={`w-4 h-4 ${isIvory ? 'text-[#14532D]' : 'text-[#22c55e]'}`} />
                <span>Download .Session File</span>
              </button>
            )}
          </div>
        )}
      </Modal>

      {/* Server 1 Search Filter Configuration Modal */}
      <Modal
        isOpen={isFilterModalOpen}
        onClose={() => setIsFilterModalOpen(false)}
        title="Server 1 Filters"
        subtitle="Configure account quality and security filters matching the Telegram bot"
        footer={
          <div className="grid grid-cols-2 gap-3 w-full">
            <button
              type="button"
              onClick={handleResetFilters}
              className={`py-3 rounded-xl border text-xs font-bold active:scale-95 transition-all flex items-center justify-center gap-1.5 ${
                isIvory
                  ? 'bg-[#F7F6F2] border-[#E8E6E0] text-[#374151] hover:bg-[#EFECE4]'
                  : 'bg-[#1f1f2a] border-[#262630] text-[#a1a1aa] hover:text-white'
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Defaults</span>
            </button>
            <button
              type="button"
              onClick={handleApplyFilters}
              disabled={isSavingFilters}
              className={`py-3 rounded-xl text-white font-extrabold text-xs active:scale-95 transition-all flex items-center justify-center gap-1.5 disabled:opacity-50 ${
                isIvory
                  ? 'bg-[#14532D] hover:bg-[#166534] shadow-sm'
                  : 'bg-gradient-to-r from-[#7c3aed] to-[#6d28d9] hover:from-[#6d28d9] hover:to-[#5b21b6] shadow-violet-glow-sm'
              }`}
            >
              <Check className="w-4 h-4 stroke-[3]" />
              <span>{isSavingFilters ? 'Saving...' : 'Apply Filters'}</span>
            </button>
          </div>
        }
      >
        <div className="flex flex-col gap-4 pt-1 pb-1">
          {/* 1. Spam Filter */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className={`text-xs font-bold ${isIvory ? 'text-[#111827]' : 'text-white'}`}>Spam Filter</span>
              <span className={`text-[10px] ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>SpamBlock status</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { val: 'no', label: 'No Spam', desc: 'Safe & Clean', dot: 'bg-emerald-400' },
                { val: 'yes', label: 'Allow Spam', desc: 'Any state', dot: 'bg-rose-400' },
                { val: 'any', label: 'Any', desc: 'No check' },
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => setTempFilters((prev) => ({ ...prev, spam: opt.val as 'no' | 'yes' | 'any' }))}
                  className={`py-2 px-1.5 rounded-xl border text-center flex flex-col items-center justify-center transition-all ${
                    tempFilters.spam === opt.val
                      ? isIvory
                        ? 'bg-[#ECFDF5] border-[#14532D] text-[#14532D] ring-1 ring-[#14532D]/20'
                        : 'bg-[#7c3aed]/25 border-[#8b5cf6] text-white shadow-violet-glow-sm ring-1 ring-[#8b5cf6]/50'
                      : isIvory
                      ? 'bg-[#F7F6F2] border-[#E8E6E0] text-[#6B7280] hover:text-[#111827]'
                      : 'bg-[#181820] border-[#262630] text-[#a1a1aa] hover:text-white'
                  }`}
                >
                  <span className="text-xs font-bold flex items-center gap-1">
                    {opt.dot && <span className={`w-1.5 h-1.5 rounded-full ${opt.dot}`} />}
                    {opt.label}
                  </span>
                  <span className={`text-[9px] ${isIvory ? (tempFilters.spam === opt.val ? 'text-[#166534]' : 'text-[#6B7280]') : 'text-[#71717a]'}`}>{opt.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 2. Geo-block Filter */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className={`text-xs font-bold ${isIvory ? 'text-[#111827]' : 'text-white'}`}>Geo-block Filter</span>
              <span className={`text-[10px] ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>Regional IP restriction</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { val: 'no', label: 'No Block', desc: 'Unrestricted', dot: 'bg-emerald-400' },
                { val: 'yes', label: 'Blocked', desc: 'Geo-locked', dot: 'bg-rose-400' },
                { val: 'any', label: 'Any', desc: 'No check' },
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => setTempFilters((prev) => ({ ...prev, geoblock: opt.val as 'no' | 'yes' | 'any' }))}
                  className={`py-2 px-1.5 rounded-xl border text-center flex flex-col items-center justify-center transition-all ${
                    tempFilters.geoblock === opt.val
                      ? isIvory
                        ? 'bg-[#ECFDF5] border-[#14532D] text-[#14532D] ring-1 ring-[#14532D]/20'
                        : 'bg-[#7c3aed]/25 border-[#8b5cf6] text-white shadow-violet-glow-sm ring-1 ring-[#8b5cf6]/50'
                      : isIvory
                      ? 'bg-[#F7F6F2] border-[#E8E6E0] text-[#6B7280] hover:text-[#111827]'
                      : 'bg-[#181820] border-[#262630] text-[#a1a1aa] hover:text-white'
                  }`}
                >
                  <span className="text-xs font-bold flex items-center gap-1">
                    {opt.dot && <span className={`w-1.5 h-1.5 rounded-full ${opt.dot}`} />}
                    {opt.label}
                  </span>
                  <span className={`text-[9px] ${isIvory ? (tempFilters.geoblock === opt.val ? 'text-[#166534]' : 'text-[#6B7280]') : 'text-[#71717a]'}`}>{opt.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 3. Login Mail */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className={`text-xs font-bold ${isIvory ? 'text-[#111827]' : 'text-white'}`}>Login Mail</span>
              <span className={`text-[10px] ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>Native email access</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { val: 'any', label: 'Any', desc: 'Default' },
                { val: 'yes', label: 'Included', desc: 'Webmail bound', dot: 'bg-emerald-400' },
                { val: 'no', label: 'No Mail', desc: 'Telegram only', dot: 'bg-rose-400' },
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => setTempFilters((prev) => ({ ...prev, login_mail: opt.val as 'yes' | 'no' | 'any' }))}
                  className={`py-2 px-1.5 rounded-xl border text-center flex flex-col items-center justify-center transition-all ${
                    tempFilters.login_mail === opt.val
                      ? isIvory
                        ? 'bg-[#ECFDF5] border-[#14532D] text-[#14532D] ring-1 ring-[#14532D]/20'
                        : 'bg-[#7c3aed]/25 border-[#8b5cf6] text-white shadow-violet-glow-sm ring-1 ring-[#8b5cf6]/50'
                      : isIvory
                      ? 'bg-[#F7F6F2] border-[#E8E6E0] text-[#6B7280] hover:text-[#111827]'
                      : 'bg-[#181820] border-[#262630] text-[#a1a1aa] hover:text-white'
                  }`}
                >
                  <span className="text-xs font-bold flex items-center gap-1">
                    {opt.dot && <span className={`w-1.5 h-1.5 rounded-full ${opt.dot}`} />}
                    {opt.label}
                  </span>
                  <span className={`text-[9px] ${isIvory ? (tempFilters.login_mail === opt.val ? 'text-[#166534]' : 'text-[#6B7280]') : 'text-[#71717a]'}`}>{opt.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 4. Premium Filter */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className={`text-xs font-bold ${isIvory ? 'text-[#111827]' : 'text-white'}`}>Telegram Premium</span>
              <span className={`text-[10px] ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>Premium badge status</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { val: 'any', label: 'Any', desc: 'Any account' },
                { val: 'yes', label: 'Premium Only', desc: 'Star badge', isStar: true },
                { val: 'no', label: 'Regular', desc: 'Non-premium' },
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => setTempFilters((prev) => ({ ...prev, premium: opt.val as 'yes' | 'no' | 'any' }))}
                  className={`py-2 px-1.5 rounded-xl border text-center flex flex-col items-center justify-center transition-all ${
                    tempFilters.premium === opt.val
                      ? isIvory
                        ? 'bg-[#ECFDF5] border-[#14532D] text-[#14532D] ring-1 ring-[#14532D]/20'
                        : 'bg-[#7c3aed]/25 border-[#8b5cf6] text-white shadow-violet-glow-sm ring-1 ring-[#8b5cf6]/50'
                      : isIvory
                      ? 'bg-[#F7F6F2] border-[#E8E6E0] text-[#6B7280] hover:text-[#111827]'
                      : 'bg-[#181820] border-[#262630] text-[#a1a1aa] hover:text-white'
                  }`}
                >
                  <span className="text-xs font-bold flex items-center gap-1">
                    {opt.isStar && <Star className="w-3 h-3 text-amber-500 fill-amber-500" />}
                    {opt.label}
                  </span>
                  <span className={`text-[9px] ${isIvory ? (tempFilters.premium === opt.val ? 'text-[#166534]' : 'text-[#6B7280]') : 'text-[#71717a]'}`}>{opt.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 5. 2FA (Two-Step Verification) Filter */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className={`text-xs font-bold ${isIvory ? 'text-[#111827]' : 'text-white'}`}>2FA (Cloud Password)</span>
              <span className={`text-[10px] ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>Two-step verification status</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { val: 'no', label: 'Without 2fa', desc: 'No password', dot: 'bg-emerald-400' },
                { val: 'yes', label: 'With 2fa', desc: 'Password provided', dot: 'bg-amber-400' },
                { val: 'any', label: 'Any', desc: 'Any 2FA status' },
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => setTempFilters((prev) => ({ ...prev, twofa: opt.val as 'no' | 'yes' | 'any' }))}
                  className={`py-2 px-1.5 rounded-xl border text-center flex flex-col items-center justify-center transition-all ${
                    (tempFilters.twofa || 'no') === opt.val
                      ? isIvory
                        ? 'bg-[#ECFDF5] border-[#14532D] text-[#14532D] ring-1 ring-[#14532D]/20'
                        : 'bg-[#7c3aed]/25 border-[#8b5cf6] text-white shadow-violet-glow-sm ring-1 ring-[#8b5cf6]/50'
                      : isIvory
                      ? 'bg-[#F7F6F2] border-[#E8E6E0] text-[#6B7280] hover:text-[#111827]'
                      : 'bg-[#181820] border-[#262630] text-[#a1a1aa] hover:text-white'
                  }`}
                >
                  <span className="text-xs font-bold flex items-center gap-1">
                    {opt.dot && <span className={`w-1.5 h-1.5 rounded-full ${opt.dot}`} />}
                    {opt.label}
                  </span>
                  <span className={`text-[9px] ${isIvory ? ((tempFilters.twofa || 'no') === opt.val ? 'text-[#166534]' : 'text-[#6B7280]') : 'text-[#71717a]'}`}>{opt.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 5. Offline Filter */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className={`text-xs font-bold ${isIvory ? 'text-[#111827]' : 'text-white'}`}>Offline Inactivity Duration</span>
              <span className={`text-[10px] ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>Last seen threshold</span>
            </div>
            {/* Quick Presets */}
            <div className="grid grid-cols-5 gap-1">
              {[
                { val: 'any', label: 'Any' },
                { val: '1', label: '≥1d' },
                { val: '7', label: '≥7d' },
                { val: '14', label: '≥14d' },
                { val: '30', label: '≥30d' },
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => {
                    setTempFilters((prev) => ({ ...prev, offline: opt.val }));
                    setCustomOfflineDays('');
                  }}
                  className={`py-2 px-1 rounded-xl border text-center flex items-center justify-center transition-all ${
                    tempFilters.offline === opt.val && !isCustomActive
                      ? isIvory
                        ? 'bg-[#ECFDF5] border-[#14532D] text-[#14532D] font-bold'
                        : 'bg-[#7c3aed]/25 border-[#8b5cf6] text-white shadow-violet-glow-sm font-bold'
                      : isIvory
                      ? 'bg-[#F7F6F2] border-[#E8E6E0] text-[#6B7280] hover:text-[#111827] text-xs'
                      : 'bg-[#181820] border-[#262630] text-[#a1a1aa] hover:text-white text-xs'
                  }`}
                >
                  <span className="text-xs">{opt.label}</span>
                </button>
              ))}
            </div>

            {/* Custom Days Input */}
            <div className="flex items-center gap-2 pt-0.5">
              <div
                className={`flex-1 flex items-center gap-2 px-3 py-2 rounded-xl border transition-all ${
                  isCustomActive
                    ? isIvory
                      ? 'bg-[#ECFDF5] border-[#14532D] ring-1 ring-[#14532D]/20'
                      : 'bg-[#7c3aed]/20 border-[#8b5cf6] ring-1 ring-[#8b5cf6]/50'
                    : isIvory
                    ? 'bg-[#F7F6F2] border-[#E8E6E0] focus-within:border-[#14532D]'
                    : 'bg-[#181820] border-[#262630] focus-within:border-[#8b5cf6]/60'
                }`}
              >
                <Clock className={`w-3.5 h-3.5 shrink-0 ${isIvory ? 'text-[#14532D]' : 'text-[#8b5cf6]'}`} />
                <span className={`text-xs font-medium shrink-0 ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>Custom Days:</span>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  placeholder="e.g. 3, 5, 60, 90..."
                  value={customOfflineDays}
                  onChange={(e) => {
                    const raw = e.target.value.replace(/[^0-9]/g, '');
                    setCustomOfflineDays(raw);
                    if (raw && parseInt(raw, 10) > 0) {
                      setTempFilters((prev) => ({ ...prev, offline: raw }));
                    } else {
                      setTempFilters((prev) => ({ ...prev, offline: 'any' }));
                    }
                  }}
                  className={`w-full bg-transparent text-xs outline-none font-bold ${isIvory ? 'text-[#111827] placeholder-[#9CA3AF]' : 'text-white placeholder-[#52525b]'}`}
                />
                {isCustomActive && (
                  <span className={`text-[11px] font-bold px-1.5 py-0.5 rounded-md shrink-0 border ${isIvory ? 'text-[#14532D] bg-[#FFFFFF] border-[#BBF7D0]' : 'text-[#c084fc] bg-[#7c3aed]/25 border-[#7c3aed]/40'}`}>
                    ≥{tempFilters.offline}d
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* 6. Listing Age (Put Up for Sale) Filter */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className={`text-xs font-bold flex items-center gap-1.5 ${isIvory ? 'text-[#111827]' : 'text-white'}`}>
                <Calendar className={`w-3.5 h-3.5 ${isIvory ? 'text-[#14532D]' : 'text-[#8b5cf6]'}`} />
                <span>Listing Age</span>
              </span>
              <span className={`text-[10px] ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>Days since put up for sale</span>
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-7 gap-1">
              {[
                { val: 'any', label: 'Any' },
                { val: '1', label: '≥1d' },
                { val: '2', label: '≥2d' },
                { val: '3', label: '≥3d' },
                { val: '7', label: '≥7d' },
                { val: '14', label: '≥14d' },
                { val: '30', label: '≥30d' },
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => {
                    setTempFilters((prev) => ({ ...prev, published_age: opt.val }));
                    setCustomPublishedAge('');
                  }}
                  className={`py-2 px-1 rounded-xl border text-center flex items-center justify-center transition-all ${
                    (tempFilters.published_age || 'any') === opt.val && !isCustomPubAgeActive
                      ? isIvory
                        ? 'bg-[#ECFDF5] border-[#14532D] text-[#14532D] font-bold'
                        : 'bg-[#7c3aed]/25 border-[#8b5cf6] text-white shadow-violet-glow-sm font-bold'
                      : isIvory
                      ? 'bg-[#F7F6F2] border-[#E8E6E0] text-[#6B7280] hover:text-[#111827] text-xs'
                      : 'bg-[#181820] border-[#262630] text-[#a1a1aa] hover:text-white text-xs'
                  }`}
                >
                  <span className="text-xs">{opt.label}</span>
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 pt-0.5">
              <div
                className={`flex-1 flex items-center gap-2 px-3 py-2 rounded-xl border transition-all ${
                  isCustomPubAgeActive
                    ? isIvory
                      ? 'bg-[#ECFDF5] border-[#14532D] ring-1 ring-[#14532D]/20'
                      : 'bg-[#7c3aed]/20 border-[#8b5cf6] ring-1 ring-[#8b5cf6]/50'
                    : isIvory
                    ? 'bg-[#F7F6F2] border-[#E8E6E0] focus-within:border-[#14532D]'
                    : 'bg-[#181820] border-[#262630] focus-within:border-[#8b5cf6]/60'
                }`}
              >
                <Calendar className={`w-3.5 h-3.5 shrink-0 ${isIvory ? 'text-[#14532D]' : 'text-[#8b5cf6]'}`} />
                <span className={`text-xs font-medium shrink-0 ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>Custom Days:</span>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  placeholder="e.g. 2, 5, 10, 45..."
                  value={customPublishedAge}
                  onChange={(e) => {
                    const raw = e.target.value.replace(/[^0-9]/g, '');
                    setCustomPublishedAge(raw);
                    if (raw && parseInt(raw, 10) > 0) {
                      setTempFilters((prev) => ({ ...prev, published_age: raw }));
                    } else {
                      setTempFilters((prev) => ({ ...prev, published_age: 'any' }));
                    }
                  }}
                  className={`w-full bg-transparent text-xs outline-none font-bold ${isIvory ? 'text-[#111827] placeholder-[#9CA3AF]' : 'text-white placeholder-[#52525b]'}`}
                />
                {isCustomPubAgeActive && (
                  <span className={`text-[11px] font-bold px-1.5 py-0.5 rounded-md shrink-0 border ${isIvory ? 'text-[#14532D] bg-[#FFFFFF] border-[#BBF7D0]' : 'text-[#c084fc] bg-[#7c3aed]/25 border-[#7c3aed]/40'}`}>
                    ≥{tempFilters.published_age}d
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};
