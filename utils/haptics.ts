
/**
 * Triggers a subtle haptic feedback pulse.
 * @param intensity - 'light' (10ms), 'medium' (30ms), or 'heavy' (60ms).
 */
export const triggerHaptic = (intensity: 'light' | 'medium' | 'heavy' = 'light') => {
  if (typeof window !== 'undefined' && 'vibrate' in navigator) {
    const duration = intensity === 'light' ? 10 : intensity === 'medium' ? 30 : 60;
    navigator.vibrate(duration);
  }
};
