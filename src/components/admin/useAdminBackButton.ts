import { useEffect, useRef } from 'react';

interface TelegramBackButton {
  show: () => void;
  hide: () => void;
  onClick: (cb: () => void) => void;
  offClick: (cb: () => void) => void;
}

function getTelegramBackButton(): TelegramBackButton | null {
  try {
    const tg = (
      window as unknown as {
        Telegram?: { WebApp?: { BackButton?: TelegramBackButton } };
      }
    )?.Telegram;
    const bb = tg?.WebApp?.BackButton;
    if (bb && typeof bb.show === 'function' && typeof bb.hide === 'function') {
      return bb;
    }
  } catch {
    // Ignore outside Telegram WebApp
  }
  return null;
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
