/**
 * The site's motion values for code that animates from TypeScript (Web Animations, Motion One). The same curves are
 * CSS variables in src/styles.css (--ease-out, --ease-in-out, --ease-drawer) and Tailwind classes (ease-out, ...).
 */

/** Entering and leaving: starts fast, so the response is immediate. */
export const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';
/** Something moving or morphing on screen. */
export const EASE_IN_OUT = 'cubic-bezier(0.77, 0, 0.175, 1)';

/** Milliseconds. UI motion stays under 300; tooltips and small popovers at 125 to 200. */
export const DURATION = {
  press: 160,
  tooltip: 180,
  tooltipOut: 120,
  /** A page coming out of the navigation button that opened it. */
  emerge: 280,
} as const;
