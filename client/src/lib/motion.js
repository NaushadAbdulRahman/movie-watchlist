/** True when the person asked their device for less movement. Then we skip the animations. */
export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
