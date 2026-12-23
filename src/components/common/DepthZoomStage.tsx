import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';

interface DepthZoomStageProps {
  viewKey: string;
  viewOrder: readonly string[];
  surfaceBg: string;
  scrollContainerRef?: React.RefObject<HTMLElement | null>;
  children: React.ReactNode;
}

const CLEANUP_MS = 360;

const OUTGOING_TRANSITION =
  'transform 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease';
const INCOMING_TRANSITION =
  'transform 320ms cubic-bezier(0.16, 1, 0.3, 1), opacity 240ms ease 25ms';

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function getIndex(order: readonly string[], key: string): number {
  const idx = order.indexOf(key);
  return idx === -1 ? order.length : idx;
}

export const DepthZoomStage: React.FC<DepthZoomStageProps> = ({
  viewKey,
  viewOrder,
  surfaceBg,
  scrollContainerRef,
  children,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const outgoingRef = useRef<HTMLDivElement | null>(null);
  const incomingRef = useRef<HTMLDivElement | null>(null);

  const raf1Ref = useRef<number | null>(null);
  const raf2Ref = useRef<number | null>(null);
  const cleanupTimerRef = useRef<number | null>(null);

  const latestViewRef = useRef<{ key: string; node: React.ReactNode }>({
    key: viewKey,
    node: children,
  });
  const capturedScrollRef = useRef<number>(0);

  const [incoming, setIncoming] = useState<{ key: string; node: React.ReactNode }>({
    key: viewKey,
    node: children,
  });
  const [outgoing, setOutgoing] = useState<{ key: string; node: React.ReactNode } | null>(null);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const cancelScheduled = () => {
    if (raf1Ref.current !== null) {
      cancelAnimationFrame(raf1Ref.current);
      raf1Ref.current = null;
    }
    if (raf2Ref.current !== null) {
      cancelAnimationFrame(raf2Ref.current);
      raf2Ref.current = null;
    }
    if (cleanupTimerRef.current !== null) {
      window.clearTimeout(cleanupTimerRef.current);
      cleanupTimerRef.current = null;
    }
  };

  // Detect tab/view changes, capture scroll offset BEFORE resetting, and start transition
  useEffect(() => {
    const prev = latestViewRef.current;

    if (prev.key === viewKey) {
      latestViewRef.current = { key: viewKey, node: children };
      return;
    }

    cancelScheduled();

    const scroller = scrollContainerRef?.current;
    const prevScrollTop =
      scroller && scroller.scrollTop > 0
        ? scroller.scrollTop
        : typeof window !== 'undefined'
        ? window.scrollY
        : 0;
    capturedScrollRef.current = Math.max(0, prevScrollTop);

    if (prefersReducedMotion()) {
      if (scroller) scroller.scrollTop = 0;
      if (typeof window !== 'undefined') window.scrollTo(0, 0);
      latestViewRef.current = { key: viewKey, node: children };
      setOutgoing(null);
      setIsTransitioning(false);
      if (stageRef.current) stageRef.current.style.height = '';
      return;
    }

    const prevIdx = getIndex(viewOrder, prev.key);
    const nextIdx = getIndex(viewOrder, viewKey);
    const dir: 1 | -1 = nextIdx >= prevIdx ? 1 : -1;

    setDirection(dir);
    setOutgoing(prev);
    setIncoming({ key: viewKey, node: children });
    setIsTransitioning(true);
    latestViewRef.current = { key: viewKey, node: children };
  }, [viewKey, viewOrder, children, scrollContainerRef]);

  // Frame-ordered choreography: lock visible height -> freeze outgoing at old scroll -> zoom cleanly -> cleanup
  useLayoutEffect(() => {
    if (!isTransitioning || !outgoing) return;

    const stageEl = stageRef.current;
    const outEl = outgoingRef.current;
    const inEl = incomingRef.current;

    if (!stageEl || !outEl || !inEl) {
      setOutgoing(null);
      setIsTransitioning(false);
      if (stageEl) stageEl.style.height = '';
      return;
    }

    const prevScroll = capturedScrollRef.current;
    const viewportMidY = Math.min(
      Math.max(160, (typeof window !== 'undefined' ? window.innerHeight : 640) * 0.38),
      320
    );

    // Measure heights before locking
    const outHeight = outEl.scrollHeight || outEl.offsetHeight || 0;
    const inHeight = inEl.scrollHeight || inEl.offsetHeight || 0;
    const visibleOutHeight = Math.max(0, outHeight - prevScroll);
    const maxHeight = Math.max(visibleOutHeight, inHeight);
    if (maxHeight > 0) {
      stageEl.style.height = `${maxHeight}px`;
    }

    // Offset outgoing visually so it stays frozen where the user was scrolled while incoming starts at top
    outEl.style.top = prevScroll > 0 ? `-${prevScroll}px` : '0px';
    const scroller = scrollContainerRef?.current;
    if (scroller && scroller.scrollTop !== 0) {
      scroller.scrollTop = 0;
    }
    if (typeof window !== 'undefined' && window.scrollY !== 0) {
      window.scrollTo(0, 0);
    }

    // Apply exact start states with transition: none
    outEl.style.transition = 'none';
    outEl.style.transformOrigin = `50% ${prevScroll + viewportMidY}px`;
    outEl.style.zIndex = '1';
    outEl.style.opacity = '1';
    outEl.style.transform = 'scale(1) translateZ(0)';

    inEl.style.transition = 'none';
    inEl.style.transformOrigin = `50% ${viewportMidY}px`;
    inEl.style.zIndex = '3';
    inEl.style.opacity = '0';
    inEl.style.transform =
      direction === 1 ? 'scale(1.04) translateZ(0)' : 'scale(0.96) translateZ(0)';

    // Commit start frame before applying transitions
    void stageEl.offsetWidth;

    raf1Ref.current = requestAnimationFrame(() => {
      raf1Ref.current = null;
      raf2Ref.current = requestAnimationFrame(() => {
        raf2Ref.current = null;
        if (!outgoingRef.current || !incomingRef.current) return;

        outgoingRef.current.style.transition = OUTGOING_TRANSITION;
        outgoingRef.current.style.opacity = '0';
        outgoingRef.current.style.transform =
          direction === 1 ? 'scale(0.96) translateZ(0)' : 'scale(1.04) translateZ(0)';

        incomingRef.current.style.transition = INCOMING_TRANSITION;
        incomingRef.current.style.opacity = '1';
        incomingRef.current.style.transform = 'scale(1) translateZ(0)';
      });
    });

    cleanupTimerRef.current = window.setTimeout(() => {
      cleanupTimerRef.current = null;
      if (incomingRef.current) {
        incomingRef.current.style.transition = '';
        incomingRef.current.style.transform = '';
        incomingRef.current.style.transformOrigin = '';
        incomingRef.current.style.opacity = '';
        incomingRef.current.style.zIndex = '';
        incomingRef.current.style.willChange = '';
        incomingRef.current.style.pointerEvents = '';
      }
      if (stageRef.current) {
        stageRef.current.style.height = '';
      }
      capturedScrollRef.current = 0;
      setOutgoing(null);
      setIsTransitioning(false);
    }, CLEANUP_MS);

    return () => {
      cancelScheduled();
    };
  }, [isTransitioning, outgoing, incoming.key, direction, scrollContainerRef]);

  useEffect(() => {
    return () => {
      cancelScheduled();
    };
  }, []);

  const floatingLayerStyle: React.CSSProperties = {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    width: '100%',
    backfaceVisibility: 'hidden',
    WebkitBackfaceVisibility: 'hidden',
    contain: 'layout style',
    pointerEvents: 'none',
    willChange: 'transform, opacity',
    backgroundColor: surfaceBg,
  };

  return (
    <div
      ref={stageRef}
      style={{
        position: 'relative',
        overflow: isTransitioning ? 'hidden' : undefined,
        isolation: 'isolate',
      }}
    >
      {isTransitioning && outgoing && (
        <div
          key={`out-${outgoing.key}`}
          ref={outgoingRef}
          aria-hidden="true"
          style={floatingLayerStyle}
        >
          {outgoing.node}
        </div>
      )}

      <div
        key={`in-${isTransitioning ? incoming.key : viewKey}`}
        ref={incomingRef}
        style={isTransitioning ? floatingLayerStyle : undefined}
      >
        {isTransitioning ? incoming.node : children}
      </div>
    </div>
  );
};
