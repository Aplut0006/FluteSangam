import { useCallback, useEffect, useRef, useState } from 'react';

interface WakeLockSentinelLike {
  released: boolean;
  release: () => Promise<void>;
  addEventListener: (type: 'release', listener: () => void) => void;
  removeEventListener: (type: 'release', listener: () => void) => void;
}

interface NavigatorWithWakeLock {
  wakeLock?: {
    request: (type: 'screen') => Promise<WakeLockSentinelLike>;
  };
}

export interface UseWakeLockResult {
  supported: boolean;
  active: boolean;
  error: string | null;
}

/**
 * Keeps the screen awake via the Screen Wake Lock API while playing.
 * Re-acquires automatically when returning to the tab and releases cleanly on stop/unmount.
 */
export function useWakeLock(shouldLock: boolean): UseWakeLockResult {
  const [supported] = useState<boolean>(
    () => typeof navigator !== 'undefined' && 'wakeLock' in navigator
  );
  const [active, setActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sentinelRef = useRef<WakeLockSentinelLike | null>(null);
  const shouldLockRef = useRef(shouldLock);

  shouldLockRef.current = shouldLock;

  const release = useCallback(async () => {
    const sentinel = sentinelRef.current;
    sentinelRef.current = null;
    if (sentinel && !sentinel.released) {
      try {
        await sentinel.release();
      } catch {
        // Ignore release errors when browser already revoked lock
      }
    }
    setActive(false);
  }, []);

  const acquire = useCallback(async () => {
    if (!supported || !shouldLockRef.current) return;
    if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;
    if (sentinelRef.current && !sentinelRef.current.released) return;

    try {
      const nav = navigator as unknown as NavigatorWithWakeLock;
      if (!nav.wakeLock) return;
      const sentinel = await nav.wakeLock.request('screen');
      sentinelRef.current = sentinel;
      setActive(true);
      setError(null);

      const handleRelease = () => {
        if (sentinelRef.current === sentinel) {
          sentinelRef.current = null;
          setActive(false);
        }
      };
      sentinel.addEventListener('release', handleRelease);
    } catch (err) {
      setActive(false);
      setError(err instanceof Error ? err.message : 'Screen wake lock unavailable');
    }
  }, [supported]);

  useEffect(() => {
    if (!supported) return;

    if (shouldLock) {
      void acquire();
    } else {
      void release();
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && shouldLockRef.current) {
        void acquire();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      void release();
    };
  }, [supported, shouldLock, acquire, release]);

  return { supported, active, error };
}
