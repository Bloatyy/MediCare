import { createContext, useContext } from 'react';
import type { LoginInput, PublicUser, RegisterInput, UpdateProfileInput } from '@medicare/shared';

/** The three states of the authentication state of the storefront. */
export type AuthStatus = 'loading' | 'authenticated' | 'anonymous';

export interface AuthContextValue {
  /** `loading` until the backend answered the session question. */
  status: AuthStatus;
  /** The signed-in account, or null for an anonymous visitor. */
  user: PublicUser | null;
  /** Signs an account in and returns it, so the caller can route by its role. */
  signIn: (input: LoginInput) => Promise<PublicUser>;
  signUp: (input: RegisterInput) => Promise<void>;
  signOut: () => Promise<void>;
  updateProfile: (input: UpdateProfileInput) => Promise<void>;
  /** Reads the session from the backend again. */
  refresh: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * Reads the authentication state.
 *
 * The hook only works inside an AuthProvider, because the state is restored
 * from the backend session rather than from the browser.
 */
export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);

  if (!value) {
    throw new Error('useAuth must be used inside an <AuthProvider>.');
  }

  return value;
}
