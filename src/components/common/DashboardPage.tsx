import { createContext, useCallback, useContext, useLayoutEffect, useRef, type ReactNode } from 'react';
import { useApp, type AppTab } from '../../context/AppContext';

const SectionNavigation = createContext<(() => void) | null>(null);

// Local screens share the tab's animation target. Mounts and data updates don't replay it.
export function useDashboardSection(section: string) {
  const enter = useContext(SectionNavigation);
  const previous = useRef(section);
  useLayoutEffect(() => {
    if (previous.current === section) return;
    previous.current = section;
    enter?.();
  }, [section, enter]);
}

export function DashboardPage({ children }: { children: ReactNode }) {
  const { activeTab, backendConnected, refreshUser, refreshStore, refreshHistory, refreshReseller } =
    useApp();
  const page = useRef<HTMLDivElement>(null);
  const previousTab = useRef<AppTab | null>(null);
  const animation = useRef<Animation | null>(null);
  const pendingRefresh = useRef<(() => void) | null>(null);

  const settle = useCallback(() => {
    animation.current = null;
    pendingRefresh.current?.();
    pendingRefresh.current = null;
  }, []);

  const enter = useCallback(() => {
    const element = page.current;
    if (!element) return;

    // Only the destination is in normal flow. Reset before paint, even after a long page.
    animation.current?.cancel();
    window.scrollTo(0, 0);
    if (!element.animate || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      settle();
      return;
    }

    const zoom = element.animate(
      [{ transform: 'scale(0.985)' }, { transform: 'scale(1)' }],
      { duration: 180, easing: 'cubic-bezier(0.2, 0, 0.2, 1)' }
    );
    animation.current = zoom;
    const onComplete = () => {
      if (animation.current === zoom) settle();
    };
    zoom.onfinish = onComplete;
    zoom.oncancel = onComplete;
  }, [settle]);

  useLayoutEffect(() => {
    const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const handleMotion = () => {
      if (motion?.matches) animation.current?.finish();
    };
    motion?.addEventListener?.('change', handleMotion);
    return () => {
      motion?.removeEventListener?.('change', handleMotion);
      animation.current?.cancel();
      animation.current = null;
    };
  }, []);

  useLayoutEffect(() => {
    if (previousTab.current === activeTab) return;
    const initial = previousTab.current === null;
    previousTab.current = activeTab;

    pendingRefresh.current = () => {
      if (!backendConnected) return;
      // Sign-in already loads wallet and store. A restored History or Profile
      // screen still needs its own data when signing in from the website.
      if (!initial) {
        void refreshUser();
        if (activeTab === 'store') void refreshStore();
      }
      if (activeTab === 'history') void refreshHistory();
      if (activeTab === 'profile') void refreshReseller();
    };
    if (initial) settle();
    else enter();
  }, [activeTab, backendConnected, enter, settle, refreshUser, refreshStore, refreshHistory, refreshReseller]);

  return (
    <SectionNavigation.Provider value={enter}>
      <div ref={page} style={{ transformOrigin: '50% min(50%, 40vh)' }}>
        {children}
      </div>
    </SectionNavigation.Provider>
  );
}
