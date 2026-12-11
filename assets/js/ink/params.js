export const GLITCH_MODE = 'glitch';

/** Digital Glitch preset selected for this site. */
export const inkParams = {
  mode: GLITCH_MODE,
  duration: 1.2,
  tendril: 1,
  noiseScale: 1,
  softness: 1.4,
  drift: 1,
  timeScale: 1,
};

/**
 * Spread shape over time. `growth` is the base radius at progress 1 relative to the
 * farthest viewport corner. The cleanup term guarantees full coverage at the end.
 */
export const SPREAD = {
  growth: 0.7,
  cleanupFrom: 0.45,
  cleanupReach: 0.4,
  cleanupPow: 2,
};
