import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

let openModalCount = 0;

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  footer,
  children
}) => {
  const { theme } = useApp();
  const isIvory = theme === 'ivory';

  useEffect(() => {
    if (!isOpen) return;
    openModalCount += 1;
    document.body.style.overflow = 'hidden';
    return () => {
      openModalCount = Math.max(0, openModalCount - 1);
      if (openModalCount === 0) {
        document.body.style.overflow = '';
      }
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const modalContent = (
    <div
      data-gift-overlay={theme === 'offer' ? 'true' : undefined}
      className={`fixed inset-0 z-[9999] flex items-end sm:items-center justify-center animate-fade-in ${
        isIvory ? 'bg-black/40 backdrop-blur-sm' : 'bg-black/85 backdrop-blur-md'
      }`}
    >
      {/* Background click to dismiss */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Sheet Content */}
      <div
        className={`relative w-full max-w-[430px] sm:max-w-md md:max-w-lg rounded-t-3xl sm:rounded-3xl z-10 max-h-[90vh] flex flex-col animate-slide-up overflow-hidden ${
          isIvory
            ? 'bg-[#FFFFFF] border-t sm:border border-[#E8E6E0] shadow-xl'
            : theme === 'offer'
            ? 'bg-[#26111E] border-t sm:border border-[#4A1F38] shadow-2xl'
            : 'bg-[#15151c] border-t sm:border border-[#262630] shadow-2xl'
        }`}
      >
        {/* Header */}
        <div className="p-4 pb-2 shrink-0">
          {/* Drag handle */}
          <div
            className={`w-12 h-1 rounded-full mx-auto mb-3 sm:hidden ${
              isIvory ? 'bg-[#E8E6E0]' : 'bg-[#262630]'
            }`}
          />

          <div className="flex items-start justify-between gap-3">
            <div>
              {title && (
                <h3 className={`font-bold text-base ${isIvory ? 'text-[#111827]' : 'text-white'}`}>
                  {title}
                </h3>
              )}
              {subtitle && (
                <p className={`text-xs mt-0.5 ${isIvory ? 'text-[#6B7280]' : 'text-[#a1a1aa]'}`}>
                  {subtitle}
                </p>
              )}
            </div>
            <button
              onClick={onClose}
              className={`p-1.5 rounded-full transition-colors ${
                isIvory
                  ? 'bg-[#F7F6F2] border border-[#E8E6E0] text-[#6B7280] hover:text-[#111827] hover:bg-[#EFECE4]'
                  : 'bg-[#1f1f2a] text-[#a1a1aa] hover:text-white'
              }`}
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="px-4 pb-4 overflow-y-auto flex-1 no-scrollbar">{children}</div>

        {/* Sticky Fixed Footer */}
        {footer && (
          <div
            className={`p-4 pb-8 sm:pb-4 shrink-0 ${
              isIvory
                ? 'bg-[#FFFFFF] border-t border-[#E8E6E0]'
                : theme === 'offer'
                ? 'bg-[#26111E] border-t border-[#4A1F38]'
                : 'bg-[#15151c] border-t border-[#262630]'
            }`}
          >
            {footer}
          </div>
        )}
      </div>
    </div>
  );

  return typeof document !== 'undefined'
    ? createPortal(modalContent, document.body)
    : modalContent;
};
