import React, { useState, useEffect, useMemo } from 'react';
import { PriceSortFilter, PriceSortOrder } from '../common/PriceSortFilter';
import { PriceRangeFilter, parsePriceRangeInr, matchesPriceRangeInr } from '../common/PriceRangeFilter';
import { useApp } from '../../context/AppContext';
import { downloadApi } from '../../api/endpoints';
import { Server2QualityTier, Server2DeliveryFormat, Server2StockItem } from '../../types';
import { Search, ShoppingBag, Shield, Zap, Package, Plus, Minus, Download, CheckCircle2, Check, RefreshCw, User, FolderArchive, AlertTriangle, X, RotateCcw } from 'lucide-react';
import { Modal } from '../common/Modal';
import { Server1SkeletonList } from '../common/GlassSkeleton';

export const Server2Sessions: React.FC = () => {
  const {
    user,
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
      localStorage.setItem('krish_s2_search', search);
      localStorage.setItem('krish_s2_sort', priceSort);
      localStorage.setItem('krish_s2_qty', String(quantity));
      if (itemForPurchase) {
        localStorage.setItem('krish_s2_modal_item', JSON.stringify(itemForPurchase));
      } else {
        localStorage.removeItem('krish_s2_modal_item');
      }
    } catch {}
  }, [qualityTier, deliveryFormat, selectedYear, search, priceSort, quantity, itemForPurchase]);

  const years: (number | 'all')[] = ['all', 2021, 2022, 2023, 2024, 2025];

  const { minInr, maxInr } = useMemo(
    () => parsePriceRangeInr(minPrice, maxPrice, currency, user.exchangeRateUsdt),
    [minPrice, maxPrice, currency, user.exchangeRateUsdt]
  );

  // Strict real data: live stock from server2Items
  const filtered = useMemo(() => {
    return server2Items.filter((item) => {
      if (item.qualityTier !== qualityTier) return false;
      if (selectedYear !== 'all' && item.accountYear !== selectedYear) return false;
      if (search && !item.country.toLowerCase().includes(search.toLowerCase())) return false;
      if (!matchesPriceRangeInr(item.priceInr, minInr, maxInr)) return false;
      return true;
    });
  }, [server2Items, qualityTier, selectedYear, search, minInr, maxInr]);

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
      const success = purchaseServer2Session(itemForPurchase, quantity, effectiveFormat);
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
      <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#121217] rounded-xl mb-2">
        <button
          onClick={() => setQualityTier('good')}
          className={`flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
            qualityTier === 'good'
              ? 'btn-25d-emerald'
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
              ? 'btn-25d-amber'
              : 'text-[#a1a1aa] hover:text-white'
          }`}
        >
          <Zap className="w-3 h-3 shrink-0" />
          <span className="whitespace-nowrap">Cheap Quality</span>
        </button>
      </div>

      {/* Delivery Format Selector */}
      <div className="flex items-center gap-1.5 mb-2 bg-[#181820] p-1 rounded-xl shadow-sm">
        <span className="text-[9px] font-semibold text-[#71717a] uppercase px-1.5 shrink-0 tracking-wider">Delivery:</span>
        <button
          onClick={() => setDeliveryFormat('account')}
          className={`flex-1 py-1 px-2 rounded-lg text-[10px] font-semibold transition-all cursor-pointer ${
            deliveryFormat === 'account'
              ? 'btn-25d-primary'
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
              ? 'btn-25d-primary'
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
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-2 mb-2">
        <span className="text-[10px] text-[#a1a1aa] uppercase font-bold shrink-0 mr-1">Year:</span>
        {years.map((y) => (
          <button
            key={String(y)}
            onClick={() => setSelectedYear(y)}
            className={`px-3 py-1 rounded-lg text-xs font-bold shrink-0 transition-all cursor-pointer ${
              selectedYear === y
                ? 'btn-25d-primary'
                : 'btn-25d-secondary text-[#a1a1aa] hover:text-white'
            }`}
          >
            {y === 'all' ? 'All Years' : y}
          </button>
        ))}
      </div>

      {/* Country Search & Price Sort Filter */}
      <div className="flex items-center gap-2 mb-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#a1a1aa] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter country (India, Vietnam, etc.)..."
            className="w-full bg-[#181820] rounded-xl pl-10 pr-9 py-2.5 text-xs text-white placeholder-[#a1a1aa] focus:outline-none focus:ring-2 focus:ring-[#7c3aed]/50 transition-all shadow-sm"
          />
          {search && (
            <button
              type="button"
              onClick={handleClearSearch}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[#262632] hover:bg-[#323244] text-[#a1a1aa] hover:text-white flex items-center justify-center transition-colors active:scale-95"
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
            className="flex items-center justify-between p-3.5 rounded-2xl bg-[#181820] border border-[#262630] hover:border-[#7c3aed]/50 transition-all cursor-pointer active:scale-[0.99]"
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl">{item.icon}</span>
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-bold text-white">{item.country}</span>
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#262630] text-[#a1a1aa] font-mono">
                    {item.accountYear}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-[#a1a1aa] mt-0.5">
                  <span>Stock: {item.stockCount}</span>
                  <span>•</span>
                  <span className={item.qualityTier === 'good' ? 'text-[#22c55e]' : 'text-amber-400'}>
                    {item.subtitle}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-end gap-1.5">
              <span className="text-sm font-extrabold text-[#22c55e] font-mono">
                {formatPrice(item.priceInr)}
              </span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleOpenPurchase(item);
                }}
                className="flex items-center gap-1 bg-[#7c3aed] hover:bg-[#6d28d9] text-white text-xs font-semibold px-3 py-1.5 rounded-xl shadow-sm transition-all active:scale-95"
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
          <div className="p-8 text-center bg-[#181820] border border-[#262630] rounded-2xl flex flex-col items-center gap-2 text-[#a1a1aa]">
            <Package className="w-8 h-8 text-[#8b5cf6]/50 mb-1" />
            <span className="text-sm font-bold text-white">No Server 2 accounts in stock</span>
            <span className="text-xs">Stock is uploaded periodically by administrators. Check back soon.</span>
          </div>
        ) : sorted.length === 0 ? (
          <div className="p-8 text-center bg-[#181820] border border-[#262630] rounded-2xl text-xs text-[#a1a1aa] flex flex-col items-center gap-2.5">
            <span>No accounts match current filters.</span>
            {(search || selectedYear !== 'all' || priceSort !== 'default') && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="px-3.5 py-1.5 rounded-xl bg-[#262632] hover:bg-[#323244] text-xs font-bold text-white transition-all active:scale-95 flex items-center gap-1.5"
              >
                <RotateCcw className="w-3 h-3 text-[#a78bfa]" />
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
                className="py-3.5 rounded-xl bg-[#1f1f2a] border border-[#262630] text-xs font-bold text-[#a1a1aa] hover:text-white active:scale-95 transition-all disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmPurchase}
                disabled={isPurchasing || user.balance < itemForPurchase.priceInr * quantity}
                className="py-3.5 rounded-xl bg-gradient-to-r from-[#22c55e] to-[#16a34a] hover:from-[#16a34a] hover:to-[#15803d] text-black font-extrabold text-xs shadow-green-glow active:scale-95 transition-all flex items-center justify-center gap-1.5 disabled:opacity-40 disabled:grayscale"
              >
                {isPurchasing ? (
                  <span className="flex items-center gap-1.5 text-black">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Allocating Session...</span>
                  </span>
                ) : (
                  <>
                    <Check className="w-4 h-4 text-black stroke-[3]" />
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
            <div className="p-3.5 bg-[#0b0b0e] border border-[#262630] rounded-2xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{itemForPurchase.icon}</span>
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-white">
                    {itemForPurchase.country} Telegram
                  </span>
                  <span className="text-[11px] text-[#a1a1aa] flex items-center gap-1">
                    <span>Tier:</span>
                    <span className="font-semibold text-white flex items-center gap-1">
                      <span className={`w-1.5 h-1.5 rounded-full ${itemForPurchase.qualityTier === 'good' ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                      {itemForPurchase.qualityTier === 'good' ? 'Good Quality' : 'Cheap Quality'}
                    </span>
                  </span>
                </div>
              </div>
              <div className="text-base font-mono font-extrabold text-[#22c55e]">
                {formatPrice(itemForPurchase.priceInr)} / unit
              </div>
            </div>

            {/* Quantity Stepper (Especially for bulk sessions) */}
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#181820] border border-[#262630]">
              <div className="flex flex-col">
                <span className="text-xs font-bold text-white">Order Quantity</span>
                <span className="text-[10px] text-[#a1a1aa]">Select number of accounts</span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-8 h-8 rounded-lg bg-[#1f1f2a] border border-[#262630] flex items-center justify-center text-white hover:bg-[#262630] active:scale-95"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="text-sm font-mono font-bold text-white w-6 text-center">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(itemForPurchase.stockCount, q + 1))}
                  className="w-8 h-8 rounded-lg bg-[#1f1f2a] border border-[#262630] flex items-center justify-center text-white hover:bg-[#262630] active:scale-95"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Bulk ZIP package badge */}
            {quantity > 1 ? (
              <div className="p-3 bg-[#7c3aed]/15 border border-[#7c3aed]/40 rounded-xl flex items-center gap-2.5">
                <Package className="w-5 h-5 text-[#8b5cf6] shrink-0" />
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-white">
                    Bulk ZIP Archive Delivery (No OTP Login)
                  </span>
                  <span className="text-[10px] text-[#d1d5db]">
                    Bundled .ZIP archive containing {quantity} .session files + 2FA keys. OTP login is only available for Qty 1.
                  </span>
                </div>
              </div>
            ) : (
              <div className="p-3 bg-[#1f1f2a]/60 border border-[#262630] rounded-xl flex items-center gap-2 text-xs text-[#a1a1aa]">
                <Download className="w-4 h-4 text-[#22c55e] shrink-0" />
                <span>Instant single session file delivery after purchase.</span>
              </div>
            )}

            {/* Wallet Balance & Cost Breakdown */}
            <div className="p-3 bg-[#181820] border border-[#262630] rounded-xl flex flex-col gap-2 text-xs">
              <div className="flex items-center justify-between text-[#a1a1aa]">
                <span>Your Wallet Balance:</span>
                <span className="text-white font-mono font-bold">{formatPrice(user.balance)}</span>
              </div>
              <div className="flex items-center justify-between text-[#a1a1aa]">
                <span>Total Amount ({quantity} accounts):</span>
                <span className="text-[#ef4444] font-mono font-bold">-{formatPrice(itemForPurchase.priceInr * quantity)}</span>
              </div>
              <div className="flex items-center justify-between pt-1.5 border-t border-[#262630] text-[#a1a1aa]">
                <span>Balance After Purchase:</span>
                <span className="text-[#22c55e] font-mono font-bold">
                  {formatPrice(Math.max(0, user.balance - itemForPurchase.priceInr * quantity))}
                </span>
              </div>
            </div>

            {user.balance < itemForPurchase.priceInr * quantity && (
              <div className="p-3 bg-red-950/20 border border-red-500/40 rounded-xl text-xs text-[#ef4444] flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-[#ef4444] shrink-0" />
                  <span>Insufficient balance for this order.</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setItemForPurchase(null);
                    setActiveTab('deposit');
                  }}
                  className="font-bold underline text-white ml-2 shrink-0"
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
            className="w-full py-3 rounded-xl bg-[#1f1f2a] border border-[#262630] text-xs font-semibold text-white hover:bg-[#262630] active:scale-95 transition-all"
          >
            Done / Close
          </button>
        }
      >
        {purchasedServer2Modal?.stockItem && (
          <div className="flex flex-col gap-3.5">
            <div className="p-3 bg-[#22c55e]/10 border border-[#22c55e]/30 rounded-xl flex items-center gap-2 text-xs text-[#22c55e] font-semibold">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-[#22c55e]" />
              <span>
                {purchasedServer2Modal.quantity && purchasedServer2Modal.quantity > 1
                  ? `${purchasedServer2Modal.quantity} sessions bundled and verified!`
                  : 'Session authenticated and ready for download!'}
              </span>
            </div>

            {/* Summary details */}
            <div className="p-3 bg-[#0b0b0e] border border-[#262630] rounded-xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{purchasedServer2Modal.stockItem.icon}</span>
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-white">
                    {purchasedServer2Modal.stockItem.country} Telegram
                  </span>
                  <span className="text-[11px] text-[#a1a1aa]">
                    Vintage: {purchasedServer2Modal.stockItem.accountYear} · {purchasedServer2Modal.format === 'session' ? 'Session File (.session)' : 'Account (OTP)'}
                  </span>
                </div>
              </div>
              <span className="text-xs px-2 py-1 rounded bg-[#7c3aed]/20 text-[#8b5cf6] font-bold border border-[#7c3aed]/30">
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
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-[#22c55e] hover:bg-[#16a34a] text-black font-extrabold text-xs shadow-md transition-all active:scale-95 cursor-pointer"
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
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-[#1f1f2a] border border-[#262630] text-[#a1a1aa] font-bold text-xs cursor-not-allowed select-none transition-all"
              >
                <RefreshCw className="w-4 h-4 text-[#8b5cf6] animate-spin" />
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
            <div className="p-3 bg-[#181820] border border-[#262630] rounded-xl text-xs text-[#a1a1aa]">
              {purchasedServer2Modal.format === 'account' ? (
                <>
                  <span className="font-semibold text-white block mb-1">Next Steps (Login &amp; Security):</span>
                  <ol className="list-decimal list-inside space-y-1 text-[11px]">
                    <li>Enter the allocated number in Telegram (available in <strong className="text-white">Active Numbers</strong>).</li>
                    <li>Tap <strong className="text-white">Get OTP Code</strong> and enter your 2FA password if prompted.</li>
                    <li>Once logged in, tap <strong className="text-amber-300">Logout Bot</strong> on your Active Card or History receipt to remove the bot session.</li>
                  </ol>
                </>
              ) : (
                <>
                  <span className="font-semibold text-white block mb-1">How to Use Your Sessions:</span>
                  <ol className="list-decimal list-inside space-y-1 text-[11px]">
                    <li>Download your <strong className="text-white">.session</strong> or <strong className="text-white">.zip</strong> file above.</li>
                    <li>Import the .session file directly into your Telethon, Pyrogram, or Telegram client.</li>
                    <li>You can re-download this session anytime from the <strong className="text-white">History</strong> tab.</li>
                  </ol>
                </>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
