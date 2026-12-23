import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  LayoutDashboard,
  ShoppingBag,
  Wallet,
  Clock,
  User,
} from 'lucide-react';
import { ProfileDropdownCard } from './ProfileDropdownCard';
import { useWebsiteNotifications } from '../../context/WebsiteNotificationsContext';

const NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: LayoutDashboard },
  { id: 'store', label: 'Store', icon: ShoppingBag },
  { id: 'deposit', label: 'Deposit', icon: Wallet },
  { id: 'history', label: 'History', icon: Clock },
  { id: 'profile', label: 'Profile', icon: User },
] as const;

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function measureTab(trackEl: HTMLElement, tabEl: HTMLElement) {
  const trackRect = trackEl.getBoundingClientRect();
  const btnRect = tabEl.getBoundingClientRect();
  const left = btnRect.left - trackRect.left;
  const width = btnRect.width;
  const right = trackRect.right - btnRect.right;
  return { left, right, width, centerX: left + width / 2 };
}

export const BottomNav: React.FC = () => {
  const { activeTab, setActiveTab } = useApp();
  const { isEnabled: isWebNotificationsEnabled, unreadCount } = useWebsiteNotifications();
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

  const trackRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const iconRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const tileRef = useRef<HTMLDivElement | null>(null);
  const haloRef = useRef<HTMLSpanElement | null>(null);
  const lineRef = useRef<HTMLDivElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);

  const prevIdxRef = useRef<number | null>(null);
  const activeIdxRef = useRef<number>(0);
  const animTokenRef = useRef<number>(0);
  const lastTrackWidthRef = useRef<number>(0);

  const activeIdx = (() => {
    const idx = NAV_ITEMS.findIndex(
      (item) =>
        activeTab === item.id ||
        (item.id === 'profile' &&
          (activeTab === 'profile' ||
            activeTab === 'settings' ||
            activeTab === 'security' ||
            activeTab === 'support' ||
            activeTab === 'notifications'))
    );
    return idx >= 0 ? idx : 0;
  })();
  activeIdxRef.current = activeIdx;

  const snapIndicator = (idx: number) => {
    const trackEl = trackRef.current;
    const btn = tabRefs.current[idx];
    const tile = tileRef.current;
    const line = lineRef.current;
    const glow = glowRef.current;
    if (!trackEl || !btn || !tile || !line || !glow) return;

    const m = measureTab(trackEl, btn);
    if (m.width <= 0) return;

    const pad = Math.max(10, m.width * 0.22);
    const lineW = Math.max(16, m.width - pad * 2);
    const glowW = Math.max(54, m.width * 0.94);

    tile.style.transition = 'none';
    tile.style.width = `${Math.max(48, m.width - 2)}px`;
    tile.style.transform = `translate3d(${m.left + 1}px, 0, 0)`;
    tile.style.opacity = '1';

    line.style.transition = 'none';
    line.style.width = `${lineW}px`;
    line.style.transform = `translate3d(${m.left + pad}px, 0, 0) scaleX(1)`;
    line.style.opacity = '1';

    glow.style.transition = 'none';
    glow.style.width = `${glowW}px`;
    glow.style.transform = `translate3d(${m.centerX - glowW / 2}px, 0, 0)`;
    glow.style.opacity = '1';
  };

  useLayoutEffect(() => {
    const prevIdx = prevIdxRef.current;
    prevIdxRef.current = activeIdx;

    const trackEl = trackRef.current;
    const tile = tileRef.current;
    const halo = haloRef.current;
    const line = lineRef.current;
    const glow = glowRef.current;
    const nextBtn = tabRefs.current[activeIdx];

    if (!trackEl || !tile || !halo || !line || !glow || !nextBtn) return;

    if (prevIdx === null || prevIdx === activeIdx || !tabRefs.current[prevIdx] || prefersReducedMotion()) {
      snapIndicator(activeIdx);
      return;
    }

    const prevBtn = tabRefs.current[prevIdx]!;
    const token = ++animTokenRef.current;
    const dir = activeIdx >= prevIdx ? 1 : -1;
    const prevM = measureTab(trackEl, prevBtn);
    const nextM = measureTab(trackEl, nextBtn);

    if (prevM.width <= 0 || nextM.width <= 0) {
      snapIndicator(activeIdx);
      return;
    }

    const prevPad = Math.max(10, prevM.width * 0.22);
    const nextPad = Math.max(10, nextM.width * 0.22);
    const prevLineW = Math.max(16, prevM.width - prevPad * 2);
    const nextLineW = Math.max(16, nextM.width - nextPad * 2);
    const glowW = Math.max(54, nextM.width * 0.94);

    // 1. Reset one-shot keyframe classes and lock underline start frame (pure GPU transform)
    halo.classList.remove('burst');
    iconRefs.current.forEach((iconEl) => {
      if (iconEl) iconEl.classList.remove('sa-icon-hop');
    });

    tile.style.opacity = '1';
    tile.style.width = `${Math.max(48, nextM.width - 2)}px`;

    line.style.transition = 'none';
    line.style.opacity = '1';
    line.style.width = `${nextLineW}px`;
    line.style.transform = `translate3d(${prevM.left + prevPad}px, 0, 0) scaleX(${(prevLineW / nextLineW).toFixed(3)})`;

    // Commit start state before applying target transitions
    void tile.offsetWidth;
    void line.offsetWidth;

    // 2. Fire all 4 synchronized GPU-composited layers after double-rAF
    let settleTimer: number | null = null;
    let raf2Id: number | null = null;
    const rafId = requestAnimationFrame(() => {
      if (token !== animTokenRef.current) return;
      raf2Id = requestAnimationFrame(() => {
        if (token !== animTokenRef.current) return;

        // Layer 1: Squircle spring-overshoot glide (transform only)
        tile.style.transition = 'transform 460ms cubic-bezier(0.34, 1.42, 0.54, 1)';
        tile.style.transform = `translate3d(${nextM.left + 1}px, 0, 0)`;

        // Layer 2: Icon squash-and-hop + halo ring burst
        const targetIcon = iconRefs.current[activeIdx];
        if (targetIcon) targetIcon.classList.add('sa-icon-hop');
        halo.classList.add('burst');

        // Layer 3: GPU-composited elastic stretch arc underline (no left/right layout thrash)
        const midLeft = Math.min(prevM.left + prevPad, nextM.left + nextPad);
        const midRight = Math.max(prevM.left + prevM.width - prevPad, nextM.left + nextM.width - nextPad);
        const stretchScale = Math.min(2.6, Math.max(1.2, (midRight - midLeft) / nextLineW));
        const stretchX = dir === 1
          ? prevM.left + prevPad + (midRight - midLeft - nextLineW) * 0.25
          : nextM.left + nextPad;

        line.style.transition = 'transform 200ms cubic-bezier(0.2, 0.9, 0.3, 1)';
        line.style.transform = `translate3d(${stretchX}px, 0, 0) scaleX(${stretchScale.toFixed(3)})`;

        settleTimer = window.setTimeout(() => {
          if (token !== animTokenRef.current) return;
          line.style.transition = 'transform 300ms cubic-bezier(0.34, 1.32, 0.54, 1)';
          line.style.transform = `translate3d(${nextM.left + nextPad}px, 0, 0) scaleX(1)`;
        }, 160);

        // Layer 4: Radial spotlight cone (transform only)
        glow.style.transition = 'transform 440ms cubic-bezier(0.22, 1, 0.36, 1)';
        glow.style.width = `${glowW}px`;
        glow.style.transform = `translate3d(${nextM.centerX - glowW / 2}px, 0, 0)`;
        glow.style.opacity = '1';
      });
    });

    return () => {
      cancelAnimationFrame(rafId);
      if (raf2Id !== null) cancelAnimationFrame(raf2Id);
      if (settleTimer !== null) window.clearTimeout(settleTimer);
    };
  }, [activeIdx]);

  // Re-snap ONLY when track width actually changes (never kill in-flight tab animations!)
  useEffect(() => {
    const trackEl = trackRef.current;
    if (!trackEl) return;

    lastTrackWidthRef.current = Math.round(trackEl.getBoundingClientRect().width);

    const handleResize = () => {
      const nextWidth = Math.round(trackEl.getBoundingClientRect().width);
      if (nextWidth <= 0 || nextWidth === lastTrackWidthRef.current) return;
      lastTrackWidthRef.current = nextWidth;
      animTokenRef.current += 1;
      snapIndicator(activeIdxRef.current);
    };

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(handleResize);
      ro.observe(trackEl);
    }
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);

    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, []);

  const handleTabClick = (id: (typeof NAV_ITEMS)[number]['id']) => {
    if (id === 'profile') {
      setIsProfileMenuOpen((prev) => !prev);
    } else {
      setIsProfileMenuOpen(false);
      setActiveTab(id);
    }
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 max-w-[430px] mx-auto bg-[#121217]/95 backdrop-blur-xl border-t border-[#262630] pb-[max(10px,env(safe-area-inset-bottom))] pt-2 px-3">
      <div ref={trackRef} className="nav-track items-center justify-around">
        {/* Spring Arc Hybrid Indicator Layers (z-index 2–3, pointer-events: none) */}
        <div ref={tileRef} className="sa-tile" aria-hidden="true">
          <span ref={haloRef} className="sa-halo" />
        </div>
        <div ref={glowRef} className="sa-glow" aria-hidden="true" />
        <div ref={lineRef} className="sa-line" aria-hidden="true" />

        {NAV_ITEMS.map((item, idx) => {
          const Icon = item.icon;
          const isActive = idx === activeIdx;

          return (
            <div key={item.id} className="relative flex-1 flex justify-center">
              <button
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleTabClick(item.id)}
                className="relative z-[5] flex flex-col items-center justify-center w-full min-h-[48px] py-1 transition-colors duration-200 group cursor-pointer bg-transparent border-0"
                aria-label={item.label}
              >
                <span
                  ref={(el) => {
                    iconRefs.current[idx] = el;
                  }}
                  className="relative flex items-center justify-center will-change-transform"
                >
                  <Icon
                    className={`w-5 h-5 transition-colors duration-200 ${
                      isActive
                        ? 'text-[#8b5cf6]'
                        : 'text-[#a1a1aa] group-hover:text-white'
                    }`}
                    strokeWidth={isActive ? 2.3 : 1.8}
                  />
                  {item.id === 'profile' && isWebNotificationsEnabled && unreadCount > 0 && (
                    <span
                      className="absolute -top-0.5 -right-1 w-2.5 h-2.5 rounded-full bg-rose-500 ring-2 ring-[#121217]"
                      aria-label={`${unreadCount} unread notifications`}
                    />
                  )}
                </span>

                <span
                  className={`text-[11px] mt-1 tracking-tight font-medium transition-colors ${
                    isActive ? 'text-white font-bold' : 'text-[#a1a1aa] group-hover:text-white'
                  }`}
                >
                  {item.label}
                </span>
              </button>

              {/* Profile Dropdown / Action Card */}
              {item.id === 'profile' && (
                <ProfileDropdownCard
                  isOpen={isProfileMenuOpen}
                  onClose={() => setIsProfileMenuOpen(false)}
                  align="bottom"
                />
              )}
            </div>
          );
        })}
      </div>
    </nav>
  );
};
