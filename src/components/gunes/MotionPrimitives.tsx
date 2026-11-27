import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useInView,
} from 'motion/react';
import { ArrowUp } from 'lucide-react';
import {
  ARCHITECTURAL_EASE,
  computeCircularScrollGeometry,
  createScrollRevealVariants,
  createStaggerContainerVariants,
  SCROLL_VIEWPORT,
  type RevealDirection,
} from '../../lib/scrollMotion';

export const EASE_ARCHITECTURAL = ARCHITECTURAL_EASE;

export const VIEWPORT_CONFIG = SCROLL_VIEWPORT;

/**
 * Bespoke circular animated scroll-progress dial with an orbiting luminous droplet.
 * Drives SVG strokeDashoffset, droplet rotation, and % readout directly via DOM refs
 * inside a coalesced passive scroll rAF loop — ZERO 60Hz React re-renders during scroll!
 */
export const CircularScrollOrb: React.FC<{
  onScrollTop?: () => void;
  className?: string;
}> = React.memo(({ onScrollTop, className = '' }) => {
  const [hovered, setHovered] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isNearBottom, setIsNearBottom] = useState(false);

  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const arcRef = useRef<SVGCircleElement | null>(null);
  const orbitGroupRef = useRef<SVGGElement | null>(null);
  const pctTextRef = useRef<HTMLSpanElement | null>(null);
  const latestPctRef = useRef(0);

  const size = 36;
  const strokeWidth = 2.4;
  const radius = (size - strokeWidth * 2) / 2;
  const center = size / 2;
  const initialGeometry = useMemo(() => computeCircularScrollGeometry(0, radius), [radius]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    let rafId = 0;
    let currentProgress = 0;
    let targetProgress = 0;
    let lastScrolledFlag = false;
    let lastNearBottomFlag = false;
    let lastDisplayedPct = -1;

    const readScrollProgress = () => {
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      return Math.max(0, Math.min(1, window.scrollY / maxScroll));
    };

    const paintOrb = (val: number) => {
      const geom = computeCircularScrollGeometry(val, radius);
      if (arcRef.current) {
        arcRef.current.style.strokeDashoffset = `${geom.dashOffset}`;
      }
      if (orbitGroupRef.current) {
        orbitGroupRef.current.style.transform = `rotate(${geom.orbitAngleDeg}deg)`;
      }
      if (geom.percentage !== lastDisplayedPct) {
        lastDisplayedPct = geom.percentage;
        latestPctRef.current = geom.percentage;
        if (pctTextRef.current) {
          pctTextRef.current.textContent = String(geom.percentage);
        }
        if (buttonRef.current) {
          buttonRef.current.setAttribute(
            'aria-label',
            `Sayfa ilerlemesi %${geom.percentage} — Yukarı çık`
          );
          buttonRef.current.setAttribute(
            'title',
            `Sayfa ilerlemesi %${geom.percentage} · Yukarı çık`
          );
        }
      }

      const nextScrolled = geom.percentage > 3;
      if (nextScrolled !== lastScrolledFlag) {
        lastScrolledFlag = nextScrolled;
        setIsScrolled(nextScrolled);
      }

      const nextNearBottom = geom.percentage >= 88;
      if (nextNearBottom !== lastNearBottomFlag) {
        lastNearBottomFlag = nextNearBottom;
        setIsNearBottom(nextNearBottom);
      }
    };

    const tick = () => {
      const diff = targetProgress - currentProgress;
      if (Math.abs(diff) < 0.0025) {
        currentProgress = targetProgress;
        paintOrb(currentProgress);
        rafId = 0;
        return;
      }
      currentProgress += diff * 0.28;
      paintOrb(currentProgress);
      rafId = window.requestAnimationFrame(tick);
    };

    const onScroll = () => {
      targetProgress = readScrollProgress();
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    // Initial sync
    currentProgress = readScrollProgress();
    targetProgress = currentProgress;
    paintOrb(currentProgress);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [radius]);

  const showTopArrow = hovered || isNearBottom;

  const handleClick = () => {
    if (onScrollTop) {
      onScrollTop();
      return;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <motion.button
      ref={buttonRef}
      type="button"
      onClick={handleClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.92 }}
      aria-label="Sayfa ilerlemesi %0 — Yukarı çık"
      title="Sayfa ilerlemesi %0 · Yukarı çık"
      data-testid="circular-scroll-orb"
      className={`scroll-orb-shell relative inline-flex h-[34px] w-[34px] lg:h-[38px] lg:w-[38px] shrink-0 items-center justify-center rounded-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A3E635] ${className}`}
    >
      {/* Crisp radial halo ring when scrolling */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-[3px] rounded-full transition-opacity duration-300 ${
          isScrolled ? 'opacity-90' : 'opacity-35'
        }`}
        style={{
          background:
            'radial-gradient(circle, rgba(163,230,53,0.28) 46%, rgba(56,189,248,0.16) 68%, transparent 74%)',
        }}
      />

      {/* Circular SVG Track + Animated Gradient Progress Ring + Orbiting Droplet */}
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="relative z-10 h-full w-full overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="orbProgressGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="52%" stopColor="#F4C030" />
            <stop offset="100%" stopColor="#A3E635" />
          </linearGradient>
        </defs>

        {/* Recessed dark track circle */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="rgba(6, 12, 24, 0.9)"
          stroke="rgba(255, 255, 255, 0.14)"
          strokeWidth={strokeWidth}
        />

        {/* Dynamic arc progress updated directly via ref */}
        <circle
          ref={arcRef}
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="url(#orbProgressGrad)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={initialGeometry.circumference}
          strokeDashoffset={initialGeometry.dashOffset}
          transform={`rotate(-90 ${center} ${center})`}
        />

        {/* Orbiting luminous droplet bead rotated smoothly via GPU transform */}
        <g
          ref={orbitGroupRef}
          style={{
            transformOrigin: `${center}px ${center}px`,
            transform: 'rotate(0deg)',
          }}
        >
          <circle
            cx={center}
            cy={center - radius}
            r={isScrolled ? 2.6 : 2.1}
            fill="#FDE068"
            stroke="#05080D"
            strokeWidth="0.9"
          />
        </g>
      </svg>

      {/* Center Readout: Live % or Smooth Up Arrow */}
      <span className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
        <AnimatePresence mode="wait" initial={false}>
          {showTopArrow ? (
            <motion.span
              key="arrow"
              initial={{ opacity: 0, y: 3, scale: 0.78 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -3, scale: 0.78 }}
              transition={{ duration: 0.14, ease: EASE_ARCHITECTURAL }}
              className="flex items-center justify-center text-[#A3E635]"
            >
              <ArrowUp className="h-3.5 w-3.5 stroke-[2.7]" />
            </motion.span>
          ) : (
            <motion.span
              key="pct"
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85 }}
              transition={{ duration: 0.14, ease: EASE_ARCHITECTURAL }}
              className="font-mono text-[8.5px] lg:text-[9px] font-bold tracking-tight text-[#F8FAFC] tabular-nums"
            >
              <span ref={pctTextRef}>{latestPctRef.current}</span>
              <span className="text-[7px] text-[#A3E635]">%</span>
            </motion.span>
          )}
        </AnimatePresence>
      </span>
    </motion.button>
  );
});
CircularScrollOrb.displayName = 'CircularScrollOrb';

/**
 * Single shared IntersectionObserver for all scroll-triggered reveals on the page.
 * Triggers 180px before entering the bottom of the viewport so elements glide up
 * smoothly on the GPU compositor thread with ZERO per-card JS rAF loops or blank gaps.
 */
type RevealCallback = () => void;
let sharedRevealObserver: IntersectionObserver | null = null;
const revealCallbacks = new WeakMap<Element, RevealCallback>();

function observeRevealElement(el: Element, onVisible: RevealCallback): () => void {
  if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
    onVisible();
    return () => {};
  }

  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    onVisible();
    return () => {};
  }

  // If element is already above or inside the pre-trigger viewport band, reveal immediately
  const rect = el.getBoundingClientRect();
  if (rect.top <= window.innerHeight + 180) {
    onVisible();
    return () => {};
  }

  if (!sharedRevealObserver) {
    sharedRevealObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight + 180) {
            const cb = revealCallbacks.get(entry.target);
            if (cb) {
              revealCallbacks.delete(entry.target);
              sharedRevealObserver?.unobserve(entry.target);
              cb();
            }
          }
        }
      },
      { rootMargin: '0px 0px 180px 0px', threshold: 0 }
    );
  }

  revealCallbacks.set(el, onVisible);
  sharedRevealObserver.observe(el);

  return () => {
    revealCallbacks.delete(el);
    sharedRevealObserver?.unobserve(el);
  };
}

/**
 * Ultra-lightweight floating water-droplet & solar-gold ambient particles (Hero only).
 */
const PARTICLE_SEEDS = [
  { left: '12%', top: '70%', size: 5, delay: 0, duration: 8.2, drift: '12px', tone: 'aqua' },
  { left: '38%', top: '76%', size: 4, delay: 1.5, duration: 9.0, drift: '-10px', tone: 'gold' },
  { left: '66%', top: '66%', size: 5, delay: 0.9, duration: 8.6, drift: '12px', tone: 'pistachio' },
  { left: '86%', top: '56%', size: 4, delay: 2.2, duration: 9.4, drift: '-12px', tone: 'aqua' },
] as const;

export const SolarWaterParticles: React.FC<{ className?: string }> = React.memo(
  ({ className = '' }) => {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 overflow-hidden z-[2] [contain:strict] ${className}`}
      >
        {PARTICLE_SEEDS.map((p, idx) => {
          const bg =
            p.tone === 'gold'
              ? 'radial-gradient(circle, rgba(253,224,104,0.9) 0%, rgba(244,192,48,0) 72%)'
              : p.tone === 'pistachio'
                ? 'radial-gradient(circle, rgba(190,242,100,0.88) 0%, rgba(132,204,22,0) 72%)'
                : 'radial-gradient(circle, rgba(125,211,252,0.9) 0%, rgba(56,189,248,0) 72%)';
          return (
            <span
              key={idx}
              className="absolute rounded-full will-change-transform"
              style={
                {
                  left: p.left,
                  top: p.top,
                  width: `${p.size}px`,
                  height: `${p.size}px`,
                  background: bg,
                  animation: `floatDropletRise ${p.duration}s ease-in-out ${p.delay}s infinite`,
                  '--drift-x': p.drift,
                } as React.CSSProperties
              }
            />
          );
        })}
      </div>
    );
  }
);
SolarWaterParticles.displayName = 'SolarWaterParticles';

/**
 * Subtle specular glass reflection layer (zero continuous infinite repaint overhead).
 */
export const GlassShimmerSweep: React.FC = React.memo(() => (
  <span aria-hidden="true" className="glass-shimmer-line" />
));
GlassShimmerSweep.displayName = 'GlassShimmerSweep';

/**
 * Animated pulsing live status beacon (GPU transform+opacity only).
 */
export const LiveBeacon: React.FC<{ colorClass?: string }> = React.memo(
  ({ colorClass = 'bg-[#A3E635]' }) => (
    <span aria-hidden="true" className="relative inline-flex h-2 w-2 shrink-0">
      <span
        className={`live-beacon-ring absolute inline-flex h-full w-full rounded-full opacity-75 ${colorClass}`}
      />
      <span className={`relative inline-flex h-2 w-2 rounded-full ${colorClass}`} />
    </span>
  )
);
LiveBeacon.displayName = 'LiveBeacon';

/**
 * Smooth viewport-triggered numeric count-up animation for KPIs & diagnostics.
 */
export const CountUpMetric: React.FC<{
  target: number;
  suffix?: string;
  prefix?: string;
  formatLocale?: boolean;
  durationMs?: number;
}> = ({ target, suffix = '', prefix = '', formatLocale = false, durationMs = 750 }) => {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 'some' });
  const [displayValue, setDisplayValue] = useState(target);

  useEffect(() => {
    if (!inView || typeof window === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setDisplayValue(target);
      return;
    }

    let rafId = 0;
    const start = performance.now();
    const from = Math.max(0, Math.floor(target * 0.45));

    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = Math.round(from + (target - from) * eased);
      setDisplayValue(next);
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [inView, target, durationMs]);

  const formatted = formatLocale
    ? displayValue.toLocaleString('tr-TR')
    : String(displayValue);

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
};

export interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  direction?: RevealDirection;
  duration?: number;
  scaleFrom?: number;
  as?: 'div' | 'article' | 'section';
}

/**
 * Ultra-fluid GPU-composited scroll reveal powered by a single shared IntersectionObserver.
 * Transitions purely on the browser compositor thread (transform + opacity) with zero
 * JS rAF overhead during scrolling.
 */
export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  className = '',
  delay = 0,
  y = 14,
  direction = 'up',
  duration = 0.28,
  scaleFrom = 1,
  as = 'div',
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  const variants = useMemo(
    () =>
      createScrollRevealVariants({
        direction,
        distance: y,
        duration,
        delay,
        scaleFrom,
      }),
    [direction, y, duration, delay, scaleFrom]
  );

  useEffect(() => {
    const el = ref.current;
    if (!el || visible) return;
    return observeRevealElement(el, () => setVisible(true));
  }, [visible]);

  const style: React.CSSProperties = visible
    ? {
        opacity: 1,
        transform: 'none',
        transition: `opacity ${variants.visible.transition.duration}s cubic-bezier(0.22, 1, 0.36, 1) ${variants.visible.transition.delay}s, transform ${variants.visible.transition.duration}s cubic-bezier(0.22, 1, 0.36, 1) ${variants.visible.transition.delay}s`,
      }
    : {
        opacity: 0,
        transform: `translate3d(${variants.hidden.x}px, ${variants.hidden.y}px, 0)`,
        transition: `opacity ${variants.visible.transition.duration}s cubic-bezier(0.22, 1, 0.36, 1) ${variants.visible.transition.delay}s, transform ${variants.visible.transition.duration}s cubic-bezier(0.22, 1, 0.36, 1) ${variants.visible.transition.delay}s`,
      };

  const Tag = as;

  return (
    <Tag ref={ref} style={style} className={className}>
      {children}
    </Tag>
  );
};

// Backwards-compatible alias used across sections
export const Reveal = ScrollReveal;

const StaggerContext = React.createContext<{ visible: boolean; stepSec: number }>({
  visible: true,
  stepSec: 0.03,
});

interface StaggerGroupProps {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
  delayChildren?: number;
}

/**
 * Single-observer scroll-triggered stagger coordinator for card grids and lists.
 * Uses CSS transition delays on child items — zero Framer Motion JS overhead per card.
 */
export const StaggerGroup: React.FC<StaggerGroupProps> = ({
  children,
  className = '',
  stagger = 0.03,
  delayChildren = 0,
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  const staggerMeta = useMemo(
    () => createStaggerContainerVariants(stagger, delayChildren),
    [stagger, delayChildren]
  );

  useEffect(() => {
    const el = ref.current;
    if (!el || visible) return;
    return observeRevealElement(el, () => setVisible(true));
  }, [visible]);

  const ctx = useMemo(
    () => ({ visible, stepSec: staggerMeta.visible.transition.staggerChildren }),
    [visible, staggerMeta.visible.transition.staggerChildren]
  );

  let itemIdx = 0;
  const enhancedChildren = React.Children.map(children, (child) => {
    if (!React.isValidElement(child)) return child;
    const currentIdx = itemIdx++;
    return React.cloneElement(child as React.ReactElement<{ __staggerIndex?: number }>, {
      __staggerIndex: currentIdx,
    });
  });

  return (
    <StaggerContext.Provider value={ctx}>
      <div ref={ref} className={className}>
        {enhancedChildren}
      </div>
    </StaggerContext.Provider>
  );
};

interface StaggerItemProps {
  children: React.ReactNode;
  className?: string;
  y?: number;
  direction?: RevealDirection;
  __staggerIndex?: number;
}

/**
 * Individual card/item inside a StaggerGroup that floats up and fades in crisply on the GPU.
 */
export const StaggerItem: React.FC<StaggerItemProps> = ({
  children,
  className = '',
  y = 12,
  direction = 'up',
  __staggerIndex = 0,
}) => {
  const { visible, stepSec } = React.useContext(StaggerContext);
  const delaySec = Math.min(0.18, __staggerIndex * stepSec);

  const variants = useMemo(
    () =>
      createScrollRevealVariants({
        direction,
        distance: y,
        duration: 0.26,
        delay: delaySec,
        scaleFrom: 1,
      }),
    [direction, y, delaySec]
  );

  const style: React.CSSProperties = visible
    ? {
        opacity: 1,
        transform: 'none',
        transition: `opacity ${variants.visible.transition.duration}s cubic-bezier(0.22, 1, 0.36, 1) ${variants.visible.transition.delay}s, transform ${variants.visible.transition.duration}s cubic-bezier(0.22, 1, 0.36, 1) ${variants.visible.transition.delay}s`,
      }
    : {
        opacity: 0,
        transform: `translate3d(${variants.hidden.x}px, ${variants.hidden.y}px, 0)`,
        transition: `opacity ${variants.visible.transition.duration}s cubic-bezier(0.22, 1, 0.36, 1) ${variants.visible.transition.delay}s, transform ${variants.visible.transition.duration}s cubic-bezier(0.22, 1, 0.36, 1) ${variants.visible.transition.delay}s`,
      };

  return (
    <div style={style} className={className}>
      {children}
    </div>
  );
};

interface AmbientBackdropProps {
  src: string | { lg: string; sm: string; srcSet: string };
  alt: string;
  className?: string;
  ariaHidden?: boolean;
  priority?: boolean;
}

export const AmbientBackdrop: React.FC<AmbientBackdropProps> = React.memo(
  ({ src, alt, className = '', ariaHidden = false, priority = false }) => {
    const resolvedSrc = typeof src === 'string' ? src : src.sm;
    const resolvedSrcSet = typeof src === 'string' ? undefined : src.srcSet;

    return (
      <img
        src={resolvedSrc}
        srcSet={resolvedSrcSet}
        sizes={resolvedSrcSet ? '(max-width: 768px) 480px, 1376px' : undefined}
        alt={alt}
        aria-hidden={ariaHidden || undefined}
        loading="eager"
        decoding="async"
        fetchPriority={priority ? 'high' : 'low'}
        className={`absolute inset-0 h-full w-full object-cover ${className}`}
      />
    );
  }
);
AmbientBackdrop.displayName = 'AmbientBackdrop';

/**
 * Animated horizontal brass-aqua hairline divider using the shared IntersectionObserver.
 */
export const BrassLineDraw: React.FC<{ className?: string }> = ({ className = '' }) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || visible) return;
    return observeRevealElement(el, () => setVisible(true));
  }, [visible]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      style={{
        transform: visible ? 'scaleX(1)' : 'scaleX(0)',
        opacity: visible ? 1 : 0.4,
        transition:
          'transform 0.38s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.38s cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      className={`origin-left ${className}`}
    />
  );
};
