/**
 * The site's motion values for code that animates from TypeScript (Web Animations, Motion One). The same curves are
 * CSS variables in src/styles.css (--ease-out, --ease-in-out, --ease-drawer) and Tailwind classes (ease-out, ...).
 */

/** Entering and leaving: starts fast, so the response is immediate. */
export const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';
/** Something moving or morphing on screen. */
export const EASE_IN_OUT = 'cubic-bezier(0.77, 0, 0.175, 1)';

/**
 * Milliseconds. Small controls stay quick (press, tooltips). Page entrances are deliberately longer than the usual
 * sub-300ms UI budget: this is a learning site, and the owner wants the entrance to be seen, not just sensed.
 */
export const DURATION = {
  press: 160,
  tooltip: 180,
  tooltipOut: 120,
  /** A page coming out of the navigation button that opened it. */
  emerge: 480,
} as const;
