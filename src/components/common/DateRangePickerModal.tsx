import React, { useState, useEffect, useMemo } from 'react';
import { Calendar, ChevronLeft, ChevronRight, RotateCcw, Check } from 'lucide-react';
import { Modal } from './Modal';

interface DateRangePickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  fromDate: string; // 'any' or 'YYYY-MM-DD'
  toDate: string;   // 'any' or 'YYYY-MM-DD'
  onApply: (from: string, to: string) => void;
  theme: 'dark' | 'light' | 'ivory' | 'offer';
  title?: string;
  subtitle?: string;
}

function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function addDays(d: Date, delta: number): Date {
  const copy = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  copy.setDate(copy.getDate() + delta);
  return copy;
}

function formatShortDate(iso: string): string {
  if (!iso || iso === 'any') return 'Any';
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function formatCompactDate(iso: string): string {
  if (!iso || iso === 'any') return 'Any';
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatDateRangeLabel(fromDate?: string, toDate?: string): string {
  const pf = (fromDate || 'any').trim();
  const pt = (toDate || 'any').trim();
  if ((!pf || pf === 'any') && (!pt || pt === 'any')) {
    return 'All the time';
  }
  const now = new Date();
  const todayIso = toIsoDate(now);
  const yesterdayIso = toIsoDate(addDays(now, -1));
  const sevenDaysAgoIso = toIsoDate(addDays(now, -6));

  if (pf === todayIso && pt === todayIso) return 'Today';
  if (pf === yesterdayIso && pt === yesterdayIso) return 'Yesterday';
  if (pf === sevenDaysAgoIso && pt === todayIso) return 'Last 7 days';
  if (pf !== 'any' && pt !== 'any') {
    if (pf === pt) return formatCompactDate(pf);
    return `${formatCompactDate(pf)} – ${formatCompactDate(pt)}`;
  }
  if (pf !== 'any') return `From ${formatCompactDate(pf)}`;
  return `Up to ${formatCompactDate(pt)}`;
}

const WEEKDAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

export const DateRangePickerModal: React.FC<DateRangePickerModalProps> = ({
  isOpen,
  onClose,
  fromDate,
  toDate,
  onApply,
  theme,
  title = 'Publication Date',
  subtitle = 'Filter by when the account was put up for sale',
}) => {
  const isIvory = theme === 'ivory';
  const today = useMemo(() => new Date(), []);
  const todayIso = useMemo(() => toIsoDate(today), [today]);
  const yesterdayIso = useMemo(() => toIsoDate(addDays(today, -1)), [today]);
  const sevenDaysAgoIso = useMemo(() => toIsoDate(addDays(today, -6)), [today]);

  const [draftFrom, setDraftFrom] = useState<string>(fromDate || 'any');
  const [draftTo, setDraftTo] = useState<string>(toDate || 'any');
  const [pickingEnd, setPickingEnd] = useState<boolean>(false);
  const [viewYear, setViewYear] = useState<number>(today.getFullYear());
  const [viewMonth, setViewMonth] = useState<number>(today.getMonth());

  useEffect(() => {
    if (!isOpen) return;
    const initFrom = fromDate && fromDate !== 'any' ? fromDate : 'any';
    const initTo = toDate && toDate !== 'any' ? toDate : 'any';
    setDraftFrom(initFrom);
    setDraftTo(initTo);
    setPickingEnd(false);

    const anchor = initTo !== 'any' ? initTo : initFrom !== 'any' ? initFrom : todayIso;
    const [ay, am] = anchor.split('-').map(Number);
    if (ay && am) {
      setViewYear(ay);
      setViewMonth(am - 1);
    } else {
      setViewYear(today.getFullYear());
      setViewMonth(today.getMonth());
    }
  }, [isOpen, fromDate, toDate, todayIso, today]);

  const monthLabel = useMemo(() => {
    return new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    });
  }, [viewYear, viewMonth]);

  const isAtCurrentMonth =
    viewYear > today.getFullYear() ||
    (viewYear === today.getFullYear() && viewMonth >= today.getMonth());

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (isAtCurrentMonth) return;
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const calendarCells = useMemo(() => {
    const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: (string | null)[] = [];
    for (let i = 0; i < firstDayOfWeek; i++) {
      cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const m = String(viewMonth + 1).padStart(2, '0');
      const d = String(day).padStart(2, '0');
      cells.push(`${viewYear}-${m}-${d}`);
    }
    return cells;
  }, [viewYear, viewMonth]);

  const handleDayClick = (iso: string) => {
    if (iso > todayIso) return;
    if (!pickingEnd || draftFrom === 'any') {
      setDraftFrom(iso);
      setDraftTo(iso);
      setPickingEnd(true);
    } else {
      if (iso < draftFrom) {
        setDraftTo(draftFrom);
        setDraftFrom(iso);
      } else {
        setDraftTo(iso);
      }
      setPickingEnd(false);
    }
  };

  const applyPreset = (pf: string, pt: string) => {
    setDraftFrom(pf);
    setDraftTo(pt);
    setPickingEnd(false);
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth());
  };

  const activePreset = useMemo(() => {
    if (draftFrom === 'any' && draftTo === 'any') return 'all';
    if (draftFrom === todayIso && draftTo === todayIso) return 'today';
    if (draftFrom === yesterdayIso && draftTo === yesterdayIso) return 'yesterday';
    if (draftFrom === sevenDaysAgoIso && draftTo === todayIso) return '7d';
    return 'custom';
  }, [draftFrom, draftTo, todayIso, yesterdayIso, sevenDaysAgoIso]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      subtitle={subtitle}
      footer={
        <div className="grid grid-cols-2 gap-3 w-full">
          <button
            type="button"
            onClick={() => applyPreset('any', 'any')}
            className={`py-3 rounded-xl border text-xs font-bold active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              isIvory
                ? 'bg-[#F7F6F2] border-[#E8E6E0] text-[#374151] hover:bg-[#EFECE4]'
                : 'bg-[#1f1f2a] border-[#262630] text-[#a1a1aa] hover:text-white'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onApply(draftFrom, draftTo);
              onClose();
            }}
            className={`py-3 rounded-xl font-extrabold text-xs active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              isIvory
                ? 'bg-[#14532D] hover:bg-[#166534] text-white shadow-sm'
                : theme === 'offer'
                ? 'bg-[#F59E0B] hover:bg-[#FBBF24] text-[#1A0B14] shadow-sm'
                : 'bg-gradient-to-r from-[#7c3aed] to-[#6d28d9] hover:from-[#6d28d9] hover:to-[#5b21b6] text-white shadow-violet-glow-sm'
            }`}
          >
            <Check className="w-4 h-4 stroke-[3]" />
            <span>Apply</span>
          </button>
        </div>
      }
    >
      <div className="flex flex-col gap-3 pt-1">
        {/* FROM / TO Summary */}
        <div className="grid grid-cols-2 gap-2">
          <div
            className={`p-2.5 rounded-xl border flex flex-col ${
              isIvory ? 'bg-[#F7F6F2] border-[#E8E6E0]' : 'bg-[#121217] border-[#262630]'
            }`}
          >
            <span className={`text-[9px] font-bold uppercase tracking-wider ${isIvory ? 'text-[#6B7280]' : 'text-[#71717a]'}`}>
              From
            </span>
            <span className={`text-xs font-bold mt-0.5 flex items-center gap-1 ${isIvory ? 'text-[#111827]' : 'text-white'}`}>
              <Calendar className={`w-3 h-3 shrink-0 ${isIvory ? 'text-[#14532D]' : 'text-[#a78bfa]'}`} />
              <span>{formatShortDate(draftFrom)}</span>
            </span>
          </div>
          <div
            className={`p-2.5 rounded-xl border flex flex-col ${
              isIvory ? 'bg-[#F7F6F2] border-[#E8E6E0]' : 'bg-[#121217] border-[#262630]'
            }`}
          >
            <span className={`text-[9px] font-bold uppercase tracking-wider ${isIvory ? 'text-[#6B7280]' : 'text-[#71717a]'}`}>
              To
            </span>
            <span className={`text-xs font-bold mt-0.5 flex items-center gap-1 ${isIvory ? 'text-[#111827]' : 'text-white'}`}>
              <Calendar className={`w-3 h-3 shrink-0 ${isIvory ? 'text-[#14532D]' : 'text-[#a78bfa]'}`} />
              <span>{formatShortDate(draftTo)}</span>
            </span>
          </div>
        </div>

        {/* Quick Presets */}
        <div className="grid grid-cols-4 gap-1.5">
          {[
            { id: 'all', label: 'All time', onClick: () => applyPreset('any', 'any') },
            { id: 'today', label: 'Today', onClick: () => applyPreset(todayIso, todayIso) },
            { id: 'yesterday', label: 'Yesterday', onClick: () => applyPreset(yesterdayIso, yesterdayIso) },
            { id: '7d', label: 'Last 7d', onClick: () => applyPreset(sevenDaysAgoIso, todayIso) },
          ].map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={preset.onClick}
              className={`py-1.5 px-1.5 rounded-xl border text-[11px] font-bold transition-all cursor-pointer ${
                activePreset === preset.id
                  ? isIvory
                    ? 'bg-[#ECFDF5] border-[#14532D] text-[#14532D]'
                    : theme === 'offer'
                    ? 'bg-[#F59E0B]/20 border-[#F59E0B] text-[#FBBF24]'
                    : 'bg-[#7c3aed]/25 border-[#8b5cf6] text-white shadow-violet-glow-sm'
                  : isIvory
                  ? 'bg-[#FFFFFF] border-[#E8E6E0] text-[#6B7280] hover:text-[#111827]'
                  : theme === 'offer'
                  ? 'bg-[#331628] border-[#4A1F38] text-[#D6B4C8] hover:text-[#FFF7ED]'
                  : 'bg-[#181820] border-[#262630] text-[#a1a1aa] hover:text-white'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* Month Calendar Grid */}
        <div
          className={`p-3 rounded-2xl border ${
            isIvory ? 'bg-[#FFFFFF] border-[#E8E6E0]' : 'bg-[#121217] border-[#262630]'
          }`}
        >
          <div className="flex items-center justify-between mb-2.5">
            <button
              type="button"
              onClick={handlePrevMonth}
              className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                isIvory
                  ? 'bg-[#F7F6F2] border-[#E8E6E0] text-[#374151] hover:bg-[#EFECE4]'
                  : 'bg-[#181820] border-[#262630] text-[#a1a1aa] hover:text-white'
              }`}
              aria-label="Previous month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className={`text-xs font-extrabold ${isIvory ? 'text-[#111827]' : 'text-white'}`}>
              {monthLabel}
            </span>
            <button
              type="button"
              onClick={handleNextMonth}
              disabled={isAtCurrentMonth}
              className={`p-1.5 rounded-lg border transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                isIvory
                  ? 'bg-[#F7F6F2] border-[#E8E6E0] text-[#374151] hover:bg-[#EFECE4]'
                  : 'bg-[#181820] border-[#262630] text-[#a1a1aa] hover:text-white'
              }`}
              aria-label="Next month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 mb-1">
            {WEEKDAYS.map((w) => (
              <div
                key={w}
                className={`text-center text-[9px] font-bold py-1 ${
                  isIvory ? 'text-[#9CA3AF]' : 'text-[#71717a]'
                }`}
              >
                {w}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {calendarCells.map((iso, idx) => {
              if (!iso) return <div key={`empty-${idx}`} className="h-8" />;
              const dayNum = Number(iso.split('-')[2]);
              const isFuture = iso > todayIso;
              const isStart = draftFrom !== 'any' && iso === draftFrom;
              const isEnd = draftTo !== 'any' && iso === draftTo;
              const isInRange =
                draftFrom !== 'any' &&
                draftTo !== 'any' &&
                iso > draftFrom &&
                iso < draftTo;

              let btnClass = isIvory
                ? 'text-[#374151] hover:bg-[#F7F6F2]'
                : theme === 'offer'
                ? 'text-[#FFF7ED] hover:bg-[#421D32]'
                : 'text-[#d4d4d8] hover:bg-[#1f1f2a]';

              if (isStart || isEnd) {
                btnClass = isIvory
                  ? 'bg-[#14532D] text-white font-extrabold shadow-sm'
                  : theme === 'offer'
                  ? 'bg-[#F59E0B] text-[#1A0B14] font-extrabold shadow-sm'
                  : 'bg-[#7c3aed] text-white font-extrabold shadow-sm';
              } else if (isInRange) {
                btnClass = isIvory
                  ? 'bg-[#ECFDF5] text-[#14532D] font-bold'
                  : theme === 'offer'
                  ? 'bg-[#F59E0B]/20 text-[#FBBF24] font-bold'
                  : 'bg-[#7c3aed]/25 text-white font-bold';
              }

              return (
                <button
                  key={iso}
                  type="button"
                  disabled={isFuture}
                  onClick={() => handleDayClick(iso)}
                  className={`h-8 rounded-lg text-xs font-medium flex items-center justify-center transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed ${btnClass}`}
                >
                  {dayNum}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </Modal>
  );
};
