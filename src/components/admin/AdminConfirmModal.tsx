import React, { useEffect, useRef, useState, useCallback } from 'react';
import { AlertTriangle, HelpCircle, X } from 'lucide-react';
import { useAdminBackButton } from './useAdminBackButton';

export type ConfirmModalVariant = 'danger' | 'primary' | 'warning';

export interface ConfirmPromptConfig {
  label: string;
  defaultValue?: string;
  placeholder?: string;
  type?: 'text' | 'number';
  step?: string;
  min?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode'];
  prefix?: string;
  required?: boolean;
  validate?: (value: string) => string | null;
}

export interface AdminConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: ConfirmModalVariant;
  isLoading?: boolean;
  promptConfig?: ConfirmPromptConfig;
  onConfirm: (inputValue?: string) => void | Promise<void>;
  onCancel: () => void;
}

export const AdminConfirmModal: React.FC<AdminConfirmModalProps> = ({
  isOpen,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  isLoading = false,
  promptConfig,
  onConfirm,
  onCancel,
}) => {
  const [inputValue, setInputValue] = useState(promptConfig?.defaultValue ?? '');
  const [validationError, setValidationError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const defaultValue = promptConfig?.defaultValue;
  const hasPrompt = Boolean(promptConfig);

  useAdminBackButton(isOpen, () => {
    if (!isLoading) onCancel();
  });

  // Reset input & validation error only when dialog opens or defaultValue changes
  useEffect(() => {
    if (!isOpen) return;
    setInputValue(defaultValue ?? '');
    setValidationError(null);
  }, [isOpen, defaultValue]);

  // Body scroll lock, Escape handler, and initial focus
  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isLoading) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    const timer = hasPrompt
      ? window.setTimeout(() => inputRef.current?.focus(), 60)
      : undefined;

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [isOpen, hasPrompt, isLoading, onCancel]);

  if (!isOpen) return null;

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (isLoading) return;

    if (promptConfig) {
      const trimmed = inputValue.trim();
      if (promptConfig.required !== false && !trimmed) {
        setValidationError('Please enter a value.');
        return;
      }
      if (promptConfig.validate) {
        const err = promptConfig.validate(trimmed);
        if (err) {
          setValidationError(err);
          return;
        }
      }
      onConfirm(trimmed);
    } else {
      onConfirm();
    }
  };

  const iconBg =
    variant === 'danger'
      ? 'bg-[#ef4444]/15 border-[#ef4444]/30 text-[#ef4444]'
      : variant === 'warning'
      ? 'bg-[#f59e0b]/15 border-[#f59e0b]/30 text-[#f59e0b]'
      : 'bg-[#7c3aed]/15 border-[#7c3aed]/30 text-[#a78bfa]';

  const confirmBtnStyle =
    variant === 'danger'
      ? 'bg-[#ef4444] hover:bg-[#dc2626] text-white border-[#ef4444]/50 shadow-[0_0_16px_rgba(239,68,68,0.25)]'
      : variant === 'warning'
      ? 'bg-[#f59e0b] hover:bg-[#d97706] text-black border-[#f59e0b]/50'
      : 'bg-[#7c3aed] hover:bg-[#6d28d9] text-white border-[#a78bfa]/40 shadow-[0_0_16px_rgba(124,58,237,0.3)]';

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-[#0b0b0e]/80 backdrop-blur-sm animate-in fade-in duration-150"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="admin-confirm-title"
      aria-describedby="admin-confirm-desc"
      onClick={() => {
        if (!isLoading) onCancel();
      }}
    >
      <div
        className="w-full sm:max-w-sm bg-[#181820] border-t sm:border border-[#262630] rounded-t-2xl sm:rounded-2xl p-5 pb-[max(20px,env(safe-area-inset-bottom))] sm:pb-5 shadow-2xl animate-in slide-in-from-bottom-4 sm:zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3">
          <div
            className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${iconBg}`}
          >
            {variant === 'primary' ? (
              <HelpCircle className="w-5 h-5" strokeWidth={1.75} />
            ) : (
              <AlertTriangle className="w-5 h-5" strokeWidth={1.75} />
            )}
          </div>

          <div className="flex-1 min-w-0">
            <h3
              id="admin-confirm-title"
              className="text-sm font-bold text-white leading-snug"
            >
              {title}
            </h3>
            <p
              id="admin-confirm-desc"
              className="text-xs text-[#a1a1aa] mt-1 leading-relaxed whitespace-pre-line"
            >
              {message}
            </p>
          </div>

          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            aria-label="Close dialog"
            className="min-h-[40px] min-w-[40px] -mt-1.5 -mr-1.5 rounded-xl flex items-center justify-center text-[#71717a] hover:text-white hover:bg-[#22222d] transition-colors cursor-pointer disabled:opacity-50"
          >
            <X className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {promptConfig && (
            <div>
              <label className="text-xs font-semibold text-[#a1a1aa] block mb-1.5">
                {promptConfig.label}
              </label>
              <div className="relative flex items-center">
                {promptConfig.prefix && (
                  <span className="absolute left-3 text-sm font-semibold text-[#71717a] pointer-events-none">
                    {promptConfig.prefix}
                  </span>
                )}
                <input
                  ref={inputRef}
                  type={promptConfig.type || 'text'}
                  step={promptConfig.step}
                  min={promptConfig.min}
                  inputMode={promptConfig.inputMode}
                  value={inputValue}
                  onChange={(e) => {
                    setInputValue(e.target.value);
                    if (validationError) setValidationError(null);
                  }}
                  placeholder={promptConfig.placeholder}
                  className={`w-full min-h-[44px] bg-[#121217] border border-[#262630] focus:border-[#7c3aed] rounded-xl ${
                    promptConfig.prefix ? 'pl-8' : 'px-3.5'
                  } pr-3.5 text-base sm:text-sm text-white outline-none transition-colors`}
                />
              </div>
              {validationError && (
                <p className="text-base sm:text-[11px] text-[#ef4444] mt-1.5 font-medium">
                  {validationError}
                </p>
              )}
            </div>
          )}

          <div className="flex flex-col-reverse sm:flex-row gap-2 sm:justify-end">
            <button
              type="button"
              onClick={onCancel}
              disabled={isLoading}
              className="w-full sm:w-auto min-h-[44px] px-4 rounded-xl text-xs font-semibold bg-[#121217] hover:bg-[#22222d] text-[#a1a1aa] hover:text-white border border-[#262630] transition-colors cursor-pointer disabled:opacity-50"
            >
              {cancelLabel}
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className={`w-full sm:w-auto min-h-[44px] px-5 rounded-xl text-xs font-bold border transition-all active:scale-[0.98] cursor-pointer disabled:opacity-50 ${confirmBtnStyle}`}
            >
              {isLoading ? 'Processing...' : confirmLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export interface ConfirmDialogOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: ConfirmModalVariant;
}

export interface PromptDialogOptions extends ConfirmDialogOptions {
  promptConfig: ConfirmPromptConfig;
}

type PendingDialog =
  | {
      kind: 'confirm';
      options: ConfirmDialogOptions;
      resolve: (confirmed: boolean) => void;
    }
  | {
      kind: 'prompt';
      options: PromptDialogOptions;
      resolve: (value: string | null) => void;
    };

export function useAdminConfirmDialog() {
  const [pending, setPending] = useState<PendingDialog | null>(null);

  const confirm = useCallback((options: ConfirmDialogOptions): Promise<boolean> => {
    return new Promise((resolve) => {
      setPending({ kind: 'confirm', options, resolve });
    });
  }, []);

  const prompt = useCallback((options: PromptDialogOptions): Promise<string | null> => {
    return new Promise((resolve) => {
      setPending({ kind: 'prompt', options, resolve });
    });
  }, []);

  const handleConfirm = useCallback((inputValue?: string) => {
    setPending((current) => {
      if (!current) return null;
      if (current.kind === 'confirm') {
        current.resolve(true);
      } else {
        current.resolve(inputValue ?? '');
      }
      return null;
    });
  }, []);

  const handleCancel = useCallback(() => {
    setPending((current) => {
      if (!current) return null;
      if (current.kind === 'confirm') {
        current.resolve(false);
      } else {
        current.resolve(null);
      }
      return null;
    });
  }, []);

  const dialog = pending ? (
    <AdminConfirmModal
      isOpen
      title={pending.options.title}
      message={pending.options.message}
      confirmLabel={pending.options.confirmLabel}
      cancelLabel={pending.options.cancelLabel}
      variant={pending.options.variant}
      promptConfig={pending.kind === 'prompt' ? pending.options.promptConfig : undefined}
      onConfirm={handleConfirm}
      onCancel={handleCancel}
    />
  ) : null;

  return { confirm, prompt, dialog };
}
