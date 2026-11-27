/**
 * Pure Framer Motion scroll-reveal configuration and circular scroll progress math.
 * Decoupled from DOM/React so animation curves, offsets, and ring math are deterministic
 * and unit-tested.
 */

export const ARCHITECTURAL_EASE = [0.22, 1, 0.36, 1] as const;

export const SCROLL_VIEWPORT = {
  once: true,
  amount: 'some',
  margin: '0px 0px 180px 0px',
} as const;

export type RevealDirection = 'up' | 'down' | 'left' | 'right' | 'none';

export interface RevealVariantOptions {
  direction?: RevealDirection;
  distance?: number;
  duration?: number;
  delay?: number;
  scaleFrom?: number;
}

export type ComputedRevealState = {
  hidden: {
    opacity: number;
    x: number;
    y: number;
    scale: number;
  };
  visible: {
    opacity: number;
    x: number;
    y: number;
    scale: number;
    transition: {
      duration: number;
      delay: number;
      ease: readonly [number, number, number, number];
    };
  };
};

/**
 * Generates ultra-responsive GPU-only fade-in + directional float variants for sections and cards.
 * Keeps scale at 1 so text and Liquid Glass borders stay 100% crisp with zero re-rasterization.
 */
export function createScrollRevealVariants(
  options: RevealVariantOptions = {}
): ComputedRevealState {
  const {
    direction = 'up',
    distance = 14,
    duration = 0.28,
    delay = 0,
    scaleFrom = 1,
  } = options;

  const clampedDistance = Math.max(0, Math.min(36, distance));
  const clampedDuration = Math.max(0.15, Math.min(0.65, duration));
  const clampedDelay = Math.max(0, Math.min(0.25, delay));

  let x = 0;
  let y = 0;
  if (direction === 'up') y = clampedDistance;
  else if (direction === 'down') y = -clampedDistance;
  else if (direction === 'left') x = clampedDistance;
  else if (direction === 'right') x = -clampedDistance;

  return {
    hidden: {
      opacity: 0,
      x,
      y,
      scale: scaleFrom,
    },
    visible: {
      opacity: 1,
      x: 0,
      y: 0,
      scale: 1,
      transition: {
        duration: clampedDuration,
        delay: clampedDelay,
        ease: ARCHITECTURAL_EASE,
      },
    },
  };
}

/**
 * Generates ultra-snappy container stagger variants for multi-card grids.
 */
export function createStaggerContainerVariants(stagger = 0.03, delayChildren = 0) {
  return {
    hidden: { opacity: 1 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: Math.max(0.015, Math.min(0.1, stagger)),
        delayChildren: Math.max(0, Math.min(0.18, delayChildren)),
      },
    },
  };
}

/**
 * Computes geometry for the circular animated scroll-progress orb.
 */
export interface CircularProgressGeometry {
  clampedProgress: number;
  percentage: number;
  circumference: number;
  dashOffset: number;
  orbitAngleDeg: number;
}

export function computeCircularScrollGeometry(
  rawProgress: number,
  radius: number
): CircularProgressGeometry {
  const clampedProgress = Number.isFinite(rawProgress)
    ? Math.max(0, Math.min(1, rawProgress))
    : 0;
  const safeRadius = Math.max(1, radius);
  const circumference = 2 * Math.PI * safeRadius;
  const dashOffset = circumference * (1 - clampedProgress);
  const percentage = Math.round(clampedProgress * 100);
  // Start at 12 o'clock (-90deg) and sweep clockwise 360deg
  const orbitAngleDeg = clampedProgress * 360;

  return {
    clampedProgress,
    percentage,
    circumference,
    dashOffset,
    orbitAngleDeg,
  };
}

/**
 * Determines which navigation section ID is currently active based on viewport scroll offsets.
 */
export function resolveActiveSectionId(
  sectionRects: ReadonlyArray<{ id: string; top: number; bottom: number }>,
  activationOffset = 140
): string | null {
  if (sectionRects.length === 0) return null;

  // Prefer the last section whose top has crossed the activation line
  let active: string | null = null;
  for (const item of sectionRects) {
    if (item.top <= activationOffset) {
      active = item.id;
    }
  }
  return active;
}
