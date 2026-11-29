import type { ReactNode } from 'react';

import { AuthProvider } from '../auth/AuthProvider';

export interface AuthTestProviderProps {
  children: ReactNode;
}

/**
 * Wraps a component in the authentication provider.
 *
 * The provider restores the session from the backend, so every test that
 * renders a storefront component needs it.
 */
export function AuthTestProvider({ children }: AuthTestProviderProps) {
  return <AuthProvider>{children}</AuthProvider>;
}
