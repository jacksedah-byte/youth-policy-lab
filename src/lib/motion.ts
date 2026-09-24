import type { Transition, Variants } from "framer-motion";

/**
 * Shared motion language for the whole site: one easing curve, one stagger
 * rhythm, one set of entrance variants. Pages import these instead of hand-
 * rolling numbers so every section moves with the same cadence.
 */

export const EASE = [0.22, 0.61, 0.36, 1] as const;

/** Fade + rise, triggered when the element scrolls into view. */
export const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.55, ease: EASE },
} as const;

/** Softer variant for hero content that animates on mount. */
export const heroUp = {
  initial: { opacity: 0, y: 28 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, ease: EASE },
} as const;

/** Staggered children container + item pair. */
export const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
};

/** Standard exit for AnimatePresence swaps. */
export const exitDown = {
  exit: { opacity: 0, y: -10, transition: { duration: 0.18, ease: "easeOut" as const } },
} as const;

/** Page-level transition used by the route shell. */
export const pageTransition: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: EASE } },
};

export const springy: Transition = { type: "spring", stiffness: 320, damping: 28 };
