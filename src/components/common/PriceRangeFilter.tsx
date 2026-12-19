import React from 'react';
import { X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CurrencyPreference } from '../../types';

interface PriceRangeFilterProps {
  minPrice: string;
  maxPrice: string;
  onMinChange: (val: string) => void;
  onMaxChange: (val: string) => void;
  onClear?: () => void;
  className?: string;
}

/**
 * Parse user-entered min/max price strings (in active display currency)
 * into INR bounds for uniform frontend & backend filtering.
 */
export function parsePriceRangeInr(
  minStr: string,
  maxStr: string,
  currency: CurrencyPreference,
  exchangeRateUsdt: number
): { minInr: number | null; maxInr: number | null } {
  const rate = currency === 'USDT' ? exchangeRateUsdt || 94.0 : 1;

  const parseBound = (raw: string): number | null => {
    const trimmed = raw.trim();
    if (!trimmed) return null;
    const num = Number(trimmed);
    if (!Number.isFinite(num) || num < 0) return null;
    return Math.round(num * rate * 10000) / 10000;
  };

  return {
    minInr: parseBound(minStr),
    maxInr: parseBound(maxStr),
  };
}

/**
 * Check whether an item's INR price falls within optional INR bounds.
 */
export function matchesPriceRangeInr(
  priceInr: number,
  minInr: number | null,
  maxInr: number | null
): boolean {
  if (minInr !== null && priceInr < minInr) return false;
  if (maxInr !== null && priceInr > maxInr) return false;
  return true;
}

/**
 * Compact dual-pill "Price from" / "up to" filter control.
 * Automatically adapts its currency symbol (₹ / $) to the user's active currency.
 */
export const PriceRangeFilter: React.FC<PriceRangeFilterProps> = ({
  minPrice,
  maxPrice,
  onMinChange,
  onMaxChange,
  onClear,
  className = '',
}) => {
  const { currency, theme } = useApp();
  const isLight = theme === 'light';
  const symbol = currency === 'USDT' ? '$' : '₹';
  const hasValue = minPrice.trim() !== '' || maxPrice.trim() !== '';

  const pillBase = isLight
    ? 'bg-white border border-slate-200 focus-within:border-[#7c3aed] focus-within:ring-2 focus-within:ring-[#7c3aed]/20 shadow-sm'
    : 'bg-[#181820] border border-white/[0.06] hover:bg-[#1f1f2a] focus-within:border-[#7c3aed]/60 focus-within:ring-2 focus-within:ring-[#7c3aed]/30 shadow-sm';

  const inputText = isLight
    ? 'text-slate-900 placeholder-slate-400'
    : 'text-white placeholder-[#71717a]';

  const symbolText = isLight ? 'text-slate-400' : 'text-[#71717a]';

  const handleClear = () => {
    if (onClear) {
      onClear();
    } else {
      onMinChange('');
      onMaxChange('');
    }
  };

  return (
    <div className={`flex items-center gap-1.5 ${className}`}>
      <div className={`relative flex-1 flex items-center rounded-xl px-3 py-2 transition-all ${pillBase}`}>
        <input
          type="number"
          inputMode="decimal"
          min="0"
          step="any"
          value={minPrice}
          onChange={(e) => onMinChange(e.target.value)}
          placeholder="Price from"
          aria-label="Minimum price"
          className={`w-full bg-transparent text-xs font-medium focus:outline-none pr-4 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none ${inputText}`}
        />
        <span className={`text-xs font-semibold shrink-0 select-none pointer-events-none ${symbolText}`}>
          {symbol}
        </span>
      </div>

      <div className={`relative flex-1 flex items-center rounded-xl px-3 py-2 transition-all ${pillBase}`}>
        <input
          type="number"
          inputMode="decimal"
          min="0"
          step="any"
          value={maxPrice}
          onChange={(e) => onMaxChange(e.target.value)}
          placeholder="up to"
          aria-label="Maximum price"
          className={`w-full bg-transparent text-xs font-medium focus:outline-none pr-4 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none ${inputText}`}
        />
        <span className={`text-xs font-semibold shrink-0 select-none pointer-events-none ${symbolText}`}>
          {symbol}
        </span>
      </div>

      {hasValue && (
        <button
          type="button"
          onClick={handleClear}
          title="Clear price range"
          aria-label="Clear price range"
          className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
            isLight
              ? 'bg-slate-100 hover:bg-slate-200 text-slate-600'
              : 'bg-[#262632] hover:bg-[#323244] text-[#a1a1aa] hover:text-white'
          }`}
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};

export default PriceRangeFilter;
