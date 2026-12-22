import { useEffect, useRef } from 'react';

interface TelegramBackButton {
  show: () => void;
  hide: () => void;
  onClick: (cb: () => void) => void;
  offClick: (cb: () => void) => void;
}

interface TelegramHapticFeedback {
  impactOccurred?: (style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft') => void;
  notificationOccurred?: (type: 'error' | 'success' | 'warning') => void;
  selectionChanged?: () => void;
}

function getTelegramWebApp(): {
  BackButton?: TelegramBackButton;
  HapticFeedback?: TelegramHapticFeedback;
} | null {
  try {
    const tg = (
      window as unknown as {
        Telegram?: {
          WebApp?: {
            BackButton?: TelegramBackButton;
            HapticFeedback?: TelegramHapticFeedback;
          };
        };
      }
    )?.Telegram;
    return tg?.WebApp ?? null;
  } catch {
    return null;
  }
}

function getTelegramBackButton(): TelegramBackButton | null {
  const bb = getTelegramWebApp()?.BackButton;
  if (bb && typeof bb.show === 'function' && typeof bb.hide === 'function') {
    return bb;
  }
  return null;
}

/**
 * Fires a native Telegram Mini App haptic cue when available (no-op on web).
 */
export function triggerAdminHaptic(
  kind: 'light' | 'medium' | 'success' | 'error' | 'warning'
): void {
  try {
    const hf = getTelegramWebApp()?.HapticFeedback;
    if (!hf) return;
    if (kind === 'light' || kind === 'medium') {
      hf.impactOccurred?.(kind);
    } else {
      hf.notificationOccurred?.(kind);
    }
  } catch {
    // Ignore outside Telegram WebApp
  }
}

type BackEntry = { id: symbol; onBack: () => void };
const backStack: BackEntry[] = [];
let listenerAttached = false;

const dispatchTopBack = () => {
  const top = backStack[backStack.length - 1];
  if (top) {
    top.onBack();
  }
};

function syncTelegramBackButton() {
  const bb = getTelegramBackButton();
  if (!bb) return;

  if (backStack.length > 0) {
    if (!listenerAttached && typeof bb.onClick === 'function') {
      bb.onClick(dispatchTopBack);
      listenerAttached = true;
    }
    bb.show();
  } else {
    if (listenerAttached && typeof bb.offClick === 'function') {
      bb.offClick(dispatchTopBack);
      listenerAttached = false;
    }
    bb.hide();
  }
}

/**
 * Registers a LIFO handler with Telegram Mini App's native BackButton.
 * Only the top-most active overlay/view closes when Back is pressed.
 */
export function useAdminBackButton(active: boolean, onBack: () => void): void {
  const onBackRef = useRef(onBack);
  onBackRef.current = onBack;

  useEffect(() => {
    if (!active) return;

    const entry: BackEntry = {
      id: Symbol('admin-back'),
      onBack: () => onBackRef.current(),
    };
    backStack.push(entry);
    syncTelegramBackButton();

    return () => {
      const idx = backStack.findIndex((item) => item.id === entry.id);
      if (idx !== -1) {
        backStack.splice(idx, 1);
      }
      syncTelegramBackButton();
    };
  }, [active]);
}

/**
 * Reusable modal overlay hygiene: Telegram BackButton, Escape-to-close, and body scroll lock.
 */
export function useAdminOverlayBehavior(
  active: boolean,
  onClose: () => void,
  disabled = false
): void {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const disabledRef = useRef(disabled);
  disabledRef.current = disabled;

  useAdminBackButton(active, () => {
    if (!disabledRef.current) onCloseRef.current();
  });

  useEffect(() => {
    if (!active) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !disabledRef.current) {
        onCloseRef.current();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [active]);
}
