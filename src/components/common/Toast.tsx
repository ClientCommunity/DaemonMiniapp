import React from 'react';
import { useApp } from '../../context/AppContext';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast, theme } = useApp();
  const isIvory = theme === 'ivory';

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 w-[92%] max-w-[400px] pointer-events-none">
      {toasts.map((toast) => {
        const isSuccess = toast.type === 'success';
        const isError = toast.type === 'error';
        const isWarning = toast.type === 'warning';

        const cardStyle = isIvory
          ? isSuccess
            ? 'bg-white/95 border-[#BBF7D0] text-[#111827] shadow-[0_10px_28px_-6px_rgba(20,83,45,0.16)]'
            : isError
            ? 'bg-white/95 border-red-200 text-[#111827] shadow-[0_10px_28px_-6px_rgba(185,28,28,0.14)]'
            : isWarning
            ? 'bg-white/95 border-amber-200 text-[#111827] shadow-[0_10px_28px_-6px_rgba(180,83,9,0.14)]'
            : 'bg-white/95 border-[#D8D4C9] text-[#111827] shadow-[0_10px_28px_-6px_rgba(17,24,39,0.12)]'
          : isSuccess
          ? 'bg-[#121217]/95 border-[#22c55e]/40 text-white'
          : isError
          ? 'bg-[#121217]/95 border-[#ef4444]/40 text-white'
          : isWarning
          ? 'bg-[#121217]/95 border-[#f59e0b]/40 text-white'
          : 'bg-[#121217]/95 border-[#7c3aed]/40 text-white';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-2xl border backdrop-blur-xl shadow-xl transition-all duration-300 animate-slide-up ${cardStyle}`}
          >
            <div className="mt-0.5 shrink-0">
              {isSuccess && <CheckCircle2 className={`w-5 h-5 ${isIvory ? 'text-[#15803D]' : 'text-[#22c55e]'}`} />}
              {isError && <AlertCircle className={`w-5 h-5 ${isIvory ? 'text-[#B91C1C]' : 'text-[#ef4444]'}`} />}
              {isWarning && <AlertTriangle className={`w-5 h-5 ${isIvory ? 'text-[#B45309]' : 'text-[#f59e0b]'}`} />}
              {!isSuccess && !isError && !isWarning && <Info className={`w-5 h-5 ${isIvory ? 'text-[#14532D]' : 'text-[#8b5cf6]'}`} />}
            </div>

            <div className="flex-1 min-w-0">
              {toast.title && (
                <div className={`text-xs font-bold tracking-wide uppercase mb-0.5 ${isIvory ? 'text-[#111827]' : 'text-white/90'}`}>
                  {toast.title}
                </div>
              )}
              <div className={`text-xs font-medium leading-relaxed break-words ${isIvory ? 'text-[#374151]' : 'text-[#d1d5db]'}`}>
                {toast.message}
              </div>
            </div>

            <button
              onClick={() => removeToast(toast.id)}
              className={`shrink-0 p-1 transition-colors ${isIvory ? 'text-[#6B7280] hover:text-[#111827]' : 'text-[#a1a1aa] hover:text-white'}`}
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
