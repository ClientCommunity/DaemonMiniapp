import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';

interface DepthZoomStageProps {
  viewKey: string;
  viewOrder: readonly string[];
  surfaceBg: string;
  children: React.ReactNode;
}

const CLEANUP_MS = 430;

const OUTGOING_TRANSITION =
  'transform 280ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease';
const INCOMING_TRANSITION =
  'transform 380ms cubic-bezier(0.16, 1, 0.3, 1), opacity 260ms ease 30ms';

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

  // Detect tab/view changes and initiate or swap transition
  useEffect(() => {
    const prev = latestViewRef.current;

    if (prev.key === viewKey) {
      latestViewRef.current = { key: viewKey, node: children };
      return;
    }

    cancelScheduled();

    if (prefersReducedMotion()) {
      latestViewRef.current = { key: viewKey, node: children };
      setOutgoing(null);
      setIncoming({ key: viewKey, node: children });
      setIsTransitioning(false);
      if (stageRef.current) {
        stageRef.current.style.height = '';
      }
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
  }, [viewKey, viewOrder, children]);

  // Frame-ordered transition choreography: start state -> double rAF -> end state -> cleanup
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

    // Measure both layers and temporarily lock stage height to avoid abrupt snapping
    const outHeight = outEl.scrollHeight || outEl.offsetHeight || 0;
    const inHeight = inEl.scrollHeight || inEl.offsetHeight || 0;
    const maxHeight = Math.max(outHeight, inHeight);
    if (maxHeight > 0) {
      stageEl.style.height = `${maxHeight}px`;
    }

    // Apply exact start states with transition: none (subtler, GPU-friendly mobile zoom)
    outEl.style.transition = 'none';
    outEl.style.transformOrigin = '50% 240px';
    outEl.style.zIndex = '1';
    outEl.style.opacity = '1';
    outEl.style.transform = 'scale(1) translateZ(0)';

    inEl.style.transition = 'none';
    inEl.style.transformOrigin = '50% 240px';
    inEl.style.zIndex = '3';
    inEl.style.opacity = '0';
    inEl.style.transform = direction === 1 ? 'scale(1.06) translateZ(0)' : 'scale(0.94) translateZ(0)';

    // Force synchronous reflow so start state is committed before target transition
    void stageEl.offsetWidth;

    // Double requestAnimationFrame ensures the initial frame is committed before animating
    raf1Ref.current = requestAnimationFrame(() => {
      raf1Ref.current = null;
      raf2Ref.current = requestAnimationFrame(() => {
        raf2Ref.current = null;
        if (!outgoingRef.current || !incomingRef.current) return;

        outgoingRef.current.style.transition = OUTGOING_TRANSITION;
        outgoingRef.current.style.opacity = '0';
        outgoingRef.current.style.transform =
          direction === 1 ? 'scale(0.94) translateZ(0)' : 'scale(1.06) translateZ(0)';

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
      setOutgoing(null);
      setIsTransitioning(false);
    }, CLEANUP_MS);

    return () => {
      cancelScheduled();
    };
  }, [isTransitioning, outgoing, incoming.key, direction]);

  // Ensure timers are cleared on unmount
  useEffect(() => {
    return () => {
      cancelScheduled();
    };
  }, []);

  const floatingLayerStyle: React.CSSProperties = {
    position: 'absolute',
    inset: 0,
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
