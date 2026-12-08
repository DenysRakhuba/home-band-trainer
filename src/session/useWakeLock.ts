import { useEffect } from 'react';

/**
 * Keep the screen on while `active` is true, using the Screen Wake Lock API.
 * The lock is re-acquired when the page becomes visible again (browsers drop it
 * on hide). Silently does nothing when the API is unsupported or the request fails.
 *
 * @param active - Whether the screen should be kept awake.
 */
export function useWakeLock(active: boolean): void {
  useEffect(() => {
    if (!active || typeof navigator === 'undefined' || !('wakeLock' in navigator)) {
      return undefined;
    }
    let sentinel: WakeLockSentinel | null = null;
    let disposed = false;
    let inflight = false;

    const release = (s: WakeLockSentinel | null): void => {
      s?.release().catch(() => undefined);
    };

    const acquire = async (): Promise<void> => {
      if (inflight || (sentinel && !sentinel.released)) return;
      inflight = true;
      try {
        const s = await navigator.wakeLock.request('screen');
        if (disposed) release(s);
        else sentinel = s;
      } catch {
        // Unsupported, denied or page hidden — ignore.
      } finally {
        inflight = false;
      }
    };

    const onVisibilityChange = (): void => {
      if (document.visibilityState === 'visible') void acquire();
    };

    void acquire();
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      disposed = true;
      document.removeEventListener('visibilitychange', onVisibilityChange);
      release(sentinel);
      sentinel = null;
    };
  }, [active]);
}
