import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { initAutoUpdate } from './version';
import { playClickSound, unlockAudio } from './utils/soundAlerts';
import './index.css';

// Initialize auto-update and cache buster
initAutoUpdate();

// Global crisp mouse-click sound for buttons, cards, and interactive controls (also unlocks Web Audio on first tap)
if (typeof document !== 'undefined') {
  document.addEventListener(
    'click',
    (event) => {
      const target = event.target as HTMLElement | null;
      const interactive = target?.closest?.(
        'button, [role="button"], a[href], summary, select, input[type="checkbox"], input[type="radio"], .cursor-pointer'
      ) as HTMLElement | null;
      if (!interactive) return;
      if ((interactive as HTMLButtonElement).disabled || interactive.getAttribute('aria-disabled') === 'true') {
        return;
      }
      unlockAudio();
      playClickSound();
    },
    { passive: true, capture: true }
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);
