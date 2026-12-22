import React, { useState, useEffect, useMemo } from 'react';
import { PriceSortFilter, PriceSortOrder } from '../common/PriceSortFilter';
import { PriceRangeFilter, parsePriceRangeInr, matchesPriceRangeInr } from '../common/PriceRangeFilter';
import { useApp } from '../../context/AppContext';
import { downloadApi, storeApi } from '../../api/endpoints';
import { adaptServer2Item } from '../../api/adapters';
import { Server2QualityTier, Server2DeliveryFormat, Server2StockItem } from '../../types';
import { Search, ShoppingBag, Shield, Zap, Package, Plus, Minus, Download, CheckCircle2, Check, RefreshCw, User, FolderArchive, AlertTriangle, X, RotateCcw, Calendar } from 'lucide-react';
import { Modal } from '../common/Modal';
import { DateRangePickerModal, formatDateRangeLabel } from '../common/DateRangePickerModal';
import { Server1SkeletonList } from '../common/GlassSkeleton';

export const Server2Sessions: React.FC = () => {
  const {
    user,
    theme,
    currency,
    setActiveTab,
    formatPrice,
    purchaseServer2Session,
    server2Items,
    purchasedServer2Modal,
    closeServer2Modal,
    addToast,
    isServerLoading
  } = useApp();
  const isIvory = theme === 'ivory';

  const [qualityTier, setQualityTier] = useState<Server2QualityTier>(() => {
    try {
      const saved = localStorage.getItem('krish_s2_tier');
      return saved === 'good' || saved === 'cheap' ? saved : 'good';
    } catch {
      return 'good';
    }
  });
  const [deliveryFormat, setDeliveryFormat] = useState<Server2DeliveryFormat>(() => {
    try {
      const saved = localStorage.getItem('krish_s2_format');
      return saved === 'account' || saved === 'session' ? saved : 'account';
    } catch {
      return 'account';
    }
  });
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [selectedYear, setSelectedYear] = useState<number | 'all'>(() => {
    try {
      const saved = localStorage.getItem('krish_s2_year');
      return saved && saved !== 'all' ? Number(saved) : 'all';
    } catch {
      return 'all';
    }
  });
  const [publishedFrom, setPublishedFrom] = useState<string>(() => {
    try {
      return localStorage.getItem('krish_s2_pub_from') || 'any';
    } catch {
      return 'any';
    }
  });
  const [publishedTo, setPublishedTo] = useState<string>(() => {
    try {
      return localStorage.getItem('krish_s2_pub_to') || 'any';
    } catch {
      return 'any';
    }
  });
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [dateFilteredItems, setDateFilteredItems] = useState<Server2StockItem[] | null>(null);
  const [isDateFiltering, setIsDateFiltering] = useState(false);
  const [search, setSearch] = useState<string>(() => {
    try {
      return localStorage.getItem('krish_s2_search') || '';
    } catch {
      return '';
    }
  });
  const [priceSort, setPriceSort] = useState<PriceSortOrder>(() => {
    try {
      return (localStorage.getItem('krish_s2_sort') as PriceSortOrder) || 'default';
    } catch {
      return 'default';
    }
  });
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('krish_s2_qty');
      return saved && Number(saved) > 0 ? Number(saved) : 1;
    } catch {
      return 1;
    }
  });
  const [itemForPurchase, setItemForPurchase] = useState<Server2StockItem | null>(() => {
    try {
      const saved = localStorage.getItem('krish_s2_modal_item');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Persist Server 2 selections across mini app reloads
  useEffect(() => {
    try {
      localStorage.setItem('krish_s2_tier', qualityTier);
      localStorage.setItem('krish_s2_format', deliveryFormat);
      localStorage.setItem('krish_s2_year', String(selectedYear));
      localStorage.setItem('krish_s2_pub_from', publishedFrom);
      localStorage.setItem('krish_s2_pub_to', publishedTo);
      localStorage.setItem('krish_s2_search', search);
      localStorage.setItem('krish_s2_sort', priceSort);
      localStorage.setItem('krish_s2_qty', String(quantity));
      if (itemForPurchase) {
        localStorage.setItem('krish_s2_modal_item', JSON.stringify(itemForPurchase));
      } else {
        localStorage.removeItem('krish_s2_modal_item');
      }
    } catch {}
  }, [qualityTier, deliveryFormat, selectedYear, publishedFrom, publishedTo, search, priceSort, quantity, itemForPurchase]);

  const hasDateFilter = publishedFrom !== 'any' || publishedTo !== 'any';

  useEffect(() => {
    if (!hasDateFilter) {
      setDateFilteredItems(null);
      setIsDateFiltering(false);
      return;
    }
    let cancelled = false;
    setIsDateFiltering(true);
    Promise.all([
      storeApi.getServer2('good', { published_from: publishedFrom, published_to: publishedTo }),
      storeApi.getServer2('cheap', { published_from: publishedFrom, published_to: publishedTo }),
    ])
      .then(([goodRes, cheapRes]) => {
        if (cancelled) return;
        const combined: Server2StockItem[] = [];
        if (goodRes?.success && Array.isArray(goodRes.items)) {
          combined.push(...goodRes.items.map((it) => adaptServer2Item(it, 'good')));
        }
        if (cheapRes?.success && Array.isArray(cheapRes.items)) {
          combined.push(...cheapRes.items.map((it) => adaptServer2Item(it, 'cheap')));
        }
        setDateFilteredItems(combined);
      })
      .catch(() => {
        if (!cancelled) setDateFilteredItems([]);
      })
      .finally(() => {
        if (!cancelled) setIsDateFiltering(false);
      });
    return () => {
      cancelled = true;
    };
  }, [hasDateFilter, publishedFrom, publishedTo, server2Items]);

  const activeServer2Items = dateFilteredItems !== null ? dateFilteredItems : server2Items;

  const years = useMemo<(number | 'all')[]>(() => {
    const yearSet = new Set<number>([2021, 2022, 2023, 2024, 2025, 2026]);
    for (const item of activeServer2Items) {
      if (typeof item.accountYear === 'number' && item.accountYear >= 2013) {
        yearSet.add(item.accountYear);
      }
    }
    return ['all', ...Array.from(yearSet).sort((a, b) => a - b)];
  }, [activeServer2Items]);

  const { minInr, maxInr } = useMemo(
    () => parsePriceRangeInr(minPrice, maxPrice, currency, user.exchangeRateUsdt),
    [minPrice, maxPrice, currency, user.exchangeRateUsdt]
  );

  // Strict real data: live stock from activeServer2Items
  const filtered = useMemo(() => {
    return activeServer2Items.filter((item) => {
      if (item.qualityTier !== qualityTier) return false;
      if (selectedYear !== 'all' && item.accountYear !== selectedYear) return false;
      if (search && !item.country.toLowerCase().includes(search.toLowerCase())) return false;
      if (!matchesPriceRangeInr(item.priceInr, minInr, maxInr)) return false;
      return true;
    });
  }, [activeServer2Items, qualityTier, selectedYear, search, minInr, maxInr]);

  const sorted = useMemo(() => {
    if (priceSort === 'asc') {
      return [...filtered].sort((a, b) => a.priceInr - b.priceInr);
    }
    if (priceSort === 'desc') {
      return [...filtered].sort((a, b) => b.priceInr - a.priceInr);
    }
    return filtered;
  }, [filtered, priceSort]);

  const handleOpenPurchase = (item: Server2StockItem) => {
    setItemForPurchase(item);
    setQuantity(1);
  };

  const handleConfirmPurchase = () => {
    if (!itemForPurchase || isPurchasing) return;
    setIsPurchasing(true);
    try {
      const effectiveFormat: Server2DeliveryFormat = quantity > 1 ? 'session' : deliveryFormat;
      const success = purchaseServer2Session(
        itemForPurchase,
        quantity,
        effectiveFormat,
        hasDateFilter ? { publishedFrom, publishedTo } : undefined
      );
      if (success) {
        setItemForPurchase(null);
      }
    } finally {
      setIsPurchasing(false);
    }
  };

  const handleClearSearch = () => {
    setSearch('');
    setSelectedYear('all');
    setPublishedFrom('any');
    setPublishedTo('any');
    setPriceSort('default');
    try {
      localStorage.removeItem('krish_s2_search');
      localStorage.setItem('krish_s2_year', 'all');
      localStorage.setItem('krish_s2_sort', 'default');
    } catch {}
  };

  return (
    <div className="w-full flex flex-col pt-2">
      {/* Quality Tier Segmented Pill Control (Account Quality Split) */}
      <div className={`grid grid-cols-2 gap-1.5 p-1 rounded-xl mb-2 ${isIvory ? 'bg-[#F7F6F2] border border-[#E8E6E0]' : 'bg-[#121217]'}`}>
        <button
          onClick={() => setQualityTier('good')}
          className={`flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
            qualityTier === 'good'
              ? isIvory
                ? 'bg-[#14532D] text-white shadow-sm'
                : 'btn-25d-emerald'
              : isIvory
              ? 'text-[#6B7280] hover:text-[#111827]'
              : 'text-[#a1a1aa] hover:text-white'
          }`}
        >
          <Shield className="w-3 h-3 shrink-0" />
          <span className="whitespace-nowrap">Good Quality</span>
        </button>

        <button
          onClick={() => setQualityTier('cheap')}
          className={`flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
            qualityTier === 'cheap'
              ? isIvory
                ? 'bg-amber-100 border border-amber-300 text-amber-900'
                : 'btn-25d-amber'
              : isIvory
              ? 'text-[#6B7280] hover:text-[#111827]'
              : 'text-[#a1a1aa] hover:text-white'
          }`}
        >
          <Zap className="w-3 h-3 shrink-0" />
          <span className="whitespace-nowrap">Cheap Quality</span>
        </button>
      </div>

      {/* Delivery Format Selector */}
      <div className={`flex items-center gap-1.5 mb-2 p-1 rounded-xl ${isIvory ? 'bg-[#FFFFFF] border border-[#E8E6E0]' : 'bg-[#181820] shadow-sm'}`}>
        <span className={`text-[9px] font-semibold uppercase px-1.5 shrink-0 tracking-wider ${isIvory ? 'text-[#6B7280]' : 'text-[#71717a]'}`}>Delivery:</span>
        <button
          onClick={() => setDeliveryFormat('account')}
          className={`flex-1 py-1 px-2 rounded-lg text-[10px] font-semibold transition-all cursor-pointer ${
            deliveryFormat === 'account'
              ? isIvory
                ? 'bg-[#14532D] text-white'
                : 'btn-25d-primary'
              : isIvory
              ? 'text-[#6B7280] hover:text-[#111827]'
              : 'text-[#a1a1aa] hover:text-white'
          }`}
        >
          <span className="flex items-center justify-center gap-1">
            <User className="w-3 h-3 shrink-0" />
            <span className="whitespace-nowrap">Single Account (OTP)</span>
          </span>
        </button>
        <button
          onClick={() => setDeliveryFormat('session')}
          className={`flex-1 py-1 px-2 rounded-lg text-[10px] font-semibold transition-all cursor-pointer ${
            deliveryFormat === 'session'
              ? isIvory
                ? 'bg-[#14532D] text-white'
                : 'btn-25d-primary'
              : isIvory
              ? 'text-[#6B7280] hover:text-[#111827]'
              : 'text-[#a1a1aa] hover:text-white'
          }`}
        >
          <span className="flex items-center justify-center gap-1">
            <FolderArchive className="w-3 h-3 shrink-0" />
            <span className="whitespace-nowrap">Session (.session / ZIP)</span>
          </span>
        </button>
      </div>

      {/* Year Filter Chips */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-2 mb-1">
        <span className={`text-[10px] uppercase font-bold shrink-0 mr-1 ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>Year:</span>
        {years.map((y) => (
          <button
            key={String(y)}
            onClick={() => setSelectedYear(y)}
            className={`px-3 py-1 rounded-lg text-xs font-bold shrink-0 transition-all cursor-pointer ${
              selectedYear === y
                ? isIvory
                  ? 'bg-[#14532D] text-white border border-[#14532D]'
                  : 'btn-25d-primary'
                : isIvory
                ? 'bg-[#FFFFFF] border border-[#E8E6E0] text-[#6B7280] hover:text-[#111827]'
                : 'btn-25d-secondary text-[#a1a1aa] hover:text-white'
            }`}
          >
            {y === 'all' ? 'All Years' : y}
          </button>
        ))}
      </div>

      {/* Publication Date Selector (Clean single pill + Calendar Modal) */}
      <div className="flex items-center gap-2 mb-2">
        <button
          type="button"
          onClick={() => setIsDatePickerOpen(true)}
          className={`flex-1 sm:flex-initial flex items-center justify-between sm:justify-start gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
            hasDateFilter
              ? isIvory
                ? 'bg-[#ECFDF5] border-[#14532D] text-[#14532D]'
                : 'bg-[#7c3aed]/25 border-[#8b5cf6] text-white shadow-violet-glow-sm'
              : isIvory
              ? 'bg-[#FFFFFF] border-[#E8E6E0] text-[#6B7280] hover:text-[#111827]'
              : 'bg-[#181820] border-[#262630] text-[#a1a1aa] hover:text-white'
          }`}
        >
          <span className="flex items-center gap-1.5">
            <Calendar className={`w-3.5 h-3.5 shrink-0 ${hasDateFilter ? (isIvory ? 'text-[#14532D]' : 'text-[#c084fc]') : ''}`} />
            <span>Publication:</span>
            <span className={hasDateFilter ? 'font-extrabold' : ''}>
              {formatDateRangeLabel(publishedFrom, publishedTo)}
            </span>
          </span>
          {isDateFiltering && (
            <RefreshCw className={`w-3 h-3 animate-spin shrink-0 ${isIvory ? 'text-[#14532D]' : 'text-[#a78bfa]'}`} />
          )}
        </button>
        {hasDateFilter && (
          <button
            type="button"
            onClick={() => {
              setPublishedFrom('any');
              setPublishedTo('any');
            }}
            className={`p-1.5 rounded-xl border transition-colors cursor-pointer ${
              isIvory
                ? 'bg-[#FFFFFF] border-[#E8E6E0] text-[#6B7280] hover:text-[#111827]'
                : 'bg-[#181820] border-[#262630] text-[#a1a1aa] hover:text-white'
            }`}
            title="Clear publication date filter"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Country Search & Price Sort Filter */}
      <div className="flex items-center gap-2 mb-3">
        <div className="relative flex-1">
          <Search className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter country (India, Vietnam, etc.)..."
            className={
              isIvory
                ? 'w-full bg-[#F7F6F2] border border-[#E8E6E0] rounded-xl pl-10 pr-9 py-2.5 text-xs text-[#111827] placeholder-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#14532D]/20 focus:border-[#14532D] transition-all'
                : 'w-full bg-[#181820] rounded-xl pl-10 pr-9 py-2.5 text-xs text-white placeholder-[#a1a1aa] focus:outline-none focus:ring-2 focus:ring-[#7c3aed]/50 transition-all shadow-sm'
            }
          />
          {search && (
            <button
              type="button"
              onClick={handleClearSearch}
              className={`absolute right-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full flex items-center justify-center transition-colors active:scale-95 ${
                isIvory
                  ? 'bg-[#E8E6E0] hover:bg-[#D6D3CB] text-[#6B7280] hover:text-[#111827]'
                  : 'bg-[#262632] hover:bg-[#323244] text-[#a1a1aa] hover:text-white'
              }`}
              title="Clear search and reset filters"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
        <PriceSortFilter value={priceSort} onChange={setPriceSort} />
      </div>

      {/* Price Range Filter (From - Up To) */}
      <PriceRangeFilter
        minPrice={minPrice}
        maxPrice={maxPrice}
        onMinChange={setMinPrice}
        onMaxChange={setMaxPrice}
        className="mb-3"
      />

      {/* Catalog List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 w-full">
        {sorted.map((item) => (
          <div
            key={item.id}
            onClick={() => handleOpenPurchase(item)}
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
                  <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono ${isIvory ? 'bg-[#F7F6F2] border border-[#E8E6E0] text-[#6B7280]' : 'bg-[#262630] text-[#a1a1aa]'}`}>
                    {item.accountYear}
                  </span>
                </div>
                <div className={`flex items-center gap-1.5 text-[11px] mt-0.5 ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>
                  <span>Stock: {item.stockCount}</span>
                  <span>•</span>
                  <span className={item.qualityTier === 'good' ? (isIvory ? 'text-[#15803D]' : 'text-[#22c55e]') : (isIvory ? 'text-amber-700' : 'text-amber-400')}>
                    {item.subtitle}
                  </span>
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
                  handleOpenPurchase(item);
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

        {isServerLoading[2] && server2Items.length === 0 ? (
          <Server1SkeletonList count={6} />
        ) : server2Items.length === 0 ? (
          <div className={`p-8 text-center border rounded-2xl flex flex-col items-center gap-2 ${isIvory ? 'bg-[#FFFFFF] border-[#E8E6E0] text-[#6B7280]' : 'bg-[#181820] border-[#262630] text-[#a1a1aa]'}`}>
            <Package className={`w-8 h-8 mb-1 ${isIvory ? 'text-[#14532D]/50' : 'text-[#8b5cf6]/50'}`} />
            <span className={`text-sm font-bold ${isIvory ? 'text-[#111827]' : 'text-white'}`}>No Server 2 accounts in stock</span>
            <span className="text-xs">Stock is uploaded periodically by administrators. Check back soon.</span>
          </div>
        ) : sorted.length === 0 ? (
          <div className={`p-8 text-center border rounded-2xl text-xs flex flex-col items-center gap-2.5 ${isIvory ? 'bg-[#FFFFFF] border-[#E8E6E0] text-[#6B7280]' : 'bg-[#181820] border-[#262630] text-[#a1a1aa]'}`}>
            <span>No accounts match current filters.</span>
            {(search || selectedYear !== 'all' || hasDateFilter || priceSort !== 'default') && (
              <button
                type="button"
                onClick={handleClearSearch}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all active:scale-95 flex items-center gap-1.5 ${
                  isIvory
                    ? 'bg-[#F7F6F2] hover:bg-[#EFECE4] border border-[#E8E6E0] text-[#111827]'
                    : 'bg-[#262632] hover:bg-[#323244] text-white'
                }`}
              >
                <RotateCcw className={`w-3 h-3 ${isIvory ? 'text-[#14532D]' : 'text-[#a78bfa]'}`} />
                <span>Reset to Default</span>
              </button>
            )}
          </div>
        ) : null}
      </div>

      {/* Purchase Modal with Quantity & Bulk ZIP Badge */}
      <Modal
        isOpen={!!itemForPurchase}
        onClose={() => setItemForPurchase(null)}
        title="Purchase Local Sessions"
        subtitle={itemForPurchase ? `${itemForPurchase.country} (${itemForPurchase.accountYear})` : ''}
        footer={
          itemForPurchase ? (
            <div className="grid grid-cols-2 gap-3 w-full">
              <button
                type="button"
                onClick={() => !isPurchasing && setItemForPurchase(null)}
                disabled={isPurchasing}
                className={`py-3.5 rounded-xl border text-xs font-bold active:scale-95 transition-all disabled:opacity-50 ${
                  isIvory
                    ? 'bg-[#F7F6F2] border-[#E8E6E0] text-[#374151] hover:bg-[#EFECE4]'
                    : 'bg-[#1f1f2a] border-[#262630] text-[#a1a1aa] hover:text-white'
                }`}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmPurchase}
                disabled={isPurchasing || user.balance < itemForPurchase.priceInr * quantity}
                className={`py-3.5 rounded-xl font-extrabold text-xs active:scale-95 transition-all flex items-center justify-center gap-1.5 disabled:opacity-40 disabled:grayscale ${
                  isIvory
                    ? 'bg-[#14532D] hover:bg-[#166534] text-white shadow-sm'
                    : 'bg-gradient-to-r from-[#22c55e] to-[#16a34a] hover:from-[#16a34a] hover:to-[#15803d] text-black shadow-green-glow'
                }`}
              >
                {isPurchasing ? (
                  <span className={`flex items-center gap-1.5 ${isIvory ? 'text-white' : 'text-black'}`}>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Allocating Session...</span>
                  </span>
                ) : (
                  <>
                    <Check className={`w-4 h-4 stroke-[3] ${isIvory ? 'text-white' : 'text-black'}`} />
                    <span>Confirm & Pay ({formatPrice(itemForPurchase.priceInr * quantity)})</span>
                  </>
                )}
              </button>
            </div>
          ) : undefined
        }
      >
        {itemForPurchase && (
          <div className="flex flex-col gap-3.5">
            {/* Summary card */}
            <div className={`p-3.5 border rounded-2xl flex items-center justify-between ${isIvory ? 'bg-[#F7F6F2] border-[#E8E6E0]' : 'bg-[#0b0b0e] border-[#262630]'}`}>
              <div className="flex items-center gap-3">
                <span className="text-3xl">{itemForPurchase.icon}</span>
                <div className="flex flex-col">
                  <span className={`text-sm font-bold ${isIvory ? 'text-[#111827]' : 'text-white'}`}>
                    {itemForPurchase.country} Telegram
                  </span>
                  <span className={`text-[11px] flex items-center gap-1 ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>
                    <span>Tier:</span>
                    <span className={`font-semibold flex items-center gap-1 ${isIvory ? 'text-[#111827]' : 'text-white'}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${itemForPurchase.qualityTier === 'good' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                      {itemForPurchase.qualityTier === 'good' ? 'Good Quality' : 'Cheap Quality'}
                    </span>
                  </span>
                </div>
              </div>
              <div className={`text-base font-mono font-extrabold ${isIvory ? 'text-[#14532D]' : 'text-[#22c55e]'}`}>
                {formatPrice(itemForPurchase.priceInr)} / unit
              </div>
            </div>

            {/* Quantity Stepper (Especially for bulk sessions) */}
            <div className={`flex items-center justify-between p-3.5 rounded-xl border ${isIvory ? 'bg-[#FFFFFF] border-[#E8E6E0]' : 'bg-[#181820] border-[#262630]'}`}>
              <div className="flex flex-col">
                <span className={`text-xs font-bold ${isIvory ? 'text-[#111827]' : 'text-white'}`}>Order Quantity</span>
                <span className={`text-[10px] ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>Select number of accounts</span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className={`w-8 h-8 rounded-lg border flex items-center justify-center active:scale-95 ${
                    isIvory
                      ? 'bg-[#F7F6F2] border-[#E8E6E0] text-[#111827] hover:bg-[#EFECE4]'
                      : 'bg-[#1f1f2a] border-[#262630] text-white hover:bg-[#262630]'
                  }`}
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className={`text-sm font-mono font-bold w-6 text-center ${isIvory ? 'text-[#111827]' : 'text-white'}`}>
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(itemForPurchase.stockCount, q + 1))}
                  className={`w-8 h-8 rounded-lg border flex items-center justify-center active:scale-95 ${
                    isIvory
                      ? 'bg-[#F7F6F2] border-[#E8E6E0] text-[#111827] hover:bg-[#EFECE4]'
                      : 'bg-[#1f1f2a] border-[#262630] text-white hover:bg-[#262630]'
                  }`}
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Bulk ZIP package badge */}
            {quantity > 1 ? (
              <div className={`p-3 border rounded-xl flex items-center gap-2.5 ${isIvory ? 'bg-[#ECFDF5] border-[#BBF7D0]' : 'bg-[#7c3aed]/15 border-[#7c3aed]/40'}`}>
                <Package className={`w-5 h-5 shrink-0 ${isIvory ? 'text-[#14532D]' : 'text-[#8b5cf6]'}`} />
                <div className="flex flex-col">
                  <span className={`text-xs font-bold ${isIvory ? 'text-[#111827]' : 'text-white'}`}>
                    Bulk ZIP Archive Delivery (No OTP Login)
                  </span>
                  <span className={`text-[10px] ${isIvory ? 'text-[#374151]' : 'text-[#d1d5db]'}`}>
                    Bundled .ZIP archive containing {quantity} .session files + 2FA keys. OTP login is only available for Qty 1.
                  </span>
                </div>
              </div>
            ) : (
              <div className={`p-3 border rounded-xl flex items-center gap-2 text-xs ${isIvory ? 'bg-[#F7F6F2] border-[#E8E6E0] text-[#6B7280]' : 'bg-[#1f1f2a]/60 border-[#262630] text-[#a1a1aa]'}`}>
                <Download className={`w-4 h-4 shrink-0 ${isIvory ? 'text-[#14532D]' : 'text-[#22c55e]'}`} />
                <span>Instant single session file delivery after purchase.</span>
              </div>
            )}

            {/* Wallet Balance & Cost Breakdown */}
            <div className={`p-3 border rounded-xl flex flex-col gap-2 text-xs ${isIvory ? 'bg-[#F7F6F2] border-[#E8E6E0]' : 'bg-[#181820] border-[#262630]'}`}>
              <div className={`flex items-center justify-between ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>
                <span>Your Wallet Balance:</span>
                <span className={`font-mono font-bold ${isIvory ? 'text-[#111827]' : 'text-white'}`}>{formatPrice(user.balance)}</span>
              </div>
              <div className={`flex items-center justify-between ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>
                <span>Total Amount ({quantity} accounts):</span>
                <span className="text-[#ef4444] font-mono font-bold">-{formatPrice(itemForPurchase.priceInr * quantity)}</span>
              </div>
              <div className={`flex items-center justify-between pt-1.5 border-t ${isIvory ? 'border-[#E8E6E0] text-[#6B7280]' : 'border-[#262630] text-[#a1a1aa]'}`}>
                <span>Balance After Purchase:</span>
                <span className={`font-mono font-bold ${isIvory ? 'text-[#15803D]' : 'text-[#22c55e]'}`}>
                  {formatPrice(Math.max(0, user.balance - itemForPurchase.priceInr * quantity))}
                </span>
              </div>
            </div>

            {user.balance < itemForPurchase.priceInr * quantity && (
              <div className={`p-3 border rounded-xl text-xs flex items-center justify-between ${isIvory ? 'bg-red-50 border-red-200 text-red-700' : 'bg-red-950/20 border-red-500/40 text-[#ef4444]'}`}>
                <span className="flex items-center gap-1.5">
                  <AlertTriangle className={`w-3.5 h-3.5 shrink-0 ${isIvory ? 'text-red-600' : 'text-[#ef4444]'}`} />
                  <span>Insufficient balance for this order.</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setItemForPurchase(null);
                    setActiveTab('deposit');
                  }}
                  className={`font-bold underline ml-2 shrink-0 ${isIvory ? 'text-[#14532D]' : 'text-white'}`}
                >
                  Deposit Now
                </button>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Server 2 Session Delivery / Fulfillment Modal */}
      <Modal
        isOpen={!!purchasedServer2Modal?.isOpen}
        onClose={closeServer2Modal}
        title="Sessions Delivered!"
        subtitle={`Order ID: ${purchasedServer2Modal?.orderId || 'S2_000000'}`}
        footer={
          <button
            onClick={closeServer2Modal}
            className={`w-full py-3 rounded-xl border text-xs font-semibold active:scale-95 transition-all ${
              isIvory
                ? 'bg-[#F7F6F2] border-[#E8E6E0] text-[#111827] hover:bg-[#EFECE4]'
                : 'bg-[#1f1f2a] border-[#262630] text-white hover:bg-[#262630]'
            }`}
          >
            Done / Close
          </button>
        }
      >
        {purchasedServer2Modal?.stockItem && (
          <div className="flex flex-col gap-3.5">
            <div className={`p-3 border rounded-xl flex items-center gap-2 text-xs font-semibold ${isIvory ? 'bg-[#ECFDF5] border-[#BBF7D0] text-[#14532D]' : 'bg-[#22c55e]/10 border-[#22c55e]/30 text-[#22c55e]'}`}>
              <CheckCircle2 className={`w-4 h-4 shrink-0 ${isIvory ? 'text-[#14532D]' : 'text-[#22c55e]'}`} />
              <span>
                {purchasedServer2Modal.quantity && purchasedServer2Modal.quantity > 1
                  ? `${purchasedServer2Modal.quantity} sessions bundled and verified!`
                  : 'Session authenticated and ready for download!'}
              </span>
            </div>

            {/* Summary details */}
            <div className={`p-3 border rounded-xl flex items-center justify-between ${isIvory ? 'bg-[#F7F6F2] border-[#E8E6E0]' : 'bg-[#0b0b0e] border-[#262630]'}`}>
              <div className="flex items-center gap-3">
                <span className="text-2xl">{purchasedServer2Modal.stockItem.icon}</span>
                <div className="flex flex-col">
                  <span className={`text-sm font-bold ${isIvory ? 'text-[#111827]' : 'text-white'}`}>
                    {purchasedServer2Modal.stockItem.country} Telegram
                  </span>
                  <span className={`text-[11px] ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>
                    Vintage: {purchasedServer2Modal.stockItem.accountYear} · {purchasedServer2Modal.format === 'session' ? 'Session File (.session)' : 'Account (OTP)'}
                  </span>
                </div>
              </div>
              <span className={`text-xs px-2 py-1 rounded font-bold border ${isIvory ? 'bg-[#ECFDF5] text-[#14532D] border-[#BBF7D0]' : 'bg-[#7c3aed]/20 text-[#8b5cf6] border-[#7c3aed]/30'}`}>
                Qty: {purchasedServer2Modal.quantity || 1}
              </span>
            </div>

            {/* Instant Download Action */}
            {purchasedServer2Modal.downloadUrl ? (
              <button
                onClick={() => {
                  const isBulk = (purchasedServer2Modal.quantity || 1) > 1;
                  downloadApi.triggerDownload(
                    purchasedServer2Modal.downloadUrl!,
                    isBulk
                      ? `accounts_${purchasedServer2Modal.orderId}.zip`
                      : `session_${purchasedServer2Modal.orderId}.session`
                  );
                  addToast('Opening download link...', 'info');
                }}
                className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-extrabold text-xs shadow-md transition-all active:scale-95 cursor-pointer ${
                  isIvory
                    ? 'bg-[#14532D] hover:bg-[#166534] text-white'
                    : 'bg-[#22c55e] hover:bg-[#16a34a] text-black'
                }`}
              >
                <Download className="w-4 h-4" />
                <span>
                  {(purchasedServer2Modal.quantity || 1) > 1
                    ? 'Download Bulk Sessions (.ZIP Archive)'
                    : 'Download .Session File'}
                </span>
              </button>
            ) : (
              <button
                disabled
                className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl border font-bold text-xs cursor-not-allowed select-none transition-all ${
                  isIvory
                    ? 'bg-[#F7F6F2] border-[#E8E6E0] text-[#6B7280]'
                    : 'bg-[#1f1f2a] border-[#262630] text-[#a1a1aa]'
                }`}
              >
                <RefreshCw className={`w-4 h-4 animate-spin ${isIvory ? 'text-[#14532D]' : 'text-[#8b5cf6]'}`} />
                <span>
                  {(purchasedServer2Modal.quantity || 1) > 1
                    ? 'Packaging bulk sessions (.ZIP)...'
                    : purchasedServer2Modal.format === 'account'
                      ? 'Allocating Telegram account...'
                      : 'Preparing secure .session download...'}
                </span>
              </button>
            )}

            {/* How to use instructions */}
            <div className={`p-3 border rounded-xl text-xs ${isIvory ? 'bg-[#F7F6F2] border-[#E8E6E0] text-[#6B7280]' : 'bg-[#181820] border-[#262630] text-[#a1a1aa]'}`}>
              {purchasedServer2Modal.format === 'account' ? (
                <>
                  <span className={`font-semibold block mb-1 ${isIvory ? 'text-[#111827]' : 'text-white'}`}>Next Steps (Login &amp; Security):</span>
                  <ol className="list-decimal list-inside space-y-1 text-[11px]">
                    <li>Enter the allocated number in Telegram (available in <strong className={isIvory ? 'text-[#111827]' : 'text-white'}>Active Numbers</strong>).</li>
                    <li>Tap <strong className={isIvory ? 'text-[#111827]' : 'text-white'}>Get OTP Code</strong> and enter your 2FA password if prompted.</li>
                    <li>Once logged in, tap <strong className={isIvory ? 'text-amber-700' : 'text-amber-300'}>Logout Bot</strong> on your Active Card or History receipt to remove the bot session.</li>
                  </ol>
                </>
              ) : (
                <>
                  <span className={`font-semibold block mb-1 ${isIvory ? 'text-[#111827]' : 'text-white'}`}>How to Use Your Sessions:</span>
                  <ol className="list-decimal list-inside space-y-1 text-[11px]">
                    <li>Download your <strong className={isIvory ? 'text-[#111827]' : 'text-white'}>.session</strong> or <strong className={isIvory ? 'text-[#111827]' : 'text-white'}>.zip</strong> file above.</li>
                    <li>Import the .session file directly into your Telethon, Pyrogram, or Telegram client.</li>
                    <li>You can re-download this session anytime from the <strong className={isIvory ? 'text-[#111827]' : 'text-white'}>History</strong> tab.</li>
                  </ol>
                </>
              )}
            </div>
          </div>
        )}
      </Modal>

      <DateRangePickerModal
        isOpen={isDatePickerOpen}
        onClose={() => setIsDatePickerOpen(false)}
        fromDate={publishedFrom}
        toDate={publishedTo}
        onApply={(from, to) => {
          setPublishedFrom(from);
          setPublishedTo(to);
        }}
        theme={theme === 'offer' ? 'dark' : theme}
        title="Session Publication Date"
        subtitle="Filter by when the session was uploaded for sale"
      />
    </div>
  );
};
