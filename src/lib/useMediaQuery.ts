import { useEffect, useState } from 'react';

function query(q: string, fallback: boolean): boolean {
  try {
    return typeof window.matchMedia === 'function' ? window.matchMedia(q).matches : fallback;
  } catch {
    return fallback;
  }
}

/**
 * Subscribe to a CSS media query. Returns `fallback` where `matchMedia` is unavailable (e.g. jsdom).
 * @param mediaQuery e.g. `"(min-width: 640px)"`.
 */
export function useMediaQuery(mediaQuery: string, fallback = false): boolean {
  const [matches, setMatches] = useState(() => query(mediaQuery, fallback));

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    let mql: MediaQueryList;
    try {
      mql = window.matchMedia(mediaQuery);
    } catch {
      return;
    }
    const onChange = () => setMatches(mql.matches);
    onChange();
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, [mediaQuery]);

  return matches;
}
