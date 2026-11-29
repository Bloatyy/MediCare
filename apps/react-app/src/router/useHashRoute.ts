import { useEffect, useState } from 'react';

import { parseHash } from './routes';
import type { AppRoute } from './routes';

/**
 * Tracks the current storefront route.
 *
 * The route is re-read whenever the hash changes, which covers navigation,
 * the browser back button and a manually edited URL.
 */
export function useHashRoute(): AppRoute {
  const [route, setRoute] = useState<AppRoute>(() =>
    parseHash(typeof window === 'undefined' ? '' : window.location.hash),
  );

  useEffect(() => {
    const handleChange = () => {
      const next = parseHash(window.location.hash);

      setRoute((current) => (current.hash === next.hash ? current : next));
    };

    window.addEventListener('hashchange', handleChange);
    window.addEventListener('popstate', handleChange);

    return () => {
      window.removeEventListener('hashchange', handleChange);
      window.removeEventListener('popstate', handleChange);
    };
  }, []);

  return route;
}
